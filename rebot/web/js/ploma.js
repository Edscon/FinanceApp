// ploma.js — el motor de dibuix dels personatges: pinzellades de tinta amb pressió, gra de paper i color pla.
// Un camí és un text "x,y x,y* x,y…": els punts es lliguen amb corba suau i l'asterisc marca una cantonada.
import { glow, halo, rng, noise1, withAlpha, setPinzell } from './ink.js';

// La tinta: un marró gairebé negre
export const INK = '#0b0908';
const GRUIX = 0.61;

const camins = new Map();
const MAX = 4000;
// Del text als trams entre cantonades: [{ pts, a, b }] on a i b diuen si el tram comença o acaba en cantonada
function llegeix(d) {
  let r = camins.get(d);
  if (r) return r;
  const P = d.trim().split(/\s+/).map((t) => {
    const k = t.endsWith('*');
    const [x, y] = (k ? t.slice(0, -1) : t).split(',').map(Number);
    return { x, y, k };
  });
  r = P;
  if (camins.size > MAX) camins.clear();
  camins.set(d, r);
  return r;
}
// Catmull-Rom centrípet: no fa bucles ni es passa de frenada
function arc(p0, p1, p2, p3, pas, out) {
  const d = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(a.x - b.x, a.y - b.y)));
  const t0 = 0;
  const t1 = t0 + d(p0, p1);
  const t2 = t1 + d(p1, p2);
  const t3 = t2 + d(p2, p3);
  const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / pas));
  const m = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
  for (let i = 0; i < n; i++) {
    const t = t1 + ((t2 - t1) * i) / n;
    const A1 = m(p0, p1, (t - t0) / (t1 - t0));
    const A2 = m(p1, p2, (t - t1) / (t2 - t1));
    const A3 = m(p2, p3, (t - t2) / (t3 - t2));
    const B1 = m(A1, A2, (t - t0) / (t2 - t0));
    const B2 = m(A2, A3, (t - t1) / (t3 - t1));
    const C = m(B1, B2, (t - t1) / (t2 - t1));
    out.push([C.x, C.y]);
  }
}
const mir = (a, b) => ({ x: a.x * 2 - b.x, y: a.y * 2 - b.y });
export function trams(d, tancat, pas = 0.35) {
  const P = llegeix(d);
  const n = P.length;
  const runs = [];
  const fes = (I) => {
    const out = [];
    for (let i = 0; i < I.length - 1; i++) arc(i ? I[i - 1] : mir(I[0], I[1]), I[i], I[i + 1], i + 2 < I.length ? I[i + 2] : mir(I[i + 1], I[i]), pas, out);
    const z = I[I.length - 1];
    out.push([z.x, z.y]);
    return out;
  };
  if (!tancat) {
    let I = [P[0]];
    for (let i = 1; i < n; i++) {
      I.push(P[i]);
      if (P[i].k && i < n - 1) {
        runs.push(fes(I));
        I = [P[i]];
      }
    }
    runs.push(fes(I));
    return runs;
  }
  const K = P.map((p, i) => (p.k ? i : -1)).filter((i) => i >= 0);
  if (!K.length) {
    const out = [];
    for (let i = 0; i < n; i++) arc(P[(i - 1 + n) % n], P[i], P[(i + 1) % n], P[(i + 2) % n], pas, out);
    out.push(out[0].slice());
    out.volta = true;
    return [out];
  }
  for (let q = 0; q < K.length; q++) {
    const a = K[q];
    const b = K[(q + 1) % K.length];
    const I = [P[a]];
    for (let i = (a + 1) % n; i !== b; i = (i + 1) % n) I.push(P[i]);
    I.push(P[b]);
    runs.push(fes(I));
  }
  return runs;
}

// Una pinzellada: taca de tinta amb pressió, vora viva i puntes que s'aprimen o es parteixen en sec.
// o.pes: 0 = igual a tot arreu, 1 = més gruixuda a la banda d'ombra (baix a l'esquerra)
export function tret(c, pts, w0, s, o = {}) {
  const w = w0 > 0.32 && !o.color ? w0 * GRUIX : w0;
  const { color = INK, a = 1, pes = 0, ini = 0.35, fi = 0.25, sec = 0.5, passa = 0, tremola = 1 } = o;
  let Q = pts;
  if (passa) {
    // El pinzell comença abans de la cantonada i se'n va passat el final
    const e = (p, q, l) => {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
      return [p[0] + ((p[0] - q[0]) / d) * l, p[1] + ((p[1] - q[1]) / d) * l];
    };
    const n = pts.length;
    const k = Math.min(3, n - 1);
    Q = [e(pts[0], pts[k], passa * (0.4 + 0.6 * Math.abs(noise1(3.3, s)))), ...pts, e(pts[n - 1], pts[n - 1 - k], passa * (0.5 + 0.8 * Math.abs(noise1(7.7, s))))];
  }
  const n = Q.length;
  if (n < 2) return;
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const T = L[n - 1] || 1;
  const E = [];
  const D = [];
  for (let i = 0; i < n; i++) {
    const p = Q[Math.max(0, i - 1)];
    const q = Q[Math.min(n - 1, i + 1)];
    let nx = -(q[1] - p[1]);
    let ny = q[0] - p[0];
    const l = Math.hypot(nx, ny) || 1;
    nx /= l;
    ny /= l;
    const t = L[i] / T;
    const x = Q[i][0] + nx * noise1(L[i] * 0.11, s + 5) * 0.16 * tremola;
    const y = Q[i][1] + ny * noise1(L[i] * 0.11, s + 9) * 0.16 * tremola;
    let g = 0.96 + 0.3 * noise1(L[i] * 0.11 + 3, s) + 0.06 * noise1(L[i] * 0.55, s + 2);
    if (o.cua) g *= 1 - o.cua * t * t;
    if (pes) g *= 1 + pes * 0.36 * (nx * o.gir * -0.55 + ny * o.gir * 0.83);
    const r0 = Math.min(1, t * T / (w * 3));
    const r1 = Math.min(1, ((1 - t) * T) / (w * 4.5));
    g *= (ini + (1 - ini) * Math.sqrt(r0)) * (fi + (1 - fi) * Math.sqrt(r1));
    const h = (w * g) / 2;
    const e1 = 1 + noise1(L[i] * 1.1, s + 11) * 0.05 + noise1(L[i] * 3.7, s + 17) * 0.05;
    const e2 = 1 + noise1(L[i] * 1.1, s + 13) * 0.05;
    E.push([x + nx * h * e1, y + ny * h * e1]);
    D.push([x - nx * h * e2, y - ny * h * e2]);
  }
  c.save();
  const A0 = c.globalAlpha * a;
  const pt = (i, k) => [E[i][0] + (D[i][0] - E[i][0]) * k, E[i][1] + (D[i][1] - E[i][1]) * k];
  const cos = (m, v) => {
    c.globalAlpha = A0 * v;
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < n; i++) c.lineTo(...pt(i, 0.5 - m));
    for (let i = n - 1; i >= 0; i--) c.lineTo(...pt(i, 0.5 + m));
    c.closePath();
    c.fill();
  };
  // Vora tova i cos ple: com un pinzell rodó amb una mica de paper
  if (w > 0.3) {
    cos(0.58, 0.14);
    cos(0.52, 0.42);
    cos(0.46, 0.95);
  } else cos(0.5, 0.88);
  // Caps rodons a les cantonades; els altres s'aprimen fins a no res
  c.fillStyle = color;
  for (const [i, z] of [[0, ini], [n - 1, fi]]) {
    if (z < 0.45 || w < 0.13 || o.pla) continue;
    c.globalAlpha = A0 * 0.9;
    c.beginPath();
    c.arc((E[i][0] + D[i][0]) / 2, (E[i][1] + D[i][1]) / 2, Math.hypot(E[i][0] - D[i][0], E[i][1] - D[i][1]) * 0.46, 0, 7);
    c.fill();
  }
  // De tant en tant, un pèl solt que segueix la pinzellada per fora
  if (w > 0.45 && sec && T > w * 10 && noise1(2.2, s + 61) > 0.05) {
    const k = noise1(5.1, s + 62) > 0 ? 0.78 : 0.22;
    const i0 = Math.floor(n * (0.1 + 0.4 * Math.abs(noise1(1.3, s + 63))));
    const i1 = Math.min(n - 1, i0 + Math.ceil(n * 0.4));
    c.globalAlpha = A0 * 0.55;
    c.strokeStyle = color;
    c.lineWidth = w * 0.13;
    c.beginPath();
    for (let i = i0; i <= i1; i++) c.lineTo(...pt(i, k + (k > 0.5 ? 1 : -1) * (0.42 * Math.sin(((i - i0) / (i1 - i0)) * Math.PI) + 0.1)));
    c.stroke();
  }
  c.restore();
}

const pinta = (c, runs) => {
  c.beginPath();
  let u = true;
  for (const r of runs) for (const [x, y] of r) {
    if (u) c.moveTo(x, y);
    else c.lineTo(x, y);
    u = false;
  }
  c.closePath();
};
const gir = (runs) => {
  let A = 0;
  const P = runs.flat();
  for (let i = 0; i < P.length; i++) {
    const q = P[(i + 1) % P.length];
    A += P[i][0] * q[1] - q[0] * P[i][1];
  }
  return A > 0 ? -1 : 1;
};

// Gra: pinzellades seques en diagonal i paper. Una sola imatge, feta un cop.
let gra = null;
function full() {
  if (gra) return gra;
  const n = 384;
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(n, n) : document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d');
  const R = rng(77);
  const VOLTA = [];
  for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) VOLTA.push([ox, oy]);
  g.lineCap = 'round';
  // Passades de pinzell ample, toves, gairebé verticals; a sobre, una mica de paper
  for (let i = 0; i < 70; i++) {
    const x = R() * n;
    const y = R() * n;
    const l = 60 + R() * 170;
    const b = -1.25 + (R() - 0.5) * 0.5;
    const col = R() < 0.52 ? '255,246,238' : '10,6,10';
    const w = 14 + R() * 44;
    for (const [ox, oy] of VOLTA) for (let j = 0; j < 5; j++) {
      g.strokeStyle = `rgba(${col},0.0045)`;
      g.lineWidth = w * (1 - j * 0.17);
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + Math.cos(b) * l * 0.5 + 6, y + oy + Math.sin(b) * l * 0.5, x + ox + Math.cos(b) * l, y + oy + Math.sin(b) * l);
      g.stroke();
    }
  }
  const im = g.getImageData(0, 0, n, n);
  for (let i = 0; i < n * n; i++) {
    const v = R();
    if (v < 0.5) {
      const f = im.data[i * 4 + 3];
      const z = v < 0.25 ? 0 : 255;
      const m = 2 + v * 5;
      for (let k = 0; k < 3; k++) im.data[i * 4 + k] = (im.data[i * 4 + k] * f + z * m) / (f + m);
      im.data[i * 4 + 3] = f + m;
    }
  }
  g.putImageData(im, 0, 0);
  gra = cv;
  return cv;
}
// Posa el gra a sobre del que ja hi ha pintat dins del retall
function granula(c, a = 1, k = 0.06) {
  const g = full();
  c.save();
  c.globalAlpha = a;
  const p = c.createPattern(g, 'repeat');
  c.scale(k, k);
  c.fillStyle = p;
  c.fillRect(-60 / k, -80 / k, 120 / k, 120 / k);
  c.restore();
}

// Modelat suau: clar a dalt a la dreta, fosc a baix a l'esquerra
function modela(c, P, k) {
  if (!k) return;
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of P) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const g = c.createLinearGradient(x1, y0, x0, y1);
  g.addColorStop(0, `rgba(255,240,232,${0.1 * k})`);
  g.addColorStop(0.45, 'rgba(255,240,232,0)');
  g.addColorStop(1, `rgba(12,6,10,${0.16 * k})`);
  c.fillStyle = g;
  c.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
}

// Ombra que una peça deixa sobre la que té a sota: curta, suau, cap a baix a l'esquerra. Només cau sobre el que ja hi ha pintat
const mida = (runs) => {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const r of runs) for (const [x, y] of r) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return Math.min(x1 - x0, y1 - y0);
};
function projecta(c, runs, k) {
  const m = Math.min(0.8, mida(runs) * 0.09);
  if (m < 0.12) return;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.strokeStyle = '#0c070b';
  c.lineJoin = 'round';
  c.translate(-m * 0.2, m * 0.4);
  pinta(c, runs);
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = 0.032 * k;
    c.lineWidth = m * (3 - i * 0.7);
    c.stroke();
  }
  c.restore();
}
// Una peça: color pla, gra, els plans de llum i d'ombra que hi posi `dins`, i la vora a pinzell
// o.w: gruix de la vora (0 = sense) · o.gra: força del gra · o.pes: diferència entre llum i ombra
export function massa(c, s, d, color, o = {}, dins) {
  const runs = typeof d === 'string' ? trams(d, true) : d;
  const viu = o.gra !== 0 && o.omb !== 0;
  if (viu) projecta(c, runs, o.omb || 1);
  c.save();
  pinta(c, runs);
  c.fillStyle = color;
  c.fill();
  c.clip();
  if (o.gra !== 0) modela(c, runs.flat(), 1);
  if (dins) dins();
  if (o.gra !== 0) granula(c, o.gra || 0.9);
  c.restore();
  if (o.w !== 0) vora(c, s, runs, o.w || 0.7, o);
}
export function vora(c, s, runs, w, o = {}) {
  const g = gir(runs);
  // Primer, la línia d'esbós: fina, una mica desviada, que es veu aquí i allà
  if (w > 0.4 && !o.color) runs.forEach((r, i) => r.length > 14 && tret(c, r.map(([x, y], j) => [x + noise1(j * 0.03 + 9, s + i) * 0.5, y + noise1(j * 0.03 + 4, s + i + 50) * 0.5]), w * 0.17, s + 70 + i, { ini: 0.4, fi: 0.1, sec: 0, a: 0.3, passa: w * 0.9 }));
  runs.forEach((r, i) => {
    if (r.volta) {
      // Tota corba: comença en un punt qualsevol i es passa una mica en tornar-hi
      const n = r.length;
      const k = Math.floor(n * (0.12 + 0.2 * Math.abs(noise1(s, 5))));
      const q = [...r.slice(k), ...r.slice(1, k + Math.ceil(n * 0.05))];
      tret(c, q, w, s + i * 7, { pes: o.pes === undefined ? 1 : o.pes, gir: g, ini: 0.5, fi: 0.3, a: o.a, color: o.color });
      return;
    }
    // Una de cada cinc línies es passa de llarg, amb la punta fina; les altres tanquen a la cantonada
    const surt = o.passa === undefined ? (s * 3 + i * 7) % 5 === 0 && r.length > 8 : o.passa > 0;
    tret(c, r, w, s + i * 7, { pes: o.pes === undefined ? 1 : o.pes, gir: g, ini: 0.8, fi: surt ? 0.1 : 0.8, passa: surt ? o.passa || Math.min(w * 1.3, r.length * 0.1) : 0, a: o.a, color: o.color, pla: 1 });
  });
  // Els junts: una cantonada viva entre cada dos traços
  if (runs.length > 1 && !runs[0].volta && w > 0.3) {
    c.save();
    c.strokeStyle = o.color || INK;
    c.globalAlpha *= (o.a === undefined ? 1 : o.a) * 0.96;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    runs.forEach((r, i) => {
      const q = runs[(i + 1) % runs.length];
      const a = r[Math.max(0, r.length - 3)];
      const b = q[Math.min(q.length - 1, 2)];
      c.lineWidth = w * GRUIX * (0.74 + 0.16 * noise1(i * 3.1, s + 23));
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(q[0][0], q[0][1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    });
    c.restore();
  }
}
// Plans sense vora, dins d'una massa: un to més clar o més fosc, de tall net
export function pla(c, d, color, a = 1) {
  c.save();
  c.globalAlpha *= a;
  pinta(c, trams(d, true));
  c.fillStyle = color;
  c.fill();
  c.restore();
}
export function llum(c, d, a = 0.13) {
  const runs = trams(d, true);
  const P = runs.flat();
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // Dues capes: una que aclareix el mateix color i una mica de llum càlida a sobre
  for (const [op, k] of [['overlay', 1.5], ['source-atop', 0.42]]) {
    const g = c.createLinearGradient(x1, y0, x0 + (x1 - x0) * 0.2, y1);
    g.addColorStop(0, `rgba(255,240,226,${Math.min(1, a * 1.35 * k)})`);
    g.addColorStop(0.55, `rgba(255,240,226,${Math.min(1, a * k)})`);
    g.addColorStop(1, `rgba(255,240,226,${a * 0.35 * k})`);
    c.save();
    c.globalCompositeOperation = op;
    pinta(c, runs);
    c.fillStyle = g;
    c.fill();
    c.restore();
  }
}
export const ombra = (c, d, a = 0.28) => pla(c, d, '#0b0810', a);
export const negre = (c, s, d, w = 0.35) => massa(c, s, d, '#0e0c10', { gra: 0, w, pes: 0 });
// Línia de dins: prima, seca, que no arriba enlloc
export function fil(c, s, d, w0 = 0.26, a0 = 0.85, o = {}) {
  const w = w0 < 0.34 ? w0 * 0.6 : w0 * 0.78;
  const a = Math.min(1, a0);
  trams(d, false).forEach((r, i) => {
    const q = (s + i) % 3 === 0 ? r.slice().reverse() : r;
    if (!o.color) tret(c, q, w * 1.9, s + i * 5 + 3, { ini: 0.7, fi: 0.05, cua: 0.7, sec: 0, a: a * 0.22, ...o });
    tret(c, q, w, s + i * 5, { ini: 0.85, fi: 0.05, cua: 0.75, sec: 0, a: a * 0.86, tremola: 1.5, ...o });
  });
}
// Esgarrapades: quatre marques curtes i juntes, com quan es repassa un esbós
export function esgarrapa(c, s, x, y, n, len, ang, gap = 0.55, a = 0.6) {
  const R = rng(s * 13 + 7);
  for (let i = 0; i < n; i++) {
    const l = len * (0.45 + R() * 0.75);
    const px = x + i * gap * (0.7 + R() * 0.6);
    const py = y + (R() - 0.5) * 0.9;
    const b = ang + (R() - 0.5) * 0.16;
    tret(c, [[px, py], [px + Math.cos(b) * l * 0.5 + (R() - 0.5) * 0.15, py + Math.sin(b) * l * 0.5], [px + Math.cos(b) * l, py + Math.sin(b) * l]], 0.2, s + i, { ini: 0.6, fi: 0, sec: 0, a: a * (0.6 + R() * 0.4) });
  }
}
// Degradat que apaga la figura cap als peus, perquè surti de la foscor del terra
export function terra(c, y0, y1, a = 0.5, col = '60,20,20') {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(${col},0)`);
  g.addColorStop(1, `rgba(${col},${a})`);
  c.fillStyle = g;
  c.fillRect(-60, y0, 120, y1 - y0 + 6);
}
// Foc pintat: tres capes de pinzellades, de la més fosca a la més clara
export function flama(c, s, x, y, w, h, cols, inc = 0) {
  const k = ((s % 3) - 1) * 0.07;
  glow(c, x + inc * 0.4, y - h * 0.4, h * 1.25, cols[0], 0.5);
  const p = (q, col, a, dx) => {
    const W = w * q;
    const H = h * q;
    const X = (u, v) => `${(x + u * W + (inc + k * w) * v * v + dx).toFixed(2)},${(y - v * H).toFixed(2)}`;
    pla(c, `${X(-0.1, -0.08)} ${X(-0.8, 0.12)} ${X(-0.86, 0.4)} ${X(-0.5, 0.62)} ${X(-0.6, 0.86)}* ${X(-0.16, 0.7)} ${X(0.05, 1.12)}* ${X(0.3, 0.68)} ${X(0.66, 0.78)}* ${X(0.62, 0.5)} ${X(0.9, 0.26)} ${X(0.6, 0.02)}`, col, a);
  };
  p(1, cols[0], 0.9, 0);
  p(0.66, cols[1], 1, 0.04 * w);
  p(0.34, cols[2], 1, 0.06 * w);
}
// D'una llista plana [x, y, x, y…] a trams: cantonada on gira fort, corba on gira poc
export function solta(A, tancat = true, llindar = 0.95) {
  const n = A.length / 2;
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x, y] = [A[i * 2], A[i * 2 + 1]];
    const p = (i - 1 + n) % n;
    const q = (i + 1) % n;
    const a = Math.atan2(y - A[p * 2 + 1], x - A[p * 2]);
    const b = Math.atan2(A[q * 2 + 1] - y, A[q * 2] - x);
    let t = Math.abs(b - a);
    if (t > Math.PI) t = Math.PI * 2 - t;
    d += `${x.toFixed(2)},${y.toFixed(2)}${t > llindar ? '*' : ''} `;
  }
  return trams(d, tancat);
}
// Pintat: passades mig transparents que es desfilen, per a llums i taques de color dins d'una massa
export function unta(c, s, d, w, color, a = 0.5, n = 3) {
  trams(d, false).forEach((r, q) => {
    for (let i = 0; i < 4; i++) tret(c, r, w * (1.5 - i * 0.32), s + i + q * 7, { color, a: a * (0.16 + i * 0.14), ini: 0.1, fi: 0.05, sec: 0, tremola: 1 + i });
    // Pèls del pinzell sec, al llarg i una mica oberts
    for (let i = 0; i < n * 2; i++) {
      const k = (i / (n * 2 - 1) - 0.5) * w * 1.5;
      const j0 = Math.floor(r.length * 0.3 * Math.abs(noise1(i * 1.7, s)));
      const z = r.slice(j0, Math.max(j0 + 2, Math.ceil(r.length * (0.65 + 0.35 * Math.abs(noise1(i * 2.3, s + 4))))));
      tret(c, z.map(([x, y], j) => [x + k * 0.5 * (0.6 + j / r.length), y + k * (0.6 + 0.6 * (j / r.length))]), w * 0.18, s + 20 + i, { color, a: a * 0.6, ini: 0.1, fi: 0.05, sec: 0 });
    }
  });
}
// Línia de tinta amb cos, oberta
export const linia = (c, s, d, w = 0.6, a = 1, o = {}) => trams(d, false).forEach((r, i) => tret(c, r, w, s + i * 3, { a, ini: 0.8, fi: 0.18, cua: 0.3, ...o }));

// --- El pont amb ink.js: les formes antigues, amb aquest pinzell ---
// Paleta apagada: menys saturació i una mica més fosc, com la tinta aigualida
const apagats = new Map();
export function apaga(hex) {
  if (typeof hex !== 'string' || hex[0] !== '#') return hex;
  let v = apagats.get(hex);
  if (v) return v;
  const h = hex.length === 4 ? hex.slice(1).split('').map((q) => q + q).join('') : hex.slice(1, 7);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const l = r * 0.3 + g * 0.59 + b * 0.11;
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  // Les llums (molt clares i vives) es queden com són
  const k = l > 150 && sat > 80 ? 0 : 0.26;
  const f = l > 150 && sat > 80 ? 1 : 0.86;
  v = `rgb(${[r, g, b].map((q) => Math.round((q + (l - q) * k) * f)).join(',')})`;
  apagats.set(hex, v);
  return v;
}
// Talla una llista de punts allà on gira de cop: cada costat és una pinzellada
function talls(pts, tancat) {
  const n = pts.length;
  const K = [];
  const d = 2;
  let pit = -9;
  for (let i = tancat ? 0 : d; i < (tancat ? n : n - d); i++) {
    const p = pts[(i - d + n) % n];
    const q = pts[i];
    const z = pts[(i + d) % n];
    let a = Math.abs(Math.atan2(z[1] - q[1], z[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]));
    if (a > Math.PI) a = Math.PI * 2 - a;
    if (a > 0.85) {
      if (i - pit > d) K.push([i, a]);
      else if (a > K[K.length - 1][1]) K[K.length - 1] = [i, a];
      pit = i;
    }
  }
  const I = K.map((k) => k[0]);
  if (!tancat) {
    const J = [0, ...I, n - 1];
    return J.slice(0, -1).map((a, i) => pts.slice(a, J[i + 1] + 1)).filter((r) => r.length > 1);
  }
  if (!I.length) {
    const r = [...pts, pts[0]];
    r.volta = true;
    return [r];
  }
  return I.map((a, i) => {
    const b = I[(i + 1) % I.length];
    return b > a ? pts.slice(a, b + 1) : [...pts.slice(a), ...pts.slice(0, b + 1)];
  }).filter((r) => r.length > 1);
}
setPinzell({
  ink(c, pts, o) {
    const { w = 1, color, seed = 1, closed = true, taper = !closed, alpha = 1 } = o;
    const R = talls(pts, closed && pts.length > 5);
    const W = w > 0.45 ? w * 0.8 : w * 0.95;
    const q = color && color !== '#0c0b0e' ? color : undefined;
    if (closed) vora(c, seed, R, W, { a: alpha, color: q });
    else R.forEach((r, i) => tret(c, r, W, seed + i * 5, { a: alpha, color: q, ini: taper ? 0.3 : 0.85, fi: taper ? 0.15 : 0.8, sec: 0 }));
  },
  paint(c, pts, o) {
    const { fill = '#8d877e', shade = 0.42 } = o;
    c.save();
    pinta(c, [pts]);
    c.fillStyle = apaga(fill);
    c.fill();
    c.clip();
    modela(c, pts, shade > 0 ? 0.5 + shade : 0);
    granula(c, 0.9);
    c.restore();
  },
});
export { glow, halo, rng, withAlpha };
