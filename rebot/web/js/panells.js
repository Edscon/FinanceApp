// panells.js — els apartats de la pantalla d'inici: rebots i regal del dia.
// Cada funció omple `c.mid` amb una capçalera i una llista, com la resta de pestanyes del campament (vegeu ui.js).
import { el, button, frame, iconEl, hubRefresh, RAR_LINE } from './ui.js';
import * as META from './meta.js';
import * as COFRES from './cofres.js';
import { DUNGEONS, BAIXADA, LEVELS } from './run.js';
import * as PROESA from './proeses.js';
import { receptari } from './eixam-panells.js';
import { T, tr } from './i18n.js';
import * as A from './audio.js';
import { paintCard } from './inici.js';
import { prizeEl, aconseguits } from './monedes-panell.js';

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
  row.append(el('div', `desc avisnivell n${level}`, say), button('Entra', () => {
    META.setMode(save, false);
    c.start();
  }, 'entra'));
  card.append(art, tx, tabs, row);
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

// ---------- Regal del dia ----------

export function giftPanel(c) {
  const { save, day } = c.o;
  const ready = COFRES.giftReady(save, day);
  const at = save.regal.n % COFRES.REGALS.length;
  // Recollit el setè, la setmana es veu plena fins l'endemà
  const done = !ready && at === 0 && save.regal.n > 0 ? COFRES.REGALS.length : at;
  const grid = el('div', 'rotlle regals');
  COFRES.REGALS.forEach((p, i) => {
    const now = ready && i === at;
    const cell = el(now ? 'button' : 'div', `carta regal${i < done ? ' recollit' : now ? ' ara' : ''}${i === COFRES.REGALS.length - 1 ? ' gran' : ''}`);
    if (now) cell.type = 'button';
    cell.dataset.id = `dia${i + 1}`;
    frame(cell, { fill: now ? '#22262c' : '#1f1e25', inner: now ? '#2f8fa0' : RAR_LINE[0], seed: 31 + i });
    cell.append(el('span', 'dia', T('Dia {n}', { n: i + 1 })), prizeEl(p, 24));
    if (i < done) cell.append(iconEl('check', 24));
    if (now) {
      cell.append(el('span', 'estat tria', 'Recull'));
      cell.addEventListener('click', () => {
        const got = COFRES.claimGift(save, day);
        if (!got) return;
        c.o.onChange('regal', i);
        hubRefresh(cell.dataset.id);
        aconseguits(got);
      });
    }
    grid.append(cell);
  });
  c.mid.append(head('Regal del dia', ready ? 'Si un dia no entres, no perds res.' : 'Ja tens el d’avui. Demà, un altre.'), grid);
  return grid;
}
