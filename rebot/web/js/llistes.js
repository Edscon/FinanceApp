// llistes.js — totes les llistes del rànquing: l'Arena, el nivell de l'Abisme de cada mapa i el viatge al far. Només dades i regles (sense DOM).
// Les marques dels altres són de mostra mentre la connexió està apagada (vegeu connexio.js); les del viatge són de la gent del joc (vegeu rang.js).
import { HEROES } from './data.js';
import { NITS, FONS } from './eixam-dades.js';
import { hash } from './eixam-camp.js';
import * as ARENA from './arena.js';
import * as MAPA from './mapes.js';
import { SOLS } from './mapes.js';
import * as RANG from './rang.js';
import { hiEs, puntua } from './connexio.js';

// mena: 'temps' (segons), 'nivell' o 'punts'. abasts: si n'hi ha una de cada setmana i una de sempre
export const LLISTES = [
  { id: 'arena', name: 'L’Arena', curt: 'Arena', mena: 'temps', abasts: true },
  ...SOLS.map((id) => ({ id, name: NITS[id].name, curt: NITS[id].name, mena: 'nivell', abasts: true })),
  { id: 'viatge', name: 'Viatge al far', curt: 'Viatge', mena: 'punts', abasts: false },
];
export const LLISTA = Object.fromEntries(LLISTES.map((l) => [l.id, l]));
export const ABASTS = ['setmana', 'sempre'];
export const TOTS = 100;

const HEROIS = Object.keys(HEROES);
// El nivell de l'Abisme on és qui queda en cada lloc: [lloc, nivell]. Entremig, en proporció
const CORBES = {
  setmana: [[1, 236], [3, 198], [10, 141], [25, 92], [50, 48], [80, 17], [99, 3]],
  sempre: [[1, FONS.max], [3, 431], [10, 366], [25, 262], [50, 148], [80, 57], [99, 18]],
};
const fetes = new Map();
function marquesFons(id, abast, set) {
  const clau = `${id}/${abast === 'sempre' ? 0 : set}`;
  if (fetes.has(clau)) return fetes.get(clau);
  const k = SOLS.indexOf(id);
  const C = CORBES[abast];
  const s = abast === 'sempre' ? 0 : set;
  const noms = ARENA.noms(730 + k + s * 7);
  const L = noms.map((name, i) => {
    const n = i + 1;
    const j = C.findIndex(([l]) => l >= n) || 1;
    const [[a, u], [b, v]] = [C[j - 1], C[j]];
    const x = Math.round((u + ((v - u) * (n - a)) / (b - a)) * (0.94 + 0.12 * hash(s + 1, n, 740 + k)));
    return { id: n, name, v: Math.max(1, Math.min(FONS.max, x)), h: HEROIS[Math.floor(hash(s + 1, n, 750 + k) * HEROIS.length)] };
  });
  L.sort((a, b) => b.v - a.v || a.id - b.id);
  if (fetes.size > 20) fetes.clear();
  fetes.set(clau, L);
  return L;
}

// La marca pròpia en una llista: { v, h }, o null si encara no n'hi ha cap
export function meva(save, id, abast, dia) {
  if (id === 'viatge') return { v: RANG.millor(save), h: (RANG.meves(save)[0] || {}).h || save.hero };
  if (id === 'arena') {
    const a = save.arena;
    const v = abast === 'sempre' ? a.rec : ARENA.marca(save, dia);
    return v ? { v, h: (abast === 'sempre' ? a.recH : a.h) || a.h || save.hero } : null;
  }
  const v = abast === 'sempre' ? MAPA.baixat(save, id) : MAPA.baixatSet(save, id, ARENA.setmana(dia));
  return v ? { v, h: save.mapa.fonsH[id] || save.hero } : null;
}

// Una llista sencera, de dalt a baix: { L: [{ n, id, name, v, h, jo }], jo: la fila pròpia, o null }. n: el lloc, o 0 si no se sap. altres: les marques de debò, si n'han arribat
export function llista(save, id, abast, dia, altres = null) {
  const set = ARENA.setmana(dia);
  const jo = meva(save, id, abast, dia);
  const meu = altres && altres.find((m) => m.jo); // el lloc de debò
  const L = (altres || deMostra(id, abast, set)).filter((m) => !m.jo).map((m) => ({ ...m, jo: false }));
  let fila = null;
  if (jo) {
    fila = { id: 0, name: save.compte.nom || 'Tu', v: jo.v, h: jo.h, jo: true };
    const on = L.findIndex((m) => m.v <= jo.v); // empatant, passa
    if (meu && meu.v >= jo.v) fila.n = meu.n;
    else if (altres && on < 0) fila.lluny = true; // més avall de tots els que es coneixen: no se sap quant
    L.splice(on < 0 ? L.length : on, 0, fila);
  }
  // Les de debò porten el seu lloc: entre les de dalt de tot i les del voltant de la pròpia pot faltar-ne un tros
  let n = 0;
  for (const f of L) {
    f.n = f.lluny ? 0 : (n = Math.max(n + 1, (altres && f.n) || 0));
    if (altres && !HEROES[f.h]) f.h = HEROIS[0];
  }
  return { L, jo: fila };
}
export function deMostra(id, abast, set) {
  if (id === 'viatge') return [...RANG.RIVALS].reverse().map((r) => ({ id: r.id, name: r.name, v: r.p, h: r.id }));
  if (id === 'arena') return ARENA.marques(abast === 'sempre' ? 0 : set).map((m) => ({ id: m.id, name: m.name, v: m.t, h: m.h }));
  return marquesFons(id, abast, set);
}
// Apunta les marques pròpies a les llistes de debò. No cal saber quines són noves: el servei es queda la millor de cada setmana i la de sempre
export function puja(save, dia) {
  if (!hiEs()) return;
  for (const { id } of LLISTES) {
    const m = meva(save, id, 'sempre', dia);
    if (m && m.v) puntua(id, m.v, m.h);
  }
}
