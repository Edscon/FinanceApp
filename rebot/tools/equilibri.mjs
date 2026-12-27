// Mesura l'equilibri del joc amb bots, sense navegador: percentatge de victòries segons l'habilitat,
// l'heroi i les millores, i quantes partides calen per guanyar i per comprar-ho tot.
// Ús: node tools/equilibri.mjs [partides per cas] [carreres] [llavor]
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { playRun } from './partida.mjs';
import * as META from '../web/js/meta.js';
import { addChest, openChest, COFRE_IDS } from '../web/js/cofres.js';
import { rng } from '../web/js/ink.js';
import { HEROES, ENEMIES } from '../web/js/data.js';
import { ZONES, DUNGEONS, RULES } from '../web/js/run.js';

// Jugadors de referència. Tots són prudents (`steady` a partida.mjs): es queden els llançaments que surten bé encara que
// la mà tremoli una mica. L'habilitat (0..1) diu quants llançaments miren abans de triar i com els tremola la mà.
export const PLAYERS = { novell: 0.2, mitjà: 0.5, bo: 0.8 };

// Un desat amb totes les millores a una part del màxim (0..1)
export function saveAt(frac) {
  const save = META.newSave();
  for (const u of META.UPGRADES) {
    const n = Math.round(u.cost.length * frac);
    if (n) save.up[u.id] = n;
  }
  return save;
}

// Què compra un jugador amb les espurnes que té: primer el més barat, i els herois quan s'ho pot permetre
function spend(save) {
  for (let guard = 0; guard < 80; guard++) {
    const opts = [];
    for (const u of META.UPGRADES) {
      const c = META.costOf(save, u.id);
      if (c !== null) opts.push({ c, buy: () => META.buyUpgrade(save, u.id) });
    }
    for (const id of META.HERO_IDS) if (!save.heroes.includes(id)) opts.push({ c: HEROES[id].cost, buy: () => META.buyHero(save, id) });
    opts.sort((a, b) => a.c - b.c);
    if (!opts.length || opts[0].c > save.sparks) return opts.length === 0;
    opts[0].buy();
  }
  return false;
}

// Una carrera: partides seguides comprant millores i passant al calabós (i a la dificultat) següent a cada victòria
function career(seed, skill, cap = 60, steady = false) {
  const save = META.newSave();
  const out = { firstWin: 0, winMin: 0, all: 0, allMin: 0, max: 0, first: 0, runs: cap, wins: 0, first10: 0, level: 0, top: 0, trace: [] }; // trace: nivell de l'heroi a les partides 3, 5, 10 i 20
  // Ordre: cada calabós tal com és i, després, les versions fosques
  const places = DUNGEONS.map((d, dungeon) => dungeon).filter((i) => !DUNGEONS[i].at);
  const steps = [0, 1, 2, 3].flatMap((level) => places.map((dungeon) => ({ dungeon, level })));
  let at = 0;
  let min = 0; // minuts jugats, comptant dos segons per apuntar cada llançament
  const chance = rng(seed * 31 + 5);
  for (let i = 1; i <= cap; i++) {
    const r = playRun(seed * 1000 + i, skill, null, { hero: save.hero, meta: META.metaOf(save), first: !out.top, ...steps[at], hl: META.heroLevel(save, save.hero).level, gentle: i === 1, steady });
    min += r.ritme.reduce((a, x) => a + x.t + x.turns * 2, 0) / 60;
    if (save.gifts > 0) save.gifts--;
    save.sparks += r.sparks;
    save.granats += r.granats;
    for (const id of r.chests) addChest(save, id);
    for (const id of COFRE_IDS) while (openChest(save, id, chance));
    while (META.levelUp(save, save.hero));
    if ([3, 5, 10, 20].includes(i)) out.trace.push(META.heroLevel(save, save.hero).level);
    if (i === 1) out.first = r.zone * 6 + r.step;
    if (!out.max && META.heroLevel(save, save.hero).level >= 10) out.max = i;
    if (r.won) {
      out.wins++;
      if (!out.firstWin) Object.assign(out, { firstWin: i, winMin: min });
      if (at === steps.length - 1 && !out.top) out.top = i;
      at = Math.min(steps.length - 1, at + 1);
    }
    if (i <= 10) out.first10 += r.sparks;
    if (spend(save) && !out.all) Object.assign(out, { all: i, allMin: min });
  }
  out.level = at;
  return out;
}

// Canvis de prova sobre les dades del joc, per comparar variants sense tocar el codi:
// { heroes: { roc: { hp: 6 } }, enemies: { rata: { hp: 8 } }, zones: [{ hp: 1.2 }], rules: { bossHeal: 4 } }
const PRISTINE = structuredClone({ heroes: HEROES, enemies: ENEMIES, zones: ZONES, rules: RULES });
const merge = (to, from) => {
  for (const k in from) {
    if (from[k] && typeof from[k] === 'object' && !Array.isArray(from[k]) && to[k] && typeof to[k] === 'object') merge(to[k], from[k]);
    else to[k] = structuredClone(from[k]);
  }
};
function patchData(patch) {
  const reset = (to, from) => {
    for (const k in to) if (!(k in from)) delete to[k];
    for (const k in from) to[k] = structuredClone(from[k]);
  };
  for (const id in PRISTINE.heroes) reset(HEROES[id], PRISTINE.heroes[id]);
  for (const id in PRISTINE.enemies) reset(ENEMIES[id], PRISTINE.enemies[id]);
  PRISTINE.zones.forEach((z, i) => reset(ZONES[i], z));
  reset(RULES, PRISTINE.rules);
  if (!patch) return;
  merge(RULES, patch.rules || {});
  merge(HEROES, patch.heroes || {});
  merge(ENEMIES, patch.enemies || {});
  (patch.zones || []).forEach((z, i) => merge(ZONES[i], z));
}

function work(job) {
  patchData(job.patch);
  if (job.career) return career(job.seed, job.skill, job.cap, job.steady);
  const r = playRun(job.seed, job.skill, null, { hero: job.hero, meta: job.meta, level: job.level, dungeon: job.dungeon, hl: job.hl, alt: job.alt, relics: job.relics, pacts: job.pacts, from: job.from, day: job.day, guard: job.guard, gentle: job.gentle, steady: job.steady });
  return { won: r.won, zone: r.zone, step: r.step, rooms: r.rooms, sparks: r.sparks, hurt: r.hurt, turns: r.turns, byZone: r.byZone, killer: r.killer, caps: r.caps, list: r.list, problems: r.problems };
}

if (!isMainThread) {
  parentPort.on('message', (job) => parentPort.postMessage({ id: job.id, res: work(job) }));
}

// Reparteix les feines entre tots els nuclis
export function runAll(jobs) {
  return new Promise((resolve) => {
    const out = new Array(jobs.length);
    let next = 0;
    let done = 0;
    const n = Math.min(jobs.length, Math.max(1, os.cpus().length));
    for (let w = 0; w < n; w++) {
      const worker = new Worker(fileURLToPath(import.meta.url));
      const feed = () => {
        if (next >= jobs.length) return worker.terminate();
        const id = next++;
        worker.postMessage({ ...jobs[id], id });
      };
      worker.on('message', (m) => {
        out[m.id] = m.res;
        if (++done === jobs.length) resolve(out);
        feed();
      });
      feed();
    }
  });
}

const pct = (a, b) => `${Math.round((100 * a) / Math.max(1, b))} %`.padStart(5);
const avg = (xs, f) => xs.reduce((a, x) => a + f(x), 0) / Math.max(1, xs.length);
const med = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

export function row(name, rs) {
  const won = rs.filter((r) => r.won).length;
  const z = ZONES.map((_, i) => {
    const rooms = rs.reduce((a, r) => a + (r.byZone[i] ? r.byZone[i].rooms : 0), 0);
    return rooms ? (rs.reduce((a, r) => a + (r.byZone[i] ? r.byZone[i].hurt : 0), 0) / rooms).toFixed(1) : '  -';
  });
  const reach = ZONES.slice(1).map((_, i) => i + 2).map((k) => pct(rs.filter((r) => r.zone >= k || r.won).length, rs.length));
  const died = {};
  for (const r of rs) if (!r.won) died[`${r.zone}.${r.step}`] = (died[`${r.zone}.${r.step}`] || 0) + 1;
  const worst = Object.entries(died).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k}×${v}`).join(' ');
  // Caps finals, per zona: torns de mitjana / mig cors perduts / % de morts
  const capT = ZONES.map((_, zi) => {
    const cs = rs.flatMap((r) => r.caps).filter((c) => c.z === zi);
    return cs.length ? `${avg(cs, (c) => c.turns).toFixed(0)}/${avg(cs, (c) => c.hurt).toFixed(1)}/${Math.round(100 * avg(cs, (c) => (c.dead ? 1 : 0)))}%` : '-';
  }).join(' ');
  console.log(`${name.padEnd(26)} ${pct(won, rs.length)}  ${reach.join('  ')}  ${avg(rs, (r) => r.rooms).toFixed(1).padStart(5)}  ${avg(rs, (r) => r.sparks).toFixed(0).padStart(4)}   ${z.join(' ')}   ${capT.padEnd(11 * ZONES.length + 1)} ${worst}`);
  return { name, win: won / rs.length, sparks: avg(rs, (r) => r.sparks), rooms: avg(rs, (r) => r.rooms) };
}

if (isMainThread && import.meta.url === `file://${process.argv[1]}`) {
  const N = +(process.argv[2] || 60);
  const C = +(process.argv[3] || 10);
  const seed0 = +(process.argv[4] || 1);
  const t0 = Date.now();
  const cases = [];
  const add = (name, skill, o = {}) => cases.push({ name, skill, hero: 'fanaler', level: 0, hl: 1, frac: 0, ...o });
  // Els tres moments d'una partida guardada: acabada de començar, a mig camí i amb tot comprat i l'heroi al màxim
  for (const [who, skill] of Object.entries(PLAYERS)) add(`${who} · al començament`, skill);
  for (const [who, skill] of Object.entries(PLAYERS)) add(`${who} · a mig camí`, skill, { frac: 0.5, hl: 5 });
  for (const [who, skill] of Object.entries(PLAYERS)) add(`${who} · amb tot`, skill, { frac: 1, hl: 10 });
  for (const dungeon of [1, 0, 1]) {
    const level = cases.some((c) => c.dungeon) ? 2 : 0;
    for (const who of ['mitjà', 'bo']) add(`${who} · ${level ? 'tot' : 'mig camí'} · ${DUNGEONS[dungeon].id}${level ? ' infern' : ''}`, PLAYERS[who], { frac: level ? 1 : 0.6, hl: level ? 10 : 6, level, dungeon });
  }
  for (const hero of META.HERO_IDS) add(`${hero} · mitjà, a mig camí`, PLAYERS['mitjà'], { hero, frac: 0.5, hl: 5 });
  const jobs = [];
  cases.forEach((c, k) => {
    for (let i = 0; i < N; i++) jobs.push({ k, seed: seed0 + i, skill: c.skill, hero: c.hero, meta: META.metaOf(saveAt(c.frac)), level: c.level, dungeon: c.dungeon, hl: c.hl, steady: true });
  });
  const who = Object.entries(PLAYERS);
  who.forEach(([, skill], k) => {
    for (let i = 0; i < C; i++) jobs.push({ career: true, steady: true, cap: 25, k, seed: seed0 + i, skill });
  });
  const res = await runAll(jobs);
  console.log(`${N} partides per cas, ${C} carreres per jugador, en ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  const zs = ZONES.map((_, i) => i + 1);
  console.log(`${'cas'.padEnd(26)} guanya  ${zs.slice(1).map((i) => `zona${i}`).join('  ')}  sales  esp.   mal/sala ${zs.map((i) => `z${i}`).join(' ')}   ${'caps: torns/mal/morts per zona'.padEnd(11 * ZONES.length + 1)} on mor més`);
  const problems = [];
  const seen = {};
  cases.forEach((c, k) => {
    const rs = res.filter((_, j) => jobs[j].k === k && !jobs[j].career);
    row(c.name, rs);
    for (const r of rs) {
      for (const p of r.problems) problems.push(`${c.name}: ${p}`);
      for (const id of r.list) {
        const e = (seen[id] = seen[id] || { n: 0, won: 0 });
        e.n++;
        if (r.won) e.won++;
      }
    }
    if (k % 3 === 2) console.log('');
  });
  console.log('');
  console.log('carreres de 25 partides seguides, comprant millores i passant de calabós (medianes)');
  console.log(`${'jugador'.padEnd(10)} 1a victòria (minuts)   tot comprat (minuts)   calabossos vençuts         victòries   espurnes a les 10 primeres`);
  who.forEach(([name], k) => {
    const cs = res.filter((_, j) => jobs[j].career && jobs[j].k === k);
    const show = (xs) => {
      const v = med(xs.map((x) => x || 999));
      return (v >= 999 ? 'cap' : String(v)).padStart(8);
    };
    const mins = (xs) => {
      const v = med(xs.map((x) => x || 9999));
      return ` (${v >= 9999 ? '–' : v.toFixed(0)})`.padEnd(8);
    };
    console.log(`${name.padEnd(10)} ${show(cs.map((c) => c.firstWin))}${mins(cs.map((c) => c.winMin))}      ${show(cs.map((c) => c.all))}${mins(cs.map((c) => c.allMin))}      ${String(med(cs.map((c) => c.level))).padStart(12)}            ${String(med(cs.map((c) => c.wins))).padStart(6)}      ${avg(cs, (c) => c.first10).toFixed(0).padStart(8)}`);
  });
  // Relíquies: amb quines es guanya més (només orientatiu)
  const rel = Object.entries(seen).map(([id, e]) => ({ id, n: e.n, win: e.won / e.n })).sort((a, b) => b.win - a.win);
  console.log(`\nrelíquies amb més victòries: ${rel.slice(0, 5).map((r) => `${r.id} ${Math.round(r.win * 100)}%`).join(' · ')}`);
  console.log(`relíquies amb menys victòries: ${rel.slice(-5).map((r) => `${r.id} ${Math.round(r.win * 100)}%`).join(' · ')}`);
  console.log(problems.length ? `\nPROBLEMES:\n${[...new Set(problems)].join('\n')}` : '\ncap problema d’estructura');
  process.exit(problems.length ? 1 : 0);
}
