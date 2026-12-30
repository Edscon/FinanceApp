// arena.js — L'Arena, vista des de l'inici: qui hi pots portar avui, el rànquing de la setmana i els premis. Només dades i regles (sense DOM).
// El que passa a dins és a eixam-arena.js. Cada dia, tothom tria entre les mateixes tres coses de cada, i amb el mateix nivell: aquí no compten ni les
// millores ni l'equip que es tingui. Les marques dels altres encara són de mostra: la gent de debò arriba amb els comptes.
import { HEROES } from './data.js';
import { ARTEFACTES, INICI, SORRA } from './eixam-dades.js';
import { hash } from './eixam-camp.js';
import { alEixam, rarDe } from './herois.js';
import * as EQUIP from './equip.js';
import { progress } from './missions.js';
import { engreixa } from './corb.js';
import { dona } from './monedes.js';

export const AL_DIA = 3; // les entrades de cada dia
export const DE_CADA = 3; // herois, peces i habilitats per triar
const HEROIS = Object.keys(HEROES);
const BO = 2; // de quina raresa ha de ser, com a mínim, un dels tres: rar

// dia i n: quantes entrades se n'han fet avui. set: la setmana de la marca; t, h, k i l: els segons, l'heroi, els enemics i el nivell de la millor. rec: el
// màxim de sempre, i recH, amb quin heroi. cops: les vegades que s'hi ha entrat. premi: el d'una setmana ja tancada, fins que es recull ({ set, lloc, t })
export const buida = () => ({ dia: 0, n: 0, set: 0, t: 0, h: null, k: 0, l: 1, rec: 0, recH: null, cops: 0, premi: null });

// ---------- Les setmanes ----------

// Els dies es compten des de l'1 de gener de 1970, que era dijous: les setmanes comencen en dilluns
export const setmana = (dia) => Math.floor((dia + 3) / 7);
// Els dies que falten perquè s'acabi, a més del que queda d'avui
export const diesFins = (dia) => 6 - ((dia + 3) % 7);

// ---------- El que es pot triar ----------

// n coses d'una llista, triades amb el dia: sempre les mateixes per a tothom
function tria(L, n, dia, clau) {
  const R = [...L];
  const out = [];
  for (let i = 0; i < n && R.length; i++) out.push(R.splice(Math.floor(hash(dia, clau, i) * R.length), 1)[0]);
  return out;
}
export function ofertes(dia) {
  // Sempre hi ha un heroi dels bons, perquè qui no el té el pugui provar
  const bo = tria(HEROIS.filter((id) => rarDe(id) >= BO), 1, dia, 701);
  const altres = tria(HEROIS.filter((id) => rarDe(id) < BO), DE_CADA - 1, dia, 702);
  const herois = tria([...bo, ...altres], DE_CADA, dia, 703);
  const llocs = tria(EQUIP.LLOC_IDS, DE_CADA, dia, 704);
  const peces = llocs.map((l, i) => EQUIP.nova(EQUIP.MODELS[l][Math.floor(hash(dia, 705, i) * EQUIP.MODELS[l].length)], SORRA.grau, SORRA.millora));
  const seus = new Set(herois.map((id) => INICI[id]));
  const habilitats = tria(Object.keys(ARTEFACTES).filter((id) => !ARTEFACTES[id].tal && !seus.has(id)), DE_CADA, dia, 706);
  return { herois, peces, habilitats };
}
// El que cal per començar una partida amb el que s'ha triat (vegeu `create` a eixam.js). Amb el mateix dia, l'Arena és sempre la mateixa
export function dePartida(dia, { heroi, peca, habilitat }) {
  const save = { equip: EQUIP.buit(), granats: 0, hero: heroi };
  EQUIP.posa(save, EQUIP.guarda(save, { ...peca }).peca.i);
  return { seed: dia * 7 + 3, sorra: true, ...alEixam(heroi, SORRA.nivell, {}, EQUIP.sumari(save)), amb: [habilitat] };
}

// ---------- Entrar-hi i sortir-ne ----------

export const queden = (save, dia) => (save.arena.dia === dia ? Math.max(0, AL_DIA - save.arena.n) : AL_DIA);
export function entra(save, dia) {
  if (!queden(save, dia)) return false;
  if (save.arena.dia !== dia) Object.assign(save.arena, { dia, n: 0 });
  save.arena.n++;
  save.arena.cops++;
  return true;
}
// La millor marca d'aquesta setmana, en segons
export const marca = (save, dia) => (save.arena.set === setmana(dia) ? save.arena.t : 0);

// Tanca una partida. n: { t: segons, heroi, kills, level }. Retorna { t, abans: la marca que hi havia, lloc, era: el lloc d'abans, record, sempre: si és el
// màxim de sempre, seguent }
export function tanca(save, dia, n) {
  const a = save.arena;
  const set = setmana(dia);
  const t = Math.floor(n.t);
  const abans = marca(save, dia);
  const era = abans ? lloc(abans, set) : null;
  const sempre = a.rec > 0 && t > a.rec;
  if (t > abans) Object.assign(a, { set, t, h: n.heroi, k: n.kills, l: n.level });
  if (t > a.rec) Object.assign(a, { rec: t, recH: n.heroi });
  engreixa(save, { kills: n.kills });
  progress(save, { partida: 1, arena: 1, enemics: n.kills, nivell: n.level });
  const top = Math.max(abans, t);
  return { t, abans, lloc: lloc(top, set), era, record: t > abans, sempre, seguent: seguent(top, set) };
}

// ---------- El rànquing ----------

export const TOTS = 100;
const NOMS = ['Corb', 'Cendra', 'Boira', 'Xiprer', 'Grèvol', 'Òliba', 'Brasa', 'Molsa', 'Llop', 'Ferro', 'Gebre', 'Ombra', 'Murtra', 'Roure', 'Estella', 'Fosca', 'Mussol', 'Garbí', 'Rovell', 'Sutge', 'Falç', 'Teixó', 'Escata', 'Pòlvora', 'Serp', 'Tro', 'Vesper', 'Naufrag', 'Marfull', 'Clot', 'Drac', 'Arç', 'Pedra', 'Bruc', 'Càntir', 'Guineu', 'Niu', 'Ronc', 'Sorra', 'Tió', 'Urc', 'Voltor'];
const FORMES = [(n) => n, (n, k) => `${n}${10 + (k % 89)}`, (n) => `${n}_`, (n, k) => `${n}.${1980 + (k % 31)}`, (n) => `el${n}`, (n, k) => `${n}${NOMS[(k * 7) % NOMS.length].toLowerCase()}`, (n) => n.toLowerCase(), (n, k) => `${n}_${k % 10}`];
// Els segons que aguanta qui queda en cada lloc: [lloc, segons]. Entremig, en proporció
const CORBA = [[1, 1025], [3, 900], [10, 735], [25, 585], [50, 430], [80, 250], [99, 95]];
const setmanes = new Map();
// Noranta-nou noms, sense cap de repetit. sal: perquè cada llista en tingui uns altres
export function noms(sal = 721) {
  const L = new Set();
  for (let i = 1; i < TOTS; i++) {
    let name = '';
    // Ni repetits ni de més de deu lletres, que a la fila no hi cabrien
    for (let k = 0; !name || L.has(name) || [...name].length > 10; k++) {
      const q = Math.floor(hash(i, k, sal) * 1e6);
      name = FORMES[q % FORMES.length](NOMS[Math.floor(q / 8) % NOMS.length], Math.floor(q / 500));
    }
    L.add(name);
  }
  return [...L];
}
const SEMPRE = 1.34; // les millors marques de sempre (set 0), al costat de les d'una setmana
// Les marques d'una setmana, de dalt a baix: { id, name, t, h }. set 0: les de sempre
export function marques(set) {
  if (setmanes.has(set)) return setmanes.get(set);
  const L = [];
  const qui = noms();
  for (let i = 1; i < TOTS; i++) {
    const j = CORBA.findIndex(([l]) => l >= i) || 1;
    const [[a, u], [b, v]] = [CORBA[j - 1], CORBA[j]];
    const t = Math.round((u + ((v - u) * (i - a)) / (b - a)) * (0.95 + 0.1 * hash(set, i, 720)) * (set ? 1 : SEMPRE));
    L.push({ id: i, name: qui[i - 1], t, h: HEROIS[Math.floor(hash(set, i, 722) * HEROIS.length)] });
  }
  L.sort((a, b) => b.t - a.t || a.id - b.id);
  if (setmanes.size > 6) setmanes.clear();
  setmanes.set(set, L);
  return L;
}
// En quin lloc queda qui ha aguantat aquests segons (empatant, passa)
export const lloc = (t, set) => 1 + marques(set).filter((m) => m.t > t).length;
// Qui té just a sobre, i els segons que li falten
export function seguent(t, set) {
  const L = marques(set).filter((m) => m.t > t);
  return L.length ? { ...L[L.length - 1], falten: L[L.length - 1].t - Math.floor(t) } : null;
}
// ---------- Els premis ----------

// Fins a quin lloc val cada un, i què dona
export const PREMIS = [
  { fins: 1, safirs: 300, granats: 500, espelmes: 2 },
  { fins: 2, safirs: 200, granats: 350, espelmes: 1 },
  { fins: 3, safirs: 150, granats: 250, espelmes: 1 },
  { fins: 10, safirs: 80, granats: 150 },
  { fins: 25, safirs: 50, granats: 100 },
  { fins: 50, safirs: 30, granats: 60 },
  { fins: TOTS, safirs: 15, granats: 30 },
];
export const premiDe = (n) => PREMIS.find((p) => n <= p.fins) || PREMIS[PREMIS.length - 1]; // amb gent de debò es pot quedar més avall del cent
// Amb el rànquing de debò, l'últim lloc que se n'ha sabut: és el que compta per al premi de la setmana
export function apuntaLloc(save, dia, jo) {
  if (jo && jo.n >= 1) save.arena.real = { set: setmana(dia), n: Math.floor(jo.n) };
}
// Si la setmana de la marca ja s'ha acabat, en deixa el premi a punt. Retorna si n'hi ha cap per recollir
export function tancaSetmana(save, dia) {
  const a = save.arena;
  if (a.t && a.set < setmana(dia)) {
    a.premi = { set: a.set, t: a.t, lloc: a.real && a.real.set === a.set ? a.real.n : lloc(a.t, a.set) };
    Object.assign(a, { t: 0, h: null, k: 0, l: 1 });
  }
  return !!a.premi;
}
// Recull el premi. Retorna { lloc, t, safirs, granats, espelmes }
export function cobra(save) {
  const p = save.arena.premi;
  if (!p) return null;
  const { safirs, granats, espelmes = 0 } = premiDe(p.lloc);
  save.arena.premi = null;
  return { lloc: p.lloc, t: p.t, ...dona(save, { safirs, granats, espelmes }) };
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  const q = raw.arena;
  if (!q || typeof q !== 'object') return;
  const p = q.premi;
  s.arena = {
    dia: num(q.dia), n: num(q.n), set: num(q.set), t: num(q.t), h: HEROES[q.h] ? q.h : null, k: num(q.k), l: Math.max(1, num(q.l)), rec: num(q.rec), recH: HEROES[q.recH] ? q.recH : null, cops: num(q.cops),
    premi: p && typeof p === 'object' && num(p.lloc) >= 1 ? { set: num(p.set), t: num(p.t), lloc: num(p.lloc) } : null,
    ...(q.real && num(q.real.n) >= 1 ? { real: { set: num(q.real.set), n: num(q.real.n) } } : {}),
  };
}
