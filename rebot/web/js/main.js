// main.js — bucle principal: connecta la simulació, la pantalla, el tacte i els efectes.
import { createRoom, step, launch, brake, preview, DT, P } from './sim.js';
import * as SIM from './sim.js';
import { combatRoom } from './rooms.js';
import { createView, resize, setRoom, draw, punch, tween, animOf, updateAnim, stain, SPR } from './render.js';
import * as FX from './fx.js';
import { PAL, sprite, SPRITES, BOIL } from './art.js';
import { ENEMIES, PROPS, HEROES } from './data.js';

const q = new URLSearchParams(location.search);
const cv = document.getElementById('game');
const v = createView(cv);
const g = {
  s: null,
  fx: FX.createFx(),
  time: 0,
  aim: null,
  goldShown: 0,
  goldPop: 0,
  hurtT: 0,
  combo: { n: 0, pop: 0, fade: 0 },
  label: '',
  hint: '',
  banner: null,
  hideHero: false,
};
const run = { room: 0, gold: 0, hp: HEROES.fanaler.hp, seed: +(q.get('seed') || Math.floor(Math.random() * 1e6)), pending: 0, shots: 0 };
const ZONES = ['cripta', 'pantà', 'brasa'];
// Enemics de cada zona: [tipus, pes, sala a partir de la qual surt]
const POOLS = {
  cripta: [['rata', 3], ['ratpenat', 2, 2], ['ull', 1.2, 3]],
  pantà: [['llot', 2], ['rata', 2], ['ratpenat', 1.5], ['ull', 1]],
  brasa: [['calavera', 2.5], ['ull', 1.5], ['ratpenat', 1.5], ['banyut', 0.8]],
};
let acc = 0;
let freeze = 0;
let slowmo = 0;
let drag = null;
let after = null; // acció ajornada { t, fn }
let paused = false;
let manual = false; // les proves avancen el joc fotograma a fotograma
const log = [];

function nextRoom() {
  run.room++;
  const zone = ZONES[Math.floor((run.room - 1) / 3) % ZONES.length];
  const seed = run.seed + run.room * 97;
  const pool = q.get('enemics')
    ? q.get('enemics').split(',').map((t) => [t, 1])
    : POOLS[zone].filter((p) => run.room >= (p[2] || 0));
  const spec = combatRoom(seed, { pool, count: +(q.get('n') || Math.min(3 + Math.floor(run.room / 2), 6)), pits: run.room % 2 === 0 ? 1 : 0, rocks: 2 + (run.room % 2), crystals: 1 + (run.room % 3 === 0 ? 1 : 0) });
  spec.hero = { hp: run.hp };
  g.s = createRoom(spec);
  g.s.events.length = 0;
  g.fx = FX.createFx();
  g.fx.onCoin = () => {
    run.pending--;
    g.goldPop = 1;
  };
  g.aim = null;
  g.banner = null;
  g.combo = { n: 0, pop: 0, fade: 0 };
  g.label = `${zone[0].toUpperCase()}${zone.slice(1)} · sala ${run.room}`;
  setRoom(v, { seed, theme: zone, pits: spec.pits, doors: [] });
  for (const e of g.s.enemies) animOf(v, e.id);
}

function restart() {
  run.room = 0;
  run.gold = 0;
  run.pending = 0;
  run.hp = HEROES.fanaler.hp;
  run.seed = Math.floor(Math.random() * 1e6);
  nextRoom();
}

function coinTarget() {
  const c = v.coinAt || [v.cv.width - 40, 30];
  return [(c[0] - v.ox) / v.S, (c[1] - v.oy) / v.S];
}

function drop(x, y, n) {
  if (!n) return;
  run.pending += n;
  const [tx, ty] = coinTarget();
  FX.coins(g.fx, x, y, n, tx, ty);
}

function comboUp(n) {
  g.combo.n = n;
  g.combo.pop = 1;
  g.combo.fade = 1;
}

function onEvent(ev) {
  log.push(ev.t);
  if (log.length > 400) log.shift();
  const fx = g.fx;
  const s = g.s;
  const h = s.hero;
  switch (ev.t) {
    case 'launch':
      FX.dust(fx, h.x, h.y + 3, 7, '#8f8b96', 30, ev.ang + Math.PI, 1.6);
      FX.ring(fx, h.x, h.y, 4, 14, PAL.spirit, 0.25, 1);
      g.combo = { n: 0, pop: 0, fade: 1 };
      run.shots++;
      break;
    case 'bounce': {
      const a = Math.atan2(ev.ny, ev.nx);
      FX.dust(fx, ev.x, ev.y, 4, '#a39fa8', 26, a, 2.2);
      FX.sparks(fx, ev.x, ev.y, 5, PAL.spiritHot, 70 + ev.v * 0.2, a, 2.4);
      FX.shake(fx, Math.min(1.4, 0.3 + ev.v * 0.003));
      animOf(v, 0).sqv = 6;
      comboUp(ev.n);
      break;
    }
    case 'hit': {
      punch(v, ev.id, ev.src === 'hero' ? 1 : 0.7);
      const e = s.enemies.find((o) => o.id === ev.id);
      const r = e ? e.r : 6;
      const cx = ev.x + ev.nx * r;
      const cy = ev.y + ev.ny * r;
      const away = Math.atan2(-ev.ny, -ev.nx);
      if (ev.src === 'hero') {
        FX.sparks(fx, cx, cy, 7 + Math.min(ev.n, 8), PAL.spiritHot, 120, away + Math.PI, 2.6);
        FX.ring(fx, cx, cy, 2, 9 + Math.min(ev.n, 10), PAL.spiritHot, 0.2, 1.4);
        FX.splat(fx, ev.x, ev.y, 5, 80, away, 1.5);
        FX.shake(fx, 1.2 + Math.min(ev.n, 10) * 0.16);
        freeze = Math.max(freeze, 0.03 + Math.min(0.045, ev.n * 0.004));
        comboUp(ev.n);
      } else {
        FX.splat(fx, ev.x, ev.y, 4, 60);
      }
      const col = ev.src === 'boom' ? '#ff9a5c' : ev.n >= 8 ? PAL.gold : ev.n >= 4 ? PAL.spiritHot : PAL.bone;
      FX.num(fx, ev.x, ev.y - r - 9, ev.dmg, col, 7.5 + Math.min(ev.n, 10) * 0.45);
      break;
    }
    case 'bonk':
      FX.dust(fx, ev.x, ev.y, 6, '#a39fa8', 34);
      FX.sparks(fx, ev.x, ev.y, 6, PAL.bone, 90);
      FX.shake(fx, 1.6);
      break;
    case 'kill':
    case 'fall': {
      const d = ENEMIES[ev.type];
      if (ev.t === 'kill') {
        FX.ghost(fx, d.sprite, ev.x, ev.y + d.r * 0.5, { flip: ev.face < 0, scale: SPR });
        FX.splat(fx, ev.x, ev.y, 16, 120);
        FX.ring(fx, ev.x, ev.y, d.r, d.r + 16, PAL.ember, 0.3, 1.6);
        FX.sparks(fx, ev.x, ev.y, 8, PAL.ember, 110);
        stain(v, ev.x, ev.y + 2);
        FX.shake(fx, 3);
        freeze = Math.max(freeze, 0.07);
      } else {
        FX.ghost(fx, d.sprite, ev.x, ev.y + d.r * 0.5, { flip: ev.face < 0, kind: 'fall', tx: ev.px, ty: ev.py, scale: SPR });
        FX.dust(fx, ev.px, ev.py, 8, '#6f6b78', 30);
      }
      drop(ev.x, ev.y - 4, ev.gold);
      v.anim.delete(ev.id);
      break;
    }
    case 'smash':
      FX.chips(fx, ev.x, ev.y - 3, 9, PAL.rust, 90);
      FX.dust(fx, ev.x, ev.y, 5, '#a08070', 30);
      FX.shake(fx, 1);
      drop(ev.x, ev.y - 3, ev.gold);
      break;
    case 'boom': {
      FX.ring(fx, ev.x, ev.y, 4, ev.r, '#ff8a4a', 0.34, 2.4);
      fx.rings[fx.rings.length - 1].light = true;
      FX.ring(fx, ev.x, ev.y, 2, ev.r * 0.6, '#ffe6b0', 0.22, 1.6);
      FX.sparks(fx, ev.x, ev.y, 26, '#ffb070', 190);
      FX.chips(fx, ev.x, ev.y - 3, 8, '#ff7a3c', 120);
      FX.dust(fx, ev.x, ev.y, 10, '#b08a7a', 50);
      FX.shake(fx, 5);
      freeze = Math.max(freeze, 0.05);
      break;
    }
    case 'brake':
      FX.ring(fx, ev.x, ev.y, 3, 12, PAL.bone, 0.22, 1.1);
      FX.dust(fx, ev.x, ev.y + 3, 8, '#8f8b96', 36);
      break;
    case 'land':
      FX.dust(fx, ev.x, ev.y + 3, 4, '#8f8b96', 16);
      g.combo.fade = Math.min(g.combo.fade, 0.999);
      g.combo.hold = 0.7;
      break;
    case 'strike': {
      const a = animOf(v, ev.id);
      a.lunge = 1;
      a.sqv = 7;
      if (ev.kind === 'beam') {
        FX.zoneFlash(fx, ev.zones, '#ff7a3c');
        FX.zoneFlash(fx, ev.zones.map((z) => ({ ...z, hw: z.hw * 0.4 })), '#fff3d6');
        FX.shake(fx, 2.4);
      } else if (ev.kind === 'lob') {
        const z = ev.zones[0];
        FX.streak(fx, ev.x, ev.y - 14, z.x, z.y, '#ff9a5c', 0.2);
        FX.zoneFlash(fx, ev.zones);
        FX.sparks(fx, z.x, z.y, 14, '#ffb070', 110);
        FX.ring(fx, z.x, z.y, 3, z.r, '#ff8a4a', 0.3, 1.6);
      } else if (ev.kind === 'slam') {
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones);
        FX.ring(fx, z.x, z.y, 6, z.r, '#ffb070', 0.3, 2.4);
        FX.dust(fx, z.x, z.y, 16, '#8f8b96', 70);
        FX.shake(fx, 4);
        a.sqv = 12;
      } else {
        FX.zoneFlash(fx, ev.zones);
      }
      break;
    }
    case 'dash': {
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.17, 0);
      const n = Math.ceil(Math.hypot(ev.x1 - ev.x0, ev.y1 - ev.y0) / 12);
      for (let i = 0; i <= n; i++) FX.dust(fx, ev.x0 + ((ev.x1 - ev.x0) * i) / n, ev.y0 + ((ev.y1 - ev.y0) * i) / n, 2, '#8f8b96', 18);
      FX.shake(fx, 1.6);
      break;
    }
    case 'hazard':
      if (ev.kind === 'bassal') FX.splat(fx, ev.x, ev.y, 7, 40, null, 6.3, '#4d6238');
      break;
    case 'burn':
      FX.sparks(fx, ev.x, ev.y, 10, '#ffb070', 90);
      break;
    case 'hurt':
      animOf(v, 0).flash = 1;
      animOf(v, 0).sqv = -8;
      FX.sparks(fx, ev.x, ev.y - 4, 12, PAL.ember, 120);
      FX.ring(fx, ev.x, ev.y, 4, 20, PAL.ember, 0.3, 1.8);
      FX.shake(fx, 4.5);
      g.hurtT = 0.5;
      freeze = Math.max(freeze, 0.09);
      break;
    case 'heroFall':
      FX.ghost(fx, HEROES[h.type].ball, ev.x, ev.y + 6, { kind: 'fall', tx: ev.px, ty: ev.py, scale: SPR });
      g.hideHero = true;
      after = { t: 0.5, fn: () => { g.hideHero = false; FX.ring(g.fx, h.x, h.y, 3, 16, PAL.spirit, 0.3, 1.2); } };
      fx.trail.length = 0;
      break;
    case 'move':
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.3, ev.fly ? 1.5 : 5);
      FX.dust(fx, ev.x0, ev.y0 + 3, 3, '#8f8b96', 14);
      break;
    case 'spawn':
      animOf(v, ev.id).pop = 0.25;
      break;
    case 'clear':
      run.gold += s.gold;
      run.hp = h.hp;
      slowmo = 0.5;
      g.banner = { text: 'Sala neta', t: 0, dur: 1.5, color: PAL.spiritHot };
      after = { t: 1.7, fn: nextRoom };
      break;
    case 'dead':
      run.gold += s.gold;
      g.banner = { text: 'Has caigut', sub: `Sala ${run.room} · toca per tornar-hi`, t: 0, color: '#ff8a6a' };
      break;
    default:
  }
}

// ---------- Tacte ----------

function setAim(x, y) {
  const dx = x - drag.x0;
  const dy = y - drag.y0;
  const len = Math.hypot(dx, dy);
  const dead = 12;
  if (len < dead) {
    g.aim = null;
    return;
  }
  const max = Math.min(v.W * 0.36, 150);
  const raw = Math.min(1, (len - dead) / max);
  const power = P.minPower + (1 - P.minPower) * raw;
  const ang = Math.atan2(-dy, -dx);
  g.aim = { ang, power, pv: preview(g.s, ang, power) };
  if (Math.abs(dx) > 2) g.s.hero.face = dx < 0 ? 1 : -1;
}

cv.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const s = g.s;
  if (!s) return;
  if (s.phase === 'dead') {
    if (g.banner && g.banner.t > 0.8) restart();
    return;
  }
  if (s.phase === 'flight') {
    brake(s);
    return;
  }
  if (s.phase !== 'aim' || g.hideHero) return;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) { /* no passa res */ }
  drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
});
cv.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (g.s.phase !== 'aim') {
    drag = null;
    g.aim = null;
    return;
  }
  setAim(e.clientX, e.clientY);
});
const release = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (e.type === 'pointerup' && g.aim && g.s.phase === 'aim') launch(g.s, g.aim.ang, g.aim.power);
  drag = null;
  g.aim = null;
};
cv.addEventListener('pointerup', release);
cv.addEventListener('pointercancel', release);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- Bucle ----------

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (!manual) tick(dt);
  requestAnimationFrame(frame);
}

function tick(dt) {
  const s = g.s;
  g.time += dt;
  if (freeze > 0) freeze -= dt;
  else if (!paused) {
    if (slowmo > 0) slowmo -= dt;
    acc = Math.min(acc + dt * (slowmo > 0 ? 0.3 : 1), DT * 14);
    while (acc >= DT) {
      step(s, DT);
      acc -= DT;
      if (s.events.length) {
        const evs = s.events.splice(0);
        for (const ev of evs) onEvent(ev);
        if (freeze > 0 || g.s !== s) break;
      }
    }
  }
  const h = g.s.hero;
  const sp = Math.hypot(h.vx, h.vy);
  if (g.s.phase === 'flight' && sp > P.stopV && freeze <= 0) {
    v.rot += sp * dt * 0.085 * (h.vx >= 0 ? 1 : -1);
    g.fx.trail.push({ x: h.x, y: h.y, life: 0 });
  }
  FX.update(g.fx, dt);
  updateAnim(v, dt);
  g.goldPop = Math.max(0, g.goldPop - dt * 5);
  g.hurtT = Math.max(0, g.hurtT - dt);
  g.combo.pop = Math.max(0, g.combo.pop - dt * 6);
  if (g.s.phase !== 'flight') {
    if (g.combo.hold > 0) g.combo.hold -= dt;
    else g.combo.fade = Math.max(0, g.combo.fade - dt * 3);
    if (g.combo.fade <= 0) g.combo.n = 0;
  }
  g.goldShown = run.gold + (g.s.phase === 'clear' || g.s.phase === 'dead' ? 0 : g.s.gold) - run.pending;
  g.hint = g.s.phase === 'aim' && run.shots < 2 && !g.aim ? 'Arrossega enrere i deixa anar' : g.s.phase === 'flight' && run.shots < 3 && !h.braking ? 'Toca per clavar-te' : '';
  if (g.banner) g.banner.t += dt;
  if (after) {
    after.t -= dt;
    if (after.t <= 0) {
      const fn = after.fn;
      after = null;
      fn();
    }
  }
  draw(v, g);
}

async function boot() {
  try {
    await Promise.all([document.fonts.load('20px "Caveat Brush"'), document.fonts.load('500 14px "Fredoka"')]);
  } catch (_) { /* es fa servir la lletra del sistema */ }
  resize(v);
  // Prepara els dibuixos abans de començar perquè no hi hagi estrebades
  for (const name of Object.keys(SPRITES)) for (let k = 0; k < BOIL; k++) sprite(name, v.res, k);
  nextRoom();
  window.addEventListener('resize', () => resize(v));
  requestAnimationFrame((t) => {
    last = t;
    requestAnimationFrame(frame);
  });
}

// Per a proves automàtiques
window.rebot = {
  g,
  v,
  run,
  launch: (a, p) => launch(g.s, a, p),
  brake: () => brake(g.s),
  aim: (ang, power) => {
    g.aim = ang === null ? null : { ang, power, pv: preview(g.s, ang, power) };
  },
  pause: (p) => {
    paused = p;
  },
  next: nextRoom,
  tick,
  log,
  SIM,
  // El llançament que fa més cops (per a captures i proves)
  bestShot: () => {
    let top = null;
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2;
      const c = SIM.clone(g.s);
      SIM.launch(c, ang, 1);
      SIM.settle(c);
      const v = c.shot.hits * 10 + c.shot.rebots - (g.s.hero.hp - c.hero.hp) * 30;
      if (!top || v > top.v) top = { v, ang, hits: c.shot.hits };
    }
    return top;
  },
  manual: (m) => {
    manual = m;
  },
  // Avança n fotogrames, o fins que `until(log)` sigui cert
  steps: (n, until) => {
    for (let i = 0; i < n; i++) {
      tick(1 / 60);
      if (until && until(log, g.s)) return i;
    }
    return n;
  },
};

boot();
