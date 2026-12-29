// eixam-granats.js — L'Eixam: els granats que es troben jugant. Són ben pocs: de tant en tant en surt un en un lloc qualsevol del voltant, que no ve sol i s'ha
// d'anar a buscar, i a vegades en deixa un algun enemic fort o tranquil. Un mapa no en dona mai més que `tope`, i els del cap final, que venen sols.
// Només regles; com es veuen, a eixam-granats-dibuix.js.
import { GRANATS, UN, dura } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const entre = (s, [a, b]) => a + (b - a) * s.rnd();

// El que en guarda la partida. n: els que s'han recollit; mapa: quants d'aquests són del mapa on s'és, sense els del cap final.
// L: els que hi ha a terra; els que han sortit sols porten `sol`. falta: els segons fins al pròxim
export const nous = () => ({ n: 0, L: [], mapa: 0, falta: null });
export const desa = (s) => ({ ...s.gra, L: s.gra.L.map((o) => ({ ...o })) });
// Els que pot donar un mapa, a part dels del cap final: els mapes del viatge duren menys, i en donen menys
export const tope = (s) => Math.ceil((GRANATS.tope * dura(s)) / UN.dura);
const caben = (s) => tope(s) - s.gra.mapa - s.gra.L.length;
// En canviar de mapa
export const net = (s) => Object.assign(s.gra, { L: [], mapa: 0, falta: null });

// De tant en tant en surt un, a una distància que val la pena d'anar-hi i on no hi hagi res al damunt
function surt(s, dt) {
  const G = s.gra;
  if (G.falta == null) G.falta = entre(s, GRANATS.primer);
  if ((G.falta -= dt) > 0) return;
  G.falta = entre(s, GRANATS.cada);
  if (caben(s) <= 0 || G.L.filter((o) => o.sol).length >= GRANATS.alhora) return;
  const h = s.hero;
  for (let k = 0; k < 12; k++) {
    const a = s.rnd() * TAU;
    const d = entre(s, GRANATS.lluny);
    const x = h.x + Math.cos(a) * d;
    const y = h.y + Math.sin(a) * d;
    if (s.coses.some((c) => !c.trencada && Math.abs(c.cx - x) < c.a + c.r + 6 && Math.abs(c.cy - y) < c.r + 9)) continue;
    G.L.push({ x, y, n: 1, sol: true });
    return;
  }
}

// En cauen n d'algú: boten una mica i es queden a terra
export function cau(s, x, y, n) {
  if (s.solt) return;
  n = Math.min(n, Math.max(0, caben(s)));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + s.rnd() * 1.4;
    const v = 34 + 30 * s.rnd();
    s.gra.L.push({ x, y, n: 1, salta: 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 });
  }
}
function guanya(s, x, y, n, cap = false) {
  s.gra.n += n;
  s.events.push({ t: 'granat', x, y, n, cap });
}
// Un cap final vençut: els seus i els que hi havia a terra de tots els altres venen sols
export function delCap(s, e) {
  const n = s.gra.L.reduce((k, o) => k + o.n, 0);
  s.gra.L = [];
  s.gra.mapa += n;
  guanya(s, e.x, e.y, GRANATS.cap + n, true);
}

export function pas(s, dt) {
  if (s.solt || s.far) return; // a la masmorra i a l'Arena, i al far, no n'hi ha
  if (!s.portal && !s.boss) surt(s, dt);
  const { L } = s.gra;
  if (!L.length) return;
  const h = s.hero;
  for (const o of L) {
    if (o.salta > 0) {
      o.salta -= dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      continue;
    }
    const d = hyp(o.x - h.x, o.y - h.y);
    // El que ha quedat massa lluny ja no hi és: n'acabarà sortint un altre
    if (d > GRANATS.perd) {
      o.gone = true;
      if (o.sol) s.gra.falta = Math.min(s.gra.falta, GRANATS.primer[0]);
    }
    if (d > GRANATS.agafa) continue;
    o.gone = true;
    s.gra.mapa += o.n;
    guanya(s, o.x, o.y, o.n);
  }
  if (L.some((o) => o.gone)) s.gra.L = L.filter((o) => !o.gone);
}
