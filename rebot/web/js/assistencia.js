// assistencia.js — l'assistència: un premi cada dia que s'entra al joc, set per volta. Només dades i regles (sense DOM).
//
// Els set premis d'una volta surten a l'atzar, tots d'un cop, i es veuen des del primer dia. El primer porta sempre una clau i una peça d'equip, i el setè, un
// fragments d'un heroi rar o llegendari. Saltar-se un dia no fa perdre res: el següent és el que tocava. Recollit el setè, comença una altra volta.
import { rng } from './ink.js';
import { dona as donaMonedes } from './monedes.js';
import { deRaresa } from './herois.js';
import * as EQUIP from './equip.js';
import * as FRAG from './fragments.js';

export const DIES = 7;
// Què pot sortir del segon dia al sisè. pes: com de sovint; max: quants cops per volta. Els safirs són el que més surt, i els granats, el que menys
export const MENES = {
  safirs: { pes: 42, max: 3, de: [40, 60, 90] },
  clau: { pes: 26, max: 2, de: ['fusta', 'ferro', 'or'], pesos: [50, 38, 12] },
  equip: { pes: 24, max: 2, de: [0, 1, 2], pesos: [40, 48, 12] }, // el grau de la peça
  granats: { pes: 8, max: 1, de: [40, 60] },
};
// Els del primer dia: la clau i el grau de la peça que l'acompanya. A la primera volta de totes, una de més bona
const PRIMER = [{ clau: 'ferro', r: 1 }, { clau: 'fusta', r: 0 }];
export const RARESES = [[2, 70], [3, 30]]; // el setè dia: heroi rar o llegendari
const QUANTS = { 2: 3, 3: 1 }; // i quants fragments
export const PER_FRAGMENT = 60; // safirs, si aquell heroi ja és al màxim

const tria = (L, w, R) => {
  let k = R() * w.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < L.length - 1 && (k -= w[i]) >= 0) i++;
  return L[i];
};
const iguals = (L) => L.map(() => 1);

// Els set premis d'una volta: { safirs } | { granats } | { cofre } | { peca: { m, r } } | { cofre, peca } | { frag: heroi, n }
export function volta(llavor, n) {
  const R = rng((llavor * 97 + n * 7919 + 31) >>> 0);
  const peca = (r) => ({ m: EQUIP.PECA_IDS[Math.floor(R() * EQUIP.PECA_IDS.length)], r });
  const p = PRIMER[n ? 1 : 0];
  const out = [{ cofre: p.clau, peca: peca(p.r) }];
  const fets = {};
  let abans = null;
  while (out.length < DIES - 1) {
    // Mai dos dies seguits el mateix
    const L = Object.keys(MENES).filter((k) => k !== abans && (fets[k] || 0) < MENES[k].max);
    const k = tria(L, L.map((x) => MENES[x].pes), R);
    const q = tria(MENES[k].de, MENES[k].pesos || iguals(MENES[k].de), R);
    out.push(k === 'clau' ? { cofre: q } : k === 'equip' ? { peca: peca(q) } : { [k]: q });
    fets[k] = (fets[k] || 0) + 1;
    abans = k;
  }
  const r = tria(RARESES.map((x) => x[0]), RARESES.map((x) => x[1]), R);
  const H = deRaresa(r);
  out.push({ frag: H[Math.floor(R() * H.length)], n: QUANTS[r] });
  return out;
}

// save.assist = { dia: l'últim que se'n va recollir un, n: quants se n'han recollit, llavor: la dels premis d'aquesta partida }
export const buit = () => ({ dia: 0, n: 0, llavor: 1 + Math.floor(Math.random() * 1e6) });
export const premis = (save) => volta(save.assist.llavor, Math.floor(save.assist.n / DIES));
// Si l'últim és de més enllà de demà, el rellotge del mòbil anava avançat: no s'ha d'esperar fins aquell dia
export const aPunt = (save, dia) => dia > save.assist.dia || save.assist.dia > dia + 1;
// Com es veu avui: { premis, i: quin toca (o l'últim recollit), fets: quants se n'han recollit d'aquesta volta, ara: si es pot recollir }
export function estat(save, dia) {
  const ara = aPunt(save, dia);
  const { n, llavor } = save.assist;
  // Recollit el setè, la volta es veu plena fins l'endemà
  const plena = !ara && n > 0 && n % DIES === 0;
  const k = Math.floor((n - (plena ? 1 : 0)) / DIES);
  const fets = n - k * DIES;
  return { premis: volta(llavor, k), i: ara ? fets : fets - 1, fets, ara };
}
// Recull el d'avui. Retorna { premi, equip, frags, vestits }: el que cal per ensenyar-ho (vegeu `fet` a venda-panell.js), o null
export function recull(save, dia) {
  if (!aPunt(save, dia)) return null;
  const { cofre, peca, frag, n = 0, ...q } = premis(save)[save.assist.n % DIES];
  save.assist.dia = dia;
  save.assist.n++;
  const cap = frag && FRAG.falten(save, frag) < n;
  if (cap) q.safirs = (q.safirs || 0) + PER_FRAGMENT * n;
  return {
    premi: donaMonedes(save, { ...q, ...(cofre ? { cofre } : {}) }),
    equip: peca ? [EQUIP.guarda(save, EQUIP.nova(peca.m, peca.r))] : [],
    frags: frag && !cap ? [FRAG.dona(save, frag, n)] : [],
    vestits: [],
  };
}

export function normalitza(s, raw, num) {
  const q = raw.assist;
  if (q && typeof q === 'object') s.assist = { dia: num(q.dia), n: num(q.n), llavor: num(q.llavor) || s.assist.llavor };
  else if (raw.regal) s.assist.dia = num(raw.regal.day); // fins a la 0.102 hi havia el regal del dia
}
