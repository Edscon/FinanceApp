// corb-panell.js — la parada del Corb i la guardiola, a l'inici. El Corb treu el cap i el bastó per dalt del plafó; a dins, els lots del grup que es mira, cada
// un amb el seu lloc pintat, i a baix, els tres grups. La guardiola és una fitxa sola, amb el porquet a dalt. Les regles són a corb.js.
import { el, frame, iconEl, hash, hubRefresh, show, close } from './ui.js';
import * as CORB from './corb.js';
import { diesFins } from './missions.js';
import { HEROES } from './data.js';
import { MONEDES } from './monedes.js';
import { PECES } from './equip.js';
import { creu, embolcall } from './mapes-panell.js';
import { imatgeEl } from './imatges.js';
import { casella } from './equip-panell.js';
import { fragmentEl } from './herois-panell.js';
import { caixaPremi } from './monedes-panell.js';
import { botoAnunci, botoEuros, fet } from './venda-panell.js';
import { queEs } from './que-es.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const NOMS = { dia: ['Avui', 'Lots d’avui'], set: ['Setmana', 'Lots de la setmana'], mes: ['Mes', 'Lots del mes'] };

// El que falta perquè hi hagi lots nous
function falten(g, dia) {
  const ara = new Date();
  const min = Math.max(1, 1440 - ara.getHours() * 60 - ara.getMinutes());
  const d = diesFins(g, dia);
  return d ? T('Queden {d} d {h} h', { d, h: Math.floor(min / 60) }) : T('Queden {h} h {m} min', { h: Math.floor(min / 60), m: min % 60 });
}

export function corb(c) {
  const { save, day } = c.o;
  if (!CORB.GRUPS.includes(c.lots)) c.lots = 'dia';
  const g = c.lots;
  const node = el('div', 'corb');
  const marc = el('div', 'marc-corb');
  frame(marc, { fill: '#1b181d', inner: '#8b2a31', line: 2.2, shade: 0.14, light: 0.03, seed: 67 });
  const cap = el('div', 'cap-corb');
  const retol = el('div', 'retol');
  frame(retol, { fill: '#2b2327', inner: '#8d7f6c', line: 1.8, k: 2, seed: 71 });
  retol.append(iconEl('bossa', 32), el('h2', null, NOMS[g][1]));
  const quan = el('p', 'quan', falten(g, day));
  cap.append(retol, quan);
  const list = el('div', 'rotlle de-lots');
  for (const x of CORB.lots(save, g, day)) list.append(lot(c, g, x));
  list.append(el('p', 'nota-lots', '×N: N vegades el que dona la botiga pel mateix preu.'));
  const tira = el('div', 'grups-corb');
  for (const k of CORB.GRUPS) {
    const b = el('button', `grup-corb${k === g ? ' actiu' : ''}${CORB.potFranc(save, k, day) ? ' pendent' : ''}`);
    b.type = 'button';
    b.dataset.grup = k;
    frame(b, { fill: k === g ? '#3a2327' : '#211e25', inner: k === g ? '#c9554f' : '#57525c', line: 1.6, k: 2, seed: hash(k) });
    b.append(el('span', null, NOMS[k][0]), el('i', 'avis'));
    b.addEventListener('click', () => {
      if (c.leaving || c.lots === k) return;
      A.play('tab');
      c.lots = k;
      hubRefresh();
    });
    tira.append(b);
  }
  marc.append(cap, list, tira);
  node.append(marc, imatgeEl('ret_corb', 'qui-ven'), creu(() => c.obre(null)));
  c.mid.append(node);
  const tic = setInterval(() => (quan.isConnected ? (quan.textContent = put(falten(g, day))) : clearInterval(tic)), 20000);
  return list;
}

// Un lot: el lloc pintat amb qui hi ha, el nom, el que porta i el botó. El de l'anunci no té cinta
function lot(c, g, x) {
  const { save, day } = c.o;
  const card = el('div', `lot-corb${x.id ? '' : ' franc'}${x.fet ? ' fet' : ''}`);
  card.dataset.id = x.id || 'franc';
  frame(card, { fill: '#120f13', inner: x.id ? '#6a5c50' : '#a32f35', line: 2, shade: 0, light: 0, seed: hash(x.name + g) });
  const fons = el('div', 'fons');
  fons.append(imatgeEl(`lot_${x.art}`));
  const coses = el('div', 'coses-lot');
  coses.append(...caselles(c, x));
  let boto;
  if (x.fet) boto = el('span', 'ja', x.id ? 'Comprat' : 'Recollit');
  else if (x.id) boto = botoEuros(c, x.id, { on: 'Botiga del Corb', icona: 'corb' });
  else {
    boto = botoAnunci('lot', true, () => {
      const got = CORB.franc(save, g, day);
      if (got) fet(c, got, 'franc');
    });
    boto.dataset.franc = `corb_${g}`;
  }
  // La cinta del «×3» va enganxada al preu: a sobre del quadre tapava la cara de qui hi ha
  const peu = el('div', 'peu-lot');
  if (x.id && !x.fet) peu.append(cinta(CORB.vegades(x.id, x.que)));
  peu.append(boto);
  card.append(fons, el('div', 'nom', x.name), coses, peu);
  return card;
}
function cinta(n) {
  const q = el('i', 'cinta-corb', `×${n}`);
  q.setAttribute('aria-label', put(T('Dona {n} vegades el que et donaria la botiga', { n })));
  return q;
}
// El que porta un lot, en caselles. Tocant-ne una es veu què és
function caselles(c, x) {
  const L = [];
  const una = (node, nom, info) => {
    const b = el('button', 'cosa-lot');
    b.type = 'button';
    b.setAttribute('aria-label', put(`${tr(nom)}: ${tr('Què és')}`));
    b.append(node);
    b.addEventListener('click', () => {
      A.play('tap');
      info();
    });
    L.push(b);
  };
  if (x.peca) una(casella(x.peca, { size: 44 }), PECES[x.peca.m].name, () => queEs(c.o.save, `peca:${x.peca.m}:${x.peca.r}`));
  for (const f of x.frags) una(caixaPremi(fragmentEl(f.id, 31), f.n, 44), HEROES[f.id].name, () => queEs(c.o.save, `frag:${f.id}`));
  for (const k of ['torxes', 'espelmes', 'granats', 'safirs']) if (x.que[k]) una(caixaPremi(iconEl(MONEDES[k].icon, 28), x.que[k], 44), MONEDES[k].name, () => queEs(c.o.save, k));
  return L;
}

// ---------- La guardiola ----------

export function guardiola(c) {
  const { save } = c.o;
  const q = save.guardiola;
  const plena = CORB.plena(save);
  if (plena && !q.vist) {
    q.vist = true;
    c.o.onChange('guardiola');
    hubRefresh();
  }
  const node = el('div', `guardiola${plena ? ' plena' : ''}`);
  const body = embolcall(node);
  const f = el('div', 'fitxa-guardiola');
  frame(f, { fill: '#1b1a20', inner: '#3f6f9e', line: 2.2, shade: 0.12, light: 0.03, seed: 79 });
  const barra = el('div', 'barra-guardiola');
  const pista = el('div', 'pista');
  const ple = el('i');
  ple.style.width = `${(q.n / CORB.MAX) * 100}%`;
  pista.append(ple, el('b', null, num(q.n)));
  const max = el('div', 'max');
  max.append(iconEl('saf4', 56), el('b', null, num(CORB.MAX)));
  barra.append(pista, max);
  const b = botoEuros(c, CORB.GUARDIOLA, { on: 'La guardiola', icona: 'guardiola', damunt: body, llest: (got) => {
    if (body.isConnected) close();
    fet(c, got);
  } });
  b.disabled = !plena;
  f.append(el('h2', null, 'La guardiola'), el('i', 'ratlla'), el('p', null, 'Cada partida s’empassa uns quants safirs. Quan és plena, la pots obrir i són teus.'), barra, b);
  f.append(el('p', 'nota', plena ? T('És ×{n}: pels mateixos diners, la botiga te’n dona {m}.', { n: CORB.vegades(CORB.GUARDIOLA, { safirs: CORB.MAX }), m: num(CORB.aLaBotiga(CORB.GUARDIOLA)) }) : 'No caduca: el que hi ha, s’hi queda.'));
  f.append(creu(() => close()));
  node.append(imatgeEl('ret_guardiola', 'qui-guarda'), f);
  show(body, 'finestres').back = () => close();
}
