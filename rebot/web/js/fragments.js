// fragments.js — els fragments dels herois: trossos de vidre amb l'heroi a dins, que surten de les gerres. Només dades i regles (sense DOM).
// Cada heroi té els seus. Amb prou fragments puja de nivell i, si encara no es tenia, queda obert. No hi ha cap moneda que els substitueixi.
import { HEROES } from './data.js';
import { HERO_MAX, OBRE, RARS, priceOf, rarDe } from './herois.js';

// Què hi ha a cada gerra. propis: fragments (de…a) de l'heroi amb què es juga, que sempre n'hi ha. altres: quants herois més, a l'atzar.
// pes: el de cada raresa. per: per quant es multipliquen els de cada un. minim: la raresa que té, com a mínim, el primer dels altres
export const GERRES = {
  fang: { propis: [4, 6], altres: 2, pes: [76, 20, 3.6, 0.4], per: 1 },
  negra: { propis: [9, 12], altres: 4, pes: [52, 34, 12, 2], per: 1.4, minim: 2 },
  reial: { propis: [18, 24], altres: 5, pes: [26, 40, 27, 7], per: 2.4, minim: 3 },
};
// Quants en surten de cop, segons la raresa: com més rar, menys
export const DE_COP = [[2, 4], [2, 3], [1, 3], [1, 2]];
// L'heroi per obrir que ja porta més fragments surt més sovint que els altres de la seva raresa: així no s'escampen
export const SEGUIT = 3;
// Si tothom és al màxim, cada fragment que hauria sortit es torna granats
export const GRANATS = 10;

export const fragsDe = (save, id) => save.frag[id] || 0;
const nivell = (save, id) => save.lvl[id] || 1;
export const calen = (save, id) => (save.heroes.includes(id) ? priceOf(nivell(save, id)) : OBRE); // null si ja és al màxim
// Els que encara li falten per arribar al màxim, comptant els que ja té. No en surten de més
export function falten(save, id) {
  let n = save.heroes.includes(id) ? 0 : OBRE;
  for (let l = nivell(save, id); l < HERO_MAX; l++) n += priceOf(l);
  return Math.max(0, n - fragsDe(save, id));
}

// Suma fragments a un heroi. Si no es tenia i ja n'hi ha prou, queda obert. Retorna { id, n, abans, ara, calen, nou }: el que cal per ensenyar-ho
export function dona(save, id, n) {
  const abans = fragsDe(save, id);
  const c = calen(save, id);
  save.frag[id] = abans + n;
  const nou = !save.heroes.includes(id) && save.frag[id] >= OBRE;
  if (nou) {
    save.heroes.push(id);
    save.frag[id] -= OBRE;
  }
  if (!save.frag[id]) delete save.frag[id];
  return { id, n, abans, ara: abans + n, calen: c, nou };
}

const entre = ([a, b], rnd) => a + Math.floor(rnd() * (b - a + 1));
function perPes(w, rnd) {
  let k = rnd() * w.reduce((a, b) => a + b, 0);
  let r = 0;
  while (r < w.length - 1 && (k -= w[r]) >= 0) r++; // el que té pes zero, no surt mai
  return r;
}
// Un heroi a l'atzar que encara pugui fer servir fragments; `fora`: els que ja han sortit d'aquesta gerra. null si no en queda cap
function algu(save, w, fora, rnd) {
  const L = RARS.map((_, r) => Object.keys(HEROES).filter((id) => rarDe(id) === r && !fora.includes(id) && falten(save, id) > 0));
  const p = w.map((x, r) => (L[r].length ? x : 0));
  if (!p.some((x) => x > 0)) L.forEach((l, r) => (p[r] = l.length)); // si no en queda cap de les rareses de la gerra, de qualsevol
  if (!p.some((x) => x > 0)) return null;
  const tria = L[perPes(p, rnd)];
  const mes = Math.max(0, ...tria.filter((id) => !save.heroes.includes(id)).map((id) => fragsDe(save, id)));
  return tria[perPes(tria.map((id) => (mes && !save.heroes.includes(id) && fragsDe(save, id) === mes ? SEGUIT : 1)), rnd)];
}

// Els fragments d'una gerra: { frags: el que torna `dona` per a cada heroi, granats: els que han sortit en lloc de fragments que ja no feien falta }
export function deGerra(save, gerra, rnd = Math.random) {
  const d = GERRES[gerra];
  const L = [];
  let granats = 0;
  const posa = (id, n) => {
    const k = id ? Math.min(n, falten(save, id)) : 0;
    if (k) L.push(dona(save, id, k));
    granats += (n - k) * GRANATS;
  };
  const meu = falten(save, save.hero) > 0 ? save.hero : algu(save, d.pes, [], rnd);
  posa(meu, entre(d.propis, rnd));
  for (let i = 0; i < d.altres; i++) {
    const id = algu(save, d.minim && !i ? d.pes.map((x, r) => (r < d.minim ? 0 : x)) : d.pes, [save.hero, ...L.map((x) => x.id)], rnd);
    posa(id, Math.round(entre(DE_COP[id ? rarDe(id) : 0], rnd) * d.per));
  }
  return { frags: L, granats };
}

export function normalitza(s, raw, num) {
  for (const id in HEROES) {
    const n = Math.min(num(raw.frag && raw.frag[id]), falten(s, id));
    if (n) dona(s, id, n);
  }
}
