// eixam-bot.mjs — un jugador automàtic per a L'Eixam: camina, esquiva, recull, obre cofres, carrega altars, s'atura per fer el molinet, encén fanals i
// passa d'un mapa a l'altre pel portal.
// No veu res que no es vegi a la pantalla, i només canvia d'idea cada tants dècims, com una persona.
import * as X from '../web/js/eixam.js';
import { abast, garrotada, dinsGarrot } from '../web/js/eixam-minicaps.js';
import { SALA, ARTEFACTES, PARELLA, FOES, TRETS, MERCAT, VIATGE, FAR, ESPANTALL, MIRALLERA, FONA, COLADA, BALDUFA } from '../web/js/eixam-dades.js';
import { cami } from '../web/js/eixam-caps.js';
import { clar } from '../web/js/eixam-far.js';
import { vora } from '../web/js/eixam-camp.js';
import { menesDe } from '../web/js/eixam-reaccions.js';
import { TROBALLES, preu, grapat } from '../web/js/eixam-troballes.js';
import { INDRETS } from '../web/js/eixam-indrets.js';

const hyp = (x, y) => Math.sqrt(x * x + y * y); // com a eixam.js: molt més ràpid que Math.hypot
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const SENSE_TRET = !!globalThis.process?.env?.SENSE_TRET; // per comparar: el mateix jugador sense fer servir el tret

// reflexos: cada quants segons torna a decidir. calma: com de lluny vol tenir els enemics. farmeja: segons que es queda amb el portal obert
export function createBot(s, { reflexos = 0.2, calma = 1, farmeja = 20, cami = null } = {}) {
  return { s, reflexos, calma, farmeja, cami, next: 0, inp: { x: 0, y: 0 }, still: 0, tria: triaArtefacte };
}
// Quin dels portals tria: el que li han dit (cami: el que val cada mapa, o null) i, si no, un o l'altre segons la llavor, perquè als viatges de prova hi surti de tot
const porta = ({ s, cami }) => {
  const L = s.portal.portes;
  return cami ? L.reduce((a, p) => ((cami[p.a] ?? 0) > (cami[a.a] ?? 0) ? p : a)) : L[(s.llavor + s.mapa) % L.length];
};
// Si ja vol passar el portal: quan ha farmejat prou o quan va just de vida. El tresor del cap no el fa esperar gaire: si es queda a terra, també hi passa
function marxa(b) {
  const { s } = b;
  if (!X.obertPortal(s) || s.phase !== 'joc') return null;
  const h = s.hero;
  if (s.picks.some((p) => p.k === 'tresor' || p.k === 'ulti') && h.hp > 2 && s.portal.t < b.farmeja + 12) return null;
  return s.portal.t >= b.farmeja || h.hp <= Math.max(3, h.maxHp * 0.45) ? porta(b) : null;
}

export function think(b) {
  const s = b.s;
  if (s.t < b.next) return b.inp;
  b.next = s.t + b.reflexos;
  const h = s.hero;
  const near = s.foes.filter((e) => Math.abs(e.x - h.x - s.mira[0]) < s.view[0] && Math.abs(e.y - h.y - s.mira[1]) < s.view[1]);
  const dist = (e) => hyp(e.x - h.x, e.y - h.y) - e.r - h.r;
  const close = near.filter((e) => dist(e) < 34).length;
  const min = Math.min(99, ...near.map(dist));
  const port = marxa(b);
  const lamp = port ? null : target(s);
  const atLamp = lamp && hyp(lamp.x - h.x, lamp.y - h.y) < X.R.lampR * 0.6;
  const risk = danger(s, h.x, h.y, 0.45);

  // Dins del portal, s'espera que el xucli
  if (port && hyp(port.x - h.x, port.y - h.y) < VIATGE.portal.r * 0.75) return (b.inp = { x: 0, y: 0 });
  // Quan val la pena quedar-se quiet: si el molinet és a punt i n'hi ha uns quants a tocar, o si és a dins d'un fanal
  if (b.still > 0) {
    b.still -= b.reflexos;
    if (risk < 2.6 * b.calma || s.whip) return (b.inp = { x: 0, y: 0 });
    b.still = 0;
  }
  // La Flor tancada només s'obre amb un molinet ben carregat: s'hi acosta caminant i s'atura al seu costat
  const c = s.boss;
  if (c && c.shut > 0 && s.load >= 0.72 && hyp(c.x - h.x, c.y - h.y) < c.r + 26 && !imminent(s, h.x, h.y)) {
    b.still = 0.5;
    return (b.inp = { x: 0, y: 0 });
  }
  if (s.far && alFar(b)) return (b.inp = { x: 0, y: 0 });
  // El tret de l'heroi, fet servir com ho faria qui el coneix
  const fa = SENSE_TRET ? null : tret(b, near, close, min);
  if (fa) return (b.inp = fa);
  const want = s.load > 0.85 && close >= Math.min(4, 1 + X.etapa(s)) && min > 1;
  if (want && !imminent(s, h.x, h.y)) {
    b.still = 0.42; // el que dura el molinet
    return (b.inp = { x: 0, y: 0 });
  }
  // El mercader: si hi ha monedes per gastar i ningú a tocar, s'atura al seu costat
  const m = ganes(s);
  if (m && hyp(m.x - h.x, m.y - h.y) < MERCAT.r * 0.85 && risk < 1.6 && !imminent(s, h.x, h.y)) {
    b.still = 0.25;
    return (b.inp = { x: 0, y: 0 });
  }
  // Un altar o una pedra: quiet a dins del cercle mentre no se li tirin a sobre
  const l = llocDe(s);
  if (l && hyp(l.x - h.x, l.y - h.y) < INDRETS[l.k].r * 0.85 && risk < 1.7 * b.calma && !imminent(s, h.x, h.y)) {
    b.still = 0.2;
    return (b.inp = { x: 0, y: 0 });
  }
  // A la claror del fanal, si hi ha poca gent, espera que vinguin
  if (atLamp && !cofreDe(s, lamp) && !l && risk < 0.5 && !close && !s.gems.some((m) => hyp(m.x - h.x, m.y - h.y) < 80)) return (b.inp = { x: 0, y: 0 });

  const [wx, wy] = wish(s, lamp, port);
  // Si fa estona que se'n vol anar i la gentada no l'hi deixa arribar, cada cop té menys por d'obrir-s'hi pas
  const por = port ? 1 - 0.8 * clamp((s.portal.t - b.farmeja - 12) / 30, 0, 1) : 1;
  let best = null;
  let top = -1e9;
  for (let i = 0; i < 16; i++) {
    const an = (i / 16) * TAU;
    const c = Math.cos(an);
    const g = Math.sin(an);
    let v = 0;
    for (const T of [0.25, 0.55, 0.9]) v -= danger(s, h.x + c * 55 * T, h.y + g * 55 * T, T) * (T < 0.5 ? 1.5 : 1) * por;
    v += wx * c + wy * g;
    v += 0.35 * (c * b.inp.x + g * b.inp.y); // no va fent ziga-zaga perquè sí
    if (v > top) {
      top = v;
      best = { x: c, y: g };
    }
  }
  return (b.inp = best);
}

// Dalt del far, val la pena aturar-se amb el molinet carregat a tocar d'un fanal apagat, que s'encén de cop, o al costat de l'Apagallums mentre n'apaga un
function alFar(b) {
  const { s } = b;
  const h = s.hero;
  const c = s.boss;
  if (s.load < FAR.fuet[1] + 0.02 || !h.walk || imminent(s, h.x, h.y)) return false;
  const apagant = c && (c.st === 'va' || (c.st === 'avis' && (c.next === 'apaga' || c.next === 'totfosc')));
  if (!s.lamps.some((l) => !l.lit && hyp(l.x - h.x, l.y - h.y) < FAR.fuet[0] - 4) && !(apagant && hyp(c.x - h.x, c.y - h.y) < c.r + 24)) return false;
  b.still = 0.45;
  return true;
}
// I la resta del temps: fer venir l'Apagallums a la llum d'un fanal, i tornar a encendre els que ha apagat
function volFar(s, cap) {
  const h = s.hero;
  const c = s.boss;
  const q = (o, p) => hyp(o.x - p.x, o.y - p.y);
  // El més proper, però no el que l'Apagallums té a tocar
  const cost = (l) => q(l, h) + (c ? 110 * clamp(1 - q(l, c) / 75, 0, 1) : 0);
  const fora = s.lamps.filter((l) => !l.lit).sort((a, b) => cost(a) - cost(b))[0];
  if (!c) return fora && cap(fora.x, fora.y, 4);
  const d = q(c, h) || 1;
  const apagant = c.st === 'va' || (c.st === 'avis' && (c.next === 'apaga' || c.next === 'totfosc'));
  if (fora && !(c.daze > 0.8 && d < 70)) {
    const l = q(fora, h);
    cap(fora.x, fora.y, l > FAR.encen[0] * 0.7 ? 6 : 1.5);
    return;
  }
  // Es posa a l'altra banda del fanal encès que ell té més a prop: per arribar-hi, ell ha de passar per la claror
  const enc = s.lamps.filter((l) => l.lit).sort((a, b) => q(a, c) - q(b, c))[0];
  if (enc && !c.clar && !apagant && !(c.daze > 0)) {
    const n = q(enc, c) || 1;
    const x = enc.x + ((enc.x - c.x) / n) * 22;
    const y = enc.y + ((enc.y - c.y) / n) * 22;
    if (hyp(x - h.x, y - h.y) > 8) cap(x, y, 4);
    return;
  }
  // A la llum, o enlluernat: que tot el que porta l'heroi hi arribi
  const vol = c.r + (apagant ? 12 : 22);
  cap(c.x, c.y, 4 * clamp((d - vol) / 12, -1, 1));
}

// El mercader, si val la pena anar-hi: encara no s'hi ha parlat i hi ha monedes per a la cosa més barata
const ganes = (s) => {
  const m = s.mercat && s.mercat.ara;
  return m && m.fora && !m.gen && m.t > 1 && s.gold >= preu(s) * MERCAT.coses.aigua.preu && s.hero.hp > 1 ? m : null;
};
// El cofre del camp més proper que es pot pagar (és el que assenyala la fletxa) o el que ha deixat un enemic fort. Si té un fanal a mig encendre a prop,
// primer l'acaba.
const COFRES = !globalThis.process?.env?.SENSE_COFRES; // per comparar: el mateix jugador sense obrir-ne cap
function cofreDe(s, lamp) {
  if (!COFRES || s.phase !== 'joc' || s.boss) return null;
  const pot = s.gold >= preu(s);
  const h = s.hero;
  if (lamp && lamp.fill > lamp.need * 0.72 && hyp(lamp.x - h.x, lamp.y - h.y) < X.R.lampR * 1.5) return null;
  let c = null;
  let top = 420;
  for (const o of s.cofres) {
    const d = hyp(o.x - h.x, o.y - h.y);
    if (!o.obert && (pot || o.premi) && d < top) [c, top] = [o, d];
  }
  for (const p of s.picks) {
    const d = hyp(p.x - h.x, p.y - h.y);
    if (p.k === 'cofre' && !p.fet && d < top) [c, top] = [p, d];
  }
  return c;
}
// El lloc del camp més proper que li convé: els altars, sempre; la pedra, si va bé de vida i no en té cap dels que ja ha cridat; l'ídol, mai
const LLOCS = !globalThis.process?.env?.SENSE_LLOCS; // per comparar: sense fer-ne servir cap
const IDOLS = !!globalThis.process?.env?.IDOLS; // i tocant els ídols
function llocDe(s) {
  if (!LLOCS || s.phase !== 'joc' || s.boss || s.far) return null;
  const h = s.hero;
  const { L } = s.indrets;
  let bo = null;
  let top = 420;
  for (const l of L) {
    if (l.fet || (l.k === 'idol' && !IDOLS)) continue;
    if (l.k === 'pedra' && (h.hp < h.maxHp * 0.6 || L.some((o) => o.qui))) continue;
    const d = hyp(l.x - h.x, l.y - h.y);
    if (d < top) [bo, top] = [l, d];
  }
  return bo;
}
// El que en tria: totes tres si hi arriba l'or (retorna null); si no, la més rara i, entre iguals, la que ja porta
export function altar(s) {
  if (s.gold >= X.preuTotes(s)) return null;
  const val = (id) => 10 * TROBALLES[id].rar + Math.min(4, s.tro.n[id] || 0);
  return [...X.ofertes(s)].sort((a, b) => val(b) - val(a))[0];
}
// El que hi compra: el segon alè si hi arriba, vida si li'n falta, i després pujar el que porta o quedar-se el que hi lliga
export function mercadeja(s) {
  const m = s.mercat.ara;
  const de = (k) => m.gen.find((o) => o.k === k);
  const mine = new Set(s.slots.flatMap((a) => a.ids));
  const compra = (o) => !!o && X.compra(s, o);
  const n = compra(de('ale'));
  if (s.hero.hp <= s.hero.maxHp * 0.6) compra(de('aigua'));
  compra(de('puja'));
  const o = de('nou');
  if (o && !o.venut && PARELLA[o.id] && mine.has(PARELLA[o.id].amb)) compra(o);
  compra(de('cor'));
  return n;
}

// El que fa el jugador amb el tret del seu heroi. Torna cap on vol anar (o quiet), o null si ara no toca
function tret(b, near, close, min) {
  const s = b.s;
  const h = s.hero;
  const T = s.tret;
  const quiet = { x: 0, y: 0 };
  if (h.type === 'cremallot') {
    // La metxa és a punt i en té uns quants a l'abast que encara no cremen: s'atura un instant i els cala foc
    const q = TRETS.cremallot.q;
    if (!h.walk || T.metxa < q.llarg || min < 2 || imminent(s, h.x, h.y)) return null;
    const r = q.r[T.rang] * 0.92;
    if (near.filter((e) => !(e.crema > 0) && hyp(e.x - h.x, e.y - h.y) < r + e.r).length < 3) return null;
    b.still = 0.25;
    return quiet;
  }
  if (h.type === 'vibria') {
    // Amb el foc a punt (o bufant), s'encara un instant amb la colla més grossa que té a l'abast, si allà no hi ha res d'imminent
    const q = TRETS.vibria.q;
    if ((!T.ale && T.t < q.cd) || h.snare > 0 || min < 8 || imminent(s, h.x, h.y)) return null;
    let best = null;
    let top = T.ale ? 2 : 3;
    for (let i = 0; i < 12; i++) {
      const an = (i / 12) * TAU;
      const [c, g] = [Math.cos(an), Math.sin(an)];
      let n = 0;
      for (const e of near) {
        const [x, y] = [e.x - h.x, e.y - h.y];
        const d = hyp(x, y);
        if (d < q.r * 0.85 && (x * c + y * g) / (d || 1) > 0.9) n += e.boss || FOES[e.type].mini ? 5 : 1;
      }
      if (n > top && danger(s, h.x + c * 9, h.y + g * 9, 0.3) <= danger(s, h.x, h.y, 0.3) + 0.5) [top, best] = [n, { x: c, y: g }];
    }
    return best;
  }
  const aProp = (r) => near.filter((e) => hyp(e.x - h.x, e.y - h.y) < r + e.r).length;
  if (h.type === 'lladre') {
    // Va a recollir el sac que té més a prop, si no s'hi ha de jugar la pell
    let m = null;
    let bd = 80;
    for (const o of T.L) if (hyp(o.x - h.x, o.y - h.y) < bd) [bd, m] = [hyp(o.x - h.x, o.y - h.y), o];
    if (!m || bd < 1 || h.snare > 0) return null;
    const [ux, uy] = [(m.x - h.x) / bd, (m.y - h.y) / bd];
    const pas = Math.min(bd, 24);
    if (danger(s, h.x + ux * pas, h.y + uy * pas, 0.35) > danger(s, h.x, h.y, 0.35) + 0.6) return null;
    return { x: ux, y: uy };
  }
  if ((h.type === 'cervol' && T.n >= TRETS.cervol.q.n[T.rang]) || (h.type === 'timbaler' && T.n > 0 && s.load > 0.6)) {
    // Amb les banyes plenes de llum, o just després del redoble: s'atura un instant
    if (!h.walk || min < 3 || imminent(s, h.x, h.y) || aProp(h.type === 'cervol' ? 110 : 48) < (h.type === 'cervol' ? 2 : 3)) return null;
    b.still = 0.25;
    return quiet;
  }
  if (h.type === 'gargola') {
    // Feta pedra no li fan res: s'hi queda fins que n'arriben més o s'acaba. Amb l'aigua a punt i uns quants a prop, s'atura; val també de refugi
    const q = TRETS.gargola.q;
    if (T.pedra) return T.pedra.t < q.dura ? quiet : null;
    if (T.t < q.cd || !h.walk || aProp(q.prop * s.st.area) < 1 || aProp(q.r * s.st.area) < 4) return null;
    if (imminent(s, h.x, h.y) || min < 1) return null;
    b.still = q.para + 0.1;
    return quiet;
  }
  if (h.type === 'frare') {
    // Si n'hi ha uns quants a l'abast del cercle i cap d'imminent, es planta i el deixa créixer; mentre no li vagi a sobre res, s'hi queda
    const q = TRETS.frare.q;
    if (imminent(s, h.x, h.y) || min < 1.5) return null;
    if (aProp(q.r[T.rang] + (h.walk ? 4 : 16)) < (h.walk ? 4 : 2)) return null;
    b.still = 0.4;
    return quiet;
  }
  if (h.type === 'arna') {
    const q = TRETS.arna.q;
    if (T.vol) return b.inp; // disparada, no canvia de rumb
    if (T.cd > 0 || h.snare > 0) return null;
    const prop = near.filter((e) => hyp(e.x - h.x, e.y - h.y) < q.lluny * 0.9);
    if (!h.walk) {
      // Quieta i a punt: quan arrenqui sortirà disparada i el cop d'ala anirà cap enrere. Tria l'arrencada que escombra
      // més enemics i que la deixa en un lloc tranquil
      if (s.quiet < q.quieta) return prop.length >= 3 ? quiet : null;
      const llarg = X.R.speed * s.pace * q.v * q.T;
      let best = null;
      let top = -1e9;
      let quants = 0;
      for (let i = 0; i < 16; i++) {
        const an = (i / 16) * TAU;
        const c = Math.cos(an);
        const g = Math.sin(an);
        let n = 0;
        for (const e of prop) if (X.segD(e.x, e.y, [h.x, h.y], [h.x - c * q.lluny, h.y - g * q.lluny]) < q.ample + e.r) n++;
        const v = n - danger(s, h.x + c * (llarg + 8), h.y + g * (llarg + 8), 0.4) * 0.8;
        if (v > top) [top, best, quants] = [v, { x: c, y: g }, n];
      }
      return quants >= 2 ? best : null; // si no hi ha ningú per escombrar, arrenca cap on aniria igualment
    }
    // Caminant, a punt i amb una colla a prop: s'atura un instant per tornar a arrencar
    if (prop.length >= 5 && min > 5 && !imminent(s, h.x, h.y)) {
      b.next = s.t + q.quieta + 0.03;
      return quiet;
    }
  }
  return null;
}

function imminent(s, x, y) {
  for (const m of s.marks) if (m.t > 0 && !m.buit && hyp(m.x - x, m.y - y) < m.r + 6) return true;
  for (const g of s.gasos) if (hyp(g.x - x, g.y - y) < g.r + 2) return true;
  for (const g of s.brases) if (!freda(g) && hyp(g.x - x, g.y - y) < g.r + 1) return true;
  for (const e of s.foes) if (e.st === 'metxa' && hyp(e.x - x, e.y - y) < FOES[e.type].esclat[0] + 5) return true;
  for (const e of s.foes) if (e.st === 'balla' && hyp(e.x + e.vx * 0.2 - x, e.y + e.vy * 0.2 - y) < abast(e, FOES[e.type]) + 4) return true;
  for (const w of s.waves) if (!w.buit && Math.abs(hyp(w.x - x, w.y - y) - w.r) < 26 && !X.inGap(w, Math.atan2(y - w.y, x - w.x))) return true;
  for (const b of s.bolts) if (!b.buit) for (const q of [0.15, 0.3, 0.45, 0.6]) if (hyp(b.x + b.vx * q - x, b.y + b.vy * q - y) < 10) return true;
  for (const e of s.foes) if (e.st === 'escombra' && e.wait < 0.5) {
    const g = garrotada(e, FOES[e.type]);
    if (g && dinsGarrot(e, g, x, y, 4)) return true;
  }
  const c = s.boss;
  if (reflex(c, x, y, 0.2, 5)) return true;
  if (perOn(c, x, y, 0.6, 6)) return true;
  if (c && c.mark && hyp(c.mark.x - x, c.mark.y - y) < c.mark.r + 6) return true;
  const a = c && X.anunci(c);
  if (a && a.k > 0.35 && !X.inGap(a, Math.atan2(y - a.y, x - a.x))) return true;
  return false;
}

// Per on passarà el que fa un cap final a la segona meitat: la pista del crani de la Campana (dins i fora s'hi està bé) i el camí de la baldufa
function perOn(c, x, y, T, marge) {
  if (!c) return false;
  if (c.bat && c.bat.f < 2) return Math.abs(hyp(c.x - x, c.y - y) - FONA.l) < FONA.r + marge;
  if (c.st !== 'baldufa') return false;
  const k0 = c.gira.k;
  const k1 = c.wait > BALDUFA.dura ? 1 : Math.min(1, k0 + T / BALDUFA.dura);
  for (let k = k0; k <= k1; k += 0.04) {
    const [a, b] = cami(c, k);
    if (hyp(a - x, b - y) < BALDUFA.r + marge) return true;
  }
  return false;
}
// El ferro que ja s'ha fet escòria no crema
const freda = (g) => g.riu !== undefined && g.life <= COLADA.refreda;

// Si d'aquí a T segons hi haurà un dels reflexos de l'heroi que treu la Mirallera: fan el camí que ell ja ha fet
function reflex(e, x, y, T, marge) {
  if (!e || !e.copies || !e.rastre) return false;
  const { retard, sep, r } = MIRALLERA.reflexos;
  for (let i = 0; i < e.copies.n; i++) {
    const p = e.rastre[Math.min(e.rastre.length - 1, e.rastre.length - 1 - Math.round((retard + i * sep - T) * 60))];
    if (p && hyp(p[0] - x, p[1] - y) < r + marge) return true;
  }
  return false;
}

// Com de perillós és ser en un punt d'aquí a T segons
function danger(s, x, y, T) {
  let v = 0;
  for (const e of s.foes) {
    const d = FOES[e.type];
    if (d.manso || e.sota || (d.mini && e.daze > 0)) continue; // la garsa no fa res, i un minicap rendit, tampoc: no cal apartar-se'n
    const ex = e.x + e.vx * T;
    const ey = e.y + e.vy * T;
    const q = hyp(ex - x, ey - y) - e.r - s.hero.r;
    if (q < 3) v += 5 * (d.dmg || 1);
    else if (q < 26) v += (1 - (q - 3) / 23) ** 2 * 1.5 * (d.dmg || 1);
    if (e.st === 'avis' && e.an != null && d.ai === 'envesteix') {
      const L = d.llarg || 130;
      if (X.segD(x, y, [e.x, e.y], [e.x + Math.cos(e.an) * L, e.y + Math.sin(e.an) * L]) < 6 + (d.elit ? e.r : 3)) v += 5;
    }
    // Els minicaps: els braços del Gegant i on el Drac encén la traca (les queixalades i les espurnes són més avall, amb els cercles i els projectils)
    if (d.mini) {
      const A = abast(e, d);
      const D = hyp(ex - x, ey - y);
      if (A && D < A + 24) v += D < A + 5 ? 8 : (1 - (D - A - 5) / 19) ** 2 * 3;
      if (d.ai === 'traca' && e.st && D < 30) v += 3;
    }
    // Els que s'hi tiren de prop, mentre avisen i mentre hi van
    if (d.ai === 'cop' && (e.st === 'avis' || e.st === 'corre')) {
      const l = d.corre * d.embat + e.r;
      if (X.segD(x, y, [e.x, e.y], [e.x + Math.cos(e.an) * l, e.y + Math.sin(e.an) * l]) < e.r + 6) v += 3.5;
    }
    // El Pantà: l'anell del gripau vell, la picada del mosquit, la tela de l'aranya i el núvol del bolet
    if (e.st === 'avis' && d.ai === 'rauca') {
      const D = hyp(e.x - x, e.y - y);
      if (D > d.anell[0] - 3 && D < d.anell[1] + 3) v += 5 * (d.dmg || 1);
    } else if (e.st === 'avis' && d.ai === 'pica') {
      if (X.segD(x, y, [e.x, e.y], [e.x + Math.cos(e.an) * 95, e.y + Math.sin(e.an) * 95]) < 7) v += 3;
    } else if (e.st === 'avis' && d.ai === 'teixeix') {
      if (hyp(e.tx - x, e.ty - y) < d.tela + 2) v += 2.5;
    }
    if (e.cloud && hyp(e.x - x, e.y - y) < e.cloud + 2) v += 3.5;
    // La Vila Buida: el garrot del Troll (on cau la titella, la maça i la forca són cercles, més avall)
    const g = d.mini && garrotada(e, d);
    if (g && dinsGarrot(e, g, x, y, 6)) v += 8;
    // La Farga: la bomba amb la metxa encesa (si encara hi serà quan peti) i les punxes de l'espinós
    if (e.st === 'metxa') {
      if (e.wait < T + 0.35 && hyp(e.x - x, e.y - y) < d.esclat[0] + 6) v += 7;
    } else if (e.st === 'avis' && d.ai === 'punxes') {
      if (hyp(e.x - x, e.y - y) < d.punxes[1] * d.punxes[2] + e.r + 4) v += 3;
    }
  }
  for (const g of s.brases) if (!freda(g) && hyp(g.x - x, g.y - y) < g.r + 2) v += 5;
  for (const g of s.gasos) if (hyp(g.x - x, g.y - y) < g.r + 3) v += 3.5;
  for (const w of s.webs) if (hyp(w.x - x, w.y - y) < w.r + 2) v += 2;
  if (s.arena && hyp(s.arena.x - x, s.arena.y - y) > s.arena.r - 9) v += 4;
  for (const b of s.bolts) if (!b.buit) for (const q of [T - 0.15, T, T + 0.15]) if (hyp(b.x + b.vx * q - x, b.y + b.vy * q - y) < 10) v += 2.2;
  for (const m of s.marks) if (!m.buit && (m.t > 0 || m.k === 'colada') && hyp(m.x - x, m.y - y) < m.r + 7) v += m.t > 0 ? 6 : 3;
  for (const w of s.waves) {
    if (w.buit) continue;
    const r = w.r + w.v * T;
    if (Math.abs(hyp(w.x - x, w.y - y) - r) < 9 && !X.inGap(w, Math.atan2(y - w.y, x - w.x))) v += 5;
  }
  const c = s.boss;
  if (reflex(c, x, y, T, 7)) v += 6;
  if (perOn(c, x, y, T + 0.9, 7)) v += 7;
  if (c && c.llocs && c.type === 'espantall') c.llocs.forEach((l, i) => (v += i !== c.qui && !l.fora && hyp(l.x - x, l.y - y) < ESPANTALL.amaga.fals + 4 ? 2.5 : 0));
  if (c && c.mark && hyp(c.mark.x - x, c.mark.y - y) < c.mark.r + 9) v += 8;
  // Els anells que la Campana anuncia: ves-te'n a un passadís i queda-t'hi
  const a = c && X.anunci(c);
  if (a && !X.inGap(a, Math.atan2(y - a.y, x - a.x))) v += 1 + 3 * a.k;
  if (s.far) {
    // L'envestida, i les mans que surten a qui és a les fosques
    if (c && c.next === 'carrega' && (c.st === 'avis' || c.st === 'corre') && X.segD(x, y, [c.x, c.y], [c.x + Math.cos(c.an) * 130, c.y + Math.sin(c.an) * 130]) < c.r * 0.72 + 9) v += 8;
    if (c && !clar(s, x, y)) v += s.far.fosc > FAR.mans[c.fase - 1][0] - 0.8 ? 1.4 : 0.5;
    const m = hyp(x, y);
    if (m < FAR.mig + 7) v += 2.4;
  }
  // Les coses del camp no es travessen: millor donar la volta
  for (const o of s.coses) if (!o.trencada && Math.abs(o.cx - x) < 40 && Math.abs(o.cy - y) < 24 && vora(o, x, y).d < 4) v += 2.4;
  return v;
}

// Cap on té ganes d'anar: cuques de llum, cors, cofres i, per damunt de tot, el fanal. Surt un vector.
function wish(s, lamp, port) {
  const h = s.hero;
  let vx = 0;
  let vy = 0;
  const to = (x, y, w) => {
    const d = hyp(x - h.x, y - h.y) || 1;
    const k = w / d / (1 + d / 60);
    vx += (x - h.x) * k;
    vy += (y - h.y) * k;
  };
  for (const m of s.gems) if (!m.on && Math.abs(m.x - h.x) < s.view[0] && Math.abs(m.y - h.y) < s.view[1]) to(m.x, m.y, 0.22 * Math.min(4, m.v));
  const much = hyp(vx, vy);
  if (much > 1.6) {
    vx *= 1.6 / much;
    vy *= 1.6 / much;
  }
  for (const m of s.safirs) if (!m.on && !(m.salta > 0) && Math.abs(m.x - h.x) < s.view[0] && Math.abs(m.y - h.y) < s.view[1]) to(m.x, m.y, 1.5 * m.n);
  for (const o of s.gra.L) if (!(o.salta > 0) && Math.abs(o.x - h.x) < s.view[0] && Math.abs(o.y - h.y) < s.view[1]) to(o.x, o.y, 2 + o.n);
  const hurt = 1 - h.hp / h.maxHp;
  for (const p of s.picks) to(p.x, p.y, p.k === 'cofre' ? 4 : p.k === 'tresor' || p.k === 'ulti' ? 9 : p.k === 'cor' ? 5 * hurt : p.life != null ? 2.5 : 1);
  // El que passa a mitja nit: el cofre que ha caigut (s'enfonsa aviat), el riu de cuques i la garsa quan es posa a terra
  const cap = (x, y, w) => {
    const d = hyp(x - h.x, y - h.y) || 1;
    vx += (w * (x - h.x)) / d;
    vy += (w * (y - h.y)) / d;
  };
  if (port) cap(port.x, port.y, 9);
  // L'Espantall s'ha amagat: triga un moment a veure quin és, i hi va. Dels altres se n'aparta (vegeu `danger`)
  const E = s.boss && s.boss.llocs && s.boss.type === 'espantall' && s.boss.wait < ESPANTALL.amaga.T[1] - 0.7 ? s.boss : null;
  if (E) cap(E.x, E.y, 14);
  // La Geoda: els cristalls d'or de la veta, els que tenen enemics al voltant, i caminar en contra del cant de la goja
  let veta = null;
  for (const v of s.vidres) {
    if (v.or && v.t >= v.T * 0.4) {
      if (!veta || v.id < veta.id) veta = v;
    } else if (!v.or && !v.esb && Math.abs(v.x - h.x) < 70 && Math.abs(v.y - h.y) < 70) {
      let n = 0;
      for (const e of s.foes) if (!e.sota && Math.abs(e.x - v.x) < 28 && Math.abs(e.y - v.y) < 28) n++;
      to(v.x, v.y, Math.min(2.4, 0.3 + n * 0.45));
    }
  }
  if (veta && h.hp > 2) cap(veta.x, veta.y, 6);
  for (const e of s.foes) if (e.st === 'canta' && hyp(e.x - h.x, e.y - h.y) < FOES[e.type].cant.r) cap(2 * h.x - e.x, 2 * h.y - e.y, 3.5);
  // El tresor del cap final, abans que res
  const tresor = !port && s.picks.find((p) => p.k === 'tresor' || p.k === 'ulti');
  if (tresor) cap(tresor.x, tresor.y, 7);
  const mercat = !tresor && ganes(s);
  if (mercat) cap(mercat.x, mercat.y, 6);
  // Un cofre o un lloc, el que tingui més a prop. A dins del cercle s'hi mou com vol, sense sortir-ne
  const lliure = !mercat && !tresor && !port;
  let cofre = lliure && cofreDe(s, lamp);
  const lloc = lliure && llocDe(s);
  if (lloc) {
    const d = hyp(lloc.x - h.x, lloc.y - h.y);
    if (!cofre || d < hyp(cofre.x - h.x, cofre.y - h.y)) {
      cofre = null;
      cap(lloc.x, lloc.y, 7 * Math.min(1, (d / (INDRETS[lloc.k].r * 0.8)) ** 2));
    }
  }
  if (cofre) cap(cofre.x, cofre.y, 7);
  const caigut = s.picks.find((p) => p.fet);
  if (caigut && h.hp > 2) cap(caigut.x, caigut.y, 6);
  let riu = null;
  for (const m of s.gems) if (m.riu && !m.on && (!riu || hyp(m.x - h.x, m.y - h.y) < hyp(riu.x - h.x, riu.y - h.y))) riu = m;
  if (riu) cap(riu.x, riu.y, 4.5);
  const garsa = s.fets.ara && s.fets.ara.id === 'garsa' && s.foes.find((e) => e.id === s.fets.ara.qui && !e.dead);
  if (garsa && h.hp > 2) cap(garsa.x, garsa.y, garsa.st === 'posa' ? 5 : 2.5);
  for (const j of s.jars) if (Math.abs(j.x - h.x) < s.view[0] && Math.abs(j.y - h.y) < s.view[1]) to(j.x, j.y, 0.5 + hurt);
  // La Flor no es mou: és l'heroi qui hi ha d'anar. Tancada, encara més, per obrir-la d'un molinet
  const c = s.boss;
  if (c && FOES[c.type].ai === 'flor') {
    const d = hyp(c.x - h.x, c.y - h.y) || 1;
    const prop = c.r + 16;
    const w = c.shut > 0 ? 7 : 3.2;
    if (d > prop + 6) {
      vx += (w * (c.x - h.x)) / d;
      vy += (w * (c.y - h.y)) / d;
    } else if (c.shut > 0 && s.load < 0.72) {
      // Ja hi és: volta al seu costat fins que el molinet sigui a punt
      vx += (-w * (c.y - h.y)) / d;
      vy += (w * (c.x - h.x)) / d;
    }
  }
  // El Forjador camina a poc a poc: l'heroi no se'n va lluny, que el que porta no hi arribaria. I roent només s'esquerda
  // si una bomba li esclata a tocar: quan n'hi ha, encara s'hi acosta més.
  if (c && FOES[c.type].ai === 'forjador' && c.st !== 'entra') {
    const d = hyp(c.x - h.x, c.y - h.y) || 1;
    const bombes = c.roent && s.foes.some((e) => FOES[e.type].esclat && hyp(e.x - c.x, e.y - c.y) < 120);
    const w = clamp((d - (c.r + (bombes ? 34 : 48))) / 12, bombes ? -1 : 0, 1) * (bombes ? 4 : 3);
    vx += (w * (c.x - h.x)) / d;
    vy += (w * (c.y - h.y)) / d;
  }
  if (s.far) volFar(s, cap);
  if (lamp && !cofre && !lloc) {
    // De lluny hi va de dret; a dins del cercle, s'hi mou com vol sense sortir-ne
    const d = hyp(lamp.x - h.x, lamp.y - h.y) || 1;
    const R = s.sala ? SALA.fanal.r : X.R.lampR;
    const w = d > R * 0.7 ? Math.min(9, 2.6 + (d - R * 0.7) / 45) : (s.sala ? 9 : 2.6) * (d / R) ** 2;
    vx += (w * (lamp.x - h.x)) / d;
    vy += (w * (lamp.y - h.y)) / d;
  }
  return [vx, vy];
}

function target(s) {
  if (s.far) return null;
  const h = s.hero;
  // La masmorra dels safirs: el fanal apagat de més a prop, si encara hi ha temps d'encendre'l
  if (s.sala) return s.sala.F.filter((f) => !f.ple && hyp(f.x - h.x, f.y - h.y) / 50 + (1 - f.t) * SALA.fanal.temps < X.queda(s)).sort((a, b) => hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y))[0] || null;
  const L = s.lamps.filter((l) => !l.lit);
  const full = s.slots.filter((a) => a.lvl < 3).length;
  const w = (l) => hyp(l.x - h.x, l.y - h.y) - (l.prize === 'cofre' && full ? 90 : 0) - (l.prize === 'font' && h.hp < h.maxHp * 0.6 ? 160 : 0);
  return L.sort((a, b) => w(a) - w(b))[0] || null;
}

// Tria com un jugador que sap què fa: puja el que ja porta i busca parelles amb fusió
export function triaArtefacte(s, list) {
  const mine = new Set(s.slots.flatMap((a) => a.ids));
  const arms = s.slots.filter((a) => a.ids.some((id) => ARTEFACTES[id] ? !ARTEFACTES[id].tal : true)).length;
  const menes = new Set(s.slots.flatMap((a) => menesDe(a.ids)));
  const val = (o) => {
    if (o.id === 'cura') return s.hero.hp <= 2 ? 9 : 0.1;
    if (o.id === 'or') return 0.2;
    if (o.id === 'foc') return 1;
    const d = ARTEFACTES[o.id];
    const p = PARELLA[o.id];
    const nou = !mine.has(o.id);
    let v = nou ? 2 : o.mes ? 4 : 3 + o.lvl;
    v += [0, 0.8, 2, 4][o.rar || 0];
    if (p && mine.has(p.amb) && !o.mes) v += 2.5;
    if (nou && d.tal && arms < 2) v -= 1.5;
    if (nou && d.mena && !menes.has(d.mena) && menes.size < 4) v += [0, 3.5, 1.2, 0.6][menes.size]; // una mena més, reaccions noves
    if (o.id === 'cor' && s.hero.hp < s.hero.maxHp * 0.5) v += 1.5;
    return v;
  };
  return [...list].sort((a, b) => val(b) - val(a))[0];
}

// La ulti: quan n'hi ha molts a sobre, quan va just de vida o quan té un de gros a tocar. Dalt del far, només si li toca la llum
export function llanca(b) {
  const s = b.s;
  const Q = s.ulti;
  if (!Q.id || Q.c < 1 || Q.ara || s.phase !== 'joc') return false;
  const h = s.hero;
  const a = (r) => s.foes.filter((e) => !e.dead && !FOES[e.type].manso && hyp(e.x - h.x, e.y - h.y) < r);
  if (s.boss) return s.boss.st !== 'entra' && hyp(s.boss.x - h.x, s.boss.y - h.y) < 120 && (!s.far || !!s.boss.clar);
  if (X.queda(s) > 0 && X.queda(s) < 22) return false; // la guarda per al cap final
  const L = a(115);
  return L.length >= 13 || (h.hp <= 3 && a(60).length >= 3) || (L.length >= 5 && L.some((e) => FOES[e.type].elit));
}
// I, de les que li ofereixen, una a l'atzar: així es proven totes
triaArtefacte.ulti = (s) => {
  const O = X.ofertesUlti(s);
  return O.length ? O[Math.floor(s.rnd() * O.length)].id : null;
};

triaArtefacte.mercat = mercadeja;
triaArtefacte.altar = altar;

// Juga un viatge sencer. mapes: quants mapes en juga, com a molt. sencer: un artefacte que no es fon mai, per veure què fa ell sol. onStep serveix per mirar com va.
export function play(opts = {}, { tria = triaArtefacte, reflexos, calma, farmeja, cami, max = 2400, mapes = 9, onStep, onEvent, sencer = '' } = {}) {
  const s = opts.nit0 ? X.repren(opts.nit0) : X.create(opts); // nit0: una partida desada, per començar-la des d'allà
  const b = createBot(s, { reflexos, calma, farmeja, cami });
  // caps: quan ha vingut i quan ha caigut el de cada mapa. mapes: com ha arribat a cada un
  const log = { ups: [], lamps: [], fus: [], hurt: [], boss: 0, caps: [], mapes: [], fets: [], compres: [], cofres: [], tro: [], llocs: [], ultis: [], caixes: [] };
  const fon = () => {
    // Una a cada fornal, com a la partida: primer les receptes i, si no, dos que no esperin la seva parella
    const F = X.fusions(s).filter((f) => !(sencer && f.ids.includes(sencer))).filter((f) => f.own || !f.ids.some((id) => PARELLA[id] && s.slots.some((a) => a.ids[0] === PARELLA[id].amb)));
    if (!F.length) return;
    X.fuse(s, F[0]);
    log.fus.push([s.t, F[0].own || F[0].ids.join('+')]);
  };
  const raresaQue = (o) => (o.k === 'tro' ? TROBALLES[o.id].rar : o.rar);
  const apunta = (o) => (o.k === 'tro' ? log.tro.push([s.t, o.id, o.n]) : log.ups.push([s.t, o.id, o.lvl]));
  if (opts.fets === false) s.fets.espera = 1e9; // una nit sense res a mitja nit, per comparar
  if (opts.mercat === false) s.mercat.n = 9; // i una sense mercader
  while (!['mort', 'fi', 'prou'].includes(s.phase) && s.t < max && log.mapes.length < mapes) { // «prou»: l'atura qui mira (onStep)
    const inp = think(b);
    X.step(s, llanca(b) ? { ...inp, ulti: true } : inp);
    for (const e of s.events) {
      if (onEvent) onEvent(e, s);
      if (e.t === 'fanal') log.lamps.push(s.t);
      else if (e.t === 'mal') {
        log.hurt.push([s.t, e.from, e.n]);
        const f = log.fets[log.fets.length - 1];
        if (f && f.fi == null) f.cops++;
      } else if (e.t === 'cap') log.caps.push({ mapa: s.mapa, ve: (log.boss = s.t), tm: s.tm, cau: 0 });
      else if (e.t === 'venc') log.caps[log.caps.length - 1].cau = s.t;
      else if (e.t === 'passa' || e.t === 'guanyada') log.mapes[s.mapa] = { t: s.t, tm: s.tm, hp: s.hero.hp, max: s.hero.maxHp, nivell: s.level, or: s.gold, fanals: s.lit, cofres: s.tro.nMapa, morts: s.kills, punts: s.punts };
      else if (e.t === 'ulti_fi') log.ultis.push([s.t, e.id, e.morts]);
      else if (e.t === 'cofre') log.cofres.push([s.t, e.preu]);
      else if (e.t === 'indret') log.llocs.push([s.t, e.k]);
      else if (e.t === 'compra' || e.t === 'venda') log.compres.push([s.t, e.t === 'venda' ? 'ven' : e.k, e.id]);
      else if (e.t === 'fet') log.fets.push({ id: e.id, t: s.t, cops: 0 });
      else if (e.t === 'fet_fi') Object.assign(log.fets[log.fets.length - 1] || {}, { fi: s.t, be: e.be });
    }
    s.events.length = 0;
    if (s.mercat.ara && s.mercat.ara.obre) {
      s.mercat.ara.obre = false;
      mercadeja(s);
    }
    while (s.pending > 0) {
      const o = tria(s, X.offers(s));
      X.take(s, o);
      log.ups.push([s.t, o.id, o.lvl]);
    }
    while (s.chests > 0) {
      s.chests--;
      const got = X.openChest(s);
      log.caixes.push([s.t, 'forts', ...got.map(raresaQue)]);
      got.forEach(apunta);
    }
    while (s.tro.cua > 0) {
      const got = X.obreCofre(s);
      log.caixes.push([s.t, 'camp', ...got.map(raresaQue)]);
      got.forEach(apunta);
    }
    if (s.indrets.tria) for (const o of X.triaAltar(s, altar(s))) apunta(o);
    while (s.ulti.tria > 0) if (!X.triaUlti(s, triaArtefacte.ulti(s))) break;
    while (s.tresors > 0) {
      for (const o of X.obreTresor(s)) apunta(o);
      fon();
      s.fondre = false;
    }
    if (s.forge) {
      const c = X.claim(s);
      for (const o of c.got || []) apunta(o);
      fon();
      s.events.length = 0;
    }
    if (onStep) onStep(s);
  }
  return { s, log };
}
