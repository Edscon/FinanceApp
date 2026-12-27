// El que tenen en comú els caps finals dels mapes: com entren, com canvien a mitja vida i l'atac que només fan a la segona meitat.
// (L'Apagallums, el del far, té les seves pròpies regles: vegeu eixam-far.js.)
import { ENTRADA, CANVI, FONA, PETALS, COLADA, BALDUFA } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = Math.hypot;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Mentre entra o canvia, ningú no li pot fer res
export const intocable = (e) => e.boss && (e.st === 'entra' || e.st === 'canvi');
// A mig fer d'aquestes coses no canvia: primer les acaba
const OCUPAT = ['salta', 'forca', 'amaga', 'passa'];

// On és la Baldufa quan n'ha fet la part k (de 0 a 1): una espiral que es va tancant cap a on era l'heroi. La fan servir les regles, el dibuix i el bot
export function cami(e, k) {
  const g = e.gira;
  const r = g.r0 + (BALDUFA.final - g.r0) * k ** 0.85;
  const an = g.an + g.sentit * TAU * BALDUFA.voltes * k;
  return [g.x + Math.cos(an) * r, g.y + Math.sin(an) * r];
}

export function caps({ near, encerta, trenca, vora, aparta, companyia }) {
  const ev = (s, t, e, o) => s.events.push({ t, x: e.x, y: e.y, type: e.type, ...o });
  // El que queda sota seu quan cau o quan passa, es trenca
  const aixafa = (s, x, y, r) => {
    for (const c of s.coses) if (!c.trencada && vora(c, x, y).d < r) trenca(s, c);
  };
  // Els que té al voltant surten empesos
  const escampa = (s, e, r, v) =>
    near(s, e.x, e.y, r, (f, dx, dy) => {
      if (f === e || f.boss) return;
      const d = hyp(dx, dy) || 1;
      f.kx += (dx / d) * v;
      f.ky += (dy / d) * v;
      f.stun = Math.max(f.stun, 0.5);
    });

  // Torna true mentre el cap fa una cosa que no es pot interrompre: entrar o canviar. Es crida cada vegada, abans de res més
  function ocupat(s, e) {
    if (e.st === 'entra') {
      const q = ENTRADA[e.type];
      if (e.left > 0 && e.wait <= q.cop) {
        // El moment fort: la Campana cau, la Flor es bada, el Forjador s'encén, l'Espantall obre els ulls
        e.left = 0;
        aixafa(s, e.x, e.y, 30);
        if (hyp(s.hero.x - e.x, s.hero.y - e.y) < e.r + 20) aparta(s, e);
        ev(s, 'imposa', e);
      }
      if (e.wait > 0) return true;
      Object.assign(e, { st: null, wait: 1 });
      companyia(s);
      return true;
    }
    if (!e.two && e.hp <= e.maxHp * 0.5 && !e.sota && !(e.air > 0) && !OCUPAT.includes(e.st)) {
      // A mitja vida ho deixa tot i canvia, a la vista de tothom
      Object.assign(e, { two: true, st: 'canvi', wait: CANVI.T, n: 0, left: 1, daze: 0, shut: 0, mark: null, next: null, copies: null });
      s.bolts = s.bolts.filter((b) => b.amic);
      s.marks = s.marks.filter((m) => m.surt);
      s.waves = [];
      if (hyp(s.hero.x - e.x, s.hero.y - e.y) < CANVI.fora) aparta(s, e);
      escampa(s, e, CANVI.fora + 14, 150);
      ev(s, 'fase2', e);
      return true;
    }
    if (e.st !== 'canvi') return false;
    e.vx = e.vy = 0;
    if (e.left > 0 && e.wait <= CANVI.cop) {
      e.left = 0;
      escampa(s, e, CANVI.fora + 30, 190);
      ev(s, 'canviat', e);
    }
    if (e.wait <= 0) Object.assign(e, { st: null, wait: 0.5 });
    return true;
  }

  // ---------- La Campana: el batall ----------

  // Li cau el batall, un crani que penja d'una cadena, i el fa rodar al seu voltant: s'ha de ser a dins del cercle o ben enfora. Al final el
  // llança cap a l'heroi, i es queda clavat a terra: mentre el tiba per recuperar-lo, és el moment de picar-la.
  function fona(s, e, dt) {
    const h = s.hero;
    const q = FONA;
    if (e.st !== 'fona') {
      e.bat = { f: 0, an: Math.atan2(h.y - e.y, h.x - e.x) + Math.PI * 0.75, sentit: s.rnd() < 0.5 ? -1 : 1, l: 8, dona: 0, x: e.x, y: e.y, buit: false, tx: 0, ty: 0 };
      Object.assign(e, { st: 'fona', wait: q.avis, left: 0, serie: s.ids++ });
      posa(e);
      return;
    }
    const b = e.bat;
    e.vx = e.vy = 0;
    if (b.f === 0) {
      b.l = 8 + 6 * (1 - clamp(e.wait / q.avis, 0, 1));
      posa(e);
      if (e.wait <= 0) b.f = 1;
      if (e.wait <= 0) ev(s, 'fona', e);
      return;
    }
    if (b.f === 1) {
      const pas = q.gir * dt;
      b.an += b.sentit * pas;
      b.dona += pas;
      b.l = Math.min(q.l, b.l + (q.l / 0.32) * dt);
      posa(e);
      escombra(s, e);
      if (!e.left && b.dona >= q.voltes * TAU) {
        // Ja ha triat on el tirarà: es marca a terra, i encara fa una mica més de volta
        const D = hyp(h.x - e.x, h.y - e.y) || 1;
        const l = clamp(D, 30, q.lluny);
        [b.tx, b.ty] = [e.x + ((h.x - e.x) / D) * l, e.y + ((h.y - e.y) / D) * l];
        s.marks.push({ x: b.tx, y: b.ty, r: q.r2, t: 0, T: q.T, dmg: 1, k: 'batall', serie: e.serie, buit: b.buit });
        Object.assign(e, { left: 1, wait: q.T });
      }
      if (e.left && e.wait <= q.vol) Object.assign(b, { f: 2, x0: b.x, y0: b.y });
      return;
    }
    if (b.f === 2) {
      const k = clamp(1 - e.wait / q.vol, 0, 1);
      b.x = b.x0 + (b.tx - b.x0) * k;
      b.y = b.y0 + (b.ty - b.y0) * k;
      b.alt = Math.sin(k * Math.PI);
      if (e.wait > 0) return;
      Object.assign(b, { f: 3, x: b.tx, y: b.ty, alt: 0 });
      aixafa(s, b.x, b.y, q.r2 * 0.6);
      Object.assign(e, { st: null, left: 0, daze: q.clavada, did: s.t });
    }
  }
  const posa = (e) => {
    e.bat.x = e.x + Math.cos(e.bat.an) * e.bat.l;
    e.bat.y = e.y + Math.sin(e.bat.an) * e.bat.l;
  };
  // El que troba el crani mentre roda: l'heroi en rep un cop i prou, els altres surten volant i les coses es trenquen
  function escombra(s, e) {
    const b = e.bat;
    const h = s.hero;
    if (!b.buit && hyp(h.x - b.x, h.y - b.y) < FONA.r + h.r * 0.6) {
      const lliure = h.inv <= 0;
      encerta(s, { serie: e.serie }, 1, e);
      if (lliure) b.buit = true;
    }
    const [vx, vy] = [-Math.sin(b.an) * b.sentit, Math.cos(b.an) * b.sentit];
    near(s, b.x, b.y, FONA.r, (f) => {
      if (f === e || f.stun > 0.3) return;
      f.kx += vx * 190;
      f.ky += vy * 190;
      f.stun = Math.max(f.stun, 0.6);
    });
    aixafa(s, b.x, b.y, FONA.r * 0.6);
  }

  // ---------- La Flor: els pètals ----------

  // Es treu una corona de pètals que s'obre girant i torna: s'hi passa pel mig, dues vegades
  function petals(s, e) {
    const q = PETALS;
    const serie = s.ids++;
    const a0 = s.rnd() * TAU;
    const gir = (s.rnd() < 0.5 ? -1 : 1) * q.gir;
    for (let i = 0; i < q.n; i++) s.bolts.push({ k: 'petal', x: e.x, y: e.y, vx: 0, vy: 0, r: q.r, life: q.T, dmg: 1, serie, vola: true, ph: i * 1.7, orb: { x: e.x, y: e.y, an: a0 + (i / q.n) * TAU, gir, r0: e.r * 0.8, r: q.lluny, T: q.T } });
    ev(s, 'petals', e);
  }
  // On és un pètal: se'n va i torna, sense deixar mai de girar
  function mouPetal(b, dt) {
    const o = b.orb;
    const [x, y] = [b.x, b.y];
    const t = o.T - b.life + dt;
    const r = o.r0 + (o.r - o.r0) * Math.sin(Math.PI * clamp(t / o.T, 0, 1));
    const an = o.an + o.gir * t;
    b.x = o.x + Math.cos(an) * r;
    b.y = o.y + Math.sin(an) * r;
    b.vx = (b.x - x) / dt;
    b.vy = (b.y - y) / dt;
  }

  // ---------- El Forjador: la colada ----------

  // Obre la caldera i en surten rius de ferro fos, que baixen fent giragonses i cremen una bona estona. Avancen a poc a poc: s'hi passa pel mig
  function colada(s, e) {
    const q = COLADA;
    const h = s.hero;
    const a0 = Math.atan2(h.y - e.y, h.x - e.x);
    const serie = s.ids++;
    for (let k = 0; k < q.rius; k++) {
      const an = a0 + (k - (q.rius - 1) / 2) * q.obert;
      const [c, g] = [Math.cos(an), Math.sin(an)];
      const ph = s.rnd() * TAU;
      for (let i = 0; i < q.trams; i++) {
        const l = e.r + 8 + i * q.pas;
        const w = Math.sin(ph + i * q.volta) * q.torta * Math.min(1, i / 3);
        s.marks.push({ x: e.x + c * l - g * w, y: e.y + g * l + c * w, r: q.r, t: -i * q.cada, T: q.T, dmg: 1, k: 'colada', serie, brasa: q.crema, riu: k, tram: i });
      }
    }
    ev(s, 'colada', e);
  }

  // ---------- L'Espantall: la baldufa ----------

  // Clava la forca, s'hi enfila i gira com una baldufa encesa: fa una espiral que es va tancant cap a on era l'heroi, i deixa foc per on passa. El camí
  // es veu sencer abans que comenci. Quan s'atura està marejat, i és el moment de tornar-hi.
  function baldufa(s, e, dt) {
    const h = s.hero;
    const q = BALDUFA;
    if (e.st !== 'baldufa') {
      const D = hyp(e.x - h.x, e.y - h.y) || 1;
      const r0 = clamp(D, q.r0[0], q.r0[1]);
      // Si és massa lluny, el centre s'acosta a ell
      const k = D > r0 ? (D - r0) / D : 0;
      const [x, y] = [h.x + (e.x - h.x) * k, h.y + (e.y - h.y) * k];
      e.gira = { x, y, an: Math.atan2(e.y - y, e.x - x), r0: hyp(e.x - x, e.y - y), sentit: s.rnd() < 0.5 ? -1 : 1, k: 0, buit: false };
      Object.assign(e, { st: 'baldufa', wait: q.avis + q.dura, serie: s.ids++, tir: 0 });
      return;
    }
    const g = e.gira;
    if (e.wait > q.dura) return;
    if (!g.k) ev(s, 'baldufa', e);
    const [x, y] = [e.x, e.y];
    g.k = clamp(1 - e.wait / q.dura, 0.001, 1);
    [e.x, e.y] = cami(e, g.k);
    e.vx = (e.x - x) / dt;
    e.vy = (e.y - y) / dt;
    if ((e.tir -= dt) <= 0) {
      e.tir = q.foc.cada;
      s.brases.push({ x: e.x, y: e.y + 2, r: q.foc.r, life: q.foc.crema, max: q.foc.crema });
    }
    if (!g.buit && hyp(h.x - e.x, h.y - e.y) < q.r + h.r * 0.6) {
      const lliure = h.inv <= 0;
      encerta(s, { serie: e.serie }, 1, e);
      aparta(s, e);
      if (lliure) g.buit = true;
    }
    aixafa(s, e.x, e.y, q.r * 0.7);
    if (e.wait > 0) return;
    e.vx = e.vy = 0;
    Object.assign(e, { st: null, daze: q.marejat, did: s.t });
    ev(s, 'marejat', e);
  }

  return { ocupat, fona, petals, mouPetal, colada, baldufa };
}
