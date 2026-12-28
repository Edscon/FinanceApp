// escapa.mjs — un combat és just si sempre hi ha per on sortir-ne. Des d'un moment del combat prova tots els camins que podria fer l'heroi i diu si
// en queda algun sense cap cop. No és un jugador: ho veu tot a venir. Per això juga amb desavantatge: l'heroi hi fa més bulto (marge) i només pot
// canviar de camí uns quants cops per segon (cada).
//
// Ús: node tools/escapa.mjs [fase 1-4] [grau 0-3] [atac,atac]
//     Sense atacs, el que fa de debò a cada fase, començant per cada un dels del seu ordre. Amb atacs, aquells l'un darrere l'altre
//     SEGONS=9  LLAVORS=2  APAGATS=4 (quants fanals són apagats)  MARGE=2 (quantes vegades el seu bulto)  CADA=0.2 (segons entre dos canvis de camí)
import * as X from '../web/js/eixam.js';
import { FAR } from '../web/js/eixam-dades.js';

const DIRS = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)])];
const L = ['bolts', 'marks', 'waves', 'lamps', 'foes', 'picks', 'brases', 'webs', 'gasos'];
// Una còpia de la partida que pot anar per la seva banda. Només es copia el que es mou; la resta (artefactes, troballes) hi és buit
function bessona(s) {
  const c = { ...s, rnd: X.azar(s.rnd.on()), hero: { ...s.hero }, clock: { ...s.clock }, far: { ...s.far }, tret: { ...s.tret }, events: [] };
  for (const k of L) c[k] = s[k].map((o) => ({ ...o }));
  c.boss = s.boss ? c.foes.find((e) => e.id === s.boss.id) || null : null;
  return c;
}

// Retorna { viu: segons que en queda algun, pas: el moment més estret (quants llocs diferents hi havia on ser) }
export function escapa(s0, { segons = 10, cada = 0.2, feix = 40, casella = 9, marge = 2, dt = 1 / 60 } = {}) {
  const passos = Math.round(cada / dt);
  const inici = bessona(s0);
  Object.assign(inici.hero, { r: s0.hero.r * marge, inv: 0, hp: 1e6, maxHp: 1e6 });
  let F = [inici];
  let pas = Infinity;
  for (let t = 0; t < segons - 1e-6; t += cada) {
    const seg = new Map();
    for (const n of F) {
      for (const [x, y] of DIRS) {
        const c = bessona(n);
        let be = true;
        for (let i = 0; i < passos && be; i++) {
          X.step(c, { x, y }, dt);
          be = c.hero.hp >= 1e6 && c.hero.inv <= 0;
          c.events.length = 0;
        }
        if (!be) continue;
        const k = `${Math.round(c.hero.x / casella)},${Math.round(c.hero.y / casella)}`;
        if (!seg.has(k)) seg.set(k, c);
      }
    }
    if (!seg.size) return { viu: t, pas: 0 };
    if (t > 1) pas = Math.min(pas, seg.size);
    F = [...seg.values()];
    // Si n'hi ha massa, es queden els que estan més repartits
    if (F.length > feix) F = F.map((c, i) => [((i * 2654435761) >>> 0) / 4294967296, c]).sort((a, b) => a[0] - b[0]).slice(0, feix).map(([, c]) => c);
  }
  return { viu: segons, pas };
}

// L'Apagallums, a la fase i el grau que es vol, a punt de fer els atacs de la llista l'un darrere l'altre
export function alFar({ fase = 1, grau = 0, plan = null, primer = 0, seed = 1, apagats = 4, lloc = 0 } = {}) {
  const abans = FAR.plans[fase - 1];
  if (plan) FAR.plans[fase - 1] = plan;
  const s = X.create({ seed, nit: 'far', grau, first: null, hp: 60 });
  s.slots.length = 0;
  s.hero.hp = s.hero.maxHp = 1e6;
  for (let i = 0; i < 60 * 12 && !(s.boss && s.boss.st !== 'entra'); i++) X.step(s, { x: 0, y: 0 }), (s.events.length = 0);
  const e = s.boss;
  const an = lloc * 2.4;
  Object.assign(e, { fase, n: primer, st: null, next: null, wait: 0.5, two: fase > 1, mantell: FAR.mantell[fase - 1], x: 0, y: -60, left: 0, hp: e.maxHp * (fase > 1 ? FAR.talls[fase - 2] - 0.01 : 1), daze: 0 });
  Object.assign(s.hero, { x: Math.cos(an) * 95, y: Math.sin(an) * 95, inv: 0 });
  s.bolts = [];
  s.marks = [];
  s.waves = [];
  s.lamps.forEach((l, i) => i < apagats && Object.assign(l, { lit: false, fill: 0 }));
  return { s, torna: () => (FAR.plans[fase - 1] = abans) };
}

export function parelles(fase) {
  const P = [...new Set(FAR.plans[fase - 1])].filter((a) => a !== 'apaga' && a !== 'totfosc');
  return P.flatMap((a, i) => P.slice(i).map((b) => (a === b ? [a] : [a, b])));
}

if (process.argv[1] && process.argv[1].endsWith('escapa.mjs')) {
  const [, , f, g, p] = process.argv;
  const { SEGONS = 9, LLAVORS = 2, APAGATS = 4, MARGE = 2, FEIX = 40, CADA = 0.2 } = process.env;
  const t0 = Date.now();
  for (const fase of f ? [+f] : [1, 2, 3, 4]) {
    for (const grau of g ? [+g] : [0, 3]) {
      const surt = [];
      const plans = p === 'parelles' ? parelles(fase).map((l) => [l, 0]) : p ? [[p.split(','), 0]] : FAR.plans[fase - 1].map((a, i) => [null, i]);
      for (const [plan, primer] of plans) {
        const R = [];
        for (let i = 0; i < +LLAVORS; i++) {
          const { s, torna } = alFar({ fase, grau, plan, primer, seed: i + 1, apagats: +APAGATS, lloc: i });
          R.push(escapa(s, { segons: +SEGONS, marge: +MARGE, feix: +FEIX, cada: +CADA }));
          torna();
        }
        surt.push(`${(plan ? plan.join('+') : FAR.plans[fase - 1][primer]).padEnd(18)} ${R.map((r) => (r.viu < +SEGONS ? `✗ ${r.viu.toFixed(1)}s` : `ok ${String(r.pas).padStart(2)}`)).join('  ')}`);
      }
      console.log(`fase ${fase} · grau ${grau}\n  ${surt.join('\n  ')}`);
    }
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
