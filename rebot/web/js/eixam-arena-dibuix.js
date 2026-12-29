// eixam-arena-dibuix.js — L'Eixam: com es veu i com sona l'Arena (les regles, a eixam-arena.js; el rànquing, a arena.js).
//
// El clos és una rodona d'estaques esmolades amb vuit portes. A cada porta hi cremen dos braserons; les tres de dalt, que es veuen de cara, tenen l'arc i
// el rastell. Al darrere, a les fosques, hi ha la grada, i els que hi seuen. Tot plegat surt de la llavor de la partida, i no es mou.
import { INK, PAL, drawSprite } from './art.js';
import { T, tr, put } from './i18n.js';
import { noise1 } from './ink.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import { NITS, SORRA } from './eixam-dades.js';
import { hash } from './eixam-camp.js';
import * as AR from './arena.js';
import { pintaCara } from './cares.js';
import { retol, lluir, flama } from './eixam-dibuix.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const R = SORRA.r;
const FOC = '#ffa24a';
const PORTA = 17; // mitja amplada del pas d'una porta
const FILES = [35, 62, 89]; // a quina distància del clos hi ha cada graó de la grada
const FITES = [50, 25, 10, 3, 2, 1]; // els llocs que es canten quan s'hi arriba
export const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// set: la setmana en què s'hi ha entrat. marca: la millor que hi havia. lloc: el d'ara mateix. fita: quantes de FITES s'han cantat. puja: el bot que fa el
// lloc quan se'n passa un. minut: el bot del rellotge a cada minut
export function nou(save, s) {
  if (!s.sorra) return {};
  const dia = s.sorra.dia;
  const set = AR.setmana(dia);
  const lloc = AR.lloc(s.t, set);
  return { sorra: { dia, set, marca: AR.marca(save, dia), lloc, fita: FITES.filter((n) => lloc <= n).length, puja: 0, minut: Math.floor(s.t / 60), batuda: false, L: composa(s) } };
}

// ---------- El que hi ha al voltant ----------

function composa(s) {
  const L = [];
  const { reixes } = s.sorra;
  const deCara = (an) => Math.sin(an) < -0.45;
  // Quant hi ha fins al mig de la porta de més a prop, seguint la rodona
  const lluny = (an, r) => Math.min(...reixes.map((g) => Math.abs(((an - g + Math.PI * 3) % TAU) - Math.PI))) * r;
  const posa = (nom, an, r, o = {}) => L.push({ nom, x: Math.cos(an) * r, y: Math.sin(an) * r + (o.y || 0), z: Math.sin(an) * r, flip: hash(L.length, 3, s.seed) < 0.5, ...o });
  for (const g of reixes) {
    if (deCara(g)) posa('are_porta', g, R + 13, { flip: false, porta: true });
    for (const c of [-1, 1]) posa('are_pilar', g + (c * (PORTA + (deCara(g) ? 23 : 9))) / R, R + 7, { flip: c > 0, foc: true });
  }
  const n = Math.round((TAU * (R + 7)) / 10.2);
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU;
    const g = reixes.find((q) => Math.abs(((an - q + Math.PI * 3) % TAU) - Math.PI) * R < PORTA + 40);
    if (lluny(an, R) < PORTA + (g !== undefined && deCara(g) ? 30 : 15)) continue;
    const h = hash(i, 851, s.seed);
    posa(`are_pal${h < 0.09 ? 2 : h < 0.2 ? 3 : h < 0.36 ? 4 : 1}`, an, R + 7 + 1.6 * (hash(i, 852, s.seed) - 0.5), { mida: 0.92 + 0.16 * hash(i, 853, s.seed), pal: true });
  }
  FILES.forEach((d, f) => {
    const m = Math.round((TAU * (R + d)) / 47);
    for (let i = 0; i < m; i++) {
      const an = ((i + (f % 2) / 2) / m) * TAU;
      if (lluny(an, R) < 46) continue;
      const esquena = Math.sin(an) > 0.2;
      posa(esquena ? 'are_gent3' : hash(i, 854 + f, s.seed) < 0.62 ? 'are_gent1' : 'are_gent2', an, R + d, { fosc: 0.16 + 0.2 * f });
    }
  });
  // I a la sorra, el que ningú no ha recollit. Cap d'aquestes coses no fa nosa
  for (let i = 0; i < 6; i++) {
    const an = ((i + 0.2 + 0.6 * hash(i, 861, s.seed)) / 6) * TAU;
    posa(i % 3 === 1 ? 'are_costelles' : 'are_armes', an, 110 + 150 * hash(i, 862, s.seed));
  }
  return L;
}

// A terra: fora del clos, la fosca, i els graons de la grada
export function terra(E) {
  const { ctx } = E.v;
  const { cam } = E;
  const m = 40;
  ctx.beginPath();
  ctx.rect(cam.x - E.w - m, cam.y - E.h - m, (E.w + m) * 2, (E.h + m) * 2);
  ctx.arc(0, 0, R + 4, 0, TAU, true);
  ctx.fillStyle = '#241d1e';
  ctx.fill();
  if (hyp(cam.x, cam.y) + hyp(E.w, E.h) < R) return;
  FILES.forEach((d, f) => {
    ctx.beginPath();
    ctx.arc(0, 0, R + d - 15, 0, TAU);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#120e10';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, R + d - 11, 0, TAU);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = ['#594b45', '#4a3f3b', '#3c3331'][f];
    ctx.stroke();
  });
  // Els passos de les portes, que se'n van cap a la fosca
  for (const g of E.s.sorra.reixes) {
    ctx.save();
    ctx.rotate(g);
    ctx.fillStyle = '#4b3f36';
    ctx.fillRect(R - 2, -PORTA, 26, PORTA * 2);
    const g2 = ctx.createLinearGradient(R + 9, 0, R + 74, 0);
    g2.addColorStop(0, 'rgba(14,10,12,0.8)');
    g2.addColorStop(0.55, 'rgba(14,10,12,0.8)');
    g2.addColorStop(1, 'rgba(14,10,12,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(R + 9, -PORTA, 65, PORTA * 2);
    ctx.restore();
  }
  // L'ombra del clos, a la sorra
  ctx.beginPath();
  ctx.arc(0, 0, R + 1, 0, TAU);
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20,12,8,0.34)';
  ctx.stroke();
}

// Entre els personatges, de darrere cap endavant
export function ordena(E, L, dins) {
  const h = E.s.hero;
  for (const o of E.sorra.L) {
    if (!dins(o, 70)) continue;
    // Les estaques de baix es fan mig transparents si amaguen l'heroi
    const tapa = o.y > h.y && o.y - h.y < (o.foc ? 50 : 36) && Math.abs(o.x - h.x) < 24;
    L.push([o.y, 20, () => cosa(E, o, tapa ? 0.4 : 1)]);
  }
}
function cosa(E, o, alpha) {
  const { ctx } = E.v;
  drawSprite(ctx, o.nom, o.x, o.y + 2, { res: E.res, flip: o.flip, scale: o.mida || 1, alpha, tint: o.fosc ? '#0c090d' : null, tintA: o.fosc || 0 });
  if (!o.foc) return;
  ctx.globalAlpha = alpha;
  const sd = Math.round(o.x + o.y);
  for (const [x, y, q] of [[-3.6, 1, 10], [3.4, 0.6, 11], [0, 2, 15]]) flama(E, o.x + x, o.y - 35 + y, q, sd + Math.round(x * 3));
  ctx.globalAlpha = 1;
}

// La claror: la dels braserons, i la de l'heroi, una mica més curta que a fora
export function llum(E, lamp) {
  const h = E.s.hero;
  lamp(h.x, h.y - 6, 168, '#e6d6c2', 0.34);
  for (const o of E.sorra.L) if (o.foc) lamp(o.x, o.y - 26, 92 + noise1(E.time * 3.4, o.x) * 5, FOC, 0.72);
}
export function sobre(E, dins) {
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  for (const o of E.sorra.L) if (o.foc && dins(o, 60)) lluir(ctx, o.x, o.y - 40, 26 + noise1(E.time * 4.2, o.y) * 2.4, FOC, 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- El marcador ----------

// El temps que fa que s'aguanta. (x, y): el costat esquerre, a mitja alçada
export function rellotge(E, x, y) {
  const { ctx, u } = E.v;
  const q = E.sorra;
  retol(ctx, temps(E.s.t), x, y, 22 * u * (1 + 0.3 * E.quedaT), q.batuda ? PAL.gold : PAL.bone, 'left');
}
// Al mig, a dalt: el lloc on es quedaria ara mateix, i a qui s'atrapa després. Retorna fins on arriba
export function marcador(E, y) {
  const { ctx, cv, u } = E.v;
  const q = E.sorra;
  const W = cv.width / 2;
  const n = String(q.lloc);
  const k = 1 + 0.16 * q.puja;
  const s = 17 * u * k;
  ctx.save();
  ctx.translate(W, y + 4 * u);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#131217';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4 * u;
  ctx.beginPath();
  ctx.rect(-s * 0.72, -s * 0.72, s * 1.44, s * 1.44);
  ctx.stroke();
  ctx.fill();
  ctx.lineWidth = 1.7 * u;
  ctx.strokeStyle = q.lloc <= 3 ? PAL.gold : q.puja > 0 ? '#ffd9a0' : '#a08a5e';
  ctx.stroke();
  ctx.restore();
  retol(ctx, n, W, y + 5 * u, (n.length > 2 ? 13 : 17) * u * k, PAL.bone);
  const seg = AR.seguent(E.s.t, q.set);
  if (!seg) return y + 26 * u;
  const text = `−${temps(seg.falten)}`;
  const mida = 13 * u;
  const c = 21 * u;
  const y2 = y + 32 * u;
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const w = c + 4 * u + ctx.measureText(text).width;
  pintaCara(ctx, seg.h, W - w / 2, y2 - c / 2, c, 'ferro');
  retol(ctx, text, W - w / 2 + c + 4 * u, y2 + 0.5 * u, mida, PAL.pale, 'left');
  return y2 + 13 * u;
}

export function avanca(E, dt) {
  E.sorra.puja = Math.max(0, E.sorra.puja - dt * 3);
}

// Mira a quin lloc s'és ara, i torna l'avís que toca, si en toca cap
export function passat(E) {
  const { s, sorra: q } = E;
  const m = Math.floor(s.t / 60);
  if (m > q.minut) {
    q.minut = m;
    E.quedaT = 1;
    A.play('minut');
  }
  const lloc = AR.lloc(s.t, q.set);
  if (lloc < q.lloc) {
    q.lloc = lloc;
    q.puja = 1;
  }
  if (!q.batuda && q.marca && s.t > q.marca) {
    q.batuda = true;
    return { text: 'Marca nova!', sub: T('Fins ara, {t}', { t: temps(q.marca) }), icones: ['records'], color: '#ffd98a', dur: 2, segueix: true };
  }
  const f = FITES.filter((n) => lloc <= n).length;
  if (f <= q.fita) return null;
  q.fita = f;
  const n = FITES[f - 1];
  return { text: n === 1 ? 'Ningú no ha aguantat tant' : n <= 3 ? 'Al podi!' : T('Entre els {n} primers', { n }), sub: T('Lloc {n} de la setmana', { n: lloc }), icones: ['records'], color: '#ffd98a', dur: 2.2, segueix: true };
}

// El que passa a l'Arena. Retorna si l'avís era d'aquí
export function senyal(E, ev, { avisa, anell }) {
  const { fx } = E;
  switch (ev.t) {
    case 'familia':
      avisa({ text: put(ev.L.map((f) => tr(NITS[f].name)).join(' · ')), sub: 'S’obren les reixes', color: '#ffb35a', dur: 2.4 });
      FX.shake(fx, 2.4);
      A.play('reixa');
      A.buzz([20, 40, 30]);
      return true;
    case 'caucofre':
      anell(ev.x, ev.y, 34, 4, PAL.gold, 0.5, 2.2, true);
      FX.dust(fx, ev.x, ev.y, 9, '#c9ab86', 46);
      FX.shake(fx, 1.4);
      A.play('caucofre');
      return true;
  }
  return false;
}
