// marcs.js — els marcs pintats de les targetes, un per raresa. Són tots en una imatge (assets/art/marcs.webp), feta amb
// art/marcs.py. Cada un es talla en nou trossos: les cantonades no canvien de mida, i els costats repeteixen el tram del mig.
import { MARCS, COSTAT, CANTO, VORA, K } from './taula-marcs.js';
import { imatge } from './imatges.js';

const TRAM = COSTAT - 2 * CANTO;
const SEGUITS = ['espines', 'trena']; // aquests són una trena i es repeteixen tal com són; als altres, un tram de cada dos va al revés i així no es veu cap junta
const MIDA = 1.42; // unitats de pantalla per cada unitat de la maqueta
const DINS = 1.8; // per on passa el mig del llistó, cap endins de la vora de la targeta
export const FORA = (VORA - DINS) * MIDA; // què sobresurt de la targeta, en unitats de pantalla

export const marcAPunt = () => !!imatge('marcs');

// Quants trams hi caben. Si van alternats n'hi ha d'haver un nombre senar, perquè l'últim lligui amb la cantonada.
const trams = (llarg, seguit) => (seguit ? Math.max(1, Math.round(llarg / TRAM)) : Math.max(1, 2 * Math.round((llarg / TRAM - 1) / 2) + 1));

// Pinta el marc `id` en un rectangle de w x h (amb el que sobresurt i tot). `u`: píxels del llenç per unitat de pantalla.
export function pintaMarc(c, id, w, h, u) {
  const im = imatge('marcs');
  if (!im) return;
  const x = MARCS.indexOf(id) * COSTAT;
  const e = MIDA * u;
  const W = w / e;
  const H = h / e;
  const q = Math.min(CANTO, W / 2, H / 2); // en una targeta molt petita, les cantonades s'arronsen
  const seguit = SEGUITS.includes(id);
  // Un tros de la imatge [sx, sy, sw, sh] a [dx, dy, dw, dh], tot en unitats de la maqueta; `gx`, `gy`: del revés
  const tros = (sx, sy, sw, sh, dx, dy, dw, dh, gx = false, gy = false) => {
    const X = Math.round(dx * e);
    const Y = Math.round(dy * e);
    const R = Math.round((dx + dw) * e);
    const B = Math.round((dy + dh) * e);
    if (R <= X || B <= Y) return;
    c.save();
    c.translate(gx ? R : X, gy ? B : Y);
    c.scale(gx ? -1 : 1, gy ? -1 : 1);
    c.drawImage(im, (x + sx) * K, sy * K, sw * K, sh * K, 0, 0, R - X, B - Y);
    c.restore();
  };
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  const n = trams(W - 2 * q, seguit);
  const pas = (W - 2 * q) / n;
  for (let i = 0; i < n; i++) {
    const g = !seguit && i % 2 === 1;
    tros(CANTO, 0, TRAM, CANTO, q + i * pas, 0, pas, q, g);
    tros(CANTO, COSTAT - CANTO, TRAM, CANTO, q + i * pas, H - q, pas, q, g);
  }
  const m = trams(H - 2 * q, seguit);
  const salt = (H - 2 * q) / m;
  for (let i = 0; i < m; i++) {
    const g = !seguit && i % 2 === 1;
    tros(0, CANTO, CANTO, TRAM, 0, q + i * salt, q, salt, false, g);
    tros(COSTAT - CANTO, CANTO, CANTO, TRAM, W - q, q + i * salt, q, salt, false, g);
  }
  for (const [sx, dx] of [[0, 0], [COSTAT - CANTO, W - q]]) for (const [sy, dy] of [[0, 0], [COSTAT - CANTO, H - q]]) tros(sx, sy, CANTO, CANTO, dx, dy, q, q);
}
