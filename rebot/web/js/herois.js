// herois.js — el nivell propi de cada heroi: què costa, en granats, i què dona cada un. Només dades i regles.
import { HEROES } from './data.js';
import { TRETS } from './eixam-dades.js';

export const HERO_MAX = 10;
// El que dona cada nivell, del 2 al 10. L'atac i el cor són iguals per a tothom;
// 'rank' millora l'habilitat de l'heroi i 'perk' és un avantatge propi (vegeu `ranks` i `perks` a data.js).
// El cor, que és el que més pesa, arriba al final.
const TRACK = ['atk', 'rank', 'perk', 'atk', 'rank', 'perk', 'atk', 'rank', 'hp'];
const ROMAN = ['', 'II', 'III', 'IV'];

// Granats per pujar del nivell n al n+1 (null al màxim)
export const PRICE = [5, 8, 12, 16, 21, 27, 34, 42, 50];
export const priceOf = (n) => PRICE[n - 1] ?? null;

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
// I les millores que també hi compten: monedes de sortida (Estalvis), canviar targetes més barat (Regateig),
// un talismà de casa (Butxaca) i artefactes que lliguen més sovint (Sort).
// equip: l'equipament posat (el que torna `sumari` a equip.js), igual per a tots els herois.
export function alEixam(id, level = 1, m = {}, equip = null) {
  const g = gains(id, level);
  return {
    hero: id, hp: TRETS[id].hp + (m.hp || 0) * 2 + g.hp, power: 1 + 0.06 * ((m.atk || 0) + g.atk) + 0.03 * g.rank, revives: m.revive || 0, rank: g.rank,
    gold: m.gold || 0, discount: m.price || 0, luck: m.luck || 0, gift: m.start || 0, equip,
  };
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
