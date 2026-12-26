// eixam-compte.js — L'Eixam: qui ha fet el mal. De tot el que s'ha picat en un viatge (s.by), quina part és de cada artefacte, de cada reacció, de les
// troballes i de l'heroi. Només comptes: qui ho ensenya és eixam-panells.js.
import { ARTEFACTES, RECEPTES, REACCIONS, MENES, TRETS } from './eixam-dades.js';
import { TROBALLES, iconaDe, RARESES } from './eixam-troballes.js';

const COP = '#f0e6d2';
// El que piquen tots plegats, de tocar: la cua, mentre es camina; la roda, quan l'heroi s'atura; i la fuetada
const JUNTS = { fuetada: 'fuetada', cua: 'fuetada', roda: 'fuetada' };
const ALTRES = {
  fuetada: { name: 'La fuetada', icon: 'arrencada', color: COP },
  fanal: { name: 'Els fanals', icon: 'cap', color: '#ffb35a' },
  bomba: { name: 'Les bombes', icon: 'polvora', color: '#ff8a4a' },
  ball: { name: 'El Gegant', icon: 'elite', color: '#e2574f' }, // quan balla, s'emporta els altres
  esclat: { name: 'L’esclat', icon: 'esclat', color: '#ffe08a' },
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
  return ALTRES[by] || deArtefacte(by);
}

// De més a menys: [{ by, n, part, name, icon, color }]. part: la part de tot el mal, de 0 a 1
export function repartiment(s) {
  const L = {};
  for (const k in s.by) {
    const by = JUNTS[k] || k;
    L[by] = (L[by] || 0) + s.by[k];
  }
  const tot = Object.values(L).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(L).map(([by, n]) => ({ by, n, part: n / tot, ...(font(by, s.hero.type) || { name: by, icon: 'orbes', color: COP }) })).filter((o) => o.n > 0).sort((a, b) => b.n - a.n);
}
// La part que ha fet un dels que es porten, amb tot el que ha picat ell (no hi compten les reaccions, que són de dos)
export function partDe(s, ids) {
  const L = repartiment(s);
  return L.reduce((t, o) => t + (ids.includes(o.by) ? o.part : 0), 0);
}
