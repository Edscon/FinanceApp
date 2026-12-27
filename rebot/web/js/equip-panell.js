// equip-panell.js — la pestanya «Equip» del campament: l'heroi amb els sis llocs, les peces que es tenen, la fitxa de cada una i com es combinen.
// Les regles són a equip.js; aquí només s'ensenya i es toca.
import { el, button, frame, iconEl, spriteEl, show, close, hubRefresh, sureButton } from './ui.js';
import * as EQ from './equip.js';
import { MARC_RAR } from './eixam-panells.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const { PECES, LLOCS, LLOC_IDS, MODELS, RARS } = EQ;
// Els llocs, a banda i banda de l'heroi
const COLS = [['casc', 'cuirassa', 'guants'], ['botes', 'anell', 'amulet']];
const FONS = ['#201f25', '#1c262c', '#272032', '#2d2519']; // el fons d'una casella, segons la raresa

// El que dona un lloc: «+11 %» o, amb els cors, «+1,5». `signe`: per a una diferència
export function valorEl(lloc, v, signe = false) {
  const d = LLOCS[lloc];
  const s = v < 0 ? '−' : signe || v > 0 ? '+' : '';
  return `${s}${d.mig ? num(Math.abs(v) / 2, Math.abs(v) % 2 ? 1 : 0) : T('{n} %', { n: Math.abs(v) })}`;
}
// Quant fa un tret, amb la xifra marcada
export function tretEl(m, n, cls = 'desc') {
  const e = el('div', cls);
  const [a, b] = tr(PECES[m].tret).split('{x}');
  const x = EQ.xifraTret(m, n);
  e.append(a, el('b', null, num(x, Number.isInteger(x) ? 0 : 1)), (b || '').replace(/^ %/, '\u00a0%'));
  return e;
}
// Una casella amb una peça. o: { size, tag: 'button', duta: hi posa la marca, buida: la silueta del lloc }
export function casella(p, o = {}) {
  const c = el(o.tag || 'div', `peca r${p.r}${o.cls ? ` ${o.cls}` : ''}`);
  if (o.tag === 'button') {
    c.type = 'button';
    c.setAttribute('aria-label', `${tr(PECES[p.m].name)}, ${tr(RARS[p.r].name)}`);
  }
  c.style.setProperty('--c', RARS[p.r].color);
  c.style.setProperty('--m', o.size || 58);
  frame(c, { fill: FONS[p.r], inner: false, marc: MARC_RAR[p.r], seed: 1 + p.r });
  c.append(iconEl(EQ.iconaDe(p.m), (o.size || 58) * 0.8));
  const n = EQ.trets(p).length;
  if (n > 1) {
    const pips = el('i', 'pips');
    for (let k = 0; k < n; k++) pips.append(el('i'));
    c.append(pips);
  }
  if (o.duta) c.append(el('i', 'duta'));
  return c;
}
const buida = (lloc) => {
  const c = el('button', 'peca buida');
  c.type = 'button';
  c.setAttribute('aria-label', tr(LLOCS[lloc].name));
  c.style.setProperty('--m', 62);
  frame(c, { fill: '#17161b', inner: '#34313b', line: 1.2, seed: 7 });
  c.append(iconEl(EQ.iconaDe(MODELS[lloc][0]), 44));
  return c;
};

// ---------- La pestanya ----------

export function equip(c) {
  const { save } = c.o;
  const cap = el('div', 'cap');
  cap.append(el('h2', 'titol', 'Equip'), el('p', 'sub', 'El porten tots els herois, a l’Eixam.'));

  // L'heroi al mig, i els sis llocs als costats
  const nino = el('div', 'nino');
  const [esq, dre] = COLS.map((L) => {
    const col = el('div', 'llocs');
    for (const lloc of L) {
      const p = EQ.posada(save, lloc);
      const x = p ? casella(p, { size: 62, tag: 'button' }) : buida(lloc);
      x.dataset.lloc = lloc;
      x.addEventListener('click', () => {
        A.play('tap');
        if (p) fitxa(c, p.i);
        else tria(c, lloc);
      });
      const b = el('div', 'lloc');
      const nom = el('span', p ? 'val' : 'nom', LLOCS[lloc][p ? 'curt' : 'name'] || LLOCS[lloc].stat);
      if (p) nom.append(' ', el('b', null, put(valorEl(lloc, EQ.valor(p)))));
      b.append(x, nom);
      col.append(b);
    }
    return col;
  });
  const mig = el('div', 'figura');
  mig.append(spriteEl(save.hero, 150));
  nino.append(esq, mig, dre);

  // El que suma tot plegat, i els trets
  const s = EQ.sumari(save);
  const tot = el('button', 'totals');
  tot.type = 'button';
  frame(tot, { fill: '#1b1a20', inner: false, line: 1, brush: 4, k: 2, seed: 41 });
  const actius = s ? Object.keys(s.trets).length : 0;
  tot.append(el('span', null, actius === 1 ? '1 tret actiu' : T('{n} trets actius', { n: actius })), el('b', null, 'Mira’ls'));
  tot.addEventListener('click', () => {
    A.play('tap');
    resum(c);
  });

  // Tot es mou plegat: en una pantalla curta, l'heroi puja i queden les peces
  const list = el('div', 'rotlle equipament');
  const bossa = el('div', 'peces');
  if (!save.equip.peces.length) {
    const buit = el('div', 'buit');
    buit.append(el('p', null, 'Encara no tens cap peça. Surten dels cofres del campament.'), button('Cofres', () => c.obre('cofres'), 'petit'));
    bossa.append(buit);
  } else {
    for (const p of ordenades(save)) {
      const x = casella(p, { size: 56, tag: 'button', duta: EQ.duta(save, p) });
      x.dataset.i = p.i;
      x.addEventListener('click', () => {
        A.play('tap');
        fitxa(c, p.i);
      });
      bossa.append(x);
    }
  }
  list.append(nino);
  if (actius) list.append(tot);
  const fila = el('div', 'dreceres');
  if (EQ.potMillorar(save).length) {
    fila.append(button('Equipa el millor', () => {
      EQ.posaMillor(save);
      c.o.onChange('equip', null);
      A.play('buy');
      hubRefresh();
    }, 'petit'));
  }
  const parella = EQ.properaParella(save);
  if (parella) fila.append(button('Combina', () => combina(c, ...parella), 'petit'));
  if (fila.children.length) list.append(fila);
  list.append(bossa);
  c.mid.append(cap, list);
  return list;
}
// Per lloc i, dins de cada un, les bones primer
const ordenades = (save, L = save.equip.peces) => [...L].sort((a, b) => LLOC_IDS.indexOf(EQ.llocDe(a)) - LLOC_IDS.indexOf(EQ.llocDe(b)) || b.r - a.r || MODELS[EQ.llocDe(a)].indexOf(a.m) - MODELS[EQ.llocDe(b)].indexOf(b.m) || a.i - b.i);

// ---------- La fitxa d'una peça ----------

const rarEl = (p) => {
  const e = el('div', 'rar');
  e.style.setProperty('--c', RARS[p.r].color);
  e.append(el('span', 'que', LLOCS[EQ.llocDe(p)].name), el('b', null, RARS[p.r].name));
  return e;
};
// La xifra del lloc i els trets. contra: la peça amb què es compara; abans: d'on ve (per marcar els trets que pugen o que són nous)
function cosDe(p, { contra = null, abans = null } = {}) {
  const lloc = EQ.llocDe(p);
  const box = el('div', 'dades');
  frame(box, { fill: '#1d1c22', inner: '#3a3741', line: 1.2, seed: 13 });
  const st = el('div', 'dada');
  st.append(el('span', null, LLOCS[lloc].stat), el('b', null, put(valorEl(lloc, EQ.valor(p)))));
  if (contra) {
    const d = EQ.valor(p) - EQ.valor(contra);
    if (d) st.append(el('i', d > 0 ? 'mes' : 'menys', put(valorEl(lloc, d, true))));
  }
  box.append(st);
  for (const { m, n } of EQ.trets(p)) {
    const f = el('div', 'fila-tret');
    const antic = abans ? (abans.t[MODELS[lloc].indexOf(m)] || 0) : n;
    const ic = el('div', 'ic');
    ic.append(iconEl(EQ.iconaDe(m), 30));
    if (n > 1) ic.append(el('b', 'nivell', String(n)));
    const tx = tretEl(m, n);
    if (n > antic) f.classList.add(antic ? 'puja' : 'nou');
    f.append(ic, tx);
    box.append(f);
  }
  return box;
}

function fitxa(c, i, nova = false) {
  const { save } = c.o;
  const p = EQ.peca(save, i);
  if (!p) return hubRefresh();
  const lloc = EQ.llocDe(p);
  const duta = EQ.duta(save, p);
  const ara = EQ.posada(save, lloc);
  const body = el('div', `cos fitxa-peca${nova ? ' nova' : ''}`);
  const dalt = el('div', 'dalt-peca');
  dalt.append(casella(p, { size: 112 }));
  body.append(dalt, el('h2', 'titol', PECES[p.m].name), rarEl(p), cosDe(p, { contra: duta ? null : ara }));
  const torna = () => {
    close();
    hubRefresh();
  };
  const fet = (so = 'pick') => {
    c.o.onChange('equip', i);
    A.play(so);
  };
  const L = EQ.parelles(save, p);
  const row = el('div', 'accions');
  row.append(button(duta ? 'Treu-la' : 'Equipa-la', () => {
    if (duta) EQ.treu(save, lloc);
    else EQ.posa(save, i);
    fet();
    torna();
  }, duta ? 'petit' : 'petit principal'));
  if (p.r < 3) {
    const b = button('Combina', () => combina(c, i), `petit${L.length ? ' pot' : ' no'}`);
    if (L.length) b.append(iconEl('granat', 15), el('b', null, String(EQ.COST[p.r])));
    b.disabled = !L.length;
    row.append(b);
  }
  body.append(row);
  if (p.r < 3 && !L.length) body.append(el('p', 'sub nota', T('Per combinar-la en cal una altra: {lloc}, {rar}.', { lloc: tr(LLOCS[lloc].name).toLowerCase(), rar: tr(RARS[p.r].name).toLowerCase() })));
  const peu = el('div', 'peu-peca');
  peu.append(sureButton(T('Desfés-la: +{n} granats', { n: EQ.DESFA[p.r] }), 'Segur? Torna a tocar', () => {
    EQ.desfes(save, i);
    fet('buy');
    torna();
  }), button('Torna', torna, 'fluix'));
  body.append(peu);
  show(body, 'fosc').back = torna;
  if (nova) A.play('fusio');
}

// Les peces d'un lloc buit, per triar-ne una
function tria(c, lloc) {
  const { save } = c.o;
  const L = ordenades(save, save.equip.peces.filter((p) => EQ.llocDe(p) === lloc));
  if (L.length === 1) return fitxa(c, L[0].i);
  const body = el('div', 'cos tria-peca');
  body.append(el('h2', 'titol', LLOCS[lloc].name));
  const torna = () => {
    close();
    hubRefresh();
  };
  if (!L.length) body.append(el('p', 'sub', 'Encara no en tens cap. Les peces surten dels cofres del campament.'));
  const g = el('div', 'peces');
  for (const p of L) {
    const x = casella(p, { size: 62, tag: 'button' });
    x.addEventListener('click', () => {
      A.play('tap');
      fitxa(c, p.i);
    });
    g.append(x);
  }
  body.append(g, button('Torna', torna, 'fluix'));
  show(body, 'fosc').back = torna;
}

// ---------- Combinar ----------

function combina(c, i, j = null) {
  const { save } = c.o;
  const a = EQ.peca(save, i);
  const L = a ? ordenades(save, EQ.parelles(save, a)) : [];
  if (!L.length) return fitxa(c, i);
  const b = L.find((p) => p.i === j) || L.find((p) => !EQ.duta(save, p)) || L[0];
  const cost = EQ.COST[a.r];
  const q = EQ.barreja(a, b);
  const body = el('div', 'cos combina-peca');
  body.append(el('h2', 'titol', 'Combina'), el('p', 'sub', 'La nova es queda els trets de totes dues.'));
  const taula = el('div', 'suma');
  const A1 = casella(a, { size: 78 });
  const B1 = casella(b, { size: 78 });
  taula.append(A1, el('i', 'mes', '+'), B1);
  body.append(taula);
  // Les altres que hi podrien anar
  if (L.length > 1) {
    const tira = el('div', 'altres');
    for (const p of L) {
      const x = casella(p, { size: 46, tag: 'button', duta: EQ.duta(save, p), cls: p === b ? 'triada' : '' });
      x.addEventListener('click', () => {
        if (p === b) return;
        A.play('tab');
        combina(c, i, p.i);
      });
      tira.append(x);
    }
    body.append(tira);
  }
  const res = el('div', 'surt');
  const dalt = el('div', 'dalt-surt');
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', PECES[q.m].name), rarEl(q));
  dalt.append(casella(q, { size: 66 }), tx);
  res.append(dalt, cosDe(q, { contra: a, abans: a }));
  body.append(res);
  const prou = save.granats >= cost;
  const fes = button(prou ? 'Combina-les' : T('Falten {n} granats', { n: cost - save.granats }), () => {
    const n = EQ.combina(save, a.i, b.i);
    if (!n) return void A.play('deny');
    c.o.onChange('equip', n.i);
    const fi = () => fitxa(c, n.i, true);
    if (ACC.calm) return fi();
    A.play('tab');
    body.classList.add('es-fonen');
    setTimeout(() => body.isConnected && fi(), 520);
  }, prou ? 'principal' : 'no');
  fes.disabled = !prou;
  const val = el('small', 'preu');
  val.append(iconEl('granat', 17), el('b', null, put(`${cost}`)));
  fes.append(val);
  const torna = () => fitxa(c, a.i);
  body.append(fes, button('Torna', torna, 'fluix'));
  show(body, 'fosc').back = torna;
}

// ---------- Tot el que es porta ----------

// Les xifres i els trets de l'equipament posat (també des de la pausa). s: el que torna `sumari`
export function trets(s) {
  const box = el('div', 'dades de-tot');
  frame(box, { fill: '#1d1c22', inner: '#3a3741', line: 1.2, seed: 17 });
  const st = el('div', 'totes');
  for (const [m, r] of s.peces) {
    const { lloc } = PECES[m];
    const x = el('div', 'dada');
    x.append(el('span', null, LLOCS[lloc].curt || LLOCS[lloc].stat), el('b', null, put(valorEl(lloc, LLOCS[lloc].v[r]))));
    st.append(x);
  }
  box.append(st);
  for (const m in s.trets) {
    const f = el('div', 'fila-tret');
    const ic = el('div', 'ic');
    ic.append(iconEl(EQ.iconaDe(m), 28));
    if (s.trets[m] > 1) ic.append(el('b', 'nivell', String(s.trets[m])));
    f.append(ic, tretEl(m, s.trets[m]));
    box.append(f);
  }
  return box;
}
function resum(c) {
  const s = EQ.sumari(c.o.save);
  const body = el('div', 'cos fitxa-peca');
  body.append(el('h2', 'titol', 'El que portes posat'));
  if (s) body.append(trets(s));
  body.append(button('Torna', () => close(), 'fluix'));
  show(body, 'fosc').back = () => close();
}

// La peça que ha sortit d'un cofre (vegeu `openOne` a panells.js). x: { peca, posada, granats }
export function sortida(x) {
  const e = el('div', 'troballa de-peca');
  e.style.setProperty('--c', RARS[x.peca.r].color);
  e.append(casella(x.peca, { size: 74 }), el('span', 'nom-peca', PECES[x.peca.m].name), el('span', null, x.granats ? T('No hi cabia: +{n} granats', { n: x.granats }) : RARS[x.peca.r].name));
  return e;
}
