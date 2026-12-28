// eixam-far-dibuix.js — L'Eixam: com es veu l'últim mapa. Una torre al mig del mar, de nit: la claror dels quatre fanals i la fosca, el que fa
// l'Apagallums i com s'avisa, la seva barra (amb les tres fases i els fanals que cremen) i, quan cau, el far que torna a cremar.
//
// El que s'ha d'entendre d'un cop d'ull: on hi ha llum i on no. Per això cada fanal fa un cercle clar de vora marcada, i l'Apagallums és daurat a la
// claror i blau a les fosques. Res no travessa la pantalla de cop ni fa pampallugues. Les regles són a eixam-far.js; aquí només es pinta.
import { PAL, INK, drawSprite, peca, postura, withAlpha } from './art.js';
import { noise1 } from './ink.js';
import { imatge } from './imatges.js';
import { T, tr } from './i18n.js';
import { ACC } from './acces.js';
import { NITS, FAR, ENTRADA, FOES } from './eixam-dades.js';
import { grao, ventall } from './eixam-far.js';
import { lluir, cosa, retol, mon, avis, banda } from './eixam-dibuix.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';
import * as ATC from './atacs.js';

const TAU = Math.PI * 2;
const RND = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suau = (k) => k * k * (3 - 2 * k);
const CAU = 0.26; // el que triga l'Apagallums a caure, quan entra
const FOC = '#ffb35a';
const FRED = '#a9c4ff'; // el color del que fa l'Apagallums amb els fanals
const NIT = 'rgb(56,68,122)'; // el que queda del color de la pedra on no arriba cap claror
const LLUNA = [112, 134, 188]; // el mar, a la claror de la lluna
const ALBA = [255, 206, 160]; // i quan el far torna a cremar
const TERRA = 156; // el que fa de radi la plataforma al dibuix
const MAR = { mida: 150, lluny: 0.45, corre: 2.4 }; // el mar és molt avall: es mou menys que la torre

// llums: com d'encès es veu cada fanal (0..1). clar: com de daurat es veu l'Apagallums. alba: el far que torna a cremar. fosca: quan ho apagarà tot.
// mans i cons: els que acaben de sortir o de caure, que encara es veuen un moment. mira: cap on mira la càmera per l'Apagallums, [x, y, quant].
// vent: quan és a punt d'arribar, com d'ajupides tenen les flames els fanals
export const nou = () => ({ far: { llums: {}, clar: 1, alba: 0, fosca: 0, mantell: 0, mans: [], cons: [], vist: {}, mira: [0, 0, 0], vent: 0 } });

export function camera(E) {
  const h = E.s.hero;
  // La plataforma hi cap sencera: la càmera gairebé no es mou, i cap atac no ve de fora de la pantalla. Queda una mica amunt, que a baix hi ha els dits
  const k = suau(clamp(E.far.alba * 2.5, 0, 1)); // quan el far s'encén, cap al mig
  const y = (40 + h.y * 0.1) * (1 - k);
  // Quan cau, i quan canvia de fase, se n'hi va una mica
  const [bx, by, m] = E.far.mira;
  const lliure = Math.max(0, E.h - FAR.r - 70);
  return [bx * 0.08 * m, clamp(y + (by - 44) * 0.12 * m, -lliure, lliure)];
}
// El fanal que va a apagar, o que està apagant: [fanal, quant li'n falta (0..1)]. A «totfosc» són tots
function amenaca(s, l) {
  const e = s.boss;
  if (!e || !l.lit) return -1;
  if (e.st === 'canvi') return clamp(1 - e.wait / FAR.canvi, 0, 1);
  if (e.st === 'va' && e.qui === l.id) return 0;
  if (e.st !== 'avis') return -1;
  if (e.next === 'apaga' && e.qui === l.id) return clamp(1 - e.wait / FAR.apaga, 0, 1);
  return e.next === 'totfosc' ? clamp(1 - e.wait / FAR.totfosc, 0, 1) : -1;
}

// ---------- El lloc ----------

export function terra(E) {
  const { ctx, cv } = E.v;
  const { S, cam } = E;
  const im = imatge('camp_far');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#17324a';
  ctx.fillRect(0, 0, cv.width, cv.height);
  if (im) {
    const t = ACC.calm ? 0 : E.time;
    const M = MAR.mida;
    const mx = cam.x * MAR.lluny + t * MAR.corre;
    const my = cam.y * MAR.lluny + Math.sin(t * 0.55) * 1.8;
    const px = (i, c, o) => Math.round((i * M - c) * S + o);
    ctx.imageSmoothingEnabled = true;
    for (let i = Math.floor((mx - E.ox / S) / M); px(i, mx, E.ox) < cv.width; i++) {
      for (let j = Math.floor((my - E.oy / S) / M); px(j, my, E.oy) < cv.height; j++) {
        const x = px(i, mx, E.ox);
        const y = px(j, my, E.oy);
        ctx.drawImage(im, x, y, px(i + 1, mx, E.ox) - x, px(j + 1, my, E.oy) - y);
      }
    }
  }
  mon(E);
  peca(ctx, 'far_terra', 0, 0, FAR.r / TERRA, false, E.res);
}

// El cercle de llum d'un fanal: ple fins gairebé a la vora, i llavors s'acaba. Es pinta un cop
let cercleLlum = null;
function claror() {
  if (cercleLlum) return cercleLlum;
  const n = 160;
  cercleLlum = document.createElement('canvas');
  cercleLlum.width = cercleLlum.height = n;
  const c = cercleLlum.getContext('2d');
  const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,232,178,1)');
  g.addColorStop(0.6, 'rgba(255,214,146,1)');
  g.addColorStop(0.86, 'rgba(246,178,104,0.92)');
  g.addColorStop(0.95, 'rgba(226,142,80,0.5)');
  g.addColorStop(1, 'rgba(200,110,60,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
  return cercleLlum;
}
// La nit d'aquí dalt, al full de la llum (que després multiplica el que hi ha pintat): el mar, clar de lluna, i la torre, fosca
export function nit(E, c, w, h) {
  const k = suau(clamp(E.far.alba * 1.5, 0, 1));
  const m = 1 - 0.3 * E.far.fosca;
  c.fillStyle = `rgb(${LLUNA.map((v, i) => Math.round((v + (ALBA[i] - v) * k) * m)).join(',')})`;
  c.fillRect(0, 0, w, h);
}
function ombra(c, x, y, r, a) {
  const g = c.createRadialGradient(x, y, r * 0.8, x, y, r);
  g.addColorStop(0, NIT);
  g.addColorStop(1, 'rgba(56,68,122,0)');
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function llum(E, c, lamp) {
  const { s, time } = E;
  const F = E.far;
  const h = s.hero;
  // Aquí no se suma: es pinta a sobre, perquè la claror dels fanals sigui daurada i no blanca
  c.globalCompositeOperation = 'source-over';
  const nitK = 1 - suau(clamp(F.alba * 1.5, 0, 1));
  if (nitK > 0) {
    ombra(c, 0, 62, 214, 0.75 * nitK);
    ombra(c, 0, 0, 190, nitK);
    if (F.fosca > 0.01) ombra(c, 0, 0, 190, 0.5 * F.fosca * nitK);
  }
  for (const l of s.lamps) {
    const v = F.llums[l.id] || 0;
    if (v <= 0.01) continue;
    const r = s.far.llum * (0.3 + 0.7 * v) * 1.05 + (ACC.calm ? 0 : noise1(time * 2.7, l.id) * 0.9);
    c.globalAlpha = Math.min(1, v * 1.2);
    c.drawImage(claror(), l.x - r, l.y - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'lighter';
  lamp(h.x, h.y - 6, 62, '#bcd0f2', 0.36);
  for (const l of s.lamps) if (l.fill > 0 && !l.lit) lamp(l.x, l.y, 20 + 22 * l.fill, '#ffcf8a', 0.25 + 0.5 * l.fill);
  for (const b of s.bolts) if (b.k === 'llum') lamp(b.x, b.y, 15, ACC.warn.base, 0.4);
  const foc = tirara(E);
  if (foc) lamp(foc.l.x, foc.l.y - 40, 16 + 26 * foc.k, ACC.warn.base, 0.3 + 0.5 * foc.k);
  if (F.alba > 0) lamp(0, -10, 60 + 330 * suau(F.alba), '#ffcf90', 0.8 * Math.min(1, F.alba * 2.4));
}

// ---------- A terra: fanals i avisos ----------

// Fins on arriba cada fanal, on cal posar-se per encendre els que són apagats, i quin va a apagar
export function fanals(E) {
  const { ctx } = E.v;
  const { s, time } = E;
  ctx.lineCap = 'round';
  const b = s.boss;
  if (b && b.st === 'entra' && b.wait > ENTRADA.apagallums.cop) {
    // L'ombra del que ha de caure: rodona com la boca d'un apagador, i cada cop més grossa
    const { T, cop } = ENTRADA.apagallums;
    const k = clamp((T - b.wait) / (T - cop), 0, 1);
    for (const [m, a] of [[1.35, 0.2], [1.12, 0.28], [0.9, 0.42]]) {
      ctx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const an = (i / 26) * TAU;
        const r = (14 + 34 * suau(k)) * m * (1 + 0.08 * noise1((i % 26) * 0.7 + time * 1.2 * !ACC.calm, 6));
        ctx.lineTo(b.x + Math.cos(an) * r, b.y + Math.sin(an) * r * 0.72);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(5,5,14,${a * Math.min(1, k * 3)})`;
      ctx.fill();
    }
    PZ.anell(ctx, b.x, b.y, 52 - 6 * k, 0.12, FRED, 1.5, -time * 0.5, false, 0.3 + 0.5 * k);
  }
  for (const l of s.lamps) {
    const v = E.far.llums[l.id] || 0;
    if (l.lit) {
      ctx.beginPath();
      ctx.arc(l.x, l.y, s.far.llum * (0.3 + 0.7 * v), 0, TAU);
      ctx.setLineDash([2.4, 4.6]);
      ctx.lineDashOffset = -time * 1.5;
      ctx.strokeStyle = withAlpha('#ffd9a0', 0.5 * v * (1 - E.far.alba));
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);
      const k = amenaca(s, l);
      if (k < 0) continue;
      // Tres pinzellades fredes que volten i es van tancant: quan arribin al peu, el fanal s'apaga
      const r = 38 - 25 * k;
      const g = ACC.calm ? 0.4 : time * (0.9 + 1.6 * k);
      for (let i = 0; i < 3; i++) PZ.arc(ctx, l.x, l.y, r, r * 0.62, g + (i * TAU) / 3, g + (i * TAU) / 3 + 1.35, 2.3, PZ.FULLA, FRED, 0.95, l.id + i, { tinta: 0.85, clar: '#f2f6ff', vora: 1.3 });
      continue;
    }
    const r = FAR.encen[0];
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, 0, TAU);
    ctx.fillStyle = withAlpha(FOC, l.near ? 0.16 : 0.08);
    ctx.fill();
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -time * 4;
    ctx.strokeStyle = withAlpha(FOC, l.near ? 0.95 : 0.7);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
    apunta(E, l);
    if (l.fill <= 0) continue;
    ctx.beginPath();
    ctx.arc(l.x, l.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * l.fill);
    ctx.strokeStyle = withAlpha(INK, 0.7);
    ctx.lineWidth = 5.4;
    ctx.stroke();
    ctx.strokeStyle = FOC;
    ctx.lineWidth = 3.1;
    ctx.stroke();
  }
}

// El fanal apagat que està a punt de tirar: { l, k: 0 quan comença, 1 quan surten }
function tirara({ s }) {
  const F = s.far.foc;
  const l = F && F.id && s.boss && !s.boss.dead && s.lamps.find((o) => o.id === F.id);
  return l ? { l, F, k: clamp(1 - F.t / FAR.robat.T, 0, 1) } : null;
}
// Les seves llums ja hi són, i surten del fanal unes ratlles que diuen per on aniran: entre l'una i l'altra, s'hi passa
function apunta(E, l) {
  const f = tirara(E);
  if (!f || f.l !== l) return;
  const { ctx } = E.v;
  const { s, time } = E;
  const { F, k } = f;
  const fix = F.t <= FAR.robat.fixa; // ja no canviarà de lloc
  const dalt = l.y - 4;
  ctx.lineCap = 'round';
  for (const [i, a] of ventall(F, FAR.robat.n[grao(s, s.boss)]).entries()) {
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    const lluny = 34 + 76 * suau(k);
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 26;
    for (const [w, color, q] of [[4.6, INK, 0.5], [2.4, ACC.warn.base, fix ? 1 : 0.7]]) {
      ctx.strokeStyle = withAlpha(color, q * Math.min(1, k * 4));
      ctx.lineWidth = w * ACC.warn.edge;
      ctx.beginPath();
      ctx.moveTo(l.x + cx * 30, dalt + cy * 30);
      ctx.lineTo(l.x + cx * lluny, dalt + cy * lluny);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    robada(E, l.x + cx * (13 + 7 * (1 - k)), dalt + cy * (13 + 7 * (1 - k)), a, 0.4 + 0.5 * k, i * 3 + l.id, Math.min(1, k * 4));
  }
}
// Una llum robada: un caliu que vola, amb la flama cap enrere
function robada(E, x, y, an, esc, llavor, a) {
  const t = ACC.calm ? 0 : E.time;
  const viu = Math.floor(t * 9 + llavor) % 2;
  ATC.posa(E.v.ctx, viu ? 'robada' : 'robada2', x, y, esc, { a, gir: an - Math.PI / 2, sy: 1 + 0.1 * Math.sin(t * 14 + llavor * 2) });
}

// Els avisos que són d'aquí. Retorna si ja l'ha pintat
export function marca(E, m) {
  const { ctx } = E.v;
  const k = clamp(m.t / m.T, 0, 1);
  if (m.k === 'con') {
    // L'ombra de l'apagador que cau, dins de l'avís
    avis(ctx, m.x, m.y, m.r, k, E.time, true);
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r * (0.35 + 0.6 * k * k), 0, TAU);
    ctx.fillStyle = `rgba(6,5,12,${0.2 + 0.34 * k})`;
    ctx.fill();
    return true;
  }
  if (m.k !== 'ma') return false;
  // El terra es torna negre com un pou, i en surten els dits
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * TAU;
    const r = m.r * (0.5 + 0.55 * Math.min(1, k * 2)) * (1 + 0.13 * noise1(i % 18 + m.x, 4));
    ctx.lineTo(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.82);
  }
  ctx.closePath();
  ctx.fillStyle = `rgba(9,7,22,${0.45 + 0.4 * k})`;
  ctx.fill();
  ctx.setLineDash([3.2, 2.6]);
  ctx.lineDashOffset = -E.time * 6;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.95);
  ctx.lineWidth = 0.9 * ACC.warn.edge;
  ctx.beginPath();
  ctx.arc(m.x, m.y, m.r, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  return true;
}

// La marea: un anell de fosca que ve de fora i es tanca cap al mig, amb dues esquerdes per on es passa
export function marea(E, w) {
  const { ctx } = E.v;
  if (w.r > FAR.r + 30) return;
  const a = clamp((FAR.r + 26 - w.r) / 22, 0, 1) * clamp((w.r - w.min + 6) / 10, 0, 1);
  const t = ACC.calm ? 0 : E.time;
  ctx.lineCap = 'round';
  for (const g of [w.gap, w.gap + Math.PI]) {
    const [a0, a1] = [g + w.w, g + Math.PI - w.w];
    for (const [r, gruix, color, f] of [[w.r + 5, 13, '#0a0818', 0.62], [w.r + 2.5, 7, '#2a2f66', 0.9], [w.r, 3, ACC.warn.hot, 0.95], [w.r - 0.4, 1, '#ffe9c0', 0.95]]) {
      ctx.strokeStyle = withAlpha(color, a * f);
      ctx.lineWidth = gruix;
      ctx.beginPath();
      ctx.arc(w.x, w.y, r, a0, a1);
      ctx.stroke();
    }
    // Llengües fosques que s'estiren cap endins
    const n = Math.max(3, Math.round((a1 - a0) * w.r * 0.055));
    for (let i = 0; i < n; i++) {
      const an = a0 + ((i + 0.5) / n) * (a1 - a0);
      const l = 7 + 4 * Math.sin(t * 5 + i * 2.1 + w.gap * 9);
      PZ.punxa(ctx, w.x + Math.cos(an) * (w.r + 4), w.y + Math.sin(an) * (w.r + 4), an + Math.PI + 0.35 * Math.sin(t * 3 + i), l, 3, '#4a55a8', 0.85 * a, i);
    }
  }
}

// El que va a fer l'Apagallums
export function avisos(E, e) {
  const { ctx } = E.v;
  if (e.st !== 'avis' || e.next !== 'carrega') return;
  // L'envestida: fins on arribarà. Si s'ha de clavar contra el pilar, l'avís també s'hi atura
  const q = FAR.carrega;
  const [c, s] = [Math.cos(e.an), Math.sin(e.an)];
  let llarg = q.v * q.dura;
  const b = e.x * c + e.y * s;
  const fora = -b + Math.sqrt(Math.max(0, b * b - (e.x * e.x + e.y * e.y - (FAR.r - 8) ** 2)));
  const dins = b * b - (e.x * e.x + e.y * e.y - (FAR.mig + 10) ** 2);
  if (dins > 0 && -b - Math.sqrt(dins) > 0) llarg = Math.min(llarg, -b - Math.sqrt(dins));
  llarg = Math.min(llarg, fora) + e.r * 0.8;
  banda(ctx, e.x, e.y, e.an, llarg, e.r * 0.92, clamp(1 - e.wait / q.T, 0, 1), E.time, true);
}

// ---------- L'Apagallums ----------

export function cap(E, e) {
  const { ctx } = E.v;
  const { s, time } = E;
  const F = E.far;
  const esc = 0.92 * FOES[e.type].scale;
  const base = e.two ? 'apagallums2' : 'apagallums';
  const alerta = e.st === 'avis' || e.st === 'gira' || e.st === 'corre' || (e.did && s.t - e.did < 0.25);
  const mou = ACC.calm ? 0 : 1;
  let y = e.y - 4 - Math.sin(time * 1.9) * 2.2 * mou;
  let lean = clamp(e.vx * 0.0011, -0.15, 0.15);
  let sx = 1;
  let sy = 1;
  let alpha = 1;
  if (e.st === 'entra') {
    // Cau de la nit com un apagador damunt d'una espelma, i s'aixeca a poc a poc
    const f = e.wait - ENTRADA.apagallums.cop;
    if (f > CAU) return;
    if (f > 0) {
      const k = f / CAU;
      y -= k * k * 330;
      sx = 1 - 0.14 * k;
      sy = 1 + 0.22 * k;
    } else {
      const q = -f;
      const b = ACC.calm ? 0 : Math.exp(-5.2 * q) * Math.cos(15 * q);
      sx = 1 + 0.3 * b;
      sy = 1 - 0.34 * b;
    }
  } else if (e.st === 'canvi') {
    const k = clamp(1 - e.wait / FAR.canvi, 0, 1);
    const p = Math.sin(k * Math.PI);
    y -= 15 * p;
    sx = 1 + 0.05 * p;
    sy = 1 + 0.09 * p;
    lean = Math.sin(time * 23) * 0.022 * mou * (1 - k);
  } else if (e.daze > 0) {
    y += 5;
    lean = Math.sin(time * 5.5) * 0.06 * mou + 0.05;
    sy = 0.96;
  } else if (e.st === 'avis') {
    const k = clamp(1 - e.wait / 0.8, 0, 1);
    y -= 4 * k;
    sy = 1 + 0.05 * k;
  } else if (e.st === 'corre') lean = Math.cos(e.an) * 0.3;
  const clar = F.clar;
  // La claror que l'envolta: calenta si li toca la llum; freda i fluixa, si no
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, e.x, y - 44, 66, '#7f9cff', 0.2 * (1 - clar) * alpha);
  lluir(ctx, e.x, y - 40, 74, '#ffc46a', 0.42 * clar * alpha);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const o = { res: E.res, scale: esc, flip: e.face < 0, sx, sy, lean };
  if (e.st === 'corre' && mou) for (let i = 3; i >= 1; i--) drawSprite(ctx, postura(base, '_a'), e.x - e.vx * 0.045 * i, y - e.vy * 0.045 * i, { ...o, alpha: 0.3 - 0.07 * i, tint: '#3b4694', tintA: 0.8 });
  const cop = e.flash > 0 ? { tint: '#ffffff', tintA: (e.flash / 0.12) * (clar > 0.5 ? 0.42 : 0.16) } : F.mantell > 0.02 ? { tint: '#0b0a1c', tintA: 0.55 * F.mantell } : null;
  const pos = (n) => (alerta ? postura(n, '_a') : n);
  // Si té l'heroi al darrere, es fa una mica transparent (i l'heroi es pinta a sobre; vegeu `ordena`): no l'ha de tapar mai
  F.vel = (F.vel || 0) + ((tapa(s) ? 1 : 0) - (F.vel || 0)) * 0.16;
  alpha *= 1 - 0.18 * F.vel;
  if (F.mantell > 0.02) mantell(E, e, y, false);
  if (clar < 0.99) drawSprite(ctx, pos(base), e.x, y, { ...o, ...cop, alpha: clar > 0.5 ? alpha * 2 * (1 - clar) : alpha });
  if (clar > 0.01) drawSprite(ctx, pos(`${base}_clar`), e.x, y, { ...o, ...cop, alpha: alpha * Math.min(1, clar * 2) });
  if (F.mantell > 0.02) mantell(E, e, y, true);
  robades(E, e, y);
}

// La fosca que l'embolcalla: una closca que se'l menja, amb cintes que li donen voltes, i ell a dins. Cada fanal encès hi obre una esquerda
const CINTES = [[-0.6, 0.9, 4.6, 0.3], [-0.12, -1.2, 6, -0.22], [0.36, 1.05, 6, 0.2], [0.74, -0.85, 4.6, -0.26]]; // alçada, pressa, gruix i inclinació
const ESQUERDES = [
  [[[-34, -22], [-22, -26], [-19, -14], [-7, -17], [-3, -6]], [[-19, -14], [-24, -4], [-19, 4]]],
  [[[33, 8], [22, 4], [18, 14], [8, 9], [2, 20]], [[18, 14], [23, 23], [17, 31]]],
  [[[8, -51], [3, -40], [11, -33], [5, -23]], [[11, -33], [21, -30], [25, -21]]],
];
const OU = [38, 54]; // el que fa la closca, d'ample i d'alt
function mantell(E, e, y, davant) {
  const { ctx } = E.v;
  const { s, time } = E;
  const m = E.far.mantell;
  const [cx, cy] = [e.x, y - 42];
  const t = ACC.calm ? 0 : time;
  const gran = 1.35 - 0.35 * m; // es tanca de fora cap endins
  const [rx, ry] = [OU[0] * gran, OU[1] * gran];
  ctx.lineJoin = ctx.lineCap = 'round';
  if (davant) {
    const ou = () => {
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) {
        const a = (i / 30) * TAU;
        const r = 1 + 0.035 * noise1((i % 30) * 0.9 + t * 1.6, 11);
        ctx.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
      }
      ctx.closePath();
    };
    const g = ctx.createRadialGradient(cx - 6, cy - 10, 8, cx, cy, ry);
    g.addColorStop(0, `rgba(12,11,34,${0.3 * m})`);
    g.addColorStop(0.62, `rgba(13,12,38,${0.62 * m})`);
    g.addColorStop(1, `rgba(24,26,74,${0.9 * m})`);
    ou();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = withAlpha(INK, 0.95 * m);
    ctx.lineWidth = 3;
    ctx.stroke();
    // El caire fred, a dalt a l'esquerra i a baix a la dreta
    PZ.arc(ctx, cx, cy, rx - 2.4, ry - 2.4, Math.PI * 0.98, Math.PI * 1.62, 2.6, PZ.FULLA, '#8fa3ff', 0.9 * m, 3, { tinta: 0 });
    PZ.arc(ctx, cx, cy, rx - 2.4, ry - 2.4, Math.PI * 0.08, Math.PI * 0.42, 1.8, PZ.FULLA, '#5f74d8', 0.75 * m, 5, { tinta: 0, clar: null });
  }
  CINTES.forEach(([h, v, w, cau], i) => {
    const a = t * v + i * 1.7;
    const k = clamp(Math.sin(a + 1) * 1.6 + 0.5, 0, 1); // 1: és al davant
    const r = rx * Math.sqrt(1 - h * h) + 4;
    const P = PZ.arcP(cx, cy + h * ry, r, r * 0.3, a, a + 2).map(([x, yy]) => [x, yy + (x - cx) * cau]);
    PZ.pinta(ctx, P, w, PZ.FULLA, '#20224f', m * (davant ? k : 1 - k), i * 3, { tinta: 0.85, clar: '#7f93ee', clarA: 0.55, vora: 1.3 });
  });
  if (!davant || !e.mantell || e.st === 'canvi') return;
  const n = Math.min(ESQUERDES.length, s.lamps.filter((l) => l.lit).length);
  for (let i = 0; i < n; i++) ESQUERDES[i].forEach((L, j) => PZ.pinta(ctx, L.map(([x, yy]) => [cx + x, cy + yy]), j ? 2.2 : 3.4, PZ.PUNTA, '#ffb84d', 1, i * 2 + j, { llum: true, tinta: 0.7, clar: '#fff6da' }));
}

// Les llums que ha robat, voltant-lo, abans de tirar-les. Per a la rotllana, ja surten on seran: els forats es veuen abans
function robades(E, e, y) {
  const { s, time } = E;
  const f = grao(s, e);
  if (e.st === 'avis' && e.next === 'corona') {
    const q = FAR.corona;
    const mig = q.llums / 2;
    const k = clamp(1 - e.wait / (e.left === q.n[f] ? 0.75 : q.cada), 0, 1);
    for (let i = 0; i < q.llums; i++) {
      if (i % mig < q.buit[f]) continue;
      const an = e.gir + (i / q.llums) * TAU;
      const r = 44 - 27 * k * k;
      robada(E, e.x + Math.cos(an) * r, e.y - 4 + Math.sin(an) * r, an, 0.35 + 0.6 * k, i, 1);
    }
  } else if (e.st === 'gira' || (e.st === 'avis' && e.next === 'gira')) {
    const n = FAR.gira.bracos[f];
    const k = e.st === 'gira' ? 1 : clamp(1 - e.wait / 0.8, 0, 1);
    const g = e.st === 'gira' ? e.gir : time * 5;
    for (let i = 0; i < n; i++) {
      const an = g + (i / n) * TAU;
      const r = 40 - 24 * k;
      robada(E, e.x + Math.cos(an) * r, y - 2 + Math.sin(an) * r * 0.9, an, 0.5 + 0.5 * k, i * 3, 1);
    }
  }
}

// Una de les llums que tira
export function bala(E, b) {
  const { ctx } = E.v;
  const a = Math.min(1, b.life * 4);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, b.x, b.y, 11, ACC.warn.base, 0.6 * a);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  robada(E, b.x, b.y, Math.atan2(b.vy, b.vx), 1, Math.floor(b.vx * 1.3 + b.vy * 0.7), a);
}

// ---------- El que hi ha dret ----------

// Si l'heroi és darrere de l'Apagallums, que el taparia
function tapa({ hero: h, boss: e }) {
  return !!e && !e.dead && e.st !== 'entra' && Math.abs(h.x - e.x) < 34 && h.y < e.y + 2 && h.y > e.y - 92;
}

// Afegeix a la llista de l'escena (ordenada de darrere cap endavant) la lent del mig, els apagadors que cauen i les mans
export function ordena(E, L) {
  const { ctx } = E.v;
  const { s } = E;
  const F = E.far;
  // L'heroi, sempre davant de l'Apagallums: s'hi lluita a tocar, i se l'ha de veure
  const b = tapa(s) && L.find((q) => q[1] === 0 && q[2] === s.boss);
  if (b) b[0] = Math.min(b[0], s.hero.y - 0.1);
  L.push([9, 20, () => {
    // Si tapa algú, es fa mig transparent
    const amaga = (o, alt) => Math.abs(o.x) < 27 && o.y < 9 && o.y > -alt;
    const e = s.boss;
    F.tapa = (F.tapa ?? 0) + ((amaga(s.hero, 64) || (e && !e.dead && amaga(e, 40)) ? 1 : 0) - (F.tapa ?? 0)) * 0.15;
    ctx.save();
    ctx.globalAlpha = 1 - 0.55 * F.tapa * (1 - F.alba);
    peca(ctx, 'far_lent', 0, 9, 1, false, E.res);
    if (F.alba > 0) {
      ctx.globalAlpha = suau(clamp(F.alba * 3, 0, 1));
      peca(ctx, 'far_lent_viva', 0, 9, 1, false, E.res);
    }
    ctx.restore();
  }]);
  for (const m of s.marks) {
    if (m.k !== 'con' || m.t <= 0) continue;
    const k = clamp(m.t / m.T, 0, 1);
    if (k > 0.4) L.push([m.y + 6, 20, () => con(E, m.x, m.y, 210 * (1 - ((k - 0.4) / 0.6) ** 2.2))]);
  }
  for (const c of F.cons) {
    // Es queda un moment on ha caigut, i la cadena l'aixeca
    const k = c.life / c.max;
    L.push([c.y + 6, 20, () => con(E, c.x, c.y, k < 0.45 ? 0 : 230 * ((k - 0.45) / 0.55) ** 2, k < 0.45 ? 1 : 1 - ((k - 0.45) / 0.55) ** 2)]);
  }
  for (const m of F.mans) {
    const k = m.life / m.max;
    const puja = k < 0.16 ? k / 0.16 : k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
    L.push([m.y + 3, 20, () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(m.x - 26, m.y - 60, 52, 63);
      ctx.clip();
      peca(ctx, 'far_ma', m.x, m.y + 2 + 34 * (1 - suau(puja)), 1.12, m.m, E.res);
      ctx.restore();
    }]);
  }
}
function con(E, x, y, alt, alpha = 1) {
  const { ctx } = E.v;
  const h = E.s.hero;
  const tapa = Math.abs(h.x - x) < 30 && h.y < y - alt + 9 && h.y > y - alt - 84; // si l'heroi queda al darrere, se l'ha de veure
  ctx.save();
  ctx.globalAlpha = alpha * clamp((225 - alt) / 60, 0, 1) * (tapa ? 0.45 : 1);
  // La cadena d'on penja
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x, y - alt - 76);
  ctx.lineTo(x, y - alt - 190);
  ctx.stroke();
  ctx.strokeStyle = '#8f97a8';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([3, 1.6]);
  ctx.stroke();
  ctx.setLineDash([]);
  peca(ctx, 'far_con', x, y - alt + 9, 1, false, E.res);
  ctx.restore();
}

// Damunt dels fanals apagats, una flameta que convida a encendre'ls
export function plaques(E) {
  const { s, time } = E;
  if (s.phase !== 'joc') return;
  for (const l of s.lamps) if (!l.lit && !l.near) cosa(E, 'mn_foc', l.x, l.y - 68 + (ACC.calm ? 0 : Math.sin(time * 2.6 + l.id) * 1.6), 15, 0, 1, 1, 0.9);
}

// ---------- El marcador ----------

function flameta(ctx, x, y, u, color, cor) {
  ctx.beginPath();
  ctx.moveTo(x, y - 6.4 * u);
  ctx.quadraticCurveTo(x + 6 * u, y, x + 3.7 * u, y + 3.8 * u);
  ctx.quadraticCurveTo(x, y + 7 * u, x - 3.7 * u, y + 3.8 * u);
  ctx.quadraticCurveTo(x - 6 * u, y, x, y - 6.4 * u);
  ctx.lineWidth = 2.8 * u;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
  if (!cor) return;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(x, y + 1.9 * u, 1.6 * u, 2.5 * u, 0, 0, TAU);
  ctx.fill();
}

// La vida de l'Apagallums, partida en tres. A la claror és vermella; a les fosques, blava i freda: així es veu si el que se li fa val la pena.
// I a sota, els quatre fanals. Retorna fins on arriba.
export function marcador(E, y1) {
  const { ctx, cv, u } = E.v;
  const { s, time } = E;
  const b = s.boss;
  if (s.phase === 'alba' || s.phase === 'fi') return y1;
  const W = cv.width;
  let y2 = y1 - 2 * u;
  const ple = !b ? 0 : b.st === 'entra' ? clamp((ENTRADA.apagallums.cop - b.wait) / 0.55, 0, 1) : 1; // com les dels altres caps: s'omple quan ja ha caigut
  if (ple) {
    retol(ctx, tr(FOES[b.type].name), W / 2, y1 - 2 * u, 16 * u, PAL.bone);
    const bw = 132 * u;
    const x = Math.round(W / 2 - bw / 2);
    const y = Math.round(y1 + 12 * u);
    const k = clamp(b.hp / b.maxHp, 0, ple);
    const clar = b.clar && b.st !== 'canvi';
    ctx.fillStyle = INK;
    ctx.fillRect(x - 1.5 * u, y - 1.5 * u, bw + 3 * u, 10 * u);
    const tapat = b.mantell > 0;
    ctx.fillStyle = clar ? '#33201f' : tapat ? '#12111c' : '#1c2136';
    ctx.fillRect(x, y, bw, 7 * u);
    ctx.fillStyle = clar ? '#ffd9a0' : '#9db0d8';
    ctx.fillRect(x, y, bw * clamp(E.capHp, 0, ple), 7 * u);
    ctx.fillStyle = clar ? PAL.ember : tapat ? '#3a3f66' : '#5a6ea6';
    ctx.fillRect(x, y, bw * k, 7 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(x, y, bw * k, 2.4 * u);
    for (const t of FAR.talls) {
      ctx.fillStyle = INK;
      ctx.fillRect(Math.round(x + bw * t - 1.4 * u), y - 1.5 * u, Math.round(2.8 * u), 10 * u);
      ctx.fillStyle = k > t ? '#ffe3b0' : '#6b6673';
      ctx.fillRect(Math.round(x + bw * t - 0.6 * u), y - 1.5 * u, Math.round(1.3 * u), 10 * u);
    }
    y2 = y + 21 * u;
  }
  s.lamps.forEach((l, i) => {
    const x = W / 2 + (i - (s.lamps.length - 1) / 2) * 19 * u;
    const k = amenaca(s, l);
    if (k >= 0) {
      // El que va a apagar: un cercle fred que es tanca
      ctx.beginPath();
      ctx.arc(x, y2, (13.5 - 4 * k) * u, 0, TAU);
      ctx.lineWidth = 2 * u;
      ctx.strokeStyle = withAlpha(FRED, 0.55 + 0.35 * (ACC.calm ? 1 : Math.sin(time * 5)));
      ctx.stroke();
    }
    flameta(ctx, x, y2, u, l.lit ? FOC : '#37343f', l.lit ? '#fff0c8' : l.fill > 0 ? withAlpha(FOC, l.fill) : null);
  });
  // Embolcallat de fosca: quants n'hi ha d'encesos, dels que calen
  if (b && b.mantell && b.st !== 'canvi') retol(ctx, `${s.lamps.filter((l) => l.lit).length}/${b.mantell}`, W / 2 + s.lamps.length * 9.5 * u + 14 * u, y2 + 0.5 * u, 13 * u, PAL.gold);
  return y2 + 10 * u;
}

// Cap a on és el que no es veu: l'Apagallums, el fanal que apagarà i els que s'han d'encendre
export function fletxes(E, L) {
  const { s } = E;
  for (const l of s.lamps) {
    if (amenaca(s, l) >= 0) L.push([l.x, l.y - 24, 'mn_foc', FRED]);
    else if (!l.lit) L.push([l.x, l.y - 24, 'mn_foc', FOC]);
  }
}

// El que surt escrit a baix, cada cosa el primer cop que fa falta
export function pista(E) {
  const { s } = E;
  const P = E.save.pistes || (E.save.pistes = {});
  const V = E.far.vist;
  const e = s.boss;
  if (!e || e.dead || e.st === 'entra' || e.st === 'canvi') return '';
  const cal = (id, t) => {
    // Cada una surt com a molt set segons, i un cop feta ja no torna
    if (P[id]) return '';
    V[id] = (V[id] || 0) + 1 / 60;
    if (V[id] > 7) (P[id] = 1), (E.desar = true);
    return t;
  };
  if (e.st === 'avis' && e.next === 'apaga') return cal('far_atura', 'Vol apagar un fanal! Deixa anar el dit\na tocar seu amb el molinet carregat');
  if (e.mantell) {
    const t = cal('far_mantell', T('La fosca el tapa: no li fa mal res\nfins que hi hagi {n} fanals encesos', { n: e.mantell }));
    if (t) return t;
  }
  if (s.lamps.some((l) => !l.lit)) {
    const t = cal('far_encen', 'Queda’t al cercle d’un fanal apagat\nper tornar-lo a encendre');
    if (t) return t;
  }
  return e.clar || e.mantell ? '' : cal('far_fosc', 'A les fosques gairebé no rep mal:\nporta’l cap a la claror d’un fanal');
}

// ---------- El que s'anima i el que se sent ----------

export function avanca(E, dt) {
  const { s, fx } = E;
  const F = E.far;
  {
    const M = F.mira;
    const b = s.boss && !s.boss.dead ? s.boss : null;
    if (b) {
      // Arriba de cop i, després, el segueix a poc a poc: les embranzides no han de fer anar la pantalla amunt i avall
      const k = M[2] > 0 ? 1 - Math.exp(-2.6 * dt) : 1;
      M[0] += (b.x - M[0]) * k;
      M[1] += (b.y - M[1]) * k;
    }
    M[2] = clamp(M[2] + (b ? dt / 0.7 : -dt / 0.9), 0, 1);
  }
  {
    // Abans que caigui, ve un cop de vent: els fanals s'ajupen i tot es queda fosc
    const b = s.boss;
    const ve = b && b.st === 'entra' && b.wait > ENTRADA.apagallums.cop;
    F.vent += ((ve ? 1 : 0) - F.vent) * Math.min(1, dt * (ve ? 2.2 : 9));
    if (ve && !ACC.calm && fx.parts.length < 150 && RND() < dt * 40) {
      const a = RND() * TAU;
      const r = 40 + RND() * 90;
      FX.dust(fx, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.7, 1, '#2c3260', 40);
    }
  }
  for (const l of s.lamps) {
    const v = F.llums[l.id] ?? (l.lit ? 1 : 0);
    const cim = l.lit ? 1 - 0.74 * F.vent * (ACC.calm ? 1 : 0.86 + 0.14 * noise1(E.time * 5, l.id)) : 0;
    F.llums[l.id] = v < cim ? Math.min(cim, v + dt / 0.35) : Math.max(cim, v - dt / 0.28);
    // L'oli que fumeja, un cop apagat
    if (!l.lit && s.t - l.t < 2.2 && fx.parts.length < 160 && RND() < dt * 9) FX.dust(fx, l.x + (RND() - 0.5) * 4, l.y - 50, 1, '#6b7288', 16);
  }
  const e = s.boss;
  F.mantell += ((e && !e.dead && e.mantell ? 1 : 0) - F.mantell) * Math.min(1, dt * (e && e.mantell ? 3 : 14));
  F.clar += ((e && e.clar && e.st !== 'canvi' ? 1 : 0) - F.clar) * Math.min(1, dt * 9);
  F.fosca += (Math.max(F.vent, e && e.st === 'avis' && e.next === 'totfosc' ? 1 : 0) - F.fosca) * Math.min(1, dt * 2.2);
  F.alba = s.phase === 'alba' ? clamp(1 - s.far.fi / FAR.alba, 0, 1) : s.phase === 'fi' ? 1 : 0;
  for (const L of [F.mans, F.cons]) for (let i = L.length - 1; i >= 0; i--) if ((L[i].life += dt) >= L[i].max) L.splice(i, 1);
  if (e && !e.dead && e.st !== 'entra' && !ACC.calm && fx.parts.length < 150 && RND() < dt * 11) FX.dust(fx, e.x + (RND() - 0.5) * 34, e.y - 2, 1, F.clar > 0.5 ? '#5a4632' : '#232a52', 14);
  if (F.alba > 0.05 && !ACC.calm && fx.parts.length < 160 && RND() < dt * 26) {
    // Espurnes que pugen de la lent
    const a = RND() * TAU;
    FX.sparks(fx, Math.cos(a) * 12, -30 + Math.sin(a) * 16, 1, '#ffe0a0', 60, -Math.PI / 2, 1.6);
  }
}

// La claror del far quan torna a cremar: un halo rodó que creix de la lent, i prou
export function alba(E) {
  const F = E.far;
  if (F.alba <= 0) return;
  const { ctx, cv } = E.v;
  mon(E);
  ctx.globalCompositeOperation = 'lighter';
  const k = suau(clamp(F.alba * 1.7, 0, 1));
  lluir(ctx, 0, -28, 34 + 30 * k, '#ffe6b0', 0.34 * k);
  lluir(ctx, 0, -28, 90 + 150 * k, '#ffb45e', 0.24 * k);
  ctx.globalAlpha = 1;
  // I el cel, que ve de dalt: es comença a fer de dia
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, cv.height);
  g.addColorStop(0, `rgba(255,140,96,${0.42 * k})`);
  g.addColorStop(0.45, `rgba(255,150,110,${0.12 * k})`);
  g.addColorStop(1, `rgba(120,70,110,${0.1 * k})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.globalCompositeOperation = 'source-over';
}

const BAIX = 0.73; // els avisos d'aquí surten a sota: a dalt hi ha l'Apagallums
const DIU = {
  2: { text: 'S’encén la corona', sub: 'Encén dos fanals i trencaràs la fosca que el tapa', color: '#ffcf8a' },
  3: { text: 'Ho apaga tot', sub: 'Encén tres fanals: cada un el crema', color: FRED },
  4: { text: 'L’última fosca', sub: 'Encén els quatre fanals i caurà', color: '#fff0c8' },
};
// El que passa a l'últim mapa: com es veu i com sona. Retorna si l'esdeveniment era d'aquí
export function senyal(E, ev, { avisa, anell }) {
  const { fx, s } = E;
  const F = E.far;
  const num = (text, color, mida = 11, alt = 74) => FX.num(fx, ev.x, ev.y - alt, T(text), color, mida);
  switch (ev.t) {
    case 'cap':
      A.play('xiu');
      A.music(NITS[s.nit].musica, true);
      A.buzz([40, 80, 60]);
      return true;
    case 'vaapagar':
      A.play('vaapagar', undefined, 0.4);
      return true;
    case 'apagara':
      A.play('xiu', undefined, 0.3);
      return true;
    case 'apaga':
      FX.dust(fx, ev.x, ev.y - 46, 9, '#7a8299', 34);
      anell(ev.x, ev.y - 4, s.far.llum, 12, '#5468b8', 0.45, 2.6);
      A.play('apaga', undefined, 0.08);
      A.buzz(18);
      return true;
    case 'encen':
      anell(ev.x, ev.y - 4, 12, s.far.llum, '#ffcf8a', 0.55, 3.4, true);
      FX.sparks(fx, ev.x, ev.y - 46, 18, '#ffcf8a', 130);
      FX.shake(fx, 1.2);
      A.play('encen', { n: ev.n });
      A.buzz(22);
      return true;
    case 'enlluerna':
    case 'atura':
      num(ev.t === 'atura' ? 'Aturat!' : 'Enlluernat!', PAL.gold, 13, 92);
      FX.burst(fx, ev.x, ev.y - 40, 40, '#fff0c8', RND() * 6.28, 0.2);
      FX.sparks(fx, ev.x, ev.y - 44, 16, '#ffe0a0', 150);
      FX.shake(fx, 2.6);
      E.gel = ACC.calm ? 0 : 0.09;
      A.play('enlluerna');
      A.buzz([20, 30, 40]);
      return true;
    case 'trenca':
      avisa({ text: 'S’ha trencat la fosca', sub: 'Està estabornit: pega-li ara', color: PAL.gold, dur: 2, y: BAIX });
      anell(ev.x, ev.y - 30, 16, 170, '#ffd98a', 0.7, 5, true);
      FX.burst(fx, ev.x, ev.y - 42, 58, '#fff0c8', RND() * 6.28, 0.3);
      FX.chips(fx, ev.x, ev.y - 42, 22, '#1d1c3c', 210);
      FX.sparks(fx, ev.x, ev.y - 44, 30, '#ffe0a0', 210);
      FX.shake(fx, 5);
      E.gel = ACC.calm ? 0 : 0.14;
      A.play('trencafosca');
      A.buzz([30, 30, 90]);
      return true;
    case 'xoca':
      num('Estabornit', PAL.gold, 13, 92);
      FX.chips(fx, ev.x * 0.6, ev.y * 0.6, 14, '#7d7f92', 130);
      FX.dust(fx, ev.x, ev.y, 12, '#8f8b96', 80);
      FX.shake(fx, 4);
      E.gel = ACC.calm ? 0 : 0.09;
      A.play('gong');
      A.buzz([50, 30, 50]);
      return true;
    case 'capfa':
      if (ev.what === 'carrega') A.play('agafa', undefined, 0.2);
      else if (ev.what === 'corona' || ev.what === 'gira') A.play('reculls', undefined, 0.3);
      else if (ev.what === 'marea') A.play('marea', undefined, 0.3);
      else if (ev.what === 'totfosc') {
        avisa({ text: 'Ho vol apagar tot', sub: 'Atura’l amb el molinet carregat', color: FRED, dur: 2, y: BAIX });
        A.play('fosca');
      }
      return true;
    case 'corona':
      anell(ev.x, ev.y - 4, 12, 30, '#ff9a5a', 0.3, 2.2);
      A.play('corona', undefined, 0.2);
      return true;
    case 'llumeta':
      A.play('llumeta', undefined, 0.13);
      return true;
    case 'inflama':
      A.play('metxa', undefined, 0.2);
      return true;
    case 'escup':
      A.play('escup', undefined, 0.15);
      return true;
    case 'torna':
      A.play('aleteig', undefined, 0.2);
      return true;
    case 'totfosc':
      anell(ev.x, ev.y - 20, 20, 260, '#4a5aa8', 0.9, 4);
      FX.shake(fx, 3);
      A.play('apaga');
      return true;
    case 'mans':
      A.play('ma', undefined, 0.2);
      return true;
    case 'cau':
      if (ev.k === 'con') {
        F.cons.push({ x: ev.x, y: ev.y, life: 0, max: 0.8 });
        anell(ev.x, ev.y, ev.r * 0.6, ev.r * 1.35, '#ffd08a', 0.4, 3, true);
        FX.chips(fx, ev.x, ev.y + 6, 6, '#5c6072', 120);
        FX.dust(fx, ev.x, ev.y + 4, 10, '#9a97a4', ev.r * 2.6);
        FX.shake(fx, 2.6);
        A.play('clang', undefined, 0.1);
        A.buzz(26);
        return true;
      }
      if (ev.k !== 'ma') return false;
      F.mans.push({ x: ev.x, y: ev.y, m: RND() < 0.5, life: 0, max: 0.62 });
      FX.dust(fx, ev.x, ev.y, 5, '#2a2f5c', 46);
      A.play('urpes', undefined, 0.08);
      return true;
    case 'fase':
      avisa({ ...DIU[ev.n], dur: 3, y: BAIX });
      FX.shake(fx, 4);
      E.gel = ACC.calm ? 0 : 0.12;
      anell(ev.x, ev.y - 20, 14, 190, ev.n === 2 ? '#ffb35a' : '#6f86e0', 0.9, 4, true);
      FX.sparks(fx, ev.x, ev.y - 50, 26, '#ffcf8a', 190);
      A.play('fase', { n: ev.n });
      A.music(NITS[s.nit].musica, ev.n); // i la música, amb ell
      A.buzz([40, 40, 80]);
      return true;
    case 'venc':
      if (!ev.far) return false;
      E.cauT = 1;
      E.lent = 1.2;
      E.avis = null;
      E.cua.length = 0;
      avisa({ text: NITS[s.nit].final, dur: 5, color: '#ffe9c0' });
      anell(ev.x, ev.y - 20, 10, 280, '#ffe0a0', 1.2, 5, true);
      FX.sparks(fx, ev.x, ev.y - 40, 44, PAL.gold, 230);
      FX.dust(fx, ev.x, ev.y - 20, 20, '#2f3868', 90);
      FX.shake(fx, 5);
      A.music(null);
      A.play('alba');
      A.buzz([60, 60, 60, 60, 200]);
      return true;
    default:
      return false;
  }
}
