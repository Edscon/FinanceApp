// eixam-minicaps.js — L'Eixam: les regles dels minicaps, un per mapa. Són les figures d'una festa major que fa anys que ningú no fa: el Gegant (al Cementiri),
// la Cucafera (al Pantà) i el Drac (a la Farga). Algú les porta, però no se sap qui. I a la Vila Buida, el Troll, que encara cobra peatge;
// i a la Geoda, el Talp, que va quedar tancat a la mina.
//
// Com els altres enemics forts, deixen un cofre. Però el seu atac té tres temps: avisa (`avis`), fa la seva (`balla`, `queixala`, `traca`, `escombra` o `excava`) i es queda rendit
// una estona (`daze`): ni es mou ni fa mal de tocar, i rep més. Mentre ataca, res no l'atura… tret d'encertar l'heroi: equivocar-se costa un sol cop, i prou
// (`encerta`, a eixam.js, li posa la `serie` a 0, i ja no hi torna). A mitja vida, tots hi posen una mica més de ganes, i criden els seus. I com més tard
// venen, més atacs encadenen abans de rendir-se: el que els fa durs és això, i no la vida que tenen. Els números són a FOES i a MINICAP
// (eixam-dades.js); el que passa surt a s.events; com es veu és a eixam-minicaps-dibuix.js.
import { FOES, MINICAP } from './eixam-dades.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Si ja l'han deixat a mitja vida
export const picat = (e) => e.hp <= e.maxHp / 2;
// Fins on toquen ara mateix els braços del Gegant, o 0
export const abast = (e, d) => (d.ai === 'balla' && (e.st === 'avis' || (e.st === 'balla' && e.serie)) ? d.balla.r : 0);

// El cop de garrot de costat que el Troll està a punt de fer, o null: mig cercle de radi r que va de a0 a a0 + π. k: de 0 a 1, com de prop és
export const garrotada = (e, d) => (e.st === 'escombra' && e.n > 0 ? { r: d.escombra.r, a0: e.an - (e.sentit > 0 ? d.escombra.passa : Math.PI - d.escombra.passa), k: clamp(1 - e.wait / e.tir, 0, 1) } : null);
// Si un punt és a dins d'aquest mig cercle
export const dinsGarrot = (e, g, x, y, marge = 0) => {
  const dx = x - e.x;
  const dy = y - e.y;
  if (hyp(dx, dy) > g.r + marge) return false;
  // El tall és una recta que passa pel Troll: a un costat o a l'altre
  return Math.cos(g.a0) * dy - Math.sin(g.a0) * dx > -marge;
};

export function minicaps({ near, hurt, encerta, aparta, trenca, vora, planta, surten }) {
  const ev = (s, e, t, o) => s.events.push({ t, type: e.type, id: e.id, x: e.x, y: e.y, ...o });

  // S'ha acabat l'avís: comença
  function comenca(s, e, d) {
    e.cadena ??= MINICAP.cadena[Math.min(MINICAP.cadena.length - 1, e.rang || 0)];
    Object.assign(e, { st: d.ai, serie: s.ids++, n: 0, tir: 0, pas: 0 });
    if (d.ai === 'balla') e.wait = d.balla.T * (picat(e) ? 1.25 : 1);
    else if (d.ai === 'queixala') e.wait = 0;
    else if (d.ai === 'excava') Object.assign(e, { n: d.excava.n + (picat(e) ? 1 : 0), wait: d.excava.baixa });
    else if (d.ai === 'escombra') prepara(s, e, d, d.escombra.n + (picat(e) ? 1 : 0), s.rnd() < 0.5 ? -1 : 1);
    else Object.assign(e, { wait: d.traca.cada * (d.traca.n + (picat(e) ? 1 : 0)), gir: s.rnd() * TAU, sentit: s.rnd() < 0.5 ? -1 : 1 });
    ev(s, e, d.ai);
  }
  // Torna a avisar, més curt, i cap a on és ara l'heroi
  function unAltre(s, e, d) {
    const h = s.hero;
    Object.assign(e, { st: 'avis', wait: d.avis * MINICAP.seguit, cap: null, an: Math.atan2(h.y - e.y, h.x - e.x), face: h.x < e.x ? -1 : 1 });
    ev(s, e, 'avis');
  }
  // Ha acabat un atac. Si encara en té un d'encadenat i no ha encertat, hi torna; si no, s'ha quedat sense alè
  function rendit(s, e, d) {
    if (e.serie && e.cadena > 0) {
      e.cadena--;
      if (e.cap) return void Object.assign(e, { st: 'torna', wait: d.queixala.torna }); // primer recull el coll
      return unAltre(s, e, d);
    }
    e.cadena = null;
    Object.assign(e, { st: null, wait: 0, daze: d.rendit, cd: d.rendit + d.cd * (0.85 + 0.3 * s.rnd()) });
    ev(s, e, 'rendit');
  }

  // El Gegant gira amb els braços oberts cap a l'heroi, com una baldufa: corre més que ell, però li costa de canviar de camí. Cada volta s'emporta els que té al
  // voltant, siguin de qui siguin, i les coses del camp.
  function balla(s, e, d, dt) {
    const q = d.balla;
    const h = s.hero;
    e.wait -= dt;
    const falta = Math.atan2(h.y - e.y, h.x - e.x) - e.an;
    e.an += clamp(Math.atan2(Math.sin(falta), Math.cos(falta)), -q.gira * dt, q.gira * dt);
    if ((e.tir -= dt) <= 0) {
      e.tir += q.cada;
      near(s, e.x, e.y, q.r - 4, (o, dx, dy) => {
        const f = FOES[o.type];
        if (o === e || o.boss || f.elit || f.manso) return;
        const D = hyp(dx, dy) || 1;
        hurt(s, o, q.mal * o.hpk, { by: 'ball', raw: true, tro: true, foc: true, kx: ((dx - dy * 0.5) / D) * 130, ky: ((dy + dx * 0.5) / D) * 130 });
      });
      for (const c of s.coses) if (!c.trencada && Math.abs(c.cx - e.x) < 70 && Math.abs(c.cy - e.y) < 70 && vora(c, e.x, e.y).d < q.r * 0.45) trenca(s, c);
      ev(s, e, 'volta', { r: q.r });
    }
    if (e.serie && hyp(h.x - e.x, h.y - e.y) < q.r + h.r * 0.3) {
      e.serie = 0;
      encerta(s, {}, d.dmg, e);
      aparta(s, e);
    }
    if (e.wait <= 0) rendit(s, e, d);
    return 1;
  }

  // La Cucafera estira el coll i mossega unes quantes vegades, cada una allà on anirà l'heroi. L'última es queda clavada al fang.
  // `cap`: on té el cap (la punta del morro) i d'on ve
  function queixala(s, e, d, dt) {
    const q = d.queixala;
    if ((e.wait -= dt) > 0) return 0;
    if (!e.serie || e.n >= q.n + (picat(e) ? 1 : 0)) return rendit(s, e, d), 0;
    const h = s.hero;
    const dx = h.x + h.vx * q.avanca - e.x;
    const dy = h.y + h.vy * q.avanca - e.y;
    const D = hyp(dx, dy) || 1;
    const k = clamp(D, q.prop, q.lluny) / D;
    const de = e.cap || e;
    e.cap = { x0: de.x, y0: de.y, x: e.x + dx * k, y: e.y + dy * k };
    e.face = dx < 0 ? -1 : 1;
    e.n++;
    e.wait = q.cada;
    s.marks.push({ x: e.cap.x, y: e.cap.y, r: q.r, t: 0, T: q.T, dmg: d.dmg, k: 'mos', serie: e.serie, de: e.id });
    return 0;
  }

  // El Drac encén la traca: rotllanes d'espurnes que van a poc a poc, amb un forat que va girant. I per on passa, el terra crema
  function traca(s, e, d, dt) {
    const q = d.traca;
    if (!e.serie) return rendit(s, e, d), 0;
    e.wait -= dt;
    if ((e.tir -= dt) <= 0 && e.wait > 0) {
      e.tir += q.cada;
      const pas = TAU / (q.raig + q.buit);
      for (let i = 0; i < q.raig; i++) {
        const an = e.gir + (i + (q.buit + 1) / 2) * pas;
        const [c, g] = [Math.cos(an), Math.sin(an)];
        s.bolts.push({ k: 'espurna', x: e.x + c * 15, y: e.y - 5 + g * 15, vx: c * q.v, vy: g * q.v, r: 3, life: q.life, dmg: 1, serie: e.serie });
      }
      e.gir += e.sentit * q.gira;
      e.n++;
      ev(s, e, 'salva', { n: e.n });
    }
    if (s.t > e.pas) {
      const [cada, r, life] = q.foc;
      e.pas = s.t + cada;
      s.brases.push({ x: e.x, y: e.y + 2, r, life, max: life });
    }
    if (e.wait <= 0) rendit(s, e, d);
    return 0.6;
  }

  // El Troll escombra amb el garrot, primer d'un costat i després de l'altre: el que té al davant i tot un costat. Se'n surt anant cap a l'altre, o fent-se enrere.
  // I acaba amb un cop de dalt a baix que li deixa el garrot clavat. n: els que queden, comptant aquest
  function prepara(s, e, d, n, sentit) {
    const q = d.escombra;
    const h = s.hero;
    const T = e.pas ? q.T[1] : q.T[0]; // el primer avisa una mica més
    Object.assign(e, { n, sentit, pas: 1, wait: T, tir: T, an: Math.atan2(h.y - e.y, h.x - e.x), face: h.x < e.x ? -1 : 1 });
    ev(s, e, 'aixecagarrot', { sentit });
  }
  function escombra(s, e, d, dt) {
    const q = d.escombra;
    const h = s.hero;
    if ((e.wait -= dt) > 0) return e.n > 0 ? 1 : 0;
    if (e.n <= 0) return rendit(s, e, d), 0;
    const g = garrotada(e, d);
    if (e.serie && dinsGarrot(e, g, h.x, h.y, h.r * 0.3)) {
      e.serie = 0;
      encerta(s, {}, d.dmg, e);
      aparta(s, e);
    }
    near(s, e.x, e.y, q.r, (o, dx, dy) => {
      const f = FOES[o.type];
      if (o === e || o.boss || f.elit || f.manso || !dinsGarrot(e, g, o.x, o.y)) return;
      const D = hyp(dx, dy) || 1;
      hurt(s, o, q.mal * o.hpk, { by: 'garrot', raw: true, tro: true, foc: true, kx: ((dx - dy * 0.6 * e.sentit) / D) * 170, ky: ((dy + dx * 0.6 * e.sentit) / D) * 170 });
    });
    for (const c of s.coses) if (!c.trencada && dinsGarrot(e, g, c.cx, c.cy, -8)) trenca(s, c);
    ev(s, e, 'garrotada', { r: q.r, a0: g.a0, sentit: e.sentit });
    if (!e.serie) return rendit(s, e, d), 0; // ja l'ha encertat: prou
    if (e.n > 1) return prepara(s, e, d, e.n - 1, -e.sentit), 0;
    // L'últim, de dalt a baix, allà on és l'heroi
    const [r, T] = q.cop;
    const dx = h.x - e.x;
    const dy = h.y - e.y;
    const k = Math.min(1, (q.r - 6) / (hyp(dx, dy) || 1));
    Object.assign(e, { n: 0, wait: T, tir: T, face: dx < 0 ? -1 : 1 });
    s.marks.push({ x: e.x + dx * k, y: e.y + dy * k, r, t: 0, T, dmg: d.dmg, k: 'garrot', serie: e.serie, de: e.id });
    return 0;
  }

  // El Talp s'enfonsa, ve per sota terra (es veu la terra que aixeca) i surt de cop sota l'heroi, en un cercle que s'ha vist abans. Deixa cristalls tot al voltant.
  // L'última vegada, es queda encallat a mig sortir. pas: 0, s'enfonsa; 1, ve per sota; 2, és a punt de sortir; 3, ja ha sortit
  function excava(s, e, d, dt) {
    const q = d.excava;
    const h = s.hero;
    e.wait -= dt;
    if (e.pas === 0) {
      if (e.wait <= 0) {
        Object.assign(e, { pas: 1, wait: q.va, sota: true });
        ev(s, e, 'enfonsa_talp');
      }
      return 0;
    }
    if (e.pas === 1) {
      const dx = h.x - e.x;
      const dy = h.y - e.y;
      const D = hyp(dx, dy) || 1;
      if (e.wait > 0 && D > 16) {
        e.x += (dx / D) * q.v * dt;
        e.y += (dy / D) * q.v * dt;
        e.face = dx < 0 ? -1 : 1;
        return 0;
      }
      // Ja és a sota: surt allà on va l'heroi
      const k = Math.min(1, q.lluny / (hyp(dx + h.vx * q.avanca, dy + h.vy * q.avanca) || 1));
      Object.assign(e, { pas: 2, wait: q.T, x0: e.x, y0: e.y, tx: e.x + (dx + h.vx * q.avanca) * k, ty: e.y + (dy + h.vy * q.avanca) * k });
      s.marks.push({ x: e.tx, y: e.ty, r: q.r, t: 0, T: q.T, dmg: d.dmg, k: 'talp', serie: e.serie, de: e.id });
      ev(s, e, 'talp_ve', { x: e.tx, y: e.ty });
      return 0;
    }
    if (e.pas === 2) {
      const k = clamp(1 - e.wait / q.T, 0, 1);
      e.x = e.x0 + (e.tx - e.x0) * Math.min(1, k * 1.6);
      e.y = e.y0 + (e.ty - e.y0) * Math.min(1, k * 1.6);
      if (e.wait > 0) return 0;
      Object.assign(e, { sota: false, pas: 3, wait: q.fora });
      e.n--;
      near(s, e.x, e.y, q.r, (o, dx, dy) => {
        const f = FOES[o.type];
        if (o === e || o.boss || f.elit || f.manso) return;
        const D = hyp(dx, dy) || 1;
        hurt(s, o, q.mal * o.hpk, { by: 'talp', raw: true, tro: true, foc: true, kx: (dx / D) * 160, ky: (dy / D) * 160 });
      });
      for (const c of s.coses) if (!c.trencada && Math.abs(c.cx - e.x) < 70 && Math.abs(c.cy - e.y) < 70 && vora(c, e.x, e.y).d < q.r * 0.6) trenca(s, c);
      for (let i = 0; i < q.vidres; i++) {
        const an = e.ph + (i / q.vidres) * TAU + e.n;
        planta(s, e.x + Math.cos(an) * (q.r + 9), e.y + Math.sin(an) * (q.r + 9), { T: 0.35 + 0.08 * i });
      }
      ev(s, e, 'talp_surt', { r: q.r });
      if (e.n <= 0 || !e.serie) rendit(s, e, d);
      return 0;
    }
    if (e.wait <= 0) Object.assign(e, { pas: 0, wait: q.baixa });
    return 0;
  }

  // A mitja vida brama, i els seus surten de terra tot al voltant de l'heroi. Sempre queda un tros obert, el que l'heroi té més lluny del minicap
  function brama(s, e, d, dt) {
    if ((e.wait -= dt) > 0) return 0;
    const q = MINICAP.crida;
    const h = s.hero;
    const fora = Math.atan2(h.y - e.y, h.x - e.x);
    const n = Math.min(q.n[2], q.n[0] + q.n[1] * (e.rang || 0));
    for (let i = 0; i < n; i++) {
      const an = fora + q.obert / 2 + ((i + 0.5) / n) * (TAU - q.obert);
      surten(s, h.x + Math.cos(an) * q.r, h.y + Math.sin(an) * q.r);
    }
    Object.assign(e, { st: null, wait: 0, cd: Math.min(e.cd, 0.5) });
    ev(s, e, 'criden', { n });
    return 0;
  }

  const FA = { brama, balla, queixala, traca, escombra, excava };
  // El que fa ara mateix. Retorna quina part de la velocitat fa, o null si no fa res de l'altre món: camina, o avisa (i d'això ja se n'encarrega `mind`)
  function pas(s, e, d, dt) {
    if (e.daze > 0) {
      e.daze -= dt;
      if (e.daze <= 0 && e.cap) Object.assign(e, { st: 'torna', wait: d.queixala.torna }); // desclava el cap i el recull
      return 0;
    }
    if (e.st === 'torna') {
      if ((e.wait -= dt) > 0) return 0;
      if (e.cadena != null) unAltre(s, e, d);
      else Object.assign(e, { st: null, cap: null });
      return 0;
    }
    if (e.st == null && !e.two && picat(e)) {
      Object.assign(e, { two: true, st: 'brama', wait: MINICAP.crida.T, face: s.hero.x < e.x ? -1 : 1 });
      ev(s, e, 'brama');
    }
    return FA[e.st] ? FA[e.st](s, e, d, dt) : null;
  }
  // Ho deixa córrer: perquè cau, o perquè s'ha quedat enrere i torna a sortir per davant. Les queixalades que havia marcat ja no hi són
  function plega(s, e) {
    s.marks = s.marks.filter((m) => m.de !== e.id);
    Object.assign(e, { st: null, wait: 0, daze: 0, cap: null, sota: false, cadena: null });
  }

  return { comenca, pas, plega };
}
