// meta.js — progressió permanent: millores, herois i el que es guanya a cada partida. Només dades i regles (sense DOM).
import { HEROES } from './data.js';
import { DUNGEONS, BAIXADA, EIXAM, MAX_LEVEL, levelAt, DEEP_LEVEL } from './run.js';
import { HERO_MAX, rewardAt, priceOf, fromXp } from './herois.js';
import * as FRAG from './fragments.js';
import * as BOTIGA from './botiga.js';
import * as COFRES from './cofres.js';
import * as MISSIONS from './missions.js';
import * as TEMPORADA from './temporada.js';
import * as VESTITS from './vestits.js';
import * as CORB from './corb.js';
import * as PRODUCTES from './productes.js';
import { REPTES, stateOf } from './mestria.js';
import { FITA, bankDex, normalizeDex } from './codex.js';
import * as PROESA from './proeses.js';
import * as RANG from './rang.js';
import * as EQUIP from './equip.js';
import * as MONEDA from './monedes.js';
import * as SALA from './masmorra.js';
import * as ARENA from './arena.js';
import * as MAPA from './mapes.js';
import { hiEs } from './i18n.js';
import * as COMPTE from './compte.js';
import * as ASSOL from './assoliments.js';
import * as ASSIST from './assistencia.js';
import * as GUIA from './guia.js';
import { QUALITATS, ESGLAONS } from './qualitat.js';
import { RUTA, MAPES, PASSOS, DARRER, FANALS, FOES, PISTES, GRAUS, MAX_GRAU } from './eixam-dades.js';

// Les millores permanents: vuit, de deu nivells cada una. No es trien: es paga amb granats i en toca una a l'atzar (vegeu `millora`).
// k: el que dona cada nivell. diu: com s'ensenya, amb el número que torna `dona`. rebots: si també compta al mode de rebots
export const NIVELLS = 10;
export const UPGRADES = [
  { id: 'mal', name: 'Mal', diu: '+{n} % de mal', k: 0.08, rebots: true },
  { id: 'cors', name: 'Vida', diu: '+{n} cors', k: 0.5, rebots: true },
  { id: 'rapid', name: 'Velocitat', diu: '+{n} % de velocitat', k: 0.015, rebots: true },
  { id: 'recarrega', name: 'Recàrrega', diu: 'Els atacs, un {n} % més seguits', k: 0.025 },
  { id: 'saber', name: 'Experiència', diu: '+{n} % d’experiència', k: 0.04 },
  { id: 'crit', name: 'Crític', diu: '+{n} % de cops crítics', k: 0.015 },
  { id: 'critmal', name: 'Mal del crític', diu: 'Els crítics, un {n} % més forts', k: 0.1 },
  { id: 'cura', name: 'Curació', diu: 'Mig cor cada {n} segons', k: [150, 10], rebots: true },
];
export const UPGRADE = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const HERO_IDS = Object.keys(HEROES);

export function newSave() {
  // won.baixada: fins a quina dificultat s'ha vençut la Baixada (1, Normal; 2, Difícil; 3, Infern; 4, Abisme). dungeon i level: on es juga la propera partida, i la dificultat
  // A l'inici hi ha sempre l'Eixam; abans: la dificultat triada a «Rebots», per quan s'hi entra (vegeu setMode i triaRebots)
  // rang: les millors partides de l'Eixam (vegeu rang.js)
  // compte: qui juga, el codi per convidar i els amics (vegeu compte.js)
  // v: 2 des que hi ha quatre dificultats (abans, amb una de sola de més, won 2 era la versió fosca, que ara és Infern)
  //    3 des que els granats, i tot el que es paga i es dona amb granats, valen cinc cops més (0.088)
  //    4 des que l'únic mode de rebots és la Baixada (0.098): abans n'hi havia cinc més, i l'Eixam era el setè de la llista
  // equip: les peces que es tenen i les que es porten posades (vegeu equip.js)
  // granats, safirs, espelmes i torxes ({ n, t }): les quatre monedes (vegeu monedes.js); sala i arena: la masmorra dels safirs i l'Arena (vegeu masmorra.js i arena.js); canvi: els granats que ha donat canviar les espurnes, fins que s'ha dit
  // frag: els fragments que es tenen de cada heroi (vegeu fragments.js); lvl: el nivell de cada un (si no hi és, l'1)
  // cofres: quantes claus hi ha de cada cofre i de cada gerra; obres, diari i tria: el nivell dels cofres bons, els de franc d'avui i la calaixera a mig obrir; gifts: relíquies de sortida guardades; regal: el regal diari (vegeu cofres.js); mis: les missions i el passi (vegeu missions.js)
  // temp: el passi de temporada (vegeu temporada.js); vestits: els aspectes que es tenen i el que duu cada heroi (vegeu vestits.js)
  // parada: els objectes de la botiga del dia; lots: els d'herois de la setmana i a qui van; comprats: quants cops s'ha pagat cada producte (vegeu botiga.js)
  // corb i guardiola: els lots del Corb que ja s'han agafat, i els safirs que s'ha empassat la guardiola (vegeu corb.js)
  // reptes: avenç dels tres reptes de cada heroi; alt: herois que juguen amb la variant de l'habilitat (vegeu mestria.js)
  // proeses: les fites d'un sol cop de l'Eixam (fetes, el que es porta de les altres i els herois que hi han vençut un cap; noves: per ensenyar);
  // mapa: el mapa triat, la dificultat de cada un, els premis del cofre que ja s'han cobrat i les millors marques (vegeu mapes.js)
  // receptes i fusions: les grans fusions i les de qualsevol altra parella («orbes+tro») que s'han descobert, i quantes vegades s'ha fet cada una; reaccions, trob i ultis: el mateix, amb les de les menes, amb les troballes dels cofres i amb les ultis que s'han triat; crida: la recepta marcada (vegeu proeses.js)
  // dex: enemics trobats (amb els vençuts de cada un), relíquies agafades i tractes fets amb la gent del camí; fites: les que ja s'han cobrat (vegeu codex.js)
  return { v: 5, rebuts: [], mil: {}, heroes: ['fanaler'], hero: 'fanaler', granats: 0, safirs: 0, espelmes: MONEDA.PER_COMENCAR, sala: SALA.buida(), arena: ARENA.buida(), compte: COMPTE.buit(), torxes: { n: MONEDA.TORXA.max, t: 0 }, equip: EQUIP.buit(), frag: {}, lvl: {}, cofres: {}, obres: COFRES.buitObres(), diari: { dia: 0, fets: {} }, parada: BOTIGA.buida(), lots: BOTIGA.buitsLots(), beneits: [], corb: CORB.buit(), guardiola: CORB.buida(), comprats: {}, gifts: 0, mis: MISSIONS.buides(), temp: TEMPORADA.buida(), vestits: VESTITS.buits(), assist: ASSIST.buit(), guia: GUIA.buida(), rec: {}, grau: 0, mapa: MAPA.buit(), pistes: {}, reptes: {}, alt: {}, dex: { e: {}, r: {}, g: {} }, fites: {}, ass: ASSOL.buit(), proeses: { fetes: {}, n: {}, herois: {}, noves: [] }, receptes: {}, fusions: {}, reaccions: {}, trob: {}, ultis: {}, crida: null, tutor: false, won: {}, dungeon: 0, level: 0, abans: 0, rang: [], stats: { runs: 0, wins: 0, kills: 0, best: 0, deepest: 0, fons: 0, pactes: 0, nits: 0, albes: 0, viatges: 0 }, opts: { so: true, musica: true, vibra: true, idioma: null, text: 0, daltonic: false, calma: false, salta: false, dibuix: 'auto' }, fluid: null };
}

// Començar de zero: tot nou, menys els ajustos, qui juga (nom, codi i premis dels amics) i les compres que Google encara té per tancar
export const deZero = (save) => ({ ...newSave(), opts: save.opts, compte: { ...save.compte, nou: true }, rebuts: save.rebuts });

// Repara una partida desada: treu el que no es coneix i limita els nivells
export function normalize(raw) {
  const s = newSave();
  if (!raw || typeof raw !== 'object') return s;
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  for (const u of UPGRADES) {
    const n = Math.min(NIVELLS, num(raw.mil && raw.mil[u.id]));
    if (n) s.mil[u.id] = n;
  }
  for (const id of Array.isArray(raw.heroes) ? raw.heroes : []) if (HEROES[id] && !s.heroes.includes(id)) s.heroes.push(id);
  if (s.heroes.includes(raw.hero)) s.hero = raw.hero;
  let xpLeft = 0;
  COFRES.normalizeChests(s, raw);
  MISSIONS.normalitza(s, raw, num);
  TEMPORADA.normalitza(s, raw, num);
  VESTITS.normalitza(s, raw);
  MONEDA.normalitza(s, raw, num);
  SALA.normalitza(s, raw, num);
  ARENA.normalitza(s, raw, num);
  COMPTE.normalitza(s, raw, num);
  EQUIP.normalitza(s, raw, num);
  // Qui ja jugava abans que hi hagués equipament (0.063) troba dos cofres per estrenar-lo
  if (!raw.equip && num(raw.stats && raw.stats.runs) > 0) COFRES.donaClau(s, 'ferro', 2);
  for (const id of HERO_IDS) {
    const lv = Math.min(HERO_MAX, num(raw.lvl && raw.lvl[id]));
    if (lv > 1) s.lvl[id] = lv;
    // Desats d'abans dels granats: es conserva el nivell, i l'experiència que sobrava es canvia per granats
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
  s.granats += Math.round(xpLeft / 12);
  FRAG.normalitza(s, raw, num);
  BOTIGA.normalitza(s, raw, num);
  CORB.normalitza(s, raw, num);
  PRODUCTES.normalitza(s, raw);
  // Qui ja jugava quan els herois pujaven amb granats (fins a la 0.067) els conserva, i troba els safirs de quatre gerres per començar a trobar fragments
  if (!raw.frag && (num(raw.stats && raw.stats.runs) > 0 || num(raw.stats && raw.stats.nits) > 0)) COFRES.donaClau(s, 'fang', 4);
  // Qui ja ha jugat alguna partida no torna a passar pel tutorial
  s.tutor = raw.tutor === true || num(raw.stats && raw.stats.runs) > 0;
  s.dex = normalizeDex(raw.dex);
  for (const id in raw.fites || {}) if (FITA[id] && raw.fites[id] === true) s.fites[id] = true;
  normalizeTrip(s, raw.rec, num, !Array.isArray(raw.rang));
  s.rang = RANG.normalitza(raw.rang, HEROES, s.rec.viatge, num);
  MAPA.normalitza(s, raw, num);
  ASSOL.normalitza(s, raw, num);
  ASSIST.normalitza(s, raw, num);
  GUIA.normalitza(s, raw, num);
  PROESA.normalizeFeats(s, raw, HEROES);
  s.grau = gradeOpen(s, raw.grau) ? raw.grau : 0;
  for (const id in raw.pistes || {}) if (FOES[id] && FOES[id].pista && raw.pistes[id]) s.pistes[id] = 1; // enemics de l'Eixam dels quals ja s'ha ensenyat la pista
  for (const k of PISTES) if (raw.pistes && raw.pistes[k]) s.pistes[k] = 1; // i les altres: els cofres, el portal, els altars, el far…
  const vencut = Math.min(MAX_LEVEL + 1, num(raw.won && raw.won.baixada));
  if (vencut) s.won.baixada = !(raw.v >= 2) && vencut > 1 ? DEEP_LEVEL + 1 : vencut;
  // Els primers desats: tenir oberta alguna fondària vol dir haver vençut la Baixada
  if (num(raw.depth) > 0) s.won.baixada = Math.max(s.won.baixada || 0, num(raw.stats && raw.stats.fons) > 0 ? DEEP_LEVEL + 1 : 1);
  for (const k in s.stats) s.stats[k] = num(raw.stats && raw.stats[k]);
  // La dificultat triada als rebots. Fins a la 0.097 era [quin mapa, quina dificultat]: la dels mapes que ja no hi són no val
  const ab = Array.isArray(raw.abans) ? (num(raw.abans[0]) ? 0 : num(raw.abans[1])) : num(raw.abans);
  s.abans = ab <= MAX_LEVEL && wonAt(s) >= ab ? ab : 0;
  const on = num(raw.dungeon);
  s.dungeon = raw.v >= 4 ? (DUNGEONS[on] ? on : BAIXADA) : on === 6 ? EIXAM : BAIXADA;
  if (s.dungeon === BAIXADA && (raw.v >= 4 || !on)) setLevel(s, raw.won ? (raw.v >= 2 || !num(raw.level) ? num(raw.level) : DEEP_LEVEL) : 0);
  for (const k in s.opts) if (raw.opts && typeof raw.opts[k] === 'boolean' && typeof s.opts[k] === 'boolean') s.opts[k] = raw.opts[k];
  // idioma: el que s'ha triat; si no s'ha triat mai, el del telèfon
  if (raw.opts && hiEs(raw.opts.idioma)) s.opts.idioma = raw.opts.idioma;
  // text: mida de la lletra (0 normal, 1 gran, 2 molt gran)
  if (raw.opts && [1, 2].includes(raw.opts.text)) s.opts.text = raw.opts.text;
  // dibuix: la qualitat triada; fluid: fins on ha hagut d'abaixar-la l'automàtica, i en quina versió (vegeu qualitat.js)
  if (raw.opts && QUALITATS.some(([id]) => id === raw.opts.dibuix)) s.opts.dibuix = raw.opts.dibuix;
  if (raw.fluid && typeof raw.fluid.v === 'string' && ESGLAONS[raw.fluid.e]) s.fluid = { v: raw.fluid.v, e: raw.fluid.e, prou: raw.fluid.prou === true };
  return s;
}

export const levelOf = (save, id) => save.mil[id] || 0;
export const quantes = (save) => UPGRADES.reduce((n, u) => n + levelOf(save, u.id), 0); // les que ja es tenen, totes sumades
// El que costa la pròxima, i cada cop una mica més; null si ja ho són totes al màxim
// La primera en val 120, i les primeres pugen molt de pressa (la setena ja en val 1.200). A partir d'aquí, sempre el mateix de més: la 24a, 3.240, i l’última, uns 10.000
export const PREU = { base: 120, mes: 60, cop: 20, fins: 6, pas: 120 };
export function preuDe(n) {
  const k = Math.min(n, PREU.fins);
  return PREU.base + PREU.mes * k + PREU.cop * k * k + PREU.pas * (n - k);
}
export const preuMillora = (save) => (quantes(save) >= UPGRADES.length * NIVELLS ? null : preuDe(quantes(save)));
export const potMillorar = (save) => preuMillora(save) !== null && save.granats >= preuMillora(save);
// Paga i en puja una, a l'atzar entre les que encara poden pujar. Retorna quina, o null si no es pot
export function millora(save, rnd = Math.random) {
  if (!potMillorar(save)) return null;
  save.granats -= preuMillora(save);
  const L = UPGRADES.filter((u) => levelOf(save, u.id) < NIVELLS);
  const { id } = L[Math.min(L.length - 1, Math.floor(rnd() * L.length))];
  save.mil[id] = levelOf(save, id) + 1;
  MISSIONS.progress(save, { puja: 1 });
  return id;
}
// El que dona una millora a un nivell, tal com es llegeix: tants per cent, cors o segons
export function dona(id, n) {
  const { k } = UPGRADE[id];
  if (id === 'cura') return n ? k[0] - k[1] * (n - 1) : 0;
  return id === 'cors' ? k * n : Math.round(1000 * k * n) / 10;
}
// N millores ben repartides, per a les proves i les mesures
export const repartides = (n) => Object.fromEntries(UPGRADES.map((u, i) => [u.id, Math.min(NIVELLS, Math.floor(n / 8) + (i < n % 8 ? 1 : 0))]).filter(([, l]) => l));

export function pickHero(save, id) {
  if (!save.heroes.includes(id)) return false;
  save.hero = id;
  return true;
}

// Nivell propi d'un heroi: { level, into, need, open }: els fragments que se'n tenen i els que calen (need és null al nivell màxim).
// Si encara no es té (open: false), need són els que calen per obrir-lo
export const heroLevel = (save, id) => ({ level: save.lvl[id] || 1, into: FRAG.fragsDe(save, id), need: FRAG.calen(save, id), open: save.heroes.includes(id) });
// El que donarà el nivell següent, o null al màxim
export const heroNext = (save, id) => {
  const { level } = heroLevel(save, id);
  return level < HERO_MAX ? { level: level + 1, ...rewardAt(id, level + 1) } : null;
};
export const canLevel = (save, id) => {
  const { level } = heroLevel(save, id);
  return save.heroes.includes(id) && level < HERO_MAX && FRAG.fragsDe(save, id) >= priceOf(id, level);
};
// Puja un heroi de nivell amb els seus fragments. Retorna el que ha guanyat, o null
export function levelUp(save, id) {
  if (!canLevel(save, id)) return null;
  const { level, need } = heroLevel(save, id);
  save.frag[id] -= need;
  if (!save.frag[id]) delete save.frag[id];
  save.lvl[id] = level + 1;
  MISSIONS.progress(save, { puja: 1 });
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

// Fins a quina dificultat s'ha vençut la Baixada (0: encara no). Cada dificultat s'obre vencent l'anterior
export const wonAt = (save) => save.won.baixada || 0;
// Els modes que demana alguna missió (`when`) i que ja són oberts
export const openIds = (save) => (MAPA.obert(save, MAPA.FAR) ? [MAPA.FAR] : []);
// La dificultat triada als rebots, s'hi sigui o no
export const rebots = (save) => (save.dungeon === EIXAM ? save.abans : save.level);
const valid = (save, n) => Number.isInteger(n) && n >= 0 && n <= MAX_LEVEL && wonAt(save) >= n;
// Tria la dificultat dels rebots, sense moure's de l'inici. Retorna si s'ha pogut
export function triaRebots(save, n = 0) {
  if (!valid(save, n)) return false;
  if (save.dungeon === EIXAM) save.abans = n;
  else save.level = n;
  return true;
}
// Canvia de mode: l'Eixam o els rebots, que tornen a la dificultat que s'hi havia triat. Retorna si ha canviat res
export function setMode(save, swarm) {
  if ((save.dungeon === EIXAM) === swarm) return false;
  if (swarm) [save.abans, save.level] = [save.level, 0];
  else save.level = valid(save, save.abans) ? save.abans : 0;
  save.dungeon = swarm ? EIXAM : BAIXADA;
  return true;
}
export function setLevel(save, n) {
  if (!valid(save, n)) return false;
  save.level = n;
  return true;
}
// Quina dificultat obre aquesta partida, o 0 si no n'obre cap
export function opens(save, run) {
  const lv = run.level || 0;
  return run.won && wonAt(save) <= lv && lv < MAX_LEVEL ? lv + 1 : 0;
}
// Què canvia en una dificultat dels rebots, per explicar-ho a «Rebots»
export function levelInfo(n) {
  const p = levelAt(n);
  return { name: p.name, rule: p.rule, hp: Math.round((p.hp - 1) * 100), premi: Math.round(p.premi * 100), deep: n >= DEEP_LEVEL };
}

// El que les millores donen a una partida nova. hp: mig cors. regen: cada quants segons torna mig cor. gift: la relíquia de sortida d'un cofre
export function metaOf(save) {
  const v = (id) => UPGRADE[id].k * levelOf(save, id);
  return { hp: levelOf(save, 'cors'), dmg: v('mal'), spd: v('rapid'), cad: v('recarrega'), xp: v('saber'), crit: v('crit'), critmes: v('critmal'), regen: dona('cura', levelOf(save, 'cura')), rest: levelOf(save, 'cura'), gift: save.gifts > 0 ? 1 : 0 };
}

// ---------- L'Eixam: el viatge ----------

// Què se'n desa, a rec:
//   caps: fins a quin grau s'ha vençut el cap final de cada mapa (1, Normal; 2, Difícil…)
//   viatge: el millor de cada grau: { m: mapes passats, p: punts, k: enemics, t: segons del viatge acabat més curt (si se n'ha acabat cap) }
//   grau: el més alt que es pot triar
export const bossWon = (save, id) => (save.rec.caps && save.rec.caps[id]) || 0;
export const tripRec = (save, grau = 0) => ({ m: 0, p: 0, k: 0, t: 0, ...(save.rec.viatge && save.rec.viatge[grau]) });
export const tripWon = (save, grau = 0) => tripRec(save, grau).t > 0;
// Cada grau s'obre acabant el viatge en l'anterior
export const gradeOpen = (save, n) => Number.isInteger(n) && n >= 0 && n <= Math.min(MAX_GRAU, save.rec.grau || 0);
export const gradeOf = (save) => (gradeOpen(save, save.grau) ? save.grau : 0);
// Fins a la 0.052 cada mapa era una nit que es jugava a part, amb els seus graus i el seu rècord ({ a: segons de la millor }): el cap que s'hi
// havia vençut continua vençut, i els graus que s'hi havien obert, oberts. A la 0.053 el viatge s'acabava al tercer mapa: el grau que havia obert
// es queda obert, però encara no s'ha acabat (hi falta l'Apagallums).
function normalizeTrip(s, rec, num, abans) {
  const R = rec && typeof rec === 'object' ? rec : {};
  const de = (x, k) => (x && typeof x === 'object' && x[k]) || {};
  const vella = (id, g) => num(g ? de(de(R.graus, id), g).a : id === RUTA[0] ? R.alba : de(R.nits, id).a);
  let grau = num(R.grau);
  for (const id of MAPES) {
    let n = 0;
    while (n <= MAX_GRAU && vella(id, n)) n++;
    grau = Math.max(grau, n);
    n = Math.max(n, Math.min(MAX_GRAU + 1, num(R.caps && R.caps[id])));
    if (n) (s.rec.caps = s.rec.caps || {})[id] = n;
  }
  for (let g = 0; g <= MAX_GRAU; g++) {
    const r = de(R.viatge, g);
    const o = {};
    if (num(r.m)) o.m = Math.min(PASSOS - 1, num(r.m));
    for (const k of ['p', 'k', 't']) if (num(r[k])) o[k] = num(r[k]);
    if (abans && o.p) o.p = Math.round(o.p * GRAUS[g].punts); // abans de la 0.062, els punts valien igual a tots els graus
    if (o.t) grau = Math.max(grau, g + 1);
    if (o.t && bossWon(s, DARRER) <= g) delete o.t;
    if (Object.keys(o).length) (s.rec.viatge = s.rec.viatge || {})[g] = o;
  }
  if (grau) s.rec.grau = Math.min(MAX_GRAU, grau);
}

// Les proeses de l'Eixam, amb el que es porta fet de cada una
const fets = (save) => ({ cap: (id) => bossWon(save, id), viatge: (grau) => GRAUS.some((_, g) => g >= grau && tripWon(save, g)) });
export const feats = (save) => PROESA.llista(save, fets(save));
// Dona per fetes les que ja ho són, també les que es van guanyar abans que hi hagués proeses. Retorna quines
export function settleFeats(save) {
  const noves = PROESA.cobra(save, fets(save));
  save.proeses.noves.push(...noves);
  return noves;
}

// Tanca un viatge de l'Eixam. n: { grau, won, vencuts: els mapes on n'ha caigut el cap, passats: els portals travessats, t, punts, lit, kills,
// elits, granats: els que s'han recollit (vegeu eixam-granats.js)… }. safirs: els del cofre del monstre tranquil. Retorna { granats, safirs, claus, record, puja, proeses, rang }. claus: de quins cofres són
// La d'un cofre vell per cada quatre fanals; per cada cap final, el primer cop que cau en cada grau, la d'una calaixera; i, si s'acaba el viatge, dues
// calaixeres més (una i la del cofre reial, el primer cop en cada grau).
// record: si els punts són els millors que s'han fet mai. puja: el grau que s'acaba d'obrir (0 si cap). rang: en quin lloc del rànquing queda.
// un: era un mapa sol (nit, quin). No puntua al rànquing: se'n guarda la millor marca. obreFar: si s'acaba d'obrir el camí del far
// fons: el nivell de l'Abisme que s'ha jugat; vida: la part que en quedava en acabar, i set: la setmana en què es juga. Es retorna el que s'ha baixat (vegeu `baixa`, a mapes.js), i obreFons, si s'acaba d'obrir
export function bankSwarm(save, n) {
  n = { grau: 0, fons: 0, vida: 0, set: 0, won: false, un: false, granats: 0, safirs: 0, tranquils: 0, vencuts: [], passats: 0, t: 0, punts: 0, lit: 0, kills: 0, elits: 0, cofres: 0, ...n };
  const st = save.stats;
  const grau = GRAUS[n.grau] ? n.grau : 0;
  const abans = tripRec(save, grau);
  const obert = save.rec.grau || 0;
  const far = MAPA.obert(save, MAPA.FAR);
  const venc = n.un ? bossWon(save, n.nit) : 0;
  const { granats, safirs } = n;
  const claus = Array(Math.floor(n.lit / FANALS)).fill('fusta');
  for (const id of n.vencuts) {
    const cop = bossWon(save, id) <= grau;
    if (!cop) continue;
    claus.push('ferro');
    (save.rec.caps = save.rec.caps || {})[id] = grau + 1;
  }
  if (n.won && !n.un) claus.push('ferro', abans.t ? 'ferro' : 'or');
  MONEDA.dona(save, { granats, safirs, cofres: claus });
  CORB.engreixa(save, { kills: n.kills, elits: n.elits, caps: n.vencuts.length });
  MISSIONS.progress(save, { partida: 1, sales: n.lit, enemics: n.kills, elits: n.elits, tranquils: n.tranquils, caps: n.vencuts.length, fusions: n.foses, reaccions: n.reaccions, compres: n.compres, nivell: n.level, camp: n.cofres, altars: n.altars, portals: n.passats });
  const obreFar = !far && MAPA.obert(save, MAPA.FAR);
  if (n.un) {
    const record = !n.fons && MAPA.apuntaMarca(save, n.nit, grau, n.t, n.won);
    const fons = n.fons && n.won ? MAPA.baixa(save, n.nit, n.fons, n.vida, n.set, n.hero) : null;
    const ara = bossWon(save, n.nit);
    st.nits++;
    st.albes += n.vencuts.length;
    PROESA.apunta(save, n);
    return { granats, safirs, claus, record: record && n.won, puja: ara > venc && ara <= MAX_GRAU ? ara : 0, fons, obreFons: ara > venc && ara > MAX_GRAU, proeses: settleFeats(save), rang: null, obreFar };
  }
  const r = { m: Math.max(abans.m, n.passats), p: Math.max(abans.p, Math.floor(n.punts)), k: Math.max(abans.k, n.kills), t: n.won ? Math.min(abans.t || Infinity, Math.max(1, Math.floor(n.t))) : abans.t };
  for (const k in r) if (!r[k]) delete r[k];
  if (Object.keys(r).length) (save.rec.viatge = save.rec.viatge || {})[grau] = r;
  if (n.won) save.rec.grau = Math.min(MAX_GRAU, Math.max(obert, grau + 1));
  st.nits++;
  st.albes += n.vencuts.length;
  if (n.won) st.viatges++;
  PROESA.apunta(save, n);
  const proeses = settleFeats(save);
  const rang = RANG.apunta(save, { p: n.punts, g: grau, m: n.won ? PASSOS : n.passats, a: n.nit, t: n.t, k: n.kills, l: n.level, h: n.hero });
  return { granats, safirs, claus, record: rang.record, puja: (save.rec.grau || 0) > obert ? save.rec.grau : 0, proeses, rang, obreFar };
}

// El botó del final de partida: la meitat més dels granats que s'hi han guanyat. Retorna els que hi ha sumat
export function bankMes(save, granats) {
  const n = MONEDA.mesDe(granats);
  save.granats += n;
  return n;
}

// Tanca una partida dels rebots: suma els granats, els safirs i les claus, i actualitza missions i estadístiques.
// Retorna { granats, safirs, claus: [de quins cofres] }
export function bankRun(save, run) {
  const first = run.won && wonAt(save) <= (run.level || 0);
  const granats = COFRES.granatsOf(run);
  const safirs = COFRES.safirsOf(run);
  const claus = COFRES.clausOf(run, first);
  MONEDA.dona(save, { granats, safirs, cofres: claus });
  const fet = COFRES.progressOf(run);
  CORB.engreixa(save, { kills: fet.enemics, elits: fet.elits, caps: fet.caps });
  MISSIONS.progress(save, fet);
  if (run.won) save.won.baixada = Math.max(wonAt(save), (run.level || 0) + 1);
  const st = save.stats;
  st.runs++;
  if (run.won) {
    st.wins++;
    if (run.deep) st.fons++; // vegades que ha vençut el cap amagat
  }
  st.kills += run.kills;
  st.pactes += run.pacts || 0;
  bankDex(save, run);
  st.best = Math.max(st.best, run.best);
  st.deepest = Math.max(st.deepest, run.rooms - (run.won ? 0 : 1));
  return { granats, safirs, claus };
}
