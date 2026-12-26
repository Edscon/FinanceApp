// Pinzellades de l'Eixam: tot el que vola, talla o esclata es dibuixa com un traç de pinzell.
// Gruixut on comença, en punta on acaba, amb la vora que tremola, tinta a sota i un fil clar al mig.
import { INK } from './art.js';
import { noise1, withAlpha } from './ink.js';
import { Q } from './qualitat.js';

const TAU = Math.PI * 2;

// Com s'aprima un traç al llarg del seu recorregut (t va de 0 a 1)
export const PUNTA = (t) => (1 - t) ** 0.75; // gruixut al cap, punta a la cua
export const FULLA = (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.6; // punta als dos caps
export const COP = (t) => Math.min(1, t * 5) ** 0.6 * (1 - t) ** 0.55; // entra de cop i s'esfila

// La forma d'una pinzellada que segueix els punts P. No pinta: deixa el camí fet.
export function tras(ctx, P, w, g = FULLA, llavor = 0, tremola = 0.2) {
  const n = P.length;
  const D = [];
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : 0];
    const b = P[i < n - 1 ? i + 1 : n - 1];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const L = Math.hypot(tx, ty) || 1;
    tx /= L;
    ty /= L;
    const t = i / (n - 1);
    const gr = w * g(t);
    const e = gr * (1 + tremola * noise1(t * 5.3 + llavor, 11));
    const d = gr * (1 + tremola * noise1(t * 4.7 + llavor + 9, 23));
    if (i) ctx.lineTo(P[i][0] - ty * e, P[i][1] + tx * e);
    else ctx.moveTo(P[i][0] - ty * e, P[i][1] + tx * e);
    D.push(P[i][0] + ty * d, P[i][1] - tx * d);
  }
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(D[i * 2], D[i * 2 + 1]);
  ctx.closePath();
}

// Tres capes: tinta, color i un fil clar. `llum`: el color s'afegeix a la claror (per a tot el que brilla).
// `tinta` i `clar` es poden treure posant-hi 0 o null.
export function pinta(ctx, P, w, g, color, a, llavor = 0, { tinta = 0.55, clar = '#ffffff', clarA = 0.9, llum = false, tremola = 0.2, vora = 0.9, fons = INK } = {}) {
  if (a <= 0.01 || w <= 0.02) return;
  if (Q.menys) clar = null; // amb menys detalls, sense el fil clar
  if (tinta > 0) {
    tras(ctx, P, w + vora, g, llavor, tremola);
    ctx.fillStyle = withAlpha(fons, tinta * a);
    ctx.fill();
  }
  if (llum) ctx.globalCompositeOperation = 'lighter';
  tras(ctx, P, w, g, llavor, tremola);
  ctx.fillStyle = withAlpha(color, a);
  ctx.fill();
  if (clar) {
    tras(ctx, P, w * 0.38, g, llavor + 3, tremola);
    ctx.fillStyle = withAlpha(clar, Math.min(1, a * clarA));
    ctx.fill();
  }
  if (llum) ctx.globalCompositeOperation = 'source-over';
}

// El rastre que deixa una cosa que vola cap a `an`: surt de (x, y) i s'esfila cap enrere
export function estela(ctx, x, y, an, llarg, w, color, a = 0.8, llavor = 0, o) {
  const c = Math.cos(an);
  const s = Math.sin(an);
  const P = [];
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const m = noise1(t * 2.3 + llavor, 5) * w * 0.55 * t; // la cua es mou una mica
    P.push([x - c * llarg * t - s * m, y - s * llarg * t + c * m]);
  }
  pinta(ctx, P, w, PUNTA, color, a, llavor, o);
}

// Punts d'un arc de cercle (o d'el·lipse, si ry no és rx)
export function arcP(cx, cy, rx, ry, a0, a1, pas = 5) {
  const n = Math.max(4, Math.min(26, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / pas)));
  const P = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return P;
}

// Una pinzellada en arc, de a0 a a1
export function arc(ctx, cx, cy, rx, ry, a0, a1, w, g, color, a, llavor, o) {
  pinta(ctx, arcP(cx, cy, rx, ry, a0, a1), w, g, color, a, llavor, o);
}

// Un anell fet a pinzell: tres traços que no arriben a tocar-se i que se separen a mesura que s'obre.
// k: 0 quan neix, 1 quan s'ha desfet.
export function anell(ctx, x, y, r, k, color, w, llavor = 0, llum = false, forca = 1) {
  const a = (1 - k) ** 1.1 * forca;
  if (a <= 0.02 || r <= 0.5) return;
  const tros = (TAU / 3) * (0.94 - 0.5 * k);
  const gruix = Math.max(0.25, w * (1 - 0.65 * k));
  for (let i = 0; i < 3; i++) {
    const a0 = llavor * 2.4 + (i * TAU) / 3 + noise1(llavor + i * 3.1, 7) * 0.3 + k * 0.5;
    arc(ctx, x, y, r, r, a0, a0 + tros * (0.82 + 0.18 * noise1(llavor * 1.7 + i, 9)), gruix, COP, color, a, llavor + i * 7, { llum, tinta: llum ? 0.3 : 0.55, clar: llum ? '#ffffff' : null, vora: 0.7 });
  }
}

// Un cèrcol sencer fet a pinzell: per fora tremola una mica i per dins fa onades, i així el gruix canvia tot el volt. No pinta: deixa el camí fet, i s'omple
// amb 'evenodd'. `mes`: de més a cada costat, per a la tinta.
export function cercol(ctx, x, y, r, w, llavor = 0, mes = 0, ky = 1) {
  const n = Math.max(56, Math.min(120, Math.round(r * 1.1)));
  const ona = (an) => 0.5 * Math.sin(an * 5 + llavor) + 0.3 * Math.sin(an * 9 - llavor * 2.3) + 0.2 * Math.sin(an * 14 + llavor * 1.7);
  ctx.beginPath();
  for (const dins of [0, 1]) {
    for (let i = 0; i <= n; i++) {
      const an = (i * TAU) / n;
      const q = Math.max(0.1, dins ? r - w * (0.72 + 0.6 * ona(an + 1.3)) - mes : r + w * 0.22 * ona(an) + mes);
      if (i) ctx.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q * ky);
      else ctx.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q * ky);
    }
    ctx.closePath();
  }
}

// Un llampec de (x0, y0) a (x1, y1): fa ziga-zaga i canvia a cada instant (`t`)
export function llamp(ctx, x0, y0, x1, y1, w, color, a, llavor = 0, t = 0, o) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = -(y1 - y0) / L;
  const ny = (x1 - x0) / L;
  const n = Math.max(3, Math.min(12, Math.round(L / 8)));
  const amp = Math.min(5.5, L * 0.16);
  const P = [];
  for (let i = 0; i <= n; i++) {
    const q = i / n;
    // Als extrems no es mou: surt d'on surt i arriba on arriba
    const m = i && i < n ? noise1(i * 1.9 + Math.floor(t) * 7.3 + llavor, 3) * amp : 0;
    P.push([x0 + (x1 - x0) * q + nx * m, y0 + (y1 - y0) * q + ny * m]);
  }
  pinta(ctx, P, w, (q) => 0.55 + 0.45 * Math.sin(Math.PI * q), color, a, llavor, { llum: true, tinta: 0.5, tremola: 0.35, ...o });
}

// Una esquerda a terra: surt de (x, y) cap a `an`, fa colzes, treu una branca i acaba en punta.
// Sota la tinta hi va un caire clar, com si el tall tingués gruix.
export function esquerdaP(x, y, an, llarg, llavor = 0) {
  const P = [[x, y]];
  let px = x;
  let py = y;
  const n = 6;
  for (let i = 1; i <= n; i++) {
    const d = an + noise1(i * 2.7 + llavor, 13) * 0.95;
    const pas = (llarg / n) * (0.7 + 0.6 * (0.5 + 0.5 * noise1(i * 1.3 + llavor, 17)));
    px += Math.cos(d) * pas;
    py += Math.sin(d) * pas * 0.82;
    P.push([px, py]);
  }
  const j = noise1(llavor, 19) > 0 ? 3 : 2;
  const b = an + (noise1(llavor + 4, 21) > 0 ? 1 : -1) * (0.75 + 0.3 * noise1(llavor + 7, 23));
  const Q = [P[j]];
  for (let i = 1; i <= 3; i++) Q.push([P[j][0] + Math.cos(b + noise1(i + llavor, 29) * 0.5) * llarg * 0.12 * i, P[j][1] + Math.sin(b + noise1(i + llavor, 29) * 0.5) * llarg * 0.1 * i]);
  return [P, Q];
}
export function esquerda(ctx, x, y, an, llarg, w, a, llavor = 0) {
  const [P, Q] = esquerdaP(x, y, an, llarg, llavor);
  for (const [T, g] of [[P, w], [Q, w * 0.62]]) {
    ctx.save();
    ctx.translate(0.45, 0.6);
    tras(ctx, T, g, PUNTA, llavor, 0.3);
    ctx.fillStyle = withAlpha('#c9c4d2', a * 0.28);
    ctx.fill();
    ctx.restore();
    tras(ctx, T, g, PUNTA, llavor, 0.3);
    ctx.fillStyle = withAlpha(INK, a);
    ctx.fill();
  }
}

// Una punxa que surt de (x, y) cap a `an`: base ampla, punta fina, amb tinta i un caire clar
export function punxa(ctx, x, y, an, llarg, w, color, a, llavor = 0) {
  const c = Math.cos(an);
  const s = Math.sin(an);
  const P = [];
  for (let i = 0; i <= 4; i++) P.push([x + (c * llarg * i) / 4, y + (s * llarg * i) / 4]);
  pinta(ctx, P, w, (t) => (1 - t) ** 1.15, color, a, llavor, { tinta: 0.85, clar: '#ffffff', tremola: 0.08, vora: 1 });
}
