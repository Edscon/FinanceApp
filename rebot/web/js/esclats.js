// esclats.js — els esclats pintats: foc, vapor, glaç, llot, neu… Són tots en una imatge (assets/art/efectes.webp), feta amb
// art/efectes.py a partir de les maquetes; taula-efectes.js diu on és cada dibuix i d'on penja.
//
// Un esclat és una tira de pocs dibuixos que passen de pressa, com en una animació feta a mà: cada un creix una mica mentre es veu i
// l'últim s'esborra. Les mides són les del joc: `r` és el radi que ha de fer la tira quan és més grossa.
import { EFECTES } from './taula-efectes.js';
import { imatge } from './imatges.js';

// passos: fins a quina part del temps es veu cada dibuix. R: el radi que fa a la maqueta. fum: a partir de quin dibuix ja només tapa
export const TIRES = {
  esclat: { passos: [0.1, 0.32, 0.56, 0.8, 1], R: 23, fum: 3 },
  vapor: { passos: [0.14, 0.42, 0.72, 1], R: 24, fum: 2 },
  glac: { passos: [0.14, 0.56, 1], R: 24, fum: 9 },
  llot: { passos: [0.14, 0.4, 0.68, 1], R: 25, fum: 9 },
};
// Els que giren o bateguen sense parar: quants dibuixos fan la volta
export const VOLTA = { torb: 4, flamarada: 3, verda: 3, bola: 3 };

// Un dibuix, penjat de (x, y). esc: unitats del joc per cada una de la maqueta. (px, py): el punt de la maqueta que hi va, si no és el seu origen
export function posa(ctx, nom, x, y, esc, { a = 1, gir = 0, flip = false, px = 0, py = 0 } = {}) {
  const c = EFECTES[nom];
  const im = imatge('efectes');
  if (!im || !c || a <= 0.01 || esc <= 0.01) return;
  const [sx, sy, w, h, ox, oy, k] = c;
  const e = esc / k;
  const u = ox + px * k;
  const v = oy - py * k;
  ctx.globalAlpha = Math.min(1, a);
  if (gir || flip) {
    ctx.save();
    ctx.translate(x, y);
    if (gir) ctx.rotate(gir);
    ctx.scale(flip ? -e : e, e);
    ctx.drawImage(im, sx, sy, w, h, -u, -v, w, h);
    ctx.restore();
  } else ctx.drawImage(im, sx, sy, w, h, x - u * e, y - v * e, w * e, h * e);
  ctx.globalAlpha = 1;
}

// El dibuix que toca d'una tira. k: de 0 a 1, quant fa que ha començat. fum: quant es veu el fum del final (enmig d'una multitud, poc)
export function tira(ctx, nom, k, x, y, r, { a = 1, fum = 1, flip = false } = {}) {
  const T = TIRES[nom];
  let i = 0;
  while (i < T.passos.length - 1 && k >= T.passos[i]) i++;
  const abans = i ? T.passos[i - 1] : 0;
  const q = Math.min(1, Math.max(0, (k - abans) / (T.passos[i] - abans)));
  const s = i === T.passos.length - 1 ? 1 - q * q : 1;
  posa(ctx, `${nom}${i}`, x, y, (r / T.R) * (0.95 + 0.09 * q), { a: a * s * (i >= T.fum ? fum : 1), flip });
}

// El dibuix que toca d'un que no s'acaba. t: el temps, en dibuixos
export const volta = (ctx, nom, t, x, y, esc, o) => posa(ctx, `${nom}${((Math.floor(t) % VOLTA[nom]) + VOLTA[nom]) % VOLTA[nom]}`, x, y, esc, o);
