// fx.js — efectes visuals: espurnes, esquitxos de tinta, pols, anells, números i monedes.
// Tot en unitats de la sala; no afecta la simulació.
import { PAL, withAlpha, drawSprite, INK } from './art.js';
import { tr } from './i18n.js';
import { ACC } from './acces.js';
import { icon } from './icons.js';
import * as PZ from './pinzell.js';
import { menys } from './qualitat.js';

const R = Math.random;
const TAU = Math.PI * 2;

// Amb «reduir el moviment» activat al sistema, la càmera gairebé no es mou

export function createFx() {
  return {
    parts: [], nums: [], rings: [], ghosts: [], coins: [], trail: [], zones: [], streaks: [], bolts: [], traps: [], bursts: [],
    amp: 0, sx: 0, sy: 0, kx: 0, ky: 0, kvx: 0, kvy: 0, onCoin: null, onDrop: null,
  };
}

export function sparks(fx, x, y, n, color, speed = 90, dir = null, spread = TAU) {
  for (let i = menys(n); i > 0; i--) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.35 + R() * 0.85);
    fx.parts.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.16 + R() * 0.26, color, w: 0.5 + R() * 0.7, fr: 4 });
  }
}

// Gotes de tinta. Amb `stains`, una part de les gotes deixa una taca petita on cau.
export function splat(fx, x, y, n, speed = 70, dir = null, spread = TAU, color = INK, stains = 0) {
  for (let i = menys(n); i > 0; i--) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.2 + R() * 0.9);
    fx.parts.push({ k: 'i', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.3 + R() * 0.35, color, r: 0.7 + R() * 1.7, fr: 5, st: R() < stains });
  }
}

// Esclat d'un cop: una estrella de quatre puntes, allargada en la direcció `dir`, que dura un instant
export function burst(fx, x, y, r, color = '#ffffff', dir = 0, dur = 0.13) {
  fx.bursts.push({ x, y, r, color, dir, life: 0, max: dur });
}

export function dust(fx, x, y, n, color = '#8f8b96', speed = 24, dir = null, spread = TAU) {
  for (let i = menys(n); i > 0; i--) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.3 + R() * 0.8);
    fx.parts.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.35 + R() * 0.3, color, r: 1.4 + R() * 1.8, fr: 3 });
  }
}

export function chips(fx, x, y, n, color, speed = 80) {
  for (let i = menys(n); i > 0; i--) {
    const a = R() * TAU;
    const v = speed * (0.3 + R() * 0.8);
    fx.parts.push({ k: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.4 + R() * 0.3, color, r: 0.9 + R() * 1.3, fr: 4, rot: R() * TAU, vr: (R() - 0.5) * 20 });
  }
}

export function ring(fx, x, y, r0, r1, color, dur = 0.32, w = 1.3) {
  fx.rings.push({ x, y, r0, r1, color, life: 0, max: dur, w, s: R() * 60 });
}

export function num(fx, x, y, text, color = PAL.bone, size = 8) {
  const o = { x: x + (R() - 0.5) * 4, y, text: tr(String(text)), color, size, life: 0, max: 0.75 };
  fx.nums.push(o);
  return o;
}

// Una xifra que encara es veu i creix: torna a fer el saltet, sense baixar d'on és. (x, y): on és ara l'enemic
export function creix(o, text, size, x, y) {
  const alt = (l) => easeOut(l / o.max) * 9;
  const life = Math.min(o.life, 0.12 * o.max);
  o.y = Math.max(y - 12, o.y - alt(o.life) + alt(life));
  o.x += (x - o.x) * 0.5;
  o.text = text;
  o.size = Math.max(o.size, size);
  o.life = life;
}

// `from`: abans de caure, ve corrent d'allà
export function ghost(fx, name, x, y, o = {}) {
  fx.ghosts.push({ name, x, y, flip: !!o.flip, kind: o.kind || 'pop', tx: o.tx ?? x, ty: o.ty ?? y, from: o.from || null, run: o.from ? 0.17 : 0, life: 0, max: (o.kind === 'fall' ? 0.5 : 0.24) + (o.from ? 0.17 : 0), scale: o.scale || 1 });
}

export function coins(fx, x, y, n, tx, ty) {
  for (let i = 0; i < n; i++) {
    const a = R() * TAU;
    const v = 40 + R() * 50;
    fx.coins.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: -i * 0.04, tx, ty });
  }
}

export function zoneFlash(fx, zones, color = PAL.ember) {
  for (const z of zones) fx.zones.push({ z, color, life: 0, max: 0.32 });
}

// Projectil que fa un arc de (x0,y0) a (x1,y1)
// Una placa de punxes surt del tot durant un moment
export function trap(fx, x, y, dur = 0.5) {
  fx.traps.push({ x, y, life: 0, max: dur });
}

export function streak(fx, x0, y0, x1, y1, color, dur = 0.2) {
  fx.streaks.push({ x0, y0, x1, y1, color, life: 0, max: dur });
}

// Llampec en ziga-zaga entre dos punts
export function bolt(fx, x0, y0, x1, y1, color, dur = 0.16) {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const nl = Math.hypot(nx, ny) || 1;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = i === 0 || i === n ? 0 : (R() - 0.5) * 9;
    pts.push([x0 + (x1 - x0) * t + (nx / nl) * off, y0 + (y1 - y0) * t + (ny / nl) * off]);
  }
  fx.bolts.push({ pts, color, life: 0, max: dur });
}

export function shake(fx, amp) {
  fx.amp = Math.max(fx.amp, amp);
}

// Empenta de la càmera en una direcció: se'n va i torna com una molla. `amp` és el desplaçament màxim, en unitats de sala.
export function kick(fx, dx, dy, amp) {
  const d = Math.hypot(dx, dy) || 1;
  fx.kvx += (dx / d) * amp * KICK;
  fx.kvy += (dy / d) * amp * KICK;
  const v = Math.hypot(fx.kvx, fx.kvy);
  if (v > 3.4 * KICK) {
    fx.kvx *= (3.4 * KICK) / v;
    fx.kvy *= (3.4 * KICK) / v;
  }
}
const SPRING = 430;
const DAMP = 27;
const KICK = 36; // velocitat inicial que dona un desplaçament màxim d'una unitat

export function update(fx, dt) {
  for (let i = fx.parts.length - 1; i >= 0; i--) {
    const p = fx.parts[i];
    p.life += dt;
    if (p.life >= p.max) {
      if (p.st && fx.onDrop) fx.onDrop(p.x, p.y, p.r);
      fx.parts.splice(i, 1);
      continue;
    }
    const f = Math.max(0, 1 - p.fr * dt);
    p.vx *= f;
    p.vy *= f;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.vr) p.rot += p.vr * dt;
  }
  const age = (L) => {
    for (let i = L.length - 1; i >= 0; i--) {
      L[i].life += dt;
      if (L[i].life >= L[i].max) L.splice(i, 1);
    }
  };
  age(fx.nums);
  age(fx.rings);
  age(fx.ghosts);
  age(fx.zones);
  age(fx.traps);
  age(fx.streaks);
  age(fx.bolts);
  age(fx.bursts);
  for (let i = fx.coins.length - 1; i >= 0; i--) {
    const c = fx.coins[i];
    c.life += dt;
    if (c.life < 0) continue;
    if (c.life < 0.28) {
      c.vx *= 1 - 5 * dt;
      c.vy *= 1 - 5 * dt;
    } else {
      const dx = c.tx - c.x;
      const dy = c.ty - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = 120 + (c.life - 0.28) * 900;
      if (d < sp * dt + 3) {
        fx.coins.splice(i, 1);
        if (fx.onCoin) fx.onCoin();
        continue;
      }
      c.vx = (dx / d) * sp;
      c.vy = (dy / d) * sp;
    }
    c.x += c.vx * dt;
    c.y += c.vy * dt;
  }
  for (let i = fx.trail.length - 1; i >= 0; i--) {
    fx.trail[i].life += dt;
    if (fx.trail[i].life > TRAIL) fx.trail.splice(i, 1);
  }
  // Càmera: una empenta amb molla (que té direcció) i, a sobre, un tremolor curt
  for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) {
    const h = Math.min(left, 1 / 120);
    fx.kvx += (-SPRING * fx.kx - DAMP * fx.kvx) * h;
    fx.kvy += (-SPRING * fx.ky - DAMP * fx.kvy) * h;
    fx.kx += fx.kvx * h;
    fx.ky += fx.kvy * h;
  }
  if (Math.abs(fx.kx) + Math.abs(fx.ky) < 0.02 && Math.abs(fx.kvx) + Math.abs(fx.kvy) < 0.5) fx.kx = fx.ky = fx.kvx = fx.kvy = 0;
  let nx = 0;
  let ny = 0;
  if (fx.amp > 0.05) {
    nx = (R() - 0.5) * 2 * fx.amp;
    ny = (R() - 0.5) * 2 * fx.amp;
    fx.amp *= Math.exp(-dt * 13);
  } else fx.amp = 0;
  fx.sx = (nx + fx.kx) * ACC.shake;
  fx.sy = (ny + fx.ky) * ACC.shake;
}

const easeOut = (k) => 1 - (1 - k) * (1 - k);
const LLAMP = (t) => 0.5 + 0.5 * Math.sin(Math.PI * t);

// Efectes que van enganxats a terra (per sota dels personatges)
export function drawFloor(ctx, fx) {
  // Cada anell és un cop de pinzell que s'obre i es trenca, no un cercle fet amb compàs
  for (const r of fx.rings) {
    const k = r.life / r.max;
    PZ.anell(ctx, r.x, r.y, r.r0 + (r.r1 - r.r0) * easeOut(k), k, r.color, r.w * 0.62, r.s ?? r.x * 0.37 + r.y * 0.61, !!r.light);
  }
}

// Estela del llançament: una cinta que s'aprima cap enrere, amb un fil clar al mig
export function drawTrail(ctx, fx, color) {
  const T = fx.trail;
  const n = T.length;
  if (n < 2) return;
  const ribbon = (w0, col) => {
    const L = [];
    const Rr = [];
    for (let i = 0; i < n; i++) {
      const a = T[Math.max(0, i - 1)];
      const b = T[Math.min(n - 1, i + 1)];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      // Ample segons l'edat del punt: zero a la cua, màxim al cap
      const k = Math.max(0, 1 - T[i].life / TRAIL);
      const w = w0 * k * Math.sqrt(k);
      L.push([T[i].x - (dy / d) * w, T[i].y + (dx / d) * w]);
      Rr.push([T[i].x + (dy / d) * w, T[i].y - (dx / d) * w]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  };
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ribbon(5.4, withAlpha(color, 0.13));
  ribbon(3.2, withAlpha(color, 0.3));
  ribbon(1.1, 'rgba(255,255,255,0.42)');
  ctx.restore();
}
export const TRAIL = 0.3; // segons que dura un punt de l'estela

// Efectes per sobre dels personatges
export function drawTop(ctx, fx, res) {
  for (const g of fx.ghosts) {
    if (g.life < g.run) {
      const r = g.life / g.run;
      drawSprite(ctx, g.name, g.from[0] + (g.x - g.from[0]) * r, g.from[1] + (g.y - g.from[1]) * r, { flip: g.flip, scale: g.scale, res });
      continue;
    }
    const k = (g.life - g.run) / (g.max - g.run);
    if (g.kind === 'fall') {
      const e = k * k;
      drawSprite(ctx, g.name, g.x + (g.tx - g.x) * e, g.y + (g.ty - g.y) * e + 4, { flip: g.flip, scale: g.scale * (1 - e * 0.95), rot: e * 3, alpha: 1 - e * 0.7, res, pivotY: -6 });
    } else {
      drawSprite(ctx, g.name, g.x, g.y, { flip: g.flip, scale: g.scale * (1 + k * 0.35), alpha: 1 - k, res, tint: '#ffffff', tintA: 0.9 - k * 0.5, pivotY: -6 });
    }
  }
  if (fx.streaks.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const st of fx.streaks) {
      const k = st.life / st.max;
      const mx = (st.x0 + st.x1) / 2;
      const my = (st.y0 + st.y1) / 2 - Math.hypot(st.x1 - st.x0, st.y1 - st.y0) * 0.35;
      const at = (t) => [(1 - t) * (1 - t) * st.x0 + 2 * (1 - t) * t * mx + t * t * st.x1, (1 - t) * (1 - t) * st.y0 + 2 * (1 - t) * t * my + t * t * st.y1];
      const t1 = Math.min(1, k * 1.25);
      const t0 = Math.max(0, t1 - 0.35);
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const [x, y] = at(t0 + ((t1 - t0) * i) / 8);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = withAlpha(st.color, 0.9);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      const [hx, hy] = at(t1);
      ctx.fillStyle = withAlpha('#fff3d6', 0.95);
      ctx.beginPath();
      ctx.arc(hx, hy, 1.7, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // Llampecs: gruixuts al mig, en punta als caps, amb tinta a sota perquè es vegin també sobre el clar
  for (const b of fx.bolts) {
    const k = b.life / b.max;
    PZ.pinta(ctx, b.pts, 1.45 * (1 - k * 0.5), LLAMP, b.color, 0.6 * (1 - k), b.pts[0][0], { llum: true, tinta: 0.4, vora: 0.6, tremola: 0.35, clarA: 1.55 });
  }
  if (fx.bursts.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of fx.bursts) {
      const k = b.life / b.max;
      // Creix de cop i es desfà
      const sc = k < 0.25 ? 0.45 + (k / 0.25) * 0.55 : 1 - ((k - 0.25) / 0.75) * 0.75;
      const long = b.r * 1.7 * sc;
      const short = b.r * 0.85 * sc;
      const inner = b.r * 0.17 * sc;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.dir);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        const rr = i % 2 ? inner : i % 4 ? short : long;
        if (i) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.moveTo(rr, 0);
      }
      ctx.closePath();
      ctx.fillStyle = withAlpha(b.color, 0.9 * (1 - k * k));
      ctx.fill();
      ctx.fillStyle = withAlpha('#ffffff', 0.85 * (1 - k));
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.26 * sc, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.lineCap = 'round';
  for (const p of fx.parts) {
    const k = p.life / p.max;
    if (p.k === 'i') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 - k * 0.7), 0, TAU);
      ctx.fill();
    } else if (p.k === 'd') {
      ctx.fillStyle = withAlpha(p.color, 0.3 * (1 - k));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 + k * 1.6), 0, TAU);
      ctx.fill();
    } else if (p.k === 'c') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.35;
      ctx.globalAlpha = 1 - k * k;
      ctx.beginPath();
      ctx.moveTo(-p.r, -p.r * 0.6);
      ctx.lineTo(p.r, -p.r * 0.3);
      ctx.lineTo(p.r * 0.3, p.r * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const p of fx.parts) {
    if (p.k !== 's') continue;
    const k = p.life / p.max;
    ctx.strokeStyle = withAlpha(p.color, 1 - k);
    ctx.lineWidth = p.w * (1 - k * 0.6);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
    ctx.stroke();
  }
  ctx.restore();

  for (const c of fx.coins) {
    if (c.life < 0) continue;
    // La moneda va girant sobre ella mateixa
    const w = 4.8 * Math.max(0.22, Math.abs(Math.cos(c.life * 11 + c.tx)));
    ctx.drawImage(icon('coin', Math.round(res * 4.4)), c.x - w / 2, c.y - 2.4, w, 4.8);
  }

  if (!fx.nums.length) return;
  const px = Math.abs(ctx.getTransform().a);
  for (const n of fx.nums) {
    const k = n.life / n.max;
    const sc = k < 0.12 ? 0.4 + (k / 0.12) * 0.9 : k < 0.26 ? 1.3 - ((k - 0.12) / 0.14) * 0.3 : 1;
    const size = n.size * (fx.lletra || 1); // si el camp es veu de més lluny, la lletra ha de ser més grossa
    const q = rotul(String(n.text), n.color, Math.max(6, Math.round(size * px)));
    const e = (size * sc) / q.mida;
    ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.drawImage(q.cv, n.x - (q.cv.width / 2) * e, n.y - easeOut(k) * 9 - (q.cv.height / 2) * e, q.cv.width * e, q.cv.height * e);
  }
  ctx.globalAlpha = 1;
}

// Un número o una paraula amb la vora de tinta, escrit un sol cop. Fer-ho a cada fotograma és car: mentre un número creix, cada mida
// és un dibuix nou de cada xifra. Es guarden els últims que s'han fet servir.
const rotuls = new Map();
const MAX_ROTULS = 200;
let prova = null;
function rotul(text, color, mida) {
  const clau = `${mida}|${color}|${text}`;
  let q = rotuls.get(clau);
  if (q) {
    // Torna al final de la cua: els que fa més que no es veuen són els primers que se'n van
    rotuls.delete(clau);
    rotuls.set(clau, q);
    return q;
  }
  const font = `${mida}px "Rebot Tinta", "Rebot Text", sans-serif`;
  if (!prova) prova = document.createElement('canvas').getContext('2d');
  prova.font = font;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(prova.measureText(text).width + mida * 0.6);
  cv.height = Math.ceil(mida * 1.7);
  const c = cv.getContext('2d');
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = mida * 0.24;
  c.strokeStyle = INK;
  c.strokeText(text, cv.width / 2, cv.height / 2);
  c.fillStyle = color;
  c.fillText(text, cv.width / 2, cv.height / 2);
  q = { cv, mida };
  rotuls.set(clau, q);
  if (rotuls.size > MAX_ROTULS) rotuls.delete(rotuls.keys().next().value);
  return q;
}
