// eixam-caps-dibuix.js — L'Eixam: com es veuen les entrades dels caps finals, el canvi de mitja vida i l'atac que només fan llavors (les regles són a eixam-caps.js).
//
// Cada un entra a la seva manera: la Campana cau del cel i obre un clot, la Flor brota i es bada, el Forjador arriba apagat i s'encén, i a l'Espantall el desperten
// els corbs. En el moment fort surt el seu nom. El que és perillós va en vermell, com a tot arreu.
import { FOES, ENTRADA, CANVI, FONA, COLADA, BALDUFA } from './eixam-dades.js';
import { cami } from './eixam-caps.js';
import { drawSprite, SPRITES, PAL } from './art.js';
import { pintaCara } from './cares.js';
import { escala, lluir, retol } from './eixam-dibuix.js';
import { withAlpha, noise1, INK } from './ink.js';
import { ACC } from './acces.js';
import { tr } from './i18n.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const hyp = Math.hypot;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suau = (k) => k * k * (3 - 2 * k);
const VORA = '#ffc79a';
const LLOSA = '#8f8b96';
const PALLA = '#e0b765';
const FOC = '#ff8a3a';
const PETAL = '#c94a6a';
// El color de cada un: el del seu nom i el de la claror que fa
const COLOR = { campana: '#8fd0b8', flor: '#ff9ab4', forjador: '#ffa85a', espantall: '#ffd98a', mirallera: '#ffc0ee', apagallums: '#a9c4ff' };
const CAU = 0.3; // el que triga la Campana a caure

// clots: els que ha obert la Campana. fulles: els pètals que volen. titol: el nom, quan surt. fosca: com d'enfosquit és tot el que no és el cap. abans: segons que
// feia que entrava a l'últim fotograma, per saber què acaba de passar
export const nou = () => ({ clots: [], fulles: [], titol: null, fosca: 0, abans: 0 });

const cap = (E) => {
  const B = E.s.boss;
  return B && !B.dead && ENTRADA[B.type] && (!E.s.far || B.st === 'entra') ? B : null; // la resta del que fa l'Apagallums és a eixam-far-dibuix.js
};
const entra = (B) => B.st === 'entra' && B.type !== 'mirallera'; // la Mirallera surt del seu mirall: vegeu eixam-geoda-dibuix.js
const fa = (B) => ENTRADA[B.type].T - B.wait; // segons que fa que entra
const falta = (B) => B.wait - ENTRADA[B.type].cop; // i els que falten per al moment fort
const alt = (nom, B) => -SPRITES[nom].box[1] * escala(FOES[B.type]);
const visible = (E, o, m = 40) => Math.abs(o.x - E.cam.x) < E.w + m && Math.abs(o.y - E.cam.y) < E.h + m;
const tremola = (E, v, k) => (ACC.calm ? 0 : Math.sin(E.time * v) * k);

// ---------- El cos ----------

function cos(E, B, nom, { dx = 0, puja = 0, sx = 1, sy = 1, lean = 0, a = 1, tint = null, tintA = 0, vora = VORA } = {}) {
  drawSprite(E.v.ctx, nom, B.x + dx, B.y - puja, { res: E.res, scale: escala(FOES[B.type]), flip: B.face < 0, sx, sy, lean, alpha: a, tint, tintA, outline: vora });
}
// Dos dibuixos del mateix cap, l'un damunt de l'altre: el nou es va descobrint de dalt a baix, o de baix a dalt, amb la vora encesa
function descobreix(E, B, vell, nou, k, amunt, color, o) {
  const { ctx } = E.v;
  cos(E, B, vell, o);
  if (k <= 0) return;
  const H = alt(nou, B) + 6;
  const y = amunt ? B.y + 4 - (H + 4) * k : B.y - H + (H + 4) * k;
  ctx.save();
  ctx.beginPath();
  // La vora de l'esquerda no és recta
  const punts = [];
  for (let i = 0; i <= 10; i++) punts.push([B.x - 60 + i * 12, y + (k < 1 ? 5 * noise1(i * 1.7 + E.time * 3, 7) : 0)]);
  punts.forEach(([x, z], i) => ctx[i ? 'lineTo' : 'moveTo'](x, z));
  ctx.lineTo(B.x + 90, amunt ? B.y + 30 : B.y - H - 60);
  ctx.lineTo(B.x - 90, amunt ? B.y + 30 : B.y - H - 60);
  ctx.closePath();
  ctx.clip();
  cos(E, B, nou, o);
  ctx.restore();
  if (k >= 1) return;
  ctx.globalCompositeOperation = 'lighter';
  // La vora encesa que el va descobrint. A dalt de tot i a baix de tot s'apaga: allà ja no hi ha cos
  const viu = clamp(k * 7, 0, 1) * clamp((0.94 - k) * 6, 0, 1);
  lluir(ctx, B.x, y, 34, color, 0.6 * viu);
  const m = SPRITES[nou].box[2] * escala(FOES[B.type]) * (0.37 - 0.17 * clamp(((B.y - y) / H - 0.55) * 3, 0, 1)); // més estreta a l'alçada del cap
  const vora = [];
  for (let i = 0; i <= 14; i++) vora.push([B.x - m + (i / 14) * 2 * m, y + 5 * noise1((i / 14) * 2 * (m / 12) * 1.7 + E.time * 3, 7)]);
  for (const [w, c, a] of [[4.6, color, 0.75], [1.7, '#fff0d0', 0.95]]) {
    PZ.tras(ctx, vora, w, PZ.FULLA, 11, 0.4);
    ctx.fillStyle = withAlpha(c, a * viu);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
// Aterra o brota: s'aixafa i rebota, cada cop menys. q: segons des del cop
const rebot = (q, k = 0.3) => (ACC.calm ? 0 : k * Math.exp(-6 * q) * Math.cos(19 * q));

// Els terrossos que s'aixequen al voltant de la tija mentre puja: primer els del darrere, i els del davant més avall
function terrossos(ctx, B, k) {
  const obre = Math.min(1, k * 3 + 0.25);
  for (let i = 0; i < 13; i++) {
    const u = ((i * 5) % 13) / 12 - 0.5;
    const x = B.x + u * 74 * obre;
    const y = B.y + 5 + (0.25 - u * u) * 26 * (i / 13) + 1.6 * noise1(i * 3.1, 2);
    const r = (4.6 + 3.4 * (0.25 - u * u) * 4 * (0.6 + 0.4 * noise1(i * 1.7, 4))) * Math.min(1, k * 5 + 0.3);
    const forma = (m, dx, dy) => {
      ctx.beginPath();
      for (let c = 0; c < 7; c++) {
        const an = (c / 7) * TAU + i;
        const d = (r + m) * (1 + 0.24 * noise1(c * 2.1 + i * 5, 7));
        ctx[c ? 'lineTo' : 'moveTo'](x + dx + Math.cos(an) * d * 1.15, y + dy + Math.sin(an) * d * 0.82);
      }
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = INK;
    forma(1.3, 0, 0);
    ctx.fillStyle = '#3d3022';
    forma(0, 0, 0);
    ctx.fillStyle = '#5f4c34';
    forma(-r * 0.42, -r * 0.16, -r * 0.24);
  }
}

const ENTREN = {
  campana(E, B) {
    const f = falta(B);
    if (f > CAU) return; // encara és amunt
    if (f > 0) return cos(E, B, 'campana', { puja: 290 * (1 - (1 - f / CAU) ** 2), sx: 0.94, sy: 1.08 });
    const q = -f;
    const b = rebot(q);
    cos(E, B, q > 0.28 && q < 0.78 ? 'campana_a' : 'campana', { sx: 1 + b, sy: 1 - b, lean: tremola(E, 40, 0.05 * Math.exp(-3 * q)) });
  },
  flor(E, B) {
    const f = falta(B);
    const t = fa(B);
    if (f > 0) {
      // El capoll surt de terra a batzegades, i tremola cada cop més
      const { T, cop } = ENTRADA.flor;
      const k = clamp((t - 0.5) / (T - cop - 1.1), 0, 1);
      const g = clamp(k + 0.05 * Math.sin(k * 20), 0, 1);
      const { ctx } = E.v;
      ctx.save();
      ctx.beginPath();
      ctx.rect(B.x - 90, B.y - 220, 180, 224);
      ctx.clip();
      const p = clamp(1 - f / 0.6, 0, 1);
      cos(E, B, 'flor2_tancada', { puja: -(1 - g) * alt('flor2_tancada', B), sx: 1 + 0.06 * p, lean: tremola(E, 44, 0.03 + 0.05 * p) });
      ctx.restore();
      terrossos(ctx, B, g);
      return;
    }
    const q = -f;
    const b = rebot(q, 0.34);
    cos(E, B, q < 0.7 ? 'flor_a' : 'flor', { sx: 1 + b, sy: 1 + b * 0.6 });
  },
  forjador(E, B) {
    const f = falta(B);
    const t = fa(B);
    if (f > 0) {
      const alca = clamp(1 - f / 0.45, 0, 1); // agafa aire per picar
      const p = alca ? 0 : Math.abs(Math.sin(t * 7.2));
      cos(E, B, 'forjador_fred', { puja: ACC.calm ? 0 : p * 3, sy: 1 + 0.05 * alca, sx: 1 - 0.03 * alca, lean: alca ? 0.16 * suau(alca) * B.face : ACC.calm ? 0 : Math.sin(t * 7.2) * 0.05 });
      return;
    }
    const q = -f;
    descobreix(E, B, 'forjador_fred', q > 0.5 ? 'forjador_a' : 'forjador', clamp(q / 0.5, 0, 1), true, FOC, { lean: -0.12 * Math.exp(-7 * q) * B.face, sy: 1 - rebot(q, 0.12) });
  },
  espantall(E, B) {
    const f = falta(B);
    const t = fa(B);
    if (f > 0) {
      const p = clamp(1 - f / 0.5, 0, 1);
      cos(E, B, 'espantall_fals', { vora: null, lean: tremola(E, 50, 0.05 * p) + (ACC.calm ? 0 : Math.sin(t * 1.3) * 0.02) });
      return;
    }
    const q = -f;
    const b = rebot(q, 0.22);
    cos(E, B, q < 0.75 ? 'espantall_a' : 'espantall', { sx: 1 - b * 0.6, sy: 1 + b });
  },
};
// El canvi: vell, nou, cap on es descobreix i el color de la vora
const CANVIEN = {
  campana: ['campana', 'campana2', false, '#ff5a2a'],
  forjador: ['forjador', 'forjador2', true, '#ff6a1e'],
  espantall: ['espantall', 'espantall2', false, '#ff8a2a'],
  mirallera: ['mirallera', 'mirallera2', false, '#ff7ac8'],
};
function canvia(E, B) {
  const q = CANVI.T - B.wait; // segons que fa
  const f = B.wait - CANVI.cop; // i els que falten perquè esclati
  const puja = clamp(1 - f / (CANVI.T - CANVI.cop), 0, 1);
  if (B.type === 'flor') {
    if (f > 0) return cos(E, B, q < 0.18 ? 'flor' : 'flor2_tancada', { sx: (1 - 0.3 * Math.exp(-14 * Math.abs(q - 0.18))) * (1 + 0.1 * puja), sy: 1 + 0.04 * puja, lean: tremola(E, 46, 0.02 + 0.07 * puja), tint: '#ff6a7a', tintA: 0.35 * puja * puja });
    const b = rebot(-f, 0.36);
    return cos(E, B, -f < 0.4 ? 'flor2_a' : 'flor2', { sx: 1 + b, sy: 1 + b * 0.6 });
  }
  const [vell, nou, amunt, color] = CANVIEN[B.type];
  const b = f > 0 ? 0 : rebot(-f, 0.2);
  descobreix(E, B, vell, f < 0 && -f < 0.4 && SPRITES[`${nou}_a`] ? `${nou}_a` : nou, f > 0 ? suau(clamp((q - 0.15) / (CANVI.T - CANVI.cop - 0.25), 0, 1)) : 1, amunt, color, {
    lean: tremola(E, 48, f > 0 ? 0.025 + 0.055 * puja : 0), sx: 1 + b, sy: 1 - b * 0.5,
  });
}
// Pinta el cap mentre entra o canvia. Torna false si no li toca
export function transicio(E, B) {
  if (B.st === 'canvi' && ENTRADA[B.type]) canvia(E, B);
  else if (entra(B) && ENTREN[B.type]) ENTREN[B.type](E, B);
  else return false;
  return true;
}
// Encara no hi és del tot: no fa ombra, ni barra
export const amagat = (e) => e.st === 'entra' && e.type === 'campana' && falta(e) > CAU;
// La barra de vida s'omple quan ja s'ha imposat: 0, encara no; 1, plena
export const imposa = (e) => (e.st === 'entra' && ENTRADA[e.type] ? clamp(-falta(e) / 0.55, 0, 1) : 1);
// Quin dibuix li toca mentre fa el seu atac nou
export function nomDe(E, e, d, base) {
  if (e.bat) return 'campana2_buida';
  if (e.st === 'colada') return 'forjador2_a';
  if (e.st === 'baldufa') return e.wait > BALDUFA.dura ? 'espantall2_a' : base;
  return null;
}
export function mou(E, e) {
  if (e.bat && e.st === 'fona' && !ACC.calm) return e.bat.f ? [1, 1, Math.cos(e.bat.an) * 0.13] : [1, 1, Math.sin(E.time * 40) * 0.035];
  if (e.st === 'colada') return [1 + 0.05 * (1 - e.wait / COLADA.avis), 1 - 0.06 * (1 - e.wait / COLADA.avis), 0.14 * suau(1 - e.wait / COLADA.avis) * e.face];
  if (e.st === 'baldufa') {
    if (e.wait > BALDUFA.dura) return [1, 1 + 0.06 * Math.sin((1 - (e.wait - BALDUFA.dura) / BALDUFA.avis) * Math.PI), tremola(E, 40, 0.04)];
    return [ACC.calm ? 0.9 : Math.cos(E.time * 24) * 0.92 || 0.05, 1.02, 0.1 * Math.sin(E.time * 6)];
  }
  return null;
}

// ---------- A terra ----------

function anellPerill(ctx, x, y, r, w, a, sentit, time) {
  // Per on passarà el crani: una pista en vermell, amb puntes que diuen cap on roda
  ctx.beginPath();
  ctx.arc(x, y, r + w, 0, TAU);
  ctx.arc(x, y, r - w, 0, TAU, true);
  ctx.fillStyle = withAlpha(ACC.warn.base, 0.3 * a);
  ctx.fill();
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.85 * a);
  ctx.lineWidth = 1.1 * ACC.warn.edge;
  for (const q of [r + w, r - w]) {
    ctx.beginPath();
    ctx.arc(x, y, q, 0, TAU);
    ctx.stroke();
  }
  ctx.fillStyle = withAlpha(ACC.warn.hot, 0.75 * a);
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU + (ACC.calm ? 0 : time * 0.9 * sentit);
    const p = (g, l) => [x + Math.cos(an + (g * sentit) / r) * (r + l), y + Math.sin(an + (g * sentit) / r) * (r + l)];
    ctx.beginPath();
    ctx.moveTo(...p(7, 0));
    ctx.lineTo(...p(-5, 5));
    ctx.lineTo(...p(-1, 0));
    ctx.lineTo(...p(-5, -5));
    ctx.closePath();
    ctx.fill();
  }
}
function espiral(ctx, B, a, time) {
  const N = 90;
  const P = [];
  for (let i = Math.floor(N * B.gira.k); i <= N; i++) P.push(cami(B, i / N));
  if (P.length < 2) return;
  const fes = () => {
    ctx.beginPath();
    P.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
    ctx.stroke();
  };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = withAlpha(ACC.warn.base, 0.3 * a);
  ctx.lineWidth = BALDUFA.r * 1.7;
  fes();
  ctx.setLineDash([6, 4.5]);
  ctx.lineDashOffset = ACC.calm ? 0 : -time * 26;
  ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.9 * a);
  ctx.lineWidth = 1.5 * ACC.warn.edge;
  fes();
  ctx.restore();
}
// Les esquerdes per on brota la Flor
function terraObert(ctx, x, y, r, a, llavor) {
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU + noise1(i * 2.1 + llavor, 3) * 0.5;
    PZ.esquerda(ctx, x + Math.cos(an) * 3, y + Math.sin(an) * 2, an, r * (0.7 + 0.4 * noise1(i * 3.7 + llavor, 5)), 2, a, i * 3 + llavor);
  }
}
// El camí d'un riu, suau: de cada tros al següent sense fer angles
function corrent(L) {
  const P = [];
  const n = L.length;
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [L[Math.max(0, i - 1)], L[i], L[i + 1], L[Math.min(n - 1, i + 2)]];
    for (let j = 0; j < 5; j++) {
      const t = j / 5;
      const g = (p, q, r, s) => q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
      P.push([g(a.x, b.x, c.x, d.x), g(a.y, b.y, c.y, d.y)]);
    }
  }
  P.push([L[n - 1].x, L[n - 1].y]);
  if (P.length < 2) P.push([P[0][0] + 0.5, P[0][1] + 0.5]);
  return P;
}
// El gruix: uns bassals més amples aquí i allà, i la punta rodona
const bassal = (llavor) => (t) => (0.94 + 0.2 * noise1(t * 6 + llavor, 9)) * Math.min(1, 0.55 + t * 8) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.9) / 0.1) ** 2) * 0.85 + 0.15);
// El ferro fos: primer, el camí marcat a terra, sencer; després baixa, i al cap d'una estona es va tornant escòria des de dalt
function rius(E) {
  const { ctx } = E.v;
  const r = COLADA.r;
  const A = new Map();
  const posa = (o) => {
    if (!A.has(o.riu)) A.set(o.riu, []);
    A.get(o.riu).push(o);
  };
  for (const m of E.s.marks) if (m.k === 'colada') posa(m);
  for (const [riu, L] of A) {
    L.sort((a, b) => a.tram - b.tram);
    if (L.length > 1) PZ.tras(ctx, corrent(L), r, bassal(riu * 3), riu, 0.12);
    else {
      ctx.beginPath();
      ctx.arc(L[0].x, L[0].y, r * 0.8, 0, TAU);
    }
    ctx.fillStyle = withAlpha(ACC.warn.base, 0.36);
    ctx.fill();
    ctx.setLineDash([4.5, 3.2]);
    ctx.lineDashOffset = ACC.calm ? 0 : -E.time * 9;
    ctx.strokeStyle = withAlpha(ACC.warn.hot, 0.9);
    ctx.lineWidth = 1.1 * ACC.warn.edge;
    ctx.stroke();
    ctx.setLineDash([]);
    // El tros que està a punt, més encès
    const prop = L.filter((m) => m.t > 0);
    if (prop.length > 1) {
      PZ.tras(ctx, corrent(prop), r * 0.72, bassal(riu), riu, 0.15);
      ctx.fillStyle = withAlpha(ACC.warn.hot, 0.42);
      ctx.fill();
    }
  }
  A.clear();
  for (const b of E.s.brases) if (b.riu !== undefined) posa(b);
  for (const [riu, L] of A) {
    L.sort((a, b) => a.tram - b.tram);
    if (!L.some((b) => visible(E, b))) continue;
    const llavor = riu * 3;
    const g = bassal(llavor);
    const P = corrent(L);
    const a = clamp(Math.max(...L.map((b) => b.life)) * 2.2, 0, 1);
    // L'escòria: la vora fosca, i la crosta
    PZ.tras(ctx, P, r + 1.8, g, llavor, 0.24);
    ctx.fillStyle = withAlpha('#140a0a', 0.92 * a);
    ctx.fill();
    PZ.tras(ctx, P, r * 0.94, g, llavor + 2, 0.24);
    ctx.fillStyle = withAlpha('#4a2620', a);
    ctx.fill();
    const viu = L.filter((b) => b.life > COLADA.refreda);
    if (viu.length) {
      const V = corrent(viu);
      const corre = ACC.calm ? 0 : E.time * 0.9;
      for (const [w, color, k] of [[0.9, '#c23a16', 4], [0.68, '#ff6a1e', 7], [0.4, '#ffb436', 11]]) {
        PZ.tras(ctx, V, r * w, g, llavor + k + corre, 0.34);
        ctx.fillStyle = withAlpha(color, a);
        ctx.fill();
      }
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([7, 10, 3, 8]);
      ctx.lineDashOffset = ACC.calm ? 0 : -E.time * 30;
      ctx.beginPath();
      V.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
      ctx.strokeStyle = withAlpha('#fff3c4', 0.95 * a);
      ctx.lineWidth = r * 0.26;
      ctx.stroke();
      ctx.restore();
    }
    // Plaques de crosta que suren, i les esquerdes de la que ja és freda
    L.forEach((b, i) => {
      const fred = b.life <= COLADA.refreda;
      for (let q = 0; q < 2; q++) {
        const an = i * 2.4 + q * 2.9 + llavor;
        const [x, y] = [b.x + Math.cos(an) * r * 0.55, b.y + Math.sin(an) * r * 0.55];
        const m = fred ? 1 : 1.5 + 0.5 * Math.sin(i * 3.1 + q);
        if (fred) {
          if (!q) PZ.esquerda(ctx, x, y, an, r * 0.8, 0.8, 0.8 * a, i + llavor);
          continue;
        }
        ctx.beginPath();
        for (let c = 0; c < 5; c++) {
          const z = an + (c / 5) * TAU;
          const d = m * (1.2 + 0.5 * noise1(c * 2.3 + i, 5));
          ctx[c ? 'lineTo' : 'moveTo'](x + Math.cos(z) * d * 1.3, y + Math.sin(z) * d * 0.85);
        }
        ctx.closePath();
        ctx.fillStyle = withAlpha('#3a1712', 0.95 * a);
        ctx.fill();
      }
    });
  }
}
export function sota(E) {
  const { ctx } = E.v;
  const { time, caps } = E;
  for (const c of caps.clots) if (visible(E, c, 80)) drawSprite(ctx, 'clot', c.x, c.y + 4, { res: E.res, scale: 1.62, alpha: 0.96 });
  rius(E);
  const B = cap(E);
  if (!B) return;
  if (entra(B)) {
    const t = fa(B);
    const f = falta(B);
    if (B.type === 'campana' && f > 0) {
      // L'ombra de la que ha de caure, i una marca al voltant
      const k = clamp(t / (ENTRADA.campana.T - ENTRADA.campana.cop), 0, 1);
      ctx.beginPath();
      ctx.ellipse(B.x, B.y, 9 + 26 * k, 6 + 17 * k, 0, 0, TAU);
      ctx.fillStyle = `rgba(4,3,8,${0.25 + 0.5 * k})`;
      ctx.fill();
      PZ.anell(ctx, B.x, B.y, 44 - 8 * k, 0.12, ACC.warn.hot, 1.7, time * 0.5, false, 0.35 + 0.5 * k);
    } else if (B.type === 'flor') terraObert(ctx, B.x, B.y, 46 * suau(clamp(t / 1.2, 0, 1)), 0.95 * clamp(B.wait * 2, 0, 1), B.id);
    return;
  }
  const b = B.bat;
  if (b && b.f < 2) anellPerill(ctx, B.x, B.y, FONA.l, FONA.r * 0.95, b.f ? (B.left ? clamp((B.wait - FONA.vol) * 4, 0, 0.7) : 0.7) : clamp(1.3 - B.wait / FONA.avis, 0.3, 1), b.sentit, time);
  if (B.st === 'baldufa') espiral(ctx, B, B.wait > BALDUFA.dura ? clamp(1.35 - (B.wait - BALDUFA.dura) / BALDUFA.avis, 0.25, 1) : 0.8, time);
}

// ---------- A l'escena ----------

export function ombres(E, dins, f) {
  for (const b of E.s.bolts) if (b.k === 'petal' && !b.buit && dins(b, 20)) f(b.x, b.y + 7, 4.5);
  const B = cap(E);
  if (B && B.bat) f(B.bat.x, B.bat.y, 9 - 3 * (B.bat.alt || 0));
}
// D'on penja la cadena, a la boca de la Campana
const boca = (B) => [B.x + 5 * B.face, B.y - 22];
function batall(E, B) {
  const { ctx } = E.v;
  const b = B.bat;
  const [x0, y0] = boca(B);
  const s = 0.72;
  const puja = b.f === 0 ? 4 : 10 + 30 * (b.alt || 0);
  const y = b.y - (b.f === 3 ? 0 : puja);
  const dalt = y - 36 * s; // l'anella
  if (b.f === 1) {
    // El rastre que deixa quan roda
    PZ.arc(ctx, B.x, B.y - 14, FONA.l * Math.min(1, b.l / FONA.l), FONA.l * Math.min(1, b.l / FONA.l), b.an, b.an - b.sentit * 1.25, 11, PZ.PUNTA, '#ff6a3a', 0.5, 3, { llum: true, tinta: 0, clar: '#ffe0b0' });
  }
  // La cadena: baules de cap a cap. Quan és clavat, tiba
  const dx = b.x - x0;
  const dy = dalt - y0;
  const L = hyp(dx, dy);
  const pas = 11;
  const n = Math.max(1, Math.round(L / pas));
  const an = Math.atan2(dy, dx) - Math.PI / 2;
  const cau = b.f === 3 || b.f === 1 ? 0 : 6;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    drawSprite(ctx, 'baula', x0 + dx * t, y0 + dy * t + Math.sin(t * Math.PI) * cau + 8.4 * 0.78 * 0.5, { res: E.res, scale: 0.62, rot: an, pivotY: -5 });
  }
  const gira = b.f === 1 ? -b.sentit * Math.sin(b.an) * 0.25 : b.f === 3 ? 0.35 : 0;
  drawSprite(ctx, 'batall', b.x, y + 4, { res: E.res, scale: s * 1.02, flip: b.f === 1 ? Math.sin(b.an) * b.sentit > 0 : dx < 0, lean: gira, sy: b.f === 3 ? 0.86 : 1, outline: b.buit || b.f === 3 ? VORA : ACC.warn.hot });
}
export function ordena(E, L) {
  const B = cap(E);
  if (!B) return;
  if (B.bat) L.push([Math.max(B.bat.y, B.bat.f === 0 ? B.y + 1 : -1e9), 20, () => batall(E, B)]);
  if (entra(B) && B.type === 'campana' && falta(B) > 0) L.push([B.y - 0.5, 20, () => corda(E, B)]);
  if (entra(B) && B.type === 'espantall') L.push([B.y + 0.5, 20, () => corbs(E, B)]);
}
// La corda del campanar, que algú estira: a cada estrebada, un toc
const TOCS = [0.45, 1.15, 1.85];
const TRAM = 12.6; // el que fa cada tram de corda, menys el que s'encavalca
function corda(E, B) {
  const { ctx } = E.v;
  const t = fa(B);
  let y = B.y - 58 - 60 * (1 - suau(clamp(t / 0.35, 0, 1)));
  for (const c of TOCS) if (t > c) y += 20 * Math.sin(clamp((t - c) / 0.34, 0, 1) * Math.PI);
  const f = falta(B);
  if (f < CAU) y -= 300 * (1 - f / CAU); // se l'emporta amunt
  const x = B.x + (ACC.calm ? 0 : Math.sin(t * 2.6) * 2.4);
  // Trams de corda, l'un damunt de l'altre fins que se surt de la pantalla
  const s = 0.92;
  const [, dalt, , llarg] = SPRITES.corda_cap.box;
  y -= (dalt + llarg) * s;
  drawSprite(ctx, 'corda_cap_fi', x, y, { res: E.res, scale: s });
  for (let z = y - TRAM * s; z + (dalt + llarg) * s > E.cam.y - E.h; z -= TRAM * s) drawSprite(ctx, 'corda_cap', x, z, { res: E.res, scale: s });
}
// Els corbs que es posen damunt de l'Espantall; quan obre els ulls, fugen tots alhora
const LLOCS = [[-25, -50, 1.05], [23, -49, 0.7], [2, -79, 1.45], [-13, -52, 1.8], [33, -46, 1.95]];
function corbs(E, B) {
  const { ctx } = E.v;
  const t = fa(B);
  const q = -falta(B);
  const { ales } = FOES.corb;
  LLOCS.forEach(([lx, ly, arriba], i) => {
    const costat = i % 2 ? 1 : -1;
    const [px, py] = [B.x + lx, B.y + ly];
    let [x, y, vola] = [px, py, true];
    if (q > 0) {
      const k = q * (150 + 26 * i);
      [x, y] = [px + costat * k * 0.9, py - k * 0.75];
    } else if (t < arriba) {
      const k = (arriba - t) / 1.1;
      if (k > 1) return;
      [x, y] = [px + costat * 150 * k, py - 110 * k * (0.5 + 0.5 * k)];
    } else vola = false;
    const ala = vola && !ACC.calm ? ales[Math.floor(E.time * 13 + i * 1.7) % 4] : 'corb';
    drawSprite(ctx, ala, x, y + 8, { res: E.res, scale: escala(FOES.corb) * 0.94, flip: q > 0 ? costat < 0 : costat > 0 });
  });
}
// Un pètal que vola, tombant-se. Torna true si ho era
export function vola(E, b) {
  if (b.k !== 'petal') return false;
  const { ctx } = E.v;
  const y = b.y - 5;
  const a = Math.min(1, b.life * 4, (b.orb.T - b.life) * 5 + 0.2);
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, b.x, y, 13, ACC.warn.hot, 0.55 * a);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (hyp(b.vx, b.vy) > 8) PZ.estela(ctx, b.x, y, Math.atan2(b.vy, b.vx), 17, 3.2, PETAL, 0.5 * a, b.ph, { tinta: 0, clar: '#ffd0dc', clarA: 0.5 });
  petal(E, b.x, y, E.time * 5 + b.ph, 0.72, a, ACC.warn.hot);
  return true;
}
function petal(E, x, y, an, s, a, vora) {
  const g = ACC.calm ? 0.8 : Math.cos(an * 1.3);
  drawSprite(E.v.ctx, Math.abs(g) < 0.35 ? 'petal_b' : 'petal_a', x, y + 8, { res: E.res, scale: s, flip: g < 0, rot: an * 0.6, pivotY: -8, alpha: a, outline: vora });
}

// ---------- Les llums ----------

export function llum(E, lamp) {
  const { time } = E;
  for (const b of E.s.bolts) if (b.k === 'petal') lamp(b.x, b.y, 24, '#ff9ab4', 0.4);
  const B = cap(E);
  if (!B) return;
  if (B.bat) lamp(B.bat.x, B.bat.y - 12, 58 + noise1(time * 8, 3) * 4, '#ff7a4a', 0.7);
  if (B.st === 'colada') lamp(B.x, B.y - 16, 60 + 70 * (1 - B.wait / COLADA.avis), '#ff9a4a', 0.8);
  if (B.st === 'baldufa' && B.wait < BALDUFA.dura) lamp(B.x, B.y - 16, 84, '#ff9a4a', 0.75);
  if (B.st === 'entra' || B.st === 'canvi') {
    // Un focus per a ell sol
    const f = B.st === 'entra' ? falta(B) : B.wait - CANVI.cop;
    lamp(B.x, B.y - 26, 120 + (f < 0 ? 60 * Math.exp(f * 5) : 0), COLOR[B.type], f < 0 ? 0.95 : 0.6);
  }
}
export function llums(E) {
  const { ctx } = E.v;
  const B = cap(E);
  if (!B) return;
  const b = B.bat;
  if (b) lluir(ctx, b.x, b.y - (b.f === 3 ? 12 : 24 + 30 * (b.alt || 0)), 26, '#ff5a2a', 0.6);
  if (B.st === 'colada') lluir(ctx, B.x + 3 * B.face, B.y - 18, 20 + 34 * (1 - B.wait / COLADA.avis), '#ffb04a', 0.9);
  if (B.st === 'baldufa' && B.wait < BALDUFA.dura) {
    // El vent que aixeca
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) PZ.arc(ctx, B.x, B.y - 6 - i * 17, 17 + i * 5, 7 + i * 1.6, E.time * 15 + i * 2, E.time * 15 + i * 2 + 4, 2.6, PZ.FULLA, '#ffb35a', 0.65, i, { llum: true, tinta: 0 });
    ctx.globalCompositeOperation = 'lighter';
  }
}

// ---------- El que passa ----------

export function avanca(E, dt, { anell, so }) {
  const { fx, caps, s } = E;
  for (const f of caps.fulles) {
    f.t += dt;
    f.vx *= 1 - 1.7 * dt;
    f.vy = f.vy * (1 - 1.7 * dt) + 20 * dt;
    f.x += f.vx * dt + Math.sin(f.t * 3 + f.ph) * 9 * dt;
    f.y += f.vy * dt;
  }
  if (caps.fulles.length) caps.fulles = caps.fulles.filter((f) => f.t < f.T);
  if (caps.titol && (caps.titol.t += dt) > caps.titol.T) caps.titol = null;
  const B = cap(E);
  const fosc = B && (B.st === 'canvi' || (B.st === 'entra' && fa(B) > 0.2)) && s.phase === 'joc' ? 1 : 0;
  caps.fosca += (fosc * (s.far ? 0.55 : 1) - caps.fosca) * Math.min(1, dt * (fosc ? 5 : 3));
  if (!B || fx.parts.length > 190) return;
  const R = Math.random;
  if (entra(B)) {
    const t = fa(B);
    const passa = (q) => caps.abans < q && t >= q;
    if (B.type === 'campana') {
      if (TOCS.some(passa)) {
        FX.shake(fx, 1.3);
        so('toll');
        anell(B.x, B.y, 12, 70, '#e8d6a0', 0.7, 2, false);
      }
    } else if (B.type === 'flor' && falta(B) > 0) {
      if (passa(0.1) || passa(0.8) || passa(1.4)) so('roots'), FX.shake(fx, 1.6);
      if (R() < dt * 26) FX.dust(fx, B.x + (R() - 0.5) * 50, B.y + (R() - 0.5) * 16, 1, '#5a4a3a', 46);
      if (R() < dt * 16) FX.chips(fx, B.x + (R() - 0.5) * 30, B.y, 1, '#3f5a2c', 110);
    } else if (B.type === 'forjador' && falta(B) > 0.45) {
      // Cada passa fa tremolar el terra
      if (Math.floor(caps.abans / 0.436) !== Math.floor(t / 0.436)) {
        FX.shake(fx, 1.9);
        FX.dust(fx, B.x + (R() - 0.5) * 20, B.y, 5, '#6a5a52', 60);
        so('bump');
      }
      if (R() < dt * 9) FX.dust(fx, B.x - 18 * B.face, B.y - 84, 1, '#3a3438', 16);
    }
    caps.abans = t;
  } else caps.abans = 0;
  if (B.st === 'canvi' && B.wait > CANVI.cop && R() < dt * 40) {
    const c = { campana: '#ff7a3a', forjador: '#ffb04a', espantall: '#ffb35a', mirallera: '#ffb8ec', flor: '#7fae4a' }[B.type];
    FX.sparks(fx, B.x + (R() - 0.5) * 40, B.y - R() * 60, 1, c, 70, -Math.PI / 2, 1.4);
  }
  if (B.bat && B.bat.f === 1 && R() < dt * 34) FX.sparks(fx, B.bat.x, B.bat.y - 16, 1, '#ff9a5a', 60);
  if (B.st === 'baldufa' && B.wait < BALDUFA.dura && R() < dt * 50) FX.sparks(fx, B.x, B.y - R() * 50, 1, '#ffb35a', 130);
  if (B.st === 'colada' && R() < dt * 30) FX.sparks(fx, B.x, B.y - 14, 1, '#ffd27a', 90, Math.PI / 2, 2);
}
// Els pètals que li cauen: són de debò, no fan mal
function esfulla(E, x, y, n, v) {
  const m = ACC.calm ? Math.ceil(n / 2) : n;
  for (let i = 0; i < m; i++) {
    const an = (i / m) * TAU + Math.random();
    const q = v * (0.5 + 0.7 * Math.random());
    E.caps.fulles.push({ x, y, vx: Math.cos(an) * q, vy: Math.sin(an) * q * 0.8 - 20, t: 0, T: 1.5 + Math.random() * 1.1, ph: i * 1.9, s: 0.42 + 0.3 * Math.random() });
  }
}
const FRASE = {
  campana: ['La Campana s’esquerda', '#ffb48a'], flor: ['La Flor es desclou', '#ff9ab4'], forjador: ['El Forjador es posa roent', '#ffb48a'],
  espantall: ['L’Espantall s’encén', '#ffb48a'], mirallera: ['La Mirallera s’esquerda', '#ffc0ee'],
};
export function senyal(E, ev, { anell, so, diu }) {
  const { fx, caps } = E;
  const { x, y, type } = ev;
  const pica = (color, r = 150) => {
    anell(x, y, 14, r, color, 0.7, 4.4, true);
    anell(x, y, 8, r * 0.62, '#fff3dc', 0.45, 2.4, true);
  };
  switch (ev.t) {
    case 'cap':
      if (!ENTRADA[type]) return false;
      caps.abans = 0;
      so({ campana: 'desperta', flor: 'roots', forjador: 'bump', espantall: 'corbs', mirallera: 'cant' }[type]);
      return false; // la música i la resta, com sempre
    case 'imposa':
      caps.titol = { t: 0, T: 2.5, name: FOES[type].name, sub: diu(type), cara: type, color: COLOR[type] };
      E.gel = ACC.calm ? 0 : 0.1;
      pica(COLOR[type]);
      if (type === 'campana') {
        caps.clots.push({ x, y });
        FX.chips(fx, x, y - 4, 26, LLOSA, 210);
        FX.dust(fx, x, y, 22, '#7a7682', 150);
        FX.shake(fx, 7);
        so('quake');
        so('slam');
      } else if (type === 'flor') {
        esfulla(E, x, y - 50, 22, 170);
        FX.chips(fx, x, y - 6, 12, '#3f5a2c', 150);
        FX.shake(fx, 4.5);
        so('xof');
        so('croak');
      } else if (type === 'forjador') {
        FX.sparks(fx, x + 24, y - 34, 34, '#ffd27a', 230);
        FX.dust(fx, x - 16, y - 92, 12, '#3a3438', 60);
        FX.shake(fx, 5);
        so('enclusa');
        so('flama');
      } else if (type === 'espantall') {
        FX.chips(fx, x, y - 40, 20, PALLA, 160);
        FX.shake(fx, 3.6);
        so('corbs');
        so('gralla');
      } else if (type === 'apagallums') {
        caps.titol.sub = 'Només rep tot el mal a la claror dels fanals';
        FX.dust(fx, x, y, 26, '#2c3260', 170);
        FX.chips(fx, x, y - 4, 16, LLOSA, 170);
        FX.shake(fx, 7.5);
        so('apagallums');
        so('slam');
      } else {
        FX.chips(fx, x, y - 30, 22, '#ffb8ec', 170);
        FX.shake(fx, 3.4);
        so('vidre');
      }
      return true;
    case 'fase2':
      if (!FRASE[type]) return false;
      caps.titol = { t: 0, T: 2, name: FRASE[type][0], sub: null, cara: type, color: FRASE[type][1] };
      E.gel = ACC.calm ? 0 : 0.14;
      FX.shake(fx, 3);
      so({ campana: 'toll', flor: 'esbufec', forjador: 'manxa', espantall: 'metxa', mirallera: 'glacada' }[type]);
      return true;
    case 'canviat':
      E.gel = ACC.calm ? 0 : 0.1;
      pica({ campana: '#ff6a3a', flor: '#ff7a9a', forjador: '#ff8a3a', espantall: '#ff9a3a', mirallera: '#ff7ac8' }[type], 180);
      FX.shake(fx, 6);
      if (type === 'campana') FX.chips(fx, x, y - 40, 30, '#8f7a48', 230), so('quake'), so('ferralla');
      else if (type === 'flor') esfulla(E, x, y - 50, 30, 220), so('xof'), so('burst');
      else if (type === 'forjador') FX.sparks(fx, x, y - 30, 40, '#ffb04a', 250), so('flama'), so('boom');
      else if (type === 'espantall') FX.sparks(fx, x, y - 50, 40, '#ffb35a', 230), so('flama'), so('corbs');
      else FX.chips(fx, x, y - 34, 34, '#ffb8ec', 230), so('smash'), so('cant');
      return true;
    case 'fona':
      so('cadena');
      so('drac', 0.3);
      return true;
    case 'petals':
      anell(x, y, 12, 60, '#ff9ab4', 0.4, 3, true);
      FX.shake(fx, 1.6);
      so('aleteig');
      so('xucla');
      return true;
    case 'colada':
      FX.sparks(fx, x, y - 12, 22, '#ffd27a', 170);
      FX.shake(fx, 3);
      so('flama');
      so('drac');
      return true;
    case 'baldufa':
      FX.shake(fx, 2);
      so('gir');
      so('flama');
      return true;
    case 'marejat':
      FX.chips(fx, x, y - 20, 14, PALLA, 110);
      FX.dust(fx, x, y, 8, '#8a7a5a', 60);
      so('fall');
      return true;
    case 'cau':
      if (ev.k === 'batall') {
        anell(x, y, 8, ev.r * 1.5, '#ff9a6a', 0.4, 3.4, true);
        FX.chips(fx, x, y, 14, LLOSA, 170);
        FX.dust(fx, x, y, 10, '#7a7682', 90);
        FX.shake(fx, 4);
        so('slam');
        so('cadena');
        return true;
      }
      if (ev.k === 'colada') {
        if (visible(E, ev)) FX.sparks(fx, x, y, 2, '#ffb04a', 60), so('flama', 0.25);
        return true;
      }
      return false;
    default:
      return false;
  }
}

// ---------- Per sobre de tot ----------

export function sobre(E) {
  const { ctx } = E.v;
  for (const f of E.caps.fulles) petal(E, f.x, f.y, f.t * 4 + f.ph, f.s, clamp((f.T - f.t) * 2, 0, 1), null);
  ctx.globalAlpha = 1;
}
// Tot s'enfosqueix menys el cap: és el seu moment
export function cinema(E) {
  const { ctx, cv } = E.v;
  const k = E.caps.fosca;
  const B = cap(E);
  if (k < 0.02 || !B) return;
  const x = E.ox + (B.x - E.cam.x) * E.S;
  const y = E.oy + (B.y - 30 - E.cam.y) * E.S;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(x, y, 62 * E.S, x, y, 230 * E.S);
  g.addColorStop(0, 'rgba(6,5,10,0)');
  g.addColorStop(0.55, `rgba(6,5,10,${0.42 * k})`);
  g.addColorStop(1, `rgba(6,5,10,${0.78 * k})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.restore();
}
// El nom, damunt d'una pinzellada de tinta que creua la pantalla
export function titol(E) {
  const { ctx, cv, u } = E.v;
  const o = E.caps.titol;
  if (!o || E.obert) return;
  const W = cv.width;
  const y = cv.height * 0.735;
  const ve = ACC.calm ? 1 : suau(clamp(o.t / 0.22, 0, 1));
  const a = clamp((o.T - o.t) * 3, 0, 1);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = a;
  // La pinzellada: entra d'esquerra a dreta
  const P = [];
  for (let i = 0; i <= 48; i++) P.push([-W * 0.04 + W * 1.08 * ve * (i / 48), y + 2.4 * u * Math.sin(i * 0.13) + 1.6 * u * noise1(i * 0.24, 4)]);
  const ample = (t) => 0.86 + 0.14 * Math.sin(t * 9) - 0.5 * clamp((t - 0.9) * 10, 0, 1);
  const mig = o.sub ? 31 : 25;
  PZ.tras(ctx, P, (mig + 2) * u, ample, 5, 0.1);
  ctx.fillStyle = 'rgba(12,9,15,0.9)';
  ctx.fill();
  for (const [dy, w, l, op] of [[-mig, 1.5, 9, 0.9], [mig, 1.1, 21, 0.7]]) {
    PZ.tras(ctx, P.map(([x, z]) => [x, z + dy * u]), w * u, PZ.FULLA, l, 0.35);
    ctx.fillStyle = withAlpha(o.color, op);
    ctx.fill();
  }
  const q = (o.sub ? 62 : 54) * u;
  const text = tr(o.name);
  let mida = 27 * u;
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const lloc = W - q - 40 * u;
  const ampleT = ctx.measureText(text).width;
  if (ampleT > lloc) mida *= lloc / ampleT;
  // La línia de sota, tan gran com hi càpiga: tot el conjunt va al mig, amb aire a banda i banda
  const sub = o.sub ? tr(o.sub) : '';
  let petit = 11.5 * u;
  ctx.font = `${petit}px "Rebot Text", sans-serif`;
  const ampleS = sub ? ctx.measureText(sub).width : 0;
  if (ampleS > lloc) petit *= lloc / ampleS;
  const total = q + 8 * u + Math.min(Math.max(ampleT, ampleS), lloc);
  const x = (W - total) / 2;
  const k = ACC.calm ? 1 : clamp((o.t - 0.1) / 0.18, 0, 1);
  ctx.globalAlpha = a * k;
  const cop = 1 + 0.5 * (1 - k) ** 2;
  ctx.translate(x + q + 8 * u, y - (o.sub ? 7 : 0) * u);
  ctx.scale(cop, cop);
  retol(ctx, text, 0, 0, mida, o.color, 'left');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.sub) {
    ctx.globalAlpha = a * clamp((o.t - 0.32) * 5, 0, 1);
    retol(ctx, sub, x + q + 9 * u, y + 15 * u, petit, PAL.bone, 'left', 'Rebot Text');
  }
  ctx.globalAlpha = a * k;
  pintaCara(ctx, o.cara, x, y - q / 2, q, 'or');
  ctx.restore();
}
