// eixam-trets-dibuix.js — L'Eixam: com es veu i com sona el tret dels herois d'eixam-trets.js. Rep l'estat (E) i el pinta; no en canvia res.
import { SPRITES, drawSprite, withAlpha } from './art.js';
import { TRETS, MENES, FOES } from './eixam-dades.js';
import { ELEMENTS, orbita, planeta, flamarada, esGripau, estocada } from './eixam-trets.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import * as ATC from './atacs.js';
import * as PZ from './pinzell.js';
import { cosa, escala, flama, lluir, HEROI } from './eixam-dibuix.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // surt de pressa, es passa una mica i torna
const alt = (e) => -SPRITES[FOES[e.type].sprite].box[1] * escala(FOES[e.type]); // del peu al cap
const es = (s, id) => (id ? s.foes.find((e) => e.id === id && !e.dead) : null);
// Un dibuix agafat pel mig: per fer-lo girar o créixer sense que es mogui de lloc
function centrat(E, nom, x, y, o) {
  const [, dalt, , llarg] = SPRITES[nom].box;
  const c = dalt + llarg / 2;
  drawSprite(E.v.ctx, nom, x, y - c, { res: E.res, pivotY: c, ...o });
}
function ombra(ctx, x, y, r, a = 0.42) {
  ctx.fillStyle = `rgba(6,5,10,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.4, 0, 0, TAU);
  ctx.fill();
}

// ----- A terra -----

// Les brases que deixen el cavall de foc de l'Arnau i el foc de la Víbria. Torna si l'ha pintat
export function bassal(E, p) {
  if (p.k !== 'brases') return false;
  const { ctx } = E.v;
  const v = p.max - p.life;
  const sd = Math.floor(Math.abs(p.x * 5 + p.y * 3));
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

// ----- Drets al camp, amb els altres -----

const TERRA = -1e9; // el que va a terra, a sota de tothom

export function ordena(E, L) {
  const { s } = E;
  const T = s.tret;
  if (s.hero.type === 'lladre') for (const m of T.L) L.push([m.y, 20, () => sac(E, m)]);
  else if (s.hero.type === 'errant') for (const l of T.L) L.push([s.hero.y + (Math.sin(l.a) > -0.2 ? 1 : -1), 20, () => llanca(E, l)]);
  else if (s.hero.type === 'llop') {
    if (T.t > 0) L.push([TERRA, 20, () => clar(E)], [s.hero.y - 0.5, 20, () => llunaPlena(E)]);
    for (const u of T.L) L.push([s.hero.y + 1, 20, () => urpada(E, u)]);
  } else if (s.hero.type === 'arnau') for (const c of T.L) L.push([c.y, 20, () => cavall(E, c)]);
  else if (s.hero.type === 'frare' && T.n > 0.02 && T.L[0]) cercle(E, T.L[0].r, T.n, L);
  else if (s.hero.type === 'ocellaire' && T.L[0] && T.L[0].posat) {
    const e = es(s, T.L[0].to);
    if (e) L.push([TERRA, 20, () => marcat(E, e)]);
  } else if (s.hero.type === 'rei') for (const o of T.L) pues(E, o, L);
  else if (s.hero.type === 'gargola') for (const o of T.L) raig(E, o, L);
  else if (s.hero.type === 'astrologa') {
    L.push([TERRA, 20, () => orbites(E)]);
    T.L.forEach((p, i) => p.x === undefined || L.push([p.y, 20, () => astre(E, p, i)]));
  } else if (s.hero.type === 'nigromant') for (const f of T.L) fossa(E, f, L);
  else if (s.hero.type === 'botxi') for (const o of T.L) L.push([TERRA, 20, () => condemna(E, o)], [o.fet ? o.y + 1 : 1e6, 20, () => destral(E, o)]);
  else if (s.hero.type === 'bruixa') for (const a of T.L) L.push([1e6, 20, () => ampolla(E, a)]);
  else if (s.hero.type === 'titellaire') for (const p of T.L) L.push([p.y, 20, () => titella(E, p)]);
  else if (s.hero.type === 'hivernera') {
    L.push([TERRA, 20, () => gebrada(E)]);
    for (const e of s.foes) if (e.gebre && !e.dead) L.push([e.y + 0.5, 20, () => glacada(E, e)]);
  } else if (s.hero.type === 'dalla' && T.volta) L.push([TERRA, 20, () => solc(E, T.volta)], [s.hero.y - 0.5, 20, () => segada(E, T.volta)]);
  else if (s.hero.type === 'ofegat') for (const c of T.L) aigua(E, c, L);
  else if (s.hero.type === 'filadora') for (const w of T.L) tela(E, w, L);
  else if (s.hero.type === 'vibria' && T.ale) L.push([TERRA, 20, () => socarrat(E, T.ale)], [s.hero.y + (Math.sin(T.ale.a) < -0.2 ? -0.5 : 60), 20, () => foc(E, T.ale)]);
}

// El foc de la Víbria: li surt de la gola i s'obre cap on mira. A terra, la claror i el socarrat, fins on arriba
const llargada = (E, f) => TRETS.vibria.q.r * E.s.st.area * flamarada(f, TRETS.vibria.q.dura);
function socarrat(E, f) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const r = llargada(E, f);
  const o = TRETS.vibria.q.obre;
  ctx.save();
  ctx.translate(h.x, h.y - 3);
  ctx.rotate(f.a);
  const g = ctx.createRadialGradient(0, 0, 6, 0, 0, r);
  g.addColorStop(0, 'rgba(255,150,50,0.34)');
  g.addColorStop(0.7, 'rgba(255,90,30,0.2)');
  g.addColorStop(1, 'rgba(255,70,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -o, o);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function foc(E, f) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const r = llargada(E, f);
  const [c, g] = [Math.cos(f.a), Math.sin(f.a)];
  const [x0, y0] = [h.x + c * 9, h.y - 17 + g * 5]; // la gola
  const [x1, y1] = [h.x + c * r, h.y - 4 + g * r];
  const an = Math.atan2(y1 - y0, x1 - x0);
  const l = Math.hypot(x1 - x0, y1 - y0);
  const nom = ACC.calm || Math.floor(f.t * 11) % 2 ? 'vibria_x1' : 'vibria_x2';
  const [, , ample, alt_] = SPRITES[nom].box;
  const m = (l * 1.06) / ample;
  const obert = (2 * r * Math.tan(TRETS.vibria.q.obre)) / (alt_ * m);
  const t = ACC.calm ? 0 : noise1(E.time * 13, 5) * 0.06;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x0 + c * l * 0.55, y0 + (y1 - y0) * 0.55, l * 0.62, '#ff7a2a', 0.42);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  centrat(E, nom, x0 + (Math.cos(an) * l) / 2, y0 + (Math.sin(an) * l) / 2, { scale: m, sy: obert * (1 + t), rot: an, alpha: Math.min(1, f.t * 9) });
}

const PASSES = new WeakMap(); // el que ha caminat cada titella, per saber quin peu toca
// Una titella: els fils la pugen de terra, i camina a batzegades
function titella(E, p) {
  const { ctx } = E.v;
  const c = PASSES.get(p) || { x: p.x, y: p.y, q: 0 };
  PASSES.set(p, c);
  c.q += Math.min(6, Math.hypot(p.x - c.x, p.y - c.y));
  [c.x, c.y] = [p.x, p.y];
  const neix = surt(clamp(p.t / 0.4, 0, 1));
  const mor = clamp((TRETS.titellaire.q.viu - p.t) / 0.35, 0, 1);
  const cop = clamp((p.p / TRETS.titellaire.q.pica - 0.62) / 0.38, 0, 1); // just quan pega
  const pas = Math.floor(c.q * 0.13);
  const bot = ACC.calm ? 0 : Math.abs(Math.sin(c.q * 0.13 * Math.PI)) * 2.4;
  ombra(ctx, p.x, p.y, 8 * neix);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, p.x, p.y - 14, 17, '#ff3a50', 0.34 * mor);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  drawSprite(ctx, (pas % 2 === 0) !== cop > 0.05 ? 'titellaire_x1' : 'titellaire_x2', p.x + p.d * cop * 5, p.y - bot + 1, { res: E.res, scale: HEROI, flip: p.d < 0, sy: Math.min(neix, 0.35 + 0.65 * mor), alpha: mor, lean: p.d * (0.05 + 0.28 * cop) });
}

// La fossa del Nigromant: s'obre a terra, amb el foc verd a dins, i unes quantes mans d'os que estiren el que troben
const MANS = [[-0.52, -0.2, 0.9], [0.06, -0.44, 0.8], [0.56, -0.12, 1], [-0.24, 0.26, 1.05], [0.34, 0.36, 0.95]]; // on surt cada una (en radis) i com és de grossa
function fossa(E, f, L) {
  const { ctx } = E.v;
  const x = TRETS.nigromant.q;
  const k = surt(clamp(f.t / x.obre, 0, 1)) * clamp((x.obre + x.dura - f.t) / 0.3, 0, 1);
  if (k <= 0.02) return;
  const t = ACC.calm ? 0 : E.time;
  L.push([TERRA, 20, () => {
    const m = (f.r * 2.15) / SPRITES.nigromant_x2.box[2];
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, f.x, f.y, f.r * 1.7 * k, '#4fd84a', 0.32 + 0.06 * Math.sin(t * 5));
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    drawSprite(ctx, 'nigromant_x2', f.x, f.y, { res: E.res, scale: m, sx: k, sy: k });
  }]);
  MANS.forEach(([mx, my, mm], i) => {
    const q = clamp((f.t - 0.12 - i * 0.06) / 0.28, 0, 1) * clamp((x.obre + x.dura - f.t) / 0.35, 0, 1);
    if (q <= 0.02) return;
    const y = f.y + my * f.r;
    L.push([y, 20, () => drawSprite(ctx, 'nigromant_x1', f.x + mx * f.r, y + 2, { res: E.res, scale: HEROI * mm * (f.r / 36), sy: surt(q), flip: i % 2 === 1, lean: 0.2 * Math.sin(t * (4.2 + i * 0.4) + i * 2.1) })]);
  });
}

// A terra, sota el condemnat: una rodona que es va fent petita fins que la destral hi cau
function condemna(E, o) {
  if (o.fet) return;
  const { ctx } = E.v;
  const k = clamp(o.t / TRETS.botxi.q.baixa, 0, 1);
  const r = 13 + 17 * (1 - k);
  ombra(ctx, o.x, o.y, 6 + 10 * k, 0.2 + 0.35 * k);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(16,6,4,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(o.x, o.y, r, r * 0.5, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ff8a3a', 0.95);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// La destral: baixa de dalt, girant, i es queda clavada un moment
function destral(E, o) {
  const { ctx } = E.v;
  const x = TRETS.botxi.q;
  if (!o.fet) {
    const k = clamp(o.t / x.baixa, 0, 1);
    const alt = 96 * (1 - k * k);
    if (!ACC.calm && k > 0.2) PZ.estela(ctx, o.x - 6, o.y - alt - 20, Math.PI / 2, 34 * k, 9, '#ff7a2a', 0.55 * k, o.id, { llum: true, tinta: 0.25, clar: '#ffe2b0' });
    drawSprite(ctx, 'botxi_x1', o.x, o.y - alt, { res: E.res, scale: HEROI, rot: ACC.calm ? 0 : 0.9 * (1 - k), alpha: clamp(k * 6, 0, 1), pivotY: -14 });
    return;
  }
  const v = o.t - x.baixa;
  const a = clamp((x.queda - v) / 0.18, 0, 1);
  const vibra = ACC.calm ? 0 : Math.sin(v * 70) * 0.07 * Math.exp(-v * 9);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, o.x, o.y - 4, 22, '#ff7a2a', 0.5 * a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  drawSprite(ctx, 'botxi_x1', o.x, o.y + 3, { res: E.res, scale: HEROI, rot: vibra, alpha: a });
}

// L'ampolla de la Bruixa: vola fent un arc i tomba pel camí
function ampolla(E, a) {
  const { ctx } = E.v;
  const k = clamp(a.t / TRETS.bruixa.q.vol, 0, 1);
  const x = a.x0 + (a.x - a.x0) * k;
  const y = a.y0 + (a.y - a.y0) * k;
  const z = 44 * 4 * k * (1 - k) + 10 * (1 - k);
  ombra(ctx, x, y, 6);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y - z - 6, 20, '#ff5ae0', 0.6);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  centrat(E, 'bruixa_x2', x, y - z - 6, { scale: HEROI, rot: ACC.calm ? 0 : (a.x < a.x0 ? -1 : 1) * a.t * 11 });
}

// Un enemic fet gripau. Els últims instants, tremola: està a punt de tornar a ser qui era
export function gripau(E, e, alfa = 1) {
  const { ctx } = E.v;
  const g = E.s.t * 1.7 + e.ph; // els mateixos saltirons que a eixam.js
  const b = g % 1 < 0.5 && !(e.stun > 0) ? Math.sin((g % 1) * TAU) : 0;
  const queda = e.grip - E.s.t;
  const neix = surt(clamp((TRETS.bruixa.q.dura - queda) * 5, 0, 1));
  const tr = queda < 0.6 && !ACC.calm ? Math.sin(E.time * 46) * 0.8 : 0;
  const m = HEROI * clamp(e.r / 8, 0.85, 1.25) * neix;
  if (alfa === 1) ombra(ctx, e.x, e.y, 7 * neix, 0.42 - 0.16 * b);
  const o = { res: E.res, scale: m, flip: e.face < 0, sx: 1 - 0.1 * b, sy: 1 + 0.14 * b, alpha: alfa };
  if (e.flash > 0) Object.assign(o, { tint: '#ffffff', tintA: (e.flash / 0.12) * 0.7 });
  drawSprite(ctx, 'bruixa_x1', e.x + tr, e.y - 9 * b, o);
}

// El fred de l'Hivernera, a terra: un cercle de gebre amb agulles que apunten cap enfora
function gebrada(E) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const r = TRETS.hivernera.q.r * s.st.area;
  const t = ACC.calm ? 0 : E.time * 0.12;
  ctx.fillStyle = 'rgba(150,214,255,0.1)';
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, r, r * 0.92, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(206,238,255,0.5)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(226,246,255,0.55)';
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = t + (i * TAU) / 24;
    const [c, g] = [Math.cos(a), Math.sin(a) * 0.92];
    const d = i % 2 ? 5 : 9;
    ctx.moveTo(h.x + c * r, h.y + g * r);
    ctx.lineTo(h.x + c * (r - d), h.y + g * (r - d));
    if (i % 2) continue;
    for (const w of [-0.05, 0.05]) {
      ctx.moveTo(h.x + c * (r - 4), h.y + g * (r - 4));
      ctx.lineTo(h.x + Math.cos(a + w) * (r - 8), h.y + Math.sin(a + w) * 0.92 * (r - 8));
    }
  }
  ctx.stroke();
}

// Un enemic dins del gel: les agulles li surten dels peus d'una revolada
function glacada(E, e) {
  const n = surt(clamp((E.s.t - (e.gebre - 0.18)) / 0.16, 0, 1));
  const m = HEROI * clamp(e.r / 7.5, 0.75, 1.5);
  drawSprite(E.v.ctx, 'hivernera_x1', e.x, e.y + 3, { res: E.res, scale: m, sx: 0.7 + 0.3 * n, sy: n, alpha: 0.92 });
}

// La volta de la dalla: el solc que deixa a terra i la dalla mateixa, amb la fulla al davant
function solc(E, v) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const r = TRETS.dalla.q.r * s.st.area;
  const a = v.a + TAU * v.k;
  // Una banda que s'esfila cap enrere, a talls: sencera i d'un sol to, la vora de darrere es veia com un retall quadrat
  const N = 7;
  const llarg = Math.min(a - v.a, 1.5);
  for (let i = 0; i < N; i++) {
    const [a0, a1] = [a - (llarg * (i + 1)) / N, a - (llarg * i) / N];
    ctx.fillStyle = withAlpha('#5cffb0', 0.17 * (1 - i / N) ** 1.6);
    ctx.beginPath();
    ctx.arc(h.x, h.y - 6, r, a0, a1);
    ctx.arc(h.x, h.y - 6, r * 0.5, a1, a0, true);
    ctx.fill();
  }
}
function segada(E, v) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const r = TRETS.dalla.q.r * s.st.area;
  const a = v.a + TAU * v.k;
  const y = h.y - 6;
  const m = r / -SPRITES.dalla_x1.box[1];
  PZ.arc(ctx, h.x, y, r * 0.9, r * 0.9, Math.max(v.a, a - 2.1), a, 13, undefined, '#5cffb0', 0.55, 3, { llum: true, tinta: 0.2, clar: '#eafff4' });
  if (!ACC.calm) for (let j = 2; j >= 1; j--) if (v.k > 0.04 * j) drawSprite(ctx, 'dalla_x1', h.x, y, { res: E.res, scale: m, flip: true, rot: a + Math.PI / 2 - j * 0.2, alpha: 0.2 / j });
  drawSprite(ctx, 'dalla_x1', h.x, y, { res: E.res, scale: m, flip: true, rot: a + Math.PI / 2 });
}

// Els tentacles de l'Ofegat: l'aigua s'obre a terra, en surten tres i, quan tenen algú, es tanquen cap al mig
const BRACOS = [[-0.5, -0.24, 0.92, 0], [0.52, -0.12, 0.84, 1], [-0.04, 0.42, 1, 0]]; // on surt cada un (en radis), com és de gros i si va del revés
function aigua(E, c, L) {
  const { ctx } = E.v;
  const x = TRETS.ofegat.q;
  const fi = x.obre + x.puja + x.agafa;
  const obre = surt(clamp(c.t / x.obre, 0, 1)) * clamp((fi + x.baixa - c.t) / 0.24, 0, 1);
  if (c.t <= 0 || obre <= 0.02) return;
  const t = ACC.calm ? 0 : E.time;
  L.push([TERRA, 20, () => {
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, c.x, c.y, c.r * 1.6 * obre, '#1fb8a8', 0.3 + 0.05 * Math.sin(t * 5 + c.i));
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    centrat(E, 'ofegat_x2', c.x, c.y, { scale: (c.r * 2.15) / SPRITES.ofegat_x2.box[2], sx: obre, sy: obre });
  }]);
  // Estrenyen de mica en mica i, just abans de deixar-los, d'una estrebada
  const k = clamp((c.t - x.obre - x.puja) / x.agafa, 0, 1);
  const tanca = c.t < x.obre + x.puja ? 0 : 0.1 + 0.1 * k + 0.16 * clamp((k - 0.82) / 0.18, 0, 1);
  BRACOS.forEach(([mx, my, mm, rev], i) => {
    const q = clamp((c.t - x.obre - i * 0.03) / x.puja, 0, 1) * clamp((fi + x.baixa - c.t) / x.baixa, 0, 1);
    if (q <= 0.02) return;
    const y = c.y + my * c.r;
    const cap = mx > 0.1 ? -1 : 1; // cap al mig
    L.push([y + 1, 20, () => drawSprite(ctx, 'ofegat_x1', c.x + mx * c.r * (1 - 0.25 * tanca), y + 3, { res: E.res, scale: HEROI * 1.05 * mm * (c.r / 25), sx: 1 - 0.12 * k, sy: surt(q) * (1 + 0.03 * Math.sin(t * 6 + i * 2)), flip: !!rev, lean: cap * tanca + 0.07 * Math.sin(t * 5.2 + i * 2.1 + c.i) })]);
  });
}

// La teranyina de la Filadora: a terra la tela, per sobre els fils que lliguen cada enemic i, al final, l'agulla
function fil(ctx, x0, y0, x1, y1, penja, a, w = 1) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + penja, x1, y1);
  ctx.strokeStyle = `rgba(30,6,22,${0.7 * a})`;
  ctx.lineWidth = 2.1 * w;
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffc6de', 0.95 * a);
  ctx.lineWidth = 0.85 * w;
  ctx.stroke();
}
function tela(E, w, L) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const x = TRETS.filadora.q;
  const cop = x.llanca + x.tira;
  const n = surt(clamp(w.t / 0.26, 0, 1));
  const a = clamp((cop + x.clava - w.t) / 0.3, 0, 1);
  if (a <= 0.01) return;
  L.push([TERRA, 20, () => {
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, w.x, w.y, w.r * 1.5 * n, '#ff3f8e', 0.26 * a);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    centrat(E, 'filadora_x1', w.x, w.y, { scale: (w.r * 2.3) / SPRITES.filadora_x1.box[2], sx: n, sy: n * 0.66, alpha: 0.95 * a });
  }]);
  // Els fils: primer surten de la mà; quan arriben, tiben cap a la teranyina
  const surten = clamp(w.t / x.llanca, 0, 1);
  L.push([w.y + 90, 20, () => {
    ctx.lineCap = 'round';
    for (const id of w.fils) {
      const e = es(s, id);
      if (!e) continue;
      const y = e.y - Math.min(12, alt(e) * 0.45);
      if (w.k === 0 && surten < 1) fil(ctx, h.x + 9 * h.face, h.y - 24, h.x + 9 * h.face + (e.x - h.x - 9 * h.face) * surten, h.y - 24 + (y - h.y + 24) * surten, -7 * (1 - surten), 1);
      else fil(ctx, w.x, w.y - 2, e.x, y, 0, a, 0.9);
    }
  }]);
  // L'agulla cau de punta al mig i s'hi queda, tremolant
  const cau = clamp((w.t - cop + 0.12) / 0.12, 0, 1);
  if (cau > 0) L.push([w.y + 2, 20, () => {
    const d = w.t - cop;
    const vibra = ACC.calm || d < 0 ? 0 : 0.12 * Math.exp(-5 * d) * Math.sin(d * 46);
    drawSprite(ctx, 'filadora_x2', w.x, w.y + 2 - 74 * (1 - cau ** 2), { res: E.res, scale: HEROI * 1.15 * (w.r / 30), lean: vibra, alpha: a });
  }]);
}

// El cercle negre: a terra, fosc i amb la vora encesa; tot al voltant, les espelmes, que creixen amb ell
function cercle(E, r, n, L) {
  const { hero: h } = E.s;
  const a = clamp(n * 4, 0, 1);
  L.push([TERRA, 20, () => {
    const { ctx } = E.v;
    const g = ctx.createRadialGradient(h.x, h.y, r * 0.2, h.x, h.y, r);
    g.addColorStop(0, `rgba(12,6,22,${0.2 * a})`);
    g.addColorStop(0.72, `rgba(22,8,44,${0.58 * a})`);
    g.addColorStop(1, `rgba(96,40,190,${0.5 * a})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, r, r * 0.86, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = `rgba(8,5,14,${0.8 * a})`;
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = withAlpha('#c08aff', 0.95 * a);
    ctx.stroke();
  }]);
  const q = 10;
  for (let i = 0; i < q; i++) {
    const an = (i * TAU) / q + 0.31;
    const x = h.x + Math.cos(an) * r;
    const y = h.y + Math.sin(an) * r * 0.86;
    const m = HEROI * (0.72 + 0.12 * Math.sin(i * 2.3)) * (0.35 + 0.65 * a);
    L.push([y, 20, () => {
      ombra(E.v.ctx, x, y, 5, 0.4 * a);
      drawSprite(E.v.ctx, 'frare_x1', x, y + 1.5, { res: E.res, scale: m, sy: 1 + (ACC.calm ? 0 : 0.05 * Math.sin(E.time * 9 + i * 2.1)), alpha: a });
    }]);
  }
}

// La llança: surt de la mà, travessa el que té al davant i torna. La punta deixa un fil de llum
function llanca(E, l) {
  const { ctx } = E.v;
  const { hero: h } = E.s;
  const x = TRETS.errant.q;
  const k = estocada(l.t / x.dura);
  const [c, g] = [Math.cos(l.a), Math.sin(l.a)];
  const [, , ample] = SPRITES.errant_x1.box;
  const m = (l.llarg * 0.86) / ample;
  const fins = l.llarg * (0.34 + 0.66 * k) + 4;
  const mig = fins - (ample * m) / 2;
  const [hx, hy] = [h.x, h.y - 13];
  const a = clamp(l.t / 0.05, 0, 1) * clamp((x.dura - l.t) / 0.09, 0, 1);
  if (!ACC.calm && k > 0.2) for (const d of [-5, 0, 5]) PZ.estela(ctx, hx + c * fins * 0.98 - g * d, hy + g * fins * 0.98 + c * d, l.a, l.llarg * (d ? 0.55 : 0.8) * k, d ? 3 : 6, '#cfe6ff', (d ? 0.35 : 0.6) * a * k, d + 9, { llum: true, tinta: 0.2, clar: '#ffffff' });
  centrat(E, 'errant_x1', hx + c * mig, hy + g * mig, { scale: m, rot: c < 0 ? l.a + Math.PI : l.a, flip: c < 0, alpha: a });
}

// La lluna de l'Home llop: a terra, la clariana de llum que fa
function clar(E) {
  const { ctx } = E.v;
  const { hero: h, tret: T } = E.s;
  const x = TRETS.llop.q;
  const a = clamp((x.dura[T.rang] - T.t) * 3, 0, 1) * clamp(T.t * 1.5, 0, 1);
  const r = x.r * E.s.st.area;
  const g = ctx.createRadialGradient(h.x, h.y, r * 0.15, h.x, h.y, r * 1.12);
  g.addColorStop(0, `rgba(255,236,160,${0.34 * a})`);
  g.addColorStop(0.8, `rgba(255,206,80,${0.16 * a})`);
  g.addColorStop(1, 'rgba(255,190,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, r * 1.12, r * 0.96, 0, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = withAlpha('#ffe28a', 0.4 * a);
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, r, r * 0.86, 0, 0, TAU);
  ctx.stroke();
}
// I al darrere seu: surt grossa, i després li queda damunt del cap, cada cop més petita fins que se'n va
function llunaPlena(E) {
  const { hero: h, tret: T } = E.s;
  const dura = TRETS.llop.q.dura[T.rang];
  const v = dura - T.t;
  const k = clamp(v / 0.38, 0, 1);
  const b = clamp((v - 0.95) / 0.4, 0, 1); // de grossa a petita
  const queda = clamp(T.t / (dura - 1.35), 0, 1);
  const m = surt(k) * (1.15 * (1 - b) + (0.24 + 0.16 * queda) * b);
  centrat(E, 'llop_x2', h.x, h.y - 20 * k - 26 * b, { scale: m, alpha: k * (1 - 0.12 * (1 - b)) * clamp(T.t * 5, 0, 1) });
}
function urpada(E, u) {
  const k = clamp(u.t / 0.24, 0, 1);
  const { hero: h, st } = E.s;
  const r = TRETS.llop.q.r * st.area;
  const c = Math.cos(u.a);
  const m = (r * 1.25) / SPRITES.llop_x1.box[3];
  for (const [d, e] of [[0, 1], [Math.PI, 0.8]]) {
    const a = u.a + d;
    const q = r * (0.42 + 0.34 * k);
    centrat(E, 'llop_x1', h.x + Math.cos(a) * q, h.y - 9 + Math.sin(a) * q * 0.86, { scale: m * e * (0.8 + 0.3 * k), rot: a, alpha: (1 - k * k) * e, sy: c < 0 ? -1 : 1 });
  }
}


// Al peu del que té l'ocell a sobre: tres urpes que el volten
function marcat(E, e) {
  const { ctx } = E.v;
  const r = e.r * 1.25 + 5;
  const t = ACC.calm ? 0 : E.time * 1.4;
  for (let i = 0; i < 3; i++) PZ.arc(ctx, e.x, e.y, r, r * 0.52, t + (i * TAU) / 3, t + (i * TAU) / 3 + 1.35, 2.2, undefined, '#ff9a38', 0.9, i, { clar: '#fff0c8' });
}

// Els anells de puntes d'os del Rei: cada un surt de cop, aguanta i torna a terra
function pues(E, o, L) {
  const x = TRETS.rei.q;
  L.push([TERRA, 20, () => {
    // la terra que s'obre, encara encesa
    const { ctx } = E.v;
    const a = clamp((x.baixa + 2 * x.cada + x.clava + x.torna - o.t) * 3, 0, 1) * clamp(o.t * 8, 0, 1);
    const r = (x.r + Math.min(2, o.k) * x.salt + x.ample) * o.m * clamp(0.3 + o.t * 3, 0, 1);
    const g = ctx.createRadialGradient(o.x, o.y, r * 0.1, o.x, o.y, r);
    g.addColorStop(0, `rgba(255,63,124,${0.42 * a})`);
    g.addColorStop(1, 'rgba(120,16,58,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, r, r * 0.86, 0, 0, TAU);
    ctx.fill();
  }]);
  for (let k = 0; k < o.k; k++) {
    const r = (x.r + k * x.salt) * o.m;
    const v = o.t - x.baixa - k * x.cada;
    const m = v < x.clava ? surt(Math.min(1, v / 0.14)) : Math.max(0, 1 - (v - x.clava) / x.torna);
    if (m <= 0.02) continue;
    const n = 7 + 5 * k;
    for (let i = 0; i < n; i++) {
      const an = ((i + 0.5 * (k % 2)) * TAU) / n + 0.3;
      const c = Math.cos(an);
      const px = o.x + c * r;
      const py = o.y + Math.sin(an) * r * 0.86;
      const e = HEROI * (0.66 + 0.1 * k + 0.09 * Math.sin(i * 2.7 + k));
      L.push([py, 20, () => drawSprite(E.v.ctx, (i + k) % 3 ? 'rei_x1' : 'rei_x2', px, py, { res: E.res, scale: e, sy: m, sx: 0.7 + 0.3 * m, flip: c < 0, rot: 0.2 * c })]);
    }
  }
}

// L'aigua que escup la Gàrgola quan es desperta: una corona de llengües que s'eixampla i cau
function raig(E, o, L) {
  const x = TRETS.gargola.q;
  const k = clamp(o.t / x.raig, 0, 1);
  const q = 1 - (1 - k) ** 2;
  L.push([TERRA, 20, () => {
    const { ctx } = E.v;
    ctx.fillStyle = `rgba(60,150,200,${0.34 * (1 - k)})`;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, o.r * q, o.r * q * 0.86, 0, 0, TAU);
    ctx.fill();
  }]);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const an = (i * TAU) / n + 0.26;
    const c = Math.cos(an);
    const px = o.x + c * o.r * 0.86 * q;
    const py = o.y + Math.sin(an) * o.r * 0.86 * q * 0.86;
    const m = (0.55 + 0.6 * o.ple) * (0.7 + 0.5 * q);
    L.push([py, 20, () => drawSprite(E.v.ctx, 'gargola_x2', px, py, { res: E.res, scale: HEROI * m, sx: 0.55 + 0.45 * Math.abs(c), sy: k < 0.55 ? 1 : 1 - (k - 0.55) * 1.7, flip: c < 0, alpha: clamp((1 - k) * 3, 0, 1) })]);
  }
}

// Les òrbites, a terra: un fil de punts daurats, que s'encén quan s'acosta l'alineació
function orbites(E) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const T = s.tret;
  const k = clamp(T.t / TRETS.astrologa.q.cd, 0, 1) ** 3;
  ctx.setLineDash([1.6, 4.4]);
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = withAlpha('#ffd66a', 0.26 + 0.5 * k);
  T.L.forEach((p, i) => {
    ctx.beginPath();
    ctx.ellipse(h.x, h.y - 4, orbita(i) * s.st.area, orbita(i) * 0.86 * s.st.area, 0, 0, TAU);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  // On cauran els estels
  for (const f of T.focs) {
    const q = 1 - clamp(f.t / TRETS.astrologa.q.cau, 0, 1);
    ctx.strokeStyle = withAlpha('#ffe9a8', 0.85 * q);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, 13 - 6 * q, (13 - 6 * q) * 0.5, 0, 0, TAU);
    ctx.stroke();
  }
}
const ASTRES = ['#ff9a4a', '#6ac8ff', '#ffe0a0', '#c49aff'];
function astre(E, p, i) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const y = p.y - 5;
  ombra(ctx, p.x, p.y + 5, 5, 0.36);
  if (!ACC.calm) {
    const a = planeta(s.tret, i, TRETS.astrologa.q.cd);
    const R = orbita(i) * s.st.area;
    PZ.arc(ctx, h.x, h.y - 9, R, R * 0.86, a - 0.24 - 10 / R, a - 0.03, 3.4, undefined, ASTRES[i], 0.42, i, { llum: true, tinta: 0, clar: null });
  }
  centrat(E, `astrologa_x${i + 1}`, p.x, y, { scale: HEROI, rot: ACC.calm ? 0 : 0.16 * Math.sin(E.time * 1.6 + i) });
}

// El sac de l'Espoli: cau d'una revolada, brilla i, quan està a punt d'anar-se'n, fa pampallugues
function sac(E, m) {
  const { ctx } = E.v;
  const viu = TRETS.lladre.q.viu;
  const k = surt(clamp(m.t / 0.45, 0, 1));
  const t = ACC.calm ? 0 : E.time * 2.2 + m.x;
  const a = m.t > viu - 2 && !ACC.calm ? 0.55 + 0.45 * Math.sin(E.time * 12) : 1;
  ombra(ctx, m.x, m.y, 9 * k);
  // El cercle que diu que es pot recollir
  ctx.strokeStyle = withAlpha('#ffd08a', (0.55 + (ACC.calm ? 0 : 0.2 * Math.sin(E.time * 3 + m.x))) * a);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(m.x, m.y, 13 * k, 6.2 * k, 0, 0, TAU);
  ctx.stroke();
  drawSprite(ctx, 'lladre_x1', m.x, m.y + 1.5, { res: E.res, scale: HEROI, sx: k * (1 + 0.025 * Math.sin(t)), sy: k * (1 - 0.025 * Math.sin(t)), alpha: a });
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

// Els ossos del Soldat, que giren, i el virot de la Mercenària. Torna si l'ha pintat
export function vola(E, p, an) {
  const { ctx } = E.v;
  if (p.k === 'os') {
    ombra(ctx, p.x, p.y + 1, 7, 0.34);
    if (!ACC.calm) for (let i = 1; i < 4; i++) lluir(ctx, p.x - Math.cos(an) * i * 7, p.y - 9 - Math.sin(an) * i * 7, 8 - i * 1.4, '#6fb8ff', 0.4 - 0.09 * i);
    ctx.globalAlpha = 1;
    centrat(E, 'soldat_x1', p.x, p.y - 9, { scale: HEROI, rot: ACC.calm ? an : E.time * 17 + p.r * p.hit.length + p.x * 0.01 });
    return true;
  }
  if (p.k !== 'virot') return false;
  ombra(ctx, p.x, p.y + 1, 9, 0.34);
  if (!ACC.calm) PZ.estela(ctx, p.x - Math.cos(an) * 12, p.y - 11 - Math.sin(an) * 12, an, 46, 5, '#c8ff4a', 0.6, 3, { llum: true, tinta: 0.25, clar: '#f4ffd0' });
  centrat(E, 'mercenaria_x1', p.x, p.y - 11, { scale: HEROI, rot: Math.cos(an) < 0 ? an + Math.PI : an, flip: Math.cos(an) < 0 });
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
      ATC.posa(ctx, bat ? 'abella2' : 'abella', b.x, b.y - 10 + Math.sin(b.ph * 1.7) * 1.5, b.to ? 0.6 : 0.52, { gir: b.d * (b.to ? 0.35 : 0.14 * Math.sin(b.ph)), flip: b.d < 0 });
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
  } else if (h.type === 'nigromant') animes(E, T.n);
  else if (h.type === 'bruixa') potinga(E);
  else if (h.type === 'metge') empestats(E);
  else if (h.type === 'ocellaire' && T.L[0]) ocell(E, T.L[0]);
  else if (h.type === 'astrologa') for (const f of T.focs) estel(E, f);
  else if (h.type === 'dalla') {
    // Les que té recollides, voltant-li el cap; i les que hi van
    const n = Math.ceil((6 * T.n) / TRETS.dalla.q.max[T.rang]);
    for (let i = 0; i < n; i++) {
      const a = (ACC.calm ? 0 : time * 1.1) + (i * TAU) / n;
      anima(E, h.x + Math.cos(a) * 17, h.y - 26 + Math.sin(a) * 6, 0.5, 0, Math.cos(a + 1.6) < 0);
    }
    for (const a of T.L) {
      PZ.estela(ctx, a.x, a.y - 8, Math.atan2(a.vy, a.vx), 19, 5, '#3fe09a', 0.7, a.x * 0.1, { llum: true, tinta: 0.3, clar: '#dcffee' });
      anima(E, a.x, a.y - 8, 0.8, 0, a.vx > 0);
    }
  }
  else if (h.type === 'timbaler' && T.n > 0) {
    // Després del redoble: el cercle dels peus diu quant li queda per fer el molinet doble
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

// Les ànimes que la fossa ja s'ha begut, voltant la calavera del bastó: quan el cercle es tanca, mig cor
function animes(E, n) {
  if (!n) return;
  const { ctx } = E.v;
  const h = E.s.hero;
  const max = TRETS.nigromant.q.anima;
  const y = h.y - 47;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(6,18,8,0.7)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(h.x, y, 5.2, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#8dff70', 0.95);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(h.x, y, 5.2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(n / max, 0, 1));
  ctx.stroke();
}

// Els forts que la poció ha esquitxat: no es tornen gripaus, però els bull la pell
function potinga(E) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0.4 : E.time;
  for (const e of E.s.foes) {
    if (!(e.grip > E.s.t) || e.dead || esGripau(E.s, e)) continue;
    const a = alt(e);
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.7 + i * 0.37) % 1;
      const x = e.x + Math.sin(i * 2.4 + e.id) * a * 0.3;
      const y = e.y - a * (0.25 + 0.75 * k);
      const r = (1.4 + (i % 3) * 0.8) * (1 - k * 0.5);
      ctx.fillStyle = `rgba(48,8,44,${0.8 * (1 - k)})`;
      ctx.beginPath();
      ctx.arc(x, y, r + 0.7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = withAlpha(i % 2 ? '#ff5ae0' : '#ffc0f4', 0.95 * (1 - k));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
  }
}

// La pesta: la marca damunt de cada malalt, i el fum que va de l'un a l'altre quan salta
function empestats(E) {
  const { ctx } = E.v;
  const { s } = E;
  const t = ACC.calm ? 0 : E.time;
  const L = s.foes.filter((e) => e.pesta > s.t && !e.dead);
  ctx.globalCompositeOperation = 'lighter';
  for (const e of L) lluir(ctx, e.x, e.y - alt(e) * 0.45, alt(e) * 0.7, '#d8c020', 0.4);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  for (const e of L) drawSprite(ctx, 'metge_x1', e.x, e.y - alt(e) - 1 + Math.sin(t * 3 + e.id) * 1.1, { res: E.res, scale: HEROI * (e.boss || FOES[e.type].elit ? 1.2 : 0.62) * surt(clamp((TRETS.metge.q.dura - (e.pesta - s.t)) * 4, 0, 1)), alpha: clamp((e.pesta - s.t) * 3, 0, 1) });
  const F = (E.fums || []).filter((f) => time_(E, f) < 1);
  E.fums = F;
  for (const f of F) {
    const k = time_(E, f);
    const x = f.x0 + (f.x1 - f.x0) * k;
    const y = f.y0 + (f.y1 - f.y0) * k - 14 * Math.sin(k * Math.PI) - 10;
    PZ.estela(ctx, x, y, Math.atan2(f.y1 - f.y0, f.x1 - f.x0), 20, 5, '#e0c020', 0.85 * (1 - k * 0.5), f.x1, { llum: true, tinta: 0.35, clar: '#fffbd0' });
  }
}
const time_ = (E, f) => (E.time - f.t0) / 0.26; // el camí del fum, de 0 a 1

// L'ocell: bat les ales pel camí i, quan es posa, se li queda al cap
function ocell(E, b) {
  const { ctx } = E.v;
  const e = b.posat ? es(E.s, b.to) : null;
  const t = ACC.calm ? 0 : E.time;
  const c = E.ocell || (E.ocell = { y: b.y - 30 });
  const vol = e ? e.y - alt(e) - 6 : b.y - 30;
  c.y += (vol - c.y) * (Math.abs(vol - c.y) > 80 ? 1 : 0.22);
  const x = b.x + (e ? e.r * 0.25 : 0);
  const y = c.y + (e ? 0 : Math.sin(t * 7) * 1.5);
  ombra(ctx, b.x, b.y, 6, e ? 0 : 0.3);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y, 20, '#ff8a2a', 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const pica = e && !ACC.calm ? clamp(1 - Math.abs(b.p / TRETS.ocellaire.q.pica - 1) * 6, 0, 1) : 0; // ajup el cap just quan pica
  centrat(E, Math.floor(t * (e ? 4 : 10)) % 2 ? 'ocellaire_x2' : 'ocellaire_x1', x, y + pica * 2, { scale: HEROI, flip: b.d < 0, lean: 0, rot: (b.d < 0 ? -1 : 1) * (0.1 + 0.4 * pica) });
}

// Un estel que cau: baixa de costat, gira i deixa una cua curta
function estel(E, f) {
  const { ctx } = E.v;
  const k = 1 - clamp(f.t / TRETS.astrologa.q.cau, 0, 1);
  const q = 1 - k * k;
  const x = f.x + 40 * q;
  const y = f.y - 4 - 118 * q;
  PZ.estela(ctx, x, y, Math.atan2(118, -40), 17, 4.6, '#ffc850', 0.8 * Math.min(1, k * 5), f.x, { llum: true, tinta: 0.3, clar: '#fff6d8' });
  centrat(E, 'astrologa_x5', x, y, { scale: HEROI * 0.8, rot: ACC.calm ? 0 : f.x + E.time * 7, alpha: Math.min(1, k * 6) });
}

function anima(E, x, y, m, rot, flip) {
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y, 11 * m, '#5cffb0', 0.6);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  centrat(E, 'dalla_x2', x, y, { scale: HEROI * m, rot, flip });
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
  if (h.type === 'lladre') {
    for (const m of T.L) lamp(m.x, m.y - 6, 34, '#ffb84e', 0.5);
    lamp(h.x + 12 * h.face, h.y - 18, 40 + (T.t > 0 ? 18 : 0), '#ffb03a', T.t > 0 ? 0.6 : 0.36);
  } else if (h.type === 'errant') {
    lamp(h.x + 3 * h.face, h.y - 28, 30, '#cfe6ff', 0.3);
    for (const l of T.L) lamp(h.x + Math.cos(l.a) * l.llarg * estocada(l.t / TRETS.errant.q.dura), h.y - 10 + Math.sin(l.a) * l.llarg * estocada(l.t / TRETS.errant.q.dura), 40, '#cfe6ff', 0.6);
  } else if (h.type === 'soldat') lamp(h.x, h.y - 24, 34, '#6fb8ff', T.n > 0 ? 0.6 : 0.3);
  else if (h.type === 'mercenaria') {
    lamp(h.x, h.y - 26, 32, '#c8ff4a', 0.18 + 0.12 * T.n);
    for (const p of s.shots) if (p.k === 'virot') lamp(p.x, p.y - 11, 34, '#c8ff4a', 0.6);
  } else if (h.type === 'llop') {
    lamp(h.x, h.y - 24, 34 + (T.t > 0 ? 44 : 0), '#ffd23a', T.t > 0 ? 0.6 * clamp(T.t * 2, 0, 1) : 0.24);
  } else if (h.type === 'arnau') for (const c of T.L) lamp(c.x, c.y - 14, 88 + noise1(time * 6, 3) * 6, '#ff7a3a', 0.85);
  else if (h.type === 'cervol') {
    if (T.n) lamp(h.x, h.y - 30, 26 + 5 * T.n, '#5ff0d0', 0.12 + 0.06 * T.n);
    for (const l of T.L) lamp(l.x, l.y - 8, 26, '#5ff0d0', 0.5);
  } else if (h.type === 'homuncle') lamp(h.x, h.y - 22, 48, MENES[ELEMENTS[T.n % ELEMENTS.length]].color, 0.4);
  else if (h.type === 'timbaler' && T.n > 0) lamp(h.x, h.y - 10, 52, '#ffb648', 0.45);
  else if (h.type === 'frare') {
    lamp(h.x, h.y - 26, 40, '#b06aff', 0.28);
    if (T.n > 0.02 && T.L[0]) lamp(h.x, h.y, T.L[0].r * 1.35, '#a060ff', 0.5 * clamp(T.n * 3, 0, 1));
  }
  else if (h.type === 'ocellaire' && T.L[0]) lamp(T.L[0].x, T.L[0].y - 20, 58 + noise1(time * 5, 2) * 4, '#ff9a38', 0.62);
  else if (h.type === 'rei') {
    lamp(h.x, h.y - 20, 42, '#ff5a90', 0.24);
    for (const o of T.L) lamp(o.x, o.y - 6, (TRETS.rei.q.r + Math.min(2, o.k) * TRETS.rei.q.salt + 26) * o.m, '#ff4a84', 0.5);
  } else if (h.type === 'gargola') {
    lamp(h.x, h.y - 18, 44 + (T.pedra ? 34 * Math.min(1, T.pedra.t / TRETS.gargola.q.dura) : 0), '#4fd0ff', T.pedra ? 0.34 + 0.3 * Math.min(1, T.pedra.t / TRETS.gargola.q.dura) : 0.26);
    for (const o of T.L) lamp(o.x, o.y - 8, o.r * 1.15, '#4fd0ff', 0.55 * (1 - o.t / TRETS.gargola.q.raig));
  }
  else if (h.type === 'astrologa') {
    T.L.forEach((p, i) => p.x === undefined || lamp(p.x, p.y - 5, 26, ASTRES[i], 0.5));
    for (const f of T.focs) lamp(f.x, f.y, 30, '#ffe9a8', 0.5);
  } else if (h.type === 'nigromant') {
    lamp(h.x + 12 * h.face, h.y - 34, 40, '#6dff5a', 0.3);
    for (const f of T.L) lamp(f.x, f.y - 4, f.r * 1.7, '#5aff5a', 0.62 * clamp(f.t * 4, 0, 1) * clamp((TRETS.nigromant.q.obre + TRETS.nigromant.q.dura - f.t) * 3, 0, 1));
  } else if (h.type === 'botxi') {
    lamp(h.x + 12 * h.face, h.y - 28, 38, '#ff8a3a', 0.28);
    for (const o of T.L) lamp(o.x, o.y - 10, 46, '#ff8a3a', o.fet ? 0.6 : 0.35);
  } else if (h.type === 'bruixa') {
    lamp(h.x, h.y - 22, 40, '#ff5ae0', 0.28);
    for (const a of T.L) lamp(a.x0 + (a.x - a.x0) * (a.t / TRETS.bruixa.q.vol), a.y0 + (a.y - a.y0) * (a.t / TRETS.bruixa.q.vol) - 20, 36, '#ff5ae0', 0.55);
    for (const e of s.foes) if (esGripau(s, e)) lamp(e.x, e.y - 6, 20, '#ff8ae8', 0.4);
  } else if (h.type === 'metge') {
    lamp(h.x + 14 * h.face, h.y - 24, 42, '#ffe03a', 0.32);
    for (const e of s.foes) if (e.pesta > s.t) lamp(e.x, e.y - 10, 24, '#e8d040', 0.4);
  } else if (h.type === 'titellaire') for (const p of T.L) lamp(p.x, p.y - 14, 30, '#ff6a7a', 0.42);
  else if (h.type === 'hivernera') lamp(h.x, h.y - 16, 58, '#a8e4ff', 0.34);
  else if (h.type === 'vibria') {
    lamp(h.x + 5 * Math.cos(h.dir), h.y - 20, 36 + 12 * clamp(T.t / TRETS.vibria.q.cd, 0, 1), '#ff8a3a', 0.2 + 0.2 * clamp(T.t / TRETS.vibria.q.cd, 0, 1));
    if (T.ale) {
      const l = llargada(E, T.ale);
      for (const k of [0.35, 0.8]) lamp(h.x + Math.cos(T.ale.a) * l * k, h.y - 8 + Math.sin(T.ale.a) * l * k, 40 + 40 * k + noise1(time * 9, 4) * 5, '#ff8a3a', 0.6);
    }
  } else if (h.type === 'ofegat') {
    lamp(h.x, h.y - 28, 44, '#38f0dc', 0.32);
    for (const c of T.L) if (c.t > 0) lamp(c.x, c.y - 4, c.r * 1.8, '#38f0dc', 0.6 * clamp(c.t * 5, 0, 1) * clamp((TRETS.ofegat.q.obre + TRETS.ofegat.q.puja + TRETS.ofegat.q.agafa + TRETS.ofegat.q.baixa - c.t) * 3, 0, 1));
  } else if (h.type === 'filadora') {
    lamp(h.x, h.y - 26, 42, '#ff5aa0', 0.3);
    for (const w of T.L) lamp(w.x, w.y - 4, w.r * 1.9, '#ff5aa0', 0.55 * clamp(w.t * 6, 0, 1) * clamp((TRETS.filadora.q.llanca + TRETS.filadora.q.tira + TRETS.filadora.q.clava - w.t) * 3, 0, 1));
  } else if (h.type === 'dalla') {
    if (T.volta) lamp(h.x, h.y - 6, TRETS.dalla.q.r * s.st.area * 1.1, '#5cffb0', 0.4);
    if (T.n) lamp(h.x, h.y - 24, 30 + 12 * (T.n / TRETS.dalla.q.max[T.rang]), '#5cffb0', 0.3);
    for (const a of T.L) lamp(a.x, a.y - 8, 24, '#5cffb0', 0.42);
  }
}

// ----- El que passa -----

const DISCRETS = ['pessic', 'banya', 'sac', 'cercle', 'urpada', 'refet', 'presa', 'pica', 'titella', 'gebre', 'cau', 'anima', 'gripau', 'salta_pesta', 'tentacle', 'estreny']; // passen tan sovint que l'anell del tret no s'encén

export function senyal(E, ev, { anell, so }) {
  const { fx } = E;
  const poc = fx.parts.length < 200;
  switch (ev.t) {
    case 'llancada':
      if (poc) FX.dust(fx, ev.x, ev.y, 5, '#8f8b96', 60, ev.a + Math.PI, 1.2);
      FX.shake(fx, 0.5);
      A.buzz(10);
      so('estocada', 0.12);
      break;
    case 'trossos':
      anell(ev.x, ev.y - 6, 6, 38, '#a8d8ff', 0.34, 2.6, true);
      if (poc) {
        FX.chips(fx, ev.x, ev.y - 12, 12, '#e4d8c0', 150);
        FX.dust(fx, ev.x, ev.y, 8, '#8f8b96', 70);
      }
      FX.shake(fx, 1.4);
      A.buzz(26);
      so('ossos', 0.1);
      break;
    case 'refet':
      anell(ev.x, ev.y - 8, 26, 8, '#a8d8ff', 0.26, 2, true);
      so('fusta', 0.1);
      break;
    case 'sac':
      if (poc) FX.dust(fx, ev.x, ev.y, 4, '#8a7650', 34);
      so('sac', 0.12);
      break;
    case 'espoli':
      anell(ev.x, ev.y - 5, 6, 40, '#ffd08a', 0.36, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 8, 14, '#ffe08a', 150);
      FX.shake(fx, 0.4);
      A.buzz(12);
      A.play('coin', undefined, 0.05);
      so('sac', 0.05);
      break;
    case 'virot':
      if (poc) FX.sparks(fx, ev.x + Math.cos(ev.an) * 14, ev.y - 11 + Math.sin(ev.an) * 14, 8, '#e4ff9a', 170, ev.an, 0.7);
      FX.shake(fx, 0.9);
      A.buzz(18);
      so('ballesta', 0.12);
      break;
    case 'cercle':
      if (ev.n && poc) FX.sparks(fx, ev.x, ev.y - 6, 4, '#c89aff', 60 + 70 * ev.k);
      so('espelmes', 0.4);
      break;
    case 'lluna_plena':
      anell(ev.x, ev.y - 6, 12, 74, '#ffe28a', 0.6, 3, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 20, 14, '#fff0b8', 160);
      FX.shake(fx, 1.2);
      A.buzz(30);
      so('udol', 1);
      break;
    case 'urpada':
      if (poc) FX.sparks(fx, ev.x + Math.cos(ev.a) * 24, ev.y - 8 + Math.sin(ev.a) * 20, 4, '#fff0b8', 120, ev.a, 1);
      so('urpes', 0.16);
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
    case 'posat':
      if (poc) FX.sparks(fx, ev.x, ev.y - 22, 6, '#ffc070', 80);
      so('xiscle', 0.5);
      break;
    case 'pica':
      if (poc) FX.sparks(fx, ev.x, ev.y - 20, 4, '#ff9a4a', 110);
      break;
    case 'presal':
      anell(ev.x, ev.y - 8, 6, 30, '#ffd66a', 0.36, 2.4, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 10, '#ffe08a', 130);
      A.play('coin', undefined, 0.1);
      break;
    case 'decret':
      FX.shake(fx, 0.8);
      if (poc) FX.dust(fx, ev.x, ev.y, 8, '#8a6a74', 90);
      so('decret', 0.3);
      break;
    case 'puntes':
      if (poc) {
        for (let i = 0; i < 6 + 3 * ev.k; i++) {
          const an = (i * TAU) / (6 + 3 * ev.k) + ev.k;
          FX.chips(fx, ev.x + Math.cos(an) * ev.r, ev.y + Math.sin(an) * ev.r * 0.86, 1, '#e4d8c0', 90);
        }
      }
      FX.shake(fx, 0.6 + 0.3 * ev.k);
      A.buzz(10 + 4 * ev.k);
      so('puntes', 0.08);
      break;
    case 'pedra':
      if (poc) FX.dust(fx, ev.x, ev.y, 9, '#8b90a0', 70);
      anell(ev.x, ev.y - 3, 20, 9, '#c4ccd8', 0.26, 1.8, false);
      so('roca', 0.2);
      break;
    case 'doll':
      anell(ev.x, ev.y - 3, 12, ev.r, '#7fdcff', 0.42, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 12, 16, '#c8f0ff', 210);
      FX.shake(fx, 0.8 + 0.9 * ev.ple);
      A.buzz(20);
      so('doll', 0.2);
      break;
    case 'alinea':
      anell(ev.x, ev.y - 5, 14, 66, '#ffd66a', 0.6, 2.8, true);
      anell(ev.x, ev.y - 5, 8, 40, '#d8c0ff', 0.44, 2, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 26, 14, '#ffe9a8', 170);
      A.buzz(18);
      so('alinea', 0.4);
      break;
    case 'aixeca':
      anell(ev.x, ev.y - 3, 14, 5, '#ff6a7a', 0.32, 1.8, true);
      if (poc) FX.dust(fx, ev.x, ev.y, 5, '#7a666e', 46);
      so('fusta', 0.22);
      break;
    case 'titella':
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 3, '#ffe6de', 110, ev.d > 0 ? 0 : Math.PI, 1.4);
      A.play('tac', undefined, 0.12);
      break;
    case 'cau':
      if (poc) FX.chips(fx, ev.x, ev.y - 6, 4, '#e8e0cc', 60);
      so('fusta', 0.3);
      break;
    case 'fossa':
      if (poc) {
        FX.dust(fx, ev.x, ev.y, 12, '#4a463f', 120);
        FX.chips(fx, ev.x, ev.y - 4, 8, '#6c7068', 120);
      }
      FX.shake(fx, 0.9);
      A.buzz(16);
      so('fossa', 0.3);
      break;
    case 'beu':
      anell(ev.x, ev.y - 40, 18, 5, '#8dff70', 0.34, 2.2, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 34, 10, '#c8ffb0', 110);
      so('beu', 0.2);
      break;
    case 'sentencia':
      so('condemna', 0.2);
      break;
    case 'destral':
      anell(ev.x, ev.y - 3, 6, ev.r, '#ff8a3a', 0.3, 2.6, true);
      if (poc) {
        FX.chips(fx, ev.x, ev.y - 4, 8, '#5a4a48', 150);
        FX.sparks(fx, ev.x, ev.y - 8, ev.mort ? 16 : 8, '#ffd08a', ev.mort ? 220 : 150);
      }
      if (ev.mort) FX.splat(fx, ev.x, ev.y - 8, 12, 120);
      FX.shake(fx, ev.mort ? 1.9 : 1.2);
      A.buzz(ev.mort ? 24 : 14);
      so('destral', 0.1);
      break;
    case 'ampolla':
      so('molinet', 0.2);
      break;
    case 'pocio':
      anell(ev.x, ev.y - 3, 10, ev.r, '#ff5ae0', 0.4, 2.6, true);
      if (poc) {
        FX.splat(fx, ev.x, ev.y - 4, 12, 120, null, undefined, '#c83ab8');
        FX.chips(fx, ev.x, ev.y - 6, 6, '#e8c8f0', 140);
      }
      FX.shake(fx, 0.6);
      so('pocio', 0.2);
      break;
    case 'gripau':
      if (poc) FX.dust(fx, ev.x, ev.y - 6, 4, '#d86ac8', 50);
      so('croak', 0.16);
      break;
    case 'empesta':
    case 'salta_pesta':
      for (const [x, y] of ev.L) (E.fums || (E.fums = [])).push({ x0: ev.x, y0: ev.y - 14, x1: x, y1: y, t0: E.time });
      if (ev.t === 'empesta') so('pesta', 0.3);
      else {
        if (poc) FX.dust(fx, ev.x, ev.y - 6, 4, '#b8a030', 50);
        A.play('esbufegada', undefined, 0.12);
      }
      break;
    case 'gebre':
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 4, '#dff6ff', 60);
      so('cruix', 0.12);
      break;
    case 'alenada':
      if (poc) FX.sparks(fx, ev.x + Math.cos(ev.a) * 12, ev.y - 16, 16, '#ffd07a', 230, ev.a, 0.9);
      FX.dust(fx, ev.x, ev.y, 6, '#6f6468', 60, ev.a + Math.PI, 1.3);
      FX.shake(fx, 1.3);
      A.buzz(26);
      so('alenada', 0.4);
      break;
    case 'sega':
      if (poc) FX.dust(fx, ev.x, ev.y, 8, '#4a6a5c', 120);
      FX.shake(fx, 1.2);
      A.buzz(18);
      so('sega', 0.3);
      break;
    case 'aigua':
      so('bombolles', 0.3);
      break;
    case 'tentacle':
      if (poc) {
        FX.sparks(fx, ev.x, ev.y - 6, 7, '#b8fff4', 150);
        FX.chips(fx, ev.x, ev.y - 3, 4, '#2a6a70', 120);
      }
      FX.shake(fx, 0.5);
      A.buzz(9);
      so('tentacle', 0.06);
      break;
    case 'estreny':
      if (poc) FX.splat(fx, ev.x, ev.y - 5, 7, 90, null, undefined, '#1f8a88');
      break;
    case 'teranyina':
      so('teixeix', 0.3);
      break;
    case 'agulla':
      anell(ev.x, ev.y - 3, 8, ev.r * 1.1, '#ff7ab4', 0.34, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 8, 14, '#ffe0b0', 190);
      FX.shake(fx, 1.4);
      A.buzz(22);
      so('agulla', 0.2);
      break;
    case 'anima':
      if (ev.ple) anell(ev.x, ev.y - 26, 18, 7, '#8dffc8', 0.3, 1.8, true);
      A.play('animeta', { n: ev.n }, 0.06);
      break;
    default:
      return false;
  }
  if (!DISCRETS.includes(ev.t)) E.tretT = 1;
  return true;
}
