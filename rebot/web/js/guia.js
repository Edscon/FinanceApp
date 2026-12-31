// guia.js — les missions que ensenyen el joc, a dalt de l'inici: una cada cop, amb un petit premi que es reclama allà mateix. Només dades i regles (sense DOM).
//
// La primera és sempre jugar. Després van en aquest ordre, però les que surten d'una cosa que es pot fer ara mateix (`ara`: hi ha dues peces per combinar, un
// heroi per pujar…) passen al davant, i les que demanen una clau, una moneda o unes peces que encara no es tenen (`quan`) esperen: no se'n pot quedar cap encallada.
// Cada una es fa un sol cop.
import * as EQUIP from './equip.js';
import { dona } from './monedes.js';
import { COFRES, COFRE_IDS, preu } from './cofres.js';
import { fragsDe, calen } from './fragments.js';
import { OBRE_FAR, SOLS, capsVencuts, vencut } from './mapes.js';
import { preuMillora } from './meta.js';

const juga = ['juga'];
const compta = (k) => (save) => save.ass.n[k] || 0; // el que ja compten els assoliments
const cops = (k) => (save) => save.guia.n[k] || 0; // el que es compta aquí
const duu = (save) => Object.keys(EQUIP.duu(save)).length;
const millores = (save) => Object.values(save.mil).reduce((a, b) => a + b, 0);
const pujades = (save) => Math.max(1, ...Object.values(save.lvl)) - 1;
// El cofre que es pot obrir amb una clau que ja es té, o undefined
const perObrir = (save) => COFRE_IDS.find((id) => save.cofres[id] > 0 && preu(save, id, 1).amb === 'clau' && preu(save, id, 1).pot);
const llocs = (save) => new Set(save.equip.peces.map((p) => EQUIP.PECES[p.m].lloc)).size; // en quants llocs es pot portar alguna cosa
const potPagar = (save) => preuMillora(save) !== null && save.granats >= preuMillora(save);
// Si porta alguna peça que es pugui millorar amb els granats que té
const potMillorar = (save) => Object.values(EQUIP.duu(save)).map((i) => EQUIP.costMillora(EQUIP.peca(save, i))).some((c) => c.n && c.preu <= save.granats);
const potPujar = (save) => save.heroes.some((id) => calen(save, id) && fragsDe(save, id) >= calen(save, id));

// n: quant se'n demana; fa(save): quant se'n porta; quan(save): si ja es pot demanar; ara(save): si és una cosa que es pot fer ara mateix; va: on es fa
const G = (id, text, n, fa, va, premi, o = {}) => ({ id, text, n, fa, va, premi, ...o });
export const GUIA = [
  G('partida', 'Juga la primera partida', 1, compta('partida'), juga, { cofre: 'fusta' }),
  G('cofre', 'Obre un cofre amb la clau que has guanyat', 1, compta('cofre'), ['botiga', 'cofres'], { safirs: 40 }, { quan: perObrir, ara: perObrir, mira: perObrir }),
  G('equip', 'Porta {n} peces d’equip posades', 2, duu, ['equip'], { cofre: 'fusta' }, { quan: (save) => llocs(save) > 1, ara: (save) => llocs(save) > 1 }),
  G('peca', 'Millora una peça d’equip', 1, cops('peca'), ['equip'], { granats: 40 }, { quan: potMillorar }),
  G('millora', 'Aconsegueix una millora permanent', 1, millores, ['millores'], { granats: 60 }, { quan: potPagar, ara: potPagar }),
  G('missio', 'Reclama una missió del dia', 1, cops('missio'), ['missions', 'dia'], { safirs: 30 }),
  G('combina', 'Tens peces que es poden combinar: puja’n una de grau', 1, cops('combina'), ['equip'], { safirs: 60 }, { quan: (save) => !!EQUIP.perPujar(save), ara: (save) => !!EQUIP.perPujar(save) }),
  G('heroi', 'Tens prou fragments: puja un heroi de nivell', 1, pujades, ['herois'], { safirs: 80 }, { quan: potPujar, ara: potPujar }),
  G('gerra', 'Tens prou safirs: obre una gerra', 1, cops('gerra'), ['botiga', 'gerres'], { safirs: 50 }, { quan: (save) => save.safirs >= COFRES.fang.safirs, ara: (save) => save.safirs >= COFRES.fang.safirs, mira: () => 'fang' }),
  G('camp', 'Obre {n} cofres del camp en les partides', 5, compta('camp'), juga, { cofre: 'fusta' }),
  G('fusio', 'Fusiona dos artefactes en una partida', 1, compta('fusions'), juga, { safirs: 40 }),
  G('masmorra', 'Baixa a la masmorra dels safirs', 1, compta('masmorra'), ['masmorres'], { espelmes: 1 }),
  G('cap', 'Venç un cap final', 1, compta('caps'), juga, { cofre: 'ferro' }),
  G('arena', 'Juga una partida a l’Arena', 1, compta('arena'), ['arena'], { granats: 50 }),
  G('tranquil', 'Desperta un monstre tranquil i venç-lo', 1, compta('tranquils'), juga, { cofre: 'ferro' }),
  G('dificil', 'Supera el primer mapa en Difícil', 2, (save) => vencut(save, SOLS[0]), juga, { safirs: 80 }),
  G('millores', 'Aconsegueix {n} millores permanents', 5, millores, ['millores'], { granats: 100 }, { quan: potPagar }),
  G('colla', 'Tingues {n} herois', 2, (save) => save.heroes.length, ['botiga', 'gerres'], { safirs: 100 }),
  G('infern', 'Supera l’Infern d’un mapa i obre’n un altre', 3, (save) => Math.max(...SOLS.map((id) => vencut(save, id))), juga, { cofre: 'or', safirs: 60 }),
  G('far', 'Venç els caps de {n} mapes i obre el viatge al far', OBRE_FAR, capsVencuts, juga, { cofre: 'ferrer' }),
];
export const DE_GUIA = Object.fromEntries(GUIA.map((g) => [g.id, g]));
const COMPTADES = ['peca', 'combina', 'gerra', 'missio'];

// save.guia = { n: { què: quant }, fetes: [les que ja s'han reclamat] }
export const buida = () => ({ n: {}, fetes: [] });
export function progress(save, add) {
  for (const k of COMPTADES) if (add[k] > 0) save.guia.n[k] = Math.min(999, (save.guia.n[k] || 0) + add[k]);
}

const estat = (save, g) => {
  const n = Math.min(g.n, g.fa(save));
  return { id: g.id, text: g.text, goal: g.n, n, premi: g.premi, va: g.va, done: n >= g.n, mira: g.mira ? g.mira(save) : null };
};
// La que toca: primer una de feta, per reclamar; després, jugar, si encara no s'ha jugat mai; una que es pugui fer ara mateix; i si no, la següent. null si no en
// queda cap que es pugui fer
export function actual(save) {
  const L = GUIA.filter((g) => !save.guia.fetes.includes(g.id));
  const g = L.find((x) => x.fa(save) >= x.n) || L.find((x) => x.id === 'partida') || L.find((x) => x.ara && x.ara(save)) || L.find((x) => !x.quan || x.quan(save));
  return g ? estat(save, g) : null;
}
// Reclama el premi. Retorna el que dona, o null si encara no toca
export function cobra(save, id) {
  const g = DE_GUIA[id];
  if (!g || save.guia.fetes.includes(id) || !estat(save, g).done) return null;
  save.guia.fetes.push(id);
  return dona(save, g.premi);
}

// Repara la part del desat que és d'aquest fitxer. Qui ja jugava abans que n'hi hagués (0.103) no ha d'aprendre el que ja sap: només li queden les que no té fetes
// i són una fita de debò
const FITES = ['dificil', 'millores', 'colla', 'infern', 'far', 'tranquil', 'gerra', 'heroi', 'combina'];
export function normalitza(s, raw, num) {
  s.guia = buida();
  const q = raw.guia;
  if (q && typeof q === 'object') {
    for (const k of COMPTADES) if (num(q.n && q.n[k])) s.guia.n[k] = Math.min(999, num(q.n[k]));
    s.guia.fetes = [...new Set(Array.isArray(q.fetes) ? q.fetes.filter((id) => DE_GUIA[id]) : [])];
  } else if (num(raw.stats && raw.stats.nits) + num(raw.stats && raw.stats.runs) >= 3) s.guia.fetes = GUIA.filter((g) => !FITES.includes(g.id) || g.fa(s) >= g.n).map((g) => g.id);
}
