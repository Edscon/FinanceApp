// quiet.mjs — els primers minuts de L'Eixam i els minicaps, tal com els troba qui juga a cada pas (vegeu corba-dades.mjs).
//   1. Si surt a compte quedar-se quiet: juga bé fins a un segon del rellotge i, llavors, deixa anar el mòbil `ESTONA` segons. Diu quanta gent hi ha a la vista,
//      quants en té a tocar i quants mitjos cors hi perd.
//   2. El que aguanta cada minicap, des que es toca per primer cop fins que cau, segons quin és (el primer, el segon…), i els cops que encerta.
// Ús: node tools/quiet.mjs [partides per pas] [quins passos: 1-7, o 1,4,6]
//   MOMENTS=20,45,70,95,120,150,180  ESTONA=20  FINS=540 (fins a quin segon es juga, per als minicaps; 0, només la part 1)  i, com a corba.mjs, REFLEXOS, JUGADOR=fluix, HEROIS, LLAVOR, FILS i VARIANT
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as DADES from '../web/js/eixam-dades.js';
import * as TROB from '../web/js/eixam-troballes.js';
import { alEixam } from '../web/js/herois.js';
import { newSave, metaOf, repartides } from '../web/js/meta.js';
import * as X from '../web/js/eixam.js';
import { play, triaArtefacte } from './eixam-bot.mjs';
import { PASSOS, equipament, canvia } from './corba-dades.mjs';

const ENV = process.env;
const { FOES, GRAUS } = DADES;
const ESTONA = +ENV.ESTONA || 20;
const MOMENTS = (ENV.MOMENTS || '20,45,70,95,120,150,180').split(',').map(Number);
const FINS = ENV.FINS === undefined ? 540 : +ENV.FINS;
// JUGADOR=fluix: qui agafa la primera carta que troba i triga més a reaccionar. Pica molt menys, i és qui troba els minicaps eterns
const FLUIX = ENV.JUGADOR === 'fluix';
const tria = FLUIX ? (s, L) => L[Math.floor(s.t * 7919) % L.length] : triaArtefacte;

if (process.send) {
  canvia({ ...DADES, ...TROB }, JSON.parse(ENV.VARIANT || '{}'));
  const partida = ([mapa, grau, nivell, mil, er, el, peces], hero, seed) => ({ ...alEixam(hero, nivell, metaOf({ ...newSave(), mil: repartides(mil) }), equipament(seed, er, el, peces)), seed, grau, nit: mapa, un: true, oberts: undefined });
  const reflexos = +ENV.REFLEXOS || (FLUIX ? 0.6 : 0.35);
  process.on('message', ({ p, hero, seed }) => {
    const o = partida(PASSOS[p], hero, seed);
    const quiet = MOMENTS.map((t0) => {
      let s0 = null;
      play(o, { tria, max: 900, reflexos, farmeja: 0, mapes: 1, onStep: (s) => { s0 = s; if (s.tm >= t0) s.phase = 'prou'; } });
      if (!s0 || s0.phase !== 'prou') return null;
      const s = s0;
      s.phase = 'joc';
      const [nivell, cofres, morts] = [s.level, s.tro.nMapa, s.kills];
      let perd = 0, vista = 0, tocar = 0, n = 0, primer = null;
      const t = s.t;
      while (s.t - t < ESTONA && s.phase === 'joc') {
        const abans = s.hero.hp;
        X.step(s, { x: 0, y: 0 });
        s.events.length = 0;
        while (s.pending > 0) X.take(s, tria(s, X.offers(s)));
        if (s.hero.hp < abans) { perd += abans - s.hero.hp; primer ??= s.t - t; }
        n++;
        for (const e of s.foes) {
          const [a, b] = [Math.abs(e.x - s.hero.x), Math.abs(e.y - s.hero.y)];
          if (e.calm || a > s.view[0] || b > s.view[1]) continue;
          vista++;
          if (a * a + b * b < 40 * 40) tocar++;
        }
      }
      return { perd, vista: vista / n, tocar: tocar / n, primer, mort: s.phase === 'mort', max: s.hero.maxHp, nivell, cofres, morts };
    });
    const minis = [];
    if (FINS) {
      const M = new Map();
      let vistos = 0;
      play(o, {
        tria, max: 900, reflexos, farmeja: 0, mapes: 1,
        onStep: (s) => {
          for (const e of s.foes) if (FOES[e.type].mini && !M.has(e.id)) M.set(e.id, { e, i: vistos++, surt: s.tm, t: 0, hp: e.hp });
          for (const [, m] of M) {
            if (!m.t && m.e.hp < m.hp) m.t = s.t;
            if (!m.fi && (m.e.dead || m.e.hp <= 0)) { m.fi = s.t; minis.push({ i: m.i, surt: m.surt, dura: m.fi - m.t, cops: m.cops || 0 }); }
          }
          if (s.tm >= FINS) { for (const [, m] of M) if (!m.fi && m.t) minis.push({ i: m.i, surt: m.surt, viu: s.t - m.t, cops: m.cops || 0 }); s.phase = 'prou'; }
        },
        onEvent: (e, s) => { if (e.t === 'mal') for (const [, m] of M) if (!m.fi && FOES[m.e.type].ai && e.from === m.e.type) m.cops = (m.cops || 0) + 1; },
      });
    }
    process.send({ p, quiet, minis });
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
  const nom = (p) => `${String(p + 1).padStart(2)}  ${PASSOS[p][0].padEnd(10)}${GRAUS[PASSOS[p][1]].id.padEnd(8)}`;
  console.log(`Quiet ${ESTONA} s des del segon…  (a la vista / a tocar · mitjos cors que perd de cada que en té · quantes vegades no li passa res)`);
  for (const p of quins) {
    const L = R.filter((r) => r.p === p);
    console.log(nom(p) + MOMENTS.map((t, i) => {
      const Q = L.map((r) => r.quiet[i]).filter(Boolean);
      return Q.length ? `${String(t).padStart(4)}: ${mig(Q.map((q) => q.vista)).toFixed(0).padStart(2)}/${mig(Q.map((q) => q.tocar)).toFixed(0).padStart(2)} · ${mig(Q.map((q) => q.perd)).toFixed(1).padStart(4)}/${mig(Q.map((q) => q.max)).toFixed(0)} · ${String(Math.round((100 * Q.filter((q) => !q.perd).length) / Q.length)).padStart(3)} %` : `${String(t).padStart(4)}: -`;
    }).join('  |'));
  }
  console.log('\nNivell · cofres oberts · enemics vençuts, en arribar a cada moment');
  for (const p of quins) {
    const L = R.filter((r) => r.p === p);
    console.log(nom(p) + MOMENTS.map((t, i) => {
      const Q = L.map((r) => r.quiet[i]).filter(Boolean);
      return `${String(t).padStart(4)}: ${mig(Q.map((q) => q.nivell)).toFixed(1).padStart(4)} · ${mig(Q.map((q) => q.cofres)).toFixed(1)} · ${mig(Q.map((q) => q.morts)).toFixed(0).padStart(4)}`;
    }).join('  |'));
  }
  if (FINS) {
    console.log('\nEl que aguanta cada minicap, en segons (els que no cauen mentre dura el rellotge) [cops que encerta]');
    for (const p of quins) {
      const L = R.filter((r) => r.p === p).flatMap((r) => r.minis);
      console.log(nom(p) + [0, 1, 2, 3, 4, 5].map((i) => {
        const Q = L.filter((m) => m.i === i);
        const B = Q.filter((m) => m.dura != null);
        const V = Q.length - B.length;
        return Q.length ? `  ${i + 1}r ${mig(Q.map((m) => m.surt)).toFixed(0)}": ${mig(B.map((m) => m.dura)).toFixed(0).padStart(3)}${V ? ` (${V} de ${Q.length})` : ''} [${mig(Q.map((m) => m.cops)).toFixed(1)}]` : '';
      }).join(' '));
    }
  }
}
