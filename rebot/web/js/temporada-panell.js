// temporada-panell.js — el passi de temporada, a l'inici: el bàner de dalt i el plafó. A dalt del plafó, el paisatge pintat de la temporada amb l'heroi que
// duu l'aspecte especial, el nivell i el botó de les missions; a sota, les tres columnes de premis o les missions, setmana per setmana. Les regles són a temporada.js.
import { el, button, frame, iconEl, hash, hubRefresh, show, close, shake } from './ui.js';
import * as TEMP from './temporada.js';
import * as VESTITS from './vestits.js';
import { MONEDES, clausComptades } from './monedes.js';
import { HEROES } from './data.js';
import { cobra } from './compres.js';
import { finestra, creu, embolcall } from './mapes-panell.js';
import { bustEl, figuraEl, fragmentEl } from './herois-panell.js';
import { queHiHa } from './cofres-panell.js';
import { COFRES, iconaClau } from './cofres.js';
import { caixaPremi } from './monedes-panell.js';
import { barraFeta } from './missions-panell.js';
import { encara, euros, fet, fitxaHeroi, fitxaMoneda, sola } from './venda-panell.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const MESOS = { 0: 'gener', 2: 'març', 4: 'maig', 6: 'juliol', 8: 'setembre', 10: 'novembre' }; // els mesos en què s'acaba una temporada
function finsQuan(k) {
  const d = new Date(TEMP.ultimDia(k) * 86400000);
  return T('Fins al {d} de {mes}', { d: d.getUTCDate(), mes: tr(MESOS[d.getUTCMonth()]) });
}
const paisatge = (t) => {
  const im = el('img', 'fons');
  im.src = `assets/art/tem_${t.id}.webp`;
  im.alt = '';
  im.draggable = false;
  return im;
};
// El nivell: la gemma amb el número a dins
const gemma = (n, mida) => {
  const q = el('span', 'gemma-nv');
  q.style.setProperty('--m', mida);
  q.append(iconEl('temporada', mida), el('b', null, String(n)));
  return q;
};

// El bàner de la pàgina principal
export function baner(c) {
  const { save } = c.o;
  const t = TEMP.deSave(save);
  const b = el('button', 'baner');
  b.type = 'button';
  b.dataset.va = 'temporada';
  b.style.setProperty('--c', t.color);
  const tx = el('span', 'tx');
  tx.append(el('small', null, 'Passi de temporada'), el('b', null, t.name));
  b.append(paisatge(t), gemma(TEMP.PASSI.nivell(save), 34), tx);
  frame(b, { fill: 'rgba(0,0,0,0)', inner: t.color, line: 2, k: 2, seed: 37 });
  b.append(el('i', 'avis'));
  b.addEventListener('click', () => {
    if (c.leaving) return;
    A.play('tab');
    c.obre('temporada');
  });
  return b;
}

export function temporada(c) {
  const { save } = c.o;
  const t = TEMP.deSave(save);
  const deMissions = c.temp === 'missions';
  const node = el('div', 'temporada');
  node.style.setProperty('--c', t.color);
  const marc = el('div', 'marc-temp');
  frame(marc, { fill: '#17161c', inner: t.color, line: 2.2, shade: 0.12, light: 0.02, seed: 73 });
  marc.append(capsalera(c, t, deMissions));
  const list = deMissions ? missions(c, marc) : premis(c, marc);
  node.append(marc, creu(() => c.obre(null)));
  c.mid.append(node);
  const d = TEMP.deute(save);
  if (d) fet(c, d, 'temporada', 'Ho havies guanyat la temporada passada i no ho havies recollit.');
  return list;
}

// El paisatge, amb el títol, el nivell, el botó de les missions i, a la dreta, l'heroi amb l'aspecte que s'hi guanya
function capsalera(c, t, deMissions) {
  const { save } = c.o;
  const dalt = el('div', 'paisatge');
  const p = save.temp.passi.p;
  const n = TEMP.PASSI.nivell(save);
  const ple = n >= TEMP.NIVELLS;
  const nom = el('div', 'nom-temp');
  const ajuda = el('button', 'quadret com-va', '?');
  ajuda.type = 'button';
  ajuda.setAttribute('aria-label', tr('Com funciona'));
  ajuda.addEventListener('click', () => {
    A.play('tap');
    comVa(t);
  });
  nom.append(el('h2', null, t.name), ajuda);
  const nv = el('div', 'nivell-temp-ara');
  const barra = el('div', 'barra-temp');
  const i = el('i');
  i.style.width = `${ple ? 100 : ((p % TEMP.PER_NIVELL) / TEMP.PER_NIVELL) * 100}%`;
  barra.append(i, el('span', null, ple ? 'Al màxim' : `${p % TEMP.PER_NIVELL}/${TEMP.PER_NIVELL}`));
  nv.append(gemma(n, 42), barra);
  const va = button(deMissions ? 'Premis' : 'Missions', () => {
    A.play('tab');
    c.temp = deMissions ? 'premis' : 'missions';
    hubRefresh();
  }, `petit a-missions${(deMissions ? TEMP.PASSI.pendents(save) : TEMP.missionsPendents(save)) ? ' pendent' : ''}`, { fill: '#1b2028', inner: t.color, line: 1.6 });
  va.append(el('i', 'avis'));
  const qui = el('button', 'qui-duu');
  qui.type = 'button';
  qui.setAttribute('aria-label', tr(VESTITS.VESTITS[t.vestit].name));
  qui.append(figuraEl(VESTITS.VESTITS[t.vestit].heroi, 104, 122, t.vestit));
  qui.addEventListener('click', () => {
    A.play('tap');
    fitxaVestit(t.vestit);
  });
  dalt.append(paisatge(t), qui, nom, el('p', 'fins-quan', finsQuan(save.temp.k)), nv, va);
  return dalt;
}

// ---------- Els premis ----------

function premis(c, marc) {
  const { save } = c.o;
  const P = TEMP.PASSI;
  const C = TEMP.columnes(save);
  const caps = el('div', 'fila-temp caps');
  C.forEach((col, k) => {
    const q = el('div', `col c${k}${P.obert(save, k) ? ' oberta' : ''}`);
    if (k) q.append(iconEl(col.icon, 34));
    q.append(el('span', 'nom-col', col.name));
    if (k) q.append(P.obert(save, k) ? iconEl('check', 20) : botoEuros(c, col.id));
    caps.append(q);
    if (!k) caps.append(el('i'));
  });
  const list = el('div', 'rotlle de-temporada');
  const fins = P.nivell(save);
  for (let i = 0; i < TEMP.NIVELLS; i++) {
    const row = el('div', `fila-temp nivell-temp${i < fins ? ' obert' : ''}${i === fins ? ' ara' : ''}${TEMP.especial(i) ? ' especial' : ''}`);
    row.dataset.i = i;
    C.forEach((col, k) => {
      row.append(premi(c, col, k, i));
      if (!k) row.append(gemma(i + 1, 38));
    });
    list.append(row);
  }
  const sota = el('div', 'sota-temp');
  const tot = button('Recull-ho tot', () => {
    const got = P.cobraTot(save);
    if (TEMP.hiHa(got)) fet(c, got, 'temporada');
  }, `petit recull-tot${P.pendents(save) ? ' pendent' : ''}`);
  tot.disabled = !P.pendents(save);
  sota.append(tot);
  for (const k of [1, 2]) {
    const q = el('div', `suma c${k}`);
    q.append(iconEl('safir', 18), el('b', null, `×${num(TEMP.totalDe(save, k, 'safirs'))}`));
    sota.append(q);
  }
  marc.append(caps, list, sota);
  // S'obre pel nivell que toca recollir, o pel que s'està fent
  requestAnimationFrame(() => {
    const on = list.querySelector('.pot') || (fins ? list.children[Math.min(fins, TEMP.NIVELLS - 1)] : null);
    if (on && !c.tempVist) list.scrollTop = Math.max(0, (on.closest('.nivell-temp') || on).offsetTop - list.offsetTop - list.clientHeight * 0.3);
    c.tempVist = true;
  });
  return list;
}

// La caixa d'un premi. Si es pot recollir, tocant-la es recull; si no, s'ensenya què és
function premi(c, col, k, i) {
  const { save } = c.o;
  const P = TEMP.PASSI;
  const pres = save.temp.passi.fets[k].includes(i);
  const pot = P.pot(save, k, i);
  const p = pres ? { ...col.premis[i], vestits: col.premis[i].vestit ? [col.premis[i].vestit] : [] } : TEMP.valdria(save, col.premis[i]);
  const b = el('button', `premi-temp c${k}${pot ? ' pot' : ''}${pres ? ' pres' : ''}`);
  b.type = 'button';
  const [node, info, nom] = casella(c, p);
  b.append(node);
  if (pres) b.append(iconEl('check', 30));
  else if (!pot) b.append(iconEl('lock', 15));
  b.setAttribute('aria-label', put(`${tr(nom)}: ${tr(pot ? 'Recull' : 'Què és')}`));
  b.addEventListener('click', () => {
    if (!pot) {
      A.play('tap');
      return info();
    }
    const got = P.cobra(save, k, i);
    if (got) fet(c, got, 'temporada');
  });
  return b;
}
// [el dibuix, la fitxa que l'explica, el nom]
function casella(c, p) {
  const M = 52;
  const [v] = p.vestits || [];
  const [f] = p.frags || [];
  if (v) {
    const q = caixaPremi(bustEl(v, 40), 0, M);
    q.classList.add('de-vestit');
    if (f) q.append(fragmentEl(f.id, 21));
    return [q, () => fitxaVestit(v, f), VESTITS.VESTITS[v].name];
  }
  if (f) return [caixaPremi(fragmentEl(f.id, 37), f.n, M), () => fitxaHeroi(c, f.id), HEROES[f.id].name];
  const [clau] = Object.entries(clausComptades(p));
  if (clau) return [caixaPremi(iconEl(iconaClau(clau[0]), 38), clau[1], M), () => queHiHa(c, clau[0]), COFRES[clau[0]].clau];
  const m = Object.keys(MONEDES).find((x) => p[x]);
  return [caixaPremi(iconEl(MONEDES[m].icon, 32), p[m], M), () => fitxaMoneda(m), MONEDES[m].name];
}
// L'aspecte d'un heroi: la figura, caminant, i que juga igual. f: els fragments que l'acompanyen
export function fitxaVestit(id, f = null) {
  const v = VESTITS.VESTITS[id];
  const cos = el('div');
  cos.append(el('p', 'on', T('Aspecte per a {heroi}', { heroi: tr(HEROES[v.heroi].name) })), el('p', null, 'Canvia el dibuix de l’heroi. Juga exactament igual.'));
  if (f) cos.append(el('p', null, T('I {n} fragments de {heroi}.', { n: f.n, heroi: tr(HEROES[f.id].name) })));
  sola({ petit: 'Aspecte', nom: v.name, figura: figuraEl(v.heroi, 116, 132, id), cos, sola: true });
}

function botoEuros(c, id) {
  const { save } = c.o;
  const b = button(put(euros(id)), () => {
    if (!TEMP.PASSI.potPagar(save, id)) return shake(b);
    cobra(id).then((si) => {
      if (!si) return encara('Passi de temporada', id);
      if (!TEMP.PASSI.pagat(save, id)) return;
      A.play('fusio');
      c.o.onChange('temporada');
      hubRefresh();
    });
  }, 'petit euros');
  b.dataset.producte = id;
  return b;
}

// ---------- Les missions ----------

function missions(c, marc) {
  const { save, day } = c.o;
  const L = TEMP.llista(save);
  const list = el('div', 'rotlle de-temporada missions-temp');
  for (let s = 0; s < TEMP.SETMANES; s++) {
    const M = L.filter((m) => m.s === s);
    const cap = el('div', `setmana${M.length ? '' : ' tancada'}`);
    cap.append(el('h3', null, T('Setmana {n}', { n: s + 1 })));
    if (M.length) cap.append(el('span', null, `${M.filter((m) => m.paid).length}/${M.length}`));
    else {
      const d = TEMP.diesPerSetmana(s, day);
      cap.append(iconEl('lock', 14), el('span', null, d === 1 ? 'S’obre demà' : T('S’obre d’aquí a {n} dies', { n: d })));
    }
    list.append(cap);
    for (const m of [...M].sort((a, b) => ordre(a) - ordre(b))) list.append(tasca(c, m));
  }
  const sota = el('div', 'sota-temp');
  const n = TEMP.missionsPendents(save);
  const tot = button('Recull-ho tot', () => recull(c, () => TEMP.cobraMissions(save)), `petit recull-tot${n ? ' pendent' : ''}`);
  tot.disabled = !n;
  sota.append(tot, el('p', null, 'Totes es poden fer fins que s’acaba la temporada.'));
  marc.append(sota);
  marc.insertBefore(list, sota);
  return list;
}
const ordre = (m) => (m.done && !m.paid ? 0 : m.paid ? 2 : 1);
function recull(c, fn) {
  const abans = TEMP.PASSI.nivell(c.o.save);
  if (!fn()) return;
  A.play(TEMP.PASSI.nivell(c.o.save) > abans ? 'fusio' : 'buy');
  c.o.onChange('missio');
  hubRefresh();
}
function tasca(c, m) {
  const can = m.done && !m.paid;
  const row = el(can ? 'button' : 'div', `tasca-temp${can ? ' cobra' : ''}${m.paid ? ' cobrada' : ''}`);
  row.dataset.id = m.id;
  frame(row, { fill: can ? '#22303a' : '#201f27', inner: false, line: 1.2, k: 2, seed: hash(m.id) });
  const tx = el('div', 'tx');
  tx.append(el('b', null, T(m.text, { n: num(m.goal) })), barraFeta(m));
  const q = el('div', 'punts');
  q.append(iconEl('temporada', 24), el('b', null, `+${m.p}`));
  row.append(tx, m.paid ? iconEl('check', 24) : q);
  if (can) {
    row.type = 'button';
    row.addEventListener('click', () => recull(c, () => TEMP.cobraMissio(c.o.save, m.id)));
    row.append(el('i', 'avis viu'));
  }
  return row;
}

// ---------- Com funciona ----------

function comVa(t) {
  const { node, list } = finestra('Passi de temporada', null, 'info-mapa com-va-temp', () => close());
  for (const [icona, text] of [
    ['missions', 'Cada setmana s’obren quatre missions més. Donen punts, i cada {n} punts es puja un nivell.'],
    ['temporada', 'No cal fer-les totes per arribar al nivell {m}.'],
    ['temp1', 'Cada nivell té un premi de franc. Els altres dos són dels passis de pagament, i valen fins que s’acaba la temporada.'],
    ['regal', 'L’aspecte i els fragments es queden per sempre. El que no hagis recollit es dona sol quan s’acaba.'],
  ]) {
    const f = el('div', 'fila-com');
    f.append(iconEl(icona, 34), el('p', null, T(text, { n: TEMP.PER_NIVELL, m: TEMP.NIVELLS })));
    list.append(f);
  }
  show(embolcall(node), 'finestres').back = () => close();
}
