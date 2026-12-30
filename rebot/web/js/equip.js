// equip.js — l'equipament: les peces que porta l'heroi, el que en surt dels cofres, i com es milloren, es venen i es combinen. Només dades i regles
// (sense DOM). El que fan a la partida és a eixam-equip.js. Cada heroi porta les seves, i només compten a l'Eixam.
//
// Hi ha sis llocs, i a cada un una peça. Una peça té un grau (nou, de poc comú a llegendari) i un nivell, que es puja amb granats fins on deixa el grau.
// Dona la xifra del seu lloc, el tret propi del seu model i, a mesura que puja de grau, cinc coses més, cada una d'un model o d'un element concret.
// Per pujar-la de grau se'n trenquen dues altres del mateix color, de qualsevol lloc (vegeu `combina`).
import { progress } from './missions.js';


// El que poden donar les ratlles de tipus 'st': quina xifra de l'heroi creix (vegeu `stats` a eixam.js) i com es diu. cors: es compta en mitjos cors
export const QUE = {
  dmg: { text: 'Fas un {x} % més de mal.' },
  touch: { text: 'El molinet pica un {x} % més fort.' },
  knock: { text: 'Empenys els enemics un {x} % més lluny.' },
  crit: { text: 'Un {x} % més de cops crítics.' },
  critmes: { text: 'Els crítics fan un {x} % més de mal.' },
  xp: { text: 'Les cuques de llum et donen un {x} % més.' },
  mag: { text: 'Reculls les cuques de llum un {x} % més lluny.' },
  first: { text: 'El primer cop a cada enemic fa un {x} % més de mal.' },
  ferit: { text: 'Amb mitja vida o menys, fas un {x} % més de mal.' },
  gel: { text: 'Fas un {x} % més de mal als enemics glaçats.' },
  fort: { text: 'Fas un {x} % més de mal als enemics forts i als caps.' },
  reac: { text: 'Les reaccions fan un {x} % més de mal.' },
  or: { text: 'Els enemics et donen un {x} % més d’or.' },
  sort: { text: 'Als cofres hi surten coses rares un {x} % més sovint.' },
  cad: { text: 'Els artefactes ataquen un {x} % més de pressa.' },
  area: { text: 'Els artefactes arriben un {x} % més lluny.' },
  spd: { text: 'Camines un {x} % més de pressa.' },
  esq: { text: 'Esquives un {x} % dels cops.' },
  dent: { text: 'La ulti fa un {x} % més de mal.' },
  ulti: { text: 'La ulti es carrega un {x} % més de pressa.' },
  maxHp: { text: 'Tens {x} cors més.', cors: true },
};

// Els graus. c: el color, de 0 a 4 (els que porten un + són del mateix color que el de sota)
export const GRAUS = [
  { name: 'Poc comú', c: 0, max: 5 },
  { name: 'Rar', c: 1, max: 10 },
  { name: 'Rar+', c: 1, max: 15 },
  { name: 'Èlit', c: 2, max: 20 },
  { name: 'Èlit+', c: 2, max: 25 },
  { name: 'Èlit++', c: 2, max: 30 },
  { name: 'Èpic', c: 3, max: 40 },
  { name: 'Èpic+', c: 3, max: 50 },
  { name: 'Llegendari', c: 4, max: 60 },
];
export const COLORS = ['#93c955', '#55a4e6', '#b07be0', '#ec8b3a', '#f3cf57'];
export const colorDe = (r) => COLORS[GRAUS[r].c];
export const mesos = (r) => r - GRAUS.findIndex((g) => g.c === GRAUS[r].c); // quants + porta
export const ULTIM = GRAUS.length - 1;
// A quin grau s'obre cada una de les cinc ratlles. L'última no diu què és fins que s'obre
export const OBRE = [1, 3, 6, 7, 8];
export const AMAGADA = 4;
// El nivell del tret propi, segons el grau
export const TRET = [1, 2, 2, 3, 4, 5, 6, 7, 8];

// stat: què dona el lloc. curt: el mateix, on no hi cap. v: quant, a cada grau. pas: el que hi suma cada nivell. mig: es compta en mitjos cors, i en
// suma un cada tants nivells; si no, en tant per cent
export const LLOCS = {
  casc: { name: 'Casc', stat: 'Abast', v: [3, 5, 6, 8, 9, 10, 12, 14, 17], pas: 0.15 },
  cuirassa: { name: 'Cuirassa', stat: 'Cors', v: [1, 1, 2, 2, 2, 3, 3, 4, 5], pas: 1 / 10, mig: true },
  guants: { name: 'Guants', stat: 'Mal', v: [8, 14, 20, 28, 38, 50, 66, 86, 110], pas: 1 },
  botes: { name: 'Botes', stat: 'Velocitat', v: [2, 3, 3.5, 4, 4.5, 5, 6, 7, 8], pas: 0.05 },
  anell: { name: 'Anell', stat: 'Crítics', v: [2, 3, 4, 5, 6, 7, 8, 10, 12], pas: 0.1 },
  amulet: { name: 'Amulet', stat: 'Càrrega de la ulti', curt: 'Ulti', v: [6, 9, 11, 14, 16, 18, 22, 26, 32], pas: 0.4 },
};
export const LLOC_IDS = Object.keys(LLOCS);

// Una part que creix cada cop menys: p, 2p… però sense passar mai de tot
const part = (p, n) => Math.round(1000 * (1 - 1 / (1 + p * n))) / 10;
const cada = (T, k) => (n) => Math.round(T / (1 + k * (n - 1)));

// Els vint-i-quatre models. tret i x(n): el tret propi, i la seva xifra al nivell n; el porta sempre, i creix amb el grau (vegeu TRET).
// mes: les cinc ratlles que s'obren amb el grau (vegeu OBRE). ['mal', artefacte, %], ['cad', artefacte, %], ['mena', element, %] o ['st', què, quant]
export const PECES = {
  capell: { lloc: 'casc', name: 'Capell de ferro', tret: 'Cada {x} segons, para un cop sencer.', x: cada(150, 0.25),
    mes: [['mal', 'escut', 15], ['st', 'touch', 10], ['mal', 'martell', 20], ['cad', 'escut', 20], ['st', 'dmg', 12]] },
  corb: { lloc: 'casc', name: 'Caputxa de corb', tret: 'Els crítics fan un {x} % més de mal.', x: (n) => 9 * n,
    mes: [['mal', 'oliba', 15], ['st', 'crit', 3], ['mal', 'ganivet', 20], ['cad', 'oliba', 20], ['st', 'critmes', 40]] },
  barretina: { lloc: 'casc', name: 'Barretina', tret: 'Les cuques de llum et donen un {x} % més.', x: (n) => 3 * n,
    mes: [['mal', 'fona', 15], ['st', 'mag', 15], ['mal', 'baldufa', 20], ['cad', 'fona', 20], ['st', 'xp', 20]] },
  roses: { lloc: 'casc', name: 'Corona de roses seques', tret: 'Qui et toca es punxa: {x} de mal.', x: (n) => 14 * n,
    mes: [['mal', 'rusc', 15], ['mena', 'veri', 10], ['mal', 'orbes', 20], ['cad', 'rusc', 20], ['mena', 'veri', 40]] },

  pitral: { lloc: 'cuirassa', name: 'Pitral reblat', tret: 'Quan et toquen, no et poden tornar a tocar durant {x} dècimes més.', x: (n) => 0.5 + 0.5 * n,
    mes: [['mal', 'martell', 15], ['st', 'knock', 20], ['mal', 'escut', 20], ['cad', 'martell', 20], ['st', 'maxHp', 3]] },
  llop: { lloc: 'cuirassa', name: 'Pell de llop', tret: 'Amb mitja vida o menys, fas un {x} % més de mal.', x: (n) => 6 * n,
    mes: [['mal', 'tall', 15], ['st', 'first', 10], ['mal', 'ganivet', 20], ['cad', 'tall', 20], ['st', 'ferit', 30]] },
  davantal: { lloc: 'cuirassa', name: 'Davantal de ferrer', tret: 'Quan et toquen, esclates en flames: {x} de mal al teu voltant.', x: (n) => 40 * n,
    mes: [['mal', 'oli', 15], ['mena', 'foc', 10], ['mal', 'polvora', 20], ['cad', 'oli', 20], ['mena', 'foc', 40]] },
  molsa: { lloc: 'cuirassa', name: 'Capa de molsa', tret: 'Recuperes mig cor cada {x} segons.', x: cada(200, 0.22),
    mes: [['mal', 'orbes', 15], ['st', 'mag', 15], ['mal', 'rusc', 20], ['cad', 'fantasma', 20], ['st', 'maxHp', 3]] },

  ferro: { lloc: 'guants', name: 'Guantellets de ferro', tret: 'Fas un {x} % més de mal als enemics forts i als caps.', x: (n) => 4 * n,
    mes: [['mal', 'martell', 15], ['st', 'knock', 20], ['mal', 'tro', 20], ['cad', 'martell', 20], ['st', 'fort', 25]] },
  lladre: { lloc: 'guants', name: 'Guants de lladre', tret: 'Els enemics et donen un {x} % més d’or.', x: (n) => 4 * n,
    mes: [['mal', 'ganivet', 15], ['st', 'critmes', 10], ['mal', 'fona', 20], ['cad', 'ganivet', 20], ['st', 'sort', 40]] },
  os: { lloc: 'guants', name: 'Urpes d’os', tret: 'Els artefactes ataquen un {x} % més de pressa.', x: (n) => 2 * n,
    mes: [['mal', 'fantasma', 15], ['st', 'dmg', 4], ['mal', 'orbes', 20], ['cad', 'fantasma', 20], ['st', 'cad', 12]] },
  brasa: { lloc: 'guants', name: 'Manyopla de brasa', tret: 'Un {x} % dels enemics morts exploten.', x: (n) => part(0.035, n),
    mes: [['mal', 'polvora', 15], ['mena', 'foc', 10], ['mal', 'encenser', 20], ['cad', 'polvora', 20], ['st', 'area', 20]] },

  espardenyes: { lloc: 'botes', name: 'Espardenyes', tret: 'Reculls les cuques de llum un {x} % més lluny.', x: (n) => 9 * n,
    mes: [['mal', 'baldufa', 15], ['st', 'spd', 2], ['mal', 'fona', 20], ['cad', 'baldufa', 20], ['st', 'spd', 10]] },
  follet: { lloc: 'botes', name: 'Botes de follet', tret: 'Esquives un {x} % dels cops.', x: (n) => part(0.018, n),
    mes: [['mal', 'fantasma', 15], ['st', 'spd', 2], ['mal', 'espurna', 20], ['cad', 'fantasma', 20], ['st', 'esq', 10]] },
  esclops: { lloc: 'botes', name: 'Esclops', tret: 'De tant en tant, una trepitjada fa {x} de mal al teu voltant.', x: (n) => 10 + 8 * n,
    mes: [['mal', 'tro', 15], ['st', 'knock', 20], ['mal', 'martell', 20], ['cad', 'tro', 20], ['st', 'area', 20]] },
  llegues: { lloc: 'botes', name: 'Botes de set llegües', tret: 'En obrir un cofre, corres molt més durant {x} segons.', x: (n) => 1 + n,
    mes: [['mal', 'cometa', 15], ['st', 'spd', 2], ['mal', 'oliba', 20], ['cad', 'cometa', 20], ['st', 'or', 30]] },

  serp: { lloc: 'anell', name: 'Anell de la serp', tret: 'Un {x} % dels cops enverinen.', x: (n) => part(0.03, n),
    mes: [['mal', 'rusc', 15], ['mena', 'veri', 10], ['mal', 'tall', 20], ['cad', 'rusc', 20], ['mena', 'veri', 40]] },
  neu: { lloc: 'anell', name: 'Anell de neu', tret: 'Un {x} % dels cops glacen l’enemic un segon.', x: (n) => part(0.012, n),
    mes: [['mal', 'cometa', 15], ['st', 'gel', 15], ['mal', 'carambell', 20], ['cad', 'cometa', 20], ['st', 'gel', 50]] },
  trevol: { lloc: 'anell', name: 'Anell de trèvol', tret: 'Als cofres hi surten coses rares un {x} % més sovint.', x: (n) => 5 * n,
    mes: [['mal', 'baldufa', 15], ['st', 'crit', 3], ['mal', 'ganivet', 20], ['cad', 'baldufa', 20], ['st', 'crit', 10]] },
  calavera: { lloc: 'anell', name: 'Anell de la calavera', tret: 'Els enemics que queden amb menys d’un {x} % de la vida cauen.', x: (n) => 2 * n,
    mes: [['mal', 'orbes', 15], ['st', 'first', 10], ['mal', 'fantasma', 20], ['cad', 'oliba', 20], ['st', 'first', 60]] },

  dent: { lloc: 'amulet', name: 'Dent de drac', tret: 'La ulti fa un {x} % més de mal.', x: (n) => 6 * n,
    mes: [['mal', 'encenser', 15], ['mena', 'foc', 10], ['mal', 'oli', 20], ['cad', 'encenser', 20], ['st', 'dent', 40]] },
  lluna: { lloc: 'amulet', name: 'Medalló de lluna', tret: 'Cada {x} enemics morts, cau una llàgrima de lluna.', x: cada(45, 0.3),
    mes: [['mal', 'espurna', 15], ['mena', 'glac', 10], ['mal', 'cometa', 20], ['cad', 'espurna', 20], ['st', 'ulti', 40]] },
  campaneta: { lloc: 'amulet', name: 'Campaneta de plata', tret: 'Quan llances la ulti, res no et toca durant {x} segons.', x: (n) => 1 + 0.5 * n,
    mes: [['mal', 'tro', 15], ['mena', 'llamp', 10], ['mal', 'espurna', 20], ['cad', 'tro', 20], ['mena', 'llamp', 40]] },
  corall: { lloc: 'amulet', name: 'Branca de corall', tret: 'Un cop per partida, t’aixeques amb un {x} % de la vida.', x: (n) => 20 + 5 * n,
    mes: [['mal', 'carambell', 15], ['mena', 'glac', 10], ['mal', 'cometa', 20], ['cad', 'carambell', 20], ['st', 'reac', 40]] },
};
export const PECA_IDS = Object.keys(PECES);
export const MODELS = Object.fromEntries(LLOC_IDS.map((l) => [l, PECA_IDS.filter((id) => PECES[id].lloc === l)]));
export const iconaDe = (m) => `eq_${m}`;

export const MAX_PECES = 100; // les que hi caben, sense comptar les que porta algun heroi; si en surt una altra, es ven sola
export const VEN = [10, 25, 45, 75, 125, 180, 275, 500, 900]; // granats que dona una peça de cada grau, sense comptar-hi els que s'hi han posat
const PREU = { base: 50, mes: 15 }; // el que costa el primer nivell, i com puja: els deu primers valen 1.175 granats; els seixanta, uns 29.500

// Què surt de cada cofre: la probabilitat de cada grau, en tants per cent. Els bons (vegeu cofres.js) en tenen una per nivell
export const SURT = { fusta: [86, 13.5, 0, 0.5], ferro: [70, 28, 0, 2] };
export const NIVELLS = [
  [70, 26, 0, 3.7, 0, 0, 0.3], [68, 27, 0, 4.6, 0, 0, 0.4], [66, 28, 0, 5.4, 0, 0, 0.6], [63.5, 29.2, 0, 6.5, 0, 0, 0.8],
  [61, 30.3, 0, 7.6, 0, 0, 1.1], [58, 31.7, 0, 8.9, 0, 0, 1.4], [55, 33, 0, 10.2, 0, 0, 1.8], [52, 34, 0, 11.7, 0, 0, 2.3],
];
export const pesos = (id, nivell = 1) => SURT[id] || NIVELLS[nivell - 1];

// ---------- Una peça ----------
// { i: número propi, m: model, r: grau, l: nivell, b: 1 si està bloquejada (ni es ven ni es trenca) }

export const llocDe = (p) => PECES[p.m].lloc;
export const xifraTret = (m, n) => PECES[m].x(n);
export const nivellTret = (p) => TRET[p.r];
export const sostre = (p) => GRAUS[p.r].max;
// La xifra del lloc, amb un decimal com a molt
export function valor(p, l = p.l) {
  const d = LLOCS[llocDe(p)];
  return d.mig ? d.v[p.r] + Math.floor(l * d.pas + 1e-9) : Math.round(10 * (d.v[p.r] + l * d.pas)) / 10;
}
// Les cinc ratlles: { q: què fa, r: a quin grau s'obre, obert, amagada }
export const ratlles = (p) => PECES[p.m].mes.map((q, k) => ({ q, r: OBRE[k], obert: p.r >= OBRE[k], amagada: k === AMAGADA && p.r < OBRE[k] }));

export const nova = (m, r = 0, l = 0) => ({ m, r, l });
// La peça que surt d'un cofre. nivell: el dels bons. lloc: si ha de ser d'un lloc del cos concret
export function deCofre(id, rnd = Math.random, nivell = 1, lloc = null) {
  const w = pesos(id, nivell);
  let k = rnd() * w.reduce((a, b) => a + b, 0);
  let r = 0;
  while (r < w.length - 1 && (k -= w[r]) > 0) r++;
  const L = lloc ? MODELS[lloc] : PECA_IDS;
  return nova(L[Math.floor(rnd() * L.length)], r);
}

// ---------- El desat ----------
// save.equip = { n: l'últim número donat, peces: [peça…], posat: { heroi: { lloc: número } } }
// El que porta un heroi és seu: cap altre no ho pot fer servir fins que se li treu. Si no es diu quin heroi, el que juga ara

export const buit = () => ({ n: 0, peces: [], posat: {} });
export const peca = (save, i) => save.equip.peces.find((p) => p.i === i) || null;
export const duu = (save, heroi = save.hero) => save.equip.posat[heroi] || {};
export const posada = (save, lloc, heroi = save.hero) => (duu(save, heroi)[lloc] ? peca(save, duu(save, heroi)[lloc]) : null);
// Quin heroi la porta, si la porta algú; si la porta el d'ara; i si la pot fer servir: seva o de ningú
export const quiDuu = (save, p) => Object.keys(save.equip.posat).find((h) => save.equip.posat[h][llocDe(p)] === p.i) || null;
export const duta = (save, p) => quiDuu(save, p) !== null;
export const seva = (save, p) => duu(save)[llocDe(p)] === p.i;
export const aMa = (save, p) => seva(save, p) || !duta(save, p);
export const lliures = (save) => save.equip.peces.filter((p) => !duta(save, p));

// Hi entra una peça. Si no n'hi cap cap més, es ven. Si el seu lloc és buit, ja queda posada. Retorna { peca, posada, granats }
export function guarda(save, p) {
  if (lliures(save).length >= MAX_PECES) {
    save.granats += VEN[p.r];
    return { peca: p, posada: false, granats: VEN[p.r] };
  }
  const q = { i: ++save.equip.n, m: p.m, r: p.r, l: p.l || 0 };
  save.equip.peces.push(q);
  const lloc = llocDe(q);
  const lliure = !posada(save, lloc);
  if (lliure) posa(save, q.i);
  return { peca: q, posada: lliure, granats: 0 };
}
// La posa a un heroi. Si la portava un altre, la hi treu
export function posa(save, i, heroi = save.hero) {
  const p = peca(save, i);
  if (!p) return false;
  const lloc = llocDe(p);
  const abans = quiDuu(save, p);
  if (abans && abans !== heroi) treu(save, lloc, abans);
  save.equip.posat[heroi] = { ...duu(save, heroi), [lloc]: i };
  return true;
}
export function treu(save, lloc, heroi = save.hero) {
  const D = duu(save, heroi);
  if (!D[lloc]) return false;
  delete D[lloc];
  if (!Object.keys(D).length) delete save.equip.posat[heroi];
  return true;
}
export function bloqueja(save, i) {
  const p = peca(save, i);
  if (!p) return false;
  if (p.b) delete p.b;
  else p.b = 1;
  return !!p.b;
}

// ---------- Millorar i vendre ----------

// El que costa passar del nivell l al següent, i el que s'ha pagat fins al nivell l
export const preuNivell = (l) => PREU.base + l * PREU.mes;
export function posat(l) {
  let n = 0;
  for (let k = 0; k < l; k++) n += preuNivell(k);
  return n;
}
// El que costa pujar-la n nivells (o els que hi càpiguen): { n, preu }
export function costMillora(p, n = 1) {
  const m = Math.max(0, Math.min(n, sostre(p) - p.l));
  return { n: m, preu: posat(p.l + m) - posat(p.l) };
}
// Puja-la n nivells, o cap si no hi ha prou granats per a tots. Retorna quants n'ha pujat
export function millora(save, i, n = 1) {
  const p = peca(save, i);
  if (!p) return 0;
  const c = costMillora(p, n);
  if (!c.n || save.granats < c.preu) return 0;
  save.granats -= c.preu;
  p.l += c.n;
  progress(save, { puja: 1, peca: 1 });
  return c.n;
}
// El que en donen: el del seu grau, i tot el que s'hi ha posat
export const preuVenda = (p) => VEN[p.r] + posat(p.l);
function trenca(save, p) {
  const qui = quiDuu(save, p);
  if (qui) treu(save, llocDe(p), qui);
  save.equip.peces = save.equip.peces.filter((q) => q !== p);
}
// Ven una peça. Retorna els granats que en surten; una de bloquejada, o que porta un altre heroi, no es ven
export function ven(save, i) {
  const p = peca(save, i);
  if (!p || p.b || !aMa(save, p)) return 0;
  const n = preuVenda(p);
  trenca(save, p);
  save.granats += n;
  return n;
}

// ---------- Combinar ----------

// Les que es poden trencar per pujar-ne una de grau: del mateix color, de qualsevol lloc, ni posades ni bloquejades. Les que valen menys, primer
export const materials = (save, p) => (p.r >= ULTIM ? [] : save.equip.peces.filter((q) => q !== p && !q.b && !duta(save, q) && GRAUS[q.r].c === GRAUS[p.r].c).sort((a, b) => a.r - b.r || a.l - b.l || a.i - b.i));
export const CALEN = 2;
export const potPujar = (save, p) => materials(save, p).length >= CALEN;
// Com quedarà
export const pujada = (p) => ({ ...p, r: p.r + 1 });
// Puja la peça trencant les dues de L. Els granats que s'hi havien posat tornen. Retorna { peca, granats }, o null si no es pot
export function combina(save, i, L) {
  const c = ajunta(save, i, L);
  if (c) progress(save, { combina: 1 });
  return c;
}
function ajunta(save, i, L) {
  const p = peca(save, i);
  if (!p) return null;
  const M = materials(save, p);
  const D = [...new Set(L)].map((k) => M.find((q) => q.i === k));
  if (D.length !== CALEN || D.includes(undefined)) return null;
  let granats = 0;
  for (const q of D) {
    granats += posat(q.l);
    trenca(save, q);
  }
  save.granats += granats;
  p.r++;
  return { peca: p, granats };
}
// Combina tot sol les que es pugui, de les petites a les grans, fins al grau `fins`. Puja abans les que es porten i les de més nivell; les que porta un
// altre heroi, no les toca.
// Retorna { n: quantes n'ha pujat, granats, peces: les que han pujat i encara hi són }
export function deCop(save, fins) {
  const r = tots(save, fins);
  if (r.n) progress(save, { combina: r.n });
  return r;
}
function tots(save, fins) {
  const out = { n: 0, granats: 0, peces: new Set() };
  for (let r = 0; r < Math.min(fins, ULTIM); r++) {
    for (;;) {
      const p = save.equip.peces.filter((q) => q.r === r && aMa(save, q) && potPujar(save, q)).sort((a, b) => seva(save, b) - seva(save, a) || b.l - a.l || (b.b || 0) - (a.b || 0) || a.i - b.i)[0];
      if (!p) break;
      const c = ajunta(save, p.i, materials(save, p).slice(0, CALEN).map((q) => q.i));
      out.n++;
      out.granats += c.granats;
      out.peces.add(p.i);
    }
  }
  out.peces = [...out.peces].map((i) => peca(save, i)).filter(Boolean);
  return out;
}

// Què passaria si es combinés tot fins al grau `fins`, sense tocar res: { n: pujades, trencades, granats }
export function provaDeCop(save, fins) {
  const c = JSON.parse(JSON.stringify({ granats: 0, hero: save.hero, equip: save.equip }));
  const { n, granats } = tots(c, fins);
  return { n, trencades: n * CALEN, granats };
}
// Les que es poden vendre de cop: ni posades ni bloquejades
export const venal = (save, p) => !p.b && !duta(save, p);
// Ven una colla de peces. Retorna els granats
export const venTot = (save, L) => L.reduce((n, i) => n + ven(save, i), 0);

// La millor de cada lloc, de les que l'heroi pot fer servir: la de més grau i, amb el mateix, la de més nivell; si encara n'hi ha més d'una, la que ja es porta, o la més nova
export function millor(save, lloc) {
  let b = null;
  for (const p of save.equip.peces) if (llocDe(p) === lloc && aMa(save, p) && (!b || p.r > b.r || (p.r === b.r && (p.l > b.l || (p.l === b.l && !seva(save, b)))))) b = p;
  return b;
}
export const potMillorar = (save) => LLOC_IDS.filter((l) => {
  const b = millor(save, l);
  return b && !seva(save, b);
});
export function posaMillor(save) {
  const L = potMillorar(save);
  for (const l of L) posa(save, millor(save, l).i);
  return L;
}
// La primera que ara mateix es pot pujar de grau: de les que es porten, la de menys grau; si no, qualsevol
export function perPujar(save) {
  const L = save.equip.peces.filter((p) => aMa(save, p) && potPujar(save, p));
  return L.sort((a, b) => seva(save, b) - seva(save, a) || a.r - b.r || b.l - a.l)[0] || null;
}

// Tot el que porta un heroi, o null si no porta res:
// { abast, cors (mitjos), mal, velocitat, critics, ulti,
//   trets: { model: nivell }, mes: { què: quant }, art: { artefacte: { mal, cad } }, mena: { element: % }, peces: [[model, grau, nivell]…] }
const CLAU = { casc: 'abast', cuirassa: 'cors', guants: 'mal', botes: 'velocitat', anell: 'critics', amulet: 'ulti' };
export function sumari(save, heroi = save.hero) {
  const out = { abast: 0, cors: 0, mal: 0, velocitat: 0, critics: 0, ulti: 0, trets: {}, mes: {}, art: {}, mena: {}, peces: [] };
  for (const l of LLOC_IDS) {
    const p = posada(save, l, heroi);
    if (!p) continue;
    out[CLAU[l]] = valor(p);
    out.peces.push([p.m, p.r, p.l]);
    out.trets[p.m] = nivellTret(p);
    for (const { q, obert } of ratlles(p)) {
      if (!obert) continue;
      const [k, de, n] = q;
      if (k === 'st') out.mes[de] = (out.mes[de] || 0) + n;
      else if (k === 'mena') out.mena[de] = (out.mena[de] || 0) + n;
      else (out.art[de] = out.art[de] || { mal: 0, cad: 0 })[k] += n;
    }
  }
  return out.peces.length ? out : null;
}

// Repara la part del desat que és d'aquest fitxer. Fins a la 0.083 hi havia quatre rareses i cada peça portava una llista de trets (t). Fins a la 0.101,
// el que es portava valia per a tots els herois: es queda amb el que jugava
const ABANS = [0, 1, 3, 6];
export function normalitza(s, raw, num) {
  s.equip = buit();
  const E = raw.equip;
  if (!E || typeof E !== 'object' || !Array.isArray(E.peces)) return;
  const vist = new Set();
  for (const p of E.peces.slice(0, MAX_PECES + LLOC_IDS.length * s.heroes.length)) {
    if (!p || !PECES[p.m] || !(num(p.i) > 0) || vist.has(p.i)) continue;
    const r = Array.isArray(p.t) ? ABANS[p.r] : p.r;
    if (!Number.isInteger(r) || r < 0 || r > ULTIM) continue;
    vist.add(p.i);
    const q = { i: p.i, m: p.m, r, l: Math.min(Math.max(0, Math.floor(num(p.l))), GRAUS[r].max) };
    if (p.b) q.b = 1;
    s.equip.peces.push(q);
  }
  s.equip.n = Math.max(num(E.n), 0, ...vist);
  const P = E.posat && typeof E.posat === 'object' ? E.posat : {};
  const D = LLOC_IDS.some((l) => num(P[l])) ? { [s.hero]: P } : P;
  for (const h of s.heroes) for (const l of LLOC_IDS) {
    const p = D[h] && typeof D[h] === 'object' && peca(s, D[h][l]);
    if (p && llocDe(p) === l && !duta(s, p)) posa(s, p.i, h);
  }
}
// Per a proves: tots els llocs amb una peça d'aquest grau i nivell. m: quin model de cada lloc
export function omple(save, r, rnd = Math.random, m = null, l = 0) {
  for (const lloc of LLOC_IDS) posa(save, guarda(save, nova(m === null ? MODELS[lloc][Math.floor(rnd() * 4)] : MODELS[lloc][m], r, Math.min(l, GRAUS[r].max))).peca.i);
}
