// anima.js — els atacs dibuixats fotograma a fotograma, a tinta i pinzell: com neixen, com es mouen i com es desfan.
//
// Cada un és { n, k, U, y0, H, fes(c, i) }: quants fotogrames té, a quants píxels per unitat del joc es desa, el tros de llenç que ocupa (amplada, on cau el
// zero i alçada, en unitats) i com es pinta el fotograma i. El (0, 0) és l'heroi, i l'atac va cap a la dreta: el joc el gira.
import { rng, noise1 } from '../../web/js/ink.js';

const TAU = Math.PI * 2;
export const INK = '#0b0908';
const OS = '#efece4';     // el blanc de la fulla
const GRIS = '#a9adb6';   // l'ombra
const FOSC = '#5a5e69';   // el llom
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const st = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];

// Corba suau que passa per tots els punts
export function corba(P, n = 14) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]];
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
const normal = (P, i) => {
  const a = P[Math.max(0, i - 1)];
  const b = P[Math.min(P.length - 1, i + 1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
};

// Una pinzellada plena: el gruix canvia al llarg (g(t), de 0 a 1) i la vora tremola una mica
export function tret(c, P, w, g, col, s = 0, trem = 0.16, a = 1) {
  const n = P.length;
  if (n < 2) return;
  const E = [];
  const D = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const [nx, ny] = normal(P, i);
    const q = w * g(t);
    const e = q * (1 + trem * noise1(t * 7 + s, 11));
    const d = q * (1 + trem * noise1(t * 6 + s + 9, 23));
    E.push([P[i][0] + nx * e, P[i][1] + ny * e]);
    D.push([P[i][0] - nx * d, P[i][1] - ny * d]);
  }
  c.beginPath();
  E.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  D.reverse().forEach((p) => c.lineTo(...p));
  c.closePath();
  c.globalAlpha = a;
  c.fillStyle = col;
  c.fill();
  c.globalAlpha = 1;
}
const punta = (t) => (1 - t) ** 0.7;
export const fulla = (t) => Math.sin(Math.PI * clamp(t, 0, 1)) ** 0.7;
export const entra = (t) => Math.min(1, t * 6) ** 0.7 * (1 - t) ** 0.6;

// Pèls de pinzell sec al llarg d'una corba. ample(t): fins on se separen de la corba, a banda i banda. forat: quina part del pèl falta, a trossos
export function pels(c, P, ample, { n = 12, w = 0.22, col = INK, s = 1, ini = 0.35, llarg = [0.3, 1], forat = 0.3, a = 0.9, g = fulla } = {}) {
  const R = rng(s * 977 + 13);
  const N = P.length - 1;
  for (let j = 0; j < n; j++) {
    const u = R() * 2 - 1;
    const t0 = R() * ini;
    const t1 = Math.min(1, t0 + mix(llarg[0], llarg[1], R()));
    const gr = w * (0.5 + R());
    const al = a * (0.55 + 0.45 * R());
    const ph = R() * 50;
    let Q = [];
    const deixa = () => { if (Q.length > 3) tret(c, Q, gr, g, col, ph, 0.3, al); Q = []; };
    for (let i = Math.floor(t0 * N); i <= Math.ceil(t1 * N); i++) {
      const t = i / N;
      const [nx, ny] = normal(P, i);
      if (noise1(t * 9 + ph, 31) * 0.5 + 0.5 < forat) { deixa(); continue; }
      const d = u * ample(t) + noise1(t * 3 + ph, 7) * ample(t) * 0.12;
      Q.push([P[i][0] + nx * d, P[i][1] + ny * d]);
    }
    deixa();
  }
}
// Gotes i engrunes de tinta que salten
export function gotes(c, x, y, an, obre, r0, r1, n, col, s, mida = 0.7) {
  const R = rng(s * 131 + 7);
  for (let i = 0; i < n; i++) {
    const a = an + (R() - 0.5) * obre;
    const r = mix(r0, r1, R() ** 0.7);
    const m = mida * (0.35 + R());
    const [px, py] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
    tret(c, [[px - Math.cos(a) * m * 1.6, py - Math.sin(a) * m * 1.6], [px, py], [px + Math.cos(a) * m * 1.2, py + Math.sin(a) * m * 1.2]], m * 0.6, fulla, col, i, 0.4);
  }
}

// ---------- La guadanya ----------

const RG = 60; // el radi del cop, en unitats del dibuix: el joc l'escala
// La fulla: u va de l'encaix (0) a la punta (1). h: l'angle del cap del mànec. L: quant volta. th: per quant es multiplica el gruix
const eixFulla = (h, L, u) => pol(RG * (0.925 + 0.105 * Math.sin(Math.PI * Math.min(1, u * 1.12)) - 0.115 * u ** 2.6), h + L * u);
const gruixFulla = (u) => 2.95 * (0.6 + 0.6 * st(0, 0.22, u)) * (1 - u ** 1.5) ** 1.05;

// mes: el que s'eixampla a cada banda, per a la tinta; a la punta, res, perquè acabi com una agulla
function silueta(h, L, th, u0 = 0, u1 = 1, mes = 0) {
  const n = 44;
  const P = [];
  for (let i = 0; i <= n; i++) P.push(eixFulla(h, L, mix(u0, u1, i / n)));
  const [E, D] = [[], []];
  for (let i = 0; i <= n; i++) {
    const u = mix(u0, u1, i / n);
    const [nx, ny] = normal(P, i);
    const [rx, ry] = pol(1, Math.atan2(P[i][1], P[i][0]));
    const f = nx * rx + ny * ry > 0 ? 1 : -1; // cap enfora
    const fi = u1 < 1 ? 1 - st(0.55, 1, i / n) : 1; // a mig néixer, ja acaba en punta
    const g = gruixFulla(u) * th * fi;
    const m = mes * (1 - (i / n) ** 5) ** 0.8;
    // El tall té dues osques petites; el llom és llis
    const osca = 0.55 * Math.exp(-(((u - 0.34) / 0.012) ** 2)) + 0.8 * Math.exp(-(((u - 0.61) / 0.014) ** 2));
    E.push([P[i][0] + nx * f * (g + m), P[i][1] + ny * f * (g + m)]);
    D.push([P[i][0] - nx * f * (g - osca * th + m), P[i][1] - ny * f * (g - osca * th + m)]);
  }
  return { P, E, D };
}
const cami = (c, E, D) => {
  c.beginPath();
  E.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  [...D].reverse().forEach((p) => c.lineTo(...p));
  c.closePath();
};

// h: on és el cap del mànec. L: el que volta la fulla. th: el seu gruix. neix: quina part n'hi ha dibuixada. doblega: el mànec que es queda enrere
function eina(c, { h, L = 1.24, th = 1, neix = 1, doblega = 0, drap = 0, s = 1 }) {
  // El mànec: prim i corbat, acabat en punta a tocar de l'heroi
  const M = corba([pol(10, h - 0.10 - doblega * 1.7), pol(22, h - 0.17 - doblega * 1.35), pol(36, h - 0.13 - doblega * 0.7), pol(48, h - 0.045 - doblega * 0.2), pol(57.5, h + 0.02)], 10);
  const m = M.slice(Math.floor((M.length - 1) * (1 - Math.min(1, neix * 1.7))));
  const gm = (t) => (0.42 + 0.58 * st(0, 0.16, t)) * (1 - 0.18 * st(0.7, 1, t));
  tret(c, m, 1.85, gm, INK, s, 0.12);
  tret(c, m, 1.0, gm, '#57483f', s, 0.12);
  tret(c, m.map(([x, y], i) => { const [nx, ny] = normal(m, i); return [x - nx * 0.42, y - ny * 0.42]; }), 0.36, fulla, '#a08d7b', s + 3, 0.3);
  if (neix >= 1) {
    // Tres voltes de cuir on s'agafa
    for (let i = 0; i < 4; i++) {
      const p = Math.round(M.length * (0.2 + i * 0.045));
      const [nx, ny] = normal(M, p);
      tret(c, [[M[p][0] - nx * 1.9, M[p][1] - ny * 1.9], M[p], [M[p + 1][0] + nx * 1.9, M[p + 1][1] + ny * 1.9]], 0.5, fulla, INK, i, 0.2);
    }
  }
  if (drap) {
    // Una tira de drap vermell lligada sota la fulla: va enrere amb el moviment
    const b = M[M.length - 9];
    const a0 = Math.atan2(b[1], b[0]);
    const r0 = Math.hypot(b[0], b[1]);
    for (const [k, ll, o] of [[0, 0.21, 0.6], [1, 0.15, -3.4]]) {
      const D = corba([0, 0.3, 0.65, 1].map((t) => pol(r0 + o * t + Math.sin(t * 5 + s * 1.3 + k * 2) * 1.5 * t, a0 - drap * ll * t)), 8);
      tret(c, D, 1.55, (t) => 0.75 + 0.35 * Math.sin(t * 3.4) - 0.55 * st(0.75, 1, t), INK, k, 0.14);
      tret(c, D, 0.92, (t) => 0.75 + 0.35 * Math.sin(t * 3.4) - 0.6 * st(0.75, 1, t), k ? '#7d1f2b' : '#b52c33', k, 0.14);
    }
  }
  // La fulla
  const u1 = clamp((neix - 0.25) / 0.75, 0, 1);
  if (u1 > 0.04) {
    const F = silueta(h, L, th * (neix < 1 ? 0.5 + 0.5 * u1 : 1), 0, u1);
    const V = silueta(h, L, th * (neix < 1 ? 0.5 + 0.5 * u1 : 1), 0, u1, 0.85);
    cami(c, V.E, V.D);
    c.fillStyle = INK;
    c.fill();
    c.save();
    cami(c, F.E, F.D);
    c.fillStyle = OS;
    c.fill();
    c.clip();
    // El llom, fosc i a pinzell sec cap al tall
    const ll = (o) => F.P.map(([x, y], i) => [mix(F.E[i][0], F.D[i][0], o), mix(F.E[i][1], F.D[i][1], o)]);
    tret(c, ll(0.1), 1.35 * th, (t) => 1 - 0.55 * t, FOSC, s, 0.3);
    tret(c, ll(0.34), 0.95 * th, (t) => (1 - 0.5 * t) * (0.8 + 0.3 * noise1(t * 6, 3)), GRIS, s + 4, 0.4);
    pels(c, ll(0.4), () => 1.3 * th, { n: 12, w: 0.2, col: FOSC, s: s + 5, ini: 0.5, llarg: [0.15, 0.45], forat: 0.32, a: 0.8 });
    pels(c, ll(0.3), () => 1.5 * th, { n: 7, w: 0.2, col: INK, s: s + 8, ini: 0.12, llarg: [0.12, 0.42], forat: 0.25, a: 0.85 });
    tret(c, ll(0.86), 0.34 * th, fulla, '#ffffff', s + 2, 0.3);
    c.restore();
    // Per fora del llom, la tinta s'escapa en quatre pèls
    if (neix >= 1) pels(c, F.E.slice(1, 30).map(([x, y], i) => { const q = 1 + 0.02 * Math.sin(Math.PI * Math.min(1, i / 22)) + 0.012; return [x * q, y * q]; }), () => 0.9, { n: 5, w: 0.3, col: INK, s: s + 21, ini: 0.3, llarg: [0.3, 0.7], forat: 0.2, a: 0.95 });
  }
  if (neix > 0.4) {
    // L'encaix: una anella de ferro i l'esperó de darrere, prim
    const p = pol(56.6, h);
    const a = h - 0.045;
    const E1 = corba([pol(56.5, a + 0.03), pol(58.5, a - 0.07), pol(64.5, a - 0.155), pol(70.5, a - 0.175)], 8);
    tret(c, E1, 1.95, (t) => (1 - t) ** 0.9, INK, s, 0.1);
    tret(c, E1, 1.12, (t) => (1 - t) ** 1.1, GRIS, s, 0.1);
    const b = pol(1, h + 0.12);
    const n = [-b[1], b[0]];
    for (const [w, g, col] of [[2.5, 3.5, INK], [1.7, 2.7, '#8b8f99'], [0.6, 2.1, OS]]) {
      const o = col === OS ? -0.8 : 0;
      c.beginPath();
      c.ellipse(p[0] + b[0] * o - n[0] * 0.1, p[1] + b[1] * o, w, g, h + 0.12, 0, TAU);
      c.fillStyle = col;
      c.fill();
    }
  }
}

// El rastre: pèls clars i pèls de tinta que segueixen la fulla, i cap taca plena. h: d'on surt, cap enrere. T: quant volta. k: com de desfet és (0 a 1)
function rastre(c, h, T, k, s) {
  if (T < 0.08) return;
  const arc = (r, d0 = 0, d1 = 1, cau = 0) => { const P = []; for (let i = 0; i <= 46; i++) { const t = i / 46; P.push(pol(r - cau * t * t, h - T * mix(d0, d1, t))); } return P; };
  const v = 1 - k;
  // Dues passades amples, que s'aprimen a mesura que es desfà
  if (v > 0.25) {
    tret(c, arc(RG * 0.985, 0.0, 0.72, 2), 2.5 * v, entra, INK, s, 0.3, 0.9);
    tret(c, arc(RG * 0.995, 0.0, 0.78, 2), 1.75 * v, entra, '#cfd0d3', s + 1, 0.34, 0.96);
    tret(c, arc(RG * 1.0, 0.02, 0.62, 2), 0.7 * v, entra, '#ffffff', s + 2, 0.4);
  }
  const amp = (t) => 6.5 * (1 - 0.35 * t);
  pels(c, arc(RG * 0.93, 0, 1, 3), amp, { n: Math.round(11 * (0.5 + v)), w: 0.62 * (0.35 + 0.65 * v), col: INK, s: s + 3, ini: 0.22 + 0.4 * k, llarg: [0.25, 0.75], forat: 0.22 + 0.4 * k, a: 0.95, g: entra });
  pels(c, arc(RG * 0.95, 0, 1, 3), amp, { n: Math.round(16 * (0.4 + v)), w: 0.42 * (0.4 + 0.6 * v), col: OS, s: s + 5, ini: 0.2 + 0.4 * k, llarg: [0.25, 0.8], forat: 0.25 + 0.38 * k, a: 0.95, g: entra });
  pels(c, arc(RG * 0.78, 0, 0.8, 3), (t) => 6 * (1 - 0.5 * t), { n: Math.round(6 * (0.3 + v)), w: 0.3, col: '#c4c6cc', s: s + 9, ini: 0.2, llarg: [0.2, 0.5], forat: 0.35 + 0.3 * k, a: 0.8, g: entra });
}

// Es desfà: es treuen tires al llarg de la fulla, de l'encaix cap a la punta, fins que només en queden pèls
function desfa(c, h, L, e, s) {
  if (e <= 0) return;
  c.save();
  c.globalCompositeOperation = 'destination-out';
  const R = rng(s * 53 + 5);
  const arc = (r, a0, a1) => { const P = []; for (let i = 0; i <= 24; i++) P.push(pol(r, mix(a0, a1, i / 24))); return P; };
  const n = Math.round(110 * e ** 1.3);
  for (let i = 0; i < n; i++) {
    const u = R() * 1.1 - 0.08;
    const a0 = h + L * u * (0.4 + 0.65 * e);
    const r = Math.hypot(...eixFulla(0, L, clamp(u, 0, 1))) + (R() - 0.5) * 8.5;
    tret(c, arc(r, a0 - 0.05, a0 + 0.12 + 0.42 * e * R()), 0.3 + 0.75 * e * R(), fulla, '#000', i, 0.4);
  }
  // I el mànec, a trossos, de baix a dalt
  for (let i = 0; i < 60 * e ** 1.2; i++) {
    const r = mix(6, 72, R());
    const a = h - 0.1 + (R() - 0.5) * 0.12;
    const [x, y] = pol(r, a);
    const d = h + (R() - 0.5) * 0.5;
    tret(c, [[x, y], [x + Math.cos(d) * 7 * e, y + Math.sin(d) * 7 * e], [x + Math.cos(d) * 15 * e, y + Math.sin(d) * 15 * e]], 0.5 + 1.1 * e * R(), fulla, '#000', i, 0.4);
  }
  c.restore();
}

// Per fotograma: h: angle del cap del mànec. T: el rastre, i kr, com de desfet és. neix, desfa (de 0 a 1)
const G = [
  { h: -2.62, neix: 0.6, doblega: 0.02 },
  { h: -2.70, neix: 1, doblega: 0.0, drap: 0.4 },
  { h: -2.10, T: 0.55, kr: 0.05, L: 1.36, th: 0.92, doblega: 0.10, drap: 1 },
  { h: -1.12, T: 1.25, kr: 0.0, L: 1.5, th: 0.84, doblega: 0.16, drap: 1.25 },
  { h: -0.28, T: 1.85, kr: 0.05, L: 1.38, th: 0.92, doblega: 0.09, drap: 1.2 },
  { h: 0.02, T: 1.95, kr: 0.2, L: 1.26, doblega: 0.02, drap: 1 },
  { h: 0.10, T: 1.85, kr: 0.42, doblega: -0.04, drap: 0.6 },
  { h: 0.12, T: 1.6, kr: 0.62, doblega: -0.02, drap: 0.25 },
  { h: 0.115, T: 1.35, kr: 0.8, drap: 0.12, e: 0.14 },
  { h: 0.12, T: 1.0, kr: 0.93, drap: 0.12, e: 0.34 },
  { h: 0.13, e: 0.55, drap: 0.1 },
  { h: 0.145, e: 0.76, th: 0.92 },
  { h: 0.16, e: 0.96, th: 0.8 },
  { h: 0.18, e: 1.2, th: 0.7 },
];
const guadanya = {
  n: G.length, k: 4, U: 160, H: 160, y0: 80,
  fes(c, i) {
    const f = G[i];
    const s = i + 1;
    if (f.T) rastre(c, f.h - 0.03, f.T, f.kr, 3);
    eina(c, { L: 1.24, ...f, s: 1 });
    desfa(c, f.h, f.L || 1.24, f.e || 0, 4);
    if (i === 4 || i === 5) gotes(c, ...pol(RG * 0.93, f.h + 1.2), f.h + 1.2 + Math.PI / 2, 1.1, 3, i === 4 ? 9 : 15, 7, INK, 5, 0.9);
    if (f.e) gotes(c, ...pol(RG * 0.96, f.h + 0.7), f.h + 1.6, 2.6, 4, 9 + 13 * f.e, Math.round(9 * f.e), INK, s, 0.8);
  },
};

// La que vola girant (el Fil perfecte): el mateix dibuix, amb el rastre rodó ja fet. El (0, 0) és el punt sobre el qual gira, a tocar de la fulla
const PES = 34;
const giratoria = {
  n: 3, k: 4, U: 112, H: 112, y0: 56,
  fes(c, i) {
    const h = -Math.PI / 2;
    c.translate(0, PES);
    c.save();
    c.translate(0, -PES);
    const arc = (r, a0, T) => { const P = []; for (let j = 0; j <= 40; j++) P.push(pol(r, a0 - (T * j) / 40)); return P; };
    for (const [r, a0, T, w, s] of [[35, -0.2, 2.2, 1, 1], [41, 1.9, 1.7, 0.8, 2], [28, 2.6, 1.5, 0.6, 3]]) {
      pels(c, arc(r, a0, T), (t) => 5 * (1 - 0.4 * t), { n: 9, w: 0.55 * w, col: INK, s: s * 7 + i * 31, llarg: [0.25, 0.8], forat: 0.3, g: entra });
      pels(c, arc(r, a0, T), (t) => 4.4 * (1 - 0.4 * t), { n: 11, w: 0.4 * w, col: OS, s: s * 7 + 3 + i * 31, llarg: [0.25, 0.8], forat: 0.3, g: entra });
    }
    c.restore();
    eina(c, { h, L: 1.24, doblega: 0.05, drap: 1, s: 1 });
  },
};

// ---------- Les altres eines ----------
//
// Aquestes surten del dibuix fet com els herois (art/maquetes/fig_atacs.py): aquí es mou, s'estira, pica i es desfà, amb el mateix pinzell que la guadanya.

// nom: unitats del joc per cada una de la maqueta (les mateixes que a art/atacs.py)
export const PECES = { martell: 1.28, puny: 1.25, escut: 0.92, cometa: 1.15, ganivet: 1.13, glac: 1.1, fantasma: 1.05, orbe: 1.2, barril: 1.15, baldufa0: 1.1, baldufa1: 1.1, baldufa2: 1.1, baldufa3: 1.1, baldufa4: 1.1, oliba: 0.7, oliba_b: 0.7, oliba_c: 0.7 };
const FITXER = (nom) => (nom.startsWith('oliba') ? nom : `at_${nom}`);
const SP = {};
export async function carrega(arrel = '/art/sortida/fin/') {
  for (const [nom, u] of Object.entries(PECES)) {
    const im = new Image();
    im.src = `${arrel}${FITXER(nom)}.png`;
    await im.decode();
    const m = await (await fetch(`${arrel}${FITXER(nom)}.meta.json`)).json();
    SP[nom] = { im, q: u / m.k, ox: m.ox * u, oy: m.oy * u, w: (im.width * u) / m.k, h: (im.height * u) / m.k };
  }
}
// El dibuix sencer, penjat del seu punt
export function peca(c, nom, { x = 0, y = 0, gir = 0, sx = 1, sy = 1, a = 1 } = {}) {
  const s = SP[nom];
  c.save();
  c.translate(x, y);
  c.rotate(gir);
  c.scale(sx, sy);
  c.globalAlpha = a;
  c.drawImage(s.im, -s.ox, -s.oy, s.w, s.h);
  c.restore();
}
// El dibuix a tires, cada una desplaçada: per a tot el que oneja. eix 'y': tires de costat a costat, i f(y) diu quant es mou cada una; eix 'x': al revés
export function ona(c, nom, eix, f) {
  const s = SP[nom];
  const { width: W, height: H } = s.im;
  const m = 90; // marge, en píxels del dibuix, perquè res no surti del llenç
  const cv = document.createElement('canvas');
  cv.width = W + 2 * m;
  cv.height = H + 2 * m;
  const q = cv.getContext('2d');
  for (let i = 0; i < (eix === 'y' ? H : W); i++) {
    const d = f((i + 0.5) * s.q - (eix === 'y' ? s.oy : s.ox)) / s.q;
    if (eix === 'y') q.drawImage(s.im, 0, i, W, 1, m + d, m + i, W, 1);
    else q.drawImage(s.im, i, 0, 1, H, m + i, m + d, 1, H);
  }
  c.drawImage(cv, -s.ox - m * s.q, -s.oy - m * s.q, cv.width * s.q, cv.height * s.q);
}
// Es desfà: tires que es treuen de dins d'una caixa, totes en la direcció `an`, fins que no en queden més que pèls. e: de 0 a 1
export function rasca(c, { x, y, w, h, an, e, s = 1, gruix = 1 }) {
  if (e <= 0) return;
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.translate(x, y);
  c.rotate(an);
  const R = rng(s * 71 + 3);
  const n = Math.round(((w * h) / 20) * e ** 1.6);
  for (let i = 0; i < n; i++) {
    const py = (R() - 0.5) * h;
    const px = (R() - 0.5) * w * 1.1;
    const L = w * (0.10 + 0.42 * e * R());
    const b = (R() - 0.5) * 3;
    tret(c, [[px - L / 2, py], [px, py + b], [px + L / 2, py + b * 0.4]], gruix * (0.4 + 1.5 * e * R()), fulla, '#000', i, 0.45);
  }
  c.restore();
}
// Un núvol de pols, dibuixat: bombolles amb la vora de tinta. k: com de vell és, de 0 a 1
export function pols(c, x, y, r, s, k, to = ['#a9a49c', '#77736e']) {
  const R = rng(s * 37 + 11);
  const B = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n + R();
    B.push([x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.4, r * (0.42 + 0.3 * R()) * Math.max(0, 1 - k * (0.75 + 0.6 * R()))]);
  }
  for (const [col, m, dx, dy] of [[INK, 0.75, 0, 0], [to[1], 0, 0, 0], [to[0], -r * 0.13, -r * 0.08, -r * 0.12]]) {
    c.fillStyle = col;
    for (const [bx, by, br] of B) {
      if (br + m <= 0.2) continue;
      c.beginPath();
      c.arc(bx + dx, by + dy, br + m, 0, TAU);
      c.fill();
    }
  }
}
// Una resquilla de pedra, amb una cara clara
export function resquilla(c, x, y, m, gir, col = ['#a7a1ae', '#6a6574']) {
  c.save();
  c.translate(x, y);
  c.rotate(gir);
  const P = [[-1, -0.3], [-0.2, -0.9], [0.9, -0.4], [0.8, 0.5], [-0.3, 0.8]].map(([a, b]) => [a * m, b * m]);
  c.beginPath();
  P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.closePath();
  c.lineJoin = 'round';
  c.lineWidth = 1.5;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = col[1];
  c.fill();
  c.beginPath();
  c.moveTo(...P[0]);
  c.lineTo(...P[1]);
  c.lineTo(...P[2]);
  c.lineTo(0, 0);
  c.closePath();
  c.fillStyle = col[0];
  c.fill();
  c.restore();
}
// L'estrella del cop: punxes clares amb la vora de tinta
export function estrella(c, x, y, r0, r1, n, s, col = '#fffaf0', gruix = 2.2) {
  const R = rng(s * 91 + 5);
  const L = [];
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n + (R() - 0.5) * 0.5;
    const q = r1 * (0.6 + 0.4 * R());
    L.push([[x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.8], [x + Math.cos(a) * (r0 + q) * 0.5, y + Math.sin(a) * (r0 + q) * 0.4], [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8]]);
  }
  for (const [w, cc] of [[gruix, INK], [gruix * 0.55, col]]) L.forEach((P, i) => tret(c, P, w, (t) => 0.3 + (1 - t) ** 0.8 * 0.7, cc, i, 0.2));
}

// El martell: s'aixeca darrere de l'heroi, cau d'un arc i la cara pica a terra; rebota, salten resquilles i pols, i es desfà. an: on és el mànec
const RM = 50;
const M = [
  { an: -2.35 }, { an: -2.1 }, { an: -1.55, T: 0.75, kr: 0.05, est: 1.1 }, { an: -0.95, T: 1.35, kr: 0, est: 1.2 },
  { an: -0.38, T: 1.5, kr: 0.15, est: 0.86, cop: 1 }, { an: -0.54, T: 1.3, kr: 0.45, cop: 2 }, { an: -0.48, T: 1.05, kr: 0.7, cop: 3 }, { an: -0.40, T: 0.8, kr: 0.88, cop: 4 },
  { an: -0.40, cop: 5, e: 0.2 }, { an: -0.40, cop: 6, e: 0.42 }, { an: -0.40, cop: 7, e: 0.68 }, { an: -0.40, cop: 8, e: 0.95 },
];
const martell = {
  n: M.length, k: 4, U: 176, H: 176, y0: 96,
  fes(c, i) {
    const f = M[i];
    if (f.T) {
      // Surt de la cara de darrere del cap, que ja fa mig radian
      const arc = (r, d1 = 1) => { const P = []; for (let j = 0; j <= 40; j++) P.push(pol(r, f.an - 0.3 - (f.T * d1 * j) / 40)); return P; };
      const v = 1 - f.kr;
      const g = (t) => (1 - t) ** 0.75;
      if (v > 0.3) {
        tret(c, arc(RM + 1, 0.8), 10 * v, g, INK, 3, 0.3, 0.75);
        tret(c, arc(RM + 1, 0.72), 8.4 * v, g, '#9aa1ad', 4, 0.36, 0.9);
        tret(c, arc(RM + 5, 0.6), 3 * v, g, '#e8e6e2', 5, 0.4, 0.95);
      }
      pels(c, arc(RM), (t) => 14 * (1 - 0.3 * t), { n: Math.round(18 * (0.4 + v)), w: 0.8 * (0.4 + 0.6 * v), col: INK, s: 5, ini: 0.1 + 0.4 * f.kr, llarg: [0.3, 0.9], forat: 0.18 + 0.4 * f.kr, g: entra });
      pels(c, arc(RM), (t) => 13 * (1 - 0.3 * t), { n: Math.round(20 * (0.4 + v)), w: 0.62 * (0.4 + 0.6 * v), col: '#f1efea', s: 7, ini: 0.1 + 0.4 * f.kr, llarg: [0.3, 0.9], forat: 0.2 + 0.4 * f.kr, g: entra });
    }
    const [px, py] = [RM * Math.cos(-0.38) + 21 * Math.sin(0.38) + 3, RM * Math.sin(-0.38) + 21 * Math.cos(0.38)]; // on toca la cara
    if (f.cop === 1) estrella(c, px, py, 5, 31, 13, 2, '#fffaf0', 3);
    if (f.cop === 2) estrella(c, px, py, 17, 35, 11, 2, '#fffaf0', 1.9);
    // De costat al llarg de l'arc, el cap s'estira; en picar, s'esclafa
    peca(c, 'martell', { gir: f.an + Math.PI / 2, sx: f.est || 1, sy: f.est ? 1 / f.est ** 0.4 : 1 });
    if (f.e) rasca(c, { x: Math.cos(f.an) * 32, y: Math.sin(f.an) * 32, w: 86, h: 66, an: f.an + Math.PI / 2, e: f.e, s: 4, gruix: 1.5 });
    if (f.cop) {
      const k = (f.cop - 1) / 7;
      const R = rng(77);
      for (let j = 0; j < 7; j++) {
        const a = -Math.PI * (0.05 + 0.9 * R());
        const d = (10 + 30 * R()) * (1 - (1 - k) ** 2);
        const z = d * Math.sin(a) + 34 * k * k;
        const m = (1.4 + 1.7 * R()) * (1 - 0.75 * k);
        if (m > 0.5) resquilla(c, px + Math.cos(a) * d * 1.1, py + z, m, R() * 6 + k * 7);
      }
      for (const [dx, dy, r, s] of [[-19, 2, 8.5, 1], [17, 1, 9.5, 2], [2, 6, 8, 3], [-6, -4, 6, 4]]) {
        const q = 1 - (1 - k) ** 2;
        if (f.cop > 1) pols(c, px + dx * (0.55 + 0.85 * q), py + dy - 5 * q, r * (0.6 + 0.6 * q) * (1 - 0.45 * k), s, k);
      }
    }
  },
};

// El puny del gegant, clavat a terra: 0 i 1, mentre cau; del 2 en endavant, pica, s'enfonsa i s'esmicola
const PU = [{ y: -26, est: 1.16, v: 1 }, { y: -12, est: 1.24, v: 1 }, { y: 2, est: 0.8, cop: 1 }, { y: 1, est: 1.06, cop: 2 }, { y: 1, cop: 3 }, { y: 1, cop: 4 }, { y: 1, cop: 5, e: 0.18 }, { y: 2, cop: 6, e: 0.4 }, { y: 3, cop: 7, e: 0.66 }, { y: 4, cop: 8, e: 0.94 }];
const puny = {
  n: PU.length, k: 4, U: 136, H: 164, y0: 108,
  fes(c, i) {
    const f = PU[i];
    if (f.v) {
      const L = (x, y0, y1) => { const P = []; for (let j = 0; j <= 20; j++) P.push([x, y0 + ((y1 - y0) * j) / 20]); return P; };
      pels(c, L(0, f.y - 34, f.y - 74), () => 20, { n: 15, w: 0.8, col: INK, s: 3 + i, llarg: [0.3, 0.9], forat: 0.2, g: entra });
      pels(c, L(0, f.y - 34, f.y - 74), () => 19, { n: 15, w: 0.6, col: '#e8e6e2', s: 6 + i, llarg: [0.3, 0.9], forat: 0.25, g: entra });
    }
    if (f.cop === 1) estrella(c, 0, 0, 14, 48, 15, 5, '#fffaf0', 3.2);
    if (f.cop === 2) estrella(c, 0, 0, 28, 52, 13, 5, '#fffaf0', 2);
    peca(c, 'puny', { y: f.y, sy: f.est || 1, sx: f.est ? 1 / f.est ** 0.7 : 1 });
    if (f.e) rasca(c, { x: 0, y: -28, w: 70, h: 62, an: Math.PI / 2, e: f.e, s: 8, gruix: 1.5 });
    if (f.cop) {
      const k = (f.cop - 1) / 7;
      const R = rng(31);
      for (let j = 0; j < 10; j++) {
        const a = -Math.PI * R();
        const d = (16 + 40 * R()) * (1 - (1 - k) ** 2);
        const m = (1.6 + 2 * R()) * (1 - 0.75 * k);
        if (m > 0.5) resquilla(c, Math.cos(a) * d * 1.15, d * Math.sin(a) + 36 * k * k, m, R() * 6 + k * 7);
      }
      const q = 1 - (1 - k) ** 2;
      if (f.cop > 1) for (const [dx, dy, r, s] of [[-24, 1, 10, 1], [25, 0, 10.5, 2], [-9, 7, 9, 3], [11, 7, 9, 4]]) pols(c, dx * (0.7 + 0.75 * q), dy - 4 * q, r * (0.6 + 0.6 * q) * (1 - 0.4 * k), s, k);
    }
  },
};

// L'escut d'os: surt de cantell, es planta, rep el cop i se'n va a miques
const ES = [{ sx: 0.22, a: 1, v: 1 }, { sx: 0.72, v: 0.6 }, { sx: 1.1, sy: 1.06, cop: 1 }, { sx: 0.96, sy: 0.97, dx: -2, cop: 2 }, { dx: 1.2, cop: 3 }, { cop: 4 }, {}, { e: 0.2 }, { e: 0.44 }, { e: 0.7 }, { e: 0.95 }];
const escut = {
  n: ES.length, k: 4, U: 100, H: 100, y0: 52,
  fes(c, i) {
    const f = ES[i];
    if (f.v) {
      const P = []; for (let j = 0; j <= 30; j++) P.push([-8 - 20 * (j / 30), 17 * Math.sin((j / 30 - 0.5) * 1.2)]);
      pels(c, P, () => 15, { n: 14, w: 0.7, col: INK, s: 3 + i, llarg: [0.3, 0.8], forat: 0.25, g: entra, a: f.v });
      pels(c, P, () => 14, { n: 12, w: 0.5, col: '#efe9dc', s: 5 + i, llarg: [0.3, 0.8], forat: 0.25, g: entra, a: f.v });
    }
    peca(c, 'escut', { x: f.dx || 0, sx: f.sx || 1, sy: f.sy || 1 });
    if (f.cop) {
      if (f.cop < 4) estrella(c, 13, -3, 3 + 7 * (f.cop - 1), 15 + 5 * f.cop, 11, 4, '#fffaf0', 2.6 - 0.5 * f.cop);
      gotes(c, 13, -3, 0, 5, 8, 14 + 9 * f.cop, 10, '#fff3d6', 4, 1.1 - 0.15 * f.cop);
    }
    if (f.e) {
      rasca(c, { x: 0, y: -4, w: 44, h: 46, an: 0.5, e: f.e, s: 12, gruix: 1.2 });
      const R = rng(9);
      for (let j = 0; j < 8; j++) {
        const a = R() * TAU; const d = 15 + 17 * f.e * R();
        resquilla(c, Math.cos(a) * d, Math.sin(a) * d - 3, (1 + 1.5 * R()) * (1.1 - f.e), R() * 6 + f.e * 3, ['#f1e8d3', '#a08f7c']);
      }
    }
  },
};

// ---------- Els que volen: uns quants dibuixos que es repeteixen ----------

export const cicle = (nom, n, U, H, y0, fes, k = 4) => ({ n, k, U, H, y0, fes: (c, i) => fes(c, (i / n) * TAU, i, nom) });
// L'esperit: el cos se'n va cap enrere en una ona, i la cua és la que més es mou
const fantasma = cicle('fantasma', 6, 76, 60, 30, (c, f, i, nom) => {
  ona(c, nom, 'x', (x) => { const t = clamp((12 - x) / 42, 0, 1); return Math.sin(f + x * 0.16) * 4.2 * t ** 1.4 + Math.sin(f) * 0.8; });
  const P = (y, s) => { const L = []; for (let j = 0; j <= 18; j++) { const x = -18 - 17 * (j / 18); L.push([x, y + Math.sin(f + x * 0.16) * 4.6]); } return L; };
  pels(c, P(3), () => 7, { n: 7, w: 0.42, col: '#dff6f6', s: 3 + i, llarg: [0.2, 0.7], forat: 0.3, g: entra, a: 0.9 });
});
// La cometa: la flama que deixa oneja, cada cop més com més lluny de la pedra
const cometa = cicle('cometa', 5, 58, 74, 52, (c, f, i, nom) => {
  ona(c, nom, 'y', (y) => { const t = clamp((-6 - y) / 34, 0, 1); return (Math.sin(f + y * 0.24) * 2.9 + Math.sin(f * 2 + y * 0.5) * 1.1) * t; });
  const P = []; for (let j = 0; j <= 18; j++) { const t = j / 18; P.push([-5 - 9 * t + Math.sin(f - t * 7) * 2.6 * t, -20 - 28 * t]); }
  pels(c, P, (t) => 8 * (1 - 0.5 * t), { n: 8, w: 0.55, col: '#e9fbff', s: 2 + i, llarg: [0.2, 0.6], forat: 0.25, g: entra });
  pels(c, P, (t) => 10 * (1 - 0.4 * t), { n: 5, w: 0.5, col: INK, s: 12 + i, llarg: [0.2, 0.5], forat: 0.3, g: entra });
});
// El ganivet i el caramell de glaç: la lluor corre per la fulla i l'aire es talla en pèls
const vola = (nom, llarg, alt, col, U) => cicle(nom, 3, U, 24, 12, (c, f, i) => {
  const P = []; for (let j = 0; j <= 20; j++) P.push([-llarg * 0.25 - (U / 2 - 1 - llarg * 0.25) * (j / 20), Math.sin(j * 0.5 + f) * 0.4]);
  pels(c, P, () => alt, { n: 7, w: 0.5, col: INK, s: 4 + i * 5, llarg: [0.3, 0.9], forat: 0.25, g: entra });
  pels(c, P, () => alt, { n: 9, w: 0.42, col, s: 9 + i * 5, llarg: [0.3, 0.9], forat: 0.25, g: entra });
  peca(c, nom, { gir: (i - 1) * 0.05 });
  const x = -llarg * 0.05 + i * llarg * 0.17;
  tret(c, [[x - 1.6, -2.2], [x, 0], [x + 1.2, 2]], 0.8, fulla, '#ffffff', i, 0.2, 0.95);
}, 4);
const ganivet = vola('ganivet', 40, 3.6, '#f3eef0', 62);
const glac = vola('glac', 36, 5, '#e6f8ff', 58);

// Una flama en punxes, com les dels altres dibuixos: tres de l'una dins de l'altra. (x, y): el peu; h: el que fa d'alt
const LLENG = [[-0.52, 0.42, 0], [-0.27, 0.74, 1.9], [0.02, 1, 3.6], [0.3, 0.7, 5.1], [0.52, 0.38, 0.9]];
export function flama(c, x, y, h, f, cols, vora = 0.8) {
  const forma = (m, mes) => {
    const P = LLENG.map(([dx, q, d]) => [x + (dx * m + Math.sin(f + d) * 0.07) * h * 0.86, y - h * m * q * (0.86 + 0.16 * Math.sin(f + d * 1.7)) - mes]);
    c.beginPath();
    c.moveTo(x, y + h * 0.1 * m + mes);
    c.quadraticCurveTo(x - h * 0.42 * m - mes, y + h * 0.06 * m + mes, x - h * 0.5 * m - mes, y - h * 0.2 * m);
    P.forEach((p, i) => {
      c.lineTo(p[0] + Math.sign(LLENG[i][0]) * mes * 0.8, p[1]);
      if (i < P.length - 1) c.lineTo((p[0] + P[i + 1][0]) / 2, y - h * m * Math.min(LLENG[i][1], LLENG[i + 1][1]) * 0.62);
    });
    c.lineTo(x + h * 0.5 * m + mes, y - h * 0.2 * m);
    c.quadraticCurveTo(x + h * 0.42 * m + mes, y + h * 0.06 * m + mes, x, y + h * 0.1 * m + mes);
    c.closePath();
  };
  c.lineJoin = 'round';
  if (vora) {
    forma(1, 0);
    c.strokeStyle = INK;
    c.lineWidth = vora * 2;
    c.stroke();
  }
  [1, 0.7, 0.4].forEach((m, i) => {
    forma(m, 0);
    c.fillStyle = cols[i];
    c.fill();
  });
}
// L'orbe: les urpes giren (en tenen tres d'iguals: en un terç de volta ja s'hi torna) i, a dins, el foc crema de debò
const orbe = cicle('orbe', 6, 40, 40, 20, (c, f, i, nom) => {
  c.save();
  c.rotate((i / 6) * (TAU / 3));
  peca(c, nom);
  c.restore();
  const r = 9.4;
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fillStyle = INK;
  c.fill();
  c.beginPath();
  c.arc(0, 0, r - 1.1, 0, TAU);
  c.clip();
  const g = c.createRadialGradient(-2, 2, 1, 0, 0, r);
  g.addColorStop(0, '#2fb9e4');
  g.addColorStop(0.65, '#1377ad');
  g.addColorStop(1, '#0c4470');
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  flama(c, 0, 5.6, 13.5, f, ['#4fd2f2', '#b4f4ff', '#ffffff'], 0);
  c.restore();
  tret(c, [[-6, -3.6], [-4.4, -6], [-1.9, -7.1]], 0.95, fulla, '#ffffff', 1, 0.1, 0.95);
});
// El barril: 0 a 3, la metxa crema; 4 a 6, a punt d'esclatar: el foc ja surt per les juntes
const barril = {
  n: 7, k: 4, U: 60, H: 74, y0: 58,
  fes(c, i) {
    const pit = i > 3 ? i - 3 : 0;
    const f = (i / 4) * TAU;
    peca(c, 'barril', pit ? { sx: 1 + 0.045 * pit, sy: 1 - 0.02 * pit } : {});
    // La flama del dibuix s'esborra, i se'n pinta una que crema
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.ellipse(BA[0] + 0.3, BA[1] - 3.6, 6, 5.6, 0, 0, TAU);
    c.fill();
    c.restore();
    flama(c, BA[0], BA[1] - 0.6, 7 + pit * 2.2, f, ['#e8551f', '#ffb02e', '#fff3c4'], 0.7);
    gotes(c, BA[0], BA[1] - 5, -1.4 + Math.sin(f) * 0.6, 2.6, 4, 9 + pit * 3, 3 + pit * 3, '#ffd56b', 3 + i, 0.8);
    if (!pit) return;
    // Les juntes i els ulls de la calavera s'encenen
    for (const [x, b] of [[-8.3, -0.3], [-4.6, 0.3]]) {
      const P = corba([[x, -21.5], [x + b, -16], [x - b, -10], [x + b * 0.5, -5.5]], 6);
      tret(c, P, 0.35 + 0.38 * pit, fulla, '#ff7a1f', pit + x, 0.4);
      tret(c, P, 0.15 + 0.2 * pit, fulla, '#ffe9a0', pit + x, 0.4);
    }
    for (const x of [2.3, 7.2]) for (const [r, col] of [[1.1 + 0.2 * pit, '#ff7a1f'], [0.45 + 0.17 * pit, '#fff0b8']]) {
      c.beginPath();
      c.arc(x, -10.7, r, 0, TAU);
      c.fillStyle = col;
      c.fill();
    }
  },
};
const BA = [7.4, -29.6]; // la punta de la metxa

// La baldufa roda de debò: cinc maquetes, cada una una mica més girada que l'anterior; després de l'última torna a començar
const baldufa = { n: 5, k: 6, U: 60, H: 60, y0: 44, fes: (c, i) => peca(c, `baldufa${i}`) };
// L'òliba bat les ales: amunt, planes i avall
const oliba = { n: 3, k: 7, U: 60, H: 64, y0: 44, fes: (c, i) => peca(c, ['oliba_c', 'oliba', 'oliba_b'][i]) };

export const ANIMES = { guadanya, giratoria, martell, puny, escut, fantasma, cometa, ganivet, glac, orbe, barril, baldufa, oliba };
