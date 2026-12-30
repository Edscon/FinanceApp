// cofres.js — els cofres i les gerres del campament, i les missions del dia. Només dades i regles (sense DOM). Les monedes són a monedes.js.
// Els cofres donen equip i granats, i cada un té la seva clau: jugant no es guanyen mai cofres, sinó la clau d'un cofre concret. Els dos bàsics només
// s'obren amb la clau o, un cop al dia cada un, de franc. Els dos de bons, si no hi ha prou claus, també amb safirs, i pugen de nivell a còpia d'obrir-ne.
// Les gerres només porten fragments d'heroi (vegeu fragments.js), i no tenen clau: es paguen sempre amb safirs.
import { levelAt, lenOf } from './run.js';
import { progress } from './missions.js';
import { guarda, deCofre, LLOC_IDS, PECES } from './equip.js';
import { deGerra } from './fragments.js';
import { mesDe, primerDia } from './passis.js';

// clau: com es diu la seva. safirs: el que costa obrir-lo sense clau; si no n'hi ha, només amb clau.
// granats: de…a. gift: la probabilitat d'una relíquia de sortida, per als rebots. espelma: la d'una espelma blava.
// dia: un cop al dia és de franc. tria: quantes peces ensenya, i se n'endú una. nivells: dona coses més rares com més se n'obren (vegeu PASSOS).
// lloc: es pot demanar de quin lloc del cos ha de ser la peça. gerra: només fragments
export const COFRES = {
  fusta: { name: 'Cofre vell', clau: 'Clau del cofre vell', art: 'bagul_vell', granats: [20, 30], gift: 0, dia: true },
  ferro: { name: 'Calaixera', clau: 'Clau de la calaixera', art: 'bagul_triar', granats: [40, 60], gift: 0.35, dia: true, tria: 5 },
  or: { name: 'Cofre reial', clau: 'Clau del cofre reial', art: 'bagul_rei', granats: [60, 90], gift: 1, espelma: 0.05, safirs: 300, nivells: true },
  ferrer: { name: 'Arca del ferrer', clau: 'Clau de l’arca del ferrer', art: 'bagul_ferrer', granats: [40, 60], gift: 0, espelma: 0.05, safirs: 330, nivells: true, lloc: true },
  fang: { name: 'Gerra de fang', art: 'gerra_fang', gerra: true, safirs: 225 },
  negra: { name: 'Gerra negra', art: 'gerra_negra', gerra: true, safirs: 750 },
  reial: { name: 'Gerra reial', art: 'gerra_reial', gerra: true, safirs: 2500 },
  // Les dues especials: només hi són una part de cada temporada, i són les úniques que porten l'Ofegat i la Filadora
  lligada: { name: 'Gerra lligada', art: 'gerra_lligada', gerra: true, especial: true, safirs: 1000 },
  enfonsada: { name: 'Gerra enfonsada', art: 'gerra_enfonsada', gerra: true, especial: true, safirs: 3000 },
};
export const iconaClau = (id) => `clau_${id}`;
export const COFRE_IDS = Object.keys(COFRES);
export const BASICS = COFRE_IDS.filter((id) => COFRES[id].dia);
export const BONS = COFRE_IDS.filter((id) => COFRES[id].nivells);
export const GERRA_IDS = COFRE_IDS.filter((id) => COFRES[id].gerra && !COFRES[id].especial);
export const ESPECIAL_IDS = COFRE_IDS.filter((id) => COFRES[id].especial);
export const DEU = 10; // els que s'obren de cop, com a molt
export const REBAIXA = 0.9; // el que es paga, en safirs, quan s'obren de deu en deu
export const GIFT_MAX = 3; // relíquies de sortida que es poden guardar

// Les claus que es tenen, save.cofres[id], i les que en donen un premi: { cofres: [ids], cofre } vol dir les claus d'aquests cofres (vegeu monedes.js)
export const claus = (save) => COFRE_IDS.reduce((n, id) => n + (save.cofres[id] || 0), 0);
// Les gerres no en tenen: la d'un desat d'abans de la 0.097 es torna els safirs que val
export function donaClau(save, id, n = 1) {
  if (COFRES[id].gerra) save.safirs += COFRES[id].safirs * n;
  else save.cofres[id] = (save.cofres[id] || 0) + n;
}

// ---------- Les gerres especials ----------

// Cada temporada (dos mesos, vegeu temporada.js) hi són fins al 28 del segon mes. Retorna { hi: si avui hi són, fins: el darrer dia, torna: quan tornen }
export const FINS = 28;
export function especials(dia) {
  const mes = 2 * Math.floor((mesDe(dia) + 1) / 2); // el segon mes de la temporada
  const fins = primerDia(mes) + FINS - 1;
  return { hi: dia <= fins, fins, torna: primerDia(mes + 1) };
}

// ---------- Obrir-ne ----------

// Si avui encara se'n pot obrir un de franc
export const franc = (save, id, dia) => !!COFRES[id].dia && !(save.diari.dia === dia && save.diari.fets[id]);
// Si hi ha cap cofre per obrir ara: amb una clau, el de franc d'avui o una peça per triar
export const perObrir = (save, dia) => !!save.tria || COFRE_IDS.some((id) => save.cofres[id] || franc(save, id, dia));
// Amb què s'obren n cofres ara mateix: { amb: 'clau' o 'safir', val, te: el que se'n té, pot }. Una clau per cofre i, si no n'hi ha prou, safirs
export function preu(save, id, n = 1) {
  const te = save.cofres[id] || 0;
  const { safirs } = COFRES[id];
  if (te >= n || !safirs) return { amb: 'clau', val: n, te, pot: te >= n };
  const val = Math.round(safirs * n * (n >= DEU ? REBAIXA : 1));
  return { amb: 'safir', val, te: save.safirs, pot: save.safirs >= val };
}
function paga(save, id, n) {
  const p = preu(save, id, n);
  if (!p.pot) return null;
  if (p.amb === 'clau') save.cofres[id] -= n;
  else save.safirs -= p.val;
  if (!save.cofres[id]) delete save.cofres[id];
  return p;
}

// ---------- El nivell dels cofres bons ----------
// save.obres = { n: quants se n'han obert, nivell: el que s'ha triat (0: el més alt que es té), sec: { cofre: [quants fa que no en surt cap de cada garantia] },
// tria: el lloc del cos que es demana a l'arca del ferrer (null: a l'atzar, com surt de sèrie) }

// Els que cal obrir per passar de cada nivell al següent. Comú als dos cofres bons
export const PASSOS = [10, 20, 40, 60, 80, 110, 150];
// Com a molt cada n obertures, en surt una d'aquest grau o més
export const GARANTIA = [{ r: 3, n: 10 }, { r: 6, n: 40 }];
export const buitObres = () => ({ n: 0, nivell: 0, sec: {}, tria: null });
export function nivell(save) {
  let k = 1;
  for (let n = save.obres.n; k <= PASSOS.length && n >= PASSOS[k - 1]; k++) n -= PASSOS[k - 1];
  return k;
}
// El que se'n porta del nivell que ve: { nivell, n, de }. Al màxim, de: 0
export function avenc(save) {
  let n = save.obres.n;
  const k = nivell(save);
  for (let i = 0; i < k - 1; i++) n -= PASSOS[i];
  return { nivell: k, n: PASSOS[k - 1] ? n : 0, de: PASSOS[k - 1] || 0 };
}
// A quin nivell s'obren: si no se n'ha triat cap, o el triat encara no es té, el més alt
export const nivellTriat = (save) => (save.obres.nivell > 0 && save.obres.nivell < nivell(save) ? save.obres.nivell : nivell(save));
export function triaNivell(save, k) {
  if (!(k >= 1 && k <= nivell(save))) return false;
  save.obres.nivell = k === nivell(save) ? 0 : k;
  return true;
}
export function triaLloc(save, lloc) {
  if (lloc !== null && !LLOC_IDS.includes(lloc)) return false;
  save.obres.tria = lloc;
  return true;
}
// Quantes obertures falten, com a molt, per a cada garantia d'un cofre
export const falten = (save, id) => GARANTIA.map((g, i) => ({ r: g.r, n: g.n - ((save.obres.sec[id] || [])[i] || 0) }));

function peca(save, id, rnd) {
  const d = COFRES[id];
  if (!d.nivells) return deCofre(id, rnd);
  const p = deCofre('bo', rnd, nivellTriat(save), d.lloc ? save.obres.tria : null);
  const sec = (save.obres.sec[id] = save.obres.sec[id] || GARANTIA.map(() => 0));
  GARANTIA.forEach((g, i) => {
    if (++sec[i] >= g.n) p.r = Math.max(p.r, g.r);
  });
  GARANTIA.forEach((g, i) => {
    if (p.r >= g.r) sec[i] = 0;
  });
  save.obres.n++;
  return p;
}

// Obre n cofres o gerres, i els paga. dia: si es dona, és el de franc d'avui, i no es paga. Retorna null si no es pot, o
// { id, n, granats, gifts, espelmes, equip: [el que torna `guarda`], frags: [el que torna `dona` de fragments.js], puja: el nivell nou del cofre, o 0 }.
// De la calaixera en surt { …, tria: [peces] } i encara no s'ha donat cap peça: s'endú la que digui `tria`
export function obre(save, id, n = 1, { rnd = Math.random, dia = null } = {}) {
  const d = COFRES[id];
  if (!d || (d.tria && save.tria)) return null;
  if (dia != null) {
    if (!franc(save, id, dia)) return null;
    if (save.diari.dia !== dia) save.diari = { dia, fets: {} };
    save.diari.fets[id] = true;
    n = 1;
  } else {
    if (d.tria) n = 1;
    if (!paga(save, id, n)) return null;
  }
  const entre = ([a, b]) => a + Math.floor(rnd() * (b - a + 1));
  const got = { id, n, granats: 0, gifts: 0, espelmes: 0, equip: [], frags: [], puja: 0 };
  const era = nivell(save);
  for (let i = 0; i < n; i++) {
    if (d.gerra) {
      const f = deGerra(save, id, rnd);
      got.granats += f.granats;
      for (const x of f.frags) {
        const ja = got.frags.find((y) => y.id === x.id);
        if (ja) Object.assign(ja, { n: ja.n + x.n, ara: x.ara, calen: x.calen, nou: ja.nou || x.nou });
        else got.frags.push(x);
      }
      continue;
    }
    got.granats += entre(d.granats);
    if (rnd() < d.gift && save.gifts < GIFT_MAX) {
      save.gifts++;
      got.gifts++;
    }
    if (d.espelma && rnd() < d.espelma) {
      save.espelmes++;
      got.espelmes++;
    }
    if (d.tria) got.tria = save.tria = triades(d.tria, rnd);
    else got.equip.push(guarda(save, peca(save, id, rnd)));
  }
  save.granats += got.granats;
  if (nivell(save) > era) got.puja = nivell(save);
  progress(save, { cofre: n, gerra: d.gerra ? n : 0 });
  return got;
}
// Les de la calaixera, totes diferents
function triades(n, rnd) {
  const L = [];
  while (L.length < n) {
    const p = deCofre('ferro', rnd);
    if (L.some((x) => x.m === p.m)) {
      const altres = Object.keys(PECES).filter((m) => !L.some((x) => x.m === m));
      p.m = altres[Math.floor(rnd() * altres.length)];
    }
    L.push(p);
  }
  return L;
}
// S'endú la k-èsima de les que ensenya la calaixera. Retorna el que torna `guarda`, o null
export function tria(save, k) {
  const p = save.tria && save.tria[k];
  if (!p) return null;
  delete save.tria;
  return guarda(save, p);
}

// Caps vençuts en una partida dels rebots
export const bossesOf = (run) => (run.won ? run.zone + 1 : run.zone) + (run.deep && run.won ? 1 : 0);
// Granats que dona: els que s'han trobat, uns quants per cada cap i uns quants més si s'acaba. Com més dificultat, més en dona.
export const granatsOf = (run) => Math.round(((run.granats ?? run.elits ?? 0) + bossesOf(run) * 8 + (run.won ? 8 : 0)) * (1 + levelAt(run.level).premi));
// Els safirs que dona: uns quants per cada sala que es passa, més com més avall; un grapat per cada cap, i un altre si es guanya. Amb més dificultat, més
export const SAFIRS_REBOTS = { sala: [2, 3, 4, 6], cap: [6, 12, 18, 24], guanyar: 40 };
export const passades = (run) => Math.max(0, run.rooms - (run.won ? 0 : 1));
const deZona = (L, zona) => L[Math.min(L.length - 1, zona)];
const mesSafirs = (run, n) => Math.round(n * (1 + levelAt(run.level).premi));
export const safirsSala = (run) => mesSafirs(run, deZona(SAFIRS_REBOTS.sala, run.zone)); // els de la sala on s'és
export function safirsOf(run) {
  let n = run.won ? SAFIRS_REBOTS.guanyar : 0;
  for (let i = 0; i < passades(run); i++) n += deZona(SAFIRS_REBOTS.sala, Math.floor(i / lenOf(run)));
  for (let i = 0; i < bossesOf(run); i++) n += deZona(SAFIRS_REBOTS.cap, i);
  return mesSafirs(run, n);
}
// Les claus que dona: la del cofre vell per cap; l'últim, dues de la calaixera, o una i la del cofre reial si és el primer cop que es venç
export function clausOf(run, first) {
  const n = run.won ? run.zone + 1 : run.zone;
  const out = Array(run.won ? n - 1 : n).fill('fusta');
  if (run.won) out.push(first ? 'or' : 'ferro', 'ferro');
  return out;
}

// Dia (nombre) en l'hora del telèfon
export const dayOf = (date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);

// El que compta per a les missions d'una partida dels rebots (vegeu missions.js)
export const progressOf = (run) => ({ partida: 1, sales: passades(run), enemics: run.kills, elits: run.elits || 0, caps: bossesOf(run), ratxa: run.best });

// Les claus d'ara que valen n de les d'abans
export const vellesClaus = (n) => [...Array(Math.floor(n / 4)).fill('or'), ...Array(n % 4).fill('fusta')];

// Repara la part del desat que és d'aquest fitxer
export function normalizeChests(s, raw) {
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  s.granats = num(raw.granats ?? raw.vidres); // fins a la 0.062 eren vidres
  s.gifts = Math.min(GIFT_MAX, num(raw.gifts));
  for (const id of COFRE_IDS) {
    const n = Math.min(999, num(raw.cofres && raw.cofres[id]));
    if (n) donaClau(s, id, n);
  }
  // Fins a la 0.094, els cofres guanyats es quedaven sencers, i ara en són la clau; i hi havia una sola mena de clau, que els obria tots: el reial en demanava
  // quatre, i el vell, una
  for (const id of vellesClaus(num(raw.claus))) donaClau(s, id);
  // Fins a la 0.085, els cofres també duien fragments d'heroi: els que hi havia per obrir es queden, i els fragments van a part, en safirs per a gerres
  if (!raw.obres && raw.cofres) {
    const de = (id) => s.cofres[id] || 0;
    const [fang, negra] = [de('ferro') + Math.ceil(de('fusta') / 2), de('or')];
    if (fang) donaClau(s, 'fang', fang);
    if (negra) donaClau(s, 'negra', negra);
  }
  const o = raw.obres;
  if (o && typeof o === 'object') {
    s.obres.n = Math.min(9999, num(o.n));
    if (num(o.nivell) < nivell(s)) s.obres.nivell = num(o.nivell);
    if (LLOC_IDS.includes(o.tria)) s.obres.tria = o.tria;
    for (const id of BONS) {
      const L = o.sec && o.sec[id];
      if (Array.isArray(L)) s.obres.sec[id] = GARANTIA.map((g, i) => Math.min(g.n - 1, num(L[i])));
    }
  }
  const d = raw.diari;
  if (d && typeof d === 'object') {
    s.diari.dia = num(d.dia);
    for (const id of BASICS) if (d.fets && d.fets[id] === true) s.diari.fets[id] = true;
  }
  // Les peces de la calaixera que encara s'havien de triar
  if (Array.isArray(raw.tria)) {
    const L = raw.tria.filter((p) => p && PECES[p.m] && Number.isInteger(p.r) && p.r >= 0 && p.r <= 8).map((p) => ({ m: p.m, r: p.r, l: 0 }));
    if (L.length) s.tria = L.slice(0, COFRES.ferro.tria);
  }
}
