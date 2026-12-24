// volum.js — acaba el dibuix d'una maqueta: el pintat a sota i les línies a pinzell a sobre.
import { tret, vora, faceta, rng } from './ploma.js';
import { halo } from './halo.js';
export async function carrega(nom, dir = 'vol') {
  const v = '?' + Date.now();
  const [j, b] = await Promise.all([fetch(`${dir}/${nom}.json${v}`).then((r) => r.json()), fetch(`${dir}/${nom}.png${v}`).then((r) => r.blob())]);
  return { ...j, im: await createImageBitmap(b) };
}
// La mateixa línia una mica corrida, com quan es torna a passar
const corre = (P, d, a, b) => {
  const n = P.length;
  const q = [];
  for (let i = Math.floor(n * a); i < Math.ceil(n * b); i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[Math.min(n - 1, i + 1)];
    const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    q.push([P[i][0] - ((p1[1] - p0[1]) / l) * d, P[i][1] + ((p1[0] - p0[0]) / l) * d]);
  }
  return q;
};
const llarg = (P) => P.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
export function dibuixa(c, d, o = {}) {
  const g = o.gruix || 1;
  c.imageSmoothingQuality = 'high';
  c.drawImage(d.im, -d.U / 2, -d.y0, d.U, d.H || d.U);
  const L = d.linies.map((l, i) => ({ ...l, i, m: l.p.reduce((t, p) => t + p[2], 0) / l.p.length }));
  // primer els plecs, després les juntes i al final el contorn
  L.sort((a, b) => (b.t > 2) - (a.t > 2) || b.t - a.t || a.i - b.i);
  for (const l of L) {
    const s = l.i * 13 + 7;
    const R = rng(s);
    const P = l.t >= 4 || l.p.length < 9 ? l.p : faceta(l.p);
    const T = llarg(P);
    if (l.t >= 3) {
      tret(c, P, l.w * g, s, { color: l.c, ini: 0.6, fi: 0.06, cua: l.t === 3 ? 0.55 : 0.25, sec: 0, tremola: 0.9, a: l.a ?? 0.86 });
      if (!l.c && T > 1.2 && R() < 0.6) tret(c, corre(P, 0.13 + R() * 0.1, R() * 0.3, 0.6 + R() * 0.4), 0.13, s + 3, { ini: 0.4, fi: 0.05, sec: 0, a: 0.4 });
      continue;
    }
    if (l.v) P.volta = true;
    const w = l.w * g;
    if (w * l.m < 0.56) {
      // línia de dins: prima, de llapis tou, i repassada
      vora(c, s, [P], w * 0.86, { pes: 0, color: l.c, a: l.a ?? 0.9, passa: l.v ? undefined : l.w * 0.2 });
      if (T > 1.6 && R() < 0.75) tret(c, corre(P, (R() < 0.5 ? -1 : 1) * (0.14 + R() * 0.12), R() * 0.35, 0.55 + R() * 0.45), 0.14, s + 3, { ini: 0.4, fi: 0.05, sec: 0, a: 0.42 });
      continue;
    }
    vora(c, s, [P], w, { pes: 0, color: l.c, a: l.a, passa: l.v ? undefined : l.w * 0.2 });
    // el pinzell sec deixa pèls clars al llarg del traç, i algun de fosc a fora
    if (T > 2.5) for (let k = 0; k < 2 + T / 6; k++) {
      const a = R() * 0.7;
      const b = Math.min(1, a + (1.6 + R() * 4) / T);
      const q = w * l.m * 0.62;
      const fora = R() < 0.34;
      const z = corre(P, (R() < 0.5 ? -1 : 1) * q * (fora ? 0.5 + R() * 0.22 : R() * 0.34), a, b);
      if (z.length > 3) tret(c, z, fora ? 0.12 : 0.085, s + 40 + k, { color: fora ? undefined : '#6d625f', ini: 0.2, fi: 0.05, sec: 0, a: fora ? 0.55 : 0.34, tremola: 0.7 });
    }
  }
  for (const [x, y, r, col, a] of d.halos) halo(c, x, y, r, col, a);
}
