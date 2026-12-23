// halo.js — un resplendor suau, sumat a sobre del dibuix
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function halo(c, x, y, r, col, a) {
  const [R, G, B] = hex(col);
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [t, v] of [[0, 1], [0.18, 0.62], [0.4, 0.27], [0.7, 0.07], [1, 0]]) g.addColorStop(t, `rgba(${R},${G},${B},${a * v})`);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
