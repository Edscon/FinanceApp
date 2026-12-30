// eixam-indrets.js — L'Eixam: els llocs del camp i les coses que cauen. Només dades i regles; el que passa surt a s.events.
//
// Un lloc es carrega quedant-se dins del seu cercle i, si se'n surt, es buida a poc a poc. Cada un serveix un sol cop:
//  · l'altar dona a triar una troballa de tres. Qui té or pot endur-se-les totes. A l'altar gran, són rares o millors.
//  · la pedra crida enemics forts, i quan han caigut tots deixa un cofre que no es paga, sense res de comú.
//  · l'ídol fa els enemics més durs fins que s'acaba el viatge i, a canvi, tot dona més or, més llum i més punts.
// D'altars, sempre n'hi ha dos a l'abast: quan se'n fa servir un, al cap d'una mica en surt un altre, fins que s'acaben els del mapa. Les pedres i
// l'ídol surten d'un en un, i si es deixen enrere tornen a la cua.
//
// I cada mitja minutada un enemic deixa caure una cosa que fa efecte només recollir-la.
import { FOES, NITS, durDe, lluny } from './eixam-dades.js';
import { una, nobles, pesos, preu } from './eixam-troballes.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// n: quants n'hi ha a cada mapa. r: el cercle. T: segons per carregar-lo. y, dur: on hi ha la pedra, respecte del cercle, i fins on no es pot trepitjar.
// totes: endur-se les tres troballes juntes costa el mateix que els propers cofres: aquests. forts, vida: quants enemics forts crida a cada mapa, i
// quanta vida tenen de més.
// hp, or, xp, punts: el que suma cada ídol
export const INDRETS = {
  altar: { name: 'Altar', icon: 'ofrena', desc: 'Tria una troballa de tres', n: 4, r: 21, T: 3.2, y: -9, dur: 9, totes: 2 },
  gran: { name: 'Altar gran', icon: 'ofrena', desc: 'Tria una troballa rara de tres', n: 1, r: 26, T: 5, y: -12, dur: 13, totes: 4 },
  pedra: { name: 'Pedra que crida', icon: 'crida', desc: 'Crida enemics forts, que deixen un cofre', n: 2, r: 20, T: 1.6, y: -8, dur: 10, forts: [1, 2, 2] },
  idol: { name: 'Ídol', icon: 'idol', desc: 'Enemics +{hp} % de vida · or i punts +{or} %, llum +{xp} %', n: 1, r: 20, T: 2.4, y: -9, dur: 11, hp: 0.15, or: 0.25, xp: 0.12, punts: 0.25 },
};
export const BUIDA = 0.35; // com es buida en sortir-ne, respecte de com s'omple
// Dues cues. vius: quants n'hi ha alhora. prop: a quina distància de l'heroi surten, [com a mínim, de més]. primer, espera: els segons que triga el
// primer i, després de fer-ne servir un, el següent. lluny: a partir d'on es considera que l'ha deixat enrere
export const CUES = {
  altars: { de: ['altar', 'gran'], vius: 2, prop: [165, 90], primer: 9, espera: 24, lluny: 540 },
  altres: { de: ['pedra', 'idol'], vius: 1, prop: [135, 60], primer: 110, espera: 28, lluny: 430 },
};
const cuaDe = (k) => (CUES.altars.de.includes(k) ? 'altars' : 'altres');
export const esAltar = (k) => cuaDe(k) === 'altars';

// El que cau dels enemics. cada: segons entre l'una i l'altra, [com a mínim, de més]. life: els que dura a terra.
// esclat — v, r: com de pressa s'eixampla l'ona i fins on; fort, cap: la part de la vida que els treu. temps — T: segons que s'atura; cap: com va el cap
// final mentrestant. furia — T: els que dura; cad, dmg, spd: el que suma
export const CAIGUDES = {
  primera: 16, cada: [22, 10], life: 16,
  esclat: { name: 'Esclat', icon: 'esclat', desc: 'Escombra els que hi ha a la vista', v: 420, r: 285, fort: 0.25, cap: 0.03 },
  temps: { name: 'Temps aturat', icon: 'temps', desc: 'Tot es glaça uns segons', T: 3.8, cap: 0.4 },
  furia: { name: 'Fúria', icon: 'furia', desc: 'Ataques i camines molt més de pressa', T: 7, cad: 0.7, dmg: 0.3, spd: 0.25 },
  iman: { name: 'Imant', icon: 'iman', desc: 'Tota la llum del camp ve cap a tu' },
};
export const CAUEN = ['iman', 'esclat', 'temps', 'furia'];

// El que en guarda la partida. L: els llocs que hi ha al camp. cues: els que encara han de sortir (null: encara no s'han barrejat) i els segons que falten.
// idols: els que s'han tocat en tot el viatge. fets: quants se n'han fet servir de cada. tria: l'altar que espera que es triï. cau: quan cau la propera i les
// que falten. ona: la de l'esclat. atur, furia: fins quan duren
export const nous = () => ({
  L: [], n: 0, cues: { altars: { L: null, t: CUES.altars.primer }, altres: { L: null, t: CUES.altres.primer } },
  idols: 0, fets: {}, tria: null, cau: { t: CAIGUDES.primera, L: [], n: 0 }, ona: null, atur: 0, furia: 0,
});
// En arribar a un altre mapa: els ídols es queden, i la resta torna a començar
export const mapaNou = ({ idols, fets, tria }) => ({ ...nous(), idols, fets, tria });

export const aturat = (s) => s.indrets.atur > s.t;
export const enfuriat = (s) => s.indrets.furia > s.t;
export const vidaIdols = (s) => 1 + INDRETS.idol.hp * s.indrets.idols;
export const guanya = (s, n) => (s.punts += n * durDe(s).punts * (1 + INDRETS.idol.punts * s.indrets.idols));
export const fets = (s, ...K) => K.reduce((n, k) => n + (s.indrets.fets[k] || 0), 0);
// El que sumen els ídols i la fúria al que porta l'heroi (vegeu `stats` a eixam.js)
export function sumaIndrets(s, st) {
  const { idols } = s.indrets;
  st.or += INDRETS.idol.or * idols;
  st.xp += INDRETS.idol.xp * idols;
  if (enfuriat(s)) {
    st.cad += CAIGUDES.furia.cad;
    st.dmg += CAIGUDES.furia.dmg;
    st.spd += CAIGUDES.furia.spd;
  }
}

// U: el que cal del motor (vegeu eixam.js): near, hurt, spawn, clar, buida, stats, duresaFort, agafa, cofre, atzar
export function indrets(U) {
  const barreja = (L, r) => {
    for (let i = L.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [L[i], L[j]] = [L[j], L[i]];
    }
    return L;
  };
  // En quin ordre surten els del mapa. L'altar gran, mai dels dos primers; i la primera de les altres, sempre una pedra
  function baralla(s, cua) {
    const r = U.atzar(s, cua === 'altars' ? 601 : 603, s.mapa);
    const L = barreja(CUES[cua].de.flatMap((k) => Array(INDRETS[k].n).fill(k)), r);
    const duu = (k, i) => L.splice(i, 0, L.splice(L.indexOf(k), 1)[0]);
    if (cua === 'altres') duu('pedra', 0);
    else if (L.indexOf('gran') < 2) duu('gran', 2 + Math.floor(r() * (L.length - 2)));
    return L;
  }

  // Un lloc net a prop de l'heroi, i com més lluny millor dels altres llocs, dels fanals i dels cofres
  function onVa(s, cua, sal) {
    const h = s.hero;
    const r = U.atzar(s, 607, sal);
    const [a, b] = CUES[cua].prop;
    let lloc = [h.x, h.y - a];
    let best = -1e9;
    const lluny = (L, x, y, k) => Math.min(400, ...L.map((l) => hyp(l.x - x, l.y - y) * k));
    for (let k = 0; k < 10; k++) {
      const [x, y] = U.clar(s, r, a + r() * b, r() * TAU);
      const n = Math.min(lluny(s.indrets.L, x, y, 1), lluny(s.lamps, x, y, 1.8), lluny(s.cofres, x, y, 3), lluny(s.portal ? s.portal.portes : [], x, y, 2), hyp(x - h.x, y - h.y) * 1.6);
      if (n > best) [best, lloc] = [n, [x, y]];
    }
    U.buida(s, lloc[0], lloc[1] + INDRETS.altar.y, 17);
    return lloc;
  }

  function carregat(s, l) {
    const q = s.indrets;
    Object.assign(l, { fet: true, c: 1, t: s.t });
    q.fets[l.k] = (q.fets[l.k] || 0) + 1;
    q.cues[cuaDe(l.k)].t = CUES[cuaDe(l.k)].espera;
    s.events.push({ t: 'indret', k: l.k, id: l.id, x: l.x, y: l.y, n: q.fets[l.k] });
    if (esAltar(l.k)) q.tria = l.k;
    else if (l.k === 'idol') {
      q.idols++;
      U.stats(s);
    } else {
      // Els forts surten de terra al voltant de la pedra
      const d = INDRETS.pedra;
      const n = d.forts[Math.min(d.forts.length - 1, Math.floor(lluny(s)))];
      const a0 = s.rnd() * TAU;
      l.qui = [];
      for (let i = 0; i < n; i++) {
        const an = a0 + (i * TAU) / n;
        const e = U.spawn(s, NITS[s.nit].elits[0], l.x + Math.cos(an) * 60, l.y + Math.sin(an) * 60, { force: true, hpk: U.duresaFort(s, NITS[s.nit].elits[0]) });
        e.neix = 0.9;
        l.qui.push(e.id);
        s.events.push({ t: 'surt', x: e.x, y: e.y, type: e.type, id: e.id });
      }
    }
  }

  function cues(s, dt) {
    const q = s.indrets;
    const h = s.hero;
    if (s.boss) return; // amb el cap davant no en surten més
    for (const cua in CUES) {
      const d = CUES[cua];
      const c = q.cues[cua];
      if (!c.L) c.L = baralla(s, cua);
      if (c.t > 0) c.t -= dt;
      const vius = q.L.filter((l) => !l.fet && cuaDe(l.k) === cua);
      for (const l of vius) {
        if (hyp(l.x - h.x, l.y - h.y) < d.lluny) continue;
        if (cua === 'altars') {
          l.c = 0;
          [l.x, l.y] = onVa(s, cua, Math.floor(s.t * 60));
        } else {
          // La pedra o l'ídol que s'ha deixat enrere: a la cua, i que passi el següent
          c.L.push(l.k);
          c.t = Math.max(c.t, 6);
          l.fora = true;
        }
      }
      if (q.L.some((l) => l.fora)) q.L = q.L.filter((l) => !l.fora);
      if (!c.L.length || c.t > 0 || vius.length >= d.vius) continue;
      const [x, y] = onVa(s, cua, 7001 + q.n);
      posa(s, c.L.shift(), x, y);
      c.t = 0.5;
    }
  }
  // c: com n'està, de carregat. t: des de quan hi és o, un cop fet servir, des de quan ho està. qui: els forts que ha cridat i encara no han caigut
  function posa(s, k, x, y) {
    const l = { k, id: s.indrets.n++, x, y, c: 0, t: s.t, fet: false, dins: false, qui: null };
    s.indrets.L.push(l);
    return l;
  }

  function pas(s, dt) {
    const q = s.indrets;
    if (s.phase !== 'joc') return;
    cau(s, dt);
    if (s.far || s.solt) return;
    cues(s, dt);
    const h = s.hero;
    for (const l of q.L) {
      const d = INDRETS[l.k];
      if (Math.abs(l.x - h.x) < 340 && Math.abs(l.y - h.y) < 420) solid(s, l, d);
      if (!l.fet) {
        const dins = !q.tria && hyp(l.x - h.x, l.y - h.y) < d.r;
        if (dins && !l.dins) s.events.push({ t: 'cercle', k: l.k, id: l.id, x: l.x, y: l.y });
        l.dins = dins;
        l.c = Math.max(0, l.c + ((dins ? 1 : -BUIDA) * dt) / d.T);
        if (l.c >= 1) carregat(s, l);
      } else if (l.qui) {
        // La pedra calla quan han caigut tots els que ha cridat, i deixa un cofre
        l.qui = l.qui.filter((id) => s.foes.some((e) => e.id === id && !e.dead));
        if (l.qui.length) continue;
        l.qui = null;
        U.cofre(s, `p${l.id}`, l.x, l.y + 13);
        s.events.push({ t: 'calla', id: l.id, x: l.x, y: l.y });
      }
    }
    // Els que ja s'han fet servir s'esborren quan ja no es veuen
    if (q.L.length > 5) q.L = q.L.filter((l) => !l.fet || l.qui || hyp(l.x - h.x, l.y - h.y) < 400);
  }
  // Ni l'heroi ni els de peu no trepitgen la pedra
  function solid(s, l, d) {
    const h = s.hero;
    const y = l.y + d.y;
    const D = hyp(h.x - l.x, h.y - y) || 1;
    const p = d.dur + h.r * 0.6 - D;
    if (p > 0) (h.x += ((h.x - l.x) / D) * p), (h.y += ((h.y - y) / D) * p);
    // El que hi cau a sobre rodola fins a peu de pedra: si no, no s'hi arribaria
    for (const o of s.picks) if (hyp(o.x - l.x, o.y - y) < d.dur) o.y = y + d.dur + 1;
    U.near(s, l.x, y, d.dur, (e, dx, dy) => {
      if (e.boss || FOES[e.type].fly || e.neix > 0) return;
      const n = hyp(dx, dy) || 1;
      const k = d.dur + e.r * 0.6 - n;
      if (k > 0) (e.x += (dx / n) * k), (e.y += (dy / n) * k);
    });
  }

  // Les tres troballes que dona a triar l'altar que espera. Sempre les mateixes, encara que es desi i es reprengui
  function ofertes(s) {
    const q = s.indrets;
    if (!q.tria) return [];
    const r = U.atzar(s, 617, fets(s, 'altar', 'gran') + 50 * s.mapa);
    const w = q.tria === 'gran' ? nobles(s) : pesos(s);
    const L = [];
    for (let k = 0; k < 90 && L.length < 3; k++) {
      const id = una(s, r, w);
      if (id && !L.includes(id)) L.push(id);
    }
    return L;
  }
  // El que costa endur-se-les totes tres. Com que són dues troballes de més, els cofres del camp també s'apugen de dues
  const preuTotes = (s) => {
    let n = 0;
    if (s.indrets.tria) for (let i = 1; i <= INDRETS[s.indrets.tria].totes; i++) n += preu(s, i);
    return n;
  };
  // Es queda la que ha triat o, si no se'n diu cap i hi arriba l'or, totes tres. Retorna [{ k: 'tro', id, n }], com els cofres
  function tria(s, id = null) {
    const L = ofertes(s);
    if (!L.length || (id !== null && !L.includes(id))) return [];
    if (id === null) {
      if (s.gold < preuTotes(s)) return [];
      s.gold -= preuTotes(s);
      s.tro.nMapa += 2;
    }
    s.indrets.tria = null;
    return (id === null ? L : [id]).map((o) => ({ k: 'tro', id: o, n: U.agafa(s, o) }));
  }

  // ---------- El que cau ----------

  function cau(s, dt) {
    const q = s.indrets;
    if (!aturat(s)) q.cau.t -= dt;
    for (const p of s.picks) if (p.life != null && (p.life -= dt) <= 0) p.gone = true;
    // L'ona de l'esclat s'eixampla des d'on s'ha recollit, i toca cada un quan hi passa
    if (q.ona) {
      const o = q.ona;
      const d = CAIGUDES.esclat;
      o.r += d.v * dt;
      for (const e of s.foes) {
        const D = hyp(e.x - o.x, e.y - o.y);
        if (e.dead || D > o.r || o.vist.includes(e.id)) continue;
        o.vist.push(e.id);
        const f = FOES[e.type];
        if (f.manso) continue;
        const gros = e.boss || f.elit;
        const k = { by: 'esclat', raw: true, tro: true, foc: !gros, kx: ((e.x - o.x) / (D || 1)) * 130, ky: ((e.y - o.y) / (D || 1)) * 130 };
        U.hurt(s, e, e.maxHp * (e.boss ? d.cap : gros ? d.fort : 3), k);
      }
      if (o.r >= d.r) q.ona = null;
    }
    if (q.furia && q.furia <= s.t) {
      q.furia = 0;
      U.stats(s);
      s.events.push({ t: 'furia_fi' });
    }
  }
  // Un enemic petit que cau a la vista: potser en deixa una
  function mort(s, e) {
    const q = s.indrets.cau;
    const f = FOES[e.type];
    if (q.t > 0 || s.far || s.sala || s.phase !== 'joc' || e.boss || f.elit || f.manso) return;
    if (Math.abs(e.x - s.hero.x - s.mira[0]) > s.view[0] - 14 || Math.abs(e.y - s.hero.y - s.mira[1]) > s.view[1] - 50) return;
    deixa(s, e.x, e.y);
  }
  // Deixa a terra la que toca, o la que es digui (per a proves)
  function deixa(s, x, y, k = null) {
    const q = s.indrets.cau;
    if (!q.L.length) q.L = barreja([...CAUEN], U.atzar(s, 619, q.n));
    const id = k || q.L.shift();
    q.n++;
    q.t = CAIGUDES.cada[0] + s.rnd() * CAIGUDES.cada[1];
    s.picks.push({ k: id, x, y, t: 0, life: CAIGUDES.life });
    s.events.push({ t: 'deixa', k: id, x, y });
  }
  // Se'n recull una
  function recull(s, k, x, y) {
    const q = s.indrets;
    if (k === 'esclat') q.ona = { x, y, r: 0, vist: [] };
    else if (k === 'temps') {
      const { T } = CAIGUDES.temps;
      q.atur = s.t + T;
      s.bolts.length = 0;
      for (const e of s.foes) {
        if (e.dead || e.boss) continue;
        e.stun = Math.max(e.stun, T);
        e.gel = Math.max(e.gel || 0, s.t + T);
      }
    } else if (k === 'furia') {
      q.furia = s.t + CAIGUDES.furia.T;
      U.stats(s);
    }
  }

  return { pas, posa, ofertes, preuTotes, tria, mort, deixa, recull };
}
