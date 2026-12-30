// eixam-trets.js — L'Eixam: el tret dels herois que han anat venint després dels vuit primers (els d'aquells són a eixam.js). Només regles; el que passa surt a s.events.
//
// Cada un s'enganxa a un gest diferent. A FA, el que fa cada heroi en cada moment:
//   camina(s, d)   ha caminat una distància d            atura(s, pow)  s'ha aturat, amb el molinet carregat fins a pow
//   fuet(s, pow)   ha fet un molinet                     mata(s, e)     ha caigut un enemic
//   pas(s, dt)     cada pas                               apunt(s)       com de a punt és el tret, de 0 a 1
//   corre(s)       quantes vegades més de pressa camina   stats(s, st)   el que hi suma sempre
//   mena(s)        de quin element piquen el molinet
//   mes(s, e)      quantes vegades més de mal rep aquest enemic
//   para(s)        li han de fer mal: torna si ho ha parat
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

// Els que no es tornen gripaus ni es deixen agafar per les mans de la fossa
export const gros = (e) => e.boss || !!FOES[e.type].elit || !!FOES[e.type].mini || e.mass >= 4;
// Fet gripau per la Bruixa: fins quan ho és
export const esGripau = (s, e) => e.grip > s.t && !gros(e);

// Si el foc de la Víbria hi arriba: fins a `r` i dins d'un ventall de `obre` radiants a cada banda
const gir = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const alVentall = (dx, dy, er, an, obre) => {
  const d = hyp(dx, dy);
  return d < er + 7 || Math.abs(gir(Math.atan2(dy, dx) - an)) < obre + Math.asin(Math.min(1, er / d));
};
// Quant ha crescut la flamarada: surt de cop i, al final, s'escurça
export const flamarada = (f, dura) => Math.min(1, 0.35 + (dura - f.t) / 0.22, 0.25 + f.t / 0.16);

// La llança del Cavaller errant: surt de cop, s'hi està un instant i torna. k: de 0 a 1
export const estocada = (k) => (k < 0.3 ? 1 - (1 - k / 0.3) ** 3 : k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45);

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, seen, blast, shot, tq, creix, gem, or, glaca, heal, stats
export function trets(U) {
  const { near, hurt, blast, tq, creix } = U;
  const q = (s) => TRETS[s.hero.type].q;
  const bo = (e) => !e.dead && !e.sota && !(e.neix > 0) && !FOES[e.type].manso;
  const pou = (s, k, x, y, r, dps, life, o) => s.pools.push({ k, x, y, r: r * s.st.area, dps: dps * creix(s), life, max: life, tick: 0.1, by: 'tret', slow: 0, ...o });

  // Els que hi ha en una línia recta que surt de l'heroi: fins a `llarg`, i `ample` a cada banda
  function enfilats(s, a, llarg, ample) {
    const h = s.hero;
    const [c, g] = [Math.cos(a), Math.sin(a)];
    return s.foes.filter((e) => {
      const [dx, dy] = [e.x - h.x, e.y - h.y];
      const al = dx * c + dy * g;
      return bo(e) && al > 0 && al < llarg + e.r && Math.abs(dy * c - dx * g) < ample + e.r;
    });
  }
  // El cap final, si es veu; si no, el que té més vida
  function fort(s, far) {
    const h = s.hero;
    let top = 0;
    let c = null;
    for (const e of s.foes) {
      if (!bo(e) || hyp(e.x - h.x, e.y - h.y) - e.r > far || !U.seen(s, e, 0)) continue;
      const n = e.hp + (e.boss ? 2e9 : 0);
      if (n > top) [top, c] = [n, e];
    }
    return c;
  }
  // Surt la lluna plena de l'Home llop
  function lluna(s) {
    const T = s.tret;
    T.n = 0;
    T.t = tq(s, 'dura');
    T.cd = 0;
    s.events.push({ t: 'lluna_plena', x: s.hero.x, y: s.hero.y });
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
    // La llança surt cap on camina i travessa tothom que té al davant. Sense ningú a l'abast, s'espera
    errant: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const llarg = x.llarg * s.st.area;
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && !T.L.length && enfilats(s, h.dir, llarg, x.ample).length) {
          T.t = 0;
          T.L.push({ a: h.dir, t: 0, llarg, hit: [] });
          s.events.push({ t: 'llancada', x: h.x, y: h.y, a: h.dir, llarg });
        }
        for (const l of T.L) {
          l.t += dt;
          if (l.t >= x.dura) l.gone = true;
          else {
            for (const e of enfilats(s, l.a, l.llarg * estocada(l.t / x.dura), x.ample)) {
              if (l.hit.includes(e.id)) continue;
              l.hit.push(e.id);
              hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', kx: Math.cos(l.a) * x.push, ky: Math.sin(l.a) * x.push });
            }
          }
        }
        if (T.L.some((l) => l.gone)) T.L = T.L.filter((l) => !l.gone);
      },
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // Quan li han de fer mal, es desmunta: el cop no compta, i els ossos surten disparats i tornen a refer-lo
    soldat: {
      para(s) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (T.sola > 0) return false;
        T.sola = x.cd;
        T.n = x.refa;
        h.inv = x.refa + x.inv;
        const a0 = s.rnd() * TAU;
        for (let i = 0; i < x.n; i++) {
          const an = a0 + (i * TAU) / x.n;
          U.shot(s, 'os', h.x + Math.cos(an) * 6, h.y + Math.sin(an) * 6, an, x.v, tq(s, 'dmg') * creix(s), { by: 'tret', pierce: 999, r: x.r, life: x.life, back: true, gira: x.gira, vmax: 260, push: x.push });
        }
        s.events.push({ t: 'trossos', x: h.x, y: h.y });
        return true;
      },
      pas(s, dt) {
        const T = s.tret;
        T.sola = Math.max(0, T.sola - dt * s.st.cad);
        if (!T.n) return;
        T.n = Math.max(0, T.n - dt);
        if (!T.n) s.events.push({ t: 'refet', x: s.hero.x, y: s.hero.y });
      },
      apunt: (s) => 1 - s.tret.sola / q(s).cd,
    },
    // Cada uns quants que cauen, un deixa un sac. Recollir-lo dona monedes i pressa
    lladre: {
      mata(s, e) {
        const T = s.tret;
        if (s.far) return;
        T.n = Math.min(tq(s, 'cada'), T.n + 1);
        if (T.n < tq(s, 'cada') || T.L.length >= q(s).max) return;
        T.n = 0;
        T.L.push({ x: e.x, y: e.y, t: 0 });
        s.events.push({ t: 'sac', x: e.x, y: e.y });
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (T.t > 0) {
          T.t = Math.max(0, T.t - dt);
          if (!T.t) U.stats(s);
        }
        // Al far hi ha pocs enemics: els sacs hi surten sols, no gaire lluny dels seus peus
        if (s.far && (T.n += dt) >= x.far && T.L.length < 2) {
          T.n = 0;
          const a = s.rnd() * TAU;
          T.L.push({ x: h.x + Math.cos(a) * 34, y: h.y + Math.sin(a) * 34, t: 0 });
        }
        for (const m of T.L) {
          m.t += dt;
          if (m.t > x.viu) m.gone = true;
          else if (m.t > 0.45 && hyp(m.x - h.x, m.y - h.y) < x.peu) {
            m.gone = true;
            T.t = x.dura;
            U.stats(s);
            U.or(s, x.or);
            s.events.push({ t: 'espoli', x: m.x, y: m.y });
          }
        }
        if (T.L.some((m) => m.gone)) T.L = T.L.filter((m) => !m.gone);
      },
      stats: (s, st) => s.tret.t > 0 && (st.cad *= 1 + tq(s, 'pressa')),
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.n / (s.far ? q(s).far : tq(s, 'cada'))),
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
          hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', slow: x.fre, kx: (dx / d) * x.push, ky: (dy / d) * x.push });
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
    // Cada tres molinets, un virot: va al més fort que hi ha a prop, i travessa tothom que troba pel camí
    mercenaria: {
      fuet(s) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (++T.n < x.cada) return;
        T.n = 0;
        const e = fort(s, x.far);
        const an = e ? Math.atan2(e.y - h.y, e.x - h.x) : h.dir;
        U.shot(s, 'virot', h.x + Math.cos(an) * 10, h.y + Math.sin(an) * 10, an, x.v, tq(s, 'dmg') * creix(s), { by: 'tret', pierce: 999, life: x.far / x.v, r: x.r, push: x.push, forts: x.forts });
        s.events.push({ t: 'virot', x: h.x, y: h.y, an });
      },
      apunt: (s) => s.tret.n / (q(s).cada - 1),
    },
    // Quiet, el cercle d'espelmes creix: qui hi entra va més a poc a poc i hi deixa la vida
    frare: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        const g = T.L[0] || (T.L[0] = { r: 0 });
        T.n = Math.max(0, Math.min(1, T.n + (h.walk ? -dt / x.para : dt / x.puja)));
        g.r = (x.r0 + (tq(s, 'r') - x.r0) * T.n) * s.st.area;
        if (T.n < 0.12) return void (T.t = 0);
        if ((T.t += dt * s.st.cad) < x.cada) return;
        T.t = 0;
        let n = 0;
        near(s, h.x, h.y, g.r, (e, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          n++;
          hurt(s, e, tq(s, 'dmg') * creix(s) * (0.5 + 0.5 * T.n), { by: 'tret', suau: true, slow: e.boss ? 0 : x.fre, kx: (dx / d) * x.push, ky: (dy / d) * x.push });
        });
        s.events.push({ t: 'cercle', x: h.x, y: h.y, r: g.r, n, k: T.n });
      },
      apunt: (s) => s.tret.n,
    },
    // Cada uns quants que cauen surt la lluna: una estona corre més i esgarrapa sol tot el que té al voltant
    llop: {
      mata(s) {
        const T = s.tret;
        if (!s.far && !(T.t > 0) && ++T.n >= q(s).cada) lluna(s);
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        for (const u of T.L) u.t += dt;
        if (T.L.length) T.L = T.L.filter((u) => u.t < 0.24);
        if (!(T.t > 0)) {
          if (s.far && (T.n += (dt * x.cada) / x.far) >= x.cada) lluna(s);
          return;
        }
        T.t = Math.max(0, T.t - dt);
        T.cd -= dt * s.st.cad;
        if (T.cd > 0) return;
        const e = U.closest(s, h.x, h.y, x.r * s.st.area + 10);
        if (!e) return void (T.cd = 0.05);
        T.cd = x.cop;
        T.L.push({ a: Math.atan2(e.y - h.y, e.x - h.x), t: 0 });
        near(s, h.x, h.y, x.r * s.st.area, (f, dx, dy) => {
          const d = hyp(dx, dy) || 1;
          hurt(s, f, tq(s, 'dmg') * creix(s), { by: 'tret', kx: (dx / d) * x.push, ky: (dy / d) * x.push });
        });
        s.events.push({ t: 'urpada', x: h.x, y: h.y, a: T.L[T.L.length - 1].a });
      },
      corre: (s) => (s.tret.t > 0 ? q(s).corre : 1),
      apunt: (s) => (s.tret.t > 0 ? 1 : s.tret.n / q(s).cada),
    },
    // Una fossa s'obre sota la colla més grossa: les mans agafen els petits, frenen els forts i els van traient la vida
    nigromant: {
      mata(s, e) {
        const T = s.tret;
        if (!T.L.some((f) => hyp(f.x - e.x, f.y - e.y) < f.r + e.r)) return;
        if (++T.n < q(s).anima) return;
        T.n = 0;
        U.heal(s, 1);
        s.events.push({ t: 'beu', x: s.hero.x, y: s.hero.y });
      },
      pas(s, dt) {
        const T = s.tret;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && !T.L.length) {
          const c = colla(s, x.far, x.r * s.st.area);
          if (c) {
            T.t = 0;
            T.L.push({ x: c.x, y: c.y, r: x.r * s.st.area, t: 0, p: 0 });
            s.events.push({ t: 'fossa', x: c.x, y: c.y });
          } else T.t = x.cd - 0.25;
        }
        for (const f of T.L) {
          f.t += dt;
          if (f.t >= x.obre + x.dura) f.gone = true;
          if (f.gone || f.t < x.obre || (f.p -= dt) > 0) continue;
          f.p = x.cada;
          near(s, f.x, f.y, f.r, (e) => {
            if (bo(e)) hurt(s, e, tq(s, 'dps') * x.cada * creix(s), { by: 'tret', suau: true, stun: gros(e) ? 0 : x.cada + 0.08, slow: gros(e) ? x.fre : 0 });
          });
        }
        if (T.L.some((f) => f.gone)) T.L = T.L.filter((f) => !f.gone);
      },
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.t / q(s).cd),
    },
    // La destral cau sobre el més fort que hi ha a prop. Si el mata, la següent ja és a punt
    botxi: {
      pas(s, dt) {
        const T = s.tret;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && !T.L.some((o) => !o.fet)) {
          const e = condemnat(s, x.far);
          if (e) {
            T.t = 0;
            T.L.push({ id: e.id, x: e.x, y: e.y, t: 0, fet: false });
            s.events.push({ t: 'sentencia', x: e.x, y: e.y });
          } else T.t = x.cd - 0.25;
        }
        for (const o of T.L) {
          o.t += dt;
          if (o.fet) {
            if (o.t >= x.baixa + x.queda) o.gone = true;
            continue;
          }
          const e = viu(s, o.id);
          if (e) [o.x, o.y] = [e.x, e.y];
          if (o.t < x.baixa) continue;
          o.fet = true;
          const n = tq(s, 'dmg') * creix(s);
          if (e) hurt(s, e, n, { by: 'tret', finish: x.terc, big: true });
          near(s, o.x, o.y, x.r * s.st.area, (f, dx, dy) => {
            const d = hyp(dx, dy) || 1;
            if (f.id !== o.id && bo(f)) hurt(s, f, n * x.part, { by: 'tret', kx: (dx / d) * x.push, ky: (dy / d) * x.push });
          });
          const mort = !!e && e.dead;
          if (mort) T.t = Math.max(T.t, x.cd - x.aviat);
          s.events.push({ t: 'destral', x: o.x, y: o.y, r: x.r * s.st.area, mort });
        }
        if (T.L.some((o) => o.gone)) T.L = T.L.filter((o) => !o.gone);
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
    // Quieta amb enemics a prop, es torna de pedra; quan torna a caminar, o quan ja no hi cap més aigua, l'escup tot al voltant
    gargola: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        for (const o of T.L) o.t += dt;
        T.L = T.L.filter((o) => o.t < x.raig);
        if (!T.pedra) {
          T.t = Math.min(x.cd, T.t + dt * s.st.cad);
          T.n = h.walk ? 0 : T.n + dt;
          if (T.t < x.cd || T.n < x.para || !U.closest(s, h.x, h.y, x.prop * s.st.area)) return;
          T.pedra = { t: 0 };
          s.events.push({ t: 'pedra', x: h.x, y: h.y });
        }
        T.pedra.t += dt;
        h.inv = Math.max(h.inv, x.guarda);
        if (!h.walk && T.pedra.t < x.dura) return;
        const ple = Math.min(1, x.minim + ((1 - x.minim) * T.pedra.t) / x.dura);
        T.pedra = null;
        T.t = 0;
        T.n = 0;
        blast(s, h.x, h.y, x.r, tq(s, 'dmg') * creix(s) * ple, { by: 'tret', k: 'doll', mena: 'glac', push: x.push, slow: x.slow });
        T.L.push({ x: h.x, y: h.y, t: 0, r: x.r * s.st.area, ple });
        s.events.push({ t: 'doll', x: h.x, y: h.y, r: x.r * s.st.area, ple });
      },
      apunt: (s) => (s.tret.pedra ? 1 : s.tret.t / q(s).cd),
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
    // Una ampolla vola cap a la colla més grossa: els petits es tornen gripaus una estona (vegeu `salta`), i els forts només reben més mal
    bruixa: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd) {
          const c = colla(s, x.far, x.r * s.st.area);
          if (c) {
            T.t = 0;
            T.L.push({ x0: h.x, y0: h.y - 8, x: c.x, y: c.y, t: 0 });
            s.events.push({ t: 'ampolla', x: h.x, y: h.y });
          } else T.t = x.cd - 0.25;
        }
        for (const a of T.L) {
          a.t += dt;
          if (a.t < x.vol) continue;
          a.gone = true;
          const L = [];
          near(s, a.x, a.y, x.r * s.st.area, (e, dx, dy) => bo(e) && L.push([hyp(dx, dy), e]));
          L.sort((p, r) => p[0] - r[0]);
          let n = tq(s, 'n');
          for (const [, e] of L) {
            const g = gros(e);
            hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret' });
            if (e.dead || (!g && n-- <= 0)) continue;
            e.grip = s.t + x.dura;
            if (g) continue;
            e.st = null; // el que anava a fer, ja no ho fa
            e.stun = 0;
            s.events.push({ t: 'gripau', x: e.x, y: e.y });
          }
          s.events.push({ t: 'pocio', x: a.x, y: a.y, r: x.r * s.st.area });
        }
        if (T.L.some((a) => a.gone)) T.L = T.L.filter((a) => !a.gone);
      },
      mes: (s, e) => (e.grip > s.t ? 1 + (gros(e) ? q(s).fort : q(s).mes) : 1),
      apunt: (s) => s.tret.t / q(s).cd,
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
    // Empesta els que té més a prop. Quan en mor un, la pesta salta als del costat
    metge: {
      mata(s, e) {
        const x = q(s);
        if (!(e.pesta > s.t)) return;
        const a = propers(s, e.x, e.y, x.passa, x.salts);
        for (const f of a) empesta(s, f);
        if (a.length) s.events.push({ t: 'salta_pesta', x: e.x, y: e.y, L: a.map((f) => [f.x, f.y]) });
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        T.n = 0;
        for (const e of s.foes) {
          if (!(e.pesta > s.t) || e.dead) continue;
          T.n++;
          if (e.pestaT > s.t) continue;
          e.pestaT = s.t + x.cada;
          hurt(s, e, tq(s, 'dps') * x.cada * creix(s), { by: 'tret', suau: true, slow: e.boss ? 0 : x.fre });
        }
        if (T.t < x.cd) return;
        const a = propers(s, h.x, h.y, x.far, x.n);
        if (!a.length) return void (T.t = x.cd - 0.25);
        T.t = 0;
        for (const f of a) empesta(s, f);
        s.events.push({ t: 'empesta', x: h.x, y: h.y, L: a.map((f) => [f.x, f.y]) });
      },
      apunt: (s) => s.tret.t / q(s).cd,
    },
    // Clava l'espasa, i les puntes d'os surten en tres anells, de dins cap enfora. Cada enemic en rep una sola vegada
    rei: {
      mata(s, e) {
        if (e.clavat > s.t) U.or(s, q(s).or * (FOES[e.type].elit ? 4 : 1));
      },
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        for (const o of T.L) {
          o.t += dt;
          while (o.k < x.anells && o.t >= x.baixa + o.k * x.cada) {
            const R = (x.r + o.k * x.salt) * s.st.area;
            near(s, o.x, o.y, R + x.ample, (e, dx, dy) => {
              if (hyp(dx, dy) < R - x.ample - e.r || o.hit.includes(e.id) || !bo(e)) return;
              o.hit.push(e.id);
              e.clavat = s.t + x.clava;
              hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', stun: x.clava });
            });
            s.events.push({ t: 'puntes', x: o.x, y: o.y, r: R, k: o.k });
            o.k++;
          }
        }
        T.L = T.L.filter((o) => o.t < x.baixa + (x.anells - 1) * x.cada + x.clava + x.torna);
        if (T.t < x.cd || !U.closest(s, h.x, h.y, (x.r + (x.anells - 1) * x.salt) * s.st.area)) return;
        T.t = 0;
        T.L.push({ x: h.x, y: h.y, k: 0, t: 0, m: s.st.area, hit: [] });
        s.events.push({ t: 'decret', x: h.x, y: h.y });
      },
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
    // L'aigua s'obre sota els més junts i en surten els tentacles: agafen qui hi ha, estrenyen i se'n tornen
    ofegat: {
      pas(s, dt) {
        const T = s.tret;
        const x = q(s);
        T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && !T.L.length) {
          const L = colles(s, x.far, x.r * s.st.area, x.lluny * s.st.area, tq(s, 'n'));
          if (L.length) {
            T.t = 0;
            // Surten l'un rere l'altre, no tots de cop
            L.forEach((c, i) => T.L.push({ x: c.x, y: c.y, r: x.r * s.st.area, t: -0.07 * i, i, k: 0 }));
            s.events.push({ t: 'aigua', x: L[0].x, y: L[0].y, n: L.length });
          } else T.t = x.cd - 0.25;
        }
        const [dalt, fi] = [x.obre + x.puja, x.obre + x.puja + x.agafa];
        for (const c of T.L) {
          c.t += dt;
          if (c.k === 0 && c.t >= dalt) {
            c.k = 1;
            near(s, c.x, c.y, c.r, (e, dx, dy) => {
              if (!bo(e)) return;
              const d = hyp(dx, dy) || 1;
              const g = gros(e);
              if (!g) e.clavat = s.t + x.agafa;
              hurt(s, e, tq(s, 'dmg') * creix(s), { by: 'tret', big: true, stun: g ? 0 : x.agafa, slow: g ? 0.6 : 0, kx: (-dx / d) * x.tira, ky: (-dy / d) * x.tira });
            });
            s.events.push({ t: 'tentacle', x: c.x, y: c.y, r: c.r, i: c.i });
          } else if (c.k === 1 && c.t >= fi) {
            c.k = 2;
            blast(s, c.x, c.y, x.r, tq(s, 'dmg') * x.estreny * creix(s), { by: 'tret', k: 'tentacle', mena: 'cop', push: 0 });
            s.events.push({ t: 'estreny', x: c.x, y: c.y, r: c.r });
          }
          if (c.t >= fi + x.baixa) c.gone = true;
        }
        if (T.L.some((c) => c.gone)) T.L = T.L.filter((c) => !c.gone);
      },
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.t / q(s).cd),
    },
    // Teixeix una teranyina, hi lliga els que té a prop, els hi arrossega i, quan hi són tots, l'agulla els travessa
    filadora: {
      pas(s, dt) {
        const T = s.tret;
        const h = s.hero;
        const x = q(s);
        if (!T.L.length) T.t = Math.min(x.cd, T.t + dt * s.st.cad);
        if (T.t >= x.cd && !T.L.length) {
          const c = colla(s, x.far, x.r * 1.6 * s.st.area);
          const L = c ? s.foes.filter((e) => bo(e) && hyp(e.x - h.x, e.y - h.y) - e.r < x.far && U.seen(s, e, 0)).map((e) => [hyp(e.x - c.x, e.y - c.y), e.id]).sort((a, b) => a[0] - b[0]).slice(0, tq(s, 'n')) : [];
          if (L.length) {
            // Prop de la colla, però on la Filadora la vegi
            const [dx, dy] = [c.x - h.x, c.y - h.y];
            const m = Math.min(1, x.on / (hyp(dx, dy) || 1));
            T.t = 0;
            T.L.push({ x: h.x + dx * m, y: h.y + dy * m, r: x.r * s.st.area, t: 0, k: 0, fils: L.map((a) => a[1]) });
            s.events.push({ t: 'teranyina', x: T.L[0].x, y: T.L[0].y });
          } else T.t = x.cd - 0.25;
        }
        for (const w of T.L) {
          w.t += dt;
          const te = new Set(w.fils);
          const L = s.foes.filter((e) => te.has(e.id) && !e.dead);
          if (w.k === 0 && w.t >= x.llanca) {
            for (const e of L) {
              if (gros(e)) {
                e.slow = Math.max(e.slow, x.tira);
                continue;
              }
              // Cada un es queda una mica apartat dels altres: estirats tots al mateix punt, no se'n veu cap
              const [dx, dy] = [e.x - w.x, e.y - w.y];
              const d = hyp(dx, dy);
              const vol = Math.min(d, w.r * (0.25 + 0.55 * ((e.id * 0.618) % 1)));
              const k = Math.min(1, (dt * 3.2) / x.tira);
              if (d > 0.1) {
                const n = d + (vol - d) * k;
                e.x = w.x + (dx / d) * n;
                e.y = w.y + (dy / d) * n;
              }
              e.st = null; // el que anava a fer, ja no ho fa
              e.stun = Math.max(e.stun, 0.12);
              e.clavat = s.t + 0.12;
            }
          }
          if (w.k === 0 && w.t >= x.llanca + x.tira) {
            w.k = 1;
            for (const e of L) {
              const g = gros(e);
              if (!g) e.clavat = s.t + x.clava;
              hurt(s, e, tq(s, 'dmg') * (g ? x.fort : 1) * creix(s), { by: 'tret', big: true, stun: g ? 0 : x.clava, slow: g ? x.clava : 0 });
            }
            s.events.push({ t: 'agulla', x: w.x, y: w.y, r: w.r, n: L.length });
          }
          if (w.t >= x.llanca + x.tira + x.clava) w.gone = true;
        }
        if (T.L.some((w) => w.gone)) T.L = T.L.filter((w) => !w.gone);
      },
      apunt: (s) => (s.tret.L.length ? 1 : s.tret.t / q(s).cd),
    },
  });
  // El mig de les n colles més grosses que hi ha a prop, separades entre elles
  function colles(s, far, r, lluny, n) {
    const h = s.hero;
    const L = s.foes.filter((e) => bo(e) && hyp(e.x - h.x, e.y - h.y) - e.r < far && U.seen(s, e, 0));
    const P = L.map((e) => [L.reduce((t, f) => t + (hyp(f.x - e.x, f.y - e.y) < r ? (f.boss ? 6 : FOES[f.type].elit ? 3 : 1) : 0), 0), e]).sort((a, b) => b[0] - a[0]);
    const out = [];
    for (const [, e] of P) {
      if (out.length >= n) break;
      if (out.every((o) => hyp(o.x - e.x, o.y - e.y) >= lluny)) out.push(e);
    }
    return out;
  }
  // El mig de la colla més grossa que hi ha a prop de l'heroi; els forts compten per tres, i un cap final, per sis
  function colla(s, far, r) {
    const h = s.hero;
    const L = s.foes.filter((e) => bo(e) && hyp(e.x - h.x, e.y - h.y) - e.r < far && U.seen(s, e, 0));
    let top = 0;
    let c = null;
    for (const e of L) {
      let n = 0;
      for (const f of L) if (hyp(f.x - e.x, f.y - e.y) < r) n += f.boss ? 6 : FOES[f.type].elit ? 3 : 1;
      if (n > top) [top, c] = [n, e];
    }
    return c;
  }
  // El cap final si és a prop; si no, el que té més vida. Si n'hi ha cap de fort que ja es pot rematar, aquell primer
  function condemnat(s, far) {
    const h = s.hero;
    let top = -1;
    let c = null;
    for (const e of s.foes) {
      if (!bo(e) || hyp(e.x - h.x, e.y - h.y) - e.r > far) continue;
      const n = e.hp + (e.boss ? 2e9 : 0) + (FOES[e.type].elit && e.hp < e.maxHp * q(s).terc ? 4e9 : 0);
      if (n > top) [top, c] = [n, e];
    }
    return c;
  }
  // Els n més propers que encara no tenen la pesta
  function propers(s, x, y, far, n) {
    const L = [];
    if (s.tret.n >= q(s).max) return L;
    for (const e of s.foes) {
      const d = hyp(e.x - x, e.y - y) - e.r;
      if (d < far && bo(e) && !(e.pesta > s.t)) L.push([d, e]);
    }
    return L.sort((a, b) => a[0] - b[0]).slice(0, n).map((a) => a[1]);
  }
  function empesta(s, e) {
    e.pesta = s.t + q(s).dura;
    e.pestaT = s.t + 0.15;
    s.tret.n++;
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
    // Un cop que li ha de fer mal: torna si el tret l'ha parat
    para: (s) => !!de(s, 'para') && !!de(s, 'para')(s),
  };
}
