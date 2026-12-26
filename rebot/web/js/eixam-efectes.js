// eixam-efectes.js — L'Eixam: com es veuen les marques, les reaccions, els seus noms i la cadena (les regles, a eixam-reaccions.js).
//
// Tot es fa amb pinzellades (pinzell.js). Cada mena té un color i una marca que no canvien mai: el mateix color a la targeta, a sobre de
// l'enemic, a les xifres i als efectes. Una reacció barreja sempre els dos colors de les seves menes i té una forma que no té cap altra.
// El que surt a cada enemic i a cada instant (les marques, els noms) es pinta un cop en un full i després només s'enganxa.
import { INK, PAL, withAlpha } from './art.js';
import { halo, noise1 } from './ink.js';
import { icon } from './icons.js';
import { T, tr } from './i18n.js';
import { ACC } from './acces.js';
import { FOES, MENES, MARCA, REACCIONS } from './eixam-dades.js';
import { lluir, retol, flama } from './eixam-dibuix.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - k) ** 3; // de pressa al començament i a poc a poc al final
const cauen = (k) => Math.min(1, (1 - k) * 2.2); // sencer fins a la meitat i després s'esborra
const dos = (id) => REACCIONS[id].de.map((m) => MENES[m]);
const polar = (x, y, r, a, q = 1) => [x + Math.cos(a) * r, y + Math.sin(a) * r * q];

const fulls = new Map();
export const buida = () => fulls.clear(); // quan canvia la mida de la pantalla

// ---------- Peces ----------

// Una taca amb lòbuls i gotes soltes
function taca(ctx, x, y, r, llavor, color, a, { n = 11, gotes = 6, tinta = 0.7, q = 0.8, clar = null } = {}) {
  if (a <= 0.01 || r < 0.5) return;
  const P = [];
  for (let i = 0; i < n * 2; i++) {
    const m = i % 2 ? 0.52 + 0.14 * noise1(i * 1.7 + llavor, 3) : 0.86 + 0.26 * noise1(i * 2.3 + llavor, 7);
    P.push(polar(x, y, r * m, llavor + (i * Math.PI) / n, q));
  }
  const cami = () => {
    ctx.beginPath();
    for (let i = 0; i < P.length; i++) {
      const b = P[(i + 1) % P.length];
      const m = [(P[i][0] + b[0]) / 2, (P[i][1] + b[1]) / 2];
      if (i) ctx.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]);
      else ctx.moveTo(m[0], m[1]);
    }
    ctx.quadraticCurveTo(P[0][0], P[0][1], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
    for (let i = 0; i < gotes; i++) {
      const [gx, gy] = polar(x, y, r * (1.05 + 0.4 * Math.abs(noise1(i * 3.1 + llavor, 5))), llavor * 1.3 + i * 2.4, q);
      const gr = r * (0.05 + 0.05 * Math.abs(noise1(i + llavor, 9)));
      ctx.moveTo(gx + gr, gy);
      ctx.arc(gx, gy, gr, 0, TAU);
    }
  };
  if (tinta) {
    cami();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = withAlpha(INK, tinta * a);
    ctx.stroke();
  }
  cami();
  ctx.fillStyle = withAlpha(color, a);
  ctx.fill();
  if (clar) {
    ctx.beginPath();
    ctx.ellipse(x - r * 0.18, y - r * 0.2 * q, r * 0.36, r * 0.2 * q, -0.4, 0, TAU);
    ctx.fillStyle = withAlpha(clar, a * 0.8);
    ctx.fill();
  }
}

// Una estrella de puntes desiguals: l'esclat d'un còmic
export function estrella(ctx, x, y, r, n, llavor, color, a, { dins = 0.46, tinta = 0.85, gir = 0, vora = 1.1 } = {}) {
  if (a <= 0.01 || r < 0.5) return;
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const m = i % 2 ? dins : 0.8 + 0.36 * noise1(i * 1.9 + llavor, 11);
    const [px, py] = polar(x, y, r * m, gir + (i * Math.PI) / n);
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
  if (tinta) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = vora * 2;
    ctx.strokeStyle = withAlpha(INK, tinta * a);
    ctx.stroke();
  }
  ctx.fillStyle = withAlpha(color, a);
  ctx.fill();
}

// Un estel de glaç, el de la Pluja d'estels
export function estelGlac(E, x, y, r, llavor) {
  const { ctx } = E.v;
  brilla(ctx, x, y, r * 2, '#8fdcff', 0.6);
  for (const [k, color, tinta] of [[1, '#8fd8ff', 0.95], [0.58, '#ffffff', 0]]) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const [px, py] = polar(x, y, r * k * (i % 2 ? 0.46 : 1), llavor + (i * Math.PI) / 5);
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    if (tinta) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = withAlpha(INK, tinta);
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.fill();
  }
}

// Una bafarada de fum o de vapor: uns quants cercles amb la vora de tinta i la llum a dalt
export function bafarada(ctx, x, y, r, a, clar = '#e9edf2', fosc = '#8d97a6') {
  if (a <= 0.02 || r < 0.6) return;
  const k = `baf|${clar}|${fosc}`;
  let cv = fulls.get(k);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = cv.height = 96;
    const c = cv.getContext('2d');
    const L = [[48, 52, 27], [28, 56, 17], [69, 56, 18], [38, 36, 18], [60, 37, 17]];
    for (const [d, col] of [[3.4, 'rgba(18,17,22,0.8)'], [0, fosc]]) {
      c.fillStyle = col;
      for (const [cx, cy, cr] of L) c.beginPath(), c.arc(cx, cy, cr + d, 0, TAU), c.fill();
    }
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = clar;
    for (const [cx, cy, cr] of L) c.beginPath(), c.arc(cx - 3, cy - 6, cr * 0.84, 0, TAU), c.fill();
    fulls.set(k, cv);
  }
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(cv, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

// Una llengua de foc feta a pinzell
function llengua(ctx, x, y, h, llavor, fora, dins, a = 1) {
  const l = noise1(llavor, 3) * h * 0.22;
  const P = [[x, y], [x + l * 0.2, y - h * 0.3], [x + l * 0.7, y - h * 0.62], [x + l * 1.5, y - h]];
  PZ.pinta(ctx, P, h * 0.3, (t) => Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.8 * (1 - t * 0.25), fora, a, llavor, { tinta: 0.85, clar: null, vora: 0.8, tremola: 0.12 });
  PZ.tras(ctx, P.map(([px, py]) => [px, y + (py - y) * 0.62 - h * 0.03]), h * 0.15, (t) => Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.8, llavor + 4, 0.1);
  ctx.fillStyle = withAlpha(dins, a);
  ctx.fill();
}

const zig = (ctx, x0, y0, x1, y1, w, color, a, llavor, t = 0) => PZ.llamp(ctx, x0, y0, x1, y1, w, color, a, llavor, t, { clar: '#ffffff', tinta: 0.6 });

function brilla(ctx, x, y, r, color, a) {
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y, r, color, a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- Marques ----------

// El que porta a sobre qui està marcat. L'enemic té els peus a (0, 0) i fa uns 24 d'alt. q: 0…1, on és l'animació (torna a començar)
const FA = { w: 32, h: 40, peu: 34, n: 8 };
const MARQUES = {
  foc(c, q) {
    const v = Math.floor(q * 8);
    for (const [x, y, h, s] of [[-6.4, -10, 8.5, 1], [6.6, -11, 9, 5], [0.4, -21, 11.5, 9]]) llengua(c, x, y, h * (1 + 0.16 * Math.sin(q * TAU + s)), s + v * 1.7, '#ff7a26', '#ffd56a', 0.96);
  },
  glac(c, q) {
    for (const [x, y, an, l, w, s] of [[-7, 0, -2.25, 9, 2.9, 1], [7.4, 0.4, -0.86, 9.5, 3, 2], [-2.6, 1.6, -1.8, 6, 2.2, 3], [3.4, 1.8, -1.25, 5.4, 2.1, 4], [-5.2, -20, -2.3, 5.4, 1.9, 5], [5.4, -20, -0.8, 5.6, 1.9, 6]]) PZ.punxa(c, x, y, an, l, w, '#8fd8ff', 1, s);
    const [bx, by] = [[-9, -13], [8.6, -24], [9.4, -9], [-7, -25]][Math.floor(q * 4)];
    const b = Math.sin((q * 4 % 1) * Math.PI);
    PZ.pinta(c, [[bx - 3 * b, by], [bx + 3 * b, by]], 0.6, PZ.FULLA, '#ffffff', b, 1, { tinta: 0, clar: null });
    PZ.pinta(c, [[bx, by - 3.6 * b], [bx, by + 3.6 * b]], 0.6, PZ.FULLA, '#ffffff', b, 2, { tinta: 0, clar: null });
  },
  llamp(c, q) {
    const v = Math.floor(q * 8);
    zig(c, -10, -23, -7.4, -8, 1.15, '#a884ff', 1, 3, v);
    zig(c, 9.4, -20, 7.6, -5, 1.15, '#a884ff', 1, 8, v + 3);
    zig(c, -5, -27, 5.6, -27.5, 0.95, '#c3a8ff', 0.95, 14, v + 6);
  },
  veri(c, q) {
    c.lineWidth = 0.9;
    for (const [x, y0, r, f] of [[-6.6, -15, 2.3, 0], [6.2, -17, 2, 0.36], [-0.6, -23, 2.6, 0.66], [3.6, -24, 1.5, 0.15]]) {
      const t = (q + f) % 1;
      const m = r * (0.5 + 0.5 * Math.min(1, t * 3)) * (t > 0.88 ? 1.2 : 1);
      const a = t > 0.88 ? 0.4 : 1;
      c.beginPath();
      c.arc(x + Math.sin(t * 6 + x) * 0.8, y0 - t * 8, m, 0, TAU);
      c.fillStyle = `rgba(150,214,64,${0.92 * a})`;
      c.fill();
      c.strokeStyle = withAlpha(INK, 0.85 * a);
      c.stroke();
      c.beginPath();
      c.arc(x + Math.sin(t * 6 + x) * 0.8 - m * 0.32, y0 - t * 8 - m * 0.32, m * 0.3, 0, TAU);
      c.fillStyle = `rgba(240,255,214,${a})`;
      c.fill();
    }
    // Un regalim que cau pel costat
    for (const [x, l] of [[-7.6, 6], [7.4, 4.4]]) PZ.pinta(c, [[x, -12], [x + 0.3, -9], [x, -12 + l + 2 * Math.sin(q * TAU)]], 1.3, (t) => 0.45 + 0.55 * t * t, '#8fd03a', 1, x, { clar: null, tinta: 0.85, vora: 0.7 });
  },
  tall(c, q) {
    for (const [x0, y0, x1, y1, s] of [[-8, -20.5, 5.6, -11.5, 1], [-5.2, -13.6, 8.4, -5.4, 4]]) PZ.pinta(c, [[x0, y0], [(x0 + x1) / 2 + 0.8, (y0 + y1) / 2 - 1.1], [x1, y1]], 1.5, PZ.FULLA, '#ff4458', 1, s, { clar: '#ffe0e0', tinta: 0.9, vora: 0.8 });
    for (const [x, y, f] of [[6, -10, 0], [8.8, -4, 0.45], [1.4, -9, 0.7]]) {
      const t = (q + f) % 1;
      c.beginPath();
      c.ellipse(x, y + t * t * 9, 0.95, 1.5, 0, 0, TAU);
      c.fillStyle = `rgba(214,34,58,${1 - t})`;
      c.fill();
    }
  },
  cop(c, q) {
    // Les ratlles d'un cop, com en un còmic, i una estrella petita on ha tocat
    const b = 1 + 0.16 * Math.sin(q * TAU);
    for (const [an, r0, l] of [[-2.35, 13, 6.5], [-1.95, 14.5, 7.5], [-1.5, 15, 8], [-1.05, 14, 6.6]]) {
      const [x0, y0] = polar(0, -13, r0, an);
      const [x1, y1] = polar(0, -13, r0 + l * b, an);
      PZ.pinta(c, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]], 1.35, PZ.FULLA, '#ffe3a6', 1, an * 5, { clar: null, tinta: 0.95, vora: 0.85 });
    }
    estrella(c, 7.2, -14, 4.6 * b, 6, 3, '#fff3d6', 1, { gir: q * 0.6, vora: 0.75 });
  },
  esperit(c, q) {
    // Un follet que hi dona voltes: quan passa pel darrere es veu més petit
    for (const f of [0, 0.5]) {
      const a = (q + f) * TAU;
      const P = [];
      for (let i = 0; i <= 6; i++) P.push([Math.cos(a - i * 0.2) * 10.5, -14 + Math.sin(a - i * 0.2) * 4.6 - 3 * f]);
      const w = 1.5 + 0.7 * Math.sin(a);
      PZ.pinta(c, P, w, PZ.PUNTA, '#3fe0c8', 0.95, f * 7, { clar: '#e4fffa', tinta: 0.7, vora: 0.8 });
    }
  },
  maleit(c, q) {
    // Una corona d'espines que gira a sobre del cap
    for (let i = 0; i < 7; i++) {
      const a = (i / 7 + q / 7) * TAU;
      const [x, y] = polar(0, -31, 8.4, a, 0.36);
      PZ.punxa(c, x, y, -Math.PI / 2 + Math.cos(a) * 0.5, 4.6, 1.5, i % 2 ? '#7be36a' : '#4fe6cf', 0.72 + 0.28 * Math.sin(a), i);
    }
  },
};

function full(E, m) {
  let cv = fulls.get(m);
  if (cv) return cv;
  const k = Math.round(E.S * 1.3 * 2) / 2;
  const w = Math.ceil(FA.w * k);
  cv = document.createElement('canvas');
  cv.width = w * FA.n;
  cv.height = Math.ceil(FA.h * k);
  const c = cv.getContext('2d');
  for (let i = 0; i < FA.n; i++) {
    c.save();
    c.beginPath();
    c.rect(w * i, 0, w, cv.height);
    c.clip();
    c.setTransform(k, 0, 0, k, w * i + (FA.w / 2) * k, FA.peu * k);
    MARQUES[m](c, i / FA.n);
    c.restore();
  }
  fulls.set(m, cv);
  return cv;
}
// Un rotllo de color als peus, també pintat un sol cop
function rotllo(E, m) {
  const clau = `peu|${m}`;
  let cv = fulls.get(clau);
  if (cv) return cv;
  const k = Math.round(E.S * 1.3 * 2) / 2;
  cv = document.createElement('canvas');
  cv.width = Math.ceil(30 * k);
  cv.height = Math.ceil(16 * k);
  const c = cv.getContext('2d');
  c.setTransform(k, 0, 0, k, 15 * k, 8 * k);
  const { color, clar } = MENES[m];
  const g = c.createRadialGradient(0, 0, 2, 0, 0, 12);
  g.addColorStop(0, withAlpha(color, 0.5));
  g.addColorStop(1, withAlpha(color, 0));
  c.save();
  c.scale(1, 0.5);
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 12, 0, TAU);
  c.fill();
  c.restore();
  PZ.arc(c, 0, 0, 10.6, 5, 0.35, 2.9, 1.15, PZ.FULLA, color, 1, 3, { clar, tinta: 0.6, vora: 0.6 });
  PZ.arc(c, 0, 0, 10.6, 5, 3.4, 5.9, 0.9, PZ.FULLA, color, 0.9, 8, { clar, tinta: 0.6, vora: 0.6 });
  fulls.set(clau, cv);
  return cv;
}

const marcat = (s, e) => e.mena && e.menaT > s.t;
const gran = (e) => clamp(e.r / 6, 0.8, 3.1);
// Quant de sencera es veu la marca: creix en posar-se i s'esborra al final
const forca = (s, e) => Math.min(1, (e.menaT - s.t) * 1.6);

// A terra, abans que ningú
export function peus(E, dins) {
  const { ctx } = E.v;
  const { s } = E;
  for (const e of s.foes) {
    if (e.dead || !marcat(s, e) || !dins(e)) continue;
    const k = gran(e);
    ctx.globalAlpha = (0.9 - 0.3 * E.multitud) * forca(s, e);
    ctx.drawImage(rotllo(E, e.mena), e.x - 15 * k, e.y - 8 * k, 30 * k, 16 * k);
  }
  ctx.globalAlpha = 1;
}
// A sobre de cada enemic, tot just després d'haver-lo dibuixat
export function marca(E, e) {
  const { ctx } = E.v;
  const { s } = E;
  const cal = marcat(s, e);
  const mal = e.mal > s.t;
  if (!cal) E.marques.delete(e.id);
  if (!cal && !mal) return;
  const y = e.y - (FOES[e.type].fly ? 9 : 0) - (e.air || 0) * 8;
  const t = ACC.calm ? 0 : E.time * 0.95 + e.id * 0.37;
  const i = Math.floor((t % 1) * FA.n);
  const posa = (m, k, a) => {
    const cv = full(E, m);
    const w = cv.width / FA.n;
    ctx.globalAlpha = a;
    ctx.drawImage(cv, w * i, 0, w, cv.height, e.x - (FA.w / 2) * k, y - FA.peu * k, FA.w * k, FA.h * k);
    ctx.globalAlpha = 1;
  };
  if (cal) {
    const nou = clamp((MARCA - (e.menaT - s.t)) / 0.16, 0, 1);
    // En una multitud, la marca es veu quan es posa; després només en queda el rotllo dels peus
    let q = E.marques.get(e.id);
    if (!q || q[0] !== e.mena) {
      if (E.marques.size > 600) E.marques.clear();
      E.marques.set(e.id, (q = [e.mena, E.time]));
    }
    const a = forca(s, e) * (e.boss ? 1 : 1 - E.multitud * clamp((E.time - q[1] - 0.3) / 0.4, 0, 1));
    if (a > 0.04) posa(e.mena, gran(e) * (1.35 - 0.35 * nou), a);
  }
  if (mal) posa('maleit', gran(e), Math.min(1, (e.mal - s.t) * 2));
}

// ---------- Reaccions ----------

// Quant dura el dibuix de cada una, en segons
export const DURA = { vapor: 1, sobrecarrega: 0.6, deflagracio: 0.62, roent: 0.5, bola: 0.3, follet: 0.4, calamarsa: 0.5, gebre: 0.4, sangfreda: 0.95, trencadissa: 0.46, torb: 0.7, contagi: 0.45, llamproig: 0.55, retruny: 0.62, santelm: 0.4, gangrena: 0.65, pustula: 0.8, malefici: 0.7, fractura: 0.6, setdesang: 0.55, resso: 0.42 };

// Els dos anells de tota reacció, un de cada color
const anells = (ctx, o, r, k, A, B, w = 2.6) => {
  PZ.anell(ctx, o.x, o.y - 4, r * (0.35 + 0.65 * surt(k)), k, A.color, w, o.s, false);
  PZ.anell(ctx, o.x, o.y - 4, r * (0.2 + 0.52 * surt(k)), k, B.color, w * 0.8, o.s + 9, false);
};

// El que queda a terra, sota de tothom
const TERRA = {
  sobrecarrega(E, o, k) {
    const { ctx } = E.v;
    ctx.fillStyle = `rgba(10,6,6,${0.5 * (1 - k)})`;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.r * 0.8, o.r * 0.6, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 6; i++) PZ.esquerda(ctx, o.x, o.y, o.s + (i * TAU) / 6, o.r * 0.95 * surt(Math.min(1, k * 3)), 1.7, cauen(k), o.s + i);
  },
  sangfreda(E, o, k) {
    const { ctx } = E.v;
    const a = cauen(k);
    const r = o.r * surt(Math.min(1, k * 3));
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, r, r * 0.78, 0, 0, TAU);
    ctx.fillStyle = `rgba(150,214,246,${0.34 * a})`;
    ctx.fill();
    PZ.anell(ctx, o.x, o.y, r, k * 0.6, '#c9efff', 2.2, o.s);
    for (let i = 0; i < 12; i++) {
      const an = o.s + (i * TAU) / 12;
      const [x, y] = polar(o.x, o.y, r * 0.92, an, 0.78);
      PZ.punxa(ctx, x, y, an, 7 + 3 * noise1(i + o.s, 5), 2.2, i % 3 ? '#9fdcff' : '#ff8d9a', a, i);
    }
  },
  retruny(E, o, k) {
    const { ctx } = E.v;
    for (let i = 0; i < 8; i++) PZ.esquerda(ctx, ...polar(o.x, o.y, 6, o.s + (i * TAU) / 8), o.s + (i * TAU) / 8, o.r * 0.85 * surt(Math.min(1, k * 2.6)), 2, cauen(k), o.s + i * 3);
  },
  pustula(E, o, k) {
    taca(E.v.ctx, o.x, o.y, o.r * (0.3 + 0.62 * surt(Math.min(1, k * 2.4))), o.s, '#6fae2c', 0.85 * cauen(k), { n: 10, gotes: 9, clar: '#c6ee7a' });
  },
  gangrena(E, o, k) {
    taca(E.v.ctx, o.x, o.y, o.r * (0.35 + 0.6 * surt(Math.min(1, k * 2.4))), o.s, '#4c2a3a', 0.8 * cauen(k), { n: 9, gotes: 7, clar: '#8fbf3a' });
  },
  fractura(E, o, k) {
    const { ctx } = E.v;
    for (let i = 0; i < 5; i++) PZ.esquerda(ctx, o.x, o.y, o.an + (i - 2) * 0.5, (34 - Math.abs(i - 2) * 6) * surt(Math.min(1, k * 3)), 2.3 - Math.abs(i - 2) * 0.4, cauen(k), o.s + i * 5);
  },
};

const SOBRE = {
  vapor(E, o, k, A, B) {
    const { ctx } = E.v;
    if (k < 0.4) anells(ctx, o, o.r, k * 2.4, A, B);
    for (let i = 0; i < 11; i++) {
      const an = o.s + i * 2.4;
      const d = o.r * (0.16 + 0.68 * ((i * 0.37) % 1)) * surt(Math.min(1, k * 1.7));
      const [x, y] = polar(o.x, o.y - 6, d, an, 0.8);
      bafarada(ctx, x, y - 16 * k * (0.5 + ((i * 0.61) % 1)), o.r * (0.2 + 0.13 * ((i * 0.53) % 1)) * (0.45 + 0.75 * surt(k)), 0.92 * Math.min(1, (1 - k) * 1.9), i % 3 ? '#eef2f6' : '#ffe6cc', i % 3 ? '#93a5b8' : '#c98f66');
    }
  },
  sobrecarrega(E, o, k, A, B) {
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 2.4));
    const a = Math.min(1, (1 - k) * 2);
    estrella(ctx, o.x, o.y - 5, o.r * (0.4 + 0.72 * q), 12, o.s, A.color, a, { gir: o.s, dins: 0.5 });
    estrella(ctx, o.x, o.y - 5, o.r * (0.28 + 0.46 * q), 10, o.s + 5, '#ffe08a', a, { gir: o.s + 0.3, tinta: 0, dins: 0.55 });
    if (k < 0.42) estrella(ctx, o.x, o.y - 5, o.r * 0.44 * (1 - k * 1.6), 9, o.s + 9, '#ffffff', 1, { gir: o.s, tinta: 0, dins: 0.6 });
    for (let i = 0; i < 6; i++) {
      const an = o.s + (i * TAU) / 6 + 0.3;
      zig(ctx, ...polar(o.x, o.y - 5, o.r * 0.42 * q, an), ...polar(o.x, o.y - 5, o.r * 1.12 * q, an + 0.16), 1.7, B.color, a, i * 5 + o.s, Math.floor(k * 5));
    }
    PZ.anell(ctx, o.x, o.y - 4, o.r * (0.5 + 0.7 * surt(k)), k, '#fff0cc', 3.2, o.s, true);
  },
  deflagracio(E, o, k, A, B) {
    const { ctx } = E.v;
    const r = o.r * (0.15 + 0.85 * surt(k));
    PZ.anell(ctx, o.x, o.y - 2, r * 0.78, k, B.color, 4, o.s + 4);
    PZ.anell(ctx, o.x, o.y - 2, r, k, A.color, 3.2, o.s, true);
    for (let i = 0; i < 16; i++) {
      const an = o.s + (i * TAU) / 16;
      const [x, y] = polar(o.x, o.y + 3, r * (i % 2 ? 1 : 0.74), an, 0.8);
      llengua(ctx, x, y, (13 - 6 * k) * (i % 2 ? 1 : 0.8), i + o.s + Math.floor(k * 7), i % 2 ? '#ff7a26' : '#9ad43a', i % 2 ? '#ffd56a' : '#f0ffb0', cauen(k));
    }
  },
  roent(E, o, k, A, B) {
    const { ctx } = E.v;
    const L = o.r * 1.5;
    [[-0.72, 0], [0.72 + Math.PI, 0.14]].forEach(([an, tard], i) => {
      const q = clamp((k - tard) / 0.3, 0, 1);
      if (q <= 0) return;
      const P = [];
      for (let j = 0; j <= 8; j++) {
        const t = -1 + 2 * (j / 8) * surt(q);
        P.push([o.x + Math.cos(an) * L * t + Math.sin(an) * 5 * (1 - t * t), o.y - 7 + Math.sin(an) * L * 0.86 * t - Math.cos(an) * 5 * (1 - t * t)]);
      }
      const a = clamp((1 - k) * 2.4, 0, 1);
      PZ.pinta(ctx, P, 6.6 * (1 - 0.5 * k), PZ.FULLA, i ? B.color : A.color, a, o.s + i * 3, { clar: '#fff1c0', tinta: 0.85, vora: 1.4 });
    });
    brilla(ctx, o.x, o.y - 7, o.r * 0.95, '#ff7a3a', 0.7 * (1 - k));
  },
  bola(E, o, k, A, B) {
    const { ctx } = E.v;
    anells(ctx, o, 24, k, A, B);
    estrella(ctx, o.x, o.y - 5, 13 * (1 - k), 8, o.s, B.clar, 1 - k, { gir: o.s });
  },
  follet(E, o, k, A, B) {
    anells(E.v.ctx, o, 26, k, B, A);
  },
  calamarsa(E, o, k, A, B) {
    const { ctx } = E.v;
    anells(ctx, o, 26, k, A, B);
    for (let i = 0; i < 3; i++) {
      const an = o.s + (i * TAU) / 3;
      zig(ctx, o.x, o.y - 6, ...polar(o.x, o.y - 6, 22 * surt(k), an), 1.4, B.color, 1 - k, i * 7 + o.s, Math.floor(k * 4));
    }
  },
  gebre(E, o, k, A, B) {
    anells(E.v.ctx, o, o.r * 1.1, k, B, A);
  },
  sangfreda(E, o, k) {
    if (k > 0.35) return;
    const { ctx } = E.v;
    const q = k / 0.35;
    PZ.anell(ctx, o.x, o.y - 5, o.r * surt(q), q, '#ff5468', 3, o.s + 3);
    brilla(ctx, o.x, o.y - 6, o.r * 1.1, '#9fdcff', 0.65 * (1 - q));
  },
  trencadissa(E, o, k, A, B) {
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 2.4));
    const a = Math.min(1, (1 - k) * 2);
    for (let i = 0; i < 12; i++) {
      const an = o.s + (i * TAU) / 12;
      PZ.punxa(ctx, ...polar(o.x, o.y - 6, o.r * 0.3 * q, an), an, o.r * (0.75 + 0.55 * (i % 2)) * q, 3, i % 2 ? '#8fd8ff' : '#e6f8ff', a, i);
    }
    estrella(ctx, o.x, o.y - 6, o.r * 0.7 * (1 - k * 0.6), 9, o.s, B.clar, a, { gir: o.s });
    PZ.anell(ctx, o.x, o.y - 5, o.r * (0.7 + 0.9 * surt(k)), k, A.color, 2.4, o.s);
  },
  torb(E, o, k, A, B) {
    const { ctx } = E.v;
    const a = Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 0.7;
    const c = Math.cos(o.an);
    const n = Math.sin(o.an);
    for (let i = 0; i < 7; i++) {
      const w = (i - 3) * o.r * 0.27;
      const q = surt(clamp(k * 1.5 - i * 0.03, 0, 1));
      const P = [];
      for (let j = 0; j <= 9; j++) {
        const t = -0.95 + 1.9 * q * (j / 9);
        const m = Math.sin(j * 0.72 + i * 1.9 + o.s) * 4.6;
        P.push([o.x + c * o.r * t - n * (w + m), o.y - 6 + n * o.r * t + c * (w + m) * 0.85]);
      }
      PZ.pinta(ctx, P, 2.7 + 0.8 * (i % 2), PZ.FULLA, i % 2 ? A.color : B.color, a * 0.92, i + o.s, { clar: '#ffffff', tinta: 0.45 });
      ctx.fillStyle = withAlpha('#ffffff', a * 0.95);
      for (let j = 0; j < 4; j++) {
        const t = -0.9 + 1.8 * ((k * 1.3 + j * 0.27 + i * 0.13) % 1);
        ctx.beginPath();
        ctx.arc(o.x + c * o.r * t - n * (w + 5), o.y - 8 + n * o.r * t + c * (w + 5) * 0.85, 1.1, 0, TAU);
        ctx.fill();
      }
    }
  },
  contagi(E, o, k, A, B) {
    const { ctx } = E.v;
    anells(ctx, o, 22, k, B, A);
    taca(ctx, o.x, o.y - 6, 13 * surt(Math.min(1, k * 3)), o.s, B.color, cauen(k), { n: 9, gotes: 6, q: 0.95, clar: B.clar });
  },
  llamproig(E, o, k, A) {
    // Cau d'una alçada curta: un llamp sobre un sol enemic, no una ratlla que travessi la pantalla
    const { ctx } = E.v;
    const a = Math.min(1, (1 - k) * 1.7);
    const y = o.y1 - 6;
    zig(ctx, o.x1 + 13, y - 74, o.x1 - 6, y - 38, 4.4, '#ff3a54', a, o.s, 0);
    zig(ctx, o.x1 - 6, y - 38, o.x1, y, 3.6, '#ff3a54', a, o.s + 4, 0);
    zig(ctx, o.x1 - 6, y - 38, o.x1 - 17, y - 19, 1.8, A.color, a * 0.9, o.s + 7, 0);
    estrella(ctx, o.x1, y, 19 * (0.55 + 0.45 * surt(Math.min(1, k * 3))), 10, o.s, '#ff4a60', a, { gir: o.s });
    estrella(ctx, o.x1, y, 9.5, 8, o.s + 3, '#fff0f0', a, { gir: o.s + 0.4, tinta: 0 });
    PZ.anell(ctx, o.x1, y + 2, 26 * surt(k), k, A.color, 2.8, o.s);
  },
  retruny(E, o, k, A, B) {
    const { ctx } = E.v;
    for (let i = 0; i < 3; i++) {
      const q = clamp(k * 1.5 - i * 0.2, 0, 1);
      if (q > 0 && q < 1) PZ.anell(ctx, o.x, o.y, o.r * surt(q), q, i === 1 ? A.color : B.color, 4.4 - i, o.s + i * 5);
    }
    if (k < 0.5) for (let i = 0; i < 5; i++) {
      const an = o.s + (i * TAU) / 5;
      const r = o.r * surt(k * 2) * 0.8;
      zig(ctx, ...polar(o.x, o.y - 2, r * 0.8, an), ...polar(o.x, o.y - 2, r, an + 0.6), 1.5, A.color, 1 - k * 2, i * 3 + o.s, 0);
    }
  },
  santelm(E, o, k, A, B) {
    anells(E.v.ctx, { ...o, y: o.y - 6 }, 24, k, A, B);
  },
  gangrena(E, o, k, A, B) {
    // Tres urpades que es podreixen
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 3.4));
    const a = cauen(k);
    for (let i = -1; i <= 1; i++) {
      const P = [];
      for (let j = 0; j <= 6; j++) {
        const t = (j / 6) * q;
        P.push([o.x - 11 + 22 * t + i * 5.4, o.y - 21 + 25 * t - i * 3 + Math.sin(t * 3) * 2]);
      }
      PZ.pinta(ctx, P, 3.4, PZ.FULLA, i ? B.color : '#c8364a', a, i * 5 + o.s, { clar: A.clar, tinta: 0.9, vora: 1.2 });
    }
    for (let i = 0; i < 6; i++) {
      const t = clamp(k * 1.4 - i * 0.05, 0, 1);
      const [x, y] = polar(o.x, o.y - 6, 9 + 3 * i % 13, o.s + i * 2.1, 0.8);
      ctx.beginPath();
      ctx.arc(x, y - t * 14, 2.3 * (1 - t * 0.5), 0, TAU);
      ctx.fillStyle = withAlpha('#a2dc4e', a);
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = withAlpha(INK, 0.8 * a);
      ctx.stroke();
    }
  },
  pustula(E, o, k, A, B) {
    const { ctx } = E.v;
    if (k < 0.5) {
      const q = k * 2;
      PZ.anell(ctx, o.x, o.y - 4, o.r * (0.3 + 0.7 * surt(q)), q, B.color, 2.6, o.s + 5);
      taca(ctx, o.x, o.y - 8, o.r * 0.46 * (0.5 + 0.7 * surt(q)), o.s + 2, '#b6ea56', 1 - q * q, { n: 9, gotes: 0, q: 0.95, clar: '#f4ffd0' });
    }
    // Les gotes que en salten i cauen
    for (let i = 0; i < 11; i++) {
      const an = o.s + i * 2.4;
      const t = Math.min(1, k * 1.7);
      const [x, y] = polar(o.x, o.y - 4, o.r * (0.5 + 0.5 * ((i * 0.43) % 1)) * t, an, 0.8);
      ctx.beginPath();
      ctx.arc(x, y - Math.sin(t * Math.PI) * 17, 2.5 - 0.6 * (i % 3), 0, TAU);
      ctx.fillStyle = withAlpha(A.color, cauen(k));
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = withAlpha(INK, 0.8 * cauen(k));
      ctx.stroke();
    }
  },
  malefici(E, o, k, A, B) {
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 2));
    const a = cauen(k);
    for (const [i, [x, y]] of (o.a || []).entries()) {
      // Fils que s'hi enrosquen, i no pas una línia recta
      const P = [];
      const dx = x - o.x;
      const dy = y - o.y;
      for (let j = 0; j <= 20; j++) {
        const t = (j / 20) * q;
        const m = Math.sin(t * 7 + i * 2 + o.s) * 7 * Math.sin(Math.PI * t);
        const d = Math.hypot(dx, dy) || 1;
        P.push([o.x + dx * t - (dy / d) * m, o.y - 12 + dy * t + (dx / d) * m]);
      }
      PZ.pinta(ctx, P, 1.5, PZ.FULLA, i % 2 ? A.color : B.color, a * 0.95, i * 3 + o.s, { clar: null, tinta: 0.7 });
    }
    PZ.anell(ctx, o.x, o.y - 8, 15 * surt(k), k, B.color, 2.6, o.s);
  },
  fractura(E, o, k, A, B) {
    const { ctx } = E.v;
    const a = Math.min(1, (1 - k) * 1.9);
    estrella(ctx, o.x, o.y - 8, 25 * (0.6 + 0.4 * surt(Math.min(1, k * 4))), 9, o.s, B.color, a, { gir: o.s, dins: 0.4 });
    estrella(ctx, o.x, o.y - 8, 15.5, 8, o.s + 3, '#ffffff', a, { gir: o.s + 0.5, tinta: 0, dins: 0.45 });
    // L'os partit: una ziga-zaga vermella que el travessa
    const c = Math.cos(o.an);
    const n = Math.sin(o.an);
    const P = [];
    for (let j = 0; j <= 6; j++) P.push([o.x - c * 24 + c * 48 * (j / 6) - n * (j % 2 ? 4.6 : -4.6), o.y - 8 - n * 24 + n * 48 * (j / 6) + c * (j % 2 ? 4.6 : -4.6)]);
    PZ.pinta(ctx, P, 2.8, PZ.FULLA, A.color, a, o.s, { clar: '#ffe0e0', tinta: 0.9, tremola: 0.05 });
  },
  setdesang(E, o, k, A, B) {
    // Una mossegada: dues mandíbules que es tanquen
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 3));
    const a = cauen(k);
    for (const m of [-1, 1]) {
      const y = o.y - 9 + m * (19 - 14.5 * q);
      PZ.arc(ctx, o.x, y - m * 7, 17, 11, m > 0 ? 0.25 : Math.PI + 0.25, m > 0 ? Math.PI - 0.25 : TAU - 0.25, 3.4, PZ.FULLA, m > 0 ? A.color : B.color, a, o.s + m, { clar: '#fff2f0', tinta: 0.9, vora: 1.2 });
      for (let i = -2; i <= 2; i++) PZ.punxa(ctx, o.x + i * 5.8, y + m * (3.2 - Math.abs(i) * 1.3), m > 0 ? -Math.PI / 2 : Math.PI / 2, i ? 7.4 : 9, 2.2, '#fff6ea', a, i + m * 3);
    }
  },
  resso(E, o, k, A, B) {
    const { ctx } = E.v;
    anells(ctx, o, 28, k, A, B, 3.2);
    estrella(ctx, o.x, o.y - 6, 14 * (1 - k * 0.6), 8, o.s, A.clar, 1 - k, { gir: o.s });
  },
};

export function neix(E, ev) {
  if (E.reac.length > 16) E.reac.shift();
  E.reac.push({ ...ev, r: ev.r || 24, an: ev.an || 0, s: (ev.x * 0.37 + ev.y * 0.11 + ev.n * 1.7) % 50, life: 0, max: DURA[ev.id] });
  anomena(E, ev.id, ev.x, ev.y);
}
export function sota(E) {
  for (const o of E.reac) if (TERRA[o.id]) TERRA[o.id](E, o, o.life / o.max, ...dos(o.id));
}
export function sobre(E) {
  const { ctx } = E.v;
  for (const o of E.reac) {
    const k = o.life / o.max;
    const [A, B] = dos(o.id);
    if (k < 0.45) brilla(ctx, o.x, o.y - 6, o.r * 1.15, A.color, 0.42 * (1 - k / 0.45));
    SOBRE[o.id](E, o, k, A, B);
  }
  for (const o of E.ecos) {
    const k = o.life / o.max;
    const [A, B] = dos('resso');
    anells(ctx, o, o.r * 1.3, k, B, A, 2.8);
    estrella(ctx, o.x, o.y - 6, o.r * 0.7 * (1 - k * 0.5), 8, o.s, B.clar, 1 - k, { gir: o.s });
  }
  // El foc de Sant Elm: una llum que sura i va traient llampecs (els llampecs són a fx)
  volen(E);
  for (const o of E.s.re.elms) {
    const a = Math.min(1, o.t * 3);
    const y = o.y - 12 + (ACC.calm ? 0 : Math.sin(E.time * 4 + o.x) * 1.6);
    brilla(ctx, o.x, y, 26, '#8f7bff', 0.75 * a);
    brilla(ctx, o.x, y, 13, '#4fe6cf', 0.9 * a);
    for (let i = 0; i < 3; i++) {
      const an = E.time * 3.2 + (i * TAU) / 3;
      PZ.arc(ctx, o.x, y, 8.4, 5.6, an, an + 1.5, 1.6, PZ.PUNTA, i % 2 ? '#4fe6cf' : '#b18cff', 0.95 * a, i * 3, { tinta: 0.6 });
    }
    const v = ACC.calm ? 0 : Math.floor(E.time * 9);
    llengua(ctx, o.x, y + 6.5, 17, v * 1.9 + o.x, '#8f6bff', '#c9fff2', a);
    llengua(ctx, o.x - 3.6, y + 6, 9, v * 1.3 + 4, '#4fe6cf', '#f2fffb', a);
    llengua(ctx, o.x + 3.8, y + 6, 10, v * 1.6 + 9, '#a884ff', '#f2fffb', a);
  }
}
// La marca que passa d'un mort al del costat, i les gotes de la Set de sang que van cap a l'heroi
export function volen(E) {
  const { ctx } = E.v;
  for (const o of E.salts) {
    const k = o.life / o.max;
    const dx = o.x1 - o.x0;
    const dy = o.y1 - o.y0;
    const x = o.x0 + dx * k;
    const y = o.y0 + dy * k - 8 - Math.sin(k * Math.PI) * 10;
    PZ.estela(ctx, x, y, Math.atan2(dy - Math.cos(k * Math.PI) * 31, dx), 10, 2.2, MENES[o.m].color, 0.95, o.s, { tinta: 0.6, clar: MENES[o.m].clar });
  }
  for (const o of E.gotes) {
    const an = Math.atan2(o.vy, o.vx);
    PZ.estela(ctx, o.x, o.y, an, 12, 2.7, o.color, 0.95, o.s, { llum: true, tinta: 0.5, clar: '#ffffff' });
  }
}
// El que vola d'una reacció. Retorna false si no és cap de les seves coses
export function vola(E, p, an, bull) {
  const { ctx } = E.v;
  if (p.k === 'bola') {
    const r = 8.5;
    PZ.estela(ctx, p.x, p.y - 7, an, 34, r, '#ff7a2a', 0.92, p.vx * 0.13 + bull, { llum: true, tinta: 0.5, clar: '#ffe9b0' });
    brilla(ctx, p.x, p.y - 7, 24, '#ff8a3a', 0.85);
    for (let i = 0; i < 4; i++) llengua(ctx, ...polar(p.x, p.y - 4, r * 0.7, an + Math.PI + (i - 1.5) * 0.7), 12, i * 3 + bull, '#ff7a26', '#ffd56a');
    ctx.beginPath();
    ctx.arc(p.x, p.y - 7, r, 0, TAU);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = '#ffb23e';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(an) * 2, p.y - 9, r * 0.55, 0, TAU);
    ctx.fillStyle = '#fff3c0';
    ctx.fill();
    return true;
  }
  if (p.k === 'estella') return PZ.estela(ctx, p.x, p.y - 6, an, 9, 1.6, '#8fd8ff', 0.6, bull, { tinta: 0 }), PZ.punxa(ctx, p.x - Math.cos(an) * 4, p.y - 6 - Math.sin(an) * 4, an, 11, 2.5, '#bfeaff', 1, p.vx * 0.1), true;
  if (p.k === 'os') return PZ.punxa(ctx, p.x - Math.cos(an) * 4, p.y - 6 - Math.sin(an) * 4, an, 10.5, 2.6, '#fff0cf', 1, p.vx * 0.1), true;
  return false;
}
// La pedra de glaç que cau amb la calamarsa: k, de 0 a 1, quant li falta per arribar a terra
export function pedraGlac(E, p, k) {
  const { ctx } = E.v;
  const q = 1 - k * k;
  const x = p.tx + 20 * q;
  const y = p.ty - 4 - 104 * q;
  PZ.estela(ctx, x, y, 1.76, 30, 2.8, '#8fd8ff', 0.85, p.tx * 0.31, { llum: true, tinta: 0.35 });
  estrella(ctx, x, y, 6.2, 6, p.tx, '#c9efff', 1, { dins: 0.74, gir: k * 5 });
  ctx.beginPath();
  ctx.arc(x - 1.6, y - 1.8, 1.7, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
// La flor de gebre, oberta a terra
export function florGebre(E, p) {
  const { ctx } = E.v;
  const obre = surt(clamp((p.max - p.life) / 0.32, 0, 1));
  const a = Math.min(1, p.life * 2);
  const s = p.x * 0.31 + p.y * 0.17;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, p.r * obre, p.r * 0.76 * obre, 0, 0, TAU);
  ctx.fillStyle = `rgba(120,200,236,${0.26 * a})`;
  ctx.fill();
  for (const [n, r, w, col, g] of [[8, 1, 4, '#7cc8f0', 0], [8, 0.66, 3.4, '#b6e88a', 0.39], [6, 0.38, 2.6, '#e8fbff', 0.2]]) {
    for (let i = 0; i < n; i++) {
      const an = s + g + (i * TAU) / n;
      const [x, y] = polar(p.x, p.y, p.r * 0.08, an, 0.76);
      PZ.punxa(ctx, x, y, Math.atan2(Math.sin(an) * 0.76, Math.cos(an)), p.r * r * obre * (0.82 + 0.18 * Math.abs(Math.cos(an))), w, col, 0.94 * a, i + n);
    }
  }
}
// Un foc follet: una flama que persegueix
export function folletFoc(E, g) {
  const { ctx } = E.v;
  const an = Math.atan2(g.vy, g.vx);
  PZ.estela(ctx, g.x, g.y - 8, an, 24, 4, '#38dcc6', 0.8, g.x * 0.07, { llum: true, tinta: 0.4, clar: '#ffe0a8' });
  brilla(ctx, g.x, g.y - 8, 14, '#4fe6cf', 0.65);
  flama(E, g.x, g.y - 3, 13, Math.floor(g.id || g.dmg * 7) + Math.floor(g.v));
}

// ---------- Els noms ----------

// El nom d'una reacció, amb els colors de les seves dues menes i la vora de tinta: es pinta un cop
function cartellet(E, id) {
  const clau = `nom|${id}|${tr(REACCIONS[id].name)}`;
  let o = fulls.get(clau);
  if (o) return o;
  const k = Math.max(3, E.S) * 1.25;
  const m = 12.5;
  const text = tr(REACCIONS[id].name);
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d');
  const lletra = `${m * k}px "Rebot Tinta", sans-serif`;
  c.font = lletra;
  const w = c.measureText(text).width / k + 6;
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(m * 1.6 * k);
  c.font = lletra;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = m * 0.32 * k;
  c.strokeStyle = INK;
  c.strokeText(text, cv.width / 2, cv.height / 2);
  const [A, B] = dos(id);
  const g = c.createLinearGradient(3 * k, 0, cv.width - 3 * k, 0);
  g.addColorStop(0.12, A.color);
  g.addColorStop(0.5, '#fff8ea');
  g.addColorStop(0.88, B.color);
  c.fillStyle = g;
  c.fillText(text, cv.width / 2, cv.height / 2);
  o = { cv, w, h: m * 1.6 };
  fulls.set(clau, o);
  return o;
}
function anomena(E, id, x, y) {
  const j = E.noms.find((o) => o.id === id && o.t < 0.7);
  if (j) {
    j.n++;
    j.t = Math.min(j.t, 0.05);
    j.x += (x - j.x) * 0.35;
    j.y += (y - j.y) * 0.35;
    return;
  }
  if (E.noms.length > 2) E.noms.shift();
  E.noms.push({ id, x, y, t: 0, max: 1.05, n: 1 });
}
export function noms(E) {
  const { ctx } = E.v;
  const L = [];
  for (const o of E.noms) {
    const c = cartellet(E, o.id);
    const pop = o.t < 0.16 ? 1.45 - 0.45 * surt(o.t / 0.16) : 1;
    const k = pop * (1 + 0.05 * Math.min(6, o.n - 1)) * (ACC.text > 1 ? 1.12 : 1);
    const a = Math.min(1, (o.max - o.t) * 4);
    // Que no surti de la pantalla ni en trepitgi un altre
    const w = c.w * k;
    const x = clamp(o.x, E.cam.x - E.w + w / 2 + 3, E.cam.x + E.w - w / 2 - 3);
    let y = clamp(o.y - 30 - 7 * surt(Math.min(1, o.t)), E.cam.y - E.h + 62, E.cam.y + E.h - 58);
    for (const [px, py, pw] of L) if (Math.abs(px - x) < (pw + w) / 2 && Math.abs(py - y) < 13.5) y = py - 14;
    L.push([x, y, w]);
    ctx.globalAlpha = a;
    ctx.drawImage(c.cv, x - w / 2, y - (c.h * k) / 2, w, c.h * k);
    if (o.n > 1) retol(ctx, `×${o.n}`, x + w / 2 + 0.5, y + 0.6, 8.5 * k, PAL.bone, 'left');
    ctx.globalAlpha = 1;
  }
}

// L'estrena d'un artefacte: tot s'enfosqueix menys el que té l'heroi a la vora, i a sobre en surt la icona i el nom
export function estrena(E) {
  const { ctx, cv } = E.v;
  const h = E.s.hero;
  if (E.focus > 0.02) {
    const x = E.ox + (h.x - E.cam.x) * E.S;
    const y = E.oy + (h.y - 8 - E.cam.y) * E.S;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const g = ctx.createRadialGradient(x, y, 74 * E.S, x, y, 168 * E.S);
    g.addColorStop(0, 'rgba(7,6,11,0)');
    g.addColorStop(1, `rgba(7,6,11,${0.72 * E.focus})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.restore();
  }
  const o = E.estrena;
  if (!o) return;
  const pop = o.t < 0.2 && !ACC.calm ? 0.5 + 0.5 * surt(o.t / 0.2) + 0.18 * Math.sin((o.t / 0.2) * Math.PI) : 1;
  const a = Math.min(1, (o.dur - o.t) * 4);
  const text = tr(o.name);
  ctx.font = '100px "Rebot Tinta"';
  const u = ctx.measureText(text).width / 100;
  // Tan gran com es pugui, però que hi càpiga sencer: la icona i el nom
  const mida = Math.min((o.fusio ? 21 : 18) * Math.min(1.15, ACC.text), (E.w * 2 - 14) / (u + 1.65)) * pop;
  const w = u * mida;
  const ic = mida * 1.55;
  const ample = w + ic + 2;
  const x = clamp(h.x, E.cam.x - E.w + ample / 2 + 4, E.cam.x + E.w - ample / 2 - 4);
  const y = Math.max(h.y - 50 - 3 * Math.min(1, o.t * 2), E.cam.y - E.h + 74);
  ctx.globalAlpha = a;
  ctx.drawImage(icon(o.id, 96), x - ample / 2, y - ic * 0.6, ic, ic);
  retol(ctx, text, x - ample / 2 + ic + 2, y, mida, o.color, 'left');
  ctx.globalAlpha = 1;
}

// La primera vegada que surt una reacció: les dues menes, el nom i què fa
export function cartell(E, b) {
  const { ctx, cv, u } = E.v;
  const W = cv.width;
  const k = clamp(b.t / 0.22, 0, 1);
  const out = clamp((b.dur - b.t) / 0.35, 0, 1);
  const y = cv.height * 0.28;
  const [A, B] = dos(b.reaccio);
  const lletra = 13.5 * u * Math.min(1.15, ACC.text);
  ctx.font = `600 ${lletra}px "Rebot Text", sans-serif`;
  // El que fa, en tantes línies com calgui
  const L = [''];
  for (const p of tr(b.sub).split(' ')) {
    const t = L[L.length - 1] ? `${L[L.length - 1]} ${p}` : p;
    if (ctx.measureText(t).width > W * 0.86 && L[L.length - 1]) L.push(p);
    else L[L.length - 1] = t;
  }
  const pas = lletra * 1.28;
  const baix = 24 * u + L.length * pas + 15 * u;
  ctx.globalAlpha = k * out;
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(6,5,9,0.1)');
  g.addColorStop(0.2, 'rgba(6,5,9,0.8)');
  g.addColorStop(0.8, 'rgba(6,5,9,0.8)');
  g.addColorStop(1, 'rgba(6,5,9,0.1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 62 * u, W, 62 * u + baix);
  // Les dues menes, que s'ajunten
  const q = Math.round(34 * u);
  const d = (22 + 26 * (1 - surt(k))) * u;
  for (const [m, s] of [[A, -1], [B, 1]]) {
    ctx.globalAlpha = 0.5 * k * out;
    ctx.drawImage(halo(m.color, 0.35, 0.35), W / 2 + s * d - q, y - 40 * u - q, q * 2, q * 2);
    ctx.globalAlpha = k * out;
    ctx.drawImage(icon(m.icon, q), W / 2 + s * d - q / 2, y - 40 * u - q / 2, q, q);
  }
  retol(ctx, '+', W / 2, y - 40 * u, 20 * u, PAL.bone);
  const nom = tr(b.text);
  const mida = 31 * u * (0.8 + 0.2 * surt(k));
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const w = ctx.measureText(nom).width;
  const c = ctx.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
  c.addColorStop(0.1, A.color);
  c.addColorStop(0.5, '#fff8ea');
  c.addColorStop(0.9, B.color);
  retol(ctx, nom, W / 2, y - 2 * u, mida, c);
  L.forEach((t, i) => retol(ctx, t, W / 2, y + 25 * u + i * pas, lletra, PAL.bone, 'center', 'Rebot Text'));
  if (b.peu) retol(ctx, tr(b.peu), W / 2, y + 27 * u + L.length * pas, 12 * u, '#ffb3dc', 'center', 'Rebot Text');
  ctx.globalAlpha = 1;
}

// ---------- La cadena ----------

const TONS = [[100, '#c8a2ff'], [75, '#ff7ab8'], [50, '#ff5a4a'], [25, '#ff8a3a'], [10, '#ffc24a'], [0, '#f2e8d2']];
export const tonCadena = (n) => TONS.find(([k]) => n >= k)[1];
// A la dreta, sota de les morts: quantes en portes de seguides i el temps que et queda per fer-ne una altra
export function cadena(E, y) {
  const { ctx, cv, u } = E.v;
  const C = E.s.re.cadena;
  const F = E.cadena; // el que se n'està veient: { n, pop, fi: quan s'ha acabat }
  const n = C.n || F.n;
  if (n < 3 || (!C.n && F.fi <= 0)) return;
  const a = C.n ? 1 : Math.min(1, F.fi * 1.6);
  const x = cv.width - 11 * u;
  const mida = (19 + 11 * Math.min(1, n / 60)) * u * (1 + 0.3 * F.pop);
  const col = tonCadena(n);
  ctx.globalAlpha = a;
  retol(ctx, `×${n}`, x, y + mida * 0.5, mida, col, 'right');
  const w = 54 * u;
  const by = Math.round(y + mida * 1.06);
  if (C.n) {
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(x - w - u), by - u, w + 2 * u, 6 * u);
    ctx.fillStyle = '#33303c';
    ctx.fillRect(Math.round(x - w), by, w, 4 * u);
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x - w * clamp(C.t / C.T, 0, 1)), by, w * clamp(C.t / C.T, 0, 1), 4 * u);
  }
  retol(ctx, T('Cadena'), x, by + (C.n ? 13 : 4) * u, 12 * u, PAL.pale, 'right', 'Rebot Text');
  ctx.globalAlpha = 1;
  // El premi d'una fita
  const f = F.fita;
  if (!f) return;
  const k = Math.min(1, f.t / 0.16);
  const q = Math.round(17 * u);
  const fy = by + 31 * u;
  const m = 14.5 * u * (1.5 - 0.5 * surt(k));
  const text = f.p === 'or' ? `+${f.or}` : tr(f.p === 'iman' ? 'Imant' : 'Cofre');
  ctx.globalAlpha = Math.min(1, (1.7 - f.t) * 3);
  ctx.drawImage(icon(f.p === 'or' ? 'coin' : f.p === 'iman' ? 'iman' : 'cofre', q), x - q, fy - q / 2, q, q);
  retol(ctx, text, x - q - 4 * u, fy, m, PAL.gold, 'right');
  ctx.globalAlpha = 1;
}

// ---------- El pas del temps ----------

// reac: les que s'estan veient. salts: marques que passen d'un enemic a un altre. gotes: el que vola cap a l'heroi. cadena: el que en diu el
// marcador (fi: segons que encara es veu quan s'ha acabat; fita: l'últim premi)
export const nou = () => ({ reac: [], ecos: [], salts: [], gotes: [], noms: [], cadena: { n: 0, pop: 0, fi: 0, fita: null } });
export function avanca(E, dt) {
  for (const k of ['reac', 'ecos', 'salts']) {
    for (const o of E[k]) o.life += dt;
    if (E[k].some((o) => o.life >= o.max)) E[k] = E[k].filter((o) => o.life < o.max);
  }
  for (const o of E.noms) o.t += dt;
  if (E.noms.some((o) => o.t >= o.max)) E.noms = E.noms.filter((o) => o.t < o.max);
  const h = E.s.hero;
  for (const o of E.gotes) {
    o.t += dt;
    const dx = h.x - o.x;
    const dy = h.y - 9 - o.y;
    const d = Math.hypot(dx, dy) || 1;
    const v = 60 + 420 * o.t;
    o.vx += ((dx / d) * v - o.vx) * Math.min(1, 7 * dt);
    o.vy += ((dy / d) * v - o.vy) * Math.min(1, 7 * dt);
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    if (d < 7 || o.t > 1.6) o.fora = true;
  }
  if (E.gotes.some((o) => o.fora)) E.gotes = E.gotes.filter((o) => !o.fora);
  const C = E.cadena;
  C.pop = Math.max(0, C.pop - dt * 5);
  C.fi = Math.max(0, C.fi - dt);
  if (C.fita && (C.fita.t += dt) > 1.7) C.fita = null;
}

