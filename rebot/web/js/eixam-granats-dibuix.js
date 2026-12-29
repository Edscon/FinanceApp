// eixam-granats-dibuix.js — L'Eixam: com es veuen i com sonen els granats que hi ha per terra, i quants se'n porten (les regles, a eixam-granats.js).
import { PAL } from './art.js';
import { icon } from './icons.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import { total } from './eixam-granats.js';
import { retol, lluir } from './eixam-dibuix.js';

const TAU = Math.PI * 2;
export const VERMELL = '#ff4a5e';
const CLAR = '#ffc2b4';

// puja: el bot que fa el comptador quan n'entra un
export const nou = () => ({ gra: { puja: 0 } });

function granat(E, o) {
  const { ctx } = E.v;
  const q = o.n > 1 ? 17 : 11.5;
  const bot = o.salta > 0 ? -34 * Math.sin((o.salta / 0.42) * Math.PI) * 0.4 : ACC.calm ? 0 : Math.sin(E.time * 2.6 + o.x) * 0.7;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(o.x, o.y + 1, q * 0.36, q * 0.16, 0, 0, TAU);
  ctx.fill();
  ctx.drawImage(icon(o.n > 1 ? 'gra2' : 'granat', Math.round(q * E.res)), o.x - q / 2, o.y - q * 0.92 + bot, q, q);
}
// Entre els personatges, de darrere cap endavant
export function ordena(E, L, dins) {
  for (const o of E.s.gra.L) if (dins(o, 18)) L.push([o.y, 20, () => granat(E, o)]);
}
// Per sobre, la lluïssor: s'han de veure de lluny, que s'han d'anar a buscar
export function sobre(E, dins) {
  const { L } = E.s.gra;
  if (!L.length) return;
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  for (const o of L) if (dins(o, 18)) lluir(ctx, o.x, o.y - 4, (o.n > 1 ? 15 : 10) + noise1(E.time * 2.4, o.x) * 1.4, VERMELL, 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
// A la llista de l'esquerra, sota l'or. (x, y): el mig de la icona
export function comptador(E, x, y) {
  const { ctx, u } = E.v;
  const k = 1 + 0.3 * E.gra.puja;
  const q = 18 * u * k;
  ctx.drawImage(icon('granat', Math.round(18 * u)), x - q / 2, y - q / 2, q, q);
  retol(ctx, String(total(E.s)), x + 12.5 * u, y + 0.5 * u, 15 * u, E.gra.puja > 0 ? CLAR : PAL.bone, 'left');
}
export function avanca(E, dt) {
  E.gra.puja = Math.max(0, E.gra.puja - dt * 3);
}
// Retorna si l'avís era d'aquí
export function senyal(E, ev) {
  if (ev.t !== 'granat') return false;
  E.gra.puja = 1;
  FX.sparks(E.fx, ev.x, ev.y - 5, ev.cap ? 14 : 6, VERMELL, ev.cap ? 130 : 80);
  if (ev.n) FX.num(E.fx, ev.x, ev.y - (ev.cap ? 44 : 34), `+${ev.n}`, CLAR, ev.cap ? 17 : 12);
  A.play('safir', { k: 0.12 }, 0.05);
  return true;
}
