// scene.js — pinta el terra i les parets d'una sala (fons estàtic, es dibuixa un cop per sala).
import { rng, curve, ink, paint, trace, withAlpha, glow, noise1, oval } from './ink.js';

export const RW = 178; // amplada del terra
export const RH = 287; // alçada del terra
export const WALL = 9; // gruix de les parets laterals i inferior
export const WALL_TOP = 22; // alçada de la paret superior (es veu de cara)

export const THEMES = {
  cripta: { name: 'Cripta', floor: '#2a2a31', floorHi: '#3a3a44', floorLo: '#1c1c22', crack: '#0e0e12', wall: '#55525c', wallHi: '#6f6c77', wallLo: '#37353d', out: '#0b0b0e', mist: '#8fa3c4', accent: '#62eaff' },
  pantà: { name: 'Pantà', floor: '#262d27', floorHi: '#35402f', floorLo: '#191e1a', crack: '#0c100d', wall: '#4d5548', wallHi: '#69735b', wallLo: '#31372f', out: '#090b09', mist: '#9db88a', accent: '#b7f26a' },
  camp: { name: 'Campament', floor: '#2d2a28', floorHi: '#40382f', floorLo: '#1e1c1b', crack: '#110f0e', wall: '#58524c', wallHi: '#746c61', wallLo: '#393530', out: '#0b0a0a', mist: '#d9a86a', accent: '#62eaff' },
  // agate: el terra porta les bandes concèntriques d'una pedra tallada i les parets tenen dents de cristall al peu
  // El fons: pedra gairebé negra, amb un punt de blau fred
  // Torre del Rellotge: posts de fusta i pedra calenta; la Maquinària, més fosca i amb el metall més verd
  taller: { name: 'Taller', floor: '#33291f', floorHi: '#46382a', floorLo: '#221a14', crack: '#120d09', wall: '#5e5044', wallHi: '#7f6b56', wallLo: '#3b3028', out: '#0c0906', mist: '#d8b27a', accent: '#ffc45a' },
  maquina: { name: 'Maquinària', floor: '#23292b', floorHi: '#33403f', floorLo: '#171c1e', crack: '#0a0e0f', wall: '#4a5654', wallHi: '#68797a', wallLo: '#2f3837', out: '#07090a', mist: '#a9c4b4', accent: '#ffc45a' },
  campanar: { name: 'Campanar', floor: '#262c3f', floorHi: '#39425e', floorLo: '#181c2a', crack: '#0b0d15', wall: '#4d5570', wallHi: '#6d7796', wallLo: '#30364a', out: '#06080e', mist: '#a9bcec', accent: '#ffd27a' },
  // La Vetlla: un prat de nit, amb el foc al mig
  vetlla: { name: 'La Vetlla', floor: '#222e2f', floorHi: '#31443c', floorLo: '#161e22', crack: '#0a1012', wall: '#48555a', wallHi: '#677880', wallLo: '#2c363b', out: '#070a0c', mist: '#8fb4cf', accent: '#ffb35a', grass: true },
  fons: { name: 'El fons', floor: '#1c1d2a', floorHi: '#2a2c40', floorLo: '#11121b', crack: '#07070c', wall: '#3a3d55', wallHi: '#565a7c', wallLo: '#23253a', out: '#050509', mist: '#8fa6d8', accent: '#8fb4ff' },
  geoda: { name: 'Geoda', floor: '#2b2140', floorHi: '#3d2f5a', floorLo: '#1b1529', crack: '#0f0a18', wall: '#56497a', wallHi: '#7765a3', wallLo: '#352c4f', out: '#0a0710', mist: '#b9a3e8', accent: '#d9a0ff', agate: true },
  brasa: { name: 'Brasa', floor: '#2f2526', floorHi: '#44302c', floorLo: '#1f1718', crack: '#100a0b', wall: '#5a4a4a', wallHi: '#7a5d55', wallLo: '#3a2c2d', out: '#0c0808', mist: '#d98a66', accent: '#ff8a4a' },
};

// Terra de geoda: bandes d'àgata al voltant d'un cor descentrat, vetes clares i dents de cristall al peu de les parets.
// Fa servir un atzar propi perquè la resta de la sala no canviï.
function agate(ctx, t, seed) {
  const R = rng(seed + 991);
  const cx = RW * (0.3 + R() * 0.4);
  const cy = RH * (0.34 + R() * 0.3);
  const lobes = [R() * 6.28, R() * 6.28, R() * 6.28];
  for (let b = 0; b < 5; b++) {
    const r = 34 + b * 30 + R() * 8;
    const P = [];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const w = 1 + 0.13 * Math.sin(a * 2 + lobes[0]) + 0.08 * Math.sin(a * 3 + lobes[1]) + 0.05 * Math.sin(a * 5 + lobes[2]);
      P.push([cx + Math.cos(a) * r * w * 0.82, cy + Math.sin(a) * r * w * 1.12, 1]);
    }
    const pts = curve(P, true, 1.6);
    ctx.save();
    trace(ctx, pts, true);
    ctx.lineWidth = 3.4 - b * 0.35;
    ctx.strokeStyle = withAlpha(b % 2 ? t.floorLo : t.floorHi, 0.2);
    ctx.stroke();
    ctx.lineWidth = 0.45;
    ctx.strokeStyle = withAlpha(t.mist, 0.1);
    ctx.stroke();
    ctx.restore();
  }
  glow(ctx, cx, cy, 30, t.accent, 0.05);
  // Vetes: ratlles curtes i clares, com fils de quars
  for (let i = 0; i < 7; i++) {
    let x = R() * RW;
    let y = R() * RH;
    const a = R() * Math.PI * 2;
    const P = [[x, y]];
    for (let k = 0; k < 3; k++) {
      x += Math.cos(a + (R() - 0.5) * 1.1) * (5 + R() * 8);
      y += Math.sin(a + (R() - 0.5) * 1.1) * (5 + R() * 8);
      P.push([x, y, 1]);
    }
    ink(ctx, curve(P, false, 1.2), { w: 0.3, seed: seed + 400 + i * 5, closed: false, color: t.mist, amp: 0.2, passes: 1, alpha: 0.16 });
  }
  // Dents de cristall que surten de sota les parets
  const tooth = (x, y, dx, dy, len, w) => {
    const px = -dy;
    const py = dx;
    const tip = [x + dx * len, y + dy * len];
    ctx.beginPath();
    ctx.moveTo(x - px * w, y - py * w);
    ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(x + px * w, y + py * w);
    ctx.closePath();
    ctx.fillStyle = t.wallLo;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - px * w, y - py * w);
    ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(x - px * w * 0.1, y - py * w * 0.1);
    ctx.closePath();
    ctx.fillStyle = withAlpha(t.wallHi, 0.75);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - px * w, y - py * w);
    ctx.lineTo(tip[0], tip[1]);
    ctx.lineTo(x + px * w, y + py * w);
    ctx.lineWidth = 0.42;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = t.crack;
    ctx.stroke();
  };
  const row = (n, at) => {
    for (let i = 0; i < n; i++) {
      if (R() < 0.3) continue;
      const u = (i + 0.2 + R() * 0.6) / n;
      const [x, y, dx, dy] = at(u);
      const lean = (R() - 0.5) * 0.7;
      const c = Math.cos(lean);
      const s = Math.sin(lean);
      tooth(x, y, dx * c - dy * s, dx * s + dy * c, 2.6 + R() * 4.2, 1.1 + R() * 1.1);
    }
  };
  row(16, (u) => [u * RW, 0, 0, 1]);
  row(12, (u) => [u * RW, RH, 0, -1]);
  row(22, (u) => [0, u * RH, 1, 0]);
  row(22, (u) => [RW, u * RH, -1, 0]);
}

function block(ctx, x, y, w, h, t, R, seed, face) {
  const j = () => (R() - 0.5) * 1.1;
  const P = [[x + j(), y + j(), 1], [x + w + j(), y + j(), 1], [x + w + j(), y + h + j(), 1], [x + j(), y + h + j(), 1]];
  const pts = curve(P, true, 1.2);
  const tone = R();
  paint(ctx, pts, { fill: tone < 0.4 ? t.wallLo : t.wall, shade: face ? 0.42 : 0.3, light: 0.08, hatch: 0, seed });
  ink(ctx, pts, { w: 0.5, seed, closed: true, amp: 0.18, alpha: 0.9 });
  if (R() < 0.14) ink(ctx, curve([[x + w * R(), y + 1], [x + w * R(), y + h * 0.6]], false, 1), { w: 0.3, seed: seed + 1, closed: false, alpha: 0.5 });
}

// Prat: mates d'herba a tinta, més espesses a les vores, i terra cremada al voltant del foc
function meadow(ctx, t, seed) {
  const R = rng(seed + 557);
  const cx = RW / 2;
  const cy = RH * 0.5;
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 40);
  g.addColorStop(0, 'rgba(20,14,12,0.75)');
  g.addColorStop(0.55, 'rgba(38,28,22,0.45)');
  g.addColorStop(1, 'rgba(38,28,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 40, cy - 40, 80, 80);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const x = R() * RW;
    const y = R() * RH;
    const rim = Math.min(x, RW - x, y, RH - y);
    const fire = Math.hypot(x - cx, y - cy);
    const tone = R();
    if (fire < 34 || R() > (rim < 26 ? 0.95 : 0.42)) continue;
    const n = 2 + Math.floor(R() * 3);
    const h = 2.6 + R() * 3.4;
    for (let k = 0; k < n; k++) {
      const lean = (k - (n - 1) / 2) * 1.5 + (R() - 0.5) * 1.2;
      ctx.beginPath();
      ctx.moveTo(x + (k - (n - 1) / 2) * 0.7, y);
      ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h * (0.8 + R() * 0.4));
      ctx.lineWidth = 0.55;
      // Les que miren al foc, amb un punt de càlid
      ctx.strokeStyle = fire < 70 && tone < 0.6 ? withAlpha('#8a7448', 0.7) : withAlpha(tone < 0.5 ? t.floorHi : t.crack, 0.75);
      ctx.stroke();
    }
  }
  // Pedres que tanquen el foc
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + R() * 0.25;
    const x = cx + Math.cos(a) * (13 + R());
    const y = cy + 2 + Math.sin(a) * (10 + R());
    ctx.beginPath();
    ctx.ellipse(x, y, 2 + R() * 0.8, 1.5 + R() * 0.6, R() * 3, 0, 7);
    ctx.fillStyle = t.wallLo;
    ctx.fill();
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = 'rgba(8,8,10,0.9)';
    ctx.stroke();
  }
  ctx.restore();
}

export function paintRoom(ctx, theme, seed = 1, o = {}) {
  const t = theme;
  const R = rng(seed);
  const M = 40; // marge exterior pintat
  ctx.save();
  ctx.fillStyle = t.out;
  ctx.fillRect(-M, -WALL_TOP - M, RW + M * 2, RH + WALL_TOP + M * 2);

  // --- Terra ---
  ctx.fillStyle = t.floor;
  ctx.fillRect(0, 0, RW, RH);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  for (let i = 0; i < 18; i++) {
    const x = R() * RW;
    const y = R() * RH;
    const r = 30 + R() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const c = R() < 0.5 ? t.floorHi : t.floorLo;
    g.addColorStop(0, withAlpha(c, 0.38));
    g.addColorStop(1, withAlpha(c, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Lloses: contorns irregulars i incomplets, com esquerdes dibuixades
  const cols = 5;
  const rows = 8;
  const cw = RW / cols;
  const ch = RH / rows;
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      if (R() < 0.72) continue;
      const cx = (gx + 0.5) * cw + (R() - 0.5) * cw * 0.5;
      const cy = (gy + 0.5) * ch + (R() - 0.5) * ch * 0.5;
      const n = 4 + Math.floor(R() * 3);
      const rx = cw * (0.42 + R() * 0.22);
      const ry = ch * (0.4 + R() * 0.22);
      const rot = R() * Math.PI;
      const P = [];
      for (let k = 0; k < n; k++) {
        const a = rot + (k / n) * Math.PI * 2 + (R() - 0.5) * 0.5;
        const rr = 0.78 + R() * 0.4;
        P.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, 1]);
      }
      const pts = curve(P, true, 1.4);
      // tinta lleugera a la llosa
      if (R() < 0.3) {
        ctx.save();
        trace(ctx, pts, true);
        ctx.fillStyle = withAlpha(R() < 0.5 ? t.floorHi : t.floorLo, 0.14);
        ctx.fill();
        ctx.restore();
      }
      // només una part del contorn
      const a0 = Math.floor(R() * pts.length);
      const len = Math.floor(pts.length * (0.3 + R() * 0.35));
      const part = [];
      for (let k = 0; k < len; k++) part.push(pts[(a0 + k) % pts.length]);
      ink(ctx, part, { w: 0.4, seed: seed + gx * 7 + gy * 13, closed: false, color: t.crack, amp: 0.25, passes: 1, alpha: 0.55 });
    }
  }
  // Esquerdes fines i pedretes
  for (let i = 0; i < 6; i++) {
    let x = R() * RW;
    let y = R() * RH;
    const P = [[x, y]];
    const a = R() * Math.PI * 2;
    const steps = 2 + Math.floor(R() * 3);
    for (let k = 0; k < steps; k++) {
      x += Math.cos(a + (R() - 0.5) * 1.4) * (4 + R() * 7);
      y += Math.sin(a + (R() - 0.5) * 1.4) * (4 + R() * 7);
      P.push([x, y, 1]);
    }
    ink(ctx, curve(P, false, 1.2), { w: 0.32, seed: seed + i * 3, closed: false, color: t.crack, amp: 0.2, passes: 1, alpha: 0.5 });
  }
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = withAlpha(R() < 0.5 ? t.crack : t.floorHi, 0.5);
    ctx.beginPath();
    ctx.ellipse(R() * RW, R() * RH, 0.4 + R() * 0.7, 0.3 + R() * 0.5, R() * 3, 0, 7);
    ctx.fill();
  }
  if (t.agate) agate(ctx, t, seed);
  if (t.grass) meadow(ctx, t, seed);
  // Ombra de les parets cap endins
  const edge = (x0, y0, x1, y1, a) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(5,4,8,${a})`);
    g.addColorStop(1, 'rgba(5,4,8,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, RW, RH);
  };
  edge(0, 0, 0, 26, 0.6);
  edge(0, 0, 16, 0, 0.4);
  edge(RW, 0, RW - 16, 0, 0.4);
  edge(0, RH, 0, RH - 14, 0.4);
  // Claror ambiental al centre
  glow(ctx, RW / 2, RH * 0.45, RW * 0.9, t.mist, 0.1);
  ctx.restore();

  // --- Parets ---
  // Laterals i inferior (vistes des de dalt)
  let y = -WALL_TOP;
  let k = 0;
  while (y < RH + WALL) {
    const h = 24 + R() * 20;
    block(ctx, -WALL - 1, y, WALL + 1, Math.min(h, RH + WALL - y + 1), t, R, seed + 200 + k++, false);
    y += h;
  }
  y = -WALL_TOP;
  while (y < RH + WALL) {
    const h = 24 + R() * 20;
    block(ctx, RW, y, WALL + 1, Math.min(h, RH + WALL - y + 1), t, R, seed + 400 + k++, false);
    y += h;
  }
  let x = 0;
  while (x < RW) {
    const w = 26 + R() * 22;
    block(ctx, x, RH, Math.min(w, RW - x), WALL + 1, t, R, seed + 600 + k++, false);
    x += w;
  }
  // Superior: dues filades de carreus vistes de cara
  const doors = o.doors || [];
  const inDoor = (a, b) => doors.some((d) => a < d.x + d.w / 2 && b > d.x - d.w / 2);
  for (let row = 0; row < 2; row++) {
    x = row ? -6 : 0;
    const yy = -WALL_TOP + row * 11;
    while (x < RW) {
      const w = 22 + R() * 18;
      const x0 = Math.max(0, x);
      const x1 = Math.min(RW, x + w);
      if (x1 > x0 && !inDoor(x0, x1)) block(ctx, x0, yy, x1 - x0, 11, t, R, seed + 800 + k++, true);
      else R();
      x += w;
    }
  }
  // Ombra al peu de la paret superior
  const g = ctx.createLinearGradient(0, 0, 0, 7);
  g.addColorStop(0, 'rgba(5,4,8,0.55)');
  g.addColorStop(1, 'rgba(5,4,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, RW, 7);
  ctx.restore();
}

// Forat: es veu la paret interior a la vora de dalt i el fons negre.
export function paintPit(ctx, pit, t) {
  const seed = pit.seed || 3;
  const pts = curve(oval(pit.x, pit.y, pit.rx, pit.ry, seed, 0.1, 12), true, 1.2);
  const depth = Math.min(6, pit.ry * 0.5);
  // Ombra suau al voltant
  glow2(ctx, pit.x, pit.y, Math.max(pit.rx, pit.ry) * 1.5, 'rgba(4,3,8,0.5)');
  ctx.save();
  trace(ctx, pts, true);
  ctx.fillStyle = t.floorLo;
  ctx.fill();
  ctx.clip();
  const R = rng(seed + 9);
  for (let i = 0; i < 9; i++) {
    const x = pit.x - pit.rx + R() * pit.rx * 2;
    const y = pit.y - pit.ry;
    ink(ctx, curve([[x, y], [x + (R() - 0.5) * 2, y + depth + 4]], false, 1), { w: 0.45, seed: seed + i, closed: false, color: t.crack, alpha: 0.7, passes: 1 });
  }
  ctx.translate(0, depth);
  trace(ctx, pts, true);
  ctx.fillStyle = '#050407';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(0, depth);
  ink(ctx, pts.slice(Math.floor(pts.length * 0.55), Math.floor(pts.length * 0.95)), { w: 0.5, seed: seed + 1, closed: false, color: t.crack, alpha: 0.8, passes: 1 });
  ctx.restore();
  ink(ctx, pts, { w: 1, seed, closed: true, amp: 0.4 });
}

// Bassal de lava: crosta fosca amb vetes que brillen
export function paintLava(ctx, lv) {
  const seed = lv.seed || 5;
  const ry = lv.r * 0.88;
  const pts = curve(oval(lv.x, lv.y, lv.r, ry, seed, 0.13, 12), true, 1.2);
  glow2(ctx, lv.x, lv.y, lv.r * 1.7, 'rgba(4,3,8,0.5)');
  ctx.save();
  trace(ctx, pts, true);
  const g = ctx.createRadialGradient(lv.x - lv.r * 0.15, lv.y - ry * 0.2, 1, lv.x, lv.y, lv.r);
  g.addColorStop(0, '#ffb45c');
  g.addColorStop(0.5, '#e4521f');
  g.addColorStop(1, '#84200f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  const R = rng(seed + 3);
  // Plaques de crosta refredada
  for (let i = 0; i < 7; i++) {
    const a = R() * Math.PI * 2;
    const d = lv.r * (0.35 + R() * 0.6);
    const crust = curve(oval(lv.x + Math.cos(a) * d, lv.y + Math.sin(a) * d * 0.88, 2.4 + R() * 3.4, 1.6 + R() * 2.2, seed + i, 0.25, 7), true, 1);
    trace(ctx, crust, true);
    ctx.fillStyle = 'rgba(46,18,14,0.72)';
    ctx.fill();
    ink(ctx, crust, { w: 0.35, seed: seed + i, closed: true, alpha: 0.7, passes: 1 });
  }
  // Vetes clares
  for (let i = 0; i < 4; i++) {
    const x = lv.x + (R() - 0.5) * lv.r * 1.2;
    const y = lv.y + (R() - 0.5) * ry * 1.1;
    ink(ctx, curve([[x - 3 - R() * 3, y + (R() - 0.5) * 2], [x, y + (R() - 0.5) * 2.4], [x + 3 + R() * 3, y + (R() - 0.5) * 2]], false, 1), { w: 0.55, seed: seed + 20 + i, closed: false, color: '#ffe3a6', alpha: 0.75, passes: 1 });
  }
  ctx.restore();
  // Vora de pedra cremada
  ink(ctx, pts, { w: 2.2, seed: seed + 1, closed: true, amp: 0.5, color: '#2a1614', alpha: 0.85, passes: 1 });
  ink(ctx, pts, { w: 0.9, seed, closed: true, amp: 0.4 });
}

function glow2(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(4,3,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Boira suau que es mou (es dibuixa cada fotograma, per sobre del terra)
export function mist(ctx, theme, time) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const x = RW * (0.5 + 0.55 * noise1(time * 0.05 + i * 3.1, 7 + i));
    const y = RH * (0.5 + 0.5 * noise1(time * 0.04 + i * 1.7, 19 + i));
    glow(ctx, x, y, 70, theme.mist, 0.05);
  }
  ctx.restore();
}
