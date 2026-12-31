// corb.js — la parada del Corb i la guardiola. Només dades i regles (sense DOM).
//
// El Corb ven el que troba als camps de batalla: tres grups de lots, del dia, de la setmana i del mes. El primer de cada grup és de franc amb un anunci, i els
// altres es paguen amb diners de debò (vegeu compres.js). De cada lot, un, fins que el grup torna a començar.
// La guardiola s'empassa safirs mentre es juga i, un cop plena, s'obre pagant. El que té a dins no caduca ni es perd.
import { dona, refes } from './monedes.js';
import { setmanaDe, mesDe } from './missions.js';
import { PRODUCTES } from './productes.js';
import { SAFIRS, CANVIS, FRAG_VAL, PECA_VAL } from './botiga.js';
import { PECA_IDS, guarda } from './equip.js';
import * as FRAG from './fragments.js';
import { deRaresa } from './herois.js';
import { rng } from './ink.js';

// ---------- Els lots ----------

// que: el que porta (frags: { raresa: quants fragments d'un heroi d'aquesta raresa }; peca: el grau d'una peça d'equip). id: el producte de compres.js.
// art: el fons. Cap lot no porta claus: només surten dels mapes, les missions i els dos passis
export const GRUPS = ['dia', 'set', 'mes'];
export const LOTS = {
  dia: [
    { art: 'franc', name: 'De la butxaca del Corb', que: { torxes: 1, safirs: 10 } },
    { id: 'corb_dia1', art: 'neu', name: 'Ració de guàrdia', que: { torxes: 6, granats: 300, safirs: 110 } },
    { id: 'corb_dia2', art: 'garsa', name: 'El niu de la garsa', que: { frags: { 0: 28, 1: 8 }, safirs: 460 } },
    { id: 'corb_dia3', art: 'farga', name: 'Caliu de farga', que: { peca: 2, granats: 3000, safirs: 650 } },
  ],
  set: [
    { art: 'franc', name: 'De la butxaca del Corb', que: { torxes: 2, safirs: 40 } },
    { id: 'corb_set1', art: 'caldera', name: 'L’olla del gripau', que: { frags: { 1: 18, 2: 6 }, granats: 1500, safirs: 1270 } },
    { id: 'corb_set2', art: 'preso', name: 'El botí del carceller', que: { peca: 2, espelmes: 10, granats: 3000, safirs: 3030 } },
    { id: 'corb_set3', art: 'celler', name: 'El celler de les gerres', que: { frags: { 1: 36, 2: 14, 3: 3 }, safirs: 4460 } },
  ],
  mes: [
    { art: 'franc', name: 'De la butxaca del Corb', que: { torxes: 3, safirs: 100 } },
    { id: 'corb_mes1', art: 'veta', name: 'La veta del menairó', que: { espelmes: 10, granats: 3600, safirs: 2700 } },
    { id: 'corb_mes2', art: 'niu', name: 'La llocada de la Víbria', que: { frags: { 1: 60, 2: 24, 3: 5 }, safirs: 8250 } },
    { id: 'corb_mes3', art: 'tresor', name: 'La cambra del rei', que: { frags: { 2: 30, 3: 8 }, peca: 3, granats: 12000, safirs: 13640 } },
  ],
};
const onEs = (id) => {
  for (const g of GRUPS) {
    const i = LOTS[g].findIndex((l) => l.id && l.id === id);
    if (i > 0) return { g, i };
  }
  return null;
};

// ---------- El que val un lot ----------

// El que costaria cada cosa a la botiga, en safirs i comprada de la manera més barata que hi ha. Cap preu no és d'ofici: tots surten de botiga.js
const barat = (k) => Math.min(...CANVIS.filter((x) => x[k]).map((x) => x.val / x[k]));
const VAL = { safirs: 1, granats: barat('granats'), torxes: barat('torxes') };
const enSafirs = ([mon, n]) => (mon === 'safirs' ? n : n * VAL.granats);
export function valor(que) {
  let s = 0;
  for (const k in VAL) s += (que[k] || 0) * VAL[k];
  s += (que.espelmes || 0) * enSafirs(['granats', 400]);
  for (const q in que.frags || {}) s += que.frags[q] * FRAG_VAL[q];
  if (que.peca !== undefined) s += enSafirs(PECA_VAL[que.peca]);
  return s;
}
// Els safirs que donaria la botiga per aquests mateixos diners, amb el munt que surt més a compte dels que es poden pagar (sense el doble de la primera compra)
export function safirsPer(eur) {
  const L = Object.keys(SAFIRS).filter((id) => PRODUCTES[id].eur <= eur + 0.001);
  return eur * Math.max(...(L.length ? L : ['safirs1']).map((id) => SAFIRS[id] / PRODUCTES[id].eur));
}
// El «×3» de la cinta: quantes vegades més dona el lot que la botiga. Sempre arrodonit cap avall
export const vegades = (id, que) => Math.floor(valor(que) / safirsPer(PRODUCTES[id].eur) + 1e-6);
// El «770 % de valor» d'un pack d'heroi: el mateix compte, en tants per cent i de deu en deu
export const percentDe = (id, que) => 10 * Math.floor((valor(que) / safirsPer(PRODUCTES[id].eur)) * 10 + 1e-6);
export const aLaBotiga = (id) => Math.floor(safirsPer(PRODUCTES[id].eur) + 1e-6);

// ---------- El que ja s'ha agafat ----------

const clauDe = { dia: (d) => d, set: setmanaDe, mes: mesDe };
export const buit = () => ({ dia: { p: 0, fets: [] }, set: { p: 0, fets: [] }, mes: { p: 0, fets: [] } });
function grup(save, g, dia) {
  const q = save.corb[g];
  const p = clauDe[g](dia);
  if (q.p !== p) Object.assign(q, { p, fets: [] });
  return q;
}
// La peça d'equip d'un lot: sempre la mateixa fins que el grup torna a començar, i es veu abans de pagar
export function pecaDe(g, i, dia) {
  const { que } = LOTS[g][i];
  if (que.peca === undefined) return null;
  const R = rng(clauDe[g](dia) * 31 + i * 7 + 5);
  R();
  return { m: PECA_IDS[Math.floor(R() * PECA_IDS.length)], r: que.peca, l: 0 };
}
// Els fragments d'un lot: { id, n } de cada heroi. També són els mateixos fins que el grup torna a començar, i es veuen abans de pagar. Un heroi que ja és
// al màxim no hi surt, si n'hi ha cap altre de la seva raresa
export function fragsDe(save, g, i, dia) {
  const { frags = {} } = LOTS[g][i].que;
  return Object.keys(frags).map((q) => {
    const R = rng(clauDe[g](dia) * 31 + i * 7 + q * 101 + 3);
    R();
    const L = deRaresa(+q).map((id) => [R(), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return { id: L.find((id) => FRAG.falten(save, id) > 0) || L[0], n: frags[q] };
  });
}
// Els quatre lots d'un grup, amb el que en queda: { i, id, art, name, que, peca, frags, fet }
export const lots = (save, g, dia) => LOTS[g].map((l, i) => ({ ...l, i, peca: pecaDe(g, i, dia), frags: fragsDe(save, g, i, dia), fet: grup(save, g, dia).fets.includes(i) }));

function lliura(save, g, i, dia, ara) {
  const { que } = LOTS[g][i];
  if (que.torxes) refes(save, ara);
  const { peca: _p, frags: _f, ...premi } = que;
  const p = pecaDe(g, i, dia);
  const F = fragsDe(save, g, i, dia);
  const q = grup(save, g, dia);
  if (!q.fets.includes(i)) q.fets.push(i);
  return { premi: dona(save, premi), equip: p ? [guarda(save, p)] : [], frags: F.map((x) => FRAG.dona(save, x.id, x.n)) };
}
// El lot de franc d'un grup. Retorna { premi, equip, frags }, o null si ja s'havia agafat
export const potFranc = (save, g, dia) => !grup(save, g, dia).fets.includes(0);
export const franc = (save, g, dia, ara = Date.now()) => (potFranc(save, g, dia) ? lliura(save, g, 0, dia, ara) : null);
export const perRecollir = (save, dia) => GRUPS.some((g) => potFranc(save, g, dia));

// Si es pot demanar de pagar un producte (es mira abans de cobrar)
export function potPagar(save, id, dia) {
  if (id === GUARDIOLA) return plena(save);
  const q = onEs(id);
  return !!q && !grup(save, q.g, dia).fets.includes(q.i);
}
// Dona el que hi ha en un producte ja pagat. El que s'ha pagat es dona sempre
export function pagat(save, id, dia, ara = Date.now()) {
  if (id === GUARDIOLA) return trenca(save);
  const q = onEs(id);
  if (!q) return null;
  save.comprats[id] = (save.comprats[id] || 0) + 1;
  return lliura(save, q.g, q.i, dia, ara);
}

// ---------- La guardiola ----------

export const GUARDIOLA = 'guardiola';
export const MAX = 2200; // safirs que hi caben
const PER_PARTIDA = 100; // els que s'empassa en una partida, com a molt
export const buida = () => ({ n: 0, cops: 0, vist: false });
export const plena = (save) => save.guardiola.n >= MAX;
// El que s'empassa en acabar una partida: un safir cada quaranta enemics, dos per cada enemic fort i quinze per cada cap final
export const queSempassa = ({ kills = 0, elits = 0, caps = 0 }) => Math.min(PER_PARTIDA, Math.floor(kills / 40) + 2 * elits + 15 * caps);
export function engreixa(save, n) {
  const q = save.guardiola;
  const mes = Math.min(MAX - q.n, queSempassa(n));
  q.n += mes;
  return mes;
}
function trenca(save) {
  const q = save.guardiola;
  const n = q.n || MAX; // si s'ha pagat, hi ha de ser
  Object.assign(q, { n: 0, cops: q.cops + 1, vist: false });
  save.comprats[GUARDIOLA] = (save.comprats[GUARDIOLA] || 0) + 1;
  return { premi: dona(save, { safirs: n }), equip: [], frags: [] };
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  const c = raw.corb;
  if (c && typeof c === 'object') {
    for (const g of GRUPS) if (c[g] && typeof c[g] === 'object') s.corb[g] = { p: num(c[g].p), fets: LOTS[g].map((_, i) => i).filter((i) => Array.isArray(c[g].fets) && c[g].fets.includes(i)) };
  }
  const q = raw.guardiola;
  if (q && typeof q === 'object') s.guardiola = { n: q.vist ? MAX : Math.min(MAX, num(q.n)), cops: num(q.cops), vist: !!q.vist }; // si ja s'havia vist plena, ho és encara que ara n'hi càpiguen més
  for (const id of [GUARDIOLA, ...GRUPS.flatMap((g) => LOTS[g].slice(1).map((l) => l.id))]) {
    const n = num(raw.comprats && raw.comprats[id]);
    if (n) s.comprats[id] = n;
  }
}
