// eixam-panells.js — L'Eixam: els panells. Triar un artefacte en pujar de nivell, fondre'n dos a la llum d'un fanal i mirar
// el que portes. Els marcs, els botons i les targetes són els de tot el joc (ui.js).
import { el, frame, iconEl, spriteEl, button, show, close, hash, midaPx } from './ui.js';
import * as A from './audio.js';
import { T, tr, put, num } from './i18n.js';
import { ARTEFACTES, RECEPTES, PARELLA, EXTRES, PROESES, MERCAT, MENES, REACCIONS, reaccioDe } from './eixam-dades.js';
import { trets } from './equip-panell.js';
import { TROBALLES, TROB_IDS, RARESES, iconaDe, raresaDe, xifra } from './eixam-troballes.js';
import { menesDe } from './eixam-reaccions.js';
import * as PU from './eixam-pujades.js';
import { idDe, nomDe, descDe, reaccioCasa, CASA, parts, fetaDe, queSurt, colorFos } from './eixam-fosos.js';
import { repartiment } from './eixam-compte.js';
import { perReaccio } from './eixam-mostra.js';
import { ULTIS } from './eixam-ulti.js';
import { colorDe } from './eixam-ulti-dibuix.js';
import * as PROESA from './proeses.js';
import { marca } from './anuncis.js';
import * as ATC from './atacs.js';
import { MAX_LVL, isMax } from './eixam.js';

const LINIA = { nou: '#4a4750', fos: '#c9613a' };
const MARC = ['ferro', 'ferro', 'esmalt', 'or']; // segons el nivell; una fusió va amb la trena
export const MARC_RAR = ['ferro', 'esmalt', 'ametista', 'or']; // i el de les targetes i les troballes, segons la raresa
const FONS_RAR = ['#201f26', '#1c262b', '#272030', '#2c2519'];

export const punts = (lvl) => {
  const p = el('div', 'punts-nivell');
  for (let i = 1; i <= MAX_LVL; i++) p.append(el('i', i <= lvl ? 'ple' : ''));
  return p;
};

const fos = (a) => a.own || a.ids.length > 1;

// Com es llegeix cada número d'un artefacte (vegeu eixam-pujades.js): el nom, com s'escriu i amb quants decimals
const PER_SEGON = new Set(['oli', 'encenser', 'vendaval', 'processo', 'hivern', 'gola', 'pou']);
const xif = (v, d) => num(+v.toFixed(d));
const segons = (v, d) => `${xif(v, d)} s`;
const mes = (v, d) => T('+{n} %', { n: xif(v * 100, d) });
const LLEGIT = {
  n: ['', xif, 0], dmg: ['Mal', xif, 0], touch: ['Mal del molinet', (v, d) => `×${xif(v, d)}`, 1], cd: ['Cada', segons, 2], salts: ['Salts', xif, 0], pierce: ['Travessa', xif, 0],
  r: ['Abast', xif, 0], ample: ['Abast', xif, 0], T: ['Els atura', segons, 1], stun: ['Atordeix', segons, 1], gel: ['Glaça', segons, 1], fred: ['Alenteix', segons, 1],
  '+cad': ['Pressa de tots', mes, 0], '+dmg': ['Mal de tots', mes, 0], '+area': ['Amplada de tots', mes, 0], '+touch': ['Mal del molinet', mes, 0], '+knock': ['Empenta', mes, 0], '+thorns': ['Mal a qui et toca', xif, 0],
  '+maxHp': ['Cors', (v, d) => `+${xif(v / 2, d)}`, 1], '+regen': ['Mig cor cada', segons, 1], '+loot': ['Un regal cada', (v, d) => T('{n} morts', { n: xif(v, d) }), 0], '+xp': ['Llum de les cuques', mes, 0],
  '+heat': ['Ratxa, fins al', mes, 0], '+first': ['El primer cop', mes, 0], '+spd': ['Camines', mes, 0], '+mag': ['Lluny que reculls', mes, 0], '+lluny': ['Mal als de lluny', mes, 0], '+crit': ['Crítics', (v, d) => T('{n} %', { n: xif(v * 100, d) }), 0],
  '+gel': ['Mal als glaçats', mes, 0], '+mes': ['Se’n llancen', (v, d) => `+${xif(v, d)}`, 0], '+arm': ['Els cops fan', (v, d) => T('−{n} %', { n: xif(v * 100, d) }), 0], '+llarg': ['Dura', mes, 0], '+sort': ['Coses rares', mes, 0], '+or': ['Més monedes', mes, 0],
};
const etiqueta = (id, k) => (k === 'n' ? PU.MILLORES[id].u : k === 'dmg' && PER_SEGON.has(id) ? 'Mal per segon' : LLEGIT[k][0]);
// Un número: a dalt, què és; a sota, quant i, si ha canviat, quant era. amb: la icona de qui és, si n'hi ha més d'un
function fila({ id, k, abans, ara }, amb) {
  const [, escriu, d0] = LLEGIT[k];
  const f = el('div', 'numero');
  f.dataset.k = k;
  const nom = el('span');
  if (amb) nom.append(iconEl(id, 14));
  nom.append(tr(etiqueta(id, k)));
  const v = el('div');
  let d = d0 + (k === 'dmg' && ara < 10 ? 1 : 0);
  if (abans !== undefined) {
    while (escriu(abans, d) === escriu(ara, d) && d < 3) d++;
    v.append(el('s', null, escriu(abans, d)), el('i', null, '→'));
  }
  v.append(el('b', null, escriu(ara, d)));
  f.append(nom, v);
  return f;
}
// Els números que canvien amb una targeta (vegeu PU.canvis). max: quants se n'ensenyen
export function filesEl(L, max = 4) {
  const e = el('div', 'numeros');
  const amb = new Set(L.map((o) => o.id)).size > 1;
  e.append(...L.filter((o) => LLEGIT[o.k]).slice(0, max).map((o) => fila(o, amb)));
  return e;
}
// Els números que té ara un artefacte: si és fos, els de la forma i els de l'efecte. max: quants se n'ensenyen de cada un
function xifresEl(s, a, { max = 4, seguit = false } = {}) {
  const L = a.ids.flatMap((id) => {
    const N = PU.numeros(s, id, a.lvl, a.m && a.m[id], a.ids);
    return Object.keys(N).filter((k) => LLEGIT[k] && N[k] && !(k === 'n' && N[k] < 2)).slice(0, max).map((k) => ({ id, k, ara: N[k] }));
  });
  const e = filesEl(L, L.length);
  if (seguit) e.classList.add('seguit'); // tots en una línia, el nom al costat del número
  return e;
}
// Amb més raresa, el mateix talismà dona més. Que el text ja digui el número que toca, i no el de la comuna: «Fas un 20 % més de mal».
// null si no hi ha res a canviar o si el text no ho diu amb una xifra (llavors el número va a sota, a part)
function descAmbXifra(s, o, a) {
  if (!a.tal || o.lvl > 1 || !o.m) return null;
  const [A, B] = [undefined, o.m[o.id]].map((m) => PU.numeros(s, o.id, 1, m));
  const K = Object.keys(B).filter((k) => LLEGIT[k] && Math.abs(A[k] - B[k]) > 1e-6);
  if (K.length !== 1) return null;
  const [, escriu, d] = LLEGIT[K[0]];
  const xifra = (v) => (escriu(v, d).match(/\d+(?:[.,]\d+)?/) || [''])[0];
  const L = tr(a.desc).split(/(\d+(?:[.,]\d+)?)/);
  const on = L.flatMap((x, i) => (x === xifra(A[K[0]]) ? [i] : []));
  if (on.length !== 1) return null;
  L[on[0]] = xifra(B[K[0]]);
  return L.join('');
}
// La reacció que un artefacte fos fa més forta
function casaEl(a) {
  const id = reaccioCasa(a);
  if (!id) return null;
  const e = el('div', 'conj casa');
  e.append(reaccioEl(id), el('span', null, T('{n} % més forta', { n: Math.round(CASA.mal * 100) })));
  return e;
}
// El nom d'un artefacte amb el nivell on ha arribat
export const nivellEl = (o) => T('Nivell {n}', { n: PU.nivell(o) });

// La mena d'un atac: la icona i, si es vol, el nom, del seu color
function menaEl(m, text = MENES[m].name, mida = 16) {
  const e = el('span', 'mena');
  e.dataset.mena = m;
  e.style.setProperty('--c', MENES[m].color);
  if (mida) e.append(iconEl(MENES[m].icon, mida));
  if (text) e.append(el('b', null, text));
  return e;
}
const menesEl = (ids) => menesDe(ids).map((m) => menaEl(m));

// El nom d'una reacció, dels colors de les dues menes que la fan
function reaccioEl(id, tag = 'b') {
  const e = el(tag, 'reaccio', REACCIONS[id].name);
  const [a, b] = REACCIONS[id].de;
  e.style.setProperty('--a', MENES[a].color);
  e.style.setProperty('--b', MENES[b].color);
  return e;
}

// Quines reaccions noves obriria un artefacte que encara no portes. De les que no s'han vist mai no se'n diu el nom.
function obriria(slots, id, save) {
  const meves = new Set(slots.flatMap((a) => menesDe(a.ids)));
  const L = menesDe([id]).filter((m) => !meves.has(m)).flatMap((m) => [...meves].map((k) => [k, reaccioDe(m, k)]));
  if (!L.length) return null;
  const line = el('div', 'conj reaccions');
  line.append(el('span', null, L.length > 1 ? 'Reaccions noves:' : 'Reacció nova:'));
  const curt = L.length > 2; // si en són moltes, només les icones: tot en una línia
  for (const [k, r] of L) {
    const vista = !save || save.reaccions[r];
    const c = menaEl(k, vista ? null : '?');
    if (vista && !curt) c.append(reaccioEl(r));
    else c.classList.add('per-veure');
    line.append(c);
  }
  return line;
}

// La línia de sota: amb qui té fusió pròpia, si ja el portes
function parella(slots, id) {
  const p = PARELLA[id];
  if (!p) return null;
  const mate = slots.find((a) => !a.own && a.ids.length === 1 && a.ids[0] === p.amb);
  const line = el('div', `conj parella${mate ? ' on' : ''}`);
  line.append(iconEl(p.amb, 17), el('span', null, mate ? T('Amb {x}, els dos a nivell 3: {y}', { x: tr(ARTEFACTES[p.amb].name), y: tr(RECEPTES[p.dona].name) }) : T('Es fon amb {x}', { x: tr(ARTEFACTES[p.amb].name) })));
  return line;
}

// La finestreta on es veu un artefacte en acció (vegeu eixam-mostra.js), amb la seva icona en un racó (o les que digui `icones`). S'engega quan el panell ja és a la pàgina, que és
// quan se sap quant fa. a: el que ja se'n porta
function mostraEl(ids, a, icones = [ids.join('+')]) {
  const e = el('div', 'mostra');
  const cv = document.createElement('canvas');
  const ic = el('span', 'segells');
  for (const id of icones) ic.append(iconEl(id, 25));
  e.append(cv, ic);
  e.engega = (mostra) => {
    e.engega = () => {}; // un sol cop, encara que la llista es torni a fer
    const r = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(e.clientWidth * r);
    cv.height = Math.round(e.clientHeight * r);
    if (!mostra(cv, { a, seed: hash(ids.join()) % 9973 })) e.classList.add('sense');
  };
  return e;
}
const engega = (body, mostra) => mostra && body.querySelectorAll('.mostra').forEach((e) => e.engega(mostra));
export const ataca = (ids) => ids.some((id) => !ARTEFACTES[id] || !ARTEFACTES[id].tal); // els talismans no ataquen: no tenen res per ensenyar

// Una targeta: un artefacte nou, amb el que fa, o un que ja es porta, amb els números que li milloren. El marc, el color i la cinta són els de la raresa.
function targeta(s, o, i, save) {
  const especial = EXTRES[o.id];
  const { slots } = s;
  const a = ARTEFACTES[o.id] || RECEPTES[o.id];
  const duu = !especial && slots.find((x) => x.ids[0] === o.id);
  const r = o.rar || 0;
  const c = el('button', `carta eix rar${r}${especial ? ' extra' : ''}`);
  c.type = 'button';
  c.dataset.id = o.id;
  c.style.setProperty('--i', i);
  c.style.setProperty('--c', RARESES[r].color);
  frame(c, { fill: FONS_RAR[r], inner: r ? RARESES[r].color : LINIA.nou, marc: MARC_RAR[r], seed: hash(o.id) });
  const ids = duu ? duu.ids : [o.id];
  const ic = el('div', 'ic');
  ic.append(iconEl(especial ? especial.icon : ids.join('+'), 56));
  const tx = el('div', 'tx');
  if (especial) tx.append(el('div', 'nom', especial.name), el('div', 'desc', especial.desc));
  else {
    const rar = el('div', 'rar');
    rar.append(el('span', 'que', duu ? nivellEl(o) : a.tal ? 'Talismà nou' : 'Artefacte nou'));
    if (duu && !o.mes) rar.append(punts(o.lvl));
    if (PU.esFita(o)) rar.append(el('b', 'fita', 'Doble')); // cada tres nivells, la pujada val el doble
    rar.append(...menesEl(ids));
    tx.append(el('div', 'nom', duu ? put(nomDe(duu)) : a.name), rar);
    if (duu) tx.append(filesEl(PU.canvis(s, duu, o)));
    else {
      // Qui no el porta no sap què fa: se'n diu tot, i el que guanya si ja ve pujat
      const up = o.lvl > 1 && tr(a.up[o.lvl - 2]);
      const posat = descAmbXifra(s, o, a);
      tx.append(el('div', 'desc', posat ? put(posat) : up ? put(`${tr(a.desc)} ${T('Ja ve a nivell {n}: {x}', { n: o.lvl, x: up[0].toLowerCase() + up.slice(1) })}`) : a.desc));
      if (!a.tal || (o.m && !posat)) tx.append(xifresEl(s, { ids: [o.id], lvl: o.lvl, m: o.m }, { max: 3, seguit: true }));
    }
    const n = !duu && obriria(slots, o.id, save);
    if (n) tx.append(n);
    const p = !(duu && (o.mes || fos(duu))) && parella(slots, o.id);
    if (p) tx.append(p);
    if (r) c.append(el('span', 'cinta', RARESES[r].name));
  }
  c.append(ic, tx);
  return c;
}

// L'anell d'un lloc de la motxilla és del color de la mena del que hi ha
function anell(b, a) {
  if (a.mes) b.append(el('b', 'mes', String(PU.nivell(a)))); // passat el 3, el nivell on és
  const [m, n] = menesDe(a.ids);
  if (!m) return;
  b.classList.add('te-mena');
  b.style.setProperty('--c', MENES[m].color);
  b.style.setProperty('--d', MENES[n || m].color);
}

// La filera del que ja portes, sota les targetes
const ambPunts = (a) => !fos(a) && !a.mes;
// Com més n'hi ha, més petits: [fins a quants, la mida de cada un]
const MIDES = [[6, 44], [12, 36], [18, 30], [99, 24]];
function mida(row, n) {
  const m = MIDES.find(([max]) => n <= max)[1];
  row.style.setProperty('--m', m);
  return (a) => Math.round((m * (a.ids.length > 1 ? 34 : 27)) / 44); // un de fos porta el motiu al voltant: el dibuix hi fa el mateix
}
function filera(slots) {
  const row = el('div', 'motxilla-eix');
  const costat = mida(row, slots.length);
  for (const a of slots) {
    const b = el('div', `lloc${fos(a) ? ' fos' : ''}`);
    b.append(iconEl(idDe(a), costat(a)));
    if (ambPunts(a)) b.append(punts(a.lvl));
    anell(b, a);
    row.append(b);
  }
  return row;
}

let tecles = null;
function escolta(fn) {
  if (tecles) window.removeEventListener('keydown', tecles);
  tecles = fn;
  if (fn) window.addEventListener('keydown', fn);
}

// Pujada de nivell: tria una targeta, o paga per canviar-les. `queden`: quantes tries més vindran darrere
export function tria({ s, level, ofertes, queden, onPick, or = 0, preu = 0, onCanvi = null, rapid = false, save = null }) {
  const body = el('div', 'cos eixam-tria');
  body.append(el('h2', 'titol', T('Nivell {n}', { n: level })), el('p', 'sub', queden > 1 ? T('Tria’n un. Te’n queden {n} més.', { n: queden }) : queden ? 'Tria’n un. Te’n queda un altre.' : 'Tria’n un.'));
  let done = false;
  const armed = performance.now() + 260; // evita triar sense voler si el dit ja era a la pantalla
  const pick = (o, c) => {
    if (done || performance.now() < armed) return;
    done = true;
    escolta(null);
    A.play('tap');
    c.classList.add('triada');
    body.classList.add('fet');
    setTimeout(() => {
      close(true);
      onPick(o);
    }, 170);
  };
  const L = ofertes.map((o, i) => {
    const c = targeta(s, o, i, save);
    c.addEventListener('click', () => pick(o, c));
    body.append(c);
    return c;
  });
  body.append(filera(s.slots));
  if (onCanvi) {
    const b = button('Canvia-les', () => {
      if (done || or < preu) return;
      done = true;
      escolta(null);
      A.play('coin');
      close(true);
      onCanvi();
    }, `fluix canvi${or < preu ? ' no-pot' : ''}`);
    const p = el('span', 'preu');
    p.append(iconEl('coin', 17), el('b', null, String(preu)));
    b.append(p);
    const peu = el('div', 'peu-tria');
    peu.append(b, el('span', null, T('En tens {n}', { n: or })));
    body.append(peu);
  }
  show(body, `rapid${rapid ? ' altres' : ''}`);
  // Amb targetes llargues, primer se'n va la filera, que ja és a baix, al camp; després tot s'estreny; i al final, amb què combina
  encabeix(body, ['just', 'estret', 'curt']);
  // Cada targeta fa el seu soroll en sortir: l'orella sap si n'hi ha cap de bona abans que l'ull
  ofertes.forEach((o, i) => A.play('targeta', { k: o.rar || 0, i, d: 0.03 + 0.06 * i }, 0));
  const bo = Math.max(...ofertes.map((o) => o.rar || 0));
  if (bo > 1) A.buzz(bo > 2 ? [20, 30, 50] : 14);
  escolta((e) => {
    const i = ['1', '2', '3', '4'].indexOf(e.key);
    if (i >= 0 && L[i]) pick(ofertes[i], L[i]);
  });
}

// Una troballa per triar: què fa i, si ja se'n porta, el número d'ara i el que tindrà
function ofrena(s, id, i, save) {
  const d = TROBALLES[id];
  const n = s.tro.n[id] || 0;
  const c = el('button', `carta eix de-troballa per-triar rar${d.rar}`);
  c.type = 'button';
  c.dataset.id = id;
  c.style.setProperty('--i', i);
  c.style.setProperty('--c', RARESES[d.rar].color);
  frame(c, { fill: FONS_RAR[d.rar], inner: d.rar ? RARESES[d.rar].color : LINIA.nou, marc: MARC_RAR[d.rar], seed: hash(id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(iconaDe(id), 50));
  const tx = el('div', 'tx');
  const nom = el('div', 'nom', d.name);
  if (n) nom.append(el('b', null, ` ×${n + 1}`));
  const desc = el('div', 'desc');
  const [a, b] = tr(d.desc).split('{x}');
  desc.append(a);
  if (b != null) desc.append(el('b', null, n ? `${num(xifra(id, n))} → ${num(xifra(id, n + 1))}` : num(xifra(id, 1))), b);
  tx.append(nom, desc);
  if (save && !save.trob[id]) {
    const v = el('div', 'nova', 'Nova');
    v.append(iconEl('granat', 14), `+${PROESA.PREMI_TROBALLA}`);
    tx.append(v);
  }
  c.append(ic, tx, el('span', 'cinta', RARESES[d.rar].name));
  return c;
}
// ---------- La ulti ----------

// El que fa una ulti al nivell que és
const queFa = (u) => {
  const d = ULTIS[u.id];
  return u.lvl > 1 ? put(`${tr(d.desc)} ${T('Nivell {n}: {x}', { n: u.lvl, x: minuscula(tr(d.up[u.lvl - 2])) })}`) : d.desc;
};
const minuscula = (t) => t[0].toLowerCase() + t.slice(1);
// La finestreta on es veu la ulti, llançada una vegada i una altra pel teu heroi
function mostraUlti(u) {
  const e = el('div', 'mostra');
  const cv = document.createElement('canvas');
  e.append(cv);
  e.engega = (mostra) => {
    e.engega = () => {};
    const r = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(e.clientWidth * r);
    cv.height = Math.round(e.clientHeight * r);
    if (!mostra(cv, { ulti: u, seed: hash(u.id) % 9973 })) e.classList.add('sense');
  };
  return e;
}
function cartaUlti(u, i) {
  const d = ULTIS[u.id];
  const c = el('button', 'carta eix amb-mostra ulti');
  c.type = 'button';
  c.dataset.id = u.id;
  c.style.setProperty('--i', i);
  c.style.setProperty('--c', colorDe(u.id));
  frame(c, { fill: '#221d27', inner: colorDe(u.id), marc: 'or', seed: hash(u.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(d.icon, 54));
  const tx = el('div', 'tx');
  const rar = el('div', 'rar');
  rar.append(el('span', 'que', u.lvl > 1 ? 'Puja de nivell' : 'Ulti nova'));
  if (u.lvl > 1) rar.append(punts(u.lvl));
  if (d.mena) rar.append(menaEl(d.mena));
  tx.append(el('div', 'nom', d.name), rar, el('div', 'desc', u.lvl > 1 ? d.up[u.lvl - 2] : d.desc));
  const peu = el('div', 'dins');
  peu.append(ic, tx);
  c.append(mostraUlti(u), peu);
  return c;
}
// Triar una ulti de tres: la que es té pot pujar de nivell; una de nova queda posada al botó
export function ulti({ s, ofertes, mostra, onPick }) {
  const body = el('div', 'cos eixam-tria eixam-ulti');
  body.append(el('h2', 'titol', 'Tria una ulti'), el('p', 'sub', s.ulti.te.length ? 'La que triïs queda posada. A la pausa les pots canviar.' : 'Un atac enorme que es carrega sol.'));
  let done = false;
  const armed = performance.now() + 320;
  const L = ofertes.map((u, i) => {
    const c = cartaUlti(u, i);
    c.addEventListener('click', () => {
      if (done || performance.now() < armed) return;
      done = true;
      escolta(null);
      A.play('relic');
      c.classList.add('triada');
      body.classList.add('fet');
      setTimeout(() => {
        close(true);
        onPick(u.id);
      }, 190);
    });
    body.append(c);
    return c;
  });
  show(body, 'rapid ultis');
  encabeix(body, ['estret', 'curt', 'minim']); // amb la lletra gran, el que s'escurça és la demostració
  ofertes.forEach((u, i) => A.play('targeta', { k: 3, i, d: 0.05 + 0.08 * i }, 0));
  A.buzz([20, 30, 50]);
  engega(body, mostra);
  escolta((e) => {
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i >= 0 && L[i]) L[i].click();
  });
}
// A la pausa: les ultis que es tenen i quant porta de carregada. Tocar-ne una la posa al botó; la càrrega es queda on era
export function blocUlti(s, onPosa) {
  const Q = s.ulti;
  const b = el('div', 'resum bloc-ulti');
  frame(b, { fill: '#1c1b21', seed: 31 });
  const cap = el('div', 'fila');
  const nom = el('span', 'amb-icona');
  nom.append(iconEl('ulti', 22), el('span', null, 'Ulti'));
  const carrega = el('i', 'carrega');
  cap.append(nom, carrega, el('b', null, Q.c >= 1 ? 'A punt' : T('{n} %', { n: Math.floor(Q.c * 100) })));
  const L = el('div', 'tria-ulti');
  const tx = el('div', 'tx');
  const mira = () => {
    b.style.setProperty('--c', colorDe(Q.id));
    b.style.setProperty('--k', Q.c);
    const u = Q.te.find((o) => o.id === Q.id);
    for (const e of L.children) e.classList.toggle('actiu', e.dataset.id === Q.id);
    tx.replaceChildren(el('div', 'nom', ULTIS[u.id].name), el('div', 'desc', queFa(u)));
  };
  for (const u of Q.te) {
    const e = el('button', 'una-ulti');
    e.type = 'button';
    e.dataset.id = u.id;
    e.style.setProperty('--c', colorDe(u.id));
    e.setAttribute('aria-label', tr(ULTIS[u.id].name));
    e.append(iconEl(ULTIS[u.id].icon, 40), punts(u.lvl));
    e.addEventListener('click', () => {
      if (u.id === Q.id) return;
      A.play('tab');
      onPosa(u.id);
      mira();
    });
    L.append(e);
  }
  mira();
  b.append(cap);
  if (Q.te.length > 1) b.append(L);
  else tx.classList.add('sola'), b.append(iconEl(ULTIS[Q.id].icon, 44));
  b.append(tx);
  if (Q.te.length > 1) b.append(el('p', 'nota', 'Toca’n una per posar-la. La càrrega es queda igual.'));
  return b;
}

// Tornar a la vida: una targeta petita amb el compte enrere dins d'un rombe que es va buidant. Qui porta el compte és eixam-joc.js, amb el que retorna:
// posa(queda, total). onTria(true), si hi torna; quan s'acaba el temps, és com dir que no
export function tornar({ total, onTria }) {
  const body = el('div', 'cos eixam-tornar');
  const c = el('div', 'fitxa-tornar');
  frame(c, { fill: '#1b1a20', inner: '#6d665f', line: 2.4, shade: 0.16, light: 0.03 });
  const flama = el('div', 'flama');
  flama.append(ATC.llenc('torna', midaPx(76)));
  const rellotge = el('div', 'compte');
  rellotge.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="fons" d="M92 50 50 92 8 50 50 8Z"/><path class="queda" pathLength="100" d="M92 50 50 92 8 50 50 8Z"/></svg>';
  const xifra = el('b', null, String(total));
  rellotge.append(xifra);
  const queda = rellotge.querySelector('.queda');
  let fet = false;
  const armat = performance.now() + 300;
  const tria = (hiTorna) => {
    if (fet || performance.now() < armat) return;
    fet = true;
    escolta(null);
    close(true);
    onTria(hiTorna);
  };
  const si = button('Reviu', () => tria(true), 'reviu', { fill: '#a3201c', inner: '#ff7a5c', line: 1.6, shade: 0.22, light: 0.08 });
  marca(si);
  const no = button('Deixa-ho', () => tria(false), 'deixa', { fill: '#1f1e24', inner: '#6d665f', line: 1.6, shade: 0.16, light: 0.03 });
  const peu = el('div', 'peu-tornar');
  peu.append(si, no);
  c.append(flama, rellotge, el('h2', null, 'Vols tornar a la vida?'), el('p', null, 'Un sol cop per partida'), el('hr'), peu);
  body.append(c);
  show(body, 'caigut');
  escolta((e) => {
    if (e.key === 'Enter' || e.key === '1') tria(true);
    else if (e.key === '2') tria(false);
  });
  return (ara) => {
    const g = (1 - Math.max(0, ara) / total) * 50; // es buida des del cantó dret, cap amunt i cap avall alhora
    queda.style.strokeDasharray = `0 ${g} ${100 - 2 * g} ${g + 1}`;
    xifra.textContent = String(Math.max(0, Math.ceil(ara)));
  };
}

// Tot ha de cabre sense baixar: mentre no hi càpiga, es va estrenyent un pas més
function encabeix(body, passos) {
  const v = body.parentElement;
  body.classList.remove(...passos);
  for (const c of passos) if (v && v.scrollHeight > v.clientHeight + 1) body.classList.add(c);
}

// L'altar: tria'n una de tres o, amb prou or, emporta-te-les totes. onPick(id): la triada, o null si són totes
export function altar({ s, gran, ofertes, preu, save, onPick }) {
  const body = el('div', 'cos eixam-tria eixam-altar');
  const cap = el('div', 'cap-altar');
  cap.append(spriteEl(gran ? 'lloc_gran' : 'lloc_altar', gran ? 128 : 112));
  body.append(cap, el('h2', 'titol', gran ? 'Altar gran' : 'Altar'), el('p', 'sub', gran ? 'Totes tres són rares o millors. Tria’n una.' : 'Tria’n una.'));
  let done = false;
  const armed = performance.now() + 260;
  const pren = (id, L) => {
    if (done || performance.now() < armed) return;
    done = true;
    escolta(null);
    A.play(id ? 'tap' : 'coin');
    for (const c of L) c.classList.add('triada');
    body.classList.add('fet');
    setTimeout(() => {
      close(true);
      onPick(id);
    }, id ? 170 : 300);
  };
  const L = ofertes.map((id, i) => {
    const c = ofrena(s, id, i, save);
    c.addEventListener('click', () => pren(id, [c]));
    body.append(c);
    return c;
  });
  const pot = s.gold >= preu;
  const totes = () => (pot ? pren(null, L) : A.play('deny'));
  const b = button('Totes tres', totes, pot ? 'canvi totes' : 'fluix canvi no-pot', pot ? { fill: '#5a441c', inner: '#ffce62', line: 1.6, shade: 0.24, light: 0.08 } : null);
  const p = el('span', 'preu');
  p.append(iconEl('coin', 17), el('b', null, String(preu)));
  b.append(p);
  const peu = el('div', 'peu-tria');
  peu.append(b, el('span', null, T('En tens {n}', { n: s.gold })));
  body.append(peu);
  show(body, `rapid altar${gran ? ' gran' : ''}`);
  encabeix(body, ['estret']);
  ofertes.forEach((id, i) => A.play('targeta', { k: TROBALLES[id].rar, i, d: 0.05 + 0.07 * i }, 0));
  const bo = Math.max(...ofertes.map((id) => TROBALLES[id].rar));
  if (bo > 1) A.buzz(bo > 2 ? [20, 30, 50] : 14);
  escolta((e) => {
    const i = ['1', '2', '3', '4'].indexOf(e.key);
    if (i >= 0 && L[i]) L[i].click();
    else if (i === 3) totes();
  });
}

// El mercader: tres coses per comprar i, a sota, el que portes, per si te'n vols vendre un.
// s: la nit. X: les regles (vegeu eixam.js): pega, compra, valor i ven
export function mercader({ s, X, onSurt, save = null }) {
  const body = el('div', 'cos eixam-tria eixam-mercat');
  const cap = el('div', 'cap-mercat');
  const bossa = el('p', 'sub bossa');
  const tx = el('div');
  tx.append(el('h2', 'titol', 'Mercader'), bossa);
  cap.append(spriteEl('mercader', 78), tx);
  const taula = el('div', 'taula-mercat');
  const teus = el('div', 'motxilla-eix venda');
  const peu = el('div', 'peu-mercat');
  let sel = null;
  const armed = performance.now() + 260;
  const pots = () => performance.now() >= armed;
  const no = (c) => {
    A.play('deny');
    c.classList.remove('no');
    void c.offsetWidth;
    c.classList.add('no');
  };
  const pinta = () => {
    bossa.textContent = '';
    bossa.append(tr('Tens '), el('b', null, String(s.gold)), iconEl('coin', 17));
    taula.textContent = '';
    s.mercat.ara.gen.forEach((o, i) => {
      const q = MERCAT.coses[o.k];
      const per = X.pega(s, o);
      const c = q ? cosa(q) : o.venut ? venut(o, s) : targeta(s, o, i, save);
      const tag = el('div', 'preu');
      if (o.venut) tag.append(el('span', null, 'Venut'));
      else tag.append(el('b', null, String(o.preu)), iconEl('coin', 17));
      c.append(tag);
      c.style.setProperty('--i', i);
      c.dataset.k = o.k;
      c.classList.toggle('venut', !!o.venut);
      c.classList.toggle('car', !o.venut && !!per);
      if (MOTIU[per]) c.querySelector('.tx').append(el('div', 'motiu', MOTIU[per]));
      c.addEventListener('click', () => {
        if (!pots() || o.venut) return;
        if (!X.compra(s, o)) return no(c);
        A.play('buy');
        sel = null;
        pinta();
      });
      taula.append(c);
    });
    teus.textContent = '';
    const costat = mida(teus, s.slots.length);
    s.slots.forEach((a) => {
      const n = X.valor(s, a);
      const b = el('button', `lloc${a.own || a.ids.length > 1 ? ' fos' : ''}${sel === a ? ' triat' : ''}${n ? '' : ' fix'}`);
      b.type = 'button';
      b.disabled = !n;
      b.dataset.id = a.ids[0];
      b.append(iconEl(idDe(a), costat(a)));
      if (ambPunts(a)) b.append(punts(a.lvl));
      anell(b, a);
      b.addEventListener('click', () => {
        A.play('tab');
        sel = sel === a ? null : a;
        pinta();
      });
      teus.append(b);
    });
    peu.textContent = '';
    if (sel) {
      const n = X.valor(s, sel);
      const b = button(T('Ven {x}', { x: nomDe(sel) }), () => {
        if (!pots() || !X.ven(s, sel)) return;
        A.play('coin');
        sel = null;
        pinta();
      }, 'fluix canvi ven');
      const p = el('span', 'preu');
      p.append(el('b', null, `+${n}`), iconEl('coin', 17));
      b.append(p);
      peu.append(b);
    } else peu.append(el('span', null, 'Toca’n un per vendre’l'));
    encabeix(body, ['estret', 'curt', 'minim']); // el botó de seguir, sempre a la vista
  };
  const surt = () => {
    escolta(null);
    close(true);
    onSurt();
  };
  pinta();
  body.append(cap, taula, teus, peu, button('Segueix', surt));
  show(body, 'rapid mercat').back = surt;
  encabeix(body, ['estret', 'curt', 'minim']);
  escolta((e) => {
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i >= 0 && taula.children[i]) taula.children[i].click();
    else if (e.key === 'Enter' || e.key === 'Escape') surt();
  });
}
const MOTIU = { vida: 'Ja tens tota la vida.', perdut: 'Ja no el portes.' };
// El que ja s'ha comprat, com ha quedat
function venut(o, s) {
  const a = s.slots.find((x) => x.ids[0] === o.id);
  const c = cosa({ name: put(nomDe(a || { ids: [o.id] })), icon: a ? idDe(a) : o.id, desc: nivellEl(o) });
  c.dataset.id = o.id;
  return c;
}
// Una cosa del mercader que no és cap artefacte
function cosa(q) {
  const c = el('button', 'carta eix');
  c.type = 'button';
  frame(c, { fill: '#201f26', inner: LINIA.nou, marc: 'ferro', seed: hash(q.name) });
  const ic = el('div', 'ic');
  ic.append(iconEl(q.icon, 46));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', q.name), el('div', 'desc', q.desc));
  c.append(ic, tx);
  return c;
}

// Un fanal encès: es poden fondre dos artefactes a nivell 3. Primer es proposa la millor parella; se'n pot triar una altra.
export function fornal({ s, premi, parelles, onFuse, onSkip, mostra = null }) {
  const { slots } = s;
  const body = el('div', 'cos eixam-fornal');
  body.append(el('h2', 'titol', 'Fanal encès'));
  if (premi) {
    const p = el('p', 'sub premi-fanal');
    for (const id of premi.icones) p.append(iconEl(id, 22));
    p.append(el('span', null, premi.text));
    body.append(p);
  }
  body.append(el('p', 'sub', 'Amb la seva llum, dos artefactes de nivell 3 es fonen i en surt un de nou.'));
  let sel = [parelles[0].i, parelles[0].j];
  let done = false;
  const armed = performance.now() + 350;
  // Només els que es poden fondre: com més n'hi ha, més petits
  const pot = (a) => isMax(a) && !fos(a);
  const quants = slots.filter(pot).length;
  const costat = quants > 14 ? 23 : quants > 6 ? 28 : 34;
  const row = el('div', 'gresol');
  row.style.setProperty('--m', Math.round((47 * costat) / 34));
  const card = el('div', 'carta eix resultat');
  frame(card, { fill: '#241d1c', inner: LINIA.fos, marc: 'trena', seed: 61 });
  const cos = el('div', 'dins');
  card.append(cos);
  const go = button('Fon-los', () => {
    const f = actual();
    if (done || !f || performance.now() < armed) return;
    done = true;
    escolta(null);
    close(true);
    onFuse(f);
  }, 'baixa');
  const actual = () => parelles.find((f) => sel.includes(f.i) && sel.includes(f.j));
  const pinta = () => {
    row.textContent = '';
    slots.forEach((a, i) => {
      if (!pot(a)) return;
      const b = el('button', `lloc pot${sel.includes(i) ? ' triat' : ''}`);
      b.type = 'button';
      b.append(iconEl(a.ids[0], costat));
      if (ambPunts(a)) b.append(punts(a.lvl));
      else if (a.mes) b.append(el('b', 'mes', String(PU.nivell(a))));
      b.addEventListener('click', () => {
        A.play('tab');
        if (sel.includes(i)) sel = sel.filter((x) => x !== i);
        else sel = [...sel.slice(-1), i];
        pinta();
      });
      row.append(b);
    });
    cos.textContent = '';
    const f = actual();
    go.classList.toggle('no-pot', !f);
    if (!f) {
      cos.append(el('div', 'tx', 'Tria’n dos.'));
      return;
    }
    const [a, b] = [slots[f.i], slots[f.j]];
    const ids = f.own ? [f.own] : f.ids;
    const nou = { ids, lvl: MAX_LVL, own: !!f.own, mes: (a.mes || 0) + (b.mes || 0), m: PU.hereta(f.own, [a, b]) }; // el que en sortirà
    const ambMostra = mostra && ataca(ids); // dos talismans no ataquen: no hi ha res per veure
    card.classList.toggle('amb-mostra', !!ambMostra);
    card.classList.toggle('dalt', !!ambMostra);
    const ic = el('div', 'ic');
    if (!ambMostra) ic.append(iconEl(idDe(nou), 66));
    const tx = el('div', 'tx');
    const rar = el('div', 'rar');
    rar.append(el('span', 'que', f.own ? 'Gran fusió' : 'Fusió'), ...menesEl(ids));
    tx.append(el('div', 'nom', put(nomDe(nou))), rar, el('div', 'desc', put(descDe(nou))));
    const casa = casaEl(nou);
    if (casa) tx.append(casa);
    tx.append(xifresEl(s, nou, { max: 3 }));
    const e = ambMostra && mostraEl(ids, nou);
    cos.append(e || ic, tx);
    encabeix(body, ['estret', 'curt']); // abans d'engegar: la finestreta pren la mida que li toca
    if (e && cos.isConnected) e.engega(mostra);
  };
  pinta();
  body.append(row, card, go, button('Ara no', () => {
    if (done || performance.now() < armed) return;
    done = true;
    escolta(null);
    close(true);
    onSkip();
  }, 'fluix'));
  show(body, 'rapid');
  encabeix(body, ['estret', 'curt']);
  engega(body, mostra);
  escolta((e) => {
    if (e.key === 'Enter') go.click();
  });
}

// El receptari té tres apartats. Les fusions: a dalt, els trenta-dos artefactes. Sense triar-ne cap, hi ha les setze grans fusions i els artefactes que
// encara són tancats; en triar-ne un, què fa i què en surt en fondre'l amb cada un dels altres. De les que falten per fer se'n veu l'ombra i de què
// surten, i prou. Tocar la targeta d'una fusió la marca, i els seus dos artefactes surten més sovint (vegeu `possibles` a eixam.js). Les reaccions:
// totes les parelles de menes; tocar una mena n'ensenya les seves i quins artefactes en fan. I les troballes, per raresa.
let apartat = 'fusions';
const TOTS = Object.keys(ARTEFACTES);
const seccio = (text, L, quants) => {
  const t = el('h3', 'seccio', text);
  if (L) t.append(el('span', null, `${L.filter(quants).length}/${L.length}`));
  return t;
};
// mostra: qui fa les finestretes on es veu en acció cada fusió i cada reacció descoberta (vegeu eixam-joc.js)
export function receptari({ save, onMarca, onClose, obre = null, mostra = null }) {
  const body = el('div', 'cos llista receptari');
  const list = el('div', 'rotlle');
  const sub = el('p', 'sub');
  const subs = el('div', 'subpestanyes');
  if (obre) apartat = obre;
  let triat = null; // l'artefacte que es mira, a les fusions,
  let mirada = null; // i la fusió
  let mena = null; // la que es mira, a les reaccions
  const vives = {}; // les finestretes: es guarden, que en tocar una targeta no tornin a començar
  const viu = (id, fes) => (vives[id] ||= fes());
  const cartaFusio = (id) => {
    const gran = !!RECEPTES[id];
    const a = { ids: gran ? [id] : parts(id), lvl: MAX_LVL, own: gran };
    const vista = PROESA.feta(save, id);
    const pot = PROESA.possible(save, id);
    const on = save.crida === id;
    const viva = !!(mostra && vista && ataca(a.ids));
    const c = el(pot ? 'button' : 'div', `carta eix recepta${viva ? ' amb-mostra' : ''}${vista ? '' : ' oculta'}${on ? ' marcada' : ''}${pot ? '' : ' tancada'}`);
    if (pot) {
      c.type = 'button';
      c.setAttribute('aria-pressed', String(on));
    }
    c.dataset.id = id;
    frame(c, { fill: on ? '#2a2418' : '#201f26', inner: on ? '#c9963a' : vista ? LINIA.fos : LINIA.nou, marc: vista ? 'trena' : on ? 'or' : null, seed: hash(id) });
    const ic = viva ? viu(id, () => mostraEl(a.ids, a)) : el('div', 'ic');
    if (!viva) ic.append(iconEl(id, gran ? 48 : 60));
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', vista ? put(nomDe(a)) : 'Per descobrir'));
    if (vista) {
      const rar = el('div', 'rar');
      if (triat) rar.append(el('span', 'que', gran ? 'Gran fusió' : 'Fusió'));
      rar.append(...menesEl(a.ids));
      if (rar.children.length) tx.append(rar);
      tx.append(el('div', 'desc', put(descDe(a))));
    }
    const de = el('div', 'conj parts');
    fetaDe(id).forEach((art, i) => {
      if (i) de.append(el('i', null, '+'));
      const tancat = !PROESA.obert(save, art);
      const p = el('span', tancat ? 'tancat' : '');
      p.append(iconEl(tancat ? 'lock' : art, 20), el('span', null, ARTEFACTES[art].name));
      de.append(p);
    });
    tx.append(de);
    if (on) tx.append(el('div', 'conj crida', 'Marcada: surt més sovint'));
    c.append(ic, tx);
    if (pot) c.addEventListener('click', () => {
      PROESA.marca(save, id);
      A.play('tab');
      onMarca();
      pinta();
    });
    return c;
  };
  const cartaArtefacte = (art) => {
    const a = ARTEFACTES[art];
    const tancat = !PROESA.obert(save, art);
    const viva = !!(mostra && !tancat && ataca([art]));
    const c = el('div', `carta eix recepta${viva ? ' amb-mostra' : ''}${tancat ? ' oculta per-obrir' : ''}`);
    c.dataset.id = art;
    frame(c, { fill: tancat ? '#1b1a20' : '#201f26', inner: LINIA.nou, marc: tancat ? null : 'ferro', seed: hash(art) });
    const ic = viva ? viu(art, () => mostraEl([art], { ids: [art], lvl: MAX_LVL, own: false })) : el('div', 'ic');
    if (!viva) ic.append(iconEl(art, tancat ? 44 : 54));
    const tx = el('div', 'tx');
    const rar = el('div', 'rar');
    rar.append(...menesEl([art]));
    tx.append(el('div', 'nom', a.name));
    if (rar.children.length) tx.append(rar);
    tx.append(el('div', 'desc', a.desc));
    if (tancat) {
      const p = PROESES[PROESA.quiObre(art)];
      tx.append(el('div', 'conj com', T(p.desc, { n: p.n, cops: p.cops })));
    }
    c.append(ic, tx);
    return c;
  };
  const fusions = () => {
    const row = el('div', 'tria-art');
    for (const art of TOTS) {
      const b = el('button', `${triat === art ? 'actiu' : ''}${PROESA.obert(save, art) ? '' : ' tancat'}`);
      b.type = 'button';
      b.dataset.art = art;
      b.style.setProperty('--c', colorFos(art));
      b.setAttribute('aria-label', tr(ARTEFACTES[art].name));
      b.setAttribute('aria-pressed', String(triat === art));
      b.append(iconEl(art, 30));
      b.addEventListener('click', () => {
        triat = triat === art ? null : art;
        mirada = null;
        A.play('tab');
        pinta();
        list.scrollTop = 0;
      });
      row.append(b);
    }
    list.append(row);
    if (triat) return void deTriat();
    const G = Object.keys(RECEPTES);
    list.append(seccio('Grans fusions', G, (id) => save.receptes[id]), el('p', 'sub', 'Toca’n una per marcar-la: els seus dos artefactes sortiran més sovint.'), ...G.map(cartaFusio));
    const falten = PROESA.TANCATS.filter((art) => !PROESA.obert(save, art));
    if (falten.length) list.append(seccio('Artefactes per obrir'), ...falten.map(cartaArtefacte));
  };
  // El que surt de fondre el triat amb cada un dels altres. La targeta de dalt es queda a la vista mentre es passen
  const deTriat = () => {
    const fixa = el('div', 'fixa');
    fixa.append(mirada ? cartaFusio(mirada) : cartaArtefacte(triat));
    const L = TOTS.filter((y) => y !== triat).map((y) => ({ y, id: queSurt(triat, y) })).sort((a, b) => !!RECEPTES[b.id] - !!RECEPTES[a.id]);
    const g = el('div', 'rajoles');
    for (const { y, id } of L) {
      const vista = PROESA.feta(save, id);
      const gran = !!RECEPTES[id];
      const b = el('button', `rajola${vista ? '' : ' oculta'}${gran ? ' gran' : ''}${mirada === id ? ' actiu' : ''}${save.crida === id ? ' marcada' : ''}`);
      b.type = 'button';
      b.dataset.id = id;
      b.append(iconEl(id, 52), el('span', null, vista ? put(nomDe({ ids: gran ? [id] : parts(id) })) : ARTEFACTES[y].name));
      b.addEventListener('click', () => {
        mirada = mirada === id ? null : id;
        A.play('tab');
        fixa.textContent = '';
        fixa.append(mirada ? cartaFusio(mirada) : cartaArtefacte(triat));
        for (const o of g.children) o.classList.toggle('actiu', o.dataset.id === mirada);
        engega(fixa, mostra);
      });
      g.append(b);
    }
    list.append(fixa, seccio('Es fon amb', L, (o) => PROESA.feta(save, o.id)), g);
  };
  const reaccions = () => {
    // Les set menes: tocar-ne una deixa només les seves
    const row = el('div', 'menes');
    for (const m in MENES) {
      const b = menaEl(m, MENES[m].name, 30);
      const c = el('button', `tria-mena${mena === m ? ' actiu' : ''}`);
      c.type = 'button';
      c.dataset.mena = m;
      c.style.setProperty('--c', MENES[m].color);
      c.setAttribute('aria-pressed', String(mena === m));
      c.append(b);
      c.addEventListener('click', () => {
        mena = mena === m ? null : m;
        A.play('tab');
        pinta();
      });
      row.append(c);
    }
    list.append(row);
    if (mena) {
      const qui = el('div', 'qui-fa');
      const t = T('Atacs de {x}:', { x: tr(MENES[mena].name).toLowerCase() });
      qui.append(el('span', null, put(t[0].toUpperCase() + t.slice(1))));
      for (const id in ARTEFACTES) if (ARTEFACTES[id].mena === mena) {
        const i = iconEl(id, 30);
        i.title = tr(ARTEFACTES[id].name);
        if (!PROESA.obert(save, id)) i.classList.add('tancat');
        qui.append(i);
      }
      list.append(qui);
    }
    // Primer, les que ja s'han vist
    const L = Object.keys(REACCIONS).filter((id) => !mena || REACCIONS[id].de.includes(mena));
    for (const id of L.sort((a, b) => !save.reaccions[a] - !save.reaccions[b])) {
      const r = REACCIONS[id];
      const vista = !!save.reaccions[id];
      const viva = !!(mostra && vista);
      const c = el('div', `carta eix recepta de-reaccio${viva ? ' amb-mostra' : ''}${vista ? '' : ' oculta'}`);
      c.dataset.id = id;
      frame(c, { fill: '#201f26', inner: vista ? MENES[r.de[0]].color : LINIA.nou, marc: vista ? 'ferro' : null, seed: hash(id) });
      const a = viva && perReaccio(id);
      const ic = viva ? viu(id, () => mostraEl(a.ids, a, r.de.map((m) => MENES[m].icon))) : el('div', 'ic doble');
      if (!viva) ic.append(...r.de.map((m) => iconEl(MENES[m].icon, 36)));
      const tx = el('div', 'tx');
      const nom = el('div', 'nom', vista ? null : 'Per descobrir');
      if (vista) nom.append(reaccioEl(id));
      tx.append(nom);
      if (vista) tx.append(el('div', 'desc', r.desc));
      const de = el('div', 'conj parts');
      r.de.forEach((m, i) => {
        if (i) de.append(el('i', null, '+'));
        de.append(menaEl(m, MENES[m].name, 0));
      });
      tx.append(de);
      c.append(ic, tx);
      list.append(c);
    }
  };
  const troballes = () => {
    RARESES.forEach((r, q) => {
      const L = TROB_IDS.filter((id) => TROBALLES[id].rar === q).sort((a, b) => !save.trob[a] - !save.trob[b]);
      const t = el('h3', 'seccio de-raresa', PLURAL[q]);
      t.style.setProperty('--c', r.color);
      t.append(el('span', null, `${L.filter((id) => save.trob[id]).length}/${L.length}`));
      list.append(t);
      for (const id of L) list.append(cartaTroballa(id, save.trob[id] ? 1 : 0));
    });
  };
  // Les ultis: les que ja s'han triat alguna vegada, en acció; de les tancades, què cal fer per obrir-les
  const ultis = () => {
    for (const id of Object.keys(ULTIS).sort((a, b) => !save.ultis[a] - !save.ultis[b])) {
      const d = ULTIS[id];
      const tancat = !PROESA.obert(save, id);
      const viva = !!(mostra && save.ultis[id]);
      const c = el('div', `carta eix ulti recepta${viva ? ' amb-mostra' : ''}${tancat ? ' oculta per-obrir' : save.ultis[id] ? '' : ' per-provar'}`);
      c.dataset.id = id;
      c.style.setProperty('--c', colorDe(id));
      frame(c, { fill: tancat ? '#1b1a20' : '#221d27', inner: save.ultis[id] ? colorDe(id) : LINIA.nou, marc: save.ultis[id] ? 'or' : tancat ? null : 'ferro', seed: hash(id) });
      const ic = el('div', 'ic');
      ic.append(iconEl(d.icon, 54));
      const tx = el('div', 'tx');
      tx.append(el('div', 'nom', d.name));
      if (d.mena) {
        const rar = el('div', 'rar');
        rar.append(menaEl(d.mena));
        tx.append(rar);
      }
      tx.append(el('div', 'desc', d.desc));
      if (tancat) {
        const q = PROESA.quiObre(id);
        const p = PROESES[q];
        tx.append(el('div', 'conj com', put(`${T(p.desc, { n: num(p.n) })} ·\u00a0${num(Math.min(p.n, PROESA.quant(save, q)))}/${num(p.n)}`)));
      }
      const peu = el('div', 'dins');
      peu.append(ic, tx);
      if (viva) c.append(viu(id, () => mostraUlti({ id, lvl: 1 })));
      c.append(peu);
      list.append(c);
    }
  };
  const pinta = () => {
    const U = [PROESA.triades(save), Object.keys(ULTIS).length];
    const F = [PROESA.parelles(save), PROESA.PARELLES];
    const R = [PROESA.vistes(save), Object.keys(REACCIONS).length];
    const O = [PROESA.trobades(save), TROB_IDS.length];
    subs.textContent = '';
    for (const [k, label, n] of [['fusions', 'Fusions', F], ['reaccions', 'Reaccions', R], ['troballes', 'Troballes', O], ['ultis', 'Ultis', U]]) {
      const b = el('button', `sub${apartat === k ? ' actiu' : ''}`);
      b.type = 'button';
      b.dataset.sub = k;
      b.append(el('span', null, label), el('b', null, n.join('/')));
      b.addEventListener('click', () => {
        if (apartat === k) return;
        apartat = k;
        A.play('tab');
        pinta();
        list.scrollTop = 0;
      });
      subs.append(b);
    }
    sub.textContent = tr({
      fusions: 'Tria un artefacte per veure què en surt en fondre’l amb cada un dels altres.',
      reaccions: 'El primer cop marca l’enemic. Si després el toca un atac d’una altra mena, tots dos reaccionen.',
      troballes: 'Surten dels cofres del camp i es queden tota la partida. Si en trobes una de repetida, suma.',
      ultis: 'El primer enemic fort de cada mapa en deixa una per triar.',
    }[apartat]);
    const on = list.scrollTop;
    list.textContent = '';
    ({ fusions, reaccions, troballes, ultis })[apartat]();
    list.scrollTop = on;
    if (list.isConnected) engega(list, mostra);
  };
  pinta();
  body.append(el('h2', 'titol', 'Receptari'), subs, sub, list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc ple').back = tanca;
  engega(list, mostra);
}

// La targeta d'una troballa. n: quantes se'n porten (o 0, si encara no s'ha descobert)
const PLURAL = ['Comunes', 'Poc comunes', 'Rares', 'Llegendàries'];
function cartaTroballa(id, n, amb = false) {
  const d = TROBALLES[id];
  const c = el('div', `carta eix recepta de-troballa${n ? '' : ' oculta'}`);
  c.dataset.id = id;
  c.style.setProperty('--c', raresaDe(id).color);
  frame(c, { fill: '#201f26', inner: n ? raresaDe(id).color : LINIA.nou, seed: hash(id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(iconaDe(id), 38));
  const tx = el('div', 'tx');
  const nom = el('div', 'nom', n ? d.name : 'Per descobrir');
  if (amb && n > 1) nom.append(el('b', null, ` ×${n}`));
  tx.append(nom);
  if (n) {
    const desc = el('div', 'desc');
    const [a, b] = tr(d.desc).split('{x}');
    desc.append(a);
    if (b != null) desc.append(el('b', null, num(xifra(id, n))), b);
    tx.append(desc);
  }
  c.append(ic, tx);
  return c;
}

// Qui ha fet el mal, de més a menys, amb una barra per a cada un. max: quants se n'ensenyen; la resta va tota junta
const perCent = (k) => (k > 0 && k < 0.01 ? '<1 %' : T('{n} %', { n: Math.round(k * 100) }));
export function quiPica(s, max = 6) {
  const L = repartiment(s);
  if (!L.length) return null;
  const e = el('div', 'qui-pica');
  e.append(el('h3', 'seccio', 'Qui ha fet el mal'));
  const surt = L.slice(0, L.length > max ? max - 1 : max);
  const resta = L.slice(surt.length).reduce((t, o) => t + o.part, 0);
  for (const o of [...surt, ...(resta > 0 ? [{ name: 'La resta', part: resta, color: '#8d8894' }] : [])]) {
    const f = el('div', 'fila-mal');
    f.style.setProperty('--c', o.color);
    f.style.setProperty('--k', (o.part / L[0].part).toFixed(3));
    const ic = el('span', 'ic');
    if (o.icon) ic.append(iconEl(o.icon, 20));
    f.append(ic, o.reaccio ? reaccioEl(o.reaccio, 'span') : el('span', 'nom-mal', o.name), el('i'), el('b', null, perCent(o.part)));
    e.append(f);
  }
  return e;
}

// El que portes, un per un (des de la pausa)
export function llista({ s, onClose, mostra = null }) {
  const { slots, tro } = s;
  const body = el('div', 'cos llista eixam-llista');
  body.append(el('h2', 'titol', tro && tro.total ? 'Artefactes i troballes' : 'Artefactes'));
  const list = el('div', 'rotlle');
  const mal = quiPica(s, 8);
  if (mal) list.append(mal);
  for (const a of slots) {
    const id = idDe(a);
    const viva = mostra && ataca(a.ids);
    const c = el('div', `carta eix${viva ? ' amb-mostra' : ''}`);
    c.dataset.id = id;
    frame(c, { fill: '#201f26', inner: fos(a) ? LINIA.fos : LINIA.nou, marc: fos(a) ? 'trena' : MARC[a.lvl], seed: hash(id) });
    const ic = viva ? mostraEl(a.ids, { ids: a.ids, lvl: a.lvl, own: a.own, mes: a.mes || 0, m: a.m || {} }) : el('div', 'ic');
    if (!viva) ic.append(iconEl(id, a.ids.length > 1 ? 52 : 42));
    const tx = el('div', 'tx');
    const rar = el('div', 'rar');
    rar.append(el('span', 'que', nivellEl(a)));
    if (ambPunts(a)) rar.append(punts(a.lvl));
    else if (fos(a)) rar.append(el('span', null, a.own ? 'Gran fusió' : 'Fusió'));
    rar.append(...menesEl(a.ids));
    tx.append(el('div', 'nom', put(nomDe(a))), rar, el('div', 'desc', put(descDe(a))));
    const casa = casaEl(a);
    if (casa) tx.append(casa);
    tx.append(xifresEl(s, a, { max: a.ids.length > 1 ? 4 : 6 }));
    const p = !fos(a) && parella(slots, a.ids[0]);
    if (p) tx.append(p);
    c.append(ic, tx);
    list.append(c);
  }
  if (tro && tro.total) {
    const t = el('h3', 'seccio', 'Troballes');
    t.append(el('span', null, String(tro.total)));
    list.append(t);
    for (const id of [...tro.ordre].sort((a, b) => TROBALLES[b].rar - TROBALLES[a].rar)) list.append(cartaTroballa(id, tro.n[id], true));
  }
  if (s.eq) list.append(el('h3', 'seccio', 'Equip'), trets(s.eq.de));
  body.append(list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc').back = tanca;
  engega(list, mostra);
}
