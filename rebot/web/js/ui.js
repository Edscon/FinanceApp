// ui.js — panells per sobre del joc (HTML), amb marcs dibuixats a tinta.
import { shape, rng } from './ink.js';
import { icon, iconaAPunt } from './icons.js';
import { FORA, marcAPunt, pintaMarc } from './marcs.js';
import { caresAPunt, pintaCara } from './cares.js';
import { RELIC, RELICS, FUSIONS, SETS, fusionOf, rarityOf, setCounts, setGain, setState } from './relics.js';
import { SPRITES, PORTRAIT, portrait, imatgesRetrat } from './art.js';
import { carrega, hiEs, quanArribi } from './imatges.js';
import { HEROES, VERSION } from './data.js';
import * as META from './meta.js';
import { ambNom } from './rang.js';
import * as COFRES from './cofres.js';
import * as PANELL from './panells.js';
import { DUNGEONS, ARMES, RULES, TROBADES, TRACTES } from './run.js';
import * as CODEX from './codex.js';
import { gains, alEixam } from './herois.js';
import { potMillorar, potCombinar } from './equip.js';
import * as EQUIP from './equip-panell.js';
import { TRETS, INICI, ARTEFACTES, PROESES, GRAUS, tretDiu } from './eixam-dades.js';
import { queObre } from './proeses.js';
import * as A from './audio.js';
import { T, tr, num, put, LANGS, getLang } from './i18n.js';
import { ACC, SIZES } from './acces.js';
import { QUALITATS } from './qualitat.js';

export const RAR_LINE = ['#4a4750', '#5d5963', '#2f8fa0', '#b98a2c', '#c9613a'];
const CURSE_LINE = '#7d4fc2';
const root = () => document.getElementById('ui');
const unit = () => (document.getElementById('app').clientWidth || 360) / 360;
const dprOf = () => Math.min(window.devicePixelRatio || 1, 3);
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

// `o.marc`: un marc pintat (marcs.js) en lloc del de tinta; el llenç és una mica més gros que la targeta, perquè en sobresurt
function drawFrame(cv, w, h, o) {
  const dpr = dprOf();
  const k = unit() * (o.k || 2.3); // píxels de pantalla per unitat de tinta
  const f = o.marc ? FORA * unit() : 0;
  cv.width = Math.max(1, Math.round((w + 2 * f) * dpr));
  cv.height = Math.max(1, Math.round((h + 2 * f) * dpr));
  const c = cv.getContext('2d');
  c.setTransform(dpr * k, 0, 0, dpr * k, f * dpr, f * dpr);
  const W = w / k;
  const H = h / k;
  const seed = o.seed || 3;
  const edge = rough(W, H, 1.3, seed);
  // Fons pla amb una ombra molt suau, vora fina i un filet interior
  shape(c, edge, { fill: o.fill || '#17161b', line: 0, seed, shade: o.shade ?? 0.22, light: o.light ?? 0.03, hatch: 0 });
  if (o.marc && marcAPunt()) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    pintaMarc(c, o.marc, cv.width, cv.height, unit() * dpr);
    return;
  }
  shape(c, edge, { fill: null, line: (o.line ?? 1.25) * 0.5, seed, stroke: o.stroke, amp: 0.06 });
  if (o.inner !== false) shape(c, rough(W, H, 3.4, seed + 7, 1.6), { fill: null, line: 0.26, seed: seed + 7, stroke: o.inner || RAR_LINE[0], amp: 0.05 });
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
  return node;
}

// Les icones que s'han demanat abans que arribés el seu full: es pinten quan arriba
let tard = [];
quanArribi((f) => {
  if (!f.startsWith('icones')) return;
  const L = tard;
  tard = L.filter(([name]) => !iconaAPunt(name));
  for (const [name, pinta] of L) if (iconaAPunt(name)) pinta();
});

// Icona de tinta com a element; `size` en unitats de pantalla (360 = amplada del joc)
export function iconEl(name, size) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  const pinta = () => cv.getContext('2d').drawImage(icon(name, px), 0, 0);
  if (iconaAPunt(name)) pinta();
  else tard.push([name, pinta]);
  return cv;
}

// La cara d'un personatge o d'un heroi, dins del seu anell (vegeu cares.js); `size` en unitats de pantalla
export function caraEl(id, size, anell) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona cara');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  const pinta = () => pintaCara(cv.getContext('2d'), id, 0, 0, px, anell);
  if (caresAPunt()) pinta();
  else carrega(['cares']).then(pinta);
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
    camp.tab = null;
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
  const box = el('div', 'fusio');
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
// `zone`: on es baixa, amb l'article («al Pantà»). `offers`: [{ id, name, icon, curse, prize: { gold, sparks } }]. `onPick(id)` rep null si es baixa sense pacte.
// `forced`: s'ha de triar per força (el Pou)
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
    tx.append(el('div', 'premi', p.prize.gold ? T('Quan caigui el cap: +{or} d’or, +{esp} espurnes i un botí més rar', { or: p.prize.gold, esp: p.prize.sparks }) : T('Quan caigui el cap: +{esp} espurnes', { esp: p.prize.sparks })));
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
  if (hiEs(SPRITES[name].img)) pinta();
  else carrega([SPRITES[name].img]).then(pinta);
  return cv;
}

// Retrat il·lustrat d'un heroi com a element; `width` en unitats de pantalla
function portraitEl(id, width) {
  const k = (width * unit() * dprOf()) / PORTRAIT.w;
  const cv = el('canvas', 'pintura');
  cv.width = Math.round(PORTRAIT.w * k);
  cv.height = Math.round(PORTRAIT.h * k);
  cv.style.width = `calc(var(--u) * ${width})`;
  cv.style.height = `calc(var(--u) * ${Math.round((width * PORTRAIT.h) / PORTRAIT.w)})`;
  const c = cv.getContext('2d');
  c.scale(cv.width / PORTRAIT.w, cv.height / PORTRAIT.h);
  portrait(c, id);
  if (!imatgesRetrat(id).every(hiEs)) carrega(imatgesRetrat(id)).then(() => portrait(c, id));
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

const shake = (node) => {
  A.play('deny');
  node.classList.remove('no');
  void node.offsetWidth;
  node.classList.add('no');
};

function price(cost, can) {
  const p = el('div', `preu espurna${can ? '' : ' car'}`);
  p.append(String(cost), iconEl('spark', 18));
  return p;
}

// El que fa l'heroi a l'Eixam: els cors amb què hi entra, el seu tret amb les xifres del rang que té, i l'artefacte amb què surt
function tretEixam(save, id, level, rank) {
  const d = TRETS[id];
  const box = el('div', 'habilitat eixam');
  const cap = el('span', 'on');
  const cors = el('span', 'cors');
  for (let i = 0; i < alEixam(id, level, META.metaOf(save)).hp / 2; i++) cors.append(iconEl('heart', 11));
  cap.append(el('i', null, 'A l’Eixam'), cors);
  const que = el('span', 'que');
  que.append(el('b', null, put(`${tr(d.name)}${['', ' II', ' III', ' IV'][rank]}`)), ` ${tretDiu(id, rank, num)}`);
  const surt = el('span', 'surt');
  surt.append(iconEl(INICI[id], 17), el('span', null, T('Surt amb: {x}', { x: tr(ARTEFACTES[INICI[id]].name) })));
  const tx = el('span', 'tx');
  tx.append(cap, que, surt);
  box.append(iconEl(d.icon, 26), tx);
  return box;
}

function heroCard(c, id) {
  const { save } = c.o;
  const h = HEROES[id];
  const owned = save.heroes.includes(id);
  const picked = save.hero === id;
  const card = el('button', `carta heroi${picked ? ' triat' : ''}${owned ? '' : ' tancat'}`);
  card.type = 'button';
  card.dataset.id = id;
  frame(card, { fill: picked ? '#22262c' : '#201f26', inner: picked ? '#2f8fa0' : RAR_LINE[0], seed: hash(id) });
  const ic = el('div', 'retrat');
  ic.append(portraitEl(id, 76));
  if (!owned) ic.append(iconEl('lock', 24));
  const tx = el('div', 'tx');
  // El nivell propi de l'heroi: el que ja ha guanyat i el que ve
  const lv = META.heroLevel(save, id);
  const gn = gains(id, lv.level);
  const stats = el('div', 'dades');
  const hearts = el('span', 'cors');
  for (let i = 0; i < (h.hp + gn.hp) / 2; i++) hearts.append(iconEl('heart', 13));
  stats.append(hearts, el('span', null, T('Atac {n}', { n: h.atk + gn.atk })), el('span', null, h.speed > 1 ? 'Ràpida' : h.speed < 1 ? 'Lent' : ''));
  const skill = el('div', 'habilitat');
  // Amb la variant triada, la targeta explica la variant
  if (owned && META.usesAlt(save, id)) skill.append(el('b', null, h.alt.name), ` ${h.alt.desc}`);
  else skill.append(el('b', null, `${h.skillName}${['', ' II', ' III', ' IV'][gn.rank]}`), ` ${h.skillDesc}${gn.rank ? ` ${h.ranks[gn.rank - 1].now}` : ''}`);
  tx.append(el('div', 'nom', h.name));
  if (owned) tx.append(levelRow(lv));
  tx.append(stats, el('div', 'desc', h.desc), skill);
  for (const p of gn.mods) {
    const perk = el('div', 'habilitat');
    perk.append(el('b', null, p.name), ` ${p.desc}`);
    tx.append(perk);
  }
  tx.append(tretEixam(save, id, lv.level, gn.rank));
  const next = owned ? META.heroNext(save, id) : null;
  if (next) {
    // Botó dins la targeta: puja aquest heroi sense triar-lo
    const up = el('span', `pujada${META.canLevel(save, id) ? ' pot' : ''}`);
    up.setAttribute('role', 'button');
    up.setAttribute('aria-label', T('Puja {name} al nivell {n}', { name: h.name, n: next.level }));
    const nx = el('span', 'seguent');
    nx.append(T('Nivell {n}: ', { n: next.level }), el('b', null, next.title));
    up.append(nx, el('b', 'cost', String(lv.need)), iconEl('granat', 15));
    up.addEventListener('click', (ev) => {
      ev.stopPropagation();
      levelUp(c, id, up);
    });
    tx.append(up);
  }
  if (owned) tx.append(masteryRow(c, id));
  const side = el('div', 'costat');
  if (picked) side.append(iconEl('check', 22), el('span', 'estat', 'Triat'));
  else if (owned) side.append(el('span', 'estat tria', 'Tria'));
  else side.append(price(h.cost, save.sparks >= h.cost));
  card.append(ic, tx, side);
  card.addEventListener('click', () => {
    if (picked) return;
    if (owned) META.pickHero(save, id);
    else if (!META.buyHero(save, id)) {
      shake(card);
      return;
    }
    A.play(owned ? 'pick' : 'buy');
    c.o.onChange('hero', owned ? null : id);
    hubRefresh(owned ? null : id);
  });
  return card;
}

// Tres rombes: un per repte, ple si ja és fet
function gems(m) {
  const box = el('span', 'gemmes');
  for (const r of m.list) box.append(el('i', r.done ? 'fet' : ''));
  return box;
}

// Fila de mestria de la targeta d'un heroi: els tres reptes d'un cop d'ull. Tocar-la n'obre el detall sense triar l'heroi.
function masteryRow(c, id) {
  const { save } = c.o;
  const m = META.mastery(save, id);
  const row = el('span', `mestria${m.open ? ' oberta' : ''}`);
  row.setAttribute('role', 'button');
  row.setAttribute('aria-label', T('Mestria de {name}', { name: HEROES[id].name }));
  row.append(gems(m), el('span', 'etq', m.open ? (META.usesAlt(save, id) ? 'Variant triada' : 'Variant oberta') : T('Mestria {n}/{total}', { n: m.done, total: m.total })), el('span', 'mes', '›'));
  row.addEventListener('click', (ev) => {
    ev.stopPropagation();
    A.play('tap');
    mastery({ save, id, onChange: () => c.o.onChange('alt', id), onClose: () => hubRefresh() });
  });
  return row;
}

// Panell de mestria d'un heroi: els tres reptes amb el seu avenç i la variant de l'habilitat que obren
export function mastery({ save, id, onChange, onClose }) {
  const h = HEROES[id];
  const m = META.mastery(save, id);
  const body = el('div', 'cos ajustos reptes');
  body.append(el('h2', 'titol', T('Mestria de {name}', { name: h.name })), el('p', 'sub', m.open ? 'Has superat els tres reptes.' : 'Supera els tres reptes per obrir una variant de l’habilitat.'));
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

// Nivell d'un heroi, amb la barra de granats que té per pujar-lo
function levelRow(lv) {
  const row = el('div', 'nivell');
  row.append(el('b', null, T('Nivell {n}', { n: lv.level })));
  if (lv.need === null) row.append(el('span', null, 'màxim'));
  else {
    const bar = el('div', 'barra');
    const fill = el('i');
    fill.style.width = `${Math.round((lv.into / lv.need) * 100)}%`;
    bar.append(fill);
    row.append(bar, el('span', null, `${lv.into}/${lv.need}`));
  }
  return row;
}

function upgradeCard(c, u) {
  const { save } = c.o;
  const lvl = META.levelOf(save, u.id);
  const cost = META.costOf(save, u.id);
  const card = el('button', `carta millora${cost === null ? ' ple' : ''}`);
  card.type = 'button';
  card.dataset.id = u.id;
  frame(card, { fill: '#201f26', inner: cost === null ? '#2f8fa0' : RAR_LINE[0], seed: hash(u.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(`m_${u.id}`, 40));
  const tx = el('div', 'tx');
  const pips = el('span', 'punts');
  for (let i = 0; i < u.cost.length; i++) pips.append(el('i', i < lvl ? 'ple' : null));
  const head = el('div', 'nom');
  head.append(u.name, pips);
  tx.append(head, el('div', 'desc', u.desc));
  if (u.sub) tx.append(el('div', 'a-eixam', u.sub));
  const side = el('div', 'costat');
  if (cost === null) side.append(el('span', 'estat', 'Màxim'));
  else side.append(price(cost, save.sparks >= cost));
  card.append(ic, tx, side);
  card.addEventListener('click', () => {
    if (cost === null) return;
    if (!META.buyUpgrade(save, u.id)) {
      shake(card);
      return;
    }
    A.play('buy');
    c.o.onChange('upgrade', u.id);
    hubRefresh(u.id);
  });
  return card;
}

// Apartats de la pantalla d'inici que omplen el mig (vegeu panells.js)
const PANELS = { equip: EQUIP.equip, modes: PANELL.modes, graus: PANELL.graus, rang: PANELL.ranquing, cofres: PANELL.chestsPanel, missions: PANELL.missionsPanel, regal: PANELL.giftPanel, fites: fitesPanel };

// Torna a pintar la pantalla d'inici (després d'una compra o en canviar d'apartat). `flash`: la targeta que s'acaba de comprar.
export function hubRefresh(flash = null) {
  const c = camp;
  if (!c) return;
  const { save } = c.o;
  if (flash) c.counting = false;
  if (!c.counting) c.count.textContent = String(save.sparks);
  c.granats.textContent = String(save.granats);
  // Punts d'avís: el que es pot recollir, obrir o pujar
  const marks = {
    missions: COFRES.pending(save) > 0 || save.proeses.noves.length > 0,
    cofres: COFRES.chests(save) > 0,
    regal: COFRES.giftReady(save, c.o.day),
    fites: CODEX.claimable(save) > 0,
    herois: save.heroes.some((id) => META.canLevel(save, id)),
    equip: potMillorar(save).length > 0 || potCombinar(save),
    millores: META.UPGRADES.some((u) => META.costOf(save, u.id) !== null && META.costOf(save, u.id) <= save.sparks),
  };
  const mark = () => {
    for (const b of c.node.querySelectorAll('[data-va]')) {
      const va = b.dataset.va;
      b.classList.toggle('actiu', va === (c.tab || 'jugar'));
      b.classList.toggle('pendent', !!marks[va]);
    }
  };
  mark();
  c.node.classList.toggle('panell', !!c.tab);
  const again = !!c.list && c.kept === `${c.tab}/${c.sub}`;
  const keep = again ? c.list.scrollTop : 0;
  c.kept = `${c.tab}/${c.sub}`;
  c.mid.textContent = '';
  c.list = null;
  if (!c.tab) {
    home(c);
    mark();
    return;
  }
  if (c.tab === 'codex') {
    codexPanel(c, keep, flash);
    return;
  }
  let list;
  if (PANELS[c.tab]) list = PANELS[c.tab](c);
  else {
    const herois = c.tab === 'herois';
    const head = el('div', 'cap');
    head.append(el('h2', 'titol', herois ? 'Herois' : 'Millores'), el('p', 'sub', herois ? 'Cada heroi juga diferent. Els granats el pugen de nivell.' : 'Les millores valen per a totes les partides.'));
    list = el('div', 'rotlle');
    if (herois) for (const id of Object.keys(HEROES)) list.append(heroCard(c, id));
    else for (const u of META.UPGRADES) list.append(upgradeCard(c, u));
    c.mid.append(head, list);
  }
  c.list = list;
  list.scrollTop = keep;
  // En obrir una llista, el que hi ha triat s'ha de veure sencer. Als modes, el que s'ha de veure és el principal, que és a dalt
  const on = !again && !list.querySelector('.mapa.principal') && list.querySelector('.carta.triat');
  if (on) list.scrollTop = Math.max(0, on.offsetTop - (on.offsetParent === list ? 0 : list.offsetTop) + on.offsetHeight + 14 - list.clientHeight);
  if (flash) {
    const hit = [...list.children].find((n) => n.dataset.id === flash) || list.querySelector('.triat');
    if (hit) hit.classList.add('comprat');
  }
}

// Obre un apartat (o torna a l'inici, amb null)
export function hubOpen(tab, sub = null) {
  const c = camp;
  if (!c || c.leaving) return;
  if (sub) c.sub = sub;
  c.tab = tab;
  hubRefresh();
}

// Puja un heroi de nivell amb granats
function levelUp(c, id, node) {
  if (c.leaving) return;
  const up = META.levelUp(c.o.save, id);
  if (!up) {
    shake(node);
    return;
  }
  A.play('buy');
  c.o.onChange('nivell', id);
  c.fresh = up;
  hubRefresh(c.tab ? id : null);
}

// L'inici: la missió que toca a dalt, els botons als costats, l'heroi (dibuixat a sota, vegeu inici.js) i el botó de jugar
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
  // Missió: primer la que es pot cobrar; si no, la que està més a prop
  const list = COFRES.missions(save).filter((m) => !m.paid);
  const m = list.find((x) => x.done) || [...list].sort((a, b) => b.n / b.goal - a.n / a.goal)[0];
  if (m) {
    const strip = el('button', `tira${m.done ? ' feta' : ''}`);
    strip.type = 'button';
    frame(strip, { fill: 'rgba(20,19,25,0.86)', inner: false, line: 1, brush: 4, k: 2, seed: 23 });
    const tx = el('div', 'tx');
    tx.append(el('b', null, T(m.text, { n: m.goal })), PANELL.progressRow(m));
    strip.append(iconEl('missions', 22), tx, PANELL.prizeEl(m.prize, 17));
    strip.addEventListener('click', () => {
      A.play('tab');
      hubOpen('missions');
    });
    c.mid.append(strip);
  }
  const cols = el('div', 'laterals');
  cols.append(
    side('esquerra', [
      ['missions', 'Missions', 'missions', () => hubOpen('missions')],
      ['cofres', 'Cofres', 'cofre', () => hubOpen('cofres')],
      ['regal', 'Regal', 'regal', () => hubOpen('regal')],
    ]),
    side('dreta', [
      ['rang', 'Rànquing', 'records', () => hubOpen('rang')],
      ['fites', 'Fites', 'fites', () => hubOpen('fites')],
      ['codex', 'Còdex', 'codex', () => hubOpen('codex')],
    ]),
  );
  c.mid.append(cols, el('div', 'aire'));

  // La placa de l'heroi: nom, nivell, granats i els dos botons
  const lv = META.heroLevel(save, save.hero);
  const plate = el('div', 'placa');
  const gem = el('div', 'gema');
  gem.append(el('b', null, String(lv.level)));
  const col = el('div', 'tx');
  col.append(el('div', 'nom', HEROES[save.hero].name), levelRow(lv));
  plate.append(gem, col);
  const next = META.heroNext(save, save.hero);
  if (c.fresh) {
    // Acaba de pujar: es diu què ha guanyat
    plate.classList.add('puja');
    const p = el('p', 'guany');
    p.append(T('Nivell {n}: ', { n: c.fresh.level }), el('b', null, c.fresh.title));
    c.mid.append(p);
    c.fresh = null;
  }
  const row = el('div', 'accions');
  if (next) {
    const can = META.canLevel(save, save.hero);
    const up = button('Puja de nivell', () => levelUp(c, save.hero, up), `petit puja${can ? ' pot' : ''}`);
    up.append(iconEl('granat', 15), el('b', null, String(lv.need)));
    row.append(up);
  }
  row.append(button('Canvia d’heroi', () => hubOpen('herois'), 'petit canvia'));
  const qui = el('div', 'qui');
  qui.append(plate, row);
  c.mid.append(qui);

  // De què va el joc, en una frase: fins que s'han fet uns quants viatges
  if (save.stats.nits < 3) c.mid.append(el('p', 'pista', 'Tu camines, els artefactes ataquen sols'));

  // Jugar és sempre l'Eixam, amb el grau que hi ha triat. Als costats, els altres modes i la dificultat
  const play = el('div', 'juga');
  const wing = (cls, icon, label, fn) => {
    const b = el('button', `ala ${cls}`);
    b.type = 'button';
    frame(b, { fill: '#26242d', inner: RAR_LINE[0], seed: hash(cls) });
    b.append(iconEl(icon, 26), el('span', null, label), el('i', 'avis'));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving) return;
      A.play('tab');
      fn();
    });
    return b;
  };
  const go = button('Juga', () => c.start(), 'baixa', { fill: '#3a3236', marc: 'or' });
  const grau = META.gradeOf(save);
  go.append(el('small', null, GRAUS[grau].name));
  const modes = wing('modes', 'modes', 'Modes', () => hubOpen('modes'));
  // Punt vermell si la Mina d'avui encara està per fer
  if (META.isOpen(save, DUNGEONS.findIndex((x) => x.mine)) && !COFRES.mineDone(save, c.o.day)) modes.classList.add('pendent');
  const graus = wing(`graus n${grau}`, `grau${grau}`, 'Dificultat', () => hubOpen('graus'));
  // I si s'ha obert un grau nou i encara no s'ha mirat
  if ((save.rec.grau || 0) > (save.grauVist || 0)) graus.classList.add('pendent');
  play.append(modes, go, graus);
  c.mid.append(play);
}

// Les fites: primer les que es poden cobrar, després les que falten i, al final, les cobrades
function fitesPanel(c) {
  const fs = CODEX.fites(c.o.save);
  const head = el('div', 'cap');
  head.append(el('h2', 'titol', 'Fites'), el('p', 'sub', T('{n} de {m} cobrades', { n: fs.filter((f) => f.paid).length, m: fs.length })));
  const rank = (f) => (f.done && !f.paid ? 0 : f.paid ? 2 : 1);
  const list = el('div', 'rotlle codex de-fites');
  for (const f of [...fs].sort((a, b) => rank(a) - rank(b))) list.append(fitaCard(c, f));
  c.mid.append(head, list);
  return list;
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

function fitaCard(c, f) {
  const { save } = c.o;
  const can = f.done && !f.paid;
  const card = el(can ? 'button' : 'div', `carta fitxa fita${can ? ' cobra' : f.paid ? ' cobrada' : ''}`);
  if (can) card.type = 'button';
  card.dataset.id = f.id;
  frame(card, { fill: can ? '#22262c' : '#201f26', inner: can ? '#2f8fa0' : RAR_LINE[0], seed: hash(f.id) });
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', f.name), el('div', 'desc', f.desc));
  if (!f.paid) {
    const bar = el('div', 'barra');
    const fill = el('i');
    fill.style.width = `${Math.round((f.n / f.goal) * 100)}%`;
    bar.append(fill);
    const row = el('div', 'avanc');
    row.append(bar, el('span', null, `${num(f.n)}/${num(f.goal)}`));
    tx.append(row);
  }
  const side = el('div', 'costat');
  if (f.paid) side.append(iconEl('check', 22), el('span', 'estat', 'Cobrada'));
  else {
    const p = el('div', `preu espurna${can ? '' : ' car'}`);
    p.append(`+${f.prize}`, iconEl('spark', 18));
    side.append(p);
    if (can) side.append(el('span', 'estat tria', 'Cobra'));
  }
  card.append(tx, side);
  if (can) {
    card.addEventListener('click', () => {
      if (!camp || camp.leaving || !CODEX.claim(save, f.id)) return;
      A.play('buy');
      c.o.onChange('fita', f.id);
      hubRefresh(f.id);
    });
  }
  return card;
}

// o: { save, day, gained, stats(), onStart, onChange(kind, id), onSettings }
export function hub(o) {
  hubClose();
  close(true);
  const node = el('div', 'camp');
  const top = el('header', 'dalt');
  const coin = (cls, icon, value, seed) => {
    const x = el('div', `xip ${cls}`);
    const b = el('b', null, String(value));
    x.append(iconEl(icon, 20), b);
    frame(x, { fill: '#1c1b21', inner: false, line: 1, brush: 4, k: 2, seed });
    return [x, b];
  };
  const [chip, count] = coin('espurnes', 'spark', o.save.sparks - (o.gained || 0), 17);
  const [glass, granats] = coin('granats', 'granat', o.save.granats, 19);
  const gear = el('button', 'roda');
  gear.type = 'button';
  gear.setAttribute('aria-label', tr('Ajustos'));
  gear.append(iconEl('gear', 24));
  gear.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tap');
    o.onSettings();
  });
  const right = el('div', 'dreta');
  right.append(chip, glass, gear);
  const nom = el('img', 'marca');
  nom.src = 'assets/art/titol.webp';
  nom.alt = 'Rebot';
  top.append(nom, right);
  const mid = el('section', 'mig');
  const nav = el('nav', 'baix');
  for (const [name, label, icon] of [['herois', 'Herois', 'nav_herois'], ['equip', 'Equip', 'nav_equip'], ['jugar', 'Jugar', 'eixam'], ['millores', 'Millores', 'nav_millores'], ['receptari', 'Receptari', 'llibre']]) {
    const b = el('button', 'pestanya');
    b.type = 'button';
    b.dataset.va = name;
    b.append(iconEl(icon, 30), el('span', null, label), el('i', 'avis'));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving || (name === 'jugar' && !camp.tab)) return;
      A.play('tab');
      if (name === 'receptari') PANELL.llibre(camp); // s'obre a sobre, tan gran com la pantalla
      else hubOpen(name === 'jugar' || camp.tab === name ? null : name);
    });
    nav.append(b);
  }
  const start = () => {
    if (!camp || camp.leaving) return;
    camp.leaving = true;
    o.onStart();
  };
  node.append(top, mid, nav);
  root().append(node);
  void node.offsetWidth;
  node.classList.add('on');
  camp = { node, o, mid, count, granats, chip, start, obre: hubOpen, tab: null, sub: 'enemics', list: null, leaving: false, counting: o.gained > 0 };
  hubRefresh();
  // Les espurnes de l'última partida es compten a la vista
  if (o.gained > 0) {
    const from = o.save.sparks - o.gained;
    const c = camp;
    const t0 = performance.now() + 450;
    const run = (now) => {
      if (camp !== c) return;
      const k = c.counting ? Math.max(0, Math.min(1, (now - t0) / 900)) : 1;
      c.chip.classList.toggle('puja', k > 0 && k < 1);
      if (k < 1) {
        c.count.textContent = String(Math.round(from + o.gained * (1 - (1 - k) * (1 - k))));
        requestAnimationFrame(run);
        return;
      }
      c.counting = false;
      c.count.textContent = String(o.save.sparks);
    };
    count.textContent = String(from);
    requestAnimationFrame(run);
  }
}

// Botó de pausa de la partida (a baix a la dreta)
let pauseBtn = null;
export function pauseButton(on, onClick) {
  if (pauseBtn) pauseBtn.remove();
  pauseBtn = null;
  if (!on) return;
  const b = el('button', 'pausa');
  b.type = 'button';
  b.setAttribute('aria-label', tr('Pausa'));
  b.append(iconEl('pause', 20));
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
  body.append(box);
  const done = (fn) => () => {
    close();
    if (fn) fn();
  };
  const torna = button(o.run ? 'Continua' : 'Torna', done(o.onClose));
  if (o.run) {
    // Per molt que s'hi porti, el botó de continuar sempre queda a la vista
    const peu = el('div', 'peu-fix');
    peu.append(torna);
    body.append(peu);
  } else body.append(torna);
  if (o.onSkip) body.append(button('Salta el tutorial', done(o.onSkip), 'fluix'));
  else if (o.run) body.append(sureButton('Abandona la partida', 'Segur? Torna a tocar per abandonar', done(o.onQuit)));
  else body.append(sureButton('Esborra el progrés', 'Segur? Es perd tot. Torna a tocar', done(o.onReset)), el('p', 'versio', `Rebot ${VERSION}`));
  show(body, 'fosc').back = done(o.onClose);
}

// El lloc del rànquing després d'un viatge: la teva cara, a qui s'acaba de passar per primer cop i què falta per al següent
const CARES_FI = 5;
function rangEl({ lloc, millor, curt, passats, seguent, hero }) {
  const box = el('div', `rang-fi${passats.length ? ' puja' : ''}`);
  const tx = el('div', 'tx');
  tx.append(el('b', null, T('Lloc {n} del rànquing', { n: lloc })));
  if (passats.length) {
    const L = el('div', 'cares');
    L.append(el('span', null, 'Has passat'));
    for (const id of passats.slice(-CARES_FI).reverse()) L.append(caraEl(id, 27, 'ferro'));
    if (passats.length > CARES_FI) L.append(el('span', null, `+${passats.length - CARES_FI}`));
    tx.append(L);
  }
  // El que falta es compta des del rècord: si aquest viatge no l'ha millorat, es diu quin és
  tx.append(el('span', 'desc', curt ? T('El teu rècord: {n} punts', { n: num(millor) }) : seguent ? ambNom('Et falten {n} punts per passar {name}.', seguent.name, { n: num(seguent.falten) }) : 'Ets el primer.'));
  box.append(caraEl(hero, 50, lloc <= 3 ? 'or' : 'esmalt'), tx);
  return box;
}

// Final de partida: l'heroi, fins on has arribat, les xifres i les espurnes.
// `path` = { zones: [noms], len, zone, step, deep: nom del fons si s'hi ha arribat }; `stats` = [[xifra, etiqueta]]
// loot: { granats, chests: [ids] } — els granats i els cofres que s'han guanyat
// mastery: { rows: [{ name, n, goal, done, gain, fresh }], opened } — els reptes de l'heroi que han avançat i la variant, si s'acaba d'obrir
// viatge: { punts, mapes: [{ icon, name, fet, ara }] }, a l'Eixam
// rang: el que en diu RANG.apunta, i `hero`: el lloc del rànquing on es queda (vegeu rang.js)
export function ending({ won, title, sub, note, hero, path, viatge = null, rang = null, stats, relics, mal = null, trob = [], loot, feats = [], mastery: mst, sparks, tip, onAgain, onDone }) {
  const body = el('div', 'cos final');
  if (hero) {
    const fig = el('div', `figura ${won ? 'guany' : 'derrota'}`);
    fig.append(spriteEl(hero, 78));
    body.append(fig);
  }
  body.append(el('h2', `titol gran ${won ? 'guany' : 'derrota'}`, title), el('p', 'sub', sub));
  const compten = []; // les xifres que pugen comptant: [element, valor]
  if (viatge) {
    // Els mapes, l'un darrere l'altre, i els punts que s'han fet
    const way = el('div', 'parades');
    viatge.mapes.forEach((m, i) => {
      if (i) way.append(el('i', viatge.mapes[i - 1].fet ? 'fet' : ''));
      const p = el('div', `parada${m.fet ? ' feta' : ''}${m.ara ? ' ara' : ''}`);
      const ic = el('span', 'ic');
      ic.append(iconEl(m.icon, 34));
      if (m.fet) ic.append(iconEl('check', 15));
      p.append(ic, el('span', null, m.name));
      way.append(p);
    });
    const pt = el('p', 'gran-punts');
    const n = el('b', null, '0');
    pt.append(n, el('span', null, 'punts'));
    compten.push([n, viatge.punts, '']);
    body.append(way, pt);
  }
  if (note) body.append(el('p', 'avis', note));
  if (rang) body.append(rangEl(rang));
  if (path) {
    // Un punt per sala i un rombe per cada cap final
    const way = el('div', 'cami');
    path.zones.forEach((name, z) => {
      const part = el('div', `tram${z === path.zone && !won && !path.deep ? ' ara' : ''}`);
      const dots = el('div', 'punts');
      for (let i = 0; i < path.len; i++) {
        const done = won || z < path.zone || (z === path.zone && i < path.step - 1);
        const here = !won && z === path.zone && i === path.step - 1;
        dots.append(el('i', `${i === path.len - 1 ? 'cap ' : ''}${done ? 'fet' : here ? 'aqui' : ''}`));
      }
      part.append(dots, el('span', null, name));
      way.append(part);
    });
    if (path.deep) {
      // El fons: una sola sala, la del cap amagat
      const part = el('div', `tram${won ? '' : ' ara'}`);
      const dots = el('div', 'punts');
      dots.append(el('i', `cap ${won ? 'fet' : 'aqui'}`));
      part.append(dots, el('span', null, path.deep));
      way.append(part);
    }
    body.append(way);
  }
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 41 });
  const grid = el('div', `xifres${stats.some(([v]) => String(v).length > 5) ? ' llargues' : ''}`);
  for (const [val, k] of stats) {
    const cell = el('div', 'xifra');
    cell.append(el('b', null, String(val)), el('span', null, k));
    grid.append(cell);
  }
  box.append(grid);
  if (relics.length) {
    const rr = el('div', 'reliquies');
    for (const id of relics) rr.append(iconEl(id, id.includes('+') ? 32 : 26));
    box.append(rr);
    if (trob.length) {
      const tb = el('div', 'reliquies de-troballes');
      tb.append(...trobEl(trob));
      box.append(tb);
    }
  }
  if (mal) box.append(mal);
  if (mst && mst.rows.length) {
    // Reptes de l'heroi que han avançat en aquesta partida
    const rp = el('div', 'avenc');
    for (const r of mst.rows) {
      const row = el('div', `fila${r.fresh ? ' fet' : ''}`);
      const val = el('b');
      if (r.done) val.append(iconEl('check', 16));
      else val.textContent = `${r.n}/${r.goal}`;
      row.append(el('span', null, r.fresh ? T('Repte superat: {name}', { name: r.name }) : T('Repte: {name}', { name: r.name })), val);
      rp.append(row);
    }
    if (mst.opened) {
      rp.append(el('p', 'oberta', T('Variant oberta: {name}. Tria-la a la targeta de l’heroi.', { name: mst.opened })));
      setTimeout(() => rp.isConnected && A.play('buy'), 1300);
    }
    box.append(rp);
  }
  if (feats.length) {
    // Proeses de l'Eixam fetes en aquesta nit: el premi ja s'ha cobrat
    const rp = el('div', 'avenc proeses');
    for (const id of feats) {
      const p = PROESES[id];
      const row = el('div', 'fila fet');
      const tx = el('div', 'tx');
      tx.append(el('b', null, p.name), el('span', null, p.obre ? T(queObre(p).ulti ? 'Ulti nova: {name}' : 'Artefacte nou: {name}', { name: tr(queObre(p).name) }) : 'Proesa de l’Eixam'));
      row.append(tx, PANELL.featPrize(p, 22));
      rp.append(row);
    }
    setTimeout(() => rp.isConnected && A.play('buy'), 1300);
    box.append(rp);
  }
  const sp = el('div', 'fila espurnes');
  const mes = el('span', null, '+0');
  const val = el('b');
  val.append(mes, iconEl('spark', 22));
  compten.push([mes, sparks, '+']);
  sp.append(el('span', null, 'Espurnes guanyades'), val);
  box.append(sp);
  if (loot && loot.granats) {
    const vr = el('div', 'fila granats');
    const n = el('b');
    n.append(`+${loot.granats}`, iconEl('granat', 22));
    vr.append(el('span', null, 'Granats guanyats'), n);
    box.append(vr);
  }
  if (loot && loot.chests.length) {
    const cr = el('div', 'fila cofres');
    const n = el('b');
    for (const id of loot.chests) n.append(spriteEl(`cofre_${id}`, 32));
    cr.append(el('span', null, loot.chests.length === 1 ? 'Cofre per obrir' : 'Cofres per obrir'), n);
    box.append(cr);
  }
  if (tip) box.append(el('p', 'consell', tip));
  body.append(box);
  // Els punts i les espurnes pugen comptant; sense animacions, surten de cop
  const calm = ACC.calm;
  const t0 = performance.now();
  const count = () => {
    const k = calm ? 1 : Math.min(1, (performance.now() - t0 - 350) / 700);
    for (const [e, n, abans] of compten) e.textContent = `${abans}${num(Math.round(n * Math.max(0, k) ** 0.6))}`;
    if (k < 1 && mes.isConnected) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  let done = false;
  const leave = (fn) => () => {
    if (done) return;
    done = true;
    close();
    fn();
  };
  // Els botons, sempre a la vista: si el resum és més llarg que la pantalla, passa per sota
  const peu = el('div', 'peu-fix');
  if (onAgain) peu.append(button('Torna-hi', leave(onAgain), 'fluix'));
  peu.append(button('Torna al campament', leave(onDone)));
  body.append(peu);
  show(body, 'fosc');
}
