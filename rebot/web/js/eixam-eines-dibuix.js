// eixam-eines-dibuix.js — L'Eixam: les eines dels artefactes, grosses i que es reconeixen: la guadanya que cau, el martell que pica, l'escut que para…
//
// Els dibuixos són a atacs.js, fets com els herois i, els que es mouen, fotograma a fotograma: aquí hi ha quan toca cada un. La guadanya i el martell surten una
// mica abans que el mal (TRIGA, a eixam.js), perquè el cop arribi quan hi passa la fulla. Si l'artefacte és la forma d'un de fos, l'eina va tenyida del color de l'altre.
import { MENES } from './eixam-dades.js';
import { ACC } from './acces.js';
import * as ATC from './atacs.js';
import * as FOD from './eixam-fosos-dibuix.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;

export const nou = () => ({ eines: [] });
// dura: segons a la vista
const EINA = { tall: { dura: 0.6 }, martell: { dura: 0.53 }, tro: { dura: 0.28 }, llampec: { dura: 0.24 }, urpa: { dura: 0.32 }, escut: { dura: 0.54 }, puny: { dura: 0.53 } };
const ALHORA = 26;
// Quan surt cada fotograma, en segons. La fulla passa per davant de l'heroi al cap d'una dècima, que és quan el motor fa el mal (TRIGA, a eixam.js)
const TALL = { t: [0, 0.035, 0.07, 0.1, 0.13, 0.165, 0.205, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55], va: 0.3 };
const MARTELL = { t: [0, 0.035, 0.07, 0.1, 0.13, 0.17, 0.215, 0.27, 0.33, 0.38, 0.43, 0.48] };
const PUNY = { t: [0, 0.05, 0.1, 0.17, 0.25, 0.32, 0.39, 0.46] };
const ESCUT = { t: [0, 0.03, 0.06, 0.1, 0.15, 0.2, 0.26, 0.34, 0.39, 0.44, 0.49] };
const quin = (T, t) => {
  let i = T.length - 1;
  while (i > 0 && t < T[i]) i--;
  return i;
};

function posa(E, k, o) {
  if (E.eines.length >= ALHORA) E.eines.shift();
  E.eines.push({ k, s: (o.x * 0.37 + o.y * 0.11) % 50, life: 0, max: EINA[k].dura, ...o });
}

// Cap on és l'enemic més proper; si no n'hi ha cap, cap on mira l'heroi
function capA(E, { x, y }, lluny) {
  let [an, d] = [E.s.hero.face < 0 ? Math.PI : 0, lluny];
  for (const e of E.s.foes) {
    const q = Math.hypot(e.x - x, e.y - y);
    if (q < d) [an, d] = [Math.atan2(e.y - y, e.x - x), q];
  }
  return an;
}

// Un senyal del motor: hi afegeix l'eina que toca
export function senyal(E, ev) {
  if (ev.t === 'tall') {
    // La d'abans, si encara hi és, es comença a desfer
    for (const o of E.eines) if (o.k === 'tall' && o.life > 0.03 && o.life < TALL.va) o.life = TALL.va;
    posa(E, 'tall', { x: ev.x, y: ev.y, an: ev.an, r: ev.r });
  } else if (ev.t === 'mall') posa(E, 'martell', { x: ev.x, y: ev.y, r: ev.r, an: ev.an });
  else if (ev.t === 'esclat' && ev.k === 'tro') posa(E, 'tro', { x: ev.x, y: ev.y, r: ev.r });
  else if (ev.t === 'esclat' && ev.k === 'puny') posa(E, 'puny', { x: ev.x, y: ev.y, r: ev.r });
  else if (ev.t === 'ombra') posa(E, 'urpa', { x: ev.x1, y: ev.y1, r: 0, by: 'ombra' });
  else if (ev.t === 'llampec') posa(E, 'llampec', { x: ev.x1, y: ev.y1, x0: ev.x0, y0: ev.y0, r: 0, to: FOD.to(E, ev.by, MENES[ev.m || 'llamp'].color) });
  else if (ev.t === 'esclat' && (ev.by === 'oliba' || ev.by === 'cacera')) posa(E, 'urpa', { x: ev.x, y: ev.y, r: ev.r, by: ev.by });
  else if (ev.t === 'para' && !ev.small) posa(E, 'escut', { x: ev.x, y: ev.y, an: capA(E, ev, 70) }); // per la banda d'on ve el cop
}
export function avanca(E, dt) {
  for (const o of E.eines) o.life += dt;
  if (E.eines.length) E.eines = E.eines.filter((o) => o.life < o.max);
}


const PINTA = {
  // La guadanya: neix darrere de l'heroi, talla de dalt a baix amb la punta al davant i es desfà en tires de tinta. Mentre talla va amb ell; després es queda
  tall(E, o) {
    const h = E.s.hero;
    if (o.life < TALL.va) [o.x, o.y] = [h.x, h.y];
    ATC.fot(E.v.ctx, 'guadanya', quin(TALL.t, o.life), o.x, o.y - 6, o.r / 60, { gir: o.an, mirall: Math.cos(o.an) < 0, to: FOD.to(E, 'tall', '') });
  },
  // El martell: s'aixeca darrere de l'heroi, cau d'un arc cap a l'enemic i, on pica, salten pols i resquilles
  martell(E, o) {
    const h = E.s.hero;
    if (o.life < MARTELL.t[4]) [o.x, o.y] = [h.x, h.y];
    const v = Math.cos(o.an) >= 0 ? 1 : -1;
    // Mai del tot cap amunt ni cap avall: es veuria com si no hagués caigut, o taparia l'heroi
    const q = clamp(Math.asin(Math.sin(o.an)), -0.4, 0.8);
    ATC.fot(E.v.ctx, 'martell', quin(MARTELL.t, o.life), o.x, o.y - 5, Math.max(0.62, o.r / 54), { gir: v > 0 ? q : Math.PI - q, mirall: v < 0, to: FOD.to(E, 'martell', '') });
  },
  // La clavada de tro: llampecs gruixuts que surten dels peus cap enfora, arran de terra
  tro(E, o, k) {
    const { ctx } = E.v;
    const a = 1 - k * k;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = (i * TAU) / n + o.s;
      const L = o.r * (0.86 + 0.14 * Math.sin(i * 2.3 + o.s));
      const [c, g] = [Math.cos(t), Math.sin(t) * 0.86];
      PZ.llamp(ctx, o.x + c * o.r * 0.2, o.y + g * o.r * 0.2, o.x + c * L, o.y + g * L, 2.3 * (1 - 0.6 * k), FOD.to(E, 'tro', MENES.llamp.color), a, i * 3.1 + o.s, ACC.calm ? 0 : Math.floor(k * 3), { tinta: 0.8 });
    }
  },
  // El llampec: un traç gruixut de l'un a l'altre, amb una branca que s'escapa i una estrella on pica
  llampec(E, o, k) {
    const { ctx } = E.v;
    const a = 1 - k * k;
    const t = ACC.calm ? 0 : Math.floor(k * 3);
    const [y0, y1] = [o.y0 - 7, o.y - 7];
    const [dx, dy] = [o.x - o.x0, y1 - y0];
    PZ.llamp(ctx, o.x0, y0, o.x, y1, 2.7 * (1 - 0.55 * k), o.to, a, o.s, t, { tinta: 0.85, vora: 1.1 });
    const q = 0.45 + 0.2 * Math.sin(o.s);
    const an = Math.atan2(dy, dx) + (Math.sin(o.s * 3) > 0 ? 0.7 : -0.7);
    const L = Math.min(26, Math.hypot(dx, dy) * 0.4);
    if (L > 7) PZ.llamp(ctx, o.x0 + dx * q, y0 + dy * q, o.x0 + dx * q + Math.cos(an) * L, y0 + dy * q + Math.sin(an) * L, 1.5 * (1 - k), o.to, a, o.s + 5, t, { tinta: 0.8 });
    for (let i = 0; i < 5; i++) {
      const g = (i * TAU) / 5 + o.s;
      PZ.punxa(ctx, o.x + Math.cos(g) * (3 + 6 * surt(k)), y1 + Math.sin(g) * (3 + 6 * surt(k)), g, 8 * (1 - 0.6 * k), 1.5, o.to, a, i + o.s, { llum: true });
    }
  },
  // El puny de gegant: s'esclafa quan pica, s'aixeca la pols i s'esmicola
  puny(E, o) {
    ATC.fot(E.v.ctx, 'puny', 2 + quin(PUNY.t, o.life), o.x, o.y + 3, 1);
  },
  // Les urpes de l'òliba (i les de l'Ombra): tres talls corbats, que s'obren de l'un a l'altre
  urpa(E, o, k) {
    const { ctx } = E.v;
    const c = o.by === 'ombra' ? '#35d6bd' : FOD.to(E, o.by, '#ff5d6e');
    for (let i = -1; i <= 1; i++) {
      const q = clamp((k - 0.06 * (i + 1)) / 0.3, 0, 1);
      if (q <= 0) continue;
      const [x, y] = [o.x + i * 6.5, o.y - 9 + Math.abs(i) * 1.5];
      const P = [];
      for (let j = 0; j <= 8; j++) {
        const t = (j / 8) * surt(q);
        P.push([x + 7 - 15 * t + 5 * Math.sin(t * Math.PI), y - 15 + 28 * t]);
      }
      PZ.pinta(ctx, P, i ? 2.2 : 2.8, PZ.FULLA, c, 1 - Math.max(0, (k - 0.35) / 0.65), o.s + i, { tinta: 0.85, vora: 1.2 });
    }
  },
  // L'escut d'os: surt de cantell, es planta davant del cop i se'n va a miques
  escut(E, o) {
    const h = E.s.hero;
    ATC.fot(E.v.ctx, 'escut', quin(ESCUT.t, o.life), h.x + Math.cos(o.an) * 17, h.y - 12 + Math.sin(o.an) * 13, 0.62, { flip: Math.cos(o.an) < 0 });
  },
};

// Les pedres que la Fona ja té carregades, a terra i als peus: es veu quantes en sortiran, i no tapen res
export function sota(E) {
  const h = E.s.hero;
  for (const a of E.s.slots) {
    if (!a.stones) continue;
    const n = Math.min(a.stones, 9);
    for (let i = 0; i < n; i++) {
      const t = Math.PI / 2 + (i - (n - 1) / 2) * 0.5;
      ATC.posa(E.v.ctx, 'pedra', h.x + Math.cos(t) * 15, h.y + 2 + Math.sin(t) * 7, 0.36, { gir: i * 1.7, to: FOD.to(E, 'fona', '') });
    }
  }
}
// Una dalla que vola girant cap a `an`. (x, y): el punt sobre el qual gira, a tocar de la fulla
export function dallaVola(ctx, x, y, an, t, m, a) {
  const v = Math.cos(an) < 0 ? -1 : 1;
  ATC.fot(ctx, 'giratoria', Math.floor(t * 26) % 3, x, y, m, { a, gir: v * t * 21, mirall: v < 0 });
}

export function sobre(E) {
  for (const o of E.eines) PINTA[o.k](E, o, clamp(o.life / o.max, 0, 1));
}
