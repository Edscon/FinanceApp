// assoliments.js — els assoliments: el que es va sumant amb tot el que es juga, des del primer dia. Només dades i regles (sense DOM).
//
// Cada un té uns quants esglaons, i cada esglaó es recull un cop i dona safirs. És d'on en surten més, jugant: les primeres cinc hores en donen uns quants
// milers, i després costen cada cop més.
import { HEROES } from './data.js';
import { MAPES, DARRER, MAX_GRAU, FONS } from './eixam-dades.js';

// que: el que es va sumant (el mateix que les missions; vegeu `progress` a missions.js), o de(save): el que es mira al desat. max: es queda amb el millor.
// un: com es diu quan només se'n demana un
// fites: [quant se'n demana, els safirs que dona]
const A = (id, icon, name, text, fites, o) => ({ id, icon, name, text, fites, ...o });
const SOLS = MAPES.filter((id) => id !== DARRER);
const caps = (save, id) => Math.min(MAX_GRAU + 1, (save.rec.caps && save.rec.caps[id]) || 0);
export const LLISTA = [
  A('partides', 'eixam', 'Ofici de nit', 'Juga {n} partides', [[1, 80], [5, 150], [15, 250], [40, 400], [100, 550], [250, 900], [600, 1250]], { que: 'partida', un: 'Juga una partida' }),
  A('enemics', 'skull', 'Pila d’ossos', 'Venç {n} enemics', [[1000, 100], [5000, 150], [20000, 250], [60000, 400], [150000, 550], [400000, 900], [1000000, 1500]], { que: 'enemics' }),
  A('caps', 'corona', 'Caçador de caps', 'Venç {n} caps finals', [[1, 120], [4, 190], [12, 300], [30, 500], [80, 750], [200, 1100]], { que: 'caps', un: 'Venç un cap final' }),
  A('mapes', 'mapes', 'Mapa en mà', 'Supera {n} dificultats, sumant tots els mapes', [[1, 120], [2, 190], [4, 300], [6, 500], [9, 600], [13, 800], [20, 1250]], { un: 'Supera una dificultat de qualsevol mapa', de: (save) => SOLS.reduce((n, id) => n + caps(save, id), 0) }),
  A('forts', 'elite', 'Els grossos, primer', 'Venç {n} enemics forts', [[10, 100], [60, 190], [200, 300], [600, 500], [2000, 900]], { que: 'elits' }),
  A('tranquils', 'eq_llop', 'No desperteu la bèstia', 'Venç {n} monstres tranquils', [[1, 100], [5, 190], [20, 300], [60, 500], [150, 750]], { que: 'tranquils', un: 'Venç un monstre tranquil' }),
  A('nivell', 'estrella', 'Pujar de pressa', 'Arriba al nivell {n} en una partida', [[12, 100], [18, 150], [24, 250], [30, 400], [40, 600]], { que: 'nivell', max: true }),
  A('fusions', 'combina', 'Mans a la fornal', 'Fes {n} fusions', [[3, 100], [15, 190], [60, 300], [200, 500], [600, 900]], { que: 'fusions' }),
  A('reaccions', 'mn_llamp', 'Tot espurneja', 'Fes {n} reaccions', [[300, 80], [3000, 150], [15000, 250], [60000, 450], [200000, 750]], { que: 'reaccions' }),
  A('camp', 'cofre', 'Cap pany tancat', 'Obre {n} cofres del camp', [[20, 80], [100, 150], [400, 250], [1500, 450], [5000, 750]], { que: 'camp' }),
  A('altars', 'ofrena', 'Ofrenes', 'Omple {n} altars', [[5, 80], [30, 150], [120, 250], [500, 450]], { que: 'altars' }),
  A('cofres', 'clau_or', 'Clauer', 'Obre {n} cofres o gerres', [[3, 100], [15, 190], [50, 300], [150, 500], [500, 900]], { que: 'cofre' }),
  A('masmorra', 'masmorra', 'Mirada blava', 'Baixa {n} cops a la masmorra dels safirs', [[1, 80], [6, 150], [25, 300], [80, 550]], { que: 'masmorra', un: 'Baixa a la masmorra dels safirs' }),
  A('arena', 'arena', 'Crits de la grada', 'Juga {n} cops a l’Arena', [[1, 80], [6, 150], [25, 300], [80, 550]], { que: 'arena', un: 'Juga a l’Arena' }),
  A('millores', 'nav_millores', 'Cada cop més dur', 'Aconsegueix {n} millores permanents', [[3, 100], [8, 190], [16, 300], [30, 500], [50, 750], [80, 1250]], { de: (save) => Object.values(save.mil).reduce((a, b) => a + b, 0) }),
  A('equip', 'nav_equip', 'Bona planxa', 'Porta una peça fins al grau {n}', [[2, 100], [3, 190], [4, 300], [5, 450], [6, 600], [7, 900], [9, 1500]], { de: (save) => save.equip.peces.reduce((n, p) => Math.max(n, p.r + 1), 0) }),
  A('herois', 'nav_herois', 'Fes colla', 'Tingues {n} herois', [[2, 150], [4, 250], [7, 400], [11, 550], [16, 750], [22, 1000], [Object.keys(HEROES).length, 1900]], { de: (save) => save.heroes.length }),
  A('heroi', 'frag2', 'A pols', 'Puja un heroi al nivell {n}', [[2, 100], [4, 190], [6, 300], [8, 500], [10, 900]], { de: (save) => Math.max(1, ...Object.values(save.lvl)) }),
  A('abisme', 'mapa_grau3', 'Sense llum', 'Baixa al nivell {n} de l’Abisme', [[3, 250], [10, 400], [25, 600], [60, 900], [150, 1250], [FONS.max, 3750]], { de: (save) => Math.max(0, ...Object.values(save.mapa.fons)) }),
  A('dies', 'rellotge', 'De la casa', 'Entra {n} dies al joc', [[2, 100], [5, 190], [10, 250], [20, 400], [45, 600], [100, 1100]], { que: 'dies' }),
];
export const ASSOLIMENT = Object.fromEntries(LLISTA.map((a) => [a.id, a]));

// save.ass = { n: { que: quant }, fets: { id: quants esglaons s'han recollit } }
export const buit = () => ({ n: {}, fets: {} });
const SUMEN = new Set(LLISTA.filter((a) => a.que && !a.max).map((a) => a.que));
const MILLOR = new Set(LLISTA.filter((a) => a.max).map((a) => a.que));
export function progress(save, add) {
  const N = save.ass.n;
  for (const k in add) {
    if (!(add[k] > 0)) continue;
    if (SUMEN.has(k)) N[k] = (N[k] || 0) + add[k];
    else if (MILLOR.has(k)) N[k] = Math.max(N[k] || 0, add[k]);
  }
}

// Com està cada un, pel primer esglaó que encara no s'ha recollit: { id, icon, name, text, n, goal, safirs, k: quin esglaó és, de: quants n'hi ha, done, paid }
export function estat(save, a) {
  const de = a.fites.length;
  const k = Math.min(save.ass.fets[a.id] || 0, de);
  const [goal, safirs] = a.fites[Math.min(k, de - 1)];
  const n = a.de ? a.de(save) : save.ass.n[a.que] || 0;
  return { id: a.id, icon: a.icon, name: a.name, text: goal === 1 && a.un ? a.un : a.text, n: Math.min(goal, n), goal, safirs, k, de, done: n >= goal, paid: k >= de };
}
export const llista = (save) => LLISTA.map((a) => estat(save, a));
export const perCobrar = (save) => llista(save).filter((x) => x.done && !x.paid).length;
// Recull un esglaó. Retorna el premi, o null si encara no toca
export function cobra(save, id) {
  const a = ASSOLIMENT[id];
  const x = a && estat(save, a);
  if (!x || !x.done || x.paid) return null;
  save.ass.fets[id] = x.k + 1;
  save.safirs += x.safirs;
  return { safirs: x.safirs };
}
export function cobraTot(save) {
  let safirs = 0;
  for (const a of LLISTA) for (let p; (p = cobra(save, a.id)); ) safirs += p.safirs;
  return safirs ? { safirs } : {};
}
// Els esglaons recollits, i tots els que hi ha
export const recollits = (save) => [LLISTA.reduce((n, a) => n + Math.min(a.fites.length, save.ass.fets[a.id] || 0), 0), LLISTA.reduce((n, a) => n + a.fites.length, 0)];

// Repara la part del desat que és d'aquest fitxer. Qui ja jugava abans que n'hi hagués (0.101) comença amb el que en diuen les estadístiques
export function normalitza(s, raw, num) {
  s.ass = buit();
  const q = raw.ass;
  if (!q || typeof q !== 'object') {
    const st = raw.stats || {};
    progress(s, { partida: num(st.runs) + num(st.nits), caps: num(st.albes) + num(st.wins), enemics: num(st.kills) });
    return;
  }
  for (const k of [...SUMEN, ...MILLOR]) {
    const n = num(q.n && q.n[k]);
    if (n) s.ass.n[k] = n;
  }
  for (const a of LLISTA) {
    const n = Math.min(a.fites.length, num(q.fets && q.fets[a.id]));
    if (n) s.ass.fets[a.id] = n;
  }
}
