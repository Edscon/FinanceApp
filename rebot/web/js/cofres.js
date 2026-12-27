// cofres.js — granats, cofres, missions del dia i regal diari. Només dades i regles (sense DOM).
// Els herois pugen amb els fragments que surten dels cofres (vegeu fragments.js), i no amb cap moneda. Els granats combinen peces d'equip i les espurnes
// compren millores; amb totes dues es poden comprar més cofres.
import { rng } from './ink.js';
import { levelAt, isMine, isWell, stretches } from './run.js';
import { guarda, deCofre } from './equip.js';
import { deCofre as fragsDeCofre } from './fragments.js';

// Què hi ha a cada cofre: granats i espurnes (de…a) i la probabilitat que hi hagi una relíquia de sortida
export const COFRES = {
  fusta: { name: 'Cofre de fusta', granats: [4, 6], sparks: [6, 12], gift: 0 },
  ferro: { name: 'Cofre de ferro', granats: [10, 14], sparks: [18, 30], gift: 0.35 },
  or: { name: 'Cofre d’or', granats: [24, 32], sparks: [55, 80], gift: 1 },
};
// El que costa comprar-ne un al campament
export const PREUS = { fusta: { sparks: 70 }, ferro: { sparks: 200 }, or: { granats: 150 } };
export const COFRE_IDS = Object.keys(COFRES);
export const GIFT_MAX = 3; // relíquies de sortida que es poden guardar

export const chests = (save) => COFRE_IDS.reduce((n, id) => n + (save.cofres[id] || 0), 0);
export function addChest(save, id, n = 1) {
  save.cofres[id] = (save.cofres[id] || 0) + n;
}
// Es pot pagar, un cofre? I comprar-lo: retorna el preu, o null
export const canBuyChest = (save, id) => Object.entries(PREUS[id]).every(([k, n]) => save[k] >= n);
export function buyChest(save, id) {
  if (!PREUS[id] || !canBuyChest(save, id)) return null;
  for (const k in PREUS[id]) save[k] -= PREUS[id][k];
  addChest(save, id);
  return PREUS[id];
}
// Obre un cofre. Retorna { id, frags, granats, sparks, gift, equip }, o null si no n'hi ha cap. frags: els fragments d'heroi (vegeu fragments.js).
// equip: la peça que hi ha a dins i què se n'ha fet (vegeu `guarda`)
export function openChest(save, id, rnd = Math.random) {
  if (!COFRES[id] || !(save.cofres[id] > 0)) return null;
  const d = COFRES[id];
  const pick = ([a, b]) => a + Math.floor(rnd() * (b - a + 1));
  const got = { id, granats: pick(d.granats), sparks: pick(d.sparks), gift: rnd() < d.gift && save.gifts < GIFT_MAX };
  save.cofres[id]--;
  const f = fragsDeCofre(save, id, rnd);
  got.frags = f.frags;
  got.granats += f.granats;
  save.granats += got.granats;
  save.sparks += got.sparks;
  if (got.gift) save.gifts++;
  got.equip = guarda(save, deCofre(id, rnd));
  progress(save, { cofre: 1 });
  return got;
}

// Caps vençuts en una partida (també els de la Vetlla)
export const bossesOf = (run) => (isMine(run) ? 0 : run.won ? run.zone + 1 : run.zone - (run.from || 0)) + (run.deep && run.won ? 1 : 0);
// Granats que dona una partida: els que han deixat els enemics d'elit i uns quants per cada cap. Com més dificultat, més en dona.
export const granatsOf = (run) => Math.round(((run.granats ?? run.elits ?? 0) + bossesOf(run) * 4) * (1 + levelAt(run.level).sparks));
// Cofres que dona una partida: un de fusta per cap; l'últim, de ferro, o d'or si és el primer cop que es venç
// Al Pou, un per tram: cada tres, de ferro; cada cinc, d'or el primer cop que s'hi arriba (`record`: trams que ja s'havien superat).
export function chestsOf(run, first, record = 0) {
  if (isMine(run)) return [];
  if (isWell(run)) {
    const out = [];
    for (let n = (run.from || 0) + 1; n <= run.zone; n++) out.push(n % 5 === 0 ? (n > record ? 'or' : 'ferro') : n % 3 === 0 ? 'ferro' : 'fusta');
    return out;
  }
  const n = run.won ? run.zone + 1 : run.zone;
  const out = Array(run.won ? n - 1 : n).fill('fusta');
  if (run.won) out.push(first ? 'or' : 'ferro');
  return out;
}

// ---------- Missions del dia ----------

// A l'Eixam, cada fanal encès compta com una sala.
// key: què compta; max: es queda amb el millor en lloc de sumar; n: el que es demana; when: el mode que cal tenir obert
export const MISSIONS = {
  sales: { text: 'Supera {n} sales o fanals', n: 10, prize: { granats: 4 } },
  enemics: { text: 'Venç {n} enemics', n: 40, prize: { granats: 4 } },
  elits: { text: 'Venç {n} enemics d’elit', n: 3, prize: { granats: 5 } },
  caps: { text: 'Venç {n} caps', n: 2, prize: { cofre: 'fusta' } },
  ratxa: { text: 'Fes una ratxa de {n} rebots', n: 6, max: true, prize: { sparks: 20 } },
  cofre: { text: 'Obre {n} cofres al campament', n: 2, prize: { sparks: 15 } },
  camp: { text: 'Obre {n} cofres del camp a l’Eixam', n: 20, prize: { granats: 4 } },
  altars: { text: 'Omple {n} altars a l’Eixam', n: 5, prize: { granats: 4 } },
  puja: { text: 'Puja un heroi de nivell o compra una millora', n: 1, prize: { granats: 3 } },
  hores: { text: 'Aguanta {n} hores a la Vetlla', n: 4, prize: { cofre: 'fusta' }, when: 'vetlla' },
  mina: { text: 'Completa la Mina d’avui', n: 1, prize: { sparks: 25 }, when: 'mina' },
  fusions: { text: 'Fes {n} fusions a l’Eixam', n: 2, prize: { granats: 5 } },
  reaccions: { text: 'Fes {n} reaccions a l’Eixam', n: 400, prize: { granats: 4 } },
  compres: { text: 'Compra {n} coses al Mercader de l’Eixam', n: 2, prize: { sparks: 20 } },
  portals: { text: 'Travessa {n} portals a l’Eixam', n: 2, prize: { granats: 5 } },
  nivell: { text: 'Arriba al nivell {n} a l’Eixam', n: 20, max: true, prize: { sparks: 20 } },
  trams: { text: 'Supera {n} trams del Pou', n: 2, prize: { cofre: 'fusta' }, when: 'pou' },
};
export const PER_DAY = 4;
// En acabar-les totes
export const FULL_DAY = { cofre: 'ferro' };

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
// Suma avenços: { sales, enemics, elits, caps, ratxa, cofre, puja, hores, trams, mina, fusions, reaccions, compres, camp, altars, portals, nivell }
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
export const VETES = [{ id: 'granats', prize: { granats: 18 } }, { id: 'espurnes', prize: { sparks: 70 } }, { id: 'cofre', prize: { cofre: 'ferro' } }];
export const veta = (save) => VETES.find((v) => v.id === save.mina.pick) || VETES[0];
export const mineDone = (save, day) => save.mina.day === day;
export const missions = (save) =>
  save.mis.ids.map((id) => {
    const m = MISSIONS[id];
    const n = Math.min(m.n, save.mis.n[id] || 0);
    return { id, text: m.text, goal: m.n, n, prize: m.prize, done: n >= m.n, paid: !!save.mis.paid[id] };
  });
const pay = (save, p) => {
  if (p.granats) save.granats += p.granats;
  if (p.sparks) save.sparks += p.sparks;
  if (p.cofre) addChest(save, p.cofre);
  return p;
};
// Cobra una missió feta. Retorna el premi, o null
export function claimMission(save, id) {
  const m = missions(save).find((x) => x.id === id);
  if (!m || !m.done || m.paid) return null;
  save.mis.paid[id] = true;
  return pay(save, m.prize);
}
export const allDone = (save) => save.mis.ids.length > 0 && missions(save).every((m) => m.done);
export function claimAll(save) {
  if (save.mis.all || !missions(save).every((m) => m.paid) || !save.mis.ids.length) return null;
  save.mis.all = true;
  return pay(save, FULL_DAY);
}
// Quantes coses es poden cobrar ara mateix
export const pending = (save) => missions(save).filter((m) => m.done && !m.paid).length + (!save.mis.all && save.mis.ids.length && missions(save).every((m) => m.paid) ? 1 : 0);

// ---------- Regal del dia ----------

// Set regals que donen la volta. Saltar-se un dia no fa perdre res: el següent és el que tocava.
export const REGALS = [{ granats: 6 }, { sparks: 25 }, { cofre: 'fusta' }, { granats: 10 }, { sparks: 45 }, { cofre: 'ferro' }, { cofre: 'or' }];
export const giftReady = (save, day) => day > save.regal.day;
export function claimGift(save, day) {
  if (!giftReady(save, day)) return null;
  const i = save.regal.n % REGALS.length;
  save.regal = { day, n: save.regal.n + 1 };
  return pay(save, REGALS[i]);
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
