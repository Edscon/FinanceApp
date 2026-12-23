// pintura.js — fons pintats a pinzell: grans plans de color, esbós a sobre i un bassal de llum
import { tret, trams, rng, fil, linia, pla } from './ploma.js';

// Un pla pintat: color base, passades del mateix to i un contorn d'esbós que no el segueix del tot
export function roca(c, s, d, cols, o = {}) {
  const R = rng(s * 31 + 5);
  const P = trams(d, true).flat();
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  c.save();
  c.beginPath();
  P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = cols[0];
  c.fill();
  c.clip();
  const b = o.ang === undefined ? 1.5 : o.ang;
  const l = Math.hypot(x1 - x0, y1 - y0);
  for (let i = 0; i < (o.n || 26); i++) {
    const x = x0 + R() * (x1 - x0);
    const y = y0 + R() * (y1 - y0);
    const z = l * (0.14 + R() * 0.3);
    const a = b + (R() - 0.5) * 0.5;
    tret(c, [[x, y], [x + Math.cos(a) * z * 0.5 + (R() - 0.5), y + Math.sin(a) * z * 0.5], [x + Math.cos(a) * z, y + Math.sin(a) * z]], 0.8 + R() * 2.6, s + i, { color: cols[1 + Math.floor(R() * (cols.length - 1))], a: 0.1 + R() * 0.22, ini: 0.5, fi: 0.3 });
  }
  c.restore();
  if (o.w !== 0) trams(d, true).forEach((r, i) => tret(c, r, (o.w || 0.5) * (0.7 + R() * 0.6), s + 60 + i, { a: o.a || 0.85, ini: 0.3, fi: 0.2, passa: 0.8, color: '#171013' }));
}
// Línies de llapis: marques llargues i soltes que donen gest a la paret
export function gargots(c, s, x, y, w, h, n, ang, a = 0.5) {
  const R = rng(s * 17 + 3);
  for (let i = 0; i < n; i++) {
    const px = x + R() * w;
    const py = y + R() * h;
    const b = ang + (R() - 0.5) * 0.5;
    const l = 2 + R() * 6;
    tret(c, [[px, py], [px + Math.cos(b) * l * 0.5 + (R() - 0.5) * 0.8, py + Math.sin(b) * l * 0.5], [px + Math.cos(b) * l, py + Math.sin(b) * l]], 0.14 + R() * 0.3, s + i, { a: a * (0.4 + R() * 0.6), sec: 0, ini: 0.3, fi: 0.05, color: '#140d10' });
  }
}
// Bassal de llum a terra, fet de passades horitzontals
export function bassal(c, s, rx, ry, col = '#ff0f0c', a = 1) {
  const R = rng(s * 7 + 1);
  c.save();
  c.globalAlpha = a;
  for (let i = 0; i < 26; i++) {
    const v = (R() - 0.5) * 2;
    const m = rx * Math.sqrt(Math.max(0, 1 - v * v)) * (0.8 + R() * 0.4);
    const y = v * ry;
    tret(c, [[-m, y + (R() - 0.5) * 0.5], [0, y - 0.15], [m, y + (R() - 0.5) * 0.5]], ry * (0.35 + R() * 0.4), s + i, { color: col, a: Math.abs(v) < 0.62 ? 0.95 : 0.35, ini: 0.1, fi: 0.1, tremola: 0.5 });
  }
  c.restore();
}
export function cova(c, W, H, dalt) {
  const x = W / 2;
  c.fillStyle = '#2a1d20';
  c.fillRect(-x, -dalt, W, H);
  const F = ['#3a2a2d', '#46353a', '#2c2023', '#4a2f33'];
  const G = ['#4d4347', '#5c5256', '#3c3136', '#6a5f63'];
  roca(c, 1, `${-x - 2},${-dalt - 2} -9,${-dalt - 2} -13,-34 -15,-20 -17,-6 ${-x - 2},-4`, ['#30252a', '#45383d', '#1c1417', '#524449'], { n: 34, ang: 1.35 });
  roca(c, 2, `6,${-dalt - 2} ${x + 2},${-dalt - 2} ${x + 2},-5 15,-6 10,-18 9,-30`, G, { n: 40, ang: 1.8 });
  roca(c, 3, `-9,${-dalt - 2} -2,${-dalt - 2} -3,-36 -6,-34`, ['#4a1c1e', '#6a2426', '#2a1114'], { n: 16, ang: 1.9, w: 0.3 });
  roca(c, 4, `2,${-dalt - 2} 9,${-dalt - 2} 8,-34 4,-31`, ['#54201f', '#7a2a28', '#2c1214'], { n: 18, ang: 1.3, w: 0.3 });
  roca(c, 5, '-15,-3* -16,-22 -11,-33* -4,-37 2,-35* 8,-29 11,-18* 12,-3*', F, { n: 44, w: 0.8 });
  roca(c, 6, '-22,-3* -21,-13* -14,-15 -12,-9* -12.6,-3*', ['#3a2628', '#52282b', '#2a1a1d'], { n: 14, w: 0.55, ang: 0.2 });
  roca(c, 7, '12,-3* 13,-10* 18,-13 22,-9 22,-3*', ['#39292c', '#4b3034', '#271a1d'], { n: 14, w: 0.55, ang: 0.3 });
  gargots(c, 8, -21, -44, 8, 26, 24, 1.4, 0.6);
  gargots(c, 9, 9, -44, 11, 30, 26, 1.75, 0.5);
  gargots(c, 10, -11, -30, 20, 18, 9, 1.4, 0.35);
  linia(c, 11, '-11,-30 -6,-33 -2,-31', 0.24, 0.5);
  linia(c, 12, '3,-33 6,-26 7,-16', 0.24, 0.5);
  // terra
  const g = c.createLinearGradient(0, -7, 0, 6);
  g.addColorStop(0, 'rgba(70,30,33,0)');
  g.addColorStop(0.45, 'rgba(92,34,36,0.95)');
  g.addColorStop(1, 'rgba(48,26,29,1)');
  c.fillStyle = g;
  c.fillRect(-x, -7, W, 14);
  const R = rng(5);
  for (let i = 0; i < 46; i++) {
    const y = -5 + R() * 11;
    const px = -x + R() * W;
    const l = 3 + R() * 9;
    tret(c, [[px, y], [px + l / 2, y - 0.2 + R() * 0.4], [px + l, y]], 0.25 + R() * 0.8, i, { color: ['#7d2324', '#a81d1c', '#38191c', '#241215'][Math.floor(R() * 4)], a: 0.5, ini: 0.1, fi: 0.1 });
  }
  bassal(c, 3, x * 1.02, 2.1);
}
