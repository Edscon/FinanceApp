// missions.js — les missions del dia, de la setmana i del mes, i el passi del mes. Només dades i regles (sense DOM).
//
// Cada missió feta dona segells. Els segells d'un grup omplen la seva barra, que té cinc cofres pel camí, i també compten tots per al passi: trenta
// nivells amb un premi de franc i dos de pagament. El passi torna a començar el primer dia de cada mes. El que s'havia guanyat i no s'havia recollit no es
// perd: es dona sol quan canvia el dia, la setmana o el mes.
import { rng } from './ink.js';
import { dona, suma } from './monedes.js';
import { COFRE_IDS } from './cofres.js';

// ---------- Els dies, les setmanes i els mesos ----------

// Els dies es compten des de l'1 de gener de 1970, que era dijous: les setmanes comencen en dilluns
export const setmanaDe = (dia) => Math.floor((dia + 3) / 7);
const dataDe = (dia) => new Date(dia * 86400000);
export const mesDe = (dia) => dataDe(dia).getUTCFullYear() * 12 + dataDe(dia).getUTCMonth();
export const GRUPS = ['dia', 'set', 'mes'];
const clauDe = { dia: (d) => d, set: setmanaDe, mes: mesDe };
// Els dies que falten perquè un grup torni a començar, a més del que queda d'avui
export const diesFins = (g, dia) => (g === 'dia' ? 0 : g === 'set' ? 6 - ((dia + 3) % 7) : Math.round(Date.UTC(Math.floor(mesDe(dia) / 12), (mesDe(dia) % 12) + 1, 1) / 86400000) - dia - 1);

// ---------- Les missions ----------

// que: el que compta; n: quant se'n demana; p: els segells que dona; max: es queda amb el millor en lloc de sumar; when: el mode que cal tenir obert
const M = (id, que, n, p, name, text, o = {}) => ({ id, que, n, p, name, text, ...o });
// Cada dia, aquestes…
const CADA_DIA = [
  M('partida', 'partida', 1, 20, 'Sortir de nit', 'Juga una partida.'),
  M('enemics', 'enemics', 400, 20, 'Neteja', 'Venç {n} enemics.'),
  M('cofre', 'cofre', 1, 10, 'Mans al cofre', 'Obre un cofre o una gerra.'),
  M('puja', 'puja', 1, 10, 'Cop de martell', 'Millora un heroi, una peça o una millora permanent.'),
  M('masmorra', 'masmorra', 1, 10, 'A les fosques', 'Baixa a la masmorra dels safirs.'),
  M('arena', 'arena', 1, 10, 'Sorra a les botes', 'Juga a l’Arena.'),
];
// …i tres d'aquestes: dues, almenys, de l'Eixam
const DE_TORN = [
  M('sales', 'sales', 10, 20, 'Llum a la nit', 'Encén {n} fanals o supera {n} sales.'),
  M('elits', 'elits', 5, 20, 'Caça major', 'Venç {n} enemics forts.'),
  M('caps', 'caps', 1, 20, 'Qui mana aquí', 'Venç un cap final.'),
  M('camp', 'camp', 10, 20, 'Drapaire', 'Obre {n} cofres del camp a l’Eixam.'),
  M('altars', 'altars', 3, 20, 'Ofrena', 'Omple {n} altars a l’Eixam.'),
  M('fusions', 'fusions', 2, 20, 'Aliatge', 'Fes {n} fusions a l’Eixam.'),
  M('reaccions', 'reaccions', 300, 20, 'Reacció en cadena', 'Fes {n} reaccions a l’Eixam.'),
  M('compres', 'compres', 2, 20, 'Bon client', 'Compra {n} coses al Mercader de l’Eixam.'),
  M('tranquils', 'tranquils', 2, 20, 'Qui la busca, la troba', 'Venç {n} monstres tranquils a l’Eixam.'),
  M('nivell', 'nivell', 20, 20, 'Cada cop més fort', 'Arriba al nivell {n} en una partida.', { max: true }),
  M('portals', 'portals', 2, 20, 'Camí del far', 'Travessa {n} portals al viatge al far.', { when: 'far' }),
  M('ratxa', 'ratxa', 6, 20, 'Rebot net', 'Fes una ratxa de {n} rebots.', { max: true, rebots: true }),
  M('hores', 'hores', 4, 20, 'Nit en blanc', 'Aguanta {n} hores a la Vetlla.', { when: 'vetlla', rebots: true }),
  M('mina', 'mina', 1, 20, 'Pic i pala', 'Completa la Mina d’avui.', { when: 'mina', rebots: true }),
  M('trams', 'trams', 2, 20, 'Pou avall', 'Supera {n} trams del Pou.', { when: 'pou', rebots: true }),
];
const DE_SETMANA = [
  M('s_barra', 'barra', 4, 20, 'Constància', 'Arriba als 100 segells del dia {n} vegades.'),
  M('s_partida', 'partida', 12, 20, 'Nits de feina', 'Juga {n} partides.'),
  M('s_enemics', 'enemics', 6000, 20, 'Fossa comuna', 'Venç {n} enemics.'),
  M('s_caps', 'caps', 5, 20, 'Cap per cap', 'Venç {n} caps finals.'),
  M('s_cofre', 'cofre', 12, 10, 'Clau mestra', 'Obre {n} cofres o gerres.'),
  M('s_masmorra', 'masmorra', 5, 10, 'Llum blava', 'Baixa {n} cops a la masmorra dels safirs.'),
  M('s_arena', 'arena', 8, 10, 'Favorit del públic', 'Juga {n} cops a l’Arena.'),
  M('s_fusions', 'fusions', 8, 10, 'Ofici de ferrer', 'Fes {n} fusions a l’Eixam.'),
  M('s_camp', 'camp', 50, 10, 'Butxaques plenes', 'Obre {n} cofres del camp a l’Eixam.'),
];
const DE_MES = [
  M('m_setmana', 'setmana', 3, 20, 'Costum', 'Arriba als 100 segells de la setmana {n} vegades.'),
  M('m_barra', 'barra', 14, 20, 'Ni un dia de descans', 'Arriba als 100 segells del dia {n} vegades.'),
  M('m_partida', 'partida', 45, 20, 'Ocell nocturn', 'Juga {n} partides.'),
  M('m_caps', 'caps', 20, 20, 'Col·lecció de caps', 'Venç {n} caps finals.'),
  M('m_cofre', 'cofre', 45, 10, 'Cap pany no aguanta', 'Obre {n} cofres o gerres.'),
  M('m_masmorra', 'masmorra', 20, 10, 'Client de la masmorra', 'Baixa {n} cops a la masmorra dels safirs.'),
  M('m_arena', 'arena', 30, 10, 'Gladiador', 'Juga {n} cops a l’Arena.'),
  M('m_elits', 'elits', 150, 10, 'Caçador de monstres', 'Venç {n} enemics forts.'),
  M('m_tranquils', 'tranquils', 15, 10, 'Mal veí', 'Venç {n} monstres tranquils a l’Eixam.'),
];
export const MISSIONS = Object.fromEntries([...CADA_DIA, ...DE_TORN, ...DE_SETMANA, ...DE_MES].map((m) => [m.id, m]));
export const DE_GRUP = { dia: [...CADA_DIA, ...DE_TORN], set: DE_SETMANA, mes: DE_MES };
export const AL_DIA = CADA_DIA.length + 3;

// Les del dia: les de sempre i tres més, triades amb el dia com a llavor. `open`: noms dels calabossos i modes oberts
export function tria(dia, open = []) {
  const R = rng(dia * 7919 + 13);
  const de = (L, n) => {
    const out = [];
    while (out.length < n) out.push(L.splice(Math.floor(R() * L.length), 1)[0].id);
    return out;
  };
  const obertes = DE_TORN.filter((m) => !m.when || open.includes(m.when));
  const dues = de(obertes.filter((m) => !m.rebots), 2);
  return [...CADA_DIA.map((m) => m.id), ...dues, ...de(obertes.filter((m) => !dues.includes(m.id)), 1)];
}

// ---------- La barra i els seus cofres ----------

export const FITES = [20, 40, 60, 80, 100];
export const COFRES = {
  dia: [{ granats: 20 }, { torxes: 1 }, { granats: 30 }, { claus: 1 }, { safirs: 20, espelmes: 1, cofre: 'fang' }],
  set: [{ granats: 80 }, { torxes: 4 }, { claus: 2 }, { granats: 150 }, { safirs: 60, cofre: 'or' }],
  mes: [{ granats: 200 }, { torxes: 6 }, { claus: 3 }, { granats: 300 }, { safirs: 150, cofre: 'negra' }],
};

// ---------- El passi del mes ----------

export const PER_NIVELL = 50; // segells
const de = (k, n) => ({ [k]: n });
// El que hi ha a cada nivell: la part de franc, la del passi de ferro i la del passi d'or
const DE_FRANC = [
  de('granats', 50), de('torxes', 2), de('safirs', 10), de('granats', 60), de('claus', 1),
  de('granats', 60), de('espelmes', 1), de('safirs', 10), de('torxes', 2), { cofre: 'fang' },
  de('granats', 80), de('torxes', 3), de('safirs', 15), de('granats', 80), de('claus', 1),
  de('granats', 90), de('espelmes', 1), de('safirs', 15), de('torxes', 3), { cofre: 'or' },
  de('granats', 100), de('torxes', 3), de('safirs', 20), de('granats', 100), de('claus', 2),
  de('granats', 120), de('espelmes', 1), de('safirs', 20), de('torxes', 4), { cofre: 'negra' },
];
export const NIVELLS = DE_FRANC.length;
const BONS = [[{ claus: 2 }, { cofre: 'or' }, { claus: 3 }, { cofre: 'or' }, { claus: 3 }, { cofre: 'negra' }], [{ cofre: 'or' }, { cofre: 'negra' }, { cofre: 'or' }, { cofre: 'negra' }, { cofre: 'or' }, { cofre: 'reial' }]];
export const COLUMNES = [
  { id: 'franc', name: 'De franc', premis: DE_FRANC },
  { id: 'passi1', name: 'Passi de ferro', icon: 'passi1', premis: DE_FRANC.map((_, i) => (i % 5 === 4 ? BONS[0][(i - 4) / 5] : { safirs: 100 })) },
  { id: 'passi2', name: 'Passi d’or', icon: 'passi2', premis: DE_FRANC.map((_, i) => (i % 5 === 4 ? BONS[1][(i - 4) / 5] : { safirs: 250 })) },
];
// Tots els safirs que dona una columna, si s'arriba al final
export const safirsDe = (col) => COLUMNES[col].premis.reduce((s, p) => s + (p.safirs || 0), 0);

// ---------- El desat ----------

// k: quin dia, setmana o mes és; ids: les missions; n: el que se'n porta fet; fetes: les que ja s'han recollit; cof: els cofres de la barra ja oberts
const grup = (k = 0) => ({ k, ids: [], n: {}, fetes: [], cof: [] });
const passiBuit = (k = 0) => ({ k, p: 0, fets: [[], [], []], pagats: [] }); // p: segells; pagats: les columnes de pagament que es tenen
// deute: el que s'havia guanyat i es va donar sol en canviar de dia, fins que s'ensenya
export const buides = () => ({ dia: grup(), set: grup(), mes: grup(), passi: passiBuit(), deute: null });

// Posa les missions que toquen si ha canviat el dia, la setmana o el mes. Retorna si ha canviat res
export function refresca(save, dia, open = []) {
  const m = save.mis;
  let canvi = false;
  const sols = [];
  const pk = mesDe(dia);
  for (const g of GRUPS) {
    const k = clauDe[g](dia);
    if (m[g].k === k && m[g].ids.length) continue;
    if (m[g].ids.length) sols.push(cobraTot(save, g).premi);
    m[g] = { ...grup(k), ids: g === 'dia' ? tria(dia, open) : DE_GRUP[g].map((x) => x.id) };
    canvi = true;
  }
  // El passi, després dels grups: el que s'hi acaba de recollir encara compta per al que es tanca
  if (m.passi.k !== pk) {
    if (m.passi.k) sols.push(cobraTotPassi(save));
    m.passi = passiBuit(pk);
    canvi = true;
  }
  const premi = suma(m.deute, ...sols);
  if (hiHa(premi)) m.deute = premi;
  return canvi;
}
export const hiHa = (p) => !!p && Object.entries(p).some(([, v]) => (Array.isArray(v) ? v.length > 0 : !!v));
// El que es va donar sol, per ensenyar-ho un sol cop
export function deute(save) {
  const p = save.mis.deute;
  save.mis.deute = null;
  return p;
}

// Suma avenços: { partida, enemics, cofre, puja, masmorra, arena, sales, elits, caps, camp, altars, fusions, reaccions, compres, tranquils, nivell, portals,
// ratxa, hores, mina, trams, barra, setmana }
export function progress(save, add) {
  for (const g of GRUPS) {
    const G = save.mis[g];
    for (const id of G.ids) {
      const { que, n, max } = MISSIONS[id];
      const got = add[que] || 0;
      if (got > 0) G.n[id] = Math.min(n, max ? Math.max(G.n[id] || 0, got) : (G.n[id] || 0) + got);
    }
  }
}

// Per a les proves: dona per fetes les primeres missions d'un grup, fins a sumar aquests segells
export function omple(save, g, segells) {
  let n = 0;
  for (const id of save.mis[g].ids) {
    if (n >= segells) break;
    save.mis[g].n[id] = MISSIONS[id].n;
    n += MISSIONS[id].p;
  }
}

// ---------- Recollir ----------

// Les missions d'un grup: { id, name, text, goal, n, p, done, paid }
export const llista = (save, g) =>
  save.mis[g].ids.map((id) => {
    const x = MISSIONS[id];
    const n = Math.min(x.n, save.mis[g].n[id] || 0);
    return { id, name: x.name, text: x.text, goal: x.n, n, p: x.p, done: n >= x.n, paid: save.mis[g].fetes.includes(id) };
  });
// Els segells que hi ha a la barra d'un grup
export const segells = (save, g) => Math.min(100, save.mis[g].fetes.reduce((s, id) => s + MISSIONS[id].p, 0));
// Recull una missió feta. Retorna els segells que dona, o 0
export function cobra(save, g, id) {
  const x = llista(save, g).find((q) => q.id === id);
  if (!x || !x.done || x.paid) return 0;
  const abans = segells(save, g);
  save.mis[g].fetes.push(id);
  save.mis.passi.p = Math.min(PER_NIVELL * NIVELLS, save.mis.passi.p + x.p);
  if (abans < 100 && segells(save, g) >= 100) progress(save, g === 'dia' ? { barra: 1 } : g === 'set' ? { setmana: 1 } : {});
  return x.p;
}
export const potCofre = (save, g, i) => segells(save, g) >= FITES[i] && !save.mis[g].cof.includes(i);
// Obre un cofre de la barra. Retorna el premi, o null
export function cobraCofre(save, g, i) {
  if (!COFRES[g][i] || !potCofre(save, g, i)) return null;
  save.mis[g].cof.push(i);
  return dona(save, COFRES[g][i]);
}
// Ho recull tot d'un cop: les missions fetes i els cofres que s'obren. Retorna { p: els segells, premi }
export function cobraTot(save, g) {
  const p = llista(save, g).reduce((s, x) => s + cobra(save, g, x.id), 0);
  return { p, premi: suma(...FITES.map((_, i) => cobraCofre(save, g, i))) };
}
export const perCobrar = (save, g) => llista(save, g).filter((x) => x.done && !x.paid).length + FITES.filter((_, i) => potCofre(save, g, i)).length;
export const pendents = (save) => GRUPS.reduce((s, g) => s + perCobrar(save, g), 0);

// El passi: fins a quin nivell s'ha arribat, i si es pot recollir el premi d'una columna a un nivell (comptant des de 0)
export const nivellPassi = (save) => Math.min(NIVELLS, Math.floor(save.mis.passi.p / PER_NIVELL));
export const obertPassi = (save, col) => !col || save.mis.passi.pagats.includes(col);
export const potPassi = (save, col, i) => obertPassi(save, col) && i < nivellPassi(save) && !save.mis.passi.fets[col].includes(i);
export function cobraPassi(save, col, i) {
  if (!COLUMNES[col] || !COLUMNES[col].premis[i] || !potPassi(save, col, i)) return null;
  save.mis.passi.fets[col].push(i);
  return dona(save, COLUMNES[col].premis[i]);
}
export const cobraTotPassi = (save) => suma(...COLUMNES.flatMap((c, col) => c.premis.map((_, i) => cobraPassi(save, col, i))));
export const pendentsPassi = (save) => COLUMNES.reduce((s, c, col) => s + c.premis.filter((_, i) => potPassi(save, col, i)).length, 0);
// Obre una columna de pagament, ja pagada (vegeu compres.js), fins que s'acabi el mes
export const potPagar = (save, id) => COLUMNES.findIndex((c) => c.id === id) > 0 && !save.mis.passi.pagats.includes(COLUMNES.findIndex((c) => c.id === id));
export function pagat(save, id) {
  const col = COLUMNES.findIndex((c) => c.id === id);
  if (!(col > 0) || save.mis.passi.pagats.includes(col)) return false;
  save.mis.passi.pagats.push(col);
  return true;
}

// Repara la part del desat que és d'aquest fitxer. Les missions d'un desat de fins a la 0.090 no hi passen: en surten de noves
export function normalitza(s, raw, num) {
  const m = raw.mis;
  s.mis = buides();
  if (!m || typeof m !== 'object' || !m.passi) return;
  const bons = (L, bo) => (Array.isArray(L) ? [...new Set(L.filter(bo))] : []);
  for (const g of GRUPS) {
    const q = m[g];
    if (!q || !Array.isArray(q.ids) || !q.ids.length || !q.ids.every((id) => DE_GRUP[g].some((x) => x.id === id))) continue;
    const G = (s.mis[g] = { ...grup(num(q.k)), ids: [...new Set(q.ids)] });
    for (const id of G.ids) {
      const n = Math.min(MISSIONS[id].n, num(q.n && q.n[id]));
      if (n) G.n[id] = n;
    }
    G.fetes = bons(q.fetes, (id) => G.ids.includes(id) && G.n[id] >= MISSIONS[id].n);
    G.cof = bons(q.cof, (i) => Number.isInteger(i) && i >= 0 && i < FITES.length);
  }
  const p = m.passi;
  s.mis.passi = { k: num(p.k), p: Math.min(PER_NIVELL * NIVELLS, num(p.p)), fets: COLUMNES.map((_, c) => bons(p.fets && p.fets[c], (i) => Number.isInteger(i) && i >= 0 && i < NIVELLS)), pagats: bons(p.pagats, (c) => c === 1 || c === 2) };
  if (m.deute && typeof m.deute === 'object') {
    const d = { cofres: [] };
    for (const k of ['granats', 'safirs', 'claus', 'torxes', 'espelmes']) if (num(m.deute[k])) d[k] = num(m.deute[k]);
    if (Array.isArray(m.deute.cofres)) d.cofres = m.deute.cofres.filter((id) => COFRE_IDS.includes(id));
    if (hiHa(d)) s.mis.deute = d;
  }
}
