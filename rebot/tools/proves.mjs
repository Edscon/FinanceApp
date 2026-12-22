// Proves de les regles del combat, sense navegador. Ús: node tools/proves.mjs
import assert from 'node:assert/strict';
import { createRoom, launch, settle, step, inZone, threats, armed, spiky, DT } from '../web/js/sim.js';
import { ENEMIES } from '../web/js/data.js';
import * as RUN from '../web/js/run.js';

const room = (o = {}) => createRoom({ seed: 3, start: [80, 200], enemies: [], props: [], pits: [], traps: [], ...o });
const shoot = (s, ang, p = 1) => {
  launch(s, ang, p);
  settle(s);
  return s;
};
const UP = -Math.PI / 2;
const types = (s) => s.events.map((e) => e.t);
let n = 0;
const test = (name, fn) => {
  fn();
  n++;
  console.log('  ok ·', name);
};

test('l’anell del gripau no toca qui és a tocar ni qui és lluny', () => {
  const s = room({ enemies: [{ type: 'gripau', x: 80, y: 100 }] });
  const z = threats(s)[0];
  assert.equal(z.shape, 'ring');
  assert.equal(inZone(z, 80, 100 + 14), false);
  assert.equal(inZone(z, 80, 100 + 30), true);
  assert.equal(inZone(z, 80, 100 + 60), false);
});

test('la closca del cargol atura el cop directe i estampar-lo fa molt més mal', () => {
  const s = room({ enemies: [{ type: 'cargol', x: 80, y: 60, hp: 500 }] });
  launch(s, UP, 1);
  for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'hit'); i++) step(s, DT);
  const direct = s.events.find((e) => e.t === 'hit');
  assert.ok(direct.dmg <= 4, 'cop directe petit: ' + direct.dmg);
  settle(s);
  const bonk = s.events.find((e) => e.t === 'hit' && e.src === 'bonk');
  assert.ok(bonk && bonk.dmg >= direct.dmg * 4, 'estampada forta');
});

test('l’espinós punxa un sol cop per llançament i no rep mal amb les punxes fora', () => {
  const s = room({ enemies: [{ type: 'espinos', x: 80, y: 100, hp: 60 }] });
  const e = s.enemies[0];
  if (!spiky(e)) {
    // Si comença descansant, es deixa passar un torn lluny d'ell
    shoot(s, 0, 0.2);
    s.events.length = 0;
  }
  assert.equal(spiky(e), true);
  const hp = s.hero.hp;
  launch(s, Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
  for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((ev) => ev.t === 'prick'); i++) step(s, DT);
  assert.equal(s.hero.hp, hp - 1);
  assert.equal(e.hp, 60);
  settle(s);
  assert.equal(types(s).filter((t) => t === 'prick').length, 1);
});

test('el núvol del bolet creix cada torn i torna a començar quan el colpeges', () => {
  const s = room({ enemies: [{ type: 'bolet', x: 30, y: 40, hp: 500 }] });
  const r0 = s.enemies[0].intent.zones[0].r;
  shoot(s, 0, 0.2);
  shoot(s, Math.PI, 0.2);
  assert.ok(s.enemies[0].intent.zones[0].r > r0 + 10);
  const e = s.enemies[0];
  launch(s, Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
  for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((ev) => ev.t === 'hit'); i++) step(s, DT);
  assert.equal(e.intent.zones[0].r, r0);
});

test('la bomba esclata al tercer torn i, si la mates, fa mal als enemics veïns', () => {
  const s = room({ start: [20, 240], enemies: [{ type: 'bomba', x: 140, y: 30 }] });
  assert.equal(s.enemies[0].intent.kind, 'fuse');
  shoot(s, 0, 0.17);
  shoot(s, Math.PI, 0.17);
  assert.equal(s.enemies[0].intent.kind, 'blast');
  shoot(s, 0, 0.17);
  assert.equal(s.enemies.length, 0);
  assert.equal(s.phase, 'clear');

  const t = room({ enemies: [{ type: 'bomba', x: 80, y: 100, hp: 1 }, { type: 'rata', x: 96, y: 100, hp: 500 }] });
  launch(t, UP, 1);
  for (let i = 0; i < 4000 && t.phase === 'flight' && !t.events.some((e) => e.t === 'burst'); i++) step(t, DT);
  assert.ok(t.enemies.find((e) => e.type === 'rata').hp < 500);
});

test('les punxes piquen un torn sí i un no, i també fan mal als enemics', () => {
  const s = room({ start: [20, 240], traps: [{ kind: 'punxes', x: 80, y: 100, phase: 1 }], enemies: [{ type: 'bolet', x: 80, y: 100, hp: 500 }] });
  assert.equal(armed(s, s.hazards[0]), true);
  shoot(s, 0, 0.17);
  assert.ok(s.enemies[0].hp < 500);
  const hp = s.enemies[0].hp;
  assert.equal(armed(s, s.hazards[0]), false);
  shoot(s, Math.PI, 0.17);
  assert.equal(s.enemies[0].hp, hp);
});

test('la lava crema els enemics que no són de foc i l’heroi si s’hi atura', () => {
  const s = room({ start: [20, 240], traps: [{ kind: 'lava', x: 80, y: 100 }], enemies: [{ type: 'rata', x: 80, y: 100, hp: 500 }, { type: 'bomba', x: 84, y: 104, hp: 500 }] });
  shoot(s, 0, 0.17);
  assert.ok(s.enemies.find((e) => e.type === 'rata').hp < 500);
  assert.equal(s.enemies.find((e) => e.type === 'bomba').hp, 500);
  const h = room({ start: [80, 100], traps: [{ kind: 'lava', x: 80, y: 100 }], enemies: [{ type: 'bolet', x: 20, y: 20, hp: 500 }] });
  const hp = h.hero.hp;
  launch(h, 0, 0.2);
  h.hero.vx = h.hero.vy = 0;
  settle(h);
  assert.equal(h.hero.hp, hp - 1);
});

test('el bolet saltador torna el cop amb més força', () => {
  const s = room({ props: [{ type: 'bolet_salt', x: 80, y: 170 }] });
  launch(s, UP, 0.3);
  const v0 = Math.hypot(s.hero.vx, s.hero.vy);
  for (let i = 0; i < 2000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'bump'); i++) step(s, DT);
  assert.ok(s.events.some((e) => e.t === 'bump'), 'no ha tocat el bolet');
  assert.ok(Math.hypot(s.hero.vx, s.hero.vy) > v0 * 1.3);
  assert.ok(s.hero.vy > 0);
});

test('cada zona té el seu cap final i els seus enemics', () => {
  const seen = new Set();
  for (let z = 0; z < RUN.ZONES.length; z++) {
    const run = RUN.newRun(40 + z);
    run.zone = z;
    run.step = RUN.ZONE_LEN - 1;
    const r = RUN.enterRoom(run, 'cap');
    const boss = r.spec.enemies[0];
    assert.equal(boss.type, RUN.ZONES[z].boss);
    assert.ok(boss.boss && !seen.has(boss.type));
    seen.add(boss.type);
    for (const [t] of RUN.ZONES[z].pool) assert.ok(ENEMIES[t], t);
    // El cap final ha d'anunciar tots els seus atacs sense trencar res
    const s = createRoom(r.spec);
    const kinds = new Set();
    for (let i = 0; i < 12 && s.phase === 'aim'; i++) {
      kinds.add(s.enemies[0].intent.kind);
      shoot(s, Math.PI / 2, 0.17);
    }
    assert.ok(kinds.size >= 3, [...kinds].join(','));
  }
});

console.log(`${n} proves correctes`);
