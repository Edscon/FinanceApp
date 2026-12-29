// masmorra-panell.js — la masmorra dels safirs, a l'inici: la targeta amb el seu quadre, les entrades que queden avui, el que costa entrar-hi i la
// fitxa que explica què s'hi fa. Les regles són a masmorra.js, i el que passa a dins, a eixam-sala.js.
import { el, button, frame, iconEl, show, close, shake, hash } from './ui.js';
import { finestra, quadret } from './mapes-panell.js';
import { SALA } from './eixam-dades.js';
import * as MAS from './masmorra.js';
import { T, num } from './i18n.js';
import * as A from './audio.js';

export function masmorres(c) {
  const { node, list } = finestra('Masmorres', null, 'tria', () => c.obre(null));
  list.classList.add('de-mapes');
  list.append(targeta(c));
  c.mid.append(node);
  return list;
}

function targeta(c) {
  const { save, day } = c.o;
  const card = el('div', 'carta-mapa masmorra');
  card.dataset.id = 'safirs';
  const art = el('img', 'art');
  art.src = 'assets/art/mapa_masmorra.webp';
  art.alt = '';
  frame(card, { fill: null, inner: '#6d665f', line: 2, k: 2, seed: 7 + hash('masmorra') });
  // El penó, a l'esquerra: el que s'hi va a buscar
  const peno = el('div', 'peno');
  frame(peno, { fill: '#1d2733', inner: '#4f7fa6', line: 1.6, k: 2, seed: 61 });
  peno.append(iconEl('safir', 27), el('span', null, 'Safirs'));
  const tx = el('div', 'tx');
  const nom = el('div', 'nom');
  nom.append(el('i'), el('span', null, 'La sala dels fanals'));
  tx.append(nom, el('p', null, 'Tres minuts a les fosques per omplir-te les butxaques.'));
  const tinc = el('div', 'xip-m');
  frame(tinc, { fill: '#121116', inner: '#6d665f', line: 1.2, k: 2, seed: 63 });
  tinc.append(iconEl('espelma', 20), el('b', null, num(save.espelmes)));
  tinc.setAttribute('aria-label', T('Espelmes blaves: {n}', { n: save.espelmes }));
  const eines = el('div', 'eines ajagut');
  eines.append(tinc, quadret('info', '?', 'Què s’hi fa', () => informacio(c)));

  const row = el('div', 'peu');
  const esq = el('div', 'marca-m');
  if (save.sala.rec) esq.append(el('small', null, 'El màxim que n’has tret'), un(save.sala.rec));
  const q = MAS.queden(save, day);
  const val = MAS.preu(save, day);
  const dre = el('div', 'entrar');
  dre.append(el('span', 'queden', q ? T('Entrades d’avui: {n}/{m}', { n: q, m: MAS.AL_DIA }) : 'Avui, una de més'));
  const go = button('Entra', () => {
    if (!MAS.potEntrar(save, day)) {
      A.play('deny');
      shake(go);
      return falten(c);
    }
    c.o.onMasmorra();
  }, 'entra-mapa', { fill: '#24232a', inner: '#8d857b', line: 1.5, shade: 0.18, light: 0.05 });
  go.dataset.va = 'entra-masmorra';
  const preu = el('small', 'blau');
  preu.append(iconEl('espelma', 16), num(val));
  go.append(preu);
  if (!MAS.potEntrar(save, day)) go.classList.add('falta');
  dre.append(go);
  row.append(esq, dre);
  card.prepend(art);
  card.append(peno, tx, eines, row);
  return card;
}
const un = (n) => {
  const x = el('b', 'de-safirs');
  x.append(iconEl('safir', 17), num(n));
  return x;
};

// Sense espelmes: d'on surten, i la botiga
function falten(c) {
  const { node, list } = finestra('No tens prou espelmes', null, 'info-mapa', () => close());
  const f = el('div', 'gran-m');
  f.append(iconEl('espelma', 74));
  list.append(f, el('p', null, 'Cada entrada gasta una espelma blava. Les de més, passades les dues del dia, en gasten dues.'), fonts(), button('Botiga', () => {
    close();
    c.obre('botiga', 'monedes', 'espelmes');
  }, 'petit va-botiga'));
  obre(node);
}
function fonts() {
  const u = el('ul', 'fonts');
  for (const t of ['Una, cada dia que completis totes les missions.', 'Als cofres d’alguns mapes, i cada cinc nivells de l’Abisme.', 'De vegades, a dins del Cofre reial i de l’Arca del ferrer.', 'A la botiga.']) u.append(el('li', null, t));
  return u;
}
function informacio() {
  const { node, list } = finestra('La sala dels fanals', null, 'info-mapa', () => close());
  const fila = (icona, text) => {
    const r = el('div', 'fila-m');
    const q = el('span', 'quadret');
    frame(q, { fill: '#121116', inner: '#4f7fa6', line: 1.2, k: 2, seed: hash(icona) });
    q.append(iconEl(icona, 34));
    r.append(q, el('p', null, text));
    list.append(r);
  };
  fila('safir', 'Hi ha safirs escampats per terra. Els enemics només deixen experiència.');
  fila('masmorra', T('Queda’t {n} segons al costat d’un fanal i se n’obrirà un bon grapat. Cada fanal en dona més que l’anterior.', { n: SALA.fanal.temps }));
  fila('rellotge', T('Tens {n} minuts. Quan s’acaben, o si caus, t’endús tot el que has recollit: {max} safirs com a màxim.', { n: SALA.dura / 60, max: SALA.max }));
  list.append(el('h3', null, 'D’on surten les espelmes'), fonts());
  obre(node);
}
function obre(node) {
  const body = el('div', 'cos');
  body.append(node);
  show(body, 'finestres').back = () => close();
}
