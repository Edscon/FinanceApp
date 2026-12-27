// eixam-trets.js — L'Eixam: el tret dels herois que han anat venint després dels vuit primers (els d'aquells són a eixam.js). Només regles; el que passa surt a s.events.
//
// Cada un s'enganxa a un gest diferent. A FA, el que fa cada heroi en cada moment:
//   camina(s, d)   ha caminat una distància d            atura(s, pow)  s'ha aturat, amb la fuetada carregada fins a pow
//   fuet(s, pow)   ha fet una fuetada                     mata(s, e)     ha caigut un enemic
//   pas(s, dt)     cada pas                               apunt(s)       com de a punt és el tret, de 0 a 1
//   corre(s)       quantes vegades més de pressa camina   stats(s, st)   el que hi suma sempre
//   mena(s)        de quin element piquen la fuetada, la cua i la roda
// El que en guarda la partida és a s.tret: n (un compte), t (un rellotge) i L (el que té al camp).
import { TRETS, FOES } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// L'ordre en què l'Homuncle canvia d'element: cada un reacciona amb el d'abans
export const ELEMENTS = ['foc', 'glac', 'llamp', 'veri'];

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, seen, blast, shot, tq, creix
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
    // Cada tres fuetades, una bóta que rodola cap on hi ha algú, s'ho endú tot i rebenta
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
    // El timbal ressona de tant en tant; la fuetada de just després fa el doble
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
    apunt: (s) => (FA[s.hero.type] ? (de(s, 'apunt') ? Math.max(0, Math.min(1, de(s, 'apunt')(s))) : 1) : null),
    // La bóta, quan s'acaba, rebenta
    acaba: (s, p) => blast(s, p.x, p.y, p.fi.r, p.fi.dmg, { by: 'tret', k: 'bota', push: 130 }),
  };
}
