// ui.js — panells per sobre del joc (HTML), amb marcs dibuixats a tinta.
import { shape, rng } from './ink.js';
import { icon } from './icons.js';
import { RELIC, RARITY } from './relics.js';

const RAR_LINE = ['#4a4750', '#5d5963', '#2f8fa0', '#b98a2c'];
const root = () => document.getElementById('ui');
const unit = () => (document.getElementById('app').clientWidth || 360) / 360;
const dprOf = () => Math.min(window.devicePixelRatio || 1, 3);
let current = null;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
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
  const j = (k = 1) => (R() - 0.5) * 0.9 * k;
  const a = inset;
  const b = W - inset;
  const c = H - inset;
  return [
    [a + cut + j(), a + j(), 1], [W / 2 + j(6), a + j(0.8)], [b - cut + j(), a + j(), 1],
    [b + j(), a + cut + j(), 1], [b + j(0.8), H / 2 + j(6)], [b + j(), c - cut + j(), 1],
    [b - cut + j(), c + j(), 1], [W / 2 + j(6), c + j(0.8)], [a + cut + j(), c + j(), 1],
    [a + j(), c - cut + j(), 1], [a + j(0.8), H / 2 + j(6)], [a + j(), a + cut + j(), 1],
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
  shape(c, edge, { fill: o.fill || '#1c1b21', line: 0, seed, shade: o.shade ?? 0.3, light: o.light ?? 0.05, brush: 0 });
  // Pinzellades seques, fines i discretes
  const R = rng(seed * 5 + 1);
  const dark = o.dark ?? false;
  c.lineCap = 'round';
  for (let i = 0; i < (o.brush ?? 16); i++) {
    const x = 4 + R() * (W - 8);
    const y = 4 + R() * (H - 8);
    const l = 8 + R() * 26;
    const a = -0.5 + R() * 0.25;
    const x1 = Math.max(3.5, Math.min(W - 3.5, x + Math.cos(a) * l));
    const y1 = Math.max(3.5, Math.min(H - 3.5, y + Math.sin(a) * l));
    c.strokeStyle = dark || R() < 0.45 ? `rgba(8,6,12,${0.05 + R() * 0.07})` : `rgba(255,250,240,${0.018 + R() * 0.03})`;
    c.lineWidth = 0.7 + R() * 2.2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    c.stroke();
  }
  shape(c, edge, { fill: null, line: o.line ?? 1.25, seed, stroke: o.stroke });
  if (o.inner !== false) shape(c, rough(W, H, 3.6, seed + 7, 1.6), { fill: null, line: 0.42, seed: seed + 7, stroke: o.inner || RAR_LINE[0] });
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
  b.addEventListener('click', onClick);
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

function relicCard(r, right = null) {
  const c = el('button', `carta r${r.rar || 0}`);
  c.type = 'button';
  frame(c, { fill: '#201f26', inner: RAR_LINE[r.rar || 0], seed: hash(r.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(r.icon || r.id, 50));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', r.name));
  if (r.rar) tx.append(el('div', 'rar', RARITY[r.rar]));
  tx.append(el('div', 'desc', r.desc));
  c.append(ic, tx);
  if (right) c.append(right);
  return c;
}

// Tria una relíquia d'entre unes quantes
export function relicChoice({ title = 'Tria una relíquia', sub = 'Només te’n pots endur una.', relics, skip = 0, onPick, onSkip }) {
  const body = el('div', 'cos');
  body.append(el('h2', 'titol', title), el('p', 'sub', sub));
  let done = false;
  const armed = performance.now() + 350; // evita triar sense voler si el dit ja era a la pantalla
  relics.forEach((r, i) => {
    const c = relicCard(r);
    c.style.setProperty('--i', i);
    c.addEventListener('click', () => {
      if (done || performance.now() < armed) return;
      done = true;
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
    const b = button(`Passa i queda’t ${skip} d’or`, () => {
      if (done || performance.now() < armed) return;
      done = true;
      close();
      if (onSkip) onSkip();
    }, 'fluix');
    body.append(b);
  }
  show(body);
}

// Llista de les relíquies que portes (es pot fer córrer amb el dit)
export function relicList({ relics, onClose }) {
  const body = el('div', 'cos llista');
  body.append(el('h2', 'titol', 'Relíquies'), el('p', 'sub', relics.length === 1 ? 'En portes una.' : `En portes ${relics.length}.`));
  const list = el('div', 'rotlle');
  relics.forEach((id, i) => {
    const c = relicCard(RELIC[id]);
    c.style.setProperty('--i', Math.min(i, 6));
    list.append(c);
  });
  body.append(list, button('Torna', () => {
    close();
    if (onClose) onClose();
  }));
  show(body);
}

// Botiga: `items` = [{ relic | heal, price, sold }]
export function shop({ items, gold, full, onBuy, onClose }) {
  const body = el('div', 'cos');
  const purse = el('p', 'sub bossa');
  body.append(el('h2', 'titol', 'Botiga'), purse);
  const rows = [];
  const refresh = () => {
    purse.textContent = '';
    purse.append('Tens ', el('b', null, String(gold())), iconEl('coin', 17));
    for (const [it, c, tag] of rows) {
      const no = !it.sold && (gold() < it.price || (it.heal && full()));
      c.classList.toggle('venut', !!it.sold);
      c.classList.toggle('car', no);
      tag.textContent = '';
      if (it.sold) tag.append('Venut');
      else tag.append(String(it.price), iconEl('coin', 17));
    }
  };
  items.forEach((it, i) => {
    const r = it.relic ? RELIC[it.relic] : { id: 'pocio', icon: 'heart', name: 'Poció', desc: 'Recupera un cor.' };
    const tag = el('div', 'preu');
    const c = relicCard(r, tag);
    c.style.setProperty('--i', i);
    c.addEventListener('click', () => {
      if (it.sold) return;
      if (onBuy(it)) {
        it.sold = true;
        c.classList.add('comprat');
      } else {
        c.classList.remove('no');
        void c.offsetWidth;
        c.classList.add('no');
      }
      refresh();
    });
    rows.push([it, c, tag]);
    body.append(c);
  });
  body.append(button('Surt', () => {
    close();
    if (onClose) onClose();
  }));
  refresh();
  show(body);
}

// Final de partida
export function ending({ won, title, sub, stats, relics, sparks, onDone }) {
  const body = el('div', 'cos final');
  body.append(el('h2', `titol gran ${won ? 'guany' : 'derrota'}`, title), el('p', 'sub', sub));
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 41 });
  for (const [k, val] of stats) {
    const row = el('div', 'fila');
    row.append(el('span', null, k), el('b', null, String(val)));
    box.append(row);
  }
  if (relics.length) {
    const rr = el('div', 'reliquies');
    for (const id of relics) rr.append(iconEl(id, 26));
    box.append(rr);
  }
  const sp = el('div', 'fila espurnes');
  const val = el('b', null, `+${sparks}`);
  val.append(iconEl('spark', 22));
  sp.append(el('span', null, 'Espurnes guanyades'), val);
  box.append(sp);
  body.append(box);
  let done = false;
  body.append(button('Torna-hi', () => {
    if (done) return;
    done = true;
    close();
    onDone();
  }));
  show(body, 'fosc');
}
