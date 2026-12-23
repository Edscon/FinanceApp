// Només els caps finals: fa uns quants combats contra cada cap, amb l'heroi tal com hi arribaria
// (vida plena i les relíquies que tocarien a aquella alçada de la partida), i diu quants en guanya,
// quants torns duren i quanta vida costen. Serveix per ajustar els caps sense jugar partides senceres.
// Ús: node tools/caps.mjs [combats] [habilitat 0..1] [heroi] [nivell de l'heroi 1..10] [fondària 0..5]
//   ZONA=4 fa només el cap d'aquella zona (els combats són els mateixos que sense).
import { createRoom, applyMods } from '../web/js/sim.js';
import * as RUN from '../web/js/run.js';
import { ENEMIES } from '../web/js/data.js';
import { fire, shoot, rng } from './partida.mjs';

const n = +(process.argv[2] || 40);
const skill = +(process.argv[3] ?? 0.6);
const hero = process.argv[4] || 'fanaler';
const hl = +(process.argv[5] || 6);
const level = +(process.argv[6] || 0);
// Relíquies amb què s'acostuma a arribar a cada cap
const RELICS_AT = [3, 6, 9, 12];
const MAX_TURNS = 60;
const only = +(process.env.ZONA || 0);

let bad = 0;
console.log(`${n} combats per cap (${hero}, nivell ${hl}, fondària ${level}) amb habilitat ${skill}`);
RUN.ZONES.forEach((zone, z) => {
  if (only && only !== z + 1) return;
  const t = { won: 0, turns: 0, hurt: 0, two: 0, stuck: 0, turns2: 0 };
  for (let i = 0; i < n; i++) {
    const seed = 1000 * (z + 1) + i;
    const R = rng(seed * 31 + 7);
    const run = RUN.newRun(seed, hero, {}, level, hl, false);
    run.zone = z;
    run.step = RUN.ZONE_LEN - 1;
    for (let k = 0; k < RELICS_AT[z]; k++) {
      const o = RUN.offer(run, 3, 0.3);
      if (o.length) RUN.addRelic(run, o[Math.floor(R() * o.length)].id);
    }
    run.hp = RUN.maxHpOf(run);
    const s = createRoom(RUN.enterRoom(run, 'cap').spec);
    applyMods(s, RUN.modsOf(run));
    s.events.length = 0;
    const hp0 = s.hero.hp;
    let at2 = 0;
    while (s.phase === 'aim' && s.turn <= MAX_TURNS) {
      fire(s, shoot(s, R, skill));
      if (!at2 && s.enemies.some((e) => e.boss && e.phase === 2)) at2 = s.turn;
    }
    if (s.phase === 'clear') t.won++;
    else if (s.phase !== 'dead') t.stuck++;
    if (at2) {
      t.two++;
      t.turns2 += s.turn - at2;
    }
    t.turns += s.turn;
    t.hurt += hp0 - s.hero.hp;
  }
  bad += t.stuck;
  console.log(
    `${ENEMIES[zone.boss].name.padEnd(18)} guanyats ${String(t.won).padStart(3)}/${n} · torns ${(t.turns / n).toFixed(1)} (${t.two ? (t.turns2 / t.two).toFixed(1) : '-'} a la segona fase) · ` +
      `mig cors perduts ${(t.hurt / n).toFixed(1)} · arriben a la segona fase ${t.two}/${n}${t.stuck ? ` · ENCALLATS ${t.stuck}` : ''}`,
  );
});
if (bad) process.exit(1);
