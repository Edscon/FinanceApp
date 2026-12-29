// sim.js — simulació pura del combat (sense DOM). L'estat només conté dades:
// es pot clonar amb structuredClone, desar en JSON i executar fora del navegador.
import { RW, RH } from './scene.js';
import { ENEMIES, PROPS, HEROES, TRAPS, TRAITS, CHAMP, LIGHT, GRANAT_ELIT } from './data.js';
import { aiOf, reinforce, backup, mirrored, glances, called, dropOf } from './ai.js';
import { BASE_MODS } from './relics.js';
import { route } from './cami.js';

export const DT = 1 / 240;

export const P = {
  v0: 455, // velocitat de llançament a màxima potència
  minPower: 0.16,
  decel: 110, // frenada constant
  drag: 0.25, // frenada proporcional a la velocitat
  brake: 1500, // frenada quan el jugador toca per clavar-se
  stopV: 10,
  wallRest: 0.97,
  hitRest: 0.88,
  pierceKeep: 0.96, // velocitat que conserva en travessar un enemic que mor
  knock: 0.5, // empenta que rep l'enemic
  eDecel: 260,
  eDrag: 2.2,
  eStop: 6,
  eRest: 0.45,
  bonkV: 75, // velocitat mínima perquè un xoc faci mal a l'enemic
  bonkDmg: 0.5,
  stunMass: 3, // a partir d'aquesta massa no es poden atordir
  comboStep: 0.15, // +15% de mal per cada rebot del mateix llançament
  comboCap: 30,
  hitCd: 0.09,
  mud: 6, // quant frena un bassal
};

// Barana trencada (`s.gaps`, al Pont): { side: -1 | 1, y0, y1 }, un tros de paret de costat que falta. Qui hi treu el centre
// més enllà de la vora (EDGE), cau. La llargada i els llocs on n'hi pot haver, a cada banda
export const EDGE = 4;
export const GAP = { len: 44, at: [43, 101, 159, 217] };

// Una carbassa rodolant. hero: velocitat que conserva l'heroi en picar-la; kick: la que se n'endú ella; hitV: a partir de quina fa mal
export const ROLL = { decel: 120, drag: 0.7, stop: 8, rest: 0.72, hero: 0.9, kick: 1.05, hitV: 60, dmg: 0.8, push: 0.5 };

// Reixes (la Presó). dmg: part de l'atac de l'heroi que fa la que enxampa un enemic; toll: mig cors que costa a l'heroi;
// wide: part del cos que ha de ser damunt del rail perquè l'enxampi; most: quantes en pot fer sortir de noves el Carceller
export const GATE = { dmg: 1.2, toll: 1, wide: 0.5, most: 3 };
// Un rebot contra la cadena només compta si va prou de cara i ha passat una estona des de l'anterior
const CHAIN = { v: 60, gap: 0.15 };

const hyp = Math.hypot;

export function mult(rebots, extra = 0) {
  return 1 + (P.comboStep + extra) * Math.min(rebots, P.comboCap);
}

export function rand(s) {
  const a = (s.rs = (s.rs + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(s, a, b) {
  return a + Math.floor(rand(s) * (b - a + 1));
}

function emit(s, ev) {
  if (s.rec) s.events.push(ev);
}

// ---------- Creació ----------

export function createRoom(spec) {
  const hs = spec.hero || {};
  const base = HEROES[hs.type || 'fanaler'];
  const mods = { ...BASE_MODS, ...(spec.mods || {}) };
  const s = {
    kind: spec.kind || 'combat',
    scale: (spec.scale || 1) * mods.foeHp, // multiplicador de vida dels enemics de la zona
    mods,
    hit: { all: 1, big: 1, wide: 1, pace: 1, ...(spec.hit || {}) }, // mig cors que treu com a mínim un atac (de qualsevol, i dels grossos i els campions) i com són d'amples
    half: spec.phase || HALF, // part de la vida en què un cap canvia de fase
    call: spec.call || null, // reforços periòdics del cap: { every, what, max } (vegeu `backup` a ai.js)
    shield: 0,
    extra: 0,
    vampN: spec.vampN || 0,
    safe: !!spec.safe, // sala de tutorial: l'heroi no hi pot caure
    doors: (spec.doors || []).map((d, i) => ({ id: i, ...d })),
    cleared: false,
    exit: -1,
    rs: Math.imul((spec.seed | 0) + 1, 2654435761) | 0,
    rec: true,
    events: [],
    time: 0,
    turn: 1,
    phase: 'aim', // aim | flight | enemy | clear | dead
    hero: {
      id: 0,
      type: hs.type || 'fanaler',
      x: spec.start ? spec.start[0] : RW / 2,
      y: spec.start ? spec.start[1] : RH - 28,
      vx: 0,
      vy: 0,
      base: { r: base.r, maxHp: hs.maxHp ?? base.hp, atk: hs.atk ?? base.atk, speed: hs.speed ?? base.speed },
      r: base.r,
      hp: hs.hp ?? base.hp,
      maxHp: hs.maxHp ?? base.hp,
      atk: hs.atk ?? base.atk,
      speed: hs.speed ?? base.speed,
      rank: hs.rank || 0, // rang de l'habilitat (0 a 3), segons el nivell de l'heroi
      alt: !!hs.alt && !!base.alt, // juga amb la variant de l'habilitat (vegeu `alt` a data.js)
      bare: false, // l'Escuder, quan ha saltat de l'armadura (vegeu `plant`)
      braking: false,
      face: 1,
    },
    enemies: [],
    props: [],
    pits: (spec.pits || []).map((p) => ({ ...p })),
    gaps: (spec.gaps || []).map((g) => ({ ...g })),
    hazards: [],
    timers: [],
    shot: null,
    ep: null,
    leash: null, // la cadena que aguanta l'heroi: { id: qui l'aguanta, len: fins on el deixa anar } (vegeu `chain`)
    suit: 0, // identificador de l'armadura que l'Escuder ha deixat plantada (vegeu `plant`)
    me: null, // l'heroi de debò, mentre els enemics es pensen que és l'armadura (vegeu `fooled`)
    gold: 0,
    purse: spec.purse || 0, // les monedes que porta l'heroi: d'aquí surt el peatge del Troll
    owed: 0, // les que ja li ha pagat; en vèncer-lo, les torna
    fee: 0, // peatge pagat o tornat que encara s'ha de comptar fora de la sala
    nid: 1,
    stats: { shots: 0, hits: 0, kills: 0, elits: 0, granats: 0, best: 0, hurt: 0, real: 0 }, // real: segons que ha durat a la pantalla
  };
  applyMods(s, mods);
  s.shield = s.mods.shield;
  s.extra = s.mods.extra;
  s.rushes = 0; // embranzides seguides
  s.frail = s.mods.frail;
  for (const p of spec.props || []) {
    const q = addProp(s, p.type, p.x, p.y);
    if (PROPS[p.type].gate) q.up = !!p.up;
  }
  for (const t of spec.traps || []) {
    const d = TRAPS[t.kind];
    s.hazards.push({ kind: t.kind, shape: 'circle', x: t.x, y: t.y, r: t.r || d.r, dmg: d.dmg, hurts: d.hurts, period: d.period, phase: t.phase || 0, turn: d.turn ? d.turn * (t.dir || 1) : 0, hot: !!d.hot, perm: true, seed: t.seed || 0 });
  }
  for (const e of spec.enemies || []) spawn(s, e.type, e.x, e.y, e);
  if (spec.horde) {
    s.horde = { n: 2, cap: 8, ...spec.horde, left: spec.horde.left.slice(), marks: [] };
    for (let i = 0; i < (spec.horde.first || 0) && s.horde.left.length; i++) turnUp(s, 72);
  }
  planAll(s);
  if (!s.enemies.length) {
    s.phase = 'clear';
    s.cleared = true;
    unlock(s);
  }
  return s;
}

// Aplica les relíquies a l'heroi (també a mitja sala, quan en compra una)
export function applyMods(s, mods) {
  const h = s.hero;
  s.mods = { ...BASE_MODS, ...mods };
  h.atk = h.base.atk + s.mods.atk;
  const bare = h.bare ? HEROES[h.type].bare : null;
  h.speed = h.base.speed * s.mods.speed * (bare ? bare.speed : 1);
  h.r = (bare ? bare.r : h.base.r) + s.mods.big;
  h.maxHp = Math.max(2, h.base.maxHp + s.mods.maxHp);
  if (h.hp > h.maxHp) h.hp = h.maxHp;
}

export function spawn(s, type, x, y, o = {}) {
  const d = ENEMIES[type];
  const e = {
    id: s.nid++,
    type,
    x,
    y,
    vx: 0,
    vy: 0,
    r: d.r,
    mass: d.mass,
    hp: o.hp ?? Math.round(d.hp * s.scale),
    maxHp: o.hp ?? Math.round(d.hp * s.scale),
    fly: !!d.fly,
    hot: !!d.hot,
    boss: !!o.boss,
    phase: 1, // els caps finals en tenen dues (vegeu `shift`)
    open: false, // atordit després del seu atac gros: rep el doble de mal
    ward: false, // protegit mentre canvia de fase
    trait: o.trait || null, // campió: 'rapid', 'blindat' o 'explosiu'
    alive: true,
    stun: 0,
    hitAt: -9,
    bonkAt: -9,
    face: x > s.hero.x ? -1 : 1,
    intent: null,
    mem: {},
  };
  s.enemies.push(e);
  emit(s, { t: 'spawn', id: e.id, x, y });
  return e;
}

function addProp(s, type, x, y) {
  const d = PROPS[type];
  const p = { id: s.nid++, type, x, y, r: d.r, alive: true, used: false };
  if (d.box) [p.hw, p.hh] = d.box;
  s.props.push(p);
  return p;
}

// Una carbassa que surt de terra
function sprout(s, type, x, y) {
  const p = addProp(s, type, x, y);
  emit(s, { t: 'sprout', id: p.id, type, x, y });
  return p;
}

// Qui envesteix aparta les carbasses de la seva franja: surten de costat, cap on li queden
function plough(s, z, r) {
  const cx = Math.cos(z.ang);
  const cy = Math.sin(z.ang);
  for (const p of s.props) {
    if (!p.alive || !PROPS[p.type].roll) continue;
    const t = (p.x - z.x) * cx + (p.y - z.y) * cy;
    const off = (p.y - z.y) * cx - (p.x - z.x) * cy;
    if (t < 0 || t > z.len + r + p.r || Math.abs(off) > r + p.r) continue;
    const side = off < 0 ? -1 : 1;
    shove(s, p, cx * 130 - cy * side * 190, cy * 130 + cx * side * 190);
  }
}

// Un objecte que cau a la sala a mig combat
function dropProp(s, type, x, y) {
  const p = addProp(s, type, x, y);
  emit(s, { t: 'rubble', id: p.id, type, x, y });
  return p;
}

// ---------- Accions del jugador ----------

export function launch(s, ang, power) {
  if (s.phase !== 'aim' && s.phase !== 'clear') return false;
  const p = Math.max(P.minPower, Math.min(1, power));
  const h = s.hero;
  const v = P.v0 * h.speed * p;
  h.vx = Math.cos(ang) * v;
  h.vy = Math.sin(ang) * v;
  h.braking = false;
  if (Math.abs(h.vx) > 1) h.face = h.vx > 0 ? 1 : -1;
  // base: rebots amb què surt (relíquies i clavada carregada); els de debò són els que hi passen de `base`
  const base = s.mods.comboStart + (s.carry || 0);
  s.shot = { x0: h.x, y0: h.y, rebots: base, base, hits: 0, dmg: 0, kills: 0, braked: false, t: 0, free: s.phase === 'clear', first: true, pierce: s.mods.pierce, through: 0 };
  s.carry = 0;
  s.stats.shots++;
  s.phase = 'flight';
  // La Mandràgora comença a comptar
  for (const e of s.enemies) if (ENEMIES[e.type].ears) e.mem.left = e.intent && e.intent.kind === 'hush' ? null : ENEMIES[e.type].ears;
  emit(s, { t: 'launch', power: p, ang });
  return true;
}

// Amb la sala neta, l'heroi pot anar tot sol fins a una porta o un objecte, esquivant el que hi hagi pel mig. to: { door: id } o { prop: id }
export const GO = 250; // a quina velocitat hi va
export function goTo(s, to) {
  if (s.phase !== 'clear') return false;
  const h = s.hero;
  const d = to.door != null ? s.doors.find((o) => o.id === to.door) : null;
  const p = to.prop != null ? s.props.find((o) => o.id === to.prop && o.alive && PROPS[o.type].use && !o.used) : null;
  if (!d && !p) return false;
  const r = h.r - 0.8;
  const free = (x, y) => x >= r && x <= RW - r && y >= r && y <= RH - r && !over(s.gaps, x, y)
    && !s.props.some((o) => o !== p && o.alive && !rail(o) && touches(o, x, y, r)) && !s.pits.some((o) => inPit(o, x, y, 0.95));
  const goal = d ? [d.x, h.r] : [p.x, p.y];
  const pts = route(h.x, h.y, ...goal, free) || [[h.x, h.y], goal];
  const ang = Math.atan2(pts[1][1] - h.y, pts[1][0] - h.x);
  if (Math.abs(Math.cos(ang)) > 0.1) h.face = Math.cos(ang) > 0 ? 1 : -1;
  h.braking = false;
  s.shot = { x0: h.x, y0: h.y, rebots: 0, base: 0, hits: 0, dmg: 0, kills: 0, braked: true, used: true, t: 0, free: true, first: true, pierce: 0, through: 0, go: { pts, i: 1, door: d ? d.id : null, prop: p ? p.id : null } };
  s.phase = 'flight';
  emit(s, { t: 'launch', power: 0.25, ang });
  return true;
}
function stepGo(s, dt) {
  const h = s.hero;
  const go = s.shot.go;
  const p = go.prop != null ? s.props.find((o) => o.id === go.prop) : null;
  let left = GO * dt;
  while (left > 0 && go.i < go.pts.length) {
    const [x, y] = go.pts[go.i];
    const d = hyp(x - h.x, y - h.y);
    // Davant d'un objecte s'atura quan el toca
    if (p && hyp(p.x - h.x, p.y - h.y) <= h.r + p.r + 0.5) break;
    if (d <= left) {
      h.x = x;
      h.y = y;
      left -= d;
      go.i++;
      continue;
    }
    h.vx = ((x - h.x) / d) * GO;
    h.vy = ((y - h.y) / d) * GO;
    h.x += h.vx * (left / GO);
    h.y += h.vy * (left / GO);
    return;
  }
  h.vx = h.vy = 0;
  if (go.door == null) {
    if (p) useProp(s, p);
    if (s.phase === 'flight') endFlight(s);
    return;
  }
  const d = s.doors.find((o) => o.id === go.door);
  s.phase = 'exit';
  s.exit = d.id;
  emit(s, { t: 'exit', id: d.id, kind: d.kind, x: h.x, y: h.y });
}
// L'heroi toca un objecte que serveix per a alguna cosa: cofre, font, botiga, altar…
function useProp(s, p) {
  const d = PROPS[p.type];
  const h = s.hero;
  if (p.used || (d.calm && !s.cleared)) return;
  if (d.heal && h.hp >= h.maxHp) {
    if (!s.shot.told) emit(s, { t: 'full', id: p.id, x: p.x, y: p.y });
    s.shot.told = true;
    return;
  }
  if (d.once) p.used = true;
  emit(s, { t: 'use', kind: d.use, id: p.id, x: p.x, y: p.y });
  if (d.heal) heal(s, d.heal);
}

// El que el rang de l'habilitat hi afegeix (vegeu `ranks` a data.js); buit al rang 0
const rankOf = (h) => {
  const R = HEROES[h.type].ranks;
  return (h.rank > 0 && R && R[Math.min(h.rank, R.length) - 1]) || {};
};

// Quantes vegades pot fer l'habilitat en un llançament
export const usesOf = (h) => (h.alt && HEROES[h.type].alt.uses) || rankOf(h).uses || 1;

export function brake(s) {
  const h = s.hero;
  if (s.phase !== 'flight' || h.braking) return false;
  h.braking = true;
  s.shot.braked = true;
  emit(s, { t: 'brake', x: h.x, y: h.y, alt: h.alt && !s.shot.used });
  if (!s.shot.used) {
    if (s.mods.brakeBurst > 0) burst(s, h.x, h.y, 36, s.mods.brakeBurst, 'tro');
    // Clavada millorada: en aturar-se, colpeja al voltant; com més rebots, més fort
    const k = rankOf(h);
    const mine = (HEROES[h.type].skill || 'clavada') === 'clavada';
    // Clavada carregada (variant): no colpeja, però el llançament següent surt amb rebots ja comptats
    if (mine && h.alt) s.carry = HEROES[h.type].alt.carry;
    else if (k.burst && mine) burst(s, h.x, h.y, k.burstR, Math.max(1, Math.round(h.atk * s.mods.atkMul * mult(s.shot.rebots, s.mods.comboStep) * k.burst)), 'clavada', k.stun);
  }
  s.shot.used = true;
  return true;
}

// Habilitat de l'heroi: el que passa quan el jugador toca la pantalla en ple vol.
// (tx, ty) és el punt tocat; només l'Arlequí el fa servir. Una vegada per llançament (dues amb alguns rangs).
export function skill(s, tx, ty) {
  const h = s.hero;
  const kind = HEROES[h.type].skill || 'clavada';
  if (kind === 'clavada') return brake(s);
  if (s.phase !== 'flight' || s.shot.used || h.braking) return false;
  const sp = hyp(h.vx, h.vy);
  if (sp < P.stopV) return false;
  const full = P.v0 * h.speed;
  const k = rankOf(h);
  const alt = h.alt ? HEROES[h.type].alt : null; // la variant, si l'heroi la porta triada
  let n = 0; // enemics que ha mogut l'habilitat
  let out = false; // l'Escuder ha deixat l'armadura
  let cap = null; // cap on va el foc de la Víbria
  if (kind === 'gir') {
    // Gira cap al punt tocat sense perdre gaire velocitat
    const dx = tx - h.x;
    const dy = ty - h.y;
    const d = hyp(dx, dy);
    if (d < 4) return false;
    // Pirueta fantasma (variant): conserva menys velocitat, però travessa l'enemic següent
    const v = alt ? Math.max(sp, full * (k.keep || 0.55)) * alt.keep : Math.max(sp, full * (k.keep || 0.55));
    h.vx = (dx / d) * v;
    h.vy = (dy / d) * v;
    if (Math.abs(h.vx) > 1) h.face = h.vx > 0 ? 1 : -1;
    if (k.combo) s.shot.rebots += k.combo;
    if (alt) s.shot.pierce += alt.pierce;
  } else if (kind === 'salt') {
    // Salta cap al punt tocat. Si porta l'armadura, es queda plantada on era
    const dx = tx - h.x;
    const dy = ty - h.y;
    const d = hyp(dx, dy);
    if (d < 4) return false;
    out = !h.bare && !s.shot.free;
    if (out) plant(s, k);
    const v = Math.max(sp, P.v0 * h.speed * HEROES[h.type].keep);
    h.vx = (dx / d) * v;
    h.vy = (dy / d) * v;
    if (Math.abs(h.vx) > 1) h.face = h.vx > 0 ? 1 : -1;
  } else if (kind === 'carta') {
    // Envia una carta cap al punt tocat (si és a sobre seu, cap endavant). Vegeu `post`
    let dx = tx - h.x;
    let dy = ty - h.y;
    if (hyp(dx, dy) < 4) [dx, dy] = [h.vx, h.vy];
    const d = hyp(dx, dy);
    (s.shot.mail = s.shot.mail || []).push({ x: h.x, y: h.y, vx: (dx / d) * MAIL.out, vy: (dy / d) * MAIL.out, st: 'out', seen: [], back: [], alt: !!alt });
  } else if (kind === 'alenada') {
    // Escup foc cap al punt tocat (si és a sobre seu, cap endavant). Vegeu `alenada`
    let dx = tx - h.x;
    let dy = ty - h.y;
    if (hyp(dx, dy) < 4) [dx, dy] = [h.vx, h.vy];
    cap = Math.atan2(dy, dx);
    if (alt) {
      // Contrafoc (variant): el foc la fa sortir disparada cap al costat contrari
      const v = Math.max(sp, full * alt.empenta);
      h.vx = -Math.cos(cap) * v;
      h.vy = -Math.sin(cap) * v;
    }
    if (Math.abs(Math.cos(cap)) > 0.05) h.face = Math.cos(cap) > 0 ? 1 : -1;
  } else if (kind === 'aleteig') {
    // Torna a agafar embranzida en la mateixa direcció
    // Mitja volta (variant): torna pel mateix camí, amb menys embranzida
    const v = Math.max(sp, full * (k.keep || 0.9)) * (alt ? -alt.keep : 1);
    h.vx *= v / sp;
    h.vy *= v / sp;
    if (Math.abs(h.vx) > 1) h.face = h.vx > 0 ? 1 : -1;
    if (k.pierce) s.shot.pierce += k.pierce;
    if (k.dust) s.shot.dust = true;
    if (k.combo) s.shot.rebots += k.combo;
  } else if (kind === 'terratremol') {
    // S'atura en sec i colpeja al voltant; com més rebots, més fort. Rèplica (variant): no s'atura
    if (!alt) {
      h.braking = true;
      s.shot.braked = true;
    }
  } else if (kind === 'metxa') {
    // Deixa una flama a terra; esclatarà quan l'heroi s'aturi (vegeu stepFlight). Guspira (variant): esclata a l'acte
    if (!alt) (s.shot.flames = s.shot.flames || []).push({ x: h.x, y: h.y });
  } else if (kind === 'estrebada') {
    // Estira cap a ell els enemics del voltant: surten amb la velocitat justa per arribar-hi (els pesants, menys)
    const base = HEROES[h.type];
    const R = k.pullR || base.pullR;
    const F = k.pull || base.pull;
    for (const e of s.enemies.slice()) {
      if (!e.alive || ENEMIES[e.type].rooted) continue;
      const dx = h.x - e.x;
      const dy = h.y - e.y;
      const d = hyp(dx, dy);
      if (d > R + e.r || d < 1) continue;
      // Reflux (variant): en lloc d'estirar-los, els empeny cap enfora, més fort com més a prop són
      const way = alt ? (Math.max(0, R - d) + alt.push) * F : Math.max(0, d - e.r - h.r) * F;
      const v = ((Math.sqrt(2 * P.eDecel * way) + P.eDrag * way) / Math.max(1, e.mass)) * (alt ? -1 : 1);
      e.vx += (dx / d) * v;
      e.vy += (dy / d) * v;
      n++;
      if (k.yank) hurt(s, e, Math.max(1, Math.round(h.atk * s.mods.atkMul * k.yank)), 'estrebada', dx / d, dy / d);
      if (k.stun && e.alive && e.mass < P.stunMass) e.stun = Math.max(e.stun, k.stun);
    }
  }
  if (kind === 'estrebada') {
    // Les carbasses del voltant també hi van (o en fugen)
    const R = k.pullR || HEROES[h.type].pullR;
    const F = k.pull || HEROES[h.type].pull;
    for (const p of s.props) {
      const m = PROPS[p.type].roll;
      const d = hyp(h.x - p.x, h.y - p.y);
      if (!m || !p.alive || d > R + p.r || d < 1) continue;
      const way = alt ? (Math.max(0, R - d) + alt.push) * F : Math.max(0, d - p.r - h.r) * F;
      const v = ((Math.sqrt(2 * ROLL.decel * way) + ROLL.drag * way) / Math.max(1, m)) * (alt ? -1 : 1);
      shove(s, p, ((h.x - p.x) / d) * v, ((h.y - p.y) / d) * v);
    }
  }
  s.shot.uses = (s.shot.uses || 0) + 1;
  s.shot.used = s.shot.uses >= usesOf(h);
  emit(s, { t: 'skill', kind, x: h.x, y: h.y, ang: cap ?? Math.atan2(h.vy, h.vx), r: kind === 'estrebada' ? k.pullR || HEROES[h.type].pullR : cap !== null ? k.breathR || HEROES[h.type].breathR : 0, alt: !!alt, n, out });
  const power = h.atk * s.mods.atkMul * mult(s.shot.rebots, s.mods.comboStep);
  if (kind === 'terratremol') burst(s, h.x, h.y, k.quakeR || HEROES[h.type].quakeR || 38, Math.max(1, Math.round(power * (k.quake || HEROES[h.type].quake || 1) * (alt ? alt.quake : 1))), 'roc', k.stun);
  if (kind === 'metxa' && alt) burst(s, h.x, h.y, k.blastR || HEROES[h.type].blastR || 28, Math.max(1, Math.round(power * (k.blast || HEROES[h.type].blast || 0.8) * alt.blast)), 'metxa', k.stun);
  if (cap !== null) alenada(s, cap, k.breathR || HEROES[h.type].breathR, HEROES[h.type].obre, Math.max(1, Math.round(power * (k.breath || HEROES[h.type].breath) * (alt ? alt.blast : 1))), k.stun);
  if (out && k.slam) burst(s, h.x, h.y, k.slamR, Math.max(1, Math.round(power * k.slam)), 'armadura');
  if (s.mods.brakeBurst > 0) burst(s, h.x, h.y, 36, s.mods.brakeBurst, 'tro');
  return true;
}

// ---------- L'armadura de l'Escuder ----------
// En saltar, l'armadura es queda a la sala com un objecte (`s.suit` en desa l'identificador) i l'Escuder va sense: més
// petit, més ràpid i amb menys força (`bare` a data.js). Mentre és dreta, els enemics hi van i hi apunten (vegeu `fooled`).

const suitOf = (s) => (s.suit ? s.props.find((p) => p.id === s.suit && p.alive) || null : null);

function plant(s, k) {
  const h = s.hero;
  const p = addProp(s, 'armadura', h.x, h.y);
  p.hp = p.top = k.hold || HEROES[h.type].hold;
  p.face = h.face;
  p.left = false; // encara hi és a sobre: fins que no se n'allunya no hi pot tornar a entrar
  s.suit = p.id;
  h.bare = true;
  applyMods(s, s.mods);
  emit(s, { t: 'plant', id: p.id, x: p.x, y: p.y });
}

// Torna a portar l'armadura. `how`: 'vol' (hi ha passat per sobre), 'cau' (li havien tombat) o 'net' (la sala és neta)
function wear(s, how) {
  const h = s.hero;
  if (!h.bare) return;
  const p = suitOf(s);
  if (p) p.alive = false;
  s.suit = 0;
  h.bare = false;
  applyMods(s, s.mods);
  emit(s, { t: 'wear', id: p ? p.id : 0, x: p ? p.x : h.x, y: p ? p.y : h.y, hx: h.x, hy: h.y, how });
}

// En ple vol: si passa per sobre de l'armadura, hi entra i surt amb embranzida
function rewear(s, p) {
  const h = s.hero;
  const near = hyp(h.x - p.x, h.y - p.y) < h.r + p.r;
  if (!near) p.left = true;
  if (!near || !p.left) return;
  wear(s, 'vol');
  const sp = hyp(h.vx, h.vy);
  const v = Math.max(sp, P.v0 * h.speed * HEROES[h.type].back);
  if (sp > 0) {
    h.vx *= v / sp;
    h.vy *= v / sp;
  }
  addRebot(s);
  const k = rankOf(h);
  if (k.slam) burst(s, p.x, p.y, k.slamR, Math.max(1, Math.round(h.atk * s.mods.atkMul * mult(s.shot.rebots, s.mods.comboStep) * k.slam)), 'armadura');
}

// Un atac toca l'armadura: aguanta uns quants cops i, després, cau a trossos (l'Escuder la torna a portar el torn següent)
function clank(s, p, by) {
  p.hp--;
  emit(s, { t: 'clank', id: p.id, x: p.x, y: p.y, left: p.hp });
  if (by && by.alive && s.mods.thorns > 0) hurt(s, by, s.mods.thorns, 'thorns');
  if (p.hp > 0) return;
  p.alive = false;
  const k = rankOf(s.hero);
  emit(s, { t: 'crumble', id: p.id, x: p.x, y: p.y, face: p.face, r: k.stun ? k.stunR : 0 });
  if (k.stun) for (const e of s.enemies) if (e.alive && e.mass < P.stunMass && hyp(e.x - p.x, e.y - p.y) < k.stunR + e.r) e.stun = Math.max(e.stun, k.stun);
}

// Fa `f` com si l'heroi fos on hi ha l'armadura plantada: així els enemics hi van i hi apunten. L'encantada no enganya ningú
function fooled(s, f) {
  const p = s.hero.alt ? null : suitOf(s);
  if (!p) return f();
  const me = s.hero;
  s.me = me;
  s.hero = { ...me, x: p.x, y: p.y, r: p.r, vx: 0, vy: 0 };
  try {
    return f();
  } finally {
    s.hero = me;
    s.me = null;
  }
}

// Armadura encantada (variant): quan l'heroi s'atura, camina cap a l'enemic més proper i, si hi arriba, el colpeja
function march(s) {
  const h = s.hero;
  const p = h.alt ? suitOf(s) : null;
  if (!p) return;
  const a = HEROES[h.type].alt;
  let e = null;
  let far = 1e9;
  for (const o of s.enemies) {
    const d = hyp(o.x - p.x, o.y - p.y) - o.r;
    if (o.alive && d < far) [e, far] = [o, d];
  }
  if (!e) return;
  const d = hyp(e.x - p.x, e.y - p.y) || 1;
  const nx = (e.x - p.x) / d;
  const ny = (e.y - p.y) / d;
  const x0 = p.x;
  const y0 = p.y;
  const go = Math.min(a.walk, Math.max(0, far - p.r - 2.5));
  p.alive = false; // no es fa nosa a ella mateixa
  const at = go > 3 ? spot(s, { x: x0, y: y0, r: p.r, fly: false, hot: true }, x0 + nx * go, y0 + ny * go) : null;
  p.alive = true;
  if (at) [p.x, p.y] = at;
  p.face = nx < 0 ? -1 : 1;
  const hit = hyp(e.x - p.x, e.y - p.y) - e.r - p.r < 7;
  if (at || hit) emit(s, { t: 'march', id: p.id, x0, y0, x1: p.x, y1: p.y, hit, ex: e.x, ey: e.y });
  if (hit) hurt(s, e, Math.max(1, Math.round(h.atk * s.mods.atkMul * mult(s.shot.rebots, s.mods.comboStep) * a.part)), 'armadura', -nx, -ny);
}

// ---------- Les cartes del Carter ----------
// Cada carta (`s.shot.mail`) surt cap al punt tocat, travessa tothom i es clava a la paret ('out' → 'stuck'). Quan l'heroi
// s'atura, torna de dret cap a ell ('back') i torna a picar tot el que troba. Correu urgent (variant): no torna, rebota.
const MAIL = { out: 430, back: 540, r: 3 };

function post(s, dt) {
  const h = s.hero;
  const sh = s.shot;
  const k = rankOf(h);
  for (const m of sh.mail.slice()) {
    if (m.st === 'stuck') continue;
    if (m.st === 'back') {
      const d = hyp(h.x - m.x, h.y - m.y);
      if (d < h.r + 1) {
        sh.mail.splice(sh.mail.indexOf(m), 1);
        const both = m.back.filter((id) => m.seen.includes(id)).length;
        emit(s, { t: 'posted', x: m.x, y: m.y, n: new Set([...m.seen, ...m.back]).size, both });
        continue;
      }
      m.vx = ((h.x - m.x) / d) * MAIL.back;
      m.vy = ((h.y - m.y) / d) * MAIL.back;
    }
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    const seen = m.st === 'back' ? m.back : m.seen;
    for (const e of s.enemies) {
      if (!e.alive || seen.includes(e.id) || hyp(e.x - m.x, e.y - m.y) > e.r + MAIL.r) continue;
      seen.push(e.id);
      const v = hyp(m.vx, m.vy);
      const part = (k.letter || HEROES[h.type].letter) * (m.alt ? HEROES[h.type].alt.letter : 1);
      hurt(s, e, Math.max(1, Math.round(h.atk * s.mods.atkMul * mult(sh.rebots, s.mods.comboStep) * part)), 'carta', -m.vx / v, -m.vy / v);
      if (k.stun && m.st === 'back' && e.alive && e.mass < P.stunMass) e.stun = Math.max(e.stun, k.stun);
    }
    let hit = null;
    for (const p of s.props) {
      if (!p.alive || rail(p) || !touches(p, m.x, m.y, MAIL.r * 0.6)) continue;
      const d = PROPS[p.type];
      if (d.breakable) smash(s, p);
      else if (d.boom) boom(s, p);
      else if (d.roll) {
        // Una carbassa no para la carta: l'empeny i segueix
        if (m.nudged !== p.id) shove(s, p, m.vx * 0.4, m.vy * 0.4);
        m.nudged = p.id;
      } else if (d.solid && m.st === 'out') hit = p;
    }
    if (m.st !== 'out') continue;
    if (m.alt) {
      // Rebota a parets i objectes, i pot tornar a picar els mateixos
      const b = { x: m.x, y: m.y, vx: m.vx, vy: m.vy, r: MAIL.r };
      const c = walls(b, 1) || (hit && hitProp(b, hit, 1));
      Object.assign(m, { x: b.x, y: b.y, vx: b.vx, vy: b.vy });
      if (c) {
        m.seen = [];
        emit(s, { t: 'pinned', x: m.x, y: m.y, ang: Math.atan2(m.vy, m.vx), alt: true });
      }
    } else if (hit || m.x < MAIL.r || m.x > RW - MAIL.r || m.y < MAIL.r || m.y > RH - MAIL.r) {
      // Per on falta la barana, la carta surt una mica enfora i s'hi espera
      const out = !hit && gapAt(s.gaps, { x: m.x, y: m.y, r: MAIL.r }) ? 8 : 0;
      if (out && m.x > MAIL.r - out && m.x < RW - MAIL.r + out) continue;
      m.x = Math.max(MAIL.r - out, Math.min(RW - MAIL.r + out, m.x));
      m.y = Math.max(MAIL.r, Math.min(RH - MAIL.r, m.y));
      m.st = 'stuck';
      emit(s, { t: 'pinned', x: m.x, y: m.y, ang: Math.atan2(m.vy, m.vx) });
    }
  }
}

// L'heroi s'ha aturat: les cartes clavades tornen (les urgents s'acaben). Diu si encara n'hi ha cap a l'aire
function recall(s) {
  const L = s.shot.mail;
  if (!L || !L.length) return false;
  for (const m of L.slice()) {
    if (m.alt) {
      L.splice(L.indexOf(m), 1);
      emit(s, { t: 'posted', x: m.x, y: m.y, n: 0, both: 0, alt: true });
    } else if (m.st === 'stuck') {
      m.st = 'back';
      emit(s, { t: 'recall', x: m.x, y: m.y });
    }
  }
  return L.length > 0;
}

// Segon alè: l'heroi torna a aixecar-se i els enemics queden atordits un torn
export function revive(s, hp) {
  if (s.phase !== 'dead') return false;
  const h = s.hero;
  h.hp = Math.min(h.maxHp, hp);
  h.vx = h.vy = 0;
  h.braking = false;
  s.ep = null;
  s.timers.length = 0;
  sweep(s);
  if (!suitOf(s)) wear(s, 'cau');
  for (const e of s.enemies) {
    e.vx = e.vy = 0;
    e.stun = Math.max(e.stun, 1);
  }
  s.phase = s.enemies.length ? 'aim' : 'clear';
  if (!s.enemies.length) {
    s.cleared = true;
    unlock(s);
  }
  emit(s, { t: 'revive', x: h.x, y: h.y });
  return true;
}

// ---------- Geometria ----------

function slow(b, dec, drag, dt) {
  const sp = hyp(b.vx, b.vy);
  if (sp <= 0) return 0;
  const n = Math.max(0, sp - (dec + drag * sp) * dt);
  const k = n / sp;
  b.vx *= k;
  b.vy *= k;
  return n;
}

// El tros de barana que falta i que aquest cos té al davant, si n'hi ha cap
export const gapAt = (gaps, b) => gaps.find((g) => (g.side < 0 ? b.x < b.r : b.x > RW - b.r) && b.y > g.y0 && b.y < g.y1) || null;
// Hi ha caigut? (fora de la vora, allà on falta la barana)
export const over = (gaps, x, y) => gaps.some((g) => (g.side < 0 ? x < EDGE : x > RW - EDGE) && y > g.y0 && y < g.y1);
// Cap on cau, per a la vista
const below = (b) => ({ x: b.x < RW / 2 ? -7 : RW + 7, y: b.y + 5 });

// `gaps`: els trossos de barana que falten, per a qui hi pot caure. Allà només topa amb les dues puntes que queden dretes
function walls(b, rest, gaps = null) {
  let v = 0;
  let nx = 0;
  let ny = 0;
  const g = gaps && gaps.length ? gapAt(gaps, b) : null;
  if (g) {
    const x = g.side < 0 ? 0 : RW;
    return bounceOff(b, x, g.y0, 0, rest) || bounceOff(b, x, g.y1, 0, rest);
  }
  if (b.x < b.r) {
    b.x = b.r;
    if (b.vx < 0) {
      v = -b.vx;
      b.vx = -b.vx * rest;
      nx = 1;
    }
  } else if (b.x > RW - b.r) {
    b.x = RW - b.r;
    if (b.vx > 0) {
      v = b.vx;
      b.vx = -b.vx * rest;
      nx = -1;
    }
  }
  if (b.y < b.r) {
    b.y = b.r;
    if (b.vy < 0) {
      v = Math.max(v, -b.vy);
      b.vy = -b.vy * rest;
      ny = 1;
    }
  } else if (b.y > RH - b.r) {
    b.y = RH - b.r;
    if (b.vy > 0) {
      v = Math.max(v, b.vy);
      b.vy = -b.vy * rest;
      ny = -1;
    }
  }
  return nx || ny ? { v, nx, ny } : null;
}

// Rebot contra un cercle fix. Retorna { v, nx, ny } si es toquen.
function bounceOff(b, ox, oy, rr, rest) {
  const dx = b.x - ox;
  const dy = b.y - oy;
  const R = b.r + rr;
  const d2 = dx * dx + dy * dy;
  if (d2 >= R * R) return null;
  const d = Math.sqrt(d2) || 0.001;
  const nx = dx / d;
  const ny = dy / d;
  b.x = ox + nx * R;
  b.y = oy + ny * R;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * nx;
    b.vy -= (1 + rest) * vn * ny;
    return { v: -vn, nx, ny };
  }
  return { v: 0, nx, ny };
}

// Rebot contra un mur (rectangle): com contra el punt de la vora que queda més a prop
function bounceBox(b, p, rest) {
  const qx = Math.max(p.x - p.hw, Math.min(p.x + p.hw, b.x));
  const qy = Math.max(p.y - p.hh, Math.min(p.y + p.hh, b.y));
  if (qx !== b.x || qy !== b.y) return bounceOff(b, qx, qy, 0, rest);
  // El centre ha quedat a dins: surt per la cara més propera
  const sides = [b.x - (p.x - p.hw), p.x + p.hw - b.x, b.y - (p.y - p.hh), p.y + p.hh - b.y];
  const k = sides.indexOf(Math.min(...sides));
  const nx = k === 0 ? -1 : k === 1 ? 1 : 0;
  const ny = k === 2 ? -1 : k === 3 ? 1 : 0;
  if (nx) b.x = p.x + nx * (p.hw + b.r);
  else b.y = p.y + ny * (p.hh + b.r);
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return { v: 0, nx, ny };
  b.vx -= (1 + rest) * vn * nx;
  b.vy -= (1 + rest) * vn * ny;
  return { v: -vn, nx, ny };
}
// Rebot contra un objecte sòlid, rodó o mur
const hitProp = (b, p, rest) => (p.hw ? bounceBox(b, p, rest) : bounceOff(b, p.x, p.y, p.r, rest));
// Un cos de radi r a (x, y) toca l'objecte?
export const touches = (p, x, y, r) => (p.hw ? Math.abs(x - p.x) < p.hw + r && Math.abs(y - p.y) < p.hh + r : hyp(x - p.x, y - p.y) < p.r + r);

// Reixes: `up` diu si és alçada; `held`, el cap que hi ha quedat enxampat. Ara mateix s'hi pot passar per sobre?
const rail = (p) => !!PROPS[p.type].gate && (!p.up || !!p.held);
// Farà de paret quan piquin els enemics? (mentre l'heroi apunta i vola, encara ha de canviar)
export const shuts = (s, p) => !!PROPS[p.type].gate && p.alive && !p.held && !s.cleared && (s.phase === 'aim' || s.phase === 'flight' ? !p.up : p.up);
// Un que surt a buscar l'heroi (`swing`: fins on pica quan s'atura): on arriba el seu cop en cada direcció. Una reixa sempre l'atura, si
// serà alçada al davant i si serà avall a sobre; però el cop passa entre els barrots
const RIM = 72;
function rimOf(s, e, z) {
  const G = s.props.filter((p) => p.alive && PROPS[p.type].gate && !p.held);
  if (!G.length) return null;
  const far = z.r - z.swing;
  return Array.from({ length: RIM }, (_, i) => {
    const a = (i / RIM) * Math.PI * 2;
    let way = far;
    for (const p of G) {
      const wall = shuts(s, p);
      const k = crosses(e.x, e.y, e.x + Math.cos(a) * far, e.y + Math.sin(a) * far, p, wall ? e.r : 3);
      if (k != null) way = Math.min(way, k * far + (wall ? 0 : 4));
    }
    return way + z.swing;
  });
}
export function rimAt(z, ang) {
  const i = (((ang / (Math.PI * 2)) % 1) + 1) * RIM;
  const [a, b] = [z.rim[Math.floor(i) % RIM], z.rim[(Math.floor(i) + 1) % RIM]];
  return a + (b - a) * (i % 1);
}
// Anant de dret d'un punt a l'altre, a quina part del camí (0 a 1) toca aquest mur eixamplat amb `pad`; null si no el toca.
// Qui ja hi és enganxat en sortir no compta: se'n pot apartar
function crosses(x0, y0, x1, y1, p, pad) {
  let a = 0;
  let b = 1;
  for (const [o, d, c, h] of [[x0, x1 - x0, p.x, p.hw + pad], [y0, y1 - y0, p.y, p.hh + pad]]) {
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(o - c) >= h) return null;
      continue;
    }
    const t0 = (c - h - o) / d;
    const t1 = (c + h - o) / d;
    a = Math.max(a, Math.min(t0, t1));
    b = Math.min(b, Math.max(t0, t1));
    if (a > b) return null;
  }
  return Math.abs(x0 - p.x) < p.hw + pad && Math.abs(y0 - p.y) < p.hh + pad ? null : a;
}

export function inPit(pit, x, y, k = 1) {
  const dx = (x - pit.x) / (pit.rx * k);
  const dy = (y - pit.y) / (pit.ry * k);
  return dx * dx + dy * dy < 1;
}

function inMud(s, x, y) {
  if (s.mods.mud) return false;
  for (const hz of s.hazards) if (hz.slow && hyp(x - hz.x, y - hz.y) < hz.r) return true;
  return false;
}

// Rodes dentades: qui hi passa per sobre corba el camí, sempre igual vagi a la velocitat que vagi
function wheel(s, b, dt) {
  for (const hz of s.hazards) {
    if (!hz.turn || hyp(b.x - hz.x, b.y - hz.y) > hz.r) continue;
    const a = hz.turn * hyp(b.vx, b.vy) * dt;
    const cx = Math.cos(a);
    const sx = Math.sin(a);
    [b.vx, b.vy] = [b.vx * cx - b.vy * sx, b.vx * sx + b.vy * cx];
    return hz;
  }
  return null;
}

// Teranyina: qui hi entra (l'heroi) s'atura en sec i la trenca
const webAt = (s, b) => s.hazards.find((hz) => hz.web && hyp(b.x - hz.x, b.y - hz.y) < hz.r + b.r * 0.4) || null;

function hazard(s, hz) {
  s.hazards.push(hz);
  emit(s, { t: 'hazard', kind: hz.kind, x: hz.x, y: hz.y, r: hz.r });
}

export function zoneAbs(e, z) {
  return z.follow ? { ...z, x: z.x + e.x, y: z.y + e.y } : z;
}

export function inZone(z, x, y) {
  // Foscor: tota la sala, tret de la claror dels fanals encesos (`holes`, que hi posa `live`)
  if (z.shape === 'dark') return !(z.holes || []).some((h) => hyp(x - h.x, y - h.y) < h.r);
  if (z.shape === 'circle') return hyp(x - z.x, y - z.y) < (z.rim ? rimAt(z, Math.atan2(y - z.y, x - z.x)) : z.r);
  if (z.shape === 'ring') {
    const d = hyp(x - z.x, y - z.y);
    return d > z.r0 && d < z.r1;
  }
  if (z.shape === 'band') {
    const cx = Math.cos(z.ang);
    const cy = Math.sin(z.ang);
    const px = x - z.x;
    const py = y - z.y;
    const t = px * cx + py * cy;
    if (t < 0 || t > z.len) return false;
    return Math.abs(py * cx - px * cy) < z.hw;
  }
  return false;
}

// ---------- Fanals ----------
// Fanals encesos de la sala, amb el radi de la seva claror
export function lamps(s) {
  const out = [];
  for (const p of s.props) if (p.alive && p.lit > 0) out.push({ id: p.id, x: p.x, y: p.y, r: LIGHT, left: p.lit });
  return out;
}
// Aquest punt és dins la claror d'algun fanal encès?
export const inLight = (s, x, y, pad = 0) => s.props.some((p) => p.alive && p.lit > 0 && hyp(x - p.x, y - p.y) < LIGHT + pad);
// A les fosques: un enemic amb `shade` a la fitxa que no és dins la claror de cap fanal (rep només aquella part del mal)
// `more`: fanals que la previsió de la punteria sap que s'encendran abans del cop
export const shaded = (s, e, more = null) => !!ENEMIES[e.type].shade && !inLight(s, e.x, e.y, e.r * 0.5) && !(more || []).some((p) => hyp(e.x - p.x, e.y - p.y) < LIGHT + e.r * 0.5);
function kindle(s, p) {
  const was = p.lit > 0;
  p.lit = PROPS[p.type].lamp;
  if (!was) emit(s, { t: 'light', id: p.id, x: p.x, y: p.y });
}
// Abaixa un contrapès; si era l'últim, el rellotge que aguantaven queda aturat i obert
function lower(s, p) {
  p.down = true;
  const left = s.props.filter((q) => PROPS[q.type].weight && !q.down).length;
  emit(s, { t: 'weight', id: p.id, x: p.x, y: p.y, left });
  if (left) return;
  const e = s.enemies.find((q) => q.alive && ENEMIES[q.type].weights);
  if (!e || e.ward) return;
  e.intent = { kind: 'open' };
  e.open = true;
  e.mem.halted = true;
  emit(s, { t: 'break', id: e.id, x: e.x, y: e.y });
}
// Torna a pujar els contrapesos
function raise(s) {
  if (!s.props.some((p) => p.down)) return;
  for (const p of s.props) p.down = false;
  emit(s, { t: 'raise' });
}

// Deixa un cap atordit fora del seu torn: perd l'atac que preparava i passa el torn següent obert (vegeu `dazed` a ai.js)
function stagger(s, e, why = 'break') {
  if (!e.alive || e.ward) return;
  e.mem.dizzy = true;
  e.mem.spikes = false;
  e.mem.hot = false;
  e.intent = { kind: 'open' };
  e.open = true;
  emit(s, { t: 'break', id: e.id, x: e.x, y: e.y, why });
}

// Aigua: apaga el foc que hi ha a sota i refreda el Forjador si la trepitja (el bassal se'n va en vapor)
function soak(s) {
  for (const hz of s.hazards.slice()) {
    if (hz.kind !== 'aigua') continue;
    const e = s.enemies.find((o) => o.alive && !o.ward && !o.open && ENEMIES[o.type].quench && hyp(o.x - hz.x, o.y - hz.y) < hz.r + o.r * 0.4);
    s.hazards = s.hazards.filter((o) => (o !== hz || !e) && !(o.kind === 'foc' && hyp(o.x - hz.x, o.y - hz.y) < hz.r + o.r * 0.5));
    if (!e) continue;
    emit(s, { t: 'steam', id: e.id, x: hz.x, y: hz.y, r: hz.r });
    stagger(s, e, 'steam');
  }
}

// Apaga un fanal (`by`: l'enemic que l'apaga; sense res, s'ha consumit sol)
function snuff(s, id, by = null) {
  const p = s.props.find((q) => q.id === id);
  if (!p || !(p.lit > 0)) return;
  p.lit = 0;
  emit(s, { t: by ? 'snuff' : 'dim', id: p.id, x: p.x, y: p.y, by: by ? by.id : -1 });
}
// La zona tal com és ara mateix: la foscor porta els forats de claror d'aquest moment
// i una franja amb `cut` s'acaba a la primera reixa que li farà de paret (`cut` és com n'és d'ample qui hi passa)
function live(s, e, z) {
  if (z.shape === 'dark') return { ...z, holes: lamps(s) };
  const a = zoneAbs(e, z);
  if (z.swing) return { ...a, rim: rimOf(s, e, a) };
  if (z.cut == null) return a;
  let k = 1;
  for (const p of s.props) if (shuts(s, p)) k = Math.min(k, crosses(a.x, a.y, a.x + Math.cos(a.ang) * a.len, a.y + Math.sin(a.ang) * a.len, p, z.cut) ?? 1);
  return k < 1 ? { ...a, len: a.len * k, stop: true } : a;
}

// Zones de perill actives (coordenades absolutes), per pintar-les i per als bots.
export function threats(s) {
  const out = [];
  for (const e of s.enemies) {
    if (!e.alive || !e.intent || e.stun > 0) continue;
    for (const z of e.intent.zones || []) out.push({ ...live(s, e, z), id: e.id, kind: e.intent.kind, dmg: e.intent.dmg || 1 });
  }
  for (const hz of s.hazards) if (hz.dmg && !hz.fresh && armed(s, hz)) out.push({ ...hz, id: -1, kind: hz.kind });
  return out;
}

// Un perill amb període només pica un torn de cada dos
export function armed(s, hz) {
  return !hz.period || hz.period < 2 || (s.turn + hz.phase) % hz.period === 0;
}

export function danger(s, x, y) {
  let d = 0;
  for (const z of threats(s)) if (z.dmg && inZone(z, x, y)) d += z.dmg;
  return d;
}

// ---------- Mal i morts ----------

// El guardià despert que cobreix aquest enemic, si n'hi ha cap. Un guardià no en cobreix un altre.
export function guarded(s, e) {
  if (ENEMIES[e.type].aura) return null;
  for (const o of s.enemies) {
    const a = ENEMIES[o.type].aura;
    if (a && o.alive && o.stun <= 0 && hyp(o.x - e.x, o.y - e.y) < a.r) return o;
  }
  return null;
}
// Mal que queda després de passar per l'escut del guardià
export function shielded(s, e, dmg, more = null) {
  const g = guarded(s, e);
  if (g) dmg = Math.max(1, Math.round(dmg * ENEMIES[g.type].aura.armor));
  // A les fosques (l'Apagallums fora de la claror de cap fanal) el cop gairebé no entra
  if (shaded(s, e, more)) dmg = Math.max(1, Math.round(dmg * ENEMIES[e.type].shade));
  return dmg;
}

// Un cap atordit rep el doble de mal, vingui d'on vingui
export const OPEN = 2;
// El ritme d'una sala. rush: quants enemics s'han de tombar d'una tirada per tornar a llançar abans que es moguin (l'embranzida);
// horde: quants, si en van venint onades. last: per quant es multiplica el mal que rep l'últim que queda dret.
// wait, gap, tail, move: segons del torn dels enemics (abans del primer atac, entre un i l'altre, després de l'últim, i mentre es mouen)
// fast: fins a quantes vegades més de pressa es veu un vol que s'allarga
export const RITME = { rush: 2, horde: 4, last: 2, wait: 0.14, gap: 0.08, tail: 0.12, move: 0.26, fast: 1.7 };
// A quina velocitat s'ensenya: a partir del primer segon, el vol va cada cop més de pressa. El que hi passa no canvia gens
export const pressa = (s) => (s.phase === 'flight' ? Math.min(RITME.fast, 1 + Math.max(0, s.shot.t - 1) * 0.5) : 1);
// L'últim que queda dret, si ha vist caure els altres, està acorralat. Els grossos no s'arronsen
export const cornered = (s, e) => s.stats.kills > 1 && !e.boss && !ENEMIES[e.type].elite && !coming(s) && s.enemies.every((o) => o === e || !o.alive);
// Part de la vida en què un cap canvia de fase
export const HALF = 0.5;

// Un bessó no té vida pròpia: el que rep ho perd l'altre
const bodyOf = (s, e) => (ENEMIES[e.type].link && s.enemies.find((o) => o.alive && o.type === ENEMIES[e.type].link)) || e;

function hurt(s, e, dmg, src, nx = 0, ny = 0) {
  if (!e.alive) return;
  const b = bodyOf(s, e);
  if (b.ward) {
    emit(s, { t: 'ward', id: e.id, x: e.x, y: e.y, nx, ny });
    return;
  }
  const full = dmg;
  dmg = shielded(s, e, dmg);
  const last = !e.open && cornered(s, e);
  if (e.open) dmg *= OPEN;
  else if (last) dmg = Math.round(dmg * RITME.last);
  // Un cap amb dues fases no perd mai més de la primera d'una sola tirada: el cop s'atura a mitja vida
  const half = ENEMIES[b.type].phase2 && b.phase === 1 ? Math.ceil(b.maxHp * s.half) : 0;
  if (half && b.hp - dmg <= half) dmg = Math.max(0, b.hp - half);
  b.hp -= dmg;
  e.hitAt = s.time;
  if (s.shot) s.shot.dmg += dmg;
  emit(s, { t: 'hit', id: e.id, x: e.x, y: e.y, dmg, src, nx, ny, n: s.shot ? s.shot.rebots : 0, dead: b.hp <= 0, guard: dmg < full, open: e.open || last });
  if (b.hp <= 0) return kill(s, b, src);
  if (half && b.hp <= half) return shift(s, b);
  const ai = aiOf(ENEMIES[e.type].ai);
  if (ai.hurt) ai.hurt(e, s, api, src, dmg, nx, ny);
}

// Segona fase d'un cap: deixa córrer l'atac que preparava, queda protegit fins que s'acaba el torn
// i, quan li torna a tocar, comença el seu segon repertori d'atacs.
export function shift(s, e) {
  if (e.phase !== 1 || !ENEMIES[e.type].phase2) return;
  e.phase = 2;
  e.hp = Math.min(e.hp, Math.ceil(e.maxHp * s.half));
  e.ward = true;
  e.open = false;
  e.stun = 0;
  e.mem = {};
  for (const o of s.enemies) if (o.alive && ENEMIES[o.type].link === e.type) Object.assign(o, { phase: 2, open: false, stun: 0, mem: {}, intent: { kind: 'rest' } });
  // En comptes d'atacar, aquest torn crida reforços (vegeu `shift` a ai.js)
  e.intent = { kind: 'shift', act: true };
  emit(s, { t: 'phase', id: e.id, type: e.type, x: e.x, y: e.y });
}

// Els d'elit: campions i fitxes `elite`
const isElit = (e) => !!(e.trait || ENEMIES[e.type].elite);
// Part dels enemics normals que deixen un granat
const GRANAT_ODDS = 0.015;

function reward(s, e) {
  const d = ENEMIES[e.type];
  const g = e.poor ? 0 : gain(s, randInt(s, d.gold[0], d.gold[1]) * (e.trait ? CHAMP.gold : 1));
  s.stats.kills++;
  if (isElit(e)) s.stats.elits++;
  // Un granat per cada enemic d'elit; dels campions, que n'hi ha més, el primer de la sala i un sí i un no
  e.granat = isElit(e) && (!!d.elite || (s.champs = (s.champs || 0) + 1) % CHAMP.granat === 1);
  // I algun dels altres, de tant en tant (els que ha cridat un cap no en porten)
  if (!e.poor && rand(s) < GRANAT_ODDS) e.granat = true;
  if (e.granat) s.stats.granats += GRANAT_ELIT;
  if (s.shot) s.shot.kills++;
  s.vampN++;
  if (s.mods.vamp > 0 && s.vampN % s.mods.vamp === 0) heal(s, 1);
  return g;
}

// Or trobat, amb el multiplicador de les relíquies
function gain(s, g) {
  const v = g * s.mods.gold;
  const n = Math.floor(v) + (rand(s) < v - Math.floor(v) ? 1 : 0);
  s.gold += n;
  s.purse += n;
  return n;
}

// `raw`: la cura ja ve comptada (la d'una relíquia en agafar-la) i no es torna a reduir
export function heal(s, n, raw = false) {
  const h = s.hero;
  if (!raw) n = Math.floor(n * s.mods.healMul); // Cor de plom: les cures curen la meitat
  if (n <= 0 || h.hp <= 0 || h.hp >= h.maxHp) return 0;
  const got = Math.min(n, h.maxHp - h.hp);
  h.hp += got;
  emit(s, { t: 'heal', n: got, x: h.x, y: h.y });
  return got;
}

// Vida que l'heroi dona per voluntat pròpia (a l'altar): no compta com a mal rebut i mai no el deixa a zero
export function pay(s, n) {
  const h = s.hero;
  if (n <= 0 || h.hp <= n) return false;
  h.hp -= n;
  emit(s, { t: 'pay', n, x: h.x, y: h.y });
  return true;
}

// Un enemic en cura un altre
function mend(s, e, n) {
  if (!e.alive || e.hp >= e.maxHp) return 0;
  const got = Math.min(n, e.maxHp - e.hp);
  e.hp += got;
  emit(s, { t: 'mend', id: e.id, x: e.x, y: e.y, n: got });
  return got;
}

// Ona que fa mal a tots els enemics d'un radi
// `stun`: torns que queden atordits els enemics lleugers que toca
function burst(s, x, y, r, dmg, what, stun = 0) {
  emit(s, { t: 'burst', x, y, r, what });
  const push = s.phase === 'flight' ? 110 : 0; // fora del vol ningú no es mou
  for (const e of s.enemies.slice()) {
    if (!e.alive) continue;
    const d = hyp(e.x - x, e.y - y);
    if (d > r + e.r) continue;
    const nx = (e.x - x) / (d || 1);
    const ny = (e.y - y) / (d || 1);
    e.vx += (nx * push) / e.mass;
    e.vy += (ny * push) / e.mass;
    hurt(s, e, dmg, what, -nx, -ny);
    if (stun && e.alive && e.mass < P.stunMass) e.stun = Math.max(e.stun, stun);
  }
  if (push) blow(s, x, y, r, push);
}

// El foc de la Víbria: fa mal a tots els que té al davant, fins a `r` i dins d'un ventall de `obre` radiants a cada banda
export const alVentall = (dx, dy, er, an, r, obre) => {
  const d = hyp(dx, dy);
  if (d > r + er) return false;
  if (d < er + 6) return true;
  const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - an), Math.cos(Math.atan2(dy, dx) - an)));
  return a < obre + Math.asin(Math.min(1, er / d));
};
function alenada(s, an, r, obre, dmg, stun = 0) {
  const h = s.hero;
  const { x, y } = h;
  emit(s, { t: 'burst', x, y, r, what: 'alenada', ang: an });
  const [c, g] = [Math.cos(an), Math.sin(an)];
  for (const e of s.enemies.slice()) {
    if (!e.alive || !alVentall(e.x - x, e.y - y, e.r, an, r, obre)) continue;
    e.vx += (c * 90) / e.mass;
    e.vy += (g * 90) / e.mass;
    hurt(s, e, dmg, 'alenada', -c, -g);
    if (stun && e.alive && e.mass < P.stunMass) e.stun = Math.max(e.stun, stun);
  }
  for (const p of s.props) {
    const m = PROPS[p.type].roll;
    if (m && p.alive && alVentall(p.x - x, p.y - y, p.r, an, r, obre)) shove(s, p, (c * 90) / m, (g * 90) / m);
  }
}

// Una ona o un esclat fa rodolar les carbasses del voltant
function blow(s, x, y, r, push) {
  for (const p of s.props) {
    const m = PROPS[p.type].roll;
    const d = hyp(p.x - x, p.y - y);
    if (m && p.alive && d <= r + p.r) shove(s, p, (((p.x - x) / (d || 1)) * push) / m, (((p.y - y) / (d || 1)) * push) / m);
  }
}

function kill(s, e, src) {
  e.alive = false;
  e.vx = e.vy = 0;
  if (s.leash && s.leash.id === e.id) unchain(s);
  const g = reward(s, e);
  // El Troll, si l'última pinya li ve penjant de la vora, cau daltabaix
  emit(s, { t: 'kill', id: e.id, type: e.type, elit: isElit(e), granat: e.granat, x: e.x, y: e.y, gold: g, src, face: e.face, off: hung(e) ? below(e) : null });
  if (s.owed && e.boss) {
    // Torna tot el peatge que havia cobrat
    emit(s, { t: 'refund', x: e.x, y: e.y, n: s.owed });
    s.fee += s.owed;
    s.purse += s.owed;
    s.owed = 0;
  }
  // On ha caigut: l'Enterramorts el pot tornar a aixecar (els grossos i els que ja ha aixecat, no)
  const d = ENEMIES[e.type];
  if (!e.poor && !e.boss && !d.elite && !d.link && !e.trait && d.ai !== 'enterramorts') s.graves = [...(s.graves || []).slice(-5), { type: e.type, x: Math.round(e.x), y: Math.round(e.y) }];
  // El bessó cau amb ell
  for (const o of s.enemies) if (o.alive && ENEMIES[o.type].link === e.type) kill(s, o, src);
  const ai = aiOf(ENEMIES[e.type].ai);
  if (ai.death) ai.death(e, s, api);
  if (e.trait === 'explosiu') {
    // Campió explosiu: l'esclat fa mal als enemics del voltant i deixa foc, que no crema fins al torn següent
    const t = TRAITS.explosiu;
    burst(s, e.x, e.y, t.r, Math.round(t.dmg * s.scale), 'campio');
    hazard(s, { kind: 'foc', shape: 'circle', x: e.x, y: e.y, r: 13, turns: 2, dmg: 1, fresh: true });
  }
}

// `late`: hi arriba corrent, al final d'una envestida
function fall(s, e, pit, late = false) {
  e.alive = false;
  e.vx = e.vy = 0;
  if (s.leash && s.leash.id === e.id) unchain(s);
  const g = reward(s, e);
  emit(s, { t: 'fall', id: e.id, type: e.type, elit: isElit(e), granat: e.granat, x: e.x, y: e.y, px: pit.x, py: pit.y, gold: g, face: e.face, late });
}

// ---------- La Presó ----------
// Una reixa (`gate` a la fitxa) és una paret quan és alçada i un rail a terra quan no ho és. Cada cop que l'heroi s'atura,
// totes s'intercanvien abans que piquin els enemics: qui és damunt d'un rail quan la reixa puja, hi queda enxampat.
function swap(s) {
  const G = s.props.filter((p) => p.alive && PROPS[p.type].gate && !p.held);
  if (!G.length) return false;
  for (const p of G) p.up = !p.up;
  emit(s, { t: 'gates', up: G.filter((p) => p.up).map((p) => p.id) });
  for (const p of G) {
    if (!p.up) continue;
    catches(s, p);
    if (s.phase === 'dead') break;
  }
  return true;
}

// Aquesta reixa acaba de pujar: qui hi ha a sobre?
function catches(s, p, toll = GATE.toll) {
  const h = s.hero;
  const [x0, y0] = [h.x, h.y];
  if (touches(p, h.x, h.y, h.r)) {
    const bad = touches(p, h.x, h.y, h.r * GATE.wide);
    aside(s, h, p);
    emit(s, { t: 'snap', id: p.id, who: 0, bad, x0, y0, x1: h.x, y1: h.y });
    if (bad && toll) damageHero(s, toll, 'reixa');
    if (s.phase === 'dead') return;
  }
  const a = suitOf(s);
  if (a && touches(p, a.x, a.y, a.r)) {
    clank(s, a, null);
    aside(s, a, p);
  }
  for (const e of s.enemies.slice()) {
    if (!e.alive || e.fly || !touches(p, e.x, e.y, e.r)) continue;
    const bad = touches(p, e.x, e.y, e.r * GATE.wide);
    if (bad && e.boss && !e.ward && !e.open) {
      // Un cap s'hi queda clavat, obert tot el llançament següent. Quan se n'allibera, la rebenta (vegeu `planAll`)
      p.held = e.id;
      const [ex, ey] = [e.x, e.y];
      if (p.hw > p.hh) e.y = p.y - 1.5;
      else e.x = p.x;
      emit(s, { t: 'snap', id: p.id, who: e.id, bad, boss: true, x0: ex, y0: ey, x1: e.x, y1: e.y });
      stagger(s, e, 'gate');
      continue;
    }
    const [ex, ey] = [e.x, e.y];
    aside(s, e, p);
    emit(s, { t: 'snap', id: p.id, who: e.id, bad, x0: ex, y0: ey, x1: e.x, y1: e.y });
    if (!bad || e.boss) continue; // un cap que ja està obert, o canviant de fase, només s'aparta
    // Perd l'atac que preparava, pesi el que pesi
    e.stun = Math.max(e.stun, 1);
    const flat = p.hw > p.hh;
    hurt(s, e, Math.max(1, Math.round(h.atk * s.mods.atkMul * GATE.dmg)), 'reixa', flat ? 0 : Math.sign(p.x - e.x), flat ? Math.sign(p.y - e.y) : 0);
  }
}

// Fora de la reixa que puja: cap al costat que li queda més a prop i, si allà no hi cap, cap a l'altre
function aside(s, b, p) {
  const flat = p.hw > p.hh;
  const near = (flat ? b.y - p.y : b.x - p.x) < 0 ? -1 : 1;
  const at = (k) => (flat ? [b.x, p.y + k * (p.hh + b.r + 1.2)] : [p.x + k * (p.hw + b.r + 1.2), b.y]);
  const [x, y] = [near, -near].map(at).find(([px, py]) => roomy(s, b, px, py)) || at(near);
  b.x = Math.max(b.r, Math.min(RW - b.r, x));
  b.y = Math.max(b.r, Math.min(RH - b.r, y));
}

// Hi cap aquest cos, aquí? (parets, objectes, forats i els altres cossos). Un rail abaixat no fa nosa
function roomy(s, b, x, y) {
  if (x < b.r || x > RW - b.r || y < b.r || y > RH - b.r) return false;
  if (b !== s.hero && hyp(x - s.hero.x, y - s.hero.y) < b.r + s.hero.r) return false;
  if (s.enemies.some((o) => o !== b && o.alive && hyp(x - o.x, y - o.y) < b.r + o.r)) return false;
  if (s.props.some((o) => o !== b && o.alive && !rail(o) && touches(o, x, y, b.r))) return false;
  return !s.pits.some((o) => inPit(o, x, y, 1.1));
}

// La sala és neta: totes avall, i ja no tornen a pujar
function unlock(s) {
  let any = false;
  for (const p of s.props) {
    if (!p.alive || !PROPS[p.type].gate) continue;
    any = any || p.up;
    p.up = false;
    p.held = 0;
  }
  if (any) emit(s, { t: 'gates', up: [], open: true });
}

// En surt una de nova de terra (el Carceller). Si ja n'hi ha massa de les seves, la més vella cau
function gate(s, x, y, tall) {
  const type = tall ? 'barrots_dret' : 'barrots';
  const [hw, hh] = PROPS[type].box;
  const near = (o) => Math.abs(o.x - x) < hw + (o.hw || o.r) && Math.abs(o.y - y) < hh + (o.hh || o.r);
  if (s.enemies.some((e) => e.alive && e.boss && near(e))) return null; // no se la clava a ell mateix
  if (s.props.some((o) => o.alive && PROPS[o.type].solid && near(o)) || s.pits.some((o) => Math.abs(o.x - x) < hw + o.rx && Math.abs(o.y - y) < hh + o.ry)) return null;
  const mine = s.props.filter((o) => o.alive && o.sown);
  if (mine.length >= GATE.most) smash(s, mine[0]);
  const p = addProp(s, type, x, y);
  p.up = true;
  p.sown = true;
  emit(s, { t: 'spring', id: p.id, type, x, y });
  catches(s, p, 0); // el mal ja el fa el cop que la fa sortir
  return p;
}

// La cadena: qui aguanta l'heroi no el deixa anar més enllà de `len`. Dura un llançament, i si el pica o el tomba, el deixa anar
export const holder = (s) => (s.leash && s.enemies.find((e) => e.id === s.leash.id && e.alive)) || null;
function chain(s, e, len) {
  if (s.leash || s.shield > 0) return false; // l'escut també para l'argolla
  s.leash = { id: e.id, len, pull: true };
  emit(s, { t: 'chain', id: e.id, x: s.hero.x, y: s.hero.y });
  return true;
}
function unchain(s) {
  const id = s.leash.id;
  s.leash = null;
  emit(s, { t: 'unchain', id, x: s.hero.x, y: s.hero.y });
}
// Li dona una estrebada: l'heroi s'hi acosta fins que alguna cosa el para
function haul(s) {
  const e = holder(s);
  const h = s.hero;
  s.leash.pull = false;
  if (!e) return;
  const d = hyp(e.x - h.x, e.y - h.y) || 1;
  const way = d - e.r - h.r - 12;
  const [x0, y0] = [h.x, h.y];
  for (let t = 2; t <= way; t += 2) {
    const x = x0 + ((e.x - x0) / d) * t;
    const y = y0 + ((e.y - y0) / d) * t;
    if (!roomy(s, h, x, y)) break;
    h.x = x;
    h.y = y;
  }
  s.leash.len = Math.max(s.leash.len, hyp(e.x - h.x, e.y - h.y) + 6);
  if (h.x !== x0 || h.y !== y0) emit(s, { t: 'haul', id: e.id, x0, y0, x1: h.x, y1: h.y });
}
// La cadena és tibant: hi rebota com si fos una paret corba
function tether(e, len, b) {
  const dx = b.x - e.x;
  const dy = b.y - e.y;
  const d = hyp(dx, dy);
  if (d <= len) return null;
  const nx = -dx / d;
  const ny = -dy / d;
  b.x = e.x - nx * len;
  b.y = e.y - ny * len;
  const vn = b.vx * nx + b.vy * ny;
  if (vn >= 0) return null;
  b.vx -= (1 + P.wallRest) * vn * nx;
  b.vy -= (1 + P.wallRest) * vn * ny;
  return { v: -vn, nx, ny };
}

// ---------- El Pont ----------
// Un cap agafat a la vora, amb mig cos a fora: ningú no el mou d'allà fins que torna a pujar
export const hung = (e) => e.boss && (e.x < 9 || e.x > RW - 9);
// No es pot empènyer
const stuck = (e) => !!ENEMIES[e.type].rooted || hung(e);

// Es trenca un altre tros de barana, centrat en aquesta alçada
function gap(s, side, y) {
  const g = { side, y0: y - GAP.len / 2, y1: y + GAP.len / 2 };
  s.gaps.push(g);
  emit(s, { t: 'breach', ...g, x: side < 0 ? 0 : RW, y });
}
// S'obre un forat a terra
function hole(s, x, y) {
  const pit = { x: Math.round(x), y: Math.round(y), rx: 14, ry: 11, seed: randInt(s, 1, 1e6) };
  s.pits.push(pit);
  emit(s, { t: 'hole', ...pit });
}

// La corda del Troll: qui la travessa volant paga. Si no li queda cap moneda, li costa mig cor (un cop per llançament)
export const ropeOf = (s) => s.enemies.find((e) => e.alive && e.intent && e.intent.rope) || null;
function toll(s, e) {
  const h = s.hero;
  const n = Math.min(e.intent.price, s.purse);
  if (n > 0) {
    s.purse -= n;
    s.owed += n;
    s.fee -= n;
    emit(s, { t: 'toll', x: h.x, y: e.intent.rope, n });
  } else if (!s.shot.broke) {
    s.shot.broke = true;
    emit(s, { t: 'toll', x: h.x, y: e.intent.rope, n: 0 });
    damageHero(s, 1, 'peatge', e);
  }
}

// Ha sonat la campana del Cavaller: en aturar-se l'heroi, tots els altres hi fan un pas. Diu si algú s'ha mogut
function answer(s, id) {
  let any = false;
  for (const e of s.enemies) {
    if (!e.alive || e.id === id || e.stun > 0 || e.boss || ENEMIES[e.type].rooted) continue;
    const at = fooled(s, () => called(e, s, api));
    if (!at) continue;
    const [x0, y0] = [e.x, e.y];
    [e.x, e.y] = at;
    emit(s, { t: 'move', id: e.id, x0, y0, x1: e.x, y1: e.y, fly: e.fly, bell: true });
    any = true;
  }
  return any;
}

// Cada rebot estira els fils de les Titelles, tret de la que l'ha rebut
function tug(s, who) {
  for (const e of s.enemies) if (e.mem.b && e !== who && e.alive && e.stun <= 0) e.mem.hop = (e.mem.hop || 0) + 1;
}
// On serà una Titella després d'aquests rebots
const markOf = (e, beats) => (e.mem.b && e.stun <= 0 && beats % 2 ? e.mem.b : [e.x, e.y]);

function bonk(s, e, nx, ny, what) {
  if (s.time - e.bonkAt < 0.15) return;
  e.bonkAt = s.time;
  if (e.mass < P.stunMass) e.stun = Math.max(e.stun, 1);
  emit(s, { t: 'bonk', id: e.id, x: e.x - nx * e.r, y: e.y - ny * e.r, nx, ny, what, stun: e.stun > 0 });
  // Estampar-lo contra segons què (una drusa) fa més mal
  hurt(s, e, Math.max(1, Math.round(s.hero.atk * P.bonkDmg * s.mods.bonk * (ENEMIES[e.type].bonk || 1) * ((PROPS[what] || {}).bonk || 1))), 'bonk', nx, ny);
  if (s.mods.quake > 0) burst(s, e.x, e.y, 28, s.mods.quake, 'roc');
}

function smash(s, p) {
  if (!p.alive) return;
  p.alive = false;
  const d = PROPS[p.type];
  const g = d.gold ? gain(s, randInt(s, d.gold[0], d.gold[1]) * s.mods.loot) : 0;
  if (d.granats) s.stats.granats += d.granats;
  emit(s, { t: 'smash', id: p.id, type: p.type, x: p.x, y: p.y, gold: g, granats: d.granats || 0 });
  if (d.water) {
    hazard(s, { kind: 'aigua', shape: 'circle', x: p.x, y: p.y, r: d.water, turns: 3 });
    soak(s);
  }
}

function boom(s, p) {
  if (!p.alive) return;
  p.alive = false;
  const b = PROPS[p.type].boom;
  emit(s, { t: 'boom', id: p.id, x: p.x, y: p.y, r: b.r });
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const d = hyp(e.x - p.x, e.y - p.y);
    if (d < b.r + e.r) {
      const nx = (e.x - p.x) / (d || 1);
      const ny = (e.y - p.y) / (d || 1);
      e.vx += (nx * b.push) / e.mass;
      e.vy += (ny * b.push) / e.mass;
      hurt(s, e, Math.round(b.dmg * s.mods.boom), 'boom', -nx, -ny);
    }
  }
  blow(s, p.x, p.y, b.r, b.push);
  for (const q of s.props) {
    if (!q.alive || q === p) continue;
    if (hyp(q.x - p.x, q.y - p.y) > b.r + q.r) continue;
    const d = PROPS[q.type];
    if (d.boom) s.timers.push({ t: s.time + 0.1, k: 'boom', id: q.id });
    else if (d.breakable) smash(s, q);
  }
}

function damageHero(s, dmg, src, by = null) {
  const h = s.hero;
  if (h.hp <= 0) return;
  if (s.shield > 0) {
    s.shield--;
    emit(s, { t: 'block', x: h.x, y: h.y });
    return;
  }
  if (by && by.alive && s.mods.thorns > 0) hurt(s, by, s.mods.thorns, 'thorns');
  // Ràbia: els primers cops de cada sala fan més mal
  if (s.frail > 0) {
    s.frail--;
    dmg += 1;
  }
  h.hp = Math.max(s.safe ? 1 : 0, h.hp - dmg);
  s.stats.hurt += dmg;
  emit(s, { t: 'hurt', dmg, hp: h.hp, src, x: h.x, y: h.y });
  if (h.hp <= 0) {
    s.phase = 'dead';
    emit(s, { t: 'dead' });
  }
}

// ---------- Vol ----------

// Tempesta: cada rebot de paret fa mal a tots els enemics
function storm(s) {
  const all = s.enemies.filter((e) => e.alive);
  if (!all.length) return;
  emit(s, { t: 'storm', x: s.hero.x, y: s.hero.y, to: all.map((e) => [e.x, e.y]) });
  for (const e of all) hurt(s, e, s.mods.storm, 'storm');
}

function stepFlight(s, dt) {
  const h = s.hero;
  const sh = s.shot;
  sh.t += dt;
  if (sh.halt) h.vx = h.vy = 0; // l'ha aturat un crit
  for (let i = s.timers.length - 1; i >= 0; i--) {
    if (s.timers[i].t > s.time) continue;
    const tm = s.timers.splice(i, 1)[0];
    if (tm.k === 'boom') {
      const p = s.props.find((q) => q.id === tm.id);
      if (p) boom(s, p);
    }
  }

  if (sh.go) {
    stepGo(s, dt);
    return;
  }
  const sp = slow(h, h.braking ? P.brake : P.decel * s.mods.decel * (inMud(s, h.x, h.y) ? P.mud : 1), P.drag, dt);
  const y0 = h.y;
  if (sp > 0) {
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    const on = wheel(s, h, dt);
    if (on && sh.wheel !== on) emit(s, { t: 'wheel', x: on.x, y: on.y, r: on.r, dir: Math.sign(on.turn) });
    sh.wheel = on;
    const web = webAt(s, h);
    if (web) {
      s.hazards.splice(s.hazards.indexOf(web), 1);
      h.vx = h.vy = 0;
      s.stuck = s.turn + 1; // el torn següent, l'Aranya sap que hi has quedat enganxat
      emit(s, { t: 'stuck', x: web.x, y: web.y, r: web.r });
    }
    // Porta oberta: l'heroi surt de la sala
    if (s.cleared && h.y < h.r && h.vy < 0) {
      for (const d of s.doors) {
        if (Math.abs(h.x - d.x) < d.w / 2 - 1.5) {
          s.phase = 'exit';
          s.exit = d.id;
          emit(s, { t: 'exit', id: d.id, kind: d.kind, x: h.x, y: h.y });
          return;
        }
      }
    }
    const w = walls(h, P.wallRest, s.gaps);
    if (w && w.v > 20) {
      rebound(s, h.x - w.nx * h.r, h.y - w.ny * h.r, w, 'wall');
      if (s.mods.wallSpark > 0) zap(s);
      if (s.mods.storm > 0) storm(s);
    }
    const by = holder(s);
    const tug = by && tether(by, s.leash.len, h);
    if (tug && tug.v > CHAIN.v && s.time - (sh.tugAt ?? -9) > CHAIN.gap) {
      sh.tugAt = s.time;
      rebound(s, h.x, h.y, tug, 'cadena', by.id);
    }
    for (const p of s.props) {
      if (!p.alive || rail(p)) continue;
      const d = PROPS[p.type];
      if (d.roll) continue; // les carbasses també es mouen: vegeu `rollers`
      if (d.suit) rewear(s, p);
      else if (d.solid) {
        const c = hitProp(h, p, P.wallRest);
        if (!c) continue;
        if (d.boom) {
          // El cristall esclata i empeny l'heroi
          h.vx += c.nx * 90;
          h.vy += c.ny * 90;
          addRebot(s);
          boom(s, p);
        } else {
          if (c.v > 20) rebound(s, h.x - c.nx * h.r, h.y - c.ny * h.r, c, p.type, p.id);
          if (d.hits && c.v > 20) crack(s, p);
          if (d.bump && c.v > 20) bump(s, h, p, c, d.bump);
          // Fanal: tocar-lo l'encén (o el torna a carregar)
          if (d.lamp && c.v > 20) kindle(s, p);
          // El foc de la Vetlla: s'escalfa per a la resta del llançament
          if (d.heat && c.v > 20 && !sh.heat && !sh.free) {
            sh.heat = true;
            emit(s, { t: 'heat', id: p.id, x: h.x, y: h.y });
          }
          // Contrapès: baixa. Quan tots són avall, el Gran Rellotge s'atura
          if (d.weight && c.v > 20 && !p.down) lower(s, p);
          if (d.thorn && c.v > 20 && !sh.free && p.pricked !== s.stats.shots) {
            // Drusa: l'heroi hi rebota, però es punxa (un cop per llançament i drusa)
            p.pricked = s.stats.shots;
            emit(s, { t: 'prick', id: p.id, x: h.x - c.nx * h.r, y: h.y - c.ny * h.r, what: p.type });
            damageHero(s, d.thorn, p.type);
            if (s.phase !== 'flight') return;
          }
          if (d.use && c.v > 4) useProp(s, p);
        }
      } else if (d.breakable && hyp(h.x - p.x, h.y - p.y) < h.r + p.r) smash(s, p);
    }
  }
  heroVsEnemies(s, sp);
  if (sp > 0 && s.phase === 'flight' && !sh.free) {
    const e = ropeOf(s);
    if (e && (y0 - e.intent.rope) * (h.y - e.intent.rope) < 0) toll(s, e);
  }
  if (sp > 0 && s.phase === 'flight') {
    const pit = s.pits.find((o) => inPit(o, h.x, h.y, 0.92)) || (over(s.gaps, h.x, h.y) ? below(h) : null);
    if (pit) {
      emit(s, { t: 'heroFall', x: h.x, y: h.y, px: pit.x, py: pit.y });
      h.x = sh.x0;
      h.y = sh.y0;
      h.vx = h.vy = 0;
      // Si ja no queda ningú (l'últim cop de vegades et llança a tu també), la caiguda no fa mal
      if (!sh.free && (s.enemies.some((e) => e.alive) || coming(s))) damageHero(s, 1, 'pit');
    }
  }
  if (s.phase !== 'flight') return;
  if (sh.mail && sh.mail.length) post(s, dt);

  let moving = false;
  for (const e of s.enemies) {
    if (!e.alive || (!e.vx && !e.vy)) continue;
    if (hung(e)) {
      e.vx = e.vy = 0;
      continue;
    }
    const sl = ENEMIES[e.type].slide || 1;
    const esp = slow(e, P.eDecel * sl, P.eDrag * sl, dt);
    if (esp < P.eStop) {
      e.vx = e.vy = 0;
      continue;
    }
    moving = true;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (!e.fly) wheel(s, e, dt);
    const drops = !e.fly && !e.boss; // els que volen no cauen, i els caps finals s'hi saben agafar
    const w = walls(e, P.eRest, drops ? s.gaps : null);
    if (w && w.v > P.bonkV) bonk(s, e, w.nx, w.ny, 'wall');
    if (!e.alive || e.fly) continue;
    if (drops && over(s.gaps, e.x, e.y)) {
      fall(s, e, below(e));
      continue;
    }
    for (const p of s.props) {
      if (!p.alive || rail(p)) continue;
      const d = PROPS[p.type];
      if (d.roll) continue;
      if (d.solid) {
        const c = hitProp(e, p, P.eRest);
        if (c && c.v > P.bonkV) {
          if (d.boom) boom(s, p);
          else bonk(s, e, c.nx, c.ny, p.type);
          if (d.bump && e.alive) emit(s, { t: 'bump', id: p.id, x: p.x, y: p.y, nx: c.nx, ny: c.ny });
        }
      } else if (d.breakable && hyp(e.x - p.x, e.y - p.y) < e.r + p.r) smash(s, p);
      if (!e.alive) break;
    }
    if (!e.alive) continue;
    const pit = drops && s.pits.find((o) => inPit(o, e.x, e.y, 0.85));
    if (pit) fall(s, e, pit);
  }
  if (moving) enemyPairs(s);
  if (rollers(s, dt)) moving = true;
  if (s.phase !== 'flight') return;

  if (hyp(h.vx, h.vy) < P.stopV && !moving && !s.timers.length) {
    // Les flames del Cremallot esclaten d'una en una abans que s'acabi el llançament; com més rebots, més fort
    if (sh.flames && sh.flames.length) {
      const f = sh.flames.shift();
      const k = rankOf(h);
      const base = HEROES[h.type];
      burst(s, f.x, f.y, k.blastR || base.blastR || 28, Math.max(1, Math.round(h.atk * s.mods.atkMul * mult(sh.rebots, s.mods.comboStep) * (k.blast || base.blast || 0.8))), 'metxa', k.stun);
      return;
    }
    h.vx = h.vy = 0;
    // Les cartes tornen abans que s'acabi el llançament
    if (recall(s)) return;
    endFlight(s);
  }
}

// Paret esquerdada: cada cop l'obre una mica més
function crack(s, p) {
  p.hp = (p.hp || PROPS[p.type].hits) - 1;
  if (p.hp <= 0) smash(s, p);
  else emit(s, { t: 'crack', id: p.id, x: p.x, y: p.y, left: p.hp });
}

// ---------- Carbasses ----------
// Una carbassa (`roll` a la fitxa) és una bola més de la sala: es posa a rodolar quan algú la pica o l'empeny, rebota a les
// parets, trenca les gerres i fa mal als enemics que troba. Cada xoc contra un enemic la desgasta i, a l'últim, es trenca.

const speedOf = (p) => hyp(p.vx || 0, p.vy || 0);

// Li dona aquesta empenta (si ja rodola, s'hi suma)
function shove(s, p, vx, vy) {
  const was = speedOf(p);
  p.vx = (p.vx || 0) + vx;
  p.vy = (p.vy || 0) + vy;
  const v = speedOf(p);
  const top = P.v0 * 1.05;
  if (v > top) {
    p.vx *= top / v;
    p.vy *= top / v;
  }
  if (was < ROLL.stop && v >= ROLL.stop) emit(s, { t: 'roll', id: p.id, x: p.x, y: p.y, ang: Math.atan2(p.vy, p.vx), v });
}

// Un xoc contra un enemic la fa malbé
function wearOut(s, p) {
  p.worn = (p.worn || 0) + 1;
  if (p.worn >= PROPS[p.type].wear) smash(s, p);
  else emit(s, { t: 'dent', id: p.id, x: p.x, y: p.y, left: PROPS[p.type].wear - p.worn });
}

// L'heroi i una carbassa: ell hi rebota com contra un enemic i ella surt empesa en línia recta, com una bola de billar
function putt(s, h, p) {
  const dx = h.x - p.x;
  const dy = h.y - p.y;
  const R = h.r + p.r;
  const d = hyp(dx, dy) || 0.001;
  if (d >= R) return;
  const nx = dx / d;
  const ny = dy / d;
  const vn = h.vx * nx + h.vy * ny;
  const pn = (p.vx || 0) * nx + (p.vy || 0) * ny;
  const v = pn - vn; // a quina velocitat s'acosten
  if (vn < -1 && v > 0) {
    h.x = p.x + nx * R;
    h.y = p.y + ny * R;
    h.vx -= (1 + ROLL.hero) * vn * nx;
    h.vy -= (1 + ROLL.hero) * vn * ny;
    // Se'n va amb la velocitat del cop, en la direcció que uneix els dos centres
    const want = Math.max(-pn, -vn * ROLL.kick);
    shove(s, p, -nx * (want + pn), -ny * (want + pn));
    if (v > 20 && s.phase === 'flight') rebound(s, h.x - nx * h.r, h.y - ny * h.r, { v, nx, ny }, p.type, p.id);
    return;
  }
  // L'heroi és quiet o se'n va: és ella qui hi rebota
  p.x = h.x - nx * R;
  p.y = h.y - ny * R;
  if (v > 0) {
    p.vx -= (1 + ROLL.rest) * v * nx;
    p.vy -= (1 + ROLL.rest) * v * ny;
  }
}

// Una carbassa i un enemic
function bowl(s, p, e) {
  const dx = e.x - p.x;
  const dy = e.y - p.y;
  const R = p.r + e.r;
  const d = hyp(dx, dy) || 0.001;
  if (d >= R) return;
  const nx = dx / d; // de la carbassa cap a l'enemic
  const ny = dy / d;
  const pn = (p.vx || 0) * nx + (p.vy || 0) * ny;
  const en = e.vx * nx + e.vy * ny;
  const v = pn - en;
  p.x = e.x - nx * R;
  p.y = e.y - ny * R;
  if (v <= 1) return;
  const m = PROPS[p.type].roll;
  const flight = s.phase === 'flight';
  const solid = stuck(e) || !flight; // fora del vol ningú no es mou
  if (pn > ROLL.hitV && s.time - (p.hitAt || -9) > 0.1) {
    p.hitAt = s.time;
    const n = flight && s.shot ? s.shot.rebots : 0;
    emit(s, { t: 'bowl', id: p.id, to: e.id, x: p.x + nx * p.r, y: p.y + ny * p.r, nx, ny, v });
    hurt(s, e, Math.max(1, Math.round(s.hero.atk * s.mods.atkMul * mult(n, s.mods.comboStep) * ROLL.dmg)), p.type, -nx, -ny);
    wearOut(s, p);
    if (!e.alive) {
      // El tomba i segueix, com una bola de bitlles
      p.vx *= 0.92;
      p.vy *= 0.92;
      return;
    }
  } else if (!solid && -en > P.bonkV) {
    bonk(s, e, nx, ny, p.type);
    if (p.alive) wearOut(s, p);
    if (!e.alive) return;
  }
  const im = 1 / m;
  const ie = solid ? 0 : 1 / e.mass;
  const j = ((1 + ROLL.push) * v) / (im + ie);
  if (p.alive) {
    p.vx -= j * im * nx;
    p.vy -= j * im * ny;
  }
  e.vx += j * ie * nx;
  e.vy += j * ie * ny;
}

// Fa rodolar les carbasses. Diu si encara se'n mou cap
function rollers(s, dt) {
  let any = false;
  const h = s.hero;
  for (const p of s.props) {
    const d = PROPS[p.type];
    if (!d.roll || !p.alive) continue;
    if (p.vx || p.vy) {
      if (slow(p, ROLL.decel * (inMud(s, p.x, p.y) ? 3 : 1), ROLL.drag, dt) < ROLL.stop) p.vx = p.vy = 0;
      else {
        any = true;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        wheel(s, p, dt);
        const w = walls(p, ROLL.rest, s.gaps);
        if (w && w.v > 45) emit(s, { t: 'thud', id: p.id, x: p.x - w.nx * p.r, y: p.y - w.ny * p.r, nx: w.nx, ny: w.ny, v: w.v });
        for (const q of s.props) {
          if (q === p || !q.alive || rail(q)) continue;
          const o = PROPS[q.type];
          if (o.roll) {
            // Dues carbasses: s'intercanvien la velocitat
            const gap = hyp(p.x - q.x, p.y - q.y) || 0.001;
            if (gap >= p.r + q.r) continue;
            const nx = (p.x - q.x) / gap;
            const ny = (p.y - q.y) / gap;
            p.x = q.x + nx * (p.r + q.r);
            p.y = q.y + ny * (p.r + q.r);
            const v = (p.vx - (q.vx || 0)) * nx + (p.vy - (q.vy || 0)) * ny;
            if (v >= 0) continue;
            const k = v * 0.92;
            p.vx -= k * nx;
            p.vy -= k * ny;
            shove(s, q, k * nx, k * ny);
            if (-v > 45) emit(s, { t: 'thud', id: q.id, x: q.x + nx * q.r, y: q.y + ny * q.r, nx, ny, v: -v });
          } else if (o.solid) {
            const c = hitProp(p, q, ROLL.rest);
            if (!c || c.v < 45) continue;
            if (o.boom) boom(s, q);
            else if (o.hits) crack(s, q);
            else emit(s, { t: 'thud', id: p.id, x: p.x - c.nx * p.r, y: p.y - c.ny * p.r, nx: c.nx, ny: c.ny, v: c.v });
          } else if (o.breakable && hyp(p.x - q.x, p.y - q.y) < p.r + q.r) smash(s, q);
        }
        const pit = s.pits.find((o) => inPit(o, p.x, p.y, 0.85)) || (over(s.gaps, p.x, p.y) ? below(p) : null);
        if (pit) {
          p.alive = false;
          emit(s, { t: 'sink', id: p.id, type: p.type, x: p.x, y: p.y, px: pit.x, py: pit.y });
          continue;
        }
      }
    }
    for (const e of s.enemies) if (e.alive && p.alive) bowl(s, p, e);
    if (p.alive && h.hp > 0) putt(s, h, p);
    if (s.phase === 'dead') return false;
  }
  return any;
}

// On anirà a parar una carbassa picada en aquesta direcció: fins que s'atura, topa amb la paret o troba un enemic
function rollPath(s, p, nx, ny, v) {
  const a = ROLL.decel;
  const k = ROLL.drag;
  let len = v / k - (a / (k * k)) * Math.log(1 + (k * v) / a);
  if (nx) len = Math.min(len, ((nx > 0 ? RW - p.r : p.r) - p.x) / nx);
  if (ny) len = Math.min(len, ((ny > 0 ? RH - p.r : p.r) - p.y) / ny);
  let hit = 0;
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const t = (e.x - p.x) * nx + (e.y - p.y) * ny;
    const off = Math.abs((e.x - p.x) * ny - (e.y - p.y) * nx);
    const R = e.r + p.r;
    if (t <= 0 || off >= R) continue;
    const at = t - Math.sqrt(R * R - off * off);
    if (at < len) [len, hit] = [Math.max(0, at), e.id];
  }
  return { x0: p.x, y0: p.y, x1: p.x + nx * len, y1: p.y + ny * len, id: p.id, r: p.r, hit };
}

// Bolet saltador: torna el cop amb més força
function bump(s, b, p, c, kick) {
  const sp = hyp(b.vx, b.vy);
  const want = Math.min(Math.max(sp + kick * 0.5, kick * 1.6), P.v0 * 1.05);
  if (sp > 0 && want > sp) {
    b.vx *= want / sp;
    b.vy *= want / sp;
  }
  emit(s, { t: 'bump', id: p.id, x: p.x, y: p.y, nx: c.nx, ny: c.ny });
}

// Sent un rebot més. `who`: l'enemic que l'ha rebut, si n'hi ha (si és ella, el cop la fa callar)
function listen(s, who) {
  if (s.shot.free || s.shot.halt) return;
  for (const e of s.enemies.slice()) {
    if (!e.alive || e === who || e.mem.left == null || e.stun > 0) continue;
    if (e.mem.left > 0) {
      e.mem.left--;
      emit(s, { t: 'count', id: e.id, x: e.x, y: e.y, left: e.mem.left });
    } else shriek(s, e);
  }
}

// El crit de la Mandràgora: atura l'heroi en sec, sigui on sigui, i fa mal a tothom que té a prop, enemics inclosos
function shriek(s, e) {
  const h = s.hero;
  const c = ENEMIES[e.type].cry;
  e.mem.left = null;
  e.mem.hoarse = true;
  e.intent = { kind: 'rest' };
  s.shot.halt = true;
  s.shot.used = true;
  h.vx = h.vy = 0;
  emit(s, { t: 'shriek', id: e.id, x: e.x, y: e.y, r: c.r, hx: h.x, hy: h.y });
  for (const o of s.enemies.slice()) {
    const d = hyp(o.x - e.x, o.y - e.y) || 1;
    if (o !== e && o.alive && d < c.r + o.r) hurt(s, o, Math.max(1, Math.round(c.dmg * s.scale)), 'crit', (e.x - o.x) / d, (e.y - o.y) / d);
  }
  if (hyp(h.x - e.x, h.y - e.y) < c.r) damageHero(s, Math.max(1, s.hit.all), e.type, e);
}

function addRebot(s, who = null) {
  const sh = s.shot;
  sh.rebots++;
  if (sh.rebots > s.stats.best) s.stats.best = sh.rebots;
  if (s.mods.comet > 0 && sh.rebots % s.mods.comet === 0) burst(s, s.hero.x, s.hero.y, 30, s.mods.cometDmg, 'cometa');
  tug(s, who);
  listen(s, who);
}

function rebound(s, x, y, c, what, id = 0) {
  addRebot(s);
  emit(s, { t: 'bounce', x, y, nx: c.nx, ny: c.ny, v: c.v, n: s.shot.rebots, what, id });
}

// Espurna de paret: fa mal a l'enemic més proper
function zap(s) {
  const h = s.hero;
  let best = null;
  let bd = 1e9;
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const d = hyp(e.x - h.x, e.y - h.y);
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  if (!best) return;
  emit(s, { t: 'zap', x0: h.x, y0: h.y, x1: best.x, y1: best.y });
  hurt(s, best, s.mods.wallSpark, 'spark');
}

function heroVsEnemies(s, sp) {
  contacts(s, sp);
  // Qui ha de reaccionar al cop (el reflex, que salta) ho fa quan l'heroi ja ha acabat de xocar amb tothom
  for (const e of s.enemies) {
    const go = e.mem.leap || (e.mem.hop || 0) % 2;
    if (e.mem.hop) e.mem.hop = 0;
    if (!go) continue;
    e.mem.leap = 0;
    const ai = aiOf(ENEMIES[e.type].ai);
    if (e.alive && ai.after) ai.after(e, s, api);
  }
}

function contacts(s, sp) {
  const h = s.hero;
  const sh = s.shot;
  for (const e of s.enemies) {
    if (!e.alive) continue;
    const dx = h.x - e.x;
    const dy = h.y - e.y;
    const R = h.r + e.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= R * R) continue;
    const d = Math.sqrt(d2) || 0.001;
    const nx = dx / d;
    const ny = dy / d;
    const vn = h.vx * nx + h.vy * ny;
    const rel = vn - (e.vx * nx + e.vy * ny);
    if (s.time - (e.ghostAt || -9) < 0.4) continue;
    if (rel < -1 && sp > P.stopV) {
      if (spiky(e)) {
        // Punxes fora: qui el toca es fa mal, i ell ni se n'adona
        if (e.prick !== s.stats.shots) {
          e.prick = s.stats.shots;
          emit(s, { t: 'prick', id: e.id, x: h.x - nx * h.r, y: h.y - ny * h.r });
          damageHero(s, 1, e.type, e);
          if (s.phase !== 'flight') return;
        }
      } else if (s.time - e.hitAt > P.hitCd) {
        let dmg = heroDmg(s, e);
        if (glances(e, nx, ny)) {
          // De cara al mirall: el cop hi rellisca i només n'entra una part
          dmg = Math.max(1, Math.round(dmg * ENEMIES[e.type].front));
          emit(s, { t: 'glance', id: e.id, x: h.x - nx * h.r, y: h.y - ny * h.r, nx, ny });
        }
        sh.hits++;
        s.stats.hits++;
        addRebot(s, e);
        // Roent: el cop entra, però l'heroi es crema (un cop per llançament)
        const hot = scalding(e) && e.scald !== s.stats.shots;
        if (hot) e.scald = s.stats.shots;
        hurt(s, e, dmg, 'hero', nx, ny);
        if (s.leash && s.leash.id === e.id) unchain(s); // un bon cop, i deixa anar la cadena
        if (hot) {
          emit(s, { t: 'scald', id: e.id, x: h.x - nx * h.r, y: h.y - ny * h.r });
          damageHero(s, 1, e.type, e);
          if (s.phase !== 'flight') return;
        }
        if (s.mods.echo > 0 && e.alive) hurt(s, e, Math.max(1, Math.round(dmg * s.mods.echo)), 'eco', nx, ny);
        if (s.mods.splash > 0) {
          const part = Math.max(1, Math.round(dmg * s.mods.splash));
          for (const o of s.enemies) if (o !== e && o.alive && hyp(o.x - e.x, o.y - e.y) < 30 + o.r) hurt(s, o, part, 'splash');
        }
        if (!e.alive) {
          // L'enemic mor: l'heroi el travessa sense rebotar
          sh.through++;
          h.vx *= P.pierceKeep;
          h.vy *= P.pierceKeep;
          continue;
        }
        if (sh.pierce > 0) {
          // Pas de fantasma: el travessa igualment
          sh.pierce--;
          sh.through++;
          // Pols d'arna: el que travessa queda atordit, si no és massa pesant
          if (s.shot.dust && e.mass < P.stunMass) e.stun = Math.max(e.stun, 1);
          e.ghostAt = s.time;
          continue;
        }
        if (!stuck(e)) {
          const kv = (sp * P.knock * s.mods.knock) / e.mass;
          e.vx -= nx * kv;
          e.vy -= ny * kv;
        }
        e.face = nx > 0 ? 1 : -1;
      }
      if (vn < 0) {
        const rest = Math.min(1, P.hitRest + s.mods.hitRest);
        h.vx -= (1 + rest) * vn * nx;
        h.vy -= (1 + rest) * vn * ny;
      }
      h.x = e.x + nx * R;
      h.y = e.y + ny * R;
    } else if (stuck(e)) {
      h.x = e.x + nx * R;
      h.y = e.y + ny * R;
    } else {
      // Solapats sense xoc: se separen
      const push = (R - d) / 2;
      h.x += nx * push;
      h.y += ny * push;
      e.x -= nx * push;
      e.y -= ny * push;
    }
  }
}

// Escalfat pel foc de la Vetlla: el mal dels cops es multiplica per això
export const HEAT = 1.5;
export function heroDmg(s, e, rebots = s.shot.rebots, first = s.shot.first) {
  const h = s.hero;
  let d = (h.atk + (s.shot ? s.mods.streak * s.shot.kills : 0)) * s.mods.atkMul * mult(rebots, s.mods.comboStep);
  if (first) d *= s.mods.first;
  if (s.turn === 1) d *= s.mods.opener;
  if (e.stun > 0) d *= s.mods.stunBonus;
  if (s.shot && s.shot.heat) d *= HEAT;
  if (h.bare) d *= HEROES[h.type].bare.dmg;
  if (h.hp <= 2) d *= s.mods.lastStand;
  if (s.shot) s.shot.first = false;
  d *= ENEMIES[e.type].armor || 1;
  if (closed(e)) d *= ENEMIES[e.type].shut;
  if (e.trait === 'blindat') d *= TRAITS.blindat.armor;
  d = Math.max(1, Math.round(d));
  // Ganivet de rematar: si el cop el deixa gairebé mort, el mata (els guardians no)
  if (s.mods.execute > 0 && !e.boss && !ENEMIES[e.type].link && e.hp - d <= e.maxHp * s.mods.execute) d = Math.max(d, e.hp);
  return d;
}

// Tancat: el cucut, dins de casa; el Gran Rellotge, mentre no li aturen els contrapesos. Gairebé no rep mal
export function closed(e) {
  return !!ENEMIES[e.type].shut && !e.open && e.stun <= 0 && !e.mem.out;
}

// Té les punxes fora ara mateix?
export function spiky(e) {
  return !!e.mem.spikes && e.stun <= 0 && e.alive;
}

// Està roent ara mateix? Qui el toca li fa mal igualment, però es crema
export function scalding(e) {
  return !!e.mem.hot && e.stun <= 0 && e.alive;
}

// Miralls: `mirrored(e)` diu si el porta alçat i `glances(e, nx, ny)` si un cop li ve de cara (viuen a ai.js)
export { mirrored, glances };

// On aniria a parar un enemic si saltés al punt emmirallat de l'altra banda de la sala; null si és massa a prop
// de l'eix (no es mouria gairebé gens) o si allà no hi ha lloc
export function mirrorSpot(s, e) {
  if (Math.abs(e.x - RW / 2) < 16 || !free(s, e, RW - e.x, e.y)) return null;
  return [RW - e.x, e.y];
}

function enemyPairs(s) {
  const L = s.enemies;
  for (let i = 0; i < L.length; i++) {
    const a = L[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < L.length; j++) {
      const b = L[j];
      if (!b.alive || !a.alive) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const R = a.r + b.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= R * R) continue;
      const d = Math.sqrt(d2) || 0.001;
      const nx = dx / d;
      const ny = dy / d;
      const ia = 1 / a.mass;
      const ib = 1 / b.mass;
      const over = R - d;
      a.x += nx * over * (ia / (ia + ib));
      a.y += ny * over * (ia / (ia + ib));
      b.x -= nx * over * (ib / (ia + ib));
      b.y -= ny * over * (ib / (ia + ib));
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel >= 0) continue;
      if (-rel > P.bonkV && (gulp(s, a, b) || gulp(s, b, a))) continue;
      const jimp = (-(1 + 0.6) * rel) / (ia + ib);
      a.vx += jimp * ia * nx;
      a.vy += jimp * ia * ny;
      b.vx -= jimp * ib * nx;
      b.vy -= jimp * ib * ny;
      if (-rel > P.bonkV) {
        bonk(s, a, -nx, -ny, 'enemy');
        bonk(s, b, nx, ny, 'enemy');
      }
    }
  }
}

// La Flor s'empassa un llotet que li estampen: se li ennuega i queda atordida
function gulp(s, big, small) {
  if (ENEMIES[big.type].eats !== small.type || big.open || big.ward || !big.alive || !small.alive) return false;
  emit(s, { t: 'gulp', id: big.id, what: small.id, x: small.x, y: small.y });
  kill(s, small, 'bonk');
  stagger(s, big, 'gulp');
  return true;
}

// Els orbes: quan l'heroi és quiet, piquen qui té a prop (en aturar-se i quan els enemics s'han mogut)
export const ORB_R = 34;
function orbit(s) {
  const h = s.hero;
  if (!(s.mods.orbs > 0) || h.hp <= 0) return;
  const near = s.enemies.filter((e) => e.alive && hyp(e.x - h.x, e.y - h.y) < ORB_R + e.r);
  if (!near.length) return;
  emit(s, { t: 'orbs', x: h.x, y: h.y, to: near.map((e) => [e.x, e.y]) });
  for (const e of near) {
    const d = hyp(e.x - h.x, e.y - h.y) || 1;
    hurt(s, e, s.mods.orbDmg, 'orbes', (e.x - h.x) / d, (e.y - h.y) / d);
  }
}

function endFlight(s) {
  const sh = s.shot;
  // La protecció del canvi de fase només dura el llançament en què passa
  for (const e of s.enemies) e.ward = false;
  // Aturat a la mateixa vora, s'hi aguanta: només cau qui hi va volant
  if (over(s.gaps, s.hero.x, s.hero.y)) s.hero.x = s.hero.x < RW / 2 ? EDGE + 0.5 : RW - EDGE - 0.5;
  emit(s, { t: 'land', x: s.hero.x, y: s.hero.y, rebots: sh.rebots, hits: sh.hits, dmg: sh.dmg, kills: sh.kills, through: sh.through });
  if (s.leash) unchain(s);
  if (!sh.free) {
    orbit(s);
    march(s);
  }
  sweep(s);
  if (!s.enemies.length && !coming(s)) {
    const first = !s.cleared;
    s.cleared = true;
    s.phase = 'clear';
    wear(s, 'net');
    unlock(s);
    if (first) {
      heal(s, s.mods.healClear);
      emit(s, { t: 'clear', kind: s.kind });
    }
    return;
  }
  if (!sh.free && sh.kills >= (s.horde ? RITME.horde : RITME.rush)) {
    // Embranzida: qui en tomba uns quants d'una tirada torna a llançar abans que els altres es moguin
    s.rushes++;
    s.phase = 'aim';
    emit(s, { t: 'rush', n: s.rushes, kills: sh.kills, x: s.hero.x, y: s.hero.y });
    return;
  }
  s.rushes = 0;
  if (s.extra > 0) {
    // Segon vol: aquest llançament no gasta torn
    s.extra--;
    s.phase = 'aim';
    emit(s, { t: 'extra' });
    return;
  }
  // Torn dels enemics: primer canvien les reixes, després els perills del terra i, a l'últim, cada atac anunciat
  s.phase = 'enemy';
  const acts = [];
  let t = swap(s) ? 0.5 : RITME.wait;
  if (s.phase === 'dead') return;
  if (sh.bell && answer(s, sh.bell)) t = 0.55;
  for (const e of s.enemies) {
    if (e.stun > 0 || !e.intent || !(e.intent.zones || e.intent.act)) continue;
    acts.push({ t, id: e.id });
    t += RITME.gap;
  }
  s.ep = { t: 0, stage: 0, i: 0, acts, end: t + RITME.tail };
  for (const hz of s.hazards) {
    if (hz.fresh) {
      // Acabat d'encendre en aquest mateix llançament: encara no crema
      hz.fresh = false;
      continue;
    }
    if (!armed(s, hz)) continue;
    if (hz.perm && !hz.turn) emit(s, { t: 'trap', kind: hz.kind, x: hz.x, y: hz.y, r: hz.r });
    if (hz.dmg && !(hz.perm && s.mods.soles) && inZone(hz, s.hero.x, s.hero.y)) {
      emit(s, { t: 'burn', x: s.hero.x, y: s.hero.y, kind: hz.kind });
      damageHero(s, hz.dmg, hz.kind);
    }
    if (!hz.hurts) continue;
    for (const e of s.enemies.slice()) {
      if (!e.alive || e.fly || (hz.hot && ENEMIES[e.type].hot) || !inZone(hz, e.x, e.y)) continue;
      hurt(s, e, Math.round(hz.hurts * s.scale), hz.kind);
    }
  }
}

function sweep(s) {
  s.enemies = s.enemies.filter((e) => e.alive);
  s.props = s.props.filter((p) => p.alive);
}

// ---------- Torn dels enemics ----------

function stepEnemy(s, dt) {
  const ep = s.ep;
  ep.t += dt;
  const rolling = rollers(s, dt); // les que algú ha empès en atacar
  if (ep.stage === 0) {
    while (ep.i < ep.acts.length && ep.acts[ep.i].t <= ep.t) {
      const e = s.enemies.find((q) => q.id === ep.acts[ep.i].id);
      ep.i++;
      if (e && e.alive) resolve(s, e);
      if (s.phase !== 'enemy') return;
    }
    if (ep.i >= ep.acts.length && ep.t >= ep.end && !rolling) {
      ep.stage = 1;
      ep.t = 0;
      moves(s);
    }
  } else if (ep.t >= RITME.move && !rolling) {
    soak(s);
    // Si li han tombat l'armadura, la torna a portar
    if (s.hero.bare && !suitOf(s)) wear(s, 'cau');
    planAll(s);
    for (let i = s.hazards.length - 1; i >= 0; i--) if (!s.hazards[i].perm && --s.hazards[i].turns <= 0) s.hazards.splice(i, 1);
    // Els fanals encesos es van consumint
    for (const p of s.props) {
      if (!(p.lit > 0)) continue;
      if (p.lit > 1) p.lit--;
      else snuff(s, p.id);
    }
    orbit(s);
    sweep(s);
    s.ep = null;
    s.turn++;
    if (!s.enemies.length && !coming(s)) {
      s.cleared = true;
      s.phase = 'clear';
      wear(s, 'net');
      unlock(s);
      heal(s, s.mods.healClear);
      emit(s, { t: 'clear', kind: s.kind });
    } else {
      s.phase = 'aim';
      emit(s, { t: 'turn', n: s.turn });
    }
  }
}

function resolve(s, e) {
  const it = e.intent;
  const h = s.hero;
  const zones = (it.zones || []).map((z) => live(s, e, z));
  // `walks`: la zona només diu fins on arriba; el cop ve després, allà on s'aturi (vegeu `again`)
  const hit = !it.walks && zones.some((z) => inZone(z, h.x, h.y));
  if (h.x !== e.x) e.face = h.x > e.x ? 1 : -1;
  emit(s, { t: 'strike', id: e.id, kind: it.kind, hit, zones, x: e.x, y: e.y });
  const ai = aiOf(ENEMIES[e.type].ai);
  if (it.kind === 'shift') reinforce(e, s, api);
  else if (ai.strike) ai.strike(e, s, api, hit, zones);
  if (hit) damageHero(s, it.dmg || 1, e.type, e);
  const p = suitOf(s);
  if (p && !it.walks && zones.some((z) => inZone(z, p.x, p.y))) clank(s, p, e);
}

// Aquest enemic encara no ha acabat: d'aquí a una estona fa un altre atac (el que acaba de posar a `intent`)
function again(s, e, wait) {
  const ep = s.ep;
  const t = ep.t + wait;
  let i = ep.i;
  while (i < ep.acts.length && ep.acts[i].t <= t) i++;
  ep.acts.splice(i, 0, { t, id: e.id });
  ep.end = Math.max(ep.end, t + 0.2);
}

function moves(s) {
  if (s.leash && s.leash.pull) haul(s);
  for (const e of s.enemies) {
    if (!e.alive) continue;
    if (e.stun > 0) {
      e.stun--;
      if (e.stun === 0) emit(s, { t: 'wake', id: e.id });
      continue;
    }
    const ai = aiOf(ENEMIES[e.type].ai);
    if (!ai.move) continue;
    const x0 = e.x;
    const y0 = e.y;
    // Un campió ràpid es mou dos cops
    let moved = false;
    for (let k = e.trait === 'rapid' ? 2 : 1; k > 0; k--) {
      const m = fooled(s, () => ai.move(e, s, api));
      if (!m) continue;
      e.x = m[0];
      e.y = m[1];
      moved = true;
    }
    if (!moved) continue;
    if (Math.abs(e.x - x0) > 0.5) e.face = e.x > x0 ? 1 : -1;
    emit(s, { t: 'move', id: e.id, x0, y0, x1: e.x, y1: e.y, fly: e.fly });
  }
}

// Atacs més amples a les zones fondes: creixen els cercles, la vora de fora dels anells i el gruix de les franges
function widen(z, k) {
  if (z.swing) z.swing *= k;
  if (z.shape === 'circle') z.r *= k;
  else if (z.shape === 'ring') z.r1 *= k;
  else if (z.shape === 'band' && z.hw < 60) z.hw *= k;
}

// ---------- Onades (la Vetlla) ----------
// `s.horde`: els que falten per arribar (`left`), quants n'arriben per torn (`n`), quants n'hi pot haver alhora (`cap`)
// i els llocs ja anunciats a terra (`marks`), on surten el torn següent.

// Lloc lliure per a un que arriba: lluny de l'heroi i, si pot ser, a la vora de la sala
function berth(s, r, far) {
  const h = s.hero;
  for (let k = 0; k < 40; k++) {
    const edge = rand(s) < 0.75;
    const side = Math.floor(rand(s) * 3);
    const x = edge && side < 2 ? (side ? RW - r - 5 : r + 5) : r + 6 + rand(s) * (RW - 2 * r - 12);
    const y = edge && side === 2 ? r + 6 : r + 6 + rand(s) * (RH - 2 * r - 12);
    if (hyp(x - h.x, y - h.y) < far * (k < 30 ? 1 : 0.6)) continue;
    if ((s.horde.marks || []).some((m) => hyp(x - m.x, y - m.y) < r + 12)) continue;
    if (free(s, { r, fly: false, hot: false }, x, y)) return [Math.round(x), Math.round(y)];
  }
  return null;
}
function turnUp(s, far, mark = null) {
  const o = mark || s.horde.left[0];
  const at = mark ? spot(s, { ...ENEMIES[o.type], x: o.x, y: o.y }, o.x, o.y) || berth(s, ENEMIES[o.type].r, 40) : berth(s, ENEMIES[o.type].r, far);
  if (!at) return false;
  if (!mark) s.horde.left.shift();
  const e = spawn(s, o.type, at[0], at[1], { hp: o.hp, trait: o.trait });
  // Només els primers de cada hora porten or: si no, la nit seria una mina
  e.poor = !!mark;
  return true;
}
// En acabar el torn dels enemics: surten els anunciats i s'anuncien els següents
function tide(s) {
  const w = s.horde;
  if (!w) return;
  const come = w.marks;
  w.marks = [];
  for (const m of come) if (!turnUp(s, 40, m)) w.left.unshift(m);
  const alive = s.enemies.filter((e) => e.alive).length;
  // Si en queden pocs, els que falten s'afanyen
  let n = Math.min(w.n + (alive <= 2 ? 2 : 0), w.cap - alive, w.left.length);
  while (n-- > 0) {
    const o = w.left[0];
    const at = berth(s, ENEMIES[o.type].r, 46);
    if (!at) break;
    w.left.shift();
    w.marks.push({ ...o, x: at[0], y: at[1] });
    emit(s, { t: 'omen', x: at[0], y: at[1] });
  }
}
// Encara n'ha de venir algun?
const coming = (s) => !!s.horde && s.horde.left.length + s.horde.marks.length > 0;

function planAll(s) {
  tide(s);
  backup(s, api);
  for (const e of s.enemies) {
    if (!e.alive) continue;
    e.ward = false;
    e.intent = fooled(s, () => aiOf(ENEMIES[e.type].ai).plan(e, s, api));
    // Zones fondes: cap cop treu menys de `hit` mig cors (els grossos i els campions, `hit.big`; la resta, `hit.all`)
    if (e.intent.dmg) e.intent.dmg = Math.max(e.intent.dmg, ENEMIES[e.type].elite || e.trait ? s.hit.big : s.hit.all);
    if (s.hit.wide !== 1) for (const z of e.intent.zones || []) widen(z, s.hit.wide);
    e.open = e.intent.kind === 'open';
    if (!e.open) for (const p of s.props) if (p.alive && p.held === e.id) smash(s, p);
    const tx = fooled(s, () => s.hero.x); // cap on mira: l'heroi o l'armadura plantada
    if (tx !== e.x) e.face = tx > e.x ? 1 : -1;
  }
}

// Lloc lliure per a un enemic
export function free(s, e, x, y) {
  if (x < e.r + 1 || x > RW - e.r - 1 || y < e.r + 1 || y > RH - e.r - 1) return false;
  if (hyp(x - s.hero.x, y - s.hero.y) < e.r + s.hero.r + 2) return false;
  if (s.me && hyp(x - s.me.x, y - s.me.y) < e.r + s.me.r + 2) return false;
  for (const o of s.enemies) if (o !== e && o.alive && hyp(x - o.x, y - o.y) < e.r + o.r + 1.5) return false;
  if (e.fly) return true;
  for (const p of s.props) {
    if (!p.alive || !touches(p, x, y, e.r + 1)) continue;
    // Els lleugers no s'aturen mai damunt d'un rail; els pesants el trepitgen sense mirar
    if (rail(p) && !p.held && (e.boss || e.mass >= P.stunMass)) continue;
    return false;
  }
  for (const pit of s.pits) if (inPit(pit, x, y, 1 + (e.r + 2) / Math.min(pit.rx, pit.ry))) return false;
  for (const hz of s.hazards) if (hz.perm && !(hz.hot && e.hot) && hyp(x - hz.x, y - hz.y) < hz.r + e.r * 0.5) return false;
  return true;
}

// Va cap al destí i, si està ocupat, s'atura abans
function spot(s, e, tx, ty) {
  const top = reach(s, e, tx, ty);
  for (let k = 1; k > 0.12; k -= 0.11) {
    const x = e.x + (tx - e.x) * k * top;
    const y = e.y + (ty - e.y) * k * top;
    if (free(s, e, x, y)) return [x, y];
  }
  return null;
}
// Fins on hi pot anar de dret (de 0 a 1): les reixes alçades li tallen el pas, si no vola
function reach(s, e, tx, ty) {
  let k = 1;
  if (!e.fly) for (const p of s.props) if (p.alive && PROPS[p.type].gate && !rail(p)) k = Math.min(k, crosses(e.x, e.y, tx, ty, p, e.r) ?? 1);
  return k;
}
// El primer rail abaixat que trepitjarà anant-hi: { p, x, y, k }, amb el punt on hi queda al damunt; null si no en trepitja cap
function treads(s, e, tx, ty) {
  let top = null;
  for (const p of s.props) {
    if (!p.alive || !PROPS[p.type].gate || !rail(p) || p.held) continue;
    const k = crosses(e.x, e.y, tx, ty, p, 3);
    if (k == null || (top && k >= top.k)) continue;
    const x = e.x + (tx - e.x) * k;
    const y = e.y + (ty - e.y) * k;
    const c = (v, m, r) => Math.max(m - r, Math.min(m + r, v));
    top = { p, k, x: p.hw > p.hh ? c(x, p.x, p.hw - 3) : p.x, y: p.hw > p.hh ? p.y : c(y, p.y, p.hh - 3) };
  }
  return top;
}
// On és l'heroi per als enemics: ell o, si l'ha deixat plantada, la seva armadura
const prey = (s) => fooled(s, () => ({ x: s.hero.x, y: s.hero.y, r: s.hero.r }));

const api = { rand, randInt, spot, free, mirrorSpot, spawn, damageHero, emit, hazard, heal, mend, burst, kill, lamps, snuff, raise, stagger, smash, blow, plough, sprout, prop: dropProp, fall, gap, hole, hung, chain, again, gate, reach, treads, prey, inZone, GAP, RW, RH };
// Per on caurà un enemic en acabar l'envestida que anuncia: { side, y }, o null (per pintar-ho i per als bots)
export const dropping = (s, e) => dropOf(e, s, api);

// ---------- Bucle ----------

export function step(s, dt = DT) {
  s.time += dt;
  s.stats.real += dt / pressa(s);
  if (s.phase === 'flight') stepFlight(s, dt);
  else if (s.phase === 'enemy') stepEnemy(s, dt);
}

// Avança fins que torni a tocar al jugador (per a bots i proves)
export function settle(s, max = 240 * 30) {
  let n = 0;
  while ((s.phase === 'flight' || s.phase === 'enemy') && n++ < max) step(s, DT);
  return s;
}

export function clone(s) {
  const ev = s.events;
  s.events = [];
  const c = typeof structuredClone === 'function' ? structuredClone(s) : JSON.parse(JSON.stringify(s)); // navegadors d'abans del 2022
  s.events = ev;
  c.rec = false;
  return c;
}

// ---------- Previsió de la trajectòria ----------

export function preview(s, ang, power, maxLen = 150 + s.mods.aim * 70, maxBounces = 2 + s.mods.aim) {
  const h = s.hero;
  const p = Math.max(P.minPower, Math.min(1, power));
  const b = { x: h.x, y: h.y, vx: Math.cos(ang) * P.v0 * h.speed * p, vy: Math.sin(ang) * P.v0 * h.speed * p, r: h.r };
  const first = !s.shot || s.phase !== 'flight';
  const pts = [[b.x, b.y]];
  let len = 0;
  let bounces = 0;
  let beats = 0; // els que estiren els fils de les Titelles
  let hit = null;
  const thru = []; // els que travessarà pel camí
  let pass = first ? s.mods.pierce : s.shot.pierce;
  let stopped = false;
  let heat = false; // ha tocat el foc pel camí?
  const kindled = []; // fanals que aquest llançament encendrà pel camí
  const by = holder(s);
  let tugged = -9; // quan ha tibat la cadena per últim cop
  const rolls = []; // carbasses que picarà, i cap on aniran
  for (let i = 0; i < 1400; i++) {
    const sp = slow(b, P.decel * s.mods.decel * (inMud(s, b.x, b.y) ? P.mud : 1), P.drag, DT);
    if (sp < P.stopV) {
      stopped = true;
      break;
    }
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    if (wheel(s, b, DT) && i % 3 === 0) pts.push([b.x, b.y, 1]); // 1: hi gira, no hi rebota
    len += sp * DT;
    if (webAt(s, b)) {
      stopped = true;
      break;
    }
    if (s.cleared && b.y < b.r && b.vy < 0) {
      const d = s.doors.find((o) => Math.abs(b.x - o.x) < o.w / 2 - 1.5);
      if (d) {
        hit = { x: b.x, y: b.y, door: d.id };
        break;
      }
    }
    const w = walls(b, P.wallRest, s.gaps);
    if (w) {
      pts.push([b.x, b.y]);
      bounces++;
      if (w.v > 20) beats++;
    }
    const tug = by && tether(by, s.leash.len, b);
    if (tug) {
      pts.push([b.x, b.y, 1]);
      if (tug.v > CHAIN.v && (i - tugged) * DT > CHAIN.gap) {
        pts[pts.length - 1].pop();
        tugged = i;
        bounces++;
        beats++;
      }
    }
    for (const q of s.props) {
      if (!q.alive || rail(q)) continue;
      const d = PROPS[q.type];
      if (!d.solid || d.suit) continue;
      if (d.roll && rolls.some((o) => o.id === q.id)) continue; // ja no hi serà
      const c = hitProp(b, q, d.roll ? ROLL.hero : P.wallRest);
      if (!c) continue;
      if (d.roll && c.v > 1) rolls.push(rollPath(s, q, -c.nx, -c.ny, c.v * ROLL.kick));
      if (d.boom) hit = { x: b.x, y: b.y, prop: q.id, tx: q.x, ty: q.y, tr: q.r };
      else if (d.thorn && !s.cleared) hit = { x: b.x, y: b.y, prop: q.id, tx: q.x, ty: q.y, tr: q.r, bad: true };
      else {
        if (d.lamp && c.v > 20) kindled.push(q);
        if (d.heat && c.v > 20) heat = true;
        if (d.bump && c.v > 20) {
          const sp2 = hyp(b.vx, b.vy);
          const want = Math.min(Math.max(sp2 + d.bump * 0.5, d.bump * 1.6), P.v0 * 1.05);
          if (sp2 > 0 && want > sp2) {
            b.vx *= want / sp2;
            b.vy *= want / sp2;
          }
        }
        pts.push([b.x, b.y]);
        bounces++;
        if (c.v > 20) beats++;
      }
    }
    if (!hit) {
      for (const e of s.enemies) {
        if (!e.alive || thru.some((o) => o.id === e.id)) continue;
        const [ex, ey] = markOf(e, beats);
        const d = hyp(b.x - ex, b.y - ey) || 0.001;
        if (d < b.r + e.r) {
          const raw = Math.round(heroDmg({ hero: h, mods: s.mods, shot: null, turn: s.turn }, e, bounces + thru.length + s.mods.comboStart + (s.carry || 0), first && !thru.length) * (heat ? HEAT : 1));
          // De cara al mirall només n'entra una part
          const glance = glances(e, (b.x - ex) / d, (b.y - ey) / d);
          const dmg = shielded(s, e, glance ? Math.max(1, Math.round(raw * ENEMIES[e.type].front)) : raw, kindled);
          hit = { x: b.x, y: b.y, id: e.id, tx: ex, ty: ey, tr: e.r, dmg, kill: dmg >= e.hp, bad: spiky(e), armor: !!ENEMIES[e.type].armor || dmg < raw || e.trait === 'blindat' || closed(e) || glance, glance };
          if (pass > 0 && !hit.bad) {
            // El travessa: la guia continua fins al següent
            if (!hit.kill) pass--;
            thru.push(hit);
            hit = null;
            continue;
          }
          break;
        }
      }
    }
    if (!hit && (s.pits.some((pit) => inPit(pit, b.x, b.y, 0.92)) || over(s.gaps, b.x, b.y))) hit = { x: b.x, y: b.y, pit: true };
    if (hit || len > maxLen || bounces > maxBounces) break;
  }
  pts.push([b.x, b.y]);
  // S'aturaria damunt d'un rail que pujarà?
  const snap = stopped && !s.cleared && s.props.some((p) => p.alive && PROPS[p.type].gate && !p.up && touches(p, b.x, b.y, b.r * GATE.wide));
  return { pts, hit, thru, stopped, bounces, beats, rolls, snap };
}
