// assistencia-panell.js — l'assistència a la pantalla: el full amb els set dies, el premi de cada un i el botó per reclamar el d'avui. Surt sola el primer cop
// que s'arriba a l'inici cada dia, i s'obre des de l'inici sempre que es vulgui. Les regles són a assistencia.js.
import { el, button, frame, iconEl, show, close } from './ui.js';
import * as ASSIST from './assistencia.js';
import { MONEDES } from './monedes.js';
import { iconaClau } from './cofres.js';
import { rarDe } from './herois.js';
import { creu, embolcall } from './mapes-panell.js';
import { casella } from './equip-panell.js';
import { fragmentEl } from './herois-panell.js';
import { caixaPremi } from './monedes-panell.js';
import { fet } from './venda-panell.js';
import { ACC } from './acces.js';
import { T, tr } from './i18n.js';
import * as A from './audio.js';

const COLOR = ['#e9e4d8', '#55a4e6', '#b07be0', '#ec8b3a']; // el de cada raresa d'heroi

// L'últim dia: la peça de l'heroi, sola i grossa. Quantes n'hi ha, només si és més d'una
function pecaGran(p) {
  const q = el('div', 'peca-gran');
  q.dataset.que = `frag:${p.frag}`;
  q.append(fragmentEl(p.frag, 100));
  if (p.n > 1) q.append(el('b', null, `×${p.n}`));
  return q;
}

// Les caixes d'un premi, una per cosa
function caixes(p, mida) {
  const L = [];
  if (p.cofre) L.push(caixaPremi(iconEl(iconaClau(p.cofre), mida * 0.74), 1, mida, `clau:${p.cofre}`));
  if (p.peca) {
    const q = casella({ ...p.peca, l: 0 }, { size: mida });
    q.dataset.que = `peca:${p.peca.m}:${p.peca.r}`;
    L.push(q);
  }
  if (p.frag) L.push(caixaPremi(fragmentEl(p.frag, mida * 0.72), p.n, mida, `frag:${p.frag}`));
  for (const k of ['safirs', 'granats']) if (p[k]) L.push(caixaPremi(iconEl(MONEDES[k].icon, mida * 0.62), p[k], mida, k));
  return L;
}

export function assistencia(c) {
  const { save, day } = c.o;
  const E = ASSIST.estat(save, day);
  const node = el('div', 'assistencia');
  const body = embolcall(node);
  const f = el('div', 'full-assist');
  frame(f, { fill: '#1b1a20', inner: '#8a4038', line: 2.2, shade: 0.12, light: 0.03, seed: 83 });
  const graella = el('div', 'dies');
  E.premis.forEach((p, i) => {
    const pres = i < E.fets;
    const avui = E.ara && i === E.i;
    const ultim = i === ASSIST.DIES - 1;
    const q = el('div', `dia-assist${pres ? ' pres' : ''}${avui ? ' avui' : ''}${ultim ? ' ultim' : ''}`);
    q.dataset.dia = i + 1;
    if (ultim) q.style.setProperty('--c', COLOR[rarDe(p.frag)]);
    frame(q, { fill: avui ? '#2a2023' : '#141318', inner: avui ? '#d8584a' : ultim ? COLOR[rarDe(p.frag)] : '#4d4a52', line: avui ? 2.2 : 1.6, shade: 0.1, light: 0.02, k: 2, seed: 41 + i });
    const L = ultim && p.frag ? [pecaGran(p)] : caixes(p, p.cofre && p.peca ? 35 : p.peca ? 46 : 50);
    const coses = el('div', `coses-dia n${L.length}`);
    coses.append(...L);
    q.append(el('span', 'quin-dia', T('Dia {n}', { n: i + 1 })), coses);
    if (pres) q.append(iconEl('segellat', ultim ? 78 : 46));
    graella.append(q);
  });
  const b = button(E.ara ? 'Reclama' : 'Torna demà', () => {
    const got = ASSIST.recull(save, day);
    if (!got) return;
    // El segell cau damunt del dia, i després s'ensenya el premi
    const q = graella.children[E.i];
    q.classList.add('pres', 'cau');
    q.classList.remove('avui');
    q.append(iconEl('segellat', E.i === ASSIST.DIES - 1 ? 78 : 46));
    b.disabled = true;
    A.play('segell');
    setTimeout(() => {
      if (body.isConnected) close();
      fet(c, got, 'assist');
    }, ACC.calm ? 250 : 620);
  }, 'reclama', E.ara ? { fill: '#3a3236', marc: 'or' } : {});
  b.disabled = !E.ara;
  f.append(el('h2', null, 'Assistència'), el('p', 'sub', E.ara ? 'Entra cada dia i emporta’t el premi. Si un dia no véns, no perds res.' : 'Ja tens el d’avui. Demà, un altre.'), graella, b, creu(() => close()));
  f.setAttribute('aria-label', tr('Assistència'));
  node.append(f);
  show(body, 'finestres').back = () => close();
  return body;
}
