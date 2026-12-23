// ui.js — panells per sobre del joc (HTML), amb marcs dibuixats a tinta.
import { shape, rng } from './ink.js';
import { icon } from './icons.js';
import { RELIC, RELICS, FUSIONS, SETS, fusionOf, rarityOf, setCounts, setGain, setState } from './relics.js';
import { SPRITES, PORTRAIT, portrait } from './art.js';
import { HEROES, VERSION } from './data.js';
import * as META from './meta.js';
import { DUNGEONS, NIGHT } from './run.js';
import * as CODEX from './codex.js';
import { gains } from './herois.js';
import * as A from './audio.js';
import { T, tr, num, put, LANGS, getLang } from './i18n.js';
import { ACC, SIZES } from './acces.js';

const RAR_LINE = ['#4a4750', '#5d5963', '#2f8fa0', '#b98a2c', '#c9613a'];
const CURSE_LINE = '#7d4fc2';
const root = () => document.getElementById('ui');
const unit = () => (document.getElementById('app').clientWidth || 360) / 360;
const dprOf = () => Math.min(window.devicePixelRatio || 1, 3);
let current = null;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = tr(text);
  return e;
};

const hash = (str) => {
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

function drawFrame(cv, w, h, o) {
  const dpr = dprOf();
  const k = unit() * (o.k || 2.3); // píxels de pantalla per unitat de tinta
  cv.width = Math.max(1, Math.round(w * dpr));
  cv.height = Math.max(1, Math.round(h * dpr));
  const c = cv.getContext('2d');
  c.scale(dpr * k, dpr * k);
  const W = w / k;
  const H = h / k;
  const seed = o.seed || 3;
  const edge = rough(W, H, 1.3, seed);
  // Fons pla amb una ombra molt suau, vora fina i un filet interior
  shape(c, edge, { fill: o.fill || '#17161b', line: 0, seed, shade: o.shade ?? 0.22, light: o.light ?? 0.03, hatch: 0 });
  shape(c, edge, { fill: null, line: (o.line ?? 1.25) * 0.5, seed, stroke: o.stroke, amp: 0.06 });
  if (o.inner !== false) shape(c, rough(W, H, 3.4, seed + 7, 1.6), { fill: null, line: 0.26, seed: seed + 7, stroke: o.inner || RAR_LINE[0], amp: 0.05 });
}

// Posa un marc de tinta de fons a un element (es redibuixa si canvia de mida)
export function frame(node, o = {}) {
  const cv = el('canvas', 'marc');
  node.prepend(cv);
  const seed = o.seed || 1 + Math.floor(Math.random() * 900);
  let last = '';
  const paint = () => {
    const w = node.clientWidth;
    const h = node.clientHeight;
    if (!w || !h || last === `${w}x${h}`) return;
    last = `${w}x${h}`;
    drawFrame(cv, w, h, { ...o, seed });
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(node);
  requestAnimationFrame(paint);
  return node;
}

// Icona de tinta com a element; `size` en unitats de pantalla (360 = amplada del joc)
export function iconEl(name, size) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  cv.getContext('2d').drawImage(icon(name, px), 0, 0);
  return cv;
}

function button(text, onClick, cls = '') {
  const b = el('button', `boto ${cls}`);
  b.type = 'button';
  b.append(el('span', null, text));
  frame(b, cls.includes('fluix') ? { fill: '#24232a', inner: false, line: 1, brush: 5, k: 2 } : { fill: '#ddd6c6', inner: false, line: 1.3, shade: 0.2, light: 0.2, brush: 7, dark: true, k: 2 });
  b.addEventListener('click', (e) => {
    A.play('tap');
    onClick(e);
  });
  return b;
}

function show(body, cls = '') {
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

function relicCard(r, right = null, owned = null) {
  const c = el('button', `carta r${r.rar || 0}${r.curse ? ' maleida' : ''}`);
  c.type = 'button';
  frame(c, { fill: r.curse ? '#221d2b' : '#201f26', inner: r.curse ? CURSE_LINE : RAR_LINE[r.rar || 0], seed: hash(r.id) });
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
export function pact({ zone, offers, onPick }) {
  const body = el('div', 'cos altar pacte');
  body.append(el('h2', 'titol', 'Pacte'), el('p', 'sub', T('Abans de baixar {zona}: una maledicció fins al cap, a canvi de més botí.', { zona: zone })));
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
  body.append(button('Baixa sense pacte', () => {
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

// Llista de les relíquies que portes (es pot fer córrer amb el dit)
export function relicList({ relics, onClose }) {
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
  relics.forEach((id, i) => {
    const c = relicCard(RELIC[id]);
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
function spriteEl(name, size, shadow = false) {
  const px = Math.round(size * unit() * dprOf());
  const cv = el('canvas', 'icona');
  cv.width = cv.height = px;
  cv.style.width = cv.style.height = `calc(var(--u) * ${size})`;
  const [bx, by, bw, bh] = SPRITES[name].box;
  const sc = px / Math.max(bw, bh);
  const c = cv.getContext('2d');
  c.translate((px - bw * sc) / 2, (px - bh * sc) / 2);
  c.scale(sc, sc);
  c.translate(-bx, -by);
  SPRITES[name].draw(c, 11);
  if (shadow) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#34313c';
    c.fillRect(0, 0, px, px);
  }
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
  portrait(c, id, 11);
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
  const next = owned ? META.heroNext(save, id) : null;
  if (next) {
    const nx = el('div', 'seguent');
    nx.append(T('Nivell {n}: ', { n: next.level }), el('b', null, next.title));
    tx.append(nx);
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

// Nivell d'un heroi amb la barra d'experiència. `from`: fracció des d'on s'omple (per animar-la).
function levelRow(lv, from = null) {
  const row = el('div', 'nivell');
  row.append(el('b', null, T('Nivell {n}', { n: lv.level })));
  if (lv.need === null) row.append(el('span', null, 'màxim'));
  else {
    const bar = el('div', 'barra');
    const fill = el('i');
    const to = lv.into / lv.need;
    fill.style.width = `${Math.round((from ?? to) * 100)}%`;
    if (from !== null) setTimeout(() => { fill.style.width = `${Math.round(to * 100)}%`; }, 500);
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

// Tria de calabós: les fletxes passen de l'un a l'altre (també els tancats, que diuen com s'obren) i, si ja l'has
// vençut, un botó l'enfosqueix. Tenir a la vista un de tancat no el tria: la partida surt amb el darrer d'obert.
function dungeonPicker(c) {
  const { save } = c.o;
  const i = c.look ?? save.dungeon;
  const d = DUNGEONS[i];
  const open = META.isOpen(save, i);
  const won = META.wonAt(save, i);
  const dark = open && i === save.dungeon && save.level > 0;
  const box = el('div', `calabos${open ? '' : ' tancat'}`);
  frame(box, { fill: dark ? '#1d1719' : '#1c1b21', inner: dark ? '#8a4a32' : RAR_LINE[0], seed: 53 + i });
  const arrow = (dir) => {
    const b = el('button', 'pas');
    b.type = 'button';
    b.setAttribute('aria-label', tr(dir < 0 ? 'Calabós anterior' : 'Calabós següent'));
    b.append(iconEl(dir < 0 ? 'fletxa_e' : 'fletxa_d', 22));
    b.disabled = !DUNGEONS[i + dir];
    b.addEventListener('click', () => {
      if (!camp || camp.leaving || !DUNGEONS[i + dir]) return;
      A.play('tab');
      c.look = i + dir;
      if (META.setDungeon(save, i + dir)) c.o.onChange('dungeon', i + dir);
      hubRefresh();
    });
    return b;
  };
  const tx = el('div', 'tx');
  tx.append(el('b', null, d.name));
  if (!open && d.vigil) tx.append(el('span', null, 'Tancat. Venç el primer cap d’una partida per obrir-la.'));
  else if (!open) tx.append(el('span', null, T('Tancat. Venç {name} per obrir-lo.', { name: tr(DUNGEONS[i - 1].to) })));
  else if (dark) {
    const info = META.darkInfo(i);
    tx.append(el('span', null, T('Més enemics, amb +{n} % de vida.', { n: info.hp })));
    if (info.deep) tx.append(el('span', null, 'Hi ha un cap amagat al fons.'));
  } else tx.append(el('span', null, d.desc));
  if (open && d.vigil && save.rec.vetlla) tx.append(el('span', 'record', T('Rècord: {n} hores de {total}', { n: save.rec.vetlla, total: NIGHT })));
  if (won) {
    const b = el('button', `fosc${dark ? ' actiu' : ''}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(dark));
    b.append(el('span', null, 'Versió fosca'), el('i', null, dark ? T('+{n} % d’espurnes', { n: META.darkInfo(i).sparks }) : won > 1 ? 'Superada' : 'Més difícil'));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving || !META.setLevel(save, dark ? 0 : 1)) return;
      A.play('tab');
      c.o.onChange('level', save.level);
      hubRefresh();
    });
    tx.append(b);
  }
  box.append(arrow(-1), tx, arrow(1));
  return box;
}

// Torna a pintar el campament (després d'una compra o en canviar de pestanya). `flash`: la targeta que s'acaba de comprar.
function hubRefresh(flash = null) {
  const c = camp;
  if (!c) return;
  const { save } = c.o;
  if (flash) c.counting = false;
  if (!c.counting) c.count.textContent = String(save.sparks);
  for (const [name, b] of Object.entries(c.tabs)) b.classList.toggle('actiu', c.tab === name);
  c.node.classList.toggle('panell', !!c.tab);
  c.go.querySelector('span').textContent = tr(DUNGEONS[save.dungeon].go);
  c.book.classList.toggle('actiu', c.tab === 'codex');
  c.book.classList.toggle('pendent', CODEX.claimable(save) > 0);
  const keep = c.list && c.kept === `${c.tab}/${c.sub}` ? c.list.scrollTop : 0;
  c.kept = `${c.tab}/${c.sub}`;
  c.mid.textContent = '';
  c.list = null;
  if (!c.tab) {
    // Qui ja ha jugat no necessita el consell de com es llança: el selector de calabós n'ocupa el lloc
    if (save.stats.runs > 0) c.mid.append(dungeonPicker(c));
    else if (c.o.hint) c.mid.append(el('p', 'pista', c.o.hint));
    return;
  }
  if (c.tab === 'codex') {
    codexPanel(c, keep, flash);
    return;
  }
  const herois = c.tab === 'herois';
  const head = el('div', 'cap');
  head.append(el('h2', 'titol', herois ? 'Herois' : 'Millores'), el('p', 'sub', herois ? 'Cada heroi juga diferent i té la seva habilitat.' : 'Les millores valen per a totes les partides.'));
  const list = el('div', 'rotlle');
  if (herois) for (const id of Object.keys(HEROES)) list.append(heroCard(c, id));
  else for (const u of META.UPGRADES) list.append(upgradeCard(c, u));
  c.mid.append(head, list);
  c.list = list;
  list.scrollTop = keep;
  if (flash) {
    const hit = [...list.children].find((n) => n.dataset.id === flash) || list.querySelector('.triat');
    if (hit) hit.classList.add('comprat');
  }
}

// El còdex del campament: tres pestanyes (enemics, relíquies i fites) damunt d'una llista
function codexPanel(c, keep, flash) {
  const { save } = c.o;
  const todo = CODEX.claimable(save);
  const head = el('div', 'cap');
  head.append(el('h2', 'titol', 'Còdex'));
  const subs = el('div', 'subpestanyes');
  const sub = (name, label, count, mark = false) => {
    const b = el('button', `sub${c.sub === name ? ' actiu' : ''}${mark ? ' pendent' : ''}`);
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
  const fs = CODEX.fites(save);
  subs.append(
    sub('enemics', 'Enemics', `${CODEX.seenBeasts(save)}/${CODEX.BEAST_IDS.length}`),
    sub('reliquies', 'Relíquies', `${CODEX.seenRelics(save)}/${RELICS.length}`),
    sub('fites', 'Fites', `${fs.filter((f) => f.paid).length}/${fs.length}`, todo > 0),
  );
  head.append(subs);
  const list = el('div', `rotlle codex de-${c.sub}`);
  if (c.sub === 'enemics') {
    for (const z of CODEX.BESTIARI) {
      list.append(el('h3', 'zona', z.zone));
      for (const [id, text] of z.list) list.append(beastCard(save, id, text));
    }
  } else if (c.sub === 'reliquies') {
    for (const r of RELICS) list.append(relicEntry(save, r));
    list.append(el('h3', 'zona', 'Fusions'));
    for (const f of FUSIONS) {
      const card = relicCard(f);
      card.classList.add('fitxa');
      card.querySelector('.rar').textContent = f.from.map((id) => tr(RELIC[id].name)).join(' + ');
      list.append(card);
    }
  } else {
    // Primer les que es poden cobrar, després les que falten i, al final, les cobrades
    const rank = (f) => (f.done && !f.paid ? 0 : f.paid ? 2 : 1);
    for (const f of [...fs].sort((a, b) => rank(a) - rank(b))) list.append(fitaCard(c, f));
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

// o: { save, gained, hint, onStart, onChange(kind, id), onSettings }
export function hub(o) {
  hubClose();
  close(true);
  const node = el('div', 'camp');
  const top = el('header', 'dalt');
  const chip = el('div', 'xip');
  const count = el('b', null, String(o.save.sparks - (o.gained || 0)));
  chip.append(iconEl('spark', 22), count);
  frame(chip, { fill: '#1c1b21', inner: false, line: 1, brush: 4, k: 2, seed: 17 });
  const gear = el('button', 'roda');
  gear.type = 'button';
  gear.setAttribute('aria-label', tr('Ajustos'));
  gear.append(iconEl('gear', 24));
  gear.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tap');
    o.onSettings();
  });
  // El còdex: un llibre a la barra de dalt, amb un punt d'avís quan hi ha alguna fita per cobrar
  const book = el('button', 'llibre');
  book.type = 'button';
  book.setAttribute('aria-label', tr('Còdex'));
  book.append(iconEl('llibre', 24), el('i', 'avis'));
  book.addEventListener('click', () => {
    if (!camp || camp.leaving) return;
    A.play('tab');
    camp.tab = camp.tab === 'codex' ? null : 'codex';
    hubRefresh();
  });
  const right = el('div', 'dreta');
  right.append(book, gear, chip);
  top.append(el('div', 'marca', 'Rebot'), right);
  const mid = el('section', 'mig');
  const nav = el('nav', 'baix');
  const tabs = {};
  const tab = (name, label, icon) => {
    const b = el('button', 'pestanya');
    b.type = 'button';
    b.append(iconEl(icon, 30), el('span', null, label));
    b.addEventListener('click', () => {
      if (!camp || camp.leaving) return;
      A.play('tab');
      camp.tab = camp.tab === name ? null : name;
      hubRefresh();
    });
    tabs[name] = b;
    return b;
  };
  const go = button('Baixa', () => {
    if (!camp || camp.leaving) return;
    camp.leaving = true;
    o.onStart();
  }, 'baixa');
  nav.append(tab('herois', 'Herois', 'nav_herois'), go, tab('millores', 'Millores', 'nav_millores'));
  node.append(top, mid, nav);
  root().append(node);
  void node.offsetWidth;
  node.classList.add('on');
  camp = { node, o, mid, count, chip, go, tabs, book, tab: null, sub: 'enemics', list: null, leaving: false, counting: o.gained > 0 };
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

// Un botó que demana confirmació: el segon toc és el que compta
function sureButton(text, sure, fn) {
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
// o: { run, opts, stats, note, onOpts, onQuit, onReset, onClose }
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
    for (const id of o.relics.slice(-8)) icons.append(iconEl(id, 24));
    const cap = el('div', 'fila');
    cap.append(el('span', null, 'Relíquies'), el('b', null, String(o.relics.length)));
    rel.append(cap, icons);
    rel.addEventListener('click', () => {
      A.play('tap');
      o.onRelics();
    });
    body.append(rel);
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
    row.append(el('span', null, 'Tutorial'), el('b', null, 'Repeteix'));
    row.addEventListener('click', () => {
      A.play('tap');
      close();
      o.onTutor();
    });
    box.append(row);
  }
  body.append(box);
  if (o.stats) {
    const st = el('div', 'resum');
    frame(st, { fill: '#1c1b21', seed: 29 });
    for (const [k, val] of o.stats) {
      const row = el('div', 'fila');
      row.append(el('span', null, k), el('b', null, typeof val === 'number' ? num(val) : val));
      st.append(row);
    }
    body.append(st);
  }
  const done = (fn) => () => {
    close();
    if (fn) fn();
  };
  body.append(button(o.run ? 'Continua' : 'Torna', done(o.onClose)));
  if (o.onSkip) body.append(button('Salta el tutorial', done(o.onSkip), 'fluix'));
  else if (o.run) body.append(sureButton('Abandona la partida', 'Segur? Torna a tocar per abandonar', done(o.onQuit)));
  else body.append(sureButton('Esborra el progrés', 'Segur? Es perd tot. Torna a tocar', done(o.onReset)), el('p', 'versio', `Rebot ${VERSION}`));
  show(body, 'fosc').back = done(o.onClose);
}

// Final de partida: l'heroi, fins on has arribat, les xifres i les espurnes.
// `path` = { zones: [noms], len, zone, step, deep: nom del fons si s'hi ha arribat }; `stats` = [[xifra, etiqueta]]
// xp: { name, xp, from, to, ups, next } — l'experiència que ha guanyat l'heroi i els nivells que ha pujat
// mastery: { rows: [{ name, n, goal, done, gain, fresh }], opened } — els reptes de l'heroi que han avançat i la variant, si s'acaba d'obrir
export function ending({ won, title, sub, note, hero, path, stats, relics, xp, mastery: mst, sparks, tip, onAgain, onDone }) {
  const body = el('div', 'cos final');
  if (hero) {
    const fig = el('div', `figura ${won ? 'guany' : 'derrota'}`);
    fig.append(spriteEl(hero, 78));
    body.append(fig);
  }
  body.append(el('h2', `titol gran ${won ? 'guany' : 'derrota'}`, title), el('p', 'sub', sub));
  if (note) body.append(el('p', 'avis', note));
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
  const grid = el('div', 'xifres');
  for (const [val, k] of stats) {
    const cell = el('div', 'xifra');
    cell.append(el('b', null, String(val)), el('span', null, k));
    grid.append(cell);
  }
  box.append(grid);
  if (relics.length) {
    const rr = el('div', 'reliquies');
    for (const id of relics) rr.append(iconEl(id, 26));
    box.append(rr);
  }
  if (xp) {
    const ex = el('div', 'exp');
    const head = el('div', 'fila');
    const up = xp.to.level > xp.from.level;
    head.append(el('span', null, up ? T('{name} puja al nivell {n}', { name: xp.name, n: xp.to.level }) : T('Experiència de {name}', { name: xp.name })), el('b', null, `+${xp.xp}`));
    if (up) setTimeout(() => ex.isConnected && A.play('buy'), 900);
    const col = el('div', 'tx');
    col.append(head, levelRow(xp.to, up || xp.from.need === null ? 0 : xp.from.into / xp.from.need));
    for (const u of xp.ups) {
      const up = el('p', 'puja');
      up.append(el('b', null, T('Nivell {n}: {title}', { n: u.level, title: u.title })), u.desc ? ` ${u.desc}` : '');
      col.append(up);
    }
    if (!xp.ups.length && xp.next) {
      const nx = el('p', 'seguent');
      nx.append(T('Nivell {n}: ', { n: xp.next.level }), el('b', null, xp.next.title));
      col.append(nx);
    }
    if (xp.id) ex.append(portraitEl(xp.id, 52));
    ex.append(col);
    box.append(ex);
  }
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
  const sp = el('div', 'fila espurnes');
  const num = el('span', null, '+0');
  const val = el('b');
  val.append(num, iconEl('spark', 22));
  sp.append(el('span', null, 'Espurnes guanyades'), val);
  box.append(sp);
  if (tip) box.append(el('p', 'consell', tip));
  body.append(box);
  // Les espurnes pugen comptant; sense animacions, surten de cop
  const calm = ACC.calm;
  const t0 = performance.now();
  const count = () => {
    const k = calm ? 1 : Math.min(1, (performance.now() - t0 - 350) / 700);
    num.textContent = `+${Math.round(sparks * Math.max(0, k) ** 0.6)}`;
    if (k < 1 && num.isConnected) requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  let done = false;
  const leave = (fn) => () => {
    if (done) return;
    done = true;
    close();
    fn();
  };
  body.append(button('Torna al campament', leave(onDone)));
  if (onAgain) body.append(button('Torna-hi', leave(onAgain), 'fluix'));
  show(body, 'fosc');
}
