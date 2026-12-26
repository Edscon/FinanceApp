// eixam-minicaps.js — L'Eixam: les regles dels minicaps, un per mapa. Són les figures d'una festa major que fa anys que ningú no fa: el Gegant (al Cementiri),
// la Cucafera (al Pantà) i el Drac (a la Farga). Algú les porta, però no se sap qui.
//
// Com els altres enemics forts, deixen un cofre. Però el seu atac té tres temps: avisa (`avis`), fa la seva (`balla`, `queixala` o `traca`) i es queda rendit
// una estona (`daze`): ni es mou ni fa mal de tocar, i rep més. Mentre ataca, res no l'atura… tret d'encertar l'heroi: equivocar-se costa un sol cop, i prou
// (`encerta`, a eixam.js, li posa la `serie` a 0, i ja no hi torna). A mitja vida, tots tres hi posen una mica més de ganes. Els números són a FOES
// (eixam-dades.js); el que passa surt a s.events; com es veu és a eixam-minicaps-dibuix.js.
import { FOES } from './eixam-dades.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Si ja l'han deixat a mitja vida
export const picat = (e) => e.hp <= e.maxHp / 2;
// Fins on toquen ara mateix els braços del Gegant, o 0
export const abast = (e, d) => (d.ai === 'balla' && (e.st === 'avis' || (e.st === 'balla' && e.serie)) ? d.balla.r : 0);

export function minicaps({ near, hurt, encerta, aparta, trenca, vora }) {
  const ev = (s, e, t, o) => s.events.push({ t, type: e.type, id: e.id, x: e.x, y: e.y, ...o });

  // S'ha acabat l'avís: comença
  function comenca(s, e, d) {
    Object.assign(e, { st: d.ai, serie: s.ids++, n: 0, tir: 0, pas: 0 });
    if (d.ai === 'balla') e.wait = d.balla.T * (picat(e) ? 1.25 : 1);
    else if (d.ai === 'queixala') e.wait = 0;
    else Object.assign(e, { wait: d.traca.cada * (d.traca.n + (picat(e) ? 1 : 0)), gir: s.rnd() * TAU, sentit: s.rnd() < 0.5 ? -1 : 1 });
    ev(s, e, d.ai);
  }
  // I s'ha quedat sense alè
  function rendit(s, e, d) {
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

  const FA = { balla, queixala, traca };
  // El que fa ara mateix. Retorna quina part de la velocitat fa, o null si no fa res de l'altre món: camina, o avisa (i d'això ja se n'encarrega `mind`)
  function pas(s, e, d, dt) {
    if (e.daze > 0) {
      e.daze -= dt;
      if (e.daze <= 0 && e.cap) Object.assign(e, { st: 'torna', wait: d.queixala.torna }); // desclava el cap i el recull
      return 0;
    }
    if (e.st === 'torna') {
      if ((e.wait -= dt) <= 0) Object.assign(e, { st: null, cap: null });
      return 0;
    }
    return FA[e.st] ? FA[e.st](s, e, d, dt) : null;
  }
  // Ho deixa córrer: perquè cau, o perquè s'ha quedat enrere i torna a sortir per davant. Les queixalades que havia marcat ja no hi són
  function plega(s, e) {
    s.marks = s.marks.filter((m) => m.de !== e.id);
    Object.assign(e, { st: null, wait: 0, daze: 0, cap: null });
  }

  return { comenca, pas, plega };
}
