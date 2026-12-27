// eixam-geoda-dibuix.js — L'Eixam: com es veu tot el de la Geoda (les regles són a eixam-geoda.js i, les del Talp, a eixam-minicaps.js).
//
// Els cristalls, que són de l'heroi: lila i quiets quan es poden trencar, rosa i tremolosos quan un Diapasó els fa cantar. Les punxes i els bocins de vidre, el cant
// de la Goja, el solc del Talp i la Mirallera, amb els seus miralls i els reflexos de l'heroi. El que és perillós va en vermell, com a tot arreu.
import { FOES, MIRALLERA } from './eixam-dades.js';
import { copies, crescut } from './eixam-geoda.js';
import { drawSprite, PAL, postura } from './art.js';
import { lluir, HEROI } from './eixam-dibuix.js';
import { withAlpha, noise1 } from './ink.js';
import { HEROES } from './data.js';
import { ACC } from './acces.js';
import { T } from './i18n.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suau = (k) => k * k * (3 - 2 * k);
const surt = (k) => (k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2); // puja, es passa una mica i s'asseu
const TERRA = '#5a4e74'; // la pols de la roca
const VIDRE = '#c9a6ff';
const ROSA = '#ff7ac8';
const OR = '#ffd56a';
const AIGUA = '#7fe8e0';
const MIDA = 0.92; // com les altres coses del camp

const cap = (E) => (E.s.boss && E.s.boss.type === 'mirallera' && !E.s.boss.dead ? E.s.boss : null);
const visible = (E, o, m = 30) => Math.abs(o.x - E.cam.x) < E.w + m && Math.abs(o.y - E.cam.y) < E.h + m;

// pics: les punxes que acaben de sortir de terra i els trossos que es desfan. trencats: quants cristalls s'han trencat seguits (cada un sona més agut); primers: i en total
export const nou = () => ({ pics: [], trencats: 0, trencatT: 0, primers: 0 });

// Encara no es veu: la Mirallera, mentre el mirall per on entra s'està alçant
export const amagat = (e) => e.type === 'mirallera' && e.st === 'entra' && e.wait > 0.72;
// Quin dibuix li toca, si no és el de sempre. base, com a eixam-dibuix.js
export function nomDe(E, e, d, base) {
  if (d.clavat && e.daze > 0) return postura(base, '_clavat');
  if (d.baix && e.daze > 0) return base === d.sprite ? d.baix : base; // ferit ja no té perruca per empolvar-se
  if (e.st === 'canta' || e.st === 'ventall') return postura(base, '_a');
  if (e.type === 'mirallera') {
    if (e.daze > 0) return e.two ? 'mirallera2_esquerdada' : 'mirallera_baixa';
    if (e.st === 'passa') return e.pas === 2 ? postura(base, '_a') : base;
  }
  return null;
}
// Com es mou el cos: [amplada, alçada, inclinació]
export function cos(E, e, d) {
  const t = E.time;
  if (e.st === 'canta') return ACC.calm ? null : [1 + 0.02 * Math.sin(t * 9), 1 - 0.02 * Math.sin(t * 9), Math.sin(t * 3.2) * 0.07];
  if (e.st === 'ventall') return [1, 1, e.face * 0.08];
  if (d.ai === 'excava') {
    const q = d.excava;
    if (e.st === 'excava' && e.pas === 0) return [1.04, Math.max(0.04, clamp(e.wait / q.baixa, 0, 1)), ACC.calm ? 0 : Math.sin(t * 46) * 0.05];
    if (e.st === 'excava' && e.pas === 3) return [1, clamp(0.4 + (q.fora - e.wait) / 0.14, 0, 1.08), 0];
  } else if (e.type === 'mirallera') {
    if (e.st === 'entra') return [clamp((0.75 - e.wait) / 0.3, 0.02, 1), 1, 0];
    if (e.st === 'passa') return [e.pas === 0 ? clamp(e.wait / 0.25, 0.04, 1) : clamp((MIRALLERA.passa.fora[e.two ? 1 : 0] - e.wait) / 0.14, 0.05, 1), 1, 0];
  }
  return null;
}

// ---------- A terra ----------

// Cap on llançarà el ventall de bocins: una punxa curta per a cada un
function vano(ctx, x, y, an, n, obert, k) {
  for (let i = 0; i < n; i++) {
    const a = an + (i - (n - 1) / 2) * obert;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const l = 14 + 16 * k;
    ctx.beginPath();
    ctx.moveTo(x + c * (13 + l), y + s * (13 + l));
    ctx.lineTo(x + c * 13 - s * 3, y + s * 13 + c * 3);
    ctx.lineTo(x + c * 13 + s * 3, y + s * 13 - c * 3);
    ctx.closePath();
    ctx.fillStyle = withAlpha(ACC.warn.base, 0.2 + 0.4 * k);
    ctx.fill();
    ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.5 + 0.5 * k);
    ctx.lineWidth = 0.8 * ACC.warn.edge;
    ctx.stroke();
  }
}
// El cant: onades que es tanquen cap a ella, que és cap on arrosseguen
function cant(E, e, d) {
  const { ctx } = E.v;
  const canta = e.st === 'canta';
  const k = canta ? Math.min(1, (d.cant.T - e.wait) * 4, e.wait * 4) : 1 - e.wait / d.avis;
  const r = d.cant.r;
  ctx.setLineDash([4, 3.4]);
  ctx.lineDashOffset = E.time * 5;
  ctx.strokeStyle = withAlpha(AIGUA, 0.75 * k);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(e.x, e.y, r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  if (!canta) return;
  for (let i = 0; i < 4; i++) {
    const q = ACC.calm ? (i + 0.5) / 4 : (E.time * 0.55 + i / 4) % 1;
    PZ.anell(ctx, e.x, e.y, r * (1 - q * 0.86), 0.05, AIGUA, 1.4, i * 2.1 + E.time * 0.4, false, 0.55 * k * Math.sin(q * Math.PI));
  }
}
export function terra(E, e, d) {
  const { ctx } = E.v;
  if (d.ai === 'canta') {
    if (e.st === 'avis' || e.st === 'canta') cant(E, e, d);
  } else if (d.ai === 'ventall') {
    const h = E.s.hero;
    const an = Math.atan2(h.y - e.y, h.x - e.x);
    if (e.st === 'avis') vano(ctx, e.x, e.y - 4, an, d.ventall.n, d.ventall.obert, 1 - e.wait / d.avis);
    else if (e.st === 'ventall' && e.n > 0) vano(ctx, e.x, e.y - 4, an, d.ventall.n - (e.n === 1 ? 1 : 0), d.ventall.obert, clamp(1 - e.wait / d.ventall.cada, 0, 1));
  }
}

// ---------- A l'escena ----------

// Quin dels tres dibuixos: sempre el mateix per a cada cristall
const lletra = (v) => 'abc'[v.id % 3];
function cristall(E, v) {
  const { ctx } = E.v;
  const { time } = E;
  const calma = ACC.calm;
  const k = surt(clamp(v.t / v.T, 0, 1));
  const cau = v.or || v.rosa ? 1 : clamp(v.life / 1.4, 0, 1); // els que ja s'enfonsen
  let lean = 0;
  if (!calma) lean = v.rosa ? Math.sin(time * 58 + v.id) * 0.075 : v.esb ? Math.sin(time * 70) * 0.1 : 0;
  const nom = v.or === 2 ? 'vidre_gran' : v.or ? `vidre_or_${'ab'[v.id % 2]}` : v.rosa ? `vidre_rosa_${lletra(v)}` : `vidre_${lletra(v)}`;
  const gran = MIDA * (v.or === 2 ? 1 : v.or ? 0.96 : 0.9 + 0.05 * (v.id % 3));
  drawSprite(ctx, nom, v.x, v.y + 2, { res: E.res, scale: gran, flip: v.id % 2 === 1, sx: 0.6 + 0.4 * k, sy: Math.max(0.03, k * cau), lean });
}
// Un reflex de l'heroi: el seu dibuix, del revés i del color del mirall
function reflex(E, x, y, k, i) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const mou = ACC.calm ? 0 : Math.sin(E.time * 11 + i * 2);
  drawSprite(ctx, HEROES[h.type].sprite, x, y - Math.abs(mou) * 1.8, { res: E.res, scale: HEROI, flip: h.face > 0, lean: mou * 0.04, alpha: 0.35 + 0.55 * k, tint: '#a86bff', tintA: 0.62, outline: k >= 1 ? ACC.warn.hot : null });
}
// Els miralls de la Mirallera
function mirall(E, B, l, i) {
  const { ctx } = E.v;
  const q = MIRALLERA.passa;
  const k = B.pas === 0 && B.left === q.surt[B.two ? 1 : 0] ? surt(clamp((q.alca - B.wait) / 0.4, 0, 1)) : 1;
  const ences = B.sota && B.qui === i;
  drawSprite(ctx, ences ? 'mirall_dret_ences' : 'mirall_dret', l.x, l.y, { res: E.res, scale: MIDA, flip: l.face < 0, sy: Math.max(0.03, k), lean: ences && !ACC.calm ? Math.sin(E.time * 40) * 0.02 : 0, outline: ences ? '#fff0ff' : null });
}

export function ombres(E, dins, f) {
  const { s } = E;
  for (const v of s.vidres) if (dins(v)) f(v.x, v.y + 1, (v.or === 2 ? 12 : 7) * clamp(v.t / v.T, 0, 1));
  for (const b of s.bolts) if (b.k === 'bocí' && !b.buit && dins(b, 20)) f(b.x, b.y + 6, 3);
  const B = cap(E);
  if (!B) return;
  if (B.llocs) for (const l of B.llocs) if (!l.fora) f(l.x, l.y, 11);
  for (const [x, y, k] of copies(B)) f(x, y, 7 * k);
}
export function ordena(E, L, dins) {
  const { ctx } = E.v;
  const { s, time } = E;
  const posa = (y, f) => L.push([y, 20, f]);
  for (const v of s.vidres) if (dins(v, 40)) posa(v.y, () => cristall(E, v));
  for (const p of E.pics) {
    if (!dins(p, 40)) continue;
    posa(p.y, () => {
      const k = p.life / p.max;
      drawSprite(ctx, p.nom, p.x, p.y + 2, { res: E.res, scale: MIDA * p.m, flip: p.flip, sy: Math.max(0.03, surt(clamp(p.life / 0.12, 0, 1)) * (1 - suau(clamp((k - 0.7) / 0.3, 0, 1)))), alpha: 1 - 0.7 * clamp((k - 0.75) / 0.25, 0, 1) });
    });
  }
  for (const m of s.marks) {
    if (!(m.t > 0) || m.buit || !dins(m, 130)) continue;
    const k = clamp(m.t / m.T, 0, 1);
    if (m.k === 'punxa' && m.x0 != null) {
      // La llavor del Sembrador, de camí cap on brotarà
      const q = clamp(k / 0.55, 0, 1);
      if (q < 1) posa(m.y0 + (m.y - m.y0) * q + 20, () => PZ.punxa(ctx, m.x0 + (m.x - m.x0) * q, m.y0 + (m.y - m.y0) * q - Math.sin(q * Math.PI) * 34, time * 14 + m.x, 6, 2.4, VIDRE, 1, m.x));
      else posa(m.y, () => drawSprite(ctx, `vidre_${'abc'[Math.abs(Math.round(m.x)) % 3]}`, m.x, m.y + 2, { res: E.res, scale: MIDA * 0.6, sy: 0.1 + 0.3 * k, lean: ACC.calm ? 0 : Math.sin(time * 50 + m.x) * 0.08 }));
    } else if (m.k === 'vidre_cau') {
      const q = clamp((m.T - m.t) / 0.42, 0, 1);
      if (q < 1) posa(m.y + 0.5, () => {
        const y = m.y - 4 - 150 * q;
        PZ.estela(ctx, m.x, y - 13, Math.PI / 2, 12 * q + 4, 2.2, VIDRE, 0.35, m.x, { tinta: 0, clar: '#ffffff' });
        PZ.punxa(ctx, m.x, y - 15, Math.PI / 2, 17, 4.2, '#dccbff', 1, m.x);
      });
    }
  }
  for (const e of s.foes) {
    if (e.dead || !e.sota || FOES[e.type].ai !== 'excava' || !dins(e, 50)) continue;
    // El Talp, per sota: la terra que s'aixeca, amb els cristalls de l'esquena
    const tremola = ACC.calm ? 0 : Math.sin(time * 34);
    posa(e.y, () => drawSprite(ctx, 'talp_solc', e.x, e.y + 3 + tremola * 0.5, { res: E.res, scale: MIDA * 1.05, flip: e.face < 0, sy: 0.92 + 0.08 * tremola, lean: tremola * 0.03, outline: PAL.gold }));
  }
  const B = cap(E);
  if (!B) return;
  if (B.st === 'entra') {
    // Entra per on li és més natural: surt d'un mirall que s'ha alçat de terra
    const k = surt(clamp((1.6 - B.wait) / 0.5, 0, 1));
    posa(B.y - 1, () => drawSprite(ctx, B.wait < 1 ? 'mirall_dret_ences' : 'mirall_dret', B.x, B.y - 1, { res: E.res, scale: MIDA * 1.5, sy: Math.max(0.03, k), outline: B.wait < 1 ? '#fff0ff' : null }));
  }
  if (B.llocs) B.llocs.forEach((l, i) => !l.fora && posa(l.y - (B.pas === 2 && i === B.qui ? 5 : 0), () => mirall(E, B, l, i)));
  copies(B).forEach(([x, y, k], i) => posa(y, () => reflex(E, x, y, k, i)));
}
// Un bocí de mirall que vola girant: clar, i amb la vora encesa, que fa mal. Retorna true si era d'aquests
export function vola(E, b) {
  if (b.k !== 'bocí') return false;
  const { ctx } = E.v;
  const an = ACC.calm ? Math.atan2(b.vy, b.vx) : E.time * 7 + b.ph * 3;
  const a = Math.min(1, b.life * 4);
  const y = b.y - 4;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, b.x, y, 10, ACC.warn.hot, 0.6 * a);
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'source-over';
  PZ.estela(ctx, b.x, y, Math.atan2(b.vy, b.vx), 13, 2.4, '#8f7fd0', 0.45 * a, b.ph, { tinta: 0, clar: '#e9e2ff' });
  const P = [[6.4, 0], [-2.6, 3.7], [-4.6, -0.6], [-1.6, -3.4]];
  const [c, s] = [Math.cos(an), Math.sin(an)];
  ctx.beginPath();
  P.forEach(([u, v], i) => ctx[i ? 'lineTo' : 'moveTo'](b.x + u * c - v * s, y + u * s + v * c));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ACC.warn.hot;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#120c1a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#cfd6ff';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(b.x + 6.4 * c, y + 6.4 * s);
  ctx.lineTo(b.x - 2.6 * c - 3.7 * s, y - 2.6 * s + 3.7 * c);
  ctx.lineTo(b.x - 1 * c, y - 1 * s);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.globalAlpha = 1;
  return true;
}

// ---------- Les llums ----------

const llumV = (v) => (v.or ? OR : v.rosa ? ROSA : '#b48cff');
export function llum(E, lamp) {
  const { s, time } = E;
  for (const v of s.vidres) {
    const k = clamp(v.t / v.T, 0, 1);
    if (v.or === 2) lamp(v.x, v.y - 10, 62 + noise1(time * 3, v.id) * 4, OR, 0.75 * k);
    else lamp(v.x, v.y - 7, v.rosa ? 34 : v.or ? 34 : 25, llumV(v), (v.rosa ? 0.65 : v.or ? 0.6 : 0.42) * k);
  }
  for (const e of s.foes) {
    if (e.dead) continue;
    if (e.st === 'canta') lamp(e.x, e.y - 12, 58, AIGUA, 0.55);
    else if (e.sota && FOES[e.type].ai === 'excava') lamp(e.x, e.y - 8, 44, '#b48cff', 0.5);
  }
  const B = cap(E);
  if (!B) return;
  if (B.llocs) B.llocs.forEach((l, i) => !l.fora && lamp(l.x, l.y - 22, B.sota && i === B.qui ? 84 : 46, B.sota && i === B.qui ? '#e6c0ff' : '#a9b4ff', B.sota && i === B.qui ? 0.85 : 0.45));
  for (const [x, y, k] of copies(B)) lamp(x, y - 8, 40, '#b07aff', 0.5 * k);
}
export function llums(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  const p = ACC.calm ? 0.6 : 0.5 + 0.5 * Math.sin(time * 5);
  for (const v of s.vidres) {
    if (!crescut(v) || !visible(E, v)) continue;
    if (v.or === 2) lluir(ctx, v.x, v.y - 12, 30 + 3 * p, OR, 0.5);
    else if (v.rosa) lluir(ctx, v.x, v.y - 8, 17 + 4 * p, ROSA, 0.7);
    else lluir(ctx, v.x, v.y - 8, v.or ? 16 : 12, llumV(v), v.or ? 0.5 + 0.2 * p : 0.3);
  }
  const B = cap(E);
  if (B && B.llocs && B.sota && B.llocs[B.qui]) lluir(ctx, B.llocs[B.qui].x, B.llocs[B.qui].y - 24, 40 + 6 * p, '#e6c0ff', 0.75);
}

// ---------- El que queda enlaire i el que s'acaba ----------

export function avanca(E, dt) {
  const { fx, s } = E;
  if ((E.trencatT -= dt) <= 0) E.trencats = 0;
  if (!s.vidres.length && s.nit !== 'geoda') return;
  if (fx.parts.length > 170) return;
  for (const e of s.foes) {
    if (e.dead || !visible(E, e)) continue;
    if (e.sota && FOES[e.type].ai === 'excava' && Math.random() < dt * 30) FX.dust(fx, e.x + (Math.random() - 0.5) * 18, e.y + 2, 1, TERRA, 30), Math.random() < 0.4 && FX.chips(fx, e.x, e.y - 3, 1, '#4b4163', 70);
    else if (e.st === 'canta' && Math.random() < dt * 5) FX.sparks(fx, e.x + (Math.random() - 0.5) * 16, e.y - 22, 1, AIGUA, 26, -Math.PI / 2, 1.2);
    else if (FOES[e.type].empolva && e.daze > 0 && Math.random() < dt * 16) FX.dust(fx, e.x + (Math.random() - 0.5) * 12, e.y - 34, 1, '#e9e4ee', 16);
  }
  for (const v of s.vidres) if (v.or && crescut(v) && visible(E, v) && Math.random() < dt * (v.or === 2 ? 5 : 1.4)) FX.sparks(fx, v.x + (Math.random() - 0.5) * 12, v.y - 8 - Math.random() * 8, 1, OR, 24, -Math.PI / 2, 0.7);
}
export function envelleix(E, dt) {
  for (const p of E.pics) p.life += dt;
  if (E.pics.length) E.pics = E.pics.filter((p) => p.life < p.max);
}

// ---------- El que fan, en so i en efectes ----------

const SO_AVIS = { goja: 'xiu', diapaso: 'forqueta', marques: 'vestir', sembrador: 'xucla' };
const pic = (E, x, y, m = 0.9, max = 0.6, nom = null) => {
  if (E.pics.length < 70) E.pics.push({ nom: nom || `vidre_${'abc'[Math.abs(Math.round(x * 3 + y)) % 3]}`, x, y, m, life: 0, max, flip: Math.round(x) % 2 === 0 });
};
// Torna true si l'esdeveniment és de la Geoda
export function senyal(E, ev, { anell, so, avisa }) {
  const { fx } = E;
  const ple = fx.parts.length > 190;
  switch (ev.t) {
    case 'avis':
      if (!SO_AVIS[ev.type]) return false;
      so(SO_AVIS[ev.type], 0.3);
      return true;
    case 'vidre': {
      // Se'n trenca un: cada un de seguit sona una mica més agut
      const c = ev.or ? OR : ev.rosa ? ROSA : VIDRE;
      anell(ev.x, ev.y - 5, 5, ev.r, c, ev.or === 2 ? 0.6 : 0.3, ev.or === 2 ? 3.6 : 2.4, true);
      if (!ple) {
        FX.chips(fx, ev.x, ev.y - 7, ev.or === 2 ? 22 : 8, c, ev.or === 2 ? 170 : 125);
        FX.sparks(fx, ev.x, ev.y - 8, ev.or ? 8 : 4, '#ffffff', 120);
      }
      E.trencats = Math.min(14, E.trencats + 1);
      E.primers++;
      E.trencatT = 0.9;
      so('vidre', 0.035, { n: E.trencats, or: !!ev.or });
      if (ev.or === 2) {
        pic(E, ev.x, ev.y, 1, 2.6, 'vidre_gran_obert');
        FX.shake(fx, 3);
        so('spark');
      } else if (visible(E, ev)) FX.shake(fx, 0.5);
      return true;
    }
    case 'vidre_fon':
      if (!ple) FX.dust(fx, ev.x, ev.y, 2, TERRA, 16);
      return true;
    case 'brot':
      if (visible(E, ev)) {
        FX.chips(fx, ev.x, ev.y - 2, 3, '#4b4163', 50);
        so('brotvidre', 0.4);
      }
      return true;
    case 'veta':
      if (visible(E, ev, 10)) {
        FX.chips(fx, ev.x, ev.y - 2, ev.gran ? 12 : 4, '#6a5a3c', ev.gran ? 110 : 70);
        so(ev.gran ? 'spark' : 'brotvidre', 0.1);
      }
      return true;
    case 'reflex':
      // El vidre es queda enrere, a miques, i ell surt per l'altra banda
      if (!ple) FX.chips(fx, ev.x0, ev.y0 - 14, 10, ROSA, 120);
      anell(ev.x0, ev.y0 - 14, 4, 22, ROSA, 0.26, 2);
      anell(ev.x, ev.y - 12, 20, 5, '#ffd6f5', 0.3, 2.4, true);
      so('vidre', 0.06, { n: 2 });
      return true;
    case 'sembra':
      so('lob', 0.15);
      return true;
    case 'vibra':
      anell(ev.x, ev.y - 16, 8, ev.lluny, ROSA, 0.55, 2.4, true);
      anell(ev.x, ev.y - 16, 8, ev.lluny * 0.6, '#ffd0ec', 0.5, 1.6);
      so('forqueta', 0.2, { fort: true });
      return true;
    case 'canta':
      so('cant', 0.4);
      return true;
    case 'calla':
      return true;
    case 'ventall':
      so('vidre', 0.05, { n: 0 });
      so('dash', 0.1);
      return true;
    case 'empolva':
      FX.dust(fx, ev.x, ev.y - 34, 8, '#e9e4ee', 34);
      so('esbufec', 0.3);
      return true;
    case 'enfonsa_talp':
      FX.dust(fx, ev.x, ev.y, 10, TERRA, 60);
      FX.chips(fx, ev.x, ev.y - 3, 7, '#4b4163', 100);
      so('roots', 0.2);
      return true;
    case 'talp_ve':
      so('quake', 0.2);
      return true;
    case 'talp_surt':
      anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.3, VIDRE, 0.38, 3.2, true);
      FX.dust(fx, ev.x, ev.y, 14, TERRA, ev.r * 2.6);
      FX.chips(fx, ev.x, ev.y - 6, 14, '#6a5f86', 150);
      FX.shake(fx, 3.2);
      so('slam', 0.1);
      return true;
    case 'capfa':
      if (ev.type !== 'mirallera') return false;
      so({ corona: 'forqueta', pluja: 'brotvidre', passa: 'summon', reflexos: 'cant' }[ev.what], 0.2);
      return true;
    case 'corona':
      anell(ev.x, ev.y, 8, 60, VIDRE, 0.4, 2.6, true);
      FX.shake(fx, 1.6);
      so('quake', 0.2);
      return true;
    case 'pluja':
      so('brotvidre', 0.1);
      return true;
    case 'copies':
      anell(ev.x, ev.y - 10, 40, 8, '#b07aff', 0.5, 2.6, true);
      so('spawn', 0.2);
      return true;
    case 'copia_fon':
      FX.chips(fx, ev.x, ev.y - 14, 9, '#a86bff', 110);
      so('vidre', 0.05, { n: 1 });
      return true;
    case 'miralls':
      for (const [x, y] of ev.llocs) FX.dust(fx, x, y, 6, TERRA, 44), FX.chips(fx, x, y - 3, 4, '#c99a48', 80);
      so('roots', 0.2);
      return true;
    case 'mirall_entra':
      anell(ev.x, ev.y - 24, 34, 4, '#e6c0ff', 0.3, 2.6, true);
      so('dash');
      return true;
    case 'mirall_encen':
      anell(ev.x, ev.y - 24, 6, 34, '#fff0ff', 0.4, 2.4, true);
      so('cant', 0.2, { curt: true });
      return true;
    case 'mirall_surt':
      anell(ev.x, ev.y, 10, 52, '#e6c0ff', 0.4, 3.2, true);
      FX.chips(fx, ev.x, ev.y - 20, 12, '#cfd6ff', 150);
      FX.shake(fx, 2.4);
      so('smash');
      return true;
    case 'mirall_trenca':
      pic(E, ev.x, ev.y, 1, 0.7, 'mirall_dret_trencat');
      FX.chips(fx, ev.x, ev.y - 22, 12, '#cfd6ff', 130);
      so('smash', 0.08);
      return true;
    case 'enxampat':
      if (ev.type !== 'mirallera') return false;
      E.gel = ACC.calm ? 0 : 0.1;
      anell(ev.x, ev.y - 18, 10, 84, '#ffe2ff', 0.5, 3.2, true);
      FX.chips(fx, ev.x, ev.y - 24, 20, '#cfd6ff', 170);
      FX.num(fx, ev.x, ev.y - 70, T('Enxampada!'), PAL.gold, 13);
      FX.shake(fx, 3.4);
      so('crit');
      return true;
    case 'fase2':
      if (ev.type !== 'mirallera') return false;
      avisa({ text: 'La Mirallera s’esquerda', dur: 1.6, color: '#ffc0ee' });
      E.gel = 0.12;
      anell(ev.x, ev.y - 20, 10, 140, ROSA, 0.8, 3.4, true);
      FX.chips(fx, ev.x, ev.y - 30, 24, '#ffb8ec', 170);
      FX.shake(fx, 4);
      so('smash');
      so('cant');
      return true;
    case 'cau':
      if (ev.k === 'punxa' || ev.k === 'vidre_cau') {
        // Tot de cristalls que surten de terra, o vidre que cau del sostre
        const cau = ev.k === 'vidre_cau';
        if (visible(E, ev)) {
          if (!cau) pic(E, ev.x, ev.y, 0.95);
          if (!ple) FX.chips(fx, ev.x, ev.y - 5, cau ? 5 : 3, cau ? '#dccbff' : VIDRE, 90), FX.dust(fx, ev.x, ev.y, 2, TERRA, 30);
          FX.shake(fx, 0.8);
          so('vidre', 0.07, { n: Math.floor(Math.random() * 5) });
        }
        return true;
      }
      if (ev.k === 'rosa' || ev.k === 'talp') return true; // ja ho diuen el vidre i el Talp
      if (ev.k === 'mirall') return true;
      return false;
    default:
      return false;
  }
}
