// rooms.js — generació de sales: la forma (columnes, illes, murs) i, al voltant, roques, cristalls, gerres, forats i enemics.
import { RW, RH } from './scene.js';
import { rng } from './ink.js';
import { ENEMIES, PROPS, TRAPS } from './data.js';
import { GAP } from './sim.js';

export const START = [RW / 2, RH - 28];

const hyp = Math.hypot;

// Col·loca n peces evitant que se solapin amb les ja posades.
function place(R, taken, n, r, o = {}) {
  const { gap = 6, x0 = 16, x1 = RW - 16, y0 = 20, y1 = RH - 20, keep = 44 } = o;
  const out = [];
  for (let i = 0; i < n; i++) {
    for (let tries = 0; tries < 60; tries++) {
      const x = x0 + R() * (x1 - x0);
      const y = y0 + R() * (y1 - y0);
      if (hyp(x - START[0], y - START[1]) < keep) continue;
      if (taken.some((t) => hyp(x - t.x, y - t.y) < r + t.r + gap)) continue;
      const it = { x: Math.round(x), y: Math.round(y), r };
      taken.push(it);
      out.push(it);
      break;
    }
  }
  return out;
}

// ---------- Formes de sala ----------
// Peces fixes que es posen abans de repartir la resta a l'atzar. Cada forma té unes quantes variants.
// Sempre queda lliure la part de baix (d'on surt l'heroi) i cap pas fa menys de 36 d'ample.
// `keep(x, y, r)` reserva un tros de terra (els passos entre murs) perquè no hi caigui cap forat ni cap pedra.
export const SHAPES = ['oberta', 'columnes', 'illes', 'passadis'];
const CX = RW / 2;
const LAYOUT = {
  oberta() {},
  columnes(R, put) {
    const v = Math.floor(R() * 3);
    if (v === 0) {
      // Dues fileres
      for (const y of [72, 130, 188]) for (const x of [CX - 38, CX + 38]) put('columna', x, y);
    } else if (v === 1) {
      // Com el cinc d'un dau
      for (const [x, y] of [[CX - 42, 76], [CX + 42, 76], [CX, 132], [CX - 42, 188], [CX + 42, 188]]) put('columna', x, y);
    } else {
      // Rotllana
      for (let i = 0; i < 6; i++) put('columna', CX + Math.cos((i * Math.PI) / 3 + Math.PI / 6) * 50, 132 + Math.sin((i * Math.PI) / 3 + Math.PI / 6) * 58);
    }
  },
  illes(R, put, spots) {
    // Dues o tres illes de pedra: tres roques que es toquen
    const n = R() < 0.45 ? 3 : 2;
    for (const c of spots(n, 20, { gap: 24, x0: 30, x1: RW - 30, y0: 64, y1: RH - 96, keep: 70 })) {
      const a0 = R() * Math.PI * 2;
      for (let i = 0; i < 3; i++) put('roca', c.x + Math.cos(a0 + (i * Math.PI * 2) / 3) * 9.9, c.y + Math.sin(a0 + (i * Math.PI * 2) / 3) * 9.9, false);
    }
  },
  passadis(R, put, spots, keep) {
    const v = Math.floor(R() * 3);
    const side = R() < 0.5 ? 1 : -1;
    if (v === 0) {
      // Dos murs travessats, un a cada banda: el camí fa una essa
      for (const [k, y] of [[side, 192], [-side, 112]]) {
        for (const i of [0, 1]) put('mur', k > 0 ? 25 + i * 52 : RW - 25 - i * 52, y);
        keep(k > 0 ? RW - 38 : 38, y, 26);
      }
    } else if (v === 1) {
      // Un mur al mig, amb pas pels dos costats
      for (const k of [-1, 1]) {
        put('mur', CX + k * 26, 150);
        keep(CX + k * (CX - 18), 150, 16);
      }
    } else {
      // Dos murs dempeus: tres carrers
      for (const x of [CX - 30, CX + 30]) for (const i of [0, 1]) put('mur_dret', x, 96 + i * 44);
    }
  },
};

// Sala de combat aleatòria. `pool` és la llista d'enemics possibles amb el seu pes; `shape`, la forma de la sala.
export function combatRoom(seed, o = {}) {
  const { pool = [['rata', 1]], count = 4, pits = 0, rocks = 2, crystals = 1, jars = 2, keepTop = false, spikes = 0, lava = 0, rodes = 0, bumpers = 0, carbasses = 0, gaps = 0, fixed = [], room = [], drusa = 0, shape = 'oberta', secret = false, altar = false, squad = null } = o;
  const R = rng(seed * 13 + 5);
  const taken = [];
  // Espai reservat al centre de dalt (cap final, cofre, botiga...)
  if (keepTop) taken.push({ x: RW / 2, y: RH * 0.34, r: 30 });
  const spec = { seed, shape, start: START.slice(), enemies: [], props: [], pits: [], gaps: [], traps: [] };
  // Peces que van sempre al mateix lloc (els contrapesos d'un cap) i l'espai d'un cap que no surt a dalt
  for (const [x, y] of room) taken.push({ x, y, r: 34 });
  for (const p of fixed) {
    spec.props.push({ ...p });
    taken.push({ x: p.x, y: p.y, r: PROPS[p.type].r + 10 });
  }
  if (altar) {
    // Altar al mig de la sala: els enemics el guarden i no s'hi pot fer cap ofrena fins que no en queda cap
    const y = Math.round(RH * 0.42);
    spec.props.push({ type: 'altar', x: RW / 2, y });
    taken.push({ x: RW / 2, y, r: PROPS.altar.r + 9 });
  }
  if (shape !== 'oberta') {
    // Generador propi, perquè la resta de la sala no depengui de la variant que surti
    const S = rng(seed * 29 + 7);
    const put = (type, x, y, mark = true) => {
      const d = PROPS[type];
      spec.props.push({ type, x: Math.round(x), y: Math.round(y) });
      if (!mark) return;
      if (!d.box) return void taken.push({ x, y, r: d.r });
      // Un mur ocupa una tira: uns quants cercles al llarg
      const [hw, hh] = d.box;
      const r = Math.min(hw, hh) + 2;
      for (let k = -Math.max(hw, hh) + r - 2; k <= Math.max(hw, hh) - r + 2.01; k += r) taken.push(hw > hh ? { x: x + k, y, r } : { x, y: y + k, r });
    };
    LAYOUT[shape](S, put, (n, r, opt) => place(S, taken, n, r, opt), (x, y, r) => taken.push({ x, y, r }));
  }
  if (gaps) {
    // Trossos de barana que falten, una vegada a cada banda, on cap mur no els tapi
    const S = rng(seed * 53 + 17);
    let side = S() < 0.5 ? -1 : 1;
    for (let tries = 0; tries < 40 && spec.gaps.length < gaps; tries++) {
      const y = GAP.at[Math.floor(S() * GAP.at.length)];
      const x = side < 0 ? 0 : RW;
      const near = (t) => Math.abs(t.y - y) < GAP.len / 2 + t.r && Math.abs(t.x - x) < 20 + t.r;
      if (!taken.some(near)) {
        spec.gaps.push({ side, y0: y - GAP.len / 2, y1: y + GAP.len / 2 });
        taken.push({ x, y, r: 20 });
      }
      side = -side;
    }
  }
  if (secret) {
    // Secret: un tros de paret esquerdada en un dels costats, allà on no hi hagi cap mur
    const S = rng(seed * 41 + 9);
    const r = PROPS.esquerda.r;
    for (let tries = 0; tries < 12; tries++) {
      const x = S() < 0.5 ? 3 : RW - 3;
      const y = Math.round(64 + S() * (RH - 160));
      if (taken.some((t) => hyp(x - t.x, y - t.y) < r + t.r + 8)) continue;
      spec.props.push({ type: 'esquerda', x, y });
      taken.push({ x, y, r: r + 3 });
      break;
    }
  }

  for (const p of place(R, taken, pits, 17, { gap: 14, x0: 26, x1: RW - 26, y0: 40, y1: RH - 70, keep: 60 })) {
    const rx = 13 + R() * 6;
    const ry = 10 + R() * 4;
    spec.pits.push({ x: p.x, y: p.y, rx, ry, seed: Math.floor(R() * 1e6) });
  }
  // Perills fixos: bassals de lava i plaques de punxes (alternen el torn en què piquen)
  for (const p of place(R, taken, lava, TRAPS.lava.r + 2, { gap: 12, x0: 24, x1: RW - 24, y0: 44, y1: RH - 74, keep: 64 })) {
    spec.traps.push({ kind: 'lava', x: p.x, y: p.y, r: Math.round(TRAPS.lava.r - 2 + R() * 4), seed: Math.floor(R() * 1e6) });
  }
  for (const p of place(R, taken, spikes, TRAPS.punxes.r, { gap: 10, x0: 20, x1: RW - 20, y0: 40, y1: RH - 64, keep: 54 })) {
    spec.traps.push({ kind: 'punxes', x: p.x, y: p.y, phase: spec.traps.length % 2, seed: Math.floor(R() * 1e6) });
  }
  // Rodes dentades: a prop del mig, que és per on passen més llançaments. dir: cap on giren
  for (const p of place(R, taken, rodes, TRAPS.roda.r, { gap: 9, x0: 30, x1: RW - 30, y0: 56, y1: RH - 78, keep: 62 })) {
    const n = Math.floor(R() * 1e6);
    spec.traps.push({ kind: 'roda', x: p.x, y: p.y, dir: n % 2 ? 1 : -1, seed: n });
  }
  for (const p of place(R, taken, bumpers, PROPS.bolet_salt.r, { gap: 18, x0: 22, x1: RW - 22, y0: 44, y1: RH - 66, keep: 56 })) spec.props.push({ type: 'bolet_salt', x: p.x, y: p.y });
  // Druses: lluny de la sortida i amb prou pas al voltant per estampar-hi algú sense haver-hi de rebotar
  for (const p of place(R, taken, drusa, PROPS.drusa.r, { gap: 18, x0: 24, x1: RW - 24, y0: 48, y1: RH - 70, keep: 60 })) spec.props.push({ type: 'drusa', x: p.x, y: p.y });
  // Carbasses: per on passen els llançaments, i amb lloc al voltant per poder-les picar de qualsevol costat
  for (const p of place(R, taken, carbasses, PROPS.carbassa.r, { gap: 15, x0: 26, x1: RW - 26, y0: 62, y1: RH - 78, keep: 44 })) spec.props.push({ type: 'carbassa', x: p.x, y: p.y });
  for (const p of place(R, taken, rocks, PROPS.roca.r, { gap: 16, y0: 40, y1: RH - 60 })) spec.props.push({ type: 'roca', x: p.x, y: p.y });
  for (const p of place(R, taken, crystals, PROPS.cristall.r, { gap: 14, y0: 34, y1: RH - 70 })) spec.props.push({ type: 'cristall', x: p.x, y: p.y });
  for (const p of place(R, taken, jars, PROPS.gerra.r, { gap: 3, keep: 30, y0: 34 })) spec.props.push({ type: 'gerra', x: p.x, y: p.y });

  // Grup pensat: el primer va al davant i els altres, darrere seu. Té un generador propi, per no moure la resta de la sala
  if (squad) {
    const S = rng(seed * 47 + 21);
    for (let tries = 0; tries < 40; tries++) {
      const x = 34 + S() * (RW - 68);
      const y = 92 + S() * (RH * 0.62 - 92);
      const side = S() < 0.5 ? 1 : -1;
      const at = squad.map((type, i) => {
        const r = ENEMIES[type].r;
        const back = Math.ceil(i / 2);
        return { type, r, x: Math.round(x + (i === 0 ? 0 : (i % 2 ? side : -side) * (squad.length > 2 ? 17 : 9))), y: Math.round(y - back * 27) };
      });
      const bad = (p) => p.x < p.r + 5 || p.x > RW - p.r - 5 || p.y < 20 || hyp(p.x - START[0], p.y - START[1]) < 74 || taken.some((t) => hyp(p.x - t.x, p.y - t.y) < p.r + t.r + 4);
      if (at.some(bad)) continue;
      for (const p of at) {
        spec.enemies.push({ type: p.type, x: p.x, y: p.y });
        taken.push({ x: p.x, y: p.y, r: p.r });
      }
      break;
    }
  }

  // Cada entrada de `pool` és [tipus, pes, màxim per sala]; sense màxim, tants com en surtin
  const total = pool.reduce((a, b) => a + b[1], 0);
  const made = {};
  for (const e of spec.enemies) made[e.type] = (made[e.type] || 0) + 1;
  for (let i = spec.enemies.length; i < (total > 0 ? count : 0); i++) {
    let k = R() * total;
    let pick = pool[0];
    for (const p of pool) {
      k -= p[1];
      if (k <= 0) {
        pick = p;
        break;
      }
    }
    if (pick[2] && (made[pick[0]] || 0) >= pick[2]) pick = pool.find((p) => !p[2]) || pick;
    const type = pick[0];
    made[type] = (made[type] || 0) + 1;
    const d = ENEMIES[type];
    const [p] = place(R, taken, 1, d.r, { gap: 9, y0: 22, y1: RH * 0.62, keep: 80 });
    if (p) spec.enemies.push({ type, x: p.x, y: p.y });
  }
  return spec;
}
