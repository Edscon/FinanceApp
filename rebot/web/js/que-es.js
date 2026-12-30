// que-es.js — què és cada cosa que es guanya: el nom, el dibuix i per a què serveix. Les caixes dels premis porten escrit què són (data-que), i tocant-ne
// qualsevol, siguin on siguin, surt la seva fitxa. Un `que` és un text: «safirs», «segell», «clau:or», «frag:roc», «peca:elm:2» (el model i el grau)
// o «artefacte:orbes».
import { el, iconEl, spriteEl, show, close } from './ui.js';
import { COFRES, iconaClau } from './cofres.js';
import { HEROES } from './data.js';
import { ARTEFACTES, tretDiu } from './eixam-dades.js';
import { ULTIS } from './eixam-ulti.js';
import { GRAUS, LLOCS, PECES, iconaDe } from './equip.js';
import { fragsDe, calen } from './fragments.js';
import { RARS, rarDe } from './herois.js';
import { MONEDES, TORXA } from './monedes.js';
import { fitxaDamunt } from './mapes-panell.js';
import { tretEl, valorEl } from './equip-panell.js';
import { ambXifres, fragmentEl } from './herois-panell.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

// Una fitxa tota sola, damunt de la pantalla que hi hagi
export function sola(o) {
  const body = el('div', 'cos nomes-fitxa');
  fitxaDamunt(body, { ...o, fi: close });
  show(body, 'finestres').back = () => close();
}

const FITXES = {
  clau(save, id) {
    const cos = el('div', 'de-clau');
    const tx = el('div');
    tx.append(el('p', 'on', put(T('Obre: {cofre}', { cofre: tr(COFRES[id].name) }))), el('p', null, 'És a la Botiga, a «Cofres». Cada clau l’obre un cop.'), el('p', 'tens', put(T('En tens {n}', { n: num(save.cofres[id] || 0) }))));
    cos.append(tx, spriteEl(COFRES[id].art, 58));
    return { petit: 'Clau', nom: COFRES[id].clau, figura: iconEl(iconaClau(id), 50), cos };
  },
  frag(save, k) {
    const r = rarDe(k);
    const n = calen(save, k);
    const cos = el('div');
    cos.append(el('p', 'on', n ? put(`${tr('Fragments')}: ${num(fragsDe(save, k))}/${num(n)}`) : 'Ja és al màxim.'), ambXifres(tretDiu(k, 0, num), 'desc'));
    return { r, petit: RARS[r].name, nom: HEROES[k].name, figura: fragmentEl(k, 58), cos, sola: true };
  },
  peca(save, m, r) {
    const { lloc } = PECES[m];
    const cos = el('div');
    cos.append(el('p', 'on', put(`${tr(LLOCS[lloc].stat)} ${valorEl(lloc, LLOCS[lloc].v[r])}`)), tretEl(m, 1));
    return { petit: GRAUS[r].name, nom: PECES[m].name, figura: iconEl(iconaDe(m), 46), cos };
  },
  artefacte(save, id) {
    const u = ULTIS[id];
    const d = u || ARTEFACTES[id];
    return { petit: u ? 'Ulti' : 'Artefacte', nom: d.name, figura: iconEl(u ? u.icon : id, 46), cos: el('p', null, 'A partir d’ara pot sortir a les partides.') };
  },
  segell: () => ({ petit: 'Missions', nom: 'Segells', figura: iconEl('segell', 46), cos: el('p', null, 'Omplen la barra dels cofres de les missions i fan pujar el passi.') }),
};
export function fitxaDe(save, que) {
  const [k, a, b] = que.split(':');
  if (FITXES[k]) return FITXES[k](save, a, Number(b) || 0);
  return { petit: 'Moneda', nom: MONEDES[k].name, figura: iconEl(MONEDES[k].icon, 46), cos: el('p', null, T(MONEDES[k].desc, { n: TORXA.cada / 60000 })) };
}
export const queEs = (save, que) => sola(fitxaDe(save, que));

// Des de quin moment s'escolten els tocs: un sol cop, en obrir el joc. save(): el desat d'ara
export function escolta(save) {
  document.addEventListener('click', (e) => {
    const q = e.target.closest && e.target.closest('[data-que]');
    // Si és dins d'un botó, el toc és del botó
    if (!q || (q.parentElement && q.parentElement.closest('button, [role=button]'))) return;
    A.play('tap');
    explica(save(), q);
  });
}
// La fitxa de la caixa q: damunt de la finestra on és, o tota sola
export function explica(save, q) {
  const cos = q.closest('.vel > *');
  if (cos) fitxaDamunt(cos, fitxaDe(save, q.dataset.que));
  else queEs(save, q.dataset.que);
}
