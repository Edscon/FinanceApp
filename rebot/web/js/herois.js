// herois.js — la raresa i el nivell propi de cada heroi: quants fragments calen (vegeu fragments.js) i què dona cada nivell. Només dades i regles.
import { HEROES } from './data.js';
import { TRETS, INICI, ARTEFACTES } from './eixam-dades.js';

// La raresa d'un heroi (`rar`, a data.js) no canvia mai: diu com costen de trobar els seus fragments. El que puja és el nivell
export const RARS = [
  { id: 'comu', name: 'Comú', color: '#f1ece0' },
  { id: 'poc', name: 'Poc comú', color: '#58c9da' },
  { id: 'rar', name: 'Rar', color: '#c58cff' },
  { id: 'llegendari', name: 'Llegendari', color: '#ff9a3c' },
];
export const rarDe = (id) => HEROES[id].rar;
// Els d'una raresa que surten a tot arreu. Els especials, no: només a les gerres especials
export const deRaresa = (r, ambEspecials = false) => Object.keys(HEROES).filter((id) => rarDe(id) === r && (ambEspecials || !HEROES[id].especial));
export const ESPECIALS = Object.keys(HEROES).filter((id) => HEROES[id].especial);
export const NORMALS = Object.keys(HEROES).filter((id) => !HEROES[id].especial);

export const HERO_MAX = 10;
// El que dona cada nivell, del 2 al 10. L'atac i el cor són iguals per a tothom;
// 'rank' millora l'habilitat de l'heroi i 'perk' és un avantatge propi (vegeu `ranks` i `perks` a data.js).
// El cor, que és el que més pesa, arriba al final.
const TRACK = ['atk', 'rank', 'perk', 'atk', 'rank', 'perk', 'atk', 'rank', 'hp'];
const ROMAN = ['', 'II', 'III', 'IV'];

// Fragments per tenir un heroi i per pujar-lo del nivell n al n+1 (null al màxim), segons la raresa: dels comuns en surten molts i en calen molts
export const OBRE = [80, 50, 25, 20];
export const PRICE = [4, 8, 12, 18, 26, 36, 48, 62, 80];
export const PER_RAR = [2.5, 1.8, 1.25, 1];
export const obreDe = (id) => OBRE[rarDe(id)];
export const priceOf = (id, n) => (PRICE[n - 1] ? Math.round(PRICE[n - 1] * PER_RAR[rarDe(id)]) : null);

// Els que esperen al fons de l'inici, al darrere del que es porta: els quatre que més s'han fet pujar i, si van iguals, els més rars.
// Amb trenta herois no hi caben tots, i cada un són cent kB per baixar
export const companys = (save) => save.heroes.filter((id) => id !== save.hero && HEROES[id])
  .sort((a, b) => (save.lvl[b] || 1) - (save.lvl[a] || 1) || rarDe(b) - rarDe(a) || save.heroes.indexOf(a) - save.heroes.indexOf(b)).slice(0, 4);

// Fins a la 0.030 els nivells es guanyaven amb experiència: { level, left } d'un desat antic
export function fromXp(xp) {
  let level = 1;
  let left = Math.max(0, Math.floor(xp || 0));
  while (level < HERO_MAX && left >= 40 + level * 30) left -= 40 + level++ * 30;
  return { level, left: level < HERO_MAX ? left : 0 };
}

// Tot el que un heroi ha guanyat fins al nivell `level`:
// atac i mig cors extra, rang de l'habilitat (0 a 3) i avantatges (com els d'una relíquia).
export function gains(id, level = 1) {
  const h = HEROES[id];
  const g = { atk: 0, hp: 0, rank: 0, mods: [] };
  let perk = 0;
  for (let l = 2; l <= Math.min(level, HERO_MAX); l++) {
    const k = TRACK[l - 2];
    if (k === 'atk') g.atk++;
    else if (k === 'hp') g.hp += 2;
    else if (k === 'rank') g.rank++;
    else if (h.perks && h.perks[perk]) g.mods.push(h.perks[perk++]);
  }
  return g;
}

// Amb què entra un heroi a l'Eixam: el que porta de fora, pel seu nivell i per les millores del campament (m: el que torna metaOf).
// hp: mig cors. power: el que pica. rank: el rang del seu tret (TRETS, a eixam-dades.js), que és el de la seva habilitat.
// casa: el que les millores sumen a la partida (velocitat, recàrrega, experiència, mal dels crítics i curació; vegeu `stats` a eixam.js).
// crit: la part dels cops que fan el triple de mal, que és de cada heroi i creix al nivell 4. inici: a quin nivell porta l'artefacte amb què surt (al 7, el II).
// equip: l'equipament posat (el que torna `sumari` a equip.js), igual per a tots els herois.
export function alEixam(id, level = 1, m = {}, equip = null) {
  const g = gains(id, level);
  return {
    hero: id, hp: TRETS[id].hp + (m.hp || 0) + g.hp, power: (1 + 0.08 * g.atk + 0.04 * g.rank) * (1 + (m.dmg || 0)), rank: g.rank, equip,
    crit: TRETS[id].crit + (level >= NIVELL_CRIT ? MES_CRIT : 0) + (m.crit || 0), inici: level >= NIVELL_INICI ? 2 : 1,
    casa: { spd: m.spd || 0, cad: m.cad || 0, xp: m.xp || 0, critmes: m.critmes || 0, regen: m.regen || 0 },
  };
}
const MES_CRIT = 0.03;
const NIVELL_CRIT = 4;
const NIVELL_INICI = 7;

// El que dona un nivell (del 2 al 10) a L'Eixam, per ensenyar-ho: { icon, text, x: el que s'hi posa, i el nom que s'hi ha de traduir (`nom`) }.
// Els mateixos nivells donen també una cosa als rebots: la que diu `rewardAt`
export function premiEixam(id, level, num = String) {
  const k = TRACK[level - 2];
  if (!k) return null;
  const n = TRACK.slice(0, level - 1).filter((x) => x === k).length;
  const d = TRETS[id];
  if (k === 'atk') return { kind: k, icon: 'm_forca', text: '+{n} % de mal', x: { n: 6 } };
  if (k === 'hp') return { kind: k, icon: 'heart', text: '+1 cor màxim', x: {} };
  if (k === 'rank') return { kind: k, icon: d.icon, text: null, nom: d.name, grau: ROMAN[n], sub: d.mesura, x: { a: `${num(d.diu.a[n - 1])} → ${num(d.diu.a[n])}` } };
  if (n === 1) return { kind: k, icon: 'tr_ullal', text: '+{n} % de cops crítics', x: { n: MES_CRIT * 100 } };
  return { kind: k, icon: INICI[id], text: 'Hi surts amb {nom} II', nom: ARTEFACTES[INICI[id]].name, x: {} };
}

// El que es guanya en arribar al nivell `level` (del 2 al 10): { kind, title, desc }
export function rewardAt(id, level) {
  const h = HEROES[id];
  const k = TRACK[level - 2];
  if (!h || !k) return null;
  if (k === 'atk') return { kind: k, title: '+1 d’atac', desc: '' };
  if (k === 'hp') return { kind: k, title: '+1 cor màxim', desc: '' };
  const n = TRACK.slice(0, level - 1).filter((x) => x === k).length;
  if (k === 'rank') return { kind: k, title: `${h.skillName} ${ROMAN[n]}`, desc: h.ranks[n - 1].desc };
  return { kind: k, title: h.perks[n - 1].name, desc: h.perks[n - 1].desc };
}
