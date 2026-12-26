// icons.js — les icones del joc. Són en dos fulls fets amb art/icones.py (el de la pantalla d'inici i el de la resta); aquí se'n
// treu la casella que toca, a la mida que es demana. Una icona ocupa sempre un quadrat, amb el dibuix al mig.
import { ICONES, COSTAT, COLS } from './taula-icones.js';
import { imatge, hiEs } from './imatges.js';

const LLOC = {}; // nom → [full, casella]
for (const full in ICONES) ICONES[full].forEach((n, i) => (LLOC[n] = [full, i]));
const MIRALL = { fletxa_e: 'fletxa_d' }; // les que són una altra vista de cara al mirall
const cache = new Map();
const nua = (name) => name.replace('+', '');

const llocDe = (name) => LLOC[MIRALL[name] || name];

export const hasIcon = (name) => !!llocDe(nua(name));
// Ja es pot pintar? Si no, `icon` la torna buida i s'ha de repintar quan arribi el seu full
export const iconaAPunt = (name) => hiEs(llocDe(nua(name))[0]) && (!name.endsWith('+') || hiEs(LLOC.plus[0]));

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
  const n = nua(name);
  const mes = name.endsWith('+') ? imatge(LLOC.plus[0]) : null;
  const [full, i] = llocDe(n);
  const im = imatge(full);
  if (!im || (name.endsWith('+') && !mes)) return llenc(size);
  cv = redueix(im, i, size);
  if (MIRALL[n]) {
    const m = llenc(size);
    const c = m.getContext('2d');
    c.translate(size, 0);
    c.scale(-1, 1);
    c.drawImage(cv, 0, 0);
    cv = m;
  }
  if (mes) {
    const w = Math.round(size * 0.44);
    cv.getContext('2d').drawImage(redueix(mes, LLOC.plus[1], w), size - w, size - w);
  }
  cache.set(key, cv);
  return cv;
}
