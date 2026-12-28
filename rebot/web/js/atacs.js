// atacs.js — les eines dels atacs, dibuixades com els herois (maqueta, llum pintada i tinta), perquè es reconeguin d'un cop d'ull i semblin del mateix
// món. Són totes en una imatge (assets/art/atacs.webp), feta amb art/atacs.py; taula-atacs.js diu on és cada una i d'on penja.
import { ATACS } from './taula-atacs.js';
import { imatge, quanArribi } from './imatges.js';

// Un dibuix tenyit: el que fa un artefacte fos surt del color de l'altre. La tinta es queda negra i el clar agafa el color.
const tenyits = new Map();
function tenyit(im, nom, color) {
  const clau = nom + color;
  if (tenyits.has(clau)) return tenyits.get(clau);
  const [sx, sy, w, h] = ATACS[nom];
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  c.drawImage(im, sx, sy, w, h, 0, 0, w, h);
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  // Multiplicar enfosqueix: s'hi torna una mica de la llum que tenia
  c.globalCompositeOperation = 'overlay';
  c.globalAlpha = 0.45;
  c.drawImage(im, sx, sy, w, h, 0, 0, w, h);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(im, sx, sy, w, h, 0, 0, w, h);
  if (tenyits.size > 48) tenyits.clear();
  tenyits.set(clau, cv);
  return cv;
}

// Un dibuix, penjat de (x, y). esc: unitats del joc per cada una del dibuix. sx, sy: estirat de costat o d'alçada. to: el color, si va tenyit
export function posa(ctx, nom, x, y, esc, { a = 1, gir = 0, flip = false, sx = 1, sy = 1, to = '' } = {}) {
  const im = imatge('atacs');
  if (!im || a <= 0.01 || esc <= 0.01) return;
  const [fx, fy, w, h, ox, oy, k] = ATACS[nom];
  const q = esc / k;
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.translate(x, y);
  if (gir) ctx.rotate(gir);
  ctx.scale((flip ? -q : q) * sx, q * sy);
  if (to) ctx.drawImage(tenyit(im, nom, to), -ox, -oy, w, h);
  else ctx.drawImage(im, fx, fy, w, h, -ox, -oy, w, h);
  ctx.restore();
}

// El mateix, en un element de la pantalla. alt: el que fa d'alçada, en píxels de debò
export function llenc(nom, alt) {
  const [sx, sy, w, h] = ATACS[nom];
  const cv = document.createElement('canvas');
  cv.className = 'icona';
  cv.height = Math.round(alt);
  cv.width = Math.round((alt * w) / h);
  const pinta = () => {
    const im = imatge('atacs');
    if (!im) return false;
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(im, sx, sy, w, h, 0, 0, cv.width, cv.height);
    return true;
  };
  if (!pinta()) quanArribi((f) => f === 'atacs' && pinta());
  return cv;
}
