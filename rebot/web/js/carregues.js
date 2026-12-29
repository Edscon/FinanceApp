// carregues.js — quins dibuixos calen a cada lloc del joc, i en quin ordre es demanen. Primer, el que es veu a la pantalla d'inici; després, el mode
// triat, mapa per mapa. Així es pot començar a jugar de seguida, i no es baixa el que no es fa servir. Les llistes surten de les dades (enemics,
// camps, sales): el que s'hi afegeixi també es carrega. Una llista pot dir dibuixos o fulls sencers (vegeu imatges.js).
import { TAULA, FULLS } from './taula-art.js';
import { HEROES, ENEMIES } from './data.js';
import { companys } from './herois.js';
import { SOLES } from './taula-icones.js';
import { NITS, FOES, MAPES, MITJOS, PRIMER, TRANQUILS, TRETS, SORRA } from './eixam-dades.js';
import { LLOCS } from './eixam-camp.js';
import { DUNGEONS } from './run.js';
import { triat } from './mapes.js';
import { THEMES, imatgesDe } from './scene.js';

const NOMS = Object.keys(TAULA);
// Un personatge amb totes les seves postures i estats: rata, rata_a; flor, flor2, flor2_tancada…
const memoria = new Map();
export function totDe(base) {
  if (!memoria.has(base)) memoria.set(base, NOMS.filter((n) => n.startsWith(base) && !n.endsWith('_bola') && /^($|[\d_])/.test(n.slice(base.length))));
  return memoria.get(base);
}
const fulls = (id) => FULLS.filter((f) => f.replace(/\d+$/, '') === `full_${id}`);
// Tots els dibuixos que surten, pel nom, dins d'unes dades
function anomenats(dades, L = new Set()) {
  if (typeof dades === 'string') TAULA[dades] && L.add(dades);
  else if (dades && typeof dades === 'object') for (const v of Object.values(dades)) anomenats(v, L);
  return L;
}
const heroi = (id) => totDe(HEROES[id].sprite);

// ---------- L'Eixam ----------

// Els enemics d'un mapa, i el que llancen. mes: els que no vénen amb l'eixam (els tranquils i el cap final)
function deGent(mapa, mes = []) {
  const N = NITS[mapa];
  const F = new Set([N.primers, N.esbart, ...(N.elits || []), ...mes, ...N.etapes.flatMap((e) => Object.keys(e.mix))].filter((f) => FOES[f]));
  for (const f of [...F]) if (FOES[f].parts) F.add(FOES[f].parts[0]);
  const L = new Set();
  for (const f of F) for (const base of [FOES[f].sprite, FOES[f].fora, FOES[f].nu]) if (base) for (const n of totDe(base)) L.add(n);
  for (const f of F) for (const n of FOES[f].amb || []) L.add(n); // el que llança
  return L;
}
// Els dibuixos propis d'un mapa: els enemics, les coses del camp i el portal
export function delMapa(mapa) {
  if (mapa === SORRA.nit) return deLArena();
  const L = new Set(deGent(mapa, [TRANQUILS[mapa], NITS[mapa].cap]));
  for (const n of anomenats(LLOCS[mapa].barris, L)) L.add(n);
  for (const n of [`portal_${mapa}`, ...(mapa === 'far' || mapa === 'masmorra' ? NOMS.filter((k) => k.startsWith(mapa === 'far' ? 'far_' : 'mas_')) : [])]) if (TAULA[n]) L.add(n);
  return [...L];
}
// L'Arena: els de tots els mapes, i el clos
function deLArena() {
  const L = new Set(NOMS.filter((n) => n.startsWith('are_')));
  for (const m of [PRIMER, ...MITJOS]) for (const n of deGent(m)) L.add(n);
  return [...L];
}
// Els que surten a tots els mapes
const SEMPRE = ['fanal_ences', 'cofre_fusta', ...NOMS.filter((n) => TAULA[n].length > 5 && FULLS[TAULA[n][5]].startsWith('full_comu'))];
// Els que es veuran en aquest mapa, per ordre: l'heroi, els enemics, les coses del camp i el que hi ha a tot arreu
export const enOrdre = (mapa, hero) => [...new Set([...heroi(hero), ...delMapa(mapa), ...SEMPRE])];
// El que cal per jugar en un mapa: el que és comú a tots, el terra, l'heroi i el que hi ha en aquest
const COMU = ['icones_inici', 'marcs', 'icones', 'icones_fos', 'efectes', 'atacs', 'cares', ...fulls('inici'), ...fulls('comu')];
export const perEixam = (mapa, hero) => [...COMU, TRETS[hero].icon, ...heroi(hero), LLOCS[mapa].fons, ...delMapa(mapa)];

// ---------- Els rebots ----------

// El que cal per jugar a un calabós. El Pou i la Mina no tenen zones seves: agafen les de tots els altres
export function perRebots(i, hero) {
  const d = DUNGEONS[i];
  const zones = d.zones.length ? d.zones : DUNGEONS.flatMap((o) => o.zones);
  const F = new Set();
  const enemics = (dades) => {
    if (typeof dades === 'string') ENEMIES[dades] && F.add(dades);
    else if (dades && typeof dades === 'object') for (const v of Object.values(dades)) enemics(v);
  };
  enemics(zones);
  for (const f of F) enemics(ENEMIES[f]); // els que en surten o els acompanyen (un Set admet que se n'hi afegeixin mentre es recorre)
  const L = new Set(['icones_inici', 'marcs', 'icones', ...fulls('inici'), ...fulls('comu'), ...fulls('rebots'), ...heroi(hero), HEROES[hero].ball]);
  for (const t of new Set([d.theme, ...zones.map((z) => z.theme)])) if (THEMES[t]) for (const n of imatgesDe(THEMES[t])) L.add(n);
  for (const f of F) for (const n of totDe(ENEMIES[f].sprite)) L.add(n);
  return [...L];
}

// ---------- L'ordre ----------

// El que cal per començar, amb el mode i l'heroi que hi ha triats
// (les icones de les peces, només si se'n porta alguna)
export const perJugar = (save) => (DUNGEONS[save.dungeon].swarm
  ? [...perEixam(triat(save).nit, save.hero), ...(Object.keys(save.equip.posat).length ? ['icones_equip'] : [])]
  : perRebots(save.dungeon, save.hero));
// I el que es baixa de fons, un cop es veu l'inici: l'heroi i els seus companys, el que cal per començar i, a L'Eixam, les ultis (la primera no surt fins
// passat mig minut) i els mapes que vénen després.
// L'altre mode no es baixa fins que es tria.
export const deFonsAra = (save) => [
  ...[save.hero, ...companys(save)].map((id) => HEROES[id].sprite),
  ...perJugar(save),
  'icones_equip',
  'icones_casa',
  ...fulls('baguls'),
  'bustos',
  ...SOLES,
  ...(DUNGEONS[save.dungeon].swarm ? [...fulls('ulti'), ...MAPES.filter((m) => m !== triat(save).nit).flatMap((m) => perEixam(m, save.hero))] : []),
];
