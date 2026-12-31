// eixam-ginys.js — L'Eixam: les armes que es queden una estona al camp o van i tornen: la destral, el pou sense fons, la gola de drac, la ballesta
// plantada i el ninot de palla. Només regles: el que hi ha posat és a s.ginys, i qui ho dibuixa és eixam-ginys-dibuix.js.
const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// T: els segons que hi és. surt: els que triga a plantar-se, que encara no fa res.
// destral: lluny, fins on troba enemics; v i vida, el tret. ballesta: tret, els segons entre virot i virot; a, a quina distància de l'heroi es planta; max, quantes n'hi pot haver per cada una que en surt.
// ninot: crida, fins on enganya; a, a quina distància cau. gola: tic, cada quant crema; w, mig angle de la flamarada. pou: xucla, fins on estira (per cada r); força; agafa, els segons que atura a cada mossegada.
export const GINY = {
  destral: { lluny: 115, v: 200, vida: 1.5, gira: 0.95, r: 8, push: 45 },
  ballesta: { T: 6, surt: 0.35, tret: 0.55, lluny: 135, v: 270, a: 25, max: 2, r: 4.4, push: 30 },
  ninot: { T: 4, surt: 0.32, crida: 90, a: 46, push: 130 },
  gola: { T: 0.9, surt: 0.12, tic: 0.15, w: 0.5, push: 9 },
  pou: { T: 2.6, surt: 0.25, tic: 0.3, xucla: 1.7, forca: 150, slow: 0.35, agafa: 0.34 },
};

// Els que ara mateix enganyen els enemics: { x, y, crida }
export const esquers = (s) => s.ginys.filter((g) => g.k === 'ninot' && g.t > GINY.ninot.surt);

// U: el que cal del motor (vegeu eixam.js): near, hurt, blast, closest, colla, shot, ready, hold
export function ginys(U) {
  // Posa una cosa al camp. o: { x, y, dmg, r…, T: si no dura el de sempre }. h: va amb l'heroi. by: de qui és el mal
  const posa = (s, k, o) => s.ginys.push({ k, by: k, t: 0, T: GINY[k].T, ...o });
  const tira = (s, x, y, an, dmg, o) => {
    const G = GINY.destral;
    U.shot(s, 'destral', x, y, an, G.v, dmg, { pierce: 99, back: true, life: G.vida, gira: G.gira, vmax: 240, r: G.r, push: G.push, ...o });
  };
  // D'on surt una cosa que no ha de caure a sobre de l'heroi: com a mínim, a `d`
  function enfora(h, x, y, d) {
    const D = hyp(x - h.x, y - h.y);
    if (D >= d) return [x, y];
    const an = D > 1 ? Math.atan2(y - h.y, x - h.x) : h.dir;
    return [h.x + Math.cos(an) * d, h.y + Math.sin(an) * d];
  }

  // Si, de camí cap al pou (ux, uy, a d), un enemic trobaria l'heroi: aquests no els estira, que li cauria tothom a sobre
  function pelMig(h, e, ux, uy, d) {
    const [x, y] = [h.x - e.x, h.y - e.y];
    const lluny = x * ux + y * uy;
    return lluny > 0 && lluny < d && Math.abs(x * uy - y * ux) < 22;
  }

  const ACTS = {
    // Cada destral va cap a un enemic diferent, els travessa tots i torna a la mà
    destral(s, a, q, L, k, dt) {
      if (!U.ready(s, a, 'destral', q.cd[L], dt)) return;
      const to = [];
      let a0 = 0;
      for (let i = 0; i < q.n; i++) {
        const e = U.closest(s, a.x, a.y, GINY.destral.lluny, to);
        if (!e && !i) return U.hold(a, 'destral');
        const an = e ? Math.atan2(e.y - a.y, e.x - a.x) : a0 + (i * TAU) / q.n;
        if (!i) a0 = an;
        if (e) to.push(e.id);
        tira(s, a.x, a.y, an, q.dmg[L] * k);
      }
      s.events.push({ t: 'giny', k: 'destral', x: a.x, y: a.y });
    },
    // S'obre on hi ha més gent, però mai a sobre de l'heroi: li duria els enemics a la cara
    pou(s, a, q, L, k, dt) {
      if (!U.ready(s, a, 'pou', q.cd[L], dt)) return;
      const r = q.r[L];
      const fets = [];
      for (let i = 0; i < q.n; i++) {
        const e = U.colla(s, r, 125, 6);
        if (!e) return void (i || U.hold(a, 'pou'));
        const [x, y] = enfora(s.hero, e.x, e.y, r * s.st.area * 0.75 + 16);
        if (fets.some((p) => hyp(p[0] - x, p[1] - y) < r)) continue;
        fets.push([x, y]);
        posa(s, 'pou', { x, y, r, dps: q.dmg[L] * k, tic: 0 });
        s.events.push({ t: 'giny', k: 'pou', x, y, r: r * s.st.area });
      }
    },
    // La calavera surt al costat de l'heroi i va amb ell mentre escup foc. Si n'hi ha més d'una, repartides
    gola(s, a, q, L, k, dt) {
      if (!U.ready(s, a, 'gola', q.cd[L], dt)) return;
      const r = q.r[L];
      const e = U.colla(s, 26, r * s.st.area * 0.95, 6);
      if (!e) return U.hold(a, 'gola');
      const an = Math.atan2(e.y - a.y, e.x - a.x);
      for (let i = 0; i < q.n; i++) posa(s, 'gola', { h: true, x: a.x, y: a.y, an: an + (i * TAU) / q.n, r, w: GINY.gola.w, dps: q.dmg[L] * k, tic: 0 });
      s.events.push({ t: 'giny', k: 'gola', x: a.x, y: a.y });
    },
    ballesta(s, a, q, L, k, dt) {
      if (!U.ready(s, a, 'ballesta', q.cd[L], dt)) return;
      const G = GINY.ballesta;
      const e = U.closest(s, a.x, a.y, G.lluny);
      if (!e) return U.hold(a, 'ballesta');
      const meves = s.ginys.filter((g) => g.k === 'ballesta');
      const sobren = meves.length + q.n - G.max * q.n;
      for (const g of meves.slice(0, Math.max(0, sobren))) g.t = Math.max(g.t, g.T); // en cap una de nova: se'n va la més vella
      const an = Math.atan2(e.y - a.y, e.x - a.x) + 2.2;
      for (let i = 0; i < q.n; i++) {
        const b = an + (i * TAU) / q.n;
        posa(s, 'ballesta', { x: a.x + Math.cos(b) * G.a, y: a.y + Math.sin(b) * G.a, an: an - 2.2, dmg: q.dmg[L] * k, pierce: q.pierce[L], cd: 0.1 + 0.12 * i, tir: -9 });
      }
      s.events.push({ t: 'giny', k: 'ballesta', x: a.x, y: a.y });
    },
    // Cau entre l'heroi i els que tenen més a prop, i els que vénen se'n van cap a ell
    ninot(s, a, q, L, k, dt) {
      if (!U.ready(s, a, 'ninot', q.cd[L], dt)) return;
      const e = U.closest(s, a.x, a.y, 130);
      if (!e) return U.hold(a, 'ninot');
      const an = Math.atan2(e.y - a.y, e.x - a.x);
      for (let i = 0; i < q.n; i++) {
        const b = an + (i * TAU) / q.n;
        posa(s, 'ninot', { x: a.x + Math.cos(b) * GINY.ninot.a, y: a.y + Math.sin(b) * GINY.ninot.a, r: q.r[L], dmg: q.dmg[L] * k, crida: GINY.ninot.crida });
      }
      s.events.push({ t: 'giny', k: 'ninot', x: a.x, y: a.y });
    },
  };

  const PAS = {
    ballesta(s, g, G, dt) {
      if ((g.cd -= dt * s.st.cad) > 0) return;
      const e = U.closest(s, g.x, g.y, G.lluny);
      if (!e) return void (g.cd = 0.1);
      g.cd = G.tret;
      g.an = Math.atan2(e.y - g.y, e.x - g.x);
      g.tir = s.t;
      U.shot(s, 'fletxa', g.x, g.y, g.an, G.v, g.dmg, { by: g.by, pierce: g.pierce, r: G.r, push: G.push, life: 0.75 });
      s.events.push({ t: 'giny', k: 'fletxa', x: g.x, y: g.y });
    },
    ninot() {},
    gola(s, g, G, dt) {
      if (g.h) [g.x, g.y] = [s.hero.x, s.hero.y];
      if ((g.tic -= dt) > 0) return;
      g.tic += G.tic;
      const [c, d] = [Math.cos(g.an), Math.sin(g.an)];
      U.near(s, g.x, g.y, g.r * s.st.area, (e, dx, dy) => {
        // Els que té enganxats, encara que vinguin una mica de costat, també es cremen
        if (hyp(dx, dy) > e.r + 7 && Math.abs(gira(Math.atan2(dy, dx) - g.an)) > g.w) return;
        U.hurt(s, e, g.dps * G.tic, { by: g.by, suau: true, kx: c * G.push, ky: d * G.push });
      });
    },
    pou(s, g, G, dt) {
      const r = g.r * s.st.area;
      const rosega = (g.tic -= dt) <= 0;
      if (rosega) g.tic += G.tic;
      U.near(s, g.x, g.y, r * G.xucla, (e, dx, dy) => {
        const d = hyp(dx, dy) || 1;
        if (!e.boss && !pelMig(s.hero, e, -dx / d, -dy / d, d)) {
          // Com més a prop del mig, menys estira: que no hi facin salts
          const f = (G.forca / Math.sqrt(e.mass)) * dt * 6 * Math.min(1, d / 12);
          e.kx += (-dx / d - (dy / d) * 0.7) * f;
          e.ky += (-dy / d + (dx / d) * 0.7) * f;
        }
        if (rosega && d < r + e.r) U.hurt(s, e, g.dps * G.tic, { by: g.by, suau: true, slow: G.slow, stun: G.agafa }); // mentre els té agafats, no piquen
      });
    },
  };
  // dt ja ve allargat per la Metxa llarga; el que fan mentre hi són va al seu ritme de sempre
  function pas(s, dt) {
    if (!s.ginys.length) return;
    for (const g of s.ginys) {
      const G = GINY[g.k];
      g.t += dt / (1 + s.st.llarg);
      if (g.t >= g.T) {
        g.gone = true;
        if (g.k === 'ninot') U.blast(s, g.x, g.y, g.r, g.dmg, { by: g.by, k: 'ninot', push: G.push });
      } else if (g.t > G.surt) PAS[g.k](s, g, G, dt);
    }
    if (s.ginys.some((g) => g.gone)) s.ginys = s.ginys.filter((g) => !g.gone);
  }
  return { ACTS, pas, posa, tira };
}
