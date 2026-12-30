// economia-dades.mjs — el que en sap economia.mjs, de les partides de l'Eixam: quan es guanyen segons el poder de l'heroi, i què se'n treu.
// Tot surt de partides senceres del jugador automàtic (tools/eixam-bot.mjs) amb els trenta herois, els cinc mapes i tota mena d'equip.

// El poder amb què es guanya la meitat de les vegades a cada dificultat, i com puja, a l'Abisme, fins al nivell 440
export const MEITAT = [800, 5100, 24000, 48500];
export const FONDO = { max: 440, fins: 79000 };
const PENDENT = [1.4, 2.2, 1.3, 1.3];
// A l'Infern, que obre els mapes, cada mapa demana més que l'anterior (UN.infern)
export const INFERN = { cementiri: 6100, panta: 6500, farga: 7600, vila: 9200, geoda: 15000 };
export function guanya(poder, grau, fons = 0, mapa = null) {
  const m = grau === 3 ? MEITAT[3] * (FONDO.fins / MEITAT[3]) ** (fons / FONDO.max) : grau === 2 && INFERN[mapa] ? INFERN[mapa] : MEITAT[grau];
  return 1 / (1 + Math.exp(-PENDENT[grau] * Math.log(poder / m)));
}
// Què s'hi fa, de mitjana, si es guanya i si es perd
const FET = [
  { si: [636, 5130, 18, 1.9, 4, 19, 5, 3, 1230, 32], no: [450, 3420, 13, 1.2, 3.6, 15, 5, 2.5, 760, 25] },
  { si: [620, 4900, 22, 2, 4, 20, 5, 3, 1310, 32], no: [428, 3230, 17, 1.8, 3.6, 15, 5, 2.6, 720, 27] },
  { si: [600, 5030, 26, 2, 4, 21, 5, 3, 1260, 36], no: [296, 1500, 12, 0.8, 3, 12, 5, 2.4, 410, 20] },
  { si: [595, 4000, 32, 2.2, 4, 22, 5, 3.2, 1250, 33], no: [310, 1750, 18, 1, 3, 12, 5, 2.2, 640, 21] },
];
// Els granats que s'hi recullen
const GRANATS = [[20, 11], [20, 11], [20, 8], [20, 8]];
const CLAUS = ['t', 'kills', 'elits', 'tranquils', 'lit', 'cofres', 'altars', 'foses', 'reaccions', 'level'];
export function PARTIDA(grau, won, rnd) {
  const q = FET[grau][won ? 'si' : 'no'];
  const v = won ? 0.85 + 0.3 * rnd() : 0.5 + rnd();
  return { ...Object.fromEntries(CLAUS.map((k, i) => [k, k === 'lit' ? Math.min(4, Math.round(q[i] * v)) : Math.round(q[i] * (won && k === 't' ? 1 : v))])), compres: rnd() < 0.6 ? 1 : 0, granats: Math.round(GRANATS[grau][won ? 0 : 1] * v), punts: 0 };
}
