// eixam-tranquils.js — L'Eixam: els monstres tranquils. A cada mapa n'hi ha d'una mena, grossos i sols, que pasturen o dormen i no fan cas de ningú: només
// ataquen si se'ls pega. Mentre l'heroi és lluny, cap atac no els busca ni els toca; si s'hi acosta prou, sí, i així és ell qui decideix. Deixen un cofre
// sense res de comú i més granats que un enemic fort.
import { FOES, NITS, CALMA, TRANQUILS } from './eixam-dades.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// El que en guarda la partida. t: segons fins al següent. n: quants n'han sortit. morts: els que s'han vençut
export const nous = () => ({ t: CALMA.primer, n: 0, morts: 0 });

// U: el que cal del motor (vegeu eixam.js): spawn, clar, atzar, duresaFort, cofre, or, queda
export function tranquils(U) {
  // N'hi posa un al camp, en un lloc net. on: [x, y], per a proves
  function posa(s, on = null) {
    const type = TRANQUILS[s.nit];
    const q = s.tranq;
    const r = U.atzar(s, 641, q.n++);
    const [a, b] = CALMA.prop;
    const [x, y] = on || U.clar(s, r, a + r() * b, r() * TAU);
    const fort = NITS[s.nit].elits[0];
    const e = U.spawn(s, type, x, y, { force: true, hpk: (U.duresaFort(s, fort) * FOES[fort].hp * CALMA.vida) / FOES[type].hp });
    Object.assign(e, { calm: true, sota: true, wait: 1 + 2 * r(), face: r() < 0.5 ? -1 : 1, an: r() * TAU });
    return e;
  }

  function pas(s, dt) {
    if (s.phase !== 'joc' || s.far || !TRANQUILS[s.nit]) return;
    const h = s.hero;
    const q = s.tranq;
    let vius = 0;
    for (const e of s.foes) {
      if (e.dead || !e.calm) continue;
      const D = hyp(e.x - h.x, e.y - h.y);
      if (D > CALMA.lluny) {
        e.dead = e.left = true;
        continue;
      }
      vius++;
      e.sota = D > CALMA.r || e.dir != null; // només se'l pot tocar de prop
      if (D < CALMA.veu && !e.did) {
        e.did = s.t;
        s.events.push({ t: 'tranquil', x: e.x, y: e.y, type: e.type, id: e.id });
      }
    }
    if (s.boss || s.portal || U.queda(s) < CALMA.fi) return;
    if ((q.t -= dt) > 0) return;
    if (vius < CALMA.vius) posa(s);
    q.t = CALMA.cada[0] + s.rnd() * CALMA.cada[1];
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
    U.or(s, U.grapat(s, CALMA.or));
    U.cofre(s, `calma${e.id}`, e.x, e.y);
  }

  return { posa, pas, pastura, desperta, mort };
}
