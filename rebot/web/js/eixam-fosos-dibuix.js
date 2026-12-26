// eixam-fosos-dibuix.js — L'Eixam: com es veu el que fan els artefactes fosos (les regles són a eixam-fosos.js).
//
// El que ataca, la forma, surt del color de l'altre: ganivets violats si són de llamp, orbes ataronjats si són de foc. El que hi afegeix l'efecte es veu com
// sempre, i aquí hi ha el que no fa ningú més: qui surt volant, el tall en creu, l'esquitx, el trèvol que salta i el poder de dos talismans.
import { MENES } from './eixam-dades.js';
import { colorFos } from './eixam-fosos.js';
import { cosa, lluir, retol, flama } from './eixam-dibuix.js';
import { alcada, bafarada } from './eixam-efectes.js';
import { icon } from './icons.js';
import { PAL } from './art.js';
import { halo } from './ink.js';
import { ACC } from './acces.js';
import { tr } from './i18n.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
const RND = Math.random;

// ---------- El color ----------

const fosDe = (E, id) => (E.s.fos && E.s.fos.de[id]) || null;
// El color d'una cosa que fa l'artefacte `id`: el seu de sempre o, si és la forma d'un de fos, el de l'altre
export function to(E, id, color) {
  const a = fosDe(E, id);
  return a ? colorFos(a.ids[1]) : color;
}
// I la icona amb què es dibuixa
export function peca(E, id, nom = id) {
  const a = fosDe(E, id);
  return a ? `${nom}~${a.ids[1]}` : nom;
}

// ---------- El que passa ----------

export const nou = () => ({ fosos: [] });
const DURA = { martell: 0.38, tall: 0.32, fantasma: 0.44, esquitx: 0.36, trevol: 0.3, cor: 0.7, bena: 0.5, poder: 1.15 };
const ALHORA = 34;
const SO = { martell: 'bonk', tall: 'gir', fantasma: 'esperit', esquitx: 'esquitx', trevol: 'trevol', cor: 'heal', bena: 'rabia' };

// Un senyal del motor. Retorna si era d'aquí
export function senyal(E, ev, { anell, so }) {
  if (ev.t !== 'fos' && ev.t !== 'poder') return false;
  const { fx, s } = E;
  const id = ev.t === 'poder' ? 'poder' : ev.id;
  if (E.fosos.length < ALHORA || id === 'poder') E.fosos.push({ ...ev, k: id, s: RND() * 50, life: 0, max: DURA[id] });
  if (id === 'poder') {
    // Dos talismans: es veu quina parella ha saltat, a sobre de l'heroi
    const c = colorFos(ev.que);
    anell(ev.x, ev.y - 6, 7, 54, c, 0.5, 2.8, true);
    if (fx.parts.length < 210) FX.sparks(fx, ev.x, ev.y - 10, 10, c, 110);
    so('poder', 0.2);
    return true;
  }
  if (id === 'martell' && fx.parts.length < 210) FX.dust(fx, ev.x1, ev.y1, 4, '#9a958c', 46);
  if (id === 'bena') {
    anell(ev.x, ev.y - 6, 6, 44, colorFos('bena'), 0.42, 3, true);
    if (fx.parts.length < 210) FX.sparks(fx, ev.x, ev.y - 8, 9, colorFos('bena'), 120);
  }
  so(SO[id], id === 'bena' || id === 'cor' ? 0.3 : 0.12, id === 'martell' ? { v: 0.5 } : undefined);
  if (id === 'cor') E.fosos[E.fosos.length - 1].cap = [s.hero.x, s.hero.y];
  return true;
}
export function avanca(E, dt) {
  for (const o of E.fosos) o.life += dt;
  if (E.fosos.length) E.fosos = E.fosos.filter((o) => o.life < o.max);
}

// ---------- A terra ----------

// Per on ha passat el que surt volant: tres pinzellades de pols, i un cop d'estrella d'on ha sortit
function empesa(E, o, k) {
  const { ctx } = E.v;
  const [dx, dy] = [o.x1 - o.x, o.y1 - o.y];
  const an = Math.atan2(dy, dx);
  const L = Math.hypot(dx, dy) * surt(k * 2.6);
  const a = 0.85 * (1 - k ** 2);
  const [c, g] = [Math.cos(an), Math.sin(an)];
  for (const [d, t, w] of [[-5.5, 0.82, 2.6], [0, 1, 3.8], [5.5, 0.88, 2.4]]) PZ.estela(ctx, o.x + c * L * t - g * d, o.y + g * L * t + c * d, an, L * t * 0.92, w, MENES.cop.color, a, o.s + d, { tinta: 0.42, clar: '#fff6e0', clarA: 0.6 });
}
// El fum roent que deixa l'encenser quan hi posa l'efecte: un núvol arran de terra amb la vora encesa
export function fumera(E, p) {
  const { ctx } = E.v;
  const a = Math.min(1, p.life * 2) * Math.min(1, (p.max - p.life) * 6 + 0.25);
  const t = ACC.calm ? 0 : E.time;
  const sd = p.x * 0.13 + p.y * 0.07;
  ctx.globalAlpha = 0.72 * a;
  ctx.drawImage(halo('#7a4630', 0.75, 0.6), p.x - p.r * 1.12, p.y - p.r * 1.0, p.r * 2.24, p.r * 2.0);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const an = sd + (i * TAU) / 4 + t * 0.5;
    bafarada(ctx, p.x + Math.cos(an) * p.r * 0.5, p.y - 3 + Math.sin(an) * p.r * 0.36 - 1.2 * Math.sin(t * 2 + i), p.r * (0.42 + 0.05 * Math.sin(t * 1.9 + i * 2)), 0.62 * a, '#e8c9b2', '#8a6a5c');
  }
  for (let i = 0; i < 3; i++) flama(E, p.x + Math.cos(sd + i * 2.1) * p.r * 0.55, p.y + Math.sin(sd + i * 2.1) * p.r * 0.4 + 2, 4.6 + (i % 2) * 1.4, sd + i);
  ctx.globalAlpha = 1;
}
export function sota(E) {
  for (const o of E.fosos) if (o.k === 'martell') empesa(E, o, o.life / o.max);
}

// ---------- Per sobre ----------

const FA = {
  // Talls que es creuen, un darrere l'altre
  tall(E, o, k) {
    const { ctx } = E.v;
    const L = o.r * 1.08;
    for (let i = 0; i < o.n; i++) {
      const t = clamp((k - i * 0.17) / (1 - 0.17 * (o.n - 1)), 0, 1);
      if (t <= 0) continue;
      const an = o.an + (i * Math.PI) / o.n;
      const [c, g] = [Math.cos(an), Math.sin(an)];
      const fins = -L + 2 * L * surt(t * 2.4);
      const P = [0, 0.25, 0.5, 0.75, 1].map((q) => {
        const d = -L + (fins + L) * q;
        const b = o.r * 0.16 * Math.sin(((d + L) / (2 * L)) * Math.PI);
        return [o.x + c * d - g * b, o.y - 6 + g * d + c * b];
      });
      PZ.pinta(ctx, P, 2.3 + o.r * 0.055, PZ.FULLA, MENES.tall.color, t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55, o.s + i, { tinta: 0.6, clar: '#fff0f2' });
    }
  },
  // D'on ha sortit un esperit: tres volutes que pugen
  fantasma(E, o, k) {
    const { ctx } = E.v;
    const a = 1 - k ** 1.6;
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, o.x, o.y - 8, 15 * (0.6 + 0.6 * surt(k * 2)), MENES.esperit.color, 0.6 * a);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) {
      const m = i - 1;
      const puja = 7 + 15 * surt(k * 1.4);
      PZ.pinta(ctx, [0, 0.33, 0.66, 1].map((t) => [o.x + m * (3 + 6 * t * surt(k * 2)) + Math.sin(t * 4 + o.s + i * 2) * 2.2, o.y - 3 - puja * t]), 2.7, PZ.PUNTA, MENES.esperit.color, 0.8 * a, o.s + i, { tinta: 0.42 });
    }
  },
  // Gotes que salten enfora i cauen, i l'anell que deixen a terra
  esquitx(E, o, k) {
    const { ctx } = E.v;
    const c = o.m ? MENES[o.m].color : '#5fc8ff';
    const r = Math.min(26, o.r);
    PZ.anell(ctx, o.x, o.y, r * (0.35 + 0.65 * surt(k * 1.8)), k, c, 2, o.s, false, 0.8);
    for (let i = 0; i < 7; i++) {
      const an = o.s + (i * TAU) / 7;
      const d = r * surt(k * 1.7) * (0.8 + 0.25 * ((i * 0.618) % 1));
      const z = Math.sin(Math.min(1, k * 1.35) * Math.PI) * 11;
      const vz = Math.cos(Math.min(1, k * 1.35) * Math.PI) * 11;
      PZ.estela(ctx, o.x + Math.cos(an) * d, o.y - 4 + Math.sin(an) * d * 0.7 - z, Math.atan2(Math.sin(an) * 14 - vz, Math.cos(an) * 20), 6, 2.5, c, 1 - k ** 2, i + o.s, { tinta: 0.6, clar: '#ffffff', clarA: 0.6 });
    }
  },
  // Un trèvol que salta d'un enemic a l'altre, fent un arc
  trevol(E, o, k) {
    const { ctx } = E.v;
    const t = Math.min(1, k / 0.72);
    const pos = (q) => [o.x + (o.x1 - o.x) * q, o.y - 7 + (o.y1 - o.y) * q - Math.sin(q * Math.PI) * 20];
    const [x, y] = pos(t);
    if (k < 0.72) {
      PZ.pinta(ctx, [0, 0.07, 0.14, 0.21].map((d) => pos(Math.max(0, t - d))), 2.6, PZ.PUNTA, '#5fd06a', 0.8, o.s, { tinta: 0.45 });
      cosa(E, 'trevol', x, y, 13, ACC.calm ? 0 : t * 5);
    } else {
      const q = (k - 0.72) / 0.28;
      for (let i = 0; i < 5; i++) PZ.punxa(ctx, x + Math.cos(o.s + (i * TAU) / 5) * (4 + 7 * q), y + Math.sin(o.s + (i * TAU) / 5) * (4 + 7 * q), o.s + (i * TAU) / 5, 6 * (1 - q * 0.5), 2, '#a9ef9c', 1 - q, i);
    }
  },
  // Mig cor que va de qui ha mort a l'heroi
  cor(E, o, k) {
    const h = E.s.hero;
    const t = k * k * (3 - 2 * k);
    const x = o.x + (h.x - o.x) * t;
    const y = o.y - 10 + (h.y - 12 - (o.y - 10)) * t - Math.sin(k * Math.PI) * 16;
    const { ctx } = E.v;
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, x, y, 13, '#ff6f8a', 0.7);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    cosa(E, 'heart', x, y, 13 * (k < 0.15 ? k / 0.15 : 1 - 0.35 * Math.max(0, k - 0.7) * 3.3), 0, 1, 1, Math.min(1, (1 - k) * 6));
  },
  // La ràbia que esclata: punxes vermelles tot al voltant
  bena(E, o, k) {
    const h = E.s.hero;
    const d = 9 + 13 * surt(k * 2);
    for (let i = 0; i < 9; i++) {
      const an = o.s + (i * TAU) / 9;
      PZ.punxa(E.v.ctx, h.x + Math.cos(an) * d, h.y - 8 + Math.sin(an) * d * 0.85, an, 9 * (1 - 0.6 * k), 2.6, '#ff5a4a', 1 - k ** 2, i + o.s);
    }
  },
  // Quin poder ha saltat: la icona de la parella, que creix a sobre de l'heroi
  poder(E, o, k) {
    const h = E.s.hero;
    const { ctx } = E.v;
    const pop = ACC.calm ? 1 : k < 0.14 ? surt(k / 0.14) * 1.12 : 1 + 0.12 * Math.max(0, 1 - (k - 0.14) * 9);
    const a = Math.min(1, (1 - k) * 4.5);
    const y = h.y - 39 - 6 * surt(k);
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, h.x, y, 21, colorFos(o.que), 0.55 * a);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    cosa(E, o.id, h.x, y, 25 * pop, 0, 1, 1, a);
  },
};
export function sobre(E) {
  for (const o of E.fosos) if (FA[o.k]) FA[o.k](E, o, o.life / o.max);
  E.v.ctx.globalAlpha = 1;
}

// ---------- El que dura ----------

// Als peus de l'heroi: la ràbia, i el que li ha pujat un parell de talismans. Unes pinzellades del seu color que pugen
export function dura(E) {
  const { s } = E;
  const F = s.fu;
  if (!F || s.phase !== 'joc') return;
  const L = [];
  if (F.rabia > s.t) L.push(['bena', F.rabia - s.t]);
  for (const id in F.mes) if (F.mes[id] > s.t) L.push([id, F.mes[id] - s.t]);
  const { ctx } = E.v;
  const h = s.hero;
  L.forEach(([id, queda], j) => {
    const c = colorFos(id);
    const a = Math.min(1, queda * 2.5);
    PZ.arc(ctx, h.x, h.y, 12 + j * 3.2, 5.6 + j * 1.5, 0.3 + j, 0.3 + j + TAU * 0.96, 1.5, () => 1, c, 0.7 * a, j, { tinta: 0.4, clar: null });
    for (let i = 0; i < 5; i++) {
      const k = ACC.calm ? 0.4 : (E.time * 1.25 + i * 0.4 + j * 0.23) % 1;
      const an = (i * TAU) / 5 + j * 0.6 + 0.3;
      const x = h.x + Math.cos(an) * (12 + j * 3);
      const y = h.y + Math.sin(an) * (5.5 + j) - 15 * k;
      PZ.pinta(ctx, [[x, y + 5], [x + 0.5, y + 2.4], [x, y]], 1.8, PZ.FULLA, c, a * Math.sin(k * Math.PI), i, { tinta: 0.5, clar: null });
    }
  });
}

// ---------- La fusió ----------

// El rètol d'una fusió acabada de fer: els dos vénen un cap a l'altre, topen, i en surt el nou, amb el nom i el que fa
export function cartell(E, b) {
  const { ctx, cv, u } = E.v;
  const W = cv.width;
  const k = clamp(b.t / 0.22, 0, 1);
  const out = clamp((b.dur - b.t) / 0.35, 0, 1);
  const y = cv.height * alcada(E, b, 0.3);
  const { id, de } = b.fusio;
  const c = id.includes('+') ? colorFos(de[1]) : '#ffd98a';
  const lletra = 13.5 * u * Math.min(1.15, ACC.text);
  ctx.font = `600 ${lletra}px "Rebot Text", sans-serif`;
  const L = [''];
  for (const p of tr(b.sub).split(' ')) {
    const t = L[L.length - 1] ? `${L[L.length - 1]} ${p}` : p;
    if (ctx.measureText(t).width > W * 0.86 && L[L.length - 1]) L.push(p);
    else L[L.length - 1] = t;
  }
  const pas = lletra * 1.28;
  const baix = 24 * u + L.length * pas + (b.peu ? 24 : 8) * u;
  ctx.globalAlpha = k * out;
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(6,5,9,0.1)');
  g.addColorStop(0.2, 'rgba(6,5,9,0.82)');
  g.addColorStop(0.8, 'rgba(6,5,9,0.82)');
  g.addColorStop(1, 'rgba(6,5,9,0.1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 92 * u, W, 92 * u + baix);
  // Els dos que es fonen
  const T = ACC.calm ? 0 : 0.46;
  const cy = y - 55 * u;
  const q = Math.round(46 * u);
  if (b.t < T) {
    const t = (b.t / T) ** 2.2;
    for (const [i, m] of [[0, -1], [1, 1]]) {
      ctx.globalAlpha = k * out;
      ctx.drawImage(icon(de[i], q), W / 2 + m * (78 * (1 - t) + 9) * u - q / 2, cy - q / 2, q, q);
    }
  } else {
    const t = b.t - T;
    const pop = ACC.calm ? 1 : 0.55 + 0.45 * surt(t / 0.16) + 0.26 * Math.sin(clamp(t / 0.34, 0, 1) * Math.PI);
    ctx.globalCompositeOperation = 'lighter';
    const h = 84 * u * (0.7 + 0.5 * surt(t / 0.3));
    ctx.globalAlpha = out * (0.55 + 0.45 * Math.max(0, 1 - t * 2.6));
    ctx.drawImage(halo(c, 0.6, 0.4), W / 2 - h, cy - h, h * 2, h * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = out;
    const m = Math.round(74 * u);
    ctx.drawImage(icon(id, m), W / 2 - (m * pop) / 2, cy - (m * pop) / 2, m * pop, m * pop);
    // I l'anell que deixa el xoc
    if (t < 0.4) PZ.anell(ctx, W / 2, cy, (26 + 60 * surt(t / 0.4)) * u, t / 0.4, c, 5 * u, 3, true);
  }
  const vist = ACC.calm ? 1 : clamp((b.t - T) / 0.18, 0, 1);
  ctx.globalAlpha = vist * out;
  const nom = tr(b.text);
  ctx.font = '100px "Rebot Tinta", sans-serif';
  const mida = Math.min(33 * u, (W * 0.92 * 100) / ctx.measureText(nom).width) * (0.85 + 0.15 * surt(vist));
  retol(ctx, nom, W / 2, y - 2 * u, mida, c);
  L.forEach((t, i) => retol(ctx, t, W / 2, y + 25 * u + i * pas, lletra, PAL.bone, 'center', 'Rebot Text'));
  if (b.peu) retol(ctx, tr(b.peu), W / 2, y + 27 * u + L.length * pas, 12 * u, '#ffb3dc', 'center', 'Rebot Text');
  ctx.globalAlpha = 1;
}
