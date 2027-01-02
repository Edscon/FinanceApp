// eixam-minicaps-dibuix.js — L'Eixam: com es veuen els minicaps (les regles són a eixam-minicaps.js).
//
// El Gegant que gira com una baldufa, el coll que s'estira de la Cucafera, i el Drac encès i després apagat. El que és perillós va en vermell a terra, com a tot arreu.
import { FOES, MINICAP } from './eixam-dades.js';
import { abast } from './eixam-minicaps.js';
import { drawSprite, PAL, INK } from './art.js';
import { avis, lluir, escala } from './eixam-dibuix.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suau = (k) => k * k * (3 - 2 * k);
// En unitats del dibuix, des dels peus i mirant a la dreta: d'on li surt el coll a la Cucafera, on té la punta del morro quan camina, i per on s'agafa el coll a
// cada dibuix del cap (des de la punta del morro); i on té el Drac els coets
const BOCA = [6.2, 17];
const CASA = [14.9, 27.5];
const NUCA = { cucafera_cap: [-5.5, 13.4], cucafera_mos: [-2.9, 12.8] };
const COETS = [[-14, 38], [11.5, 39], [13, 41], [-13, 15]];

// Si ara fa cara d'atacar. La Cucafera, quan té el coll fora, es dibuixa sense cap
export const ataca = (e, d) => (d.ai === 'queixala' ? !!e.cap : e.st === 'avis' || e.st === d.ai || (e.st === 'brama' && crida(e) > 0));

// El bram: primer agafa aire (de -1 a 0) i després el deixa anar (de 0 a 1)
const crida = (e) => {
  const k = 1 - e.wait / MINICAP.crida.T;
  return k < 0.45 ? k / 0.45 - 1 : (k - 0.45) / 0.55;
};

// L'angle del gir del Gegant: acaba sempre de cara, i perd el vol al mateix ritme que els seus passos
const volta = (e) => 10.5 * (e.wait < 0.7 ? 0.3 * e.wait + (e.wait * e.wait) / 2 : 0.455 + (e.wait - 0.7));
// Com es deforma el cos: [amplada, alçada que puja, inclinació]
export function cos(e, d, time) {
  if (e.st === 'brama') {
    const k = crida(e);
    if (ACC.calm) return [1, 0, 0];
    if (k < 0) return [1 + 0.07 * suau(k + 1), 0, -0.1 * suau(k + 1) * e.face]; // s'infla i es tira enrere
    const f = Math.min(1, k * 7) * (1 - k * k); // i de cop, endavant i tremolant
    return [1.07 - 0.13 * f + Math.sin(time * 60) * 0.025 * f, 3.4 * f, (0.15 * f - 0.1 * Math.max(0, 1 - k * 7)) * e.face];
  }
  if (e.st !== 'balla' || ACC.calm) return [1, 0, e.st === 'balla' ? Math.sin(time * 5) * 0.09 : 0];
  const c = Math.cos(volta(e));
  return [(c < 0 ? -1 : 1) * Math.max(0.3, Math.abs(c)), Math.abs(Math.sin(volta(e))) * 1.8, Math.sin(volta(e) * 0.5) * 0.07];
}

// Els avisos de terra
export function terra(E, e, d) {
  const { ctx } = E.v;
  const k = e.st === 'avis' ? 1 - e.wait / d.avis : 1;
  const r = abast(e, d);
  if (r) avis(ctx, e.x, e.y, r, k, E.time);
  else if (e.st === 'avis' && d.ai === 'traca') avis(ctx, e.x, e.y, 17, k, E.time);
}

// On té el cap la Cucafera mentre el coll és fora: la punta del morro (x, y i, des de terra, z) i el dibuix que toca
function testa(e, d) {
  const q = d.queixala;
  const c = e.cap;
  const m = escala(d);
  const casa = [e.x + e.face * CASA[0] * m, e.y, CASA[1] * m];
  const va = (a, b, k) => a + (b - a) * k;
  if (e.st === 'torna') {
    const k = suau(clamp(1 - e.wait / q.torna, 0, 1));
    return { nom: 'cucafera_cap', x: va(c.x, casa[0], k), y: va(c.y, casa[1], k), z: va(0, casa[2], k) + Math.sin(k * Math.PI) * 10 };
  }
  const k = e.st === 'queixala' ? (q.cada - e.wait) / q.T : 1;
  if (k >= 1) return { nom: 'cucafera_mos', x: c.x, y: c.y, z: 0 };
  // Puja, es posa a sobre d'on mossegarà, s'hi està un instant i cau
  const [x0, y0, z0] = e.n === 1 ? casa : [c.x0, c.y0, 0];
  const v = suau(clamp(k / 0.64, 0, 1));
  const dalt = va(z0, 33, suau(clamp(k / 0.45, 0, 1)));
  return { nom: 'cucafera_cap', x: va(x0, c.x, v), y: va(y0, c.y, v), z: k < 0.76 ? dalt : 33 * (1 - ((k - 0.76) / 0.24) ** 2) };
}

// El coll: una manxa de lona i fusta que fa arc entre el cos i el cap
function coll(E, e, d, q) {
  const { ctx } = E.v;
  const m = escala(d);
  const f = e.face;
  const [nx, ny] = NUCA[q.nom];
  const x0 = e.x + f * BOCA[0] * m;
  const y0 = e.y - BOCA[1] * m;
  const x3 = q.x + f * nx * m;
  const y3 = q.y - q.z - ny * m;
  const a = 8 + Math.hypot(x3 - x0, y3 - y0) * 0.4;
  const [x1, y1, x2, y2] = [x0 + f * a * 0.25, y0 - a, x3 - f * a * 0.42, y3 - a * 0.8];
  const P = [];
  let L = 0;
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const u = 1 - t;
    const [A, B, C, D] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    const p = [A * x0 + B * x1 + C * x2 + D * x3, A * y0 + B * y1 + C * y2 + D * y3, 0];
    if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
    p[2] = L;
    P.push(p);
  }
  ctx.save();
  ctx.lineJoin = 'round';
  for (const [w, color] of [[5.2 * m + 2.6, PAL.gold], [5.2 * m + 1.3, INK], [4.2 * m, '#6c6e4c']]) {
    ctx.beginPath();
    P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  ctx.restore();
  const n = clamp(Math.round(L / 4.4), 2, 20);
  const sy = clamp(L / n / (3.24 * m), 0.8, 2.6);
  let j = 1;
  for (let i = 0; i < n; i++) {
    const l = ((i + 0.5) / n) * L;
    while (j < 26 && P[j][2] < l) j++;
    const [A, B] = [P[j - 1], P[j]];
    const t = (l - A[2]) / (B[2] - A[2] || 1);
    drawSprite(ctx, 'cucafera_coll', A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, { res: E.res, scale: m, sy, flip: i % 2 === 1, rot: Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2 });
  }
}
function cap(E, e, d, q) {
  const { ctx } = E.v;
  const tira = e.daze > 0 && !ACC.calm ? Math.sin(E.time * 15) * 0.05 * clamp(e.daze, 0.3, 1) : 0; // estirant per desclavar-lo
  drawSprite(ctx, q.nom, q.x, q.y - q.z, { res: E.res, scale: escala(d), flip: e.face < 0, rot: tira, outline: PAL.gold, tint: e.flash > 0 ? '#ffffff' : null, tintA: e.flash * 3 });
}

const queden = (E, dins) => E.forts.filter((e) => !e.dead && FOES[e.type].mini && dins(e, 100));
// L'ombra del cap, a terra: com més a prop de caure, més grossa
export function ombres(E, dins, f) {
  for (const e of queden(E, dins)) {
    if (!e.cap) continue;
    const q = testa(e, FOES[e.type]);
    f(q.x, q.y, 9 - 0.14 * q.z);
  }
}
// El que té volum, a la llista de l'escena
export function ordena(E, L, dins) {
  const posa = (y, f) => L.push([y, 20, f]);
  for (const e of queden(E, dins)) {
    const d = FOES[e.type];
    if (e.cap) {
      const q = testa(e, d);
      posa(q.y, () => cap(E, e, d, q));
      posa(Math.max(e.y + 0.1, q.y - 0.1), () => coll(E, e, d, q));
    }
    if (e.st === 'balla' && !ACC.calm) {
      // Els braços que escombren: un arc per la maça i un altre per la mà, mig per darrere i mig per davant
      const { ctx } = E.v;
      const m = escala(d);
      const g = Math.PI - e.face * volta(e);
      const forca = Math.min(1, 0.25 + e.wait);
      for (const [mig, h, color, w] of [[0, 37, '#ffd06a', 5], [Math.PI, 27, '#e2574f', 4]]) {
        const a = g + mig;
        const arc = () => PZ.arc(ctx, e.x, e.y - h * m, d.balla.r, 8.5, a, a - e.face * 1.7, w, PZ.COP, color, 0.85 * forca, e.id + mig, { tinta: 0.6, clar: '#fff6dc', vora: 1.2 });
        posa(e.y + (Math.sin(a - e.face * 0.6) > 0 ? 0.2 : -0.2), arc);
      }
    }
  }
}
// La claror que fan
export function llums(E, dins) {
  const { ctx } = E.v;
  for (const e of queden(E, dins)) {
    const d = FOES[e.type];
    const m = escala(d);
    if (e.cap && !(e.daze > 0)) {
      const q = testa(e, d);
      lluir(ctx, q.x - e.face * 4 * m, q.y - q.z - 8 * m, 13, '#9dff5e', 0.6);
    } else if (d.ai === 'traca' && ataca(e, d)) {
      const crema = e.st === 'traca' ? 1 : 1 - e.wait / d.avis;
      lluir(ctx, e.x, e.y - 22, 46 + noise1(E.time * 9, e.id) * 4, '#ff7a2a', 0.42 * crema);
      COETS.forEach(([x, y], i) => lluir(ctx, e.x + e.face * x * m, e.y - y * m, (9 + noise1(E.time * 13, i) * 3) * (0.5 + 0.5 * crema), '#ffd98a', 0.8));
    }
  }
}
// Quantes ones del bram ja han sortit de cada minicap (només brama un cop)
const ones = new WeakMap();
// Les espurnes dels coets mentre crema, el fum quan ja no li'n queda i la pols que aixeca el Gegant
export function avanca(E, dt) {
  const { fx, cam } = E;
  if (fx.parts.length > 180) return;
  for (const e of E.forts) {
    const d = FOES[e.type];
    if (e.dead || !d.mini || Math.abs(e.x - cam.x) > E.w + 30 || Math.abs(e.y - cam.y) > E.h + 50) continue;
    const m = escala(d);
    const n = ones.get(e) || 0;
    if (e.st === 'brama' && n < 3 && crida(e) >= 0.2 * n) {
      // Tres ones que li surten de la boca, i la pols que aixeca
      fx.rings.push({ x: e.x + e.face * 9 * m, y: e.y - 26 * m, r0: 8, r1: 64 + 16 * n, color: '#ffe2b8', life: 0, max: 0.42, w: 2.6, light: false, s: 7 * n });
      FX.dust(fx, e.x, e.y + 2, 4, TERRA[E.s.nit], 70);
      FX.shake(fx, 1.6);
      ones.set(e, n + 1);
    }
    if (e.st === 'balla' && Math.random() < dt * 26) FX.dust(fx, e.x + (Math.random() - 0.5) * 20, e.y + Math.random() * 3, 1, '#8f8b96', 34);
    if (d.ai !== 'traca') continue;
    const [x, y] = COETS[Math.floor(Math.random() * 4)];
    if (ataca(e, d) && Math.random() < dt * 34) FX.sparks(fx, e.x + e.face * x * m, e.y - y * m, 2, '#ffd98a', 80);
    else if (e.daze > 0 && Math.random() < dt * 14) FX.dust(fx, e.x + e.face * x * m, e.y - y * m, 1, '#6f6a74', 16, -Math.PI / 2, 0.9);
  }
}

// El que fan, en so i en efectes. Torna true si l'esdeveniment és d'un minicap
const TERRA = { cementiri: '#8f8b96', panta: '#5a6a3e', farga: '#5a3a30', vila: '#6b5f68', geoda: '#5a4e74', arena: '#8a7358' };
export function senyal(E, ev, { anell, so }) {
  const { fx } = E;
  switch (ev.t) {
    case 'avis':
      if (!FOES[ev.type] || !FOES[ev.type].mini) return false;
      so(ev.type === 'gegant' ? 'gralla' : ev.type === 'cucafera' ? 'queixals' : ev.type === 'talp' ? 'enclusa' : 'metxa');
      return true;
    case 'brama':
      if (!FOES[ev.type] || !FOES[ev.type].mini) return false;
      so('tornen');
      return true;
    case 'criden':
      FX.shake(fx, 2.2);
      so('roots');
      return true;
    case 'balla':
    case 'queixala':
      so(ev.t === 'balla' ? 'tabal' : 'manxa');
      return true;
    case 'volta':
      so('molinet', 0.2);
      return true;
    case 'traca':
      FX.shake(fx, 1.2);
      return true;
    case 'salva':
      anell(ev.x, ev.y - 5, 6, 26, '#ffb35a', 0.34, 2.4, true);
      FX.sparks(fx, ev.x, ev.y - 8, 10, '#ffd98a', 150);
      FX.shake(fx, 1);
      so('petard', 0.1);
      return true;
    case 'rendit':
      FX.dust(fx, ev.x, ev.y, 9, TERRA[E.s.nit], 46);
      so('esbufec');
      return true;
    case 'cau':
      if (ev.k !== 'mos') return false;
      anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.25, '#b7e36a', 0.36, 2.4, true);
      FX.splat(fx, ev.x, ev.y - 2, 9, 90, null, undefined, '#3c4a2a');
      FX.dust(fx, ev.x, ev.y, 7, TERRA[E.s.nit], ev.r * 3);
      FX.shake(fx, 2);
      so('queixal', 0.1);
      return true;
    default:
      return false;
  }
}
