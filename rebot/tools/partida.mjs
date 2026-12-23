// Bot de partides senceres: juga de la primera sala al cap final sense navegador.
// Serveix per comprovar que l'estructura no es trenca i per mesurar l'equilibri.
// Ús: node tools/partida.mjs [partides] [habilitat 0..1] [llavor] [heroi] [nivell de l'heroi 1..10] [variant]
//   `variant` al final fa jugar l'heroi amb la variant de la seva habilitat.
//   habilitat 1 = tria sempre el millor llançament; 0.3 = jugador que encerta poc.
import { createRoom, clone, launch, settle, heal, applyMods, step, DT, skill as useSkill, revive } from '../web/js/sim.js';
import * as RUN from '../web/js/run.js';
import { RELICS } from '../web/js/relics.js';
import { score } from './bot.mjs';

function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fa un llançament sencer; `m.tap` és el moment (en segons) en què toca per fer l'habilitat de l'heroi
export function fire(s, m) {
  launch(s, m.ang, m.p);
  if (m.tap > 0) {
    let n = Math.round(m.tap / DT);
    while (s.phase === 'flight' && n-- > 0) step(s, DT);
    if (s.phase === 'flight') useSkill(s, m.tx, m.ty);
  }
  settle(s);
}

// Prova uns quants llançaments i es queda el millor; amb poca habilitat en prova pocs i apunta malament.
// La meitat dels intents fan servir l'habilitat de l'heroi en algun moment del vol.
function shoot(s, R, skill) {
  const tries = Math.max(2, Math.round(3 + skill * 30));
  let top = null;
  for (let i = 0; i < tries; i++) {
    const m = { ang: R() * Math.PI * 2, p: 0.45 + R() * 0.55, tap: 0, tx: 0, ty: 0 };
    if (i % 2 && s.enemies.length) {
      const e = s.enemies[Math.floor(R() * s.enemies.length)];
      m.tap = 0.15 + R() * 1.6;
      m.tx = e.x;
      m.ty = e.y;
    }
    const c = clone(s);
    fire(c, m);
    const v = score(c, s.hero.hp);
    if (!top || v > top.v) top = { v, m };
  }
  const wobble = (1 - skill) * 0.16;
  const m = top.m;
  return { ...m, ang: m.ang + (R() - 0.5) * wobble, tap: m.tap ? Math.max(0.05, m.tap + (R() - 0.5) * (1 - skill) * 0.25) : 0 };
}

// Surt per una porta (o toca un objecte) provant angles
function reach(s, test) {
  for (const p of [1, 0.75, 0.55]) {
    for (let i = 0; i < 360; i++) {
      const ang = -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 180);
      const c = clone(s);
      c.rec = true;
      c.events = [];
      launch(c, ang, p);
      settle(c);
      if (test(c)) return { ang, p };
    }
  }
  return null;
}

// o: { hero, meta, level, hl } — l'heroi, el que donen les millores permanents, la fondària i el nivell de l'heroi
export function playRun(seed, skill = 1, log = null, o = {}) {
  const R = rng(seed * 7919 + 13);
  const run = RUN.newRun(seed, o.hero || 'fanaler', o.meta || {}, o.level || 0, o.hl || 1, !!o.alt);
  if (o.tweak) o.tweak(run); // per a experiments d'equilibri
  const out = { seed, won: false, rooms: 0, zone: 0, step: 0, relics: 0, hurt: 0, turns: 0, problems: [], byZone: [0, 0, 0].map(() => ({ rooms: 0, hurt: 0, turns: 0 })), killer: null, caps: [] };
  let kind = 'combat';
  for (let guard = 0; guard < 60; guard++) {
    const r = RUN.enterRoom(run, kind);
    const s = createRoom(r.spec);
    s.events.length = 0;
    const sync = () => {
      run.gold += s.gold;
      run.earned += s.gold;
      s.gold = 0;
      run.sparks += s.sparks;
      s.sparks = 0;
      run.hp = s.hero.hp;
      run.vampN = s.vampN;
      s.events.length = 0;
    };
    const take = (id) => {
      run.hp = s.hero.hp;
      RUN.addRelic(run, id);
      applyMods(s, RUN.modsOf(run));
      if (run.hp > s.hero.hp) heal(s, run.hp - s.hero.hp);
    };
    let hurt = 0;
    while (s.phase === 'aim' && s.turn <= 60) {
      const hp0 = s.hero.hp;
      fire(s, shoot(s, R, skill));
      hurt += Math.max(0, hp0 - s.hero.hp);
      // Segon alè
      if (s.phase === 'dead' && run.revives > 0) {
        run.revives--;
        revive(s, RUN.RULES.reviveHp);
      }
    }
    out.turns += s.turn;
    out.hurt += hurt;
    const z = out.byZone[run.zone];
    z.rooms++;
    z.hurt += hurt;
    z.turns += s.turn;
    if (s.phase === 'dead') out.killer = r.kind;
    if (r.kind === 'cap') out.caps.push({ z: run.zone, turns: s.turn, hurt, dead: s.phase === 'dead' });
    sync();
    out.rooms = run.rooms;
    out.zone = run.zone + 1;
    out.step = run.step;
    if (log) log(`${run.zone + 1}.${run.step} ${r.kind.padEnd(6)} ${s.phase.padEnd(5)} torns ${String(s.turn).padStart(2)} cors ${s.hero.hp}/${s.hero.maxHp} or ${run.gold}`);
    if (s.phase === 'dead') break;
    if (s.phase !== 'clear') {
      out.problems.push(`sala encallada (${r.kind}, fase ${s.phase})`);
      break;
    }
    // Recompenses
    const rw = RUN.rewardOf(run, r.kind);
    if (rw) {
      if (rw.sparks) run.sparks += rw.sparks;
      if (rw.heal) heal(s, rw.heal);
      const o = RUN.offer(run, rw.relics, rw.luck);
      if (o.length) take(o[Math.floor(R() * o.length)].id);
    }
    for (const what of ['cofre', 'font', 'botiga']) {
      if (r.kind !== what) continue;
      if (what === 'font' && s.hero.hp >= s.hero.maxHp) continue;
      const m = reach(s, (c) => c.events.some((e) => e.t === 'use' && e.kind === what));
      if (!m) {
        out.problems.push(`no arriba a: ${what}`);
        continue;
      }
      fire(s, m);
      if (s.phase === 'exit') out.problems.push(`ha sortit en tocar: ${what}`);
      if (what === 'cofre') {
        const o = RUN.offer(run, 3, 0.4);
        if (o.length) take(o[Math.floor(R() * o.length)].id);
      }
      if (what === 'botiga') {
        for (const it of RUN.shopStock(run)) {
          if (run.gold < it.price) continue;
          if (it.heal && s.hero.hp >= s.hero.maxHp) continue;
          run.gold -= it.price;
          if (it.relic) take(it.relic);
          else heal(s, it.heal);
        }
      }
      sync();
    }
    if (r.last) {
      out.won = true;
      break;
    }
    // Tria una porta a l'atzar i hi surt
    if (s.phase === 'exit') {
      kind = s.doors[s.exit].kind;
      continue;
    }
    const d = s.doors[Math.floor(R() * s.doors.length)];
    const m = reach(s, (c) => c.phase === 'exit' && c.exit === d.id) || reach(s, (c) => c.phase === 'exit');
    if (!m) {
      out.problems.push(`cap porta a l'abast (${r.kind})`);
      break;
    }
    fire(s, m);
    if (s.phase !== 'exit') {
      out.problems.push('el llançament cap a la porta no ha sortit');
      break;
    }
    sync();
    kind = s.doors[s.exit].kind;
  }
  out.relics = run.relics.length;
  out.list = run.relics;
  out.gold = run.earned;
  out.sparks = RUN.payout({ ...run, won: out.won });
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = +(process.argv[2] || 10);
  const skill = +(process.argv[3] ?? 1);
  const seed0 = +(process.argv[4] || 1);
  const hero = process.argv[5] || 'fanaler';
  const hl = +(process.argv[6] || 1);
  const alt = process.argv[7] === 'variant';
  // Per provar canvis d'equilibri sense tocar el joc: DUR=1.2 multiplica la vida dels enemics
  if (process.env.DUR) RUN.RULES.tough = +process.env.DUR;
  if (process.env.MES) RUN.RULES.crowd = +process.env.MES; // MES=1: un enemic més per sala
  const t0 = Date.now();
  const tot = { won: 0, rooms: 0, relics: 0, hurt: 0, turns: 0, sparks: 0, problems: [] };
  const seen = new Set();
  const died = {};
  for (let i = 0; i < n; i++) {
    const o = playRun(seed0 + i, skill, n === 1 ? console.log : null, { hero, hl, alt });
    if (o.won) tot.won++;
    else died[`${o.zone}.${o.step}`] = (died[`${o.zone}.${o.step}`] || 0) + 1;
    tot.rooms += o.rooms;
    tot.relics += o.relics;
    tot.hurt += o.hurt;
    tot.turns += o.turns;
    tot.sparks += o.sparks;
    for (const id of o.list) seen.add(id);
    for (const p of o.problems) tot.problems.push(`llavor ${o.seed}: ${p}`);
  }
  console.log(`${n} partides (${hero}, nivell ${hl}${alt ? ', variant' : ''}) amb habilitat ${skill} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log(`guanyades ${tot.won}/${n} · sales/partida ${(tot.rooms / n).toFixed(1)} · relíquies/partida ${(tot.relics / n).toFixed(1)} · mig cors perduts/partida ${(tot.hurt / n).toFixed(1)}`);
  console.log(`torns/sala ${(tot.turns / tot.rooms).toFixed(1)} · espurnes/partida ${(tot.sparks / n).toFixed(0)} · relíquies vistes ${seen.size}/${RELICS.length}`);
  if (Object.keys(died).length) console.log('on moren (zona.sala):', Object.entries(died).sort().map(([k, v2]) => `${k}×${v2}`).join(' '));
  console.log(tot.problems.length ? `PROBLEMES:\n${tot.problems.join('\n')}` : 'cap problema d’estructura');
  if (tot.problems.length) process.exit(1);
}
