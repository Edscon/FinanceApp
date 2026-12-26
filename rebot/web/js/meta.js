// meta.js — progressió permanent: espurnes, millores i herois. Només dades i regles (sense DOM).
import { HEROES } from './data.js';
import { DUNGEONS, beforeOf, nextOf, NIGHT, WELL_MAX, MAX_LEVEL, levelAt, DEEP_LEVEL, isMine, stretches } from './run.js';
import { HERO_MAX, rewardAt, priceOf, fromXp } from './herois.js';
import * as COFRES from './cofres.js';
import { REPTES, stateOf } from './mestria.js';
import { FITA, bankDex, normalizeDex } from './codex.js';
import * as PROESA from './proeses.js';
import { NITS, FANALS, FOES, GRAUS, MAX_GRAU } from './eixam-dades.js';

// cost[n] = espurnes per pujar del nivell n al n+1
// sub: què fa a l'Eixam, si també hi compta (vegeu alEixam a herois.js)
export const UPGRADES = [
  { id: 'vida', name: 'Vitalitat', desc: '+1 cor màxim.', sub: 'També a l’Eixam.', cost: [70, 180] },
  { id: 'forca', name: 'Força', desc: '+1 d’atac.', sub: 'A l’Eixam, els artefactes fan un 6 % més de mal.', cost: [25, 60, 120, 200] },
  { id: 'estalvis', name: 'Estalvis', desc: 'Comences amb 10 monedes més.', sub: 'També a l’Eixam.', cost: [20, 50, 100] },
  { id: 'sort', name: 'Sort', desc: 'Surten més relíquies rares.', sub: 'A l’Eixam, surten més artefactes que fan fusió amb els teus i troballes més bones.', cost: [40, 100, 180] },
  { id: 'ull', name: 'Bon ull', desc: 'Punteria més llarga.', cost: [35, 100] },
  { id: 'repos', name: 'Repòs', desc: 'Els caps finals curen 1 cor més.', cost: [50, 120] },
  { id: 'collita', name: 'Collita', desc: '+15 % d’espurnes a cada partida.', sub: 'També a l’Eixam.', cost: [60, 130, 220] },
  { id: 'ale', name: 'Segon alè', desc: 'Revius un cop per partida.', sub: 'També a l’Eixam.', cost: [220] },
  { id: 'regateig', name: 'Regateig', desc: 'La botiga és un 10 % més barata.', sub: 'A l’Eixam, els cofres del camp i canviar de targetes costen menys.', cost: [70, 150] },
  { id: 'butxaca', name: 'Butxaca', desc: 'Comences amb una relíquia comuna.', sub: 'A l’Eixam, comences amb un talismà.', cost: [160] },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const HERO_IDS = Object.keys(HEROES);

export function newSave() {
  // won: calabossos vençuts i fins a quina dificultat (1, Normal; 2, Difícil; 3, Infern; 4, Abisme). dungeon i level: el que s'ha triat per a la propera partida
  // abans: el mapa de rebots i la dificultat que hi havia triats quan es va passar a l'Eixam, per tornar-hi (vegeu setMode)
  // principal: ja s'ha obert el joc amb l'Eixam com a mode principal (el primer cop surt triat; després, el que es deixi)
  // v: 2 des que hi ha quatre dificultats (abans, amb una de sola de més, won 2 era la versió fosca, que ara és Infern)
  // vidres: la moneda per pujar els herois; lvl: el nivell de cada un (si no hi és, l'1)
  // cofres: els que falten per obrir; gifts: relíquies de sortida guardades; mis i regal: missions del dia i regal diari (vegeu cofres.js)
  // reptes: avenç dels tres reptes de cada heroi; alt: herois que juguen amb la variant de l'habilitat (vegeu mestria.js)
  // proeses: les fites d'un sol cop de l'Eixam (fetes, el que es porta de les altres i els herois que hi han vist l'alba; noves: per ensenyar);
  // receptes: fusions descobertes i quantes vegades s'ha fet cada una; reaccions i trob: el mateix, amb les de les menes i amb les troballes dels cofres; crida: la recepta marcada (vegeu proeses.js)
  // dex: enemics trobats (amb els vençuts de cada un), relíquies agafades i tractes fets amb la gent del camí; fites: les que ja s'han cobrat (vegeu codex.js)
  return { v: 2, sparks: 0, up: {}, heroes: ['fanaler'], hero: 'fanaler', vidres: 0, lvl: {}, cofres: {}, gifts: 0, mis: { day: 0, ids: [], n: {}, paid: {}, all: false }, regal: { day: 0, n: 0 }, rec: {}, nit: 'cementiri', grau: 0, pistes: {}, mina: { day: 0, pick: 'vidres' }, reptes: {}, alt: {}, dex: { e: {}, r: {}, g: {} }, fites: {}, proeses: { fetes: {}, n: {}, herois: {}, noves: [] }, receptes: {}, reaccions: {}, trob: {}, crida: null, tutor: false, won: {}, dungeon: 0, level: 0, abans: [0, 0], principal: false, stats: { runs: 0, wins: 0, kills: 0, best: 0, deepest: 0, fons: 0, pactes: 0, mines: 0, nits: 0, albes: 0 }, opts: { so: true, musica: true, vibra: true, idioma: null, text: 0, daltonic: false, calma: false } };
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
  let xpLeft = 0;
  COFRES.normalizeChests(s, raw);
  for (const id of HERO_IDS) {
    const lv = Math.min(HERO_MAX, num(raw.lvl && raw.lvl[id]));
    if (lv > 1) s.lvl[id] = lv;
    // Desats d'abans dels vidres: es conserva el nivell, i l'experiència que sobrava es canvia per vidres
    const old = !raw.lvl && raw.xp ? num(raw.xp[id]) : 0;
    if (old) {
      const { level, left } = fromXp(old);
      if (level > 1) s.lvl[id] = level;
      xpLeft += left;
    }
    const got = raw.reptes && raw.reptes[id];
    if (Array.isArray(got) && REPTES[id]) {
      const counts = REPTES[id].map((r, i) => Math.min(r.goal, num(got[i])));
      if (counts.some((n) => n > 0)) s.reptes[id] = counts;
    }
    if (raw.alt && raw.alt[id] === true && stateOf(id, s.reptes[id]).open) s.alt[id] = true;
  }
  s.vidres += Math.round(xpLeft / 12);
  // Qui ja ha jugat alguna partida no torna a passar pel tutorial
  s.tutor = raw.tutor === true || num(raw.stats && raw.stats.runs) > 0;
  s.dex = normalizeDex(raw.dex);
  for (const id in raw.fites || {}) if (FITA[id] && raw.fites[id] === true) s.fites[id] = true;
  if (raw.rec && num(raw.rec.vetlla)) s.rec.vetlla = Math.min(NIGHT, num(raw.rec.vetlla));
  if (raw.rec && num(raw.rec.pou)) s.rec.pou = Math.min(WELL_MAX, num(raw.rec.pou));
  // L'Eixam: els fanals de la millor nit i, si se n'ha guanyat cap, els segons de la més curta
  if (raw.rec && num(raw.rec.eixam)) s.rec.eixam = Math.min(6, num(raw.rec.eixam));
  if (raw.rec && num(raw.rec.alba)) s.rec.alba = num(raw.rec.alba);
  // Les altres nits de l'Eixam, cadascuna amb el seu rècord: { f: fanals, a: segons de la nit guanyada més curta }
  for (const id in NITS) {
    const r = raw.rec && raw.rec.nits && raw.rec.nits[id];
    if (id === 'cementiri' || !r || typeof r !== 'object') continue;
    const o = {};
    if (num(r.f)) o.f = Math.min(FANALS, num(r.f));
    if (num(r.a)) o.a = num(r.a);
    if (o.f || o.a) (s.rec.nits = s.rec.nits || {})[id] = o;
  }
  // Els graus de cada nit, del segon en amunt, cada un amb el seu rècord (el del primer és el de la nit)
  for (const id in NITS) {
    const R = raw.rec && raw.rec.graus && raw.rec.graus[id];
    if (!R || typeof R !== 'object') continue;
    for (let g = 1; g <= MAX_GRAU; g++) {
      const r = R[g];
      if (!r || typeof r !== 'object') continue;
      const o = {};
      if (num(r.f)) o.f = Math.min(FANALS, num(r.f));
      if (num(r.a)) o.a = num(r.a);
      if (!o.f && !o.a) continue;
      const G = (s.rec.graus = s.rec.graus || {});
      (G[id] = G[id] || {})[g] = o;
    }
  }
  PROESA.normalizeFeats(s, raw, HEROES);
  s.nit = setNight(s, raw.nit) ? raw.nit : 'cementiri';
  s.grau = setGrade(s, raw.grau) ? raw.grau : 0;
  for (const id in raw.pistes || {}) if (FOES[id] && FOES[id].pista && raw.pistes[id]) s.pistes[id] = 1; // enemics de l'Eixam dels quals ja s'ha ensenyat la pista
  if (raw.pistes && raw.pistes.cofre) s.pistes.cofre = 1; // i la dels cofres del camp
  s.pouAvall = !!raw.pouAvall;
  if (raw.mina) s.mina = { day: num(raw.mina.day), pick: COFRES.VETES.some((v) => v.id === raw.mina.pick) ? raw.mina.pick : 'vidres' };
  for (const d of DUNGEONS) {
    const n = Math.min(MAX_LEVEL + 1, num(raw.won && raw.won[d.id]));
    if (n) s.won[d.id] = !(raw.v >= 2) && n > 1 ? DEEP_LEVEL + 1 : n;
  }
  // Desats d'abans dels calabossos: tenir oberta alguna fondària vol dir haver vençut la Baixada
  if (num(raw.depth) > 0) s.won.baixada = Math.max(s.won.baixada || 0, num(raw.stats && raw.stats.fons) > 0 ? DEEP_LEVEL + 1 : 1);
  for (const k in s.stats) s.stats[k] = num(raw.stats && raw.stats[k]);
  // El mapa de rebots on s'era abans de passar a l'Eixam, si encara és obert
  const ab = Array.isArray(raw.abans) ? raw.abans.map(num) : [0, 0];
  if (DUNGEONS[ab[0]] && !DUNGEONS[ab[0]].swarm && setDungeon(s, ab[0])) setLevel(s, ab[1]);
  s.abans = [s.dungeon, s.level];
  s.principal = raw.principal === true;
  setDungeon(s, num(raw.dungeon));
  setLevel(s, raw.won ? (raw.v >= 2 || !num(raw.level) ? num(raw.level) : DEEP_LEVEL) : 0);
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
  COFRES.progress(save, { puja: 1 });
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

// Nivell propi d'un heroi: { level, into, need }: els vidres que hi ha i els que calen (need és null al nivell màxim)
export const heroLevel = (save, id) => {
  const level = save.lvl[id] || 1;
  const need = priceOf(level);
  return { level, into: need === null ? 0 : Math.min(save.vidres, need), need };
};
// El que donarà el nivell següent, o null al màxim
export const heroNext = (save, id) => {
  const { level } = heroLevel(save, id);
  return level < HERO_MAX ? { level: level + 1, ...rewardAt(id, level + 1) } : null;
};
export const canLevel = (save, id) => {
  const { level } = heroLevel(save, id);
  return save.heroes.includes(id) && level < HERO_MAX && save.vidres >= priceOf(level);
};
// Puja un heroi de nivell pagant-ho amb vidres. Retorna el que ha guanyat, o null
export function levelUp(save, id) {
  if (!canLevel(save, id)) return null;
  const { level, need } = heroLevel(save, id);
  save.vidres -= need;
  save.lvl[id] = level + 1;
  COFRES.progress(save, { puja: 1 });
  return { level: level + 1, ...rewardAt(id, level + 1) };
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
  save.lvl[id] = Math.max(1, Math.min(HERO_MAX, Math.floor(level)));
};

// Hi ha alguna millora o algun heroi que es pugui pagar ara mateix?
export const affordable = (save) =>
  UPGRADES.some((u) => {
    const c = costOf(save, u.id);
    return c !== null && c <= save.sparks;
  }) || HERO_IDS.some((id) => !save.heroes.includes(id) && HEROES[id].cost <= save.sparks);

// Calabossos: cada un s'obre en vèncer l'anterior, i cada dificultat, en vèncer-lo en l'anterior
export const wonAt = (save, i) => save.won[DUNGEONS[i].id] || 0;
// La Vetlla i el Pou són modes a part: s'obren en passar unes quantes sales seguides en una partida (`at`), i no van a la cua dels calabossos
export const isOpen = (save, i) => (DUNGEONS[i].at ? save.stats.deepest >= DUNGEONS[i].at || save.stats.wins > 0 : i === 0 || wonAt(save, beforeOf(i)) > 0);
export const openIds = (save) => DUNGEONS.filter((d, i) => isOpen(save, i)).map((d) => d.id);
// Tram del Pou des d'on comença la partida (0 = des de dalt): l'últim que s'ha superat, si s'ha triat així
export const wellFrom = (save) => (save.pouAvall && save.rec.pou > 1 ? save.rec.pou - 1 : 0);
export function setDungeon(save, i) {
  if (!DUNGEONS[i] || !isOpen(save, i)) return false;
  if (DUNGEONS[i].swarm && !DUNGEONS[save.dungeon].swarm) save.abans = [save.dungeon, save.level];
  save.dungeon = i;
  save.level = 0;
  return true;
}
// Canvia de mode: l'Eixam o els rebots, que tornen al mapa i la dificultat que s'hi havien triat. Retorna si ha canviat res
export function setMode(save, swarm) {
  if (!!DUNGEONS[save.dungeon].swarm === swarm) return false;
  if (swarm) return setDungeon(save, DUNGEONS.findIndex((d) => d.swarm));
  const [i, n] = save.abans;
  if (!setDungeon(save, i)) setDungeon(save, 0);
  else setLevel(save, n);
  return true;
}
export function setLevel(save, n) {
  if (!Number.isInteger(n) || n < 0 || n > MAX_LEVEL || wonAt(save, save.dungeon) < n) return false;
  save.level = n;
  return true;
}
// Què obre aquesta partida: { next: el calabós següent, level: la dificultat nova d'aquest }; null si res de nou
export function opens(save, run) {
  const i = run.dungeon || 0;
  const lv = run.level || 0;
  if (!run.won || DUNGEONS[i].at || wonAt(save, i) > lv) return null;
  const next = DUNGEONS[nextOf(i)];
  const out = { next: (!wonAt(save, i) && next) || null, level: lv < MAX_LEVEL ? lv + 1 : 0 };
  return out.next || out.level ? out : null;
}
// Què canvia en una dificultat d'un calabós, per explicar-ho a la llista de mapes
export function levelInfo(i, n) {
  const p = levelAt(n);
  return { name: p.name, rule: p.rule, hp: Math.round((p.hp - 1) * 100), sparks: Math.round(p.sparks * 100), deep: n >= DEEP_LEVEL && !!DUNGEONS[i].deep };
}

// El que les millores donen a una partida nova
export function metaOf(save) {
  const l = (id) => levelOf(save, id);
  return { hp: l('vida'), atk: l('forca'), gold: l('estalvis') * 10, luck: l('sort'), aim: l('ull') * 0.5, rest: l('repos') * 2, harvest: l('collita') * 0.15, revive: l('ale'), price: l('regateig') * 0.1, start: l('butxaca'), gift: save.gifts > 0 ? 1 : 0 };
}

// ---------- Les nits de l'Eixam ----------

// El rècord d'una nit en un grau: { fanals: els de la millor, alba: segons de la nit guanyada més curta (0 si encara no s'hi ha fet de dia) }
// El del Cementiri es desa on es desava quan era l'única nit; els dels graus de més amunt, a rec.graus[nit][grau].
export function nightRec(save, id, grau = 0) {
  const G = save.rec.graus && save.rec.graus[id];
  const r = grau > 0 ? (G && G[grau]) || {} : id === 'cementiri' ? { f: save.rec.eixam, a: save.rec.alba } : (save.rec.nits && save.rec.nits[id]) || {};
  return { fanals: r.f || 0, alba: r.a || 0 };
}
// Cada nit s'obre fent-se de dia a l'anterior
export const nightOpen = (save, id) => !!NITS[id] && !NITS[id].aviat && (!NITS[id].obre || nightRec(save, NITS[id].obre).alba > 0);
export const nightOf = (save) => (nightOpen(save, save.nit) ? save.nit : 'cementiri');
// Quants graus d'una nit s'han guanyat, de seguit i des del primer: el següent és el més alt que es pot triar
export function nightWon(save, id) {
  let n = 0;
  while (n <= MAX_GRAU && nightRec(save, id, n).alba > 0) n++;
  return n;
}
export const gradeOpen = (save, id, grau) => nightOpen(save, id) && Number.isInteger(grau) && grau >= 0 && grau <= MAX_GRAU && nightWon(save, id) >= grau;
export const gradeOf = (save) => (gradeOpen(save, nightOf(save), save.grau || 0) ? save.grau || 0 : 0);
export function setNight(save, id) {
  if (!nightOpen(save, id)) return false;
  save.nit = id;
  save.grau = gradeOf(save); // el grau triat es conserva si aquí també és obert
  return true;
}
export function setGrade(save, n) {
  if (!gradeOpen(save, nightOf(save), n)) return false;
  save.grau = n;
  return true;
}
// Què canvia en un grau d'una nit, per explicar-ho a «Modes»
export function gradeInfo(n) {
  const g = GRAUS[n] || GRAUS[0];
  return { name: g.name, rule: g.rule, hp: Math.round((g.hp - 1) * 100), sparks: Math.round(g.premi * 100) };
}

// Tanca una nit de l'Eixam. n: { nit, grau, won, t, kills, lit, gold, elits }. Retorna { sparks, vidres, chests, record, obre, puja }
// Un cofre de fusta per cada tres fanals i, si es fa de dia, un de ferro (d'or el primer cop que s'hi fa en aquella nit i aquell grau).
// obre: la nit que s'acaba d'obrir, si n'hi ha. puja: el grau que s'acaba d'obrir en aquesta nit (0 si cap).
// Les proeses de l'Eixam, amb el que es porta fet de cada una
export const feats = (save) => PROESA.llista(save, (nit, grau) => nightRec(save, nit, grau));
// Dona per fetes les que ja ho són, també les que es van guanyar abans que hi hagués proeses. Retorna quines
export function settleFeats(save) {
  const noves = PROESA.cobra(save, (nit, grau) => nightRec(save, nit, grau));
  save.proeses.noves.push(...noves);
  return noves;
}

export function bankSwarm(save, n) {
  n = { cofres: 0, ...n };
  const st = save.stats;
  const nit = NITS[n.nit] ? n.nit : 'cementiri';
  const grau = Number.isInteger(n.grau) && GRAUS[n.grau] ? n.grau : 0;
  const abans = nightRec(save, nit, grau);
  const guanyats = nightWon(save, nit);
  const sparks = Math.round((n.lit * 5 + n.cofres * 2.5 + (n.won ? 25 : 0)) * NITS[nit].paga * (1 + GRAUS[grau].premi) * (1 + metaOf(save).harvest));
  const vidres = Math.round((n.elits + (n.won ? 8 : 0)) * (1 + GRAUS[grau].premi));
  const chests = Array(Math.floor(n.lit / 3)).fill('fusta');
  if (n.won) chests.push(abans.alba ? 'ferro' : 'or');
  const record = n.won ? !abans.alba || n.t < abans.alba : n.lit > abans.fanals && st.nits > 0;
  save.sparks += sparks;
  save.vidres += vidres;
  for (const id of chests) COFRES.addChest(save, id);
  COFRES.progress(save, { sales: n.lit, enemics: n.kills, elits: n.elits, caps: n.won ? 1 : 0, fusions: n.foses, reaccions: n.reaccions, compres: n.compres, nivell: n.level, camp: n.cofres });
  const fanals = Math.max(abans.fanals, n.lit);
  const alba = n.won ? Math.min(abans.alba || Infinity, Math.max(1, Math.floor(n.t))) : abans.alba;
  if (fanals || alba) {
    const r = {};
    if (fanals) r.f = fanals;
    if (alba) r.a = alba;
    if (grau > 0) {
      const G = (save.rec.graus = save.rec.graus || {});
      (G[nit] = G[nit] || {})[grau] = r;
    } else if (nit === 'cementiri') {
      if (fanals) save.rec.eixam = fanals;
      if (alba) save.rec.alba = alba;
    } else (save.rec.nits = save.rec.nits || {})[nit] = r;
  }
  st.nits++;
  if (n.won) st.albes++;
  const obre = n.won && !abans.alba && !grau ? Object.keys(NITS).find((id) => NITS[id].obre === nit && !NITS[id].aviat) || null : null;
  const ara = nightWon(save, nit);
  PROESA.apunta(save, n);
  const proeses = settleFeats(save);
  return { sparks, vidres, chests, record, obre, puja: ara > guanyats && ara <= MAX_GRAU ? ara : 0, proeses };
}

// Tanca una partida: suma les espurnes, els vidres i els cofres, i actualitza missions i estadístiques.
// Retorna { vidres, chests, sparks }: el que s'ha guanyat a part de les espurnes de la partida (a la Mina, amb el premi triat)
export function bankRun(save, run, sparks) {
  const open = opens(save, run);
  const first = run.won && wonAt(save, run.dungeon || 0) <= (run.level || 0);
  const mine = isMine(run);
  const prize = mine && run.won && !COFRES.mineDone(save, run.day) ? COFRES.veta(save).prize : {};
  const vidres = COFRES.vidresOf(run) + (prize.vidres || 0);
  const chests = COFRES.chestsOf(run, first, save.rec.pou || 0);
  if (prize.cofre) chests.push(prize.cofre);
  save.vidres += vidres;
  for (const id of chests) COFRES.addChest(save, id);
  COFRES.progress(save, COFRES.progressOf(run));
  if (mine && run.won) {
    save.mina.day = Math.max(save.mina.day, run.day);
    if (Object.keys(prize).length) save.stats.mines++;
  } else if (run.won) {
    const d = DUNGEONS[run.dungeon || 0];
    save.won[d.id] = Math.max(save.won[d.id] || 0, (run.level || 0) + 1);
    // El següent queda triat per a la propera partida
    if (open && open.next) setDungeon(save, (run.dungeon || 0) + 1);
  }
  // Rècord de la Vetlla: hores aguantades
  // I del Pou: l'últim tram superat
  if (stretches(run) > 0) save.rec.pou = Math.max(save.rec.pou || 0, run.zone);
  if (run.hours) save.rec[DUNGEONS[run.dungeon].id] = Math.max(save.rec[DUNGEONS[run.dungeon].id] || 0, run.hours);
  save.sparks += sparks + (prize.sparks || 0);
  const st = save.stats;
  st.runs++;
  if (run.won && !mine) {
    st.wins++;
    if (run.deep) st.fons++; // vegades que ha vençut el cap amagat
  }
  st.kills += run.kills;
  st.pactes += run.pacts || 0;
  bankDex(save, run);
  st.best = Math.max(st.best, run.best);
  st.deepest = Math.max(st.deepest, run.rooms - (run.won ? 0 : 1));
  return { vidres, chests, sparks: prize.sparks || 0, paid: Object.keys(prize).length > 0 };
}
