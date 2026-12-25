// eixam-compara.mjs — compara variants d'un heroi de L'Eixam sense tocar el joc: a cada una se li canvien uns números i es juguen les
// mateixes nits. Serveix per saber què pesa de debò (l'artefacte de sortida, els cors, el pas, el tret) abans de decidir res.
// Ús: node tools/eixam-compara.mjs variants.json [nits per variant i lloc] [llavor inicial]     (NITS="panta farga"; FILS=4)
// variants.json: [{ "nom": "roc amb orbes", "hero": "roc", "first": "orbes" }, …]. A més de `hero` poden portar:
//   first (artefacte de sortida), hp, power, nivell, millores (com les dona metaOf) i grau;
//   tret: { "pas": 0.95, "q": { "dmg": [20, 26, 33, 41] } }, art: { "fona": { "dmg": [25, 31, 38] } } i dur: { "panta": 1.2 }
// Amb 24 nits per lloc (72 en total) el marge és d'uns sis punts amunt o avall: per veure diferències petites en calen unes quantes centes.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { play } from './eixam-bot.mjs';
import { alEixam } from '../web/js/herois.js';
import { TRETS, NITS, ARTEFACTES } from '../web/js/eixam-dades.js';

if (process.send) {
  const [T0, N0, A0] = [TRETS, NITS, ARTEFACTES].map((t) => structuredClone(t));
  process.on('message', ({ v, i, nit, seed }) => {
    const h = v.hero;
    Object.assign(TRETS[h], structuredClone(T0[h]));
    for (const n in NITS) NITS[n].dur = (v.dur && v.dur[n]) || N0[n].dur;
    for (const a in ARTEFACTES) if (A0[a].q) Object.assign(ARTEFACTES[a].q, structuredClone(A0[a].q), v.art && v.art[a]);
    for (const [k, x] of Object.entries(v.tret || {})) if (k === 'q') Object.assign(TRETS[h].q, x); else TRETS[h][k] = x;
    const o = { ...alEixam(h, v.nivell || 1, v.millores || {}), seed, nit, grau: v.grau || 0 };
    for (const k of ['first', 'hp', 'power']) if (v[k] != null) o[k] = v[k];
    const { s } = play(o);
    const mal = Object.values(s.by).reduce((a, b) => a + b, 0) || 1;
    process.send({ i, nit, win: s.phase === 'fi', cops: s.hurtN, nivell: s.level, tret: (s.by.tret || 0) / mal });
  });
} else {
  const V = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const n = +process.argv[3] || 24;
  const de = +process.argv[4] || 1;
  const nits = (process.env.NITS || Object.keys(NITS).filter((k) => !NITS[k].aviat).join(' ')).split(' ');
  const feina = [];
  for (let k = 0; k < n; k++) for (let i = 0; i < V.length; i++) for (const nit of nits) feina.push({ v: V[i], i, nit, seed: de + k });
  const out = [];
  await Promise.all(Array.from({ length: +process.env.FILS || 4 }, () => new Promise((ok) => {
    const k = fork(fileURLToPath(import.meta.url));
    const mes = () => (feina.length ? k.send(feina.shift()) : k.disconnect());
    k.on('message', (r) => {
      out.push(r);
      mes();
    });
    k.on('exit', ok);
    mes();
  })));
  console.log('variant'.padEnd(34), nits.map((x) => x.slice(0, 9).padStart(9)).join(' '), '  total');
  V.forEach((v, i) => {
    const L = out.filter((r) => r.i === i);
    const w = L.filter((r) => r.win).length / L.length;
    const m = (k) => L.reduce((a, r) => a + r[k], 0) / L.length;
    const per = nits.map((x) => `${L.filter((r) => r.nit === x && r.win).length}/${n}`.padStart(9)).join(' ');
    console.log(v.nom.padEnd(34), per, `  ${String(Math.round(100 * w)).padStart(3)} % ±${Math.round(100 * Math.sqrt((w * (1 - w)) / L.length))}  cops ${m('cops').toFixed(1)}  nivell ${m('nivell').toFixed(1)}  tret ${(100 * m('tret')).toFixed(0)} %`);
  });
}
