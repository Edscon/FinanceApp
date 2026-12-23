// acces.js — ajustos d'accessibilitat: mida del text, colors per a daltònics i menys moviment.
// `ACC` el llegeixen el dibuix (render.js, fx.js) i, amb classes i una variable a l'arrel, els estils.
import { setAlias } from './i18n.js';

export const SIZES = [['Normal', 1], ['Gran', 1.14], ['Molt gran', 1.28]];

// Colors dels avisos. `safe` fa servir ambre i blau, que es distingeixen amb qualsevol tipus de daltonisme,
// i pinta el ratllat més marcat perquè el perill es vegi també per la textura.
const WARN = { base: '#ff5a2b', hot: '#ff8a5c', arrow: '#ffb48a', heal: '#8fe07a', hatch: 1, edge: 1 };
const SAFE = { base: '#ffb000', hot: '#ffd257', arrow: '#ffe7a3', heal: '#4aa8ff', hatch: 2.4, edge: 1.5 };

// Els textos que parlen d'un color, dits amb el que es veu en aquest mode
const WORDS = {
  'El vermell és on picaran': 'Les ratlles són on picaran',
  'El vermell és on picaran: no hi acabis': 'Les ratlles són on picaran: no hi acabis',
  'El vermell és on picaran: acaba el llançament a fora': 'Les ratlles són on picaran: acaba el llançament a fora',
  'T’han tocat: acaba el llançament fora del vermell': 'T’han tocat: acaba el llançament fora de les ratlles',
  'El braser cura els enemics del cercle verd': 'El braser cura els enemics del cercle blau',
  'Cura els enemics del seu cercle verd.': 'Cura els enemics del seu cercle blau.',
};

const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ACC = { text: 1, shake: reduced ? 0.3 : 1, calm: reduced, warn: WARN };

export function setAcc(opts = {}) {
  ACC.text = (SIZES[opts.text] || SIZES[0])[1];
  // Amb l'ajust posat, la càmera no es mou gens; amb el del telèfon, molt menys
  ACC.shake = opts.calma ? 0 : reduced ? 0.3 : 1;
  ACC.calm = reduced || !!opts.calma;
  ACC.warn = opts.daltonic ? SAFE : WARN;
  setAlias(opts.daltonic ? WORDS : null);
  if (typeof document === 'undefined') return;
  const r = document.documentElement;
  r.style.setProperty('--t', String(ACC.text));
  r.classList.toggle('calma', ACC.calm);
  r.classList.toggle('daltonic', !!opts.daltonic);
}
