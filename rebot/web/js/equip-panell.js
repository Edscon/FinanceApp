// equip-panell.js — la pestanya «Equip» del campament: l'heroi amb els sis llocs i, a sota, les peces que no porta cap heroi, amb la fitxa de cada una (el que dona, el que
// obren els graus, millorar-la, equipar-la i vendre-la). Amb «Combina» i «Ven», un plafó tapa l'heroi i les peces es trien a la mateixa llista.
// Les regles són a equip.js; aquí només s'ensenya i es toca.
import { el, button, frame, iconEl, show, close, hubRefresh, shake } from './ui.js';
import * as EQ from './equip.js';
import { MARC_RAR } from './eixam-panells.js';
import { ARTEFACTES, MENES } from './eixam-dades.js';
import { creu } from './mapes-panell.js';
import { figuraEl } from './herois-panell.js';
import { aconseguits, tincEl } from './monedes-panell.js';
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

// Com s'endrecen les peces, i de quin lloc es veuen. Es recorda mentre el joc és obert
const ORDRES = [['lloc', 'per lloc'], ['grau', 'per grau'], ['nova', 'les noves']];
const vista = { ordre: 0, lloc: null };
const porLloc = (a, b) => LLOC_IDS.indexOf(EQ.llocDe(a)) - LLOC_IDS.indexOf(EQ.llocDe(b));
const perModel = (a, b) => MODELS[EQ.llocDe(a)].indexOf(a.m) - MODELS[EQ.llocDe(b)].indexOf(b.m) || a.i - b.i;
const COMPARA = {
  lloc: (a, b) => porLloc(a, b) || b.r - a.r || b.l - a.l || perModel(a, b),
  grau: (a, b) => b.r - a.r || b.l - a.l || porLloc(a, b) || perModel(a, b),
  nova: (a, b) => b.i - a.i,
};
const ordenades = (L, com = 'lloc') => [...L].sort(COMPARA[com]);

// c.feina: null, o el que s'està fent amb les peces: { que: 'combina', i: la que puja, L: les que es trenquen } o { que: 'ven', L: les triades }
export function equip(c) {
  const { save } = c.o;
  const F = c.feina;
  const list = el('div', 'rotlle equipament');
  const bossa = el('div', 'peces');
  // Les que porta un heroi són seves i no hi surten; només en combinar, que l'heroi no es veu, les del d'ara, perquè també poden pujar
  const hiSon = save.equip.peces.filter((p) => !EQ.duta(save, p) || (F && F.que === 'combina' && EQ.seva(save, p)));
  const totes = ordenades(hiSon.filter((p) => !vista.lloc || EQ.llocDe(p) === vista.lloc), ORDRES[vista.ordre][0]);
  const triades = F ? [F.i, ...F.L] : [];
  if (!hiSon.length) {
    const buit = el('div', 'buit');
    buit.append(el('p', null, save.equip.peces.length ? 'No et queda cap peça per posar. En surten més dels cofres.' : 'Encara no tens cap peça. Surten dels cofres del campament.'), button('Cofres', () => c.obre('botiga', 'cofres'), 'petit'));
    bossa.append(buit);
  } else if (!totes.length) bossa.append(el('p', 'buit', 'Encara no en tens cap. Les peces surten dels cofres del campament.'));
  for (const p of totes) {
    const x = casella(p, { size: 56, tag: 'button', duta: EQ.duta(save, p), cls: triades.includes(p.i) ? 'triada' : F && !serveix(c, p) ? 'fora' : '' });
    x.dataset.i = p.i;
    if (F) x.setAttribute('aria-pressed', String(triades.includes(p.i)));
    x.addEventListener('click', () => {
      if (F) return toca(c, p, x);
      A.play('tap');
      fitxa(c, p.i);
    });
    bossa.append(x);
  }
  list.append(bossa);
  if (F) c.mid.append(F.que === 'ven' ? plafoVen(c) : plafoCombina(c), list, barra(c));
  else c.mid.append(...deLHeroi(c), list, barra(c));
  return list;
}

// L'heroi al mig amb els sis llocs als costats, i a sota «Equipa el millor» i els trets
function deLHeroi(c) {
  const { save } = c.o;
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
  mig.append(figuraEl(save.hero, 152, 196, undefined, 24));
  nino.append(esq, mig, dre);

  const fila = el('div', 'dreceres');
  const millor = button('Equipa el millor', () => {
    EQ.posaMillor(save);
    c.o.onChange('equip', null);
    A.play('buy');
    hubRefresh();
  }, 'petit millor');
  millor.disabled = !EQ.potMillorar(save).length;
  fila.append(millor);
  const s = EQ.sumari(save);
  if (s) {
    const n = s.peces.reduce((k, [m, r]) => k + 1 + EQ.ratlles({ m, r }).filter((x) => x.obert).length, 0);
    const tot = button(n === 1 ? '1 tret actiu' : T('{n} trets actius', { n }), () => {
      A.play('tap');
      resum(c);
    }, 'petit totals');
    fila.append(tot);
  }
  return [nino, fila];
}

// A baix de tot: combinar, vendre, endreçar i triar de quin lloc es veuen
function barra(c) {
  const { save } = c.o;
  const F = c.feina;
  const b = el('div', 'barra-equip');
  const boto = (cls, nom, sota, fn) => {
    const x = button(nom, () => {
      A.play('tab');
      fn();
    }, `petit ${cls}`);
    if (sota) x.append(el('small', null, sota));
    b.append(x);
    return x;
  };
  const engega = (que) => () => {
    c.feina = F && F.que === que ? null : que === 'ven' ? { que, L: [] } : posaA(c, EQ.perPujar(save));
    hubRefresh();
  };
  const com = boto(`de-combina${F && F.que === 'combina' ? ' actiu' : ''}`, 'Combina', null, engega('combina'));
  if (EQ.perPujar(save) && !F) com.append(el('i', 'avis'));
  boto(`de-ven${F && F.que === 'ven' ? ' actiu' : ''}`, 'Ven', null, engega('ven'));
  boto('de-ordre', 'Ordena', ORDRES[vista.ordre][1], () => {
    vista.ordre = (vista.ordre + 1) % ORDRES.length;
    hubRefresh();
  });
  boto('de-lloc', 'Mostra', vista.lloc ? LLOCS[vista.lloc].name : 'totes', () => {
    const L = [null, ...LLOC_IDS];
    vista.lloc = L[(L.indexOf(vista.lloc) + 1) % L.length];
    hubRefresh();
  });
  if (!save.equip.peces.length) for (const x of b.children) x.disabled = true;
  return b;
}

// ---------- Triar peces de la llista ----------

// La peça que puja, amb les dues que es trencaran ja triades: les que valen menys
function posaA(c, p) {
  const M = p ? EQ.materials(c.o.save, p) : [];
  return { que: 'combina', i: p ? p.i : null, L: M.slice(0, EQ.CALEN).map((q) => q.i) };
}
// Si tocar-la ara serviria d'alguna cosa
function serveix(c, p) {
  const { save } = c.o;
  const F = c.feina;
  if (F.que === 'ven') return EQ.venal(save, p);
  const jo = F.i && EQ.peca(save, F.i);
  return (jo && EQ.materials(save, jo).includes(p)) || (EQ.aMa(save, p) && EQ.potPujar(save, p));
}
function toca(c, p, x) {
  const { save } = c.o;
  const F = c.feina;
  const hiEs = F.L.includes(p.i);
  if (!hiEs && p.i !== F.i && !serveix(c, p)) return shake(x);
  A.play('tab');
  const jo = F.que === 'combina' && F.i && EQ.peca(save, F.i);
  if (hiEs) F.L = F.L.filter((i) => i !== p.i);
  else if (F.que === 'ven') F.L.push(p.i);
  else if (p.i === F.i) c.feina = posaA(c, null); // la que pujava surt, i s'espera que se'n triï una altra
  else if (jo && EQ.materials(save, jo).includes(p)) F.L = [...F.L.slice(F.L.length < EQ.CALEN ? 0 : 1), p.i];
  else c.feina = posaA(c, p);
  hubRefresh();
}

// El plafó que tapa l'heroi. Els botons van a cavall de la vora de baix
function plafo(c, { icona, titol, sub, ajuda = null, cls }) {
  const b = el('div', `plafo ${cls}`);
  frame(b, { fill: '#26252b', inner: '#6d665f', line: 2.4, shade: 0.12, light: 0.03, seed: 67 });
  const cap = el('div', 'cap-plafo');
  const tx = el('div', 'tx');
  tx.append(el('h2', 'titol', titol), el('p', 'sub', sub));
  cap.append(iconEl(icona, 44), tx);
  if (ajuda) {
    const q = el('button', 'pregunta');
    q.append(el('span', null, put('?')));
    q.type = 'button';
    q.setAttribute('aria-label', tr('Com funciona'));
    frame(q, { fill: '#1f1e24', inner: '#6d665f', line: 1.6, k: 2, seed: 69 });
    q.addEventListener('click', () => {
      A.play('tap');
      ajuda();
    });
    cap.append(q);
  }
  b.append(cap);
  return b;
}
const deixa = (c) => {
  c.feina = null;
  hubRefresh();
};

// ---------- Combinar ----------

function plafoCombina(c) {
  const { save } = c.o;
  const F = c.feina;
  const p = F.i && EQ.peca(save, F.i);
  const b = plafo(c, { icona: 'combina', titol: 'Combina', sub: 'La peça que tries puja de grau. Les altres dues es trenquen.', ajuda, cls: 'de-combinar' });
  if (F.fresca) b.classList.add('pujada');

  // Peça ← una altra + una altra. Tocant-les, en surten
  const suma = el('div', 'suma');
  const lloc = (i, size, nom) => {
    const x = el('div', 'casa');
    const q = i && EQ.peca(save, i);
    const y = q ? casella(q, { size, tag: 'button' }) : el('div', 'peca forat');
    if (q) y.addEventListener('click', () => toca(c, q, y));
    else {
      y.style.setProperty('--m', size);
      frame(y, { fill: '#131217', inner: '#3a3741', line: 1.4, seed: 71 });
    }
    x.append(y, el('span', null, nom));
    return x;
  };
  const altres = el('div', 'trencades');
  altres.append(lloc(F.L[0], 54, 'Es trenca'), el('i', 'mes', put('+')), lloc(F.L[1], 54, 'Es trenca'));
  suma.append(lloc(F.i, 68, 'Pujarà'), el('i', 'fletxa'), altres);
  b.append(suma);

  // Com quedarà
  const surt = el('div', 'surt');
  if (!p) surt.append(el('p', 'sub', EQ.perPujar(save) ? 'Toca la peça que vols pujar.' : 'Per pujar-ne una en calen dues més del mateix color.'));
  else {
    const falten = !EQ.potPujar(save, p);
    const q = falten ? p : EQ.pujada(p);
    const de = EQ.llocDe(p);
    const st = el('div', 'dada');
    st.append(el('span', null, LLOCS[de].curt || LLOCS[de].stat), el('b', null, put(valorEl(de, EQ.valor(q)))));
    const d = Math.round((EQ.valor(q) - EQ.valor(p)) * 10) / 10;
    if (d) st.append(el('i', 'mes', put(valorEl(de, d, true))));
    st.append(el('span', 'fins', T('Fins al nivell {n}', { n: EQ.sostre(q) })));
    surt.append(nomEl(q, 'div'), st);
    const caixa = trosos(q, falten ? null : p);
    caixa.classList.add('rotlle');
    surt.append(caixa);
  }
  b.append(surt);

  const peu = el('div', 'peu-plafo');
  const tot = button('Combina-ho tot', () => {
    A.play('tap');
    deCop(c);
  }, 'petit tot');
  tot.disabled = !EQ.perPujar(save);
  const fes = button('Combina', () => {
    const x = EQ.combina(save, F.i, F.L);
    if (!x) return shake(fes);
    c.o.onChange('equip', F.i);
    const fi = () => {
      if (c.feina !== F) return;
      c.feina = { ...(EQ.potPujar(save, p) ? posaA(c, p) : { que: 'combina', i: p.i, L: [] }), fresca: true };
      hubRefresh();
      delete c.feina.fresca;
      A.play('fusio');
    };
    if (ACC.calm) return fi();
    A.play('tab');
    b.classList.add('es-fonen');
    setTimeout(fi, 460);
  }, 'petit principal');
  fes.disabled = !p || F.L.length !== EQ.CALEN;
  peu.append(tot, fes, button('Cancel·la', () => deixa(c), 'petit'));
  b.append(peu);
  return b;
}

// El «?»: què passa quan es combina, i els graus per ordre
function ajuda() {
  const body = el('div', 'cos ajuda-combina');
  body.append(el('h2', 'titol', 'Combina'));
  for (const x of ['La peça que tries es queda amb el seu nivell i puja un grau.', 'Se’n trenquen dues altres del mateix color, de qualsevol lloc.', 'Els granats que hi havies posat tornen.', 'Les que portes posades i les bloquejades no es trenquen mai.']) body.append(el('p', 'sub', x));
  const g = el('div', 'graus');
  GRAUS.forEach((x, r) => {
    const e = el('span', null, x.name);
    e.style.color = EQ.colorDe(r);
    g.append(e);
  });
  body.append(g, button('D’acord', () => close()));
  show(body, 'fosc').back = () => close();
}

// Combinar-ho tot fins a un grau
function deCop(c) {
  const { save } = c.o;
  const P = GRAUS.map((g, r) => (r ? EQ.provaDeCop(save, r) : { n: 0 }));
  let fins = P.findIndex((x) => x.n);
  const body = el('div', 'cos de-cop');
  const caixa = el('div', 'llista-graus');
  frame(caixa, { fill: '#26252b', inner: '#6d665f', line: 2.2, shade: 0.12, light: 0.03, seed: 73 });
  const diu = el('p', 'compte');
  const fes = button('Combina', () => {
    const x = EQ.deCop(save, fins);
    if (!x.n) return shake(fes);
    c.o.onChange('equip', null);
    c.feina = posaA(c, EQ.perPujar(save));
    close();
    hubRefresh();
    aconseguits({ granats: x.granats }, { titol: 'Han pujat de grau', peces: ordenades(x.peces, 'grau').map((p) => casella(p, { size: 54 })) });
  }, 'principal');
  const pinta = () => {
    for (const b of caixa.querySelectorAll('.grau')) b.setAttribute('aria-pressed', String(+b.dataset.r === fins));
    const { n, trencades } = P[fins];
    diu.textContent = put(n === 1 ? tr('En pujarà una i se’n trencaran 2.') : T('Pujades: {n}. Peces que es trencaran: {m}.', { n, m: trencades }));
  };
  for (let r = GRAUS.length - 1; r; r--) {
    const b = el('button', 'grau');
    b.append(el('span', null, GRAUS[r].name));
    b.type = 'button';
    b.dataset.r = r;
    b.style.setProperty('--c', EQ.colorDe(r));
    frame(b, { fill: '#1b1a20', inner: '#5d574f', line: 1.6, k: 2, seed: 74 + r });
    b.disabled = !P[r].n;
    b.addEventListener('click', () => {
      A.play('tab');
      fins = r;
      pinta();
    });
    caixa.append(b);
  }
  const peu = el('div', 'dos-botons');
  peu.append(fes, button('No', () => close()));
  body.append(el('h2', 'titol', 'Combina-ho tot'), caixa, diu, peu, el('p', 'sub', 'Les peces es combinen soles fins al grau que triïs. Els granats que hi havies posat tornen.'));
  pinta();
  show(body, 'fosc').back = () => close();
}

// ---------- Vendre'n unes quantes ----------

function plafoVen(c) {
  const { save } = c.o;
  const F = c.feina;
  const b = plafo(c, { icona: 'granat', titol: 'Ven', sub: 'Toca les peces que no vols.', cls: 'de-vendre' });
  const L = F.L.map((i) => EQ.peca(save, i)).filter(Boolean);
  const tot = el('div', 'suma');
  tot.append(iconEl('granat', 40), el('b', null, put(`+${num(L.reduce((n, p) => n + EQ.preuVenda(p), 0))}`)));
  b.append(tot, el('p', 'sub', L.length === 1 ? '1 peça' : T('{n} peces', { n: L.length })));
  const peu = el('div', 'peu-plafo');
  // Les de menys grau que hi ha, sense cap nivell
  const V = save.equip.peces.filter((p) => EQ.venal(save, p) && !p.l);
  const baix = Math.min(...V.map((p) => p.r));
  const facils = V.filter((p) => p.r === baix).map((p) => p.i);
  const tria = button(facils.length ? T('Totes: {g}', { g: tr(GRAUS[baix].name) }) : 'Totes', () => {
    A.play('tab');
    F.L = [...new Set([...F.L, ...facils])];
    hubRefresh();
  }, 'petit tot');
  tria.disabled = !facils.length || facils.every((i) => F.L.includes(i));
  const fes = button('Ven', () => {
    if (!fes.classList.contains('segur')) {
      fes.classList.add('segur');
      fes.querySelector('span').textContent = tr('Segur?');
      return;
    }
    EQ.venTot(save, F.L);
    c.o.onChange('equip', null);
    A.play('buy');
    c.feina = { que: 'ven', L: [] };
    hubRefresh();
  }, 'petit principal');
  fes.disabled = !L.length;
  peu.append(tria, fes, button('Cancel·la', () => deixa(c), 'petit'));
  b.append(peu);
  return b;
}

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
  const duta = EQ.seva(save, p);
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
    const b = ambPreu(`Millora ×${n}`, k.n ? num(k.preu) : '—', () => {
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
  const ven = ambPreu('Ven', `+${num(EQ.preuVenda(p))}`, () => {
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
  // Damunt dels botons, els granats que es tenen: la fitxa tapa els de dalt de tot
  const linia = el('div', 'nivell-i-tinc');
  linia.append(el('p', 'nivell-peca', T('Nivell {n} de {m}', { n: p.l, m: EQ.sostre(p) })), tincEl(save, 'granats'));
  body.append(marc, linia, row);
  if (EQ.potPujar(save, p)) body.append(button('Combina', () => {
    A.play('tab');
    c.feina = posaA(c, p);
    torna();
  }, 'pujar'));
  show(body, 'fosc').back = torna;
  if (o.nova) A.play('fusio');
}

// Les peces d'un lloc buit, per triar-ne una
function tria(c, lloc) {
  const { save } = c.o;
  const L = ordenades(EQ.lliures(save).filter((p) => EQ.llocDe(p) === lloc));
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
  body.append(el('h2', 'titol', 'El que portes posat'), el('p', 'sub', 'Cada heroi porta el seu equip, a l’Eixam.'));
  if (s) body.append(trets(s));
  body.append(button('Torna', () => close(), 'fluix'));
  show(body, 'fosc').back = () => close();
}
