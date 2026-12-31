// eixam-ulti-dibuix.js — L'Eixam: com es veu la ulti (les regles són a eixam-ulti.js).
//
// Llançar-la atura el món mig segon: una franja pintada creua la pantalla amb l'heroi ben gros i el nom. Després cada una fa la seva, en tres capes: el que
// queda a terra, el que té peus (entra a l'escena per ordre, com un personatge més) i el que passa per sobre de tothom. El botó és al marcador, a baix a la
// dreta: l'anell s'omple i, quan és ple, s'encén. Res d'aquí no pampalluga: tot creix, corre i s'apaga a poc a poc.
import { PAL, INK, drawSprite, sprite, withAlpha, llumDe, prepare, SPRITES } from './art.js';
import { halo, noise1 } from './ink.js';
import { hiEs } from './imatges.js';
import { icon } from './icons.js';
import { tr, num } from './i18n.js';
import { ACC } from './acces.js';
import { Q as QUAL } from './qualitat.js';
import { HEROES } from './data.js';
import { MENES } from './eixam-dades.js';
import { ULTIS, abast } from './eixam-ulti.js';
import { cosa, flama, lluir, retol } from './eixam-dibuix.js';
import { esclata, estrella } from './eixam-efectes.js';
import * as OR from './eixam-or.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';
import * as ATC from './atacs.js';

const TAU = Math.PI * 2;
const RND = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
// Creix de cop, se'n passa una mica i torna al seu lloc
const bot = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
const polar = (x, y, r, an, ry = 0.92) => [x + Math.cos(an) * r, y + Math.sin(an) * r * ry];

const DAURAT = '#ffcf5a';
export const colorDe = (id) => (ULTIS[id].mena ? MENES[ULTIS[id].mena].color : DAURAT);
const clarDe = (id) => (ULTIS[id].mena ? MENES[ULTIS[id].mena].clar : '#fff2c2');

// Els dibuixos que fa servir cada una; el medalló i l'anell del botó, sempre
const DIBUIXOS = {
  mitjanit: ['u_toc'], correfoc: ['diable', 'diable_b'], gelada: ['u_gel1', 'u_gel2'], estels: [], corbs: ['corb', 'corb_b', 'corb_c'],
  esbarzer: ['u_esbarzer1', 'u_esbarzer2', 'u_esbarzer3'], arrel: [], mans: ['u_ma'], passes: ['u_petjada'],
};
export const noms = (s) => ['u_medalla', 'u_anell', ...s.ulti.te.flatMap((u) => DIBUIXOS[u.id])];
// Els deixa a la mida de la pantalla abans que calguin; i l'heroi de la franja, que hi surt molt més gros
export function prepara(E) {
  for (const n of noms(E.s)) if (n !== 'u_anell') prepare(n, E.res);
  if (E.s.ulti.te.length) prepare(HEROES[E.s.hero.type].sprite, resGran(E));
}

// ---------- El que passa ----------

// tall: la franja. a: la que està passant, o l'última. fi: la que s'acaba d'acabar, que s'esborra. L: el que dura un instant. P: les petjades. pop i nega: el
// botó, quan és ple i quan es toca abans d'hora. compte: a quants s'ha endut
export const nou = () => ({ ult: { tall: null, a: null, fi: null, L: [], P: [], pop: 0, nega: 0, compte: null } });

const FRANJA = { gel: 0.5, dura: 0.7 }; // segons que atura el món, i els que es veu
const DURA = { toc: 0.9, estel: 0.5, bec: 0.24, clava: 0.4, descarrega: 0.45, or: 0.4 };
const queda = (E, ev, o) => E.ult.L.length < 60 && E.ult.L.push({ ...ev, s: RND() * 50, life: 0, max: DURA[ev.k], ...o });

const PASSA = {
  toc(E, ev, { anell, so }) {
    queda(E, ev);
    anell(ev.x, ev.y - 60, 14, 74, '#fff0c2', 0.5, 3, true);
    FX.dust(E.fx, ev.x, ev.y, 10, '#a79a86', 130);
    FX.shake(E.fx, 3.2);
    so('u_toc', 0, { k: ev.n });
    A.buzz(34);
  },
  crema(E, ev, { so }) {
    if (E.fx.parts.length < 190) FX.sparks(E.fx, ev.x, ev.y - 8, 4, '#ffb45a', 110);
    so('u_petards', 0.09);
  },
  esberla(E, ev, { so }) {
    FX.shake(E.fx, 4.5);
    so('u_esberla', 0);
    A.buzz([30, 20, 50]);
  },
  trossos(E, ev) {
    esclata(E, 'gel', ev.x, ev.y - 3, 17);
    if (E.fx.parts.length < 200) FX.chips(E.fx, ev.x, ev.y - 8, 4, '#cfefff', 130);
  },
  estel(E, ev, { so }) {
    queda(E, ev);
    if (E.fx.parts.length < 200) FX.sparks(E.fx, ev.x, ev.y - 6, 7, '#b8fff2', 130);
    FX.shake(E.fx, 1.1);
    so('u_estel', 0.07);
  },
  bec(E, ev, { so }) {
    queda(E, ev);
    if (E.fx.parts.length < 190) FX.dust(E.fx, ev.x, ev.y - 10, 1, '#2a2434', 50);
    so('tall', 0.07);
  },
  punxa(E, ev, { so }) {
    so('spikes', 0.3);
  },
  clava(E, ev, { so }) {
    queda(E, ev);
    so('u_clava', 0.06);
  },
  descarrega(E, ev) {
    queda(E, ev);
    if (E.fx.parts.length < 200) FX.sparks(E.fx, ev.x, ev.y - 8, 5, '#d9c6ff', 140);
  },
  peta(E, ev, { anell, so }) {
    anell(ev.x, ev.y, ev.r * 0.3, ev.r * 1.1, '#b18cff', 0.5, 5, true);
    FX.shake(E.fx, 4.5);
    so('u_peta', 0);
    A.buzz([20, 20, 60]);
  },
  or(E, ev, { so }) {
    queda(E, ev);
    const { fx } = E;
    if (fx.parts.length < 200) FX.chips(fx, ev.x, ev.y - 9, 6, DAURAT, 130);
    if (fx.nums.length < 9) FX.num(fx, ev.x, ev.y - 18, `+${ev.n}`, PAL.gold, ev.n > 20 ? 11 : 7.5);
    if (!E.mostra) OR.moneda(E, ev.x, ev.y, 2);
    so('u_or', 0.05);
  },
  passa(E, ev, { anell, so }) {
    const h = E.s.hero;
    const an = h.walk ? Math.atan2(h.vy, h.vx) : h.face < 0 ? 2.2 : 0.95;
    if (E.ult.P.length > 14) E.ult.P.shift();
    E.ult.P.push({ x: ev.x, y: ev.y, r: ev.r, an, m: ev.n % 2 ? 1 : -1, life: 0, max: 2.6 });
    anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.1, '#f2cf8a', 0.32, 3.4);
    if (E.fx.parts.length < 200) FX.dust(E.fx, ev.x, ev.y, 9, '#a79a86', 120);
    FX.shake(E.fx, 2.6);
    so('u_passa', 0.12);
    A.buzz(18);
  },
};

// Un senyal del motor. Retorna si era d'aquí
export function senyal(E, ev, eines) {
  const U = E.ult;
  const { anell, so } = eines;
  if (ev.t === 'u') {
    PASSA[ev.k](E, ev, eines);
    return true;
  }
  if (ev.t === 'ulti') {
    Object.assign(U, { a: E.s.ulti.ara, fi: null, compte: null, pop: 0 });
    if (!E.mostra) {
      U.tall = { id: ev.id, t: 0, dur: FRANJA.dura };
      E.gel = Math.max(E.gel, FRANJA.gel);
    }
    anell(ev.x, ev.y - 4, 10, 88, colorDe(ev.id), 0.6, 5, true);
    FX.dust(E.fx, ev.x, ev.y, 12, '#8f8b96', 130);
    FX.shake(E.fx, 3);
    so('ulti', 0, { id: ev.id });
    A.buzz([20, 30, 70]);
    return true;
  }
  if (ev.t === 'ulti_apunt') {
    const h = E.s.hero;
    U.pop = 1;
    anell(h.x, h.y - 6, 40, 9, colorDe(ev.id), 0.42, 2.6, true);
    so('ulti_apunt', 0.5);
    A.buzz(16);
    return true;
  }
  if (ev.t === 'ulti_fi') {
    U.fi = { a: U.a, life: 0, max: 0.55 };
    if (ev.morts > 2 && !E.mostra) U.compte = { ...ev, t: 0, dur: 1.7 };
    return true;
  }
  if (ev.t === 'ulti_nova') {
    U.pop = 1;
    prepara(E);
    return true;
  }
  return false;
}

export function avanca(E, dt) {
  const U = E.ult;
  const { s, fx } = E;
  if (U.tall && (U.tall.t += dt) >= U.tall.dur) U.tall = null;
  if (s.ulti.ara) U.a = s.ulti.ara;
  if (U.fi && (U.fi.life += dt) >= U.fi.max) U.fi = null;
  for (const k of ['L', 'P']) {
    for (const o of U[k]) o.life += dt;
    if (U[k].length) U[k] = U[k].filter((o) => o.life < o.max);
  }
  U.pop = Math.max(0, U.pop - dt * 1.9);
  U.nega = Math.max(0, U.nega - dt * 3);
  if (U.compte && (U.compte.t += dt) >= U.compte.dur) U.compte = null;
  // El que va deixant anar mentre dura
  const a = s.ulti.ara;
  if (!a || E.gel > 0 || E.obert || fx.parts.length > 180) return;
  if (a.id === 'correfoc') {
    // Les espurnes de les tres puntes de cada forca
    for (const [x, y] of a.L) if (RND() < dt * 11) FX.sparks(fx, x + 10, y - 40, 2, RND() < 0.5 ? '#ffd27a' : '#ff8a3a', 85, -Math.PI / 2, 2.6);
  } else if (a.id === 'gelada' && !a.n) {
    if (RND() < dt * 22) FX.sparks(fx, ...polar(a.ona.x, a.ona.y, a.ona.r * Math.sqrt(RND()), RND() * TAU), 1, '#e8f8ff', 26, -Math.PI / 2, 1.4);
  } else if (a.id === 'mans') {
    if (RND() < dt * 26) FX.sparks(fx, ...polar(a.x, a.y, a.ona.r * Math.sqrt(RND()), RND() * TAU), 1, '#ffe08a', 40, -Math.PI / 2, 0.8);
  }
}

// La que està passant (f = 1) i la que s'acaba d'acabar (f baixa fins a 0)
function vives(E, fn) {
  const { fi } = E.ult;
  if (fi && fi.a) fn(fi.a, 1 - fi.life / fi.max);
  if (E.s.ulti.ara) fn(E.s.ulti.ara, 1);
}
// Amb la ulti en marxa l'heroi no pampalluga ni fa cara de rebre
export const segur = (E) => !!(E.s.ulti.ara || E.ult.tall);
// Quantes vegades més gran és l'heroi
export function gegant(E) {
  const a = E.s.ulti.ara;
  if (!a || a.id !== 'passes') return 1;
  return 1 + (a.q.k - 1) * Math.max(0, Math.min(bot(a.t / 0.34), surt((a.q.T - a.t) / 0.3)));
}

// ---------- La claror ----------

export function llum(E, lamp) {
  const { s } = E;
  const h = s.hero;
  vives(E, (a, f) => {
    if (a.id === 'mitjanit') {
      lamp(h.x, h.y - 60, 130, '#ffd98a', 0.75 * f);
      for (const o of a.L) lamp(o.x, o.y, o.r * 1.2, '#ffcf6a', 0.4 * (1 - o.r / abast(s, a.q)));
    } else if (a.id === 'correfoc') {
      for (const [x, y] of a.L) lamp(x, y - 14, 56, '#ff9a4a', 0.72 * f);
    } else if (a.id === 'gelada') lamp(a.ona.x, a.ona.y, a.ona.r * 1.3, '#9fe0ff', 0.6 * f);
    else if (a.id === 'estels') {
      for (const [x, y, t] of a.L) lamp(x, y, 62, '#4fe6cf', 0.6 * clamp(t / a.q.cau, 0, 1));
    } else if (a.id === 'corbs') lamp(h.x, h.y, 118, '#c9b0d8', 0.35 * f);
    else if (a.id === 'esbarzer') lamp(a.x, a.y, a.q.r * 1.35, '#c2e88a', 0.42 * f * surt(a.t * 2));
    else if (a.id === 'arrel') lamp(a.x, a.y, a.q.r * 1.3, '#b18cff', 0.55 * f * surt(a.t * 2));
    else if (a.id === 'mans') lamp(a.x, a.y, a.ona.r * 1.25, DAURAT, 0.72 * f);
    else if (a.id === 'passes') lamp(h.x, h.y - 20, 120, '#f2cf8a', 0.6 * f);
  });
  for (const o of E.ult.L) if (o.k === 'estel') lamp(o.x, o.y, o.r * 2.8, '#4fe6cf', 0.75 * (1 - o.life / o.max));
  for (const p of s.picks) if (p.k === 'ulti') lamp(p.x, p.y, 96, '#ff8a5a', 0.85);
}

// ---------- A terra ----------

// Una onada que s'eixampla: la vora pintada i la claror que porta al darrere. k: de 0, quan neix, a 1, quan s'ha desfet
function onada(ctx, x, y, r, k, color, clar, w, llavor) {
  if (r < 3 || k >= 1) return;
  const g = ctx.createRadialGradient(x, y, Math.max(0, r - 36), x, y, r);
  g.addColorStop(0, withAlpha(color, 0));
  g.addColorStop(0.86, withAlpha(color, 0.36 * (1 - k * k)));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  const a = Math.min(1, (1 - k) * 3.4);
  const gr = w * (1 - 0.45 * k) * Math.min(1, r / 26);
  for (const [q, mes, c, al] of [[1, 1, INK, 0.62], [1, 0, color, 0.96], [0.34, -0.15, clar, 0.95]]) {
    PZ.cercol(ctx, x, y, r - (mes < 0 ? gr * 0.16 : 0), gr * q, llavor, mes);
    ctx.fillStyle = withAlpha(c, al * a);
    ctx.fill('evenodd');
  }
}

// Fins on arriba la branca de cada nus de l'arrel: només es calcula un cop
function puntes(a) {
  if (a.L.fins) return a.L.fins;
  const F = a.L.map((o) => o[2]);
  for (let i = a.L.length - 1; i > 0; i--) if (a.L[i][3] >= 0) F[a.L[i][3]] = Math.max(F[a.L[i][3]], F[i]);
  a.L.fins = F;
  return F;
}

const TERRA = {
  mitjanit(E, a) {
    const R = abast(E.s, a.q);
    a.L.forEach((o, i) => onada(E.v.ctx, o.x, o.y, o.r, o.r / R, '#ffcf6a', '#fff4d2', 8, i * 3 + 1));
  },

  correfoc(E, a, f) {
    // El camí socarrimat de cada una de les dues rotllanes
    const { ctx } = E.v;
    for (const [x, y] of a.L.slice(0, 2)) {
      const r = Math.hypot(x - a.x, (y - a.y) / 0.92);
      if (r < 14) continue;
      for (const [d, w, c] of [[6, 13, `rgba(20,8,5,${0.42 * f})`], [2, 5, `rgba(255,112,40,${0.34 * f})`], [0.6, 1.8, `rgba(255,190,90,${0.4 * f})`]]) {
        PZ.cercol(ctx, a.x, a.y, r + d, w, r * 0.1, 0, 0.92);
        ctx.fillStyle = c;
        ctx.fill('evenodd');
      }
    }
  },

  gelada(E, a, f) {
    const { ctx } = E.v;
    const O = a.ona;
    const R = abast(E.s, a.q);
    const q = f * (1 - (a.n ? clamp(a.r / (R + 60), 0, 1) : 0));
    if (q > 0.01) {
      // Terra gelada, però fosca: a sobre s'hi han de continuar veient els enemics
      ctx.globalAlpha = 0.5 * q;
      ctx.drawImage(halo('#4f8fb8', 0.9, 0.72), O.x - O.r * 1.06, O.y - O.r, O.r * 2.12, O.r * 2);
      ctx.globalAlpha = 1;
      // Les vetes del glaç, que fan ziga-zaga i es bifurquen, i a la vora les punxes que han quedat mirant enfora
      const n = QUAL.menys ? 14 : 26;
      ctx.fillStyle = withAlpha('#f4fbff', 0.55 * q);
      for (let i = 0; i < n; i++) {
        const an = (i * TAU) / n + 0.2 * noise1(i * 1.7, 3);
        const de = R * (0.16 + 0.5 * ((i * 0.618) % 1));
        if (i % 2 && O.r > de) {
          const P = PZ.esquerdaP(...polar(O.x, O.y, de, an), an + 0.7 * noise1(i * 2.3, 5), Math.min(O.r - de, R * 0.3), i);
          P.forEach((T, j) => (PZ.tras(ctx, T, j ? 0.7 : 1.15, PZ.PUNTA, i, 0.3), ctx.fill()));
        }
        PZ.punxa(ctx, ...polar(O.x, O.y, O.r * 0.95, an), an, 9 + 7 * ((i * 0.38) % 1), 3.1, i % 3 ? '#9fdcff' : '#e2f6ff', 0.95 * q, i);
      }
    }
    if (!a.n && O.r < R) onada(ctx, O.x, O.y, O.r, (O.r / R) * 0.55, '#9fe0ff', '#ffffff', 7, 3);
    if (a.n) onada(ctx, O.x, O.y, a.r, a.r / (R + 62), '#c9efff', '#ffffff', 8, 9);
  },

  estels(E, a, f) {
    // On cauran: el cercle es tanca fins que hi arriben
    const { ctx } = E.v;
    const r = abast(E.s, a.q);
    for (const [x, y, t] of a.L) {
      const k = clamp(t / a.q.cau, 0, 1);
      ctx.globalAlpha = 0.5 * k * f;
      ctx.drawImage(halo('#4fe6cf', 0.45, 0.5), x - r, y - r * 0.8, r * 2, r * 1.6);
      ctx.globalAlpha = 1;
      PZ.arc(ctx, x, y, r * (1.7 - 0.8 * k), r * (1.7 - 0.8 * k) * 0.8, x, x + TAU * 0.94, 1.3, PZ.FULLA, '#a9fff0', 0.8 * k * f, x, { tinta: 0.4, clar: null });
    }
  },

  esbarzer(E, a, f) {
    // La terra remoguda d'on surt cada tija, i alguna esquerda
    const { ctx } = E.v;
    const V = a.L.map(([x, y, t0], i) => [x, y, surt((a.t - t0) * 4), i]).filter((o) => o[2] > 0);
    ctx.beginPath();
    for (const [x, y, k] of V) ctx.moveTo(x + 17 * k, y + 1), ctx.ellipse(x, y + 1, 17 * k, 7.5 * k, 0, 0, TAU);
    ctx.fillStyle = `rgba(17,12,12,${0.42 * f})`;
    ctx.fill();
    if (!QUAL.menys) for (const [x, y, k, i] of V) if (i % 3 === 0) PZ.esquerda(ctx, x, y + 2, i * 2.4, 22 * k, 1.5, 0.7 * f, i);
  },

  arrel(E, a, f) {
    // La terra oberta, el violeta i el fil clar. S'aprima cap a cada punta, també mentre creix; i una claror va corrent cap enfora
    const { ctx } = E.v;
    const R = abast(E.s, a.q);
    const lluny = R * (1 - (1 - clamp(a.t / a.q.creix, 0, 1)) ** 2);
    const fins = puntes(a);
    const on = ACC.calm ? -99 : (a.t * 190) % (R * 1.3);
    const G = Array.from({ length: 7 }, () => []);
    const claror = Array.from({ length: 7 }, () => []);
    a.L.forEach((o, i) => {
      if (!o[5] || o[3] < 0) return;
      const g = clamp(Math.ceil(7 * o[4] * clamp((Math.min(lluny, fins[i]) - o[2] + 5) / 46, 0.08, 1) ** 0.8), 1, 7) - 1;
      G[g].push(o);
      if (Math.abs(o[2] - on) < 16) claror[g].push(o);
    });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const traca = (grups, de, mes, c) => {
      ctx.strokeStyle = c;
      grups.forEach((L, i) => {
        if (!L.length) return;
        ctx.beginPath();
        for (const o of L) {
          const p = a.L[o[3]];
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(o[0], o[1]);
        }
        ctx.lineWidth = de + ((i + 1) / 7) * mes;
        ctx.stroke();
      });
    };
    traca(G, 2.6, 6.8, `rgba(16,8,26,${0.82 * f})`);
    traca(G, 0.7, 5, withAlpha('#8a5cf0', 0.95 * f));
    traca(G, 0.2, 2, withAlpha('#e6d8ff', 0.92 * f));
    traca(claror, 0.5, 3.4, withAlpha('#ffffff', 0.8 * f));
  },

  mans(E, a, f) {
    const { ctx } = E.v;
    const R = abast(E.s, a.q);
    const O = a.ona;
    const r = Math.min(R, O.r);
    ctx.globalAlpha = 0.34 * f;
    ctx.drawImage(halo(DAURAT, 0.62, 0.55), O.x - r, O.y - r * 0.94, r * 2, r * 1.88);
    ctx.globalAlpha = 1;
    if (O.r < R) onada(ctx, O.x, O.y, O.r, (O.r / R) * 0.7, DAURAT, '#fff6d6', 8, 5);
  },

  passes() {},
  corbs() {},
};

// La petjada és un dibuix vist des de dalt, amb els dits cap avall: es gira cap on camina
function petjades(E) {
  for (const o of E.ult.P) {
    const k = o.life / o.max;
    const a = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
    if (hiEs('u_petjada')) drawSprite(E.v.ctx, 'u_petjada', o.x, o.y, { res: E.res, scale: (o.r / 31) * (0.9 + 0.1 * surt(o.life * 9)), rot: o.an - Math.PI / 2, sx: o.m, alpha: 0.95 * a });
    else for (let i = 0; i < 6; i++) PZ.esquerda(E.v.ctx, o.x, o.y, (i * TAU) / 6 + o.x, o.r, 2, a, i);
  }
}

export function sota(E) {
  petjades(E);
  vives(E, (a, f) => TERRA[a.id](E, a, f));
  E.v.ctx.globalAlpha = 1;
}

// ---------- Entre els personatges ----------

// Un diable, cap a on corre i quins punts del camí acaba de deixar enrere
function diable(a, i) {
  const dins = i % 2;
  const sentit = dins ? -1 : 1;
  const an = (dins ? -1.25 : 1) * a.an + (i * TAU) / a.q.n;
  const [x, y] = a.L[i];
  const r = Math.hypot(x - a.x, (y - a.y) / 0.92);
  return { x, y, r, an, sentit, dreta: -Math.sin(an) * sentit > 0 };
}
// Les mates de glaç que surten de terra: l'angle, a quina part del radi, com de grossa i quin dibuix
const MATES = Array.from({ length: 18 }, (_, i) => [i * 2.39996 + 0.4, 0.2 + 0.74 * Math.sqrt((i + 0.5) / 18), 0.62 + 0.42 * ((i * 0.618) % 1), i % 2, i % 3 === 0]);

const DRET = {
  correfoc(E, a, f, posa) {
    const { ctx } = E.v;
    const cua = QUAL.menys ? 3 : 5;
    a.L.forEach((_, i) => {
      const d = diable(a, i);
      if (d.r < 9) return;
      for (let j = 1; j <= cua; j++) {
        const [x, y] = polar(a.x, a.y, d.r, d.an - (d.sentit * j * 13) / d.r);
        posa(y, () => flama(E, x, y + 1, (14 - j * 1.9) * f, i * 3 + j));
      }
      const pas = Math.floor(E.time * 8 + i * 0.6) % 2;
      const salt = ACC.calm ? 0 : Math.abs(Math.sin(E.time * 12 + i)) * 2.4;
      posa(d.y + 0.5, () => drawSprite(ctx, pas ? 'diable' : 'diable_b', d.x, d.y - salt, { res: E.res, scale: 0.94, flip: !d.dreta, lean: d.dreta ? 0.1 : -0.1, alpha: f }));
    });
  },

  gelada(E, a, f, posa) {
    const { ctx } = E.v;
    const O = a.ona;
    const R = abast(E.s, a.q);
    for (const [an, k, m, v, flip] of MATES) {
      const d = R * k;
      const t = (O.r - d) / a.q.v; // quant fa que hi ha passat el fred
      if (t <= 0 || (a.n && a.r > d)) continue;
      const [x, y] = polar(O.x, O.y, d, an);
      posa(y, () => drawSprite(ctx, v ? 'u_gel2' : 'u_gel1', x, y, { res: E.res, scale: m * 0.82, flip, sx: 0.7 + 0.3 * bot(t * 5), sy: bot(t * 5) * f }));
    }
  },

  esbarzer(E, a, f, posa) {
    const { ctx } = E.v;
    const cau = clamp((a.q.T + 0.5 - a.t) / 0.5, 0, 1);
    a.L.forEach(([x, y, t0, v], i) => {
      const k = bot((a.t - t0) / 0.3) * cau;
      if (k <= 0.02) return;
      const lean = ACC.calm ? 0 : 0.05 * Math.sin(E.time * 2.1 + i * 1.3);
      posa(y, () => drawSprite(ctx, `u_esbarzer${1 + (v % 3)}`, x, y, { res: E.res, scale: 1.04, flip: v > 2, sx: 0.75 + 0.25 * k, sy: k * f, lean }));
    });
  },

  mans(E, a, f, posa) {
    const { ctx } = E.v;
    const k = bot(a.t / 0.26);
    for (const m of [-1, 1]) {
      const [x, y] = [a.x + m * 34, a.y + 7];
      posa(y, () => drawSprite(ctx, 'u_ma', x, y, { res: E.res, scale: 0.9, flip: m > 0, sx: 0.8 + 0.2 * k, sy: k * (f < 1 ? surt(f) : 1) }));
    }
  },

  corbs(E, a, f, posa) {
    const h = E.s.hero;
    a.L.forEach((c, i) => {
      // Els que passen per darrere de l'heroi, darrere; els altres, davant
      const y = c.st ? c.y + 16 : c.y < h.y - 10 ? h.y - 1 : c.y + 16;
      posa(y, () => corb(E, c, i, f));
    });
  },
};
function corb(E, c, i, f) {
  const dreta = c.dx >= 0;
  const an = Math.atan2(c.dy, c.dx);
  const nom = c.st === 1 ? 'corb_c' : Math.floor(E.time * 10 + i * 0.7) % 2 ? 'corb' : 'corb_b';
  const rot = c.st !== 1 ? 0 : clamp(dreta ? an - 0.7 : an > 0 ? an - (Math.PI - 0.7) : an + Math.PI + 0.7, -0.9, 0.9);
  const { ctx } = E.v;
  // Són negres i el camp és fosc: una claror al darrere els retalla. I el que s'hi llança deixa rastre
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, c.x, c.y, 21, '#a58cf5', 0.5 * f);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (c.st === 1 && !QUAL.menys) PZ.estela(ctx, c.x - Math.cos(an) * 6, c.y - Math.sin(an) * 6, an, 30, 2.6, '#c3b0ff', 0.45 * f, i, { clar: null, tinta: 0.25 });
  drawSprite(ctx, nom, c.x, c.y + 13, { res: E.res, scale: 0.95, flip: !dreta, rot, pivotY: -13, alpha: f });
}

// posa(y, fn): fn ho dibuixa quan li toca a qui té els peus a l'alçada y
export function ordena(E, L) {
  const posa = (y, f) => L.push([y, 20, f]);
  vives(E, (a, f) => DRET[a.id] && DRET[a.id](E, a, f, posa));
}
export function ombres(E, fes) {
  vives(E, (a, f) => {
    if (a.id === 'correfoc') for (const [x, y] of a.L) fes(x, y, 9 * f);
    else if (a.id === 'corbs') for (const c of a.L) fes(c.x, c.y + 24, 5 * f);
  });
}

// ---------- Per sobre de tothom ----------

const DALT = {
  // La campana, penjada a sobre de l'heroi: baixa, i a cada toc és a un costat i a l'altre
  mitjanit(E, a, f) {
    const { ctx } = E.v;
    const h = E.s.hero;
    const k = bot(a.t / 0.28);
    const balanc = ACC.calm ? 0 : 0.21 * (Math.cos((Math.PI * (a.t - a.q.primer)) / a.q.cada) - 1);
    const y = h.y - 46 - 90 * (1 - k) - 34 * (1 - f);
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, h.x, y - 26, 58, '#ffcf6a', 0.55 * f);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    drawSprite(ctx, 'u_toc', h.x, y, { res: E.res, scale: 1, rot: balanc, pivotY: -56, alpha: f });
  },

  // Els estels cauen tots de la mateixa banda, com una pluja de debò
  estels(E, a, f) {
    const { ctx } = E.v;
    for (const [x, y, t] of a.L) {
      const d = 1 - clamp(t / a.q.cau, 0, 1) ** 1.5;
      const [px, py] = [x + 62 * d, y - 4 - 235 * d];
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, px, py, 25, '#4fe6cf', 0.75 * f);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ATC.fot(ctx, 'cometa', ATC.roda('cometa', E.time, 18, x), px, py, 0.72, { a: f, flip: true, gir: -0.28, to: '#4fe6cf' });
    }
  },
};

const SOBRE = {
  toc(E, o, k) {
    // El so que surt de la boca de la campana: tres arcs a cada banda
    const { ctx } = E.v;
    const h = E.s.hero;
    const y = h.y - 66;
    for (const m of [0, Math.PI]) for (let i = 0; i < 3; i++) {
      const r = 34 + i * 9 + 26 * surt(k);
      PZ.arc(ctx, h.x, y, r, r * 0.82, m - 0.5, m + 0.5, 3 - i * 0.6, PZ.FULLA, '#ffe2a0', (1 - k) ** 1.3, i + m, { tinta: 0.6 });
    }
  },
  estel(E, o, k) {
    const { ctx } = E.v;
    const r = o.r * (0.45 + 0.75 * surt(k * 1.8));
    PZ.anell(ctx, o.x, o.y, r, k, '#4fe6cf', 3, o.s, false);
    estrella(ctx, o.x, o.y - 4, o.r * 0.95 * surt(k * 3) * (1 - 0.4 * k), 9, o.s, '#4fe6cf', 1 - k ** 2, { dins: 0.4, gir: o.s });
    estrella(ctx, o.x, o.y - 4, o.r * 0.55 * surt(k * 3) * (1 - 0.6 * k), 7, o.s + 4, '#f2fffb', 1 - k ** 1.5, { dins: 0.42, tinta: 0, gir: o.s + 0.3 });
  },
  bec(E, o, k) {
    const { ctx } = E.v;
    for (const m of [-1, 1]) {
      const c = Math.cos(o.an) * m * 3.4;
      const s = Math.sin(o.an) * m * 3.4;
      PZ.arc(ctx, o.x - s, o.y - 9 + c, 11, 6, o.an + Math.PI * 0.2, o.an + Math.PI * (0.2 + 1.3 * surt(k * 2.6)), 2.3, PZ.FULLA, '#ff5468', 1 - k ** 2, o.s + m, { tinta: 0.7, clar: '#ffe3e6' });
    }
  },
  clava(E, o, k) {
    const { ctx } = E.v;
    for (let i = 0; i < 5; i++) {
      const an = -Math.PI / 2 + (i - 2) * 0.52;
      PZ.punxa(ctx, o.x + (i - 2) * 2.6, o.y + 1, an, (13 - Math.abs(i - 2) * 2.4) * surt(k * 4), 2.3, i % 2 ? '#c7a8ff' : '#8a5cf0', 1 - k ** 2, o.s + i);
    }
  },
  descarrega(E, o, k) {
    const { ctx } = E.v;
    estrella(ctx, o.x, o.y - 8, 21 * surt(k * 3) * (1 - 0.3 * k), 8, o.s, '#8a5cf0', 1 - k ** 2, { dins: 0.36, gir: o.s });
    estrella(ctx, o.x, o.y - 8, 12 * surt(k * 3) * (1 - 0.5 * k), 7, o.s + 3, '#f3ecff', 1 - k ** 1.5, { dins: 0.4, tinta: 0, gir: o.s + 0.4 });
  },
  or(E, o, k) {
    const { ctx } = E.v;
    for (let i = 0; i < 7; i++) {
      const an = o.s + (i * TAU) / 7;
      const d = 4 + 13 * surt(k * 1.8);
      PZ.punxa(ctx, ...polar(o.x, o.y - 9, d, an), an, 8 * (1 - 0.6 * k), 2.5, i % 2 ? '#fff2b8' : DAURAT, 1 - k ** 2, i + o.s);
    }
  },
};

// A quants s'ha endut, a sobre de l'heroi
function compte(E) {
  const q = E.ult.compte;
  if (!q) return;
  const { ctx } = E.v;
  const h = E.s.hero;
  const mida = 23 * Math.min(1.15, ACC.text) * (ACC.calm ? 1 : bot(q.t / 0.24));
  const x = clamp(h.x, E.cam.x - E.w + 52, E.cam.x + E.w - 52);
  const y = h.y - 57 - 7 * surt(q.t / q.dur);
  ctx.globalAlpha = Math.min(1, (q.dur - q.t) * 3);
  const text = `×${num(q.morts)}`;
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const w = ctx.measureText(text).width;
  const ic = mida * 1.2;
  ctx.drawImage(icon(ULTIS[q.id].icon, 96), x - (w + ic) / 2 - 1, y - ic * 0.54, ic, ic);
  retol(ctx, text, x + ic / 2 + 1, y, mida, clarDe(q.id));
  ctx.globalAlpha = 1;
}

export function sobre(E) {
  vives(E, (a, f) => DALT[a.id] && DALT[a.id](E, a, f));
  for (const o of E.ult.L) SOBRE[o.k](E, o, o.life / o.max);
  E.v.ctx.globalAlpha = 1;
  compte(E);
}

// ---------- El medalló que deixa el primer enemic fort ----------

export function medalla(E, p, pop) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time;
  const y = p.y - 4 - Math.abs(Math.sin(t * 2.1)) * 3 - Math.max(0, 1 - p.t * 2.6) * 18;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, p.x, y - 14, 62, '#ff7a4a', 0.62);
  lluir(ctx, p.x, y - 14, 34, '#ffd98a', 0.55);
  for (let i = 0; i < 10; i++) {
    const k = ACC.calm ? i / 10 : (t * 0.4 + i / 10) % 1;
    lluir(ctx, p.x + Math.sin(i * 2.4 + k * 5) * (9 + 7 * k), p.y - 8 - 66 * k, 5.5 - 2.5 * k, i % 3 ? '#ffb45a' : '#ff7a5a', 0.9 * Math.sin(Math.PI * k));
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  // Uns raigs de pintura que volten a poc a poc, darrere
  for (let i = 0; i < 9; i++) {
    const an = (i * TAU) / 9 + t * 0.35;
    PZ.punxa(ctx, p.x + Math.cos(an) * 15, y - 14 + Math.sin(an) * 15, an, i % 2 ? 8 : 12, 2.6, i % 2 ? '#ffb45a' : '#ffe2a0', 0.75 * pop, i);
  }
  if (hiEs('u_medalla')) drawSprite(ctx, 'u_medalla', p.x, y, { res: E.res, scale: 1.12 * pop, rot: 0.07 * Math.sin(t * 1.7), pivotY: -15 });
  else cosa(E, 'ulti', p.x, y - 14, 30 * pop);
}

// ---------- El botó ----------

// On és, en píxels del full
export function lloc(E) {
  const { cv, u } = E.v;
  return { x: cv.width - 42 * u, y: cv.height - (130 + OR.alcada(E)) * u, r: 28 * u };
}
export const hiHaBoto = (E) => !!E.s.ulti.id && E.s.phase === 'joc' && !E.pas;
// És al botó, aquest punt de la pantalla? (en píxels del full; amb marge, que un dit no afina)
export function toca(E, x, y) {
  if (!hiHaBoto(E)) return false;
  const b = lloc(E);
  return Math.hypot(x - b.x, y - b.y) < b.r + 12 * E.v.u;
}

const anellRes = (r) => Math.max(1, Math.round((r / 26.6) * 4) / 4);
export function boto(E) {
  if (!hiHaBoto(E)) return;
  const { ctx, u } = E.v;
  const Q = E.s.ulti;
  const U = E.ult;
  const b = lloc(E);
  const c = colorDe(Q.id);
  const ple = Q.c >= 1 && !Q.ara;
  const t = ACC.calm ? 0 : E.time;
  const r = b.r * (1 + 0.2 * (ACC.calm ? 0 : Math.sin(U.pop * Math.PI)) + (ple ? 0.03 * Math.sin(t * 3.4) : 0));
  const x = b.x + (U.nega > 0 && !ACC.calm ? Math.sin(U.nega * 22) * 3 * u * U.nega : 0);
  const { y } = b;
  if (ple || Q.ara) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ple ? 0.62 + 0.14 * Math.sin(t * 3.4) : 0.4;
    ctx.drawImage(halo(c, 0.42, 0.42), x - r * 2, y - r * 2, r * 4, r * 4);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // Ple: una corona de pinzellades que volta a poc a poc, com la del medalló
  if (ple) {
    for (let i = 0; i < 12; i++) {
      const an = (i * TAU) / 12 + t * 0.4;
      const l = (i % 2 ? 0.2 : 0.34) * (1 + 0.16 * Math.sin(t * 3.4 + i * 1.7));
      PZ.punxa(ctx, x + Math.cos(an) * r * 1.02, y + Math.sin(an) * r * 1.02, an, r * l, r * 0.105, i % 2 ? c : clarDe(Q.id), 0.95, i, { vora: 0.9 * u });
    }
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.76, 0, TAU);
  ctx.fillStyle = ple || Q.ara ? '#231d29' : 'rgba(20,18,26,0.88)';
  ctx.fill();
  if (ple) {
    ctx.globalAlpha = 0.5;
    ctx.drawImage(halo(c, 0.5, 0.5), x - r * 0.76, y - r * 0.76, r * 1.52, r * 1.52);
    ctx.globalAlpha = 1;
  }
  const q = r * (ple ? 1.4 : 1.28);
  ctx.globalAlpha = ple || Q.ara ? 1 : 0.42;
  ctx.drawImage(icon(ULTIS[Q.id].icon, Math.round(b.r * 1.4)), x - q / 2, y - q / 2, q, q);
  ctx.globalAlpha = 1;
  // L'anell, i pel seu canal, el que porta d'omplert (mentre dura, el que li queda)
  const anell = () => {
    const s = sprite('u_anell', anellRes(b.r));
    const e = r / 26.6;
    ctx.drawImage(s.cv, x - s.ox * e, y - s.oy * e, s.w * e, s.h * e);
  };
  if (hiEs('u_anell')) anell();
  else {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.84, 0, TAU);
    ctx.lineWidth = r * 0.3;
    ctx.strokeStyle = '#2b2430';
    ctx.stroke();
  }
  const k = Q.ara ? clamp(1 - Q.ara.t / (Q.ara.q.T || Q.ara.q.primer + Q.ara.q.n * Q.ara.q.cada), 0, 1) : Q.c;
  if (k > 0.004) {
    const fi = -Math.PI / 2 + TAU * k;
    ctx.lineCap = 'butt';
    for (const [w, color] of [[0.13, INK], [0.1, ple ? '#fff3c4' : Q.ara ? clarDe(Q.id) : c]]) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.815, -Math.PI / 2, fi);
      ctx.lineWidth = r * w;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    // Les quatre grapes de l'anell hi passen per sobre
    if (hiEs('u_anell')) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const an = (i + 0.5) * (TAU / 4);
        ctx.moveTo(x, y);
        ctx.arc(x, y, r * 1.1, an - 0.17, an + 0.17);
        ctx.closePath();
      }
      ctx.clip();
      anell();
      ctx.restore();
    }
  }
  if (E.teclat) retol(ctx, tr('Espai'), x, y + r + 9 * u, 12 * u, ple ? '#fff3c4' : PAL.pale, 'center', 'Rebot Text');
}

// ---------- La franja ----------

const resGran = (E) => Math.max(1, Math.round(((E.v.u * 212) / 44) * 2) / 2);
// Un text en una línia o en dues, tan gros com hi càpiga; si ve igual, que cap paraula petita («de», «en») quedi penjada al final de la primera
function encaixa(ctx, text, ample, alt) {
  const P = text.split(' ');
  let best = null;
  for (let i = P.length; i > 0; i--) {
    const L = [P.slice(0, i).join(' '), P.slice(i).join(' ')].filter(Boolean);
    ctx.font = '100px "Rebot Tinta", sans-serif';
    const w = Math.max(...L.map((l) => ctx.measureText(l).width));
    const mida = Math.min((ample * 100) / w, alt / (L.length * 0.98), alt * 0.62);
    const val = mida * (i < P.length && P[i - 1].length < 4 ? 0.94 : 1) - w * 0.001;
    if (!best || val > best.val * 1.02) best = { L, mida, val };
  }
  return best;
}
// La vora d'un cantó a l'altre, com la deixa un pinzell ample
function vora(ctx, x0, x1, y, amp, llavor) {
  const n = 26;
  const P = [];
  for (let i = 0; i <= n; i++) P.push([x0 + ((x1 - x0) * i) / n, y + noise1(i * 0.9 + llavor, 7) * amp + noise1(i * 2.7 + llavor, 5) * amp * 0.5]);
  return P;
}

export function tall(E) {
  const T = E.ult.tall;
  if (!T) return;
  const { ctx, cv, u } = E.v;
  const W = cv.width;
  const c = colorDe(T.id);
  const clar = clarDe(T.id);
  const entra = ACC.calm ? 1 : surt(T.t / 0.17);
  const surtint = clamp((T.t - (T.dur - 0.16)) / 0.16, 0, 1);
  const a = 1 - surtint;
  const corre = ACC.calm ? 0.5 : T.t / T.dur;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(8,6,12,${0.55 * Math.min(1, T.t * 9) * a})`;
  ctx.fillRect(0, 0, W, cv.height);
  ctx.save();
  ctx.translate(W / 2, cv.height * 0.37);
  ctx.rotate(-0.085);
  const M = W * 0.62; // mitja amplada: en surt per tots dos cantons
  const alt = 60 * u * (ACC.calm ? 1 : 1 - surtint ** 2);
  // Entra d'esquerra a dreta
  const fins = -M + 2 * M * entra;
  const forma = (mes) => {
    const D = vora(ctx, -M, fins, -alt - mes, 4.5 * u, 2);
    const B = vora(ctx, -M, fins, alt + mes, 4.5 * u, 9);
    ctx.beginPath();
    D.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineTo(fins + 26 * u, 0);
    for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]);
    ctx.closePath();
  };
  ctx.globalAlpha = a;
  forma(5 * u);
  ctx.fillStyle = INK;
  ctx.fill();
  const g = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
  g.addColorStop(0, withAlpha(c, 0.95));
  g.addColorStop(0.42, withAlpha(c, 0.62));
  g.addColorStop(1, withAlpha(c, 0.24));
  forma(0);
  ctx.fillStyle = '#171320';
  ctx.fill();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Pinzellades que passen, clares i fosques
  for (let i = 0; i < 13; i++) {
    const y = (((i * 0.618) % 1) * 2 - 1) * alt * 0.94;
    const L = (90 + 120 * ((i * 0.37) % 1)) * u;
    const x = -W * 0.55 + W * 0.4 * ((i * 0.77) % 1) + (W * 0.9 + L) * corre * (0.55 + 0.45 * ((i * 0.53) % 1));
    PZ.pinta(ctx, [[x - L, y], [x - L * 0.5, y + 1.5 * u], [x, y]], (2 + 4.5 * ((i * 0.29) % 1)) * u, PZ.FULLA, i % 3 ? clar : INK, (i % 3 ? 0.3 : 0.34) * a, i, { tinta: 0, clar: null });
  }
  // La claror de l'heroi, darrere seu
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.5 * a;
  ctx.drawImage(halo(llumDe(E.s.hero.type), 0.5, 0.45), -W * 0.27 - 105 * u, -105 * u, 210 * u, 210 * u);
  ctx.restore();
  // L'heroi, molt gros: el cap li surt per dalt, i la vora de baix el talla
  const nom = HEROES[E.s.hero.type].sprite;
  const res = resGran(E);
  const mida = (212 * u) / 44;
  ctx.save();
  ctx.beginPath();
  ctx.rect(-M, -300 * u, M * 2, 300 * u + alt);
  ctx.clip();
  ctx.globalAlpha = a;
  if (SPRITES[nom]) drawSprite(ctx, nom, -W * 0.27 - (1 - entra) * 130 * u + corre * 9 * u, 128 * u, { res, scale: mida });
  ctx.restore();
  // La icona i el nom
  const x = W * 0.2 + (1 - entra) * 160 * u - corre * 9 * u;
  const q = 60 * u;
  ctx.globalAlpha = a * Math.min(1, entra * 1.4);
  ctx.drawImage(icon(ULTIS[T.id].icon, Math.round(q)), x - q / 2, -alt - 12 * u, q, q);
  const F = encaixa(ctx, tr(ULTIS[T.id].name), W * 0.55, 74 * u);
  F.L.forEach((l, i) => retol(ctx, l, x, 23 * u + (i - (F.L.length - 1) / 2) * F.mida * 0.98, F.mida, '#fffaf0'));
  ctx.restore();
  ctx.globalAlpha = 1;
}
