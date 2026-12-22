// scene.js — pinta el terra i les parets d'una sala (fons estàtic, es dibuixa un cop per sala).
import { rng, curve, ink, paint, trace, withAlpha, glow, noise1, oval } from './ink.js';

export const RW = 160; // amplada del terra
export const RH = 258; // alçada del terra
export const WALL = 9; // gruix de les parets laterals i inferior
export const WALL_TOP = 22; // alçada de la paret superior (es veu de cara)

export const THEMES = {
  cripta: { name: 'Cripta', floor: '#2a2a31', floorHi: '#3a3a44', floorLo: '#1c1c22', crack: '#0e0e12', wall: '#55525c', wallHi: '#6f6c77', wallLo: '#37353d', out: '#0b0b0e', mist: '#8fa3c4', accent: '#62eaff' },
  pantà: { name: 'Pantà', floor: '#262d27', floorHi: '#35402f', floorLo: '#191e1a', crack: '#0c100d', wall: '#4d5548', wallHi: '#69735b', wallLo: '#31372f', out: '#090b09', mist: '#9db88a', accent: '#b7f26a' },
  camp: { name: 'Campament', floor: '#2d2a28', floorHi: '#40382f', floorLo: '#1e1c1b', crack: '#110f0e', wall: '#58524c', wallHi: '#746c61', wallLo: '#393530', out: '#0b0a0a', mist: '#d9a86a', accent: '#62eaff' },
  brasa: { name: 'Brasa', floor: '#2f2526', floorHi: '#44302c', floorLo: '#1f1718', crack: '#100a0b', wall: '#5a4a4a', wallHi: '#7a5d55', wallLo: '#3a2c2d', out: '#0c0808', mist: '#d98a66', accent: '#ff8a4a' },
};

function block(ctx, x, y, w, h, t, R, seed, face) {
  const j = () => (R() - 0.5) * 1.1;
  const P = [[x + j(), y + j(), 1], [x + w + j(), y + j(), 1], [x + w + j(), y + h + j(), 1], [x + j(), y + h + j(), 1]];
  const pts = curve(P, true, 1.2);
  const tone = R();
  paint(ctx, pts, { fill: tone < 0.33 ? t.wallLo : tone < 0.8 ? t.wall : t.wallHi, shade: face ? 0.5 : 0.35, light: 0.12, brush: 2, seed });
  ink(ctx, pts, { w: 0.8, seed, closed: true, amp: 0.3 });
  if (R() < 0.35) ink(ctx, curve([[x + w * R(), y + 1], [x + w * R(), y + h * 0.6]], false, 1), { w: 0.4, seed: seed + 1, closed: false, alpha: 0.6 });
}

export function paintRoom(ctx, theme, seed = 1, o = {}) {
  const t = theme;
  const R = rng(seed);
  const M = 40; // marge exterior pintat
  ctx.save();
  ctx.fillStyle = t.out;
  ctx.fillRect(-M, -WALL_TOP - M, RW + M * 2, RH + WALL_TOP + M * 2);

  // --- Terra ---
  ctx.fillStyle = t.floor;
  ctx.fillRect(0, 0, RW, RH);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = R() * RW;
    const y = R() * RH;
    const r = 18 + R() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const c = R() < 0.5 ? t.floorHi : t.floorLo;
    g.addColorStop(0, withAlpha(c, 0.5));
    g.addColorStop(1, withAlpha(c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Lloses: contorns irregulars i incomplets, com esquerdes dibuixades
  const cols = 5;
  const rows = 8;
  const cw = RW / cols;
  const ch = RH / rows;
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      if (R() < 0.18) continue;
      const cx = (gx + 0.5) * cw + (R() - 0.5) * cw * 0.5;
      const cy = (gy + 0.5) * ch + (R() - 0.5) * ch * 0.5;
      const n = 4 + Math.floor(R() * 3);
      const rx = cw * (0.42 + R() * 0.22);
      const ry = ch * (0.4 + R() * 0.22);
      const rot = R() * Math.PI;
      const P = [];
      for (let k = 0; k < n; k++) {
        const a = rot + (k / n) * Math.PI * 2 + (R() - 0.5) * 0.5;
        const rr = 0.78 + R() * 0.4;
        P.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, 1]);
      }
      const pts = curve(P, true, 1.4);
      // tinta lleugera a la llosa
      if (R() < 0.45) {
        ctx.save();
        trace(ctx, pts, true);
        ctx.fillStyle = withAlpha(R() < 0.5 ? t.floorHi : t.floorLo, 0.22);
        ctx.fill();
        ctx.restore();
      }
      // només una part del contorn
      const a0 = Math.floor(R() * pts.length);
      const len = Math.floor(pts.length * (0.45 + R() * 0.5));
      const part = [];
      for (let k = 0; k < len; k++) part.push(pts[(a0 + k) % pts.length]);
      ink(ctx, part, { w: 0.55, seed: seed + gx * 7 + gy * 13, closed: false, color: t.crack, amp: 0.4, passes: 1, alpha: 0.75 });
    }
  }
  // Esquerdes fines i pedretes
  for (let i = 0; i < 16; i++) {
    let x = R() * RW;
    let y = R() * RH;
    const P = [[x, y]];
    const a = R() * Math.PI * 2;
    const steps = 2 + Math.floor(R() * 3);
    for (let k = 0; k < steps; k++) {
      x += Math.cos(a + (R() - 0.5) * 1.4) * (4 + R() * 7);
      y += Math.sin(a + (R() - 0.5) * 1.4) * (4 + R() * 7);
      P.push([x, y, 1]);
    }
    ink(ctx, curve(P, false, 1.2), { w: 0.4, seed: seed + i * 3, closed: false, color: t.crack, amp: 0.3, passes: 1, alpha: 0.6 });
  }
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = withAlpha(R() < 0.5 ? t.crack : t.floorHi, 0.5);
    ctx.beginPath();
    ctx.ellipse(R() * RW, R() * RH, 0.4 + R() * 0.7, 0.3 + R() * 0.5, R() * 3, 0, 7);
    ctx.fill();
  }
  // Ombra de les parets cap endins
  const edge = (x0, y0, x1, y1, a) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(5,4,8,${a})`);
    g.addColorStop(1, 'rgba(5,4,8,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, RW, RH);
  };
  edge(0, 0, 0, 26, 0.6);
  edge(0, 0, 16, 0, 0.4);
  edge(RW, 0, RW - 16, 0, 0.4);
  edge(0, RH, 0, RH - 14, 0.4);
  // Claror ambiental al centre
  glow(ctx, RW / 2, RH * 0.45, RW * 0.9, t.mist, 0.1);
  ctx.restore();

  // --- Parets ---
  // Laterals i inferior (vistes des de dalt)
  let y = -WALL_TOP;
  let k = 0;
  while (y < RH + WALL) {
    const h = 14 + R() * 12;
    block(ctx, -WALL - 1, y, WALL + 1, Math.min(h, RH + WALL - y + 1), t, R, seed + 200 + k++, false);
    y += h;
  }
  y = -WALL_TOP;
  while (y < RH + WALL) {
    const h = 14 + R() * 12;
    block(ctx, RW, y, WALL + 1, Math.min(h, RH + WALL - y + 1), t, R, seed + 400 + k++, false);
    y += h;
  }
  let x = 0;
  while (x < RW) {
    const w = 16 + R() * 14;
    block(ctx, x, RH, Math.min(w, RW - x), WALL + 1, t, R, seed + 600 + k++, false);
    x += w;
  }
  // Superior: dues filades de carreus vistes de cara
  const doors = o.doors || [];
  const inDoor = (a, b) => doors.some((d) => a < d.x + d.w / 2 && b > d.x - d.w / 2);
  for (let row = 0; row < 2; row++) {
    x = row ? -6 : 0;
    const yy = -WALL_TOP + row * 11;
    while (x < RW) {
      const w = 15 + R() * 13;
      const x0 = Math.max(0, x);
      const x1 = Math.min(RW, x + w);
      if (x1 > x0 && !inDoor(x0, x1)) block(ctx, x0, yy, x1 - x0, 11, t, R, seed + 800 + k++, true);
      else R();
      x += w;
    }
  }
  // Ombra al peu de la paret superior
  const g = ctx.createLinearGradient(0, 0, 0, 7);
  g.addColorStop(0, 'rgba(5,4,8,0.55)');
  g.addColorStop(1, 'rgba(5,4,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, RW, 7);
  ctx.restore();
}

// Forat: es veu la paret interior a la vora de dalt i el fons negre.
export function paintPit(ctx, pit, t) {
  const seed = pit.seed || 3;
  const pts = curve(oval(pit.x, pit.y, pit.rx, pit.ry, seed, 0.1, 12), true, 1.2);
  const depth = Math.min(6, pit.ry * 0.5);
  // Ombra suau al voltant
  glow2(ctx, pit.x, pit.y, Math.max(pit.rx, pit.ry) * 1.5, 'rgba(4,3,8,0.5)');
  ctx.save();
  trace(ctx, pts, true);
  ctx.fillStyle = t.floorLo;
  ctx.fill();
  ctx.clip();
  const R = rng(seed + 9);
  for (let i = 0; i < 9; i++) {
    const x = pit.x - pit.rx + R() * pit.rx * 2;
    const y = pit.y - pit.ry;
    ink(ctx, curve([[x, y], [x + (R() - 0.5) * 2, y + depth + 4]], false, 1), { w: 0.45, seed: seed + i, closed: false, color: t.crack, alpha: 0.7, passes: 1 });
  }
  ctx.translate(0, depth);
  trace(ctx, pts, true);
  ctx.fillStyle = '#050407';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(0, depth);
  ink(ctx, pts.slice(Math.floor(pts.length * 0.55), Math.floor(pts.length * 0.95)), { w: 0.5, seed: seed + 1, closed: false, color: t.crack, alpha: 0.8, passes: 1 });
  ctx.restore();
  ink(ctx, pts, { w: 1, seed, closed: true, amp: 0.4 });
}

// Bassal de lava: crosta fosca amb vetes que brillen
export function paintLava(ctx, lv) {
  const seed = lv.seed || 5;
  const ry = lv.r * 0.88;
  const pts = curve(oval(lv.x, lv.y, lv.r, ry, seed, 0.13, 12), true, 1.2);
  glow2(ctx, lv.x, lv.y, lv.r * 1.7, 'rgba(4,3,8,0.5)');
  ctx.save();
  trace(ctx, pts, true);
  const g = ctx.createRadialGradient(lv.x - lv.r * 0.15, lv.y - ry * 0.2, 1, lv.x, lv.y, lv.r);
  g.addColorStop(0, '#ffb45c');
  g.addColorStop(0.5, '#e4521f');
  g.addColorStop(1, '#84200f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  const R = rng(seed + 3);
  // Plaques de crosta refredada
  for (let i = 0; i < 7; i++) {
    const a = R() * Math.PI * 2;
    const d = lv.r * (0.35 + R() * 0.6);
    const crust = curve(oval(lv.x + Math.cos(a) * d, lv.y + Math.sin(a) * d * 0.88, 2.4 + R() * 3.4, 1.6 + R() * 2.2, seed + i, 0.25, 7), true, 1);
    trace(ctx, crust, true);
    ctx.fillStyle = 'rgba(46,18,14,0.72)';
    ctx.fill();
    ink(ctx, crust, { w: 0.35, seed: seed + i, closed: true, alpha: 0.7, passes: 1 });
  }
  // Vetes clares
  for (let i = 0; i < 4; i++) {
    const x = lv.x + (R() - 0.5) * lv.r * 1.2;
    const y = lv.y + (R() - 0.5) * ry * 1.1;
    ink(ctx, curve([[x - 3 - R() * 3, y + (R() - 0.5) * 2], [x, y + (R() - 0.5) * 2.4], [x + 3 + R() * 3, y + (R() - 0.5) * 2]], false, 1), { w: 0.55, seed: seed + 20 + i, closed: false, color: '#ffe3a6', alpha: 0.75, passes: 1 });
  }
  ctx.restore();
  // Vora de pedra cremada
  ink(ctx, pts, { w: 2.2, seed: seed + 1, closed: true, amp: 0.5, color: '#2a1614', alpha: 0.85, passes: 1 });
  ink(ctx, pts, { w: 0.9, seed, closed: true, amp: 0.4 });
}

function glow2(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(4,3,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Boira suau que es mou (es dibuixa cada fotograma, per sobre del terra)
export function mist(ctx, theme, time) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const x = RW * (0.5 + 0.55 * noise1(time * 0.05 + i * 3.1, 7 + i));
    const y = RH * (0.5 + 0.5 * noise1(time * 0.04 + i * 1.7, 19 + i));
    glow(ctx, x, y, 70, theme.mist, 0.05);
  }
  ctx.restore();
}
