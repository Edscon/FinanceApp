// Camí a peu dins d'una sala neta: el més curt d'un punt a un altre sense tocar res. Primer es busca sobre una quadrícula
// i després es tensa, com una corda, perquè no es vegin els quadrats.
import { RW, RH } from './scene.js';

const C = 8; // costat de la quadrícula
const NX = Math.floor(RW / C);
const NY = Math.floor(RH / C);
const VEINS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

// Es pot anar recte de `a` a `b`? Es mira cada 3 unitats
function recte(a, b, free) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let t = 3; t < d; t += 3) if (!free(a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d)) return false;
  return true;
}

// Punts per on cal passar per anar de (x0, y0) a (x1, y1), tots dos inclosos. free(x, y): si s'hi pot ser.
// Si no hi ha camí, torna null.
export function route(x0, y0, x1, y1, free) {
  const a = [x0, y0];
  const z = [x1, y1];
  if (recte(a, z, free)) return [a, z];
  const n = (NX + 1) * (NY + 1);
  const at = (i) => [(i % (NX + 1)) * C, Math.floor(i / (NX + 1)) * C];
  const cost = new Float32Array(n).fill(Infinity);
  const from = new Int16Array(n).fill(-1);
  const open = [];
  const ok = new Int8Array(n); // 0 = no s'ha mirat, 1 = lliure, -1 = no
  const lliure = (i) => (ok[i] || (ok[i] = free(...at(i)) ? 1 : -1)) > 0;
  // Es comença per tots els punts de la quadrícula que es veuen des d'on s'és
  for (let i = 0; i < n; i++) {
    const p = at(i);
    const d = Math.hypot(p[0] - x0, p[1] - y0);
    if (d > C * 2.2 || !lliure(i) || !recte(a, p, free)) continue;
    cost[i] = d;
    open.push(i);
  }
  let end = -1;
  while (open.length) {
    // Són pocs punts: es busca el més prometedor a ull
    let k = 0;
    let top = Infinity;
    for (let j = 0; j < open.length; j++) {
      const p = at(open[j]);
      const f = cost[open[j]] + Math.hypot(p[0] - x1, p[1] - y1);
      if (f < top) [top, k] = [f, j];
    }
    const i = open.splice(k, 1)[0];
    const p = at(i);
    if (Math.hypot(p[0] - x1, p[1] - y1) <= C * 2.2 && recte(p, z, free)) {
      end = i;
      break;
    }
    const cx = i % (NX + 1);
    const cy = Math.floor(i / (NX + 1));
    for (const [dx, dy, w] of VEINS) {
      const x = cx + dx;
      const y = cy + dy;
      if (x < 0 || y < 0 || x > NX || y > NY) continue;
      const j = y * (NX + 1) + x;
      const c = cost[i] + w * C;
      if (c >= cost[j] - 0.01 || !lliure(j) || !recte(p, at(j), free)) continue;
      if (cost[j] === Infinity) open.push(j);
      cost[j] = c;
      from[j] = i;
    }
  }
  if (end < 0) return null;
  const pts = [z];
  for (let i = end; i >= 0; i = from[i]) pts.push(at(i));
  pts.push(a);
  pts.reverse();
  // Es tensa: de cada punt, fins al més llunyà que es vegi
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; ) {
    let j = pts.length - 1;
    while (j > i + 1 && !recte(pts[i], pts[j], free)) j--;
    out.push(pts[j]);
    i = j;
  }
  return out;
}
