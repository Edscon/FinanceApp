// Bot de proves: juga sales senceres sense navegador per comprovar el motor i l'equilibri.
// Ús: node tools/bot.mjs [sales] [enemics]
import { createRoom, clone, launch, settle, danger, step, DT, brake, lamps, shaded, dropping } from '../web/js/sim.js';
import { combatRoom } from '../web/js/rooms.js';
import { ENEMIES, PROPS } from '../web/js/data.js';

const hyp = Math.hypot;

export function score(c, hp0) {
  const h = c.hero;
  let v = c.shot.dmg + c.shot.kills * 25 - (hp0 - h.hp) * 120;
  if (c.phase === 'dead') v -= 1000;
  if (c.phase === 'clear') v += 200;
  // Contra un enemic que viu a les fosques, val la pena deixar un fanal encès, i més si ell queda dins la claror
  const dark = c.enemies.find((e) => e.alive && ENEMIES[e.type].shade);
  if (dark) v += (lamps(c).length ? 14 : 0) + (shaded(c, dark) ? 0 : 10);
  // Un cap de palla decapitat rep el doble tot el llançament següent: val la pena tirar-li carbasses
  if (c.enemies.some((e) => e.alive && e.open && ENEMIES[e.type].straw)) v += 40;
  // El Pont: qui envesteix cap on falta barana hi caurà sol; i el Troll que ja és a la vora rep el doble
  for (const e of c.enemies) if (e.alive && dropping(c, e)) v += e.boss ? 35 : 12;
  if (c.enemies.some((e) => e.alive && e.boss && e.open && ENEMIES[e.type].stone)) v += 40;
  return v;
}

// Tria el millor llançament provant-ne molts sobre una còpia de l'estat.
export function best(s, angles = 40, powers = [0.45, 0.75, 1]) {
  let top = null;
  for (let i = 0; i < angles; i++) {
    const ang = (i / angles) * Math.PI * 2;
    for (const p of powers) {
      const c = clone(s);
      launch(c, ang, p);
      settle(c);
      const v = score(c, s.hero.hp);
      if (!top || v > top.v) top = { v, ang, p };
    }
  }
  return top;
}

export function playRoom(spec, policy = best, maxTurns = 40) {
  const s = createRoom(spec);
  s.rec = false;
  while (s.phase === 'aim' && s.turn <= maxTurns) {
    const m = policy(s);
    launch(s, m.ang, m.p);
    settle(s);
  }
  return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = +(process.argv[2] || 30);
  const count = +(process.argv[3] || 4);
  const pool = (process.argv[4] || 'rata').split(',').map((t) => [t, 1]);
  const t0 = Date.now();
  const out = { clear: 0, dead: 0, stuck: 0, turns: 0, hurt: 0, best: 0, gold: 0 };
  for (let i = 0; i < n; i++) {
    const s = playRoom(combatRoom(100 + i, { count, pool, pits: i % 3 === 0 ? 1 : 0 }));
    if (s.phase === 'clear') out.clear++;
    else if (s.phase === 'dead') out.dead++;
    else out.stuck++;
    out.turns += s.turn;
    out.hurt += s.stats.hurt;
    out.best = Math.max(out.best, s.stats.best);
    out.gold += s.gold;
  }
  console.log(`${n} sales amb ${count} enemics (${pool.map((p) => p[0]).join(', ')}) en ${Date.now() - t0} ms`);
  console.log(`netes ${out.clear} · mort ${out.dead} · encallades ${out.stuck}`);
  console.log(`torns/sala ${(out.turns / n).toFixed(1)} · mal rebut/sala ${(out.hurt / n).toFixed(2)} · or/sala ${(out.gold / n).toFixed(1)} · millor rebot ${out.best}`);
}
