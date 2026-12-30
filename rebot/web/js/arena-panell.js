// arena-panell.js — l'Arena, a l'inici: la tria d'un heroi, una peça i una habilitat abans d'entrar-hi. El rànquing de la setmana i els premis són a rang-panell.js. Les regles són a arena.js, i el que passa a dins, a eixam-arena.js i eixam-arena-dibuix.js.
import { el, button, frame, iconEl } from './ui.js';
import { ranquing, xips } from './rang-panell.js';
import { finestra } from './mapes-panell.js';
import { MARC_RAR } from './eixam-panells.js';
import { bustEl } from './herois-panell.js';
import { casella, tretEl, valorEl } from './equip-panell.js';
import { HEROES } from './data.js';
import { alEixam, RARS, rarDe } from './herois.js';
import { ARTEFACTES, INICI, SORRA, tretDiu } from './eixam-dades.js';
import * as EQUIP from './equip.js';
import * as ARENA from './arena.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const FONS = ['#1f1e24', '#1a252b', '#251e31', '#2d2217'];

// Primer, el seu rànquing (vegeu rang-panell.js), amb el botó per entrar-hi
export function arena(c) {
  return c.entra === 'tria' ? tria(c) : ranquing(c, 'arena');
}

// ---------- La tria ----------

const QUE = [['heroi', 'herois', 'Un heroi'], ['peca', 'peces', 'Una peça'], ['habilitat', 'habilitats', 'Una habilitat']];

function tria(c) {
  const { day } = c.o;
  const O = ARENA.ofertes(day);
  if (!c.tries || c.tries.day !== day) c.tries = { day, heroi: 0, peca: 0, habilitat: 0, mira: 'heroi' };
  const q = c.tries;
  const { node, list } = finestra('Tria com hi entres', null, 'tria de-entrada', () => c.obre('arena'));
  const fitxa = el('div', 'que-fa');
  const pinta = () => {
    for (const b of list.querySelectorAll('.opcio-a')) {
      const on = q[b.dataset.tria] === +b.dataset.i;
      b.classList.toggle('triat', on);
      b.setAttribute('aria-pressed', String(on));
    }
    fitxa.textContent = '';
    fitxa.append(...explica(q.mira, O[QUE.find(([k]) => k === q.mira)[1]][q[q.mira]]));
  };
  for (const [que, de, nom] of QUE) {
    const row = el('div', `tres de-${de}`);
    O[de].forEach((x, i) => {
      const b = el('button', 'opcio-a');
      b.type = 'button';
      b.dataset.tria = que;
      b.dataset.i = i;
      b.append(...cara(que, x));
      b.addEventListener('click', () => {
        A.play('tap');
        q[que] = i;
        q.mira = que;
        pinta();
      });
      row.append(b);
    });
    list.append(el('h3', null, nom), row);
  }
  list.after(fitxa);
  pinta();
  c.mid.append(node);
  const go = button('Comença', () => {
    c.leaving = true;
    c.o.onArena({ heroi: O.herois[q.heroi], peca: O.peces[q.peca], habilitat: O.habilitats[q.habilitat] });
  }, 'comenca', { fill: '#3a3236', marc: 'or' });
  go.dataset.va = 'comenca-arena';
  c.mid.append(go);
  return list;
}
const nomH = (id) => el('span', tr(HEROES[id].name).length > 13 ? 'nom llarg' : 'nom', HEROES[id].name);
function cara(que, x) {
  if (que === 'peca') return [casella(x, { size: 52 }), el('span', 'nom', EQUIP.PECES[x.m].name)];
  const r = que === 'heroi' ? rarDe(x) : 0;
  const quadre = el('div', 'quadre');
  frame(quadre, { fill: null, inner: false, marc: MARC_RAR[r], seed: 5 + r });
  const dins = el('div', 'dins-quadre');
  dins.style.background = FONS[r];
  dins.append(que === 'heroi' ? bustEl(x, 76) : iconEl(x, 43));
  quadre.append(dins);
  return [quadre, que === 'heroi' ? nomH(x) : el('span', 'nom', ARTEFACTES[x].name)];
}
// Què fa el que s'acaba de tocar
function explica(que, x) {
  if (que === 'habilitat') return [el('h4', null, ARTEFACTES[x].name), el('p', null, ARTEFACTES[x].desc)];
  if (que === 'peca') {
    const lloc = EQUIP.llocDe(x);
    const p = el('p', null, put(`${tr(EQUIP.LLOCS[lloc].que || EQUIP.LLOCS[lloc].name)}: ${valorEl(lloc, EQUIP.valor(x))}`));
    return [el('h4', null, EQUIP.PECES[x.m].name), p, tretEl(x.m, EQUIP.nivellTret(x))];
  }
  const h = el('h4', null, HEROES[x].name);
  const s = el('small', null, RARS[rarDe(x)].name);
  s.style.color = RARS[rarDe(x)].color;
  h.append(s);
  return [h, el('p', null, tretDiu(x, alEixam(x, SORRA.nivell, {}).rank, num)), el('p', 'surt', put(`${tr('Surt amb')}: ${tr(ARTEFACTES[INICI[x]].name)}`))];
}

// ---------- En acabar ----------

// El que va sota el temps, a la targeta del final: el lloc, el que falta per al següent i el premi que hi toca. got: el que torna ARENA.tanca
export function alFinal({ t, lloc, era, seguent }) {
  const box = el('div', `rang-fi${!era || lloc < era ? ' puja' : ''}`);
  const row = el('div', 'fila-rang');
  const r = el('span', 'lloc');
  r.append(el('b', null, String(lloc)));
  const bar = el('div', 'barra');
  const ple = el('i');
  ple.style.width = `${seguent ? Math.round(100 * Math.min(1, t / seguent.t)) : 100}%`;
  bar.append(ple, el('span', null, T('Lloc {n} de {m}', { n: lloc, m: ARENA.TOTS })));
  row.append(r, bar);
  box.append(row, el('p', 'desc', seguent ? T('Et falten {t} per atrapar {name}.', { t: temps(seguent.falten), name: seguent.name }) : 'Aquesta setmana, ningú no ha aguantat tant.'));
  const p = ARENA.premiDe(lloc);
  return p ? [box, el('hr'), el('span', 'que', 'Si la setmana s’acabés ara'), xips(p)] : [box];
}
