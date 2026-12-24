// icons.js — les icones del joc. Són totes en una sola imatge (assets/art/icones.webp), feta amb art/icones.py; aquí se'n
// treu la casella que toca, a la mida que es demana. Una icona ocupa sempre un quadrat, amb el dibuix al mig.
import { ICONES, COSTAT, COLS } from './taula-icones.js';
import { imatge } from './imatges.js';

const LLOC = Object.fromEntries(ICONES.map((n, i) => [n, i]));
const MIRALL = { fletxa_e: 'fletxa_d' }; // les que són una altra vista de cara al mirall
const cache = new Map();
const nua = (name) => name.replace('+', '');

export const hasIcon = (name) => (MIRALL[nua(name)] || nua(name)) in LLOC;

function llenc(w) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, w);
  const cv = document.createElement('canvas');
  cv.width = cv.height = w;
  return cv;
}

// La casella reduïda a `size`. Es redueix a meitats, que així el dibuix no perd la línia quan és petit.
function redueix(im, i, size) {
  let font = im;
  let x = (i % COLS) * COSTAT;
  let y = Math.floor(i / COLS) * COSTAT;
  let w = COSTAT;
  for (;;) {
    const nou = w / 2 >= size ? w / 2 : size;
    const cv = llenc(nou);
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(font, x, y, w, w, 0, 0, nou, nou);
    if (nou === size) return cv;
    font = cv;
    x = y = 0;
    w = nou;
  }
}

// La icona `name` en un llenç de px × px. Un «+» al final hi posa la creu daurada del nivell 2.
export function icon(name, px) {
  const size = Math.max(8, Math.round(px));
  const key = `${name}|${size}`;
  let cv = cache.get(key);
  if (cv) return cv;
  const im = imatge('icones');
  if (!im) return llenc(size);
  const n = nua(name);
  cv = redueix(im, LLOC[MIRALL[n] || n], size);
  if (MIRALL[n]) {
    const m = llenc(size);
    const c = m.getContext('2d');
    c.translate(size, 0);
    c.scale(-1, 1);
    c.drawImage(cv, 0, 0);
    cv = m;
  }
  if (name.endsWith('+')) {
    const w = Math.round(size * 0.44);
    cv.getContext('2d').drawImage(redueix(im, LLOC.plus, w), size - w, size - w);
  }
  cache.set(key, cv);
  return cv;
}
