// inici.js — l'escena de la pantalla d'inici: una sala de pedra amb la porta del calabós al fons, els fanals penjats
// i l'heroi triat, gran, damunt d'una bassa de la seva llum. Es dibuixa en unitats: 180 d'ample, l'alçada que toqui.
import { rng, curve, ink, paint, withAlpha, glow, noise1 } from './ink.js';
import { drawSprite, sprite, llumDe, SPRITES } from './art.js';
import { HEROES, ENEMIES } from './data.js';
import { block, THEMES } from './scene.js';
import { massa, fil, linia, negre, unta, pla, tret } from './ploma.js';
import { gargots } from './pintura.js';
import { DUNGEONS } from './run.js';
import { ACC } from './acces.js';

export const UW = 180;
const mk = (w, h) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
};

// Mides de l'escena segons la pantalla: k (píxels per unitat), H (alçada en unitats), G (on trepitja l'heroi) i E (la seva escala)
export function layout(v) {
  // En pantalles amples, l'escena no s'eixampla: queda al mig
  const wide = Math.min(v.cv.width, v.cv.height * 0.62);
  const k = wide / UW;
  const H = v.cv.height / k;
  const G = H * 0.6;
  return { k, ox: (v.cv.width - wide) / 2, H, G, E: Math.min(3, Math.max(1.9, (G - 70) / 52)), left: -(v.cv.width - wide) / 2 / k };
}

// Camins reutilitzats
const poly = (ctx, P, fill, o = {}) => {
  const pts = curve(P, true, o.step || 1.4);
  paint(ctx, pts, { fill, shade: o.shade ?? 0.2, light: o.light ?? 0.06, hatch: 0, seed: o.seed || 3 });
  if (o.line !== 0) ink(ctx, pts, { w: o.line || 1, seed: o.seed || 3, closed: true, amp: 0.2, alpha: 0.95 });
  return pts;
};

// El fons que no es mou: paret, porta, escales, pilars i terra
function paintBack(ctx, L, t, seed) {
  const { H, G } = L;
  const x0 = L.left - 4;
  const x1 = UW - L.left + 4;
  const R = rng(seed);
  ctx.fillStyle = t.out;
  ctx.fillRect(x0, 0, x1 - x0, H);
  // Paret de carreus, de dalt fins a terra
  const base = G - 30;
  let n = 0;
  for (let y = -4, row = 0; y < base; row++) {
    const h = 15 + R() * 4;
    for (let x = x0 - (row % 2) * 14; x < x1; ) {
      const w = 24 + R() * 16;
      block(ctx, x, y, w, Math.min(h, base - y + 1), t, R, seed + n++, true);
      x += w;
    }
    y += h;
  }
  // La paret es perd en la fosca cap amunt i cap als costats
  const g = ctx.createLinearGradient(0, 0, 0, base);
  g.addColorStop(0, withAlpha(t.out, 0.97));
  g.addColorStop(0.45, withAlpha(t.out, 0.72));
  g.addColorStop(1, withAlpha(t.out, 0.46));
  ctx.fillStyle = g;
  ctx.fillRect(x0, -4, x1 - x0, base + 5);

  // Passades de brotxa: la paret és pintura, no una quadrícula. El color del lloc hi entra per sota
  const Q = rng(seed + 31);
  for (let i = 0; i < 90; i++) {
    const x = x0 + Q() * (x1 - x0);
    const y = Q() * base;
    const l = 16 + Q() * 44;
    const a = 1.35 + (Q() - 0.5) * 0.5;
    const baix = y / base;
    tret(ctx, curve([[x, y], [x + Math.cos(a) * l * 0.5 + (Q() - 0.5) * 5, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], false, 2), 3 + Q() * 8, seed + i, { color: Q() < 0.2 ? t.accent : Q() < 0.55 ? t.wall : t.out, a: 0.03 + 0.07 * baix, ini: 0.4, fi: 0.15 });
  }
  gargots(ctx, seed + 3, 16, base * 0.3, 40, base * 0.6, 22, 1.4, 0.55);
  gargots(ctx, seed + 4, 126, base * 0.3, 40, base * 0.6, 22, 1.75, 0.55);

  // Porta: un arc de dovelles amb unes escales que baixen
  const cx = UW / 2;
  const top = Math.max(34, base - 128);
  const inner = [[cx - 32, base + 2, 1], [cx - 32, top + 46], [cx - 21, top + 21], [cx, top + 13], [cx + 21, top + 21], [cx + 32, top + 46], [cx + 32, base + 2, 1]];
  poly(ctx, [[cx - 46, base + 3, 1], [cx - 46, top + 42], [cx - 31, top + 9], [cx, top - 2], [cx + 31, top + 9], [cx + 46, top + 42], [cx + 46, base + 3, 1]], t.wall, { line: 1.8, seed: seed + 5, shade: 0.35, light: 0.1 });
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI + (i / 12) * Math.PI;
    if (i === 0 || i === 12) continue;
    ink(ctx, [[cx + Math.cos(a) * 32, top + 46 + Math.sin(a) * 33], [cx + Math.cos(a) * 46, top + 45 + Math.sin(a) * 47]], { w: 0.9, seed: seed + i, closed: false, alpha: 0.85 });
  }
  for (const s of [-1, 1]) for (let y = top + 62; y < base - 4; y += 17) ink(ctx, [[cx + s * 32, y], [cx + s * 46, y - 0.6]], { w: 0.9, seed: seed + y, closed: false, alpha: 0.85 });
  // Clau de l'arc
  poly(ctx, [[cx - 6, top + 15, 1], [cx - 8, top - 7, 1], [cx + 8, top - 7, 1], [cx + 6, top + 15, 1]], t.wallHi, { line: 1.4, seed: seed + 9 });
  const hole = poly(ctx, inner, '#050407', { line: 1.4, seed: seed + 6, shade: 0, light: 0 });
  ctx.save();
  ctx.beginPath();
  hole.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.clip();
  // La claror del calabós triat puja per les escales
  glow(ctx, cx, base - 6, 62, t.lamp || t.accent, 0.42);
  for (let i = 0; i < 7; i++) {
    const y = base + 1 - i * 6.4;
    const w = 34 - i * 2.8;
    ctx.fillStyle = withAlpha('#0a080c', 0.55 + i * 0.05);
    ctx.fillRect(cx - w, y - 4.6, w * 2, 4.6);
    ink(ctx, [[cx - w, y - 4.8], [cx + w, y - 4.8]], { w: 0.8, seed: seed + 30 + i, closed: false, color: t.lamp || t.accent, amp: 0.15, passes: 1, alpha: 0.42 - i * 0.05 });
  }
  ctx.restore();

  // Terra: llosa ampla que ve cap a nosaltres
  const f = ctx.createLinearGradient(0, base, 0, H);
  f.addColorStop(0, t.floorLo);
  f.addColorStop(0.18, t.floor);
  f.addColorStop(0.5, t.out);
  ctx.fillStyle = f;
  ctx.fillRect(x0, base, x1 - x0, H - base);
  ink(ctx, curve([[x0, base], [cx, base + 0.8], [x1, base]], false, 6), { w: 1.6, seed: seed + 40, closed: false, amp: 0.3 });
  for (let i = 0; i < 5; i++) {
    const y = base + 7 + i * i * 2.6 + i * 6;
    ink(ctx, curve([[x0, y], [cx, y + 1.4], [x1, y]], false, 8), { w: 0.7, seed: seed + 41 + i, closed: false, color: t.crack, amp: 0.4, passes: 1, alpha: 0.7 - i * 0.1 });
  }
  for (let i = -5; i <= 5; i++) {
    if (i === 0) continue;
    const a = cx + i * 17 + (R() - 0.5) * 6;
    ink(ctx, [[a, base + 4], [cx + (a - cx) * 1.8, base + 62]], { w: 0.7, seed: seed + 50 + i, closed: false, color: t.crack, amp: 0.4, passes: 1, alpha: 0.45 });
  }

  trastos(ctx, seed, base, G, t);

  // Pilars foscos a primer terme, un a cada costat, amb arrels que baixen
  for (const s of [-1, 1]) {
    const ex = s < 0 ? x0 : x1;
    const px = s < 0 ? 0 : UW;
    poly(ctx, [[ex, -4, 1], [px - s * 21, -4, 1], [px - s * 15, H * 0.16], [px - s * 9, H * 0.34], [px - s * 8, G - 34], [px - s * 17, G - 12], [px - s * 21, G + 3, 1], [ex, G + 5, 1]], '#1b1920', { line: 1.8, seed: seed + 60 + s, shade: 0.4, light: 0.05 });
    for (let i = 0; i < 4; i++) {
      const rx = px - s * (14 - i * 4);
      ink(ctx, curve([[rx, -4], [rx + s * 2, H * 0.13 + i * 12], [rx - s * 1.5, H * 0.24 + i * 17], [rx + s, H * 0.33 + i * 15]], false, 2), { w: 1.1 - i * 0.12, seed: seed + 70 + i, closed: false, color: '#08070a', amp: 0.4, alpha: 0.9 });
    }
  }
  // Runa als peus dels pilars
  for (const [x, y, r] of [[25, G + 1, 6], [33, G + 4, 3.4], [154, G + 2, 6.6], [146, G + 5, 3], [18, G + 8, 4]]) {
    poly(ctx, [[x - r, y + r * 0.5, 1], [x - r * 0.8, y - r * 0.5, 1], [x + r * 0.1, y - r * 0.9, 1], [x + r * 0.9, y - r * 0.3, 1], [x + r, y + r * 0.5, 1]], '#37343d', { line: 1, seed: seed + Math.round(x), shade: 0.35, light: 0.1 });
  }
  // Tot el que hi ha sota l'heroi es fon amb el fons de la interfície
  const d = ctx.createLinearGradient(0, G + 14, 0, G + 58);
  d.addColorStop(0, 'rgba(11,10,13,0)');
  d.addColorStop(1, 'rgba(11,10,13,1)');
  ctx.fillStyle = d;
  ctx.fillRect(x0, G + 14, x1 - x0, H - G);
}

// Els trastos de la sala: una taula amb pots a l'esquerra, armes i taulons a la dreta. Colors de la paret, perquè l'heroi mani
function trastos(ctx, s, base, G, t) {
  const F = '#3a3034';
  const F2 = '#2c2529';
  const L = t.lamp || t.accent;
  ctx.save();
  ctx.translate(0, base + 6);
  const w = 1.1;
  massa(ctx, s + 1, '12,-1* 14,-24* 19,-24* 18,1*', F2, { w }); massa(ctx, s + 2, '46,-24* 51,-24.4* 52,0* 47,1*', F2, { w });
  massa(ctx, s + 3, '6,-29.6* 57,-31* 57.6,-24.6* 6,-23*', F, { w: 1.3 }, () => { pla(ctx, '6,-30* 58,-31.4* 58,-29.4* 6,-28*', L, 0.16); }); fil(ctx, s + 4, '20,-27 31,-27.6', 0.4); fil(ctx, s + 5, '40,-26.6 49,-27.4', 0.4); linia(ctx, s + 6, '17,-12 48,-13', 0.9);
  // pots, una espelma i llibres
  massa(ctx, s + 7, '14,-30* 12.6,-36 14,-40 15.4,-42* 21,-42* 22,-40 23.6,-36 22,-30.4*', '#433a40', { w }, () => pla(ctx, '20,-42* 22,-40 23.6,-36 22,-30* 20.4,-36', L, 0.2)); linia(ctx, s + 8, '14.6,-41.6 21.6,-41.8', 0.9); fil(ctx, s + 9, '16,-37 17,-33', 0.4);
  massa(ctx, s + 10, '27,-30.6* 26.6,-34* 40,-34.6* 40.2,-31*', '#41303a', { w: 0.9 }); massa(ctx, s + 11, '28,-34* 28.4,-37.4* 39,-37* 38.6,-34.4*', '#35404a', { w: 0.9 }); fil(ctx, s + 12, '30,-32.4 37,-32.8', 0.4);
  massa(ctx, s + 13, '45,-31* 45.2,-37.6 49,-38 49.4,-31*', '#7b7063', { w: 0.8 }); fil(ctx, s + 14, '47.2,-38 47.4,-39.6', 0.5); glow(ctx, 47.6, -42, 13, L, 0.3); unta(ctx, s + 15, '47.4,-39.4 46.6,-41.4 47.8,-43.4 47.4,-45', 1.4, L, 0.85); 
  // gerra a terra
  massa(ctx, s + 16, '23,3 20.6,-4 22.6,-10 26,-12* 32,-12* 35,-9.6 37,-4 34.6,3*', '#46383a', { w: 1.2 }, () => pla(ctx, '30,-12* 35,-9.6 37,-4 34.6,3* 32,-4', L, 0.14)); linia(ctx, s + 17, '24.8,-11.4 33,-11.6', 1); fil(ctx, s + 18, '25,-5 26.4,-1', 0.4);
  // taulons i armes contra la paret
  massa(ctx, s + 20, '137,2* 143,-56* 149,-55* 144.6,3*', F, { w: 1.2 }); fil(ctx, s + 21, '141,-10 144.6,-44', 0.4); massa(ctx, s + 22, '146,3* 159,-47* 164.4,-45* 152.6,4*', F2, { w: 1.2 }); fil(ctx, s + 23, '152,-8 159.6,-38', 0.4); linia(ctx, s + 24, '139.6,-24 160,-28', 1);
  linia(ctx, s + 25, '131,3 135,-34 137,-52', 1.9); fil(ctx, s + 26, '131,2.4 135,-34 137,-51', 0.8, 1, { color: '#66544c' }); massa(ctx, s + 27, '137,-50* 132.6,-58* 138.6,-70* 141.4,-57.6*', '#6d696c', { w: 1 }, () => pla(ctx, '138.6,-70* 141.4,-57.6* 137.4,-51* 137.6,-60', L, 0.24));
  massa(ctx, s + 28, '148,4 145,-4 147.4,-13 154,-16 160.6,-12.6 163,-4 160,4*', '#403c42', { w: 1.3 }, () => pla(ctx, '154,-16* 160.6,-12.6 163,-4 160,4* 157,-6', L, 0.14)); linia(ctx, s + 29, '154,-15.6 153.6,4', 0.8); linia(ctx, s + 30, '146,-5 162.4,-5.6', 0.8); massa(ctx, s + 31, '151,-5.6 153.8,-8.4 156.6,-5.6 153.8,-2.8', '#6d696c', { w: 0.8 });
  ctx.restore();
  // Tot plegat, a la penombra
  const g = ctx.createLinearGradient(0, base - 66, 0, base + 14);
  g.addColorStop(0, withAlpha(t.out, 0.5));
  g.addColorStop(1, withAlpha(t.out, 0.22));
  ctx.fillStyle = g;
  ctx.fillRect(4, base - 66, 54, 80);
  ctx.fillRect(128, base - 66, 48, 80);
}

// Bassal de llum pintat a passades, com pintura vessada. Es guarda fet per a cada color
const basses = new Map();
function bassa(clar, k) {
  // El to de la llum, més dens: la pintura no és mai pastel
  const color = `rgb(${[1, 3, 5].map((i) => parseInt(clar.slice(i, i + 2), 16)).map((q, _, A) => Math.round(Math.max(0, q - (Math.max(...A) - q) * 0.55) * 0.82)).join(',')})`;
  const key = `${color}|${k}`;
  if (basses.has(key)) return basses.get(key);
  const cv = mk(Math.ceil(184 * k), Math.ceil(40 * k));
  const c = cv.getContext('2d');
  c.scale(k, k);
  c.translate(92, 20);
  const R = rng(9);
  for (let i = 0; i < 44; i++) {
    const v = (R() - 0.5) * 2;
    const m = 74 * Math.sqrt(Math.max(0.02, 1 - v * v)) * (0.76 + R() * 0.36);
    const y = v * 13;
    const dx = (R() - 0.5) * 12;
    tret(c, curve([[-m + dx, y + (R() - 0.5) * 1.4], [dx, y - 0.6], [m + dx, y + (R() - 0.5) * 1.4]], false, 3), 2.2 + R() * 3.4, i, { color, a: Math.abs(v) < 0.6 ? 0.5 : 0.24, ini: 0.1, fi: 0.1 });
  }
  for (let i = 0; i < 16; i++) {
    const y = (R() - 0.5) * 24;
    const x = (R() - 0.5) * 120;
    const l = 6 + R() * 22;
    tret(c, [[x, y], [x + l / 2, y - 0.3], [x + l, y]], 0.5 + R() * 0.9, 60 + i, { color: R() < 0.5 ? '#0b090c' : color, a: 0.5, ini: 0.1, fi: 0.1 });
  }
  if (basses.size > 8) basses.clear();
  basses.set(key, cv);
  return cv;
}

// Fanal penjat d'una cadena, que es gronxa
function lantern(ctx, x, len, time, i, color) {
  const sway = ACC.calm ? 0 : Math.sin(time * 1.1 + i * 2.1) * 0.055;
  const f = 0.8 + noise1(time * 4.1, i * 7 + 2) * 0.16;
  ctx.save();
  ctx.translate(x, -4);
  ctx.rotate(sway);
  ctx.strokeStyle = '#08070a';
  ctx.lineWidth = 1.7;
  ctx.setLineDash([3, 1.3]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, len);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, len + 9, 44, color, 0.26 * f);
  ctx.restore();
  const P = (Q, fill, line = 1.1) => {
    ctx.beginPath();
    Q.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#08070a';
    ctx.lineWidth = line;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };
  P([[-6.4, len + 3.4], [0, len - 2.4], [6.4, len + 3.4]], '#3d3b46');
  P([[-4.6, len + 3.4], [4.6, len + 3.4], [3.9, len + 15], [-3.9, len + 15]], withAlpha(color, 0.45 + 0.25 * f));
  P([[-1.8, len + 12.6], [-2, len + 9.4], [0, len + 5.2 - f], [2, len + 9.4], [1.8, len + 12.6]], '#fffdf4', 0.01);
  ctx.strokeStyle = '#08070a';
  ctx.lineWidth = 0.9;
  for (const q of [-1.5, 1.5]) {
    ctx.beginPath();
    ctx.moveTo(q, len + 3.4);
    ctx.lineTo(q * 0.9, len + 15);
    ctx.stroke();
  }
  P([[-5.2, len + 14.6], [5.2, len + 14.6], [4, len + 18], [-4, len + 18]], '#3d3b46');
  ctx.restore();
}

const DOOR = [null, '#ffb84a', '#ff5a2e', '#a35cff'];
// L'escena sencera. g.home = { save, chest: hi ha cofres per obrir }; g.exiting: l'heroi ja se'n va cap a la porta
export function drawHome(v, g) {
  const { ctx } = v;
  const { time } = g;
  const save = g.home.save;
  const L = layout(v);
  const { k, G, E } = L;
  const t = { ...THEMES.camp, ...pick(THEMES[DUNGEONS[save.dungeon].theme] || THEMES.cripta) };
  // La claror de la porta diu la dificultat triada
  if (DOOR[save.level]) t.lamp = DOOR[save.level];
  const key = `${v.cv.width}x${v.cv.height}|${save.dungeon}|${save.level}`;
  if (v.homeKey !== key) {
    v.homeKey = key;
    v.homeBg = mk(v.cv.width, v.cv.height);
    const c = v.homeBg.getContext('2d');
    c.setTransform(k, 0, 0, k, L.ox, 0);
    paintBack(c, L, t, 77 + save.dungeon * 100);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(v.homeBg, 0, 0);
  ctx.setTransform(k, 0, 0, k, L.ox, 0);
  const color = llumDe(HEROES[save.hero].sprite);
  // La claror de la porta batega
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, UW / 2, G - 42, 62, t.lamp || t.accent, (save.level ? 0.26 : 0.1) + 0.03 * Math.sin(time * 1.7));
  ctx.restore();
  lantern(ctx, 47, L.H * 0.17, time, 0, color);
  lantern(ctx, 133, L.H * 0.2, time, 1, color);

  // Els companys que ja tens esperen al fons, a la penombra
  const seats = [[45, -13], [136, -14], [62, -22], [119, -22], [31, -20]];
  save.heroes.filter((id) => id !== save.hero).slice(0, seats.length).forEach((id, i) => {
    const [x, dy] = seats[i];
    ctx.fillStyle = 'rgba(5,4,8,0.5)';
    ctx.beginPath();
    ctx.ellipse(x, G + dy, 11, 3, 0, 0, 7);
    ctx.fill();
    drawSprite(ctx, HEROES[id].sprite, x, G + dy, { res: Math.ceil(k * 1.2 * 2) / 2, scale: 1.2, flip: x > UW / 2, variant: 0, tint: '#0b0a10', tintA: 0.5, lean: ACC.calm ? 0 : Math.sin(time * 1.2 + i * 1.9) * 0.02 });
  });

  // Bassa de llum als peus de l'heroi: la pintada i, a sobre, la que batega
  { const cv = bassa(color, Math.ceil(k)); ctx.save(); ctx.globalAlpha = 0.8; ctx.drawImage(cv, UW / 2 - 92, G - 20 + 1, 184, 40); ctx.restore(); }
  const go = g.exiting ? Math.min(1, g.exiting.t / 0.34) : 0;
  const y = G - go * 24;
  const S = E * (1 - go * 0.45);
  const puls = 0.9 + 0.1 * Math.sin(time * 2.1);
  ctx.save();
  ctx.translate(UW / 2, y);
  ctx.scale(1, 0.27);
  ctx.globalCompositeOperation = 'lighter';
  const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 62);
  pool.addColorStop(0, withAlpha(color, 0.34 * puls));
  pool.addColorStop(0.55, withAlpha(color, 0.18 * puls));
  pool.addColorStop(0.8, withAlpha(color, 0.06 * puls));
  pool.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = pool;
  ctx.fillRect(-64, -64, 128, 128);
  ctx.restore();
  // Raconada de llum darrere de l'heroi, que el separa del fons
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, UW / 2, y - 15 * S, 24 * S, color, 0.2 * puls);
  ctx.restore();

  if (g.home.chest) {
    // El cofre que espera: es pot tocar
    const cx = 141;
    const cy = G + 10;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, cx, cy - 9, 26, '#ffc860', 0.2 + 0.08 * Math.sin(time * 2.6));
    ctx.restore();
    ctx.fillStyle = 'rgba(5,4,8,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 15, 3.6, 0, 0, 7);
    ctx.fill();
    const hop = ACC.calm ? 0 : Math.max(0, Math.sin(time * 1.3)) ** 24;
    drawSprite(ctx, 'cofre', cx, cy, { res: Math.ceil(k * 1.5 * 2) / 2, scale: 1.5, variant: 0, rot: Math.sin(time * 34) * 0.05 * hop, sy: 1 + hop * 0.05 });
  }

  // L'heroi
  ctx.fillStyle = 'rgba(5,4,8,0.6)';
  ctx.beginPath();
  ctx.ellipse(UW / 2, y + 1, 11.5 * S, 3 * S, 0, 0, 7);
  ctx.fill();
  const br = ACC.calm ? 0 : Math.sin(time * 2) * 0.013;
  drawSprite(ctx, HEROES[save.hero].sprite, UW / 2, y + 1.5, { res: heroRes(L), scale: S, sx: 1 - br, sy: 1 + br, variant: 0, lean: ACC.calm ? 0 : Math.sin(time * 1.3) * 0.018 + go * 0.06, tint: '#0b0a10', tintA: go * 0.6 });

  // Acaba de triar-se o de pujar de nivell: un anell i una claror
  const fl = g.home.flash || 0;
  if (fl > 0 && !ACC.calm) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, UW / 2, y - 15 * S, 34 * S, color, 0.5 * fl);
    ctx.strokeStyle = withAlpha(color, fl);
    ctx.lineWidth = 2.4 * fl;
    ctx.beginPath();
    ctx.ellipse(UW / 2, y, 16 + (1 - fl) * 62, (16 + (1 - fl) * 62) * 0.27, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  }

  // Guspires que pugen
  if (!ACC.calm) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const p = (time * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1;
      const x = 22 + ((i * 53) % 136) + Math.sin(time * 0.9 + i) * 5;
      ctx.fillStyle = withAlpha(i % 3 ? color : '#ffcf8a', 0.75 * Math.sin(p * Math.PI));
      ctx.beginPath();
      ctx.arc(x, G + 6 - p * 130, 0.45 + (i % 4) * 0.18, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Del tema del calabós només s'agafen els colors: la sala és sempre la mateixa
const pick = ({ wall, wallHi, wallLo, accent, lamp }) => ({ wall, wallHi, wallLo, accent, lamp: lamp || accent });

// Què s'ha tocat de l'escena: 'heroi', 'cofre' o null (px i py en píxels de la pantalla de dibuix)
export function hitHome(v, px, py, chest) {
  const L = layout(v);
  const x = (px - L.ox) / L.k;
  const y = py / L.k;
  if (chest && Math.abs(x - 141) < 17 && y > L.G - 14 && y < L.G + 16) return 'cofre';
  if (Math.abs(x - UW / 2) < 14 * L.E && y > L.G - 32 * L.E && y < L.G + 5) return 'heroi';
  return null;
}

const heroRes = (L) => Math.ceil(L.k * L.E);
// Prepara l'heroi gran abans d'ensenyar l'escena (és el dibuix que més costa)
export function prepareHome(v, id) {
  sprite(HEROES[id].sprite, heroRes(layout(v)), 0);
}

// La vista d'un mapa per a la seva targeta: la porta amb la llum del lloc i la silueta de l'últim cap
// La vista de la Mina: puntals de fusta, la via que se'n va endins i una vagoneta plena de cristalls
function paintMine(ctx, t, closed) {
  const A = closed ? 0.3 : 1;
  glow(ctx, 48, 52, 34, t.lamp, 0.35 * A);
  // La via, en perspectiva
  for (let i = 0; i < 6; i++) {
    const k = i / 6;
    const y = 58 + k * k * 34;
    const w = 6 + k * 17;
    poly(ctx, [[48 - w, y, 1], [48 + w, y, 1], [48 + w + 1, y + 1.4 + k * 2, 1], [48 - w - 1, y + 1.4 + k * 2, 1]], '#4b3a2b', { line: 0.8, seed: 51 + i, shade: 0.3, light: 0 });
  }
  ctx.strokeStyle = '#6d6a70';
  ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(48 + s * 3, 56);
    ctx.lineTo(48 + s * 17, 88);
    ctx.stroke();
  }
  // Puntals
  for (const s of [-1, 1]) poly(ctx, [[48 + s * 23, 90, 1], [48 + s * 20, 30, 1], [48 + s * 15.5, 30, 1], [48 + s * 17.5, 90, 1]], '#5f4a36', { line: 1.2, seed: 61 + s, shade: 0.35, light: 0.1 });
  poly(ctx, [[25, 27, 1], [71, 25, 1], [71.5, 31, 1], [24.5, 33, 1]], '#6d5640', { line: 1.2, seed: 64, shade: 0.35, light: 0.15 });
  // Vagoneta
  for (const [x, h, w, c] of [[40, 13, 4, '#a24b8f'], [47, 18, 4.6, '#d678c0'], [54, 14, 4.2, '#b75aa2'], [59, 9, 3, '#d678c0']]) poly(ctx, [[x - w, 66, 1], [x - w * 0.8, 66 - h * 0.7, 1], [x, 66 - h, 1], [x + w * 0.8, 66 - h * 0.65, 1], [x + w, 66, 1]], closed ? '#2b2833' : c, { line: 1, seed: 70 + x, shade: 0.3, light: closed ? 0 : 0.3 });
  poly(ctx, [[33, 64, 1], [63, 64, 1], [59, 77, 1], [37, 77, 1]], '#55525c', { line: 1.3, seed: 81, shade: 0.4, light: 0.15 });
  for (const x of [40.5, 55.5]) poly(ctx, [[x - 3.4, 79], [x, 75.6], [x + 3.4, 79], [x, 82.4]], '#37353d', { line: 1.1, seed: 82 + x, shade: 0.2, light: 0.1 });
  if (!closed) glow(ctx, 48, 58, 26, t.lamp, 0.3);
}

// La vista del Pou: les parets que baixen cap a una claror, i la corda amb un fanal
function paintWell(ctx, t, closed) {
  const dim = closed ? 0.25 : 1;
  // Anelles de pedra cada cop més petites i més fosques
  for (let i = 0; i < 5; i++) {
    const r = 1 - i * 0.18;
    const y = 50 + i * 7;
    const ring = [[48 - 25 * r, y], [48 - 14 * r, y - 7 * r], [48 + 14 * r, y - 7 * r], [48 + 25 * r, y], [48 + 14 * r, y + 7 * r], [48 - 14 * r, y + 7 * r]];
    poly(ctx, ring, ['#3b3547', '#2f2a3a', '#231f2c', '#191621', '#100d16'][i], { line: 1.3 - i * 0.15, seed: 31 + i, shade: 0.35, light: closed ? 0 : 0.08 });
  }
  glow(ctx, 48, 79, 20, t.lamp, 0.75 * dim);
  ctx.strokeStyle = '#08070a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, 10);
  ctx.lineTo(48, 42);
  ctx.stroke();
  poly(ctx, [[43, 44, 1], [48, 39, 1], [53, 44, 1]], '#3d3b46', { line: 1, seed: 41, shade: 0, light: 0 });
  poly(ctx, [[44, 44, 1], [52, 44, 1], [51.4, 54, 1], [44.6, 54, 1]], closed ? '#2b2833' : t.lamp, { line: 1, seed: 42, shade: 0, light: 0.2 });
  glow(ctx, 48, 49, 26, t.lamp, 0.5 * dim);
}

export function paintCard(cv, i, closed) {
  const d = DUNGEONS[i];
  const t = pick(THEMES[d.theme]);
  const [w, h, k] = [96, 84, 3];
  cv.width = w * k;
  cv.height = h * k;
  const ctx = cv.getContext('2d');
  ctx.scale(k, k);
  const R = rng(90 + i);
  ctx.fillStyle = '#0b0a0d';
  ctx.fillRect(0, 0, w, h);
  let n = 0;
  for (let y = -3, row = 0; y < h; y += 13, row++) for (let x = -(row % 2) * 10; x < w; ) {
    const bw = 17 + R() * 11;
    block(ctx, x, y, bw, 13, { ...THEMES.camp, ...t }, R, 500 + i * 50 + n++, true);
    x += bw;
  }
  ctx.fillStyle = 'rgba(11,10,13,0.5)';
  ctx.fillRect(0, 0, w, h);
  poly(ctx, [[14, 86, 1], [14, 34], [25, 15], [48, 8], [71, 15], [82, 34], [82, 86, 1]], t.wall, { line: 1.7, seed: 7 + i, shade: 0.35, light: 0.1 });
  const hole = poly(ctx, [[22, 86, 1], [22, 38], [31, 22], [48, 16], [65, 22], [74, 38], [74, 86, 1]], '#070609', { line: 1.4, seed: 8 + i, shade: 0, light: 0 });
  ctx.save();
  ctx.beginPath();
  hole.forEach((p, q) => (q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.clip();
  glow(ctx, 48, 74, 50, t.lamp, closed ? 0.12 : 0.6);
  if (d.well) {
    paintWell(ctx, t, closed);
    ctx.restore();
    return;
  }
  if (d.mine) {
    paintMine(ctx, t, closed);
    ctx.restore();
    return;
  }
  const last = d.zones[d.zones.length - 1];
  const name = ENEMIES[last.boss || last.bosses[0]].sprite;
  const [bx, by, bw, bh] = SPRITES[name].box;
  const z = Math.min(50 / bw, 56 / bh);
  drawSprite(ctx, name, 48 - (bx + bw / 2) * z, 82 - (by + bh) * z + 2, { res: Math.ceil(k * z), scale: z, variant: 0, tint: '#060508', tintA: closed ? 0.97 : 0.72 });
  ctx.restore();
}
