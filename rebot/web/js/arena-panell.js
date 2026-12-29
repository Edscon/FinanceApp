// arena-panell.js — l'Arena, a l'inici: el rànquing de la setmana, amb el podi i el lloc on s'és; els premis; i la tria d'un heroi, una peça i una habilitat
// abans d'entrar-hi. Les regles són a arena.js, i el que passa a dins, a eixam-arena.js i eixam-arena-dibuix.js.
import { el, button, frame, iconEl, caraEl, show, close, midaPx } from './ui.js';
import { finestra } from './mapes-panell.js';
import { MARC_RAR } from './eixam-panells.js';
import { bustEl } from './herois-panell.js';
import { casella, tretEl, valorEl } from './equip-panell.js';
import { aconseguits } from './monedes-panell.js';
import { MONEDES } from './monedes.js';
import { SPRITES, drawSprite } from './art.js';
import { carrega } from './imatges.js';
import { HEROES } from './data.js';
import { caraDe } from './cares.js';
import { alEixam, RARS, rarDe } from './herois.js';
import { ARTEFACTES, INICI, SORRA, tretDiu } from './eixam-dades.js';
import * as EQUIP from './equip.js';
import * as ARENA from './arena.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ORDRE = ['safirs', 'granats', 'claus'];
const FONS = ['#1f1e24', '#1a252b', '#251e31', '#2d2217'];

export function arena(c) {
  return c.entra === 'tria' ? tria(c) : ranquing(c);
}

// ---------- El rànquing ----------

function ranquing(c) {
  const { save, day } = c.o;
  const { L, jo } = ARENA.taula(save, day);
  const { node, marc, list } = finestra('Rànquing', null, 'tria de-rang', () => c.obre(null));
  const cap = el('div', 'cap-rang');
  const pr = button('Premis', () => premis(c), 'de-premis', { fill: '#24232a', inner: '#8d857b', line: 1.4, shade: 0.18, light: 0.05 });
  pr.prepend(iconEl('cofre', 27));
  cap.append(el('h2', null, 'Rànquing'), el('p', null, 'L’Arena'), pr);
  list.before(cap, podi(L.slice(0, 3)));
  list.classList.add('de-llocs');
  for (const f of L.slice(3)) list.append(fila(f));
  // La fila pròpia, sempre a la vista
  const meva = el('div', 'fila-meva');
  if (jo) meva.append(fila(jo));
  else meva.append(el('p', null, 'Aquesta setmana encara no hi has entrat.'));
  marc.append(meva);
  c.mid.append(node);

  const q = ARENA.queden(save, day);
  const peu = el('div', 'peu-arena');
  const tx = el('div', 'tx');
  const h = 24 - new Date().getHours();
  const d = ARENA.diesFins(day) + (h === 24 ? 1 : 0);
  tx.append(el('b', null, d ? T('Falten {d} d {h} h', { d, h: h % 24 }) : T('Falten {h} h', { h })), el('small', null, 'Les altres marques encara són de mostra.'));
  const go = button('Entra', () => c.obre('arena', 'tria'), 'entra-arena', { fill: '#3a3236', marc: 'or' });
  go.dataset.va = 'entra-arena';
  go.append(el('small', null, q ? T('Avui: {n}/{m}', { n: q, m: ARENA.AL_DIA }) : 'Fins demà'));
  go.disabled = !q;
  peu.append(tx, go);
  c.mid.append(peu);
  if (save.arena.premi) recull(c);
  return list;
}
// Els tres primers, dempeus a sobre de les pedres del quadre (vegeu art/maquetes/fig_podi.py), amb el nom i el temps a la cara de cada una
function podi(L) {
  const box = el('div', 'podi-arena');
  const im = el('img');
  im.src = 'assets/art/ret_podi.webp';
  im.alt = '';
  box.append(im);
  for (const f of L) {
    const p = el('div', `al-podi p${f.n}${f.jo ? ' jo' : ''}`);
    p.append(figura(f.h, 100, 92), nomDe(f), el('span', null, temps(f.t)));
    box.append(p);
  }
  return box;
}
const nomDe = (f) => el('b', 'nom', f.jo ? 'Tu' : put(f.name));
function figura(id, w, h) {
  const nom = HEROES[id].sprite;
  const cv = el('canvas');
  cv.width = midaPx(w);
  cv.height = midaPx(h);
  carrega([nom]).then(() => {
    const [bx, by, bw, bh] = SPRITES[nom].box;
    const k = Math.min(cv.width / bw, cv.height / bh);
    const x = cv.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, 0);
    drawSprite(x, nom, cv.width / 2 / k - (bx + bw / 2), cv.height / k - (by + bh), { res: Math.min(17, k) });
  });
  return cv;
}
function fila(f) {
  const r = el('div', `fila-lloc${f.jo ? ' jo' : ''}`);
  const n = el('i', `segell${f.n <= 10 ? ' or' : f.n <= 50 ? ' roig' : ''}${f.n > 99 ? ' llarg' : ''}`);
  n.append(el('b', null, String(f.n)));
  r.append(n, caraEl(f.jo ? caraDe(f.h) : f.h, 34, f.n <= 10 ? 'or' : 'ferro'), nomDe(f), el('b', 't', temps(f.t)));
  return r;
}

// ---------- Els premis ----------

function xips(p) {
  const q = el('div', 'xips-premi');
  for (const k of ORDRE) {
    if (!p[k]) continue;
    const x = el('span', `de-${k}`);
    x.append(iconEl(MONEDES[k].icon, 21), el('b', null, num(p[k])));
    x.setAttribute('aria-label', put(`${num(p[k])} ${tr(MONEDES[k].name)}`));
    q.append(x);
  }
  return q;
}
function premis(c) {
  const { save, day } = c.o;
  const { jo } = ARENA.taula(save, day);
  const { node, list } = finestra('Premis de la setmana', null, 'info-mapa premis-arena', () => close());
  let de = 1;
  for (const p of ARENA.PREMIS) {
    const r = el('div', `fila-premi${jo && ARENA.premiDe(jo.n) === p ? ' ara' : ''}`);
    r.append(el('b', 'on', put(de === p.fins ? String(de) : `${de}–${p.fins}`)), xips(p));
    list.append(r);
    de = p.fins + 1;
  }
  list.append(el('p', null, 'Es donen el dilluns, segons el lloc on hagis quedat. Aquí no compten ni les teves millores ni el teu equip: tothom hi entra igual.'));
  const body = el('div', 'cos');
  body.append(node);
  show(body, 'finestres').back = () => close();
}
// La setmana passada ja s'ha acabat: el que hi toca, abans de res
function recull(c) {
  const p = ARENA.cobra(c.o.save);
  c.cap.rete(p);
  c.o.onChange('premi');
  aconseguits(p, { titol: 'La setmana s’ha acabat', nota: T('Vas quedar al lloc {n}, amb {t}.', { n: p.lloc, t: temps(p.t) }), onClose: c.cap.compta });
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
      const on = q[b.dataset.que] === +b.dataset.i;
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
      b.dataset.que = que;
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
