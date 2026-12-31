// corba.mjs — la dificultat de L'Eixam tal com es troba qui juga: cada mapa i cada grau en l'ordre en què s'obren, amb el que es porta de debò quan s'hi
// arriba (l'heroi, les millores i l'equip que surten d'economia.mjs per a qui no paga). Serveix per veure si puja suau o si hi ha algun salt.
// Ús: node tools/corba.mjs [partides per pas] [quins passos: 1-7, o 1,4,6]
//   REFLEXOS=0.35 (el segon que triga a reaccionar: 0.2, algú de bo; 0.35, qui comença)  HEROIS=fanaler,roc  LLAVOR=900  FILS=4  VARIANT='{"UN.ordre.cementiri.0.0":0.2}'
//   MES=1 (per quantes vegades més de millores i d'equip que el que tocaria: per saber si pujar es nota; 0, sense res)
// Diu: les que s'acaben; on cauen (rellotge o cap); els mitjos cors que s'hi perden, en total, a cada terç del rellotge i amb el cap; el que dura el cap; i els cops que calen per tombar un enemic normal, al principi, al
// mig i al final del rellotge, i els segons que triga a caure un minicap.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as DADES from '../web/js/eixam-dades.js';
import * as TROB from '../web/js/eixam-troballes.js';
import { alEixam } from '../web/js/herois.js';
import { newSave, metaOf, repartides } from '../web/js/meta.js';
import * as EQUIP from '../web/js/equip.js';
import { play } from './eixam-bot.mjs';

const ENV = process.env;
const { FOES, GRAUS, dura } = DADES;
// [mapa, grau, nivell de l'heroi, millores, grau de l'equip (-1: cap), nivell de l'equip, quantes peces porta (si no es diu, totes sis)]. Surt d'economia.mjs, amb
// ARRIBA=1: l'ordre en què hi arriba qui no paga, i amb què. Si canvia el que es demana per obrir un mapa, o l'economia, s'ha de tornar a treure d'allà
export const PASSOS = [
  ['cementiri', 0, 1, 0, -1, 0], ['panta', 0, 1, 1, 1, 0, 2],
  ['cementiri', 1, 1, 2, 1, 1, 4], ['panta', 1, 1, 4, 2, 3], ['cementiri', 2, 2, 4, 3, 4], ['panta', 2, 2, 4, 3, 5], ['cementiri', 3, 2, 4, 3, 6],
  ['farga', 0, 2, 5, 3, 6], ['farga', 1, 2, 5, 3, 7], ['farga', 2, 2, 6, 3, 7],
  ['vila', 0, 2, 6, 3, 7], ['vila', 1, 2, 6, 3, 8], ['vila', 2, 2, 6, 3, 8],
  ['geoda', 0, 2, 6, 4, 9], ['geoda', 1, 2, 6, 4, 9], ['panta', 3, 3, 7, 4, 10], ['geoda', 2, 3, 8, 4, 13],
  ['farga', 3, 4, 11, 5, 17], ['vila', 3, 4, 13, 6, 18], ['geoda', 3, 4, 15, 6, 20],
];

function canvia(quins) {
  for (const [cami, v] of Object.entries(quins)) {
    const p = cami.split('.');
    const k = p.pop();
    const o = p.reduce((q, c) => q[c], { ...DADES, ...TROB });
    const per = typeof v === 'string' && v[0] === '*' ? +v.slice(1) : 0;
    if (Array.isArray(o[k]) && !per) o[k].splice(0, o[k].length, ...v);
    else if (Array.isArray(o[k])) o[k].forEach((x, i) => typeof x === 'number' && (o[k][i] = x * per));
    else o[k] = per ? o[k] * per : v;
  }
}
function equipament(seed, r, l, peces = 6) {
  if (r < 0) return null;
  const save = newSave();
  let k = (seed * 7919 + 13) % 2147483647;
  EQUIP.omple(save, r, () => (k = (k * 48271) % 2147483647) / 2147483647, null, l);
  EQUIP.LLOC_IDS.slice(peces).forEach((lloc) => EQUIP.treu(save, lloc));
  return EQUIP.sumari(save);
}
const mes = ENV.MES === undefined ? 1 : +ENV.MES;

if (process.send) {
  canvia(JSON.parse(ENV.VARIANT || '{}'));
  process.on('message', ({ p, hero, seed }) => {
    const [mapa, grau, nivell, mil, er, el, peces] = PASSOS[p];
    const cops = [[0, 0], [0, 0], [0, 0]]; // a cada terç: enemics vençuts i cops que han calgut
    const M = new Map();
    const minis = [];
    const quan = [0, 0, 0, 0]; // els mitjos cors que s'hi perden a cada terç del rellotge, i amb el cap
    let hp = null, perduts = 0, tcap = 0;
    const { s, log } = play({
      ...alEixam(hero, nivell, metaOf({ ...newSave(), mil: repartides(Math.round(mil * mes)) }), mes ? equipament(seed, er, Math.round(el * mes), peces) : null),
      seed, grau, nit: mapa, un: true, oberts: undefined,
    }, {
      max: 900, reflexos: +ENV.REFLEXOS || 0.35, farmeja: 0, mapes: 1,
      onStep: (s) => {
        const h = s.hero;
        if (hp != null && h.hp < hp) {
          perduts += hp - h.hp;
          quan[s.tm >= dura(s) ? 3 : Math.min(2, Math.floor((3 * s.tm) / dura(s)))] += hp - h.hp;
        }
        hp = h.hp;
        if (s.boss && !s.portal) tcap += 1 / 60;
        const ara = new Set(s.foes);
        const q = cops[Math.min(2, Math.floor((3 * s.tm) / dura(s)))];
        for (const [e, m] of M) if (!ara.has(e)) {
          M.delete(e);
          if (!m.n) continue; // se n'ha anat sense que el toqués ningú
          if (m.mini) minis.push(s.t - m.t);
          else if (!m.fort) { q[0]++; q[1] += m.n; }
        }
        for (const e of s.foes) {
          if (e.boss || e.calm) continue;
          let m = M.get(e);
          if (!m) M.set(e, (m = { hp: e.maxHp, n: 0, t: 0, mini: !!FOES[e.type].mini, fort: !!(FOES[e.type].fort || FOES[e.type].elit || e.elit) }));
          if (e.hp < m.hp) { m.n++; if (!m.t) m.t = s.t; }
          m.hp = e.hp;
        }
      },
    });
    const cop = log.hurt[log.hurt.length - 1];
    process.send({ p, be: s.phase === 'fi', cap: !!s.boss || s.tm >= dura(s), tm: s.tm, cops, minis, perduts, quan, tcap, nivell: s.level, qui: cop ? cop[1] : '', max: s.hero.maxHp });
  });
} else {
  const n = +process.argv[2] || 8;
  const quins = process.argv[3] ? process.argv[3].split(',').flatMap((x) => { const [a, b = a] = x.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i - 1); }) : PASSOS.map((_, i) => i);
  const herois = (ENV.HEROIS || 'fanaler,arlequi,fanaler,roc').split(',');
  const feina = [];
  for (let i = 0; i < n; i++) for (const p of quins) feina.push({ p, hero: herois[i % herois.length], seed: (+ENV.LLAVOR || 900) + i * 31 + p });
  const R = [];
  await Promise.all(Array.from({ length: +ENV.FILS || 4 }, () => new Promise((fi) => {
    const k = fork(fileURLToPath(import.meta.url), [], { env: ENV });
    const seg = () => (feina.length ? k.send(feina.shift()) : k.disconnect());
    k.on('message', (r) => { R.push(r); seg(); });
    k.on('exit', (codi) => { if (codi) process.exitCode = 1; fi(); });
    seg();
  })));
  const mig = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
  console.log('pas  mapa       grau     acaben  cauen (rellotge/cap)  perduts/que té  (cada terç i amb el cap)  cap (s)  cops per enemic      minicap (s)  nivell  qui');
  for (const p of quins) {
    const L = R.filter((r) => r.p === p);
    const be = L.filter((r) => r.be);
    const c = [0, 1, 2].map((i) => { const [a, b] = L.reduce(([a, b], r) => [a + r.cops[i][0], b + r.cops[i][1]], [0, 0]); return a ? (b / a).toFixed(1) : '-'; });
    const qui = {};
    for (const r of L) if (!r.be) qui[r.qui] = (qui[r.qui] || 0) + 1;
    console.log(`${String(p + 1).padStart(2)}   ${PASSOS[p][0].padEnd(10)} ${GRAUS[PASSOS[p][1]].id.padEnd(8)} ${String(Math.round((100 * be.length) / L.length)).padStart(4)} %   ${String(L.filter((r) => !r.be && !r.cap).length).padStart(3)} / ${String(L.filter((r) => !r.be && r.cap).length).padEnd(3)}  de ${String(L.length).padEnd(4)}     ${mig(L.map((r) => r.perduts)).toFixed(1).padStart(5)} / ${mig(L.map((r) => r.max)).toFixed(0).padEnd(4)} ${[0, 1, 2, 3].map((i) => mig(L.map((r) => r.quan[i])).toFixed(1)).join(' ').padEnd(18)}  ${mig(be.map((r) => r.tcap)).toFixed(0).padStart(4)}    ${c.join(' · ').padEnd(18)}  ${mig(L.flatMap((r) => r.minis)).toFixed(0).padStart(4)}        ${mig(L.map((r) => r.nivell)).toFixed(0).padStart(3)}   ${Object.entries(qui).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  }
}
