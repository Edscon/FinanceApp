// equip-panell.js — la pestanya «Equip» del campament: l'heroi amb els sis llocs, les peces que es tenen i la fitxa de cada una: el que dona, el que obren els
// graus, millorar-la, equipar-la, vendre-la i pujar-la de grau.
// Les regles són a equip.js; aquí només s'ensenya i es toca.
import { el, button, frame, iconEl, spriteEl, show, close, hubRefresh, shake } from './ui.js';
import * as EQ from './equip.js';
import { MARC_RAR } from './eixam-panells.js';
import { ARTEFACTES, MENES } from './eixam-dades.js';
import { creu } from './mapes-panell.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const { PECES, LLOCS, LLOC_IDS, MODELS, GRAUS, QUE } = EQ;
// Els llocs, a banda i banda de l'heroi
const COLS = [['casc', 'cuirassa', 'guants'], ['botes', 'anell', 'amulet']];
const FONS = ['#1d2419', '#1a242d', '#262032', '#2e2318', '#302a18']; // el fons d'una casella, segons el color del grau
const marcDe = (c) => MARC_RAR[Math.min(3, c)];

// El que dona un lloc: «+11 %» o, amb els cors, «+1,5». `signe`: per a una diferència
export function valorEl(lloc, v, signe = false) {
  const d = LLOCS[lloc];
  const s = v < 0 ? '−' : signe || v > 0 ? '+' : '';
  const a = Math.abs(v);
  return `${s}${d.mig ? num(a / 2, a % 2 ? 1 : 0) : T('{n} %', { n: num(a, a % 1 ? 1 : 0) })}`;
}
// Un text amb la xifra marcada al lloc de {x}, i si n'hi ha, el dibuix i el nom de l'artefacte al de {a}
function ambXifra(e, text, x, a = null) {
  for (const tros of tr(text).split(/(\{[xa]\})/)) {
    if (tros === '{x}') e.append(el('b', null, x));
    else if (tros === '{a}') e.append(a);
    else e.append(tros.replace(/^ %/, '\u00a0%'));
  }
  return e;
}
// Quant fa el tret propi d'un model, al nivell n
export function tretEl(m, n) {
  const x = EQ.xifraTret(m, n);
  return ambXifra(el('div', 'desc'), PECES[m].tret, num(x, Number.isInteger(x) ? 0 : 1));
}
// Una de les ratlles que obren els graus (vegeu `mes` a equip.js)
const artEl = (id) => {
  const e = el('span', 'art');
  e.append(iconEl(id, 21), el('span', null, ARTEFACTES[id].name));
  return e;
};
export function ratllaEl([k, de, n]) {
  const e = el('div', 'desc');
  if (k === 'mal') return ambXifra(e, '{a} fa un {x} % més de mal.', String(n), artEl(de));
  if (k === 'cad') return ambXifra(e, '{a} ataca un {x} % més sovint.', String(n), artEl(de));
  if (k === 'mena') {
    const a = el('span', 'art', MENES[de].name);
    a.style.color = MENES[de].color;
    return ambXifra(e, 'Els atacs de {a} fan un {x} % més de mal.', String(n), a);
  }
  return ambXifra(e, QUE[de].text, QUE[de].cors ? num(n / 2, n % 2 ? 1 : 0) : String(n));
}

// Una casella amb una peça. o: { size, tag: 'button', duta: hi posa la marca }
export function casella(p, o = {}) {
  const g = GRAUS[p.r];
  const c = el(o.tag || 'div', `peca c${g.c}${o.cls ? ` ${o.cls}` : ''}`);
  if (o.tag === 'button') {
    c.type = 'button';
    c.setAttribute('aria-label', `${tr(PECES[p.m].name)}, ${tr(g.name)}${p.l ? `, ${T('Nv. {n}', { n: p.l })}` : ''}`);
  }
  c.style.setProperty('--c', EQ.colorDe(p.r));
  c.style.setProperty('--m', o.size || 58);
  frame(c, { fill: FONS[g.c], inner: false, marc: marcDe(g.c), seed: 1 + g.c });
  c.append(iconEl(EQ.iconaDe(p.m), (o.size || 58) * 0.8));
  const mes = EQ.mesos(p.r);
  if (mes) c.append(el('i', 'mesos', '+'.repeat(mes)));
  if (p.l) c.append(el('i', 'nv', String(p.l)));
  if (p.b) {
    const b = el('i', 'fix');
    b.append(iconEl('lock', 15));
    c.append(b);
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
  const actius = s ? s.peces.reduce((n, [m, r]) => n + 1 + EQ.ratlles({ m, r }).filter((x) => x.obert).length, 0) : 0;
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
  const puja = EQ.perPujar(save);
  if (puja) fila.append(button('Puja de grau', () => combina(c, puja.i), 'petit'));
  if (fila.children.length) list.append(fila);
  list.append(bossa);
  c.mid.append(cap, list);
  return list;
}
// Per lloc i, dins de cada un, les bones primer
const ordenades = (save, L = save.equip.peces) => [...L].sort((a, b) => LLOC_IDS.indexOf(EQ.llocDe(a)) - LLOC_IDS.indexOf(EQ.llocDe(b)) || b.r - a.r || b.l - a.l || MODELS[EQ.llocDe(a)].indexOf(a.m) - MODELS[EQ.llocDe(b)].indexOf(b.m) || a.i - b.i);

// ---------- La fitxa d'una peça ----------

// [Èlit] Capell de ferro
const nomEl = (p, tag = 'h2') => {
  const e = el(tag, 'nom-peca');
  e.style.setProperty('--c', EQ.colorDe(p.r));
  e.append(el('b', null, put(`[${tr(GRAUS[p.r].name)}]`)), ' ', el('span', null, PECES[p.m].name));
  return e;
};
// El tret propi i les cinc ratlles: les obertes, amb un rombe del color del grau que les ha obert; les altres, amb un cadenat. L'última, fins que no
// s'obre, no diu què és. abans: d'on ve, per marcar el que és nou
function trosos(p, abans = null) {
  const box = el('div', 'trosos');
  frame(box, { fill: '#0f0e12', inner: '#35323b', line: 1.2, k: 2, seed: 13 });
  const propi = el('div', 'tros propi');
  propi.append(el('i', 'rombet'), tretEl(p.m, EQ.nivellTret(p)));
  if (abans && EQ.nivellTret(p) > EQ.nivellTret(abans)) propi.classList.add('puja');
  box.append(propi);
  for (const { q, r, obert, amagada } of EQ.ratlles(p)) {
    const f = el('div', `tros${obert ? '' : ' tancat'}`);
    f.style.setProperty('--c', EQ.colorDe(r));
    if (obert) f.append(el('i', 'rombet'));
    else f.append(iconEl('lock', 17));
    f.append(amagada ? el('div', 'desc', '?') : ratllaEl(q));
    if (!obert) f.append(el('small', null, GRAUS[r].name));
    if (abans && obert && abans.r < r) f.classList.add('nou');
    box.append(f);
  }
  return box;
}

function fitxa(c, i, o = {}) {
  const { save } = c.o;
  const p = EQ.peca(save, i);
  if (!p) return hubRefresh();
  const lloc = EQ.llocDe(p);
  const duta = EQ.duta(save, p);
  const ara = EQ.posada(save, lloc);
  const torna = () => {
    close();
    hubRefresh();
  };
  // Tot el que s'hi fa torna a pintar la mateixa fitxa
  const fet = (so, mes = {}) => {
    c.o.onChange('equip', i);
    A.play(so);
    fitxa(c, i, { quiet: true, ...mes });
  };
  const body = el('div', `cos fitxa-peca${o.nova ? ' nova' : ''}${o.quiet ? ' quieta' : ''}`);
  const marc = el('div', 'targeta-peca');
  frame(marc, { fill: '#1f1e24', inner: '#6d665f', line: 2.4, shade: 0.12, light: 0.03, seed: 61 });
  const banda = el('div', 'banda');
  banda.setAttribute('aria-hidden', 'true');
  banda.append(iconEl(EQ.iconaDe(MODELS[lloc][0]), 26));
  const cap = el('div', 'cap-peca');
  const tx = el('div', 'tx');
  const st = el('div', `dada${o.puja ? ' puja' : ''}`);
  st.append(el('span', null, LLOCS[lloc].stat), el('b', null, put(valorEl(lloc, EQ.valor(p)))));
  if (!duta && ara) {
    const d = Math.round((EQ.valor(p) - EQ.valor(ara)) * 10) / 10;
    if (d) st.append(el('i', d > 0 ? 'mes' : 'menys', put(valorEl(lloc, d, true))));
  }
  tx.append(nomEl(p), st);
  cap.append(casella(p, { size: 84 }), tx);
  marc.append(banda, cap, el('p', 'que', 'Trets'), trosos(p, o.abans), creu(torna));
  const pany = el('button', `pany${p.b ? ' posat' : ''}`);
  pany.type = 'button';
  pany.setAttribute('aria-pressed', String(!!p.b));
  pany.setAttribute('aria-label', tr('Bloqueja-la: ni es ven ni es trenca'));
  frame(pany, { fill: '#1f1e24', inner: '#6d665f', line: 1.6, k: 2, seed: 63 });
  pany.append(iconEl('lock', 24));
  pany.addEventListener('click', () => {
    EQ.bloqueja(save, i);
    fet('tap');
  });
  marc.append(pany);

  // Els quatre botons
  const row = el('div', 'accions');
  const ambPreu = (text, preu, fn, cls = '') => {
    const b = button(text, fn, `petit ${cls}`);
    const x = el('span', 'preu');
    x.append(iconEl('granat', 16), el('b', null, put(preu)));
    b.append(x);
    return b;
  };
  const millora = (n) => {
    const k = EQ.costMillora(p, n);
    const ple = p.l >= EQ.sostre(p);
    const b = ambPreu(`Millora ×${n}`, k.n ? `−${k.preu}` : '—', () => {
      if (!EQ.millora(save, i, n)) {
        A.play('deny');
        return shake(b);
      }
      fet('buy', { puja: true });
    }, k.n && save.granats >= k.preu ? 'millora' : 'millora no');
    b.dataset.n = n;
    b.disabled = ple;
    return b;
  };
  const ven = ambPreu('Ven', `+${EQ.preuVenda(p)}`, () => {
    if (!ven.classList.contains('segur')) {
      // Les que valen alguna cosa es demanen dos cops
      ven.classList.add('segur');
      ven.querySelector('span').textContent = tr('Segur?');
      return;
    }
    EQ.ven(save, i);
    c.o.onChange('equip', i);
    A.play('buy');
    torna();
  }, 'ven');
  ven.disabled = !!p.b;
  row.append(millora(1), millora(10), button(duta ? 'Treu' : 'Equipa', () => {
    if (duta) EQ.treu(save, lloc);
    else EQ.posa(save, i);
    fet('pick');
  }, `petit equipa${duta ? '' : ' principal'}`), ven);
  body.append(marc, row, el('p', 'nivell-peca', T('Nivell {n} de {m}', { n: p.l, m: EQ.sostre(p) })));
  if (EQ.potPujar(save, p)) body.append(button('Puja de grau', () => combina(c, i), 'pujar'));
  show(body, 'fosc').back = torna;
  if (o.nova) A.play('fusio');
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

// ---------- Pujar de grau ----------

// La peça es queda i puja; se'n trenquen dues altres del mateix color. De primer, les que valen menys; tocant-ne una altra, se n'hi posa una altra
function combina(c, i, L = null) {
  const { save } = c.o;
  const p = EQ.peca(save, i);
  const M = p ? EQ.materials(save, p) : [];
  if (M.length < EQ.CALEN) return fitxa(c, i);
  const D = L || M.slice(0, EQ.CALEN).map((q) => q.i);
  const q = EQ.pujada(p);
  const body = el('div', 'cos combina-peca');
  body.append(el('h2', 'titol', 'Puja de grau'), el('p', 'sub', 'La peça puja de grau. Les altres dues es trenquen.'));
  const taula = el('div', 'suma');
  const altres = el('div', 'trencades');
  D.forEach((k, n) => {
    if (n) altres.append(el('i', 'mes', '+'));
    altres.append(casella(EQ.peca(save, k), { size: 58 }));
  });
  taula.append(casella(p, { size: 78 }), el('i', 'fletxa', '◂'), altres);
  body.append(taula);
  if (M.length > EQ.CALEN) {
    const tira = el('div', 'altres');
    for (const m of M) {
      const x = casella(m, { size: 46, tag: 'button', cls: D.includes(m.i) ? 'triada' : '' });
      x.addEventListener('click', () => {
        A.play('tab');
        // Una que hi era en surt; una altra ocupa el lloc de la que fa més que hi és
        combina(c, i, D.includes(m.i) ? D : [...D.slice(1), m.i]);
      });
      tira.append(x);
    }
    body.append(tira);
  }
  const res = el('div', 'surt');
  const st = el('div', 'dada');
  const lloc = EQ.llocDe(p);
  st.append(el('span', null, LLOCS[lloc].stat), el('b', null, put(valorEl(lloc, EQ.valor(q)))));
  const d = Math.round((EQ.valor(q) - EQ.valor(p)) * 10) / 10;
  if (d) st.append(el('i', 'mes', put(valorEl(lloc, d, true))));
  res.append(nomEl(q, 'div'), st, trosos(q, p));
  body.append(res);
  const fes = button('Puja-la', () => {
    const abans = { ...p };
    if (!EQ.combina(save, i, D)) return void A.play('deny');
    c.o.onChange('equip', i);
    const fi = () => fitxa(c, i, { nova: true, abans });
    if (ACC.calm) return fi();
    A.play('tab');
    body.classList.add('es-fonen');
    setTimeout(() => body.isConnected && fi(), 520);
  }, 'principal');
  const torna = () => fitxa(c, i);
  body.append(fes, button('Torna', torna, 'fluix'));
  show(body, 'fosc').back = torna;
}

// ---------- Tot el que es porta ----------

// Les xifres i els trets de l'equipament posat (també des de la pausa). s: el que torna `sumari`
export function trets(s) {
  const box = el('div', 'dades de-tot');
  frame(box, { fill: '#1d1c22', inner: '#3a3741', line: 1.2, seed: 17 });
  const st = el('div', 'totes');
  const peces = s.peces.map(([m, r, l]) => ({ m, r, l }));
  for (const p of peces) {
    const { lloc } = PECES[p.m];
    const x = el('div', 'dada');
    x.append(el('span', null, LLOCS[lloc].curt || LLOCS[lloc].stat), el('b', null, put(valorEl(lloc, EQ.valor(p)))));
    st.append(x);
  }
  box.append(st);
  for (const p of peces) {
    const f = el('div', 'fila-tret');
    f.style.setProperty('--c', EQ.colorDe(p.r));
    const ic = el('div', 'ic');
    ic.append(iconEl(EQ.iconaDe(p.m), 30));
    const tx = el('div', 'tx');
    tx.append(tretEl(p.m, EQ.nivellTret(p)));
    for (const { q, obert } of EQ.ratlles(p)) if (obert) tx.append(ratllaEl(q));
    f.append(ic, tx);
    box.append(f);
  }
  return box;
}
function resum(c) {
  const s = EQ.sumari(c.o.save);
  const body = el('div', 'cos fitxa-peca tot-equip');
  body.append(el('h2', 'titol', 'El que portes posat'));
  if (s) body.append(trets(s));
  body.append(button('Torna', () => close(), 'fluix'));
  show(body, 'fosc').back = () => close();
}

// La peça que ha sortit d'un cofre (vegeu `openOne` a panells.js). x: { peca, posada, granats }
export function sortida(x) {
  const e = el('div', 'troballa de-peca');
  e.style.setProperty('--c', EQ.colorDe(x.peca.r));
  e.append(casella(x.peca, { size: 74 }), el('span', 'nom-peca', PECES[x.peca.m].name), el('span', null, x.granats ? T('No hi cabia: +{n} granats', { n: x.granats }) : GRAUS[x.peca.r].name));
  return e;
}
