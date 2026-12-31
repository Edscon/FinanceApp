// objectes.mjs — què val cada objecte de combat de L'Eixam. Juga moltes partides com les de debò (els mateixos passos que corba.mjs), sempre amb un objecte de més, i
// mira què en surt: si se'n guanyen més, si es reben menys cops i quina part del mal fa.
// Ús: node tools/objectes.mjs [partides per objecte i pas] [armes|talismans|fosos|ultis|tot, o uns quants noms: tall,martell]
//   PASSOS=6,11,13,16 (a quins passos de corba.mjs)  LLAVOR=5000  FILS=4  REFLEXOS=0.35  VARIANT='{"ARTEFACTES.tall.q.dmg":[15,19,24]}'
// Les armes i els talismans es porten des del principi, a nivell 1, i es pugen sempre que surten, sense fondre'ls. Els fosos, sencers, a la tercera part del rellotge. Les ultis, des del principi.
// La primera línia («res») és la partida sense cap objecte de més: el que hi ha de diferència és el que aporta cada un.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as DADES from '../web/js/eixam-dades.js';
import * as TROB from '../web/js/eixam-troballes.js';
import * as FOS from '../web/js/eixam-fosos.js';
import * as PUJ from '../web/js/eixam-pujades.js';
import * as ULT from '../web/js/eixam-ulti.js';
import * as X from '../web/js/eixam.js';
import { alEixam } from '../web/js/herois.js';
import { newSave, metaOf, repartides } from '../web/js/meta.js';
import { play, triaArtefacte } from './eixam-bot.mjs';
import { PASSOS, equipament } from './corba-dades.mjs';

const ENV = process.env;
const { ARTEFACTES, RECEPTES, dura } = DADES;
const QUINS = {
  armes: Object.keys(ARTEFACTES).filter((id) => !ARTEFACTES[id].tal),
  talismans: Object.keys(ARTEFACTES).filter((id) => ARTEFACTES[id].tal),
  fosos: Object.keys(RECEPTES),
  ultis: Object.keys(ULT.ULTIS),
};
const nom = (id) => (ARTEFACTES[id] || RECEPTES[id] || ULT.ULTIS[id] || { name: 'res' }).name;

function canvia(quins) {
  for (const [cami, v] of Object.entries(quins)) {
    const p = cami.split('.');
    const k = p.pop();
    const o = p.reduce((q, c) => q[c], { ...DADES, ...TROB, ...FOS, ...PUJ, ...ULT });
    const per = typeof v === 'string' && v[0] === '*' ? +v.slice(1) : 0;
    if (Array.isArray(o[k])) o[k].splice(0, o[k].length, ...(per ? o[k].map((x) => x * per) : v));
    else o[k] = per ? o[k] * per : v;
  }
}

if (process.send) {
  canvia(JSON.parse(ENV.VARIANT || '{}'));
  process.on('message', ({ id, p, hero, seed }) => {
    const [mapa, grau, nivell, mil, er, el, peces] = PASSOS[p];
    const base = !!ARTEFACTES[id];
    const tria = Object.assign((s, L) => L.find((o) => o.id === id) || triaArtefacte(s, L), { ulti: triaArtefacte.ulti, mercat: triaArtefacte.mercat, altar: triaArtefacte.altar });
    let fet = false;
    let hp = null;
    let cops = 0;
    let des = 0;
    const { s } = play({
      ...alEixam(hero, nivell, metaOf({ ...newSave(), mil: repartides(mil) }), equipament(seed, er, el, peces)),
      seed, grau, nit: mapa, un: true, oberts: base && ARTEFACTES[id].tancat ? [id] : [], amb: base ? [id] : [],
    }, {
      tria, sencer: base ? id : '', max: 900, reflexos: +ENV.REFLEXOS || 0.35, farmeja: 0, mapes: 1,
      onStep: (s) => {
        if (hp != null && s.hero.hp < hp) cops += hp - s.hero.hp;
        hp = s.hero.hp;
        if (fet) return;
        if (ULT.ULTIS[id]) X.donaUlti(s, id), (fet = true);
        else if (RECEPTES[id] && s.tm > dura(s) / 3) {
          s.slots.push(X.fusio(id));
          X.refresca(s);
          des = Object.values(s.by).reduce((a, b) => a + b, 0);
          fet = true;
        }
      },
    });
    const a = s.slots.find((o) => o.ids.includes(id));
    const tot = Object.values(s.by).reduce((x, y) => x + y, 0) - des || 1;
    process.send({ id, p, be: s.phase === 'fi', t: s.tm / dura(s), cops: cops / Math.max(1, s.t / 60), part: (s.by[id] || 0) / tot, morts: s.kills / Math.max(1, s.t / 60), niv: a ? PUJ.nivell(a) : 0 });
  });
} else {
  const n = +process.argv[2] || 6;
  const q = process.argv[3] || 'armes';
  const ids = ['res', ...(q === 'tot' ? Object.values(QUINS).flat() : QUINS[q] || q.split(','))];
  const passos = (ENV.PASSOS || '6,11,13,16').split(',').map((x) => +x - 1);
  const herois = (ENV.HEROIS || 'fanaler,arlequi,roc').split(',');
  const feina = [];
  for (let i = 0; i < n; i++) for (const p of passos) for (const id of ids) feina.push({ id, p, hero: herois[i % herois.length], seed: (+ENV.LLAVOR || 5000) + i * 31 + p });
  const R = [];
  await Promise.all(Array.from({ length: +ENV.FILS || 4 }, () => new Promise((fi) => {
    const k = fork(fileURLToPath(import.meta.url), [], { env: ENV });
    const seg = () => (feina.length ? k.send(feina.shift()) : k.disconnect());
    k.on('message', (r) => { R.push(r); seg(); });
    k.on('exit', (codi) => { if (codi) process.exitCode = 1; fi(); });
    seg();
  })));
  const mig = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);
  const files = ids.map((id) => {
    const L = R.filter((r) => r.id === id);
    return { id, be: 100 * mig(L.map((r) => +r.be)), t: 100 * mig(L.map((r) => Math.min(1, r.t))), cops: mig(L.map((r) => r.cops)), part: 100 * mig(L.map((r) => r.part)), morts: mig(L.map((r) => r.morts)), niv: mig(L.map((r) => r.niv)) };
  });
  if (ENV.JSON) console.log(JSON.stringify(files));
  else {
    console.log(`${n * passos.length} partides per objecte, passos ${passos.map((x) => x + 1).join(', ')}\nobjecte                 guanyades  rellotge fet  mig cors/min  morts/min  part del mal  nivell`);
    const [res, ...L] = files;
    for (const f of [res, ...L.sort((a, b) => b.be - a.be)]) console.log(`${nom(f.id).padEnd(24)} ${f.be.toFixed(0).padStart(5)} %  ${f.t.toFixed(0).padStart(9)} %  ${f.cops.toFixed(2).padStart(11)}  ${f.morts.toFixed(0).padStart(8)}  ${f.part.toFixed(0).padStart(9)} %  ${f.niv.toFixed(1).padStart(7)}`);
  }
}
