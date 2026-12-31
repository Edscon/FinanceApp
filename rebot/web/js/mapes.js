// mapes.js — la tria de mapa: quins mapes hi ha, amb quina dificultat es pot entrar a cada un, el cofre amb els premis i les millors marques. Només dades
// i regles (sense DOM). Cada mapa es juga tot sol i s'hi guanya vencent-ne el cap final; al far, que és a part, s'hi arriba passant per tres mapes seguits.
import { MAPES, PRIMER, DARRER, GRAUS, MAX_GRAU, FONS, NITS, UN, FOES, TRANQUILS } from './eixam-dades.js';
import { dona, suma } from './monedes.js';
import { HEROES } from './data.js';

export const FAR = DARRER;
export const SOLS = MAPES.filter((id) => id !== FAR);
export const TRIABLES = [...SOLS, FAR]; // per ordre, a la pantalla
// Els dos primers mapes són oberts des del principi. Els altres s'obren passant-ne un de `de`, qualsevol, en la dificultat `grau`: la Farga, amb l'Abisme del
// Cementiri o el del Pantà, perquè tots dos portin a algun lloc; la resta, amb l'Infern del d'abans
export const CAL = { farga: { de: ['cementiri', 'panta'], grau: 3 }, vila: { de: ['farga'], grau: 2 }, geoda: { de: ['vila'], grau: 2 } };
export const OBRE_FAR = 3; // quants caps diferents s'han d'haver vençut perquè s'hi pugui anar

// El que hi ha al cofre de cada mapa, per dificultat: es cobra un sol cop, quan s'ha vençut. `cofres`: les claus d'aquests cofres
export const PREMIS = {
  mapa: [{ safirs: 60, espelmes: 1, cofres: ['ferro'] }, { safirs: 100, cofres: ['or'] }, { safirs: 180, espelmes: 2, cofres: ['or', 'ferrer'] }, { safirs: 500, cofres: ['or', 'ferrer'] }],
  far: [{ safirs: 250, espelmes: 2, cofres: ['or'] }, { safirs: 400, cofres: ['or'] }, { safirs: 500, espelmes: 3, cofres: ['or', 'ferrer', 'ferrer'] }, { safirs: 650, cofres: ['or', 'or'] }],
};
export const premisDe = (id) => PREMIS[id === FAR ? 'far' : 'mapa'];

// Fins a quina dificultat s'ha vençut un mapa: 0, cap; 1, la normal… La del far surt del millor viatge de cada grau
export const vencut = (save, id) => {
  if (id !== FAR) return (save.rec.caps && save.rec.caps[id]) || 0;
  let n = 0;
  for (let g = 0; g <= MAX_GRAU; g++) if (save.rec.viatge && save.rec.viatge[g] && save.rec.viatge[g].t) n = g + 1;
  return n;
};
export const capsVencuts = (save) => SOLS.filter((id) => vencut(save, id) > 0).length;
// El far és obert quan s'han vençut prou caps, o si ja s'hi havia estat abans que hi hagués tria de mapa
const farObert = (save) => capsVencuts(save) >= OBRE_FAR || !!(save.rec.viatge && Object.keys(save.rec.viatge).length);
// Un on ja s'ha jugat no es torna a tancar, encara que canviï el que es demana per obrir-lo
const jaHiEra = (save, id) => vencut(save, id) > 0 || Object.keys(save.mapa.marques[id] || {}).length > 0;
export const obert = (save, id) => (id === FAR ? farObert(save) : !CAL[id] || CAL[id].de.some((m) => vencut(save, m) > CAL[id].grau) || jaHiEra(save, id));
// Cada dificultat s'obre vencent el mapa en l'anterior
export const grauObert = (save, id, n) => obert(save, id) && Number.isInteger(n) && n >= 0 && n <= MAX_GRAU && n <= (id === FAR ? save.rec.grau || 0 : vencut(save, id));
// La que hi ha triada en un mapa
export const grauDe = (save, id) => {
  const n = id === FAR ? save.grau : save.mapa.graus[id] || 0;
  return grauObert(save, id, n) ? n : 0;
};
export function triaGrau(save, id, n) {
  if (!grauObert(save, id, n)) return false;
  if (id === FAR) save.grau = n;
  else save.mapa.graus[id] = n;
  return true;
}
// El mapa que hi ha triat per a la propera partida: { id, grau, fons: el nivell de l'Abisme, si s'hi baixa, un, nit: on comença }
export function triat(save) {
  const id = obert(save, save.mapa.id) ? save.mapa.id : PRIMER;
  const grau = grauDe(save, id);
  return { id, grau, fons: grau === MAX_GRAU ? toca(save, id) : 0, un: id !== FAR, nit: id === FAR ? PRIMER : id };
}
export function tria(save, id) {
  if (!TRIABLES.includes(id) || !obert(save, id)) return false;
  save.mapa.id = id;
  return true;
}

// ---------- El cofre ----------

// Els quatre premis d'un mapa: { grau, premi, fet: si s'ha vençut, cobrat }
export const cofre = (save, id) => premisDe(id).map((premi, grau) => ({ grau, premi, fet: vencut(save, id) > grau, cobrat: !!((save.mapa.cobrat[id] || 0) & (1 << grau)) }));
export const perCobrar = (save, id) => cofre(save, id).some((x) => x.fet && !x.cobrat);
export const algunPerCobrar = (save) => TRIABLES.some((id) => perCobrar(save, id));
// En cobra un. Retorna el premi, o null si encara no toca
export function cobra(save, id, grau) {
  const x = cofre(save, id)[grau];
  if (!x || !x.fet || x.cobrat) return null;
  save.mapa.cobrat[id] = (save.mapa.cobrat[id] || 0) | (1 << grau);
  return dona(save, x.premi);
}

// ---------- L'Abisme, nivell a nivell ----------

// Quan s'ha vençut un mapa a l'Abisme, hi continua baixant (vegeu FONS): cada partida guanyada obre el nivell següent. save.mapa.fons: l'últim que s'ha vençut
export const baixat = (save, id) => save.mapa.fons[id] || 0;
// El mateix, comptant només el que s'ha baixat aquesta setmana. save.mapa.fonsSet: { set: la setmana, n: { mapa: nivell } }, i fonsH: amb quin heroi s'hi va arribar
export const baixatSet = (save, id, set) => (save.mapa.fonsSet.set === set ? save.mapa.fonsSet.n[id] || 0 : 0);
export const sensefi = (save, id) => id !== FAR && vencut(save, id) > MAX_GRAU;
// El nivell que toca ara (0, si encara no hi ha res per baixar). Un cop vençut l'últim, es pot tornar a jugar
export const toca = (save, id) => (sensefi(save, id) ? Math.min(FONS.max, baixat(save, id) + 1) : 0);
export const gros = (n) => n % FONS.gros === 0;
// El premi de cada nivell: com més avall, més. Cada cinc n'hi ha un de gros, amb la clau d'un cofre bo; cada deu, prou safirs per a una gerra de fang, i cada
// cinquanta, per a una de negra
export function premiFons(n) {
  const safirs = 5 + Math.floor(n / 12);
  const granats = 30 + 2 * Math.floor(n / 10);
  if (!gros(n)) return { safirs, granats };
  return { safirs: safirs * 3 + (n % 10 ? 0 : n % 50 ? 225 : 750), granats: granats * 2, ...(n % 10 ? {} : { espelmes: 1 }), cofres: [n % 10 ? 'or' : 'ferrer'] };
}
// Quants nivells es baixen de cop: un i, a qui acaba amb molta vida, dos o tres. vida: la part que li'n queda
export const salts = (vida) => 1 + FONS.net.filter((x) => vida >= x).length;
// S'ha vençut el nivell n d'un mapa: en cobra el premi, i el dels que es passen de llarg. Retorna { de, fins, premi }, o null si ja s'hi havia estat
export function baixa(save, id, n, vida = 0, set = 0, heroi = save.hero) {
  if (!sensefi(save, id) || n !== toca(save, id) || baixat(save, id) >= n) return null;
  const fins = Math.min(FONS.max, n + salts(vida) - 1);
  const L = [];
  for (let k = n; k <= fins; k++) L.push(premiFons(k));
  save.mapa.fons[id] = fins;
  save.mapa.fonsH[id] = heroi;
  if (save.mapa.fonsSet.set !== set) save.mapa.fonsSet = { set, n: {} };
  save.mapa.fonsSet.n[id] = fins;
  return { de: n, fins, premi: dona(save, suma(...L)) };
}

// ---------- Les marques ----------

// La millor partida d'un mapa en una dificultat: { t: la més curta que s'ha guanyat, s: el més que s'hi ha aguantat }, en segons (0, cap)
export const marca = (save, id, grau) => ({ t: 0, s: 0, ...((save.mapa.marques[id] || {})[grau] || {}) });
export function apuntaMarca(save, id, grau, t, won) {
  const a = marca(save, id, grau);
  const n = { t: won ? Math.min(a.t || Infinity, Math.max(1, Math.floor(t))) : a.t, s: Math.max(a.s, Math.floor(t)) };
  (save.mapa.marques[id] = save.mapa.marques[id] || {})[grau] = n;
  return won && (!a.t || n.t < a.t);
}

// ---------- La fitxa ----------

// El que hi pot sortir: els enemics, per ordre d'arribada, els forts, el tranquil i el cap final
export function habitants(id) {
  const N = NITS[id];
  if (id === FAR) return { colla: [], forts: [], tranquil: null, cap: N.cap };
  const colla = [...new Set([N.primers, N.esbart, ...N.etapes.flatMap((e) => Object.keys(e.mix))])].filter((f) => FOES[f]);
  return { colla, forts: N.elits, tranquil: TRANQUILS[id], cap: N.cap };
}
export const minuts = Math.round(UN.dura / 60);

// ---------- El desat ----------

export const buit = () => ({ id: PRIMER, graus: {}, cobrat: {}, marques: {}, fons: {}, fonsH: {}, fonsSet: { set: 0, n: {} } });
export function normalitza(s, raw, num) {
  s.mapa = buit();
  const q = raw.mapa && typeof raw.mapa === 'object' ? raw.mapa : {};
  const de = (k, id) => (q[k] && typeof q[k] === 'object' ? q[k][id] : undefined);
  if (TRIABLES.includes(q.id)) s.mapa.id = q.id;
  for (const id of TRIABLES) {
    const g = num(de('graus', id));
    if (g && GRAUS[g]) s.mapa.graus[id] = g;
    const c = num(de('cobrat', id)) & 15;
    if (c) s.mapa.cobrat[id] = c;
    const f = Math.min(FONS.max, num(de('fons', id)));
    if (f && id !== FAR) {
      s.mapa.fons[id] = f;
      if (HEROES[de('fonsH', id)]) s.mapa.fonsH[id] = q.fonsH[id];
      const w = q.fonsSet && typeof q.fonsSet === 'object' && q.fonsSet.n;
      if (w && num(w[id])) {
        s.mapa.fonsSet.set = num(q.fonsSet.set);
        s.mapa.fonsSet.n[id] = Math.min(f, num(w[id]));
      }
    }
    const M = de('marques', id);
    for (let n = 0; n <= MAX_GRAU; n++) {
      const r = M && typeof M === 'object' && M[n];
      if (r && typeof r === 'object' && (num(r.t) || num(r.s))) (s.mapa.marques[id] = s.mapa.marques[id] || {})[n] = { t: num(r.t), s: num(r.s) };
    }
  }
}
