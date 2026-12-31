// cofres-panell.js — els cofres i les gerres a la pantalla: una targeta per a cada un, tot el que en pot sortir, les probabilitats de cada nivell
// i com s'obren. Les regles són a cofres.js (i les dels fragments, a fragments.js).
import { el, button, frame, iconEl, spriteEl, show, close, hash, hubRefresh, shake } from './ui.js';
import * as COFRES from './cofres.js';
import { GRAUS, LLOCS, LLOC_IDS, MODELS, PECES, PECA_IDS, colorDe, iconaDe, nivellTret, pesos, valor } from './equip.js';
import { BENEDICCIO, GERRES, beneeix, calen, fragsDe, oportunitats } from './fragments.js';
import { ESPECIALS, RARS, deRaresa, rarDe } from './herois.js';
import { HEROES } from './data.js';
import { finestra, creu, embolcall, fitxaDamunt } from './mapes-panell.js';
import { casella, tretEl, valorEl } from './equip-panell.js';
import { ambXifres, figuraEl, fitxa, fragmentEl, fragments, heroiNou } from './herois-panell.js';
import { tretDiu } from './eixam-dades.js';
import { caixaPremi, tincEl } from './monedes-panell.js';
import { botoAnunci } from './venda-panell.js';
import { posaFons } from './imatges.js';
import { finsDia } from './temporada-panell.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const D = COFRES.COFRES;
const VORA = { fusta: '#8a6a4a', ferro: '#8d7a58', or: '#8f8a86', ferrer: '#8f8a86', fang: '#7a5a48', negra: '#6d6473', reial: '#b98a34', lligada: '#b5517f', enfonsada: '#3a9298' };
export const bagulEl = (id, size) => spriteEl(D[id].art, size);
const percent = (x) => T('{n} %', { n: num(x, x % 1 ? 1 : 0) });

// Un text amb trossos marcats: {n}, un número gros; {g}, el nom d'un grau amb el seu color
function ambMarques(cls, text, { n = null, g = null } = {}) {
  const e = el('p', cls);
  for (const t of tr(text).split(/(\{[ng]\})/)) {
    if (t === '{n}') e.append(el('b', 'gros', num(n)));
    else if (t === '{g}') {
      const b = el('b', null, GRAUS[g].name);
      b.style.color = colorDe(g);
      e.append(b);
    } else e.append(t);
  }
  return e;
}

// ---------- Les targetes ----------

// Dos apartats de la botiga (vegeu botiga-panell.js): a dalt el nom i un interrogant i, a sota, les targetes
const capDe = (titol, sub, gerres) => {
  const cap = el('div', 'cap de-cofres');
  const ajut = el('button', 'quadret info');
  ajut.type = 'button';
  ajut.setAttribute('aria-label', tr('Com va'));
  frame(ajut, { fill: '#1c1b21', inner: '#6d665f', line: 1.2, k: 2, seed: 41 });
  ajut.append(el('b', null, '?'));
  ajut.addEventListener('click', () => {
    A.play('tap');
    explica(gerres);
  });
  const nom = el('div', 'nom-ajut'); // al costat del nom, i no al cantó: allà tapava el quadre del darrere
  nom.append(el('h2', 'titol', titol), ajut);
  cap.append(nom, el('p', 'sub', sub));
  return cap;
};
export function cofres(c) {
  const { save } = c.o;
  const list = el('div', 'rotlle baguls');
  for (const id of COFRES.BONS) list.append(bo(c, id));
  const fila = el('div', 'basics');
  for (const id of COFRES.BASICS) fila.append(basic(c, id));
  list.append(fila);
  list.prepend(capDe('Cofres', save.gifts ? T('Relíquies a punt per a la sortida: {n}', { n: save.gifts }) : 'A dins hi ha peces d’equip i granats.', false));
  c.mid.append(list);
  return list;
}
export function gerres(c) {
  const list = el('div', 'rotlle baguls de-gerres');
  const fila = el('div', 'gerres');
  for (const id of COFRES.GERRA_IDS) fila.append(gerra(c, id));
  list.append(capDe('Gerres', 'Només hi ha fragments d’heroi.', true), fila);
  especials(c, list);
  c.mid.append(list);
  return list;
}
// Les especials, a dalt de tot: els dos herois que només surten d'aquestes, l'un rere l'altre, i al costat la petita i la gran. Quan no hi són, el dia que tornen
function especials(c, list) {
  const [a, b] = ESPECIALS.map((id) => tr(HEROES[id].name));
  const { hi, fins, torna } = COFRES.especials(c.o.day);
  if (!hi) {
    const n = torna - c.o.day;
    list.prepend(el('p', 'tornen', n === 1 ? 'Les gerres especials tornen demà.' : T('Les gerres especials tornen d’aquí a {n} dies.', { n })));
    return;
  }
  const cap = capDe('Gerres especials', T('{a} i {b} només surten d’aquestes gerres.', { a, b: b[0].toLowerCase() + b.slice(1) }), true);
  const caixa = el('div', 'especials');
  const qui = el('div', 'qui');
  ESPECIALS.forEach((id, i) => {
    const l = el('div', `lloc l${i}`);
    posaFons(l, `lloc_${id}`);
    const f = el('button', `figura f${i}`);
    f.type = 'button';
    f.setAttribute('aria-label', put(`${tr(HEROES[id].name)}, ${tr(RARS[rarDe(id)].name)}`));
    f.append(figuraEl(id, 168, 176));
    f.addEventListener('click', () => {
      A.play('tap');
      fitxa(c, id);
    });
    qui.append(l, f);
  });
  const placa = el('div', 'placa-doble');
  frame(placa, { fill: '#17131a', inner: RARS[RARS.length - 1].color, line: 1.2, k: 2, seed: 61 });
  placa.append(...ESPECIALS.map((id) => fragmentEl(id, 31)), el('b', null, T('×{n} de sort', { n: BENEDICCIO.cops })));
  const fila = el('div', 'parella');
  for (const id of COFRES.ESPECIAL_IDS) fila.append(gerra(c, id, 84));
  const dre = el('div', 'dre');
  dre.append(fila, placa);
  caixa.append(qui, el('i', 'penjoll', 'Temps limitat'), dre);
  list.prepend(cap, caixa, el('p', 'fins', finsDia(fins)));
}

function targeta(id, cls) {
  const card = el('div', `carta bagul ${cls}`);
  card.dataset.id = id;
  frame(card, { fill: '#1b1a20', inner: VORA[id], seed: hash(id) });
  return card;
}
// El dibuix, que es toca per veure què en pot sortir
function dibuix(c, id, size) {
  const b = el('button', 'figura');
  b.type = 'button';
  b.setAttribute('aria-label', put(`${tr(D[id].name)}: ${tr('què en pot sortir')}`));
  b.append(bagulEl(id, size));
  b.addEventListener('click', () => {
    A.play('tap');
    contingut(c, id);
  });
  return b;
}
// El que costa: la seva clau (les que se'n tenen i les que calen) o, si no n'hi ha prou, safirs
function preuEl(save, id, n) {
  const p = COFRES.preu(save, id, n);
  const x = el('span', `val de-${p.amb}${p.pot ? '' : ' falta'}`);
  x.append(iconEl(p.amb === 'clau' ? COFRES.iconaClau(id) : 'safir', p.amb === 'clau' ? 19 : 15), el('b', null, put(p.amb === 'safir' ? num(p.val) : `${num(p.te)}/${num(p.val)}`)));
  return x;
}
function botoObre(c, id, n, text = T('Obre ×{n}', { n })) {
  const { save } = c.o;
  const p = COFRES.preu(save, id, n);
  const b = button(text, () => {
    if (!obre(c, id, n)) shake(b);
  }, `petit obre${p.pot ? '' : ' car'}`);
  b.dataset.n = n;
  b.append(preuEl(save, id, n));
  b.setAttribute('aria-label', put(`${tr('Obre')} ${n}, ${tr(D[id].name)}: ${num(p.val)} ${tr(p.amb === 'clau' ? D[id].clau : 'safirs')}`));
  return b;
}
function botoPercent(c, id) {
  const b = el('button', 'quadret percent');
  b.type = 'button';
  b.setAttribute('aria-label', tr('Probabilitats'));
  frame(b, { fill: '#17161b', inner: '#5d5963', line: 1.1, k: 2, seed: 43 });
  b.append(el('b', null, '%'));
  b.addEventListener('click', () => {
    A.play('tap');
    probabilitats(c, id);
  });
  return b;
}

// Un dels dos de bons: les garanties, obrir-ne un o deu, el nivell i les probabilitats
function bo(c, id) {
  const { save } = c.o;
  const card = targeta(id, 'bo');
  const tx = el('div', 'tx');
  const nom = el('div', 'nom');
  nom.append(el('i', 'rombet'), el('span', null, D[id].name));
  tx.append(nom);
  if (D[id].lloc) {
    const l = save.obres.tria;
    const nomLloc = l ? LLOCS[l].name : 'A l’atzar';
    const b = el('button', 'lloc');
    b.type = 'button';
    frame(b, { fill: '#26242b', inner: false, line: 1, brush: 4, k: 2, seed: 47 });
    b.append(iconEl(l ? iconaDe(MODELS[l][0]) : 'tr_dau', 21), el('span', null, nomLloc), el('small', null, l ? 'Canvia' : 'Tria'));
    b.setAttribute('aria-label', put(`${tr(nomLloc)}. ${tr('Canvia de lloc')}`));
    b.addEventListener('click', () => {
      A.play('tap');
      triaLloc(c);
    });
    tx.append(b);
  }
  for (const f of COFRES.falten(save, id)) tx.append(ambMarques('falten', f.n === 1 ? 'El pròxim en porta una d’{g}' : 'Una d’{g} en {n} obertures', { n: f.n, g: f.r }));
  const bot = el('div', 'botons');
  bot.append(botoObre(c, id, 1), botoObre(c, id, COFRES.DEU));
  const a = COFRES.avenc(save);
  const triat = COFRES.nivellTriat(save);
  const nv = el('div', 'nv-cofre');
  const barra = el('span', 'barra-nv');
  const ple = el('i');
  ple.style.transform = `scaleX(${a.de ? a.n / a.de : 1})`;
  barra.append(ple, el('b', null, put(a.de ? `${a.n}/${a.de}` : tr('Màxim'))));
  nv.append(el('b', triat < a.nivell ? 'menys' : '', T('Nv. {n}', { n: triat })), barra, botoPercent(c, id));
  card.append(dibuix(c, id, id === 'or' ? 118 : 128), tx, bot, nv);
  return card;
}

// Un dels dos bàsics: un cop al dia, mirant un anunci i, si no, amb clau
function basic(c, id) {
  const { save } = c.o;
  const card = targeta(id, `basic${D[id].tria ? ' ample' : ''}`);
  card.append(dibuix(c, id, 92), el('div', 'nom', D[id].name));
  if (D[id].tria) card.append(el('p', 'desc', T('{n} peces, i te n’endús una.', { n: D[id].tria })));
  const bot = el('div', 'botons');
  if (D[id].tria && save.tria) bot.append(button('Tria la peça', () => triaPeca(c), 'petit tria'));
  else {
    const hi = COFRES.franc(save, id, c.o.day);
    const f = botoAnunci('cofre', hi, () => obre(c, id, 1, c.o.day));
    const p = COFRES.preu(save, id);
    const b = button('', () => {
      if (!obre(c, id)) shake(b);
    }, `petit obre${p.pot ? '' : ' car'}`);
    b.querySelector('span').remove();
    b.append(preuEl(save, id, 1));
    b.setAttribute('aria-label', put(`${tr('Obre')}, ${tr(D[id].name)}: ${num(p.val)} ${tr(D[id].clau)}`));
    bot.append(f, b);
  }
  card.append(bot);
  return card;
}

// Una gerra: només el dibuix i el preu. El que porta i les probabilitats, a la fitxa que s'obre en tocar-la
function gerra(c, id, mida = 94) {
  const card = targeta(id, 'gerra');
  card.append(dibuix(c, id, mida));
  if (GERRES[id].beneida) card.append(segellBenedit(c));
  const b = botoObre(c, id, 1, '');
  b.querySelector('span').remove();
  card.append(b);
  return card;
}
// El segell blau de la gerra reial: hi ha els llegendaris que s'han triat perquè surtin més sovint
function segellBenedit(c) {
  const { beneits } = c.o.save;
  const b = el('button', `segell-benedit${beneits.length ? ' ple' : ''}`);
  b.type = 'button';
  b.setAttribute('aria-label', put(`${tr('Benedicció')}: ${beneits.length}/${BENEDICCIO.max}`));
  b.append(iconEl('benediccio', 38), el('b', null, `${beneits.length}/${BENEDICCIO.max}`));
  b.addEventListener('click', () => {
    A.play('tap');
    benediccio(c);
  });
  return b;
}
function benediccio(c) {
  const { save } = c.o;
  const fi = () => {
    close();
    hubRefresh();
  };
  const { body, list } = finestraDe('reial', 'Benedicció', T('Tria fins a {n} herois llegendaris. A la gerra reial surten el doble de sovint que els altres.', { n: BENEDICCIO.max }), 'de-benediccio', fi);
  const compte = el('p', 'compte-benedit');
  const g = el('div', 'quadrets');
  const pinta = () => {
    compte.textContent = `${save.beneits.length}/${BENEDICCIO.max}`;
    for (const b of g.children) {
      const si = save.beneits.includes(b.dataset.id);
      b.classList.toggle('triat', si);
      b.setAttribute('aria-pressed', String(si));
    }
  };
  for (const k of deRaresa(RARS.length - 1)) {
    const b = el('button', 'vidre');
    b.type = 'button';
    b.dataset.id = k;
    const marca = el('i', 'marca');
    marca.append(iconEl('check', 17));
    b.append(fragmentEl(k, 66), el('span', null, HEROES[k].name), marca);
    b.addEventListener('click', () => {
      if (!beneeix(save, k)) return shake(compte);
      A.play('pick');
      c.o.onChange('benediccio', k);
      pinta();
    });
    g.append(b);
  }
  pinta();
  list.append(compte, g);
  show(body, 'finestres').back = fi;
}

// ---------- El que en pot sortir ----------

const espai = (nom, de = null) => {
  const h = el('h3', null, nom);
  if (de != null) h.append(el('b', null, percent(de)));
  return h;
};
// Una finestra amb el cofre a dalt, mig fora
function finestraDe(id, nom, sub, cls, fi = () => close()) {
  const { node, list } = finestra(nom, sub, `llista-objectes de-bagul ${cls}`, fi);
  node.querySelector('.etiqueta').prepend(bagulEl(id, 96));
  const body = embolcall(node);
  return { body, list };
}
// La taula de probabilitats d'un cofre, amb el rombe de cada color
function taula(L) {
  const t = el('div', 'taula-pes');
  for (const [nom, color, x] of L) {
    const f = el('div', 'fila-pes');
    f.style.setProperty('--c', color);
    f.append(el('i', 'rombet'), el('span', null, nom), el('b', null, percent(x)));
    t.append(f);
  }
  return t;
}
const grausDe = (id, nivell) => {
  const w = pesos(id, nivell);
  return w.map((x, r) => [GRAUS[r].name, colorDe(r), x]).filter((f) => f[2]);
};

export { contingut as queHiHa };
function contingut(c, id) {
  const { save } = c.o;
  const d = D[id];
  if (d.gerra) return contingutGerra(c, id);
  const { body, list } = finestraDe(id, d.name, 'Tot el que en pot sortir. Toca una peça per veure què fa.', '');
  if (d.nivells) list.append(espai(T('Nivell {n}', { n: COFRES.nivellTriat(save) })));
  list.append(taula(grausDe(id, COFRES.nivellTriat(save))));
  const g = el('div', 'quadrets');
  const demanat = d.lloc && save.obres.tria;
  for (const m of demanat ? MODELS[demanat] : PECA_IDS) {
    const b = el('button', 'quadret');
    b.type = 'button';
    b.dataset.id = m;
    frame(b, { fill: '#121116', inner: '#5d5963', line: 1.2, k: 2, seed: hash(m) });
    b.append(iconEl(iconaDe(m), 36));
    b.setAttribute('aria-label', tr(PECES[m].name));
    b.addEventListener('click', () => {
      A.play('tap');
      fitxaPeca(body, m);
    });
    g.append(b);
  }
  list.append(espai(demanat ? LLOCS[demanat].name : 'Una peça d’equip'), g, espai('I també'));
  const mes = el('div', 'mes-coses');
  const granats = el('span');
  granats.append(iconEl('granat', 22), el('b', null, `${d.granats[0]}–${d.granats[1]}`));
  mes.append(granats);
  if (d.gift) {
    const r = el('span');
    r.append(iconEl('bossa', 22), el('span', null, 'Relíquia de sortida'), el('b', null, percent(d.gift * 100)));
    mes.append(r);
  }
  if (d.espelma) {
    const r = el('span');
    r.append(iconEl('espelma', 22), el('span', null, 'Espelma blava'), el('b', null, percent(d.espelma * 100)));
    mes.append(r);
  }
  list.append(mes);
  show(body, 'finestres').back = () => close();
}
function fitxaPeca(body, m) {
  const { lloc } = PECES[m];
  const cos = el('div');
  cos.append(el('p', 'on', put(`${tr(LLOCS[lloc].stat)} ${valorEl(lloc, LLOCS[lloc].v[0])}`)), tretEl(m, 1));
  fitxaDamunt(body, { petit: LLOCS[lloc].name, nom: PECES[m].name, figura: iconEl(iconaDe(m), 46), cos });
}

function contingutGerra(c, id) {
  const g = GERRES[id];
  const { body, list } = finestraDe(id, D[id].name, 'Porta sempre aquests fragments. A sota de cada heroi, la probabilitat que en surtin.', 'de-herois');
  const P = oportunitats(c.o.save, id);
  // El millor, primer
  for (let r = RARS.length - 1; r >= 0; r--) {
    if (!g.n[r]) continue;
    const R = RARS[r];
    const h = espai(R.name);
    h.append(el('b', null, `×${num(g.n[r])}`));
    h.style.color = R.color;
    const q = el('div', 'quadrets');
    for (const k of deRaresa(r, g.especial).sort((x, y) => ESPECIALS.includes(y) - ESPECIALS.includes(x))) {
      const b = el('button', `vidre${ESPECIALS.includes(k) ? ' seu' : ''}`);
      b.type = 'button';
      b.dataset.id = k;
      const p = percent(P[r][k] * 100);
      b.setAttribute('aria-label', put(`${tr(HEROES[k].name)}: ${p}`));
      b.append(fragmentEl(k, 43), el('small', null, p));
      b.addEventListener('click', () => {
        A.play('tap');
        fitxaHeroi(c, body, k);
      });
      q.append(b);
    }
    list.append(h, q);
  }
  show(body, 'finestres').back = () => close();
}
function fitxaHeroi(c, body, k) {
  const { save } = c.o;
  const r = rarDe(k);
  const cos = el('div');
  const n = calen(save, k);
  cos.append(el('p', 'on', n ? put(`${tr('Fragments')}: ${num(fragsDe(save, k))}/${num(n)}`) : 'Ja és al màxim.'), ambXifres(tretDiu(k, 0, num), 'desc'));
  fitxaDamunt(body, { r, petit: RARS[r].name, nom: HEROES[k].name, figura: fragmentEl(k, 58), cos, sola: true });
}

// ---------- Les probabilitats i el nivell ----------

// Les fletxes canvien el nivell que es mira; si ja es té, és el que s'obrirà
function probabilitats(c, id) {
  const { save } = c.o;
  const body = el('div', 'cos de-percent');
  const top = COFRES.nivell(save);
  const MAX = COFRES.PASSOS.length + 1;
  let k = COFRES.nivellTriat(save);
  const marc = el('div', 'marc-percent');
  frame(marc, { fill: '#17161b', inner: '#5d5963', line: 2.2, shade: 0.12, light: 0.03, seed: 59 });
  const fi = () => {
    close();
    hubRefresh();
  };
  const fletxa = (d) => {
    const b = el('button', `fletxa ${d < 0 ? 'esq' : 'dre'}`);
    b.type = 'button';
    b.setAttribute('aria-label', tr(d < 0 ? 'El nivell d’abans' : 'El nivell de després'));
    b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="r" d="M4 20 25 4 25 36Z"/><path d="M29 7 36 7 36 33 29 33Z"/></svg>';
    b.addEventListener('click', () => {
      if (k + d < 1 || k + d > MAX) return shake(b);
      A.play('tab');
      k += d;
      COFRES.triaNivell(save, Math.min(k, top));
      c.o.onChange('nivell-cofre', k);
      pinta();
    });
    return b;
  };
  const cap = el('div', 'tria-nivell');
  const on = el('b', 'on');
  const [esq, dre] = [fletxa(-1), fletxa(1)];
  cap.append(esq, on, dre);
  const mig = el('div', 'mig-percent');
  const pinta = () => {
    on.textContent = put(T('Nivell {n}', { n: k }));
    on.classList.toggle('tancat', k > top);
    esq.disabled = k <= 1;
    dre.disabled = k >= MAX;
    mig.textContent = '';
    mig.append(taula(grausDe(id, k)));
    if (k > top) {
      const falta = COFRES.PASSOS.slice(0, k - 1).reduce((a, b) => a + b, 0) - save.obres.n;
      const p = el('p', 'diu-nivell tancat');
      p.append(iconEl('lock', 17), el('span', null, T('Falten {n} obertures per tenir-lo.', { n: falta })));
      mig.append(p);
    } else mig.append(el('p', 'diu-nivell', k === top ? 'És el més alt que tens. Els dos cofres s’obren a aquest nivell.' : 'A partir d’ara, els dos cofres s’obren a aquest nivell.'));
  };
  pinta();
  marc.append(el('h3', null, 'Nivell dels cofres'), cap, mig, creu(fi));
  body.append(el('b', 'signe', '%'), el('p', 'sub', 'Probabilitat de cada grau'), marc);
  show(body, 'fosc').back = fi;
}

// L'arca del ferrer: si no es toca res, la peça surt a l'atzar; qui en vulgui una de concreta, en tria el lloc
function triaLloc(c) {
  const { save } = c.o;
  const { body, list } = finestraDe('ferrer', 'Per a quin lloc?', 'Si en tries un, totes les peces de l’arca seran d’aquell lloc.', 'de-llocs');
  const g = el('div', 'llocs');
  for (const l of [null, ...LLOC_IDS]) {
    const triat = save.obres.tria === l;
    const b = el('button', `lloc-gran${triat ? ' triat' : ''}${l ? '' : ' atzar'}`);
    b.type = 'button';
    b.dataset.id = l || 'atzar';
    frame(b, { fill: '#1d1c22', inner: triat ? '#7fd4ea' : '#4a4750', line: 1.4, k: 2, seed: hash(b.dataset.id) });
    if (l) b.append(iconEl(iconaDe(MODELS[l][0]), 50), el('span', null, LLOCS[l].name), el('small', null, LLOCS[l].stat));
    else b.append(iconEl('tr_dau', 44), el('span', null, 'A l’atzar'), el('small', null, 'Una peça de qualsevol lloc'));
    b.addEventListener('click', () => {
      A.play('pick');
      COFRES.triaLloc(save, l);
      c.o.onChange('lloc-cofre', l);
      close();
      hubRefresh('ferrer');
    });
    g.append(b);
  }
  list.append(g);
  show(body, 'finestres').back = () => close();
}

function explica(gerres) {
  const { body, list } = finestraDe(gerres ? 'fang' : 'or', gerres ? 'Com van les gerres' : 'Com van els cofres', null, 'de-ajuda');
  const L = gerres
    ? ['Les gerres només porten fragments d’heroi. Amb prou fragments, un heroi s’obre o puja de nivell.', 'Cada gerra porta sempre els mateixos fragments de cada raresa. A quins herois toquen, ho diu l’atzar.', 'L’heroi per obrir que ja té més fragments surt més sovint que els altres de la seva raresa.', 'A la gerra reial, amb la Benedicció, tries quins llegendaris surten més.', 'Els herois de les gerres especials surten el doble de sovint que els altres llegendaris.', 'Es paguen amb safirs. En donen els mapes, les missions i els passis.', 'Toca una gerra per veure tots els herois que en poden sortir.']
    : ['Els dos de dalt pugen de nivell a còpia d’obrir-ne, i cada nivell dona peces més rares.', 'El comptador diu, com a molt, quantes obertures falten per a una peça bona segura.', 'Cada cofre té la seva clau. Surten dels mapes, les missions i els passis.', 'Sense clau, els dos de dalt es paguen amb safirs. Els dos de baix, només amb la seva clau o, un cop al dia, mirant un anunci.', 'Toca un cofre per veure tot el que en pot sortir.'];
  const u = el('ul', 'punts-ajuda');
  for (const t of L) u.append(el('li', null, t));
  list.append(u);
  show(body, 'finestres').back = () => close();
}

// ---------- Obrir-ne ----------

let seguit = false; // «Obre seguit», mentre el joc és obert

// Obre n cofres a la vista. dia: el d'avui, si és el de franc. Retorna fals si no es pot
export function obre(c, id, n = 1, dia = null) {
  const { save } = c.o;
  const amb = dia == null ? COFRES.preu(save, id, n).amb : null;
  const got = COFRES.obre(save, id, n, { dia });
  if (!got) return false;
  c.o.onChange('cofre', id);
  mostra(c, got, amb);
  return true;
}
// Una llum que cau de dalt i el cofre tot blanc, que tremola i es fon; i el que n'ha sortit
function mostra(c, got, amb) {
  const { id } = got;
  const nous = got.frags.filter((x) => x.nou).sort((a, b) => rarDe(a.id) - rarDe(b.id)); // el més rar, l'últim
  const body = el('div', 'cos obrint');
  const surt = el('div', 'surt-bagul');
  const peu = el('div', 'peu-bagul');
  body.append(el('h2', 'titol', 'Objectes aconseguits'), el('i', 'ratlla'), surt, peu);
  const fi = () => {
    if (!body.isConnected) return;
    close();
    hubRefresh();
  };
  const vel = () => {
    show(body, 'aconseguit').back = fi;
  };
  const escena = el('div', 'bagul-blanc');
  escena.append(el('i', 'llum'), bagulEl(id, 230));
  const presenta = () => (nous.length ? heroiNou(c, nous.shift(), presenta) : (vel(), reparteix()));
  const reparteix = () => {
    escena.remove();
    body.classList.add('obert');
    omple(surt, got);
    if (got.tria) {
      triaPeca(c);
      return;
    }
    A.play(got.puja || got.equip.some((x) => x.peca.r > 2) || got.frags.some((x) => x.nou || rarDe(x.id) > 1) ? 'fusio' : 'buy');
    peus(c, peu, got, amb, fi, body);
  };
  const fes = () => {
    if (!body.isConnected) return;
    if (nous.length) presenta();
    else reparteix();
  };
  body.append(escena);
  vel();
  A.play('pick');
  if (ACC.calm) return fes();
  setTimeout(fes, 760);
}
function omple(surt, got) {
  if (got.puja) surt.append(el('p', 'puja-cofre', T('Els cofres bons ja són de nivell {n}!', { n: got.puja })));
  if (got.frags.length) surt.append(fragments(got.frags, got.frags.length > 7 ? 56 : got.frags.length > 4 ? 66 : 76));
  // De les gerres grans en surten d'una colla d'herois: més petits i de quatre en quatre, i es veuen tots alhora
  surt.classList.toggle('molts', got.frags.length > 7);
  const coses = el('div', `coses${got.equip.length > 1 ? ' moltes' : ''}`);
  let i = 0;
  const posa = (node, text = null, cls = '') => {
    const x = el('div', `cosa ${cls}`);
    x.style.setProperty('--i', i++);
    x.append(node);
    if (text) x.append(el('span', null, text));
    coses.append(x);
    return x;
  };
  for (const e of got.equip) {
    const una = got.equip.length === 1;
    const q = casella(e.peca, { size: una ? 78 : 56 });
    q.dataset.que = `peca:${e.peca.m}:${e.peca.r}`;
    const x = posa(q, una ? PECES[e.peca.m].name : null, `de-peca${e.granats ? ' plena' : ''}`);
    x.style.setProperty('--c', colorDe(e.peca.r));
    if (una) x.append(el('small', null, e.granats ? T('No hi cabia: +{n} granats', { n: e.granats }) : GRAUS[e.peca.r].name));
  }
  const vesses = got.equip.length > 1 ? got.equip.reduce((n, e) => n + (e.granats || 0), 0) : 0;
  const petita = got.equip.length > 1 ? 56 : 74;
  if (got.granats + vesses) posa(caixaPremi(iconEl('granat', petita * 0.62), got.granats + vesses, petita, 'granats'), null, 'de-granats').setAttribute('aria-label', put(`${num(got.granats + vesses)} ${tr('granats')}`));
  if (got.gifts) posa(caixaPremi(iconEl('bossa', petita * 0.62), got.gifts, petita), got.equip.length > 1 ? null : 'Relíquia de sortida', 'de-relic');
  if (got.espelmes) posa(caixaPremi(iconEl('espelma', petita * 0.66), got.espelmes, petita, 'espelmes'), got.equip.length > 1 ? null : 'Espelma blava', 'de-espelma');
  if (coses.children.length) surt.append(coses);
}
// A sota: «Obre seguit», obrir-ne més i la creu
function peus(c, peu, got, amb, fi, body) {
  const { save } = c.o;
  const { id, n } = got;
  peu.textContent = '';
  const hi = D[id];
  const altre = () => {
    if (!body.isConnected) return;
    const p = COFRES.preu(save, id, n);
    if (!p.pot) {
      seguit = false;
      return peus(c, peu, got, amb, fi, body);
    }
    obre(c, id, n);
  };
  if (!hi.tria) {
    const caixa = el('button', `obre-seguit${seguit ? ' si' : ''}`);
    caixa.type = 'button';
    caixa.setAttribute('role', 'switch');
    caixa.setAttribute('aria-checked', String(seguit));
    frame(caixa, { fill: '#1d1c22', inner: '#5d5963', line: 1.4, k: 2, seed: 61 });
    const q = el('i', 'casa');
    caixa.append(el('i', 'rombet'), el('span', null, 'Obre seguit'), q);
    if (seguit) q.append(iconEl('check', 17));
    caixa.addEventListener('click', () => {
      A.play('tap');
      seguit = !seguit;
      peus(c, peu, got, amb, fi, body);
    });
    peu.append(caixa);
    const bot = el('div', 'botons');
    const quants = hi.nivells ? [1, COFRES.DEU] : [1];
    for (const k of quants) bot.append(botoObre(c, id, k));
    // Si algun es paga amb safirs, els que es tenen: aquí la capçalera no es veu
    if (quants.some((k) => COFRES.preu(save, id, k).amb === 'safir')) peu.append(tincEl(save, 'safirs'));
    peu.append(bot);
    // Continua sol mentre es pagui de la mateixa manera: si s'acaben les claus, s'atura i no gasta safirs sense dir-ho
    const p = COFRES.preu(save, id, n);
    clearTimeout(body.torna);
    if (seguit && p.pot && (amb == null || p.amb === amb) && !got.puja) body.torna = setTimeout(() => seguit && altre(), 1300);
    else if (seguit) {
      seguit = false;
      caixa.classList.remove('si');
      caixa.setAttribute('aria-checked', 'false');
      q.textContent = '';
    }
  }
  peu.append(creu(fi));
}

// La calaixera: cinc peces a la vista, i se n'endú una. Si es tanca, la tria espera a la seva targeta
function triaPeca(c) {
  const { save } = c.o;
  const L = save.tria;
  const body = el('div', 'cos tria-cinc');
  const fi = () => {
    close();
    hubRefresh();
  };
  let k = -1;
  const fila = el('div', 'cinc');
  const fitxa = el('div', 'fitxa-tria');
  frame(fitxa, { fill: '#1c1b21', inner: '#5d5963', line: 1.8, shade: 0.12, light: 0.03, seed: 67 });
  const dins = el('div', 'dins-tria');
  fitxa.append(dins);
  const b = button('Endu-te-la', () => {
    if (k < 0) return shake(fila);
    const x = COFRES.tria(save, k);
    if (!x) return fi();
    c.o.onChange('tria-peca', x.peca.m);
    A.play(x.peca.r > 2 ? 'fusio' : 'buy');
    fi();
  }, 'fort');
  const mira1 = (i) => {
    k = i;
    [...fila.children].forEach((x, j) => x.classList.toggle('triada', j === i));
    const p = L[i];
    const { lloc } = PECES[p.m];
    dins.textContent = '';
    fitxa.style.setProperty('--c', colorDe(p.r));
    const t = el('div', 'nom');
    t.append(el('small', null, GRAUS[p.r].name), el('span', null, PECES[p.m].name));
    dins.append(t, el('p', 'on', put(`${tr(LLOCS[lloc].name)} · ${tr(LLOCS[lloc].stat)} ${valorEl(lloc, valor(p))}`)), tretEl(p.m, nivellTret(p)));
    b.classList.remove('car');
  };
  L.forEach((p, i) => {
    const x = casella(p, { size: 60, tag: 'button' });
    x.style.setProperty('--i', i);
    x.addEventListener('click', () => {
      A.play('tap');
      mira1(i);
    });
    fila.append(x);
  });
  dins.append(el('p', 'on', 'Toca’n una per veure què fa.'));
  b.classList.add('car');
  body.append(bagulEl('ferro', 104), el('h2', 'titol', 'Endu-te’n una'), el('p', 'sub', 'Les altres es queden als calaixos.'), fila, fitxa, b, creu(fi));
  show(body, 'aconseguit').back = fi;
}
