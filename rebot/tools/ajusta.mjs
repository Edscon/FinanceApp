// ajusta.mjs — juga partides de L'Eixam amb herois de tota mena (nou, a mig fer, fet del tot), a tots els mapes i dificultats, i troba quantes se'n guanyen segons el poder
// de l'heroi i la duresa del lloc. És d'on surt PES, a economia-dades.mjs. Cada partida s'afegeix al fitxer: es pot fer a trossos.
// Ús: node tools/ajusta.mjs juga <fitxer> [partides] [llavor]   ·   node tools/ajusta.mjs mira <fitxer>
import { fork } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FONS } from '../web/js/eixam-dades.js';
import { HEROES } from '../web/js/data.js';
import { alEixam } from '../web/js/herois.js';
import { newSave, metaOf, repartides } from '../web/js/meta.js';
import * as EQUIP from '../web/js/equip.js';
import { SOLS } from '../web/js/mapes.js';
import { poderDe } from '../web/js/poder.js';
import { play } from './eixam-bot.mjs';
import { pesos } from './economia-dades.mjs';

const pas = (k) => (k * 48271) % 2147483647;
// Un heroi a l'atzar, de tan fet com diu f (0, acabat de començar; 1, al màxim)
function algu(seed, f, rnd) {
  const ids = Object.keys(HEROES);
  const save = newSave();
  let k = (seed * 7919 + 13) % 2147483647;
  const grau = Math.round(-1 + 9 * f + rnd() * 1.4 - 0.7);
  if (grau >= 0) EQUIP.omple(save, Math.min(EQUIP.ULTIM, grau), () => (k = pas(k)) / 2147483647, null, Math.round(60 * f * (0.7 + 0.6 * rnd())));
  save.mil = repartides(Math.round(80 * f * (0.7 + 0.6 * rnd())));
  return alEixam(ids[Math.floor(rnd() * ids.length)], Math.max(1, Math.round(1 + 9 * f * (0.6 + 0.6 * rnd()))), metaOf(save), grau >= 0 ? EQUIP.sumari(save) : null);
}
if (process.send) {
  process.on('message', ({ seed }) => {
    let k = (seed * 104729 + 7) % 2147483647;
    for (let i = 0; i < 5; i++) k = pas(k);
    const rnd = () => (k = pas(k)) / 2147483647;
    const nit = SOLS[Math.floor(rnd() * SOLS.length)];
    const grau = process.env.FONS ? 4 : Math.floor(rnd() * 5); // l'Abisme, el doble de vegades: és el que té més nivells (FONS=1: només l'Abisme)
    const fons = grau < 4 ? 0 : Math.round(FONS.max * rnd() ** 1.6);
    // Que l'heroi sigui, si fa no fa, del poder que cal: és on es veu on és la meitat
    const f = Math.min(1, Math.max(0, [0.02, 0.08, 0.16, 0.24, 0.3 + 0.6 * (fons / FONS.max) ** 0.6][grau] + (process.env.FONS ? 0.25 * rnd() : 0) + 0.05 * SOLS.indexOf(nit) * (grau < 4) + (rnd() - 0.5) * 0.24));
    const q = algu(seed, f, rnd);
    const { s } = play({ ...q, seed, grau: Math.min(3, grau), fons, nit, un: true, oberts: undefined }, { max: 900, reflexos: 0.2 + 0.15 * rnd(), farmeja: 0, mapes: 1 });
    process.send({ m: nit, g: Math.min(3, grau), n: fons, p: Math.round(poderDe(q)), w: s.phase === 'fi' ? 1 : 0 });
  });
} else if (process.argv[2] === 'juga') {
  const [, , , fitxer, n = 40, llavor = 1] = process.argv;
  let i = 0;
  await Promise.all(Array.from({ length: +process.env.FILS || 4 }, () => new Promise((fi) => {
    const k = fork(fileURLToPath(import.meta.url), [], { env: process.env });
    const seg = () => (i < +n ? k.send({ seed: +llavor + i++ }) : k.disconnect());
    k.on('message', (r) => { appendFileSync(fitxer, `${JSON.stringify(r)}\n`); seg(); });
    k.on('exit', (codi) => { if (codi) process.exitCode = 1; fi(); });
    seg();
  })));
} else {
  // Una sola corba en ese per a totes: el poder de l'heroi contra la vida dels enemics, el que treu cada cop i el que té de seu cada mapa
  const D = readFileSync(process.argv[3], 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [pesos(r.p, r.g, r.n, r.m), r.w]);
  const p = (b, v) => 1 / (1 + Math.exp(-v.reduce((a, q, i) => a + q * b[i], 0)));
  let b = [1.5, -0.8, -0.1, 0, 0, 0, 0, 0, 0];
  for (let it = 0; it < 20000; it++) {
    const d = b.map(() => 0);
    for (const [v, w] of D) { const e = w - p(b, v); v.forEach((q, i) => (d[i] += e * q)); }
    b = b.map((q, i) => q + (0.4 * (d[i] - (i > 3 ? 2 * q : 0))) / D.length);
  }
  console.log(`${D.length} partides. PES = [${b.map((q) => +q.toFixed(3)).join(', ')}]`);
  const L = D.map(([v, w]) => [p(b, v), w]).sort((x, y) => x[0] - y[0]);
  const k = Math.ceil(L.length / 6);
  const mitja = (T, i) => Math.round((100 * T.reduce((a, t) => a + t[i], 0)) / T.length);
  for (let i = 0; i < L.length; i += k) console.log(`  previst ${mitja(L.slice(i, i + k), 0)} %, jugant ${mitja(L.slice(i, i + k), 1)} %`);
}
