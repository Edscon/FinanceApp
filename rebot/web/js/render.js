// render.js — pinta la sala, els personatges, les zones de perill, la punteria i el marcador.
import { paintRoom, paintPit, paintLava, mist, lamps as wallLamps, imatgesDe, THEMES, RW, RH, WALL, WALL_TOP } from './scene.js';
import { drawSprite, PAL, withAlpha, clearSprites, INK, SPRITES, postura, prepare } from './art.js';
import { quanArribi, hiEs } from './imatges.js';
import { glow, halo, noise1 } from './ink.js';
import { ENEMIES, PROPS, HEROES, TRAITS, LIGHT, lookOf } from './data.js';
import { cornered, threats, inZone, mult, armed, spiky, scalding, guarded, mirrored, mirrorSpot, lamps, shaded, hung, dropping, ropeOf, holder, shuts, touches, rimAt, P, ORB_R, ROLL } from './sim.js';
import * as FX from './fx.js';
import { icon } from './icons.js';
import { KINDS, ZONE_LEN, RULES, lenOf } from './run.js';
import { T, tr, num } from './i18n.js';
import { ACC } from './acces.js';
import { Q } from './qualitat.js';
import { drawHome, drawEspera } from './inici.js';

// Sense animacions si el sistema ho demana
const PADX = WALL + 2;
const PADT = WALL_TOP + 2;
const PADB = WALL + 2;
// Escala dels dibuixos respecte al seu cercle de xoc: els personatges, un punt més petits que les coses de la sala i que els caps finals, que imposen
export const SPR = 1.12;
export const COSA = 1.2;
export const escala = (d) => (d.entry || d.link ? COSA : SPR) * (d.scale || 1);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mk = (w, h) => {
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
};

export function createView(cv) {
  const v = { cv, ctx: cv.getContext('2d', { alpha: false }), W: 0, H: 0, dpr: 1, S: 1, ox: 0, oy: 0, u: 1, top: 0, bot: 0, bg: null, light: null, theme: THEMES.cripta, room: null, anim: new Map(), stains: [], rot: 0 };
  // Si la sala s'ha muntat abans que arribessin totes les peces, es torna a muntar quan hi són
  quanArribi((nom) => {
    if (v.falten && v.falten.delete(nom) && !v.falten.size && v.room) buildBg(v);
  });
  return v;
}

export function resize(v) {
  const dpr = Math.min(window.devicePixelRatio || 1, Q.cap);
  const W = v.cv.clientWidth || window.innerWidth;
  const H = v.cv.clientHeight || window.innerHeight;
  v.cv.width = Math.round(W * dpr);
  v.cv.height = Math.round(H * dpr);
  const top = clamp(H * 0.085, 48, 84);
  const bot = clamp(H * 0.1, 56, 120);
  const uw = RW + PADX * 2;
  const uh = RH + PADT + PADB;
  const sc = Math.min(W / uw, (H - top - bot) / uh);
  const S = sc * dpr;
  if (Math.abs(S - v.S) > 0.001) clearSprites();
  Object.assign(v, { W, H, dpr, S, top: top * dpr, u: dpr * clamp(Math.min(W / 360, H / 700), 0.8, 1.6) });
  v.ox = Math.round((W * dpr - RW * S) / 2);
  v.oy = Math.round(top * dpr + PADT * S);
  v.bot = (H - top - uh * sc) * dpr;
  v.res = Math.ceil(S * COSA * 2) / 2;
  if (v.room) buildBg(v);
}

export function setRoom(v, room) {
  v.room = room;
  v.theme = THEMES[room.theme] || THEMES.cripta;
  v.anim.clear();
  v.stains = [];
  v.specks = 0;
  buildBg(v);
}

function buildBg(v) {
  v.falten = new Set([...imatgesDe(v.theme), 'lava'].filter((n) => !hiEs(n)));
  const S = v.S;
  const w = Math.ceil((RW + PADX * 2) * S);
  const h = Math.ceil((RH + PADT + PADB) * S);
  v.bg = mk(w, h);
  const c = v.bg.getContext('2d');
  c.scale(S, S);
  c.translate(PADX, PADT);
  paintRoom(c, v.theme, v.room.seed, { doors: v.room.doors, gaps: v.room.gaps });
  for (const pit of v.room.pits || []) paintPit(c, pit, v.theme);
  for (const t of v.room.traps || []) if (t.kind === 'lava') paintLava(c, t);
  v.bgc = c;
  for (const st of v.stains) paintStain(c, st);
  v.light = mk(Math.ceil(w / 6), Math.ceil(h / 6));
  v.lamps = wallLamps(v.theme, v.room.seed, v.room.doors);
}

// El que trenca el Troll a mitja baralla: un tros més de barana o un forat a terra
export function addGap(v, g) {
  v.room.gaps = [...(v.room.gaps || []), g];
  buildBg(v);
}
export function addPit(v, pit) {
  v.room.pits = [...(v.room.pits || []), pit];
  buildBg(v);
}

// Taca de tinta permanent al terra (on ha mort un enemic)
export function stain(v, x, y) {
  const st = { x, y, seed: Math.floor(Math.random() * 1e5) };
  v.stains.push(st);
  if (v.bgc) paintStain(v.bgc, st);
}

// Taca petita d'una gota de tinta. N'hi ha un màxim per sala.
export function speck(v, x, y, r) {
  if (v.specks >= 220 || x < 1 || y < 1 || x > RW - 1 || y > RH - 1) return;
  v.specks++;
  const st = { x, y, r, seed: Math.floor(Math.random() * 1e5) };
  v.stains.push(st);
  if (v.bgc) paintStain(v.bgc, st);
}

function paintStain(c, st) {
  c.save();
  c.beginPath();
  c.rect(0, 0, RW, RH);
  c.clip();
  if (st.r) {
    const a = noise1(1.7, st.seed) * 6;
    c.fillStyle = 'rgba(8,7,10,0.34)';
    c.beginPath();
    c.ellipse(st.x, st.y, st.r * 0.95, st.r * 0.62, a, 0, TAU);
    c.fill();
    c.restore();
    return;
  }
  c.fillStyle = 'rgba(8,7,10,0.42)';
  for (let i = 0; i < 9; i++) {
    const a = noise1(i * 1.3, st.seed) * 6;
    const d = i === 0 ? 0 : 2 + Math.abs(noise1(i * 2.1, st.seed + 3)) * 9;
    const r = i === 0 ? 5 : 0.6 + Math.abs(noise1(i * 0.7, st.seed + 7)) * 2.4;
    c.beginPath();
    c.ellipse(st.x + Math.cos(a) * d, st.y + Math.sin(a) * d * 0.7, r, r * 0.72, a, 0, TAU);
    c.fill();
  }
  c.restore();
}

export function toWorld(v, px, py) {
  return [(px * v.dpr - v.ox) / v.S, (py * v.dpr - v.oy) / v.S];
}

export function toScreen(v, x, y) {
  return [v.ox + x * v.S, v.oy + y * v.S];
}

// ---------- Animació dels personatges ----------

export function animOf(v, id) {
  let a = v.anim.get(id);
  if (!a) {
    a = { flash: 0, sq: 0, sqv: 0, tw: null, ph: Math.random() * TAU, lunge: 0, pop: 0.25, atac: 0, mal: 0, pose: null, cos: null };
    v.anim.set(id, a);
  }
  return a;
}

export function punch(v, id, amount = 1) {
  const a = animOf(v, id);
  a.flash = 1;
  a.sqv = -9 * amount;
}

export function tween(v, id, x0, y0, x1, y1, dur = 0.3, hop = 5) {
  animOf(v, id).tw = { x0, y0, x1, y1, t: 0, dur, hop };
}

export function updateAnim(v, dt) {
  for (const a of v.anim.values()) {
    a.flash = Math.max(0, a.flash - dt * 6);
    a.sqv += (-260 * a.sq - 16 * a.sqv) * dt;
    a.sq += a.sqv * dt;
    a.lunge = Math.max(0, a.lunge - dt * 4);
    a.pop = Math.max(0, a.pop - dt);
    a.atac = Math.max(0, a.atac - dt);
    a.mal = Math.max(0, a.mal - dt);
    if (a.drop) a.drop = Math.max(0, a.drop - dt);
    if (a.tw) {
      a.tw.t += dt;
      if (a.tw.t >= a.tw.dur) a.tw = null;
    }
  }
}

// Els enemics que et tenen a tret ara mateix: ets dins d'una zona seva, o al seu compte enrere només li queda un torn
function armats(s, zones) {
  const ids = new Set();
  const h = s.hero;
  for (const z of zones) if (z.id >= 0 && !ids.has(z.id) && inZone(z, h.x, h.y)) ids.add(z.id);
  for (const e of s.enemies) if (e.alive && e.intent && e.intent.n <= 1 && e.stun <= 0) ids.add(e.id);
  return ids;
}

function posOf(a, o) {
  if (!a.tw) return [o.x, o.y, 0];
  const k = clamp(a.tw.t / a.tw.dur, 0, 1);
  const e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
  return [a.tw.x0 + (a.tw.x1 - a.tw.x0) * e, a.tw.y0 + (a.tw.y1 - a.tw.y0) * e, Math.sin(k * Math.PI) * a.tw.hop];
}

// ---------- Fotograma ----------

export function draw(v, g) {
  const { ctx, S } = v;
  const { s, fx, time } = g;
  const boil = Math.floor(time * 7);
  v.clock = time;
  if (g.mode === 'camp' && g.home) {
    drawHome(v, g);
    if (g.fade > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = withAlpha('#0b0a0d', g.fade);
      ctx.fillRect(0, 0, v.cv.width, v.cv.height);
      if (g.exiting) drawEspera(v, g);
    }
    return;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = v.theme.out;
  ctx.fillRect(0, 0, v.cv.width, v.cv.height);
  ctx.setTransform(S, 0, 0, S, v.ox + Math.round(fx.sx * S), v.oy + Math.round(fx.sy * S));
  ctx.drawImage(v.bg, -PADX, -PADT, v.bg.width / S, v.bg.height / S);

  lighting(v, g);

  // Terra: zones de perill, anells, punteria
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  const h = s.hero;
  const live = s.phase === 'aim' || s.phase === 'flight' || s.phase === 'enemy';
  for (const hz of s.hazards) {
    if (hz.slow || hz.kind === 'aigua') puddle(v, ctx, hz, time);
    if (hz.web) web(v, ctx, hz);
    else if (hz.kind === 'lava') lava(ctx, hz, time);
    else if (hz.kind === 'punxes') spikes(v, ctx, hz, s, fx, live);
    else if (hz.turn) cog(v, ctx, hz, time);
  }
  rails(v, ctx, s, time, live ? g.aim : null);
  if (live) supports(ctx, s, time);
  if (live && !g.intro) plots(v, ctx, s, time, g.aim);
  if (live) pools(ctx, s, time);
  if (live && s.phase === 'aim') echoes(v, ctx, s, time);
  v.armats = null;
  if (live) {
    // Mentre entra un cap no es pinta cap avís: surten quan ja s'hi pot jugar
    const zones = g.intro ? [] : threats(s);
    if (!g.intro) v.armats = armats(s, zones);
    for (const z of zones) {
      if (z.kind === 'lava' || z.kind === 'roda') continue;
      if (z.kind === 'knell') z.src = s.enemies.find((e) => e.id === z.id);
      zone(ctx, z, time, boil, s.phase === 'aim' && inZone(z, h.x, h.y) ? 1 : 0, s.phase === 'aim' ? 1 : 0.55);
    }
  }
  for (const f of fx.zones) {
    const k = f.life / f.max;
    zonePath(ctx, f.z, 0);
    ctx.fillStyle = withAlpha(f.color, 0.55 * (1 - k) * (1 - k));
    ctx.fill();
  }
  for (const hz of s.hazards) if (hz.kind === 'foc') flames(v, ctx, hz, time);
  if (s.phase === 'flight' && s.shot && s.shot.flames) for (const f of s.shot.flames) wisp(v, ctx, f.x, f.y, time);
  if (s.cleared) for (const p of s.props) if (p.alive && PROPS[p.type].use && !p.used) beacon(ctx, p, time);
  FX.drawFloor(ctx, fx);
  ctx.restore();
  if (live && !g.intro) {
    tollRope(ctx, s, time);
    if (s.gaps.length) drops(ctx, s, time);
  }
  doors(v, ctx, g, time);
  if (s.leash) leash(v, ctx, s, time);
  if (g.aim) aimLine(ctx, s, g.aim, time);

  // Personatges i objectes, ordenats de dalt a baix
  const list = [];
  for (const p of s.props) if (p.alive) list.push({ y: p.y, k: 0, o: p });
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const a = animOf(v, e.id);
    const [x, y, hop] = posOf(a, e);
    list.push({ y, k: 1, o: e, a, x, hop });
  }
  list.push({ y: h.y, k: 2, o: h });
  list.sort((p, q) => p.y - q.y);

  for (const it of list) {
    if (it.k === 0) prop(v, ctx, it.o);
    else if (it.k === 1) enemy(v, ctx, it, time, s, g.intro);
    else hero(v, ctx, g, time);
  }

  if (s.leash) anklet(v, ctx, s);
  if (s.phase !== 'dead' && !g.intro) {
    for (const e of s.enemies) {
      if (!e.alive || e.stun > 0 || !e.intent || !e.intent.from) continue;
      for (const o of s.enemies) if (o.alive && e.intent.from.includes(o.id)) siphon(ctx, o, e, time);
    }
  }
  if (s.phase === 'flight' && s.shot && s.shot.mail) letters(v, ctx, s, time);
  if (v.foc) alenada(v, ctx, v.foc);
  if (g.aim) for (const o of marksOf(g.aim)) aimLabel(ctx, o);
  FX.drawTop(ctx, fx, v.res);
  if (g.intro) spotlight(ctx, s, g.intro);
  mist(ctx, v.theme, time, s.gaps);
  vignette(v, g);
  if (g.fade > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const W = v.cv.width;
    const H = v.cv.height;
    if (g.iris && !ACC.calm) {
      // Canvi de sala: un cercle que es tanca sobre la porta i s'obre sobre l'heroi
      const cx = v.ox + g.iris.x * v.S;
      const cy = v.oy + g.iris.y * v.S;
      const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
      const r = far * (1 - g.fade) ** 2;
      ctx.fillStyle = v.theme.out;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.arc(cx, cy, r, 0, TAU, true);
      ctx.fill('evenodd');
      if (r > 1) {
        const soft = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
        soft.addColorStop(0, withAlpha(v.theme.out, 0));
        soft.addColorStop(1, withAlpha(v.theme.out, 0.9));
        ctx.fillStyle = soft;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = withAlpha(v.theme.out, g.fade);
      ctx.fillRect(0, 0, W, H);
    }
  }
  hud(v, g);
  if (g.demo) demo(v, g);
}

// Vora vermella quan l'heroi rep mal, i un batec suau quan li queda un cor o menys
function vignette(v, g) {
  if (g.mode === 'camp') return;
  const h = g.s.hero;
  const low = h.hp > 0 && h.hp <= 2 && g.s.phase !== 'clear' ? 0.16 + 0.07 * Math.sin(g.time * 4.2) : 0;
  const a = Math.max(low, Math.min(0.5, g.hurtT * 1.1));
  if (a <= 0.01) return;
  const { ctx } = v;
  const cx = RW / 2;
  const cy = RH / 2;
  const gr = ctx.createRadialGradient(cx, cy, RH * 0.3, cx, cy, RH * 0.72);
  gr.addColorStop(0, 'rgba(200,30,40,0)');
  gr.addColorStop(1, `rgba(200,30,40,${a})`);
  ctx.fillStyle = gr;
  ctx.fillRect(-PADX, -PADT, RW + PADX * 2, RH + PADT + PADB);
}

// Gest d'ajuda: un dit que estira enrere i deixa anar, fins que el jugador fa el primer llançament
function demo(v, g) {
  const { ctx, u } = v;
  const h = g.s.hero;
  const [hx, hy] = toScreen(v, h.x, h.y);
  const T = 2.3;
  const t = g.time % T;
  const ease = (k) => k * k * (3 - 2 * k);
  const pull = ease(clamp((t - 0.35) / 0.9, 0, 1));
  const alpha = clamp(t / 0.25, 0, 1) * clamp((1.75 - t) / 0.2, 0, 1);
  if (alpha <= 0) return;
  // Estira avall i una mica de costat, cap a on hi ha més espai
  const side = h.x > RW / 2 ? 1 : -1;
  const dx = side * 26 * u * pull;
  // (sense arribar a tapar el text de baix)
  const baix = v.cv.height - Math.max(v.bot * 0.56, 46 * u) - 27 * u;
  const dy = clamp(baix - hy - 30 * u, 44 * u, 78 * u) * pull;
  const fx0 = hx + side * 4 * u;
  const fy0 = hy + 30 * u;
  const fx = fx0 + dx;
  const fy = fy0 + dy;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  // Fletxa de sortida, cap a l'altra banda
  if (pull > 0.05) {
    const len = Math.hypot(dx, dy);
    const ux = -dx / len;
    const uy = -dy / len;
    const L = (34 + 62 * pull) * u;
    const ax = hx + ux * 16 * u;
    const ay = hy + uy * 16 * u;
    const bx = hx + ux * (16 * u + L);
    const by = hy + uy * (16 * u + L);
    ctx.setLineDash([7 * u, 7 * u]);
    ctx.lineDashOffset = -g.time * 40 * u;
    for (const [w, col] of [[4 * u, 'rgba(8,7,10,0.7)'], [1.9 * u, PAL.spiritHot]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const hw = 8 * u;
    for (const [w, col] of [[4 * u, 'rgba(8,7,10,0.7)'], [1.9 * u, PAL.spiritHot]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(bx - ux * hw - uy * hw, by - uy * hw + ux * hw);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx - ux * hw + uy * hw, by - uy * hw - ux * hw);
      ctx.stroke();
    }
    // Línia del dit fins a l'heroi
    ctx.strokeStyle = withAlpha(PAL.bone, 0.35);
    ctx.lineWidth = 1.6 * u;
    ctx.beginPath();
    ctx.moveTo(fx0, fy0);
    ctx.lineTo(fx, fy);
    ctx.stroke();
  }
  // El dit: un cercle que prem
  const press = 1 - 0.12 * clamp(t / 0.3, 0, 1) + 0.12 * clamp((t - 1.5) / 0.2, 0, 1);
  ctx.fillStyle = withAlpha(PAL.bone, 0.2);
  ctx.beginPath();
  ctx.arc(fx, fy, 19 * u * press, 0, TAU);
  ctx.fill();
  ctx.fillStyle = withAlpha(PAL.bone, 0.92);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2 * u;
  ctx.beginPath();
  ctx.arc(fx, fy, 10.5 * u * press, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Portes de la paret de dalt: reixa mentre hi ha enemics, icona del que hi ha darrere
function doors(v, ctx, g, time) {
  const s = g.s;
  const open = g.gate || 0;
  for (const d of s.doors) {
    const k = KINDS[d.kind] || KINDS.combat;
    const hot = !!(g.aim && g.aim.pv.hit && g.aim.pv.hit.door === d.id);
    if (open > 0) {
      // Claror que surt de la porta oberta
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const a = (0.15 + 0.05 * Math.sin(time * 3 + d.id * 2) + (hot ? 0.2 : 0)) * open;
      const gr = ctx.createLinearGradient(0, 0, 0, 34);
      gr.addColorStop(0, withAlpha(v.theme.accent, a));
      gr.addColorStop(1, withAlpha(v.theme.accent, 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(d.x - 9, 0);
      ctx.lineTo(d.x + 9, 0);
      ctx.lineTo(d.x + 19, 34);
      ctx.lineTo(d.x - 19, 34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const sz = 11.5 * (hot ? 1.15 : 1);
    const bob = open * Math.sin(time * 2.4 + d.id * 1.7) * 0.6;
    ctx.globalAlpha = 0.5 + 0.5 * open;
    ctx.drawImage(icon(k.icon, Math.round(14 * v.S)), d.x - sz / 2, -8.6 - sz / 2 + bob, sz, sz);
    ctx.globalAlpha = 1;
    if (open < 1) {
      // La reixa puja i s'amaga darrere de l'arc
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(d.x - 9, 1);
      ctx.lineTo(d.x - 9, -8.5);
      ctx.ellipse(d.x, -8.5, 9, 6.4, 0, Math.PI, TAU);
      ctx.lineTo(d.x + 9, 1);
      ctx.closePath();
      ctx.clip();
      drawSprite(ctx, 'reixa', d.x, 0.5 - open * 17, { res: v.res });
      ctx.restore();
    }
    if (open > 0.6 && s.phase !== 'exit') {
      ctx.save();
      ctx.font = '500 5.2px "Rebot Text", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = (open - 0.6) / 0.4;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(8,7,10,0.85)';
      ctx.strokeText((d.name || k.name), d.x, 8.4);
      ctx.fillStyle = hot ? PAL.spiritHot : withAlpha(PAL.bone, 0.85);
      ctx.fillText((d.name || k.name), d.x, 8.4);
      ctx.restore();
    }
  }
}

// Rotllana que convida a xocar amb un objecte (cofre, font, mercader)
function beacon(ctx, p, time) {
  const r = p.r + 6 + Math.sin(time * 3) * 0.8;
  ctx.save();
  ctx.setLineDash([2.6, 2.4]);
  ctx.lineDashOffset = -time * 5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(PAL.gold, 0.5 + 0.2 * Math.sin(time * 3));
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + p.r * 0.3, r, r * 0.72, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// Llum: enfosqueix el terra lluny de l'heroi i dels cristalls
function lighting(v, g) {
  const { ctx, S } = v;
  const L = v.light;
  const c = L.getContext('2d');
  const k = L.width / (v.bg.width / S);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  // Al fons, amb l'Apagallums, la sala és molt més fosca: només hi veus tu i els fanals encesos
  const deep = g.s.enemies.some((e) => e.alive && ENEMIES[e.type].shade);
  c.fillStyle = deep ? '#74728a' : '#b9b7c6';
  c.fillRect(0, 0, L.width, L.height);
  c.setTransform(k, 0, 0, k, PADX * k, PADT * k);
  c.globalCompositeOperation = 'lighter';
  const lamp = (x, y, r, color, a) => {
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.drawImage(halo(color, 0.5, 0.45), x - r, y - r, r * 2, r * 2);
  };
  const h = g.s.hero;
  lamp(h.x, h.y - 4, 84 + Math.sin(g.time * 5) * 2, '#cdeef4', 0.5);
  // Clavada carregada: mentre guarda rebots per al llançament següent, l'heroi fa més llum
  if (g.s.carry > 0) lamp(h.x, h.y - 4, 30 + Math.sin(g.time * 7) * 3, PAL.spirit, 0.5);
  for (const p of g.s.props) {
    if (!p.alive) continue;
    const d = PROPS[p.type];
    if (d.lamp) {
      // Fanal de peu: encès, una bassa de claror càlida; apagat, només el ble
      if (p.lit > 0) lamp(p.x, p.y - 4, LIGHT * 1.7 + noise1(g.time * 3.3, p.id) * 4, '#ffd08a', 0.95);
      else lamp(p.x, p.y - 8, 12, '#ffb37a', 0.2);
    } else if (d.boom) lamp(p.x, p.y - 3, 34, '#ff9a6a', 0.45 + Math.sin(g.time * 3 + p.id) * 0.06);
    else if (d.warm) lamp(p.x, p.y - 6, 104 + noise1(g.time * 3.1, 5) * 7, '#ffb878', 0.62 + noise1(g.time * 4.3, 9) * 0.07);
    else if (d.use === 'font') lamp(p.x, p.y - 6, p.used ? 24 : 52, '#9fe9f5', p.used ? 0.15 : 0.5 + Math.sin(g.time * 2.4) * 0.05);
    else if (LLUMS[p.type]) {
      // La gent del camí porta la seva llum: la finestra de la Dispesera, el foc de la Fornal, l'espelma del te
      const [dy, r, col, a] = LLUMS[p.type];
      lamp(p.x, p.y + dy, r + noise1(g.time * 3.1, p.id) * 4, col, a + noise1(g.time * 4.6, p.id + 3) * 0.07);
    } else if (d.use) lamp(p.x, p.y - 6, 46, '#f6d48e', (p.used ? 0.55 : 0.36) + Math.sin(g.time * 2.4) * 0.04);
  }
  // Llums de paret: cadascun tremola al seu ritme
  v.lamps.forEach((l, i) => lamp(l.x + l.side * 8, l.y + 5, 46 + noise1(g.time * 3.4, i * 7 + 3) * 4, v.theme.lamp || v.theme.accent, (deep ? 0.12 : 0.36) + noise1(g.time * 5.1, i * 5 + 1) * 0.06));
  if (g.gate > 0) for (const d of g.s.doors) lamp(d.x, 4, 34, v.theme.accent, 0.4 * g.gate);
  for (const hz of g.s.hazards) {
    if (hz.kind === 'foc') lamp(hz.x, hz.y, hz.r * 2.2, '#ff9a6a', 0.42 + Math.sin(g.time * 8 + hz.x) * 0.06);
    else if (hz.kind === 'lava') lamp(hz.x, hz.y, hz.r * 2.6, '#ff8a4a', 0.5 + Math.sin(g.time * 2.2 + hz.x) * 0.07);
    else if (hz.kind === 'cera') lamp(hz.x - 3, hz.y - 2, 17, '#ffb35a', 0.26 + noise1(g.time * 4, hz.x) * 0.06);
  }
  if (g.s.phase === 'flight' && g.s.shot && g.s.shot.flames) for (const f of g.s.shot.flames) lamp(f.x, f.y - 3, 30, PAL.spirit, 0.5 + Math.sin(g.time * 9 + f.x) * 0.06);
  if (g.s.phase === 'flight' && g.s.shot && g.s.shot.mail) for (const m of g.s.shot.mail) lamp(m.x, m.y, 26, POST, 0.5);
  for (const e of g.s.enemies) if (e.alive && ENEMIES[e.type].hot && e.type !== 'calavera') lamp(e.x, e.y - 4, e.r * 3.2, '#ff9a6a', 0.3);
  // Geoda: cada enemic porta la seva llum (més viva quan té el mirall abaixat) i les druses fan una claror petita
  for (const e of g.s.enemies) {
    const glow = e.alive && ENEMIES[e.type].glow;
    if (glow) lamp(e.x, e.y - 4, e.r * (e.boss ? 3.4 : 3), glow, (ENEMIES[e.type].front && !mirrored(e) ? 0.42 : 0.26) + Math.sin(g.time * 3 + e.id) * 0.03);
  }
  for (const p of g.s.props) if (p.alive && PROPS[p.type].thorn) lamp(p.x, p.y - 3, 22, '#ff6fd8', 0.3 + Math.sin(g.time * 2.6 + p.id) * 0.05);
  for (const z of g.fx.rings) if (z.light) lamp(z.x, z.y, z.r1 * 1.4, z.color, 0.6 * (1 - z.life / z.max));
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(L, -PADX, -PADT, v.bg.width / S, v.bg.height / S);
  ctx.restore();
}

// Lava: la claror batega i hi surten bombolles
function lava(ctx, hz, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const a = 0.16 + 0.07 * Math.sin(time * 2.2 + hz.x);
  const gr = ctx.createRadialGradient(hz.x, hz.y, 0, hz.x, hz.y, hz.r * 1.25);
  gr.addColorStop(0, `rgba(255,150,70,${a})`);
  gr.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(hz.x - hz.r * 1.3, hz.y - hz.r * 1.3, hz.r * 2.6, hz.r * 2.6);
  for (let i = 0; i < 3; i++) {
    const k = (time * (0.5 + i * 0.13) + i * 0.37 + hz.x * 0.01) % 1;
    const n = Math.floor(time * (0.5 + i * 0.13) + i * 0.37 + hz.x * 0.01);
    const ang = noise1(n * 1.7 + i, 5 + hz.seed) * 9;
    const d = hz.r * (0.2 + 0.45 * Math.abs(noise1(n * 0.9 + i * 3, 11)));
    const x = hz.x + Math.cos(ang) * d;
    const y = hz.y + Math.sin(ang) * d * 0.85;
    ctx.strokeStyle = `rgba(255,226,160,${0.8 * (1 - k)})`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + k * 2.2, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

// Roda dentada: gira a poc a poc cap al costat que corba el camí, amb dues fletxes que ho diuen
function cog(v, ctx, hz, time) {
  const dir = Math.sign(hz.turn);
  ctx.save();
  ctx.translate(hz.x, hz.y);
  ctx.fillStyle = 'rgba(4,3,8,0.4)';
  ctx.beginPath();
  ctx.arc(0, 1.4, hz.r - 0.4, 0, TAU);
  ctx.fill();
  ctx.rotate(dir * time * 0.5);
  drawSprite(ctx, 'roda', 0, 0, { res: v.res, scale: (hz.r / 16) * 0.98 });
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = withAlpha('#ffd890', 0.6);
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const k of [0, 1]) {
    const a0 = k * Math.PI - 0.6 * dir + dir * time * 0.5;
    const a1 = a0 + 1.2 * dir;
    const R = 7.6;
    ctx.beginPath();
    ctx.arc(hz.x, hz.y, R, a0, a1, dir < 0);
    const [x, y] = [hz.x + Math.cos(a1) * R, hz.y + Math.sin(a1) * R];
    const t = a1 + (dir * Math.PI) / 2;
    ctx.moveTo(x + Math.cos(t + 2.4) * 3, y + Math.sin(t + 2.4) * 3);
    ctx.lineTo(x + Math.cos(t) * 0.8, y + Math.sin(t) * 0.8);
    ctx.lineTo(x + Math.cos(t - 2.4) * 3, y + Math.sin(t - 2.4) * 3);
    ctx.stroke();
  }
  ctx.restore();
}

// Placa de punxes: treu la punta el torn que picarà i surt del tot quan pica
function spikes(v, ctx, hz, s, fx, live) {
  const up = fx.traps.some((t) => t.x === hz.x && t.y === hz.y);
  const name = up ? 'punxes_fora' : live && armed(s, hz) ? 'punxes_mig' : 'punxes';
  drawSprite(ctx, name, hz.x, hz.y, { res: v.res, scale: 1.02 });
}

// Teranyina: s'aclareix quan li queda un sol torn
function web(v, ctx, hz) {
  const k = Math.floor(hz.x * 3 + hz.y);
  drawSprite(ctx, 'teranyina', hz.x, hz.y, { res: v.res, scale: hz.r / 15, alpha: hz.turns > 1 ? 0.95 : 0.55, rot: ((k % 7) - 3) * 0.12, flip: k % 2 === 1 });
}

// Bassal de llot o de cera (frenen l'heroi) o d'aigua (mulla el Forjador): es mou una mica, com si respirés
function puddle(v, ctx, hz, time) {
  const b = ACC.calm ? 0 : Math.sin(time * 1.8 + hz.x) * 0.014;
  drawSprite(ctx, hz.kind === 'aigua' ? 'toll_aigua' : hz.kind === 'cera' ? 'toll_cera' : 'toll_llot', hz.x, hz.y, { res: v.res, scale: hz.r / 15, alpha: 0.88, sx: 1 + b, sy: 1 - b, flip: Math.floor(hz.x + hz.y) % 2 === 1 });
}

// Una llengua de foc de `h` unitats: canvia de dibuix, s'estira i es decanta
function tongue(v, ctx, x, y, h, time, seed, blue = false) {
  const t = ACC.calm ? 0 : time;
  const n = 1 + (Math.floor(t * 7 + seed * 1.7) % 3);
  const k = Math.sin(t * 9 + seed * 2.1);
  drawSprite(ctx, `${blue ? 'focblau' : 'foc'}${n}`, x, y, { res: v.res, scale: h / 10, sx: 1 - 0.06 * k, sy: 1 + 0.1 * k, lean: 0.1 * Math.sin(t * 5 + seed), flip: seed % 2 === 1 });
}

// Flama que el Cremallot deixa a terra i que esclatarà quan s'aturi
function wisp(v, ctx, x, y, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(x, y - 3, 0, x, y - 3, 13);
  halo.addColorStop(0, withAlpha(PAL.spirit, 0.45));
  halo.addColorStop(1, withAlpha(PAL.spirit, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(x - 13, y - 16, 26, 26);
  ctx.restore();
  tongue(v, ctx, x, y + 1, 10, time, Math.round(x + y), true);
}

// Flames d'un foc que crema a terra
// El que preparen alguns enemics: on aixecarà un caigut l'Enterramorts i on anirà la teranyina de l'Aranya
function plots(v, ctx, s, time, aim) {
  // Els que arribaran el torn següent (la Vetlla): un parell d'ulls que s'obren a les fosques
  for (const m of (s.horde && s.horde.marks) || []) {
    const r = ENEMIES[m.type].r;
    const k = 0.5 + 0.5 * Math.sin(time * 4 + m.x);
    ctx.save();
    const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, r * 2);
    g.addColorStop(0, 'rgba(6,5,9,0.85)');
    g.addColorStop(0.6, 'rgba(6,5,9,0.6)');
    g.addColorStop(1, 'rgba(6,5,9,0)');
    ctx.fillStyle = g;
    ctx.fillRect(m.x - r * 2, m.y - r * 2, r * 4, r * 4);
    ctx.setLineDash([2, 2.6]);
    ctx.lineDashOffset = -time * 4;
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = withAlpha(PAL.ember, 0.35 + 0.25 * k);
    ctx.beginPath();
    ctx.arc(m.x, m.y, r * 1.25, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // De tant en tant fan l'ullet
    const blink = (time * 0.7 + m.y * 0.13) % 1 > 0.93 ? 0.15 : 1;
    for (const d of [-1, 1]) {
      ctx.fillStyle = withAlpha(PAL.ember, 0.95);
      ctx.beginPath();
      ctx.ellipse(m.x + d * r * 0.36, m.y, 1.5, 1.15 * blink, d * 0.35, 0, TAU);
      ctx.fill();
      ctx.fillStyle = withAlpha(PAL.emberHot, 0.95);
      ctx.beginPath();
      ctx.ellipse(m.x + d * r * 0.36, m.y, 0.65, 0.6 * blink, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const e of s.enemies) {
    const it = e.intent;
    if (!e.alive || !it || e.stun > 0) continue;
    if (e.mem.b) strings(v, ctx, e, time, !!aim && aim.pv.beats % 2 === 1);
    // De qui beurà la Vetlladora: una rotllana als seus peus (el fil, per sobre de tothom: vegeu `siphon`)
    for (const id of it.from || []) {
      const o = s.enemies.find((q) => q.id === id && q.alive);
      if (!o) continue;
      ctx.strokeStyle = withAlpha('#ffcf8a', 0.55 + 0.3 * Math.sin(time * 6));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + o.r * 0.45, o.r * 1.5, o.r * 0.75, 0, 0, TAU);
      ctx.stroke();
    }
    // El Carceller: on sortirà una reixa nova i on cauran les gàbies
    if (it.at) ghostly(v, ctx, it.at[2] ? 'barrots_dret' : 'barrots', it.at[0], it.at[1], time);
    if (it.kind === 'cages') for (const z of it.zones) ghostly(v, ctx, 'gabia', z.x, z.y + 4, time);
    // On sortiran les carbasses que sembra l'Espantall
    for (const [x, y] of it.seeds || []) {
      const k = 0.5 + 0.5 * Math.sin(time * 5 + x);
      ctx.save();
      ctx.strokeStyle = withAlpha('#ffb35a', 0.45 + 0.35 * k);
      ctx.lineWidth = 0.8;
      ctx.setLineDash([2.4, 2.2]);
      ctx.lineDashOffset = -time * 4;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 8.5, 6, 0, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 0.22 + 0.12 * k;
      drawSprite(ctx, 'carbassa', x, y + 5, { res: v.res, scale: COSA * 0.9 });
      ctx.restore();
    }
    if (it.kind === 'raise') {
      const d = ENEMIES[it.what];
      const k = 0.5 + 0.5 * Math.sin(time * 5);
      ctx.save();
      ctx.strokeStyle = withAlpha('#a8f0a0', 0.55 + 0.35 * k);
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2.6, 2.2]);
      ctx.beginPath();
      ctx.ellipse(it.x, it.y + d.r * 0.3, d.r * 1.5, d.r * 0.85, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([1.6, 3]);
      ctx.strokeStyle = withAlpha('#a8f0a0', 0.4);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(it.x, it.y);
      ctx.stroke();
      ctx.globalAlpha = 0.28 + 0.16 * k;
      drawSprite(ctx, d.sprite, it.x, it.y + d.r * 0.5, { res: v.res, scale: escala(d), tint: '#a8f0a0', tintA: 0.75 });
      ctx.restore();
    } else if (it.kind === 'web') {
      ctx.save();
      ctx.strokeStyle = 'rgba(222,230,242,0.6)';
      ctx.lineWidth = 0.7;
      ctx.setLineDash([2.4, 2.4]);
      ctx.lineDashOffset = time * 5;
      ctx.beginPath();
      ctx.arc(it.x, it.y, 14, 0, TAU);
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(it.x, it.y);
      ctx.stroke();
      ctx.restore();
    }
  }
}

// El que encara ha d'arribar: la seva silueta, a mig fer
function ghostly(v, ctx, name, x, y, time) {
  ctx.save();
  ctx.globalAlpha = 0.52 + 0.16 * Math.sin(time * 5 + x);
  drawSprite(ctx, name, x, y, { res: v.res, scale: SPR, tint: ACC.warn.arrow, tintA: 0.5 });
  ctx.restore();
}

// Un fil de llum que va del company a la Vetlladora
function siphon(ctx, o, e, time) {
  const [x0, y0, x1, y1] = [o.x, o.y - o.r, e.x, e.y - e.r * 1.6];
  const [mx, my] = [(x0 + x1) / 2, Math.min(y0, y1) - 10 - Math.hypot(x1 - x0, y1 - y0) * 0.12];
  const at = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.setLineDash([2.2, 2.8]);
  ctx.lineDashOffset = -time * 12;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  for (const [w, c] of [[2.2, withAlpha(INK, 0.5)], [1, withAlpha('#ffcf8a', 0.8)]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.55 + i / 5) % 1;
    const [x, y] = at(t);
    const r = 0.8 + Math.sin(t * Math.PI) * 1.1;
    ctx.fillStyle = withAlpha('#ffb35a', 0.35);
    ctx.beginPath();
    ctx.arc(x, y, r * 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = withAlpha('#fff0c8', 0.9);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- La Presó: reixes i cadenes ----------

// Com d'alçada es veu una reixa ara mateix: de 0 (un rail a terra) a 1
function raised(v, p) {
  const a = animOf(v, p.id);
  if (a.up == null) a.up = p.up ? 1 : 0;
  const dt = clamp(v.clock - (a.upAt ?? v.clock), 0, 0.05);
  a.upAt = v.clock;
  a.up = p.up ? Math.min(1, a.up + dt * 10) : Math.max(0, a.up - dt * 5);
  return a.up;
}

// Els rails, a terra. Els que pujaran quan l'heroi s'aturi, amb la vora vermella: és el tros on no t'hi pots quedar
function rails(v, ctx, s, time, aim) {
  for (const p of s.props) {
    const d = PROPS[p.type];
    if (!p.alive || !d.gate || raised(v, p) >= 1) continue;
    drawSprite(ctx, d.low, p.x, p.y, { res: v.res, scale: COSA });
    if (!shuts(s, p) || s.phase === 'enemy') continue;
    const m = s.hero.r * 0.5;
    const end = aim && aim.pv.snap ? aim.pv.pts[aim.pv.pts.length - 1] : null;
    const hot = !!end && touches(p, end[0], end[1], m);
    const k = 0.5 + 0.5 * Math.sin(time * (hot ? 9 : 3.4) + p.x);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x - p.hw - m, p.y - p.hh - m, (p.hw + m) * 2, (p.hh + m) * 2, m);
    ctx.fillStyle = withAlpha(ACC.warn.base, hot ? 0.24 + 0.16 * k : 0.1 + 0.05 * k);
    ctx.fill();
    ctx.setLineDash([3.2, 2.6]);
    ctx.lineDashOffset = -time * 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = withAlpha(hot ? ACC.warn.hot : ACC.warn.base, (hot ? 0.85 : 0.5) + 0.15 * k);
    ctx.lineWidth = (hot ? 0.9 : 0.6) * ACC.warn.edge;
    ctx.stroke();
    ctx.setLineDash([]);
    // Fletxes amunt: pujarà
    ctx.strokeStyle = withAlpha(ACC.warn.arrow, 0.5 + 0.35 * k);
    ctx.lineWidth = 0.75;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const flat = p.hw > p.hh;
    const up = ACC.calm ? 0 : ((time * 1.4) % 1) * 1.6;
    for (const q of [-0.62, 0, 0.62]) {
      const [x, y] = flat ? [p.x + q * p.hw, p.y - up] : [p.x, p.y + q * p.hh - up];
      ctx.moveTo(x - 1.9, y + 1);
      ctx.lineTo(x, y - 0.9);
      ctx.lineTo(x + 1.9, y + 1);
    }
    ctx.stroke();
    ctx.restore();
  }
}

// L'ombra del que fa paret (murs i reixes): una tira al peu, amb els caires suaus
function footing(ctx, p, k) {
  for (const [m, o] of [[2.4, 0.16], [0.8, 0.22]]) {
    ctx.fillStyle = `rgba(4,3,8,${o * k})`;
    ctx.beginPath();
    ctx.roundRect(p.x - p.hw - m, p.y + p.hh - 2, p.hw * 2 + m * 2, 3 + m, 1.5 + m / 2);
    ctx.fill();
  }
}

// La reixa alçada (o pujant): va amb els altres objectes, perquè es pugui ser davant o darrere seu
function bars(v, ctx, p, d) {
  const k = raised(v, p);
  if (k <= 0) return;
  const a = animOf(v, p.id);
  const jig = ACC.calm ? 0 : a.sq * 1.6; // un cop la fa trontollar
  footing(ctx, p, k);
  ctx.save();
  ctx.globalAlpha = Math.min(1, k * 1.8);
  drawSprite(ctx, d.sprite, p.x + (p.hw > p.hh ? 0 : jig), p.y + (p.hw > p.hh ? jig * 0.6 : 0) + (1 - k) * 6, { res: v.res, scale: COSA, sy: p.hw > p.hh ? 0.4 + 0.6 * k : 1 });
  ctx.restore();
}

// La meitat de davant del grilló, per sobre dels peus
function anklet(v, ctx, s) {
  if (s.phase === 'flight' || s.phase === 'dead') return;
  const [x, y] = posOf(animOf(v, 0), s.hero);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(x, y + s.hero.r * 0.5, CUFF[0], CUFF[1], 0, 0, Math.PI);
  for (const [w, c] of [[2.7, INK], [1.3, '#aab2c6']]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
}

// Cap on mira qui porta el davant tapat, i cap on mira la resta
const facing = (e) => (mirrored(e) ? (Math.cos(e.mem.mir) < 0 ? -1 : 1) : e.face);

// La cadena, de la mà de qui l'aguanta al peu de l'heroi: baules de cara i de perfil. Fluixa, fa panxa; tibada, va recta
const LINK = 3.5;
// Llum de la gent del camí i dels seus trastos: alçada, radi, color i força
const LLUMS = { casera: [-33, 60, '#ffcf73', 0.62], fornal: [-11, 74, '#ff9a4a', 0.7], taula_te: [-9, 52, '#ffd08a', 0.6], carbo: [-3, 24, '#ff8a4a', 0.4] };
const CUFF = [6.6, 2.7]; // mig ample i mig alt de l'argolla del turmell
function leash(v, ctx, s, time) {
  const e = holder(s);
  if (!e) return;
  const h = s.hero;
  const flying = s.phase === 'flight';
  const [ex, ey] = posOf(animOf(v, e.id), e);
  const [hx, hy] = flying ? [h.x, h.y] : posOf(animOf(v, 0), h);
  const d = ENEMIES[e.type];
  const hand = (e.phase === 2 && d.phase2 && d.phase2.hand) || d.hand || [e.r, e.r];
  const [x0, y0] = [ex + facing(e) * hand[0], ey + e.r * 0.5 - hand[1]];
  const to = Math.atan2(y0 - hy, x0 - hx);
  const [x1, y1] = flying ? [hx, hy] : [hx + Math.cos(to) * CUFF[0], hy + h.r * 0.5 + Math.sin(to) * CUFF[1]];
  const far = Math.hypot(h.x - e.x, h.y - e.y);
  const tense = clamp((far / s.leash.len - 0.9) * 10, 0, 1);
  if (s.phase === 'aim') {
    // Fins on et deixa anar
    ctx.save();
    ctx.setLineDash([3.2, 2.8]);
    ctx.lineDashOffset = -time * 3;
    ctx.strokeStyle = withAlpha(PAL.steel, 0.55);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(e.x, e.y, s.leash.len, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  const sag = Math.max(0, s.leash.len - far) * 0.55 * (1 - tense);
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag];
  const L = Math.hypot(mx - x0, my - y0) + Math.hypot(x1 - mx, y1 - my);
  const n = Math.max(2, Math.round(L / LINK));
  ctx.save();
  ctx.lineCap = 'round';
  const face = new Path2D();
  const edge = new Path2D();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1;
    const y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1;
    const a = Math.atan2((1 - t) * (my - y0) + t * (y1 - my), (1 - t) * (mx - x0) + t * (x1 - mx));
    if (i % 2) {
      edge.moveTo(x - Math.cos(a) * 1.9, y - Math.sin(a) * 1.9);
      edge.lineTo(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9);
    } else {
      face.moveTo(x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5);
      face.ellipse(x, y, 2.5, 1.6, a, 0, TAU);
    }
  }
  // El grilló: aquí la meitat de darrere; la de davant va per sobre dels peus (vegeu `anklet`)
  if (!flying) {
    face.moveTo(hx - CUFF[0], hy + h.r * 0.5);
    face.ellipse(hx, hy + h.r * 0.5, CUFF[0], CUFF[1], 0, Math.PI, TAU);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.stroke(face);
  ctx.lineWidth = 2.7;
  ctx.stroke(edge);
  ctx.strokeStyle = tense > 0.5 ? '#ccd4e6' : '#979eb0';
  ctx.lineWidth = 0.95;
  ctx.stroke(face);
  ctx.lineWidth = 1.25;
  ctx.stroke(edge);
  ctx.restore();
}

// Titella: l'altra marca on pot saltar, amb el fil que hi va, la seva silueta i fins on picaria des d'allà.
// `there`: amb el llançament que s'apunta, és on acabarà
function strings(v, ctx, e, time, there) {
  const [bx, by] = e.mem.b;
  const d = ENEMIES[e.type];
  const z = (e.intent.zones || [])[0];
  const y0 = e.y + e.r * 0.45;
  const y1 = by + e.r * 0.45;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(d.glow, there ? 0.85 : 0.42);
  ctx.lineWidth = there ? 0.8 : 0.6;
  ctx.setLineDash([1.2, 2.6]);
  ctx.lineDashOffset = -time * (there ? 14 : 5);
  ctx.beginPath();
  ctx.moveTo(e.x, y0);
  ctx.quadraticCurveTo((e.x + bx) / 2, (y0 + y1) / 2 - 9, bx, y1);
  ctx.stroke();
  if (z && z.r) {
    ctx.strokeStyle = withAlpha(ACC.warn.base, there ? 0.6 : 0.2);
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 3.4]);
    ctx.beginPath();
    ctx.arc(bx, by, z.r, 0, TAU);
    ctx.stroke();
  }
  // La marca: la creu de fusta de qui la mou, dibuixada a terra
  ctx.setLineDash([]);
  for (const [w, col] of [[2.1, 'rgba(8,7,10,0.6)'], [1, withAlpha(d.glow, there ? 0.95 : 0.6)]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(bx - 5.4, y1 - 1.6);
    ctx.lineTo(bx + 5.4, y1 + 1.6);
    ctx.moveTo(bx - 4, y1 + 2.4);
    ctx.lineTo(bx + 4, y1 - 2.4);
    ctx.stroke();
  }
  ctx.globalAlpha = there ? 0.5 : 0.17 + 0.05 * Math.sin(time * 3 + e.id);
  drawSprite(ctx, d.sprite, bx, by + e.r * 0.5, { res: v.res, scale: escala(d), flip: e.face < 0, tint: d.glow, tintA: 0.7 });
  ctx.restore();
}

// On penja l'etiqueta del preu: al mig o, si allà la taparia algú, on hi hagi més lloc. No es mou fins que canvia la corda
const TAGS = new WeakMap();
function tagAt(s, e, y) {
  if (TAGS.has(e.intent)) return TAGS.get(e.intent);
  const near = [s.hero, ...s.enemies.filter((o) => o.alive), ...s.props.filter((p) => p.alive)].filter((o) => o.y > y - 6 && o.y < y + 40);
  let best = null;
  for (const k of [0.5, 0.36, 0.64, 0.22, 0.78, 0.13, 0.87]) {
    const room = near.reduce((m, o) => Math.min(m, Math.abs(o.x - RW * k) - (o.r || 8)), 14);
    if (!best || room > best.room) best = { x: RW * k, room };
  }
  TAGS.set(e.intent, best.x);
  return best.x;
}

// La corda del Troll, de banda a banda, amb el preu penjat: qui la travessa volant paga
function tollRope(ctx, s, time) {
  const e = ropeOf(s);
  if (!e || e.stun > 0) return;
  const y = e.intent.rope;
  const sag = ACC.calm ? 0 : Math.sin(time * 2.1) * 0.7;
  const pals = [5, RW - 5];
  ctx.save();
  ctx.lineCap = 'round';
  // L'ombra a terra diu exactament on és la ratlla
  ctx.strokeStyle = 'rgba(4,3,8,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pals[0], y);
  ctx.lineTo(pals[1], y);
  ctx.stroke();
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(pals[0], y - 7);
    ctx.quadraticCurveTo(RW / 2, y + 2 + sag, pals[1], y - 7);
    ctx.stroke();
  };
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  path();
  ctx.strokeStyle = '#d9b27a';
  ctx.lineWidth = 1.2;
  path();
  ctx.strokeStyle = 'rgba(110,64,34,0.85)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([0.4, 2.4]);
  path();
  ctx.setLineDash([]);
  for (const x of pals) {
    // Pals de barrera, amb franges
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1.8, y - 10.6, 3.6, 12);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#e6ddcb' : '#b8322f';
      ctx.fillRect(x - 1.1, y - 9.9 + i * 2.7, 2.2, 2.7);
    }
  }
  // El preu: les monedes o, si no te'n queda cap, mig cor
  const px = tagAt(s, e, y);
  const up = -Math.abs(px - RW / 2) / 46;
  const poor = s.purse <= 0;
  const n = poor ? 1 : Math.min(e.intent.price, s.purse);
  const ty = y + 3.2 + up + sag * 0.5;
  const w = 15.5;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(px, y - 2.4 + up + sag * 0.5);
  ctx.lineTo(px, ty - 1);
  ctx.stroke();
  ctx.fillStyle = '#e9d8b2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(px - w / 2 + 2, ty - 1.6);
  ctx.lineTo(px + w / 2 - 2, ty - 1.6);
  ctx.lineTo(px + w / 2, ty + 0.6);
  ctx.lineTo(px + w / 2, ty + 7.4);
  ctx.lineTo(px - w / 2, ty + 7.4);
  ctx.lineTo(px - w / 2, ty + 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.font = '6.4px "Rebot Tinta", "Rebot Text", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3a1714';
  ctx.fillText(poor ? '−½' : `−${n}`, px + 1.2, ty + 3.5);
  ctx.drawImage(icon(poor ? 'heart' : 'coin', 28), px + 1.7, ty + 0.4, 5.4, 5.4);
  ctx.restore();
}

// Qui envestirà cap a un tros sense barana: una fletxa que diu que caurà
function drops(ctx, s, time) {
  for (const e of s.enemies) {
    const g = e.alive && dropping(s, e);
    if (!g) continue;
    const x = g.side < 0 ? 0 : RW;
    const k = ACC.calm ? 0.5 : (time * 1.3) % 1;
    ctx.save();
    ctx.translate(x + g.side * (1.5 + k * 2.2), g.y + k * 3.4);
    ctx.scale(g.side, 1);
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(k * Math.PI);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [w, col] of [[3.2, 'rgba(8,7,10,0.85)'], [1.5, PAL.gold]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(-7, -4.5);
      ctx.quadraticCurveTo(1.6, -5.5, 2, 3.6);
      ctx.moveTo(-1.4, 0.8);
      ctx.lineTo(2, 4.6);
      ctx.lineTo(5.2, 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Foc que crema a terra: el rogle socarrimat i les llengües, de les del fons a les del davant
function flames(v, ctx, hz, time) {
  ctx.fillStyle = 'rgba(18,8,6,0.4)';
  ctx.beginPath();
  ctx.ellipse(hz.x, hz.y + 1, hz.r * 0.95, hz.r * 0.76, 0, 0, TAU);
  ctx.fill();
  const seed = Math.floor(hz.x * 5 + hz.y);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + seed;
    const d = hz.r * (i ? 0.38 + 0.34 * ((i * 0.618) % 1) : 0);
    hot.push([hz.x + Math.cos(a) * d, hz.y + Math.sin(a) * d * 0.78 + 2.5, 7.4 + ((i * 5) % 4) * 1.3, seed + i]);
  }
  hot.sort((p, q) => p[1] - q[1]);
  for (const [x, y, h, k] of hot) tongue(v, ctx, x, y, h, time, k);
  hot.length = 0;
}
const hot = [];

function zonePath(ctx, z, wob) {
  ctx.beginPath();
  if (z.shape === 'dark') {
    // Foscor: tota la sala, amb un forat a cada claror
    ctx.rect(0, 0, RW, RH);
    for (const l of z.holes || []) {
      ctx.moveTo(l.x + l.r, l.y);
      ctx.arc(l.x, l.y, l.r, 0, TAU, true);
    }
    return;
  }
  if (z.shape === 'ring') {
    // Anell: el cercle de dins va en sentit contrari i fa de forat
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const r = z.r1 * (1 + noise1((i % n) * 0.8, 31 + wob) * 0.02);
      if (i) ctx.lineTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
      else ctx.moveTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
    }
    ctx.closePath();
    for (let i = n; i >= 0; i--) {
      const a = (i / n) * TAU;
      const r = z.r0 * (1 + noise1((i % n) * 0.8, 47 + wob) * 0.03);
      if (i < n) ctx.lineTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
      else ctx.moveTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
    }
  } else if (z.shape === 'circle') {
    const n = 44;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      const r = z.r * (1 + noise1((i % n) * 0.8, 31 + wob) * 0.022);
      const x = z.x + Math.cos(a) * r;
      const y = z.y + Math.sin(a) * r;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
  } else if (z.shape === 'band') {
    const cx = Math.cos(z.ang);
    const cy = Math.sin(z.ang);
    const nx = -cy * z.hw;
    const ny = cx * z.hw;
    ctx.moveTo(z.x + nx, z.y + ny);
    ctx.lineTo(z.x + cx * z.len + nx, z.y + cy * z.len + ny);
    ctx.lineTo(z.x + cx * z.len - nx, z.y + cy * z.len - ny);
    ctx.lineTo(z.x - nx, z.y - ny);
  }
  ctx.closePath();
}

// Cercles dels enemics que ajuden els altres: l'escut del guardià (blau acer) i el foc que cura (verd).
// No fan mal: per això no es dibuixen com les zones de perill.
function supports(ctx, s, time) {
  for (const e of s.enemies) {
    if (!e.alive || e.stun > 0) continue;
    const a = ENEMIES[e.type].aura;
    const r = a ? a.r : e.intent && e.intent.kind === 'mend' ? e.intent.r : 0;
    if (!r) continue;
    const col = a ? PAL.steel : ACC.warn.heal;
    ctx.save();
    ctx.fillStyle = withAlpha(col, 0.045);
    ctx.beginPath();
    ctx.arc(e.x, e.y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = withAlpha(col, 0.5 + 0.14 * Math.sin(time * 3 + e.id));
    ctx.lineWidth = 0.7;
    ctx.setLineDash([3.2, 2.6]);
    ctx.lineDashOffset = time * (a ? -4 : 4);
    ctx.beginPath();
    ctx.arc(e.x, e.y, r, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// La claror dels fanals encesos: fins on arriba (el que compta per a les regles) i quants torns li queden
function pools(ctx, s, time) {
  for (const l of lamps(s)) {
    ctx.save();
    // Una bassa de llum càlida damunt del terra fosc, més viva al peu del fanal
    const gr = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    gr.addColorStop(0, withAlpha(PAL.lamp, 0.3));
    gr.addColorStop(0.6, withAlpha(PAL.lamp, 0.13));
    gr.addColorStop(1, withAlpha(PAL.lamp, 0.06));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, TAU);
    ctx.fill();
    // A l'últim torn, la vora parpelleja
    ctx.strokeStyle = withAlpha(PAL.lamp, l.left > 1 ? 0.6 + 0.12 * Math.sin(time * 3 + l.id) : 0.35 + 0.3 * Math.sin(time * 9));
    ctx.lineWidth = 0.75;
    ctx.setLineDash([3.2, 2.6]);
    ctx.lineDashOffset = time * 4;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// Encongeix la lletra que hi ha posada fins que el text cap a l'amplada `max`
function fit(ctx, text, max) {
  const w = ctx.measureText(text).width;
  if (w > max) ctx.font = ctx.font.replace(/([\d.]+)px/, (m, n) => `${(n * max) / w}px`);
}

// El que diu la línia de sobre la barra de vida del cap: el nom o, si està en un estat especial, què vol dir
function bossLine(boss, s) {
  const d = ENEMIES[boss.type];
  const name = boss.phase === 2 && d.phase2 ? d.phase2.name : d.name;
  const it = boss.intent || {};
  if (boss.ward) return [name, '#ffb59c'];
  if (d.jail) {
    // El Carceller: les seves reixes l'enxampen a ell també
    if (boss.open) return ['Clavat a la reixa: rep el doble de mal', PAL.gold];
    if (s.props.some((p) => p.alive && PROPS[p.type].gate && shuts(s, p) && touches(p, boss.x, boss.y, boss.r * 0.5))) return ['Damunt d’un rail: atura’t i el clavaràs', PAL.gold];
    if (it.kind === 'hunt') return ['Vindrà a buscar-te: posa-hi una reixa pel mig', '#ffd9a0'];
    return ['Davant de ferro: pica’l per darrere', '#cdd6ea'];
  }
  if (d.stone) {
    // El Troll del Peatge: només obre la guàrdia si queda penjant d'on falta la barana
    if (boss.open) return ['A la vora: rep el doble de mal', PAL.gold];
    if (it.kind === 'charge') return dropping(s, boss) ? ['Caurà per la vora!', PAL.gold] : ['Pell de pedra: gairebé no rep mal', '#ffd890'];
    return boss.mem.next === 'charge' ? ['Envestirà: posa’t davant d’un forat', '#ffd9a0'] : ['Pell de pedra: gairebé no rep mal', '#ffd890'];
  }
  if (boss.open && d.plural) return ['Atordits: reben el doble de mal', PAL.gold];
  if (boss.open) return [d.fem ? 'Atordida: rep el doble de mal' : 'Atordit: rep el doble de mal', PAL.gold];
  if (it.kind === 'knell') return [T('Toc de morts: trenca’l a cops ({n}/{total})', { n: Math.min(it.need, Math.round(boss.mem.got || 0)), total: it.need }), '#ffd9a0'];
  if (d.straw) return scalding(boss) ? ['Encès: crema. Tira-li una carbassa', '#ff9a5c'] : ['De palla: tira-li una carbassa', '#ffd890'];
  if (spiky(boss)) return ['Tancada: punxa, no la toquis', '#d7efa0'];
  if (scalding(boss)) return ['Roent: si el toques, et cremes', '#ff9a5c'];
  if (d.weights) {
    const left = s.props.filter((p) => PROPS[p.type].weight && !p.down).length;
    if (it.kind === 'midnight') return ['Les dotze: acosta’t al seu peu', '#ff9a7c'];
    return [T('Toca els contrapesos per aturar-lo ({n}/{total})', { n: 2 - left, total: 2 }), '#ffd890'];
  }
  if (d.twin) {
    if (boss.mem.tired) return ['Refets: espera que tornin a picar', '#ffd890'];
    return [T('Toca’ls tots dos en un llançament ({n}/{total})', { n: boss.mem.shot === s.stats.shots ? boss.mem.hit.length : 0, total: 2 }), '#ffd890'];
  }
  if (d.shut) return boss.mem.out ? ['Ha sortit: ara rep tot el mal', PAL.gold] : ['Tancat a casa: gairebé no rep mal', '#ffd890'];
  if (d.shade) {
    // L'Apagallums: què cal fer depèn de si és a les fosques o dins la claror d'un fanal
    if (it.kind === 'eclipse') return ['Eclipsi: refugia’t a la claror', '#ffd9a0'];
    return shaded(s, boss) ? ['A les fosques: encén un fanal', '#a9c6ff'] : ['A la claror: rep tot el mal', PAL.gold];
  }
  if (d.front) {
    // La Mirallera: a la primera fase el mirall cau sol quan es clava a la paret; a la segona, s'ha de trencar per darrere
    if (boss.phase !== 2) return mirrored(boss) ? ['Emmirallada: pica-la per darrere', '#e3c4ff'] : ['Clavada a la paret: sense mirall', PAL.gold];
    if (mirrored(boss)) return [T('Trenca-li el mirall per darrere ({n}/{total})', { n: boss.mem.cracks || 0, total: d.phase2.cracks }), boss.mem.cracks ? '#ffb7ec' : '#e3c4ff'];
  }
  return [name, '#ffb59c'];
}

// Omple el camí actual de ratlles inclinades. Van en una rajola que es repeteix: així no cal retallar cada zona, que és
// el que més costava de pintar quan n'hi ha moltes alhora.
const hatches = new Map();
function hatch(ctx, gap, x, y, alpha) {
  const key = ACC.warn.base + gap;
  let h = hatches.get(key);
  if (!h) {
    const n = 64;
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const c = cv.getContext('2d');
    c.strokeStyle = ACC.warn.base;
    c.lineWidth = (0.5 / gap) * n;
    c.beginPath();
    for (const d of [-n, 0, n]) {
      c.moveTo(d - n, n * 2);
      c.lineTo(d + n * 2, -n);
    }
    c.stroke();
    h = { p: ctx.createPattern(cv, 'repeat'), k: gap / n };
    hatches.set(key, h);
  }
  h.p.setTransform(new DOMMatrix([h.k, 0, 0, h.k, x, y]));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = h.p;
  ctx.fill();
  ctx.restore();
}

function zone(ctx, z, time, boil, hot, vis) {
  const pulse = hot ? 0.5 + 0.5 * Math.sin(time * 9) : 0;
  if (z.shape === 'dark') {
    // Eclipsi: tota la sala és perill, tret de la claror dels fanals encesos
    ctx.save();
    zonePath(ctx, z, 0);
    ctx.fillStyle = withAlpha(ACC.warn.base, (0.1 + 0.05 * Math.sin(time * 6) + pulse * 0.06) * vis);
    ctx.fill();
    // Ratllat d'esbós, com a les altres zones
    hatch(ctx, 7, 0, RH, 0.11 * ACC.warn.hatch * vis);
    if (vis >= 1) {
      ctx.globalAlpha = 0.9;
      ctx.drawImage(icon('heart', 28), RW / 2 - 3.75, 22, 7.5, 7.5);
    }
    ctx.restore();
    return;
  }
  if (z.kind === 'knell') {
    // Toc de morts: arriba a tota la sala. En lloc d'omplir-la de ratlles, un vel vermell i les ones que surten de la campana
    const e = z.src;
    ctx.save();
    ctx.fillStyle = withAlpha(ACC.warn.base, (0.07 + 0.05 * Math.sin(time * 6)) * vis);
    ctx.fillRect(0, 0, RW, RH);
    if (e) {
      ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.5 * vis);
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3.2, 2.6]);
      for (let i = 0; i < 4; i++) {
        const r = 24 + ((time * 26 + i * 60) % 240);
        ctx.globalAlpha = clamp(1 - r / 264, 0, 1);
        ctx.beginPath();
        ctx.arc(e.x, e.y, r, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }
  if (z.kind === 'hunt') return prowl(ctx, z, time, pulse, hot, vis);
  ctx.save();
  zonePath(ctx, z, boil % 3);
  ctx.fillStyle = withAlpha(ACC.warn.base, (0.085 + pulse * 0.1) * vis);
  ctx.fill();
  // Ratllat d'esbós a dins
  const round = z.shape !== 'band';
  hatch(ctx, 5.5, round ? z.x : z.x + (Math.cos(z.ang) * z.len) / 2, round ? z.y : z.y + (Math.sin(z.ang) * z.len) / 2, 0.1 * ACC.warn.hatch * vis);
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(hot ? ACC.warn.hot : ACC.warn.base, (0.6 + pulse * 0.4) * vis);
  ctx.lineWidth = (hot ? 0.85 : 0.6) * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  if ((z.kind === 'charge' || z.kind === 'rebound') && z.shape === 'band') {
    // Envestida: unes fletxes que corren cap on anirà l'enemic
    const ux = Math.cos(z.ang);
    const uy = Math.sin(z.ang);
    const w = Math.min(z.hw * 0.55, 4.5);
    ctx.strokeStyle = withAlpha(ACC.warn.arrow, 0.75 * vis);
    ctx.lineWidth = 0.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let d = 12 + ((time * 12) % 16); d < z.len - 3; d += 16) {
      const px = z.x + ux * d;
      const py = z.y + uy * d;
      ctx.moveTo(px - ux * 2.8 - uy * w, py - uy * 2.8 + ux * w);
      ctx.lineTo(px, py);
      ctx.lineTo(px - ux * 2.8 + uy * w, py - uy * 2.8 - ux * w);
    }
    ctx.stroke();
  }
  if (z.kind === 'chain' && !z.spears) {
    // L'argolla: les baules que sortiran, corrent cap enfora
    ctx.strokeStyle = withAlpha(ACC.warn.arrow, 0.7 * vis);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let d = 10 + ((time * 14) % 9); d < z.len - 3; d += 9) {
      const [px, py] = [z.x + Math.cos(z.ang) * d, z.y + Math.sin(z.ang) * d];
      ctx.moveTo(px + Math.cos(z.ang) * 2.7, py + Math.sin(z.ang) * 2.7);
      ctx.ellipse(px, py, 2.7, 1.6, z.ang, 0, TAU);
    }
    ctx.stroke();
  }
  if (z.dmg >= 2 && vis >= 1) {
    // Cop fort: un cor sencer a la vora de la zona diu que en treu un de sencer
    const sz = 7.5;
    const [mx, my] = z.shape === 'band' ? [z.x + Math.cos(z.ang) * z.len * 0.5, z.y + Math.sin(z.ang) * z.len * 0.5] : [z.x, z.y + (z.shape === 'ring' ? (z.r0 + z.r1) / 2 : z.r - 6)];
    ctx.globalAlpha = 0.9;
    ctx.drawImage(icon('heart', 28), mx - sz / 2, my - sz / 2, sz, sz);
  }
  ctx.restore();
}

// El Carceller surt a buscar-te: la vora diu fins on arriba el seu cop, i darrere de cada reixa s'encongeix. A dins, fletxes
// que surten d'ell: el que pica és ell quan arriba, no el terra
function prowl(ctx, z, time, pulse, hot, vis) {
  const n = 144;
  const at = (a) => (z.rim ? rimAt(z, a) : z.r);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const r = at(a);
    if (i) ctx.lineTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
    else ctx.moveTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = withAlpha(ACC.warn.base, (0.075 + pulse * 0.07) * vis);
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash([7, 3.4]);
  ctx.lineDashOffset = -time * 8;
  ctx.strokeStyle = withAlpha(hot ? ACC.warn.hot : ACC.warn.base, (0.62 + pulse * 0.38) * vis);
  ctx.lineWidth = (hot ? 1.1 : 0.85) * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  const N = 12;
  const run = (time * 0.42) % 1;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * TAU;
    const R = at(a) - 5;
    for (const q of [run, (run + 0.5) % 1]) {
      const d = 20 + (R - 20) * q;
      if (R < 26) continue;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const [px, py] = [z.x + ux * d, z.y + uy * d];
      ctx.strokeStyle = withAlpha(ACC.warn.arrow, 0.6 * Math.sin(q * Math.PI) * vis);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(px - ux * 2.4 - uy * 3, py - uy * 2.4 + ux * 3);
      ctx.lineTo(px, py);
      ctx.lineTo(px - ux * 2.4 + uy * 3, py - uy * 2.4 - ux * 3);
      ctx.stroke();
    }
  }
  if (z.dmg >= 2 && vis >= 1) {
    ctx.globalAlpha = 0.9;
    ctx.drawImage(icon('heart', 28), z.x - 3.75, z.y + at(Math.PI / 2) - 10, 7.5, 7.5);
  }
  ctx.restore();
}

const ROLLING = '#ffb35a'; // el color de les carbasses
function aimLine(ctx, s, aim, time) {
  const h = s.hero;
  const cx = Math.cos(aim.ang);
  const cy = Math.sin(aim.ang);
  const hot = aim.power > 0.97;
  const col = hot ? '#e9fdff' : PAL.spirit;
  ctx.save();
  // La fona: dues tires que s'estiren cap enrere
  const back = 7 + aim.power * 24;
  const bx = h.x - cx * back;
  const by = h.y - cy * back;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(PAL.bone, 0.75);
  ctx.lineWidth = 0.9;
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(h.x - cy * 5 * k, h.y + cx * 5 * k);
    ctx.quadraticCurveTo(h.x - cx * back * 0.5 - cy * 2.5 * k, h.y - cy * back * 0.5 + cx * 2.5 * k, bx, by);
    ctx.stroke();
  }
  ctx.fillStyle = withAlpha(PAL.bone, 0.9);
  ctx.beginPath();
  ctx.arc(bx, by, 1.5, 0, TAU);
  ctx.fill();

  // Punts de la trajectòria
  const pts = aim.pv.pts;
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const gap = 5.4;
  let d = 9 + ((time * 16) % gap);
  ctx.globalCompositeOperation = 'lighter';
  let acc = 0;
  let turns = 0; // rebots fins aquí (els punts d'una roda no ho són)
  for (let i = 1; i < pts.length; i++) {
    if (i > 1 && !pts[i - 1][2]) turns++;
    const ax = pts[i - 1][0];
    const ay = pts[i - 1][1];
    const L = Math.hypot(pts[i][0] - ax, pts[i][1] - ay);
    // El primer tram és el més segur: després de cada rebot els punts s'apaguen una mica
    const dim = Math.max(0.45, 1 - turns * 0.22);
    while (d < acc + L) {
      const t = (d - acc) / L;
      const k = d / total;
      ctx.fillStyle = withAlpha(col, (0.95 - k * 0.5) * dim);
      ctx.beginPath();
      ctx.arc(ax + (pts[i][0] - ax) * t, ay + (pts[i][1] - ay) * t, (1.3 - k * 0.45) * (0.7 + dim * 0.3), 0, TAU);
      ctx.fill();
      d += gap;
    }
    acc += L;
  }
  // Una carbassa que picarà: cap on sortirà rodolant i on s'aturarà o amb qui toparà
  for (const r of aim.pv.rolls || []) {
    const L = Math.hypot(r.x1 - r.x0, r.y1 - r.y0);
    for (let q = r.r + 2 + ((time * 16) % gap); q < L; q += gap) {
      const t = q / L;
      ctx.fillStyle = withAlpha(ROLLING, 0.85 - t * 0.35);
      ctx.beginPath();
      ctx.arc(r.x0 + (r.x1 - r.x0) * t, r.y0 + (r.y1 - r.y0) * t, 1.15, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = withAlpha(ROLLING, r.hit ? 0.9 : 0.5);
    ctx.lineWidth = r.hit ? 0.9 : 0.6;
    ctx.beginPath();
    ctx.arc(r.x1, r.y1, r.r, 0, TAU);
    ctx.stroke();
  }
  // On rebota: una marca a cada punt de contacte
  turns = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, bent] = pts[i];
    if (bent) continue;
    const dim = Math.max(0.5, 1 - turns++ * 0.22);
    ctx.strokeStyle = withAlpha(col, 0.85 * dim);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(x, y, 2.3, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = withAlpha(col, 0.9 * dim);
    ctx.beginPath();
    ctx.arc(x, y, 0.85, 0, TAU);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  const hit = aim.pv.hit;
  for (const hit of marksOf(aim)) {
    // Objectiu: l'anell queda fix i sencer si el cop l'acaba
    ctx.strokeStyle = withAlpha(hit.bad ? ACC.warn.base : hit.armor ? PAL.stone : hit.kill ? PAL.gold : col, 0.9);
    ctx.lineWidth = hit.kill ? 1 : 0.8;
    if (!hit.kill) {
      ctx.setLineDash([2.4, 2]);
      ctx.lineDashOffset = time * 6;
    }
    ctx.beginPath();
    ctx.arc(hit.tx, hit.ty, hit.tr + 3.5, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // On serà l'heroi en tocar
    ctx.strokeStyle = withAlpha(col, 0.45);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(hit.x, hit.y, h.r, 0, TAU);
    ctx.stroke();
  }
  if (aim.pv.stopped || (hit && hit.pit)) {
    const e = pts[pts.length - 1];
    ctx.strokeStyle = withAlpha((hit && hit.pit) || aim.pv.snap ? PAL.ember : col, 0.9);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(e[0], e[1], h.r, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

// Tots els que la guia toca: els que travessarà i l'últim, on s'atura
const marksOf = (aim) => [...aim.pv.thru, aim.pv.hit].filter((o) => o && o.tr);

// El mal que farà el cop, escrit sobre l'objectiu (es dibuixa per sobre dels personatges)
function aimLabel(ctx, hit) {
  if (!hit.id || hit.armor || !hit.dmg) return;
  const y = hit.ty - hit.tr - 15;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.font = '7px "Rebot Tinta", "Rebot Text", sans-serif';
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.92;
  ctx.strokeText(`−${hit.dmg}`, hit.tx, y);
  ctx.fillStyle = hit.kill ? PAL.gold : PAL.bone;
  ctx.fillText(`−${hit.dmg}`, hit.tx, y);
  ctx.restore();
}

function shadow(ctx, x, y, r, a = 0.42) {
  ctx.fillStyle = `rgba(4,3,8,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
  ctx.fill();
}

// L'armadura que l'Escuder ha deixat plantada: dreta, i amb un escut a sobre per cada cop que encara pot parar
function suit(v, ctx, p, time) {
  const a = animOf(v, p.id);
  const [x, y, hop] = posOf(a, p);
  shadow(ctx, x, y + p.r * 0.45, p.r * 1.15);
  const sq = a.sq * 0.25;
  const jig = a.tw && !ACC.calm ? Math.sin(time * 26) * 0.08 : 0; // quan camina sola (variant), trontolla
  drawSprite(ctx, 'escuder_arm', x, y + p.r * 0.5 - hop, { res: v.res, scale: SPR, flip: p.face < 0, sx: 1 + sq, sy: 1 - sq, lean: jig, tint: PAL.bone, tintA: a.flash * 0.75 });
  for (let i = 0; i < p.top; i++) {
    const cx = x + (i - (p.top - 1) / 2) * 5.4;
    const cy = y + p.r * 0.5 + 6; // sota els peus, com la vida dels enemics
    const full = i < p.hp;
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 2.2);
    ctx.lineTo(cx + 2, cy - 2.2);
    ctx.lineTo(cx + 2, cy + 0.3);
    ctx.quadraticCurveTo(cx + 1.7, cy + 2.1, cx, cy + 2.9);
    ctx.quadraticCurveTo(cx - 1.7, cy + 2.1, cx - 2, cy + 0.3);
    ctx.closePath();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = full ? PAL.steel : '#26232c';
    ctx.fill();
  }
}

// El foc que ha escopit la Víbria: creix de cop i es desfà. El rellotge (t) l'avança main.js
const FOC = 0.42;
function alenada(v, ctx, f) {
  const k = f.t / FOC;
  if (k >= 1) {
    v.foc = null;
    return;
  }
  const nom = Math.floor(f.t * 14) % 2 ? 'vibria_x1' : 'vibria_x2';
  const [, dalt, ample, alt] = SPRITES[nom].box;
  const l = f.r * Math.min(1, 0.4 + k * 4);
  const c = dalt + alt / 2;
  const m = l / ample;
  const x = f.x + (Math.cos(f.a) * l) / 2;
  const y = f.y - 3 + (Math.sin(f.a) * l) / 2;
  drawSprite(ctx, nom, x, y - c, { res: v.res, scale: m, sy: (2 * f.r * Math.tan(HEROES.vibria.obre)) / (alt * m), pivotY: c, rot: f.a, alpha: Math.min(1, (1 - k) * 2.4) });
}

// Les cartes del Carter: giren a l'aire i es queden clavades a la paret fins que tornen
const POST = '#ffe2a6';
function letters(v, ctx, s, time) {
  for (const m of s.shot.mail) {
    const ang = Math.atan2(m.vy, m.vx);
    if (m.st === 'stuck') {
      drawSprite(ctx, 'carta', m.x - Math.cos(ang) * 1.5, m.y - Math.sin(ang) * 1.5, { res: v.res, scale: SPR, rot: ang + 0.35 + Math.sin(time * 5 + m.x) * 0.05 });
      continue;
    }
    // Estela: una pinzellada que s'aprima cap enrere
    const len = 26;
    const x1 = m.x - Math.cos(ang) * len;
    const y1 = m.y - Math.sin(ang) * len;
    const nx = -Math.sin(ang) * 2.1;
    const ny = Math.cos(ang) * 2.1;
    const gr = ctx.createLinearGradient(m.x, m.y, x1, y1);
    gr.addColorStop(0, withAlpha(POST, 0.62));
    gr.addColorStop(1, withAlpha(POST, 0));
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(m.x + nx, m.y + ny);
    ctx.lineTo(x1, y1);
    ctx.lineTo(m.x - nx, m.y - ny);
    ctx.fill();
    shadow(ctx, m.x, m.y + 9, 3.4, 0.24);
    drawSprite(ctx, 'carta', m.x, m.y, { res: v.res, scale: SPR, rot: m.st === 'back' ? -time * 22 : time * 22 });
  }
}

// Una carbassa: dreta quan és quieta, feta una bola quan rodola
function pumpkin(v, ctx, p, d) {
  const a = animOf(v, p.id);
  const sp = Math.hypot(p.vx || 0, p.vy || 0);
  const going = sp > ROLL.stop;
  const step = Math.hypot(p.x - (a.px ?? p.x), p.y - (a.py ?? p.y));
  a.rot = going ? (a.rot || 0) + (step / p.r) * 0.9 * (p.vx >= 0 ? 1 : -1) : 0;
  a.px = p.x;
  a.py = p.y;
  // En aturar-se s'asseu a terra
  if (a.going && !going) a.sqv = 9;
  a.going = going;
  const sq = a.sq * 0.22;
  if (going) {
    shadow(ctx, p.x, p.y + p.r * 0.7, p.r, 0.36);
    drawSprite(ctx, d.ball, p.x, p.y, { res: v.res, scale: COSA, rot: a.rot, sx: 1 + sq, sy: 1 - sq });
    volume(ctx, p.x, p.y, p.r + 0.6);
    return;
  }
  shadow(ctx, p.x, p.y + p.r * 0.45, p.r * 1.2, 0.4);
  drawSprite(ctx, p.worn ? d.worn : d.sprite, p.x, p.y + p.r * 0.5, { res: v.res, scale: COSA, sx: 1 + sq, sy: 1 - sq, flip: p.id % 2 === 1 });
}

const MIRA = new Set(['roca', 'columna', 'runa', 'esquerda', 'cristall', 'drusa', 'bolet_salt', 'gerra']);
function prop(v, ctx, p) {
  const d = PROPS[p.type];
  if (d.suit) return suit(v, ctx, p, v.clock);
  if (d.roll) return pumpkin(v, ctx, p, d);
  if (d.gate) return bars(v, ctx, p, d);
  const a = v.anim.get(p.id);
  if (d.warm) {
    // Claror de la foguera a terra
    const r = 50 + noise1(v.clock * 3.1, 5) * 5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    gr.addColorStop(0, withAlpha('#ff9a4a', 0.26 + noise1(v.clock * 4.3, 9) * 0.05));
    gr.addColorStop(1, withAlpha('#ff9a4a', 0));
    ctx.fillStyle = gr;
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    ctx.restore();
  }
  if (p.hw) footing(ctx, p, 1);
  else shadow(ctx, p.x, p.y + p.r * 0.45, p.r * 1.15, 0.38);
  const sq = a && !p.hw ? a.sq * 0.22 : 0;
  const nom = p.down && d.down ? d.down : p.lit > 0 && d.on ? d.on : p.used && d.used ? d.used : d.worn && p.hp < d.hits ? d.worn : d.sprite === 'roca' ? v.theme.peces.roca : d.sprite;
  // Les pedres i les runes, cadascuna mirant cap a un costat
  const flip = MIRA.has(p.type) && (p.id * 7) % 3 === 1;
  const fall = a && a.drop ? 900 * a.drop : 0; // encara cau del sostre
  drawSprite(ctx, nom, p.x, p.y + p.r * 0.5 - fall, { res: v.res, scale: COSA, sx: 1 + sq, sy: 1 - sq, flip });
}

// Icona del tret d'un campió: dues fletxes (ràpid), un escut (blindat) o un esclat (explosiu)
function traitIcon(ctx, trait, x, y, color, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 0.5);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = () => {
    ctx.beginPath();
    if (trait === 'rapid') {
      for (const k of [-2.6, 0.2]) {
        ctx.moveTo(k, -2.2);
        ctx.lineTo(k + 2.2, 0);
        ctx.lineTo(k, 2.2);
      }
    } else if (trait === 'blindat') {
      ctx.moveTo(-2.3, -2.4);
      ctx.lineTo(2.3, -2.4);
      ctx.lineTo(2.3, 0.3);
      ctx.quadraticCurveTo(1.9, 2.3, 0, 3);
      ctx.quadraticCurveTo(-1.9, 2.3, -2.3, 0.3);
      ctx.closePath();
    } else {
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 1.3 : 3;
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    }
  };
  path();
  ctx.strokeStyle = INK;
  ctx.lineWidth = trait === 'rapid' ? 2.1 : 1.2;
  ctx.stroke();
  if (trait === 'rapid') {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

// Mentre entra un cap, la sala s'enfosqueix i només queda clar el seu lloc
function spotlight(ctx, s, intro) {
  const e = s.enemies.find((o) => o.boss);
  if (!e) return;
  const k = Math.min(1, intro.t * 4) * clamp((INTRO.dur - intro.t) * 3, 0, 1);
  // Amb dos bessons, el focus els agafa tots dos
  const x = ENEMIES[e.type].twin ? RW / 2 : e.x;
  const far = ENEMIES[e.type].twin ? 150 : 110;
  const w = ctx.createRadialGradient(x, e.y - 8, far - 92, x, e.y - 8, far);
  w.addColorStop(0, 'rgba(6,5,10,0)');
  w.addColorStop(1, `rgba(6,5,10,${0.72 * k})`);
  ctx.fillStyle = w;
  ctx.fillRect(-60, -60, RW + 120, RH + 120);
}

// Entrada d'un cap: com es dibuixa a cada moment (k, de 0 a 1) fins que és del tot a la sala
//   cau: cau del sostre · brota: surt de terra · foc: s'encén · vidre: gira com una fulla de mirall · fosca: surt de la foscor
export const INTRO = { from: 0.4, len: 0.55, dur: 1.5 };
function entrance(how, k) {
  if (how === 'cau') return { lift: 230 * (1 - k * k), sx: 0.94, sy: 1.08, a: 1, glow: 0 };
  if (how === 'brota') {
    const b = 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
    return { lift: 0, sx: 1.25 - 0.25 * k, sy: Math.max(0.02, b), a: 1, glow: 0 };
  }
  if (how === 'foc') return { lift: 0, sx: 0.6 + 0.4 * k, sy: 0.5 + 0.5 * k, a: Math.min(1, k * 2), glow: 1 - k };
  if (how === 'vidre') return { lift: 0, sx: Math.max(0.03, Math.abs(Math.cos((1 - k) * Math.PI * 2.5))), sy: 1, a: Math.min(1, k * 3), glow: (1 - k) * 0.8 };
  return { lift: 0, sx: 1, sy: 1, a: k, glow: 0 };
}

// Els de la Torre van amb corda: es mouen a batzegades
const CORDA = new Set(['corda', 'cucut', 'engranatge', 'sorra', 'cucut_rei', 'rellotger']);

function enemy(v, ctx, it, time, s, intro) {
  const e = it.o;
  const a = it.a;
  const d = ENEMIES[e.type];
  const x = it.x;
  const y = it.y;
  const come = (e.boss || d.link) && intro ? entrance(ACC.calm ? 'fosca' : (d.link ? ENEMIES[d.link] : d).entry, clamp((intro.t - INTRO.from) / INTRO.len, 0, 1)) : null;
  if (come && come.a < 0.02) return;
  const lift = (e.fly ? 7 + Math.sin(time * 4 + a.ph) * 1.6 : 0) + (come ? come.lift : 0);
  const off = hung(e) && !a.tw; // agafat a la vora, amb mig cos a fora
  if (!off) shadow(ctx, x, y + e.r * 0.45, e.r * (e.fly ? 0.8 : 1.12), e.fly ? 0.28 : 0.42);
  const br = Math.sin(time * 2.6 + a.ph) * 0.025;
  const spawn = a.pop > 0 ? 1 - (a.pop / 0.25) * 0.5 : 1;
  const lx = off ? (e.x < RW / 2 ? 9 : -9) : a.lunge > 0 ? Math.sin(a.lunge * Math.PI) * 3 * e.face : 0; // penjant, que se li vegi la cara
  if (guarded(s, e)) {
    // Cobert per un guardià: un cèrcol d'acer als peus
    ctx.strokeStyle = withAlpha(PAL.steel, 0.8);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(x, y + e.r * 0.45, e.r * 1.35, e.r * 0.68, 0, 0, TAU);
    ctx.stroke();
  }
  // Un cap a la segona fase té un altre dibuix; la flor, a més, un de tancada
  const two = e.phase === 2 ? d.phase2 || d.angry || null : null;
  // Els que porten mirall tenen un dibuix amb el mirall abaixat (i, a la segona fase del cap, un d'esquerdat)
  const up = mirrored(e);
  const low = d.low && !up;
  // L'Apagallums té un dibuix per quan és dins la claror d'un fanal
  const bright = d.shade && !shaded(s, e) ? (two && two.lit) || d.lit : null;
  // El cucut i la seva casa: un dibuix per quan ha sortit
  const form = two || d;
  // El Porquet amb l'olla als ulls i l'Espantall sense cap; la Mandràgora, mentre crida; el Grilló, quan t'aguanta; la Vetlladora, mig fosa
  const gone = e.open && form.dazed && (off || !d.stone) ? form.dazed : e.mem.hoarse && d.cries ? d.cries : d.holds && s.leash && s.leash.id === e.id ? d.holds : d.worn && e.hp < e.maxHp * 0.45 ? d.worn : null;
  const sprite = gone ? gone : e.mem.out && form.out ? form.out : bright ? bright : d.spiky && spiky(e) ? d.spiky : two ? (low && two.low ? two.low : up && two.cracked && e.mem.cracks ? two.cracked : two.shut && spiky(e) ? two.shut : two.sprite) : low ? d.low : d.sprite;
  // Quan et té a tret, i mentre colpeja, la seva postura d'atac. En canviar, una estrebada.
  if (v.armats && v.armats.has(e.id) && !e.open && !e.ward) a.atac = Math.max(a.atac, 0.25);
  if (a.cos !== sprite) prepare(`${(a.cos = sprite)}_a`, (d.scale || 1) > 1.2 ? Math.ceil(v.res * d.scale) : v.res);
  const pose = a.atac > 0 && !come && !e.open ? postura(sprite, '_a') : sprite;
  if (a.pose !== pose) {
    if (a.pose && !ACC.calm) a.sqv += pose === sprite ? 3 : -5;
    a.pose = pose;
  }
  // Amb el mirall alçat mira cap on el té girat, i un arc d'acer a terra ensenya quina part tapa
  const face = up ? (Math.cos(e.mem.mir) < 0 ? -1 : 1) : off ? (e.x < RW / 2 ? -1 : 1) : e.face;
  if (up) mirrorArc(ctx, x, y, e, time);
  // L'estat del cap es llegeix al contorn: daurat si està atordit, taronja si crema, acer mentre canvia de fase
  const state = e.ward ? PAL.steel : e.open ? PAL.gold : scalding(e) ? '#ff7a3c' : null;
  if (scalding(e)) {
    // Roent: un cèrcol de calor que batega als peus
    const k = 0.5 + 0.5 * Math.sin(time * 5);
    ctx.strokeStyle = withAlpha('#ff8a3c', 0.45 + 0.35 * k);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(x, y + e.r * 0.45, e.r * (1.45 + k * 0.12), e.r * (0.74 + k * 0.06), 0, 0, TAU);
    ctx.stroke();
  }
  const dizzy = e.open && a.flash < 0.05;
  // Vida pròpia: el cap es balanceja, camina fent tentines i, atordit, va d'un costat a l'altre. Els de rellotgeria, a batzegades.
  let lean = 0;
  let rot = 0;
  if (!ACC.calm) {
    const t = time * (dizzy ? 5 : 1.7) + a.ph * 2;
    const w = CORDA.has(e.type) ? Math.sign(Math.sin(t * 1.6)) * Math.min(1, Math.abs(Math.sin(t * 1.6)) * 6) * 0.7 : Math.sin(t);
    lean = w * (dizzy ? 0.12 : e.boss ? 0.018 : 0.035) + (a.lunge > 0 ? Math.sin(a.lunge * Math.PI) * 0.22 * face : 0);
    if (it.hop > 0.05 && !e.fly) rot = Math.sin(time * 15 + a.ph) * 0.07;
    if (e.fly) rot = Math.sin(time * 2.1 + a.ph) * 0.06;
  }
  if (come) ctx.globalAlpha = come.a;
  drawSprite(ctx, pose, x + lx, y + e.r * 0.5 - lift - it.hop, {
    res: (d.scale || 1) > 1.2 ? Math.ceil(v.res * d.scale) : v.res,
    flip: face < 0,
    scale: spawn * escala(d),
    sx: (1 + a.sq * 0.28 - br) * (come ? come.sx : 1),
    sy: (1 - a.sq * 0.28 + br) * (come ? come.sy : 1),
    tint: dizzy ? '#ffe9a8' : '#ffffff',
    tintA: dizzy ? 0.14 + 0.1 * Math.sin(time * 6) : Math.max(come ? come.glow : 0, a.flash * 0.85),
    outline: state || (e.trait ? TRAITS[e.trait].color : null),
    lean,
    rot,
  });
  if (come) {
    // Mentre entra, res més: ni barra de vida ni icones
    ctx.globalAlpha = 1;
    return;
  }
  // On acaba el dibuix per dalt: els números i les marques van just a sobre del cap, faci l'alçada que faci
  const cap = Math.max(-WALL_TOP + 6, y + e.r * 0.5 - lift - it.hop + SPRITES[sprite].box[1] * escala(d));
  const mid = off ? lx : 0;
  if (e.trait) traitIcon(ctx, e.trait, x - 8, cap + 4, TRAITS[e.trait].color, time + a.ph);
  // Barra de vida (només si està ferit)
  if (e.hp < e.maxHp) {
    const w = Math.max(11, e.r * 1.9);
    const bx = x - w / 2;
    const by = y + e.r * 0.5 + 3.2;
    ctx.fillStyle = INK;
    ctx.fillRect(bx - 0.7, by - 0.7, w + 1.4, 3);
    ctx.fillStyle = '#3a2226';
    ctx.fillRect(bx, by, w, 1.6);
    ctx.fillStyle = PAL.ember;
    ctx.fillRect(bx, by, w * clamp(e.hp / e.maxHp, 0, 1), 1.6);
  }
  if (e.intent && e.intent.kind === 'knell') {
    // Toc de morts: els torns que falten i, a sota, quant falta per trencar-lo
    const top = cap - 9;
    const k = 1 + 0.1 * Math.sin(time * 9);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${11 * k}px "Rebot Tinta", sans-serif`;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.strokeText(e.intent.n, x - 3.5, top);
    ctx.fillStyle = e.intent.n <= 1 ? ACC.warn.hot : PAL.emberHot;
    ctx.fillText(e.intent.n, x - 3.5, top);
    // El cor del costat diu què costa si arriba a sonar
    ctx.drawImage(icon('heart', 28), x + 1.5, top - 4, 7.5, 7.5);
    const w = 22;
    const got = clamp((e.mem.got || 0) / e.intent.need, 0, 1);
    ctx.fillStyle = INK;
    ctx.fillRect(x - w / 2 - 0.7, top + 6.3, w + 1.4, 3.2);
    ctx.fillStyle = '#3a2f22';
    ctx.fillRect(x - w / 2, top + 7, w, 1.8);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(x - w / 2, top + 7, w * got, 1.8);
    ctx.restore();
  }
  if (e.open || cornered(s, e)) {
    // Atordit, o l'últim que queda: el doble de mal, ben a la vista
    const top = cap + 1;
    const k = 1 + 0.1 * Math.sin(time * 7);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${9.5 * k}px "Rebot Tinta", sans-serif`;
    ctx.lineWidth = 1.9;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.strokeText('×2', x + mid + 12, top);
    ctx.fillStyle = PAL.gold;
    ctx.fillText('×2', x + mid + 12, top);
    ctx.restore();
  }
  if (e.intent && (e.intent.kind === 'fuse' || e.intent.kind === 'brood' || e.intent.kind === 'sand' || e.intent.kind === 'rewind') && e.stun <= 0) {
    // Compte enrere: la bomba fins que esclata, el taüt fins que s'obre, el rellotge de sorra fins que ho cura tot
    const top = cap - 1.5;
    const k = 1 + 0.12 * Math.sin(time * 10);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${9 * k}px "Rebot Tinta", sans-serif`;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.strokeText(e.intent.n, x, top);
    ctx.fillStyle = e.intent.n <= 1 ? ACC.warn.hot : PAL.emberHot;
    ctx.fillText(e.intent.n, x, top);
    ctx.restore();
  }
  if (d.ears && e.stun <= 0 && !e.mem.hoarse && e.intent) {
    // La Mandràgora escolta: els rebots que encara aguanta, entre dues ones. Al límit, un crit d'avís. Ronca, tres punts.
    const hush = e.intent.kind === 'hush';
    const left = s.phase === 'flight' ? (e.mem.left ?? d.ears) : d.ears;
    const top = cap - 1.5;
    const k = !hush && left === 0 ? 1.25 + 0.2 * Math.sin(time * 14) : 1;
    const col = hush ? PAL.pale : left === 0 ? ACC.warn.hot : left === 1 ? PAL.emberHot : '#d7e8a0';
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${(hush ? 7 : 9) * k}px "Rebot Tinta", sans-serif`;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    const text = hush ? '...' : left === 0 ? '!' : String(left);
    ctx.strokeText(text, x, top);
    ctx.fillStyle = col;
    ctx.fillText(text, x, top);
    if (!hush) {
      for (const [w, c] of [[2, INK], [0.9, col]]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.beginPath();
        for (const r of [5.4, 7.8]) {
          ctx.moveTo(x + Math.cos(-0.5) * r, top + Math.sin(-0.5) * r);
          ctx.arc(x, top, r, -0.5, 0.5);
          ctx.moveTo(x + Math.cos(Math.PI - 0.5) * r, top + Math.sin(Math.PI - 0.5) * r);
          ctx.arc(x, top, r, Math.PI - 0.5, Math.PI + 0.5);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (e.intent && e.intent.kind === 'mend' && e.stun <= 0) {
    // Cura: una creu verda que batega
    const top = cap + 3;
    const k = 1 + 0.14 * Math.sin(time * 6);
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (const [w, col] of [[2.6, INK], [1.3, ACC.warn.heal]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w * 0.62;
      ctx.beginPath();
      ctx.moveTo(x - 2.2 * k, top - 5);
      ctx.lineTo(x + 2.2 * k, top - 5);
      ctx.moveTo(x, top - 5 - 2.2 * k);
      ctx.lineTo(x, top - 5 + 2.2 * k);
      ctx.stroke();
    }
  }
  if (e.intent && e.intent.kind === 'summon' && e.stun <= 0) {
    // Crida: un anell que es tanca al seu voltant
    const k = (time * 0.9) % 1;
    ctx.strokeStyle = withAlpha(PAL.ember, 0.7 * (1 - k));
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2.6, 2.2]);
    ctx.beginPath();
    ctx.ellipse(x, y + e.r * 0.3, e.r * (2.2 - k * 1.1), e.r * (2.2 - k * 1.1) * 0.5, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (e.intent && e.intent.kind === 'sing' && e.stun <= 0) {
    // El cant: tantes ones com rebots ha comptat
    const top = cap + 1;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < Math.max(1, e.intent.n || 0); i++) {
      const on = i < (e.intent.n || 0);
      ctx.strokeStyle = withAlpha(on ? '#e9c8ff' : PAL.pale, on ? 0.6 + 0.3 * Math.sin(time * 6 - i * 0.7) : 0.35);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(x, top + 2, 2.2 + i * 1.5, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (e.intent && e.intent.kind === 'rest' && e.stun <= 0) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = withAlpha(PAL.pale, 0.85);
    for (let i = 0; i < 2; i++) {
      const k = (time * 0.6 + i * 0.5) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
      ctx.font = `${4 + k * 3}px "Rebot Tinta", sans-serif`;
      ctx.fillText('z', x + 5 + k * 5, cap + 5 - k * 8);
    }
    ctx.restore();
  }
  if (e.stun > 0 || e.open) {
    const top = cap + 2;
    const cx = e.open ? x + mid - 5 : x; // que no tapin el «×2»
    for (let i = 0; i < 3; i++) {
      const ang = time * 5 + (i * TAU) / 3;
      const w = 5.6 + Math.sin(ang) * 0.9;
      ctx.drawImage(icon('estrella', Math.round(6 * v.S)), cx + Math.cos(ang) * 7 - w / 2, top - 2 + Math.sin(ang) * 2.1 - w / 2, w, w);
    }
  }
}

// On saltarà un reflex si el toques: la seva ombra a l'altra banda de la sala, unida per un fil
function echoes(v, ctx, s, time) {
  for (const e of s.enemies) {
    if (!e.alive || e.stun > 0 || ENEMIES[e.type].ai !== 'reflex') continue;
    const p = mirrorSpot(s, e);
    if (!p) continue;
    ctx.save();
    ctx.strokeStyle = withAlpha('#ff9be4', 0.22);
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1.6, 2.6]);
    ctx.lineDashOffset = -time * 3;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y - 2);
    ctx.lineTo(p[0], p[1] - 2);
    ctx.stroke();
    ctx.globalAlpha = 0.24 + 0.06 * Math.sin(time * 3 + e.id);
    drawSprite(ctx, ENEMIES[e.type].sprite, p[0], p[1] + e.r * 0.5, { res: v.res, flip: e.face > 0, scale: escala(ENEMIES[e.type]) });
    ctx.restore();
  }
}

// L'arc que tapa un mirall alçat: acer a la banda protegida, amb dues osques als extrems
function mirrorArc(ctx, x, y, e, time) {
  const r = e.r + 3.6;
  const a0 = e.mem.mir - e.mem.arc / 2;
  const a1 = e.mem.mir + e.mem.arc / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha(INK, 0.7);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a1);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#c9d2f0', 0.82 + 0.1 * Math.sin(time * 3 + e.id));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a1);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffffff', 0.55);
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  ctx.arc(x, y, r + 0.35, e.mem.mir - e.mem.arc * 0.2, e.mem.mir + e.mem.arc * 0.2);
  ctx.stroke();
  ctx.restore();
}

// Una bola gira, però la llum no: una claror fixa a dalt a la dreta i l'ombra a baix
function volume(ctx, x, y, R) {
  const vol = ctx.createRadialGradient(x + 2.6, y - 3, 0.5, x, y, R + 0.2);
  vol.addColorStop(0, 'rgba(255,248,230,0.26)');
  vol.addColorStop(0.45, 'rgba(255,248,230,0)');
  vol.addColorStop(1, 'rgba(10,6,16,0.34)');
  ctx.fillStyle = vol;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, TAU);
  ctx.fill();
}

function hero(v, ctx, g, time) {
  const s = g.s;
  const h = s.hero;
  const d = lookOf(h);
  const a = animOf(v, 0);
  if (g.hideHero) return;
  const flying = s.phase === 'flight' && Math.hypot(h.vx, h.vy) > P.stopV;
  const [x, y, hop] = flying ? [h.x, h.y, 0] : posOf(a, h);
  // Claror del fanal a terra
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 0, x, y, 26);
  gr.addColorStop(0, withAlpha(PAL.spirit, 0.2));
  gr.addColorStop(1, withAlpha(PAL.spirit, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(x - 26, y - 26, 52, 52);
  ctx.restore();
  if (flying) {
    FX.drawTrail(ctx, g.fx, HEROES[h.type].trail || PAL.spirit);
    shadow(ctx, h.x, h.y + h.r * 0.75, h.r * 0.95, 0.35);
    drawSprite(ctx, d.ball, h.x, h.y, { res: v.res, scale: COSA, rot: v.rot, sx: 1 + a.sq * 0.25, sy: 1 - a.sq * 0.25 });
    volume(ctx, h.x, h.y, h.bare ? 5.8 : 8);
    return;
  }
  const pull = g.aim ? g.aim.power : 0;
  const br = Math.sin(time * 2.4) * 0.02;
  shadow(ctx, x, y + h.r * 0.45, h.r * 1.15);
  if (s.phase === 'dead') {
    // Abatut: aixafat a terra
    drawSprite(ctx, d.sprite, x, y + h.r * 0.5, { res: v.res, flip: h.face < 0, scale: SPR, sx: 1.18, sy: 0.55, tint: PAL.ember, tintA: 0.35 });
    return;
  }
  // Quan apunta s'ajup, amb l'arma a punt; quan rep, es doblega enrere
  if (a.cos !== d.sprite) {
    a.cos = d.sprite;
    prepare(`${d.sprite}_a`, v.res);
    prepare(`${d.sprite}_f`, v.res);
  }
  const pose = a.mal > 0 ? postura(d.sprite, '_f') : pull ? postura(d.sprite, '_a') : hop > 0.4 ? postura(d.sprite, '_c') : d.sprite;
  const bent = pose !== d.sprite;
  a.pose = pose;
  drawSprite(ctx, pose, x, y + h.r * 0.5 - hop, {
    res: v.res,
    flip: h.face < 0,
    scale: SPR,
    sx: 1 + pull * (bent ? 0.05 : 0.1) + a.sq * 0.25 - br,
    sy: 1 - pull * (bent ? 0.07 : 0.14) - a.sq * 0.25 + br,
    tint: PAL.ember,
    tintA: a.flash * 0.8,
    // Quan apuntes, es tira enrere com una molla; quiet, es balanceja una mica
    lean: ACC.calm ? 0 : pull ? -Math.cos(g.aim.ang) * pull * (bent ? 0.16 : 0.3) : Math.sin(time * 1.5) * 0.03,
  });
  if (s.mods.orbs > 0 && g.mode !== 'camp') orbs(v, ctx, h, s.mods.orbs, time);
}

// Els orbes que giren al voltant de l'heroi quan està quiet, i fins on arriben
function orbs(v, ctx, h, n, time) {
  ctx.save();
  ctx.strokeStyle = withAlpha(PAL.spirit, 0.16);
  ctx.lineWidth = 0.7;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.arc(h.x, h.y, ORB_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < n; i++) {
    const a = time * 2.1 + (i * Math.PI * 2) / n;
    const x = h.x + Math.cos(a) * 19;
    const y = h.y - 5 + Math.sin(a) * 13;
    glow(ctx, x, y, 8, PAL.spirit, 0.6);
    drawSprite(ctx, 'orbe', x, y, { res: v.res });
  }
}

// ---------- Marcador ----------

function hud(v, g) {
  const { ctx, u } = v;
  const s = g.s;
  const W = v.cv.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Al campament el marcador és el de la interfície (HTML)
  if (g.mode === 'camp') {
    v.relicBox = null;
    return;
  }
  const cy = Math.round(v.top * 0.56);
  // Cors
  // Amb més de quatre cors es fan més petits, perquè no trepitgin el centre del marcador
  const n = Math.ceil(s.hero.maxHp / 2);
  const hs = Math.round(Math.min(23, 98 / n) * u);
  const jig = g.hurtT > 0 ? Math.sin(g.hurtT * 60) * 3 * u * g.hurtT : 0;
  for (let i = 0; i < n; i++) {
    const left = s.hero.hp - i * 2;
    const name = left >= 2 ? 'heart' : left === 1 ? 'heartHalf' : 'heartEmpty';
    ctx.drawImage(icon(name, hs), Math.round(12 * u + i * hs * 0.98 + jig), Math.round(cy - hs / 2));
  }
  // Or (i granats, la moneda que es conserva)
  const run = g.run;
  const granats = run ? run.granats : 0;
  const gy = granats > 0 ? cy - 9 * u : cy;
  ctx.font = `${21 * u}px "Rebot Tinta", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  const txt = String(Math.round(g.goldShown));
  const tw = ctx.measureText(txt).width;
  const gx = W - 14 * u;
  const cs = 20 * u * (1 + g.goldPop * 0.25);
  ctx.fillStyle = PAL.bone;
  ctx.fillText(txt, gx, gy + 1 * u);
  ctx.drawImage(icon('coin', cs), Math.round(gx - tw - cs - 4 * u), Math.round(gy - cs / 2));
  v.coinAt = [gx - tw - cs / 2 - 4 * u, gy];
  if (granats > 0) {
    const sy = cy + 12 * u;
    const ss = 15 * u * (1 + (g.granatPop || 0) * 0.3);
    ctx.font = `${16 * u}px "Rebot Tinta", sans-serif`;
    const st = String(granats);
    ctx.fillStyle = '#ff7a6e';
    ctx.fillText(st, gx, sy + 1 * u);
    ctx.drawImage(icon('granat', ss), Math.round(gx - ctx.measureText(st).width - ss - 3 * u), Math.round(sy - ss / 2));
  }
  // Centre: nom de la zona i camí fins al cap final, o la vida del cap
  ctx.textAlign = 'center';
  ctx.font = `500 ${11.5 * u * ACC.text}px "Rebot Text", sans-serif`;
  const boss = s.enemies.find((e) => e.boss && e.alive);
  if (boss) {
    const [line, col] = bossLine(boss, s);
    ctx.fillStyle = withAlpha(col, 0.95);
    fit(ctx, tr(line), W * 0.46);
    ctx.fillText(tr(line), W / 2, cy - 9 * u);
    const bw = 120 * u;
    const bh = 5 * u;
    const bx = Math.round(W / 2 - bw / 2);
    const bby = Math.round(cy + 6 * u);
    const left = clamp(boss.hp / boss.maxHp, 0, 1);
    ctx.fillStyle = INK;
    ctx.fillRect(bx - 1.2 * u, bby - 1.2 * u, bw + 2.4 * u, bh + 2.4 * u);
    ctx.fillStyle = '#33201f';
    ctx.fillRect(bx, bby, bw, bh);
    ctx.fillStyle = PAL.ember;
    ctx.fillRect(bx, bby, bw * left, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(bx, bby, bw * left, bh * 0.35);
    // Marques a cada quart, per llegir d'un cop d'ull quant queda
    ctx.fillStyle = withAlpha(INK, 0.55);
    for (const q of [0.25, 0.5, 0.75]) ctx.fillRect(Math.round(bx + bw * q - 0.5 * u), bby, Math.max(1, Math.round(u)), bh);
    if (ENEMIES[boss.type].phase2 && boss.phase === 1) {
      // A mitja vida canvia de fase: una osca que surt de la barra
      ctx.fillStyle = '#ffd9a0';
      ctx.fillRect(Math.round(bx + bw * 0.5 - 0.75 * u), bby - 2.5 * u, Math.max(1, Math.round(1.5 * u)), bh + 5 * u);
    }
  } else {
    ctx.fillStyle = g.labelColor || withAlpha(PAL.pale, 0.78);
    ctx.fillText(tr(g.label || ''), W / 2, run ? cy - 8 * u : cy);
    if (run) {
      // Al tutorial, el camí són les seves sales; a la partida, les de la zona, amb el cap al final
      const guide = g.room && g.room.tutor;
      const len = guide ? g.tutorLen : run ? lenOf(run) : ZONE_LEN;
      const gap = 15 * u;
      const x0 = W / 2 - (gap * (len - 1)) / 2;
      const py = cy + 9 * u;
      const at = clamp((guide || run.step) - 1, 0, len - 1);
      // El tros ja fet, clar; el que queda, apagat
      ctx.lineWidth = 1 * u;
      ctx.strokeStyle = withAlpha(PAL.pale, 0.2);
      ctx.beginPath();
      ctx.moveTo(x0, py);
      ctx.lineTo(x0 + gap * (len - 1), py);
      ctx.stroke();
      ctx.strokeStyle = withAlpha(PAL.pale, 0.7);
      ctx.beginPath();
      ctx.moveTo(x0, py);
      ctx.lineTo(x0 + gap * at, py);
      ctx.stroke();
      for (let i = 0; i < len; i++) {
        const px = x0 + gap * i;
        const cur = i === at;
        if (cur) {
          ctx.fillStyle = withAlpha(v.theme.accent, 0.2 + 0.08 * Math.sin(g.time * 3));
          ctx.beginPath();
          ctx.arc(px, py, 7.5 * u, 0, TAU);
          ctx.fill();
        }
        if (!guide && i === len - 1) {
          const cs2 = (cur ? 15 : 12) * u;
          ctx.globalAlpha = cur ? 1 : 0.7;
          ctx.drawImage(icon('cap', cs2), Math.round(px - cs2 / 2), Math.round(py - cs2 / 2 - 1 * u));
          ctx.globalAlpha = 1;
          continue;
        }
        ctx.beginPath();
        ctx.arc(px, py, (cur ? 4 : 2.6) * u, 0, TAU);
        ctx.fillStyle = cur ? v.theme.accent : i < at ? PAL.pale : '#3b3942';
        ctx.fill();
        ctx.lineWidth = 1 * u;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      // El pacte de la zona, sota el camí
      if (g.pact) {
        ctx.font = `500 ${10 * u * ACC.text}px "Rebot Text", sans-serif`;
        ctx.fillStyle = withAlpha('#c79bff', 0.9);
        ctx.fillText(tr(g.pact), W / 2, py + 12.5 * u);
      }
    }
  }

  // Relíquies que portes (si les toques, s'obre la llista). Al davant de tot, l'arma de l'Eriçó, amb els combats que li queden
  v.relicBox = null;
  let rows = 0;
  const arma = run && run.arma;
  const carried = run ? [...(arma ? [`a_${arma.id}`] : []), ...run.relics] : [];
  if (carried.length) {
    const n2 = carried.length;
    // Una filera i, si no hi caben, dues. A la dreta hi ha el botó de pausa; a les pantalles baixes, les dues fileres són més petites
    const wide = W - 60 * u;
    rows = n2 * 24 * u > wide + 3 * u ? 2 : 1;
    const per = Math.ceil(n2 / rows);
    const low = rows > 1 && v.bot < 92 * u;
    const rs = (low ? 17 : 21) * u;
    const stepX = Math.min(rs + 3 * u, (wide - rs) / Math.max(1, per - 1));
    const stepY = rs + (low ? 1 : 2) * u;
    const ry = v.cv.height - (rows > 1 ? 14 : 17) * u - (rows - 1) * stepY;
    v.relicBox = [0, ry - rs, Math.min(W - 47 * u, 12 * u + (per - 1) * stepX + rs + 10 * u), v.cv.height];
    if (arma) {
      // L'arma va dins d'un cercle, amb un punt per cada combat que aguantarà
      ctx.beginPath();
      ctx.arc(12 * u + rs / 2, ry, rs * 0.62, 0, TAU);
      ctx.fillStyle = '#23202a';
      ctx.fill();
      ctx.lineWidth = 1.1 * u;
      ctx.strokeStyle = withAlpha(PAL.gold, 0.6);
      ctx.stroke();
    }
    for (let i = 0; i < n2; i++) {
      const pop = g.relicPop && g.relicPop.id === carried[i] ? Math.max(0, 1 - g.relicPop.t / 0.5) : 0;
      const sz = rs * (1 + pop * 0.7);
      ctx.drawImage(icon(carried[i], Math.round(sz)), Math.round(12 * u + (i % per) * stepX + rs / 2 - sz / 2), Math.round(ry + Math.floor(i / per) * stepY - sz / 2 - pop * 8 * u));
    }
    for (let k = 0; arma && k < RULES.arma; k++) {
      ctx.beginPath();
      ctx.arc(12 * u + rs / 2 + (k - (RULES.arma - 1) / 2) * 5.2 * u, ry - rs / 2 - 8 * u, 1.9 * u, 0, TAU);
      ctx.fillStyle = k < arma.left ? PAL.gold : '#3b3942';
      ctx.fill();
      ctx.lineWidth = 0.8 * u;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }

  // Peu: comptador de rebots o missatge
  const by = v.cv.height - Math.max(v.bot * 0.56, (rows > 1 ? 62 : 46) * u);
  if (g.combo && g.combo.n > 0) {
    const k = g.combo.pop;
    const size = (26 + Math.min(g.combo.n, 12) * 1.4) * u * (1 + k * 0.3);
    ctx.globalAlpha = clamp(g.combo.fade, 0, 1);
    ctx.font = `${size}px "Rebot Tinta", sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.16;
    ctx.strokeStyle = INK;
    const col = g.combo.n >= 8 ? PAL.gold : g.combo.n >= 4 ? PAL.spiritHot : PAL.spirit;
    const label = `×${num(mult(g.combo.n, s.mods.comboStep), 2)}`;
    ctx.strokeText(label, W / 2, by);
    ctx.fillStyle = col;
    ctx.fillText(label, W / 2, by);
    ctx.font = `500 ${11 * u * ACC.text}px "Rebot Text", sans-serif`;
    ctx.fillStyle = withAlpha(PAL.pale, 0.8);
    ctx.fillText(T(g.combo.n === 1 ? '{n} rebot' : '{n} rebots', { n: g.combo.n }), W / 2, by + size * 0.62);
    ctx.globalAlpha = 1;
  } else if (g.hint && !(g.banner && g.banner.sub === g.hint)) {
    // (si el rètol del mig ja ho diu, aquí no es repeteix)
    ctx.font = `500 ${14 * u * ACC.text}px "Rebot Text", sans-serif`;
    ctx.fillStyle = withAlpha(PAL.pale, ACC.calm ? 0.9 : 0.84 + 0.12 * Math.sin(g.time * 3));
    fit(ctx, tr(g.hint), W * 0.94);
    ctx.fillText(tr(g.hint), W / 2, by);
  }

  if (g.banner) {
    const b = g.banner;
    const k = clamp(b.t / 0.25, 0, 1);
    const out = b.dur ? clamp((b.dur - b.t) / 0.3, 0, 1) : 1;
    const midY = v.oy + (RH * v.S) / 2;
    ctx.globalAlpha = k * out;
    ctx.fillStyle = 'rgba(6,5,9,0.62)';
    ctx.fillRect(0, midY - 44 * u, W, 88 * u);
    const size = 40 * u * (0.8 + 0.2 * k);
    ctx.font = `${size}px "Rebot Tinta", sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.14;
    ctx.strokeStyle = INK;
    fit(ctx, tr(b.text), W * 0.92);
    ctx.strokeText(tr(b.text), W / 2, midY - (b.sub ? 8 * u : 0));
    ctx.fillStyle = b.color || PAL.bone;
    ctx.fillText(tr(b.text), W / 2, midY - (b.sub ? 8 * u : 0));
    if (b.sub) {
      ctx.font = `500 ${12.5 * u * ACC.text}px "Rebot Text", sans-serif`;
      ctx.fillStyle = withAlpha(PAL.pale, 0.85);
      fit(ctx, tr(b.sub), W * 0.94);
      ctx.fillText(tr(b.sub), W / 2, midY + 22 * u);
    }
    ctx.globalAlpha = 1;
  }
}
