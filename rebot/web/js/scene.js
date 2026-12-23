// scene.js — pinta el terra i les parets d'una sala (fons estàtic, es dibuixa un cop per sala).
import { rng, curve, ink, paint, trace, withAlpha, glow, noise1, oval } from './ink.js';
import { tret } from './ploma.js';

export const RW = 178; // amplada del terra
export const RH = 287; // alçada del terra
export const WALL = 9; // gruix de les parets laterals i inferior
export const WALL_TOP = 22; // alçada de la paret superior (es veu de cara)

export const THEMES = {
  cripta: { name: 'Cripta', floor: '#2a2a31', floorHi: '#3a3a44', floorLo: '#1c1c22', crack: '#0e0e12', wall: '#55525c', wallHi: '#6f6c77', wallLo: '#37353d', out: '#0b0b0e', mist: '#8fa3c4', accent: '#62eaff' },
  pantà: { name: 'Pantà', floor: '#262d27', floorHi: '#35402f', floorLo: '#191e1a', crack: '#0c100d', wall: '#4d5548', wallHi: '#69735b', wallLo: '#31372f', out: '#090b09', mist: '#9db88a', accent: '#b7f26a', terra: 'bassals', lampara: 'bolet' },
  camp: { name: 'Campament', floor: '#2d2a28', floorHi: '#40382f', floorLo: '#1e1c1b', crack: '#110f0e', wall: '#58524c', wallHi: '#746c61', wallLo: '#393530', out: '#0b0a0a', mist: '#d9a86a', accent: '#62eaff', lamp: '#ffb35a' },
  // agate: el terra porta les bandes concèntriques d'una pedra tallada i les parets tenen dents de cristall al peu
  // El fons: pedra gairebé negra, amb un punt de blau fred
  // Torre del Rellotge: posts de fusta i pedra calenta; la Maquinària, més fosca i amb el metall més verd
  taller: { name: 'Taller', floor: '#33291f', floorHi: '#46382a', floorLo: '#221a14', crack: '#120d09', wall: '#5e5044', wallHi: '#7f6b56', wallLo: '#3b3028', out: '#0c0906', mist: '#d8b27a', accent: '#ffc45a', terra: 'posts', lampara: 'oli' },
  maquina: { name: 'Maquinària', floor: '#23292b', floorHi: '#33403f', floorLo: '#171c1e', crack: '#0a0e0f', wall: '#4a5654', wallHi: '#68797a', wallLo: '#2f3837', out: '#07090a', mist: '#a9c4b4', accent: '#ffc45a', terra: 'planxes', lampara: 'oli' },
  campanar: { name: 'Campanar', floor: '#262c3f', floorHi: '#39425e', floorLo: '#181c2a', crack: '#0b0d15', wall: '#4d5570', wallHi: '#6d7796', wallLo: '#30364a', out: '#06080e', mist: '#a9bcec', accent: '#ffd27a', lampara: 'oli' },
  // La Vetlla: un prat de nit, amb el foc al mig
  vetlla: { name: 'La Vetlla', floor: '#222e2f', floorHi: '#31443c', floorLo: '#161e22', crack: '#0a1012', wall: '#48555a', wallHi: '#677880', wallLo: '#2c363b', out: '#070a0c', mist: '#8fb4cf', accent: '#ffb35a', grass: true },
  // La Mina: roca marró amb vies i vetes de mineral
  mina: { name: 'La Mina', floor: '#2c2723', floorHi: '#3e3630', floorLo: '#1d1917', crack: '#0f0c0b', wall: '#57483c', wallHi: '#75614f', wallLo: '#382e27', out: '#0a0807', mist: '#d0b48c', accent: '#ff8fe0', terra: 'vies', lampara: 'oli' },
  // El Pou només en té la porta: les sales són trossos dels altres llocs
  pou: { name: 'El Pou', floor: '#26222e', floorHi: '#38313f', floorLo: '#19161f', crack: '#0c0a10', wall: '#4a4458', wallHi: '#696180', wallLo: '#2d293a', out: '#08070b', mist: '#a68fd8', accent: '#c79bff' },
  fons: { name: 'El fons', floor: '#1c1d2a', floorHi: '#2a2c40', floorLo: '#11121b', crack: '#07070c', wall: '#3a3d55', wallHi: '#565a7c', wallLo: '#23253a', out: '#050509', mist: '#8fa6d8', accent: '#8fb4ff' },
  geoda: { name: 'Geoda', floor: '#2b2140', floorHi: '#3d2f5a', floorLo: '#1b1529', crack: '#0f0a18', wall: '#56497a', wallHi: '#7765a3', wallLo: '#352c4f', out: '#0a0710', mist: '#b9a3e8', accent: '#d9a0ff', lampara: 'cristall', agate: true },
  brasa: { name: 'Brasa', floor: '#2f2526', floorHi: '#44302c', floorLo: '#1f1718', crack: '#100a0b', wall: '#5a4a4a', wallHi: '#7a5d55', wallLo: '#3a2c2d', out: '#0c0808', mist: '#d98a66', accent: '#ff8a4a', terra: 'brases' },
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

// Pinzellades amples de terra: donen gest i to sense dibuixar res que es pugui confondre amb un obstacle
function brotxa(ctx, t, seed) {
  const R = rng(seed * 11 + 77);
  const dir = -0.5 + R() * 0.5;
  for (let i = 0; i < 74; i++) {
    const x = -10 + R() * (RW + 20);
    const y = -10 + R() * (RH + 20);
    const a = dir + (R() - 0.5) * 0.7;
    const l = 16 + R() * 40;
    const b = (R() - 0.5) * 7;
    const m = [x + Math.cos(a) * l * 0.5 - Math.sin(a) * b, y + Math.sin(a) * l * 0.5 + Math.cos(a) * b];
    tret(ctx, curve([[x, y], m, [x + Math.cos(a) * l, y + Math.sin(a) * l]], false, 2), 2.4 + R() * 6, seed + i, { color: R() < 0.42 ? t.floorHi : t.floorLo, a: 0.1 + R() * 0.17, ini: 0.4, fi: 0.15 });
  }
  // Ratllats de ploma: grapats de quatre o cinc línies curtes
  for (let i = 0; i < 9; i++) {
    const x = 10 + R() * (RW - 20);
    const y = 10 + R() * (RH - 20);
    const a = dir + 1.2 + (R() - 0.5) * 0.5;
    const n = 3 + Math.floor(R() * 4);
    for (let k = 0; k < n; k++) {
      const l = 3.4 + R() * 4.6;
      const px = x + k * 1.7;
      const py = y + (R() - 0.5) * 1.8;
      tret(ctx, curve([[px, py], [px + Math.cos(a) * l * 0.5 + (R() - 0.5) * 0.6, py + Math.sin(a) * l * 0.5], [px + Math.cos(a) * l, py + Math.sin(a) * l]], false, 0.8), 0.42, seed + 300 + i * 9 + k, { color: t.crack, a: 0.5, sec: 0, ini: 0.4, fi: 0.05 });
    }
  }
}

// Carreu de paret: cantells escantonats, la cara amb la llum a dalt i a la dreta, i l'ombra al junt de baix
export function block(ctx, x, y, w, h, t, R, seed, face) {
  const j = () => (R() - 0.5) * 1.3;
  const q = Math.min(2.2, w * 0.2, h * 0.2);
  const P = [[x + q + j() * 0.4, y + 0.3], [x + w - q + j() * 0.4, y + 0.3], [x + w - 0.3, y + q + j() * 0.4], [x + w - 0.3, y + h - q + j() * 0.4], [x + w - q + j() * 0.4, y + h - 0.3], [x + q + j() * 0.4, y + h - 0.3], [x + 0.3, y + h - q + j() * 0.4], [x + 0.3, y + q + j() * 0.4]].map((p) => [...p, 1]);
  const pts = curve(P, true, 1);
  const tone = R();
  ctx.fillStyle = t.out;
  ctx.fillRect(x - 0.4, y - 0.4, w + 0.8, h + 0.8);
  paint(ctx, pts, { fill: tone < 0.35 ? t.wallLo : t.wall, shade: face ? 0.3 : 0.2, light: 0.05, hatch: 0, seed });
  ctx.save();
  trace(ctx, pts, true);
  ctx.clip();
  // Pinzellades de la pedra
  const Q = rng(seed * 5 + 9);
  for (let i = 0; i < (face ? 6 : 5); i++) {
    const px = x + Q() * w;
    const py = y + Q() * h;
    const a = 1.1 + Q() * 0.9;
    const l = 3 + Q() * 7;
    tret(ctx, curve([[px, py], [px + Math.cos(a) * l * 0.5 + (Q() - 0.5), py + Math.sin(a) * l * 0.5], [px + Math.cos(a) * l, py + Math.sin(a) * l]], false, 1), 1 + Q() * 2.4, seed + 50 + i, { color: Q() < 0.5 ? t.wallHi : t.wallLo, a: 0.16 + Q() * 0.2, ini: 0.4, fi: 0.2 });
  }
  if (Q() < 0.5) for (let k = 0, n = 2 + Math.floor(Q() * 3), px = x + w * (0.2 + Q() * 0.5), py = y + h * (0.35 + Q() * 0.3); k < n; k++) tret(ctx, curve([[px + k * 1.1, py], [px + k * 1.1 - 0.7, py + 1.6], [px + k * 1.1 - 1.2, py + 2.6 + Q()]], false, 0.6), 0.34, seed + 70 + k, { color: '#0d0b0e', a: 0.6, sec: 0, ini: 0.4, fi: 0.05 });
  // Ombra de baix i de l'esquerra
  ctx.fillStyle = 'rgba(8,6,12,0.3)';
  ctx.beginPath();
  ctx.moveTo(x - 1, y - 1);
  ctx.lineTo(x + q * 0.8, y - 1);
  ctx.lineTo(x + q * 0.9, y + h - (face ? 3.4 : 2.6));
  ctx.lineTo(x + w + 1, y + h - (face ? 2.6 : 1.8));
  ctx.lineTo(x + w + 1, y + h + 1);
  ctx.lineTo(x - 1, y + h + 1);
  ctx.closePath();
  ctx.fill();
  // Cantell il·luminat
  ctx.strokeStyle = withAlpha(t.wallHi, tone < 0.35 ? 0.4 : 0.75);
  ctx.lineWidth = 0.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + q + w * 0.12, y + 1.1);
  ctx.lineTo(x + w - q, y + 1.1);
  ctx.lineTo(x + w - 1.1, y + q + 0.2);
  ctx.lineTo(x + w - 1.1, y + h * 0.5);
  ctx.stroke();
  ctx.restore();
  ink(ctx, pts, { w: 0.75, seed, closed: true, amp: 0.16, alpha: 0.95 });
  const crack = R();
  if (crack < 0.2) ink(ctx, curve([[x + w * (0.3 + crack * 2), y + 1.2, 1], [x + w * (0.36 + crack * 2), y + h * 0.35, 1], [x + w * (0.28 + crack * 2), y + h * 0.62, 1]], false, 1), { w: 0.38, seed: seed + 1, closed: false, alpha: 0.7 });
  else if (crack > 0.86) {
    // Un cantell escrostonat
    ctx.fillStyle = withAlpha(t.wallHi, 0.35);
    ctx.beginPath();
    ctx.ellipse(x + w * (0.3 + R() * 0.4), y + h * 0.4, 1.5, 0.8, 0.3, 0, 7);
    ctx.fill();
  }
}

// Terres propis d'algunes zones. Fan servir un atzar a part i colors molt propers al del terra: donen lloc sense embrutar la lectura.
const TERRES = {
  // Una via que travessa la sala, amb travesses de fusta, i vetes de mineral que brillen a la roca
  vies: {
    draw(ctx, t, seed) {
      const R = rng(seed + 311);
      const x0 = RW * (0.22 + R() * 0.56);
      const x1 = RW * (0.22 + R() * 0.56);
      const b = (R() - 0.5) * 60;
      const at = (k) => [x0 + (x1 - x0) * k + Math.sin(k * Math.PI) * b, -6 + k * (RH + 12)];
      const side = (k, d) => {
        const [x, y] = at(k);
        const [u, v] = at(Math.min(1, k + 0.01));
        const n = Math.hypot(u - x, v - y) || 1;
        return [x - ((v - y) / n) * d, y + ((u - x) / n) * d];
      };
      // Travesses: algunes hi falten
      for (let i = 0; i <= 26; i++) {
        if (R() < 0.12) continue;
        const k = Math.min(0.985, i / 26);
        const w = 11.5 + R() * 2.5;
        const [ax, ay] = side(k, w);
        const [bx, by] = side(k, -w);
        ctx.strokeStyle = withAlpha('#0d0a08', 0.75);
        ctx.lineWidth = 5.6;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.strokeStyle = withAlpha(R() < 0.5 ? '#4b3a2b' : '#3f3126', 0.95);
        ctx.lineWidth = 4.2;
        ctx.stroke();
        ink(ctx, [[ax, ay], [bx, by]], { w: 0.4, seed: seed + i, closed: false, color: '#17100b', amp: 0.3, passes: 1, alpha: 0.6 });
      }
      for (const d of [-7.4, 7.4]) {
        const P = [];
        for (let i = 0; i <= 14; i++) P.push([...side(Math.min(0.99, i / 14), d), 1]);
        const pts = curve(P, false, 3);
        ink(ctx, pts, { w: 2.6, seed: seed + d, closed: false, color: '#0b0908', amp: 0.15, passes: 1, alpha: 0.9 });
        ink(ctx, pts, { w: 1.1, seed: seed + d, closed: false, color: '#6d6a70', amp: 0.15, passes: 1, alpha: 0.8 });
      }
      // Vetes: grapats de cristalls petits, prop de les parets
      for (let i = 0; i < 6; i++) {
        const left = i % 2;
        const x = left ? 6 + R() * 16 : RW - 6 - R() * 16;
        const y = 24 + ((i + R() * 0.7) / 6) * (RH - 48);
        glow(ctx, x, y, 17, t.accent, 0.16);
        for (let k = 0; k < 4; k++) {
          const px = x + (R() - 0.5) * 11;
          const py = y + (R() - 0.5) * 8;
          const h = 2.6 + R() * 3.4;
          const w = 1 + R() * 0.9;
          const tilt = (R() - 0.5) * 2.4;
          ctx.beginPath();
          ctx.moveTo(px - w, py);
          ctx.lineTo(px - w * 0.7 + tilt * 0.7, py - h * 0.75);
          ctx.lineTo(px + tilt, py - h);
          ctx.lineTo(px + w * 0.8 + tilt * 0.6, py - h * 0.65);
          ctx.lineTo(px + w, py);
          ctx.closePath();
          ctx.fillStyle = withAlpha(k % 2 ? '#a24b8f' : '#d678c0', 0.9);
          ctx.fill();
          ctx.strokeStyle = '#140a12';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    },
  },
  // Posts de fusta de paret a paret, amb nusos i claus
  posts: {
    instead: true,
    draw(ctx, t, seed) {
      const R = rng(seed + 313);
      let y = 0;
      for (let row = 0; y < RH; row++) {
        const h = 15 + R() * 5;
        const cut = [0, RW * (0.2 + R() * 0.6), RW];
        for (let k = 0; k < 2; k++) {
          const x0 = cut[k];
          const w = cut[k + 1] - x0;
          ctx.fillStyle = withAlpha(R() < 0.5 ? t.floorHi : t.floorLo, 0.1 + R() * 0.24);
          ctx.fillRect(x0, y, w, h);
          for (let i = 0; i < 3; i++) {
            const yy = y + h * (0.2 + R() * 0.6);
            const xx = x0 + R() * w * 0.5;
            ink(ctx, curve([[xx, yy], [xx + w * 0.2, yy + R() - 0.5], [xx + w * (0.3 + R() * 0.2), yy + (R() - 0.5) * 2]], false, 3), { w: 0.4, seed: seed + row * 9 + i, closed: false, color: t.crack, amp: 0.1, passes: 1, alpha: 0.35 });
          }
          if (R() < 0.3) ink(ctx, oval(x0 + w * (0.3 + R() * 0.4), y + h * 0.5, 2.2, 1.2, seed + row, 0.1, 10), { w: 0.45, seed: seed + row, closed: true, color: t.crack, amp: 0.1, passes: 1, alpha: 0.5 });
          for (const nx of [x0 + 2.4, x0 + w - 2.4]) {
            ctx.fillStyle = withAlpha(t.crack, 0.75);
            ctx.beginPath();
            ctx.arc(nx, y + h * 0.5, 0.6, 0, 7);
            ctx.fill();
          }
        }
        ink(ctx, [[cut[1], y], [cut[1], y + h]], { w: 0.7, seed: seed + row * 3, closed: false, color: t.crack, amp: 0.15, passes: 1, alpha: 0.8 });
        y += h;
        ink(ctx, curve([[0, y + 0.8], [RW, y + 0.8]], false, 8), { w: 0.4, seed: seed + row * 5, closed: false, color: t.wallHi, amp: 0.2, passes: 1, alpha: 0.2 });
        ink(ctx, curve([[0, y], [RW, y]], false, 8), { w: 0.8, seed: seed + row * 5, closed: false, color: t.crack, amp: 0.2, passes: 1, alpha: 0.85 });
      }
    },
  },
  // Planxes de metall amb reblons i alguna de foradada
  planxes: {
    instead: true,
    draw(ctx, t, seed) {
      const R = rng(seed + 317);
      const cw = RW / 3;
      const ch = RH / 5;
      for (let gy = 0; gy < 5; gy++) {
        for (let gx = 0; gx < 3; gx++) {
          const x = gx * cw;
          const y = gy * ch;
          ctx.fillStyle = withAlpha(R() < 0.5 ? t.floorHi : t.floorLo, 0.1 + R() * 0.2);
          ctx.fillRect(x, y, cw, ch);
          const P = curve([[x + 0.6, y + 0.6, 1], [x + cw - 0.6, y + 0.6, 1], [x + cw - 0.6, y + ch - 0.6, 1], [x + 0.6, y + ch - 0.6, 1]], true, 4);
          ink(ctx, P.map((p) => [p[0] + 0.5, p[1] + 0.8]), { w: 0.4, seed: seed + gx + gy * 5, closed: true, color: t.wallHi, amp: 0.1, passes: 1, alpha: 0.2 });
          ink(ctx, P, { w: 0.7, seed: seed + gx + gy * 5, closed: true, color: t.crack, amp: 0.1, passes: 1, alpha: 0.8 });
          for (const [bx, by] of [[4, 4], [cw - 4, 4], [4, ch - 4], [cw - 4, ch - 4]]) {
            ctx.fillStyle = withAlpha(t.crack, 0.8);
            ctx.beginPath();
            ctx.arc(x + bx, y + by, 1.1, 0, 7);
            ctx.fill();
            ctx.fillStyle = withAlpha(t.wallHi, 0.5);
            ctx.beginPath();
            ctx.arc(x + bx + 0.25, y + by - 0.25, 0.5, 0, 7);
            ctx.fill();
          }
          if (R() < 0.22) {
            for (let i = 0; i < 4; i++) ink(ctx, [[x + cw * 0.28, y + ch * (0.32 + i * 0.12)], [x + cw * 0.72, y + ch * (0.32 + i * 0.12)]], { w: 1.4, seed: seed + i, closed: false, color: t.crack, amp: 0.05, passes: 1, alpha: 0.6 });
          }
        }
      }
    },
  },
  // Bassals quiets amb un reflex, i molsa pels racons
  bassals: {
    draw(ctx, t, seed) {
      const R = rng(seed + 331);
      for (let i = 0; i < 4; i++) {
        const x = RW * (0.12 + R() * 0.76);
        const y = RH * (0.1 + R() * 0.8);
        const rx = 10 + R() * 12;
        const P = curve(oval(x, y, rx, rx * 0.5, seed + i * 3, 0.16, 12), true, 1.2);
        ctx.save();
        trace(ctx, P, true);
        ctx.fillStyle = withAlpha(t.floorLo, 0.55);
        ctx.fill();
        ctx.clip();
        glow(ctx, x + rx * 0.2, y + rx * 0.3, rx, t.mist, 0.1);
        ctx.restore();
        ink(ctx, P, { w: 0.45, seed: seed + i, closed: true, color: t.crack, amp: 0.15, passes: 1, alpha: 0.55 });
        ink(ctx, curve([[x - rx * 0.1, y - rx * 0.2], [x + rx * 0.3, y - rx * 0.22], [x + rx * 0.55, y - rx * 0.1]], false, 1), { w: 0.4, seed: seed + i, closed: false, color: t.mist, amp: 0.1, passes: 1, alpha: 0.35 });
      }
      for (let i = 0; i < 26; i++) {
        const side = R();
        const x = side < 0.35 ? R() * 14 : side < 0.7 ? RW - R() * 14 : R() * RW;
        const y = side < 0.7 ? R() * RH : RH - R() * 10;
        ctx.fillStyle = withAlpha(R() < 0.5 ? '#5d7a3c' : '#47603a', 0.32);
        ctx.beginPath();
        ctx.ellipse(x, y, 1.5 + R() * 3.4, 1 + R() * 1.8, R() * 3, 0, 7);
        ctx.fill();
      }
    },
  },
  // Esquerdes amb el foc a sota
  brases: {
    draw(ctx, t, seed) {
      const R = rng(seed + 337);
      for (let i = 0; i < 5; i++) {
        let x = R() * RW;
        let y = R() * RH;
        const a = R() * Math.PI * 2;
        const P = [[x, y]];
        for (let k = 0; k < 4; k++) {
          x += Math.cos(a + (R() - 0.5) * 1.5) * (5 + R() * 8);
          y += Math.sin(a + (R() - 0.5) * 1.5) * (5 + R() * 8);
          P.push([x, y, 1]);
        }
        const pts = curve(P, false, 1);
        glow(ctx, P[2][0], P[2][1], 20, t.accent, 0.1);
        ink(ctx, pts, { w: 1.3, seed: seed + i * 5, closed: false, color: t.crack, amp: 0.25, passes: 1, alpha: 0.9 });
        ink(ctx, pts, { w: 0.5, seed: seed + i * 5, closed: false, color: '#ff7a38', amp: 0.25, passes: 1, alpha: 0.6 });
      }
    },
  },
};

// Llums de paret: dues a dalt (entre les portes) i dues a cada costat. `paintRoom` les pinta i `render.js` les fa tremolar.
export function lamps(theme, seed, doors = []) {
  if (theme.grass || theme.dark) return [];
  const R = rng(seed + 577);
  const out = [];
  for (const x of [RW * 0.17, RW * 0.5, RW * 0.83]) {
    const px = x + (R() - 0.5) * 8;
    if (doors.every((d) => Math.abs(d.x - px) > (d.w || 24) / 2 + 9)) out.push({ x: px, y: -9, side: 0 });
  }
  if (out.length > 2) out.splice(1, 1);
  const y = RH * (0.34 + R() * 0.16);
  out.push({ x: -1.5, y, side: 1 }, { x: RW + 1.5, y: RH * (0.52 + R() * 0.18), side: -1 });
  return out;
}

function lamp(ctx, l, t, seed) {
  ctx.save();
  // La claror que cau al terra
  ctx.globalCompositeOperation = 'lighter';
  const fx = l.x + l.side * 16;
  const fy = l.side ? l.y + 5 : 13;
  const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, 46);
  g.addColorStop(0, withAlpha(t.lamp || t.accent, 0.2));
  g.addColorStop(0.45, withAlpha(t.lamp || t.accent, 0.07));
  g.addColorStop(1, withAlpha(t.lamp || t.accent, 0));
  ctx.fillStyle = g;
  ctx.fillRect(fx - 46, fy - 46, 92, 92);
  ctx.restore();
  const x = l.x;
  const y = l.y;
  const color = t.lamp || t.accent;
  const solid = (P, fill, w = 0.8, o = {}) => {
    const pts = curve(P, true, 0.7);
    paint(ctx, pts, { fill, shade: 0.2, light: 0.1, hatch: 0, seed, ...o });
    ink(ctx, pts, { w, seed, closed: true, amp: 0.05 });
  };
  if (t.lampara === 'bolet') {
    // Bolets que fan llum, arrelats al junt
    for (const [dx, dy, q] of [[-3.4, 1.6, 0.75], [3.2, 0.8, 0.85], [0, -1.6, 1.15]]) {
      solid([[x + dx - 0.9 * q, y + dy + 5 * q, 1], [x + dx - 0.7 * q, y + dy, 1], [x + dx + 0.7 * q, y + dy, 1], [x + dx + 0.9 * q, y + dy + 5 * q, 1]], '#cfd6b4', 0.7);
      solid([[x + dx - 3 * q, y + dy + 0.8 * q, 1], [x + dx - 2 * q, y + dy - 2.2 * q], [x + dx + 2 * q, y + dy - 2.2 * q], [x + dx + 3 * q, y + dy + 0.8 * q, 1]], color, 0.8, { shade: 0, light: 0.4 });
    }
    return;
  }
  if (t.lampara === 'cristall') {
    // Punxes de cristall que surten de la pedra
    for (const [dx, h, w, lean] of [[-2.8, 5.6, 1.6, -1.8], [2.9, 5, 1.5, 1.7], [0, 8.4, 2.1, 0.2]]) {
      solid([[x + dx - w, y + 5, 1], [x + dx - w * 0.8 + lean * 0.5, y + 5 - h * 0.65, 1], [x + dx + lean, y + 5 - h, 1], [x + dx + w * 0.8 + lean * 0.5, y + 5 - h * 0.6, 1], [x + dx + w, y + 5, 1]], color, 0.8, { shade: 0.2, light: 0.35 });
      ink(ctx, [[x + dx + lean * 0.9, y + 6 - h], [x + dx, y + 3.6]], { w: 0.4, seed: seed + dx, closed: false, color: '#ffffff', alpha: 0.7, amp: 0.05 });
    }
    return;
  }
  if (t.lampara === 'oli') {
    // Llum d'oli: vidre rodó dins d'una armadura de llautó
    ink(ctx, [[x, y - 6.6], [x, y - 4]], { w: 0.9, seed, closed: false, amp: 0.05 });
    solid([[x - 2.6, y - 2.6, 1], [x, y - 5, 1], [x + 2.6, y - 2.6, 1]], '#a87f42');
    solid([[x - 2.4, y - 2.6, 1], [x + 2.4, y - 2.6, 1], [x + 3.2, y + 0.4], [x + 2.2, y + 3.4, 1], [x - 2.2, y + 3.4, 1], [x - 3.2, y + 0.4]], color, 0.8, { shade: 0, light: 0.3 });
    solid([[x - 0.9, y + 2.2], [x, y - 1.8, 1], [x + 0.9, y + 2.2]], '#fffaf0', 0.01, { shade: 0, light: 0 });
    solid([[x - 2.6, y + 3.2, 1], [x + 2.6, y + 3.2, 1], [x + 1.8, y + 5.4, 1], [x - 1.8, y + 5.4, 1]], '#a87f42');
    return;
  }
  // Suport de ferro i la cassoleta
  ink(ctx, [[x - 2.6, y + 4.6], [x, y + 7.4], [x + 2.6, y + 4.6]], { w: 1.1, seed, closed: false, alpha: 1, amp: 0.05 });
  const cup = curve([[x - 3.2, y + 2, 1], [x + 3.2, y + 2, 1], [x + 2, y + 5, 1], [x - 2, y + 5, 1]], true, 0.8);
  paint(ctx, cup, { fill: '#3a3a44', shade: 0.4, light: 0.15, hatch: 0, seed });
  ink(ctx, cup, { w: 0.8, seed, closed: true, amp: 0.05 });
  // Flama
  const f = (k) => curve([[x - 2.4 * k, y + 1.6], [x - 1.8 * k, y - 1.8 * k], [x + 0.2, y - 5.8 * k, 1], [x + 1.9 * k, y - 1.6 * k], [x + 2.4 * k, y + 1.6]], true, 0.6);
  paint(ctx, f(1), { fill: t.lamp || t.accent, shade: 0, light: 0, hatch: 0, seed });
  ink(ctx, f(1), { w: 0.7, seed: seed + 3, closed: true, amp: 0.05 });
  paint(ctx, f(0.5), { fill: '#fffaf0', shade: 0, light: 0, hatch: 0, seed });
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
  brotxa(ctx, t, seed);
  // Lloses: contorns irregulars i incomplets, com esquerdes dibuixades
  const cols = 5;
  const rows = 8;
  const cw = RW / cols;
  const ch = RH / rows;
  const own = TERRES[t.terra];
  if (own && own.instead) own.draw(ctx, t, seed);
  for (let gy = 0; gy < (own && own.instead ? 0 : rows); gy++) {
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
      // El junt: la línia fosca i, just a sota, el cantell que agafa llum
      ink(ctx, part.map((p) => [p[0] + 0.35, p[1] + 0.75]), { w: 0.5, seed: seed + gx * 7 + gy * 13, closed: false, color: t.wallHi, amp: 0.25, passes: 1, alpha: 0.22 });
      ink(ctx, part, { w: 0.6, seed: seed + gx * 7 + gy * 13, closed: false, color: t.crack, amp: 0.25, passes: 1, alpha: 0.75 });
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
  if (own && !own.instead) own.draw(ctx, t, seed);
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
  for (let row = 0; row < 2; row++) {
    x = row ? -6 : 0;
    const yy = -WALL_TOP + row * 11;
    while (x < RW) {
      const w = 22 + R() * 18;
      const x0 = Math.max(0, x);
      const x1 = Math.min(RW, x + w);
      if (x1 > x0) block(ctx, x0, yy, x1 - x0, 11, t, R, seed + 800 + k++, true);
      x += w;
    }
  }
  // Ombra al peu de la paret superior
  const g = ctx.createLinearGradient(0, 0, 0, 7);
  g.addColorStop(0, 'rgba(5,4,8,0.55)');
  g.addColorStop(1, 'rgba(5,4,8,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, RW, 7);
  lamps(t, seed, doors).forEach((l, i) => lamp(ctx, l, t, seed + 900 + i * 7));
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
