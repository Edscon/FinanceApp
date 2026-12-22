// rooms.js — generació de sales: col·loca roques, cristalls, gerres, forats i enemics.
import { RW, RH } from './scene.js';
import { rng } from './ink.js';
import { ENEMIES, PROPS } from './data.js';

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

// Sala de combat aleatòria. `pool` és la llista d'enemics possibles amb el seu pes.
export function combatRoom(seed, o = {}) {
  const { pool = [['rata', 1]], count = 4, pits = 0, rocks = 2, crystals = 1, jars = 2, keepTop = false } = o;
  const R = rng(seed * 13 + 5);
  const taken = [];
  // Espai reservat al centre de dalt (cap final, cofre, botiga...)
  if (keepTop) taken.push({ x: RW / 2, y: RH * 0.34, r: 30 });
  const spec = { seed, start: START.slice(), enemies: [], props: [], pits: [] };

  for (const p of place(R, taken, pits, 17, { gap: 14, x0: 26, x1: RW - 26, y0: 40, y1: RH - 70, keep: 60 })) {
    const rx = 13 + R() * 6;
    const ry = 10 + R() * 4;
    spec.pits.push({ x: p.x, y: p.y, rx, ry, seed: Math.floor(R() * 1e6) });
  }
  for (const p of place(R, taken, rocks, PROPS.roca.r, { gap: 16, y0: 40, y1: RH - 60 })) spec.props.push({ type: 'roca', x: p.x, y: p.y });
  for (const p of place(R, taken, crystals, PROPS.cristall.r, { gap: 14, y0: 34, y1: RH - 70 })) spec.props.push({ type: 'cristall', x: p.x, y: p.y });
  for (const p of place(R, taken, jars, PROPS.gerra.r, { gap: 3, keep: 30, y0: 34 })) spec.props.push({ type: 'gerra', x: p.x, y: p.y });

  const total = pool.reduce((a, b) => a + b[1], 0);
  for (let i = 0; i < (total > 0 ? count : 0); i++) {
    let k = R() * total;
    let type = pool[0][0];
    for (const [t, w] of pool) {
      k -= w;
      if (k <= 0) {
        type = t;
        break;
      }
    }
    const d = ENEMIES[type];
    const [p] = place(R, taken, 1, d.r, { gap: 9, y0: 22, y1: RH * 0.62, keep: 80 });
    if (p) spec.enemies.push({ type, x: p.x, y: p.y });
  }
  return spec;
}
