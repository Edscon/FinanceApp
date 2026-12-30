// missions.js — les missions del dia, de la setmana i del mes, i el passi del mes. Només dades i regles (sense DOM).
//
// Cada missió feta dona segells. Els segells d'un grup omplen la seva barra, que té cinc cofres pel camí, i també compten tots per al passi: trenta
// nivells amb un premi de franc i dos de pagament. El passi torna a començar el primer dia de cada mes. El que s'havia guanyat i no s'havia recollit no es
// perd: es dona sol quan canvia el dia, la setmana o el mes.
import { rng } from './ink.js';
import { MONEDA_IDS, dona, suma } from './monedes.js';
import { COFRES as BAGULS, COFRE_IDS, vellesClaus } from './cofres.js';
import * as TEMPORADA from './temporada.js';
import * as ASSOL from './assoliments.js';
import * as GUIA from './guia.js';
import { avanca, buit, fesPassi, mesDe, nomesBons, normalitzaPassi, primerDia, setmanaDe } from './passis.js';

export { setmanaDe, mesDe };
export const GRUPS = ['dia', 'set', 'mes'];
const clauDe = { dia: (d) => d, set: setmanaDe, mes: mesDe };
// Els dies que falten perquè un grup torni a començar, a més del que queda d'avui
export const diesFins = (g, dia) => (g === 'dia' ? 0 : g === 'set' ? 6 - ((dia + 3) % 7) : primerDia(mesDe(dia) + 1) - dia - 1);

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
  M('nivell', 'nivell', 16, 20, 'Cada cop més fort', 'Arriba al nivell {n} en una partida.', { max: true }),
  M('portals', 'portals', 2, 20, 'Camí del far', 'Travessa {n} portals al viatge al far.', { when: 'far' }),
  M('ratxa', 'ratxa', 6, 20, 'Rebot net', 'Fes una ratxa de {n} rebots.', { max: true, rebots: true }),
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
// Les del primer dia, la primera setmana i el primer mes de qui comença: més fàcils de fer, i amb els cofres de la barra més bons (vegeu PRIMERS)
export const PRIMERES = {
  dia: [
    M('p_partida', 'partida', 1, 20, 'La primera nit', 'Juga una partida.'),
    M('p_enemics', 'enemics', 250, 20, 'Fer lloc', 'Venç {n} enemics.'),
    M('p_cofre', 'cofre', 1, 20, 'Què hi haurà?', 'Obre un cofre o una gerra.'),
    M('p_puja', 'puja', 1, 20, 'Una mica més fort', 'Millora un heroi, una peça o una millora permanent.'),
    M('p_nivell', 'nivell', 8, 10, 'Llum a les mans', 'Arriba al nivell {n} en una partida.', { max: true }),
    M('p_camp', 'camp', 3, 10, 'Mà dins del pany', 'Obre {n} cofres del camp a l’Eixam.'),
  ],
  set: [
    M('ps_partida', 'partida', 8, 20, 'Agafar el costum', 'Juga {n} partides.'),
    M('ps_enemics', 'enemics', 3000, 20, 'Ossos per tot arreu', 'Venç {n} enemics.'),
    M('ps_caps', 'caps', 2, 20, 'Ja no fan tanta por', 'Venç {n} caps finals.'),
    M('ps_cofre', 'cofre', 6, 10, 'Clau rere clau', 'Obre {n} cofres o gerres.'),
    M('ps_puja', 'puja', 6, 10, 'A cops de martell', 'Fes {n} millores: herois, peces o permanents.'),
    M('ps_masmorra', 'masmorra', 2, 10, 'Blau sota terra', 'Baixa {n} cops a la masmorra dels safirs.'),
    M('ps_arena', 'arena', 2, 10, 'Trepitjar la sorra', 'Juga {n} cops a l’Arena.'),
  ],
  mes: [
    M('pm_barra', 'barra', 7, 20, 'Set nits', 'Arriba als 100 segells del dia {n} vegades.'),
    M('pm_partida', 'partida', 30, 20, 'De la casa', 'Juga {n} partides.'),
    M('pm_caps', 'caps', 10, 20, 'Deu corones', 'Venç {n} caps finals.'),
    M('pm_setmana', 'setmana', 2, 10, 'Dues de dues', 'Arriba als 100 segells de la setmana {n} vegades.'),
    M('pm_cofre', 'cofre', 25, 10, 'Dit de lladre', 'Obre {n} cofres o gerres.'),
    M('pm_elits', 'elits', 60, 10, 'Els grossos també cauen', 'Venç {n} enemics forts.'),
    M('pm_masmorra', 'masmorra', 8, 10, 'Els ulls s’hi acostumen', 'Baixa {n} cops a la masmorra dels safirs.'),
  ],
};
export const MISSIONS = Object.fromEntries([...CADA_DIA, ...DE_TORN, ...DE_SETMANA, ...DE_MES, ...GRUPS.flatMap((g) => PRIMERES[g])].map((m) => [m.id, m]));
export const DE_GRUP = { dia: [...CADA_DIA, ...DE_TORN], set: DE_SETMANA, mes: DE_MES };
export const AL_DIA = CADA_DIA.length + 3;

// Les del dia: les de sempre i tres més, triades amb el dia com a llavor. `open`: els modes oberts que demana alguna missió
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
  dia: [{ granats: 20 }, { torxes: 1 }, { granats: 30 }, { cofre: 'fusta' }, { safirs: 20, cofre: 'fusta' }],
  set: [{ granats: 80 }, { torxes: 4 }, { cofre: 'ferro' }, { granats: 150 }, { safirs: 60, cofre: 'or' }],
  mes: [{ granats: 200 }, { torxes: 6 }, { cofre: 'or' }, { granats: 300 }, { safirs: 700 }],
};
// Els de qui comença
export const PRIMERS = {
  dia: [{ safirs: 40 }, { cofre: 'fusta' }, { granats: 60 }, { cofre: 'ferro' }, { safirs: 120, cofre: 'or' }],
  set: [{ safirs: 60 }, { cofre: 'ferro' }, { granats: 200 }, { cofre: 'or' }, { safirs: 250, cofre: 'ferrer' }],
  mes: [{ safirs: 150 }, { cofre: 'or' }, { granats: 400 }, { cofres: ['or', 'ferrer'] }, { safirs: 1200 }],
};
// Si, en començar, queden menys dies que aquests, la setmana o el mes següent també compta com el primer
const CURT = { dia: 0, set: 4, mes: 15 };
export const cofres = (save, g) => (save.mis[g].pr ? PRIMERS : COFRES)[g];

// ---------- El passi del mes ----------

export const PER_NIVELL = 50; // segells
const de = (k, n) => ({ [k]: n });
// El que hi ha a cada nivell: la part de franc, la del passi de ferro i la del passi d'or
const DE_FRANC = [
  de('granats', 50), de('torxes', 2), de('safirs', 10), de('granats', 60), { cofre: 'fusta' },
  de('granats', 60), de('espelmes', 1), de('safirs', 10), de('torxes', 2), de('safirs', 150),
  de('granats', 80), de('torxes', 3), de('safirs', 15), de('granats', 80), { cofre: 'ferro' },
  de('granats', 90), de('espelmes', 1), de('safirs', 15), de('torxes', 3), { cofre: 'or' },
  de('granats', 100), de('torxes', 3), de('safirs', 20), de('granats', 100), { cofre: 'ferrer' },
  de('granats', 120), de('espelmes', 1), de('safirs', 20), de('torxes', 4), de('safirs', 500),
];
export const NIVELLS = DE_FRANC.length;
const BONS = [[{ cofre: 'ferro' }, { cofre: 'or' }, { safirs: 325 }, { cofre: 'or' }, { cofre: 'ferrer' }, { safirs: 850 }], [{ cofre: 'or' }, { safirs: 1000 }, { cofre: 'or' }, { safirs: 1000 }, { cofre: 'or' }, { safirs: 2750 }]];
export const COLUMNES = [
  { id: 'franc', name: 'De franc', premis: DE_FRANC },
  { id: 'passi1', name: 'Passi de ferro', icon: 'passi1', premis: DE_FRANC.map((_, i) => (i % 5 === 4 ? BONS[0][(i - 4) / 5] : { safirs: 100 })) },
  { id: 'passi2', name: 'Passi d’or', icon: 'passi2', premis: DE_FRANC.map((_, i) => (i % 5 === 4 ? BONS[1][(i - 4) / 5] : { safirs: 250 })) },
];
// Tots els safirs que dona una columna, si s'arriba al final
export const safirsDe = (col) => COLUMNES[col].premis.reduce((s, p) => s + (p.safirs || 0), 0);

// ---------- El desat ----------

// k: quin dia, setmana o mes és; ids: les missions; n: el que se'n porta fet; fetes: les que ja s'han recollit; cof: els cofres de la barra ja oberts;
// pr: 1 si és el primer de qui comença, 2 si, a més, el següent també ho serà
const grup = (k = 0) => ({ k, ids: [], n: {}, fetes: [], cof: [], pr: 0 });
const passiBuit = (k = 0) => ({ k, ...buit() });
// deute: el que s'havia guanyat i es va donar sol en canviar de dia, fins que s'ensenya
export const buides = () => ({ dia: grup(), set: grup(), mes: grup(), passi: passiBuit(), deute: null });

// Posa les missions que toquen si ha canviat el dia, la setmana o el mes. Retorna si ha canviat res
export function refresca(save, dia, open = []) {
  const m = save.mis;
  let canvi = TEMPORADA.refresca(save, dia);
  const sols = [];
  let nou = false;
  const pk = mesDe(dia);
  for (const g of GRUPS) {
    const k = clauDe[g](dia);
    if (m[g].k === k && m[g].ids.length) continue;
    if (m[g].ids.length) sols.push(cobraTot(save, g).premi);
    const primer = m[g].k ? m[g].pr === 2 : !(save.stats.nits + save.stats.runs);
    const pr = primer ? (diesFins(g, dia) + 1 < CURT[g] ? 2 : 1) : 0;
    m[g] = { ...grup(k), pr, ids: pr ? PRIMERES[g].map((x) => x.id) : g === 'dia' ? tria(dia, open) : DE_GRUP[g].map((x) => x.id) };
    canvi = true;
    if (g === 'dia') nou = true;
  }
  if (nou) ASSOL.progress(save, { dies: 1 });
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
// ratxa, barra, setmana, dies, peca, combina, gerra, missio }
export function progress(save, add) {
  for (const g of GRUPS) avanca(save.mis[g], MISSIONS, add);
  TEMPORADA.progress(save, add);
  ASSOL.progress(save, add);
  GUIA.progress(save, add);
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
  PASSI.guanya(save, x.p);
  GUIA.progress(save, { missio: 1 });
  if (abans < 100 && segells(save, g) >= 100) progress(save, g === 'dia' ? { barra: 1 } : g === 'set' ? { setmana: 1 } : {});
  return x.p;
}
export const potCofre = (save, g, i) => segells(save, g) >= FITES[i] && !save.mis[g].cof.includes(i);
// Obre un cofre de la barra. Retorna el premi, o null
export function cobraCofre(save, g, i) {
  if (!COFRES[g][i] || !potCofre(save, g, i)) return null;
  save.mis[g].cof.push(i);
  return dona(save, cofres(save, g)[i]);
}
// Ho recull tot d'un cop: les missions fetes i els cofres que s'obren. Retorna { p: els segells, premi }
export function cobraTot(save, g) {
  const p = llista(save, g).reduce((s, x) => s + cobra(save, g, x.id), 0);
  return { p, premi: suma(...FITES.map((_, i) => cobraCofre(save, g, i))) };
}
export const perCobrar = (save, g) => llista(save, g).filter((x) => x.done && !x.paid).length + FITES.filter((_, i) => potCofre(save, g, i)).length;
export const pendents = (save) => GRUPS.reduce((s, g) => s + perCobrar(save, g), 0);

// El passi del mes (vegeu passis.js)
const PASSI = fesPassi({ lloc: (save) => save.mis.passi, columnes: () => COLUMNES, per: PER_NIVELL, dona, suma });
export const { nivell: nivellPassi, obert: obertPassi, pot: potPassi, cobra: cobraPassi, cobraTot: cobraTotPassi, pendents: pendentsPassi, potPagar, pagat } = PASSI;

// Repara la part del desat que és d'aquest fitxer. Les missions d'un desat de fins a la 0.090 no hi passen: en surten de noves
export function normalitza(s, raw, num) {
  const m = raw.mis;
  s.mis = buides();
  if (!m || typeof m !== 'object' || !m.passi) return;
  for (const g of GRUPS) {
    const q = m[g];
    if (!q || !Array.isArray(q.ids) || !q.ids.length || !q.ids.every((id) => (q.pr ? PRIMERES : DE_GRUP)[g].some((x) => x.id === id))) continue;
    const G = (s.mis[g] = { ...grup(num(q.k)), ids: [...new Set(q.ids)], pr: Math.min(2, num(q.pr)) });
    for (const id of G.ids) {
      const n = Math.min(MISSIONS[id].n, num(q.n && q.n[id]));
      if (n) G.n[id] = n;
    }
    G.fetes = nomesBons(q.fetes, (id) => G.ids.includes(id) && G.n[id] >= MISSIONS[id].n);
    G.cof = nomesBons(q.cof, (i) => Number.isInteger(i) && i >= 0 && i < FITES.length);
  }
  const p = m.passi;
  s.mis.passi = { k: num(p.k), ...normalitzaPassi(p, num, NIVELLS, PER_NIVELL) };
  if (m.deute && typeof m.deute === 'object') {
    const d = { cofres: vellesClaus(num(m.deute.claus)) };
    for (const k of MONEDA_IDS) if (num(m.deute[k])) d[k] = num(m.deute[k]);
    for (const id of Array.isArray(m.deute.cofres) ? m.deute.cofres.filter((x) => COFRE_IDS.includes(x)) : []) {
      if (BAGULS[id].gerra) d.safirs = (d.safirs || 0) + BAGULS[id].safirs; // fins a la 0.096 les gerres tenien clau
      else d.cofres.push(id);
    }
    if (hiHa(d)) s.mis.deute = d;
  }
}
