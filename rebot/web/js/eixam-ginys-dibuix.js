// eixam-ginys-dibuix.js — L'Eixam: com es veuen les cinc armes d'eixam-ginys.js: la destral que torna, el pou sense fons, la gola de drac, la ballesta
// plantada i el ninot de palla. Cada una té un dibuix per a cada moment (atacs.js): com surt, què fa mentre hi és i com se'n va.
import { GINY } from './eixam-ginys.js';
import { lluir } from './eixam-dibuix.js';
import { ACC } from './acces.js';
import * as ATC from './atacs.js';
import * as FOD from './eixam-fosos-dibuix.js';
import * as FX from './fx.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - clamp(k, 0, 1)) ** 3;
// Quin fotograma toca: el darrer que ja ha començat
const quin = (T, t) => {
  let i = T.length - 1;
  while (i > 0 && t < T[i]) i--;
  return i;
};
const color = (E, g) => FOD.to(E, g.by, '');

// Les mides, en unitats del joc per cada una del dibuix
const M = { destral: 0.62, virot: 0.6, ballesta: 0.8, ninot: 0.72, gola: 0.72 };
const CAP = 21; // a quina distància de l'heroi treu el cap el drac
const POU = 39; // la vora de pedra del dibuix del pou, que ha de caure on arriba el mal

// ---------- El que vola ----------

// Retorna si era d'aquí
export function vola(E, p, an) {
  const { ctx } = E.v;
  const { time } = E;
  if (p.k === 'destral') {
    const v = p.vx < 0 ? -1 : 1;
    ATC.fot(ctx, 'destral', ATC.roda('destral', time, 22, p.dmg), p.x, p.y - 6, M.destral, { gir: v * time * (ACC.calm ? 9 : 17), mirall: v < 0, to: FOD.to(E, p.by, '') });
    return true;
  }
  if (p.k === 'fletxa') {
    ATC.fot(ctx, 'virot', ATC.roda('virot', time, 22, p.vy), p.x, p.y - 8, M.virot, { gir: an, mirall: Math.cos(an) < 0, to: FOD.to(E, p.by, '') });
    return true;
  }
  return false;
}

// ---------- A terra ----------

// El pou s'obre, fa un remolí mentre xucla i es torna a tancar
const OBRE = [0, 0.09, 0.18];
export function aTerra(E) {
  for (const g of E.s.ginys) {
    if (g.k !== 'pou') continue;
    const queda = g.T - g.t;
    const i = g.t < 0.27 ? quin(OBRE, g.t) : queda < 0.27 ? 9 + Math.min(2, Math.floor((0.27 - queda) / 0.09)) : 3 + ((ACC.calm ? 0 : Math.floor(g.t * 11)) % 6);
    ATC.fot(E.v.ctx, 'pou', i, g.x, g.y, (g.r * E.s.st.area) / POU, { to: color(E, g) });
  }
}

// ---------- Dret, entre els personatges ----------

const CAU = [0, 0.1, 0.18, 0.32];
function ballesta(E, g) {
  const { ctx } = E.v;
  const to = color(E, g);
  const queda = g.T - g.t;
  const fi = queda < 0.24 ? 4 + Math.min(2, Math.floor((0.24 - queda) / 0.08)) : 0;
  ATC.fot(ctx, 'tripode', fi || quin(CAU, g.t), g.x, g.y + 2, M.ballesta, { to });
  if (g.t < 0.12) return;
  // Acaba de disparar, la corda tremola, es torna a tibar i queda a punt
  const t = E.s.t - g.tir;
  const i = fi || (t < 0.07 ? 0 : t < 0.16 ? 1 : t < 0.32 ? 2 : 3);
  ATC.fot(ctx, 'ballesta', i, g.x, g.y - 11, M.ballesta * (0.6 + 0.4 * surt((g.t - 0.12) / 0.16)), { gir: g.an, mirall: Math.cos(g.an) < 0, to });
}

const PLANTA = [0, 0.1, 0.2, 0.34];
function ninot(E, g) {
  const queda = g.T - g.t;
  let i = quin(PLANTA, g.t);
  let m = M.ninot;
  if (queda < 0.6) {
    // Ja crema: tremola i s'infla fins que peta
    i = queda < 0.3 ? 8 : 7;
    m *= 1 + 0.16 * (1 - queda / 0.6) + (ACC.calm ? 0 : 0.03 * Math.sin(E.time * 40));
  } else if (g.t >= 0.34) {
    // Es gronxa; i quan li piquen, fa un bot
    const picat = E.s.foes.some((e) => !e.dead && Math.abs(e.x - g.x) < e.r + 9 && Math.abs(e.y - g.y) < e.r + 8);
    const T = Math.floor(g.t * 7);
    i = picat && T % 3 === 0 ? 6 : 3 + (ACC.calm ? 0 : T % 3);
  }
  ATC.fot(E.v.ctx, 'ninot', i, g.x, g.y + 2, m, { to: color(E, g) });
}

// La calavera treu el cap al costat de l'heroi, obre la boca, i el foc en surt mentre dura. La que surt d'un fos és només la flamarada.
// La flamarada va per sobre dels enemics: és el que els crema, i si quedés darrere seu no es veuria
function flamarada(E, g) {
  const queda = g.T - g.t;
  const t = g.t - GINY.gola.surt * 0.7;
  if (t <= 0) return;
  const [c, s] = [Math.cos(g.an), Math.sin(g.an)];
  const d = g.sola ? 0 : CAP + 17;
  const i = queda < 0.14 ? (queda < 0.07 ? 9 : 8) : t < 0.05 ? 0 : t < 0.11 ? 1 : 2 + (Math.floor((t - 0.11) * (ACC.calm ? 5 : 15)) % 6);
  ATC.fot(E.v.ctx, 'ale', i, g.x + c * d, g.y - 8 + s * d, (g.r * E.s.st.area + 4 - d) / 74, { gir: g.an, mirall: c < 0, sy: 1.15, a: 0.86, to: color(E, g) });
}
function gola(E, g) {
  const { ctx } = E.v;
  const to = color(E, g);
  const queda = g.T - g.t;
  const [c, s] = [Math.cos(g.an), Math.sin(g.an)];
  const mirall = c < 0;
  const i = queda < 0.16 ? (queda < 0.08 ? 7 : 6) : g.t < 0.05 ? 0 : g.t < 0.1 ? 1 : g.t < 0.14 ? 2 : 3 + (Math.floor(g.t * (ACC.calm ? 4 : 13)) % 3);
  ATC.fot(ctx, 'drac', i, g.x + c * CAP, g.y - 9 + s * CAP, M.gola, { gir: g.an, mirall, to });
}

export function ordena(E, L, dins) {
  for (const g of E.s.ginys) {
    if (g.k === 'ballesta') dins(g, 40) && L.push([g.y, 20, () => ballesta(E, g)]);
    else if (g.k === 'ninot') dins(g, 40) && L.push([g.y, 20, () => ninot(E, g)]);
    else if (g.k === 'gola' && !g.sola) L.push([g.y + Math.sin(g.an) * CAP + 1, 20, () => gola(E, g)]);
  }
}

// ---------- La claror ----------

export function llum(E, lamp) {
  for (const g of E.s.ginys) {
    if (g.k === 'pou') lamp(g.x, g.y, g.r * E.s.st.area * 1.9, FOD.to(E, g.by, '#8a5cff'), 0.42 * Math.min(1, g.t * 5, (g.T - g.t) * 5));
    else if (g.k === 'gola') lamp(g.x + Math.cos(g.an) * g.r * 0.55, g.y + Math.sin(g.an) * g.r * 0.55, g.r * 1.15, FOD.to(E, g.by, '#ff9a4a'), 0.6 * Math.min(1, g.t * 7, (g.T - g.t) * 7));
    else if (g.k === 'ninot' && g.T - g.t < 0.6) lamp(g.x, g.y - 12, 40, '#ff9a4a', 0.7);
    else lamp(g.x, g.y - 10, 24, '#ffe2bd', 0.25);
  }
}
export function sobre(E) {
  const { ctx } = E.v;
  for (const g of E.s.ginys) {
    if (g.k === 'gola') flamarada(E, g);
    if (g.k !== 'ninot' || g.T - g.t >= 0.6) continue;
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, g.x, g.y - 14, 18, '#ffb35a', 0.6);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}

// ---------- Quan passa ----------

export function senyal(E, ev, { anell, so }) {
  if (ev.t !== 'giny') return false;
  const { fx } = E;
  const pols = (n, c, v) => fx.parts.length < 210 && FX.dust(fx, ev.x, ev.y, n, c, v);
  if (ev.k === 'destral') so('destral_vola', 0.14);
  else if (ev.k === 'fletxa') so('virot', 0.1);
  else if (ev.k === 'gola') so('gola', 0.3);
  else if (ev.k === 'pou') {
    anell(ev.x, ev.y, ev.r * 1.5, ev.r * 0.5, FOD.to(E, 'pou', '#b79bff'), 0.4, 2.4, true);
    pols(7, '#6c6480', 60);
    so('pou', 0.4);
  } else {
    pols(6, '#8f8b96', 50);
    so('planta', 0.3);
  }
  return true;
}
