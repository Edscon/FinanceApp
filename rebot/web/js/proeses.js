// proeses.js — les proeses de L'Eixam i el receptari de fusions. Només dades i regles (sense DOM).
//
// Una proesa es fa un sol cop i es cobra sola: sis obren un artefacte que fins llavors no surt, quatre obren una ulti, i les altres donen la clau d'un cofre, granats o safirs.
// Compten el que ja s'havia fet abans que n'hi hagués (els rècords). El receptari recorda les fusions, les reaccions i les troballes
// que ja s'han vist.
import { PROESES, RECEPTES, REACCIONS, ARTEFACTES, recepta } from './eixam-dades.js';
import { ordena, parts, fetaDe } from './eixam-fosos.js';
import { TROBALLES } from './eixam-troballes.js';
import { ULTIS, ULTIS_TANCADES } from './eixam-ulti.js';
import { donaClau } from './cofres.js';

export const IDS = Object.keys(PROESES);
export const TANCATS = Object.keys(ARTEFACTES).filter((id) => ARTEFACTES[id].tancat);
export const PREMI_RECEPTA = 20; // granats, el primer cop que es fa cada gran fusió
export const PREMI_FUSIO = 10; // i cada una de les altres

export const TANCATS_TOTS = [...TANCATS, ...ULTIS_TANCADES];
export const PREMI_ULTI = 25; // el primer cop que es tria cada ulti

// Quina proesa obre un artefacte, o una ulti, dels tancats
export const quiObre = (art) => IDS.find((id) => PROESES[id].obre === art) || null;
// El que obre una proesa: { name, icon, ulti }
export const queObre = (p) => (ULTIS[p.obre] ? { name: ULTIS[p.obre].name, icon: ULTIS[p.obre].icon, ulti: true } : { name: ARTEFACTES[p.obre].name, icon: p.obre, ulti: false });

// Quant se'n porta fet. rec: { cap(nit): fins a quin grau s'hi ha vençut el cap final, viatge(grau): si s'hi ha acabat el viatge } (vegeu meta.js)
export function quant(save, id, rec) {
  const p = PROESES[id];
  const P = save.proeses;
  if (P.fetes[id]) return p.n;
  let n = P.n[id] || 0;
  if (p.mena === 'cap') n = rec.cap(p.nit) > 0 ? 1 : 0;
  else if (p.mena === 'viatge') n = rec.viatge(p.grau || 0) ? 1 : 0;
  else if (p.mena === 'receptes') n = descobertes(save);
  else if (p.mena === 'fusions') n = parelles(save);
  else if (p.mena === 'reaccions') n = vistes(save);
  else if (p.mena === 'troballes') n = trobades(save);
  else if (p.mena === 'herois') n = Object.keys(P.herois).length;
  return Math.min(p.n, n);
}
// Totes, amb el que se'n porta fet: primer les que falten i, d'aquestes, les que obren un artefacte
export const llista = (save, rec) =>
  IDS.map((id) => ({ id, ...PROESES[id], goal: PROESES[id].n, n: quant(save, id, rec), feta: !!save.proeses.fetes[id] })).sort((a, b) => a.feta - b.feta);

// Apunta el que ha passat en un viatge: { hero, lit, kills, elits, ultis i revolada: quantes se n'han llançat i quants se n'ha endut la millor, minis: els minicaps vençuts de cada mena, or: tot el que s'ha aplegat, foses, cadena, cofres, altars, idols, won, cim: el nivell més alt d'un artefacte, llegendes, vencuts, net: els cops del mapa més net on s'ha vençut el cap, mult,
// far: què se li ha fet a l'Apagallums, { enlluerna, atura, xoca } }
export function apunta(save, r) {
  const P = save.proeses;
  for (const id of IDS) {
    const p = PROESES[id];
    if (P.fetes[id]) continue;
    if (p.mena === 'fanals') P.n[id] = Math.max(P.n[id] || 0, r.lit || 0);
    else if (p.mena === 'foses') P.n[id] = Math.max(P.n[id] || 0, r.foses || 0);
    else if (p.mena === 'morts') P.n[id] = Math.max(P.n[id] || 0, r.kills || 0);
    else if (p.mena === 'cadena') P.n[id] = Math.max(P.n[id] || 0, r.cadena || 0);
    else if (p.mena === 'cofres') P.n[id] = Math.max(P.n[id] || 0, r.cofres || 0);
    else if (p.mena === 'idols') P.n[id] = Math.max(P.n[id] || 0, (r.won && r.idols) || 0);
    else if (p.mena === 'cim' || p.mena === 'llegendes' || p.mena === 'altars') P.n[id] = Math.max(P.n[id] || 0, r[p.mena] || 0);
    else if (p.mena === 'revolada' || p.mena === 'or') P.n[id] = Math.max(P.n[id] || 0, Math.floor(r[p.mena] || 0));
    else if (p.mena === 'ultis') P.n[id] = (P.n[id] || 0) + (r.ultis || 0);
    else if (p.mena === 'mini') P.n[id] = (P.n[id] || 0) + ((r.minis && r.minis[p.que]) || 0);
    else if (p.mena === 'forts') P.n[id] = (P.n[id] || 0) + (r.elits || 0);
    else if (p.mena === 'mult') P.n[id] = Math.max(P.n[id] || 0, Math.floor(r.mult || 0));
    else if (p.mena === 'far') P.n[id] = Math.max(P.n[id] || 0, (r.far && r.far[p.que]) || 0);
    else if (p.mena === 'intacte' && r.vencuts.length && r.net <= p.cops) P.n[id] = 1;
    if (!P.n[id]) delete P.n[id];
    else P.n[id] = Math.min(p.n, P.n[id]);
  }
  if (r.vencuts.length && r.hero) P.herois[r.hero] = true;
}
// Dona per fetes les que ja ho són i en paga el premi. Retorna quines
export function cobra(save, rec) {
  const noves = [];
  for (const id of IDS) {
    const p = PROESES[id];
    if (save.proeses.fetes[id] || quant(save, id, rec) < p.n) continue;
    save.proeses.fetes[id] = true;
    delete save.proeses.n[id];
    if (p.granats) save.granats += p.granats;
    if (p.safirs) save.safirs += p.safirs;
    if (p.cofre) donaClau(save, p.cofre);
    noves.push(id);
  }
  return noves;
}

// Els artefactes i les ultis tancats que ja surten al viatge
export const oberts = (save) => TANCATS_TOTS.filter((art) => save.proeses.fetes[quiObre(art)]);
export const obert = (save, art) => !(ARTEFACTES[art] || ULTIS[art]).tancat || !!save.proeses.fetes[quiObre(art)];

// ---------- El receptari ----------

export const descobertes = (save) => Object.keys(save.receptes).length;
// Totes les parelles que hi ha i, d'aquestes, les que ja s'han fet alguna vegada. Les grans fusions també en són
const TOTS = Object.keys(ARTEFACTES);
export const PARELLES = (TOTS.length * (TOTS.length - 1)) / 2;
export const parelles = (save) => descobertes(save) + Object.keys(save.fusions).length;
// Si és una de les que no tenen recepta, escrita com toca: «orbes+tro»
function esParella(id) {
  const L = parts(id);
  return L.length === 2 && L[0] !== L[1] && L.every((p) => Object.hasOwn(ARTEFACTES, p)) && !recepta(...L) && ordena(L).join('+') === id;
}
const esFusio = (id) => typeof id === 'string' && (Object.hasOwn(RECEPTES, id) || esParella(id));
// Quantes vegades s'ha fet
export const feta = (save, id) => (RECEPTES[id] ? save.receptes : save.fusions)[id] || 0;
// Una fusió feta: [la recepta] o els dos que s'han fos. Retorna els granats que dona, que només són el primer cop de cada una
export function fosa(save, ids) {
  const id = ids.join('+');
  const [on, n] = RECEPTES[id] ? [save.receptes, PREMI_RECEPTA] : esParella(id) ? [save.fusions, PREMI_FUSIO] : [null, 0];
  if (!on) return 0;
  on[id] = (on[id] || 0) + 1;
  if (on[id] > 1) return 0;
  save.granats += n;
  return n;
}
// Les reaccions que s'han vist alguna vegada, i una que acaba de passar (retorna true si és la primera vegada)
export const PREMI_REACCIO = 5;
export const vistes = (save) => Object.keys(save.reaccions).length;
export function reacciona(save, id) {
  if (!REACCIONS[id]) return false;
  const nova = !save.reaccions[id];
  save.reaccions[id] = (save.reaccions[id] || 0) + 1;
  if (nova) save.granats += PREMI_REACCIO;
  return nova;
}
// El mateix, amb les troballes dels cofres
export const PREMI_TROBALLA = 5;
export const trobades = (save) => Object.keys(save.trob).length;
export function trobada(save, id) {
  if (!TROBALLES[id]) return false;
  const nova = !save.trob[id];
  save.trob[id] = (save.trob[id] || 0) + 1;
  if (nova) save.granats += PREMI_TROBALLA;
  return nova;
}
// I amb les ultis: quantes se n'han triat mai de diferents, i una que s'acaba de triar
export const triades = (save) => Object.keys(save.ultis).length;
export function ultiTriada(save, id) {
  if (!ULTIS[id]) return false;
  const nova = !save.ultis[id];
  save.ultis[id] = (save.ultis[id] || 0) + 1;
  if (nova) save.granats += PREMI_ULTI;
  return nova;
}
// Tot el que hi ha al receptari: [el que ja s'ha descobert, el que hi ha]
export const alReceptari = (save) => [parelles(save) + vistes(save) + trobades(save) + triades(save), PARELLES + Object.keys(REACCIONS).length + Object.keys(TROBALLES).length + Object.keys(ULTIS).length];
// Si les dues parts d'una fusió poden sortir
export const possible = (save, id) => fetaDe(id).every((art) => obert(save, art));
// Marca una fusió perquè les seves dues parts surtin més sovint (o la desmarca, si ja ho era)
export function marca(save, id) {
  if (!esFusio(id) || !possible(save, id)) return false;
  save.crida = save.crida === id ? null : id;
  return true;
}

// Repara la part del desat que és d'aquest fitxer
export function normalizeFeats(s, raw, HEROES) {
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  const P = raw.proeses && typeof raw.proeses === 'object' ? raw.proeses : {};
  for (const id of IDS) {
    if (P.fetes && P.fetes[id] === true) s.proeses.fetes[id] = true;
    const n = Math.min(PROESES[id].n, num(P.n && P.n[id]));
    if (n && !s.proeses.fetes[id]) s.proeses.n[id] = n;
  }
  s.proeses.noves = (Array.isArray(P.noves) ? P.noves : []).filter((id) => s.proeses.fetes[id]);
  for (const id in P.herois || {}) if (HEROES[id] && P.herois[id] === true) s.proeses.herois[id] = true;
  for (const id in RECEPTES) {
    const n = num(raw.receptes && raw.receptes[id]);
    if (n) s.receptes[id] = n;
  }
  for (const id in raw.fusions && typeof raw.fusions === 'object' ? raw.fusions : {}) {
    const n = num(raw.fusions[id]);
    if (n && esParella(id)) s.fusions[id] = n;
  }
  for (const id in REACCIONS) {
    const n = num(raw.reaccions && raw.reaccions[id]);
    if (n) s.reaccions[id] = n;
  }
  for (const id in TROBALLES) {
    const n = num(raw.trob && raw.trob[id]);
    if (n) s.trob[id] = n;
  }
  for (const id in ULTIS) {
    const n = num(raw.ultis && raw.ultis[id]);
    if (n) s.ultis[id] = n;
  }
  s.crida = esFusio(raw.crida) && possible(s, raw.crida) ? raw.crida : null;
}
