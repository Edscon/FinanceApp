// rang-panell.js — el rànquing, a la pantalla: el podi, la llista i, sempre a la vista, la fila pròpia. A la dreta, una pestanya per cada llista: l'Arena, el nivell
// de l'Abisme de cada mapa i el viatge al far. Les llistes surten de llistes.js, i els premis de l'Arena, d'arena.js.
import { el, button, frame, iconEl, caraEl, show, close, midaPx, hubRefresh, hash } from './ui.js';
import { finestra, creu, abisme } from './mapes-panell.js';
import { MARC_RAR } from './eixam-panells.js';
import { aconseguits } from './monedes-panell.js';
import { MONEDES } from './monedes.js';
import { SPRITES, drawSprite } from './art.js';
import { imatgeEl, quanHiSiguin } from './imatges.js';
import { HEROES } from './data.js';
import { caraDe } from './cares.js';
import { RARS, rarDe } from './herois.js';
import { poder } from './poder.js';
import * as LLISTES from './llistes.js';
import * as CONNEXIO from './connexio.js';
import * as ARENA from './arena.js';
import * as RANG from './rang.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const ORDRE = ['safirs', 'granats', 'espelmes'];
const MOSTRA = 'Les altres marques encara són de mostra.';
const marcaDe = (mena, v) => (mena === 'temps' ? temps(v) : mena === 'nivell' ? put(T('Nivell {n}', { n: v })) : num(v));
const curta = (mena, v) => (mena === 'nivell' ? String(v) : marcaDe(mena, v));

// Les marques de debò d'una llista, si hi ha connexió: [] mentre no arriben, o null si no n'hi ha
function deFora(c, id, abast) {
  if (!CONNEXIO.hiEs() || id === 'viatge') return { L: null };
  const fora = c.deFora || (c.deFora = new Map());
  const clau = `${id}/${abast}`;
  if (!fora.has(clau)) {
    fora.set(clau, { L: [], espera: true });
    CONNEXIO.llista(id, abast, LLISTES.deMostra(id, abast, ARENA.setmana(c.o.day))).then((r) => {
      if (r && id === 'arena' && abast === 'setmana') ARENA.apuntaLloc(c.o.save, c.o.day, r.L.find((m) => m.jo));
      fora.set(clau, r ? { L: r.L } : { L: [], falla: true });
      if (c.list && c.list.isConnected && c.list.classList.contains('de-llocs')) hubRefresh();
    });
  }
  return fora.get(clau);
}

// quina: la llista amb què s'obre (l'Arena, des del seu botó); si no, l'última que s'ha mirat
export function ranquing(c, quina = null) {
  const { save, day } = c.o;
  const q = c.rang || (c.rang = { id: 'arena', abast: 'setmana' });
  if (quina) q.id = c.miraLlista || quina;
  const W = LLISTES.LLISTA[q.id];
  const abast = W.abasts ? q.abast : 'sempre';
  const fora = deFora(c, W.id, abast);
  const { L, jo } = LLISTES.llista(save, W.id, abast, day, fora.L);
  const { node, marc, list } = finestra('Rànquing', null, `tria de-rang${W.mena === 'punts' ? ' de-punts' : ''}`, () => c.obre(null));

  const cap = el('div', 'cap-rang');
  cap.append(el('h2', null, 'Rànquing'), el('p', null, W.name));
  if (W.id !== 'viatge') {
    const pr = button('Premis', () => (W.id === 'arena' ? premis(c) : abisme(c, W.id, () => close())), 'de-premis', { fill: '#24232a', inner: '#8d857b', line: 1.4, shade: 0.18, light: 0.05 });
    pr.prepend(iconEl('cofre', 27));
    cap.append(pr);
  }
  const canvia = (que) => {
    A.play('tab');
    Object.assign(q, que);
    if (quina) c.miraLlista = q.id;
    c.kept = null; // la llista nova es veu des de dalt
    hubRefresh();
  };
  list.before(cap, podi(c, W, L.slice(0, 3)));
  list.classList.add('de-llocs');
  if (W.abasts) {
    const tria = el('div', 'abasts');
    for (const [a, nom] of [['setmana', 'Aquesta setmana'], ['sempre', 'Sempre']]) {
      const b = el('button', a === abast ? 'ara' : null);
      b.type = 'button';
      b.dataset.abast = a;
      b.setAttribute('aria-pressed', String(a === abast));
      b.append(el('span', null, nom));
      b.addEventListener('click', () => a !== abast && canvia({ abast: a }));
      tria.append(b);
    }
    list.before(tria);
  }
  for (const f of L.slice(3)) list.append(fila(c, W, f));
  if (fora.espera || fora.falla) list.append(el('p', 'buida', fora.espera ? 'Un moment…' : 'No hi ha connexió. Torna-ho a provar més tard.'));
  // La fila pròpia, sempre a la vista
  const meva = el('div', 'fila-meva');
  if (jo) meva.append(fila(c, W, jo));
  else meva.append(el('p', null, W.id === 'arena' ? (abast === 'setmana' ? 'Aquesta setmana encara no hi has entrat.' : 'Encara no hi has entrat mai.') : LLISTES.meva(save, W.id, 'sempre', day) ? 'Aquesta setmana encara no hi has baixat cap nivell.' : 'Encara no hi ets: passa el mapa en Abisme i baixa nivells.'));
  marc.append(meva, pestanyes(q.id, (id) => id !== q.id && canvia({ id })));
  c.mid.append(node, peu(c, W, abast, jo));
  if (W.id === 'arena' && save.arena.premi) recull(c);
  return list;
}
// Una pestanya per llista, a cavall de la vora dreta de la finestra
function pestanyes(ara, onTria) {
  const col = el('div', 'llistes');
  for (const l of LLISTES.LLISTES) {
    const b = el('button', `una-llista${l.id === ara ? ' ara' : ''}`);
    b.type = 'button';
    b.dataset.llista = l.id;
    b.setAttribute('aria-pressed', String(l.id === ara));
    frame(b, { fill: l.id === ara ? '#3a3236' : '#1c1b21', inner: l.id === ara ? '#cfc6b8' : '#6d665f', line: 1.3, k: 2, seed: hash(l.id) });
    b.append(el('span', null, put(tr(l.curt).replace(/^(El|La|The) /, '')))); // sense l'article, que no hi cap
    b.addEventListener('click', () => onTria(l.id));
    col.append(b);
  }
  return col;
}
// A sota de tot: quan s'acaba la setmana i, a l'Arena, el botó per entrar-hi
function peu(c, W, abast, jo) {
  const { save, day } = c.o;
  const box = el('div', `peu-arena${W.id === 'arena' ? '' : ' sol'}`);
  const tx = el('div', 'tx');
  const h = 24 - new Date().getHours();
  const d = ARENA.diesFins(day) + (h === 24 ? 1 : 0);
  const seg = W.id === 'viatge' && jo ? RANG.seguent(jo.v) : null;
  tx.append(el('b', null, W.id === 'viatge' ? (!jo.v ? 'Encara no has fet cap viatge.' : seg ? RANG.ambNom('Et falten {n} punts per passar {name}.', seg.name, { n: num(seg.falten) }) : 'Ets el primer.') : abast === 'sempre' ? 'Les millors marques de sempre' : d ? T('Falten {d} d {h} h', { d, h: h % 24 }) : T('Falten {h} h', { h })));
  if (W.id === 'viatge') tx.append(el('small', null, 'Compta el teu millor viatge. A més dificultat, més punts.'));
  else if (!CONNEXIO.hiEs()) tx.append(el('small', null, MOSTRA));
  box.append(tx);
  if (W.id === 'arena') {
    const q = ARENA.queden(save, day);
    const go = button('Entra', () => c.obre('arena', 'tria'), 'entra-arena', { fill: '#3a3236', marc: 'or' });
    go.dataset.va = 'entra-arena';
    go.append(el('small', null, q ? T('Avui: {n}/{m}', { n: q, m: ARENA.AL_DIA }) : 'Fins demà'));
    go.disabled = !q;
    box.append(go);
  }
  return box;
}
// Els tres primers, dempeus a sobre de les pedres del quadre (vegeu art/maquetes/fig_podi.py), amb el nom i la marca a la cara de cada una
function podi(c, W, L) {
  const box = el('div', 'podi-arena');
  box.append(imatgeEl('ret_podi'));
  for (const f of L) {
    const p = el('button', `al-podi p${f.n}${f.jo ? ' jo' : ''}`);
    p.type = 'button';
    p.setAttribute('aria-label', put(`${f.n} · ${qui(f)} · ${marcaDe(W.mena, f.v)}`));
    p.append(HEROES[f.h] ? figura(f.h, 100, 92) : caraEl(f.h, 58, 'or'), nomDe(f), el('span', null, curta(W.mena, f.v)));
    p.addEventListener('click', () => fitxa(c, W, f));
    box.append(p);
  }
  return box;
}
const qui = (f) => (HEROES[f.h] || f.jo ? f.name : tr(f.name));
// El nom d'algú, tal com se l'ha posat: no es tradueix encara que sigui una paraula del joc
const escriuNom = (tag, cls, f) => {
  const b = el(tag, cls);
  b.textContent = qui(f);
  return b;
};
// Els noms llargs, amb la lletra una mica més petita, que hi càpiguen sencers
function nomDe(f) {
  const n = [...qui(f)].length;
  return escriuNom('b', `nom${n > 13 ? ' llarg' : n > 9 ? ' mitja' : n > 7 ? ' mig-llarg' : ''}`, f);
}
// Un heroi sencer, amb els peus a la vora de baix
export function figura(id, w, h) {
  const nom = HEROES[id].sprite;
  const cv = el('canvas');
  cv.width = midaPx(w);
  cv.height = midaPx(h);
  quanHiSiguin([nom], () => {
    const [bx, by, bw, bh] = SPRITES[nom].box;
    const k = Math.min(cv.width / bw, cv.height / bh) * 0.97; // una mica d'aire, que la tinta no toqui la vora
    const x = cv.getContext('2d');
    x.setTransform(k, 0, 0, k, 0, 0);
    drawSprite(x, nom, cv.width / 2 / k - (bx + bw / 2), (cv.height * 0.99) / k - (by + bh), { res: Math.min(17, k) });
  }, cv);
  return cv;
}
const segell = (n) => {
  const s = el('i', `segell${!n ? '' : n <= 10 ? ' or' : n <= 50 ? ' roig' : ''}${n > 99 ? ' llarg' : ''}`);
  s.append(el('b', null, n ? String(n) : '–')); // sense número: més avall del que se'n sap
  return s;
};
function fila(c, W, f) {
  const r = el('button', `fila-lloc${f.jo ? ' jo' : ''}`);
  r.type = 'button';
  const lupa = el('i', 'lupa');
  lupa.append(iconEl('tr_lupa', 17));
  r.append(segell(f.n), caraEl(f.jo ? caraDe(f.h) : f.h, 31, f.n <= 10 ? 'or' : 'ferro'), nomDe(f), el('b', 't', curta(W.mena, f.v)), lupa);
  r.setAttribute('aria-label', put(`${f.n} · ${qui(f)} · ${marcaDe(W.mena, f.v)}`));
  r.addEventListener('click', () => fitxa(c, W, f));
  return r;
}
// Qui és el d'una fila: l'heroi amb què ho va fer, sencer, el lloc i la marca
function fitxa(c, W, f) {
  A.play('tap');
  const heroi = HEROES[f.h];
  const r = heroi ? rarDe(f.h) : 0;
  const body = el('div', 'cos');
  const x = el('div', `fitxa-jugador${f.jo ? ' jo' : ''}`);
  frame(x, { fill: '#1b1a20', inner: '#6d665f', line: 2, shade: 0.12, light: 0.03, seed: 61 });
  const quadre = el('div', 'quadre');
  frame(quadre, { fill: null, inner: false, marc: MARC_RAR[r], seed: 7 + r });
  const dins = el('div', `dins-quadre r${r}`);
  dins.append(heroi ? figura(f.h, 128, 132) : caraEl(f.h, 96, 'ferro'));
  quadre.append(dins);
  x.append(quadre, escriuNom('h2', null, f));
  if (heroi) {
    const p = el('p', 'heroi', put(`${tr(heroi.name)} · ${tr(RARS[r].name)}`));
    p.style.color = RARS[r].color;
    x.append(p);
  }
  const m = el('div', 'marca-fila');
  m.append(segell(f.n), el('b', null, marcaDe(W.mena, f.v)), el('span', null, W.name));
  x.append(m);
  if (f.jo) {
    const p = el('div', 'poder');
    p.append(iconEl('a_espasa', 20), el('b', null, num(poder(c.o.save))), el('span', null, 'Poder'));
    x.append(p);
  }
  x.append(creu(() => close()));
  body.append(x);
  show(body, 'finestres').back = () => close();
}

// ---------- Els premis de l'Arena ----------

export function xips(p) {
  const q = el('div', 'xips-premi');
  for (const k of ORDRE) {
    if (!p[k]) continue;
    const x = el('span', `de-${k}`);
    x.dataset.que = k;
    x.append(iconEl(MONEDES[k].icon, 21), el('b', null, num(p[k])));
    x.setAttribute('aria-label', put(`${num(p[k])} ${tr(MONEDES[k].name)}`));
    q.append(x);
  }
  return q;
}
function premis(c) {
  const { save, day } = c.o;
  const { jo } = LLISTES.llista(save, 'arena', 'setmana', day);
  const { node, list } = finestra('Premis de la setmana', null, 'info-mapa premis-arena', () => close());
  let de = 1;
  for (const p of ARENA.PREMIS) {
    const r = el('div', `fila-premi${jo && jo.n && ARENA.premiDe(jo.n) === p ? ' ara' : ''}`);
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
