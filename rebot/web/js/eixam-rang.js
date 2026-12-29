// eixam-rang.js — el rànquing mentre es juga (vegeu rang.js): avisa quan passes algú que encara no havies passat mai i, amb el portal obert, ensenya qui
// ve ara i quants punts falten per atrapar-lo.
import * as RANG from './rang.js';
import { pintaCara, caraDe } from './cares.js';
import { retol } from './eixam-dibuix.js';
import { PAL } from './art.js';
import { T, num } from './i18n.js';

// millor: el teu rècord abans de sortir. fins: el que ja s'ha avisat, en punts (en un viatge reprès, el que es portava)
export const nou = (save, s) => {
  const millor = RANG.millor(save);
  return { rang: { millor, fins: Math.max(millor, s.punts), record: millor > 0 && s.punts <= millor } };
};

// Mira si s'acaba de passar algú. Torna l'avís que toca, o null; si n'hi ha uns quants de cop, val el de més amunt
export function passat(E) {
  const { s, rang: R } = E;
  if (s.un || s.punts <= R.fins) return null; // els mapes sols no puntuen
  const nous = RANG.passats(R.fins, s.punts);
  const record = R.record;
  R.fins = s.punts;
  R.record = false;
  const r = nous[nous.length - 1];
  if (r) return { text: RANG.ambNom('Has passat {name}', r.name), sub: T('Lloc {n} del rànquing', { n: RANG.lloc(s.punts) }), cara: r.id, color: '#ffd98a', dur: 2.2, segueix: true };
  return record ? { text: 'Rècord nou!', sub: T('Fins ara, {n} punts', { n: num(R.millor) }), icones: ['records'], color: '#ffd98a', dur: 2, segueix: true } : null;
}

// Sota els punts, amb el portal obert: la cara del següent i el que falta. Si abans ve el teu rècord, ets tu. Retorna l'alçada que ocupa
export function seguent(E, x, y) {
  const { ctx, u } = E.v;
  const { s } = E;
  const m = E.rang.millor;
  let r = RANG.seguent(s.punts);
  const jo = m > s.punts && (!r || m < r.p);
  if (jo) r = { id: caraDe(s.hero.type), falten: m - Math.floor(s.punts) };
  if (!r) return 0;
  const text = `−${num(r.falten)}`;
  const mida = 13 * u;
  const q = 21 * u;
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const w = q + 4 * u + ctx.measureText(text).width;
  pintaCara(ctx, r.id, x - w / 2, y - q / 2 - 0.5 * u, q, jo ? 'esmalt' : 'ferro');
  retol(ctx, text, x - w / 2 + q + 4 * u, y, mida, PAL.pale, 'left');
  return 21 * u;
}
