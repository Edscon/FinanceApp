// eixam-ulti.js — L'Eixam: les ultis. Només dades i regles; el que passa surt a s.events.
//
// Una ulti és una relíquia a part. En pots tenir unes quantes, però només una de posada, i surt quan l'heroi vol (un botó). A totes les omple el mateix
// rellotge, s.ulti.c: canviar-la a la pausa ni el buida ni l'omple. En dona la primera cosa forta que cau a cada mapa (i, si no n'ha caigut cap, el cap
// final): se'n tria una de tres, que pot ser nova o un nivell més d'una de les que ja es tenen.
//
// El que treu no va en punts sinó en parts de la vida de cada un, i així serveix igual al minut u que al vint. Als petits, `mal` a cada cop. Als forts i als
// caps finals els pot treure com a molt el que diu SOSTRE, i cada cop se n'endú una part (`p`) del que encara queda per arribar-hi.
import { FOES } from './eixam-dades.js';
import { COFRE } from './eixam-troballes.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// T: segons que triga a omplir-se. cad: quina part del que ataquen més sovint els artefactes li fa també a ella. inv: segons que l'heroi no rep res en
// llançar-la. obre: l'empenta amb què s'obre pas, [fins on, quant, quant els estaborneix]. area: quina part de l'abast de més li arriba
export const ULTI = { T: 60, cad: 0.5, inv: 1.3, obre: [46, 130, 0.45], area: 0.5, max: 3 };
export const SOSTRE = { fort: [0.42, 0.54, 0.68], cap: [0.05, 0.064, 0.08] };

// Les xifres amb tres valors són les de cada nivell.
export const ULTIS = {
  mitjanit: {
    name: 'Mitjanit en punt', icon: 'u_mitjanit', mena: 'cop',
    desc: 'Una campana enorme toca tres cops. Cada toc és una onada que pica, empeny i estaborneix.',
    up: ['Toca quatre cops.', 'Toca cinc cops, i l’onada arriba més lluny.'],
    // cada: segons entre toc i toc. v: el que corre l'onada
    q: { n: [3, 4, 5], r: [165, 175, 205], primer: 0.3, cada: 0.95, v: 290, mal: 0.6, p: [0.6, 0.5, 0.45], stun: 0.8, push: 150 },
  },
  correfoc: {
    name: 'Correfoc', icon: 'u_correfoc', mena: 'foc',
    desc: 'Una colla de diables corre al teu voltant i ho encén tot.',
    up: ['Vuit diables, i corren una estona més.', 'Deu diables, i obren més la rotllana.'],
    // Dues rotllanes que es creuen. gira: el que corren. dins: on va la de dins, respecte de la de fora. cada: segons fins que torna a tocar el mateix
    q: { n: [6, 8, 10], T: [5.2, 6, 6.8], r: [98, 108, 124], gira: 2.2, dins: 0.55, toca: 13, cada: 0.4, mal: 0.55, p: 0.16, push: 70 },
  },
  gelada: {
    name: 'Gran gelada', icon: 'u_gelada', mena: 'glac',
    desc: 'Tothom queda glaçat. Quan el glaç s’esberla, se’ls endú.',
    up: ['El glaç arriba més lluny i dura més.', 'Encara arriba més lluny i dura més.'],
    // v: el que corre el fred. trenca: el que corre l'esberlada, del mig cap enfora
    q: { r: [170, 195, 225], v: 430, T: [2.5, 3, 3.5], trenca: 330, mal: 1, p: 0.95, push: 80 },
  },
  estels: {
    name: 'Llàgrimes de Sant Llorenç', icon: 'u_estels', mena: 'esperit',
    desc: 'Plouen trenta-dos estels sobre els enemics.',
    up: ['Plouen quaranta-dos estels.', 'Plouen cinquanta-quatre estels, més grossos.'],
    // cau: segons que triga cada un a arribar a terra
    q: { n: [32, 42, 54], T: [4.6, 5.2, 5.8], cau: 0.55, r: [24, 25, 29], mal: 0.9, p: 0.2, push: 80 },
  },
  corbs: {
    name: 'Estol de corbs', icon: 'u_corbs', mena: 'tall',
    desc: 'Un estol de corbs et volta i es llança contra tothom que s’acosta.',
    up: ['Vint-i-sis corbs, i s’hi queden més estona.', 'Trenta-quatre corbs, i s’hi queden encara més estona.'],
    // r: fins on van a buscar algú. v: el que corren quan s'hi llancen. espera: segons entre una picada i la següent
    q: { n: [20, 26, 34], T: [6, 6.8, 7.6], r: 150, v: 380, espera: 0.16, mal: 0.7, p: 0.03 },
  },
  esbarzer: {
    name: 'Esbarzer', icon: 'u_esbarzer', mena: 'veri', tancat: true,
    desc: 'Un bosc d’espines surt de terra al teu voltant. Qui hi entra queda atrapat.',
    up: ['El bosc és més gran i dura més.', 'Encara més gran, i dura més.'],
    q: { n: [18, 24, 32], T: [7, 8, 9], r: [92, 106, 124], toca: 19, cada: 0.45, mal: 0.24, p: 0.2, slow: 0.7 },
  },
  arrel: {
    name: 'Arrel de llamp', icon: 'u_arrel', mena: 'llamp', tancat: true,
    desc: 'El llamp arrela a terra i creix cap a tots cantons. Qui toca, queda clavat fins que peta.',
    up: ['Vuit arrels, més llargues.', 'Deu arrels, encara més llargues.'],
    // creix: segons que triga a arribar a la punta. fi: el que treu quan peta. salta: fins on arriba l'espurna que en surt
    q: { n: [7, 8, 10], r: [130, 150, 178], creix: 0.95, T: [2.3, 2.6, 2.9], toca: 15, salta: [26, 28, 32], mal: 0.4, fi: 1, p: 0.5 },
  },
  mans: {
    name: 'Mans d’or', icon: 'u_mans', tancat: true,
    desc: 'Els enemics del teu voltant es tornen d’or i s’esberlen en monedes.',
    up: ['Arriba més lluny i dona més monedes.', 'Encara més lluny, i encara més monedes.'],
    // or: per quant es multiplica el que deixa cada un. gros: les morts que val el que se'n treu d'un de fort o d'un cap final
    q: { r: [130, 150, 180], v: 300, T: 1.15, mal: 1, p: 0.9, or: [3, 4, 5], gros: 10 },
  },
  passes: {
    name: 'Passes de gegant', icon: 'u_passes', mena: 'cop', tancat: true,
    desc: 'Et fas gegant. Res no et fa mal, i cada passa ho aixafa tot.',
    up: ['Ets més gros, i una estona més.', 'Encara més gros, i encara més estona.'],
    // k: per quant es fa gran. spd: el que camina de més. cada: segons entre passa i passa
    q: { T: [6, 7, 8], k: [2, 2.2, 2.4], r: [36, 41, 47], cada: 0.36, spd: 1.25, mal: 0.8, p: 0.13, push: 170, stun: 0.5 },
  },
};
export const ULTI_IDS = Object.keys(ULTIS);
export const ULTIS_TANCADES = ULTI_IDS.filter((id) => ULTIS[id].tancat);
// Les xifres d'una ulti a un nivell
export const xifres = (id, lvl) => Object.fromEntries(Object.entries(ULTIS[id].q).map(([k, v]) => [k, Array.isArray(v) ? v[clamp(lvl, 1, ULTI.max) - 1] : v]));

// El que en guarda la partida. te: les que es tenen, { id, lvl }. id: la que es porta posada. c: com de plena està, de 0 a 1. ara: la que està passant, si
// n'hi ha cap. tria: quantes en queden per triar. vistes: quants cops se n'ha triat. donada: aquest mapa ja n'ha donat una. n, morts, max: les que s'han
// llançat, a qui s'han endut entre totes i a quants la que més
export const novaUlti = () => ({ te: [], id: null, c: 0, ara: null, tria: 0, vistes: 0, donada: false, n: 0, morts: 0, max: 0 });
export const mapaUlti = (q) => ({ ...q, ara: null, donada: false });

export const tens = (s, id) => s.ulti.te.find((u) => u.id === id) || null;
export const uberta = (s, id) => !ULTIS[id].tancat || s.oberts.includes(id);
// La que està passant, si és aquesta
export const enMarxa = (s, id) => (s.ulti.ara && s.ulti.ara.id === id ? s.ulti.ara : null);

// Fins on arriba, comptant-hi l'amplada de més que es porta
const gran = (s) => 1 + (s.st.area - 1) * ULTI.area;
export const abast = (s, q) => q.r * gran(s);

// U: el que cal del motor (vegeu eixam.js): near, hurt, seen, or, atzar
export function ultis(U) {
  const ritme = (s) => 1 + (s.st.cad - 1) * ULTI.cad + s.st.ulti;

  // Un cop de la ulti `a`
  function pica(s, a, e, mal, p, o = {}) {
    const f = FOES[e.type];
    if (e.dead || f.manso) return;
    let part = mal * (1 + s.st.dent);
    if (e.boss || f.elit) {
      const ja = a.tret[e.id] || 0;
      part = (SOSTRE[e.boss ? 'cap' : 'fort'][a.lvl - 1] * (1 + s.st.dent) - ja) * p;
      a.tret[e.id] = ja + part;
    }
    U.hurt(s, e, e.maxHp * part, { by: 'ulti', raw: true, tro: true, fx: true, big: true, mena: ULTIS[a.id].mena, ...o });
    if (e.dead) a.morts++;
  }
  // Una onada que s'eixampla des d'un punt: toca cada un quan hi passa
  function ona(s, o, r, fn) {
    o.r = Math.min(r, o.r);
    for (const e of s.foes) {
      const dx = e.x - o.x;
      const dy = e.y - o.y;
      const d = hyp(dx, dy) || 1;
      if (e.dead || d > o.r + e.r || o.vist.includes(e.id)) continue;
      o.vist.push(e.id);
      fn(e, dx / d, dy / d);
    }
  }

  // ---------- Què fa cada una ----------

  // En començar. a: el que se'n recorda mentre dura; q: les seves xifres
  const COMENCA = {
    correfoc(s, a, q) {
      a.an = s.rnd() * TAU;
      a.vist = {};
      for (let i = 0; i < q.n; i++) a.L.push([a.x, a.y]);
    },
    gelada(s, a) {
      a.ona = { x: a.x, y: a.y, r: 4, vist: [] };
    },
    corbs(s, a, q) {
      for (let i = 0; i < q.n; i++) a.L.push({ x: a.x, y: a.y, an: (i * TAU) / q.n, r: 26 + 22 * s.rnd(), st: 0, e: 0, t: 0.35 + 0.5 * s.rnd(), dx: 1, dy: 0 });
    },
    esbarzer(s, a, q) {
      // Les tiges surten en espiral, del mig cap enfora, i deixen un clap on és l'heroi
      const R = q.r * gran(s);
      for (let i = 0; i < q.n; i++) {
        const r = 24 + (R - 24) * Math.sqrt((i + 0.5) / q.n);
        const an = i * 2.39996 + s.rnd() * 0.4;
        a.L.push([a.x + Math.cos(an) * r, a.y + Math.sin(an) * r * 0.92, 0.06 + (0.75 * i) / q.n, Math.floor(s.rnd() * 6)]);
      }
      a.tic = 0.2;
    },
    arrel(s, a, q) {
      a.L = arrela(a.x, a.y, q.r * gran(s), q.n, s.rnd);
      a.vist = [];
      a.fins = 0;
    },
    mans(s, a) {
      a.ona = { x: a.x, y: a.y, r: 4, vist: [] };
    },
  };

  // Les arrels: una llista de nusos [x, y, com de lluny és del començament, de quin nus surt, el gruix]. Cada una fa la seva drecera i de tant en tant s'obre
  function arrela(x0, y0, R, n, rnd) {
    const L = [[x0, y0, 0, -1, 1]];
    const PAS = 9;
    const tira = (de, an, fins, w, fill) => {
      let i = de;
      let a = an;
      while (L[i][2] < fins && L.length < 420) {
        a += (rnd() - 0.5) * 0.95 + (an - a) * 0.3;
        const [x, y, d] = L[i];
        L.push([x + Math.cos(a) * PAS, y + Math.sin(a) * PAS * 0.92, d + PAS, i, w * (1 - (0.6 * d) / R)]);
        i = L.length - 1;
        if (fill < 2 && rnd() < 0.3) tira(i, a + (rnd() < 0.5 ? -1 : 1) * (0.5 + 0.5 * rnd()), Math.min(fins, d + PAS + R * (0.18 + 0.28 * rnd())), w * 0.62, fill + 1);
      }
    };
    const a0 = rnd() * TAU;
    for (let k = 0; k < n; k++) tira(0, a0 + ((k + (rnd() - 0.5) * 0.4) * TAU) / n, R * (0.8 + 0.2 * rnd()), 1, 0);
    return L;
  }

  // On cau el proper estel: allà on n'hi ha més d'apinyats, de tres que es miren a l'atzar; una de cada quatre vegades, el cap final; una de cada sis, un de fort
  function blanc(s, r) {
    const h = s.hero;
    if (s.boss && !s.boss.dead && s.rnd() < 0.25 && U.seen(s, s.boss)) return [s.boss.x, s.boss.y];
    const L = s.foes.filter((e) => !e.dead && !FOES[e.type].manso && U.seen(s, e, -4));
    const G = s.rnd() < 0.17 ? L.filter((e) => FOES[e.type].elit) : [];
    if (G.length) {
      const e = G[Math.floor(s.rnd() * G.length)];
      return [e.x + e.vx * 0.3, e.y + e.vy * 0.3];
    }
    let best = null;
    let bn = 0;
    for (let k = 0; k < 3 && L.length; k++) {
      const e = L[Math.floor(s.rnd() * L.length)];
      let n = 0;
      U.near(s, e.x, e.y, r, () => n++);
      if (n > bn) [best, bn] = [e, n];
    }
    const an = s.rnd() * TAU;
    const d = 30 + 90 * s.rnd();
    return best ? [best.x + best.vx * 0.3, best.y + best.vy * 0.3] : [h.x + Math.cos(an) * d, h.y + Math.sin(an) * d];
  }

  // A cada pas. Retorna si encara dura
  const FA = {
    mitjanit(s, a, q, dt) {
      const h = s.hero;
      const R = q.r * gran(s);
      while (a.n < q.n && a.t >= q.primer + a.n * q.cada) {
        a.n++;
        a.L.push({ x: h.x, y: h.y, r: 6, vist: [] });
        s.events.push({ t: 'u', k: 'toc', x: h.x, y: h.y, n: a.n, r: R });
      }
      for (const o of a.L) {
        o.r += q.v * dt;
        ona(s, o, R, (e, ux, uy) => pica(s, a, e, q.mal, q.p, { stun: q.stun, kx: ux * q.push, ky: uy * q.push }));
      }
      if (a.L.length && a.L[0].r >= R) a.L.shift();
      return a.n < q.n || a.L.length > 0;
    },

    correfoc(s, a, q, dt) {
      const h = s.hero;
      const k = clamp(a.t / q.T, 0, 1);
      a.x += (h.x - a.x) * Math.min(1, dt * 5);
      a.y += (h.y - a.y) * Math.min(1, dt * 5);
      a.an += q.gira * dt;
      // S'obren de seguida, es mantenen i a l'últim es tornen a tancar
      const r = q.r * gran(s) * Math.min(1, k * 4.5, (1 - k) * 6) ** 0.7;
      a.L.forEach((d, i) => {
        const dins = i % 2;
        const an = (dins ? -1.25 : 1) * a.an + (i * TAU) / q.n;
        const R = Math.max(8, r * (dins ? q.dins : 1));
        d[0] = a.x + Math.cos(an) * R;
        d[1] = a.y + Math.sin(an) * R * 0.92;
        U.near(s, d[0], d[1], q.toca, (e, dx, dy) => {
          if ((a.vist[e.id] || 0) > a.t) return;
          a.vist[e.id] = a.t + q.cada;
          const D = hyp(dx, dy) || 1;
          pica(s, a, e, q.mal, q.p, { kx: (dx / D) * q.push, ky: (dy / D) * q.push });
          s.events.push({ t: 'u', k: 'crema', x: e.x, y: e.y });
        });
      });
      return k < 1;
    },

    gelada(s, a, q, dt) {
      const R = q.r * gran(s);
      const O = a.ona;
      if (a.t < q.T) {
        O.r += q.v * dt;
        ona(s, O, R, (e) => {
          const f = FOES[e.type];
          if (e.boss || (f.mini && e.st)) return void (e.slow = Math.max(e.slow, q.T - a.t)); // a mig atac no se'ls atura
          e.stun = Math.max(e.stun, q.T - a.t + 0.6);
          e.gel = Math.max(e.gel || 0, s.t + q.T - a.t + 0.6);
        });
        return true;
      }
      if (!a.n) {
        a.n = 1;
        a.r = 0;
        s.events.push({ t: 'u', k: 'esberla', x: O.x, y: O.y, r: R });
      }
      a.r += q.trenca * dt;
      for (const e of s.foes) {
        const dx = e.x - O.x;
        const dy = e.y - O.y;
        const d = hyp(dx, dy) || 1;
        const i = e.dead || d > a.r ? -1 : O.vist.indexOf(e.id);
        if (i < 0) continue;
        O.vist.splice(i, 1);
        e.gel = 0;
        e.stun = Math.min(e.stun, 0.2);
        s.events.push({ t: 'u', k: 'trossos', x: e.x, y: e.y });
        pica(s, a, e, q.mal, q.p, { kx: (dx / d) * q.push, ky: (dy / d) * q.push });
      }
      return a.r < R + 60;
    },

    estels(s, a, q, dt) {
      while (a.n < q.n && a.t >= (a.n / q.n) * (q.T - q.cau)) {
        const [x, y] = blanc(s, q.r);
        a.L.push([x, y, 0, a.n++]);
      }
      for (const o of a.L) {
        if ((o[2] += dt) < q.cau) continue;
        const r = q.r * gran(s);
        U.near(s, o[0], o[1], r, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          pica(s, a, e, q.mal, q.p, { kx: (dx / d) * q.push, ky: (dy / d) * q.push });
        });
        s.events.push({ t: 'u', k: 'estel', x: o[0], y: o[1], r });
      }
      a.L = a.L.filter((o) => o[2] < q.cau);
      return a.n < q.n || a.L.length > 0;
    },

    corbs(s, a, q, dt) {
      const h = s.hero;
      const fi = a.t > q.T;
      const V = fi ? [] : s.foes.filter((e) => !e.dead && !FOES[e.type].manso && !(e.neix > 0) && hyp(e.x - h.x, e.y - h.y) < q.r * gran(s) && U.seen(s, e, 4));
      for (const c of a.L) {
        c.t -= dt;
        if (c.st === 1) {
          // S'hi llança
          const e = s.foes.find((o) => o.id === c.e);
          if (!e || e.dead) {
            Object.assign(c, { st: 0, t: 0.06 });
            continue;
          }
          const dx = e.x - c.x;
          const dy = e.y - 4 - c.y;
          const d = hyp(dx, dy) || 1;
          [c.dx, c.dy] = [dx / d, dy / d];
          c.x += c.dx * Math.min(d, q.v * dt);
          c.y += c.dy * Math.min(d, q.v * dt);
          if (d > e.r + 5) continue;
          pica(s, a, e, q.mal, q.p, { kx: c.dx * 45, ky: c.dy * 45 });
          s.events.push({ t: 'u', k: 'bec', x: e.x, y: e.y, an: Math.atan2(c.dy, c.dx) });
          Object.assign(c, { st: 2, t: 0.16 });
        } else if (c.st === 2) {
          // Passa de llarg
          c.x += c.dx * q.v * 0.7 * dt;
          c.y += (c.dy * 0.5 - 0.5) * q.v * 0.7 * dt;
          if (c.t <= 0) Object.assign(c, { st: 0, t: q.espera * (0.7 + 0.6 * s.rnd()) });
        } else {
          // Volta l'heroi. Quan s'acaba, cada cop més amunt i més lluny
          c.an += (2.6 + (c.r % 5) * 0.16) * dt;
          const R = c.r * (fi ? 1 + 3 * (a.t - q.T) : 1);
          const x = h.x + Math.cos(c.an) * R;
          const y = h.y - 10 + Math.sin(c.an) * R * 0.62 - (fi ? 200 * (a.t - q.T) ** 2 : 0);
          const f = Math.min(1, dt * 7);
          [c.dx, c.dy] = [x - c.x, y - c.y];
          c.x += c.dx * f;
          c.y += c.dy * f;
          // Un de cada quatre va a pels grossos, si n'hi ha
          if (c.t <= 0 && V.length) {
            const G = s.rnd() < 0.25 ? V.filter((e) => e.boss || FOES[e.type].elit) : [];
            const L = G.length ? G : V;
            Object.assign(c, { st: 1, e: L[Math.floor(s.rnd() * L.length)].id });
          }
        }
      }
      return a.t < q.T + 1;
    },

    esbarzer(s, a, q, dt) {
      if ((a.tic -= dt) <= 0 && a.t < q.T) {
        a.tic += q.cada;
        const T = new Set();
        for (const [x, y, de] of a.L) if (a.t > de + 0.15) U.near(s, x, y, q.toca, (e) => T.add(e));
        for (const e of T) pica(s, a, e, q.mal, q.p, { slow: q.slow, suau: true, big: false });
        if (T.size) s.events.push({ t: 'u', k: 'punxa', n: T.size, x: a.x, y: a.y });
      }
      return a.t < q.T + 0.5; // al final, les tiges s'enfonsen
    },

    arrel(s, a, q) {
      // La punta corre: cada nus on arriba clava els que hi ha. I fins que peta, cada nus viu mira de tant en tant si algú més l'ha trepitjat
      const lluny = q.r * gran(s) * (1 - (1 - clamp(a.t / q.creix, 0, 1)) ** 2);
      const torn = a.fins++ % 6;
      for (let i = 0; i < a.L.length; i++) {
        const o = a.L[i];
        if (o[2] > lluny || o[4] <= 0 || (o[5] && i % 6 !== torn)) continue;
        o[5] = 1;
        U.near(s, o[0], o[1], q.toca, (e) => {
          if (a.vist.includes(e.id)) return;
          a.vist.push(e.id);
          pica(s, a, e, q.mal, q.p, { stun: Math.max(0.3, q.T - a.t + 0.1) });
          s.events.push({ t: 'u', k: 'clava', x: e.x, y: e.y });
        });
      }
      if (a.t < q.T) return true;
      s.events.push({ t: 'u', k: 'peta', x: a.x, y: a.y, r: q.r * gran(s) });
      // Cada un que hi ha clavat es descarrega, i l'espurna salta als del costat
      const L = s.foes.filter((e) => !e.dead && a.vist.includes(e.id));
      const prop = new Set();
      for (const e of L) {
        s.events.push({ t: 'u', k: 'descarrega', x: e.x, y: e.y });
        U.near(s, e.x, e.y, q.salta, (o) => a.vist.includes(o.id) || prop.add(o));
        pica(s, a, e, q.fi, 1);
      }
      for (const e of prop) pica(s, a, e, q.fi, 1);
      return false;
    },

    mans(s, a, q, dt) {
      const O = a.ona;
      const R = q.r * gran(s);
      const creix = O.r < R; // un cop és del tot oberta ja no n'agafa cap més: si no, mentre anés venint gent no s'acabaria mai
      O.r += q.v * dt;
      if (creix) ona(s, O, R, (e) => {
        const f = FOES[e.type];
        if (f.manso) return;
        const gros = e.boss || f.elit;
        if (!gros) {
          e.stun = Math.max(e.stun, q.T + 0.1);
          e.daurat = s.t + q.T + 0.1;
        }
        a.L.push([e.id, gros ? 0 : q.T]);
      });
      for (const o of a.L) {
        if ((o[1] -= dt) > 0) continue;
        const e = s.foes.find((f) => f.id === o[0]);
        o[1] = -1;
        if (!e || e.dead) continue;
        const n = Math.round(COFRE.mort * (e.boss || FOES[e.type].elit ? q.gros : q.or));
        U.or(s, n);
        a.or += n;
        s.events.push({ t: 'u', k: 'or', x: e.x, y: e.y, n, id: e.id });
        pica(s, a, e, q.mal, q.p);
      }
      a.L = a.L.filter((o) => o[1] > 0);
      return O.r < R || a.L.length > 0;
    },

    passes(s, a, q, dt) {
      const h = s.hero;
      h.inv = Math.max(h.inv, a.t < q.T - 0.2 ? 0.2 : 0);
      a.pas = (a.pas || 0) + dt * (h.walk ? 1 : 0.6);
      if (a.t > 0.3 && a.pas >= q.cada && a.t < q.T) {
        a.pas = 0;
        a.n++;
        const m = a.n % 2 ? 1 : -1;
        const v = hyp(h.vx, h.vy) || 1;
        const [x, y] = h.walk ? [h.x - (h.vy / v) * 7 * m, h.y + (h.vx / v) * 7 * m] : [h.x + 9 * m, h.y + 2];
        const r = q.r * gran(s);
        U.near(s, x, y, r, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          pica(s, a, e, q.mal, q.p, { stun: q.stun, crack: true, kx: (dx / d) * q.push, ky: (dy / d) * q.push });
        });
        s.events.push({ t: 'u', k: 'passa', x, y, r, n: a.n });
      }
      return a.t < q.T;
    },
  };

  // ---------- Llançar-la, omplir-la, triar-la ----------

  function llanca(s) {
    const Q = s.ulti;
    const u = Q.id && tens(s, Q.id);
    if (!u || Q.c < 1 || Q.ara || s.phase !== 'joc') return false;
    const h = s.hero;
    Q.c = 0;
    Q.n++;
    Q.ara = { id: u.id, lvl: u.lvl, q: xifres(u.id, u.lvl), t: 0, x: h.x, y: h.y, n: 0, L: [], tret: {}, morts: 0, or: 0 };
    h.inv = Math.max(h.inv, ULTI.inv);
    // Sigui quina sigui, d'entrada s'obre pas
    const [r, push, stun] = ULTI.obre;
    U.near(s, h.x, h.y, r, (e, dx, dy) => {
      if (e.boss || FOES[e.type].manso) return;
      const d = hyp(dx, dy) || 1;
      e.kx += ((dx / d) * push) / e.mass;
      e.ky += ((dy / d) * push) / e.mass;
      e.stun = Math.max(e.stun, FOES[e.type].elit ? 0 : stun);
    });
    if (COMENCA[u.id]) COMENCA[u.id](s, Q.ara, Q.ara.q);
    s.events.push({ t: 'ulti', id: u.id, lvl: u.lvl, x: h.x, y: h.y });
    return true;
  }
  function acaba(s) {
    const Q = s.ulti;
    const { id, morts, or } = Q.ara;
    Q.morts += morts;
    Q.max = Math.max(Q.max, morts);
    Q.ara = null;
    s.events.push({ t: 'ulti_fi', id, morts, or });
  }
  function pas(s, dt) {
    const Q = s.ulti;
    if (Q.id && Q.c < 1) {
      Q.c = Math.min(1, Q.c + (dt * ritme(s)) / ULTI.T);
      if (Q.c >= 1) s.events.push({ t: 'ulti_apunt', id: Q.id });
    }
    if (!Q.ara) return;
    Q.ara.t += dt;
    if (!FA[Q.ara.id](s, Q.ara, Q.ara.q, dt)) acaba(s);
  }

  // Les tres que es poden triar. Si la que es porta encara pot pujar, hi és segur; la resta, noves mentre n'hi hagi
  function ofertes(s) {
    const Q = s.ulti;
    const r = U.atzar(s, 701, Q.vistes);
    const pugen = Q.te.filter((u) => u.lvl < ULTI.max).map((u) => u.id).sort((a, b) => (b === Q.id) - (a === Q.id));
    const noves = ULTI_IDS.filter((id) => uberta(s, id) && !tens(s, id));
    const L = pugen.slice(0, 1);
    while (L.length < 3 && noves.length) L.push(noves.splice(Math.floor(r() * noves.length), 1)[0]);
    for (const id of pugen) if (L.length < 3 && !L.includes(id)) L.push(id);
    return L.map((id) => ({ id, lvl: tens(s, id) ? tens(s, id).lvl + 1 : 1 }));
  }
  // Es queda la que ha triat, i ja va posada. La primera ve carregada; les altres es troben el rellotge tal com estava
  function tria(s, id) {
    const Q = s.ulti;
    const o = Q.tria > 0 && ofertes(s).find((u) => u.id === id);
    if (!o) return null;
    Q.tria--;
    Q.vistes++;
    if (o.lvl > 1) tens(s, id).lvl = o.lvl;
    else Q.te.push({ id, lvl: 1 });
    if (!Q.id) Q.c = 1;
    Q.id = id;
    s.events.push({ t: 'ulti_nova', id, lvl: o.lvl });
    return o;
  }
  // En posa una altra de les que es tenen. El rellotge no es toca
  function posa(s, id) {
    if (!tens(s, id)) return false;
    s.ulti.id = id;
    return true;
  }
  // Un de fort, o un cap final, ha caigut: si aquest mapa encara no n'havia donat cap, la deixa ell. Retorna si l'ha deixat
  function deixa(s) {
    const Q = s.ulti;
    if (Q.donada || !ofertes(s).length) return false;
    Q.donada = true;
    return true;
  }

  return { llanca, pas, ofertes, tria, posa, deixa };
}
