// atacs.js — les eines dels atacs, dibuixades com els herois (maqueta, llum pintada i tinta), perquè es reconeguin d'un cop d'ull i semblin del mateix
// món. Són totes en una imatge (assets/art/atacs.webp), feta amb art/atacs.py; taula-atacs.js diu on és cada una i d'on penja.
//
// Les que es mouen de debò (la guadanya, el martell…) no són un dibuix que gira: tenen un dibuix per a cada moment, com neixen, com piquen i com es desfan.
// Són a assets/art/anima.webp, pintades a tinta per art/tinta/anima.js; taula-anima.js diu on és cada fotograma.
import { ATACS } from './taula-atacs.js';
import { ANIMA } from './taula-anima.js';
import { imatge, quanHiSiguin } from './imatges.js';

// Un dibuix tenyit: el que fa un artefacte fos surt del color de l'altre. La tinta es queda negra i el clar agafa el color.
const tenyits = new Map();
const TENYITS = 90; // els que es guarden: cada fotograma en fa un
function tenyit(im, clau, [sx, sy, w, h], color) {
  clau += color;
  const fet = tenyits.get(clau);
  if (fet) return fet;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  // Abans, més clar i amb menys color propi: si no, la fusta i el cuir tenyits queden gairebé negres i es perden sobre el terra
  c.filter = 'saturate(0.35) brightness(1.7)';
  c.drawImage(im, sx, sy, w, h, 0, 0, w, h);
  c.filter = 'none';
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
  if (tenyits.size >= TENYITS) tenyits.delete(tenyits.keys().next().value);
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
  if (to) ctx.drawImage(tenyit(im, nom, ATACS[nom], to), -ox, -oy, w, h);
  else ctx.drawImage(im, fx, fy, w, h, -ox, -oy, w, h);
  ctx.restore();
}

// Quants fotogrames té un atac animat
export const quants = (nom) => ANIMA[nom].f.length;
// El que toca d'un que es repeteix. t: segons; v: fotogrames per segon; f: per no anar tots alhora
export const roda = (nom, t, v, f = 0) => (Math.floor(t * v + f) % ANIMA[nom].f.length + ANIMA[nom].f.length) % ANIMA[nom].f.length;
// Un fotograma d'un atac animat, penjat de (x, y). flip: cap a l'esquerra. mirall: de cap per avall, abans de girar-lo: així el cop sempre va de dalt a baix
export function fot(ctx, nom, i, x, y, esc, { a = 1, gir = 0, flip = false, mirall = false, sx = 1, sy = 1, to = '' } = {}) {
  const im = imatge('anima');
  const A = ANIMA[nom];
  const F = A.f[Math.max(0, Math.min(A.f.length - 1, i))];
  if (!im || a <= 0.01 || esc <= 0.01) return;
  const [fx, fy, w, h, ox, oy] = F;
  const q = esc / A.k;
  ctx.save();
  ctx.globalAlpha = Math.min(1, a);
  ctx.translate(x, y);
  if (gir) ctx.rotate(gir);
  ctx.scale((flip ? -q : q) * sx, (mirall ? -q : q) * sy);
  if (to) ctx.drawImage(tenyit(im, `${nom}_${i}`, F, to), -ox, -oy, w, h);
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
  quanHiSiguin(['atacs'], () => {
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(imatge('atacs'), sx, sy, w, h, 0, 0, cv.width, cv.height);
  }, cv);
  return cv;
}
