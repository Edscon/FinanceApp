// eixam-far.js — L'Eixam: les regles de l'últim mapa. Dalt d'un far apagat no hi ha eixam, ni rellotge, ni cofres: només l'Apagallums i quatre fanals.
//
// Si li toca la claror d'algun fanal, l'Apagallums rep tot el mal; a les fosques, gairebé gens. Per això els va apagant. Un fanal es torna a encendre
// quedant-s'hi al costat una estona o, de cop, aturant-s'hi amb el molinet carregat; i, si ell és a prop, l'esclat de llum l'enlluerna. També se'l pot
// aturar amb un molinet carregat mentre n'apaga un, o fer-lo envestir contra el pilar del mig. A l'heroi tampoc no li convenen les fosques: en surten mans.
// I des de la segona fase, un fanal apagat és d'ell: per torns, i avisant, en surten llums robades cap a l'heroi, fins que es torna a encendre. Tot el que fa té
// sempre per on sortir-ne: ho comprova tools/escapa.mjs.
// Fa quatre fases (FAR.talls), i no se'n salta cap per fort que se li pegui. En canviar de fase ho apaga tot i s'embolcalla de fosca: no li fa mal res fins
// que hi ha uns quants fanals encesos alhora, i llavors la fosca es trenca i es queda estabornit. A l'última, el que l'acaba és la llum: el quart fanal és
// el cop de gràcia. Res no travessa la plataforma de cop: tot es veu venir.
// El que passa surt a s.events; com es veu és a eixam-far-dibuix.js.
import { FOES, NITS, FAR, ENTRADA } from './eixam-dades.js';
import { guanya } from './eixam-indrets.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// foc: el fanal apagat que està a punt de tirar (id, o 0), el que li falta (t), cap on (an) i a quina distància (d); cd: segons fins al següent.
// llum: fins on arriba ara la claror d'un fanal. fosc: quanta estona fa que l'heroi és a les fosques. fi: el que falta perquè s'acabi, un cop vençut.
// enlluerna, atura, xoca, trenca: quants cops se l'ha aturat de cada manera
export const nou = () => ({ llum: FAR.llum[0], fosc: 0, fi: 0, foc: { cd: FAR.robat.primer, id: 0, t: 0, an: 0, d: 0 }, enlluerna: 0, atura: 0, xoca: 0, trenca: 0 });
// Si ja és a l'última fase
export const darrera = (e) => e.fase > FAR.talls.length;
export const encesos = (s) => s.lamps.filter((l) => l.lit).length;
// Si un punt és a la claror d'algun fanal
export const clar = (s, x, y) => s.lamps.some((l) => l.lit && hyp(l.x - x, l.y - y) < s.far.llum);
// De les llistes de FAR amb un número per a cada fase, quin toca. Des de Difícil, va avançat: fa a la primera fase el que hauria de fer a la segona
export const grao = (s, e) => (darrera(e) ? e.fase - 1 : Math.min(FAR.talls.length - 1, e.fase - 1 + FAR.avanca[s.grau]));
// Per quant es multipliquen les seves pauses
export const ritme = (s, e) => FAR.ritme[grao(s, e)] * (1 - FAR.grau * s.grau) * (1 - FAR.pressa[2] * clamp((s.tm - FAR.pressa[0]) / FAR.pressa[1], 0, 1));

// Cap on van les llums d'un fanal: tan obertes que, a la distància on era l'heroi, entre l'una i l'altra s'hi passi
export function ventall(F, n) {
  const { forat, obre } = FAR.robat;
  const g = clamp(forat / Math.max(1, F.d), obre[0], obre[1]);
  return Array.from({ length: n }, (_, i) => F.an + (i - (n - 1) / 2) * g);
}

export function far({ hurt, spawn, pick }) {
  const ev = (s, t, o) => s.events.push({ t, ...o });
  const plataforma = (s) => ({ x: 0, y: 0, r: FAR.r, t: s.t - 9, mig: FAR.mig });

  // El principi: els quatre fanals encesos i l'heroi, a baix de tot. L'Apagallums en sortirà d'aquí a un moment
  function prepara(s) {
    const h = s.hero;
    s.far = nou();
    s.arena = plataforma(s);
    s.lamps = [];
    for (let i = 0; i < FAR.n; i++) {
      const an = ((i + 0.5) / FAR.n) * TAU;
      s.lamps.push({ id: s.ids++, x: Math.cos(an) * FAR.lluny, y: Math.sin(an) * FAR.lluny, prize: null, lit: true, fill: 1, need: 1, near: false, t: s.t - 9 });
    }
    s.clock.ve = true;
    s.clock.boss = FAR.ve;
    [h.x, h.y] = FAR.entra;
    h.dir = -Math.PI / 2;
  }

  // ---------- Els fanals ----------

  function encen(s, l, com) {
    Object.assign(l, { lit: true, fill: 1, t: s.t });
    ev(s, 'encen', { x: l.x, y: l.y, id: l.id, com, n: encesos(s) });
    const e = s.boss;
    if (!e || e.dead || e.st === 'entra' || e.st === 'canvi') return;
    const falten = FAR.n - encesos(s);
    const foc = darrera(e) ? e.hp / (falten + 1) + 1 : e.maxHp * FAR.crema;
    if (e.fase > 2) hurt(s, e, foc, { by: 'fanal', raw: true, ple: true, big: true });
    if (e.dead) return;
    if (e.mantell) {
      if (encesos(s) < e.mantell) return;
      e.mantell = 0;
      atura(s, e, FAR.trenca, 'trenca');
    } else if (hyp(e.x - l.x, e.y - l.y) < s.far.llum) atura(s, e, FAR.enlluerna, 'enlluerna');
  }
  function apaga(s, l) {
    Object.assign(l, { lit: false, fill: 0, t: s.t });
    ev(s, 'apaga', { x: l.x, y: l.y, id: l.id, n: encesos(s) });
  }
  // Els fanals apagats, des de la segona fase, són d'ell. Tiren per torns, mai dos alhora; i si l'heroi l'està encenent, el que tocava ho deixa córrer
  function robat(s, e, dt) {
    const q = FAR.robat;
    const F = s.far.foc || (s.far.foc = nou().foc); // en una partida desada d'abans de la 0.075 no hi és
    const f = grao(s, e);
    const h = s.hero;
    const L = s.lamps.filter((l) => !l.lit);
    if (!q.n[f] || !L.length || e.daze > 0 || e.st === 'canvi') return void Object.assign(F, { id: 0, cd: Math.max(F.cd, q.primer) });
    if (!F.id) {
      if ((F.cd -= dt) > 0) return;
      // El que toca: cap que l'heroi tingui a tocar, i no dos cops seguits el mateix si n'hi ha un altre
      const lluny = L.filter((l) => hyp(l.x - h.x, l.y - h.y) > q.prop);
      const D = lluny.length > 1 ? lluny.filter((l) => l.id !== F.vell) : lluny;
      if (!D.length) return;
      Object.assign(F, { id: D[Math.floor(s.rnd() * D.length)].id, t: q.T });
      ev(s, 'inflama', { id: F.id });
    }
    const l = L.find((o) => o.id === F.id);
    if (!l || l.near) return void Object.assign(F, { id: 0, cd: 0.5 });
    F.t -= dt;
    const d = hyp(h.x - l.x, h.y - l.y);
    if (F.t > q.fixa || !F.d) [F.an, F.d] = [Math.atan2(h.y - l.y, h.x - l.x), d];
    else F.d = Math.min(F.d, d); // cap on apunta ja no canvia; però, si s'hi acosta, s'obren més
    if (F.t > 0) return;
    for (const an of ventall(F, q.n[f])) llum(s, l, an, q.v);
    ev(s, 'escup', { x: l.x, y: l.y, id: l.id });
    Object.assign(F, { id: 0, d: 0, vell: l.id, cd: Math.max(0.3, (q.cada[f] - q.mes * (L.length - 1)) * (1 - FAR.grau * s.grau) - q.T) });
  }
  // El molinet carregat encén de cop el fanal apagat que té més a prop
  function fuet(s, pow) {
    if (!s.far || pow < FAR.fuet[1] || s.phase !== 'joc') return;
    const h = s.hero;
    let l = null;
    let top = FAR.fuet[0];
    for (const o of s.lamps) {
      const q = hyp(o.x - h.x, o.y - h.y);
      if (!o.lit && q < top) [l, top] = [o, q];
    }
    if (l) encen(s, l, 'fuet');
  }

  // ---------- L'Apagallums ----------

  // Es queda aturat t segons, i deixa córrer el que feia. com: 'enlluerna', 'atura', 'xoca' o 'trenca'
  function atura(s, e, t, com) {
    Object.assign(e, { st: null, next: null, left: 0, mark: null, daze: Math.max(e.daze || 0, t) });
    s.far[com]++;
    ev(s, com, { x: e.x, y: e.y });
  }
  // Un molinet carregat l'enxampa apagant un fanal, o a punt d'apagar-los tots
  function esquerda(s, e) {
    if (e.st === 'va' || (e.st === 'avis' && (e.next === 'apaga' || e.next === 'totfosc'))) atura(s, e, FAR.atura, 'atura');
  }
  // El mal que rep de debò. ple: tant li fa si és a les fosques
  function rep(e, d, ple) {
    if (e.st === 'entra' || e.st === 'canvi' || (e.mantell && !ple)) return 0;
    return e.clar || ple ? d : d * FOES[e.type].fosc;
  }
  // Per fort que se li pegui, no se salta cap fase
  const topa = (e, d) => (!darrera(e) ? Math.min(d, Math.max(0, e.hp - e.maxHp * FAR.talls[e.fase - 1])) : d);

  function surt(s, hpk) {
    const h = s.hero;
    // Apareix al costat del fanal més lluny de l'heroi, i és el primer que apagarà
    const l = [...s.lamps].sort((a, b) => hyp(b.x - h.x, b.y - h.y) - hyp(a.x - h.x, a.y - h.y))[0];
    const k = 1 - 30 / FAR.lluny;
    const e = spawn(s, NITS[s.nit].cap, l.x * k, l.y * k, { force: true, hpk });
    Object.assign(e, { st: 'entra', wait: ENTRADA.apagallums.T, left: 1, n: 0, fase: 1, clar: true, face: h.x < l.x * k ? -1 : 1 });
    s.boss = e;
    ev(s, 'cap', { id: e.id, x: e.x, y: e.y, type: e.type });
  }

  function canvia(s, e) {
    const h = s.hero;
    e.fase++;
    Object.assign(e, { st: 'canvi', wait: FAR.canvi, n: 0, two: true, daze: 0, left: 0, next: null, mark: null, mantell: FAR.mantell[e.fase - 1] });
    s.bolts = [];
    s.marks = [];
    s.waves = [];
    // Els cors cauen a prop de l'heroi, cap al mig
    const a0 = Math.atan2(-h.y, -h.x);
    for (let i = 0; i < FAR.cors; i++) {
      const an = a0 + (i - (FAR.cors - 1) / 2) * 1.1;
      const [x, y] = [h.x + Math.cos(an) * 24, h.y + Math.sin(an) * 24];
      const k = Math.max(1, (FAR.mig + 16) / (hyp(x, y) || 1)); // mai a sota del pilar
      pick(s, 'cor', x * k, y * k);
    }
    ev(s, 'fase', { n: e.fase, x: e.x, y: e.y });
  }

  // Es mou cap a un punt, flotant. Dona la volta al pilar i no surt de la plataforma
  function flota(e, x, y, v, dt) {
    const dx = x - e.x;
    const dy = y - e.y;
    const D = hyp(dx, dy) || 1;
    const pas = Math.min(D, v * dt);
    const [x0, y0] = [e.x, e.y];
    e.x += (dx / D) * pas;
    e.y += (dy / D) * pas;
    const lim = FAR.mig + 14;
    const q = hyp(e.x, e.y) || 1;
    if (q < lim) {
      const a = Math.atan2(y0, x0);
      const b = Math.atan2(y, x);
      const g = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      const an = a + Math.sign(g || 1) * Math.min(Math.abs(g), pas / lim);
      e.x = Math.cos(an) * lim;
      e.y = Math.sin(an) * lim;
    } else if (q > FAR.r - 6) {
      e.x *= (FAR.r - 6) / q;
      e.y *= (FAR.r - 6) / q;
    }
    e.vx = (e.x - x0) / dt;
    e.vy = (e.y - y0) / dt;
    if (Math.abs(e.vx) > 2) e.face = e.vx < 0 ? -1 : 1;
  }

  // Una rotllana de llums robades, amb dos forats oposats
  function rotllana(s, e) {
    const q = FAR.corona;
    const f = grao(s, e);
    const mig = q.llums / 2;
    for (let i = 0; i < q.llums; i++) {
      if (i % mig < q.buit[f]) continue;
      const an = e.gir + (i / q.llums) * TAU;
      llum(s, e, an, q.v);
    }
    ev(s, 'corona', { x: e.x, y: e.y });
  }
  const llum = (s, e, an, v) => s.bolts.push({ k: 'llum', x: e.x + Math.cos(an) * 13, y: e.y - 4 + Math.sin(an) * 13, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 3.2, life: 4.6, dmg: 1 });

  function comenca(s, e, next, dx, dy) {
    const h = s.hero;
    const f = grao(s, e);
    const R = ritme(s, e);
    e.next = next;
    if (next === 'apaga') {
      // El que té més a prop; si pot ser, no un que s'acaba d'encendre
      const L = s.lamps.filter((l) => l.lit).sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y));
      const l = L.find((o) => s.t - o.t > FAR.nou) || L[0];
      Object.assign(e, { st: 'va', qui: l.id });
      ev(s, 'vaapagar', { x: l.x, y: l.y, id: l.id });
    } else if (next === 'con') {
      const q = FAR.con;
      for (let i = 0; i < q.n[f]; i++) s.marks.push({ x: h.x, y: h.y, r: q.r, t: -0.25 - i * q.cada, T: q.T, dmg: 2, k: 'con', segueix: q.segueix });
      Object.assign(e, { st: null, did: s.t + 0.3, wait: (0.8 + q.n[f] * q.cada) * Math.max(0.8, R) });
    } else if (next === 'ombres') {
      const q = FAR.ombres;
      for (let i = 0; i < q.n; i++) s.marks.push({ x: h.x, y: h.y, r: q.r, t: -0.2 - i * q.cada, T: q.T, dmg: 1, k: 'ma', segueix: 0.04 });
      Object.assign(e, { st: null, did: s.t + 0.3, wait: q.n * q.cada * R * (1 - FAR.alhora[f]) });
    } else if (next === 'marea') {
      const q = FAR.marea;
      // El primer forat no queda mai a l'altra banda de l'heroi, i el segon cercle ve prou separat per anar de l'un a l'altre
      let g = Math.atan2(h.y, h.x) + (s.rnd() - 0.5) * 2 * q.prop;
      for (let i = 0; i < q.n[f]; i++) {
        s.waves.push({ k: 'marea', x: 0, y: 0, r: FAR.r + 10 + i * q.cada, v: q.v, min: FAR.mig + 4, max: 1e9, gap: g, w: q.buit, dmg: 1 });
        g += (s.rnd() < 0.5 ? -1 : 1) * (q.gir[0] + q.gir[1] * s.rnd());
      }
      Object.assign(e, { st: null, did: s.t + 0.3, wait: (1.6 + q.n[f] * 0.9) * R * (1 - FAR.alhora[f]) });
    } else {
      const espera = { corona: 0.75, gira: 0.8, carrega: FAR.carrega.T, totfosc: FAR.totfosc }[next];
      Object.assign(e, { st: 'avis', wait: espera });
      if (next === 'carrega') {
        e.an = Math.atan2(dy, dx);
        e.left = e.left > 0 ? e.left : FAR.carrega.n[f];
      } else if (next === 'corona') {
        e.left = FAR.corona.n[f];
        e.gir = s.rnd() * TAU;
      }
    }
    ev(s, 'capfa', { what: next });
  }

  // Ha acabat d'avisar: fa el que anava a fer
  function fa(s, e, dx, dy) {
    const R = ritme(s, e);
    e.did = s.t;
    if (e.next === 'apaga') {
      const l = s.lamps.find((o) => o.id === e.qui);
      if (l && l.lit) apaga(s, l);
      Object.assign(e, { st: null, wait: 0.7 * R });
    } else if (e.next === 'totfosc') {
      for (const l of s.lamps) if (l.lit) apaga(s, l);
      ev(s, 'totfosc', { x: e.x, y: e.y });
      Object.assign(e, { st: null, wait: 1.2 * R });
    } else if (e.next === 'corona') {
      rotllana(s, e);
      e.gir += (s.rnd() < 0.5 ? -1 : 1) * (FAR.corona.gir[0] + FAR.corona.gir[1] * s.rnd());
      e.left--;
      if (e.left > 0) e.wait = FAR.corona.cada;
      else Object.assign(e, { st: null, wait: 1.5 * R });
    } else if (e.next === 'gira') Object.assign(e, { st: 'gira', wait: FAR.gira.dura, tir: 0, gir: Math.atan2(dy, dx) + 0.8, sentit: s.rnd() < 0.5 ? -1 : 1, left: 1 });
    else Object.assign(e, { st: 'corre', wait: FAR.carrega.dura });
  }

  function cap(s, e, d, dx, dy, D, dt) {
    const h = s.hero;
    e.clar = !e.mantell && clar(s, e.x, e.y);
    e.vx = e.vy = e.kx = e.ky = 0;
    e.wait -= dt;
    if (e.st === 'entra') {
      if (e.left > 0 && e.wait <= ENTRADA.apagallums.cop) {
        e.left = 0;
        ev(s, 'imposa', { id: e.id, x: e.x, y: e.y, type: e.type });
      }
      if (e.wait <= 0) Object.assign(e, { st: null, wait: 0.1 });
      return;
    }
    if (e.st === 'canvi') {
      if (e.wait > 0) return;
      Object.assign(e, { st: null, wait: 0.6 });
      for (const l of s.lamps) if (l.lit) apaga(s, l);
      ev(s, 'totfosc', { x: e.x, y: e.y });
      return;
    }
    if (!darrera(e) && e.hp <= e.maxHp * FAR.talls[e.fase - 1] + 1e-6 * e.maxHp) return canvia(s, e);
    const R = ritme(s, e);
    const f = grao(s, e);
    if (e.daze > 0) {
      e.daze -= dt;
      if (e.daze <= 0) e.wait = 0.7 * R;
      return;
    }
    if (e.st === 'va') {
      const l = s.lamps.find((o) => o.id === e.qui);
      if (!l || !l.lit) {
        Object.assign(e, { st: null, wait: 0.3 });
        return;
      }
      // S'hi posa al costat de dins, perquè se'l vegi
      const k = 1 - 24 / FAR.lluny;
      flota(e, l.x * k, l.y * k, FAR.va, dt);
      if (hyp(l.x * k - e.x, l.y * k - e.y) > 1) return;
      Object.assign(e, { st: 'avis', next: 'apaga', wait: FAR.apaga, face: l.x < e.x ? -1 : 1 });
      ev(s, 'apagara', { x: l.x, y: l.y, id: l.id });
      return;
    }
    if (e.st === 'avis') {
      if (e.next === 'carrega' && e.wait > FAR.carrega.fixa) e.an = Math.atan2(dy, dx); // apunta fins a l'últim moment, i llavors ja no
      if (e.next === 'carrega') e.face = Math.cos(e.an) < 0 ? -1 : 1;
      if (e.wait <= 0) fa(s, e, dx, dy);
      return;
    }
    if (e.st === 'gira') {
      const q = FAR.gira;
      if (e.left && e.wait < q.dura / 2) {
        // A mig fer s'atura un instant i canvia de sentit
        Object.assign(e, { left: 0, sentit: -e.sentit, tir: 0.45 });
        ev(s, 'torna', { x: e.x, y: e.y });
      }
      e.did = s.t;
      e.tir -= dt;
      while (e.tir <= 0) {
        e.tir += q.cada;
        e.gir += q.gir * e.sentit;
        for (let i = 0; i < q.bracos[f]; i++) llum(s, e, e.gir + (i / q.bracos[f]) * TAU, q.v);
        ev(s, 'llumeta', { x: e.x, y: e.y });
      }
      if (e.wait <= 0) Object.assign(e, { st: null, wait: 1.5 * R });
      return;
    }
    if (e.st === 'corre') {
      const q = FAR.carrega;
      e.vx = Math.cos(e.an) * q.v;
      e.vy = Math.sin(e.an) * q.v;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      const m = hyp(e.x, e.y);
      if (m < FAR.mig + 10) {
        // S'ha clavat contra el pilar
        const an = Math.atan2(e.y - e.vy * dt, e.x - e.vx * dt);
        e.x = Math.cos(an) * (FAR.mig + 12);
        e.y = Math.sin(an) * (FAR.mig + 12);
        return atura(s, e, FAR.xoca, 'xoca');
      }
      const vora = m > FAR.r - 8;
      if (vora) (e.x *= (FAR.r - 8) / m), (e.y *= (FAR.r - 8) / m);
      if (e.wait > 0 && !vora) return;
      if (--e.left > 0) return comenca(s, e, 'carrega', h.x - e.x, h.y - e.y);
      Object.assign(e, { st: null, wait: 1.3 * R });
      return;
    }
    // Entre una cosa i l'altra, s'acosta: com més lluny és l'heroi, més de pressa
    flota(e, h.x, h.y, D > e.r ? d.spd * (1.15 - 0.15 * R) * clamp((D - 40) / 40, 0.7, 2.3) : 0, dt);
    if (e.wait > 0) return;
    const P = FAR.plans[e.fase - 1];
    const apagaria = (w) => w === 'apaga' || w === 'totfosc';
    let next = P[e.n++ % P.length];
    while (e.mantell && apagaria(next)) next = P[e.n++ % P.length]; // embolcallat, no se n'ocupa
    if (apagaria(next) && !encesos(s)) next = 'corona';
    comenca(s, e, next, dx, dy);
  }

  // Ha caigut: tots els fanals s'encenen i el far també. Ja no pot passar res dolent
  function venc(s, e) {
    s.phase = 'alba';
    s.far.fi = FAR.alba;
    s.arena = plataforma(s);
    s.bolts = [];
    s.marks = [];
    s.waves = [];
    for (const l of s.lamps) if (!l.lit) Object.assign(l, { lit: true, fill: 1, t: s.t });
    guanya(s, Math.max(0, FAR.punts[0] - s.tm) * FAR.punts[1]);
    ev(s, 'venc', { x: e.x, y: e.y, type: e.type, n: s.vencuts.length, far: true });
  }

  // ---------- A cada pas ----------

  function pas(s, dt, hpk) {
    const F = s.far;
    const h = s.hero;
    if (s.phase === 'alba') {
      if ((F.fi -= dt) > 0) return;
      s.phase = 'fi';
      ev(s, 'guanyada', {});
      return;
    }
    if (s.phase !== 'joc') return;
    F.llum = FAR.llum[0] + (FAR.llum[1] - FAR.llum[0]) * clamp(s.tm / FAR.minva, 0, 1);
    if (s.clock.boss > 0 && (s.clock.boss -= dt) <= 0) surt(s, hpk);
    for (const l of s.lamps) {
      const q = hyp(l.x - h.x, l.y - h.y);
      l.near = !l.lit && q < FAR.encen[0];
      if (l.lit) continue;
      l.fill = clamp(l.fill + (l.near ? dt / FAR.encen[1] : -0.25 * dt), 0, 1);
      if (l.fill >= 1) encen(s, l, 'peu');
    }
    const e = s.boss;
    if (e && !e.dead) robat(s, e, dt);
    // A les fosques, de terra en surten mans que busquen l'heroi
    if (!e || e.dead || e.st === 'entra' || e.st === 'canvi' || clar(s, h.x, h.y)) F.fosc = Math.max(0, F.fosc - 3 * dt);
    else {
      F.fosc += dt;
      const [primera, cada] = FAR.mans[grao(s, e)];
      if (F.fosc > primera) {
        F.fosc -= cada;
        s.marks.push({ x: h.x, y: h.y, r: FAR.ombres.r, t: 0, T: FAR.ombres.T, dmg: 1, k: 'ma', segueix: 0.04 });
        ev(s, 'mans', { x: h.x, y: h.y });
      }
    }
  }

  return { prepara, pas, cap, venc, fuet, esquerda, rep, topa, encen, apaga };
}
