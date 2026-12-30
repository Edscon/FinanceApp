// fragments.js — els fragments dels herois: trossos de vidre amb l'heroi a dins, que surten de les gerres. Només dades i regles (sense DOM).
// Cada heroi té els seus. Amb prou fragments puja de nivell i, si encara no es tenia, queda obert. No hi ha cap moneda que els substitueixi.
import { HEROES } from './data.js';
import { HERO_MAX, PER_RAR, RARS, deRaresa, obreDe, priceOf, rarDe } from './herois.js';

// Què hi ha a cada gerra: sempre el mateix. n: quants fragments de cada raresa. de: entre quants herois es reparteixen. beneida: la Benedicció hi compta.
// especial: als seus llegendaris hi ha també els dos que només surten d'aquestes, i el doble de sovint que els altres
export const GERRES = {
  fang: { n: [20, 3, 1, 0], de: [3, 1, 1, 0] },
  negra: { n: [30, 8, 3, 1], de: [3, 2, 1, 1] },
  reial: { n: [40, 20, 10, 4], de: [4, 3, 2, 2], beneida: true },
  lligada: { n: [30, 9, 4, 1], de: [3, 2, 1, 1], especial: true },
  enfonsada: { n: [40, 22, 12, 5], de: [4, 3, 2, 2], especial: true },
};
// L'heroi per obrir que ja porta més fragments surt més sovint que els altres de la seva raresa: així no s'escampen. A les especials, només entre els dos seus
export const SEGUIT = 6;
// La Benedicció: fins a quatre llegendaris, i surten el doble de sovint que els altres
export const BENEDICCIO = { max: 4, cops: 2 };
// Si tots els d'una raresa són al màxim, cada fragment que hauria sortit es torna granats
export const GRANATS = [3, 8, 25, 100];

export const fragsDe = (save, id) => save.frag[id] || 0;
const nivell = (save, id) => save.lvl[id] || 1;
export const calen = (save, id) => (save.heroes.includes(id) ? priceOf(id, nivell(save, id)) : obreDe(id)); // null si ja és al màxim
// Els que encara li falten per arribar al màxim, comptant els que ja té. No en surten de més
export function falten(save, id) {
  let n = save.heroes.includes(id) ? 0 : obreDe(id);
  for (let l = nivell(save, id); l < HERO_MAX; l++) n += priceOf(id, l);
  return Math.max(0, n - fragsDe(save, id));
}

// Suma fragments a un heroi. Si no es tenia i ja n'hi ha prou, queda obert. Retorna { id, n, abans, ara, calen, nou }: el que cal per ensenyar-ho
export function dona(save, id, n) {
  const abans = fragsDe(save, id);
  const c = calen(save, id);
  save.frag[id] = abans + n;
  const nou = !save.heroes.includes(id) && save.frag[id] >= obreDe(id);
  if (nou) {
    save.heroes.push(id);
    save.frag[id] -= obreDe(id);
  }
  if (!save.frag[id]) delete save.frag[id];
  return { id, n, abans, ara: abans + n, calen: c, nou };
}

function perPes(w, rnd) {
  let k = rnd() * w.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < w.length - 1 && (k -= w[i]) >= 0) i++; // el que té pes zero, no surt mai
  return i;
}
// Quant ha de pesar cada un dels `b` escollits perquè surtin exactament `cops` vegades més que els altres `n`, si en surten k de diferents (un o dos)
function pesPer(cops, b, n, k) {
  if (k < 2 || !n) return cops;
  let [a, z] = [cops, cops * 8];
  for (let i = 0; i < 40; i++) {
    const w = (a + z) / 2;
    const t = b * w + n;
    const seu = w + (b - 1) * w * (w / (t - w)) + n * (w / (t - 1));
    const altre = 1 + b * w * (1 / (t - w)) + (n - 1) * (1 / (t - 1));
    if (seu / altre < cops) a = w;
    else z = w;
  }
  return a;
}
// Els herois que poden sortir en una raresa d'una gerra, i quant pesa cada un
export function pesos(save, gerra, r) {
  const { especial } = GERRES[gerra];
  const L = deRaresa(r, especial).filter((id) => falten(save, id) > 0);
  const seu = (id) => !!HEROES[id].especial;
  const B = GERRES[gerra].beneida && r === RARS.length - 1 ? save.beneits.filter((id) => L.includes(id)) : [];
  const pes = (S) => pesPer(BENEDICCIO.cops, S.length, L.length - S.length, GERRES[gerra].de[r]);
  if (B.length) return L.map((id) => [id, B.includes(id) ? pes(B) : 1]);
  const S = L.filter(seu);
  const w = pes(S);
  const tancats = L.filter((id) => !save.heroes.includes(id) && (!S.length || seu(id)));
  const mes = Math.max(0, ...tancats.map((id) => fragsDe(save, id)));
  return L.map((id) => [id, mes && tancats.includes(id) && fragsDe(save, id) === mes ? SEGUIT : seu(id) ? w : 1]);
}

// La probabilitat que té cada heroi de sortir a la gerra: [{ id: de 0 a 1 }, …], una llista per raresa. En surten `de` de diferents, l'un rere l'altre
export function oportunitats(save, gerra) {
  const g = GERRES[gerra];
  return g.n.map((n, r) => {
    const P = n ? pesos(save, gerra, r) : [];
    const out = Object.fromEntries((n ? deRaresa(r, g.especial) : []).map((id) => [id, 0]));
    const treu = (L, p, k) => {
      const total = L.reduce((t, x) => t + x[1], 0);
      L.forEach((x, i) => {
        const q = (p * x[1]) / total;
        out[x[0]] += q;
        if (k > 1) treu(L.filter((_, j) => j !== i), q, k - 1);
      });
    };
    treu(P, 1, Math.min(g.de[r], P.length));
    return out;
  });
}

// Els fragments d'una gerra: { frags: el que torna `dona` per a cada heroi, granats: els que han sortit en lloc de fragments que ja no feien falta }
export function deGerra(save, gerra, rnd = Math.random) {
  const g = GERRES[gerra];
  const frags = [];
  let granats = 0;
  g.n.forEach((n, r) => {
    const P = pesos(save, gerra, r);
    const quants = {}; // quants n'hi toquen a cada un
    let queden = n;
    // Primer, de quins herois. Si els que surten ja no en volen més, el que sobra va als altres de la mateixa raresa
    for (let i = 0; queden && P.length; i++) {
      const [[id]] = P.splice(perPes(P.map((x) => x[1]), rnd), 1);
      const torn = Math.max(1, g.de[r] - i);
      const part = torn === 1 ? queden : Math.max(1, Math.min(queden - torn + 1, Math.round((queden / torn) * (0.7 + 0.6 * rnd()))));
      const k = Math.min(part, falten(save, id));
      quants[id] = k;
      queden -= k;
    }
    for (const id in quants) if (quants[id]) frags.push(dona(save, id, quants[id]));
    granats += queden * GRANATS[r];
  });
  return { frags, granats };
}

// Posa o treu un heroi de la Benedicció. Retorna si s'ha pogut
export function beneeix(save, id) {
  const i = save.beneits.indexOf(id);
  if (i >= 0) save.beneits.splice(i, 1);
  else if (save.beneits.length >= BENEDICCIO.max || !deRaresa(RARS.length - 1).includes(id)) return false;
  else save.beneits.push(id);
  return true;
}

// Fins a la 0.103 en calien els mateixos per a totes les rareses, 15 per obrir-ne un: qui ja en tenia no hi perd
const ABANS = 15;
export function normalitza(s, raw, num) {
  for (const id in HEROES) {
    const v = num(raw.frag && raw.frag[id]);
    const n = Math.min(raw.v >= 5 ? v : Math.ceil(v * (s.heroes.includes(id) ? PER_RAR[rarDe(id)] : obreDe(id) / ABANS)), falten(s, id));
    if (n) dona(s, id, n);
  }
  if (Array.isArray(raw.beneits)) for (const id of raw.beneits) if (HEROES[id] && !s.beneits.includes(id)) beneeix(s, id);
}
