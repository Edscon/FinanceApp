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
  rust: '#9c624a',
  plum: '#6f4c78',
  blood: '#b8262e',
  steel: '#a9c0d6', // l'escut del guardià
  balm: '#8fe07a', // el foc que cura
  balmHot: '#f2ffd8',
  amethyst: '#d9a0ff', // la llum lila de la Geoda
  amethystHot: '#f6e9ff',
  magenta: '#ff6fd8', // nuclis petits: la drusa i el Reflex
  magentaHot: '#ffd3f4',
  glass: '#aeb6d6', // vidre fred dels miralls
  corona: '#8fb4ff', // la corona de l'eclipsi: la llum freda de l'Apagallums
  coronaHot: '#eef4ff',
  lamp: '#ffc45a', // la flama dels fanals de peu
  lampHot: '#fff4cf',
};

const L = 0.62; // gruix del contorn principal
const D = 0.42; // gruix dels detalls

// ---------- Herois ----------
// Tots drets i més alts que amples, amb el cap gros i una sola llum pròpia: l'esperit blau.

// Forma amb l'interior treballat: farcit, després el que dibuixi `inner` (retallat a la forma) i, al final, el contorn
function form(c, P, o, inner) {
  const pts = curve(P, true, o.step || 0.8);
  paint(c, pts, { hatch: 0, ...o });
  if (inner) {
    c.save();
    trace(c, pts, true);
    c.clip();
    inner();
    c.restore();
  }
  if (o.line !== 0) ink(c, pts, { w: o.line || L, seed: o.seed, closed: true, amp: o.amp });
  return pts;
}
// Ombra plana (cel shading) i llum de vora; es fan servir dins de `form`
function dark(c, S, a = 0.26) {
  c.fillStyle = `rgba(12,9,18,${a})`;
  trace(c, curve(S, true), true);
  c.fill();
}
function lit(c, E, color, w = 1.2, a = 0.55) {
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  trace(c, curve(E, false), false);
  c.stroke();
  c.restore();
}
// Ratlles d'ombra fetes a mà, totes en la mateixa direcció
function hatch(c, x, y, n, len, s, gap = 0.95, a = 0.5) {
  for (let i = 0; i < n; i++) stroke(c, [[x + i * gap, y + i * 0.3], [x + i * gap - len * 0.5, y + i * 0.3 + len]], { w: 0.3, seed: s + i, alpha: a, taper: false });
}
// Ulls dels herois: una ametlla de llum inclinada cap al nas (mirada seriosa), amb el cor blanc
function eyes(c, x1, y1, x2, y2, r = 0.62, tilt = 0.3) {
  ember(c, x1, y1, r, PAL.spirit, { hot: PAL.spiritHot, slit: 0.62, tilt, halo: 3.4 });
  ember(c, x2, y2, r, PAL.spirit, { hot: PAL.spiritHot, slit: 0.62, tilt: -tilt, halo: 3.4 });
}
// Ull mig cluc: la parpella tapa la part de dalt de la llum (mirada de murri, o d'ull tocat)
function lidEye(c, x, y, r, s, cut = 0.25, slope = 0, color = PAL.spirit, hot = PAL.spiritHot) {
  glow(c, x, y + r * 0.2, r * 2.7, color, 0.5);
  c.save();
  c.translate(x, y);
  c.rotate(slope);
  c.beginPath();
  c.rect(-r * 2, -r * cut, r * 4, r * 3);
  c.clip();
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(0, 0, r, r * 0.78, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = hot;
  c.beginPath();
  c.ellipse(-r * 0.1, r * 0.14, r * 0.5, r * 0.38, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  const dx = Math.cos(slope) * r * 1.5;
  const dy = Math.sin(slope) * r * 1.5;
  const lx = x + Math.sin(slope) * r * cut;
  const ly = y - Math.cos(slope) * r * cut;
  stroke(c, [[lx - dx, ly - dy], [lx + dx, ly + dy]], { w: 0.62, seed: s, taper: false });
}
// Guspires de llum que s'enlairen o cauen; canvien de lloc d'un fotograma a l'altre
function motes(c, s, list) {
  list.forEach(([x, y, r], i) => {
    const k = (s + i) % 3;
    ember(c, x + (k - 1) * 0.25, y - k * 0.45, r, PAL.spirit, { hot: PAL.spiritHot, halo: 4 });
  });
}
// Flama viva: una llàgrima de llum amb el cor blanc
function flame(c, x, y, h, color, hot) {
  const drop = (k) => {
    const w = h * 0.4 * k;
    const t = h * k;
    c.beginPath();
    c.moveTo(x, y - t);
    c.bezierCurveTo(x + w * 0.5, y - t * 0.55, x + w * 1.25, y - t * 0.1, x + w * 0.55, y + t * 0.3);
    c.bezierCurveTo(x + w * 0.2, y + t * 0.48, x - w * 0.5, y + t * 0.44, x - w * 0.75, y + t * 0.2);
    c.bezierCurveTo(x - w * 1.2, y - t * 0.2, x - w * 0.2, y - t * 0.5, x, y - t);
    c.fill();
  };
  glow(c, x, y, h * 2.4, color, 0.6);
  c.fillStyle = color;
  drop(1);
  c.fillStyle = hot;
  drop(0.55);
}

// Fanaler: encaputxat petit, amb un fanal de flama viva penjat d'un bastó tort
function fanaler(c, s) {
  const CAPA = '#b9b2a4';
  const LLUM = PAL.spirit;
  // Bastó amb el ganxo
  const pal = [[8, 0.4], [8.4, -6], [8, -12.5], [8.6, -18.8], [10.3, -21.6], [12.4, -21.4], [13.1, -19.8]];
  stroke(c, pal, { w: 2, seed: s + 1, taper: false });
  stroke(c, pal, { w: 0.95, seed: s + 1, color: '#8d6a4e', taper: false });
  stroke(c, [[8.05, -4.4], [8.75, -4]], { w: 0.4, seed: s + 30, taper: false, alpha: 0.7 });
  stroke(c, [[7.75, -14.6], [8.5, -14.2]], { w: 0.4, seed: s + 31, taper: false, alpha: 0.7 });
  // Fanal: claror, raigs, gàbia i flama
  glow(c, 13.1, -15, 13, LLUM, 0.4);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = withAlpha(LLUM, 0.2);
  c.lineCap = 'round';
  c.lineWidth = 0.35;
  for (const a of [-2.6, -2.05, -0.5, 0.15, 0.85, 2.3, 2.95]) {
    c.beginPath();
    c.moveTo(13.1 + Math.cos(a) * 4.2, -15 + Math.sin(a) * 4.2);
    c.lineTo(13.1 + Math.cos(a) * 7.4, -15 + Math.sin(a) * 7.4);
    c.stroke();
  }
  c.restore();
  stroke(c, [[13.1, -19.8], [13.1, -18.7]], { w: 0.5, seed: s + 2, taper: false });
  shape(c, [[10.8, -17.5, 1], [13.1, -19.1, 1], [15.4, -17.5, 1]], { fill: '#3d414e', line: D, seed: s + 3, shade: 0.25, light: 0.2, hatch: 0 });
  shape(c, [[11.4, -17.5, 1], [14.8, -17.5, 1], [15.1, -12.7, 1], [11.1, -12.7, 1]], { fill: '#12303a', line: D, seed: s + 4, shade: 0, light: 0, hatch: 0 });
  glow(c, 13.1, -14.8, 3.6, LLUM, 0.85);
  flame(c, 13.1, -14.5, 2.2 * (1 + ((s % 3) - 1) * 0.1), LLUM, PAL.spiritHot); // la flama tremola d'un fotograma a l'altre
  stroke(c, [[11.25, -17.5], [11.05, -12.7]], { w: 0.42, seed: s + 5, taper: false });
  stroke(c, [[14.95, -17.5], [15.15, -12.7]], { w: 0.42, seed: s + 6, taper: false });
  shape(c, [[10.6, -12.8, 1], [15.6, -12.8, 1], [15, -11.7, 1], [11.2, -11.7, 1]], { fill: '#3d414e', line: D, seed: s + 7, shade: 0.3, hatch: 0 });
  motes(c, s, [[16.2, -21, 0.22], [10.6, -22.8, 0.17], [17.6, -17.6, 0.15]]);
  // Botes
  shape(c, oval(-2.5, -0.2, 2, 1.15, s + 8, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 8, shade: 0.3, hatch: 0 });
  shape(c, oval(2.7, -0.2, 2, 1.15, s + 9, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 9, shade: 0.3, hatch: 0 });
  // Capa: una campana curta, amb la vora ondulada
  form(
    c,
    [[-5.9, -0.7, 1], [-4.4, -1.7], [-2.9, -0.6, 1], [-1.4, -1.7], [0.1, -0.6, 1], [1.6, -1.7], [3.1, -0.6, 1], [4.6, -1.7], [6, -0.7, 1], [5.7, -4.6], [4.9, -8.6], [3.6, -10.8], [-3.6, -10.8], [-4.9, -8.6], [-5.8, -4.6]],
    { fill: CAPA, line: L, seed: s + 10, shade: 0.3, light: 0.08 },
    () => {
      dark(c, [[-7, -12], [-2.2, -12], [-3, -6], [-2.2, 0.6], [-7, 0.6]], 0.24);
      dark(c, [[-7, -12], [7, -12], [7, -8.2], [0, -6.6], [-7, -8.2]], 0.3);
      lit(c, [[5.2, -8.6], [5.9, -4.6], [6.1, -0.9]], LLUM, 1.5, 0.5);
    },
  );
  stroke(c, [[-3, -6.4], [-3.5, -3.6], [-3, -1.6]], { w: 0.45, seed: s + 11, alpha: 0.7 });
  stroke(c, [[0.2, -6], [0, -3.4], [0.2, -1.4]], { w: 0.4, seed: s + 12, alpha: 0.55 });
  stroke(c, [[3.2, -6.2], [3.6, -3.6], [3.1, -1.6]], { w: 0.45, seed: s + 13, alpha: 0.7 });
  hatch(c, -5, -5.2, 3, 2.2, s + 40);
  // Bandolera i sarró
  stroke(c, [[-4.6, -9.4], [0.4, -6.2], [4.2, -4.2]], { w: 1.25, seed: s + 14, taper: false });
  stroke(c, [[-4.6, -9.4], [0.4, -6.2], [4.2, -4.2]], { w: 0.6, seed: s + 14, color: '#7b5a45', taper: false });
  shape(c, [[2.6, -5.2, 1], [5.6, -4.6, 1], [5.4, -1.9], [2.6, -2.4]], { fill: '#7b5a45', line: D, seed: s + 15, shade: 0.35, hatch: 0 });
  stroke(c, [[2.7, -4], [4.2, -3.3], [5.5, -3.7]], { w: 0.35, seed: s + 16, taper: false, alpha: 0.8 });
  shape(c, oval(4.1, -3.2, 0.42, 0.42, s + 17, 0.04, 6), { fill: PAL.gold, line: 0.25, seed: s + 17, shade: 0.1, hatch: 0 });
  // Màniga i guant al bastó
  shape(c, [[4.4, -10.2], [9, -9.5, 1], [8.6, -6.9, 1], [4.8, -7]], { fill: CAPA, line: D, seed: s + 18, shade: 0.4, hatch: 0 });
  shape(c, oval(8.3, -8.3, 1.5, 1.45, s + 19, 0.06, 8), { fill: '#34313b', line: D, seed: s + 19, shade: 0.25, light: 0.2, hatch: 0 });
  // Esclavina fosca, cosida, amb un fermall
  form(
    c,
    [[-6.6, -11.6], [-6.9, -8.5], [-3.6, -7.2], [0.2, -6.9], [3.9, -7.3], [6.9, -8.7], [6.5, -11.6]],
    { fill: '#7f7a73', line: D, seed: s + 20, shade: 0.35, light: 0.05 },
    () => {
      dark(c, [[-8, -12], [8, -12], [8, -9.9], [0, -9.2], [-8, -9.9]], 0.3);
      lit(c, [[6.4, -11.4], [6.8, -8.7], [4, -7.4]], LLUM, 1.2, 0.4);
    },
  );
  for (let i = 0; i < 7; i++) {
    const x = -5.2 + i * 1.75;
    const y = -7.9 + Math.abs(i - 3) * 0.33 * -1 + 0.5;
    stroke(c, [[x, y], [x + 0.75, y + 0.05]], { w: 0.3, seed: s + 21 + i, color: '#d9d2c2', taper: false, alpha: 0.85 });
  }
  shape(c, oval(3.2, -9.3, 0.85, 0.85, s + 28, 0.05, 7), { fill: PAL.rust, line: 0.3, seed: s + 28, shade: 0.25, light: 0.35, hatch: 0 });
  // Caputxa: grossa i rodona, amb la punta caiguda enrere
  form(
    c,
    [[-7, -11.2], [-7.7, -15.4], [-6.7, -19.6], [-7.5, -23], [-9.6, -26.4, 1], [-5.4, -25.1], [-1.5, -24.3], [2.6, -22.9], [5.8, -20.3], [7.5, -16.8], [7.5, -13.4], [6.4, -10.8], [2.5, -9.8], [-2.5, -9.8]],
    { fill: '#cdc6b6', line: L, seed: s + 32, shade: 0.28, light: 0.14 },
    () => {
      dark(c, [[-11, -28], [-4.6, -28], [-5.4, -22], [-5.2, -16], [-3.6, -9], [-11, -9]], 0.22);
      dark(c, [[-8, -12.6], [8, -12.6], [8, -9], [-8, -9]], 0.16);
      lit(c, [[4.6, -21.4], [7.3, -16.9], [7.4, -13.4], [6.3, -11]], LLUM, 1.6, 0.6);
    },
  );
  stroke(c, [[-8.4, -25.6], [-4.4, -23.9], [-0.6, -22.4], [1.2, -20.6]], { w: 0.4, seed: s + 33, alpha: 0.55 });
  hatch(c, -6.4, -18.6, 3, 2.4, s + 44);
  // Un pedaç cosit
  shape(c, [[-5.3, -15.2, 1], [-3.2, -15.6, 1], [-2.9, -13.5, 1], [-5, -13.1, 1]], { fill: '#a39c8f', line: 0.3, seed: s + 34, shade: 0.2, hatch: 0 });
  stroke(c, [[-5.6, -14.4], [-4.9, -14.3]], { w: 0.28, seed: s + 35, taper: false });
  stroke(c, [[-3.4, -12.9], [-3.3, -13.6]], { w: 0.28, seed: s + 36, taper: false });
  stroke(c, [[-4.4, -15.9], [-4.3, -15.2]], { w: 0.28, seed: s + 37, taper: false });
  // La cara, sempre a l'ombra, amb el folre de la caputxa a la vora
  form(c, oval(1.4, -15.5, 4.4, 4, s + 38, 0.04, 12), { fill: PAL.pit, line: D * 1.1, seed: s + 38, shade: 0, light: 0 }, () => {
    lit(c, [[-2.6, -18.2], [-3.1, -15.4], [-2.4, -12.8]], '#4a4753', 1.5, 0.9);
    lit(c, [[5.2, -17.2], [5.9, -15.2], [5.2, -13.2]], LLUM, 1, 0.3);
  });
  eyes(c, -0.3, -15.4, 3.2, -15.3, 0.86, 0.3);
}

function fanalerBola(c, s) {
  // Forma de bola: la capa enrotllada amb la punta de la caputxa fent de cua
  shape(c, [[-4.4, -9.8], [-9.2, -12.8, 1], [-6, -6.4]], { fill: '#cdc6b6', line: L, seed: s + 1, shade: 0.5, hatch: 0 });
  form(c, oval(0, -6.2, 6.2, 6.2, s + 2, 0.03, 14), { fill: '#cdc6b6', line: L, seed: s + 2, shade: 0.3, light: 0.16 }, () => {
    dark(c, [[-7, -1], [-5.4, -4.6], [0, -2.6], [5.4, -4.6], [7, -1], [7, 1], [-7, 1]], 0.26);
    lit(c, [[3.6, -11], [6, -7.6], [5.8, -4]], PAL.spirit, 1.3, 0.45);
  });
  form(c, [[-5.8, -7.4], [-1, -5.6], [4.6, -6.4], [6, -4.2, 1], [1.2, -3.1], [-4.8, -4.5, 1]], { fill: '#7f7a73', line: D, seed: s + 4, shade: 0.35 });
  stroke(c, [[-3.8, -2.6], [-1.6, -1.2], [1.6, -1.1], [3.9, -2.8]], { w: 0.5, seed: s + 3, alpha: 0.7 });
  shape(c, oval(1.8, -8.7, 3.3, 2.5, s + 5, 0.05), { fill: PAL.pit, line: D, seed: s + 5, shade: 0, light: 0, hatch: 0 });
  eyes(c, 0.6, -8.7, 3, -8.6, 0.62);
}

// Guilla: una guineu dreta, de cap gros i cua alta, amb un ponxo curt
const FOX = '#b06f50';
const FOX2 = '#c98862';
const SOCK = '#33282b';
const TEAL = '#3b8795';
function guilla(c, s) {
  // Foc follet a la punta de la cua: la llum pròpia de la Guilla
  flame(c, -9.5, -25.3, 3.1 * (1 + ((s % 3) - 1) * 0.1), PAL.spirit, PAL.spiritHot);
  motes(c, s, [[-13.2, -27.6, 0.2], [-6.4, -29.4, 0.17]]);
  // Cua: puja per darrere fins a l'altura del cap, amb la punta clara
  form(
    c,
    [[-2.4, -2.6], [-6.8, -1.5], [-10.8, -4.4], [-12.5, -9.4], [-12.2, -14.8], [-11.2, -19.4], [-9.3, -23, 1], [-7.7, -18], [-7.3, -13], [-6, -8], [-3.4, -5.2]],
    { fill: FOX, line: L, seed: s + 1, shade: 0.3, light: 0.1 },
    () => {
      dark(c, [[-13, -1], [-10.4, -6.4], [-8.2, -3.8], [-3, -4.4], [-2, 0], [-13, 0]], 0.26);
      c.fillStyle = PAL.bone;
      trace(c, curve([[-14, -15.4], [-11.6, -17.4], [-9.8, -15.8], [-7.8, -17.8], [-6.4, -24], [-14, -24]], true), true);
      c.fill();
      lit(c, [[-12.4, -14.6], [-11.4, -19.4], [-9.6, -22.8]], PAL.spirit, 1.5, 0.55);
      lit(c, [[-7.6, -18.2], [-8.6, -21], [-9.2, -22.8]], PAL.spirit, 1.1, 0.4);
    },
  );
  stroke(c, [[-10.6, -8], [-8.6, -6.6], [-6.4, -7.2]], { w: 0.4, seed: s + 2, alpha: 0.55 });
  stroke(c, [[-11, -12], [-9.2, -11], [-7.6, -11.6]], { w: 0.4, seed: s + 3, alpha: 0.55 });
  // Peus foscos
  shape(c, oval(-2.2, -0.2, 2, 1.15, s + 4, 0.05, 8), { fill: SOCK, line: D, seed: s + 4, shade: 0.3, hatch: 0 });
  shape(c, oval(2.9, -0.2, 2, 1.15, s + 5, 0.05, 8), { fill: SOCK, line: D, seed: s + 5, shade: 0.3, hatch: 0 });
  // Ponxo curt, amb la vora en punta i una sanefa
  form(
    c,
    [[-5.2, -1.6, 1], [-5.3, -5.4], [-3.8, -9.4], [0, -10.6], [4, -9.4], [5.6, -5.4], [5.4, -1.6, 1], [2.8, -2.6], [0.1, -0.7, 1], [-2.6, -2.6]],
    { fill: TEAL, line: L, seed: s + 6, shade: 0.3, light: 0.1 },
    () => {
      dark(c, [[-6, -11], [6, -11], [6, -8], [0, -6.4], [-6, -8]], 0.3);
      dark(c, [[-6, -11], [-2.6, -11], [-3.2, -5], [-2.4, 0], [-6, 0]], 0.2);
      lit(c, [[-5, -3.4], [-2.7, -4.2], [0.1, -2.5], [2.8, -4.2], [5.2, -3.4]], '#9fd6dc', 0.55, 0.75);
    },
  );
  stroke(c, [[1.4, -7.2], [1.8, -4.8]], { w: 0.4, seed: s + 7, alpha: 0.55 });
  // Pota que treu el cap
  shape(c, oval(5.2, -5.2, 1.35, 1.25, s + 8, 0.06, 7), { fill: SOCK, line: D, seed: s + 8, shade: 0.25, hatch: 0 });
  // Orelles grosses
  for (const [P, Q, k] of [
    [[[-6.2, -18.2], [-7.4, -26.2, 1], [-1.4, -21.6]], [[-5.6, -19.6], [-6.5, -24.2, 1], [-3, -21.4]], 9],
    [[[2.4, -21.8], [6.2, -27, 1], [7.8, -18.6]], [[3.8, -21.6], [6, -25, 1], [6.8, -20]], 10],
  ]) {
    shape(c, P, { fill: FOX, line: L * 0.95, seed: s + k, shade: 0.35, hatch: 0 });
    shape(c, Q, { fill: '#3a2a2c', line: 0, shade: 0, light: 0, hatch: 0 });
  }
  // Cap ample, amb les galtes en punta i la màscara clara
  form(
    c,
    [[-8.6, -11.4, 1], [-7, -14.4], [-6.6, -18], [-3, -21.3], [1.6, -21.7], [5.6, -19.6], [7.6, -16.2], [10, -13.6, 1], [7.4, -11.2], [3.8, -9.5], [-1, -9.3], [-4.8, -10.2]],
    { fill: FOX2, line: L, seed: s + 11, shade: 0.26, light: 0.16 },
    () => {
      c.fillStyle = PAL.bone;
      trace(c, curve([[-9.4, -11.6], [-5.2, -13.4], [-1.2, -12.2], [1.6, -14.2], [4.8, -15], [10.4, -13.8], [10, -8], [-9.4, -8]], true), true);
      c.fill();
      dark(c, [[-10, -8.6], [-4, -11.6], [2, -11], [8, -12.2], [11, -11], [11, -8], [-10, -8]], 0.2);
      dark(c, [[-9.4, -22], [-5.2, -22], [-5.6, -16], [-6.4, -11], [-9.4, -11]], 0.16);
    },
  );
  stroke(c, [[-0.8, -20.6], [-0.2, -19.2]], { w: 0.4, seed: s + 12, alpha: 0.5 });
  stroke(c, [[0.6, -20.8], [1, -19.5]], { w: 0.4, seed: s + 13, alpha: 0.5 });
  // Nas, boca i celles
  shape(c, oval(9.6, -13.7, 0.8, 0.7, s + 14, 0.04, 7), { fill: PAL.ink, line: 0, shade: 0, light: 0, hatch: 0 });
  stroke(c, [[9, -12.8], [7.6, -11.9], [6.2, -12]], { w: 0.4, seed: s + 15, alpha: 0.85 });
  shape(c, [[6.9, -12, 1], [7.8, -12.1, 1], [7.4, -10.8, 1]], { fill: '#fffaf0', line: 0.28, seed: s + 16, shade: 0, light: 0, hatch: 0 });
  // Mirada de murri: els ulls mig clucs sota la parpella
  lidEye(c, 0.1, -15.2, 1.05, s + 17, 0.22, 0.13);
  lidEye(c, 4.9, -15.4, 1.05, s + 21, 0.22, -0.13);
  // Mocador al coll, amb el nus i les puntes al vent
  shape(c, [[-3.6, -10.6], [-6.8, -11.4], [-9.8, -10, 1], [-7, -9.4], [-8.6, -7.6, 1], [-4, -8.6]], { fill: '#2f6e7b', line: D, seed: s + 18, shade: 0.3, hatch: 0 });
  shape(c, oval(-3.4, -9.7, 1.15, 1.05, s + 19, 0.06, 7), { fill: TEAL, line: D, seed: s + 19, shade: 0.25, light: 0.2, hatch: 0 });
}

function guillaBola(c, s) {
  form(c, oval(0, -6.2, 6, 6, s + 1, 0.03, 14), { fill: FOX, line: L, seed: s + 1, shade: 0.3, light: 0.16 }, () => {
    dark(c, [[-7, -1], [-5.4, -4.6], [0, -2.8], [5.4, -4.6], [7, -1], [7, 1], [-7, 1]], 0.24);
  });
  // Cua que l'envolta, amb la punta blanca
  shape(c, [[-5.6, -3.6], [-2, -1.2], [2.6, -1], [5.6, -3.4], [6.2, -6.6, 1], [3.8, -4.6], [0.4, -3.4], [-3.6, -4.4]], { fill: FOX2, line: D, seed: s + 2, shade: 0.35, hatch: 0 });
  flame(c, 6.9, -7.9, 1.7, PAL.spirit, PAL.spiritHot);
  shape(c, [[4.4, -4.2], [6.2, -6.6, 1], [5.9, -3.6]], { fill: PAL.bone, line: 0.4, seed: s + 3, shade: 0.2, hatch: 0 });
  shape(c, [[-4.2, -10.4], [-5.6, -14.4, 1], [-1.8, -11.6]], { fill: FOX, line: D, seed: s + 4, shade: 0.4, hatch: 0 });
  shape(c, [[1.4, -11.8], [4.2, -14.8, 1], [4.6, -10.2]], { fill: FOX, line: D, seed: s + 5, shade: 0.4, hatch: 0 });
  shape(c, [[-4.9, -8.6], [-8.8, -9.8, 1], [-5.6, -6.2]], { fill: TEAL, line: D, seed: s + 6, shade: 0.3, hatch: 0 });
  lidEye(c, -0.6, -8, 0.78, s + 7, 0.22, 0.13);
  lidEye(c, 2.6, -8, 0.78, s + 8, 0.22, -0.13);
}

// Arna: les ales plegades li fan de capa; coll de pèl, cap rodó i antenes de ploma
const WING = '#8f8aa2';
const WING2 = '#5d5870';
function arna(c, s) {
  // Antenes: llargues, cap amunt i enfora
  for (const k of [-1, 1]) {
    stroke(c, [[1.6 * k, -20.4], [3.2 * k, -24], [6 * k, -26.6], [8.4 * k, -26.2]], { w: 0.85, seed: s + 11 + k });
    for (let i = 0; i < 5; i++) stroke(c, [[(2.5 + i * 1.05) * k, -22.4 - i * 0.95], [(3.9 + i * 1.05) * k, -21.6 - i * 0.85]], { w: 0.36, seed: s + 13 + i + k, taper: false });
  }
  // Peus i cos pelut, entre les ales
  for (const k of [-1, 1]) stroke(c, [[1 * k, -1.6], [1.5 * k, 0.4], [2.6 * k, 0.6]], { w: 0.55, seed: s + 40 + k, taper: false });
  shape(c, oval(0, -5.6, 2.9, 5.2, s + 20, 0.05, 12), { fill: '#d6cfbf', line: D, seed: s + 20, shade: 0.4, hatch: 0 });
  for (const y of [-7.4, -5.4, -3.4, -1.6]) stroke(c, [[-2.4, y], [0, y + 0.6], [2.4, y]], { w: 0.4, seed: s + 21 + y, alpha: 0.65 });
  // Ales plegades: dues peces que cauen des de les espatlles com una capa
  for (const k of [-1, 1]) {
    form(
      c,
      [[0.5 * k, -12.4], [5.6 * k, -13], [8.8 * k, -9.6], [9.6 * k, -4.6], [8.4 * k, -0.2, 1], [5.4 * k, -1.9], [2.9 * k, -0.5, 1], [1.5 * k, -4.6], [0.9 * k, -8.6]],
      { fill: WING, line: L, seed: s + 1 + k, shade: 0.28, light: 0.1 },
      () => {
        // Franja fosca a la vora, i ombra del coll
        dark(c, [[10 * k, -5.2], [5.4 * k, -3.6], [2.2 * k, -2.6], [1.6 * k, 1], [10 * k, 1]], 0.3);
        dark(c, [[0, -13.4], [10 * k, -13.4], [10 * k, -10.6], [0, -9.6]], 0.26);
        if (k > 0) dark(c, [[5.2, -14], [10, -14], [10, 1], [6.8, 1], [7.4, -6]], 0.16);
        lit(c, [[9 * k, -4.8], [5.4 * k, -3.2], [2.4 * k, -2.2]], '#c9c4dc', 0.4, 0.6);
      },
    );
    // Nervis
    stroke(c, [[1.6 * k, -10.6], [4.4 * k, -7], [5.6 * k, -3.4]], { w: 0.38, seed: s + 9 + k, alpha: 0.55 });
    stroke(c, [[3.4 * k, -11.6], [7 * k, -8.4], [8.4 * k, -4.6]], { w: 0.38, seed: s + 52 + k, alpha: 0.5 });
    // Ull de l'ala, amb un punt de llum
    shape(c, oval(5.4 * k, -7.2, 1.9, 2.1, s + 5 + k, 0.04, 10), { fill: '#23212b', line: D, seed: s + 5 + k, shade: 0, light: 0, hatch: 0 });
    shape(c, oval(5.4 * k, -7.2, 1.15, 1.3, s + 7 + k, 0.04, 8), { fill: '#3f6f8a', line: 0, shade: 0, light: 0.2, hatch: 0 });
    ember(c, 5.4 * k, -7.2, 0.5, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 2.6 });
  }
  // Coll de pèl, en flocs
  form(c, [[-6.4, -13.4], [-4.6, -10.2, 1], [-2.4, -12.2], [0, -9.6, 1], [2.4, -12.2], [4.6, -10.2, 1], [6.4, -13.4], [4.4, -15.8], [-4.4, -15.8]], { fill: '#e4decf', line: L * 0.9, seed: s + 23, shade: 0.25 }, () => {
    dark(c, [[-7, -16], [7, -16], [7, -13.4], [0, -12.8], [-7, -13.4]], 0.24);
  });
  stroke(c, [[-3.4, -13.2], [-3, -11.9]], { w: 0.35, seed: s + 24, alpha: 0.5 });
  stroke(c, [[3.2, -13.2], [3.5, -11.9]], { w: 0.35, seed: s + 25, alpha: 0.5 });
  // Cap rodó
  form(c, oval(0, -18.2, 5.6, 5, s + 26, 0.03, 14), { fill: '#cfc8ba', line: L, seed: s + 26, shade: 0.26, light: 0.18 }, () => {
    dark(c, [[2.6, -24], [6.4, -24], [6.4, -12.6], [-1, -12.6], [3.4, -15.6], [4.2, -19.6]], 0.18);
    dark(c, [[-6, -14.6], [0, -13.6], [6, -14.6], [6, -12], [-6, -12]], 0.2);
  });
  stroke(c, [[-0.5, -22.4], [0, -21.2], [0.5, -22.4]], { w: 0.4, seed: s + 27, alpha: 0.55 });
  // Ulls grossos i rodons, com els que porta pintats a les ales
  for (const k of [-1, 1]) {
    shape(c, oval(2.55 * k, -18.2, 1.95, 1.85, s + 29 + k, 0.04, 10), { fill: '#23212b', line: D, seed: s + 29 + k, shade: 0, light: 0, hatch: 0 });
    ember(c, 2.55 * k, -18.2, 1.02, PAL.spirit, { hot: PAL.spiritHot, slit: 0.95, halo: 2.6 });
  }
  // Polsim de les ales, que cau fent llum
  motes(c, s, [[-9.8, -0.6, 0.24], [7.6, 0.2, 0.2], [10.4, -3.6, 0.22], [-10.6, -6.2, 0.18]]);
}

function arnaBola(c, s) {
  // Les ales l'emboliquen
  form(c, oval(0, -6.2, 6.2, 6, s + 1, 0.03, 14), { fill: WING, line: L, seed: s + 1, shade: 0.3, light: 0.16 }, () => {
    dark(c, [[-7, -1], [-5.4, -4.2], [0, -2.4], [5.4, -4.2], [7, -1], [7, 1], [-7, 1]], 0.28);
  });
  stroke(c, [[-0.4, -12], [0.6, -8.6], [-0.2, -4.6], [0.4, -0.6]], { w: 0.6, seed: s + 2, alpha: 0.8 });
  for (const x of [-3.2, 3.4]) {
    shape(c, oval(x, -5.2, 1.8, 1.9, s + 3 + x, 0.05, 8), { fill: '#23212b', line: 0.4, seed: s + 3, shade: 0, light: 0, hatch: 0 });
    ember(c, x, -5.2, 0.5, PAL.spirit, { hot: PAL.spiritHot, slit: 1.2, halo: 2.4 });
  }
  for (const x of [-1.5, 1.7]) {
    shape(c, oval(x, -9.2, 1.15, 1.1, s + 9 + x, 0.04, 8), { fill: '#23212b', line: 0.35, seed: s + 9, shade: 0, light: 0, hatch: 0 });
    ember(c, x, -9.2, 0.58, PAL.spirit, { hot: PAL.spiritHot, slit: 0.95, halo: 2.4 });
  }
  stroke(c, [[-1, -12], [-2.8, -14.2]], { w: 0.5, seed: s + 7 });
  stroke(c, [[1.2, -12], [3, -14.2]], { w: 0.5, seed: s + 8 });
}

// Roc: una pedra dreta amb cara, molsa al cim, un cristall a l'espatlla i dos punys
const ROCA = '#96908a';
function roc(c, s) {
  // Peus
  shape(c, [[-5.6, -2.8, 1], [-1.2, -3, 1], [-0.8, 0.5, 1], [-6, 0.5, 1]], { fill: PAL.dusk, line: L * 0.9, seed: s + 3, shade: 0.35, hatch: 0 });
  shape(c, [[1.2, -3, 1], [5.6, -2.8, 1], [6, 0.5, 1], [0.8, 0.5, 1]], { fill: PAL.dusk, line: L * 0.9, seed: s + 4, shade: 0.35, hatch: 0 });
  // Cristall a l'espatlla (darrere del cos), amb la seva llum
  glow(c, 6.4, -20.4, 6, PAL.spirit, 0.4);
  shape(c, [[4.4, -17.6, 1], [5.6, -23.6, 1], [7.2, -18.4, 1]], { fill: '#3f8fa8', line: D, seed: s + 20, shade: 0.2, light: 0.4, hatch: 0 });
  shape(c, [[6.4, -17, 1], [8.6, -21.4, 1], [9, -16.6, 1]], { fill: '#2f7088', line: D, seed: s + 21, shade: 0.2, light: 0.3, hatch: 0 });
  // Cos: una pedra dreta, tallada a cops
  form(
    c,
    [[-6.3, -1.8, 1], [-7.5, -8.6, 1], [-6.7, -15.6, 1], [-3.6, -20.4, 1], [1.8, -21.6, 1], [6, -18.2, 1], [7.5, -11.4, 1], [6.7, -1.8, 1], [0, -1.2, 1]],
    { fill: ROCA, line: L * 1.15, seed: s + 5, shade: 0.3, light: 0.12, step: 0.9 },
    () => {
      c.fillStyle = 'rgba(255,248,235,0.13)';
      trace(c, [[-7, -15.4], [-3.6, -20.6], [2, -21.8], [0.6, -16.4], [-3.4, -14.4]], true);
      c.fill();
      dark(c, [[3.4, -22], [8, -22], [8, 0], [3.8, 0], [4.8, -8], [3.6, -15]], 0.24);
      dark(c, [[-8, -4.6], [0, -3.4], [8, -4.6], [8, 0], [-8, 0]], 0.2);
      lit(c, [[4.6, -19.4], [6.2, -18], [7.2, -13.6]], PAL.spirit, 1.2, 0.45);
    },
  );
  stroke(c, [[-3.4, -14.4], [0.6, -16.4], [2, -21.6]], { w: 0.4, seed: s + 6, alpha: 0.5 });
  stroke(c, [[3.6, -15], [4.8, -8], [3.9, -2]], { w: 0.4, seed: s + 7, alpha: 0.45 });
  hatch(c, 4.6, -7.4, 3, 2.2, s + 44, 0.85);
  // Molsa al cim, que regalima
  form(c, [[-6.6, -16.2], [-4, -20.6], [1.7, -22.2], [5.8, -19.1], [6.8, -15.6, 1], [4.7, -17.1], [3.3, -15, 1], [1.3, -17.3], [-0.7, -15.4, 1], [-2.7, -17.5], [-4.6, -14.6, 1]], { fill: PAL.moss, line: D, seed: s + 8, shade: 0.3, light: 0.12 }, () => {
    dark(c, [[2.6, -23], [7, -23], [7, -14], [3.6, -14]], 0.2);
  });
  stroke(c, [[-3, -19.2], [-2.4, -18.2]], { w: 0.3, seed: s + 9, alpha: 0.5 });
  stroke(c, [[0.6, -20.2], [1, -19.2]], { w: 0.3, seed: s + 10, alpha: 0.5 });
  // Cara: una escletxa fonda sota la cella
  form(c, [[-5, -13.1, 1], [-1.7, -14.4, 1], [0.9, -13.2, 1], [5.3, -14, 1], [4.9, -9.8, 1], [1.2, -8.9, 1], [-4.5, -9.4, 1]], { fill: PAL.pit, line: D * 1.1, seed: s + 11, shade: 0, light: 0 }, () => {
    lit(c, [[-4.6, -9.6], [1.2, -9.1], [4.8, -10]], '#55515c', 0.9, 0.9);
  });
  // Un ull ben obert i l'altre mig cluc: és una pedra vella
  ember(c, -2, -11.6, 1.22, PAL.spirit, { hot: PAL.spiritHot, slit: 0.92, halo: 3 });
  lidEye(c, 2.8, -11.5, 0.95, s + 31, 0.12, -0.1);
  // Dues estelles del cristall que li floten a prop
  const up = ((s % 3) - 1) * 0.3;
  shape(c, [[9.6, -22.6 + up, 1], [10.5, -25.8 + up, 1], [11.3, -23 + up, 1]], { fill: '#3f8fa8', line: D * 0.9, seed: s + 33, shade: 0.2, light: 0.4, hatch: 0 });
  shape(c, [[10.9, -19 - up, 1], [11.7, -21 - up, 1], [12.2, -19.2 - up, 1]], { fill: '#2f7088', line: D * 0.8, seed: s + 34, shade: 0.2, light: 0.3, hatch: 0 });
  // Runa gravada al pit, amb un fil de llum
  glow(c, 0.2, -5.4, 3.4, PAL.spirit, 0.28);
  stroke(c, [[0.4, -7.6], [-1, -6], [0.8, -5], [-0.4, -3.4]], { w: 0.75, seed: s + 12, taper: false });
  stroke(c, [[0.4, -7.6], [-1, -6], [0.8, -5], [-0.4, -3.4]], { w: 0.3, seed: s + 12, color: PAL.spirit, taper: false, alpha: 0.9 });
  // Punys, a banda i banda
  for (const k of [-1, 1]) {
    form(c, [[5.2 * k, -7.9, 1], [9.4 * k, -7.5, 1], [10.1 * k, -3.8, 1], [9.1 * k, -0.3, 1], [5.6 * k, -0.5, 1], [4.4 * k, -3.6, 1]], { fill: PAL.slate, line: L, seed: s + 13 + k, shade: 0.3, light: 0.12, step: 0.9 }, () => {
      dark(c, [[4 * k, -3], [11 * k, -3.6], [11 * k, 0], [4 * k, 0]], 0.26);
    });
    stroke(c, [[5.6 * k, -3.2], [7.4 * k, -2.7], [9.6 * k, -3.2]], { w: 0.4, seed: s + 15 + k, alpha: 0.65 });
    stroke(c, [[6.8 * k, -2.8], [6.9 * k, -0.6]], { w: 0.36, seed: s + 17 + k, alpha: 0.55 });
    stroke(c, [[8.4 * k, -2.9], [8.5 * k, -0.6]], { w: 0.36, seed: s + 19 + k, alpha: 0.55 });
  }
}

function rocBola(c, s) {
  form(c, [[-6.6, -3, 1], [-5.2, -10.6, 1], [0.4, -13.2, 1], [6, -10.2, 1], [6.8, -3.4, 1], [2.6, 0.4, 1], [-3.2, 0.2, 1]], { fill: ROCA, line: L * 1.1, seed: s + 1, shade: 0.3, light: 0.12, step: 0.9 }, () => {
    c.fillStyle = 'rgba(255,248,235,0.13)';
    trace(c, [[-5.4, -10.4], [0.4, -13.4], [4.2, -10], [0.6, -8]], true);
    c.fill();
    dark(c, [[3, -12], [8, -12], [8, 1], [2, 1], [4, -5]], 0.24);
  });
  shape(c, [[-3.8, -7.2, 1], [4.4, -7.4, 1], [4, -4.2, 1], [-3.4, -4, 1]], { fill: PAL.pit, line: D, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  ember(c, -1.1, -5.7, 0.85, PAL.spirit, { hot: PAL.spiritHot, slit: 0.92, halo: 2.8 });
  lidEye(c, 2.3, -5.7, 0.68, s + 6, 0.12, -0.1);
  shape(c, [[-5.4, -9.6], [-2.6, -12.4], [1, -13.4], [-0.6, -11.2], [-3.4, -9.2]], { fill: PAL.moss, line: 0.4, seed: s + 4, shade: 0.3, hatch: 0 });
  stroke(c, [[0.6, -3.8], [-0.4, -2.6], [0.8, -1.6]], { w: 0.3, seed: s + 5, color: PAL.spirit, taper: false, alpha: 0.85 });
}

// Lluna minvant (o un ull que somriu, segons com es giri). `rot` 0: la panxa mira a l'esquerra
function lluna(c, x, y, r, rot, fill, line = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.arc(0, 0, r, Math.PI / 3, (5 * Math.PI) / 3);
  c.arc(r * 0.42, 0, r * 0.87, 4.805, 1.478, true);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.strokeStyle = PAL.ink;
    c.lineWidth = line;
    c.lineJoin = 'round';
    c.stroke();
  }
  c.restore();
}

// Cremallot: un cap d'espelma de cera d'abella dins la seva palmatòria, amb la flama al cap i un llumí encès per bastó
const CERA = '#cfa252';
const CERA2 = '#ecd596';
const LLAUTO = '#8f6f42';
function cremallot(c, s) {
  const fl = 1 + ((s % 3) - 1) * 0.1;
  // Llumí encès
  flame(c, 10.6, -18.9, 1.7 * fl, PAL.spirit, PAL.spiritHot);
  const llumi = [[10, 0.4], [10.3, -8], [10.5, -16.4]];
  stroke(c, llumi, { w: 1.5, seed: s + 1, taper: false });
  stroke(c, llumi, { w: 0.7, seed: s + 1, color: '#cdb083', taper: false });
  shape(c, oval(10.5, -16.8, 1.05, 1.3, s + 2, 0.05, 8), { fill: '#2b2931', line: 0.3, seed: s + 2, shade: 0.2, hatch: 0 });
  // Flama del cap, amb les guspires
  flame(c, 0.3, -24.3, 3.3 * fl, PAL.spirit, PAL.spiritHot);
  motes(c, s, [[3.8, -28.2, 0.2], [-3.4, -29.2, 0.16], [12.8, -21.6, 0.14]]);
  stroke(c, [[0.2, -18.6], [0.6, -20.2], [0.2, -21.6]], { w: 0.75, seed: s + 3, taper: false });
  // Peus
  shape(c, oval(-2.7, 0.2, 1.7, 1, s + 4, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 4, shade: 0.3, hatch: 0 });
  shape(c, oval(2.7, 0.2, 1.7, 1, s + 5, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 5, shade: 0.3, hatch: 0 });
  // Nansa de la palmatòria
  const nansa = oval(-9.3, -3, 1.9, 1.8, s + 6, 0.03, 12);
  stroke(c, [...nansa, nansa[0], nansa[1]], { w: 1.7, seed: s + 6, taper: false });
  stroke(c, [...nansa, nansa[0], nansa[1]], { w: 0.8, seed: s + 6, color: LLAUTO, taper: false });
  // Braç esquerre, curt
  shape(c, [[-5.2, -8.8], [-7.8, -7.6, 1], [-7.5, -5.4, 1], [-5.2, -5.8]], { fill: CERA, line: D, seed: s + 7, shade: 0.45, hatch: 0 });
  // Cos: una espelma gruixuda
  form(
    c,
    [[-5.7, -1.6, 1], [-6, -8], [-5.5, -15.6], [-3.2, -17.8], [0.4, -18.4], [3.7, -17.7], [5.6, -15.4], [6, -8], [5.7, -1.6, 1]],
    { fill: CERA, line: L, seed: s + 8, shade: 0.3, light: 0.12 },
    () => {
      dark(c, [[-7, -19], [-2.8, -19], [-3.4, -10], [-2.8, 0], [-7, 0]], 0.22);
      dark(c, [[-7, -5], [0, -3.8], [7, -5], [7, 0], [-7, 0]], 0.22);
      lit(c, [[5.3, -15.4], [5.8, -8], [5.5, -2]], PAL.spirit, 1.4, 0.5);
    },
  );
  stroke(c, [[3.6, -7.6], [4, -5.4], [3.5, -3.8]], { w: 0.38, seed: s + 9, alpha: 0.5 });
  hatch(c, -4.9, -7, 3, 2.2, s + 40);
  // Cera fosa a dalt, amb els regalims
  form(
    c,
    [[-6, -15.2], [-4.3, -18], [0.3, -19.1], [4.4, -18.1], [6, -15.2], [6.1, -12.2], [5.4, -11], [4.6, -12.2], [4.2, -14.2], [2.6, -14.9], [1.6, -13.9], [0.8, -13.2], [0, -14], [-0.9, -14.9], [-2.8, -14.4], [-3.6, -13.2], [-3.9, -9.2], [-4.9, -8], [-5.9, -9.2], [-6.1, -12.6]],
    { fill: CERA2, line: D * 1.15, seed: s + 10, shade: 0.2, light: 0.18, step: 0.6 },
    () => {
      dark(c, [[-7, -20], [-3.6, -20], [-4, -7], [-7, -7]], 0.14);
      glow(c, 0.3, -19.4, 5.5, PAL.spirit, 0.4);
      lit(c, [[4.6, -17.8], [5.9, -15.2], [6, -12.2]], PAL.spirit, 1.2, 0.5);
    },
  );
  // Cara: dos ulls foscos i buits, amb la flama que s'hi emmiralla
  shape(c, oval(-1.9, -10, 1.3, 2, s + 11, 0.04, 10), { fill: '#16141b', line: 0.3, seed: s + 11, shade: 0, light: 0, hatch: 0 });
  shape(c, oval(2.8, -10, 1.15, 1.8, s + 12, 0.04, 10), { fill: '#16141b', line: 0.3, seed: s + 12, shade: 0, light: 0, hatch: 0 });
  // A cada ull hi crema una flama petita
  flame(c, -1.85, -9.5, 1.25 * fl, PAL.spirit, PAL.spiritHot);
  flame(c, 2.85, -9.55, 1.1 * fl, PAL.spirit, PAL.spiritHot);
  stroke(c, [[-0.5, -6.5], [1.7, -6.6]], { w: 0.5, seed: s + 13, taper: false });
  // Braç dret i mà que aguanta el llumí
  shape(c, [[4.8, -9.2], [9, -9.6, 1], [9.4, -7.4, 1], [5, -6.8]], { fill: CERA, line: D, seed: s + 14, shade: 0.35, hatch: 0 });
  shape(c, oval(10.3, -8.4, 1.4, 1.35, s + 15, 0.06, 8), { fill: CERA2, line: D, seed: s + 15, shade: 0.25, light: 0.2, hatch: 0 });
  // Palmatòria de llautó, amb la cera que hi vessa
  form(c, [[-8.9, -3.6, 1], [8.9, -3.6, 1], [7.7, -0.7], [4, 0.5], [-4, 0.5], [-7.7, -0.7]], { fill: LLAUTO, line: L, seed: s + 16, shade: 0.32, light: 0.16 }, () => {
    dark(c, [[-10, -1.6], [0, -1], [10, -1.6], [10, 1], [-10, 1]], 0.28);
    lit(c, [[-8.4, -3.2], [8.4, -3.2]], '#e2c483', 0.5, 0.7);
    lit(c, [[8.4, -3.4], [7.5, -0.8], [4.2, 0.4]], PAL.spirit, 1, 0.45);
  });
  shape(c, oval(-3.1, -3.3, 1.7, 1.15, s + 17, 0.05, 9), { fill: CERA2, line: 0.3, seed: s + 17, shade: 0.2, hatch: 0 });
  shape(c, oval(3.9, -3.4, 1.3, 0.9, s + 18, 0.05, 8), { fill: CERA2, line: 0.3, seed: s + 18, shade: 0.2, hatch: 0 });
}

function cremallotBola(c, s) {
  flame(c, 0, -13.3, 1.5, PAL.spirit, PAL.spiritHot);
  form(c, oval(0, -6.2, 6, 6, s + 1, 0.03, 14), { fill: CERA, line: L, seed: s + 1, shade: 0.3, light: 0.14 }, () => {
    dark(c, [[-7, -1], [-5.4, -4.4], [0, -2.6], [5.4, -4.4], [7, -1], [7, 1], [-7, 1]], 0.26);
    lit(c, [[3.8, -10.8], [5.9, -7.4], [5.6, -4]], PAL.spirit, 1.2, 0.45);
  });
  form(c, [[-5.7, -8.2], [-3.6, -11.4], [0, -12.3], [3.8, -11.4], [5.7, -8.2], [4.5, -7], [3.3, -8.5], [1.7, -8], [0.5, -6.6], [-0.7, -8], [-2.6, -8.6], [-4.3, -6.6]], { fill: CERA2, line: D, seed: s + 2, shade: 0.2, light: 0.15, step: 0.6 });
  shape(c, oval(-1.9, -4.6, 1.05, 1.6, s + 3, 0.04, 8), { fill: '#16141b', line: 0.25, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  shape(c, oval(2.3, -4.6, 0.95, 1.45, s + 4, 0.04, 8), { fill: '#16141b', line: 0.25, seed: s + 4, shade: 0, light: 0, hatch: 0 });
  flame(c, -1.9, -4.3, 0.95, PAL.spirit, PAL.spiritHot);
  flame(c, 2.3, -4.35, 0.85, PAL.spirit, PAL.spiritHot);
}

// Pescallunes: un gat pescador amb barret de palla; per esquer porta una lluna, i té els ulls com dues llunes
const GAT = '#4b4a6b';
const GAT2 = '#d4cfdd';
const PALLA = '#d6bf7c';
const VI = '#7d4250';
function pescallunes(c, s) {
  // Canya (per darrere), fil i lluna
  const canya = [[5.8, -5.2], [8.3, -14], [10.6, -22], [12.2, -28.6]];
  stroke(c, canya, { w: 1.5, seed: s + 1, taper: false });
  stroke(c, canya, { w: 0.7, seed: s + 1, color: '#b9a172', taper: false });
  stroke(c, [[7.5, -12.5], [8.5, -12.9]], { w: 0.36, seed: s + 2, taper: false, alpha: 0.75 });
  stroke(c, [[9.7, -20.3], [10.7, -20.7]], { w: 0.36, seed: s + 3, taper: false, alpha: 0.75 });
  const gronxa = ((s % 3) - 1) * 0.35;
  stroke(c, [[12.2, -28.6], [13.8 + gronxa * 0.5, -24], [14.2 + gronxa, -20.4]], { w: 0.32, seed: s + 4, color: '#dfe6f5', taper: false, alpha: 0.85 });
  glow(c, 14.2 + gronxa, -17.6, 9, PAL.spirit, 0.5);
  lluna(c, 14.2 + gronxa, -17.6, 2.9, -0.55, PAL.spiritHot, 0.45);
  motes(c, s, [[17.6, -21.6, 0.18], [11.2, -14.2, 0.15], [18, -14.6, 0.14]]);
  // Cua, que s'enrosca amunt com un ham
  form(
    c,
    [[-3, -2.2], [-7.4, -1.4], [-10.5, -4.4], [-11.3, -9.4], [-9.8, -13.6], [-7, -14.8], [-5.4, -13.2], [-6.3, -11.4, 1], [-7.9, -11.6], [-8.6, -9], [-7.7, -6], [-5, -5]],
    { fill: GAT, line: L, seed: s + 5, shade: 0.3, light: 0.08 },
    () => {
      dark(c, [[-12, -1], [-10, -6], [-7, -3.4], [-3, -4.2], [-2, 0], [-12, 0]], 0.28);
      c.fillStyle = GAT2;
      trace(c, curve([[-12, -12.4], [-9.6, -11.4], [-7.6, -12.2], [-4.6, -11], [-4, -16], [-12, -16]], true), true);
      c.fill();
    },
  );
  // Peus clars
  shape(c, oval(-2.4, -0.2, 1.9, 1.1, s + 6, 0.05, 8), { fill: GAT2, line: D, seed: s + 6, shade: 0.35, hatch: 0 });
  shape(c, oval(2.8, -0.2, 1.9, 1.1, s + 7, 0.05, 8), { fill: GAT2, line: D, seed: s + 7, shade: 0.35, hatch: 0 });
  // Cos, amb l'armilla de color vi
  form(
    c,
    [[-5.6, -1.2, 1], [-5.9, -5.2], [-4.4, -9.6], [0, -10.8], [4.4, -9.6], [6, -5.2], [5.7, -1.2, 1], [0, -0.6]],
    { fill: VI, line: L, seed: s + 8, shade: 0.3, light: 0.08 },
    () => {
      dark(c, [[-7, -11], [7, -11], [7, -7.6], [0, -6.2], [-7, -7.6]], 0.32);
      dark(c, [[-7, -11], [-2.8, -11], [-3.4, -5], [-2.6, 0], [-7, 0]], 0.2);
      c.fillStyle = GAT2;
      trace(c, curve([[-2.6, -11], [0.2, -6.6], [3, -11]], true), true);
      c.fill();
      lit(c, [[5.2, -8.8], [6, -5.2], [5.8, -1.4]], PAL.spirit, 1.5, 0.55);
    },
  );
  stroke(c, [[0.2, -6.4], [0.3, -1]], { w: 0.4, seed: s + 9, alpha: 0.6 });
  shape(c, oval(0.3, -4.6, 0.42, 0.42, s + 10, 0.04, 6), { fill: PALLA, line: 0.22, seed: s + 10, shade: 0.1, hatch: 0 });
  shape(c, oval(0.3, -2.6, 0.42, 0.42, s + 11, 0.04, 6), { fill: PALLA, line: 0.22, seed: s + 11, shade: 0.1, hatch: 0 });
  // Corretja i cistell de vímet
  stroke(c, [[4.6, -9.4], [0, -6.4], [-4.8, -4.6]], { w: 1.2, seed: s + 12, taper: false });
  stroke(c, [[4.6, -9.4], [0, -6.4], [-4.8, -4.6]], { w: 0.55, seed: s + 12, color: '#6a5038', taper: false });
  form(c, [[-7.6, -5.6, 1], [-3.2, -5.9, 1], [-3.5, -1.5], [-7.2, -1.3]], { fill: '#a98b52', line: D, seed: s + 13, shade: 0.35, light: 0.1 }, () => {
    for (const y of [-4.4, -3.2, -2.2]) lit(c, [[-8, y], [-3, y - 0.2]], '#5d4a2c', 0.28, 0.8);
    for (const x of [-6.5, -5.4, -4.3]) lit(c, [[x, -6], [x - 0.1, -1.2]], '#5d4a2c', 0.24, 0.6);
  });
  stroke(c, [[-7.7, -5.1], [-3.1, -5.4]], { w: 0.5, seed: s + 14, taper: false });
  // Pota que aguanta la canya
  shape(c, oval(6, -5.4, 1.5, 1.4, s + 15, 0.06, 8), { fill: GAT2, line: D, seed: s + 15, shade: 0.3, hatch: 0 });
  // Cap ample, amb les galtes en punta
  form(
    c,
    [[-8.2, -11.6, 1], [-6.9, -14.6], [-6.4, -17.6], [-3.4, -20.2], [1, -20.6], [5, -19.4], [7.1, -16.6], [8.8, -12.4, 1], [6, -10.6], [2.6, -9.4], [-1.6, -9.3], [-5, -10]],
    { fill: GAT, line: L, seed: s + 16, shade: 0.26, light: 0.1 },
    () => {
      c.fillStyle = GAT2;
      trace(c, curve([[-3.2, -8.6], [-3.4, -11.9], [-1, -13.3], [0.9, -12.7], [2.8, -13.5], [5.5, -12.2], [5.7, -8.6]], true), true);
      c.fill();
      dark(c, [[-9, -21], [9, -21], [9, -16], [0, -15], [-9, -16]], 0.36);
      dark(c, [[-9, -9], [-4, -10.4], [2, -10], [8, -11], [9, -9]], 0.18);
      lit(c, [[6.6, -17], [8.4, -12.8], [6, -10.8]], PAL.spirit, 1.4, 0.55);
    },
  );
  // Nas, boca i bigotis
  shape(c, [[0.4, -12.5, 1], [1.9, -12.5, 1], [1.15, -11.6, 1]], { fill: '#2b2931', line: 0, shade: 0, light: 0, hatch: 0 });
  stroke(c, [[1.15, -11.6], [1.15, -11], [0.2, -10.5]], { w: 0.36, seed: s + 17, taper: false });
  stroke(c, [[1.15, -11], [2.1, -10.5]], { w: 0.36, seed: s + 18, taper: false });
  for (const [x1, y1, x2, y2] of [[-2.8, -11.5, -7.6, -12.5], [-2.8, -10.8, -7.2, -9.9], [4.9, -11.5, 9.6, -12.9], [4.9, -10.8, 9.4, -10.2]]) stroke(c, [[x1, y1], [x2, y2]], { w: 0.26, seed: s + 19 + x2, color: '#efeaf7', alpha: 0.9 });
  // Ulls: dues llunes de llum
  for (const x of [-2.3, 3.7]) {
    glow(c, x, -14.8, 2.5, PAL.spirit, 0.4);
    lluna(c, x, -15.1, 1.45, -Math.PI / 2, PAL.spiritHot, 0);
  }
  // Barret de palla
  form(
    c,
    [[-10.8, -17.2, 1], [-5, -21.6], [0.4, -26.8, 1], [5.6, -21.8], [11.2, -17, 1], [6, -15.8], [0.2, -15.4], [-5.6, -15.8]],
    { fill: PALLA, line: L, seed: s + 23, shade: 0.28, light: 0.14 },
    () => {
      for (const x of [-9, -6.4, -3.6, -0.8, 2, 4.8, 7.6, 10]) lit(c, [[0.4, -26.6], [x, -15.6]], '#8a7440', 0.26, 0.6);
      c.fillStyle = VI;
      trace(c, [[-6.4, -20.5], [0.4, -21.6], [7, -20.6], [8.1, -19.5], [0.4, -20.4], [-7.5, -19.4]], true);
      c.fill();
      dark(c, [[-12, -28], [-3.6, -28], [-2.6, -21], [-4.2, -15], [-12, -15]], 0.22);
      lit(c, [[1.4, -25.6], [5.8, -21.6], [11, -17.2]], PAL.spirit, 1.4, 0.6);
    },
  );
  stroke(c, [[-10.6, -17.2], [-12, -16.6]], { w: 0.3, seed: s + 24, taper: true });
  stroke(c, [[-8.6, -16.4], [-9.6, -15.4]], { w: 0.3, seed: s + 25, taper: true });
  stroke(c, [[10.8, -17], [12, -16.2]], { w: 0.3, seed: s + 26, taper: true });
  // Les puntes de les orelles surten pel barret
  shape(c, [[-6.2, -20.6], [-6.9, -24.4, 1], [-3.6, -22.8]], { fill: GAT, line: D * 1.1, seed: s + 27, shade: 0.35, hatch: 0 });
  shape(c, [[3.8, -23], [6.9, -24.8, 1], [6.6, -20.8]], { fill: GAT, line: D * 1.1, seed: s + 28, shade: 0.35, hatch: 0 });
}

function pescallunesBola(c, s) {
  form(c, oval(0, -6.2, 6, 6, s + 1, 0.03, 14), { fill: GAT, line: L, seed: s + 1, shade: 0.3, light: 0.12 }, () => {
    dark(c, [[-7, -1], [-5.4, -4.4], [0, -2.6], [5.4, -4.4], [7, -1], [7, 1], [-7, 1]], 0.28);
    lit(c, [[3.8, -10.8], [5.9, -7.4], [5.6, -4]], PAL.spirit, 1.2, 0.4);
  });
  shape(c, [[-5.6, -3.4], [-2, -1], [2.6, -0.9], [5.6, -3.2], [6.3, -6.4, 1], [3.8, -4.6], [0.4, -3.4], [-3.6, -4.3]], { fill: '#5b5a80', line: D, seed: s + 2, shade: 0.35, hatch: 0 });
  shape(c, [[4.4, -4.2], [6.3, -6.4, 1], [5.9, -3.5]], { fill: GAT2, line: 0.35, seed: s + 3, shade: 0.2, hatch: 0 });
  shape(c, [[-6.2, -9.4, 1], [0.2, -14.6, 1], [6.4, -9.2, 1], [0.2, -8.6]], { fill: PALLA, line: D * 1.1, seed: s + 4, shade: 0.3, light: 0.15, hatch: 0 });
  for (const x of [-1.6, 2.3]) {
    glow(c, x, -6.2, 2.4, PAL.spirit, 0.5);
    lluna(c, x, -6.7, 1.05, -Math.PI / 2, PAL.spiritHot, 0);
  }
}

// ---------- Campament ----------

function foguera(c, s) {
  glow(c, 0, -7, 20, '#ff9a4a', 0.5);
  // Pedres del rotllo
  for (const [x, y, r] of [[-7.4, 0.4, 2.4], [-3.6, 1.6, 2.2], [0.6, 2, 2.3], [4.6, 1.4, 2.2], [7.6, 0.2, 2.2]]) {
    shape(c, oval(x, y, r, r * 0.8, s + x, 0.12, 7), { fill: PAL.slate, line: D, seed: s + 1 + x, shade: 0.45, brush: 1 });
  }
  // Troncs
  shape(c, [[-7, -1.6, 1], [5.6, -5.2, 1], [6.4, -3.2, 1], [-6.2, 0.6, 1]], { fill: '#62483a', line: L * 0.9, seed: s + 8, shade: 0.5, brush: 2 });
  shape(c, [[7, -1.6, 1], [-5.6, -5.2, 1], [-6.4, -3.2, 1], [6.2, 0.6, 1]], { fill: '#765a45', line: L * 0.9, seed: s + 9, shade: 0.5, brush: 2 });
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
  shape(c, [[-9, -6.2], [7.6, -6.6], [9.8, -3.4], [8, 0.2], [-9, 0.6], [-10.6, -2.8]], { fill: '#62483a', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 5 });
  shape(c, [[-4.4, -6.2], [-3.8, -8.4, 1], [-2.2, -8.2, 1], [-2, -6.3]], { fill: '#765a45', line: D, seed: s + 6, shade: 0.3, brush: 0 });
  shape(c, oval(7.9, -3.2, 2.1, 3.3, s + 2, 0.05, 9), { fill: '#c9a878', line: D, seed: s + 2, shade: 0.25, brush: 0 });
  shape(c, oval(7.9, -3.2, 0.9, 1.5, s + 3, 0.05, 7), { fill: null, line: 0.4, seed: s + 3 });
  stroke(c, [[-7.6, -4.2], [-2, -4.6], [3.4, -4.2]], { w: 0.45, seed: s + 4, alpha: 0.6 });
  stroke(c, [[-6, -1.6], [0.6, -1.2]], { w: 0.45, seed: s + 5, alpha: 0.6 });
}

function caixes(c, s) {
  // Caixa gran, caixa petita a sobre i un sac
  shape(c, [[-9, 0.6, 1], [-9.4, -10.4, 1], [2.6, -10.8, 1], [3, 0.6, 1]], { fill: '#62483a', line: L, seed: s + 1, shade: 0.5, light: 0.15, brush: 5 });
  stroke(c, [[-9, -7.6], [2.8, -7.9]], { w: 0.55, seed: s + 2, taper: false });
  stroke(c, [[-9, -2.6], [2.8, -2.7]], { w: 0.55, seed: s + 3, taper: false });
  stroke(c, [[-8.4, -7.2], [2.2, -3]], { w: 0.7, seed: s + 4, taper: false });
  shape(c, [[-7, -10.4, 1], [-7.2, -17, 1], [0, -17.3, 1], [0.2, -10.6, 1]], { fill: '#765a45', line: L * 0.9, seed: s + 5, shade: 0.45, light: 0.2, brush: 3 });
  stroke(c, [[-7, -13.8], [0, -14]], { w: 0.5, seed: s + 6, taper: false });
  shape(c, [[3.4, 0.6], [2.6, -4.4], [4.6, -8], [6, -9.4, 1], [7.4, -9.6, 1], [8.6, -7.8], [10.6, -4], [10, 0.6]], { fill: '#8a8174', line: L * 0.9, seed: s + 7, shade: 0.5, light: 0.2, brush: 3 });
  stroke(c, [[5.2, -8.2], [8, -8.4]], { w: 0.8, seed: s + 8, color: '#3f8f9c', taper: false });
}

function cartell(c, s) {
  shape(c, [[-1.1, 0.6], [-1.3, -15.4], [1, -15.4], [1.2, 0.6]], { fill: '#62483a', line: D, seed: s + 1, shade: 0.4, brush: 1 });
  // Post en forma de fletxa
  shape(c, [[-7.6, -17, 1], [5, -17.6, 1], [9, -13.6, 1], [5.2, -9.8, 1], [-7.4, -10.4, 1]], { fill: '#765a45', line: L * 0.9, seed: s + 2, shade: 0.45, light: 0.2, brush: 3 });
  stroke(c, [[-5.4, -14.9], [2.6, -15.2]], { w: 0.6, seed: s + 3, alpha: 0.75, taper: false });
  stroke(c, [[-5.4, -12.5], [0.4, -12.7]], { w: 0.6, seed: s + 4, alpha: 0.75, taper: false });
  shape(c, oval(-0.1, -13.7, 0.6, 0.6, s + 5, 0, 6), { fill: PAL.ink, line: 0, shade: 0, light: 0, brush: 0 });
}

// ---------- Enemics ----------

// Dreta sobre les potes del darrere, encorbada, amb la caputxa esquinçada i les dents fora
function rata(c, s) {
  // Cua
  stroke(c, [[-4, -1.6], [-7.6, -0.6], [-10.2, -2.4], [-10.4, -6], [-8.4, -7.6]], { w: 1.5, seed: s + 1 });
  stroke(c, [[-4, -1.6], [-7.6, -0.6], [-10.2, -2.4], [-10.4, -6], [-8.4, -7.6]], { w: 0.7, seed: s + 1, color: '#7a4f56' });
  // Peus
  shape(c, [[-4.6, 0.8], [-4.2, -1.2], [-1.4, -1.4], [-0.4, 0.8]], { fill: '#6b464c', line: D, seed: s + 2, shade: 0.3, brush: 0 });
  shape(c, [[0.8, 0.9], [1, -1.2], [3.6, -1.2], [5, 0.9]], { fill: '#6b464c', line: D, seed: s + 3, shade: 0.3, brush: 0 });
  // Orella del fons
  shape(c, oval(-2.8, -15.4, 2.4, 2.9, s + 4, 0.08, 8), { fill: PAL.shade, line: L * 0.85, seed: s + 4, shade: 0.35, brush: 0 });
  // Cos rodanxó, amb la panxa més clara
  shape(c, [[-5, -0.4], [-6, -4.4], [-4.6, -8.4], [-0.6, -10], [3.4, -8.4], [5, -4.6], [4.4, -0.4], [0, 0.4]], { fill: PAL.dusk, line: L, seed: s + 5, shade: 0.5, light: 0.12, brush: 5 });
  shape(c, [[-0.2, -0.6], [-0.6, -4], [1.4, -6.6], [3.6, -4.6], [3.4, -0.8]], { fill: '#6d6670', line: 0, shade: 0.35, light: 0.1, brush: 0 });
  // Cap amb el musell llarg
  shape(c, [[-5, -10.6], [-4.6, -14], [-1.8, -16.2], [2, -15.8], [4.8, -13.4], [8.6, -10.8], [8.8, -9.4], [5.4, -8.6], [1, -7.8], [-3, -8.2]], { fill: PAL.dusk, line: L, seed: s + 6, shade: 0.48, light: 0.16, brush: 4 });
  // Caputxa esquinçada al coll
  shape(c, [[-5.8, -9], [-3, -8.8], [0.6, -7.8], [3.4, -8.4], [2.8, -6, 1], [1, -6.8], [-0.4, -4.4, 1], [-2.2, -6.2], [-4.6, -4.8, 1], [-5.2, -6.8]], { fill: '#5b2f35', line: L * 0.8, seed: s + 7, shade: 0.45, light: 0.15, brush: 2 });
  // Orella del davant, amb un mos
  shape(c, [[-0.4, -14.6], [-1.2, -18.2], [1, -20.2], [2.4, -18.8, 1], [3, -19.8, 1], [4.2, -17.6], [3, -14.8]], { fill: PAL.dusk, line: L * 0.85, seed: s + 8, shade: 0.35, brush: 1 });
  shape(c, oval(1.4, -17, 1.2, 1.7, s + 9, 0.08, 7), { fill: '#7a4a52', line: 0, shade: 0.25, brush: 0 });
  // Mirada, nas i dents
  shape(c, oval(3, -12.2, 1.9, 1.4, s + 10, 0.08, 7), { fill: PAL.pit, line: 0, shade: 0, light: 0, brush: 0 });
  ember(c, 3.2, -12.2, 0.95, PAL.ember, { hot: PAL.emberHot, tilt: 0.3, slit: 0.75, halo: 3.8 });
  shape(c, oval(8.6, -10.5, 0.8, 0.7, s + 11, 0.05, 6), { fill: '#b0636a', line: 0.35, seed: s + 11, shade: 0.2, light: 0, brush: 0 });
  shape(c, [[5.8, -8.8, 1], [6.1, -6.4, 1], [7.5, -6.6, 1], [7.5, -9.2, 1]], { fill: PAL.bone, line: 0.45, seed: s + 12, shade: 0.1, brush: 0 });
  stroke(c, [[6, -10.2], [9.8, -12]], { w: 0.3, seed: s + 13, alpha: 0.8 });
  stroke(c, [[6, -9.8], [10, -9.2]], { w: 0.3, seed: s + 14, alpha: 0.8 });
  // Braços amb urpes
  stroke(c, [[2.6, -6.2], [5, -5.2], [6.4, -4]], { w: 1.9, seed: s + 15 });
  stroke(c, [[2.6, -6.2], [5, -5.2], [6.2, -4.2]], { w: 0.9, seed: s + 15, color: '#6b464c' });
  for (const [x, y] of [[7.4, -4.2], [7.2, -3], [6, -2.6]]) stroke(c, [[6, -4], [x, y]], { w: 0.5, seed: s + x, taper: false });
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

// Una figura de llot que s'aixeca del bassal com una caputxa buida
function llot(c, s) {
  // Bassal
  shape(c, oval(0, 0.4, 9.4, 1.9, s + 1, 0.08, 10), { fill: '#3b4433', line: 0.6, seed: s + 1, shade: 0.3, brush: 0 });
  // Cos que regalima
  shape(
    c,
    [[-7.6, 0.4], [-6.8, -4.4], [-6.4, -9], [-4.8, -13.4], [-1.4, -16.6], [1.6, -18.6, 1], [2.4, -15.8], [5.2, -12.6], [6.4, -8], [6.6, -4], [7.8, 0.4], [5.4, -0.4], [3.6, 1.2], [1.4, -0.2], [-1.2, 1.3], [-3.4, -0.2], [-5.4, 1.1]],
    { fill: PAL.moss, line: L, seed: s + 2, shade: 0.55, light: 0.2, brush: 6 },
  );
  // Cara buida
  shape(c, [[-3.4, -7.4], [-3.6, -11], [-1.2, -13.8], [2.2, -13.6], [4.4, -10.8], [4.4, -7.2], [2.6, -4.8], [-1.4, -4.8]], { fill: PAL.pit, line: L * 0.8, seed: s + 3, shade: 0, light: 0, brush: 0 });
  // Fils de llot que li travessen la cara
  stroke(c, [[-0.6, -13.4], [-0.9, -11.6], [-0.6, -10.4]], { w: 0.9, seed: s + 4, color: PAL.moss });
  stroke(c, [[2.6, -5], [2.4, -6.4]], { w: 0.9, seed: s + 5, color: PAL.moss });
  ember(c, -1.2, -9.4, 0.95, PAL.ember, { hot: PAL.emberHot, tilt: 0.25, slit: 0.8, halo: 3.6 });
  ember(c, 2.6, -9.4, 0.95, PAL.ember, { hot: PAL.emberHot, tilt: -0.25, slit: 0.8, halo: 3.6 });
  // Un os encallat i gotes
  stroke(c, [[-5.6, -4.6], [-2.6, -2.8]], { w: 1.7, seed: s + 6, taper: false });
  stroke(c, [[-5.6, -4.6], [-2.6, -2.8]], { w: 0.95, seed: s + 6, taper: false, color: PAL.bone });
  shape(c, oval(-6, -5, 0.8, 0.7, s + 7, 0.1, 6), { fill: PAL.bone, line: 0.4, seed: s + 7, shade: 0, light: 0, brush: 0 });
  stroke(c, [[5, -7.6], [5.4, -5], [5.1, -3.2]], { w: 0.5, seed: s + 8, alpha: 0.7 });
  stroke(c, [[0.6, -3.4], [0.9, -1.4]], { w: 0.5, seed: s + 9, alpha: 0.7 });
  shape(c, oval(-3.6, -12.8, 0.9, 1.3, s + 10, 0.1, 6), { fill: '#a6b77e', line: 0, shade: 0, light: 0, brush: 0 });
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

// Guardià: un elm gros amb plomall i un escut alt. La pedra de l'escut és la seva llum
const FERRO = '#5d5c69';
const FERRO2 = '#7b7a8c';
function guardia(c, s) {
  // Capa
  shape(c, [[-5.6, -13], [-9.4, -6.4], [-9, 0.2], [-3, 0.5], [-2.4, -12]], { fill: '#3b2f47', line: D, seed: s + 1, shade: 0.45, hatch: 0 });
  // Peus
  shape(c, oval(-3.2, 0.2, 2.3, 1.2, s + 2, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 2, shade: 0.3, hatch: 0 });
  shape(c, oval(2.2, 0.2, 2.3, 1.2, s + 3, 0.05, 8), { fill: '#2b2931', line: D, seed: s + 3, shade: 0.3, hatch: 0 });
  // Cuirassa curta
  form(c, [[-5.4, -0.8, 1], [-6.2, -6], [-5, -10.6], [0, -11.6], [4.6, -10.6], [5.6, -6], [5, -0.8, 1]], { fill: FERRO, line: L, seed: s + 4, shade: 0.3, light: 0.1 }, () => {
    dark(c, [[-7, -12], [-2.4, -12], [-3, 0], [-7, 0]], 0.28);
    dark(c, [[-7, -3.2], [7, -3.2], [7, 0], [-7, 0]], 0.22);
  });
  stroke(c, [[-4.6, -4.4], [0, -3.8], [1.6, -4]], { w: 0.4, seed: s + 5, alpha: 0.6 });
  // Plomall
  shape(c, [[-4.4, -21.6], [-5.6, -25.4, 1], [-2.6, -24.2], [-1.6, -27.6, 1], [0.6, -24.6], [2.6, -26.6, 1], [3, -22]], { fill: PAL.blood, line: D, seed: s + 6, shade: 0.4, hatch: 0 });
  // Elm: gros i rodó, amb una escletxa per mirar
  form(c, [[-6.8, -11.6], [-7.6, -16.6], [-5.4, -21.4], [-0.6, -23.2], [4.2, -21.6], [6.8, -17], [6.6, -11.8], [3, -10], [-3.4, -10]], { fill: FERRO2, line: L, seed: s + 7, shade: 0.3, light: 0.14 }, () => {
    dark(c, [[-8, -24], [-3.2, -24], [-4.2, -16], [-3, -9], [-8, -9]], 0.28);
    dark(c, [[-8, -12.4], [8, -12.4], [8, -9], [-8, -9]], 0.2);
    lit(c, [[4.4, -21.2], [6.7, -17], [6.4, -12.2]], PAL.ember, 1.3, 0.5);
  });
  // Nervi de l'elm i reblons
  stroke(c, [[-0.8, -23], [0.4, -20.6], [0.8, -17.6]], { w: 0.4, seed: s + 8, alpha: 0.55 });
  for (const [x, y] of [[-5.2, -12.4], [-2.4, -11.4], [-6, -15.4]]) shape(c, oval(x, y, 0.42, 0.42, s + x, 0, 6), { fill: '#b9b6c4', line: 0, shade: 0, light: 0, hatch: 0 });
  // Escletxa, amb els ulls a dins
  shape(c, [[-3.8, -17, 1], [6.2, -16.6, 1], [6, -14.4, 1], [-3.6, -14.6, 1]], { fill: '#16141b', line: D, seed: s + 9, shade: 0, light: 0, hatch: 0 });
  ember(c, 0.2, -15.7, 0.78, PAL.ember, { hot: PAL.emberHot, slit: 0.62, tilt: 0.25, halo: 3.4 });
  ember(c, 3.9, -15.6, 0.78, PAL.ember, { hot: PAL.emberHot, slit: 0.62, tilt: -0.25, halo: 3.4 });
  // Escut alt, al davant
  form(c, [[2.2, -12, 1], [6.6, -13.4], [11, -12, 1], [11.2, -5], [9.6, -0.8], [6.6, 1.3], [3.6, -0.8], [2, -5]], { fill: '#8f8e9f', line: L, seed: s + 10, shade: 0.3, light: 0.16 }, () => {
    dark(c, [[1, -15], [4.9, -15], [4.6, -6], [5.6, 2], [1, 2]], 0.26);
    dark(c, [[1, -2.6], [12, -2.6], [12, 2], [1, 2]], 0.16);
    lit(c, [[10.5, -11.6], [10.8, -5], [9.4, -1]], PAL.ember, 1.2, 0.5);
  });
  stroke(c, [[3.4, -10.9], [6.6, -12], [9.9, -10.9], [10, -5.2], [8.8, -1.7], [6.6, -0.1], [4.4, -1.7], [3.2, -5.2], [3.4, -10.9]], { w: 0.34, seed: s + 11, alpha: 0.55, taper: false });
  for (const [x, y] of [[3.9, -10], [9.4, -10], [6.6, -1.2]]) shape(c, oval(x, y, 0.4, 0.4, s + y, 0, 6), { fill: '#c9c6d2', line: 0, shade: 0, light: 0, hatch: 0 });
  // La pedra de l'escut
  glow(c, 6.6, -6.4, 6.5, PAL.ember, 0.5);
  shape(c, [[6.6, -9.2, 1], [8.6, -6.4, 1], [6.6, -3.6, 1], [4.6, -6.4, 1]], { fill: '#2b2931', line: D, seed: s + 12, shade: 0, light: 0, hatch: 0 });
  ember(c, 6.6, -6.4, 1.15, PAL.ember, { hot: PAL.emberHot, slit: 1.35, halo: 3.6 });
}

// Taüt: una caixa dreta amb la tapa mig oberta. A dins s'hi veuen ulls, i el pany crema
const FUSTA = '#5f4a3b';
const FUSTA2 = '#7b6150';
function taut(c, s) {
  // Caixa, amb el fons fosc
  form(c, [[-3.6, 0.7, 1], [-6.4, -15.6, 1], [-3.4, -23, 1], [5, -23, 1], [8, -15.6, 1], [5.2, 0.7, 1]], { fill: '#3f3129', line: L, seed: s + 1, shade: 0.35, light: 0.06 }, () => {
    c.fillStyle = '#131015';
    trace(c, curve([[-2.4, -0.5, 1], [-5, -15.4, 1], [-2.6, -21.6, 1], [4.2, -21.6, 1], [6.6, -15.4, 1], [4.2, -0.5, 1]], true), true);
    c.fill();
    glow(c, 4.6, -11, 7, PAL.ember, 0.22);
  });
  // Ulls a la foscor
  ember(c, 4.2, -15.4, 0.52, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  ember(c, 5.6, -15.2, 0.52, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  ember(c, 3.9, -8.2, 0.44, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  ember(c, 5, -8, 0.44, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  // Cua de rata que surt per sota
  stroke(c, [[4, -1.4], [6.6, -0.2], [8.8, -1], [9.8, -2.8]], { w: 0.6, seed: s + 2, color: '#6b5560' });
  // Tapa, correguda cap a l'esquerra
  form(c, [[-6.6, 0.5, 1], [-9.4, -15.4, 1], [-6.4, -22.6, 1], [1, -22.8, 1], [3.6, -15.8, 1], [1.4, 0.6, 1]], { fill: FUSTA, line: L, seed: s + 3, shade: 0.3, light: 0.12 }, () => {
    dark(c, [[-10, -24], [-5.4, -24], [-7, -15.4], [-4.6, 1], [-10, 1]], 0.26);
    dark(c, [[-10, -3.4], [4, -3.4], [4, 1], [-10, 1]], 0.2);
    lit(c, [[0.8, -22.4], [3.3, -15.8], [1.3, 0.2]], PAL.ember, 1.3, 0.55);
    // Vetes de la fusta
    c.strokeStyle = 'rgba(20,14,12,0.4)';
    c.lineWidth = 0.3;
    for (const x of [-4.6, -2.2, 0.2]) {
      c.beginPath();
      c.moveTo(x, -22);
      c.lineTo(x - 0.5, -12);
      c.lineTo(x + 0.2, 0);
      c.stroke();
    }
  });
  // Ferratges
  for (const y of [-18.4, -4.4]) {
    const k = y < -10 ? 1 : 0.86;
    stroke(c, [[-8.2 * k - (1 - k) * 4, y], [2.6 * k, y - 0.3]], { w: 1.5, seed: s + 4 + y, taper: false });
    stroke(c, [[-8.2 * k - (1 - k) * 4, y], [2.6 * k, y - 0.3]], { w: 0.8, seed: s + 4 + y, color: '#77747f', taper: false });
  }
  for (const [x, y] of [[-6.4, -18.4], [1.4, -18.7], [-5.4, -4.4], [0.8, -4.6]]) shape(c, oval(x, y, 0.4, 0.4, s + x, 0, 6), { fill: '#bdbac6', line: 0, shade: 0, light: 0, hatch: 0 });
  // Pany: una placa de ferro amb el forat encès
  shape(c, oval(-2.6, -11.4, 2.3, 2.6, s + 6, 0.04, 10), { fill: '#55525d', line: D, seed: s + 6, shade: 0.35, light: 0.15, hatch: 0 });
  glow(c, -2.6, -11.6, 5.5, PAL.ember, 0.55);
  ember(c, -2.6, -12, 0.75, PAL.ember, { hot: PAL.emberHot, halo: 3 });
  shape(c, [[-2.6, -12, 1], [-1.9, -9.8, 1], [-3.3, -9.8, 1]], { fill: PAL.ember, line: 0, shade: 0, light: 0, hatch: 0 });
}

// ---------- Enemics del Pantà ----------

// Mosquit: cap gros, ulls encesos i un fibló llarg. Vola
function mosquit(c, s) {
  const flap = (s % 2) * 0.7;
  // Ales, mig transparents
  c.save();
  c.globalAlpha = 0.5;
  shape(c, [[-1, -11.4], [-6.4, -15.6 - flap], [-9.6, -20.4 - flap, 1], [-4.4, -19.6 - flap], [0.2, -13.2]], { fill: '#b8cdd6', line: D, seed: s + 1, shade: 0.2, light: 0.2, hatch: 0 });
  shape(c, [[0.4, -12], [-1.2, -17.6 - flap], [-0.4, -22.6 - flap, 1], [2.8, -18.4 - flap], [2.2, -12.6]], { fill: '#c9dbe2', line: D, seed: s + 2, shade: 0.2, light: 0.25, hatch: 0 });
  c.restore();
  stroke(c, [[-1.4, -12.4], [-5.6, -16.4 - flap], [-8.4, -19.6 - flap]], { w: 0.28, seed: s + 3, alpha: 0.5 });
  // Potes que pengen
  stroke(c, [[-1.2, -7.4], [-3.4, -4.4], [-2.6, -1.6]], { w: 0.42, seed: s + 4, taper: false });
  stroke(c, [[0.6, -7], [0.2, -3.6], [1.6, -1]], { w: 0.42, seed: s + 5, taper: false });
  stroke(c, [[2, -7.4], [3.6, -4.6], [3.4, -2.2]], { w: 0.42, seed: s + 6, taper: false });
  // Abdomen ratllat, cap enrere
  form(c, [[-1.6, -11.2], [-4.6, -10.4], [-8.2, -7], [-9.6, -3.4, 1], [-6.6, -4.4], [-3, -6.6], [-0.6, -8.4]], { fill: '#6b3a40', line: L * 0.9, seed: s + 7, shade: 0.3, light: 0.14 }, () => {
    c.strokeStyle = 'rgba(14,10,16,0.55)';
    c.lineWidth = 0.75;
    for (const [x0, y0, x1, y1] of [[-3.2, -11.6, -1.8, -6.6], [-5.6, -10.4, -4, -5.4], [-7.8, -8, -6.2, -3.8]]) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    }
    lit(c, [[-4.6, -10.6], [-8.2, -7.2], [-9.4, -3.8]], PAL.ember, 1, 0.45);
  });
  // Tòrax
  shape(c, oval(0.4, -9.6, 3, 2.9, s + 8, 0.05, 10), { fill: '#3d3a46', line: L * 0.9, seed: s + 8, shade: 0.45, light: 0.14, hatch: 0 });
  // Fibló
  stroke(c, [[5.2, -11], [8.4, -7.6], [10.6, -4.4]], { w: 0.85, seed: s + 9 });
  stroke(c, [[5.4, -11], [8.4, -7.8], [10.2, -5]], { w: 0.3, seed: s + 9, color: '#c9c6d2', alpha: 0.8 });
  ember(c, 10.7, -4.2, 0.4, PAL.blood, { hot: '#ff9a8a', halo: 2.6 });
  // Cap, amb dos ulls enormes
  form(c, [[-0.6, -11.4], [-0.4, -14.6], [2.2, -16.6], [5.2, -16], [6.8, -13.4], [6, -10.6], [3.2, -9.4], [0.6, -9.8]], { fill: '#4a4654', line: L, seed: s + 10, shade: 0.3, light: 0.12 }, () => {
    dark(c, [[-2, -17], [1.2, -17], [0.8, -9], [-2, -9]], 0.26);
  });
  ember(c, 2, -13.2, 1.3, PAL.ember, { hot: PAL.emberHot, slit: 1.15, tilt: 0.3, halo: 3.2 });
  ember(c, 5.1, -13.4, 1.15, PAL.ember, { hot: PAL.emberHot, slit: 1.15, tilt: -0.3, halo: 3.2 });
  // Antenes
  stroke(c, [[2.6, -16.4], [2, -18.8], [3.4, -20.2]], { w: 0.34, seed: s + 11 });
  stroke(c, [[4.8, -16], [5.8, -18.2], [7.4, -18.8]], { w: 0.34, seed: s + 12 });
}

// Tritó: dret, amb el cap ample, la panxa taronja i la gola inflada que brilla
const TRITO = '#3e5952';
const TRITO2 = '#4f6f66';
function trito(c, s) {
  const puff = 1 + (s % 2) * 0.08;
  // Cua
  shape(c, [[-3.2, -2.4], [-7.6, -1.2], [-10.8, -3.6], [-10.6, -8, 1], [-8.6, -5.2], [-6, -4.4], [-3.4, -5.6]], { fill: TRITO, line: L * 0.9, seed: s + 1, shade: 0.45, hatch: 0 });
  // Cresta de l'esquena
  shape(c, [[-4.6, -6], [-7, -8.2, 1], [-5.4, -9.6], [-7.4, -12.4, 1], [-5.2, -13.2], [-6.6, -16.6, 1], [-3.4, -15.4], [-3, -6]], { fill: '#c7743a', line: D, seed: s + 2, shade: 0.4, hatch: 0 });
  // Peus
  shape(c, [[-4.6, -1], [-6.6, 0.6, 1], [-2.4, 0.8, 1], [-1.8, -0.8]], { fill: TRITO, line: D, seed: s + 3, shade: 0.3, hatch: 0 });
  shape(c, [[1.4, -0.8], [0.8, 0.9, 1], [5.6, 0.8, 1], [4, -1]], { fill: TRITO, line: D, seed: s + 4, shade: 0.3, hatch: 0 });
  // Cos en forma de pera
  form(c, [[-4.4, -0.7, 1], [-5.4, -5.6], [-4.2, -10.6], [0, -11.8], [4, -10.6], [5.2, -5.6], [4.4, -0.7, 1]], { fill: TRITO, line: L, seed: s + 5, shade: 0.3, light: 0.1 }, () => {
    // Panxa taronja, amb taques
    c.fillStyle = '#dd8a3c';
    trace(c, curve([[-1.4, 0], [-2.2, -5], [-0.6, -10.4], [3.6, -10.4], [5.4, -5.4], [5, 0]], true), true);
    c.fill();
    c.fillStyle = 'rgba(40,24,20,0.6)';
    for (const [x, y, r] of [[1, -3.2, 0.55], [3.2, -5.6, 0.45], [0.6, -7, 0.4], [3.4, -1.8, 0.4]]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    dark(c, [[-6, -12], [-2.2, -12], [-3, 0], [-6, 0]], 0.26);
    dark(c, [[-6, -2.8], [6, -2.8], [6, 1], [-6, 1]], 0.2);
    lit(c, [[3.9, -10.4], [5.1, -5.6], [4.3, -1]], PAL.ember, 1.2, 0.45);
  });
  // Braç
  shape(c, [[2.8, -6.8], [6, -4.8, 1], [5.4, -3.2, 1], [2.4, -4.6]], { fill: TRITO2, line: D, seed: s + 6, shade: 0.35, hatch: 0 });
  // Gola inflada: la seva llum
  glow(c, 3.6, -10.8, 6 * puff, '#ffc45c', 0.5);
  shape(c, oval(3.6, -10.6, 2.9 * puff, 2.1 * puff, s + 7, 0.04, 10), { fill: '#f0b64e', line: D, seed: s + 7, shade: 0.25, light: 0.35, hatch: 0 });
  // Cap ample i aixafat
  form(c, [[-6, -11.6], [-6.6, -15.6], [-3.8, -19], [1.4, -19.8], [6.2, -18.2], [8.8, -15.4], [8.4, -12.8], [4.6, -11.6], [-2.6, -10.6]], { fill: TRITO2, line: L, seed: s + 8, shade: 0.3, light: 0.14 }, () => {
    dark(c, [[-7, -20], [-3, -20], [-3.8, -15], [-2.8, -10], [-7, -10]], 0.28);
    dark(c, [[-7, -13.4], [9, -13.8], [9, -10], [-7, -10]], 0.2);
    lit(c, [[6.2, -18], [8.6, -15.4], [8.2, -13]], PAL.ember, 1.2, 0.5);
    c.fillStyle = 'rgba(20,30,28,0.5)';
    for (const [x, y, r] of [[-3.6, -16.2, 0.6], [-1.6, -17.8, 0.45], [-4.4, -13.6, 0.45]]) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  // Boca ampla
  stroke(c, [[-1.6, -13.6], [3, -13], [8.3, -14]], { w: 0.55, seed: s + 9 });
  // Ulls sortints
  shape(c, oval(0.4, -19.4, 2.1, 2, s + 10, 0.05, 9), { fill: TRITO2, line: L * 0.85, seed: s + 10, shade: 0.35, light: 0.2, hatch: 0 });
  shape(c, oval(5.2, -18.6, 2, 1.9, s + 11, 0.05, 9), { fill: TRITO2, line: L * 0.85, seed: s + 11, shade: 0.35, light: 0.2, hatch: 0 });
  ember(c, 0.8, -19.4, 0.9, PAL.ember, { hot: PAL.emberHot, slit: 0.5, halo: 3.2 });
  ember(c, 5.6, -18.6, 0.85, PAL.ember, { hot: PAL.emberHot, slit: 0.5, halo: 3.2 });
}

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
  stroke(c, [[-1.6, -4.3], [-0.5, -3.5, 1], [0.5, -4.4, 1], [1.5, -3.5, 1], [2.7, -4.3]], { w: 0.45, seed: s + 6, color: '#ff9a5c', taper: false });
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

// ---------- Enemics de la Geoda ----------
// Regla de la zona: el mirall (o el vidre) va al davant, fred i apagat, i la llum pròpia a l'esquena, que és per on s'han de picar.
const GEODA = '#3a3350'; // cos fosc
const GEODA2 = '#595475'; // caps i mans: més grisos, perquè no es fonguin amb el terra lila
const AMET = '#6c58a6'; // cristall d'ametista
const AMET2 = '#ab92e0'; // les cares i les puntes clares
const VIDRE = '#8089a6'; // el vidre, a l'ombra

// Gira una llista de punts al voltant de (cx, cy)
function turn(P, cx, cy, a) {
  const co = Math.cos(a);
  const si = Math.sin(a);
  return P.map(([x, y, k]) => [cx + (x - cx) * co - (y - cy) * si, cy + (x - cx) * si + (y - cy) * co, k]);
}
// Polígon de color pla (dins d'un `form`)
function pla(c, P, color) {
  c.fillStyle = color;
  trace(c, P, true);
  c.fill();
}

// Agulla d'ametista, de dues cares i punta clara: `a` és la inclinació (0, dreta amunt), `h` la llargada i `w` la mitja amplada
function agulla(c, s, bx, by, a, h, w) {
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const P = (t, u, sharp = 1) => [bx + dx * h * t - dy * w * u, by + dy * h * t + dx * w * u, sharp];
  form(c, [P(0, -1), P(0.72, -0.92), P(1, 0), P(0.72, 0.92), P(0, 1)], { fill: AMET, line: L * 0.95, seed: s, shade: 0.12, light: 0 }, () => {
    pla(c, [P(-0.1, 0), P(1.1, 0), P(0.72, 2), P(-0.1, 2)], 'rgba(12,9,18,0.3)');
    pla(c, [P(0.72, -2), P(1.2, 0), P(0.72, 2), P(0.6, 0)], withAlpha(PAL.amethystHot, 0.62));
    lit(c, [P(0.05, -0.8), P(0.7, -0.75)], AMET2, 0.4, 0.7);
  });
  stroke(c, [P(0.04, 0, 0), P(0.97, 0, 0)], { w: 0.3, seed: s + 20, alpha: 0.55, taper: false });
}

// Volves de llum que pugen; canvien de lloc d'un fotograma a l'altre
function volves(c, s, list, color, hot) {
  list.forEach(([x, y, r], i) => {
    const k = (s + i) % 3;
    ember(c, x + (k - 1) * 0.25, y - k * 0.45, r, color, { hot, halo: 4 });
  });
}

// Mirall oval: marc de ferro fosc i vidre fred i apagat, amb un reflex blanc fi de biaix
function mirallOval(c, s, cx, cy, rx, ry, rot = 0, marc = 1.1) {
  const o = (k, m) => turn(oval(cx, cy, rx - m, ry - m * 1.1, s + k, 0.02, 14), cx, cy, rot);
  form(c, o(0, 0), { fill: '#4c4a62', line: L * 1.1, seed: s, shade: 0.3, light: 0.08 }, () => {
    c.translate(cx, cy);
    c.rotate(rot);
    lit(c, [[-rx * 0.5, -ry * 0.8], [-rx * 0.9, -ry * 0.1], [-rx * 0.72, ry * 0.5]], '#a9a7c4', 0.5, 0.6);
  });
  form(c, o(1, marc), { fill: VIDRE, line: D * 1.1, seed: s + 1, shade: 0.15, light: 0 }, () => {
    c.translate(cx, cy);
    c.rotate(rot);
    pla(c, [[-rx, ry * 0.1], [rx, -ry * 0.36], [rx, ry], [-rx, ry]], 'rgba(12,9,18,0.3)');
    pla(c, [[-rx, -ry * 0.28], [rx, -ry * 0.74], [rx, -ry * 1.02], [-rx, -ry * 0.56]], withAlpha(PAL.glass, 0.75));
    lit(c, [[-rx * 0.44, -ry * 0.1], [rx * 0.48, -ry * 0.45]], '#ffffff', 0.5, 0.95);
    lit(c, [[-rx * 0.36, ry * 0.14], [rx * 0.1, -ry * 0.03]], '#ffffff', 0.3, 0.75);
  });
  // Reblons del marc, a dalt i a baix
  for (const k of [-1, 1]) {
    const [[x, y]] = turn([[cx, cy + k * (ry - marc / 2)]], cx, cy, rot);
    shape(c, oval(x, y, marc / 3, marc / 3, s + 5 + k, 0, 6), { fill: '#b9b6c9', line: 0, shade: 0, light: 0, hatch: 0 });
  }
}

// Mirall: un follet rodó que treu el cap per damunt d'un mirall més alt que ell. El fanalet, a l'esquena.
// `low`: atordit, amb el mirall caigut contra les cames i el cos al descobert
function mirallDraw(c, s, low) {
  const fl = 1 + ((s % 3) - 1) * 0.1;
  // Fanalet penjat d'un ganxo, a l'esquena
  const ganxo = [[-3.4, -10.2], [-6.6, -12.4], [-9.1, -13.5], [-9.8, -12.3]];
  stroke(c, ganxo, { w: 1.5, seed: s + 1, taper: false });
  stroke(c, ganxo, { w: 0.65, seed: s + 1, color: '#8d8aa6', taper: false });
  shape(c, [[-11.6, -10.8, 1], [-9.8, -12.3, 1], [-8, -10.8, 1]], { fill: '#3d3a4e', line: D, seed: s + 2, shade: 0.25, light: 0.2, hatch: 0 });
  shape(c, [[-11.2, -10.8, 1], [-8.4, -10.8, 1], [-8.2, -6.9, 1], [-11.4, -6.9, 1]], { fill: '#2a1f3d', line: D, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  glow(c, -9.8, -8.8, 3, PAL.amethyst, 0.85);
  flame(c, -9.8, -8.5, 1.75 * fl, PAL.amethyst, PAL.amethystHot);
  stroke(c, [[-11.3, -10.8], [-11.5, -6.9]], { w: 0.4, seed: s + 4, taper: false });
  stroke(c, [[-8.3, -10.8], [-8.1, -6.9]], { w: 0.4, seed: s + 5, taper: false });
  shape(c, [[-11.9, -7, 1], [-7.7, -7, 1], [-8.3, -6, 1], [-11.3, -6, 1]], { fill: '#3d3a4e', line: D, seed: s + 6, shade: 0.3, hatch: 0 });
  volves(c, s, [[-11.7, -13.9, 0.2], [-7.8, -15.3, 0.16]], PAL.amethyst, PAL.amethystHot);
  // Peus
  shape(c, oval(-2.8, -0.1, 2.1, 1.15, s + 7, 0.05, 8), { fill: '#221d30', line: D, seed: s + 7, shade: 0.3, hatch: 0 });
  shape(c, oval(2.1, -0.1, 2.1, 1.15, s + 8, 0.05, 8), { fill: '#221d30', line: D, seed: s + 8, shade: 0.3, hatch: 0 });
  // Cos curt i rodó, amb la panxa més clara
  form(c, [[-5.4, -0.8, 1], [-6.1, -5.4], [-5, -10], [0, -11.2], [4.8, -10], [5.6, -5.4], [5, -0.8, 1]], { fill: GEODA, line: L * 1.1, seed: s + 9, shade: 0.2, light: 0.05 }, () => {
    pla(c, curve([[-2.2, -0.2], [-3, -4.4], [-0.8, -8], [2.8, -8], [4.4, -4.4], [3.8, -0.2]], true), '#686285');
    dark(c, [[2, -12], [7, -12], [7, 0], [2.6, 0], [3.4, -6]], 0.26);
    dark(c, [[-7, -12], [7, -12], [7, -8.6], [0, -7.4], [-7, -8.6]], 0.3);
    lit(c, [[-5, -9.8], [-6, -5.4], [-5.3, -1.2]], PAL.amethyst, 1.5, 0.6);
  });
  hatch(c, 2.4, -3.6, 3, 2, s + 50, 0.85, 0.45);
  // Corretja del fanalet, amb la sivella
  stroke(c, [[-5.2, -9.4], [-1, -6.4], [3.6, -4.2]], { w: 1.25, seed: s + 10, taper: false });
  stroke(c, [[-5.2, -9.4], [-1, -6.4], [3.6, -4.2]], { w: 0.55, seed: s + 10, color: '#7d7696', taper: false });
  shape(c, oval(-1.2, -6.5, 0.6, 0.6, s + 15, 0.04, 6), { fill: '#b9b6c9', line: 0.25, seed: s + 15, shade: 0.1, hatch: 0 });
  // Cresta de tres agulles d'ametista, fins al clatell
  agulla(c, s + 11, -5.6, -18.2, -1, 5.4, 1.5);
  agulla(c, s + 12, -3.6, -20.4, -0.5, 5.2, 1.6);
  agulla(c, s + 14, -1.1, -21.6, -0.06, 3.4, 1.3);
  // Cap gros
  form(c, [[-6.9, -12.6], [-7.3, -16.6], [-5.6, -20.6], [-1.4, -22.6], [3, -22], [6, -19.2], [6.9, -15.4], [6, -11.8], [2.4, -10.2], [-3, -10.2]], { fill: GEODA2, line: L * 1.1, seed: s + 13, shade: 0.2, light: 0.08 }, () => {
    dark(c, [[3.6, -24], [8, -24], [8, -9], [2.8, -9], [4.8, -15]], 0.22);
    dark(c, [[-8, -13.2], [0, -12.4], [8, -13.2], [8, -9], [-8, -9]], 0.22);
    lit(c, [[-3.4, -21.6], [-6, -19.6], [-7, -16.4], [-6.6, -12.8]], PAL.amethyst, 1.6, 0.6);
  });
  stroke(c, [[-4.6, -14.4], [-5, -12.6]], { w: 0.34, seed: s + 16, alpha: 0.5 });
  stroke(c, [[-3.4, -13.6], [-3.6, -12.2]], { w: 0.34, seed: s + 18, alpha: 0.5 });
  if (low) {
    // Mirall caigut, recolzat a les cames
    mirallOval(c, s + 40, 7.6, -4.3, 4.3, 6, -1);
    shape(c, oval(2.9, -7.3, 1.45, 1.35, s + 20, 0.06, 8), { fill: GEODA2, line: D, seed: s + 20, shade: 0.25, light: 0.15, hatch: 0 });
    // Cara d'esglai: els ulls ben oberts
    for (const [x, r] of [[0.5, 1.55], [4.6, 1.4]]) {
      shape(c, oval(x, -16.6, r, r * 1.1, s + 30 + x, 0.04, 9), { fill: '#16121f', line: 0.3, seed: s + 30 + x, shade: 0, light: 0, hatch: 0 });
      ember(c, x + 0.25, -16.5, r * 0.5, PAL.amethyst, { hot: PAL.amethystHot, halo: 3 });
    }
    stroke(c, [[1.4, -12.9], [2.3, -12.4], [3.2, -13], [4.1, -12.5]], { w: 0.42, seed: s + 23, color: '#a79cd0', taper: false });
    return;
  }
  // Mirada de desconfiat, per damunt del mirall
  lidEye(c, 0.9, -17, 1.1, s + 17, 0.16, 0.2, PAL.amethyst, PAL.amethystHot);
  lidEye(c, 4.8, -16.9, 1, s + 21, 0.16, -0.2, PAL.amethyst, PAL.amethystHot);
  // Mirall alçat, al davant, i la mà que l'aguanta
  mirallOval(c, s + 40, 7, -7.8, 5.1, 7.9);
  shape(c, oval(2, -8.8, 1.45, 1.4, s + 20, 0.06, 8), { fill: GEODA2, line: D, seed: s + 20, shade: 0.25, light: 0.15, hatch: 0 });
}

// Prisma: cos petit i rodó sota un cap enorme de tres cares. La llum hi entra blanca i en surt lila
function prisma(c, s) {
  const M = [0.9, -16.2]; // on es troben les tres arestes: el nucli
  glow(c, -2.4, -16, 10, PAL.amethyst, 0.2);
  // Peus i braços curts
  shape(c, oval(-2.7, -0.1, 2, 1.1, s + 1, 0.05, 8), { fill: '#221d30', line: D, seed: s + 1, shade: 0.3, hatch: 0 });
  shape(c, oval(2.7, -0.1, 2, 1.1, s + 2, 0.05, 8), { fill: '#221d30', line: D, seed: s + 2, shade: 0.3, hatch: 0 });
  shape(c, oval(-5.2, -4.2, 1.5, 1.8, s + 3, 0.06, 8), { fill: GEODA2, line: D, seed: s + 3, shade: 0.3, hatch: 0 });
  shape(c, oval(5.4, -4.2, 1.5, 1.8, s + 4, 0.06, 8), { fill: GEODA2, line: D, seed: s + 4, shade: 0.3, hatch: 0 });
  // Cos
  form(c, oval(0, -4.6, 4.9, 4.6, s + 5, 0.03, 12), { fill: GEODA, line: L * 1.1, seed: s + 5, shade: 0.2, light: 0.05 }, () => {
    pla(c, curve([[-1.8, -0.4], [-2.6, -4], [0.4, -6.4], [3.4, -4], [2.8, -0.4]], true), '#686285');
    dark(c, [[1.8, -10], [6, -10], [6, 0], [2.2, 0]], 0.26);
    dark(c, [[-6, -10], [6, -10], [6, -6.6], [0, -5.6], [-6, -6.6]], 0.3);
    lit(c, [[-3.4, -8], [-4.8, -4.7], [-3.6, -1.4]], PAL.amethyst, 1.4, 0.55);
  });
  // Cap: un cristall de tres cares, amb els cantells arrodonits
  form(c, [[-8.4, -7.5], [-9.5, -9.6], [-2.5, -24.4], [-0.9, -25.8], [0.8, -24.6], [9.8, -9.6], [8.7, -7.5], [0.2, -6.9]], { fill: '#7c64b8', line: L * 1.1, seed: s + 6, shade: 0.12, light: 0.06 }, () => {
    // Cara del darrere: la claror lila que s'obre des del nucli
    glow(c, M[0], M[1], 12, PAL.amethyst, 0.75);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = withAlpha(PAL.amethystHot, 0.42);
    c.lineWidth = 0.4;
    for (const [x, y] of [[-3.2, -24], [-5.4, -19.6], [-7.4, -15.4], [-9.6, -11]]) {
      c.beginPath();
      c.moveTo(M[0], M[1]);
      c.lineTo(x, y);
      c.stroke();
    }
    c.restore();
    // Cara del davant: vidre fred i apagat, amb el raig blanc que hi entra
    pla(c, [M, [-1.3, -28], [13, -28], [13, -6], [11, -6.2]], VIDRE);
    pla(c, [M, [6, -20.4], [13, -8], [11, -6.2]], 'rgba(12,9,18,0.24)');
    pla(c, [[1.4, -22.6], [2.6, -22.6], [-0.6, -16.2], [-1.6, -16.6]], withAlpha(PAL.glass, 0.7));
    lit(c, [[5.4, -19], M], '#ffffff', 0.38, 0.95);
    // Cara de sota: la cara, sempre a l'ombra
    pla(c, [M, [11, -6.2], [11, -4], [-11, -4], [-11, -6.2]], '#2a2340');
    lit(c, [[-8.7, -9.8], [-2.4, -23.8]], PAL.amethystHot, 0.9, 0.5);
    lit(c, [[-7.6, -7.6], [0.2, -7.2], [8, -7.6]], '#6f6693', 0.7, 0.6);
  });
  // Arestes
  stroke(c, [M, [-0.8, -25.2]], { w: D, seed: s + 7, taper: false, alpha: 0.85 });
  stroke(c, [M, [-8.7, -8.1]], { w: D, seed: s + 8, taper: false, alpha: 0.85 });
  stroke(c, [M, [9, -8.1]], { w: D, seed: s + 9, taper: false, alpha: 0.85 });
  // Nucli blanc
  glow(c, M[0], M[1], 5, PAL.amethyst, 0.8);
  ember(c, M[0], M[1], 1.35 * (1 + ((s % 3) - 1) * 0.08), PAL.amethystHot, { hot: '#ffffff', halo: 3.6 }); // batega
  // Ulls: dues escletxes dretes
  ember(c, -2.4, -11.2, 0.72, PAL.amethyst, { hot: PAL.amethystHot, slit: 1.85, halo: 2.8 });
  ember(c, 4.1, -11.2, 0.72, PAL.amethyst, { hot: PAL.amethystHot, slit: 1.85, halo: 2.8 });
}

// Reflex: una gota partida en dos tons, la cosa i el seu reflex. Mossega, i quan el toquen salta a l'altra banda
const REF1 = '#2c2540';
const REF2 = '#8f84b5';
function reflex(c, s) {
  // Peus i mans, cadascun del color de la seva meitat
  shape(c, oval(-3.1, -0.1, 2, 1.1, s + 1, 0.05, 8), { fill: '#1f1a2e', line: D, seed: s + 1, shade: 0.3, hatch: 0 });
  shape(c, oval(3.5, -0.1, 2, 1.1, s + 2, 0.05, 8), { fill: '#6f6693', line: D, seed: s + 2, shade: 0.3, hatch: 0 });
  shape(c, oval(-7.6, -5.6, 1.5, 1.7, s + 3, 0.06, 8), { fill: REF1, line: D * 1.1, seed: s + 3, shade: 0.2, hatch: 0 });
  shape(c, oval(8, -5.6, 1.5, 1.7, s + 4, 0.06, 8), { fill: REF2, line: D * 1.1, seed: s + 4, shade: 0.3, hatch: 0 });
  // Cos: una gota plena
  form(
    c,
    [[-6.2, -0.7, 1], [-7.5, -5.2], [-7.1, -10.4], [-5, -14.8], [-2.2, -17.9], [-0.5, -20.6], [0.2, -23, 1], [0.9, -20.6], [2.6, -17.9], [5.4, -14.8], [7.5, -10.4], [7.9, -5.2], [6.6, -0.7, 1], [3.4, -1.6], [0.2, -0.5, 1], [-3, -1.6]],
    { fill: REF1, line: L * 1.1, seed: s + 5, shade: 0.15, light: 0 },
    () => {
      pla(c, curve([[0.2, -24, 1], [0.5, -16], [-0.1, -8], [0.3, 1.5, 1], [10, 1.5, 1], [10, -24, 1]], true), REF2);
      dark(c, [[4.8, -24], [9, -24], [9, 2], [3.8, 2], [5.8, -8]], 0.2);
      dark(c, [[-9, -3.2], [0, -2.2], [9, -3.2], [9, 2], [-9, 2]], 0.2);
      glow(c, 0.2, -4.2, 6, PAL.magenta, 0.4);
      lit(c, [[-2.4, -17.6], [-5, -14.6], [-7, -10.4], [-7.3, -5.2], [-6.2, -1.2]], PAL.magenta, 1.5, 0.62);
      lit(c, [[2.2, -17], [5.6, -13.2]], '#ffffff', 0.4, 0.7);
      lit(c, [[3.4, -16.8], [5.2, -14.8]], '#ffffff', 0.26, 0.5);
    },
  );
  stroke(c, [[0.2, -22.4], [0.5, -16], [-0.1, -8], [0.3, -0.9]], { w: D * 1.1, seed: s + 6, taper: false });
  // Ulls d'ametlla, de mala bava: el clar a la meitat fosca i el fosc a la clara
  shape(c, [[-5.3, -12.9, 1], [-3.4, -13.3], [-1.2, -11.3, 1], [-2.6, -9.8], [-4.7, -10.3]], { fill: '#e9e2f8', line: D, seed: s + 7, shade: 0.12, light: 0, hatch: 0 });
  shape(c, oval(-2.9, -11.4, 0.72, 0.82, s + 8, 0, 8), { fill: '#16121f', line: 0, shade: 0, light: 0, hatch: 0 });
  shape(c, [[5.8, -12.9, 1], [3.9, -13.3], [1.7, -11.3, 1], [3.1, -9.8], [5.2, -10.3]], { fill: '#16121f', line: D, seed: s + 9, shade: 0, light: 0, hatch: 0 });
  shape(c, oval(3.4, -11.4, 0.72, 0.82, s + 10, 0, 8), { fill: '#f3ecff', line: 0, shade: 0, light: 0, hatch: 0 });
  // Boca closa amb dos ullals, també de colors girats
  stroke(c, [[-3.6, -8.3], [-1.6, -7.5], [0.2, -7.4]], { w: 0.5, seed: s + 11, color: '#d8cff2', taper: false });
  stroke(c, [[0.2, -7.4], [2, -7.5], [4, -8.3]], { w: 0.5, seed: s + 12, taper: false });
  shape(c, [[-2.3, -7.7, 1], [-1.5, -5.9, 1], [-0.8, -7.5, 1]], { fill: '#e9e2f8', line: 0.3, seed: s + 14, shade: 0, light: 0, hatch: 0 });
  shape(c, [[1.2, -7.5, 1], [1.9, -5.9, 1], [2.7, -7.7, 1]], { fill: '#16121f', line: 0.3, seed: s + 15, shade: 0, light: 0, hatch: 0 });
  // Cor magenta, damunt de la partió
  shape(c, [[0.2, -5.8, 1], [1.7, -4, 1], [0.2, -2.2, 1], [-1.3, -4, 1]], { fill: '#1b1424', line: D, seed: s + 13, shade: 0, light: 0, hatch: 0 });
  ember(c, 0.2, -4, 0.85 * (1 + ((s % 3) - 1) * 0.1), PAL.magenta, { hot: PAL.magentaHot, slit: 1.25, halo: 3.8 }); // batega
}

// Diapasó: un cantaire plantat a terra, amb dues banyes de cristall paral·leles. Com més rebots sent, més fort canta
function diapaso(c, s) {
  const v = ((s % 3) - 1) * 0.22; // les banyes vibren d'un fotograma a l'altre
  // Agulles al peu: no es mou de lloc
  agulla(c, s + 1, -6.6, 0.7, -0.62, 4.4, 1.3);
  agulla(c, s + 2, 6.9, 0.7, 0.66, 4, 1.25);
  // Forquilla de cristall: dues banyes, la U i la tija
  glow(c, 0.1, -23, 9, PAL.amethyst, 0.3);
  form(
    c,
    [[-1.6, -12.4, 1], [-1.6, -15.4], [-3.8, -16.4], [-5.6, -18.6], [-5.9 - v, -27.2, 1], [-4.2 - v, -29.8, 1], [-2.5 - v, -27.4, 1], [-2.4, -20.6], [-1.3, -19], [1.5, -19], [2.6, -20.6], [2.7 + v, -27.4, 1], [4.4 + v, -29.8, 1], [6.1 + v, -27.2, 1], [5.8, -18.6], [4, -16.4], [1.8, -15.4], [1.8, -12.4, 1]],
    { fill: AMET, line: L * 1.1, seed: s + 3, shade: 0.15, light: 0 },
    () => {
      pla(c, [[-8, -31], [8, -31], [8, -25.4], [-8, -25.4]], AMET2);
      pla(c, [[-7, -31], [-4.5, -31], [-4.3, -17.6], [0.1, -15.8], [0.1, -11], [-7, -11]], 'rgba(12,9,18,0.26)');
      pla(c, [[4.5, -31], [7, -31], [7, -11], [0.1, -11], [0.1, -15.8], [4.6, -17.8]], 'rgba(12,9,18,0.32)');
      lit(c, [[-2.5, -27], [-2.4, -20.8], [-1.3, -19.2], [1.5, -19.2], [2.6, -20.8], [2.7, -27]], PAL.amethyst, 1.1, 0.8);
    },
  );
  stroke(c, [[-4.2 - v, -29.2], [-4.3, -18.4]], { w: 0.3, seed: s + 20, alpha: 0.5, taper: false });
  stroke(c, [[4.4 + v, -29.2], [4.5, -18.4]], { w: 0.3, seed: s + 21, alpha: 0.5, taper: false });
  // El ressò, entre totes dues
  glow(c, 0.1, -23, 5.5, PAL.amethyst, 0.75);
  const puja = (s % 3) * 0.55; // les ones pugen
  [-20.6, -23.2, -25.8].forEach((y, i) => lit(c, [[-1.4, y - puja], [0.15, y - 0.8 - puja], [1.7, y - puja]], PAL.amethystHot, 0.42, 0.95 - i * 0.22));
  lit(c, [[-7.4, -27.6], [-8.1, -25.6], [-7.4, -23.6]], PAL.amethyst, 0.36, 0.6);
  lit(c, [[7.6, -27.6], [8.3, -25.6], [7.6, -23.6]], PAL.amethyst, 0.36, 0.6);
  // Cos: un ou ple, ben plantat
  form(c, [[-6.4, 0.1, 1], [-7.3, -4.4], [-6.6, -9], [-4.4, -12.4], [0.1, -13.6], [4.6, -12.4], [6.8, -9], [7.5, -4.4], [6.6, 0.1, 1], [0.1, 0.6]], { fill: '#4f4a6b', line: L * 1.1, seed: s + 4, shade: 0.2, light: 0.05 }, () => {
    dark(c, [[3.2, -15], [8, -15], [8, 1], [3.6, 1], [4.8, -7]], 0.26);
    dark(c, [[-8, -2.8], [0, -1.8], [8, -2.8], [8, 1], [-8, 1]], 0.22);
    glow(c, 0.1, -15, 6.5, PAL.amethyst, 0.45);
    lit(c, [[-4.2, -12.2], [-6.4, -9], [-7, -4.6]], PAL.amethyst, 1.3, 0.5);
  });
  hatch(c, 4.4, -5.6, 3, 2.2, s + 30, 0.85, 0.45);
  // Anella de ferro on es clava la tija
  form(c, [[-3, -14.5, 1], [3.2, -14.5, 1], [3.8, -12.3, 1], [-3.6, -12.3, 1]], { fill: '#5f5c74', line: D * 1.2, seed: s + 5, shade: 0.2, light: 0.15 }, () => {
    lit(c, [[-2.8, -14.1], [3, -14.1]], PAL.amethyst, 0.6, 0.7);
  });
  // Cara: canta amb els ulls clucs i la boca rodona
  for (const x of [-2.1, 3.3]) {
    glow(c, x, -9, 2.2, PAL.amethyst, 0.35);
    stroke(c, [[x - 1.2, -8.5], [x, -9.5], [x + 1.2, -8.5]], { w: 0.6, seed: s + 6 + x, color: PAL.amethyst, taper: false });
  }
  shape(c, oval(0.7, -5.4, 1.45, 1.75, s + 8, 0.04, 9), { fill: '#120e1a', line: D, seed: s + 8, shade: 0, light: 0, hatch: 0 });
  ember(c, 0.7, -4.9, 0.5, PAL.amethyst, { hot: PAL.amethystHot, slit: 0.8, halo: 3.4 });
  // Mans plegades, com un cantaire
  shape(c, oval(-0.4, -1.9, 1.4, 1.2, s + 9, 0.06, 8), { fill: GEODA2, line: D, seed: s + 9, shade: 0.25, light: 0.15, hatch: 0 });
  shape(c, oval(1.7, -1.8, 1.4, 1.2, s + 10, 0.06, 8), { fill: '#686285', line: D, seed: s + 10, shade: 0.25, light: 0.15, hatch: 0 });
}

// Drusa: un pom d'agulles d'ametista de puntes clares, amb un nucli magenta a la base. Punxa qui hi rebota
function drusa(c, s) {
  glow(c, 0, -2.4, 8.5, PAL.magenta, 0.28);
  // Mare de roca
  shape(c, oval(0, 0.7, 7.4, 2.3, s + 1, 0.08, 10), { fill: '#2a2438', line: L * 0.9, seed: s + 1, shade: 0.3, light: 0.05, hatch: 0 });
  agulla(c, s + 2, -3, -0.8, -0.98, 7.2, 1.7);
  agulla(c, s + 3, 3.2, -0.8, 1.04, 6.8, 1.6);
  agulla(c, s + 4, -1.8, -1.2, -0.5, 10.6, 2);
  agulla(c, s + 5, 2, -1.2, 0.58, 9.8, 1.9);
  agulla(c, s + 6, 0.2, -1.4, 0.04, 13.6, 2.3);
  agulla(c, s + 7, -3.4, 0.5, -0.62, 4.8, 1.5);
  agulla(c, s + 8, 3.7, 0.6, 0.66, 4.4, 1.45);
  // Nucli magenta, a la base
  shape(c, oval(0.1, -0.5, 2.1, 1.7, s + 9, 0.06, 9), { fill: '#1b1424', line: D, seed: s + 9, shade: 0, light: 0, hatch: 0 });
  ember(c, 0.1, -0.6, 0.95, PAL.magenta, { hot: PAL.magentaHot, slit: 0.8, halo: 4 });
}

// ---------- Caps finals ----------

// Caliu: un tros de carbó que corre, amb la flama al cap i les esquerdes enceses
function caliu(c, s) {
  const fl = 1 + ((s % 3) - 1) * 0.12;
  // Espurnes que deixa enrere
  for (const [x, y, r] of [[-7.4, -4.6, 0.32], [-8.8, -9, 0.24], [-6.2, -13.4, 0.2]]) ember(c, x - (s % 2) * 0.4, y - (s % 3) * 0.4, r, PAL.ember, { hot: PAL.emberHot, halo: 4 });
  // Flama del cap
  flame(c, -0.2, -15.4, 3.4 * fl, PAL.ember, PAL.emberHot);
  // Cames: una endavant i una enrere
  stroke(c, [[-2, -2.4], [-4.2, -1], [-5.4, 0.4]], { w: 1.15, seed: s + 1, taper: false });
  stroke(c, [[2, -2.4], [3.8, -1.2], [5.6, -1.4]], { w: 1.15, seed: s + 2, taper: false });
  // Braç del darrere
  stroke(c, [[-4.2, -7], [-6.6, -6.2], [-7, -4.2]], { w: 0.95, seed: s + 3, taper: false });
  // Cos: un bloc de carbó
  form(c, [[-4.4, -1.8, 1], [-5.4, -6.2], [-4.2, -10.8, 1], [-0.6, -12.4], [3.6, -11.4, 1], [5.4, -7], [4.6, -2, 1], [0.2, -0.8]], { fill: '#38323c', line: L, seed: s + 4, shade: 0.3, light: 0.1 }, () => {
    dark(c, [[-6, -13], [-2.4, -13], [-3, -6], [-2.2, 0], [-6, 0]], 0.3);
    glow(c, 0, -12.6, 5, PAL.ember, 0.45);
    lit(c, [[3.6, -11.2], [5.3, -7], [4.5, -2.2]], PAL.ember, 1.3, 0.6);
  });
  // Esquerdes enceses
  stroke(c, [[-4.4, -4.6], [-2.8, -3.6], [-2.4, -2]], { w: 0.5, seed: s + 5, color: PAL.ember });
  stroke(c, [[2.6, -10.6], [3.6, -9], [3.2, -8]], { w: 0.42, seed: s + 6, color: PAL.ember });
  // Cara: ulls grossos i un somriure de brasa
  ember(c, -0.9, -8, 1.15, PAL.ember, { hot: PAL.emberHot, tilt: 0.4, slit: 0.7, halo: 3.2 });
  ember(c, 3, -8, 1.05, PAL.ember, { hot: PAL.emberHot, tilt: -0.4, slit: 0.7, halo: 3.2 });
  stroke(c, [[-1.4, -4.9], [-0.3, -4.1, 1], [0.8, -5, 1], [1.9, -4.1, 1], [3.1, -4.9]], { w: 0.5, seed: s + 7, color: '#ffb070', taper: false });
  // Braç del davant
  stroke(c, [[4.6, -6.6], [6.8, -7.6], [7.6, -9.6]], { w: 0.95, seed: s + 8, taper: false });
}

// Braser: un bol de ferro amb tres potes i un foc verd, que és el que cura
function braser(c, s) {
  const fl = 1 + ((s % 3) - 1) * 0.1;
  // Foc verd, amb les guspires
  flame(c, 0.2, -19.4, 4.4 * fl, PAL.balm, PAL.balmHot);
  flame(c, -3.6, -16.2, 2.1 * fl, PAL.balm, PAL.balmHot);
  flame(c, 3.9, -16.4, 1.9 * fl, PAL.balm, PAL.balmHot);
  for (const [x, y, r] of [[4.6, -23.4, 0.22], [-4.4, -24.6, 0.18], [1.4, -26.6, 0.16]]) ember(c, x, y - (s % 3) * 0.5, r, PAL.balm, { hot: PAL.balmHot, halo: 4 });
  // Potes
  for (const [x0, x1] of [[-4.8, -6.6], [4.8, 6.6], [0, 0.2]]) {
    stroke(c, [[x0, -4.6], [x1, 0.2]], { w: 1.5, seed: s + 1 + x0, taper: false });
    shape(c, oval(x1, 0.4, 1.5, 0.8, s + 2 + x0, 0.05, 7), { fill: '#2b2931', line: D, seed: s + 2 + x0, shade: 0.3, hatch: 0 });
  }
  // Anelles
  for (const k of [-1, 1]) {
    const an = oval(k * 9, -8.6, 1.5, 1.9, s + 5 + k, 0.03, 10);
    stroke(c, [...an, an[0], an[1]], { w: 1.2, seed: s + 5 + k, taper: false });
    stroke(c, [...an, an[0], an[1]], { w: 0.5, seed: s + 5 + k, color: '#8a8794', taper: false });
  }
  // Carbons
  for (const [x, y, rx, ry] of [[-4.4, -13.6, 2.4, 1.8], [0.2, -14.4, 2.8, 2], [4.6, -13.6, 2.3, 1.7]]) {
    shape(c, oval(x, y, rx, ry, s + 8 + x, 0.1, 8), { fill: '#322a30', line: D, seed: s + 8 + x, shade: 0.3, hatch: 0 });
  }
  glow(c, 0, -13.4, 9, PAL.balm, 0.35);
  // Bol
  form(c, [[-8.4, -12, 1], [8.4, -12, 1], [7.4, -6.8], [4.2, -3.8], [-4.2, -3.8], [-7.4, -6.8]], { fill: '#4d4753', line: L, seed: s + 12, shade: 0.3, light: 0.1 }, () => {
    dark(c, [[-9, -13], [-4, -13], [-4.6, -8], [-3, -3], [-9, -3]], 0.28);
    dark(c, [[-9, -6], [0, -5], [9, -6], [9, -3], [-9, -3]], 0.22);
    lit(c, [[8, -11.6], [7.2, -6.8], [4.2, -4]], PAL.balm, 1.2, 0.5);
  });
  // Vora del bol
  form(c, [[-9, -13.4, 1], [9, -13.4, 1], [8.8, -11.4, 1], [-8.8, -11.4, 1]], { fill: '#6c6674', line: D * 1.2, seed: s + 13, shade: 0.2, light: 0.2 }, () => {
    lit(c, [[-8.4, -13], [8.4, -13]], PAL.balm, 0.6, 0.6);
  });
  // Cara tranquil·la: dos ulls mig clucs
  ember(c, -2.6, -8.4, 1, PAL.balm, { hot: PAL.balmHot, slit: 0.42, halo: 3.2 });
  ember(c, 2.8, -8.4, 1, PAL.balm, { hot: PAL.balmHot, slit: 0.42, halo: 3.2 });
  stroke(c, [[-1, -5.9], [0.2, -5.5], [1.4, -5.9]], { w: 0.42, seed: s + 14, taper: false });
}

// `two`: la segona fase. Esquerdada de dalt a baix, amb el foc de dins que surt per l'esquerda i un tros de vora trencat.
function campana(c, s, two = false) {
  const bronze = two ? '#75603f' : '#7d6c50';
  glow(c, 0, -6, two ? 25 : 22, PAL.ember, two ? 0.34 : 0.2);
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
  if (two) {
    // Baixa de la nansa fins a la vora, passant entre els ulls; per dins s'hi veu la brasa
    const crack = [[4.2, -24.6], [2.6, -21.2], [4.6, -18.6], [1.2, -15.6], [-0.4, -12], [1.8, -9.2], [0.2, -6.4]];
    glow(c, 1.6, -15, 9, PAL.ember, 0.5);
    stroke(c, crack, { w: 2.5, seed: s + 10, taper: false });
    stroke(c, crack, { w: 1.15, seed: s + 10, color: PAL.ember, taper: false });
    stroke(c, crack, { w: 0.45, seed: s + 10, color: PAL.emberHot, taper: false });
    stroke(c, [[4.6, -18.6], [7, -17.2], [7.8, -14.6]], { w: 0.7, seed: s + 14 });
    stroke(c, [[-0.4, -12], [-3.2, -10.6]], { w: 0.6, seed: s + 15 });
    // Tros de vora que ha saltat
    shape(c, [[-11.4, -3.6, 1], [-9.6, -7.2, 1], [-7.4, -4.4, 1]], { fill: PAL.pit, line: D, seed: s + 16, shade: 0, light: 0, brush: 0 });
  } else stroke(c, [[4.2, -24.4], [3, -21.4], [4.8, -19.4], [3.8, -17.2]], { w: 0.65, seed: s + 10 });
  // Ulls dins de conques fosques
  shape(c, oval(-3.4, -14, 2.4, 2.8, s + 11, 0.08, 8), { fill: PAL.pit, line: D, seed: s + 11, shade: 0, light: 0, brush: 0 });
  shape(c, oval(3.6, -14, 2.4, 2.8, s + 12, 0.08, 8), { fill: PAL.pit, line: D, seed: s + 12, shade: 0, light: 0, brush: 0 });
  const eye = two ? 1.4 : 1.05;
  ember(c, -3.2, -13.8, eye, PAL.ember, { hot: PAL.emberHot, tilt: 0.4, slit: two ? 0.5 : 0.7, halo: two ? 5 : 3.6 });
  ember(c, 3.8, -13.8, eye, PAL.ember, { hot: PAL.emberHot, tilt: -0.4, slit: two ? 0.5 : 0.7, halo: two ? 5 : 3.6 });
  // Nansa
  const nansa = [[-2.6, -24.8], [-3, -28.6], [0, -30.4], [3, -28.6], [2.6, -24.8]];
  stroke(c, nansa, { w: 2.2, seed: s + 13, taper: false });
  stroke(c, nansa, { w: 0.9, seed: s + 13, color: '#9a876a', taper: false });
}

// `mode`: 0, la de sempre · 1, desclosa (segona fase): una segona corona de pètals i el cor encès ·
// 2, tancada: un capoll amb punxes, i només se li veuen els ulls per una escletxa
function flor(c, s, mode = 0) {
  const stem = '#5f6f4b';
  const head = mode ? '#7d3f5c' : '#74465f';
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
  if (mode) {
    // Punxes a la tija
    for (const [x, y, k] of [[-2.8, -3.4, -1], [2.8, -5.6, 1], [-2.9, -7.8, -1]]) {
      shape(c, [[x, y - 0.9, 1], [x + k * 2.6, y - 1.5, 1], [x, y + 0.9, 1]], { fill: PAL.bone, line: 0.35, seed: s + 40 + y, shade: 0.2, brush: 0 });
    }
  }
  if (mode === 2) {
    // Capoll tancat: tres pètals grossos plegats cap amunt
    glow(c, 0, -17, 12, PAL.ember, 0.22);
    for (const [k, seed] of [[-1, 50], [1, 51]]) {
      // Punxes que surten del capoll
      for (const [x, y, a] of [[9.2, -22, -0.5], [10.6, -16.6, 0], [9, -11.4, 0.5]]) {
        const px = k * x;
        const dx = k * Math.cos(a) * 4.4;
        const dy = Math.sin(a) * 4.4;
        shape(c, [[px - dy * 0.26, y + dx * 0.26, 1], [px + dx, y + dy, 1], [px + dy * 0.26, y - dx * 0.26, 1]], { fill: PAL.bone, line: 0.4, seed: s + seed + y, shade: 0.25, brush: 0 });
      }
    }
    shape(c, [[-9.6, -9.4], [-11, -17], [-7, -25.4], [0, -30.6, 1], [7, -25.4], [11, -17], [9.6, -9.4], [0, -7.6]], { fill: head, line: L * 1.25, seed: s + 52, shade: 0.58, light: 0.2, brush: 9 });
    shape(c, [[-9.4, -9.8], [-10.6, -17], [-6.4, -24.6], [-1.4, -28.6, 1], [-3.2, -17], [-1.2, -8.2]], { fill: '#93566f', line: L * 0.9, seed: s + 53, shade: 0.5, light: 0.15, brush: 3 });
    shape(c, [[9.4, -9.8], [10.6, -17], [6.4, -24.6], [1.4, -28.6, 1], [3.2, -17], [1.2, -8.2]], { fill: '#a2627a', line: L * 0.9, seed: s + 54, shade: 0.5, light: 0.15, brush: 3 });
    // L'escletxa, amb els ulls a dins
    shape(c, [[-1.3, -9, 1], [-3, -17, 1], [0, -26.4, 1], [3, -17, 1], [1.3, -9, 1]], { fill: '#1a0d12', line: D, seed: s + 55, shade: 0, light: 0, brush: 0 });
    ember(c, -1.1, -17.4, 0.75, PAL.ember, { hot: PAL.emberHot, slit: 0.6, halo: 3 });
    ember(c, 1.1, -17.4, 0.75, PAL.ember, { hot: PAL.emberHot, slit: 0.6, halo: 3 });
    return;
  }
  if (mode === 1) {
    // Segona corona: pètals més llargs i més clars, per darrere dels de sempre
    for (let i = 0; i < 8; i++) {
      const a = 0.22 + Math.PI / 8 + (i * Math.PI * 2) / 8;
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      shape(
        c,
        [[cx * 6 - cy * 3, -18 + cy * 5.4 + cx * 3], [cx * 17.4, -18 + cy * 15.6, 1], [cx * 6 + cy * 3, -18 + cy * 5.4 - cx * 3]],
        { fill: i % 2 ? '#c46a7e' : '#d98a8f', line: L * 0.9, seed: s + 60 + i, shade: 0.45, light: 0.2, brush: 2 },
      );
    }
  }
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
  glow(c, 0, -14, mode ? 12 : 9, PAL.ember, mode ? 0.6 : 0.35);
  shape(c, [[-7, -16.6], [-3.4, -14.6], [0, -14.2], [3.4, -14.6], [7, -16.6], [5, -11.8], [0, -10], [-5, -11.8]], { fill: '#1a0d12', line: L * 0.9, seed: s + 26, shade: 0, light: 0, brush: 0 });
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) {
    const y = -15.4 + Math.abs(x) * 0.16;
    shape(c, [[x - 1, y, 1], [x, y + 2.8, 1], [x + 1, y, 1]], { fill: PAL.bone, line: 0.35, seed: s + 30 + x, shade: 0, brush: 0 });
  }
  for (const x of [-2.6, 0, 2.6]) shape(c, [[x - 0.9, -11, 1], [x, -13, 1], [x + 0.9, -11, 1]], { fill: PAL.bone, line: 0.35, seed: s + 36 + x, shade: 0, brush: 0 });
  // Ulls
  const eye = mode ? 1.3 : 1;
  ember(c, -3.6, -20.4, eye, PAL.ember, { hot: PAL.emberHot, tilt: 0.45, slit: mode ? 0.5 : 0.65, halo: mode ? 4.8 : 3.6 });
  ember(c, 3.6, -20.4, eye, PAL.ember, { hot: PAL.emberHot, tilt: -0.45, slit: mode ? 0.5 : 0.65, halo: mode ? 4.8 : 3.6 });
}

// `two`: la segona fase. El ferro, roent de baix; flama a la xemeneia i el cap del martell encès.
function forjador(c, s, two = false) {
  const iron = two ? '#5a3a3a' : '#4c4349';
  glow(c, 0, -7, two ? 28 : 24, PAL.ember, two ? 0.46 : 0.28);
  // Braç del fons i xemeneia
  shape(c, oval(-10.6, -7, 3.6, 5.6, s + 1, 0.07, 9), { fill: PAL.shade, line: L, seed: s + 1, shade: 0.45, brush: 2 });
  shape(c, [[-8.6, -17.6, 1], [-9.2, -25.2, 1], [-4.4, -25.6, 1], [-4.6, -18.4, 1]], { fill: PAL.slate, line: L, seed: s + 2, shade: 0.5, brush: 2 });
  stroke(c, [[-9.6, -23.4], [-4.2, -23.8]], { w: 0.7, seed: s + 3, taper: false });
  glow(c, -6.8, -27, two ? 9 : 6, '#ff9a5c', two ? 0.8 : 0.6);
  if (two) {
    // Flama que surt de la xemeneia
    shape(c, [[-9, -25.4, 1], [-9.8, -29.4], [-7.6, -31.6], [-7.2, -35.6, 1], [-4.6, -31.4], [-3.8, -28.4], [-4.6, -25.6, 1]], { fill: PAL.ember, line: L * 0.9, seed: s + 30, shade: 0.1, light: 0.4, brush: 0 });
    shape(c, [[-7.8, -25.8, 1], [-7.9, -28.6], [-6.8, -31.2, 1], [-5.6, -28.2], [-5.8, -25.8, 1]], { fill: '#ffd28a', line: 0, shade: 0, light: 0.3, brush: 0 });
  }
  // Cos
  shape(
    c,
    [[-9.2, 0.5], [-10.6, -8], [-9.2, -16.2], [-5, -19.8], [5, -19.8], [9.2, -16.2], [10.6, -8], [9.2, 0.5], [4, 1.1], [0, 0.5], [-4, 1.1]],
    { fill: iron, line: L * 1.25, seed: s + 4, shade: 0.6, light: 0.18, brush: 10 },
  );
  if (two) {
    // El ferro es posa vermell per baix i s'esquerda
    glow(c, 0, -2, 13, '#ff7a3c', 0.5);
    for (const [pts, seed] of [[[[-8.6, -1.4], [-7.4, -4.6], [-8.4, -7.4]], 31], [[[8.4, -1], [7.2, -5.2], [8.6, -8.6], [7.6, -11]], 32], [[[-2, 0.2], [-1.2, -1.6]], 33]]) {
      stroke(c, pts, { w: 1.1, seed: s + seed, color: PAL.ember, taper: false });
      stroke(c, pts, { w: 0.4, seed: s + seed, color: PAL.emberHot, taper: false });
    }
  }
  // Graella amb la brasa a dins
  shape(c, [[-5.8, -2.2, 1], [-6.2, -9, 1], [6.2, -9, 1], [5.8, -2.2, 1]], { fill: PAL.ember, line: L, seed: s + 5, shade: 0.15, light: 0.5, brush: 0 });
  shape(c, [[-3.6, -3.4], [-4, -7.6], [4, -7.6], [3.6, -3.4]], { fill: '#ffd28a', line: 0, shade: 0, light: 0.4, brush: 0 });
  for (const x of [-3.1, 0, 3.1]) stroke(c, [[x, -9], [x, -2.2]], { w: 1.2, seed: s + 6 + x, taper: false });
  // Visera
  shape(c, [[-5.4, -11.4, 1], [-4.8, -17.8], [4.8, -17.8], [5.4, -11.4, 1]], { fill: '#6a5c5e', line: L, seed: s + 10, shade: 0.5, light: 0.15, brush: 3 });
  shape(c, [[-4, -15.2, 1], [4, -15.2, 1], [3.6, -13.2, 1], [-3.6, -13.2, 1]], { fill: PAL.pit, line: D, seed: s + 11, shade: 0, light: 0, brush: 0 });
  ember(c, -1.8, -14.2, two ? 1.15 : 0.9, PAL.ember, { hot: PAL.emberHot, slit: two ? 0.45 : 0.6, halo: two ? 4.8 : 3.6 });
  ember(c, 1.9, -14.2, two ? 1.15 : 0.9, PAL.ember, { hot: PAL.emberHot, slit: two ? 0.45 : 0.6, halo: two ? 4.8 : 3.6 });
  // Reblons
  for (const [x, y] of [[-8.2, -13], [8.2, -13], [-8.6, -4], [8.6, -4]]) shape(c, oval(x, y, 0.7, 0.7, s + x, 0, 6), { fill: PAL.stone, line: 0.3, seed: s + 12 + x, shade: 0.2, brush: 0 });
  // Martell
  stroke(c, [[8.4, -5.2], [13.6, -12.6]], { w: 2.2, seed: s + 16, taper: false });
  stroke(c, [[8.4, -5.2], [13.6, -12.6]], { w: 0.9, seed: s + 16, color: '#a07a58', taper: false });
  if (two) glow(c, 14, -14.8, 9, '#ff8a3c', 0.75);
  shape(c, [[9.8, -14.4, 1], [13.8, -19, 1], [18.2, -15.2, 1], [14.2, -10.6, 1]], { fill: two ? '#ff8a4a' : PAL.stone, line: L * 1.1, seed: s + 17, shade: two ? 0.25 : 0.5, light: two ? 0.5 : 0.25, brush: 3 });
  if (two) shape(c, [[11.6, -14.6, 1], [13.8, -17.2, 1], [16.4, -15, 1], [14.2, -12.4, 1]], { fill: '#ffd28a', line: 0, shade: 0, light: 0.3, brush: 0 });
  shape(c, oval(9, -4.6, 2.6, 2.4, s + 18, 0.07, 8), { fill: iron, line: L, seed: s + 18, shade: 0.4, brush: 1 });
}

// Placa d'ametista de la capa: un escut de punta avall, de dues cares
function placa(c, s, x, y, w, h, fill) {
  const m = y + h * 0.62;
  pla(c, [[x - w, y], [x + w, y], [x + w, m], [x, y + h], [x - w, m]], fill);
  pla(c, [[x - w, y], [x, y], [x, y + h], [x - w, m]], 'rgba(171,146,224,0.2)');
  stroke(c, [[x - w, y + 1.4], [x - w, m, 1], [x, y + h, 1], [x + w, m, 1], [x + w, y + 1.4]], { w: 0.42, seed: s, taper: false, alpha: 0.9 });
  stroke(c, [[x, y + h * 0.42], [x, y + h - 0.6]], { w: 0.25, seed: s + 1, alpha: 0.4, taper: false });
}

// Estella de mirall: vidre fred de cantells vius. `E` és el cantell trencat, que agafa la llum;
// `B`, la caixa [x0, y0, x1, y1] que en reparteix el biaix (la de l'estella, si no es diu)
function estella(c, s, P, E, B) {
  const xs = P.map((p) => p[0]);
  const ys = P.map((p) => p[1]);
  const [x0, y0, x1, y1] = B || [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const w = x1 - x0;
  const h = y1 - y0;
  form(c, P, { fill: VIDRE, line: L * 1.1, seed: s, shade: 0.12, light: 0 }, () => {
    pla(c, [[x0 - 1, y0 + h * 0.56], [x1 + 1, y0 + h * 0.32], [x1 + 1, y1 + 1], [x0 - 1, y1 + 1]], 'rgba(12,9,18,0.3)');
    pla(c, [[x0 - 1, y0 + h * 0.36], [x1 + 1, y0 + h * 0.12], [x1 + 1, y0 - h * 0.02], [x0 - 1, y0 + h * 0.22]], withAlpha(PAL.glass, 0.75));
    if (E) lit(c, E, '#e9ecfa', 0.9, 0.85);
    else lit(c, [[x0 + w * 0.3, y0 + h * 0.52], [x0 + w * 0.72, y0 + h * 0.4]], '#ffffff', 0.34, 0.9);
  });
}

// El gran mirall de la Mirallera: marc de ferro gruixut amb una cresta de tres agulles
function mirallGran(c, s, cx, cy, rx, ry, rot = 0) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  agulla(c, s + 10, -1.9, -ry + 0.8, -0.66, 3, 1);
  agulla(c, s + 11, 1.9, -ry + 0.8, 0.66, 3, 1);
  agulla(c, s + 12, 0, -ry + 0.5, 0, 4, 1.25);
  mirallOval(c, s, 0, 0, rx, ry, 0, 1.6);
  c.restore();
}

// La Mirallera: una senyora rodona amb capa de plaques d'ametista i el cap fet d'una geoda oberta, amb la cara al fons.
// Porta un gran mirall al davant i el fanal a l'esquena. `mode`: 0, mirall alçat · 1, mirall abaixat ·
// 2, segona fase: el mirall partit en tres estelles que suren i el nucli magenta al pit · 3, igual, amb una esquerda
// de llum · 4, les estelles caigudes en corona i el nucli al descobert
const PLACA = ['#5b4a86', '#66539a', '#524279'];
// ---------- El fons ----------
// L'Apagallums: una figura alta amb caputxa i, per cara, un eclipsi: un disc negre amb la corona de llum freda.
// Porta l'apagallums (la perxa amb la campaneta per ofegar flames) i, penjats del cinyell, dos fanalets que ja ha apagat.
// mode 0: a les fosques · 1: dins la claror d'un fanal (enlluernat) · 2 i 3: el mateix, eclipsat (segona fase)
function apagallums(c, s, mode = 0) {
  const two = mode >= 2;
  const clar = mode === 1 || mode === 3;
  const fl = 1 + ((s % 3) - 1) * 0.06;
  const CO = PAL.corona;
  const HX = 0;
  const HY = -33.4;
  glow(c, HX, HY + 4, two ? 27 : 21, CO, clar ? 0.1 : two ? 0.3 : 0.18);
  // La perxa, darrere el cos, amb el ganxo i la campaneta
  const perxa = [[12.6, -0.6], [13.3, -15], [13.9, -31], [14.4, -47.5]];
  stroke(c, perxa, { w: 2, seed: s + 1, taper: false });
  stroke(c, perxa, { w: 0.85, seed: s + 1, color: '#8d8aa6', taper: false });
  const ganxo = [[14.4, -47.5], [13.7, -51], [10.9, -52.4], [8.7, -50.6]];
  stroke(c, ganxo, { w: 1.7, seed: s + 2, taper: false });
  stroke(c, ganxo, { w: 0.7, seed: s + 2, color: '#8d8aa6', taper: false });
  if (two) glow(c, 8.7, -46, 6, CO, 0.5);
  form(c, [[4.9, -43.2, 1], [6.4, -47.6], [8.7, -50.6, 1], [11, -47.6], [12.5, -43.2, 1]], { fill: '#3d3a4e', line: L, seed: s + 3, shade: 0.2, light: 0.1 }, () => {
    dark(c, [[9.5, -52], [13.4, -52], [13.4, -42], [9.9, -42]], 0.3);
    lit(c, [[8.5, -50], [6.5, -47.4], [5.2, -43.6]], two ? CO : '#b9b4cc', 0.8, 0.7);
  });
  stroke(c, [[4.4, -43.1], [13, -43.1]], { w: 0.9, seed: s + 4, color: two ? CO : '#6d6a80', taper: false });
  // El fum de l'última flama que ha ofegat
  for (const [pts, a] of [[[[8, -42.2], [6.9, -39.8], [8.1, -37.8]], 0.34], [[[10.4, -42], [11.2, -40], [10.6, -38.4]], 0.24]]) stroke(c, pts, { w: 0.55, seed: s + 5 + pts.length, color: PAL.pale, alpha: a });
  // Capa: una campana de roba de nit, amb la vora esfilagarsada
  form(
    c,
    [[-11, -0.6, 1], [-12.3, -8], [-10.8, -17], [-8.2, -23.4], [-3, -26.4], [3, -26.2], [8, -23], [10.6, -16.6], [12.1, -8], [10.9, -0.6, 1], [8.3, -2.9, 1], [5.6, 0.3, 1], [2.9, -2.6, 1], [0, 0.5, 1], [-2.8, -2.6, 1], [-5.6, 0.3, 1], [-8.3, -2.9, 1]],
    { fill: clar ? '#35324a' : '#211f2e', line: L * 1.25, seed: s + 9, shade: 0.2, light: 0.04 },
    () => {
      // Plecs llargs
      for (const [x, y0, y1] of [[-6.2, -20, -3], [-1.6, -22, -2.4], [3.4, -21, -3], [7.4, -18, -3.4]]) stroke(c, [[x, y0], [x - 0.5, (y0 + y1) / 2], [x + 0.2, y1]], { w: 0.42, seed: s + 20 + x, alpha: 0.6 });
      dark(c, [[3.6, -28], [14, -28], [14, 2], [2.6, 2], [5.4, -12]], 0.3);
      dark(c, [[-13, -28], [13, -28], [13, -22.4], [0, -20.6], [-13, -22.4]], 0.32);
      // Estels cosits a la roba
      const stars = [[-7.6, -9.4, 0.26], [-3.4, -14.6, 0.2], [-8.8, -15.2, 0.17], [-4.6, -5.4, 0.2], [0.8, -8.6, 0.24], [-1, -17.8, 0.16]].concat(two ? [[2.4, -14, 0.22], [-9.6, -4.4, 0.18], [5.8, -6.4, 0.18]] : []);
      stars.forEach(([x, y, r], i) => ember(c, x, y, r * ((s + i) % 3 === 0 ? 1.25 : 1), CO, { hot: '#ffffff', halo: two ? 4.4 : 3.4 }));
      // Llum de vora: freda a les fosques, càlida quan el toca la claror d'un fanal
      if (clar) {
        lit(c, [[-8, -23.2], [-10.8, -17], [-12.3, -8], [-11, -1]], PAL.lamp, 3, 0.75);
        glow(c, -12, -12, 12, PAL.lamp, 0.3);
      } else lit(c, [[-8, -23.2], [-10.8, -17], [-12.3, -8], [-11, -1]], CO, 1.7, 0.5);
    },
  );
  hatch(c, 6.8, -9.4, 4, 2.8, s + 30, 0.9, 0.45);
  // Cinyell de corda i els dos fanalets apagats que hi porta penjats
  stroke(c, [[-11.2, -13.6], [-5, -12.2], [2, -12], [11.3, -13.4]], { w: 1.25, seed: s + 31, taper: false });
  stroke(c, [[-11.2, -13.6], [-5, -12.2], [2, -12], [11.3, -13.4]], { w: 0.5, seed: s + 31, color: '#8a7a5c', taper: false });
  for (const [x, y, k] of [[-6.4, -8.4, 32], [4.6, -7.6, 36]]) {
    stroke(c, [[x, y - 4], [x, y - 1.9]], { w: 0.4, seed: s + k, taper: false });
    shape(c, [[x - 1.9, y - 1.9, 1], [x, y - 3.3, 1], [x + 1.9, y - 1.9, 1]], { fill: '#4a4760', line: D, seed: s + k + 1, shade: 0.2, hatch: 0 });
    shape(c, [[x - 1.6, y - 1.9, 1], [x + 1.6, y - 1.9, 1], [x + 1.3, y + 1.5, 1], [x - 1.3, y + 1.5, 1]], { fill: '#0f0e15', line: D, seed: s + k + 2, shade: 0, light: 0, hatch: 0 });
    shape(c, [[x - 1.9, y + 1.5, 1], [x + 1.9, y + 1.5, 1], [x + 1.4, y + 2.3, 1], [x - 1.4, y + 2.3, 1]], { fill: '#4a4760', line: D, seed: s + k + 3, shade: 0.3, hatch: 0 });
  }
  // Màniga i mà, agafada a la perxa
  form(c, [[6.2, -22.4], [12.4, -21.2, 1], [15, -17.2, 1], [13.2, -14.4, 1], [8, -15.6]], { fill: clar ? '#3d3a54' : '#2a2839', line: L, seed: s + 40, shade: 0.2, light: 0.05 }, () => {
    dark(c, [[8, -18.4], [16, -18], [16, -13], [7, -13]], 0.3);
  });
  shape(c, oval(13.7, -17.2, 1.7, 1.45, s + 41, 0.06, 8), { fill: '#b9b2c9', line: D * 1.1, seed: s + 41, shade: 0.25, light: 0.15, hatch: 0 });
  // Esclavina: puntes sobre les espatlles
  form(c, [[-9.4, -26.4], [-10.6, -20, 1], [-6.6, -21.8, 1], [-3.4, -18.8, 1], [0, -21.4, 1], [3.4, -18.8, 1], [6.6, -21.8, 1], [10.4, -20, 1], [9.4, -26.4]], { fill: clar ? '#4b4766' : '#34324a', line: D * 1.3, seed: s + 42, shade: 0.15, light: 0 }, () => {
    dark(c, [[2.6, -28], [12, -28], [12, -17], [2, -17]], 0.3);
    lit(c, [[-9.4, -25.8], [-10.4, -20.4], [-6.6, -22], [-3.5, -19.1]], clar ? PAL.lamp : CO, clar ? 1.2 : 0.8, 0.65);
  });
  // Caputxa: punxeguda i una mica caiguda cap enrere
  form(c, [[-9.2, -25.2], [-10.3, -32], [-8, -38.6], [-3, -42.6], [1.2, -45.2, 1], [3, -42], [7.8, -38.2], [10.2, -32], [9.2, -25.2], [0, -23.2]], { fill: clar ? '#2f2c42' : '#1a1924', line: L * 1.25, seed: s + 50, shade: 0.2, light: 0.04 }, () => {
    dark(c, [[4.4, -46], [12, -46], [12, -22], [3.6, -22], [6, -34]], 0.3);
    lit(c, [[-3.2, -42.2], [-8, -38.4], [-10.2, -32], [-9.2, -25.8]], clar ? PAL.lamp : CO, clar ? 2.6 : 1.6, clar ? 0.75 : 0.5);
  });
  stroke(c, [[-1.4, -43.4], [-0.2, -41.2]], { w: 0.36, seed: s + 51, alpha: 0.55 });
  // Cara: un eclipsi. Primer la corona…
  const R = 7.4;
  glow(c, HX, HY, (two ? 15 : 12.5) * fl, CO, clar ? 0.3 : two ? 0.75 : 0.6);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  if (two) {
    // …que a la segona fase s'esbandeix en raigs
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      const r1 = R + (i % 2 ? 5.6 : 3.4) * (1 + (((s + i) % 3) - 1) * 0.14);
      c.strokeStyle = withAlpha(CO, clar ? 0.2 : 0.42);
      c.lineWidth = i % 2 ? 0.75 : 0.5;
      c.beginPath();
      c.moveTo(HX + Math.cos(a) * (R + 0.6), HY + Math.sin(a) * (R + 0.6));
      c.lineTo(HX + Math.cos(a) * r1, HY + Math.sin(a) * r1);
      c.stroke();
    }
  }
  c.strokeStyle = withAlpha(CO, clar ? 0.2 : 0.4);
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(HX, HY, R + 0.9, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = withAlpha(PAL.coronaHot, clar ? 0.5 : 0.95);
  c.lineWidth = clar ? 0.7 : 1.15;
  c.beginPath();
  c.arc(HX, HY, R + 0.55, 0, Math.PI * 2);
  c.stroke();
  c.restore();
  // …i al damunt, el disc negre
  shape(c, oval(HX, HY, R, R, s + 60, 0.012, 18), { fill: '#08070d', line: D, seed: s + 60, shade: 0, light: 0, brush: 0, hatch: 0 });
  // L'anell de diamant: el punt on la llum s'escapa
  if (!clar) ember(c, HX - 5.4, HY - 5.6, 0.95 * fl, CO, { hot: '#ffffff', halo: 5.2 });
  // Ulls: dues escletxes de llum freda; enlluernat, els mig tanca
  if (clar) {
    lidEye(c, HX - 2.8, HY - 0.2, 0.9, s + 61, 0.05, 0.2, CO, PAL.coronaHot);
    lidEye(c, HX + 3, HY - 0.2, 0.9, s + 62, 0.05, -0.2, CO, PAL.coronaHot);
  } else {
    ember(c, HX - 2.8, HY - 0.4, two ? 0.9 : 0.78, CO, { hot: '#ffffff', slit: 0.5, tilt: 0.38, halo: two ? 4.2 : 3.4 });
    ember(c, HX + 3, HY - 0.4, two ? 0.9 : 0.78, CO, { hot: '#ffffff', slit: 0.5, tilt: -0.38, halo: two ? 4.2 : 3.4 });
  }
  if (two && !clar) volves(c, s, [[-13.6, -40, 0.22], [12.4, -30.4, 0.18], [-14.4, -27, 0.16], [3.2, -50.6, 0.18]], CO, '#ffffff');
}

// Fanal de peu: un fanal de ferro damunt d'un peu de pedra. Apagat fumeja; encès, fa la claror que desemmascara l'Apagallums
function fanalPeu(c, s, on) {
  const fl = 1 + ((s % 3) - 1) * 0.1;
  if (on) glow(c, 0, -17.4, 15, PAL.lamp, 0.34);
  shape(c, [[-5.2, 0.8, 1], [-4.2, -2.6, 1], [4.2, -2.6, 1], [5.2, 0.8, 1]], { fill: PAL.slate, line: L, seed: s + 1, shade: 0.3, light: 0.1, hatch: 0 });
  stroke(c, [[-3.2, -1], [2.2, -1]], { w: 0.35, seed: s + 2, alpha: 0.5 });
  const pal = [[0, -2.6], [0.2, -8], [0, -12.8]];
  stroke(c, pal, { w: 2.1, seed: s + 3, taper: false });
  stroke(c, pal, { w: 0.9, seed: s + 3, color: '#8d8aa6', taper: false });
  shape(c, [[-4.8, -12.8, 1], [4.8, -12.8, 1], [3.7, -14.4, 1], [-3.7, -14.4, 1]], { fill: '#3d3a4e', line: D * 1.1, seed: s + 4, shade: 0.3, hatch: 0 });
  shape(c, [[-3.7, -14.4, 1], [3.7, -14.4, 1], [4.3, -21.8, 1], [-4.3, -21.8, 1]], { fill: on ? '#6b4212' : '#15141c', line: D * 1.1, seed: s + 5, shade: 0, light: 0, hatch: 0 });
  if (on) {
    glow(c, 0, -17.8, 5.4, PAL.lamp, 0.95);
    flame(c, 0, -17.2, 3.1 * fl, PAL.lamp, PAL.lampHot);
  } else {
    // El ble encara roent i un fil de fum
    ember(c, 0, -15.6, 0.34, '#b5532c', { hot: '#ffb37a', halo: 2 });
    stroke(c, [[0.2, -23.4], [-1, -26.6], [0.6, -29.4], [-0.4, -32]], { w: 0.5, seed: s + 9, color: PAL.pale, alpha: 0.26 });
  }
  stroke(c, [[-4.2, -21.6], [-3.6, -14.6]], { w: 0.5, seed: s + 6, taper: false });
  stroke(c, [[4.2, -21.6], [3.6, -14.6]], { w: 0.5, seed: s + 7, taper: false });
  stroke(c, [[0, -21.6], [0, -19.6]], { w: 0.4, seed: s + 8, taper: false, alpha: on ? 0.5 : 0.8 });
  form(c, [[-5.4, -21.8, 1], [-2.6, -24.6], [0, -26.4, 1], [2.6, -24.6], [5.4, -21.8, 1]], { fill: '#3d3a4e', line: L, seed: s + 10, shade: 0.2, light: 0.1 }, () => {
    dark(c, [[1, -27], [6, -27], [6, -21], [1.6, -21]], 0.3);
    lit(c, [[-0.4, -26], [-2.8, -24.4], [-5, -22.2]], on ? PAL.lampHot : '#b9b4cc', 0.7, 0.7);
  });
  shape(c, oval(0, -27.4, 1.05, 1.05, s + 11, 0.05, 8), { fill: '#3d3a4e', line: D, seed: s + 11, shade: 0.2, hatch: 0 });
  if (on) volves(c, s, [[-4.6, -27.4, 0.2], [4.8, -25, 0.16], [1.6, -30.6, 0.15]], PAL.lamp, PAL.lampHot);
}

function mirallera(c, s, mode = 0) {
  const two = mode >= 2;
  const low = mode === 1 || mode === 4;
  const fl = 1 + ((s % 3) - 1) * 0.1;
  const ma = (x, y, r = 1.9, fill = GEODA2) => shape(c, oval(x, y, r, r * 0.94, s + 90 + x, 0.06, 8), { fill, line: D * 1.1, seed: s + 90 + x, shade: 0.25, light: 0.15, hatch: 0 });
  glow(c, -3, -17, two ? 24 : 21, PAL.amethyst, two ? 0.3 : 0.17);
  // Fanal gros a l'esquena, penjat d'un ganxo de ferro
  const ganxo = [[-6, -15.6], [-9.4, -19.8], [-12.4, -24.8], [-15, -26.8], [-17, -26], [-17, -24.2]];
  stroke(c, ganxo, { w: 2.1, seed: s + 1, taper: false });
  stroke(c, ganxo, { w: 0.95, seed: s + 1, color: '#8d8aa6', taper: false });
  glow(c, -17, -17.6, two ? 10.5 : 9, PAL.amethyst, two ? 0.55 : 0.42);
  if (two) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = withAlpha(PAL.amethyst, 0.26);
    c.lineCap = 'round';
    c.lineWidth = 0.38;
    for (const a of [-2.7, -2.1, -1.2, -0.4, 0.5, 2.2, 2.9]) {
      c.beginPath();
      c.moveTo(-17 + Math.cos(a) * 5.4, -17.6 + Math.sin(a) * 5.4);
      c.lineTo(-17 + Math.cos(a) * 8.6, -17.6 + Math.sin(a) * 8.6);
      c.stroke();
    }
    c.restore();
  }
  shape(c, [[-20.4, -21.2, 1], [-17, -24, 1], [-13.6, -21.2, 1]], { fill: '#3d3a4e', line: D * 1.1, seed: s + 2, shade: 0.25, light: 0.2, hatch: 0 });
  shape(c, [[-19.7, -21.2, 1], [-14.3, -21.2, 1], [-13.9, -14.2, 1], [-20.1, -14.2, 1]], { fill: '#2a1f3d', line: D * 1.1, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  glow(c, -17, -17.4, 4.6, PAL.amethyst, 0.85);
  flame(c, -17, -17, (two ? 3.3 : 2.7) * fl, PAL.amethyst, PAL.amethystHot);
  stroke(c, [[-19.6, -21.2], [-20, -14.2]], { w: 0.45, seed: s + 4, taper: false });
  stroke(c, [[-14.4, -21.2], [-14, -14.2]], { w: 0.45, seed: s + 5, taper: false });
  shape(c, [[-20.8, -14.3, 1], [-13.2, -14.3, 1], [-14, -12.9, 1], [-20, -12.9, 1]], { fill: '#3d3a4e', line: D * 1.1, seed: s + 6, shade: 0.3, hatch: 0 });
  volves(c, s, [[-20.2, -27, 0.24], [-13.2, -29, 0.18], [-22, -23.4, 0.16]], PAL.amethyst, PAL.amethystHot);
  // Estelles caigudes en corona: les del darrere
  if (mode === 4) {
    estella(c, s + 70, [[-17.4, -1.6, 1], [-14, -3.4, 1], [-10.6, -2.2, 1], [-13.6, -0.4, 1]]);
    estella(c, s + 71, [[10.4, -2.4, 1], [13.6, -3.8, 1], [17.6, -2.2, 1], [14.2, -0.6, 1]]);
    estella(c, s + 76, [[-21.6, 0.2, 1], [-19.4, -1.2, 1], [-16.6, 0.4, 1], [-19.2, 1.6, 1]]);
    ma(-10.9, -7.6);
  }
  // Peus
  shape(c, oval(-4.4, -0.1, 3.1, 1.6, s + 7, 0.05, 8), { fill: '#221d30', line: D, seed: s + 7, shade: 0.3, hatch: 0 });
  shape(c, oval(4.6, -0.1, 3.1, 1.6, s + 8, 0.05, 8), { fill: '#221d30', line: D, seed: s + 8, shade: 0.3, hatch: 0 });
  // Capa: una campana de plaques d'ametista, amb la vora de puntes
  form(
    c,
    [[-10.4, -1.2, 1], [-11.7, -6.4], [-10.8, -12], [-8, -16.4], [-2.4, -18.6], [3.6, -18], [8.2, -15], [10.6, -10], [11.2, -5], [10.2, -1.2, 1], [7.8, -2.5, 1], [5.2, 0, 1], [2.6, -2.5, 1], [0, 0.2, 1], [-2.6, -2.5, 1], [-5.2, 0, 1], [-7.8, -2.5, 1]],
    { fill: PLACA[0], line: L * 1.25, seed: s + 9, shade: 0.2, light: 0.05 },
    () => {
      // Files d'escuts, cadascuna damunt de la de sota
      for (let r = 0; r < 4; r++) {
        for (let i = -3; i <= 3; i++) placa(c, s + 40 + r * 8 + i, i * 5.2 + (r % 2 ? 2.6 : 0), -6.5 - r * 4.3, 2.6, 6.6, PLACA[(i + r * 2 + 9) % 3]);
      }
      for (const [x, y] of [[-6.9, -9.3], [-1.7, -5], [-9.4, -4.9], [-4.3, -13.6]]) lit(c, [[x, y], [x + 1.2, y - 0.8]], '#ffffff', 0.3, 0.7); // quatre espurnes de cristall
      dark(c, [[4.8, -20], [13, -20], [13, 2], [3.8, 2], [6.2, -9]], 0.28);
      dark(c, [[-13, -20], [13, -20], [13, -14.8], [0, -13], [-13, -14.8]], 0.3);
      if (two) glow(c, 1.4, -9.4, 9, PAL.magenta, 0.4);
      lit(c, [[-8, -16.2], [-10.8, -12], [-11.7, -6.4], [-10.5, -1.6]], PAL.amethyst, 2, 0.6);
    },
  );
  hatch(c, 6.6, -6.4, 4, 2.6, s + 60, 0.9, 0.45);
  if (two) {
    // La capa s'ha obert pel pit: esquerdes enceses i, al mig, el nucli
    const k = mode === 4 ? 1.4 : 1;
    for (const [pts, seed] of [[[[1.4, -5.6], [0.6, -3.6], [1.8, -1.8]], 61], [[[-1.4, -9.6], [-4, -8.4], [-5, -6.2]], 62], [[[3.6, -11.6], [5.4, -13.2]], 63]]) {
      stroke(c, pts, { w: 1.1, seed: s + seed, taper: false });
      stroke(c, pts, { w: 0.42, seed: s + seed, color: PAL.magenta, taper: false });
    }
    glow(c, 1.4, -9.4, mode === 4 ? 12 : 7, PAL.magenta, mode === 4 ? 0.6 : 0.4);
    shape(c, [[1.4, -9.4 - 3.6 * k, 1], [1.4 + 2.8 * k, -9.4, 1], [1.4, -9.4 + 3.6 * k, 1], [1.4 - 2.8 * k, -9.4, 1]], { fill: '#1b1424', line: D * 1.3, seed: s + 64, shade: 0, light: 0, hatch: 0 });
    ember(c, 1.4, -9.4, 1.3 * k * (1 + ((s % 3) - 1) * 0.08), PAL.magenta, { hot: PAL.magentaHot, slit: 1.2, halo: mode === 4 ? 5 : 4 }); // batega
  }
  // Coll de plaques clares
  form(c, [[-8.6, -18.6], [-9.2, -14.6, 1], [-6.2, -16, 1], [-4.2, -12.9, 1], [-1.4, -15.2, 1], [1.4, -12.4, 1], [4, -15, 1], [6.4, -13, 1], [7.8, -15.8, 1], [8.6, -18.6]], { fill: '#7c64b8', line: D * 1.3, seed: s + 10, shade: 0.15, light: 0 }, () => {
    dark(c, [[2.6, -20], [10, -20], [10, -11], [2, -11]], 0.28);
    lit(c, [[-8.6, -18], [-9, -14.9], [-6.2, -16.1], [-4.2, -13.2]], PAL.amethystHot, 0.7, 0.6);
  });
  // Corona d'agulles
  agulla(c, s + 21, -7.2, -27.2, -1.2, 5, 1.5);
  agulla(c, s + 22, -5, -29.8, -0.7, 6.4, 1.7);
  agulla(c, s + 23, -1.6, -31.2, -0.18, 7.4, 1.9);
  agulla(c, s + 24, 2.2, -31, 0.3, 5.8, 1.6);
  agulla(c, s + 25, 5.2, -29.4, 0.78, 4, 1.3);
  if (two) for (const [x, y] of [[-9.6, -33], [-2.9, -38], [3.9, -36.2]]) glow(c, x, y, 2.8, PAL.amethyst, 0.6); // les puntes de la corona, enceses
  // Cap: una geoda. Per fora, la crosta de roca…
  form(c, [[-8.6, -21.4], [-9.3, -25.4], [-7.9, -29.3], [-4.5, -31.7], [-0.2, -32.4], [4, -31.6], [7, -29], [8.3, -25.2], [7.8, -21.2], [5.4, -18], [1, -16.7], [-3.8, -17.2], [-7, -19]], { fill: GEODA2, line: L * 1.25, seed: s + 30, shade: 0.2, light: 0.08 }, () => {
    dark(c, [[4.6, -34], [10, -34], [10, -15], [3.6, -15], [5.8, -24]], 0.22);
    dark(c, [[-10, -19.6], [0, -18.4], [10, -19.6], [10, -15], [-10, -15]], 0.22);
    lit(c, [[-4.2, -31.6], [-7.6, -29], [-9, -25.2], [-8.3, -21.2]], PAL.amethyst, 1.9, 0.62);
  });
  stroke(c, [[-6.9, -28], [-5.7, -26], [-6.5, -24.2]], { w: 0.36, seed: s + 31, alpha: 0.55 });
  stroke(c, [[-5.6, -20.6], [-4.4, -19.4]], { w: 0.34, seed: s + 32, alpha: 0.5 });
  stroke(c, [[-2.6, -31], [-1.8, -30.2]], { w: 0.3, seed: s + 36, alpha: 0.45 });
  // …i, per dins, oberta de biaix: la banda d'àgata, la corona de cristalls i, al fons del buit, la cara
  const F = [1.7, -24.3];
  const boca = (k) => [[-4.2, -24.9], [-3.3, -27.9, 1], [-0.6, -29.6], [2.8, -29.9, 1], [5.8, -28.2], [7.4, -25, 1], [6.6, -21.4], [4.2, -19.2, 1], [0.6, -18.7], [-2.4, -20, 1], [-3.9, -22.2]].map(([x, y, q]) => [F[0] + (x - F[0]) * k, F[1] + (y - F[1]) * k, q]);
  form(c, boca(1), { fill: '#d3c7f2', line: D * 1.3, seed: s + 33, shade: 0.1, light: 0 }, () => {
    pla(c, curve(boca(0.9), true), '#9a86d6');
    pla(c, curve(boca(0.82), true), '#cfc2f0');
    dark(c, [[4.6, -31], [9, -31], [9, -18], [3.8, -18], [5.6, -24]], 0.22);
  });
  form(c, boca(0.74), { fill: '#16121f', line: 0.34, seed: s + 34, shade: 0, light: 0 }, () => {
    // Cristalls cap endins, de puntes clares: un serrell llarg i desigual a dalt, com unes celles, i quatre grans a baix
    const llarg = [0.86, 0.88, 0.9, 0.86, 0.9, 0.88, 0.86, 0.9, 0.84, 0.7, 0.56, 0.66, 0.5, 0.62, 0.52, 0.68, 0.8];
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * Math.PI * 2 + 0.1;
      const p = (k, r) => [F[0] + Math.cos(a + k) * 4.6 * r, F[1] + Math.sin(a + k) * 4.5 * r];
      pla(c, [p(-0.2, 1.05), p(0, llarg[i]), p(0, 1.05)], AMET2);
      pla(c, [p(0, 1.05), p(0, llarg[i]), p(0.2, 1.05)], AMET);
      if (llarg[i] < 0.75) pla(c, [p(-0.06, llarg[i] + 0.14), p(0, llarg[i]), p(0.06, llarg[i] + 0.14)], PAL.amethystHot);
    }
  });
  const ex = [-0.3, 3.6];
  if (low) {
    // Estabornida: dos ulls rodons, buits
    ex.forEach((x, i) => {
      const r = i ? 0.95 : 1.15;
      glow(c, x, -24, 3, PAL.amethyst, 0.45);
      c.strokeStyle = PAL.amethyst;
      c.lineWidth = 0.42;
      c.beginPath();
      c.arc(x, -24, r, 0, Math.PI * 2);
      c.stroke();
      ember(c, x + 0.2, -23.8, 0.3, PAL.amethystHot, { hot: '#ffffff', halo: 2 });
    });
  } else {
    // Mirada de senyora: dues ametlles amb la pestanya enlaire; a la segona fase, més grosses i estretes
    const r = two ? 1.35 : 0.95;
    ex.forEach((x, i) => {
      const k = i ? 1 : -1;
      ember(c, x, -24, r, PAL.amethyst, { hot: PAL.amethystHot, tilt: -k * (two ? 0.5 : 0.22), slit: two ? 0.44 : 0.62, halo: two ? 5 : 3.6 });
      lit(c, [[x + k * r * 0.7, -24.2 - r * 0.2], [x + k * (r + 0.25), -24.5 - r * 0.3], [x + k * (r + 0.6), -25.2 - r * 0.4]], PAL.amethyst, 0.3, 0.9);
    });
  }
  if (mode === 0) {
    // Mirall alçat, al davant, i la mà que l'aguanta
    mirallGran(c, s + 100, 13.8, -12.2, 7.6, 11.6);
    shape(c, [[1.8, -15.4], [6.6, -14.6, 1], [6.8, -11, 1], [2.4, -10.6]], { fill: PLACA[1], line: D * 1.1, seed: s + 12, shade: 0.3, hatch: 0 });
    ma(7, -12.7);
  } else if (mode === 1) {
    // Mirall abaixat, de cantell: el cos queda obert
    mirallGran(c, s + 100, 12, -5.2, 4.2, 10.8, 1.22);
    shape(c, [[4.6, -13.4], [8.2, -12, 1], [7.6, -7.6, 1], [4.2, -8.6]], { fill: PLACA[1], line: D * 1.1, seed: s + 12, shade: 0.3, hatch: 0 });
    ma(6.6, -7.2);
  } else if (mode < 4) {
    // Tres estelles que suren davant seu; per les juntes hi passa la claror
    glow(c, 13.4, -14.4, 11.5, PAL.amethyst, 0.5);
    ma(6, -14.6);
    pla(c, curve(oval(13.6, -14.2, 6.6, 10.6, s + 107, 0, 12), true), withAlpha(PAL.amethyst, 0.5));
    glow(c, 13.2, -14.4, 5, PAL.amethystHot, 0.7);
    const B = [5, -29, 24, -0.4];
    const mou = (P, dx, dy, a) => turn(P, 14, -14, a).map(([x, y, k]) => [x + dx, y + dy, k]);
    estella(c, s + 101, mou([[6, -15.1, 1], [6.5, -18.2], [7.9, -22], [10, -24.7], [14, -26.4], [18, -24.7, 1], [16.2, -20.8, 1], [14.4, -18.2, 1], [13, -14.4, 1], [9.6, -13.7, 1]], -1, -1.9, -0.05), mou([[18, -24.7, 1], [16.2, -20.8, 1], [14.4, -18.2, 1], [13, -14.4, 1], [9.6, -13.7, 1], [6, -15.1]], -1, -1.9, -0.05), B);
    estella(c, s + 102, mou([[18, -24.7, 1], [20.1, -22], [21.5, -18.2], [22, -14], [21.5, -9.8], [20.1, -6], [19.1, -4.5, 1], [17.4, -7.8, 1], [14.8, -10, 1], [13, -14.4, 1], [14.4, -18.2, 1], [16.2, -20.8, 1]], 2, 0.2, 0.05), mou([[19.1, -4.5, 1], [17.4, -7.8, 1], [14.8, -10, 1], [13, -14.4, 1], [14.4, -18.2, 1], [16.2, -20.8, 1], [18, -24.7]], 2, 0.2, 0.05), B);
    estella(c, s + 103, mou([[19.1, -4.5, 1], [18, -3.3], [14, -1.6], [10, -3.3], [7.9, -6], [6.5, -9.8], [6, -15.1, 1], [9.6, -13.7, 1], [13, -14.4, 1], [14.8, -10, 1], [17.4, -7.8, 1]], -0.7, 1.4, -0.03), mou([[6, -15.1, 1], [9.6, -13.7, 1], [13, -14.4, 1], [14.8, -10, 1], [17.4, -7.8, 1], [19.1, -4.5]], -0.7, 1.4, -0.03), B);
    lit(c, [[9.2, -24.6], [15.4, -27]], '#ffffff', 0.5, 0.95);
    lit(c, [[18.6, -15.6], [22.6, -17.2]], '#ffffff', 0.5, 0.95);
    lit(c, [[8.6, -9.6], [12.6, -11]], '#ffffff', 0.36, 0.8);
    // Esquirles soltes
    for (const [x, y, a] of [[23.4, -25, 0.5], [24.2, -4.6, 1.2]]) pla(c, turn([[x - 0.8, y + 1.3], [x + 0.2, y - 1.7], [x + 0.9, y + 1.1]], x, y, a), PAL.glass);
    if (mode === 3) {
      // Una esquerda de llum travessa l'estella del davant: un cop més i es trenca
      const crack = [[21.4, -22.4], [19.2, -18.6], [21, -15.4], [18, -12.2], [19.6, -8.8], [18.2, -6.4]];
      glow(c, 19.2, -14, 6.8, PAL.amethyst, 0.6);
      stroke(c, crack, { w: 2.4, seed: s + 104, taper: false });
      stroke(c, crack, { w: 1.1, seed: s + 104, color: PAL.amethyst, taper: false });
      stroke(c, crack, { w: 0.45, seed: s + 104, color: PAL.amethystHot, taper: false });
      stroke(c, [[21, -15.4], [22.6, -13.6]], { w: 0.6, seed: s + 105 });
      stroke(c, [[18, -12.2], [16.2, -13]], { w: 0.6, seed: s + 106 });
    }
  } else {
    // Les estelles, ajagudes a terra al seu voltant (una, encara dreta, contra la capa), i les mans caigudes
    ma(10.6, -8);
    estella(c, s + 72, [[-13.4, 2.4, 1], [-9.6, 0.4, 1], [-5.6, 2, 1], [-9, 3.8, 1]]);
    estella(c, s + 74, [[-3.4, 2.8, 1], [0.8, 1.2, 1], [4.6, 3, 1], [0.2, 4.3, 1]]);
    const dreta = (P) => turn(P, 9.6, 2.4, 0.3);
    estella(c, s + 73, dreta([[6.8, 2.4, 1], [6.6, -2.6], [7.8, -6], [10.2, -8.4, 1], [10.6, -5.4, 1], [12.6, -3.2, 1], [11.6, 0, 1], [12.4, 2.6, 1]]), dreta([[10.2, -8.4, 1], [10.6, -5.4, 1], [12.6, -3.2, 1], [11.6, 0, 1], [12.4, 2.6]]));
    estella(c, s + 75, [[15.4, 2, 1], [19.6, 0, 1], [24, 1.6, 1], [19.8, 3.4, 1]]);
  }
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
  // Còdol al peu, i la roca amb tres cares: la de dalt clara, la de davant i la de l'ombra
  form(c, [[5.4, 2.6], [5, -0.6], [7.4, -2], [9.6, -0.4], [9.4, 2.4]], { fill: '#454550', line: D, seed: s + 7, shade: 0.3 });
  form(
    c,
    [[-7.8, 2, 1], [-8.9, -4.6, 1], [-5.6, -10.6, 1], [0.8, -12.4, 1], [6.8, -9, 1], [8.2, -2, 1], [5.4, 2.4, 1], [-3, 2.9, 1]],
    { fill: PAL.slate, line: L * 1.1, seed: s + 1, shade: 0.22 },
    () => {
      form(c, [[-6.8, -5.4, 1], [-5, -10, 1], [0.8, -11.8, 1], [6.2, -8.8, 1], [2, -5.6, 1], [-3, -4.6, 1]], { fill: PAL.stone, line: D, seed: s + 2, shade: 0.1, light: 0.12 });
      dark(c, [[-10, -5.4, 1], [-3, -4.6, 1], [-2, 3.4, 1], [-10, 3.4, 1]], 0.34);
      dark(c, [[-10, -0.2, 1], [9, 0.6, 1], [9, 4, 1], [-10, 4, 1]], 0.26);
    },
  );
  lit(c, [[-4.4, -9.8], [0.6, -11.3], [5.2, -8.9]], '#dfe6f2', 0.7, 0.55);
  stroke(c, [[2, -5.6], [3, -2], [2.2, 1.6]], { w: 0.5, seed: s + 3, alpha: 0.8 });
  stroke(c, [[-3, -4.6], [-2.2, -2.2]], { w: 0.4, seed: s + 4, alpha: 0.7 });
  stroke(c, [[-1.6, -9.4], [-0.2, -8.2], [-0.6, -6.8]], { w: 0.36, seed: s + 5, alpha: 0.55 });
}

// Columna de pedra: sòcol, fust amb estries i un capitell escantonat
function columna(c, s) {
  shape(c, [[-7.2, 2.2, 1], [-7.7, -1.2, 1], [-6, -2.6, 1], [6, -2.6, 1], [7.7, -1.2, 1], [7.2, 2.2, 1]], { fill: PAL.slate, line: L, seed: s + 1, shade: 0.5, brush: 4 });
  form(c, [[-5.2, -2.4, 1], [-4.8, -19.8, 1], [4.8, -19.8, 1], [5.2, -2.4, 1]], { fill: PAL.stone, line: L, seed: s + 2, shade: 0.25, light: 0.16 }, () => {
    dark(c, [[1.4, -20.4, 1], [6, -20.4, 1], [6, -1.8, 1], [2, -1.8, 1]], 0.3);
    dark(c, [[-6, -20.4, 1], [6, -20.4, 1], [6, -17.4, 1], [-6, -18, 1]], 0.22);
  });
  for (const x of [-2.5, -0.2]) stroke(c, [[x, -16.6], [x + 0.25, -4.2]], { w: 0.34, seed: s + 5 + x, alpha: 0.5 });
  lit(c, [[-4.3, -17.4], [-4.6, -3.6]], '#d5dbe8', 0.7, 0.4);
  // Capitell: li falta un cantó
  form(c, [[-7.3, -19.6, 1], [-7.8, -23.6, 1], [2.6, -24.2, 1], [4.4, -22.6, 1], [7.4, -21.8, 1], [6.9, -19.6, 1]], { fill: PAL.stone, line: L, seed: s + 3, shade: 0.2, light: 0.2 }, () => {
    dark(c, [[2.2, -25, 1], [8, -25, 1], [8, -19, 1], [3, -19, 1]], 0.26);
  });
  lit(c, [[-7, -23.1], [1.8, -23.6]], '#d5dbe8', 0.7, 0.45);
  stroke(c, [[1.2, -12.6], [2.6, -9.8], [1.8, -7.4]], { w: 0.4, seed: s + 9, alpha: 0.7 });
}

// Mur de carreus. La peça fa de rectangle a terra; a sobre es veu la cara de dalt i, a baix, la del davant.
function carreus(c, s, x0, y0, x1, y1, front) {
  const top = y0 - front;
  // Cara del davant
  form(c, [[x0, y1, 1], [x0, y1 - front, 1], [x1, y1 - front, 1], [x1, y1, 1]], { fill: '#4c4a53', line: L, seed: s + 1, shade: 0.35 });
  // Cara de dalt
  form(c, [[x0, y1 - front, 1], [x0, top, 1], [x1, top, 1], [x1, y1 - front, 1]], { fill: PAL.stone, line: L, seed: s + 2, shade: 0.16, light: 0.14 }, () => {
    dark(c, [[x1 - 2.2, top - 1, 1], [x1 + 1, top - 1, 1], [x1 + 1, y1, 1], [x1 - 1.4, y1, 1]], 0.2);
  });
  lit(c, [[x0 + 0.9, top + 1], [x1 - 1.2, top + 1]], '#d5dbe8', 0.6, 0.35);
}
function mur(c, s) {
  carreus(c, s, -26, -8.5, 26, 2.5, 8);
  // Junts: dues filades a trencajunt al davant i els carreus de dalt
  stroke(c, [[-25.4, -1.6], [25.4, -1.4]], { w: 0.34, seed: s + 3, alpha: 0.55, taper: false });
  for (const x of [-16.5, -3.5, 9.5, 20.5]) stroke(c, [[x, -5.2], [x + 0.2, -1.8]], { w: 0.34, seed: s + x, alpha: 0.5, taper: false });
  for (const x of [-21.5, -9.5, 3, 15.5]) stroke(c, [[x, -1.2], [x - 0.2, 2.1]], { w: 0.34, seed: s + x + 40, alpha: 0.5, taper: false });
  for (const x of [-13.2, 0.4, 13.6]) stroke(c, [[x, -15.8], [x + 0.4, -6]], { w: 0.34, seed: s + x + 80, alpha: 0.42, taper: false });
  stroke(c, [[-20, -12.4], [-17.4, -10.6], [-18.2, -8.4]], { w: 0.36, seed: s + 7, alpha: 0.6 });
}
function murDret(c, s) {
  carreus(c, s, -5.5, -25, 5.5, 19, 8);
  for (const y of [-22.4, -11.2, 0]) stroke(c, [[-5, y], [5, y + 0.3]], { w: 0.34, seed: s + y + 30, alpha: 0.42, taper: false });
  stroke(c, [[-5, 15], [5, 15.1]], { w: 0.34, seed: s + 4, alpha: 0.55, taper: false });
  stroke(c, [[0.2, 11.4], [0.3, 14.6]], { w: 0.34, seed: s + 5, alpha: 0.5, taper: false });
  stroke(c, [[-2.6, -17.6], [-0.8, -15.4], [-1.6, -13]], { w: 0.36, seed: s + 7, alpha: 0.6 });
}

function cristall(c, s) {
  glow(c, 0, -6, 15, PAL.ember, 0.5);
  // Peu de pedra cremada
  form(c, [[-6.8, 1.6, 1], [-6, -0.8, 1], [-1.6, -1.8, 1], [3, -1.4, 1], [6.8, -0.4, 1], [6.2, 1.8, 1]], { fill: '#3a2c2f', line: L * 0.9, seed: s + 7, shade: 0.4 });
  // Cada punta té la cara clara a la dreta i la fosca a l'esquerra
  const shard = (x, h, w, lean, k) => {
    const tip = [x + lean * 1.4, -h, 1];
    form(c, [[x - w, 0.4, 1], [x - w * 0.75 + lean, -h * 0.7, 1], tip, [x + w * 0.85 + lean, -h * 0.6, 1], [x + w, 0.4, 1]], { fill: k ? '#ff9450' : '#f0562a', line: L * 0.9, seed: s + x * 3, shade: 0 }, () => {
      dark(c, [[x - w * 2, 1, 1], [x - w * 2, -h - 1, 1], tip, [x + lean * 0.6 - w * 0.1, 1, 1]], 0.2);
      lit(c, [[x + lean * 1.2 + w * 0.2, -h * 0.86], [x + w * 0.42 + lean * 0.6, -h * 0.3]], PAL.emberHot, 0.7, 0.75);
    });
  };
  shard(-4, 9, 2.4, -1.5, 0);
  shard(4.1, 7.8, 2.2, 1.4, 0);
  shard(0.1, 13.4, 3.1, 0.3, 1);
  ember(c, 0.4, -4.4, 0.9, PAL.emberHot, { hot: '#fff3d8', slit: 1.7, halo: 2.6 });
}

function gerra(c, s) {
  form(
    c,
    [[-3.6, 1], [-5.8, -3.4], [-5, -8], [-2.5, -10.4], [-2.4, -11.6, 1], [2.4, -11.6, 1], [2.5, -10.4], [5, -8], [5.8, -3.4], [3.6, 1]],
    { fill: PAL.rust, line: L, seed: s + 1, shade: 0.24 },
    () => {
      dark(c, [[-7, -12, 1], [-2.6, -12, 1], [-3.2, -6], [-1.6, 2, 1], [-7, 2, 1]], 0.3);
      dark(c, [[-7, -1.6, 1], [7, -0.8, 1], [7, 2, 1], [-7, 2, 1]], 0.24);
      // Sanefa pintada
      stroke(c, [[-6, -6.6], [0, -5.6], [6, -6.6]], { w: 1.5, seed: s + 2, color: '#d9b48c', alpha: 0.7, taper: false });
      stroke(c, [[-5.8, -5.4], [-3.4, -4], [-1.4, -4.8], [0.8, -3.7], [3, -4.7], [5.8, -4.2]], { w: 0.5, seed: s + 8, color: '#3b1f1a', alpha: 0.7 });
    },
  );
  lit(c, [[3.1, -8.6], [4.5, -5.2], [4, -2.2]], '#ffd9b4', 0.8, 0.5);
  form(c, [[-3.4, -11.2, 1], [-3.5, -13, 1], [3.5, -13, 1], [3.4, -11.2, 1]], { fill: '#a8664d', line: L * 0.9, seed: s + 3, shade: 0.2, light: 0.2 });
  stroke(c, [[-1.4, -3.2], [-0.2, -1.8], [-0.8, -0.2]], { w: 0.36, seed: s + 4, alpha: 0.6 });
}

// ---------- Sales especials ----------

function cofre(c, s) {
  form(c, [[-7.8, 1.2, 1], [-8.2, -6.4, 1], [8.2, -6.4, 1], [7.8, 1.2, 1]], { fill: '#62483a', line: L, seed: s + 1, shade: 0.26 }, () => {
    dark(c, [[-9, -7, 1], [9, -7, 1], [9, -4.6, 1], [-9, -4.6, 1]], 0.34);
    dark(c, [[-9, -7, 1], [-3.4, -7, 1], [-4, 2, 1], [-9, 2, 1]], 0.2);
    stroke(c, [[-8, -2.2], [8, -2]], { w: 0.4, seed: s + 9, alpha: 0.5, taper: false });
  });
  form(c, [[-8.8, -6.2, 1], [-8.6, -10.4], [-4.8, -13.4], [4.8, -13.4], [8.6, -10.4], [8.8, -6.2, 1]], { fill: '#7d5f48', line: L, seed: s + 2, shade: 0.2, light: 0.1 }, () => {
    dark(c, [[-10, -14, 1], [-5.6, -14, 1], [-4.6, -6, 1], [-10, -6, 1]], 0.26);
    stroke(c, [[-8.6, -9.4], [8.6, -9.2]], { w: 0.4, seed: s + 10, alpha: 0.45, taper: false });
  });
  // Ferros amb el cantell clar i els claus
  for (const x of [-5, 5]) {
    stroke(c, [[x * 0.96, -13], [x, -6.3], [x * 0.98, 0.8]], { w: 2.1, seed: s + 3 + x, color: '#2b2c35', taper: false });
    lit(c, [[x * 0.96 + 0.6, -12.2], [x + 0.6, -7]], '#aab4c8', 0.45, 0.6);
    for (const y of [-10, -3.6, -0.6]) lit(c, [[x - 0.2, y], [x + 0.2, y]], '#c9d2e4', 0.7, 0.6);
  }
  stroke(c, [[-8.6, -6.3], [8.6, -6.3]], { w: 0.9, seed: s + 5, taper: false });
  lit(c, [[-3.4, -12.6], [3.4, -12.6]], '#ffdfb8', 0.7, 0.45);
  form(c, [[-2.4, -8.6, 1], [2.4, -8.6, 1], [2.4, -4.4], [0, -2.8], [-2.4, -4.4]], { fill: PAL.gold, line: D * 1.1, seed: s + 6, shade: 0.24, light: 0.3 }, () => {
    dark(c, [[-0.7, -7, 1], [0.7, -7, 1], [0.4, -4.4, 1], [-0.4, -4.4, 1]], 0.85);
  });
}

function cofreObert(c, s) {
  glow(c, 0, -9, 17, PAL.gold, 0.5);
  form(c, [[-8.4, -6.2, 1], [-8, -14.4], [-3.8, -17.6], [3.8, -17.6], [8, -14.4], [8.4, -6.2, 1]], { fill: '#573a29', line: L, seed: s + 1, shade: 0.2 }, () => {
    form(c, [[-6.6, -6, 1], [-6.2, -13.4], [-2.8, -15.8], [2.8, -15.8], [6.2, -13.4], [6.6, -6, 1]], { fill: '#2c1a14', line: D, seed: s + 11, shade: 0.2 });
  });
  form(c, [[-7, -5.8, 1], [-6, -8.8], [-3, -10], [-0.4, -11.2], [2.6, -10], [5.6, -9.2], [7, -5.8, 1]], { fill: PAL.gold, line: D, seed: s + 2, shade: 0.24, light: 0.3 }, () => {
    for (const [x, y] of [[-3.6, -7.8], [0.2, -9], [3.6, -7.6]]) stroke(c, oval(x, y, 1.3, 0.9, s + x, 0.05, 8), { w: 0.35, seed: s + x, alpha: 0.6 });
  });
  ember(c, 1.8, -9.4, 0.7, PAL.gold, { hot: '#fff6d8', slit: 1.8, halo: 2.4 });
  form(c, [[-7.8, 1.2, 1], [-8.2, -6.4, 1], [8.2, -6.4, 1], [7.8, 1.2, 1]], { fill: '#6b4f3f', line: L, seed: s + 3, shade: 0.24 }, () => {
    dark(c, [[-9, -7, 1], [-3.4, -7, 1], [-4, 2, 1], [-9, 2, 1]], 0.22);
    stroke(c, [[-8, -2.2], [8, -2]], { w: 0.4, seed: s + 9, alpha: 0.5, taper: false });
  });
  lit(c, [[-7.4, -5.8], [7.4, -5.8]], '#ffe2a0', 0.7, 0.6);
  for (const x of [-5, 5]) {
    stroke(c, [[x, -6.2], [x * 0.98, 0.8]], { w: 2.1, seed: s + 4 + x, color: '#2b2c35', taper: false });
    for (const y of [-3.6, -0.6]) lit(c, [[x - 0.2, y], [x + 0.2, y]], '#c9d2e4', 0.7, 0.6);
  }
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

// Altar: una llosa sobre dos graons amb una flama vermella que demana vida. Un cop fet servir, queda apagat i esquerdat.
function altar(c, s, lit2) {
  if (lit2) glow(c, 0, -17, 20, '#ff5a6e', 0.4);
  // Graons
  shape(c, [[-10.4, 2, 1], [-10.8, -1.6, 1], [10.8, -1.6, 1], [10.4, 2, 1]], { fill: PAL.slate, line: L, seed: s + 1, shade: 0.5, brush: 4 });
  form(c, [[-8.2, -1.4, 1], [-8.5, -4.6, 1], [8.5, -4.6, 1], [8.2, -1.4, 1]], { fill: '#4c4a53', line: L, seed: s + 2, shade: 0.3 });
  // Peu i llosa
  form(c, [[-4.6, -4.4, 1], [-3.6, -11.2, 1], [3.6, -11.2, 1], [4.6, -4.4, 1]], { fill: PAL.stone, line: L, seed: s + 3, shade: 0.25, light: 0.12 }, () => {
    dark(c, [[1, -12, 1], [5.4, -12, 1], [5.4, -4, 1], [1.6, -4, 1]], 0.3);
  });
  form(c, [[-9, -10.8, 1], [-9.4, -14.2, 1], [9.4, -14.2, 1], [9, -10.8, 1]], { fill: PAL.stone, line: L, seed: s + 4, shade: 0.2, light: 0.2 }, () => {
    dark(c, [[3.4, -15, 1], [10, -15, 1], [10, -10, 1], [4.2, -10, 1]], 0.26);
  });
  lit(c, [[-8.6, -13.6], [3, -13.7]], lit2 ? '#ffc2c8' : '#d5dbe8', 0.7, lit2 ? 0.6 : 0.4);
  // Senyal gravat al peu: una gota
  shape(c, [[0, -9.8, 1], [1.5, -7.4], [0, -5.9], [-1.5, -7.4]], { fill: lit2 ? '#ff5a6e' : PAL.pit, line: D, seed: s + 5, shade: 0, light: 0, brush: 0 });
  if (lit2) {
    // Flama que no crema: una gota de llum vermella sobre la llosa
    shape(c, [[0, -24.4, 1], [3.5, -18.6], [2.4, -15.6], [0, -14.8], [-2.4, -15.6], [-3.5, -18.6]], { fill: '#ff5a6e', line: L, seed: s + 6, shade: 0.25, light: 0.5, brush: 0 });
    ember(c, 0, -17.6, 1.1, '#ff8a94', { hot: '#fff0f0', slit: 2.2, halo: 3 });
    stroke(c, [[-5.4, -20.6], [-4.6, -22.4]], { w: 0.4, seed: s + 7, color: '#ff8a94', alpha: 0.8 });
    stroke(c, [[5.2, -22.2], [4.6, -24]], { w: 0.4, seed: s + 8, color: '#ff8a94', alpha: 0.8 });
  } else {
    stroke(c, [[-6.4, -14], [-3.8, -12.2], [-4.6, -10.6]], { w: 0.42, seed: s + 9, alpha: 0.75 });
    stroke(c, [[-2.4, -15], [0, -14.4], [2.4, -15]], { w: 0.5, seed: s + 10, color: PAL.pit, alpha: 0.9 });
  }
}

// Paret esquerdada (un secret): un forat de la paret tapat amb pedres. Per les escletxes s'hi veu claror d'or.
function esquerda(c, s, worn) {
  glow(c, 0, -7, worn ? 16 : 11, PAL.gold, worn ? 0.45 : 0.2);
  // Claror del que hi ha darrere: només es veu entre pedra i pedra
  shape(c, [[-6.2, 0.6, 1], [-6.4, -6, 1], [-3.6, -11.6], [0, -13.4], [3.6, -11.6], [6.4, -6, 1], [6.2, 0.6, 1]], { fill: worn ? '#ffe7a0' : '#e0aa48', line: 0, seed: s + 1, shade: 0, light: 0, brush: 0 });
  const stones = [
    [[-7.6, 1.6, 1], [-7.9, -3.4], [-6.4, -4.9], [-2.7, -4.6, 1], [-2.5, 1.7, 1]],
    [[-1.7, 1.7, 1], [-1.9, -4.4, 1], [2.3, -4.7, 1], [2.5, 1.6, 1]],
    [[3.3, 1.6, 1], [3.1, -4.6, 1], [6.5, -4.9], [7.9, -3.3], [7.6, 1.6, 1]],
    [[-6.9, -5.6, 1], [-6.3, -9.6], [-4.2, -10.9], [-0.5, -10.4, 1], [-0.4, -5.4, 1]],
    [[0.5, -5.5, 1], [0.4, -10.5, 1], [4.3, -10.8], [6.4, -9.4], [6.9, -5.7, 1]],
    [[-3.9, -11.7, 1], [-2.6, -13.9], [0, -14.9], [2.7, -13.8], [3.9, -11.6, 1]],
  ];
  const tones = [PAL.stone, '#4c4a53', '#5a5862', '#5a5862', PAL.stone, '#4c4a53'];
  stones.forEach((P, i) => {
    // Amb el primer cop, una pedra ja ha caigut i es veu el forat
    if (worn && i === 3) return;
    const x1 = Math.max(...P.map((p) => p[0]));
    form(c, P, { fill: tones[i], line: L * 0.9, seed: s + 3 + i, shade: 0.22, light: 0.1 }, () => {
      dark(c, [[x1 - 1.5, -16, 1], [x1 + 1, -16, 1], [x1 + 1, 3, 1], [x1 - 0.9, 3, 1]], 0.26);
    });
  });
  lit(c, [[-6.9, -3.6], [-3.4, -3.9]], '#d5dbe8', 0.5, 0.35);
  lit(c, [[1.2, -9.6], [4, -9.9]], '#d5dbe8', 0.5, 0.35);
  // Esquerdes
  stroke(c, [[4.6, -3.4], [5.4, -1.6], [4.7, -0.2]], { w: 0.4, seed: s + 20, alpha: 0.8 });
  stroke(c, [[-0.6, -3.2], [0.4, -1.4]], { w: 0.4, seed: s + 21, alpha: 0.7 });
  if (worn) {
    stroke(c, [[2.2, -9.2], [3.2, -7.6], [2.4, -6.2]], { w: 0.42, seed: s + 22, alpha: 0.85 });
    stroke(c, [[-6, -2.6], [-4.6, -1.2], [-5.2, 0.4]], { w: 0.42, seed: s + 23, alpha: 0.85 });
    ember(c, -3.6, -8, 0.8, PAL.gold, { hot: '#fff6d8', slit: 1.5, halo: 3 });
    // Runa a terra
    shape(c, oval(-9.4, 2.4, 1.9, 1.2, s + 24, 0.1, 6), { fill: '#5a5862', line: D, seed: s + 24, shade: 0.3, brush: 0 });
    shape(c, oval(-5.8, 3.6, 1.2, 0.8, s + 25, 0.1, 6), { fill: PAL.stone, line: D, seed: s + 25, shade: 0.3, brush: 0 });
  }
}

// La cara a l'ombra d'un barret enorme, abric llarg i un farcell més gros que ell
function mercader(c, s) {
  // Farcell, amb la manta enrotllada i una olla penjant
  shape(c, oval(-5.6, -14, 8, 9.4, s + 1, 0.07, 11), { fill: '#6a4c38', line: L, seed: s + 1, shade: 0.5, light: 0.18, brush: 7 });
  shape(c, [[-12, -21.4], [-10.8, -24.6], [-1.6, -25.4], [0, -22.6], [-1.4, -20.2], [-10.6, -19.4]], { fill: '#4d5a5c', line: L * 0.85, seed: s + 2, shade: 0.45, light: 0.18, brush: 2 });
  stroke(c, [[-8.6, -24.4], [-8.4, -19.8]], { w: 0.7, seed: s + 3, taper: false });
  stroke(c, [[-3.4, -25], [-3.4, -20.2]], { w: 0.7, seed: s + 4, taper: false });
  stroke(c, [[-13, -14.6], [-6, -16.6], [1, -15]], { w: 0.8, seed: s + 5, alpha: 0.8 });
  shape(c, [[-12.4, -8.6], [-13.4, -5.2], [-11.4, -3], [-8.6, -3.2], [-7.4, -5.8], [-8.4, -8.6]], { fill: '#5d5a63', line: L * 0.8, seed: s + 6, shade: 0.45, light: 0.2, brush: 0 });
  // Peus
  shape(c, oval(-1.4, 0.4, 2.4, 1.3, s + 7, 0.05, 7), { fill: PAL.shade, line: D, seed: s + 7, shade: 0.3, brush: 0 });
  shape(c, oval(4.4, 0.4, 2.4, 1.3, s + 8, 0.05, 7), { fill: PAL.shade, line: D, seed: s + 8, shade: 0.3, brush: 0 });
  // Abric
  shape(c, [[-5, -0.6], [-5.6, -6], [-4, -12], [1.4, -13.6], [6.6, -12], [8.2, -6], [7.8, -0.4], [4.6, -1.2], [1.6, 0.2], [-1.8, -1]], { fill: '#4a4350', line: L, seed: s + 9, shade: 0.5, light: 0.15, brush: 6 });
  stroke(c, [[1.6, -11.6], [1.9, -6], [1.6, -0.8]], { w: 0.7, seed: s + 10, alpha: 0.85 });
  for (const y of [-8.8, -6, -3.2]) shape(c, oval(3, y, 0.5, 0.5, s + 11 + y, 0, 6), { fill: PAL.gold, line: 0.3, seed: s + 11, shade: 0.2, light: 0, brush: 0 });
  // Cap a l'ombra
  shape(c, oval(1.4, -15, 5.2, 4.3, s + 12, 0.05, 10), { fill: PAL.pit, line: L, seed: s + 12, shade: 0, light: 0, brush: 0 });
  ember(c, 0, -14.4, 1, PAL.gold, { hot: '#fff6d8', slit: 0.9, tilt: 0.12, halo: 4 });
  ember(c, 4, -14.4, 1, PAL.gold, { hot: '#fff6d8', slit: 0.9, tilt: -0.12, halo: 4 });
  // Bufanda
  shape(c, [[-3.8, -11.8], [1.4, -10.8], [6.6, -11.8], [6.4, -9.4], [1.6, -8.4], [-3.6, -9.6]], { fill: '#7a3138', line: L * 0.8, seed: s + 13, shade: 0.4, light: 0.15, brush: 1 });
  // Barret
  shape(c, [[-2.6, -18.6], [-1.6, -23.8], [1.6, -25.2], [5, -24], [5.6, -18.6]], { fill: '#37323d', line: L, seed: s + 14, shade: 0.4, light: 0.15, brush: 2 });
  shape(c, [[-9, -15.8], [-3.2, -19.6], [1.6, -20], [6.6, -19.4], [12, -15.4], [6, -16.4], [1.4, -16.8], [-4, -16.6]], { fill: '#37323d', line: L, seed: s + 15, shade: 0.35, light: 0.18, brush: 2 });
  stroke(c, [[-2.4, -20], [1.6, -20.8], [5.4, -20]], { w: 1.2, seed: s + 16, color: PAL.gold, taper: false });
  // La bossa de monedes a la mà
  shape(c, oval(6.8, -7, 1.6, 1.5, s + 17, 0.05, 7), { fill: PAL.shade, line: D, seed: s + 17, shade: 0.2, brush: 0 });
  shape(c, [[7, -6.4], [9.6, -5.4], [10.6, -2.8], [8.8, -0.8], [5.8, -0.8], [4.4, -2.8], [5.4, -5.4]], { fill: PAL.gold, line: L * 0.85, seed: s + 18, shade: 0.45, light: 0.3, brush: 1 });
  stroke(c, [[5.4, -5.2], [7.4, -4.6], [9.6, -5.2]], { w: 0.7, seed: s + 19, taper: false });
}

function porta(c, s) {
  // Arc de dovelles: cada pedra, la seva
  const arc = [[-14.2, 0.6, 1], [-14.2, -13], [-10.2, -20.2], [0, -23], [10.2, -20.2], [14.2, -13], [14.2, 0.6, 1]];
  form(c, arc, { fill: PAL.stone, line: L * 1.2, seed: s + 1, shade: 0.24, light: 0.12 }, () => {
    dark(c, [[-15, -13, 1], [-12.6, -13, 1], [-12.6, 1, 1], [-15, 1, 1]], 0.26);
    dark(c, [[9.6, -14, 1], [11, -14, 1], [11, 1, 1], [9.6, 1, 1]], 0.4);
    dark(c, [[-10.4, -12], [-7, -17.4], [0, -19.4], [7, -17.4], [10.4, -12], [8.6, -10], [0, -17], [-8.6, -10]], 0.36);
  });
  for (const [x0, y0, x1, y1] of [[-14, -4.4, -9.8, -4.6], [14, -4.4, 9.8, -4.6], [-14, -10.4, -9.6, -10.6], [14, -10.4, 9.6, -10.6], [-11.6, -17.8, -8, -14.6], [11.6, -17.8, 8, -14.6], [-5.4, -21.8, -3.8, -17.4], [5.4, -21.8, 3.8, -17.4]]) stroke(c, [[x0, y0], [x1, y1]], { w: 0.55, seed: s + x0 + y0, alpha: 0.85, taper: false });
  lit(c, [[-9.4, -19.8], [-5.8, -21.4]], '#dfe6f2', 0.6, 0.45);
  lit(c, [[5.8, -21.4], [9.6, -19.6], [12.9, -13.4]], '#dfe6f2', 0.6, 0.5);
  form(c, [[-9.6, 0.6, 1], [-9.6, -12], [-6.4, -16.6], [0, -18.2], [6.4, -16.6], [9.6, -12], [9.6, 0.6, 1]], { fill: '#07060a', line: L, seed: s + 2, shade: 0 });
  // Clau de l'arc
  form(c, [[-3.2, -17, 1], [-4, -24, 1], [4, -24, 1], [3.2, -17, 1]], { fill: '#a9a2a0', line: L, seed: s + 3, shade: 0.2, light: 0.16 }, () => dark(c, [[-5, -25, 1], [-1.4, -25, 1], [-1.2, -16, 1], [-5, -16, 1]], 0.26));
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

// ---------- La Torre del Rellotge ----------
// Fusta fosca, llautó i ivori. Tots porten la mateixa llum: la d'un llum d'oli darrere del vidre.
const T_LLAUTO = '#a87f42';
const T_LLAUTO2 = '#c79d58';
const T_CAIXA = '#5d4033';
const T_CAIXA2 = '#7a5643';
const T_IVORI = '#cfc5ae';
const T_OLI = '#ffc45a';
const T_OLI2 = '#fff1c4';

// Anell de llautó amb dents: rodes, i la vora de les esferes
function dents(c, x, y, r, n, tall, s, fill, a0 = 0, k = 1) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * Math.PI * 2;
    const w = (Math.PI / n) * 0.5;
    for (const [da, q] of [[-w * 1.5, r], [-w * 0.8, r + tall], [w * 0.8, r + tall], [w * 1.5, r]]) P.push([x + Math.cos(a + da) * q, y + Math.sin(a + da) * q * k, 1]);
  }
  return form(c, P, { fill, line: L, seed: s, shade: 0.34, light: 0.16 }, () => {
    dark(c, [[x - r * 1.6, y - r * 1.6], [x - r * 0.2, y - r * 1.6], [x - r * 0.5, y], [x, y + r * 1.6], [x - r * 1.6, y + r * 1.6]], 0.2);
  });
}
// Esfera de rellotge amb cara: els ulls encesos i les agulles que fan de celles
function esfera(c, x, y, r, s, o = {}) {
  const { eye = T_OLI, hot = T_OLI2, fill = T_IVORI, boig = false, k = 1 } = o;
  form(c, oval(x, y, r, r * k, s, 0.012, 18), { fill, line: D, seed: s, shade: 0.34, light: 0.1 }, () => {
    dark(c, [[x - r, y - r], [x - r * 0.25, y - r], [x - r * 0.5, y], [x - r * 0.1, y + r], [x - r, y + r]], 0.24);
    dark(c, [[x - r, y + r * 0.5], [x + r, y + r * 0.62], [x + r, y + r], [x - r, y + r]], 0.2);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const q = i % 3 ? 0.84 : 0.76;
    stroke(c, [[x + Math.cos(a) * r * q, y + Math.sin(a) * r * q * k], [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93 * k]], { w: i % 3 ? 0.3 : 0.55, seed: s + i, taper: false, alpha: 0.85 });
  }
  // Conques fosques i ulls
  const ex = r * 0.36;
  const ey = y + r * 0.08;
  const er = r * 0.2;
  for (const [i, dx] of [[0, -ex], [1, ex]]) {
    shape(c, oval(x + dx + r * 0.08, ey, er * 1.5, er * 1.3, s + 20 + i, 0.04, 10), { fill: '#1b1418', line: D * 0.8, seed: s + 20 + i, shade: 0, light: 0, hatch: 0 });
    ember(c, x + dx + r * 0.12, ey, er * 0.8, eye, { hot, slit: 0.72, tilt: i ? -0.3 : 0.3, halo: 3.6 });
  }
  // Agulles: celles enfadades que surten del mig
  const cx = x + r * 0.08;
  const cy = y - r * 0.1;
  stroke(c, [[cx, cy], [cx - r * 0.66, cy - r * (boig ? 0.62 : 0.42)]], { w: r * 0.11, seed: s + 30, taper: false });
  stroke(c, [[cx, cy], [cx + r * 0.6, cy - r * (boig ? 0.2 : 0.46)]], { w: r * 0.11, seed: s + 31, taper: false });
  shape(c, oval(cx, cy, r * 0.12, r * 0.12, s + 32, 0, 8), { fill: T_LLAUTO2, line: D * 0.8, seed: s + 32, shade: 0.2, hatch: 0 });
  // Boca: una ranura
  stroke(c, [[x - r * 0.22, y + r * 0.55], [x + r * 0.12, y + r * 0.47], [x + r * 0.44, y + r * 0.56]], { w: r * 0.07, seed: s + 33 });
}

// Soldat de corda: casaca, morrió alt i la clau de donar corda a l'esquena
function corda(c, s) {
  // Clau, darrere
  stroke(c, [[-4.6, -8.4], [-8.4, -9]], { w: 1.5, seed: s + 1, taper: false });
  stroke(c, [[-4.6, -8.4], [-8.4, -9]], { w: 0.7, seed: s + 1, color: T_LLAUTO2, taper: false });
  for (const [i, y] of [[0, -11.4], [1, -6.6]]) {
    shape(c, oval(-9.8, y, 2, 2.5, s + 2 + i, 0.03, 12), { fill: T_LLAUTO2, line: L * 0.9, seed: s + 2 + i, shade: 0.35, light: 0.15, hatch: 0 });
    shape(c, oval(-9.8, y, 0.8, 1.1, s + 4 + i, 0.03, 8), { fill: '#1a1519', line: D * 0.7, seed: s + 4 + i, shade: 0, light: 0, hatch: 0 });
  }
  // Botes
  for (const [i, x] of [[0, -2.6], [1, 2.4]]) shape(c, [[x - 1.7, -4, 1], [x + 1.4, -4, 1], [x + 1.7, -1.4], [x + 3, 0], [x + 2.4, 1, 1], [x - 1.8, 1, 1]], { fill: '#2b262c', line: D, seed: s + 6 + i, shade: 0.35, hatch: 0 });
  // Casaca
  form(c, [[-4.6, -2.4, 1], [-5.4, -7], [-4.4, -11.4], [0.2, -12.4], [4.4, -11.4], [5.4, -7], [4.8, -2.4, 1]], { fill: '#7c3238', line: L, seed: s + 8, shade: 0.34, light: 0.1 }, () => {
    dark(c, [[-6, -13], [-1.8, -13], [-2.8, -2], [-6, -2]], 0.28);
    dark(c, [[-6, -4.6], [6, -4.2], [6, -2], [-6, -2]], 0.24);
  });
  stroke(c, [[-3.8, -11], [3.8, -4.2]], { w: 1.2, seed: s + 9, color: T_IVORI, taper: false });
  stroke(c, [[4.2, -11], [-3, -4.2]], { w: 1.2, seed: s + 10, color: T_IVORI, taper: false });
  shape(c, oval(0.5, -7.6, 1.3, 1.3, s + 11, 0, 9), { fill: T_LLAUTO2, line: D, seed: s + 11, shade: 0.25, hatch: 0 });
  stroke(c, [[-5, -3.2], [0, -2.6], [5, -3.2]], { w: 1.1, seed: s + 12, taper: false });
  // Llança, dreta al davant
  stroke(c, [[8.8, 1], [8.6, -21]], { w: 1.7, seed: s + 13, taper: false });
  stroke(c, [[8.8, 1], [8.6, -21]], { w: 0.8, seed: s + 13, color: T_CAIXA2, taper: false });
  shape(c, [[8.6, -27.4, 1], [10.6, -22.6], [8.6, -20.6, 1], [6.6, -22.6]], { fill: '#a9a8b6', line: D, seed: s + 14, shade: 0.3, light: 0.2, hatch: 0 });
  // Braç i guant
  shape(c, [[3.4, -11], [6.2, -10.6], [8.4, -7.4], [7.4, -5.6], [4, -7.6]], { fill: '#8c3b40', line: D, seed: s + 15, shade: 0.3, hatch: 0 });
  shape(c, oval(8.4, -6.4, 1.7, 1.7, s + 16, 0.04, 9), { fill: T_IVORI, line: D, seed: s + 16, shade: 0.3, hatch: 0 });
  // Cap de fusta
  form(c, [[-5.4, -12.6], [-5.8, -16.6], [-3.8, -19], [3.6, -19], [5.8, -16.4], [5.2, -12.4], [2, -11], [-2.4, -11]], { fill: '#c9a883', line: L, seed: s + 17, shade: 0.3, light: 0.12 }, () => {
    dark(c, [[-7, -20], [-2.4, -20], [-3.4, -10], [-7, -10]], 0.28);
    dark(c, [[-7, -19.4], [7, -19.4], [7, -17.4], [-7, -17.6]], 0.36);
  });
  ember(c, -0.2, -15.4, 0.95, T_OLI, { hot: T_OLI2, slit: 0.66, tilt: 0.25, halo: 3.6 });
  ember(c, 3.8, -15.4, 0.95, T_OLI, { hot: T_OLI2, slit: 0.66, tilt: -0.25, halo: 3.6 });
  // Mandíbula de ninot
  stroke(c, [[-0.6, -13.2], [-0.4, -11.2]], { w: 0.4, seed: s + 18, taper: false });
  stroke(c, [[4.2, -13.2], [4, -11.4]], { w: 0.4, seed: s + 19, taper: false });
  stroke(c, [[-0.6, -13.2], [1.8, -12.9], [4.2, -13.2]], { w: 0.5, seed: s + 20, taper: false });
  // Morrió
  form(c, [[-5.6, -18, 1], [-5.8, -25.4], [-3, -27.4], [2.8, -27.4], [5.6, -25.2], [5.2, -18, 1]], { fill: '#2f2a38', line: L, seed: s + 21, shade: 0.34, light: 0.12 }, () => dark(c, [[-7, -28], [-2.2, -28], [-3, -17], [-7, -17]], 0.3));
  stroke(c, [[-6, -18.2], [0, -17.4], [6.6, -18]], { w: 1.7, seed: s + 22, taper: false });
  shape(c, [[1, -25.2, 1], [3.6, -23, 1], [1, -19.8, 1], [-1.2, -23, 1]], { fill: T_LLAUTO2, line: D, seed: s + 23, shade: 0.25, light: 0.2, hatch: 0 });
}

// Cucut: una caseta amb potes. `fora`: la porta oberta i l'ocell que surt amb la molla
function cucutDraw(c, s, fora) {
  // Potes d'ocell
  for (const [i, x] of [[0, -3], [1, 2.6]]) {
    stroke(c, [[x, -4.4], [x + 0.3, -0.2]], { w: 1.3, seed: s + i, taper: false });
    stroke(c, [[x, -4.4], [x + 0.3, -0.2]], { w: 0.55, seed: s + i, color: T_LLAUTO2, taper: false });
    for (const dx of [-1.6, 0.4, 2.2]) stroke(c, [[x + 0.3, -0.3], [x + 0.3 + dx, 0.9]], { w: 0.9, seed: s + i + dx });
  }
  // Caixa
  form(c, [[-6.6, -3.6, 1], [-7, -14.6, 1], [0.2, -19.4, 1], [7, -14.6, 1], [6.6, -3.6, 1]], { fill: T_CAIXA2, line: L, seed: s + 3, shade: 0.32, light: 0.12 }, () => {
    dark(c, [[-8, -20], [-2.8, -20], [-4, -3], [-8, -3]], 0.28);
    dark(c, [[-8, -5.4], [8, -5.2], [8, -3], [-8, -3]], 0.26);
    dark(c, [[-8, -15.2], [0.2, -20], [8, -15.2], [8, -12.6], [0.2, -17], [-8, -12.6]], 0.34);
  });
  if (fora) {
    // Interior encès
    shape(c, [[-2.6, -14, 1], [-2.6, -17, 1], [0.2, -18.8], [3.2, -17, 1], [3.2, -14, 1]], { fill: '#2a1a12', line: D, seed: s + 4, shade: 0, light: 0, hatch: 0 });
    glow(c, 0.6, -16, 7, T_OLI, 0.7);
  } else {
    // Dues portelletes tancades
    shape(c, [[-2.6, -13.9, 1], [-2.6, -17, 1], [0.2, -18.8], [3.2, -17, 1], [3.2, -13.9, 1]], { fill: T_CAIXA, line: D, seed: s + 4, shade: 0.25, hatch: 0 });
    stroke(c, [[0.3, -18.6], [0.3, -14]], { w: 0.45, seed: s + 5, taper: false });
    for (const x of [-0.5, 1.1]) shape(c, oval(x, -15.8, 0.35, 0.35, s + 6, 0, 6), { fill: T_OLI, line: 0, shade: 0, light: 0, hatch: 0 });
  }
  esfera(c, 0.1, -9, 4.7, s + 7);
  // Teulada
  form(c, [[-9.6, -12.8, 1], [0, -21.6, 1], [9.6, -12.8, 1], [8.4, -10.8, 1], [0, -18, 1], [-8.4, -10.8, 1]], { fill: '#46303a', line: L, seed: s + 50, shade: 0.3, light: 0.16 }, () => dark(c, [[-10, -23], [-0.6, -23], [-0.6, -17], [-10, -9]], 0.26));
  for (const [x, y] of [[-6.4, -14], [-3.4, -16.8], [3.4, -16.8], [6.4, -14]]) stroke(c, [[x, y], [x + (x < 0 ? -0.6 : 0.6), y + 2]], { w: 0.35, seed: s + 51 + x, alpha: 0.7 });
  // Dos contrapesos de pinya
  for (const [i, x, y] of [[0, -4.8, 1.4], [1, 4.8, -0.2]]) {
    stroke(c, [[x, -4], [x, y - 2]], { w: 0.4, seed: s + 54 + i, color: T_LLAUTO, taper: false });
    shape(c, oval(x, y - 1, 1, 1.7, s + 56 + i, 0.05, 9), { fill: T_LLAUTO, line: D * 0.9, seed: s + 56 + i, shade: 0.35, hatch: 0 });
  }
  if (!fora) return;
  // Molla i ocell, cap endavant
  const spring = [[1, -16]];
  for (let i = 0; i < 6; i++) spring.push([2.6 + i * 1.15, -16.4 + (i % 2 ? 1.6 : -1.6), 1]);
  spring.push([10, -16.8]);
  stroke(c, spring, { w: 1.5, seed: s + 60, taper: false });
  stroke(c, spring, { w: 0.65, seed: s + 60, color: T_LLAUTO2, taper: false });
  shape(c, [[8.6, -19.6], [6.6, -23.4, 1], [9.4, -22.2], [10, -25, 1], [12, -21.6]], { fill: '#8c3b40', line: D, seed: s + 61, shade: 0.3, hatch: 0 });
  form(c, oval(11.6, -18, 4, 3.8, s + 62, 0.03, 12), { fill: '#b7564b', line: L, seed: s + 62, shade: 0.32, light: 0.14 }, () => dark(c, [[7, -23], [10.6, -23], [9.8, -18], [11.4, -13], [7, -13]], 0.24));
  shape(c, [[14.6, -20.2, 1], [19.4, -17.6, 1], [14.8, -16.2, 1]], { fill: T_LLAUTO2, line: D, seed: s + 63, shade: 0.3, light: 0.2, hatch: 0 });
  stroke(c, [[14.8, -18], [19, -17.6]], { w: 0.35, seed: s + 64 });
  ember(c, 13, -18.8, 1.1, T_OLI, { hot: T_OLI2, slit: 0.7, tilt: 0.35, halo: 3.6 });
}

// Engranatge: una roda dentada amb cara, que corre damunt de dues potetes
function engranatge(c, s) {
  for (const [i, x] of [[0, -3.4], [1, 3]]) shape(c, [[x - 1.2, -4, 1], [x + 1.2, -4, 1], [x + 1.4, -1.2], [x + 2.8, 0], [x + 2.2, 1, 1], [x - 1.6, 1, 1]], { fill: '#2b262c', line: D, seed: s + i, shade: 0.3, hatch: 0 });
  dents(c, 0, -12.4, 9, 11, 2.5, s + 3, T_LLAUTO, 0.14 + (s % 3) * 0.05);
  // Cercle de dins, amb reblons
  form(c, oval(0, -12.4, 6.8, 6.8, s + 4, 0.012, 16), { fill: '#3a2c30', line: L, seed: s + 4, shade: 0.3, light: 0.06 }, () => glow(c, 1, -11, 8, T_OLI, 0.18));
  for (let i = 0; i < 6; i++) {
    const a = 0.3 + (i * Math.PI) / 3;
    shape(c, oval(Math.cos(a) * 7.9, -12.4 + Math.sin(a) * 7.9, 0.5, 0.5, s + 5 + i, 0, 6), { fill: '#e3c184', line: 0, shade: 0, light: 0, hatch: 0 });
  }
  // Cara: ulls grossos i dents serrades
  ember(c, -1.7, -13.8, 1.45, T_OLI, { hot: T_OLI2, slit: 0.7, tilt: 0.35, halo: 3.4 });
  ember(c, 3.5, -13.8, 1.45, T_OLI, { hot: T_OLI2, slit: 0.7, tilt: -0.35, halo: 3.4 });
  shape(c, [[-3.4, -9.6, 1], [-2, -10.5, 1], [-0.6, -9.6, 1], [0.8, -10.5, 1], [2.2, -9.6, 1], [3.6, -10.5, 1], [5, -9.6, 1], [3.8, -7.8], [0.8, -7.2], [-2.4, -7.8]], { fill: T_OLI, line: D, seed: s + 12, shade: 0.4, light: 0, hatch: 0 });
}

// Rellotge de sorra: dues ampolles de vidre amb la sorra encesa, braços i peus
function sorra(c, s) {
  for (const [i, x] of [[0, -3.4], [1, 2.8]]) shape(c, oval(x + 0.4, 0, 2.4, 1.3, s + i, 0.05, 8), { fill: '#2b262c', line: D, seed: s + i, shade: 0.3, hatch: 0 });
  // Muntants, darrere
  for (const x of [-6, 6]) {
    stroke(c, [[x, -2.6], [x, -22.4]], { w: 2, seed: s + 3, taper: false });
    stroke(c, [[x, -2.6], [x, -22.4]], { w: 1, seed: s + 3, color: T_LLAUTO, taper: false });
  }
  // Vidre
  form(c, [[-4.8, -3], [-5, -7.4], [-1.2, -11.6], [-1.2, -13], [-5.2, -17], [-5, -22], [5, -22], [5.2, -17], [1.2, -13], [1.2, -11.6], [5, -7.4], [4.8, -3]], { fill: '#43404f', line: L, seed: s + 5, shade: 0.3, light: 0.16 }, () => {
    // Sorra: munt a baix i el que queda a dalt
    c.fillStyle = T_OLI;
    trace(c, curve([[-6, -2], [-4.6, -4.8], [0, -7.6], [4.6, -4.8], [6, -2]], true), true);
    c.fill();
    trace(c, curve([[-3.6, -15.6, 1], [3.6, -15.6, 1], [0.5, -12.4], [0.3, -7, 1], [-0.3, -7, 1], [-0.5, -12.4]], true), true);
    c.fill();
    glow(c, 0, -4.6, 9, T_OLI, 0.55);
    dark(c, [[-7, -24], [-3, -24], [-3.6, -17], [-1, -12.4], [-3.4, -7], [-3, -1], [-7, -1]], 0.26);
    lit(c, [[3.6, -21], [4, -17.6]], '#ffffff', 0.9, 0.4);
  });
  // Ulls, a l'ampolla de dalt
  ember(c, -1.3, -18.6, 1.15, T_OLI, { hot: T_OLI2, slit: 0.8, tilt: 0.2, halo: 3.6 });
  ember(c, 2.9, -18.6, 1.15, T_OLI, { hot: T_OLI2, slit: 0.8, tilt: -0.2, halo: 3.6 });
  // Tapes de fusta
  for (const [i, y] of [[0, -3.4], [1, -24.6]]) form(c, [[-7.6, y, 1], [7.6, y, 1], [8, y + 1.6], [7.4, y + 3.2, 1], [-7.4, y + 3.2, 1], [-8, y + 1.6]], { fill: T_CAIXA2, line: L, seed: s + 8 + i, shade: 0.32, light: 0.16 }, () => dark(c, [[-9, y - 1], [-3, y - 1], [-3.6, y + 4], [-9, y + 4]], 0.26));
  shape(c, oval(0, -25.8, 1.7, 1.5, s + 10, 0.03, 9), { fill: T_LLAUTO2, line: D, seed: s + 10, shade: 0.3, hatch: 0 });
  // Braços creuats a l'alçada del coll
  for (const [i, P] of [[[-6, -14], [-7.6, -10.6], [-3.4, -9.4]], [[6, -14], [7.6, -10.6], [3.4, -9.4]]].entries()) {
    stroke(c, P, { w: 2.3, seed: s + 11 + i, taper: false });
    stroke(c, P, { w: 1.2, seed: s + 11 + i, color: T_LLAUTO2, taper: false });
    shape(c, oval(P[2][0], P[2][1], 1.2, 1.1, s + 13 + i, 0.04, 8), { fill: T_IVORI, line: D, seed: s + 13 + i, shade: 0.3, hatch: 0 });
  }
}

// Pèndol: un rellotge de caixa alta, amb el pes encès al darrere del vidre
function pendol(c, s) {
  // Sòcol
  form(c, [[-7.4, 1.2, 1], [-7.4, -4.4, 1], [7.4, -4.4, 1], [7.4, 1.2, 1]], { fill: T_CAIXA, line: L, seed: s + 1, shade: 0.34, light: 0.12 }, () => dark(c, [[-8, -5], [-3, -5], [-3.6, 2], [-8, 2]], 0.28));
  // Caixa
  form(c, [[-5.6, -4, 1], [-5.8, -20, 1], [5.8, -20, 1], [5.6, -4, 1]], { fill: T_CAIXA2, line: L, seed: s + 2, shade: 0.32, light: 0.12 }, () => dark(c, [[-7, -21], [-3.4, -21], [-3.8, -3], [-7, -3]], 0.28));
  shape(c, [[-3.4, -5.4, 1], [-3.4, -16], [0, -18.4], [3.4, -16], [3.4, -5.4, 1]], { fill: '#1c1418', line: D, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  // El pes va d'un costat a l'altre
  const k = ((s % 3) - 1) * 0.9;
  stroke(c, [[0, -17.6], [k, -9.6]], { w: 0.6, seed: s + 4, color: T_LLAUTO2, taper: false });
  glow(c, k, -8.6, 9, T_OLI, 0.6);
  shape(c, oval(k, -8.6, 2.1, 2.1, s + 5, 0, 12), { fill: T_OLI, line: D, seed: s + 5, shade: 0.12, light: 0.3, hatch: 0 });
  shape(c, oval(k + 0.3, -8.9, 0.9, 0.9, s + 6, 0, 8), { fill: T_OLI2, line: 0, shade: 0, light: 0, hatch: 0 });
  // Cap: l'esfera dins d'una caixa amb frontó
  form(c, [[-8, -19, 1], [-8.2, -29], [-5, -32.6], [0, -34.6, 1], [5, -32.6], [8.2, -29], [8, -19, 1]], { fill: T_CAIXA2, line: L, seed: s + 7, shade: 0.32, light: 0.14 }, () => {
    dark(c, [[-9, -35], [-4, -35], [-5, -18], [-9, -18]], 0.28);
    dark(c, [[-9, -20.8], [9, -20.8], [9, -18], [-9, -18]], 0.26);
  });
  esfera(c, 0, -26, 6, s + 8);
  shape(c, oval(0, -35.4, 1.5, 1.8, s + 60, 0.03, 9), { fill: T_LLAUTO2, line: D, seed: s + 60, shade: 0.3, hatch: 0 });
  for (const x of [-7.4, 7.4]) shape(c, oval(x, -31.2, 1.1, 1.4, s + 61 + x, 0.03, 8), { fill: T_LLAUTO2, line: D, seed: s + 61, shade: 0.3, hatch: 0 });
}

// Cucut Major: una casa de rellotge de paret, sencera i amb banyes. fora: el bec ha sortit; boig: segona fase
function cucutRei(c, s, fora, boig) {
  const eye = boig ? PAL.ember : T_OLI;
  const hot = boig ? PAL.emberHot : T_OLI2;
  // Banyes de cérvol, darrere de la teulada
  for (const k of [-1, 1]) {
    const horn = [[2 * k, -35], [7 * k, -40.6], [12.6 * k, -43], [14 * k, -48]];
    for (const [w, color] of [[2.6, INK], [1.4, '#b59f7c']]) {
      stroke(c, horn, { w, seed: s + 1 + k, color, taper: false });
      stroke(c, [[7 * k, -40.6], [6.4 * k, -46]], { w: w * 0.85, seed: s + 3 + k, color, taper: false });
      stroke(c, [[11.4 * k, -42.6], [16.6 * k, -41.6]], { w: w * 0.8, seed: s + 5 + k, color, taper: false });
    }
  }
  // Potes gruixudes d'ocell
  for (const [i, x] of [[0, -6], [1, 5.4]]) {
    stroke(c, [[x, -7], [x + 0.6, -0.4]], { w: 2.8, seed: s + 7 + i, taper: false });
    stroke(c, [[x, -7], [x + 0.6, -0.4]], { w: 1.5, seed: s + 7 + i, color: T_LLAUTO, taper: false });
    for (const dx of [-3.6, 0.4, 4.2]) stroke(c, [[x + 0.6, -0.6], [x + 0.6 + dx, 1.7]], { w: 1.8, seed: s + 9 + i + dx });
  }
  // Caixa
  form(c, [[-13, -5.6, 1], [-14, -26, 1], [0, -36, 1], [14, -26, 1], [13, -5.6, 1]], { fill: T_CAIXA2, line: L * 1.2, seed: s + 11, shade: 0.34, light: 0.12 }, () => {
    dark(c, [[-15, -37], [-5.4, -37], [-7.6, -5], [-15, -5]], 0.28);
    dark(c, [[-15, -9.4], [15, -9], [15, -5], [-15, -5]], 0.26);
    dark(c, [[-15, -26.6], [0, -37], [15, -26.6], [15, -22.4], [0, -32], [-15, -22.4]], 0.34);
    for (const x of [-9, -4.4, 4.4, 9]) stroke(c, [[x, -30], [x * 0.96, -5]], { w: 0.4, seed: s + 12 + x, alpha: 0.4 });
    if (boig) for (const P of [[[-12, -22], [-8, -19], [-9.4, -15], [-6.4, -12]], [[11, -14], [8, -11], [9, -7]]]) stroke(c, P, { w: 0.9, seed: s + 14 });
  });
  // Porta de l'ocell
  const door = [[-4.6, -25.4, 1], [-4.6, -31], [0, -34.2], [4.8, -31], [4.8, -25.4, 1]];
  if (fora) {
    shape(c, door, { fill: '#2a1a12', line: L, seed: s + 15, shade: 0, light: 0, hatch: 0 });
    glow(c, 0.6, -29, 13, eye, 0.8);
  } else {
    shape(c, door, { fill: T_CAIXA, line: L, seed: s + 15, shade: 0.28, hatch: 0 });
    stroke(c, [[0.1, -34], [0.1, -25.4]], { w: 0.7, seed: s + 16, taper: false });
    for (const x of [-1.3, 1.5]) ember(c, x, -29, 0.6, eye, { hot, halo: 3 });
  }
  // Fulles tallades als costats de l'esfera
  for (const k of [-1, 1]) for (const [i, y] of [[0, -21], [1, -14.6]]) shape(c, [[9 * k, y], [12 * k, y - 3.4], [16.4 * k, y - 2.4, 1], [14.6 * k, y + 1.6], [11 * k, y + 2.4]], { fill: i ? '#5c6a45' : '#6d7d52', line: D, seed: s + 17 + i + k, shade: 0.34, light: 0.12, hatch: 0 });
  esfera(c, 0.2, -16, 8.8, s + 20, { eye, hot, boig });
  // Teulada
  form(c, [[-19, -23, 1], [0, -40, 1], [19, -23, 1], [16.8, -19.6, 1], [0, -33.8, 1], [-16.8, -19.6, 1]], { fill: '#46303a', line: L * 1.2, seed: s + 60, shade: 0.32, light: 0.18 }, () => {
    dark(c, [[-20, -42], [-0.6, -42], [-0.6, -32], [-20, -17]], 0.26);
    for (let i = 1; i < 6; i++) for (const k of [-1, 1]) stroke(c, [[i * 3.1 * k, -38.6 + i * 2.8], [i * 3.1 * k - k * 0.6, -33.6 + i * 2.7]], { w: 0.5, seed: s + 61 + i, alpha: 0.7 });
  });
  // Pinyes que pengen de les cadenes
  for (const [i, x, y] of [[0, -9.4, 0.6], [1, 9.4, -1.8]]) {
    stroke(c, [[x, -6], [x, y - 4]], { w: 0.7, seed: s + 68 + i, color: T_LLAUTO, taper: false });
    shape(c, oval(x, y - 1.6, 2, 3.2, s + 70 + i, 0.05, 10), { fill: T_LLAUTO, line: D, seed: s + 70 + i, shade: 0.36, light: 0.12, hatch: 0 });
    for (const dy of [-3, -1.4, 0.2]) stroke(c, [[x - 1.6, y + dy - 0.4], [x, y + dy + 0.6], [x + 1.6, y + dy - 0.4]], { w: 0.35, seed: s + 72 + dy, alpha: 0.7 });
  }
  if (boig) {
    // Una molla que ha saltat per dalt
    const M = [[-9, -31]];
    for (let i = 0; i < 6; i++) M.push([-10 - i * 0.7 + (i % 2 ? 2.2 : -2.2), -33 - i * 1.8, 1]);
    stroke(c, M, { w: 1.5, seed: s + 76, taper: false });
    stroke(c, M, { w: 0.65, seed: s + 76, color: T_LLAUTO2, taper: false });
  }
  if (!fora) return;
  // Molla gruixuda i l'ocell, que surt disparat endavant
  const spring = [[1, -29]];
  for (let i = 0; i < 7; i++) spring.push([3.4 + i * 1.7, -29.4 + (i % 2 ? 3 : -3), 1]);
  spring.push([15.6, -29.6]);
  stroke(c, spring, { w: 2.6, seed: s + 80, taper: false });
  stroke(c, spring, { w: 1.2, seed: s + 80, color: T_LLAUTO2, taper: false });
  shape(c, [[14, -35], [9.6, -41.6, 1], [15, -39.6], [15.4, -45.4, 1], [19.4, -40], [22.4, -43.4, 1], [22.4, -36]], { fill: boig ? '#a33327' : '#8c3b40', line: L, seed: s + 81, shade: 0.32, hatch: 0 });
  form(c, oval(19, -32, 7, 6.6, s + 82, 0.03, 14), { fill: boig ? '#c44a36' : '#b7564b', line: L * 1.1, seed: s + 82, shade: 0.34, light: 0.14 }, () => dark(c, [[11, -40], [17, -40], [15.6, -32], [18.4, -24], [11, -24]], 0.26));
  shape(c, [[24, -35.6, 1], [33.6, -32.2, 1], [24.4, -31, 1]], { fill: T_LLAUTO2, line: L, seed: s + 83, shade: 0.3, light: 0.22, hatch: 0 });
  shape(c, [[24.2, -30.8, 1], [31, -29.4, 1], [23.4, -27.4, 1]], { fill: T_LLAUTO, line: L, seed: s + 84, shade: 0.34, light: 0.12, hatch: 0 });
  ember(c, 21, -33.8, 1.9, eye, { hot, slit: 0.68, tilt: 0.4, halo: 3.8 });
}

// Gran Rellotge: una torre amb l'esfera per cara, la maquinària encesa al pit i dos braços de campana. boig: segona fase
function rellotger(c, s, boig) {
  const eye = boig ? PAL.ember : T_OLI;
  const hot = boig ? PAL.emberHot : T_OLI2;
  // Peu
  form(c, [[-15, 3, 1], [-13.4, -4, 1], [13.4, -4, 1], [15, 3, 1]], { fill: '#4b4550', line: L * 1.2, seed: s + 1, shade: 0.36, light: 0.12 }, () => dark(c, [[-16, -5], [-6, -5], [-7, 4], [-16, 4]], 0.28));
  // Cos
  form(c, [[-11, -3, 1], [-10, -23, 1], [10, -23, 1], [11, -3, 1]], { fill: T_CAIXA2, line: L * 1.2, seed: s + 2, shade: 0.34, light: 0.12 }, () => {
    dark(c, [[-12, -24], [-5, -24], [-6, -2], [-12, -2]], 0.3);
    for (const x of [-8.6, 8.6]) stroke(c, [[x, -22], [x * 1.05, -4]], { w: 0.5, seed: s + 3 + x, alpha: 0.5 });
  });
  // El pit: una finestra rodona amb la maquinària encesa
  form(c, oval(0, -12, 7, 7, s + 5, 0.01, 18), { fill: '#1c1418', line: L, seed: s + 5, shade: 0, light: 0 }, () => {
    glow(c, 0, -12, 14, eye, 0.6);
    dents(c, -2, -11, 3.6, 9, 1.3, s + 6, T_LLAUTO, 0.2 + (s % 3) * 0.12);
    dents(c, 3.8, -15, 2.2, 7, 1, s + 7, T_LLAUTO2, 0.1 - (s % 3) * 0.16);
    ember(c, -2, -11, 1.5, eye, { hot, halo: 3.6 });
  });
  // Braços: columnes de llautó acabades en martell
  for (const k of [-1, 1]) {
    const arm = [[10 * k, -20], [15.4 * k, -18], [17.4 * k, -11]];
    stroke(c, arm, { w: 4.4, seed: s + 10 + k, taper: false });
    stroke(c, arm, { w: 2.9, seed: s + 10 + k, color: T_LLAUTO, taper: false });
    shape(c, [[14 * k, -11, 1], [21.4 * k, -11, 1], [21 * k, -4.6, 1], [14.4 * k, -4.6, 1]], { fill: '#6b6673', line: L, seed: s + 12 + k, shade: 0.34, light: 0.2, hatch: 0 });
    stroke(c, [[14.4 * k, -7.8], [21 * k, -7.8]], { w: 0.5, seed: s + 14 + k, alpha: 0.6, taper: false });
  }
  // Corona de punxes, darrere de l'esfera
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.46;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    shape(c, [[ux * 14 - uy * 2, -37 + uy * 14 + ux * 2, 1], [ux * (i === 2 ? 23 : 20), -37 + uy * (i === 2 ? 23 : 20), 1], [ux * 14 + uy * 2, -37 + uy * 14 - ux * 2, 1]], { fill: T_LLAUTO, line: L, seed: s + 16 + i, shade: 0.32, light: 0.16, hatch: 0 });
  }
  // Esfera
  dents(c, 0, -37, 14.6, 24, 1.5, s + 22, T_LLAUTO, 0.05);
  esfera(c, 0, -37, 12.4, s + 23, { eye, hot, boig, fill: boig ? '#c9b79c' : '#d8ceb8' });
  if (boig) {
    // Vidre esberlat i una molla fora
    for (const P of [[[10.6, -42], [6, -40], [7, -36], [3.6, -34.4]], [[6, -40], [4.6, -45]], [[-11, -33], [-7.4, -31.6], [-8, -28.6]]]) stroke(c, P, { w: 0.7, seed: s + 60 + P[0][0], taper: false });
    const M = [[9, -48]];
    for (let i = 0; i < 6; i++) M.push([10.4 + i * 0.9 + (i % 2 ? 2 : -2), -49.6 - i * 1.7, 1]);
    stroke(c, M, { w: 1.6, seed: s + 66, taper: false });
    stroke(c, M, { w: 0.7, seed: s + 66, color: T_LLAUTO2, taper: false });
  }
}

// Roda dentada del terra: gira amb la sala (el dibuix és pla; la rotació la posa render.js)
function rodaDraw(c, s) {
  dents(c, 0, 0, 13.4, 14, 2.6, s, '#5c4b3c', 0);
  form(c, oval(0, 0, 10.6, 10.6, s + 1, 0.008, 20), { fill: '#3a3130', line: D, seed: s + 1, shade: 0.24, light: 0.08 });
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    shape(c, [[ux * 3 - uy * 1, uy * 3 + ux * 1, 1], [ux * 11 - uy * 1.6, uy * 11 + ux * 1.6, 1], [ux * 11 + uy * 1.6, uy * 11 - ux * 1.6, 1], [ux * 3 + uy * 1, uy * 3 - ux * 1, 1]], { fill: '#6d5a45', line: D, seed: s + 2 + i, shade: 0.2, light: 0.1, hatch: 0 });
  }
  shape(c, oval(0, 0, 3.6, 3.6, s + 8, 0.01, 12), { fill: T_LLAUTO, line: D, seed: s + 8, shade: 0.3, light: 0.16, hatch: 0 });
  shape(c, oval(0, 0, 1.3, 1.3, s + 9, 0, 8), { fill: '#1a1519', line: D * 0.8, seed: s + 9, shade: 0, light: 0, hatch: 0 });
}

// Els Bessons de l'Hora: dos autòmats de campanar, drets, amb túnica i martell. El Sol porta corona de raigs; la Lluna,
// un quart creixent. despert: ulls encesos i martell enlaire; boig: segona fase
const T_PLATA = '#8b93a8';
const T_PLATA2 = '#c9d1e2';
function besso(c, s, lluna, despert, boig) {
  const met = lluna ? T_PLATA : T_LLAUTO;
  const met2 = lluna ? T_PLATA2 : T_LLAUTO2;
  const roba = lluna ? '#36446b' : '#7a3428';
  const eye = boig ? PAL.ember : lluna ? '#8fc6ff' : T_OLI;
  const hot = boig ? PAL.emberHot : lluna ? '#eef8ff' : T_OLI2;
  const k = lluna ? -1 : 1;
  const hy = -33;
  if (despert) glow(c, 0, hy, 24, eye, 0.55);
  // Peanya
  form(c, [[-12.6, 3.4, 1], [-11, -2.6, 1], [11, -2.6, 1], [12.6, 3.4, 1]], { fill: '#4b4550', line: L * 1.1, seed: s + 1, shade: 0.36, light: 0.14 }, () => {
    dark(c, [[-13, -3], [-5, -3], [-6, 4], [-13, 4]], 0.28);
  });
  stroke(c, [[-11.6, 0.2], [11.6, 0.2]], { w: 0.7, seed: s + 2, color: met2, alpha: 0.8, taper: false });
  // Martell: enlaire si està despert, repenjat a terra si dorm
  const hx = despert ? 16 * k : 14.4 * k;
  const pal = despert ? [[14.4 * k, -14], [hx, -38]] : [[13 * k, -19], [hx, -1]];
  stroke(c, pal, { w: 2.5, seed: s + 3, taper: false });
  stroke(c, pal, { w: 1.3, seed: s + 3, color: '#7a5a3a', taper: false });
  const my = despert ? -41 : -1;
  form(c, [[hx - 6, my - 3.6, 1], [hx + 6, my - 3.6, 1], [hx + 6.6, my + 3.4, 1], [hx - 6.6, my + 3.4, 1]], { fill: met, line: L * 1.1, seed: s + 4, shade: 0.34, light: 0.2 }, () => dark(c, [[hx - 7, my], [hx + 7, my], [hx + 7, my + 4], [hx - 7, my + 4]], 0.28));
  for (const d of [-3.6, 3.6]) stroke(c, [[hx + d, my - 3.4], [hx + d, my + 3.2]], { w: 0.6, seed: s + 5 + d, alpha: 0.7, taper: false });
  // Túnica
  form(c, [[-11, -2.2, 1], [-9.4, -11], [-8, -20], [-4, -24.4], [4, -24.4], [8, -20], [9.4, -11], [11, -2.2, 1]], { fill: roba, line: L * 1.2, seed: s + 8, shade: 0.36, light: 0.12 }, () => {
    dark(c, [[-12, -25], [-4.4, -25], [-6, -1], [-12, -1]], 0.3);
    for (const x of [-5.6, -1.6, 2.6, 6.4]) stroke(c, [[x * 0.62, -15], [x * 0.9, -8], [x * 1.15, -2.4]], { w: 0.7, seed: s + 9 + x, alpha: 0.65 });
    lit(c, [[7.6, -20], [9.2, -11], [10.8, -2.4]], met2, 1.1, 0.4);
  });
  // Vora i faixa de metall
  stroke(c, [[-10.7, -4.2], [0, -3.2], [10.7, -4.2]], { w: 1.9, seed: s + 14, taper: false });
  stroke(c, [[-10.7, -4.2], [0, -3.2], [10.7, -4.2]], { w: 1, seed: s + 14, color: met2, taper: false });
  stroke(c, [[-8.8, -14.4], [0, -13.2], [8.8, -14.4]], { w: 2.6, seed: s + 15, taper: false });
  stroke(c, [[-8.8, -14.4], [0, -13.2], [8.8, -14.4]], { w: 1.5, seed: s + 15, color: met, taper: false });
  shape(c, oval(0, -13.4, 2.4, 2.4, s + 16, 0.02, 12), { fill: met2, line: D, seed: s + 16, shade: 0.24, light: 0.2, hatch: 0 });
  ember(c, 0, -13.4, despert ? 0.9 : 0.5, eye, { hot, halo: despert ? 4 : 1.6 });
  // Braços articulats
  const arm = (P, i) => {
    stroke(c, P, { w: 4.6, seed: s + 17 + i, taper: false });
    stroke(c, P, { w: 3.1, seed: s + 17 + i, color: met, taper: false });
    shape(c, oval(P[1][0], P[1][1], 1.7, 1.7, s + 19 + i, 0.02, 10), { fill: met2, line: D, seed: s + 19 + i, shade: 0.3, hatch: 0 });
    const q = P[P.length - 1];
    shape(c, oval(q[0], q[1], 2.3, 2.2, s + 21 + i, 0.04, 10), { fill: met2, line: L * 0.9, seed: s + 21 + i, shade: 0.3, hatch: 0 });
  };
  arm([[-7 * k, -20.6], [-11.4 * k, -15.4], [-7.4 * k, -10.6]], 0);
  arm(despert ? [[7 * k, -20.6], [12.6 * k, -17.4], [15 * k, -24]] : [[7 * k, -20.6], [11.6 * k, -17], [13.4 * k, -12.4]], 1);
  // Cap
  if (!lluna) {
    // Corona de raigs, llargs i curts
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const far = (i % 2 ? 13.4 : 17.4) + (boig ? (i % 3) - 0.6 : 0);
      shape(c, [[ux * 8 - uy * 2.3, hy + uy * 8 + ux * 2.3, 1], [ux * far, hy + uy * far, 1], [ux * 8 + uy * 2.3, hy + uy * 8 - ux * 2.3, 1]], { fill: i % 2 ? T_LLAUTO : T_LLAUTO2, line: L * 0.9, seed: s + 30 + i, shade: 0.28, light: 0.16, hatch: 0 });
    }
    form(c, oval(0, hy, 10, 10, s + 45, 0.01, 20), { fill: '#d8a94e', line: L * 1.2, seed: s + 45, shade: 0.3, light: 0.24 }, () => {
      dark(c, [[-11, hy - 11], [-4.4, hy - 11], [-6.6, hy], [-2, hy + 11], [-11, hy + 11]], 0.24);
      dark(c, [[-11, hy + 5.4], [0, hy + 7.6], [11, hy + 5.4], [11, hy + 11], [-11, hy + 11]], 0.2);
    });
  } else {
    // Disc de nit amb el quart creixent de plata, i una estrella que hi penja
    form(c, oval(0, hy, 12.4, 12.4, s + 45, 0.008, 24), { fill: '#3b4668', line: L * 1.2, seed: s + 45, shade: 0.3, light: 0.1 }, () => {
      const q = [];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * 0.32 + (i / 12) * Math.PI * 1.36;
        q.push([Math.cos(a) * 12.6, hy + Math.sin(a) * 12.6]);
      }
      for (let i = 12; i >= 0; i--) {
        const a = Math.PI * 0.36 + (i / 12) * Math.PI * 1.28;
        q.push([5.4 + Math.cos(a) * 10, hy + Math.sin(a) * 10.4]);
      }
      c.fillStyle = met2;
      trace(c, q, true);
      c.fill();
      dark(c, [[-13, hy + 5], [0, hy + 8], [13, hy + 5], [13, hy + 13], [-13, hy + 13]], 0.24);
    });
    stroke(c, [[8.6, hy - 9], [12.6, hy - 11.6], [14, hy - 6.4]], { w: 0.7, seed: s + 46, color: met, taper: false });
    const st = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 1.1 : 2.7;
      st.push([14 + Math.cos(a) * r, hy - 4 + Math.sin(a) * r, 1]);
    }
    shape(c, st, { fill: met2, line: D, seed: s + 47, shade: 0.1, hatch: 0 });
  }
  // Cara: severa si està desperta, tranquil·la si dorm
  const ex = lluna ? 1.2 : 0;
  const fosc = lluna ? '#eef3ff' : INK;
  if (despert) {
    for (const d of [-1, 1]) {
      shape(c, [[ex + d * 1.6, hy - 0.8, 1], [ex + d * 5.4, hy - 3, 1], [ex + d * 5, hy + 0.9]], { fill: '#1c1418', line: 0.5, seed: s + 50 + d, shade: 0, light: 0, hatch: 0 });
      ember(c, ex + d * 3.7, hy - 0.7, 1.15, eye, { hot, halo: 4.4 });
      stroke(c, [[ex + d * 1, hy - 2], [ex + d * 6.4, hy - 4.8]], { w: 1.3, seed: s + 52 + d, taper: false, color: fosc });
    }
    stroke(c, [[ex - 2.8, hy + 5.4], [ex, hy + 4.6], [ex + 2.8, hy + 5.4]], { w: 0.9, seed: s + 54, taper: false, color: fosc });
  } else {
    for (const d of [-1, 1]) stroke(c, [[ex + d * 1.8, hy - 0.6], [ex + d * 3.7, hy + 0.7], [ex + d * 5.4, hy - 0.6]], { w: 0.9, seed: s + 50 + d, taper: false, color: fosc });
    stroke(c, [[ex - 1.8, hy + 5], [ex + 1.8, hy + 5]], { w: 0.8, seed: s + 54, taper: false, color: fosc });
  }
  stroke(c, [[ex + 0.2, hy], [ex - 0.8, hy + 2.8], [ex + 0.6, hy + 3]], { w: 0.6, seed: s + 55, color: fosc, alpha: 0.8 });
  if (boig) for (const P of [[[-9, hy - 4], [-5.4, hy - 6], [-5.8, hy - 9]], [[8.6, hy + 4], [6, hy + 6.4], [7, hy + 8.4]]]) stroke(c, P, { w: 0.9, seed: s + 56 + P[0][0], taper: false });
}

// Campana de bronze penjada d'un jou de fusta, entre els dos bessons
function bronze(c, s) {
  for (const x of [-9.6, 9.6]) {
    stroke(c, [[x, 2.4], [x * 0.94, -30]], { w: 3.4, seed: s + 1 + x, taper: false });
    stroke(c, [[x, 2.4], [x * 0.94, -30]], { w: 2, seed: s + 1 + x, color: T_CAIXA2, taper: false });
  }
  form(c, [[-12.4, -28.6, 1], [-11.4, -33.4, 1], [11.4, -33.4, 1], [12.4, -28.6, 1]], { fill: T_CAIXA2, line: L, seed: s + 4, shade: 0.34, light: 0.16 });
  form(c, [[-8.8, -5.4, 1], [-6.8, -10.4], [-5.8, -19], [-3, -24.4], [3, -24.4], [5.8, -19], [6.8, -10.4], [8.8, -5.4, 1], [0, -3.8]], { fill: '#a87b3a', line: L * 1.1, seed: s + 5, shade: 0.34, light: 0.2 }, () => {
    dark(c, [[-10, -26], [-2.6, -26], [-4, -4], [-10, -4]], 0.28);
    lit(c, [[5.4, -19], [6.6, -10.4], [8.4, -5.8]], T_OLI2, 1.2, 0.5);
  });
  for (const [y, w] of [[-9.6, 6.6], [-19.4, 5.2]]) stroke(c, [[-w, y], [0, y + 1.2], [w, y]], { w: 0.8, seed: s + 7 + w, alpha: 0.8 });
  stroke(c, [[-2, -25], [0, -28.6], [2, -25]], { w: 1.3, seed: s + 9 });
  shape(c, oval(0, -3, 1.9, 1.8, s + 10, 0.03, 9), { fill: '#6b6673', line: D, seed: s + 10, shade: 0.3, hatch: 0 });
}

// Enterramorts: dret i encorbat, amb barret d'ala ampla, pala a l'esquena i un fanal de llum verda
const T_MORT = '#8fe08a';
const T_MORT2 = '#e6ffd8';
function enterramorts(c, s) {
  // Pala, darrere: el mànec creua l'esquena
  stroke(c, [[-8.6, 0.6], [-4.6, -23.6]], { w: 2.3, seed: s + 1, taper: false });
  stroke(c, [[-8.6, 0.6], [-4.6, -23.6]], { w: 1.2, seed: s + 1, color: '#7a5a3a', taper: false });
  form(c, [[-7, -22.4, 1], [-7.6, -27], [-4.4, -30.4, 1], [-1.6, -26.4], [-2.6, -21.8, 1]], { fill: '#8d8a96', line: L, seed: s + 2, shade: 0.34, light: 0.2 }, () => dark(c, [[-8, -31], [-5, -31], [-5.4, -21], [-8, -21]], 0.26));
  // Abric llarg
  form(c, [[-6.8, 0.8, 1], [-7.4, -6], [-5.4, -13.4], [0, -15.6], [5.4, -13.4], [7, -6], [6.4, 0.8, 1], [3, -0.4], [0, 1], [-3.2, -0.4]], { fill: '#3d3a4a', line: L * 1.05, seed: s + 3, shade: 0.36, light: 0.1 }, () => {
    dark(c, [[-8, -16], [-2.8, -16], [-3.8, 1], [-8, 1]], 0.3);
    stroke(c, [[0.4, -13], [0.8, -6], [0.4, 0.4]], { w: 0.7, seed: s + 4, alpha: 0.75 });
    lit(c, [[5, -13], [6.7, -6], [6.2, 0.4]], T_MORT, 1.1, 0.5);
  });
  for (const y of [-9.6, -6, -2.6]) shape(c, oval(2.2, y, 0.55, 0.55, s + 5 + y, 0, 6), { fill: '#b9a26a', line: 0.3, seed: s + 5, shade: 0, light: 0, hatch: 0 });
  // Bufanda
  form(c, [[-5.4, -14.6], [0, -16.8], [5.2, -14.8], [4.6, -11.8], [0, -10.8], [-4.8, -12]], { fill: '#6e3240', line: D, seed: s + 6, shade: 0.34 });
  // Cara: només es veuen els ulls, sota l'ala
  form(c, [[-4.8, -14.6], [-5, -18.6], [0, -20.6], [5, -18.6], [4.6, -14.6], [0, -13.4]], { fill: '#16141b', line: L * 0.9, seed: s + 7, shade: 0, light: 0 });
  ember(c, -1.6, -15.5, 0.9, T_MORT, { hot: T_MORT2, slit: 0.7, tilt: 0.3, halo: 3.6 });
  ember(c, 2.2, -15.5, 0.9, T_MORT, { hot: T_MORT2, slit: 0.7, tilt: -0.3, halo: 3.6 });
  // Barret
  form(c, [[-9.6, -17.2], [-4, -19.8], [4.4, -19.8], [9.8, -17.4], [4.6, -16.8], [-4.4, -16.6]], { fill: '#2d2a36', line: L, seed: s + 8, shade: 0.3, light: 0.12 });
  form(c, [[-4.6, -18.8, 1], [-4, -24.6], [-0.4, -26.6], [3.6, -24.4], [4.6, -18.8, 1], [0, -18]], { fill: '#3a3645', line: L, seed: s + 9, shade: 0.34, light: 0.14 }, () => dark(c, [[-5, -27], [-1.6, -27], [-2.4, -18], [-5, -18]], 0.28));
  stroke(c, [[-4.4, -19.8], [0, -19], [4.4, -19.8]], { w: 1.4, seed: s + 10, color: '#6e3240', taper: false });
  // Braç amb el fanal
  stroke(c, [[5, -12], [8.8, -11.4], [10, -13.4]], { w: 3, seed: s + 11, taper: false });
  stroke(c, [[5, -12], [8.8, -11.4], [10, -13.4]], { w: 1.8, seed: s + 11, color: '#4b4759', taper: false });
  glow(c, 10.4, -7.6, 11, T_MORT, 0.75);
  stroke(c, [[10, -13.4], [10.4, -10.8]], { w: 0.8, seed: s + 12, taper: false });
  form(c, [[7.8, -10.6, 1], [13, -10.6, 1], [12.4, -4.4, 1], [8.4, -4.4, 1]], { fill: '#24212c', line: L * 0.9, seed: s + 13, shade: 0, light: 0 });
  flame(c, 10.4, -7, 2.8, T_MORT, T_MORT2);
  for (const x of [9.2, 11.7]) stroke(c, [[x, -10.4], [x, -4.6]], { w: 0.4, seed: s + 14 + x, taper: false });
}

// Aranya: cos gros i alt, vuit potes i un grapat d'ulls de brasa. A l'esquena, un dibuix que fa llum
function aranya(c, s) {
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = -8.4 + i * 1.8;
      const P = [[3.4 * k, y], [(8.6 + (i === 1 || i === 2 ? 1.8 : 0)) * k, y - 6.4 + i * 1.8], [(10.6 + (i === 1 || i === 2 ? 2 : 0) - (i === 3 ? 2 : 0)) * k, -0.6 + (i === 0 ? -5 : i * 0.8 - 1.4)]];
      stroke(c, P, { w: 2, seed: s + 1 + i + k * 5, taper: false });
      stroke(c, P, { w: 1, seed: s + 1 + i + k * 5, color: '#5d4a63', taper: false });
    }
  }
  // Abdomen, alt darrere del cap
  form(c, [[-6.4, -8], [-7.6, -13.6], [-4.6, -18.8], [0, -20.6], [4.8, -18.6], [7.6, -13.4], [6.4, -8], [0, -5.6]], { fill: '#4a3850', line: L * 1.05, seed: s + 12, shade: 0.36, light: 0.12 }, () => {
    dark(c, [[-9, -21], [-3, -21], [-4.4, -5], [-9, -5]], 0.3);
    lit(c, [[4.6, -18.2], [7.2, -13.4], [6.2, -8.6]], '#b8d67a', 1.2, 0.5);
  });
  // Rellotge de sorra encès a l'esquena
  glow(c, 0, -14.6, 7, '#b8e05a', 0.55);
  shape(c, [[-2.2, -18, 1], [2.2, -18, 1], [0.5, -14.8, 1], [2.2, -11.6, 1], [-2.2, -11.6, 1], [-0.5, -14.8, 1]], { fill: '#c8ea6a', line: D, seed: s + 13, shade: 0.1, light: 0.2, hatch: 0 });
  // Cap
  form(c, oval(0, -5.6, 5.2, 4.4, s + 14, 0.04, 12), { fill: '#5d4a63', line: L, seed: s + 14, shade: 0.34, light: 0.14 }, () => dark(c, [[-6, -11], [-2.4, -11], [-3, 0], [-6, 0]], 0.26));
  for (const [x, y, r] of [[-1.7, -6, 1.05], [1.7, -6, 1.05], [-3.4, -7.6, 0.6], [3.4, -7.6, 0.6], [-0.9, -8.4, 0.5], [0.9, -8.4, 0.5]]) ember(c, x, y, r, PAL.ember, { hot: PAL.emberHot, halo: 2.8 });
  // Ullals
  for (const k of [-1, 1]) shape(c, [[0.7 * k, -3, 1], [2.2 * k, -2.8, 1], [1 * k, 0.4, 1]], { fill: PAL.bone, line: 0.4, seed: s + 15 + k, shade: 0.2, hatch: 0 });
}

// Follet: un esperit de flama violeta que ha sortit del seu fanal trencat i se l'ha posat de màscara
function follet(c, s) {
  glow(c, 0, -11, 17, '#b06cff', 0.6);
  // Cos de flama: tres capes, cada una amb les seves llengües
  const cua = ((s % 3) - 1) * 0.9;
  form(c, [[2.4 + cua, 3, 1], [-0.6, 0.6], [-4.4, -1.6], [-7.4, -5.8], [-8, -10.6], [-6.4, -14.6], [-8.2, -19.4, 1], [-4.6, -17.8], [-4 - cua, -23, 1], [-1.6, -19.8], [0.6 + cua, -27, 1], [2.6, -20], [5.6 + cua * 0.5, -23.6, 1], [5.8, -17.6], [8.8, -18.6, 1], [7.6, -13], [8.2, -8.6], [6.4, -4], [3, -1.2], [1.8, 0.4]], { fill: '#6d38c4', line: L, seed: s + 1, shade: 0.12, light: 0.18, hatch: 0 }, () => {
    c.fillStyle = '#a566f2';
    trace(c, curve([[0.8 + cua * 0.6, 0, 1], [-3.4, -3], [-6, -7.4], [-5.8, -11.6], [-4.4, -14.6], [-5, -17.6, 1], [-2.4, -16.4], [-0.2 + cua, -22.4, 1], [2.4, -16.8], [5.4, -19, 1], [5, -14.4], [6.4, -9.4], [4.6, -4.4], [2, -1.8]], true), true);
    c.fill();
    c.fillStyle = '#dcbcff';
    trace(c, curve([[0.4 + cua * 0.4, -2.2, 1], [-2.6, -5], [-4.2, -9], [-2.8, -14], [-0.2 + cua * 0.7, -18.6, 1], [2.4, -14], [4.6, -9.4], [2.8, -4.8]], true), true);
    c.fill();
  });
  // Espurnes que se n'escapen
  for (const [x, y, r] of [[-9.6, -23.4, 0.7], [7.6 + cua, -27, 0.6], [-2.6, -28.4 + cua, 0.5]]) ember(c, x, y, r, '#c79bff', { hot: '#ffffff', halo: 2.4 });
  // Màscara: el que queda del fanal, de ferro, esquerdada
  form(c, [[-5, -13.4, 1], [0, -15.4], [5, -13.4, 1], [4.4, -7.4], [0, -4.4, 1], [-4.4, -7.4]], { fill: '#3a3645', line: L, seed: s + 3, shade: 0.32, light: 0.2 }, () => {
    dark(c, [[-6, -16], [-2, -16], [-2.6, -4], [-6, -4]], 0.26);
    lit(c, [[4.6, -13], [4.2, -7.6], [0.4, -4.8]], '#e2c6ff', 1, 0.6);
  });
  for (const k of [-1, 1]) {
    shape(c, [[0.8 * k, -10.2, 1], [3.7 * k, -11.8, 1], [3.4 * k, -9]], { fill: '#1a1024', line: 0.4, seed: s + 5 + k, shade: 0, light: 0, hatch: 0 });
    ember(c, 2.3 * k, -10.2, 0.75, '#e2b8ff', { hot: '#ffffff', halo: 3 });
  }
  stroke(c, [[-1.6, -7], [-0.4, -6.4], [0.6, -7.1], [1.8, -6.5]], { w: 0.6, seed: s + 7, taper: false });
  stroke(c, [[1.6, -14.6], [0.8, -12.8], [1.9, -11.6]], { w: 0.6, seed: s + 8 });
  // Nansa trencada
  stroke(c, [[-4.6, -13.4], [-5.8, -17], [-2.6, -18.8]], { w: 1, seed: s + 9, taper: false });
}

// Runa: un tros de volta de pedra, amb el motllurat trencat
function runa(c, s) {
  form(c, [[-9, 1.4, 1], [-9.6, -4.6, 1], [-6.2, -11.4], [0.6, -13.6, 1], [3.4, -10.4, 1], [6.6, -11.4, 1], [9.4, -4, 1], [8.2, 1.6, 1], [0, 2.4]], { fill: '#6c6674', line: L * 1.1, seed: s + 1, shade: 0.36, light: 0.16 }, () => {
    dark(c, [[-10, -14], [-4.4, -14], [-5.6, -5], [-3.6, 3], [-10, 3]], 0.28);
    dark(c, [[-10, -2.4], [10, -2], [10, 3], [-10, 3]], 0.24);
  });
  // Motllures corbes: era un arc
  for (const [i, k] of [[0, 0], [1, 2.6]]) stroke(c, [[-7.4 + k, -4.4 + k * 0.3], [-4.2 + k * 0.8, -9.4 + k * 0.9], [1.4 + k * 0.3, -11.4 + k]], { w: 0.75, seed: s + 2 + i, alpha: 0.8 });
  stroke(c, [[3.4, -10.4], [2.2, -6.6], [4.4, -3.8], [3.4, 0.6]], { w: 0.8, seed: s + 5 });
  for (const [x, y, r] of [[-10.6, 2.2, 1.6], [10.4, 2, 1.9], [5.4, 3.4, 1.2]]) shape(c, oval(x, y, r, r * 0.8, s + 6 + x, 0.12, 7), { fill: '#7d7786', line: D, seed: s + 6 + x, shade: 0.35, hatch: 0 });
}

// Bóta d'aigua: dogues, dos cèrcols i l'aigua a ran de vora
function bota(c, s) {
  form(c, [[-5.6, 1, 1], [-7.4, -6], [-5.8, -13.4, 1], [5.8, -13.4, 1], [7.4, -6], [5.6, 1, 1]], { fill: T_CAIXA2, line: L, seed: s + 1, shade: 0.34, light: 0.14 }, () => {
    dark(c, [[-8, -14], [-3.2, -14], [-4, 2], [-8, 2]], 0.28);
    for (const x of [-3.4, 0, 3.4]) stroke(c, [[x, -13], [x * 1.25, -6], [x, 0.6]], { w: 0.4, seed: s + 2 + x, alpha: 0.6 });
  });
  for (const [i, y, w] of [[0, -10.6, 6.6], [1, -2.6, 6.6]]) {
    stroke(c, [[-w, y], [0, y + 1], [w, y]], { w: 1.7, seed: s + 6 + i, taper: false });
    stroke(c, [[-w, y], [0, y + 1], [w, y]], { w: 0.85, seed: s + 6 + i, color: '#8d8a96', taper: false });
  }
  shape(c, oval(0, -13.4, 5.9, 2.1, s + 8, 0.01, 14), { fill: '#2f6f86', line: L * 0.9, seed: s + 8, shade: 0, light: 0, hatch: 0 });
  stroke(c, [[-3.4, -13.8], [-0.6, -14.4], [2.4, -13.9]], { w: 0.7, seed: s + 9, color: '#a9e6ee' });
}

// Contrapès: un cilindre de llautó penjat d'una cadena. `avall`: a terra, amb el llum apagat
function pesDraw(c, s, avall) {
  const y = avall ? 0 : -7;
  stroke(c, [[0, -34], [0, y - 11]], { w: 1.3, seed: s, taper: false });
  for (let k = -33; k < y - 12; k += 2.4) stroke(c, [[-0.5, k], [0.5, k + 1.4]], { w: 0.7, seed: s + k, color: T_LLAUTO2, taper: false });
  form(c, [[-5.4, y - 10, 1], [5.4, y - 10, 1], [5.8, y - 0.6], [3, y + 1.4], [-3, y + 1.4], [-5.8, y - 0.6]], { fill: avall ? '#6f5a3e' : T_LLAUTO, line: L, seed: s + 1, shade: 0.34, light: 0.18 }, () => dark(c, [[-7, y - 11], [-2.4, y - 11], [-3, y + 2], [-7, y + 2]], 0.28));
  form(c, [[-3.4, y - 11.6, 1], [3.4, y - 11.6, 1], [5, y - 9.6, 1], [-5, y - 9.6, 1]], { fill: T_LLAUTO2, line: D, seed: s + 2, shade: 0.3, light: 0.2 });
  shape(c, oval(0, y - 5, 2.6, 2.6, s + 3, 0.01, 12), { fill: '#1c1418', line: D, seed: s + 3, shade: 0, light: 0, hatch: 0 });
  if (!avall) ember(c, 0, y - 5, 1.7, T_OLI, { hot: T_OLI2, halo: 4 });
}

export const SPRITES = {
  fanaler: { draw: fanaler, box: [-12, -29, 39, 33] },
  fanaler_bola: { draw: fanalerBola, box: [-12, -16, 24, 20] },
  guilla: { draw: guilla, box: [-18, -34, 31, 37] },
  guilla_bola: { draw: guillaBola, box: [-12, -17, 24, 21] },
  arna: { draw: arna, box: [-12, -29, 24, 32] },
  arna_bola: { draw: arnaBola, box: [-12, -17, 24, 21] },
  roc: { draw: roc, box: [-12, -28, 26, 31] },
  roc_bola: { draw: rocBola, box: [-12, -17, 24, 21] },
  cremallot: { draw: cremallot, box: [-13, -33, 29, 36] },
  cremallot_bola: { draw: cremallotBola, box: [-12, -17, 24, 21] },
  pescallunes: { draw: pescallunes, box: [-14, -31, 38, 34] },
  pescallunes_bola: { draw: pescallunesBola, box: [-12, -17, 24, 21] },
  foguera: { draw: foguera, box: [-22, -30, 44, 36] },
  tenda: { draw: tenda, box: [-18, -24, 36, 28] },
  tronc: { draw: tronc, box: [-13, -11, 26, 14] },
  caixes: { draw: caixes, box: [-12, -20, 25, 23] },
  cartell: { draw: cartell, box: [-10, -20, 22, 23] },
  rata: { draw: rata, box: [-14, -22, 27, 25] },
  ratpenat: { draw: ratpenat, box: [-15, -21, 30, 25] },
  ull: { draw: ull, box: [-10, -21, 20, 25] },
  llot: { draw: llot, box: [-12, -21, 24, 25] },
  calavera: { draw: calavera, box: [-10, -27, 20, 28] },
  banyut: { draw: banyut, box: [-15, -27, 30, 32] },
  guardia: { draw: guardia, box: [-13, -31, 29, 35] },
  taut: { draw: taut, box: [-13, -27, 27, 31] },
  mosquit: { draw: mosquit, box: [-13, -26, 28, 29] },
  trito: { draw: trito, box: [-14, -25, 27, 29] },
  caliu: { draw: caliu, box: [-12, -24, 23, 28] },
  braser: { draw: braser, box: [-14, -31, 28, 35] },
  gripau: { draw: gripau, box: [-12, -17, 24, 21] },
  bolet: { draw: bolet, box: [-16, -25, 32, 29] },
  cargol: { draw: cargol, box: [-12, -19, 27, 23] },
  bomba: { draw: bomba, box: [-14, -27, 28, 30] },
  espinos: { draw: (c, s) => espinosDraw(c, s, false), box: [-12, -18, 24, 21] },
  espinos_fora: { draw: (c, s) => espinosDraw(c, s, true), box: [-19, -27, 38, 30] },
  mirall: { draw: (c, s) => mirallDraw(c, s, false), box: [-14, -26, 28, 30] },
  mirall_baix: { draw: (c, s) => mirallDraw(c, s, true), box: [-14, -26, 28, 30] },
  prisma: { draw: prisma, box: [-13, -27, 26, 30] },
  reflex: { draw: reflex, box: [-13, -24, 26, 28] },
  diapaso: { draw: diapaso, box: [-13, -31, 26, 34] },
  drusa: { draw: drusa, box: [-11, -17, 22, 20] },
  corda: { draw: corda, box: [-14, -30, 27, 33] },
  cucut: { draw: (c, s) => cucutDraw(c, s, false), box: [-12, -25, 24, 29] },
  cucut_fora: { draw: (c, s) => cucutDraw(c, s, true), box: [-12, -28, 34, 32] },
  engranatge: { draw: engranatge, box: [-14, -26, 28, 29] },
  sorra: { draw: sorra, box: [-11, -30, 22, 33] },
  pendol: { draw: pendol, box: [-12, -39, 24, 43] },
  cucut_rei: { draw: (c, s) => cucutRei(c, s, false, false), box: [-22, -51, 44, 56] },
  cucut_rei_fora: { draw: (c, s) => cucutRei(c, s, true, false), box: [-22, -51, 58, 56] },
  cucut_rei2: { draw: (c, s) => cucutRei(c, s, false, true), box: [-22, -51, 44, 56] },
  cucut_rei2_fora: { draw: (c, s) => cucutRei(c, s, true, true), box: [-22, -51, 58, 56] },
  sol: { draw: (c, s) => besso(c, s, false, false, false), box: [-21, -53, 42, 58] },
  sol_despert: { draw: (c, s) => besso(c, s, false, true, false), box: [-21, -53, 46, 58] },
  sol2: { draw: (c, s) => besso(c, s, false, false, true), box: [-21, -53, 42, 58] },
  sol2_despert: { draw: (c, s) => besso(c, s, false, true, true), box: [-21, -53, 46, 58] },
  lluna: { draw: (c, s) => besso(c, s, true, false, false), box: [-21, -53, 42, 58] },
  lluna_desperta: { draw: (c, s) => besso(c, s, true, true, false), box: [-25, -53, 46, 58] },
  lluna2: { draw: (c, s) => besso(c, s, true, false, true), box: [-21, -53, 42, 58] },
  lluna2_desperta: { draw: (c, s) => besso(c, s, true, true, true), box: [-25, -53, 46, 58] },
  bronze: { draw: bronze, box: [-15, -37, 30, 42] },
  rellotger: { draw: (c, s) => rellotger(c, s, false), box: [-25, -63, 50, 69] },
  rellotger2: { draw: (c, s) => rellotger(c, s, true), box: [-25, -65, 50, 71] },
  roda: { draw: rodaDraw, box: [-18, -18, 36, 36], still: true },
  enterramorts: { draw: enterramorts, box: [-13, -33, 36, 40] },
  aranya: { draw: aranya, box: [-16, -23, 32, 27] },
  follet: { draw: follet, box: [-18, -32, 36, 38] },
  runa: { draw: runa, box: [-14, -17, 28, 23] },
  bota: { draw: bota, box: [-11, -18, 22, 22] },
  pes: { draw: (c, s) => pesDraw(c, s, false), box: [-10, -36, 20, 40] },
  pes_avall: { draw: (c, s) => pesDraw(c, s, true), box: [-10, -36, 20, 40] },
  campana: { draw: campana, box: [-23, -33, 46, 38] },
  flor: { draw: flor, box: [-17, -34, 34, 38] },
  forjador: { draw: forjador, box: [-25, -34, 48, 38] },
  // Els caps a la segona fase
  campana2: { draw: (c, s) => campana(c, s, true), box: [-23, -33, 46, 38] },
  flor2: { draw: (c, s) => flor(c, s, 1), box: [-21, -38, 42, 42] },
  flor2_tancada: { draw: (c, s) => flor(c, s, 2), box: [-17, -34, 34, 38] },
  forjador2: { draw: (c, s) => forjador(c, s, true), box: [-25, -39, 48, 43] },
  mirallera: { draw: (c, s) => mirallera(c, s, 0), box: [-27, -41, 53, 47] },
  mirallera_baixa: { draw: (c, s) => mirallera(c, s, 1), box: [-27, -41, 53, 47] },
  mirallera2: { draw: (c, s) => mirallera(c, s, 2), box: [-27, -41, 53, 47] },
  mirallera2_esquerdada: { draw: (c, s) => mirallera(c, s, 3), box: [-27, -41, 53, 47] },
  mirallera2_baixa: { draw: (c, s) => mirallera(c, s, 4), box: [-27, -41, 53, 47] },
  apagallums: { draw: (c, s) => apagallums(c, s, 0), box: [-26, -57, 52, 63] },
  apagallums_clar: { draw: (c, s) => apagallums(c, s, 1), box: [-26, -57, 52, 63] },
  apagallums2: { draw: (c, s) => apagallums(c, s, 2), box: [-28, -58, 56, 64] },
  apagallums2_clar: { draw: (c, s) => apagallums(c, s, 3), box: [-28, -58, 56, 64] },
  fanal: { draw: (c, s) => fanalPeu(c, s, false), box: [-9, -35, 18, 39] },
  fanal_ences: { draw: (c, s) => fanalPeu(c, s, true), box: [-17, -35, 34, 39] },
  bolet_salt: { draw: boletSalt, box: [-15, -21, 30, 24] },
  punxes: { draw: (c, s) => punxesDraw(c, s, 0), box: [-12, -12, 24, 22] },
  punxes_mig: { draw: (c, s) => punxesDraw(c, s, 1), box: [-12, -12, 24, 22] },
  punxes_fora: { draw: (c, s) => punxesDraw(c, s, 2), box: [-12, -14, 24, 24] },
  roca: { draw: roca, box: [-12, -15, 24, 21] },
  columna: { draw: columna, box: [-11, -28, 22, 34] },
  mur: { draw: mur, box: [-29, -20, 58, 26] },
  mur_dret: { draw: murDret, box: [-9, -36, 18, 59] },
  cristall: { draw: cristall, box: [-17, -24, 34, 34] },
  gerra: { draw: gerra, box: [-9, -16, 18, 20] },
  cofre: { draw: cofre, box: [-12, -17, 24, 21] },
  cofre_obert: { draw: cofreObert, box: [-18, -27, 36, 31] },
  font: { draw: (c, s) => fontDraw(c, s, true), box: [-20, -29, 40, 33] },
  font_seca: { draw: (c, s) => fontDraw(c, s, false), box: [-13, -13, 26, 17] },
  altar: { draw: (c, s) => altar(c, s, true), box: [-21, -38, 42, 43] },
  altar_usat: { draw: (c, s) => altar(c, s, false), box: [-13, -17, 26, 21] },
  esquerda: { draw: (c, s) => esquerda(c, s, false), box: [-12, -19, 24, 24] },
  esquerda_tocada: { draw: (c, s) => esquerda(c, s, true), box: [-17, -24, 34, 31] },
  mercader: { draw: mercader, box: [-16, -28, 31, 32] },
  porta: { draw: porta, box: [-16, -25, 32, 28] },
  reixa: { draw: reixa, box: [-12, -20, 24, 23] },
};

// ---------- Retrats ----------
// Un retrat il·lustrat de cada heroi: un fons propi, claror i la figura gran.
// Es dibuixa en un full de PORTRAIT.w × PORTRAIT.h unitats.

export const PORTRAIT = { w: 64, h: 84 };
const BACK = '#2a2933'; // siluetes del fons, només una mica més clares que la tinta
const BACK2 = '#1c1b22';

// Cripta: un arc de pedra amb la porta fosca
function fonsArc(c, s) {
  shape(c, [[7, 86, 1], [7, 36], [12, 22], [32, 12], [52, 22], [57, 36], [57, 86, 1]], { fill: BACK, line: 0.7, seed: s + 1, shade: 0.3, light: 0.05, brush: 0, hatch: 0 });
  shape(c, [[16, 86, 1], [16, 40], [21, 29], [32, 23], [43, 29], [48, 40], [48, 86, 1]], { fill: '#111016', line: 0.6, seed: s + 2, shade: 0, light: 0, brush: 0 });
  for (const [x1, y1, x2, y2] of [[7, 50, 16, 50], [48, 46, 57, 46], [7, 64, 16, 64], [48, 60, 57, 60], [11, 28, 18, 34], [46, 34, 53, 28], [26, 13.5, 27, 23.5], [38, 23.5, 39, 13.5]]) stroke(c, [[x1, y1], [x2, y2]], { w: 0.45, seed: s + x1 + y1, alpha: 0.7, taper: false });
}

// Bosc mort: troncs i branques nues
function fonsBosc(c, s) {
  const tree = (x, top, w, lean, k) => {
    shape(c, [[x - w, 86, 1], [x - w * 0.7 + lean * 0.4, 50], [x - w * 0.3 + lean, top, 1], [x + w * 0.5 + lean, top + 6], [x + w * 0.8 + lean * 0.4, 52], [x + w, 86, 1]], { fill: BACK, line: 0.6, seed: s + k, shade: 0.3, light: 0, brush: 0, hatch: 0 });
    stroke(c, [[x + lean * 0.6, top + 14], [x + lean + 7 * (k % 2 ? 1 : -1), top + 6], [x + lean + 11 * (k % 2 ? 1 : -1), top - 3]], { w: 1.3, seed: s + k + 5, color: BACK });
    stroke(c, [[x + lean * 0.5, top + 24], [x + lean - 6 * (k % 2 ? 1 : -1), top + 15], [x + lean - 8 * (k % 2 ? 1 : -1), top + 7]], { w: 1.1, seed: s + k + 9, color: BACK });
  };
  tree(10, 8, 4.4, 3, 1);
  tree(52, 2, 5.2, -4, 2);
  tree(33, 18, 2.6, 1, 3);
}

// Nit: una lluna grossa i quatre estels
function fonsLluna(c, s) {
  glow(c, 32, 32, 34, '#8f8aa2', 0.16);
  shape(c, oval(32, 32, 21, 21, s + 1, 0.015, 16), { fill: '#34323f', line: 0.6, seed: s + 1, shade: 0.35, light: 0.12, brush: 0, hatch: 0 });
  for (const [x, y, r] of [[24, 24, 3.2], [40, 38, 4.4], [37, 22, 1.8], [25, 40, 2.2]]) shape(c, oval(x, y, r, r * 0.9, s + x, 0.06, 9), { fill: '#2b2a35', line: 0.35, seed: s + x, shade: 0, light: 0, brush: 0 });
  for (const [x, y] of [[7, 12], [56, 8], [58, 30], [5, 44], [12, 28]]) ember(c, x, y, 0.42, '#b9b4cc', { hot: '#ffffff', slit: 1, halo: 2.6 });
}

// Muntanya: pedres dretes i una carena al fons
function fonsPedres(c, s) {
  shape(c, [[-2, 86, 1], [-2, 46], [12, 30, 1], [24, 44], [38, 26, 1], [52, 42], [66, 32], [66, 86, 1]], { fill: BACK2, line: 0.5, seed: s + 1, shade: 0.2, light: 0, brush: 0, hatch: 0 });
  shape(c, [[1, 86, 1], [2, 38, 1], [7, 27, 1], [13, 32, 1], [14, 86, 1]], { fill: '#211f27', line: 0.65, seed: s + 2, shade: 0.35, light: 0.04, brush: 0, step: 0.9, hatch: 0 });
  shape(c, [[50, 86, 1], [51, 26, 1], [57, 16, 1], [63, 22, 1], [63, 86, 1]], { fill: '#211f27', line: 0.65, seed: s + 3, shade: 0.35, light: 0.04, brush: 0, step: 0.9, hatch: 0 });
  stroke(c, [[6, 40], [8, 50], [6.4, 58]], { w: 0.45, seed: s + 4, alpha: 0.7 });
  stroke(c, [[56, 28], [58.4, 40], [56.6, 50]], { w: 0.45, seed: s + 5, alpha: 0.7 });
}

// Fornícula: una lleixa de pedra amb espelmes mig foses
function fonsEspelmes(c, s) {
  shape(c, [[8, 86, 1], [8, 32], [14, 19], [32, 11], [50, 19], [56, 32], [56, 86, 1]], { fill: '#111016', line: 0.6, seed: s + 1, shade: 0, light: 0, brush: 0 });
  shape(c, [[1, 57, 1], [63, 57, 1], [63, 61.5, 1], [1, 61.5, 1]], { fill: BACK, line: 0.6, seed: s + 2, shade: 0.3, light: 0.05, brush: 0, hatch: 0 });
  for (const [x, h, w] of [[12, 17, 3], [20.5, 9, 2.4], [46, 21, 3.2], [54, 12, 2.6]]) {
    shape(c, [[x - w, 57, 1], [x - w, 57 - h], [x - w * 0.3, 57 - h - 1.4], [x + w, 57 - h + 0.6], [x + w, 57, 1]], { fill: BACK, line: 0.5, seed: s + x, shade: 0.3, light: 0.06, brush: 0, hatch: 0 });
    stroke(c, [[x - w * 0.5, 57 - h + 1], [x - w * 0.6, 57 - h + 5]], { w: 0.4, seed: s + x + 1, alpha: 0.6 });
    ember(c, x, 57 - h - 4, 0.75, '#6fa9bb', { hot: '#dff6ff', slit: 1.7, halo: 3.2 });
  }
}

// Estany de nit: la lluna, l'aigua quieta i les bogues
function fonsEstany(c, s) {
  glow(c, 12, 15, 20, '#8f9ac2', 0.2);
  shape(c, oval(12, 15, 7.5, 7.5, s + 1, 0.015, 14), { fill: '#3a3c52', line: 0.5, seed: s + 1, shade: 0.3, light: 0.15, brush: 0, hatch: 0 });
  for (const [x, y, r] of [[9.5, 13, 1.4], [14.5, 18, 2], [13.5, 11.5, 0.9]]) shape(c, oval(x, y, r, r * 0.9, s + x, 0.06, 8), { fill: '#30324a', line: 0.3, seed: s + x, shade: 0, light: 0, brush: 0 });
  for (const [y, x0, x1] of [[58, 3, 30], [61, 24, 61], [64.5, 5, 40], [68, 28, 62]]) stroke(c, [[x0, y], [x1, y]], { w: 0.5, seed: s + y, color: '#474a66', alpha: 0.7 });
  for (const [y, w] of [[57.5, 7], [60.5, 5.4], [63.5, 3.8], [66.5, 2.2]]) stroke(c, [[12 - w, y], [12 + w, y]], { w: 0.7, seed: s + y + 3, color: '#8f9ac2', alpha: 0.35, taper: true });
  for (const [x, top, lean, k] of [[5, 30, 2, 1], [9.5, 39, -1.5, 2], [58, 28, -2.5, 3], [53.5, 40, 1.5, 4], [61, 44, -1, 5]]) {
    stroke(c, [[x, 86], [x + lean * 0.5, 62], [x + lean, top]], { w: 0.9, seed: s + k, color: BACK, taper: false });
    shape(c, oval(x + lean, top + 4, 1.35, 4.2, s + k + 9, 0.04, 9), { fill: BACK, line: 0.4, seed: s + k + 9, shade: 0.3, light: 0, brush: 0, hatch: 0 });
  }
}

const RETRATS = {
  fanaler: { fons: fonsArc, llum: PAL.spirit, scale: 2.25, x: 25, y: 76, lx: 54, ly: 42 },
  guilla: { fons: fonsBosc, llum: PAL.spirit, scale: 2.15, x: 36, y: 76, lx: 16, ly: 22 },
  arna: { fons: fonsLluna, llum: '#9a94c4', scale: 2.3, x: 32, y: 74, lx: 32, ly: 38 },
  roc: { fons: fonsPedres, llum: '#8aa07a', scale: 2.4, x: 32, y: 77, lx: 34, ly: 44 },
  cremallot: { fons: fonsEspelmes, llum: PAL.spirit, scale: 2.2, x: 29, y: 76, lx: 30, ly: 23 },
  pescallunes: { fons: fonsEstany, llum: PAL.spirit, scale: 2.05, x: 26, y: 76, lx: 55, ly: 40 },
};
// El mateix, quan el personatge és una il·lustració
const RETRATS_IMATGE = {
  fanaler: { scale: 2.2, x: 25, y: 76, lx: 55, ly: 46 },
  guilla: { scale: 1.98, x: 32.5, y: 76, lx: 56, ly: 40 },
  arna: { llum: '#a98be0', scale: 2.02, x: 31.5, y: 76, lx: 32, ly: 36 },
  roc: { scale: 2.02, x: 32, y: 77, lx: 34, ly: 40 },
  cremallot: { scale: 1.95, x: 30, y: 76, lx: 28, ly: 22 },
};

export const hasPortrait = (id) => !!RETRATS[id];

export function portrait(c, id, seed = 11) {
  const { w, h } = PORTRAIT;
  const d = { ...(RETRATS[id] || RETRATS.fanaler), ...(SPRITES[id] && SPRITES[id].still ? RETRATS_IMATGE[id] : null) };
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  // Fons de tinta, una mica més clar a dalt
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1f1e26');
  g.addColorStop(1, '#0e0d12');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  d.fons(c, seed);
  // Claror del personatge
  glow(c, d.lx, d.ly, 44, d.llum, 0.3);
  // Terra: una franja fosca amb la vora a tinta i quatre herbes
  shape(c, [[-2, 88, 1], [-2, 76], [14, 74.4], [34, 75.6], [50, 74.2], [66, 75.6], [66, 88, 1]], { fill: '#15141a', line: 0.7, seed: seed + 3, shade: 0.3, light: 0, brush: 0, hatch: 0 });
  const R = rng(seed * 13 + id.length);
  for (let i = 0; i < 7; i++) {
    const x = 3 + R() * 58;
    const y = 76.5 + R() * 5;
    stroke(c, [[x, y], [x + (R() - 0.5) * 2.4, y - 1.6 - R() * 2.4]], { w: 0.4, seed: seed + i, alpha: 0.75 });
  }
  // Ombra a terra i la figura
  c.fillStyle = 'rgba(5,4,8,0.5)';
  c.beginPath();
  c.ellipse(d.x + 1, 77, 8.5 * d.scale, 1.5 * d.scale, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(d.x, d.y);
  c.scale(d.scale, d.scale);
  SPRITES[id].draw(c, seed);
  c.restore();
  // Volves de llum
  for (let i = 0; i < 6; i++) ember(c, 4 + R() * 56, 8 + R() * 60, 0.3 + R() * 0.3, d.llum, { hot: '#ffffff', slit: 1, halo: 2.4 });
  // Vinyeta i ratllat de les cantonades, com en un gravat
  const v = c.createRadialGradient(w / 2, h * 0.52, h * 0.3, w / 2, h * 0.52, h * 0.78);
  v.addColorStop(0, 'rgba(6,5,9,0)');
  v.addColorStop(1, 'rgba(6,5,9,0.8)');
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const t = 3 + i * 2.6;
    stroke(c, [[0, t], [t, 0]], { w: 0.4, seed: seed + 20 + i, alpha: 0.55, taper: false });
    stroke(c, [[w, h - t], [w - t, h]], { w: 0.4, seed: seed + 40 + i, alpha: 0.55, taper: false });
  }
  // Marc a tinta, amb un fil clar per dins
  shape(c, [[2.1, 2.1, 1], [w - 2.1, 2.1, 1], [w - 2.1, h - 2.1, 1], [2.1, h - 2.1, 1]], { fill: null, line: 0.35, seed: seed + 60, stroke: '#5a5763', amp: 0.08, passes: 1 });
  shape(c, [[0.7, 0.7, 1], [w - 0.7, 0.7, 1], [w - 0.7, h - 0.7, 1], [0.7, h - 0.7, 1]], { fill: null, line: 1.5, seed: seed + 61, amp: 0.1 });
  c.restore();
}

// L'acabat dels personatges, igual per a tots: contorn de fora gruixut, ombra a baix a l'esquerra
// i una vora de llum a dalt a la dreta, del color de la llum de cadascun.
const VORA = {
  roc: '#8ee8c8', arna: '#c9a6ff', mercader: '#ffd27a', braser: '#9dff8a', reflex: '#ff9be4',
  apagallums: '#a9c4ff', apagallums_clar: '#ffd9a0', apagallums2: '#a9c4ff', apagallums2_clar: '#ffd9a0',
};
for (const h of ['fanaler', 'guilla', 'cremallot', 'pescallunes']) VORA[h] = '#7fe6ff';
for (const h of ['mirall', 'mirall_baix', 'prisma', 'diapaso', 'mirallera', 'mirallera_baixa', 'mirallera2', 'mirallera2_esquerdada', 'mirallera2_baixa']) VORA[h] = '#d9b0ff';
for (const h of ['rata', 'ratpenat', 'ull', 'llot', 'calavera', 'banyut', 'guardia', 'taut', 'mosquit', 'trito', 'caliu', 'gripau', 'bolet', 'cargol', 'bomba', 'espinos', 'espinos_fora', 'campana', 'campana2', 'flor', 'flor2', 'flor2_tancada', 'forjador', 'forjador2']) VORA[h] = '#ffb27d';
for (const h of ['corda', 'cucut', 'cucut_fora', 'engranatge', 'sorra', 'pendol', 'cucut_rei', 'cucut_rei_fora', 'cucut_rei2', 'cucut_rei2_fora', 'rellotger', 'rellotger2', 'sol', 'sol_despert', 'sol2', 'sol2_despert']) VORA[h] = '#ffd890';
// Els objectes agafen la llum de la sala on són (`setLlum`), amb una vora més suau i el contorn més prim
const COSES = new Set(['roca', 'columna', 'mur', 'mur_dret', 'gerra', 'cofre', 'cofre_obert', 'font', 'font_seca', 'altar', 'altar_usat', 'bota', 'runa', 'tenda', 'caixes', 'tronc', 'cartell', 'bolet_salt', 'fanal', 'fanal_ences', 'esquerda', 'pes', 'bronze', 'porta', 'drusa']);
VORA.cristall = '#ffd0a0';
let llum = '#cfd8ea';
export const setLlum = (color) => {
  if (color === llum) return;
  llum = color;
  for (const key of [...cache.keys()]) if (COSES.has(key.split('|')[0])) cache.delete(key);
};
VORA.enterramorts = '#a8f0a0';
VORA.aranya = '#ff9a5c';
for (const h of ['lluna', 'lluna_desperta', 'lluna2', 'lluna2_desperta']) VORA[h] = '#b9d4ff';
for (const h of ['fanaler', 'guilla', 'arna', 'roc', 'cremallot', 'pescallunes']) VORA[`${h}_bola`] = VORA[h];
const MARGE = 1; // espai de més al voltant perquè hi càpiga el contorn

function canvas(w, h) {
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

// Omple d'un color tot el que ja hi ha dibuixat
function plain(c, color) {
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
}

function finish(cv, k, color, soft = false) {
  const w = cv.width;
  const h = cv.height;
  const layer = () => canvas(w, h).getContext('2d');
  const around = (c, img, r, n = 12) => {
    for (let i = 0; i < n; i++) c.drawImage(img, Math.cos((i * 2 * Math.PI) / n) * r, Math.sin((i * 2 * Math.PI) / n) * r);
  };
  // El cos, sense les clarors
  const body = layer();
  body.drawImage(cv, 0, 0);
  const img = body.getImageData(0, 0, w, h);
  const px = img.data;
  // Les llums (flames, ulls, vidres encesos) es guarden a part per tornar-les a posar netes a sobre
  const lit = new ImageData(new Uint8ClampedArray(px), w, h);
  for (let i = 3; i < px.length; i += 4) {
    const hi = Math.max(px[i - 3], px[i - 2], px[i - 1]);
    const lo = Math.min(px[i - 3], px[i - 2], px[i - 1]);
    lit.data[i] = px[i] > 190 ? Math.min(255, Math.max(0, hi - 200) * 8) * Math.min(1, Math.max(0, hi - lo - 70) / 40) : 0;
    px[i] = px[i] > 190 ? 255 : px[i] > 150 ? (px[i] - 150) * 6 : 0;
  }
  body.putImageData(img, 0, 0);
  const lights = layer();
  lights.putImageData(lit, 0, 0);
  // Fora del cos: serveix per encongir-lo
  const out = layer();
  out.fillStyle = '#000';
  out.fillRect(0, 0, w, h);
  out.globalCompositeOperation = 'destination-out';
  out.drawImage(body.canvas, 0, 0);

  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  // Volum: ombra tova al costat contrari de la llum
  const shade = layer();
  shade.drawImage(body.canvas, 0, 0);
  shade.globalCompositeOperation = 'destination-out';
  shade.globalAlpha = 0.32;
  for (let i = 1; i <= 5; i++) shade.drawImage(body.canvas, i * 0.87 * k, -i * 0.7 * k);
  shade.globalAlpha = 1;
  plain(shade, '#0a0712');
  c.globalAlpha = 0.62;
  c.drawImage(shade.canvas, 0, 0);
  // Vora de llum: una línia neta just a dins del contorn
  const inner = layer();
  inner.drawImage(body.canvas, 0, 0);
  inner.globalCompositeOperation = 'destination-out';
  around(inner, out.canvas, 0.8 * k, 12);
  const rim = layer();
  rim.drawImage(inner.canvas, 0, 0);
  rim.globalCompositeOperation = 'destination-out';
  rim.drawImage(inner.canvas, -0.62 * k, 0.5 * k);
  plain(rim, color);
  c.globalCompositeOperation = 'color-dodge'; // aclareix la pintura i deixa negres les línies i les cares a l'ombra
  c.globalAlpha = soft ? 0.5 : 0.62;
  c.drawImage(rim.canvas, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 0.9;
  c.drawImage(lights.canvas, 0, 0);
  // Contorn de fora: només engreixa les formes plenes; les línies fines (antenes, fils) es queden fines
  const core = layer();
  core.drawImage(body.canvas, 0, 0);
  core.globalCompositeOperation = 'destination-out';
  around(core, out.canvas, 0.6 * k, 10);
  plain(core, INK);
  c.globalCompositeOperation = 'destination-over';
  c.globalAlpha = 1;
  // (en dues passades: surt igual de rodó amb menys feina)
  const fat = layer();
  around(fat, core.canvas, (soft ? 0.3 : 0.55) * k, 8);
  around(c, fat.canvas, (soft ? 0.4 : 0.7) * k, 10);
}

const cache = new Map();
export const BOIL = 3;

// Retorna un canvas amb el sprite ja dibuixat a l'escala demanada (variant = "bullit" del traç).
export function sprite(name, scale, variant = 0) {
  if (SPRITES[name].still) variant = 0;
  const cosa = COSES.has(name);
  const key = `${name}|${scale}|${variant}${cosa ? llum : ''}`;
  let s = cache.get(key);
  if (s) return s;
  const def = SPRITES[name];
  const rim = cosa ? llum : def.still ? null : VORA[name];
  const m = rim ? MARGE : 0;
  const [bx, by, bw, bh] = [def.box[0] - m, def.box[1] - m, def.box[2] + m * 2, def.box[3] + m * 2];
  const cv = canvas(Math.ceil(bw * scale), Math.ceil(bh * scale));
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.translate(-bx, -by);
  def.draw(c, 11 + variant * 101);
  if (rim) finish(cv, scale, rim, cosa);
  s = { cv, ox: -bx, oy: -by, w: bw, h: bh };
  cache.set(key, s);
  return s;
}

// Els altres traços del «bullit» es preparen a estones, d'un en un; mentrestant es fa servir el primer
const queue = new Map();
let busy = false;
function next() {
  const [key, job] = queue.entries().next().value || [];
  if (!key) {
    busy = false;
    return;
  }
  queue.delete(key);
  sprite(...job);
  setTimeout(next, 40);
}
// Demana que es prepari un dibuix de fons, quan hi hagi un moment
export function prepare(name, scale, variant = 0) {
  const key = `${name}|${scale}|${variant}${COSES.has(name) ? llum : ''}`;
  if (cache.has(key)) return true;
  queue.set(key, [name, scale, variant]);
  if (!busy) {
    busy = true;
    setTimeout(next, 40);
  }
  return false;
}
function ready(name, scale, variant) {
  return variant && !SPRITES[name].still && prepare(name, scale, variant) ? variant : 0;
}

const masks = new Map();
// Silueta d'un sprite en un sol color (per als centelleigs d'impacte).
// Silueta d'un dibuix, d'un sol color. `hard`: només el cos, sense els halos de llum (per als contorns)
function mask(name, scale, variant, color, hard = false) {
  if (SPRITES[name].still) variant = 0;
  const key = `${name}|${scale}|${variant}|${color}|${hard ? 1 : 0}`;
  let m = masks.get(key);
  if (m) return m;
  const s = sprite(name, scale, variant);
  const cv = canvas(s.cv.width, s.cv.height);
  const c = cv.getContext('2d');
  c.drawImage(s.cv, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, cv.width, cv.height);
  if (hard) {
    const img = c.getImageData(0, 0, cv.width, cv.height);
    const px = img.data;
    for (let i = 3; i < px.length; i += 4) px[i] = px[i] > 170 ? 255 : 0;
    c.putImageData(img, 0, 0);
  }
  m = { cv };
  masks.set(key, m);
  return m;
}

export function clearSprites() {
  cache.clear();
  queue.clear();
  masks.clear();
}

// Dibuixa un sprite al món (unitats lògiques), amb gir i deformació opcionals.
export function drawSprite(ctx, name, x, y, o = {}) {
  const { scale = 1, flip = false, sx = 1, sy = 1, rot = 0, alpha = 1, res = 6, pivotY = 0, tint = null, tintA = 0, outline = null, lean = 0 } = o;
  const variant = ready(name, res, o.variant || 0);
  const s = sprite(name, res, variant);
  ctx.save();
  ctx.translate(x, y + pivotY);
  if (rot) ctx.rotate(rot);
  if (lean) ctx.transform(1, 0, -lean, 1, 0, 0); // els peus no es mouen: el cap es decanta
  ctx.scale((flip ? -1 : 1) * scale * sx, scale * sy);
  ctx.translate(0, -pivotY);
  ctx.globalAlpha *= alpha;
  if (outline) {
    // Contorn de color: la silueta, repetida al voltant, per sota del dibuix
    const m = mask(name, res, variant, outline, true).cv;
    const d = 0.62;
    for (let i = 0; i < 8; i++) ctx.drawImage(m, -s.ox + Math.cos((i * Math.PI) / 4) * d, -s.oy + Math.sin((i * Math.PI) / 4) * d, s.w, s.h);
  }
  ctx.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
  if (tint && tintA > 0.01) {
    ctx.globalAlpha *= Math.min(1, tintA);
    ctx.drawImage(mask(name, res, variant, tint).cv, -s.ox, -s.oy, s.w, s.h);
  }
  ctx.restore();
}

export { INK, shape, stroke, ember, glow, oval, curve, paint, ink, rng, trace, withAlpha };
