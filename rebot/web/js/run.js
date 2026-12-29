// run.js — estructura d'una partida: zones, sales, portes i recompenses. Només dades i regles.
import { T } from './i18n.js';
import { RW, RH } from './scene.js';
import { combatRoom, START } from './rooms.js';
import { HEROES, ENEMIES, TRAITS, CHAMP } from './data.js';
import { aiOf } from './ai.js';
import { rng } from './ink.js';
import { computeMods, rollRelics, PRICE, RELIC, RELICS, gain as gainRelic, baseOf, canLevel, fusionOf } from './relics.js';
import { gains, HERO_MAX } from './herois.js';

// El que cadascú té al seu voltant (vegeu TROBADES)
const TRASTOS = {
  erico: [['taula_te', RW / 2 - 36, RH * 0.38]],
  casera: [['llit', RW / 2 - 52, RH * 0.35], ['llit', RW / 2 + 52, RH * 0.35]],
  fornal: [['carbo', RW / 2 + 38, RH * 0.35]],
};

export const ZONE_LEN = 6; // sales per zona; l'última és el cap final

// Regles generals que es poden afinar
export const RULES = {
  bossHeal: 2, // mig cors que recuperes en vèncer un cap final (la millora Repòs n'hi suma)
  reviveHp: 2, // mig cors amb què et torna a aixecar el Segon alè
  tough: 0.72, // vida de tots els enemics (dificultat general)
  elite: 0.9, // part de la vida que porten els grossos de les sales d'elit: sols davant l'heroi, si no el combat s'eternitza
  cap: 0.35, // vida de més dels caps finals per cada zona que ja es porta: s'hi arriba amb moltes relíquies
  // Ofrenes de l'altar: mig cors que s'hi deixen i sort de les relíquies que dona a triar
  altar: [{ cost: 2, luck: 0.6 }, { cost: 4, luck: 2.5 }],
  blind: { price: 36, luck: 1 }, // la relíquia a cegues de la botiga
  arma: 4, // combats que dura una arma de l'Eriçó
  secret: 0.2, // probabilitat que una sala de combat amagui una paret esquerdada
  levelUp: 0.8, // si porta relíquies de nivell 1, probabilitat que una oferta inclogui pujar-ne una
  crowd: [1, 2, 3, 4], // enemics de més a cada sala de combat, segons la zona (tret de la primera sala de totes)
  squad: 1, // enemics de més a les sales amb un grup pensat, des de la segona zona
  champ: { p: [0.06, 0.16, 0.32, 0.45], max: [1, 2, 4, 5] }, // campions: probabilitat de cada enemic i màxim per sala, segons la zona
  call: { zone: 1, every: 3, max: 5 }, // reforços dels caps: a partir de quina zona (0 = la primera), cada quants torns i fins a quants de vius
  shaped: 1, // enemics de més a les sales amb forma: entre columnes i murs hi ha més rebots i el combat és més fàcil
};
// ---------- Dificultats ----------
// `run.level` diu quina és (0 a 3). Cada una s'obre vencent la Baixada en l'anterior.
//   hp i big: vida dels enemics, i dels elits i els caps (menys, si no els combats s'allarguen massa)
//   more: enemics de més per sala. escort: de més amb els elits i els caps. champ, max: probabilitat i nombre de campions de més
//   sure: campions segurs per sala. phase: a quina part de la vida els caps passen a la segona fase. call: cada quants torns criden reforços
//   hit: mig cors de més que treu cada cop. pact: a cada zona nova s'ha de signar un pacte per força. premi: granats de més
export const LEVELS = [
  { id: 'normal', name: 'Normal', rule: '', hp: 1, big: 1, more: 0, escort: 0, champ: 0, max: 0, sure: 0, premi: 0 },
  { id: 'dificil', name: 'Difícil', rule: 'Un enemic més i un campió segur a cada sala.', hp: 1.55, big: 1.35, more: 1, escort: 0, champ: 0.05, max: 1, sure: 1, premi: 0.4 },
  { id: 'infern', name: 'Infern', rule: 'A més, els caps canvien de fase abans i criden més reforços.', hp: 2.1, big: 1.65, more: 1, escort: 1, champ: 0.12, max: 1, sure: 1, phase: 0.7, call: 3, premi: 0.8 },
  { id: 'abisme', name: 'Abisme', rule: 'A més, cada cop treu mig cor més i cada zona porta un pacte per força.', hp: 3, big: 2.1, more: 2, escort: 1, champ: 0.18, max: 2, sure: 2, phase: 0.7, call: 3, hit: 1, pact: true, premi: 1.4 },
];
export const MAX_LEVEL = LEVELS.length - 1;
export const levelAt = (n) => LEVELS[Math.max(0, Math.min(MAX_LEVEL, n || 0))];
export const DEEP_LEVEL = 2; // des d'aquesta dificultat, sota de la Baixada hi ha el fons

// pool: [tipus, pes, sala a partir de la qual pot sortir, màxim per sala (els que ajuden els altres: un de sol)]
export const ZONES = [
  // squads: grups pensats per ajudar-se. El primer va al davant (para els cops) i els altres, darrere
  // warn: el que es llegeix en entrar-hi si la zona pica més fort que l'anterior.
  // hit: mig cors que treu com a mínim un atac (all: de qualsevol enemic; big: dels grossos, els caps i els campions); wide: amplada dels atacs
  { id: 'cripta', name: 'Cripta', to: 'a la Cripta', theme: 'cripta', hp: 1, pool: [['rata', 3, 1], ['ratpenat', 2, 2], ['ull', 1.2, 3], ['guardia', 1, 3, 1], ['taut', 0.9, 4, 1]], squads: [['guardia', 'ull'], ['guardia', 'enterramorts'], ['rata', 'enterramorts', 'rata'], ['guardia', 'taut', 'ull']], elite: 'banyut', boss: 'campana', adds: 'rata', hit: { all: 1, big: 1, wide: 1.1, pace: 1.25 }, feat: { spikes: [0, 2] } },
  { id: 'pantà', name: 'Pantà', warn: 'Grossos i campions treuen un cor', to: 'al Pantà', theme: 'pantà', hp: 1.85, pool: [['llot', 2.2, 1], ['gripau', 2, 1], ['cargol', 1.8, 1], ['bolet', 1.2, 2], ['ratpenat', 1, 2], ['mosquit', 1.8, 1, 3], ['trito', 1.6, 2, 3]], squads: [['aranya', 'gripau'], ['cargol', 'mosquit', 'mosquit'], ['bolet', 'aranya'], ['cargol', 'trito', 'aranya']], elite: 'gripau_vell', boss: 'flor', adds: 'cargol', hit: { all: 1, big: 2, wide: 1.25, pace: 1.5 }, feat: { bumpers: [1, 2], spikes: [0, 1] } },
  { id: 'brasa', name: 'Brasa', warn: 'Aquí cada cop treu un cor', to: 'a la Brasa', theme: 'brasa', hp: 4, pool: [['calavera', 2, 1], ['bomba', 2, 1], ['espinos', 1.8, 1], ['ull', 1.2, 2], ['ratpenat', 1.2, 1], ['caliu', 2, 1, 3], ['braser', 0.9, 2, 1]], squads: [['espinos', 'braser'], ['bomba', 'follet', 'bomba'], ['caliu', 'follet'], ['espinos', 'braser', 'calavera']], elite: 'espinos_gros', boss: 'forjador', adds: 'bomba', hit: { all: 2, big: 2, wide: 1.4, pace: 1.75 }, feat: { lava: [1, 2], spikes: [0, 1] } },
  // `reflex` va sense màxim: la sala necessita algú sense límit per poder respectar els màxims dels altres (vegeu combatRoom)
  { id: 'geoda', name: 'Geoda', warn: 'Grossos i campions treuen un cor i mig', to: 'a la Geoda', theme: 'geoda', hp: 7.8, pool: [['mirall', 2.2, 1, 2], ['reflex', 2.4, 1], ['prisma', 1.8, 1, 2], ['diapaso', 1.1, 2, 1]], squads: [['mirall', 'diapaso'], ['mirall', 'prisma'], ['reflex', 'diapaso', 'prisma']], elite: 'mirall_gros', boss: 'mirallera', adds: 'reflex', hit: { all: 2, big: 3, wide: 1.5, pace: 2 }, feat: { drusa: [1, 2], spikes: [0, 1] } },
];

// ---------- On es juga ----------
// Les partides desades diuen el lloc pel número: 0, els rebots; 1, l'Eixam.
//   base: quantes zones «ja portes» en començar-lo (més enemics i més campions des de la primera sala)
//   premi: granats de més que dona. deep: a Infern i a Abisme, darrere de l'últim cap encara hi ha el fons (vegeu DEEP)
export const DUNGEONS = [
  { id: 'baixada', name: 'La Baixada', to: 'la Baixada', theme: 'cripta', desc: 'Quatre zones cap avall: Cripta, Pantà, Brasa i Geoda.', base: 0, premi: 0, deep: true, zones: ZONES },
  {
    // L'Eixam: el mode principal, sense rebots ni sales, amb les seves pròpies regles (vegeu eixam.js)
    id: 'eixam', name: 'L’Eixam', to: 'l’Eixam', desc: 'Sense rebots: camines i els artefactes ataquen sols. Tres mapes, cada un amb el seu cap final i el seu portal, i un últim combat.', base: 0, premi: 0, swarm: true, len: 1, zones: [],
  },
];
export const [BAIXADA, EIXAM] = [0, 1];
export const dungeonOf = (run) => DUNGEONS[run.dungeon || 0] || DUNGEONS[0];
export const zonesOf = (run) => dungeonOf(run).zones;
export const lenOf = (run) => dungeonOf(run).len || ZONE_LEN;
// Com de fonda és la zona on s'és: d'aquí surten els enemics de més i els campions
const stage = (run) => run.zone + dungeonOf(run).base;
export const lastZone = (run) => run.zone >= zonesOf(run).length - 1;

// Tipus de sala. `hint` és el que es diu de cada porta quan s'hi apunta (curt: ha de cabre en una línia).
export const KINDS = {
  combat: { name: 'Combat', icon: 'combat', hint: 'Un combat normal. Dona una relíquia.' },
  hard: { name: 'Combat dur', icon: 'hard', hint: 'Més enemics. Dona una relíquia millor.' },
  elite: { name: 'Elit', icon: 'elite', hint: 'Un enemic gros. Dona una relíquia molt millor.' },
  repte: { name: 'Repte', icon: 'repte', hint: 'Compleix la condició i la relíquia serà millor.' },
  maleida: { name: 'Maleïda', icon: 'maleida', hint: 'Tots campions. Premi millor, amb una de maleïda.' },
  altar: { name: 'Altar', icon: 'altar', hint: 'Un combat i, després, vida a canvi d’una relíquia.' },
  cofre: { name: 'Tresor', icon: 'cofre', hint: 'Una relíquia de franc.' },
  botiga: { name: 'Botiga', icon: 'botiga', hint: 'Relíquies i pocions a canvi d’or.' },
  font: { name: 'Font', icon: 'font', hint: 'Recupera dos cors.' },
  trobada: { name: 'Trobada', icon: 'trobada', hint: 'Algú que no es vol barallar et proposa un tracte.' },
  cap: { name: 'Cap final', icon: 'cap', hint: 'El guardià de la zona.' },
  fons: { name: 'El fons', icon: 'cap', hint: 'Encara hi ha algú més avall.' },
  next: { name: 'Baixada', icon: 'next' },
  guia: { name: 'Tutorial', icon: 'next', hint: 'El pas següent.' },
};

// ---------- Tutorial ----------
// Tres sales fixes abans de la primera partida: llançar, llegir els avisos i fer servir l'habilitat.
// No compten com a sales de la zona, no s'hi pot morir i en acabar comença la partida de debò, amb tots els cors.
// `sub: null` vol dir que el subtítol és el gest de l'habilitat de l'heroi.
export const TUTOR = [
  { name: 'Llança’t', sub: 'Arrossega enrere i deixa anar', enemies: [['rata', 58, 92], ['rata', 122, 132]] },
  { name: 'Els avisos', sub: 'El vermell és on picaran', enemies: [['ull', RW / 2, 118], ['rata', 46, 64]] },
  { name: 'L’habilitat', sub: null, enemies: [['rata', 50, 84], ['rata', 128, 84], ['rata', RW / 2, 150], ['guardia', RW / 2, 104]] },
];

// ---------- El fons ----------
// A la Baixada, a Infern i a Abisme, després de l'últim cap hi ha una sala més: el fons, amb el cap amagat i tres fanals.
// Objectes fixos de la sala d'un cap: les bótes d'aigua del Forjador
const FIXED = {
  forjador: [{ type: 'bota', x: 30, y: 96 }, { type: 'bota', x: RW - 30, y: 96 }, { type: 'bota', x: RW / 2, y: 172 }],
};
export const DEEP = { name: 'El fons', theme: 'fons', boss: 'apagallums', lamps: [[38, 118], [RW - 38, 118], [RW / 2, 196]] };
export const hasDeep = (run) => run.level >= DEEP_LEVEL && !!dungeonOf(run).deep;

// ---------- Pactes de zona ----------
// En baixar a una zona nova es pot fer un pacte: una maledicció que dura fins que cau el cap de la zona, a canvi de més premi.
// more: enemics de més a cada sala de combat. hp: multiplicador de la vida dels enemics. champ: campions segurs per sala.
// spikes: trampes de punxes de més per sala. mods: el mateix que una relíquia (vegeu relics.js).
// prize: multiplicador del premi (els pactes que costen més, paguen més).
// Mesurat amb el bot (200 partides, nivell 6, sempre el mateix pacte): sense pacte en guanya 15; amb el de la colla o el dels
// campions, 8; amb el de ferro o el de vidre, 9; amb el de les punxes, 17 (el bot les esquiva bé), i el de la fosca no el nota.
export const PACTS = {
  colla: { name: 'Pacte de la colla', icon: 'hard', curse: 'Tres enemics més a cada sala de combat.', more: 3, prize: 1.5 },
  campions: { name: 'Pacte dels campions', icon: 'maleida', curse: 'A cada sala de combat hi ha tres campions segurs.', champ: 3, prize: 1.5 },
  punxes: { name: 'Pacte de les punxes', icon: 'repte', curse: 'Quatre trampes de punxes més a cada sala de combat.', spikes: 4 },
  fosca: { name: 'Pacte de la fosca', icon: 'altar', curse: 'La línia de punteria és molt més curta.', mods: { add: { aim: -1 } } },
  ferro: { name: 'Pacte de ferro', icon: 'elite', curse: 'Tots els enemics tenen un 30 % més de vida.', hp: 1.3, prize: 1.5 },
  vidre: { name: 'Pacte de vidre', icon: 'heart', curse: 'Jugues amb un cor menys.', mods: { add: { maxHp: -2 } }, prize: 1.5 },
};
// El premi, quan cau el cap de la zona: or, granats i relíquies més rares al botí.
// A l'última zona l'or ja no serveix de res: tot el premi són granats.
export function pactPrize(zone, id, zones = ZONES.length) {
  const k = (PACTS[id] || {}).prize || 1;
  const last = zone >= zones - 1;
  return { gold: last ? 0 : Math.round((30 + 10 * Math.min(4, zone)) * k), granats: Math.round((last ? 10 : 4) * k), luck: 1.5 };
}
// Zones que té la partida, per saber quina és l'última
export const zoneCount = (run) => zonesOf(run).length;
const pactOf = (run) => (run.pact && PACTS[run.pact]) || null;
// Els dos pactes que s'ofereixen en baixar a la zona `zone` (un atzar propi: no mou la resta de la partida).
// Amb dos cors o menys no s'ofereix el de vidre.
export function pactOffers(run, zone = run.zone + 1) {
  const R = rng(run.seed * 97 + zone * 13 + 5);
  const ids = Object.keys(PACTS).filter((id) => id !== 'vidre' || run.baseMaxHp > 4);
  const out = [];
  while (out.length < 2 && ids.length) out.push(ids.splice(Math.floor(R() * ids.length), 1)[0]);
  return out;
}
// Tria el pacte de la zona on s'està a punt de baixar (o cap): comença a comptar en entrar-hi
export const mustPact = (run) => !!levelAt(run.level).pact;
export function setPact(run, id) {
  run.nextPact = PACTS[id] ? id : null;
}

export function rrand(run) {
  const a = (run.rs = (run.rs + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// meta: el que donen les millores permanents (vegeu metaOf a meta.js)
// level: la dificultat (vegeu LEVELS). dungeon: el lloc (vegeu DUNGEONS)
// hl: nivell propi de l'heroi (1 a HERO_MAX; vegeu herois.js)
// alt: l'heroi juga amb la variant de la seva habilitat (vegeu mestria.js)
export function newRun(seed, hero = 'fanaler', meta = {}, level = 0, hl = 1, alt = false, dungeon = 0) {
  const h = HEROES[hero];
  const maxHp = h.hp + (meta.hp || 0) + gains(hero, hl).hp;
  const run = {
    seed,
    rs: Math.imul(seed + 7, 2654435761) | 0,
    hero,
    hl,
    alt: !!alt,
    level,
    dungeon,
    meta: { hp: 0, dmg: 0, spd: 0, rest: 0, gift: 0, ...meta },
    revives: 0, // vegades que encara pot reviure
    zone: 0,
    step: 0,
    rooms: 0,
    hp: maxHp,
    baseMaxHp: maxHp,
    gold: 0,
    earned: 0, // or total recollit
    relics: [],
    vampN: 0,
    kills: 0,
    elits: 0, // enemics d'elit vençuts
    granats: 0, // els que han deixat
    best: 0,
    kind: null,
    last: null, // tipus de l'última sala no de combat
    deep: false, // ja és al fons, davant del cap amagat
    pact: null, // pacte de la zona on s'és (vegeu PACTS)
    nextPact: null, // el que s'ha triat per a la zona següent
    pacts: 0, // pactes complerts
    seen: [], // enemics trobats i vençuts en aquesta partida, per al còdex
    slain: {},
    won: false,
  };
  // Relíquia de sortida, d'un cofre: com a mínim, poc comuna. Es tria amb un atzar propi, que no mou la resta de la partida
  if (run.meta.gift > 0) {
    const good = RELICS.filter((r) => r.rar >= 2 && !r.curse);
    addRelic(run, good[Math.floor(rng(seed * 67 + 23)() * good.length)].id);
  }
  return run;
}

// Per al còdex: apunta un enemic trobat, o vençut, en aquesta partida
export function note(run, type) {
  run.seen = run.seen || [];
  if (!run.seen.includes(type)) run.seen.push(type);
}
export function slay(run, type) {
  note(run, type);
  run.slain = run.slain || {};
  run.slain[type] = (run.slain[type] || 0) + 1;
}

// Una partida desada es pot reprendre? (el desat pot venir d'una versió vella o estar malmès)
export function validRun(r, kind) {
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  return (
    !!r && typeof r === 'object' && !!KINDS[kind] && !!HEROES[r.hero] && !r.over &&
    (r.dungeon === undefined || r.dungeon === BAIXADA) && // fins a la 0.097 n'hi havia cinc més
    int(r.zone, 0, zonesOf(r).length - 1) && int(r.step, 0, lenOf(r)) && int(r.level, 0, MAX_LEVEL) && Number.isInteger(r.rs) &&
    (r.hl === undefined || int(r.hl, 1, HERO_MAX)) && // les partides desades abans dels nivells d'heroi no en porten
    int(r.hp, 1, 99) && int(r.baseMaxHp, 2, 99) && int(r.rooms, 0, 999) && Number.isFinite(r.gold) &&
    (r.granats === undefined || int(r.granats, 0, 9999)) && // les d'abans de la 0.049 no en porten
    (r.arma == null || (!!ARMES[r.arma.id] && int(r.arma.left, 1, RULES.arma))) &&
    (r.pact == null || !!PACTS[r.pact]) && (r.nextPact == null || !!PACTS[r.nextPact]) &&
    Array.isArray(r.relics) && r.relics.every((id) => RELIC[id]) && !!r.meta && typeof r.meta === 'object' && ['hp', 'dmg', 'spd', 'rest'].every((k) => Number.isFinite(r.meta[k]))
  );
}

export const modsOf = (run) => computeMods(run.relics, HEROES[run.hero].mods, ...gains(run.hero, run.hl || 1).mods, { mul: { atkMul: 1 + run.meta.dmg, speed: 1 + run.meta.spd } }, (pactOf(run) || {}).mods, run.arma ? ARMES[run.arma.id] : null);
export const maxHpOf = (run) => Math.max(2, run.baseMaxHp + modsOf(run).maxHp);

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
  // Després de l'últim cap, si hi ha fons, encara hi ha una porta
  const len = lenOf(run);
  if (run.step >= len) return [lastZone(run) ? 'fons' : 'next'];
  if (next === len) return ['cap'];
  if (next === len - 1) return run.gold >= 28 ? ['font', 'botiga'] : ['font', 'hard'];
  const fight = [['combat', 5], ['hard', 3]];
  if (next >= 3) fight.push(['elite', 1.6]);
  if (next >= 2) fight.push(['repte', 1.5]);
  // La sala maleïda no surt fins que ja hi ha campions (a la Cripta, de la quarta sala endavant)
  if (next >= (stage(run) === 0 ? 4 : 2)) fight.push(['maleida', 1]);
  // L'altar és un combat amb premi a canvi de vida: no surt si no n'hi ha per deixar-hi, ni dos de seguits
  if (next >= 2 && run.hp > RULES.altar[0].cost && run.kind !== 'altar') fight.push(['altar', 1.2]);
  // La botiga no s'ofereix fins que hi ha or per pagar-hi alguna cosa
  const other = [['cofre', 2.2], ['botiga', run.gold >= 28 ? 1.8 : 0], ['font', run.hp < maxHpOf(run) - 1 ? 1.2 : 0.1]].filter((t) => t[1] && t[0] !== run.last);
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
  return meets(run, next, len) ? withMeet(run, out) : out;
}

// ---------- Trobades ----------
// Gent que no es vol barallar i proposa un tracte. A cada zona n'hi ha una, darrere d'una porta que s'ofereix entre la segona sala i
// l'antepenúltima. L'atzar és propi: no mou la resta de la partida.
export const TROBADES = {
  erico: { name: 'L’Eriçó de les espases', sub: 'Et convida a te. Va ple d’armes clavades: arrenca-n’hi una.' },
  casera: { name: 'La Dispesera', sub: 'Porta la casa posada de barret i lloga llits.' },
  fornal: { name: 'La Fornal', sub: 'Dona-li una relíquia i te la torna més forta.' },
};
// Les armes de l'Eriçó duren uns quants combats (RULES.arma) i compten com una relíquia més. Només se'n pot portar una
export const ARMES = {
  espasa: { name: 'Espasa del cavaller', desc: 'Fas un 60 % més de mal.', mul: { atkMul: 1.6 } },
  fletxa: { name: 'Fletxa vermella', desc: 'Travesses tots els enemics, i els fas mal igualment.', add: { pierce: 99 } },
  daga: { name: 'Daga de l’assassí', desc: 'Remates qui deixes amb menys de la meitat de la vida. Amb els guardians no val.', add: { execute: 0.5 } },
  maca: { name: 'Maça de ferro', desc: 'Empens més fort, i qui estampes contra una paret rep quatre vegades més mal.', mul: { bonk: 4, knock: 1.4 } },
};
export const ARMA_IDS = Object.keys(ARMES);
// El que ofereixen l'Eriçó i la Dispesera, a més de les armes
export const TRACTES = {
  te: { icon: 'trobada', name: 'Una tassa de te', desc: 'Cura dos cors.' },
  palla: { icon: 'palla', name: 'Racó de palla', desc: 'Cura tots els cors. Mentre dorms, algú et buida la bossa: perds tot l’or.' },
  llit: { icon: 'llit', name: 'Llit amb manta', desc: 'Cura dos cors.' },
  cambra: { icon: 'cambra', name: 'Cambra amb foc', desc: 'Cura tots els cors i en tens un més fins al final.' },
};
const dice = (run, k) => rng((run.seed % 1e6) * 131 + run.rooms * 17 + run.zone * 5 + k);
// Surt a la porta de la sala `next`? Exactament un cop per zona, i a qualsevol de les sales possibles amb la mateixa probabilitat
function meets(run, next, len) {
  const [first, last] = [stage(run) === 0 ? 3 : 2, len - 2];
  if (run.tro === run.zone || next < first || next > last) return false;
  return dice(run, 1)() < 1 / (last - next + 1);
}
function withMeet(run, doors) {
  run.tro = run.zone;
  const out = doors.slice();
  if (out.length < 3) out.splice(Math.floor(dice(run, 2)() * (out.length + 1)), 0, 'trobada');
  else {
    // Amb tres portes, ocupa el lloc d'una sala tranquil·la; si no n'hi ha, el de l'últim combat
    const calm = out.findIndex((k) => k === 'cofre' || k === 'botiga' || k === 'font');
    out[calm >= 0 ? calm : 2] = 'trobada';
  }
  return out;
}
// Qui hi ha: no en repeteix cap fins que els has vist tots tres, i la Fornal només hi és si té feina
function whoOf(run, ask) {
  const can = Object.keys(TROBADES).filter((id) => id !== 'fornal' || forges(run).length);
  if (TROBADES[ask]) return can.includes(ask) ? ask : can[0];
  const met = run.met || [];
  const least = Math.min(...can.map((id) => met.filter((x) => x === id).length));
  const few = can.filter((id) => met.filter((x) => x === id).length === least);
  const list = few.length > 1 ? few.filter((id) => id !== met[met.length - 1]) : few; // ni dues vegades seguides
  return list[Math.floor(dice(run, 3)() * list.length)];
}
// El que pot fer la Fornal: fondre dues meitats d'una fusió, encara que no siguin de nivell 2, o pujar una relíquia de nivell
function forges(run) {
  const out = [];
  for (const id of run.relics) {
    const f = fusionOf(id, run.relics);
    if (f && f.has && !out.some((o) => o.into === f.into.id)) out.push({ fuse: [baseOf(id), f.with.id], into: f.into.id });
  }
  for (const id of run.relics) if (RELIC[id].level !== 2 && !RELIC[id].fusion && canLevel(id)) out.push({ up: id });
  return out;
}
// Tractes que proposa cadascú. Cada un: { id, who, price (or), heal, hp, arma, up, fuse, into, purse }
export const dealsOf = (run, who) => offers(run, who).map((d) => ({ ...d, who }));
function offers(run, who) {
  const R = dice(run, 4);
  const cut = modsOf(run).price;
  const cost = (n) => Math.round((n + run.zone * 4) * cut);
  if (who === 'erico') {
    const ids = ARMA_IDS.filter((id) => !run.arma || run.arma.id !== id);
    while (ids.length > 2) ids.splice(Math.floor(R() * ids.length), 1);
    return [...ids.map((id) => ({ id, arma: id })), { id: 'te', heal: 4 }];
  }
  if (who === 'casera') return [{ id: 'palla', heal: 99, purse: true }, { id: 'llit', price: cost(18), heal: 4 }, { id: 'cambra', price: cost(38), hp: 2, heal: 99 }];
  // Primer, les fusions; després, les que tenen l'altra meitat a mig fer; la resta, a l'atzar
  const list = forges(run).map((o) => ({ ...o, k: R() + (o.fuse ? 2 : 0) })).sort((a, b) => b.k - a.k).slice(0, 3);
  return list.map(({ k, ...o }) => ({ id: o.up || o.into, ...o, price: cost(o.fuse ? 40 : 20) }));
}
// Un tracte es perd si pel camí has gastat la relíquia que demana (la Fornal en pot fer uns quants seguits)
export const lostDeal = (run, d) => !!(d.up && !run.relics.includes(d.up)) || !!(d.fuse && !d.fuse.every((id) => run.relics.some((x) => baseOf(x) === id)));
export const canDeal = (run, d) => !d.done && !lostDeal(run, d) && run.gold >= (d.price || 0);
// Fa un tracte: canvia la partida i diu què n'ha sortit: { heal: mig cors que cura, got, fused }. La vida, la cura qui crida
export function strike(run, d) {
  run.tractes = { ...run.tractes, [d.who]: ((run.tractes || {})[d.who] || 0) + 1 };
  run.gold -= d.price || 0;
  if (d.purse) run.gold = 0;
  if (d.arma) run.arma = { id: d.arma, left: RULES.arma };
  if (d.hp) run.baseMaxHp += d.hp;
  const out = { heal: (d.heal || 0) + (d.hp || 0) };
  if (d.up) Object.assign(out, addRelic(run, d.up));
  if (d.fuse) {
    run.relics = [...run.relics.filter((x) => !d.fuse.includes(baseOf(x))), d.into];
    out.got = out.fused = RELIC[d.into];
  }
  return out;
}
// En netejar una sala de combat, l'arma de l'Eriçó gasta un ús. Retorna l'arma si s'acaba de trencar
export function wearArma(run, kind) {
  if (!run.arma || !FIGHTS.has(kind) || --run.arma.left > 0) return null;
  const a = ARMES[run.arma.id];
  run.arma = null;
  return a;
}
const FIGHTS = new Set(['combat', 'hard', 'elite', 'repte', 'maleida', 'altar', 'cap', 'fons']);

export function doorSlots(kinds) {
  return kinds.map((kind, i) => ({ kind, x: Math.round((RW * (i + 1)) / (kinds.length + 1)), w: 24 }));
}

// ---------- Campions ----------
// Enemics que no surten mai com a campions: els que ajuden els altres i els que neixen d'un altre
const NO_CHAMP = new Set(['guardia', 'taut', 'braser', 'llotet', 'enterramorts']);
// Trets que pot portar cada enemic: ràpid només si es mou, blindat si no té closca, explosiu si no esclata ja
export function traitsFor(type) {
  const d = ENEMIES[type];
  if (!d || d.elite || NO_CHAMP.has(type)) return [];
  const out = [];
  if (aiOf(d.ai).move) out.push('rapid');
  if (!d.armor) out.push('blindat');
  if (d.ai !== 'bomba') out.push('explosiu');
  return out;
}
// Probabilitat que un enemic surti com a campió, i quants n'hi pot haver a la sala.
// Cap a les dues primeres sales de la Cripta; més sovint com més avall.
export function champOdds(run) {
  const z = stage(run);
  if (z === 0 && run.step <= 2) return { p: 0, max: 0 };
  const { p, max } = RULES.champ;
  return { p: p[Math.min(z, p.length - 1)] + levelAt(run.level).champ, max: max[Math.min(z, max.length - 1)] + levelAt(run.level).max };
}
// `sure`: campions que hi ha d'haver segur (pacte dels campions)
function champions(run, spec, seed, forced, sure = 0) {
  const R = rng(seed * 31 + 11); // generador propi: no mou la resta de la partida
  const { p, max } = champOdds(run);
  const all = Object.keys(TRAITS);
  let left = max;
  let k = 0;
  for (const e of spec.enemies) {
    const list = traitsFor(e.type);
    if (!list.length) continue;
    if (forced === 'maleida') {
      // Sala maleïda: tothom qui pot porta un tret, triat a l'atzar entre els seus
      e.trait = list[Math.floor(R() * list.length)];
    } else if (forced) {
      // Per a proves: `tots` reparteix els tres trets per ordre; un nom concret el posa a tothom que el pugui portar
      const want = forced === 'tots' ? all[k++ % all.length] : forced;
      if (list.includes(want)) e.trait = want;
    } else if (left > 0 && R() < p) {
      e.trait = list[Math.floor(R() * list.length)];
      left--;
    }
  }
  for (const e of spec.enemies) {
    if (spec.enemies.filter((x) => x.trait).length >= sure) break;
    const list = traitsFor(e.type);
    if (!e.trait && list.length) e.trait = list[Math.floor(R() * list.length)];
  }
}

// ---------- Formes de sala ----------
// Pes de cada forma a cada zona. La primera sala de la partida és sempre oberta, i no se'n repeteixen dues de seguides
// (tret de l'oberta, que és la sala de sempre).
const SHAPE_ODDS = [
  { oberta: 3, columnes: 2.6, passadis: 2, illes: 0.6 },
  { oberta: 3, illes: 3, columnes: 1, passadis: 1 },
  { oberta: 2.4, columnes: 2, illes: 2, passadis: 2 },
  { oberta: 2.2, columnes: 2.4, passadis: 2, illes: 1.6 },
];
// El grup de la sala, si n'hi ha: a partir de la segona sala de la zona i no sempre
const SQUAD = 0.6;
export function squadOf(run, seed, zone) {
  if (run.step < 2 || (stage(run) === 0 && run.step < 3)) return null;
  const R = rng(seed * 53 + 17); // generador propi: no mou la resta de la partida
  return R() < SQUAD ? zone.squads[Math.floor(R() * zone.squads.length)] : null;
}

export function shapeOf(run, seed) {
  if (stage(run) === 0 && run.step <= 1) return 'oberta';
  const odds = SHAPE_ODDS[Math.min(stage(run), SHAPE_ODDS.length - 1)];
  const list = Object.keys(odds).filter((k) => k === 'oberta' || k !== run.shape);
  const R = rng(seed * 17 + 3); // generador propi: no mou la resta de la partida
  let k = R() * list.reduce((a, b) => a + odds[b], 0);
  for (const name of list) {
    k -= odds[name];
    if (k <= 0) return name;
  }
  return 'oberta';
}

// Multiplicador de vida dels enemics: la zona, la dificultat i el pacte
export const hpScale = (run, big = false) => zonesOf(run)[run.zone].hp * RULES.tough * levelAt(run.level)[big ? 'big' : 'hp'] * ((pactOf(run) || {}).hp || 1);
const scaled = (type, run, big = false) => Math.round(ENEMIES[type].hp * hpScale(run, big));

// Entra a una sala del tipus triat i en construeix la descripció per a la simulació.
// `o.pool` i `o.count` permeten forçar els enemics, `o.champ` els campions i `o.shape` la forma de la sala (per a proves).
export function enterRoom(run, kind, o = {}) {
  if (kind === 'next') {
    run.zone++;
    run.step = 0;
    kind = 'combat';
    // El pacte de la zona que es deixa s'acaba, i comença el que s'hagi triat per a aquesta
    run.pact = run.nextPact || (mustPact(run) ? pactOffers(run, run.zone)[0] : null); // a Abisme, sense pacte no es baixa
    run.nextPact = null;
    run.hp = Math.min(run.hp, maxHpOf(run));
  }
  // El fons: una sala més, amb el cap amagat. Per a la resta del joc és una sala de cap
  if (kind === 'fons') {
    run.deep = true;
    run.pact = null;
    kind = 'cap';
  }
  const guide = kind === 'guia';
  if (guide) {
    run.tutor = (run.tutor || 0) + 1;
    run.hp = maxHpOf(run);
  } else {
    // En sortir del tutorial, la partida comença amb tots els cors
    if (run.tutor && !run.taught) run.hp = maxHpOf(run);
    if (run.tutor) run.taught = true;
    run.step++;
  }
  run.rooms++;
  run.kind = kind;
  if (kind === 'cofre' || kind === 'botiga' || kind === 'font') run.last = kind;
  const who = kind === 'trobada' ? whoOf(run, o.who) : null;
  if (who) (run.met = run.met || []).push(who);
  const zone = zonesOf(run)[run.zone];
  const seed = (Math.floor(rrand(run) * 1e9) | 0) + run.rooms;
  const depth = run.zone * lenOf(run) + run.step;
  const pool = o.pool || zone.pool.filter((p) => run.step >= (p[2] || 1)).map((p) => [p[0], p[1], p[3] || 0]);
  // Perills propis de la zona: [mínim, màxim] per sala
  const feat = {};
  for (const k in zone.feat) feat[k] = zone.feat[k][0] + ((seed >>> (k.length + 1)) % (zone.feat[k][1] - zone.feat[k][0] + 1));
  let spec;
  if (guide) {
    const t = TUTOR[Math.min(TUTOR.length, run.tutor) - 1];
    spec = combatRoom(seed, { pool: [], count: 0, pits: 0, rocks: 0, crystals: 0, jars: 0 });
    spec.enemies = t.enemies.map(([type, x, y]) => ({ type, x, y, hp: ENEMIES[type].hp }));
    spec.safe = true;
  }
  const fight = kind === 'combat' || kind === 'hard' || kind === 'repte' || kind === 'maleida' || kind === 'altar';
  if (guide) {
    // la sala ja està feta
  } else if (fight) {
    const more = levelAt(run.level).more + ((pactOf(run) || {}).more || 0);
    // La sala de l'altar és sempre oberta: l'altar ja ocupa el mig
    const shape = o.shape || (kind === 'altar' ? 'oberta' : shapeOf(run, seed));
    run.shape = shape;
    const crowd = (stage(run) === 0 && run.step === 1 ? 0 : RULES.crowd[Math.min(stage(run), RULES.crowd.length - 1)]) + (shape === 'oberta' ? 0 : RULES.shaped);
    // `run.gentle` (la primera partida de totes): un enemic menys a cada sala de la primera zona
    const ease = run.gentle && run.zone === 0 ? 1 : 0;
    // Un grup pensat porta gent que ajuda i no pega: des de la segona zona, la sala té un enemic de més
    const squad = o.pool ? null : squadOf(run, seed, zone);
    const extra = squad && stage(run) > 0 ? RULES.squad : 0;
    const count = o.count || Math.max(2, extra + Math.min(8 + (more > 1 ? 1 : 0) + crowd, 2 + Math.ceil((run.step + 1) / 2) + stage(run) + ({ hard: 2, maleida: 1, repte: 1 }[kind] || 0) + more + crowd) - ease);
    if (stage(run) === 0 && run.step === 1) feat.spikes = 0;
    feat.spikes = (feat.spikes || 0) + ((pactOf(run) || {}).spikes || 0);
    // Les sales amb forma ja porten les seves pedres: de soltes, cap o una
    const rocks = shape === 'oberta' ? 2 + (seed % 2) - (feat.bumpers ? 1 : 0) : shape === 'passadis' ? seed % 2 : 0;
    spec = combatRoom(seed, { pool, count, pits: depth % 2 === 0 || kind === 'hard' ? 1 : 0, rocks, crystals: 1 + (kind === 'hard' ? 1 : 0), jars: 2 + (seed % 2), shape, altar: kind === 'altar', squad, secret: o.secret ?? (run.step >= 2 && rng(seed * 43 + 1)() < RULES.secret), ...feat });
  } else if (kind === 'elite' || kind === 'cap') {
    const boss = kind === 'cap';
    if (run.deep) {
      // Al fons només hi ha el cap i tres fanals apagats
      spec = combatRoom(seed, { pool: [], count: 0, pits: 0, rocks: 0, crystals: 0, jars: 0, keepTop: true });
      for (const [x, y] of DEEP.lamps) spec.props.push({ type: 'fanal', x, y });
    } else spec = combatRoom(seed, { pool: [[zone.adds, 1]], count: (boss ? 3 : 2) + levelAt(run.level).escort - (run.gentle && run.zone === 0 ? 1 : 0), pits: 0, rocks: boss ? 1 : 2, crystals: 2, jars: 2, keepTop: true, ...(boss ? {} : feat), ...(boss && FIXED[zone.boss] ? { fixed: FIXED[zone.boss] } : {}) });
    const type = run.deep ? DEEP.boss : boss ? zone.boss : zone.elite;
    const part = !boss ? RULES.elite : 1 + RULES.cap * run.zone;
    spec.enemies.unshift({ type, x: RW / 2, y: 46, hp: Math.round(scaled(type, run, true) * part), boss });
    spec.boss = boss ? type : null;
  } else {
    spec = combatRoom(seed, { pool: [], count: 0, pits: 0, rocks: 0, crystals: 0, jars: kind === 'cofre' ? 3 : 2, keepTop: true });
    if (kind === 'cofre') spec.props.push({ type: 'cofre', x: RW / 2, y: RH * 0.4 });
    if (kind === 'font') spec.props.push({ type: 'font', x: RW / 2, y: RH * 0.4 });
    if (kind === 'botiga') spec.props.push({ type: 'mercader', x: RW / 2, y: RH * 0.36 });
    if (who) spec.props.push({ type: who, x: RW / 2, y: RH * 0.36 }, ...TRASTOS[who].map(([type, x, y]) => ({ type, x, y })));
  }
  // A la sala maleïda, tots els enemics que poden ho són
  if (fight && !(run.gentle && run.zone === 0)) champions(run, spec, seed, o.champ || (kind === 'maleida' ? 'maleida' : null), Math.max((pactOf(run) || {}).champ || 0, stage(run) === 0 && run.step === 1 ? 0 : levelAt(run.level).sure));
  if (kind === 'repte') spec.challenge = challengeFor(run, spec, o.challenge === 'net' ? 1 : o.challenge === 'torns' ? 0 : seed);
  for (const e of spec.enemies) if (!e.hp) e.hp = Math.round(scaled(e.type, run) * (e.trait ? CHAMP.hp : 1));
  const h = HEROES[run.hero];
  spec.kind = kind;
  spec.scale = hpScale(run);
  const lv = levelAt(run.level);
  spec.hit = lv.hit ? { ...zone.hit, all: zone.hit.all + lv.hit, big: zone.hit.big + lv.hit } : zone.hit;
  if (lv.phase) spec.phase = lv.phase;
  if (kind === 'cap' && !run.deep && (stage(run) >= RULES.call.zone || lv.call)) spec.call = { every: lv.call || RULES.call.every, max: RULES.call.max, what: zone.adds };
  spec.start = START.slice();
  const gn = gains(run.hero, run.hl || 1);
  spec.hero = { type: run.hero, hp: run.hp, maxHp: run.baseMaxHp, atk: h.atk + gn.atk, speed: h.speed, rank: gn.rank, alt: !!run.alt };
  spec.mods = modsOf(run);
  spec.vampN = run.vampN;
  // La partida s'acaba amb l'últim cap; a la Baixada, a Infern i a Abisme, amb el cap amagat del fons
  const last = lastZone(run) && kind === 'cap' && (run.deep || !hasDeep(run));
  spec.doors = last ? [] : doorSlots(guide ? [run.tutor < TUTOR.length ? 'guia' : 'combat'] : nextDoors(run));
  return { who, spec, seed, zone: run.deep ? { ...zone, name: DEEP.name, theme: DEEP.theme } : zone, kind, last, boss: spec.boss || null, deep: !!run.deep, tutor: guide ? run.tutor : 0 };
}

// Ofrenes que es poden fer a l'altar amb la vida que es té (mai no es pot quedar a zero)
export const altarOffers = (hp) => RULES.altar.map((a) => ({ ...a, ok: hp > a.cost }));

// ---------- Sales de repte ----------
// La condició que s'ha de complir per endur-se el premi: netejar la sala en pocs torns o sense rebre cap cop
export function challengeFor(run, spec, seed) {
  if (seed % 2) return { kind: 'net', text: 'Neteja la sala sense perdre vida' };
  const n = spec.enemies.length + 1 + stage(run);
  return { kind: 'torns', n, text: T('Neteja la sala en {n} torns', { n }) };
}
// `r`: com ha anat la sala ({ turns: llançaments fets, hurt: mig cors perduts })
export const challengeDone = (ch, r) => (ch.kind === 'net' ? r.hurt === 0 : r.turns <= ch.n);

// Recompensa en netejar una sala: tots els combats donen una relíquia, i els que costen més la donen millor.
// `ok`: si s'ha complert el repte (només per a les sales de repte)
export function rewardOf(run, kind, ok = true) {
  if (kind === 'combat' || kind === 'altar') return { relics: 3, luck: 0 };
  if (kind === 'repte') return ok ? { relics: 3, luck: 1.2, granats: 2 } : { relics: 3, luck: 0 };
  if (kind === 'maleida') return { relics: 3, luck: 1.8, granats: 4, curse: true };
  if (kind === 'hard') return { relics: 3, luck: 0.8 };
  if (kind === 'elite') return { relics: 3, luck: 1.6, granats: 2 };
  if (kind === 'cap') {
    // Amb un pacte, el cap deixa més coses
    const prize = pactOf(run) ? pactPrize(run.zone, run.pact, zoneCount(run)) : { gold: 0, granats: 0, luck: 0 };
    return { relics: 3, luck: 2 + prize.luck, granats: prize.granats, gold: prize.gold, pact: !!pactOf(run), heal: RULES.bossHeal + run.meta.rest };
  }
  return null;
}

// `o.curse`: una de les relíquies que surten és segur maleïda
export function offer(run, n = 3, luck = 0, o = {}) {
  return rollRelics(() => rrand(run), run.relics, n, luck + modsOf(run).luck, { level: RULES.levelUp, ...o });
}

export function shopStock(run) {
  const cut = modsOf(run).price;
  // Dues relíquies a la vista i una a cegues (l'aposta: no se sap quina és fins que es paga). Si en queden poques, totes a la vista.
  const blind = RELICS.length - run.relics.length > 3;
  const items = offer(run, blind ? 2 : 3, 0.5).map((r) => ({ relic: r.id, price: Math.round(PRICE[r.rar] * (0.9 + rrand(run) * 0.25) * cut) }));
  if (blind) items.push({ blind: true, price: Math.round(RULES.blind.price * cut) });
  items.push({ heal: 2, price: Math.round((12 + run.zone * 5) * cut) });
  return items;
}

// La relíquia que surt en comprar-ne una a cegues (cap de les que la botiga ja ensenya: `skip`)
export function blindRelic(run, skip = []) {
  return rollRelics(() => rrand(run), [...run.relics, ...skip], 1, RULES.blind.luck + modsOf(run).luck)[0] || null;
}

export function addRelic(run, id) {
  const res = gainRelic(run.relics, id);
  if (!res.got) return res;
  const mul = modsOf(run).healMul; // les cures valen el que valien abans d'agafar-la
  run.relics = res.ids;
  const r = res.fused || res.got;
  run.hp = Math.min(maxHpOf(run), run.hp + Math.floor((r.heal || 0) * mul));
  return res;
}
