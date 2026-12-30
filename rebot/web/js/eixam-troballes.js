// eixam-troballes.js — L'Eixam: l'or, els cofres del camp i les troballes. Només dades i regles; el que passa surt a s.events.
//
// Cada enemic mort dona or, i pel camp hi ha cofres que s'obren pagant-ne, cada un més car que l'anterior. A dins hi ha una
// troballa: una cosa petita que es queda tota la nit i que s'acumula si torna a sortir. N'hi ha de quatre rareses. Les comunes
// donen força; les altres fan passar coses: en ferir, en matar, en caminar o quan toquen l'heroi. Les set rares ataquen, cada una
// amb una mena, i per tant també fan reaccions.
// Els cofres que deixen els enemics forts, els fanals i la cadena no es paguen i pugen els artefactes que es porten.
import { FOES, UN, durDe } from './eixam-dades.js';
import { SOLAR, vora, amaga, hash } from './eixam-camp.js';

const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Les rareses: el nom, el color i com surten de sovint. sort: com creix aquest pes amb la sort
export const RARESES = [
  { id: 'comuna', name: 'Comuna', color: '#cfc8b8', pes: 58, sort: 0 },
  { id: 'poc', name: 'Poc comuna', color: '#58c9da', pes: 26, sort: 0.5 },
  { id: 'rara', name: 'Rara', color: '#c58cff', pes: 12.5, sort: 1.3 },
  { id: 'llegendaria', name: 'Llegendària', color: '#ffc23c', pes: 3.5, sort: 2 },
];

// preu: el del primer cofre de cada mapa i com puja amb els que ja s'hi han pagat, [a, b, c] → a + b·n + c·n². mapa: per quant es multiplica a cada
// mapa del viatge. bloc: part dels blocs de quatre solars on n'hi ha un.
// seca: com pugen les bones a cada cofre que passa sense que en surti cap. mort, fort: l'or que deixa cada enemic.
// tres: part dels cofres dels forts que en pugen tres de cop. moneda: el que val una moneda de terra, com a mínim i en parts d'un cofre. cau: el que
// triga a caure el que deixa la pedra que crida; fins llavors no s'obre, que s'ha de veure.
export const COFRE = { preu: [14, 24, 9], mapa: [1, 3, 6, 6], bloc: 0.8, r: 15, seca: 0.22, mort: 1, fort: 8, tres: 0.14, moneda: [5, 0.12], cau: 0.7, creix: [1, 0.5, 0.15, 0], ple: 200 };

// st: el que suma cada una, com un talismà. prob: una probabilitat, que amb cada una de més creix menys (vegeu `part`).
// x: la xifra que es llegeix, si no és cap de les dues. mena: la dels atacs que fa. icon: si fa servir el dibuix d'una altra cosa.
// max: quantes se'n poden portar.
export const TROBALLES = {
  // Comunes
  llima: { name: 'Llima', rar: 0, desc: 'Fas un {x} % més de mal.', st: { dmg: 0.06 } },
  pendol: { name: 'Pèndol', rar: 0, desc: 'Els artefactes ataquen un {x} % més de pressa.', st: { cad: 0.06 } },
  espero: { name: 'Esperó', rar: 0, desc: 'Camines un {x} % més ràpid.', st: { spd: 0.05 }, max: 8 },
  pa: { name: 'Crosta de pa', rar: 0, desc: 'Cors màxims: +{x}. Cada un arriba ple.', st: { maxHp: 2 }, x: (n) => n },
  didal: { name: 'Didal', rar: 0, desc: 'Esquives un {x} % dels cops.', prob: { esq: 0.07 } },
  lupa: { name: 'Lupa', rar: 0, desc: 'Els esclats i les ones són un {x} % més amples.', st: { area: 0.06 } },
  dau: { name: 'Dau d’os', rar: 0, desc: 'Un {x} % més dels cops fan el triple de mal.', st: { crit: 0.04 }, max: 15 },
  candela: { name: 'Cap d’espelma', rar: 0, desc: 'Les cuques de llum et donen un {x} % més.', st: { xp: 0.08 } },
  salabret: { name: 'Salabret', rar: 0, desc: 'Reculls les cuques de llum un {x} % més lluny.', st: { mag: 0.3 } },
  foradada: { name: 'Moneda foradada', rar: 0, desc: 'Els enemics et donen un {x} % més d’or.', st: { or: 0.12 } },
  ullal: { name: 'Ullal', rar: 0, desc: 'Fas un {x} % més de mal als enemics forts i als caps.', st: { fort: 0.14 } },
  morter: { name: 'Morter', rar: 0, desc: 'Les reaccions fan un {x} % més de mal.', st: { reac: 0.12 } },
  // Poc comunes
  calze: { name: 'Calze', rar: 1, icon: 'set', desc: 'Cada {x} enemics morts, recuperes mig cor.', x: (n) => Math.round(90 / (1 + 0.6 * (n - 1))) },
  ferradura: { name: 'Ferradura', rar: 1, icon: 'm_sort', desc: 'Als cofres hi surten coses rares un {x} % més sovint.', st: { sort: 0.25 } },
  clau: { name: 'Clau rovellada', rar: 1, desc: 'Un {x} % dels cofres del camp s’obren sense pagar.', prob: { franc: 0.16 } },
  ploma: { name: 'Ploma de garsa', rar: 1, desc: 'Quan et toquen, corres molt més durant {x} segons.', x: (n) => 2 + n, q: { v: 1.5 } },
  abrulls: { name: 'Abrulls', rar: 1, desc: 'Caminant deixes punxes de ferro que claven qui les trepitja. N’hi ha fins a {x}.', x: (n) => 5 + 3 * n, q: { dmg: 30, cada: 24, r: 6, life: 10 } },
  corn: { name: 'Corn de caça', rar: 1, desc: 'En obrir un cofre, ataques un 40 % més de pressa durant {x} segons.', x: (n) => 5 + 4 * n, q: { cad: 0.4 } },
  sorra: { name: 'Rellotge de sorra', rar: 1, icon: 'repte', desc: 'La cadena de reaccions aguanta un {x} % més de temps.', st: { temps: 0.3 } },
  cinyell: { name: 'Cinyell', rar: 1, desc: 'Per cada cor que et falta, fas un {x} % més de mal.', st: { mancat: 0.07 } },
  mirall: { name: 'Mirall trencat', rar: 1, desc: 'Un {x} % dels atacs surten dues vegades.', prob: { eco: 0.1 } },
  // Rares: una per a cada mena
  petard: { name: 'Petard', rar: 2, mena: 'foc', desc: 'Un {x} % dels enemics morts exploten.', prob: { petard: 0.17 }, q: { r: 25, dmg: 20, push: 90 } },
  neu: { name: 'Bola de neu', rar: 2, mena: 'glac', desc: 'Un {x} % dels cops glacen l’enemic un segon.', prob: { neu: 0.05 }, q: { T: 1, dmg: 6, cd: 0.12 } },
  ampolla: { name: 'Llamp en ampolla', rar: 2, mena: 'llamp', desc: 'Un {x} % dels cops fan saltar una espurna a dos enemics més.', prob: { ampolla: 0.1 }, q: { n: 2, far: 52, dmg: 13, cd: 0.16 } },
  bolet: { name: 'Bolet sec', rar: 2, mena: 'veri', desc: 'Un {x} % dels enemics morts deixen un núvol de verí.', prob: { bolet: 0.11 }, q: { r: 19, dps: 10, T: 3, max: 8 } },
  navalla: { name: 'Navalla', rar: 2, mena: 'tall', desc: 'Els cops que fan el triple de mal tallen també els del costat, i en fas un {x} % més.', st: { crit: 0.07 }, q: { r: 25, part: 0.4, cd: 0.1 } },
  esquella: { name: 'Esquella', rar: 2, mena: 'cop', icon: 'cascavell', desc: 'Cada {x} segons toca i aparta tothom del teu voltant.', x: (n) => Math.max(2, Math.round(9 / (1 + 0.45 * (n - 1)))), q: { r: 46, dmg: 42, push: 170, stun: 0.6 } },
  capsa: { name: 'Capsa d’ànimes', rar: 2, mena: 'esperit', desc: 'Cada {x} enemics morts en surt una ànima que en busca d’altres.', x: (n) => Math.max(6, Math.round(30 / (1 + 0.45 * (n - 1)))), q: { dmg: 11, T: 2.8, v: 150, max: 6 } },
  // Llegendàries
  brasa: { name: 'Cor de brasa', rar: 3, icon: 'ale', desc: 'Quan has de caure, t’aixeques amb mitja vida. Usos: {x}.', x: (n) => n },
  corona: { name: 'Corona de llauna', rar: 3, icon: 'corona', desc: 'Fas un {x} % més de mal per cada troballa que portis.', x: (n) => 3 * n },
  doblefons: { name: 'Doble fons', rar: 3, desc: 'En un {x} % dels cofres del camp hi ha dues coses.', prob: { doble: 0.55 } },
  dalla: { name: 'Dalla', rar: 3, desc: 'Un {x} % dels cops maten a l’instant. Als forts i als caps els fan deu vegades més mal.', prob: { dalla: 0.015 }, q: { cap: 10, cd: 0.25 } },
  lluna: { name: 'Bocí de lluna', rar: 3, icon: 'tr_bocilluna', desc: 'Un {x} % de les reaccions passen dues vegades.', prob: { lluna: 0.5 } },
};
export const TROB_IDS = Object.keys(TROBALLES);
export const iconaDe = (id) => (TROBALLES[id] ? TROBALLES[id].icon || `tr_${id}` : id); // la resta (les peces d'equip) ja es diuen com la icona

// Una probabilitat que s'acumula: la segona suma menys que la primera, i mai no s'arriba al cent per cent
export const part = (p, n) => 1 - 1 / (1 + p * n);
// La xifra que es llegeix quan se'n porten n
export function xifra(id, n = 1) {
  const d = TROBALLES[id];
  if (d.x) return d.x(n);
  if (d.prob) return Math.round(1000 * part(Object.values(d.prob)[0], n)) / 10;
  return Math.round(100 * Object.values(d.st)[0] * n);
}

// El que en guarda la nit. n: quantes se'n porten de cada. ordre: per ordre d'arribada. oberts: cofres del camp pagats. dobles i francs: els que
// han sortit de doble fons o sense pagar. seca: cofres seguits sense res de bo. cua: els del camp que s'han d'ensenyar. fix: cofres posats a mà.
// bons: dels que es porten, els que no tenen res de comú. frac: trossos de moneda. guanyat: tot l'or de la nit. cd: fins quan s'ha d'esperar cada una. La
// resta, el que compta cada una.
export const nova = () => ({
  n: {}, ordre: [], total: 0, oberts: 0, nMapa: 0, vistos: 0, // oberts: els pagats en tot el viatge; nMapa: en aquest mapa
  dobles: 0, francs: 0, seca: 0, cua: 0, bons: 0, fix: [], frac: 0, guanyat: 0, cd: {},
  calze: 0, capsa: 0, corn: 0, ploma: 0, toc: 0, pas: 0, abrulls: [], petards: [],
});

export const quantes = (s, id) => s.tro.n[id] || 0;
export const raresaDe = (id) => RARESES[TROBALLES[id].rar];
// El que val ara obrir un cofre del camp. mes: el que valdrà quan se n'hagin obert tants més
export function preu(s, mes = 0) {
  const n = s.tro.nMapa + mes;
  const [a, b, c] = COFRE.preu;
  return Math.max(1, Math.round((a + b * n + c * n * n) * (s.un ? UN.or : COFRE.mapa[s.mapa]) * (1 - s.rebaixa)));
}
// Tot l'or que no ve dels enemics, i tot el que es pot comprar, es compta en cofres: així val el mateix al principi que al final de la nit
export const grapat = (s, k) => Math.max(1, Math.round(preu(s) * k));

// El que sumen les troballes a les xifres de l'heroi (vegeu `stats` a eixam.js)
export function suma(s, st) {
  const T = s.tro;
  for (const id of T.ordre) {
    const d = TROBALLES[id];
    const n = T.n[id];
    for (const k in d.st) st[k] += d.st[k] * n;
    for (const k in d.prob) st[k] = part(d.prob[k], n);
  }
  if (T.n.corona) st.dmg += 0.03 * T.n.corona * T.total;
  if (T.corn > s.t) st.cad += TROBALLES.corn.q.cad;
}

// ---------- El que surt d'un cofre ----------

// Els pesos de les quatre rareses, amb la sort que es porta i els cofres que fa que no surt res de bo
export function pesos(s) {
  const luck = s.st.sort + 0.12 * s.sort + durDe(s).sort; // a més dificultat, millors troballes
  const k = 1 + COFRE.seca * s.tro.seca;
  const a = Math.min(1, s.t / COFRE.ple); // els primers cofres del viatge gairebé tot ho donen comú
  return RARESES.map((r, i) => r.pes * (1 + r.sort * luck) * (i > 1 ? k : 1) * (COFRE.creix[i] + (1 - COFRE.creix[i]) * a));
}
const cap = (s, id) => TROBALLES[id].max && quantes(s, id) >= TROBALLES[id].max;
// Els pesos quan ha de ser rara o millor (el tresor d'un cap final)
export const nobles = (s) => pesos(s).map((w, i) => (i > 1 ? w : 0));
// I quan no hi pot haver res de comú (el cofre de la pedra que crida)
export const bones = (s) => pesos(s).map((w, i) => (i ? w : 0));
// Una troballa a l'atzar. r: d'on surt l'atzar. w: els pesos de les rareses
export function una(s, r, w = pesos(s)) {
  let k = r() * w.reduce((a, b) => a + b, 0);
  let q = 0;
  while (q < 3 && (k -= w[q]) > 0) q++;
  const L = TROB_IDS.filter((id) => TROBALLES[id].rar === q && !cap(s, id));
  return L[Math.floor(r() * L.length)];
}

// Els cofres del camp d'un solar (com a molt, un per cada bloc de dos per dos)
export function delSolar(s, i, j, L) {
  const bi = Math.floor(i / 2);
  const bj = Math.floor(j / 2);
  const q = Math.floor(hash(bi, bj, s.seed + 311) * 4);
  if (i !== 2 * bi + (q & 1) || j !== 2 * bj + (q >> 1) || hash(bi, bj, s.seed + 317) > COFRE.bloc || (i === 0 && j === 0)) return null;
  for (let k = 0; k < 8; k++) {
    const x = (i - 0.34 + 0.68 * hash(i, j, s.seed + 331 + 2 * k)) * SOLAR;
    const y = (j - 0.34 + 0.68 * hash(i, j, s.seed + 332 + 2 * k)) * SOLAR;
    if (L.some((c) => vora(c, x, y).d < 15 || amaga(c, x, y))) continue;
    return { id: `c${i},${j}`, x, y };
  }
  return null;
}

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, heal, blast, zap, forca, stats, atzar
export function troballes(U) {
  const forca = (s) => U.forca(s);
  // Si una troballa que s'ha d'esperar ja pot tornar a passar
  const apunt = (s, id, cd) => {
    if (s.tro.cd[id] > s.t) return false;
    s.tro.cd[id] = s.t + cd;
    return true;
  };
  const diu = (s, id, x, y, o) => s.events.push({ t: 'tro', id, x, y, ...o });

  // L'or: amb la Moneda foradada en surten trossos, que es van guardant
  function or(s, n) {
    if (s.sala) return 0; // a la masmorra dels safirs no n'hi ha
    const T = s.tro;
    T.frac += n * s.st.or;
    const k = Math.floor(T.frac + 1e-6);
    T.frac -= k;
    T.guanyat += k;
    s.gold += k;
    return k;
  }

  // Es queda una troballa
  function agafa(s, id) {
    const T = s.tro;
    if (!T.n[id]) T.ordre.push(id);
    T.n[id] = (T.n[id] || 0) + 1;
    T.total++;
    if (id === 'brasa') s.revives++;
    U.stats(s); // el cor de més del pa ja ve ple
    return T.n[id];
  }

  // Els cofres del camp: qui s'hi acosta amb prou or, l'obre
  function camp(s) {
    if (s.phase !== 'joc') return;
    const h = s.hero;
    const T = s.tro;
    for (const c of s.cofres) {
      if (c.obert) continue;
      const d = hyp(c.x - h.x, c.y - h.y);
      if (d > COFRE.r + 9) c.no = false;
      if (d > COFRE.r || (c.premi && s.t - c.t < COFRE.cau)) continue;
      // El del monstre tranquil: safirs, i res per triar
      if (c.safirs) {
        c.obert = true;
        s.broken.add(c.id);
        s.blaus += c.safirs;
        T.vistos++;
        s.events.push({ t: 'cofre_calma', x: c.x, y: c.y, n: c.safirs });
        continue;
      }
      const p = c.premi ? 0 : preu(s);
      const franc = !c.premi && s.st.franc > 0 && hash(s.seed, 419, T.vistos) < s.st.franc;
      if (!franc && s.gold < p) {
        if (!c.no) s.events.push({ t: 'falta', x: c.x, y: c.y, n: p - s.gold });
        c.no = true;
        continue;
      }
      if (franc) T.francs++;
      else if (c.premi) T.bons++;
      else {
        s.gold -= p;
        T.oberts++;
        T.nMapa++;
      }
      T.vistos++;
      T.cua++;
      c.obert = true;
      s.broken.add(c.id);
      if (T.n.corn) {
        T.corn = s.t + TROBALLES.corn.x(T.n.corn);
        U.stats(s);
        diu(s, 'corn', h.x, h.y);
      }
      s.events.push({ t: 'cofre', x: c.x, y: c.y, preu: franc ? 0 : p, franc, premi: !!c.premi });
      if (franc) diu(s, 'clau', c.x, c.y);
      return;
    }
  }

  // Obre el proper cofre del camp i es queda el que hi ha. Retorna [{ k: 'tro', id, n }]
  function treu(s) {
    const T = s.tro;
    if (T.cua > 0) T.cua--;
    const r = U.atzar(s, 421, T.total);
    const got = [];
    const w = T.bons > 0 ? bones(s) : pesos(s);
    if (T.bons > 0) T.bons--;
    const doble = s.st.doble > 0 && r() < s.st.doble;
    for (let i = 0; i < (doble ? 2 : 1); i++) {
      const id = una(s, r, w);
      T.seca = TROBALLES[id].rar > 1 ? 0 : T.seca + 1;
      got.push({ k: 'tro', id, n: agafa(s, id) });
    }
    if (doble) {
      T.dobles++;
      diu(s, 'doblefons', s.hero.x, s.hero.y);
    }
    return got;
  }

  // ---------- Quan passen ----------

  // Un cop acabat de fer. d: el mal que ha fet
  function fereix(s, e, d, o, crit) {
    const st = s.st;
    const k = o.suau ? 0.25 : o.re ? 0.5 : 1; // el fum, la neu i les reaccions piquen molts cops: hi compten menys
    if (st.neu && !e.dead && e.hp > 0 && s.rnd() < st.neu * k && apunt(s, 'neu', TROBALLES.neu.q.cd)) {
      const q = TROBALLES.neu.q;
      diu(s, 'neu', e.x, e.y);
      U.hurt(s, e, q.dmg * forca(s), { by: 'neu', mena: 'glac', gel: q.T, tro: true });
    }
    if (st.ampolla && s.rnd() < st.ampolla * k && apunt(s, 'ampolla', TROBALLES.ampolla.q.cd)) {
      const q = TROBALLES.ampolla.q;
      const vist = [e.id];
      for (let i = 0; i < q.n; i++) {
        const f = U.closest(s, e.x, e.y, q.far, vist);
        if (!f) break;
        vist.push(f.id);
        if (!i) diu(s, 'ampolla', e.x, e.y);
        s.events.push({ t: 'llampec', m: 'llamp', x0: e.x, y0: e.y, x1: f.x, y1: f.y });
        U.hurt(s, f, q.dmg * forca(s), { by: 'ampolla', mena: 'llamp', tro: true });
      }
    }
    if (crit && s.tro.n.navalla && apunt(s, 'navalla', TROBALLES.navalla.q.cd)) {
      const q = TROBALLES.navalla.q;
      const r = q.r * s.st.area;
      diu(s, 'navalla', e.x, e.y, { r });
      U.near(s, e.x, e.y, r, (f) => {
        if (f !== e) U.hurt(s, f, d * q.part, { by: 'navalla', mena: 'tall', raw: true, tro: true });
      });
    }
  }
  // Si aquest cop és el de la Dalla. Retorna el mal que ha de fer
  function sega(s, e, d, o) {
    const q = TROBALLES.dalla.q;
    if (s.rnd() >= s.st.dalla * (o.suau ? 0.25 : o.re ? 0.5 : 1) || !apunt(s, 'dalla', q.cd)) return d;
    diu(s, 'dalla', e.x, e.y);
    return e.boss || FOES[e.type].elit ? d * q.cap : Math.max(d * q.cap, e.maxHp * 2);
  }

  // Un enemic que ha mort
  function mata(s, e) {
    const T = s.tro;
    const st = s.st;
    if (T.n.calze && ++T.calze >= TROBALLES.calze.x(T.n.calze)) {
      T.calze = 0;
      if (U.heal(s, 1)) diu(s, 'calze', e.x, e.y);
    }
    if (T.n.capsa && ++T.capsa >= TROBALLES.capsa.x(T.n.capsa)) {
      const q = TROBALLES.capsa.q;
      T.capsa = 0;
      if (s.ghosts.filter((g) => g.k === 'anima').length < q.max) s.ghosts.push({ k: 'anima', x: e.x, y: e.y, vx: 0, vy: -30, v: q.v, life: q.T, dmg: q.dmg * forca(s), last: [], by: 'capsa', mena: 'esperit', tro: true, face: 1 });
      diu(s, 'capsa', e.x, e.y);
    }
    if (FOES[e.type].manso) return;
    // L'esclat triga un instant: si n'encén un altre, es veu córrer
    if (st.petard && T.petards.length < 10 && s.rnd() < st.petard) T.petards.push({ x: e.x, y: e.y, t: 0.13 });
    if (st.bolet && s.rnd() < st.bolet) {
      const q = TROBALLES.bolet.q;
      const L = s.pools.filter((p) => p.k === 'bolet');
      if (L.length >= q.max) L[0].life = Math.min(L[0].life, 0.2);
      s.pools.push({ k: 'bolet', x: e.x, y: e.y, r: q.r * s.st.area, dps: q.dps * forca(s), life: q.T, max: q.T, tick: 0, by: 'bolet', mena: 'veri', tro: true, slow: 0 });
      diu(s, 'bolet', e.x, e.y);
    }
  }

  // Han tocat l'heroi
  function rep(s) {
    const T = s.tro;
    if (!T.n.ploma) return;
    T.ploma = s.t + TROBALLES.ploma.x(T.n.ploma);
    diu(s, 'ploma', s.hero.x, s.hero.y);
  }
  // Si esquiva el cop
  function esquiva(s) {
    if (!(s.st.esq > 0) || s.rnd() >= s.st.esq) return false;
    s.hero.inv = 0.45;
    diu(s, s.tro.n.didal ? 'didal' : 'eq_follet', s.hero.x, s.hero.y); // o les botes de follet
    return true;
  }
  const corre = (s) => (s.tro.ploma > s.t ? TROBALLES.ploma.q.v : 1);

  // A cada pas
  function pas(s, dt) {
    const T = s.tro;
    const h = s.hero;
    camp(s);
    if (T.corn && T.corn <= s.t) {
      T.corn = 0;
      U.stats(s);
    }
    if (T.petards.length) {
      const q = TROBALLES.petard.q;
      for (const p of T.petards) {
        if ((p.t -= dt) > 0) continue;
        diu(s, 'petard', p.x, p.y);
        U.blast(s, p.x, p.y, q.r, q.dmg * forca(s), { by: 'petard', mena: 'foc', push: q.push, tro: true });
      }
      T.petards = T.petards.filter((p) => p.t > 0);
    }
    if (T.n.esquella && s.phase === 'joc' && (T.toc += dt) >= TROBALLES.esquella.x(T.n.esquella)) {
      const q = TROBALLES.esquella.q;
      let n = 0;
      U.near(s, h.x, h.y, q.r * s.st.area, () => n++);
      if (n) {
        T.toc = 0;
        diu(s, 'esquella', h.x, h.y);
        U.blast(s, h.x, h.y, q.r, q.dmg * forca(s), { by: 'esquella', mena: 'cop', push: q.push, stun: q.stun, tro: true });
      }
    }
    if (T.n.abrulls) {
      const q = TROBALLES.abrulls.q;
      const last = T.darrer || (T.darrer = [h.x, h.y]);
      if (hyp(h.x - last[0], h.y - last[1]) > q.cada) {
        T.abrulls.push({ x: last[0], y: last[1], t: q.life });
        T.darrer = [h.x, h.y];
        if (T.abrulls.length > TROBALLES.abrulls.x(T.n.abrulls)) T.abrulls.shift();
      }
      let gastats = false;
      for (const a of T.abrulls) {
        a.t -= dt;
        let e = null;
        U.near(s, a.x, a.y, q.r, (f) => !e && !FOES[f.type].fly && !FOES[f.type].manso && !(f.neix > 0) && (e = f));
        if (!e && a.t > 0) continue;
        gastats = a.gone = true;
        if (!e) continue;
        diu(s, 'abrulls', a.x, a.y);
        U.hurt(s, e, q.dmg * forca(s), { by: 'abrulls', slow: 1.2, stun: 0.25, tro: true });
      }
      if (gastats) T.abrulls = T.abrulls.filter((a) => !a.gone);
    }
  }

  return { or, agafa, treu, fereix, sega, mata, rep, esquiva, corre, pas };
}
