// meta.js — progressió permanent: espurnes, millores i herois. Només dades i regles (sense DOM).
import { HEROES } from './data.js';
import { MAX_LEVEL, RULES, levelPlus } from './run.js';
import { HERO_MAX, XP_MAX, levelOf as heroLevelOf, rewardAt, xpOf, xpForLevel } from './herois.js';
import { REPTES, stateOf } from './mestria.js';
import { FITA, bankDex, normalizeDex } from './codex.js';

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
  { id: 'regateig', name: 'Regateig', desc: 'La botiga és un 10 % més barata.', cost: [70, 150] },
  { id: 'butxaca', name: 'Butxaca', desc: 'Comences amb una relíquia comuna.', cost: [160] },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const HERO_IDS = Object.keys(HEROES);

export function newSave() {
  // depth: fondària més alta oberta; level: la triada per a la propera partida
  // xp: experiència de cada heroi (el seu nivell propi)
  // reptes: avenç dels tres reptes de cada heroi; alt: herois que juguen amb la variant de l'habilitat (vegeu mestria.js)
  // dex: enemics trobats (amb els vençuts de cada un) i relíquies agafades; fites: les que ja s'han cobrat (vegeu codex.js)
  return { v: 1, sparks: 0, up: {}, heroes: ['fanaler'], hero: 'fanaler', xp: {}, reptes: {}, alt: {}, dex: { e: {}, r: {} }, fites: {}, tutor: false, depth: 0, level: 0, stats: { runs: 0, wins: 0, kills: 0, best: 0, deepest: 0, top: 0, fons: 0, pactes: 0 }, opts: { so: true, musica: true, vibra: true, idioma: null, text: 0, daltonic: false, calma: false } };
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
    const got = raw.reptes && raw.reptes[id];
    if (Array.isArray(got) && REPTES[id]) {
      const counts = REPTES[id].map((r, i) => Math.min(r.goal, num(got[i])));
      if (counts.some((n) => n > 0)) s.reptes[id] = counts;
    }
    if (raw.alt && raw.alt[id] === true && stateOf(id, s.reptes[id]).open) s.alt[id] = true;
  }
  // Qui ja ha jugat alguna partida no torna a passar pel tutorial
  s.tutor = raw.tutor === true || num(raw.stats && raw.stats.runs) > 0;
  s.dex = normalizeDex(raw.dex);
  for (const id in raw.fites || {}) if (FITA[id] && raw.fites[id] === true) s.fites[id] = true;
  s.depth = Math.min(MAX_LEVEL, num(raw.depth));
  s.level = Math.min(s.depth, num(raw.level));
  for (const k in s.stats) s.stats[k] = num(raw.stats && raw.stats[k]);
  for (const k in s.opts) if (raw.opts && typeof raw.opts[k] === 'boolean' && typeof s.opts[k] === 'boolean') s.opts[k] = raw.opts[k];
  // idioma: 'ca', 'es' o 'en'; si no s'ha triat mai, el del telèfon
  if (raw.opts && ['ca', 'es', 'en'].includes(raw.opts.idioma)) s.opts.idioma = raw.opts.idioma;
  // text: mida de la lletra (0 normal, 1 gran, 2 molt gran)
  if (raw.opts && [1, 2].includes(raw.opts.text)) s.opts.text = raw.opts.text;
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
// Mestria d'un heroi: els tres reptes amb el seu avenç i si la variant ja és oberta (vegeu `stateOf` a mestria.js)
export const mastery = (save, id) => stateOf(id, save.reptes[id]);
// L'heroi juga amb la variant de l'habilitat?
export const usesAlt = (save, id) => !!save.alt[id] && mastery(save, id).open;
// Tria (o deixa) la variant; només si ja és oberta
export function setAlt(save, id, on) {
  if (!mastery(save, id).open) return false;
  if (on) save.alt[id] = true;
  else delete save.alt[id];
  return true;
}
// Passa al desat l'avenç dels reptes fet durant la partida.
// Retorna { rows: [{ name, n, goal, done, gain, fresh }], opened }: els reptes que han avançat i el nom de la variant si s'acaba d'obrir.
export function bankMastery(save, run) {
  const list = REPTES[run.hero];
  const add = run.trk && run.trk.add;
  const before = mastery(save, run.hero);
  if (list && add && add.some((n) => n > 0)) {
    const had = save.reptes[run.hero] || [];
    save.reptes[run.hero] = list.map((r, i) => Math.min(r.goal, (had[i] || 0) + Math.max(0, Math.floor(add[i] || 0))));
    run.trk.add = list.map(() => 0);
  }
  const after = mastery(save, run.hero);
  const rows = after.list.map((r, i) => ({ ...r, gain: r.n - before.list[i].n, fresh: r.done && !before.list[i].done })).filter((r) => r.gain > 0);
  return { rows, opened: after.open && !before.open && after.alt ? after.alt.name : null };
}
// Per a proves: dona per fets tots els reptes d'un heroi ('feta') o posa-hi unes xifres ('9,20,7')
export const setMastery = (save, id, text) => {
  if (!REPTES[id]) return;
  const got = String(text).split(',').map(Number);
  save.reptes[id] = REPTES[id].map((r, i) => (text === 'feta' ? r.goal : Math.min(r.goal, Math.max(0, Math.floor(got[i]) || 0))));
};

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
  return { hp: Math.round(RULES.levelHp * n * 100), more: p.more, escort: p.escort, sparks: Math.round(RULES.levelSparks * n * 100), deep: n >= MAX_LEVEL };
}

// El que les millores donen a una partida nova
export function metaOf(save) {
  const l = (id) => levelOf(save, id);
  return { hp: l('vida'), atk: l('forca'), gold: l('estalvis') * 10, luck: l('sort'), aim: l('ull') * 0.5, rest: l('repos') * 2, harvest: l('collita') * 0.15, revive: l('ale'), price: l('regateig') * 0.1, start: l('butxaca') };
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
    if (run.deep) st.fons++; // vegades que ha vençut el cap amagat
    st.top = Math.max(st.top, run.level + 1); // 1 = normal, 2 = fondària 1…
  }
  st.kills += run.kills;
  st.pactes += run.pacts || 0;
  bankDex(save, run);
  st.best = Math.max(st.best, run.best);
  st.deepest = Math.max(st.deepest, run.rooms - (run.won ? 0 : 1));
  return sparks;
}
