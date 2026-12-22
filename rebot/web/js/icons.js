// icons.js — icones de la interfície dibuixades a tinta, com la resta del joc.
// Cada icona es dibuixa en una caixa de 16×16 unitats centrada a (0,0).
import { shape, stroke, oval, PAL, glow, ember } from './art.js';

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

const DEFS = {
  heart: (c) => heart(c, 1),
  heartHalf: (c) => heart(c, 0.5),
  heartEmpty: (c) => heart(c, 0),
  coin: (c) => {
    shape(c, oval(0, 0, 5.6, 6, 3, 0.03, 12), { fill: PAL.gold, line: 1.15, seed: 3, shade: 0.5, light: 0.4, brush: 2 });
    shape(c, oval(0, 0, 3.4, 3.8, 4, 0.03, 10), { fill: null, line: 0.5, seed: 6 });
    stroke(c, [[0, -1.9], [0, 1.9]], { w: 0.9, seed: 7, taper: false });
  },
  // Atordit: espiral
  stun: (c) => {
    stroke(c, [[0, 0], [1.6, -1], [1.4, -3], [-1, -3.6], [-3.4, -1.6], [-3, 2], [0.4, 4], [4, 2.6], [5.2, -1]], { w: 1.2, color: PAL.bone, seed: 3, taper: false });
  },
  skull: (c) => {
    shape(c, [[-4.6, -0.6], [-4.2, -4.2], [-1.6, -6], [1.6, -6], [4.2, -4.2], [4.6, -0.6], [3.2, 1.6], [2.6, 4.2, 1], [-2.6, 4.2, 1], [-3.2, 1.6]], { fill: PAL.bone, line: 1, seed: 3, shade: 0.4, brush: 2 });
    shape(c, oval(-1.9, -1.4, 1.4, 1.7, 4, 0.1, 7), { fill: PAL.pit, line: 0, shade: 0, light: 0, brush: 0 });
    shape(c, oval(1.9, -1.4, 1.4, 1.7, 5, 0.1, 7), { fill: PAL.pit, line: 0, shade: 0, light: 0, brush: 0 });
    for (const x of [-1.2, 0, 1.2]) stroke(c, [[x, 2.4], [x, 4]], { w: 0.5, seed: 6 + x, taper: false });
  },
  spark: (c) => {
    glow(c, 0, 0, 8, PAL.spirit, 0.5);
    ember(c, 0, 0, 2.4, PAL.spirit, { hot: PAL.spiritHot, slit: 1.5, halo: 3 });
  },
};

const cache = new Map();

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
  DEFS[name](c);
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
