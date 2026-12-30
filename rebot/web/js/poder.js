// poder.js — el poder d'un heroi: un sol número que diu com de fort és, amb el nivell, les millores i l'equip que porta. Només serveix per veure com es va pujant:
// al joc no el fa servir cap regla. Qui comença en té uns mil.
import { alEixam } from './herois.js';
import { heroLevel, metaOf } from './meta.js';
import * as EQUIP from './equip.js';

const DE_SORTIDA = 1000;
const BASE = 0.78; // el que surt del compte amb el Fanaler acabat de començar
const PLA = 0.7; // perquè els números no es disparin al final
export function poderDe(q) {
  const E = { mal: 0, cors: 0, abast: 0, velocitat: 0, critics: 0, ulti: 0, peces: [], ...q.equip };
  const pic = q.power * (1 + E.mal / 100) * (1 + (q.crit + E.critics / 100) * (2 + 3 * q.casa.critmes));
  const ritme = (1 / (1 - Math.min(0.6, q.casa.cad))) * (1 + E.abast / 200) * (1 + E.ulti / 400);
  const vida = ((q.hp + E.cors * 2) / 10) ** 0.6 * (1 + (q.casa.regen ? 6 / q.casa.regen : 0));
  const peus = (1 + q.casa.spd + E.velocitat / 100) ** 0.5;
  const trets = E.peces.reduce((k, [, r]) => k * (1 + 0.012 * r * (r + 1) ** 0.5), 1); // les ratlles que s'obren amb el grau
  return DE_SORTIDA * ((pic * ritme * vida * peus * trets * (1 + q.casa.xp / 4) * (1 + 0.04 * q.rank)) / BASE) ** PLA;
}
export const poder = (save, id = save.hero) => Math.round(poderDe(alEixam(id, heroLevel(save, id).level, metaOf(save), EQUIP.sumari(save, id))));
