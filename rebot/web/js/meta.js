// meta.js — progressió permanent: espurnes, millores i herois. Només dades i regles (sense DOM).
import { HEROES } from './data.js';
import { MAX_LEVEL, RULES, levelPlus } from './run.js';
import { HERO_MAX, XP_MAX, levelOf as heroLevelOf, rewardAt, xpOf, xpForLevel } from './herois.js';

// cost[n] = espurnes per pujar del nivell n al n+1
export const UPGRADES = [
  { id: 'vida', name: 'Vitalitat', desc: '+1 cor màxim.', cost: [70, 180] },
  { id: 'forca', name: 'Força', desc: '+1 d’atac.', cost: [25, 60, 120, 200] },
  { id: 'estalvis', name: 'Estalvis', desc: 'Comences amb 10 monedes més.', cost: [20, 50, 100] },
  { id: 'sort', name: 'Sort', desc: 'Surten més relíquies rares.', cost: [40, 100, 180] },
  { id: 'ull', name: 'Bon ull', desc: 'Punteria més llarga.', cost: [35, 100] },
  { id: 'repos', name: 'Repòs', desc: 'Els caps finals curen 1 cor més.', cost: [50, 120] },
  { id: 'collita', name: 'Collita', desc: '+15 % d’espurnes a cada partida.', cost: [60, 130, 220] },
  { id: 'ale', name: 'Segon alè', desc: 'Revius un cop per partida.', cost: [220] },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const HERO_IDS = Object.keys(HEROES);

export function newSave() {
  // depth: fondària més alta oberta; level: la triada per a la propera partida
  // xp: experiència de cada heroi (el seu nivell propi)
  return { v: 1, sparks: 0, up: {}, heroes: ['fanaler'], hero: 'fanaler', xp: {}, depth: 0, level: 0, stats: { runs: 0, wins: 0, kills: 0, best: 0, deepest: 0, top: 0 }, opts: { so: true, musica: true, vibra: true } };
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
  for (const id of HERO_IDS) {
    const xp = Math.min(XP_MAX, num(raw.xp && raw.xp[id]));
    if (xp) s.xp[id] = xp;
  }
  s.depth = Math.min(MAX_LEVEL, num(raw.depth));
  s.level = Math.min(s.depth, num(raw.level));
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

// Nivell propi d'un heroi: { level, into, need } (need és null al nivell màxim)
export const heroLevel = (save, id) => heroLevelOf(save.xp[id] || 0);
// El que donarà el nivell següent, o null al màxim
export const heroNext = (save, id) => {
  const { level } = heroLevel(save, id);
  return level < HERO_MAX ? { level: level + 1, ...rewardAt(id, level + 1) } : null;
};

// Suma a l'heroi l'experiència de la partida.
// Retorna { xp, from, to, ups }: el nivell d'abans i el de després, i el que ha guanyat a cada nivell pujat.
export function bankXp(save, run) {
  const from = heroLevel(save, run.hero);
  const xp = xpOf(run);
  save.xp[run.hero] = Math.min(XP_MAX, (save.xp[run.hero] || 0) + xp);
  const to = heroLevel(save, run.hero);
  const ups = [];
  for (let l = from.level + 1; l <= to.level; l++) ups.push({ level: l, ...rewardAt(run.hero, l) });
  return { xp, from, to, ups };
}
// Per a proves: posa un heroi a un nivell
export const setHeroLevel = (save, id, level) => {
  save.xp[id] = xpForLevel(Math.max(1, Math.min(HERO_MAX, level)));
};

// Hi ha alguna millora o algun heroi que es pugui pagar ara mateix?
export const affordable = (save) =>
  UPGRADES.some((u) => {
    const c = costOf(save, u.id);
    return c !== null && c <= save.sparks;
  }) || HERO_IDS.some((id) => !save.heroes.includes(id) && HEROES[id].cost <= save.sparks);

// Fondària: cada victòria a la més fonda que tens oberta n'obre una altra
export function setLevel(save, n) {
  if (!Number.isInteger(n) || n < 0 || n > save.depth) return false;
  save.level = n;
  return true;
}
// La fondària que obriria aquesta partida (0 si cap)
export const opens = (save, run) => (run.won && run.level >= save.depth && save.depth < MAX_LEVEL ? save.depth + 1 : 0);
// Què canvia a cada fondària, per explicar-ho al campament
export function levelInfo(n) {
  const p = levelPlus(n);
  return { hp: Math.round(RULES.levelHp * n * 100), more: p.more, escort: p.escort, sparks: Math.round(RULES.levelSparks * n * 100) };
}

// El que les millores donen a una partida nova
export function metaOf(save) {
  const l = (id) => levelOf(save, id);
  return { hp: l('vida'), atk: l('forca'), gold: l('estalvis') * 10, luck: l('sort'), aim: l('ull') * 0.5, rest: l('repos') * 2, harvest: l('collita') * 0.15, revive: l('ale') };
}

// Tanca una partida: suma les espurnes i actualitza les estadístiques. Retorna les espurnes guanyades.
export function bankRun(save, run, sparks) {
  const open = opens(save, run);
  if (open) save.depth = save.level = open;
  save.sparks += sparks;
  const st = save.stats;
  st.runs++;
  if (run.won) {
    st.wins++;
    st.top = Math.max(st.top, run.level + 1); // 1 = normal, 2 = fondària 1…
  }
  st.kills += run.kills;
  st.best = Math.max(st.best, run.best);
  st.deepest = Math.max(st.deepest, run.rooms - (run.won ? 0 : 1));
  return sparks;
}
