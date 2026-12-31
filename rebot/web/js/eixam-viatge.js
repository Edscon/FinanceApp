// eixam-viatge.js — L'Eixam: com es veu el viatge. El rellotge del mapa, el portal que s'alça quan cau el cap final i el pas d'un mapa a l'altre.
// Les regles són a eixam.js (VIATGE, a eixam-dades.js); aquí només es pinta.
import { INK, PAL, drawSprite, peca, preparat, withAlpha } from './art.js';
import { noise1 } from './ink.js';
import { carrega, hiEs, tinc } from './imatges.js';
import { perEixam } from './carregues.js';
import { TAULA } from './taula-art.js';
import { icon } from './icons.js';
import { T, tr, put, num } from './i18n.js';
import { ACC } from './acces.js';
import { HEROES } from './data.js';
import { NITS, FOES, PASSOS, REGALS, VIATGE, UN, SALA, dura } from './eixam-dades.js';
import { queda, mult, mossega, obertPortal } from './eixam.js';
import { lluir, retol, esVeu, cosa } from './eixam-dibuix.js';
import { alcada } from './eixam-or.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import * as PZ from './pinzell.js';
import * as RV from './eixam-rang.js';

const TAU = Math.PI * 2;
const RND = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const suau = (k) => k * k * (3 - 2 * k);
const rebot = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; // arriba, es passa una mica i torna
export const temps = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// La llum de cada portal és la del lloc on porta. fons, cos i clar: del més fosc al més clar
const LLUMS = {
  cementiri: { fons: '#1a2440', cos: '#5b86c9', clar: '#e4f0ff', color: '#9fc0f2' },
  panta: { fons: '#0b3431', cos: '#2aa583', clar: '#e2ffe4', color: '#63e6b2' },
  farga: { fons: '#4a120e', cos: '#f0702a', clar: '#ffedb8', color: '#ff9f55' },
  vila: { fons: '#3a1a34', cos: '#c9557a', clar: '#ffe9c2', color: '#ff9fae' },
  geoda: { fons: '#241242', cos: '#8a5ae0', clar: '#f3e6ff', color: '#c9a6ff' },
  far: { fons: '#080d20', cos: '#33508c', clar: '#dbe6ff', color: '#93b2ee' },
};
// Cap a on porta el portal per on s'està passant
export const desti = (s) => (s.portal ? s.portal.a : s.nit);
export const llumDe = (id) => LLUMS[id];
export const EMBLEMA = { cementiri: 'mp_cementiri', panta: 'mp_panta', farga: 'mp_farga', vila: 'mp_vila', geoda: 'mp_geoda', far: 'mp_far' };

// El forat de cada arc, vist de cara: per aquí és per on es veu la llum. Fa una mica més que el de debò, i la pedra en tapa la vora
const FORAT = {
  cementiri: [[-17.8, -5], [-17.8, -36], [-20, -44], [-18.8, -52], [-13, -60], [0, -66.4], [12.6, -60], [18, -52], [19.2, -44], [18, -36], [18, -5]],
  panta: [[-17, -2.6], [-19.2, -15], [-18.4, -22], [-20.4, -30], [-21.6, -36], [-19.2, -45], [-15, -51], [-9, -56.6], [0, -61.6], [9, -56.6], [14.6, -51], [18.4, -45], [20.2, -36], [19.6, -30], [18.2, -21], [18.8, -14], [16.4, -2.6]],
  farga: [[-18.6, -3], [-19.8, -12], [-20.4, -40], [-19.6, -47], [-16.4, -53.6], [-9, -59.6], [-1, -62.4], [8, -59.6], [15.6, -53.6], [19.6, -47], [20, -40], [19, -12], [17, -3]],
  geoda: [[-16.6, -2.6], [-18.2, -18], [-18.8, -30], [-18.6, -40], [-17, -50], [-12.4, -56.4], [-6.6, -60.4], [0, -62.4], [6.6, -60.4], [12.6, -56.4], [16.8, -50], [18.4, -40], [18.4, -28], [17.6, -17], [16, -2.6]],
  vila: [[-19.2, -1.6], [-20.4, -15], [-21.2, -34], [-21, -45.6], [-18.4, -52.4], [-12, -57.4], [0, -60], [12, -57.4], [18.4, -52.4], [20.6, -45.6], [20.8, -39], [20, -29], [19, -2.4]],
};
const ALT = 100; // el que surt de terra mentre s'alça
const PUJA = 1.25; // segons que triga a pujar; després s'hi encén la llum
const MIG = -34; // a quina alçada hi ha el centre del remolí

// pas: el pas d'un mapa a l'altre, mentre es veu. portalT: com d'encesos són els portals. porta: el que es té a prop; fitxaT: com de sortida és la seva fitxa. multT, quedaT: el cop que fan els punts i el rellotge en canviar.
// dentsT: el mateix, del mal de més. segon: l'últim segon del rellotge que s'ha sentit
export const nou = () => ({ pas: null, portalT: 0, fitxaT: 0, porta: null, multT: 0, dentsT: 0, quedaT: 0, segon: 0 });

const remolins = new Map();
export const buida = () => remolins.clear();
// La llum que gira, pintada a pinzellades que van cap endins. px: el costat
function remoli(id, px) {
  px = Math.max(24, Math.round(px / 12) * 12);
  const clau = `${id}|${px}`;
  let cv = remolins.get(clau);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const g = cv.getContext('2d');
  const R = px / 2;
  const L = llumDe(id);
  g.translate(R, R);
  const f = g.createRadialGradient(0, 0, 0, 0, 0, R);
  f.addColorStop(0, L.clar);
  f.addColorStop(0.2, L.cos);
  f.addColorStop(0.72, L.fons);
  f.addColorStop(1, L.fons);
  g.fillStyle = f;
  g.fillRect(-R, -R, px, px);
  const ple = (t) => Math.sin(Math.PI * Math.min(1, t * 1.06 + 0.02)) ** 0.6 * (1 - 0.72 * t);
  const N = 9;
  for (let k = 0; k < N; k++) {
    const clar = k % 3 === 0;
    const P = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const r = R * (1.12 - 1.02 * t ** 0.86) * (1 + 0.05 * noise1(t * 4 + k, 3));
      const a = (k / N) * TAU + t * 3.9;
      P.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    PZ.pinta(g, P, R * (clar ? 0.075 : 0.14), ple, clar ? L.clar : L.cos, clar ? 0.8 : 0.5, k * 7.3, { tinta: clar ? 0 : 0.5, fons: L.fons, clar: null, tremola: 0.3, vora: R * 0.035 });
  }
  const c = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.42);
  c.addColorStop(0, L.clar);
  c.addColorStop(0.35, withAlpha(L.clar, 0.75));
  c.addColorStop(1, withAlpha(L.clar, 0));
  g.fillStyle = c;
  g.fillRect(-R, -R, px, px);
  remolins.set(clau, cv);
  return cv;
}

// ---------- El portal ----------

// Les llums que fa al camp. lamp(x, y, r, color, a)
export function llumPortal(E, lamp) {
  if (!E.s.portal) return;
  const k = E.portalT;
  for (const p of E.s.portal.portes) lamp(p.x, p.y - 10, 60 + 74 * k + noise1(E.time * 2.6, 3 + p.x) * 4, llumDe(p.a).color, 0.35 + 0.6 * k);
}

// L'arc del mapa, que surt de terra; i a dins, la llum del lloc on porta. P: un dels portals
export function portal(E, P) {
  const { ctx } = E.v;
  const { s, time } = E;
  const id = P.a;
  const L = llumDe(id);
  const puja = suau(clamp(s.portal.t / PUJA, 0, 1));
  const ob = E.portalT;
  const gira = ACC.calm ? 0.25 : 1;
  ctx.save();
  ctx.translate(P.x, P.y);
  // La claror als peus
  ctx.globalCompositeOperation = 'lighter';
  ctx.save();
  ctx.scale(1, 0.36);
  lluir(ctx, 0, 6, 58, L.color, 0.75 * ob);
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  if (ob > 0) {
    ctx.save();
    ctx.beginPath();
    FORAT[s.nit].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = L.fons;
    ctx.fillRect(-26, -70, 52, 72);
    const e = rebot(clamp(ob, 0, 1));
    const R = 34 * Math.max(0.05, e);
    const im = remoli(id, 68 * E.S);
    ctx.translate(0, MIG);
    ctx.scale(1, 1.34);
    ctx.globalAlpha = clamp(ob * 2, 0, 1);
    ctx.rotate(-time * 0.62 * gira);
    ctx.drawImage(im, -R, -R, R * 2, R * 2);
    // Una segona volta, més petita i més ràpida: el mig sembla que s'enfonsi
    ctx.globalCompositeOperation = 'lighter';
    ctx.rotate(-time * 0.9 * gira);
    ctx.globalAlpha = 0.4 * clamp(ob, 0, 1);
    ctx.drawImage(im, -R * 0.56, -R * 0.56, R * 1.12, R * 1.12);
    ctx.restore();
  }
  // La pedra, que puja
  ctx.save();
  if (puja < 1) {
    ctx.beginPath();
    ctx.rect(-70, -130, 140, 134);
    ctx.clip();
    ctx.translate(Math.sin(time * 47) * 0.7 * (1 - puja), (1 - puja) * ALT);
  }
  ctx.globalAlpha = 1;
  peca(ctx, `portal_${s.nit}`, 0, 0, 1, false, E.res);
  ctx.restore();
  if (ob > 0) {
    // Espurnes que hi van a parar, i la vora de l'arc que agafa la llum
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, 0, MIG, 50, L.color, 0.42 * ob);
    const N = ACC.calm ? 5 : 11;
    for (let i = 0; i < N; i++) {
      const t = (time * 0.34 + i / N) % 1;
      const a = i * 2.4 + t * 3.4;
      const r = 58 * (1 - t) ** 1.25;
      lluir(ctx, Math.cos(a) * r, MIG + 6 + Math.sin(a) * r * 0.62, 4.2 - 1.8 * t, L.color, 0.95 * Math.sin(Math.PI * t) * ob);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

// Als peus del portal, el cercle que s'omple mentre s'hi és a dins. Va a terra, sota de tothom.
export function llindar(E) {
  if (E.s.portal && E.portalT > 0) for (const P of E.s.portal.portes) unLlindar(E, P);
}
function unLlindar(E, P) {
  const { ctx } = E.v;
  const L = llumDe(P.a);
  const r = VIATGE.portal.r;
  const b = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(E.time * 3);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = withAlpha(L.color, (0.3 + 0.25 * b) * E.portalT);
  ctx.beginPath();
  ctx.ellipse(P.x, P.y, r * 1.15, r * 0.56, 0, 0, TAU);
  ctx.stroke();
  if (P.dins > 0) {
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = withAlpha(L.clar, 0.95);
    ctx.beginPath();
    ctx.ellipse(P.x, P.y, r * 1.15, r * 0.56, 0, -Math.PI / 2, -Math.PI / 2 + TAU * P.dins);
    ctx.stroke();
  }
  ctx.restore();
}

// Damunt de cada portal, on porta (l'emblema i el nom) i el regal que fa
const AMPLE = 88; // el més ample que pot ser un rètol quan n'hi ha dos de costat
export function placa(E) {
  const { s } = E;
  if (!s.portal || E.obert || E.portalT < 1 || s.phase !== 'joc') return;
  const L = s.portal.portes;
  for (const P of L) if (esVeu(E, P.x, P.y - 40)) unaPlaca(E, P, L.length > 1 ? AMPLE : 200);
}
function unaPlaca(E, P, ample) {
  // El del portal que es té a prop s'esvaeix: la seva fitxa ja ho diu tot, i així no tapa l'altre
  const a = P === E.porta ? 1 - E.fitxaT : 1;
  if (a <= 0) return;
  const { ctx, cv, u } = E.v;
  const L = llumDe(P.a);
  const nom = tr(NITS[P.a].name);
  ctx.globalAlpha = a;
  const R = P.dona && REGALS[P.dona];
  const mida = (text, m, marge) => {
    ctx.font = `${m}px "Rebot Tinta", sans-serif`;
    const w = ctx.measureText(text).width + marge;
    return w > ample ? [m * (ample - marge) / (w - marge), ample] : [m, w];
  };
  const [m1, w1] = mida(nom, 11.5, 28);
  const [m2, w2] = R ? mida(tr(R.name), 9.2, 23) : [0, 0];
  const w = Math.max(w1, w2);
  const h = R ? 30 : 18;
  const x = clamp(P.x - w / 2, E.cam.x + (6 * u - E.ox) / E.S, E.cam.x + (cv.width - 6 * u - E.ox) / E.S - w);
  const dalt = Math.max(P.y - 83 - h + (ACC.calm ? 0 : Math.sin(E.time * 2.2 + P.x) * 1.2), E.cam.y + (62 * u - E.oy) / E.S);
  ctx.beginPath();
  ctx.roundRect(x, dalt, w, h, 9);
  ctx.fillStyle = 'rgba(20,18,26,0.92)';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = withAlpha(L.color, 0.95);
  ctx.stroke();
  const x1 = x + (w - w1) / 2;
  cosa(E, EMBLEMA[P.a], x1 + 11, dalt + 9, 15);
  retol(ctx, nom, x1 + 20.5, dalt + 9.6, m1, L.clar, 'left');
  if (R) {
    const x2 = x + (w - w2) / 2;
    cosa(E, R.icon, x2 + 9.5, dalt + 21.5, 11.5);
    retol(ctx, tr(R.name), x2 + 17, dalt + 22, m2, PAL.gold, 'left');
  }
  ctx.globalAlpha = 1;
}
export const regalDiu = (id) => T(REGALS[id].diu, { n: REGALS[id].n });

// De prop, la fitxa del lloc on porta: qui hi ha, quin cap final hi espera i què regala. Surt a baix, al costat del botó de la ulti.
const PROP = 46; // des d'on es llegeix
const colla = new Map();
// Els enemics d'un mapa, per l'ordre en què surten, amb el minicap al final
function quiHiHa(id) {
  if (!colla.has(id)) {
    const N = NITS[id];
    colla.set(id, [...new Set([...N.etapes.flatMap((e) => Object.keys(e.mix)), N.esbart, N.elits && N.elits[1]])].filter(Boolean));
  }
  return colla.get(id);
}
export function fitxa(E) {
  const P = E.porta;
  if (!P || E.fitxaT <= 0) return;
  const { ctx, cv, u } = E.v;
  const k = suau(E.fitxaT);
  const N = NITS[P.a];
  const L = llumDe(P.a);
  const W = Math.min(cv.width - 92 * u, 330 * u);
  const H = 96 * u;
  const x = 8 * u;
  const y = cv.height - (74 + alcada(E)) * u - H + (1 - k) * 26 * u;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = k;
  ctx.beginPath();
  ctx.roundRect(x, y, W, H, 11 * u);
  ctx.fillStyle = 'rgba(18,16,23,0.93)';
  ctx.fill();
  ctx.lineWidth = 2 * u;
  ctx.strokeStyle = withAlpha(L.color, 0.95);
  ctx.stroke();
  // El cap final, en el seu requadre, amb la claror del lloc al darrere
  const q = 80 * u;
  const bx = x + 8 * u;
  const by = y + 8 * u;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, q, q, 8 * u);
  ctx.fillStyle = L.fons;
  ctx.fill();
  ctx.clip();
  lluir(ctx, bx + q / 2, by + q * 0.55, q * 0.62, L.cos, 0.85);
  ctx.globalAlpha = k;
  figura(ctx, FOES[N.cap].sprite, bx + q / 2, by + q * 0.95, q * 0.92, q * 0.86);
  ctx.restore();
  const tx = bx + q + 10 * u;
  const dins = x + W - 8 * u - tx;
  const cap = (text, m, font = 'Rebot Tinta') => {
    ctx.font = `${m}px "${font}", sans-serif`;
    return Math.min(m, (m * dins) / Math.max(1, ctx.measureText(text).width));
  };
  const nom = tr(N.name);
  retol(ctx, nom, tx, y + 18 * u, cap(nom, 19 * u), L.clar, 'left');
  const qui = T('Cap final: {name}', { name: tr(FOES[N.cap].name) });
  retol(ctx, qui, tx, y + 36 * u, cap(qui, 12 * u, 'Rebot Text'), PAL.pale, 'left', 'Rebot Text');
  // Els altres, en fila
  if (!N.sol) {
    const F = quiHiHa(P.a);
    const pas = Math.min(27 * u, dins / F.length);
    F.forEach((t, i) => figura(ctx, FOES[t].sprite, tx + pas * (i + 0.5), y + 67 * u, pas * 1.02, 26 * u));
  }
  const diu = P.dona ? regalDiu(P.dona) : tr(N.desc);
  const m = cap(diu, 13 * u);
  if (P.dona) {
    const g = 17 * u;
    ctx.drawImage(icon(REGALS[P.dona].icon, Math.round(g)), tx, y + 72 * u, g, g);
    ctx.font = `${m}px "Rebot Tinta", sans-serif`;
    retol(ctx, diu, tx + 21 * u, y + 81.5 * u, Math.min(m, (m * (dins - 21 * u)) / ctx.measureText(diu).width), PAL.gold, 'left');
  } else {
    // Al far no hi ha regal: el que s'hi ha de saber, en tres ratlles com a molt
    ctx.font = `${12 * u}px "Rebot Text", sans-serif`;
    let r = '';
    let yy = y + 53 * u;
    for (const p of diu.split(' ')) {
      if (r && ctx.measureText(`${r} ${p}`).width > dins) {
        retol(ctx, r, tx, yy, 12 * u, PAL.bone, 'left', 'Rebot Text');
        r = p;
        yy += 15 * u;
      } else r = r ? `${r} ${p}` : p;
    }
    retol(ctx, r, tx, yy, 12 * u, PAL.bone, 'left', 'Rebot Text');
  }
  ctx.restore();
}
// Un personatge a peu pla en un requadre de w × h, amb els peus a (x, y). Si el seu dibuix encara no ha arribat, no hi surt
function figura(ctx, nom, x, y, w, h) {
  const t = TAULA[nom];
  if (!t || !hiEs(nom)) return;
  const k = Math.min(w / (t[0] / t[2]), h / (t[4] / t[2]));
  ctx.save();
  ctx.translate(x - (t[0] / 2 - t[3]) / t[2] * k, y);
  ctx.scale(k, k);
  drawSprite(ctx, nom, 0, 0, { res: Math.max(1, Math.ceil(k * 2) / 2) });
  ctx.restore();
}

// En entrar en un mapa: qui hi mana i quan ve
export const saluda = (s) => (NITS[s.nit].inici ? tr(NITS[s.nit].inici) : T('{name} ve d’aquí a {n} minuts', { name: tr(FOES[NITS[s.nit].cap].name), n: num(dura(s) / 60, dura(s) % 60 ? 1 : 0) }));

// ---------- El rellotge ----------

// El que queda per al cap final o, amb el portal obert, el que fa que s'hi està de més. (x, y): el costat esquerre, a mitja alçada
export function rellotge(E, x, y) {
  const { ctx, u } = E.v;
  const { s } = E;
  if (s.portal) return void retol(ctx, `+${temps(obertPortal(s) ? s.portal.t : 0)}`, x, y, 22 * u, '#ff9c86', 'left');
  const q = queda(s);
  const n = Math.ceil(q);
  const [a, b] = (s.sala ? SALA : s.un ? UN : VIATGE).avisos;
  const c = q <= 0 ? 'rgba(221,214,198,0.45)' : n <= b ? '#ff7a68' : n <= a ? '#ffa06a' : !s.sala && n <= (s.un ? UN : VIATGE).desperta ? '#ffcf6e' : PAL.bone;
  // Els últims segons batega: cada segon fa un cop i es calma
  const cop = n <= b && q > 0 && !ACC.calm ? (q % 1) ** 3 : 0;
  retol(ctx, temps(n), x, y, 22 * u * (1 + 0.24 * cop + 0.3 * E.quedaT), c, 'left');
}
// Amb el portal obert, al mig: els punts que s'hi van fent i qui és el següent del rànquing. Retorna fins on arriba
export function farmeja(E, y1) {
  const { ctx, cv, u } = E.v;
  const { s } = E;
  const W = cv.width;
  const m = mult(s);
  const punts = num(Math.floor(s.punts));
  const per = m > 1 ? `×${num(m, 1)}` : '';
  const mida = 17 * u;
  ctx.font = `${mida}px "Rebot Tinta", sans-serif`;
  const wp = ctx.measureText(punts).width;
  const wm = per ? ctx.measureText(per).width + 7 * u : 0;
  const q = 17 * u;
  const x = W / 2 - (q + 4 * u + wp + wm) / 2;
  const y = y1 + 2 * u;
  ctx.drawImage(icon('estrella', Math.round(q)), x, y - q / 2 - u, q, q);
  retol(ctx, punts, x + q + 4 * u, y, mida, PAL.bone, 'left');
  if (per) retol(ctx, per, x + q + 11 * u + wp, y, mida * (1 + 0.6 * E.multT), PAL.gold, 'left');
  // Qui és el següent del rànquing i què falta per passar-lo: per això també es pot voler quedar-s'hi
  const y3 = y + 1 * u + RV.seguent(E, W / 2, y + 20 * u);
  // I el mal de més que fan, quan fa massa estona que s'hi és
  const dents = mossega(s);
  if (!dents) return y3 + 18 * u;
  const mal = T('Cops +{n}', { n: num(dents / 2, dents % 2) });
  const lletra = 13 * u * (1 + 0.5 * E.dentsT);
  ctx.font = `${lletra}px "Rebot Tinta", sans-serif`;
  const wd = ctx.measureText(mal).width + 3 * u;
  const x2 = W / 2 - (wd + lletra) / 2;
  const y2 = y3 + 17 * u;
  retol(ctx, mal, x2, y2, lletra, '#ff8a78', 'left');
  ctx.drawImage(icon('heart', Math.round(lletra)), x2 + wd, y2 - lletra / 2 - u, lletra, lletra);
  return y2 + 18 * u;
}

// ---------- D'un mapa a l'altre ----------

const PASSA = [0.75, 1.55]; // quan salta l'heroi d'un lloc a l'altre, en segons
// Comença el pas del mapa que fa `de` al que fa `a` (índexs de s.ruta). fet: el que s'hi ha fet, { t, morts, cofres, punts }
export function comencaPas(E, de, a, fet) {
  const cal = perEixam(E.s.ruta[a], E.s.hero.type);
  E.pas = { de, a, fet, t: 0, dur: ACC.calm ? 2.6 : 3.6, cau: false, surt: 0, cal, espera: false, apunt: 0 };
  carrega(cal);
}
// Avança el pas. Retorna si ja s'ha acabat
export function avancaPas(E, dt) {
  const p = E.pas;
  const abans = p.t;
  p.t += dt;
  const ara = (q) => abans < q && p.t >= q;
  if (ara(PASSA[0])) A.play('embranzida');
  if (ara(PASSA[1])) A.play('arriba'), A.buzz(25);
  // Si els dibuixos del mapa encara arriben (connexió lenta) o s'han d'acabar de posar a mida, s'espera aquí
  p.espera = !tinc(p.cal);
  if (p.espera || (!preparat() && (p.apunt += dt) < 1.5)) p.t = Math.min(p.t, p.dur - 0.36);
  if (p.t < p.dur) return false;
  E.pas = null;
  E.fosa = 1;
  return true;
}
// Un toc el salta, un cop s'ha pogut llegir
export function saltaPas(E) {
  const p = E.pas;
  if (p && !p.espera && p.t > 0.5 && p.t < p.dur - 0.35) p.t = p.dur - 0.35;
}
export function pintaPas(E) {
  const { ctx, cv, u } = E.v;
  const p = E.pas;
  const W = cv.width;
  const H = cv.height;
  const { ruta } = E.s;
  const id = ruta[p.a];
  const L = llumDe(id);
  const surt = clamp((p.dur - p.t) / 0.35, 0, 1);
  const claror = 1 - clamp(p.t / 0.4, 0, 1); // la del portal, que encara no s'ha apagat
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#0b0a0d';
  ctx.fillRect(0, 0, W, H);
  // S'hi passa per dins: el remolí del portal, que s'obre i es va fent fosc per les vores
  const im = remoli(id, Math.min(720, W));
  const R = Math.hypot(W, H) * (0.36 + 0.2 * clamp(p.t / p.dur, 0, 1));
  ctx.save();
  ctx.translate(W / 2, H * 0.42);
  ctx.rotate(-p.t * (ACC.calm ? 0.06 : 0.24));
  ctx.globalAlpha = 0.62 * Math.min(1, p.t * 3 + 0.4);
  ctx.drawImage(im, -R, -R, R * 2, R * 2);
  ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H * 0.42, W * 0.1, W / 2, H * 0.42, H * 0.62);
  v.addColorStop(0, 'rgba(11,10,13,0.52)');
  v.addColorStop(1, 'rgba(11,10,13,0.96)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  const entra = (t0, d = 0.3) => suau(clamp((p.t - t0) / d, 0, 1));
  // El nom del lloc
  const e1 = entra(PASSA[1] - 0.25);
  ctx.globalAlpha = e1;
  retol(ctx, T('Mapa {n} de {total}', { n: p.a + 1, total: PASSOS }), W / 2, H * 0.2, 16 * u, PAL.pale);
  retol(ctx, tr(NITS[id].name), W / 2, H * 0.2 + 34 * u, 44 * u * (0.86 + 0.14 * e1), L.clar);
  retol(ctx, saluda({ nit: id, un: false }), W / 2, H * 0.2 + 68 * u, 13.5 * u * ACC.text, PAL.pale, 'center', 'Rebot Text');
  if (VIATGE.avis[p.a]) retol(ctx, tr(VIATGE.avis[p.a]), W / 2, H * 0.2 + (68 + 21 * ACC.text) * u, 13.5 * u * ACC.text, L.color, 'center', 'Rebot Text');

  // El camí
  ctx.globalAlpha = 1;
  const n = PASSOS;
  const y0 = H * 0.5;
  const lloc = (i) => [W * (0.135 + (0.73 * i) / (n - 1)), y0 + Math.sin(i * 2.1 + 0.5) * 15 * u];
  const k = suau(clamp((p.t - PASSA[0]) / (PASSA[1] - PASSA[0]), 0, 1));
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = lloc(i);
    const [bx, by] = lloc(i + 1);
    const fet = i < p.de ? 1 : i === p.de ? k : 0;
    const M = 7;
    for (let j = 0; j < M; j++) {
      const t = (j + 0.5) / M;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t - Math.sin(t * Math.PI) * 14 * u;
      if (Math.hypot(x - ax, y - ay) < 28 * u || Math.hypot(x - bx, y - by) < 28 * u) continue;
      const an = Math.atan2(by - ay, bx - ax) - Math.cos(t * Math.PI) * 0.34;
      const l = 5.4 * u;
      const c = Math.cos(an) * l;
      const d = Math.sin(an) * l;
      PZ.pinta(ctx, [[x - c, y - d], [x, y - 0.4 * u], [x + c, y + d]], 4 * u, PZ.COP, t < fet ? PAL.gold : '#565161', 1, i * 9 + j, { tinta: 0.9, vora: 1.6 * u, clar: null, tremola: 0.25 });
    }
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = lloc(i);
    const ara = i === p.a;
    const enrere = i < p.a;
    const arriba = ara ? k : 1;
    const r = (ara ? 25 + 4 * clamp((p.t - PASSA[1]) / 0.2, 0, 1) : 23) * u;
    if (ara) {
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, x, y, r * 2.5, L.color, 0.55 * arriba);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = '#1b1a21';
    ctx.fill();
    ctx.lineWidth = 5 * u;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 2.4 * u;
    ctx.strokeStyle = ara ? withAlpha(L.color, 0.4 + 0.6 * arriba) : enrere ? PAL.gold : '#4a4654';
    ctx.stroke();
    const q = r * 1.42;
    ctx.globalAlpha = ara || enrere ? 1 : 0.38;
    ctx.drawImage(icon(EMBLEMA[ruta[i]] || (i === n - 1 ? EMBLEMA.far : 'portal'), Math.round(q)), x - q / 2, y - q / 2, q, q);
    ctx.globalAlpha = 1;
    if (enrere) {
      const m = 17 * u;
      ctx.drawImage(icon('check', Math.round(m)), x + r * 0.52, y + r * 0.42, m, m);
    }
  }
  // L'heroi, que hi va d'un salt
  {
    const [ax, ay] = lloc(p.de);
    const [bx, by] = lloc(p.a);
    const x = ax + (bx - ax) * k;
    const y = ay + (by - ay) * k - Math.sin(k * Math.PI) * 46 * u - 27 * u;
    const baix = clamp((p.t - PASSA[1]) / 0.16, 0, 1);
    const esc = 1.55 * u;
    const nom = HEROES[E.s.hero.type].sprite;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(esc * (1 + 0.14 * Math.sin(baix * Math.PI)), esc * (1 - 0.16 * Math.sin(baix * Math.PI)));
    drawSprite(ctx, k > 0 && k < 1 ? `${nom}_a` : nom, 0, 0, { res: Math.ceil(esc * 2) / 2 });
    ctx.restore();
  }

  // El que s'ha fet al mapa que es deixa
  const e2 = entra(0.1, 0.35);
  ctx.globalAlpha = e2;
  const yb = H * 0.665;
  retol(ctx, put(T('Deixes enrere: {name}', { name: tr(NITS[ruta[p.de]].name) })), W / 2, yb, 15 * u, PAL.pale);
  const S = [['rellotge', temps(p.fet.t)], ['skull', num(p.fet.morts)], ['cofre', num(p.fet.cofres)], ['estrella', num(Math.round(p.fet.punts))]];
  const pas = Math.min(82 * u, (W - 24 * u) / 4);
  S.forEach(([ic, text], i) => {
    const x = W / 2 + (i - 1.5) * pas;
    const q = 27 * u;
    ctx.drawImage(icon(ic, Math.round(q)), x - q / 2, yb + 15 * u, q, q);
    retol(ctx, text, x, yb + 54 * u, 16 * u, PAL.bone);
  });
  // El regal del portal, quan ja s'hi ha arribat
  if (p.dona) {
    const e3 = entra(PASSA[1] + 0.05, 0.25);
    const m = 17 * u * (0.8 + 0.2 * e3);
    const diu = regalDiu(p.dona);
    ctx.globalAlpha = e3;
    ctx.font = `${m}px "Rebot Tinta", sans-serif`;
    const w = ctx.measureText(diu).width;
    const q = 26 * u;
    const y = H * 0.59;
    ctx.drawImage(icon(REGALS[p.dona].icon, Math.round(q)), W / 2 - w / 2 - q / 2 - 4 * u, y - q / 2 - u, q, q);
    retol(ctx, diu, W / 2 + q / 2 + 4 * u, y, m, PAL.gold);
  }
  ctx.globalAlpha = 0.75 * entra(PASSA[1] + 0.3);
  retol(ctx, p.espera ? T('Carregant: {name}', { name: tr(NITS[id].name) }) : tr('Toca per continuar'), W / 2, H * 0.88, 13 * u, PAL.pale, 'center', 'Rebot Text');
  ctx.globalAlpha = 1;
  if (surt < 1 || claror > 0) {
    ctx.fillStyle = claror > 0 ? withAlpha(L.color, 0.85 * claror) : withAlpha('#0b0a0d', 1 - surt);
    ctx.fillRect(0, 0, W, H);
  }
}

// ---------- El que s'anima ----------

export function avanca(E, dt) {
  const { s, fx } = E;
  E.multT = Math.max(0, E.multT - dt * 2.2);
  E.dentsT = Math.max(0, E.dentsT - dt * 1.6);
  E.quedaT = Math.max(0, E.quedaT - dt * 2.5);
  const P = s.portal;
  E.portalT = P && P.t >= PUJA ? Math.min(1, E.portalT + dt / 0.45) : 0;
  // La fitxa del portal que es té a prop
  const h = s.hero;
  const prop = P && E.portalT >= 1 && s.phase === 'joc' ? P.portes.find((p) => Math.hypot(p.x - h.x, p.y - h.y) < PROP) : null;
  if (prop && (E.fitxaT <= 0 || E.porta === prop)) {
    E.porta = prop;
    E.fitxaT = Math.min(1, E.fitxaT + dt / 0.22);
  } else E.fitxaT = Math.max(0, E.fitxaT - dt / 0.16);
  // Els últims segons se senten
  const segon = P || s.far ? 0 : Math.ceil(queda(s)); // dalt del far no hi ha rellotge
  if (segon !== E.segon) {
    if (E.segon && segon > 0 && segon <= VIATGE.avisos[1] && s.phase === 'joc') A.play('compte', { k: 1 - segon / VIATGE.avisos[1] });
    E.segon = segon;
  }
  if (P && P.t < PUJA && P.t > 0 && fx.parts.length < 200) {
    // Mentre puja, terra i pedretes a banda i banda
    for (const p of P.portes) {
      for (const m of [-1, 1]) if (RND() < dt * 30) FX.dust(fx, p.x + m * (17 + RND() * 12), p.y + 1, 2, '#8a8391', 46);
      if (RND() < dt * 16) FX.chips(fx, p.x + (RND() - 0.5) * 50, p.y, 1, '#565262', 70);
    }
    if (!ACC.calm) FX.shake(fx, 0.5);
  }
}

// El color del camp quan el portal xucla l'heroi: una claror que creix del lloc on va
export function xucla(E) {
  const { ctx, cv } = E.v;
  const { s } = E;
  if (s.phase !== 'passa') return;
  const k = 1 - clamp(s.clock.passa / VIATGE.portal.passa, 0, 1);
  if (k < 0.35) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = withAlpha(llumDe(desti(s)).color, 0.85 * suau((k - 0.35) / 0.65));
  ctx.fillRect(0, 0, cv.width, cv.height);
}
// Com es veu l'heroi mentre hi entra: s'encongeix cap al mig
export const encongit = (s) => (s.phase === 'passa' ? 1 - 0.82 * suau(1 - clamp(s.clock.passa / VIATGE.portal.passa, 0, 1)) : 1);
