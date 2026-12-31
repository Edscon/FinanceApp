// anima2.js — els fotogrames de les eines de la 0.112: la destral que torna, la ballesta que es planta, el crani de drac i el seu alè, el pou sense fons i el
// ninot de palla. El mateix pinzell i les mateixes mides que anima.js; les peces són a maquetes/fig_atacs2.py.
import { rng } from '../../web/js/ink.js';
import { INK, PECES, mix, corba, tret, pels, gotes, fulla, entra, cicle, peca, rasca, pols, resquilla, estrella, flama } from './anima.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
Object.assign(PECES, { destral: 1.1, virot: 1.1, ballesta: 0.95, ballesta1: 0.95, ballesta2: 0.95, tripode: 0.95, drac: 1.1, drac0: 1.1, drac1: 1.1, ninot: 1.1, ninot1: 1.1, brocal: 1.35 });

const recta = (x0, y0, x1, y1, n = 20) => Array.from({ length: n + 1 }, (_, i) => [mix(x0, x1, i / n), mix(y0, y1, i / n)]);
const arc = (r, a0, a1, sy = 1, n = 36) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(mix(a0, a1, i / n)) * r, Math.sin(mix(a0, a1, i / n)) * r * sy]);

// La destral roda pel seu mig, i la fulla deixa un arc de tinta i de llum que cada fotograma canvia
const destral = cicle('destral', 4, 92, 92, 46, (c, f, i, nom) => {
  const a = -Math.PI / 2 + 0.25; // on té la fulla
  for (const [r, col, w, n, s] of [[33, INK, 0.9, 11, 3], [31, '#f1efea', 0.7, 13, 7], [26, '#aeb7c4', 0.8, 7, 13]]) {
    pels(c, arc(r, a - 0.35, a - 2.2 - 0.25 * Math.sin(f)), (t) => 8.5 * (1 - 0.55 * t), { n, w, col, s: s + i * 5, ini: 0.25, llarg: [0.3, 0.9], forat: 0.2, g: entra });
  }
  pels(c, arc(25, a + Math.PI - 0.3, a + Math.PI - 1.3), (t) => 5 * (1 - 0.5 * t), { n: 6, w: 0.6, col: INK, s: 21 + i * 3, ini: 0.3, llarg: [0.3, 0.8], forat: 0.25, g: entra });
  peca(c, nom);
  // La lluor corre pel tall
  tret(c, corba([[17.6, -26.5], [20.4, -19], [19.8, -9.5], [15.4, 0.5]], 9).slice(1 + i * 7, 10 + i * 7), 1, fulla, '#ffffff', i, 0.2, 0.95);
});

// El virot: talla l'aire, i tremola una mica
const virot = cicle('virot', 3, 66, 24, 12, (c, f, i, nom) => {
  for (const [col, w, n, s] of [[INK, 0.5, 7, 4], ['#f3eef0', 0.42, 9, 9]]) pels(c, recta(-11, 0, -32, 0), () => 3, { n, w, col, s: s + i * 5, llarg: [0.3, 0.9], forat: 0.25, g: entra });
  peca(c, nom, { gir: (i - 1) * 0.04 });
});

// La ballesta, vista de dalt. 0: acaba de disparar; 1: la corda encara tremola; 2: mig tibada; 3: a punt; 4 a 6: es desfà
const ballesta = {
  n: 7, k: 4, U: 92, H: 62, y0: 31,
  fes(c, i) {
    if (!i) {
      for (const [col, w, n, s] of [[INK, 0.8, 12, 3], ['#f6efe0', 0.6, 14, 6]]) pels(c, recta(13, 0, 42, 0), (t) => 3.5 + 6 * t, { n, w, col, s, ini: 0.3, llarg: [0.3, 0.8], forat: 0.2, g: entra });
      estrella(c, 15, 0, 4, 15, 9, 3, '#fff3d6', 1.8);
    }
    peca(c, ['ballesta1', 'ballesta1', 'ballesta2', 'ballesta', 'ballesta1', 'ballesta1', 'ballesta1'][i], { x: [-3.2, -1.2, 0, 0, 0, 0.4, 0.8][i], sx: i ? 1 : 0.95 });
    if (i > 3) rasca(c, { x: -2, y: 0, w: 46, h: 46, an: 0.3, e: [0.22, 0.52, 0.86][i - 4], s: 5, gruix: 1.3 });
  },
};
// El peu: cau de dalt, es clava, i la pols s'asseu. 4 a 6: es desfà
const TR = [{ y: -20, est: 1.15, v: 1 }, { est: 0.84, cop: 1 }, { est: 1.05, cop: 2 }, {}, { e: 0.22 }, { e: 0.52 }, { e: 0.86 }];
const tripode = {
  n: TR.length, k: 4, U: 76, H: 72, y0: 54,
  fes(c, i) {
    const f = TR[i];
    if (f.v) for (const [col, w, s] of [[INK, 0.75, 3], ['#efe9dc', 0.55, 8]]) pels(c, recta(0, -26, 0, -50), () => 13, { n: 11, w, col, s, llarg: [0.3, 0.9], forat: 0.2, g: entra });
    if (f.cop === 1) estrella(c, 0, 0, 12, 27, 11, 5, '#fffaf0', 2);
    peca(c, 'tripode', { y: f.y || 0, sy: f.est || 1, sx: f.est ? 1 / f.est ** 0.6 : 1 });
    if (f.cop) for (const [dx, dy, r, s] of [[-15, 1, 6, 1], [16, 0, 6.5, 2], [2, 4, 5, 3]]) pols(c, dx * (0.8 + 0.3 * f.cop), dy - 2 * f.cop, r * (0.7 + 0.2 * f.cop), s, f.cop * 0.24);
    if (f.e) {
      rasca(c, { x: 0, y: -9, w: 40, h: 36, an: 1.3, e: f.e, s: 9, gruix: 1.3 });
      const R = rng(19);
      for (let j = 0; j < 7; j++) resquilla(c, (R() - 0.5) * (22 + 30 * f.e), -14 * R() * (1 - f.e) + 3, (1 + 1.3 * R()) * (1.1 - f.e), R() * 6 + f.e * 3, ['#a2714a', '#5a3622']);
    }
  },
};

// El crani de drac: surt d'un remolí de fum, obre la boca, crema i se'n torna. 3 a 5: amb la boca oberta, i el foc de dins es mou
const FOC = ['#d8441a', '#ff9a2e', '#ffe9a0'];
const drac = {
  n: 8, k: 4, U: 96, H: 76, y0: 40,
  fes(c, i) {
    const surt = i === 0 ? 0.62 : i === 6 ? 0.34 : i === 7 ? 0.74 : 0;
    if (i < 2 || i > 5) for (const [col, w, s] of [[INK, 0.75, 3], ['#ffb45a', 0.6, 8]]) pels(c, arc(23, 2.4 + i, 2.4 + i - 3.6, 0.8), () => 9, { n: 10, w, col, s: s + i, llarg: [0.2, 0.7], forat: 0.25, g: entra });
    peca(c, ['drac0', 'drac0', 'drac1', 'drac', 'drac', 'drac', 'drac1', 'drac0'][i], { x: [-2, 0, -2, 1.5, 1, 2, 0, -1][i], gir: [0, 0.05, 0.03, -0.04, -0.05, -0.03, 0, 0.06][i] });
    if (i > 2 && i < 6) { // el foc de la gola, viu
      c.save();
      c.translate(9, 8);
      c.rotate(Math.PI / 2 - 0.1);
      flama(c, 0, 0, 13, (i - 3) * 2.1, FOC, 0.5);
      c.restore();
    }
    if (surt) rasca(c, { x: -2, y: -2, w: 60, h: 44, an: 0.5, e: surt, s: 6 + i, gruix: 1.5 });
  },
};
// L'alè: un ventall de llengües de foc que surt de la boca. 0 a 2, s'obre; 3 a 6, crema i les llengües corren; 7 a 9, se separa de la boca i queda en fum
const OBRE = 0.5; // mig angle, en radiants
const LA = 76;
const AL = [{ L: 0.3 }, { L: 0.66 }, { L: 0.94 }, {}, {}, {}, {}, { ini: 0.34, prim: 0.8 }, { ini: 0.62, prim: 0.5, fum: 0.3 }, { ini: 0.86, prim: 0.22, fum: 0.62 }];
const ale = {
  n: AL.length, k: 4, U: 176, H: 116, y0: 58,
  fes(c, i) {
    const { L = 1, ini = 0, prim = 1, fum = 0 } = AL[i];
    const f = i * 1.57;
    const n = 9;
    const llengua = (j, m, w, col, trem, mes = 0) => {
      const u = (j / (n - 1)) * 2 - 1;
      const o = Math.sin(f + j * 2.4);
      const a = u * OBRE * 0.92 + 0.05 * o;
      const l = LA * L * m * (0.86 - 0.16 * Math.abs(u) + 0.13 * Math.sin(f * 1.3 + j * 1.7));
      const P = [];
      for (let q = 0; q <= 26; q++) {
        const t = ini + (1 - ini) * (q / 26);
        const b = a + 0.10 * Math.sin(t * 4.2 - f + j) * t;
        P.push([3 + Math.cos(b) * l * t, Math.sin(b) * l * t]);
      }
      const g = ini ? (t) => Math.sin(Math.PI * clamp(t * 0.94 + 0.03, 0, 1)) ** 0.8 : (t) => Math.min(1, t * 14) ** 0.6 * (0.2 + 0.98 * Math.min(1, t * 1.7)) * (1 - t ** 2.2) ** 0.7;
      tret(c, P, (w * L ** 0.5 * (1 - 0.25 * Math.abs(u)) + mes) * prim ** 0.7, g, col, j + 3, trem);
    };
    const ordre = [0, 8, 1, 7, 2, 6, 3, 5, 4];
    if (prim > 0.3) {
      for (const [m, w, col, mes] of [[1.02, 8.6, INK, 1.1], [1, 8.4, FOC[0], 0], [0.84, 6.4, FOC[1], 0], [0.62, 3.9, FOC[2], 0]]) for (const j of ordre) llengua(j, m, w, col, 0.3, mes);
      if (!ini) tret(c, recta(1, 0, 36 * L, 0), 3.2, (t) => Math.min(1, t * 9) ** 0.6 * (1 - t) ** 0.6, '#fffbe6', 2, 0.25);
    } else for (const [m, w, col, mes] of [[1, 5, INK, 0.9], [0.98, 5, FOC[0], 0], [0.9, 2.6, FOC[1], 0]]) for (const j of ordre) llengua(j, m, w, col, 0.4, mes);
    pels(c, recta(12, 0, LA * L * 1.02, 0), (t) => 4 + 34 * t * L, { n: 14, w: 0.55, col: INK, s: 5 + i, ini: 0.3 + ini * 0.6, llarg: [0.2, 0.5], forat: 0.25, g: entra, a: 0.8 });
    pels(c, recta(12, 0, LA * L * 1.05, 0), (t) => 4 + 32 * t * L, { n: 14, w: 0.5, col: '#ffe9a0', s: 15 + i, ini: 0.3 + ini * 0.6, llarg: [0.15, 0.45], forat: 0.2, g: entra });
    gotes(c, 0, 0, 0, OBRE * 2.1, LA * 0.5 * L, LA * 1.08 * L, 12, '#ffc65a', 7 + i * 3, 1.25);
    if (fum) for (const [r, a, m, s] of [[58, -0.34, 8, 1], [66, -0.06, 10, 2], [57, 0.24, 9, 3], [70, 0.4, 7, 4]]) pols(c, Math.cos(a) * r, Math.sin(a) * r - 5 * fum, m * (0.7 + 0.5 * fum), s, fum * 0.9, ['#6f655f', '#463f3e']);
  },
};

// El pou: el terra es parteix, les pedres pugen, s'ho empassa tot fent un remolí i es torna a tancar
const FONS_POU = [23.8, 18.4]; // els dos radis del forat
const PO = [{ m: 0.4, esq: 1 }, { m: 0.74, esq: 0.8, salta: 0.35 }, { m: 1.06, esq: 0.5, salta: 0.75 }, {}, {}, {}, {}, {}, {}, { m: 0.8, e: 0.2 }, { m: 0.46, e: 0.5 }, { m: 0.2, e: 0.75, salta: 1 }];
const pou = {
  n: PO.length, k: 4, U: 120, H: 100, y0: 52,
  fes(c, i) {
    const { m = 1, esq = 0, salta = 0, e = 0 } = PO[i];
    if (esq) {
      const R = rng(41);
      for (let j = 0; j < 9; j++) {
        const a = (j * TAU) / 9 + R() * 0.4;
        const r1 = 20 * m + 26 * R() * esq + 8;
        const P = corba([[Math.cos(a) * 12 * m, Math.sin(a) * 9 * m], [Math.cos(a + 0.12) * r1 * 0.6, Math.sin(a + 0.12) * r1 * 0.46], [Math.cos(a - 0.08) * r1, Math.sin(a - 0.08) * r1 * 0.78]], 8);
        tret(c, P, 1.7 * esq, (t) => (1 - t) ** 0.8, INK, j, 0.4);
        tret(c, P, 0.6 * esq, (t) => (1 - t) ** 0.8, '#8f6dff', j, 0.4);
      }
    }
    // L'aire que hi va
    if (!esq && !e) for (const [col, w, n, s] of [[INK, 0.7, 12, 3], ['#cfc0ff', 0.55, 14, 9]]) {
      for (let j = 0; j < 3; j++) {
        const a = (j * TAU) / 3 + ((i - 3) / 6) * (TAU / 3);
        const P = Array.from({ length: 31 }, (_, q) => { const t = q / 30; const r = mix(53, 30, t); return [Math.cos(a + t * 1.7) * r, Math.sin(a + t * 1.7) * r * 0.78]; });
        pels(c, P, (t) => 5 * (1 - 0.6 * t), { n: Math.round(n / 3), w, col, s: s + j, ini: 0.3, llarg: [0.3, 0.8], forat: 0.25, g: entra, a: 0.85 });
      }
    }
    c.save();
    c.scale(m, m);
    peca(c, 'brocal');
    // El remolí de dins
    c.beginPath();
    c.ellipse(0, -0.6, FONS_POU[0], FONS_POU[1], 0, 0, TAU);
    c.clip();
    for (const [col, w, d, cua] of [['#3a2486', 5.4, 0, 1], ['#6f4fe0', 3.4, 0.22, 0.86], ['#b9a4ff', 1.7, 0.4, 0.7], ['#f3eeff', 0.7, 0.5, 0.5]]) {
      for (let j = 0; j < 3; j++) {
        const a = (j * TAU) / 3 + ((i - 3) / 6) * (TAU / 3) + d;
        const P = Array.from({ length: 41 }, (_, q) => { const t = (q / 40) * cua; const r = 33 * (1 - t) ** 1.25; return [Math.cos(a + t * 5.2) * r, Math.sin(a + t * 5.2) * r * 0.77 - 0.6]; });
        tret(c, P, w, (t) => 0.25 + 0.75 * (1 - t), col, j + d * 9, 0.25);
      }
    }
    c.beginPath();
    c.ellipse(0, -0.6, 4.6, 3.5, 0, 0, TAU);
    c.fillStyle = '#05040a';
    c.fill();
    c.restore();
    if (e) rasca(c, { x: 0, y: 0, w: 66 * m, h: 52 * m, an: 0.4, e: e * 0.8, s: 6, gruix: 1.3 });
    if (salta) {
      const R = rng(63);
      for (let j = 0; j < 9; j++) {
        const a = -Math.PI * (0.06 + 0.88 * R());
        const d = (14 + 26 * R()) * salta;
        const mida = (1.6 + 2 * R()) * (1.15 - 0.5 * salta);
        resquilla(c, Math.cos(a) * (18 * m + d), Math.sin(a) * d - 2, mida, R() * 6 + salta * 5);
      }
      if (e || salta > 0.5) for (const [dx, dy, r, s] of [[-24, 3, 8, 1], [25, 2, 8, 2], [0, 12, 7, 3]]) pols(c, dx, dy, r * (e ? 0.7 : 0.9), s, e ? 0.5 : 0.3);
    }
  },
};

// El ninot de palla: cau de dret, es clava i es queda allà, balancejant-se. 6: li han picat; 7 i 8: la palla s'encén, a punt d'esclatar
const NI = [{ y: -30, est: 1.16, v: 1 }, { est: 0.78, cop: 1 }, { est: 1.07, cop: 2 }, { gir: -0.05 }, { gir: 0 }, { gir: 0.05 }, { gir: 0.17, toc: 1 }, { gir: 0.03, foc: 1 }, { gir: -0.05, foc: 1.35, est: 1.06 }];
const ninot = {
  n: NI.length, k: 4, U: 96, H: 136, y0: 112,
  fes(c, i) {
    const f = NI[i];
    if (f.v) for (const [col, w, s] of [[INK, 0.85, 3], ['#efe9dc', 0.62, 8]]) pels(c, recta(0, -62, 0, -86), () => 16, { n: 14, w, col, s, llarg: [0.3, 0.9], forat: 0.2, g: entra });
    if (f.cop === 1) estrella(c, 0, 0, 14, 34, 12, 5, '#fffaf0', 2.4);
    if (f.foc) for (const [x, y, h, d] of [[-9, -20, 18, 0], [9, -19, 20, 2]]) flama(c, x, y, h * f.foc, d + i * 1.4, FOC, 0.8);
    peca(c, f.foc ? 'ninot1' : 'ninot', { y: f.y || 0, gir: f.gir || 0, sy: f.est || 1, sx: f.est ? 1 / f.est ** 0.6 : 1 });
    if (f.foc) {
      flama(c, 2, -2, 15 * f.foc, 1 + i * 1.9, FOC, 0.7);
      flama(c, -4, -44, 13 * f.foc, 3 + i * 1.7, FOC, 0.7);
      gotes(c, 0, -30, -Math.PI / 2, 2.4, 18, 46, 10, '#ffd56b', 3 + i, 1.2);
    }
    if (f.cop) for (const [dx, dy, r, s] of [[-18, 1, 7.5, 1], [19, 0, 8, 2], [2, 5, 6, 3]]) pols(c, dx * (0.8 + 0.3 * f.cop), dy - 2 * f.cop, r * (0.7 + 0.2 * f.cop), s, f.cop * 0.24);
    if (f.cop || f.toc) {
      // Palla que salta
      const R = rng(i * 7 + 5);
      for (let j = 0; j < 12; j++) {
        const a = f.toc ? -0.9 + 1.5 * R() - Math.PI * (R() < 0.3) : -Math.PI * R();
        const d = 14 + 22 * R();
        const [x, y, g] = [Math.cos(a) * d + (f.toc ? 8 : 0), Math.sin(a) * d * 0.9 - (f.toc ? 26 : 6), R() * 3];
        const P = [[x - Math.cos(g) * 3.4, y - Math.sin(g) * 3.4], [x, y + 0.5], [x + Math.cos(g) * 3.4, y + Math.sin(g) * 3.4]];
        tret(c, P, 1.25, fulla, INK, j);
        tret(c, P, 0.7, fulla, j % 3 ? '#e8c777' : '#fbe9b4', j);
      }
      if (f.toc) estrella(c, -9, -27, 4, 14, 8, 6, '#fffaf0', 1.7);
    }
  },
};

export const NOUS = { destral, virot, ballesta, tripode, drac, ale, pou, ninot };
