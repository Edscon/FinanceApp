// eixam.mjs — juga moltes nits de L'Eixam sense pantalla i en treu els números: qui guanya, quant dura i què pica més.
// Ús: node tools/eixam.mjs [nits per heroi] [heroi,heroi…|tots] [llavor inicial]     (NIT=panta: quina nit; GRAU=2: quin grau; FILS=4: processos alhora; REFLEXOS=0.35: un jugador més lent)
// Cada heroi hi entra com al joc (alEixam): amb la seva vida i el seu tret. PERFIL=nu (el d'un desat nou; és el que hi ha si no es diu res),
// mig (nivell 5 i mitges millores) o max (nivell 10 i totes les millores). NIVELL=7 canvia només el nivell de l'heroi.
// PODER=1.5 VIDA=12 ALE=1 RANG=3 passen per davant de tot això. FETS=no: nits sense res a mitja nit, per comparar. MERCAT=no: sense mercader.
// OBERTS=tots: amb els artefactes tancats ja oberts (o una llista: OBERTS=rusc,trevol). Si no es diu res, cap, com en un desat nou.
// AJUST='{"hp":2,"pas":1.1}': prova el grau triat amb aquests valors en lloc dels de GRAUS, per afinar-lo sense tocar el joc.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { INICI, GRAUS, ARTEFACTES } from '../web/js/eixam-dades.js';
import { alEixam } from '../web/js/herois.js';
import { play } from './eixam-bot.mjs';

const med = (L) => (L.length ? [...L].sort((a, b) => a - b)[Math.floor(L.length / 2)] : 0);
const avg = (L) => L.reduce((a, b) => a + b, 0) / (L.length || 1);
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
if (process.env.AJUST) Object.assign(GRAUS[+process.env.GRAU || 0], JSON.parse(process.env.AJUST));
// El que es porta de fora: [nivell de l'heroi, millores del campament tal com les dona metaOf]
export const PERFILS = { nu: [1, {}], mig: [5, { hp: 1, atk: 2, gold: 10, luck: 1 }], max: [10, { hp: 2, atk: 4, revive: 1, gold: 30, price: 0.2, luck: 3, start: 1 }] };

if (process.send) {
  process.on('message', ({ hero, seed }) => {
    const corba = []; // una mostra per minut
    let usos = 0; // vegades que ha fet servir el tret
    const US = { aleteig: 1, estampada: 1, reguera: 1, estrebada: 1, carta: 1, encenedor: 1 };
    let dealt = 0;
    const E = process.env;
    const [nivell, millores] = PERFILS[E.PERFIL] || PERFILS.nu;
    const de = alEixam(hero, +E.NIVELL || nivell, millores);
    const { s, log } = play({ ...de, seed, nit: E.NIT || 'cementiri', grau: +E.GRAU || 0, power: +E.PODER || de.power, hp: +E.VIDA || de.hp, revives: E.ALE != null ? +E.ALE : de.revives, rank: E.RANG != null ? +E.RANG : de.rank, fets: E.FETS !== 'no', mercat: E.MERCAT !== 'no', oberts: E.OBERTS === 'tots' ? Object.keys(ARTEFACTES).filter((id) => ARTEFACTES[id].tancat) : (E.OBERTS || '').split(',').filter(Boolean) }, { reflexos: +process.env.REFLEXOS || undefined, onEvent: (e) => {
      if (US[e.t] || (e.t === 'armadura' && e.k === 'planta')) usos++;
    }, onStep: (s) => {
      if (s.t < (corba.length + 1) * 60) return;
      const all = Object.values(s.by).reduce((a, b) => a + b, 0);
      corba.push([s.level, s.foes.length, s.kills, (all - dealt) / 60, s.hero.hp / s.hero.maxHp, s.lit, s.hurtN]);
      dealt = all;
    } });
    process.send({ hero, seed, usos, win: s.phase === 'fi', t: s.t, lit: s.lit, level: s.level, kills: s.kills, gold: s.gold, hurt: s.hurtN, by: s.by, boss: log.boss, lamps: log.lamps, ups: log.ups.length, fus: log.fus, slots: s.slots.map((a) => a.ids.join('+') + a.lvl), killer: log.hurt.at(-1)?.[1] ?? 'tret', bossHp: s.boss ? s.boss.hp / s.boss.maxHp : 0, corba, fets: log.fets, compres: log.compres });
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
    console.log(`${hero.padEnd(12)} guanyades ${W.length}/${L.length}  durada ${mmss(med(W.map((r) => r.t)))}  fanals ${avg(L.map((r) => r.lit)).toFixed(1)}  nivell ${avg(L.map((r) => r.level)).toFixed(1)}  morts ${Math.round(avg(L.map((r) => r.kills)))}  cops ${avg(L.map((r) => r.hurt)).toFixed(1)}  fusions ${avg(L.map((r) => r.fus.length)).toFixed(1)}  tret ${Math.round(100 * avg(L.map((r) => (r.by.tret || 0) / (Object.values(r.by).reduce((a, b) => a + b, 0) || 1))))} % (${Math.round(avg(L.map((r) => r.usos)))} cops)`);
  }
  const W = out.filter((r) => r.win);
  console.log(`\nTOTAL ${W.length}/${out.length} guanyades (${Math.round((100 * W.length) / out.length)} %)  durada ${mmss(med(W.map((r) => r.t)))}  millores ${avg(out.map((r) => r.ups)).toFixed(1)} (guanyades: ${avg(W.map((r) => r.ups)).toFixed(1)})  arribada del cap ${mmss(med(out.filter((r) => r.boss).map((r) => r.boss)))}  combat ${Math.round(med(W.map((r) => r.t - r.boss)))} s (de ${Math.round(Math.min(...W.map((r) => r.t - r.boss)))} a ${Math.round(Math.max(...W.map((r) => r.t - r.boss)))})`);
  const C = out.flatMap((r) => r.compres);
  const fa = (k) => (C.filter((c) => c[1] === k).length / out.length).toFixed(2);
  if (C.length) console.log(`mercader, per nit: puja ${fa('puja')}  nou ${fa('nou')}  ven ${fa('ven')}  aigua ${fa('aigua')}  cor ${fa('cor')}  segon alè ${fa('ale')}  monedes al final ${Math.round(avg(out.map((r) => r.gold)))}`);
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
  // El que passa a mitja nit: quantes vegades, quantes se n'ha sortit (el cofre, el riu sencer, la garsa) i quants cops s'hi ha endut
  const F = {};
  for (const r of out) for (const f of r.fets) {
    const q = (F[f.id] = F[f.id] || [0, 0, 0, 0]);
    q[0]++;
    if (f.be) q[1]++;
    q[2] += f.cops;
    if (f.fi == null && !r.win) q[3]++;
  }
  console.log('a mitja nit:', Object.entries(F).map(([k, [n, be, cops, mor]]) => `${k} ${n} (bé ${Math.round((100 * be) / n)}%, ${(cops / n).toFixed(2)} cops, hi mor ${mor})`).join('  '));
  console.log('guanya amb:', Object.entries(has).filter(([, v]) => v[1] >= 4).map(([k, v]) => [k, v[0] / v[1], v[1]]).sort((a, b) => b[1] - a[1]).map(([k, v, c]) => `${k} ${Math.round(v * 100)}% (${c})`).join('  '));
}
