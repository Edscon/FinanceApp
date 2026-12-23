// ink.js — primitives de dibuix "a tinta": traç irregular fet a mà, farcit pintat i brillantors.
// Tot es dibuixa en unitats lògiques; qui crida ja ha escalat el context.

export const INK = '#0c0b0e';

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(i, seed) {
  let h = (Math.imul(i | 0, 374761393) + Math.imul(seed | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Soroll suau 1D en [-1, 1]
export function noise1(x, seed) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i, seed) * (1 - u) + hash(i + 1, seed) * u) * 2 - 1;
}

// Corba de Catmull-Rom. Un punt [x, y, 1] és una cantonada viva.
export function curve(P, closed = true, step = 0.8) {
  const n = P.length;
  if (n < 2) return P.map((p) => [p[0], p[1]]);
  const sharp = [];
  for (let i = 0; i < n; i++) if (P[i][2]) sharp.push(i);
  const out = [];
  const seg = (p0, p1, p2, p3) => {
    const d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const k = Math.max(2, Math.ceil(d / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  };
  if (closed && sharp.length === 0) {
    for (let i = 0; i < n; i++) seg(P[(i - 1 + n) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]);
    return out;
  }
  // Trams oberts entre cantonades vives
  const runs = [];
  if (closed) {
    for (let s = 0; s < sharp.length; s++) {
      const a = sharp[s];
      const b = sharp[(s + 1) % sharp.length];
      const run = [];
      let i = a;
      do {
        run.push(P[i]);
        i = (i + 1) % n;
      } while (i !== b);
      run.push(P[b]);
      runs.push(run);
    }
  } else {
    let run = [P[0]];
    for (let i = 1; i < n; i++) {
      run.push(P[i]);
      if (P[i][2] && i < n - 1) {
        runs.push(run);
        run = [P[i]];
      }
    }
    runs.push(run);
  }
  for (const r of runs) {
    const m = r.length;
    for (let i = 0; i < m - 1; i++) seg(r[Math.max(0, i - 1)], r[i], r[i + 1], r[Math.min(m - 1, i + 2)]);
  }
  if (!closed) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}

// Punts de control d'una el·lipse una mica irregular
export function oval(cx, cy, rx, ry, seed = 1, irregular = 0.05, n = 10) {
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + noise1(i * 1.7, seed) * irregular;
    P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return P;
}

export function trace(ctx, pts, closed = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (closed) ctx.closePath();
}

// El pinzell de debò (ploma.js) s'endolla aquí en carregar-se: així tot el joc dibuixa amb la mateixa mà
let pinzell = null;
export const setPinzell = (p) => { pinzell = p; };

// Traç de tinta: gruix variable, tremolor i una segona passada fina (aspecte d'esbós).
export function ink(ctx, pts, o = {}) {
  if (pinzell) return pinzell.ink(ctx, pts, o);
  const { w = 1, color = INK, seed = 1, closed = true, taper = !closed, amp = 0.13, passes = 2, alpha = 1 } = o;
  const n = pts.length;
  if (n < 2) return;
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[n - 1] || 1;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let pass = 0; pass < passes; pass++) {
    const s1 = seed * 31 + pass * 17;
    const base = pass === 0 ? w : w * 0.4;
    const drift = pass === 0 ? 0 : 0.2 + amp;
    ctx.globalAlpha = alpha * (pass === 0 ? 1 : 0.45);
    let px = 0;
    let py = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(n - 1, i + 1)];
      let nx = -(b[1] - a[1]);
      let ny = b[0] - a[0];
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      const L = len[i];
      const d = noise1(L * 0.55, s1) * amp + noise1(L * 0.13, s1 + 5) * drift;
      const x = pts[i][0] + nx * d;
      const y = pts[i][1] + ny * d;
      if (i > 0) {
        let ww = base * (0.72 + 0.5 * (noise1(L * 0.22, s1 + 9) * 0.5 + 0.5));
        if (taper) {
          const t = L / total;
          ww *= Math.min(1, 0.25 + Math.min(t, 1 - t) * 5);
        }
        ctx.lineWidth = ww;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      px = x;
      py = y;
    }
  }
  ctx.restore();
}

function bounds(pts) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

// Farcit pintat: color base, ombra suau, llum i pinzellades seques.
export function paint(ctx, pts, o = {}) {
  if (pinzell) return pinzell.paint(ctx, pts, o);
  const { fill = '#8d877e', shade = 0.42, light = 0.16, seed = 1 } = o;
  const b = bounds(pts);
  const r = Math.max(b.w, b.h);
  ctx.save();
  trace(ctx, pts, true);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.clip();
  if (shade > 0) {
    const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w * 0.75, b.y + b.h);
    g.addColorStop(0, 'rgba(8,6,12,0)');
    g.addColorStop(0.5, `rgba(8,6,12,${shade * 0.35})`);
    g.addColorStop(1, `rgba(8,6,12,${shade})`);
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
  }
  if (light > 0) {
    const g = ctx.createRadialGradient(b.x + b.w * 0.3, b.y + b.h * 0.24, 0, b.x + b.w * 0.3, b.y + b.h * 0.24, r * 0.6);
    g.addColorStop(0, `rgba(255,248,235,${light})`);
    g.addColorStop(1, 'rgba(255,248,235,0)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
  }
  // Ombrejat a ratlles fines al costat fosc (baix a la dreta), com en un esbós a ploma
  const hatch = o.hatch === undefined ? (shade > 0.25 && r > 7 ? Math.min(6, Math.round(r / 3.2)) : 0) : o.hatch;
  if (hatch > 0) {
    const R = rng(seed * 7 + 3);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(9,8,12,0.3)';
    ctx.lineWidth = 0.3;
    const gap = Math.max(1.05, r * 0.085);
    for (let i = 0; i < hatch; i++) {
      // Ratlles paral·leles, a 55 graus, que s'escurcen cap a dins
      const t = i / Math.max(1, hatch - 1);
      const px = b.x + b.w * 0.98 - i * gap * 0.82;
      const py = b.y + b.h * 0.99 - i * gap * 0.57;
      const l = r * (0.42 - t * 0.2) * (0.85 + R() * 0.3);
      ctx.beginPath();
      ctx.moveTo(px + 0.57 * l * 0.5, py - 0.82 * l * 0.5);
      ctx.lineTo(px - 0.57 * l * 0.5, py + 0.82 * l * 0.5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Forma completa: farcit + contorn.
export function shape(ctx, P, o = {}) {
  const { closed = true, step = 0.8, line = 1, seed = 1, stroke = INK, raw = false } = o;
  const pts = raw ? P : curve(P, closed, step);
  if (closed && o.fill !== null) paint(ctx, pts, o);
  if (line > 0) ink(ctx, pts, { w: line, seed, closed, color: stroke, amp: o.amp, passes: o.passes, taper: o.taper });
  return pts;
}

// Línia solta (bigotis, esquerdes, ratlles)
export function stroke(ctx, P, o = {}) {
  const pts = o.raw ? P : curve(P, false, o.step || 0.8);
  ink(ctx, pts, { w: o.w || 0.7, seed: o.seed || 1, closed: false, color: o.color || INK, amp: o.amp, passes: o.passes || 1, taper: o.taper !== false, alpha: o.alpha });
}

// Halo de llum additiu
export function glow(ctx, x, y, r, color, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  ctx.drawImage(halo(color, 0.35, 0.35), x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Rodona de llum ja pintada: al mig, tota la claror; a `at` del radi, `mid`; a la vora, res.
// Copiar-la costa molt menys que tornar a calcular el degradat a cada fotograma.
const halos = new Map();
export function halo(color, at, mid) {
  const key = color + at + '/' + mid;
  let cv = halos.get(key);
  if (cv) return cv;
  if (halos.size > 80) halos.clear();
  const n = 128;
  cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, withAlpha(color, 1));
  g.addColorStop(at, withAlpha(color, mid));
  g.addColorStop(1, withAlpha(color, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
  halos.set(key, cv);
  return cv;
}

export function withAlpha(hex, a) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}

// Ull brillant: nucli clar + halo
export function ember(ctx, x, y, r, color, o = {}) {
  const { slit = 1, tilt = 0, hot = '#fff3d6', halo = 3.2 } = o;
  glow(ctx, x, y, r * halo * 0.8, color, 0.55);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * slit, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hot;
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, -r * slit * 0.15, r * 0.5, r * slit * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
