// monedes.js — les quatre monedes: per a què és cada una, les torxes que es refan soles i què es pot canviar per què. Només dades i regles (sense DOM).
//   granats  per millorar: en deixen els enemics forts i els caps finals, i són pocs
//   safirs   la moneda cara: només en donen els cofres dels mapes i algunes missions
//   torxes   per entrar als mapes: set com a molt, i es van refent soles
//   claus    per obrir cofres
// Fins a la 0.075 hi havia espurnes: cada desat que en tenia les troba canviades per granats (vegeu `canviaEspurnes`).

export const MONEDES = {
  torxes: { name: 'Torxes', icon: 'torxa', desc: 'Cada mapa en gasta una. Se’n refà una cada {n} minuts.' },
  granats: { name: 'Granats', icon: 'granat', desc: 'Per millorar. En deixen els enemics forts i els caps finals.' },
  safirs: { name: 'Safirs', icon: 'safir', desc: 'Els més rars. En donen els cofres dels mapes i algunes missions.' },
  claus: { name: 'Claus', icon: 'clau', desc: 'Per obrir cofres. Surten de mapes, missions, fites i regals.' },
};
export const MONEDA_IDS = Object.keys(MONEDES);

// max: les que es refan soles; passar-ne, se’n pot passar amb regals. cada: mil·lisegons que triga cada una
export const TORXA = { max: 7, cada: 15 * 60000 };
// Quants safirs costa cada canvi, i què en surt
export const CANVIS = { torxes: { dona: 3, val: 60 }, granats: { dona: 30, val: 100 }, claus: { dona: 1, val: 80 } };
// La part de més que hi suma el botó del final de partida
export const MES = 0.5;
export const mesDe = (n) => Math.ceil(n * MES);
const ESPURNES = 5; // les que valien un granat

// Posa al dia les torxes: les que s'han refet des de l'últim cop. t: quan va començar a refer-se la que toca (0 si hi són totes)
export function refes(save, ara = Date.now()) {
  const q = save.torxes;
  if (q.n < TORXA.max) {
    if (!q.t || q.t > ara) q.t = ara; // comença a comptar ara, també si el rellotge del telèfon ha anat enrere
    const k = Math.floor((ara - q.t) / TORXA.cada);
    if (k > 0) {
      q.n = Math.min(TORXA.max, q.n + k);
      q.t += k * TORXA.cada;
    }
  }
  if (q.n >= TORXA.max) q.t = 0;
  return q;
}
// Mil·lisegons que falten per a la pròxima (0 si no se n'ha de refer cap)
export const falta = (save, ara = Date.now()) => {
  const q = refes(save, ara);
  return q.t ? TORXA.cada - (ara - q.t) : 0;
};
// En gasta una per entrar a un mapa. Retorna si n'hi havia
export function gastaTorxa(save, ara = Date.now()) {
  const q = refes(save, ara);
  if (q.n < 1) return false;
  q.n--;
  refes(save, ara);
  return true;
}

// Quant se'n té, d'una moneda
export const quant = (save, k) => (k === 'torxes' ? save.torxes.n : save[k]);

// Dona un premi: { granats, safirs, torxes, claus, cofre, cofres: [ids] }, amb una d'aquestes coses o més. El retorna
export function dona(save, p) {
  for (const k of ['granats', 'safirs', 'claus']) if (p[k]) save[k] += p[k];
  if (p.torxes) save.torxes.n += p.torxes;
  for (const id of [...(p.cofre ? [p.cofre] : []), ...(p.cofres || [])]) save.cofres[id] = (save.cofres[id] || 0) + 1;
  return p;
}

// Uns quants premis en un de sol
export function suma(...L) {
  const tot = { cofres: [] };
  for (const p of L) {
    if (!p) continue;
    for (const k of ['granats', 'safirs', 'claus', 'torxes']) if (p[k]) tot[k] = (tot[k] || 0) + p[k];
    tot.cofres.push(...(p.cofre ? [p.cofre] : []), ...(p.cofres || []));
  }
  return tot;
}

// Canvia safirs per una altra moneda. Retorna el que en surt, o null si no n'hi ha prou
export const potCanviar = (save, k) => !!CANVIS[k] && save.safirs >= CANVIS[k].val;
export function canvia(save, k, ara = Date.now()) {
  if (!potCanviar(save, k)) return null;
  refes(save, ara);
  save.safirs -= CANVIS[k].val;
  return dona(save, { [k]: CANVIS[k].dona });
}

// Les espurnes d'un desat d'abans, en granats: ningú no hi perd res del que tenia
export const canviaEspurnes = (n) => Math.ceil(n / ESPURNES);

// Fins a la 0.082 hi havia deu millores que es compraven una per una: el que hi havia pagat cada nivell, per tornar-ho
const VELLES = { vida: [14, 36], forca: [5, 12, 24, 40], estalvis: [4, 10, 20], sort: [8, 20, 36], ull: [7, 20], repos: [10, 24], collita: [12, 26, 44], ale: [44], regateig: [14, 30], butxaca: [32] };
export const tornaMillores = (up, num) => (up && typeof up === 'object' ? Object.entries(VELLES).reduce((s, [id, L]) => s + L.slice(0, num(up[id])).reduce((a, b) => a + b, 0), 0) : 0);

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  s.safirs = num(raw.safirs);
  s.claus = num(raw.claus);
  const q = raw.torxes;
  if (q && typeof q === 'object') s.torxes = { n: Math.min(999, num(q.n)), t: num(q.t) };
  // El que ja no hi és torna en granats, i es diu el primer cop que s'entra al joc
  const g = canviaEspurnes(num(raw.sparks)) + tornaMillores(raw.up, num);
  s.granats += g;
  if (g) s.canvi = g;
  else if (num(raw.canvi)) s.canvi = num(raw.canvi);
}
