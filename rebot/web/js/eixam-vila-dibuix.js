// eixam-vila-dibuix.js — L'Eixam: com es veu tot el que fa mal a la Vila Buida (les regles són a eixam-vila.js i, les del Troll, a eixam-minicaps.js).
//
// La Mandràgora que xiscla, la Titella que puja pels fils, el garrot del Troll i l'Espantall: els corbs, les carbasses i quan s'amaga entre els que no són ell.
// El que és perillós va en vermell a terra, com a tot arreu. I el que diu quin espantaocells és el de debò és l'ull, que li crema, i res més: ni vora ni llum.
import { FOES, ESPANTALL } from './eixam-dades.js';
import { garrotada } from './eixam-minicaps.js';
import { drawSprite, PAL } from './art.js';
import { avis, lluir, escala } from './eixam-dibuix.js';
import { withAlpha, noise1 } from './ink.js';
import { ACC } from './acces.js';
import { T } from './i18n.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TERRA = '#6b5f68'; // la pols de les llambordes
const PALLA = '#d9b45e';
const FOC = '#ff8a3a';

const cap = (E) => (E.s.boss && E.s.boss.type === 'espantall' && !E.s.boss.dead ? E.s.boss : null);
// L'Espantall, mentre s'enfonsa o és un més dels que hi ha plantats: no ha de dur res que digui que és ell
export const amagat = (e) => e.st === 'amaga';
// Quant surt de terra, de 0 a 1: primer s'enfonsa, i després surten tots alhora
function surt(e) {
  const f = e.two ? 1 : 0;
  const { T: dura, surt: baixa } = ESPANTALL.amaga;
  const k = e.wait - dura[f];
  return k > 0 ? clamp((k / baixa - 0.35) / 0.65, 0, 1) : clamp(-k / 0.3, 0, 1);
}

// Quin dibuix li toca, si no és el de sempre. base i alerta, com a eixam-dibuix.js
export function nomDe(E, e, d, base) {
  if (d.ales) return d.ales[ACC.calm ? 0 : Math.floor(E.time * (d.ales.length > 2 ? 10 : 16) + e.ph * 2) % d.ales.length];
  if (d.cec && (e.st === 'cansat' || e.stun > 0.25)) return d.cec;
  if (d.crit && e.did && E.s.t - e.did < 0.7) return d.crit;
  if (e.type === 'espantall') {
    if (amagat(e)) return e.wait > ESPANTALL.amaga.T[e.two ? 1 : 0] ? base : 'espantall';
    if (e.daze > 0) return `${base}_caigut`;
    if (e.st === 'forca') return `${base}_a`;
  }
  return null;
}
// Si fa cara d'atacar, a més dels estats de sempre
export const ataca = (e) => e.st === 'maca';

// Com es mou el cos: [amplada, alçada, inclinació]
export function cos(E, e, d) {
  const calma = ACC.calm;
  const t = E.time;
  if (e.type === 'titella') {
    if (e.st === 'avis') return [1, 0.86, 0];
    if (e.st === 'salta') return [0.96, 1.06, calma ? 0 : Math.sin(t * 13 + e.id) * 0.16];
    if (e.st === 'cansat') return [1.04, 0.9, calma ? 0 : Math.sin(t * 8 + e.id) * 0.1];
  } else if (e.type === 'cavaller' && e.st === 'maca') return [1, 1, e.face * 0.14 * Math.sin(clamp(1 - e.wait / d.maca.T, 0, 1) * Math.PI)];
  else if (e.type === 'espantall') {
    if (amagat(e)) return [1, Math.max(0.02, surt(e)), 0];
    // Sobre el pal, a saltirons; i quan es llança, tot ell endavant
    if (e.st === 'forca') return e.wait > ESPANTALL.forca.vol ? [1.03, 0.95, -e.face * 0.1] : [1, 1.02, e.face * 0.3];
  }
  return null;
}

// ---------- A terra ----------

// Mig cercle, com els altres avisos: s'omple des del mig fins on arribarà el garrot
function mitja(ctx, x, y, r, a0, k, time) {
  const tros = (q) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, Math.max(0.1, q), a0, a0 + Math.PI);
    ctx.closePath();
  };
  tros(r);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.13 + 0.14 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.95);
  ctx.lineWidth = 0.9 * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  tros(r * k);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.24);
  ctx.fill();
}
export function terra(E, e, d) {
  const { ctx } = E.v;
  if (d.ai === 'crida' && e.st === 'avis') avis(ctx, e.x, e.y, d.xiscle[0], 1 - e.wait / d.avis, E.time);
  else if (d.ai === 'escombra') {
    const g = garrotada(e, d);
    if (g) mitja(ctx, e.x, e.y, g.r, g.a0, g.k, E.time);
  }
}

// ---------- A l'escena ----------

// Els fils de la Titella: tres línies fosques i curtes que es perden cap amunt (de llum, no: semblarien un raig)
function fils(E, e, d) {
  const { ctx } = E.v;
  const y = e.y - (e.air || 0) * 46 - 33 * escala(d);
  const k = e.st === 'salta' ? clamp(e.air * 3, 0, 1) : 0.6 * (1 - e.wait / d.avis);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [dx, x1] of [[-5, -3], [0, 0.5], [5, 4]]) {
    const g = ctx.createLinearGradient(0, y, 0, y - 26);
    g.addColorStop(0, withAlpha('#cbbfae', 0.7 * k));
    g.addColorStop(1, withAlpha('#cbbfae', 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(e.x + dx, y + 6);
    ctx.lineTo(e.x + x1, y - 26);
    ctx.stroke();
  }
  ctx.restore();
}
// Un dels espantaocells que no són ell. t: el que fa que ha saltat el parany, de 0 a 1
function fals(E, x, y, face, k, t = 0) {
  const tremola = t && !ACC.calm ? Math.sin(E.time * 52) * 0.05 * t : 0;
  drawSprite(E.v.ctx, 'espantall_fals', x, y, { res: E.res, scale: escala(FOES.espantall), flip: face < 0, sy: Math.max(0.02, k), lean: tremola, tint: t ? '#ffb070' : null, tintA: 0.45 * t });
}
const dinsMarca = (dins, m) => m.t > 0 && dins(m, 50);

export function ombres(E, dins, f) {
  const { s } = E;
  for (const b of s.bolts) {
    if (b.buit || !dins(b, 30)) continue;
    if (b.k === 'corb') f(b.x, b.y + 4, 5);
    else if (b.k === 'carbassa') f(b.x, b.y, 7);
  }
  const B = cap(E);
  if (B && B.llocs && surt(B) > 0.5) B.llocs.forEach((l, i) => i !== B.qui && !l.fora && f(l.x, l.y, 11));
}
// El que té volum, a la llista de l'escena
export function ordena(E, L, dins) {
  const { ctx } = E.v;
  const { s, time } = E;
  const posa = (y, f) => L.push([y, 20, f]);
  for (const e of s.foes) {
    if (e.dead || e.type !== 'titella' || (e.st !== 'salta' && e.st !== 'avis') || !dins(e, 60)) continue;
    posa(e.y - 0.1, () => fils(E, e, FOES.titella));
  }
  const B = cap(E);
  if (B && B.llocs && B.wait <= ESPANTALL.amaga.T[B.two ? 1 : 0]) {
    const k = surt(B);
    B.llocs.forEach((l, i) => i !== B.qui && !l.fora && posa(l.y, () => fals(E, l.x, l.y, l.face, k)));
  }
  for (const m of s.marks) {
    if (!dinsMarca(dins, m)) continue;
    const k = clamp(m.t / m.T, 0, 1);
    if (m.k === 'palla') posa(m.y, () => fals(E, m.x, m.y, m.x < s.hero.x ? 1 : -1, 1, k));
    else if (m.k === 'carbassa') {
      // S'ha aturat: s'infla i s'encén fins que peta
      const p = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * (14 + 26 * k));
      posa(m.y, () => {
        ctx.globalCompositeOperation = 'lighter';
        lluir(ctx, m.x, m.y - 6, 16 + 12 * k, FOC, 0.35 + 0.4 * k * p);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        drawSprite(ctx, 'carbassa_bola', m.x, m.y - 7, { res: E.res, scale: 0.92 * (1 + 0.22 * k + 0.05 * p * k), tint: '#fff1d0', tintA: (0.1 + 0.55 * k) * p });
      });
    }
  }
  for (const b of s.bolts) {
    if (b.buit || b.k !== 'carbassa' || !dins(b, 40)) continue;
    const m = Math.hypot(b.vx, b.vy) || 1;
    posa(b.y, () => {
      PZ.estela(ctx, b.x, b.y - 3, Math.atan2(b.vy, b.vx), 15, 4.4, TERRA, 0.4, b.vx * 0.1, { tinta: 0.15 });
      drawSprite(ctx, 'carbassa_bola', b.x, b.y - 7 - Math.abs(Math.sin(time * 9 + m)) * 2.4, { res: E.res, scale: 0.92, rot: ACC.calm ? 0 : (time * 6.5 * (b.vx < 0 ? -1 : 1)) % TAU, tint: b.foc ? '#ffb35a' : null, tintA: b.foc ? 0.25 : 0 });
    });
  }
}
// La filera de corbs que travessa el camp: volen baix, i la vora encesa diu que fan mal. Retorna true si era un d'aquests
export function vola(E, b) {
  if (b.k !== 'corb') return b.k === 'carbassa'; // la carbassa va a l'escena, amb els que caminen
  const { ctx } = E.v;
  const t = E.time * 11 + b.ph * 4;
  const y = b.y - 8 + (ACC.calm ? 0 : Math.sin(t * 0.5) * 1.6);
  const flip = b.vx < 0;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, b.x, y - 6, 13, ACC.warn.hot, 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  PZ.estela(ctx, b.x - (flip ? -6 : 6), y - 6, Math.atan2(b.vy, b.vx), 18, 3.4, '#4a4560', 0.5, b.ph, { tinta: 0.2, clar: '#6d6690', clarA: 0.4 });
  drawSprite(ctx, FOES.corb.ales[ACC.calm ? 0 : Math.floor(t) % 4], b.x, y, { res: E.res, scale: escala(FOES.corb) * 1.12, flip, outline: ACC.warn.hot });
  return true;
}

// ---------- Les llums ----------

// La claror al llac de fosca. L'Espantall amagat no en fa més que els altres: cada un la mateixa. Retorna true si ja s'ha posat la seva
export function llum(E, lamp) {
  const { s, time } = E;
  for (const b of s.bolts) if (b.k === 'carbassa' && !b.buit) lamp(b.x, b.y - 6, 24, '#ffb35a', 0.4);
  for (const m of s.marks) if (m.k === 'carbassa' && m.t > 0) lamp(m.x, m.y - 6, 34, '#ffb35a', 0.55);
  const B = cap(E);
  if (!B) return false;
  if (amagat(B)) {
    if (B.llocs) for (const l of B.llocs) lamp(l.x, l.y - 20, 74, '#ffe2bd', 0.6);
    return true;
  }
  if (B.two) lamp(B.x, B.y - 30, 92 + noise1(time * 7, 4) * 6, '#ff8a3a', 0.6);
  return false;
}
export function llums(E) {
  const { ctx } = E.v;
  const B = cap(E);
  if (!B) return;
  const m = escala(FOES.espantall);
  if (amagat(B)) return;
  if (B.two) {
    // Crema: la claror que li surt de la palla
    lluir(ctx, B.x, B.y - 30 * m, 40 + noise1(E.time * 9, 2) * 5, '#ff7a2a', B.daze > 0 ? 0.25 : 0.42);
  }
  if (B.st === 'forca' && B.wait <= ESPANTALL.forca.vol) PZ.estela(ctx, B.x, B.y - 16 * m, B.an, 52, 13, '#ffd9a0', 0.55, B.x0 * 0.1, { llum: true, tinta: 0 });
}

// ---------- El que queda enlaire ----------

const visible = (E, e, m = 40) => Math.abs(e.x - E.cam.x) < E.w + m && Math.abs(e.y - E.cam.y) < E.h + m;
export function avanca(E, dt) {
  const { fx, s } = E;
  if (s.nit !== 'vila' || fx.parts.length > 170) return;
  const B = cap(E);
  if (B) {
    const m = escala(FOES.espantall);
    if (B.two && !amagat(B) && Math.random() < dt * 22) FX.sparks(fx, B.x + (Math.random() - 0.5) * 26 * m, B.y - (14 + Math.random() * 26) * m, 1, '#ffb35a', 46, -Math.PI / 2, 0.9);
    else if (!amagat(B) && Math.random() < dt * 5) FX.chips(fx, B.x + (Math.random() - 0.5) * 18 * m, B.y - 26 * m, 1, PALLA, 24);
    if (amagat(B) && B.wait > ESPANTALL.amaga.T[B.two ? 1 : 0] && Math.random() < dt * 40) FX.chips(fx, B.x + (Math.random() - 0.5) * 20, B.y - 2, 1, PALLA, 80);
  }
  for (const b of s.bolts) if (b.k === 'carbassa' && !b.buit && visible(E, b) && Math.random() < dt * 9) FX.dust(fx, b.x, b.y, 1, TERRA, 16);
}
// Els que han sentit el xiscle: dues ratlletes de ràbia damunt del cap
export function rabia(E, dins) {
  const { ctx } = E.v;
  const { s, time } = E;
  ctx.beginPath();
  let n = 0;
  for (const e of s.foes) {
    if (e.dead || !(e.rabia > s.t) || !dins(e, 20)) continue;
    const d = FOES[e.type];
    const y = e.y - e.r * (d.scale || 1) * 3.6 - (d.fly ? 9 : 0) - (ACC.calm ? 0 : Math.abs(Math.sin(time * 9 + e.id)) * 1.6);
    for (const q of [-1, 1]) {
      ctx.moveTo(e.x + q * 1.6, y);
      ctx.lineTo(e.x + q * 3.6, y - 3.4);
    }
    n++;
  }
  if (!n) return;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(12,8,14,0.8)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = '#ff6a5a';
  ctx.lineWidth = 1.1;
  ctx.stroke();
}

// ---------- El que fan, en so i en efectes ----------

const SO_AVIS = { porquet: 'olla', titella: 'fils', cavaller: 'dong', troll: 'peatge' };
// Torna true si l'esdeveniment és de la Vila
export function senyal(E, ev, { anell, so, avisa }) {
  const { fx } = E;
  const ple = fx.parts.length > 190;
  switch (ev.t) {
    case 'avis':
      if (!SO_AVIS[ev.type]) return false;
      so(SO_AVIS[ev.type], 0.3);
      return true;
    case 'xiscle':
      anell(ev.x, ev.y - 6, 6, ev.r, '#ff8a9a', 0.34, 3, true);
      anell(ev.x, ev.y - 6, ev.r * 0.7, ev.lluny, '#c98aa8', 0.62, 1.6);
      FX.shake(fx, 1.2);
      so('crit', 0.15);
      return true;
    case 'compas':
      // La banda: quan sona van tots alhora; quan calla es queden clavats, i és quan se'ls pot fer mal
      if (ev.sona) {
        anell(ev.x, ev.y - 6, 20, E.w + 20, '#ffb48a', 0.34, 1.8);
        so(ev.n % 2 ? 'gralla' : 'tabal');
      } else so('clank', 0.2);
      return true;
    case 'penja':
      if (!ple) FX.dust(fx, ev.x, ev.y, 4, TERRA, 34);
      so('estrebada', 0.2);
      return true;
    case 'aixecagarrot':
      so('dash', 0.1);
      return true;
    case 'garrotada': {
      // La batuda del garrot: mig arc de pols i un cop d'aire
      E.batudes.push({ x: ev.x, y: ev.y, r: ev.r, a0: ev.a0, d: ev.sentit, life: 0, max: 0.26 });
      for (let i = 0; i < 6 && !ple; i++) {
        const a = ev.a0 + ((i + 0.5) / 6) * Math.PI;
        FX.dust(fx, ev.x + Math.cos(a) * ev.r * 0.8, ev.y + Math.sin(a) * ev.r * 0.8, 2, TERRA, 50);
      }
      FX.shake(fx, 1.8);
      so('slam', 0.1);
      return true;
    }
    case 'capfa':
      if (ev.type !== 'espantall') return false;
      so({ forca: 'desenfunda', corbs: 'corbs', carbasses: 'carbassa', amaga: 'fils' }[ev.what], 0.2);
      return true;
    case 'forca':
      FX.dust(fx, ev.x, ev.y, 7, TERRA, 70);
      FX.chips(fx, ev.x, ev.y - 6, 6, PALLA, 90);
      FX.shake(fx, 2);
      so('forca', 0.1);
      return true;
    case 'clavada':
      anell(ev.x, ev.y, 6, 46, '#ffe0a8', 0.4, 2.8, true);
      FX.chips(fx, ev.x, ev.y - 10, 12, PALLA, 120);
      FX.num(fx, ev.x, ev.y - 66, T('Encallat'), PAL.gold, 10);
      FX.shake(fx, 2.6);
      so('clavat');
      return true;
    case 'filera':
      so('aleteig', 0.3);
      return true;
    case 'carbasses':
      FX.dust(fx, ev.x, ev.y, 6, TERRA, 50);
      so('lob', 0.2);
      return true;
    case 'amaga':
      FX.chips(fx, ev.x, ev.y - 6, 14, PALLA, 110);
      FX.dust(fx, ev.x, ev.y, 10, TERRA, 60);
      return true;
    case 'plantats':
      for (const l of (E.s.boss && E.s.boss.llocs) || []) {
        FX.dust(fx, l.x, l.y, 5, TERRA, 46);
        FX.chips(fx, l.x, l.y - 4, 4, PALLA, 80);
      }
      so('spawn');
      return true;
    case 'enxampat':
      if (ev.type) return false; // la Mirallera: vegeu eixam-geoda-dibuix.js
      E.gel = ACC.calm ? 0 : 0.1;
      anell(ev.x, ev.y - 18, 10, 84, '#ffd98a', 0.5, 3.2, true);
      FX.chips(fx, ev.x, ev.y - 22, 18, PALLA, 150);
      FX.sparks(fx, ev.x, ev.y - 26, 12, '#ffd98a', 140);
      FX.num(fx, ev.x, ev.y - 70, T('Enxampat!'), PAL.gold, 13);
      FX.shake(fx, 3.4);
      so('crit');
      so('smash');
      return true;
    case 'fals':
      FX.num(fx, ev.x, ev.y - 66, T('No era aquest'), '#ff9a8a', 10);
      so('corbs', 0.2);
      return true;
    case 'fase2':
      if (ev.type !== 'espantall') return false;
      avisa({ text: 'L’Espantall s’encén', dur: 1.6, color: '#ffb48a' });
      E.gel = 0.12;
      anell(ev.x, ev.y - 20, 10, 140, '#ff9a4a', 0.8, 3.4, true);
      FX.sparks(fx, ev.x, ev.y - 30, 20, '#ffb35a', 160);
      FX.shake(fx, 4);
      so('flama');
      return true;
    case 'cau':
      if (ev.k === 'carbassa' || ev.k === 'palla') {
        const foc = ev.k === 'carbassa';
        anell(ev.x, ev.y - 3, ev.r * 0.35, ev.r * 1.2, foc ? '#ffa24a' : '#e6c98a', 0.36, 2.6, true);
        FX.chips(fx, ev.x, ev.y - 5, 9, foc ? '#d9822e' : PALLA, 130);
        if (foc) FX.splat(fx, ev.x, ev.y - 3, 5, 70, null, undefined, '#c9762a');
        FX.dust(fx, ev.x, ev.y, 5, TERRA, ev.r * 2.2);
        FX.shake(fx, 1.6);
        so(foc ? 'carbassa' : 'burst', 0.12);
        return true;
      }
      if (ev.k === 'forca') {
        if (!ple) FX.dust(fx, ev.x, ev.y, 2, TERRA, 30), FX.chips(fx, ev.x, ev.y, 1, '#4a4350', 60);
        return true;
      }
      if (ev.k === 'titella') {
        anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.15, '#e6d2b0', 0.28, 2, false);
        if (!ple) FX.dust(fx, ev.x, ev.y, 5, TERRA, 44);
        so('ferralla', 0.12);
        return true;
      }
      if (ev.k === 'maca' || ev.k === 'garrot') {
        const gros = ev.k === 'garrot';
        anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.3, '#ffd9a0', 0.36, gros ? 3.2 : 2.6, true);
        FX.dust(fx, ev.x, ev.y, gros ? 12 : 7, TERRA, ev.r * 2.4);
        FX.chips(fx, ev.x, ev.y, gros ? 8 : 5, '#545862', 110);
        FX.shake(fx, gros ? 3 : 1.8);
        so(gros ? 'slam' : 'dong', 0.1);
        return true;
      }
      return false;
    default:
      return false;
  }
}
// Les batudes de garrot, per sobre dels que han enviat a volar
export function sobre(E) {
  const { ctx } = E.v;
  for (const b of E.batudes) {
    const k = b.life / b.max;
    const a = b.d > 0 ? b.a0 : b.a0 + Math.PI;
    const an = a + b.d * Math.PI * Math.min(1, k * 1.5);
    PZ.arc(ctx, b.x, b.y - 8, b.r * 0.84, b.r * 0.84, an, an - b.d * 1.9, 9 * (1 - 0.5 * k), PZ.COP, '#e8d6b4', 0.85 * (1 - k), b.x, { tinta: 0.5, clar: '#fffaf0', vora: 1.2 });
  }
}
export function envelleix(E, dt) {
  for (const b of E.batudes) b.life += dt;
  E.batudes = E.batudes.filter((b) => b.life < b.max);
}
