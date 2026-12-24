// eixam.mjs — juga moltes nits de L'Eixam sense pantalla i en treu els números: qui guanya, quant dura i què pica més.
// Ús: node tools/eixam.mjs [nits per heroi] [heroi,heroi…|tots] [llavor inicial]     (NIT=panta: quina nit; FILS=4: processos alhora; REFLEXOS=0.35: un jugador més lent)
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { INICI } from '../web/js/eixam-dades.js';
import { play } from './eixam-bot.mjs';

const med = (L) => (L.length ? [...L].sort((a, b) => a - b)[Math.floor(L.length / 2)] : 0);
const avg = (L) => L.reduce((a, b) => a + b, 0) / (L.length || 1);
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

if (process.send) {
  process.on('message', ({ hero, seed }) => {
    const corba = []; // una mostra per minut
    let dealt = 0;
    const { s, log } = play({ hero, seed, nit: process.env.NIT || 'cementiri' }, { reflexos: +process.env.REFLEXOS || undefined, onStep: (s) => {
      if (s.t < (corba.length + 1) * 60) return;
      const all = Object.values(s.by).reduce((a, b) => a + b, 0);
      corba.push([s.level, s.foes.length, s.kills, (all - dealt) / 60, s.hero.hp / s.hero.maxHp, s.lit, s.hurtN]);
      dealt = all;
    } });
    process.send({ hero, seed, win: s.phase === 'fi', t: s.t, lit: s.lit, level: s.level, kills: s.kills, gold: s.gold, hurt: s.hurtN, by: s.by, boss: log.boss, lamps: log.lamps, ups: log.ups.length, fus: log.fus, slots: s.slots.map((a) => a.ids.join('+') + a.lvl), killer: log.hurt.at(-1)?.[1] ?? 'tret', bossHp: s.boss ? s.boss.hp / s.boss.maxHp : 0, corba });
  });
} else {
  const n = +process.argv[2] || 12;
  const heroes = !process.argv[3] || process.argv[3] === 'tots' ? Object.keys(INICI) : process.argv[3].split(',');
  const from = +process.argv[4] || 1;
  const jobs = heroes.flatMap((hero) => Array.from({ length: n }, (_, i) => ({ hero, seed: from + i })));
  const total = jobs.length;
  const out = [];
  const kids = Array.from({ length: Math.min(+process.env.FILS || 4, total) }, () => {
    const k = fork(fileURLToPath(import.meta.url));
    const more = () => (jobs.length ? k.send(jobs.shift()) : k.disconnect());
    k.on('message', (r) => {
      out.push(r);
      more();
    });
    more();
    return new Promise((res) => k.on('exit', res));
  });
  await Promise.all(kids);
  for (const hero of heroes) {
    const L = out.filter((r) => r.hero === hero);
    const W = L.filter((r) => r.win);
    console.log(`${hero.padEnd(12)} guanyades ${W.length}/${L.length}  durada ${mmss(med(W.map((r) => r.t)))}  fanals ${avg(L.map((r) => r.lit)).toFixed(1)}  nivell ${avg(L.map((r) => r.level)).toFixed(1)}  morts ${Math.round(avg(L.map((r) => r.kills)))}  cops ${avg(L.map((r) => r.hurt)).toFixed(1)}  fusions ${avg(L.map((r) => r.fus.length)).toFixed(1)}`);
  }
  const W = out.filter((r) => r.win);
  console.log(`\nTOTAL ${W.length}/${out.length} guanyades (${Math.round((100 * W.length) / out.length)} %)  durada ${mmss(med(W.map((r) => r.t)))}  millores ${avg(out.map((r) => r.ups)).toFixed(1)} (guanyades: ${avg(W.map((r) => r.ups)).toFixed(1)})  arribada del cap ${mmss(med(out.filter((r) => r.boss).map((r) => r.boss)))}  combat ${Math.round(med(W.map((r) => r.t - r.boss)))} s (de ${Math.round(Math.min(...W.map((r) => r.t - r.boss)))} a ${Math.round(Math.max(...W.map((r) => r.t - r.boss)))})`);
  console.log('mor amb fanals encesos:', [0, 1, 2, 3, 4, 5, 6].map((k) => `${k}:${out.filter((r) => !r.win && r.lit === k).length}`).join('  '));
  console.log('fanals encesos al minut:', [0, 1, 2, 3, 4, 5].map((k) => mmss(med(out.filter((r) => r.lamps[k]).map((r) => r.lamps[k])))).join('  '));
  console.log('minut  nivell  enemics  morts  mal/s  vida%  fanals  cops  (nits que hi arriben)');
  for (let m = 0; m < 20; m++) {
    const L = out.map((r) => r.corba[m]).filter(Boolean);
    if (L.length < 3) break;
    const c = (k) => avg(L.map((x) => x[k]));
    console.log(`${String(m + 1).padStart(4)}  ${c(0).toFixed(1).padStart(6)}  ${c(1).toFixed(0).padStart(6)}  ${c(2).toFixed(0).padStart(6)}  ${c(3).toFixed(0).padStart(5)}  ${(100 * c(4)).toFixed(0).padStart(4)}  ${c(5).toFixed(1).padStart(5)}  ${c(6).toFixed(1).padStart(5)}  (${L.length})`);
  }
  const who = {};
  for (const r of out) if (!r.win) who[r.killer] = (who[r.killer] || 0) + 1;
  console.log('darrer cop:', Object.entries(who).sort((a, b) => b[1] - a[1]).map((e) => e.join(' ')).join('  '));
  // Què pica més: part del mal de la nit, entre els que ho portaven
  const part = {};
  for (const r of out) {
    const T = Object.values(r.by).reduce((a, b) => a + b, 0) || 1;
    for (const k in r.by) (part[k] = part[k] || []).push(r.by[k] / T);
  }
  console.log('part del mal:', Object.entries(part).map(([k, v]) => [k, avg(v), v.length]).sort((a, b) => b[1] - a[1]).map(([k, v, c]) => `${k} ${Math.round(v * 100)}% (${c})`).join('  '));
  // Amb què es guanya: guanyades entre els que acaben la nit amb aquest artefacte
  const has = {};
  for (const r of out) for (const a of r.slots) for (const id of a.slice(0, -1).split('+')) {
    const h = (has[id] = has[id] || [0, 0]);
    h[1]++;
    if (r.win) h[0]++;
  }
  console.log('guanya amb:', Object.entries(has).filter(([, v]) => v[1] >= 4).map(([k, v]) => [k, v[0] / v[1], v[1]]).sort((a, b) => b[1] - a[1]).map(([k, v, c]) => `${k} ${Math.round(v * 100)}% (${c})`).join('  '));
}
