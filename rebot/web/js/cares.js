// cares.js — els medallons del rànquing: la cara d'un personatge o d'un heroi i l'anell que la volta. Són en un full fet amb art/cares.py.
import { CARES, ANELLS, COLS, COSTAT, DINS } from './taula-cares.js';
import { imatge, hiEs } from './imatges.js';
import { HEROES } from './data.js';

export const caresAPunt = () => hiEs('cares');
export const teCara = (id) => CARES.includes(id);
export const caraDe = (heroi) => (teCara(HEROES[heroi].sprite) ? HEROES[heroi].sprite : heroi); // la teva: amb l'aspecte que dugui posat

// La pinta en un quadrat de `mida`, amb la cantonada a (x, y). `anell`: ferro, esmalt (el teu) o or (els tres primers)
export function pintaCara(c, id, x, y, mida, anell = 'ferro') {
  const im = imatge('cares');
  if (!im) return;
  const posa = (i, m) => c.drawImage(im, (i % COLS) * COSTAT, Math.floor(i / COLS) * COSTAT, COSTAT, COSTAT, x + (mida - m) / 2, y + (mida - m) / 2, m, m);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  posa(CARES.indexOf(id), mida * DINS);
  posa(CARES.length + ANELLS.indexOf(anell), mida);
}
