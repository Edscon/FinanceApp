// eixam.js — L'Eixam, el mode sense rebots: regles i simulació. No sap res de la pantalla: el que passa surt a s.events.
//
// L'heroi camina per un camp de nit i els artefactes que porta ataquen sols. Caminant es va carregant (s.load) i, en aturar-se, fa el molinet: un cop
// a tot el que té al voltant, més fort com més s'ha caminat i amb tots els artefactes alhora. Per dins, el molinet es diu «fuetada».
// Les cuques de llum que deixen els enemics fan pujar de nivell, cada nivell deixa triar un artefacte, i dos a nivell 3 es poden fondre
// quan s'encén un fanal, lluitant al seu cercle.
// Una partida és un viatge (VIATGE) pels mapes de RUTA, d'un en un i amb tot el que es porta: el Cementiri, el Pantà i la Farga (NITS), cadascun amb
// el seu lloc, els seus enemics i el seu cap. A cada mapa corre un rellotge (s.tm); quan s'acaba ve el cap final i, quan cau, s'obre un portal.
import { MINICAP, ENSUMA, ARTEFACTES, RECEPTES, PARELLA, recepta, INICI, TRETS, TRET_NIVELL, TRET_VIDA, TRET_FAR, FOES, NITS, RUTA, MITJOS, DARRER, PASSOS, REGALS, rutaFins, VIATGE, UN, ordreDe, GRANATS, SALA, SORRA, COLLA, corba, dura, corre, deMapa, dia, RETIRATS, FANALS, LLUM, MAX_GRAU, FONS, durDe, vidaGrau, REACCIONS, BANDA, CRISTALLS, FETS, FET_RITME, MERCAT, RITME, CAMPANA, ENTRADA, PETALS, COLADA, PIC, FAR } from './eixam-dades.js';
import { trets, esGripau, gros } from './eixam-trets.js';
import { nova as novesReaccions, reaccions, menaDe, menesDe } from './eixam-reaccions.js';
import { nova as novesTroballes, troballes, suma, una, nobles, delSolar, preu, grapat, COFRE, TROBALLES } from './eixam-troballes.js';
import { far, clar as clarFar } from './eixam-far.js';
import { minicaps } from './eixam-minicaps.js';
import { vila, SEUS } from './eixam-vila.js';
import { geoda, DAQUI } from './eixam-geoda.js';
import { sala as masmorra, nova as salaNova } from './eixam-sala.js';
import { arena, nova as sorraNova, gent, vida, creix as creixArena, cop as copArena, mescla, familia } from './eixam-arena.js';
import { caps, intocable } from './eixam-caps.js';
import { indrets, nous as indretsNous, mapaNou, sumaIndrets, vidaIdols, guanya, aturat, CAIGUDES, CAUEN } from './eixam-indrets.js';
import * as PU from './eixam-pujades.js';
import { ultis, novaUlti, mapaUlti, enMarxa, ULTIS } from './eixam-ulti.js';
import { tranquils, nous as tranquilsNous } from './eixam-tranquils.js';
import * as GR from './eixam-granats.js';
import { equips, equipat, bo as equipBo, suma as sumaEquip, malArt, cadArt, malMena } from './eixam-equip.js';
import { ginys, esquers, GINY } from './eixam-ginys.js';
import { FOS, fosos, nous as fososNous, apunta as apuntaFosos, suma as sumaFosos, ordena, pica, esFos, fetaDe } from './eixam-fosos.js';
import { COSES, SOLAR, barri, solar, solarDe, vora, amaga, espai, hash } from './eixam-camp.js';

export const DT = 1 / 60;
export const VISTA = [156, 330]; // mitja amplada i mitja alçada del camp que es veu, si no se sap la pantalla
// Quina part de les targetes porta artefactes nous, com a molt, segons quants se'n porten: si no, amb tants per triar, mai no pujaria res
const NOUS = [1, 1, 0.8, 0.7, 0.6, 0.5, 0.4, 0.34, 0.3, 0.27, 0.25];
// Quan torna a poder rebre un enemic de cada cosa que el toca (e.tick): els esperits, els orbes i els focs follets
const TIC = { esperit: 0, orbe: 1, follet: 2 };
const TICS = Object.keys(TIC).map(() => 0);
export const MAX_LVL = 3;
const TAU = Math.PI * 2;
export const R = {
  speed: 55, // el que camina l'heroi, en unitats per segon
  rabia: 1.4, // el que corren més els que ha esverat una mandràgora
  // El molinet (per dins, «fuetada»): caminant es carrega i, en aturar-se, l'heroi escombra tot el que té al voltant
  load: 1.5, min: 0.3, // segons caminant per carregar-lo del tot, i part mínima perquè n'hi hagi
  whip: 0.34, // segons que dura la volta
  abast: [36, 3.2, 9], // fins on arriba: el de sempre, el que hi suma cada artefacte que es porta, i fins a quants compten
  touch: 9, tocs: 3, // el mal de cada artefacte al molinet, i quants en noten, com a molt, cada enemic
  inv: 0.95, invCap: 1.5, // segons sense rebre després d'un cop; amb un cap final viu, més, perquè els seus atacs venen en sèrie
  fora: 215, // la força amb què el cos d'un cap final aparta l'heroi quan el toca
  magnet: 30,
  lampR: 66, glow: 74, // fanals: el cercle on compten les morts, i fins on arriba la claror un cop encesos
  max: 230, // enemics alhora
  clos: 165, // radi del cercle d'esbarzers on la Flor del Fang tanca l'heroi
  teles: 7, // teranyines que hi pot haver alhora
  mira: [30, 84], // amb un cap final al camp, fins on es decanta la pantalla cap a ell, de costat i d'alt a baix
};
const LV = [1, 1.5, 2.1]; // el que pica un artefacte al molinet, segons el nivell
const CANVI = [0.6, 0.4]; // el que costa canviar les targetes i el que puja cada vegada, en cofres (vegeu `grapat`)
const FUSED = 4.4;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y); // Math.hypot va quatre vegades més a poc a poc, i això es crida milers de cops per pas
function rng(seed) {
  return azar((seed * 2654435761) >>> 0);
}
// a: per on va la sèrie (es desa amb la nit, vegeu `desa`)
export function azar(a) {
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.on = () => a;
  return f;
}

export const needOf = (level) => Math.round(RITME.nivell[0] + RITME.nivell[1] * level ** RITME.nivell[2]);
export const defOf = (id) => ARTEFACTES[id] || RECEPTES[id];
const HN = 2048;

// view: mitja amplada i mitja alçada del que es veu. power, hp, speed i revives: el que ja porta l'heroi de fora (nivell i millores)
// rank: el rang del seu tret (TRETS), del 0 al 3. gold: monedes amb què surt. discount: part que li rebaixen el canvi de targetes.
// luck: com li surten de sovint els artefactes que lliguen amb el que porta. gift: talismans que porta de casa.
// nit: el mapa on comença el viatge (el primer, si no es diu), i pas: quin fa (vegeu `rutaFins`). un: si es juga aquest mapa sol. grau: com de dur és (GRAUS)
// fons: a quin nivell de l'Abisme (FONS), si s'hi ha arribat; només en un mapa sol. sala: la masmorra dels safirs (SALA), que no és cap mapa
// sorra: l'Arena (SORRA), que tampoc no ho és. amb: els artefactes que porta, a més del seu, des del començament
// crit: la part dels seus cops que fan el triple de mal. inici: a quin nivell porta l'artefacte amb què surt
// calma: segons que la partida s'espera, si l'heroi no es mou, abans que corri el rellotge i vingui ningú
// oberts: els artefactes tancats que ja s'han obert. crida: la fusió marcada al receptari; les seves dues parts surten més sovint
// El nivell de l'Abisme, si n'hi pot haver
const nivellFons = (un, grau, n) => (un && grau >= MAX_GRAU ? clamp(Math.round(n) || 0, 0, FONS.max) : 0);
export function create({ seed = 1, sala = false, sorra = false, amb = [], nit = sala ? SALA.nit : sorra ? SORRA.nit : RUTA[0], un = sala || sorra, pas, grau = 0, fons = 0, hero = 'fanaler', hp = TRETS[hero].hp, power = 1, speed = 1, revives = 0, rank = 0, gold = 0, discount = 0, luck = 0, gift = 0, oberts = [], crida = null, equip = null, casa = null, calma = 0, crit = 0, inici = 1, view = VISTA, first = INICI[hero] } = {}) {
  const ruta = un ? [nit] : rutaFins(nit, pas);
  const s = {
    seed, nit, ruta, grau: clamp(Math.round(grau) || 0, 0, MAX_GRAU), fons: nivellFons(un, grau, fons), rnd: rng(seed), t: 0, calma,
    // ruta: els mapes per on s'ha passat, amb el d'ara al final. mapa: quin fa. tm: segons que hi fa. mes: els que ja van de més, passat el rellotge (vegeu `rellotge`). vencuts: els mapes on n'ha caigut el cap
    // llavor: la del viatge (cada mapa en té una de seva, `seed`). encesos: els fanals de tot el viatge
    // un: si la partida és d'aquest mapa i prou (vegeu UN)
    un, mapa: ruta.length - 1, llavor: seed, tm: 0, mes: 0, vencuts: [], portal: null, tresors: 0, punts: 0, encesos: 0, copsMapa: 0, mira: [0, 0],
    abans: { t: 0, morts: 0, cofres: 0, punts: 0 }, // com s'ha arribat a aquest mapa
    net: null, multMax: 1, // els cops rebuts al mapa més net on s'ha vençut el cap, i el que més s'han multiplicat els punts
    phase: 'joc', tornat: false, view, power, power0: power, pace: speed * TRETS[hero].pas, revives,
    tret: tretNou(rank), rebaixa: clamp(discount, 0, 0.5), sort: luck, oberts: [...oberts], crida: crida && (RECEPTES[crida] || esFos(crida)) ? crida : null, foses: 0, cim: 0, llegendes: 0, // foses: fusions fetes en aquest viatge; cim: fins a quin nivell ha arribat un artefacte; llegendes: pujades llegendàries
    hero: { type: hero, x: 0, y: 0, vx: 0, vy: 0, face: 1, dir: -Math.PI / 2, hp, maxHp: hp, baseHp: hp, crit, r: 5.2, inv: 0, walk: false, snare: 0, kx: 0, ky: 0 },
    load: 0, whip: null, sense: 1,
    slots: [], st: null, heat: 0,
    foes: [], shots: [], bombs: [], pools: [], ghosts: [], tops: [], winds: [], eines: [], ginys: [], // el que llancen els artefactes
    bolts: [], marks: [], waves: [], // el que llancen els enemics
    far: null, // l'últim mapa: fins on fan claror els fanals i què li passa a qui és a les fosques (vegeu eixam-far.js)
    vidres: [], // els cristalls de la Geoda (vegeu eixam-geoda.js)
    solt: sala || sorra, // si no és cap mapa: ni cap final, ni portal, ni altars, ni res del que passa pel camí
    sorra: sorra ? sorraNova(seed) : null, // l'Arena (vegeu eixam-arena.js)
    sala: sala ? salaNova() : null, safirs: [], // la masmorra dels safirs, i els que hi ha a prop (vegeu eixam-sala.js)
    webs: [], gasos: [], arena: null, quiet: 0, gas: 0, // teranyines, núvols d'espores, el clos del cap, i quant fa que l'heroi és quiet o respira espores
    brases: [], // el foc que deixen a terra els carbons de la Salamandra vella, les cendres i el martell del Forjador
    gems: [], picks: [], jars: [], coses: [], broken: new Set(), graves: [],
    lamps: [], lit: 0, stageT: 0,
    level: 1, xp: 0, need: needOf(1), pending: 0, forge: null, fondre: false, chests: 0,
    kills: 0, elits: 0, minis: {}, gold, hurtN: 0, by: {}, loot: 0, canvis: 0,
    clock: rellotges(),
    torns: {}, // fins quan s'ha d'esperar cada mena d'atac (els que tenen `torn`)
    // El que passa a mitja nit (FETS): quant falta per al següent, la baralla d'on surten, el que passa ara i quants n'han passat
    fets: primersFets(seed),
    mercat: { n: 0, ara: null, compres: 0 }, // el mercader: quants cops ha passat, on és ara i què se li ha comprat (vegeu `mercader`)
    fu: fososNous(), // el que compten els artefactes fosos (vegeu eixam-fosos.js)
    re: novesReaccions(), // les marques i les reaccions entre menes (vegeu eixam-reaccions.js)
    tro: novesTroballes(), cofres: [], // les troballes que es porten i els cofres del camp que hi ha a prop (vegeu eixam-troballes.js)
    eq: equipat(equip), // el que porta de casa (vegeu eixam-equip.js)
    casa, // el que hi sumen les millores permanents (vegeu alEixam a herois.js)
    ulti: novaUlti(), // la que porta, les que té i com de plena està (vegeu eixam-ulti.js)
    indrets: indretsNous(), // els altars, les pedres i els ídols, i el que deixen caure els enemics (vegeu eixam-indrets.js)
    tranq: tranquilsNous(), // els monstres tranquils (vegeu eixam-tranquils.js)
    gra: GR.nous(), // els granats: els recollits i els que hi ha a terra (vegeu eixam-granats.js)
    blaus: 0, // els safirs que s'ha endut del cofre del monstre tranquil
    boss: null, ids: 1, events: [],
    head: new Int32Array(HN).fill(-1), next: new Int32Array(R.max + 160),
  };
  if (first) s.slots.push(slot([first], inici));
  for (const id of amb) if (!s.slots.some((a) => a.ids.includes(id))) s.slots.push(slot([id]));
  // La Butxaca: un talismà de casa, a l'atzar (amb la mateixa llavor, sempre el mateix)
  const talismans = Object.keys(ARTEFACTES).filter((id) => ARTEFACTES[id].tal && obert(s, id));
  for (let i = 0; i < gift && talismans.length; i++) s.slots.push(slot(talismans.splice(Math.floor(hash(seed, 917, i) * talismans.length), 1)));
  stats(s);
  comenca(s);
  return s;
}
// Els rellotges de dins d'un mapa. boss: el que falta perquè surti el cap final, un cop cridat (ve)
// fuig: quants n'hi havia quan l'eixam ha començat a retirar-se. espera: el que ja s'ha esperat que marxin. cap: segons que fa que el cap final és al camp
const rellotges = () => ({ spawn: 0, flock: 26, elite: VIATGE.forts.cada, regen: 0, boss: 0, ve: false, fuig: 0, espera: 0, cap: 0, passa: 0, turn: 0, vidre: 5, lloc: null, terra: 0, tongada: 0, minis: 0 });
const primersFets = (seed) => ({ espera: FET_RITME.primer[0] + hash(seed, 913, 0) * FET_RITME.primer[1], baralla: [], ara: null, darrer: null, n: 0 });
// El principi d'un mapa: un fanal i un cofre a la vista i, a la vora, els primers enemics, perquè comenci de seguida
function comenca(s) {
  s.far = null;
  if (NITS[s.nit].sol) return FR.prepara(s), entorn(s, true);
  if (s.sala) return SL.comenca(s), entorn(s, true);
  if (s.sorra) return (s.arena = { x: 0, y: 0, r: SORRA.r, t: -9 }), entorn(s, true);
  lampAt(s, 118, -Math.PI / 2 + (s.rnd() - 0.5) * 1.2, 'cofre');
  primerCofre(s);
  entorn(s, true);
  if (s.calma > 0) return;
  const a0 = s.rnd() * TAU;
  for (let i = 0; i < 5; i++) spawn(s, NITS[s.nit].primers, Math.cos(a0 + i * 1.26) * (92 + 9 * i), Math.sin(a0 + i * 1.26) * (112 + 9 * i));
}

// Un nivell més: una pujada per triar
function pujaNivell(s) {
  s.level++;
  s.need = needOf(s.level);
  s.pending++;
  FU.quan(s, 'bessona');
  s.events.push({ t: 'nivell', n: s.level });
}

const slot = (ids, lvl = 1, own = false) => ({ ids, lvl, own, cd: {}, x: 0, y: 6, shield: true });
export const isMax = (a) => a.lvl >= MAX_LVL;
const fused = (a) => a.own || a.ids.length > 1;

// Si un artefacte pot sortir aquesta nit
export const obert = (s, id) => !ARTEFACTES[id].tancat || s.oberts.includes(id);

// ---------- El que porta l'heroi ----------

// Suma els talismans. Les xifres on menys és millor (cada quants segons, cada quants morts) es combinen a l'inrevés.
function stats(s) {
  const st = { dmg: 1, area: 1, cad: 1, touch: 1, knock: 1, spd: 1, mag: 1, xp: 1, first: 0, lluny: 0, heat: 0, thorns: 0, maxHp: 0, regen: 0, loot: 0, crit: s.hero.crit || 0, gel: 0,
    or: 1, sort: 0, reac: 0, fort: 0, temps: 0, mancat: 0, esq: 0, eco: 0, franc: 0, doble: 0, petard: 0, neu: 0, ampolla: 0, bolet: 0, dalla: 0, lluna: 0, ulti: 0, critmes: 0, ferit: 0, remata: 0, dent: 0, mes: 0, arm: 0, llarg: 0 };
  s.q = {}; // les taules dels que es porten, amb tot el que els ha millorat (vegeu eixam-pujades.js)
  for (const a of s.slots) {
    a.menes = menesDe(a.ids);
    for (const id of a.ids) {
      const m = a.m && a.m[id];
      s.q[id] = PU.taula(id, a.lvl, m);
      for (const k in defOf(id).st) {
        const v = PU.canvia(id, k, a.lvl, m);
        if (k === 'regen' || k === 'loot') st[k] = st[k] ? 1 / (1 / st[k] + 1 / v) : v;
        else st[k] += v;
      }
    }
  }
  bessones(s, st.mes);
  suma(s, st);
  sumaIndrets(s, st);
  apuntaFosos(s);
  sumaFosos(s, st);
  sumaEquip(s, st);
  if (s.casa) {
    const { regen, ...mes } = s.casa;
    for (const k in mes) st[k] += mes[k];
    if (regen) st.regen = st.regen ? 1 / (1 / st.regen + 1 / regen) : regen;
  }
  const h = s.hero;
  if (h.type === 'roc') st.knock *= 1 + tq(s, 'knock');
  TX.stats(s, st);
  const max = h.baseHp + st.maxHp;
  if (max > h.maxHp) h.hp += max - h.maxHp;
  h.maxHp = max;
  h.hp = Math.min(h.hp, max);
  s.st = st;
}

// La Calavera bessona: tot el que es llança d'uns quants en uns quants, `n` més; i el que s'hi ha fos, encara dos més
function bessones(s, n) {
  for (const a of s.slots) {
    a.ids.forEach((id, i) => {
      const q = s.q[id];
      const mes = n + (!i && a.ids[1] === 'bessona' ? FOS.bessona.n : 0);
      if (!mes || !q || q.n === undefined) return;
      if (Array.isArray(q.n)) q.n[a.lvl - 1] += mes;
      else q.n += mes;
    });
  }
}

const owned = (s, id) => s.slots.find((a) => a.ids.includes(id) || (a.own && RECEPTES[a.ids[0]].from.includes(id)));

const isArm = (a) => a.ids.some((id) => !defOf(id).tal);
const surt = (L, id) => L.some((o) => o.id === id);

// Les menes dels atacs que es porten, també els de les troballes
export const menesDutes = (s) => new Set([...s.slots.flatMap((a) => menesDe(a.ids)), ...s.tro.ordre.map((id) => TROBALLES[id].mena).filter(Boolean)]);

// Tot el que es pot oferir ara mateix, amb el pes de cada cosa
function possibles(s) {
  const list = [];
  const arms = s.slots.filter(isArm).length;
  const menes = menesDutes(s);
  for (const id in ARTEFACTES) {
    const a = owned(s, id);
    if (a && (fused(a) || isMax(a))) continue;
    if (!a && !obert(s, id)) continue;
    // El que ja portes surt més sovint; i també el que lliga amb alguna cosa que portes
    const mate = PARELLA[id] && owned(s, PARELLA[id].amb);
    let w = a ? 3.2 : 1;
    if (mate && !fused(mate)) w += (a ? 0.6 : 3.4) + 0.5 * s.sort; // amb 41 artefactes, si pesés menys la parella no arribaria a sortir
    if (s.crida && fetaDe(s.crida).includes(id)) w += a ? 0.6 : 2.2; // la fusió marcada
    // Una mena que encara no portes obre reaccions noves: surt una mica més, fins que en portes quatre
    if (!a && menes.size < 4 && ARTEFACTES[id].mena && !menes.has(ARTEFACTES[id].mena)) w *= 1.4;
    // Perquè no quedi una motxilla sense res que ataqui: primer surten més armes
    if (!a) w *= ARTEFACTES[id].tal ? [0, 0.5, 0.75, 1][Math.min(3, arms)] * (s.slots.length - arms >= Math.max(3, arms) ? 0.4 : 1) : arms < 3 ? 1.5 : 1;
    if (w > 0) list.push({ id, lvl: a ? a.lvl + 1 : 1, w, nou: !a });
  }
  // Els que ja han passat del nivell 3 i les fusions també pugen, però surten menys que els que encara han de canviar de forma
  for (const a of s.slots) if (isMax(a) && PU.potMillorar(a)) list.push({ id: a.ids[0], lvl: MAX_LVL, w: 1.3 });
  // Entre tots, els nous no passen de la part que els toca
  const de = (nou) => list.reduce((t, o) => t + (!!o.nou === nou ? o.w : 0), 0);
  const [nous, vells] = [de(true), de(false)];
  const part = NOUS[Math.min(s.slots.length, NOUS.length - 1)];
  if (vells > 0 && nous > (vells * part) / (1 - part)) for (const o of list) if (o.nou) o.w *= (vells * part) / (1 - part) / nous;
  return list;
}
// La targeta d'un artefacte amb aquesta raresa: { id, lvl, mes, rar, m }. lvl i mes: el nivell on arriba (vegeu eixam-pujades.js); m: els números que hi
// milloren. Fins al nivell 3 ja canvia la forma, i la raresa hi posa una mica més; un de nou, amb una de rara surt a nivell 2, i amb una de llegendària, a 3.
export function carta(s, id, rar = 0, r = s.rnd) {
  const a = owned(s, id);
  if (!a) return { id, lvl: Math.max(1, rar), mes: 0, rar, m: rar === 1 ? PU.millora({ ids: [id] }, 0, r) : null };
  if (!isMax(a)) return { id, lvl: a.lvl + 1, mes: 0, rar, m: rar ? PU.millora(a, rar - 1, r) : null };
  const o = { id, lvl: MAX_LVL, mes: (a.mes || 0) + 1, rar };
  return { ...o, m: PU.millora(a, rar, r, PU.esFita(o) ? PU.PUJA.fita[1] : 1) };
}
// Es queda el que diu una targeta
function puja(s, o) {
  let a = owned(s, o.id);
  if (!a) {
    a = slot([o.id], o.lvl);
    a.x = s.hero.x;
    a.y = s.hero.y;
    s.slots.push(a);
  } else if (isMax(a)) a.mes = (a.mes || 0) + 1;
  else a.lvl++;
  PU.suma(a, o.m);
  s.cim = Math.max(s.cim, PU.nivell(a));
  if (o.rar === 3) s.llegendes++;
  return a;
}

// Què es pot triar en pujar de nivell: unes quantes targetes (vegeu `carta`) o, si no n'hi ha prou, { id: 'foc' | 'cura' | 'or', lvl: 0 } (vegeu EXTRES).
// Els nivells rodons (PUJA.rodo) en porten com a mínim una de bona.
// `ara`: les targetes que es volen canviar; no tornen a sortir si n'hi ha prou d'altres.
export function offers(s, n = 3, ara = []) {
  const arms = s.slots.filter(isArm).length;
  const tot = possibles(s);
  const list = tot.filter((o) => !surt(ara, o.id));
  const vistes = tot.filter((o) => surt(ara, o.id));
  const out = [];
  const treu = (L) => {
    let k = s.rnd() * L.reduce((t, o) => t + o.w, 0);
    let i = 0;
    while (i < L.length - 1 && (k -= L[i].w) > 0) i++;
    const o = L[i];
    out.push(o);
    const Q = list.includes(o) ? list : vistes;
    Q.splice(Q.indexOf(o), 1);
  };
  // Al començament, sempre hi ha armes per triar: dues la primera vegada, una fins que se'n portin tres. I mentre només es porta
  // una mena, almenys una és d'una altra, perquè les reaccions comencin de seguida
  const menes = menesDutes(s);
  if (menes.size < 2) {
    const L = list.filter((o) => o.lvl === 1 && ARTEFACTES[o.id].mena && !menes.has(ARTEFACTES[o.id].mena));
    if (L.length) treu(L);
  }
  const armes = arms < 2 ? 2 : arms < 3 ? 1 : 0;
  while (out.length < Math.min(n, armes)) {
    const L = list.filter((o) => !defOf(o.id).tal);
    if (!L.length) break;
    treu(L);
  }
  while (out.length < n && list.length) treu(list);
  while (out.length < n && vistes.length) treu(vistes);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(s.rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  // Quan ja no hi ha res per pujar (o ben poc), s'omple amb el que sempre va bé
  const L = out.map((o) => [o.id, PU.raresa(s, s.rnd)]);
  const nivell = s.level - s.pending + 1;
  const min = !s.pending ? 0 : nivell % PU.PUJA.rodo[1] === 0 ? 2 : nivell % PU.PUJA.rodo[0] === 0 ? 1 : 0;
  if (min && L.length && !L.some(([, r]) => r >= min)) L[Math.floor(s.rnd() * L.length)][1] = PU.raresa(s, s.rnd, min);
  const cartes = L.map(([id, r]) => carta(s, id, r));
  for (const id of ['foc', 'cura', 'or']) if (cartes.length < n) cartes.push({ id, lvl: 0 });
  return cartes;
}

// Una targeta sense raresa ({ id }) és una de comuna: per a proves
export function take(s, o) {
  if (o.id === 'cura') heal(s, 4);
  else if (o.id === 'or') s.gold += grapat(s, 1);
  else if (o.id === 'foc') s.power += 0.06 * s.power0;
  else {
    puja(s, o.rar === undefined ? carta(s, o.id) : o);
    stats(s);
  }
  if (s.pending > 0) s.pending--;
}

// Canviar les targetes per unes altres costa monedes, i cada vegada una mica més. `ara`: les que hi ha a la taula.
export const preuCanvi = (s) => grapat(s, CANVI[0] + CANVI[1] * s.canvis);
export const hiHaAltres = (s, ara) => possibles(s).some((o) => !surt(ara, o.id));
export function canvia(s, ara = []) {
  const n = preuCanvi(s);
  if (s.gold < n) return null;
  s.gold -= n;
  s.canvis++;
  return offers(s, 3, ara);
}

// Puja de nivell un dels que es porten, a l'atzar: primer, dels que encara han de canviar de forma. min: la raresa que ha de tenir com a mínim.
// got: el que ja ha sortit. Hi afegeix la targeta amb el que hi ha canviat: { ...carta, canvis }
function pujaUn(s, got, min) {
  const L = s.slots.filter((a) => (!isMax(a) || PU.potMillorar(a)) && !got.some((g) => a.ids.includes(g.id) && g.k !== 'tro'));
  const baixos = L.filter((a) => !isMax(a));
  const Q = baixos.length ? baixos : L;
  if (!Q.length) return false;
  const a = Q[Math.floor(s.rnd() * Q.length)];
  const o = carta(s, a.ids[0], PU.raresa(s, s.rnd, min));
  o.canvis = PU.canvis(s, a, o);
  puja(s, o);
  stats(s);
  got.push(o);
  return true;
}
// Un cofre dels forts puja un artefacte; de tant en tant, tres. Retorna el que ha sortit (vegeu `pujaUn`), o { k: 'tro', id, n } si no hi havia res per pujar.
export function openChest(s, n = 0) {
  const got = [];
  EQ.obre(s);
  if (!n) n = s.rnd() < COFRE.tres ? 3 : 1;
  for (let i = 0; i < n; i++) {
    if (pujaUn(s, got, 1)) continue;
    const id = una(s, s.rnd);
    got.push({ k: 'tro', id, n: TR.agafa(s, id) });
  }
  return got;
}

// El tresor que deixa un cap final: una troballa i dos artefactes que pugen, tot raro o millor. I si se'n poden fondre dos, el fornal és calent.
export function obreTresor(s) {
  const id = una(s, s.rnd, nobles(s));
  const got = [{ k: 'tro', id, n: TR.agafa(s, id) }];
  for (let i = 0; i < 2; i++) pujaUn(s, got, 2);
  s.tresors = Math.max(0, s.tresors - 1);
  s.fondre = fusions(s).length > 0;
  stats(s);
  return got;
}

// Parelles que es poden fondre ara: primer les que tenen fusió pròpia
export function fusions(s) {
  const L = s.slots.map((a, i) => [a, i]).filter(([a]) => isMax(a) && !fused(a));
  const out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) out.push({ i: L[i][1], j: L[j][1], ids: ordena([L[i][0].ids[0], L[j][0].ids[0]]), own: recepta(L[i][0].ids[0], L[j][0].ids[0]) });
  return out.sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0));
}
export function fuse(s, f) {
  const a = s.slots[f.i];
  const b = slot(f.own ? [f.own] : [...f.ids], MAX_LVL, !!f.own);
  b.x = a.x;
  b.y = a.y;
  const c = s.slots[f.j];
  b.mes = (a.mes || 0) + (c.mes || 0);
  b.m = PU.hereta(f.own, [a, c]);
  s.cim = Math.max(s.cim, PU.nivell(b));
  s.slots = s.slots.filter((_, k) => k !== f.i && k !== f.j);
  s.slots.splice(Math.min(f.i, f.j), 0, b);
  s.tops.length = s.winds.length = s.eines.length = s.ginys.length = 0;
  stats(s);
  s.foses++;
  s.events.push({ t: 'fusio', id: f.own, ids: f.ids });
  return b;
}

export function heal(s, n) {
  const h = s.hero;
  const got = Math.min(n, h.maxHp - h.hp);
  h.hp += got;
  if (got) {
    s.events.push({ t: 'cura', x: h.x, y: h.y, n: got });
    FU.quan(s, 'cor');
  }
  return got;
}

// ---------- Qui hi ha a prop ----------

const CELL = 24;
const key = (cx, cy) => ((cx * 73856093) ^ (cy * 19349663)) & (HN - 1);
function index(s) {
  s.head.fill(-1);
  const F = s.foes;
  for (let i = 0; i < F.length; i++) {
    const e = F[i];
    e.cx = Math.floor(e.x / CELL);
    e.cy = Math.floor(e.y / CELL);
    const k = key(e.cx, e.cy);
    s.next[i] = s.head[k];
    s.head[k] = i;
  }
}
// Crida fn(e, dx, dy) amb cada enemic que toca el cercle
export function near(s, x, y, r, fn) {
  const m = r + 16;
  const F = s.foes;
  const x1 = Math.floor((x + m) / CELL);
  const y1 = Math.floor((y + m) / CELL);
  for (let cx = Math.floor((x - m) / CELL); cx <= x1; cx++) {
    for (let cy = Math.floor((y - m) / CELL); cy <= y1; cy++) {
      for (let i = s.head[key(cx, cy)]; i >= 0; i = s.next[i]) {
        const e = F[i];
        if (!e || e.dead || e.sota || e.cx !== cx || e.cy !== cy) continue;
        const dx = e.x - x;
        const dy = e.y - y;
        const q = r + e.r;
        if (dx * dx + dy * dy < q * q) fn(e, dx, dy);
      }
    }
  }
}
function closest(s, x, y, far, skip) {
  let best = null;
  let bd = far;
  for (const e of s.foes) {
    if (e.dead || e.sota || (skip && skip.includes(e.id))) continue;
    const d = hyp(e.x - x, e.y - y) - e.r;
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}
const seen = (s, e, m = 0) => Math.abs(e.x - s.hero.x - s.mira[0]) < s.view[0] + m && Math.abs(e.y - s.hero.y - s.mira[1]) < s.view[1] + m;
// Un enemic d'on n'hi ha més de junts, d'entre uns quants triats a l'atzar
function colla(s, r, far, n) {
  let best = null;
  let most = 0;
  for (let i = 0; i < n; i++) {
    const e = anyone(s, far);
    if (!e) break;
    let junts = 0;
    near(s, e.x, e.y, r, () => junts++);
    if (junts > most) {
      most = junts;
      best = e;
    }
  }
  return best;
}
function anyone(s, far = 130) {
  const L = s.foes.filter((e) => !e.dead && !e.sota && seen(s, e, -4) && hyp(e.x - s.hero.x, e.y - s.hero.y) < far);
  return L.length ? L[Math.floor(s.rnd() * L.length)] : null;
}

// ---------- Mal ----------

// Un cap final es cansa: com més dura el combat, més mal li fa tot. Així cap no es fa etern, porti el que porti l'heroi
export const cansat = (s) => {
  const [de, en] = s.far ? FAR.cansa : VIATGE.cap.cansa;
  return 1 + Math.max(0, (s.far ? s.tm : s.clock.cap) - de) / en;
};

// o: { by: artefacte que pica, kx, ky: empenta, stun, slow, finish: remata per sota d'aquesta part de vida,
//      crack: és un molinet ben carregat, que trenca closques i obre la Flor quan es tanca,
//      gel: segons que es queda glaçat (al cap final no li fa res),
//      suau: el fum i la neu, que fan mal a cada instant: ni pampallugues ni xifres grosses,
//      raw: el mal ja ve comptat (l'esclat d'una bomba): no hi fan res ni la força de l'heroi ni les seves millores,
//      mena: la del cop, si no és la de qui el fa (vegeu menaDe), fort: fa reaccionar encara que la reacció s'hagués d'esperar,
//      re: la reacció que fa aquest mal; el mal d'una reacció no en fa començar cap altra,
//      art: l'artefacte que pica, si és un cop del molinet, fx: el fa un artefacte fos: no en surt cap altre efecte }
function hurt(s, e, n, o) {
  if (e.dead || e.sota || intocable(e)) return;
  if (e.calm) TQ.desperta(s, e);
  if (e.shell && FOES[e.type].salt) return GD.salta(s, e); // el Reflex: el primer cop se l'endú el vidre
  const st = s.st;
  let d = n;
  let crit = 0;
  // Si pica la forma d'un artefacte fos (vegeu eixam-fosos.js). L'escut d'os no té cap altre atac que tocar
  const fos = s.fos.de[o.by] || (o.art && o.art === s.fos.de.escut ? o.art : null);
  if (!o.raw) {
    d *= s.power * st.dmg * (1 + s.heat);
    if (s.tret.llum) d *= 1 + tq(s, 'mal'); // el Fanaler, a la llum d'un fanal
    d *= TX.mes(s, e); // els gripaus de la Bruixa, l'ocell de l'Ocellaire…
    if (fos) d *= FU.mal(s, fos, e, o);
    if (st.first && !e.hit) d *= 1 + st.first;
    if (st.lluny) d *= 1 + st.lluny * Math.min(1, hyp(e.x - s.hero.x, e.y - s.hero.y) / LLUNY);
    if (!e.hit) FU.quan(s, 'emboscada');
    if (st.gel && e.gel > s.t) d *= 1 + st.gel;
    if (st.fort && (e.boss || FOES[e.type].elit)) d *= 1 + st.fort;
    if (st.mancat) d *= 1 + (st.mancat * (s.hero.maxHp - s.hero.hp)) / 2;
    if (st.ferit && s.hero.hp * 2 <= s.hero.maxHp) d *= 1 + st.ferit;
    if (o.re) d *= 1 + st.reac;
    else if (s.eq) d *= malMena(s, o.mena || menaDe(s, o.by));
    if (st.crit) {
      // Un crític fa el triple. Passat el 100 %, cada un que se suma torna a doblar
      crit = Math.floor(st.crit) + (s.rnd() < st.crit % 1 ? 1 : 0);
      if (crit) {
        d *= 3 * 2 ** (crit - 1) * (1 + st.critmes);
        FU.quan(s, 'trevol');
      }
    }
    e.hit = true;
    if (st.dalla && !o.tro) d = TR.sega(s, e, d, o);
  }
  if (e.cover > s.t && !FOES[e.type].aura) d *= 0.5;
  if (e.shell) {
    // La closca del cargol: es trenca amb un molinet ben carregat o amb un cop que li hauria tret mitja vida
    if (o.crack || d >= e.maxHp * 0.5) esclofolla(s, e);
    else d *= FOES[e.type].closca;
  }
  if (FOES[e.type].guarda && !(e.daze > 0)) d *= FOES[e.type].guarda; // el Marquès, amb el mirall alçat
  if (e.shut > 0) {
    if (o.crack) {
      e.shut = 0;
      e.daze = 2.8;
      s.events.push({ t: 'desclou', x: e.x, y: e.y });
    } else d *= 0.15;
  }
  if (e.roent) d *= FOES[e.type].roent[0]; // el Forjador roent: fins que una bomba no l'esquerdi
  if (e.fase) {
    // L'Apagallums: tot depèn de si li toca la llum (vegeu eixam-far.js)
    if (o.crack) FR.esquerda(s, e);
    d = FR.rep(e, d, o.ple);
    if (d <= 0) return;
  }
  const fuig = FOES[e.type].espanta; // la garsa: volant gairebé no es deixa tocar, i a terra s'espanta quan ha rebut prou
  if (fuig && e.st !== 'posa') d *= FOES[e.type].enlaire;
  else if (fuig) d = Math.min(d, e.maxHp * fuig - (e.pres || 0));
  const mini = FOES[e.type].mini;
  if (e.daze > 0) d *= mini ? MINICAP.rendit : 1.4;
  if (mini && !o.raw) d *= 1 + Math.max(0, (s.t - (e.toc ??= s.t) - MINICAP.cansa[0]) / MINICAP.cansa[1]);
  if (e.boss && !o.raw) d *= cansat(s);
  if (e.mal > s.t) d *= 1 + REACCIONS.malefici.q.mes; // maleït
  if (e.fase && (d = FR.topa(e, d)) <= 0) return;
  if (e.cloud) e.cloud = Math.max(FOES[e.type].nuvol[0], e.cloud - 7); // cada cop encongeix el núvol del bolet
  // Cap cop, per fort que sigui, no li estalvia el canvi de mitja vida
  const mitja = e.maxHp * 0.5;
  if (e.boss && !e.fase && !e.two && e.hp > mitja) d = Math.min(d, e.hp - mitja + e.maxHp * 1e-6);
  const real = Math.max(0, Math.min(d, e.hp));
  e.hp -= d;
  if (fuig && e.st === 'posa' && e.hp > 0 && (e.pres = (e.pres || 0) + d) >= e.maxHp * fuig - 0.01) {
    // S'enlaira abans d'hora, i amb l'ensurt li cau una moneda
    Object.assign(e, { st: 'vola', wait: FOES[e.type].vol, pres: 0 });
    pick(s, 'moneda', e.x, e.y);
    s.events.push({ t: 'espanta', x: e.x, y: e.y });
  }
  // El cap i els elits reben cops seguits: si fessin llum a cada un, no es veurien mai. Els d'una reacció ja es veuen prou, i en són molts
  if (!o.foc && !o.suau && s.t - (e.lit || -1) > (e.mass >= 5 ? 0.32 : o.re ? 0.24 : 0)) {
    e.flash = 0.12;
    e.lit = s.t;
  }
  if (o.kx || o.ky) {
    const m = st.knock / e.mass;
    e.kx += o.kx * m;
    e.ky += o.ky * m;
  }
  if (o.stun) e.stun = Math.max(e.stun, e.boss ? 0 : FOES[e.type].mini ? o.stun * 0.5 : o.stun);
  if (o.slow) e.slow = Math.max(e.slow, o.slow * (1 + st.llarg));
  if (o.gel) glaca(s, e, o.gel);
  const fi = o.finish || (FOES[e.type].elit ? 0 : st.remata); // l'anell de la calavera, només amb els petits
  if (fi && e.hp > 0 && !e.boss && e.hp < e.maxHp * fi) {
    e.hp = 0;
    s.events.push({ t: 'remata', x: e.x, y: e.y });
  }
  s.by[o.by] = (s.by[o.by] || 0) + real;
  const mena = o.re ? null : o.mena || menaDe(s, o.by);
  if (!o.foc) s.events.push({ t: 'cop', x: e.x, y: e.y, n: d, id: e.id, big: !!o.big || crit > 0, crit, suau: !!o.suau, mena, re: o.re, ulti: o.by === 'ulti' && !e.boss && !FOES[e.type].elit }); // el foc del Cremallot crema sense fer saltar xifres
  if (mena) RE.tenyeix(s, e, mena, o.fort);
  TX.toca(s, e, real, o); // el gel de l'Hivernera
  if (!o.tro && !o.foc && s.tro.total) TR.fereix(s, e, d, o, crit);
  if (!o.tro && !o.foc && s.eq) EQ.fereix(s, e, o);
  if (e.hp <= 0 && !e.dead) {
    kill(s, e);
    if (o.by === 'reina') neix(s, e);
    if (fos) FU.mata(s, fos, e);
  }
  if (fos && !o.fx) FU.cop(s, fos, e, d, o, crit);
}

// Es queda glaçat T segons: ni es mou ni toca. Els forts, la meitat; el cap final, gens, i un minicap a mig atac tampoc
function glaca(s, e, T) {
  if (e.dead || e.boss || (FOES[e.type].mini && e.st)) return;
  const t = T * (FOES[e.type].elit ? 0.5 : 1) * (1 + s.st.llarg);
  e.stun = Math.max(e.stun, t);
  e.gel = Math.max(e.gel || 0, s.t + t);
}
// La Reina: d'un enemic que han mort les seves abelles en neix una altra
function neix(s, e) {
  const a = s.slots.find((o) => o.ids.includes('reina'));
  if (!a || !a.bees || a.bees.length >= s.q.reina.max) return;
  a.bees.push(abella(e.x, e.y, a.bees.length));
  s.events.push({ t: 'neix', x: e.x, y: e.y });
}

function esclofolla(s, e) {
  e.shell = false;
  e.stun = Math.max(e.stun, 0.9);
  s.events.push({ t: 'closca', x: e.x, y: e.y, id: e.id });
}

function kill(s, e, quiet = false) {
  if (e.dead) return;
  const d = FOES[e.type];
  e.dead = true;
  s.kills++;
  if (!d.manso) guanya(s, (e.boss ? VIATGE.punts.cap : d.elit ? VIATGE.punts.fort : VIATGE.punts.mort) * (s.mapa + 1) * (e.boss ? 1 : mult(s)));
  s.events.push({ t: 'mort', x: e.x, y: e.y, type: e.type, id: e.id, face: e.face, elit: !!d.elit, boss: !!e.boss });
  if (e.st === 'salta' || e.st === 'maca') VL.plega(s, e);
  if (quiet) return;
  RE.hereta(s, e);
  // El Cremallot: qui mor cremant esclata, i el foc passa als del costat
  if (e.crema > 0 && s.hero.type === 'cremallot' && s.tret.focs.length < 40) s.tret.focs.push({ x: e.x, y: e.y, t: TRETS.cremallot.q.pas });
  // Amb la lluna roja, tot val el doble: les cuques de llum i el que encén el fanal
  const doble = passant(s, 'lluna') ? 2 : 1;
  if (d.xp) cuca(s, e, doble);
  if (!d.manso) FU.quan(s, 'pic');
  if (d.elit && !d.manso) FU.quan(s, 'metxa');
  if (!d.manso) TX.mata(s, e);
  if (!d.manso) TR.or(s, (d.elit ? COFRE.fort : COFRE.mort * minsa(s)) * doble);
  if (s.tro.total) TR.mata(s, e);
  if (s.eq) EQ.mata(s, e);
  IN.mort(s, e);
  // Cada mort encén una mica el fanal: si l'heroi és al seu cercle, sigui on sigui; si no, només si ha caigut a dins
  for (const l of s.lamps) {
    if (l.lit || (!l.near && hyp(l.x - e.x, l.y - e.y) > R.lampR)) continue;
    l.fill = Math.min(l.need, l.fill + (d.llum || 1) * doble);
    s.events.push({ t: 'llum', x: e.x, y: e.y, x1: l.x, y1: l.y });
  }
  if (s.st.heat) s.heat = Math.min(s.st.heat, s.heat + 0.01);
  if (s.st.loot && ++s.loot >= s.st.loot) {
    s.loot = 0;
    // El Pic de miner: a terra n'hi ha pocs alhora, i cada un que cau de nou treu el més vell
    const k = s.rnd() < 0.6 ? 'cor' : 'iman';
    const L = s.picks.filter((p) => p.k === k && p.life == null);
    for (const p of L.slice(0, Math.max(0, L.length + 1 - PIC[k]))) p.gone = true;
    pick(s, k, e.x, e.y);
  }
  if (d.parts) for (let i = 0; i < d.parts[1]; i++) spawn(s, d.parts[0], e.x + (s.rnd() - 0.5) * 10, e.y + (s.rnd() - 0.5) * 10, { kick: 60, hpk: e.hpk });
  // La bomba, morta o amb la metxa acabada, esclata: un avís rodó i, tot seguit, l'esclat
  if (d.esclat) s.marks.push({ x: e.x, y: e.y, r: d.esclat[0], t: 0, T: e.fuse ? 0.02 : d.esclat[3], dmg: 1, k: 'bomba', foes: d.esclat[1] * e.hpk });
  if (d.tranquil) TQ.mort(s, e), GR.cau(s, e.x, e.y, +(s.rnd() < GRANATS.tranquil));
  else if (d.elit) {
    s.elits++;
    if (!e.boss) GR.cau(s, e.x, e.y, +(s.rnd() < (d.mini ? GRANATS.mini : GRANATS.fort)));
    pick(s, UL.deixa(s) ? 'ulti' : 'cofre', e.x, e.y); // el primer de cada mapa, una ulti per triar
    if (d.mini) {
      s.minis[e.type] = (s.minis[e.type] || 0) + 1;
      MC.plega(s, e);
    }
  }
  // La garsa deixa anar el que havia robat: un cofre i unes monedes
  if (d.boti) {
    pick(s, 'cofre', e.x, e.y);
    for (let i = 0; i < 3; i++) pick(s, 'moneda', e.x + Math.cos(i * 2.1) * 13, e.y + Math.sin(i * 2.1) * 10);
  }
  if (e.boss) {
    s.boss = null;
    s.arena = null;
    s.vencuts.push(s.nit);
    s.net = Math.min(s.net ?? 99, s.copsMapa);
    GR.delCap(s, e);
    if (s.far) return void FR.venc(s, e);
    // La claror s'emporta tots els altres, i les seves cuques de llum venen soles
    for (const f of s.foes) {
      if (f.dead) continue;
      if (f.xp) cuca(s, f);
      kill(s, f, true);
    }
    for (const g of s.gems) g.on = true;
    s.bolts.length = s.marks.length = s.waves.length = s.webs.length = s.gasos.length = s.brases.length = 0;
    if (s.un) {
      // Un sol mapa: ja s'ha guanyat
      s.phase = 'alba';
      s.clock.fi = UN.fi;
      s.events.push({ t: 'venc', x: e.x, y: e.y, type: e.type, n: s.vencuts.length, un: true });
      return;
    }
    pick(s, 'tresor', e.x, e.y);
    if (UL.deixa(s)) pick(s, 'ulti', e.x, e.y + 20);
    for (let i = 0; i < VIATGE.cors; i++) pick(s, 'cor', e.x + Math.cos((i / VIATGE.cors) * TAU + 0.5) * 22, e.y + Math.sin((i / VIATGE.cors) * TAU + 0.5) * 16);
    s.events.push({ t: 'venc', x: e.x, y: e.y, type: e.type, n: s.vencuts.length });
    alcaPortal(s, e.x, e.y);
    return;
  }
  s.graves.push([e.x, e.y]);
  if (s.graves.length > 26) s.graves.shift();
}

function blast(s, x, y, r, n, o) {
  const rr = r * s.st.area;
  const push = o.push ?? 60;
  near(s, x, y, rr, (e, dx, dy) => {
    const d = hyp(dx, dy) || 1;
    hurt(s, e, n, { ...o, kx: (dx / d) * push, ky: (dy / d) * push });
  });
  s.events.push({ t: 'esclat', re: o.re, k: o.k || o.by, by: o.by, x, y, r: rr });
  FU.quan(s, 'esquitx');
}

// Un atac d'un cap final pot tenir moltes peces: tres anells, una creu de cercles, un raig de punxes. Totes porten el mateix número (`serie`), i quan una enxampa
// l'heroi, la resta ja no li fa res: es dibuixa apagada. Així, equivocar-se un cop costa un cop.
function encerta(s, o, n, e) {
  if (o.buit) return;
  const lliure = s.hero.inv <= 0;
  hitHero(s, n, e);
  if (!lliure || !o.serie) return;
  for (const k of ['marks', 'waves', 'bolts']) for (const m of s[k]) if (m.serie === o.serie) m.buit = true;
  for (const f of s.foes) if (f.serie === o.serie && (FOES[f.type].mini || FOES[f.type].prou)) f.serie = 0; // i el que l'ha enxampat ja no hi torna: s'atura
}
// El cos d'un cap final, o d'un minicap, aparta l'heroi: que no s'hi quedi a dins, rebent un cop rere l'altre
function aparta(s, e) {
  const h = s.hero;
  if (s.tret.vol) return; // l'Arna, disparada, travessa tothom
  const d = hyp(h.x - e.x, h.y - e.y);
  const an = d > 0.5 ? Math.atan2(h.y - e.y, h.x - e.x) : h.dir;
  h.kx = Math.cos(an) * R.fora;
  h.ky = Math.sin(an) * R.fora;
}

// Els mitjos cors que hi ha de més a cada cop, ara mateix: la dificultat, el mapa del viatge, l'Arena, el cap final i el que fa que s'hi és
export const mesCop = (s) => G(s).cop - ordreDe(s)[1] + deMapa(s, VIATGE.cop) + (s.sorra ? copArena(s) : 0) + (s.un && s.boss ? UN.capcop : 0) + mossega(s);

// La Cota de malla: la part de cada cop que s'empassa
function malla(s, n) {
  const p = n * Math.min(ARM_MAX, s.st.arm);
  if (p > 0) FU.quan(s, 'malla', p);
  return p;
}
const ARM_MAX = 0.6;

function hitHero(s, n, e) {
  const h = s.hero;
  if (h.inv > 0 || s.phase !== 'joc' || (s.mostra && !s.mostra.toquen)) return false;
  if (s.boss && intocable(s.boss)) return false; // mentre el cap entra o canvia tothom mira: ni ell rep, ni tu
  if (TR.esquiva(s)) return false;
  if (h.type === 'escuder' && s.tret.sola <= 0) return planta(s);
  if (TX.para(s)) return false;
  const sh = s.slots.find((a) => a.shield && (a.ids.includes('escut') || a.ids.includes('cuirassa')));
  if (sh) {
    sh.shield = false;
    const own = sh.ids.includes('cuirassa');
    const q = own ? s.q.cuirassa : s.q.escut;
    sh.cd.shield = own ? q.cd : q.cd[sh.lvl - 1];
    h.inv = 0.7;
    s.events.push({ t: 'para', x: h.x, y: h.y });
    blast(s, h.x, h.y, own ? q.r : 34, own ? q.dmg : 14, { by: own ? 'cuirassa' : 'escut', push: 150 });
    return false;
  }
  if (s.eq && EQ.para(s)) return false;
  n += mesCop(s);
  n -= malla(s, n);
  if (n <= 0 || FU.cota(s)) {
    // La cota se l'ha empassat tot
    h.inv = 0.7;
    s.events.push({ t: 'para', x: h.x, y: h.y });
    return false;
  }
  h.hp -= n;
  h.inv = s.boss && !s.boss.dead ? R.invCap : R.inv;
  s.heat = 0;
  s.hurtN++;
  s.events.push({ t: 'mal', x: h.x, y: h.y, n, from: e ? e.type : null });
  TR.rep(s);
  FU.tocat(s);
  if (s.eq) EQ.tocat(s);
  near(s, h.x, h.y, 34, (f, dx, dy) => {
    const d = hyp(dx, dy) || 1;
    f.kx += ((dx / d) * 130) / f.mass;
    f.ky += ((dy / d) * 130) / f.mass;
  });
  if (h.hp <= 0 && s.eq && EQ.alca(s)) return true;
  if (h.hp <= 0 && s.revives > 0) {
    // Segon alè: s'aixeca amb la meitat de la vida i aparta tothom
    s.revives--;
    h.hp = Math.max(2, Math.ceil(h.maxHp / 2));
    h.inv = 2;
    blast(s, h.x, h.y, 100, 30, { by: 'fanal', push: 220 });
    s.events.push({ t: 'reviu', x: h.x, y: h.y });
  } else if (h.hp <= 0) {
    h.hp = 0;
    s.phase = 'mort';
    s.events.push({ t: 'fi', x: h.x, y: h.y });
  }
  return true;
}
// Un cop per partida, qui ha caigut es pot tornar a aixecar: amb tota la vida, uns segons sense rebre i el que tenia a sobre, escombrat
export const potTornar = (s) => s.phase === 'mort' && !s.tornat && !s.solt; // a la masmorra i a l'Arena, no
export function torna(s) {
  if (!potTornar(s)) return false;
  const h = s.hero;
  s.tornat = true;
  s.phase = 'joc';
  Object.assign(h, { hp: h.maxHp, inv: 3, vx: 0, vy: 0, kx: 0, ky: 0, walk: false });
  s.load = 0;
  for (const k of ['bolts', 'marks']) s[k] = s[k].filter((o) => hyp(o.x - h.x, o.y - h.y) > 120);
  blast(s, h.x, h.y, 120, 30, { by: 'fanal', push: 260 });
  s.events.push({ t: 'reviu', x: h.x, y: h.y, torna: true });
  return true;
}

// ---------- El tret de cada heroi ----------

// El que cal recordar del tret durant la nit. cd: el que falta perquè torni a estar a punt (l'aleteig, la carta).
// metxa: el que fa de llarga ara. focs: esclats de la metxa que encara han de petar. vol: el salt de l'Arna mentre dura.
// arm: l'armadura plantada, { x, y, t: el que li queda, fa: el que fa que hi és, lluny: l'heroi ja se n'ha apartat }.
// sola: segons fins que l'Escuder torna a portar l'armadura (0: la porta)
// llum: el Fanaler és a la llum d'un fanal. n, t i L: els dels herois d'eixam-trets.js
const tretNou = (rang = 0) => ({ rang: clamp(Math.round(rang) || 0, 0, 3), cd: 0, metxa: 0, focs: [], vol: null, arm: null, sola: 0, llum: false, n: 0, t: 0, L: [] });
// Una xifra del tret de l'heroi, al seu rang
const tq = (s, k) => {
  const v = TRETS[s.hero.type].q[k];
  return Array.isArray(v) ? v[s.tret.rang] : v;
};
// El mal dels trets creix amb el nivell de la nit
export const forca = (s) => 1 + TRET_NIVELL * (s.level - 1);
// I el que creix, el dels trets que piquen d'un cop: amb el nivell o, si és més, amb la vida que tenen els enemics. En un mapa sol no hi compta la de la
// dificultat: aquesta s'ha de vèncer amb un heroi més fort
export const creix = (s) => Math.max(forca(s), (duresa(s) / (s.un ? vidaGrau(s.grau, etapa(s), null, s.fons) : 1)) ** TRET_VIDA * (s.far ? TRET_FAR : 1));
// Com de a punt és el tret, de 0 a 1, per ensenyar-ho (1: a punt, o no ha d'esperar res)
export function tretApunt(s) {
  const T = s.tret;
  const id = s.hero.type;
  if (id === 'arna' || id === 'carter') return clamp(1 - T.cd / tq(s, 'cd'), 0, 1);
  if (id === 'escuder') return clamp(1 - T.sola / tq(s, 'refa'), 0, 1);
  if (id === 'cremallot') return clamp(T.metxa / tq(s, 'llarg'), 0, 1);
  if (id === 'fanaler') return T.llum ? 1 : 0;
  return TX.apunt(s) ?? 1;
}

// L'Escuder: l'armadura para el cop i es queda plantada allà on era
function planta(s) {
  const h = s.hero;
  const T = s.tret;
  T.sola = tq(s, 'refa');
  T.arm = { x: h.x, y: h.y, t: tq(s, 'planta'), fa: 0, lluny: false };
  h.inv = 0.8;
  s.events.push({ t: 'armadura', k: 'planta', x: h.x, y: h.y });
  blast(s, h.x, h.y, 30, tq(s, 'esclat') * creix(s), { by: 'tret', k: 'armadura', push: 170 });
  return false;
}

// El Roc: un enemic que surt empès topa amb un altre. Es fan mal tots dos, i l'altre s'endú part de l'empenta
function estampada(s, e) {
  const q = TRETS.roc.q;
  let o = null;
  near(s, e.x, e.y, e.r + 2, (f) => {
    if (!o && f !== e && !(f.bonk > s.t) && !(f.neix > 0)) o = f;
  });
  if (!o) return;
  const v = hyp(e.kx, e.ky);
  const n = tq(s, 'dmg') * forca(s) * Math.min(1.8, v / 110);
  e.bonk = o.bonk = s.t + 0.3;
  if (!o.boss) {
    const m = q.passa * Math.min(1, e.mass / o.mass);
    o.kx += e.kx * m;
    o.ky += e.ky * m;
  }
  e.kx *= 0.45;
  e.ky *= 0.45;
  s.events.push({ t: 'estampada', x: (e.x + o.x) / 2, y: (e.y + o.y) / 2, n: v, an: Math.atan2(e.ky, e.kx) });
  hurt(s, o, n, { by: 'tret' });
  hurt(s, e, n * 0.6, { by: 'tret' });
}

// El Cremallot: en aturar-se amb la metxa carregada, cala foc als enemics del voltant
function encenMetxa(s) {
  const T = s.tret;
  const h = s.hero;
  if (T.metxa < tq(s, 'llarg')) return; // encara no ha caminat prou per tornar-la a tenir a punt
  const r = tq(s, 'r') * s.st.area;
  let n = 0;
  near(s, h.x, h.y, r, (e) => {
    if (calaFoc(e)) n++;
  });
  if (!n) return; // sense ningú a l'abast, no es gasta
  T.metxa = 0;
  s.events.push({ t: 'reguera', x: h.x, y: h.y, r, n });
}
// Cala foc a un enemic (o el torna a encendre). La garsa, que no és de ningú, no crema
const calaFoc = (e) => !e.dead && !FOES[e.type].manso && !(e.neix > 0) && ((e.crema = TRETS.cremallot.q.dura), true);

// El que fa el tret a cada pas
function tret(s, dt) {
  const h = s.hero;
  const T = s.tret;
  const id = h.type;
  if (id === 'arna') T.cd = Math.max(0, T.cd - dt);
  else if (id === 'fanaler') T.llum = s.sala ? s.sala.F.some((f) => hyp(f.x - h.x, f.y - h.y) < SALA.fanal.r * (f.ple ? 1.5 : 1)) : s.far ? clarFar(s, h.x, h.y) : s.lamps.some((l) => hyp(l.x - h.x, l.y - h.y) < R.lampR);
  else if (id === 'cremallot') {
    const q = TRETS.cremallot.q;
    // Els que cremen van perdent vida. Qui mor cremant esclata al cap d'un instant (vegeu kill) i encén els del costat:
    // el foc corre per l'eixam com per una metxa
    const n = tq(s, 'crema') * q.tic * forca(s);
    for (const e of s.foes) {
      if (!(e.crema > 0) || e.dead) continue;
      e.crema -= dt;
      if ((e.cremaT = (e.cremaT || 0) + dt) < q.tic) continue;
      e.cremaT -= q.tic;
      hurt(s, e, n, { by: 'tret', foc: true });
    }
    for (const f of T.focs) {
      if ((f.t -= dt) > 0) continue;
      f.gone = true;
      blast(s, f.x, f.y, q.esclat, tq(s, 'dmg') * forca(s), { by: 'tret', k: 'metxa', push: 60 });
      near(s, f.x, f.y, q.esclat * s.st.area, calaFoc);
    }
    if (T.focs.some((f) => f.gone)) T.focs = T.focs.filter((f) => !f.gone);
  } else if (id === 'escuder' && T.sola > 0) {
    const q = TRETS.escuder.q;
    T.sola = Math.max(0, T.sola - dt);
    const a = T.arm;
    if (a) {
      a.t -= dt;
      a.fa += dt;
      const d = hyp(a.x - h.x, a.y - h.y);
      if (d > q.fora) a.lluny = true;
      if (a.lluny && d < 11) {
        // Hi ha tornat a passar: s'endú les peces i la refà el doble de ràpid (tornar-la de cop seria parar cops sense fi)
        T.arm = null;
        T.sola *= q.recull;
        return void s.events.push({ t: 'armadura', k: 'recull', x: h.x, y: h.y });
      }
      if (a.t <= 0 || T.sola <= 0) {
        T.arm = null;
        s.events.push({ t: 'armadura', k: 'cau', x: a.x, y: a.y });
      }
    }
    if (T.sola <= 0) s.events.push({ t: 'armadura', k: 'refeta', x: h.x, y: h.y });
  } else if (id === 'carter') {
    const q = TRETS.carter.q;
    T.cd -= dt * s.st.cad;
    if (T.cd > 0) return;
    // A l'enemic més llunyà que té a l'abast; si n'hi ha un de fort o el cap, a ell
    let e = null;
    let top = -1;
    for (const f of s.foes) {
      if (f.dead || f.neix > 0 || !seen(s, f, -4)) continue;
      const d = hyp(f.x - h.x, f.y - h.y);
      if (d > q.far) continue;
      const w = d + (f.boss || FOES[f.type].elit ? 1000 : 0);
      if (w > top) [top, e] = [w, f];
    }
    if (!e) return void (T.cd = 0.2);
    T.cd = tq(s, 'cd');
    const d = hyp(e.x - h.x, e.y - h.y);
    const an = Math.atan2(e.y - h.y, e.x - h.x);
    const vida = 3;
    shot(s, 'carta', h.x, h.y - 4, an, q.v, tq(s, 'dmg') * creix(s), { by: 'tret', pierce: 999, back: true, life: vida, gira: vida - (d + 16) / q.v, vmax: q.v * 1.15, r: 6, push: 26 });
    s.events.push({ t: 'carta', x: h.x, y: h.y });
  } else TX.pas(s, dt);
}

// ---------- El molinet ----------

function walk(s, inp, dt) {
  const h = s.hero;
  const m = Math.min(1, hyp(inp.x, inp.y));
  const on = m > 0.12;
  const T = s.tret;
  // L'Escuder, sense l'armadura, corre més
  const lleuger = h.type === 'escuder' && T.sola > 0 ? tq(s, 'lleuger') : 1;
  const gegant = enMarxa(s, 'passes');
  const v = R.speed * s.pace * lleuger * s.st.spd * (gegant ? gegant.q.spd : 1) * TR.corre(s) * EQ.corre(s) * TX.corre(s) * (on ? 0.55 + 0.45 * m : 0) * (h.snare > 0 ? 0.34 : 1);
  // L'Arna: en arrencar a caminar després d'haver estat quieta, surt disparada
  if (h.type === 'arna' && on && !h.walk && !T.vol && T.cd <= 0 && s.quiet >= tq(s, 'quieta') && h.snare <= 0) {
    const d = hyp(inp.x, inp.y);
    T.vol = { t: tq(s, 'T'), ux: inp.x / d, uy: inp.y / d, hit: [] };
    T.cd = tq(s, 'cd');
    // El cop d'ala: una ràfega que se'n va cap enrere, travessa tot el que troba i s'ho endú
    const q = TRETS.arna.q;
    const an = Math.atan2(inp.y, inp.x);
    const ample = q.ample * s.st.area;
    shot(s, 'rafega', h.x - (inp.x / d) * (ample + 3), h.y - (inp.y / d) * (ample + 3), an + Math.PI, q.vent, tq(s, 'dmg') * creix(s), { by: 'tret', pierce: 999, life: (q.lluny - ample) / q.vent, r: ample, push: q.empenta }); // neix darrere seu: no toca res del davant
    s.events.push({ t: 'aleteig', x: h.x, y: h.y, an });
  }
  h.snare = Math.max(0, h.snare - dt);
  s.quiet = on ? 0 : s.quiet + dt;
  let tx = on ? (inp.x / hyp(inp.x, inp.y)) * v : 0;
  let ty = on ? (inp.y / hyp(inp.x, inp.y)) * v : 0;
  const k = Math.min(1, (on ? 13 : 20) * dt);
  h.vx += (tx - h.vx) * k;
  h.vy += (ty - h.vy) * k;
  if (T.vol) {
    // Mentre dura el salt va de dret, no la toquen, i pica una vegada cada enemic que travessa
    const q = TRETS.arna.q;
    const vol = T.vol;
    const lluny = R.speed * s.pace * s.st.spd * q.v;
    h.vx = tx = vol.ux * lluny;
    h.vy = ty = vol.uy * lluny;
    h.inv = Math.max(h.inv, vol.t + 0.15);
    near(s, h.x, h.y, q.r, (e, dx, dy) => {
      if (vol.hit.includes(e.id)) return;
      vol.hit.push(e.id);
      // els aparta cap als costats, perquè quedi un passadís
      const costat = dx * vol.uy - dy * vol.ux > 0 ? 1 : -1;
      hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', kx: vol.uy * costat * 120, ky: -vol.ux * costat * 120 });
    });
    if ((vol.t -= dt) <= 0) T.vol = null;
  }
  const abans = [h.x, h.y];
  h.x += (h.vx + h.kx) * dt;
  h.y += (h.vy + h.ky) * dt;
  if (h.kx || h.ky) {
    // L'empenta del cos d'un cap final
    const fre = Math.exp(-7.5 * dt);
    [h.kx, h.ky] = hyp(h.kx, h.ky) < 4 ? [0, 0] : [h.kx * fre, h.ky * fre];
  }
  topa(s, h, dt);
  clos(s, h);
  if (on) {
    const dir = Math.atan2(ty, tx);
    const turn = Math.atan2(Math.sin(dir - h.dir), Math.cos(dir - h.dir));
    if (Math.abs(turn) > 0.02) s.sense = turn > 0 ? 1 : -1; // el molinet va cap on giraves
    h.dir = dir;
    if (Math.abs(tx) > 4) h.face = tx < 0 ? -1 : 1;
  }
  // El Cremallot: la metxa s'allarga amb el que camina
  if (h.type === 'cremallot' && on) T.metxa = Math.min(tq(s, 'llarg'), T.metxa + hyp(h.x - abans[0], h.y - abans[1]));
  if (on) TX.camina(s, hyp(h.x - abans[0], h.y - abans[1]));
  if (on) {
    s.load = Math.min(1, s.load + dt / (R.load * (h.type === 'arlequi' ? tq(s, 'carrega') : 1)));
    s.whip = null;
  } else if (h.walk) {
    const pow = s.load;
    whip(s);
    if (h.type === 'cremallot') encenMetxa(s);
    else TX.atura(s, pow);
  }
  h.walk = on;
  const on0 = s.clock.lloc;
  if (!on0 || hyp(h.x - on0[0], h.y - on0[1]) > ENSUMA.r) s.clock.lloc = [h.x, h.y, s.t];
  h.inv = Math.max(0, h.inv - dt);
}

// Fins on arriba el molinet, segons quants artefactes es porten
export const abastDe = (s) => R.abast[0] + R.abast[1] * Math.min(R.abast[2], s.slots.length);

function whip(s) {
  const pow = s.load;
  s.load = 0;
  const h = s.hero;
  if (pow < R.min || !s.slots.length) return;
  s.whip = { t: 0, pow, an: h.dir, r: abastDe(s) * (0.8 + 0.2 * pow), hit: [] };
  TX.fuet(s, pow);
  FR.fuet(s, pow);
  s.re.fuet = 0;
  s.events.push({ t: 'fuetada', x: h.x, y: h.y, pow, r: s.whip.r });
  // Artefactes que fan alguna cosa en el moment d'aturar-se
  for (const a of s.slots) {
    const id = a.ids[0];
    const L = a.lvl - 1;
    const q = s.q[id];
    if (id === 'tro') {
      blast(s, h.x, h.y, q.r[L] * (0.7 + 0.3 * pow), q.dmg[L] * more(a) * (0.5 + 0.7 * pow), { by: 'tro', push: 90, stun: q.stun[L] });
      a.cd.tro = q.cd[L];
    } else if (id === 'volca') {
      lava(s, q, 1);
      a.cd.volca = q.cd;
    }
  }
  if (pow >= 0.7) FU.quan(s, 'pedra');
  if (pow > 0.5) for (const b of s.bombs) b.life = Math.min(b.life, 0.12 + s.rnd() * 0.25);
}

function lava(s, q, k) {
  const h = s.hero;
  for (let i = 0; i < q.n; i++) {
    const e = anyone(s, 115);
    const an = (i / q.n) * TAU + s.rnd() * 0.5;
    const d = 26 + s.rnd() * 58;
    s.shots.push({ k: 'lava', x0: h.x, y0: h.y, x: h.x, y: h.y, tx: e ? e.x : h.x + Math.cos(an) * d, ty: e ? e.y : h.y + Math.sin(an) * d, t: 0, T: 0.38 + s.rnd() * 0.35, r: q.r, dmg: q.dmg * k, by: 'volca', arc: true });
  }
}

// La forma d'un artefacte fos ataca com sempre, però més fort
const more = (a) => pica(a.ids);
const touchOf = (s, a) => R.touch * s.st.touch * (1 + PU.PUJA.toc * (a.mes || 0)) * (fused(a) ? (a.ids[0] === 'escut' ? 3.4 : FUSED) : LV[a.lvl - 1]) * (a.ids.includes('escut') ? s.q.escut.touch[a.lvl - 1] : a.ids.includes('cuirassa') ? s.q.cuirassa.touch : 1);

// La mena amb què toca un artefacte; si en té dues, s'alternen
const menaToc = (s, a) => TX.mena(s) || (a.menes.length > 1 ? a.menes[Math.floor(s.t * 2.4) % a.menes.length] : a.menes[0]);

// Quina part de la volta ha fet el molinet, de 0 a 1
export const volta = (W) => 1 - (1 - Math.min(1, W.t / R.whip)) ** 2;

// Els artefactes van amb l'heroi: els atacs surten d'ell, i al seu voltant no hi volta res que el tapi. Aquí també passa el molinet
function escombra(s, dt) {
  const h = s.hero;
  for (const a of s.slots) {
    a.x = h.x;
    a.y = h.y;
  }
  const W = s.whip;
  if (!W) return;
  W.t += dt;
  const fet = TAU * volta(W);
  const n = s.slots.length;
  near(s, h.x, h.y, W.r, (f, dx, dy) => {
    if (W.hit.includes(f.id)) return;
    if ((((Math.atan2(dy, dx) - W.an) * s.sense) % TAU + TAU) % TAU > fet) return;
    W.hit.push(f.id);
    FU.quan(s, 'guant');
    const d = hyp(dx, dy) || 1;
    const push = 90 + 90 * W.pow;
    // Hi piquen uns quants dels artefactes que es porten, i a cada enemic uns de diferents: així tots els elements hi surten
    for (let i = 0; i < Math.min(n, R.tocs) && !f.dead; i++) {
      const a = s.slots[(f.id + i) % n];
      const e = i ? 0 : push; // l'empenta, un sol cop
      hurt(s, f, touchOf(s, a) * (1 + 2.1 * W.pow) * (W.mes || 1), { by: 'fuetada', art: a, mena: menaToc(s, a), fort: W.pow >= 0.7, crack: W.pow >= 0.7, kx: ((dx / d) * 0.8 - (dy / d) * 0.6 * s.sense) * e, ky: ((dy / d) * 0.8 + (dx / d) * 0.6 * s.sense) * e });
    }
  });
  if (W.t >= R.whip) s.whip = null;
}

// ---------- Què fa cada artefacte ----------

const shot = (s, k, x, y, an, v, dmg, o = {}) => s.shots.push({ k, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 4, dmg, pierce: 0, life: 1.1, by: k, hit: [], ...o });

// Compta enrere i diu si ja toca. Si no troba contra qui anar, es queda a punt.
function ready(s, a, id, cd, dt) {
  a.cd[id] = (a.cd[id] ?? cd * 0.4) - dt * s.st.cad;
  if (a.cd[id] > 0) return false;
  a.cd[id] = cd;
  if (s.st.eco && s.rnd() < s.st.eco) {
    a.cd[id] = 0.14 * s.st.cad; // el Mirall trencat: l'atac torna a sortir tot seguit
    s.events.push({ t: 'tro', id: 'mirall', x: a.x, y: a.y });
  }
  return true;
}
const hold = (a, id) => {
  a.cd[id] = 0.05;
};

function zap(s, x, y, e, n, by) {
  s.events.push({ t: 'llampec', by, x0: x, y0: y, x1: e.x, y1: e.y });
  hurt(s, e, n, { by, kx: 0, ky: 0 });
}

// L'eina surt de seguida, i el mal arriba quan hi passa: la fulla de la guadanya, el cap del martell. `t`: el que triga
const TRIGA = { tall: 0.1, martell: 0.13 };
const LLUNY = 95; // a aquesta distància, l'Ull de mussol fa tot el mal de més que pot fer
const lleva = (s, o) => s.eines.push({ ...o, t: TRIGA[o.k] });
const ARRIBA = {
  tall(s, o) {
    const h = s.hero;
    near(s, h.x, h.y, o.r, (f, dx, dy) => {
      const b = Math.atan2(dy, dx) - o.an;
      let dins = false;
      for (let i = 0; i < o.n && !dins; i++) dins = Math.abs(Math.atan2(Math.sin(b - (i * TAU) / o.n), Math.cos(b - (i * TAU) / o.n))) <= o.w;
      if (!dins) return;
      const d = hyp(dx, dy) || 1;
      hurt(s, f, o.dmg, { by: 'tall', kx: (dx / d) * 50, ky: (dy / d) * 50 });
    });
  },
  martell(s, o) {
    blast(s, o.a.x, o.a.y, o.r, o.dmg, { by: 'martell', push: 150 });
  },
};

const ACTS = {
  // Fan guàrdia al voltant de l'heroi, sempre prou lluny perquè no el tapin
  orbes(s, a, q, L, k, dt) {
    const n = q.n[L];
    const h = s.hero;
    a.orb = (a.orb || 0) + dt * 3.4;
    a.orbs = [];
    for (let i = 0; i < n; i++) {
      const an = a.orb + (i * TAU) / n;
      const x = h.x + Math.cos(an) * q.r[L];
      const y = h.y + Math.sin(an) * q.r[L];
      a.orbs.push([x, y]);
      near(s, x, y, 5, (e, dx, dy) => {
        if (e.tick[TIC.orbe] > s.t) return;
        e.tick[TIC.orbe] = s.t + 1.2 / Math.max(4, n); // passat el quart orbe, cada un de més també hi té el seu cop
        const d = hyp(dx, dy) || 1;
        hurt(s, e, q.dmg[L] * k, { by: 'orbes', kx: (dx / d) * 30, ky: (dy / d) * 30 });
      });
    }
  },
  espurna(s, a, q, L, k, dt) {
    if (!ready(s, a, 'espurna', q.cd[L], dt)) return;
    let e = closest(s, a.x, a.y, q.far[L]);
    if (!e) return hold(a, 'espurna');
    const hit = [];
    // Cada llampec comença per un enemic que els altres no han tocat
    for (let j = 0; e && j < q.n; j++) {
      let x = a.x;
      let y = a.y;
      for (let i = 0; e && i <= q.salts[L]; i++) {
        hit.push(e.id);
        zap(s, x, y, e, q.dmg[L] * k, 'espurna');
        x = e.x;
        y = e.y;
        e = closest(s, x, y, 44, hit);
      }
      e = closest(s, a.x, a.y, q.far[L], hit);
    }
  },
  baldufa(s, a, q, L, k, dt) {
    if (!ready(s, a, 'baldufa', q.cd[L], dt)) return;
    const to = [];
    for (let i = 0; i < q.n; i++) {
      const e = closest(s, a.x, a.y, 95, to) || (i ? closest(s, a.x, a.y, 95) : null);
      if (!e) return hold(a, 'baldufa');
      to.push(e.id);
      s.tops.push({ x: a.x, y: a.y, left: Math.round(q.salts[L] * (1 + s.st.llarg / 2)), dmg: q.dmg[L] * k, to: e.id, last: [], life: 5, by: 'baldufa' });
    }
  },
  polvora(s, a, q, L, k, dt) {
    if (!ready(s, a, 'polvora', q.cd[L], dt)) return;
    const an = s.rnd() * TAU;
    for (let i = 0; i < q.n; i++) {
      // Si ja n'hi ha massa a terra, esclata el més vell. A partir del segon, cauen al voltant del primer
      if (s.bombs.length > 6 + 3 * q.n) s.bombs.find((b) => b.life > 0).life = 0;
      const d = i ? q.r[L] * 0.7 : 0;
      s.bombs.push({ x: a.x + Math.cos(an + (i * TAU) / Math.max(1, q.n - 1)) * d, y: a.y + Math.sin(an + (i * TAU) / Math.max(1, q.n - 1)) * d, arm: 0.25, life: 9, r: q.r[L], dmg: q.dmg[L] * k });
    }
  },
  tro(s, a, q, L, k, dt) {
    if ((s.hero.walk && a.ids[1] !== 'botes') || s.whip) return;
    if (ready(s, a, 'tro', q.cd[L], dt)) blast(s, s.hero.x, s.hero.y, q.r[L] * 0.8, q.dmg[L] * k * 0.55, { by: 'tro', push: 60, stun: q.stun[L] / 2 });
  },
  martell(s, a, q, L, k, dt) {
    if (!ready(s, a, 'martell', q.cd[L], dt)) return;
    const r = q.r[L] * s.st.area;
    const e = closest(s, a.x, a.y, r);
    if (!e) return hold(a, 'martell');
    lleva(s, { k: 'martell', a, an: Math.atan2(e.y - a.y, e.x - a.x), r: q.r[L], dmg: q.dmg[L] * k });
    s.events.push({ t: 'mall', x: a.x, y: a.y, an: Math.atan2(e.y - a.y, e.x - a.x), r });
  },
  escut(s, a, q, L, k, dt) {
    if (!a.shield && (a.cd.shield -= dt) <= 0) {
      a.shield = true;
      s.events.push({ t: 'escut', x: a.x, y: a.y });
    }
    guard(s, a, 9);
  },
  tall(s, a, q, L, k, dt) {
    if (!ready(s, a, 'tall', q.cd[L], dt)) return;
    const h = s.hero;
    const r = q.r[L] * s.st.area;
    const e = closest(s, h.x, h.y, r);
    if (!e) return hold(a, 'tall');
    const an = Math.atan2(e.y - h.y, e.x - h.x);
    lleva(s, { k: 'tall', an, r, dmg: q.dmg[L] * k, n: q.n, w: q.ang[L] });
    // Més d'un tall: el segon, a l'esquena; de tres en amunt, repartits
    for (let i = 0; i < q.n; i++) s.events.push({ t: 'tall', x: h.x, y: h.y, an: an + (i * TAU) / q.n, r, w: q.ang[L] });
  },
  oli(s, a, q, L, k, dt) {
    if (!ready(s, a, 'oli', q.cd[L], dt)) return;
    s.pools.push({ k: 'oli', x: a.x, y: a.y, r: q.r[L] * s.st.area, dps: q.dmg[L] * k, life: 2.8, max: 2.8, tick: 0, by: 'oli', slow: 0.4 });
  },
  // Caminant es carrega de pedres i, plena, en va tirant alguna; en aturar-se surten totes. Quiet, en tira una de tant en tant.
  fona(s, a, q, L, k, dt) {
    const h = s.hero;
    const one = (an) => shot(s, 'fona', a.x, a.y, an, 200, q.dmg[L] * k, { pierce: q.pierce[L], r: 4.4, push: 70 });
    a.stones = a.stones || 0;
    if (h.walk) {
      // Com més pedres hi caben, més de pressa les recull: s'omple en el mateix temps
      if (a.stones < q.n[L]) {
        if (ready(s, a, 'fona', (q.cd[L] * ARTEFACTES.fona.q.n[L]) / q.n[L], dt)) a.stones++;
      } else if (ready(s, a, 'fona', q.cd[L] * 2, dt)) {
        // Ja no n'hi caben més: les que recull, les tira corrent
        const e = closest(s, a.x, a.y, 120);
        if (!e) return hold(a, 'fona');
        one(Math.atan2(e.y - a.y, e.x - a.x));
      }
      return;
    }
    if (a.stones) {
      // Cada pedra va cap a un enemic diferent; si no n'hi ha prou, repeteixen
      const L = s.foes.filter((e) => !e.dead).map((e) => [hyp(e.x - a.x, e.y - a.y), e]).filter((o) => o[0] < 135).sort((p, o) => p[0] - o[0]).slice(0, a.stones);
      const an = s.rnd() * TAU;
      for (let i = 0; i < a.stones; i++) one(L.length ? Math.atan2(L[i % L.length][1].y - a.y, L[i % L.length][1].x - a.x) + (i < L.length ? 0 : (s.rnd() - 0.5) * 0.5) : an + (i * TAU) / a.stones);
      s.events.push({ t: 'fona', x: a.x, y: a.y, n: a.stones });
      a.stones = 0;
      a.cd.fona = q.cd[L] * 3;
    } else if (ready(s, a, 'fona', q.cd[L] * 3, dt)) {
      const e = closest(s, a.x, a.y, 120);
      if (!e) return hold(a, 'fona');
      one(Math.atan2(e.y - a.y, e.x - a.x));
    }
  },
  cometa(s, a, q, L, k, dt) {
    if (!ready(s, a, 'cometa', q.cd[L], dt)) return;
    for (let i = 0; i < q.n; i++) {
      const e = anyone(s);
      if (!e) return hold(a, 'cometa');
      comet(s, e, q.r[L], q.dmg[L] * k, 'cometa');
    }
  },
  ganivet(s, a, q, L, k, dt) {
    if (!ready(s, a, 'ganivet', q.cd[L], dt)) return;
    const to = [];
    for (let i = 0; i < q.n[L]; i++) {
      const e = closest(s, a.x, a.y, 105, to);
      if (!e) break;
      to.push(e.id);
      shot(s, 'ganivet', a.x, a.y, Math.atan2(e.y - a.y, e.x - a.x), 215, q.dmg[L] * k, { pierce: q.pierce[L], push: 30 });
    }
    if (!to.length) hold(a, 'ganivet');
  },
  fantasma(s, a, q, L, k, dt) {
    if (!ready(s, a, 'fantasma', q.cd[L], dt)) return;
    for (let i = 0; i < q.n; i++) s.ghosts.push({ x: a.x, y: a.y, vx: (i - (q.n - 1) / 2) * 46, vy: -20, life: 3.4, dmg: q.dmg[L] * k, last: [], by: 'fantasma', face: 1 });
  },
  rusc(s, a, q, L, k, dt) {
    abelles(s, a, q.n[L], q.cd, q.dmg[L] * k, 'rusc', dt);
  },
  oliba(s, a, q, L, k, dt) {
    olibes(s, a, q.n, q.cd[L], q.dmg[L] * k, q.r[L], 'oliba', dt);
  },
  // El fum creix caminant i, quiet, es va desfent: el contrari que els orbes. a.fum: com de gran és ara, de 0 a 1
  encenser(s, a, q, L, k, dt) {
    const h = s.hero;
    a.fum = clamp((a.fum || 0) + (h.walk ? dt / 2.4 : -dt / 6), 0, 1);
    a.cd.encenser = (a.cd.encenser ?? 0) - dt * s.st.cad;
    if (a.cd.encenser > 0) return;
    a.cd.encenser = 0.3;
    near(s, h.x, h.y, radiFum(s, a), (e) => hurt(s, e, q.dmg[L] * k * 0.3, { by: 'encenser', suau: true }));
  },
  carambell(s, a, q, L, k, dt) {
    if (!ready(s, a, 'carambell', q.cd[L], dt)) return;
    const to = [];
    for (let i = 0; i < q.n[L]; i++) {
      const e = closest(s, a.x, a.y, 108, to);
      if (!e) break;
      to.push(e.id);
      shot(s, 'glac', a.x, a.y, Math.atan2(e.y - a.y, e.x - a.x), 185, q.dmg[L] * k, { by: 'carambell', gel: q.gel[L], fred: q.fred[L], ample: q.r[L] });
    }
    if (!to.length) hold(a, 'carambell');
  },
  // El rellotge aturat: tots els del voltant es queden com estaven
  rellotge(s, a, q, L, k, dt) {
    if (!ready(s, a, 'rellotge', q.cd[L], dt)) return;
    const h = s.hero;
    const r = q.r[L] * s.st.area;
    let n = 0;
    near(s, h.x, h.y, r, (e) => {
      if (e.boss) return;
      const t = q.T[L] * (FOES[e.type].elit ? 0.5 : 1) * (1 + s.st.llarg);
      e.stun = Math.max(e.stun, t);
      e.atur = s.t + t;
      n++;
    });
    if (n < 3) return hold(a, 'rellotge'); // no es gasta per dos gats
    s.events.push({ t: 'atura', x: h.x, y: h.y, r });
  },
  // --- Fusions pròpies ---
  reina(s, a, q, L, k, dt) {
    abelles(s, a, q.n, q.cd, q.dmg, 'reina', dt);
  },
  cacera(s, a, q, L, k, dt) {
    olibes(s, a, q.n, q.cd, q.dmg, q.r, 'cacera', dt);
  },
  // Cinc encaputxats fan la volta a l'heroi, i on arriba el fum d'un dels cinc, crema (però no dues vegades alhora)
  processo(s, a, q, L, k, dt) {
    const h = s.hero;
    a.orb = (a.orb || 0) + dt * 0.8;
    a.monjos = [];
    a.cd.processo = (a.cd.processo ?? 0) - dt * s.st.cad;
    const crema = a.cd.processo <= 0;
    if (crema) a.cd.processo = 0.3;
    const r = q.r * s.st.area;
    for (let i = 0; i < q.n; i++) {
      const an = a.orb + (i * TAU) / q.n;
      const x = h.x + Math.cos(an) * q.lluny;
      const y = h.y + Math.sin(an) * q.lluny;
      a.monjos.push([x, y, Math.sin(an) > 0 ? -1 : 1]);
      if (!crema) continue;
      near(s, x, y, r, (e) => {
        if (e.fum > s.t) return;
        e.fum = s.t + 0.05;
        const dx = e.x - h.x;
        const dy = e.y - h.y;
        const d = hyp(dx, dy) || 1;
        hurt(s, e, q.dmg * 0.3, { by: 'processo', suau: true, kx: (dx / d) * 16, ky: (dy / d) * 16 });
      });
    }
  },
  hivern(s, a, q, L, k, dt) {
    const h = s.hero;
    const r = q.r * Math.sqrt(s.st.area);
    a.neu = r;
    a.cd.neu = (a.cd.neu ?? 0) - dt * s.st.cad;
    if (a.cd.neu <= 0) {
      a.cd.neu = 0.3;
      near(s, h.x, h.y, r, (e) => hurt(s, e, q.dmg * 0.3, { by: 'hivern', slow: 0.5, suau: true }));
    }
    if (!ready(s, a, 'hivern', q.cd, dt)) return;
    let n = 0;
    for (const e of s.foes) {
      if (e.dead || e.boss || !seen(s, e, 6)) continue;
      glaca(s, e, q.T);
      n++;
    }
    if (!n) return hold(a, 'hivern');
    s.events.push({ t: 'glacada', x: h.x, y: h.y, r });
  },
  constellacio(s, a, q, L, k, dt) {
    a.orb = (a.orb || 0) + dt * 1.9;
    const h = s.hero;
    const r = (h.walk ? q.r * 0.72 : q.r) * Math.sqrt(s.st.area);
    a.R = (a.R || r) + (r - (a.R || r)) * Math.min(1, dt * 5);
    a.net = [];
    for (let i = 0; i < q.n; i++) a.net.push([h.x + Math.cos(a.orb + (i * TAU) / q.n) * a.R, h.y + Math.sin(a.orb + (i * TAU) / q.n) * a.R]);
    a.cd.fil = (a.cd.fil ?? 0) - dt;
    const wire = a.cd.fil <= 0;
    if (wire) a.cd.fil = 0.3;
    near(s, h.x, h.y, a.R + 8, (e, dx, dy) => {
      for (let i = 0; i < q.n; i++) {
        const p = a.net[i];
        if (hyp(e.x - p[0], e.y - p[1]) < 5 + e.r && e.tick[TIC.orbe] < s.t) {
          e.tick[TIC.orbe] = s.t + 0.3;
          const d = hyp(dx, dy) || 1;
          hurt(s, e, q.dmg, { by: 'constellacio', kx: (dx / d) * 60, ky: (dy / d) * 60 });
        }
        if (wire && !e.dead && segD(e.x, e.y, p, a.net[(i + 1) % q.n]) < 3 + e.r) hurt(s, e, q.fil * 0.3, { by: 'constellacio', mena: RECEPTES.constellacio.segona, slow: 0.4 });
      }
    });
  },
  perpetu(s, a, q, L, k) {
    let n = 0;
    for (const t of s.tops) {
      if (t.by !== 'perpetu') continue;
      t.dmg = q.dmg; // són sempre les mateixes: quan la fusió puja, pugen amb ella
      n++;
    }
    for (; n < q.n; n++) s.tops.push({ x: a.x, y: a.y, left: 1e9, dmg: q.dmg, to: 0, last: [], life: 1e9, by: 'perpetu' });
  },
  volca(s, a, q, L, k, dt) {
    if (!s.whip && ready(s, a, 'volca', q.cd, dt)) lava(s, { ...q, n: s.hero.walk ? 4 : 6 }, 1);
  },
  puny(s, a, q, L, k, dt) {
    if (!ready(s, a, 'puny', q.cd, dt)) return;
    const best = colla(s, q.r, 115, 7);
    if (!best) return hold(a, 'puny');
    s.shots.push({ k: 'puny', x: best.x, y: best.y, tx: best.x, ty: best.y, t: 0, T: 0.34, r: q.r, dmg: q.dmg, by: 'puny', drop: true, push: 170 });
  },
  cuirassa(s, a, q, L, k, dt) {
    if (!a.shield && (a.cd.shield -= dt) <= 0) {
      a.shield = true;
      s.events.push({ t: 'escut', x: a.x, y: a.y });
    }
    guard(s, a, 13);
  },
  batec(s, a, q, L, k, dt) {
    if (!ready(s, a, 'batec', q.cd, dt)) return;
    a.beats = (a.beats || 0) + 1;
    blast(s, s.hero.x, s.hero.y, q.r, q.dmg, { by: 'batec', push: 40 });
    if (a.beats % q.cura === 0) heal(s, 1);
  },
  fil(s, a, q, L, k, dt) {
    if (!ready(s, a, 'fil', q.cd, dt)) return;
    const h = s.hero;
    const e = closest(s, h.x, h.y, 110);
    if (!e) return hold(a, 'fil');
    const an = Math.atan2(e.y - h.y, e.x - h.x);
    const c = Math.cos(an);
    const g = Math.sin(an);
    const w = q.ample * s.st.area;
    for (const f of s.foes) {
      if (f.dead || !seen(s, f, 20)) continue;
      if (Math.abs((f.x - h.x) * g - (f.y - h.y) * c) < w + f.r) hurt(s, f, q.dmg, { by: 'fil', kx: 0, ky: 0 });
    }
    s.events.push({ t: 'fil', x: h.x, y: h.y, an, w });
  },
  tresor() {}, // es dispara en recollir cuques de llum (vegeu gems)
  vendaval(s, a, q) {
    for (const w of s.winds) {
      w.r = q.r;
      w.dps = q.dmg;
    }
    while (s.winds.length < q.n) s.winds.push({ x: a.x, y: a.y, an: s.rnd() * TAU, r: q.r, dps: q.dmg, tick: 0, mira: 0, cap: false, tx: 0, ty: 0, by: 'vendaval' });
  },
  pluja(s, a, q, L, k, dt) {
    if (!ready(s, a, 'pluja', q.cd, dt)) return;
    const e = anyone(s, 140);
    if (!e) return hold(a, 'pluja');
    comet(s, e, q.r, q.dmg, 'pluja');
  },
  carnisser(s, a, q, L, k, dt) {
    if (!ready(s, a, 'carnisser', q.cd, dt)) return;
    const b = s.rnd() * TAU;
    for (let i = 0; i < q.n; i++) shot(s, 'carnisser', a.x, a.y, b + (i * TAU) / q.n, 190, q.dmg, { pierce: 99, life: 1.5, back: true, r: 5.5, finish: q.remata, push: 20 });
  },
  ombra(s, a, q, L, k, dt) {
    const o = a.shade || (a.shade = { x: a.x, y: a.y, fx: a.x, fy: a.y, t: 0, face: 1 });
    o.t = Math.max(0, o.t - dt);
    if (!ready(s, a, 'ombra', q.cd, dt)) return;
    const e = closest(s, o.x, o.y, 90, a.shadeLast ? [a.shadeLast] : null) || closest(s, s.hero.x, s.hero.y, 120);
    if (!e) {
      o.fx = o.x;
      o.fy = o.y;
      o.x = s.hero.x;
      o.y = s.hero.y;
      return hold(a, 'ombra');
    }
    Object.assign(o, { fx: o.x, fy: o.y, x: e.x, y: e.y, t: 0.16, face: e.x < o.x ? -1 : 1 });
    a.shadeLast = e.id;
    s.events.push({ t: 'ombra', x0: o.fx, y0: o.fy, x1: o.x, y1: o.y });
    // Talla tot el que hi ha pel camí
    for (const f of s.foes) if (!f.dead && segD(f.x, f.y, [o.fx, o.fy], [o.x, o.y]) < 9 + f.r) hurt(s, f, q.dmg, { by: 'ombra' });
  },
};

// Fins on arriba ara mateix el fum de l'encenser
export const radiFum = (s, a) => (14 + (s.q.encenser.r[a.lvl - 1] - 14) * (a.fum || 0)) * s.st.area;

const abella = (x, y, i) => ({ x, y, to: 0, t: 0, ph: i * 2.4, d: 1 });
// Les abelles: cadascuna tria un enemic de prop, s'hi enganxa i el pica fins que cau. Al mateix n'hi van tres com a molt; als
// forts i al cap final, la meitat de l'eixam. Si no hi ha ningú per picar, volten el rusc.
function abelles(s, a, n, cd, dmg, by, dt) {
  const B = a.bees || (a.bees = []);
  const h = s.hero;
  while (B.length < n) B.push(abella(a.x, a.y, B.length));
  const quantes = new Map();
  for (const b of B) if (b.to) quantes.set(b.to, (quantes.get(b.to) || 0) + 1);
  const viu = new Map();
  if (quantes.size) for (const e of s.foes) if (!e.dead && quantes.has(e.id)) viu.set(e.id, e);
  for (const b of B) {
    b.ph += dt * 9;
    b.t -= dt * s.st.cad;
    let e = b.to ? viu.get(b.to) : null;
    if (e && (e.dead || hyp(e.x - h.x, e.y - h.y) > 165)) e = null;
    if (!e) {
      b.to = 0;
      if (b.t <= 0) {
        const plens = [];
        for (const [id, m] of quantes) {
          const f = viu.get(id);
          if (f && m >= (f.boss || FOES[f.type].elit ? Math.max(3, Math.ceil(B.length / 2)) : 3)) plens.push(id);
        }
        e = closest(s, b.x, b.y, 105, plens);
        if (e && hyp(e.x - h.x, e.y - h.y) < 125) {
          b.to = e.id;
          viu.set(e.id, e);
          quantes.set(e.id, (quantes.get(e.id) || 0) + 1);
        } else {
          e = null;
          b.t = 0.15; // no ho torna a mirar a cada pas
        }
      }
    }
    // Cap a on va: a l'enemic (al seu voltant, cadascuna al seu lloc) o a casa
    const r = e ? e.r * 0.75 : 9;
    const tx = (e ? e.x : a.x) + Math.cos(b.ph * (e ? 0.35 : 0.5)) * r;
    const ty = (e ? e.y : a.y) + Math.sin(b.ph * (e ? 0.35 : 0.5)) * r * 0.7;
    const dx = tx - b.x;
    const dy = ty - b.y;
    const d = hyp(dx, dy);
    const v = Math.min(d, (e ? 165 : 120) * dt);
    if (d > 0.01) {
      b.x += (dx / d) * v;
      b.y += (dy / d) * v;
    }
    if (Math.abs(dx) > 1.5) b.d = dx < 0 ? -1 : 1;
    if (e && b.t <= 0 && hyp(e.x - b.x, e.y - b.y) < e.r + 4) {
      b.t = cd;
      hurt(s, e, dmg, { by });
    }
  }
}

const CAU = 0.34; // el que dura la caiguda de l'òliba
// Les òlibes: volen al voltant de l'heroi i, quan els toca, cauen sobre el més fort que es veu, cadascuna sobre un de diferent
function olibes(s, a, n, cd, dmg, r, by, dt) {
  const O = a.owls || (a.owls = []);
  const h = s.hero;
  while (O.length < n) O.push({ x: h.x, y: h.y, z: 60, t: 0, cd: cd * (0.35 + O.length / n), to: 0, d: 1 });
  O.forEach((o, i) => {
    o.cd -= dt * s.st.cad;
    if (o.to) {
      const e = s.foes.find((f) => f.id === o.to && !f.dead);
      if (e) [o.tx, o.ty] = [e.x, e.y];
      o.t += dt;
      const k = Math.min(1, o.t / CAU);
      const f = k * k;
      o.x = o.x0 + (o.tx - o.x0) * f;
      o.y = o.y0 + (o.ty - o.y0) * f;
      o.z = o.z0 * (1 - f);
      if (k < 1) return;
      Object.assign(o, { to: 0, cd });
      blast(s, o.tx, o.ty, r, dmg, { by, push: 90 });
      return;
    }
    // Va d'una espatlla a l'altra de l'heroi, sempre pel seu darrere: per davant li taparia la cara
    const an = s.t * 0.9 + (i * TAU) / n;
    const x = h.x + Math.cos(an) * 34;
    const y = h.y - 6 + Math.sin(an) * 5;
    const f = Math.min(1, 4.5 * dt);
    if (Math.abs(x - o.x) > 1.5) o.d = x < o.x ? -1 : 1;
    o.x += (x - o.x) * f;
    o.y += (y - o.y) * f;
    o.z += (25 - o.z) * f;
    if (o.cd > 0) return;
    let best = null;
    for (const e of s.foes) {
      // La garsa, volant, no es deixa tocar; i el que ja té una altra òliba a sobre, tampoc cal
      if (e.dead || e.neix > 0 || !seen(s, e, -4) || (FOES[e.type].espanta && e.st !== 'posa')) continue;
      if (!e.boss && O.some((p) => p.to === e.id)) continue;
      if (!best || e.hp > best.hp) best = e;
    }
    if (!best) return void (o.cd = 0.1);
    Object.assign(o, { to: best.id, t: 0, x0: o.x, y0: o.y, z0: o.z, tx: best.x, ty: best.y, d: best.x < o.x ? -1 : 1 });
    s.events.push({ t: 'oliba', x: o.x, y: o.y });
  });
}

// L'escut para els trets que el toquen
function guard(s, a, r) {
  for (const b of s.bolts) {
    if (!b.gone && hyp(b.x - a.x, b.y - a.y) < r) {
      b.gone = true;
      s.events.push({ t: 'para', x: b.x, y: b.y, small: true });
    }
  }
}
const comet = (s, e, r, dmg, by) => s.shots.push({ k: 'cometa', x: e.x, y: e.y, tx: e.x + e.vx * 0.3, ty: e.y + e.vy * 0.3, t: 0, T: 0.42, r, dmg, by, drop: true, push: 80 });

export function segD(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const q = dx * dx + dy * dy || 1;
  const k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / q, 0, 1);
  return hyp(x - a[0] - dx * k, y - a[1] - dy * k);
}

function acts(s, dt) {
  for (const a of s.slots) {
    // D'un de fos, n'ataca la forma; l'altre hi posa l'efecte
    const id = a.ids[0];
    const dos = a.ids.length > 1;
    if (ACTS[id]) ACTS[id](s, a, s.q[id], a.lvl - 1, more(a) * malArt(s, a), dt * cadArt(s, a) * (dos ? FU.pressa(s, a) : 1));
    if (dos) FU.acompanya(s, a, dt);
  }
}

// El que ja volta pel camp: trets, barrils, bassals, esperits, baldufes i remolins
function flying(s, dt) {
  const h = s.hero;
  if (s.eines.length) {
    const ja = s.eines.filter((o) => (o.t -= dt) <= 0);
    if (ja.length) {
      s.eines = s.eines.filter((o) => o.t > 0);
      for (const o of ja) ARRIBA[o.k](s, o);
    }
  }
  for (const p of s.shots) {
    if (p.arc || p.drop) {
      p.t += dt;
      const k = Math.min(1, p.t / p.T);
      if (p.arc) {
        p.x = p.x0 + (p.tx - p.x0) * k;
        p.y = p.y0 + (p.ty - p.y0) * k;
      }
      if (k >= 1) {
        p.gone = true;
        blast(s, p.tx, p.ty, p.r, p.dmg, { by: p.by, k: p.k, push: p.push ?? 60, slow: p.slow, re: p.re });
        if (p.k === 'lava') s.pools.push({ k: 'foc', x: p.tx, y: p.ty, r: p.r * 0.62, dps: p.dmg * 0.22, life: 1.8, max: 1.8, tick: 0, by: p.by, slow: 0 });
      }
      continue;
    }
    p.life -= dt;
    if (p.life <= 0) {
      p.gone = true;
      if (p.fi) RE.acaba(s, p);
      continue;
    }
    if (p.back && p.life < (p.gira ?? 0.95)) {
      // Torna cap a l'heroi, i torna a picar
      if (!p.turned) {
        p.turned = true;
        p.hit.length = 0;
      }
      const d = hyp(h.x - p.x, h.y - p.y) || 1;
      p.vx += ((h.x - p.x) / d) * 900 * dt;
      p.vy += ((h.y - p.y) / d) * 900 * dt;
      const v = hyp(p.vx, p.vy);
      const max = p.vmax ?? 230;
      if (v > max) {
        p.vx *= max / v;
        p.vy *= max / v;
      }
      if (d < 9) p.gone = true;
      // La carta del Carter s'endú les cuques de llum que troba
      if (p.k === 'carta') for (const g of s.gems) if (!g.on && Math.abs(g.x - p.x) < 15 && Math.abs(g.y - p.y) < 15) [g.on, g.sp] = [true, 40];
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    near(s, p.x, p.y, p.r, (e) => {
      if (p.gone || p.hit.includes(e.id)) return;
      if (p.fred) {
        // La punta de glaç no travessa ningú: esclata, i tots els del voltant agafen fred
        p.gone = true;
        blast(s, p.x, p.y, p.ample, p.dmg, { by: p.by, k: 'gel', push: 14, slow: p.fred, gel: p.gel });
        return;
      }
      p.hit.push(e.id);
      const v = hyp(p.vx, p.vy) || 1;
      const push = p.push ?? 30;
      hurt(s, e, p.dmg * (p.forts && gros(e) ? p.forts : 1), { by: p.by, re: p.re, kx: (p.vx / v) * push, ky: (p.vy / v) * push, finish: p.finish });
      if (p.marca) RE.posa(s, e, p.marca);
      if (p.pierce-- <= 0) p.gone = true;
    });
  }
  for (const b of s.bombs) {
    b.arm -= dt;
    b.life -= dt;
    let boom = b.life <= 0;
    if (!boom && b.arm <= 0) near(s, b.x, b.y, 6, () => (boom = true));
    if (boom) {
      b.gone = true;
      blast(s, b.x, b.y, b.r, b.dmg, { by: 'polvora', push: 110 });
    }
  }
  const dl = dt / (1 + s.st.llarg); // el que dura una estona, amb la Metxa llarga, s'acaba més a poc a poc
  for (const p of s.pools) {
    p.life -= dl;
    p.tick -= dt;
    if (p.life <= 0) p.gone = true;
    else if (p.tick <= 0) {
      p.tick = 0.3;
      near(s, p.x, p.y, p.r, (e) => {
        const fum = p.k === 'fum';
        if (FOES[e.type].fly && !fum) return;
        hurt(s, e, p.dps * 0.3, { by: p.by, re: p.re, mena: p.mena, tro: p.tro, suau: fum || p.k === 'bolet', slow: p.slow ? 0.45 : 0 });
        if (p.marca) RE.posa(s, e, p.marca);
      });
    }
  }
  const presos = []; // cada esperit va a buscar un enemic diferent: si anessin tots al mateix, es farien nosa
  for (const g of s.ghosts) {
    g.life -= dl;
    if (g.life <= 0) g.gone = true;
    const e = closest(s, g.x, g.y, 130, g.last.concat(presos)) || closest(s, g.x, g.y, 130, g.last);
    if (e) presos.push(e.id);
    const tx = e ? e.x : h.x;
    const ty = e ? e.y : h.y;
    const d = hyp(tx - g.x, ty - g.y) || 1;
    const v = g.v || 105;
    g.vx += (((tx - g.x) / d) * v - g.vx) * Math.min(1, 6 * dt);
    g.vy += (((ty - g.y) / d) * v - g.vy) * Math.min(1, 6 * dt);
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    if (Math.abs(g.vx) > 6) g.face = g.vx < 0 ? -1 : 1;
    const torn = g.re ? TIC.follet : TIC.esperit; // no es fan nosa
    near(s, g.x, g.y, 6, (f) => {
      if (f.tick[torn] > s.t) return;
      f.tick[torn] = s.t + 0.4;
      g.last.push(f.id);
      if (g.last.length > 3) g.last.shift();
      hurt(s, f, g.dmg, { by: g.by, re: g.re, mena: g.mena, tro: g.tro, slow: g.re ? 0 : 0.4 });
    });
  }
  for (const t of s.tops) {
    t.life -= dl;
    let e = t.to && s.foes.find((f) => f.id === t.to && !f.dead);
    if (!e) {
      e = closest(s, t.x, t.y, 110, t.last);
      t.to = e ? e.id : 0;
    }
    const far = hyp(h.x - t.x, h.y - t.y) > 150;
    const tx = e && !far ? e.x : h.x;
    const ty = e && !far ? e.y : h.y;
    const d = hyp(tx - t.x, ty - t.y) || 1;
    if (e || d > 26) {
      t.x += ((tx - t.x) / d) * Math.min(d, 165 * dt);
      t.y += ((ty - t.y) / d) * Math.min(d, 165 * dt);
    }
    if (e && !far && d < 5 + e.r) {
      hurt(s, e, t.dmg, { by: t.by, kx: ((tx - t.x) / d) * 60, ky: ((ty - t.y) / d) * 60 });
      t.last.push(e.id);
      if (t.last.length > 3) t.last.shift();
      t.to = 0;
      t.left--;
    }
    if (t.left <= 0 || t.life <= 0) t.gone = true;
  }
  for (const w of s.winds) {
    // Van cap a on hi ha més gent, i fan la volta a l'heroi: si li passessin per sobre, li durien els enemics a la cara
    const d = hyp(h.x - w.x, h.y - w.y);
    if ((w.mira -= dt) <= 0) {
      const e = colla(s, w.r * 1.5, 120, 4);
      w.mira = 0.4 + s.rnd() * 0.3;
      w.cap = !!e;
      if (e) (w.tx = e.x), (w.ty = e.y);
    }
    const lluny = d > 130;
    const prop = d < w.r * s.st.area + 26;
    const to = lluny ? Math.atan2(h.y - w.y, h.x - w.x) : prop ? Math.atan2(w.y - h.y, w.x - h.x) : w.cap ? Math.atan2(w.ty - w.y, w.tx - w.x) : w.an + (s.rnd() - 0.5);
    w.an += Math.atan2(Math.sin(to - w.an), Math.cos(to - w.an)) * Math.min(1, (prop ? 9 : 4) * dt);
    const v = lluny || prop ? 92 : 64;
    w.x += Math.cos(w.an) * v * dt;
    w.y += Math.sin(w.an) * v * dt;
    w.tick -= dt;
    const bite = w.tick <= 0;
    if (bite) w.tick = 0.3;
    near(s, w.x, w.y, w.r * s.st.area, (e, dx, dy) => {
      const q = hyp(dx, dy) || 1;
      if (!e.boss) {
        const pull = 150 / Math.sqrt(e.mass);
        e.kx += (-dx / q - (dy / q) * 0.9) * pull * dt * 6;
        e.ky += (-dy / q + (dx / q) * 0.9) * pull * dt * 6;
      }
      if (bite) hurt(s, e, w.dps * 0.3, { by: w.by, stun: 0.34 }); // i mentre els té agafats, no piquen
    });
  }
  GI.pas(s, dt);
  for (const k of ['shots', 'bombs', 'pools', 'ghosts', 'tops']) if (s[k].some((o) => o.gone)) s[k] = s[k].filter((o) => !o.gone);
}

// ---------- Enemics ----------

// Els segons que falten perquè vingui el cap final
export const queda = (s) => Math.max(0, dura(s) - s.tm);
// Els últims minuts abans del cap final, amb l'eixam ja despert
const desperta = (s) => (s.un ? UN : VIATGE).desperta;
export const despert = (s) => !s.far && !s.solt && !s.portal && queda(s) <= desperta(s);
// A quina etapa del mapa s'és (les `etapes` de NITS): una per cada sisena part del rellotge i, quan s'ha acabat, l'última. Com més dur, més de pressa passen
export const etapa = (s) => (corre(s) >= 1 ? 6 : Math.min(5, Math.floor((corre(s) / G(s).aviat) * 6)));
// Quanta gent hi ha ara mateix: cada mapa comença més fluix que no ha acabat l'anterior i, passat el rellotge, no para de créixer
// A quina colla d'enemics toca (les `etapes` de NITS). Al viatge, la mateixa que l'etapa; en un sol mapa, que és més llarg, les primeres passen més de pressa
const colles = (s) => (s.un && corre(s) < 1 ? UN.onades.filter((k) => corre(s) >= k * G(s).aviat).length : etapa(s));
// El que dona cada enemic petit, en llum i en or (vegeu corba.llum, a UN i a VIATGE)
const minsa = (s) => (s.sorra || s.sala || s.far ? 1 : corba((s.un ? UN : VIATGE).corba.llum, corre(s)));
// Els que surten de terra quan la terra s'obre, o quan un minicap crida els seus: els més corrents del lloc
const deTerra = (s) => NITS[s.sorra ? familia(s) : s.nit].primers;
// Si fa estona que no es mou del mateix tros: de 0 a 1, com l'ha ensumat l'eixam (vegeu ENSUMA). Amb un cap final, o quan el camp es buida, no
export function ensumat(s) {
  const L = s.clock.lloc;
  if (!L || s.sala || s.far || s.boss || s.phase !== 'joc' || retirats(s)) return 0;
  return clamp((s.t - L[2] - ENSUMA.des) / ENSUMA.ple, 0, 1);
}
export const pressure = (s) => (s.sala ? corba(SALA.gent, corre(s)) : s.sorra ? gent(s) : s.un ? UN.gent * corba(UN.corba.gent, corre(s)) + UN.segon.gent * s.mes : VIATGE.gent.mapa[s.mapa] + VIATGE.gent.rellotge[s.mapa] * corba(VIATGE.corba.gent, corre(s)) + VIATGE.gent.segon * s.mes);
// I per quant es multiplica la vida dels que surten: això sí que puja sempre, d'un mapa a l'altre
export const hpAt = (p) => RITME.vida.reduce((a, k, i) => a + k * p ** i, 0);
const perOrdre = (s) => ordreDe(s)[0];
export const duresa = (s) => (s.sorra ? hpAt(vida(s)) * creixArena(s) : hpAt(s.sala ? corba(SALA.vida, corre(s)) : s.un ? UN.vida * UN.dur[s.nit] * corba(UN.corba.vida, corre(s)) + UN.segon.vida * s.mes : VIATGE.vida.mapa[s.mapa] + VIATGE.vida.rellotge[s.mapa] * corba(VIATGE.corba.vida, corre(s)) + VIATGE.vida.segon * s.mes) * NITS[s.nit].dur * vidaGrau(s.grau, etapa(s), s.un ? null : s.mapa, s.fons) * vidaIdols(s) * perOrdre(s));
// La dels enemics forts. Al viatge, els de cada mapa surten a la seva hora; en un sol mapa han de valer igual a tots, i tant al principi com al final
export function duresaFort(s, type) {
  const d = duresa(s);
  const { mini, tranquil } = FOES[type];
  if (!s.un) return tranquil ? (d * VIATGE.fort.calma * FOES[NITS[s.nit].elits[0]].hp) / FOES[type].hp : d * VIATGE.fort[mini ? 'mini' : 'elit'];
  const F = (s.sorra ? SORRA : UN).fort;
  const [a, b] = mini ? F.mini : tranquil ? F.calma : F.elit;
  const [de, fins] = UN.fort.entre;
  return (d * a * (b / a) ** clamp((corre(s) - de) / (fins - de), 0, 1) * (mini && s.un ? UN.fort.minigraus[s.grau] * (UN.fort.minimapa[s.nit] || 1) : 1)) / FOES[type].hp;
}
// Per quant es multipliquen els punts: quedar-se amb el portal obert val cada cop més
export const mult = (s) => (s.portal ? 1 + 0.5 * Math.floor(s.portal.t / VIATGE.punts.cada) : 1);
// Però també mossega cada cop més: els mig cors que hi suma cada cop
export function mossega(s) {
  const [des, cada] = VIATGE.portal.mossega;
  return s.portal ? Math.max(0, 1 + Math.floor((s.portal.t - des) / cada)) : 0;
}
// El que fa la partida més dura que la normal: el grau i, si és a l'Abisme, el nivell
const G = durDe;

// Tots els enemics tenen els mateixos camps i en el mateix ordre, encara que la majoria no els facin servir mai. Així, per dins,
// són tots de la mateixa mena d'objecte, i el motor de JavaScript en recorre un centenar molt més de pressa.
// Si un enemic nou necessita un camp que no hi és, va aquí (ho comprova una prova).
const enemic = (o) => ({
  id: o.id, type: o.type, x: o.x, y: o.y, vx: o.vx, vy: o.vy, kx: o.kx, ky: o.ky, r: o.r, mass: o.mass, hp: o.hp,
  maxHp: o.maxHp, hpk: o.hpk, xp: o.xp, fast: o.fast, face: o.face, st: o.st, wait: o.wait, cd: o.cd, stun: o.stun,
  slow: o.slow, flash: o.flash, cover: o.cover, hit: o.hit, ph: o.ph, tick: o.tick, boss: o.boss, dead: o.dead, cx: o.cx,
  cy: o.cy, born: o.born,
  // els que només fan servir alguns, i a estones
  dir: o.dir, shell: o.shell, cloud: o.cloud, an: o.an, lit: o.lit, did: o.did, pres: o.pres, neix: o.neix,
  volta: o.volta, costat: o.costat, crema: o.crema, cremaT: o.cremaT, bonk: o.bonk, bot: o.bot, feed: o.feed, two: o.two,
  left: o.left, n: o.n, mark: o.mark, dig: o.dig, x0: o.x0, y0: o.y0, y1: o.y1, air: o.air, gap: o.gap, shut: o.shut,
  tir: o.tir, gir: o.gir, sentit: o.sentit, daze: o.daze, fuet: o.fuet, segona: o.segona, roent: o.roent, pas: o.pas,
  fred: o.fred, next: o.next, tx: o.tx, ty: o.ty, net: o.net, fuse: o.fuse, gel: o.gel, atur: o.atur, fum: o.fum,
  vax: o.vax ?? 0, vay: o.vay ?? 0, vaq: o.vaq ?? 1, aire: o.aire ?? 1, menjats: o.menjats, tanda: o.tanda, serie: o.serie, cap: o.cap, clar: o.clar, fase: o.fase, qui: o.qui, mantell: o.mantell, mena: o.mena, menaT: o.menaT, reT: o.reT, mal: o.mal, // la marca, fins quan dura, fins quan no reacciona i fins quan és maleït
  daurat: o.daurat, // fins quan és d'or, amb la ulti de les mans d'or
  clavat: o.clavat, gela: o.gela, gelaT: o.gelaT, gebre: o.gebre, // fins quan està clavat a les puntes del Rei d'ossos; i el fred que li fa l'Hivernera, quan ha sigut l'últim, i si ja és dins del gel
  rabia: o.rabia, llocs: o.llocs, // fins quan va esverat (a la Vila Buida), i on hi ha els altres espantaocells mentre l'Espantall s'hi amaga, o els miralls de la Mirallera
  bat: o.bat, gira: o.gira, // el batall de la Campana, i el camí de la Baldufa de l'Espantall (vegeu eixam-caps.js)
  rang: o.rang, cadena: o.cadena, toc: o.toc, // un minicap: quants n'han vingut abans, els atacs que encara encadenarà i des de quan se li pega
  sota: o.sota, copies: o.copies, rastre: o.rastre, // a la Geoda: si no hi és (el Talp sota terra, la Mirallera a dins d'un mirall), els reflexos que ha tret i el camí que ha fet l'heroi
  grip: o.grip, pesta: o.pesta, pestaT: o.pestaT, // fins quan és un gripau de la Bruixa (o l'ha tocat la poció, si és dels forts); fins quan té la pesta del Metge, i quan li torna a fer mal
  calm: o.calm, // un dels tranquils, mentre no se li ha fet res
  ver: o.ver, verT: o.verT, osca: o.osca, emb: o.emb, // d'un artefacte fos: fins quan va enverinat i quan li torna a fer mal, quantes osques porta i si ja ha rebut el primer cop
});

function spawn(s, type, x, y, o = {}) {
  if (s.foes.length >= R.max && !o.force) return null;
  const d = FOES[type];
  const p = pressure(s);
  const g = G(s);
  const hpk = o.hpk ?? duresa(s);
  const hp = d.hp * hpk;
  const e = enemic({
    id: s.ids++, type, x, y, vx: 0, vy: 0, kx: 0, ky: 0, r: d.r, mass: d.mass * (s.sorra ? s.sorra.ferm : 1), hp, maxHp: hp, hpk, xp: d.xp,
    fast: (RITME.pas[2] + s.rnd() * 0.16 + Math.min(RITME.pas[1], RITME.pas[0] * p)) * g.pas * (s.sorra ? s.sorra.pas : 1), face: x > s.hero.x ? -1 : 1, st: null, wait: 0, cd: (d.cd || 0) * (0.3 + 0.5 * s.rnd()),
    stun: 0, slow: 0, flash: 0, cover: 0, hit: false, ph: s.rnd() * TAU, tick: TICS.slice(), boss: !!d.cap, dead: false, cx: 0, cy: 0, born: s.t,
  });
  if (o.kick) {
    const an = s.rnd() * TAU;
    e.kx = Math.cos(an) * o.kick;
    e.ky = Math.sin(an) * o.kick;
  }
  if (o.dir != null) e.dir = o.dir;
  // La seva manera d'anar-hi (vegeu COLLA): cap on es desvia, a quina distància es queda i quant lloc vol. Surt del número que té, ben repartit, i no gasta atzar
  const [a, b, q] = [(e.id * 0.6180339887) % 1, (e.id * 0.7548776662) % 1, (e.id * 0.5698402911) % 1];
  const lliure = d.mini || d.cap || d.tranquil ? 0 : d.elit ? 0.4 : 1;
  if (lliure === 1 && !s.sorra) e.hp = e.maxHp *= COLLA.tendre;
  e.vax = Math.cos(a * TAU) * Math.sqrt(b) * COLLA.front * lliure;
  e.vay = Math.sin(a * TAU) * Math.sqrt(b) * COLLA.front * lliure;
  e.vaq = COLLA.lluny[0] + COLLA.lluny[1] * q;
  e.aire = COLLA.aire[0] + COLLA.aire[1] * ((q + a) % 1);
  if (d.closca || d.salt) e.shell = true;
  if (d.nuvol) e.cloud = d.nuvol[0];
  s.foes.push(e);
  return e;
}

// Un punt just fora de la pantalla. Si l'heroi camina, la meitat surten per davant. cap: cap a on, si ja se sap
function edge(s, m = 16, cap = null) {
  return s.sorra ? SO.vora(s, () => fora(s, m, s.rnd() < 0.7 ? cap : null)) : fora(s, m, cap);
}
function fora(s, m, cap = null) {
  const h = s.hero;
  const [x, y] = [h.x + s.mira[0], h.y + s.mira[1]];
  const [w, t] = [s.view[0] + m, s.view[1] + m];
  if (cap != null) {
    // On la vora de la pantalla talla aquesta direcció
    const [a, b] = [Math.cos(cap), Math.sin(cap)];
    const q = Math.min(w / Math.max(1e-6, Math.abs(a)), t / Math.max(1e-6, Math.abs(b)));
    return [x + a * q, y + b * q];
  }
  let an = s.rnd() * TAU;
  if (h.walk && s.rnd() < 0.5) an = h.dir + (s.rnd() - 0.5) * 1.7;
  // Els costats són més a prop que dalt i baix (la pantalla és alta): s'hi reparteixen igual
  const c = Math.cos(an);
  const g = Math.sin(an);
  if (s.rnd() < 0.55) return [x + Math.sign(c || 1) * w, y + g * t * 0.8];
  return [x + c * w, y + Math.sign(g || 1) * t];
}
// Cap on es mira: el centre de la pantalla, comptat des de l'heroi. Amb un cap final al camp s'hi decanta, perquè hi càpiguen tots dos
function encara(s, dt) {
  const B = s.far ? null : s.boss;
  const k = Math.min(1, dt * 1.7);
  s.mira[0] += ((B ? clamp((B.x - s.hero.x) * 0.3, -R.mira[0], R.mira[0]) : 0) - s.mira[0]) * k;
  s.mira[1] += ((B ? clamp((B.y - 26 - s.hero.y) * 0.42, -R.mira[1], R.mira[1]) : 0) - s.mira[1]) * k;
}

function draft(s, mix) {
  let k = s.rnd() * Object.values(mix).reduce((a, b) => a + b, 0);
  let id = Object.keys(mix)[0];
  for (const q in mix) {
    if ((k -= mix[q]) <= 0) {
      id = q;
      break;
    }
  }
  // D'alguns n'hi ha prou amb uns quants alhora: si ja hi són, en surt un dels de sempre
  const max = FOES[id].max;
  if (max && s.foes.reduce((n, e) => n + (e.type === id && !e.dead ? 1 : 0), 0) >= max) return Object.keys(mix)[0];
  return id;
}

function director(s, dt) {
  if (s.phase !== 'joc' || s.far || aturat(s)) return;
  const p = pressure(s);
  const c = s.clock;
  const N = NITS[s.nit];
  const stage = s.sorra ? { mix: mescla(s), esbart: s.tm > 60 ? 1 + 0.08 * (s.tm / 60) : 0 } : N.etapes[colles(s)];
  const g = G(s);
  const busy = (s.boss ? VIATGE.amb : 1) * (passant(s, 'lluna') ? 1.5 : 1);
  let cap = Math.min(R.max - 30, (RITME.alhora[0] + RITME.alhora[1] * p) * busy);
  let surten = (RITME.surt[0] + RITME.surt[1] * p) * busy;
  const quiet = ensumat(s);
  cap = Math.min(R.max - 30, cap + ENSUMA.alhora * quiet);
  surten *= 1 + ENSUMA.surt * quiet;
  if (s.boss) {
    // Primer, una estona gairebé a soles amb ell; després, l'eixam torna a poc a poc
    const q = VIATGE.cap;
    const abans = c.cap;
    if (s.boss.st !== 'entra') c.cap += dt;
    const k = tornada(s);
    cap = q.pocs + Math.max(0, cap - q.pocs) * k;
    surten = 0.7 + Math.max(0, surten - 0.7) * k;
    if (abans < q.sols && c.cap >= q.sols) {
      forts(s, N.elits[0], g.escorta, { escorta: true });
      s.events.push({ t: 'tornen' });
    }
  } else if (retirats(s)) surten = 0;
  // Venen un a un, però en onades: ara molts de cop, ara un respir
  let ona = 1;
  for (const [k, [quant, pressa]] of COLLA.ona.entries()) ona += quant * Math.sin(s.t * pressa + k * 2 + (s.seed % 7));
  c.spawn += dt * surten * ona;
  while (c.spawn >= 1) {
    c.spawn--;
    if (s.foes.length < cap) unMes(s, stage.mix, quiet);
  }
  c.terra = Math.max(0, c.terra - dt);
  if (quiet < 1) c.tongada = 0;
  else if (!c.terra) {
    const [cada, n, mes, max, prop, varia, vida, dur] = ENSUMA.terra;
    const [q, a0] = [Math.min(max, n + mes * c.tongada), s.rnd() * TAU];
    c.terra = cada;
    for (let i = 0; i < q; i++) {
      const an = a0 + ((i + 0.6 * s.rnd()) / q) * TAU;
      const D = prop + varia * s.rnd();
      brota(s, deTerra(s), s.hero.x + Math.cos(an) * D, s.hero.y + Math.sin(an) * D, vida + dur * c.tongada);
    }
    c.tongada++;
    s.events.push({ t: 'obre_terra', x: s.hero.x, y: s.hero.y });
  }
  // Un esbart de ratpenats creua la pantalla; al Pantà, arriba un núvol de mosquits
  if (stage.esbart && !s.boss && !retirats(s) && (c.flock -= dt * stage.esbart) <= 0) {
    c.flock = 21 + s.rnd() * 8;
    flock(s, 6 + Math.floor(p * 1.1), quiet);
  }
  if (s.portal && (c.elite -= dt) <= 0) {
    c.elite = Math.max(VIATGE.forts.min, VIATGE.forts.cada - s.mes * 0.4); // amb el portal obert, cada cop més seguits
    arriben(s, [1, 0]);
  }
  if (c.boss > 0) {
    // El cap no surt fins que no queda ningú a la vista. Si algú s'hi entreté, no se l'espera gaire
    if (c.boss <= 0.7 && c.espera < VIATGE.cap.espera && s.foes.some((e) => !e.dead && !FOES[e.type].manso && seen(s, e, 6))) c.espera += dt;
    else if ((c.boss -= dt) <= 0) entraCap(s);
  }
}
// En surt un. Quan l'heroi camina, la majoria venen del seu darrere, que és on ja hi ha els que ha deixat enrere, i uns quants li tallen el pas; quan està quiet, la majoria
// venen del mateix cantó, que va canviant. Cada un, per un punt i a una distància diferents: el front és ample i irregular
function unMes(s, mix, quiet = 0) {
  const c = s.clock;
  const h = s.hero;
  if (s.t > (c.mudaT || 0)) {
    c.mudaT = s.t + COLLA.muda[0] + s.rnd() * COLLA.muda[1];
    c.cara = c.cara == null ? s.rnd() * TAU : c.cara + (s.rnd() < 0.5 ? -1 : 1) * (0.9 + s.rnd() * 1.3);
  }
  const k = s.rnd();
  const obert = (s.rnd() + s.rnd() + s.rnd() - 1.5) * 2 * COLLA.obert; // més espès al mig que a les puntes
  let an = s.rnd() * TAU;
  if (h.walk) {
    if (k < COLLA.darrere) an = h.dir + Math.PI + obert;
    else if (k < COLLA.darrere + COLLA.davant) an = h.dir + obert * 1.2;
  } else if (k < COLLA.cara * (1 - quiet)) an = c.cara + obert; // si fa estona que no es mou, de tots cantons
  const [x, y] = edge(s, COLLA.fora[0] + s.rnd() * COLLA.fora[1], an);
  spawn(s, draft(s, mix), x, y);
}
// Surt el cap final, tot sol; quan ha acabat d'entrar, vénen els que l'acompanyen
function companyia(s) {
  const { mix } = NITS[s.nit].etapes[etapa(s)];
  for (let i = VIATGE.cap.amb; i > 0; i--) spawn(s, draft(s, mix), ...edge(s));
}
function entraCap(s) {
  const N = NITS[s.nit];
  const g = G(s);
  const h = s.hero;
  const arrelat = FOES[N.cap].ai === 'flor';
  const e = spawn(s, N.cap, h.x, h.y - Math.min(s.view[1] * (arrelat ? 0.45 : 0.6), arrelat ? 112 : 135), { force: true, hpk: g.cap * (((s.un ? UN.vidacap * UN.durcap[s.nit] : VIATGE.vidacap[s.mapa]) * N.durcap) / FOES[N.cap].hp) * (s.un ? 1 : VIATGE.capgraus[s.mapa][s.grau]) * vidaIdols(s) * perOrdre(s) });
  Object.assign(e, { st: 'entra', wait: ENTRADA[N.cap].T, n: 0, left: 1 });
  s.boss = e;
  s.clock.cap = 0;
  if (arrelat) arrela(s, e);
  // El Forjador no cau del cel: entra caminant per dalt de la pantalla
  if (FOES[N.cap].ai === 'forjador') Object.assign(e, { y1: e.y, y: h.y - s.view[1] - 34, y0: h.y - s.view[1] - 34 });
  s.events.push({ t: 'cap', id: e.id, x: e.x, y: e.y, type: e.type });
}

// ---------- El rellotge i el portal ----------

// El rellotge del mapa. Quan s'acaba ve el cap final i, d'aquí endavant, l'eixam creix pel seu compte: a poc a poc mentre el cap és viu, i de debò
// quan el portal ja és obert.
function rellotge(s, dt) {
  if (s.phase !== 'joc' || aturat(s)) return; // amb el temps aturat, el rellotge tampoc no corre
  const abans = queda(s);
  const tm0 = s.tm;
  s.tm += dt;
  if (s.far) return; // a l'últim mapa només compta el temps
  if (s.sorra) return void (tm0 % SORRA.dura < 180 && s.tm % SORRA.dura >= 180 && tm0 > 60 && (s.ulti.donada = false)); // i, de tant en tant, una altra ulti
  const ara = queda(s);
  if (s.sala) {
    for (const n of SALA.avisos) if (abans > n && ara <= n) s.events.push({ t: 'queda', n });
    if (ara <= 0) {
      s.phase = 'fi';
      s.events.push({ t: 'guanyada' });
    }
    return;
  }
  for (const [t, ...qui] of dia(s)) if (tm0 < t && s.tm >= t) arriben(s, qui);
  if (ara <= 0) s.mes += dt * (s.portal ? 1 : VIATGE.lent);
  for (const n of (s.un ? UN : VIATGE).avisos) if (abans > n && ara <= n) s.events.push({ t: 'queda', n });
  if (s.un && tm0 < UN.dura / 2 && s.tm >= UN.dura / 2) s.ulti.donada = false; // a la segona meitat, una altra ulti
  if (abans > desperta(s) && ara <= desperta(s)) {
    // L'eixam es desperta: una primera onada de tots cantons, i a partir d'aquí ja no afluixa
    const { mix } = NITS[s.nit].etapes[etapa(s)];
    for (let i = VIATGE.brot; i > 0; i--) spawn(s, draft(s, mix), ...edge(s));
    s.events.push({ t: 'desperta' });
  }
  const { retira } = VIATGE.cap;
  if (ara <= retira && !s.clock.ve) {
    if (abans > retira) s.events.push({ t: 'retirada' });
    marxen(s, ara / retira);
  }
  if (ara <= 0 && !s.clock.ve) {
    s.clock.ve = true;
    s.clock.boss = VIATGE.ve;
    for (const g of s.gems) g.on = true; // la llum que quedava pel camp ve sola: el que valgui, abans del combat
    s.events.push({ t: 'temps' });
  }
}
// Si l'eixam ja s'ha retirat i el cap final encara no hi és
const retirats = (s) => !s.solt && !s.boss && !s.portal && queda(s) <= VIATGE.cap.retira;
// Amb el cap final al camp, quina part de l'eixam ha tornat: 0, encara és cosa d'ells dos; 1, tothom
export const tornada = (s) => {
  const k = clamp((s.clock.cap - VIATGE.cap.sols) / VIATGE.cap.torna, 0, 1);
  return k * k * (3 - 2 * k);
};
// L'eixam es retira. k: el temps que queda, d'1 a 0. Cada cop en queden menys: toquen el dos de dret cap enfora, els de més lluny primer i els forts al final
function marxen(s, k) {
  const h = s.hero;
  const c = s.clock;
  const L = s.foes.filter((e) => !e.dead && !e.boss && e.dir == null && !FOES[e.type].manso);
  if (!c.fuig) c.fuig = L.length;
  const queden = Math.floor(c.fuig * Math.max(0, (k - 0.25) / 0.75));
  if (L.length <= queden) return;
  const lluny = (e) => hyp(e.x - h.x, e.y - h.y) - (FOES[e.type].elit ? 1e4 : 0);
  for (const e of L.sort((a, b) => lluny(a) - lluny(b)).slice(queden)) {
    if (FOES[e.type].mini) MC.plega(s, e);
    // Un de fort que ja anava ferit, en fugir deixa caure el que portava
    if (FOES[e.type].elit && e.hp <= e.maxHp / 2) {
      pick(s, 'cofre', e.x, e.y);
      s.events.push({ t: 'deixa_cofre', x: e.x, y: e.y });
    }
    Object.assign(e, { dir: Math.atan2(e.y - h.y, e.x - h.x), fast: Math.max(e.fast * 1.8, 58 / FOES[e.type].spd), born: Math.min(e.born, s.t - 3), st: null, wait: 0, cd: 1e9, bot: 0 });
  }
}
// Els mapes on es pot anar des d'aquí: dos dels que encara no s'han trepitjat (els mateixos amb la mateixa llavor); i, des del penúltim, el far
export function camins(s) {
  if (s.mapa >= PASSOS - 2) return [DARRER];
  const L = MITJOS.filter((id) => !s.ruta.includes(id));
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(hash(s.llavor, 983 + i, s.mapa) * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L.slice(0, 2);
}
// En caure el cap, s'alcen els portals: a prop, en un lloc net i lluny del cofre que ha deixat (x, y). Si n'hi ha dos, l'un al costat de l'altre, i cada un amb
// el seu regal. portes: { x, y, a: on porta, dona: el regal, dins }. x, y, a i dona: els de la que s'ha triat (d'entrada, la primera)
function alcaPortal(s, x, y) {
  const h = s.hero;
  const q = VIATGE.portal;
  const r = rng(Math.floor(hash(s.seed, 953, s.mapa) * 4294967296));
  const an = Math.atan2(h.y - y, h.x - x) || 0;
  const on = camins(s);
  const costats = on.length > 1 ? [-q.sep, q.sep] : [0];
  let lloc = null;
  let best = -1e9;
  for (let k = 0; k < 14; k++) {
    const [px, py] = clar(s, r, q.lluny[0] + r() * q.lluny[1], an + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * TAU) / 14);
    // L'arc és alt: el que té just al darrere no es veuria, i ningú no el vol enganxat a un fanal
    const net = (cx) => Math.min(espai(s.seed, cx, py, s.broken, s.nit), espai(s.seed, cx, py - 16, s.broken, s.nit), hyp(cx - x, py - y) - 40, hyp(cx - h.x, py - h.y) - 34, ...[...s.lamps, ...s.indrets.L].map((l) => hyp(l.x - cx, l.y - py) - 30), ...s.cofres.filter((c) => !c.obert).map((c) => hyp(c.x - cx, c.y - py) - 24));
    const n = Math.min(...costats.map((d) => net(px + d))) - k * 0.4;
    if (n > best) [best, lloc] = [n, [px, py]];
  }
  for (const d of costats) for (const c of s.coses) if (!c.trencada && vora(c, lloc[0] + d, lloc[1]).d < 20) trenca(s, c);
  const dons = Object.keys(REGALS);
  const portes = on.map((a, i) => ({ x: lloc[0] + costats[i], y: lloc[1], a, dona: a === DARRER ? null : dons.splice(Math.floor(r() * dons.length), 1)[0], dins: 0 }));
  s.portal = { ...portes[0], t: 0, portes };
  s.fets.espera = Math.max(s.fets.espera, 20); // primer ve el mercader
  s.events.push({ t: 'portal', x: lloc[0], y: lloc[1], n: portes.length });
}
// Si el portal ja s'ha acabat d'obrir
export const obertPortal = (s) => !!s.portal && s.portal.t >= VIATGE.portal.obre;
// S'hi entra quedant-se a dins un moment: així no s'hi passa sense voler
function portal(s, dt) {
  const P = s.portal;
  if (!P || s.phase !== 'joc') return;
  const q = VIATGE.portal;
  const h = s.hero;
  const abans = mult(s);
  const dents = mossega(s);
  P.t += dt;
  if (mossega(s) > dents) s.events.push({ t: 'mossega', n: mossega(s) });
  if (mult(s) > abans) {
    s.multMax = Math.max(s.multMax, mult(s));
    s.events.push({ t: 'mult', n: mult(s) });
  }
  if (P.t < q.obre) return;
  let va = null;
  for (const p of P.portes) {
    p.dins = clamp(p.dins + (hyp(h.x - p.x, h.y - p.y) < q.r ? dt / q.entra : -2.5 * dt), 0, 1);
    if (!va || p.dins > va.dins) va = p;
  }
  Object.assign(P, va); // x, y, a, dona i dins
  if (P.dins < 1) return;
  // El tresor, la ulti i els cofres que encara eren a terra també hi passen: s'obren a l'altra banda
  for (const p of s.picks) if (p.k === 'tresor') s.tresors++;
  else if (p.k === 'ulti') s.ulti.tria++;
  else if (p.k === 'cofre' && !p.fet) s.chests++;
  s.picks = s.picks.filter((p) => !['tresor', 'ulti', 'cofre'].includes(p.k));
  s.phase = 'passa';
  s.clock.passa = q.passa;
  if (s.fets.ara) fiFet(s);
  s.events.push({ t: 'passa', x: P.x, y: P.y, mapa: s.mapa, a: P.a });
}
// Un cop a dins, el portal el xucla. A l'altra banda hi ha el mapa següent.
function creua(s, dt) {
  const h = s.hero;
  const P = s.portal;
  const k = Math.min(1, 9 * dt);
  h.x += (P.x - h.x) * k;
  h.y += (P.y - 3 - h.y) * k;
  if ((s.clock.passa -= dt) <= 0) arriba(s, s.mapa + 1, P.a, P.dona);
}
// Posa l'heroi, amb tot el que porta, al principi del mapa que fa n, que és `a`, i li dona el regal del portal. Del mapa que deixa no en queda res.
export function arriba(s, n, a = n >= PASSOS - 1 ? DARRER : camins(s)[0], dona = null) {
  const h = s.hero;
  const [x, y] = [h.x, h.y];
  const ara = { t: s.t, morts: s.kills, cofres: s.tro.vistos, punts: s.punts };
  const fet = Object.fromEntries(Object.keys(ara).map((k) => [k, ara[k] - s.abans[k]]));
  s.abans = ara;
  s.phase = 'joc';
  s.mapa = clamp(n, 0, PASSOS - 1);
  s.ruta = s.ruta.slice(0, s.mapa);
  while (s.ruta.length < s.mapa) s.ruta.push(MITJOS.find((id) => id !== a && !s.ruta.includes(id))); // si se n'han saltat, com si s'haguessin fet
  s.ruta.push(a);
  s.nit = a;
  s.seed = Math.floor(hash(s.llavor, 971, s.mapa) * 2147483647); // un altre terreny
  for (const k of ['foes', 'shots', 'bombs', 'pools', 'ghosts', 'tops', 'winds', 'eines', 'ginys', 'bolts', 'marks', 'waves', 'webs', 'gasos', 'brases', 'vidres', 'gems', 'picks', 'jars', 'coses', 'graves', 'lamps', 'cofres']) s[k] = [];
  Object.assign(s, { tm: 0, mes: 0, portal: null, lit: 0, stageT: s.t, copsMapa: 0, boss: null, mira: [0, 0], arena: null, quiet: 0, gas: 0, torns: {}, on: '', whip: null, load: 0, forge: null, fondre: false });
  s.broken = new Set();
  s.clock = { ...rellotges(), regen: s.clock.regen };
  s.fets = primersFets(s.seed);
  GR.net(s);
  s.mercat = { n: 0, ara: null, compres: s.mercat.compres };
  Object.assign(h, { x: 0, y: 0, vx: 0, vy: 0, kx: 0, ky: 0, snare: 0, inv: 0.65 });
  // El que el segueix arriba amb ell, posat igual que anava
  for (const a of s.slots) {
    a.x -= x;
    a.y -= y;
    for (const L of [a.bees, a.owls]) for (const o of L || []) (o.x -= x), (o.y -= y);
    delete a.monjos;
    delete a.net;
  }
  Object.assign(s.tret, { focs: [], vol: null, arm: null, L: [] });
  RE.neteja(s);
  Object.assign(s.tro, { fix: [], abrulls: [], petards: [], nMapa: 0 });
  s.indrets = mapaNou(s.indrets);
  s.ulti = mapaUlti(s.ulti);
  stats(s); // la fúria no passa el portal
  heal(s, Math.ceil((h.maxHp - h.hp) * VIATGE.cura[s.mapa]));
  comenca(s);
  s.events.push({ t: 'arriba', mapa: s.mapa, nit: s.nit, fet });
  if (dona) regala(s, dona);
}
// El regal d'un portal (REGALS)
function regala(s, id) {
  const { n } = REGALS[id];
  if (id === 'nivells') for (let i = 0; i < n; i++) pujaNivell(s);
  else if (id === 'tresor') s.tresors += n;
  else if (id === 'ulti') s.ulti.tria += n;
  else if (id === 'or') TR.or(s, Array.from({ length: n }, (_, i) => preu(s, i)).reduce((a, b) => a + b, 0));
  else {
    s.hero.baseHp += 2 * n;
    stats(s);
    heal(s, s.hero.maxHp);
  }
  s.events.push({ t: 'regal', id, n });
}

// ---------- El que passa a mitja nit ----------
// Cada tant passa alguna cosa que trenca el ritme de la nit (FETS): cau un cofre, passa un riu de cuques de llum, surt la lluna
// roja… Surten d'una baralla que es barreja, i no se'n repeteix cap fins que han sortit tots. Només n'hi ha un alhora, i amb el
// cap final a punt ja no en passa cap. Cap no és un raig ni res que travessi la pantalla: tot es veu venir de prop.

// Si ara passa aquest
export const passant = (s, id) => !!s.fets.ara && s.fets.ara.id === id;
// Un atzar a part per a cada fet: on cau el cofre o cap on va el riu no gasta la sèrie de la nit
const atzarFet = (s) => rng(Math.floor(hash(s.seed, 911, s.fets.n) * 4294967296));

function barreja(s, r) {
  const L = Object.keys(FETS).filter((id) => !FETS[id].nit || FETS[id].nit === s.nit);
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  // El que acaba de passar no torna a sortir tot seguit (es treuen pel final)
  if (L.length > 1 && L[L.length - 1] === s.fets.darrer) [L[0], L[L.length - 1]] = [L[L.length - 1], L[0]];
  return L;
}
// Un lloc sense coses a sobre, a una distància d de l'heroi cap a `an`
function clar(s, r, d, an) {
  const h = s.hero;
  let lloc = null;
  let q = -99;
  for (let k = 0; k < 12 && q < 16; k++) {
    const a = an + (k ? (r() - 0.5) * 1.4 : 0);
    const e = d + (k ? (r() - 0.5) * 36 : 0);
    const x = h.x + Math.cos(a) * e;
    const y = h.y + Math.sin(a) * e;
    const l = s.sorra ? SORRA.r - 24 - hyp(x, y) : espai(s.seed, x, y, s.broken, s.nit);
    if (l <= q) continue;
    q = l;
    lloc = [x, y];
  }
  return lloc;
}
// Un enemic que surt de terra allà mateix: triga una mica a moure's, perquè es vegi venir. k: part de la vida que té.
function brota(s, type, x, y, k = 1) {
  if (s.foes.length >= R.max + 60) return null;
  const e = spawn(s, type, x, y, { force: true, hpk: duresa(s) * k });
  e.neix = 0.7;
  s.events.push({ t: 'surt', x, y, type, id: e.id });
  return e;
}

const FER = {
  // Un cofre a cent cinquanta passes: qui hi arriba a temps se l'endú, però l'esperen
  cofre: {
    comenca(s, a, r) {
      const [x, y] = clar(s, r, 138 + r() * 30, r() * TAU);
      Object.assign(a, { x, y, obert: false });
      s.picks.push({ k: 'cofre', x, y, t: 0, fet: true });
    },
    pas(s, a) {
      if (!s.picks.some((p) => p.fet)) return void (a.fi = true); // ja se l'ha endut
      const h = s.hero;
      if (a.obert || hyp(h.x - a.x, h.y - a.y) > 64) return;
      // L'emboscada: surten de terra tot al voltant del cofre
      a.obert = true;
      const n = Math.min(20, 6 + 2 * etapa(s));
      for (let i = 0; i < n; i++) {
        const an = (i / n) * TAU + 0.4;
        const x = a.x + Math.cos(an) * 50;
        const y = a.y + Math.sin(an) * 44;
        if (hyp(x - h.x, y - h.y) > 24) brota(s, NITS[s.nit].primers, x, y);
      }
      s.events.push({ t: 'emboscada', x: a.x, y: a.y });
    },
    acaba(s, a) {
      if (!s.picks.some((p) => p.fet)) return;
      s.picks = s.picks.filter((p) => !p.fet);
      s.events.push({ t: 'enfonsa', x: a.x, y: a.y });
    },
  },
  // Un riu de cuques de llum que s'allunya, cap al fanal si n'hi ha: tot sencer val gairebé un nivell
  cuques: {
    comenca(s, a, r) {
      const h = s.hero;
      const l = s.lamps.filter((o) => !o.lit).sort((p, q) => hyp(p.x - h.x, p.y - h.y) - hyp(q.x - h.x, q.y - h.y))[0];
      const an = l && hyp(l.x - h.x, l.y - h.y) > 110 ? Math.atan2(l.y - h.y, l.x - h.x) + (r() - 0.5) * 0.5 : r() * TAU;
      const N = 30;
      const v = Math.max(1, Math.round((0.8 * s.need) / N));
      const ph = r() * TAU;
      for (let i = 0; i < N; i++) {
        const d = 34 + i * 9.5;
        const side = Math.sin(i * 0.5 + ph) * 15;
        s.gems.push({ x: h.x + Math.cos(an) * d - Math.sin(an) * side, y: h.y + Math.sin(an) * d + Math.cos(an) * side, v, sp: 0, on: false, life: 13 + i * 0.35, riu: true });
      }
      Object.assign(a, { x: h.x + Math.cos(an) * 34, y: h.y + Math.sin(an) * 34, an });
    },
    pas(s, a) {
      if (!s.gems.some((g) => g.riu)) a.fi = true;
    },
    acaba(s) {
      if (s.gems.some((g) => g.riu && !g.on)) s.gems = s.gems.filter((g) => !g.riu || g.on);
    },
  },
  // La lluna roja: mentre dura en venen més i corren més, i tot val el doble (vegeu `passant(s, 'lluna')`)
  lluna: { comenca() {} },
  // Un rotllo d'enemics que es tanca: primer l'avís, després surten tots de cop
  setge: {
    comenca(s, a, r) {
      Object.assign(a, { avis: 2.4, ph: r() * TAU });
    },
    pas(s, a, dt) {
      if (a.avis == null || (a.avis -= dt) > 0) return;
      a.avis = null;
      const h = s.hero;
      const n = Math.min(32, Math.round(12.5 + 3.4 * etapa(s)));
      const q = Math.min(s.view[0], s.view[1]) + 6;
      for (let i = 0; i < n && s.foes.length < R.max + 60; i++) {
        const an = a.ph + (i / n) * TAU;
        spawn(s, NITS[s.nit].primers, h.x + Math.cos(an) * q, h.y + Math.sin(an) * q, { force: true });
      }
      s.events.push({ t: 'setge', x: h.x, y: h.y, r: q });
    },
  },
  // La garsa: vola al voltant amb el que ha robat i de tant en tant es posa a terra. Si no la fan caure, se'n va.
  garsa: {
    comenca(s, a) {
      const [x, y] = edge(s, 18);
      const e = spawn(s, 'garsa', x, y, { force: true });
      Object.assign(e, { st: 'vola', wait: FOES.garsa.vol });
      a.qui = e.id;
    },
    pas(s, a) {
      if (!s.foes.some((e) => e.id === a.qui && !e.dead)) a.fi = true;
    },
    acaba(s, a) {
      const e = s.foes.find((o) => o.id === a.qui && !o.dead);
      if (!e) return;
      e.dead = e.left = true;
      s.events.push({ t: 'sen_va', x: e.x, y: e.y, type: e.type });
    },
  },
  // El Cementiri, toc de difunts: s'aixequen calaveres d'on han caigut els altres, i d'on no, també
  difunts: {
    comenca(s, a, r) {
      const h = s.hero;
      const n = Math.min(10, 5 + etapa(s));
      const T = s.graves.filter(([x, y]) => hyp(x - h.x, y - h.y) > 36 && hyp(x - h.x, y - h.y) < 112).slice(-n).map(([x, y]) => [x, y]);
      while (T.length < n) {
        const an = r() * TAU;
        const d = 46 + r() * 50;
        T.push([h.x + Math.cos(an) * d, h.y + Math.sin(an) * d * 0.9]);
      }
      T.forEach(([x, y], i) => s.marks.push({ x, y, r: 9, t: -i * 0.24, T: 1.5, dmg: 0, k: 'tomba', surt: 'calavera' }));
    },
  },
  // El Pantà, cor de gripaus: surten del fang tot al voltant i salten l'un darrere l'altre
  cor: {
    comenca(s, a, r) {
      const h = s.hero;
      const n = Math.min(9, 5 + Math.floor(etapa(s) / 2));
      const ph = r() * TAU;
      for (let i = 0; i < n; i++) {
        const an = ph + (i / n) * TAU;
        const e = brota(s, 'gripau', h.x + Math.cos(an) * 56, h.y + Math.sin(an) * 56);
        if (!e) continue;
        e.cd = 0.8 + i * 0.35;
        a.n = (a.n || 0) + 1; // quants n'han sortit
      }
    },
  },
  // La Farga, pluja de cendra: cauen brases enceses al voltant de l'heroi, i una de cada tres, allà on va
  cendra: {
    comenca(s, a) {
      Object.assign(a, { cau: 0.7, k: 0 });
    },
    pas(s, a, dt) {
      if (a.t < 1.4 || (a.cau -= dt) > 0) return;
      a.cau = 0.42;
      const h = s.hero;
      const r = rng(Math.floor(hash(s.seed, 917 + a.k, s.fets.n) * 4294967296));
      const an = r() * TAU;
      const d = 16 + r() * 58;
      const aim = a.k++ % 3 === 2;
      s.marks.push({ x: aim ? h.x + h.vx * 0.7 : h.x + Math.cos(an) * d, y: aim ? h.y + h.vy * 0.7 : h.y + Math.sin(an) * d, r: 13, t: 0, T: 1.15, dmg: 1, k: 'cendra', brasa: 2.4 });
    },
  },
  // La Vila Buida, la banda toca: a cada compàs avancen tots alhora i, quan calla, es queden clavats (vegeu `alCompas`)
  banda: {
    comenca(s, a) {
      Object.assign(a, { sona: false, queda: 1.6, n: 0 });
    },
    pas(s, a, dt) {
      if ((a.queda -= dt) > 0) return;
      a.sona = !a.sona;
      a.queda = a.sona ? BANDA.sona : BANDA.calla;
      if (a.sona) a.n++;
      s.events.push({ t: 'compas', x: s.hero.x, y: s.hero.y, sona: a.sona, n: a.n });
    },
  },
  // La Geoda, s'obre una veta: surten cristalls d'or l'un darrere l'altre, cada cop més lluny, i al final n'hi ha una de grossa amb un cofre a dins.
  // Cada un s'enfonsa al cap d'una estona: s'hi ha de córrer
  veta: {
    comenca(s, a, r) {
      const { n, cada } = CRISTALLS.veta;
      const h = s.hero;
      Object.assign(a, { an: h.walk ? h.dir + (r() - 0.5) : r() * TAU, ph: r() * TAU, k: 0, cau: 0.6, n, cada, x: h.x, y: h.y, x0: h.x, y0: h.y });
    },
    pas(s, a, dt) {
      const { pas: tram, serp, life } = CRISTALLS.veta;
      if (a.k <= a.n) {
        if ((a.cau -= dt) > 0) return;
        a.cau = a.cada;
        const gran = a.k === a.n;
        const d = 34 + a.k * tram + (gran ? 14 : 0);
        const c = Math.sin(a.k * 0.62 + a.ph) * serp;
        a.x = a.x0 + Math.cos(a.an) * d - Math.sin(a.an) * c;
        a.y = a.y0 + Math.sin(a.an) * d + Math.cos(a.an) * c;
        a.k++;
        if (gran) buida(s, a.x, a.y, 20);
        GD.planta(s, a.x, a.y, { or: gran ? 2 : 1, life: life + a.k * 0.45 + (gran ? 5 : 0) });
        s.events.push({ t: 'veta', x: a.x, y: a.y, k: a.k, gran });
        return;
      }
      if (!s.vidres.some((v) => v.or === 2)) a.fi = true;
    },
    acaba(s) {
      for (const v of s.vidres) if (v.or) v.life = Math.min(v.life, 0.5);
    },
  },
};
// Per quant es multiplica la pressa dels que no són forts mentre toca la banda
const alCompas = (s) => (passant(s, 'banda') ? (s.fets.ara.sona ? BANDA.corre : BANDA.para) : 1);

function fets(s, dt) {
  const F = s.fets;
  if (s.phase !== 'joc' || s.far || s.solt) return;
  const a = F.ara;
  if (a) {
    a.t -= dt;
    const f = FER[a.id];
    if (f.pas) f.pas(s, a, dt);
    if (a.t > 0 && !a.fi && !s.boss && !retirats(s)) return;
    return void fiFet(s);
  }
  // Quan l'eixam es retira perquè ve el cap no passa res, ni ha de quedar res a mitges; i mentre hi ha el mercader tampoc
  if (s.boss || (!s.portal && queda(s) < 40) || s.mercat.ara || (F.espera -= dt) > 0) return;
  passa(s);
}
function fiFet(s) {
  const F = s.fets;
  const a = F.ara;
  if (FER[a.id].acaba) FER[a.id].acaba(s, a);
  s.events.push({ t: 'fet_fi', id: a.id, be: !!a.fi });
  F.ara = null;
  F.espera = FET_RITME.entre[0] + hash(s.seed, 919, F.n) * FET_RITME.entre[1];
}
// Fa que passi un fet ara mateix: el que toca de la baralla o, per provar, el que es digui
export function passa(s, id) {
  const F = s.fets;
  if (F.ara) {
    const f = FER[F.ara.id];
    if (f.acaba) f.acaba(s, F.ara);
    F.ara = null;
  }
  const r = atzarFet(s);
  if (!id) {
    if (!F.baralla.length) F.baralla = barreja(s, r);
    id = F.baralla.pop();
  } else if (!FETS[id] || (FETS[id].nit && FETS[id].nit !== s.nit)) return null;
  else F.baralla = F.baralla.filter((o) => o !== id);
  const a = (F.ara = { id, t: FETS[id].dura });
  F.darrer = id;
  F.n++;
  FER[id].comenca(s, a, r);
  s.events.push({ t: 'fet', id, x: a.x, y: a.y });
  return a;
}

// ---------- El mercader ----------
// Es planta amb la seva manta a la vora del camí cap al fanal, a mig rellotge, i a prop del portal quan s'obre. Qui s'hi atura hi pot gastar l'or: pujar un artefacte
// dels que porta, comprar-ne un de nou, alguna cosa per aguantar, o vendre'n un. Ningú no li fa res, però tampoc no protegeix.

function mercader(s, dt) {
  const M = s.mercat;
  if (s.phase !== 'joc' || s.far || s.solt) return;
  const a = M.ara;
  if (!a) {
    if (s.boss || s.fets.ara) return;
    if (s.portal ? !M.port && s.portal.t > MERCAT.espera : !s.clock.ve && corre(s) >= (s.un ? MERCAT.dos[M.n] ?? 9 : M.n ? 9 : MERCAT.quan)) para(s);
    return;
  }
  a.t -= dt;
  const h = s.hero;
  const d = hyp(h.x - a.x, h.y - a.y) || 1;
  // Ni l'heroi ni els de peu no el trepitgen
  if (d < 12) {
    h.x += ((h.x - a.x) / d) * (12 - d);
    h.y += ((h.y - a.y) / d) * (12 - d);
  }
  near(s, a.x, a.y, 12, (e, dx, dy) => {
    if (e.boss || FOES[e.type].fly) return;
    const q = hyp(dx, dy) || 1;
    const p = 11 + e.r * 0.7 - q;
    if (p > 0) (e.x += (dx / q) * p), (e.y += (dy / q) * p);
  });
  // S'hi parla parant-s'hi al costat. Per tornar-hi, cal haver-se'n apartat abans
  if (d > MERCAT.r + 12) a.fora = true;
  else if (a.fora && d < MERCAT.r && !h.walk && a.t > 0) {
    a.fora = false;
    posaAlDia(s, a);
    a.obre = true;
    a.t = Math.min(a.t, MERCAT.despres);
  }
  if ((a.t > 0 && !s.boss) || a.obre) return;
  M.ara = null;
  s.events.push({ t: 'mercader_fi', x: a.x, y: a.y });
}
// Fa venir el mercader ara mateix
export function para(s) {
  const M = s.mercat;
  const h = s.hero;
  const r = rng(Math.floor(hash(s.seed, 941, M.n) * 4294967296));
  // De camí cap al portal o, si no n'hi ha, cap al fanal de més a prop
  const l = (s.portal && { x: s.portal.portes.reduce((n, p) => n + p.x, 0) / s.portal.portes.length, y: s.portal.y }) || s.lamps.filter((o) => !o.lit).sort((p, q) => hyp(p.x - h.x, p.y - h.y) - hyp(q.x - h.x, q.y - h.y))[0];
  if (s.portal) M.port = true;
  const an = l ? Math.atan2(l.y - h.y, l.x - h.x) + (r() - 0.5) : r() * TAU;
  // El tros de terra més net dels que prova: ha d'hi cabre ell i, al davant, la manta. Enganxat a un fanal, es taparien els rètols.
  // I darrere del portal no se'l veuria: l'arc és alt
  const tapat = (px, py) => !!s.portal && s.portal.portes.some((p) => hyp(p.x - px, p.y - py) < 46 || (Math.abs(p.x - px) < 52 && py < p.y && py > p.y - 130));
  let [x, y] = [0, 0];
  let q = -1e9;
  for (let k = 0; k < 10 && q < 20; k++) {
    const [px, py] = clar(s, r, MERCAT.lluny[0] + r() * MERCAT.lluny[1], an + (k % 2 ? 0.35 : -0.35) * k);
    let n = s.lamps.some((o) => hyp(o.x - px, o.y - py) < 84) || tapat(px, py) ? -99 : 0;
    n += Math.min(...[[0, 0], [-17, 13], [0, 13], [17, 13]].map(([a, b]) => espai(s.seed, px + a, py + b, s.broken, s.nit)));
    for (const o of [...s.jars, ...s.cofres]) n = Math.min(n, hyp(o.x - px, o.y - py - 6) - 12);
    for (const o of s.indrets.L) n = Math.min(n, hyp(o.x - px, o.y - py) - 44);
    if (n > q) [q, x, y] = [n, px, py];
  }
  M.n++;
  M.ara = { x, y, t: MERCAT.dura, gen: null, fora: true, obre: false };
  s.events.push({ t: 'mercader', x, y, n: M.n });
  return M.ara;
}
// El que porta a la manta: un dels teus per pujar, un de nou que lligui amb els que portes i alguna cosa per aguantar
function genere(s) {
  const r = rng(Math.floor(hash(s.seed, 947, s.mercat.n) * 4294967296));
  const al = (L) => {
    let k = r() * L.reduce((t, o) => t + o.w, 0);
    return L.find((o) => (k -= o.w) <= 0) || L[L.length - 1];
  };
  const amb = (id) => PARELLA[id] && owned(s, PARELLA[id].amb);
  const lliga = (id) => (amb(id) && !fused(amb(id)) ? 4 : 0) + (s.crida && fetaDe(s.crida).includes(id) ? 4 : 0);
  const G = [];
  const P = s.slots.filter((a) => !isMax(a) || PU.potMillorar(a)).map((a) => ({ id: a.ids[0], w: 1 + lliga(a.ids[0]) }));
  const N = Object.keys(ARTEFACTES).filter((id) => !owned(s, id) && obert(s, id)).map((id) => ({ id, w: 1 + lliga(id) }));
  const u = r(); // es gasta igualment, perquè la resta no canviï segons el que es porti
  if (P.length) {
    // El que puja és poc comú o millor, i el que porta de nou, sempre rar
    const o = carta(s, al(P).id, PU.raresa(s, r, 1), r);
    G.push({ k: 'puja', ...o, preu: grapat(s, MERCAT.puja[o.mes ? 0 : o.lvl] * MERCAT.rar[o.rar]) });
  }
  if (N.length) G.push({ k: 'nou', ...carta(s, al(N).id, 2, r), preu: grapat(s, MERCAT.nou) });
  const h = s.hero;
  const malament = h.hp <= h.maxHp * 0.6;
  // A la vora del portal porta una cosa cara, per a qui ha estalviat
  const L = s.portal && !s.revives ? ['ale', malament ? 'aigua' : 'cor'] : malament || u < 0.4 ? ['aigua', 'cor'] : ['cor', 'aigua'];
  for (const k of L) if (G.length < 3) G.push({ k, preu: grapat(s, MERCAT.coses[k].preu) });
  return G;
}
// El que ja no val (un artefacte que entretant ha pujat, o que ja es porta) es canvia per una altra cosa
function posaAlDia(s, a) {
  const G = genere(s);
  a.gen = a.gen ? a.gen.map((o) => (o.venut || !pega(s, o, true) ? o : G.find((q) => q.k === o.k))).filter(Boolean) : G;
}
// Per què no es pot comprar ara: 'venut', 'perdut' (ja no el portes o ja ha pujat), 'vida' (ja la tens plena),
// 'monedes', o '' si es pot. `caducat`: només mira si l'oferta encara té sentit
export function pega(s, o, caducat = false) {
  if (o.venut) return 'venut';
  if (o.k === 'puja' && !s.slots.some((a) => a.ids[0] === o.id && PU.nivell(a) === PU.nivell(o) - 1)) return 'perdut';
  if (o.k === 'nou' && owned(s, o.id)) return 'perdut';
  if (caducat) return '';
  if (o.k === 'aigua' && s.hero.hp >= s.hero.maxHp) return 'vida';
  return s.gold < o.preu ? 'monedes' : '';
}
export function compra(s, o) {
  if (pega(s, o)) return false;
  s.gold -= o.preu;
  s.mercat.compres++;
  o.venut = true;
  const q = MERCAT.coses[o.k];
  if (o.k === 'puja' || o.k === 'nou') puja(s, o);
  else if (o.k === 'aigua') heal(s, q.cura);
  else if (o.k === 'cor') s.hero.baseHp += q.hp;
  else if (o.k === 'ale') s.revives++;
  stats(s);
  s.events.push({ t: 'compra', k: o.k, id: o.id, lvl: o.lvl, mes: o.mes, rar: o.rar });
  return true;
}
// El que paga per un artefacte. Les fusions no les vol, i l'últim que ataca no el compra
export const valor = (s, a) => (fused(a) || (isArm(a) && s.slots.filter(isArm).length < 2) ? 0 : grapat(s, MERCAT.venda[a.lvl] + MERCAT.mes * (a.mes || 0)));
export function ven(s, a) {
  const n = valor(s, a);
  if (!n || !s.slots.includes(a)) return 0;
  s.slots = s.slots.filter((b) => b !== a);
  s.tops.length = s.winds.length = s.eines.length = s.ginys.length = 0;
  s.gold += n;
  stats(s);
  s.events.push({ t: 'venda', id: a.ids[0], n });
  return n;
}

// Arriben els enemics forts que toquen: 0, el de sempre; 1, el minicap (vegeu `dia` a eixam-dades.js)
function arriben(s, qui) {
  const L = NITS[s.sorra ? familia(s) : s.nit].elits;
  const m = qui.filter((k) => k === 1).length;
  forts(s, L[1], m);
  forts(s, L[0], qui.length - m, { darrere: m > 0 });
}
// N'arriben n d'una mena, cada un per un cantó. darrere: ja s'ha avisat dels que venen al davant. escorta: són els que arriben amb el cap final
function forts(s, type, n, { darrere = false, escorta = false } = {}) {
  for (let i = 0; i < n && s.foes.length < R.max + 60; i++) {
    const [x, y] = edge(s, 26);
    const e = spawn(s, type, x, y, { force: true, hpk: duresaFort(s, type) });
    if (!e) continue;
    if (FOES[type].mini) {
      e.rang = s.clock.minis + s.grau + (s.un ? 0 : s.mapa);
      e.fast *= 1 + MINICAP.pas * Math.min(6, e.rang);
      s.clock.minis++;
    }
    s.events.push({ t: 'elit', id: e.id, type, n, i, darrere, escorta });
  }
}

function flock(s, n, quiet = 0) {
  n = Math.min(n, R.max + 30 - s.foes.length); // amb el camp ple no en venen més
  if (n <= 0) return;
  const h = s.hero;
  const qui = NITS[s.sorra ? familia(s) : s.nit].esbart;
  if (FOES[qui].ai === 'pica') {
    // Els mosquits no passen de llarg: arriben junts i es queden
    const [x, y] = edge(s, 22);
    for (let i = 0; i < n; i++) spawn(s, qui, x + (s.rnd() - 0.5) * 44, y + (s.rnd() - 0.5) * 44, { force: true });
    s.events.push({ t: 'esbart', x, y, type: qui });
    return;
  }
  const side = s.rnd() < 0.5 ? -1 : 1;
  const x = h.x + side * (s.view[0] + 26);
  const y = h.y + (s.rnd() - 0.5) * s.view[1] * 1.1 * (1 - 0.8 * quiet); // qui no es mou els té de dret a sobre
  const dir = Math.atan2(h.y - y, h.x - x);
  for (let i = 0; i < n; i++) spawn(s, qui, x + side * (i % 3) * 13 + s.rnd() * 6, y + (i - n / 2) * 9, { dir, force: true });
  s.events.push({ t: 'esbart', x, y, type: qui });
}

function foes(s, dt) {
  const h = s.hero;
  const F = s.foes;
  const lit = s.lamps.filter((l) => l.lit);
  const drag = Math.exp(-7.5 * dt);
  const [w, t] = [s.view[0] + 170, s.view[1] + 150];
  const pressa = passant(s, 'lluna') ? 1.12 : 1; // amb la lluna roja corren més
  const compas = alCompas(s);
  const ensuma = 1 + ENSUMA.corren * ensumat(s);
  const quieta = aturat(s);
  const lent = quieta ? CAIGUDES.temps.cap : 1; // amb el temps aturat, el cap encara es mou una mica
  // El que enganya els enemics: l'armadura plantada de l'Escuder i els ninots de palla
  const armadura = s.tret.arm;
  const enganys = [...(armadura ? [{ x: armadura.x, y: armadura.y, crida: TRETS.escuder.q.crida }] : []), ...esquers(s)];
  const estampa = h.type === 'roc' ? tq(s, 'v') ** 2 : 0;
  const ample = clamp(Math.sqrt(F.length / COLLA.gent[0]), COLLA.gent[1], COLLA.gent[2]);
  for (const e of F) {
    if (e.dead) continue;
    if (e.calm && e.dir == null) {
      TQ.pastura(s, e, dt);
      continue;
    }
    const d = FOES[e.type];
    e.flash = Math.max(0, e.flash - dt);
    e.slow = Math.max(0, e.slow - dt * (s.sorra ? s.sorra.ferm : 1));
    e.cd -= dt;
    e.x += e.kx * dt;
    e.y += e.ky * dt;
    if (estampa && e.kx * e.kx + e.ky * e.ky > estampa && !(e.bonk > s.t)) estampada(s, e);
    if (e.dead) continue;
    e.kx *= drag;
    e.ky *= drag;
    if (e.neix > 0) {
      // Encara surt de terra: no es mou ni toca
      e.neix -= dt;
      e.vx = e.vy = 0;
      continue;
    }
    if (((d.mini && e.st) || e.st === 'salta') && !quieta) e.stun = 0; // un minicap que ja ha començat no s'atura per res
    if (e.stun > 0) {
      e.stun -= dt * (s.sorra ? s.sorra.ferm : 1);
      e.vx = e.vy = 0;
      if (e.bot) e.bot = 0;
      if ((e.st === 'avis' || e.st === 'canta') && !d.mini) e.st = null;
      continue;
    }
    if (esGripau(s, e)) {
      // Fet gripau: ni persegueix ni toca. Va a saltirons, cada un cap on vol
      const g = s.t * 1.7 + e.ph;
      const an = Math.floor(g) * 2.4 + e.ph * 5;
      const v = g % 1 < 0.5 ? 34 : 0;
      e.vx = Math.cos(an) * v;
      e.vy = Math.sin(an) * v;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (v) e.face = e.vx < 0 ? -1 : 1;
      continue;
    }
    const dx = h.x - e.x;
    const dy = h.y - e.y;
    const D = hyp(dx, dy) || 1;
    if (e.boss) {
      (CAPS[d.ai] || boss)(s, e, d, dx, dy, D, dt * lent);
      touch(s, e, d, D);
      continue;
    }
    let v = d.spd * e.fast * (e.slow > 0 ? 0.6 : 1) * pressa * (e.rabia > s.t ? R.rabia : 1) * (d.elit || e.st ? 1 : compas * ensuma);
    for (const l of lit) if (hyp(l.x - e.x, l.y - e.y) < R.glow) v *= 0.72;
    let ux = dx / D;
    let uy = dy / D;
    if (e.vax && D > COLLA.prop[0] && e.st == null) {
      // De lluny, cadascun hi va pel seu camí, i serpenteja una mica; com més a prop, més de dret. Així fan un front ample, i no una pilota
      const k = Math.min(1, (D - COLLA.prop[0]) / COLLA.prop[1]);
      const z = Math.sin(s.t * (0.7 + e.vaq * 0.6) + e.ph) * COLLA.serp * k;
      const x = dx + e.vax * k * ample;
      const y = dy + e.vay * k * ample;
      const q = hyp(x, y) || 1;
      ux = (x - y * z) / q;
      uy = (y + x * z) / q;
    }
    if (e.feed) {
      // Els llotets que crida la Flor no van cap a l'heroi: van cap a ella, i si hi arriben se'ls menja i es cura
      const B = s.boss;
      if (!B || B.id !== e.feed) e.feed = 0;
      else {
        const q = hyp(B.x - e.x, B.y - e.y) || 1;
        ux = (B.x - e.x) / q;
        uy = (B.y - e.y) / q;
        if (q < B.r + e.r + 2) {
          e.dead = e.left = true;
          // Cada un la cura una mica menys que l'anterior: si no, amb un equip fluix es curaria tan de pressa com se la fereix i no s'acabaria mai
          B.hp = Math.min(B.maxHp, B.hp + B.maxHp * 0.012 * 0.95 ** (B.menjats || 0));
          B.menjats = (B.menjats || 0) + 1;
          s.events.push({ t: 'menja', x: e.x, y: e.y });
          continue;
        }
      }
    }
    if (e.dir != null) {
      // Els ratpenats van de dret i fan ziga-zaga; quan ja són lluny, se'n van
      ux = Math.cos(e.dir) - Math.sin(e.dir) * Math.sin(s.t * 5 + e.ph) * 0.55;
      uy = Math.sin(e.dir) + Math.cos(e.dir) * Math.sin(s.t * 5 + e.ph) * 0.55;
      if (s.t - e.born > 3 && !seen(s, e, 40)) e.dead = e.left = true;
    }
    // L'armadura plantada o un ninot: els que en tenen un a prop i no estan fent res més van cap al que els queda més a la vora. Els forts no s'hi deixen enganyar
    let crida = null;
    if (enganys.length && e.st == null && !d.elit && !d.manso && !e.feed && e.dir == null) {
      let prop = Infinity;
      for (const o of enganys) {
        const A = hyp(o.x - e.x, o.y - e.y);
        if (A < o.crida && A < prop) [prop, crida] = [A, o];
      }
    }
    const fuig = e.dir != null && e.cd > 1e8; // es retira (vegeu `marxen`): no fa res més
    if (d.ai && !crida && !fuig) v *= mind(s, e, d, dx, dy, D, dt);
    if (e.dead) continue; // la bomba que acaba de petar
    if (crida) {
      const ax = crida.x - e.x;
      const ay = crida.y - e.y;
      const A = hyp(ax, ay) || 1;
      ux = ax / A;
      uy = ay / A;
      if (A < e.r + 7) v = 0;
      e.bot = 0;
    } else if (e.st === 'corre' || e.st === 'balla' || e.st === 'maca' || e.st === 'escombra') {
      ux = Math.cos(e.an);
      uy = Math.sin(e.an);
      v = d.corre * (e.st === 'balla' ? Math.min(1, 0.3 + e.wait) : 1); // el Gegant acaba perdent el vol
    } else if (d.ai === 'garsa') {
      // La garsa volta l'heroi de lluny, sempre cap al mateix costat, i de tant en tant es posa a terra
      if (e.st === 'posa') v = 0;
      else {
        const cap = clamp((D - d.lluny) / 18, -1, 1);
        const costat = e.id & 1 ? 1 : -1;
        const gir = 1 - 0.6 * Math.abs(cap);
        const x = ux * cap - uy * costat * gir;
        const y = uy * cap + ux * costat * gir;
        const q = hyp(x, y) || 1;
        ux = x / q;
        uy = y / q;
      }
    } else if (d.ai === 'pica' && !fuig) {
      // El mosquit no s'acosta: volta a una certa distància, cadascun a la seva
      const vol = 44 + 14 * Math.sin(e.ph * 3);
      const cap = clamp((D - vol) / 16, -1, 1); // més d'1: massa lluny, s'acosta
      const costat = e.id & 1 ? 1 : -1;
      const gir = 1 - 0.7 * Math.abs(cap);
      const zig = Math.sin(s.t * 6 + e.ph) * 0.35;
      const x = ux * (cap + zig) - uy * costat * gir;
      const y = uy * (cap + zig) + ux * costat * gir;
      const q = hyp(x, y) || 1;
      ux = x / q;
      uy = y / q;
    } else if (d.salta && e.st == null) {
      // A bots: mig cicle saltant de pressa, mig cicle quiet
      const k = (s.t * 1.15 + e.ph) % 1;
      e.bot = k < 0.42 ? Math.sin((k / 0.42) * Math.PI) : 0;
      v *= k < 0.42 ? 2.38 : 0;
    } else if (e.bot) e.bot = 0;
    if (d.ai === 'teixeix' && h.snare > 0) v *= 1.9; // amb l'heroi enganxat, l'aranya ve de pressa
    // Els que l'heroi deixa enrere corren per no perdre'l de vista. Cada un comença a córrer a una distància diferent: el que el segueix és una massa ampla i fonda, no una ratlla
    if (e.st == null && e.dir == null && !e.feed && !d.manso && !d.tranquil && !crida) {
      const lluny = D - (e.vaq * D) / (hyp(dx / s.view[0], dy / s.view[1]) || 1);
      if (lluny > 0) v += Math.min(COLLA.empaita, lluny * 1.5) * (e.slow > 0 ? 0.6 : 1) * compas;
    }
    e.vx = ux * v;
    e.vy = uy * v;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.st !== 'avis' && Math.abs(e.vx) > 2) e.face = e.vx < 0 ? -1 : 1;
    touch(s, e, d, D);
    // Els que es queden massa enrere tornen a sortir pel mateix cantó on eren
    if (e.dir == null && (Math.abs(dx) > w || Math.abs(dy) > t)) {
      if (d.mini) MC.plega(s, e);
      [e.x, e.y] = edge(s, 20 + 14 * s.rnd(), Math.atan2(-dy, -dx) + (s.rnd() - 0.5) * 0.5);
    }
  }
  // Es fan lloc entre ells
  for (let i = 0; i < F.length; i++) {
    const e = F[i];
    if (e.dead || e.dir != null || e.boss) continue;
    for (let cx = e.cx - 1; cx <= e.cx + 1; cx++) {
      for (let cy = e.cy - 1; cy <= e.cy + 1; cy++) {
        for (let j = s.head[key(cx, cy)]; j > i; j = s.next[j]) {
          const o = F[j];
          if (!o || o.dead || o.dir != null || o.cx !== cx || o.cy !== cy) continue;
          const dx = o.x - e.x;
          const dy = o.y - e.y;
          const min = (e.r + o.r) * COLLA.junts;
          const aire = e.r * e.aire + o.r * o.aire;
          const q = dx * dx + dy * dy;
          if (q >= min * min && q >= aire * aire) continue;
          const D = Math.sqrt(q) || 0.01;
          const k = (Math.max(0, min - D) + Math.max(0, aire - D) * COLLA.aire[2]) / D / 2;
          const m = o.boss ? 0 : e.mass / (e.mass + o.mass);
          e.x -= dx * k * 2 * (1 - m) * 0.6;
          e.y -= dy * k * 2 * (1 - m) * 0.6;
          o.x += dx * k * 2 * m * 0.6;
          o.y += dy * k * 2 * m * 0.6;
        }
      }
    }
  }
  for (const e of F) {
    if (e.dead) continue;
    const d = FOES[e.type];
    if (d.aura) near(s, e.x, e.y, d.aura, (o) => (o.cover = s.t + 0.05));
    // Els follets encenen la metxa de les bombes que troben
    if (d.encen) near(s, e.x, e.y, d.encen, (o) => encen(s, o));
  }
}

function touch(s, e, d, D) {
  if (D > s.hero.r + e.r * 0.72 || e.st === 'salta' || d.manso) return;
  if (e.type === 'espantall' && e.daze > 0) return; // caigut del pal s'hi pot anar a tocar, que és quan se li fa mal de debò
  if (e.sota || e.calm) return;
  if (d.mini && (e.daze > 0 || (e.st === 'balla' && !e.serie))) return; // rendit no fa mal; i ballant, si ja ha tocat l'heroi, tampoc
  if (s.hero.inv <= 0 && s.st.thorns) hurt(s, e, s.st.thorns, { by: 'espines' });
  if (s.hero.inv <= 0 && s.eq && !e.dead) EQ.punxa(s, e);
  if (e.dead) return;
  hitHero(s, d.dmg || 1, e);
  if (e.boss || d.mini) aparta(s, e);
}

// Els que ataquen: s'acosten, avisen (amb la postura d'atac) i ataquen. Els normals, de prop, tirant-se a sobre de l'heroi. Retorna quina part de la velocitat fan.
function mind(s, e, d, dx, dy, D, dt) {
  const h = s.hero;
  if (d.ai === 'bomba') {
    // Amb l'heroi a tocar encén la metxa i s'atura; quan s'acaba, peta
    if (e.st !== 'metxa') {
      if (D < d.far && seen(s, e, -8)) encen(s, e);
      return 1;
    }
    e.wait -= dt;
    if (e.wait <= 0) {
      e.fuse = true;
      kill(s, e);
    }
    return 0;
  }
  if (d.ai === 'garsa') {
    // Vola una estona i es posa a terra una altra; a terra és quan es deixa atrapar
    e.wait -= dt;
    if (e.wait <= 0) Object.assign(e, e.st === 'posa' ? { st: 'vola', wait: d.vol, pres: 0 } : { st: 'posa', wait: d.posa, pres: 0 });
    return 1;
  }
  const fa = d.mini ? MC.pas(s, e, d, dt) : SEUS.has(d.ai) ? VL.pas(s, e, d, dt) : DAQUI.has(d.ai) ? GD.pasEnemic(s, e, d, dt) : null;
  if (fa != null) return fa;
  if (e.st === 'avis') {
    e.wait -= dt;
    if (e.wait <= 0) strike(s, e, d);
    return 0;
  }
  if (e.st === 'corre') {
    e.wait -= dt;
    if (d.salta && d.embat) e.bot = Math.max(0.01, Math.sin(clamp(1 - e.wait / d.embat, 0, 1) * Math.PI)); // el gripau, enlaire
    if (e.wait <= 0) Object.assign(e, { st: 'cansat', wait: d.cansa ?? 1.1, bot: 0 });
    return 1;
  }
  if (e.st === 'cansat') {
    e.wait -= dt;
    if (e.wait <= 0) e.st = null;
    return 0;
  }
  const inside = seen(s, e, -8);
  // Cadascú té les seves condicions: l'enterramorts necessita tombes, el mosquit que l'heroi s'hagi aturat, l'aranya que hi càpiga una altra tela
  const pot = d.ai === 'aixeca' ? s.graves.length > 2 : d.ai === 'pica' ? s.quiet > 0.3 : d.ai === 'teixeix' ? s.webs.length < R.teles && h.snare <= 0 : true;
  const prop = d.ai === 'cop'; // els que s'hi tiren de prop no fan esperar els altres
  if (e.cd <= 0 && (prop || s.clock.turn <= s.t) && inside && D < (d.far || 1e9) && pot && !(d.torn && s.torns[d.ai] > s.t)) {
    if (!d.elit && !prop) s.clock.turn = s.t + Math.max(0.35, 1.1 - 0.12 * etapa(s));
    if (d.torn) s.torns[d.ai] = s.t + d.torn;
    e.st = 'avis';
    e.wait = d.avis;
    e.an = Math.atan2(dy, dx);
    e.face = dx < 0 ? -1 : 1;
    if (d.ai === 'aixeca') e.dig = s.graves.splice(-3).map(([x, y]) => [x, y]);
    if (d.ai === 'teixeix') {
      // La tela, allà on va l'heroi
      e.tx = h.x + h.vx * 0.8;
      e.ty = h.y + h.vy * 0.8;
    }
    s.events.push({ t: 'avis', type: e.type, x: e.x, y: e.y });
    return 0;
  }
  if (d.ai === 'teixeix' && h.snare > 0) return 1;
  if (d.ai === 'teixeix' && D < d.far * 0.62) return 0;
  return 1;
}

function strike(s, e, d) {
  const h = s.hero;
  e.st = null;
  e.cd = d.cd * (0.85 + 0.3 * s.rnd());
  e.did = s.t;
  if (d.mini) return MC.comenca(s, e, d);
  if (SEUS.has(d.ai)) return VL.comenca(s, e, d);
  if (DAQUI.has(d.ai)) return GD.comenca(s, e, d);
  if (d.ai === 'cop') {
    Object.assign(e, { st: 'corre', wait: d.embat });
    s.events.push({ t: 'embat', x: e.x, y: e.y, type: e.type });
  } else if (d.ai === 'obre') {
    for (let i = 0; i < 3; i++) spawn(s, 'rata', e.x + (i - 1) * 8, e.y + 6, { kick: 80 });
    s.events.push({ t: 'obre', x: e.x, y: e.y });
  } else if (d.ai === 'aixeca') {
    for (const [x, y] of e.dig || []) spawn(s, 'calavera', x, y, { hpk: duresa(s) * 0.6 });
    s.events.push({ t: 'aixeca', at: e.dig });
    e.dig = null;
  } else if (d.ai === 'envesteix') {
    e.st = 'corre';
    e.wait = 0.62;
    s.events.push({ t: 'envesteix', x: e.x, y: e.y });
  } else if (d.ai === 'pica') {
    e.st = 'corre';
    e.wait = 0.5;
    s.events.push({ t: 'picada', x: e.x, y: e.y });
  } else if (d.ai === 'rauca') {
    const [a, b] = d.anell;
    const D = hyp(h.x - e.x, h.y - e.y);
    s.events.push({ t: 'rauc', x: e.x, y: e.y, a, b, elit: !!d.elit });
    if (D > a && D < b) hitHero(s, 1, { type: 'rauc' });
  } else if (d.ai === 'teixeix') {
    s.webs.push({ id: s.ids++, x: e.tx, y: e.ty, r: d.tela, life: 11, wear: 0, on: false });
    s.events.push({ t: 'tela', x: e.tx, y: e.ty, x0: e.x, y0: e.y });
  } else if (d.ai === 'punxes') {
    // Punxes curtes tot al voltant, una de cara a l'heroi
    const [n, v, life] = d.punxes;
    const a0 = e.an + (e.segona ? Math.PI / n : 0);
    for (let i = 0; i < n; i++) {
      const an = a0 + (i / n) * TAU;
      s.bolts.push({ k: 'pua', x: e.x + Math.cos(an) * e.r * 0.7, y: e.y - 3 + Math.sin(an) * e.r * 0.7, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 2.8, life, dmg: 1 });
    }
    s.events.push({ t: 'pues', x: e.x, y: e.y, elit: !!d.elit });
    // L'Espinós gros en dispara una altra tanda, pels forats de la primera
    if (d.dues && !e.segona) Object.assign(e, { st: 'avis', wait: d.dues, segona: true });
    else e.segona = false;
  } else if (d.ai === 'carbons') {
    // El carbó cau allà on serà l'heroi si no canvia de camí, i hi deixa foc
    const [r, life] = d.brasa;
    s.marks.push({ x: h.x + h.vx * 0.5, y: h.y + h.vy * 0.5, r, t: 0, T: d.vol, dmg: 1, k: 'carbo', brasa: life, x0: e.x, y0: e.y - 15 });
    s.events.push({ t: 'llança', x: e.x, y: e.y });
  }
}

// ---------- Les bombes i el foc de la Farga ----------

function encen(s, e) {
  const d = FOES[e.type];
  if (!d.esclat || e.dead || e.st === 'metxa') return;
  e.st = 'metxa';
  e.wait = d.esclat[2];
  s.events.push({ t: 'metxa', x: e.x, y: e.y, id: e.id });
}
// L'esclat d'una bomba: s'emporta els enemics de dins del cercle (les altres bombes petaran tot seguit), esmicola les coses
// del camp i, si enxampa el Forjador, li fa mal de debò; si era roent, l'esquerda.
function esclata(s, m) {
  near(s, m.x, m.y, m.r, (e, dx, dy) => {
    if (e.boss) return;
    const D = hyp(dx, dy) || 1;
    hurt(s, e, m.foes, { by: 'bomba', raw: true, kx: (dx / D) * 90, ky: (dy / D) * 90 });
  });
  const B = s.boss;
  if (B && !B.dead && B.st !== 'entra' && hyp(B.x - m.x, B.y - m.y) < m.r + B.r * 0.7) {
    const d = FOES[B.type];
    if (B.roent) {
      Object.assign(B, { roent: false, daze: d.roent[1], fred: d.roent[2], st: null, mark: null });
      s.events.push({ t: 'esquerda', x: B.x, y: B.y });
    }
    hurt(s, B, B.maxHp * (d.bombes || 0.02), { by: 'bomba', raw: true });
  }
  for (const c of s.coses) if (!c.trencada && vora(c, m.x, m.y).d < m.r * 0.45) trenca(s, c);
  s.events.push({ t: 'esclat', k: 'bomba', by: 'bomba', x: m.x, y: m.y, r: m.r });
}

// ---------- El cap final: la Campana Vella ----------

// Salta sobre l'heroi i es queda clavada a terra; repica en anells que deixen dos passadissos; fa caure una creu de cercles, i crida ratpenats (vegeu CAMPANA).
function boss(s, e, d, dx, dy, D, dt) {
  const h = s.hero;
  const q = CAMPANA;
  e.wait -= dt;
  if (CP.ocupat(s, e)) return;
  const { two } = e;
  const f = two ? 1 : 0;
  if (e.st === 'avis') {
    // Marca on caurà: al principi encara segueix l'heroi; després es queda quieta, i és quan se n'ha de sortir
    if (e.wait > q.salta.avis[f] - q.salta.segueix[f]) {
      e.mark.x = h.x;
      e.mark.y = h.y;
    }
    if (e.wait <= 0) Object.assign(e, { st: 'salta', wait: q.salta.vol, x0: e.x, y0: e.y });
    return;
  }
  if (e.st === 'salta') {
    const k = 1 - Math.max(0, e.wait) / q.salta.vol;
    e.x = e.x0 + (e.mark.x - e.x0) * k;
    e.y = e.y0 + (e.mark.y - e.y0) * k;
    e.air = Math.sin(k * Math.PI);
    if (e.wait <= 0) {
      Object.assign(e, { air: 0, st: null, daze: q.salta.clavada[f] });
      if (hyp(h.x - e.x, h.y - e.y) < e.mark.r + h.r * 0.5) {
        hitHero(s, 2, e);
        aparta(s, e);
      }
      s.events.push({ t: 'cau', x: e.x, y: e.y, r: e.mark.r });
      for (const c of s.coses) if (!c.trencada && vora(c, e.x, e.y).d < e.mark.r * 0.7) trenca(s, c);
      if (e.mark.anell) repica(s, e, 1);
      e.mark = null;
    }
    return;
  }
  if (e.st === 'fona') return CP.fona(s, e, dt);
  if (e.daze > 0) {
    // Clavada a terra, o amb el batall clavat: el moment de picar-la
    e.vx = e.vy = 0;
    e.daze -= dt;
    if (e.daze <= 0) Object.assign(e, { wait: 0.5, bat: null });
    return;
  }
  if (e.st === 'toca' || e.st === 'repica') {
    e.vx = e.vy = 0;
    if (e.wait > 0) return;
    if (e.st === 'toca') {
      // Ja ha avisat: els anells surten l'un darrere l'altre
      repica(s, e, q.toca.n[f]);
      Object.assign(e, { st: 'repica', left: q.toca.n[f] - 1, wait: q.toca.cada });
    } else if (e.left > 0) {
      e.left--;
      e.wait = q.toca.cada;
      s.events.push({ t: 'toc', x: e.x, y: e.y });
    } else if (--e.tanda > 0) Object.assign(e, { st: 'toca', wait: q.toca.avis[f], gap: e.gap + (s.rnd() < 0.5 ? -1 : 1) * q.toca.gira });
    else Object.assign(e, { st: null, wait: q.toca.descans[f] });
    return;
  }
  // Entre atac i atac, s'acosta
  e.vx = (dx / D) * d.spd;
  e.vy = (dy / D) * d.spd;
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  if (e.wait > 0) return;
  const plan = q.plans[f];
  let next = plan[e.n % plan.length];
  if (next !== 'salta' && !seen(s, e, -10)) next = 'salta'; // si l'has deixada enrere, primer torna
  else e.n++;
  // Els passadissos no apunten mai a l'heroi ni li queden al darrere: sempre se n'ha de buscar un, però a prop
  if (next === 'salta' || next === 'toca') e.gap = Math.atan2(dy, dx) + (s.rnd() < 0.5 ? -1 : 1) * (0.75 + 0.55 * s.rnd());
  if (next === 'salta') Object.assign(e, { st: 'avis', wait: q.salta.avis[f], mark: { x: h.x, y: h.y, r: q.salta.r, anell: two } });
  else if (next === 'fona') CP.fona(s, e, dt);
  else if (next === 'toca') Object.assign(e, { st: 'toca', wait: q.toca.avis[f], tanda: q.toca.tandes[f] });
  else if (next === 'crida') {
    for (let i = 0; i < q.crida.n[f]; i++) flock(s, q.crida.de);
    e.wait = q.crida.descans[f];
  } else {
    creu(s, h.x, h.y, 0, 0);
    if (two) creu(s, h.x, h.y, Math.PI / 4, q.creu.aspa);
    e.did = s.t;
    e.wait = q.creu.descans[f] + (two ? q.creu.aspa : 0);
  }
  s.events.push({ t: 'capfa', what: next });
}
// Cinc cercles: el d'on és l'heroi i un a cada banda. Entre braç i braç hi ha lloc
function creu(s, x, y, gir, espera) {
  const q = CAMPANA.creu;
  const serie = s.ids++;
  for (let i = 0; i < 5; i++) {
    const an = gir + (i * Math.PI) / 2;
    const l = i < 4 ? q.lluny : 0;
    s.marks.push({ x: x + Math.cos(an) * l, y: y + Math.sin(an) * l, r: q.r, t: -espera, T: q.T, dmg: 1, k: 'runa', serie });
  }
}

// ---------- El cap final de la Farga: el Forjador ----------

// Camina cap a l'heroi i pica amb el martell: on cau queda un cràter de brases i en salten espurnes. Fa ploure ferro, llança
// bombes (que també li fan mal a ell: més que a ningú) i crida follets, que les encenen. A mitja vida es posa roent: gairebé no
// rep mal fins que una bomba li esclata a tocar i l'esquerda; llavors es queda una estona aturat i refredat, i rep de valent.
function forjador(s, e, d, dx, dy, D, dt) {
  const h = s.hero;
  e.wait -= dt;
  e.vx = e.vy = 0;
  if (e.st === 'entra' && e.left > 0) {
    // Arriba caminant, apagat, i s'emporta el que troba pel camí; quan és a lloc, pica l'enclusa i s'encén
    const { T, cop } = ENTRADA.forjador;
    const k = clamp((T - e.wait) / (T - cop - 0.45), 0, 1);
    e.y = e.y0 + (e.y1 - e.y0) * k;
    e.vy = k < 1 ? 30 : 0;
    for (const c of s.coses) if (!c.trencada && vora(c, e.x, e.y).d < e.r) trenca(s, c);
  }
  if (CP.ocupat(s, e)) {
    if (e.st === 'canvi') e.roent = true;
    return;
  }
  const { two } = e;
  if (e.fred > 0 && (e.fred -= dt) <= 0) {
    // Es torna a escalfar
    e.fred = 0;
    e.roent = true;
    s.events.push({ t: 'roent', x: e.x, y: e.y });
  }
  if (e.daze > 0) {
    // Esquerdat per una bomba: una estona sense fer res, i rebent més
    e.daze -= dt;
    if (e.daze <= 0) e.wait = 0.7;
    return;
  }
  if (e.st === 'colada') {
    if (e.wait > 0) return;
    CP.colada(s, e);
    Object.assign(e, { st: null, did: s.t, wait: COLADA.descans });
    return;
  }
  if (e.st === 'avis') {
    // El martell: mentre l'aixeca encara segueix l'heroi; l'últim mig segon, ja no
    if (e.wait > 0.5) [e.mark.x, e.mark.y] = abast(e, h);
    if (e.wait > 0) return;
    const m = e.mark;
    e.st = null;
    e.mark = null;
    e.did = s.t;
    e.wait = two ? 1 : 1.4;
    const serie = s.ids++;
    s.brases.push({ x: m.x, y: m.y, r: 25, life: two ? 8 : 5.5, max: two ? 8 : 5.5, crater: true });
    // Les espurnes que en salten, tot al voltant
    const n = two ? 12 : 8;
    const a0 = s.rnd() * TAU;
    for (let i = 0; i < n; i++) {
      const an = a0 + (i / n) * TAU;
      s.bolts.push({ k: 'espurna', x: m.x + Math.cos(an) * 22, y: m.y + Math.sin(an) * 22, vx: Math.cos(an) * 50, vy: Math.sin(an) * 50, r: 3, life: 1.45, dmg: 1, serie });
    }
    if (hyp(h.x - m.x, h.y - m.y) < m.r + h.r * 0.5) encerta(s, { serie }, 2, e);
    near(s, m.x, m.y, m.r, (o) => encen(s, o));
    for (const c of s.coses) if (!c.trencada && vora(c, m.x, m.y).d < m.r * 0.7) trenca(s, c);
    s.events.push({ t: 'cau', x: m.x, y: m.y, r: m.r, martell: true });
    return;
  }
  // Entre atac i atac, s'acosta: si l'heroi se'n va lluny, allarga el pas. Roent, crema el terra per on passa.
  const v = d.spd * (two ? 1.3 : 1) * clamp((D - 60) / 30, 1, 2.4);
  e.vx = (dx / D) * v;
  e.vy = (dy / D) * v;
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  if (e.roent && s.t > (e.pas || 0)) {
    e.pas = s.t + 0.55;
    s.brases.push({ x: e.x, y: e.y + 3, r: 11, life: 2.4, max: 2.4 });
  }
  if (e.wait > 0) return;
  const plan = two ? ['colada', 'bombes', 'martell', 'ferro', 'colada', 'bombes', 'martell', 'crida'] : ['martell', 'bombes', 'martell', 'ferro', 'martell', 'crida'];
  let next = plan[e.n++ % plan.length];
  if (next === 'martell' && D > 100) next = 'ferro'; // de lluny no hi arriba
  if (next === 'martell') {
    const [x, y] = abast(e, h);
    Object.assign(e, { st: 'avis', wait: two ? 0.9 : 1.1, mark: { x, y, r: 34 } });
  } else if (next === 'colada') {
    Object.assign(e, { st: 'colada', wait: COLADA.avis });
  } else if (next === 'ferro') {
    // Plou ferro al voltant de l'heroi; roent, cada tros deixa foc
    const n = two ? 9 : 6;
    const serie = s.ids++;
    for (let i = 0; i < n; i++) {
      const an = s.rnd() * TAU;
      const q = i ? 16 + s.rnd() * 58 : 0;
      s.marks.push({ x: h.x + Math.cos(an) * q, y: h.y + Math.sin(an) * q, r: 14, t: -i * 0.14, T: 1, dmg: 1, k: 'ferro', serie, ...(two ? { brasa: 3 } : null) });
    }
    e.did = s.t;
    e.wait = 1.7;
  } else if (next === 'bombes') {
    // Les llança en ventall cap a l'heroi: surten del seu costat, i és allà on més mal li fan
    const n = two ? 4 : 3;
    const a0 = Math.atan2(dy, dx);
    for (let i = 0; i < n; i++) {
      const an = a0 + (i - (n - 1) / 2) * 0.6;
      const f = spawn(s, 'bomba', e.x + Math.cos(an) * (e.r + 8), e.y + Math.sin(an) * (e.r + 8), { force: true });
      if (f) Object.assign(f, { kx: Math.cos(an) * 170, ky: Math.sin(an) * 170 });
    }
    e.did = s.t;
    e.wait = two ? 1.5 : 1.9;
  } else {
    flock(s, two ? 10 : 8);
    e.wait = 1.5;
  }
  s.events.push({ t: 'capfa', what: next });
}
// On pica el martell: cap a l'heroi, fins on arriba el braç
function abast(e, h) {
  const dx = h.x - e.x;
  const dy = h.y - e.y;
  const D = hyp(dx, dy) || 1;
  const q = Math.min(D, 50);
  return [e.x + (dx / D) * q, e.y + (dy / D) * q];
}

// ---------- El cap final del Pantà: la Flor del Fang ----------

// No es mou. Tanca l'heroi dins d'un cercle d'esbarzers i, des del mig, fa sortir arrels en files, escampa espores i crida
// llotets per menjar-se'ls. A mitja vida es desclou: de tant en tant es tanca i dispara punxes, i gairebé no rep mal fins que
// un molinet ben carregat la torna a obrir.
function arrela(s, e) {
  s.arena = { x: e.x, y: e.y, r: R.clos, t: s.t };
  // Amb ella a fora, els que embruten el terra s'enfonsen al fang: el combat és amb ella, i amb gripaus i mosquits
  for (const f of s.foes) {
    const d = FOES[f.type];
    if (f.dead || f.boss || d.elit || !(d.nuvol || d.closca || d.fang || d.ai === 'teixeix')) continue;
    f.dead = f.left = true;
    s.events.push({ t: 'fuig', x: f.x, y: f.y });
  }
  s.webs = [];
  for (const c of s.coses) if (!c.trencada && hyp(c.cx - e.x, c.cy - e.y) < R.clos + c.a + 14) trenca(s, c);
}
// L'heroi no surt del clos, ni travessa la Flor
function clos(s, h) {
  const a = s.arena;
  if (!a) return;
  const dx = h.x - a.x;
  const dy = h.y - a.y;
  const D = hyp(dx, dy) || 1;
  const B = s.boss;
  const dins = a.mig ? a.mig + h.r : B ? B.r * 0.72 + h.r + 1.5 : 0; // al far, el que hi ha al mig és el pilar
  const k = D > a.r - h.r ? (a.r - h.r) / D : D < dins ? dins / D : 1;
  if (k === 1) return;
  h.x = a.x + dx * k;
  h.y = a.y + dy * k;
}

function flor(s, e, d, dx, dy, D, dt) {
  const h = s.hero;
  // Arrelada: res no la mou de lloc
  if (s.arena) [e.x, e.y] = [s.arena.x, s.arena.y];
  e.vx = e.vy = e.kx = e.ky = 0;
  e.wait -= dt;
  if (CP.ocupat(s, e)) return;
  const { two } = e;
  if (e.daze > 0) {
    // Oberta a la força: una estona sense fer res, i rebent més
    e.daze -= dt;
    if (e.daze <= 0) e.wait = 0.8;
    return;
  }
  if (e.shut > 0) {
    // Tancada: dispara punxes que giren
    e.shut -= dt;
    e.tir -= dt;
    while (e.tir <= 0) {
      e.tir += 0.16;
      e.gir += 0.26 * e.sentit;
      // Tres braços de punxes que giren com un far: es poden esquivar voltant-la en el mateix sentit
      for (const m of [0, TAU / 3, (2 * TAU) / 3]) s.bolts.push({ k: 'punxa', x: e.x + Math.cos(e.gir + m) * e.r * 0.8, y: e.y + Math.sin(e.gir + m) * e.r * 0.8, vx: Math.cos(e.gir + m) * 58, vy: Math.sin(e.gir + m) * 58, r: 3, life: 3.1, dmg: 1, serie: e.serie });
      s.events.push({ t: 'punxa', x: e.x, y: e.y });
    }
    if (e.shut <= 0) {
      e.shut = 0;
      e.wait = 1.1;
      s.events.push({ t: 'desclou', x: e.x, y: e.y, sola: true });
    }
    return;
  }
  if (e.st === 'avis') {
    if (e.wait > 0) return;
    e.st = null;
    e.did = s.t;
    if (e.next === 'arrels') {
      // Una estrella de files, amb una que apunta a l'heroi; i al cap d'un moment, una altra pels buits de la primera
      const n = two ? 8 : 6;
      const a0 = Math.atan2(dy, dx);
      arrels(s, e, n, a0, 0);
      if (two) {
        // Desclosa, tres tandes que van girant, i l'última torna a apuntar
        arrels(s, e, n, a0 + ((TAU / n) * 2) / 3, 0.5);
        arrels(s, e, n, Math.atan2(h.y + h.vy * 1 - e.y, h.x + h.vx * 1 - e.x), 1);
      } else arrels(s, e, n, a0 + Math.PI / n, 0.65);
      e.wait = two ? 2.4 : 2.5;
    } else if (e.next === 'llavors') {
      const n = two ? 7 : 5;
      const a0 = s.rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const an = a0 + (i / n) * TAU;
        const f = spawn(s, 'llotet', e.x + Math.cos(an) * (R.clos - 8), e.y + Math.sin(an) * (R.clos - 8), { force: true, hpk: duresa(s) * 2.2 });
        if (f) f.feed = e.id;
      }
      s.events.push({ t: 'llavors', x: e.x, y: e.y });
      e.wait = two ? 1.6 : 2.2;
    } else if (e.next === 'espores') {
      const n = two ? 8 : 6;
      const a0 = s.rnd() * TAU;
      const serie = s.ids++;
      for (let i = 0; i < n; i++) {
        const an = a0 + (i / (n - 1)) * TAU;
        // Una clapa atapeïda al voltant d'on és l'heroi: se'n surt caminant de dret cap a qualsevol banda
        const q = i ? 20 + s.rnd() * 10 : 0;
        s.marks.push({ x: h.x + Math.cos(an) * q, y: h.y + Math.sin(an) * q, r: 14, t: -i * 0.1, T: 1.15, dmg: 1, k: 'espora', serie });
      }
      e.wait = two ? 1.5 : 2;
    } else if (e.next === 'petals') {
      CP.petals(s, e);
      e.wait = PETALS.descans;
    } else {
      Object.assign(e, { shut: 5.5, serie: s.ids++, tir: 0.5, gir: Math.atan2(dy, dx) + 1.2, sentit: s.rnd() < 0.5 ? -1 : 1 });
      s.events.push({ t: 'tanca', x: e.x, y: e.y });
    }
    return;
  }
  if (e.wait > 0) return;
  // Si l'heroi se li enganxa, de tant en tant fueteja tot el voltant
  if (D < 48 && s.t > (e.fuet || 0)) {
    e.fuet = s.t + (two ? 4.5 : 6);
    s.marks.push({ x: e.x, y: e.y, r: 54, t: 0, T: 0.85, dmg: 1, k: 'tija' });
    e.wait = 1.1;
    e.did = s.t + 0.85;
    s.events.push({ t: 'capfa', what: 'tija' });
    return;
  }
  const plan = two ? ['petals', 'tanca', 'arrels', 'petals', 'espores', 'llavors', 'arrels'] : ['arrels', 'llavors', 'arrels', 'espores'];
  e.next = plan[e.n++ % plan.length];
  e.st = 'avis';
  e.wait = 0.7;
  s.events.push({ t: 'capfa', what: e.next });
}

const CAPS = { flor, forjador, apagallums: (...a) => FR.cap(...a), espantall: (...a) => VL.cap(...a), mirallera: (...a) => GD.cap(...a) };

// n files d'arrels que surten de la Flor en estrella, la primera cap a `a0`: cada fila és un rosari d'avisos que van petant
// de dins cap enfora. t0: segons que tarda a començar.
function arrels(s, e, n, a0, t0) {
  const serie = s.ids++;
  for (let k = 0; k < n; k++) {
    const an = a0 + (k / n) * TAU;
    for (let i = 0, q = e.r + 6; q < R.clos - 4; i++, q += 15) s.marks.push({ x: e.x + Math.cos(an) * q, y: e.y + Math.sin(an) * q, r: 8, t: -t0 - i * 0.06, T: 0.64, dmg: 1, k: 'arrel', serie });
  }
}

// El que hi ha a terra contra l'heroi: els núvols dels bolets, les espores de la Flor, les teranyines i les brases
function fang(s, dt) {
  const h = s.hero;
  let dins = false;
  for (const e of s.foes) {
    if (e.dead || !e.cloud) continue;
    const d = FOES[e.type].nuvol;
    if (e.stun <= 0) e.cloud = Math.min(d[1], e.cloud + d[2] * dt);
    if (hyp(h.x - e.x, h.y - e.y) < e.cloud - 2 && !esGripau(s, e)) dins = true;
  }
  for (const g of s.gasos) {
    g.life -= dt;
    if (g.life <= 0) g.gone = true;
    else if (hyp(h.x - g.x, h.y - g.y) < g.r - 2) dins = true;
  }
  // Les espores no piquen de cop: cal respirar-les una mica
  s.gas = dins ? s.gas + dt : Math.max(0, s.gas - dt * 2);
  if (s.gas > 0.45) {
    hitHero(s, 1, { type: 'espores' });
    s.gas = 0.15;
  }
  for (const w of s.webs) {
    w.life -= dt;
    if (hyp(h.x - w.x, h.y - w.y) < w.r) {
      h.snare = 0.3;
      w.wear += dt;
      if (!w.on) {
        w.on = true;
        s.events.push({ t: 'enganxat', x: w.x, y: w.y });
      }
    }
    // El foc les crema
    if (!w.gone) for (const p of s.pools) if (hyp(p.x - w.x, p.y - w.y) < p.r + w.r * 0.6) w.wear = 9;
    if (w.life <= 0 || w.wear > 1.5) {
      w.gone = true;
      if (w.wear > 1.5) s.events.push({ t: 'estripa', x: w.x, y: w.y, foc: w.wear >= 9 });
    }
  }
  // Les brases: cremen qui les trepitja, i encenen la metxa de les bombes que hi passen
  for (const b of s.brases) {
    b.life -= dt;
    if (b.life <= 0) {
      b.gone = true;
      continue;
    }
    if (b.riu !== undefined && b.life <= COLADA.refreda) continue; // el ferro que ja s'ha fet escòria no crema
    if (hyp(h.x - b.x, h.y - b.y) < b.r - 3) hitHero(s, 1, { type: 'brasa' });
    near(s, b.x, b.y, b.r - 2, (o) => encen(s, o));
  }
  for (const k of ['gasos', 'webs', 'brases']) if (s[k].some((o) => o.gone)) s[k] = s[k].filter((o) => !o.gone);
}

// Uns quants anells de so que s'eixamplen l'un darrere l'altre, amb dos passadissos per on passar. Tots els tenen al mateix lloc, i ja s'han vist abans
// que comencin (vegeu `anunci`): qui s'hi posa, s'hi pot quedar.
function repica(s, e, n) {
  const { ona, toca } = CAMPANA;
  const serie = s.ids++;
  for (let i = 0; i < n; i++) s.waves.push({ x: e.x, y: e.y, r: 14 - i * ona.v * toca.cada, v: ona.v, max: ona.max, gap: e.gap, w: ona.buit, dmg: 1, serie });
  s.events.push({ t: 'toc', x: e.x, y: e.y });
}
// Els anells que la Campana és a punt de fer: d'on sortiran, cap a on deixaran passar (gap, i w a cada banda) i com de poc falta (k, de 0 a 1). O null
export function anunci(e) {
  if (e.type !== 'campana') return null;
  const f = e.two ? 1 : 0;
  const { salta, toca, ona } = CAMPANA;
  const de = e.st === 'toca' ? e : e.mark && e.mark.anell ? e.mark : null;
  if (!de) return null;
  const k = e.st === 'toca' ? 1 - e.wait / toca.avis[f] : e.st === 'salta' ? 1 : 1 - e.wait / salta.avis[f];
  return { x: de.x, y: de.y, gap: e.gap, w: ona.buit, r: ona.max, k: clamp(k, 0, 1) };
}

function dangers(s, dt) {
  const h = s.hero;
  const pilar = s.arena && s.arena.mig;
  for (const b of s.bolts) {
    if (b.orb) CP.mouPetal(b, dt);
    else {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    b.life -= dt;
    const mig = pilar ? hyp(b.x - s.arena.x, b.y - s.arena.y) : 0;
    if (b.life <= 0 || (pilar && mig > s.arena.r + 4)) {
      b.gone = true;
      if (b.k === 'carbassa') VL.atura(s, b);
    }
    else if (pilar && mig < pilar) {
      // El pilar del far també fa de parapet
      b.gone = true;
      s.events.push({ t: 'para', x: b.x, y: b.y, small: true });
    }
    else if (!b.gone && hyp(b.x - h.x, b.y - h.y) < b.r + h.r * 0.75) {
      b.gone = true;
      encerta(s, b, b.dmg, { type: b.k });
    } else if (!b.gone && !b.vola && s.coses.some((c) => !c.trencada && COSES[c.nom].alt >= 16 && Math.abs(b.x - c.cx) < c.a + c.r && Math.abs(b.y - c.cy) < c.r && vora(c, b.x, b.y).d < 0)) {
      // Les coses del camp fan de parapet
      b.gone = true;
      if (b.k === 'carbassa') VL.atura(s, b);
      else s.events.push({ t: 'para', x: b.x, y: b.y + 6, small: true });
    }
  }
  for (const m of s.marks) {
    m.t += dt;
    if (m.segueix && m.t < m.segueix) [m.x, m.y] = [h.x, h.y]; // encara segueix l'heroi
    if (m.t < m.T) continue;
    m.gone = true;
    if (m.surt) {
      // D'aquí en surt algú (el toc de difunts): no fa mal, però ja el tens al costat
      const e = brota(s, m.surt, m.x, m.y, 0.6);
      if (e) e.neix = 0.45;
      continue;
    }
    if (hyp(m.x - h.x, m.y - h.y) < m.r + h.r * 0.4) encerta(s, m, m.dmg, { type: m.k });
    if (m.planta) GD.planta(s, m.x, m.y, { T: 0.15 }); // el Sembrador i la Mirallera: hi queda el cristall
    if (m.k === 'espora') s.gasos.push({ x: m.x, y: m.y, r: 19, life: 6, max: 6 });
    if (m.brasa) s.brases.push({ x: m.x, y: m.y, r: m.r, life: m.brasa, max: m.brasa, ...(m.k === 'colada' ? { riu: m.riu, tram: m.tram } : null) });
    if (m.foes) esclata(s, m);
    else s.events.push({ t: 'cau', x: m.x, y: m.y, r: m.r, small: true, k: m.k });
  }
  for (const w of s.waves) {
    w.r += w.v * dt;
    if (w.r > w.max || (w.v < 0 && w.r < w.min)) w.gone = true;
    if (w.r < 2) continue;
    const d = hyp(h.x - w.x, h.y - w.y);
    if (Math.abs(d - w.r) < 3.4 && !inGap(w, Math.atan2(h.y - w.y, h.x - w.x))) encerta(s, w, w.dmg, { type: 'ona' });
  }
  for (const k of ['bolts', 'marks', 'waves']) if (s[k].some((o) => o.gone)) s[k] = s[k].filter((o) => !o.gone);
}
export function inGap(w, an) {
  const a = Math.abs(Math.atan2(Math.sin(an - w.gap), Math.cos(an - w.gap)));
  return a < w.w || a > Math.PI - w.w;
}

// ---------- El que es recull ----------

function gem(s, x, y, v) {
  if (s.gems.length > 60) {
    const g = s.gems.find((o) => !o.on && Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 11);
    if (g) return void (g.v += v);
  }
  if (s.gems.length > 160) {
    const old = s.gems.shift();
    s.gems[s.gems.length - 1].v += old.v;
  }
  s.gems.push({ x: x + (s.rnd() - 0.5) * 6, y: y + (s.rnd() - 0.5) * 6, v, sp: 0, on: false });
}
// La llum que deixa un enemic vençut. Els petits no en deixen sempre: si no, no es veuria el terra i es pujaria massa de pressa
function cuca(s, e, per = 1) {
  if (e.mass < 5 && s.rnd() >= RITME.cuca * minsa(s)) return;
  gem(s, e.x, e.y, e.xp * per);
}
const pick = (s, k, x, y) => s.picks.push({ k, x, y, t: 0 });

function gems(s, dt) {
  const h = s.hero;
  const mag = R.magnet * s.st.mag;
  let got = 0;
  let quantes = 0;
  let apagades = false;
  for (const g of s.gems) {
    const dx = h.x - g.x;
    const dy = h.y - g.y;
    const d = hyp(dx, dy) || 1;
    if (!g.on && d < mag) {
      g.on = true;
      g.sp = -45; // primer s'aparten una mica i després venen
    }
    // Les del riu de cuques s'apaguen si no s'hi arriba a temps
    if (!g.on && g.life != null && (g.life -= dt) <= 0) g.gone = apagades = true;
    if (!g.on) continue;
    g.sp = Math.min(330, g.sp + 520 * dt);
    g.x += (dx / d) * g.sp * dt;
    g.y += (dy / d) * g.sp * dt;
    if (d < 8) {
      g.gone = true;
      got += g.v;
      quantes++;
      const a = s.slots.find((o) => o.ids.includes('tresor'));
      if (a) {
        const e = closest(s, h.x, h.y, 120);
        const q = s.q.tresor;
        if (e) shot(s, 'moneda', h.x, h.y - 4, Math.atan2(e.y - h.y, e.x - h.x), 220, q.dmg * Math.sqrt(g.v), { by: 'tresor', pierce: q.pierce });
      }
    }
  }
  if (got || apagades) s.gems = s.gems.filter((g) => !g.gone);
  if (got) {
    s.xp += got * s.st.xp * deMapa(s, VIATGE.xp);
    s.events.push({ t: 'cuca', n: got });
    FU.quan(s, 'bossa', quantes);
    while (s.xp >= s.need) {
      s.xp -= s.need;
      pujaNivell(s);
    }
  }
  for (const p of s.picks) {
    p.t += dt;
    if (p.t < 0.25 || hyp(p.x - h.x, p.y - h.y) > (['cofre', 'tresor', 'ulti'].includes(p.k) ? 13 : 11)) continue;
    p.gone = true;
    if (p.k === 'cor') heal(s, 2);
    else if (p.k === 'iman') for (const g of s.gems) g.on = true;
    else if (CAUEN.includes(p.k)) IN.recull(s, p.k, p.x, p.y);
    let n = 0;
    if (p.k === 'moneda') TR.or(s, (n = Math.max(COFRE.moneda[0], Math.round(preu(s) * COFRE.moneda[1]))));
    else if (p.k === 'cofre') s.chests++;
    else if (p.k === 'tresor') s.tresors++;
    else if (p.k === 'ulti') s.ulti.tria++;
    s.events.push({ t: 'recull', k: p.k, x: p.x, y: p.y, n });
  }
  if (s.picks.some((p) => p.gone)) s.picks = s.picks.filter((p) => !p.gone);
}

// El primer cofre de la nit: a la vista, de camí cap al primer fanal
function primerCofre(s) {
  const l = s.lamps[0];
  const an = Math.atan2(l.y - s.hero.y, l.x - s.hero.x);
  const r = rng(Math.floor(hash(s.seed, 401, 1) * 4294967296));
  const [x, y] = clar(s, r, 74, an + (r() < 0.5 ? -0.85 : 0.85));
  s.tro.fix.push({ id: 'c0', x, y });
}

// Les coses del camp, els cofres i les gerres que hi ha a prop de l'heroi: per a la mateixa llavor, sempre són al mateix lloc
function entorn(s, force = false) {
  const i0 = solarDe(s.hero.x);
  const j0 = solarDe(s.hero.y);
  if (s.far) return void (s.coses.length = s.jars.length = s.cofres.length = 0);
  if (!force && s.on === `${i0},${j0}`) return;
  s.on = `${i0},${j0}`;
  if (!s.sorra) s.jars = [];
  s.coses = [];
  if (s.sorra) return void (s.cofres = s.tro.fix.map((c) => ({ ...c, obert: s.broken.has(c.id) }))); // la sorra és neta: només els cofres que cauen, i les gerres
  s.cofres = s.tro.fix.filter((c) => Math.abs(c.x - s.hero.x) < SOLAR * 3 && Math.abs(c.y - s.hero.y) < SOLAR * 4).map((c) => ({ ...c, obert: s.broken.has(c.id) }));
  for (let i = i0 - 2; i <= i0 + 2; i++) {
    for (let j = j0 - 4; j <= j0 + 4; j++) {
      const L = solar(s.seed, i, j, s.nit);
      for (const c of L) if (s.broken.has(c.id)) c.trencada = true;
      s.coses.push(...L);
      if (s.sala) continue; // aquí no hi ha cofres ni gerres
      const c = delSolar(s, i, j, L);
      if (c) s.cofres.push({ ...c, obert: s.broken.has(c.id) });
      if (s.broken.has(`${i},${j}`) || hash(i, j, s.seed) > 0.62 || (i === 0 && j === 0)) continue;
      // La gerra, en un racó lliure del solar
      for (let k = 0; k < 6; k++) {
        const x = (i - 0.36 + 0.72 * hash(i, j, s.seed + 1 + 2 * k)) * SOLAR;
        const y = (j - 0.36 + 0.72 * hash(i, j, s.seed + 2 + 2 * k)) * SOLAR;
        if (L.some((c) => vora(c, x, y).d < 11 || amaga(c, x, y)) || (c && hyp(c.x - x, c.y - y) < 24)) continue;
        s.jars.push({ id: `${i},${j}`, x, y });
        break;
      }
    }
  }
  if (s.sala) SL.entorn(s);
}

// ---------- Topar amb les coses ----------

function trenca(s, c) {
  c.trencada = true;
  s.broken.add(c.id);
  s.events.push({ t: 'trenca', x: c.cx, y: c.cy, nom: c.nom, a: c.a });
}
// L'heroi no les pot trepitjar. Si hi empeny de cara, rellisca cap al cap que té més a prop: amb el dit no cal filar prim.
function topa(s, h, dt) {
  for (const c of s.coses) {
    if (c.trencada || Math.abs(h.x - c.cx) > c.a + c.r + h.r || Math.abs(h.y - c.cy) > c.r + h.r) continue;
    const v = vora(c, h.x, h.y);
    const p = h.r * 0.75 - v.d;
    if (p <= 0) continue;
    h.x += v.x * p;
    h.y += v.y * p;
    const cap = h.vx * v.x + h.vy * v.y;
    if (cap < -8 && Math.abs(v.y) > 0.9 && Math.abs(h.vx) < -cap * 0.6) h.x += (h.x < (c.x0 + c.x1) / 2 ? -1 : 1) * -cap * 0.7 * dt;
  }
}
// Els enemics de peu les volten. Qui envesteix, s'hi estavella. I el cap final les esmicola.
function volten(s, dt) {
  const h = s.hero;
  const B = s.boss;
  for (const c of s.coses) {
    if (c.trencada) continue;
    if (B && !B.dead && (B.air || 0) < 0.2 && B.st !== 'entra' && vora(c, B.x, B.y).d < B.r * 0.7) {
      trenca(s, c);
      continue;
    }
    near(s, c.cx, c.cy, c.a + c.r, (e) => {
      if (c.trencada || e.boss || e.dir != null || FOES[e.type].fly) return;
      const v = vora(c, e.x, e.y);
      const p = e.r * 0.7 - v.d;
      if (p <= 0) return;
      const nx = v.x;
      const ny = v.y;
      const cap = e.vx * nx + e.vy * ny; // negatiu si hi va de cara
      e.x += nx * p;
      e.y += ny * p;
      if (e.shell && FOES[e.type].closca && e.kx * nx + e.ky * ny < -45) {
        // Un cargol estampat contra una cosa del camp: se li trenca la closca
        esclofolla(s, e);
        e.stun = 1.3;
        e.kx = e.ky = 0;
        s.events.push({ t: 'xoc', x: e.x - nx * e.r, y: e.y - ny * e.r, id: e.id, ferm: true, closca: true });
        return;
      }
      if (e.st === 'corre' && cap < -40) {
        const ferm = COSES[c.nom].ferm;
        Object.assign(e, { st: null, stun: ferm ? 2.4 : 1.5, vx: 0, vy: 0 });
        s.events.push({ t: 'xoc', x: e.x - nx * e.r, y: e.y - ny * e.r, id: e.id, ferm });
        if (!ferm) trenca(s, c);
        return;
      }
      if (cap > -1) return;
      // Tria un costat i no en canvia fins que se n'ha sortit
      const al = e.vy * nx - e.vx * ny;
      if (!(s.t < e.volta)) {
        // Pel cap que faci menys marrada, d'aquí fins a l'heroi
        const esq = Math.abs(e.x - c.x0) + Math.abs(h.x - c.x0);
        const dre = Math.abs(c.x1 - e.x) + Math.abs(c.x1 - h.x);
        const cap = Math.abs(esq - dre) < 1 ? (e.id & 1 ? 1 : -1) : esq < dre ? -1 : 1;
        e.costat = Math.abs(ny) > 0.3 ? cap * (ny < 0 ? 1 : -1) : Math.sign(al) || 1;
      }
      e.volta = s.t + 0.35;
      const w = (Math.abs(cap) + Math.abs(al)) * dt;
      e.x -= ny * e.costat * w;
      e.y += nx * e.costat * w;
    });
  }
}

function smash(s) {
  const h = s.hero;
  for (const j of s.jars) {
    const by = (x, y, r) => hyp(j.x - x, j.y - y) < r;
    if (!by(h.x, h.y, 13) && !(s.whip && by(h.x, h.y, s.whip.r))) continue;
    j.gone = true;
    s.broken.add(j.id);
    s.events.push({ t: 'gerra', x: j.x, y: j.y });
    const k = hash(s.kills + 3, s.broken.size, s.seed + 7);
    if (k < 0.24) pick(s, 'cor', j.x, j.y);
    else if (k < 0.4) pick(s, 'iman', j.x, j.y);
    else if (k < 0.62) for (let i = 0; i < 4; i++) gem(s, j.x + (i - 1.5) * 4, j.y, 2);
    else pick(s, 'moneda', j.x, j.y);
  }
  if (s.jars.some((j) => j.gone)) s.jars = s.jars.filter((j) => !j.gone);
}

// ---------- Fanals ----------

function lampAt(s, d, an, prize) {
  const h = s.hero;
  // Busca un lloc sense coses al davant, a la vora d'on tocaria
  let lloc = null;
  let q = -99;
  for (let k = 0; k < 16 && q < 24; k++) {
    const a = an + (k ? (s.rnd() - 0.5) * 0.9 : 0);
    const e = d + (k ? (s.rnd() - 0.5) * 50 : 0);
    const x = h.x + Math.cos(a) * e;
    const y = h.y + Math.sin(a) * e;
    const l = Math.min(espai(s.seed, x, y, s.broken, s.nit), ...s.cofres.map((c) => hyp(c.x - x, c.y - y) - 12), ...s.indrets.L.map((c) => hyp(c.x - x, c.y - y) - 40));
    if (l <= q) continue;
    q = l;
    lloc = [x, y];
  }
  s.lamps.push({ id: s.ids++, x: lloc[0], y: lloc[1], prize, lit: false, fill: 0, need: Math.max(1, Math.round(LLUM[Math.min(s.lit, LLUM.length - 1)] * deMapa(s, VIATGE.llum))) });
}
// Dos camins per triar, cap a bandes diferents i amb un premi diferent
function nextLamps(s) {
  const L = Object.keys({ cofre: 1, font: 1, bossa: 1 });
  const a = s.rnd() * TAU;
  const i = Math.floor(s.rnd() * 3);
  lampAt(s, 215 + s.rnd() * 50, a, L[i]);
  lampAt(s, 215 + s.rnd() * 50, a + Math.PI * (0.7 + 0.6 * s.rnd()), L[(i + 1 + Math.floor(s.rnd() * 2)) % 3]);
}
function lamps(s, dt) {
  if (s.phase !== 'joc' || s.far || s.solt) return;
  const h = s.hero;
  for (const l of s.lamps) {
    if (l.lit) continue;
    l.near = hyp(l.x - h.x, l.y - h.y) < R.lampR;
    if (l.fill < l.need) continue;
    l.lit = true;
    s.lit++;
    s.encesos++;
    guanya(s, VIATGE.punts.fanal * (s.mapa + 1));
    s.stageT = s.t;
    s.lamps = s.lamps.filter((o) => o.lit);
    s.forge = { prize: l.prize };
    s.events.push({ t: 'fanal', x: l.x, y: l.y, n: s.lit });
    blast(s, l.x, l.y, 95, 40, { by: 'fanal', push: 190 });
    if (h.type === 'fanaler' && heal(s, tq(s, 'cura'))) s.events.push({ t: 'encenedor', x: h.x, y: h.y });
    if (s.lit < FANALS) nextLamps(s);
    break;
  }
}
// Es cobra el premi del fanal. Retorna el que n'ha sortit (per ensenyar-ho).
export function claim(s) {
  const k = s.forge && s.forge.prize;
  s.forge = null;
  if (k === 'font') {
    const n = heal(s, 6);
    const or = n ? 0 : grapat(s, 1); // amb la vida plena, la font no es perd: dona or
    s.gold += or;
    return { k, n, or };
  }
  if (k === 'bossa') {
    const or = grapat(s, 2.5);
    s.gold += or;
    return { k, n: or };
  }
  return { k: 'cofre', got: openChest(s, 2) };
}

// ---------- Per a proves ----------

export const refresca = stats;
export const vorera = edge;
export const fereix = hurt;
export const fusio = (id) => (RECEPTES[id] ? slot([id], MAX_LVL, true) : slot(ordena(id.split('+')), MAX_LVL, false));
// Porta l'heroi al davant de la cosa gran del barri d'aquesta mena que li queda més a prop
export function porta(s, nom) {
  const h = s.hero;
  for (let d = 1; d < 14; d++) {
    for (let i = -d; i <= d; i++) {
      for (let j = -d; j <= d; j++) {
        const b = barri(s.seed, i, j, s.nit);
        if (b.nom !== nom || b.i !== i || b.j !== j) continue;
        [h.x, h.y] = [i * SOLAR, j * SOLAR + 34];
        s.lamps.length = s.foes.length = 0;
        entorn(s, true);
        lampAt(s, 118, Math.PI / 2, 'cofre');
        return;
      }
    }
  }
}
// Dona per encesos els primers n fanals
export function avanca(s, n) {
  s.lit = clamp(n, 0, FANALS);
  s.encesos = Math.max(s.encesos, s.lit);
  s.stageT = s.t;
  s.lamps.length = 0;
  if (s.lit >= FANALS) return;
  if (n) nextLamps(s);
  else lampAt(s, 118, -Math.PI / 2, 'cofre');
}
// Posa el rellotge del mapa on es digui, en segons
export function posaHora(s, tm) {
  s.tm = clamp(tm, 0, dura(s));
}
// Obre el portal ara mateix, sense haver de vèncer el cap
export function obrePortal(s) {
  Object.assign(s, { tm: Math.max(s.tm, dura(s)), boss: null });
  Object.assign(s.clock, { ve: true, boss: 0 });
  s.foes = s.foes.filter((e) => !e.boss);
  alcaPortal(s, s.hero.x, s.hero.y - 60);
}

// ---------- Desar i reprendre ----------

// El viatge sencer, en text. El que es refà sol (les taules de veïns) i el que és de la pantalla no hi va.
const FORMAT = 1;
const SOLS = new Set(['safirs', 'q', 'fos', 'rnd', 'head', 'next', 'events', 'boss', 'broken', 'view', 'jars', 'coses', 'cofres']);
export function desa(s) {
  const o = { format: FORMAT, atzar: s.rnd.on(), cap: s.boss ? s.boss.id : 0, trencades: [...s.broken] };
  for (const k in s) if (!SOLS.has(k)) o[k] = s[k];
  // De quan torna a poder rebre cada enemic, només el que encara no ha arribat: [de què, quan, …]
  o.foes = s.foes.map((e) => ({ ...e, tick: e.tick.flatMap((t, i) => (t > s.t ? [i, t] : [])) }));
  o.gra = GR.desa(s);
  return JSON.stringify(o);
}
// Retorna la nit tal com era, o null si el text no és bo (d'una altra versió, o malmès)
export function repren(text, view = VISTA) {
  try {
    const { format, atzar, cap, trencades, ...o } = JSON.parse(text);
    o.foes = o.foes.filter((e) => !RETIRATS.includes(e.type)).map((e) => {
      const tick = TICS.slice();
      for (let i = 0; i + 1 < (e.tick || []).length; i += 2) if (Number.isInteger(e.tick[i]) && e.tick[i] < tick.length) tick[e.tick[i]] = e.tick[i + 1];
      return enemic({ ...e, tick });
    });
    if (format !== FORMAT || !(['joc', 'passa', 'alba'].includes(o.phase) || potTornar(o)) || !INICI[o.hero.type] || !o.slots.every((a) => a.ids.every(defOf)) || !o.foes.every((e) => FOES[e.type]) || (o.nit && !NITS[o.nit])) return null;
    // Una nit desada abans que n'hi hagués més d'una és del Cementiri, i no té res del que ha vingut després. D'abans del viatge, eren nits
    // soltes: es reprèn al mapa que toca, amb el rellotge segons els fanals que ja hi havia encesos
    if (o.mapa === undefined) {
      const vell = Math.max(0, RUTA.indexOf(o.nit));
      const tm = cap ? VIATGE.dura : Math.min(VIATGE.dura * 0.95, (VIATGE.dura * (o.lit || 0)) / 6);
      Object.assign(o, { mapa: vell, llavor: o.seed, tm, encesos: o.lit || 0, clock: { ...rellotges(), ...o.clock, boss: 0, ve: !!cap } });
      if (o.tro) o.tro.nMapa = Math.min(8, o.tro.oberts || 0);
    }
    const s = { ...o, view, rnd: azar(atzar), broken: new Set(trencades), jars: [], coses: [], cofres: [], safirs: [], events: [], head: new Int32Array(HN).fill(-1), next: new Int32Array(R.max + 160) };
    for (const [k, v] of Object.entries({ clock: rellotges(), mira: [0, 0], nit: 'cementiri', un: false, sala: null, casa: null, tranq: tranquilsNous(), gra: GR.nous(), blaus: 0, grau: 0, cim: 0, llegendes: 0, far: null, webs: [], gasos: [], brases: [], vidres: [], ginys: [], arena: null, quiet: 0, gas: 0, torns: {}, fets: { espera: FET_RITME.entre[0], baralla: [], ara: null, darrer: null, n: 0 }, tret: tretNou(0), rebaixa: 0, sort: 0, oberts: [], crida: null, foses: 0, mercat: { n: 0, ara: null, compres: 0 }, re: novesReaccions(), fu: fososNous(), tro: novesTroballes(), indrets: indretsNous(), ulti: novaUlti(), minis: {}, mes: 0, vencuts: [], portal: null, tresors: 0, punts: 0, copsMapa: 0, encesos: s.lit || 0, net: null, multMax: 1, abans: { t: 0, morts: 0, cofres: 0, punts: 0 } })) {
      if (s[k] === undefined) s[k] = v;
      else if (v && typeof v === 'object' && !Array.isArray(v) && s[k]) s[k] = { ...v, ...s[k] }; // i el que s'hi ha afegit d'ençà que es va desar
    }
    if (s.whip && !s.whip.hit) s.whip = null; // d'abans de la 0.072, quan els artefactes anaven en filera
    delete s.path;
    delete s.spin;
    if (!equipBo(s.eq)) s.eq = null;
    // Abans de poder triar camí, tothom feia el mateix, i cada mapa tenia un sol portal
    if (!Array.isArray(s.ruta) || s.ruta.length !== s.mapa + 1 || s.ruta.at(-1) !== s.nit || !s.ruta.every((id) => NITS[id])) s.ruta = rutaFins(s.nit, s.mapa);
    if (s.ruta.length !== s.mapa + 1) return null;
    if (s.portal && !s.portal.portes) {
      const porta = { x: s.portal.x, y: s.portal.y, a: camins(s)[0], dona: null, dins: s.portal.dins };
      Object.assign(s.portal, porta, { portes: [porta] });
    }
    s.grau = clamp(Math.round(s.grau) || 0, 0, MAX_GRAU);
    s.fons = nivellFons(s.un, s.grau, s.fons);
    s.ulti.te = s.ulti.te.filter((u) => ULTIS[u.id]);
    if (!s.ulti.te.some((u) => u.id === s.ulti.id)) Object.assign(s.ulti, { id: s.ulti.te.length ? s.ulti.te[0].id : null, ara: null });
    s.boss = (cap && s.foes.find((e) => e.id === cap)) || null;
    s.hero.snare = s.hero.snare || 0;
    s.hero.kx = s.hero.kx || 0;
    s.hero.ky = s.hero.ky || 0;
    // Abans de les fusions noves, tant era quin dels dos anés al davant
    for (const a of s.slots) if (a.ids.length > 1) a.ids = ordena(a.ids);
    // Abans de les rareses, cada nivell passat el 3 era un quart més de mal
    for (const a of s.slots) if (a.mes && !a.m) a.m = Object.fromEntries(a.ids.filter((id) => !defOf(id).tal).map((id) => [id, { dmg: 0.25 * a.mes }]));
    if (s.mercat.ara) s.mercat.ara.gen = s.mercat.ara.gen && s.mercat.ara.gen.filter((o) => (o.k !== 'puja' && o.k !== 'nou') || o.rar !== undefined);
    stats(s);
    entorn(s, true);
    for (const l of s.lamps) for (const c of s.coses) if (vora(c, l.x, l.y).d < 12) c.trencada = true; // una nit d'abans que hi hagués coses al camp
    return s;
  } catch (_) {
    return null;
  }
}

const FR = far({ hurt, spawn, pick });
const MC = minicaps({ near, hurt, encerta, aparta, trenca, vora, planta: (...a) => GD.planta(...a), surten: (s, x, y) => brota(s, deTerra(s), x, y) });
const CP = caps({ near, encerta, trenca, vora, aparta, companyia });
const VL = vila({ near, hitHero, spawn, seen, trenca, vora, CP });
const GD = geoda({ near, hurt, hitHero, encerta, seen, trenca, vora, gem, pick, espai, ocupat: CP.ocupat });
const TX = trets({ near, hurt, closest, seen, blast, shot, tq, creix, gem, glaca, heal, stats, or: (s, n) => TR.or(s, n) });
const RE = reaccions({ near, hurt, closest, seen, heal, or: (s, n) => TR.or(s, n), quan: (s, id, n) => FU.quan(s, id, n) });
const atzar = (s, a, b) => rng(Math.floor(hash(s.seed, a, b) * 4294967296));
const TR = troballes({ near, hurt, closest, heal, blast, stats, forca, atzar });
const GI = ginys({ near, hurt, blast, closest, colla, shot, ready, hold });
Object.assign(ACTS, GI.ACTS);
const FU = fosos({ giny: GI, near, hurt, closest, seen, heal, blast, zap, comet, shot, gem, cuca, pick, stats, forca, segD, esclofolla, abelles, olibes, canvia: PU.canvia, or: (s, n) => TR.or(s, n), escuda: (s, a, dt) => ACTS.escut(s, a, s.q.escut, 2, 1, dt) });
const EQ = equips({ near, hurt, blast, forca });
const SO = arena({ arriben, cofre: (s, id, x, y) => (s.tro.fix.push({ id, x, y }), s.cofres.push({ id, x, y, obert: false })) });
const SL = masmorra({ clar, atzar, blast, spawn, vora: edge, mix: (s) => draft(s, NITS[s.nit].etapes[etapa(s)].mix) });
const TQ = tranquils({ spawn, clar, atzar, duresaFort, queda, grapat, or: (s, n) => TR.or(s, n), cofre: cofrePremi });
// En deixa un a tocar (per a proves)
export const posaTranquil = (s, x, y) => TQ.posa(s, [x, y]);
export const posaCofreCalma = (s, x, y, n) => cofrePremi(s, 'calma_prova', x, y, n);
const UL = ultis({ near, hurt, seen, or: (s, n) => TR.or(s, n), atzar });
const buida = (s, x, y, r) => {
  for (const c of s.coses) if (!c.trencada && vora(c, x, y).d < r) (c.trencada = true), s.broken.add(c.id);
};
const IN = indrets({ near, hurt, spawn, clar, buida, stats, duresaFort, atzar, agafa: (s, id) => TR.agafa(s, id), cofre: (s, id, x, y) => cofrePremi(s, id, x, y) });
// El cofre que deixa la pedra: no es paga i no hi ha res de comú. safirs: el del monstre tranquil, que els porta en lloc d'una troballa
function cofrePremi(s, id, x, y, safirs = 0) {
  const c = { id, x, y, premi: true, t: s.t, ...(safirs && { safirs }) };
  s.tro.fix.push(c);
  s.cofres.push({ ...c, obert: false });
}
// Obre el cofre del camp que toca i es queda el que hi ha a dins
export function obreCofre(s) {
  EQ.obre(s);
  FU.quan(s, 'pota');
  return TR.treu(s);
}
// L'altar que espera que es triï: les tres troballes que dona, el que costa endur-se-les totes i quedar-se'n una (o totes, si no se'n diu cap)
export const ofertes = (s) => IN.ofertes(s);
export const preuTotes = (s) => IN.preuTotes(s);
export const triaAltar = (s, id) => IN.tria(s, id);
// Hi posa un lloc, o hi deixa una de les coses que cauen, on es digui (per a proves)
export const posaIndret = (s, k, x, y) => IN.posa(s, k, x, y);
export const deixaCaure = (s, k, x, y) => IN.deixa(s, x, y, k);
// Es queda una troballa (per a proves)
export const troba = (s, id) => TR.agafa(s, id);
// La ulti: les que es poden triar, quedar-se'n una, posar-ne una altra de les que es tenen i llançar-la
export const ofertesUlti = (s) => UL.ofertes(s);
export const triaUlti = (s, id) => UL.tria(s, id);
export const posaUlti = (s, id) => UL.posa(s, id);
export function llancaUlti(s) {
  const fet = UL.llanca(s);
  if (fet) EQ.llanca(s);
  return fet;
}
// En dona una, ja carregada (per a proves i mostres)
export function donaUlti(s, id, lvl = 1) {
  if (!ULTIS[id]) return;
  s.ulti.te = [...s.ulti.te.filter((u) => u.id !== id), { id, lvl: clamp(lvl, 1, 3) }];
  Object.assign(s.ulti, { id, c: 1 });
}

// ---------- Un pas ----------

const QUIET = { on: false, x: 0, y: 0 };

// ---------- Les mostres ----------

// El camp d'una mostra: el mateix combat, petit i net, perquè es vegi què fa un sol artefacte (vegeu eixam-mostra.js). a: el que ja se'n porta, si se'n
// porta; o: la targeta que hi puja. toquen: si els enemics poden ferir l'heroi, pels que responen quan els toquen (l'heroi no en cau mai)
export function creaMostra({ nit, hero, power = 1, view, seed = 1, a = null, o = null, toquen = false, tomba = COPS_MOSTRA }) {
  const s = create({ seed, nit: NITS[nit].sol ? RUTA[0] : nit, hero, power, view, calma: 1 });
  Object.assign(s, { calma: 0, slots: [], jars: [], picks: [], lamps: [], coses: [], cofres: [], foes: [], events: [], mostra: { toquen, tomba, cuques: !!a && a.ids.includes('tresor'), cops: new Map() } });
  if (a) s.slots.push({ ...slot([...a.ids], a.lvl, a.own), mes: a.mes || 0, m: structuredClone(a.m || {}) });
  if (o) puja(s, o);
  // Els que triguen molt entre l'un i l'altre no fan esperar: el primer surt de seguida
  for (const q of s.slots) for (const id of q.ids) if (GINY[id] && GINY[id].T) q.cd[id] = 0.4;
  stats(s);
  return s;
}

// Un pas d'una mostra: camina, ataca i li venen enemics, però no corre cap rellotge ni passa res més. Els enemics cauen al tercer cop, facin el mal que facin
export const COPS_MOSTRA = 3;
export function pasMostra(s, inp, dt = DT) {
  const { cops } = s.mostra;
  s.t += dt;
  s.hero.hp = s.hero.maxHp;
  s.load = 0; // sense molinet, que el fan tots: aquí només s'hi ha de veure el que fa aquest
  index(s);
  if (inp.ulti) (s.ulti.c = 1), UL.llanca(s); // sempre a punt
  walk(s, inp, dt);
  escombra(s, dt);
  acts(s, dt);
  if (s.mostra.cuques) {
    // La Butxaca sense fons només dispara quan es recull una cuca: n'hi ha d'haver
    while (s.gems.length < 9) {
      const an = s.rnd() * TAU;
      const d = 26 + s.rnd() * 40;
      s.gems.push({ x: s.hero.x + Math.cos(an) * d, y: s.hero.y + Math.sin(an) * d, v: 1, sp: 0, on: false });
    }
    gems(s, dt);
    s.xp = 0;
  } else s.gems.length = 0;
  flying(s, dt);
  RE.pas(s, dt);
  FU.pas(s, dt);
  UL.pas(s, dt);
  foes(s, dt);
  for (const e of s.foes) {
    if (e.dead) {
      cops.delete(e.id);
      continue;
    }
    const c = cops.get(e.id);
    if (!c) {
      if (s.mostra.tomba === 1) e.hp = Math.min(e.hp, 0.01);
      cops.set(e.id, { hp: e.hp, n: 0 });
    }
    else if (e.hp < c.hp) {
      if (++c.n >= s.mostra.tomba - 1) e.hp = Math.min(e.hp, 0.01);
      c.hp = e.hp;
    }
  }
  s.picks.length = 0;
  if (s.foes.some((e) => e.dead)) s.foes = s.foes.filter((e) => !e.dead);
}
// Hi fa entrar un enemic. hp: la vida que té; com que cau al tercer cop, només cal que sigui prou
export const entraMostra = (s, type, x, y, hp = 1e7) => spawn(s, type, x, y, { force: true, hpk: hp / FOES[type].hp });

export function step(s, inp, dt = DT) {
  // Un pas de zero segons (dos fotogrames a la mateixa hora) no mou res; i les velocitats que es treuen del que s'ha avançat serien 0 / 0
  if (s.phase === 'mort' || s.phase === 'fi' || !(dt > 0)) return;
  if (s.calma > 0) {
    // El rellotge no corre ni ve ningú fins que l'heroi arrenca a caminar
    index(s);
    walk(s, inp, dt);
    escombra(s, dt);
    acts(s, dt);
    s.calma = s.hero.walk ? 0 : Math.max(0, s.calma - dt);
    if (!s.calma) s.clock.spawn = 5;
    return;
  }
  s.t += dt;
  if (s.phase === 'passa') {
    creua(s, dt);
    inp = QUIET;
  } else rellotge(s, dt);
  if (s.sala) SL.pas(s, dt);
  if (s.sorra) SO.pas(s, dt);
  if (s.far) FR.pas(s, dt, G(s).cap * VIATGE.capgraus[s.mapa][s.grau] * vidaIdols(s));
  if (s.phase === 'alba' && s.un && (s.clock.fi -= dt) <= 0) {
    s.phase = 'fi';
    s.events.push({ t: 'guanyada' });
  }
  if (s.phase === 'fi') return;
  TQ.pas(s, dt);
  index(s);
  if (inp.ulti && UL.llanca(s)) EQ.llanca(s);
  walk(s, inp, dt);
  encara(s, dt);
  escombra(s, dt);
  acts(s, dt);
  tret(s, dt);
  flying(s, dt);
  RE.pas(s, dt);
  FU.pas(s, dt);
  UL.pas(s, dt);
  foes(s, dt);
  volten(s, dt);
  dangers(s, aturat(s) ? dt * CAIGUDES.temps.cap : dt);
  fang(s, dt);
  gems(s, dt);
  entorn(s);
  GR.pas(s, dt);
  smash(s);
  GD.pas(s, dt);
  lamps(s, dt);
  portal(s, dt);
  director(s, dt);
  fets(s, dt);
  mercader(s, dt);
  IN.pas(s, dt);
  TR.pas(s, dt);
  EQ.pas(s, dt);
  if (s.st.regen && (s.clock.regen += dt) >= s.st.regen) {
    s.clock.regen = 0;
    heal(s, 1);
  }
  if (s.foes.some((e) => e.dead)) s.foes = s.foes.filter((e) => !e.dead);
}
