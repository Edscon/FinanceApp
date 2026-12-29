// eixam.mjs — juga molts viatges de L'Eixam sense pantalla i en treu els números: quants s'acaben, on cauen, i què pica més.
// Ús: node tools/eixam.mjs [viatges per heroi] ['nom|{"VIATGE.gent.mapa":[0,4,6],"GRAUS.2.cap":2,"TRETS.roc.pas":"*1.1"}' …]
// Cada «nom|{…}» és una variant: els mateixos viatges amb uns altres números de eixam-dades.js («*1.1» multiplica el que hi ha), per saber què
// pesa sense tocar el joc. Sense cap, es juga tal com és. Entorn:
//   GRAU=2  PERFIL=nu|mig|max|tot (el que es porta de fora: res, unes quantes millores, una bona colla o les vuitanta)  HEROIS=roc,arna  LLAVOR=700  FILS=4 (processos alhora)
//   EQUIP=6,20 (amb una peça d'aquest grau, de 0 a 8, i d'aquest nivell a cada lloc, triades a l'atzar)
//   FARMEJA=20 (segons que es queda amb el portal obert)  REFLEXOS=0.35 (un jugador més lent)  MAPA=panta (per quin comença)  MAPES=1 (quants en juga)
//   UN=1 (el mapa de MAPA tot sol, com una partida de cada dia)  FONS=12 (amb UN i GRAU=3, el nivell de l'Abisme)  PAS=2 (amb MAPA, quin mapa del viatge fa)  CAMI=farga,panta (quins portals prefereix; si no, n'hi va variant)
//   DETALL=1 (cada viatge perdut, on i per què)  MAL=1 (quina part del mal fa cada cosa, i amb què s'acaba)
// Amb 32 viatges, el marge és de vuit o nou punts amunt o avall; amb 64, de sis. Per veure diferències petites en calen uns quants centenars.
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as DADES from '../web/js/eixam-dades.js';
import * as TROB from '../web/js/eixam-troballes.js';
import * as INDR from '../web/js/eixam-indrets.js';
import { alEixam } from '../web/js/herois.js';
import { TANCATS_TOTS } from '../web/js/proeses.js';
import { newSave, metaOf, repartides } from '../web/js/meta.js';
import * as EQUIP from '../web/js/equip.js';
import * as ULT from '../web/js/eixam-ulti.js';
import { play } from './eixam-bot.mjs';

const ENV = process.env;
const { INICI, PRIMER, PASSOS, NITS, GRAUS, VIATGE, dura } = DADES;
const TRAMS = ['rellotge', 'cap', 'portal'];
// En quin tros del mapa s'és. A l'últim només hi ha el cap
const tram = (s) => (s.mapa === PASSOS - 1 ? 1 : s.portal ? 2 : s.tm >= dura(s) ? 1 : 0);
// El que es porta de fora: [nivell de l'heroi, quantes millores permanents]
const PERFILS = { nu: [1, 0], mig: [5, +ENV.MIG || 12], max: [10, +ENV.MAX || 26], tot: [10, 80] };
const perfil = PERFILS[ENV.PERFIL] ? ENV.PERFIL : 'mig';
const grau = +ENV.GRAU || 0;
// CAMI=farga,panta: quins mapes prefereix, per ordre (si no, n'hi va variant)
const cami = ENV.CAMI ? Object.fromEntries(ENV.CAMI.split(',').map((id, i, L) => [id, L.length - i])) : null;
// L'equipament d'un viatge: amb la mateixa llavor, sempre les mateixes peces
function equipament(seed) {
  if (!ENV.EQUIP) return null;
  const save = newSave();
  let k = (seed * 7919 + 13) % 2147483647;
  const [r, l] = ENV.EQUIP.split(',').map(Number); // EQUIP=6,20: grau i nivell de totes sis peces
  EQUIP.omple(save, r, () => (k = (k * 48271) % 2147483647) / 2147483647, null, l || 0);
  return EQUIP.sumari(save);
}

// Canvia els números d'una variant, allà on són
function canvia(quins) {
  for (const [cami, v] of Object.entries(quins)) {
    const p = cami.split('.');
    const k = p.pop();
    const o = p.reduce((q, c) => q[c], { ...DADES, ...TROB, ...INDR, ...ULT });
    const per = typeof v === 'string' && v[0] === '*' ? +v.slice(1) : 0;
    if (Array.isArray(o[k])) o[k].splice(0, o[k].length, ...(per ? o[k].map((x) => x * per) : v));
    else o[k] = per ? o[k] * per : v;
  }
}

if (process.send) {
  canvia(JSON.parse(ENV.VARIANT || '{}'));
  process.on('message', ({ hero, seed }) => {
    const [nivell, millores] = PERFILS[perfil];
    const trams = []; // mapa a mapa: el rellotge, el cap final i el portal
    let hp = null;
    let morts = 0;
    const { s, log } = play({
      ...alEixam(hero, nivell, metaOf({ ...newSave(), mil: repartides(millores) }), equipament(seed)), seed, grau, fons: +ENV.FONS || 0, nit: ENV.MAPA || PRIMER, un: !!ENV.UN, pas: ENV.PAS ? +ENV.PAS : undefined, oberts: perfil === 'max' || perfil === 'tot' ? TANCATS_TOTS : [],
    }, {
      max: 4500, reflexos: +ENV.REFLEXOS || 0.2, farmeja: ENV.FARMEJA ? +ENV.FARMEJA : 20, cami, mapes: +ENV.MAPES || 9,
      onStep: (s) => {
        const h = s.hero;
        const i = s.mapa * 3 + tram(s);
        const q = (trams[i] = trams[i] || { t: 0, cops: 0, gent: 0, max: 0, morts: 0 });
        q.t += 1 / 60;
        q.gent += s.foes.length / 60;
        q.max = Math.max(q.max, s.foes.length);
        q.morts += s.kills - morts;
        if (hp != null && h.hp < hp) q.cops += hp - h.hp;
        Object.assign(q, { nivell: s.level, trob: s.tro.total, cofres: s.tro.nMapa, altars: INDR.fets(s, 'altar', 'gran'), pedres: INDR.fets(s, 'pedra'), or: s.gold, vida: h.hp / h.maxHp });
        hp = h.hp;
        morts = s.kills;
      },
    });
    const cop = log.hurt[log.hurt.length - 1];
    process.send({
      hero, seed, trams, fase: s.phase, un: s.un, mapa: s.mapa, ruta: s.ruta, t: s.t, tm: s.tm, portal: !!s.portal, punts: s.punts, granats: (s.elits * VIATGE.paga.fort + s.vencuts.length * VIATGE.paga.cap + s.tranq.morts * VIATGE.paga.tranquil) * (1 + GRAUS[grau].premi), qui: cop ? cop[1] : '',
      mal: s.by, porta: s.slots.flatMap((a) => a.ids),
    });
  });
} else {
  const n = +process.argv[2] || 4;
  const variants = process.argv.slice(3).length ? process.argv.slice(3) : ['tal com és|{}'];
  const herois = ENV.HEROIS ? ENV.HEROIS.split(',') : Object.keys(INICI);
  const mig = (L, q = 0.5) => {
    const a = L.filter(Number.isFinite).sort((x, y) => x - y);
    return a.length ? a[Math.floor((a.length - 1) * q)] : 0;
  };
  const cent = (a, b) => `${Math.round((100 * a) / (b || 1))} %`;
  for (const v of variants) {
    const [nom, quins = '{}'] = v.split('|');
    // Una llavor diferent per a cada viatge: si els vuit herois en compartissin quatre, la mesura ballaria molt més
    const feina = Array.from({ length: n }, (_, i) => herois.map((hero, j) => ({ hero, seed: (+ENV.LLAVOR || 700) + i * herois.length + j }))).flat();
    const R = [];
    await Promise.all(Array.from({ length: +ENV.FILS || 4 }, () => new Promise((fi) => {
      const k = fork(fileURLToPath(import.meta.url), [], { env: { ...ENV, VARIANT: quins } });
      const mes = () => (feina.length ? k.send(feina.shift()) : k.disconnect());
      k.on('message', (r) => {
        R.push(r);
        mes();
      });
      k.on('exit', (codi) => {
        if (codi) process.exitCode = 1;
        fi();
      });
      mes();
    })));
    const acabats = R.filter((r) => r.fase === 'fi');
    console.log(`${nom} · ${GRAUS[grau].name}${ENV.FONS ? ` ${ENV.FONS}` : ''}, perfil ${perfil}${ENV.EQUIP ? `, equip ${EQUIP.GRAUS[+ENV.EQUIP.split(',')[0]].name} ${+ENV.EQUIP.split(',')[1] || 0}` : ''} · ${R.length} viatges, acabats ${cent(acabats.length, R.length)} · ${(mig(R.map((r) => r.t)) / 60).toFixed(1)} min · ${Math.round(mig(R.map((r) => r.punts)))} punts (acabats: ${Math.round(mig(acabats.map((r) => r.punts)))}) · ${Math.round(mig(R.map((r) => r.granats)))} granats`);
    Array.from({ length: PASSOS }, (_, m) => {
      const id = `mapa ${m + 1}`;
      const A = R.filter((r) => r.mapa >= m && (r.trams[m * 3] || r.trams[m * 3 + 1]));
      if (!A.length) return;
      const passen = A.filter((r) => r.mapa > m || r.fase === 'fi').length;
      const cau = (i) => A.filter((r) => r.mapa === m && r.fase === 'mort' && i === tram(r)).length;
      const de = (i, k) => mig(A.map((r) => r.trams[m * 3 + i] && k(r.trams[m * 3 + i])));
      console.log(`  ${id.padEnd(10)} passen ${passen}/${A.length} (${cent(passen, A.length)}) · hi cauen: ${TRAMS.map((t, i) => `${t} ${cau(i)}`).join(', ')}`);
      TRAMS.forEach((t, i) => {
        if (!A.some((r) => r.trams[m * 3 + i])) return;
        console.log(`    ${t.padEnd(9)} ${String(Math.round(de(i, (q) => q.t))).padStart(3)} s · mig cors perduts ${de(i, (q) => q.cops)} · enemics ${Math.round(de(i, (q) => q.gent / q.t))} (fins a ${de(i, (q) => q.max)}) · morts ${de(i, (q) => q.morts)} · nivell ${de(i, (q) => q.nivell)} · troballes ${de(i, (q) => q.trob)} · cofres ${de(i, (q) => q.cofres)} · altars ${de(i, (q) => q.altars)} · pedres ${de(i, (q) => q.pedres)} · or ${Math.round(de(i, (q) => q.or))} · vida ${cent(de(i, (q) => q.vida), 1)}`);
      });
    });
    // Què ha costat cada mapa, segons quan s'hi ha anat; i cada camí, sencer
    const per = {};
    for (const r of R) r.ruta.slice(0, PASSOS - 1).forEach((id, m) => {
      if (!m) return;
      const q = (per[`${id} ${m + 1}r`] = per[`${id} ${m + 1}r`] || [0, 0]);
      q[1]++;
      if (r.mapa > m || r.fase === 'fi') q[0]++;
    });
    console.log('  passen:', Object.entries(per).sort().map(([k, [a, b]]) => `${k} ${a}/${b} (${cent(a, b)})`).join(' · '));
    const camins = {};
    for (const r of R) if (r.ruta.length >= PASSOS - 1) (camins[r.ruta.slice(1, PASSOS - 1).join('>')] = camins[r.ruta.slice(1, PASSOS - 1).join('>')] || []).push(r.fase === 'fi' ? 1 : 0);
    console.log('  acabats per camí (dels que hi fan els tres mapes):', Object.entries(camins).sort().map(([k, L]) => `${k} ${L.reduce((a, b) => a + b, 0)}/${L.length}`).join(' · '));
    console.log('  acabats per heroi:', herois.map((h) => `${h} ${acabats.filter((r) => r.hero === h).length}/${n}`).join(' · '));
    if (ENV.DETALL) for (const r of R) if (r.fase !== 'fi') console.log(`    ${r.hero.padEnd(11)} llavor ${r.seed} · ${r.ruta[r.mapa]} · ${TRAMS[tram(r)]}, segon ${Math.round(r.tm)} · ${r.fase === 'mort' ? r.qui : `no s'acaba (${r.fase})`}`);
    if (ENV.MAL) {
      const part = {};
      const amb = {};
      for (const r of R) {
        const tot = Object.values(r.mal).reduce((a, b) => a + b, 0) || 1;
        for (const k in r.mal) (part[k] = part[k] || []).push(r.mal[k] / tot);
        for (const id of new Set(r.porta)) (amb[id] = amb[id] || []).push(r.fase === 'fi' ? 1 : 0);
      }
      const mitjana = (L) => L.reduce((a, b) => a + b, 0) / L.length;
      const llista = (o, min = 1) => Object.entries(o).filter(([, L]) => L.length >= min).map(([k, L]) => [k, mitjana(L), L.length]).sort((a, b) => b[1] - a[1]).map(([k, x, c]) => `${k} ${cent(x, 1)} (${c})`).join('  ');
      console.log('  part del mal:', llista(part));
      console.log('  acaben amb:', llista(amb, 4));
    }
  }
}
