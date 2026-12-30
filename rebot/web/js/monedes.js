// monedes.js — les quatre monedes: per a què és cada una, i les torxes que es refan soles. El que se'n ven, a botiga.js. Només dades i regles (sense DOM).
//   granats  per millorar: són per terra, i en deixen els enemics forts i els caps finals. N'hi ha pocs
//   safirs   la moneda cara, la de les gerres: només en donen els cofres dels mapes, l'Abisme, algunes missions i els passis
//   torxes   per entrar als mapes: set com a molt, i es van refent soles
//   espelmes per entrar a la masmorra dels safirs, i costen d'aconseguir
// Les claus són a part: cada cofre té la seva (vegeu cofres.js).
// Fins a la 0.075 hi havia espurnes: cada desat que en tenia les troba canviades per granats (vegeu `canviaEspurnes`).

export const MONEDES = {
  torxes: { name: 'Torxes', icon: 'torxa', desc: 'Cada mapa en gasta una. Se’n refà una cada {n} minuts.' },
  granats: { name: 'Granats', icon: 'granat', desc: 'Per millorar. N’hi ha pocs: són per terra, i en deixen els enemics forts i els caps finals.' },
  safirs: { name: 'Safirs', icon: 'safir', desc: 'Els més rars. En donen els assoliments, els cofres dels mapes i algunes missions.' },
  espelmes: { name: 'Espelmes blaves', icon: 'espelma', desc: 'Per entrar a la masmorra dels safirs. N’hi ha als cofres bons i als dels mapes, i en acabar les missions del dia.' },
};
export const PER_COMENCAR = 2; // espelmes que té tothom d'entrada
export const MONEDA_IDS = Object.keys(MONEDES);

// max: les que es refan soles; passar-ne, se’n pot passar amb regals. cada: mil·lisegons que triga cada una
export const TORXA = { max: 7, cada: 20 * 60000 };
// La part de més que hi suma el botó del final de partida
export const MES = 0.5;
export const mesDe = (n) => Math.ceil(n * MES);
const CINC = 5; // fins a la 0.087, un granat valia per cinc dels d'ara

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

// Dona un premi: { granats, safirs, torxes, espelmes, cofre, cofres: [ids] }, amb una d'aquestes coses o més. El retorna. `cofre` i `cofres` diuen de quins
// cofres són les claus: cap premi no dona mai el cofre
export function dona(save, p) {
  for (const k of ['granats', 'safirs', 'espelmes']) if (p[k]) save[k] += p[k];
  if (p.torxes) save.torxes.n += p.torxes;
  for (const id of clausDe(p)) save.cofres[id] = (save.cofres[id] || 0) + 1;
  return p;
}
// Les claus d'un premi: [de quin cofre és cada una]. I les mateixes comptades: { cofre: quantes }
export const clausDe = (p) => [...(p.cofre ? [p.cofre] : []), ...(p.cofres || [])];
export function clausComptades(p) {
  const C = {};
  for (const id of clausDe(p)) C[id] = (C[id] || 0) + 1;
  return C;
}

// Uns quants premis en un de sol
export function suma(...L) {
  const tot = { cofres: [] };
  for (const p of L) {
    if (!p) continue;
    for (const k of MONEDA_IDS) if (p[k]) tot[k] = (tot[k] || 0) + p[k];
    tot.cofres.push(...clausDe(p));
  }
  return tot;
}

// Les espurnes d'un desat d'abans, en granats: ningú no hi perd res del que tenia
export const canviaEspurnes = (n) => n; // cinc espurnes valien un granat dels d'abans

// Fins a la 0.082 hi havia deu millores que es compraven una per una: el que hi havia pagat cada nivell, per tornar-ho
const VELLES = { vida: [14, 36], forca: [5, 12, 24, 40], estalvis: [4, 10, 20], sort: [8, 20, 36], ull: [7, 20], repos: [10, 24], collita: [12, 26, 44], ale: [44], regateig: [14, 30], butxaca: [32] };
export const tornaMillores = (up, num) => (up && typeof up === 'object' ? Object.entries(VELLES).reduce((s, [id, L]) => s + L.slice(0, num(up[id])).reduce((a, b) => a + b, 0), 0) * CINC : 0);

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  if (!(raw.v >= 3)) s.granats *= CINC;
  s.safirs += num(raw.safirs); // sumats als de les claus de gerra que hi hagués (vegeu cofres.js)
  if (raw.espelmes !== undefined) s.espelmes = num(raw.espelmes);
  const q = raw.torxes;
  if (q && typeof q === 'object') s.torxes = { n: Math.min(999, num(q.n)), t: num(q.t) };
  // El que ja no hi és torna en granats, i es diu el primer cop que s'entra al joc
  const g = canviaEspurnes(num(raw.sparks)) + tornaMillores(raw.up, num);
  s.granats += g;
  if (g) s.canvi = g;
  else if (num(raw.canvi)) s.canvi = num(raw.canvi);
}
