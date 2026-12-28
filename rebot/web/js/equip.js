// equip.js — l'equipament: les peces que porta l'heroi, el que en surt dels cofres i com es combinen. Només dades i regles (sense DOM).
// El que fan a la partida és a eixam-equip.js. Val per a tots els herois alhora, i només compta a l'Eixam.
//
// Hi ha sis llocs, i a cada un una peça. La peça dona una xifra fixa, que depèn del lloc i de la raresa, i porta trets: cada model en té un de propi. Dues
// peces del mateix lloc i de la mateixa raresa es combinen, pagant granats, en una de la raresa següent: té la forma de la primera i es queda els trets de
// totes dues. Si les dues porten el mateix tret, a la nova puja de nivell. Per això una peça sempre porta tants nivells de tret com peces comunes hi han
// anat a parar: 1, 2, 4 i 8.
import { RARESES } from './eixam-troballes.js';

export const RARS = RARESES;

// stat: què dona el lloc. curt: el mateix, on no hi cap. v: quant, a cada raresa. mig: es compta en mitjos cors; si no, en tant per cent
export const LLOCS = {
  casc: { name: 'Casc', stat: 'Abast', v: [3, 5, 8, 11], fem: false },
  cuirassa: { name: 'Cuirassa', stat: 'Cors', v: [1, 2, 3, 4], mig: true, fem: true },
  guants: { name: 'Guants', stat: 'Mal', v: [4, 7, 10, 14] },
  botes: { name: 'Botes', stat: 'Velocitat', v: [2, 4, 5, 7] },
  anell: { name: 'Anell', stat: 'Crítics', v: [2, 4, 6, 9] },
  amulet: { name: 'Amulet', stat: 'Càrrega de la ulti', curt: 'Ulti', v: [6, 10, 16, 24] },
};
export const LLOC_IDS = Object.keys(LLOCS);

// Una part que creix cada cop menys: p, 2p… però sense passar mai de tot
const part = (p, n) => Math.round(1000 * (1 - 1 / (1 + p * n))) / 10;
const cada = (T, k) => (n) => Math.round(T / (1 + k * (n - 1)));

// Els vint-i-quatre models. x(n): la xifra del tret al nivell n. cors: la xifra es llegeix en cors
export const PECES = {
  capell: { lloc: 'casc', name: 'Capell de ferro', tret: 'Cada {x} segons, para un cop sencer.', x: cada(150, 0.25) },
  corb: { lloc: 'casc', name: 'Caputxa de corb', tret: 'Els crítics fan un {x} % més de mal.', x: (n) => 9 * n },
  barretina: { lloc: 'casc', name: 'Barretina', tret: 'Les cuques de llum et donen un {x} % més.', x: (n) => 3 * n },
  roses: { lloc: 'casc', name: 'Corona de roses seques', tret: 'Qui et toca es punxa: {x} de mal.', x: (n) => 14 * n },

  pitral: { lloc: 'cuirassa', name: 'Pitral reblat', tret: 'Quan et toquen, no et poden tornar a tocar durant {x} dècimes més.', x: (n) => 0.5 + 0.5 * n },
  llop: { lloc: 'cuirassa', name: 'Pell de llop', tret: 'Amb mitja vida o menys, fas un {x} % més de mal.', x: (n) => 6 * n },
  davantal: { lloc: 'cuirassa', name: 'Davantal de ferrer', tret: 'Quan et toquen, esclates en flames: {x} de mal al teu voltant.', x: (n) => 40 * n },
  molsa: { lloc: 'cuirassa', name: 'Capa de molsa', tret: 'Recuperes mig cor cada {x} segons.', x: cada(200, 0.22) },

  ferro: { lloc: 'guants', name: 'Guantellets de ferro', tret: 'Fas un {x} % més de mal als enemics forts i als caps.', x: (n) => 4 * n },
  lladre: { lloc: 'guants', name: 'Guants de lladre', tret: 'Els enemics et donen un {x} % més d’or.', x: (n) => 4 * n },
  os: { lloc: 'guants', name: 'Urpes d’os', tret: 'Els artefactes ataquen un {x} % més de pressa.', x: (n) => 2 * n },
  brasa: { lloc: 'guants', name: 'Manyopla de brasa', tret: 'Un {x} % dels enemics morts exploten.', x: (n) => part(0.035, n) },

  espardenyes: { lloc: 'botes', name: 'Espardenyes', tret: 'Reculls les cuques de llum un {x} % més lluny.', x: (n) => 9 * n },
  follet: { lloc: 'botes', name: 'Botes de follet', tret: 'Esquives un {x} % dels cops.', x: (n) => part(0.018, n) },
  esclops: { lloc: 'botes', name: 'Esclops', tret: 'De tant en tant, una trepitjada fa {x} de mal al teu voltant.', x: (n) => 10 + 8 * n },
  llegues: { lloc: 'botes', name: 'Botes de set llegües', tret: 'En obrir un cofre, corres molt més durant {x} segons.', x: (n) => 1 + n },

  serp: { lloc: 'anell', name: 'Anell de la serp', tret: 'Un {x} % dels cops enverinen.', x: (n) => part(0.03, n) },
  neu: { lloc: 'anell', name: 'Anell de neu', tret: 'Un {x} % dels cops glacen l’enemic un segon.', x: (n) => part(0.012, n) },
  trevol: { lloc: 'anell', name: 'Anell de trèvol', tret: 'Als cofres hi surten coses rares un {x} % més sovint.', x: (n) => 5 * n },
  calavera: { lloc: 'anell', name: 'Anell de la calavera', tret: 'Els enemics que queden amb menys d’un {x} % de la vida cauen.', x: (n) => 2 * n },

  dent: { lloc: 'amulet', name: 'Dent de drac', tret: 'La ulti fa un {x} % més de mal.', x: (n) => 6 * n },
  lluna: { lloc: 'amulet', name: 'Medalló de lluna', tret: 'Cada {x} enemics morts, cau una llàgrima de lluna.', x: cada(45, 0.3) },
  campaneta: { lloc: 'amulet', name: 'Campaneta de plata', tret: 'Quan llances la ulti, res no et toca durant {x} segons.', x: (n) => 1 + 0.5 * n },
  corall: { lloc: 'amulet', name: 'Branca de corall', tret: 'Un cop per partida, t’aixeques amb un {x} % de la vida.', x: (n) => 20 + 5 * n },
};
export const PECA_IDS = Object.keys(PECES);
export const MODELS = Object.fromEntries(LLOC_IDS.map((l) => [l, PECA_IDS.filter((id) => PECES[id].lloc === l)]));
export const iconaDe = (m) => `eq_${m}`;

export const MAX_PECES = 60; // les que hi caben; si en surt una altra, es desfà sola
export const NIVELLS = [1, 2, 4, 8]; // nivells de tret que porta una peça de cada raresa
export const COST = [10, 25, 60]; // granats per combinar-ne dues de cada raresa
export const DESFA = [2, 5, 13, 35]; // granats que torna una peça en desfer-la

// Què surt de cada cofre: el pes de cada raresa
export const SURT = { fusta: [80, 18, 2, 0], ferro: [30, 50, 18, 2], or: [0, 30, 52, 18] };

// ---------- Una peça ----------
// { i: número propi, m: model, r: raresa, t: nivells de tret, un per a cada model del lloc (en l'ordre de MODELS) }

export const llocDe = (p) => PECES[p.m].lloc;
export const trets = (p) => MODELS[llocDe(p)].map((m, k) => ({ m, n: p.t[k] })).filter((x) => x.n > 0);
export const xifraTret = (m, n) => PECES[m].x(n);
export const valor = (p) => LLOCS[llocDe(p)].v[p.r];

export function nova(m, r, rnd = Math.random) {
  const L = MODELS[PECES[m].lloc];
  const t = L.map(() => 0);
  const jo = L.indexOf(m);
  t[jo] = 1;
  // La resta de nivells: gairebé la meitat, a trets dels altres models
  for (let k = 1; k < NIVELLS[r]; k++) t[rnd() < 0.55 ? jo : Math.floor(rnd() * L.length)]++;
  return { m, r, t };
}
// La peça que surt d'un cofre
export function deCofre(id, rnd = Math.random) {
  const w = SURT[id];
  let k = rnd() * w.reduce((a, b) => a + b, 0);
  let r = 0;
  while (r < 3 && (k -= w[r]) > 0) r++;
  return nova(PECA_IDS[Math.floor(rnd() * PECA_IDS.length)], r, rnd);
}

// ---------- El desat ----------
// save.equip = { n: l'últim número donat, peces: [peça…], posat: { lloc: número } }

export const buit = () => ({ n: 0, peces: [], posat: {} });
export const peca = (save, i) => save.equip.peces.find((p) => p.i === i) || null;
export const posada = (save, lloc) => (save.equip.posat[lloc] ? peca(save, save.equip.posat[lloc]) : null);
export const duta = (save, p) => save.equip.posat[llocDe(p)] === p.i;

// Hi entra una peça. Si no n'hi cap cap més, es desfà. Si el seu lloc és buit, ja queda posada. Retorna { peca, posada, granats }
export function guarda(save, p) {
  if (save.equip.peces.length >= MAX_PECES) {
    save.granats += DESFA[p.r];
    return { peca: p, posada: false, granats: DESFA[p.r] };
  }
  const q = { i: ++save.equip.n, m: p.m, r: p.r, t: p.t.slice() };
  save.equip.peces.push(q);
  const lloc = llocDe(q);
  const lliure = !posada(save, lloc);
  if (lliure) save.equip.posat[lloc] = q.i;
  return { peca: q, posada: lliure, granats: 0 };
}
export function posa(save, i) {
  const p = peca(save, i);
  if (!p) return false;
  save.equip.posat[llocDe(p)] = i;
  return true;
}
export function treu(save, lloc) {
  if (!save.equip.posat[lloc]) return false;
  delete save.equip.posat[lloc];
  return true;
}

// Amb quines es pot combinar una peça
export const parelles = (save, p) => (p.r >= 3 ? [] : save.equip.peces.filter((q) => q.i !== p.i && q.r === p.r && llocDe(q) === llocDe(p)));
// El que en sortiria, sense fer-ho: té la forma de la primera
export const barreja = (a, b) => ({ m: a.m, r: a.r + 1, t: a.t.map((n, k) => n + b.t[k]) });
// Combina dues peces. Retorna la nova, o null si no es pot
export function combina(save, i, j) {
  const a = peca(save, i);
  const b = peca(save, j);
  if (!a || !b || !parelles(save, a).includes(b) || save.granats < COST[a.r]) return null;
  const lloc = llocDe(a);
  const posat = duta(save, a) || duta(save, b);
  save.granats -= COST[a.r];
  const q = { i: ++save.equip.n, ...barreja(a, b) };
  save.equip.peces = save.equip.peces.filter((p) => p !== a && p !== b);
  save.equip.peces.push(q);
  if (posat) save.equip.posat[lloc] = q.i;
  return q;
}
// Desfà una peça. Retorna els granats que en surten
export function desfes(save, i) {
  const p = peca(save, i);
  if (!p) return 0;
  if (duta(save, p)) delete save.equip.posat[llocDe(p)];
  save.equip.peces = save.equip.peces.filter((q) => q !== p);
  save.granats += DESFA[p.r];
  return DESFA[p.r];
}
// La millor de cada lloc: la de més raresa; si n'hi ha més d'una, la que ja es porta, o la més nova
export function millor(save, lloc) {
  let b = null;
  for (const p of save.equip.peces) if (llocDe(p) === lloc && (!b || p.r > b.r || (p.r === b.r && !duta(save, b)))) b = p;
  return b;
}
export const potMillorar = (save) => LLOC_IDS.filter((l) => {
  const b = millor(save, l);
  return b && !duta(save, b);
});
export function posaMillor(save) {
  const L = potMillorar(save);
  for (const l of L) save.equip.posat[l] = millor(save, l).i;
  return L;
}
// La primera parella que ara mateix es podria combinar, [i, j], o null: les de menys raresa primer i, si pot ser, la que es porta al davant, que n'hereta
// la forma
export function properaParella(save) {
  let b = null;
  for (const p of save.equip.peces) {
    if (p.r > 2 || save.granats < COST[p.r]) continue;
    const L = parelles(save, p);
    if (!L.length) continue;
    const w = p.r * 2 + (duta(save, p) ? 0 : 1);
    if (!b || w < b.w) b = { w, i: p.i, j: L[0].i };
  }
  return b && [b.i, b.j];
}
export const potCombinar = (save) => !!properaParella(save);

// Tot el que es porta posat: { abast, cors (mitjos), mal, velocitat, critics, ulti, trets: { model: nivell } }, o null si no es porta res
const CLAU = { casc: 'abast', cuirassa: 'cors', guants: 'mal', botes: 'velocitat', anell: 'critics', amulet: 'ulti' };
export function sumari(save) {
  const out = { abast: 0, cors: 0, mal: 0, velocitat: 0, critics: 0, ulti: 0, trets: {}, peces: [] };
  for (const l of LLOC_IDS) {
    const p = posada(save, l);
    if (!p) continue;
    out[CLAU[l]] = valor(p);
    out.peces.push([p.m, p.r, p.t.slice()]);
    for (const { m, n } of trets(p)) out.trets[m] = n;
  }
  return out.peces.length ? out : null;
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  s.equip = buit();
  const E = raw.equip;
  if (!E || typeof E !== 'object' || !Array.isArray(E.peces)) return;
  const vist = new Set();
  for (const p of E.peces.slice(0, MAX_PECES)) {
    if (!p || !PECES[p.m] || !Number.isInteger(p.r) || p.r < 0 || p.r > 3 || !(num(p.i) > 0) || vist.has(p.i)) continue;
    const L = MODELS[PECES[p.m].lloc];
    const t = L.map((_, k) => num(Array.isArray(p.t) ? p.t[k] : 0));
    // Sempre porta els nivells de la seva raresa, i com a mínim un del seu model
    if (t.reduce((a, b) => a + b, 0) !== NIVELLS[p.r] || !t[L.indexOf(p.m)]) L.forEach((m, k) => (t[k] = m === p.m ? NIVELLS[p.r] : 0));
    vist.add(p.i);
    s.equip.peces.push({ i: p.i, m: p.m, r: p.r, t });
  }
  s.equip.n = Math.max(num(E.n), 0, ...vist);
  for (const l of LLOC_IDS) {
    const p = E.posat && peca(s, E.posat[l]);
    if (p && llocDe(p) === l) s.equip.posat[l] = p.i;
  }
}
// Per a proves: tots els llocs amb una peça d'aquesta raresa ('mig' o 'ple' a l'adreça). m: quin model de cada lloc
export function omple(save, r, rnd = Math.random, m = null) {
  for (const l of LLOC_IDS) posa(save, guarda(save, nova(m === null ? MODELS[l][Math.floor(rnd() * 4)] : MODELS[l][m], r, rnd)).peca.i);
}
