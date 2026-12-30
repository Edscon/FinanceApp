// eixam-tranquils.js — L'Eixam: el monstre tranquil. Cada mapa té el seu, gros i sol, que pastura o dorm i no fa cas de ningú: només ataca si se li pega. Mentre
// l'heroi és lluny, cap atac no el busca ni el toca; si s'hi acosta prou, sí, i així és ell qui decideix. En surt un, i prou, en tota la partida, i deixa un
// cofre que només té ell, amb safirs.
import { FOES, CALMA, TRANQUILS } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// El que en guarda la partida. t: els segons que falten perquè surti (null: encara no s'ha decidit). vist: ja ha sortit a la pantalla, i no en vindrà cap més.
// n: les vegades que s'ha posat al camp. morts: els que s'han vençut
export const nous = () => ({ t: null, vist: false, n: 0, morts: 0 });

// U: el que cal del motor (vegeu eixam.js): spawn, clar, atzar, duresaFort, cofre, or, queda
export function tranquils(U) {
  // N'hi posa un al camp, en un lloc net. on: [x, y], per a proves
  function posa(s, on = null) {
    const type = TRANQUILS[s.nit];
    const q = s.tranq;
    const r = U.atzar(s, 641, q.n++);
    // Per un costat o per l'altre, just fora de la pantalla: que l'heroi se'l trobi, i no que li aparegui al davant
    const an = (r() - 0.5) * CALMA.obert;
    const d = Math.min((s.view[0] + CALMA.vora) / Math.cos(an), (s.view[1] + CALMA.vora) / Math.max(1e-6, Math.abs(Math.sin(an))));
    const [x, y] = on || U.clar(s, r, d + r() * 24, r() < 0.5 ? an : Math.PI - an);
    const e = U.spawn(s, type, x, y, { force: true, hpk: U.duresaFort(s, type) });
    Object.assign(e, { calm: true, sota: true, wait: 1 + 2 * r(), face: r() < 0.5 ? -1 : 1, an: r() * TAU });
    return e;
  }

  function pas(s, dt) {
    if (s.phase !== 'joc' || s.far || !TRANQUILS[s.nit]) return;
    const h = s.hero;
    const q = s.tranq;
    let viu = false;
    for (const e of s.foes) {
      if (e.dead || !e.calm) continue;
      const D = hyp(e.x - h.x, e.y - h.y);
      if (Math.abs(e.x - h.x) < s.view[0] && Math.abs(e.y - h.y) < s.view[1]) q.vist = true;
      // Si encara no l'ha vist, el trobarà en un altre lloc; un cop vist, es queda on és
      if (D > CALMA.lluny && !q.vist) {
        e.dead = e.left = true;
        q.t = CALMA.torna;
        continue;
      }
      viu = true;
      e.sota = D > CALMA.r || e.dir != null; // només se'l pot tocar de prop
      if (D < CALMA.veu && !e.did) {
        e.did = s.t;
        s.events.push({ t: 'tranquil', x: e.x, y: e.y, type: e.type, id: e.id });
      }
    }
    if (viu || q.vist || s.boss || s.portal || U.queda(s) < CALMA.fi) return;
    if (q.t == null) q.t = CALMA.surt[0] + U.atzar(s, 643, 0)() * CALMA.surt[1];
    if ((q.t -= dt) <= 0) posa(s);
  }

  // El que fa mentre està tranquil: unes passes, i una estona quiet. Si l'eixam es retira, se'n va amb tots
  function pastura(s, e, dt) {
    if ((e.wait -= dt) <= 0) {
      const camina = e.st !== 'pasta';
      Object.assign(e, { st: camina ? 'pasta' : null, wait: camina ? 1.4 + s.rnd() * 1.4 : 2.6 + s.rnd() * 3 });
      if (camina) e.an += (s.rnd() - 0.5) * 2.4;
    }
    const v = e.st === 'pasta' && !FOES[e.type].jeu ? CALMA.v : 0;
    e.vx = Math.cos(e.an) * v;
    e.vy = Math.sin(e.an) * v * 0.7;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (Math.abs(e.vx) > 1) e.face = e.vx < 0 ? -1 : 1;
  }

  // Li han fet mal: es gira, i ja no para
  function desperta(s, e) {
    const h = s.hero;
    Object.assign(e, { calm: false, sota: false, st: null, wait: 0, an: 0, cd: 0.9, stun: Math.max(e.stun, 0.55), face: h.x < e.x ? -1 : 1 });
    s.events.push({ t: 'enfada', x: e.x, y: e.y, type: e.type, id: e.id });
  }

  function mort(s, e) {
    s.tranq.morts++;
    s.tranq.vist = true;
    U.or(s, U.grapat(s, CALMA.or));
    U.cofre(s, `calma${e.id}`, e.x, e.y, CALMA.safirs[s.grau] || CALMA.safirs[0]);
  }

  return { posa, pas, pastura, desperta, mort };
}
