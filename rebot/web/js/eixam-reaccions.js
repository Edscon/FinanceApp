// eixam-reaccions.js — L'Eixam: les marques, les reaccions i la cadena. Només regles; el que passa surt a s.events.
//
// Cada artefacte que ataca té una mena (MENES, a eixam-dades.js). El primer cop deixa l'enemic marcat; si abans que la marca
// s'esborri el toca una altra mena, les dues reaccionen: la marca es gasta i passa una cosa grossa, diferent per a cada parella.
// Qui mor marcat passa la marca al del costat. Una fuetada ben carregada fa reaccionar tot el que toca, sense esperar-se.
// Les reaccions seguides fan cadena: cada una pica una mica més, i de tant en tant la cadena dona un premi.
import { FOES, MARCA, REACCIO, REACCIONS, reaccioDe, CADENA, ARTEFACTES, RECEPTES, TRETS } from './eixam-dades.js';
import { grapat } from './eixam-troballes.js';
import { CASA } from './eixam-fosos.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const DOBLE = 0.42; // segons fins que una reacció passa per segona vegada (el Bocí de lluna)

// El que en guarda la nit. cd: fins quan s'ha d'esperar cada reacció. pausa: fins quan s'han d'esperar totes. cua: les que són a punt de passar. n: quantes se n'han fet de cada.
// elms: focs de Sant Elm que hi ha ara. ecos: cops que s'han de repetir. sang: els que porta la set de sang. fuet: les que ha fet la fuetada d'ara.
export const nova = () => ({ cd: {}, pausa: 0, cua: [], n: {}, total: 0, altres: [], elms: [], ecos: [], sang: 0, fuet: 0, cadena: { n: 0, t: 0, T: 1, max: 0 } });

// Les menes d'un artefacte: una, dues (una fusió) o cap (un talismà)
export function menesDe(ids) {
  const L = [];
  for (const id of ids) {
    const d = ARTEFACTES[id] || RECEPTES[id];
    for (const m of [d.mena, d.segona]) if (m && !L.includes(m)) L.push(m);
  }
  return L;
}
// De quina mena és un cop, segons qui el fa. L'onada d'un fanal que s'encén és de foc.
const PER = { fanal: 'foc' };
for (const [id, d] of [...Object.entries(ARTEFACTES), ...Object.entries(RECEPTES)]) if (d.mena) PER[id] = d.mena;
export const menaDe = (s, by) => PER[by] || (by === 'tret' ? TRETS[s.hero.type].mena : null) || null;

export const tempsCadena = (n) => CADENA.temps.find(([k]) => n <= k)[1];
export function fitaCadena(n) {
  if (CADENA.fites[n]) return CADENA.fites[n];
  if (n <= 100 || n % CADENA.cada) return null;
  return CADENA.segueix[(n / CADENA.cada + 1) % 2];
}

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, seen, heal, or
export function reaccions(U) {
  // Deixa una marca sense fer reaccionar res
  const posa = (s, e, m) => {
    if (e.dead || FOES[e.type].manso || e.neix > 0) return;
    e.mena = m;
    e.menaT = s.t + MARCA;
  };

  // Un cop de mena `m`. fort: és d'una fuetada ben carregada
  function tenyeix(s, e, m, fort) {
    if (FOES[e.type].manso || e.neix > 0) return;
    if (!e.mena || e.mena === m || e.menaT <= s.t) {
      e.mena = m;
      e.menaT = s.t + MARCA;
      return;
    }
    if (e.reT > s.t) return;
    const R = s.re;
    const id = reaccioDe(e.mena, m);
    if (fort) {
      if (R.fuet >= REACCIO.fuet) return;
      R.fuet++;
    } else if (R.cd[id] > s.t || R.pausa > s.t) return; // la marca hi segueix: ja reaccionarà
    else R.pausa = s.t + REACCIO.pausa;
    R.cd[id] = s.t + REACCIONS[id].cd * (s.fos.re[id] ? CASA.cd : 1);
    // Si en són unes quantes alhora, passen una darrere l'altra
    R.cua.push({ id, fort: !!fort, e: e.id, x: e.x, y: e.y, t: R.cua.length ? R.cua[R.cua.length - 1].t + REACCIO.pas : 0 });
    e.mena = null;
    e.reT = s.t + 0.45;
  }

  // Qui mor marcat passa la marca al més proper que no en tingui
  function hereta(s, e) {
    if (!e.mena || e.menaT <= s.t) return;
    let f = null;
    let bd = 1e9;
    U.near(s, e.x, e.y, 26, (o, dx, dy) => {
      if (o === e || (o.mena && o.menaT > s.t) || o.reT > s.t) return;
      const d = dx * dx + dy * dy;
      if (d < bd) [bd, f] = [d, o];
    });
    if (!f || FOES[f.type].manso || f.neix > 0) return;
    f.mena = e.mena;
    f.menaT = s.t + MARCA;
    s.events.push({ t: 'hereta', m: e.mena, x0: e.x, y0: e.y, x1: f.x, y1: f.y });
  }

  // ---------- Què fa cada una ----------

  const cop = (s, id, e, n, o = {}) => U.hurt(s, e, n, { by: `r_${id}`, re: id, ...o });
  // Tots els que hi ha en un cercle. fn: què més els passa als que queden drets
  const zona = (s, id, x, y, r, n, o, fn) => {
    const rr = r * s.st.area;
    const push = o.push || 0;
    U.near(s, x, y, rr, (e, dx, dy) => {
      const d = hyp(dx, dy) || 1;
      cop(s, id, e, n, { ...o, kx: (dx / d) * push, ky: (dy / d) * push });
      if (fn && !e.dead) fn(e);
    });
    return rr;
  };
  // Els n més propers a un punt, fins a una distància
  const propers = (s, x, y, far, n, skip) => {
    const L = [];
    U.near(s, x, y, far, (e, dx, dy) => e !== skip && !FOES[e.type].manso && L.push([dx * dx + dy * dy, e]));
    return L.sort((a, b) => a[0] - b[0]).slice(0, n).map((o) => o[1]);
  };
  const tret = (s, id, k, x, y, an, v, dmg, o) => s.shots.push({ k, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 4, dmg, pierce: 0, life: 0.45, by: `r_${id}`, re: id, hit: [], ...o });
  // Cap enfora: des de l'heroi cap a on ha passat
  const enfora = (s, x, y) => (hyp(x - s.hero.x, y - s.hero.y) > 2 ? Math.atan2(y - s.hero.y, x - s.hero.x) : s.rnd() * TAU);

  // Cada una rep on passa (x, y), l'enemic (si encara hi és), les seves xifres i la força. Retorna el que cal saber per dibuixar-la.
  const FA = {
    vapor: (s, x, y, e, q, k) => ({ r: zona(s, 'vapor', x, y, q.r, q.dmg * k, { push: 26, slow: q.fred }) }),
    sobrecarrega: (s, x, y, e, q, k) => ({ r: zona(s, 'sobrecarrega', x, y, q.r, q.dmg * k, { push: q.push }) }),
    deflagracio: (s, x, y, e, q, k) => ({ r: zona(s, 'deflagracio', x, y, q.r, q.dmg * k, { push: 20 }, (f) => posa(s, f, 'foc')) }),
    roent: (s, x, y, e, q, k) => ({ r: zona(s, 'roent', x, y, q.r, q.dmg * k, { push: 30, finish: q.remata }) }),
    bola(s, x, y, e, q, k) {
      const an = enfora(s, x, y);
      tret(s, 'bola', 'bola', x, y, an, q.v, q.dmg * k, { r: 9, pierce: 99, life: q.T, push: 70, marca: 'foc', fi: { r: q.r, dmg: q.dmg * k * 1.3 } });
      return { an };
    },
    follet(s, x, y, e, q, k) {
      const a0 = s.rnd() * TAU;
      for (let i = 0; i < q.n; i++) {
        const an = a0 + (i * TAU) / q.n;
        s.ghosts.push({ k: 'follet', x, y, vx: Math.cos(an) * 130, vy: Math.sin(an) * 130, v: 165, life: q.T, dmg: q.dmg * k, last: [], by: 'r_follet', re: 'follet', face: 1 });
      }
    },
    calamarsa(s, x, y, e, q, k) {
      const L = propers(s, x, y, q.lluny, q.n * 2);
      for (let i = 0; i < q.n; i++) {
        const f = L.length ? L[Math.floor(s.rnd() * L.length)] : null;
        const an = s.rnd() * TAU;
        const d = s.rnd() * (f ? 6 : 40);
        const [cx, cy] = f ? [f.x + f.vx * 0.3, f.y + f.vy * 0.3] : [x, y];
        s.shots.push({ k: 'calamarsa', x: cx, y: cy, tx: cx + Math.cos(an) * d, ty: cy + Math.sin(an) * d, t: -0.075 * i, T: 0.34, r: q.r, dmg: q.dmg * k, by: 'r_calamarsa', re: 'calamarsa', drop: true, push: 24, slow: q.fred });
      }
    },
    gebre(s, x, y, e, q, k) {
      const r = q.r * s.st.area;
      s.pools.push({ k: 'gebre', x, y, r, dps: q.dmg * k, life: q.T, max: q.T, tick: 0, by: 'r_gebre', re: 'gebre', slow: 0.5, marca: 'glac' });
      return { r };
    },
    sangfreda: (s, x, y, e, q, k) => ({ r: zona(s, 'sangfreda', x, y, q.r, q.dmg * k, { gel: q.gel }) }),
    trencadissa(s, x, y, e, q, k) {
      const a0 = s.rnd() * TAU;
      for (let i = 0; i < q.n; i++) tret(s, 'trencadissa', 'estella', x, y, a0 + (i * TAU) / q.n, 205, q.dmg * k, { r: 3.6, pierce: 1, life: 0.4, push: 26 });
      return { r: zona(s, 'trencadissa', x, y, q.r, q.dmg * k * 1.6, { push: 40 }) };
    },
    torb(s, x, y, e, q, k) {
      const r = q.r * s.st.area;
      const h = s.hero;
      U.near(s, x, y, r, (f) => {
        const an = enfora(s, f.x, f.y);
        cop(s, 'torb', f, q.dmg * k, { slow: q.fred, kx: Math.cos(an) * q.push, ky: Math.sin(an) * q.push });
      });
      return { r, an: Math.atan2(y - h.y, x - h.x) };
    },
    contagi(s, x, y, e, q, k) {
      const vist = e ? [e.id] : [];
      let [x0, y0] = [x, y];
      if (e) cop(s, 'contagi', e, q.dmg * k), posa(s, e, 'veri');
      for (let i = 0; i < q.n; i++) {
        const f = U.closest(s, x0, y0, q.far, vist);
        if (!f) break;
        vist.push(f.id);
        s.events.push({ t: 'llampec', m: 'veri', x0, y0, x1: f.x, y1: f.y });
        [x0, y0] = [f.x, f.y];
        cop(s, 'contagi', f, q.dmg * k);
        posa(s, f, 'veri');
      }
    },
    llamproig(s, x, y, e, q, k) {
      let best = null;
      for (const f of s.foes) if (!f.dead && !FOES[f.type].manso && !(f.neix > 0) && U.seen(s, f, -4) && (!best || f.hp > best.hp)) best = f;
      if (!best) return { x1: x, y1: y };
      const at = { x1: best.x, y1: best.y };
      cop(s, 'llamproig', best, q.dmg * k, { big: true, stun: 0.3 });
      zona(s, 'llamproig', at.x1, at.y1, q.r, q.dmg * k * 0.3, { push: 50 });
      return at;
    },
    retruny: (s, x, y, e, q, k) => ({ r: zona(s, 'retruny', x, y, q.r, q.dmg * k, { push: 34, stun: q.stun }) }),
    santelm(s, x, y, e, q, k) {
      const L = s.re.elms;
      if (L.length > 2) L.shift();
      L.push({ x, y, t: q.T, cd: 0.1, dmg: q.dmg * k });
    },
    // La gangrena mira la vida sencera de qui la pateix: als grossos també se'ls nota
    gangrena(s, x, y, e, q, k, casa) {
      const d = (f, n) => f.maxHp * Math.min(0.75, casa * (f.boss ? q.cap : FOES[f.type].elit ? q.fort : n));
      if (e) cop(s, 'gangrena', e, d(e, q.part), { raw: true, big: true });
      const r = q.r * s.st.area;
      U.near(s, x, y, r, (f) => {
        if (f === e) return;
        cop(s, 'gangrena', f, d(f, q.veins) * (f.boss || FOES[f.type].elit ? 0.5 : 1), { raw: true });
        posa(s, f, 'veri');
      });
      return { r };
    },
    pustula: (s, x, y, e, q, k) => ({ r: zona(s, 'pustula', x, y, q.r, q.dmg * k, { push: 60 }, (f) => posa(s, f, 'veri')) }),
    malefici(s, x, y, e, q, k) {
      const L = propers(s, x, y, q.far, q.n);
      for (const f of L) {
        f.mal = s.t + q.T;
        cop(s, 'malefici', f, q.dmg * k);
      }
      return { a: L.map((f) => [f.x, f.y]) };
    },
    fractura(s, x, y, e, q, k) {
      const an = enfora(s, x, y);
      if (e) cop(s, 'fractura', e, q.dmg * k, { big: true, kx: Math.cos(an) * 90, ky: Math.sin(an) * 90 });
      for (let i = 0; i < q.n; i++) tret(s, 'fractura', 'os', x, y, an + (i - (q.n - 1) / 2) * 0.42, 190, q.tros * k, { r: 3.6, pierce: 1, life: 0.36, push: 30, hit: e ? [e.id] : [] });
      return { an };
    },
    setdesang(s, x, y, e, q, k) {
      let n = 0;
      const r = q.r * s.st.area;
      U.near(s, x, y, r, (f) => {
        n++;
        cop(s, 'setdesang', f, q.dmg * k);
      });
      const R = s.re;
      R.sang += n;
      if (R.sang >= q.cada) {
        R.sang %= q.cada;
        U.heal(s, 1);
      }
      return { r };
    },
    resso(s, x, y, e, q, k) {
      if (e) cop(s, 'resso', e, q.dmg * k);
      propers(s, x, y, q.far, q.n, e).forEach((f, i) => s.re.ecos.push({ e: f.id, x: f.x, y: f.y, t: 0.11 * (i + 1), r: q.r, dmg: q.dmg * k }));
      return { r: q.r };
    },
  };

  // Com de forta és una reacció ara mateix
  const forca = (s) => (1 + REACCIO.nivell * (s.level - 1)) * (1 + REACCIO.cadena * Math.min(REACCIO.maxCadena, s.re.cadena.n));

  function passa(s, q) {
    const R = s.re;
    const e = s.foes.find((f) => f.id === q.e && !f.dead) || null;
    const x = e ? e.x : q.x;
    const y = e ? e.y : q.y;
    R.n[q.id] = (R.n[q.id] || 0) + 1;
    R.total++;
    const C = R.cadena;
    C.n++;
    C.max = Math.max(C.max, C.n);
    if (C.n % 10 === 0) U.quan(s, 'ratxa', 10); // cada deu de seguides (vegeu QUAN a eixam-fosos.js)
    C.t = C.T = tempsCadena(C.n) * (1 + s.st.temps);
    const ev = { t: 'reaccio', id: q.id, x, y, n: C.n, fort: q.fort };
    s.events.push(ev);
    // La d'una fusió que es porta pica més (vegeu `reaccioCasa` a eixam-fosos.js)
    const casa = s.fos.re[q.id] || 1;
    if (casa > 1) ev.casa = true;
    Object.assign(ev, FA[q.id](s, x, y, e, REACCIONS[q.id].q, forca(s) * casa, casa));
    // El Bocí de lluna: al cap d'un instant, torna a passar
    if (s.st.lluna && !q.altra && s.rnd() < s.st.lluna) R.altres.push({ ...q, x, y, t: DOBLE, altra: true });
    const p = fitaCadena(C.n);
    if (!p) return;
    let or = 0;
    if (p === 'or') or = U.or(s, grapat(s, CADENA.or[C.n < 50 ? 0 : 1]));
    else if (p === 'iman') for (const g of s.gems) g.on = true;
    else s.chests++;
    s.events.push({ t: 'fita', n: C.n, p, or, x, y });
  }

  function pas(s, dt) {
    const R = s.re;
    if (R.altres.length) {
      for (const q of R.altres) if ((q.t -= dt) <= 0) {
        s.events.push({ t: 'tro', id: 'lluna', x: q.x, y: q.y });
        passa(s, q);
      }
      R.altres = R.altres.filter((q) => q.t > 0);
    }
    if (R.cua.length) {
      for (const q of R.cua) q.t -= dt;
      while (R.cua.length && R.cua[0].t <= 0) passa(s, R.cua.shift());
    }
    for (const o of R.elms) {
      o.t -= dt;
      if ((o.cd -= dt) > 0) continue;
      const q = REACCIONS.santelm.q;
      const f = U.closest(s, o.x, o.y, q.far);
      o.cd = f ? q.cada : 0.08;
      if (!f) continue;
      s.events.push({ t: 'llampec', m: 'llamp', x0: o.x, y0: o.y - 9, x1: f.x, y1: f.y });
      cop(s, 'santelm', f, o.dmg);
    }
    if (R.elms.some((o) => o.t <= 0)) R.elms = R.elms.filter((o) => o.t > 0);
    for (const o of R.ecos) {
      if ((o.t -= dt) > 0) continue;
      const f = s.foes.find((g) => g.id === o.e && !g.dead);
      if (f) [o.x, o.y] = [f.x, f.y];
      const r = zona(s, 'resso', o.x, o.y, o.r, o.dmg, { push: 80 });
      s.events.push({ t: 'eco', x: o.x, y: o.y, r });
    }
    if (R.ecos.some((o) => o.t <= 0)) R.ecos = R.ecos.filter((o) => o.t > 0);
    const C = R.cadena;
    if (C.n && (C.t -= dt) <= 0) {
      s.events.push({ t: 'cadena_fi', n: C.n });
      C.n = 0;
      C.t = 0;
    }
  }

  // La bola de foc, quan s'acaba, esclata
  function acaba(s, p) {
    const r = zona(s, p.re, p.x, p.y, p.fi.r, p.fi.dmg, { push: 110 });
    s.events.push({ t: 'esclat', k: 'bola', by: p.by, x: p.x, y: p.y, r });
  }

  // En canviar de mapa: el que havia de passar allà ja no passarà. La cadena, si encara és viva, aguanta
  function neteja(s) {
    Object.assign(s.re, { cua: [], altres: [], elms: [], ecos: [], pausa: 0 });
  }

  return { tenyeix, hereta, posa, pas, acaba, neteja };
}
