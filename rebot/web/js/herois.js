// herois.js — el nivell propi de cada heroi: experiència, nivells i el que dona cada un. Només dades i regles.
import { HEROES } from './data.js';

export const HERO_MAX = 10;
// El que dona cada nivell, del 2 al 10. L'atac i el cor són iguals per a tothom;
// 'rank' millora l'habilitat de l'heroi i 'perk' és un avantatge propi (vegeu `ranks` i `perks` a data.js).
// El cor, que és el que més pesa, arriba al final.
const TRACK = ['atk', 'rank', 'perk', 'atk', 'rank', 'perk', 'atk', 'rank', 'hp'];
const ROMAN = ['', 'II', 'III', 'IV'];

// Experiència per pujar del nivell n al n+1
export const xpNeed = (n) => 40 + n * 30;
// Experiència total per ser al nivell n
export const xpForLevel = (n) => {
  let t = 0;
  for (let i = 1; i < Math.min(n, HERO_MAX); i++) t += xpNeed(i);
  return t;
};
export const XP_MAX = xpForLevel(HERO_MAX);

// { level, into, need }: nivell, experiència dins del nivell i la que cal per al següent (null al màxim)
export function levelOf(xp) {
  let level = 1;
  let into = Math.max(0, Math.floor(xp || 0));
  while (level < HERO_MAX && into >= xpNeed(level)) {
    into -= xpNeed(level);
    level++;
  }
  return level >= HERO_MAX ? { level, into: 0, need: null } : { level, into, need: xpNeed(level) };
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

// Experiència que dona una partida: sales, enemics i caps finals vençuts; la duresa del calabós hi suma
export function xpOf(run) {
  const bosses = run.won ? run.zone + 1 : run.zone;
  const rooms = Math.max(0, run.rooms - (run.won ? 0 : 1));
  return Math.round((rooms * 4 + run.kills + bosses * 20) * (1 + 0.25 * (run.level || 0)));
}
