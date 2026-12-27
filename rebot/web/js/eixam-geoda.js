// eixam-geoda.js — L'Eixam: les regles de la Geoda, una mina de sota la muntanya on els cristalls tornen a créixer.
//
// El que la fa diferent són els cristalls (`s.vidres`): broten sols, o en planten els enemics, i s'estan a terra fins que algú els trenca. L'heroi ho fa passant-hi
// per sobre o tocant-los amb un artefacte: el vidre s'emporta els enemics del voltant i fa petar els cristalls del costat. Són del jugador… tret que un Diapasó els
// faci cantar: llavors es tornen rosa, i en un moment peten contra tothom.
// Aquí també hi ha els enemics que hi tenen un atac propi (el Reflex, el Sembrador, el Diapasó, la Goja i el Marquès del Mirall) i el cap final, la Mirallera. Cap
// no ataca amb un raig. Els números són a FOES, a CRISTALLS i a MIRALLERA (eixam-dades.js); el que passa surt a s.events; com es veu és a eixam-geoda-dibuix.js.
// El Talp, com els altres minicaps, és a eixam-minicaps.js.
import { FOES, CRISTALLS, MIRALLERA } from './eixam-dades.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Els que ataquen d'una manera que només es veu aquí
export const DAQUI = new Set(['sembra', 'canta', 'vibra', 'ventall']);
// Si un cristall ja ha acabat de créixer
export const crescut = (v) => v.t >= v.T;
// On és ara mateix cada reflex de l'heroi que ha tret la Mirallera: [[x, y, fins a quin punt s'ha format (0..1)], …]. Repeteixen el camí que ha fet, amb retard
export function copies(e) {
  if (!e || !e.copies || !e.rastre) return [];
  const { retard, sep, forma } = MIRALLERA.reflexos;
  const L = e.rastre;
  const o = [];
  for (let i = 0; i < e.copies.n; i++) {
    const p = L[L.length - 1 - Math.round((retard + i * sep) * 60)];
    if (p) o.push([p[0], p[1], clamp(e.copies.t / forma, 0, 1)]);
  }
  return o;
}

export function geoda({ near, hurt, hitHero, encerta, seen, trenca, vora, gem, pick, espai }) {
  const ev = (s, t, x, y, o) => s.events.push({ t, x, y, ...o });
  const marca = (s, x, y, r, T, k, o) => s.marks.push({ x, y, r, t: 0, T, dmg: 1, k, ...o });

  // ---------- Els cristalls ----------

  // En planta un. or: dels de la veta (1, petit; 2, la geoda grossa del final). T: el que triga a créixer
  function planta(s, x, y, { T = CRISTALLS.creix, life = CRISTALLS.life, or = 0 } = {}) {
    if (!or) {
      if (s.vidres.length >= CRISTALLS.max) s.vidres.shift();
      if (s.vidres.some((v) => hyp(v.x - x, v.y - y) < 9)) return null;
    }
    const v = { id: s.ids++, x, y, t: 0, T, life, or, rosa: 0, esb: 0 };
    s.vidres.push(v);
    return v;
  }
  // I peta: el vidre pica els enemics del voltant, i els cristalls que té a tocar també peten, un instant després
  function peta(s, v) {
    if (v.gone) return;
    v.gone = true;
    const q = CRISTALLS;
    const r = v.or === 2 ? q.r * 2 : q.r;
    if (v.rosa) s.marks = s.marks.filter((m) => m.vidre !== v.id);
    near(s, v.x, v.y, r, (o, dx, dy) => {
      if (o.boss) return;
      const D = hyp(dx, dy) || 1;
      hurt(s, o, q.mal * o.hpk, { by: 'vidre', raw: true, tro: true, foc: true, kx: (dx / D) * 90, ky: (dy / D) * 90 });
    });
    const B = s.boss;
    if (B && !B.dead && !B.sota && B.st !== 'entra' && hyp(B.x - v.x, B.y - v.y) < r + B.r * 0.7) hurt(s, B, B.maxHp * q.cap, { by: 'vidre', raw: true, foc: true });
    for (const o of s.vidres) if (!o.gone && !o.esb && crescut(o) && hyp(o.x - v.x, o.y - v.y) < q.cadena[0]) o.esb = q.cadena[1];
    if (v.or === 2) {
      pick(s, 'cofre', v.x, v.y);
      for (let i = 0; i < 4; i++) pick(s, 'moneda', v.x + Math.cos(i * 1.57) * 14, v.y + Math.sin(i * 1.57) * 11);
    } else if (v.or) pick(s, 'moneda', v.x, v.y);
    else if ((v.id * 7) % q.llum[0] === 0) gem(s, v.x, v.y, q.llum[1]);
    ev(s, 'vidre', v.x, v.y, { r, or: v.or, rosa: !!v.rosa });
  }
  // Ha acabat de cantar: peta contra tothom (de l'heroi ja se n'ha encarregat el cercle)
  const petaRosa = (s, id) => {
    const v = s.vidres.find((o) => o.id === id);
    if (v) peta(s, v);
  };
  // En broten cada tant, a la vora de l'heroi i en un lloc net
  function brota(s) {
    const h = s.hero;
    const [a, b] = CRISTALLS.lluny;
    for (let k = 0; k < 6; k++) {
      const an = h.walk && k < 3 ? h.dir + (s.rnd() - 0.5) * 2.2 : s.rnd() * TAU;
      const d = a + s.rnd() * (b - a);
      const x = h.x + Math.cos(an) * d;
      const y = h.y + Math.sin(an) * d;
      if (espai(s.seed, x, y, s.broken, s.nit) < 8 || s.cofres.some((c) => hyp(c.x - x, c.y - y) < 18) || s.lamps.some((l) => hyp(l.x - x, l.y - y) < 14)) continue;
      const v = planta(s, x, y);
      if (v) return ev(s, 'brot', x, y);
    }
  }
  function pas(s, dt) {
    if (s.nit === 'geoda' && s.phase === 'joc' && (s.clock.vidre -= dt) <= 0) {
      s.clock.vidre = CRISTALLS.cada * (0.7 + 0.6 * s.rnd()) * (s.boss ? 1.5 : 1);
      brota(s);
    }
    if (!s.vidres.length) return;
    const h = s.hero;
    for (const v of s.vidres) {
      if (v.gone) continue;
      v.t += dt;
      if (v.esb > 0) {
        if ((v.esb -= dt) <= 0) peta(s, v);
        continue;
      }
      if (!crescut(v)) continue;
      const r = v.or === 2 ? 17 : CRISTALLS.toca;
      if (hyp(h.x - v.x, h.y - v.y) < r || s.slots.some((a) => hyp(a.x - v.x, a.y - v.y) < r)) peta(s, v);
      else if (!v.rosa && (v.life -= dt) <= 0) {
        v.gone = true;
        ev(s, 'vidre_fon', v.x, v.y);
      }
    }
    if (s.vidres.some((v) => v.gone)) s.vidres = s.vidres.filter((v) => !v.gone);
  }

  // ---------- Els enemics ----------

  // El Reflex rep el primer cop al vidre: es trenca, i ell surt per l'altra banda de l'heroi. On era queda un cristall
  function salta(s, e) {
    const h = s.hero;
    const [a, b] = FOES[e.type].salt;
    const [x0, y0] = [e.x, e.y];
    const D = hyp(h.x - e.x, h.y - e.y) || 1;
    const k = clamp(D, a, b) / D;
    Object.assign(e, { shell: false, x: h.x + (h.x - e.x) * k, y: h.y + (h.y - e.y) * k, kx: 0, ky: 0, neix: 0.45 });
    planta(s, x0, y0, { T: 0.3 });
    ev(s, 'reflex', e.x, e.y, { x0, y0, id: e.id });
  }

  // S'ha acabat l'avís: ataca
  function comenca(s, e, d) {
    const h = s.hero;
    if (d.ai === 'sembra') {
      // El Sembrador tira tres llavors de través al davant de l'heroi: on cauen, surt un cristall de punta
      const { n, sep, r, T, avanca } = d.sembra;
      const v = hyp(h.vx, h.vy);
      const an = v > 12 ? Math.atan2(h.vy, h.vx) : Math.atan2(h.y - e.y, h.x - e.x);
      const [x, y] = [h.x + h.vx * avanca, h.y + h.vy * avanca];
      const serie = s.ids++;
      for (let i = 0; i < n; i++) {
        const j = (i - (n - 1) / 2) * sep;
        marca(s, x - Math.sin(an) * j, y + Math.cos(an) * j, r, T + 0.07 * Math.abs(i - (n - 1) / 2), 'punxa', { planta: true, serie, x0: e.x + e.face * 8, y0: e.y - 14 });
      }
      ev(s, 'sembra', e.x, e.y, { id: e.id });
    } else if (d.ai === 'vibra') {
      // El Diapasó pica la forca: tots els cristalls que el senten es posen a cantar, i peten
      const { lluny, r, T } = d.vibra;
      const serie = s.ids++;
      let n = 0;
      for (const v of s.vidres) {
        const D = hyp(v.x - e.x, v.y - e.y);
        if (v.or || v.rosa || v.esb || !crescut(v) || D > lluny) continue;
        v.rosa = 1;
        marca(s, v.x, v.y, r, T, 'rosa', { t: -D * 0.004, vidre: v.id, serie });
        n++;
      }
      ev(s, 'vibra', e.x, e.y, { lluny, n, id: e.id });
    } else if (d.ai === 'canta') {
      Object.assign(e, { st: 'canta', wait: d.cant.T });
      ev(s, 'canta', e.x, e.y, { r: d.cant.r, T: d.cant.T, id: e.id });
    } else {
      e.serie = s.ids++;
      e.n = d.ventall.tandes;
      ventall(s, e, d);
    }
  }
  // El Marquès llança un ventall de bocins de mirall, a poc a poc; el segon passa pels forats del primer
  function ventall(s, e, d) {
    const h = s.hero;
    const { n, v, obert, life, cada } = d.ventall;
    e.n--;
    e.an = Math.atan2(h.y - e.y, h.x - e.x);
    e.face = h.x < e.x ? -1 : 1;
    const m = n - (e.n === 0 ? 1 : 0);
    bocins(s, e.x, e.y, e.an, m, obert, v, life, e.serie);
    Object.assign(e, { st: 'ventall', wait: e.n > 0 ? cada : 0.3 });
    ev(s, 'ventall', e.x, e.y, { id: e.id });
  }
  function bocins(s, x, y, an, n, obert, v, life, serie) {
    for (let i = 0; i < n; i++) {
      const a = an + (i - (n - 1) / 2) * obert;
      s.bolts.push({ k: 'bocí', x: x + Math.cos(a) * 9, y: y - 4 + Math.sin(a) * 9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3.2, life, dmg: 1, serie, ph: i * 1.3 });
    }
  }
  // El que ja ha començat. Retorna quina part de la velocitat fa, o null si no fa res d'això
  function pasEnemic(s, e, d, dt) {
    const h = s.hero;
    if (e.st === 'canta') {
      // Mentre canta, estira l'heroi a poc a poc cap a ella: caminant en contra se'n surt
      const { r, v } = d.cant;
      const dx = e.x - h.x;
      const dy = e.y - h.y;
      const D = hyp(dx, dy) || 1;
      if (D < r && D > 10 && s.phase === 'joc') {
        h.x += (dx / D) * v * dt;
        h.y += (dy / D) * v * dt;
      }
      if ((e.wait -= dt) <= 0) {
        Object.assign(e, { st: 'cansat', wait: d.cant.descans });
        ev(s, 'calla', e.x, e.y, { id: e.id });
      }
      return 0;
    }
    if (e.st === 'ventall') {
      if ((e.wait -= dt) > 0) return 0;
      if (e.n > 0 && e.serie) ventall(s, e, d);
      else {
        // Abaixa el mirall i s'empolva la perruca: és quan se li pot fer mal
        Object.assign(e, { st: null, daze: d.empolva, serie: 0 });
        ev(s, 'empolva', e.x, e.y, { id: e.id });
      }
      return 0;
    }
    if (d.empolva && e.daze > 0) {
      e.daze -= dt;
      return 0;
    }
    return null;
  }

  // ---------- La Mirallera ----------

  function cap(s, e, d, dx, dy, D, dt) {
    const q = MIRALLERA;
    const h = s.hero;
    const two = e.hp < e.maxHp * 0.5;
    const f = two ? 1 : 0;
    // Els seus miralls recorden per on ha passat l'heroi (vegeu `copies`)
    e.rastre = e.rastre || [];
    e.rastre.push([h.x, h.y]);
    if (e.rastre.length > 170) e.rastre.shift();
    if (e.copies) reflexos(s, e, q, dt);
    if (two && !e.two && !e.sota) {
      // S'esquerda
      e.two = true;
      e.n = 0;
      ev(s, 'fase2', e.x, e.y, { type: e.type });
    }
    e.wait -= dt;
    e.vx = e.vy = 0;
    if (e.st === 'entra') {
      if (e.wait <= 0) Object.assign(e, { st: null, wait: 1 });
      return;
    }
    if (e.st === 'passa') return passa(s, e, q, e.two ? 1 : 0, dt);
    if (e.daze > 0) {
      e.daze -= dt;
      if (e.daze <= 0) e.wait = 0.6;
      return;
    }
    if (e.st === 'avis') {
      if (e.wait > 0) return;
      e.st = null;
      e.did = s.t;
      if (e.next === 'corona') corona(s, e, q, f);
      else if (e.next === 'pluja') pluja(s, e, q, f);
      else {
        e.copies = { n: q.reflexos.n[f], t: 0, serie: s.ids++ };
        ev(s, 'copies', h.x, h.y, { n: e.copies.n });
      }
      e.wait = q[e.next].descans[f];
      return;
    }
    // S'acosta lliscant, i no es mira ningú més que a ella mateixa
    const v = d.spd * (two ? 1.25 : 1) * clamp((D - 62) / 30, 0, 2.2);
    e.vx = (dx / D) * v;
    e.vy = (dy / D) * v;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.wait > 0) return;
    const plan = q.plans[f];
    let next = plan[e.n % plan.length];
    if (next === 'corona' && !seen(s, e, -10)) next = 'pluja'; // si l'has deixat enrere, el vidre cau igual on ets
    else e.n++;
    if (next === 'reflexos' && e.copies) next = 'corona';
    e.next = next;
    if (next === 'passa') alca(s, e, q, f);
    else Object.assign(e, { st: 'avis', wait: q.avis[f] });
    ev(s, 'capfa', e.x, e.y, { what: next, type: e.type });
  }

  // La corona: fileres de cristalls que creixen des d'ella cap enfora, com els raigs d'una corona; i tot seguit unes altres pels forats
  function corona(s, e, q, f) {
    const { bracos, r, pas: tram, lluny, T, cada, segona, tandes, torta } = q.corona;
    const h = s.hero;
    const a0 = Math.atan2(h.y - e.y, h.x - e.x);
    const gir = s.rnd() < 0.5 ? -1 : 1;
    const serie = s.ids++;
    for (let t = 0; t < tandes[f]; t++) {
      for (let k = 0; k < bracos; k++) {
        const an = a0 + ((k + (t % 2) / 2) / bracos) * TAU;
        for (let i = 0, l = e.r + 5; l < lluny; i++, l += tram) {
          const a = an + torta[f] * gir * i;
          marca(s, e.x + Math.cos(a) * l, e.y + Math.sin(a) * l, r, T, 'punxa', { t: -t * segona - i * cada, planta: (i + k) % 4 === 1, serie });
        }
      }
    }
    ev(s, 'corona', e.x, e.y);
  }
  // La pluja: cau vidre a mitja pista, com les caselles fosques d'un tauler; després, a l'altra meitat
  function pluja(s, e, q, f) {
    const { sep, r, T, segona, tandes, mida } = q.pluja;
    const h = s.hero;
    const serie = s.ids++;
    const [x0, y0] = [h.x + h.vx * 0.3, h.y + h.vy * 0.3];
    for (let t = 0; t < tandes[f]; t++) {
      for (let i = -mida[0]; i <= mida[0]; i++) {
        for (let j = -mida[1]; j <= mida[1]; j++) {
          if (Math.abs(i + j) % 2 !== t % 2) continue;
          marca(s, x0 + i * sep, y0 + j * sep, r, T, 'vidre_cau', { t: -t * segona - 0.02 * (Math.abs(i) + Math.abs(j)), serie });
        }
      }
    }
    ev(s, 'pluja', h.x, h.y);
  }
  // Els reflexos de l'heroi: fan el mateix camí que ha fet ell, una mica més tard. Qui s'atura o torna enrere s'hi troba
  function reflexos(s, e, q, dt) {
    const h = s.hero;
    const c = e.copies;
    c.t += dt;
    if (c.t > q.reflexos.dura) {
      for (const [x, y] of copies(e)) ev(s, 'copia_fon', x, y);
      e.copies = null;
      return;
    }
    for (const [x, y, k] of copies(e)) {
      if (k < 1 || hyp(h.x - x, h.y - y) > q.reflexos.r + h.r * 0.6) continue;
      encerta(s, c, 1, { type: 'copia' });
      for (const [a, b] of copies(e)) ev(s, 'copia_fon', a, b);
      e.copies = null;
      return;
    }
  }

  // Passa pels miralls: en surten uns quants tot al voltant de l'heroi, s'hi fica, i torna a sortir pel que s'encén, llançant vidre. Els miralls es poden trencar
  // passant-hi: si trenca el que ella estava a punt de fer servir, cau
  function alca(s, e, q, f) {
    const h = s.hero;
    const { n, r, alca: T, surt } = q.passa;
    const a0 = s.rnd() * TAU;
    e.llocs = [];
    for (let i = 0; i < n[f]; i++) {
      const an = a0 + ((i + 0.2 * (s.rnd() - 0.5)) / n[f]) * TAU;
      e.llocs.push({ x: h.x + Math.cos(an) * r, y: h.y + Math.sin(an) * r * 1.05, face: Math.cos(an) > 0 ? -1 : 1, fora: false });
    }
    Object.assign(e, { st: 'passa', pas: 0, wait: T, qui: -1, left: surt[f], serie: s.ids++ });
    ev(s, 'miralls', e.x, e.y, { llocs: e.llocs.map((l) => [l.x, l.y]) });
  }
  // S'encén un altre mirall: és per on sortirà
  function encen(s, e, q, f) {
    const h = s.hero;
    const L = e.llocs.map((l, i) => i).filter((i) => !e.llocs[i].fora && i !== e.qui);
    if (!L.length) return cau(s, e, q);
    // El més proper no, que no hi hauria temps: un dels altres, a l'atzar
    L.sort((a, b) => hyp(e.llocs[a].x - h.x, e.llocs[a].y - h.y) - hyp(e.llocs[b].x - h.x, e.llocs[b].y - h.y));
    e.qui = L[Math.min(L.length - 1, (L.length > 2 ? 1 : 0) + Math.floor(s.rnd() * (L.length - (L.length > 2 ? 1 : 0))))];
    const l = e.llocs[e.qui];
    Object.assign(e, { pas: 1, sota: true, wait: q.passa.T[f], x: l.x, y: l.y, face: l.face, kx: 0, ky: 0 });
    marca(s, l.x, l.y + 3, q.passa.cercle, q.passa.T[f], 'mirall', { serie: e.serie, de: e.id });
    ev(s, 'mirall_encen', l.x, l.y);
  }
  // Li han trencat el mirall, o no en queda cap: cau
  function cau(s, e, q) {
    s.marks = s.marks.filter((m) => m.de !== e.id);
    for (const l of e.llocs) if (!l.fora) ev(s, 'mirall_trenca', l.x, l.y);
    Object.assign(e, { st: null, sota: false, llocs: null, pas: 0, daze: q.passa.cau, left: 0 });
    ev(s, 'enxampat', e.x, e.y, { type: e.type });
  }
  function passa(s, e, q, f) {
    const h = s.hero;
    // Els que l'heroi toca es trenquen
    for (const [i, l] of e.llocs.entries()) {
      if (l.fora || (e.pas === 0 && e.wait > 0.3) || hyp(h.x - l.x, h.y - l.y) > q.passa.toca) continue;
      l.fora = true;
      planta(s, l.x, l.y, { T: 0.3 });
      ev(s, 'mirall_trenca', l.x, l.y);
      if (i === e.qui && e.sota) return cau(s, e, q);
    }
    if (e.wait > 0) return;
    if (e.pas === 0 || e.pas === 2) {
      // Es fica al mirall… o ja ha sortit prou vegades
      if (e.left > 0 && e.serie) {
        ev(s, 'mirall_entra', e.x, e.y);
        return encen(s, e, q, f);
      }
      for (const l of e.llocs) if (!l.fora) ev(s, 'mirall_trenca', l.x, l.y);
      return void Object.assign(e, { st: null, llocs: null, pas: 0, daze: q.passa.clavada[f], serie: 0, did: s.t });
    }
    // Surt
    const l = e.llocs[e.qui];
    e.left--;
    Object.assign(e, { pas: 2, sota: false, wait: q.passa.fora[f], x: l.x, y: l.y + 4, did: s.t, face: h.x < l.x ? -1 : 1 });
    for (const c of s.coses) if (!c.trencada && vora(c, e.x, e.y).d < e.r * 0.6) trenca(s, c);
    const { n, obert, v, life } = q.passa.bocins;
    if (e.serie) bocins(s, e.x, e.y, Math.atan2(h.y - e.y, h.x - e.x), n[f], obert, v, life, e.serie);
    ev(s, 'mirall_surt', e.x, e.y);
  }

  return { planta, peta, petaRosa, pas, salta, comenca, pasEnemic, cap };
}
