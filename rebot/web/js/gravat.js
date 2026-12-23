// gravat.js — les eines del dibuix dels personatges: formes tallades a ganivet, negres plens i ombra de vora dura.
// Tot es dona en llistes planes [x, y, x, y…]. Cada forma té, com a molt, tres tons: color, ombra i llum.
import { glow, rng, trace, withAlpha } from './ink.js';
import { INK, massa, tret, solta, esgarrapa } from './ploma.js';

// La gamma: grisos de carbó i os, i poc més. El color fort és només la llum de cadascun.
export const T = {
  negre: '#0d0c0f',
  carbo: '#1d1c20',
  pissarra: '#34333a',
  ferro: '#4a4a52',
  acer: '#6d6e76',
  pedra: '#7b7770',
  cendra: '#8f8a80',
  os: '#cdc5b3',
  drap: '#5b5650',
  cuir: '#4d3a2f',
  rovell: '#6b4231',
  fusta: '#4a382c',
  sang: '#7a1f22',
  llauto: '#8a6c38',
  or: '#b08a45',
  molsa: '#4a523a',
  fang: '#4b4434',
  pell: '#5a4a45',
  lila: '#4a415c',
  cel: '#46506b',
};
export const LLUM = {
  esperit: ['#5fe3f7', '#effdff'],
  brasa: ['#ff4a22', '#ffe1b8'],
  sang: ['#ff2f2f', '#ffd9cf'],
  or: ['#ffb63d', '#fff1c9'],
  lila: ['#b57bff', '#f3e6ff'],
  verd: ['#8df06a', '#f1ffdf'],
  lluna: ['#8fb4ff', '#eef4ff'],
};

export const parells = (A) => {
  const P = [];
  for (let i = 0; i < A.length; i += 2) P.push([A[i], A[i + 1]]);
  return P;
};
// La mateixa llista, reflectida
export const gira = (A) => A.map((v, i) => (i % 2 ? v : -v));

// Una peça. o.om: gruix de l'ombra automàtica (0 = sense); o.lin: gruix del contorn; inner(): el que va a dins, retallat
export function peca(c, s, A, fill, o = {}, inner) {
  const runs = solta(A, true);
  const om = o.om === undefined ? 1.5 : o.om;
  massa(c, s, runs, fill, { w: o.lin === 0 ? 0 : (o.lin || 0.62) * 1.08, gra: om > 0.45 ? 0.9 : 0, passa: o.lin && o.lin < 0.5 ? o.lin * 0.5 : undefined }, () => {
    if (om > 0) {
      // Ombra: tot el que no tapa la mateixa forma moguda cap a la llum (dalt a la dreta)
      const pts = runs.flat();
      c.beginPath();
      c.rect(-200, -200, 400, 400);
      pts.forEach(([x, y], i) => (i ? c.lineTo(x + om, y - om * 0.62) : c.moveTo(x + om, y - om * 0.62)));
      c.closePath();
      c.fillStyle = 'rgba(11,8,16,0.3)';
      c.fill('evenodd');
    }
    if (inner) inner();
  });
  return runs;
}
// Taques planes, sense contorn: ombra, llum i negre
export function taca(c, A, color, a = 1) {
  c.fillStyle = withAlpha(color, a);
  trace(c, solta(A, true).flat(), true);
  c.fill();
}
export const ombra = (c, A, a = 0.5) => taca(c, A, '#0b0810', a * 0.62);
export const claror = (c, A, a = 0.16) => taca(c, A, '#fff3dc', a);
export const negre = (c, A) => taca(c, A, T.negre);

// Traç de tinta recte i afilat
export function traç(c, s, A, w = 0.5, color = INK, a = 1, taper = true) {
  for (const r of solta(A, false, 1.2)) tret(c, r, w, s, { color, a, ini: taper ? 0.35 : 0.8, fi: taper ? 0.1 : 0.7, sec: 0 });
}
// Pal o corretja: un traç amb contorn negre i cos de color
export function pal(c, s, A, w, color, vora = 0.55) {
  const [r] = [solta(A, false, 9)[0]];
  tret(c, r, w + vora * 2, s, { ini: 0.8, fi: 0.7, sec: 0, passa: vora * 0.8 });
  tret(c, r, w, s, { color, ini: 0.8, fi: 0.7, sec: 0 });
}
// Esgarrapades d'ombra
export function ratlles(c, s, x, y, n, len, gap = 0.9, ang = 2.1, a = 0.75) {
  esgarrapa(c, s, x, y, Math.max(2, n - 1), len * 0.8, ang, gap * 0.75, a * 0.75);
}

// Escletxa de llum: una falca afilada, amb el cor blanc. Els ulls de tots són això.
export function escletxa(c, x, y, w, h, tilt, llum, halo = 1) {
  const [color, hot] = llum;
  glow(c, x, y, Math.max(w, h) * 2.1 * halo, color, 0.5);
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-w, 0);
  c.quadraticCurveTo(-w * 0.1, -h * 1.1, w, -h * 0.25);
  c.quadraticCurveTo(w * 0.15, h * 1.1, -w, 0);
  c.fill();
  c.fillStyle = hot;
  c.beginPath();
  c.moveTo(-w * 0.4, 0);
  c.quadraticCurveTo(w * 0.1, -h * 0.55, w * 0.6, -h * 0.14);
  c.quadraticCurveTo(w * 0.1, h * 0.5, -w * 0.4, 0);
  c.fill();
  c.restore();
}
// Parell d'ulls: `t` positiu, celles avall cap al nas
export function ulls(c, x, y, sep, w, h, t, llum) {
  escletxa(c, x + sep, y, w, h, -t, llum);
  c.save();
  c.translate(x - sep, y);
  c.scale(-1, 1);
  escletxa(c, 0, 0, w, h, -t, llum);
  c.restore();
}
// Punt de llum
export function brasa(c, x, y, r, llum, halo = 3.4) {
  glow(c, x, y, r * halo, llum[0], 0.6);
  c.fillStyle = llum[0];
  c.beginPath();
  c.moveTo(x, y - r * 1.25);
  c.lineTo(x + r, y);
  c.lineTo(x, y + r * 1.25);
  c.lineTo(x - r, y);
  c.fill();
  c.fillStyle = llum[1];
  c.beginPath();
  c.moveTo(x, y - r * 0.65);
  c.lineTo(x + r * 0.5, y);
  c.lineTo(x, y + r * 0.65);
  c.lineTo(x - r * 0.5, y);
  c.fill();
}
// Flama de tall: llengües punxegudes. `s` la fa bellugar
export function foc(c, s, x, y, w, h, llum, halo = 1) {
  const k = ((s % 3) - 1) * 0.12;
  glow(c, x, y - h * 0.35, h * 1.5 * halo, llum[0], 0.55);
  const f = (q) => {
    const W = w * q;
    const H = h * q;
    trace(c, solta([x - W * 0.55, y, x - W, y - H * 0.3, x - W * 0.62, y - H * 0.42, x - W * (0.7 + k), y - H * 0.72, x - W * 0.12, y - H * 0.52, x + W * (0.1 + k), y - H, x + W * 0.42, y - H * 0.5, x + W * (0.8 - k), y - H * 0.66, x + W * 0.95, y - H * 0.24, x + W * 0.5, y], true).flat(), true);
    c.fill();
  };
  c.fillStyle = llum[0];
  f(1);
  c.fillStyle = llum[1];
  f(0.5);
}
// Cadena: baules alternades
export function cadena(c, s, A, r = 0.7, color = T.acer) {
  const P = parells(A);
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(d / (r * 1.7)));
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let j = 0; j < n; j++) {
      c.save();
      c.translate(a[0] + ((b[0] - a[0]) * (j + 0.5)) / n, a[1] + ((b[1] - a[1]) * (j + 0.5)) / n);
      c.rotate(g);
      for (const [w, col] of [[0.75, INK], [0.32, color]]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.ellipse(0, 0, r, j % 2 ? r * 0.2 : r * 0.6, 0, 0, 7);
        c.stroke();
      }
      c.restore();
    }
  }
}
export { INK, glow, rng, withAlpha };
