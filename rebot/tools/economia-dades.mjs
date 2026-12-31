// economia-dades.mjs — el que en sap economia.mjs, de les partides de l'Eixam: quan es guanyen segons el poder de l'heroi, i què se'n treu.
// Tot surt de partides senceres del jugador automàtic (tools/eixam-bot.mjs) amb els trenta herois, els cinc mapes i tota mena d'equip.

import * as EIX from '../web/js/eixam.js';
import { SOLS } from '../web/js/mapes.js';
import { CALMA } from '../web/js/eixam-dades.js';

// Quant pesa cada cosa en si es guanya o no: el poder de l'heroi, la vida dels enemics (quan falta poc per al cap), els mitjos cors de cada cop, un fix i el que té de
// seu cada mapa. Ajustat amb tools/ajusta.mjs a 480 partides. Com que la vida i els cops es llegeixen del joc, si es toca la dificultat això es mou tot sol; si es toca
// molt, val la pena tornar-ho a ajustar.
export const PES = [2.235, -1.338, -0.398, 1.557, 0.097, -0.053, -0.301, 0.157, 0.1];
const DURS = new Map();
function durs(mapa, grau, fons) {
  const k = `${mapa} ${grau} ${fons}`;
  if (!DURS.has(k)) {
    const s = EIX.create({ un: true, nit: mapa, grau, fons });
    s.tm = 400;
    DURS.set(k, [Math.log(EIX.duresa(s) / 500), EIX.mesCop(s) - 4]);
  }
  return DURS.get(k);
}
export const pesos = (poder, grau, fons, mapa) => [Math.log(poder / 5000), ...durs(mapa, grau, fons), 1, ...SOLS.map((id) => +(id === mapa))];
export const guanya = (poder, grau, fons, mapa) => 1 / (1 + Math.exp(-pesos(poder, grau, fons, mapa).reduce((a, q, i) => a + q * PES[i], 0)));
// El poder amb què es guanya la meitat de les vegades
export const meitat = (grau, fons, mapa) => Math.round(5000 * Math.exp(-pesos(5000, grau, fons, mapa).reduce((a, q, i) => a + q * PES[i], 0) / PES[0]));

// Què s'hi fa, de mitjana, si es guanya i si es perd
const FET = [
  { si: [636, 5130, 18, 0.9, 4, 19, 5, 3, 1230, 32], no: [450, 3420, 13, 0.6, 3.6, 15, 5, 2.5, 760, 25] },
  { si: [620, 4900, 22, 0.9, 4, 20, 5, 3, 1310, 32], no: [428, 3230, 17, 0.6, 3.6, 15, 5, 2.6, 720, 27] },
  { si: [600, 5030, 26, 0.9, 4, 21, 5, 3, 1260, 36], no: [296, 1500, 12, 0.5, 3, 12, 5, 2.4, 410, 20] },
  { si: [595, 4000, 32, 0.9, 4, 22, 5, 3.2, 1250, 33], no: [310, 1750, 18, 0.5, 3, 12, 5, 2.2, 640, 21] },
];
// Els granats que s'hi recullen
const GRANATS = [[34, 19], [34, 19], [34, 14], [34, 14]];
const CLAUS = ['t', 'kills', 'elits', 'tranquils', 'lit', 'cofres', 'altars', 'foses', 'reaccions', 'level'];
export function PARTIDA(grau, won, rnd) {
  const q = FET[grau][won ? 'si' : 'no'];
  const v = won ? 0.85 + 0.3 * rnd() : 0.5 + rnd();
  const tranquils = +(rnd() < q[3]); // com a molt, un per partida
  return { ...Object.fromEntries(CLAUS.map((k, i) => [k, k === 'lit' ? Math.min(4, Math.round(q[i] * v)) : Math.round(q[i] * (won && k === 't' ? 1 : v))])), compres: rnd() < 0.6 ? 1 : 0, granats: Math.round(GRANATS[grau][won ? 0 : 1] * v), punts: 0, tranquils, safirs: tranquils * CALMA.safirs[grau] };
}
