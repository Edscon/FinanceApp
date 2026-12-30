// panells.js — l'apartat dels rebots, el premi d'una proesa i el receptari, a la pantalla d'inici.
// Cada funció omple `c.mid` amb una capçalera i una llista, com la resta de pestanyes del campament (vegeu ui.js).
import { el, button, frame, iconEl, hubRefresh } from './ui.js';
import * as META from './meta.js';
import { DUNGEONS, BAIXADA, LEVELS, lenOf } from './run.js';
import { safirsOf } from './cofres.js';
import * as PROESA from './proeses.js';
import { receptari } from './eixam-panells.js';
import { T, tr, num } from './i18n.js';
import * as A from './audio.js';
import { paintCard } from './inici.js';
import { prizeEl } from './monedes-panell.js';

const head = (title, sub) => {
  const h = el('div', 'cap');
  h.append(el('h2', 'titol', title), el('p', 'sub', sub));
  return h;
};

// El premi d'una proesa de l'Eixam: l'artefacte que obre, un cofre o granats
export function featPrize(p, size = 18) {
  if (!p.obre) return prizeEl(p, size);
  const box = el('span', 'premi de-artefacte');
  box.append(iconEl(PROESA.queObre(p).icon, size * 1.7));
  return box;
}

// ---------- Modes ----------

// Vora de la targeta segons la dificultat triada
const LEVEL_LINE = ['#2f8fa0', '#b98a34', '#b04a2c', '#8358c4'];
// Els rebots: la Baixada, amb les seves quatre dificultats. A l'Eixam s'hi entra amb «Juga», per la tria de mapa (mapes-panell.js)
export function modes(c) {
  const { save } = c.o;
  const won = META.wonAt(save);
  const level = META.rebots(save);
  const d = DUNGEONS[BAIXADA];
  const list = el('div', 'rotlle mapes');
  const card = el('div', 'carta mapa triat');
  card.dataset.id = d.id;
  frame(card, { fill: level > 1 ? '#1d1719' : '#1c1b21', inner: LEVEL_LINE[level], seed: 53 });
  const art = el('canvas', 'vista');
  paintCard(art, BAIXADA);
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', d.name), el('div', 'desc', d.desc));
  // Cada dificultat s'obre vencent-la en l'anterior
  const tabs = el('div', 'nivells');
  LEVELS.forEach((l, n) => {
    const b = el('button', `nivel n${n}${level === n ? ' actiu' : ''}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(level === n));
    b.setAttribute('aria-label', tr(l.name));
    b.dataset.nivell = String(n);
    b.disabled = won < n;
    if (b.disabled) b.append(iconEl('lock', 13));
    b.append(el('span', null, l.name));
    if (won > n) b.append(iconEl('check', 12));
    b.addEventListener('click', () => {
      A.play('tab');
      META.triaRebots(save, n);
      c.o.onChange('rebots', n);
      hubRefresh();
    });
    tabs.append(b);
  });
  const info = META.levelInfo(level);
  const say = level ? `${tr(info.rule)} ${T('+{n} % de vida i +{m} % de granats.', { n: info.hp, m: info.premi })}${info.deep ? ` ${tr('Hi ha un cap amagat al fons.')}` : ''}` : won > 0 ? 'Vençuda. Prova-la en una dificultat més alta.' : 'Venç-la per obrir la dificultat següent.';
  const row = el('div', 'peu');
  // El que hi ha per guanyar: baixant fins al fons, en aquesta dificultat
  const guany = el('div', 'guany-rebots');
  guany.append(iconEl('safir', 22), el('span', null, T('Cada sala dona safirs: fins a {n} si arribes al fons.', { n: num(safirsOf({ won: true, zone: d.zones.length - 1, rooms: d.zones.length * lenOf({ dungeon: BAIXADA }) + (info.deep ? 1 : 0), level, dungeon: BAIXADA, deep: !!info.deep })) })));
  row.append(el('div', `desc avisnivell n${level}`, say), button('Entra', () => {
    META.setMode(save, false);
    c.start();
  }, 'entra'));
  card.append(art, tx, tabs, guany, row);
  list.append(card);
  c.o.onChange('rebots', null); // el que caldrà si s'hi entra, que es vagi baixant
  c.mid.append(head('Rebots', 'Llança l’heroi i fes-lo rebotar, sala a sala.'), list);
  return list;
}

// El receptari de fusions, que s'obre des dels costats del botó de jugar
export function llibre(c) {
  const { save } = c.o;
  receptari({ save, mostra: c.o.mostra, onMarca: () => c.o.onChange('recepta', save.crida), onClose: () => hubRefresh() });
}
