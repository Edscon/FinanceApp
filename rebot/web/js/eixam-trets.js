// eixam-trets.js — L'Eixam: el tret dels herois que han anat venint després dels vuit primers (els d'aquells són a eixam.js). Només regles; el que passa surt a s.events.
//
// Cada un s'enganxa a un gest diferent. A FA, el que fa cada heroi en cada moment:
//   camina(s, d)   ha caminat una distància d            atura(s, pow)  s'ha aturat, amb el molinet carregat fins a pow
//   fuet(s, pow)   ha fet un molinet                     mata(s, e)     ha caigut un enemic
//   pas(s, dt)     cada pas                               apunt(s)       com de a punt és el tret, de 0 a 1
//   corre(s)       quantes vegades més de pressa camina   stats(s, st)   el que hi suma sempre
//   mena(s)        de quin element piquen el molinet
//   mes(s, e)      quantes vegades més de mal rep aquest enemic
//   toca(s, e, d, o)  un cop, de qui sigui, li ha tret d de vida
// El que en guarda la partida és a s.tret: n (un compte), t (un rellotge) i L (el que té al camp).
import { TRETS, FOES } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// L'ordre en què l'Homuncle canvia d'element: cada un reacciona amb el d'abans
export const ELEMENTS = ['foc', 'glac', 'llamp', 'veri'];

// Quants volts fa cada planeta de l'Astròloga entre una alineació i la següent: per això, quan toca, tots són a dalt de tot
export const VOLTS = [5, 4, 3, 2];
export const orbita = (i) => 25 + 12 * i;
export const planeta = (T, i, cd) => -Math.PI / 2 + (TAU * VOLTS[i] * T.t) / cd;

// Els plats de la Cuinera, en l'ordre que surten de l'olla
export const PLATS = ['picant', 'brou', 'flam'];

// Si el foc de la Víbria hi arriba: fins a `r` i dins d'un ventall de `obre` radiants a cada banda
const gir = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const alVentall = (dx, dy, er, an, obre) => {
  const d = hyp(dx, dy);
  return d < er + 7 || Math.abs(gir(Math.atan2(dy, dx) - an)) < obre + Math.asin(Math.min(1, er / d));
};
// Quant ha crescut la flamarada: surt de cop i, al final, s'escurça
export const flamarada = (f, dura) => Math.min(1, 0.35 + (dura - f.t) / 0.22, 0.25 + f.t / 0.16);

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, seen, blast, shot, tq, creix, gem, or, glaca, heal, stats
export function trets(U) {
  const { near, hurt, blast, tq, creix } = U;
  const q = (s) => TRETS[s.hero.type].q;
  const bo = (e) => !e.dead && !e.sota && !(e.neix > 0) && !FOES[e.type].manso;
  const pou = (s, k, x, y, r, dps, life, o) => s.pools.push({ k, x, y, r: r * s.st.area, dps: dps * creix(s), life, max: life, tick: 0.1, by: 'tret', slow: 0, ...o });

  // El Boletaire: el bolet rebenta en un núvol d'espores
  function rebenta(s, m, trepitjat) {
    m.gone = true;
    const r = tq(s, 'r');
    pou(s, 'espora', m.x, m.y, r, tq(s, 'dps'), q(s).dura, { mena: 'veri', slow: 0.4 });
    s.events.push({ t: 'espores', x: m.x, y: m.y, r: r * s.st.area, trepitjat });
    if (trepitjat) s.tret.t = q(s).correT;
  }

  // L'Arnau: el cavall travessa el camp de banda a banda, per on n'hi ha més; si hi ha un cap final, per sobre seu
  function cavalca(s) {
    const h = s.hero;
    const T = s.tret;
    let y = h.y;
    if (s.boss && bo(s.boss) && U.seen(s, s.boss, 10)) y = s.boss.y;
    else {
      const L = s.foes.filter((e) => bo(e) && U.seen(s, e, 0));
      if (!L.length) return;
      let top = -1;
      for (const e of L) {
        let n = 0;
        for (const f of L) if (Math.abs(f.y - e.y) < q(s).r) n += FOES[f.type].elit ? 5 : 1;
        if (n > top) [top, y] = [n, e.y];
      }
    }
    const dir = s.rnd() < 0.5 ? -1 : 1;
    const lluny = s.view[0] + 48;
    T.n = 0;
    T.t = 0;
    T.L.push({ x: h.x - dir * lluny, y, dir, fi: h.x + dir * lluny, d: 0, hit: [] });
    s.events.push({ t: 'cavall', x: h.x - dir * s.view[0], y, dir });
  }

  const FA = {
    // Cada tres molinets, una bóta que rodola cap on hi ha algú, s'ho endú tot i rebenta
    boter: {
      fuet(s) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (++T.n < x.cada) return;
        T.n = 0;
        const e = U.closest(s, h.x, h.y, x.far);
        const an = e ? Math.atan2(e.y - h.y, e.x - h.x) : h.dir;
        const n = tq(s, 'dmg') * creix(s);
        U.shot(s, 'bota', h.x + Math.cos(an) * 8, h.y + Math.sin(an) * 8, an, x.v, n, { by: 'tret', pierce: 999, life: x.far / x.v, r: x.r, push: x.push, fi: { r: x.esclat, dmg: n * x.fi } });
        s.events.push({ t: 'barrilada', x: h.x, y: h.y, an });
      },
      apunt: (s) => s.tret.n / (q(s).cada - 1),
    },
    // Cada uns quants que cauen brota un bolet; trepitjar-lo el rebenta
    boletaire: {
      mata(s, e) {
        const T = s.tret;
        if (s.far) return;
        T.n = Math.min(tq(s, 'cada'), T.n + 1);
        if (T.n < tq(s, 'cada') || T.L.length >= q(s).max) return;
        T.n = 0;
        T.L.push({ x: e.x, y: e.y, t: 0 });
        s.events.push({ t: 'brota', x: e.x, y: e.y });
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.max(0, T.t - dt);
        // Al far hi ha pocs enemics: els bolets hi broten sols, no gaire lluny dels seus peus
        if (s.far && (T.n += dt) >= x.far && T.L.length < 2) {
          T.n = 0;
          const a = s.rnd() * TAU;
          T.L.push({ x: h.x + Math.cos(a) * 34, y: h.y + Math.sin(a) * 34, t: 0 });
        }
        for (const m of T.L) {
          m.t += dt;
          if (m.t > 0.45 && hyp(m.x - h.x, m.y - h.y) < x.peu) rebenta(s, m, true);
          else if (m.t > x.viu) rebenta(s, m, false);
        }
        if (T.L.some((m) => m.gone)) T.L = T.L.filter((m) => !m.gone);
      },
      corre: (s) => (s.tret.t > 0 ? q(s).corre : 1),
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.n / (s.far ? q(s).far : tq(s, 'cada'))),
    },
    // Per on camina deixa brases
    carboner: {
      camina(s, d) {
        const T = s.tret;
        const x = q(s);
        if ((T.n += d) < x.cada) return;
        T.n = 0;
        pou(s, 'brases', s.hero.x, s.hero.y, x.r, tq(s, 'dps'), x.dura);
      },
    },
    // El timbal ressona de tant en tant; el molinet de just després fa el doble
    timbaler: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.n = Math.max(0, T.n - dt);
        T.t += dt * s.st.cad;
        if (T.t < tq(s, 'cd') || !U.closest(s, h.x, h.y, x.r * s.st.area)) return; // si no hi ha ningú, s'espera
        T.t = 0;
        T.n = x.doble;
        blast(s, h.x, h.y, x.r, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'redoble', push: x.push, stun: x.stun });
        s.events.push({ t: 'redoble', x: h.x, y: h.y, r: x.r * s.st.area });
      },
      fuet(s) {
        if (s.tret.n <= 0) return;
        s.tret.n = 0;
        s.whip.mes = 2;
        s.events.push({ t: 'doblet', x: s.hero.x, y: s.hero.y });
      },
      apunt: (s) => (s.tret.n > 0 ? 1 : s.tret.t / tq(s, 'cd')),
    },
    // Les abelles de guàrdia volten l'heroi i surten a picar qui s'hi acosta
    abellaire: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const n = tq(s, 'n');
        while (T.L.length < n) T.L.push({ x: h.x, y: h.y, to: 0, t: 0.3 * T.L.length, ph: (T.L.length * TAU) / n, d: 1 });
        const preses = T.L.filter((b) => b.to).map((b) => b.to);
        T.L.forEach((b, i) => {
          b.t -= dt * s.st.cad;
          let e = b.to ? s.foes.find((f) => f.id === b.to && bo(f)) : null;
          if (e && hyp(e.x - h.x, e.y - h.y) > x.far * 1.7) e = null;
          b.to = e ? e.id : 0;
          if (!e && b.t <= 0) {
            // Cada una va pel que té més a prop d'ella, dels que són a l'abast de l'heroi i cap altra no ha triat; si són més abelles que enemics, n'hi van dues
            const prop = s.foes.filter((f) => bo(f) && hyp(f.x - h.x, f.y - h.y) - f.r < x.far);
            const lliures = prop.filter((f) => !preses.includes(f.id));
            for (const f of lliures.length ? lliures : prop) if (!e || hyp(f.x - b.x, f.y - b.y) < hyp(e.x - b.x, e.y - b.y)) e = f;
            if (e) preses.push((b.to = e.id));
            else b.t = 0.1;
          }
          b.ph += dt * 2.6;
          const a = b.ph + (i * TAU) / n;
          const tx = e ? e.x : h.x + Math.cos(a) * 21;
          const ty = e ? e.y : h.y - 4 + Math.sin(a) * 14;
          const dx = tx - b.x;
          const dy = ty - b.y;
          const d = hyp(dx, dy) || 1;
          const m = Math.min(d, (e ? x.v : Math.max(150, d * 7)) * dt);
          b.x += (dx / d) * m;
          b.y += (dy / d) * m;
          if (Math.abs(dx) > 1.5) b.d = dx < 0 ? -1 : 1;
          if (!e || d > e.r + 4) return;
          b.to = 0;
          b.t = x.cd;
          hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', slow: 0.5, kx: (dx / d) * 42, ky: (dy / d) * 42 });
        });
      },
    },
    // Canvia d'element cada pocs segons
    homuncle: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if ((T.t += dt) < x.cd) return;
        T.t = 0;
        T.n = (T.n + 1) % ELEMENTS.length;
        const m = ELEMENTS[T.n];
        s.events.push({ t: 'element', x: h.x, y: h.y, m, r: x.r * s.st.area });
        // En canviar, una esquitxada: els que duien la marca d'abans ja reaccionen
        near(s, h.x, h.y, x.r * s.st.area, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', mena: m, kx: (dx / d) * 40, ky: (dy / d) * 40 });
        });
      },
      mena: (s) => ELEMENTS[s.tret.n % ELEMENTS.length],
      stats: (s, st) => (st.reac += tq(s, 'reac')),
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // Caminant se li encenen llumetes; en aturar-se, volen cap als enemics. Cada una pica un cop i s'apaga
    cervol: {
      pas(s, dt) {
        const T = s.tret;
        const x = q(s);
        const h = s.hero;
        if (h.walk && T.n < tq(s, 'n') && (T.t += dt * s.st.cad) >= x.cada) {
          T.t = 0;
          T.n++;
          s.events.push({ t: 'banya', x: h.x, y: h.y, n: T.n, ple: T.n >= tq(s, 'n') });
        }
        const quants = new Map();
        for (const l of T.L) {
          l.t -= dt;
          let e = l.to ? s.foes.find((f) => f.id === l.to && bo(f)) : null;
          if (!e) {
            // Cada una a un de diferent, mentre n'hi hagi
            e = U.closest(s, l.x, l.y, 150, [...quants.keys()]) || U.closest(s, l.x, l.y, 150);
            l.to = e ? e.id : 0;
          }
          if (e) quants.set(e.id, 1);
          const [tx, ty] = e ? [e.x, e.y] : [l.x + l.vx, l.y + l.vy];
          const d = hyp(tx - l.x, ty - l.y) || 1;
          const k = Math.min(1, 7.5 * dt);
          l.vx += (((tx - l.x) / d) * x.v - l.vx) * k;
          l.vy += (((ty - l.y) / d) * x.v - l.vy) * k;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          if (l.t <= 0) l.gone = true;
          else if (e && d < e.r + 6) {
            l.gone = true;
            hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', kx: ((tx - l.x) / d) * 50, ky: ((ty - l.y) / d) * 50 });
            s.events.push({ t: 'pessic', x: e.x, y: e.y });
          }
        }
        if (T.L.some((l) => l.gone)) T.L = T.L.filter((l) => !l.gone);
      },
      atura(s) {
        const T = s.tret;
        const h = s.hero;
        if (!T.n || !U.closest(s, h.x, h.y, 150)) return; // sense ningú a prop, se les guarda
        for (let i = 0; i < T.n; i++) {
          const a = -Math.PI / 2 + (i - (T.n - 1) / 2) * 0.42;
          T.L.push({ x: h.x + Math.cos(a) * 12, y: h.y - 16 + Math.sin(a) * 10, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, to: 0, t: 2.4 });
        }
        s.events.push({ t: 'llumetes', x: h.x, y: h.y, n: T.n });
        T.n = 0;
        T.t = 0;
      },
      apunt: (s) => s.tret.n / tq(s, 'n'),
    },
    // Quan n'han caigut prou, ve el cavall de foc
    arnau: {
      mata: (s) => void (s.tret.n = Math.min(tq(s, 'cada'), s.tret.n + 1)),
      pas(s, dt) {
        const T = s.tret;
        const x = q(s);
        T.t += dt;
        const cap = s.boss && bo(s.boss);
        if ((T.n >= tq(s, 'cada') && T.t >= x.min) || (cap && T.t >= x.cap)) cavalca(s);
        for (const c of T.L) {
          const m = x.v * dt;
          c.x += c.dir * m;
          near(s, c.x, c.y, x.r, (e, dx, dy) => {
            if (c.hit.includes(e.id)) return;
            c.hit.push(e.id);
            hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', big: true, kx: c.dir * 90, ky: (dy < 0 ? -1 : 1) * 130 }); // els aparta cap amunt i cap avall
          });
          if ((c.d += m) >= x.cadaFoc) {
            c.d = 0;
            pou(s, 'brases', c.x - c.dir * 14, c.y, 11, tq(s, 'dps'), x.dura);
          }
          if ((c.fi - c.x) * c.dir <= 0) c.gone = true;
        }
        if (T.L.some((c) => c.gone)) T.L = T.L.filter((c) => !c.gone);
      },
      apunt: (s) => Math.max(s.tret.n / tq(s, 'cada'), s.boss ? s.tret.t / q(s).cap : 0),
    },
  };

  // El que ja té triat, si encara hi és
  const viu = (s, id) => (id ? s.foes.find((f) => f.id === id && bo(f)) || null : null);
  // Avança cap a un lloc sense passar-se'n. Torna quant n'hi faltava
  function va(o, x, y, v) {
    const dx = x - o.x;
    const dy = y - o.y;
    const d = hyp(dx, dy) || 1;
    const m = Math.min(d, v);
    o.x += (dx / d) * m;
    o.y += (dy / d) * m;
    if (Math.abs(dx) > 1.5) o.d = dx < 0 ? -1 : 1;
    return d;
  }

  Object.assign(FA, {
    // En aturar-se amb gent a prop, un núvol de sutge: qui és a dins va a les palpentes i tot li fa més mal
    escura: {
      pas: (s, dt) => void (s.tret.t = Math.min(q(s).cd, s.tret.t + dt * s.st.cad)),
      atura(s) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (T.t < x.cd || !U.closest(s, h.x, h.y, x.r * s.st.area)) return; // sense ningú a prop, se'l guarda
        T.t = 0;
        pou(s, 'sutge', h.x, h.y, x.r, tq(s, 'dps'), x.dura, { slow: 0.7, mena: 'cop' });
        near(s, h.x, h.y, x.r * s.st.area, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          hurt(s, e, tq(s, 'dps') * creix(s), { by: 'tret', stun: x.stun, kx: (dx / d) * 45, ky: (dy / d) * 45 });
        });
        s.events.push({ t: 'sutge', x: h.x, y: h.y, r: x.r * s.st.area });
      },
      mes: (s, e) => (s.pools.some((p) => p.k === 'sutge' && hyp(p.x - e.x, p.y - e.y) < p.r + e.r) ? 1 + tq(s, 'mes') : 1),
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // Quiet, les aspes giren: com més estona, més lluny arriben
    moliner: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const g = T.L[0] || (T.L[0] = { a: 0, r: 0 });
        T.n = Math.max(0, Math.min(1, T.n + (h.walk ? -dt / x.para : dt / x.puja)));
        g.a = (g.a + dt * (0.6 + 9 * T.n)) % TAU;
        g.r = (x.r0 + (tq(s, 'r') - x.r0) * T.n) * s.st.area;
        if (T.n < 0.12) return void (T.t = 0);
        if ((T.t += dt * s.st.cad) < x.cada) return;
        T.t = 0;
        let n = 0;
        near(s, h.x, h.y, g.r, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          n++;
          hurt(s, e, tq(s, 'dmg') * creix(s) * (0.5 + 0.5 * T.n), { by: 'tret', suau: true, kx: (dx / d) * x.push, ky: (dy / d) * x.push });
        });
        s.events.push({ t: 'aspes', x: h.x, y: h.y, r: g.r, n, k: T.n });
      },
      apunt: (s) => s.tret.n,
    },
    // El gos corre sol: mossega qui s'acosta a l'heroi i, cada tantes mossegades, va a buscar les cuques de llum que han quedat lluny
    pastor: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const g = T.L[0] || (T.L[0] = { x: h.x - 14, y: h.y + 4, d: 1, to: 0, t: 0, cerca: null, quiet: 0 });
        g.t -= dt * s.st.cad;
        if (hyp(g.x - h.x, g.y - h.y) > 330) [g.x, g.y, g.to, g.cerca] = [h.x - 14, h.y + 4, 0, null];
        if (!g.cerca && T.n >= x.cada) {
          // La colla de cuques més lluny de l'heroi, d'entre les que són a l'abast
          let bd = x.prop;
          for (const c of s.gems) if (!c.on && hyp(c.x - h.x, c.y - h.y) < x.lluny && hyp(c.x - h.x, c.y - h.y) > bd) [bd, g.cerca] = [hyp(c.x - h.x, c.y - h.y), { x: c.x, y: c.y }];
          T.n = 0;
          if (g.cerca) s.events.push({ t: 'lladra', x: g.x, y: g.y });
        }
        const v = tq(s, 'v') * dt;
        if (g.cerca) {
          if (va(g, g.cerca.x, g.cerca.y, v) > 6) return;
          let n = 0;
          for (const c of s.gems) if (!c.on && hyp(c.x - g.x, c.y - g.y) < x.porta) [c.on, c.sp, n] = [true, 40, n + 1];
          if (n) s.events.push({ t: 'porta', x: g.x, y: g.y, n });
          g.cerca = null;
          return;
        }
        let e = viu(s, g.to);
        if (!e || hyp(e.x - h.x, e.y - h.y) > x.far * 1.5) {
          e = U.closest(s, h.x, h.y, x.far);
          if (e && !bo(e)) e = null;
          g.to = e ? e.id : 0;
        }
        if (!e) {
          // Sense feina, trota al costat de l'heroi
          const c = h.face < 0 ? 1 : -1;
          if (hyp(h.x + c * 17 - g.x, h.y + 5 - g.y) > 5) va(g, h.x + c * 17, h.y + 5, Math.min(v, 150 * dt + hyp(h.x - g.x, h.y - g.y) * 2.5 * dt));
          if (s.gems.length > 12) T.n = Math.min(x.cada, T.n + dt * 2);
          return;
        }
        if (va(g, e.x, e.y + 1, v) > e.r + 7 || g.t > 0) return;
        g.t = x.cd;
        T.n++;
        const dx = e.x - h.x;
        const dy = e.y - h.y;
        const d = hyp(dx, dy) || 1;
        hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', slow: 1, kx: (dx / d) * 120, ky: (dy / d) * 120 }); // l'aparta de l'heroi
        s.events.push({ t: 'mossega', x: e.x, y: e.y, d: g.d });
        g.to = 0;
      },
    },
    // Lliga uns quants enemics amb el mateix fil: el mal que rep un, el noten els altres
    teixidora: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (T.L.length) {
          T.n -= dt;
          T.L = T.n > 0 ? T.L.filter((id) => viu(s, id)) : [];
          if (T.L.length < 2) T.L = [];
          if (T.L.length) return;
        }
        T.t += dt * s.st.cad;
        if (T.t < tq(s, 'cd')) return;
        const L = s.foes.filter((e) => bo(e) && hyp(e.x - h.x, e.y - h.y) - e.r < x.far).sort((a, b) => hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y));
        // Els forts, primer: és on més val la pena
        const tria = [...L.filter((e) => e.boss || FOES[e.type].elit), ...L.filter((e) => !e.boss && !FOES[e.type].elit)].slice(0, tq(s, 'n'));
        if (tria.length < (s.far ? 1 : 3)) return void (T.t = tq(s, 'cd') - 0.25);
        T.t = 0;
        T.n = x.dura;
        T.L = tria.map((e) => e.id);
        for (const e of tria) hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', slow: 0.9, fil: true });
        s.events.push({ t: 'lliga', x: h.x, y: h.y, L: tria.map((e) => [e.x, e.y]) });
      },
      toca(s, e, d, o) {
        const T = s.tret;
        if (o.fil || !T.L.length || !T.L.includes(e.id) || d <= 0) return;
        const part = d * tq(s, 'part');
        for (const id of T.L) {
          const f = id === e.id ? null : viu(s, id);
          if (f) hurt(s, f, part, { by: 'tret', raw: true, suau: true, fil: true });
        }
      },
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.t / tq(s, 'cd')),
    },
    // Bombolles que se'n van flotant: la primera que troba un enemic petit l'hi tanca a dins, i al cap d'una estona rebenta
    bus: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t += dt * s.st.cad;
        if (T.t >= x.cd && U.closest(s, h.x, h.y, 120)) {
          T.t = 0;
          const n = tq(s, 'n');
          const a0 = s.rnd() * TAU;
          for (let i = 0; i < n; i++) T.L.push({ x: h.x, y: h.y - 4, vx: Math.cos(a0 + (i * TAU) / n) * 95, vy: Math.sin(a0 + (i * TAU) / n) * 95, t: 0, e: 0, m: 0.85 + s.rnd() * 0.3 });
          s.events.push({ t: 'bombolles', x: h.x, y: h.y, n });
        }
        const presos = T.L.map((b) => b.e).filter(Boolean);
        for (const b of T.L) {
          b.t += dt;
          if (b.e) {
            const e = viu(s, b.e);
            if (e) [b.x, b.y] = [e.x, e.y];
            if (!e || b.t >= x.presa) esclata(s, b);
            continue;
          }
          const f = U.closest(s, b.x, b.y, 60, presos);
          const k = Math.min(1, 2.2 * dt);
          const [tx, ty] = f ? [((f.x - b.x) / (hyp(f.x - b.x, f.y - b.y) || 1)) * x.v, ((f.y - b.y) / (hyp(f.x - b.x, f.y - b.y) || 1)) * x.v] : [b.vx * 0.4, b.vy * 0.4];
          b.vx += (tx - b.vx) * k;
          b.vy += (ty - b.vy) * k;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (f && bo(f) && hyp(f.x - b.x, f.y - b.y) < f.r + x.r) {
            const d = FOES[f.type];
            if (f.boss || d.elit || d.mini || f.mass >= 4) esclata(s, b);
            else {
              b.e = f.id;
              b.t = 0;
              presos.push(f.id);
              f.stun = Math.max(f.stun, x.presa + 0.1);
              s.events.push({ t: 'presa', x: f.x, y: f.y });
            }
          } else if (b.t > x.viu) esclata(s, b);
        }
        if (T.L.some((b) => b.gone)) T.L = T.L.filter((b) => !b.gone);
      },
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // L'ocell es posa damunt de l'enemic més fort que veu: el pica, i tothom li fa més mal. Quan cau, porta un regal
    ocellaire: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const b = T.L[0] || (T.L[0] = { x: h.x, y: h.y, d: 1, to: 0, t: 0, p: 0, posat: false });
        T.t = Math.max(0, T.t - dt);
        b.t += dt;
        let e = viu(s, b.to);
        if (e && hyp(e.x - h.x, e.y - h.y) > x.far * 1.4) e = null;
        if (!e || (b.t > x.canvi && !e.boss)) {
          let top = -1;
          const ara = e;
          for (const f of s.foes) {
            if (!bo(f) || hyp(f.x - h.x, f.y - h.y) > x.far) continue;
            const v = f.hp * (f.boss ? 1e9 : FOES[f.type].elit ? 1e4 : 1);
            if (v > top) [top, e] = [v, f];
          }
          if (e !== ara) b.posat = false;
          b.t = 0;
        }
        b.to = e ? e.id : 0;
        const d = e ? va(b, e.x, e.y, x.v * dt) : va(b, h.x + (h.face < 0 ? 12 : -12), h.y, Math.min(x.v, 60 + hyp(h.x - b.x, h.y - b.y) * 4) * dt);
        if (!e || d > e.r * 0.5 + 6) {
          b.posat = false;
          return;
        }
        if (!b.posat) {
          b.posat = true;
          b.p = x.pica * 0.6;
          s.events.push({ t: 'posat', x: e.x, y: e.y });
        }
        if ((b.p += dt * s.st.cad) < x.pica) return;
        b.p = 0;
        hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret' });
        s.events.push({ t: 'pica', x: e.x, y: e.y });
      },
      mes: (s, e) => (s.tret.L[0] && s.tret.L[0].posat && s.tret.L[0].to === e.id ? 1 + tq(s, 'mes') : 1),
      mata(s, e) {
        const b = s.tret.L[0];
        if (!b || b.to !== e.id || !b.posat) return;
        b.to = 0;
        b.posat = false;
        if (s.tret.t > 0 || s.far) return;
        s.tret.t = q(s).premi;
        U.gem(s, e.x, e.y, Math.max(2, (e.xp || 1) * 2));
        U.or(s, q(s).or * (FOES[e.type].elit ? 4 : 1));
        s.events.push({ t: 'presal', x: e.x, y: e.y });
      },
    },
    // Un núvol petit que se'n va damunt de la colla més grossa: plou i refreda, i de tant en tant trona
    nuvol: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const n = T.L[0] || (T.L[0] = { x: h.x, y: h.y, d: 1, to: 0, t: 0, p: 0, plou: false });
        if (hyp(n.x - h.x, n.y - h.y) > 260) [n.x, n.y, n.to] = [h.x, h.y, 0];
        n.t -= dt;
        let e = viu(s, n.to);
        if (n.t <= 0 || !e) {
          n.t = 0.7;
          e = null;
          let top = 0;
          const L = s.foes.filter((f) => bo(f) && hyp(f.x - h.x, f.y - h.y) < x.far);
          for (const f of L) {
            let v = 0;
            for (const g of L) if (Math.abs(g.x - f.x) < x.r && Math.abs(g.y - f.y) < x.r) v += g.boss ? 12 : FOES[g.type].elit ? 5 : 1;
            if (f.id === n.to) v += 1.5; // no canvia d'idea per no res
            if (v > top) [top, e] = [v, f];
          }
          n.to = e ? e.id : 0;
        }
        va(n, e ? e.x : h.x, e ? e.y : h.y - 6, (e ? x.v : 60) * dt);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if ((n.p += dt * s.st.cad) < x.cada) return;
        n.p = 0;
        const r = x.r * s.st.area;
        let mulla = 0;
        near(s, n.x, n.y, r, (f) => {
          mulla++;
          hurt(s, f, tq(s, 'dps') * x.cada * creix(s), { by: 'tret', mena: 'glac', suau: true, slow: 0.6 });
        });
        n.plou = mulla > 0;
        if (!mulla || T.t < x.cd) return;
        T.t = 0;
        blast(s, n.x, n.y, x.r * 0.85, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'tronada', mena: 'llamp', push: 40, stun: x.stun });
        s.events.push({ t: 'tronada', x: n.x, y: n.y, r: r * 0.85 });
      },
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // Els planetes volten l'heroi, cadascun al seu pas; quan s'alineen, plouen estels
    astrologa: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const n = tq(s, 'n');
        T.t += dt * s.st.cad;
        for (let i = 0; i < n; i++) {
          const p = T.L[i] || (T.L[i] = { hit: [] });
          const a = planeta(T, i, x.cd);
          [p.x, p.y] = [h.x + Math.cos(a) * orbita(i) * s.st.area, h.y - 4 + Math.sin(a) * orbita(i) * 0.86 * s.st.area];
          if (p.hit.length) p.hit = p.hit.filter((k) => k[1] > s.t);
          near(s, p.x, p.y, x.r, (e, dx, dy) => {
            if (p.hit.some((k) => k[0] === e.id)) return;
            p.hit.push([e.id, s.t + x.torna]);
            const d = hyp(e.x - h.x, e.y - h.y) || 1;
            hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', kx: ((e.x - h.x) / d) * 55, ky: ((e.y - h.y) / d) * 55 });
          });
        }
        if (T.t >= x.cd) {
          T.t -= x.cd;
          T.n = tq(s, 'estels');
          T.cd = 0;
          s.events.push({ t: 'alinea', x: h.x, y: h.y, n });
        }
        if (T.n > 0 && (T.cd -= dt) <= 0) {
          T.cd = x.cada;
          T.n--;
          const L = s.foes.filter((e) => bo(e) && U.seen(s, e, 0));
          const e = s.boss && bo(s.boss) && s.rnd() < 0.4 ? s.boss : L[Math.floor(s.rnd() * L.length)];
          if (e) T.focs.push({ x: e.x + (s.rnd() - 0.5) * 8, y: e.y + (s.rnd() - 0.5) * 8, t: x.cau });
          else T.n = 0;
        }
        for (const f of T.focs) {
          if ((f.t -= dt) > 0) continue;
          f.gone = true;
          blast(s, f.x, f.y, x.esclat, tq(s, 'estel') * creix(s), { by: 'tret', k: 'estel', mena: 'esperit', push: 70 });
        }
        if (T.focs.some((f) => f.gone)) T.focs = T.focs.filter((f) => !f.gone);
      },
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // De l'olla en surten plats, un de cada: qui els recull en nota el gust una estona
    cuinera: {
      mata(s) {
        if (!s.far) s.tret.t++;
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const G = gust(T);
        for (const i of [0, 2]) {
          if (G[i] <= 0) continue;
          G[i] = Math.max(0, G[i] - dt);
          if (i === 2 && !G[2]) U.stats(s);
        }
        if (s.far) T.t += (dt * x.cada) / x.far; // al far hi cauen pocs enemics: l'olla bull sola
        if (T.t >= x.cada && T.L.length < x.max) {
          T.t = 0;
          T.L.push({ ...lloc(s, x), x0: h.x, y0: h.y, k: T.n % 3, t: 0 });
          T.n++;
          s.events.push({ t: 'plat', x: h.x, y: h.y });
        }
        T.t = Math.min(T.t, x.cada);
        for (const p of T.L) {
          p.t += dt;
          if (p.t > 0.5 && hyp(p.x - h.x, p.y - h.y) < x.peu) menja(s, p);
          else if (p.t > x.viu) p.gone = true;
        }
        if (T.L.some((p) => p.gone)) T.L = T.L.filter((p) => !p.gone);
      },
      corre: (s) => (gust(s.tret)[2] > 0 ? q(s).corre : 1),
      stats: (s, st) => void (gust(s.tret)[2] > 0 && (st.cad += tq(s, 'cad'))),
      mes: (s) => (gust(s.tret)[0] > 0 ? 1 + tq(s, 'mes') : 1),
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.t / q(s).cada),
    },
    // Els que cauen s'aixequen lligats amb fils i lluiten per l'heroi fins que els fils es trenquen
    titellaire: {
      mata(s, e) {
        const T = s.tret;
        const x = q(s);
        T.n = Math.min(x.cada, T.n + 1);
        if (T.n < x.cada || T.L.length >= tq(s, 'max')) return;
        T.n = 0;
        aixeca(s, e.x, e.y);
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t += dt;
        // Si fa estona que no cau ningú (dalt del far, sobretot), se'n treu un de la caixa
        if (T.t >= x.sols && !T.L.length && U.closest(s, h.x, h.y, x.far)) aixeca(s, h.x + (h.face < 0 ? 16 : -16), h.y + 2);
        const presos = T.L.map((p) => p.to).filter(Boolean);
        T.L.forEach((p, i) => {
          p.t += dt;
          if (p.t >= x.viu) {
            p.gone = true;
            s.events.push({ t: 'cau', x: p.x, y: p.y });
            return;
          }
          if (p.t < 0.4) return; // encara s'aixeca
          let e = viu(s, p.to);
          if (e && hyp(e.x - h.x, e.y - h.y) > x.far * 1.3) e = null;
          if (!e) e = U.closest(s, p.x, p.y, x.far, presos) || U.closest(s, p.x, p.y, x.far);
          if (e && hyp(e.x - h.x, e.y - h.y) > x.far * 1.3) e = null;
          p.to = e ? e.id : 0;
          if (e) presos.push(e.id);
          p.p = Math.max(0, p.p - dt * s.st.cad);
          const a = (i * TAU) / T.L.length + 0.6;
          const d = e ? hyp(e.x - p.x, e.y - p.y) : va(p, h.x + Math.cos(a) * 26, h.y + Math.sin(a) * 18, x.v * dt);
          if (!e) return;
          if (d > e.r + 9) va(p, e.x, e.y, x.v * dt);
          else if (Math.abs(e.x - p.x) > 1.5) p.d = e.x < p.x ? -1 : 1;
          if (d > e.r + 11 || p.p > 0) return;
          p.p = x.pica;
          near(s, p.x + p.d * 7, p.y, x.r, (f, dx, dy) => {
            const D = hyp(dx, dy) || 1;
            hurt(s, f, tq(s, 'dmg') * creix(s), { by: 'tret', stun: f === e ? x.stun : 0, kx: (dx / D) * 46, ky: (dy / D) * 46 });
          });
          s.events.push({ t: 'titella', x: e.x, y: e.y, d: p.d });
        });
        if (T.L.some((p) => p.gone)) T.L = T.L.filter((p) => !p.gone);
      },
      apunt: (s) => s.tret.n / q(s).cada,
    },
    // De tant en tant surt de terra una veta: en passar-hi, hi planta un cartutx de metxa curta
    barrinaire: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && T.L.filter((v) => !v.m).length < x.max) {
          T.t = 0;
          const l = lloc(s, x);
          T.L.push({ ...l, t: 0, m: 0 });
          s.events.push({ t: 'veta', x: l.x, y: l.y });
        }
        for (const v of T.L) {
          v.t += dt;
          if (v.m > 0) {
            if ((v.m -= dt) > 0) continue;
            v.gone = true;
            const viva = s.foes.some((e) => bo(e) && hyp(e.x - v.x, e.y - v.y) < x.r * s.st.area + e.r);
            blast(s, v.x, v.y, x.r, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'cartutx', mena: 'foc', push: x.push, big: true });
            U.or(s, x.or);
            if (viva && !s.far) U.gem(s, v.x, v.y, 2);
            s.events.push({ t: 'filo', x: v.x, y: v.y });
          } else if (v.t > 0.4 && hyp(v.x - h.x, v.y - h.y) < x.peu) {
            v.m = x.metxa;
            s.events.push({ t: 'cartutx', x: v.x, y: v.y });
          } else if (v.t > x.viu) v.gone = true;
        }
        if (T.L.some((v) => v.gone)) T.L = T.L.filter((v) => !v.gone);
      },
      apunt: (s) => (s.tret.L.some((v) => !v.m) ? 1 : s.tret.t / q(s).cd),
    },
    // Quan canta, els de prop fugen. El cap final i els forts no s'espanten, però també els agafa desprevinguts
    penell: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t += dt * s.st.cad;
        const r = x.r * s.st.area;
        if (T.t < x.cd || !U.closest(s, h.x, h.y, r * 0.8)) return;
        T.t = 0;
        let n = 0;
        near(s, h.x, h.y, r, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          n++;
          e.por = s.t + x.por;
          if (!FOES[e.type].elit && !e.boss && (e.st === 'avis' || e.st === 'canta')) e.st = null;
          hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', kx: (dx / d) * x.push, ky: (dy / d) * x.push });
        });
        s.events.push({ t: 'gall', x: h.x, y: h.y, r, n });
      },
      mes: (s, e) => (e.por > s.t ? 1 + tq(s, 'mes') : 1),
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // El fred que fa: els de prop es glacen, i el primer cop els trenca. Els trossos en trenquen d'altres
    hivernera: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.max(0, T.t - dt * s.st.cad);
        const r = x.r * s.st.area;
        let tria = null;
        near(s, h.x, h.y, r, (e) => {
          if (e.gebre) return;
          if (s.t - (e.gelaT ?? -9) > 0.8) e.gela = 0;
          e.gelaT = s.t;
          e.gela += (dt * s.st.cad) / (e.boss || FOES[e.type].mini ? x.cap : x.temps);
          e.slow = Math.max(e.slow, 0.2);
          if (e.gela >= 1 && (!tria || e.gela > tria.gela)) tria = e;
        });
        if (tria && T.t <= 0) {
          const e = tria;
          T.t = x.cada;
          e.gela = 0;
          if (e.boss || FOES[e.type].mini) trosseja(s, e);
          else {
            U.glaca(s, e, x.gel);
            e.gebre = s.t + 0.18; // un instant sencer, perquè es vegi
            s.events.push({ t: 'gebre', x: e.x, y: e.y });
          }
        }
        T.n = 0;
        for (const e of s.foes) {
          if (!e.gebre) continue;
          if (!(e.gel > s.t)) e.gebre = 0;
          else T.n++;
        }
        for (const f of T.focs) {
          if ((f.t -= dt) > 0) continue;
          f.gone = true;
          blast(s, f.x, f.y, x.esclat, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'gebre', mena: 'glac', push: 60 });
        }
        if (T.focs.some((f) => f.gone)) T.focs = T.focs.filter((f) => !f.gone);
      },
      toca(s, e) {
        if (e.gebre && s.t >= e.gebre) trosseja(s, e);
      },
      apunt: (s) => 1 - s.tret.t / q(s).cada,
    },
    // Quan té algú al davant, escup foc cap on camina; si es gira mentre bufa, el foc gira amb ella
    vibria: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const r = x.r * s.st.area;
        if (!T.ale) {
          T.t = Math.min(x.cd, T.t + dt * s.st.cad);
          if (T.t < x.cd) return;
          let algu = false;
          near(s, h.x, h.y, r * 0.8, (e, dx, dy) => (algu = algu || (bo(e) && alVentall(dx, dy, e.r, h.dir, x.obre))));
          if (!algu) return;
          T.t = 0;
          T.ale = { a: h.dir, t: x.dura, k: 0, b: 0.3 };
          s.events.push({ t: 'alenada', x: h.x, y: h.y, a: h.dir });
        }
        const f = T.ale;
        f.t -= dt;
        h.inv = Math.max(h.inv, x.escates); // encarar-s'hi és arriscat: mentre bufa, les escates l'aguanten
        const d = gir(h.dir - f.a);
        f.a += Math.max(-x.gira * dt, Math.min(x.gira * dt, d));
        const [c, g] = [Math.cos(f.a), Math.sin(f.a)];
        if ((f.k -= dt) <= 0) {
          f.k += x.cada;
          const n = tq(s, 'dps') * x.cada * creix(s);
          near(s, h.x, h.y, r * flamarada(f, x.dura), (e, dx, dy) => {
            if (alVentall(dx, dy, e.r, f.a, x.obre)) hurt(s, e, n, { by: 'tret', mena: 'foc', kx: c * x.push, ky: g * x.push });
          });
        }
        if ((f.b -= dt) <= 0) {
          f.b = 0.3;
          const l = r * (0.55 + 0.35 * s.rnd());
          pou(s, 'brases', h.x + c * l, h.y + g * l, 12, tq(s, 'dps') * x.brasa, x.viu);
        }
        if (f.t <= 0) T.ale = null;
      },
      apunt: (s) => (s.tret.ale ? 1 : s.tret.t / q(s).cd),
    },
    // La dalla fa la volta: remata els que ja estan ferits, i les ànimes tornen a qui la porta
    dalla: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const r = x.r * s.st.area;
        if (!T.volta) T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (!T.volta && T.t >= x.cd && U.closest(s, h.x, h.y, r * 0.9)) {
          T.t = 0;
          T.volta = { a: -Math.PI / 2, k: 0, hit: [] };
          s.events.push({ t: 'sega', x: h.x, y: h.y, r });
        }
        if (T.volta) {
          const v = T.volta;
          const abans = v.k;
          v.k = Math.min(1, v.k + dt / x.volta);
          near(s, h.x, h.y, r, (e, dx, dy) => {
            // L'agafa quan la fulla li passa per sobre
            const a = ((((Math.atan2(dy, dx) - v.a) % TAU) + TAU) % TAU) / TAU;
            if (a > v.k || a < abans - 0.12 || v.hit.includes(e.id)) return;
            v.hit.push(e.id);
            const d = hyp(dx, dy) || 1;
            const F = FOES[e.type];
            const petit = !e.boss && !F.mini && !F.elit;
            const [vx, vy] = [e.x, e.y];
            hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', big: true, finish: e.boss || F.mini ? 0 : petit ? x.tall : x.fort, kx: (dx / d) * 70 - (dy / d) * 60, ky: (dy / d) * 70 + (dx / d) * 60 });
            if (e.dead || e.boss || F.mini) T.L.push({ x: vx, y: vy, vx: (dx / d) * 90, vy: (dy / d) * 90 - 40, t: 0 });
          });
          if (v.k >= 1) T.volta = null;
        }
        for (const a of T.L) {
          a.t += dt;
          const dx = h.x - a.x;
          const dy = h.y - 8 - a.y;
          const d = hyp(dx, dy) || 1;
          const k = Math.min(1, 5 * dt);
          const v = 130 + 170 * a.t;
          a.vx += ((dx / d) * v - a.vx) * k;
          a.vy += ((dy / d) * v - a.vy) * k;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          if ((d > 11 || a.t < 0.25) && a.t < 4) continue;
          a.gone = true;
          T.n = Math.min(tq(s, 'max'), T.n + 1);
          s.events.push({ t: 'anima', x: h.x, y: h.y, n: T.n, ple: T.n >= tq(s, 'max') });
        }
        if (T.L.some((a) => a.gone)) T.L = T.L.filter((a) => !a.gone);
      },
      mes: (s) => 1 + s.tret.n * q(s).anima,
      apunt: (s) => (s.tret.volta ? 1 : s.tret.t / q(s).cd),
    },
  });
  // On surt el que l'heroi ha d'anar a buscar (els plats i les vetes): prou a prop i, de cinc llocs que tempteja, al que hi ha menys enemics.
  // Al mig de la colla, anar-hi costava més del que en treia
  function lloc(s, x) {
    let top = 1e9;
    let l = null;
    for (let i = 0; i < 5; i++) {
      const a = s.rnd() * TAU;
      const d = x.prop + s.rnd() * (x.lluny - x.prop);
      const p = { x: s.hero.x + Math.cos(a) * d, y: s.hero.y + Math.sin(a) * d };
      let n = 0;
      near(s, p.x, p.y, 34, () => n++);
      if (n < top) [top, l] = [n, p];
    }
    return l;
  }
  // El que li queda de cada plat, en segons: [picant, brou, flam]
  function gust(T) {
    if (!T.gust) T.gust = [0, 0, 0];
    return T.gust;
  }
  function menja(s, p) {
    const x = q(s);
    p.gone = true;
    if (p.k === 1) U.heal(s, x.cura);
    else gust(s.tret)[p.k] = x.dura;
    if (p.k === 2) U.stats(s);
    // I una ventada d'olor que crema els de prop
    blast(s, p.x, p.y, x.r, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'plat', mena: 'foc', push: 90 });
    s.events.push({ t: 'menja_plat', x: p.x, y: p.y, k: p.k });
  }
  function aixeca(s, x, y) {
    s.tret.t = 0;
    s.tret.L.push({ x, y, d: s.hero.face < 0 ? -1 : 1, to: 0, t: 0, p: 0 });
    s.events.push({ t: 'aixeca', x, y });
  }
  // El gel es trenca: ho fa un instant després, i així la cadena es veu passar de l'un a l'altre
  function trosseja(s, e) {
    e.gebre = 0;
    if (!e.boss) e.stun = Math.min(e.stun, 0.25);
    if (s.tret.focs.length < 24) s.tret.focs.push({ x: e.x, y: e.y, t: q(s).cadena });
  }
  // La bombolla rebenta: fa mal al que hi ha a dins i als del voltant
  function esclata(s, b) {
    b.gone = true;
    blast(s, b.x, b.y, q(s).esclat, tq(s, 'dmg') * creix(s), { by: 'tret', k: 'bombolla', mena: 'glac', push: 95 });
  }

  const de = (s, k) => {
    const f = FA[s.hero.type];
    return f && !s.mostra ? f[k] : null; // a les mostres de les targetes només s'hi ha de veure l'artefacte
  };
  const crida = (k) => (s, ...a) => {
    const f = de(s, k);
    if (f) f(s, ...a);
  };
  return {
    camina: crida('camina'),
    atura: crida('atura'),
    fuet: crida('fuet'),
    mata: crida('mata'),
    pas: crida('pas'),
    stats: crida('stats'),
    corre: (s) => (de(s, 'corre') ? de(s, 'corre')(s) : 1),
    mena: (s) => (de(s, 'mena') ? de(s, 'mena')(s) : null),
    mes: (s, e) => (de(s, 'mes') ? de(s, 'mes')(s, e) : 1),
    toca: crida('toca'),
    apunt: (s) => (FA[s.hero.type] ? (de(s, 'apunt') ? Math.max(0, Math.min(1, de(s, 'apunt')(s))) : 1) : null),
    // La bóta, quan s'acaba, rebenta
    acaba: (s, p) => blast(s, p.x, p.y, p.fi.r, p.fi.dmg, { by: 'tret', k: 'bota', push: 130 }),
  };
}
