// rang.js — el rànquing de l'Eixam: una sola taula, amb les marques de la gent del joc de menys a més i, entremig, la teva millor.
// No surt del telèfon: ningú més no hi és, i les marques dels altres no canvien mai. Passar-los és cosa teva.
import { GRAUS, NITS, PASSOS } from './eixam-dades.js';
import { T, tr, put } from './i18n.js';

// p: els punts de cada un. Acabar el viatge en Normal val per passar el Monjo; per als de dalt de tot cal pujar la dificultat, que fa que els punts
// valguin més (vegeu `punts` a GRAUS)
export const RIVALS = [
  { id: 'porquet', name: 'El Porquet', p: 1500 },
  { id: 'titella', name: 'La Titella', p: 4000 },
  { id: 'mandragora', name: 'La Mandràgora', p: 8000 },
  { id: 'erico', name: 'L’Eriçó', p: 13000 },
  { id: 'casera', name: 'La Dispesera', p: 19000 },
  { id: 'garsa', name: 'La Garsa', p: 26000 },
  { id: 'monjo', name: 'El Monjo', p: 33000 },
  { id: 'mercader', name: 'El Mercader', p: 41500 },
  { id: 'cavaller', name: 'El Cavaller', p: 52000 },
  { id: 'mirallera', name: 'La Mirallera', p: 65000 },
  { id: 'rellotger', name: 'El Gran Rellotge', p: 86000 },
  { id: 'apagallums', name: 'L’Apagallums', p: 110000 },
];
export const MARQUES = 5; // les partides teves que se'n desen
export const TOTS = RIVALS.length + 1;

// Les partides desades, de la millor a la pitjor: { p: punts, g: grau, m: mapes passats (PASSOS si s'ha acabat), a: el mapa on es va quedar, t: segons, k: enemics, l: nivell, h: heroi }
export const meves = (save) => save.rang || [];
export const millor = (save) => (meves(save)[0] || { p: 0 }).p;

// Una frase amb el nom d'algú a dins, amb l'article en minúscula: «passar el Porquet». En castellà, «a el» s'ajunta
export const ambNom = (frase, name, o) => put(T(frase, { ...o, name: tr(name).replace(/^./, (l) => l.toLowerCase()) }).replace(' a el ', ' al '));

// En quin lloc queda qui ha fet aquests punts (l'1 és el primer; empatant, passa)
export const lloc = (punts) => 1 + RIVALS.reduce((n, r) => n + (r.p > punts ? 1 : 0), 0);
// Qui té just a sobre: { id, name, p, falten }, o null si ja és el primer
export function seguent(punts) {
  const r = RIVALS.find((x) => x.p > punts);
  return r ? { ...r, falten: r.p - Math.floor(punts) } : null;
}
// Els que es passen anant d'uns punts a uns altres, de menys a més
export const passats = (de, a) => RIVALS.filter((r) => r.p > de && r.p <= a);
// La taula sencera, de dalt a baix. Qui no ha jugat mai hi surt l'últim, sense punts
export function taula(save) {
  const p = millor(save);
  const files = [...RIVALS].reverse().map((r) => ({ id: r.id, name: r.name, p: r.p, jo: false }));
  files.splice(lloc(p) - 1, 0, { id: null, name: 'Tu', p, jo: true });
  return files.map((f, i) => ({ ...f, n: i + 1 }));
}

const ordena = (L) => L.sort((a, b) => b.p - a.p).slice(0, MARQUES);
// Hi apunta una partida. Retorna { lloc, millor: els punts de la millor, curt: si aquesta no hi ha arribat, record: si l'ha millorat, passats: [ids], seguent }
export function apunta(save, partida) {
  const abans = millor(save);
  const p = Math.max(0, Math.floor(partida.p) || 0);
  if (p > 0) save.rang = ordena([...meves(save), { p, g: partida.g || 0, m: partida.m || 0, a: partida.a || null, t: Math.floor(partida.t || 0), k: partida.k || 0, l: partida.l || 1, h: partida.h || null }]);
  const top = Math.max(abans, p);
  return { lloc: lloc(top), millor: top, curt: p < top, record: abans > 0 && p > abans, passats: passats(abans, p).map((r) => r.id), seguent: seguent(top) };
}

// Repara la llista d'un desat. Els d'abans de la 0.062 no en tenen: hi entren els rècords que hi havia a cada grau
export function normalitza(raw, herois, rec, num) {
  const L = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    if (!x || !num(x.p)) continue;
    L.push({ p: num(x.p), g: GRAUS[num(x.g)] ? num(x.g) : 0, m: Math.min(PASSOS, num(x.m)), a: NITS[x.a] ? x.a : null, t: num(x.t), k: num(x.k), l: Math.max(1, num(x.l)), h: herois[x.h] ? x.h : null });
  }
  if (!Array.isArray(raw)) for (const g in rec || {}) if (rec[g].p) L.push({ p: rec[g].p, g: +g, m: rec[g].t ? PASSOS : rec[g].m || 0, a: null, t: rec[g].t || 0, k: rec[g].k || 0, l: 1, h: null });
  return ordena(L);
}
