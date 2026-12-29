// venda-panell.js — el que es ven a la botiga, a la pantalla: els sis objectes del dia, els lots de cada heroi i les monedes.
// Les regles són a botiga.js, i el que es paga amb diners de debò, a compres.js.
import { el, button, frame, iconEl, show, close, hash, hubRefresh, shake, RAR_LINE } from './ui.js';
import * as B from './botiga.js';
import { compra, reals } from './compres.js';
import { PRODUCTES, preuDe } from './productes.js';
import { potPagar } from './lliuraments.js';
import { MONEDES, TORXA } from './monedes.js';
import { GRAUS, LLOCS, PECES, iconaDe } from './equip.js';
import { HEROES } from './data.js';
import { RARS, rarDe } from './herois.js';
import { fragsDe, calen } from './fragments.js';
import { tretDiu } from './eixam-dades.js';
import { finestra, embolcall, fitxaDamunt } from './mapes-panell.js';
import { casella, tretEl, valorEl } from './equip-panell.js';
import { ambXifres, barraFrag, figuraEl, fragmentEl, heroiNou, vestitNou } from './herois-panell.js';
import { heroLevel } from './meta.js';
import { aconseguits, caixaPremi } from './monedes-panell.js';
import { marca, mira } from './anuncis.js';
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

// El botó d'un preu en moneda del joc. abans: el preu sense rebaixa
function botoPreu(c, mon, val, fn, { abans = 0, nom }) {
  const pot = c.o.save[mon] >= val;
  const b = button('', () => fn(b), `petit preu${pot ? '' : ' car'}`);
  b.querySelector('span').remove();
  const v = el('span', `val de-${mon}${pot ? '' : ' falta'}`);
  if (abans) v.append(el('s', null, num(abans)));
  v.append(iconEl(MONEDES[mon].icon, 16), el('b', null, num(val)));
  b.append(v);
  b.setAttribute('aria-label', put(`${nom}: ${num(val)} ${tr(MONEDES[mon].name).toLowerCase()}`));
  return b;
}
// El botó vermell del que és de franc un cop al dia. Si és el premi d'un anunci, porta la seva marca
function botoFranc(c, id, compta = true) {
  const { save, day } = c.o;
  const hi = B.potFranc(save, id, day);
  const { anunci } = B.FRANC[id];
  const b = button(put(compta ? `${tr('De franc')} (${hi ? 1 : 0}/1)` : tr(hi ? 'De franc' : 'Recollit')), () => {
    if (!B.potFranc(save, id, day)) return shake(b);
    const dona = () => {
      const premi = B.franc(save, id, day);
      if (premi) fet(c, { premi, equip: [], frags: [] }, 'franc');
    };
    if (anunci) mira('monedes').then((vist) => vist && dona());
    else dona();
  }, `petit franc${hi ? '' : ' gastat'}`);
  b.dataset.franc = id;
  if (hi && anunci) marca(b);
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
  if (cinta && !fet) card.append(el('i', `cinta ${cinta[1]}`, cinta[0]));
  return card;
}

// Ja és seu: es desa, es torna a pintar la botiga i s'ensenya el que n'ha sortit
export function fet(c, got, que = 'compra', nota = null) {
  const { save } = c.o;
  c.o.onChange(que);
  hubRefresh();
  const peces = [
    ...got.equip.map((x) => casella(x.peca, { size: 66 })),
    ...got.frags.map((x) => {
      const q = el('div', 'casella-frag');
      q.append(fragmentEl(x.id, 74), el('b', null, `×${num(x.n)}`));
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
    q.append(fragmentEl(x.id, 66), el('b', null, `×${num(x.n)}`));
    return q;
  }
  return caixaPremi(iconEl(MONEDES[x.k].icon, 42), x.n, 62);
}
// La fitxa del que es ven, tota sola damunt de la botiga
export function sola(o) {
  const body = el('div', 'cos nomes-fitxa');
  fitxaDamunt(body, { ...o, fi: close });
  show(body, 'finestres').back = () => close();
}
function fitxaDe(c, x) {
  if (x.k === 'peca') {
    const { lloc } = PECES[x.m];
    const cos = el('div');
    cos.append(el('p', 'on', put(`${tr(LLOCS[lloc].stat)} ${valorEl(lloc, LLOCS[lloc].v[x.r])}`)), tretEl(x.m, 1));
    sola({ petit: GRAUS[x.r].name, nom: PECES[x.m].name, figura: iconEl(iconaDe(x.m), 46), cos });
  } else if (x.k === 'frag') fitxaHeroi(c, x.id);
  else fitxaMoneda(x.k);
}
export const fitxaMoneda = (k) => sola({ petit: 'Moneda', nom: MONEDES[k].name, figura: iconEl(MONEDES[k].icon, 46), cos: el('p', null, T(MONEDES[k].desc, { n: TORXA.cada / 60000 })) });
export function fitxaHeroi(c, k) {
  const { save } = c.o;
  const r = rarDe(k);
  const n = calen(save, k);
  const cos = el('div');
  cos.append(el('p', 'on', n ? put(`${tr('Fragments')}: ${num(fragsDe(save, k))}/${num(n)}`) : 'Ja és al màxim.'), ambXifres(tretDiu(k, 0, num), 'desc'));
  sola({ r, petit: RARS[r].name, nom: HEROES[k].name, figura: fragmentEl(k, 58), cos, sola: true });
}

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
    if (val) boto = botoPreu(c, x.mon, val, paga, { abans: x.des ? x.val : 0, nom: tr(nom) });
    else {
      boto = button('De franc', () => paga(boto), 'petit franc');
      boto.dataset.franc = 'safirs';
    }
    graella.append(article(`del-dia k-${x.k}`, {
      id: `dia${i}`, figura: figuraDe(x), nom, boto, info: () => fitxaDe(c, x),
      cinta: x.des ? [`−${T('{n} %', { n: x.des })}`, 'rebaixa'] : null,
      fet: P.fets.includes(i) ? (val ? 'Comprat' : 'Recollit') : null,
    }));
  });
  const cap = capDe('Botiga del dia', 'Sis objectes que canvien cada dia.', nou);
  cap.classList.add('de-dia');
  list.append(cap, graella, demaEl());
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

// ---------- Els lots d'heroi ----------

const LOT = ['Lot d’heroi comú', 'Lot d’heroi poc comú', 'Lot d’heroi rar', 'Lot d’heroi llegendari'];
export function lots(c) {
  const { save, day } = c.o;
  const L = el('div', 'lots');
  B.LOTS.forEach((d, r) => {
    const h = B.heroiLot(save, r);
    if (!h) return; // tots els d'aquesta raresa són al màxim
    const id = `lot${r}`;
    const ja = B.lotFet(save, r, day);
    const card = el('div', `carta lot r${r}${ja ? ' fet' : ''}`);
    card.dataset.id = id;
    card.style.setProperty('--c', RARS[r].color);
    frame(card, { fill: '#1d1218', inner: RARS[r].color, line: 1.8, seed: 61 + r });
    const fig = el('div', 'figura');
    fig.append(figuraEl(h, 142, 138));
    const tx = el('div', 'tx');
    const coses = el('div', 'coses-lot');
    const q = el('div', 'casella-frag');
    q.append(fragmentEl(h, 50), el('b', null, `×${d.frags}`));
    coses.append(q, caixaPremi(iconEl('safir', 34), d.safirs, 50));
    tx.append(el('div', 'nom', LOT[r]), el('p', 'desc', put(`${tr(HEROES[h].name)} · ${tr('Un per setmana')} (${ja ? 0 : 1}/1)`)), coses, ja ? el('span', 'ja', 'Comprat') : botoEuros(c, id));
    card.append(fig, tx);
    if (!ja) card.append(button('Canvia d’heroi', () => triaHeroi(c, r), 'petit canvia-lot'));
    L.append(card);
  });
  return L;
}
// L'heroi d'un lot: tots els d'aquesta raresa que encara poden pujar
function triaHeroi(c, r) {
  const { save } = c.o;
  const { node, list } = finestra('Canvia d’heroi', RARS[r].name, 'llista-objectes tria-lot', () => close());
  const body = embolcall(node);
  const q = el('div', 'quadrets');
  for (const id of B.delLot(save, r)) {
    const b = el('button', `vidre${id === B.heroiLot(save, r) ? ' triat' : ''}`);
    b.type = 'button';
    b.dataset.id = id;
    b.setAttribute('aria-label', tr(HEROES[id].name));
    b.append(fragmentEl(id, 60), el('span', null, HEROES[id].name), save.heroes.includes(id) ? barraFrag(heroLevel(save, id), r, false) : el('small', null, 'Encara no el tens'));
    b.addEventListener('click', () => {
      if (!B.triaLot(save, r, id)) return;
      A.play('pick');
      c.o.onChange('lot');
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

  const cada = el('div', 'carta cada-dia');
  frame(cada, { fill: '#2a171b', inner: '#8a3b40', seed: 91 });
  const tx = el('div', 'tx');
  tx.append(el('b', null, T('{n} granats', { n: B.FRANC.granats.granats })), el('span', null, 'Cada dia, de franc'));
  cada.append(iconEl('granat', 40), tx, botoFranc(c, 'granats', false));
  const gra = el('div', 'graella-venda de-quatre');
  const mes = article('munt m-granats', { id: 'mes', figura: iconEl('granat', 52), boto: botoFranc(c, 'mes', false) });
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

  list.append(part('safirs', 'Safirs', desc('safirs'), saf), part('granats', 'Granats', desc('granats'), cada, gra), part('torxes', 'Torxes', desc('torxes'), tor), part('espelmes', 'Espelmes blaves', desc('espelmes'), esp));
  c.mid.append(list);
  return list;
}
