// fx.js — efectes visuals: espurnes, esquitxos de tinta, pols, anells, números i monedes.
// Tot en unitats de la sala; no afecta la simulació.
import { PAL, withAlpha, drawSprite, INK } from './art.js';

const R = Math.random;
const TAU = Math.PI * 2;

export function createFx() {
  return { parts: [], nums: [], rings: [], ghosts: [], coins: [], trail: [], zones: [], streaks: [], bolts: [], traps: [], amp: 0, sx: 0, sy: 0, onCoin: null };
}

export function sparks(fx, x, y, n, color, speed = 90, dir = null, spread = TAU) {
  for (let i = 0; i < n; i++) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.35 + R() * 0.85);
    fx.parts.push({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.16 + R() * 0.26, color, w: 0.5 + R() * 0.7, fr: 4 });
  }
}

export function splat(fx, x, y, n, speed = 70, dir = null, spread = TAU, color = INK) {
  for (let i = 0; i < n; i++) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.2 + R() * 0.9);
    fx.parts.push({ k: 'i', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.3 + R() * 0.35, color, r: 0.7 + R() * 1.7, fr: 5 });
  }
}

export function dust(fx, x, y, n, color = '#8f8b96', speed = 24, dir = null, spread = TAU) {
  for (let i = 0; i < n; i++) {
    const a = dir === null ? R() * TAU : dir + (R() - 0.5) * spread;
    const v = speed * (0.3 + R() * 0.8);
    fx.parts.push({ k: 'd', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.35 + R() * 0.3, color, r: 1.4 + R() * 1.8, fr: 3 });
  }
}

export function chips(fx, x, y, n, color, speed = 80) {
  for (let i = 0; i < n; i++) {
    const a = R() * TAU;
    const v = speed * (0.3 + R() * 0.8);
    fx.parts.push({ k: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.4 + R() * 0.3, color, r: 0.9 + R() * 1.3, fr: 4, rot: R() * TAU, vr: (R() - 0.5) * 20 });
  }
}

export function ring(fx, x, y, r0, r1, color, dur = 0.32, w = 1.3) {
  fx.rings.push({ x, y, r0, r1, color, life: 0, max: dur, w });
}

export function num(fx, x, y, text, color = PAL.bone, size = 8) {
  fx.nums.push({ x: x + (R() - 0.5) * 4, y, text: String(text), color, size, life: 0, max: 0.75 });
}

export function ghost(fx, name, x, y, o = {}) {
  fx.ghosts.push({ name, x, y, flip: !!o.flip, kind: o.kind || 'pop', tx: o.tx ?? x, ty: o.ty ?? y, life: 0, max: o.kind === 'fall' ? 0.5 : 0.24, scale: o.scale || 1 });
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

export function update(fx, dt) {
  for (let i = fx.parts.length - 1; i >= 0; i--) {
    const p = fx.parts[i];
    p.life += dt;
    if (p.life >= p.max) {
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
    if (fx.trail[i].life > 0.3) fx.trail.splice(i, 1);
  }
  if (fx.amp > 0.05) {
    fx.sx = (R() - 0.5) * 2 * fx.amp;
    fx.sy = (R() - 0.5) * 2 * fx.amp;
    fx.amp *= Math.exp(-dt * 13);
  } else {
    fx.amp = 0;
    fx.sx = fx.sy = 0;
  }
}

const easeOut = (k) => 1 - (1 - k) * (1 - k);

// Efectes que van enganxats a terra (per sota dels personatges)
export function drawFloor(ctx, fx) {
  for (const r of fx.rings) {
    const k = r.life / r.max;
    ctx.strokeStyle = withAlpha(r.color, (1 - k) * 0.9);
    ctx.lineWidth = Math.max(0.15, r.w * (1 - k));
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r0 + (r.r1 - r.r0) * easeOut(k), 0, TAU);
    ctx.stroke();
  }
}

export function drawTrail(ctx, fx, color) {
  const T = fx.trail;
  if (T.length < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Tres passades, cada cop més curtes i fines: l'estela s'aprima cap enrere
  const pass = (from, w, col) => {
    const i0 = Math.floor(T.length * from);
    if (T.length - i0 < 2) return;
    ctx.beginPath();
    ctx.moveTo(T[i0].x, T[i0].y);
    for (let i = i0 + 1; i < T.length; i++) ctx.lineTo(T[i].x, T[i].y);
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.stroke();
  };
  pass(0, 2.2, withAlpha(color, 0.1));
  pass(0.3, 4.6, withAlpha(color, 0.12));
  pass(0.6, 7.2, withAlpha(color, 0.16));
  pass(0.75, 2.4, 'rgba(255,255,255,0.22)');
  ctx.restore();
}

// Efectes per sobre dels personatges
export function drawTop(ctx, fx, res) {
  for (const g of fx.ghosts) {
    const k = g.life / g.max;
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
  if (fx.bolts.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const b of fx.bolts) {
      const k = b.life / b.max;
      ctx.beginPath();
      ctx.moveTo(b.pts[0][0], b.pts[0][1]);
      for (let i = 1; i < b.pts.length; i++) ctx.lineTo(b.pts[i][0], b.pts[i][1]);
      ctx.strokeStyle = withAlpha(b.color, 0.55 * (1 - k));
      ctx.lineWidth = 3.2 * (1 - k * 0.5);
      ctx.stroke();
      ctx.strokeStyle = withAlpha('#ffffff', 0.95 * (1 - k));
      ctx.lineWidth = 1;
      ctx.stroke();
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
    ctx.fillStyle = PAL.gold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 1.5, 1.7, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(c.x - 0.4, c.y - 0.5, 0.45, 0, TAU);
    ctx.fill();
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const n of fx.nums) {
    const k = n.life / n.max;
    const sc = k < 0.12 ? 0.4 + (k / 0.12) * 0.9 : k < 0.26 ? 1.3 - ((k - 0.12) / 0.14) * 0.3 : 1;
    ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.font = `${n.size * sc}px "Caveat Brush", "Fredoka", sans-serif`;
    ctx.lineWidth = n.size * 0.24;
    ctx.strokeStyle = INK;
    ctx.strokeText(n.text, n.x, n.y - easeOut(k) * 9);
    ctx.fillStyle = n.color;
    ctx.fillText(n.text, n.x, n.y - easeOut(k) * 9);
  }
  ctx.restore();
}
