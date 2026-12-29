// botiga.js — el que ven la botiga: els sis objectes que canvien cada dia, el que és de franc, els lots de cada heroi i les monedes.
// Només dades i regles (sense DOM). Els cofres i les gerres són a cofres.js, i el que es paga amb diners de debò, a compres.js.
import { HEROES } from './data.js';
import { rarDe } from './herois.js';
import { PECES, PECA_IDS, guarda } from './equip.js';
import * as FRAG from './fragments.js';
import { COFRES } from './cofres.js';
import { dona, refes } from './monedes.js';

// ---------- La botiga del dia ----------

export const RENOVA = 3; // cops al dia que es poden canviar els objectes
export const SAFIRS_DIA = [30, 50]; // el primer objecte: uns quants safirs de franc
// Els altres cinc. val: [moneda, preu sencer]. El que també es ven a un altre lloc hi té el mateix preu, o sigui que la rebaixa sempre és de debò
export const PECA_VAL = [['granats', 200], ['granats', 400], ['safirs', 500], ['safirs', 1000]]; // per grau (vegeu GRAUS, a equip.js)
const FRAGS = { n: [10, 8, 5, 2], val: [15, 30, 55, 150], pes: [38, 32, 22, 8] }; // per raresa: quants, el que val cada un i com surten
export const COSES = [
  { k: 'torxes', n: 3, val: 100 },
  { k: 'claus', n: 2, val: 160 },
  { k: 'espelmes', n: 1, val: 400, mon: 'granats' },
  { k: 'granats', n: 750, val: 150 },
  { k: 'cofre', id: 'fang', n: 1, val: COFRES.fang.safirs },
  { k: 'cofre', id: 'negra', n: 1, val: COFRES.negra.safirs },
];
const REBAIXA = [0, 0, 25, 25, 40]; // tants per cent, a l'atzar
export const preu = (x) => (x.des ? 5 * Math.round((x.val * (1 - x.des / 100)) / 5) : x.val);

// Un atzar que surt sempre igual amb la mateixa llavor
function daus(llavor) {
  let a = llavor >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const un = (L, rnd) => L[Math.floor(rnd() * L.length)];

// Els sis d'un dia: { k, …, n, mon, val, des }. r: quants cops s'han renovat
function omple(save, dia, r) {
  const rnd = daus(dia * 97 + r * 7919);
  const [a, b] = SAFIRS_DIA;
  const fora = [];
  const peca = (g) => {
    const m = un(PECA_IDS.filter((id) => !fora.includes(id)), rnd);
    fora.push(m);
    const [mon, val] = PECA_VAL[g];
    return { k: 'peca', m, r: g, n: 1, mon, val, des: un(REBAIXA, rnd) };
  };
  const cosa = () => ({ mon: 'safirs', ...un(COSES, rnd), des: un(REBAIXA, rnd) });
  const frag = () => {
    const L = FRAGS.pes.map((_, q) => Object.keys(HEROES).filter((id) => rarDe(id) === q && FRAG.falten(save, id) >= FRAGS.n[q]));
    let k = rnd() * FRAGS.pes.reduce((s, p, q) => s + (L[q].length ? p : 0), 0);
    const q = L.findIndex((l, i) => l.length && (k -= FRAGS.pes[i]) < 0);
    if (q < 0) return cosa(); // tothom és al màxim
    return { k: 'frag', id: un(L[q], rnd), n: FRAGS.n[q], mon: 'safirs', val: FRAGS.n[q] * FRAGS.val[q], des: un(REBAIXA, rnd) };
  };
  return [{ k: 'safirs', n: a + 5 * Math.floor((rnd() * (b - a + 5)) / 5), mon: 'safirs', val: 0, des: 0 }, peca(0), peca(rnd() < 0.5 ? 0 : 1), frag(), cosa(), peca(rnd() < 0.65 ? 2 : 3)];
}

export const buida = () => ({ dia: 0, r: 0, L: [], fets: [], franc: [] });
// La d'avui: { dia, r, L, fets: [els que ja s'han comprat], franc: [el que ja s'ha recollit] }
export function parada(save, dia) {
  if (save.parada.dia !== dia) save.parada = { ...buida(), dia, L: omple(save, dia, 0) };
  return save.parada;
}
// N'hi ha prou per comprar-lo?
export const potComprar = (save, x) => save[x.mon] >= preu(x);

// Dona una cosa del que es ven. Retorna { premi: per a `dona` de monedes.js, equip: [de `guarda`], frags: [de `dona` de fragments.js] }
function lliura(save, x) {
  const got = { premi: {}, equip: [], frags: [] };
  if (x.k === 'peca') got.equip.push(guarda(save, { m: x.m, r: x.r, l: 0 }));
  else if (x.k === 'frag') got.frags.push(FRAG.dona(save, x.id, x.n));
  else got.premi = dona(save, x.k === 'cofre' ? { cofres: Array(x.n).fill(x.id) } : { [x.k]: x.n });
  return got;
}
// Compra l'objecte i d'avui. Retorna el que torna `lliura`, o null si no es pot
export function compra(save, i, dia, ara = Date.now()) {
  const p = parada(save, dia);
  const x = p.L[i];
  if (!x || p.fets.includes(i) || !potComprar(save, x)) return null;
  if (x.k === 'torxes') refes(save, ara);
  save[x.mon] -= preu(x);
  p.fets.push(i);
  return lliura(save, x);
}
// Canvia els objectes que es paguen; el de franc, no. Retorna si es podia
export const renovacions = (save, dia) => RENOVA - parada(save, dia).r;
export function renova(save, dia) {
  const p = parada(save, dia);
  if (p.r >= RENOVA) return false;
  p.r++;
  p.L = [p.L[0], ...omple(save, dia, p.r).slice(1)];
  p.fets = p.fets.filter((i) => i === 0);
  return true;
}

// ---------- De franc, un cop al dia ----------

// anunci: és el premi d'un anunci (vegeu anuncis.js)
export const FRANC = { granats: { granats: 50 }, mes: { granats: 250, anunci: true }, torxes: { torxes: 3, anunci: true } };
export const potFranc = (save, id, dia) => !parada(save, dia).franc.includes(id);
export function franc(save, id, dia, ara = Date.now()) {
  if (!FRANC[id] || !potFranc(save, id, dia)) return null;
  save.parada.franc.push(id);
  refes(save, ara);
  const { anunci: _, ...premi } = FRANC[id];
  return dona(save, premi);
}

// ---------- Les monedes ----------

export const CANVIS = [
  { id: 'granats1', granats: 750, val: 150 },
  { id: 'granats2', granats: 1600, val: 300 },
  { id: 'granats3', granats: 3600, val: 600 },
  { id: 'torxes1', torxes: 3, val: 100 },
  { id: 'torxes2', torxes: 6, val: 180 },
  { id: 'torxes3', torxes: 12, val: 350 },
  { id: 'claus1', claus: 1, val: 80 },
  { id: 'claus2', claus: 5, val: 375 },
  { id: 'claus3', claus: 10, val: 700 },
];
export const canvisDe = (k) => CANVIS.filter((x) => x[k]);
// Canvia safirs per una altra moneda. Retorna el que en surt, o null si no n'hi ha prou
export function canvia(save, id, ara = Date.now()) {
  const x = CANVIS.find((q) => q.id === id);
  if (!x || save.safirs < x.val) return null;
  refes(save, ara);
  save.safirs -= x.val;
  return dona(save, { granats: x.granats, torxes: x.torxes, claus: x.claus });
}

// ---------- El que es paga amb diners ----------

// La primera compra de cada munt de safirs en dona el doble
export const SAFIRS = { safirs1: 80, safirs2: 500, safirs3: 1200, safirs4: 2500, safirs5: 6600, safirs6: 14000 };
export const doble = (save, id) => !!SAFIRS[id] && !save.comprats[id];
// Espelmes blaves, per a qui vulgui entrar a la masmorra dels safirs més sovint
export const ESPELMES = { espelmes1: 3, espelmes2: 10, espelmes3: 25 };
// Un lot per raresa i setmana: fragments de l'heroi d'aquesta raresa que es vulgui, i safirs. Tots els herois es poden aconseguir també jugant
export const LOTS = [{ frags: 30, safirs: 500 }, { frags: 20, safirs: 600 }, { frags: 10, safirs: 750 }, { frags: 3, safirs: 1000 }];
export const setmanaDe = (dia) => Math.floor((dia + 3) / 7); // comencen en dilluns
export const lotFet = (save, r, dia) => save.lots.set === setmanaDe(dia) && save.lots.fets.includes(r);
// Els herois que es poden triar per a un lot: els que encara poden fer servir fragments. Els que es tenen, primer
export const delLot = (save, r) => Object.keys(HEROES).filter((id) => rarDe(id) === r && FRAG.falten(save, id) > 0).sort((a, b) => save.heroes.includes(b) - save.heroes.includes(a));
export function heroiLot(save, r) {
  const L = delLot(save, r);
  return L.includes(save.lots.tria[r]) ? save.lots.tria[r] : L[0] || null;
}
export function triaLot(save, r, id) {
  if (!delLot(save, r).includes(id)) return false;
  save.lots.tria[r] = id;
  return true;
}
// Si es pot demanar de pagar-lo (es mira abans de cobrar)
export const potPagar = (save, id, dia) => !!SAFIRS[id] || !!ESPELMES[id] || (!!LOTS[+id.slice(3)] && !lotFet(save, +id.slice(3), dia) && !!heroiLot(save, +id.slice(3)));
// Dona el que hi ha en un producte ja pagat (vegeu compres.js). El que s'ha pagat es dona sempre. Retorna el mateix que `compra`, o null
export function pagat(save, id, dia) {
  if (SAFIRS[id]) {
    const n = SAFIRS[id] * (doble(save, id) ? 2 : 1);
    save.comprats[id] = (save.comprats[id] || 0) + 1;
    return { premi: dona(save, { safirs: n }), equip: [], frags: [] };
  }
  if (ESPELMES[id]) {
    save.comprats[id] = (save.comprats[id] || 0) + 1;
    return { premi: dona(save, { espelmes: ESPELMES[id] }), equip: [], frags: [] };
  }
  const r = +id.slice(3);
  if (!LOTS[r]) return null;
  const h = heroiLot(save, r);
  if (save.lots.set !== setmanaDe(dia)) Object.assign(save.lots, { set: setmanaDe(dia), fets: [] });
  if (!save.lots.fets.includes(r)) save.lots.fets.push(r);
  save.comprats[id] = (save.comprats[id] || 0) + 1;
  const frags = h ? [FRAG.dona(save, h, LOTS[r].frags)] : []; // els que no li calguin, li queden
  return { premi: dona(save, { safirs: LOTS[r].safirs }), equip: [], frags };
}

// Si hi ha res per recollir sense gastar
export const perRecollir = (save, dia) => !parada(save, dia).fets.includes(0);
export const monedesDeFranc = (save, dia) => Object.keys(FRANC).some((id) => potFranc(save, id, dia));

export const buitsLots = () => ({ set: 0, fets: [], tria: {} });
// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  const p = raw.parada;
  if (p && typeof p === 'object' && Array.isArray(p.L) && p.L.length === 6 && p.L.every(bona)) {
    const de = (L, bo) => (Array.isArray(L) ? [...new Set(L.filter(bo))] : []);
    s.parada = {
      dia: num(p.dia),
      r: Math.min(RENOVA, num(p.r)),
      L: p.L.map((x) => ({ ...x })),
      fets: de(p.fets, (i) => Number.isInteger(i) && i >= 0 && i < 6),
      franc: de(p.franc, (id) => !!FRANC[id]),
    };
  }
  for (const id of [...Object.keys(SAFIRS), ...Object.keys(ESPELMES), ...LOTS.map((_, r) => `lot${r}`)]) {
    const n = num(raw.comprats && raw.comprats[id]);
    if (n) s.comprats[id] = n;
  }
  const l = raw.lots;
  if (l && typeof l === 'object') {
    s.lots.set = num(l.set);
    if (Array.isArray(l.fets)) s.lots.fets = LOTS.map((_, r) => r).filter((r) => l.fets.includes(r));
    LOTS.forEach((_, r) => l.tria && HEROES[l.tria[r]] && rarDe(l.tria[r]) === r && (s.lots.tria[r] = l.tria[r]));
  }
}
const bona = (x, i) =>
  !!x &&
  Number.isInteger(x.n) && x.n > 0 && x.n <= 5000 &&
  Number.isInteger(x.val) && (x.val > 0 || i === 0) &&
  [0, 25, 40].includes(x.des) &&
  ['granats', 'safirs'].includes(x.mon) &&
  (x.k === 'peca' ? !!PECES[x.m] && !!PECA_VAL[x.r] : x.k === 'frag' ? !!HEROES[x.id] : x.k === 'cofre' ? !!COFRES[x.id] : ['safirs', 'granats', 'torxes', 'claus', 'espelmes'].includes(x.k));
