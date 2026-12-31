// ui.js — panells per sobre del joc (HTML), amb marcs dibuixats a tinta.
import { shape, rng } from './ink.js';
import { icon, fullsDe } from './icons.js';
import { FORA, marcAPunt, pintaMarc } from './marcs.js';
import { pintaCara } from './cares.js';
import { RELIC, RELICS, FUSIONS, SETS, fusionOf, rarityOf, setCounts, setGain, setState } from './relics.js';
import { SPRITES } from './art.js';
import { quanHiSiguin } from './imatges.js';
import { HEROES, VERSION } from './data.js';
import * as META from './meta.js';
import { refes } from './monedes.js';
import * as PANELL from './panells.js';
import { DUNGEONS, ARMES, RULES, TROBADES, TRACTES } from './run.js';
import * as CODEX from './codex.js';
import { gains, rarDe } from './herois.js';
import { potMillorar, perPujar } from './equip.js';
import { millores } from './millores-panell.js';
import * as EQUIP from './equip-panell.js';
import * as HEROIS from './herois-panell.js';
import { mapes } from './mapes-panell.js';
import { masmorres } from './masmorra-panell.js';
import { arena } from './arena-panell.js';
import { ranquing } from './rang-panell.js';
import { compte, amics } from './compte-panell.js';
import * as COMPTE from './compte.js';
import * as ARENA from './arena.js';
import * as MAS from './masmorra.js';
import { missions, passi } from './missions-panell.js';
import { tira } from './guia-panell.js';
import { assistencia } from './assistencia-panell.js';
import * as ASSIST from './assistencia.js';
import { baner, temporada } from './temporada-panell.js';
import * as TEMPORADA from './temporada.js';
import * as MIS from './missions.js';
import * as ASSOL from './assoliments.js';
import { corb, guardiola } from './corb-panell.js';
import * as CORB from './corb.js';
import { alReceptari } from './proeses.js';
import { botiga, avisBotiga } from './botiga-panell.js';
import { algunPerCobrar } from './mapes.js';
import { capsalera, aconseguits } from './monedes-panell.js';
import * as A from './audio.js';
import { T, tr, put, LANGS, getLang } from './i18n.js';
import { SIZES } from './acces.js';
import { QUALITATS } from './qualitat.js';

export const RAR_LINE = ['#4a4750', '#5d5963', '#2f8fa0', '#b98a2c', '#c9613a'];
const CURSE_LINE = '#7d4fc2';
export const root = () => document.getElementById('ui');
const unit = () => (document.getElementById('app').clientWidth || 360) / 360;
const dprOf = () => Math.min(window.devicePixelRatio || 1, 3);
export const midaPx = (n) => Math.max(1, Math.round(n * unit() * dprOf())); // unitats de pantalla → píxels d'un llenç
let current = null;

// El signe de percentatge no se separa mai del seu número en canviar de línia
const junt = (t) => (typeof t === 'string' ? t.replace(/(\d) %/g, '$1\u00a0%') : t);

export const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = junt(tr(text));
  return e;
};

export const hash = (str) => {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 9973;
  return h + 1;
};

// Rectangle fet a mà: cantonades tallades i costats una mica guerxos
function rough(W, H, inset, seed, cut = 2.2) {
  const R = rng(seed);
  const j = (k = 1) => (R() - 0.5) * 0.4 * k;
  const a = inset;
  const b = W - inset;
  const c = H - inset;
  return [
    [a + cut + j(), a + j(), 1], [W / 2 + j(6), a + j(0.5)], [b - cut + j(), a + j(), 1],
    [b + j(), a + cut + j(), 1], [b + j(0.5), H / 2 + j(6)], [b + j(), c - cut + j(), 1],
    [b - cut + j(), c + j(), 1], [W / 2 + j(6), c + j(0.5)], [a + cut + j(), c + j(), 1],
    [a + j(), c - cut + j(), 1], [a + j(0.5), H / 2 + j(6)], [a + j(), a + cut + j(), 1],
  ];
}

// `o.fill`: null si no n'ha de tenir. `o.marc`: un marc pintat (marcs.js) en lloc del de tinta; el llenç és una mica més gros que la targeta, perquè en sobresurt
function drawFrame(cv, w, h, o) {
  const dpr = dprOf();
  // píxels de pantalla per unitat de tinta. En una caixa petita la vora s'aprima, perquè el filet no es mengi el lloc del que hi ha a dins
  const prim = o.marc ? 1 : Math.max(0.68, Math.min(1, Math.min(w, h) / unit() / 54));
  const k = unit() * (o.k || 2.3) * prim;
  const f = o.marc ? FORA * unit() : 0;
  cv.width = Math.max(1, Math.round((w + 2 * f) * dpr));
  cv.height = Math.max(1, Math.round((h + 2 * f) * dpr));
  if (o.inner !== false && !o.marc) cv.fil = (3.4 * k) / unit(); // on és el filet, en unitats de pantalla: tools/repassa.cjs hi mira que res no el toqui
  const c = cv.getContext('2d');
  c.setTransform(dpr * k, 0, 0, dpr * k, f * dpr, f * dpr);
  const W = w / k;
  const H = h / k;
  const seed = o.seed || 3;
  const edge = rough(W, H, 1.3, seed);
  // Fons pla amb una ombra molt suau, vora fina i un filet interior
  if (o.fill !== null) shape(c, edge, { fill: o.fill || '#17161b', line: 0, seed, shade: o.shade ?? 0.22, light: o.light ?? 0.03, hatch: 0 });
  if (o.marc && marcAPunt()) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    pintaMarc(c, o.marc, cv.width, cv.height, unit() * dpr);
    return;
  }
  shape(c, edge, { fill: null, line: ((o.line ?? 1.25) * 0.5) / Math.sqrt(prim), seed, stroke: o.stroke, amp: 0.06 });
  if (o.inner !== false) shape(c, rough(W, H, 3.4, seed + 7, 1.6), { fill: null, line: 0.26 / Math.sqrt(prim), seed: seed + 7, stroke: o.inner || RAR_LINE[0], amp: 0.05 });
}

// Posa un marc de fons a un element (es redibuixa si canvia de mida)
export function frame(node, o = {}) {
  const cv = el('canvas', 'marc');
  if (o.marc) cv.style.cssText = `inset: calc(var(--u) * ${-FORA}); width: calc(100% + var(--u) * ${2 * FORA}); height: calc(100% + var(--u) * ${2 * FORA})`;
  node.prepend(cv);
  const seed = o.seed || 1 + Math.floor(Math.random() * 900);
  let last = '';
  const paint = () => {
    const w = node.clientWidth;
    const h = node.clientHeight;
    const mida = `${w}x${h}${o.marc && marcAPunt() ? 'p' : ''}`;
    if (!w || !h || last === mida) return;
    last = mida;
    drawFrame(cv, w, h, { ...o, seed });
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(node);
  requestAnimationFrame(paint);
  if (o.marc && !marcAPunt()) quanHiSiguin(['marcs'], paint); // mentre no arriba, un marc senzill
  return node;
}

// Icona de tinta com a element; `size` en unitats de pantalla (360 = amplada del joc)
export function iconEl(name, size) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  quanHiSiguin(fullsDe(name), () => cv.getContext('2d').drawImage(icon(name, px), 0, 0), cv);
  return cv;
}

// El títol d'un apartat dins d'una llista
export const seccio = (title, sub) => {
  const s = el('div', 'seccio');
  s.append(el('h3', null, title), el('p', 'sub', sub));
  return s;
};

// La cara d'un personatge o d'un heroi, dins del seu anell (vegeu cares.js); `size` en unitats de pantalla
export function caraEl(id, size, anell) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona cara');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  quanHiSiguin(['cares'], () => pintaCara(cv.getContext('2d'), id, 0, 0, px, anell), cv);
  return cv;
}

// Les troballes de l'Eixam, [icona, quantes], amb el número a sobre quan n'hi ha més d'una
export const trobEl = (L, size = 22) => L.map(([ic, n]) => {
  const e = el('span', 'trob-ic');
  e.append(iconEl(ic, size));
  if (n > 1) e.append(el('b', null, String(n)));
  return e;
});

export function button(text, onClick, cls = '', marc = null) {
  const b = el('button', `boto ${cls}`);
  b.type = 'button';
  b.append(el('span', null, text));
  frame(b, marc ? { k: 2, ...marc } : cls.includes('fluix') ? { fill: '#24232a', inner: false, line: 1, brush: 5, k: 2 } : { fill: '#474246', inner: '#a89f94', line: 1.5, shade: 0.2, light: 0.05, k: 2 });
  b.addEventListener('click', (e) => {
    A.play('tap');
    onClick(e);
  });
  return b;
}

export function show(body, cls = '') {
  close(true);
  const veil = el('div', `vel ${cls}`);
  veil.append(body);
  root().append(veil);
  void veil.offsetWidth; // força el càlcul d'estil perquè la transició arrenqui ara mateix
  veil.classList.add('on');
  current = veil;
  return veil;
}

export function close(now = false) {
  const v = current;
  if (!v) return;
  current = null;
  if (now) {
    v.remove();
    return;
  }
  v.classList.remove('on');
  v.style.pointerEvents = 'none';
  setTimeout(() => v.remove(), 220);
}

export const isOpen = () => !!current;

// Botó «enrere» del telèfon: tanca el que es pugui tancar. Retorna true si ja ha fet alguna cosa
// (o si hi ha un panell que no es pot saltar) i false si no hi havia res obert.
export function back() {
  if (current) {
    if (current.back) {
      A.play('tap');
      current.back();
    }
    return true;
  }
  if (camp && camp.tab && !camp.leaving) {
    A.play('tab');
    if (!camp.feina) camp.tab = null;
    camp.feina = null; // el que s'estava fent a la pestanya d'equip (vegeu equip-panell.js)
    hubRefresh();
    return true;
  }
  return false;
}

// La línia de sota de la targeta: amb què lliga la relíquia. Una de sola, la que més importa ara:
// si es fon, si activa un conjunt, si s'acosta a una fusió o, si no, de quin conjunt és.
// Sense `owned` (a les llistes) diu el conjunt i la parella.
function setLine(node, r, owned) {
  node.className = 'conj';
  const f = fusionOf(r.id, owned || []);
  const v = f && { x: tr(f.with.name), y: tr(f.into.name) };
  const name = r.set ? SETS[r.set].name : '';
  if (!owned || owned.includes(r.id)) {
    node.textContent = [tr(name), f ? T('Es pot fondre amb {x}', v) : ''].filter(Boolean).join(' · ');
    return;
  }
  const gain = setGain(owned, r.id);
  const have = r.set ? setCounts(owned)[r.set] || 0 : 0;
  if (r.level === 2 && f && f.has === 2) {
    node.classList.add('on');
    node.textContent = T('Es fon amb {x}: {y}', v);
  } else if (gain) {
    node.classList.add('on');
    node.textContent = T('Activa el {name}: {text}', { name: getLang() === 'ca' ? name.replace(/^C/, 'c') : name, text: gain.text });
  } else if (f && f.has) {
    node.classList.add('prop');
    node.textContent = T('Totes dues a nivell 2 es fonen: {y}', v);
  } else if (name) node.textContent = have ? T('{name} · ja en portes {n}', { name, n: have }) : name;
  else node.textContent = f ? T('Es pot fondre amb {x}', v) : '';
}

// L'avís d'una fusió: les dues relíquies s'ajunten i en surt la nova. No atura el joc.
export function fused(f) {
  const old = document.querySelector('.fusio');
  if (old) old.remove();
  const box = el('div', `fusio${document.querySelector('.vel.on') ? ' amb-vel' : ''}`); // amb un plafó obert, el que hi ha a sota s'enfosqueix
  const row = el('div', 'peces');
  row.append(iconEl(`${f.from[0]}+`, 44), iconEl(f.id, 84), iconEl(`${f.from[1]}+`, 44));
  box.append(el('div', 'rar', 'Fusió'), row, el('div', 'nom', f.name), el('div', 'desc', f.desc));
  document.body.append(box);
  A.play('relic');
  setTimeout(() => box.remove(), 3800);
}

// El marc d'una relíquia diu què és: ferro, esmalt, or i coure per raresa; espines si és maleïda, i trena si és una fusió
const marcDe = (r) => (r.curse ? 'espines' : r.from ? 'trena' : ['ferro', 'ferro', 'esmalt', 'or', 'coure'][r.rar || 0]);

function relicCard(r, right = null, owned = null) {
  const c = el('button', `carta r${r.rar || 0}${r.curse ? ' maleida' : ''}`);
  c.type = 'button';
  frame(c, { fill: r.curse ? '#221d2b' : '#201f26', inner: r.curse ? CURSE_LINE : RAR_LINE[r.rar || 0], marc: marcDe(r), seed: hash(r.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(r.icon || r.id, 50));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', r.name));
  if (r.rar) tx.append(el('div', 'rar', r.level === 2 ? T('{rar} · nivell 2', { rar: tr(rarityOf(r)) }) : rarityOf(r)));
  tx.append(el('div', 'desc', r.desc));
  if (r.set || fusionOf(r.id)) {
    c.conj = el('div', 'conj');
    setLine(c.conj, r, owned);
    tx.append(c.conj);
  }
  c.append(ic, tx);
  if (right) c.append(right);
  return c;
}

// Tria una relíquia d'entre unes quantes
export function relicChoice({ title = 'Tria una relíquia', sub = 'Només te’n pots endur una.', relics, owned = [], skip = 0, onPick, onSkip }) {
  const body = el('div', 'cos');
  body.append(el('h2', 'titol', title), el('p', 'sub', sub));
  let done = false;
  const armed = performance.now() + 350; // evita triar sense voler si el dit ja era a la pantalla
  relics.forEach((r, i) => {
    const c = relicCard(r, null, owned);
    c.style.setProperty('--i', i);
    c.addEventListener('click', () => {
      if (done || performance.now() < armed) return;
      done = true;
      A.play('tap');
      c.classList.add('triada');
      body.classList.add('fet');
      setTimeout(() => {
        close();
        onPick(r.id);
      }, 300);
    });
    body.append(c);
  });
  if (skip) {
    const b = button(T('Passa i queda’t {n} d’or', { n: skip }), () => {
      if (done || performance.now() < armed) return;
      done = true;
      close();
      if (onSkip) onSkip();
    }, 'fluix');
    body.append(b);
  }
  body.append(ownedRow(owned));
  show(body);
}

// Altar: dues ofrenes (més vida, millors relíquies) o passar de llarg. `offers`: [{ cost, luck, ok }]
export function altar({ offers, onPick, onSkip }) {
  const body = el('div', 'cos altar');
  body.append(el('h2', 'titol', 'Altar'), el('p', 'sub', 'Deixa-hi vida i emporta’t una relíquia.'));
  let done = false;
  const armed = performance.now() + 350;
  offers.forEach((a, i) => {
    const c = el('button', `carta ofrena${a.ok ? '' : ' car'}`);
    c.type = 'button';
    c.style.setProperty('--i', i);
    frame(c, { fill: '#201f26', inner: RAR_LINE[i ? 2 : 0], seed: 31 + i });
    const ic = el('div', 'ic cors');
    for (let k = 0; k < a.cost / 2; k++) ic.append(iconEl('heart', 26));
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', i ? 'Ofrena gran' : 'Ofrena petita'));
    tx.append(el('div', 'desc', T(i ? 'Deixa-hi {cors} i tria una relíquia. És molt més fàcil que en surtin de rares.' : 'Deixa-hi {cors} i tria una relíquia.', { cors: a.cost / 2 === 1 ? tr('un cor') : a.cost / 2 === 2 ? tr('dos cors') : T('{n} cors', { n: a.cost / 2 }) })));
    if (!a.ok) tx.append(el('div', 'rar', 'No tens prou vida'));
    c.append(ic, tx);
    c.addEventListener('click', () => {
      if (done || performance.now() < armed) return;
      if (!a.ok) {
        A.play('deny');
        c.classList.remove('no');
        void c.offsetWidth;
        c.classList.add('no');
        return;
      }
      done = true;
      A.play('tap');
      c.classList.add('triada');
      body.classList.add('fet');
      setTimeout(() => {
        close();
        onPick(a);
      }, 300);
    });
    body.append(c);
  });
  body.append(button('Passa de llarg', () => {
    if (done || performance.now() < armed) return;
    done = true;
    close();
    if (onSkip) onSkip();
  }, 'fluix'));
  show(body);
}

// Pacte de zona: abans de baixar, es pot acceptar una maledicció fins al cap a canvi de més botí.
// `zone`: on es baixa, amb l'article («al Pantà»). `offers`: [{ id, name, icon, curse, prize: { gold, granats } }]. `onPick(id)` rep null si es baixa sense pacte.
// `forced`: s'ha de triar per força (a Abisme)
export function pact({ zone, offers, onPick, forced = false }) {
  const body = el('div', 'cos altar pacte');
  body.append(el('h2', 'titol', 'Pacte'), el('p', 'sub', T(forced ? 'Per baixar {zona} n’has de signar un. Tu tries quin.' : 'Abans de baixar {zona}: una maledicció fins al cap, a canvi de més botí.', { zona: zone })));
  let done = false;
  const armed = performance.now() + 350;
  const end = (id) => {
    done = true;
    setTimeout(() => {
      close();
      onPick(id);
    }, id ? 300 : 0);
  };
  offers.forEach((p, i) => {
    const c = el('button', 'carta ofrena');
    c.type = 'button';
    c.dataset.pacte = p.id;
    c.style.setProperty('--i', i);
    frame(c, { fill: '#201f26', inner: '#7b5aa8', seed: 47 + i });
    const ic = el('div', 'ic');
    ic.append(iconEl(p.icon, 40));
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', p.name), el('div', 'desc', p.curse));
    tx.append(el('div', 'premi', p.prize.gold ? T('Quan caigui el cap: +{or} d’or, +{n} granats i un botí més rar', { or: p.prize.gold, n: p.prize.granats }) : T('Quan caigui el cap: +{n} granats', { n: p.prize.granats })));
    c.append(ic, tx);
    c.addEventListener('click', () => {
      if (done || performance.now() < armed) return;
      A.play('tap');
      c.classList.add('triada');
      body.classList.add('fet');
      end(p.id);
    });
    body.append(c);
  });
  if (!forced) body.append(button('Baixa sense pacte', () => {
    if (done || performance.now() < armed) return;
    end(null);
  }, 'fluix'));
  show(body);
}

// El que ja portes, per triar o comprar sabent amb què combina (buit si no portes res)
function ownedRow(ids, row = el('div', 'portes')) {
  row.textContent = '';
  row.hidden = !ids.length;
  if (ids.length) {
    row.append(el('span', null, 'Ja portes'));
    for (const id of ids.slice(-9)) row.append(iconEl(id, 22));
  }
  return row;
}

// Trobades: algú que no es vol barallar i proposa uns quants tractes (vegeu `dealsOf` a run.js)
function dealCard(d, tag, owned) {
  if (d.up) return relicCard(RELIC[`${d.up}+`], tag, owned);
  if (d.fuse) {
    const c = relicCard(RELIC[d.into], tag);
    const how = el('div', 'conj on');
    how.textContent = T('Fon {x} i {y}', { x: tr(RELIC[d.fuse[0]].name), y: tr(RELIC[d.fuse[1]].name) });
    c.querySelector('.tx').append(how);
    return c;
  }
  if (d.arma) return armaCard(d.arma, RULES.arma, tag);
  return relicCard({ id: d.id, ...TRACTES[d.id] }, tag);
}
// L'arma de l'Eriçó, amb els combats que li queden
function armaCard(id, left, right = null) {
  const c = relicCard({ id, icon: `a_${id}`, name: ARMES[id].name, desc: ARMES[id].desc }, right);
  c.querySelector('.nom').after(el('div', 'rar arma', left === 1 ? 'Li queda un combat' : T('Dura {n} combats', { n: left })));
  return c;
}

// `can(d)`: si el tracte es pot pagar. `many`: se'n poden fer uns quants, mentre quedi or; si no, un i prou.
export function deal({ who, name, sub, deals, gold, owned, can, lost, many = false, onPick, onSkip }) {
  const body = el('div', 'cos tracte');
  const cap = el('div', 'qui');
  cap.append(spriteEl(who, 112));
  const tx = el('div', 'tx');
  const purse = el('p', 'sub bossa');
  tx.append(el('h2', 'titol', name), el('p', 'sub', sub));
  const paid = deals.some((d) => d.price);
  if (paid) tx.append(purse);
  cap.append(tx);
  body.append(cap);
  const rows = [];
  const mine = el('div', 'portes');
  const refresh = () => {
    purse.textContent = '';
    purse.append(tr('Tens '), el('b', null, String(gold())), iconEl('coin', 17));
    for (const [d, c, tag] of rows) {
      const off = lost(d);
      c.classList.toggle('venut', !!d.done || off);
      c.classList.toggle('car', !d.done && !can(d));
      tag.textContent = '';
      if (d.done) tag.append(tr('Fet'));
      else if (off) tag.append(tr('Ja no'));
      else if (d.price) tag.append(String(d.price), iconEl('coin', 17));
      else if (paid) tag.append(tr('De franc'));
    }
    if (many) ownedRow(owned(), mine);
  };
  let done = false;
  const armed = performance.now() + 350;
  deals.forEach((d, i) => {
    const tag = el('div', d.price ? 'preu' : 'preu franc');
    const c = dealCard(d, tag, many ? owned() : null);
    c.dataset.tracte = d.id;
    c.style.setProperty('--i', i);
    c.addEventListener('click', () => {
      if (done || d.done || lost(d) || performance.now() < armed) return;
      if (!can(d)) {
        A.play('deny');
        c.classList.remove('no');
        void c.offsetWidth;
        c.classList.add('no');
        return;
      }
      if (many) {
        onPick(d);
        c.classList.add('comprat');
        refresh();
        if (!deals.every((x) => x.done || lost(x))) return;
      }
      done = true;
      A.play('tap');
      c.classList.add('triada');
      body.classList.add('fet');
      setTimeout(() => {
        close();
        if (!many) onPick(d);
        else if (onSkip) onSkip();
      }, many ? 700 : 300);
    });
    rows.push([d, c, tag]);
    body.append(c);
  });
  body.append(button(many ? 'Surt' : 'Passa de llarg', () => {
    if (done || performance.now() < armed) return;
    done = true;
    close();
    if (onSkip) onSkip();
  }, 'fluix'), mine);
  mine.hidden = !many;
  refresh();
  show(body);
}

// Llista de les relíquies que portes (es pot fer córrer amb el dit)
export function relicList({ relics, arma = null, onClose }) {
  const body = el('div', 'cos llista');
  body.append(el('h2', 'titol', 'Relíquies'), el('p', 'sub', relics.length === 1 ? 'En portes una.' : T('En portes {n}.', { n: relics.length })));
  const list = el('div', 'rotlle');
  // Conjunts començats: quantes peces se'n porten i què donen
  const sets = setState(relics);
  if (sets.length) {
    const box = el('div', 'conjunts');
    for (const st of sets) {
      const row = el('div', 'conjunt');
      const cap = el('div', 'cap');
      cap.append(el('b', null, st.name), el('span', null, st.n === 1 ? '1 peça' : T('{n} peces', { n: st.n })));
      row.append(cap);
      for (const p of st.steps) row.append(el('div', p.on ? 'pas on' : 'pas', T('Amb {n}: {text}', { n: p.need, text: p.text })));
      box.append(row);
    }
    list.append(box);
  }
  if (arma) list.append(armaCard(arma.id, arma.left));
  // Primer les que manen: fusions, les de nivell 2 i, després, per raresa
  const pes = (r) => (r.fusion ? 100 : 0) + (r.level === 2 ? 10 : 0) + (r.rar || 0);
  relics.map((id) => RELIC[id]).sort((a, b) => pes(b) - pes(a)).forEach((r, i) => {
    const c = relicCard(r);
    c.style.setProperty('--i', Math.min(i, 6));
    list.append(c);
  });
  const leave = () => {
    close();
    if (onClose) onClose();
  };
  body.append(list, button('Torna', leave));
  show(body).back = leave;
}

const POTION = { id: 'pocio', icon: 'heart', name: 'Poció', desc: 'Recupera un cor.' };
const BLIND = { id: 'cega', icon: 'cega', name: 'Relíquia a cegues', desc: 'No saps quina és fins que la pagues. Pot sortir de qualsevol mena.' };

// Botiga: `items` = [{ relic | heal | blind, price, sold }]. En comprar la relíquia a cegues, `onBuy` hi posa `relic`.
export function shop({ items, gold, full, owned, onBuy, onClose }) {
  const body = el('div', 'cos');
  const purse = el('p', 'sub bossa');
  body.append(el('h2', 'titol', 'Botiga'), purse);
  const rows = [];
  const refresh = () => {
    purse.textContent = '';
    purse.append(tr('Tens '), el('b', null, String(gold())), iconEl('coin', 17));
    for (const [it, c, tag] of rows) {
      const no = !it.sold && (gold() < it.price || !!(it.heal && full())); // ha de ser cert o fals: amb `undefined`, toggle() faria anar la classe endavant i endarrere
      c.classList.toggle('venut', !!it.sold);
      c.classList.toggle('car', no);
      tag.textContent = '';
      if (it.sold) tag.append('Venut');
      else tag.append(String(it.price), iconEl('coin', 17));
      if (c.conj && owned && !it.sold) setLine(c.conj, RELIC[it.relic], owned());
    }
    if (owned) ownedRow(owned(), mine);
  };
  const mine = el('div', 'portes');
  items.forEach((it, i) => {
    const r = it.relic ? RELIC[it.relic] : it.blind ? BLIND : POTION;
    const tag = el('div', 'preu');
    const c = relicCard(r, tag, owned ? owned() : null);
    const row = [it, c, tag];
    c.style.setProperty('--i', i);
    c.addEventListener('click', () => {
      if (it.sold) return;
      if (onBuy(it)) {
        it.sold = true;
        c.classList.add('comprat');
        if (it.blind && it.relic) {
          // Es destapa: la targeta passa a ser la de la relíquia que ha sortit
          const seen = relicCard(RELIC[it.relic], tag);
          seen.classList.add('comprat', 'destapada');
          c.replaceWith(seen);
          row[1] = seen;
        }
      } else {
        A.play('deny');
        c.classList.remove('no');
        void c.offsetWidth;
        c.classList.add('no');
      }
      refresh();
    });
    rows.push(row);
    body.append(c);
  });
  body.append(button('Surt', () => {
    close();
    if (onClose) onClose();
  }), mine);
  refresh();
  show(body);
}

// Dibuix d'un personatge com a element; `size` en unitats de pantalla
// `shadow`: només la silueta, per als enemics que encara no s'han trobat
export function spriteEl(name, size, shadow = false) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  const [bx, by, bw, bh] = SPRITES[name].box;
  const sc = px / Math.max(bw, bh);
  const c = cv.getContext('2d');
  const pinta = () => {
    c.setTransform(sc, 0, 0, sc, (px - bw * sc) / 2 - bx * sc, (px - bh * sc) / 2 - by * sc);
    SPRITES[name].draw(c);
    if (!shadow) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#34313c';
    c.fillRect(0, 0, px, px);
  };
  quanHiSiguin([name], pinta, cv);
  return cv;
}

// ---------- Campament: la pantalla d'entre partides ----------

let camp = null;

// Panell obert al campament ('herois' | 'millores'), o null si es veu el campament
export const hubTab = () => (camp ? camp.tab : null);

export function hubClose() {
  const c = camp;
  if (!c) return;
  camp = null;
  c.node.classList.remove('on');
  c.node.style.pointerEvents = 'none';
  for (const n of c.node.querySelectorAll('*')) n.style.pointerEvents = 'none';
  setTimeout(() => c.node.remove(), 260);
}

export const shake = (node) => {
  A.play('deny');
  node.classList.remove('no');
  void node.offsetWidth;
  node.classList.add('no');
};

// Tres rombes: un per repte, ple si ja és fet
function gems(m) {
  const box = el('span', 'gemmes');
  for (const r of m.list) box.append(el('i', r.done ? 'fet' : ''));
  return box;
}

// Fila de mestria de la fitxa d'un heroi: com juga als rebots, amb els tres reptes d'un cop d'ull. Tocar-la n'obre el detall.
export function masteryRow(c, id, torna) {
  const { save } = c.o;
  const m = META.mastery(save, id);
  const row = el('button', `mestria${m.open ? ' oberta' : ''}`);
  row.type = 'button';
  row.setAttribute('aria-label', T('Mestria de {name}', { name: HEROES[id].name }));
  row.append(el('b', null, 'Als rebots'), gems(m), el('span', 'etq', m.open ? (META.usesAlt(save, id) ? 'Variant triada' : 'Variant oberta') : T('Mestria {n}/{total}', { n: m.done, total: m.total })), el('span', 'mes', '›'));
  row.addEventListener('click', () => {
    A.play('tap');
    mastery({ save, id, onChange: () => c.o.onChange('alt', id), onClose: torna });
  });
  return row;
}

// Com juga un heroi als rebots: les xifres, l'habilitat, i els tres reptes amb el seu avenç i la variant que obren
export function mastery({ save, id, onChange, onClose }) {
  const h = HEROES[id];
  const m = META.mastery(save, id);
  const body = el('div', 'cos ajustos reptes');
  body.append(el('h2', 'titol', T('Mestria de {name}', { name: h.name })), el('p', 'sub', m.open ? 'Has superat els tres reptes.' : 'Supera els tres reptes per obrir una variant de l’habilitat.'));
  // L'habilitat, amb el que hi han afegit els nivells
  const lv = META.heroLevel(save, id);
  const gn = gains(id, lv.level);
  const qui = el('div', 'resum als-rebots');
  frame(qui, { fill: '#1c1b21', seed: 47 });
  const stats = el('div', 'dades');
  const hearts = el('span', 'cors');
  for (let i = 0; i < (h.hp + gn.hp) / 2; i++) hearts.append(iconEl('heart', 13));
  stats.append(hearts, el('span', null, T('Atac {n}', { n: h.atk + gn.atk })), el('span', null, h.speed > 1 ? 'Ràpida' : h.speed < 1 ? 'Lent' : ''));
  const skill = el('div', 'habilitat');
  skill.append(el('b', null, `${h.skillName}${['', ' II', ' III', ' IV'][gn.rank]}`), ` ${h.skillDesc}${gn.rank ? ` ${h.ranks[gn.rank - 1].now}` : ''}`);
  qui.append(stats, el('p', null, h.desc), skill);
  for (const p of gn.mods) {
    const perk = el('div', 'habilitat');
    perk.append(el('b', null, p.name), ` ${p.desc}`);
    qui.append(perk);
  }
  body.append(qui);
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 53 });
  for (const r of m.list) {
    const row = el('div', `repte${r.done ? ' fet' : ''}`);
    const head = el('div', 'fila');
    const val = el('b');
    if (r.done) val.append(iconEl('check', 18));
    else val.textContent = `${r.n}/${r.goal}`;
    head.append(el('span', null, r.name), val);
    const bar = el('div', 'barra');
    const fill = el('i');
    fill.style.width = `${Math.round((r.n / r.goal) * 100)}%`;
    bar.append(fill);
    row.append(head, el('p', null, r.text), bar);
    box.append(row);
  }
  body.append(box);
  const alt = el('div', `resum variant${m.open ? '' : ' tancada'}`);
  frame(alt, m.open ? { fill: '#1c1b21', inner: '#2f8fa0', seed: 59 } : { fill: '#1c1b21', seed: 59 });
  const cap = el('div', 'fila');
  const right = el('b');
  if (!m.open) right.append(iconEl('lock', 18));
  cap.append(el('span', null, T('Variant: {name}', { name: m.alt.name })), right);
  alt.append(cap, el('p', null, m.alt.desc));
  if (m.open) {
    const sw = el('button', 'fila commuta');
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    const paint = () => {
      const on = META.usesAlt(save, id);
      sw.classList.toggle('si', on);
      sw.setAttribute('aria-checked', String(on));
    };
    sw.append(el('span', null, 'Juga amb la variant'), el('i', 'interruptor'));
    sw.addEventListener('click', () => {
      META.setAlt(save, id, !META.usesAlt(save, id));
      paint();
      onChange();
    });
    paint();
    alt.append(sw);
  } else alt.append(el('p', 'nota', T('S’obre amb els tres reptes. Mentrestant jugues amb {name}.', { name: h.skillName })));
  body.append(alt);
  const done = () => {
    close();
    if (onClose) onClose();
  };
  body.append(button('Torna', done));
  show(body, 'fosc').back = done;
}

// Apartats de la pantalla d'inici que omplen el mig (vegeu panells.js)
const PANELS = { herois: HEROIS.herois, equip: EQUIP.equip, mapes, masmorres, arena, modes: PANELL.modes, rang: ranquing, compte, botiga, missions, passi, temporada, corb, millores };
// Les pestanyes de baix. Dels altres apartats, se'n torna amb la fletxa de dalt
const PESTANYES = [['equip', 'Equip', 'nav_equip'], ['millores', 'Millores', 'nav_millores'], ['jugar', 'Jugar', 'eixam'], ['botiga', 'Botiga', 'nav_botiga'], ['missions', 'Missions', 'missions']];

// Els punts d'avís (el que es pot recollir, obrir o pujar) i quin apartat és obert
export function hubAvisos() {
  const c = camp;
  if (!c) return;
  const { save } = c.o;
  const jugat = save.stats.nits + save.stats.runs > 0;
  const marks = {
    missions: MIS.pendents(save) > 0 || CODEX.claimable(save) > 0 || ASSOL.perCobrar(save) > 0 || save.proeses.noves.length > 0 || !!save.mis.deute,
    passi: MIS.pendentsPassi(save) > 0,
    temporada: TEMPORADA.pendents(save) > 0,
    corb: CORB.perRecollir(save, c.o.day),
    guardiola: CORB.plena(save) && !save.guardiola.vist,
    amics: COMPTE.pendents(save) > 0,
    botiga: avisBotiga(c.o),
    assistencia: ASSIST.aPunt(save, c.o.day),
    herois: save.heroes.some((id) => id !== save.hero && META.canLevel(save, id)), // la de qui es porta és a la seva placa
    equip: potMillorar(save).length > 0 || !!perPujar(save),
    millores: META.potMillorar(save),
    // Si queden entrades d'avui a la masmorra i es poden pagar i si en queden a l'Arena o hi ha el premi de la setmana
    masmorres: jugat && MAS.queden(save, c.o.day) > 0 && MAS.potEntrar(save, c.o.day),
    arena: !!save.arena.premi || (jugat && ARENA.queden(save, c.o.day) > 0),
  };
  for (const b of c.node.querySelectorAll('[data-va]')) {
    const va = b.dataset.va;
    b.classList.toggle('actiu', va === (c.tab || 'jugar'));
    b.classList.toggle('pendent', !!marks[va]);
  }
}

// Torna a pintar la pantalla d'inici (després d'una compra o en canviar d'apartat). `flash`: la targeta que s'acaba de comprar.
export function hubRefresh(flash = null) {
  const c = camp;
  if (!c) return;
  c.cap.refresca();
  hubAvisos();
  c.node.classList.toggle('panell', !!c.tab);
  c.node.classList.toggle('de-tria', ['mapes', 'masmorres', 'arena', 'rang', 'compte', 'passi', 'temporada', 'corb'].includes(c.tab));
  c.node.classList.toggle('de-feina', !!c.feina);
  const aqui = `${c.tab}/${c.tab === 'botiga' ? c.apartat : c.tab === 'arena' ? c.entra : c.tab === 'missions' ? c.grup : c.tab === 'corb' ? c.lots : c.tab === 'temporada' ? c.temp : c.sub}`;
  const again = !!c.list && c.kept === aqui;
  const keep = again ? c.list.scrollTop : 0;
  c.kept = aqui;
  c.mid.textContent = '';
  c.list = null;
  if (!c.tab) {
    home(c);
    hubAvisos();
    return;
  }
  if (c.tab === 'codex') {
    codexPanel(c, keep, flash);
    torna(c);
    return;
  }
  const list = PANELS[c.tab](c);
  c.list = list;
  torna(c);
  list.scrollTop = keep;
  // En obrir una llista, el que hi ha triat s'ha de veure sencer.
  const on = !again && list.querySelector('.carta.triat, .carta-mapa.triat');
  if (on) list.scrollTop = Math.max(0, on.offsetTop - (on.offsetParent === list ? 0 : list.offsetTop) + on.offsetHeight + 14 - list.clientHeight);
  if (flash) {
    const hit = [...list.children].find((n) => n.dataset.id === flash) || list.querySelector('.triat');
    if (hit) hit.classList.add('comprat');
    if (hit && c.tab === 'botiga') list.scrollTop = hit.offsetTop - list.firstChild.offsetTop;
  }
}

// La fletxa per tornar a l'inici, al costat del títol, als apartats que no són cap pestanya de baix
function torna(c) {
  const cap = c.mid.querySelector('.cap');
  if (!cap || PESTANYES.some(([va]) => va === c.tab)) return;
  const b = el('button', 'quadret torna');
  b.type = 'button';
  b.setAttribute('aria-label', tr('Torna'));
  frame(b, { fill: '#1c1b21', inner: '#6d665f', line: 1.2, k: 2, seed: 47 });
  b.append(iconEl('fletxa_d', 20));
  b.addEventListener('click', () => {
    if (c.leaving) return;
    A.play('tab');
    hubOpen(null);
  });
  cap.classList.add('amb-torna');
  cap.prepend(b);
}

// Obre un apartat (o torna a l'inici, amb null). De la botiga, `sub` diu quin: 'avui', 'cofres', 'gerres' o 'monedes'
// `flash`: la targeta que s'hi ha de mirar primer
export function hubOpen(tab, sub = null, flash = null) {
  const c = camp;
  if (!c || c.leaving) return;
  c.miraLlista = null; // el rànquing de l'Arena s'obre sempre per la seva llista
  if (tab === 'botiga' && sub) c.apartat = sub;
  else if (tab === 'arena') c.entra = sub;
  else if (tab === 'passi') c.dePassi = sub;
  else if (tab === 'temporada') c.temp = sub;
  else if (tab === 'missions' && sub) c.grup = sub;
  else if (sub) c.sub = sub;
  c.tab = tab;
  c.feina = null;
  hubRefresh(tab && flash);
}
// La posa a la vista i li fa una crida: el cofre que es pot obrir, quan és una missió la que hi porta
export function hubMira(id) {
  const x = camp && camp.list && camp.list.querySelector(`[data-id="${id}"]`);
  if (!x) return;
  const L = camp.list;
  L.scrollTop += x.getBoundingClientRect().top - L.getBoundingClientRect().top - (L.clientHeight - x.offsetHeight) / 2;
  x.classList.add('crida');
}

// L'inici: la missió que toca a dalt, els botons als costats, l'heroi (dibuixat a sota, vegeu inici.js) amb el seu nivell, i el botó de jugar
function home(c) {
  const { save } = c.o;
  const side = (cls, items) => {
    const col = el('div', `lateral ${cls}`);
    for (const [va, label, icon, open] of items) {
      const b = el('button', 'rombe');
      b.type = 'button';
      b.dataset.va = va;
      b.append(iconEl(icon, 30), el('span', null, label), el('i', 'avis'));
      b.addEventListener('click', () => {
        if (!camp || camp.leaving) return;
        A.play('tab');
        open();
      });
      col.append(b);
    }
    return col;
  };
  const casa = el('div', 'casa');
  casa.append(baner(c));
  const missio = tira(c);
  if (missio) casa.append(missio);
  const cols = el('div', 'laterals');
  cols.append(
    side('esquerra', [
      ['guardiola', 'Guardiola', 'guardiola', () => guardiola(c)],
      ['assistencia', 'Assistència', 'assistencia', () => assistencia(c)],
      ['modes', 'Rebots', 'modes', () => hubOpen('modes')],
    ]),
    side('dreta', [
      ['passi', 'Passi', 'passi', () => hubOpen('passi')],
      ['corb', 'Botiga del Corb', 'corb', () => hubOpen('corb')],
      ['rang', 'Rànquing', 'records', () => hubOpen('rang')],
      ['codex', 'Còdex', 'codex', () => hubOpen('codex')],
    ]),
  );
  casa.append(cols);
  c.mid.append(casa, el('div', 'aire'));

  // La placa de l'heroi: nivell, nom i fragments; tocant-la, la seva fitxa. A sota, el botó petit per canviar-lo
  const lv = META.heroLevel(save, save.hero);
  const plate = el('div', `placa${META.canLevel(save, save.hero) ? ' pot' : ''}`);
  const r = rarDe(save.hero);
  const col = el('div', 'tx');
  col.append(el('div', 'nom', HEROES[save.hero].name), HEROIS.barraFrag(lv, r));
  plate.append(HEROIS.rombeEl(lv.level, r, 'gros'), col, el('i', 'avis'));
  plate.setAttribute('role', 'button');
  plate.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tap');
    HEROIS.fitxa(c, save.hero);
  });
  const canvia = button('Canvia d’heroi', () => hubOpen('herois'), 'petit canvia');
  canvia.dataset.va = 'herois';
  canvia.append(el('i', 'avis'));
  // A la dreta, sobre l'Arena, convidar amics
  const convida = el('button', 'convida');
  convida.type = 'button';
  convida.dataset.va = 'amics';
  frame(convida, { fill: '#1c1b21', inner: '#6d665f', line: 1.3, k: 2, seed: 57 });
  convida.append(iconEl('amics', 34), el('span', null, 'Convida amics'), el('i', 'avis'));
  convida.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tab');
    amics(c);
  });
  const row = el('div', 'accions');
  row.append(canvia, convida);
  const qui = el('div', 'qui');
  qui.append(plate, row);
  c.mid.append(qui);

  // De què va el joc, en una frase: fins que s'han fet uns quants viatges
  if (save.stats.nits < 3) c.mid.append(el('p', 'pista', 'Tu camines, els artefactes ataquen sols'));

  // Els altres llocs on es pot anar, un a cada banda de «Juga», amb la icona que en surt per dalt
  const flanc = (cls, icona, nom, tab) => {
    const b = el('button', `flanc ${cls}`);
    b.type = 'button';
    frame(b, { fill: '#26242d', inner: RAR_LINE[0], seed: 31 + cls.length });
    b.dataset.va = tab;
    b.append(iconEl(icona, 38), el('span', null, nom), el('i', 'avis'));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving) return;
      A.play('tab');
      hubOpen(tab);
    });
    return b;
  };

  // «Juga» obre la tria de mapa; el primer cop de tots, s'hi entra de dret
  const play = el('div', 'juga');
  const nou = !save.stats.nits && !save.stats.runs;
  const go = button('Juga', () => (nou ? c.start() : hubOpen('mapes')), 'baixa', { fill: '#3a3236', marc: 'or' });
  if (algunPerCobrar(save)) go.append(el('i', 'avis viu'));
  play.append(
    flanc('masmorres', 'masmorra', 'Masmorres', 'masmorres'),
    go,
    flanc('arena', 'arena', 'Arena', 'arena'),
  );
  c.mid.append(play);
}

// El còdex del campament: dues pestanyes, enemics i relíquies, damunt d'una llista
function codexPanel(c, keep, flash) {
  const { save } = c.o;
  const head = el('div', 'cap');
  head.append(el('h2', 'titol', 'Còdex'));
  const subs = el('div', 'subpestanyes');
  const sub = (name, label, count) => {
    const b = el('button', `sub${c.sub === name ? ' actiu' : ''}`);
    b.type = 'button';
    b.dataset.sub = name;
    b.append(el('span', null, label), el('b', null, count));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving || c.sub === name) return;
      A.play('tab');
      c.sub = name;
      hubRefresh();
    });
    return b;
  };
  subs.append(
    sub('enemics', 'Enemics', `${CODEX.seenBeasts(save)}/${CODEX.BEAST_IDS.length}`),
    sub('reliquies', 'Relíquies', `${CODEX.seenRelics(save)}/${RELICS.length}`),
  );
  // El receptari s'obre a sobre, tan gran com la pantalla
  const rec = el('button', 'sub');
  rec.type = 'button';
  rec.dataset.sub = 'receptari';
  rec.append(el('span', null, 'Receptari'), el('b', null, alReceptari(save).join('/')));
  rec.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tab');
    PANELL.llibre(c);
  });
  subs.append(rec);
  head.append(subs);
  const list = el('div', `rotlle codex de-${c.sub}`);
  if (c.sub === 'enemics') {
    for (const z of CODEX.BESTIARI) {
      list.append(el('h3', 'zona', z.zone));
      for (const [id, text] of z.list) list.append(beastCard(save, id, text));
    }
    list.append(el('h3', 'zona', 'Gent del camí'));
    for (const [id, text] of CODEX.GENT) list.append(folkCard(save, id, text));
  } else {
    for (const r of RELICS) list.append(relicEntry(save, r));
    list.append(el('h3', 'zona', 'Fusions'));
    for (const f of FUSIONS) {
      const card = relicCard(f);
      card.classList.add('fitxa');
      card.querySelector('.rar').textContent = f.from.map((id) => tr(RELIC[id].name)).join(' + ');
      list.append(card);
    }
  }
  c.mid.append(head, list);
  c.list = list;
  list.scrollTop = keep;
  if (flash) {
    const hit = [...list.children].find((n) => n.dataset.id === flash);
    if (hit) hit.classList.add('comprat');
  }
}

function beastCard(save, id, text) {
  const b = CODEX.beast(save, id);
  const card = el('div', `carta fitxa${b ? '' : ' incognit'}`);
  card.dataset.id = id;
  frame(card, { fill: '#201f26', inner: b && b.boss ? '#8a4a32' : b && b.elite ? RAR_LINE[3] : RAR_LINE[0], seed: hash(id) });
  const d = CODEX.sheet(id);
  const ic = el('div', 'ic');
  ic.append(spriteEl(d.sprite, 46, !b));
  const tx = el('div', 'tx');
  const nom = el('div', 'nom', b ? b.name : '???');
  if (b && (b.boss || b.elite)) nom.append(el('span', `rang${b.boss ? ' cap' : ''}`, b.boss ? 'Cap' : 'Elit'));
  tx.append(nom, el('div', 'desc', b ? text : 'Encara no l’has trobat.'));
  card.append(ic, tx);
  if (b) {
    const side = el('div', 'costat');
    side.append(el('b', 'xifra', String(b.kills)), el('span', 'estat', b.kills === 1 ? 'vençut' : 'vençuts'));
    card.append(side);
  }
  return card;
}

// La gent del camí: es coneixen en fer-hi un tracte
function folkCard(save, id, text) {
  const n = CODEX.dealt(save, id);
  const card = el('div', `carta fitxa gent${n ? '' : ' incognit'}`);
  card.dataset.id = id;
  frame(card, { fill: '#201f26', inner: RAR_LINE[0], seed: hash(id) });
  const ic = el('div', 'ic');
  ic.append(spriteEl(id, 46, !n));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', n ? TROBADES[id].name : '???'), el('div', 'desc', n ? text : 'Encara no hi has fet cap tracte.'));
  card.append(ic, tx);
  if (n) {
    const side = el('div', 'costat');
    side.append(el('b', 'xifra', String(n)), el('span', 'estat', n === 1 ? 'tracte' : 'tractes'));
    card.append(side);
  }
  return card;
}

function relicEntry(save, r) {
  const n = (save.dex && save.dex.r[r.id]) || 0;
  if (n > 0) {
    const side = el('div', 'costat');
    side.append(el('b', 'xifra', String(n)), el('span', 'estat', n === 1 ? 'vegada' : 'vegades'));
    const card = relicCard(r, side);
    card.classList.add('fitxa');
    card.dataset.id = r.id;
    return card;
  }
  const card = el('div', `carta fitxa incognit r${r.rar || 0}${r.curse ? ' maleida' : ''}`);
  card.dataset.id = r.id;
  frame(card, { fill: '#201f26', inner: RAR_LINE[0], seed: hash(r.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl('lock', 30));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', '???'), el('div', 'rar', rarityOf(r)), el('div', 'desc', 'Encara no l’has trobat.'));
  card.append(ic, tx);
  return card;
}

// o: { save, day, premi, assist, stats(), onStart, onChange(kind, id), onSettings }. premi: el que s'acaba de guanyar, si se'n ve d'una partida. assist: si
// l'assistència ha de sortir sola el primer cop del dia
let assistida = 0; // l'últim dia que ha sortit sola
export const comDeNou = () => (assistida = 0); // qui torna a començar la troba com el primer dia
export function hub(o) {
  hubClose();
  close(true);
  const node = el('div', 'camp');
  const lliure = (fn) => (...a) => camp && !camp.leaving && fn(...a);
  const cap = capsalera({ save: o.save, onQui: lliure(() => hubOpen('compte')), onMes: lliure((k) => hubOpen('botiga', 'monedes', k)), onMenu: lliure(o.onSettings) });
  const mid = el('section', 'mig');
  const nav = el('nav', 'baix');
  for (const [name, label, icon] of PESTANYES) {
    const b = el('button', 'pestanya');
    b.type = 'button';
    b.dataset.va = name;
    frame(b, { fill: '#1d1c21', inner: '#6a6470', line: 1.5, seed: hash(name) });
    b.append(iconEl(icon, 46), el('span', null, label), el('i', 'avis'));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving || (name === 'jugar' && !camp.tab)) return;
      A.play('tab');
      hubOpen(name === 'jugar' || camp.tab === name ? null : name);
    });
    nav.append(b);
  }
  // Als mapes de l'Eixam s'hi entra amb una torxa. Si no n'hi ha cap, s'obren les monedes, que diuen quan n'hi haurà
  const start = () => {
    if (!camp || camp.leaving) return;
    if (DUNGEONS[o.save.dungeon].swarm && refes(o.save).n < 1) {
      A.play('deny');
      hubOpen('botiga', 'monedes', 'torxes');
      return;
    }
    camp.leaving = true;
    o.onStart();
  };
  node.append(cap.node, mid, nav);
  root().append(node);
  void node.offsetWidth;
  node.classList.add('on');
  camp = { node, o, mid, cap, start, obre: hubOpen, tab: null, sub: 'enemics', apartat: 'avui', list: null, leaving: false };
  hubRefresh();
  // El que s'acaba de guanyar, sencer i en un sol lloc; en confirmar-ho, els números de dalt pugen
  const c = camp;
  const deldia = () => {
    if (camp !== c || c.tab || c.leaving || !o.assist || assistida === o.day || !ASSIST.aPunt(o.save, o.day)) return;
    assistida = o.day;
    assistencia(c);
  };
  const canvi = () => {
    if (camp !== c) return;
    if (!o.save.canvi) {
      deldia();
      return;
    }
    const p = { granats: o.save.canvi };
    delete o.save.canvi;
    o.onChange('canvi');
    cap.rete(p);
    aconseguits(p, { nota: 'El que tenies d’abans ara són granats.', onClose: () => {
      cap.compta();
      deldia();
    } });
  };
  const compta = () => {
    cap.compta();
    canvi();
  };
  if (o.premi) cap.rete(o.premi);
  if (o.on) hubOpen(...o.on);
  if (!o.premi || !aconseguits(o.premi, { onClose: compta })) compta();
}

// Botó de pausa de la partida (a baix a la dreta; a l'Eixam, `dalt`, el quadre del menú a dalt a la dreta)
let pauseBtn = null;
export function pauseButton(on, onClick, dalt = false) {
  if (pauseBtn) pauseBtn.remove();
  pauseBtn = null;
  if (!on) return;
  const b = el('button', dalt ? 'pausa dalt' : 'pausa');
  b.type = 'button';
  b.setAttribute('aria-label', tr('Pausa'));
  if (dalt) b.append(el('i'), el('i'), el('i'));
  else b.append(iconEl('pause', 20));
  b.addEventListener('click', () => {
    A.play('tap');
    onClick();
  });
  root().append(b);
  pauseBtn = b;
}

// Mentre arriben els dibuixos que falten per començar (connexió lenta): què es carrega i quina part ja hi és. p: el que torna `part`
// (imatges.js), o null per treure-ho
let esperant = null;
export function espera(p, nom = '') {
  if (!p) {
    if (esperant) esperant.remove();
    esperant = null;
    return;
  }
  if (!esperant) {
    esperant = el('div', 'espera');
    const barra = el('div', 'barra');
    barra.append(el('i'));
    esperant.append(el('p'), barra);
    root().append(esperant);
  }
  const text = p.falla ? tr('Sense connexió. Ho torno a provar…') : T('Carregant: {name}', { name: tr(nom) });
  const [dalt, barra] = esperant.children;
  if (dalt.textContent !== text) dalt.textContent = text;
  barra.firstChild.style.transform = `scaleX(${Math.max(0.03, p.k)})`;
}

// Un botó que demana confirmació: el segon toc és el que compta
export function sureButton(text, sure, fn) {
  let armed = 0;
  const b = button(text, () => {
    if (performance.now() < armed) {
      fn();
      return;
    }
    armed = performance.now() + 3500;
    b.querySelector('span').textContent = tr(sure);
    b.classList.add('segur');
    setTimeout(() => {
      if (!b.isConnected) return;
      b.querySelector('span').textContent = tr(text);
      b.classList.remove('segur');
    }, 3500);
  }, 'fluix');
  return b;
}

// Pausa (dins la partida) o ajustos (al campament)
// o: { run, opts, note, onOpts, onQuit, onReset, onClose }
// Fila amb un interruptor lligat a un ajust
function toggle(o, k, label, desc) {
  const row = el('button', 'fila commuta');
  row.type = 'button';
  row.setAttribute('role', 'switch');
  const paint = () => {
    row.classList.toggle('si', !!o.opts[k]);
    row.setAttribute('aria-checked', String(!!o.opts[k]));
  };
  const name = el('span', null, label);
  if (desc) name.append(el('small', null, desc));
  row.append(name, el('i', 'interruptor'));
  row.addEventListener('click', () => {
    o.opts[k] = !o.opts[k];
    paint();
    o.onOpts(k);
    A.play('tab');
    if (k === 'vibra' && o.opts[k]) A.buzz(30);
  });
  paint();
  return row;
}

// Mida del text, colors i moviment. S'obre des dels ajustos o la pausa i hi torna
function access(o) {
  const body = el('div', 'cos ajustos accessibilitat');
  body.append(el('h2', 'titol', 'Accessibilitat'));
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 37 });
  box.append(el('span', 'cap', 'Mida del text'));
  const sizes = el('div', 'mides');
  SIZES.forEach(([name], i) => {
    const b = el('button', `mida${(o.opts.text || 0) === i ? ' actiu' : ''}`, name);
    b.type = 'button';
    b.setAttribute('aria-pressed', String((o.opts.text || 0) === i));
    b.addEventListener('click', () => {
      o.opts.text = i;
      o.onOpts('text');
      A.play('tab');
      for (const [k, x] of [...sizes.children].entries()) {
        x.classList.toggle('actiu', k === i);
        x.setAttribute('aria-pressed', String(k === i));
      }
    });
    sizes.append(b);
  });
  box.append(sizes, toggle(o, 'daltonic', 'Colors per a daltònics', 'Avisos en ambre i blau, amb el ratllat més marcat.'), toggle(o, 'calma', 'Menys moviment', 'La càmera no tremola i els panells no s’animen.'));
  body.append(box);
  const back = () => {
    close();
    o.reopen();
  };
  body.append(button('Torna', back));
  show(body, 'fosc').back = back;
}

export function settings(o) {
  o.reopen = o.reopen || (() => settings(o));
  const body = el('div', 'cos ajustos');
  body.append(el('h2', 'titol', o.run ? 'Pausa' : 'Ajustos'));
  if (o.note) {
    const note = el('p', 'sub');
    note.append(el('b', null, o.note[0]), ` ${o.note[1]}`);
    body.append(note);
  }
  // El pacte de la zona, si n'hi ha
  if (o.pact) {
    const p = el('p', 'sub pacte-actiu');
    p.append(el('b', null, put(`${o.pact[0]}.`)), ` ${o.pact[1]}`);
    body.append(p);
  }
  if (o.relics && o.relics.length) {
    // Les relíquies de la partida: tocar-les n'obre la llista amb el que fa cadascuna
    const rel = el('button', 'resum motxilla');
    rel.type = 'button';
    frame(rel, { fill: '#1c1b21', seed: 19 });
    const icons = el('div', 'reliquies');
    // Totes, si hi caben en tres fileres
    for (const id of o.relics.slice(-30)) icons.append(iconEl(id, (o.relics.length > 10 ? 22 : 24) * (id.includes('+') ? 1.22 : 1)));
    if (o.trob) icons.append(...trobEl(o.trob));
    const cap = el('div', 'fila');
    cap.append(el('span', null, o.relicsName || 'Relíquies'), el('b', null, String(o.relics.length + (o.trob || []).reduce((n, t) => n + t[1], 0))));
    rel.append(cap, icons);
    rel.addEventListener('click', () => {
      A.play('tap');
      o.onRelics();
    });
    body.append(rel);
  }
  if (o.bloc) body.append(o.bloc()); // L'Eixam: les ultis que es tenen
  if (o.llibre) {
    // L'Eixam: el receptari de fusions
    const b = el('button', 'resum motxilla llibre');
    b.type = 'button';
    frame(b, { fill: '#1c1b21', seed: 27 });
    const cap = el('div', 'fila');
    const nom = el('span', 'amb-icona');
    nom.append(iconEl('llibre', 22), el('span', null, 'Receptari'));
    cap.append(nom, el('b', null, `${o.llibre[0]}/${o.llibre[1]}`));
    b.append(cap);
    b.addEventListener('click', () => {
      A.play('tap');
      o.onLlibre();
    });
    body.append(b);
  }
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 23 });
  for (const [k, label] of [['so', 'So'], ['musica', 'Música'], ['vibra', 'Vibració']]) box.append(toggle(o, k, label));
  if (o.onLang) {
    // Al campament: l'idioma. Cada toc passa al següent
    const row = el('button', 'fila enllac idioma');
    row.type = 'button';
    const at = Math.max(0, LANGS.findIndex((l) => l[0] === getLang()));
    row.append(el('span', null, 'Idioma'), el('b', null, LANGS[at][1]));
    row.addEventListener('click', () => {
      A.play('tab');
      o.onLang(LANGS[(at + 1) % LANGS.length][0]);
    });
    box.append(row);
  }
  {
    // Quant es dibuixa: automàtic, segons com va el mòbil, o fix. Cada toc passa al següent
    const row = el('button', 'fila enllac dibuix');
    row.type = 'button';
    const quin = () => Math.max(0, QUALITATS.findIndex(([id]) => id === o.opts.dibuix));
    const valor = el('b', null, QUALITATS[quin()][1]);
    row.append(el('span', null, 'Qualitat del dibuix'), valor);
    row.addEventListener('click', () => {
      o.opts.dibuix = QUALITATS[(quin() + 1) % QUALITATS.length][0];
      valor.textContent = tr(QUALITATS[quin()][1]);
      A.play('tab');
      o.onOpts('dibuix');
    });
    box.append(row);
  }
  {
    const row = el('button', 'fila enllac acces');
    row.type = 'button';
    row.append(el('span', null, 'Accessibilitat'), el('b', null, '›'));
    row.addEventListener('click', () => {
      A.play('tap');
      access(o);
    });
    box.append(row);
  }
  if (o.onTutor) {
    // Al campament: tornar a fer el tutorial abans de la propera partida
    const row = el('button', 'fila enllac repeteix');
    row.type = 'button';
    row.append(el('span', null, 'Tutorial dels rebots'), el('b', null, 'Repeteix'));
    row.addEventListener('click', () => {
      A.play('tap');
      close();
      o.onTutor();
    });
    box.append(row);
  }
  // Els de la versió de Google Play (vegeu serveis.js): [text, valor, què fa]
  for (const [text, valor, fes] of o.mes || []) {
    const row = el('button', 'fila enllac');
    row.type = 'button';
    row.append(el('span', null, text), el('b', null, valor));
    row.addEventListener('click', () => {
      A.play('tap');
      close();
      fes();
    });
    box.append(row);
  }
  body.append(box);
  const done = (fn) => () => {
    close();
    if (fn) fn();
  };
  const torna = button(o.run ? 'Continua' : 'Torna', done(o.onClose));
  const peu = el('div', o.run ? 'peu-fix' : '');
  if (o.run) peu.append(torna);
  body.append(o.run ? peu : torna);
  const segon = o.onSkip ? button('Salta el tutorial', done(o.onSkip), 'fluix')
    : o.run ? sureButton('Abandona la partida', 'Segur? Torna a tocar per abandonar', done(o.onQuit))
      : button('Reinicia el progrés', done(o.onReset), 'fluix');
  body.append(segon);
  if (!o.run && !o.onSkip) body.append(el('p', 'versio', `Rebot ${VERSION}`));
  show(body, 'fosc').back = done(o.onClose);
  // Per molt que s'hi porti, els dos botons sempre queden a la vista: si no hi cap tot, van de costat, enganxats a baix
  const v = body.parentElement;
  if (o.run && v && v.scrollHeight > v.clientHeight + 1) {
    peu.append(segon);
    peu.classList.add('dos');
  }
}

