// botiga-panell.js — la botiga: el que s'hi ven, per apartats, i a baix de tot la barra per anar de l'un a l'altre.
import { el, frame, hubRefresh } from './ui.js';
import * as COFRES from './cofres.js';
import { cofres, gerres } from './cofres-panell.js';
import { monedes } from './monedes-panell.js';
import * as A from './audio.js';

// [apartat, nom, el que l'omple, si hi ha res per recollir o per obrir]
export const APARTATS = [
  ['cofres', 'Cofres', cofres, (o) => COFRES.perObrir(o.save, o.day)],
  ['gerres', 'Herois', gerres, (o) => COFRES.GERRA_IDS.some((id) => o.save.cofres[id])],
  ['monedes', 'Monedes', monedes, () => false],
];
export const avisBotiga = (o) => APARTATS.some(([, , , avis]) => avis(o));

export function botiga(c) {
  if (!APARTATS.some(([id]) => id === c.apartat)) c.apartat = APARTATS[0][0];
  const list = APARTATS.find(([id]) => id === c.apartat)[2](c);
  const tira = el('div', 'apartats');
  frame(tira, { fill: '#3a3537', inner: false, line: 1.2, seed: 23 });
  for (const [id, nom, , avis] of APARTATS) {
    const b = el('button', `${c.apartat === id ? 'actiu' : ''}${avis(c.o) ? ' pendent' : ''}`, nom);
    b.type = 'button';
    b.dataset.sub = id;
    b.addEventListener('click', () => {
      if (c.leaving || c.apartat === id) return;
      A.play('tab');
      c.apartat = id;
      hubRefresh();
    });
    tira.append(b);
  }
  c.mid.append(tira);
  return list;
}
