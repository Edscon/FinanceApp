// eixam-trets-dibuix.js — L'Eixam: com es veu i com sona el tret dels herois d'eixam-trets.js. Rep l'estat (E) i el pinta; no en canvia res.
import { drawSprite, withAlpha } from './art.js';
import { TRETS, MENES } from './eixam-dades.js';
import { ELEMENTS } from './eixam-trets.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';
import { cosa, flama, lluir, HEROI } from './eixam-dibuix.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // surt de pressa, es passa una mica i torna

// ----- A terra -----

// El que deixen: les brases del Carboner (i les del cavall) i el núvol del bolet. Torna si l'ha pintat
export function bassal(E, p) {
  if (p.k !== 'brases' && p.k !== 'espora') return false;
  const { ctx } = E.v;
  const v = p.max - p.life;
  const sd = Math.floor(Math.abs(p.x * 5 + p.y * 3));
  if (p.k === 'brases') {
    const a = Math.min(1, p.life * 1.6) * Math.min(1, v * 9);
    ctx.fillStyle = `rgba(18,8,6,${0.55 * a})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * 0.95, p.r * 0.62, 0, 0, TAU);
    ctx.fill();
    // Els carbons, que es van apagant
    const viu = 0.35 + 0.65 * clamp(p.life / p.max, 0, 1);
    for (let i = 0; i < 5; i++) {
      const an = sd + i * 2.4;
      const d = p.r * (0.2 + 0.5 * ((i * 0.618) % 1));
      const x = p.x + Math.cos(an) * d;
      const y = p.y + Math.sin(an) * d * 0.62;
      const m = 1.5 + 0.7 * ((i * 0.37 + sd * 0.1) % 1);
      ctx.fillStyle = `rgba(30,14,12,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, m + 0.7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = withAlpha(i % 2 ? '#ff7a2a' : '#ffb35a', a * viu);
      ctx.beginPath();
      ctx.arc(x - 0.2, y - 0.3, m, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = a;
    flama(E, p.x + ((sd % 5) - 2) * 0.9, p.y + 1.5, (6.5 + (sd % 3)) * (0.55 + 0.45 * viu), sd);
    if (p.r > 10.5) flama(E, p.x + (sd % 2 ? 5 : -5), p.y + 3, 6 * viu + 2, sd + 1);
    ctx.globalAlpha = 1;
    return true;
  }
  const a = Math.min(1, p.life * 1.8);
  const r = p.r * surt(Math.min(1, v * 3.6));
  const col = MENES.veri.color;
  ctx.fillStyle = withAlpha(col, 0.15 * a);
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.76, 0, 0, TAU);
  ctx.fill();
  // El núvol: bufades grosses que volten a poc a poc, i el polsim que en puja
  const t = ACC.calm ? 0 : E.time;
  for (let i = 0; i < 7; i++) {
    const an = sd + i * 0.898 + t * 0.12 * (i % 2 ? 1 : -1);
    const q = r * (i ? 0.62 : 0);
    const m = r * (0.34 + 0.07 * Math.sin(t * 1.1 + i * 1.9));
    lluir(ctx, p.x + Math.cos(an) * q, p.y + Math.sin(an) * q * 0.72 - 5, m * 1.5, '#8fc24a', 0.42 * a);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = withAlpha('#e6ffb0', 0.85 * a);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const an = sd + i * 2.399;
    const q = r * Math.sqrt(((i * 0.618) % 1) * 0.86 + 0.04);
    const k = (t * 0.45 + i * 0.29) % 1;
    const x = p.x + Math.cos(an) * q;
    const y = p.y + Math.sin(an) * q * 0.74 - 3 - k * 13;
    ctx.moveTo(x + 1.1 * (1 - k), y);
    ctx.arc(x, y, 1.1 * (1 - k), 0, TAU);
  }
  ctx.fill();
  return true;
}

// ----- Drets al camp, amb els altres -----

export function ordena(E, L) {
  const { s } = E;
  const T = s.tret;
  if (s.hero.type === 'boletaire') for (const m of T.L) L.push([m.y, 20, () => bolet(E, m)]);
  else if (s.hero.type === 'arnau') for (const c of T.L) L.push([c.y, 20, () => cavall(E, c)]);
}

// El bolet: brota d'una revolada, respira i, quan està a punt de rebentar sol, s'infla
function bolet(E, m) {
  const { ctx } = E.v;
  const viu = TRETS.boletaire.q.viu;
  const k = surt(clamp(m.t / 0.45, 0, 1));
  const t = ACC.calm ? 0 : E.time * 2.2 + m.x;
  const infla = clamp((m.t - viu + 1.2) / 1.2, 0, 1);
  ctx.fillStyle = 'rgba(6,5,10,0.42)';
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, 9 * k, 3.6 * k, 0, 0, TAU);
  ctx.fill();
  // El cercle que diu que es pot trepitjar
  ctx.strokeStyle = withAlpha('#d8ff9a', 0.5 + (ACC.calm ? 0 : 0.2 * Math.sin(E.time * 3 + m.x)));
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, 13 * k, 6.2 * k, 0, 0, TAU);
  ctx.stroke();
  drawSprite(ctx, 'boletaire_x1', m.x, m.y + 1.5, { res: E.res, scale: HEROI, sx: k * (1 + 0.03 * Math.sin(t) + 0.16 * infla), sy: k * (1 - 0.03 * Math.sin(t) + 0.1 * infla) });
}

// El cavall de foc: dos dibuixos de galop, el bot de cada gambada i les flames que deixa enrere
function cavall(E, c) {
  const { ctx } = E.v;
  const pas = c.x * c.dir * 0.052;
  const obert = Math.floor(pas) % 2 !== 0;
  const bot = Math.abs(Math.sin(pas * Math.PI)) * 3.4;
  ctx.fillStyle = 'rgba(6,4,8,0.5)';
  ctx.beginPath();
  ctx.ellipse(c.x, c.y, 21, 6, 0, 0, TAU);
  ctx.fill();
  if (!ACC.calm) for (let i = 3; i >= 1; i--) drawSprite(ctx, obert ? 'arnau_x1' : 'arnau_x2', c.x - c.dir * i * 9, c.y - bot + i * 0.4, { res: E.res, scale: HEROI * 1.18, flip: c.dir < 0, alpha: 0.3 - 0.07 * i, tint: '#ff5a2a', tintA: 0.75 });
  drawSprite(ctx, obert ? 'arnau_x1' : 'arnau_x2', c.x, c.y - bot, { res: E.res, scale: HEROI * 1.18, flip: c.dir < 0, lean: 0.03 * c.dir });
}

// ----- El que vola -----

// La bóta, que rodola arran de terra. Torna si l'ha pintada
export function vola(E, p, an) {
  if (p.k !== 'bota') return false;
  const { ctx } = E.v;
  const dir = Math.cos(an) < 0 ? -1 : 1;
  const salt = ACC.calm ? 0 : Math.abs(Math.sin(p.x * 0.11 + p.y * 0.09)) * 2.4;
  ctx.fillStyle = 'rgba(6,4,8,0.45)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 1, 10.5, 4, 0, 0, TAU);
  ctx.fill();
  // La pols que aixeca, bufada a bufada
  for (let i = 1; i < 6; i++) {
    const k = i / 6;
    const lluny = 7 + i * 6.5 + (ACC.calm ? 0 : (E.time * 40) % 6.5);
    ctx.fillStyle = `rgba(150,138,124,${0.34 * (1 - k)})`;
    ctx.beginPath();
    ctx.arc(p.x - Math.cos(an) * lluny, p.y - 1 - Math.sin(an) * lluny - 5 * k * k - (i % 2) * 1.5, 2.4 + 3.4 * k, 0, TAU);
    ctx.fill();
  }
  // Fa un volt sencer cada tros de camí
  drawSprite(ctx, 'boter_x1', p.x, p.y - 8.5 - salt, { res: E.res, scale: HEROI, rot: dir * E.time * 11, flip: dir < 0 });
  return true;
}

export function damunt(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  const h = s.hero;
  const T = s.tret;
  if (s.phase === 'mort') return;
  if (h.type === 'abellaire') {
    ctx.globalCompositeOperation = 'lighter';
    for (const b of T.L) lluir(ctx, b.x, b.y - 10, 9, '#ffc640', b.to ? 0.75 : 0.42);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    T.L.forEach((b, i) => {
      const bat = !ACC.calm && Math.floor(time * 24 + i * 1.7) % 2;
      cosa(E, bat ? 'abella2' : 'abella', b.x, b.y - 10 + Math.sin(b.ph * 1.7) * 1.5, b.to ? 12 : 10.5, b.d * (b.to ? 0.35 : 0.14 * Math.sin(b.ph)), b.d);
    });
  } else if (h.type === 'homuncle') {
    // L'element que porta ara, i el que ve: una bombolla que li puja del cap i s'omple
    const m = ELEMENTS[T.n % ELEMENTS.length];
    const k = clamp(T.t / TRETS.homuncle.q.cd, 0, 1);
    const y = h.y - 41 + (ACC.calm ? 0 : Math.sin(time * 2.4) * 0.8);
    const neix = surt(clamp(T.t / 0.3, 0, 1));
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, h.x, y, 12, MENES[m].color, 0.55);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    cosa(E, MENES[m].icon, h.x, y, 10.5 * neix);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,8,14,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, y, 7, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(MENES[m].color, 0.95);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(h.x, y, 7, -Math.PI / 2 + TAU * k, -Math.PI / 2 + TAU);
    ctx.stroke();
  } else if (h.type === 'cervol') {
    // Les que s'esperen, voltant-li les banyes; les que volen, amb la cua
    const bull = ACC.calm ? 0 : Math.floor(time * 10) * 1.7;
    for (let i = 0; i < T.n; i++) {
      const a = (ACC.calm ? 0 : time * 0.9) + (i * TAU) / T.n;
      llumeta(E, h.x + Math.cos(a) * 15, h.y - 34 + Math.sin(a) * 5.5 + Math.sin(time * 2 + i * 1.9) * 1.2, 1);
    }
    for (const l of T.L) {
      PZ.estela(ctx, l.x, l.y - 8, Math.atan2(l.vy, l.vx), 20, 3.4, '#2fc4b0', 0.75 * Math.min(1, l.t * 4), l.vx * 0.1 + bull, { llum: true, tinta: 0.4, clar: '#d9fff7' });
      llumeta(E, l.x, l.y - 8, 1.25);
    }
  } else if (h.type === 'timbaler' && T.n > 0) {
    // Després del redoble: el cercle dels peus diu quant li queda per fer la fuetada doble
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = withAlpha('#ffb648', 0.85);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, 15.5, 7.4, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(T.n / TRETS.timbaler.q.doble, 0, 1));
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
}

function llumeta(E, x, y, m) {
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y, 8.5 * m, '#5ff0d0', 0.8);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#123a38';
  ctx.beginPath();
  ctx.arc(x, y, 2.3 * m, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8fffa';
  ctx.beginPath();
  ctx.arc(x, y - 0.2, 1.7 * m, 0, TAU);
  ctx.fill();
}

// ----- La llum que fan -----

export function llum(E, lamp) {
  const { s, time } = E;
  const h = s.hero;
  const T = s.tret;
  if (h.type === 'boletaire') {
    for (const m of T.L) lamp(m.x, m.y - 6, 30, '#c8f07a', 0.42);
    if (T.t > 0) lamp(h.x, h.y - 8, 46, '#c8f07a', 0.35);
  } else if (h.type === 'arnau') for (const c of T.L) lamp(c.x, c.y - 14, 88 + noise1(time * 6, 3) * 6, '#ff7a3a', 0.85);
  else if (h.type === 'cervol') {
    if (T.n) lamp(h.x, h.y - 30, 26 + 5 * T.n, '#5ff0d0', 0.12 + 0.06 * T.n);
    for (const l of T.L) lamp(l.x, l.y - 8, 26, '#5ff0d0', 0.5);
  } else if (h.type === 'homuncle') lamp(h.x, h.y - 22, 48, MENES[ELEMENTS[T.n % ELEMENTS.length]].color, 0.4);
  else if (h.type === 'timbaler' && T.n > 0) lamp(h.x, h.y - 10, 52, '#ffb648', 0.45);
  else if (h.type === 'carboner') lamp(h.x, h.y - 20, 40, '#ff8a3a', 0.28);
}

// ----- El que passa -----

export function senyal(E, ev, { anell, so }) {
  const { fx } = E;
  const poc = fx.parts.length < 200;
  switch (ev.t) {
    case 'barrilada':
      FX.dust(fx, ev.x, ev.y, 6, '#8f8b96', 60, ev.an + Math.PI, 1.4);
      so('slam', 0.12);
      break;
    case 'brota':
      if (poc) FX.dust(fx, ev.x, ev.y, 4, '#7ba35a', 34);
      so('brota', 0.12);
      break;
    case 'espores':
      anell(ev.x, ev.y - 3, 6, ev.r, '#b8ff6a', 0.36, 2.4, true);
      if (poc) {
        FX.sparks(fx, ev.x, ev.y - 6, 10, '#e6ffb0', 120);
        FX.chips(fx, ev.x, ev.y - 6, 5, '#c8483a', 90);
      }
      if (ev.trepitjat) FX.shake(fx, 0.5);
      so('spores', 0.12);
      break;
    case 'redoble':
      // Tres ones, una darrere l'altra, com els cops del timbal
      for (const k of [1, 0.72, 0.44]) anell(ev.x, ev.y - 3, ev.r * 0.18 * k, ev.r * k, k === 1 ? '#ffb648' : '#fff0c8', 0.42 * (0.6 + 0.4 * k), 1.6 + 1.6 * k, k === 1);
      if (poc) FX.dust(fx, ev.x, ev.y, 10, '#9a8c7a', 130);
      FX.shake(fx, 1.5);
      A.buzz(16);
      so('tabal', 0.2);
      break;
    case 'doblet':
      anell(ev.x, ev.y - 6, 30, 8, '#ffd890', 0.24, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 10, '#ffe0a0', 170);
      FX.num(fx, ev.x, ev.y - 34, '×2', '#ffd890', 13);
      FX.shake(fx, 1.1);
      so('slam', 0.12);
      break;
    case 'element':
      anell(ev.x, ev.y - 4, 8, ev.r, MENES[ev.m].color, 0.38, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 14, 9, MENES[ev.m].color, 130);
      so({ foc: 'flama', glac: 'glac', llamp: 'zap', veri: 'spores' }[ev.m], 0.15);
      break;
    case 'banya':
      if (ev.ple) anell(ev.x, ev.y - 34, 16, 6, '#8ffff0', 0.3, 1.8, true);
      A.play('banya', { n: ev.n }, 0.06);
      break;
    case 'llumetes':
      anell(ev.x, ev.y - 30, 6, 30, '#5ff0d0', 0.34, 2.2, true);
      so('aleteig', 0.12);
      break;
    case 'pessic':
      if (poc) FX.sparks(fx, ev.x, ev.y - 8, 4, '#a8fff0', 80);
      break;
    case 'cavall':
      anell(ev.x, ev.y - 10, 10, 60, '#ff6a3a', 0.5, 3, true);
      FX.shake(fx, 1.8);
      A.buzz(24);
      so('cavall', 0.4);
      break;
    default:
      return false;
  }
  if (ev.t !== 'pessic' && ev.t !== 'banya' && ev.t !== 'brota') E.tretT = 1;
  return true;
}
