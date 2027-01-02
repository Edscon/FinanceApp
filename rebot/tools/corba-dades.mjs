// corba-dades.mjs — els vint passos de L'Eixam en l'ordre en què s'obren, i amb què s'hi arriba. Els fan servir corba.mjs i objectes.mjs.
import { newSave } from '../web/js/meta.js';
import * as EQUIP from '../web/js/equip.js';

// [mapa, grau, nivell de l'heroi, millores, grau de l'equip (-1: cap), nivell de l'equip, quantes peces porta (si no es diu, totes sis)]. Surt d'economia.mjs, amb
// ARRIBA=1: l'ordre en què hi arriba qui no paga, i amb què. Si canvia el que es demana per obrir un mapa, o l'economia, s'ha de tornar a treure d'allà
export const PASSOS = [
  ['cementiri', 0, 1, 0, -1, 0], ['panta', 0, 1, 1, 1, 0, 2],
  ['cementiri', 1, 1, 2, 1, 1, 4], ['panta', 1, 1, 4, 2, 3], ['cementiri', 2, 2, 4, 3, 4], ['panta', 2, 2, 4, 3, 5], ['cementiri', 3, 2, 4, 3, 6],
  ['farga', 0, 2, 5, 3, 6], ['farga', 1, 2, 5, 3, 7], ['farga', 2, 2, 6, 3, 7],
  ['vila', 0, 2, 6, 3, 7], ['vila', 1, 2, 6, 3, 8], ['vila', 2, 2, 6, 3, 8],
  ['geoda', 0, 2, 6, 4, 9], ['geoda', 1, 2, 6, 4, 9], ['panta', 3, 3, 7, 4, 10], ['geoda', 2, 3, 8, 4, 13],
  ['farga', 3, 4, 11, 5, 17], ['vila', 3, 4, 13, 6, 18], ['geoda', 3, 4, 15, 6, 20],
];

// Les sis peces d'equip d'un grau (r; -1, cap) i un nivell (l): amb la mateixa llavor, sempre les mateixes
export function equipament(seed, r, l, peces = 6) {
  if (r < 0) return null;
  const save = newSave();
  let k = (seed * 7919 + 13) % 2147483647;
  EQUIP.omple(save, r, () => (k = (k * 48271) % 2147483647) / 2147483647, null, l);
  EQUIP.LLOC_IDS.slice(peces).forEach((lloc) => EQUIP.treu(save, lloc));
  return EQUIP.sumari(save);
}

// Prova altres valors: {"UN.ordre.cementiri.0.0": 0.2} en posa un; "*1.2" el multiplica (i, en una llista, tots). on: on es busquen
export function canvia(on, quins) {
  for (const [cami, v] of Object.entries(quins)) {
    const p = cami.split('.');
    const k = p.pop();
    const o = p.reduce((q, c) => q[c], on);
    const per = typeof v === 'string' && v[0] === '*' ? +v.slice(1) : 0;
    if (Array.isArray(o[k]) && !per) o[k].splice(0, o[k].length, ...v);
    else if (Array.isArray(o[k])) o[k].forEach((x, i) => typeof x === 'number' && (o[k][i] = x * per));
    else o[k] = per ? o[k] * per : v;
  }
}
