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

// Guilla: una guineu petita i ràpida
const FOX = '#b06e4c';
function guilla(c, s) {
  // Cua
  shape(c, [[-3, -1.6], [-7.6, -2.4], [-10.8, -6.4], [-10.6, -11.6], [-7.6, -15, 1], [-5.4, -10.6], [-4.2, -5.6]], { fill: FOX, line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 5 });
  shape(c, [[-10.4, -11.4], [-7.6, -15, 1], [-6.2, -11.6], [-8.2, -10]], { fill: PAL.bone, line: D, seed: s + 2, shade: 0.25, brush: 0 });
  // Cos
  shape(c, [[-4.4, 0.6], [-5, -4], [-3.8, -8.6], [0.4, -9.6], [4.2, -8.4], [5, -4], [4.4, 0.6], [1.6, 1.1], [-1.6, 1.1]], { fill: FOX, line: L, seed: s + 3, shade: 0.5, light: 0.18, brush: 6 });
  shape(c, [[-1.4, -7.8], [2.8, -8], [3.6, -3.6], [1.2, -0.4], [-1, -3]], { fill: PAL.bone, line: 0.45, seed: s + 4, shade: 0.25, brush: 2 });
  stroke(c, [[-2.2, -0.4], [-2.4, 1]], { w: 0.8, seed: s + 5 });
  stroke(c, [[2.4, -0.4], [2.8, 1]], { w: 0.8, seed: s + 6 });
  // Orelles
  shape(c, [[-4.8, -15], [-5.6, -21.6, 1], [-1.2, -17.2]], { fill: FOX, line: L * 0.9, seed: s + 7, shade: 0.4, brush: 1 });
  shape(c, [[2, -17.2], [4.8, -22.2, 1], [6.4, -15.2]], { fill: FOX, line: L * 0.9, seed: s + 8, shade: 0.4, brush: 1 });
  shape(c, [[-4.4, -16.4], [-4.9, -19.6, 1], [-2.8, -17.4]], { fill: PAL.shade, line: 0, shade: 0, light: 0, brush: 0 });
  shape(c, [[3.2, -17.4], [4.7, -20.2, 1], [5.4, -16.4]], { fill: PAL.shade, line: 0, shade: 0, light: 0, brush: 0 });
  // Cap amb galtes
  shape(c, [[-6.6, -11.4], [-5.2, -15.6], [-1, -17.6], [3.6, -17.2], [6.8, -14.4], [7.6, -11.2], [4.6, -8.6], [0.4, -8], [-4.2, -8.8]], { fill: '#bb7854', line: L, seed: s + 9, shade: 0.5, light: 0.22, brush: 6 });
  // Musell
  shape(c, [[1.2, -12], [6.4, -12.4], [8.8, -10.6, 1], [5.2, -8.5], [1, -8.8]], { fill: PAL.bone, line: 0.5, seed: s + 10, shade: 0.2, brush: 1 });
  shape(c, oval(8.3, -10.8, 0.75, 0.65, s + 11, 0.05, 6), { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
  ember(c, 0.4, -13.2, 0.8, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
  ember(c, 4.4, -13.4, 0.8, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
  // Mocador
  stroke(c, [[-4.2, -8.8], [0.2, -7.6], [4.6, -8.4]], { w: 1.2, seed: s + 12, color: '#3f8f9c', taper: false });
  shape(c, [[-3.8, -8.6], [-6.4, -6.4, 1], [-4.2, -5.6]], { fill: '#3f8f9c', line: D, seed: s + 13, shade: 0.3, brush: 0 });
}

function guillaBola(c, s) {
  shape(c, oval(0, -6.2, 6, 6, s + 1, 0.04, 12), { fill: FOX, line: L, seed: s + 1, shade: 0.52, light: 0.22, brush: 7 });
  // Cua que l'envolta, amb la punta blanca
  shape(c, [[-5.6, -3.6], [-2, -1.2], [2.6, -1], [5.6, -3.4], [6.2, -6.6, 1], [3.8, -4.6], [0.4, -3.4], [-3.6, -4.4]], { fill: '#bb7854', line: D, seed: s + 2, shade: 0.4, brush: 2 });
  shape(c, [[4.4, -4.2], [6.2, -6.6, 1], [5.9, -3.6]], { fill: PAL.bone, line: 0.4, seed: s + 3, shade: 0.2, brush: 0 });
  shape(c, [[-4.2, -10.4], [-5.4, -13.8, 1], [-1.8, -11.6]], { fill: FOX, line: D, seed: s + 4, shade: 0.4, brush: 0 });
  shape(c, [[1.4, -11.8], [4, -14.2, 1], [4.6, -10.2]], { fill: FOX, line: D, seed: s + 5, shade: 0.4, brush: 0 });
  ember(c, -0.6, -8, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
  ember(c, 2.6, -8, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.4, halo: 3.4 });
}

// Arna: lleugera, amb ales de pols
const WING = '#8f8aa2';
function arna(c, s) {
  for (const k of [-1, 1]) {
    // Ales de dalt i de baix
    shape(c, [[1.4 * k, -9.4], [5.6 * k, -17.4], [11.4 * k, -16.2], [12.8 * k, -10.6], [8.8 * k, -6.6], [2.6 * k, -5.8]], { fill: WING, line: L, seed: s + 1 + k, shade: 0.5, light: 0.2, brush: 5 });
    shape(c, [[2 * k, -5.6], [8.2 * k, -5.8], [9.6 * k, -1.8, 1], [5.4 * k, -0.2], [1.8 * k, -2]], { fill: '#746f86', line: L * 0.9, seed: s + 3 + k, shade: 0.45, brush: 3 });
    // Ull de l'ala
    shape(c, oval(8 * k, -12, 2.1, 2.1, s + 5 + k, 0.05, 9), { fill: '#2a2832', line: D, seed: s + 5 + k, shade: 0, light: 0, brush: 0 });
    shape(c, oval(8 * k, -12, 1, 1, s + 7 + k, 0.05, 7), { fill: '#3f8f9c', line: 0, shade: 0, light: 0.3, brush: 0 });
    stroke(c, [[2.6 * k, -9], [6.4 * k, -14.6], [9.8 * k, -15.4]], { w: 0.4, seed: s + 9 + k, alpha: 0.6 });
    // Antenes plomoses
    stroke(c, [[1.2 * k, -15.4], [2.6 * k, -19.4], [5.2 * k, -21.4]], { w: 0.8, seed: s + 11 + k });
    for (let i = 0; i < 3; i++) stroke(c, [[(2.2 + i * 0.9) * k, -18.2 - i * 0.95], [(3.4 + i * 0.9) * k, -17.4 - i * 0.9]], { w: 0.4, seed: s + 13 + i + k, taper: false });
  }
  // Cos pelut
  shape(c, oval(0, -5.6, 3.9, 5.8, s + 20, 0.1, 12), { fill: PAL.pale, line: L, seed: s + 20, shade: 0.5, light: 0.2, brush: 5 });
  stroke(c, [[-2.4, -4], [0, -3.2], [2.4, -4]], { w: 0.45, seed: s + 21, alpha: 0.7 });
  stroke(c, [[-2, -1.6], [0, -1], [2, -1.6]], { w: 0.45, seed: s + 22, alpha: 0.7 });
  // Collar i cap
  shape(c, [[-4.6, -9.2], [-3, -7.6, 1], [-1.4, -9], [0, -7.4, 1], [1.4, -9], [3, -7.6, 1], [4.6, -9.2], [3, -11], [-3, -11]], { fill: PAL.bone, line: D, seed: s + 23, shade: 0.3, brush: 1 });
  shape(c, oval(0, -12.6, 4.5, 3.9, s + 24, 0.06, 11), { fill: PAL.pale, line: L, seed: s + 24, shade: 0.45, light: 0.22, brush: 4 });
  ember(c, -1.8, -12.6, 1.05, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 3.2 });
  ember(c, 1.9, -12.6, 1.05, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 3.2 });
}

function arnaBola(c, s) {
  // Les ales l'emboliquen
  shape(c, oval(0, -6.2, 6.2, 6, s + 1, 0.04, 12), { fill: WING, line: L, seed: s + 1, shade: 0.52, light: 0.22, brush: 7 });
  stroke(c, [[-0.4, -12], [0.6, -8.6], [-0.2, -4.6], [0.4, -0.6]], { w: 0.6, seed: s + 2, alpha: 0.8 });
  shape(c, oval(-3.2, -5.2, 1.8, 1.8, s + 3, 0.05, 8), { fill: '#2a2832', line: 0.4, seed: s + 3, shade: 0, light: 0, brush: 0 });
  shape(c, oval(-3.2, -5.2, 0.8, 0.8, s + 4, 0.05, 6), { fill: '#3f8f9c', line: 0, shade: 0, light: 0.3, brush: 0 });
  shape(c, oval(3.4, -5.2, 1.8, 1.8, s + 5, 0.05, 8), { fill: '#2a2832', line: 0.4, seed: s + 5, shade: 0, light: 0, brush: 0 });
  shape(c, oval(3.4, -5.2, 0.8, 0.8, s + 6, 0.05, 6), { fill: '#3f8f9c', line: 0, shade: 0, light: 0.3, brush: 0 });
  ember(c, -1.2, -9.2, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 3.2 });
  ember(c, 1.6, -9.2, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 3.2 });
  stroke(c, [[-1, -12], [-2.6, -13.8]], { w: 0.5, seed: s + 7 });
  stroke(c, [[1.2, -12], [2.8, -13.8]], { w: 0.5, seed: s + 8 });
}

// Roc: un tros de pedra amb punys
function roc(c, s) {
  // Punys i peus
  shape(c, oval(-8.2, -4.4, 3, 3.5, s + 1, 0.08, 8), { fill: PAL.slate, line: L, seed: s + 1, shade: 0.5, brush: 2 });
  shape(c, oval(8.4, -4.4, 3, 3.5, s + 2, 0.08, 8), { fill: PAL.slate, line: L, seed: s + 2, shade: 0.5, brush: 2 });
  shape(c, oval(-3.2, 0, 2.6, 1.6, s + 3, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 3, shade: 0.3, brush: 0 });
  shape(c, oval(3.4, 0, 2.6, 1.6, s + 4, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 4, shade: 0.3, brush: 0 });
  // Cos
  shape(
    c,
    [[-6.4, 0.2, 1], [-7.6, -6, 1], [-5.6, -12.8, 1], [-0.8, -16, 1], [4.8, -14, 1], [7.6, -7.2, 1], [6.4, 0.2, 1], [0, 1, 1]],
    { fill: PAL.stone, line: L * 1.15, seed: s + 5, shade: 0.55, light: 0.2, brush: 8, step: 0.9 },
  );
  shape(c, [[-4.6, -11.6, 1], [-0.8, -14.8, 1], [4, -13, 1], [0.6, -10.2, 1]], { fill: '#a8a298', line: 0.45, seed: s + 6, shade: 0.2, brush: 3 });
  // Molsa
  shape(c, [[-5.6, -12.2], [-3, -15.4], [0.6, -16.4], [2.4, -15], [-0.4, -13.6], [-3, -11.2]], { fill: PAL.moss, line: 0.5, seed: s + 7, shade: 0.4, brush: 2 });
  // Escletxa amb els ulls
  shape(c, [[-4.2, -8.8, 1], [4.8, -9, 1], [4.4, -5.4, 1], [-3.8, -5.2, 1]], { fill: PAL.pit, line: D, seed: s + 8, shade: 0, light: 0, brush: 0 });
  ember(c, -1.2, -7.1, 0.85, PAL.spirit, { hot: PAL.spiritHot, slit: 1.3, halo: 3.4 });
  ember(c, 2.5, -7.1, 0.85, PAL.spirit, { hot: PAL.spiritHot, slit: 1.3, halo: 3.4 });
  stroke(c, [[0.6, -5.2], [1.4, -2.6], [0.6, -0.6]], { w: 0.5, seed: s + 9, alpha: 0.75 });
  stroke(c, [[-6, -5], [-4.6, -3]], { w: 0.4, seed: s + 10, alpha: 0.6 });
}

function rocBola(c, s) {
  shape(c, [[-6.6, -3, 1], [-5.2, -10.6, 1], [0.4, -13.2, 1], [6, -10.2, 1], [6.8, -3.4, 1], [2.6, 0.4, 1], [-3.2, 0.2, 1]], { fill: PAL.stone, line: L * 1.1, seed: s + 1, shade: 0.55, light: 0.2, brush: 7, step: 0.9 });
  shape(c, [[-3.6, -9.6, 1], [0.4, -12, 1], [4, -9.8, 1], [0.6, -8, 1]], { fill: '#a8a298', line: 0.4, seed: s + 2, shade: 0.2, brush: 2 });
  shape(c, [[-3.6, -7, 1], [4, -7.2, 1], [3.6, -4.4, 1], [-3.2, -4.2, 1]], { fill: PAL.pit, line: D, seed: s + 3, shade: 0, light: 0, brush: 0 });
  ember(c, -1, -5.7, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.3, halo: 3.4 });
  ember(c, 2, -5.7, 0.7, PAL.spirit, { hot: PAL.spiritHot, slit: 1.3, halo: 3.4 });
  stroke(c, [[-5, -3], [-3.4, -1.4]], { w: 0.4, seed: s + 4, alpha: 0.6 });
}

// ---------- Campament ----------

function foguera(c, s) {
  glow(c, 0, -7, 20, '#ff9a4a', 0.5);
  // Pedres del rotllo
  for (const [x, y, r] of [[-7.4, 0.4, 2.4], [-3.6, 1.6, 2.2], [0.6, 2, 2.3], [4.6, 1.4, 2.2], [7.6, 0.2, 2.2]]) {
    shape(c, oval(x, y, r, r * 0.8, s + x, 0.12, 7), { fill: PAL.slate, line: D, seed: s + 1 + x, shade: 0.45, brush: 1 });
  }
  // Troncs
  shape(c, [[-7, -1.6, 1], [5.6, -5.2, 1], [6.4, -3.2, 1], [-6.2, 0.6, 1]], { fill: '#6b4a34', line: L * 0.9, seed: s + 8, shade: 0.5, brush: 2 });
  shape(c, [[7, -1.6, 1], [-5.6, -5.2, 1], [-6.4, -3.2, 1], [6.2, 0.6, 1]], { fill: '#80583c', line: L * 0.9, seed: s + 9, shade: 0.5, brush: 2 });
  // Flama
  shape(c, [[0, -17.6, 1], [3.2, -11.6], [5, -7], [3.2, -3.2], [0, -2.2], [-3.4, -3.2], [-5, -7.4], [-2.6, -10.6], [-2.2, -13.6]], { fill: PAL.ember, line: 0.7, seed: s + 10, shade: 0, light: 0.4, brush: 0 });
  shape(c, [[0.2, -12.4, 1], [2.2, -8], [1.8, -4.4], [0, -3.4], [-2, -4.6], [-2.2, -8]], { fill: '#ffc45c', line: 0, shade: 0, light: 0.3, brush: 0 });
  shape(c, [[0.1, -8.4, 1], [1, -5.6], [0, -4], [-1, -5.6]], { fill: PAL.emberHot, line: 0, shade: 0, light: 0, brush: 0 });
}

function tenda(c, s) {
  // Lona
  shape(c, [[-13, 0.6, 1], [-1, -17.6, 1], [12, 0.6, 1]], { fill: '#6d655c', line: L * 1.1, seed: s + 1, shade: 0.55, light: 0.18, brush: 8 });
  // Obertura fosca
  shape(c, [[-4.6, 0.6, 1], [-1, -11.6, 1], [2.6, 0.6, 1]], { fill: '#0b0a0e', line: L * 0.9, seed: s + 2, shade: 0, light: 0, brush: 0 });
  stroke(c, [[-1, -17.6], [-1, -21]], { w: 1, seed: s + 3, taper: false });
  shape(c, [[-1, -21], [3.6, -19.6, 1], [-1, -18.2]], { fill: '#3f8f9c', line: D, seed: s + 4, shade: 0.3, brush: 0 });
  // Pedaços i costures
  shape(c, [[4.6, -6.4, 1], [7.2, -6, 1], [7.6, -3.4, 1], [4.8, -3.6, 1]], { fill: '#8a8174', line: 0.45, seed: s + 5, shade: 0.2, brush: 0 });
  stroke(c, [[-8.6, -5], [-6.4, -2.6]], { w: 0.4, seed: s + 6, alpha: 0.6 });
  stroke(c, [[-13, 0.6], [-15.4, 1.6]], { w: 0.6, seed: s + 7 });
  stroke(c, [[12, 0.6], [14.4, 1.6]], { w: 0.6, seed: s + 8 });
}

function tronc(c, s) {
  shape(c, [[-9, -6.2], [7.6, -6.6], [9.8, -3.4], [8, 0.2], [-9, 0.6], [-10.6, -2.8]], { fill: '#6b4a34', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 5 });
  shape(c, [[-4.4, -6.2], [-3.8, -8.4, 1], [-2.2, -8.2, 1], [-2, -6.3]], { fill: '#80583c', line: D, seed: s + 6, shade: 0.3, brush: 0 });
  shape(c, oval(7.9, -3.2, 2.1, 3.3, s + 2, 0.05, 9), { fill: '#c9a878', line: D, seed: s + 2, shade: 0.25, brush: 0 });
  shape(c, oval(7.9, -3.2, 0.9, 1.5, s + 3, 0.05, 7), { fill: null, line: 0.4, seed: s + 3 });
  stroke(c, [[-7.6, -4.2], [-2, -4.6], [3.4, -4.2]], { w: 0.45, seed: s + 4, alpha: 0.6 });
  stroke(c, [[-6, -1.6], [0.6, -1.2]], { w: 0.45, seed: s + 5, alpha: 0.6 });
}

function caixes(c, s) {
  // Caixa gran, caixa petita a sobre i un sac
  shape(c, [[-9, 0.6, 1], [-9.4, -10.4, 1], [2.6, -10.8, 1], [3, 0.6, 1]], { fill: '#6b4a34', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 5 });
  stroke(c, [[-9, -7.6], [2.8, -7.9]], { w: 0.55, seed: s + 2, taper: false });
  stroke(c, [[-9, -2.6], [2.8, -2.7]], { w: 0.55, seed: s + 3, taper: false });
  stroke(c, [[-8.4, -7.2], [2.2, -3]], { w: 0.7, seed: s + 4, taper: false });
  shape(c, [[-7, -10.4, 1], [-7.2, -17, 1], [0, -17.3, 1], [0.2, -10.6, 1]], { fill: '#80583c', line: L * 0.9, seed: s + 5, shade: 0.45, light: 0.2, brush: 3 });
  stroke(c, [[-7, -13.8], [0, -14]], { w: 0.5, seed: s + 6, taper: false });
  shape(c, [[3.4, 0.6], [2.6, -4.4], [4.6, -8], [6, -9.4, 1], [7.4, -9.6, 1], [8.6, -7.8], [10.6, -4], [10, 0.6]], { fill: '#8a8174', line: L * 0.9, seed: s + 7, shade: 0.5, light: 0.2, brush: 3 });
  stroke(c, [[5.2, -8.2], [8, -8.4]], { w: 0.8, seed: s + 8, color: '#3f8f9c', taper: false });
}

function cartell(c, s) {
  shape(c, [[-1.1, 0.6], [-1.3, -15.4], [1, -15.4], [1.2, 0.6]], { fill: '#6b4a34', line: D, seed: s + 1, shade: 0.4, brush: 1 });
  // Post en forma de fletxa
  shape(c, [[-7.6, -17, 1], [5, -17.6, 1], [9, -13.6, 1], [5.2, -9.8, 1], [-7.4, -10.4, 1]], { fill: '#80583c', line: L * 0.9, seed: s + 2, shade: 0.45, light: 0.2, brush: 3 });
  stroke(c, [[-5.4, -14.9], [2.6, -15.2]], { w: 0.6, seed: s + 3, alpha: 0.75, taper: false });
  stroke(c, [[-5.4, -12.5], [0.4, -12.7]], { w: 0.6, seed: s + 4, alpha: 0.75, taper: false });
  shape(c, oval(-0.1, -13.7, 0.6, 0.6, s + 5, 0, 6), { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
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

// ---------- Enemics del Pantà ----------

function gripau(c, s) {
  const skin = '#5f6f4b';
  // Potes del darrere, plegades
  shape(c, oval(-6, -1.8, 3.4, 2.5, s + 1, 0.08, 8), { fill: '#4b583c', line: L * 0.9, seed: s + 1, shade: 0.45, brush: 2 });
  shape(c, oval(6.4, -1.4, 2.7, 2, s + 2, 0.08, 8), { fill: '#4b583c', line: L * 0.9, seed: s + 2, shade: 0.45, brush: 2 });
  // Cos ample i aixafat
  shape(
    c,
    [[-8.2, -0.4], [-8.8, -4.8], [-6.6, -8.6], [-2.4, -10.2], [2.6, -10.4], [6.8, -8.8], [9, -5.2], [8.4, -1], [4, 0.7], [-3, 0.9]],
    { fill: skin, line: L, seed: s + 3, shade: 0.55, light: 0.18, brush: 7 },
  );
  // Gola clara
  shape(c, [[-0.6, -0.2], [1.2, -3.6], [5.6, -4.6], [8.2, -3], [6.4, -0.2], [3, 0.5]], { fill: '#a3ad83', line: 0.45, seed: s + 4, shade: 0.3, brush: 2 });
  // Ulls sortints
  shape(c, oval(-1.2, -10.8, 2.8, 2.7, s + 5, 0.06, 9), { fill: '#6c7d55', line: L * 0.85, seed: s + 5, shade: 0.4, light: 0.2, brush: 1 });
  shape(c, oval(4.8, -10.6, 2.8, 2.7, s + 6, 0.06, 9), { fill: '#6c7d55', line: L * 0.85, seed: s + 6, shade: 0.4, light: 0.2, brush: 1 });
  ember(c, -0.8, -10.9, 1, PAL.ember, { hot: PAL.emberHot, slit: 0.55, halo: 3.2 });
  ember(c, 5.2, -10.7, 1, PAL.ember, { hot: PAL.emberHot, slit: 0.55, halo: 3.2 });
  // Boca ampla i berrugues
  stroke(c, [[-2.4, -6.6], [2.4, -5.4], [6.6, -5.6], [8.6, -6.8]], { w: 0.65, seed: s + 7 });
  for (const [x, y, r] of [[-5.4, -5.4, 0.9], [-3.4, -8.2, 0.7], [-6.2, -2.8, 0.6], [1.6, -8.4, 0.6]]) {
    shape(c, oval(x, y, r, r * 0.9, s + x, 0.1, 6), { fill: '#8a9a6a', line: 0.3, seed: s + 8 + x, shade: 0.2, brush: 0 });
  }
  // Pota del davant
  stroke(c, [[3.4, -2.6], [3.8, 0.2], [6, 0.9]], { w: 1, seed: s + 12 });
  stroke(c, [[3.8, 0.2], [4.6, 1.3]], { w: 0.6, seed: s + 13 });
}

function bolet(c, s) {
  glow(c, 0, -9, 14, '#b78ad0', 0.22);
  // Peu
  shape(c, [[-3.8, 0.7], [-4.4, -3], [-3.2, -7.4], [3.2, -7.4], [4.4, -3], [3.8, 0.7], [0, 1.2]], { fill: PAL.bone, line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 4 });
  // Faldilla sota el barret
  shape(c, [[-5, -7], [-3.4, -5.4, 1], [-1.6, -6.6], [0, -5.2, 1], [1.6, -6.6], [3.4, -5.4, 1], [5, -7]], { fill: PAL.pale, line: D, seed: s + 2, shade: 0.3, brush: 0 });
  // Barret
  shape(
    c,
    [[-9, -6.6], [-8.6, -10.6], [-5.2, -14.8], [0, -16.4], [5.2, -14.8], [8.6, -10.6], [9, -6.6], [4.6, -7.8], [0, -7.2], [-4.6, -7.8]],
    { fill: PAL.plum, line: L * 1.05, seed: s + 3, shade: 0.55, light: 0.22, brush: 7 },
  );
  for (const [x, y, rx, ry] of [[-4.4, -11.4, 1.7, 1.3], [1, -13.6, 2, 1.4], [5.4, -10.4, 1.4, 1.1], [-0.6, -9.6, 1, 0.8]]) {
    shape(c, oval(x, y, rx, ry, s + x * 2, 0.12, 7), { fill: '#cdbdcf', line: 0.35, seed: s + 4 + x, shade: 0.2, brush: 0 });
  }
  // Ulls endormiscats i boca
  shape(c, oval(-1.6, -3.9, 1.25, 1.5, s + 9, 0.1, 7), { fill: PAL.pit, line: 0.4, seed: s + 9, shade: 0, light: 0, brush: 0 });
  shape(c, oval(1.9, -3.9, 1.25, 1.5, s + 10, 0.1, 7), { fill: PAL.pit, line: 0.4, seed: s + 10, shade: 0, light: 0, brush: 0 });
  ember(c, -1.5, -3.7, 0.5, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  ember(c, 2, -3.7, 0.5, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  stroke(c, [[-0.7, -1.4], [0.2, -1], [1.1, -1.4]], { w: 0.4, seed: s + 11 });
}

function cargol(c, s) {
  // Peu tou, amb el cap aixecat a la dreta
  shape(
    c,
    [[-8, 0.7], [-8.8, -1.4], [-5.4, -3], [2, -3.2], [5.8, -4.6], [7.4, -8.2], [10, -8], [10.2, -4.4], [8.4, -1], [5.4, 0.8], [0, 1.1]],
    { fill: '#98a277', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 4 },
  );
  // Banyes amb ulls
  stroke(c, [[9.2, -7.8], [10.6, -12]], { w: 0.85, seed: s + 2, taper: false });
  stroke(c, [[7.6, -8], [7.2, -12.2]], { w: 0.85, seed: s + 3, taper: false });
  ember(c, 10.8, -12.6, 0.85, PAL.ember, { hot: PAL.emberHot, halo: 3.2 });
  ember(c, 7.1, -12.8, 0.85, PAL.ember, { hot: PAL.emberHot, halo: 3.2 });
  stroke(c, [[8.6, -4.6], [9.8, -4.2]], { w: 0.4, seed: s + 4 });
  // Closca de pedra
  shape(c, oval(-1.6, -8.6, 7.6, 7.4, s + 5, 0.035, 14), { fill: '#7c766e', line: L * 1.25, seed: s + 5, shade: 0.58, light: 0.26, brush: 8 });
  // Espiral
  const sp = [];
  for (let i = 0; i <= 22; i++) {
    const a = 0.3 + i * 0.52;
    const r = 6 - i * 0.25;
    sp.push([-1.6 + Math.cos(a) * r, -8.6 + Math.sin(a) * r * 0.97]);
  }
  stroke(c, sp, { w: 0.75, seed: s + 6, taper: true });
  // Clivelles i brillantor de la closca
  stroke(c, [[-6.4, -12.4], [-5, -11], [-5.6, -9.6]], { w: 0.35, seed: s + 7, alpha: 0.7 });
  stroke(c, [[-4.2, -14.4], [-1.4, -15.4], [1.6, -14.8]], { w: 0.5, seed: s + 8, color: '#b9b2a6', alpha: 0.7 });
}

// ---------- Enemics de la Brasa ----------

function bomba(c, s) {
  glow(c, 0, -6, 13, PAL.ember, 0.3);
  // Peus
  shape(c, oval(-3.2, -0.1, 2.3, 1.5, s + 1, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 1, shade: 0.3, brush: 0 });
  shape(c, oval(3.4, -0.1, 2.3, 1.5, s + 2, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 2, shade: 0.3, brush: 0 });
  // Cos de ferro
  shape(c, oval(0, -6.8, 6.8, 6.6, s + 3, 0.04, 13), { fill: '#40383e', line: L * 1.15, seed: s + 3, shade: 0.55, light: 0.28, brush: 7 });
  // Esquerdes que brillen
  stroke(c, [[-5.2, -4.6], [-3.2, -3.4], [-2.6, -1.6]], { w: 0.5, seed: s + 4, color: PAL.ember });
  stroke(c, [[4.6, -9.6], [5.6, -7.6]], { w: 0.45, seed: s + 5, color: PAL.ember });
  // Cara enfadada
  ember(c, -1.4, -7.6, 1, PAL.ember, { hot: PAL.emberHot, tilt: 0.45, slit: 0.65, halo: 3.2 });
  ember(c, 3, -7.6, 1, PAL.ember, { hot: PAL.emberHot, tilt: -0.45, slit: 0.65, halo: 3.2 });
  stroke(c, [[-0.8, -4.2], [0.8, -3.5], [2.4, -4.2]], { w: 0.55, seed: s + 6, color: '#ff9a5c' });
  // Broc i metxa encesa
  shape(c, [[-1.8, -12.6, 1], [1.8, -12.6, 1], [1.5, -14.4, 1], [-1.5, -14.4, 1]], { fill: PAL.slate, line: D, seed: s + 7, shade: 0.4, brush: 0 });
  stroke(c, [[0, -14.4], [0.5, -16.6], [2.4, -17.8]], { w: 0.8, seed: s + 8, color: '#a07a58', taper: false });
  glow(c, 2.8, -18.2, 7, '#ffc45c', 0.85);
  ember(c, 2.8, -18.2, 0.85, '#ffb040', { hot: '#fff6d8', halo: 2.6 });
}

function espinosDraw(c, s, out) {
  if (out) glow(c, 0, -7, 18, PAL.ember, 0.32);
  // Punxes: curtes quan descansa, llargues quan ataca
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1.04 + (i / (n - 1)) * 0.92);
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const r0 = 4.8;
    const r1 = out ? 12.6 + (i % 2) * 1.2 : 7.6 + (i % 2) * 0.6;
    const w = out ? 1.7 : 1.9;
    const bx = cx * r0;
    const by = -6.4 + cy * r0;
    shape(c, [[bx - cy * w, by + cx * w, 1], [cx * r1, -6.4 + cy * r1, 1], [bx + cy * w, by - cx * w, 1]], { fill: out ? PAL.bone : PAL.slate, line: D, seed: s + i, shade: 0.4, light: out ? 0.3 : 0.1, brush: 0 });
    if (out) glow(c, cx * r1, -6.4 + cy * r1, 2.6, PAL.ember, 0.7);
  }
  // Peus
  stroke(c, [[-3, -0.8], [-3.6, 0.8]], { w: 0.9, seed: s + 20 });
  stroke(c, [[3, -0.8], [3.8, 0.8]], { w: 0.9, seed: s + 21 });
  // Cos i cara
  shape(c, oval(0, -5.8, 6.8, 6, s + 9, 0.05, 12), { fill: '#5c4349', line: L * 1.05, seed: s + 9, shade: 0.55, light: 0.18, brush: 6 });
  shape(c, oval(1.8, -4.4, 4.2, 3.5, s + 10, 0.06, 9), { fill: '#93706a', line: 0.45, seed: s + 10, shade: 0.35, brush: 2 });
  if (out) {
    ember(c, 0.4, -5.2, 0.95, PAL.ember, { hot: PAL.emberHot, tilt: 0.45, slit: 0.65, halo: 3.4 });
    ember(c, 3.6, -5.2, 0.95, PAL.ember, { hot: PAL.emberHot, tilt: -0.45, slit: 0.65, halo: 3.4 });
    stroke(c, [[0.8, -2.8], [2, -2.2], [3.2, -2.8]], { w: 0.45, seed: s + 11 });
  } else {
    stroke(c, [[-0.5, -5], [0.4, -4.6], [1.3, -5]], { w: 0.5, seed: s + 12 });
    stroke(c, [[2.7, -5], [3.6, -4.6], [4.5, -5]], { w: 0.5, seed: s + 13 });
    shape(c, oval(2, -2.6, 0.6, 0.5, s + 14, 0.05, 6), { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
  }
}

// ---------- Caps finals ----------

function campana(c, s) {
  const bronze = '#7d6c50';
  glow(c, 0, -6, 22, PAL.ember, 0.2);
  // Peus
  shape(c, oval(-5.4, 0, 3, 1.8, s + 1, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 1, shade: 0.3, brush: 0 });
  shape(c, oval(5.8, 0, 3, 1.8, s + 2, 0.08, 7), { fill: PAL.shade, line: D, seed: s + 2, shade: 0.3, brush: 0 });
  // Boca fosca de la campana i batall
  shape(c, oval(0, -3.4, 11.6, 3.6, s + 3, 0.03, 12), { fill: PAL.pit, line: L, seed: s + 3, shade: 0, light: 0, brush: 0 });
  stroke(c, [[0.6, -6], [0.9, -1.8]], { w: 1.3, seed: s + 4, taper: false });
  shape(c, oval(0.9, -0.6, 2.5, 2.3, s + 5, 0.05, 8), { fill: PAL.bone, line: D, seed: s + 5, shade: 0.45, light: 0.25, brush: 0 });
  // Cos
  shape(
    c,
    [[-13.4, -3.2], [-12.2, -6.2], [-9.4, -9.8], [-8.4, -16.4], [-6.4, -22], [-2.6, -25.2], [2.6, -25.2], [6.4, -22], [8.4, -16.4], [9.4, -9.8], [12.2, -6.2], [13.4, -3.2], [7, -5.4], [0, -6], [-7, -5.4]],
    { fill: bronze, line: L * 1.25, seed: s + 6, shade: 0.6, light: 0.24, brush: 10 },
  );
  // Sanefes
  stroke(c, [[-9.2, -10.6], [-4, -9.4], [0, -9.1], [4, -9.4], [9.2, -10.6]], { w: 0.8, seed: s + 7, taper: false });
  stroke(c, [[-7.2, -19.6], [0, -18.6], [7.2, -19.6]], { w: 0.6, seed: s + 8, alpha: 0.8, taper: false });
  stroke(c, [[-6, -22.4], [-3, -24.2]], { w: 0.5, seed: s + 9, color: '#b7a37c', alpha: 0.7 });
  // Esquerda
  stroke(c, [[4.2, -24.4], [3, -21.4], [4.8, -19.4], [3.8, -17.2]], { w: 0.65, seed: s + 10 });
  // Ulls dins de conques fosques
  shape(c, oval(-3.4, -14, 2.4, 2.8, s + 11, 0.08, 8), { fill: PAL.pit, line: D, seed: s + 11, shade: 0, light: 0, brush: 0 });
  shape(c, oval(3.6, -14, 2.4, 2.8, s + 12, 0.08, 8), { fill: PAL.pit, line: D, seed: s + 12, shade: 0, light: 0, brush: 0 });
  ember(c, -3.2, -13.8, 1.05, PAL.ember, { hot: PAL.emberHot, tilt: 0.4, slit: 0.7, halo: 3.6 });
  ember(c, 3.8, -13.8, 1.05, PAL.ember, { hot: PAL.emberHot, tilt: -0.4, slit: 0.7, halo: 3.6 });
  // Nansa
  const nansa = [[-2.6, -24.8], [-3, -28.6], [0, -30.4], [3, -28.6], [2.6, -24.8]];
  stroke(c, nansa, { w: 2.2, seed: s + 13, taper: false });
  stroke(c, nansa, { w: 0.9, seed: s + 13, color: '#9a876a', taper: false });
}

function flor(c, s) {
  const stem = '#5f6f4b';
  const head = '#74465f';
  // Arrels
  for (const [k, seed] of [[-1, 1], [1, 2]]) {
    stroke(c, [[k * 1.6, 0], [k * 6.4, -1], [k * 10.4, 0.6], [k * 13.4, -0.4]], { w: 1.3, seed: s + seed, color: '#3d4632' });
    stroke(c, [[k * 5.4, -0.6], [k * 7.6, 1.6]], { w: 0.8, seed: s + seed + 2, color: '#3d4632' });
  }
  // Fulles
  shape(c, [[-1.6, -3.6], [-7.6, -8.4], [-14, -6.2, 1], [-9, -2.8], [-3, -1.4]], { fill: PAL.moss, line: L, seed: s + 5, shade: 0.5, light: 0.15, brush: 3 });
  shape(c, [[1.6, -3.6], [7.6, -8.4], [14, -6.2, 1], [9, -2.8], [3, -1.4]], { fill: PAL.moss, line: L, seed: s + 6, shade: 0.5, light: 0.15, brush: 3 });
  stroke(c, [[-3, -2.6], [-8, -5.4], [-12.4, -5.8]], { w: 0.4, seed: s + 7, alpha: 0.7 });
  stroke(c, [[3, -2.6], [8, -5.4], [12.4, -5.8]], { w: 0.4, seed: s + 8, alpha: 0.7 });
  // Tija
  shape(c, [[-3.2, 0.7], [-2.6, -5], [-3.4, -10.4], [3.4, -10.4], [2.6, -5], [3.2, 0.7], [0, 1.1]], { fill: stem, line: L, seed: s + 9, shade: 0.5, brush: 3 });
  // Pètals al voltant del cap
  for (let i = 0; i < 8; i++) {
    const a = 0.22 + (i * Math.PI * 2) / 8;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    const ox = 0;
    const oy = -18;
    shape(
      c,
      [[ox + cx * 6 - cy * 3.4, oy + cy * 5.4 + cx * 3.4], [ox + cx * 13.6, oy + cy * 12.2, 1], [ox + cx * 6 + cy * 3.4, oy + cy * 5.4 - cx * 3.4]],
      { fill: i % 2 ? '#93566f' : '#a2627a', line: L * 0.9, seed: s + 10 + i, shade: 0.5, light: 0.15, brush: 2 },
    );
  }
  // Cap
  shape(c, oval(0, -18, 9.4, 8.6, s + 20, 0.04, 14), { fill: head, line: L * 1.25, seed: s + 20, shade: 0.58, light: 0.2, brush: 9 });
  for (const [x, y, r] of [[-6, -21.6, 0.9], [5.6, -22.6, 0.8], [-0.4, -24.4, 0.7], [7, -18.4, 0.6]]) {
    shape(c, oval(x, y, r, r * 0.85, s + x, 0.1, 6), { fill: '#a87c94', line: 0.3, seed: s + 21 + x, shade: 0.2, brush: 0 });
  }
  // Boca amb dents
  glow(c, 0, -14, 9, PAL.ember, 0.35);
  shape(c, [[-7, -16.6], [-3.4, -14.6], [0, -14.2], [3.4, -14.6], [7, -16.6], [5, -11.8], [0, -10], [-5, -11.8]], { fill: '#1a0d12', line: L * 0.9, seed: s + 26, shade: 0, light: 0, brush: 0 });
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) {
    const y = -15.4 + Math.abs(x) * 0.16;
    shape(c, [[x - 1, y, 1], [x, y + 2.8, 1], [x + 1, y, 1]], { fill: PAL.bone, line: 0.35, seed: s + 30 + x, shade: 0, brush: 0 });
  }
  for (const x of [-2.6, 0, 2.6]) shape(c, [[x - 0.9, -11, 1], [x, -13, 1], [x + 0.9, -11, 1]], { fill: PAL.bone, line: 0.35, seed: s + 36 + x, shade: 0, brush: 0 });
  // Ulls
  ember(c, -3.6, -20.4, 1, PAL.ember, { hot: PAL.emberHot, tilt: 0.45, slit: 0.65, halo: 3.6 });
  ember(c, 3.6, -20.4, 1, PAL.ember, { hot: PAL.emberHot, tilt: -0.45, slit: 0.65, halo: 3.6 });
}

function forjador(c, s) {
  const iron = '#4c4349';
  glow(c, 0, -7, 24, PAL.ember, 0.28);
  // Braç del fons i xemeneia
  shape(c, oval(-10.6, -7, 3.6, 5.6, s + 1, 0.07, 9), { fill: PAL.shade, line: L, seed: s + 1, shade: 0.45, brush: 2 });
  shape(c, [[-8.6, -17.6, 1], [-9.2, -25.2, 1], [-4.4, -25.6, 1], [-4.6, -18.4, 1]], { fill: PAL.slate, line: L, seed: s + 2, shade: 0.5, brush: 2 });
  stroke(c, [[-9.6, -23.4], [-4.2, -23.8]], { w: 0.7, seed: s + 3, taper: false });
  glow(c, -6.8, -27, 6, '#ff9a5c', 0.6);
  // Cos
  shape(
    c,
    [[-9.2, 0.5], [-10.6, -8], [-9.2, -16.2], [-5, -19.8], [5, -19.8], [9.2, -16.2], [10.6, -8], [9.2, 0.5], [4, 1.1], [0, 0.5], [-4, 1.1]],
    { fill: iron, line: L * 1.25, seed: s + 4, shade: 0.6, light: 0.18, brush: 10 },
  );
  // Graella amb la brasa a dins
  shape(c, [[-5.8, -2.2, 1], [-6.2, -9, 1], [6.2, -9, 1], [5.8, -2.2, 1]], { fill: PAL.ember, line: L, seed: s + 5, shade: 0.15, light: 0.5, brush: 0 });
  shape(c, [[-3.6, -3.4], [-4, -7.6], [4, -7.6], [3.6, -3.4]], { fill: '#ffd28a', line: 0, shade: 0, light: 0.4, brush: 0 });
  for (const x of [-3.1, 0, 3.1]) stroke(c, [[x, -9], [x, -2.2]], { w: 1.2, seed: s + 6 + x, taper: false });
  // Visera
  shape(c, [[-5.4, -11.4, 1], [-4.8, -17.8], [4.8, -17.8], [5.4, -11.4, 1]], { fill: '#6a5c5e', line: L, seed: s + 10, shade: 0.5, light: 0.15, brush: 3 });
  shape(c, [[-4, -15.2, 1], [4, -15.2, 1], [3.6, -13.2, 1], [-3.6, -13.2, 1]], { fill: PAL.pit, line: D, seed: s + 11, shade: 0, light: 0, brush: 0 });
  ember(c, -1.8, -14.2, 0.9, PAL.ember, { hot: PAL.emberHot, slit: 0.6, halo: 3.6 });
  ember(c, 1.9, -14.2, 0.9, PAL.ember, { hot: PAL.emberHot, slit: 0.6, halo: 3.6 });
  // Reblons
  for (const [x, y] of [[-8.2, -13], [8.2, -13], [-8.6, -4], [8.6, -4]]) shape(c, oval(x, y, 0.7, 0.7, s + x, 0, 6), { fill: PAL.stone, line: 0.3, seed: s + 12 + x, shade: 0.2, brush: 0 });
  // Martell
  stroke(c, [[8.4, -5.2], [13.6, -12.6]], { w: 2.2, seed: s + 16, taper: false });
  stroke(c, [[8.4, -5.2], [13.6, -12.6]], { w: 0.9, seed: s + 16, color: '#a07a58', taper: false });
  shape(c, [[9.8, -14.4, 1], [13.8, -19, 1], [18.2, -15.2, 1], [14.2, -10.6, 1]], { fill: PAL.stone, line: L * 1.1, seed: s + 17, shade: 0.5, light: 0.25, brush: 3 });
  shape(c, oval(9, -4.6, 2.6, 2.4, s + 18, 0.07, 8), { fill: iron, line: L, seed: s + 18, shade: 0.4, brush: 1 });
}

// ---------- Perills del terra ----------

function boletSalt(c, s) {
  glow(c, 0, -6, 14, '#b7f26a', 0.3);
  shape(c, [[-3.2, 0.8, 1], [-3.8, -4.4], [3.8, -4.4], [3.2, 0.8, 1]], { fill: PAL.bone, line: L, seed: s + 1, shade: 0.5, brush: 2 });
  shape(
    c,
    [[-9.6, -3.4], [-9, -7.6], [-5.2, -11], [0, -12], [5.2, -11], [9, -7.6], [9.6, -3.4], [4.4, -4.8], [0, -4.4], [-4.4, -4.8]],
    { fill: '#7f9c4e', line: L * 1.1, seed: s + 2, shade: 0.55, light: 0.3, brush: 6 },
  );
  stroke(c, [[-6.4, -6.8], [-3, -8.6], [0, -9], [3, -8.6], [6.4, -6.8]], { w: 0.8, seed: s + 3, color: '#d7efa0', taper: false });
  stroke(c, [[-3, -10.4], [0, -10.9], [3, -10.4]], { w: 0.6, seed: s + 4, color: '#d7efa0', taper: false, alpha: 0.8 });
}

// Placa de punxes vista des de dalt: k = 0 amagades, 1 treuen la punta, 2 a fora
function punxesDraw(c, s, k) {
  shape(c, [[-9.6, -7.2, 1], [9.6, -7.2, 1], [9.6, 7.2, 1], [-9.6, 7.2, 1]], { fill: '#3b3a42', line: L, seed: s + 1, shade: 0.4, light: 0.1, brush: 3 });
  stroke(c, [[-8.2, -5.8], [8.2, -5.8]], { w: 0.4, seed: s + 2, color: '#5d5b66', alpha: 0.8, taper: false });
  let i = 0;
  for (const y of [-3.2, 3.6]) {
    for (const x of [-5.8, 0, 5.8]) {
      i++;
      shape(c, oval(x, y, 1.5, 1.1, s + i, 0.05, 7), { fill: '#0b0a0e', line: 0.35, seed: s + 3 + i, shade: 0, light: 0, brush: 0 });
      if (!k) continue;
      const h = k === 1 ? 2.6 : 7.4;
      shape(c, [[x - 1.3, y + 0.2, 1], [x, y - h, 1], [x + 1.3, y + 0.2, 1]], { fill: k === 1 ? PAL.stone : PAL.bone, line: D, seed: s + 10 + i, shade: 0.4, light: 0.3, brush: 0 });
    }
  }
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
  guilla: { draw: guilla, box: [-14, -25, 28, 29] },
  guilla_bola: { draw: guillaBola, box: [-12, -17, 24, 21] },
  arna: { draw: arna, box: [-16, -25, 32, 29] },
  arna_bola: { draw: arnaBola, box: [-12, -17, 24, 21] },
  roc: { draw: roc, box: [-14, -20, 28, 24] },
  roc_bola: { draw: rocBola, box: [-12, -17, 24, 21] },
  foguera: { draw: foguera, box: [-22, -30, 44, 36] },
  tenda: { draw: tenda, box: [-18, -24, 36, 28] },
  tronc: { draw: tronc, box: [-13, -11, 26, 14] },
  caixes: { draw: caixes, box: [-12, -20, 25, 23] },
  cartell: { draw: cartell, box: [-10, -20, 22, 23] },
  rata: { draw: rata, box: [-14, -15, 28, 19] },
  ratpenat: { draw: ratpenat, box: [-15, -21, 30, 25] },
  ull: { draw: ull, box: [-10, -21, 20, 25] },
  llot: { draw: llot, box: [-12, -15, 24, 20] },
  calavera: { draw: calavera, box: [-10, -27, 20, 28] },
  banyut: { draw: banyut, box: [-15, -27, 30, 32] },
  gripau: { draw: gripau, box: [-12, -17, 24, 21] },
  bolet: { draw: bolet, box: [-16, -25, 32, 29] },
  cargol: { draw: cargol, box: [-12, -19, 27, 23] },
  bomba: { draw: bomba, box: [-14, -27, 28, 30] },
  espinos: { draw: (c, s) => espinosDraw(c, s, false), box: [-12, -18, 24, 21] },
  espinos_fora: { draw: (c, s) => espinosDraw(c, s, true), box: [-19, -27, 38, 30] },
  campana: { draw: campana, box: [-23, -33, 46, 38] },
  flor: { draw: flor, box: [-17, -34, 34, 38] },
  forjador: { draw: forjador, box: [-25, -34, 48, 38] },
  bolet_salt: { draw: boletSalt, box: [-15, -21, 30, 24] },
  punxes: { draw: (c, s) => punxesDraw(c, s, 0), box: [-12, -12, 24, 22] },
  punxes_mig: { draw: (c, s) => punxesDraw(c, s, 1), box: [-12, -12, 24, 22] },
  punxes_fora: { draw: (c, s) => punxesDraw(c, s, 2), box: [-12, -14, 24, 24] },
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
