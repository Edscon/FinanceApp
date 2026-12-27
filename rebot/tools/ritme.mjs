// Mesura el ritme del mode de rebots: quants llançaments i quants segons costa cada sala, quantes millores s'agafen i quan, i
// quantes partides es guanyen. Serveix per comparar dues versions de les regles amb les mateixes partides.
// Ús: node tools/ritme.mjs [partides per heroi] [jugadors: novell,mitjà,bo] [moments: 0,0.5,1] [llavor]
//   moment: la part de les millores permanents que ja té comprades (0 = acabada de començar, 1 = tot i l'heroi al màxim)
//   CALABOS=2, NIVELL=1 i HEROIS=fanaler,roc canvien el cas; MIRA=2 són els segons que es triga a apuntar; TRIA=llesta fa que el
//   bot triï les millores mirant què porta (si no, a l'atzar), i AJUST='{"rules":{"tough":1},"ritme":{"rush":3}}' prova altres valors.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { playRun } from './partida.mjs';
import * as META from '../web/js/meta.js';
import * as SIM from '../web/js/sim.js';
import { HEROES } from '../web/js/data.js';
import { RULES, DUNGEONS, LEVELS } from '../web/js/run.js';
import { RELIC } from '../web/js/relics.js';

// Els mateixos jugadors de referència que a equilibri.mjs (importar-lo des d'un fil n'engegaria els seus missatges)
const PLAYERS = { maldestre: 0, novell: 0.2, mitjà: 0.5, bo: 0.8 };
const FIGHT = ['combat', 'hard', 'repte', 'maleida', 'altar', 'hora'];
const metaAt = (frac) => {
  const save = META.newSave();
  for (const u of META.UPGRADES) if (Math.round(u.cost.length * frac)) save.up[u.id] = Math.round(u.cost.length * frac);
  return META.metaOf(save);
};

if (!isMainThread && workerData && workerData.ritme) {
  const A = workerData.ajust;
  Object.assign(RULES, A.rules || {});
  if (SIM.RITME) Object.assign(SIM.RITME, A.ritme || {});
  (A.dificultats || []).forEach((l, i) => Object.assign(LEVELS[i], l));
  for (const id in A.reliquies || {}) Object.assign(RELIC[id], A.reliquies[id]);
  for (const id in A.zones || {}) A.zones[id].forEach((z, i) => Object.assign(DUNGEONS.find((d) => d.id === id).zones[i], z));
  parentPort.on('message', (j) => {
    if (!j) return process.exit(0);
    const o = playRun(j.seed, j.skill, null, { hero: j.hero, level: j.level, dungeon: j.dungeon, steady: true, meta: metaAt(j.m), hl: Math.max(1, Math.round(10 * j.m)), tria: j.tria });
    parentPort.postMessage({ cas: j.cas, won: o.won, zone: o.zone, rooms: o.rooms, sparks: o.sparks, granats: o.granats, picks: o.millores, fus: (o.list || []).filter((id) => RELIC[id].fusion).length, list: o.list || [], ritme: o.ritme, problems: o.problems.map((p) => `llavor ${j.seed} ${j.hero}: ${p}`) });
  });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = +(process.argv[2] || 2);
  const qui = (process.argv[3] || 'novell,mitjà,bo').split(',');
  const moments = (process.argv[4] || '0,0.5,1').split(',').map(Number);
  const seed0 = +(process.argv[5] || 1);
  const E = process.env;
  const aim = +(E.MIRA || 2);
  const heroes = E.HEROIS ? E.HEROIS.split(',') : Object.keys(HEROES);
  const cases = moments.flatMap((m) => qui.map((who) => ({ who, m })));
  const jobs = [];
  for (let i = 0; i < n; i++) cases.forEach((c, cas) => heroes.forEach((hero) => jobs.push({ cas, seed: seed0 + i, skill: PLAYERS[c.who], m: c.m, hero, level: +(E.NIVELL || 0), dungeon: +(E.CALABOS || 1) - 1, tria: E.TRIA })));
  const runs = [];
  await Promise.all(
    Array.from({ length: Math.min(+(E.FILS || 4), jobs.length) }, () => new Promise((ok) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ritme: true, ajust: JSON.parse(E.AJUST || '{}') } });
      const next = () => w.postMessage(jobs.shift() || null);
      w.on('message', (o) => (runs.push(o), next()));
      w.on('error', (e) => { console.error(e); ok(); });
      w.on('exit', ok);
      next();
    })),
  );
  const mean = (l, f) => (l.length ? l.reduce((a, x) => a + f(x), 0) / l.length : 0);
  const secs = (x) => x.t + x.turns * aim;
  const f1 = (x, k = 5) => x.toFixed(1).padStart(k);
  console.log(`calabós ${+(E.CALABOS || 1)}, dificultat ${+(E.NIVELL || 0)}, ${n * heroes.length} partides per cas\n`);
  console.log('cas              guanya  sales  millores  fusions  minuts (guanyant)   combat: llançaments · segons · per enemic     segons per zona      elits     caps');
  cases.forEach((c, k) => {
    const rs = runs.filter((r) => r.cas === k);
    const all = rs.flatMap((r) => r.ritme);
    const F = all.filter((x) => FIGHT.includes(x.kind));
    const min = (l) => mean(l, (r) => r.ritme.reduce((a, x) => a + secs(x), 0)) / 60;
    const per = [0, 1, 2, 3].map((z) => mean(F.filter((x) => x.z === z), secs).toFixed(0).padStart(3)).join(' ');
    const kind = (id) => mean(all.filter((x) => x.kind === id), secs).toFixed(0).padStart(4);
    console.log(`${`${c.who} · ${c.m}`.padEnd(15)} ${String(Math.round((100 * rs.filter((r) => r.won).length) / rs.length)).padStart(4)} %  ${f1(mean(rs, (r) => r.rooms))}   ${f1(mean(rs, (r) => r.picks))}    ${mean(rs, (r) => r.fus).toFixed(2)}    ${f1(min(rs), 4)} (${f1(min(rs.filter((r) => r.won)), 4)})          ${f1(mean(F, (x) => x.turns))} · ${f1(mean(F, secs))} · ${(mean(F, (x) => x.turns) / Math.max(0.1, mean(F, (x) => x.foes))).toFixed(2)}             ${per}     ${kind('elite')}    ${kind('cap')}`);
  });
  // On es perd la vida: cors per combat a cada zona, amb els elits i amb els caps, i a on s'acaben les partides
  console.log('\ncas              cors perduts per combat (zones)     elits   caps     espurnes · granats     on s’acaben les partides perdudes');
  cases.forEach((c, k) => {
    const rs = runs.filter((r) => r.cas === k);
    const all = rs.flatMap((r) => r.ritme);
    const cor = (l) => (mean(l, (x) => x.hurt) / 2).toFixed(1).padStart(4);
    const ends = {};
    for (const r of rs) if (!r.won) { const x = r.ritme[r.ritme.length - 1]; const id = `${x.z + 1}·${x.kind}`; ends[id] = (ends[id] || 0) + 1; }
    console.log(`${`${c.who} · ${c.m}`.padEnd(15)}  ${[0, 1, 2, 3].map((z) => cor(all.filter((x) => FIGHT.includes(x.kind) && x.z === z))).join(' ')}                ${cor(all.filter((x) => x.kind === 'elite'))}   ${cor(all.filter((x) => x.kind === 'cap'))}         ${mean(rs, (r) => r.sparks).toFixed(0).padStart(4)} · ${mean(rs, (r) => r.granats).toFixed(0).padStart(3)}           ${Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, m]) => `${id}×${m}`).join(' ')}`);
  });
  if (E.RELIQUIES) {
    // Quantes partides es guanyen portant cada relíquia (al nivell que sigui, o dins d'una fusió), només entre les que han passat de la primera zona
    const lluny = runs.filter((r) => r.zone > 1);
    const te = {};
    for (const r of lluny) for (const id of new Set(r.list.flatMap((x) => [x, ...(RELIC[x].fusion ? RELIC[x].from : [x.replace('+', '')])]))) (te[id] = te[id] || []).push(r.won);
    const taula = Object.entries(te).filter(([, l]) => l.length >= Math.max(5, lluny.length * 0.08)).map(([id, l]) => [id, l.length, Math.round((100 * l.filter(Boolean).length) / l.length)]).sort((a, b) => b[2] - a[2]);
    console.log(`\namb quines es guanya més (${Math.round((100 * lluny.filter((r) => r.won).length) / lluny.length)} % de mitjana, ${lluny.length} partides): ${taula.slice(0, 14).map(([id, m, k]) => `${id} ${k}% (${m})`).join(' · ')}`);
    console.log(`amb quines es guanya menys: ${taula.slice(-10).map(([id, m, k]) => `${id} ${k}% (${m})`).join(' · ')}`);
  }
  const p = runs.flatMap((r) => r.problems);
  if (p.length) console.log(`\n${p.length} problemes: ${p.slice(0, 5).join(' · ')}`);
}
