// meta.js — progressió permanent: espurnes, millores i herois. Només dades i regles (sense DOM).
import { HEROES } from './data.js';

// cost[n] = espurnes per pujar del nivell n al n+1
export const UPGRADES = [
  { id: 'vida', name: 'Vitalitat', desc: '+1 cor màxim.', cost: [30, 70, 130] },
  { id: 'forca', name: 'Força', desc: '+1 d’atac.', cost: [20, 40, 70, 110, 160] },
  { id: 'estalvis', name: 'Estalvis', desc: 'Comences amb 15 monedes més.', cost: [20, 45, 80] },
  { id: 'sort', name: 'Sort', desc: 'Surten més relíquies rares.', cost: [40, 90, 150] },
  { id: 'ull', name: 'Bon ull', desc: 'Punteria més llarga.', cost: [35, 90] },
  { id: 'repos', name: 'Repòs', desc: 'Recuperes 1 cor a cada zona nova.', cost: [45, 100] },
  { id: 'collita', name: 'Collita', desc: '+15 % d’espurnes a cada partida.', cost: [50, 110, 190] },
  { id: 'ale', name: 'Segon alè', desc: 'Un cop per partida, revius amb 2 cors.', cost: [160] },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const HERO_IDS = Object.keys(HEROES);

export function newSave() {
  return { v: 1, sparks: 0, up: {}, heroes: ['fanaler'], hero: 'fanaler', stats: { runs: 0, wins: 0, kills: 0, best: 0, deepest: 0 }, opts: { so: true, musica: true, vibra: true } };
}

// Repara una partida desada: treu el que no es coneix i limita els nivells
export function normalize(raw) {
  const s = newSave();
  if (!raw || typeof raw !== 'object') return s;
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  s.sparks = num(raw.sparks);
  for (const u of UPGRADES) {
    const n = Math.min(u.cost.length, num(raw.up && raw.up[u.id]));
    if (n) s.up[u.id] = n;
  }
  for (const id of Array.isArray(raw.heroes) ? raw.heroes : []) if (HEROES[id] && !s.heroes.includes(id)) s.heroes.push(id);
  if (s.heroes.includes(raw.hero)) s.hero = raw.hero;
  for (const k in s.stats) s.stats[k] = num(raw.stats && raw.stats[k]);
  for (const k in s.opts) if (raw.opts && typeof raw.opts[k] === 'boolean') s.opts[k] = raw.opts[k];
  return s;
}

export const levelOf = (save, id) => save.up[id] || 0;
// Preu del nivell següent, o null si ja és al màxim
export const costOf = (save, id) => UPGRADE[id].cost[levelOf(save, id)] ?? null;

export function buyUpgrade(save, id) {
  const cost = UPGRADE[id] ? costOf(save, id) : null;
  if (cost === null || save.sparks < cost) return false;
  save.sparks -= cost;
  save.up[id] = levelOf(save, id) + 1;
  return true;
}

export function buyHero(save, id) {
  const h = HEROES[id];
  if (!h || save.heroes.includes(id) || save.sparks < h.cost) return false;
  save.sparks -= h.cost;
  save.heroes.push(id);
  save.hero = id;
  return true;
}

export function pickHero(save, id) {
  if (!save.heroes.includes(id)) return false;
  save.hero = id;
  return true;
}

// El que les millores donen a una partida nova
export function metaOf(save) {
  const l = (id) => levelOf(save, id);
  return { hp: l('vida'), atk: l('forca'), gold: l('estalvis') * 15, luck: l('sort'), aim: l('ull') * 0.5, rest: l('repos') * 2, harvest: l('collita') * 0.15, revive: l('ale') };
}

// Tanca una partida: suma les espurnes i actualitza les estadístiques. Retorna les espurnes guanyades.
export function bankRun(save, run, sparks) {
  save.sparks += sparks;
  const st = save.stats;
  st.runs++;
  if (run.won) st.wins++;
  st.kills += run.kills;
  st.best = Math.max(st.best, run.best);
  st.deepest = Math.max(st.deepest, run.rooms - (run.won ? 0 : 1));
  return sparks;
}
