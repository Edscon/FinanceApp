// eixam-compte.js — L'Eixam: qui ha fet el mal. De tot el que s'ha picat en un viatge (s.by), quina part és de cada artefacte, de cada reacció, de les
// troballes i de l'heroi. Només comptes: qui ho ensenya és eixam-panells.js.
import { ARTEFACTES, RECEPTES, REACCIONS, MENES, TRETS } from './eixam-dades.js';
import { TROBALLES, iconaDe, RARESES } from './eixam-troballes.js';
import { PECES } from './equip.js';
import { idDe, nomDe, colorFos } from './eixam-fosos.js';
import { put } from './i18n.js';

const COP = '#f0e6d2';
// El que piquen tots plegats, de tocar: la cua, mentre es camina; la roda, quan l'heroi s'atura; i la fuetada
const JUNTS = { fuetada: 'fuetada', cua: 'fuetada', roda: 'fuetada' };
const ALTRES = {
  fuetada: { name: 'La fuetada', icon: 'arrencada', color: COP },
  fanal: { name: 'Els fanals', icon: 'cap', color: '#ffb35a' },
  bomba: { name: 'Les bombes', icon: 'polvora', color: '#ff8a4a' },
  ball: { name: 'El Gegant', icon: 'elite', color: '#e2574f' }, // quan balla, s'emporta els altres
  esclat: { name: 'L’esclat', icon: 'esclat', color: '#ffe08a' },
  ulti: { name: 'La ulti', icon: 'ulti', color: '#ff8a5a' },
};
const deArtefacte = (id) => {
  const a = ARTEFACTES[id] || RECEPTES[id];
  return a && { name: a.name, icon: id, color: a.mena ? MENES[a.mena].color : COP };
};
// El nom, la icona i el color de cada font de mal
export function font(by, hero) {
  if (by === 'tret') return { name: TRETS[hero].name, icon: TRETS[hero].icon, color: MENES[TRETS[hero].mena] ? MENES[TRETS[hero].mena].color : COP };
  if (by.startsWith('r_')) {
    const r = REACCIONS[by.slice(2)];
    return r ? { name: r.name, icon: MENES[r.de[0]].icon, color: MENES[r.de[1]].color, reaccio: by.slice(2) } : null;
  }
  if (TROBALLES[by]) return { name: TROBALLES[by].name, icon: iconaDe(by), color: RARESES[TROBALLES[by].rar].color, troballa: true };
  if (by.startsWith('eq_') && PECES[by.slice(3)]) return { name: PECES[by.slice(3)].name, icon: by, color: COP };
  return ALTRES[by] || deArtefacte(by);
}

// De més a menys: [{ by, n, part, name, icon, color }]. part: la part de tot el mal, de 0 a 1. El que piquen els dos d'una fusió va tot junt, amb el nom de la fusió
export function repartiment(s) {
  const L = {};
  const F = {}; // de cada un dels que s'han fos, l'artefacte on és ara
  for (const a of s.slots) if (a.ids.length > 1) for (const id of a.ids) F[id] = a;
  const foses = new Map();
  for (const k in s.by) {
    const by = F[k] ? idDe(F[k]) : JUNTS[k] || k;
    if (F[k]) foses.set(by, F[k]);
    L[by] = (L[by] || 0) + s.by[k];
  }
  const tot = Object.values(L).reduce((a, b) => a + b, 0) || 1;
  const qui = (by) => (foses.has(by) ? { name: put(nomDe(foses.get(by))), icon: by, color: colorFos(foses.get(by).ids[1]) } : font(by, s.hero.type) || { name: by, icon: 'orbes', color: COP });
  return Object.entries(L).map(([by, n]) => ({ by, n, part: n / tot, ...qui(by) })).filter((o) => o.n > 0).sort((a, b) => b.n - a.n);
}
// La part que ha fet un dels que es porten, amb tot el que ha picat ell (no hi compten les reaccions, que són de dos)
export function partDe(s, ids) {
  const L = repartiment(s);
  return L.reduce((t, o) => t + (o.by === ids.join('+') || ids.includes(o.by) ? o.part : 0), 0);
}
