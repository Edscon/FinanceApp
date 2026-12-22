// ai.js — comportament dels enemics. Cada IA decideix on es mou i quin atac anuncia.
// Un atac anunciat (intent) és { kind, dmg, zones: [...] }. Una zona amb follow:true
// es mou amb l'enemic: si l'empens, la zona de perill va amb ell.
const hyp = Math.hypot;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function approach(e, s, api, max, jitter = 0.5) {
  const h = s.hero;
  const d = hyp(h.x - e.x, h.y - e.y);
  const want = e.r + h.r + 4;
  if (d <= want + 2) return null;
  const step = Math.min(max, d - want);
  const a = Math.atan2(h.y - e.y, h.x - e.x) + (api.rand(s) - 0.5) * jitter;
  return api.spot(s, e, e.x + Math.cos(a) * step, e.y + Math.sin(a) * step);
}

// Distància fins a la paret seguint un angle
function wallDist(x, y, ang, api) {
  const cx = Math.cos(ang);
  const cy = Math.sin(ang);
  let t = 1e9;
  if (cx > 1e-6) t = Math.min(t, (api.RW - x) / cx);
  else if (cx < -1e-6) t = Math.min(t, -x / cx);
  if (cy > 1e-6) t = Math.min(t, (api.RH - y) / cy);
  else if (cy < -1e-6) t = Math.min(t, -y / cy);
  return t;
}

const circle = (r) => ({ shape: 'circle', x: 0, y: 0, r, follow: true });
const band = (ang, len, hw) => ({ shape: 'band', x: 0, y: 0, ang, len, hw, follow: true });
const bite = (r, dmg = 1) => ({ kind: 'bite', dmg, zones: [circle(r)] });

function charge(e, s, api, hw, max, dmg) {
  const h = s.hero;
  const ang = Math.atan2(h.y - e.y, h.x - e.x);
  const len = clamp(wallDist(e.x, e.y, ang, api) - e.r - 1, 18, max);
  return { kind: 'charge', dmg, zones: [band(ang, len, hw)] };
}

// Envestida: l'enemic recorre la seva franja fins al final (o fins on hi hagi lloc)
function dash(e, s, api) {
  const z = e.intent.zones[0];
  const tx = clamp(e.x + Math.cos(z.ang) * z.len, e.r + 1, api.RW - e.r - 1);
  const ty = clamp(e.y + Math.sin(z.ang) * z.len, e.r + 1, api.RH - e.r - 1);
  const p = api.spot(s, e, tx, ty);
  if (!p) return;
  const x0 = e.x;
  const y0 = e.y;
  e.x = p[0];
  e.y = p[1];
  api.emit(s, { t: 'dash', id: e.id, x0, y0, x1: e.x, y1: e.y });
}

export const AI = {
  // Rata: salta cap a l'heroi i mossega tot el que té a prop.
  rata: {
    move: (e, s, api) => approach(e, s, api, 38),
    plan: () => bite(21),
  },

  // Ratpenat: envesteix en línia recta cap on ets ara. Cada tres torns descansa.
  ratpenat: {
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 3 === 0) return { kind: 'rest' };
      return charge(e, s, api, 7, 125, 1);
    },
    strike: (e, s, api) => dash(e, s, api),
  },

  // Ull: no es mou. Dispara un raig que travessa la sala i gira 45° cada torn.
  ull: {
    plan(e, s) {
      if (e.mem.a === undefined) e.mem.a = Math.round(Math.atan2(s.hero.y - e.y, s.hero.x - e.x) / (Math.PI / 4)) + 1;
      else e.mem.a++;
      const ang = (e.mem.a * Math.PI) / 4;
      return { kind: 'beam', dmg: 1, zones: [band(ang, 420, 5), band(ang + Math.PI, 420, 5)] };
    },
  },

  // Calavera: es manté lluny i llança foc a prop teu. El foc es queda a terra dos torns.
  calavera: {
    move(e, s, api) {
      const h = s.hero;
      const d = hyp(h.x - e.x, h.y - e.y);
      const a = d < 75 ? Math.atan2(e.y - h.y, e.x - h.x) + (api.rand(s) - 0.5) * 1.2 : api.rand(s) * TAU;
      const step = d < 75 ? 34 : 18;
      return api.spot(s, e, e.x + Math.cos(a) * step, e.y + Math.sin(a) * step);
    },
    plan(e, s, api) {
      const h = s.hero;
      const a = api.rand(s) * TAU;
      const r = api.rand(s) * 22;
      return { kind: 'lob', dmg: 1, zones: [{ shape: 'circle', x: clamp(h.x + Math.cos(a) * r, 14, api.RW - 14), y: clamp(h.y + Math.sin(a) * r, 14, api.RH - 14), r: 17 }] };
    },
    strike(e, s, api, hit, zones) {
      api.hazard(s, { kind: 'foc', shape: 'circle', x: zones[0].x, y: zones[0].y, r: 17, turns: 3, dmg: 1 });
    },
  },

  // Llot: lent. Deixa bassals enganxosos per on passa i, en morir, es parteix en dos.
  llot: {
    move(e, s, api) {
      const x = e.x;
      const y = e.y;
      const p = approach(e, s, api, 22, 0.3);
      if (p) api.hazard(s, { kind: 'bassal', shape: 'circle', x, y, r: 13, turns: 5, slow: true });
      return p;
    },
    plan: () => bite(24),
    death(e, s, api) {
      for (const k of [-1, 1]) {
        const b = api.spawn(s, 'llotet', clamp(e.x + k * 6, 6, api.RW - 6), clamp(e.y + k * 2, 6, api.RH - 6));
        b.vx = k * 90;
        b.vy = (api.rand(s) - 0.5) * 80;
        b.intent = { kind: 'rest' };
      }
    },
  },
  llotet: {
    move: (e, s, api) => approach(e, s, api, 32),
    plan: () => bite(15),
  },

  // Banyut: alterna un cop de terra enorme amb una envestida. Massa pesant per atordir-lo.
  banyut: {
    move: (e, s, api) => ((e.mem.k || 0) % 2 === 1 ? approach(e, s, api, 26, 0.2) : null),
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 2 === 1) return { kind: 'slam', dmg: 2, zones: [circle(36)] };
      return charge(e, s, api, 12, 150, 2);
    },
    strike(e, s, api) {
      if (e.intent.kind === 'charge') dash(e, s, api);
    },
  },
};

export function aiOf(name) {
  return AI[name] || AI.rata;
}
