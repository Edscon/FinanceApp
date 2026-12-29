// eixam-granats.js — L'Eixam: els granats que es troben jugant. Són pocs: uns quants escampats per terra, que no venen sols i s'han d'anar a buscar, i els
// que deixen caure els enemics forts i els tranquils, que també s'han de recollir. Els del cap final venen tots de cop. Només regles; com es veuen, a
// eixam-granats-dibuix.js.
import { GRANATS, durDe } from './eixam-dades.js';
import { hash } from './eixam-camp.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// El que en guarda la partida. n: els que s'han recollit, sense la part de més de la dificultat. L: els que hi ha a prop; els de terra porten `id`, i
// els que ha deixat algú, no
export const nous = () => ({ n: 0, L: [] });
// El que valen: com més dura és la partida, més
export const total = (s) => Math.round(s.gra.n * (1 + durDe(s).premi));

// El que se'n desa: els de terra es tornen a posar sols en reprendre la partida
export const desa = (s) => ({ n: s.gra.n, L: s.gra.L.filter((o) => !o.id) });

// Els de terra que hi ha a prop: per a la mateixa llavor, sempre són al mateix lloc
export function entorn(s) {
  const { casella: C, part, grossos, gros, lluny } = GRANATS.terra;
  s.gra.L = s.gra.L.filter((o) => !o.id);
  if (s.solt || s.far) return;
  const h = s.hero;
  const [i0, j0] = [Math.floor(h.x / C), Math.floor(h.y / C)];
  for (let i = i0 - 3; i <= i0 + 3; i++) {
    for (let j = j0 - 4; j <= j0 + 4; j++) {
      const id = `g${i},${j}`;
      const k = hash(i, j, s.seed + 81);
      if (k > part || s.broken.has(id)) continue;
      const x = (i + 0.15 + 0.7 * hash(i, j, s.seed + 82)) * C;
      const y = (j + 0.15 + 0.7 * hash(i, j, s.seed + 83)) * C;
      if (hyp(x, y) < lluny || s.coses.some((c) => !c.trencada && Math.abs(c.cx - x) < c.a + c.r + 6 && Math.abs(c.cy - y) < c.r + 9)) continue;
      s.gra.L.push({ id, x, y, n: k < part * grossos ? gros : 1 });
    }
  }
}

// En cauen n d'algú: boten una mica i es queden a terra
export function cau(s, x, y, n) {
  if (s.solt) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + s.rnd() * 1.4;
    const v = 34 + 30 * s.rnd();
    s.gra.L.push({ x, y, n: 1, salta: 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 });
  }
}
function guanya(s, x, y, n, cap = false) {
  const abans = total(s);
  s.gra.n += n;
  s.events.push({ t: 'granat', x, y, n: total(s) - abans, cap });
}
// Un cap final vençut: els seus i els que hi havia a terra de tots els altres venen sols
export function delCap(s, e) {
  const caiguts = s.gra.L.filter((o) => !o.id);
  s.gra.L = s.gra.L.filter((o) => o.id);
  guanya(s, e.x, e.y, GRANATS.cap + caiguts.reduce((k, o) => k + o.n, 0), true);
}

export function pas(s, dt) {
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
    if (hyp(o.x - h.x, o.y - h.y) > GRANATS.agafa) continue;
    o.gone = true;
    if (o.id) s.broken.add(o.id);
    guanya(s, o.x, o.y, o.n);
  }
  if (L.some((o) => o.gone)) s.gra.L = L.filter((o) => !o.gone);
}
