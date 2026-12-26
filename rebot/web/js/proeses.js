// proeses.js — les proeses de L'Eixam i el receptari de fusions. Només dades i regles (sense DOM).
//
// Una proesa es fa un sol cop i es cobra sola: sis obren un artefacte que fins llavors no surt, i les altres donen un cofre o vidres.
// Compten el que ja s'havia fet abans que n'hi hagués (els rècords). El receptari recorda les fusions pròpies, les reaccions i
// les troballes que ja s'han vist.
import { PROESES, RECEPTES, REACCIONS, ARTEFACTES } from './eixam-dades.js';
import { TROBALLES } from './eixam-troballes.js';
import { addChest } from './cofres.js';

export const IDS = Object.keys(PROESES);
export const TANCATS = Object.keys(ARTEFACTES).filter((id) => ARTEFACTES[id].tancat);
export const PREMI_RECEPTA = 4; // vidres, el primer cop que es fa cada fusió

// Quina proesa obre un artefacte tancat
export const quiObre = (art) => IDS.find((id) => PROESES[id].obre === art) || null;

// Quant se'n porta fet. rec: { cap(nit): fins a quin grau s'hi ha vençut el cap final, viatge(grau): si s'hi ha acabat el viatge } (vegeu meta.js)
export function quant(save, id, rec) {
  const p = PROESES[id];
  const P = save.proeses;
  if (P.fetes[id]) return p.n;
  let n = P.n[id] || 0;
  if (p.mena === 'cap') n = rec.cap(p.nit) > 0 ? 1 : 0;
  else if (p.mena === 'viatge') n = rec.viatge(p.grau || 0) ? 1 : 0;
  else if (p.mena === 'receptes') n = descobertes(save);
  else if (p.mena === 'reaccions') n = vistes(save);
  else if (p.mena === 'troballes') n = trobades(save);
  else if (p.mena === 'herois') n = Object.keys(P.herois).length;
  return Math.min(p.n, n);
}
// Totes, amb el que se'n porta fet: primer les que falten i, d'aquestes, les que obren un artefacte
export const llista = (save, rec) =>
  IDS.map((id) => ({ id, ...PROESES[id], goal: PROESES[id].n, n: quant(save, id, rec), feta: !!save.proeses.fetes[id] })).sort((a, b) => a.feta - b.feta);

// Apunta el que ha passat en un viatge: { hero, lit, kills, elits, foses, cadena, cofres, altars, idols, won, cim: el nivell més alt d'un artefacte, llegendes, vencuts, net: els cops del mapa més net on s'ha vençut el cap, mult,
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
    if (p.vidres) save.vidres += p.vidres;
    if (p.cofre) addChest(save, p.cofre);
    noves.push(id);
  }
  return noves;
}

// Els artefactes tancats que ja surten al viatge
export const oberts = (save) => TANCATS.filter((art) => save.proeses.fetes[quiObre(art)]);
export const obert = (save, art) => !ARTEFACTES[art].tancat || !!save.proeses.fetes[quiObre(art)];

// ---------- El receptari ----------

export const descobertes = (save) => Object.keys(save.receptes).length;
// Una fusió pròpia feta. Retorna true si és la primera vegada (i llavors dona vidres)
export function fosa(save, id) {
  if (!RECEPTES[id]) return false;
  const nova = !save.receptes[id];
  save.receptes[id] = (save.receptes[id] || 0) + 1;
  if (nova) save.vidres += PREMI_RECEPTA;
  return nova;
}
// Les reaccions que s'han vist alguna vegada, i una que acaba de passar (retorna true si és la primera vegada)
export const PREMI_REACCIO = 1;
export const vistes = (save) => Object.keys(save.reaccions).length;
export function reacciona(save, id) {
  if (!REACCIONS[id]) return false;
  const nova = !save.reaccions[id];
  save.reaccions[id] = (save.reaccions[id] || 0) + 1;
  if (nova) save.vidres += PREMI_REACCIO;
  return nova;
}
// El mateix, amb les troballes dels cofres
export const PREMI_TROBALLA = 1;
export const trobades = (save) => Object.keys(save.trob).length;
export function trobada(save, id) {
  if (!TROBALLES[id]) return false;
  const nova = !save.trob[id];
  save.trob[id] = (save.trob[id] || 0) + 1;
  if (nova) save.vidres += PREMI_TROBALLA;
  return nova;
}
// Si les dues parts d'una recepta poden sortir
export const possible = (save, id) => RECEPTES[id].from.every((art) => obert(save, art));
// Marca una recepta perquè les seves dues parts surtin més sovint (o la desmarca, si ja ho era)
export function marca(save, id) {
  if (!RECEPTES[id] || !possible(save, id)) return false;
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
  for (const id in REACCIONS) {
    const n = num(raw.reaccions && raw.reaccions[id]);
    if (n) s.reaccions[id] = n;
  }
  for (const id in TROBALLES) {
    const n = num(raw.trob && raw.trob[id]);
    if (n) s.trob[id] = n;
  }
  s.crida = RECEPTES[raw.crida] && possible(s, raw.crida) ? raw.crida : null;
}
