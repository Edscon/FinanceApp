// eixam-indrets-dibuix.js — L'Eixam: com es veuen i com sonen els llocs del camp i les coses que cauen (les regles, a eixam-indrets.js).
//
// Cada lloc té un color i un cercle pintat a terra, que s'omple mentre l'heroi s'hi està. La peça queda al fons del cercle, i quan ja s'ha fet servir
// canvia de dibuix. Les coses que cauen porten la seva llum, i la que s'acaba de recollir es nota a tot el camp: una ona, el fred o el foc als peus.
import { INK, PAL, drawSprite, withAlpha } from './art.js';
import { T, tr, num } from './i18n.js';
import { icon } from './icons.js';
import { noise1 } from './ink.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import { INDRETS, CAIGUDES, aturat, enfuriat } from './eixam-indrets.js';
import { cosa, damuntCap, esVeu, flama, lluir, retol } from './eixam-dibuix.js';
import * as OR from './eixam-or.js';
import { CALMA } from './eixam-dades.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const RND = Math.random;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - k) ** 3;

// dibuix: [sencer, quan ja s'ha fet servir]. alt: fins on arriba la peça, des de peu de pedra. llum: d'on li surt la claror, a quina alçada i de quina mida
const PECA = {
  altar: { dibuix: ['lloc_altar', 'lloc_altar_buit'], color: '#8fd0ff', alt: 40, llum: [29, 17] },
  gran: { dibuix: ['lloc_gran', 'lloc_gran_buit'], color: '#c99bff', alt: 56, llum: [40, 26] },
  pedra: { dibuix: ['lloc_pedra', 'lloc_pedra_muda'], color: '#ff9a5a', alt: 48, llum: [17, 15] },
  idol: { dibuix: ['lloc_idol', 'lloc_idol_ple'], color: '#ffd35e', alt: 42, llum: [15, 15] },
};
const COLOR = { esclat: '#ffe08a', temps: '#a9e2ff', furia: '#ff8248', iman: '#5fe3c8' };
export const colorDe = (k) => (PECA[k] ? PECA[k].color : COLOR[k]);
const PROP = 92; // a partir d'aquí es llegeix què és

// fred, foc: com de lluny va el temps aturat i la fúria, de 0 a 1. toc: fins on havia arribat cada cercle l'última vegada que ha sonat. vists: els que ja
// han sortit
export const nou = () => ({ indrets: { fred: 0, foc: 0, toc: new Map(), vists: new Set() } });

// ---------- El cercle i la peça ----------

// Les marques de cada mena de lloc, repartides pel cercle: pètals als altars, dents a la pedra i monedes a l'ídol
function marques(ctx, k, x, y, r, gir, color, a) {
  const n = { altar: 5, gran: 9, pedra: 12, idol: 7 }[k];
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const an = gir + (i * TAU) / n;
    const c = Math.cos(an);
    const s = Math.sin(an);
    const p = (d, l) => [x + c * (r + d) - s * l, y + s * (r + d) + c * l];
    if (k === 'idol') {
      const [px, py] = p(0, 0);
      ctx.moveTo(px + 1.9, py);
      ctx.arc(px, py, 1.9, 0, TAU);
    } else if (k === 'pedra') {
      ctx.moveTo(...p(1.4, -1.7));
      ctx.lineTo(...p(-4.4, 0));
      ctx.lineTo(...p(1.4, 1.7));
      ctx.closePath();
    } else {
      ctx.moveTo(...p(-3.4, 0));
      ctx.quadraticCurveTo(...p(0, -2.6), ...p(3.8, 0));
      ctx.quadraticCurveTo(...p(0, 2.6), ...p(-3.4, 0));
      ctx.closePath();
    }
  }
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = withAlpha(INK, 0.6 * a);
  ctx.stroke();
  ctx.fillStyle = withAlpha(color, a);
  ctx.fill();
}

// Els cercles, a terra: el d'un lloc que encara es pot fer servir s'omple mentre l'heroi hi és a dins, i el del que ja s'ha fet servir s'obre i s'esborra
export function cercles(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  for (const l of s.indrets.L) {
    const d = INDRETS[l.k];
    if (Math.abs(l.x - E.cam.x) > E.w + d.r + 8 || Math.abs(l.y - E.cam.y) > E.h + d.r + 60) continue;
    const { color } = PECA[l.k];
    const t = s.t - l.t;
    const neix = l.fet ? 1 : clamp(t / 0.6, 0, 1);
    const a = l.fet ? clamp(1 - t / 0.45, 0, 1) : neix;
    if (a <= 0.01) continue;
    const viu = l.dins ? 1 : 0;
    const r = d.r * (l.fet ? 1 + 0.55 * surt(1 - a) : 0.7 + 0.3 * surt(neix));
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, 0, TAU);
    ctx.fillStyle = withAlpha(color, a * (0.07 + 0.06 * viu + 0.2 * l.c));
    ctx.fill();
    // El traç: tres pinzellades que gairebé es toquen
    const id = l.id * 3.7;
    for (let i = 0; i < 3; i++) {
      const a0 = id + (i * TAU) / 3;
      PZ.arc(ctx, l.x, l.y, r, r, a0, a0 + (TAU / 3) * 0.97, l.k === 'gran' ? 1.9 : 1.6, PZ.FULLA, color, a * (0.5 + 0.35 * viu), id + i, { tinta: 0.5, clar: null, vora: 0.8, tremola: 0.12 });
    }
    const gir = id + (ACC.calm ? 0 : time * (0.1 + 0.5 * viu));
    marques(ctx, l.k, l.x, l.y, r * 0.8, gir, color, a * (0.4 + 0.45 * viu));
    if (l.fet || l.c <= 0) continue;
    // El que ja s'ha carregat
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * l.c);
    ctx.strokeStyle = withAlpha(INK, 0.7);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  calmes(E);
}

// Al voltant de cada tranquil, fins on l'heroi s'hi pot acostar sense atacar-lo: una ratlla fina, que s'encén quan hi entra
function calmes(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  for (const e of s.foes) {
    if (!e.calm || e.dead) continue;
    const D = hyp(e.x - s.hero.x, e.y - s.hero.y);
    const a = clamp((CALMA.veu + 20 - D) / 40, 0, 1);
    if (a <= 0) continue;
    const viu = D < CALMA.r;
    ctx.save();
    ctx.strokeStyle = withAlpha(viu ? '#ff9a7a' : '#d8e6c4', a * (viu ? 0.85 : 0.5));
    ctx.lineWidth = viu ? 1.7 : 1.2;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = ACC.calm ? 0 : -time * 5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, CALMA.r, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

// La peça. En sortir, s'aixeca de terra; mentre es carrega, tremola
function peca(E, l) {
  const { ctx } = E.v;
  const { s, time } = E;
  const q = PECA[l.k];
  const y = l.y + INDRETS[l.k].y;
  const t = s.t - l.t;
  const k = l.fet ? 1 : clamp(t / 0.55, 0, 1);
  const gastat = l.fet && !l.qui;
  const bot = l.fet && t < 0.3 && !ACC.calm ? Math.sin((t / 0.3) * Math.PI) * 0.09 : 0;
  const x = l.x + (l.dins && l.c > 0 && !ACC.calm ? noise1(time * 31, l.id) * 0.5 * l.c : 0);
  drawSprite(ctx, q.dibuix[gastat ? 1 : 0], x, y, { res: E.res, sx: 1 - bot * 0.6, sy: Math.max(0.03, surt(k)) * (1 + bot) });
}

// Què s'ha de posar entre els personatges, de darrere cap endavant
export function ordena(E, L, dins) {
  const { s } = E;
  for (const l of s.indrets.L) {
    const y = l.y + INDRETS[l.k].y;
    if (dins(l, 70)) L.push([y + 1, 20, () => peca(E, l)]);
  }
  if (E.indrets.foc > 0.02) {
    L.push([s.hero.y - 0.1, 20, () => foc(E, 0)]);
    L.push([s.hero.y + 0.1, 20, () => foc(E, 1)]);
  }
}
export function ombres(E, dins, polsim) {
  for (const l of E.s.indrets.L) if (dins(l, 70)) polsim(l.x, l.y + INDRETS[l.k].y + 1, INDRETS[l.k].dur + 3);
}

// La claror que fan, per al full de la llum
export function llum(E, lamp) {
  const { s, time } = E;
  for (const l of s.indrets.L) {
    const q = PECA[l.k];
    if (l.fet && !l.qui) lamp(l.x, l.y - 6, 40, '#8f98b0', 0.3);
    else lamp(l.x, l.y - 6, INDRETS[l.k].r * 2.5 + 20 * l.c + noise1(time * 3.1, l.id) * 3, q.color, 0.55 + 0.4 * l.c);
  }
  for (const p of s.picks) if (COLOR[p.k]) lamp(p.x, p.y - 4, 46, COLOR[p.k], 0.75 * minva(p));
  const o = s.indrets.ona;
  if (o) lamp(o.x, o.y, 60 + o.r * 1.25, COLOR.esclat, 0.8 * (1 - o.r / CAIGUDES.esclat.r));
  if (E.indrets.foc > 0.02) lamp(s.hero.x, s.hero.y - 8, 74 + noise1(time * 7, 3) * 5, COLOR.furia, 0.6 * E.indrets.foc);
}

// Per sobre de tot: les llums de les peces i les guspires que hi pugen mentre es carreguen; i l'ona de l'esclat
export function sobre(E, dins) {
  const { ctx } = E.v;
  const { s, time } = E;
  ctx.globalCompositeOperation = 'lighter';
  for (const l of s.indrets.L) {
    if ((l.fet && !l.qui) || !dins(l, 70) || s.t - l.t < 0.3) continue;
    const q = PECA[l.k];
    const y = l.y + INDRETS[l.k].y - q.llum[0];
    const crida = l.qui ? 0.35 + 0.25 * Math.sin(time * 6) * (ACC.calm ? 0 : 1) : 0;
    lluir(ctx, l.x, y, q.llum[1] * (1 + 0.5 * l.c) + noise1(time * 4, l.id) * 1.2, q.color, 0.42 + 0.4 * l.c * (l.fet ? 0 : 1) + crida);
    if (!l.dins || l.fet) continue;
    for (let i = 0; i < 9; i++) {
      const v = ACC.calm ? i / 9 : (time * 0.85 + i / 9) % 1;
      const an = l.id + i * 2.4 + v * 1.6;
      const r = INDRETS[l.k].r * (1 - v) ** 0.8;
      lluir(ctx, l.x + Math.cos(an) * r, l.y + Math.sin(an) * r + (y - l.y) * v * v, 3.4 + 2.2 * v, q.color, 0.95 * Math.sin(Math.PI * v) * (0.4 + 0.6 * l.c));
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const o = s.indrets.ona;
  if (o && o.r > 4) {
    const k = o.r / CAIGUDES.esclat.r;
    PZ.anell(ctx, o.x, o.y - 5, o.r, 0.72 * k, COLOR.esclat, 14, 3, true, 0.95);
    PZ.anell(ctx, o.x, o.y - 5, o.r * 0.84, 0.3 + 0.6 * k, '#ff9a4a', 8, 9, true, 0.8);
  }
}

// ---------- Què és cada lloc ----------

// El nom i què fa, a sobre del que l'heroi té més a prop
export function plaques(E) {
  const { ctx, cv, u } = E.v;
  const { s, cam, S } = E;
  const h = s.hero;
  const lluny = (l) => hyp(l.x - h.x, l.y - h.y);
  let l = null;
  for (const o of s.indrets.L) if (!o.fet && (!l || lluny(o) < lluny(l))) l = o;
  if (l) {
    const a = clamp((PROP - lluny(l)) / 22, 0, 1) * clamp((s.t - l.t) * 2 - 0.6, 0, 1);
    if (a <= 0.02 || !esVeu(E, l.x, l.y - 20) || damuntCap(E, l.x, l.y - 52)) return;
    const d = INDRETS[l.k];
    const q = PECA[l.k];
    const nom = tr(d.name);
    const text = descDe(l.k);
    const m = 9 * Math.min(1.25, ACC.text);
    ctx.font = '11.5px "Rebot Tinta", sans-serif';
    const w0 = ctx.measureText(nom).width;
    ctx.font = `600 ${m}px "Rebot Text", sans-serif`;
    const max = (cv.width - 16 * u) / S;
    const w1 = ctx.measureText(text).width;
    const esc = Math.min(1, (max - 14) / w1);
    const w = Math.max(w0, w1 * esc) + 14;
    const alt = 13 + m * 1.35;
    // Sempre sencera dins de la pantalla i per sota del marcador
    const x = clamp(l.x - w / 2, cam.x + (8 * u - E.ox) / S, cam.x + (cv.width - 8 * u - E.ox) / S - w);
    const y = Math.max(l.y + d.y - q.alt - alt - 3, cam.y + (62 * u - E.oy) / S);
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.roundRect(x, y, w, alt, 5);
    ctx.fillStyle = 'rgba(20,18,26,0.88)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = withAlpha(q.color, 0.8);
    ctx.stroke();
    retol(ctx, nom, x + w / 2, y + 7.6, 11.5, q.color);
    retol(ctx, text, x + w / 2, y + 13 + m * 0.5, m * esc, PAL.pale, 'center', 'Rebot Text');
    ctx.globalAlpha = 1;
  }
}
const cent = (n) => num(Math.round(n * 100));
// El que canvien n ídols
const canvis = (n) => ({ hp: cent(INDRETS.idol.hp * n), or: cent(INDRETS.idol.or * n), xp: cent(INDRETS.idol.xp * n) });
export const descDe = (k) => T(INDRETS[k].desc, k === 'idol' ? canvis(1) : undefined);

// La fletxa de la vora: cap al lloc de més a prop que encara es pugui fer servir
export function fletxes(E, L) {
  const { s } = E;
  if (s.boss) return;
  let bo = null;
  let lluny = 1e9;
  for (const l of s.indrets.L) {
    const D = hyp(l.x - s.hero.x, l.y - s.hero.y);
    if (!l.fet && D < lluny) (bo = l), (lluny = D);
  }
  if (bo) L.push([bo.x, bo.y - 14, INDRETS[bo.k].icon, PECA[bo.k].color]);
}

// El primer cop que se'n té un a prop: com funcionen. Surt fins que se n'ha fet servir un
export function pista(E) {
  const { s } = E;
  const P = E.save.pistes;
  if (P.indret) return '';
  const l = s.indrets.L.find((o) => !o.fet && hyp(o.x - s.hero.x, o.y - s.hero.y) < PROP + 20);
  return l ? 'Queda’t dins del cercle\nfins que s’ompli' : '';
}

// ---------- Les coses que cauen ----------

// Els últims segons s'esvaeixen i tornen, cada cop més de pressa: se'n van
const minva = (p) => (p.life > 5 ? 1 : ACC.calm ? 0.35 + 0.13 * p.life : 0.62 + 0.38 * Math.cos((5 - p.life) ** 1.5 * 3.1)) * Math.min(1, p.life * 2);
export const esCaiguda = (p) => !!COLOR[p.k];
export function caiguda(E, p) {
  const { ctx } = E.v;
  const pop = Math.min(1, p.t * 4);
  const a = p.life == null ? 1 : minva(p);
  const y = p.y - 9 - (ACC.calm ? 0 : Math.sin(E.time * 2.6 + p.x) * 1.8) - Math.max(0, 1 - p.t * 3) * 12;
  const c = COLOR[p.k];
  const v = ACC.calm ? 0.3 : (E.time * 0.7 + p.x * 0.1) % 1;
  PZ.anell(ctx, p.x, p.y, 7 + 9 * v, v, c, 1.8, p.x * 0.3, true, 0.9 * a);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, p.x, y, 22, c, 0.75 * a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  cosa(E, CAIGUDES[p.k].icon, p.x, y, 20.5 * (pop + 0.3 * Math.sin(pop * Math.PI)), 0, 1, 1, a);
}

// La fúria: foc al voltant dels peus. Es pinta en dos cops, el de darrere i el de davant de l'heroi
function foc(E, davant) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const k = E.indrets.foc;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU + 0.35;
    if ((Math.sin(an) > 0.05) !== !!davant) continue;
    flama(E, h.x + Math.cos(an) * 9.5, h.y + Math.sin(an) * 4.4 + 1, (6.5 + 2.6 * Math.sin(i * 2.7)) * k, i * 5 + 1);
  }
  if (!davant) temps(ctx, h, 14.5, (s.indrets.furia - s.t) / CAIGUDES.furia.T, COLOR.furia, k);
}
// El que queda d'una cosa que dura: un cercle als peus que es va buidant
function temps(ctx, h, r, k, color, a) {
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(h.x, h.y, r, r * 0.47, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1));
  ctx.strokeStyle = withAlpha(color, 0.9 * a);
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}
export function peus(E) {
  const { s } = E;
  if (aturat(s)) temps(E.v.ctx, s.hero, 18, (s.indrets.atur - s.t) / CAIGUDES.temps.T, COLOR.temps, E.indrets.fred);
}

// Mentre el temps està aturat, tot el camp es refreda; mentre dura la fúria, la vora de la pantalla crema una mica
export function tenyeix(E) {
  const { ctx, cv } = E.v;
  const { fred, foc: f } = E.indrets;
  if (fred > 0.01) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = withAlpha('#8fb8ee', 0.5 * fred);
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = withAlpha('#2a4a78', 0.3 * fred);
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (f > 0.01) {
    const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.3, cv.width / 2, cv.height / 2, cv.height * 0.64);
    g.addColorStop(0, 'rgba(255,110,40,0)');
    g.addColorStop(1, `rgba(255,110,40,${0.26 * f})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
  }
}

// Els ídols que ja s'han tocat, al marcador: (x, y) és on acaba el que hi ha a la seva dreta
export function idols(E, x, y) {
  const { ctx, u } = E.v;
  const q = 14 * u;
  for (let i = 0; i < E.s.indrets.idols; i++) ctx.drawImage(icon('idol', Math.round(q)), x - q - i * q * 0.8, y - q / 2, q, q);
}

// ---------- Què passa ----------

export function avanca(E, dt) {
  const { s, fx, indrets: q } = E;
  q.fred += ((aturat(s) ? 1 : 0) - q.fred) * Math.min(1, dt * 7);
  q.foc += ((enfuriat(s) ? 1 : 0) - q.foc) * Math.min(1, dt * 6);
  for (const l of s.indrets.L) {
    if (!q.vists.has(l.id)) {
      q.vists.add(l.id);
      const t = s.t - l.t;
      if (!l.fet && t < 0.3 && esVeu(E, l.x, l.y)) {
        // Surt de terra davant dels ulls
        FX.dust(fx, l.x, l.y - 6, 12, '#6a6072', 70);
        FX.chips(fx, l.x, l.y - 6, 7, '#4a4652', 90);
        A.play('indret_surt', undefined, 0.4);
      }
    }
    // Una nota a cada quart de volta, cada cop més amunt
    const n = l.fet ? 0 : Math.floor(l.c * 5);
    if (n > (q.toc.get(l.id) || 0)) A.play('carrega', { k: n, m: l.k }, 0.05);
    q.toc.set(l.id, n);
  }
}

// Un fet dels llocs o de les coses que cauen. Retorna si era seu
export function senyal(E, ev, { avisa, anell }) {
  const { s, fx, save } = E;
  const h = s.hero;
  switch (ev.t) {
    case 'cercle':
      A.play('cercle', { m: ev.k }, 0.5);
      return true;
    case 'indret': {
      const d = INDRETS[ev.k];
      const { color } = PECA[ev.k];
      const y = ev.y + d.y;
      const P = save.pistes || (save.pistes = {});
      if (!P.indret) (P.indret = 1), (E.desar = true);
      if (ev.k === 'pedra') {
        const n = s.indrets.L.find((l) => l.id === ev.id);
        const forts = n && n.qui ? n.qui.length : 1;
        avisa({ text: 'La pedra crida', sub: forts > 1 ? T('Venç els {n} forts i et deixarà un cofre', { n: forts }) : 'Venç el fort i et deixarà un cofre', icones: ['crida'], color, dur: 2.2 });
        anell(ev.x, ev.y, 110, d.r, color, 0.6, 4, true);
        FX.chips(fx, ev.x, y - 10, 10, '#4a4652', 120);
        FX.shake(fx, 3);
        A.play('crida');
        A.buzz([30, 40, 60]);
        return true;
      }
      anell(ev.x, ev.y, d.r * 0.7, d.r * 3, color, 0.6, 3.4, true);
      FX.sparks(fx, ev.x, y - PECA[ev.k].llum[0], ev.k === 'gran' ? 30 : 18, color, 130);
      if (ev.k === 'idol') {
        const n = s.indrets.idols;
        avisa({ text: n > 1 ? T('Avarícia ×{n}', { n }) : 'Avarícia', sub: T('Enemics +{hp} % de vida · or i punts +{or} %', canvis(n)), icones: ['idol'], color, dur: 2.8 });
        FX.sparks(fx, ev.x, y - 14, 16, PAL.gold, 150);
        OR.moneda(E, ev.x, y - 8, 6);
        FX.shake(fx, 2);
        A.play('avaricia');
        A.buzz([20, 30, 20, 30, 40]);
      } else {
        A.play('altar', { k: ev.k === 'gran' ? 1 : 0 });
        A.buzz(ev.k === 'gran' ? [15, 25, 45] : 18);
      }
      return true;
    }
    case 'calla':
      // Han caigut tots els que havia cridat: la pedra s'apaga i deixa el cofre
      anell(ev.x, ev.y + 8, 6, 56, PAL.gold, 0.6, 3, true);
      FX.sparks(fx, ev.x, ev.y + 8, 18, PAL.gold, 120);
      FX.dust(fx, ev.x, ev.y - 6, 8, '#6a6072', 50);
      FX.num(fx, ev.x, ev.y - 52, T('Ha callat'), '#ffd98a', 11);
      A.play('calla');
      return true;
    case 'deixa':
      FX.sparks(fx, ev.x, ev.y - 6, 8, COLOR[ev.k], 80);
      A.play('deixa', undefined, 0.2);
      return true;
    case 'recull': {
      if (!COLOR[ev.k] || ev.k === 'iman') return false;
      const c = COLOR[ev.k];
      const d = CAIGUDES[ev.k];
      const P = save.pistes || (save.pistes = {});
      if (!P[ev.k]) {
        // El primer cop, amb què fa; després, n'hi ha prou amb el nom
        P[ev.k] = 1;
        E.desar = true;
        avisa({ text: d.name, sub: d.desc, icones: [d.icon], color: c, dur: 2.2 });
      } else FX.num(fx, h.x, h.y - 42, tr(d.name), c, 13);
      if (ev.k === 'esclat') {
        FX.burst(fx, ev.x, ev.y - 6, 24, '#fff0c4', RND() * TAU, 0.2);
        FX.sparks(fx, ev.x, ev.y - 6, 26, c, 230);
        FX.shake(fx, 4);
        A.buzz([20, 20, 60]);
      } else if (ev.k === 'temps') {
        anell(ev.x, ev.y, 20, 250, c, 0.8, 4, true);
        A.buzz(40);
      } else {
        anell(ev.x, ev.y - 6, 40, 8, c, 0.35, 3, true);
        FX.sparks(fx, ev.x, ev.y - 6, 18, c, 150);
        A.buzz([15, 20, 15, 20, 30]);
      }
      A.play(ev.k);
      return true;
    }
    case 'furia_fi':
      FX.dust(fx, h.x, h.y - 4, 7, '#6a5048', 40);
      A.play('furia_fi');
      return true;
    default:
      return false;
  }
}
