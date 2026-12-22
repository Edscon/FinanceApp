// run.js — estructura d'una partida: zones, sales, portes i recompenses. Només dades i regles.
import { RW, RH } from './scene.js';
import { combatRoom, START } from './rooms.js';
import { HEROES, ENEMIES } from './data.js';
import { computeMods, rollRelics, PRICE, RELIC } from './relics.js';

export const ZONE_LEN = 6; // sales per zona; l'última és el cap final

// pool: [tipus, pes, sala a partir de la qual pot sortir]
export const ZONES = [
  { id: 'cripta', name: 'Cripta', theme: 'cripta', hp: 1, pool: [['rata', 3, 1], ['ratpenat', 2, 2], ['ull', 1.2, 3]], elite: 'banyut', boss: 'campana', adds: 'rata', feat: { spikes: [0, 2] } },
  { id: 'pantà', name: 'Pantà', theme: 'pantà', hp: 1.5, pool: [['llot', 2.2, 1], ['gripau', 2, 1], ['cargol', 1.8, 1], ['bolet', 1.2, 2], ['ratpenat', 1, 2]], elite: 'gripau_vell', boss: 'flor', adds: 'cargol', feat: { bumpers: [1, 2], spikes: [0, 1] } },
  { id: 'brasa', name: 'Brasa', theme: 'brasa', hp: 2.2, pool: [['calavera', 2, 1], ['bomba', 2, 1], ['espinos', 1.8, 1], ['ull', 1.2, 2], ['ratpenat', 1.2, 1]], elite: 'espinos_gros', boss: 'forjador', adds: 'bomba', feat: { lava: [1, 2], spikes: [0, 1] } },
];

export const KINDS = {
  combat: { name: 'Combat', icon: 'combat' },
  hard: { name: 'Combat dur', icon: 'hard', hint: 'Més enemics. Dona una relíquia.' },
  elite: { name: 'Elit', icon: 'elite', hint: 'Un enemic gros. Dona una relíquia millor.' },
  cofre: { name: 'Tresor', icon: 'cofre' },
  botiga: { name: 'Botiga', icon: 'botiga' },
  font: { name: 'Font', icon: 'font' },
  cap: { name: 'Cap final', icon: 'cap' },
  next: { name: 'Baixada', icon: 'next' },
};

export function rrand(run) {
  const a = (run.rs = (run.rs + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// meta: el que donen les millores permanents (vegeu metaOf a meta.js)
export function newRun(seed, hero = 'fanaler', meta = {}) {
  const h = HEROES[hero];
  const maxHp = h.hp + (meta.hp || 0) * 2;
  return {
    seed,
    rs: Math.imul(seed + 7, 2654435761) | 0,
    hero,
    meta: { hp: 0, atk: 0, gold: 0, luck: 0, aim: 0, rest: 0, harvest: 0, revive: 0, ...meta },
    revives: meta.revive || 0, // vegades que encara pot reviure
    zone: 0,
    step: 0,
    rooms: 0,
    hp: maxHp,
    baseMaxHp: maxHp,
    gold: meta.gold || 0,
    earned: 0, // or total recollit
    sparks: 0,
    relics: [],
    vampN: 0,
    kills: 0,
    best: 0,
    kind: null,
    last: null, // tipus de l'última sala no de combat
    won: false,
  };
}

export const modsOf = (run) => computeMods(run.relics, HEROES[run.hero].mods, { add: { aim: run.meta.aim } });
export const maxHpOf = (run) => run.baseMaxHp + modsOf(run).maxHp;

const pick = (run, table) => {
  let total = 0;
  for (const t of table) total += t[1];
  let k = rrand(run) * total;
  for (const t of table) {
    k -= t[1];
    if (k <= 0) return t[0];
  }
  return table[0][0];
};

// Portes que s'oferiran en acabar la sala actual
export function nextDoors(run) {
  const next = run.step + 1;
  if (run.step >= ZONE_LEN) return ['next'];
  if (next === ZONE_LEN) return ['cap'];
  if (next === ZONE_LEN - 1) return run.gold >= 28 ? ['font', 'botiga'] : ['font', 'hard'];
  const fight = [['combat', 5], ['hard', 3]];
  if (next >= 3) fight.push(['elite', 1.6]);
  const other = [['cofre', 2.2], ['botiga', run.gold >= 28 ? 1.8 : 0.3], ['font', run.hp < maxHpOf(run) - 1 ? 1.2 : 0.1]].filter((t) => t[0] !== run.last);
  const out = [pick(run, fight)];
  const n = rrand(run) < 0.55 ? 3 : 2;
  for (let tries = 0; out.length < n && tries < 24; tries++) {
    const k = rrand(run) < 0.62 && other.length ? pick(run, other) : pick(run, fight);
    if (!out.includes(k)) out.push(k);
  }
  // barreja
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rrand(run) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function doorSlots(kinds) {
  return kinds.map((kind, i) => ({ kind, x: Math.round((RW * (i + 1)) / (kinds.length + 1)), w: 24 }));
}

const scaled = (type, zone, k = 1) => Math.round(ENEMIES[type].hp * zone.hp * k);

// Entra a una sala del tipus triat i en construeix la descripció per a la simulació.
// `o.pool` i `o.count` permeten forçar els enemics (per a proves).
export function enterRoom(run, kind, o = {}) {
  if (kind === 'next') {
    run.zone++;
    run.step = 0;
    kind = 'combat';
    run.hp = Math.min(maxHpOf(run), run.hp + run.meta.rest);
  }
  run.step++;
  run.rooms++;
  run.kind = kind;
  if (kind === 'cofre' || kind === 'botiga' || kind === 'font') run.last = kind;
  const zone = ZONES[run.zone];
  const seed = (Math.floor(rrand(run) * 1e9) | 0) + run.rooms;
  const depth = run.zone * ZONE_LEN + run.step;
  const pool = o.pool || zone.pool.filter((p) => run.step >= (p[2] || 1)).map((p) => [p[0], p[1]]);
  // Perills propis de la zona: [mínim, màxim] per sala
  const feat = {};
  for (const k in zone.feat) feat[k] = zone.feat[k][0] + ((seed >>> (k.length + 1)) % (zone.feat[k][1] - zone.feat[k][0] + 1));
  let spec;
  if (kind === 'combat' || kind === 'hard') {
    const count = o.count || Math.min(7, 2 + Math.ceil(run.step / 2) + run.zone + (kind === 'hard' ? 2 : 0));
    if (run.zone === 0 && run.step === 1) feat.spikes = 0;
    spec = combatRoom(seed, { pool, count, pits: depth % 2 === 0 || kind === 'hard' ? 1 : 0, rocks: 2 + (seed % 2) - (feat.bumpers ? 1 : 0), crystals: 1 + (kind === 'hard' ? 1 : 0), jars: 2 + (seed % 2), ...feat });
  } else if (kind === 'elite' || kind === 'cap') {
    const boss = kind === 'cap';
    spec = combatRoom(seed, { pool: [[zone.adds, 1]], count: boss ? 3 : 2, pits: 0, rocks: boss ? 1 : 2, crystals: 2, jars: 2, keepTop: true, ...(boss ? {} : feat) });
    const type = boss ? zone.boss : zone.elite;
    spec.enemies.unshift({ type, x: RW / 2, y: 46, hp: scaled(type, zone), boss });
  } else {
    spec = combatRoom(seed, { pool: [], count: 0, pits: 0, rocks: 0, crystals: 0, jars: kind === 'cofre' ? 3 : 2, keepTop: true });
    if (kind === 'cofre') spec.props.push({ type: 'cofre', x: RW / 2, y: RH * 0.4 });
    if (kind === 'font') spec.props.push({ type: 'font', x: RW / 2, y: RH * 0.4 });
    if (kind === 'botiga') spec.props.push({ type: 'mercader', x: RW / 2, y: RH * 0.36 });
  }
  for (const e of spec.enemies) if (!e.hp) e.hp = scaled(e.type, zone);
  const h = HEROES[run.hero];
  spec.kind = kind;
  spec.scale = zone.hp;
  spec.start = START.slice();
  spec.hero = { type: run.hero, hp: run.hp, maxHp: run.baseMaxHp, atk: h.atk + run.meta.atk, speed: h.speed };
  spec.mods = modsOf(run);
  spec.vampN = run.vampN;
  const last = run.zone === ZONES.length - 1 && kind === 'cap';
  spec.doors = last ? [] : doorSlots(nextDoors(run));
  return { spec, seed, zone, kind, last };
}

// Recompensa en netejar una sala
export function rewardOf(run, kind) {
  if (kind === 'hard') return { relics: 3, luck: 0 };
  if (kind === 'elite') return { relics: 3, luck: 1, sparks: 3 };
  if (kind === 'cap') return { relics: 3, luck: 2, sparks: 10, heal: 4 };
  return null;
}

export function offer(run, n = 3, luck = 0) {
  return rollRelics(() => rrand(run), run.relics, n, luck + run.meta.luck * 0.5);
}

export function shopStock(run) {
  const items = offer(run, 3, 0.5).map((r) => ({ relic: r.id, price: Math.round(PRICE[r.rar] * (0.9 + rrand(run) * 0.25)) }));
  items.push({ heal: 2, price: 12 + run.zone * 5 });
  return items;
}

export function addRelic(run, id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  const r = RELIC[id];
  if (r.heal) run.hp = Math.min(maxHpOf(run), run.hp + r.heal);
}

// Espurnes que s'emporta el jugador en acabar la partida
export function payout(run) {
  return Math.round((run.sparks + run.rooms + (run.won ? 20 : 0)) * (1 + run.meta.harvest));
}
