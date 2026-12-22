// sim.js — simulació pura del combat (sense DOM). L'estat només conté dades:
// es pot clonar amb structuredClone, desar en JSON i executar fora del navegador.
import { RW, RH } from './scene.js';
import { ENEMIES, PROPS, HEROES } from './data.js';
import { aiOf } from './ai.js';

export const DT = 1 / 240;

export const P = {
  v0: 430, // velocitat de llançament a màxima potència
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

const hyp = Math.hypot;

export function mult(rebots) {
  return 1 + P.comboStep * Math.min(rebots, P.comboCap);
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
  const s = {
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
      r: base.r,
      hp: hs.hp ?? base.hp,
      maxHp: hs.maxHp ?? base.hp,
      atk: hs.atk ?? base.atk,
      speed: hs.speed ?? base.speed,
      braking: false,
      face: 1,
    },
    enemies: [],
    props: [],
    pits: (spec.pits || []).map((p) => ({ ...p })),
    hazards: [],
    timers: [],
    shot: null,
    ep: null,
    gold: 0,
    nid: 1,
    stats: { shots: 0, hits: 0, kills: 0, best: 0, hurt: 0 },
  };
  for (const p of spec.props || []) addProp(s, p.type, p.x, p.y);
  for (const e of spec.enemies || []) spawn(s, e.type, e.x, e.y, e);
  planAll(s);
  if (!s.enemies.length) s.phase = 'clear';
  return s;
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
    hp: o.hp ?? d.hp,
    maxHp: o.hp ?? d.hp,
    fly: !!d.fly,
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
  s.props.push({ id: s.nid++, type, x, y, r: d.r, alive: true });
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
  s.shot = { x0: h.x, y0: h.y, rebots: 0, hits: 0, dmg: 0, kills: 0, braked: false, t: 0, free: s.phase === 'clear' };
  s.stats.shots++;
  s.phase = 'flight';
  emit(s, { t: 'launch', power: p, ang });
  return true;
}

export function brake(s) {
  if (s.phase !== 'flight' || s.hero.braking) return false;
  s.hero.braking = true;
  s.shot.braked = true;
  emit(s, { t: 'brake', x: s.hero.x, y: s.hero.y });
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

function walls(b, rest) {
  let v = 0;
  let nx = 0;
  let ny = 0;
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

export function inPit(pit, x, y, k = 1) {
  const dx = (x - pit.x) / (pit.rx * k);
  const dy = (y - pit.y) / (pit.ry * k);
  return dx * dx + dy * dy < 1;
}

function inMud(s, x, y) {
  for (const hz of s.hazards) if (hz.slow && hyp(x - hz.x, y - hz.y) < hz.r) return true;
  return false;
}

function hazard(s, hz) {
  s.hazards.push(hz);
  emit(s, { t: 'hazard', kind: hz.kind, x: hz.x, y: hz.y, r: hz.r });
}

export function zoneAbs(e, z) {
  return z.follow ? { ...z, x: z.x + e.x, y: z.y + e.y } : z;
}

export function inZone(z, x, y) {
  if (z.shape === 'circle') return hyp(x - z.x, y - z.y) < z.r;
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

// Zones de perill actives (coordenades absolutes), per pintar-les i per als bots.
export function threats(s) {
  const out = [];
  for (const e of s.enemies) {
    if (!e.alive || !e.intent || e.stun > 0) continue;
    for (const z of e.intent.zones || []) out.push({ ...zoneAbs(e, z), id: e.id, kind: e.intent.kind, dmg: e.intent.dmg || 1 });
  }
  for (const hz of s.hazards) if (hz.dmg) out.push({ ...hz, id: -1, kind: hz.kind });
  return out;
}

export function danger(s, x, y) {
  let d = 0;
  for (const z of threats(s)) if (inZone(z, x, y)) d += z.dmg;
  return d;
}

// ---------- Mal i morts ----------

function hurt(s, e, dmg, src, nx = 0, ny = 0) {
  if (!e.alive) return;
  e.hp -= dmg;
  e.hitAt = s.time;
  if (s.shot) s.shot.dmg += dmg;
  emit(s, { t: 'hit', id: e.id, x: e.x, y: e.y, dmg, src, nx, ny, n: s.shot ? s.shot.rebots : 0, dead: e.hp <= 0 });
  if (e.hp <= 0) kill(s, e, src);
}

function reward(s, e) {
  const d = ENEMIES[e.type];
  const g = randInt(s, d.gold[0], d.gold[1]);
  s.gold += g;
  s.stats.kills++;
  if (s.shot) s.shot.kills++;
  return g;
}

function kill(s, e, src) {
  e.alive = false;
  e.vx = e.vy = 0;
  const g = reward(s, e);
  emit(s, { t: 'kill', id: e.id, type: e.type, x: e.x, y: e.y, gold: g, src, face: e.face });
  const ai = aiOf(ENEMIES[e.type].ai);
  if (ai.death) ai.death(e, s, api);
}

function fall(s, e, pit) {
  e.alive = false;
  e.vx = e.vy = 0;
  const g = reward(s, e);
  emit(s, { t: 'fall', id: e.id, type: e.type, x: e.x, y: e.y, px: pit.x, py: pit.y, gold: g, face: e.face });
}

function bonk(s, e, nx, ny, what) {
  if (s.time - e.bonkAt < 0.15) return;
  e.bonkAt = s.time;
  if (e.mass < P.stunMass) e.stun = Math.max(e.stun, 1);
  emit(s, { t: 'bonk', id: e.id, x: e.x - nx * e.r, y: e.y - ny * e.r, nx, ny, what, stun: e.stun > 0 });
  hurt(s, e, Math.max(1, Math.round(s.hero.atk * P.bonkDmg)), 'bonk', nx, ny);
}

function smash(s, p) {
  if (!p.alive) return;
  p.alive = false;
  const d = PROPS[p.type];
  const g = d.gold ? randInt(s, d.gold[0], d.gold[1]) : 0;
  s.gold += g;
  emit(s, { t: 'smash', id: p.id, type: p.type, x: p.x, y: p.y, gold: g });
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
      hurt(s, e, b.dmg, 'boom', -nx, -ny);
    }
  }
  for (const q of s.props) {
    if (!q.alive || q === p) continue;
    if (hyp(q.x - p.x, q.y - p.y) > b.r + q.r) continue;
    const d = PROPS[q.type];
    if (d.boom) s.timers.push({ t: s.time + 0.1, k: 'boom', id: q.id });
    else if (d.breakable) smash(s, q);
  }
}

function damageHero(s, dmg, src) {
  const h = s.hero;
  if (h.hp <= 0) return;
  h.hp = Math.max(0, h.hp - dmg);
  s.stats.hurt += dmg;
  emit(s, { t: 'hurt', dmg, hp: h.hp, src, x: h.x, y: h.y });
  if (h.hp <= 0) {
    s.phase = 'dead';
    emit(s, { t: 'dead' });
  }
}

// ---------- Vol ----------

function stepFlight(s, dt) {
  const h = s.hero;
  const sh = s.shot;
  sh.t += dt;
  for (let i = s.timers.length - 1; i >= 0; i--) {
    if (s.timers[i].t > s.time) continue;
    const tm = s.timers.splice(i, 1)[0];
    if (tm.k === 'boom') {
      const p = s.props.find((q) => q.id === tm.id);
      if (p) boom(s, p);
    }
  }

  const sp = slow(h, h.braking ? P.brake : P.decel * (inMud(s, h.x, h.y) ? P.mud : 1), P.drag, dt);
  if (sp > 0) {
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    const w = walls(h, P.wallRest);
    if (w && w.v > 20) rebound(s, h.x - w.nx * h.r, h.y - w.ny * h.r, w, 'wall');
    for (const p of s.props) {
      if (!p.alive) continue;
      const d = PROPS[p.type];
      if (d.solid) {
        const c = bounceOff(h, p.x, p.y, p.r, P.wallRest);
        if (!c) continue;
        if (d.boom) {
          // El cristall esclata i empeny l'heroi
          h.vx += c.nx * 90;
          h.vy += c.ny * 90;
          sh.rebots++;
          boom(s, p);
        } else if (c.v > 20) rebound(s, p.x + c.nx * p.r, p.y + c.ny * p.r, c, p.type);
      } else if (d.breakable && hyp(h.x - p.x, h.y - p.y) < h.r + p.r) smash(s, p);
    }
  }
  heroVsEnemies(s, sp);
  if (sp > 0 && s.phase === 'flight') {
    for (const pit of s.pits) {
      if (inPit(pit, h.x, h.y, 0.92)) {
        emit(s, { t: 'heroFall', x: h.x, y: h.y, px: pit.x, py: pit.y });
        h.x = sh.x0;
        h.y = sh.y0;
        h.vx = h.vy = 0;
        damageHero(s, 1, 'pit');
        break;
      }
    }
  }
  if (s.phase !== 'flight') return;

  let moving = false;
  for (const e of s.enemies) {
    if (!e.alive || (!e.vx && !e.vy)) continue;
    const esp = slow(e, P.eDecel, P.eDrag, dt);
    if (esp < P.eStop) {
      e.vx = e.vy = 0;
      continue;
    }
    moving = true;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    const w = walls(e, P.eRest);
    if (w && w.v > P.bonkV) bonk(s, e, w.nx, w.ny, 'wall');
    if (!e.alive || e.fly) continue;
    for (const p of s.props) {
      if (!p.alive) continue;
      const d = PROPS[p.type];
      if (d.solid) {
        const c = bounceOff(e, p.x, p.y, p.r, P.eRest);
        if (c && c.v > P.bonkV) {
          if (d.boom) boom(s, p);
          else bonk(s, e, c.nx, c.ny, p.type);
        }
      } else if (d.breakable && hyp(e.x - p.x, e.y - p.y) < e.r + p.r) smash(s, p);
      if (!e.alive) break;
    }
    if (!e.alive) continue;
    for (const pit of s.pits) {
      if (inPit(pit, e.x, e.y, 0.85)) {
        fall(s, e, pit);
        break;
      }
    }
  }
  if (moving) enemyPairs(s);

  if (hyp(h.vx, h.vy) < P.stopV && !moving && !s.timers.length) {
    h.vx = h.vy = 0;
    endFlight(s);
  }
}

function rebound(s, x, y, c, what) {
  s.shot.rebots++;
  emit(s, { t: 'bounce', x, y, nx: c.nx, ny: c.ny, v: c.v, n: s.shot.rebots, what });
}

function heroVsEnemies(s, sp) {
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
    if (rel < -1 && sp > P.stopV) {
      if (s.time - e.hitAt > P.hitCd) {
        const dmg = Math.max(1, Math.round(h.atk * mult(sh.rebots)));
        sh.hits++;
        sh.rebots++;
        s.stats.hits++;
        if (sh.rebots > s.stats.best) s.stats.best = sh.rebots;
        hurt(s, e, dmg, 'hero', nx, ny);
        if (!e.alive) {
          // L'enemic mor: l'heroi el travessa sense rebotar
          h.vx *= P.pierceKeep;
          h.vy *= P.pierceKeep;
          continue;
        }
        const kv = (sp * P.knock) / e.mass;
        e.vx -= nx * kv;
        e.vy -= ny * kv;
        e.face = nx > 0 ? 1 : -1;
      }
      if (vn < 0) {
        h.vx -= (1 + P.hitRest) * vn * nx;
        h.vy -= (1 + P.hitRest) * vn * ny;
      }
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

function endFlight(s) {
  const sh = s.shot;
  emit(s, { t: 'land', x: s.hero.x, y: s.hero.y, rebots: sh.rebots, hits: sh.hits, dmg: sh.dmg, kills: sh.kills });
  sweep(s);
  if (!s.enemies.length) {
    const first = !s.cleared;
    s.cleared = true;
    s.phase = 'clear';
    if (first) emit(s, { t: 'clear' });
    return;
  }
  // Torn dels enemics: primer els perills del terra, després cada atac anunciat
  s.phase = 'enemy';
  const acts = [];
  let t = 0.22;
  for (const e of s.enemies) {
    if (e.stun > 0 || !e.intent || e.intent.kind === 'rest') continue;
    acts.push({ t, id: e.id });
    t += 0.13;
  }
  s.ep = { t: 0, stage: 0, i: 0, acts, end: t + 0.2 };
  for (const hz of s.hazards) {
    if (hz.dmg && inZone(hz, s.hero.x, s.hero.y)) {
      emit(s, { t: 'burn', x: s.hero.x, y: s.hero.y, kind: hz.kind });
      damageHero(s, hz.dmg, hz.kind);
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
  if (ep.stage === 0) {
    while (ep.i < ep.acts.length && ep.acts[ep.i].t <= ep.t) {
      const e = s.enemies.find((q) => q.id === ep.acts[ep.i].id);
      ep.i++;
      if (e && e.alive) resolve(s, e);
      if (s.phase !== 'enemy') return;
    }
    if (ep.i >= ep.acts.length && ep.t >= ep.end) {
      ep.stage = 1;
      ep.t = 0;
      moves(s);
    }
  } else if (ep.t >= 0.34) {
    planAll(s);
    for (let i = s.hazards.length - 1; i >= 0; i--) if (--s.hazards[i].turns <= 0) s.hazards.splice(i, 1);
    sweep(s);
    s.ep = null;
    s.turn++;
    if (!s.enemies.length) {
      s.cleared = true;
      s.phase = 'clear';
      emit(s, { t: 'clear' });
    } else {
      s.phase = 'aim';
      emit(s, { t: 'turn', n: s.turn });
    }
  }
}

function resolve(s, e) {
  const it = e.intent;
  const h = s.hero;
  const zones = (it.zones || []).map((z) => zoneAbs(e, z));
  let hit = false;
  for (const z of zones) if (inZone(z, h.x, h.y)) hit = true;
  if (h.x !== e.x) e.face = h.x > e.x ? 1 : -1;
  emit(s, { t: 'strike', id: e.id, kind: it.kind, hit, zones, x: e.x, y: e.y });
  const ai = aiOf(ENEMIES[e.type].ai);
  if (ai.strike) ai.strike(e, s, api, hit, zones);
  if (hit) damageHero(s, it.dmg || 1, e.type);
}

function moves(s) {
  for (const e of s.enemies) {
    if (!e.alive) continue;
    if (e.stun > 0) {
      e.stun--;
      if (e.stun === 0) emit(s, { t: 'wake', id: e.id });
      continue;
    }
    const ai = aiOf(ENEMIES[e.type].ai);
    const m = ai.move ? ai.move(e, s, api) : null;
    if (!m) continue;
    const x0 = e.x;
    const y0 = e.y;
    e.x = m[0];
    e.y = m[1];
    if (Math.abs(e.x - x0) > 0.5) e.face = e.x > x0 ? 1 : -1;
    emit(s, { t: 'move', id: e.id, x0, y0, x1: e.x, y1: e.y, fly: e.fly });
  }
}

function planAll(s) {
  for (const e of s.enemies) {
    if (!e.alive) continue;
    e.intent = aiOf(ENEMIES[e.type].ai).plan(e, s, api);
    if (s.hero.x !== e.x) e.face = s.hero.x > e.x ? 1 : -1;
  }
}

// Lloc lliure per a un enemic
export function free(s, e, x, y) {
  if (x < e.r + 1 || x > RW - e.r - 1 || y < e.r + 1 || y > RH - e.r - 1) return false;
  if (hyp(x - s.hero.x, y - s.hero.y) < e.r + s.hero.r + 2) return false;
  for (const o of s.enemies) if (o !== e && o.alive && hyp(x - o.x, y - o.y) < e.r + o.r + 1.5) return false;
  if (e.fly) return true;
  for (const p of s.props) if (p.alive && hyp(x - p.x, y - p.y) < e.r + p.r + 1) return false;
  for (const pit of s.pits) if (inPit(pit, x, y, 1 + (e.r + 2) / Math.min(pit.rx, pit.ry))) return false;
  return true;
}

// Va cap al destí i, si està ocupat, s'atura abans
function spot(s, e, tx, ty) {
  for (let k = 1; k > 0.12; k -= 0.11) {
    const x = e.x + (tx - e.x) * k;
    const y = e.y + (ty - e.y) * k;
    if (free(s, e, x, y)) return [x, y];
  }
  return null;
}

const api = { rand, randInt, spot, free, spawn, damageHero, emit, hazard, RW, RH };

// ---------- Bucle ----------

export function step(s, dt = DT) {
  s.time += dt;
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
  const c = structuredClone(s);
  s.events = ev;
  c.rec = false;
  return c;
}

// ---------- Previsió de la trajectòria ----------

export function preview(s, ang, power, maxLen = 150, maxBounces = 2) {
  const h = s.hero;
  const p = Math.max(P.minPower, Math.min(1, power));
  const b = { x: h.x, y: h.y, vx: Math.cos(ang) * P.v0 * h.speed * p, vy: Math.sin(ang) * P.v0 * h.speed * p, r: h.r };
  const pts = [[b.x, b.y]];
  let len = 0;
  let bounces = 0;
  let hit = null;
  let stopped = false;
  for (let i = 0; i < 1400; i++) {
    const sp = slow(b, P.decel * (inMud(s, b.x, b.y) ? P.mud : 1), P.drag, DT);
    if (sp < P.stopV) {
      stopped = true;
      break;
    }
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    len += sp * DT;
    if (walls(b, P.wallRest)) {
      pts.push([b.x, b.y]);
      bounces++;
    }
    for (const q of s.props) {
      if (!q.alive) continue;
      const d = PROPS[q.type];
      if (!d.solid) continue;
      const c = bounceOff(b, q.x, q.y, q.r, P.wallRest);
      if (!c) continue;
      if (d.boom) hit = { x: b.x, y: b.y, prop: q.id, tx: q.x, ty: q.y, tr: q.r };
      else {
        pts.push([b.x, b.y]);
        bounces++;
      }
    }
    if (!hit) {
      for (const e of s.enemies) {
        if (!e.alive) continue;
        if (hyp(b.x - e.x, b.y - e.y) < b.r + e.r) {
          const dmg = Math.max(1, Math.round(h.atk * mult(bounces)));
          hit = { x: b.x, y: b.y, id: e.id, tx: e.x, ty: e.y, tr: e.r, dmg, kill: dmg >= e.hp };
          break;
        }
      }
    }
    if (!hit) for (const pit of s.pits) if (inPit(pit, b.x, b.y, 0.92)) hit = { x: b.x, y: b.y, pit: true };
    if (hit || len > maxLen || bounces > maxBounces) break;
  }
  pts.push([b.x, b.y]);
  return { pts, hit, stopped, bounces };
}
