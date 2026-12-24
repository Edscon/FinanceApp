// ai.js — comportament dels enemics. Cada IA decideix on es mou i quin atac anuncia.
// Un atac anunciat (intent) és { kind, dmg, zones: [...] }. Una zona amb follow:true
// es mou amb l'enemic: si l'empens, la zona de perill va amb ell.
import { ENEMIES } from './data.js';

const hyp = Math.hypot;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function approach(e, s, api, max, jitter = 0.5) {
  const h = s.hero;
  const d = hyp(h.x - e.x, h.y - e.y);
  const want = e.r + h.r + 4;
  if (d <= want + 2) return null;
  // Com més avall, més decidits: arriben abans (els caps finals, no: tenen el seu propi ritme)
  const step = Math.min(max * (e.boss ? 1 : s.hit.pace), d - want);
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
const ring = (r0, r1) => ({ shape: 'ring', x: 0, y: 0, r0, r1, follow: true });
const band = (ang, len, hw) => ({ shape: 'band', x: 0, y: 0, ang, len, hw, follow: true });
const bite = (r, dmg = 1) => ({ kind: 'bite', dmg, zones: [circle(r)] });

// Una línia recta que surt de l'enemic: si acaba on falta un tros de barana i ell hi cap, { side, y, t }; si no, null.
// Els que volen no cauen; a un cap n'hi ha prou de tocar el forat amb mig cos perquè cedeixi la vora.
function edgeAt(e, s, ang, room) {
  if (e.fly || !s.gaps.length) return null;
  const t = wallDist(e.x, e.y, ang, room);
  const x = e.x + Math.cos(ang) * t;
  const y = e.y + Math.sin(ang) * t;
  const m = e.r * (e.boss ? -0.15 : 0.6);
  const g = s.gaps.find((o) => (o.side < 0 ? x < 1 : x > room.RW - 1) && y > o.y0 + m && y < o.y1 - m);
  return g ? { side: g.side, y: clamp(y, g.y0 + e.r * 0.6, g.y1 - e.r * 0.6), t } : null;
}
// Per on caurà l'enemic en acabar l'envestida que prepara, o null. Es mira sempre des d'on és ara: si l'empenys, pot canviar
export function dropOf(e, s, room) {
  const z = e.intent && e.intent.kind === 'charge' && e.stun <= 0 ? e.intent.zones[0] : null;
  const g = z ? edgeAt(e, s, z.ang, room) : null;
  return g && g.t <= z.len + 3 ? g : null;
}

function charge(e, s, api, hw, max, dmg) {
  const h = s.hero;
  const ang = Math.atan2(h.y - e.y, h.x - e.x);
  // Si al final no hi ha barana, la franja arriba fins a la vora
  const g = edgeAt(e, s, ang, api);
  const len = clamp(g && g.t <= max ? g.t : wallDist(e.x, e.y, ang, api) - e.r - 1, 18, max);
  return { kind: 'charge', dmg, zones: [{ ...band(ang, len, hw), ...(e.fly ? {} : { cut: e.r }) }] };
}

// Envestida: l'enemic recorre la seva franja fins al final (o fins on hi hagi lloc)
// La primera pedra o columna que hi ha al camí d'una envestida: { t: fins on arriba, id }, o null
const HARD = new Set(['roca', 'columna', 'runa']);
function inTheWay(e, s, ang, len) {
  const cx = Math.cos(ang);
  const cy = Math.sin(ang);
  let top = null;
  for (const p of s.props) {
    if (!p.alive || !HARD.has(p.type)) continue;
    const px = p.x - e.x;
    const py = p.y - e.y;
    const t = px * cx + py * cy;
    if (t < e.r || t > len + e.r || Math.abs(py * cx - px * cy) > p.r + e.r * 0.55) continue;
    if (!top || t < top.t) top = { t, id: p.id, r: p.r };
  }
  return top && { t: Math.max(12, top.t - top.r), id: top.id };
}
// Envestida que una pedra pot parar: si n'hi ha cap al mig, la franja s'acaba allà i qui envesteix hi topa
function ram(e, s, api, hw, max, dmg) {
  const it = charge(e, s, api, hw, max, dmg);
  const z = it.zones[0];
  const b = inTheWay(e, s, z.ang, z.len);
  if (b) {
    z.len = b.t;
    it.into = b.id;
  }
  return it;
}
// Ha topat amb la pedra: la trenca i queda atordit fins que acaba el torn següent
function crash(e, s, api) {
  const p = s.props.find((q) => q.id === e.intent.into && q.alive);
  if (!p) return;
  api.smash(s, p);
  api.stagger(s, e);
}
// Un cap que ha quedat atordit fora del seu torn passa el següent obert
function dazed(e) {
  if (!e.mem.dizzy) return false;
  e.mem.dizzy = false;
  return true;
}

// Torna per on ha sortit de la sala, si a l'altre cap de la franja no hi havia barana: els caps finals s'hi agafen; la resta, cau
function dash(e, s, api) {
  const z = e.intent.zones[0];
  const out = dropOf(e, s, api);
  const tx = clamp(e.x + Math.cos(z.ang) * z.len, e.r + 1, api.RW - e.r - 1);
  const ty = clamp(e.y + Math.sin(z.ang) * z.len, e.r + 1, api.RH - e.r - 1);
  const p = api.spot(s, e, tx, ty);
  if (!p) return null;
  const x0 = e.x;
  const y0 = e.y;
  e.x = p[0];
  e.y = p[1];
  const gone = out && hyp(p[0] - tx, p[1] - ty) < 1; // ningú no li ha tallat el pas
  api.emit(s, { t: 'dash', id: e.id, x0, y0, x1: gone ? (out.side < 0 ? 0 : api.RW) : e.x, y1: gone ? out.y : e.y });
  if (!gone) return null;
  if (!e.boss) api.fall(s, e, { x: out.side < 0 ? -7 : api.RW + 7, y: out.y + 5 }, true);
  return out;
}

// Va a tocar del company que més val la pena d'ajudar: el que té més vida i, si empaten, el més proper.
// Sense companys, no es mou.
function escort(e, s, api, max) {
  let o = null;
  let best = 1e9;
  for (const q of s.enemies) {
    if (q === e || !q.alive) continue;
    const d = hyp(q.x - e.x, q.y - e.y);
    if (!o || q.maxHp > o.maxHp || (q.maxHp === o.maxHp && d < best)) {
      best = d;
      o = q;
    }
  }
  if (!o) return null;
  const want = e.r + o.r + 8;
  if (best <= want + 4) return null;
  const a = Math.atan2(o.y - e.y, o.x - e.x);
  const step = Math.min(max, best - want);
  return api.spot(s, e, e.x + Math.cos(a) * step, e.y + Math.sin(a) * step);
}

// A qui protegeix el Guardià: primer els que fan feina de lluny o ajuden els altres; si no n'hi ha, el que té més vida
const WARDS = ['enterramorts', 'taut', 'ull'];
// Es posa entre tu i ell, per rebre els cops
function cover(e, s, api, max) {
  const h = s.hero;
  let o = null;
  let top = -1;
  for (const q of s.enemies) {
    if (q === e || !q.alive) continue;
    const i = WARDS.indexOf(q.type);
    const val = (i < 0 ? 0 : 10 - i) * 1e6 + q.maxHp * 1e3 - hyp(q.x - e.x, q.y - e.y);
    if (val > top) [o, top] = [q, val];
  }
  const a = Math.atan2(h.y - o.y, h.x - o.x);
  const want = e.r + o.r + 7;
  const x = clamp(o.x + Math.cos(a) * want, e.r + 1, api.RW - e.r - 1);
  const y = clamp(o.y + Math.sin(a) * want, e.r + 1, api.RH - e.r - 1);
  const d = hyp(x - e.x, y - e.y);
  if (d < 5) return null;
  const step = Math.min(max, d);
  return api.spot(s, e, e.x + ((x - e.x) / d) * step, e.y + ((y - e.y) / d) * step);
}

// Fa aparèixer n enemics al voltant de qui els crida (si hi ha lloc i no n'hi ha massa).
// `poor`: els que surten no porten or ni espurnes.
function summon(e, s, api, type, n, max, poor = false) {
  const d = ENEMIES[type];
  let alive = 0;
  for (const o of s.enemies) if (o.alive) alive++;
  const a0 = api.rand(s) * TAU;
  let made = 0;
  for (let i = 0; i < 14 && made < n && alive + made < max; i++) {
    const a = a0 + i * 2.4;
    const dist = e.r + d.r + 6 + (i > 6 ? 14 : 0);
    const x = clamp(e.x + Math.cos(a) * dist, d.r + 2, api.RW - d.r - 2);
    const y = clamp(e.y + Math.sin(a) * dist, d.r + 2, api.RH - d.r - 2);
    if (!api.free(s, { r: d.r, fly: !!d.fly, hot: !!d.hot }, x, y)) continue;
    const b = api.spawn(s, type, x, y);
    b.intent = { kind: 'rest' };
    if (poor) b.poor = true;
    made++;
  }
  return made;
}

// Ha sonat la campana del Cavaller: un pas de dret cap a l'heroi
export const called = (e, s, api) => approach(e, s, api, 22, 0);

// Reforços que un cap crida quan canvia de fase
export function reinforce(e, s, api) {
  const a = ENEMIES[e.type].phase2.adds;
  if (a) summon(e, s, api, a[0], a[1], 8);
}

// Reforços periòdics d'un cap: cada `every` torns en ve un, si no n'hi ha ja `max` de vius. No porten or ni espurnes.
export function backup(s, api) {
  const c = s.call;
  if (!c || s.turn % c.every) return;
  const boss = s.enemies.find((e) => e.alive && e.boss);
  if (boss) summon(boss, s, api, c.what, 1, c.max, true);
}

// Foc que es queda cremant a terra
const fire = (s, api, x, y, r = 14, turns = 3) => api.hazard(s, { kind: 'foc', shape: 'circle', x: clamp(x, 10, api.RW - 10), y: clamp(y, 10, api.RH - 10), r, turns, dmg: 1 });

const alone = (e, s) => !s.enemies.some((o) => o !== e && o.alive);

// Atordit: el cap no ataca i rep el doble de mal fins que li torna a tocar (vegeu OPEN a sim.js)
const open = () => ({ kind: 'open' });

// Els bessons: si l'heroi els toca tots dos en un mateix llançament, queden atordits. Després, abans de poder-hi tornar,
// han d'haver picat almenys un cop
function both(e, s, api, src) {
  const sol = s.enemies.find((o) => o.alive && o.type === 'bessons');
  const lluna = s.enemies.find((o) => o.alive && o.type === 'lluna');
  if (src !== 'hero' || !sol || !lluna || sol.open || sol.ward) return;
  const m = sol.mem;
  if (m.shot !== s.stats.shots) {
    m.shot = s.stats.shots;
    m.hit = [];
  }
  if (!m.hit.includes(e.type)) m.hit.push(e.type);
  if (m.hit.length < 2 || m.tired) return;
  m.tired = true;
  api.stagger(s, sol, 'both');
  lluna.intent = open();
  lluna.open = true;
}

// On cauen els trossos de volta: a mig camí de l'heroi, un a cada costat (mai més de quatre a la sala)
function rubble(e, s, api) {
  const n = Math.min(2, 4 - s.props.filter((p) => p.alive && p.type === 'runa').length);
  const h = s.hero;
  const a = Math.atan2(h.y - e.y, h.x - e.x);
  const d = clamp(hyp(h.x - e.x, h.y - e.y) * 0.55, 52, 110);
  const out = [];
  for (let i = 0; i < n; i++) {
    const w = a + (i ? 1 : -1) * (0.18 + api.rand(s) * 0.4);
    out.push({ shape: 'circle', x: clamp(e.x + Math.cos(w) * d, 14, api.RW - 14), y: clamp(e.y + Math.sin(w) * d, 14, api.RH - 14), r: 12 });
  }
  return out;
}

// Mal que cal fer-li a la campana per trencar-li el toc de morts
const KNELL = 0.13;
const knellNeed = (e) => Math.max(1, Math.round(e.maxHp * KNELL));

// Envestida amb rebot: va fins a la paret i surt rebotada. Dues franges; la segona comença on acaba la primera.
function rebound(e, s, api, hw, dmg, max2 = 120) {
  const h = s.hero;
  const a1 = Math.atan2(h.y - e.y, h.x - e.x);
  const reach = wallDist(e.x, e.y, a1, api);
  const l1 = Math.max(18, reach - e.r - 1);
  const bx = e.x + Math.cos(a1) * l1;
  const by = e.y + Math.sin(a1) * l1;
  // Quina paret toca: les de costat giren l'angle en horitzontal; les de dalt i de baix, en vertical
  const ex = e.x + Math.cos(a1) * reach;
  const side = ex < 1 || ex > api.RW - 1;
  const a2 = side ? Math.PI - a1 : -a1;
  const l2 = clamp(wallDist(bx, by, a2, api) - e.r - 1, 18, max2);
  return { kind: 'rebound', dmg, zones: [band(a1, l1, hw), { shape: 'band', x: bx - e.x, y: by - e.y, ang: a2, len: l2, hw, follow: true }] };
}

// Recorre les dues franges de l'envestida amb rebot
function dash2(e, s, api) {
  const [z1, z2] = e.intent.zones;
  const x0 = e.x;
  const y0 = e.y;
  const fit = (v, max) => clamp(v, e.r + 1, max - e.r - 1);
  const bx = fit(x0 + z2.x, api.RW);
  const by = fit(y0 + z2.y, api.RH);
  const p = api.spot(s, e, fit(bx + Math.cos(z2.ang) * z2.len, api.RW), fit(by + Math.sin(z2.ang) * z2.len, api.RH));
  if (!p) return dash(e, s, api);
  e.x = p[0];
  e.y = p[1];
  api.emit(s, { t: 'dash', id: e.id, x0, y0, x1: e.x, y1: e.y, via: [bx, by] });
}

// Files d'arrels de banda a banda de la sala. `odd` tria les files senars o les parelles: una vegada unes, la següent les altres.
const ROWS = { gap: 42, hw: 10 };
function rows(api, odd) {
  const zones = [];
  for (let y = ROWS.gap / 2 + (odd ? ROWS.gap / 2 : 0); y < api.RH - 4; y += ROWS.gap) zones.push({ shape: 'band', x: 0, y, ang: 0, len: api.RW, hw: ROWS.hw });
  return zones;
}

// Quatre franges en creu; `a0` les tomba (0: drets; un vuitè de volta: de biaix)
const cross = (len, hw, a0) => [0, 1, 2, 3].map((i) => band(a0 + (i * Math.PI) / 2, len, hw));

// ---------- Miralls (Geoda) ----------
// Un enemic amb mirall desa a `mem.mir` l'angle cap on el té girat i a `mem.arc` l'amplada que tapa.

// Té el mirall alçat ara mateix? Atordit, obert o canviant de fase, el porta abaixat
export function mirrored(e) {
  return e.alive && e.mem.mir != null && e.stun <= 0 && !e.open && !e.ward;
}

// El cop li ve de cara, contra el mirall? (nx, ny) va de l'enemic cap a l'heroi
export function glances(e, nx, ny) {
  if (!mirrored(e)) return false;
  let d = Math.abs(Math.atan2(ny, nx) - e.mem.mir) % TAU;
  if (d > Math.PI) d = TAU - d;
  return d < e.mem.arc / 2;
}

// Raig que rebota a les parets: una franja per tram, cadascuna comença on acaba l'anterior. L'última fa `max` com a molt.
function bounceRay(e, api, ang, hw, max, bounces) {
  const zones = [];
  let x = e.x;
  let y = e.y;
  let a = ang;
  for (let i = 0; i <= bounces; i++) {
    const reach = wallDist(x, y, a, api);
    zones.push({ shape: 'band', x: x - e.x, y: y - e.y, ang: a, len: i < bounces ? reach : clamp(reach, 18, max), hw, follow: true });
    x += Math.cos(a) * reach;
    y += Math.sin(a) * reach;
    // Les parets de costat giren l'angle en horitzontal; les de dalt i de baix, en vertical; un racó, totes dues coses
    const side = x < 1 || x > api.RW - 1;
    const end = y < 1 || y > api.RH - 1;
    a = side && end ? a + Math.PI : side ? Math.PI - a : -a;
    x = clamp(x, 0, api.RW);
    y = clamp(y, 0, api.RH);
  }
  return zones;
}

// Un pas cap al mig de la sala (o cap a l'alçada `cy`), per no quedar-se d'esquena a la paret
function inward(e, s, api, max, cy = api.RH / 2) {
  const dx = api.RW / 2 - e.x;
  const dy = cy - e.y;
  const d = hyp(dx, dy);
  if (d < 4) return null;
  const k = Math.min(max, d) / d;
  return api.spot(s, e, e.x + dx * k, e.y + dy * k);
}

// Rebots del darrer llançament de l'heroi, sense comptar els que ja portava en sortir
const echoes = (s, max) => (s.shot ? clamp(s.shot.rebots - (s.shot.base || 0), 0, max) : 0);

// El fanal encès més proper a aquest enemic
function nearLamp(e, s, api) {
  let top = null;
  for (const l of api.lamps(s)) {
    const d = hyp(l.x - e.x, l.y - e.y);
    if (!top || d < top.d) top = { ...l, d };
  }
  return top;
}
// Cada quants torns fa l'eclipsi l'Apagallums a la segona fase
const ECLIPSE = 3;

// Els que no volen que els agafis: si et tenen a menys de `near`, fugen de tu; si no, volten
function away(e, s, api, near, flee, stroll) {
  const h = s.hero;
  const close = hyp(h.x - e.x, h.y - e.y) < near;
  const a = close ? Math.atan2(e.y - h.y, e.x - h.x) + (api.rand(s) - 0.5) * 1.1 : api.rand(s) * TAU;
  const step = close ? flee : stroll;
  // Acorralat contra una paret, s'escapa de costat
  for (const w of [0, 0.9, -0.9, 1.7, -1.7]) {
    const p = api.spot(s, e, clamp(e.x + Math.cos(a + w) * step, e.r + 1, api.RW - e.r - 1), clamp(e.y + Math.sin(a + w) * step, e.r + 1, api.RH - e.r - 1));
    if (p && (!close || hyp(p[0] - e.x, p[1] - e.y) > step * 0.5)) return p;
  }
  return null;
}
// La forca de l'Espantall: tres carrers paral·lels cap a l'heroi, amb `gap` entre un i l'altre
function lanes(e, api, ang, gap, hw) {
  return [-1, 0, 1].map((k) => {
    const x = -Math.sin(ang) * gap * k;
    const y = Math.cos(ang) * gap * k;
    return { ...band(ang, clamp(wallDist(clamp(e.x + x, 1, api.RW - 1), clamp(e.y + y, 1, api.RH - 1), ang, api) - 1, 20, 400), hw), x, y };
  });
}
// Els corbs: un cercle sobre l'heroi i la resta al voltant, sense trepitjar-se
function crows(s, api, n) {
  const h = s.hero;
  const out = [{ shape: 'circle', x: h.x, y: h.y, r: 15 }];
  for (let i = 0; i < 40 && out.length < n; i++) {
    const a = api.rand(s) * TAU;
    const d = 32 + api.rand(s) * 58;
    const x = clamp(h.x + Math.cos(a) * d, 14, api.RW - 14);
    const y = clamp(h.y + Math.sin(a) * d, 14, api.RH - 14);
    if (out.every((z) => hyp(z.x - x, z.y - y) > 30)) out.push({ shape: 'circle', x, y, r: 14 });
  }
  return out;
}
// On sortiran les carbasses noves: llocs lliures, ni a tocar de l'heroi ni enganxats a l'Espantall
function seeds(e, s, api, n) {
  const h = s.hero;
  const out = [];
  for (let i = 0; i < 60 && out.length < n; i++) {
    const x = Math.round(20 + api.rand(s) * (api.RW - 40));
    const y = Math.round(34 + api.rand(s) * (api.RH - 74));
    if (hyp(x - h.x, y - h.y) < 34 || hyp(x - e.x, y - e.y) < e.r + 22 || out.some((p) => hyp(p[0] - x, p[1] - y) < 40)) continue;
    if (api.free(s, { r: 9 }, x, y)) out.push([x, y]);
  }
  return out;
}

// L'altra marca de la Titella: un lloc lliure a un salt d'on és, ni a tocar de l'heroi ni enganxat a la primera
function otherMark(e, s, api) {
  const h = s.hero;
  for (let i = 0; i < 40; i++) {
    const a = api.rand(s) * TAU;
    const d = 54 + api.rand(s) * (i < 24 ? 44 : 90);
    const x = Math.round(e.x + Math.cos(a) * d);
    const y = Math.round(e.y + Math.sin(a) * d);
    if (hyp(x - h.x, y - h.y) > 42 && api.free(s, e, x, y)) return [x, y];
  }
  return null;
}

// ---------- Troll del Peatge ----------
// El que costa travessar la corda a cada fase, i quants trossos de barana i forats a terra hi pot haver
const TOLL = [2, 4];
const BREACH = 4;
const HOLES = 2;
// Ha topat amb la barana de costat i l'ha rebentada: hi queda un forat, al tros que li toca (vegeu GAP a sim.js)
function breach(e, s, api) {
  const side = e.x < e.r + 4 ? -1 : e.x > api.RW - e.r - 4 ? 1 : 0;
  if (!side || s.gaps.length >= BREACH) return;
  const y = api.GAP.at.reduce((a, b) => (Math.abs(b - e.y) < Math.abs(a - e.y) ? b : a));
  if (Math.abs(y - e.y) > 34 || s.gaps.some((g) => g.side === side && g.y0 < y && g.y1 > y)) return;
  api.gap(s, side, y);
}
// Trossos de pont que cauen: un sobre l'heroi i la resta al voltant
function chunks(s, api, n) {
  const h = s.hero;
  const out = [{ shape: 'circle', x: h.x, y: h.y, r: 16 }];
  for (let i = 0; i < 40 && out.length < n; i++) {
    const a = api.rand(s) * TAU;
    const d = 40 + api.rand(s) * 54;
    const x = clamp(h.x + Math.cos(a) * d, 26, api.RW - 26);
    const y = clamp(h.y + Math.sin(a) * d, 36, api.RH - 60);
    if (out.every((z) => hyp(z.x - x, z.y - y) > 36)) out.push({ shape: 'circle', x, y, r: 16 });
  }
  return out;
}

// ---------- La Presó ----------
// La Vetlladora: quina part de la vida se li fon cada torn, i quina en pren a un company
const MELT = 0.07;
const SIP = 0.25;
// El cercle de la seva flama: com més vida li queda, més gros
const flame = (e) => (e.r > 9 ? 26 + 24 * (e.hp / e.maxHp) : 17 + 18 * (e.hp / e.maxHp));
// De qui beu: dels companys a qui en queda més. Ni dels caps ni de les altres Vetlladores
const donors = (e, s, n) => s.enemies.filter((o) => o !== e && o.alive && !o.boss && o.hp > 3 && ENEMIES[o.type].ai !== 'cera').sort((a, b) => b.hp - a.hp).slice(0, n).map((o) => o.id);
// L'argolla: una franja recta que s'acaba a la primera reixa alçada (`cut`)
const lasso = (e, api, ang, len, hw) => ({ ...band(ang, clamp(wallDist(e.x, e.y, ang, api) - 2, 20, len), hw), cut: 1 });
// El cop de clau del Carceller, allà on s'atura
const SWING = 24;
// Surt a buscar l'heroi allà on s'ha aturat. Una reixa alçada li talla el pas; si pel camí trepitja un rail abaixat, s'hi queda a sobre
function hunt(e, s, api, far) {
  const h = api.prey(s);
  const d = hyp(h.x - e.x, h.y - e.y) || 1;
  const way = Math.min(far, d - e.r - h.r - 3);
  if (way < 3) return false;
  const tx = e.x + ((h.x - e.x) / d) * way;
  const ty = e.y + ((h.y - e.y) / d) * way;
  const on = api.treads(s, e, tx, ty);
  const step = on && on.k < api.reach(s, e, tx, ty) && api.free(s, e, on.x, on.y);
  const p = step ? [on.x, on.y] : api.spot(s, e, tx, ty);
  if (!p) return false;
  const [x0, y0] = [e.x, e.y];
  [e.x, e.y] = p;
  api.emit(s, { t: 'stride', id: e.id, x0, y0, x1: e.x, y1: e.y, rail: step });
  return true;
}
// Les gàbies que hi ha caigudes
const cagesOf = (s) => s.props.filter((p) => p.alive && p.type === 'gabia');

// Teranyines: mida, i quantes n'hi pot haver alhora a la sala
const WEB_R = 14;
const WEBS = 4;
// On la posa: al mig del camí entre tu i l'enemic que tens més a prop (que no sigui ella mateixa, si pot ser)
function webSpot(e, s, api) {
  const h = s.hero;
  let o = e;
  let best = 1e9;
  for (const q of s.enemies) {
    const d = hyp(q.x - h.x, q.y - h.y);
    if (q !== e && q.alive && d < best && d > 50) [o, best] = [q, d];
  }
  return [clamp(h.x + (o.x - h.x) * 0.55, WEB_R, api.RW - WEB_R), clamp(h.y + (o.y - h.y) * 0.55, WEB_R, api.RH - WEB_R)];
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

  // Guardià: s'arrima als seus i els cobreix amb l'escut. Mentre està despert, els enemics de dins del seu
  // cercle reben la meitat de mal (vegeu `guarded` a sim.js). Sol, ve cap a tu.
  guardia: {
    move: (e, s, api) => (alone(e, s) ? approach(e, s, api, 24, 0.3) : cover(e, s, api, 30)),
    plan: () => bite(18),
  },

  // Taüt: no es mou. Un torn sí i un no s'obre i en surt una rata, que no porta or. Cal trencar-lo aviat.
  taut: {
    plan(e) {
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 2) return { kind: 'brood', n: 1 };
      return { kind: 'summon', act: true, what: 'rata', n: 1 };
    },
    strike(e, s, api) {
      if (e.intent.kind === 'summon') summon(e, s, api, e.intent.what, e.intent.n, 8, true);
    },
  },

  // Enterramorts: fuig de tu i, un torn sí i un no, torna a aixecar l'últim enemic que ha caigut (el lloc es veu a terra).
  // Els que cauen en un forat no els pot aixecar. Sense feina, pica amb la pala qui té a tocar.
  enterramorts: {
    move: (e, s, api) => away(e, s, api, 90, 34, 14),
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      const g = (s.graves || [])[(s.graves || []).length - 1];
      if (!g || e.mem.k % 2 === 0) return bite(19);
      return { kind: 'raise', act: true, what: g.type, x: g.x, y: g.y };
    },
    strike(e, s, api) {
      const it = e.intent;
      if (it.kind !== 'raise') return;
      const d = ENEMIES[it.what];
      s.graves = s.graves.filter((g) => g.x !== it.x || g.y !== it.y);
      if (!api.free(s, { r: d.r, fly: !!d.fly, hot: !!d.hot }, it.x, it.y)) return;
      const o = api.spawn(s, it.what, it.x, it.y);
      o.hp = Math.max(1, Math.round(o.maxHp * 0.5));
      o.poor = true;
      o.intent = { kind: 'rest' };
    },
  },

  // Aranya: un torn teixeix una teranyina entre tu i l'enemic que tens més a prop; el següent, si hi has quedat
  // enganxat, se't tira a sobre, i si no, pica qui té al costat
  aranya: {
    move: (e, s, api) => (e.mem.caught ? null : away(e, s, api, 62, 26, 20)),
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      const h = s.hero;
      // planAll corre abans que el torn avanci
      e.mem.caught = s.stuck === s.turn + 1;
      if (e.mem.caught) return charge(e, s, api, 9, 170, 1);
      if (e.mem.k % 2 === 0) return bite(21);
      const [x, y] = webSpot(e, s, api);
      if (hyp(x - h.x, y - h.y) < WEB_R + h.r + 4) return bite(21);
      return { kind: 'web', act: true, x, y };
    },
    strike(e, s, api) {
      const it = e.intent;
      if (it.kind === 'charge') dash(e, s, api);
      if (it.kind !== 'web') return;
      const old = s.hazards.filter((h) => h.web);
      if (old.length >= WEBS) s.hazards.splice(s.hazards.indexOf(old[0]), 1);
      if (hyp(it.x - s.hero.x, it.y - s.hero.y) > WEB_R + s.hero.r + 2) api.hazard(s, { kind: 'teranyina', shape: 'circle', x: it.x, y: it.y, r: WEB_R, turns: 6, web: true });
    },
  },

  // Follet: no pica. Vola lluny de tu i encén el terra allà on t'has aturat: el lloc d'on surts ja no és segur
  follet: {
    move: (e, s, api) => away(e, s, api, 100, 40, 26),
    plan: () => ({ kind: 'trail', act: true }),
    strike(e, s, api) {
      const h = s.hero;
      api.hazard(s, { kind: 'foc', shape: 'circle', x: h.x, y: h.y, r: 15, turns: 4, dmg: 1 });
    },
  },

  // ---------- La Vila Buida ----------

  // Porquet: envesteix amb l'ast de rostir fins a la paret i aparta les carbasses que troba. Si no t'enxampa, hi topa i l'olla
  // li cau als ulls: passa el torn següent obert. Després fa un mos i recula per agafar embranzida.
  porquet: {
    move(e, s, api) {
      const k = e.intent.kind;
      if (e.mem.blind || k === 'charge') return null;
      return k === 'open' ? approach(e, s, api, 26, 0.4) : away(e, s, api, 70, 30, 18);
    },
    plan(e, s, api) {
      if (e.mem.blind) {
        e.mem.blind = false;
        return open();
      }
      e.mem.k = (e.mem.k || 0) + 1;
      const big = e.r > 9;
      return e.mem.k % 2 ? ram(e, s, api, big ? 10 : 7.5, 400, big ? 2 : 1) : bite(big ? 28 : 20);
    },
    strike(e, s, api, hit, zones) {
      if (e.intent.kind !== 'charge') return;
      api.plough(s, zones[0], e.r);
      if (dash(e, s, api) || hit) return;
      e.mem.blind = true;
      api.emit(s, { t: 'clonk', id: e.id, x: e.x, y: e.y, ang: zones[0].ang });
    },
  },

  // Mandràgora: arrelada. Mentre té veu compta els rebots de cada llançament i, si passen dels que aguanta, crida: vegeu
  // `shriek` a sim.js. Un torn sí i un no, treu una arrel sota els teus peus.
  mandragora: {
    plan(e, s) {
      if (e.mem.hoarse) {
        e.mem.hoarse = false;
        e.mem.k = 0;
        return { kind: 'hush' };
      }
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 2) return { kind: 'hark' };
      return { kind: 'grab', dmg: 1, zones: [{ shape: 'circle', x: s.hero.x, y: s.hero.y, r: 15 }] };
    },
    // Un cop la fa callar: torna a comptar des de zero
    hurt(e, s, api, src) {
      if (src === 'hero' && e.mem.left != null) e.mem.left = ENEMIES[e.type].ears;
    },
  },

  // Espantall: el cos és de palla i els cops gairebé no hi entren. Una carbassa que li rodoli a sobre li fa saltar el cap: queda
  // obert fins que s'acaba el torn següent. Forca de tres carrers, corbs que cauen en cercles, un salt amb ona i sembra carbasses.
  // Segona fase (encès): qui el toca es crema; els carrers i el salt deixen foc, i sembra mentre els corbs cauen.
  espantall: {
    plan(e, s, api) {
      const h = s.hero;
      const two = e.phase === 2;
      if (dazed(e)) {
        e.mem.hot = false;
        e.mem.tired = true;
        return open();
      }
      e.mem.tired = false;
      e.mem.hot = two;
      e.mem.k = (e.mem.k || 0) + 1;
      const few = s.props.filter((p) => p.alive && p.type === 'carbassa').length;
      // Amb quatre carbasses a la sala ja no en sembra més: torna a la forca
      const k = e.mem.k % 4 || (few > 3 ? 1 : 0);
      const ang = Math.atan2(h.y - e.y, h.x - e.x);
      if (k === 1) return { kind: 'fork', dmg: two ? 2 : 1, zones: lanes(e, api, ang, two ? 24 : 22, two ? 6 : 5.5) };
      if (k === 2) {
        const zones = crows(s, api, two ? 5 : 4);
        return two && few < 4 ? { kind: 'crows', dmg: 1, zones, seeds: seeds(e, s, api, few < 2 ? 2 : 1) } : { kind: 'crows', dmg: 1, zones };
      }
      if (k === 3) {
        const x = clamp(h.x, e.r + 2, api.RW - e.r - 2);
        const y = clamp(h.y, e.r + 2, api.RH - e.r - 2);
        return { kind: 'hop', dmg: 2, x, y, zones: [{ shape: 'circle', x, y, r: 24 }, { shape: 'ring', x, y, r0: 46, r1: two ? 74 : 64 }] };
      }
      return { kind: 'sow', act: true, seeds: seeds(e, s, api, Math.min(3, 4 - few)) };
    },
    strike(e, s, api, hit, zones) {
      const it = e.intent;
      for (const p of it.seeds || []) if (api.free(s, { r: 7.5 }, p[0], p[1])) api.sprout(s, 'carbassa', p[0], p[1]);
      if (it.kind === 'hop') {
        const p = api.spot(s, e, it.x, it.y);
        const [x0, y0] = [e.x, e.y];
        if (p) [e.x, e.y] = p;
        api.emit(s, { t: 'hop', id: e.id, x0, y0, x1: e.x, y1: e.y });
        api.blow(s, e.x, e.y, 60, 230);
      }
      if (e.phase !== 2) return;
      // Encès: per on passa la forca, i al voltant d'on cau, hi queda foc
      if (it.kind === 'fork') for (const z of zones) fire(s, api, z.x + Math.cos(z.ang) * z.len * (0.35 + api.rand(s) * 0.5), z.y + Math.sin(z.ang) * z.len * (0.35 + api.rand(s) * 0.5), 12, 2);
      if (it.kind === 'hop') for (const a of [0.5, 2.6, 4.7]) fire(s, api, e.x + Math.cos(a) * 30, e.y + Math.sin(a) * 30, 11, 2);
    },
    hurt(e, s, api, src) {
      if (src !== 'carbassa' || e.open || e.ward) return;
      api.stagger(s, e, 'head');
      // Sense cap, el foc que ha deixat s'apaga
      for (const z of s.hazards) if (z.kind === 'foc') api.emit(s, { t: 'douse', x: z.x, y: z.y, r: z.r });
      s.hazards = s.hazards.filter((z) => z.kind !== 'foc');
    },
  },

  // Titella: es mou els fils ella mateixa. Té dues marques a terra i, a cada rebot teu que no és contra ella, salta de l'una a
  // l'altra amb l'atac i tot (vegeu `tug` a sim.js): comptant els rebots se sap on serà. Atordida, no salta.
  titella: {
    move: (e, s, api) => approach(e, s, api, 30, 0.6),
    plan(e, s, api) {
      e.mem.b = otherMark(e, s, api);
      return { kind: 'lash', dmg: 1, zones: [circle(27)] };
    },
    after(e, s, api) {
      const b = e.mem.b;
      if (!b || !api.free(s, e, b[0], b[1])) return;
      const x0 = e.x;
      const y0 = e.y;
      e.mem.b = [x0, y0];
      e.x = b[0];
      e.y = b[1];
      e.vx = e.vy = 0;
      api.emit(s, { t: 'tug', id: e.id, x0, y0, x1: e.x, y1: e.y });
    },
  },

  // Cavaller de la campana: la porta posada, sense batall. El primer cop de cada llançament la fa sonar: ell queda atordit (mai dos
  // torns seguits), però en aturar-te tots els altres fan un pas cap a tu (vegeu `answer` a sim.js). El gros no s'atordeix.
  cavaller: {
    move: (e, s, api) => approach(e, s, api, 21, 0.2),
    plan(e) {
      const big = e.r > 9;
      e.mem.k = (e.mem.k || 0) + 1;
      if (big && e.mem.k % 2 === 0) return { kind: 'toll', dmg: 2, zones: [ring(36, 70)] };
      return { kind: 'clapper', dmg: 2, zones: [circle(big ? 42 : 33)] };
    },
    hurt(e, s, api, src) {
      if (src !== 'hero' || e.mem.rang === s.stats.shots) return;
      e.mem.rang = s.stats.shots;
      if (e.r <= 9 && s.turn - (e.mem.numb ?? -9) > 1) {
        e.mem.numb = s.turn;
        e.stun = Math.max(e.stun, 1);
      }
      s.shot.bell = e.id;
      api.emit(s, { t: 'bell', id: e.id, x: e.x, y: e.y });
    },
  },

  // Vetlladora: una espelma que vetlla els presos. Cada torn se li fon una mica de vida i deixa cera, que frena. Un torn crema al
  // voltant (com més vida té, més lluny arriba); l'altre, en pren al company a qui en queda més. Sola, es va consumint.
  cera: {
    move(e, s, api) {
      if (!e.alive) return null;
      e.hp -= Math.max(1, Math.round(e.maxHp * MELT));
      if (e.hp <= 0) return void api.kill(s, e, 'fosa');
      const { x, y } = e;
      const p = approach(e, s, api, 20, 0.3);
      if (p) api.hazard(s, { kind: 'cera', shape: 'circle', x, y, r: 12, turns: 4, slow: true });
      return p;
    },
    plan(e, s) {
      e.mem.k = (e.mem.k || 0) + 1;
      const from = e.mem.k % 2 === 0 && e.hp < e.maxHp ? donors(e, s, e.r > 9 ? 2 : 1) : [];
      if (from.length) return { kind: 'sip', act: true, from };
      return { kind: 'blaze', dmg: 1, zones: [circle(flame(e))] };
    },
    strike(e, s, api) {
      for (const id of e.intent.from || []) {
        const o = s.enemies.find((q) => q.id === id && q.alive);
        const n = o ? Math.min(Math.round(o.maxHp * SIP), o.hp - 1) : 0;
        if (n < 1) continue;
        o.hp -= n;
        e.hp = Math.min(e.maxHp, e.hp + n);
        api.emit(s, { t: 'sip', id: e.id, from: o.id, x0: o.x, y0: o.y, x1: e.x, y1: e.y, n });
      }
    },
    // Si la piques, el cercle s'encongeix a l'acte
    hurt(e, s) {
      if (e.intent && e.intent.kind === 'blaze') e.intent.zones[0].r = flame(e) * s.hit.wide;
    },
  },

  // Grilló: una bola de ferro que llança l'argolla en línia recta. Si t'enxampa, t'estira i t'encadena (vegeu `chain` a sim.js): el
  // llançament següent no te'n pots allunyar gaire, si no el piques. Una reixa alçada la para. Cada tres torns, recull la cadena.
  grillo: {
    move: (e, s, api) => (s.leash && s.leash.id === e.id ? null : approach(e, s, api, 20, 0.3)),
    plan(e, s, api) {
      const h = s.hero;
      if (s.leash && s.leash.id === e.id) return { kind: 'thrash', dmg: 1, zones: [circle(25)] };
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 3 === 0) return { kind: 'rest' };
      return { kind: 'chain', dmg: 1, zones: [lasso(e, api, Math.atan2(h.y - e.y, h.x - e.x), 88, 6)] };
    },
    strike(e, s, api, hit) {
      if (hit && e.intent.kind === 'chain') api.chain(s, e, 54);
    },
  },

  // Carceller: porta el davant de ferro (com un mirall: vegeu `glances`). Quan et surt a buscar, va allà on t'has aturat i hi pica amb
  // la clau; les reixes alçades li tallen el pas, i si s'atura damunt d'un rail abaixat, quan la reixa puja s'hi queda clavat i obert
  // (`catches` a sim.js). Entre cacera i cacera, llança una cadena o deixa caure gàbies, que es queden a la sala fins a les següents.
  // Segona fase: els presos s'han escapat. Corre més, llança dues cadenes i fa sortir reixes noves sota els teus peus.
  carceller: {
    plan(e, s, api) {
      const h = s.hero;
      const two = e.phase === 2;
      const aim = Math.atan2(h.y - e.y, h.x - e.x);
      e.mem.mir = aim;
      const { arc, far, key } = ENEMIES[e.type];
      e.mem.arc = arc[two ? 1 : 0];
      if (dazed(e)) return open();
      const cycle = ['hunt', 'chain', 'hunt', 'cages'];
      const what = cycle[(e.mem.k || 0) % cycle.length];
      e.mem.k = (e.mem.k || 0) + 1;
      if (what === 'hunt') return { kind: 'hunt', dmg: key[two ? 1 : 0], walks: true, zones: [{ ...circle(far[two ? 1 : 0] + SWING), swing: SWING }] };
      if (what === 'cages') return { kind: 'cages', dmg: 2, zones: chunks(s, api, two ? 4 : 3) };
      if (!two) return { kind: 'chain', dmg: 2, zones: [lasso(e, api, aim, 190, 7)] };
      // Sense presos, dues cadenes alhora i una reixa nova sota els teus peus, travessada al camí entre tots dos
      const tall = Math.abs(h.x - e.x) > Math.abs(h.y - e.y);
      const x = clamp(h.x, tall ? 10 : 25, api.RW - (tall ? 10 : 25));
      const y = clamp(h.y, tall ? 28 : 12, api.RH - (tall ? 28 : 12));
      const under = { shape: 'band', x: tall ? x : x - 25, y: tall ? y - 25 : y, ang: tall ? Math.PI / 2 : 0, len: 50, hw: 8, spears: true };
      return { kind: 'chain', dmg: 2, at: [x, y, tall], zones: [lasso(e, api, aim - 0.3, 190, 7), lasso(e, api, aim + 0.3, 190, 7), under] };
    },
    strike(e, s, api, hit, zones) {
      const it = e.intent;
      if (it.kind === 'hunt') {
        const { swing } = zones[0];
        const went = hunt(e, s, api, zones[0].r - swing);
        const h = api.prey(s);
        e.mem.mir = Math.atan2(h.y - e.y, h.x - e.x);
        // Si no hi arriba, s'ha acabat: que no quedi pintat fins on hauria pogut arribar
        if (hyp(h.x - e.x, h.y - e.y) > swing) return void (e.intent = { kind: 'done' });
        e.intent = { kind: 'clout', dmg: it.dmg, zones: [circle(swing)] };
        api.again(s, e, went ? 0.38 : 0.12);
      }
      if (it.kind === 'chain' && zones.some((z) => !z.spears && api.inZone(z, s.hero.x, s.hero.y))) api.chain(s, e, 66);
      if (it.at) api.gate(s, ...it.at);
      if (it.kind !== 'cages') return;
      for (const p of cagesOf(s)) api.smash(s, p);
      for (const z of zones) if (api.free(s, { r: 9 }, z.x, z.y)) api.prop(s, 'gabia', z.x, z.y);
    },
  },

  // Troll del Peatge: té la pell de pedra i els cops gairebé no hi entren. Envesteix fins a la barana i la rebenta; si allà ja no n'hi
  // ha, s'hi queda penjant i passa el torn següent obert (`hung` a sim.js). Entre envestida i envestida, un cop de barrera al voltant,
  // o la barrera de banda a banda amb una corda al mig: qui la travessa volant paga peatge (`toll` a sim.js).
  // Segona fase: envesteix dos cops seguits, tira trossos de pont que foraden el terra i apuja el peatge.
  troll: {
    move(e, s, api) {
      if (api.hung(e)) return e.mem.dizzy ? null : inward(e, s, api, 44, e.y); // tot just s'hi ha agafat, o ja torna a pujar
      return e.intent.kind === 'charge' ? null : inward(e, s, api, 56); // torna al mig: des d'allà arriba a tots dos costats
    },
    plan(e, s, api) {
      const h = s.hero;
      const two = e.phase === 2;
      if (dazed(e)) return open();
      const cycle = two ? ['charge', 'charge', 'chunks', 'gate', 'slam'] : ['slam', 'charge', 'gate', 'charge'];
      const k = e.mem.k || 0;
      e.mem.k = k + 1;
      const what = cycle[k % cycle.length];
      e.mem.next = cycle[(k + 1) % cycle.length];
      if (what === 'charge') return charge(e, s, api, 12, 400, 2);
      if (what === 'slam') return { kind: 'slam', dmg: 2, zones: [circle(two ? 46 : 40)] };
      if (what === 'chunks') return { kind: 'chunks', dmg: 2, zones: chunks(s, api, 3) };
      const it = { kind: 'gate', dmg: 1, zones: [{ shape: 'band', x: 0, y: h.y, ang: 0, len: api.RW, hw: 9 }] };
      // La corda va entre tots dos; si són massa a prop, no hi cap
      if (Math.abs(h.y - e.y) > 54) Object.assign(it, { rope: Math.round((h.y + e.y) / 2), price: TOLL[two ? 1 : 0] });
      return it;
    },
    strike(e, s, api, hit, zones) {
      const it = e.intent;
      if (it.kind === 'charge') {
        const out = dash(e, s, api);
        if (!out) return breach(e, s, api);
        e.x = out.side < 0 ? 5 : api.RW - 5;
        e.y = out.y;
        api.stagger(s, e, 'hang');
      }
      if (it.kind !== 'chunks') return;
      for (const z of zones) if (s.pits.length < HOLES && api.free(s, { r: 13 }, z.x, z.y)) api.hole(s, z.x, z.y);
    },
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

  // ---------- Pantà ----------

  // Gripau: es manté a mitja distància i rauca. El rauc colpeja un anell: a tocar d'ell, o ben lluny, no et fa res.
  gripau: {
    move(e, s, api) {
      const h = s.hero;
      const d = hyp(h.x - e.x, h.y - e.y);
      const want = e.r + 25;
      if (Math.abs(d - want) < 9) return null;
      const a = Math.atan2(h.y - e.y, h.x - e.x) + (api.rand(s) - 0.5) * 0.9;
      const step = clamp(d - want, -34, 46);
      return api.spot(s, e, e.x + Math.cos(a) * step, e.y + Math.sin(a) * step);
    },
    plan: (e) => ({ kind: 'croak', dmg: e.r > 9 ? 2 : 1, zones: [ring(e.r + 13, e.r + (e.r > 9 ? 46 : 36))] }),
  },

  // Bolet: no es mou. El seu núvol d'espores creix cada torn; si el colpeges, torna a començar.
  bolet: {
    plan(e) {
      const k = Math.min(3, e.mem.k || 0);
      e.mem.k = (e.mem.k || 0) + 1;
      return { kind: 'spores', dmg: 1, zones: [circle(16 + k * 8)] };
    },
    hurt(e, s, api, src) {
      if (src !== 'hero') return;
      e.mem.k = 0;
      if (e.intent && e.intent.zones) e.intent.zones[0].r = 16 * s.hit.wide;
    },
  },

  // Cargol: la closca atura gairebé tot el mal directe. S'ha d'estampar contra parets o altres enemics.
  cargol: {
    move: (e, s, api) => approach(e, s, api, 20, 0.3),
    plan: () => bite(18),
  },

  // Mosquit: vola cap a tu i vigila un cercle molt ample. Si acabes el llançament a dins, se't tira a sobre.
  mosquit: {
    move: (e, s, api) => approach(e, s, api, 44, 0.8),
    plan: () => ({ kind: 'sting', dmg: 1, zones: [circle(40)] }),
    strike(e, s, api, hit) {
      if (!hit) return;
      const h = s.hero;
      const a = Math.atan2(e.y - h.y, e.x - h.x);
      const d = e.r + h.r + 2;
      const p = api.spot(s, e, h.x + Math.cos(a) * d, h.y + Math.sin(a) * d);
      if (!p) return;
      const x0 = e.x;
      const y0 = e.y;
      e.x = p[0];
      e.y = p[1];
      api.emit(s, { t: 'dash', id: e.id, x0, y0, x1: e.x, y1: e.y });
    },
  },

  // Tritó: es manté lluny i escup un ventall de tres línies cap on ets ara.
  trito: {
    move(e, s, api) {
      const h = s.hero;
      if (hyp(h.x - e.x, h.y - e.y) > 78) return null;
      const a = Math.atan2(e.y - h.y, e.x - h.x) + (api.rand(s) - 0.5) * 1.2;
      return api.spot(s, e, e.x + Math.cos(a) * 30, e.y + Math.sin(a) * 30);
    },
    plan(e, s, api) {
      const ang = Math.atan2(s.hero.y - e.y, s.hero.x - e.x);
      const zones = [];
      for (const k of [-1, 0, 1]) {
        const a = ang + k * 0.4;
        zones.push(band(a, clamp(wallDist(e.x, e.y, a, api) - 2, 18, 150), 4.5));
      }
      return { kind: 'spit', dmg: 1, zones };
    },
  },

  // ---------- Brasa ----------

  // Caliu: corre cap a tu i deixa foc allà d'on surt. El foc dura un torn.
  caliu: {
    move(e, s, api) {
      const x = e.x;
      const y = e.y;
      const p = approach(e, s, api, 50, 0.5);
      if (p && hyp(p[0] - x, p[1] - y) > 10) api.hazard(s, { kind: 'foc', shape: 'circle', x, y, r: 11, turns: 2, dmg: 1 });
      return p;
    },
    plan: () => bite(19),
  },

  // Braser: no ataca. Cada torn cura els enemics que té a prop, i els segueix a poc a poc.
  braser: {
    move: (e, s, api) => escort(e, s, api, 16),
    plan: (e, s) => (alone(e, s) ? { kind: 'rest' } : { kind: 'mend', act: true, r: 40, n: 9 }),
    strike(e, s, api) {
      const it = e.intent;
      if (it.kind !== 'mend') return;
      for (const o of s.enemies) if (o !== e && o.alive && hyp(o.x - e.x, o.y - e.y) < it.r) api.mend(s, o, Math.round(it.n * s.scale));
    },
  },

  // Bomba: s'acosta amb la metxa encesa i esclata al tercer torn. Si la mates abans, esclata igualment
  // i fa mal als enemics que té a prop.
  bomba: {
    move: (e, s, api) => approach(e, s, api, 32),
    plan(e) {
      e.mem.k = (e.mem.k || 0) + 1;
      const left = 3 - e.mem.k;
      if (left > 0) return { kind: 'fuse', n: left };
      return { kind: 'blast', dmg: 2, zones: [circle(32)] };
    },
    strike(e, s, api) {
      api.kill(s, e, 'blast');
    },
    death(e, s, api) {
      api.burst(s, e.x, e.y, 32, Math.round(22 * s.scale), 'bomba');
    },
  },

  // Espinós: un torn treu les punxes (no el toquis i no t'hi quedis a prop) i el següent descansa.
  espinos: {
    move: (e, s, api) => ((e.mem.k || 0) % 2 === 0 && e.mem.k !== undefined ? approach(e, s, api, 32, 0.3) : null),
    plan(e) {
      if (e.mem.k === undefined) e.mem.k = e.id % 2;
      e.mem.k++;
      if (e.mem.k % 2 === 0) {
        e.mem.spikes = false;
        return { kind: 'rest' };
      }
      e.mem.spikes = true;
      const zones = [circle(e.r + 12)];
      if (e.r > 9) for (let i = 0; i < 4; i++) zones.push(band(Math.PI / 4 + (i * Math.PI) / 2, 62, 4.5));
      return { kind: 'spikes', dmg: 1, zones };
    },
  },

  // ---------- Geoda ----------

  // Mirall: s'acosta amb el mirall girat cap a tu i empeny. El cop de cara hi rellisca (vegeu `front` a data.js):
  // cal picar-lo pels costats o per darrere, de carambola.
  // Mirall major (elit): envesteix fins a la paret amb el mirall al davant i s'hi queda clavat un torn, sense mirall;
  // si l'envestida no t'ha tocat, a més queda atordit.
  mirall: {
    move: (e, s, api) => (e.r > 9 ? (e.mem.k % 2 === 0 ? approach(e, s, api, 30, 0.2) : null) : approach(e, s, api, 26, 0.3)),
    plan(e, s, api) {
      const h = s.hero;
      e.mem.arc = 2.44;
      e.mem.mir = Math.atan2(h.y - e.y, h.x - e.x);
      if (e.r <= 9) return { kind: 'shove', dmg: 1, zones: [band(e.mem.mir, 30, 9)] };
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 2) return charge(e, s, api, 10, 400, 2);
      e.mem.mir = null;
      return e.mem.spent ? open() : { kind: 'rest' };
    },
    strike(e, s, api, hit) {
      if (e.intent.kind !== 'charge') return;
      dash(e, s, api);
      e.mem.spent = !hit;
    },
  },

  // Prisma: no es mou. Dos torns seguits dispara un raig cap on ets, que rebota un cop a la paret; el tercer descansa.
  prisma: {
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.mem.k % 3 === 0) return { kind: 'rest' };
      return { kind: 'glint', dmg: 1, zones: bounceRay(e, api, Math.atan2(s.hero.y - e.y, s.hero.x - e.x), 5, 140, 1) };
    },
  },

  // Reflex: s'acosta i mossega. Quan el toques i no mor, salta al punt emmirallat de l'altra banda de la sala
  // (vegeu `mirrorSpot` a sim.js) i la mossegada va amb ell. Si allà no hi ha lloc, no salta.
  reflex: {
    move: (e, s, api) => approach(e, s, api, 30),
    plan: () => bite(20),
    hurt(e, s, api, src) {
      if (src === 'hero') e.mem.leap = 1;
    },
    // Es crida quan l'heroi ja ha acabat de xocar amb tothom (vegeu heroVsEnemies a sim.js)
    after(e, s, api) {
      const p = api.mirrorSpot(s, e);
      if (!p) return;
      const x0 = e.x;
      const y0 = e.y;
      e.x = p[0];
      e.y = p[1];
      e.vx = e.vy = 0;
      api.emit(s, { t: 'leap', id: e.id, x0, y0, x1: e.x, y1: e.y });
    },
  },

  // Diapasó: no es mou. Canta un cercle que és més gros com més rebots ha fet el teu darrer llançament.
  diapaso: {
    plan(e, s) {
      const n = echoes(s, 8);
      return { kind: 'sing', dmg: 1, n, zones: [circle(20 + 7 * n)] };
    },
  },

  // ---------- Caps finals ----------

  // Campana Vella: toc curt (a prop), toc llarg (lluny), crida ratpenats i envesteix.
  // Segona fase (esquerdada): repica dos cops seguits (primer a tocar i lluny, després al mig), envesteix
  // rebotant a la paret i queda atordida un torn.
  // Després ve el toc de morts: un compte enrere de dos torns que acaba amb un toc que arriba a tota la sala.
  // Només es para fent-li prou mal abans que soni: llavors s'atordeix i queda oberta un torn sencer.
  // ---------- La Torre del Rellotge ----------
  // Soldat de corda: tres envestides, cada una més llarga, i s'atura un torn a donar-se corda (rep el doble de mal).
  corda: {
    plan(e, s, api) {
      const big = !!ENEMIES[e.type].elite;
      if (e.mem.k === undefined) e.mem.k = big ? 0 : api.randInt(s, 0, 2);
      e.mem.k++;
      const k = ((e.mem.k - 1) % 4) + 1;
      e.mem.wind = 4 - k; // la corda que li queda
      if (k === 4) return open();
      return charge(e, s, api, big ? 11 : 7.5, (big ? 60 : 38) + 34 * (k - 1), big ? 2 : 1);
    },
    strike: dash,
  },
  // Cucut: un torn tancat a casa seva (gairebé no rep mal, i camina) i el següent surt i pica en creu.
  cucut: {
    move: (e, s, api) => (e.mem.out ? null : approach(e, s, api, 30, 0.9)),
    plan(e, s, api) {
      if (e.mem.k === undefined) e.mem.k = api.randInt(s, 0, 1);
      e.mem.out = ++e.mem.k % 2 === 0;
      return e.mem.out ? { kind: 'cuckoo', dmg: 1, zones: cross(46, 7, 0) } : { kind: 'rest' };
    },
  },
  // Engranatge: roda en línia recta, de dalt a baix o de costat a costat, fins a la paret.
  engranatge: {
    plan(e, s, api) {
      const h = s.hero;
      const big = !!ENEMIES[e.type].elite;
      const dx = h.x - e.x;
      const dy = h.y - e.y;
      const ang = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : Math.PI) : dy > 0 ? Math.PI / 2 : -Math.PI / 2;
      // Si ja és tocant a la paret d'aquell costat, un torn de descans
      const len = wallDist(e.x, e.y, ang, api) - e.r - 1;
      if (len < 14) return { kind: 'rest' };
      return { kind: 'charge', dmg: big ? 2 : 1, zones: [band(ang, len, big ? 12 : 8)] };
    },
    strike: dash,
  },
  // Rellotge de sorra: no ataca, però quan s'acaba la sorra cura tots els altres. S'allunya de l'heroi.
  sorra: {
    move(e, s, api) {
      const a = Math.atan2(e.y - s.hero.y, e.x - s.hero.x) + (api.rand(s) - 0.5);
      return hyp(s.hero.x - e.x, s.hero.y - e.y) < 80 ? api.spot(s, e, clamp(e.x + Math.cos(a) * 26, e.r + 2, api.RW - e.r - 2), clamp(e.y + Math.sin(a) * 26, e.r + 2, api.RH - e.r - 2)) : null;
    },
    plan(e, s) {
      if (alone(e, s)) {
        e.mem.k = 0;
        return bite(26);
      }
      e.mem.k = ((e.mem.k || 0) % 3) + 1;
      const n = 3 - e.mem.k;
      return n > 0 ? { kind: 'sand', n } : { kind: 'rewind', n: 0, act: true };
    },
    strike(e, s, api) {
      if (e.intent.kind !== 'rewind') return;
      for (const o of s.enemies) if (o !== e && o.alive) api.mend(s, o, Math.round((o.maxHp - o.hp) * (o.boss ? 0.15 : 0.5)));
    },
    // Un cop li torna a girar la sorra: el compte comença de nou
    hurt(e) {
      if (!e.intent || (e.intent.kind !== 'sand' && e.intent.kind !== 'rewind')) return;
      e.mem.k = 0;
      e.intent = { kind: 'sand', n: 3 };
    },
  },
  // Pèndol: plantat a terra. Un torn escombra de costat a costat de la sala i el següent de dalt a baix.
  pendol: {
    plan(e, s, api) {
      if (e.mem.k === undefined) e.mem.k = api.randInt(s, 0, 1);
      const a = ++e.mem.k % 2 ? 0 : Math.PI / 2;
      return { kind: 'swing', dmg: 1, zones: [a, a + Math.PI].map((g) => band(g, wallDist(e.x, e.y, g, api), 8.5)) };
    },
  },
  // Cucut Major: la casa sencera. Tancat gairebé no rep mal. Surt a picar en creu, crida cucuts i llança el bec
  // amb la molla fins a la paret: si falla, s'hi queda encallat un torn.
  // Desbocat: creus dretes i de biaix, seguides, i el bec rebota a la paret.
  cucut_rei: {
    move: (e, s, api) => (e.mem.out || e.open ? null : inward(e, s, api, 40, 120)),
    plan(e, s, api) {
      const two = e.phase === 2;
      e.mem.k = (e.mem.k || 0) + 1;
      const k = (e.mem.k - 1) % (two ? 5 : 4);
      e.mem.out = false;
      if (k === 0) return { kind: 'summon', act: true, what: 'cucut', n: 1 };
      if (k === (two ? 4 : 3)) return e.mem.spent ? open() : { kind: 'rest' };
      e.mem.out = true;
      if (k === 1) return { kind: 'cuckoo', dmg: 2, zones: cross(two ? 300 : 96, 11, 0) };
      if (two && k === 2) return { kind: 'cuckoo', dmg: 2, zones: cross(300, 11, Math.PI / 4) };
      const aim = Math.atan2(s.hero.y - e.y, s.hero.x - e.x);
      return { kind: 'beak', dmg: 2, zones: bounceRay(e, api, aim, two ? 11 : 13, 170, two ? 1 : 0) };
    },
    strike(e, s, api, hit) {
      const it = e.intent;
      if (it.what) summon(e, s, api, it.what, it.n, 6, true);
      if (it.kind === 'beak') e.mem.spent = !hit;
    },
  },
  // Gran Rellotge: al mig de la sala, no es mou. Les agulles escombren la sala i avancen a cada torn; a les dotze, tota
  // la sala tret del seu peu. Només rep tot el mal quan els dos contrapesos són avall.
  // Boig: les agulles van més de pressa, n'hi ha una tercera i de tant en tant canvien de sentit.
  // Els Bessons de l'Hora: el Sol porta el compte. Un torn pica ell, un altre la Lluna, i dos torns seguits toquen la
  // campana i el so baixa per la sala. Adormits gairebé no reben mal; tocar-los tots dos en un llançament els atordeix
  bessons: {
    plan(e, s, api) {
      const m = e.mem;
      const two = e.phase === 2;
      if (dazed(e)) return open();
      m.k = (m.k || 0) + 1;
      const k = (m.k - 1) % 4;
      m.awake = k === 0 ? 'sol' : k === 1 ? 'lluna' : 'tots';
      m.out = k !== 1;
      const aim = Math.atan2(s.hero.y - e.y, s.hero.x - e.x);
      const blow = () => (two ? bounceRay(e, api, aim, 11, 400, 1) : [band(aim, Math.min(210, wallDist(e.x, e.y, aim, api)), 13), circle(25)]);
      if (k === 0) return { kind: 'maul', dmg: 2, zones: blow() };
      if (k === 1) return { kind: 'rest' };
      const [x, y] = [api.RW / 2, 52];
      const wave = (r0, r1) => ({ shape: 'ring', x, y, r0, r1 });
      const zones = k === 2 ? [wave(60, 84), wave(140, 158)] : [wave(100, 118), wave(190, 200)];
      return { kind: 'chime', dmg: 2, zones: two && k === 2 ? [...zones, ...blow().slice(0, 1)] : zones };
    },
    strike(e) {
      e.mem.tired = false;
    },
    hurt: (e, s, api, src) => both(e, s, api, src),
  },
  lluna: {
    plan(e, s, api) {
      const sol = s.enemies.find((o) => o.alive && o.type === 'bessons');
      e.mem.out = false;
      if (!sol) return { kind: 'rest' };
      if (sol.open) return open();
      const m = sol.mem;
      e.mem.out = m.awake !== 'sol';
      const two = sol.phase === 2;
      const last = two && (m.k - 1) % 4 === 3;
      if (m.awake !== 'lluna' && !last) return { kind: 'rest' };
      // Pica als dos costats d'on ets: just davant seu és l'únic lloc segur
      const aim = Math.atan2(s.hero.y - e.y, s.hero.x - e.x);
      const side = (w) => band(aim + w, Math.min(two ? 400 : 210, wallDist(e.x, e.y, aim + w, api)), 12);
      return { kind: 'scythe', dmg: 2, zones: [side(-0.36), side(0.36)] };
    },
    strike(e, s) {
      const sol = s.enemies.find((o) => o.alive && o.type === 'bessons');
      if (sol) sol.mem.tired = false;
    },
    hurt: (e, s, api, src) => both(e, s, api, src),
  },
  rellotger: {
    plan(e, s, api) {
      const two = e.phase === 2;
      const m = e.mem;
      if (m.halted) {
        // Aturat: tot un torn atordit. Al següent, torna a pujar els contrapesos
        m.halted = false;
        m.back = true;
        return open();
      }
      if (m.back || m.long === undefined) {
        m.back = false;
        api.raise(s);
      }
      m.k = (m.k || 0) + 1;
      if (m.long === undefined) {
        m.long = -Math.PI / 2;
        m.short = 0;
        m.dir = 1;
      }
      if (two && m.k % 4 === 0) m.dir = -m.dir;
      m.long += m.dir * (Math.PI / (two ? 3 : 4));
      m.short += m.dir * (Math.PI / 6);
      if (m.k % (two ? 5 : 6) === 0) return { kind: 'midnight', dmg: 2, zones: [ring(46, 400)] };
      const hand = (a, len, hw) => band(a, Math.min(len, wallDist(e.x, e.y, a, api)), hw);
      const zones = [hand(m.long, 400, 10), hand(m.short, 88, 15)];
      if (two) zones.push(hand(m.long + Math.PI, 400, 8));
      return { kind: 'hands', dmg: two ? 2 : 1, zones };
    },
  },

  campana: {
    move: (e, s, api) => (!e.open && (e.mem.k || 0) % (e.phase === 2 ? 5 : 4) === 0 ? approach(e, s, api, 30, 0.2) : null),
    plan(e, s, api) {
      if (dazed(e)) return open();
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.phase === 2) {
        if (e.mem.broken) {
          // Li han trencat el toc: un torn atordida i, després, torna a començar per l'envestida
          e.mem.broken = false;
          e.mem.k = 4;
          return open();
        }
        const k = e.mem.k % 5;
        if (k === 1) return { kind: 'peal', dmg: 1, zones: [circle(32), ring(62, 108)] };
        if (k === 2) return { kind: 'peal', dmg: 1, zones: [ring(32, 62)], what: 'ratpenat', n: 1 };
        if (k === 3) {
          e.mem.got = 0;
          return { kind: 'knell', n: 2, need: knellNeed(e) };
        }
        if (k === 4) return { kind: 'knell', n: 1, need: knellNeed(e), dmg: 2, zones: [{ shape: 'band', x: 0, y: api.RH / 2, ang: 0, len: api.RW, hw: api.RH / 2 }] };
        const it = ram(e, s, api, 13, 400, 2);
        return it.into ? it : rebound(e, s, api, 13, 2);
      }
      const k = e.mem.k % 4;
      // El cop fa caure dos trossos de volta entre ella i l'heroi. Es queden a la sala
      if (k === 1) return { kind: 'slam', dmg: 2, zones: [circle(38), ...rubble(e, s, api)] };
      if (k === 2) return { kind: 'toll', dmg: 1, zones: [ring(38, 80)] };
      if (k === 3) return { kind: 'summon', act: true, what: 'ratpenat', n: 1 };
      return ram(e, s, api, 12, 190, 1);
    },
    strike(e, s, api, hit, zones) {
      const it = e.intent;
      if (it.kind === 'slam') for (const z of zones.slice(1)) if (api.free(s, { r: 8.5 }, z.x, z.y)) api.prop(s, 'runa', z.x, z.y);
      if (it.kind === 'charge') {
        dash(e, s, api);
        crash(e, s, api);
      }
      if (it.kind === 'rebound') dash2(e, s, api);
      if (it.what) summon(e, s, api, it.what, it.n, 5);
    },
    // Mentre prepara el toc de morts, el mal que rep es va sumant; si arriba al que cal, el toc es trenca
    hurt(e, s, api, src, dmg) {
      if (!e.intent || e.intent.kind !== 'knell') return;
      e.mem.got = (e.mem.got || 0) + dmg;
      if (e.mem.got < e.intent.need) return;
      e.mem.broken = true;
      e.intent = open();
      e.open = true;
      api.emit(s, { t: 'break', id: e.id, x: e.x, y: e.y });
    },
  },

  // Flor del Fang: arrelada, no es mou ni es pot empènyer. Arrels en ventall, llavors que es tornen llotets
  // i un núvol d'espores que t'obliga a allunyar-te.
  // Segona fase (florida): les arrels surten per files de banda a banda de la sala, una vegada unes i la següent
  // les altres; després llavors, un núvol d'espores més gros, i es queda oberta un torn.
  flor: {
    plan(e, s, api) {
      if (dazed(e)) {
        e.mem.spikes = false;
        return open();
      }
      e.mem.k = (e.mem.k || 0) + 1;
      const two = e.phase === 2;
      const k = e.mem.k % (two ? 4 : 3);
      const h = s.hero;
      const ang = Math.atan2(h.y - e.y, h.x - e.x);
      // Mentre treu les arrels està tancada i punxa: qui la toca es fa mal i no li fa res
      e.mem.spikes = two && k === 1;
      if (two && k === 1) {
        e.mem.odd = !e.mem.odd;
        return { kind: 'rows', dmg: 1, zones: rows(api, e.mem.odd) };
      }
      if (two && k === 3) return { kind: 'spores', dmg: 2, zones: [circle(68)] };
      if (two && k === 0) return open();
      if (k === 1) {
        const n = 4;
        const zones = [];
        for (let i = 0; i < n; i++) {
          const a = ang + (i - (n - 1) / 2) * 0.4;
          zones.push(band(a, clamp(wallDist(e.x, e.y, a, api) - 2, 30, 270), 5.5));
        }
        return { kind: 'roots', dmg: 1, zones };
      }
      if (k === 2) {
        const zones = [];
        const a0 = api.rand(s) * TAU;
        const n = two ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const a = a0 + (i * TAU) / n;
          const r = 10 + api.rand(s) * 26;
          zones.push({ shape: 'circle', x: clamp(h.x + Math.cos(a) * r, 16, api.RW - 16), y: clamp(h.y + Math.sin(a) * r, 16, api.RH - 16), r: 13 });
        }
        return { kind: 'seeds', dmg: 1, zones };
      }
      return { kind: 'spores', dmg: 1, zones: [circle(48)] };
    },
    strike(e, s, api, hit, zones) {
      // Les files d'arrels deixen el terra fangós: cada volta queda menys sala per córrer
      if (e.intent.kind === 'rows') {
        for (const z of zones) {
          const [x, y] = [z.x + Math.cos(z.ang) * z.len * (0.25 + api.rand(s) * 0.5), z.y + Math.sin(z.ang) * z.len * (0.25 + api.rand(s) * 0.5)];
          api.hazard(s, { kind: 'bassal', shape: 'circle', x: clamp(x, 16, api.RW - 16), y: clamp(y, 16, api.RH - 16), r: 17, turns: 5, slow: true });
        }
        return;
      }
      if (e.intent.kind !== 'seeds') return;
      let alive = 0;
      for (const o of s.enemies) if (o.alive) alive++;
      for (const z of zones) {
        if (alive >= 7 || !api.free(s, { r: 4.6 }, z.x, z.y)) continue;
        api.spawn(s, 'llotet', z.x, z.y).intent = { kind: 'rest' };
        alive++;
      }
    },
  },

  // Forjador: cop de martell que escampa foc, raigs en creu, envestida que deixa un rastre de foc i bombes.
  // Segona fase (roent): pluja de brases que deixa foc on cau, sis raigs, martellada, envestida i un torn atordit.
  forjador: {
    move: (e, s, api) => (!e.open && (e.mem.k || 0) % (e.phase === 2 ? 5 : 4) === 0 ? approach(e, s, api, 28, 0.2) : null),
    plan(e, s, api) {
      if (dazed(e)) {
        e.mem.hot = false;
        return open();
      }
      e.mem.k = (e.mem.k || 0) + 1;
      if (e.phase === 2) {
        const k = e.mem.k % 5;
        // Mentre fa ploure brases i llança raigs està roent: tocar-lo crema
        e.mem.hot = k === 1 || k === 2;
        if (k === 1) {
          // Una brasa et cau a sobre i les altres, al teu voltant. A cada volta en cauen més.
          const h = s.hero;
          const zones = [{ shape: 'circle', x: h.x, y: h.y, r: 15 }];
          const a0 = api.rand(s) * TAU;
          const n = Math.min(8, 5 + (e.mem.heat || 0));
          e.mem.heat = (e.mem.heat || 0) + 1;
          for (let i = 0; i < n; i++) {
            const a = a0 + (i * TAU) / n + (api.rand(s) - 0.5) * 0.6;
            const d = 30 + api.rand(s) * 30;
            zones.push({ shape: 'circle', x: clamp(h.x + Math.cos(a) * d, 14, api.RW - 14), y: clamp(h.y + Math.sin(a) * d, 14, api.RH - 14), r: 15 });
          }
          return { kind: 'rain', dmg: 1, zones };
        }
        if (k === 2) {
          e.mem.x = !e.mem.x;
          const zones = [];
          for (let i = 0; i < 6; i++) zones.push(band((e.mem.x ? Math.PI / 6 : 0) + (i * TAU) / 6, 420, 6));
          return { kind: 'beam', dmg: 2, zones };
        }
        if (k === 3) return { kind: 'slam', dmg: 2, zones: [circle(50)] };
        if (k === 4) return charge(e, s, api, 12, 160, 2);
        return open();
      }
      const k = e.mem.k % 4;
      if (k === 1) return { kind: 'slam', dmg: 2, zones: [circle(40)] };
      if (k === 2) {
        e.mem.x = !e.mem.x;
        const zones = [];
        for (let i = 0; i < 4; i++) zones.push(band((e.mem.x ? Math.PI / 4 : 0) + (i * TAU) / 4, 420, 5));
        return { kind: 'beam', dmg: 1, zones };
      }
      if (k === 3) return charge(e, s, api, 12, 160, 2);
      return { kind: 'summon', act: true, what: 'bomba', n: 2 };
    },
    strike(e, s, api, hit, zones) {
      const it = e.intent;
      if (it.kind === 'slam') {
        const a0 = api.rand(s) * TAU;
        for (let i = 0; i < 3; i++) {
          const a = a0 + (i * TAU) / 3;
          const d = zones[0].r + 10 + api.rand(s) * 14;
          fire(s, api, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d);
        }
      } else if (it.kind === 'charge') {
        const x0 = e.x;
        const y0 = e.y;
        dash(e, s, api);
        const len = hyp(e.x - x0, e.y - y0);
        for (let d = 14; d < len - 16; d += 27) fire(s, api, x0 + ((e.x - x0) * d) / len, y0 + ((e.y - y0) * d) / len, 12);
      } else if (it.kind === 'summon') summon(e, s, api, it.what, it.n, 6);
      else if (it.kind === 'rain') for (const z of zones) fire(s, api, z.x, z.y, 13, 5);
    },
  },

  // Mirallera: porta un mirall que para els cops de cara. Raig amb un rebot, cant (més gros com més has rebotat) i
  // envestida fins a la paret, on queda clavada un torn sense mirall; si l'envestida no t'ha tocat, a més queda atordida.
  // Segona fase (esberlada): el mirall tapa més i no l'abaixa mai. Raig amb dos rebots, cant, envestida amb rebot i un torn
  // per recompondre's. Cada llançament que la toca per darrere li esquerda el mirall; amb prou esquerdes es trenca:
  // perd l'atac que preparava i queda atordida fins que acaba el torn següent.
  // L'Apagallums: viu a les fosques, on gairebé no rep mal (vegeu `shade` a la fitxa i `shaded` a sim.js).
  // A la sala hi ha fanals que l'heroi encén en tocar-los. Quan n'hi ha un d'encès, hi va per apagar-lo: avisa amb un cercle
  // al voltant del fanal i, mentre hi és, queda dins la claror i rep el mal sencer. Sense cap fanal encès, persegueix l'heroi
  // i alterna una envestida i un cop al seu voltant.
  // Segona fase (eclipsat): cada tres torns fa un eclipsi que pica a tota la sala tret de la claror dels fanals encesos;
  // el torn de l'eclipsi no es mou ni apaga res. A les fosques, envesteix amb rebot.
  apagallums: {
    move(e, s, api) {
      const two = e.phase === 2;
      if (two && ((e.mem.k || 0) + 1) % ECLIPSE === 1) return null;
      const l = nearLamp(e, s, api);
      if (!l) return approach(e, s, api, two ? 34 : 26, 0.3);
      const want = e.r + 10;
      if (l.d <= want + 2) return null;
      return api.spot(s, e, l.x + ((e.x - l.x) / l.d) * want, l.y + ((e.y - l.y) / l.d) * want);
    },
    plan(e, s, api) {
      e.mem.k = (e.mem.k || 0) + 1;
      const two = e.phase === 2;
      if (two && e.mem.k % ECLIPSE === 1) {
        // En eclipsar-se per primer cop, apaga tots els fanals d'una bufada
        if (e.mem.k === 1) for (const l of api.lamps(s)) api.snuff(s, l.id, e);
        return { kind: 'eclipse', dmg: 2, zones: [{ shape: 'dark' }] };
      }
      const l = nearLamp(e, s, api);
      if (l) return { kind: 'snuff', dmg: two ? 2 : 1, lamp: l.id, zones: [{ shape: 'circle', x: l.x, y: l.y, r: two ? 34 : 30 }] };
      if (two) return rebound(e, s, api, 12, 2);
      return e.mem.k % 2 ? charge(e, s, api, 12, 150, 1) : { kind: 'gloom', dmg: 1, zones: [circle(40)] };
    },
    strike(e, s, api) {
      const it = e.intent;
      if (it.kind === 'charge') dash(e, s, api);
      if (it.kind === 'rebound') dash2(e, s, api);
      if (it.kind === 'snuff') api.snuff(s, it.lamp, e);
    },
  },

  mirallera: {
    move(e, s, api) {
      const k = (e.mem.k || 0) % 4;
      if (e.phase !== 2) return k === 0 ? inward(e, s, api, 45, 110) : null;
      return k === 3 && !e.open && !e.mem.broken ? inward(e, s, api, 45) : null;
    },
    plan(e, s, api) {
      const h = s.hero;
      const two = e.phase === 2;
      e.mem.arc = two ? 3.49 : 2.44;
      if (two && e.mem.broken) {
        // Mirall trencat: un torn atordida. Després el refà i segueix el cicle sense repetir l'atac que ha perdut
        e.mem.broken = false;
        e.mem.mir = null;
        return open();
      }
      e.mem.k = (e.mem.k || 0) + 1;
      const k = e.mem.k % 4;
      const aim = Math.atan2(h.y - e.y, h.x - e.x);
      e.mem.mir = aim;
      if (k === 1) return { kind: 'glint', dmg: two ? 2 : 1, zones: bounceRay(e, api, aim, 7, two ? 120 : 150, two ? 2 : 1) };
      if (k === 2) {
        const n = echoes(s, 6);
        return { kind: 'sing', dmg: two ? 2 : 1, n, zones: [circle(two ? 44 + 7 * n : 34 + 6 * n)] };
      }
      // A la segona fase no descansa: després de l'envestida amb rebot, un raig curt
      if (two) return k === 3 ? rebound(e, s, api, 13, 2) : { kind: 'glint', dmg: 1, zones: bounceRay(e, api, aim, 7, 150, 1) };
      if (k === 3) return charge(e, s, api, 12, 400, 2);
      // Clavada a la paret: sense mirall
      e.mem.mir = null;
      return e.mem.spent ? open() : { kind: 'rest' };
    },
    strike(e, s, api, hit) {
      const it = e.intent;
      if (it.kind === 'rebound') dash2(e, s, api);
      if (it.kind !== 'charge') return;
      dash(e, s, api);
      e.mem.spent = !hit;
    },
    // A la segona fase, un cop de l'heroi que no topa amb el mirall l'esquerda (un cop per llançament)
    hurt(e, s, api, src, dmg, nx, ny) {
      if (e.phase !== 2 || src !== 'hero' || !mirrored(e) || glances(e, nx, ny) || e.mem.shotAt === s.stats.shots) return;
      e.mem.shotAt = s.stats.shots;
      e.mem.cracks = (e.mem.cracks || 0) + 1;
      const left = ENEMIES[e.type].phase2.cracks - e.mem.cracks;
      if (left > 0) return void api.emit(s, { t: 'fissure', id: e.id, x: e.x, y: e.y, left });
      e.mem.broken = true;
      e.mem.cracks = 0;
      e.intent = open();
      e.open = true;
      api.emit(s, { t: 'break', id: e.id, x: e.x, y: e.y });
    },
  },
};

export function aiOf(name) {
  return AI[name] || AI.rata;
}
