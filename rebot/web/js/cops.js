// cops.js — els efectes que han de tenir cos: cops, morts, esclats, talls, la porta de les pestanyes, monedes… Com els instruments de la música, es
// calculen un cop (cada un, en unes quantes versions, que no soni sempre igual) i després només se'n toca la mostra. Qui les toca és audio.js.
import { eines, atzar, SR } from './musica.js';

const { nova, soroll, greus, aguts, banda, parcial, serrada, forma, suma, satura, anivella } = eines;
const TAU = Math.PI * 2;

// Un cos que rep: una nota que cau de f0 a f1 (tau, com de pressa) i s'apaga en T segons
function cau(d, f0, f1, tau, amp, T, quan = 0) {
  let p = 0;
  const k = 10 ** (-3 / (T * SR));
  let g = amp;
  for (let i = Math.round(quan * SR), j = 0; i < d.length; i++, j++) {
    p += (f1 + (f0 - f1) * Math.exp(-j / SR / tau)) / SR;
    d[i] += Math.sin(TAU * p) * g * Math.min(1, j / 24);
    g *= k;
  }
  return d;
}
// Un espetec de soroll, filtrat al voltant de f
// (el filtre s'emporta gairebé tot el soroll: abans de donar-li forma es torna a portar a dalt de tot)
const ple = (d) => {
  let m = 0;
  for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  for (let i = 0; i < d.length; i++) d[i] /= m || 1;
  return d;
};
function esquitx(d, R, f, q, amp, T, quan = 0, a = 0.0008) {
  return suma(d, forma(ple(banda(soroll(nova(T * 1.3 + 0.01), R), f, q)), a, T), amp * 1.7, Math.round(quan * SR));
}
// Un soroll fosc que s'apaga a poc a poc: l'ona d'un esclat
const ona = (d, R, f, amp, T, quan = 0, a = 0.002) => suma(d, forma(ple(greus(soroll(nova(T * 1.35), R), f)), a, T), amp * 1.35, Math.round(quan * SR));
// L'altaveu d'un mòbil no arriba a baix de tot: el que hi ha per sota de 300 Hz s'abaixa, i el que queda al mig és el que dona cos
function lleuger(d, k) {
  let y = 0;
  let z = 0;
  const w = 1 - Math.exp((-TAU * 300) / SR);
  for (let i = 0; i < d.length; i++) {
    y += w * (d[i] - y);
    z += w * (y - z);
    d[i] -= z * k;
  }
  return d;
}
// Aire que passa: un soroll que puja de f0 a fm i torna a baixar a f1. cim: en quin moment és més a prop
function aire(d, R, dur, f0, fm, f1, q, amp, cim = 0.45, quan = 0) {
  let lo = 0;
  let bp = 0;
  const n = Math.round(dur * SR);
  const o = Math.round(quan * SR);
  for (let i = 0; i < n && i + o < d.length; i++) {
    const x = i / n;
    const f = x < cim ? f0 * (fm / f0) ** (x / cim) : fm * (f1 / fm) ** ((x - cim) / (1 - cim));
    const w = 2 * Math.sin((Math.PI * Math.min(f, SR * 0.16)) / SR);
    const y = R() * 2 - 1;
    lo += w * bp;
    bp += w * (y - lo - bp / q);
    const g = x < cim ? (x / cim) ** 2 : (1 - (x - cim) / (1 - cim)) ** 2;
    d[i + o] += (bp / Math.sqrt(q)) * g * amp;
  }
  return d;
}
// Trossets que salten: petits espetecs escampats, cada cop més fluixos
function trossos(d, R, n, de, a, amp, [f0, f1], T = 0.03) {
  for (let i = 0; i < n; i++) {
    const quan = de + (a - de) * ((i + R() * 0.8) / n);
    esquitx(d, R, f0 + (f1 - f0) * R(), 4, amp * (1 - (0.75 * i) / n) * (0.5 + R()), T * (0.6 + R()), quan);
  }
  return d;
}
// Fusta o os que piquen: uns quants parcials curts
function cos(d, L, amp, k = 1, quan = 0) {
  for (const [f, a, T] of L) parcial(d, f * k, a * amp, T, Math.round(quan * SR));
  return d;
}
// Les parets d'una cova petita: uns quants ecos curts i apagats
function parets(d, amp) {
  const h = greus(d.slice(), 2600);
  for (const [t, a] of [[0.011, 0.5], [0.019, 0.42], [0.031, 0.36], [0.047, 0.26], [0.071, 0.18], [0.103, 0.12]]) suma(d, h, a * amp, Math.round(t * SR));
  return d;
}

// n: quantes versions se'n fan. vol: a quin volum surt. fes(R, k): la mostra; k desafina una mica cada versió
export const COPS = {
  // Un cop en un enemic: el que més se sent, i per això és curt i no té res d'agut que cansi
  carn: { n: 5, vol: 0.52, fes(R, k) {
    const d = nova(0.24);
    cau(d, 250 * k, 98 * k, 0.02, 1, 0.17);
    cau(d, 470 * k, 230 * k, 0.012, 0.5, 0.08);
    esquitx(d, R, 1150 * k, 0.6, 0.62, 0.06);
    trossos(d, R, 3, 0.004, 0.03, 0.3, [1700, 3000], 0.012);
    return parets(greus(satura(d, 1.9), 5200), 0.35);
  } },
  // Un de fort: amb pes a sota i un cruixit
  cop: { n: 4, vol: 0.72, fes(R, k) {
    const d = nova(0.42);
    cau(d, 215 * k, 62 * k, 0.03, 1.2, 0.3);
    cos(d, [[287, 0.5, 0.12], [463, 0.42, 0.09], [811, 0.3, 0.06], [1340, 0.16, 0.04]], 1, k);
    esquitx(d, R, 850 * k, 0.5, 0.9, 0.09);
    trossos(d, R, 4, 0.006, 0.07, 0.4, [1300, 2700], 0.018);
    return parets(greus(satura(d, 2.3), 5600), 0.5);
  } },
  // Un enemic que cau: un buf de pols i els ossos per terra
  mort: { n: 5, vol: 0.6, fes(R, k) {
    const d = nova(0.5);
    cau(d, 200 * k, 58 * k, 0.045, 1, 0.3);
    for (const [f, a, T] of [[2100, 0.42, 0.07], [980, 0.6, 0.15], [430, 0.6, 0.26]]) esquitx(d, R, f * k, 0.7, a, T);
    for (let i = 0; i < 6; i++) cos(d, [[620 + R() * 1500, 0.4, 0.05], [1700 + R() * 1200, 0.2, 0.03]], 0.9 - i * 0.1, 1, 0.015 + i * 0.03 + R() * 0.02);
    return parets(greus(satura(d, 2), 6200), 0.55);
  } },
  // Un esclat: el pic, l'ona i la runa que cau
  esclat: { n: 3, vol: 0.78, fes(R, k) {
    const d = nova(1.05);
    cau(d, 190 * k, 40 * k, 0.06, 1.5, 0.62);
    esquitx(d, R, 2300, 0.5, 0.8, 0.05);
    ona(d, R, 1500 * k, 1.3, 0.3);
    ona(d, R, 460 * k, 1.1, 0.72, 0, 0.012);
    trossos(d, R, 13, 0.09, 0.7, 0.4, [600, 2400], 0.035);
    return parets(satura(d, 2.7), 0.6);
  } },
  // El més gros de tot: un cap o un enemic fort que s'ensorra
  ensorra: { n: 2, vol: 0.85, fes(R, k) {
    const d = nova(1.7);
    cau(d, 160 * k, 34 * k, 0.09, 1.6, 1);
    cau(d, 120 * k, 40 * k, 0.07, 0.9, 0.6, 0.13);
    ona(d, R, 1900 * k, 1.4, 0.36);
    ona(d, R, 420 * k, 1.2, 1.2, 0, 0.02);
    for (let i = 0; i < 9; i++) cos(d, [[240 + R() * 700, 0.5, 0.08], [900 + R() * 900, 0.25, 0.05]], 0.95 - i * 0.08, 1, 0.12 + i * 0.075 + R() * 0.04);
    trossos(d, R, 16, 0.12, 1.2, 0.42, [500, 2200], 0.04);
    return parets(satura(d, 2.8), 0.7);
  } },
  // Una eina que gira
  gir: { n: 4, vol: 0.13, fes(R, k) {
    const d = nova(0.32);
    aire(d, R, 0.27, 420 * k, 2300 * k, 700 * k, 1.5, 1, 0.42);
    aire(d, R, 0.29, 170 * k, 620 * k, 220 * k, 1.3, 1.3, 0.46);
    return parets(d, 0.3);
  } },
  // Una fulla que talla i troba alguna cosa
  tall: { n: 4, vol: 0.27, fes(R, k) {
    const d = nova(0.34);
    aire(d, R, 0.13, 900 * k, 4200 * k, 1800 * k, 1.8, 1.1, 0.55);
    cos(d, [[2310, 0.16, 0.12], [3470, 0.12, 0.09]], 1, k, 0.05);
    esquitx(d, R, 1300 * k, 0.6, 0.6, 0.07, 0.068);
    cau(d, 280 * k, 120 * k, 0.02, 0.8, 0.12, 0.07);
    return parets(greus(satura(d, 1.6), 8200), 0.35);
  } },
  // Llançar una eina
  llanca: { n: 4, vol: 0.16, fes(R, k) {
    const d = nova(0.28);
    aire(d, R, 0.2, 300 * k, 1500 * k, 900 * k, 1.2, 1.2, 0.3);
    cau(d, 210 * k, 100 * k, 0.03, 0.75, 0.11);
    esquitx(d, R, 1900 * k, 1.2, 0.3, 0.02);
    return greus(satura(d, 1.4), 6000);
  } },
  // Algú que s'hi tira
  embat: { n: 3, vol: 0.17, fes(R, k) {
    const d = nova(0.42);
    aire(d, R, 0.34, 170 * k, 900 * k, 260 * k, 1.1, 1.5, 0.38);
    aire(d, R, 0.26, 600 * k, 1900 * k, 800 * k, 2, 0.5, 0.42, 0.03);
    cau(d, 130 * k, 74 * k, 0.06, 0.6, 0.2);
    return parets(greus(d, 4200), 0.4);
  } },
  // Ferro contra ferro
  metall: { n: 3, vol: 0.33, fes(R, k) {
    const d = nova(0.6);
    cos(d, [[611, 0.3, 0.22], [1148, 0.6, 0.4], [1873, 0.5, 0.34], [2710, 0.42, 0.24], [3890, 0.26, 0.16], [5230, 0.15, 0.1]], 0.8, k);
    cau(d, 260 * k, 105 * k, 0.018, 1, 0.13);
    esquitx(d, R, 2600, 0.8, 0.6, 0.035);
    return parets(satura(d, 1.6), 0.45);
  } },
  // Fusta i terrissa que es trenquen
  trenca: { n: 3, vol: 0.46, fes(R, k) {
    const d = nova(0.6);
    cau(d, 230 * k, 90 * k, 0.02, 0.9, 0.15);
    esquitx(d, R, 1500 * k, 0.5, 0.8, 0.07);
    for (let i = 0; i < 9; i++) cos(d, [[900 + R() * 2100, 0.36, 0.06], [2600 + R() * 1700, 0.16, 0.04]], 1 - i * 0.08, 1, 0.01 + i * 0.034 + R() * 0.025);
    trossos(d, R, 8, 0.03, 0.4, 0.34, [1400, 3800], 0.025);
    return parets(greus(satura(d, 1.8), 7600), 0.45);
  } },
  // L'heroi rep: un cop sec, que s'ha de sentir per sobre de tot
  mal: { n: 2, vol: 0.85, fes(R, k) {
    const d = nova(0.6);
    cau(d, 230 * k, 52 * k, 0.04, 1.4, 0.42);
    esquitx(d, R, 720, 0.5, 0.95, 0.14);
    esquitx(d, R, 2400, 0.8, 0.5, 0.03);
    const veu = nova(0.26);
    serrada(veu, 128 * k, 1, 0, (t) => -900 * t);
    forma(veu, 0.012, 0.24);
    for (const [f, q, a] of [[560, 5, 1.1], [1080, 7, 0.7]]) suma(d, banda(veu.slice(), f, q), a, Math.round(0.018 * SR));
    return parets(greus(satura(d, 2.4), 5200), 0.5);
  } },
  // ----- Les menes -----
  foc: { n: 3, vol: 0.33, fes(R, k) {
    const d = nova(0.62);
    aire(d, R, 0.55, 260 * k, 1300 * k, 380 * k, 0.8, 1.8, 0.2);
    cau(d, 170 * k, 58 * k, 0.05, 0.9, 0.26);
    trossos(d, R, 10, 0.03, 0.5, 0.3, [1500, 4200], 0.012);
    return parets(greus(satura(d, 1.8), 6400), 0.35);
  } },
  glac: { n: 3, vol: 0.27, fes(R, k) {
    const d = nova(0.7);
    esquitx(d, R, 3000, 0.6, 0.6, 0.05);
    cau(d, 330 * k, 180 * k, 0.012, 0.6, 0.09);
    for (let i = 0; i < 7; i++) cos(d, [[1480 + R() * 2600, 0.34, 0.16 + R() * 0.2], [4100 + R() * 1900, 0.12, 0.1]], 1 - i * 0.1, 1, 0.004 + i * 0.022 + R() * 0.015);
    return parets(satura(d, 1.3), 0.5);
  } },
  llamp: { n: 3, vol: 0.32, fes(R, k) {
    const d = nova(0.5);
    let g = 0;
    const b = nova(0.24);
    for (let i = 0; i < b.length; i++) {
      if (R() < 0.012) g = 0.4 + R();
      g *= 0.985;
      b[i] = (R() * 2 - 1) * g * (1 - i / b.length);
    }
    suma(d, aguts(b, 1500), 1.6);
    esquitx(d, R, 1900, 0.5, 0.8, 0.05);
    cau(d, 260 * k, 66 * k, 0.03, 1, 0.24);
    ona(d, R, 800, 0.7, 0.28, 0, 0.004);
    return parets(greus(satura(d, 2.2), 9000), 0.45);
  } },
  veri: { n: 3, vol: 0.3, fes(R, k) {
    const d = nova(0.45);
    for (let i = 0; i < 6; i++) {
      const f = (200 + R() * 210) * k;
      cau(d, f, f * 2.3, 0.05, 0.8 - i * 0.08, 0.075, i * 0.036 + R() * 0.02);
    }
    esquitx(d, R, 900, 0.7, 0.5, 0.2);
    return parets(greus(satura(d, 1.7), 3600), 0.4);
  } },
  // ----- Fora del combat -----
  // La porta de les pestanyes, que s'obre de cop: el pany, l'aire i la fusta contra la paret
  porta: { n: 3, vol: 0.5, fes(R, k) {
    const d = nova(0.78);
    esquitx(d, R, 2700, 2.2, 0.45, 0.014);
    cos(d, [[1420, 0.22, 0.04], [2260, 0.14, 0.03]], 1, k);
    aire(d, R, 0.085, 260, 900, 700, 1.1, 0.9, 0.8);
    const c = 0.062;
    cau(d, 205 * k, 66 * k, 0.026, 1.5, 0.3, c);
    cos(d, [[151, 0.9, 0.26], [236, 0.8, 0.2], [352, 0.62, 0.15], [517, 0.44, 0.11], [746, 0.3, 0.08], [1090, 0.18, 0.05]], 0.9, k, c);
    esquitx(d, R, 1300 * k, 0.5, 1, 0.06, c);
    ona(d, R, 620, 1.1, 0.22, c);
    trossos(d, R, 4, c + 0.06, c + 0.22, 0.25, [1100, 2300], 0.02);
    return parets(greus(satura(d, 2.2), 5400), 0.8);
  } },
  // Un botó: un copet de nus dels dits a la fusta
  toc: { n: 3, vol: 0.3, fes(R, k) {
    const d = nova(0.16);
    cos(d, [[342, 0.9, 0.07], [617, 0.7, 0.05], [1011, 0.4, 0.035], [1690, 0.2, 0.02]], 1, k);
    cau(d, 240 * k, 150 * k, 0.012, 0.8, 0.07);
    esquitx(d, R, 2100, 1, 0.35, 0.012);
    return parets(greus(satura(d, 1.5), 6000), 0.35);
  } },
  moneda: { n: 4, vol: 0.2, fes(R, k) {
    const d = nova(0.5);
    for (const [quan, m, a] of [[0, 1, 0.8], [0.052, 1.335, 1]]) {
      cos(d, [[2093, 0.5, 0.2], [2989, 0.62, 0.3], [4461, 0.44, 0.22], [6130, 0.22, 0.14]], a, k * m, quan);
      esquitx(d, R, 3600, 1.2, 0.25 * a, 0.012, quan);
    }
    cos(d, [[812, 0.3, 0.05]], 1, k);
    return parets(d, 0.35);
  } },
};
export const TOTS_COPS = Object.entries(COPS).flatMap(([id, c]) => Array.from({ length: c.n }, (_, m) => [id, m]));
export function mostraCop(id, m) {
  const R = atzar(id.length * 977 + id.charCodeAt(0) * 31 + m * 7919);
  const c = COPS[id];
  return anivella(lleuger(c.fes(R, 2 ** (((m / Math.max(1, c.n - 1)) * 2 - 1) * 0.09)), 0.9));
}
