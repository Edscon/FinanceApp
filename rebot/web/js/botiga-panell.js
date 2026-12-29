// botiga-panell.js — la botiga: quatre apartats, cada un amb el seu lloc pintat al darrere, i a baix de tot la barra per anar de l'un a l'altre.
import { el, frame, hubRefresh } from './ui.js';
import * as COFRES from './cofres.js';
import { perRecollir, monedesDeFranc } from './botiga.js';
import { cofres, gerres } from './cofres-panell.js';
import { avui, capDe, lots, monedes } from './venda-panell.js';
import { posaFons } from './imatges.js';
import * as A from './audio.js';

// Els herois: les gerres i, a sota, els lots d'un heroi concret
function herois(c) {
  const list = gerres(c);
  const L = lots(c);
  if (L.childElementCount) list.append(capDe('Lots d’heroi', 'De l’heroi que triïs. Tots surten també jugant.'), L);
  return list;
}
// [apartat, nom, el que l'omple, si hi ha res per recollir o per obrir]
export const APARTATS = [
  ['avui', 'Avui', avui, (o) => perRecollir(o.save, o.day)],
  ['cofres', 'Cofres', cofres, (o) => COFRES.perObrir(o.save, o.day)],
  ['gerres', 'Herois', herois, () => false], // les gerres sempre es paguen: no hi ha res esperant
  ['monedes', 'Monedes', monedes, (o) => monedesDeFranc(o.save, o.day)],
];
const FONS = { avui: 'avui', cofres: 'cofres', gerres: 'herois', monedes: 'monedes' };
export const avisBotiga = (o) => APARTATS.some(([, , , avis]) => avis(o));

export function botiga(c) {
  if (!APARTATS.some(([id]) => id === c.apartat)) c.apartat = APARTATS[0][0];
  const fons = el('div', 'fons-botiga');
  posaFons(fons, `botiga_${FONS[c.apartat]}`);
  c.mid.append(fons);
  const list = APARTATS.find(([id]) => id === c.apartat)[2](c);
  list.classList.add('amb-fons');
  // En baixar per la llista, el lloc es queda enrere i s'enfosqueix
  const mou = () => {
    const y = list.scrollTop;
    fons.style.backgroundPositionY = `${-Math.min(60, y * 0.35)}px`;
    fons.style.opacity = String(Math.max(0.16, 1 - y / 260));
  };
  list.addEventListener('scroll', mou, { passive: true });
  requestAnimationFrame(mou);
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
