// eixam-efectes.js — L'Eixam: com es veuen les marques, les reaccions, els seus noms i la cadena (les regles, a eixam-reaccions.js).
//
// Tot es fa amb pinzellades (pinzell.js). Cada mena té un color i una marca que no canvien mai: el mateix color a la targeta, a sobre de
// l'enemic, a les xifres i als efectes. Una reacció barreja sempre els dos colors de les seves menes i té una forma que no té cap altra.
// El que surt a cada enemic i a cada instant (les marques, els noms) es pinta un cop en un full i després només s'enganxa.
import { INK, PAL, withAlpha, drawSprite } from './art.js';
import { noise1 } from './ink.js';
import { icon } from './icons.js';
import { T, tr } from './i18n.js';
import { ACC } from './acces.js';
import { FOES, MENES, MARCA, REACCIONS } from './eixam-dades.js';
import { lluir, retol, flama } from './eixam-dibuix.js';
import * as ES from './esclats.js';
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

const marcat = (s, e) => e.mena && e.menaT > s.t && e.st !== 'amaga'; // l'Espantall, amagat entre els altres, no la pot dur: el delataria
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
    // En una multitud, la marca es veu quan es posa; després només en queda el rotllo dels peus. A un cap final, igual: que no li tapi la cara
    let q = E.marques.get(e.id);
    if (!q || q[0] !== e.mena) {
      if (E.marques.size > 600) E.marques.clear();
      E.marques.set(e.id, (q = [e.mena, E.time]));
    }
    const a = forca(s, e) * (1 - (e.boss ? 0.88 : E.multitud) * clamp((E.time - q[1] - 0.3) / 0.4, 0, 1));
    if (a > 0.04) posa(e.mena, gran(e) * (1.35 - 0.35 * nou), a);
  }
  if (mal) posa('maleit', gran(e), Math.min(1, (e.mal - s.t) * 2));
}

// ---------- Reaccions ----------

// Quant dura el dibuix de cada una, en segons
export const DURA = { vapor: 1, sobrecarrega: 0.6, deflagracio: 0.72, roent: 0.5, bola: 0.3, follet: 0.4, calamarsa: 0.5, gebre: 0.4, sangfreda: 0.95, trencadissa: 0.46, torb: 0.7, contagi: 0.45, llamproig: 0.55, retruny: 0.62, santelm: 0.4, gangrena: 0.65, pustula: 0.8, malefici: 0.7, fractura: 0.74, setdesang: 0.55, resso: 0.62 };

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
  torb: (E, o, k) => remoli(E, o, k, 1),
  gangrena(E, o, k) {
    taca(E.v.ctx, o.x, o.y, o.r * (0.35 + 0.6 * surt(Math.min(1, k * 2.4))), o.s, '#4c2a3a', 0.8 * cauen(k), { n: 9, gotes: 7, clar: '#8fbf3a' });
  },
  fractura(E, o, k) {
    const { ctx } = E.v;
    for (let i = 0; i < 5; i++) PZ.esquerda(ctx, o.x, o.y, o.an + (i - 2) * 0.5, (34 - Math.abs(i - 2) * 6) * surt(Math.min(1, k * 3)), 2.3 - Math.abs(i - 2) * 0.4, cauen(k), o.s + i * 5);
  },
};

// La ventada del Torb: un remolí de neu arran de terra, que s'obre mentre gira
function remoli(E, o, k, a) {
  const q = surt(Math.min(1, k * 1.8));
  ES.volta(E.v.ctx, 'torb', ACC.calm ? 0 : o.life * 17, o.x, o.y + 2, (o.r / 27) * (0.45 + 0.6 * q), { a: a * Math.min(1, k * 9) * Math.min(1, (1 - k) * 3) });
}

// El que té volum (foc, fum, glaç, llot) va pintat, i entra a l'escena per ordre com un personatge més: qui hi ha al davant el tapa.
// posa(y, f): f ho dibuixa quan li toca a qui té els peus a l'alçada y
const VOLUM = {
  vapor: (E, o, k, posa) => posa(o.y + 6, () => ES.tira(E.v.ctx, 'vapor', k, o.x, o.y + 5 - 9 * k, o.r * 1.05, tapa(E, o))),
  sobrecarrega: (E, o, k, posa) => posa(o.y + 6, () => ES.tira(E.v.ctx, 'esclat', k, o.x, o.y + 7, o.r * 1.08, tapa(E, o))),
  deflagracio(E, o, k, posa) {
    // Una onada de foc que s'obre: a cada volta, una mata de foc i una de gas encès
    const r = o.r * (0.16 + 0.84 * surt(k));
    const n = 12;
    const a = cauen(k);
    const puja = Math.sin(Math.PI * Math.min(1, 0.16 + k * 1.02));
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(o.x, o.y, r, o.s + (i * TAU) / n, 0.8);
      const m = (0.92 + 0.2 * noise1(i * 2.3 + o.s, 5)) * (0.45 + 0.75 * puja) * (o.r / 50);
      posa(y + 3, () => ES.volta(E.v.ctx, i % 2 ? 'flamarada' : 'verda', o.life * 14 + i, x, y + 5, m, { a, flip: i % 3 === 0 }));
    }
  },
  trencadissa: (E, o, k, posa) => posa(o.y + 6, () => ES.tira(E.v.ctx, 'glac', k, o.x, o.y + 2, o.r * 1.9, tapa(E, o))),
  contagi: (E, o, k, posa) => posa(o.y + 4, () => ES.tira(E.v.ctx, 'llot', k, o.x, o.y + 3, 17)),
  pustula: (E, o, k, posa) => posa(o.y + 6, () => ES.tira(E.v.ctx, 'llot', k, o.x, o.y + 4, o.r, tapa(E, o))),
};
// A quina part de la pantalla surt un avís: a dalt, sota del marcador, que no tapi el camp. Amb un cap final allà mateix, a sota de l'heroi
const DALT = 0.224;
export function alcada(E, b) {
  const B = E.s.far ? null : E.s.boss;
  if (B && !b.y) b.y = B.y - 36 < E.cam.y - E.h * 0.3 ? 0.63 : DALT;
  return b.y || DALT;
}
// La planxa on s'escriu un avís: petita, de la mida del que hi va. (x, y): el mig
export function planxa(ctx, u, x, y, w, h, color = 'rgba(221,214,198,0.4)') {
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 5 * u);
  ctx.fillStyle = 'rgba(14,13,18,0.84)';
  ctx.fill();
  ctx.lineWidth = 1 * u;
  ctx.strokeStyle = color;
  ctx.stroke();
}
// Un text partit en tantes línies com calgui perquè cap no passi d'aquesta amplada (amb la lletra que hi hagi posada)
export function linies(ctx, text, ample) {
  const L = [''];
  for (const p of text.split(' ')) {
    const t = L[L.length - 1] ? `${L[L.length - 1]} ${p}` : p;
    if (ctx.measureText(t).width > ample && L[L.length - 1]) L.push(p);
    else L[L.length - 1] = t;
  }
  return L;
}
// Si l'heroi és just darrere de l'esclat, l'esclat s'aclareix; i com més gent hi ha, o amb un cap final al davant, menys dura el fum
function tapa(E, o) {
  const h = E.s.hero;
  const darrere = h.y < o.y + 6 && h.y > o.y - o.r * 1.3 && Math.abs(h.x - o.x) < o.r;
  return { a: darrere ? 0.62 : 1, fum: 0.9 - 0.58 * Math.max(E.multitud, E.sols, E.s.boss && !E.s.far ? 1 : 0), flip: o.s % 2 > 1 };
}

const SOBRE = {
  vapor(E, o, k, A, B) {
    if (k < 0.4) anells(E.v.ctx, o, o.r, k * 2.4, A, B);
  },
  sobrecarrega(E, o, k, A, B) {
    const { ctx } = E.v;
    const q = surt(Math.min(1, k * 2.4));
    const a = Math.min(1, (1 - k) * 2);
    for (let i = 0; i < 6; i++) {
      const an = o.s + (i * TAU) / 6 + 0.3;
      zig(ctx, ...polar(o.x, o.y - 5, o.r * 0.42 * q, an), ...polar(o.x, o.y - 5, o.r * 1.12 * q, an + 0.16), 1.7, B.color, a, i * 5 + o.s, Math.floor(k * 5));
    }
    PZ.anell(ctx, o.x, o.y - 4, o.r * (0.5 + 0.7 * surt(k)), k, '#fff0cc', 3.2, o.s, true);
  },
  deflagracio(E, o, k, A, B) {
    const { ctx } = E.v;
    if (k < 0.3) ES.posa(ctx, 'esclat0', o.x, o.y + 2, (o.r / 50) * (1.9 - k * 2), { a: 1 - k * 3 });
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
    anells(ctx, o, 30, k, A, B);
    ES.posa(ctx, 'esclat0', o.x, o.y + 1, 1.15 * (1 - k * 0.6), { a: 1.4 - k * 1.4 });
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
    PZ.anell(ctx, o.x, o.y - 5, o.r * (0.7 + 1.1 * surt(k)), k, A.color, 2.4, o.s);
    PZ.anell(ctx, o.x, o.y - 5, o.r * (0.4 + 0.8 * surt(k)), k, B.color, 2, o.s + 6);
  },
  torb(E, o, k, A, B) {
    // El remolí és a terra, sota de tothom; per sobre se'n veu una mica i els flocs que s'emporta
    const { ctx } = E.v;
    remoli(E, o, k, 0.3);
    PZ.anell(ctx, o.x, o.y - 2, o.r * (0.4 + 0.6 * surt(k)), k, B.color, 2.2, o.s);
    const a = Math.min(1, k * 6) * cauen(k);
    ctx.beginPath();
    for (let i = 0; i < 22; i++) {
      const q = (k * 1.2 + i * 0.137) % 1;
      const [x, y] = polar(o.x, o.y - 5, o.r * (0.2 + 0.95 * q), o.s + i * 2.4 - q * 2.6, 0.8);
      const m = 0.9 + (i % 3) * 0.4;
      ctx.moveTo(x + m, y);
      ctx.arc(x, y, m, 0, TAU);
    }
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = withAlpha(INK, 0.6 * a);
    ctx.stroke();
    ctx.fillStyle = withAlpha('#ffffff', a);
    ctx.fill();
  },
  contagi(E, o, k, A, B) {
    anells(E.v.ctx, o, 22, k, B, A);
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
    if (k < 0.5) PZ.anell(E.v.ctx, o.x, o.y - 4, o.r * (0.3 + 0.7 * surt(k * 2)), k * 2, B.color, 2.6, o.s + 5);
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
    // Un os que es parteix pel mig: primer sencer, amb l'esquerda que s'hi obre, i de seguida els dos trossos que se'n van
    const trenca = 0.24;
    const y = o.y - 13;
    if (k < trenca) {
      const q = k / trenca;
      ES.posa(ctx, 'os0', o.x + (ACC.calm ? 0 : Math.sin(k * 160) * 1.3), y, 1.15 * (1.5 - 0.5 * surt(q)), { flip: o.s % 2 > 1 });
      return;
    }
    const q = (k - trenca) / (1 - trenca);
    if (q < 0.4) estrella(ctx, o.x, y + 1, 17 * (1 - q * 1.5), 9, o.s, B.clar, 1 - q * 2, { gir: o.s, dins: 0.42, vora: 0.9 });
    PZ.anell(ctx, o.x, y + 2, 30 * surt(q), q, A.color, 3, o.s);
    ES.posa(ctx, 'os1', o.x, y - 5 * surt(q), 1.15 + 0.22 * surt(q), { a: Math.min(1, (1 - q) * 2.4), flip: o.s % 2 > 1 });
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
  resso: (E, o, k, A, B) => martellada(E, o, k, 1.05, A, B),
};
// El martell del Ressò: es veu com cau sobre un enemic, i com torna a caure sobre els altres
function martellada(E, o, k, m, A, B) {
  const { ctx } = E.v;
  const toca = 0.34;
  const v = o.s % 2 > 1 ? -1 : 1; // per la dreta o per l'esquerra
  const q = Math.min(1, k / toca);
  const gir = k < toca ? 0.75 - 1.83 * q * q * q : -1.08 + 0.16 * Math.sin(Math.min(1, (k - toca) * 6) * Math.PI);
  const a = Math.min(1, q * 3) * Math.min(1, (1 - k) * 2.6);
  if (k >= toca) {
    const f = (k - toca) / (1 - toca);
    PZ.anell(ctx, o.x, o.y - 2, 27 * m * surt(f), f, A.color, 3.2, o.s);
    PZ.anell(ctx, o.x, o.y - 2, 17 * m * surt(f), f, B.color, 2.6, o.s + 9);
    if (f < 0.45) estrella(ctx, o.x, o.y - 5, 12 * m * (1 - f), 8, o.s, A.clar, 1 - f * 2, { gir: o.s, vora: 0.9 });
  }
  // Penja de la punta del mànec, que és on el gira
  ctx.save();
  ctx.translate(o.x + 24 * m * v, o.y - 9 * m);
  ctx.scale(v, 1);
  ES.posa(ctx, 'martell', 0, 0, m, { a, gir, px: 9, py: -9.2 });
  ctx.restore();
}

export function neix(E, ev) {
  if (E.reac.length > 16) E.reac.shift();
  E.reac.push({ ...ev, r: ev.r || 24, an: ev.an || 0, s: Math.abs(ev.x * 0.37 + ev.y * 0.11 + ev.n * 1.7) % 50, life: 0, max: DURA[ev.id] });
  anomena(E, ev.id, ev.x, ev.y);
}

// Els esclats que no són de cap reacció (la Pólvora, una bomba, un petard, una pedra de glaç que cau): quina tira fa servir cada un i quant dura
const TIRA = { polvora: 'esclat', lava: 'esclat', bomba: 'esclat', bola: 'esclat', petard: 'esclat', fanal: 'esclat', eq_davantal: 'esclat', eq_brasa: 'esclat', cometa: 'glac', pluja: 'glac', calamarsa: 'glac', gel: 'glac' };
export const DURA_TIRA = { esclat: 0.5, glac: 0.36 };
// Torna si s'ha pintat, que llavors no cal cap altra marca
export function esclata(E, clau, x, y, r) {
  const nom = TIRA[clau];
  if (!nom) return false;
  if (E.esclats.length > 13) E.esclats.splice(E.esclats.findIndex((o) => o.life >= 0 && !o.peta), 1);
  E.esclats.push({ nom, x, y, r, s: Math.abs(x * 0.37 + y * 0.11) % 50, life: 0, max: DURA_TIRA[nom] * clamp(0.7 + r / 90, 0.75, 1.15) });
  return true;
}

// Un cap final que cau: es queda dret, tremola i s'ensorra entre esclats, un darrere l'altre, i l'últim se l'emporta.
// tira: de què són els esclats (foc, llot, vapor). r: com és de gros. mida: a quina escala es dibuixa. trossos: el color del que en salta
const CAU = 1.3;
export function ensorra(E, nom, x, y, { flip, mida, tira, r, trossos }) {
  E.cossos.push({ nom, x, y, flip, mida, r, life: 0, max: CAU + 0.65 }); // i fins que s'esvaeix l'últim esclat
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4 + 0.5;
    E.esclats.push({ nom: tira, x: x + Math.cos(a) * r * 0.62, y: y + 5 + Math.sin(a) * 4, h: r * (0.35 + 0.55 * (i % 3)), r: r * (0.5 + 0.1 * (i % 2)), s: i * 1.7, life: -0.19 * i, max: 0.46, peta: 1, trossos });
  }
  E.esclats.push({ nom: tira, x, y: y + 7, h: r * 0.35, r: r * 1.55, s: 0.4, life: 0.1 - CAU, max: 0.8, peta: 2, trossos });
}
// El que deixa (el tresor, els cors) no es veu fins que s'ha acabat d'ensorrar
export const tapat = (E, p) => E.cossos.some((o) => o.life < CAU && Math.hypot(p.x - o.x, p.y - o.y) < 34);
function cos(E, o) {
  const k = o.life / CAU;
  const t = ACC.calm ? 0 : Math.sin(o.life * 74) * (0.6 + 1.5 * k);
  drawSprite(E.v.ctx, o.nom, o.x + t, o.y, { res: E.res, scale: o.mida, flip: o.flip, sx: 1 + 0.12 * k * k, sy: 1 - 0.3 * k * k, lean: t * 0.012, tint: '#fff1d0', tintA: 0.12 + 0.62 * k ** 3 });
}
// El que té volum, a la llista de l'escena. Un cap final no hi queda mai a sota: el que peta a sobre seu es pinta just al seu darrere
export function ordena(E, L, dins) {
  const B = E.s.far ? null : E.s.boss;
  let sostre = 1e9;
  const posa = (y, f) => L.push([Math.min(y, sostre), 20, f]);
  const mira = (o) => (sostre = B && Math.abs(o.x - B.x) < o.r + 32 && o.y > B.y - 74 - o.r * 0.5 && o.y < B.y + 20 + o.r * 2 ? B.y - 0.5 : 1e9);
  for (const o of E.cossos) if (o.life < CAU && dins(o, 70)) posa(o.y + 2, () => cos(E, o));
  for (const o of E.reac) if (VOLUM[o.id] && dins(o, o.r + 30)) mira(o), VOLUM[o.id](E, o, o.life / o.max, posa);
  for (const o of E.esclats) if (o.life >= 0 && dins(o, o.r + 20)) mira(o), posa(o.y + 5, () => ES.tira(E.v.ctx, o.nom, o.life / o.max, o.x, o.y + 4 - (o.h || 0), o.r * 1.08, tapa(E, o)));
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
    martellada(E, o, k, 0.72, A, B);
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
    // Una bola de foc grossa que s'emporta la cua al darrere. El dibuix mira cap a la dreta i té el cap a 9 unitats de l'origen
    brilla(ctx, p.x, p.y - 8, 34, '#ff8a3a', 0.8);
    ES.volta(ctx, 'bola', ACC.calm ? 0 : E.time * 16, p.x, p.y - 8, 1.25, { gir: an, px: 9 });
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
  PZ.estela(ctx, x, y, 1.76, 26, 3.4, '#8fd8ff', 0.8, p.tx * 0.31, { llum: true, tinta: 0.35 });
  ES.posa(ctx, 'pedra_glac', x, y, 0.78, { gir: 0.19, flip: Math.floor(p.tx) % 2 === 0 });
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
  if (E.noms.length > (E.s.boss && !E.s.far ? 1 : 2)) E.noms.shift();
  E.noms.push({ id, x, y, t: 0, max: 1.05, n: 1 });
}
export function noms(E) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const L = [];
  const B = E.s.far ? null : E.s.boss;
  for (const o of E.noms) {
    const c = cartellet(E, o.id);
    const pop = o.t < 0.16 ? 1.45 - 0.45 * surt(o.t / 0.16) : 1;
    const k = pop * (1 + 0.05 * Math.min(6, o.n - 1)) * (ACC.text > 1 ? 1.12 : 1);
    const a = Math.min(1, (o.max - o.t) * 4);
    // Que no surti de la pantalla ni en trepitgi un altre
    const w = c.w * k;
    const x = clamp(o.x, E.cam.x - E.w + w / 2 + 3, E.cam.x + E.w - w / 2 - 3);
    let y = clamp(o.y - 30 - 7 * surt(Math.min(1, o.t)), E.cam.y - E.h + 62, E.cam.y + E.h - 58);
    if (B && Math.abs(x - B.x) < 34 + w / 2 && y > B.y - 92 && y < B.y + 12) y = Math.max(B.y - 94, E.cam.y - E.h + 62); // ni que tapi el cap final: li queda a sobre
    if (Math.abs(x - h.x) < 9 + w / 2 && y > h.y - 44 && y < h.y + 10) y = h.y - 45; // ni l'heroi, ni la seva vida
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
  if (!o || (E.avis && E.avis.fusio && E.avis.fusio.id === o.id)) return; // si s'acaba de fondre, el nom ja és al rètol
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
  const [A, B] = dos(b.reaccio);
  const lletra = 12 * u * Math.min(1.15, ACC.text);
  const pas = lletra * 1.26;
  ctx.font = `600 ${lletra}px "Rebot Text", sans-serif`;
  const L = linies(ctx, tr(b.sub), W * 0.74);
  const ws = Math.max(...L.map((t) => ctx.measureText(t).width), b.peu ? ctx.measureText(tr(b.peu)).width : 0);
  const nom = tr(b.text);
  const q = Math.round(23 * u);
  const icones = q * 2 + 13 * u;
  ctx.font = '100px "Rebot Tinta", sans-serif';
  const mida = Math.min(21 * u, ((W * 0.8 - icones) * 100) / ctx.measureText(nom).width);
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const w = ctx.measureText(nom).width;
  const alt = 30 * u + (L.length + (b.peu ? 1 : 0)) * pas + 8 * u;
  const y0 = cv.height * alcada(E, b) - 22 * u;
  ctx.globalAlpha = k * out;
  planxa(ctx, u, W / 2, y0 + alt / 2, Math.max(ws, w + icones + 7 * u) + 22 * u, alt, withAlpha(B.color, 0.55));
  // Les dues menes, que s'ajunten
  const y = y0 + 18 * u;
  const x = W / 2 - (w + icones + 7 * u) / 2;
  const d = 14 * (1 - surt(k)) * u;
  ctx.drawImage(icon(A.icon, q), x - d, y - q / 2, q, q);
  ctx.drawImage(icon(B.icon, q), x + icones - q + d, y - q / 2, q, q);
  retol(ctx, '+', x + icones / 2, y, 14 * u, PAL.bone);
  const x1 = x + icones + 7 * u;
  const c = ctx.createLinearGradient(x1, 0, x1 + w, 0);
  c.addColorStop(0.1, A.color);
  c.addColorStop(0.5, '#fff8ea');
  c.addColorStop(0.9, B.color);
  retol(ctx, nom, x1, y + 0.5 * u, mida, c, 'left');
  L.forEach((t, i) => retol(ctx, t, W / 2, y0 + 40 * u + i * pas, lletra, PAL.bone, 'center', 'Rebot Text'));
  if (b.peu) retol(ctx, tr(b.peu), W / 2, y0 + 40 * u + L.length * pas, lletra, '#ffb3dc', 'center', 'Rebot Text');
  ctx.globalAlpha = 1;
}

// ---------- La cadena ----------

const TONS = [[100, '#c8a2ff'], [75, '#ff7ab8'], [50, '#ff5a4a'], [25, '#ff8a3a'], [10, '#ffc24a'], [0, '#f2e8d2']];
export const tonCadena = (n) => TONS.find(([k]) => n >= k)[1];
// A la dreta, sota de les morts: quantes en portes de seguides i el temps que et queda per fer-ne una altra. Retorna fins on arriba, o 0 si no n'hi ha
export function cadena(E, y) {
  const { ctx, cv, u } = E.v;
  const C = E.s.re.cadena;
  const F = E.cadena; // el que se n'està veient: { n, pop, fi: quan s'ha acabat }
  const n = C.n || F.n;
  if (n < 3 || (!C.n && F.fi <= 0)) return 0;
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
  if (!f) return by + 19 * u;
  const k = Math.min(1, f.t / 0.16);
  const q = Math.round(17 * u);
  const fy = by + 31 * u;
  const m = 14.5 * u * (1.5 - 0.5 * surt(k));
  const text = f.p === 'or' ? `+${f.or}` : tr(f.p === 'iman' ? 'Imant' : 'Cofre');
  ctx.globalAlpha = Math.min(1, (1.7 - f.t) * 3);
  ctx.drawImage(icon(f.p === 'or' ? 'coin' : f.p === 'iman' ? 'iman' : 'cofre', q), x - q, fy - q / 2, q, q);
  retol(ctx, text, x - q - 4 * u, fy, m, PAL.gold, 'right');
  ctx.globalAlpha = 1;
  return fy + 9 * u;
}

// ---------- El pas del temps ----------

// reac: les que s'estan veient. salts: marques que passen d'un enemic a un altre. gotes: el que vola cap a l'heroi. cadena: el que en diu el
// marcador (fi: segons que encara es veu quan s'ha acabat; fita: l'últim premi)
export const nou = () => ({ reac: [], ecos: [], esclats: [], cossos: [], salts: [], gotes: [], noms: [], cadena: { n: 0, pop: 0, fi: 0, fita: null } });
// peta(o): cada esclat d'un cap que cau, quan comença, es fa sentir
export function avanca(E, dt, peta) {
  for (const k of ['reac', 'ecos', 'esclats', 'cossos', 'salts']) {
    for (const o of E[k]) o.life += dt;
    if (E[k].some((o) => o.life >= o.max)) E[k] = E[k].filter((o) => o.life < o.max);
  }
  for (const o of E.esclats) if (o.peta && o.life >= 0) peta(o), (o.peta = 0);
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

