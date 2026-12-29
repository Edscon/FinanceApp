// cofres.js — els cofres i les gerres del campament, les missions del dia i el regal diari. Només dades i regles (sense DOM). Les monedes són a monedes.js.
// Els cofres donen equip i granats. Les gerres, només fragments d'heroi (vegeu fragments.js). Els que es guanyen jugant s'obren sense pagar res; els
// altres, amb claus o amb safirs. Dos cofres bàsics es poden obrir de franc un cop al dia cada un, i els dos de bons pugen de nivell a còpia d'obrir-ne.
import { rng } from './ink.js';
import { levelAt, dungeonOf, isMine, isWell, stretches } from './run.js';
import { dona } from './monedes.js';
import { guarda, deCofre, LLOC_IDS, PECES } from './equip.js';
import { deGerra } from './fragments.js';

// granats: de…a. gift: la probabilitat d'una relíquia de sortida, per als rebots. espelma: la d'una espelma blava. claus i safirs: el que costa obrir-ne un (sense safirs, només amb clau).
// dia: un cop al dia és de franc. tria: quantes peces ensenya, i se n'endú una. nivells: dona coses més rares com més se n'obren (vegeu PASSOS).
// lloc: la peça és del lloc del cos que es demana. gerra: només fragments
export const COFRES = {
  fusta: { name: 'Cofre vell', art: 'bagul_vell', granats: [20, 30], gift: 0, claus: 1, dia: true },
  ferro: { name: 'Calaixera', art: 'bagul_triar', granats: [40, 60], gift: 0.35, claus: 2, dia: true, tria: 5 },
  or: { name: 'Cofre reial', art: 'bagul_rei', granats: [100, 140], gift: 1, espelma: 0.12, claus: 4, safirs: 300, nivells: true },
  ferrer: { name: 'Arca del ferrer', art: 'bagul_ferrer', granats: [50, 80], gift: 0, espelma: 0.12, claus: 5, safirs: 360, nivells: true, lloc: true },
  fang: { name: 'Gerra de fang', art: 'gerra_fang', gerra: true, claus: 3, safirs: 225 },
  negra: { name: 'Gerra negra', art: 'gerra_negra', gerra: true, claus: 10, safirs: 750 },
  reial: { name: 'Gerra reial', art: 'gerra_reial', gerra: true, safirs: 2500 },
};
export const COFRE_IDS = Object.keys(COFRES);
export const BASICS = COFRE_IDS.filter((id) => COFRES[id].dia);
export const BONS = COFRE_IDS.filter((id) => COFRES[id].nivells);
export const GERRA_IDS = COFRE_IDS.filter((id) => COFRES[id].gerra);
export const DEU = 10; // els que s'obren de cop, com a molt
const REBAIXA = 0.9; // el que es paga, en safirs, quan s'obren de deu en deu
export const GIFT_MAX = 3; // relíquies de sortida que es poden guardar

export const chests = (save) => COFRE_IDS.reduce((n, id) => n + (save.cofres[id] || 0), 0);
export function addChest(save, id, n = 1) {
  save.cofres[id] = (save.cofres[id] || 0) + n;
}

// ---------- Obrir-ne ----------

// Si avui encara se'n pot obrir un de franc
export const franc = (save, id, dia) => !!COFRES[id].dia && !(save.diari.dia === dia && save.diari.fets[id]);
// Si hi ha cap cofre per obrir sense gastar res: dels guanyats, el de franc d'avui o una peça per triar
export const perObrir = (save, dia) => !!save.tria || COFRE_IDS.some((id) => !COFRES[id].gerra && (save.cofres[id] || franc(save, id, dia)));
// Amb què s'obren n cofres ara mateix: { amb: 'seu' (els que s'han guanyat), 'clau' o 'safir', val, te: el que se'n té, pot }.
// Primer es gasten els guanyats, després les claus i, si no arriben, els safirs
export function preu(save, id, n = 1) {
  const d = COFRES[id];
  const seus = save.cofres[id] || 0;
  if (seus >= n) return { amb: 'seu', val: n, te: seus, pot: true };
  const amb = (k, val, te) => ({ amb: k, val, te, pot: te >= val });
  if (d.claus && (!d.safirs || save.claus >= d.claus * n)) return amb('clau', d.claus * n, save.claus);
  return amb('safir', Math.round(d.safirs * n * (n >= DEU ? REBAIXA : 1)), save.safirs);
}
function paga(save, id, n) {
  const p = preu(save, id, n);
  if (!p.pot) return null;
  if (p.amb === 'seu') save.cofres[id] -= n;
  else save[p.amb === 'clau' ? 'claus' : 'safirs'] -= p.val;
  if (!save.cofres[id]) delete save.cofres[id];
  return p;
}

// ---------- El nivell dels cofres bons ----------
// save.obres = { n: quants se n'han obert, nivell: el que s'ha triat (0: el més alt que es té), sec: { cofre: [quants fa que no en surt cap de cada garantia] },
// lloc: el que es demana a l'arca del ferrer }

// Els que cal obrir per passar de cada nivell al següent. Comú als dos cofres bons
export const PASSOS = [10, 20, 40, 60, 80, 110, 150];
// Com a molt cada n obertures, en surt una d'aquest grau o més
export const GARANTIA = [{ r: 3, n: 10 }, { r: 6, n: 40 }];
export const buitObres = () => ({ n: 0, nivell: 0, sec: {}, lloc: LLOC_IDS[0] });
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
  if (!LLOC_IDS.includes(lloc)) return false;
  save.obres.lloc = lloc;
  return true;
}
// Quantes obertures falten, com a molt, per a cada garantia d'un cofre
export const falten = (save, id) => GARANTIA.map((g, i) => ({ r: g.r, n: g.n - ((save.obres.sec[id] || [])[i] || 0) }));

function peca(save, id, rnd) {
  const d = COFRES[id];
  if (!d.nivells) return deCofre(id, rnd);
  const p = deCofre('bo', rnd, nivellTriat(save), d.lloc ? save.obres.lloc : null);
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
  progress(save, { cofre: n });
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

// Caps vençuts en una partida (també els de la Vetlla)
export const bossesOf = (run) => (isMine(run) ? 0 : run.won ? run.zone + 1 : run.zone - (run.from || 0)) + (run.deep && run.won ? 1 : 0);
// Granats que dona una partida dels rebots: els que s'han trobat, uns quants per cada cap i uns quants més si s'acaba. Com més dificultat, més en dona.
export const granatsOf = (run) => Math.round(((run.granats ?? run.elits ?? 0) + bossesOf(run) * 8 + (run.won && !isMine(run) ? 8 : 0)) * (1 + levelAt(run.level).premi + dungeonOf(run).premi));
// Cofres que dona una partida: un de vell per cap; l'últim, una gerra i una calaixera, o un cofre reial si és el primer cop que es venç
// Al Pou, un per tram: cada tres, una gerra; cada cinc, un de reial el primer cop que s'hi arriba (`record`: trams que ja s'havien superat).
export function chestsOf(run, first, record = 0) {
  if (isMine(run)) return [];
  if (isWell(run)) {
    const out = [];
    for (let n = (run.from || 0) + 1; n <= run.zone; n++) out.push(n % 5 === 0 ? (n > record ? 'or' : 'ferro') : n % 3 === 0 ? 'fang' : 'fusta');
    return out;
  }
  const n = run.won ? run.zone + 1 : run.zone;
  const out = Array(run.won ? n - 1 : n).fill('fusta');
  if (run.won) out.push(first ? 'or' : 'ferro', 'fang');
  return out;
}

// ---------- Missions del dia ----------

// A l'Eixam, cada fanal encès compta com una sala.
// key: què compta; max: es queda amb el millor en lloc de sumar; n: el que es demana; when: el mode que cal tenir obert
export const MISSIONS = {
  sales: { text: 'Supera {n} sales o fanals', n: 10, prize: { granats: 20 } },
  enemics: { text: 'Venç {n} enemics', n: 40, prize: { granats: 20 } },
  elits: { text: 'Venç {n} enemics d’elit', n: 3, prize: { granats: 25 } },
  caps: { text: 'Venç {n} caps', n: 2, prize: { claus: 1 } },
  ratxa: { text: 'Fes una ratxa de {n} rebots', n: 6, max: true, prize: { safirs: 10 } },
  cofre: { text: 'Obre {n} cofres o gerres al campament', n: 2, prize: { safirs: 10 } },
  camp: { text: 'Obre {n} cofres del camp a l’Eixam', n: 20, prize: { granats: 20 } },
  altars: { text: 'Omple {n} altars a l’Eixam', n: 5, prize: { claus: 1 } },
  puja: { text: 'Puja un heroi de nivell o fes una millora', n: 1, prize: { granats: 15 } },
  hores: { text: 'Aguanta {n} hores a la Vetlla', n: 4, prize: { claus: 1 }, when: 'vetlla' },
  mina: { text: 'Completa la Mina d’avui', n: 1, prize: { safirs: 15 }, when: 'mina' },
  fusions: { text: 'Fes {n} fusions a l’Eixam', n: 2, prize: { granats: 25 } },
  reaccions: { text: 'Fes {n} reaccions a l’Eixam', n: 400, prize: { torxes: 1 } },
  compres: { text: 'Compra {n} coses al Mercader de l’Eixam', n: 2, prize: { safirs: 10 } },
  tranquils: { text: 'Venç {n} monstres tranquils a l’Eixam', n: 2, prize: { granats: 25 } },
  nivell: { text: 'Arriba al nivell {n} a l’Eixam', n: 20, max: true, prize: { safirs: 10 } },
  trams: { text: 'Supera {n} trams del Pou', n: 2, prize: { claus: 1 }, when: 'pou' },
  portals: { text: 'Travessa {n} portals al viatge al far', n: 2, prize: { granats: 25 }, when: 'far' },
};
export const PER_DAY = 4;
// En acabar-les totes: per això cada dia es poden aconseguir uns quants safirs, toquin les missions que toquin
export const FULL_DAY = { safirs: 20, espelmes: 1, cofre: 'fang' };

// Dia (nombre) en l'hora del telèfon
export const dayOf = (date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);

// Les missions d'un dia: sempre la de les sales i tres més, triades amb el dia com a llavor
export function pickDay(day, open = []) {
  const R = rng(day * 7919 + 13);
  const pool = Object.keys(MISSIONS).filter((id) => id !== 'sales' && (!MISSIONS[id].when || open.includes(MISSIONS[id].when)));
  const out = ['sales'];
  while (out.length < PER_DAY) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  return out;
}
// Posa les missions d'avui si han canviat de dia. `open`: noms dels calabossos i modes oberts
export function refresh(save, day, open = []) {
  if (save.mis.day === day) return false;
  save.mis = { day, ids: pickDay(day, open), n: {}, paid: {}, all: false };
  return true;
}
// Suma avenços: { sales, enemics, elits, caps, ratxa, cofre, puja, hores, trams, mina, fusions, reaccions, compres, camp, altars, portals, tranquils, nivell }
export function progress(save, add) {
  for (const id of save.mis.ids) {
    const m = MISSIONS[id];
    const got = add[id] || 0;
    if (got > 0) save.mis.n[id] = Math.min(m.n, m.max ? Math.max(save.mis.n[id] || 0, got) : (save.mis.n[id] || 0) + got);
  }
}
export const progressOf = (run) => ({ sales: run.rooms - (run.won ? 0 : 1), enemics: run.kills, elits: run.elits || 0, caps: bossesOf(run), ratxa: run.best, hores: run.hours || 0, trams: stretches(run), mina: isMine(run) && run.won ? 1 : 0 });

// ---------- La Mina ----------
// El premi es tria abans d'entrar i es cobra un cop al dia
export const VETES = [{ id: 'granats', prize: { granats: 90 } }, { id: 'claus', prize: { claus: 2 } }, { id: 'cofre', prize: { cofre: 'fang' } }];
export const veta = (save) => VETES.find((v) => v.id === save.mina.pick) || VETES[0];
export const mineDone = (save, day) => save.mina.day === day;
export const missions = (save) =>
  save.mis.ids.map((id) => {
    const m = MISSIONS[id];
    const n = Math.min(m.n, save.mis.n[id] || 0);
    return { id, text: m.text, goal: m.n, n, prize: m.prize, done: n >= m.n, paid: !!save.mis.paid[id] };
  });
// Cobra una missió feta. Retorna el premi, o null
export function claimMission(save, id) {
  const m = missions(save).find((x) => x.id === id);
  if (!m || !m.done || m.paid) return null;
  save.mis.paid[id] = true;
  return dona(save, m.prize);
}
export const allDone = (save) => save.mis.ids.length > 0 && missions(save).every((m) => m.done);
export function claimAll(save) {
  if (save.mis.all || !missions(save).every((m) => m.paid) || !save.mis.ids.length) return null;
  save.mis.all = true;
  return dona(save, FULL_DAY);
}
// Quantes coses es poden cobrar ara mateix
export const pending = (save) => missions(save).filter((m) => m.done && !m.paid).length + (!save.mis.all && save.mis.ids.length && missions(save).every((m) => m.paid) ? 1 : 0);

// ---------- Regal del dia ----------

// Set regals que donen la volta. Saltar-se un dia no fa perdre res: el següent és el que tocava.
export const REGALS = [{ granats: 30 }, { torxes: 2 }, { cofre: 'fang' }, { claus: 1 }, { granats: 60 }, { cofre: 'or' }, { cofre: 'negra' }];
export const giftReady = (save, day) => day > save.regal.day;
export function claimGift(save, day) {
  if (!giftReady(save, day)) return null;
  const i = save.regal.n % REGALS.length;
  save.regal = { day, n: save.regal.n + 1 };
  return dona(save, REGALS[i]);
}

// Repara la part del desat que és d'aquest fitxer
export function normalizeChests(s, raw) {
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  s.granats = num(raw.granats ?? raw.vidres); // fins a la 0.062 eren vidres
  s.gifts = Math.min(GIFT_MAX, num(raw.gifts));
  for (const id of COFRE_IDS) {
    const n = Math.min(999, num(raw.cofres && raw.cofres[id]));
    if (n) s.cofres[id] = n;
  }
  // Fins a la 0.085, els cofres també duien fragments d'heroi: els que hi havia per obrir es queden, i els fragments van a part, en gerres
  if (!raw.obres && raw.cofres) {
    const de = (id) => s.cofres[id] || 0;
    const [fang, negra] = [de('ferro') + Math.ceil(de('fusta') / 2), de('or')];
    if (fang) addChest(s, 'fang', fang);
    if (negra) addChest(s, 'negra', negra);
  }
  const o = raw.obres;
  if (o && typeof o === 'object') {
    s.obres.n = Math.min(9999, num(o.n));
    if (num(o.nivell) < nivell(s)) s.obres.nivell = num(o.nivell);
    if (LLOC_IDS.includes(o.lloc)) s.obres.lloc = o.lloc;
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
  if (raw.regal) s.regal = { day: num(raw.regal.day), n: num(raw.regal.n) };
  const m = raw.mis;
  if (m && Array.isArray(m.ids) && m.ids.length === PER_DAY && m.ids.every((id) => MISSIONS[id])) {
    s.mis = { day: num(m.day), ids: m.ids.slice(), n: {}, paid: {}, all: m.all === true };
    for (const id of m.ids) {
      const n = Math.min(MISSIONS[id].n, num(m.n && m.n[id]));
      if (n) s.mis.n[id] = n;
      if (m.paid && m.paid[id] === true && n >= MISSIONS[id].n) s.mis.paid[id] = true;
    }
  }
}
