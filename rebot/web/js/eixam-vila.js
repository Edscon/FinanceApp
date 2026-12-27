// eixam-vila.js — L'Eixam: les regles de la Vila Buida, un poble que ho té tot parat per a la festa major i on no hi ha ningú.
//
// Els enemics que hi tenen un atac propi (la Mandràgora, la Titella i el Cavaller de la campana) i el cap final, l'Espantall. Cap no ataca amb un raig: tot el que
// ha de fer mal es veu abans, a terra i en vermell, o és una cosa que ve a poc a poc i es pot esquivar. Els números són a FOES i a ESPANTALL (eixam-dades.js); el
// que passa surt a s.events; com es veu és a eixam-vila-dibuix.js. El Troll, com els altres minicaps, és a eixam-minicaps.js.
import { FOES, ESPANTALL } from './eixam-dades.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Els que ataquen d'una manera que només es veu aquí
export const SEUS = new Set(['crida', 'penja', 'maca']);

export function vila({ near, hitHero, spawn, seen, trenca, vora }) {
  const ev = (s, t, x, y, o) => s.events.push({ t, x, y, ...o });
  const marca = (s, x, y, r, T, k, o) => s.marks.push({ x, y, r, t: 0, T, dmg: 1, k, ...o });
  const cansat = (e, wait) => Object.assign(e, { st: 'cansat', wait, air: 0 });

  // ---------- Els enemics ----------

  // S'ha acabat l'avís: ataca
  function comenca(s, e, d) {
    const h = s.hero;
    if (d.ai === 'crida') {
      // La Mandràgora xiscla: fa mal a qui té a dins del cercle, i els seus corren una estona més
      const [r, lluny, T] = d.xiscle;
      if (hyp(h.x - e.x, h.y - e.y) < r + h.r * 0.4) hitHero(s, d.dmg || 1, { type: 'xiscle' });
      near(s, e.x, e.y, lluny, (o) => {
        if (o !== e && !o.boss && !FOES[o.type].manso) o.rabia = s.t + T;
      });
      ev(s, 'xiscle', e.x, e.y, { r, lluny });
    } else if (d.ai === 'penja') {
      // La Titella puja amunt pels fils i cau allà on serà l'heroi
      Object.assign(e, { st: 'salta', wait: d.vol, air: 0, x0: e.x, y0: e.y, tx: h.x + h.vx * 0.45, ty: h.y + h.vy * 0.45 });
      marca(s, e.tx, e.ty, d.cau, d.vol, 'titella', { de: e.id });
      ev(s, 'penja', e.x, e.y, { id: e.id });
    } else {
      e.serie = s.ids++;
      e.n = d.maca.n;
      cop(s, e, d);
    }
  }
  // Un cop de maça del Cavaller: endavant, allà on serà quan acabi de fer el pas
  function cop(s, e, d) {
    const q = d.maca;
    const h = s.hero;
    e.n--;
    e.an = Math.atan2(h.y - e.y, h.x - e.x);
    e.face = h.x < e.x ? -1 : 1;
    Object.assign(e, { st: 'maca', wait: q.T });
    const l = d.corre * q.T + q.davant;
    marca(s, e.x + Math.cos(e.an) * l, e.y + Math.sin(e.an) * l, q.r, q.T, 'maca', { dmg: d.dmg, serie: e.serie, de: e.id });
  }
  // El que ja ha començat. Retorna quina part de la velocitat fa, o null si no fa res d'això
  function pas(s, e, d, dt) {
    if (e.st === 'salta') {
      e.wait -= dt;
      const k = clamp(1 - e.wait / d.vol, 0, 1);
      e.x = e.x0 + (e.tx - e.x0) * k;
      e.y = e.y0 + (e.ty - e.y0) * k;
      e.air = Math.sin(k * Math.PI);
      if (e.wait <= 0) cansat(e, d.embolic); // els fils se li han embolicat
      return 0;
    }
    if (e.st === 'maca') {
      if ((e.wait -= dt) <= 0) {
        if (e.n > 0 && e.serie) cop(s, e, d);
        else cansat(e, d.maca.cansat);
      }
      return e.st === 'maca' ? 1 : 0;
    }
    return null;
  }
  // Ha caigut a mig fer: el que tenia marcat a terra ja no passarà
  const plega = (s, e) => void (s.marks = s.marks.filter((m) => m.de !== e.id));

  // ---------- L'Espantall ----------

  // Es dreta al mig de la plaça. Entre atac i atac, s'acosta a saltirons sobre el pal
  function cap(s, e, d, dx, dy, D, dt) {
    const q = ESPANTALL;
    const two = e.hp < e.maxHp * 0.5;
    const f = two ? 1 : 0;
    if (two && !e.two) {
      // S'encén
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
    if (e.daze > 0) {
      // Caigut: una estona sense fer res, i rebent més
      e.daze -= dt;
      if (e.daze <= 0) e.wait = 0.6;
      return;
    }
    if (e.st === 'forca') return forca(s, e, q, f);
    if (e.st === 'amaga') return amaga(s, e, q, f);
    if (e.st === 'avis') {
      if (e.wait > 0) return;
      e.st = null;
      e.did = s.t;
      if (e.next === 'corbs') {
        const costat = s.rnd() < 0.5 ? -1 : 1;
        filera(s, q, costat, 0);
        if (two) filera(s, q, -costat, q.corbs.segona);
        e.wait = q.corbs.descans[f];
      } else {
        rodola(s, e, q, f);
        e.wait = q.carbasses.descans[f];
      }
      return;
    }
    const v = d.spd * (two ? 1.25 : 1) * clamp((D - 60) / 30, 1, 2.4);
    e.vx = (dx / D) * v;
    e.vy = (dy / D) * v;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.wait > 0) return;
    const plan = q.plans[f];
    let next = plan[e.n % plan.length];
    if (next !== 'corbs' && !seen(s, e, -10)) next = 'corbs'; // si l'has deixat enrere, els corbs hi arriben igual
    else e.n++;
    e.next = next;
    if (next === 'forca') {
      Object.assign(e, { left: q.forca.n[f], serie: s.ids++ });
      punxa(s, e, q, f);
    } else if (next === 'amaga') planta(s, e, q, f);
    else Object.assign(e, { st: 'avis', wait: q.avis[f] });
    ev(s, 'capfa', e.x, e.y, { what: next, type: e.type });
  }

  // La forca: un passadís de cercles cap a l'heroi, i s'hi llança. Unes quantes de seguides; a l'última, se li queda clavada a terra
  function punxa(s, e, q, f) {
    const h = s.hero;
    const { T, vol, r, pas: tram, trams } = q.forca;
    const an = Math.atan2(h.y - e.y, h.x - e.x);
    const [c, g] = [Math.cos(an), Math.sin(an)];
    Object.assign(e, { st: 'forca', wait: T[f] + vol, an, face: c < 0 ? -1 : 1, x0: e.x, y0: e.y, tx: e.x + c * tram * (trams - 1), ty: e.y + g * tram * (trams - 1) });
    e.left--;
    for (let i = 1; i <= trams; i++) {
      marca(s, e.x + c * tram * i, e.y + g * tram * i, r, T[f] + (vol * i) / trams, 'forca', { dmg: 2, serie: e.serie, de: e.id, brasa: f && i === trams ? q.forca.foc : 0 });
    }
  }
  function forca(s, e, q, f) {
    const { vol } = q.forca;
    if (e.wait > vol) return;
    const k = clamp(1 - e.wait / vol, 0, 1);
    e.vx = (e.tx - e.x0) / vol;
    e.vy = (e.ty - e.y0) / vol;
    e.x = e.x0 + (e.tx - e.x0) * k;
    e.y = e.y0 + (e.ty - e.y0) * k;
    if (e.wait > 0) return;
    e.vx = e.vy = 0;
    e.did = s.t;
    for (const c of s.coses) if (!c.trencada && vora(c, e.x, e.y).d < e.r * 0.5) trenca(s, c);
    ev(s, 'forca', e.x, e.y, { an: e.an });
    if (e.left > 0 && e.serie) return punxa(s, e, q, f); // si ja l'ha enxampat, no hi torna
    Object.assign(e, { st: null, daze: q.forca.clavada[f], serie: 0 });
    ev(s, 'clavada', e.x, e.y);
  }

  // Una filera de corbs que travessa el camp d'un costat a l'altre, amb un forat per on passar
  function filera(s, q, costat, espera) {
    const h = s.hero;
    const { n, sep, buit, v, lluny } = q.corbs;
    const serie = s.ids++;
    // El forat no queda mai just davant de l'heroi: s'hi ha d'anar, però és a prop
    const forat = clamp(Math.round(((s.rnd() < 0.5 ? -1 : 1) * (lluny[0] + s.rnd() * (lluny[1] - lluny[0]))) / sep), -(n - buit) / 2, (n - buit) / 2);
    for (let i = 0; i < n; i++) {
      const j = i - (n - 1) / 2;
      if (Math.abs(j - forat) < buit / 2) continue;
      // En punta, com un esbart de debò; `espera`, els segons que tarda a arribar més tard
      const x = h.x + costat * (s.view[0] + 18 + Math.abs(j - forat) * 1.6 + v * espera);
      s.bolts.push({ k: 'corb', x, y: h.y + j * sep, vx: -costat * v, vy: 0, r: 4, life: (2 * s.view[0] + 90) / v + espera, dmg: 1, serie, vola: true, ph: i * 0.7 });
    }
    ev(s, 'filera', h.x + costat * s.view[0], h.y + forat * sep, { costat });
  }

  // Carbasses que rodolen cap a l'heroi i, on s'aturen, peten
  function rodola(s, e, q, f) {
    const h = s.hero;
    const { n, v, obert, vida } = q.carbasses;
    const serie = s.ids++;
    const an = Math.atan2(h.y - e.y, h.x - e.x);
    const life = clamp(hyp(h.x - e.x, h.y - e.y) / v, vida[0], vida[1]);
    for (let i = 0; i < n[f]; i++) {
      const a = an + (i - (n[f] - 1) / 2) * obert[f];
      s.bolts.push({ k: 'carbassa', x: e.x + Math.cos(a) * 14, y: e.y + Math.sin(a) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6, life: life * (0.9 + 0.2 * s.rnd()), dmg: 1, serie, foc: !!f });
    }
    ev(s, 'carbasses', e.x, e.y);
  }
  // Una carbassa s'ha aturat: a terra es veu fins on arribarà
  function atura(s, b) {
    const { r, T, foc } = ESPANTALL.carbasses;
    marca(s, b.x, b.y, r, T, 'carbassa', { serie: b.serie, brasa: b.foc ? foc : 0, x0: b.x, y0: b.y });
  }

  // S'amaga entre els altres espantaocells: tots són iguals, però només a un li crema l'ull. Si l'heroi s'hi acosta, l'ha enxampat, i cau; si s'acosta a un dels
  // altres, en surten corbs i peta; i si passa el temps, tots li claven la forca alhora
  function planta(s, e, q, f) {
    const h = s.hero;
    const { n, r, T } = q.amaga;
    const a0 = s.rnd() * TAU;
    e.llocs = [];
    for (let i = 0; i < n[f]; i++) {
      const an = a0 + ((i + 0.24 * (s.rnd() - 0.5)) / n[f]) * TAU;
      e.llocs.push({ x: h.x + Math.cos(an) * r, y: h.y + Math.sin(an) * r * 1.05, face: Math.cos(an) > 0 ? -1 : 1, fora: false });
    }
    const m = Math.floor(s.rnd() * n[f]);
    Object.assign(e, { st: 'amaga', wait: T[f] + q.amaga.surt, qui: m });
    ev(s, 'amaga', e.x, e.y, { llocs: e.llocs.map((l) => [l.x, l.y]) });
  }
  function amaga(s, e, q, f) {
    const h = s.hero;
    const { T, prop, fals, trampa, enxampat, corbs } = q.amaga;
    if (e.wait > T[f]) return; // encara s'enfonsa
    const L = e.llocs[e.qui];
    if (e.x !== L.x || e.y !== L.y) {
      Object.assign(e, { x: L.x, y: L.y, face: L.face, kx: 0, ky: 0 });
      for (const l of e.llocs) for (const c of s.coses) if (!c.trencada && vora(c, l.x, l.y).d < 9) trenca(s, c);
      ev(s, 'plantats', e.x, e.y);
    }
    if (hyp(h.x - e.x, h.y - e.y) < prop) {
      ev(s, 'enxampat', e.x, e.y);
      return void Object.assign(e, { st: null, llocs: null, daze: enxampat, left: 0 });
    }
    e.llocs.forEach((l, i) => {
      if (i === e.qui || l.fora || hyp(h.x - l.x, h.y - l.y) > fals) return;
      l.fora = true;
      marca(s, l.x, l.y, trampa.r, trampa.T, 'palla', { x0: l.x, y0: l.y });
      for (let j = 0; j < corbs; j++) spawn(s, 'corb', l.x + (s.rnd() - 0.5) * 8, l.y + (s.rnd() - 0.5) * 8, { kick: 120 });
      ev(s, 'fals', l.x, l.y);
    });
    if (e.wait > 0) return;
    // Ningú no l'ha trobat: tots alhora
    const serie = s.ids++;
    for (const [i, l] of e.llocs.entries()) {
      if (l.fora) continue;
      const an = Math.atan2(h.y - l.y, h.x - l.x);
      const { r, pas: tram, trams } = q.forca;
      for (let j = 1; j <= trams - 1; j++) marca(s, l.x + Math.cos(an) * tram * j, l.y + Math.sin(an) * tram * j, r, q.forca.T[0] + j * 0.05, 'forca', { dmg: 1, serie, de: e.id });
      ev(s, 'forca', l.x, l.y, { an, fals: i !== e.qui });
    }
    Object.assign(e, { st: null, llocs: null, wait: q.amaga.descans[f], did: s.t });
  }

  return { comenca, pas, plega, cap, atura };
}
