// eixam-eines-dibuix.js — L'Eixam: les eines dels artefactes, grosses i que es reconeixen: la guadanya que cau, el martell que pica, l'escut que para…
//
// Els dibuixos són a atacs.js, fets com els herois. Aquí hi ha com es mouen. El mal ja l'ha fet el motor quan arriba el senyal: l'eina cau de seguida i el que
// queda és com s'esvaeix. Si l'artefacte és la forma d'un de fos, l'eina va tenyida del color de l'altre.
import { MENES } from './eixam-dades.js';
import { ACC } from './acces.js';
import * as ATC from './atacs.js';
import * as FOD from './eixam-fosos-dibuix.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;

export const nou = () => ({ eines: [] });
// dura: segons a la vista. cau: a quina part ha acabat de caure
const EINA = { tall: { dura: 0.36, cau: 0.44 }, martell: { dura: 0.46, cau: 0.26 }, tro: { dura: 0.28, cau: 0 }, llampec: { dura: 0.24, cau: 0 }, urpa: { dura: 0.32, cau: 0 }, escut: { dura: 0.5, cau: 0.12 }, puny: { dura: 0.42, cau: 0 } };
const ALHORA = 26;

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
  if (ev.t === 'tall') posa(E, 'tall', { x: ev.x, y: ev.y, an: ev.an, r: ev.r, w: ev.w });
  else if (ev.t === 'esclat' && ev.by === 'martell' && ev.k === 'martell') {
    posa(E, 'martell', { x: ev.x, y: ev.y, r: ev.r, an: capA(E, ev, ev.r * 1.5) }); // cau cap a qui té més a prop
  } else if (ev.t === 'esclat' && ev.k === 'tro') posa(E, 'tro', { x: ev.x, y: ev.y, r: ev.r });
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

// Quant ha caigut (0, a dalt; 1, a lloc) i com de clara és
const caiguda = (k, c) => clamp(k / c, 0, 1) ** 1.7;
const esvaeix = (k, c) => (k < c ? 1 : 1 - (k - c) / (1 - c));

const PINTA = {
  // La guadanya: gira amb la punta al davant, de dalt a baix, i deixa la pinzellada de per on ha passat
  tall(E, o, k) {
    const { ctx } = E.v;
    const { cau } = EINA.tall;
    const dreta = Math.cos(o.an) >= 0;
    const v = dreta ? 1 : -1;
    const q = caiguda(k, cau);
    const ini = o.an - v * (o.w + 1);
    const cap = ini + v * (2 * o.w + 0.8) * q;
    const a = esvaeix(k, cau + 0.16);
    const y = o.y - 6;
    if (q > 0.12) {
      const cua = v * Math.min(2 * o.w + 0.6, 2.4) * Math.min(1, q * 1.2) * (1 - 0.6 * clamp((k - cau) / (1 - cau), 0, 1));
      const g = o.r * 0.27 * (1 - 0.7 * clamp((k - cau) / (1 - cau), 0, 1));
      PZ.arc(ctx, o.x, y, o.r * 0.93, o.r * 0.93, cap - v * 0.2, cap - v * 0.2 - cua, g, PZ.COP, FOD.to(E, 'tall', '#ded9cf'), 0.62 * a, o.s, { tinta: 0.75, vora: 1.2 });
    }
    // On cau el centre de la fulla al dibuix: a dalt a l'esquerra, o a la dreta si va girat
    ATC.posa(ctx, 'dalla', o.x, y, (o.r * 1.08) / 64, { a, gir: cap - (dreta ? -1.09 : -2.05), flip: dreta, to: FOD.to(E, 'tall', '') });
  },
  // El martell: cau des de dalt cap a l'enemic i, on pica, una estrella de pols
  martell(E, o, k) {
    const { ctx } = E.v;
    const { cau } = EINA.martell;
    const v = Math.cos(o.an) >= 0 ? 1 : -1;
    // Mai del tot cap amunt ni cap avall: es veuria com si no hagués caigut, o taparia l'heroi
    const fi = v > 0 ? clamp(o.an, -0.35, 0.85) : Math.PI - clamp(v > 0 ? 0 : Math.asin(clamp(Math.sin(o.an), -1, 1)), -0.35, 0.85);
    const q = caiguda(k, cau);
    const ini = -Math.PI / 2 - v * 0.7;
    const bota = k > cau ? Math.sin(clamp((k - cau) / 0.16, 0, 1) * Math.PI) * 0.12 : 0;
    const an = ini + (fi - ini) * q - v * bota;
    const a = esvaeix(k, 0.62);
    const y = o.y - 5;
    const L = o.r * 0.86;
    const [hx, hy] = [o.x + Math.cos(fi) * L, y + Math.sin(fi) * L];
    if (k >= cau) {
      const f = (k - cau) / (1 - cau);
      const c = FOD.to(E, 'martell', '#e6e0d4');
      for (let i = 0; i < 7; i++) {
        const t = (i * TAU) / 7 + o.s;
        const r0 = o.r * (0.22 + 0.34 * surt(f));
        PZ.punxa(ctx, hx + Math.cos(t) * r0, hy + Math.sin(t) * r0 * 0.7, t, o.r * (0.3 - 0.24 * f), o.r * 0.055, c, (1 - f) ** 0.8, i + o.s);
      }
    } else if (q > 0.1) PZ.arc(ctx, o.x, y, L, L, an - v * 0.15, an - v * (0.15 + 1.3 * q), o.r * 0.24, PZ.COP, FOD.to(E, 'martell', '#ded9cf'), 0.55, o.s, { tinta: 0.75, vora: 1.2 });
    ATC.posa(ctx, 'martell', o.x, y, L / 50, { a, gir: an + Math.PI / 2, to: FOD.to(E, 'martell', '') });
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
  // El puny de gegant: s'enfonsa una mica quan pica, i es queda clavat un moment abans d'esfumar-se
  puny(E, o, k) {
    ATC.posa(E.v.ctx, 'puny', o.x, o.y + 3, 1, { a: esvaeix(k, 0.45), sy: 1 - 0.16 * Math.exp(-k * 9), sx: 1 + 0.1 * Math.exp(-k * 9) });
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
  // L'escut d'os: surt de cop al davant i s'esvaeix
  escut(E, o, k) {
    const h = E.s.hero;
    const q = surt(k / EINA.escut.cau);
    const bat = k > 0.12 && k < 0.3 && !ACC.calm ? Math.sin(k * 90) * 0.7 : 0;
    ATC.posa(E.v.ctx, 'escut', h.x + Math.cos(o.an) * 17 + bat, h.y - 12 + Math.sin(o.an) * 13, 0.6 * (1.5 - 0.5 * q), { a: Math.min(1, q * 1.4) * esvaeix(k, 0.42), flip: Math.cos(o.an) < 0 });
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
// Una dalla que vola girant cap a `an`, amb el rastre del tall al darrere. (x, y): el punt sobre el qual gira, a tocar de la fulla
const PES = 32; // de la mà fins a aquest punt
export function dallaVola(ctx, x, y, an, t, m, a) {
  const g = (Math.cos(an) < 0 ? -1 : 1) * t * 21;
  const d = g - 2.13;
  for (const [q, w] of [[0, 3.4], [2.6, 2]]) PZ.arc(ctx, x, y, 26 * m, 26 * m, g - q, g - q - Math.sign(g || 1) * 2, w * m, PZ.PUNTA, '#e9e4ef', 0.6 * a, q, { tinta: 0.6 });
  ATC.posa(ctx, 'dalla', x - Math.cos(d) * PES * m, y - Math.sin(d) * PES * m, m, { a, gir: g });
}

export function sobre(E) {
  for (const o of E.eines) PINTA[o.k](E, o, clamp(o.life / o.max, 0, 1));
}
