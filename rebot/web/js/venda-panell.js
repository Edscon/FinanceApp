// venda-panell.js — el que es ven a la botiga, a la pantalla: els sis objectes del dia, els packs d'heroi i les monedes.
// Les regles són a botiga.js, i el que es paga amb diners de debò, a compres.js.
import { el, button, frame, iconEl, show, close, hash, hubRefresh, shake, RAR_LINE } from './ui.js';
import * as B from './botiga.js';
import { compra, reals } from './compres.js';
import { PRODUCTES, preuDe } from './productes.js';
import { potPagar } from './lliuraments.js';
import { MONEDES, TORXA } from './monedes.js';
import { PECES } from './equip.js';
import { HEROES } from './data.js';
import { RARS, obreDe } from './herois.js';
import { percentDe } from './corb.js';
import { finestra, embolcall, fitxaDamunt } from './mapes-panell.js';
import { casella } from './equip-panell.js';
import { barraFrag, figuraEl, fragmentEl, heroiNou, vestitNou } from './herois-panell.js';
import { heroLevel } from './meta.js';
import { aconseguits, caixaPremi } from './monedes-panell.js';
import { queEs, sola } from './que-es.js';
import { marca, mira } from './anuncis.js';
import { posaFons } from './imatges.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

// ---------- Peces que es repeteixen ----------

// El títol d'una part: el nom, una frase i, si cal, un botó a la dreta
export function capDe(titol, sub, boto = null) {
  const cap = el('div', 'cap de-venda');
  cap.append(el('h2', 'titol', titol));
  if (sub) cap.append(el('p', 'sub', sub));
  if (boto) cap.append(boto);
  return cap;
}
// El preu que diu Google Play. Mentre no ha contestat no se'n diu cap, perquè pot ser d'un altre país: surt a la seva pantalla abans de pagar
export const preuReal = (id) => (preuDe(id) ? preuDe(id).t : reals() ? '…' : T('{n} €', { n: num(PRODUCTES[id].eur, 2) }));

// El botó d'un preu en moneda del joc
function botoPreu(c, mon, val, fn, { nom }) {
  const pot = c.o.save[mon] >= val;
  const b = button('', () => fn(b), `petit preu${pot ? '' : ' car'}`);
  b.querySelector('span').remove();
  const v = el('span', `val de-${mon}${pot ? '' : ' falta'}`);
  v.append(iconEl(MONEDES[mon].icon, 16), el('b', null, num(val)));
  b.append(v);
  b.setAttribute('aria-label', put(`${nom}: ${num(val)} ${tr(MONEDES[mon].name).toLowerCase()}`));
  return b;
}
// El botó vermell del que es dona un cop al dia mirant un anunci. on: el motiu (vegeu anuncis.js)
export function botoAnunci(on, hi, dona) {
  const b = button(put(`${tr('Anunci')} ${hi ? 1 : 0}/1`), () => {
    if (!hi) return shake(b);
    mira(on).then((vist) => vist && dona(b));
  }, `petit franc${hi ? '' : ' gastat'}`);
  b.setAttribute('aria-label', put(`${tr('Mira l’anunci')} (${hi ? 1 : 0}/1)`));
  if (hi) marca(b);
  return b;
}
function botoFranc(c, id) {
  const { save, day } = c.o;
  const b = botoAnunci('monedes', B.potFranc(save, id, day), () => {
    const premi = B.franc(save, id, day);
    if (premi) fet(c, { premi, equip: [], frags: [] }, 'franc');
  });
  b.dataset.franc = id;
  return b;
}
// Una targeta: la figura, el nom i, a baix, el botó. cinta: [text, classe]. fet: el que hi diu si ja no es pot
function article(cls, { id, figura, nom = null, boto, cinta = null, fet = null, info = null, color = null }) {
  const card = el('div', `carta article ${cls}${fet ? ' fet' : ''}`);
  if (id) card.dataset.id = id;
  frame(card, { fill: '#201f26', inner: RAR_LINE[0], seed: hash(id || cls) });
  if (color) card.style.setProperty('--c', color);
  const f = el(info ? 'button' : 'div', 'figura');
  if (info) {
    f.type = 'button';
    f.setAttribute('aria-label', put(`${nom ? tr(nom) : ''}: ${tr('Què és')}`));
    f.addEventListener('click', () => {
      A.play('tap');
      info();
    });
  }
  f.append(figura);
  card.append(f);
  if (nom) card.append(el('div', 'nom', nom));
  if (fet) card.append(el('span', 'ja', fet));
  else card.append(boto);
  if (cinta && !fet) {
    const q = el('i', `cinta ${cinta[1]}`);
    q.append(el('span', null, cinta[0]));
    card.append(q);
  }
  return card;
}

// Ja és seu: es desa, es torna a pintar la botiga i s'ensenya el que n'ha sortit
export function fet(c, got, que = 'compra', nota = null) {
  const { save } = c.o;
  c.o.onChange(que);
  hubRefresh();
  const peces = [
    ...got.equip.map((x) => {
      const q = casella(x.peca, { size: 66 });
      q.dataset.que = `peca:${x.peca.m}:${x.peca.r}`;
      return q;
    }),
    ...got.frags.map((x) => {
      const q = el('div', 'casella-frag');
      q.dataset.que = `frag:${x.id}`;
      q.append(fragmentEl(x.id, 62), el('b', null, `×${num(x.n)}`));
      return q;
    }),
  ];
  // Primer, un aspecte o un heroi nous, cada un amb la seva pantalla; després, tot plegat
  const nou = got.frags.find((x) => x.nou);
  const mostra = () => aconseguits(got.premi, { peces, nota: got.equip.some((x) => x.posada) ? 'Ja la portes posada.' : nota }) || close();
  const heroi = () => (nou ? heroiNou(c, nou, mostra) : mostra());
  const [vestit] = got.vestits || [];
  if (vestit) vestitNou(vestit, heroi);
  else heroi();
  return save;
}

// ---------- La botiga del dia ----------

const NOM = { peca: (x) => PECES[x.m].name, frag: (x) => HEROES[x.id].name };
const nomDe = (x) => (NOM[x.k] ? NOM[x.k](x) : MONEDES[x.k].name);
function figuraDe(x) {
  if (x.k === 'peca') return casella({ m: x.m, r: x.r, l: 0 }, { size: 62 });
  if (x.k === 'frag') {
    const q = el('div', 'casella-frag');
    q.append(fragmentEl(x.id, 52), el('b', null, `×${num(x.n)}`));
    return q;
  }
  return caixaPremi(iconEl(MONEDES[x.k].icon, 42), x.n, 62);
}
// Què és el que es ven, com ho diu que-es.js
const queDe = (x) => (x.k === 'peca' ? `peca:${x.m}:${x.r}` : x.k === 'frag' ? `frag:${x.id}` : x.k);

export function avui(c) {
  const { save, day } = c.o;
  const P = B.parada(save, day);
  const list = el('div', 'rotlle venda');
  const queden = B.renovacions(save, day);
  const nou = button(put(`${tr('Renova')} ${queden}/${B.RENOVA}`), () => {
    if (!B.renovacions(save, day)) return shake(nou);
    mira('renova').then((vist) => {
      if (!vist || !B.renova(save, day)) return;
      A.play('pick');
      c.o.onChange('renova');
      hubRefresh();
    });
  }, `petit franc renova${queden ? '' : ' gastat'}`);
  if (queden) marca(nou);
  const graella = el('div', 'graella-venda');
  P.L.forEach((x, i) => {
    const val = B.preu(x);
    const nom = nomDe(x);
    const paga = (b) => {
      const got = B.compra(save, i, day);
      if (!got) return shake(b);
      fet(c, got);
    };
    let boto;
    if (val) boto = botoPreu(c, x.mon, val, paga, { nom: tr(nom) });
    else {
      boto = botoAnunci('safirs', !P.fets.includes(i), paga);
      boto.dataset.franc = 'safirs';
    }
    graella.append(article(`del-dia k-${x.k}`, {
      id: `dia${i}`, figura: figuraDe(x), nom, boto, info: () => queEs(save, queDe(x)),
      cinta: x.des ? [T('−{n} % OFF', { n: x.des }), 'rebaixa'] : null,
      fet: P.fets.includes(i) ? (val ? 'Comprat' : 'Recollit') : null,
    }));
  });
  const cap = capDe('Botiga del dia', null);
  cap.classList.add('de-dia');
  // A sota de tot, el que falta perquè canviïn i el botó de canviar-los ara: a dalt tapava el quadre
  const peu = el('div', 'peu-dia');
  peu.append(demaEl(), nou);
  list.append(cap, graella, peu);
  c.mid.append(list);
  return list;
}
// El que falta perquè canviïn els objectes
function demaEl() {
  const p = el('p', 'dema');
  const diu = () => {
    const ara = new Date();
    const min = Math.max(1, Math.ceil((new Date(ara.getFullYear(), ara.getMonth(), ara.getDate() + 1) - ara) / 60000));
    p.textContent = T('Objectes nous d’aquí a {h} h {m} min', { h: Math.floor(min / 60), m: min % 60 });
  };
  diu();
  const tic = setInterval(() => (p.isConnected ? diu() : clearInterval(tic)), 20000);
  return p;
}

// ---------- Els packs d'heroi ----------

const PACK = ['Heroi comú', 'Heroi poc comú', 'Heroi rar', 'Heroi llegendari'];
export function packs(c) {
  const { save, day } = c.o;
  const L = el('div', 'packs');
  for (const d of B.packs(save, day)) {
    const { id, r, heroi: h } = d;
    const fets = B.packFets(save, id, day);
    const ja = fets >= B.PER_SETMANA;
    const seu = save.heroes.includes(h);
    const card = el('div', `carta pack r${r}${ja ? ' fet' : ''}`);
    card.dataset.id = id;
    card.style.setProperty('--c', RARS[r].color);
    frame(card, { fill: '#17131a', inner: RARS[r].color, line: 1.8, seed: hash(id) });
    // Cada heroi porta el seu lloc pintat al darrere
    const lloc = el('div', 'lloc');
    posaFons(lloc, `lloc_${h}`);
    const cinta = el('i', 'cinta valor');
    cinta.append(el('b', null, T('{n} %', { n: num(percentDe(id, { frags: { [r]: d.frags }, safirs: d.safirs })) })), el('span', null, 'de valor'));
    const fig = el('div', 'figura');
    fig.append(figuraEl(h, 150, 146));
    const tx = el('div', 'tx');
    const coses = el('div', 'coses-pack');
    const q = el('div', 'casella-frag');
    q.dataset.que = `frag:${h}`;
    q.append(fragmentEl(h, 48), el('b', null, `×${d.frags}`));
    coses.append(q, caixaPremi(iconEl('safir', 36), d.safirs, 54, 'safirs'));
    const nom = el('div', 'nom');
    nom.append(el('small', null, PACK[r]), el('span', null, HEROES[h].name));
    tx.append(nom, el('p', 'desc', seu ? 'Fragments per pujar de nivell' : T('S’obre amb {n} fragments', { n: obreDe(h) })), coses, ja ? el('span', 'ja', 'Comprat') : botoEuros(c, id), el('p', 'limit', put(`${tr('Límit setmanal')}: ${fets}/${B.PER_SETMANA}`)));
    card.append(lloc, fig, tx, cinta);
    if (!ja) card.append(button('Canvia d’heroi', () => triaHeroi(c, d), 'petit canvia-pack'));
    L.append(card);
  }
  return L;
}
// L'heroi d'un pack: tots els d'aquesta raresa que encara poden pujar
function triaHeroi(c, { id: pack, r, heroi }) {
  const { save, day } = c.o;
  const { node, list } = finestra('Canvia d’heroi', RARS[r].name, 'llista-objectes tria-pack', () => close());
  const body = embolcall(node);
  const q = el('div', 'quadrets');
  for (const id of B.delPack(save, pack)) {
    const b = el('button', `vidre${id === heroi ? ' triat' : ''}`);
    b.type = 'button';
    b.dataset.id = id;
    b.setAttribute('aria-label', tr(HEROES[id].name));
    b.append(fragmentEl(id, 60), el('span', null, HEROES[id].name), save.heroes.includes(id) ? barraFrag(heroLevel(save, id), r, false) : el('small', null, 'Encara no el tens'));
    b.addEventListener('click', () => {
      if (!B.triaPack(save, pack, id, day)) return;
      A.play('pick');
      c.o.onChange('pack');
      close();
      hubRefresh();
    });
    q.append(b);
  }
  list.append(q);
  show(body, 'finestres').back = () => close();
}

// ---------- Amb diners de debò ----------

// El botó del que es paga amb diners. on i icona: qui ho diu, si no es pot. damunt: la finestra que ja hi ha oberta, si n'hi ha. fet: què es fa amb el que s'ha donat
export function botoEuros(c, id, { on = 'Botiga', icona = 'nav_botiga', damunt = null, llest = (got) => fet(c, got) } = {}) {
  const preu = preuReal(id);
  const b = button(put(preu), async () => {
    if (!potPagar(c.o.save, id, c.o.day)) return shake(b);
    b.disabled = true; // mentre hi ha la pantalla de pagar al davant
    const r = await compra(id);
    b.disabled = false;
    if (r.got) llest(r.got);
    else if (r.que !== 'cancelat') noHaAnat(r.que || 'error', on, icona, damunt);
  }, 'petit euros');
  b.dataset.producte = id;
  b.style.setProperty('--cap', Math.min(1, 8 / preu.length).toFixed(2)); // en algunes monedes, un preu és llarg («COP 459,900.00»)
  return b;
}
// Per què no s'ha comprat
const PER_QUE = {
  apagat: ['Encara no es pot comprar', 'Les compres amb diners encara no estan obertes. Quan el joc surti, es faran des d’aquí.'],
  pendent: ['El pagament és en camí', 'Quan arribi, tindràs el que has comprat en obrir el joc. No cal que hi facis res més.'],
  error: ['No s’ha pogut comprar', 'Google Play no ha respost. Torna-ho a provar d’aquí a una estona. Si s’hagués cobrat res, ho tindràs la pròxima vegada que obris el joc.'],
};
function noHaAnat(que, on, icona, damunt) {
  const [nom, text] = PER_QUE[que] || PER_QUE.error;
  const cos = el('div');
  cos.append(el('p', null, text));
  const o = { petit: on, nom, figura: iconEl(icona, 48), cos };
  if (damunt) fitxaDamunt(damunt, o);
  else sola(o);
}

// ---------- Les monedes ----------

const IC = { granats1: 'gra2', granats2: 'gra3', granats3: 'gra4', torxes1: 'torxa', torxes2: 'tor2', torxes3: 'tor3', espelmes1: 'espelma', espelmes2: 'esp2', espelmes3: 'esp3' };
const quants = (n) => el('div', 'quants', `×${num(n)}`);
function canviEl(c, x, k) {
  const boto = botoPreu(c, 'safirs', x.val, (b) => {
    const premi = B.canvia(c.o.save, x.id);
    if (!premi) return shake(b);
    fet(c, { premi, equip: [], frags: [] }, 'canvi');
  }, { nom: `${num(x[k])} ${tr(MONEDES[k].name).toLowerCase()}` });
  boto.dataset.canvi = x.id;
  const card = article(`munt m-${k}`, { id: x.id, figura: iconEl(IC[x.id], 62), boto });
  card.querySelector('.figura').after(quants(x[k]));
  return card;
}
const part = (k, titol, sub, ...nodes) => {
  const s = el('div', `seccio-venda`);
  s.dataset.id = k;
  s.append(capDe(titol, sub), ...nodes);
  return s;
};
export function monedes(c) {
  const { save } = c.o;
  const list = el('div', 'rotlle venda de-monedes');
  const desc = (k) => T(MONEDES[k].desc, { n: TORXA.cada / 60000 });

  const saf = el('div', 'graella-venda');
  Object.keys(B.SAFIRS).forEach((id, i) => {
    const doble = B.doble(save, id);
    const card = article('munt m-safirs', { id, figura: iconEl(i ? `saf${i + 1}` : 'safir', i > 2 ? 78 : 66), boto: botoEuros(c, id), cinta: doble ? ['×2', 'primera'] : null });
    if (doble) card.querySelector('.cinta').prepend(el('small', null, 'Primera compra'));
    card.querySelector('.figura').after(quants(B.SAFIRS[id]));
    saf.append(card);
  });

  const gra = el('div', 'graella-venda de-quatre');
  const mes = article('munt m-granats', { id: 'mes', figura: iconEl('granat', 52), boto: botoFranc(c, 'mes') });
  mes.querySelector('.figura').after(quants(B.FRANC.mes.granats));
  gra.append(mes, ...B.canvisDe('granats').map((x) => canviEl(c, x, 'granats')));

  const tor = el('div', 'graella-venda');
  tor.append(...B.canvisDe('torxes').map((x) => canviEl(c, x, 'torxes')));
  tor.firstChild.append(botoFranc(c, 'torxes'));

  const esp = el('div', 'graella-venda');
  Object.keys(B.ESPELMES).forEach((id, i) => {
    const card = article('munt m-espelmes', { id, figura: iconEl(IC[id], i ? 72 : 62), boto: botoEuros(c, id) });
    card.querySelector('.figura').after(quants(B.ESPELMES[id]));
    esp.append(card);
  });

  list.append(part('safirs', 'Safirs', desc('safirs'), saf), part('granats', 'Granats', desc('granats'), gra), part('torxes', 'Torxes', desc('torxes'), tor), part('espelmes', 'Espelmes blaves', desc('espelmes'), esp));
  c.mid.append(list);
  return list;
}
