// eixam-trets-dibuix.js — L'Eixam: com es veu i com sona el tret dels herois d'eixam-trets.js. Rep l'estat (E) i el pinta; no en canvia res.
import { SPRITES, drawSprite, withAlpha } from './art.js';
import { TRETS, MENES, FOES } from './eixam-dades.js';
import { ELEMENTS, orbita, planeta, flamarada } from './eixam-trets.js';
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

// El que deixen: les brases del Carboner (i les del cavall), el núvol del bolet i el sutge de l'Escura-xemeneies. Torna si l'ha pintat
export function bassal(E, p) {
  if (p.k === 'sutge') return sutge(E, p);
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

// El sutge: una rotllana de bufades negres que volten a poc a poc, amb guspires que en pugen. Els enemics hi són a sobre: sempre es veuen
function sutge(E, p) {
  const { ctx } = E.v;
  const v = p.max - p.life;
  const a = Math.min(1, p.life * 1.7);
  const r = p.r * surt(Math.min(1, v * 3.2));
  const t = ACC.calm ? 0 : E.time;
  const sd = Math.floor(Math.abs(p.x * 5 + p.y * 3));
  ctx.fillStyle = `rgba(14,11,20,${0.62 * a})`;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.76, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const fora = i < 8;
    const an = sd + (i * TAU) / (fora ? 8 : 4) + t * (fora ? 0.16 : -0.24);
    const q = r * (fora ? 0.76 : 0.34);
    const m = (r / 46) * (fora ? 1.5 : 1.8) * (1 + 0.06 * Math.sin(t * 1.3 + i * 1.7));
    centrat(E, 'escura_x1', p.x + Math.cos(an) * q, p.y + Math.sin(an) * q * 0.74, { scale: m, rot: an * 0.6, alpha: 0.86 * a });
  }
  ctx.fillStyle = withAlpha('#ffb45a', 0.95 * a);
  ctx.beginPath();
  for (let i = 0; i < 14; i++) {
    const an = sd + i * 2.399;
    const q = r * Math.sqrt(((i * 0.618) % 1) * 0.86 + 0.04);
    const k = (t * 0.4 + i * 0.29) % 1;
    const x = p.x + Math.cos(an) * q + 2 * Math.sin(t * 2 + i);
    const y = p.y + Math.sin(an) * q * 0.74 - 2 - k * 20;
    ctx.moveTo(x + 0.95 * (1 - k), y);
    ctx.arc(x, y, 0.95 * (1 - k), 0, TAU);
  }
  ctx.fill();
  return true;
}

// ----- Drets al camp, amb els altres -----

const TERRA = -1e9; // el que va a terra, a sota de tothom

export function ordena(E, L) {
  const { s } = E;
  const T = s.tret;
  if (s.hero.type === 'boletaire') for (const m of T.L) L.push([m.y, 20, () => bolet(E, m)]);
  else if (s.hero.type === 'arnau') for (const c of T.L) L.push([c.y, 20, () => cavall(E, c)]);
  else if (s.hero.type === 'moliner' && T.n > 0.02 && T.L[0]) L.push([s.hero.y - 1, 20, () => aspes(E, T.L[0], T.n)]);
  else if (s.hero.type === 'pastor' && T.L[0]) L.push([T.L[0].y, 20, () => gos(E, T.L[0])]);
  else if (s.hero.type === 'ocellaire' && T.L[0] && T.L[0].posat) {
    const e = es(s, T.L[0].to);
    if (e) L.push([TERRA, 20, () => marcat(E, e)]);
  } else if (s.hero.type === 'rei') for (const o of T.L) pues(E, o, L);
  else if (s.hero.type === 'gargola') for (const o of T.L) raig(E, o, L);
  else if (s.hero.type === 'astrologa') {
    L.push([TERRA, 20, () => orbites(E)]);
    T.L.forEach((p, i) => p.x === undefined || L.push([p.y, 20, () => astre(E, p, i)]));
  } else if (s.hero.type === 'cuinera') for (const p of T.L) L.push([p.t < 0.5 ? 1e6 : p.y, 20, () => plat(E, p)]);
  else if (s.hero.type === 'titellaire') for (const p of T.L) L.push([p.y, 20, () => titella(E, p)]);
  else if (s.hero.type === 'barrinaire') for (const v of T.L) L.push([v.y, 20, () => veta(E, v)]);
  else if (s.hero.type === 'hivernera') {
    L.push([TERRA, 20, () => gebrada(E)]);
    for (const e of s.foes) if (e.gebre && !e.dead) L.push([e.y + 0.5, 20, () => glacada(E, e)]);
  } else if (s.hero.type === 'dalla' && T.volta) L.push([TERRA, 20, () => solc(E, T.volta)], [s.hero.y - 0.5, 20, () => segada(E, T.volta)]);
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

// Un plat de la Cuinera: surt de l'olla fent un arc i s'espera a terra, fumejant
const GUSTOS = ['#ff8a4a', '#7fe6b4', '#ff9ad4'];
function plat(E, p) {
  const { ctx } = E.v;
  const k = clamp(p.t / 0.5, 0, 1);
  const x = p.x0 + (p.x - p.x0) * k;
  const y = p.y0 - 24 * (1 - k) + (p.y - p.y0) * k;
  const z = 46 * 4 * k * (1 - k);
  const queda = clamp((TRETS.cuinera.q.viu - p.t) / 1.4, 0, 1);
  const col = GUSTOS[p.k];
  const t = ACC.calm ? 0 : E.time;
  ombra(ctx, x, k < 1 ? p.y0 + (p.y - p.y0) * k : p.y + 1, 9 * (0.5 + 0.5 * k));
  if (k >= 1) {
    ctx.strokeStyle = withAlpha(col, (0.55 + 0.2 * Math.sin(t * 3 + p.x)) * queda);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x, p.y + 1, 14, 6.6, 0, 0, TAU);
    ctx.stroke();
  }
  const bot = k < 1 ? 0 : Math.max(0, Math.sin(t * 2.6 + p.x)) * 1.6;
  drawSprite(ctx, `cuinera_x${p.k + 1}`, x, y - z - bot + (k < 1 ? 0 : 2), { res: E.res, scale: HEROI * (0.5 + 0.5 * k) * (0.6 + 0.4 * queda), rot: k < 1 ? (1 - k) * 0.7 : 0 });
  if (k < 1) return;
  // El fum que en puja, del color del gust
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.55 + i / 3) % 1;
    lluir(ctx, x + 3 * Math.sin(q * 6 + i * 2 + p.x), p.y - 11 - q * 15, 4.5 + 4 * q, col, 0.42 * (1 - q) * queda);
  }
  ctx.globalAlpha = 1;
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
  lluir(ctx, p.x, p.y - 14, 17, '#7dffa0', 0.34 * mor);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  drawSprite(ctx, (pas % 2 === 0) !== cop > 0.05 ? 'titellaire_x1' : 'titellaire_x2', p.x + p.d * cop * 5, p.y - bot + 1, { res: E.res, scale: HEROI, flip: p.d < 0, sy: Math.min(neix, 0.35 + 0.65 * mor), alpha: mor, lean: p.d * (0.05 + 0.28 * cop) });
}

// La veta: els cristalls rebenten el terra. Amb el cartutx plantat, un cercle que es tanca diu quan peta
function veta(E, v) {
  const { ctx } = E.v;
  const x = TRETS.barrinaire.q;
  const neix = surt(clamp(v.t / 0.4, 0, 1));
  const queda = v.m ? 1 : clamp((x.viu - v.t) / 1.2, 0, 1);
  const t = ACC.calm ? 0 : E.time;
  ctx.fillStyle = 'rgba(20,8,14,0.5)';
  ctx.beginPath();
  ctx.ellipse(v.x, v.y, 15 * neix, 6.4 * neix, 0, 0, TAU);
  ctx.fill();
  if (v.m) {
    const k = clamp(v.m / x.metxa, 0, 1);
    const r = x.r * E.s.st.area;
    ctx.strokeStyle = withAlpha('#ff8a9a', 0.75);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(v.x, v.y, r, r * 0.92, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#ffe0a0', 0.8);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(v.x, v.y, 10 + (r - 10) * k, (10 + (r - 10) * k) * 0.92, 0, 0, TAU);
    ctx.stroke();
  } else {
    ctx.strokeStyle = withAlpha('#ff9aaa', (0.55 + 0.2 * Math.sin(t * 3 + v.x)) * queda);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(v.x, v.y + 1, 18, 8.2, 0, 0, TAU);
    ctx.stroke();
  }
  const infla = v.m ? 0.05 * Math.sin((x.metxa - v.m) * 22) : 0;
  drawSprite(ctx, v.m ? 'barrinaire_x2' : 'barrinaire_x1', v.x, v.y + 3, { res: E.res, scale: HEROI, sx: neix * (1 + infla), sy: neix * queda * (1 - infla) });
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

// Les aspes: les quatre d'un molí, al darrere del Moliner. Com més estona quiet, més grosses i més de pressa
function aspes(E, g, n) {
  const { ctx } = E.v;
  const { hero: h } = E.s;
  const cx = h.x;
  const cy = h.y - 7;
  const a = clamp(n * 3, 0, 1);
  const m = g.r / 40;
  // Fins on arriben, a terra
  ctx.strokeStyle = withAlpha('#ffe6b0', 0.34 * a);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, h.y - 2, g.r, g.r * 0.92, 0, 0, TAU);
  ctx.stroke();
  const cua = !ACC.calm && n > 0.45 ? 2 : 0;
  for (let i = 0; i < 4; i++) {
    const an = g.a + (i * TAU) / 4;
    for (let j = cua; j >= 0; j--) drawSprite(ctx, 'moliner_x1', cx, cy, { res: E.res, scale: m, rot: an - j * 0.17, alpha: a * (j ? 0.2 / j : 0.96) });
    if (n > 0.3) PZ.arc(ctx, cx, cy, g.r * 0.95, g.r * 0.95, an - Math.PI / 2 - 0.16 - 0.7 * n, an - Math.PI / 2 - 0.12, 2.6, undefined, '#fff2d0', 0.55 * n, i, { tinta: 0.25, clar: null });
  }
}

// El gos: galopa amb dos dibuixos; quan no té feina, s'està dret i respira
function gos(E, g) {
  const { ctx } = E.v;
  const c = E.gos || (E.gos = { x: g.x, y: g.y, q: 0, v: 0 });
  const m = Math.hypot(g.x - c.x, g.y - c.y);
  if (m < 40) c.q += m;
  c.v += ((m > 0.12 ? 1 : 0) - c.v) * 0.25;
  [c.x, c.y] = [g.x, g.y];
  const corre = c.v > 0.3;
  const k = c.q * 0.07;
  const bot = corre && !ACC.calm ? Math.abs(Math.sin(k * Math.PI)) * 2.6 : 0;
  ombra(ctx, g.x, g.y, 11);
  drawSprite(ctx, corre && Math.floor(k) % 2 === 0 ? 'pastor_x1' : 'pastor_x2', g.x, g.y - bot + 1, { res: E.res, scale: HEROI, flip: g.d < 0, sy: corre || ACC.calm ? 1 : 1 + 0.025 * Math.sin(E.time * 4), lean: corre ? 0.05 * g.d : 0 });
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
  } else if (h.type === 'teixidora') lligats(E);
  else if (h.type === 'bus') for (const b of T.L) bombolla(E, b);
  else if (h.type === 'ocellaire' && T.L[0]) ocell(E, T.L[0]);
  else if (h.type === 'astrologa') for (const f of T.focs) estel(E, f);
  else if (h.type === 'cuinera' && T.gust) tast(E, T.gust);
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

// El fil: va d'un lligat a l'altre, fluix i penjant, amb un llaç a cada un. S'esfilagarsa quan és a punt de desfer-se
function lligats(E) {
  const { ctx } = E.v;
  const { s } = E;
  const T = s.tret;
  const L = T.L.map((id) => es(s, id)).filter(Boolean);
  if (L.length < 2) return;
  const a = clamp(T.n / 0.7, 0, 1) * clamp((TRETS.teixidora.q.dura - T.n) * 5, 0.2, 1);
  // Del que és més a l'esquerra cap a la dreta: així el fil no fa creus
  L.sort((p, q) => p.x - q.x);
  const P = L.map((e) => [e.x, e.y - alt(e) * 0.5]);
  const fila = () => {
    ctx.beginPath();
    ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1];
      const [x1, y1] = P[i];
      const d = Math.hypot(x1 - x0, y1 - y0);
      const cau = 5 + d * 0.2 + (ACC.calm ? 0 : 1.6 * Math.sin(E.time * 3 + i * 1.9));
      ctx.bezierCurveTo(x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.1 + cau, x0 + (x1 - x0) * 0.75, y0 + (y1 - y0) * 0.9 + cau, x1, y1);
    }
    ctx.stroke();
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = `rgba(40,10,24,${0.75 * a})`;
  ctx.lineWidth = 2.7;
  fila();
  ctx.strokeStyle = withAlpha('#ff86a8', 0.95 * a);
  ctx.lineWidth = 1.35;
  fila();
  L.forEach((e, i) => centrat(E, 'teixidora_x1', P[i][0], P[i][1], { scale: HEROI * (e.boss || FOES[e.type].elit ? 1.15 : 0.8) * surt(clamp((TRETS.teixidora.q.dura - T.n) * 4, 0, 1)), alpha: a, rot: ACC.calm ? 0 : 0.12 * Math.sin(E.time * 3 + i) }));
}

// Una bombolla: vidre prim amb la vora encesa i dues llunes de llum. Amb algú a dins, és tan grossa com ell
function bombolla(E, b) {
  const { ctx } = E.v;
  const e = es(E.s, b.e);
  const t = ACC.calm ? 0 : E.time;
  const neix = surt(clamp(b.t / 0.25, 0, 1));
  const r = e ? Math.max(9, alt(e) * 0.6 + 2) : 7.4 * b.m * neix;
  const x = b.x;
  const y = e ? e.y - alt(e) * 0.48 + Math.sin(t * 3 + b.m * 20) * 0.8 : b.y - 10 + Math.sin(t * 2.6 + b.m * 20) * 1.6;
  const w = 0.045 * Math.sin(t * 5 + b.m * 30);
  if (!e) ombra(ctx, x, b.y, r * 0.8, 0.26);
  const g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(190,255,246,0.04)');
  g.addColorStop(0.72, 'rgba(120,230,220,0.14)');
  g.addColorStop(1, 'rgba(120,235,225,0.5)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * (1 + w), r * (1 - w), 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,34,40,0.6)';
  ctx.lineWidth = 2.1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,255,246,0.92)';
  ctx.lineWidth = 0.95;
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = Math.max(1, r * 0.13);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.7, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.7, r * 0.07);
  ctx.beginPath();
  ctx.arc(x, y, r * 0.74, 0.25, 0.75);
  ctx.stroke();
}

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

// El gust que li dura: cada plat, petit, damunt del cap, amb un cercle que es buida
function tast(E, G) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const L = [0, 2].filter((i) => G[i] > 0);
  L.forEach((i, j) => {
    const k = clamp(G[i] / TRETS.cuinera.q.dura, 0, 1);
    const x = h.x + (j - (L.length - 1) / 2) * 18;
    const y = h.y - 48 + (ACC.calm ? 0 : Math.sin(E.time * 2.4 + i) * 0.8);
    centrat(E, `cuinera_x${i + 1}`, x, y, { scale: HEROI * 0.46 });
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,8,14,0.7)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(GUSTOS[i], 0.95);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + TAU * k);
    ctx.stroke();
  });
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
  else if (h.type === 'escura') {
    for (const p of s.pools) if (p.k === 'sutge') lamp(p.x, p.y - 6, p.r * 1.25, '#ffb45a', 0.42 * Math.min(1, p.life * 1.7)); // enmig del fum, els que hi són es veuen
  } else if (h.type === 'moliner') lamp(h.x, h.y - 14, 40 + 34 * T.n, '#ffd890', 0.16 + 0.3 * T.n);
  else if (h.type === 'pastor' && T.L[0]) lamp(T.L[0].x, T.L[0].y - 8, 34, '#ffc860', 0.45);
  else if (h.type === 'bus') for (const b of T.L) lamp(b.x, b.y - 9, 26, '#8ff0e4', 0.4);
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
  } else if (h.type === 'cuinera') {
    for (const p of T.L) lamp(p.x, p.y - 6, 30, GUSTOS[p.k], 0.45);
    if (T.gust && T.gust[0] > 0) lamp(h.x, h.y - 14, 50, '#ff8a4a', 0.35);
  } else if (h.type === 'titellaire') for (const p of T.L) lamp(p.x, p.y - 14, 30, '#8dffa8', 0.42);
  else if (h.type === 'barrinaire') for (const v of T.L) lamp(v.x, v.y - 8, v.m ? 50 : 36, v.m ? '#ffb070' : '#ff7a90', 0.55);
  else if (h.type === 'hivernera') lamp(h.x, h.y - 16, 58, '#a8e4ff', 0.34);
  else if (h.type === 'vibria') {
    lamp(h.x + 5 * Math.cos(h.dir), h.y - 20, 36 + 12 * clamp(T.t / TRETS.vibria.q.cd, 0, 1), '#ff8a3a', 0.2 + 0.2 * clamp(T.t / TRETS.vibria.q.cd, 0, 1));
    if (T.ale) {
      const l = llargada(E, T.ale);
      for (const k of [0.35, 0.8]) lamp(h.x + Math.cos(T.ale.a) * l * k, h.y - 8 + Math.sin(T.ale.a) * l * k, 40 + 40 * k + noise1(time * 9, 4) * 5, '#ff8a3a', 0.6);
    }
  } else if (h.type === 'dalla') {
    if (T.volta) lamp(h.x, h.y - 6, TRETS.dalla.q.r * s.st.area * 1.1, '#5cffb0', 0.4);
    if (T.n) lamp(h.x, h.y - 24, 30 + 12 * (T.n / TRETS.dalla.q.max[T.rang]), '#5cffb0', 0.3);
    for (const a of T.L) lamp(a.x, a.y - 8, 24, '#5cffb0', 0.42);
  }
}

// ----- El que passa -----

const DISCRETS = ['pessic', 'banya', 'brota', 'aspes', 'mossega', 'presa', 'pica', 'lladra', 'titella', 'gebre', 'cau', 'anima']; // passen tan sovint que l'anell del tret no s'encén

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
    case 'sutge':
      anell(ev.x, ev.y - 3, 8, ev.r, '#ffb45a', 0.34, 2.2, true);
      if (poc) {
        FX.dust(fx, ev.x, ev.y, 12, '#2c2736', 150);
        FX.sparks(fx, ev.x, ev.y - 8, 8, '#ffc070', 130);
      }
      FX.shake(fx, 0.8);
      so('bufada', 0.2);
      break;
    case 'aspes':
      if (ev.n && poc) FX.dust(fx, ev.x, ev.y, 3, '#c8b898', 60 + 60 * ev.k);
      so('molinet', 0.36);
      break;
    case 'lladra':
      so('lladruc', 0.3);
      break;
    case 'porta':
      anell(ev.x, ev.y - 6, 5, 24, '#ffe08a', 0.3, 2, true);
      FX.sparks(fx, ev.x, ev.y - 6, 8, '#fff0b0', 90);
      so('lladruc', 0.3);
      break;
    case 'mossega':
      if (poc) FX.sparks(fx, ev.x, ev.y - 9, 5, '#fff2d8', 130, ev.d > 0 ? 0 : Math.PI, 1.6);
      so('queixal', 0.14);
      break;
    case 'lliga':
      if (poc) for (const [x, y] of ev.L) FX.sparks(fx, x, y - 12, 3, '#ffc0d0', 60);
      so('lligam', 0.2);
      break;
    case 'bombolles':
      anell(ev.x, ev.y - 6, 6, 26, '#a8fff0', 0.32, 1.8, true);
      so('bub', 0.2);
      break;
    case 'presa':
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 4, '#d8fff8', 60);
      A.play('bub', { n: 1 }, 0.1);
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
    case 'plat':
      if (poc) FX.sparks(fx, ev.x, ev.y - 30, 8, '#ffc86a', 100, -Math.PI / 2, 1.8);
      so('vessa', 0.3);
      break;
    case 'menja_plat':
      anell(ev.x, ev.y - 6, 6, 34, GUSTOS[ev.k], 0.36, 2.6, true);
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 12, GUSTOS[ev.k], 130);
      so('mossegada', 0.2);
      break;
    case 'aixeca':
      anell(ev.x, ev.y - 3, 14, 5, '#8dffa8', 0.32, 1.8, true);
      if (poc) FX.dust(fx, ev.x, ev.y, 5, '#6a7a6e', 46);
      so('fusta', 0.22);
      break;
    case 'titella':
      if (poc) FX.sparks(fx, ev.x, ev.y - 10, 3, '#eafff0', 110, ev.d > 0 ? 0 : Math.PI, 1.4);
      A.play('tac', undefined, 0.12);
      break;
    case 'cau':
      if (poc) FX.chips(fx, ev.x, ev.y - 6, 4, '#e8e0cc', 60);
      so('fusta', 0.3);
      break;
    case 'veta':
      if (poc) FX.chips(fx, ev.x, ev.y - 4, 6, '#ff7a90', 90);
      FX.dust(fx, ev.x, ev.y, 6, '#6a5560', 60);
      so('roca', 0.3);
      break;
    case 'cartutx':
      if (poc) FX.sparks(fx, ev.x + 4, ev.y - 20, 8, '#ffe08a', 80);
      so('metxa', 0.2);
      break;
    case 'filo':
      if (poc) FX.chips(fx, ev.x, ev.y - 8, 12, '#ff5a78', 190);
      A.play('coin', undefined, 0.1);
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
