// eixam-pujades.js — L'Eixam: les pujades de nivell amb raresa. Quins números té cada artefacte, què hi millora una targeta i com queden.
// Només dades i comptes: qui reparteix les targetes és eixam.js, i qui les dibuixa, eixam-panells.js.
//
// El nivell d'un artefacte no té sostre. Fins al 3 (a.lvl) en canvia la forma, que és la de les taules `q` i `st` d'eixam-dades.js; a.mes són els
// nivells que té de més. A part, amb les targetes li milloren uns quants números: a.m[id][k] és tot el que li han millorat fins ara.
// La raresa de la targeta (les mateixes quatre que les troballes) diu quants números milloren i quant.
import { ARTEFACTES, RECEPTES } from './eixam-dades.js';
import { RARESES } from './eixam-troballes.js';
import { efecte, pica, PRESSA } from './eixam-fosos.js';

// pes: com surten de sovint les rareses. n: quants números milloren amb cada una, i k: per quant es multiplica el pas de cada número.
// rodo: cada quants nivells hi ha, com a mínim, una targeta poc comuna i una de rara. toc: el que pica de més un artefacte, només de tocar, per
// cada nivell passat el 3. creix: al primer nivell, cada raresa surt només aquesta part del que li toca, i al nivell `ple` ja surt tot: les pujades comencen
// modestes i es tornen grosses a mesura que s'avança.
// fita: passat el 3, cada quants nivells la pujada d'un artefacte val més, i quantes vegades: fa que surti a compte pujar-ne uns quants molt, i no tots una mica.
export const PUJA = { pes: [60, 26, 11, 3], n: [1, 2, 2, 3], k: [1, 1, 1.5, 2], rodo: [5, 10], toc: 0.15, creix: [1, 0.4, 0.1, 0], ple: 16, fita: [3, 2] };

// Cada número: [el que millora amb una targeta comuna, fins on pot arribar en total, des de quina raresa surt].
// El mal, l'abast i les estones creixen en part (0.2: un 20 % més); els segons entre atac i atac, igual, però de pressa; els enters se sumen.
// Els que comencen per + són del que un talismà canvia de l'heroi (`st`).
const PAS = {
  dmg: [0.2, 99], cd: [0.12, 2], r: [0.1, 0.8], ample: [0.12, 1], T: [0.15, 1], touch: [0.2, 99],
  n: [1, 4, 2], salts: [2, 16], pierce: [1, 6],
  '+cad': [0.04, 0.8], '+dmg': [0.05, 99], '+area': [0.05, 0.6], '+touch': [0.2, 99], '+knock': [0.1, 2], '+thorns': [0.15, 99], '+maxHp': [1, 99],
  '+regen': [0.12, 2], '+loot': [0.12, 2], '+xp': [0.05, 1], '+heat': [0.08, 99], '+first': [0.28, 99], '+lluny': [0.07, 99], '+spd': [0.02, 0.2], '+mag': [0.25, 3], '+crit': [0.025, 99], '+gel': [0.1, 2], '+arm': [0.03, 0.2], '+llarg': [0.12, 1.5], '+sort': [0.1, 1], '+or': [0.06, 1],
};
// Els números que poden millorar de cada artefacte (k) i, si no són els de sempre, amb quin pas. u: el nom del que en porta uns quants (n)
export const MILLORES = {
  orbes: { k: ['dmg', 'n', 'r'], u: 'Orbes', n: [1, 6, 1], r: [0.08, 0.6] },
  espurna: { k: ['dmg', 'cd', 'salts', 'n'], u: 'Llampecs' },
  baldufa: { k: ['dmg', 'cd', 'salts', 'n'], u: 'Baldufes' },
  polvora: { k: ['dmg', 'cd', 'r', 'n'], u: 'Barrils' },
  tro: { k: ['dmg', 'cd', 'r'], r: [0.08, 0.6] },
  martell: { k: ['dmg', 'cd', 'r'] },
  escut: { k: ['touch', 'cd'] },
  tall: { k: ['dmg', 'cd', 'r', 'n'], u: 'Talls', n: [1, 3, 2], r: [0.08, 0.6] },
  oli: { k: ['dmg', 'cd', 'r'] },
  fona: { k: ['dmg', 'cd', 'n', 'pierce'], u: 'Pedres', n: [2, 16] },
  cometa: { k: ['dmg', 'cd', 'r', 'n'], u: 'Estels' },
  ganivet: { k: ['dmg', 'cd', 'n', 'pierce'], u: 'Ganivets', n: [1, 8, 1] },
  fantasma: { k: ['dmg', 'cd', 'n'], u: 'Esperits' },
  rusc: { k: ['dmg', 'cd', 'n'], u: 'Abelles', n: [2, 14, 1] },
  oliba: { k: ['dmg', 'cd', 'r', 'n'], u: 'Òlibes' },
  encenser: { k: ['dmg', 'r'], r: [0.08, 0.6] },
  carambell: { k: ['dmg', 'cd', 'r', 'n'], u: 'Puntes', n: [1, 7, 1] },
  destral: { k: ['dmg', 'cd', 'n'], u: 'Destrals', n: [1, 5, 1] },
  gola: { k: ['dmg', 'cd', 'r', 'n'], u: 'Calaveres', n: [1, 3, 2], r: [0.08, 0.6] },
  ballesta: { k: ['dmg', 'cd', 'pierce', 'n'], u: 'Ballestes', n: [1, 4, 2] },
  pou: { k: ['dmg', 'cd', 'r', 'n'], u: 'Pous', n: [1, 3, 2], r: [0.08, 0.6] },
  ninot: { k: ['dmg', 'cd', 'r', 'n'], u: 'Ninots', n: [1, 3, 2] },
  rellotge: { k: ['cd', 'T', 'r'], r: [0.08, 0.3] },
  molla: { k: ['+cad'] },
  guant: { k: ['+touch', '+knock'] },
  espines: { k: ['+thorns'] },
  cor: { k: ['+maxHp'] },
  bena: { k: ['+regen'] },
  pedra: { k: ['+dmg'] },
  bossa: { k: ['+xp'] },
  pic: { k: ['+loot'] },
  esquitx: { k: ['+area'] },
  ratxa: { k: ['+heat'] },
  emboscada: { k: ['+first'] },
  botes: { k: ['+spd'] },
  mussol: { k: ['+lluny', '+mag'] },
  trevol: { k: ['+crit'] },
  bessona: { k: ['+cad'] },
  malla: { k: ['+arm'] },
  metxa: { k: ['+llarg'] },
  pota: { k: ['+sort', '+or'] },
  constellacio: { k: ['dmg', 'n', 'r'], u: 'Orbes', n: [1, 5, 1], r: [0.08, 0.5] },
  perpetu: { k: ['dmg', 'n', '+cad'], u: 'Baldufes', n: [1, 6, 1] },
  volca: { k: ['dmg', 'cd', 'n', 'r'], u: 'Bombes', n: [2, 14] },
  puny: { k: ['dmg', 'cd', 'r'] },
  cuirassa: { k: ['dmg', 'cd', 'r', '+thorns'] },
  batec: { k: ['dmg', 'cd', 'r'], r: [0.08, 0.6] },
  fil: { k: ['dmg', 'cd', 'ample', '+dmg'] },
  tresor: { k: ['dmg', 'pierce', '+xp'] },
  vendaval: { k: ['dmg', 'n', 'r'], u: 'Remolins', n: [1, 4, 1] },
  pluja: { k: ['dmg', 'cd', 'r'] },
  carnisser: { k: ['dmg', 'cd', 'n'], u: 'Ganivets', n: [2, 14] },
  ombra: { k: ['dmg', 'cd'], cd: [0.12, 1] },
  reina: { k: ['dmg', 'cd', 'n'], u: 'Abelles', n: [2, 14] },
  cacera: { k: ['dmg', 'cd', 'r', 'n'], u: 'Òlibes', n: [1, 4, 1] },
  processo: { k: ['dmg', 'n', 'r'], u: 'Encaputxats', n: [1, 4, 1] },
  hivern: { k: ['dmg', 'cd', 'T', 'r'], r: [0.08, 0.35] },
};
export const pasDe = (id, k) => MILLORES[id][k] || PAS[k];
const ENTER = { n: 1, salts: 1, pierce: 1, max: 1, '+maxHp': 1 };
const defOf = (id) => ARTEFACTES[id] || RECEPTES[id];
const al = (v, lvl) => (Array.isArray(v) ? v[lvl - 1] : v);

// El nivell que es llegeix
export const nivell = (a) => a.lvl + (a.mes || 0);
// Si amb aquesta targeta l'artefacte arriba a un nivell dels que valen més (6, 9, 12…)
export const esFita = (o) => o.mes > 0 && nivell(o) % PUJA.fita[0] === 0;

// ---------- Com queden els números ----------

// Els que van amb un altre: el fil de la Constel·lació i el toc de la Cuirassa, amb el mal; les abelles que hi caben, amb les que en surten
const AMB = { fil: 'dmg', touch: 'dmg', max: 'n' };
const efectiu = (k, v, m) => (!m ? v : ENTER[k] ? v + m : k === 'cd' ? v / (1 + m) : v * (1 + m));
// La taula d'un artefacte amb tot el que li ha millorat, amb la mateixa forma que la seva `q`. Si pot portar-ne uns quants i la taula no ho diu, en porta un.
export function taula(id, lvl, m) {
  const { q } = defOf(id);
  if (!q) return null;
  const M = MILLORES[id];
  const out = {};
  for (const k in q) {
    const u = m && m[M.k.includes(k) ? k : AMB[k]];
    if (!Array.isArray(q[k])) out[k] = efectiu(k, q[k], u);
    else {
      out[k] = [...q[k]];
      out[k][lvl - 1] = efectiu(k, q[k][lvl - 1], u);
    }
  }
  if (q.n === undefined && M.k.includes('n')) out.n = 1 + ((m && m.n) || 0);
  return out;
}
// El que un artefacte canvia de l'heroi en un camp de `st`. Als que compten cada quants segons o cada quants morts, menys és millor
export function canvia(id, k, lvl, m) {
  const v = al(defOf(id).st[k], lvl);
  const u = (m && m[`+${k}`]) || 0;
  return k === 'regen' || k === 'loot' ? v / (1 + u) : k === 'thorns' ? v * (1 + u) : v + u;
}

// ---------- Les targetes ----------

// Quina raresa surt, amb la sort que es porta. r: d'on ve l'atzar. min: la que ha de ser com a mínim
export function raresa(s, r, min = 0) {
  const luck = s.st.sort + 0.12 * s.sort;
  const a = Math.min(1, (s.level - 1) / (PUJA.ple - 1));
  const w = PUJA.pes.map((p, i) => (i < min ? 0 : p * (1 + RARESES[i].sort * luck) * (PUJA.creix[i] + (1 - PUJA.creix[i]) * a)));
  let k = r() * w.reduce((a, b) => a + b, 0);
  let q = min;
  while (q < 3 && (k -= w[q]) > 0) q++;
  return q;
}
// Els números que encara poden pujar amb una targeta d'aquesta raresa
function lliures(a, rar) {
  const L = [];
  for (const id of a.ids) {
    const t = (a.m && a.m[id]) || {};
    for (const k of MILLORES[id].k) {
      const [pas, max, des = 0] = pasDe(id, k);
      const queda = max - (t[k] || 0);
      if (rar >= des && queda > 1e-9) L.push({ id, k, pas, queda, w: k === 'dmg' ? 1.6 : 1 });
    }
  }
  return L;
}
export const potMillorar = (a) => lliures(a, 0).length > 0;
// El que millora una targeta: { id: { k: quant } }. mes: quantes vegades val (vegeu PUJA.fita). Si l'artefacte té menys números que els que tocarien, el que en sobra va als que té.
export function millora(a, rar, r, mes = 1) {
  const L = lliures(a, rar);
  const n = Math.min(PUJA.n[rar], L.length);
  const u = (mes * PUJA.n[rar] * PUJA.k[rar]) / n;
  const out = {};
  for (let i = 0; i < n; i++) {
    let k = r() * L.reduce((t, o) => t + o.w, 0);
    let j = 0;
    while (j < L.length - 1 && (k -= L[j].w) > 0) j++;
    const [o] = L.splice(j, 1);
    const v = ENTER[o.k] ? Math.max(1, Math.round(o.pas * u)) : o.pas * u;
    (out[o.id] || (out[o.id] = {}))[o.k] = Math.min(v, o.queda);
  }
  return out;
}
export function suma(a, m) {
  if (!m) return;
  if (!a.m) a.m = {};
  for (const id in m) {
    const t = a.m[id] || (a.m[id] = {});
    for (const k in m[id]) t[k] = (t[k] || 0) + m[id][k];
  }
}
// El que es queda una fusió de tot el que havien millorat els dos artefactes: el que ella també té, igual; la resta, en mal
export function hereta(own, L) {
  if (!own) return Object.assign({}, ...L.map((a) => a.m));
  const t = {};
  const M = MILLORES[own].k;
  for (const a of L) {
    for (const id in a.m) {
      for (const k in a.m[id]) {
        const u = a.m[id][k] / pasDe(id, k)[0];
        const on = M.includes(k) ? k : 'dmg';
        t[on] = (t[on] || 0) + u * pasDe(own, on)[0];
      }
    }
  }
  for (const k in t) t[k] = Math.min(pasDe(own, k)[1], ENTER[k] ? Math.round(t[k]) : t[k]);
  return { [own]: t };
}

// ---------- El que se'n llegeix ----------

const ORDRE = ['n', 'dmg', 'touch', 'cd', 'salts', 'pierce', 'r', 'ample', 'T', 'stun', 'gel', 'fred'];
const AMPLE = { r: 1, ample: 1 };
// Els números d'un artefacte tal com són ara a la partida, amb la força de l'heroi i els talismans que porta: { k: valor }. ids: els de l'artefacte fos on és, si ho és;
// allà no pica el mateix: el que hi posa la forma va més fort i més de pressa, i l'altre té les xifres del seu efecte
export function numeros(s, id, lvl, m, ids = [id]) {
  const d = defOf(id);
  let q = taula(id, lvl, m);
  const fos = ids.length > 1 && !d.tal;
  const forma = fos && ids[0] === id;
  if (fos && !forma) q = efecte(id, q);
  const f = forma ? pica(ids) : 1;
  const p = forma && !defOf(ids[1]).tal ? PRESSA[id] || 1 : 1;
  const out = {};
  if (q) {
    for (const k of ORDRE) {
      const v = al(q[k], lvl);
      if (v === undefined) continue;
      out[k] = k === 'dmg' ? v * f * s.power * s.st.dmg : k === 'cd' ? v / (s.st.cad * p) : AMPLE[k] ? v * s.st.area : k === 'n' ? v + s.st.mes : v;
    }
  }
  for (const k in d.st) out[`+${k}`] = canvia(id, k, lvl, m);
  return out;
}
// Què canvia amb una targeta: [{ id, k, abans, ara }]. a: l'artefacte que ja es porta, si és el cas; si no, es compara amb el mateix a nivell 1
export function canvis(s, a, o) {
  const out = [];
  for (const id of a ? a.ids : [o.id]) {
    const m0 = a && a.m && a.m[id];
    const m1 = { ...m0 };
    const d = o.m && o.m[id];
    for (const k in d) m1[k] = (m1[k] || 0) + d[k];
    const A = numeros(s, id, a ? a.lvl : 1, m0, a ? a.ids : [id]);
    const B = numeros(s, id, o.lvl, m1, a ? a.ids : [id]);
    for (const k in B) if (Math.abs(A[k] - B[k]) > 1e-6) out.push({ id, k, abans: A[k], ara: B[k] });
  }
  return out;
}
