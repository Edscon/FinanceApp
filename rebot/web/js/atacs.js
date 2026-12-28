// atacs.js — les eines dels atacs, dibuixades com els herois (maqueta, llum pintada i tinta), perquè es reconeguin d'un cop d'ull i semblin del mateix
// món. Són totes en una imatge (assets/art/atacs.webp), feta amb art/atacs.py; taula-atacs.js diu on és cada una i d'on penja.
import { ATACS } from './taula-atacs.js';
import { imatge, quanArribi } from './imatges.js';

// Un dibuix, penjat de (x, y). esc: unitats del joc per cada una del dibuix
export function posa(ctx, nom, x, y, esc, { a = 1, gir = 0, flip = false } = {}) {
  const im = imatge('atacs');
  if (!im || a <= 0.01 || esc <= 0.01) return;
  const [sx, sy, w, h, ox, oy, k] = ATACS[nom];
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.translate(x, y);
  if (gir) ctx.rotate(gir);
  ctx.scale((flip ? -esc : esc) / k, esc / k);
  ctx.drawImage(im, sx, sy, w, h, -ox, -oy, w, h);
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
