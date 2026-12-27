// eixam-dibuix.js — L'Eixam: el que es veu. Rep l'estat de la partida (E) i el pinta; no en canvia res.
//
// Per capes: terra i llum · avisos de perill · ombres · personatges i artefactes, de darrere cap endavant · el que vola ·
// efectes · marcador. La càmera segueix l'heroi. Totes les mides són en unitats del camp, tret del marcador.
import { PAL, INK, sprite, drawSprite, peca, postura, passa, llumDe, withAlpha } from './art.js';
import { halo, noise1 } from './ink.js';
import { imatge, caixa } from './imatges.js';
import { icon } from './icons.js';
import { T, tr } from './i18n.js';
import { ACC } from './acces.js';
import { Q } from './qualitat.js';
import * as FX from './fx.js';
import { HEROES } from './data.js';
import { FOES, FANALS, PREMIS, FETS, TRETS, MERCAT, MENES, REACCIONS } from './eixam-dades.js';
import { R, CUA, roda, tretApunt, radiFum, anunci } from './eixam.js';
import { COSES, LLOCS, SOLAR, barri, solarDe, amaga, hash } from './eixam-camp.js';
import * as PZ from './pinzell.js';
import * as FE from './eixam-efectes.js';
import * as OR from './eixam-or.js';
import * as VI from './eixam-viatge.js';
import { pintaCara } from './cares.js';
import * as FD from './eixam-far-dibuix.js';
import * as IND from './eixam-indrets-dibuix.js';
import * as MCD from './eixam-minicaps-dibuix.js';
import * as VLD from './eixam-vila-dibuix.js';
import * as GDD from './eixam-geoda-dibuix.js';
import * as CPD from './eixam-caps-dibuix.js';
import * as FOD from './eixam-fosos-dibuix.js';
import * as UD from './eixam-ulti-dibuix.js';
import * as TXD from './eixam-trets-dibuix.js';
import { idDe, colorFos } from './eixam-fosos.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const AMPLE = 232; // unitats del camp que es veuen d'esquerra a dreta
const ESC = 0.83; // els dibuixos són els del mode de rebots, però més petits: aquí n'hi ha molts més
const COSA = 0.92; // i el que hi ha plantat al camp i els caps finals, no tant: així imposen
export const HEROI = ESC * 1.06; // la mida de l'heroi al camp
export const escala = (d) => (d.cap ? COSA : ESC) * (d.scale || 1);
const TROS = 256; // costat del terra que es repeteix
const FOC = '#ffb35a';
const VERI = '#b7e36a';
const ROSA = '#ff9ad8';
const BOIRA = '#4c6426'; // el verd de les espores del Pantà
const LLAC = 9; // la llum es pinta en un full tantes vegades més petit

// El que canvia amb la mida de la pantalla
// `suau`: es continua amb els dibuixos que ja hi ha fets
export function mida(E, suau = false) {
  const { v } = E;
  const W = v.cv.width;
  const H = v.cv.height;
  E.S = W / AMPLE;
  if (!suau || !E.res) E.res = Math.ceil(E.S * COSA * 2) / 2;
  E.w = AMPLE / 2;
  E.h = H / E.S / 2;
  if (!E.llac) E.llac = document.createElement('canvas');
  E.llac.width = Math.ceil(W / LLAC);
  E.llac.height = Math.ceil(H / LLAC);
  if (suau) return;
  foscos.clear();
  cuques.clear();
  glacats.clear();
  vidres.clear();
  FE.buida();
  VI.buida();
}

// La finestreta d'una mostra: els dibuixos del camp (res), en un full petit. w: mitja amplada del que es veu
export function midaMostra(E, w, res) {
  const { cv } = E.v;
  E.S = cv.width / w / 2;
  E.res = res;
  E.w = w;
  E.h = cv.height / E.S / 2;
  E.llac = document.createElement('canvas');
  E.llac.width = Math.ceil(cv.width / 5);
  E.llac.height = Math.ceil(cv.height / 5);
}
export const resolucio = (ample) => Math.ceil((ample / AMPLE) * COSA * 2) / 2;

// ---------- Ajudes ----------

// Un dibuix enfosquit, en quatre graons: així qui és lluny de la llum es veu, però de nit
const foscos = new Map();
const GRAONS = 4;
function fosc(nom, res, k) {
  const s = sprite(nom, res);
  if (!k) return s;
  const key = `${nom}|${res}|${k}`;
  let d = foscos.get(key);
  if (d && d.de === s.cv) return d;
  const cv = document.createElement('canvas');
  cv.width = s.cv.width;
  cv.height = s.cv.height;
  const c = cv.getContext('2d');
  c.drawImage(s.cv, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = `rgba(13,16,34,${(0.56 * k) / (GRAONS - 1)})`;
  c.fillRect(0, 0, cv.width, cv.height);
  d = { cv, de: s.cv, ox: s.ox, oy: s.oy, w: s.w, h: s.h };
  foscos.set(key, d);
  return d;
}

// Un enemic glaçat (blau, amb la llum que hi rellisca), fet d'or, o aturat pel rellotge (sense color, com una fotografia vella). de: 'gel', 'or' o 'atur'
const glacats = new Map();
const BANY = { gel: ['rgba(222,245,255,0.82)', 'rgba(134,205,246,0.66)', 'rgba(58,126,190,0.7)'], or: ['rgba(255,246,196,0.95)', 'rgba(242,184,58,0.86)', 'rgba(150,88,18,0.88)'] };
function quiet(nom, res, de) {
  const s = sprite(nom, res);
  const key = `${nom}|${res}|${de}`;
  let d = glacats.get(key);
  if (d && d.de === s.cv) return d;
  const cv = document.createElement('canvas');
  cv.width = s.cv.width;
  cv.height = s.cv.height;
  const c = cv.getContext('2d');
  c.drawImage(s.cv, 0, 0);
  if (BANY[de]) {
    c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(0, 0, cv.width * 0.45, cv.height);
    BANY[de].forEach((color, i) => g.addColorStop([0, 0.45, 1][i], color));
    c.fillStyle = g;
    c.fillRect(0, 0, cv.width, cv.height);
    if (de === 'or') {
      // El metall conserva les ombres del dibuix de sota
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = 0.6;
      c.drawImage(s.cv, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(s.cv, 0, 0);
    }
  } else {
    // «saturation» agafa la transparència del que hi ha a sota i també omple el buit: després es retalla amb el dibuix
    c.globalCompositeOperation = 'saturation';
    c.fillStyle = '#808080';
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(s.cv, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(214,190,140,0.24)';
    c.fillRect(0, 0, cv.width, cv.height);
  }
  d = { cv, de: s.cv, ox: s.ox, oy: s.oy, w: s.w, h: s.h };
  glacats.set(key, d);
  return d;
}
// Els vidres de glaç que surten als peus d'un enemic glaçat: es pinten un cop
const vidres = new Map();
function glac(E, v) {
  const k = Math.round(E.S * 2) / 2;
  const clau = `${v}|${k}`;
  let cv = vidres.get(clau);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = Math.ceil(30 * k);
  cv.height = Math.ceil(18 * k);
  const c = cv.getContext('2d');
  c.setTransform(k, 0, 0, k, 15 * k, 14 * k);
  const L = v ? [[-8.5, 0, -2.3, 6.5, 2.3], [7.5, -0.5, -0.95, 8.5, 2.7], [1.5, 1.6, -1.35, 5.5, 2]] : [[-7, -0.5, -2.05, 9, 2.7], [8.5, 0.3, -0.8, 6, 2.2], [-1.8, 1.6, -1.8, 5.5, 2]];
  L.forEach(([x, y, an, l, w], i) => PZ.punxa(c, x, y, an, l, w, '#9fdcff', 0.96, i + v * 5));
  vidres.set(clau, cv);
  return cv;
}

export function lluir(ctx, x, y, r, color, a) {
  if (a <= 0.01) return;
  ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(halo(color, 0.35, 0.35), x - r, y - r, r * 2, r * 2);
}

// Una icona pintada com a cosa del camp: `s` unitats de costat, amb el centre a (x, y)
export function cosa(E, nom, x, y, s, rot = 0, sx = 1, sy = 1, alpha = 1) {
  const { ctx } = E.v;
  const im = icon(nom, Math.round((s * E.S) / 6) * 6);
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(sx, sy);
  ctx.globalAlpha *= alpha;
  ctx.drawImage(im, -s / 2, -s / 2, s, s);
  ctx.restore();
}

function polsim(ctx, x, y, r) {
  ctx.moveTo(x + r, y);
  ctx.ellipse(x, y, r, r * 0.4, 0, 0, TAU);
}

// ---------- Terra i llum ----------

// De quin barri és cada solar que es veu (es guarda, que surt a cada fotograma)
function barriDe(E, i, j) {
  const { seed, nit } = E.s;
  if (E.barrisDe !== nit + seed) {
    E.barris = new Map();
    E.barrisDe = nit + seed;
  }
  const k = i * 4096 + j;
  let b = E.barris.get(k);
  if (!b) E.barris.set(k, (b = LLOCS[nit].barris[barri(seed, i, j, nit).nom]));
  return b;
}
const RUNES = { true: 'nit_estelles', false: 'nit_runes' }; // el que queda d'una cosa trencada: de fusta o de pedra

function terra(E) {
  if (E.s.far) return FD.terra(E);
  const { ctx, cv } = E.v;
  const { S, cam } = E;
  const lloc = LLOCS[E.s.nit];
  const im = imatge(lloc.fons);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = lloc.base;
  ctx.fillRect(0, 0, cv.width, cv.height);
  if (im) {
    ctx.imageSmoothingEnabled = true;
    const px = (i, c, o) => Math.round((i * TROS - c) * S + o);
    const i0 = Math.floor((cam.x - E.ox / S) / TROS);
    const j0 = Math.floor((cam.y - E.oy / S) / TROS);
    for (let i = i0; px(i, cam.x, E.ox) < cv.width; i++) {
      for (let j = j0; px(j, cam.y, E.oy) < cv.height; j++) {
        const x = px(i, cam.x, E.ox);
        const y = px(j, cam.y, E.oy);
        ctx.drawImage(im, x, y, px(i + 1, cam.x, E.ox) - x, px(j + 1, cam.y, E.oy) - y);
      }
    }
  }
  mon(E);
  // Quatre coses escampades, perquè no es noti que el terra es repeteix
  const P = 104;
  for (let i = Math.floor((cam.x - E.w - 24) / P); i <= (cam.x + E.w + 24) / P; i++) {
    for (let j = Math.floor((cam.y - E.h - 24) / P); j <= (cam.y + E.h + 24) / P; j++) {
      if (hash(i, j, 5) > 0.6) continue;
      const x = (i + 0.2 + 0.6 * hash(i, j, 7)) * P;
      const y = (j + 0.2 + 0.6 * hash(i, j, 8)) * P;
      const L = barriDe(E, solarDe(x), solarDe(y)).terra;
      ctx.globalAlpha = 0.85;
      peca(ctx, L[Math.floor(hash(i, j, 6) * L.length)], x, y, 0.92, hash(i, j, 9) < 0.5, E.res);
    }
  }
  ctx.globalAlpha = 1;
  // El que queda del que s'ha trencat
  for (const c of E.s.coses) {
    if (!c.trencada || Math.abs(c.cx - cam.x) > E.w + 50 || Math.abs(c.cy - cam.y) > E.h + 40) continue;
    const nom = RUNES[!!COSES[c.nom].fusta];
    const n = c.a > 12 ? 2 : 1;
    for (let i = 0; i < n; i++) peca(ctx, nom, c.cx + (n > 1 ? (i - 0.5) * c.a * 1.3 : 0), c.cy, 0.92 + 0.12 * i, c.m !== !!i, E.res);
  }
  ctx.globalAlpha = 1;
}

// A partir d'aquí, ctx va en unitats del camp
export function mon(E) {
  E.v.ctx.setTransform(E.S, 0, 0, E.S, E.ox - E.cam.x * E.S, E.oy - E.cam.y * E.S);
}

const llumFanal = (l) => (l.lit ? R.glow * 1.75 : 22 + 46 * (l.fill / l.need));

const CLAROR = { gebre: '#8fd8ff', bolet: '#a2dc4e', brases: '#ff8a3a', espora: '#a2dc4e' }; // la dels bassals; la resta, la de qui els ha fet
function llum(E) {
  const { ctx, cv } = E.v;
  const { s, cam, llac, time } = E;
  const c = llac.getContext('2d');
  const k = llac.width / cv.width;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  if (s.far) FD.nit(E, c, llac.width, llac.height);
  else {
    c.fillStyle = LLOCS[s.nit].nit; // el color que agafa el que no té llum a prop
    c.fillRect(0, 0, llac.width, llac.height);
  }
  c.setTransform(E.S * k, 0, 0, E.S * k, (E.ox - cam.x * E.S) * k, (E.oy - cam.y * E.S) * k);
  // Cada barri té el seu color de nit, i es fonen l'un amb l'altre
  const q = SOLAR * 1.15;
  if (!s.far) for (let i = solarDe(cam.x - E.w - q); i <= solarDe(cam.x + E.w + q); i++) {
    for (let j = solarDe(cam.y - E.h - q); j <= solarDe(cam.y + E.h + q); j++) c.drawImage(halo(barriDe(E, i, j).to, 0.6, 0.4), i * SOLAR - q, j * SOLAR - q, q * 2, q * 2);
  }
  // Quan l'eixam es retira i mentre l'heroi està a soles amb el cap final, el lloc s'enfosqueix i la llum queda per a ells dos
  if (E.sols > 0.01) {
    c.fillStyle = withAlpha('#05040a', 0.42 * E.sols);
    c.fillRect(cam.x - E.w - 60, cam.y - E.h - 60, (E.w + 60) * 2, (E.h + 60) * 2);
  }
  c.globalCompositeOperation = 'lighter';
  const lamp = (x, y, r, color, a) => {
    if (Math.abs(x - cam.x) > E.w + r || Math.abs(y - cam.y) > E.h + r) return;
    c.globalAlpha = clamp(a, 0, 1);
    c.drawImage(halo(color, 0.5, 0.45), x - r, y - r, r * 2, r * 2);
  };
  const h = s.hero;
  if (s.far) FD.llum(E, c, lamp);
  else lamp(h.x, h.y - 6, 112 + Math.sin(time * 5) * 2, '#cfe9ee', 0.62);
  lamp(h.x, h.y - 6, 44 + 14 * s.load, llumDe(h.type), 0.16 + 0.2 * s.load);
  GDD.llum(E, lamp);
  CPD.llum(E, lamp);
  if (!VLD.llum(E, lamp) && s.boss && !s.far) lamp(s.boss.x, s.boss.y - 20, 128, '#ffe2bd', 0.4 + 0.4 * E.sols); // el cap final no es perd mai de vista
  for (const o of s.coses) {
    if (o.trencada || !COSES[o.nom].llums) continue;
    for (const [x, y, r, color, a] of COSES[o.nom].llums) lamp(o.x + (o.m ? -x : x), o.y + y, r + noise1(time * 4.1, o.x) * 3, color, a);
  }
  if (!s.far) for (const l of s.lamps) lamp(l.x, l.y - 10, llumFanal(l) + noise1(time * 3.3, l.id) * 4, '#ffcf8a', l.lit ? 0.95 : 0.3 + 0.4 * (l.fill / l.need));
  for (const p of s.pools) lamp(p.x, p.y, p.r * 2.4, CLAROR[p.k] || FOD.to(E, p.by, '#ff9a4a'), 0.5 * Math.min(1, p.life * 2));
  // Les reaccions fan claror del color de les seves menes
  for (const o of E.reac) lamp(o.x, o.y - 4, o.r * 2.3, MENES[REACCIONS[o.id].de[0]].color, 0.75 * (1 - o.life / o.max));
  for (const o of E.esclats) if (o.nom === 'esclat' && o.life >= 0) lamp(o.x, o.y - 4, o.r * 2.2, '#ff9a4a', 0.7 * (1 - o.life / o.max));
  for (const o of s.re.elms) lamp(o.x, o.y - 10, 44, '#a99bff', 0.55 * Math.min(1, o.t * 3));
  // La Farga: el foc de terra, les espurnes, les metxes enceses i el Forjador roent
  for (const b of s.brases) lamp(b.x, b.y, b.r * (b.crater ? 2.5 : 2.3), '#ff8a3a', (b.crater ? 0.62 : 0.48) * Math.min(1, b.life * 2));
  for (const b of s.bolts) if (b.k === 'espurna') lamp(b.x, b.y, 15, '#ffb35a', 0.4);
  for (const m of s.marks) if (m.k === 'carbo' && m.t > 0) lamp(...enVol(m).slice(0, 2), 30, '#ff9a4a', 0.45);
  for (const e of E.encesos) lamp(e.x, e.y - 8, e.boss ? 78 + noise1(time * 5, 2) * 4 : 30, e.boss ? '#ff7a3a' : '#ffb35a', e.boss ? 0.62 : 0.5);
  for (const p of s.shots) if (p.k === 'lava' || p.k === 'bola' || p.drop) lamp(p.x, p.y, p.k === 'bola' ? 46 : 34, p.k === 'lava' || p.k === 'bola' ? '#ff9a4a' : '#9fdcff', p.k === 'bola' ? 0.6 : 0.4);
  for (const p of s.picks) if (p.k === 'cofre' || p.k === 'tresor') lamp(p.x, p.y, p.k === 'tresor' ? 86 : 34, '#ffd98a', p.k === 'tresor' ? 0.8 : 0.5);
  VI.llumPortal(E, lamp);
  IND.llum(E, lamp);
  UD.llum(E, lamp);
  TXD.llum(E, lamp);
  if (s.mercat.ara) lamp(s.mercat.ara.x, s.mercat.ara.y - 8, 74 + noise1(time * 3.1, 5) * 3, '#ffc27a', 0.75 * clamp(s.mercat.ara.t, 0, 1));
  // Els trets que fan llum: la metxa, l'armadura plantada, la carta que vola i el Fanaler a la llum d'un fanal
  let cremen = 0;
  for (const e of s.foes) if (e.crema > 0 && !e.dead && Math.abs(e.x - cam.x) < E.w + 30 && Math.abs(e.y - cam.y) < E.h + 40 && cremen++ < [26, 12, 6][Q.menys]) lamp(e.x, e.y - 6, 27, '#ff9a4a', 0.4);
  for (const f of s.tret.focs) lamp(f.x, f.y, 34, '#ffb35a', 0.55);
  if (h.type === 'cremallot' && s.tret.metxa >= TRETS.cremallot.q.llarg) lamp(h.x, h.y - 10, 44, '#ff8a3a', 0.4); // amb la metxa a punt, el seu ble fa més claror
  if (s.tret.arm) lamp(s.tret.arm.x, s.tret.arm.y - 12, 50, '#ffa63c', 0.55);
  if (s.tret.llum) lamp(h.x, h.y - 8, 64, '#ffcf8a', 0.42);
  for (const p of s.shots) if (p.k === 'carta' || p.k === 'rafega') lamp(p.x, p.y, 32, p.k === 'carta' ? '#ff7a62' : '#c79bff', 0.5);
  for (const z of E.fx.rings) if (z.light) lamp(z.x, z.y, z.r1 * 1.5, z.color, 0.7 * (1 - z.life / z.max));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 1;
  ctx.drawImage(llac, 0, 0, cv.width, cv.height);
  ctx.globalCompositeOperation = 'source-over';
  mon(E);
}

// Quant de fosc es veu un personatge en aquest punt: 0 (a la llum) … GRAONS − 1
const ombrat = (E, x, y) => Math.round(foscor(E, x, y) * (GRAONS - 1));
function foscor(E, x, y) {
  const h = E.s.hero;
  let k = clamp((hyp(x - h.x, y - h.y) - 62) / 62, 0, 1);
  for (const l of E.s.lamps) if (l.lit) k = Math.min(k, clamp((hyp(x - l.x, y - l.y) - 60) / 55, 0, 1));
  return k;
}

// Una cosa del camp. De la llum a la fosca hi passa sense graons; si tapa l'heroi, es torna mig transparent.
function objecte(E, o) {
  const { ctx } = E.v;
  const d = COSES[o.nom];
  const h = E.s.hero;
  // Es torna mig transparent si amaga l'heroi, o algú que val la pena no perdre de vista
  const tapa = amaga(o, h.x, h.y, 14) || E.forts.some((e) => amaga(o, e.x, e.y, 8));
  const a = (E.tapes.get(o.id) ?? 1) + ((tapa ? 0.38 : 1) - (E.tapes.get(o.id) ?? 1)) * 0.14;
  if (a > 0.99) E.tapes.delete(o.id);
  else E.tapes.set(o.id, a);
  const k = foscor(E, o.cx, o.cy);
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.m ? -COSA : COSA, COSA);
  ctx.globalAlpha = a > 0.99 ? 1 : a;
  const posat = (q) => ctx.drawImage(q.cv, -q.ox, -q.oy, q.w, q.h);
  if (k > 0.03) posat(fosc(o.nom, E.res, GRAONS - 2)); // un graó menys que els enemics: de lluny se n'ha de veure la forma
  if (k < 0.97) {
    if (k > 0.03) ctx.globalAlpha *= 1 - k;
    posat(sprite(o.nom, E.res));
  }
  ctx.restore();
  if (d.flames) for (const [x, y, m] of d.flames) flama(E, o.x + (o.m ? -x : x), o.y + y + 0.6, 4.2 * m, Math.floor(o.x + x * 7));
}

// ---------- Avisos i coses del terra ----------

// Cercle on caurà alguna cosa: la vora de ratlletes, i un altre a dins que creix fins que cau
export function avis(ctx, x, y, r, k, time, gros = false) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.13 + 0.14 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.95);
  ctx.lineWidth = 0.9 * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r * k), 0, TAU);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.24);
  ctx.fill();
  if (gros) {
    ctx.globalAlpha = 0.9;
    ctx.drawImage(icon('heart', 48), x - 5, y - 5, 10, 10);
    ctx.globalAlpha = 1;
  }
}

export function banda(ctx, x, y, an, llarg, w, k, time, fletxes) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(an);
  ctx.beginPath();
  ctx.rect(0, -w, llarg, w * 2);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.1 + 0.16 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 14;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.5 + 0.45 * k);
  ctx.lineWidth = 0.8 * ACC.warn.edge;
  ctx.beginPath();
  ctx.moveTo(0, -w);
  ctx.lineTo(llarg, -w);
  ctx.moveTo(0, w);
  ctx.lineTo(llarg, w);
  ctx.stroke();
  ctx.setLineDash([]);
  if (fletxes) {
    ctx.strokeStyle = withAlpha(ACC.warn.arrow, 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let d = 14 + ((time * 30) % 18); d < llarg - 3; d += 18) {
      ctx.moveTo(d - 4, -w * 0.5);
      ctx.lineTo(d, 0);
      ctx.lineTo(d - 4, w * 0.5);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// L'anell on toca el rauc d'un gripau: entre dues distàncies. A tocar d'ell i lluny, no fa res.
// El tritó: un ventall curt davant de la boca. Res de línies llargues: les gotes van a poc a poc i ja es veuen venir.
function ventall(ctx, x, y, an, obert, llarg, k, time) {
  const R = llarg * (0.55 + 0.45 * k);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, R, an - obert - 0.12, an + obert + 0.12);
  ctx.closePath();
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.14 + 0.2 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.9);
  ctx.lineWidth = 0.8 * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  // Tres puntes: cap on sortirà cada gota
  ctx.fillStyle = withAlpha(ACC.warn.arrow, 0.55 + 0.4 * k);
  for (const q of [-1, 0, 1]) {
    const a = an + q * obert;
    const px = x + Math.cos(a) * (R + 3);
    const py = y + Math.sin(a) * (R + 3);
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * 3.2, py + Math.sin(a) * 3.2);
    ctx.lineTo(px + Math.cos(a + 2.4) * 2.4, py + Math.sin(a + 2.4) * 2.4);
    ctx.lineTo(px + Math.cos(a - 2.4) * 2.4, py + Math.sin(a - 2.4) * 2.4);
    ctx.closePath();
    ctx.fill();
  }
}

// El mosquit: tres puntes de fletxa curtes davant seu, que s'encenen l'una darrere l'altra. Tampoc cap línia llarga.
function puntes(ctx, x, y, an, k) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(an);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const on = Math.max(0, Math.min(1, k * 3.4 - i * 0.8));
    if (on <= 0) continue;
    const d = 9 + i * 6.5;
    ctx.strokeStyle = withAlpha(i === 2 ? ACC.warn.hot : ACC.warn.arrow, 0.35 + 0.6 * on);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(d - 3, -3.4);
    ctx.lineTo(d, 0);
    ctx.lineTo(d - 3, 3.4);
    ctx.stroke();
  }
  ctx.restore();
}

// Una fila d'arrels: clapes sense vora que, juntes, fan una franja. El mig s'encén quan són a punt de sortir.
function arrelAvis(ctx, x, y, r, k) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.1 + 0.16 * k);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.1, r * 0.55 * k), 0, TAU);
  ctx.fillStyle = withAlpha(ACC.warn.hot, 0.2 + 0.4 * k * k);
  ctx.fill();
}

// D'aquí s'aixecarà algú: la terra s'esquerda i en surt una claror freda. No fa mal, i per això no és vermell.
function tombaAvis(ctx, x, y, r, k) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * (0.55 + 0.45 * k), r * 0.5 * (0.55 + 0.45 * k), 0, 0, TAU);
  ctx.fillStyle = `rgba(6,5,10,${0.25 + 0.4 * k})`;
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const an = (i / 5) * TAU + x * 0.7;
    PZ.esquerda(ctx, x + Math.cos(an) * 2, y + Math.sin(an) * 1.2, an, r * (0.7 + 0.7 * k), 1.1, 0.25 + 0.6 * k, i * 3 + x);
  }
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y - 2, r * (1.3 + 1.3 * k), '#9fe8d0', 0.2 + 0.45 * k);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function anellAvis(ctx, x, y, a, b, k, time) {
  ctx.beginPath();
  ctx.arc(x, y, b, 0, TAU);
  ctx.moveTo(x + a, y);
  ctx.arc(x, y, a, 0, TAU, true);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.13 + 0.2 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.95);
  ctx.lineWidth = 0.9 * ACC.warn.edge;
  for (const r of [a, b]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // El rauc s'infla de dins cap enfora
  ctx.beginPath();
  ctx.arc(x, y, a + (b - a) * k, 0, TAU);
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.5);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Un núvol d'espores, vist des de dalt: la taca i la vora, perquè es vegi fins on fa mal
function nuvol(E, x, y, r, a, llavor) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time;
  // Una taca tèrbola, no un llum: fosca, amb dos borralls més clars que es mouen a poc a poc perquè no sigui un disc perfecte
  ctx.globalAlpha = 0.6 * a;
  ctx.drawImage(halo(BOIRA, 0.8, 0.72), x - r * 1.08, y - r * 1.08, r * 2.16, r * 2.16);
  ctx.globalAlpha = 0.17 * a;
  for (let i = 0; i < 2; i++) {
    const an = llavor + i * 3.1 + t * 0.25 * (i ? -1 : 1);
    const q = r * 0.6;
    ctx.drawImage(halo(VERI, 0.5, 0.5), x + Math.cos(an) * r * 0.3 - q, y + Math.sin(an) * r * 0.3 - q, q * 2, q * 2);
  }
  ctx.globalAlpha = 1;
  ctx.setLineDash([2.4, 3]);
  ctx.lineDashOffset = t * 3 + llavor;
  ctx.strokeStyle = withAlpha(VERI, 0.55 * a);
  ctx.lineWidth = 0.8 * ACC.warn.edge;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
}
// Les espores que hi suren, per sobre de qui hi és a dins
function espores(E, x, y, r, a, llavor) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time;
  const n = Math.round(4 + r * 0.42);
  ctx.fillStyle = withAlpha('#e6ffb0', 0.85 * a);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const an = llavor + i * 2.399 + t * (0.22 + 0.09 * (i % 3)) * (i % 2 ? 1 : -1);
    const q = r * Math.sqrt(((i * 0.618) % 1) * 0.86 + 0.04);
    const px = x + Math.cos(an) * q;
    const py = y + Math.sin(an) * q - 5 - 3 * Math.sin(t * 1.3 + i);
    const m = 0.55 + 0.5 * ((i * 0.37) % 1);
    ctx.moveTo(px + m, py);
    ctx.arc(px, py, m, 0, TAU);
  }
  ctx.fill();
}

// El clos de la Flor del Fang: un cercle d'esbarzers. El tros es pinta un cop i es repeteix tot al voltant.
const brins = new Map();
function bri(E, v) {
  const k = Math.round(E.S * 2) / 2;
  const clau = v + '|' + k;
  let cv = brins.get(clau);
  if (cv) return cv;
  if (brins.size > 12) brins.clear();
  cv = document.createElement('canvas');
  cv.width = Math.ceil(20 * k);
  cv.height = Math.ceil(16 * k);
  const c = cv.getContext('2d');
  c.setTransform(k, 0, 0, k, 10 * k, 8 * k);
  c.lineCap = 'round';
  const ona = (y0, am, fase) => Array.from({ length: 9 }, (_, i) => [-8 + i * 2, y0 + am * Math.sin((i / 8) * TAU + fase) * Math.sin((i / 8) * Math.PI)]);
  PZ.pinta(c, ona(0.9, 1.7, v), 2.5, () => 1, '#2f4423', 1, v * 7 + 1, { tinta: 0.9, clar: '#6f8a44', clarA: 0.7, tremola: 0.12, vora: 1 });
  PZ.pinta(c, ona(-0.9, -1.9, v * 2 + 1), 1.9, () => 1, '#3d5629', 1, v * 7 + 2, { tinta: 0.9, clar: '#86a34f', clarA: 0.7, tremola: 0.12, vora: 1 });
  for (let i = 0; i < 5; i++) {
    const x = -6.4 + i * 3.2 + noise1(i * 2.1 + v, 3) * 0.8;
    const cap = i % 2 ? 1 : -1;
    const an = (cap * Math.PI) / 2 + noise1(i * 3.7 + v * 5, 7) * 0.7;
    PZ.punxa(c, x, cap * 0.8, an, 3.6 + 1.6 * ((i * 0.618 + v * 0.3) % 1), 1.5, '#d9cba4', 1, i + v * 9);
  }
  brins.set(clau, cv);
  return cv;
}
function esbarzers(E) {
  const a = E.s.arena;
  if (!a || E.s.far) return; // la torre ja té la seva vora
  const { ctx } = E.v;
  const { cam } = E;
  const n = Math.round((TAU * a.r) / 15.4);
  const creix = clamp((E.s.t - a.t) / 1.3, 0, 1);
  // Fora del clos, la fosca: es veu d'un cop d'ull fins on es pot anar
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.r + 1, 0, TAU);
  ctx.strokeStyle = `rgba(6,10,8,${0.34 * creix})`;
  ctx.lineWidth = 9;
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU;
    const x = a.x + Math.cos(an) * a.r;
    const y = a.y + Math.sin(an) * a.r;
    if (Math.abs(x - cam.x) > E.w + 14 || Math.abs(y - cam.y) > E.h + 14) continue;
    const k = clamp(creix * 1.7 - hash(i, 3, 7) * 0.7, 0, 1);
    if (k <= 0) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(an + Math.PI / 2);
    ctx.scale(i % 2 ? 1 : -1, k * (hash(i, 5, 9) < 0.5 ? 1 : -1));
    ctx.drawImage(bri(E, i % 3), -10, -8, 20, 16);
    ctx.restore();
  }
}

// Les teranyines, a terra: s'esfilagarsen a mesura que es gasten
function teles(E) {
  const { ctx } = E.v;
  const ample = caixa('teranyina')[2];
  for (const w of E.s.webs) {
    const neix = Math.min(1, (11 - w.life) * 5);
    ctx.globalAlpha = Math.min(1, w.life * 1.5) * (1 - 0.45 * (w.wear / 1.5)) * neix;
    peca(ctx, 'teranyina', w.x, w.y, ((w.r * 2.1) / ample) * (0.6 + 0.4 * neix), Math.floor(w.x) % 2 === 0, E.res);
  }
  ctx.globalAlpha = 1;
}

// Una flama petita del foc de terra
export function flama(E, x, y, h, seed) {
  const t = ACC.calm ? 0 : E.time;
  const n = 1 + (((Math.floor(t * 8 + seed * 1.7) % 3) + 3) % 3); // seed pot ser negatiu
  const k = Math.sin(t * 9 + seed * 2.1);
  drawSprite(E.v.ctx, `foc${n}`, x, y, { res: E.res, scale: h / 10, sx: 1 - 0.06 * k, sy: 1 + 0.12 * k, lean: 0.1 * Math.sin(t * 5 + seed), flip: seed % 2 !== 0 });
}

function bassals(E) {
  const { ctx } = E.v;
  for (const p of E.s.pools) {
    if (p.k === 'gebre') {
      FE.florGebre(E, p);
      continue;
    }
    if (p.k === 'bolet') {
      OR.bolets(E, p);
      continue;
    }
    if (p.k === 'fum') {
      FOD.fumera(E, p);
      continue;
    }
    if (TXD.bassal(E, p)) continue;
    const a = Math.min(1, p.life * 2.2) * Math.min(1, (p.max - p.life) * 8 + 0.3);
    if (p.k === 'oli') drawSprite(ctx, 'toll_cera', p.x, p.y, { res: E.res, scale: p.r / 15, alpha: a * 0.95, tint: FOD.to(E, 'oli', '#8a4a12'), tintA: 0.62, flip: Math.floor(p.x) % 2 === 0 });
    else {
      ctx.fillStyle = `rgba(20,8,6,${0.5 * a})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.74, 0, 0, TAU);
      ctx.fill();
    }
    const sd = Math.floor(p.x * 5 + p.y);
    const n = p.k === 'oli' ? 4 : 5;
    ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const an = i * 2.4 + sd;
      const d = p.r * (i ? 0.62 : 0);
      flama(E, p.x + Math.cos(an) * d, p.y + Math.sin(an) * d * 0.72 + 2, (p.k === 'oli' ? 7 : 9) + (i % 3) * 1.6, sd + i);
    }
    ctx.globalAlpha = 1;
  }
}

// El foc de terra de la Farga: on ha caigut un carbó, on ha picat el martell o per on ha passat el Forjador roent.
// Crema qui el trepitja; la vora de ratlletes diu fins on.
function focs(E) {
  const { ctx } = E.v;
  const { time } = E;
  for (const b of E.s.brases) {
    if (b.riu !== undefined) continue; // el ferro fos del Forjador: vegeu eixam-caps-dibuix.js
    if (Math.abs(b.x - E.cam.x) > E.w + b.r + 8 || Math.abs(b.y - E.cam.y) > E.h + b.r + 20) continue;
    const a = Math.min(1, b.life * 1.7) * Math.min(1, (b.max - b.life) * 7 + 0.3);
    const sd = Math.floor(b.x * 5 + b.y);
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, TAU);
    ctx.fillStyle = `rgba(24,9,6,${0.55 * a})`;
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, b.x, b.y, b.r * 1.25, '#ff5a1e', 0.5 * a);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (b.crater) {
      // El cràter del martell: el terra esquerdat, amb el caliu a dins
      for (let i = 0; i < 6; i++) {
        const an = (i / 6) * TAU + sd + noise1(i * 1.9 + sd, 3) * 0.5;
        PZ.esquerda(ctx, b.x + Math.cos(an) * 3, b.y + Math.sin(an) * 3, an, b.r * (0.6 + 0.35 * (0.5 + 0.5 * noise1(i * 3.3 + sd, 5))), 1.5, 0.85 * a, i * 3 + sd);
      }
    }
    // Calius escampats, que bateguen
    const n = Math.round(b.r * 0.55);
    for (let i = 0; i < n; i++) {
      const an = i * 2.4 + sd;
      const d = b.r * 0.82 * Math.sqrt((i + 0.5) / n);
      const k = 0.55 + 0.45 * Math.sin((ACC.calm ? 0 : time * 3.1) + i * 1.7 + sd);
      ctx.fillStyle = withAlpha(i % 3 ? '#ff9a3a' : '#ffd98a', (0.45 + 0.5 * k) * a);
      ctx.beginPath();
      ctx.ellipse(b.x + Math.cos(an) * d, b.y + Math.sin(an) * d, 1.5 + (i % 2) * 0.6, 1 + (i % 3) * 0.3, an, 0, TAU);
      ctx.fill();
    }
    ctx.setLineDash([3.2, 2.6]);
    ctx.lineDashOffset = -time * 4;
    ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.85 * a);
    ctx.lineWidth = 0.9 * ACC.warn.edge;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r - 1, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    const f = b.crater ? 6 : b.r > 12 ? 4 : 2;
    ctx.globalAlpha = a;
    for (let i = 0; i < f; i++) {
      const an = i * 2.4 + sd;
      const d = b.r * (i ? 0.56 : 0);
      flama(E, b.x + Math.cos(an) * d, b.y + Math.sin(an) * d * 0.8 + 2, (b.r > 12 ? 8 : 6.5) + (i % 3) * 1.5, sd + i);
    }
    ctx.globalAlpha = 1;
  }
}

// L'espinós a punt de disparar: fins on arriben les punxes i, a cada camí, tres puntes de fletxa que s'encenen cap enfora.
// Cap línia: només es marca per on passarà cada una.
function pues(ctx, x, y, an, [n, v, vida], r, k, time) {
  const fi = r * 0.7 + v * vida;
  ctx.beginPath();
  ctx.arc(x, y, fi, 0, TAU);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.07 + 0.09 * k);
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.5 + 0.4 * k);
  ctx.lineWidth = 0.8 * ACC.warn.edge;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < n; i++) {
    const a = an + (i / n) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    for (let j = 0; j < 3; j++) {
      const on = clamp(k * 3.4 - j * 0.8, 0, 1);
      if (on <= 0) continue;
      const d = r + 7 + (j / 2) * (fi - r - 11);
      ctx.strokeStyle = withAlpha(j === 2 ? ACC.warn.hot : ACC.warn.arrow, 0.3 + 0.6 * on);
      ctx.beginPath();
      ctx.moveTo(x + c * (d - 2.8) - s * 3, y + s * (d - 2.8) + c * 3);
      ctx.lineTo(x + c * d, y + s * d);
      ctx.lineTo(x + c * (d - 2.8) + s * 3, y + s * (d - 2.8) - c * 3);
      ctx.stroke();
    }
  }
}

// On és ara una cosa que va per l'aire cap al seu avís: [x, y, alçada, quant de camí ha fet]
function enVol(m) {
  const k = clamp(m.t / m.T, 0, 1);
  return [m.x0 + (m.x - m.x0) * k, m.y0 + (m.y - m.y0) * k, Math.sin(k * Math.PI) * 46, k];
}

// On faran mal els anells de la Campana, des que ho avisa fins que ha passat l'últim: el terra s'enrogeix menys en els dos passadissos, que queden nets.
// a: d'on surten i cap a on deixen passar (vegeu `anunci` a eixam.js). k: com de poc falta. alfa: que es vegi més o menys
function passadissos(E, a, k, alfa) {
  const { ctx } = E.v;
  const G = ctx.createRadialGradient(a.x, a.y, 10, a.x, a.y, a.r);
  G.addColorStop(0, withAlpha(ACC.warn.base, (0.2 + 0.24 * k) * alfa));
  G.addColorStop(0.62, withAlpha(ACC.warn.base, (0.12 + 0.14 * k) * alfa));
  G.addColorStop(1, withAlpha(ACC.warn.base, 0));
  ctx.save();
  ctx.lineCap = 'butt';
  for (const g of [a.gap, a.gap + Math.PI]) {
    const [x0, x1] = [g + a.w, g + Math.PI - a.w];
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, x0, x1);
    ctx.arc(a.x, a.y, 12, x1, x0, true);
    ctx.closePath();
    ctx.fillStyle = G;
    ctx.fill();
    // La vora, de ratlletes que s'esvaeixen lluny
    ctx.setLineDash([3.2, 3]);
    ctx.lineDashOffset = -E.time * 6;
    ctx.lineWidth = 0.9 * ACC.warn.edge;
    for (const an of [x0, x1]) {
      const [c, s] = [Math.cos(an), Math.sin(an)];
      const L = ctx.createLinearGradient(a.x, a.y, a.x + c * a.r * 0.8, a.y + s * a.r * 0.8);
      L.addColorStop(0, withAlpha(ACC.warn.hot, 0.95 * alfa));
      L.addColorStop(1, withAlpha(ACC.warn.hot, 0));
      ctx.strokeStyle = L;
      ctx.beginPath();
      ctx.moveTo(a.x + c * 12, a.y + s * 12);
      ctx.lineTo(a.x + c * a.r * 0.8, a.y + s * a.r * 0.8);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// Una ona del cap: un anell amb dos passadissos per on es passa
function ones(E) {
  const { ctx } = E.v;
  const a = E.s.boss && anunci(E.s.boss);
  if (a) passadissos(E, a, a.k, 1);
  const vistes = [];
  for (const w of E.s.waves) {
    if (!w.serie || w.buit || vistes.includes(w.serie)) continue;
    vistes.push(w.serie);
    passadissos(E, { x: w.x, y: w.y, gap: w.gap, w: w.w, r: w.max }, 1, a ? 0.35 : 0.6);
  }
  ctx.lineCap = 'round';
  for (const w of E.s.waves) {
    if (w.k === 'marea') {
      FD.marea(E, w);
      continue;
    }
    if (w.r < 3) continue;
    const a = Math.min(1, (w.max - w.r) / 40) * (w.buit ? 0.22 : 1); // la resta d'una sèrie que ja ha tocat l'heroi: apagada
    for (const [col, gruix] of [[INK, 5.2], [ACC.warn.hot, 3], ['#ffe9c0', 1]]) {
      ctx.strokeStyle = withAlpha(col, a * (gruix > 4 ? 0.7 : 0.95));
      ctx.lineWidth = gruix;
      for (const g of [w.gap, w.gap + Math.PI]) {
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, g + w.w, g + Math.PI - w.w);
        ctx.stroke();
      }
    }
  }
}

// El cercle d'un fanal apagat: fins on compta, i quant en falta
function cercle(E, l) {
  const { ctx } = E.v;
  const k = l.fill / l.need;
  const r = R.lampR;
  ctx.beginPath();
  ctx.arc(l.x, l.y, r, 0, TAU);
  ctx.fillStyle = withAlpha(FOC, l.near ? 0.085 : 0.05);
  ctx.fill();
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -E.time * 3;
  ctx.strokeStyle = withAlpha(FOC, l.near ? 0.6 : 0.4);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);
  if (k > 0) {
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k);
    ctx.strokeStyle = withAlpha(INK, 0.6);
    ctx.lineWidth = 4.4;
    ctx.stroke();
    ctx.strokeStyle = FOC;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
}

function perills(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  // On ha caigut un cop fort, el terra queda esquerdat una estona
  for (const q of E.esquerdes) {
    const k = q.life / q.max;
    const a = 0.8 * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
    const surt = Math.min(1, k * 9);
    for (let i = 0; i < 5; i++) {
      const an = (i / 5) * TAU + q.s + noise1(i * 1.9 + q.s, 3) * 0.55;
      PZ.esquerda(ctx, q.x + Math.cos(an) * 2.5, q.y + Math.sin(an) * 2, an, q.r * (0.42 + 0.58 * (0.5 + 0.5 * noise1(i * 3.3 + q.s, 5))) * surt, 1.25, a, i * 3 + q.s);
    }
  }
  // Els enemics forts trepitgen un cercle daurat que volta: se'ls veu d'un cop d'ull encara que els tapi la colla
  for (const e of E.forts) {
    if (e.boss || Math.abs(e.x - E.cam.x) > E.w + 40 || Math.abs(e.y - E.cam.y) > E.h + 40) continue;
    const r = e.r * 1.8;
    const g = (ACC.calm ? 0 : time * 1.25) + e.id;
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + 1, r, r * 0.5, 0, 0, TAU);
    ctx.fillStyle = withAlpha(PAL.gold, 0.14);
    ctx.fill();
    for (const m of [0, Math.PI]) PZ.arc(ctx, e.x, e.y + 1, r, r * 0.5, g + m, g + m + 2.45, 1.45, PZ.FULLA, PAL.gold, 0.92, e.id + m, { tinta: 0.65, clar: '#fff3c9', vora: 1 });
  }
  if (s.far) FD.fanals(E);
  else for (const l of s.lamps) {
    if (!l.lit) cercle(E, l);
    else if (s.hero.type === 'fanaler') {
      // Per al Fanaler, la llum d'un fanal encès continua comptant: se li marca fins on arriba
      const prop = hyp(l.x - s.hero.x, l.y - s.hero.y) < R.lampR;
      ctx.beginPath();
      ctx.arc(l.x, l.y, R.lampR, 0, TAU);
      ctx.setLineDash([2, 5]);
      ctx.strokeStyle = withAlpha(FOC, prop ? 0.5 : 0.24);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  esbarzers(E);
  teles(E);
  bassals(E);
  focs(E);
  CPD.sota(E);
  for (const g of s.gasos) nuvol(E, g.x, g.y, g.r, Math.min(1, g.life * 1.6) * Math.min(1, (g.max - g.life) * 5 + 0.2), g.x);
  for (const m of s.marks) {
    if (m.t <= 0) continue;
    if (s.far && FD.marca(E, m)) continue;
    if (m.k === 'colada') continue; // el camí del ferro fos: a eixam-caps-dibuix.js
    ctx.globalAlpha = m.buit ? 0.25 : 1;
    if (m.k === 'arrel') arrelAvis(ctx, m.x, m.y, m.r, m.t / m.T);
    else if (m.k === 'tomba') tombaAvis(ctx, m.x, m.y, m.r, m.t / m.T);
    else avis(ctx, m.x, m.y, m.r, m.t / m.T, time);
  }
  ctx.globalAlpha = 1;
  const fa = s.fets.ara;
  if (fa && fa.id === 'setge' && fa.avis != null) {
    // El rotllo que es tancarà: per on sortiran
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -time * 10;
    ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.35 + 0.5 * clamp(1 - fa.avis / 2.4, 0, 1));
    ctx.lineWidth = 1.4 * ACC.warn.edge;
    ctx.beginPath();
    ctx.arc(s.hero.x, s.hero.y, Math.min(s.view[0], s.view[1]) + 6, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  for (const e of s.foes) {
    if (e.dead) continue;
    const d = FOES[e.type];
    if (e.cloud) nuvol(E, e.x, e.y, e.cloud, 1, e.id);
    if (e.feed) {
      // Els llotets que la Flor crida per menjar-se'ls: un cercle verd als peus
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 1, e.r * 1.7, e.r * 0.85, 0, 0, TAU);
      ctx.fillStyle = withAlpha(VERI, 0.3);
      ctx.fill();
    }
    if (e.mark) avis(ctx, e.mark.x, e.mark.y, e.mark.r, e.st === 'salta' ? 1 : clamp(1 - e.wait, 0, 1), time, true);
    if (e.st === 'metxa') avis(ctx, e.x, e.y, d.esclat[0], clamp(1 - e.wait / d.esclat[2], 0, 1), time); // fins on arribarà l'esclat
    if (d.aura) {
      // L'empara del banderer: una taca clara i, a la vora, tres pinzellades que volten a poc a poc
      ctx.beginPath();
      ctx.arc(e.x, e.y, d.aura, 0, TAU);
      ctx.fillStyle = withAlpha(PAL.steel, 0.07);
      ctx.fill();
      PZ.anell(ctx, e.x, e.y, d.aura, 0.12, PAL.steel, 1.15, e.id * 1.3 + time * 0.1, false, 0.62);
    }
    if (e.fase) FD.avisos(E, e);
    if (d.mini) MCD.terra(E, e, d);
    if (d.ai === 'crida' || d.ai === 'escombra') VLD.terra(E, e, d);
    else if (d.ai === 'canta' || d.ai === 'ventall') GDD.terra(E, e, d);
    if (e.st !== 'avis' || e.boss || d.mini) continue;
    const k = 1 - e.wait / d.avis;
    if (d.ai === 'envesteix') banda(ctx, e.x, e.y, e.an, d.corre * 0.62 + e.r, e.r, k, time, true);
    else if (d.ai === 'rauca') anellAvis(ctx, e.x, e.y, d.anell[0], d.anell[1], k, time);
    else if (d.ai === 'pica') puntes(ctx, e.x, e.y, e.an, k);
    else if (d.ai === 'escup') ventall(ctx, e.x, e.y - 3, e.an, d.obert, 30, k, time);
    else if (d.ai === 'punxes') pues(ctx, e.x, e.y - 3, e.an + (e.segona ? Math.PI / d.punxes[0] : 0), d.punxes, e.r, e.segona ? 1 - e.wait / d.dues : k, time);
    else if (d.ai === 'teixeix') {
      avis(ctx, e.tx, e.ty, d.tela, k, time);
      ctx.strokeStyle = withAlpha('#f1f4ff', 0.25 + 0.5 * k);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y - 6);
      ctx.lineTo(e.tx, e.ty);
      ctx.stroke();
    } else if (e.dig) for (const [x, y] of e.dig) avis(ctx, x, y, 6, k, time);
  }
  ones(E);
}

// Enmig d'una colla no es veuria on caurà el cop d'un cap final: la vora dels seus cercles es torna a marcar, fina, per sobre de tothom
function voresSobre(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  const B = s.boss;
  if (!B || B.dead || s.far) return;
  const L = s.marks.filter((m) => m.serie && !m.buit && m.t > 0 && m.k !== 'arrel' && m.k !== 'colada').map((m) => [m.x, m.y, m.r, m.t / m.T]);
  if (B.mark) L.push([B.mark.x, B.mark.y, B.mark.r, B.st === 'salta' ? 1 : clamp(1 - B.wait, 0, 1)]);
  if (!L.length) return;
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -time * 6;
  ctx.lineWidth = 0.8 * ACC.warn.edge;
  for (const [x, y, r, k] of L) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.3 + 0.45 * k);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

// ---------- Personatges ----------

const VORA_CAP = '#ffc79a';
export const esFerit = (e) => !e.boss && FOES[e.type].elit && e.hp <= e.maxHp / 2;
// damunt: per tornar a pintar un cap final per sobre del que el tapa, mig transparent i sense les llums (vegeu `capEsVeu`)
function enemic(E, e, damunt = 1) {
  if (e.fase) return FD.cap(E, e);
  if (e.boss && CPD.transicio(E, e)) return;
  const { ctx } = E.v;
  const { S, cam, time } = E;
  const d = FOES[e.type];
  const esc = escala(d);
  const alerta = d.mini ? MCD.ataca(e, d) : e.st === 'avis' || e.st === 'corre' || e.st === 'toca' || e.st === 'repica' || e.st === 'salta' || e.st === 'metxa' || VLD.ataca(e) || (e.did && E.s.t - e.did < 0.22);
  // La Flor, tancada, és un capoll; el cargol sense closca en té un altre dibuix; el Forjador és roent o no
  const segon = d.roent ? e.roent : e.boss && e.two;
  // A un enemic fort, amb mitja vida se li veu tot el que ha rebut (art/maquetes/fig_ferits.py)
  const ferit = esFerit(e);
  const amagat = VLD.amagat(e); // l'Espantall, entre els altres: res no ha de dir quin és
  const base = e.shut > 0 ? `${d.sprite}2_tancada` : segon ? `${d.sprite}2` : d.nu && !e.shell ? d.nu : ferit ? d.ferit || postura(d.sprite, '_ferit') : d.sprite;
  // La garsa té dues postures: volant i posada a terra
  const garsa = d.ai === 'garsa';
  const posada = garsa && e.st === 'posa';
  const nom = CPD.nomDe(E, e, d, base) || VLD.nomDe(E, e, d, base) || GDD.nomDe(E, e, d, base) || (garsa ? (posada ? 'garsa' : 'garsa_a') : alerta && !(e.shut > 0) ? (d.fora && e.st === 'avis' ? (ferit ? postura(base, '_fora') : d.fora) : postura(base, '_a')) : base);
  // Els que surten de terra (una emboscada, el toc de difunts) pugen a poc a poc
  const neix = Math.min(1, (E.s.t - e.born) * 4) * (e.neix > 0 ? clamp(1 - e.neix / 0.7, 0.1, 1) : 1);
  let sx = 1;
  let sy = neix;
  let lean = 0;
  let y = e.y;
  const mou = hyp(e.vx, e.vy) > 3 && e.st !== 'avis' && e.st !== 'balla';
  if (d.fly && !posada) {
    y -= 9 + Math.sin(time * 7 + e.ph) * 2.2;
    if (garsa && !ACC.calm) {
      // Bat les ales
      const b = Math.sin(time * 15 + e.ph);
      sy *= 1 + 0.05 * b;
      sx *= 1 - 0.035 * b;
    }
  } else if (d.salta) {
    // A bots: s'estira en l'aire i s'aixafa quan cau
    const b = e.bot || 0;
    y -= b * 9;
    sy *= 1 + 0.1 * b - (b ? 0 : 0.04);
    sx = 1 - 0.06 * b + (b ? 0 : 0.03);
  } else if (mou && !ACC.calm) {
    const p = time * (5 + d.spd * 0.13) + e.ph;
    const b = Math.abs(Math.sin(p));
    y -= b * (e.boss ? 1.6 : 1.9);
    lean = Math.sin(p) * 0.055;
    sy *= 1 + (b - 0.5) * 0.06;
    sx = 1 - (b - 0.5) * 0.05;
  }
  if (e.st === 'avis' && !ACC.calm) {
    // Agafa aire: s'arronsa i tremola
    const k = 1 - e.wait / (d.avis || 1);
    sx *= 1 + 0.05 * k;
    sy *= 1 - 0.07 * k;
    lean += Math.sin(time * 38) * 0.02 * k;
  }
  if (d.mini) {
    const [ample, puja, cau] = MCD.cos(e, d, time);
    sx *= ample;
    y -= puja;
    lean += cau;
  }
  const mou2 = CPD.mou(E, e) || VLD.cos(E, e, d) || GDD.cos(E, e, d);
  if (mou2) {
    sx *= mou2[0];
    sy *= mou2[1];
    lean += mou2[2];
  }
  if (e.air) y -= e.air * 46;
  let encesa = 0;
  if (e.st === 'metxa') {
    // La bomba a punt de petar: s'infla i parpelleja cada cop més de pressa
    const k = clamp(1 - e.wait / d.esclat[2], 0, 1);
    const p = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * (16 + 26 * k));
    sx *= 1 + 0.16 * k + 0.05 * p * k;
    sy *= 1 + 0.16 * k + 0.05 * p * k;
    encesa = (0.15 + 0.6 * k) * p;
  }
  if (e.roent && damunt === 1) {
    // Roent: la claror que fa
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, e.x, y - 17, 50 + (ACC.calm ? 0 : Math.sin(time * 6) * 3), '#ff6a1e', 0.55);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  if (e.daze > 0 && d.ai === 'campana') {
    // Clavada a terra: tombada i mig enfonsada, estirant per sortir-ne
    lean += 0.13 * e.face + (ACC.calm ? 0 : Math.sin(time * 9) * 0.03);
    sy *= 0.93;
    sx *= 1.03;
  } else if (e.daze > 0 && !ACC.calm) lean += Math.sin(time * 6.5) * 0.05;
  if (e.shut > 0 && !ACC.calm) sx *= 1 + Math.sin(time * 31) * 0.012;
  if (E.assenyalat === e.id && E.pista && !E.avis && damunt === 1) {
    // L'enemic de qui parla la pista de baix
    const k = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 6);
    const r = e.r * (d.scale || 1) + 5 + k * 1.5;
    ctx.save();
    ctx.strokeStyle = withAlpha(PAL.bone, 0.5 + 0.35 * k);
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 2.4]);
    ctx.beginPath();
    ctx.ellipse(e.x, e.y - 1, r, r * 0.62, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (e.st === 'corre' && d.ai === 'pica') PZ.estela(ctx, e.x, y - 9, e.an, 20, 2.2, '#ff7a6a', 0.7, e.id, { llum: true, tinta: 0.3, clar: '#ffe2d6' });
  const vora = amagat ? null : e.boss ? VORA_CAP : d.elit ? PAL.gold : null; // els forts i els caps finals van ribetejats: es distingeixen sempre, passi el que passi al voltant
  const cinta = damunt < 1 ? null : vora; // a la segona passada, sense: la vora es transparentaria per sota del dibuix i el deixaria esblanqueït
  if (e.flash > 0) {
    drawSprite(ctx, nom, e.x, y, { res: E.res, scale: esc, flip: e.face < 0, sx: sx * (e.boss ? 1.02 : 1.06), sy: sy * (e.boss ? 0.985 : 0.96), lean, tint: '#ffffff', tintA: (e.flash / 0.12) * (e.boss ? 0.3 : d.elit ? 0.4 : 0.7), outline: cinta, alpha: damunt });
    return;
  }
  const gel = e.gel > E.s.t;
  if (gel || e.atur > E.s.t || e.daurat > E.s.t) {
    if (vora) drawSprite(ctx, nom, e.x, y, { res: E.res, scale: esc, flip: e.face < 0, outline: gel && cinta ? '#dff5ff' : cinta, tint: gel ? '#8fd4ff' : '#b8aa8a', tintA: e.boss ? 0.34 : 0.6, alpha: damunt });
    else {
      const f = quiet(nom, E.res, e.daurat > E.s.t ? 'or' : gel ? 'gel' : 'atur');
      const w = esc * S;
      ctx.setTransform((e.face < 0 ? -1 : 1) * w, 0, 0, w, (e.x - cam.x) * S + E.ox, (y - cam.y) * S + E.oy);
      ctx.drawImage(f.cv, -f.ox, -f.oy, f.w, f.h);
      mon(E);
    }
    if (gel && damunt === 1) {
      const m = clamp((e.r * (d.scale || 1)) / 8, 0.75, 1.9);
      ctx.drawImage(glac(E, e.id & 1), e.x - 15 * m, e.y - 14 * m, 30 * m, 18 * m);
    }
    return;
  }
  if (encesa > 0.02 || (d.roent && e.daze > 0)) {
    // La bomba que parpelleja; i el Forjador esquerdat, que ha perdut el color
    drawSprite(ctx, nom, e.x, y, { res: E.res, scale: esc, flip: e.face < 0, sx, sy, lean, tint: encesa ? '#fff1d0' : '#7f9fb8', tintA: encesa || 0.42, outline: cinta, alpha: damunt });
    return;
  }
  if (vora) {
    drawSprite(ctx, nom, e.x, y, { res: E.res, scale: esc, flip: e.face < 0, sx, sy, lean, outline: cinta, alpha: damunt });
    return;
  }
  if (d.boti) {
    // Porta or: es veu encara que voli per on no hi ha llum
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, e.x, y - 10, (posada ? 24 : 18) + (ACC.calm ? 0 : Math.sin(time * 5 + e.ph) * 2), PAL.gold, posada ? 0.42 : 0.3);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // En una multitud s'apaguen d'un en un, fins a dos graons: així no fa cap salt
  const m = E.multitud - (e.id % 9) * 0.04;
  const q = fosc(nom, E.res, e.boss || d.boti ? 0 : Math.max(ombrat(E, e.x, e.y), m > 0.5 ? 2 : m > 0.1 ? 1 : 0));
  const kx = (e.face < 0 ? -1 : 1) * esc * sx * S;
  const ky = esc * sy * S;
  ctx.setTransform(kx, 0, -lean * ky, ky, (e.x - cam.x) * S + E.ox, (y - cam.y) * S + E.oy);
  ctx.drawImage(q.cv, -q.ox, -q.oy, q.w, q.h);
  mon(E);
}

function heroi(E, damunt = 1) {
  const { ctx } = E.v;
  const { s, time } = E;
  const h = s.hero;
  const nom = h.type === 'escuder' && s.tret.sola > 0 ? 'escuder_sol' : HEROES[h.type].sprite; // sense l'armadura, el ratolí tot sol
  const esc = HEROI * VI.encongit(s) * UD.gegant(E); // entrant al portal, s'hi fa petit
  const segur = UD.segur(E) || (!!s.eq && s.eq.guarda > s.t); // amb la ulti en marxa, o mentre sona la campaneta que porta
  const ferit = h.inv > R.inv - 0.3 && !segur;
  const vol = s.tret.vol; // l'Arna, disparada
  const pas = time * 11;
  const p = ferit ? postura(nom, '_f') : s.whip ? postura(nom, '_a') : h.walk && !vol ? passa(nom, pas) : nom;
  let y = h.y;
  let sx = 1;
  let sy = 1;
  let lean = 0;
  if (h.walk && !ACC.calm) {
    // Amb els peus junts és quan és més amunt; amb les cames obertes, quan toca a terra
    const b = Math.abs(Math.sin(pas));
    y -= b * 1.7;
    sy = 1 + (b - 0.5) * 0.045;
    sx = 1 - (b - 0.5) * 0.035;
    lean = Math.sin(pas) * 0.03 + h.face * 0.045;
  } else sy = 1 + Math.sin(time * 2.6) * 0.012;
  if (s.phase === 'mort') {
    const k = Math.min(1, E.fiT / 0.6);
    drawSprite(ctx, postura(nom, '_f'), h.x, h.y, { res: E.res, scale: esc, flip: h.face < 0, rot: -h.face * k * 1.35, sy: 1 - 0.1 * k });
    return;
  }
  if (vol) {
    // El rastre de l'aleteig: tres ombres seves que es queden enrere
    if (!ACC.calm && damunt === 1) for (let i = 3; i >= 1; i--) drawSprite(ctx, p, h.x - vol.ux * i * 8.5, y - vol.uy * i * 8.5, { res: E.res, scale: esc, flip: h.face < 0, alpha: 0.36 - 0.09 * i, tint: '#c07cff', tintA: 0.75 });
    lean = vol.ux * 0.22;
    sx = 0.94;
    sy = 1.05;
  }
  // Mentre no li poden tornar a fer mal, fa pampallugues (disparada, no: es veu sencera)
  const alpha = damunt * (h.inv > 0 && !ferit && !vol && !segur && !ACC.calm ? 0.8 + 0.2 * Math.sin(time * 30) : 1);
  drawSprite(ctx, p, h.x, y, { res: E.res, scale: esc, flip: h.face < 0, sx, sy, lean, alpha, tint: ferit ? '#ff4a3a' : vol ? '#e6c8ff' : null, tintA: ferit ? 0.45 : vol ? 0.3 : 0 });
}

// Enmig d'una multitud o sota els esclats, l'heroi es torna a pintar per sobre de tot, tant com calgui: sempre s'ha de saber on ets
function sempreEsVeu(E) {
  const { s, fx } = E;
  const h = s.hero;
  if (s.phase === 'mort') return;
  let n = 0;
  for (const e of s.foes) if (!e.dead && !e.sota && Math.abs(e.x - h.x) < 17 && e.y > h.y - 4 && e.y < h.y + 26) n += 1.6; // els que el tapen: els de davant
  for (const o of E.reac) if (hyp(o.x - h.x, o.y - h.y) < o.r + 8) n += 1.8;
  for (const o of E.esclats) if (o.life >= 0 && hyp(o.x - h.x, o.y - h.y) < o.r + 6) n += 3;
  for (const z of fx.rings) if (hyp(z.x - h.x, z.y - h.y) < z.r1) n += 0.5;
  E.tapat += (clamp((n - 1) / 5, 0, 1) - E.tapat) * 0.16;
  if (E.tapat > 0.04) heroi(E, 0.86 * E.tapat);
}

// El cap final, igual: es veu a través de qualsevol atac que li passi per davant. I si l'heroi és davant seu, es torna a pintar ell també
function capEsVeu(E) {
  const { s, fx } = E;
  const B = s.far ? null : s.boss;
  if (!B || B.dead || B.sota || VLD.amagat(B)) return void (E.tapatCap = 0);
  const [x, y] = [B.x, B.y - 28];
  const toca = (o, r) => hyp(o.x - x, o.y - y) < r + 30;
  let n = 0;
  for (const o of E.talls) if (toca(o, o.r)) n += 2;
  for (const o of E.reac) if (toca(o, o.r)) n += 2;
  for (const o of E.punxes) if (toca(o, o.r)) n += 2;
  for (const o of fx.rings) if (toca(o, o.r1)) n += 0.5;
  for (const o of s.shots) if (toca(o, 6)) n += 0.5;
  if (s.hero.type === 'arnau') for (const c of s.tret.L) if (toca(c, 24)) n += 3; // el cavall de foc
  E.tapatCap += (clamp(n / 3, 0, 1) - E.tapatCap) * 0.3;
  if (E.tapatCap < 0.05) return;
  enemic(E, B, 0.68 * E.tapatCap);
  const h = s.hero;
  if (h.y > B.y - 3 && h.y < B.y + 40 && Math.abs(h.x - B.x) < 46) heroi(E);
}

// L'armadura de l'Escuder, plantada on ha parat el cop: tremola en clavar-se i fa pampallugues abans de caure
function armadura(E, a) {
  const neix = Math.min(1, a.fa / 0.16);
  const alpha = a.t < 1 && !ACC.calm ? 0.55 + 0.45 * Math.sin(E.time * 26) : 1;
  const lean = a.fa < 0.45 && !ACC.calm ? Math.sin(a.fa * 42) * 0.08 * (1 - a.fa / 0.45) : 0;
  drawSprite(E.v.ctx, 'escuder_arm', a.x, a.y, { res: E.res, scale: HEROI, sx: 1.14 - 0.14 * neix, sy: 0.84 + 0.16 * neix, alpha, lean });
}

// La Metxa del Cremallot: qui crema porta una flama al damunt, més petita com més a punt d'apagar-se
function crema(E, e) {
  const d = FOES[e.type];
  const k = clamp(e.crema / 0.5, 0.35, 1);
  const alt = (e.boss ? 15 : d.elit ? 11.5 : 8.5 * (1 - 0.4 * E.multitud)) * k;
  // al cap: el cos es continua veient
  const y = e.y - e.r * (d.scale || 1) * 2.75 - (d.fly ? 9 : 0);
  flama(E, e.x + (e.face < 0 ? 1.5 : -1.5), y, alt, e.id);
}

const COLOR = { rusc: '#ffcf4a', oliba: '#f4e6c8', encenser: '#cdbfe6', carambell: '#a9e4ff', orbes: '#62eaff', espurna: '#62eaff', baldufa: '#ff7a5a', polvora: '#ffb35a', tro: '#7ddcff', martell: '#cfd8e6', escut: '#a9c0d6', tall: '#eaf4ff', oli: '#ffb35a', fona: '#d8c4a0', cometa: '#7ab8ff', ganivet: '#ff6a5a', fantasma: '#bff0ff' };
export const colorDe = (a) => (a.own ? '#ffd98a' : a.ids.length > 1 ? colorFos(a.ids[1]) : COLOR[a.ids[0]] || '#f4bb45');

function artefacte(E, a, i) {
  const { ctx } = E.v;
  const { s, time } = E;
  const bob = ACC.calm ? 0 : Math.sin(time * 3.4 + i * 1.3) * 1.1;
  // Quan ataca, fa un bot: es veu d'on surt el cop
  const c = E.compas.get(a);
  const bot = c && !ACC.calm ? c.llum : 0;
  const n = s.slots.length;
  const molts = n > CUA.ample ? Math.max(0.74, 1 - 0.022 * (n - CUA.ample)) : 1; // amb la cua plena, una mica més petits
  const gran = (a.own ? 21 : a.ids.length > 1 ? 23 : 14.5 + a.lvl * 0.7) * (1 + 0.38 * bot) * molts;
  const y = a.y - 8 + bob - 2.5 * bot;
  const girat = a.swing ? -Math.sin((a.swing / 0.3) * Math.PI) * 1.5 : s.load >= 1 && !ACC.calm ? Math.sin(time * 40 + i) * 0.05 : 0;
  cosa(E, idDe(a), a.x, y, gran, girat);
  // La fona ensenya les pedres que porta carregades
  for (let j = 0; j < (a.stones || 0); j++) {
    const an = time * 5 + (j * TAU) / a.stones;
    pedra(ctx, a.x + Math.cos(an) * 10.5, y + Math.sin(an) * 6.5, 1.9, an * 2);
  }
}

// El fil que lliga l'heroi amb els artefactes: prim, apagat i per sota de tothom, que no sembli mai un raig ni tapi ningú.
// La càrrega de la fuetada no el fa brillar més: es veu en unes gotes de llum que hi corren a poc a poc.
function cordill(E) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  const n = s.slots.length;
  if (!n || s.whip) return;
  const col = llumDe(h.type);
  const L = [];
  ctx.beginPath();
  if (h.walk) {
    // Una corba que passa a prop de cada artefacte, de l'heroi fins a l'últim
    const P = [[h.x, h.y - 4], ...s.slots.map((a) => [a.x, a.y - 5])];
    let [x0, y0] = P[0];
    L.push(P[0]);
    for (let i = 1; i < P.length; i++) {
      const [cx, cy] = P[i];
      const ult = i === P.length - 1;
      const x1 = ult ? cx : (cx + P[i + 1][0]) / 2;
      const y1 = ult ? cy : (cy + P[i + 1][1]) / 2;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5;
        const u = 1 - t;
        L.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
      }
      [x0, y0] = [x1, y1];
    }
    for (const [x, y] of L) ctx.lineTo(x, y);
  } else if (n > 1) {
    // Quiet, una circumferència per cada roda, a la distància on ara és el primer de cada una
    for (let i = 0, a = -1; i < n; i++) {
      const q = roda(n, i);
      if (q.a === a) continue;
      a = q.a;
      const r = hyp(s.slots[i].x - h.x, s.slots[i].y - h.y);
      ctx.moveTo(h.x + r, h.y - 5);
      ctx.arc(h.x, h.y - 5, r, 0, TAU);
    }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = withAlpha(INK, h.walk ? 0.4 : 0.2);
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = withAlpha(col, h.walk ? 0.4 : 0.22);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  if (L.length < 2 || s.load < 0.12) return;
  const D = [0];
  for (let i = 1; i < L.length; i++) D.push(D[i - 1] + hyp(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  const tot = D[D.length - 1];
  const g = Math.round(1 + s.load * Math.min(5, tot / 16));
  ctx.fillStyle = withAlpha('#f4fbff', 0.35 + 0.35 * s.load);
  ctx.beginPath();
  for (let i = 0, j = 0; i < g; i++) {
    const d = ((i + (ACC.calm ? 0.5 : (E.time * 0.55) % 1)) / g) * tot;
    while (j < L.length - 2 && D[j + 1] < d) j++;
    const t = clamp((d - D[j]) / (D[j + 1] - D[j] || 1), 0, 1);
    const x = L[j][0] + (L[j + 1][0] - L[j][0]) * t;
    const y = L[j][1] + (L[j + 1][1] - L[j][1]) * t;
    const r = 0.9 + 0.6 * s.load * Math.sin((d / tot) * Math.PI);
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, TAU);
  }
  ctx.fill();
}

// L'escombrada de la fuetada
function fuetada(E) {
  const { ctx } = E.v;
  const { s } = E;
  const h = s.hero;
  if (!s.slots.length || !s.whip) return;
  ctx.globalCompositeOperation = 'lighter';
  {
    const k = Math.min(1, s.whip.t / R.whip);
    const f = Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.45 + 0.55 * s.whip.pow);
    for (const a of s.slots) {
      const r = hyp(a.x - h.x, a.y - h.y);
      const an = Math.atan2(a.y - h.y, a.x - h.x);
      const c = colorDe(a);
      // Una sola pinzellada: gruixuda on és l'artefacte i esfilada per on ha passat
      PZ.arc(ctx, h.x, h.y - 6, r, r, an, an - s.sense * 1.12, 4.3 * (0.6 + 0.4 * s.whip.pow), PZ.PUNTA, c, f * 0.85, r * 0.21, { llum: true, tinta: 0.28 });
    }
  }
  ctx.globalCompositeOperation = 'source-over';
}

function fanal(E, l) {
  const { ctx } = E.v;
  drawSprite(ctx, l.lit ? 'fanal_ences' : 'fanal', l.x, l.y, { res: E.res, scale: 1.45 });
}

// A sobre de cada fanal apagat, el que dona i quants enemics li falten. Va per damunt de tot.
// Un rètol del camp que cauria damunt d'un cap final no es pinta: el que s'ha de veure és ell
export const damuntCap = (E, x, y) => {
  const B = E.s.far ? null : E.s.boss;
  return !!B && !B.dead && Math.abs(x - B.x) < 44 && y > B.y - 82 && y < B.y + 12;
};

// Si el que hi ha en un punt del camp es veu a la pantalla. Si no, una fletxa a la vora diu cap a on és.
export function esVeu(E, gx, gy) {
  const { cv, u } = E.v;
  const x = (gx - E.cam.x) * E.S + E.ox;
  const y = (gy - E.cam.y) * E.S + E.oy;
  return x > 6 * u && x < cv.width - 6 * u && y > 66 * u && y < cv.height - 30 * u;
}

function plaques(E) {
  if (E.s.far) return FD.plaques(E);
  const { ctx, cv, u } = E.v;
  const { cam, S } = E;
  for (const l of E.s.lamps) {
    if (l.lit || !esVeu(E, l.x, l.y - 20) || damuntCap(E, l.x, l.y - 66)) continue;
    const n = String(Math.max(1, Math.ceil(l.need - l.fill)));
    const w = 23 + n.length * 6;
    // Sempre sencera dins de la pantalla i per sota del marcador
    const x = clamp(l.x - w / 2, cam.x + (6 * u - E.ox) / S, cam.x + (cv.width - 6 * u - E.ox) / S - w);
    const y = Math.max(l.y - 66 + (ACC.calm ? 0 : Math.sin(E.time * 2.4 + l.id) * 1.4), cam.y + (62 * u - E.oy) / S + 8);
    ctx.beginPath();
    ctx.roundRect(x, y - 8, w, 16, 8);
    ctx.fillStyle = 'rgba(20,18,26,0.88)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = withAlpha(FOC, l.near ? 1 : 0.7);
    ctx.stroke();
    cosa(E, PREMIS[l.prize].icon, x + 9.5, y, 14);
    retol(ctx, n, x + 18.5, y + 0.6, 11.5, l.near ? '#ffe2a6' : PAL.bone, 'left');
  }
}

// Damunt del mercader, el temps que li queda abans de marxar
function plaMercader(E) {
  const a = E.s.mercat.ara;
  if (!a || !esVeu(E, a.x, a.y - 20)) return;
  const { ctx } = E.v;
  const y = a.y - 47 + (ACC.calm ? 0 : Math.sin(E.time * 2.4) * 1.2);
  ctx.beginPath();
  ctx.roundRect(a.x - 19, y - 8, 38, 16, 8);
  ctx.fillStyle = 'rgba(20,18,26,0.88)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = withAlpha(ROSA, 0.85);
  ctx.stroke();
  cosa(E, 'botiga', a.x - 10, y, 13);
  ctx.fillStyle = '#3a3140';
  ctx.fillRect(a.x - 1, y - 1.5, 16, 3);
  ctx.fillStyle = ROSA;
  ctx.fillRect(a.x - 1, y - 1.5, 16 * clamp(a.t / MERCAT.dura, 0, 1), 3);
}

export function retol(ctx, text, x, y, size, color, align = 'center', font = 'Rebot Tinta') {
  ctx.font = `${size}px "${font}", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.24;
  ctx.strokeStyle = INK;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function recollible(E, p) {
  if (IND.esCaiguda(p)) return IND.caiguda(E, p);
  const { ctx } = E.v;
  const pop = Math.min(1, p.t * 5);
  if (p.k === 'ulti') return UD.medalla(E, p, pop);
  const y = p.y - 5 - Math.abs(Math.sin(E.time * 2.8 + p.x)) * 2.4 - Math.max(0, 1 - p.t * 3) * 10;
  if (p.k === 'cofre' || p.k === 'tresor') {
    const gros = p.k === 'tresor';
    if (p.fet || gros) {
      // El que ha caigut del cel i el tresor d'un cap final: espurnes que en pugen, perquè es vegin de lluny
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const t = ACC.calm ? i / 9 : (E.time * 0.42 + i / 9) % 1;
        lluir(ctx, p.x + Math.sin(i * 2.4 + t * 5) * (7 + 5 * t), p.y - 8 - 62 * t, 5.5 - 2.5 * t, PAL.gold, 0.9 * Math.sin(Math.PI * t));
      }
      lluir(ctx, p.x, p.y - 7, gros ? 58 : 38, PAL.gold, gros ? 0.75 : 0.5);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    drawSprite(ctx, 'cofre_or', p.x, p.y, { res: E.res, scale: (gros ? 1.62 : 1.15) * pop });
    return;
  }
  cosa(E, p.k === 'cor' ? 'heart' : 'coin', p.x, y, 12 * pop);
}

// ---------- El que vola ----------

// Una cuca de llum: el cos fosc, la cua encesa i dues ales. `ales`: obertes o mig plegades. El color diu el que val.
const LLUMS = ['#8dffd0', '#ffd97a', '#ff9ad8'];
const cuques = new Map();
function cuca(tipus, ales, px) {
  const key = `${tipus}|${ales}|${px}`;
  let cv = cuques.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const c = cv.getContext('2d');
  const color = LLUMS[tipus];
  // El full fa 26 unitats i té la cua al mig: el resplendor hi cap sencer
  c.scale(px / 26, px / 26);
  c.translate(3, 0.6);
  c.drawImage(halo(color, 0.3, 0.5), -1, 1.4, 22, 22);
  // Ales
  for (const m of [-1, 1]) {
    c.save();
    c.translate(10, 8.4);
    c.rotate(m * (ales ? 1.02 : 0.52));
    c.beginPath();
    c.ellipse(0, -4.6, 1.9, 4.5, 0, 0, TAU);
    c.fillStyle = 'rgba(214,232,240,0.6)';
    c.fill();
    c.lineWidth = 0.75;
    c.strokeStyle = withAlpha(INK, 0.85);
    c.stroke();
    c.restore();
  }
  // Cua encesa
  c.beginPath();
  c.ellipse(10, 12.8, 2.9, 4, 0, 0, TAU);
  c.lineWidth = 1.7;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.ellipse(9.5, 13.2, 1.4, 2.3, 0.2, 0, TAU);
  c.fillStyle = '#ffffff';
  c.fill();
  // Cap i antenes
  c.beginPath();
  c.ellipse(10, 8.5, 2.3, 2, 0, 0, TAU);
  c.fillStyle = '#2a2129';
  c.fill();
  c.lineWidth = 0.9;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.moveTo(9, 6.9);
  c.quadraticCurveTo(8.1, 5.2, 6.8, 5.1);
  c.moveTo(11, 6.9);
  c.quadraticCurveTo(11.9, 5.2, 13.2, 5.1);
  c.lineWidth = 0.7;
  c.stroke();
  cuques.set(key, cv);
  return cv;
}

function llumetes(E) {
  const { ctx } = E.v;
  const { s, cam, time, S } = E;
  const H = s.hero;
  for (const g of s.gems) {
    if (Math.abs(g.x - cam.x) > E.w + 8 || Math.abs(g.y - cam.y) > E.h + 8) continue;
    const t = g.v >= 12 ? 2 : g.v >= 4 ? 1 : 0;
    const m = [13.6, 17, 21][t];
    const f = g.x * 1.7 + g.y;
    const bat = ACC.calm ? 1 : Math.sin(time * 26 + f) > 0 ? 1 : 0;
    const im = cuca(t, bat, Math.round((m * S) / 6) * 6);
    const y = g.y - 2 + (ACC.calm ? 0 : Math.sin(time * 3.2 + f) * 1.3);
    // Les del riu s'apaguen: quan els queda poc, fan pampallugues
    const apaga = g.riu && !g.on && g.life < 3;
    if (apaga) ctx.globalAlpha = ACC.calm ? 0.5 : 0.3 + 0.7 * Math.abs(Math.sin(time * 9 + f));
    if (g.on) {
      // Vola cap a l'heroi, de cap
      ctx.save();
      ctx.translate(g.x, y);
      ctx.rotate(Math.atan2(H.y - g.y, H.x - g.x) + Math.PI / 2);
      ctx.drawImage(im, -m / 2, -m / 2, m, m);
      ctx.restore();
    } else ctx.drawImage(im, g.x - m / 2, y - m * 0.41, m, m);
    if (apaga) ctx.globalAlpha = 1;
  }
}

let osset = null;
function os(E, b) {
  const { ctx } = E.v;
  if (!osset) {
    osset = document.createElement('canvas');
    osset.width = 96;
    osset.height = 48;
    const c = osset.getContext('2d');
    c.translate(48, 24);
    c.scale(7, 7);
    const forma = () => {
      c.beginPath();
      c.moveTo(-3.4, -0.7);
      c.lineTo(3.4, -0.7);
      c.lineTo(3.4, 0.7);
      c.lineTo(-3.4, 0.7);
      for (const [x, y] of [[-3.9, -1], [-3.9, 1], [3.9, -1], [3.9, 1]]) {
        c.moveTo(x + 1.15, y);
        c.arc(x, y, 1.15, 0, TAU);
      }
    };
    forma();
    c.lineWidth = 1.5;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = '#e8dfc8';
    c.fill();
  }
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, b.x, b.y, 11, ACC.warn.hot, 0.75);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(E.time * 11);
  ctx.drawImage(osset, -6.4, -3.2, 12.8, 6.4);
  ctx.restore();
}

// Com és el rastre de cada cosa que es llança: color, llargada, gruix i si fa llum
// Cada rastre és del color de la mena del seu atac (vegeu MENES)
const ESTELES = { glac: ['#86d6ff', 20, 2.5, true], carta: ['#4fe6cf', 24, 2.7, true], ganivet: ['#ff6a7a', 18, 2.1, true], carnisser: ['#ff5468', 16, 2.9, true], moneda: ['#ffd98a', 14, 1.9, true], fona: ['#f2cf8a', 13, 1.9, false] };

function vol(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  for (const b of s.bombs) {
    const k = b.life < 1.4 && !ACC.calm ? 1 + Math.sin(time * 26) * 0.06 : 1;
    cosa(E, FOD.peca(E, 'polvora'), b.x, b.y - 5, 15, 0, k, k);
  }
  const bull = ACC.calm ? 0 : Math.floor(time * 10) * 1.7; // el traç «bull» com en un dibuix animat a mà (amb «menys moviment», no)
  for (const p of s.shots) {
    const an = p.vx != null ? Math.atan2(p.vy, p.vx) : 0;
    if (p.arc) {
      const k = Math.min(1, p.t / p.T);
      const z = Math.sin(k * Math.PI) * 34 + 6 * (1 - k);
      // Cap on va a la pantalla: endavant i, segons el tros de l'arc, amunt o avall
      const cap = Math.atan2(p.ty - p.y0 - (Math.PI * Math.cos(k * Math.PI) * 34 - 6), p.tx - p.x0);
      const c = FOD.to(E, p.by, '#ff7a2a');
      PZ.estela(ctx, p.x, p.y - z, cap, 24, 4.4, c, 0.85, p.tx * 0.31 + bull, { llum: true, tinta: 0.4, clar: '#ffe9b0' });
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, p.x, p.y - z, 12, FOD.to(E, p.by, '#ff8a3a'), 0.9);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      flama(E, p.x, p.y - z + 5, 12, Math.floor(p.tx));
      continue;
    }
    if (p.drop) {
      const k = clamp(p.t / p.T, 0, 1);
      const q = 1 - k * k;
      ctx.fillStyle = `rgba(4,3,8,${0.18 + 0.3 * k})`;
      ctx.beginPath();
      ctx.ellipse(p.tx, p.ty, p.r * (0.3 + 0.4 * k), p.r * (0.13 + 0.17 * k), 0, 0, TAU);
      ctx.fill();
      if (p.k === 'calamarsa') FE.pedraGlac(E, p, k);
      else if (p.k === 'puny') cosa(E, 'guant', p.tx, p.ty - 14 - 120 * q, 38, Math.PI, -1);
      else {
        const x = p.tx - 48 * q;
        const y = p.ty - 6 - 110 * q;
        PZ.estela(ctx, x, y, 1.16, 52, 3.6, FOD.to(E, p.by, '#7ab8ff'), 0.85, p.tx * 0.31 + bull, { llum: true, tinta: 0.35 });
        if (p.by === 'pluja') FE.estelGlac(E, x, y, 8.6, p.tx);
        else cosa(E, FOD.peca(E, 'cometa'), x, y, 17);
      }
      continue;
    }
    if (p.k === 'rafega') {
      rafega(E, p, an);
      continue;
    }
    if ((p.re && FE.vola(E, p, an, bull)) || TXD.vola(E, p, an)) continue;
    const [color, llarg, gruix, llum] = ESTELES[p.k] || ESTELES.fona;
    PZ.estela(ctx, p.x, p.y - 5, an, llarg, gruix, FOD.to(E, p.by, color), 0.8, p.vx * 0.13 + p.vy * 0.07 + bull, { llum, tinta: llum ? 0.35 : 0.5, clar: llum ? '#ffffff' : null });
    if (p.k === 'carta') drawSprite(ctx, 'carta', p.x, p.y - 2, { res: E.res, scale: 1.5, rot: an + (ACC.calm ? 0 : Math.sin(time * 14 + p.x * 0.05) * 0.35), flip: Math.cos(an) < 0 });
    else if (p.k === 'glac') cosa(E, 'glac', p.x, p.y - 5, 14, an);
    else if (p.k === 'ganivet') cosa(E, FOD.peca(E, 'ganivet'), p.x, p.y - 5, 12, an + Math.PI / 4);
    else if (p.k === 'os') PZ.punxa(ctx, p.x + Math.cos(an) * 6, p.y - 5 + Math.sin(an) * 6, an + Math.PI, 12, 3.1, '#efe3c4', 1, p.x * 0.1);
    else if (p.k === 'carnisser') cosa(E, 'ganivet', p.x, p.y - 5, 15, time * 21);
    else if (p.k === 'moneda') cosa(E, 'coin', p.x, p.y - 5, 7.5, 0, Math.max(0.2, Math.abs(Math.cos(time * 16))));
    else if (p.by === 'fona' && s.fos.de.fona) pedra(ctx, p.x, p.y - 5, 3.3, time * 9, FOD.to(E, 'fona'), '#ffffff');
    else pedra(ctx, p.x, p.y - 5, 3.1, time * 9);
  }
  for (const m of s.marks) {
    if (m.t <= 0) continue;
    if (m.k === 'carbo') {
      // El carbó del braser: fa una volta per l'aire i cau al mig de l'avís
      const [x, y, z, k] = enVol(m);
      ctx.fillStyle = `rgba(4,3,8,${0.16 + 0.26 * k})`;
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 3 + 2 * k, 1.4 + k, 0, 0, TAU);
      ctx.fill();
      const cap = Math.atan2(m.y - m.y0 - Math.PI * Math.cos(k * Math.PI) * 46, m.x - m.x0);
      PZ.estela(ctx, x, y - z, cap, 20, 3.8, '#ff7a2a', 0.8, m.x * 0.31 + bull, { llum: true, tinta: 0.45, clar: '#ffe9b0' });
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, x, y - z, 11, '#ff8a3a', 0.85);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      pedra(ctx, x, y - z, 3.4, time * 7 + m.x, '#3a2a26', '#ff9a3a');
    } else if (m.k === 'ferro' || m.k === 'cendra') {
      // Un tros de ferro que cau del cel; el del Forjador roent, encès. La pluja de cendra són brases més petites
      const petit = m.k === 'cendra';
      const k = clamp(m.t / m.T, 0, 1);
      const q = 1 - k * k;
      const x = m.x - 26 * q;
      const y = m.y - 4 - 150 * q;
      ctx.fillStyle = `rgba(4,3,8,${0.16 + 0.3 * k})`;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.r * (0.25 + 0.35 * k), m.r * (0.11 + 0.15 * k), 0, 0, TAU);
      ctx.fill();
      if (m.brasa) {
        PZ.estela(ctx, x, y, 1.4, 30, 3.2, '#ff7a2a', 0.8, m.x * 0.31 + bull, { llum: true, tinta: 0.4, clar: '#ffe9b0' });
        ctx.globalCompositeOperation = 'lighter';
        lluir(ctx, x, y, 12, '#ff8a3a', 0.8);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      } else PZ.estela(ctx, x, y, 1.4, 26, 2.6, '#b9c2cc', 0.55, m.x * 0.31 + bull, { tinta: 0.5 });
      pedra(ctx, x, y, petit ? 3.3 : 5, m.x * 0.7 + time * 3, m.brasa ? '#7a3a22' : '#4a4d58', m.brasa ? '#ffb35a' : '#9aa3b0');
    } else if (m.k === 'bomba') {
      // La bomba que acaben de matar: encara és a terra, a punt de petar
      const k = clamp(m.t / m.T, 0, 1);
      const p = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * 44);
      drawSprite(ctx, 'bomba_a', m.x, m.y, { res: E.res, scale: ESC * (1.05 + 0.25 * k), sx: 1 + 0.05 * p, sy: 1 - 0.04 * p, tint: '#fff1d0', tintA: 0.3 + 0.55 * p });
    }
  }
  for (const b of s.bolts) {
    if (b.buit) continue; // ja ha fet el seu cop: els seus germans no en faran cap més
    if (b.k === 'llum') {
      FD.bala(E, b);
      continue;
    }
    if (CPD.vola(E, b) || VLD.vola(E, b) || GDD.vola(E, b)) continue;
    if (b.k === 'pua') {
      // La punxa de l'espinós: fosca, amb la punta roent
      const an = Math.atan2(b.vy, b.vx);
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, b.x, b.y, 8, ACC.warn.hot, 0.6 * Math.min(1, b.life * 5));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      PZ.punxa(ctx, b.x + Math.cos(an) * 5, b.y + Math.sin(an) * 5, an + Math.PI, 10.5, 2.5, '#ffb070', Math.min(1, b.life * 5), b.x * 0.1);
      continue;
    }
    if (b.k === 'espurna') {
      // Les espurnes del martell
      const an = Math.atan2(b.vy, b.vx);
      const a = Math.min(1, b.life * 3);
      PZ.estela(ctx, b.x, b.y, an, 9, 2.6, '#ff8a2a', 0.8 * a, b.vx * 0.2 + bull, { llum: true, tinta: 0.4, clar: '#fff3c9' });
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, b.x, b.y, 8, ACC.warn.hot, 0.7 * a);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      continue;
    }
    if (b.k === 'gota') {
      // L'escopinada del tritó
      const an = Math.atan2(b.vy, b.vx);
      PZ.estela(ctx, b.x, b.y, an, 13, 3.4, '#5fd6c9', 0.85, b.vx * 0.2 + bull, { llum: true, tinta: 0.5, clar: '#e6fffb' });
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, b.x, b.y, 9, ACC.warn.hot, 0.7);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    } else if (b.k === 'punxa') {
      const an = Math.atan2(b.vy, b.vx);
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, b.x, b.y, 8, ACC.warn.hot, 0.6);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      PZ.punxa(ctx, b.x + Math.cos(an) * 4.5, b.y + Math.sin(an) * 4.5, an + Math.PI, 9.5, 2.3, '#e8dcb8', 1, b.x * 0.1);
    } else os(E, b);
  }
  // Les espores, per sobre de qui hi és a dins
  for (const e of s.foes) if (!e.dead && e.cloud) espores(E, e.x, e.y, e.cloud, 1, e.id);
  for (const g of s.gasos) espores(E, g.x, g.y, g.r, Math.min(1, g.life * 1.6), g.x);
  for (const g of s.ghosts) {
    if (g.k === 'follet' || g.k === 'anima') {
      (g.k === 'anima' ? OR.anima : FE.folletFoc)(E, g);
      continue;
    }
    const a = Math.min(1, g.life * 3) * 0.88;
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, g.x, g.y - 8, 14, FOD.to(E, g.by, '#4fe6cf'), 0.5 * a);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    cosa(E, FOD.peca(E, 'fantasma'), g.x, g.y - 9 + Math.sin(time * 6 + g.x * 0.05) * 1.6, 19, 0, g.face, 1, a);
  }
  for (const t of s.tops) {
    const gran = t.by === 'perpetu' ? 17 : 13.5;
    const col = t.by === 'perpetu' ? '#ffe09a' : FOD.to(E, t.by, '#f2cf8a');
    const a = time * 19;
    // El gir: dues pinzellades que es persegueixen als seus peus
    for (const m of [0, Math.PI]) PZ.arc(ctx, t.x, t.y, gran * 0.62, gran * 0.27, a + m, a + m - 2.5, gran * 0.085, PZ.PUNTA, col, 0.9, m + 1, { llum: true, tinta: 0.35, clar: '#fff6e0' });
    cosa(E, t.by === 'perpetu' ? 'baldufa' : FOD.peca(E, 'baldufa'), t.x, t.y - gran * 0.42, gran, Math.sin(time * 15) * 0.13, Math.cos(time * 23) > 0 ? 1 : -1);
  }
  for (const w of s.winds) remoli(E, w);
  TXD.damunt(E);
  for (const a of s.slots) {
    if (a.orbs) for (const [x, y] of a.orbs) orbe(E, x, y - 7, 1, FOD.to(E, 'orbes', ''));
    if (a.net) constel(E, a);
    if (a.shade && a.ids.includes('ombra')) ombraPropia(E, a.shade);
    if (a.neu) nevada(E, a.neu);
    if (a.bees) abelles(E, a);
    if (a.owls) for (const o of a.owls) oliba(E, o);
  }
}

// Les abelles: baten les ales de pressa i van de cap a qui piquen
function abelles(E, a) {
  const { ctx } = E.v;
  const m = a.own ? 11 : 10;
  ctx.globalCompositeOperation = 'lighter';
  const c = a.ids[0] === 'rusc' ? FOD.to(E, 'rusc', '#a2dc4e') : '#a2dc4e';
  for (const b of a.bees) lluir(ctx, b.x, b.y - 8, 8, c, 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  a.bees.forEach((b, i) => {
    const bat = !ACC.calm && Math.floor(E.time * 24 + i * 1.7) % 2;
    cosa(E, FOD.peca(E, 'rusc', bat ? 'abella2' : 'abella'), b.x, b.y - 8 + Math.sin(b.ph * 1.3) * 1.3, m, 0.16 * b.d * Math.sin(b.ph * 0.7), b.d);
  });
}

// L'òliba: plana per damunt de l'heroi i, quan ataca, cau amb les urpes al davant
function oliba(E, o) {
  const { ctx } = E.v;
  const y = o.y - o.z;
  if (o.to) {
    PZ.estela(ctx, o.x, y - 6, Math.atan2(o.ty - o.y0 + o.z0, o.tx - o.x0), 30, 5, FOD.to(E, 'oliba', '#ff6a7a'), 0.7, o.x0 * 0.1, { tinta: 0.4 });
    drawSprite(ctx, 'oliba_a', o.x, y, { res: E.res, scale: ESC, flip: o.d < 0 });
    return;
  }
  const b = ACC.calm ? 0 : Math.sin(E.time * 5.5 + o.cd);
  drawSprite(ctx, 'oliba', o.x, y + b * 1.2, { res: E.res, scale: ESC, flip: o.d < 0, sy: 1 + 0.06 * b, sx: 1 - 0.03 * b });
}

// Un encaputxat de la Processó: camina gronxant l'encenser
function monjo(E, [x, y, cap], i) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time * 5 + i * 1.4;
  const b = Math.abs(Math.sin(t));
  drawSprite(ctx, Math.sin(t * 0.5) > 0 ? 'monjo' : 'monjo_a', x, y - b * 1.4, { res: E.res, scale: ESC, flip: cap < 0, sy: 1 + (b - 0.5) * 0.04, lean: Math.sin(t) * 0.04 });
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x + cap * 6, y - 8, 9, '#ffb14a', 0.5);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// Una voluta de fum: entra gruixuda i es caragola fins que s'acaba, com la de la icona
function voluta(ctx, x, y, an, m, cap, color, a, llavor) {
  const P = [];
  for (let i = 0; i <= 13; i++) {
    const t = i / 13;
    const q = an + cap * (t * 5.4 - 1.2);
    const r = m * (1 - 0.8 * t) * (1 + 0.5 * Math.max(0, 0.25 - t));
    P.push([x + Math.cos(q) * r, y + Math.sin(q) * r * 0.86]);
  }
  PZ.pinta(ctx, P, m * 0.2, (t) => Math.min(1, t * 5) ** 0.6 * (1 - t) ** 0.5, color, a, llavor, { tinta: 0.42, clar: '#fff0dc', clarA: 0.35, vora: 0.8, tremola: 0.12 });
}
// El fum de l'encenser, a terra: borralls que giren a poc a poc i volutes a la vora, que diuen fins on crema
function fum(E, x, y, r, a, llavor, tenyit = '') {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time;
  ctx.globalAlpha = 0.6 * a;
  ctx.drawImage(halo('#6e3b26', 0.78, 0.66), x - r * 1.06, y - r * 1.06, r * 2.12, r * 2.12);
  ctx.globalAlpha = 0.3 * a;
  const n = Math.max(4, Math.round(r / 7));
  for (let i = 0; i < n; i++) {
    const an = llavor + (i / n) * TAU + t * 0.6;
    const q = r * (0.36 + 0.06 * Math.sin(t * 1.7 + i * 2.1));
    ctx.drawImage(halo(tenyit || '#f0b48a', 0.3, 0.5), x + Math.cos(an) * r * 0.64 - q, y + Math.sin(an) * r * 0.64 - q, q * 2, q * 2);
  }
  ctx.globalAlpha = 1;
  const v = r > 30 ? 6 : 4;
  for (let i = 0; i < v; i++) {
    const an = llavor + (i * TAU) / v + t * 0.42;
    const m = r * (r > 30 ? 0.27 : 0.33) * (1 + 0.12 * Math.sin(t * 1.3 + i * 2));
    voluta(ctx, x + Math.cos(an) * (r - m * 0.75), y + Math.sin(an) * (r - m * 0.75), an + Math.PI / 2 + t * 0.3, m, 1, tenyit || '#f0a868', 0.72 * a, llavor + i);
  }
}
// Les brases que puja el fum, per damunt de qui hi és a dins
function guspires(E, x, y, r, a, llavor) {
  const { ctx } = E.v;
  const t = ACC.calm ? 0 : E.time;
  const n = Math.round(4 + r * 0.2);
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const k = (t * 0.55 + i * 0.618 + llavor) % 1;
    const an = llavor + i * 2.399 + t * 0.35;
    const q = r * Math.sqrt(((i * 0.618) % 1) * 0.85 + 0.05);
    const m = 0.95 * (1 - k);
    const px = x + Math.cos(an) * q;
    const py = y + Math.sin(an) * q - k * 13;
    ctx.moveTo(px + m, py);
    ctx.arc(px, py, m, 0, TAU);
  }
  ctx.fillStyle = withAlpha('#ff9a3a', 0.85 * a);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

// L'Hivern: el gebre a terra, i la neu que hi cau
function gebre(E, r) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const t = ACC.calm ? 0 : E.time;
  ctx.globalAlpha = 0.34;
  ctx.drawImage(halo('#9fd2f5', 0.6, 0.55), h.x - r * 1.06, h.y - r * 1.06, r * 2.12, r * 2.12);
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const an = (i * TAU) / 4 - t * 0.7;
    PZ.arc(ctx, h.x, h.y, r * 0.98, r * 0.98, an, an + 1.05, 2.2, PZ.PUNTA, '#e6f7ff', 0.5, i, { tinta: 0.25, clar: null });
  }
}
function nevada(E, r) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const t = ACC.calm ? 0.3 : E.time;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const k = (t * (0.32 + 0.1 * (i % 3)) + i * 0.618) % 1;
    const an = i * 2.399 + Math.floor(t * (0.32 + 0.1 * (i % 3)) + i * 0.618) * 1.7;
    const q = r * Math.sqrt(((i * 0.381) % 1) * 0.92 + 0.02);
    const px = h.x + Math.cos(an) * q + Math.sin(t * 1.6 + i) * 3;
    const py = h.y + Math.sin(an) * q - (1 - k) * 34;
    const m = (0.7 + 0.8 * ((i * 0.37) % 1)) * Math.min(1, (1 - k) * 4, k * 6);
    ctx.moveTo(px + m, py);
    ctx.arc(px, py, m, 0, TAU);
  }
  ctx.fillStyle = 'rgba(240,250,255,0.9)';
  ctx.fill();
}

// Tot el que els artefactes fan a terra: es pinta abans que els personatges
function aTerra(E) {
  const { s } = E;
  if (s.mercat.ara) manta(E, s.mercat.ara);
  OR.aTerra(E);
  s.slots.forEach((a, i) => {
    if (a.ids[0] === 'encenser') fum(E, s.hero.x, s.hero.y, radiFum(s, a), 1, i, FOD.to(E, 'encenser', ''));
    if (a.monjos) a.monjos.forEach(([x, y], j) => fum(E, x, y, 24 * s.st.area, 0.8, j * 1.3));
    if (a.neu) gebre(E, a.neu);
  });
  esferes(E);
}

// El mercader: la manta amb el que porta, i el cercle on s'hi ha d'aturar qui hi vulgui parlar
function manta(E, a) {
  const { ctx } = E.v;
  const surt = clamp((MERCAT.dura - a.t) * 3.2, 0, 1);
  const marxa = a.t < 1.2 ? clamp(a.t / 1.2, 0, 1) : 1;
  const prop = hyp(a.x - E.s.hero.x, a.y - E.s.hero.y) < MERCAT.r;
  const pot = a.fora; // si encara no s'hi ha parlat (o se n'ha apartat), el cercle convida
  ctx.globalAlpha = surt * marxa;
  ctx.beginPath();
  ctx.arc(a.x, a.y, MERCAT.r, 0, TAU);
  ctx.fillStyle = withAlpha(ROSA, prop && pot ? 0.16 : 0.07);
  ctx.fill();
  if (pot) {
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -E.time * 4;
    ctx.strokeStyle = withAlpha(ROSA, prop ? 0.95 : 0.6);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  peca(ctx, 'terra_manta', a.x, a.y + 9, 1.3, false, E.res);
  ctx.globalAlpha = 1;
  const L = a.gen ? a.gen.filter((o) => !o.venut).map((o) => (MERCAT.coses[o.k] ? MERCAT.coses[o.k].icon : o.id)) : MERCAT.manta;
  L.forEach((nom, i) => cosa(E, nom, a.x + (i - (L.length - 1) / 2) * 10.5, a.y + 7.5 + (i % 2) * 2, 9.5, 0, 1, 1, surt * marxa));
}
function venedor(E, a) {
  const surt = clamp((MERCAT.dura - a.t) * 3.2, 0, 1);
  const bot = 1 - (1 - surt) ** 3;
  const y = a.y - 3 - (1 - bot) * 16;
  const res = ACC.calm ? 1 : 1 + Math.sin(E.time * 2.1) * 0.012;
  drawSprite(E.v.ctx, 'mercader', a.x, y, { res: E.res, scale: 0.9, flip: E.s.hero.x < a.x - 2, sy: res, alpha: Math.min(1, surt * 1.4) * (a.t < 1.2 ? clamp(a.t / 1.2, 0.15, 1) : 1) });
}

// El rellotge aturat: una esfera d'hores als peus de l'heroi; les busques corren i, de cop, es queden clavades. Fins on arriba ho diu
// la claror de terra, que creix
function esferes(E) {
  const { ctx } = E.v;
  for (const o of E.esferes) {
    const k = o.life / o.max;
    const r = o.r * (1 - (1 - Math.min(1, k * 2.8)) ** 3);
    const a = k < 0.62 ? 1 : 1 - (k - 0.62) / 0.38;
    ctx.globalAlpha = 0.26 * a;
    ctx.drawImage(halo('#e8c987', 0.8, 0.5), o.x - r * 1.05, o.y - r * 1.05, r * 2.1, r * 2.1);
    ctx.globalAlpha = 1;
    const m = 36 * (0.55 + 0.45 * Math.min(1, k * 6)); // l'esfera
    PZ.arc(ctx, o.x, o.y, m, m, 0.4, 0.4 + TAU * 0.985, 2, () => 1, '#d8b26a', 0.95 * a, 3, { tinta: 0.8, clar: '#fff1cf', clarA: 0.5, vora: 1.3 });
    for (let i = 0; i < 12; i++) {
      const an = (i * TAU) / 12;
      const llarg = i % 3 ? 0.13 : 0.24;
      PZ.pinta(ctx, [0, 0.5, 1].map((q) => [o.x + Math.cos(an) * m * (0.9 - llarg * q), o.y + Math.sin(an) * m * (0.9 - llarg * q)]), i % 3 ? 0.9 : 1.6, () => 1, '#ffe3a8', 0.95 * a, i, { tinta: 0.7, clar: null });
    }
    const volta = -Math.PI / 2 + 0.9 + 9 * (1 - Math.min(1, k * 2.2)) ** 2;
    for (const [an, l, w] of [[volta, 0.68, 1.5], [volta * 0.31 + 2.2, 0.42, 2.1]]) {
      PZ.pinta(ctx, [-0.16, 0.25, 0.6, 1].map((q) => [o.x + Math.cos(an) * m * l * q, o.y + Math.sin(an) * m * l * q]), w, PZ.FULLA, '#fff1cf', a, l * 9, { tinta: 0.8, clar: null, vora: 1.2 });
    }
  }
  // La glaçada: flors de gebre que surten del mig
  for (const o of E.gebres) {
    const k = o.life / o.max;
    const q = 1 - (1 - Math.min(1, k * 2.4)) ** 2;
    const a = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5;
    for (let i = 0; i < 9; i++) {
      const an = o.s + (i * TAU) / 9 + noise1(i * 1.9 + o.s, 5) * 0.2;
      const L = o.r * 1.15 * q * (0.72 + 0.28 * noise1(i * 2.7 + o.s, 3));
      const punt = (t, d = 0) => [o.x + Math.cos(an) * L * t - Math.sin(an) * d, o.y + Math.sin(an) * L * t + Math.cos(an) * d];
      PZ.pinta(ctx, [punt(0.14), punt(0.45, 0.8), punt(0.75, -0.6), punt(1)], 1.7, PZ.PUNTA, '#dff5ff', 0.85 * a, i, { tinta: 0.3, clar: null });
      for (const [t, m] of [[0.42, 1], [0.6, -1], [0.76, 1]]) PZ.pinta(ctx, [punt(t), punt(t + 0.07, m * L * 0.06), punt(t + 0.13, m * L * 0.1)], 1.2, PZ.PUNTA, '#dff5ff', 0.75 * a, i + t, { tinta: 0.25, clar: null });
    }
  }
}

function pedra(ctx, x, y, r, rot, color = '#8f8b96', clar = '#c4c0c8') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.3);
  ctx.lineTo(-r * 0.3, -r);
  ctx.lineTo(r * 0.8, -r * 0.7);
  ctx.lineTo(r, r * 0.3);
  ctx.lineTo(r * 0.1, r);
  ctx.lineTo(-r * 0.8, r * 0.6);
  ctx.closePath();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, -r * 0.35);
  ctx.lineTo(-r * 0.15, -r * 0.75);
  ctx.lineTo(r * 0.45, -r * 0.5);
  ctx.lineTo(-r * 0.1, -r * 0.1);
  ctx.closePath();
  ctx.fillStyle = clar;
  ctx.fill();
  ctx.restore();
}

// tenyit: el color que li dona l'altre, si és d'una fusió
function orbe(E, x, y, k, tenyit = '') {
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, x, y, (tenyit ? 11 : 9) * k, tenyit || PAL.spirit, tenyit ? 0.85 : 0.6);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  drawSprite(ctx, 'orbe', x, y, tenyit ? { res: E.res, scale: k, tint: tenyit, tintA: 0.5 } : { res: E.res, scale: k });
}

function constel(E, a) {
  const { ctx } = E.v;
  const P = a.net;
  // Els fils: un llampec de cada orbe al següent, que canvia de forma a cada instant
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    const q = P[(i + 1) % P.length];
    PZ.llamp(ctx, p[0], p[1] - 6, q[0], q[1] - 6, 1.45, MENES.llamp.color, 0.95, i * 5.1, ACC.calm ? 0 : E.time * 13);
  }
  for (const [x, y] of P) orbe(E, x, y - 6, 1.35);
}

function remoli(E, w) {
  const { ctx } = E.v;
  const r = w.r * E.s.st.area;
  const bullR = ACC.calm ? 0 : Math.floor(E.time * 10) * 1.7;
  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const k = i / 5;
    const rr = r * (0.26 + 0.6 * k);
    const y = -k * 46;
    const x = Math.sin(E.time * 4 + i * 0.8) * 3 * k;
    const a = E.time * (11 - i) + i;
    PZ.arc(ctx, x, y, rr, rr * 0.34, a, a + 4.1, 1.25 + 0.95 * k, PZ.FULLA, i % 2 ? '#ffb45a' : '#ff8436', 0.88 * (1 - 0.3 * k), i * 3.7 + bullR, { tinta: 0.5, clar: '#fff0c8', vora: 1.1 });
  }
  for (let i = 0; i < 5; i++) {
    const a = E.time * 7 + i * 1.3;
    const k = (i * 0.37 + E.time * 0.6) % 1;
    ctx.fillStyle = withAlpha(i % 2 ? '#ffe08a' : '#ff9a4a', 0.95);
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * r * (0.3 + 0.6 * k), -k * 44 + Math.sin(a) * r * 0.2, 1.9, 0.9, a, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function ombraPropia(E, o) {
  const { ctx } = E.v;
  const nom = HEROES[E.s.hero.type].sprite;
  const k = o.t / 0.16;
  const x = o.fx + (o.x - o.fx) * (1 - k);
  const y = o.fy + (o.y - o.fy) * (1 - k);
  // Quan salta d'un enemic a un altre, deixa dues imatges enrere
  if (k > 0.04) for (const [d, al] of [[0.55, 0.14], [0.28, 0.28]]) {
    const q = 1 - Math.min(1, k + d);
    drawSprite(ctx, postura(nom, '_a'), o.fx + (o.x - o.fx) * q, o.fy + (o.y - o.fy) * q, { res: E.res, scale: ESC, flip: o.face < 0, alpha: al, tint: '#0f3a3c', tintA: 0.9 });
  }
  drawSprite(ctx, postura(nom, '_a'), x, y, { res: E.res, scale: ESC, flip: o.face < 0, alpha: 0.72, tint: '#0f3a3c', tintA: 0.8 });
}

// Un tall de llum: una mitja lluna que escombra i s'aprima
function mitjaLluna(ctx, x, y, r, an, w, k, color, clar) {
  const cap = an - w + 2 * w * Math.min(1, k * 1.7); // fins on ha arribat el tall
  const cua = an - w + 2 * w * clamp(k * 1.7 - 0.75, 0, 1);
  if (cap - cua < 0.03) return;
  const n = 14;
  // f0, f1: entre quines parts del gruix va la forma (0, el tall; 1, el llom)
  const punt = (i, f) => {
    const q = i / n;
    const a = cua + (cap - cua) * q;
    const gruix = Math.sin(Math.min(1, q * 1.08) * Math.PI) ** 0.7 * r * 0.3 * (1 - k * 0.6);
    return [x + Math.cos(a) * (r - f * gruix), y + Math.sin(a) * (r - f * gruix)];
  };
  const forma = (f0, f1) => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) ctx.lineTo(...punt(i, f0));
    for (let i = n; i >= 0; i--) ctx.lineTo(...punt(i, f1));
    ctx.closePath();
  };
  forma(0, 1);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = withAlpha(INK, 0.75 * (1 - k));
  ctx.stroke();
  ctx.fillStyle = withAlpha(color, 0.95 * (1 - k * k));
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 5;
  ctx.strokeStyle = withAlpha(color, 0.3 * (1 - k));
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  if (!clar) return;
  // El fil de la fulla
  forma(0.06, 0.42);
  ctx.fillStyle = withAlpha(clar, 0.95 * (1 - k * k));
  ctx.fill();
}

// Una ratlla de llum d'un punt a un altre: comença ampla i s'aprima fins que desapareix
function ratlla(ctx, x0, y0, x1, y1, w, k, color, fons = INK) {
  // Una ratlla recta feta d'un sol cop de pinzell: entra gruixuda i s'esfila
  const P = [];
  for (let i = 0; i <= 6; i++) P.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6]);
  PZ.pinta(ctx, P, w * (1 - k) ** 1.6, TALL, color, 1 - k * k, x0 * 0.13 + y0 * 0.07, { tinta: 0.6, tremola: 0.16, vora: 1.4 * (1 - k), fons });
}

const TALL = (t) => Math.min(1, t * 12) ** 0.5 * (0.16 + 0.84 * (1 - t) ** 0.9);

// Un fil de pescar de l'enemic al munt: prim, surt fluix (fa panxa) i es tiba. No és un raig: és un cordill
const PRIM = (t) => 0.7 + 0.3 * Math.sin(t * Math.PI);
function fil(ctx, x0, y0, x1, y1, k, i) {
  const L = hyp(x1 - x0, y1 - y0) || 1;
  const panxa = L * 0.2 * (1 - k) ** 2 * (i % 2 ? 1 : -1);
  const [nx, ny] = [-(y1 - y0) / L, (x1 - x0) / L];
  const P = [];
  for (let j = 0; j <= 8; j++) {
    const t = j / 8;
    const b = 4 * t * (1 - t) * panxa;
    P.push([x0 + (x1 - x0) * t + nx * b, y0 + (y1 - y0) * t + ny * b]);
  }
  PZ.pinta(ctx, P, 0.85, PRIM, '#d9e6ff', 0.9 * (1 - k * k), i * 3.1 + x0 * 0.05, { tinta: 0.5, tremola: 0.1, vora: 0.9 * (1 - k), fons: '#1b2740' });
}

// La ràfega de l'Arna: una mitja lluna d'aire que avança, amb dues de més fines que la segueixen
function rafega(E, p, an) {
  const { ctx } = E.v;
  const k = clamp(p.life / 0.22, 0, 1); // al final s'esvaeix
  const n = 12;
  for (let j = 2; j >= 0; j--) {
    const r = p.r * (1.12 - j * 0.17);
    const w = 1.05 - j * 0.13;
    const cx = p.x - Math.cos(an) * (r + j * 10);
    const cy = p.y - 6 - Math.sin(an) * (r + j * 10);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = an - w + (2 * w * i) / n;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    for (let i = n; i >= 0; i--) {
      const a = an - w + (2 * w * i) / n;
      const g = Math.sin((i / n) * Math.PI) ** 0.8 * r * (0.3 - j * 0.07);
      ctx.lineTo(cx + Math.cos(a) * (r - g), cy + Math.sin(a) * (r - g));
    }
    ctx.closePath();
    if (!j) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = withAlpha(INK, 0.6 * k);
      ctx.stroke();
    }
    ctx.fillStyle = withAlpha(j ? '#4fe6cf' : '#d8fff6', k * (j ? 0.5 - j * 0.13 : 0.92));
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, p.x, p.y - 6, p.r * 1.25, '#4fe6cf', 0.4 * k);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// Una fulla que vola cap a `an`: mitja lluna prima, amb el tall clar al davant i tres línies d'aire al darrere
function fulla(ctx, x, y, an, r, w, cua, color, a) {
  const [tx, ty] = [r * (Math.cos(1.2) - 1), r * Math.sin(1.2)];
  const lluna = (g) => {
    ctx.beginPath();
    ctx.arc(-r, 0, r, -1.2, 1.2);
    ctx.quadraticCurveTo(-2 * g - tx, 0, tx, -ty);
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(an);
  ctx.fillStyle = withAlpha(color, 0.5 * a);
  for (const [q, l] of [[-0.6, 0.55], [0.04, 1], [0.58, 0.7]]) {
    const x0 = -w - r * q * q * 0.6;
    ctx.beginPath();
    ctx.moveTo(x0, r * q - 0.8);
    ctx.lineTo(x0 - cua * l, r * q);
    ctx.lineTo(x0, r * q + 0.8);
    ctx.fill();
  }
  ctx.lineJoin = 'round';
  lluna(w);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = withAlpha(INK, 0.9 * a);
  ctx.stroke();
  ctx.fillStyle = withAlpha(color, a);
  ctx.fill();
  lluna(w * 0.42);
  ctx.fillStyle = withAlpha('#fff0f1', a);
  ctx.fill();
  ctx.restore();
}

function tallades(E) {
  const { ctx } = E.v;
  for (const t of E.talls) mitjaLluna(ctx, t.x, t.y - 6, t.r, t.an, t.w, t.life / t.max, FOD.to(E, 'tall', '#ff5468'), '#ffe3e6');
  // L'estrebada del Pescallunes: un fil de cada enemic cap al munt, que es tiba i es desfà
  for (const o of E.estrebades) {
    const k = o.life / o.max;
    o.de.forEach(([x, y], i) => fil(ctx, x, y - 7, o.x, o.y - 7, k, i));
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, o.x, o.y - 7, 16 * (1 - k * 0.4), '#cfe0ff', 0.6 * (1 - k));
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const f of E.fils) {
    const k = f.life / f.max;
    // Dues mitges llunes que surten de l'heroi i volen, una cap a cada banda, fins a la vora de la pantalla. Mai una ratlla sencera: semblaria un raig
    const L = 14 + hyp(E.w, E.h) * 1.05 * k ** 0.9;
    for (const an of [f.an, f.an + Math.PI]) {
      const [c, g] = [Math.cos(an), Math.sin(an)];
      const [x, y] = [f.x + c * L, f.y - 5 + g * L];
      if (Math.abs(x - E.cam.x) > E.w + 60 || Math.abs(y - E.cam.y) > E.h + 60) continue;
      fulla(ctx, x, y, an, 11 + f.w * 0.8, f.w * 0.42, Math.min(L * 0.8, 44), '#f0405a', 1 - k ** 4);
    }
  }
  for (const o of E.ratlles) ratlla(ctx, o.x0, o.y0 - 8, o.x1, o.y1 - 8, o.w || 5.2, o.life / o.max, o.color || '#35d6bd', o.fons || '#0c2a2e');
  // La cuirassa esclata en punxes que surten de cop i es desfan
  for (const p of E.punxes) {
    const k = p.life / p.max;
    const llarg = (p.r - 13) * (1 - (1 - Math.min(1, k * 3.2)) ** 2);
    const a = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
    for (let i = 0; i < 12; i++) {
      const an = (i / 12) * TAU + noise1(i * 1.3 + p.s, 3) * 0.16;
      const m = 0.7 + 0.3 * (0.5 + 0.5 * noise1(i * 2.1 + p.s, 5));
      PZ.punxa(ctx, p.x + Math.cos(an) * 12, p.y - 6 + Math.sin(an) * 12, an, llarg * m, 2.2, i % 3 ? '#a2dc4e' : '#eaffc4', a, i + p.s);
    }
  }
  // Les arrels de la Flor: surten de terra de cop, tortes, i s'hi tornen a enfonsar
  for (const p of E.arrels) {
    const k = p.life / p.max;
    const surt = 1 - (1 - Math.min(1, k * 4)) ** 2;
    const a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    const n = p.k === 'tija' ? 16 : 3;
    for (let i = 0; i < n; i++) {
      const volta = p.k === 'tija';
      const an0 = (i / n) * TAU + p.s;
      const x = p.x + (volta ? Math.cos(an0) * p.r * 0.86 : (i - 1) * 3.4);
      const y = p.y + (volta ? Math.sin(an0) * p.r * 0.86 : (i === 1 ? 1.5 : -1));
      const an = -Math.PI / 2 + noise1(i * 2.3 + p.s, 3) * 0.5 + (volta ? Math.cos(an0) * 0.45 : (i - 1) * 0.3);
      const llarg = (volta ? 15 : 9 + 5 * (i === 1)) * surt * (0.8 + 0.2 * noise1(i * 1.7 + p.s, 5));
      PZ.punxa(ctx, x, y, an, llarg, volta ? 3 : 2.5, '#6a4b33', a, i + p.s);
      PZ.punxa(ctx, x + Math.cos(an) * llarg * 0.45, y + Math.sin(an) * llarg * 0.45, an + (i % 2 ? 1 : -1) * 0.9, llarg * 0.34, 1.3, '#d9cba4', a, i + p.s + 9);
    }
  }
  // El cor que batega: s'infla i s'esvaeix
  for (const b of E.batecs) {
    const k = b.life / b.max;
    const m = 0.45 + 0.8 * (1 - (1 - k) ** 2);
    cosa(E, 'heart', b.x, b.y - 30 - 6 * k, 30, 0, m, m, 0.72 * (1 - k) ** 0.9);
  }
}

// ---------- Escena ----------

function escena(E) {
  const { ctx } = E.v;
  const { s, cam, time } = E;
  const dins = (o, m = 26) => Math.abs(o.x - cam.x) < E.w + m && o.y - cam.y > -E.h - 8 && o.y - cam.y < E.h + 50;
  // Ombres, totes d'un sol traç
  ctx.beginPath();
  const L = [];
  for (const e of s.foes) {
    if (e.dead || e.sota || GDD.amagat(e) || CPD.amagat(e) || !dins(e)) continue;
    polsim(ctx, e.x, e.y, e.r * (FOES[e.type].fly ? 0.85 : 1.12) * (1 - 0.3 * (e.air || e.bot || 0)));
    L.push([e.y, 0, e]);
  }
  // Com més n'hi ha a la vista, més s'apaguen ells i les seves marques: el que s'ha de veure són els atacs
  E.multitud += (clamp((L.length - 22) / 44, 0, 1) - E.multitud) * 0.05;
  for (const o of s.coses) {
    if (o.trencada || Math.abs(o.x - cam.x) > E.w + 48 || o.y - cam.y < -E.h - 24 || o.y - cam.y > E.h + 100) continue;
    L.push([o.cy, 6, o]);
    ctx.moveTo(o.cx + o.a + o.r * 1.25, o.cy + 1);
    ctx.ellipse(o.cx, o.cy + 1, o.a + o.r * 1.25, o.r * 0.95, 0, 0, TAU);
  }
  for (const l of s.lamps) if (dins(l, 60)) L.push([l.y, 1, l]), polsim(ctx, l.x, l.y, 9);
  for (const j of s.jars) if (dins(j)) L.push([j.y, 2, j]), polsim(ctx, j.x, j.y, 7);
  for (const p of s.picks) if (dins(p) && !FE.tapat(E, p)) L.push([p.y, 3, p]), polsim(ctx, p.x, p.y, 5);
  for (const c of s.cofres) if (dins(c)) L.push([c.y, 10, c]), polsim(ctx, c.x, c.y, 14);
  s.slots.forEach((a, i) => {
    L.push([a.y, 4, a, i]);
    polsim(ctx, a.x, a.y, 5);
  });
  L.push([s.hero.y, 5]);
  polsim(ctx, s.hero.x, s.hero.y, 8 * UD.gegant(E));
  const ve = s.mercat.ara;
  if (ve && dins(ve, 60)) L.push([ve.y - 3, 9, ve]), polsim(ctx, ve.x, ve.y - 3, 10);
  // El portal queda sempre darrere de qui hi entra
  if (s.portal) for (const p of s.portal.portes) if (dins(p, 90)) L.push([p.y - 11, 11, p]);
  const arm = s.tret.arm;
  IND.ombres(E, dins, (x, y, r) => polsim(ctx, x, y, r));
  MCD.ombres(E, dins, (x, y, r) => polsim(ctx, x, y, r));
  VLD.ombres(E, dins, (x, y, r) => polsim(ctx, x, y, r));
  CPD.ombres(E, dins, (x, y, r) => polsim(ctx, x, y, r));
  GDD.ombres(E, dins, (x, y, r) => polsim(ctx, x, y, r));
  UD.ombres(E, (x, y, r) => polsim(ctx, x, y, r));
  IND.ordena(E, L, dins);
  if (arm) {
    L.push([arm.y, 7, arm]);
    polsim(ctx, arm.x, arm.y, 9);
  }
  for (const a of s.slots) {
    if (a.owls) for (const o of a.owls) polsim(ctx, o.x, o.y, 8.5 - 3.5 * clamp(o.z / 60, 0, 1));
    if (a.monjos) a.monjos.forEach((m, i) => (L.push([m[1], 8, m, i]), polsim(ctx, m[0], m[1], 7)));
  }
  ctx.fillStyle = 'rgba(4,3,8,0.42)';
  ctx.fill();
  FE.peus(E, dins);
  VI.llindar(E);
  IND.peus(E);
  if (arm) {
    // El que li queda de fer d'esquer: un cercle als peus que es va buidant
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = withAlpha('#ffa63c', 0.8);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(arm.x, arm.y, 12.5, 5.8, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(arm.t / TRETS.escuder.q.planta[s.tret.rang], 0, 1));
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  llumetes(E);
  if (s.load > 0.02 && !s.whip) {
    // La fuetada carregada: un cercle als peus que es tanca
    const h = s.hero;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = withAlpha(s.load >= 1 ? '#ffffff' : llumDe(h.type), 0.35 + 0.5 * s.load);
    ctx.lineWidth = s.load >= 1 ? 1.7 : 1.2;
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, 11.5, 5.4, 0, -Math.PI / 2, -Math.PI / 2 + TAU * s.load);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  if (s.gas > 0.02 || s.hero.snare > 0) {
    // Respirant espores (el cercle es va omplint: cal sortir-ne) o enganxat en una teranyina
    const h = s.hero;
    ctx.lineCap = 'round';
    if (s.hero.snare > 0) {
      ctx.strokeStyle = withAlpha('#f1f4ff', 0.75);
      ctx.lineWidth = 0.9;
      for (const q of [0.7, 1]) {
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, 9 * q, 4.4 * q, 0, 0, TAU);
        ctx.stroke();
      }
    }
    if (s.gas > 0.02) {
      ctx.strokeStyle = withAlpha(VERI, 0.95);
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(h.x, h.y, 14, 6.6, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(s.gas / 0.45, 0, 1));
      ctx.stroke();
    }
  }
  cordill(E);
  FOD.dura(E);
  if (s.far) FD.ordena(E, L);
  FE.ordena(E, L, dins);
  MCD.ordena(E, L, dins);
  VLD.ordena(E, L, dins);
  GDD.ordena(E, L, dins);
  CPD.ordena(E, L);
  UD.ordena(E, L);
  TXD.ordena(E, L);
  L.sort((a, b) => a[0] - b[0]);
  for (const [, k, o, i] of L) {
    if (k === 0) {
      enemic(E, o);
      if (o.crema > 0) crema(E, o);
      FE.marca(E, o);
    }
    else if (k === 1) fanal(E, o);
    else if (k === 2) drawSprite(ctx, 'gerra', o.x, o.y, { res: E.res, scale: COSA });
    else if (k === 3) recollible(E, o);
    else if (k === 4) artefacte(E, o, i);
    else if (k === 6) objecte(E, o);
    else if (k === 7) armadura(E, o);
    else if (k === 8) monjo(E, o, i);
    else if (k === 9) venedor(E, o);
    else if (k === 10) OR.cofre(E, o);
    else if (k === 11) VI.portal(E, o);
    else if (k === 20) o();
    else heroi(E);
  }
  // Les llums, per sobre de tot
  ctx.globalCompositeOperation = 'lighter';
  for (const a of s.slots) {
    const c = E.compas.get(a);
    const bot = c ? c.llum : 0; // el que acaba d'atacar brilla
    lluir(ctx, a.x, a.y - 8, (a.own ? 17 : 12) + 3 * s.load + 9 * bot, a.menes && a.menes[0] && bot ? MENES[a.menes[0]].color : colorDe(a), 0.2 + 0.1 * s.load + (s.whip ? 0.25 : 0) + 0.6 * bot);
  }
  for (const o of s.coses) {
    if (o.trencada || !COSES[o.nom].llums || !dins(o, 60)) continue;
    for (const [x, y, r, color, a] of COSES[o.nom].llums) lluir(ctx, o.x + (o.m ? -x : x), o.y + y, r * 0.8 + noise1(time * 4.1, o.x) * 2, color, a * 0.42);
  }
  for (const l of s.lamps) if (l.lit && dins(l, 60)) lluir(ctx, l.x, l.y - 44, 30 + noise1(time * 4, l.id) * 2, '#ffcf8a', 0.55);
  for (const p of s.picks) if (dins(p) && p.k !== 'ulti' && !IND.esCaiguda(p) && !FE.tapat(E, p)) lluir(ctx, p.x, p.y - 6, p.k === 'tresor' ? 40 : p.k === 'cofre' ? 24 : 12, p.k === 'cor' ? '#ff7a6a' : '#ffd98a', 0.4);
  for (const c of s.cofres) if (dins(c)) OR.llumCofre(E, c);
  // El llum de dins de l'armadura plantada, i el fanal del Fanaler quan té la llum d'un fanal a tocar
  if (ve && dins(ve, 60)) {
    // La poció de la mà i el fanalet del cinturó
    const m = s.hero.x < ve.x - 2 ? -1 : 1;
    lluir(ctx, ve.x + m * 12, ve.y - 17, 9 + noise1(time * 3, 8) * 1.5, ROSA, 0.6);
    lluir(ctx, ve.x - m * 1.5, ve.y - 9, 8 + noise1(time * 6, 9) * 1.5, '#ffb35a', 0.7);
  }
  if (arm) lluir(ctx, arm.x, arm.y - 25, 12 + noise1(time * 6, 3) * 1.5, '#ffa63c', 0.6);
  for (const f of s.tret.focs) lluir(ctx, f.x, f.y - 6, 9, '#ffe0a8', 0.85);
  if (s.hero.type === 'cremallot' && s.tret.metxa >= TRETS.cremallot.q.llarg) lluir(ctx, s.hero.x, s.hero.y - 22, 10 + noise1(time * 8, 7) * 2, '#ffb35a', 0.6);
  MCD.llums(E, dins);
  VLD.llums(E);
  GDD.llums(E);
  CPD.llums(E);
  if (s.tret.llum) lluir(ctx, s.hero.x + s.hero.face * 6, s.hero.y - 11, 15 + noise1(time * 7, 5) * 2, '#ffcf8a', 0.7);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  fuetada(E);
  s.slots.forEach((a, i) => {
    if (a.ids[0] === 'encenser') guspires(E, s.hero.x, s.hero.y, radiFum(s, a), 1, i);
    if (a.monjos) a.monjos.forEach(([x, y], j) => guspires(E, x, y, 22, 0.9, j * 0.37));
  });
  vol(E);
  tallades(E);
  VLD.rabia(E, dins);
  VLD.sobre(E);
  CPD.sobre(E);
  FE.sobre(E);
  FOD.sobre(E);
  UD.sobre(E);
  OR.sobre(E);
  IND.sobre(E, dins);
  // La vida del que porta premi, i qui està atordit
  for (const e of s.foes) {
    if (e.dead || e.sota || GDD.amagat(e) || CPD.amagat(e) || !dins(e)) continue;
    const d = FOES[e.type];
    if (d.elit) {
      // Damunt del cap, per sobre de tothom: la marca dels forts i la vida que li queda
      const dalt = e.y - sprite(d.sprite, E.res).oy * escala(d);
      barreta(ctx, e.x, dalt - 3, d.mini ? 36 : 24, e.hp / e.maxHp);
      if (e.stun <= 0.1 && !(e.daze > 0)) cosa(E, 'elite', e.x, dalt - 11 + (ACC.calm ? 0 : Math.sin(time * 3 + e.id) * 0.8), 12);
    }
    if (e.stun > 0.1 && !(e.gel > s.t) && !(e.atur > s.t)) cosa(E, 'stun', e.x, e.y - 30, 9, Math.sin(time * 9) * 0.3);
    else if (e.daze > 0) cosa(E, 'stun', e.x, e.y - sprite(d.sprite, E.res).oy * escala(d) - (d.elit ? 11 : 4), 13, Math.sin(time * 9) * 0.3);
    // La Flor, tancada: una bona fuetada. El Forjador, roent: una bomba
    if (e.shut > 0) senya(E, 'arrencada', e.x, e.y - sprite(`${d.sprite}2_tancada`, E.res).oy * escala(d) - 8);
    else if (e.roent && e.st !== 'canvi') senya(E, 'polvora', e.x, e.y - sprite(d.sprite, E.res).oy * escala(d) - 8);
  }
}

// El que venç un cap final que es protegeix, dit sense paraules: un dibuixet que batega a sobre seu, sense sortir mai de la pantalla ni ficar-se sota la barra
// de la seva vida
function senya(E, nom, x, y) {
  const { ctx } = E.v;
  x = clamp(x, E.cam.x - E.w + 14, E.cam.x + E.w - 14);
  y = clamp(y, E.cam.y - E.h + 45, E.cam.y + E.h - 70);
  const k = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(E.time * 7);
  const r = 10.5 + k;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = withAlpha(INK, 0.8);
  ctx.fill();
  ctx.strokeStyle = withAlpha(FOC, 0.6 + 0.4 * k);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  cosa(E, nom, x, y, 14 + 1.5 * k);
}

function barreta(ctx, x, y, w, k) {
  ctx.fillStyle = INK;
  ctx.fillRect(x - w / 2 - 0.8, y - 0.8, w + 1.6, 3.6);
  ctx.fillStyle = '#33201f';
  ctx.fillRect(x - w / 2, y, w, 2);
  ctx.fillStyle = PAL.ember;
  ctx.fillRect(x - w / 2, y, w * clamp(k, 0, 1), 2);
}

// Brases que van dels enemics morts al fanal que s'encén
function brases(E) {
  const { ctx } = E.v;
  ctx.globalCompositeOperation = 'lighter';
  for (const b of E.brases) {
    const k = b.t / b.T;
    if (k < 0) continue;
    const e = k * k * (3 - 2 * k);
    const x = b.x0 + (b.x1 - b.x0) * e + Math.sin(k * Math.PI) * b.cx;
    const y = b.y0 + (b.y1 - b.y0) * e - Math.sin(k * Math.PI) * b.cy;
    lluir(ctx, x, y, 5.5, FOC, 0.9);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff0c8';
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- Marcador ----------

function marcador(E) {
  const { ctx, cv, u } = E.v;
  const { s, time } = E;
  const W = cv.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Una mica d'ombra a dalt, perquè el marcador es llegeixi damunt de qualsevol cosa
  const g = ctx.createLinearGradient(0, 0, 0, 74 * u);
  g.addColorStop(0, 'rgba(8,8,12,0.72)');
  g.addColorStop(1, 'rgba(8,8,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 74 * u);

  // La barra de dalt: el que falta per al nivell següent
  const bh = 7 * u;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, bh + 2 * u);
  ctx.fillStyle = '#1d2a33';
  ctx.fillRect(0, 0, W, bh);
  ctx.fillStyle = E.nivellT > 0 ? '#ffffff' : PAL.spirit;
  ctx.fillRect(0, 0, W * clamp(E.xp, 0, 1), bh);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(0, 0, W * clamp(E.xp, 0, 1), bh * 0.36);

  const y1 = 25 * u;
  // Cors
  const n = Math.ceil(s.hero.maxHp / 2);
  const hs = Math.round(Math.min(21, 104 / Math.min(n, 5)) * u);
  const jig = E.malT > 0 ? Math.sin(E.malT * 60) * 3 * u * E.malT : 0;
  for (let i = 0; i < n; i++) {
    const left = s.hero.hp - i * 2;
    const nom = left >= 2 ? 'heart' : left === 1 ? 'heartHalf' : 'heartEmpty';
    ctx.drawImage(icon(nom, hs), Math.round(10 * u + (i % 5) * hs * 0.96 + jig), Math.round(y1 - hs / 2 + Math.floor(i / 5) * hs * 0.86));
  }
  // El tret de l'heroi, sota dels cors: la icona i, al voltant, el que li falta per tornar a estar a punt
  {
    const d = TRETS[s.hero.type];
    const r = 11.5 * u;
    const x = 10 * u + r;
    const y = y1 + hs / 2 + Math.floor((n - 1) / 5) * hs * 0.86 + 6 * u + r;
    const ap = tretApunt(s);
    const pop = E.tretT || 0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = 'rgba(24,22,31,0.82)';
    ctx.fill();
    ctx.lineWidth = 1.2 * u;
    ctx.strokeStyle = 'rgba(107,102,115,0.7)';
    ctx.stroke();
    if (ap > 0.01) {
      ctx.beginPath();
      ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * ap);
      ctx.lineWidth = 2 * u;
      ctx.lineCap = 'round';
      ctx.strokeStyle = ap >= 1 ? PAL.gold : withAlpha(llumDe(s.hero.type), 0.9);
      ctx.stroke();
    }
    const q = r * 1.55 * (1 + 0.45 * pop);
    ctx.globalAlpha = ap >= 1 ? 1 : 0.5;
    ctx.drawImage(icon(d.icon, Math.round(q)), x - q / 2, y - q / 2, q, q);
    ctx.globalAlpha = 1;
    // Al costat, l'or
    if (!s.far) OR.comptador(E, x + 2 * r + 9 * u, y); // dalt del far no hi ha res per comprar
    E.racons[0] = y + r;
  }
  // Nivell i morts
  retol(ctx, T('Nivell {n}', { n: s.level }), W - 11 * u, y1 - 1 * u, 16 * u * (1 + 0.25 * E.nivellT), PAL.spirit, 'right');
  ctx.drawImage(icon('skull', Math.round(14 * u)), W - 25 * u, y1 + 11 * u, 14 * u, 14 * u);
  retol(ctx, String(s.kills), W - 28 * u, y1 + 19 * u, 13 * u, PAL.bone, 'right');
  IND.idols(E, W - 34 * u - ctx.measureText(String(s.kills)).width, y1 + 18 * u);
  E.racons[1] = FE.cadena(E, y1 + 33 * u) || y1 + 27 * u;

  // El rellotge i els fanals; o la vida del cap; o, amb el portal obert, el que s'hi està farmejant
  const b = s.boss;
  let y2 = y1 + 19 * u;
  if (s.far) y2 = FD.marcador(E, y1);
  else if (b && !CPD.imposa(b)) y2 = y1; // encara està entrant: ni nom ni barra
  else if (b) {
    const nom = tr(FOES[b.type].name);
    const ple = CPD.imposa(b);
    retol(ctx, nom, W / 2, y1 - 2 * u, 16 * u, PAL.bone);
    const bw = 134 * u;
    const x = Math.round(W / 2 - bw / 2);
    const y = Math.round(y1 + 12 * u);
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1.5 * u, y - 1.5 * u, bw + 3 * u, 10 * u);
    ctx.fillStyle = '#33201f';
    ctx.fillRect(x, y, bw, 7 * u);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(x, y, bw * clamp(E.capHp, 0, ple), 7 * u);
    ctx.fillStyle = PAL.ember;
    ctx.fillRect(x, y, bw * clamp(b.hp / b.maxHp, 0, ple), 7 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(x, y, bw * clamp(b.hp / b.maxHp, 0, ple), 2.4 * u);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(Math.round(x + bw / 2 - 0.7 * u), y - 2.5 * u, Math.round(1.5 * u), 12 * u);
  } else {
    y2 = VI.rellotge(E, y1);
    if (!s.portal) for (let i = 0; i < FANALS; i++) {
      const x = W / 2 + (i - (FANALS - 1) / 2) * 12.5 * u;
      const y = y2;
      const on = i < s.lit;
      ctx.beginPath();
      ctx.moveTo(x, y - 5.4 * u);
      ctx.quadraticCurveTo(x + 5 * u, y, x + 3.1 * u, y + 3.2 * u);
      ctx.quadraticCurveTo(x, y + 6 * u, x - 3.1 * u, y + 3.2 * u);
      ctx.quadraticCurveTo(x - 5 * u, y, x, y - 5.4 * u);
      ctx.lineWidth = 2.6 * u;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = on ? FOC : '#37343f';
      ctx.fill();
      if (on) {
        ctx.fillStyle = '#fff0c8';
        ctx.beginPath();
        ctx.ellipse(x, y + 1.6 * u, 1.3 * u, 2.1 * u, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
  // El que passa ara mateix: la icona i el temps que li queda
  const fa = s.fets.ara;
  if (fa && !b) {
    const f = FETS[fa.id];
    const q = Math.round(19 * u);
    const bw = 46 * u;
    const alt = q + 5 * u;
    const ample = q + bw + 17 * u;
    const x = Math.round(W / 2 - ample / 2);
    const y = Math.round(y2 + (s.portal ? -4 : 11) * u);
    ctx.beginPath();
    ctx.arc(x + alt / 2, y + alt / 2, alt / 2, Math.PI / 2, -Math.PI / 2);
    ctx.arc(x + ample - alt / 2, y + alt / 2, alt / 2, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20,18,26,0.82)';
    ctx.fill();
    ctx.lineWidth = 1.2 * u;
    ctx.strokeStyle = withAlpha(fa.id === 'lluna' ? '#ff7a6a' : PAL.gold, 0.7);
    ctx.stroke();
    ctx.drawImage(icon(f.icon, q), x + 4 * u, y + 2.5 * u, q, q);
    const bx = Math.round(x + q + 8 * u);
    const by = Math.round(y + alt / 2 - 2.5 * u);
    ctx.fillStyle = INK;
    ctx.fillRect(bx - u, by - u, bw + 2 * u, 7 * u);
    ctx.fillStyle = '#33303c';
    ctx.fillRect(bx, by, bw, 5 * u);
    ctx.fillStyle = fa.id === 'lluna' ? '#ff7a6a' : PAL.gold;
    ctx.fillRect(bx, by, bw * clamp(fa.t / f.dura, 0, 1), 5 * u);
  }
  motxilla(E);
  OR.filera(E);
  fletxes(E);
  UD.boto(E);
  if (E.avis && !E.obert && !E.mirat) (E.avis.fusio ? FOD : E.avis.reaccio ? FE : { cartell }).cartell(E, E.avis);
  if (E.gest) gest(E);
  if (E.pista && (!E.avis || E.gest) && !(E.fitxaT > 0)) { // la fitxa d'un portal surt al mateix lloc
    const L = tr(E.pista).split('\n');
    // Amb la lletra grossa o en un idioma de paraules llargues, s'encongeix fins que hi cap
    const mida = 14 * u * ACC.text;
    ctx.font = `600 ${mida}px "Rebot Text", sans-serif`;
    const ample = Math.max(...L.map((t) => ctx.measureText(t).width));
    if (ample > W - 18 * u) ctx.font = `600 ${(mida * (W - 18 * u)) / ample}px "Rebot Text", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4 * u;
    ctx.strokeStyle = 'rgba(11,10,13,0.85)';
    ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time * 3);
    L.forEach((t, i) => {
      const y = cv.height - (86 + OR.alcada(E) - i * 19) * u;
      ctx.strokeText(t, W / 2, y);
      ctx.fillStyle = PAL.bone;
      ctx.fillText(t, W / 2, y);
    });
    ctx.globalAlpha = 1;
  }
}

// Els artefactes que portes, amb els punts de nivell
function motxilla(E) {
  const { ctx, cv, u } = E.v;
  const { s } = E;
  const M = OR.motxilla(E);
  const m = M.m * u;
  const g = M.m / 31; // la lletra i els punts, a la mida del cercle
  const x0 = 12 * u + m / 2;
  const y0 = cv.height - 27 * u - (M.files - 1) * M.pas * u;
  for (let i = 0; i < M.n; i++) {
    const a = s.slots[i];
    const x = x0 + (i % M.per) * M.pas * u;
    const y = y0 + Math.floor(i / M.per) * M.pas * u;
    ctx.beginPath();
    ctx.arc(x, y, m / 2, 0, TAU);
    ctx.fillStyle = 'rgba(24,22,31,0.82)';
    ctx.fill();
    // L'anell és del color de la mena del que hi ha; el d'una fusió és més gruixut, i si en té dues, meitat i meitat. S'omple a mesura que s'acosta
    // el pròxim atac, i quan surt fa un cop de llum: així se sap quin ha estat
    const [m1, m2] = a.menes || [];
    const fos = a.own || a.ids.length > 1;
    const c = E.compas.get(a) || { k: 1, llum: 0 };
    ctx.lineWidth = (m1 ? (fos ? 3 : 2.2) : 1.2) * u * g;
    const arc = (de, fins, color) => {
      if (fins <= de) return;
      ctx.beginPath();
      ctx.arc(x, y, m / 2, de, fins);
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    const dalt = -Math.PI / 2;
    if (!m1) arc(0, TAU, withAlpha(a.lvl >= 3 ? PAL.gold : '#6b6673', 0.9));
    else {
      const fi = dalt + TAU * c.k;
      const mig = dalt + Math.PI;
      const [c1, c2] = [MENES[m1].color, MENES[m2 || m1].color];
      if (c.k < 1) arc(0, TAU, 'rgba(84,79,94,0.75)');
      arc(dalt, Math.min(fi, mig), c1);
      arc(mig, fi, c2);
      if (c.llum > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = c.llum * 0.55;
        ctx.beginPath();
        ctx.arc(x, y, m / 2, 0, TAU);
        ctx.fillStyle = c1;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    const pop = Math.max(E.pops[a.ids[0]] || 0, ACC.calm ? 0 : c.llum * 0.34);
    const q = m * (a.ids.length > 1 ? 1.08 : 0.86) * (1 + pop * 0.6);
    ctx.drawImage(icon(idDe(a), Math.round(q)), x - q / 2, y - q / 2, q, q);
    if (a.mes) {
      retol(ctx, String(a.lvl + a.mes), x, y + m / 2 + 1 * u, 13 * u * (0.35 + 0.65 * g), PAL.gold); // passat el 3, el número del nivell on és
      continue;
    }
    if (fos) continue;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + (k - 1) * 6.4 * u * g, y + m / 2 + 1 * u, 2.1 * u * g, 0, TAU);
      ctx.fillStyle = k < a.lvl ? PAL.gold : '#3b3942';
      ctx.fill();
      ctx.lineWidth = 1 * u;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }
}

// Cap a on és el que no es veu i val la pena saber: els fanals, amb el que donen, els cofres i el cap
function fletxes(E) {
  const { ctx, cv, u } = E.v;
  const { s, cam, S } = E;
  const m = { x0: 22 * u, x1: cv.width - 22 * u, y0: 84 * u, y1: cv.height - (72 + OR.alcada(E)) * u };
  if (E.obert) return;
  // Per ordre d'importància: el cap, el que deixa quan cau, els enemics forts, els fanals i els dos cofres de més a prop
  const L = [];
  const h = s.hero;
  if (s.boss) L.push([s.boss.x, s.boss.y - 20, 'skull', '#ff7a5a']);
  for (const p of s.picks) if (p.k === 'ulti') L.push([p.x, p.y - 12, 'ulti', '#ff7a5a']);
  for (const p of s.picks) if (p.k === 'tresor') L.push([p.x, p.y, 'cofre', PAL.gold]);
  if (s.portal) for (const p of s.portal.portes) L.push([p.x, p.y - 26, s.portal.portes.length > 1 ? VI.EMBLEMA[p.a] : 'portal', VI.llumDe(p.a).color]);
  for (const e of E.forts) if (!e.boss) L.push([e.x, e.y - 14, 'elite', '#ff7a5a']);
  if (s.far) FD.fletxes(E, L);
  else for (const l of s.lamps) if (!l.lit) L.push([l.x, l.y - 20, PREMIS[l.prize].icon, FOC]);
  if (s.mercat.ara) L.push([s.mercat.ara.x, s.mercat.ara.y - 14, 'botiga', ROSA]);
  IND.fletxes(E, L);
  const fa = s.fets.ara;
  const lladre = fa && fa.id === 'garsa' && s.foes.find((e) => e.id === fa.qui && !e.dead);
  if (lladre) L.push([lladre.x, lladre.y - 14, 'garsa', PAL.gold]);
  // El cofre que ha caigut del cel, abans que cap altre
  const cofres = s.picks.filter((p) => p.k === 'cofre').sort((a, b) => (b.fet ? 1 : 0) - (a.fet ? 1 : 0) || hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y));
  for (const p of cofres.slice(0, 2)) L.push([p.x, p.y, 'cofre', PAL.gold]);
  // I el cofre del camp de més a prop, quan ja hi ha l'or per obrir-lo o en falta poc (amb una moneda, perquè és dels que es paguen)
  const camp = OR.cap(E);
  if (camp) L.push([camp[0], camp[1], 'coin', camp[2] ? PAL.gold : '#8d877b']);
  const posades = [];
  const B = UD.hiHaBoto(E) ? UD.lloc(E) : null;
  // Fins on poden pujar: als dos racons de dalt hi ha coses escrites, i s'han de poder llegir (vegeu `racons` a marcador)
  const sostre = (x) => (Math.abs(x - E.ox) < cv.width / 2 - 98 * u ? m.y0 : Math.max(m.y0, E.racons[x < E.ox ? 0 : 1] + 26 * u));
  for (const [gx, gy, dibuix, color] of L) {
    if (esVeu(E, gx, gy)) continue;
    const x = (gx - cam.x) * S + E.ox;
    const y = (gy - cam.y) * S + E.oy;
    const cx = E.ox;
    const cy = E.oy;
    const dx = x - cx;
    const dy = y - cy;
    const k = Math.min(dx > 0 ? (m.x1 - cx) / dx : dx < 0 ? (m.x0 - cx) / dx : 9, dy > 0 ? (m.y1 - cy) / dy : dy < 0 ? (m.y0 - cy) / dy : 9);
    let px = cx + dx * k;
    let py = cy + dy * k;
    // Al costat del botó de la ulti, per sobre o per sota: mai al damunt
    if (B && hyp(px - B.x, py - B.y) < 48 * u) py = B.y + (py > B.y + 18 * u ? 48 : -48) * u;
    py = Math.max(py, sostre(px));
    // Si en trepitja una altra, es fa a un costat seguint la vora de la pantalla
    for (let i = 0; i < 6; i++) {
      const t = posades.find(([x, y]) => hyp(px - x, py - y) < 31 * u);
      if (!t) break;
      if (Math.abs(px - m.x0) < 1 || Math.abs(px - m.x1) < 1) py = clamp(t[1] + (py >= t[1] ? 31 : -31) * u, sostre(px), m.y1);
      else px = clamp(t[0] + (px >= t[0] ? 31 : -31) * u, m.x0, m.x1);
      py = Math.max(py, sostre(px));
    }
    posades.push([px, py]);
    const an = Math.atan2(gy - cam.y - (py - cy) / S, gx - cam.x - (px - cx) / S);
    const b = 1 + 0.06 * Math.sin(E.time * 4);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(an);
    ctx.beginPath();
    ctx.moveTo(23 * u * b, 0);
    ctx.lineTo(13 * u, -8 * u);
    ctx.lineTo(13 * u, 8 * u);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3 * u;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(px, py, 14.5 * u, 0, TAU);
    ctx.fillStyle = 'rgba(20,18,26,0.9)';
    ctx.fill();
    ctx.lineWidth = 1.6 * u;
    ctx.strokeStyle = color;
    ctx.stroke();
    const q = 21 * u;
    ctx.drawImage(icon(dibuix, Math.round(q)), px - q / 2, py - q / 2, q, q);
  }
}

function cartell(E, b) {
  const { ctx, cv, u } = E.v;
  const W = cv.width;
  const k = clamp(b.t / 0.2, 0, 1);
  const out = clamp((b.dur - b.t) / 0.35, 0, 1);
  const y = cv.height * FE.alcada(E, b, 0.27);
  ctx.globalAlpha = k * out;
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(6,5,9,0)');
  g.addColorStop(0.25, 'rgba(6,5,9,0.68)');
  g.addColorStop(0.75, 'rgba(6,5,9,0.68)');
  g.addColorStop(1, 'rgba(6,5,9,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 34 * u, W, 68 * u);
  const L = b.icones || [];
  const size = 30 * u * (0.82 + 0.18 * k);
  const text = tr(b.text);
  ctx.font = `${size}px "Rebot Tinta", sans-serif`;
  const w = ctx.measureText(text).width;
  if (b.cara) {
    // Amb la cara de qui es parla, al costat del que se'n diu
    const q = 58 * u * (0.7 + 0.3 * k);
    const m = Math.min(1, (W * 0.92 - q - 9 * u) / w);
    const x = W / 2 - (q + 9 * u + w * m) / 2;
    pintaCara(ctx, b.cara, x, y - q / 2, q, 'or');
    retol(ctx, text, x + q + 9 * u, y - 9 * u, size * m, b.color || PAL.bone, 'left');
    retol(ctx, tr(b.sub), x + q + 9 * u, y + 16 * u, 13.5 * u, PAL.pale, 'left', 'Rebot Text');
    ctx.globalAlpha = 1;
    return;
  }
  retol(ctx, text, W / 2, y - (b.sub || L.length ? 10 * u : 0), size * Math.min(1, (W * 0.92) / w), b.color || PAL.bone);
  if (L.length) {
    const q = 25 * u;
    const pas = q + 4 * u;
    const sub = b.sub ? tr(b.sub) : '';
    ctx.font = `600 ${13.5 * u}px "Rebot Text", sans-serif`;
    const tw = sub ? ctx.measureText(sub).width + 8 * u : 0;
    let x = W / 2 - (L.length * pas + tw) / 2;
    for (const nom of L) {
      ctx.drawImage(icon(nom, Math.round(q)), x, y + 16 * u - q / 2, q, q);
      x += pas;
    }
    if (sub) retol(ctx, sub, x + 4 * u, y + 17 * u, 13.5 * u, PAL.pale, 'left', 'Rebot Text');
  } else if (b.sub) retol(ctx, tr(b.sub), W / 2, y + 17 * u, 13.5 * u, PAL.pale, 'center', 'Rebot Text');
  ctx.globalAlpha = 1;
}

// El gest de caminar, fins que es fa per primer cop: un dit que prem, estira i dona la volta
function gest(E) {
  const { ctx, cv, u } = E.v;
  const x = cv.width / 2;
  const y = cv.height - 168 * u;
  const r = 38 * u;
  const T = 3.6;
  const t = ACC.calm ? 1.3 : E.time % T;
  const suau = (k) => k * k * (3 - 2 * k);
  const tros = (a, b) => suau(clamp((t - a) / (b - a), 0, 1));
  const m = tros(0.4, 0.8) - tros(2.9, 3.2);
  const a = -0.95 + 4.9 * tros(0.95, 2.8);
  const fx = x + Math.cos(a) * m * r * 0.72;
  const fy = y + Math.sin(a) * m * r * 0.72;
  const prem = 1 - 0.14 * (tros(0.1, 0.35) - tros(3.2, 3.45));
  ctx.save();
  ctx.globalAlpha = clamp(E.time / 0.6, 0, 1);
  const cercle = (px, py, q, ple, vora, w) => {
    ctx.beginPath();
    ctx.arc(px, py, q, 0, TAU);
    ctx.fillStyle = ple;
    ctx.fill();
    if (!w) return;
    ctx.lineWidth = w;
    ctx.strokeStyle = vora;
    ctx.stroke();
  };
  cercle(x, y, r, 'rgba(20,19,26,0.42)', 'rgba(221,214,198,0.5)', 1.8 * u);
  cercle(fx, fy, 18 * u * prem, withAlpha(llumDe(E.s.hero.type), 0.22));
  cercle(fx, fy, 10.5 * u * prem, withAlpha(PAL.bone, 0.94), INK, 2.2 * u);
  ctx.restore();
}

// La palanca: surt on es posa el dit
function palanca(E) {
  const { ctx, dpr, u } = E.v;
  const j = E.joy;
  if (!j) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const x = j.x0 * dpr;
  const y = j.y0 * dpr;
  const r = 40 * u;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = 'rgba(20,19,26,0.28)';
  ctx.fill();
  ctx.lineWidth = 1.6 * u;
  ctx.strokeStyle = 'rgba(221,214,198,0.35)';
  ctx.stroke();
  const m = Math.min(1, hyp(j.x, j.y));
  const a = Math.atan2(j.y, j.x);
  ctx.beginPath();
  ctx.arc(x + Math.cos(a) * m * r * 0.72, y + Math.sin(a) * m * r * 0.72, 15 * u, 0, TAU);
  ctx.fillStyle = withAlpha(E.s.load >= 1 ? '#ffffff' : llumDe(E.s.hero.type), 0.5);
  ctx.fill();
}

// La creu del Carnisser: dos cops de pinzell, un darrere l'altre, sobre qui ha rematat
function creus(E) {
  const { ctx } = E.v;
  for (const c of E.creus) {
    const k = c.life / c.max;
    const a = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    for (const [m, quan] of [[1, 0], [-1, 0.16]]) {
      const surt = Math.min(1, Math.max(0, (k - quan) * 7));
      if (surt <= 0) continue;
      const P = [];
      for (let i = 0; i <= 5; i++) {
        const t = (i / 5) * surt * 2 - 1;
        P.push([c.x + t * 11 * m + noise1(i * 1.7 + c.s, 3) * 0.8, c.y + t * 11 + noise1(i * 2.3 + c.s, 7) * 0.8]);
      }
      PZ.pinta(ctx, P, 2.7, PZ.COP, '#ff5a4a', a, c.s + m, { tinta: 0.75, vora: 1.2, fons: '#2a0a0c', clar: '#ffd9d0', clarA: 0.75, tremola: 0.28 });
    }
  }
}

// Una mostra: el camp i el que hi passa, sense marcador ni avisos
export function pintaMostra(E) {
  const { ctx, cv } = E.v;
  const { fx } = E;
  E.ox = cv.width / 2;
  E.oy = cv.height * 0.53;
  E.forts = [];
  E.encesos = [];
  terra(E);
  llum(E);
  aTerra(E);
  FX.drawFloor(ctx, fx);
  FE.sota(E);
  FOD.sota(E);
  UD.sota(E);
  escena(E);
  FX.drawTop(ctx, fx, E.res);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function pinta(E) {
  const { ctx, cv } = E.v;
  const { s, fx } = E;
  if (E.pas) return void VI.pintaPas(E);
  E.ox = cv.width / 2 + Math.round(fx.sx * E.S);
  E.oy = cv.height * 0.5 + Math.round(fx.sy * E.S);
  E.forts = s.foes.filter((e) => !e.dead && (e.boss || FOES[e.type].elit));
  E.encesos = s.foes.filter((e) => !e.dead && (e.st === 'metxa' || e.roent)); // els que fan llum: metxes enceses i el Forjador roent
  terra(E);
  llum(E);
  aTerra(E);
  IND.cercles(E);
  UD.sota(E); // sota dels perills: el vermell ha de quedar sempre a la vista
  perills(E);
  FX.drawFloor(ctx, fx);
  FE.sota(E);
  FOD.sota(E);
  escena(E);
  brases(E);
  // Amb un panell obert, els rètols del camp no hi pinten res
  if (!E.obert) {
    plaques(E);
    IND.plaques(E);
  }
  if (!E.obert) OR.preus(E);
  plaMercader(E);
  FX.drawTop(ctx, fx, E.res);
  voresSobre(E);
  capEsVeu(E);
  sempreEsVeu(E);
  creus(E);
  if (!E.obert) FE.noms(E);
  CPD.cinema(E);
  FE.estrena(E);
  VI.placa(E);
  if (s.far) FD.alba(E);
  // Vermell a les vores quan et toquen o quan et queda poca vida
  const low = s.hero.hp > 0 && s.hero.hp <= 2 && s.phase === 'joc' ? 0.16 + 0.07 * Math.sin(E.time * 4.2) : 0;
  const a = Math.max(low, Math.min(0.5, E.malT * 1.1));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (a > 0.01) {
    const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.25, cv.width / 2, cv.height / 2, cv.height * 0.62);
    g.addColorStop(0, 'rgba(200,30,40,0)');
    g.addColorStop(1, `rgba(200,30,40,${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
  }
  IND.tenyeix(E);
  if (E.lluna > 0.01) {
    // La lluna roja ho tenyeix tot
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = withAlpha('#ff6f62', 0.66 * E.lluna);
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = withAlpha('#a3101e', 0.26 * E.lluna);
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (E.cauT > 0) {
    // En caure un cap final, una claror que passa
    ctx.fillStyle = `rgba(255,214,150,${0.42 * E.cauT ** 1.6})`;
    ctx.fillRect(0, 0, cv.width, cv.height);
  }
  palanca(E);
  marcador(E);
  VI.fitxa(E);
  CPD.titol(E);
  UD.tall(E);
  VI.xucla(E);
  if (E.fosa > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = withAlpha('#0b0a0d', clamp(E.fosa, 0, 1));
    ctx.fillRect(0, 0, cv.width, cv.height);
  }
}
