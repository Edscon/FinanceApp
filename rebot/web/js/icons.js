// icons.js — icones de la interfície dibuixades a tinta, com la resta del joc.
// Cada icona es dibuixa en una caixa de 16×16 unitats centrada a (0,0).
import { FUSIONS } from './relics.js';
import { shape as inkShape, stroke, oval, PAL, glow, ember } from './art.js';

// Les icones fan servir la mateixa línia fina que els personatges
const LINE = 0.66;
const shape = (c, pts, o = {}) => inkShape(c, pts, o.line ? { ...o, line: o.line * LINE } : o);

const HEART = [[0, 5.8, 1], [-5.9, 0.4], [-6.2, -3.3], [-3.4, -5.5], [0, -3, 1], [3.4, -5.5], [6.2, -3.3], [5.9, 0.4]];

function heart(c, fill) {
  shape(c, HEART, { fill: '#17151b', line: 0, shade: 0, light: 0, brush: 0 });
  if (fill > 0) {
    c.save();
    c.beginPath();
    c.rect(-8, -8, fill >= 1 ? 16 : 8, 16);
    c.clip();
    shape(c, HEART, { fill: '#d9353f', line: 0, shade: 0.45, light: 0.4, brush: 3, seed: 4 });
    c.restore();
  }
  shape(c, HEART, { fill: null, line: 1.15, seed: 2 });
  if (fill > 0) stroke(c, [[-3.9, -2.6], [-3, -3.6], [-1.9, -3.5]], { w: 0.8, color: '#ffd9d2', alpha: 0.85, seed: 5 });
}

const STEEL = '#aeb4bf';
const WOOD = '#765a45';
const flat = { shade: 0, light: 0, brush: 0 };
// Traç de color amb vora de tinta
const line2 = (c, P, w, color, seed = 3) => {
  stroke(c, P, { w: w + 0.85, seed, taper: false });
  stroke(c, P, { w, seed, color, taper: false });
};
const star = (n, r0, r1, rot = -Math.PI / 2) => {
  const P = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const r = i % 2 ? r1 : r0;
    P.push([Math.cos(a) * r, Math.sin(a) * r, 1]);
  }
  return P;
};

const DEFS = {
  heart: (c) => heart(c, 1),
  heartHalf: (c) => heart(c, 0.5),
  heartEmpty: (c) => heart(c, 0),
  coin: (c) => {
    shape(c, oval(0, 0, 5.6, 6, 3, 0.03, 12), { fill: PAL.gold, line: 1.15, seed: 3, shade: 0.5, light: 0.4, brush: 2 });
    shape(c, oval(0, 0, 3.4, 3.8, 4, 0.03, 10), { fill: null, line: 0.5, seed: 6 });
    stroke(c, [[0, -1.9], [0, 1.9]], { w: 0.9, seed: 7, taper: false });
  },
  // Espurna: la moneda que es conserva entre partides
  spark: (c) => {
    glow(c, 0, 0, 8, PAL.spirit, 0.45);
    shape(c, star(4, 6.4, 2.2), { fill: PAL.spirit, line: 1, seed: 3, shade: 0.25, light: 0.5, brush: 0 });
    shape(c, star(4, 2.8, 1), { fill: PAL.spiritHot, line: 0, ...flat });
  },
  stun: (c) => {
    stroke(c, [[0, 0], [1.6, -1], [1.4, -3], [-1, -3.6], [-3.4, -1.6], [-3, 2], [0.4, 4], [4, 2.6], [5.2, -1]], { w: 1.2, color: PAL.bone, seed: 3, taper: false });
  },
  skull: (c) => skull(c),

  // --- Tipus de sala (es veuen a les portes) ---
  combat: (c) => {
    line2(c, [[-5, 5.4], [4.6, -5.4]], 1.5, STEEL, 3);
    line2(c, [[5, 5.4], [-4.6, -5.4]], 1.5, STEEL, 4);
    line2(c, [[-5.6, 2.2], [-2.6, 5]], 1, WOOD, 5);
    line2(c, [[5.6, 2.2], [2.6, 5]], 1, WOOD, 6);
  },
  hard: (c) => skull(c),
  elite: (c) => {
    shape(c, [[-3.6, -3.6], [-6.6, -5, 1], [-6.2, -7.6, 1], [-2.6, -5.4]], { fill: PAL.bone, line: 0.9, seed: 7, shade: 0.4, brush: 0 });
    shape(c, [[3.6, -3.6], [6.6, -5, 1], [6.2, -7.6, 1], [2.6, -5.4]], { fill: PAL.bone, line: 0.9, seed: 8, shade: 0.4, brush: 0 });
    skull(c, 0, 1, PAL.ember);
  },
  cofre: (c) => {
    shape(c, [[-6, 5.4, 1], [-6.2, -0.4, 1], [6.2, -0.4, 1], [6, 5.4, 1]], { fill: '#62483a', line: 1, seed: 3, shade: 0.45, brush: 2 });
    shape(c, [[-6.6, -0.2, 1], [-6.2, -3.6], [-3, -5.8], [3, -5.8], [6.2, -3.6], [6.6, -0.2, 1]], { fill: WOOD, line: 1, seed: 4, shade: 0.4, light: 0.25, brush: 2 });
    shape(c, oval(0, 0.6, 1.5, 1.8, 5, 0.05, 8), { fill: PAL.gold, line: 0.6, seed: 5, ...flat });
  },
  botiga: (c) => DEFS.coin(c),
  font: (c) => {
    glow(c, 0, 1, 8, PAL.spirit, 0.4);
    shape(c, [[0, -6.6, 1], [4.6, 0.6], [3.2, 4.8], [0, 6.2], [-3.2, 4.8], [-4.6, 0.6]], { fill: PAL.spirit, line: 1.05, seed: 3, shade: 0.3, light: 0.5, brush: 0 });
    stroke(c, [[-2.2, 1.4], [-1.6, 3.4]], { w: 0.8, color: PAL.spiritHot, seed: 4 });
  },
  // Repte: un rellotge de sorra
  repte: (c) => {
    line2(c, [[-4.6, -6.2], [4.6, -6.2]], 1.3, WOOD, 3);
    line2(c, [[-4.6, 6.2], [4.6, 6.2]], 1.3, WOOD, 4);
    shape(c, [[-3.8, -5.6, 1], [3.8, -5.6, 1], [0.7, 0], [3.8, 5.6, 1], [-3.8, 5.6, 1], [-0.7, 0]], { fill: PAL.bone, line: 0.9, seed: 5, shade: 0.3, brush: 0 });
    shape(c, [[-2.6, 5, 1], [0, 1.6], [2.6, 5, 1]], { fill: PAL.gold, line: 0.4, seed: 6, ...flat });
    shape(c, [[-2, -4.6, 1], [2, -4.6, 1], [0, -2.2]], { fill: PAL.gold, line: 0.4, seed: 7, ...flat });
  },
  // Maleïda: una calavera amb flama violeta
  maleida: (c) => {
    glow(c, 0, -1, 9, '#b06cff', 0.45);
    shape(c, [[-2.4, -4.2], [-4.4, -7.4, 1], [-1.6, -6.4], [0, -9, 1], [1.6, -6.4], [4.4, -7.4, 1], [2.4, -4.2]], { fill: '#b06cff', line: 0.8, seed: 7, shade: 0.2, light: 0.4, brush: 0 });
    skull(c, 0, 1.2, '#d9b8ff');
  },
  // Altar: una llosa amb una gota vermella a sobre
  altar: (c) => {
    glow(c, 0, -3, 8, '#ff5a6e', 0.4);
    shape(c, [[-6.2, 6.2, 1], [-6.4, 3.8, 1], [6.4, 3.8, 1], [6.2, 6.2, 1]], { fill: '#4c4a53', line: 0.9, seed: 3, shade: 0.3, brush: 0 });
    shape(c, [[-2.4, 3.8, 1], [-2, 1.2, 1], [2, 1.2, 1], [2.4, 3.8, 1]], { fill: PAL.stone, line: 0.9, seed: 4, shade: 0.3, brush: 0 });
    shape(c, [[-5.4, 1.2, 1], [-5.6, -0.8, 1], [5.6, -0.8, 1], [5.4, 1.2, 1]], { fill: PAL.stone, line: 0.9, seed: 5, shade: 0.25, light: 0.2, brush: 0 });
    shape(c, [[0, -7.4, 1], [2.6, -3.6], [1.6, -1.6], [0, -1.2], [-1.6, -1.6], [-2.6, -3.6]], { fill: '#ff5a6e', line: 0.8, seed: 6, shade: 0.2, light: 0.5, brush: 0 });
  },
  cap: (c) => {
    glow(c, 0, 0, 9, PAL.ember, 0.35);
    shape(c, [[-6.2, 4.4, 1], [-6.8, -3.4, 1], [-3.2, 0.2, 1], [0, -5.8, 1], [3.2, 0.2, 1], [6.8, -3.4, 1], [6.2, 4.4, 1]], { fill: PAL.gold, line: 1.1, seed: 3, shade: 0.45, light: 0.35, brush: 2 });
    stroke(c, [[-5.8, 2.2], [5.8, 2.2]], { w: 0.6, seed: 4, taper: false });
    shape(c, oval(0, -0.4, 1.1, 1.2, 5, 0.05, 6), { fill: PAL.ember, line: 0.4, seed: 5, ...flat });
  },
  next: (c) => {
    line2(c, [[-6, -4.6], [-2, -4.6], [-2, -0.6], [2, -0.6], [2, 3.4], [6, 3.4]].map((p) => [p[0], p[1], 1]), 1.3, PAL.bone, 3);
    line2(c, [[3.4, -5.4], [5.8, -2.6]], 1, PAL.spirit, 4);
    line2(c, [[3.4, -2.6], [5.8, -2.6], [5.8, -5.2]].map((p) => [p[0], p[1], 1]), 1, PAL.spirit, 5);
  },

  // --- Relíquies ---
  pedra: (c) => {
    shape(c, [[-6.4, 2.2, 1], [-3.2, -3.2, 1], [6.2, -5, 1], [4.2, 1.2, 1], [-2.4, 5.2, 1]], { fill: PAL.stone, line: 1.05, seed: 3, shade: 0.5, light: 0.25, brush: 3 });
    stroke(c, [[-3.2, -3.2], [-2.2, 1.6], [4.2, 1.2]], { w: 0.5, seed: 4, alpha: 0.7 });
    for (const [x, y, dx, dy] of [[2.4, -6.4, 1.6, -1.2], [5.6, -6.6, 0.6, -1.6], [6.8, -3.4, 1.4, -0.4]]) stroke(c, [[x, y], [x + dx, y + dy]], { w: 0.8, color: PAL.gold, seed: 5 + x });
  },
  oli: (c) => {
    shape(c, [[-1.5, -3, 1], [-1.5, -6.4, 1], [1.5, -6.4, 1], [1.5, -3, 1]], { fill: PAL.pale, line: 0.9, seed: 3, shade: 0.3, brush: 0 });
    shape(c, oval(0, 1.6, 4.6, 4.8, 4, 0.04, 10), { fill: '#d0913a', line: 1.05, seed: 4, shade: 0.45, light: 0.4, brush: 2 });
    stroke(c, [[-2.4, 0], [-2.6, 2.4]], { w: 0.8, color: '#ffe6b0', seed: 5 });
  },
  molla: (c) => line2(c, [[-4.6, 5.6, 1], [4.6, 3.4, 1], [-4.6, 1.2, 1], [4.6, -1, 1], [-4.6, -3.2, 1], [4.6, -5.6, 1]], 1.4, STEEL, 3),
  cor: (c) => {
    shape(c, HEART, { fill: '#a6dbe8', line: 1.1, seed: 2, shade: 0.35, light: 0.5, brush: 1 });
    stroke(c, [[-3.9, -2.6], [-3, -3.6], [-1.9, -3.5]], { w: 0.8, color: '#ffffff', alpha: 0.9, seed: 5 });
    stroke(c, [[1, -1], [2.4, 1.4], [1.4, 3]], { w: 0.4, seed: 6, alpha: 0.6 });
  },
  bossa: (c) => {
    shape(c, oval(3.4, -4.4, 2.2, 2.4, 7, 0.04, 8), { fill: PAL.gold, line: 0.8, seed: 7, shade: 0.4, light: 0.3, brush: 0 });
    shape(c, [[-5, 5.2], [-6, 0.4], [-3, -2.8], [-2.2, -5, 1], [2.2, -5, 1], [3, -2.8], [6, 0.4], [5, 5.2], [0, 6.2]], { fill: WOOD, line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    stroke(c, [[-3, -2.8], [0, -2.2], [3, -2.8]], { w: 0.8, seed: 4, color: PAL.bone, taper: false });
  },
  mussol: (c) => {
    shape(c, oval(0, 0.6, 6.2, 5.2, 3, 0.04, 12), { fill: PAL.bone, line: 1.05, seed: 3, shade: 0.4, light: 0.2, brush: 2 });
    shape(c, oval(0, 0.6, 3.4, 3.4, 4, 0.03, 10), { fill: PAL.gold, line: 0.7, seed: 4, shade: 0.3, light: 0.3, brush: 0 });
    shape(c, oval(0, 0.6, 1.5, 1.5, 5, 0.03, 8), { fill: PAL.ink, line: 0, ...flat });
    stroke(c, [[-6.4, -4.4], [-2.4, -5.6], [0, -4.2]], { w: 1, seed: 6 });
    stroke(c, [[6.4, -4.4], [2.4, -5.6], [0, -4.2]], { w: 1, seed: 7 });
  },
  guant: (c) => {
    shape(c, [[-3.6, 6.4, 1], [-3.6, 3, 1], [3.6, 3, 1], [3.6, 6.4, 1]], { fill: '#5d6068', line: 0.9, seed: 3, shade: 0.4, brush: 0 });
    shape(c, [[-5, 3.2], [-5.4, -2], [-4, -5.6], [4, -5.6], [5.4, -2], [5, 3.2]], { fill: STEEL, line: 1.05, seed: 4, shade: 0.5, light: 0.3, brush: 3 });
    for (const x of [-2.4, 0, 2.4]) stroke(c, [[x, -5.2], [x, -1.6]], { w: 0.5, seed: 5 + x, alpha: 0.8, taper: false });
    stroke(c, [[-5, -1.4], [5, -1.4]], { w: 0.5, seed: 9, alpha: 0.8, taper: false });
  },
  botes: (c) => {
    shape(c, [[-3.4, -6.4, 1], [2, -6.4, 1], [2.2, -0.6], [6.4, 1.6], [6.4, 5, 1], [-3.4, 5, 1]], { fill: '#6c5a40', line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    stroke(c, [[-3.4, 3.2], [6.4, 3.2]], { w: 0.7, seed: 4, taper: false });
    stroke(c, [[-3.4, -4.4], [2, -4.4]], { w: 0.5, seed: 5, alpha: 0.7, taper: false });
  },
  fona: (c) => {
    line2(c, [[0, 6.6], [0, 0.4]], 1.7, WOOD, 3);
    line2(c, [[0, 0.6], [-4.4, -5.6]], 1.5, WOOD, 4);
    line2(c, [[0, 0.6], [4.4, -5.6]], 1.5, WOOD, 5);
    stroke(c, [[-4.4, -5.6], [0, -1.8], [4.4, -5.6]], { w: 0.9, color: PAL.bone, seed: 6, taper: false });
  },
  bena: (c) => {
    c.save();
    c.rotate(-0.6);
    shape(c, [[-7, -2.4], [7, -2.4], [7, 2.4], [-7, 2.4]], { fill: PAL.bone, line: 1.05, seed: 3, shade: 0.35, light: 0.2, brush: 2 });
    shape(c, [[-2.2, -2.2, 1], [2.2, -2.2, 1], [2.2, 2.2, 1], [-2.2, 2.2, 1]], { fill: PAL.pale, line: 0.5, seed: 4, ...flat });
    c.restore();
    for (const [x, y] of [[-0.8, -0.2], [0.6, 0.8], [0.4, -1]]) shape(c, oval(x, y, 0.4, 0.4, 5, 0, 5), { fill: PAL.ink, line: 0, ...flat });
  },
  orbes: (c) => {
    stroke(c, [[-6, 1.4], [0, 3.4], [6, 1.4], [5.6, -1.2], [0, -2.6], [-5.6, -1.2], [-6, 1.4]], { w: 0.7, color: PAL.spirit, seed: 3, alpha: 0.7, taper: false });
    shape(c, [[-2.4, 4.4], [-2.8, -0.6], [0, -5, 1], [2.8, -0.6], [2.4, 4.4]], { fill: PAL.boneShade || '#8f897e', line: 1.1, seed: 4, shade: 0.45, light: 0.2, brush: 0 });
    for (const [x, y] of [[-5.6, 0.8], [5.6, 0.4]]) {
      glow(c, x, y, 4.5, PAL.spirit, 0.7);
      shape(c, oval(x, y, 1.9, 1.9, 5, 0.03, 9), { fill: PAL.spirit, line: 0.9, seed: 6, shade: 0.2, light: 0.5, brush: 0 });
    }
  },
  espurna: (c) => {
    glow(c, 0, 0, 8, PAL.spirit, 0.4);
    shape(c, [[1.4, -7, 1], [-4.4, 0.4, 1], [-0.6, 0.4, 1], [-2.2, 7, 1], [4.4, -1.6, 1], [0.6, -1.6, 1]], { fill: PAL.spirit, line: 1.05, seed: 3, shade: 0.2, light: 0.5, brush: 0 });
  },
  martell: (c) => {
    line2(c, [[0, -1.6], [0, 6.8]], 1.7, WOOD, 3);
    shape(c, [[-5.6, -6.2, 1], [5.6, -6.2, 1], [5.6, -1.4, 1], [-5.6, -1.4, 1]], { fill: STEEL, line: 1.05, seed: 4, shade: 0.5, light: 0.3, brush: 3 });
  },
  tall: (c) => {
    shape(c, [[-0.6, -7.2, 1], [2.6, -2], [1.8, 2, 1], [-1.8, 2, 1]], { fill: '#d2d7de', line: 1.05, seed: 3, shade: 0.4, light: 0.4, brush: 1 });
    line2(c, [[-3.4, 2.4], [3.4, 2.4]], 1, PAL.gold, 4);
    line2(c, [[0, 3], [0, 6.8]], 1.5, WOOD, 5);
  },
  tro: (c) => {
    glow(c, 0, 0, 8, PAL.spirit, 0.35);
    const arc = (r, a0, a1) => {
      const P = [];
      for (let i = 0; i <= 6; i++) P.push([Math.cos(a0 + ((a1 - a0) * i) / 6) * r, Math.sin(a0 + ((a1 - a0) * i) / 6) * r]);
      return P;
    };
    line2(c, arc(6.2, -2.4, -0.7), 0.9, PAL.bone, 3);
    line2(c, arc(6.2, 0.7, 2.4), 0.9, PAL.bone, 4);
    line2(c, arc(3.8, 2.6, 3.9), 0.8, PAL.bone, 5);
    line2(c, arc(3.8, -0.7, 0.6), 0.8, PAL.bone, 6);
    shape(c, oval(0, 0, 1.8, 1.8, 7, 0.03, 8), { fill: PAL.spirit, line: 0.7, seed: 7, shade: 0, light: 0.5, brush: 0 });
  },
  polvora: (c) => {
    stroke(c, [[0, -4.2], [1.4, -6], [3.4, -6.2]], { w: 0.8, seed: 5 });
    glow(c, 3.8, -6.4, 4, PAL.ember, 0.7);
    shape(c, oval(3.8, -6.4, 0.9, 0.9, 6, 0, 6), { fill: PAL.emberHot, line: 0, ...flat });
    shape(c, [[-4.6, 6], [-5.6, 1], [-4.6, -4], [4.6, -4], [5.6, 1], [4.6, 6]], { fill: '#62483a', line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    for (const y of [-1.6, 3.4]) stroke(c, [[-5.2, y], [5.2, y]], { w: 1.1, seed: 7 + y, color: '#34343c', taper: false });
  },
  espines: (c) => {
    const P = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI + (i * Math.PI) / 10;
      const r = i % 2 ? 3.8 : 7;
      P.push([Math.cos(a) * r, Math.sin(a) * r + 2.4, 1]);
    }
    P.push([4, 5.6, 1], [-4, 5.6, 1]);
    shape(c, P, { fill: PAL.plum, line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    stroke(c, [[-3.4, 3], [0, 4], [3.4, 3]], { w: 0.5, seed: 4, alpha: 0.7 });
  },
  arrencada: (c) => {
    line2(c, [[-5.6, -4.6, 1], [-1.2, 0, 1], [-5.6, 4.6, 1]], 1.6, PAL.spirit, 3);
    line2(c, [[0.4, -4.6, 1], [4.8, 0, 1], [0.4, 4.6, 1]], 1.6, PAL.spiritHot, 4);
  },
  set: (c) => {
    shape(c, [[0, -7, 1], [4.8, 0.8], [3.4, 5], [0, 6.4], [-3.4, 5], [-4.8, 0.8]], { fill: '#1c1a22', line: 1.1, seed: 3, shade: 0, light: 0.35, brush: 0 });
    shape(c, oval(0.2, 2, 1.9, 2.1, 4, 0.05, 8), { fill: '#d9353f', line: 0, shade: 0.3, light: 0.3, brush: 0 });
    stroke(c, [[-2.4, 0.4], [-2.2, 2.6]], { w: 0.6, color: '#6f6c78', seed: 5 });
  },
  escut: (c) => {
    shape(c, [[-5.8, -5.8, 1], [5.8, -5.8, 1], [5.4, 1], [0, 6.8, 1], [-5.4, 1]], { fill: PAL.bone, line: 1.1, seed: 3, shade: 0.45, light: 0.25, brush: 3 });
    stroke(c, [[0, -5.4], [0, 6]], { w: 0.9, seed: 4, taper: false });
    stroke(c, [[-5.4, -1.4], [5.4, -1.4]], { w: 0.9, seed: 5, taper: false });
  },
  esquitx: (c) => {
    for (const [x, y, r] of [[-5.4, -3.6, 1.2], [5, -4.6, 1], [5.8, 2.6, 1.4], [-4.4, 4.6, 1.1], [0.6, -6.4, 0.9]]) shape(c, oval(x, y, r, r, 3 + x, 0.1, 6), { fill: PAL.ember, line: 0.6, seed: 3 + x, ...flat });
    shape(c, star(7, 4.4, 2.8, 0.3).map((p) => [p[0], p[1]]), { fill: PAL.ember, line: 1.05, seed: 4, shade: 0.35, light: 0.35, brush: 1 });
  },
  fantasma: (c) => {
    shape(c, [[-5, 6.2, 1], [-5.2, -1], [-3.2, -5.6], [0, -6.8], [3.2, -5.6], [5.2, -1], [5, 6.2, 1], [3.2, 4.2], [1.6, 6.2, 1], [0, 4.2], [-1.6, 6.2, 1], [-3.2, 4.2]], { fill: '#d5eef2', line: 1.05, seed: 3, shade: 0.4, light: 0.3, brush: 2 });
    shape(c, oval(-1.8, -1.4, 1, 1.4, 4, 0.05, 6), { fill: PAL.ink, line: 0, ...flat });
    shape(c, oval(1.8, -1.4, 1, 1.4, 5, 0.05, 6), { fill: PAL.ink, line: 0, ...flat });
  },
  ale: (c) => {
    glow(c, 0, 0, 9, PAL.ember, 0.45);
    shape(c, [[0.4, -7.2, 1], [4.4, -0.6], [3.6, 4.2], [0, 6.2], [-3.6, 4.2], [-4.4, -0.6], [-1.6, -2.6]], { fill: PAL.ember, line: 1.05, seed: 3, shade: 0.3, light: 0.3, brush: 0 });
    shape(c, [[0.2, -1.6, 1], [2, 2], [0, 4.4], [-2, 2]], { fill: PAL.emberHot, line: 0, ...flat });
  },
  estrella: (c) => {
    glow(c, 0, 0, 8, PAL.gold, 0.35);
    shape(c, star(5, 6.8, 2.9), { fill: PAL.gold, line: 1.05, seed: 3, shade: 0.4, light: 0.4, brush: 1 });
  },
  segon: (c) => {
    shape(c, [[-6.6, 3.4], [-3, -4.4], [5.6, -6.4, 1], [2.4, -2.6, 1], [6.2, -1.6, 1], [2, 1, 1], [4.4, 2.6, 1], [-1, 4.4]], { fill: '#d5eef2', line: 1.05, seed: 3, shade: 0.4, light: 0.3, brush: 2 });
    stroke(c, [[-4.4, 2.4], [-1, -2.6], [3.4, -4.8]], { w: 0.5, seed: 4, alpha: 0.7 });
  },
  cascavell: (c) => {
    stroke(c, [[-1.4, -5.6], [0, -7.2], [1.4, -5.6]], { w: 1, seed: 5 });
    shape(c, [[-5.2, 3], [-4.6, -2], [-2.2, -5.4], [2.2, -5.4], [4.6, -2], [5.2, 3], [0, 4.2]], { fill: PAL.gold, line: 1.05, seed: 3, shade: 0.45, light: 0.35, brush: 2 });
    shape(c, oval(0, 5, 1.4, 1.4, 4, 0.04, 7), { fill: PAL.gold, line: 0.7, seed: 4, shade: 0.3, brush: 0 });
    stroke(c, [[-3.4, 0.6], [3.4, 0.6]], { w: 0.5, seed: 6, alpha: 0.7, taper: false });
  },
  cometa: (c) => {
    glow(c, 2.4, 2.4, 7, PAL.spirit, 0.45);
    for (const [x, y] of [[-6.4, -6.4], [-6.8, -2.6], [-2.6, -6.8]]) stroke(c, [[x, y], [0.6, 0.6]], { w: 1.3, color: PAL.spirit, seed: 3 + x, alpha: 0.85 });
    shape(c, oval(2.6, 2.6, 3.4, 3.4, 4, 0.03, 10), { fill: PAL.spiritHot, line: 1.05, seed: 4, shade: 0.3, light: 0.4, brush: 0 });
  },
  pic: (c) => {
    line2(c, [[-5.2, 6.4], [2.4, -2.6]], 1.6, WOOD, 3);
    shape(c, [[-2.8, -7, 1], [2.2, -6.2], [5.6, -3.6], [7.2, 1.8, 1], [4.2, -1.4], [1.2, -3.6]], { fill: STEEL, line: 1.05, seed: 4, shade: 0.45, light: 0.35, brush: 2 });
    for (const [x, y] of [[-5.8, -0.6], [2.6, 5.4]]) shape(c, oval(x, y, 1.1, 1.1, 5 + x, 0.06, 6), { fill: PAL.gold, line: 0.6, seed: 6 + x, ...flat });
  },
  segell: (c) => {
    shape(c, [[-3.4, 1, 1], [-5.4, 7.2, 1], [-2.6, 5.6], [-0.6, 7.4, 1], [0, 2]], { fill: '#8f2f35', line: 0.9, seed: 5, shade: 0.4, brush: 0 });
    shape(c, [[3.4, 1, 1], [5.4, 7.2, 1], [2.6, 5.6], [0.6, 7.4, 1], [0, 2]], { fill: '#8f2f35', line: 0.9, seed: 6, shade: 0.4, brush: 0 });
    shape(c, star(9, 6, 5.1, 0.2).map((p) => [p[0], p[1] - 1.6]), { fill: '#d9353f', line: 1.05, seed: 3, shade: 0.4, light: 0.3, brush: 2 });
    shape(c, oval(0, -1.6, 2.9, 2.9, 4, 0.04, 9), { fill: PAL.gold, line: 0.7, seed: 4, shade: 0.3, light: 0.3, brush: 0 });
  },
  trevol: (c) => {
    stroke(c, [[0.4, 1], [1.4, 4.6], [3.8, 7]], { w: 1.1, seed: 7 });
    for (const [x, y, k] of [[-3, -3.2, 1], [3, -3.2, 2], [-3, 2, 3], [3, 2, 4]]) shape(c, oval(x, y, 3, 2.9, k, 0.05, 8), { fill: '#6f9a58', line: 1, seed: 3 + k, shade: 0.4, light: 0.3, brush: 1 });
    shape(c, oval(0, -0.6, 1.2, 1.2, 9, 0.04, 6), { fill: '#3f6f3a', line: 0, ...flat });
  },
  baldufa: (c) => {
    stroke(c, [[0, -7.4], [0, -4.4]], { w: 1.3, seed: 5, taper: false });
    shape(c, [[-5.6, -3.6, 1], [5.6, -3.6, 1], [5.2, -0.6], [0, 6.8, 1], [-5.2, -0.6]], { fill: '#c9553f', line: 1.05, seed: 3, shade: 0.45, light: 0.3, brush: 2 });
    stroke(c, [[-5.2, -1], [0, 0.2], [5.2, -1]], { w: 0.8, color: PAL.bone, seed: 4, taper: false });
    stroke(c, [[-7, 4.4], [-4.6, 5.8]], { w: 0.6, seed: 6, alpha: 0.7 });
    stroke(c, [[7, 4.4], [4.6, 5.8]], { w: 0.6, seed: 7, alpha: 0.7 });
  },
  ganivet: (c) => {
    shape(c, [[-1.4, 1.4, 1], [5.8, -7.2, 1], [5.4, -2], [1.4, 3.8, 1]], { fill: STEEL, line: 1.05, seed: 3, shade: 0.4, light: 0.4, brush: 1 });
    line2(c, [[-1.2, 3.6], [-5.4, 7]], 1.9, WOOD, 5);
    line2(c, [[-2.8, 0.2], [2.6, 4.8]], 1.3, PAL.gold, 4);
    shape(c, [[5.2, 1.4, 1], [6.4, 4, 1], [5.2, 5.2], [4, 4, 1]], { fill: '#d9353f', line: 0.6, seed: 6, ...flat });
  },
  ratxa: (c) => {
    for (const [x, k, col] of [[-5.2, 0.6, PAL.bone], [-1, 0.8, PAL.gold], [3.8, 1, PAL.ember]]) line2(c, [[x - 1.6 * k, -5.6 * k], [x + 2.6 * k, 0], [x - 1.6 * k, 5.6 * k]], 1.5, col, 4 + x);
  },
  emboscada: (c) => {
    shape(c, [[-6.6, 6.4, 1], [-5.8, -1.6], [-2.6, -6.2], [0, -7.2, 1], [2.6, -6.2], [5.8, -1.6], [6.6, 6.4, 1], [0, 4.8]], { fill: '#3b3848', line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    shape(c, [[-4, 3.6, 1], [-3.2, -1.4], [0, -3.6], [3.2, -1.4], [4, 3.6, 1], [0, 2.8]], { fill: PAL.ink, line: 0, ...flat });
    for (const x of [-1.7, 1.7]) {
      glow(c, x, 0.4, 2.6, PAL.gold, 0.5);
      shape(c, oval(x, 0.4, 0.95, 0.6, 4 + x, 0.04, 6), { fill: PAL.gold, line: 0, ...flat });
    }
  },
  vidre: (c) => {
    glow(c, 0, 0, 7.5, '#b06cff', 0.4);
    shape(c, [[0, -7.2, 1], [4.6, -2.4, 1], [3, 5, 1], [0, 7, 1], [-3, 5, 1], [-4.6, -2.4, 1]], { fill: '#cdb8f2', line: 1.05, seed: 3, shade: 0.45, light: 0.45, brush: 1 });
    stroke(c, [[0, -7.2], [-0.8, -1.6], [1.2, 1], [0, 7]], { w: 0.6, seed: 4, taper: false });
    stroke(c, [[-0.8, -1.6], [-4.6, -2.4]], { w: 0.45, seed: 5, alpha: 0.8 });
    stroke(c, [[1.2, 1], [3, 5]], { w: 0.45, seed: 6, alpha: 0.8 });
  },
  rabia: (c) => {
    shape(c, [[-5.4, -2.4, 1], [-7, -7, 1], [-2.6, -4.6]], { fill: PAL.bone, line: 0.9, seed: 5, shade: 0.3, brush: 0 });
    shape(c, [[5.4, -2.4, 1], [7, -7, 1], [2.6, -4.6]], { fill: PAL.bone, line: 0.9, seed: 6, shade: 0.3, brush: 0 });
    shape(c, [[-5.4, -3.4], [0, -5], [5.4, -3.4], [5.6, 1.6], [2.8, 6.2, 1], [-2.8, 6.2, 1], [-5.6, 1.6]], { fill: '#b9343c', line: 1.05, seed: 3, shade: 0.5, light: 0.25, brush: 3 });
    stroke(c, [[-4.2, -1.8], [-1.2, -0.2]], { w: 1.1, seed: 7, taper: false });
    stroke(c, [[4.2, -1.8], [1.2, -0.2]], { w: 1.1, seed: 8, taper: false });
    for (const x of [-2.4, 2.4]) shape(c, oval(x, 0.8, 0.8, 0.7, 9 + x, 0.04, 6), { fill: PAL.gold, line: 0, ...flat });
    stroke(c, [[-2, 3.8], [-0.7, 3], [0.7, 3.8], [2, 3]], { w: 0.7, seed: 11, taper: false });
  },
  avar: (c) => {
    glow(c, 0, 0, 7.8, '#b06cff', 0.4);
    shape(c, oval(0, 0, 6.2, 6.2, 3, 0.04, 14), { fill: PAL.gold, line: 1.05, seed: 3, shade: 0.45, light: 0.35, brush: 2 });
    shape(c, oval(0, -0.8, 3.3, 3, 4, 0.04, 10), { fill: PAL.ink, line: 0, ...flat });
    shape(c, [[-1.7, 1.2, 1], [1.7, 1.2, 1], [1.5, 3.8, 1], [-1.5, 3.8, 1]], { fill: PAL.ink, line: 0, ...flat });
    for (const x of [-1.3, 1.3]) shape(c, oval(x, -0.9, 0.85, 0.95, 5 + x, 0.04, 6), { fill: PAL.gold, line: 0, ...flat });
  },
  plom: (c) => {
    shape(c, HEART, { fill: '#6e7380', line: 1.1, seed: 2, shade: 0.5, light: 0.3, brush: 3 });
    stroke(c, [[-3.9, -2.6], [-3, -3.6], [-1.9, -3.5]], { w: 0.8, color: '#c9ced8', alpha: 0.9, seed: 5 });
    for (const [x, y] of [[-2.8, 0.8], [2.9, -0.6], [0.2, 3.2]]) shape(c, oval(x, y, 0.7, 0.7, 6 + x, 0.04, 6), { fill: '#3d4049', line: 0, ...flat });
  },
  rellotge: (c) => {
    shape(c, [[-3.8, -5.6, 1], [3.8, -5.6, 1], [0.7, 0, 1], [3.8, 5.6, 1], [-3.8, 5.6, 1], [-0.7, 0, 1]], { fill: '#d5eef2', line: 1, seed: 5, shade: 0.3, light: 0.3, brush: 0 });
    shape(c, [[-2.2, -3.6, 1], [2.2, -3.6, 1], [0.3, -0.6, 1], [-0.3, -0.6, 1]], { fill: PAL.gold, line: 0, ...flat });
    shape(c, [[-3, 5, 1], [3, 5, 1], [0, 2.2]], { fill: PAL.gold, line: 0, ...flat });
    line2(c, [[-4.8, -6.4], [4.8, -6.4]], 1.3, WOOD, 3);
    line2(c, [[-4.8, 6.4], [4.8, 6.4]], 1.3, WOOD, 4);
  },
  corona: (c) => {
    glow(c, 0, 0, 7.6, PAL.gold, 0.5);
    shape(c, [[-6.2, 4.8, 1], [-6.6, -3.6, 1], [-3.2, 0.2, 1], [0, -5.8, 1], [3.2, 0.2, 1], [6.6, -3.6, 1], [6.2, 4.8, 1]], { fill: PAL.gold, line: 1.05, seed: 3, shade: 0.45, light: 0.4, brush: 2 });
    stroke(c, [[-6, 2.2], [6, 2.2]], { w: 0.6, seed: 4, alpha: 0.8, taper: false });
    for (const [x, col] of [[-3.4, PAL.spirit], [0, '#d9353f'], [3.4, PAL.spirit]]) shape(c, oval(x, 3.6, 0.9, 0.9, 5 + x, 0.04, 6), { fill: col, line: 0.5, seed: 6 + x, ...flat });
  },
  eco: (c) => {
    glow(c, 0, 0, 7.5, PAL.spirit, 0.4);
    shape(c, oval(-4.8, 0, 2, 2, 3, 0.04, 8), { fill: PAL.spiritHot, line: 0.9, seed: 3, shade: 0.2, light: 0.4, brush: 0 });
    for (const [r, w, a] of [[4.4, 1.5, 1], [7.2, 1.3, 0.9], [10, 1.1, 0.7]]) {
      const P = [];
      for (let i = -3; i <= 3; i++) P.push([-4.8 + Math.cos(i * 0.21) * r, Math.sin(i * 0.21) * r]);
      stroke(c, P, { w: w + 0.8, seed: 4 + r, taper: false, alpha: a });
      stroke(c, P, { w, seed: 4 + r, color: PAL.spirit, taper: false, alpha: a });
    }
  },
  tempesta: (c) => {
    glow(c, 0, 1, 7.5, PAL.spirit, 0.4);
    shape(c, [[-6.4, 0.4, 1], [-6.6, -2.6], [-4, -4.6], [-1.6, -4], [0.6, -6.6], [4.2, -5.6], [5, -3.2], [6.8, -1.8], [6.2, 0.6, 1]], { fill: '#5d6068', line: 1.05, seed: 3, shade: 0.5, light: 0.25, brush: 3 });
    shape(c, [[0.8, 0.4, 1], [-2.6, 4, 1], [-0.2, 4, 1], [-1.6, 7.6, 1], [3, 2.6, 1], [0.6, 2.6, 1], [2.6, 0.4, 1]], { fill: PAL.spiritHot, line: 0.8, seed: 4, ...flat });
  },
  // Relíquia a cegues de la botiga
  cega: (c) => {
    shape(c, [[-5.4, 6, 1], [-6.2, 0.6], [-3, -3], [-2.2, -5.8, 1], [2.2, -5.8, 1], [3, -3], [6.2, 0.6], [5.4, 6, 1], [0, 6.8]], { fill: '#4b4658', line: 1.05, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    stroke(c, [[-3, -3], [0, -2.4], [3, -3]], { w: 0.8, seed: 4, color: PAL.gold, taper: false });
    stroke(c, [[-1.7, 0], [-0.6, -1.1], [1, -0.9], [1.6, 0.3], [0.2, 1.7], [0.1, 2.7]], { w: 1.1, seed: 5, color: PAL.pale, taper: false });
    shape(c, oval(0.1, 4.4, 0.65, 0.65, 6, 0.04, 6), { fill: PAL.pale, line: 0, ...flat });
  },

  // --- Millores permanents ---
  m_vida: (c) => {
    heart(c, 1);
    line2(c, [[3, 3.6, 1], [7, 3.6, 1]], 1.1, PAL.spiritHot, 6);
    line2(c, [[5, 1.6, 1], [5, 5.6, 1]], 1.1, PAL.spiritHot, 7);
  },
  m_forca: (c) => {
    // Puny tancat
    shape(c, [[-5, -3.2], [-1.6, -4.6], [3.6, -4.2], [5.6, -1.4], [5.2, 2.8], [2.6, 5.2], [-3.2, 5.2], [-5.4, 1.6]], { fill: PAL.pale, line: 1.1, seed: 3, shade: 0.45, light: 0.25, brush: 3 });
    for (const x of [-2.2, 0.6, 3.2]) stroke(c, [[x, -4.2], [x + 0.2, -0.6]], { w: 0.6, seed: 4 + x, taper: false });
    shape(c, [[-5.2, 0.2], [-1, -0.4], [0.6, 1.6], [-1.4, 3], [-4.8, 2.6]], { fill: PAL.bone, line: 0.8, seed: 8, shade: 0.3, brush: 1 });
    for (const [x, y, dx, dy] of [[-6.6, -4.6, -1.2, -1.2], [-3.6, -6.4, -0.4, -1.5], [0, -6.8, 0.4, -1.4]]) stroke(c, [[x, y], [x + dx, y + dy]], { w: 0.8, color: PAL.gold, seed: 9 + x });
  },
  m_estalvis: (c) => {
    for (const [y, seed] of [[4.2, 3], [1, 5], [-2.2, 7]]) {
      shape(c, oval(0, y + 1.3, 5.6, 2.2, seed, 0.03, 10), { fill: '#b8862c', line: 0.9, seed, ...flat });
      shape(c, oval(0, y, 5.6, 2.2, seed + 1, 0.03, 10), { fill: PAL.gold, line: 0.9, seed: seed + 1, shade: 0.3, light: 0.4, brush: 0 });
    }
    stroke(c, [[-2.4, -2.6], [0, -3], [2.4, -2.6]], { w: 0.5, color: '#fff3c8', seed: 9, alpha: 0.8 });
  },
  m_sort: (c) => {
    // Trèvol de quatre fulles
    line2(c, [[0.4, 1], [1.6, 4.4], [0.6, 6.6]], 0.9, '#5f7a3c', 3);
    for (const [x, y, seed] of [[-2.9, -2.9, 4], [2.9, -2.9, 5], [-2.9, 2.2, 6], [2.9, 2.2, 7]]) {
      shape(c, oval(x, y, 3, 2.9, seed, 0.1, 8), { fill: '#7fa24c', line: 0.95, seed, shade: 0.4, light: 0.3, brush: 1 });
      stroke(c, [[x * 0.25, y * 0.25], [x * 1.1, y * 1.1]], { w: 0.45, seed: seed + 5, alpha: 0.7 });
    }
  },
  m_ull: (c) => {
    // Ull obert
    glow(c, 0, 0, 7, PAL.spirit, 0.3);
    shape(c, [[-7, 0, 1], [-3.4, -4], [0, -5], [3.4, -4], [7, 0, 1], [3.4, 4], [0, 5], [-3.4, 4]], { fill: PAL.bone, line: 1.05, seed: 3, shade: 0.3, brush: 1 });
    shape(c, oval(0, 0, 3.1, 3.1, 4, 0.03, 10), { fill: PAL.spirit, line: 0.8, seed: 4, shade: 0.3, light: 0.4, brush: 0 });
    shape(c, oval(0, 0, 1.3, 1.3, 5, 0.03, 8), { fill: PAL.ink, line: 0, ...flat });
    shape(c, oval(-1, -1.1, 0.6, 0.6, 6, 0, 6), { fill: PAL.spiritHot, line: 0, ...flat });
  },
  m_repos: (c) => {
    glow(c, 0, -1, 8, '#ff9a4a', 0.4);
    line2(c, [[-5.6, 5, 1], [5, 2.2, 1]], 1.5, WOOD, 3);
    line2(c, [[5.6, 5, 1], [-5, 2.2, 1]], 1.5, '#62483a', 4);
    shape(c, [[0, -7, 1], [2.6, -2.6], [3.8, 0.6], [2.2, 3], [0, 3.6], [-2.4, 3], [-3.8, 0.4], [-2, -2], [-1.6, -4.4]], { fill: PAL.ember, line: 0.9, seed: 5, shade: 0, light: 0.4, brush: 0 });
    shape(c, [[0.1, -2.6, 1], [1.5, 0.6], [0, 2.4], [-1.5, 0.6]], { fill: '#ffd070', line: 0, ...flat });
  },
  m_collita: (c) => {
    glow(c, -1, 1, 8, PAL.spirit, 0.4);
    c.save();
    c.translate(-1.4, 1.2);
    shape(c, star(4, 5.6, 1.9), { fill: PAL.spirit, line: 1, seed: 3, shade: 0.25, light: 0.5, brush: 0 });
    shape(c, star(4, 2.4, 0.9), { fill: PAL.spiritHot, line: 0, ...flat });
    c.restore();
    for (const [x, y, r] of [[4.8, -4.4, 2.6], [5.4, 3.6, 1.8]]) {
      c.save();
      c.translate(x, y);
      shape(c, star(4, r, r * 0.34), { fill: PAL.spiritHot, line: 0.7, seed: 5 + x, ...flat });
      c.restore();
    }
  },
  m_ale: (c) => {
    // Cor amb ales
    for (const k of [-1, 1]) {
      shape(c, [[2.6 * k, -1.6], [5 * k, -5.4], [7.6 * k, -4.6, 1], [7 * k, -1.6], [7.4 * k, 0.6, 1], [5.6 * k, 1.4], [5.4 * k, 3, 1], [3 * k, 2.4]], { fill: PAL.bone, line: 0.9, seed: 3 + k, shade: 0.3, brush: 1 });
    }
    c.save();
    c.scale(0.62, 0.62);
    heart(c, 1);
    c.restore();
  },
  m_regateig: (c) => {
    // Etiqueta de preu amb un tall
    shape(c, [[-6.4, -1.6, 1], [-1.4, -6.2, 1], [6.4, -5.4, 1], [6.2, 1.8, 1], [0.6, 6.4, 1]], { fill: '#c9a45c', line: 1.05, seed: 3, shade: 0.35, light: 0.2, brush: 2 });
    shape(c, oval(3.9, -3.1, 1.15, 1.15, 4, 0.03, 8), { fill: '#17151b', line: 0.7, seed: 4, ...flat });
    line2(c, [[-3.4, 1.8], [1.6, -2.6]], 1.1, PAL.spirit, 5);
  },
  m_butxaca: (c) => {
    // Sarró amb una espurna que hi treu el cap
    glow(c, 0, -4.4, 5, PAL.spirit, 0.35);
    c.save();
    c.translate(0, -4.6);
    shape(c, star(4, 2.9, 1, -Math.PI / 2), { fill: PAL.spirit, line: 0.7, seed: 5, ...flat });
    c.restore();
    shape(c, [[-6, -2.4, 1], [6, -2.4, 1], [5.4, 3.6], [3, 6.2], [-3, 6.2], [-5.4, 3.6]], { fill: WOOD, line: 1.1, seed: 3, shade: 0.4, light: 0.2, brush: 2 });
    shape(c, [[-6.2, -2.6, 1], [6.2, -2.6, 1], [4.6, 0.8], [0, 2.2, 1], [-4.6, 0.8]], { fill: '#8f6f55', line: 0.95, seed: 4, shade: 0.25, brush: 1 });
    shape(c, oval(0, 1, 0.9, 0.9, 6, 0.03, 7), { fill: '#d8b15a', line: 0.6, seed: 6, ...flat });
  },

  // --- Navegació del campament ---
  nav_camp: (c) => {
    shape(c, [[-7, 5.6, 1], [-0.6, -6, 1], [6.6, 5.6, 1]], { fill: '#8a8174', line: 1.1, seed: 3, shade: 0.5, light: 0.2, brush: 3 });
    shape(c, [[-2.6, 5.6, 1], [-0.6, -0.8, 1], [1.6, 5.6, 1]], { fill: PAL.pit, line: 0.8, seed: 4, ...flat });
    stroke(c, [[-0.6, -6], [-0.6, -7.6]], { w: 0.8, seed: 5, taper: false });
  },
  nav_herois: (c) => {
    // Caputxa del fanaler
    shape(c, [[-4.8, 5.8, 1], [-5.4, 0], [-3.8, -4], [-2.6, -7.4, 1], [2.4, -5], [5, -1.4], [5.2, 5.8, 1]], { fill: PAL.pale, line: 1.1, seed: 3, shade: 0.45, light: 0.22, brush: 3 });
    shape(c, oval(0.9, 0.4, 3.3, 3, 4, 0.05, 9), { fill: PAL.pit, line: 0.7, seed: 4, ...flat });
    ember(c, -0.3, 0.4, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 2.8 });
    ember(c, 2.2, 0.4, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 2.8 });
  },
  nav_millores: (c) => {
    // Enclusa amb una espurna
    shape(c, [[-6.6, -2.6, 1], [5.6, -2.6, 1], [5.2, 0.4], [2, 1.2], [2.4, 3.6, 1], [4.4, 5.8, 1], [-4.4, 5.8, 1], [-2.4, 3.6, 1], [-2, 1.2], [-4.6, 0.2]], { fill: STEEL, line: 1.1, seed: 3, shade: 0.5, light: 0.3, brush: 3 });
    stroke(c, [[-5.4, -1.2], [4.6, -1.2]], { w: 0.5, seed: 4, alpha: 0.6, taper: false });
    c.save();
    c.translate(1.6, -5.6);
    shape(c, star(4, 2.8, 0.95), { fill: PAL.spirit, line: 0.7, seed: 5, ...flat });
    c.restore();
  },
  // --- Pantalla d'inici ---
  vidres: (c) => {
    // Vidres: tres cristalls junts, la moneda dels herois
    glow(c, 0, 0, 8, '#ff7ad9', 0.4);
    shape(c, [[-6.2, 5.2, 1], [-6.4, -0.6, 1], [-4.2, -3.6, 1], [-1.8, 0.4, 1], [-1.6, 5.4, 1]], { fill: '#a13f9a', line: 1, seed: 4, shade: 0.3, light: 0.25, brush: 0 });
    shape(c, [[2, 5.4, 1], [2.2, 1, 1], [4.6, -1.8, 1], [6.4, 1, 1], [6, 5.2, 1]], { fill: '#8f3a98', line: 1, seed: 5, shade: 0.3, light: 0.25, brush: 0 });
    shape(c, [[-2.8, 6.2, 1], [-3.2, -3, 1], [0.2, -7.4, 1], [3.4, -2.8, 1], [2.8, 6.2, 1]], { fill: '#ff7ad9', line: 1.1, seed: 3, shade: 0.35, light: 0.35, brush: 0 });
    stroke(c, [[0.2, -7], [-0.2, -1.6], [-0.3, 5.6]], { w: 0.5, seed: 6, color: '#ffe3f8', taper: false, alpha: 0.9 });
    stroke(c, [[-2.8, -2.6], [-0.2, -1.6], [3, -2.6]], { w: 0.5, seed: 7, color: '#ffe3f8', taper: false, alpha: 0.7 });
  },
  missions: (c) => {
    // Full d'encàrrecs amb dues ratlles fetes
    shape(c, [[-5, -6.6, 1], [5.2, -6.8, 1], [5, 6.6, 1], [2, 5.6], [-1.4, 6.8], [-5.2, 6, 1]], { fill: PAL.bone, line: 1.05, seed: 3, shade: 0.3, light: 0.2, brush: 2 });
    for (const y of [-3.6, 0, 3.4]) stroke(c, [[-0.8, y], [3.4, y - 0.2]], { w: 0.75, seed: 9 + y, alpha: 0.7, taper: false });
    for (const y of [-3.8, -0.2]) stroke(c, [[-3.8, y, 1], [-3, y + 1, 1], [-1.8, y - 1.2, 1]], { w: 0.95, seed: 12 + y, color: '#b8432e', taper: false });
    shape(c, oval(-3, 3.2, 0.9, 0.9, 5, 0.05, 7), { fill: null, line: 0.8, seed: 5 });
  },
  regal: (c) => {
    shape(c, [[-5.6, -1, 1], [5.6, -1, 1], [5.2, 6.2, 1], [-5.2, 6.2, 1]], { fill: '#8f3550', line: 1.05, seed: 3, shade: 0.4, light: 0.15, brush: 2 });
    shape(c, [[-6.6, -3.8, 1], [6.6, -3.8, 1], [6.4, -0.6, 1], [-6.4, -0.6, 1]], { fill: '#b54663', line: 1.05, seed: 4, shade: 0.3, light: 0.25, brush: 2 });
    shape(c, [[-1.3, -3.8, 1], [1.3, -3.8, 1], [1.2, 6.2, 1], [-1.2, 6.2, 1]], { fill: PAL.gold, line: 0.8, seed: 5, shade: 0.3, light: 0.3, brush: 0 });
    for (const k of [-1, 1]) shape(c, [[0, -3.8, 1], [1.4 * k, -7.2], [4.6 * k, -7], [4 * k, -4.4]], { fill: PAL.gold, line: 0.9, seed: 6 + k, shade: 0.3, light: 0.2, brush: 0 });
  },
  mapes: (c) => {
    // Mapa plegat amb un camí i una creu
    shape(c, [[-7, -4.6, 1], [-2.4, -6, 1], [2.4, -4.4, 1], [7, -6, 1], [7, 4.4, 1], [2.4, 6, 1], [-2.4, 4.4, 1], [-7, 6, 1]], { fill: '#b9a27a', line: 1.05, seed: 3, shade: 0.35, light: 0.2, brush: 2 });
    stroke(c, [[-2.4, -6], [-2.4, 4.4]], { w: 0.6, seed: 4, taper: false, alpha: 0.7 });
    stroke(c, [[2.4, -4.4], [2.4, 6]], { w: 0.6, seed: 5, taper: false, alpha: 0.7 });
    stroke(c, [[-5.4, 3.2], [-3.6, 0.6], [-0.6, 1.4], [1.4, -1.4]], { w: 0.8, seed: 6, color: '#5b3a22', taper: false });
    line2(c, [[3.6, -3], [5.8, -0.8]], 0.8, '#c2452c', 7);
    line2(c, [[5.8, -3], [3.6, -0.8]], 0.8, '#c2452c', 8);
  },
  modes: (c) => {
    // Un pou de pedra amb la corda que baixa
    shape(c, [[-5.6, -1, 1], [-5.2, -6.4, 1], [-3.8, -6.4, 1], [-3.8, -1, 1]], { fill: '#8a6a4a', line: 1, seed: 11, shade: 0.35, light: 0.2, brush: 0 });
    shape(c, [[5.6, -1, 1], [5.2, -6.4, 1], [3.8, -6.4, 1], [3.8, -1, 1]], { fill: '#8a6a4a', line: 1, seed: 12, shade: 0.35, light: 0.2, brush: 0 });
    shape(c, [[-6.6, -7, 1], [6.6, -7, 1], [6.2, -5, 1], [-6.2, -5, 1]], { fill: '#a88257', line: 1, seed: 13, shade: 0.3, light: 0.3, brush: 0 });
    shape(c, [[-6.6, 0], [-3, -1.8], [3, -1.8], [6.6, 0], [6, 5.4], [2.6, 6.8], [-2.6, 6.8], [-6, 5.4]], { fill: '#8d8794', line: 1.05, seed: 14, shade: 0.4, light: 0.2, brush: 2 });
    shape(c, [[-4.8, 0], [-2, -1], [2, -1], [4.8, 0], [2, 1.2], [-2, 1.2]], { fill: '#0d0b12', line: 0.8, seed: 15, shade: 0, light: 0, brush: 0 });
    stroke(c, [[0, -5], [0, 0.4]], { w: 0.9, seed: 16, taper: false, color: '#c79bff' });
  },
  records: (c) => {
    // Copa
    for (const k of [-1, 1]) stroke(c, [[3.8 * k, -4.8], [7 * k, -4.6], [6 * k, -0.8], [3 * k, 0.4]], { w: 1.5, seed: 8 + k, taper: false });
    shape(c, [[-4.6, -6.6, 1], [4.6, -6.6, 1], [4, -1], [1.4, 2.2], [-1.4, 2.2], [-4, -1]], { fill: PAL.gold, line: 1.1, seed: 3, shade: 0.4, light: 0.35, brush: 2 });
    shape(c, [[-1, 2, 1], [1, 2, 1], [1.2, 4.2, 1], [3.6, 6.4, 1], [-3.6, 6.4, 1], [-1.2, 4.2, 1]], { fill: '#a87a2a', line: 1, seed: 4, shade: 0.4, light: 0.2, brush: 0 });
  },
  fites: (c) => {
    // Medalla amb cinta
    shape(c, [[-4, -7, 1], [-0.6, -7, 1], [1.4, -0.6, 1], [-1.4, 0.4, 1]], { fill: '#2f8fa0', line: 0.95, seed: 3, shade: 0.35, light: 0.15, brush: 0 });
    shape(c, [[4, -7, 1], [0.6, -7, 1], [-1.4, -0.6, 1], [1.4, 0.4, 1]], { fill: '#58c9da', line: 0.95, seed: 4, shade: 0.3, light: 0.15, brush: 0 });
    shape(c, oval(0, 2.6, 4.2, 4.2, 5, 0.03, 12), { fill: PAL.gold, line: 1.1, seed: 5, shade: 0.4, light: 0.35, brush: 0 });
    c.save();
    c.translate(0, 2.7);
    shape(c, star(5, 2.3, 1), { fill: '#fff1c4', line: 0.5, seed: 6, ...flat });
    c.restore();
  },
  jugar: (c) => {
    // Una bola llançada que rebota
    stroke(c, [[-7, -4.4], [-3.4, 4.6, 1], [0.6, -0.8]], { w: 1.1, seed: 3, color: PAL.spirit, alpha: 0.55, taper: false });
    line2(c, [[-6.6, 6.2], [6.6, 6.2]], 1, STEEL, 4);
    glow(c, 2.2, -2.6, 7, PAL.spirit, 0.4);
    shape(c, oval(2.2, -2.6, 4, 4, 6, 0.04, 12), { fill: PAL.pale, line: 1.1, seed: 7, shade: 0.45, light: 0.25, brush: 2 });
    ember(c, 1.2, -2.4, 0.75, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 2.4 });
    ember(c, 3.6, -2.4, 0.75, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 2.4 });
  },
  llibre: (c) => {
    // Llibre obert: el còdex
    shape(c, [[-7, -4.4, 1], [-3.6, -5.4], [0, -3.8, 1], [3.6, -5.4], [7, -4.4, 1], [7, 4.6, 1], [3.6, 3.6], [0, 5.2, 1], [-3.6, 3.6], [-7, 4.6, 1]], { fill: PAL.bone, line: 1.05, seed: 3, shade: 0.35, light: 0.2, brush: 2 });
    stroke(c, [[0, -3.8], [0, 5.2]], { w: 0.75, seed: 4, taper: false });
    for (const k of [-1, 1]) for (const y of [-2.2, 0, 2.2]) stroke(c, [[1.5 * k, y + 0.5], [5.4 * k, y - 0.3]], { w: 0.45, seed: 5 + y + k, alpha: 0.55, taper: false });
  },
  check: (c) => line2(c, [[-4.6, 0.4, 1], [-1.4, 3.8, 1], [4.8, -4, 1]], 1.7, PAL.spirit, 3),
  lock: (c) => {
    stroke(c, [[-2.8, -0.6], [-2.8, -3.6], [0, -6], [2.8, -3.6], [2.8, -0.6]], { w: 2.4, seed: 3, taper: false });
    stroke(c, [[-2.8, -0.6], [-2.8, -3.6], [0, -6], [2.8, -3.6], [2.8, -0.6]], { w: 1.1, seed: 3, color: STEEL, taper: false });
    shape(c, [[-4.8, -1, 1], [4.8, -1, 1], [4.6, 5.8, 1], [-4.6, 5.8, 1]], { fill: '#6a6873', line: 1.05, seed: 4, shade: 0.45, light: 0.2, brush: 2 });
    shape(c, oval(0, 1.8, 1.1, 1.1, 5, 0.05, 7), { fill: PAL.pit, line: 0, ...flat });
    stroke(c, [[0, 2.2], [0, 4.2]], { w: 0.9, seed: 6, taper: false });
  },
  check: (c) => line2(c, [[-5, 0.6, 1], [-1.6, 4.2, 1], [5.4, -4.4, 1]], 1.6, PAL.spirit, 3),
  gear: (c) => {
    const P = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const r = i % 2 ? 6.6 : 4.9;
      for (const da of [-0.11, 0.11]) P.push([Math.cos(a + da) * r, Math.sin(a + da) * r, 1]);
    }
    shape(c, P, { fill: PAL.pale, line: 1, seed: 3, shade: 0.4, light: 0.25, brush: 2 });
    shape(c, oval(0, 0, 2.1, 2.1, 4, 0.04, 9), { fill: '#17151b', line: 0.8, seed: 4, ...flat });
  },
  fletxa_d: (c) => line2(c, [[-2.6, -5, 1], [3, 0, 1], [-2.6, 5, 1]], 1.6, PAL.pale, 3),
  fletxa_e: (c) => line2(c, [[2.6, -5, 1], [-3, 0, 1], [2.6, 5, 1]], 1.6, PAL.pale, 4),
  pause: (c) => {
    for (const x of [-3.1, 3.1]) shape(c, [[x - 1.7, -5, 1], [x + 1.7, -5, 1], [x + 1.7, 5, 1], [x - 1.7, 5, 1]], { fill: PAL.pale, line: 1, seed: 3 + x, shade: 0.35, light: 0.2, brush: 1 });
  },
};

function skull(c, dx = 0, dy = 0, eye = null) {
  c.save();
  c.translate(dx, dy);
  shape(c, [[-4.6, -0.6], [-4.2, -4.2], [-1.6, -6], [1.6, -6], [4.2, -4.2], [4.6, -0.6], [3.2, 1.6], [2.6, 4.2, 1], [-2.6, 4.2, 1], [-3.2, 1.6]], { fill: PAL.bone, line: 1, seed: 3, shade: 0.4, brush: 2 });
  shape(c, oval(-1.9, -1.4, 1.4, 1.7, 4, 0.1, 7), { fill: PAL.pit, line: 0, ...flat });
  shape(c, oval(1.9, -1.4, 1.4, 1.7, 5, 0.1, 7), { fill: PAL.pit, line: 0, ...flat });
  if (eye) {
    ember(c, -1.9, -1.4, 0.6, eye, { halo: 2.6 });
    ember(c, 1.9, -1.4, 0.6, eye, { halo: 2.6 });
  }
  for (const x of [-1.2, 0, 1.2]) stroke(c, [[x, 2.4], [x, 4]], { w: 0.5, seed: 6 + x, taper: false });
  c.restore();
}

const cache = new Map();

// La icona d'una fusió: les dues relíquies juntes dins d'un cercle daurat
for (const f of FUSIONS) {
  DEFS[f.id] = (c) => {
    glow(c, 0, 0, 8, PAL.gold, 0.5);
    shape(c, oval(0, 0, 7, 7, 5, 0.02, 14), { fill: '#2b2630', line: 1.9, seed: 5, shade: 0.35, light: 0.25, brush: 0 });
    c.lineWidth = 0.7;
    c.strokeStyle = PAL.gold;
    c.beginPath();
    c.arc(0, 0, 6.5, 0, Math.PI * 2);
    c.stroke();
    for (const [i, k] of [[0, -1], [1, 1]]) {
      c.save();
      c.translate(k * 2.5, k * 1.7);
      c.scale(0.56, 0.56);
      DEFS[f.from[i]](c);
      c.restore();
    }
  };
}

export const hasIcon = (name) => !!DEFS[name.replace('+', '')];

export function icon(name, px) {
  const size = Math.max(8, Math.round(px));
  const key = `${name}|${size}`;
  let cv = cache.get(key);
  if (cv) return cv;
  cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(size, size) : document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const c = cv.getContext('2d');
  c.scale(size / 16, size / 16);
  c.translate(8, 8);
  DEFS[name.replace('+', '')](c);
  // Nivell 2: una creu daurada a la cantonada
  if (name.endsWith('+')) {
    line2(c, [[5, 2.4], [5, 7]], 1.5, PAL.gold, 3);
    line2(c, [[2.7, 4.7], [7.3, 4.7]], 1.5, PAL.gold, 4);
    stroke(c, [[5, 2.4], [5, 7]], { w: 1.5, seed: 3, color: PAL.gold, taper: false });
  }
  cache.set(key, cv);
  return cv;
}

export function iconUrl(name, px = 64) {
  const cv = document.createElement('canvas');
  cv.width = px;
  cv.height = px;
  cv.getContext('2d').drawImage(icon(name, px), 0, 0);
  return cv.toDataURL();
}
