// eixam-sala-dibuix.js — L'Eixam: com es veu i com sona la masmorra dels safirs (les regles, a eixam-sala.js).
//
// La sala és a les fosques: només es veu clar al voltant de l'heroi. Els safirs fan una mica de llum, i així es veuen de lluny. Cada fanal té un cercle a
// terra i, mentre l'heroi hi és a dins, el compte enrere a sobre; un cop encès, aquell tros de sala queda il·luminat.
import { INK, PAL, drawSprite, withAlpha } from './art.js';
import { T, num } from './i18n.js';
import { icon } from './icons.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import { SALA } from './eixam-dades.js';
import { falten } from './eixam-sala.js';
import { retol, lluir } from './eixam-dibuix.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const BLAU = '#4fb4ff';
const CLAR = '#c9ecff';
const LLUM = 132; // fins on arriba la claror de l'heroi

// puja: el bot que fa el comptador quan n'entra un. t: el que fa que s'ha encès cada fanal
export const nou = () => ({ sala: { puja: 0, encesos: new Map() } });

// La claror, per al full de la llum
export function llum(E, lamp) {
  const { s, time } = E;
  const h = s.hero;
  lamp(h.x, h.y - 6, LLUM + noise1(time * 2.1, 1) * 2, '#d5dde6', 1);
  lamp(h.x, h.y - 6, LLUM * 0.62, '#cfd6de', 0.5);
  for (const f of s.sala.F) {
    if (f.ple) lamp(f.x, f.y - 14, 118 + noise1(time * 3.2, f.id) * 4, '#a5d8ff', 0.95);
    else lamp(f.x, f.y - 14, 44 + 60 * f.t + noise1(time * 3.2, f.id) * 3, BLAU, 0.5 + 0.4 * f.t);
  }
  for (const o of s.safirs) lamp(o.x, o.y - 3, o.n > 1 ? 26 : 17, BLAU, 0.6);
}

// Els cercles dels fanals, a terra
export function cercles(E) {
  const { ctx } = E.v;
  const { r } = SALA.fanal;
  for (const f of E.s.sala.F) {
    if (Math.abs(f.x - E.cam.x) > E.w + r + 8 || Math.abs(f.y - E.cam.y) > E.h + r + 60) continue;
    const t = E.sala.encesos.get(f.id);
    const a = f.ple ? clamp(1 - (E.time - (t ?? -9)) / 0.5, 0, 1) : 1;
    if (a <= 0.01) continue;
    const q = f.ple ? r * (1.5 - 0.5 * a) : r;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, q, q * 0.74, 0, 0, TAU);
    ctx.fillStyle = withAlpha(BLAU, a * (f.prop ? 0.3 : 0.16));
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = withAlpha(BLAU, a * (f.prop ? 0.95 : 0.55));
    ctx.stroke();
    if (f.ple || f.t <= 0) continue;
    // El que ja s'ha fet
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, q, q * 0.74, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f.t);
    ctx.lineWidth = 4.6;
    ctx.strokeStyle = withAlpha(INK, 0.7);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = CLAR;
    ctx.stroke();
  }
}

function safir(E, o) {
  const { ctx } = E.v;
  const q = o.n > 1 ? 15 : 10.5;
  const bot = o.on || o.salta > 0 || ACC.calm ? 0 : Math.sin(E.time * 2.6 + o.x) * 0.7;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(o.x, o.y + 1, q * 0.36, q * 0.16, 0, 0, TAU);
  ctx.fill();
  ctx.drawImage(icon(o.n > 1 ? 'saf2' : 'safir', Math.round(q * E.res)), o.x - q / 2, o.y - q * 0.92 + bot, q, q);
}
function fanal(E, f) {
  const { ctx } = E.v;
  const treme = f.prop && !f.ple && !ACC.calm ? noise1(E.time * 27, f.id) * 0.5 * f.t : 0;
  const t = E.sala.encesos.get(f.id);
  const k = f.ple && t != null && !ACC.calm ? clamp((E.time - t) / 0.3, 0, 1) : 1;
  const bot = Math.sin(k * Math.PI) * 0.12;
  drawSprite(ctx, f.ple ? 'mas_fanal_ences' : 'mas_fanal', f.x + treme, f.y + 3, { res: E.res, sx: 1 - bot * 0.5, sy: 1 + bot });
}
// Entre els personatges, de darrere cap endavant
export function ordena(E, L, dins) {
  for (const o of E.s.safirs) if (dins(o, 14)) L.push([o.y, 20, () => safir(E, o)]);
  for (const f of E.s.sala.F) if (dins(f, 60)) L.push([f.y + 3, 20, () => fanal(E, f)]);
}

// Per sobre de tot: la lluïssor dels safirs, la flama dels fanals i el compte enrere
export function sobre(E, dins) {
  const { ctx } = E.v;
  const { s, time } = E;
  ctx.globalCompositeOperation = 'lighter';
  for (const o of s.safirs) if (dins(o, 14)) lluir(ctx, o.x, o.y - 4, (o.n > 1 ? 13 : 8.5) + noise1(time * 2.4, o.x) * 1.4, BLAU, 0.5);
  for (const f of s.sala.F) if (dins(f, 60)) lluir(ctx, f.x, f.y - 19, (f.ple ? 30 : 13 + 14 * f.t) + noise1(time * 4, f.id) * 1.4, BLAU, f.ple ? 0.75 : 0.45 + 0.3 * f.t);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  for (const f of s.sala.F) {
    if (f.ple || !dins(f, 60) || (!f.prop && f.t <= 0 && hyp(f.x - s.hero.x, f.y - s.hero.y) > 130)) continue;
    const y = f.y - 47;
    ctx.beginPath();
    ctx.arc(f.x, y, 10.5, 0, TAU);
    ctx.fillStyle = 'rgba(8,9,13,0.92)';
    ctx.fill();
    retol(ctx, String(falten(f)), f.x, y + 0.5, 14, f.prop ? '#ffffff' : PAL.pale);
  }
}

// Cap on hi ha els fanals que encara es poden encendre
export function fletxes(E, L) {
  for (const f of E.s.sala.F) if (!f.ple) L.push([f.x, f.y - 20, 'masmorra', BLAU]);
}

// Al mig, a dalt: els safirs que es porten. Retorna fins on arriba
export function marcador(E, y) {
  const { ctx, cv, u } = E.v;
  const { s } = E;
  const w = 88 * u;
  const h = 27 * u;
  const x = cv.width / 2 - w / 2;
  const k = 1 + 0.12 * E.sala.puja;
  ctx.beginPath();
  ctx.roundRect(x, y - h / 2 + 4 * u, w, h, 4 * u);
  ctx.fillStyle = 'rgba(14,13,18,0.92)';
  ctx.fill();
  ctx.lineWidth = 2.2 * u;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 0.9 * u;
  ctx.strokeStyle = withAlpha(BLAU, 0.35 + 0.6 * E.sala.puja);
  ctx.stroke();
  const q = Math.round(24 * u * k);
  ctx.drawImage(icon('safir', q), x + 16 * u - q / 2, y + 4 * u - q / 2, q, q);
  retol(ctx, num(s.sala.safirs), x + w - 9 * u, y + 4.5 * u, 17 * u * k, s.sala.safirs >= SALA.max ? PAL.gold : PAL.bone, 'right');
  return y + 20 * u;
}

export function avanca(E, dt) {
  E.sala.puja = Math.max(0, E.sala.puja - dt * 4);
}

// El que passa a la sala. Retorna si l'avís era d'aquí
export function senyal(E, ev, { avisa, anell }) {
  const { fx } = E;
  switch (ev.t) {
    case 'safir':
      E.sala.puja = 1;
      A.play('safir', { k: clamp(E.s.sala.safirs / 80, 0, 1) }, 0.05);
      if (ev.ple) avisa({ text: 'No n’hi caben més', sub: T('{n} safirs és el màxim', { n: SALA.max }), color: BLAU, dur: 2.4 });
      return true;
    case 'campament':
      anell(ev.x, ev.y, 10, SALA.fanal.r, BLAU, 0.5, 3, true);
      A.play('fanal', undefined, 0.2);
      return true;
    case 'compta':
      A.play('compte', { k: 1 - ev.n / SALA.fanal.temps }, 0.2);
      return true;
    case 'campfet':
      E.sala.encesos.set(E.s.sala.F.find((f) => f.x === ev.x && f.y === ev.y).id, E.time);
      anell(ev.x, ev.y - 8, 16, 110, BLAU, 0.55, 4, true);
      anell(ev.x, ev.y - 8, 8, 78, CLAR, 0.4, 2.4, true);
      FX.sparks(fx, ev.x, ev.y - 18, 16, CLAR, 130);
      FX.num(fx, ev.x, ev.y - 50, `+${ev.n}`, CLAR, 15);
      A.play('fanal');
      A.buzz(30);
      return true;
    default:
      return false;
  }
}
