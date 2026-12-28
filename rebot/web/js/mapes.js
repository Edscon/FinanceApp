// mapes.js — la tria de mapa: quins mapes hi ha, amb quina dificultat es pot entrar a cada un, el cofre amb els premis i les millors marques. Només dades
// i regles (sense DOM). Cada mapa es juga tot sol i s'hi guanya vencent-ne el cap final; al far, que és a part, s'hi arriba passant per tres mapes seguits.
import { MAPES, PRIMER, DARRER, GRAUS, MAX_GRAU, NITS, UN, FOES, TRANQUILS } from './eixam-dades.js';
import { dona } from './monedes.js';

export const FAR = DARRER;
export const SOLS = MAPES.filter((id) => id !== FAR);
export const TRIABLES = [...SOLS, FAR]; // per ordre, a la pantalla
export const OBRE_FAR = 3; // quants caps diferents s'han d'haver vençut perquè s'hi pugui anar

// El que hi ha al cofre de cada mapa, per dificultat: es cobra un sol cop, quan s'ha vençut
export const PREMIS = {
  mapa: [{ safirs: 40, claus: 1 }, { safirs: 60, cofres: ['ferro', 'ferro'] }, { safirs: 80, claus: 3 }, { safirs: 120, cofres: ['or', 'or'] }],
  far: [{ safirs: 80, claus: 2 }, { safirs: 120, cofres: ['ferro', 'ferro', 'ferro'] }, { safirs: 160, claus: 5 }, { safirs: 240, cofres: ['or', 'or', 'or'] }],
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
export const obert = (save, id) => id !== FAR || capsVencuts(save) >= OBRE_FAR || !!(save.rec.viatge && Object.keys(save.rec.viatge).length);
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
// El mapa que hi ha triat per a la propera partida: { id, grau, un, nit: on comença }
export function triat(save) {
  const id = obert(save, save.mapa.id) ? save.mapa.id : PRIMER;
  return { id, grau: grauDe(save, id), un: id !== FAR, nit: id === FAR ? PRIMER : id };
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

export const buit = () => ({ id: PRIMER, graus: {}, cobrat: {}, marques: {} });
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
    const M = de('marques', id);
    for (let n = 0; n <= MAX_GRAU; n++) {
      const r = M && typeof M === 'object' && M[n];
      if (r && typeof r === 'object' && (num(r.t) || num(r.s))) (s.mapa.marques[id] = s.mapa.marques[id] || {})[n] = { t: num(r.t), s: num(r.s) };
    }
  }
}
