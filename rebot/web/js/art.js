// art.js — personatges i objectes dibuixats a tinta. Cada sprite es dibuixa mirant a la dreta,
// amb l'origen (0,0) al punt de contacte amb el terra i les unitats en píxels lògics.
import { INK, shape, stroke, ember, glow, oval, curve, paint, ink, rng, trace, withAlpha } from './ink.js';

export const PAL = {
  ink: INK,
  bone: '#ddd6c6',
  pale: '#bdb6a9',
  stone: '#8d877f',
  slate: '#66636a',
  dusk: '#4a4750',
  shade: '#2f2d35',
  pit: '#121116',
  ember: '#ff5a2b',
  emberHot: '#ffe6b0',
  spirit: '#62eaff',
  spiritHot: '#f0fdff',
  gold: '#f4bb45',
  moss: '#77895a',
  rust: '#a85f3e',
  plum: '#6f4c78',
  blood: '#b8262e',
};

const L = 0.95; // gruix del contorn principal
const D = 0.6; // gruix dels detalls

// ---------- Herois ----------

function fanaler(c, s) {
  // Bastó amb fanal (darrere del cos)
  const pal = [[6.2, 0.2], [7.2, -7], [8.3, -15.2], [10.2, -16.6], [11.4, -15.2], [10.9, -13.6]];
  stroke(c, pal, { w: 2.1, seed: s + 1, taper: false });
  stroke(c, pal, { w: 1, seed: s + 1, color: '#a07a58', taper: false });
  glow(c, 10.9, -11.1, 9, PAL.spirit, 0.55);
  shape(c, [[9.5, -13.4, 1], [12.3, -13.4, 1], [12.1, -9.2, 1], [9.7, -9.2, 1]], { fill: '#2c3440', line: D, seed: s + 3, shade: 0.2, brush: 0 });
  ember(c, 10.9, -11.2, 0.95, PAL.spirit, { hot: PAL.spiritHot, slit: 1.35, halo: 3 });
  // Capa i caputxa: una sola silueta en forma de llàgrima
  shape(
    c,
    [
      [-5.6, 0.5, 1], [-3.7, -0.9], [-2.2, 0.8, 1], [-0.4, -0.7], [1.3, 0.9, 1], [3.1, -0.8], [5.3, 0.6, 1],
      [5.7, -4], [5.2, -8], [5.9, -11.2], [4.7, -14.6], [1.4, -16.6], [-3.9, -19.8, 1],
      [-4.3, -15.4], [-6.3, -11.4], [-5.7, -7], [-6.1, -3.4],
    ],
    { fill: PAL.pale, line: L, seed: s + 4, shade: 0.5, light: 0.22, brush: 7 },
  );
  // Plecs de la capa
  stroke(c, [[-3.2, -6.5], [-3.6, -3.4], [-3.2, -1.2]], { w: 0.5, seed: s + 5, alpha: 0.75 });
  stroke(c, [[2.6, -5.8], [3, -3], [2.7, -1]], { w: 0.5, seed: s + 6, alpha: 0.75 });
  stroke(c, [[-4.8, -7.6], [-0.5, -6.6], [4.9, -7.4]], { w: 0.75, seed: s + 7, color: PAL.rust, taper: false });
  // Obertura de la cara i ulls
  shape(c, oval(1.7, -10.4, 3.7, 3.3, s + 8, 0.06), { fill: PAL.pit, line: D, seed: s + 8, shade: 0, light: 0, brush: 0 });
  ember(c, 0.5, -10.4, 0.72, PAL.spirit, { hot: PAL.spiritHot, slit: 1.45, halo: 3.4 });
  ember(c, 3.2, -10.4, 0.72, PAL.spirit, { hot: PAL.spiritHot, slit: 1.45, halo: 3.4 });
  // Maneta que agafa el bastó
  shape(c, oval(6.6, -5.6, 1.25, 1.1, s + 9, 0.08, 7), { fill: PAL.pale, line: D, seed: s + 9, shade: 0.3, brush: 0 });
}

function fanalerBola(c, s) {
  // Forma de bola: la capa enrotllada amb la punta de la caputxa fent de cua
  shape(c, [[-4.6, -9.6], [-8.6, -12.4, 1], [-6, -6.4]], { fill: PAL.pale, line: L, seed: s + 1, shade: 0.5, brush: 2 });
  shape(c, oval(0, -6.2, 6.2, 6.2, s + 2, 0.035, 12), { fill: PAL.pale, line: L, seed: s + 2, shade: 0.52, light: 0.24, brush: 7 });
  stroke(c, [[-3.8, -3.2], [-1.6, -1.6], [1.6, -1.5], [3.9, -3.4], [4.4, -6.2], [3.2, -8.8]], { w: 0.55, seed: s + 3, alpha: 0.8 });
  stroke(c, [[-4.9, -6.4], [-0.4, -5.4], [4.6, -6.6]], { w: 0.7, seed: s + 4, color: PAL.rust, taper: false });
  shape(c, oval(1.8, -8.2, 3.2, 2.5, s + 5, 0.06), { fill: PAL.pit, line: D, seed: s + 5, shade: 0, light: 0, brush: 0 });
  ember(c, 0.8, -8.2, 0.68, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
  ember(c, 3.1, -8.2, 0.68, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
}

// ---------- Enemics ----------

function rata(c, s) {
  // Cua
  stroke(c, [[-5.2, -2.6], [-8.6, -2.2], [-10.4, -4.6], [-9, -7.2], [-7.4, -6.2]], { w: 0.8, seed: s + 1, color: '#3a3238' });
  // Orella del fons
  shape(c, oval(1.2, -9.2, 2.3, 2.6, s + 2, 0.08, 8), { fill: PAL.shade, line: D, seed: s + 2, shade: 0.3, brush: 0 });
  // Cos en forma de mongeta, amb el musell a la dreta
  shape(
    c,
    [[-5.8, -1.2], [-6.4, -4.6], [-4.2, -7.6], [-0.4, -8.4], [3, -7.6], [5.6, -5.4], [8.2, -3.6, 1], [5.4, -1.4], [2, -0.2], [-2.6, 0]],
    { fill: PAL.dusk, line: L, seed: s + 3, shade: 0.5, light: 0.14, brush: 6 },
  );
  // Orella del davant
  shape(c, oval(3.2, -8.8, 2.5, 2.8, s + 4, 0.08, 8), { fill: PAL.dusk, line: L * 0.85, seed: s + 4, shade: 0.35, brush: 1 });
  shape(c, oval(3.4, -8.6, 1.2, 1.5, s + 5, 0.08, 7), { fill: '#7a4a52', line: 0, shade: 0.2, brush: 0 });
  // Ull, nas, bigotis i potes
  ember(c, 4.5, -4.9, 0.85, PAL.ember, { hot: PAL.emberHot, halo: 3.6 });
  shape(c, oval(8, -3.6, 0.7, 0.6, s + 6, 0.05, 6), { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
  stroke(c, [[6.6, -3.2], [9.2, -1.8]], { w: 0.35, seed: s + 7, alpha: 0.8 });
  stroke(c, [[6.4, -2.8], [8.4, -0.8]], { w: 0.35, seed: s + 8, alpha: 0.8 });
  stroke(c, [[3.4, -0.6], [4.4, 0.6]], { w: 0.8, seed: s + 9 });
  stroke(c, [[-3.2, -0.4], [-2.4, 0.7]], { w: 0.8, seed: s + 10 });
  stroke(c, [[-2.6, -5.8], [-0.8, -6.3]], { w: 0.4, seed: s + 11, alpha: 0.6 });
}

function ratpenat(c, s) {
  // Ales amb la vora inferior retallada
  const wing = (k) => [
    [1.5 * k, -11.2], [6 * k, -15.4], [11.4 * k, -13.6, 1], [10.2 * k, -10.4], [9 * k, -7.2, 1], [7.4 * k, -9],
    [6 * k, -6.4, 1], [4.6 * k, -8.2], [2.6 * k, -6.6, 1],
  ];
  shape(c, wing(-1), { fill: PAL.shade, line: L * 0.9, seed: s + 1, shade: 0.4, brush: 3 });
  shape(c, wing(1), { fill: PAL.shade, line: L * 0.9, seed: s + 2, shade: 0.4, brush: 3 });
  stroke(c, [[2, -11], [6.4, -12.4], [10.6, -13.2]], { w: 0.45, seed: s + 3, alpha: 0.7 });
  stroke(c, [[-2, -11], [-6.4, -12.4], [-10.6, -13.2]], { w: 0.45, seed: s + 4, alpha: 0.7 });
  // Orelles
  shape(c, [[-3.6, -12.6], [-4.4, -17.2, 1], [-1.2, -13.8]], { fill: PAL.dusk, line: L * 0.85, seed: s + 5, shade: 0.4, brush: 0 });
  shape(c, [[3.6, -12.6], [4.4, -17.2, 1], [1.2, -13.8]], { fill: PAL.dusk, line: L * 0.85, seed: s + 6, shade: 0.4, brush: 0 });
  // Cos rodó i pelut
  shape(c, oval(0, -9.6, 4.6, 4.9, s + 7, 0.07, 11), { fill: PAL.dusk, line: L, seed: s + 7, shade: 0.5, light: 0.14, brush: 5 });
  ember(c, -1.7, -10.4, 0.8, PAL.ember, { hot: PAL.emberHot, tilt: 0.35, slit: 0.7, halo: 3.4 });
  ember(c, 1.7, -10.4, 0.8, PAL.ember, { hot: PAL.emberHot, tilt: -0.35, slit: 0.7, halo: 3.4 });
  // Ullals
  shape(c, [[-1.4, -7.6, 1], [-0.9, -5.8, 1], [-0.3, -7.6, 1]], { fill: PAL.bone, line: 0.35, seed: s + 8, shade: 0, brush: 0 });
  shape(c, [[0.3, -7.6, 1], [0.9, -5.8, 1], [1.4, -7.6, 1]], { fill: PAL.bone, line: 0.35, seed: s + 9, shade: 0, brush: 0 });
}

function ull(c, s) {
  // Tentacles
  stroke(c, [[-2.6, -4.4], [-3.6, -1.6], [-2.4, 0.2]], { w: 0.9, seed: s + 1, color: '#3a3238' });
  stroke(c, [[0.2, -3.6], [0.6, -0.8], [-0.4, 1]], { w: 0.9, seed: s + 2, color: '#3a3238' });
  stroke(c, [[2.8, -4.4], [4.2, -2], [3.4, 0]], { w: 0.9, seed: s + 3, color: '#3a3238' });
  // Banyetes
  shape(c, [[-3.4, -13.6], [-4.6, -17, 1], [-1.6, -14.6]], { fill: PAL.slate, line: D, seed: s + 4, shade: 0.4, brush: 0 });
  shape(c, [[3.4, -13.6], [4.6, -17, 1], [1.6, -14.6]], { fill: PAL.slate, line: D, seed: s + 5, shade: 0.4, brush: 0 });
  // Globus ocular
  shape(c, oval(0, -9, 6, 5.8, s + 6, 0.04, 12), { fill: PAL.bone, line: L, seed: s + 6, shade: 0.5, light: 0.2, brush: 5 });
  // Venes
  stroke(c, [[-5, -10.6], [-3.6, -9.8], [-3, -8.6]], { w: 0.3, seed: s + 7, color: PAL.blood, alpha: 0.7 });
  stroke(c, [[4.9, -7.2], [3.9, -7.6], [3.3, -6.6]], { w: 0.3, seed: s + 8, color: PAL.blood, alpha: 0.7 });
  // Iris i pupil·la
  glow(c, 0.8, -8.8, 7.5, PAL.ember, 0.5);
  shape(c, oval(0.8, -8.8, 3.1, 3.1, s + 9, 0.04, 10), { fill: PAL.ember, line: D, seed: s + 9, shade: 0.35, light: 0.25, brush: 0 });
  shape(c, [[0.8, -11.2, 1], [1.7, -8.8], [0.8, -6.4, 1], [-0.1, -8.8]], { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
  shape(c, oval(-0.4, -10, 0.6, 0.5, s, 0, 6), { fill: PAL.emberHot, line: 0, shade: 0, light: 0, brush: 0 });
  // Parpella superior
  shape(c, [[-5.9, -9.8], [-4.6, -13.2], [0, -14.9], [4.6, -13.2], [5.9, -9.8], [3, -12], [0, -12.6], [-3, -12]], { fill: PAL.slate, line: D, seed: s + 10, shade: 0.4, brush: 2 });
}

function llot(c, s) {
  // Bassal
  shape(c, oval(0, 0.2, 8.6, 1.9, s + 1, 0.08, 10), { fill: '#3b4433', line: 0.5, seed: s + 1, shade: 0.3, brush: 0 });
  // Monticle que regalima
  shape(
    c,
    [[-7.4, 0.2], [-7, -3.6], [-5, -7.2], [-2.4, -9.6], [1, -10.4], [4.4, -8.6], [6.6, -5], [7.4, 0.2], [4, 1], [0, 0.6], [-4, 1]],
    { fill: PAL.moss, line: L, seed: s + 2, shade: 0.55, light: 0.2, brush: 6 },
  );
  // Regalims
  stroke(c, [[-4.6, -6.8], [-4.9, -4.4], [-4.5, -3.2]], { w: 0.5, seed: s + 3, alpha: 0.7 });
  stroke(c, [[5, -6.4], [5.4, -4.2], [5.1, -2.8]], { w: 0.5, seed: s + 4, alpha: 0.7 });
  shape(c, oval(-2.2, -9.4, 1, 0.8, s + 5, 0.1, 6), { fill: '#a6b77e', line: 0, shade: 0, light: 0, brush: 0 });
  // Conques dels ulls i boca cosida
  shape(c, oval(-1.8, -5.6, 1.7, 1.9, s + 6, 0.1, 7), { fill: PAL.pit, line: D, seed: s + 6, shade: 0, light: 0, brush: 0 });
  shape(c, oval(2.6, -5.6, 1.7, 1.9, s + 7, 0.1, 7), { fill: PAL.pit, line: D, seed: s + 7, shade: 0, light: 0, brush: 0 });
  ember(c, -1.6, -5.5, 0.6, PAL.ember, { hot: PAL.emberHot, halo: 3.2 });
  ember(c, 2.8, -5.5, 0.6, PAL.ember, { hot: PAL.emberHot, halo: 3.2 });
  stroke(c, [[-2.4, -2.4], [0.4, -1.8], [3.2, -2.4]], { w: 0.5, seed: s + 8 });
  for (const x of [-1.2, 0.4, 2]) stroke(c, [[x, -2.8], [x + 0.2, -1.4]], { w: 0.35, seed: s + 9 + x, taper: false });
}

function calavera(c, s) {
  // Espelma i flama
  shape(c, [[-1, -15.2, 1], [1, -15.2, 1], [1.1, -12.6, 1], [-1.1, -12.6, 1]], { fill: PAL.bone, line: D, seed: s + 1, shade: 0.3, brush: 0 });
  glow(c, 0, -17.2, 8, PAL.ember, 0.6);
  shape(c, [[0, -19.6, 1], [1.3, -17], [0.6, -15.4], [-0.7, -15.4], [-1.2, -17]], { fill: PAL.ember, line: 0.35, seed: s + 2, shade: 0, light: 0.4, brush: 0 });
  shape(c, [[0, -18, 1], [0.6, -16.6], [0, -15.8], [-0.5, -16.6]], { fill: PAL.emberHot, line: 0, shade: 0, light: 0, brush: 0 });
  // Crani
  shape(
    c,
    [[-5.2, -8.4], [-4.8, -11.6], [-2, -13.4], [1.6, -13.4], [4.6, -11.6], [5.2, -8.2], [4, -5.8], [3.2, -3.4, 1], [-3, -3.4, 1], [-4, -5.8]],
    { fill: PAL.bone, line: L, seed: s + 3, shade: 0.5, light: 0.2, brush: 5 },
  );
  // Conques, nas i dents
  shape(c, oval(-2, -8.6, 1.7, 2, s + 4, 0.1, 7), { fill: PAL.pit, line: D, seed: s + 4, shade: 0, light: 0, brush: 0 });
  shape(c, oval(2.4, -8.6, 1.7, 2, s + 5, 0.1, 7), { fill: PAL.pit, line: D, seed: s + 5, shade: 0, light: 0, brush: 0 });
  ember(c, -1.8, -8.5, 0.6, PAL.ember, { hot: PAL.emberHot, halo: 3.4 });
  ember(c, 2.6, -8.5, 0.6, PAL.ember, { hot: PAL.emberHot, halo: 3.4 });
  shape(c, [[0.2, -6.6, 1], [0.9, -5.2, 1], [-0.5, -5.2, 1]], { fill: PAL.pit, line: 0, shade: 0, light: 0, brush: 0 });
  for (const x of [-1.8, -0.6, 0.6, 1.8]) stroke(c, [[x, -4.6], [x, -3.4]], { w: 0.35, seed: s + 6 + x, taper: false });
  stroke(c, [[-3.4, -10.8], [-2.2, -11.8]], { w: 0.35, seed: s + 9, alpha: 0.6 });
}

function banyut(c, s) {
  // Braços
  shape(c, oval(-8.2, -5.4, 3.1, 4.6, s + 1, 0.07, 9), { fill: PAL.shade, line: L, seed: s + 1, shade: 0.45, brush: 2 });
  shape(c, oval(8.4, -5.4, 3.1, 4.6, s + 2, 0.07, 9), { fill: PAL.dusk, line: L, seed: s + 2, shade: 0.45, brush: 2 });
  // Banyes
  shape(c, [[-4.4, -15.6], [-8.6, -18.2], [-9.6, -22.4, 1], [-6, -19.4], [-2.6, -17.2]], { fill: PAL.bone, line: L * 0.9, seed: s + 3, shade: 0.45, brush: 1 });
  shape(c, [[4.4, -15.6], [8.6, -18.2], [9.6, -22.4, 1], [6, -19.4], [2.6, -17.2]], { fill: PAL.bone, line: L * 0.9, seed: s + 4, shade: 0.45, brush: 1 });
  // Cos geperut
  shape(
    c,
    [[-7.2, 0.2], [-8, -6], [-6.6, -13], [-2.6, -17.4], [2.6, -17.4], [6.6, -13], [8, -6], [7.2, 0.2], [3, 0.8], [0, 0.2], [-3, 0.8]],
    { fill: PAL.dusk, line: L * 1.1, seed: s + 5, shade: 0.55, light: 0.16, brush: 9 },
  );
  // Panxa clara
  shape(c, oval(0.4, -5, 4.4, 4.4, s + 6, 0.06, 9), { fill: PAL.slate, line: 0.45, seed: s + 6, shade: 0.35, brush: 3 });
  // Ulls i celles
  ember(c, -2.2, -12, 0.9, PAL.ember, { hot: PAL.emberHot, tilt: 0.4, slit: 0.6, halo: 3.6 });
  ember(c, 2.8, -12, 0.9, PAL.ember, { hot: PAL.emberHot, tilt: -0.4, slit: 0.6, halo: 3.6 });
  stroke(c, [[-4.2, -14], [-1, -12.8]], { w: 0.9, seed: s + 7, taper: false });
  stroke(c, [[4.8, -14], [1.6, -12.8]], { w: 0.9, seed: s + 8, taper: false });
  // Boca amb ullals
  stroke(c, [[-2.6, -8.8], [0.3, -8.2], [3.2, -8.8]], { w: 0.6, seed: s + 9 });
  shape(c, [[-1.9, -8.7, 1], [-1.3, -10.4, 1], [-0.7, -8.5, 1]], { fill: PAL.bone, line: 0.35, seed: s + 10, shade: 0, brush: 0 });
  shape(c, [[1.3, -8.5, 1], [1.9, -10.4, 1], [2.5, -8.7, 1]], { fill: PAL.bone, line: 0.35, seed: s + 11, shade: 0, brush: 0 });
}

// ---------- Objectes ----------

function roca(c, s) {
  shape(
    c,
    [[-7.6, 1.4, 1], [-8.4, -5, 1], [-5, -10.2, 1], [1.4, -11.6, 1], [7.2, -8.2, 1], [8.4, -1.6, 1], [5, 2, 1], [-3, 2.4, 1]],
    { fill: PAL.slate, line: L * 1.1, seed: s + 1, shade: 0.55, light: 0.2, brush: 8, step: 0.9 },
  );
  // Cara superior més clara
  shape(c, [[-5.6, -6, 1], [-3.6, -9.2, 1], [1.4, -10.2, 1], [5.4, -7.6, 1], [1.6, -5.2, 1]], { fill: PAL.stone, line: 0.45, seed: s + 2, shade: 0.2, brush: 3 });
  stroke(c, [[1.6, -5.2], [2.2, -1.8], [1.4, 1.6]], { w: 0.5, seed: s + 3, alpha: 0.75 });
  stroke(c, [[-5.6, -6], [-4.6, -2.4]], { w: 0.4, seed: s + 4, alpha: 0.6 });
}

function cristall(c, s) {
  glow(c, 0, -6, 15, PAL.ember, 0.5);
  const shard = (x, h, w, lean, k) =>
    shape(c, [[x - w, 0.6, 1], [x - w * 0.7 + lean, -h * 0.7, 1], [x + lean * 1.4, -h, 1], [x + w * 0.8 + lean, -h * 0.62, 1], [x + w, 0.6, 1]], {
      fill: k ? '#ff7a3c' : '#d9401f', line: L * 0.9, seed: s + x * 3, shade: 0.4, light: 0.35, brush: 2,
    });
  shard(-3.6, 8.4, 2.4, -1.2, 0);
  shard(3.8, 7.2, 2.2, 1.1, 0);
  shard(0.2, 12.6, 3, 0.3, 1);
  stroke(c, [[0.3, -11.4], [0, -1]], { w: 0.4, seed: s + 9, color: PAL.emberHot, alpha: 0.8 });
}

function gerra(c, s) {
  shape(
    c,
    [[-3.6, 0.6], [-5.4, -3.6], [-4.6, -8], [-2.2, -10.2], [-2.6, -12, 1], [2.6, -12, 1], [2.2, -10.2], [4.6, -8], [5.4, -3.6], [3.6, 0.6]],
    { fill: PAL.rust, line: L, seed: s + 1, shade: 0.5, light: 0.22, brush: 5 },
  );
  stroke(c, [[-4.8, -6.4], [0, -5.6], [4.8, -6.4]], { w: 0.5, seed: s + 2, alpha: 0.75 });
  stroke(c, [[-2.2, -10.2], [2.2, -10.2]], { w: 0.5, seed: s + 3, taper: false });
  stroke(c, [[-1, -4.4], [0.4, -2.6], [-0.4, -1]], { w: 0.35, seed: s + 4, alpha: 0.6 });
}

// ---------- Sales especials ----------

function cofre(c, s) {
  shape(c, [[-7.6, 0.8, 1], [-7.9, -6.4, 1], [7.9, -6.4, 1], [7.6, 0.8, 1]], { fill: '#6b4a34', line: L, seed: s + 1, shade: 0.5, light: 0.12, brush: 5 });
  shape(c, [[-8.4, -6.2, 1], [-8.2, -10.2], [-4.4, -13], [4.4, -13], [8.2, -10.2], [8.4, -6.2, 1]], { fill: '#80583c', line: L, seed: s + 2, shade: 0.45, light: 0.22, brush: 5 });
  for (const x of [-4.4, 4.4]) stroke(c, [[x, -12.6], [x * 1.02, 0.6]], { w: 1.5, seed: s + 3 + x, color: '#34343c', taper: false });
  stroke(c, [[-8.2, -6.3], [8.2, -6.3]], { w: 0.7, seed: s + 5, taper: false });
  shape(c, oval(0, -5.6, 1.7, 2, s + 6, 0.05, 8), { fill: PAL.gold, line: D, seed: s + 6, shade: 0.4, light: 0.3, brush: 0 });
}

function cofreObert(c, s) {
  glow(c, 0, -9, 17, PAL.gold, 0.5);
  shape(c, [[-8, -6.4, 1], [-7.4, -14], [-3.4, -16.8], [3.4, -16.8], [7.4, -14], [8, -6.4, 1]], { fill: '#573a29', line: L, seed: s + 1, shade: 0.55, brush: 4 });
  shape(c, [[-6.8, -6.2, 1], [-6.2, -9.4], [0, -10.6], [6.2, -9.4], [6.8, -6.2, 1]], { fill: PAL.gold, line: D, seed: s + 2, shade: 0.3, light: 0.5, brush: 2 });
  shape(c, [[-7.6, 0.8, 1], [-7.9, -6.4, 1], [7.9, -6.4, 1], [7.6, 0.8, 1]], { fill: '#6b4a34', line: L, seed: s + 3, shade: 0.5, light: 0.12, brush: 5 });
  for (const x of [-4.4, 4.4]) stroke(c, [[x, -6.2], [x * 1.02, 0.6]], { w: 1.5, seed: s + 4 + x, color: '#34343c', taper: false });
}

function fontDraw(c, s, full) {
  if (full) glow(c, 0, -9, 19, PAL.spirit, 0.42);
  shape(c, [[-4.2, 1, 1], [-3, -4.4], [3, -4.4], [4.2, 1, 1]], { fill: PAL.slate, line: L, seed: s + 1, shade: 0.5, brush: 3 });
  shape(c, [[-9.6, -4.6], [-9.2, -8.8, 1], [9.2, -8.8, 1], [9.6, -4.6], [5.4, -2.6], [-5.4, -2.6]], { fill: PAL.stone, line: L, seed: s + 2, shade: 0.5, light: 0.2, brush: 6 });
  shape(c, oval(0, -8.8, 8.2, 2.3, s + 3, 0.03, 12), { fill: full ? PAL.spirit : PAL.pit, line: D, seed: s + 3, shade: full ? 0.15 : 0, light: full ? 0.5 : 0, brush: 0 });
  if (full) {
    ember(c, 0, -13, 1.2, PAL.spirit, { hot: PAL.spiritHot, slit: 1.9, halo: 3.2 });
    stroke(c, [[-3.4, -9], [0, -8.4], [3.4, -9]], { w: 0.4, seed: s + 4, color: PAL.spiritHot, alpha: 0.8 });
  }
  stroke(c, [[-6.8, -6.6], [-5.6, -4.2]], { w: 0.4, seed: s + 5, alpha: 0.6 });
}

function mercader(c, s) {
  // Motxilla enorme
  shape(c, oval(-4.8, -11.4, 7.6, 8.8, s + 1, 0.07, 10), { fill: '#6b4a34', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 7 });
  stroke(c, [[-10.6, -13], [-4.6, -15.2], [1.4, -13.6]], { w: 0.7, seed: s + 2, alpha: 0.8 });
  shape(c, oval(-9.6, -6.4, 2.6, 2.2, s + 3, 0.08, 7), { fill: '#80583c', line: D, seed: s + 3, shade: 0.4, brush: 1 });
  // Cos
  shape(c, [[-6.4, 0.8], [-7, -6], [-4.4, -11.4], [0.8, -13], [5.6, -11], [7.2, -5], [6.6, 0.8], [2, 1.2], [-2, 1.2]], { fill: PAL.dusk, line: L * 1.05, seed: s + 4, shade: 0.52, light: 0.15, brush: 7 });
  // Barret d'ala ampla
  shape(c, [[-3.2, -13.2], [-2.2, -18.2], [3.4, -18], [4.2, -13.2]], { fill: PAL.shade, line: L, seed: s + 5, shade: 0.4, brush: 2 });
  shape(c, [[-9, -11.8], [-3, -13.8], [3.8, -13.8], [10, -11.4], [4, -10.4], [-3, -10.6]], { fill: PAL.shade, line: L, seed: s + 6, shade: 0.4, brush: 2 });
  stroke(c, [[-2.8, -14.4], [3.8, -14.4]], { w: 0.8, seed: s + 7, color: PAL.gold, taper: false });
  // Ulls daurats i bossa de monedes
  ember(c, -0.4, -8.4, 0.75, PAL.gold, { hot: '#fff6d8', slit: 1.3, halo: 3.2 });
  ember(c, 3.2, -8.4, 0.75, PAL.gold, { hot: '#fff6d8', slit: 1.3, halo: 3.2 });
  stroke(c, [[-3.4, -5.2], [1.4, -4.4], [5.8, -5.4]], { w: 0.5, seed: s + 8, alpha: 0.7 });
  shape(c, oval(6.4, -2.8, 2.2, 2.5, s + 9, 0.06, 8), { fill: PAL.gold, line: D, seed: s + 9, shade: 0.45, light: 0.3, brush: 1 });
  stroke(c, [[5.6, -5.2], [7.2, -5.2]], { w: 0.6, seed: s + 10, taper: false });
}

function porta(c, s) {
  shape(c, [[-13.6, 0.4, 1], [-13.6, -13], [-9.6, -19.8], [0, -22.2], [9.6, -19.8], [13.6, -13], [13.6, 0.4, 1]], { fill: PAL.stone, line: L * 1.1, seed: s + 1, shade: 0.5, light: 0.18, brush: 7 });
  for (const [x0, y0, x1, y1] of [[-13, -8, -9.8, -8.6], [13, -8, 9.8, -8.6], [-10.6, -17, -7.6, -14.6], [10.6, -17, 7.6, -14.6], [0, -21.8, 0, -18.4]]) stroke(c, [[x0, y0], [x1, y1]], { w: 0.5, seed: s + x0, alpha: 0.75, taper: false });
  shape(c, [[-9.6, 0.4, 1], [-9.6, -12], [-6.4, -16.6], [0, -18.2], [6.4, -16.6], [9.6, -12], [9.6, 0.4, 1]], { fill: '#07060a', line: L, seed: s + 2, shade: 0, light: 0, brush: 0 });
}

function reixa(c, s) {
  for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) {
    const top = -17.6 + Math.abs(x) * 0.42;
    stroke(c, [[x, top], [x, 0.2]], { w: 1.5, seed: s + x, taper: false });
    stroke(c, [[x - 0.2, top + 0.4], [x - 0.2, 0]], { w: 0.6, seed: s + x + 1, color: '#6a6873', taper: false });
  }
  for (const y of [-5.6, -11.6]) {
    stroke(c, [[-9.4, y], [9.4, y]], { w: 1.4, seed: s + y, taper: false });
    stroke(c, [[-9.2, y - 0.2], [9.2, y - 0.2]], { w: 0.55, seed: s + y + 1, color: '#6a6873', taper: false });
  }
}

export const SPRITES = {
  fanaler: { draw: fanaler, box: [-10, -23, 31, 27] },
  fanaler_bola: { draw: fanalerBola, box: [-12, -16, 24, 20] },
  rata: { draw: rata, box: [-14, -15, 28, 19] },
  ratpenat: { draw: ratpenat, box: [-15, -21, 30, 25] },
  ull: { draw: ull, box: [-10, -21, 20, 25] },
  llot: { draw: llot, box: [-12, -15, 24, 20] },
  calavera: { draw: calavera, box: [-10, -27, 20, 28] },
  banyut: { draw: banyut, box: [-15, -27, 30, 32] },
  roca: { draw: roca, box: [-12, -15, 24, 21] },
  cristall: { draw: cristall, box: [-17, -24, 34, 34] },
  gerra: { draw: gerra, box: [-9, -16, 18, 20] },
  cofre: { draw: cofre, box: [-12, -17, 24, 21] },
  cofre_obert: { draw: cofreObert, box: [-18, -27, 36, 31] },
  font: { draw: (c, s) => fontDraw(c, s, true), box: [-20, -29, 40, 33] },
  font_seca: { draw: (c, s) => fontDraw(c, s, false), box: [-13, -13, 26, 17] },
  mercader: { draw: mercader, box: [-16, -22, 30, 26] },
  porta: { draw: porta, box: [-16, -25, 32, 28] },
  reixa: { draw: reixa, box: [-12, -20, 24, 23] },
};

const cache = new Map();
export const BOIL = 3;

// Retorna un canvas amb el sprite ja dibuixat a l'escala demanada (variant = "bullit" del traç).
export function sprite(name, scale, variant = 0) {
  const key = `${name}|${scale}|${variant}`;
  let s = cache.get(key);
  if (s) return s;
  const def = SPRITES[name];
  const [bx, by, bw, bh] = def.box;
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Math.ceil(bw * scale), Math.ceil(bh * scale)) : document.createElement('canvas');
  cv.width = Math.ceil(bw * scale);
  cv.height = Math.ceil(bh * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.translate(-bx, -by);
  def.draw(c, 11 + variant * 101);
  s = { cv, ox: -bx, oy: -by, w: bw, h: bh };
  cache.set(key, s);
  return s;
}

const masks = new Map();
// Silueta d'un sprite en un sol color (per als centelleigs d'impacte).
function mask(name, scale, variant, color) {
  const key = `${name}|${scale}|${variant}|${color}`;
  let m = masks.get(key);
  if (m) return m;
  const s = sprite(name, scale, variant);
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(s.cv.width, s.cv.height) : document.createElement('canvas');
  cv.width = s.cv.width;
  cv.height = s.cv.height;
  const c = cv.getContext('2d');
  c.drawImage(s.cv, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, cv.width, cv.height);
  m = { cv };
  masks.set(key, m);
  return m;
}

export function clearSprites() {
  cache.clear();
  masks.clear();
}

// Dibuixa un sprite al món (unitats lògiques), amb gir i deformació opcionals.
export function drawSprite(ctx, name, x, y, o = {}) {
  const { scale = 1, flip = false, variant = 0, sx = 1, sy = 1, rot = 0, alpha = 1, res = 6, pivotY = 0, tint = null, tintA = 0 } = o;
  const s = sprite(name, res, variant);
  ctx.save();
  ctx.translate(x, y + pivotY);
  if (rot) ctx.rotate(rot);
  ctx.scale((flip ? -1 : 1) * scale * sx, scale * sy);
  ctx.translate(0, -pivotY);
  ctx.globalAlpha *= alpha;
  ctx.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
  if (tint && tintA > 0.01) {
    ctx.globalAlpha *= Math.min(1, tintA);
    ctx.drawImage(mask(name, res, variant, tint).cv, -s.ox, -s.oy, s.w, s.h);
  }
  ctx.restore();
}

export { INK, shape, stroke, ember, glow, oval, curve, paint, ink, rng, trace, withAlpha };
