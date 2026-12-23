// Proves de les regles del combat, sense navegador. Ús: node tools/proves.mjs
import assert from 'node:assert/strict';
import { createRoom, launch, settle, step, inZone, inPit, threats, armed, spiky, skill, revive, guarded, free, touches, pay, DT } from '../web/js/sim.js';
import { SHAPES } from '../web/js/rooms.js';
import { PROPS } from '../web/js/data.js';
import * as META from '../web/js/meta.js';
import { HEROES } from '../web/js/data.js';
import { ENEMIES, TRAITS, CHAMP } from '../web/js/data.js';
import * as RUN from '../web/js/run.js';
import * as HL from '../web/js/herois.js';
import * as MESTRIA from '../web/js/mestria.js';
import { SPRITES, hasPortrait } from '../web/js/art.js';
import { RELICS, RELIC, BASE_MODS, SETS, PRICE, computeMods, rollRelics, rarityOf, setGain, setState } from '../web/js/relics.js';
import { hasIcon } from '../web/js/icons.js';
import { heroDmg, heal, shift, scalding, OPEN } from '../web/js/sim.js';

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

// ---------- Enemics de la versió 0.009 ----------

test('el guardià cobreix els enemics del seu cercle: reben la meitat de mal', () => {
  const firstHit = (enemies) => {
    const s = room({ enemies });
    launch(s, UP, 1);
    for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'hit'); i++) step(s, DT);
    return s.events.find((e) => e.t === 'hit');
  };
  const rat = { type: 'rata', x: 80, y: 120, hp: 500 };
  const alone = firstHit([rat]);
  const covered = firstHit([rat, { type: 'guardia', x: 110, y: 110, hp: 500 }]);
  assert.equal(alone.guard, false);
  assert.equal(covered.guard, true);
  assert.equal(covered.dmg, Math.round(alone.dmg / 2));
  // Lluny del guardià, el cop entra sencer
  assert.equal(firstHit([rat, { type: 'guardia', x: 150, y: 40, hp: 500 }]).dmg, alone.dmg);
  // Atordit no cobreix ningú, i mai no es cobreix a ell mateix
  const t = room({ enemies: [rat, { type: 'guardia', x: 110, y: 110, hp: 500 }] });
  assert.equal(guarded(t, t.enemies[0]), t.enemies[1]);
  assert.equal(guarded(t, t.enemies[1]), null);
  t.enemies[1].stun = 1;
  assert.equal(guarded(t, t.enemies[0]), null);
});

test('el taüt deixa anar una rata un torn sí i un no, i aquestes rates no porten or', () => {
  const s = room({ start: [20, 240], enemies: [{ type: 'taut', x: 140, y: 40, hp: 500 }] });
  const box = s.enemies[0];
  assert.deepEqual([box.intent.kind, box.intent.n], ['brood', 1]);
  shoot(s, 0, 0.17);
  assert.equal(box.intent.kind, 'summon');
  assert.equal(s.enemies.length, 1);
  shoot(s, Math.PI, 0.17);
  const rats = s.enemies.filter((e) => e.type === 'rata');
  assert.equal(rats.length, 1);
  assert.equal(rats[0].poor, true);
  assert.equal(box.intent.kind, 'brood');
  // Es posa la rata davant de l'heroi, a punt de morir: no deixa ni una moneda
  rats[0].x = s.hero.x;
  rats[0].y = s.hero.y - 60;
  rats[0].hp = 1;
  s.events.length = 0;
  const gold = s.gold;
  launch(s, UP, 1);
  for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'kill'); i++) step(s, DT);
  assert.equal(s.events.find((e) => e.t === 'kill').gold, 0);
  assert.equal(s.gold, gold);
});

test('el mosquit vigila un cercle ample i se’t tira a sobre si hi acabes a dins', () => {
  const s = room({ start: [80, 175], enemies: [{ type: 'mosquit', x: 80, y: 150, hp: 500 }] });
  const e = s.enemies[0];
  const z = threats(s)[0];
  assert.equal(z.kind, 'sting');
  assert.ok(inZone(z, 80, 150 + 38) && !inZone(z, 80, 150 + 42));
  assert.equal(e.fly, true);
  // Un llançament curt cap al costat deixa l'heroi dins del cercle: el mosquit el pica i se li enganxa
  const hp = s.hero.hp;
  shoot(s, 0, 0.05);
  assert.equal(s.hero.hp, hp - 1);
  assert.ok(s.events.some((ev) => ev.t === 'dash' && ev.id === e.id));
  assert.ok(Math.hypot(e.x - s.hero.x, e.y - s.hero.y) < e.r + s.hero.r + 5);
  // Lluny del cercle no passa res, i el mosquit s'acosta volant
  const t = room({ start: [80, 250], enemies: [{ type: 'mosquit', x: 80, y: 100, hp: 500 }] });
  const hp2 = t.hero.hp;
  shoot(t, 0, 0.05);
  assert.equal(t.hero.hp, hp2);
  const d = Math.hypot(t.enemies[0].x - 80, t.enemies[0].y - 100);
  assert.ok(d > 20 && d <= 44.5, 'vola cap a l’heroi: ' + d);
});

test('el tritó escup tres línies en ventall cap on ets', () => {
  const s = room({ start: [80, 150], enemies: [{ type: 'trito', x: 80, y: 60, hp: 500 }] });
  const zs = threats(s);
  assert.equal(zs.length, 3);
  assert.ok(zs.every((z) => z.kind === 'spit' && z.shape === 'band'));
  // La del mig apunta a l'heroi i les altres dues s'obren a banda i banda
  assert.ok(Math.abs(zs[1].ang - Math.PI / 2) < 1e-9);
  assert.ok(Math.abs(zs[0].ang - (Math.PI / 2 - 0.4)) < 1e-9 && Math.abs(zs[2].ang - (Math.PI / 2 + 0.4)) < 1e-9);
  assert.ok(inZone(zs[1], 80, 200) && !inZone(zs[1], 80, 215), 'la línia fa 150 de llarg');
  assert.ok(!zs.some((z) => inZone(z, 110, 190)), 'entre dues línies hi ha lloc');
  // Qui es queda a la línia rep
  const hp = s.hero.hp;
  shoot(s, Math.PI / 2, 0.05);
  assert.equal(s.hero.hp, hp - 1);
});

test('el caliu deixa foc allà d’on surt, i el foc dura un torn', () => {
  const s = room({ start: [20, 250], enemies: [{ type: 'caliu', x: 140, y: 40, hp: 500 }] });
  const e = s.enemies[0];
  shoot(s, 0, 0.1);
  let foc = s.hazards.filter((h) => h.kind === 'foc');
  assert.equal(foc.length, 1);
  assert.ok(Math.hypot(foc[0].x - 140, foc[0].y - 40) < 1, 'el foc és on era el caliu');
  const moved = Math.hypot(e.x - 140, e.y - 40);
  assert.ok(moved > 30 && moved <= 50.5, 'corre cap a l’heroi: ' + moved);
  const [x1, y1] = [e.x, e.y];
  shoot(s, Math.PI, 0.1);
  // El primer foc s'ha apagat; en queda un de nou, d'on ha tornat a sortir
  foc = s.hazards.filter((h) => h.kind === 'foc');
  assert.equal(foc.length, 1);
  assert.ok(Math.hypot(foc[0].x - x1, foc[0].y - y1) < 1);
  assert.equal(e.hot, true);
});

test('el braser cura els enemics del seu voltant, però no a ell mateix ni més del compte', () => {
  const s = room({
    start: [20, 250],
    enemies: [{ type: 'braser', x: 120, y: 50, hp: 100 }, { type: 'ull', x: 140, y: 60, hp: 100 }, { type: 'ull', x: 30, y: 60, hp: 100 }],
  });
  const [b, near, far] = s.enemies;
  assert.equal(b.intent.kind, 'mend');
  assert.equal(threats(s).some((z) => z.id === b.id), false, 'el seu cercle no fa mal');
  near.hp = 60;
  far.hp = 60;
  b.hp = 50;
  shoot(s, 0, 0.1);
  assert.equal(near.hp, 69);
  assert.equal(far.hp, 60);
  assert.equal(b.hp, 50);
  assert.ok(s.events.some((ev) => ev.t === 'mend' && ev.id === near.id && ev.n === 9));
  near.hp = 96;
  shoot(s, Math.PI, 0.1);
  assert.equal(near.hp, 100);
  // Sol, no té ningú per curar
  assert.equal(room({ enemies: [{ type: 'braser', x: 120, y: 50 }] }).enemies[0].intent.kind, 'rest');
});

test('els enemics nous surten a la seva zona, i dels que ajuden els altres n’hi ha un per sala', () => {
  const seen = new Set();
  for (let z = 0; z < RUN.ZONES.length; z++) {
    for (let i = 0; i < 80; i++) {
      const run = RUN.newRun(500 + i);
      run.zone = z;
      run.step = 3 + (i % 2);
      const r = RUN.enterRoom(run, i % 3 ? 'hard' : 'combat');
      const count = {};
      for (const e of r.spec.enemies) {
        count[e.type] = (count[e.type] || 0) + 1;
        seen.add(e.type);
      }
      for (const [t, , , max] of RUN.ZONES[z].pool) if (max) assert.ok((count[t] || 0) <= max, `${t}: ${count[t]} a la zona ${z}`);
    }
  }
  for (const t of ['guardia', 'taut', 'mosquit', 'trito', 'caliu', 'braser']) {
    assert.ok(seen.has(t), t + ' no surt mai');
    assert.ok(SPRITES[ENEMIES[t].sprite], t + ' no té dibuix');
  }
  assert.equal(RUN.ZONES[0].pool.find((p) => p[0] === 'guardia')[3], 1);
  assert.equal(RUN.ZONES[2].pool.find((p) => p[0] === 'braser')[3], 1);
});

// ---------- Campions (versió 0.010) ----------

test('un campió ràpid es mou dos cops per torn', () => {
  const moved = (trait) => {
    const s = room({ start: [80, 250], enemies: [{ type: 'rata', x: 80, y: 40, hp: 500, trait }] });
    shoot(s, 0, 0.05);
    return { d: Math.hypot(s.enemies[0].x - 80, s.enemies[0].y - 40), moves: s.events.filter((e) => e.t === 'move').length };
  };
  const plain = moved(null);
  const fast = moved('rapid');
  assert.ok(plain.d > 30 && plain.d <= 38.5, 'una rata fa un salt: ' + plain.d);
  assert.ok(fast.d > plain.d * 1.7, 'la ràpida en fa dos: ' + fast.d);
  assert.equal(fast.moves, 1, 'i es veu com un sol moviment');
});

test('un campió blindat rep menys mal directe, i estampar-lo fa el mateix mal de sempre', () => {
  const hits = (trait) => {
    const s = room({ enemies: [{ type: 'rata', x: 80, y: 28, hp: 500, trait }] });
    shoot(s, UP, 1);
    return { direct: s.events.find((e) => e.t === 'hit' && e.src === 'hero').dmg, bonk: (s.events.find((e) => e.t === 'hit' && e.src === 'bonk') || {}).dmg };
  };
  const plain = hits(null);
  const plated = hits('blindat');
  assert.equal(plated.direct, Math.round(plain.direct * TRAITS.blindat.armor));
  assert.ok(plain.bonk > 0);
  assert.equal(plated.bonk, plain.bonk);
});

test('un campió explosiu esclata en morir: fa mal als veïns i deixa foc que crema al torn següent', () => {
  const s = room({ enemies: [{ type: 'rata', x: 80, y: 120, hp: 1, trait: 'explosiu' }, { type: 'ull', x: 104, y: 120, hp: 500 }] });
  launch(s, UP, 1);
  for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'kill'); i++) step(s, DT);
  assert.ok(s.events.some((e) => e.t === 'burst' && e.what === 'campio'));
  assert.equal(s.enemies.find((e) => e.type === 'ull').hp, 500 - TRAITS.explosiu.dmg);
  const foc = s.hazards.find((h) => h.kind === 'foc');
  assert.ok(foc && foc.fresh && Math.hypot(foc.x - 80, foc.y - 120) < 1);
  assert.equal(threats(s).some((z) => z.kind === 'foc'), false, 'acabat d’encendre encara no és un perill');
  settle(s);
  assert.equal(foc.fresh, false);
  assert.ok(threats(s).some((z) => z.kind === 'foc'), 'al torn següent sí');
  // Dona el doble d'or i espurnes segures
  const kill = s.events.find((e) => e.t === 'kill');
  assert.ok(kill.gold >= ENEMIES.rata.gold[0] * CHAMP.gold);
  assert.ok(s.events.some((e) => e.t === 'spark' && e.n === CHAMP.sparks));
});

test('els campions surten més sovint com més avall, mai a l’inici, i tenen més vida', () => {
  // Qui pot portar cada tret
  for (const t of ['guardia', 'taut', 'braser', 'llotet', 'banyut', 'campana']) assert.deepEqual(RUN.traitsFor(t), [], t);
  assert.deepEqual(RUN.traitsFor('rata'), ['rapid', 'blindat', 'explosiu']);
  assert.ok(!RUN.traitsFor('ull').includes('rapid'), 'l’ull no es mou');
  assert.ok(!RUN.traitsFor('cargol').includes('blindat'), 'el cargol ja té closca');
  assert.ok(!RUN.traitsFor('bomba').includes('explosiu'), 'la bomba ja esclata');
  const count = (zone, step, level, kind = 'hard') => {
    let champs = 0;
    let rooms = 0;
    let top = 0;
    for (let i = 0; i < 150; i++) {
      const run = RUN.newRun(900 + i, 'fanaler', undefined, level);
      run.zone = zone;
      run.step = step - 1;
      const r = RUN.enterRoom(run, kind);
      const list = r.spec.enemies.filter((e) => e.trait);
      for (const e of list) {
        assert.ok(RUN.traitsFor(e.type).includes(e.trait), `${e.type} no pot ser ${e.trait}`);
        assert.equal(e.hp, Math.round(Math.round(ENEMIES[e.type].hp * RUN.hpScale(run)) * CHAMP.hp));
      }
      champs += list.length;
      top = Math.max(top, list.length);
      rooms++;
    }
    return { rate: champs / rooms, top };
  };
  assert.equal(count(0, 1, 0).rate, 0);
  assert.equal(count(0, 2, 0).rate, 0);
  const cripta = count(0, 4, 0);
  const brasa = count(2, 4, 0);
  const fons = count(2, 4, 5);
  assert.ok(cripta.rate > 0 && cripta.top <= 1, 'a la Cripta, un com a molt: ' + JSON.stringify(cripta));
  assert.ok(brasa.rate > cripta.rate * 1.5 && brasa.top <= 2, JSON.stringify(brasa));
  assert.ok(fons.rate > brasa.rate && fons.top <= 3, JSON.stringify(fons));
  assert.equal(count(2, 4, 5, 'elite').rate, 0, 'a les sales d’elit no n’hi ha');
  // La mateixa llavor dona els mateixos campions, i les proves els poden forçar
  const traits = (o) => {
    const run = RUN.newRun(912);
    run.zone = 2;
    run.step = 3;
    return RUN.enterRoom(run, 'hard', o).spec.enemies.map((e) => e.trait || '-').join(',');
  };
  assert.equal(traits(), traits());
  const all = traits({ champ: 'tots' }).split(',');
  for (const t of Object.keys(TRAITS)) assert.ok(all.includes(t), t);
});

// ---------- Formes de sala (versió 0.011) ----------

test('un mur fa rebotar l’heroi de pla, i un enemic que s’hi estampa rep el cop', () => {
  // Mur travessat davant de l'heroi: un llançament recte amunt torna recte avall
  const s = room({ props: [{ type: 'mur', x: 80, y: 120 }] });
  launch(s, UP, 0.6);
  let top = 999;
  for (let i = 0; i < 4000 && s.phase === 'flight'; i++) {
    step(s, DT);
    top = Math.min(top, s.hero.y);
  }
  const wall = s.props[0];
  assert.ok(Math.abs(top - (wall.y + wall.hh + s.hero.r)) < 0.6, 'l’heroi s’atura a la cara del mur: ' + top);
  assert.ok(Math.abs(s.hero.x - 80) < 0.5, 'i torna recte: ' + s.hero.x);
  assert.ok(s.events.some((e) => e.t === 'rebot' || e.t === 'rebound' || e.t === 'bounce'), 'compta com un rebot: ' + [...new Set(types(s))].join(','));
  // Un enemic empès contra el mur s'hi estampa
  const b = room({ props: [{ type: 'mur', x: 80, y: 60 }], enemies: [{ type: 'rata', x: 80, y: 88, hp: 500 }] });
  shoot(b, UP, 1);
  const bonk = b.events.find((e) => e.t === 'bonk');
  assert.ok(bonk && bonk.what === 'mur', 'estampada contra el mur');
  assert.ok(b.enemies[0].y > 60 + 5.5, 'no el travessa');
  // Cap cos no pot quedar dins d'un mur ni d'una columna
  const c = room({ props: [{ type: 'mur_dret', x: 80, y: 120 }, { type: 'columna', x: 30, y: 60 }], enemies: [{ type: 'rata', x: 140, y: 40, hp: 9 }] });
  const e = c.enemies[0];
  assert.equal(free(c, e, 80, 110), false);
  assert.equal(free(c, e, 80 + 5.5 + e.r, 120), false);
  assert.equal(free(c, e, 80 + 5.5 + e.r + 2, 120), true);
  assert.equal(free(c, e, 30, 60), false);
});

test('cap llançament deixa l’heroi dins d’un mur', () => {
  for (const type of ['mur', 'mur_dret']) {
    for (let i = 0; i < 48; i++) {
      const s = room({ start: [80, 200], props: [{ type, x: 80, y: 130 }, { type, x: 40, y: 80 }, { type, x: 130, y: 70 }] });
      shoot(s, (i / 48) * Math.PI * 2, 1);
      for (const p of s.props) assert.ok(!touches(p, s.hero.x, s.hero.y, s.hero.r - 0.6), `${type} angle ${i}: (${s.hero.x.toFixed(1)}, ${s.hero.y.toFixed(1)})`);
    }
  }
});

test('les sales tenen formes diferents: columnes, illes i passadissos', () => {
  assert.deepEqual(SHAPES, ['oberta', 'columnes', 'illes', 'passadis']);
  const fixedOf = { columnes: ['columna'], illes: ['roca'], passadis: ['mur', 'mur_dret'] };
  const seen = {};
  for (const shape of SHAPES) {
    for (let i = 0; i < 60; i++) {
      const run = RUN.newRun(300 + i);
      run.zone = i % 3;
      run.step = 2 + (i % 3);
      const { spec } = RUN.enterRoom(run, i % 2 ? 'hard' : 'combat', { shape });
      assert.equal(spec.shape, shape);
      const solid = spec.props.filter((p) => PROPS[p.type].solid).map((p) => ({ ...p, r: PROPS[p.type].r, hw: (PROPS[p.type].box || [])[0], hh: (PROPS[p.type].box || [])[1] }));
      const fixed = solid.filter((p) => (fixedOf[shape] || []).includes(p.type));
      if (shape === 'columnes') assert.ok(fixed.length >= 5 && fixed.length <= 6, 'columnes: ' + fixed.length);
      if (shape === 'illes') assert.ok(fixed.length === 6 || fixed.length === 9, 'roques de les illes: ' + fixed.length);
      if (shape === 'passadis') assert.ok(fixed.length === 2 || fixed.length === 4, 'murs: ' + fixed.length);
      if (shape === 'oberta') assert.ok(!solid.some((p) => p.hw || p.type === 'columna'));
      if (shape !== 'oberta') seen[shape + fixed.map((p) => p.type[0] + Math.round(p.x / 20)).join('')] = 1;
      // La sortida de l'heroi queda lliure, i res no neix dins d'un mur ni d'una columna
      for (const p of solid) assert.ok(!touches(p, spec.start[0], spec.start[1], 30), `${shape}: una peça tapa la sortida`);
      for (const e of spec.enemies) for (const p of solid) assert.ok(!touches(p, e.x, e.y, ENEMIES[e.type].r), `${shape}: ${e.type} dins de ${p.type}`);
      for (const pit of spec.pits) for (const p of solid) assert.ok(!inPit(pit, p.x, p.y, 1), `${shape}: ${p.type} sobre un forat`);
      // Es pot jugar: la sala s'aixeca sense errors i l'heroi es pot llançar
      const s = createRoom(spec);
      launch(s, UP, 1);
      settle(s);
      assert.ok(s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
    }
  }
  assert.ok(Object.keys(seen).length >= 8, 'hi ha d’haver variants de cada forma: ' + Object.keys(seen).length);
});

test('la primera sala és oberta i no es repeteix la mateixa forma dues sales seguides', () => {
  const count = {};
  for (let i = 0; i < 60; i++) {
    const run = RUN.newRun(40 + i);
    let last = null;
    let kinds = ['combat'];
    for (let k = 0; k < 14 && !run.over; k++) {
      const kind = kinds.includes('combat') ? 'combat' : kinds.includes('hard') ? 'hard' : kinds[0];
      const r = RUN.enterRoom(run, kind);
      if (k === 0) assert.equal(r.spec.shape, 'oberta', 'la primera sala');
      if (['combat', 'hard', 'repte', 'maleida', 'altar'].includes(kind)) {
        const sh = r.spec.shape;
        assert.ok(SHAPES.includes(sh));
        if (last && last !== 'oberta') assert.notEqual(sh, last, `partida ${i}, sala ${k}`);
        last = sh;
        count[sh] = (count[sh] || 0) + 1;
      }
      kinds = RUN.nextDoors(run);
      if (kinds[0] === 'next' || kinds[0] === 'cap') break;
    }
  }
  for (const sh of SHAPES) assert.ok(count[sh] > 10, `${sh}: ${count[sh]}`);
  // La mateixa llavor dona la mateixa sala
  const again = () => {
    const run = RUN.newRun(77);
    run.zone = 2;
    run.step = 3;
    return JSON.stringify(RUN.enterRoom(run, 'hard').spec.props);
  };
  assert.equal(again(), again());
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

// ---------- Progressió permanent ----------

test('les millores costen espurnes, tenen un màxim i canvien la partida', () => {
  const save = META.newSave();
  assert.equal(META.buyUpgrade(save, 'vida'), false);
  save.sparks = 1000;
  assert.equal(META.buyUpgrade(save, 'vida'), true);
  assert.equal(save.sparks, 1000 - META.UPGRADE.vida.cost[0]);
  while (META.buyUpgrade(save, 'ale'));
  assert.equal(META.levelOf(save, 'ale'), 1);
  assert.equal(META.costOf(save, 'ale'), null);
  META.buyUpgrade(save, 'forca');
  META.buyUpgrade(save, 'estalvis');
  META.buyUpgrade(save, 'collita');
  const run = RUN.newRun(5, 'fanaler', META.metaOf(save));
  assert.equal(run.hp, HEROES.fanaler.hp + 2);
  assert.equal(run.gold, 10);
  assert.equal(run.revives, 1);
  const r = RUN.enterRoom(run, 'combat');
  assert.equal(r.spec.hero.atk, HEROES.fanaler.atk + 1);
  run.sparks = 100;
  run.rooms = 0;
  assert.equal(RUN.payout(run), 115);
  // Repòs: els caps finals tornen més vida
  assert.equal(RUN.rewardOf(run, 'cap').heal, RUN.RULES.bossHeal);
  META.buyUpgrade(save, 'repos');
  assert.equal(RUN.rewardOf(RUN.newRun(5, 'fanaler', META.metaOf(save)), 'cap').heal, RUN.RULES.bossHeal + 2);
});

test('la fondària s’obre guanyant i fa els enemics més durs', () => {
  const save = META.newSave();
  assert.equal(META.setLevel(save, 1), false);
  // Perdre no obre res; guanyar obre la següent i la deixa triada
  let run = RUN.newRun(3, 'fanaler', {}, 0);
  META.bankRun(save, run, 10);
  assert.equal(save.depth, 0);
  run.won = true;
  assert.equal(META.opens(save, run), 1);
  META.bankRun(save, run, 10);
  assert.deepEqual([save.depth, save.level, save.stats.top], [1, 1, 1]);
  // Tornar a guanyar a una fondària ja superada no n'obre cap més
  META.bankRun(save, run, 10);
  assert.equal(save.depth, 1);
  assert.equal(META.setLevel(save, 0), true);
  assert.equal(META.setLevel(save, 2), false);
  // Mai no passa del màxim
  save.depth = RUN.MAX_LEVEL;
  run = RUN.newRun(3, 'fanaler', {}, RUN.MAX_LEVEL);
  run.won = true;
  assert.equal(META.opens(save, run), 0);
  assert.equal(META.normalize({ depth: 99, level: 99 }).level, RUN.MAX_LEVEL);
  assert.equal(META.normalize({ depth: 1, level: 4 }).level, 1);
  // Enemics: més vida, més per sala i més escorta; i més espurnes
  const a = RUN.enterRoom(RUN.newRun(8, 'fanaler', {}, 0), 'combat').spec;
  const b = RUN.enterRoom(RUN.newRun(8, 'fanaler', {}, 4), 'combat').spec;
  assert.equal(b.enemies.length, a.enemies.length + 2);
  assert.ok(b.enemies[0].hp > a.enemies[0].hp * 2);
  const cap = (level) => {
    const r = RUN.newRun(8, 'fanaler', {}, level);
    r.step = RUN.ZONE_LEN - 1;
    return RUN.enterRoom(r, 'cap').spec.enemies;
  };
  assert.equal(cap(5).length, cap(0).length + 2);
  assert.ok(cap(5)[0].hp < cap(0)[0].hp * 1.6, 'els caps finals no han de ser esponges');
  run = RUN.newRun(3, 'fanaler', {}, 2);
  run.sparks = 100;
  assert.equal(RUN.payout(run), 150);
  assert.deepEqual(META.levelInfo(4), { hp: 120, more: 2, escort: 1, sparks: 100 });
});

test('una partida a mitges es pot reprendre a la mateixa sala', () => {
  const run = RUN.newRun(77, 'guilla', { atk: 2 }, 1);
  RUN.enterRoom(run, 'combat');
  RUN.addRelic(run, 'pedra');
  run.gold = 23;
  // El que es desa abans d'entrar a la sala següent
  const snap = JSON.parse(JSON.stringify({ run, kind: 'hard' }));
  assert.equal(RUN.validRun(snap.run, snap.kind), true);
  const a = RUN.enterRoom(run, 'hard').spec;
  const b = RUN.enterRoom(snap.run, snap.kind).spec;
  assert.deepEqual(b.enemies, a.enemies);
  assert.deepEqual(b.props, a.props);
  assert.deepEqual([snap.run.zone, snap.run.step, snap.run.gold, snap.run.relics, snap.run.level], [run.zone, run.step, 23, ['pedra'], 1]);
  // Desats que no es poden reprendre
  assert.equal(RUN.validRun(null, 'combat'), false);
  assert.equal(RUN.validRun({ ...snap.run, hero: 'ningú' }, 'combat'), false);
  assert.equal(RUN.validRun({ ...snap.run, relics: ['inventada'] }, 'combat'), false);
  assert.equal(RUN.validRun({ ...snap.run, zone: 9 }, 'combat'), false);
  assert.equal(RUN.validRun({ ...snap.run, over: true }, 'combat'), false);
  assert.equal(RUN.validRun(snap.run, 'inventada'), false);
});

test('una partida desada malmesa es repara', () => {
  const s = META.normalize({ sparks: -5, up: { vida: 99, inventada: 3 }, heroes: ['guilla', 'ningú'], hero: 'ningú', stats: { runs: 'x' } });
  assert.equal(s.sparks, 0);
  assert.equal(s.up.vida, META.UPGRADE.vida.cost.length);
  assert.equal(s.up.inventada, undefined);
  assert.deepEqual(s.heroes, ['fanaler', 'guilla']);
  assert.equal(s.hero, 'fanaler');
  assert.equal(s.stats.runs, 0);
  assert.deepEqual(META.normalize(null), META.newSave());
});

test('els herois es desbloquegen amb espurnes i tenen estadístiques pròpies', () => {
  const save = META.newSave();
  assert.equal(META.buyHero(save, 'guilla'), false);
  save.sparks = HEROES.guilla.cost;
  assert.equal(META.buyHero(save, 'guilla'), true);
  assert.equal(save.hero, 'guilla');
  assert.equal(save.sparks, 0);
  assert.equal(META.pickHero(save, 'roc'), false);
  const run = RUN.newRun(5, 'roc', {});
  const r = RUN.enterRoom(run, 'combat');
  const s = createRoom(r.spec);
  assert.equal(s.hero.maxHp, HEROES.roc.hp);
  assert.equal(s.mods.bonk, 1.5);
  assert.ok(s.hero.speed < 1);
});

test('cada heroi té la seva habilitat en ple vol, un cop per llançament', () => {
  const mk = (type) => room({ hero: { type }, enemies: [{ type: 'bolet', x: 20, y: 20, hp: 500 }, { type: 'rata', x: 92, y: 120, hp: 500 }] });
  const fly = (s, t) => {
    launch(s, UP, 0.8);
    for (let i = 0; i < t; i++) step(s, DT);
  };
  // Guilla: gira cap al punt tocat
  let s = mk('guilla');
  fly(s, 40);
  assert.equal(skill(s, 150, s.hero.y), true);
  assert.ok(s.hero.vx > 100 && Math.abs(s.hero.vy) < 1);
  assert.equal(skill(s, 10, 10), false);
  // Arna: torna a agafar embranzida
  s = mk('arna');
  fly(s, 150);
  const v0 = Math.hypot(s.hero.vx, s.hero.vy);
  assert.equal(skill(s, 0, 0), true);
  assert.ok(Math.hypot(s.hero.vx, s.hero.vy) > v0 * 1.15);
  // Roc: s'atura i colpeja al voltant
  s = mk('roc');
  s.hero.x = 80;
  s.hero.y = 140;
  launch(s, UP, 0.3);
  step(s, DT);
  assert.equal(skill(s, 0, 0), true);
  assert.ok(s.enemies.find((e) => e.type === 'rata').hp < 500);
  assert.equal(s.hero.braking, true);
  // Fanaler: es clava
  s = mk('fanaler');
  fly(s, 40);
  assert.equal(skill(s, 0, 0), true);
  assert.equal(s.hero.braking, true);
});

test('el segon alè aixeca l’heroi i atordeix els enemics', () => {
  const s = room({ hero: { type: 'fanaler', hp: 1 }, start: [80, 100], enemies: [{ type: 'rata', x: 80, y: 80, hp: 500 }] });
  launch(s, Math.PI / 2, 0.17);
  s.hero.vx = s.hero.vy = 0;
  settle(s);
  assert.equal(s.phase, 'dead');
  assert.equal(revive(s, RUN.RULES.reviveHp), true);
  assert.equal(s.phase, 'aim');
  assert.equal(s.hero.hp, RUN.RULES.reviveHp);
  assert.ok(s.enemies.every((e) => e.stun > 0));
  assert.equal(threats(s).length, 0);
});

test('cada heroi puja de nivell amb l’experiència de les seves partides', () => {
  const save = META.newSave();
  assert.deepEqual(META.heroLevel(save, 'fanaler'), { level: 1, into: 0, need: HL.xpNeed(1) });
  // Una partida curta dona experiència per sales, enemics i caps finals; la fondària hi suma
  const run = { hero: 'fanaler', rooms: 5, kills: 12, zone: 0, won: false, level: 0 };
  assert.equal(HL.xpOf(run), 4 * 4 + 12);
  assert.equal(HL.xpOf({ ...run, zone: 1 }), 4 * 4 + 12 + 20);
  assert.equal(HL.xpOf({ ...run, level: 2 }), Math.round((4 * 4 + 12) * 1.5));
  assert.equal(HL.xpOf({ ...run, zone: 2, rooms: 18, won: true }), 18 * 4 + 12 + 60);
  // Amb prou experiència puja de nivell i diu què ha guanyat
  const r = META.bankXp(save, { ...run, kills: 160 });
  assert.equal(r.from.level, 1);
  assert.equal(r.to.level, 3);
  assert.deepEqual(r.ups.map((u) => u.kind), ['atk', 'rank']);
  assert.equal(r.ups[1].title, 'Clavada II');
  assert.equal(META.heroLevel(save, 'guilla').level, 1, 'l’experiència és de cada heroi');
  assert.equal(META.heroNext(save, 'fanaler').level, 4);
  // El nivell té un màxim i el desat el respecta
  save.xp.fanaler = 1e9;
  const fixed = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.equal(fixed.xp.fanaler, HL.XP_MAX);
  assert.deepEqual(META.heroLevel(fixed, 'fanaler'), { level: HL.HERO_MAX, into: 0, need: null });
  assert.equal(META.heroNext(fixed, 'fanaler'), null);
  assert.deepEqual(META.normalize({ xp: { fanaler: -5, ningu: 40, roc: 'x' } }).xp, {});
  // Cada nivell dona alguna cosa, i tots els herois tenen el camí sencer
  for (const id of META.HERO_IDS) {
    for (let l = 2; l <= HL.HERO_MAX; l++) assert.ok(HL.rewardAt(id, l).title, `${id} nivell ${l}`);
    const g = HL.gains(id, HL.HERO_MAX);
    assert.deepEqual([g.atk, g.hp, g.rank, g.mods.length], [3, 2, 3, 2]);
    assert.deepEqual(HL.gains(id, 1), { atk: 0, hp: 0, rank: 0, mods: [] });
  }
});

test('el nivell de l’heroi entra a la partida: atac, cors, avantatges i rang de l’habilitat', () => {
  const base = RUN.newRun(5, 'fanaler', {}, 0);
  const top = RUN.newRun(5, 'fanaler', {}, 0, HL.HERO_MAX);
  assert.equal(base.hl, 1);
  assert.equal(top.baseMaxHp, base.baseMaxHp + 2);
  const a = RUN.enterRoom(base, 'combat').spec;
  const b = RUN.enterRoom(top, 'combat').spec;
  assert.equal(b.hero.atk, a.hero.atk + 3);
  assert.equal(a.hero.rank, 0);
  assert.equal(b.hero.rank, 3);
  assert.equal(b.mods.aim, a.mods.aim + 1);
  assert.equal(b.mods.first, 1.25);
  // Una partida desada abans dels nivells d'heroi es pot reprendre igualment
  const old = JSON.parse(JSON.stringify(base));
  delete old.hl;
  assert.equal(RUN.validRun(old, 'combat'), true);
  assert.equal(RUN.enterRoom(old, 'combat').spec.hero.rank, 0);
  assert.equal(RUN.validRun({ ...old, hl: 99 }, 'combat'), false);
});

test('els rangs milloren l’habilitat de cada heroi', () => {
  const mk = (type, rank, enemies) => room({ hero: { type, rank }, start: [80, 200], enemies });
  const fly = (s, steps, ang = UP) => {
    launch(s, ang, 1);
    for (let i = 0; i < steps && s.phase === 'flight'; i++) step(s, DT);
  };
  // Fanaler: sense rang la clavada no fa mal; amb rang colpeja al voltant, i al rang 3 atordeix
  const near = () => [{ type: 'rata', x: 100, y: 150, hp: 500 }];
  const stab = (rank) => {
    s = mk('fanaler', rank, near());
    s.hero.y = 150;
    launch(s, UP, 0.3);
    step(s, DT);
    assert.equal(skill(s, 0, 0), true);
    return 500 - s.enemies[0].hp;
  };
  let s;
  assert.equal(stab(0), 0);
  assert.equal(s.hero.braking, true);
  assert.deepEqual([stab(1), stab(2)], [4, 5]);
  assert.equal(s.enemies[0].stun, 0);
  assert.equal(stab(3), 7);
  assert.ok(s.enemies[0].stun > 0, 'al rang 3 atordeix');
  // Guilla: al rang 2 gira dues vegades per llançament; al rang 3 cada gir compta com un rebot
  s = mk('guilla', 0, []);
  fly(s, 10);
  assert.equal(skill(s, 150, s.hero.y), true);
  assert.equal(skill(s, 10, s.hero.y), false);
  s = mk('guilla', 2, []);
  fly(s, 10);
  assert.equal(skill(s, 150, s.hero.y), true);
  assert.equal(skill(s, 10, s.hero.y), true);
  assert.ok(s.hero.vx < 0);
  assert.equal(skill(s, 150, s.hero.y), false);
  s = mk('guilla', 3, []);
  fly(s, 10);
  const r0 = s.shot.rebots;
  skill(s, 150, s.hero.y);
  assert.equal(s.shot.rebots, r0 + 1);
  // Arna: l'aleteig compta com un rebot; al rang 2 deixa travessar un enemic més; al rang 3 n'hi ha dos per llançament
  s = mk('arna', 2, []);
  fly(s, 10);
  const p0 = s.shot.pierce;
  const a0 = s.shot.rebots;
  assert.equal(skill(s, 0, 0), true);
  assert.equal(s.shot.pierce, p0 + 1);
  assert.equal(s.shot.rebots, a0 + 1);
  assert.equal(skill(s, 0, 0), false);
  s = mk('arna', 3, []);
  fly(s, 10);
  assert.equal(skill(s, 0, 0), true);
  assert.equal(skill(s, 0, 0), true);
  assert.equal(skill(s, 0, 0), false);
  // Roc: el terratrèmol fa més mal i arriba més lluny a cada rang
  const far = () => [{ type: 'rata', x: 80 + 42, y: 150, hp: 500 }];
  const quake = (rank) => {
    s = mk('roc', rank, far());
    s.hero.y = 150;
    launch(s, UP, 0.3);
    step(s, DT);
    skill(s, 0, 0);
    return 500 - s.enemies[0].hp;
  };
  assert.equal(quake(0), 0, 'sense rang no hi arriba');
  assert.equal(quake(1), 0, 'al rang 1 encara no');
  assert.equal(quake(2), 6);
  assert.equal(quake(3), 7);
});

test('el Cremallot deixa flames que esclaten quan s’atura, més fort com més rebots', () => {
  const mk = (rank, enemies) => room({ hero: { type: 'cremallot', rank }, enemies });
  // La flama queda on era l'heroi i no fa res fins que s'atura
  let s = mk(0, [{ type: 'bolet', x: 80, y: 160, hp: 500 }]);
  s.rec = true;
  s.hero.y = 170;
  s.hero.x = 110;
  launch(s, UP, 0.9);
  step(s, DT);
  assert.equal(skill(s, 0, 0), true);
  assert.equal(s.shot.flames.length, 1);
  assert.equal(skill(s, 0, 0), false, 'una sola flama sense rang');
  assert.equal(s.enemies[0].hp, 500, 'encara no ha esclatat');
  settle(s);
  const boom = s.events.filter((e) => e.t === 'burst' && e.what === 'metxa');
  assert.equal(boom.length, 1);
  assert.ok(Math.abs(boom[0].x - 110) < 6 && Math.abs(boom[0].y - 170) < 8, 'esclata on es va deixar');
  assert.ok(s.enemies[0].hp < 500, 'fa mal a qui té a prop');
  assert.notEqual(s.phase, 'flight');
  // Lluny de la flama no fa res
  s = mk(0, [{ type: 'bolet', x: 20, y: 30, hp: 500 }]);
  s.hero.y = 170;
  launch(s, 0, 0.3);
  step(s, DT);
  skill(s, 0, 0);
  settle(s);
  assert.equal(s.enemies[0].hp, 500);
  // Com més rebots, més fort: la mateixa flama amb més rebots comptats
  const blast = (rank, rebots) => {
    s = mk(rank, [{ type: 'bolet', x: 80, y: 176, hp: 500 }]);
    s.hero.x = 80;
    s.hero.y = 200;
    launch(s, Math.PI / 2, 0.2);
    step(s, DT);
    skill(s, 0, 0);
    s.shot.rebots = rebots;
    s.rec = true;
    s.events = [];
    while (s.phase === 'flight' && !s.events.some((e) => e.t === 'burst')) step(s, DT);
    return s;
  };
  const dmg = (rank, rebots) => {
    const q = blast(rank, rebots);
    return { lost: 500 - q.enemies[0].hp, stun: q.enemies[0].stun };
  };
  const a = dmg(0, 0);
  const b = dmg(0, 6);
  assert.ok(a.lost > 0 && b.lost > a.lost, `amb rebots ha de fer més mal: ${a.lost} → ${b.lost}`);
  assert.ok(dmg(1, 0).lost > a.lost, 'el rang 1 fa més mal');
  assert.equal(a.stun, 0);
  // Rang 2: dues flames; rang 3: atordeix
  s = mk(2, []);
  s.hero.y = 170;
  launch(s, UP, 0.9);
  step(s, DT);
  assert.equal(skill(s, 0, 0), true);
  for (let i = 0; i < 20; i++) step(s, DT);
  assert.equal(skill(s, 0, 0), true);
  assert.equal(skill(s, 0, 0), false);
  assert.equal(s.shot.flames.length, 2);
  s.rec = true;
  s.events = [];
  settle(s);
  assert.equal(s.events.filter((e) => e.t === 'burst' && e.what === 'metxa').length, 2, 'esclaten totes dues');
  const r3 = mk(3, [{ type: 'rata', x: 80, y: 176, hp: 500 }]);
  r3.hero.y = 200;
  launch(r3, Math.PI / 2, 0.2);
  step(r3, DT);
  skill(r3, 0, 0);
  while (r3.phase === 'flight') step(r3, DT);
  assert.ok(r3.enemies[0].hp < 500);
});

test('el Pescallunes estira els enemics cap a ell; els pesants, menys', () => {
  const mk = (rank, enemies) => room({ hero: { type: 'pescallunes', rank }, enemies });
  const pull = (rank, type, dist, mass) => {
    const s = mk(rank, [{ type, x: 80 + dist, y: 120, hp: 500 }]);
    s.hero.y = 120;
    launch(s, UP, 0.5);
    step(s, DT);
    const e = s.enemies[0];
    if (mass) e.mass = mass;
    const x0 = e.x;
    const ok = skill(s, 0, 0);
    return { ok, s, e, x0, vx: e.vx };
  };
  // Un enemic lleuger a prop surt cap a l'heroi; l'heroi no perd velocitat
  let q = pull(0, 'rata', 40);
  assert.equal(q.ok, true);
  assert.ok(q.vx < -50, 'la rata ha de sortir cap a l’heroi: ' + q.vx);
  assert.equal(q.s.hero.braking, false);
  assert.equal(q.e.hp, 500, 'sense rang no fa mal');
  assert.equal(skill(q.s, 0, 0), false, 'una estrebada per llançament');
  settle(q.s);
  assert.ok(q.e.x < q.x0 - 15, `ha d’acabar més a prop: ${q.x0} → ${q.e.x}`);
  // Massa lluny no l'agafa
  q = pull(0, 'rata', 90);
  assert.equal(q.vx, 0);
  // Un de pesant es mou molt menys
  const light = pull(0, 'rata', 40).vx;
  const heavy = pull(0, 'banyut', 40).vx;
  assert.ok(Math.abs(heavy) < Math.abs(light) * 0.4, `el pesant s’ha de moure menys: ${light} / ${heavy}`);
  // Rangs: fa mal, atordeix i n'hi ha dues
  q = pull(1, 'rata', 40);
  assert.equal(500 - q.e.hp, Math.round(HEROES.pescallunes.atk * 0.3));
  assert.equal(q.e.stun, 0);
  q = pull(2, 'rata', 40);
  assert.ok(q.e.stun > 0);
  q = pull(3, 'rata', 40);
  assert.equal(skill(q.s, 0, 0), true);
  assert.equal(skill(q.s, 0, 0), false);
  // Estirar un enemic per sobre d'un forat el fa caure
  const s = room({ hero: { type: 'pescallunes' }, enemies: [{ type: 'rata', x: 128, y: 120, hp: 500 }], pits: [{ x: 102, y: 120, rx: 14, ry: 12 }] });
  s.hero.y = 120;
  s.hero.x = 70;
  s.rec = true;
  launch(s, UP, 0.5);
  step(s, DT);
  skill(s, 0, 0);
  settle(s);
  assert.ok(s.events.some((e) => e.t === 'fall'), 'la rata ha de caure al forat');
});

test('cada heroi té el seu dibuix, la seva forma de bola i el seu retrat', () => {
  for (const id of META.HERO_IDS) {
    const h = HEROES[id];
    assert.ok(SPRITES[h.sprite] && SPRITES[h.ball], `${id}: falta algun dibuix`);
    assert.ok(hasPortrait(id), `${id}: falta el retrat`);
    assert.equal(h.ranks.length, 3, `${id}: tres rangs d'habilitat`);
    assert.equal(h.perks.length, 2, `${id}: dos avantatges`);
    assert.ok(h.alt && h.alt.name && h.alt.desc && h.alt.tap, `${id}: falta la variant de l'habilitat`);
    assert.equal(MESTRIA.REPTES[id].length, 3, `${id}: tres reptes`);
  }
});

test('cada heroi té una variant de l’habilitat que canvia com es juga', () => {
  const mk = (type, alt, rank, enemies = []) => room({ hero: { type, rank, alt }, enemies });
  const speed = (s) => Math.hypot(s.hero.vx, s.hero.vy);
  const bursts = (s, what) => s.events.filter((e) => e.t === 'burst' && e.what === what).length;
  // Fanaler · Clavada carregada: no colpeja, i el llançament següent surt amb 2 rebots comptats
  for (const alt of [false, true]) {
    const s = mk('fanaler', alt, 2, [{ type: 'bolet', x: 80, y: 150, hp: 500 }]);
    s.rec = true;
    s.hero.y = 170;
    launch(s, 0, 0.6);
    step(s, DT);
    assert.equal(skill(s, 0, 0), true);
    assert.equal(bursts(s, 'clavada'), alt ? 0 : 1);
    assert.equal(s.enemies[0].hp < 500, !alt);
    assert.equal(s.carry || 0, alt ? 2 : 0);
    settle(s);
    launch(s, Math.PI, 0.3);
    assert.equal(s.shot.rebots, alt ? 2 : 0, 'rebots de sortida');
    assert.equal(s.carry, 0, 'la càrrega es gasta');
  }
  // Guilla · Gir fantasma: el gir conserva menys velocitat i travessa un enemic
  const gir = (alt) => {
    const s = mk('guilla', alt, 1);
    launch(s, UP, 1);
    step(s, DT);
    skill(s, 150, s.hero.y);
    return { v: speed(s), pierce: s.shot.pierce };
  };
  assert.ok(Math.abs(gir(true).v / gir(false).v - HEROES.guilla.alt.keep) < 0.01);
  assert.equal(gir(true).pierce, gir(false).pierce + 1);
  // Arna · Mitja volta: torna pel mateix camí, amb menys embranzida
  const flap = (alt) => {
    const s = mk('arna', alt, 0);
    launch(s, UP, 1);
    for (let i = 0; i < 30; i++) step(s, DT);
    skill(s, 0, 0);
    return s.hero;
  };
  assert.ok(flap(false).vy < 0 && flap(true).vy > 0, 'amb la variant ha de girar cua');
  assert.ok(Math.abs(flap(true).vy + flap(false).vy * HEROES.arna.alt.keep) < 0.01);
  const twice = (alt) => {
    const s = mk('arna', alt, 3);
    launch(s, UP, 1);
    step(s, DT);
    return [skill(s, 0, 0), skill(s, 0, 0)];
  };
  assert.deepEqual(twice(false), [true, true]);
  assert.deepEqual(twice(true), [true, false], 'amb la variant, un sol aleteig per llançament');
  // Roc · Rèplica: no s'atura, i el terratrèmol fa la meitat de mal
  const quake = (alt) => {
    const s = mk('roc', alt, 0, [{ type: 'bolet', x: 100, y: 190, hp: 500 }]);
    launch(s, UP, 1);
    step(s, DT);
    skill(s, 0, 0);
    return { lost: 500 - s.enemies[0].hp, braking: s.hero.braking };
  };
  assert.equal(quake(false).braking, true);
  assert.equal(quake(true).braking, false);
  assert.equal(quake(true).lost, Math.max(1, Math.round(quake(false).lost * 0.5)));
  // Cremallot · Guspira: la flama esclata a l'acte, amb menys força, i no en queda cap a terra
  const spark = (alt) => {
    const s = mk('cremallot', alt, 0, [{ type: 'bolet', x: 80, y: 176, hp: 500 }]);
    s.rec = true;
    launch(s, Math.PI / 2, 0.2);
    step(s, DT);
    skill(s, 0, 0);
    const now = bursts(s, 'metxa');
    const left = (s.shot.flames || []).length;
    settle(s);
    return { now, left, lost: 500 - s.enemies[0].hp, total: bursts(s, 'metxa') };
  };
  const a = spark(false);
  const b = spark(true);
  assert.deepEqual([a.now, a.left, a.total], [0, 1, 1]);
  assert.deepEqual([b.now, b.left, b.total], [1, 0, 1]);
  assert.ok(b.lost > 0 && b.lost < a.lost, `la guspira fa menys mal: ${a.lost} / ${b.lost}`);
  // Pescallunes · Reflux: empeny cap enfora en lloc d'estirar
  const tide = (alt) => {
    const s = mk('pescallunes', alt, 1, [{ type: 'rata', x: 120, y: 120, hp: 500 }]);
    s.rec = true;
    s.hero.y = 120;
    launch(s, UP, 0.5);
    step(s, DT);
    skill(s, 0, 0);
    const ev = s.events.find((e) => e.t === 'skill');
    return { vx: s.enemies[0].vx, lost: 500 - s.enemies[0].hp, n: ev.n, alt: ev.alt };
  };
  assert.ok(tide(false).vx < -50 && tide(true).vx > 50, `${tide(false).vx} / ${tide(true).vx}`);
  assert.equal(tide(true).lost, tide(false).lost, 'el mal del rang es manté');
  assert.deepEqual([tide(true).n, tide(true).alt, tide(false).alt], [1, true, false]);
  // La variant només entra a la sala si la partida la porta
  const run = RUN.newRun(5, 'roc', {}, 0, 1, true);
  assert.equal(createRoom(RUN.enterRoom(run, 'combat').spec).hero.alt, true);
  assert.equal(createRoom(RUN.enterRoom(RUN.newRun(5, 'roc'), 'combat').spec).hero.alt, false);
});

test('els reptes de cada heroi compten el que fa i obren la variant', () => {
  const feedAll = (run, s, base) => {
    let done = -1;
    for (const ev of s.events.splice(0)) {
      const i = MESTRIA.feed(run, ev, s, base);
      if (i >= 0) done = i;
    }
    return done;
  };
  // Pescallunes: una estrebada que mou tres enemics i en fa caure un al forat
  let run = RUN.newRun(1, 'pescallunes');
  MESTRIA.enterRoom(run);
  let s = room({
    hero: { type: 'pescallunes' },
    enemies: [{ type: 'rata', x: 128, y: 120, hp: 500 }, { type: 'rata', x: 70, y: 80, hp: 500 }, { type: 'rata', x: 30, y: 120, hp: 500 }],
    pits: [{ x: 102, y: 120, rx: 14, ry: 12 }],
  });
  s.rec = true;
  s.events = [];
  s.hero.x = 70;
  s.hero.y = 120;
  launch(s, UP, 0.5);
  step(s, DT);
  skill(s, 0, 0);
  settle(s);
  feedAll(run, s);
  assert.equal(run.trk.add[0], 1, 'Bona pesca: tres enemics moguts');
  assert.equal(run.trk.add[1], 1, 'Al cove: un enemic al forat');
  // Cremallot: una flama que toca dos enemics, i els que mata
  run = RUN.newRun(1, 'cremallot');
  MESTRIA.enterRoom(run);
  s = room({ hero: { type: 'cremallot' }, enemies: [{ type: 'rata', x: 70, y: 178, hp: 2 }, { type: 'rata', x: 92, y: 178, hp: 500 }] });
  s.rec = true;
  s.events = [];
  launch(s, Math.PI / 2, 0.2);
  step(s, DT);
  skill(s, 0, 0);
  settle(s);
  feedAll(run, s);
  assert.equal(run.trk.add[0], 1, 'Bona metxa: dos tocats amb una flama');
  assert.equal(run.trk.add[2], 1, 'Cremat: un enemic mort per la flama');
  // Fanaler: sales sense rebre mal, clavades a tocar d'un enemic i dos morts d'un llançament
  run = RUN.newRun(1, 'fanaler');
  MESTRIA.enterRoom(run);
  const near = { enemies: [{ alive: true, x: 100, y: 100, r: 6 }] };
  const say = (list, base, st = near) => list.map((ev) => MESTRIA.feed(run, ev, st, base)).find((i) => i >= 0) ?? -1;
  say([{ t: 'launch' }, { t: 'brake', x: 100, y: 130 }, { t: 'kill', src: 'hero' }, { t: 'fall' }, { t: 'land', rebots: 3 }, { t: 'clear' }]);
  assert.deepEqual(run.trk.add, [1, 1, 1]);
  MESTRIA.enterRoom(run);
  say([{ t: 'launch' }, { t: 'brake', x: 100, y: 190 }, { t: 'kill', src: 'hero' }, { t: 'hurt', dmg: 1 }, { t: 'land', rebots: 0 }, { t: 'clear' }]);
  assert.deepEqual(run.trk.add, [1, 1, 1], 'amb mal rebut, lluny de l’enemic i un sol mort no suma res');
  MESTRIA.enterRoom(run);
  assert.equal(say([{ t: 'clear' }]), -1, 'una sala sense enemics no compta');
  assert.deepEqual(run.trk.add, [1, 1, 1]);
  // En arribar a la xifra, avisa de quin repte s'ha completat
  MESTRIA.enterRoom(run);
  assert.equal(say([{ t: 'launch' }, { t: 'kill', src: 'hero' }, { t: 'land', rebots: 0 }, { t: 'clear' }], [8, 0, 0]), 0);
  // En acabar la partida l'avenç passa al desat; amb els tres reptes fets s'obre la variant
  const save = META.newSave();
  assert.equal(META.setAlt(save, 'fanaler', true), false, 'la variant no es pot triar abans d’obrir-la');
  let got = META.bankMastery(save, run);
  assert.deepEqual(save.reptes.fanaler, [2, 1, 1]);
  assert.deepEqual(got.rows.map((r) => [r.name, r.n, r.gain, r.fresh]), [['Bon lloc', 2, 2, false], ['A tocar', 1, 1, false], ['Dos d’un cop', 1, 1, false]]);
  assert.equal(got.opened, null);
  assert.deepEqual(META.bankMastery(save, run).rows, [], 'no es compta dues vegades');
  save.reptes.fanaler = [10, 20, 7];
  run.trk.add = [3, 0, 1];
  got = META.bankMastery(save, run);
  assert.deepEqual(save.reptes.fanaler, [10, 20, 8], 'no passa de la xifra del repte');
  assert.deepEqual(got.rows.map((r) => [r.name, r.fresh]), [['Dos d’un cop', true]]);
  assert.equal(got.opened, 'Clavada carregada');
  assert.equal(META.usesAlt(save, 'fanaler'), false, 'oberta, però encara no triada');
  assert.equal(META.setAlt(save, 'fanaler', true), true);
  assert.equal(META.usesAlt(save, 'fanaler'), true);
  // El desat es repara: xifres fora de mida i variants que no són obertes
  const fixed = META.normalize({ ...JSON.parse(JSON.stringify(save)), reptes: { fanaler: [99, 20, 8], roc: [5, 'x', -3], ningu: [1, 1, 1] }, alt: { fanaler: true, roc: true } });
  assert.deepEqual(fixed.reptes, { fanaler: [10, 20, 8], roc: [5, 0, 0] });
  assert.deepEqual(fixed.alt, { fanaler: true });
  assert.deepEqual(META.normalize({}).reptes, {});
});

test('als passadissos, els passos entre murs queden lliures de forats i pedres', () => {
  let checked = 0;
  for (let seed = 1; seed <= 150; seed++) {
    const run = RUN.newRun(seed);
    run.zone = seed % 3;
    run.step = 3;
    const sp = RUN.enterRoom(run, 'hard', { shape: 'passadis' }).spec;
    const walls = sp.props.filter((p) => p.type === 'mur');
    // Els passos: a la essa, la banda que el mur deixa oberta; amb el mur al mig, els dos costats
    const gaps = [];
    for (const y of new Set(walls.map((w) => w.y))) {
      const xs = walls.filter((w) => w.y === y).map((w) => w.x);
      if (Math.min(...xs) < 30) gaps.push([178 - 38, y, 26]);
      else if (Math.max(...xs) > 148) gaps.push([38, y, 26]);
      else gaps.push([18, y, 16], [178 - 18, y, 16]);
    }
    for (const [gx, gy, gr] of gaps) {
      checked++;
      for (const pit of sp.pits) assert.ok(Math.hypot(pit.x - gx, pit.y - gy) >= gr, `forat al pas (llavor ${seed})`);
      for (const p of sp.props) if (PROPS[p.type].solid && p.type !== 'mur' && p.type !== 'esquerda') assert.ok(Math.hypot(p.x - gx, p.y - gy) >= gr, `${p.type} al pas (llavor ${seed})`);
    }
  }
  assert.ok(checked > 100, `passos comprovats: ${checked}`);
});

test('la paret esquerdada s’obre amb dos cops de l’heroi i dona or i espurnes', () => {
  const s = room({ start: [60, 150], enemies: [{ type: 'rata', x: 150, y: 40, hp: 500 }], props: [{ type: 'esquerda', x: 3, y: 150 }] });
  s.rec = true;
  const wall = s.props.find((p) => p.type === 'esquerda');
  s.events = [];
  shoot(s, Math.PI, 0.5);
  assert.ok(types(s).includes('crack'), 'el primer cop l’esquerda');
  assert.equal(wall.alive, true);
  assert.equal(wall.hp, 1);
  assert.equal(s.gold, 0);
  s.hero.x = 60;
  s.hero.y = 150;
  s.events = [];
  shoot(s, Math.PI, 0.5);
  const ev = s.events.find((e) => e.t === 'smash' && e.type === 'esquerda');
  assert.ok(ev, 'el segon cop l’obre');
  assert.equal(wall.alive, false);
  assert.ok(ev.gold >= PROPS.esquerda.gold[0] && ev.gold <= PROPS.esquerda.gold[1] * 2, `or ${ev.gold}`);
  assert.equal(s.sparks, PROPS.esquerda.sparks);
  // Les sales la posen a la paret, on no hi hagi cap mur, i mai a la primera sala
  let seen = 0;
  for (let seed = 1; seed <= 60; seed++) {
    for (const shape of SHAPES) {
      const run = RUN.newRun(seed);
      run.step = 2;
      const r = RUN.enterRoom(run, 'combat', { shape, secret: true });
      const st = createRoom(r.spec);
      const w = st.props.filter((p) => p.type === 'esquerda');
      assert.ok(w.length <= 1);
      if (!w.length) continue;
      seen++;
      assert.ok(w[0].x === 3 || w[0].x === 175, `a la paret: x ${w[0].x}`);
      for (const p of st.props) if (p !== w[0] && p.hw) assert.equal(touches(p, w[0].x, w[0].y, w[0].r + 2), false, `tapada per un mur (${shape}, llavor ${seed})`);
      for (const e of st.enemies) assert.ok(Math.hypot(e.x - w[0].x, e.y - w[0].y) >= e.r + w[0].r - 0.5, 'un enemic a sobre');
    }
  }
  assert.ok(seen > 200, `massa poques sales amb secret: ${seen}`);
  const first = RUN.enterRoom(RUN.newRun(4), 'combat');
  assert.equal(first.spec.props.some((p) => p.type === 'esquerda'), false, 'la primera sala no té secret');
  let withSecret = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const run = RUN.newRun(seed);
    run.step = 3;
    if (RUN.enterRoom(run, 'combat').spec.props.some((p) => p.type === 'esquerda')) withSecret++;
  }
  assert.ok(withSecret > 400 * RUN.RULES.secret * 0.6 && withSecret < 400 * RUN.RULES.secret * 1.4, `sales amb secret: ${withSecret}/400`);
});

test('l’altar canvia vida per una relíquia, mai no mata i es fa servir un sol cop', () => {
  const run = RUN.newRun(7);
  run.step = 2;
  const r = RUN.enterRoom(run, 'altar');
  assert.ok(r.spec.enemies.length >= 3, 'l’altar és guardat per enemics');
  assert.equal(r.spec.shape, 'oberta');
  for (const e of r.spec.enemies) assert.ok(Math.hypot(e.x - 89, e.y - r.spec.props.find((p) => p.type === 'altar').y) > 14, 'un enemic a sobre de l’altar');
  // Amb enemics a la sala, tocar l'altar no fa res
  const bare = { ...r.spec, props: r.spec.props.filter((p) => p.type === 'altar'), pits: [], traps: [] };
  const busy = createRoom({ ...bare, enemies: [{ type: 'rata', x: 20, y: 30, hp: 500 }] });
  busy.rec = true;
  const a0 = busy.props.find((p) => p.type === 'altar');
  busy.events = [];
  shoot(busy, Math.atan2(a0.y - busy.hero.y, a0.x - busy.hero.x), 0.8);
  assert.equal(busy.events.some((e) => e.t === 'use'), false, 'no es pot fer cap ofrena fins que la sala és neta');
  assert.ok(busy.events.some((e) => e.t === 'bounce' && e.what === 'altar'), 'l’altar fa de paret');
  // Amb la sala neta, sí
  const s = createRoom({ ...bare, enemies: [] });
  s.rec = true;
  const a = s.props.find((p) => p.type === 'altar');
  assert.ok(a, 'la sala té un altar');
  assert.equal(s.phase, 'clear');
  const ang = Math.atan2(a.y - s.hero.y, a.x - s.hero.x);
  s.events = [];
  shoot(s, ang, 0.8);
  assert.ok(s.events.some((e) => e.t === 'use' && e.kind === 'altar'), 'tocar-lo obre l’ofrena');
  assert.ok(!a.used, 'mentre no es faci l’ofrena, s’hi pot tornar');
  // Les ofrenes: mai no es pot quedar sense vida
  const hp = s.hero.hp;
  const [small, big] = RUN.altarOffers(hp);
  assert.ok(small.cost < big.cost && small.luck < big.luck);
  assert.deepEqual(RUN.altarOffers(2).map((o) => o.ok), [false, false]);
  assert.deepEqual(RUN.altarOffers(3).map((o) => o.ok), [true, false]);
  assert.deepEqual(RUN.altarOffers(5).map((o) => o.ok), [true, true]);
  assert.equal(pay(s, hp), false, 'no es pot donar tota la vida');
  assert.equal(s.hero.hp, hp);
  assert.equal(pay(s, small.cost), true);
  assert.equal(s.hero.hp, hp - small.cost);
  assert.equal(s.stats.hurt, 0, 'l’ofrena no compta com a mal rebut');
  a.used = true;
  s.hero.x = r.spec.start[0];
  s.hero.y = r.spec.start[1];
  s.events = [];
  shoot(s, ang, 0.8);
  assert.equal(s.events.some((e) => e.t === 'use'), false, 'un cop fet servir, ja no dona res');
  // L'ofrena gran dona relíquies més rares
  const rare = (luck) => {
    let c = 0;
    for (let seed = 1; seed <= 300; seed++) c += RUN.offer(RUN.newRun(seed), 3, luck).filter((x) => x.rar > 1).length;
    return c;
  };
  assert.ok(rare(big.luck) > rare(small.luck) * 1.25, `${rare(big.luck)} contra ${rare(small.luck)}`);
});

test('les sales de repte només donen premi si es compleix la condició', () => {
  const kinds = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const run = RUN.newRun(seed);
    run.step = 2;
    const r = RUN.enterRoom(run, 'repte');
    const ch = r.spec.challenge;
    assert.ok(ch && ch.text, 'la sala porta la seva condició');
    kinds.add(ch.kind);
    if (ch.kind === 'torns') assert.ok(ch.n >= r.spec.enemies.length + 1, `torns ${ch.n} per a ${r.spec.enemies.length} enemics`);
    const again = RUN.enterRoom(Object.assign(RUN.newRun(seed), { step: 2 }), 'repte').spec.challenge;
    assert.deepEqual(again, ch, 'la mateixa llavor dona el mateix repte');
  }
  assert.deepEqual([...kinds].sort(), ['net', 'torns']);
  assert.equal(RUN.challengeDone({ kind: 'net' }, { turns: 30, hurt: 0 }), true);
  assert.equal(RUN.challengeDone({ kind: 'net' }, { turns: 2, hurt: 1 }), false);
  assert.equal(RUN.challengeDone({ kind: 'torns', n: 6 }, { turns: 6, hurt: 5 }), true);
  assert.equal(RUN.challengeDone({ kind: 'torns', n: 6 }, { turns: 7, hurt: 0 }), false);
  const run = RUN.newRun(1);
  assert.equal(RUN.rewardOf(run, 'repte', false), null, 'repte perdut: sense premi');
  assert.ok(RUN.rewardOf(run, 'repte', true).relics > 0);
  assert.equal(RUN.rewardOf(run, 'combat'), null);
  // El torn que es compta és el del llançament que neteja la sala
  const s = room({ enemies: [{ type: 'rata', x: 80, y: 120, hp: 1 }] });
  shoot(s, UP, 1);
  assert.equal(s.phase, 'clear');
  assert.equal(s.turn, 1, 'netejar al primer llançament és el torn 1');
  const t = room({ enemies: [{ type: 'rata', x: 80, y: 120, hp: 1 }] });
  shoot(t, 0, 0.3);
  const rat = t.enemies[0];
  shoot(t, Math.atan2(rat.y - t.hero.y, rat.x - t.hero.x), 1);
  assert.equal(t.phase, 'clear');
  assert.equal(t.turn, 2);
  // Les condicions es poden forçar per a les proves
  assert.equal(RUN.enterRoom(Object.assign(RUN.newRun(2), { step: 2 }), 'repte', { challenge: 'net' }).spec.challenge.kind, 'net');
  assert.equal(RUN.enterRoom(Object.assign(RUN.newRun(3), { step: 2 }), 'repte', { challenge: 'torns' }).spec.challenge.kind, 'torns');
});

test('a la sala maleïda tots els enemics que poden són campions i el premi és millor', () => {
  for (let seed = 1; seed <= 30; seed++) {
    for (let zone = 0; zone < 3; zone++) {
      const run = RUN.newRun(seed);
      run.zone = zone;
      run.step = 3;
      const r = RUN.enterRoom(run, 'maleida');
      const plain = r.spec.enemies.filter((e) => !e.trait);
      assert.ok(r.spec.enemies.length - plain.length >= 3, `massa pocs campions (zona ${zone + 1}, llavor ${seed})`);
      for (const e of plain) assert.equal(RUN.traitsFor(e.type).length, 0, `${e.type} podia ser campió`);
    }
  }
  const run = RUN.newRun(1);
  const m = RUN.rewardOf(run, 'maleida');
  const e = RUN.rewardOf(run, 'elite');
  assert.ok(m.luck > e.luck && m.sparks > e.sparks);
});

test('les portes ofereixen els tipus nous quan toca', () => {
  const count = (prep, runs = 400) => {
    const c = {};
    for (let seed = 1; seed <= runs; seed++) {
      const run = RUN.newRun(seed);
      prep(run);
      for (const k of RUN.nextDoors(run)) c[k] = (c[k] || 0) + 1;
    }
    return c;
  };
  // Al principi de la Cripta no hi ha sales maleïdes (encara no hi ha campions) ni reptes a la primera porta
  let c = count((run) => { run.step = 1; });
  assert.ok(!c.maleida, 'maleïda massa aviat');
  assert.ok(c.repte > 0, 'falta el repte');
  c = count((run) => { run.step = 3; });
  assert.ok(c.maleida > 0 && c.repte > 0 && c.altar > 0, JSON.stringify(c));
  // Cap tipus nou no tapa els de sempre
  for (const k of ['combat', 'hard', 'cofre']) assert.ok(c[k] > c.maleida, `${k} surt menys que la maleïda`);
  // Amb un sol cor no hi ha altar, i mai dos altars seguits
  c = count((run) => { run.step = 3; run.hp = 2; });
  assert.ok(!c.altar, 'altar sense vida per deixar-hi');
  c = count((run) => { run.step = 3; run.kind = 'altar'; });
  assert.ok(!c.altar, 'dos altars seguits');
  // Totes les portes tenen nom, icona i dibuix
  for (const k in RUN.KINDS) assert.ok(RUN.KINDS[k].name && (k === 'next' || (RUN.KINDS[k].hint && RUN.KINDS[k].hint.length <= 50)), `porta ${k}`);
  assert.equal(PROPS.font.heal, 4, 'la pista de la font diu dos cors');
  for (const k of ['altar', 'altar_usat', 'esquerda', 'esquerda_tocada']) assert.ok(SPRITES[k], `falta el dibuix ${k}`);
});

test('cada relíquia té nom, icona, preu i un efecte que la simulació coneix', () => {
  assert.ok(RELICS.length >= 40, `només hi ha ${RELICS.length} relíquies`);
  assert.equal(new Set(RELICS.map((r) => r.id)).size, RELICS.length, 'hi ha identificadors repetits');
  for (const r of RELICS) {
    assert.ok(r.name && r.desc && r.desc.length <= 110, `${r.id}: nom i descripció`);
    assert.ok(r.rar >= 1 && r.rar <= 4 && PRICE[r.rar] > 0 && rarityOf(r), `${r.id}: raresa`);
    assert.ok(hasIcon(r.id), `${r.id}: falta la icona`);
    for (const k of [...Object.keys(r.add || {}), ...Object.keys(r.mul || {})]) assert.ok(k in BASE_MODS, `${r.id}: efecte desconegut ${k}`);
    assert.ok(r.add || r.mul, `${r.id}: no fa res`);
    if (r.set) assert.ok(SETS[r.set], `${r.id}: conjunt desconegut`);
  }
  assert.ok(RELICS.filter((r) => r.curse).length >= 5, 'falten relíquies maleïdes');
  assert.ok(RELICS.filter((r) => r.rar === 4).length >= 3, 'falten relíquies llegendàries');
  for (const k in SETS) assert.ok(RELICS.filter((r) => r.set === k).length >= 5, `el conjunt ${k} té poques peces`);
  // Les partides desades amb relíquies noves es poden reprendre
  const run = RUN.newRun(3);
  for (const r of RELICS) RUN.addRelic(run, r.id);
  assert.equal(RUN.validRun(JSON.parse(JSON.stringify(run)), 'combat'), true);
});

test('les relíquies noves fan el que diuen', () => {
  const mods = (...ids) => computeMods(ids);
  const foe = (o = {}) => ({ type: 'rata', x: 80, y: 80, hp: 100, ...o });
  // Pic de miner: el doble d'or del que es trenca
  const gold = (m) => {
    const s = room({ start: [80, 200], props: [{ type: 'gerra', x: 80, y: 150 }], enemies: [foe({ x: 150, y: 30, hp: 900 })], mods: m });
    shoot(s, UP, 0.5);
    return s.gold;
  };
  assert.ok(gold(mods()) > 0 && gold(mods('pic')) === gold(mods()) * 2, `or ${gold(mods())} i ${gold(mods('pic'))}`);
  // Ganivet de rematar: mata qui quedaria per sota del 20 %, però no els guardians
  let s = room({ enemies: [foe()], mods: mods('ganivet') });
  const e = s.enemies[0];
  const base = heroDmg({ ...s, mods: mods(), shot: null }, e, 0, false);
  e.hp = base + 30;
  assert.equal(heroDmg({ ...s, shot: null }, e, 0, false), base, 'encara li queda massa vida');
  e.hp = base + 15;
  assert.equal(heroDmg({ ...s, shot: null }, e, 0, false), e.hp, 'el remata');
  e.boss = true;
  assert.equal(heroDmg({ ...s, shot: null }, e, 0, false), base, 'els guardians no es rematen');
  e.boss = false;
  e.hp = 100;
  // Ratxa: cada mort del mateix llançament suma atac
  const d0 = heroDmg({ ...s, mods: mods('ratxa'), shot: { kills: 0 } }, e, 0, false);
  const d2 = heroDmg({ ...s, mods: mods('ratxa'), shot: { kills: 2 } }, e, 0, false);
  assert.equal(d2 - d0, 8);
  // Emboscada: només el primer torn
  const first = heroDmg({ ...s, mods: mods('emboscada'), shot: null, turn: 1 }, e, 0, false);
  const later = heroDmg({ ...s, mods: mods('emboscada'), shot: null, turn: 2 }, e, 0, false);
  assert.ok(Math.abs(first - later * 1.6) <= 1 && later === base, `${first} i ${later}`);
  // Corona: un punt d'atac per relíquia (ella inclosa)
  assert.equal(mods('corona', 'oli', 'botes').atk, 3);
  // Moneda de l'avar: enemics amb un 20 % més de vida i el doble d'or
  s = room({ enemies: [{ type: 'rata', x: 80, y: 80 }], mods: mods('avar') });
  const plain = room({ enemies: [{ type: 'rata', x: 80, y: 80 }] });
  assert.equal(s.enemies[0].hp, Math.round(plain.enemies[0].hp * 1.2));
  assert.equal(mods('avar').gold, 2);
  // Rellotge empenyorat: dos llançaments de franc a cada sala i la meitat d'or
  s = room({ enemies: [foe()], mods: mods('rellotge') });
  assert.deepEqual([s.extra, s.mods.gold], [2, 0.5]);
  assert.equal(mods('rellotge', 'avar').gold, 0.5 * 2 * 1.25, 'amb la Moneda de l’avar es compensen, i totes dues són de la Fortuna');
  // Pacte de vidre i Cor de plom: canvien la vida màxima, que mai baixa d'un cor
  let run = RUN.newRun(4);
  const max0 = RUN.maxHpOf(run);
  RUN.addRelic(run, 'vidre');
  assert.deepEqual([RUN.maxHpOf(run), run.hp], [max0 - 2, max0 - 2]);
  assert.equal(RUN.modsOf(run).atkMul, 1.6);
  run.baseMaxHp = 2;
  assert.equal(RUN.maxHpOf(run), 2, 'la vida màxima no pot baixar d’un cor');
  run = RUN.newRun(4);
  run.hp = 2;
  RUN.addRelic(run, 'plom');
  assert.deepEqual([RUN.maxHpOf(run), run.hp, RUN.modsOf(run).healMul], [max0 + 4, 6, 0.5]);
  // ...i des de llavors les cures curen la meitat (una font de dos cors en dona un; mig cor no dona res)
  s = room({ mods: mods('plom'), hero: { hp: 2, maxHp: 6 } });
  assert.deepEqual([heal(s, 4), heal(s, 1), s.hero.hp], [2, 0, 4]);
  RUN.addRelic(run, 'cor');
  assert.equal(run.hp, 7, 'el Cor de vidre, després del de plom, cura mig cor en lloc d’un');
  // Ràbia: a cada sala, el primer cop rebut treu mig cor més (els altres, no)
  const prick = (m) => {
    const r = room({ enemies: [{ type: 'espinos', x: 80, y: 100, hp: 600 }], mods: m, hero: { hp: 6, maxHp: 6 } });
    const sp = r.enemies[0];
    if (!spiky(sp)) shoot(r, 0, 0.2); // si comença descansant, es deixa passar un torn lluny d'ell
    const hp = r.hero.hp;
    launch(r, Math.atan2(sp.y - r.hero.y, sp.x - r.hero.x), 1);
    for (let i = 0; i < 4000 && r.phase === 'flight' && !r.events.some((ev) => ev.t === 'prick'); i++) step(r, DT);
    return hp - r.hero.hp;
  };
  assert.ok(prick(mods()) > 0, 'l’espinós hauria de punxar');
  assert.equal(prick(mods('rabia')), prick(mods()) + 1);
  s = room({ enemies: [foe()], mods: mods('rabia') });
  assert.equal(s.frail, 1, 'un sol cop per sala');
  // Eco: cada cop es repeteix amb la meitat de mal
  s = room({ enemies: [foe({ x: 80, y: 100, hp: 900 })], mods: mods('eco') });
  shoot(s, UP, 0.6);
  const hits = s.events.filter((ev) => ev.t === 'hit');
  const hi = hits.findIndex((ev) => ev.src === 'hero');
  assert.ok(hi >= 0 && hits[hi + 1].src === 'eco' && hits[hi + 1].dmg === Math.max(1, Math.round(hits[hi].dmg * 0.5)), JSON.stringify(hits.slice(0, 3).map((h) => [h.src, h.dmg])));
  // Tempesta: cada rebot de paret fa mal a tots els enemics
  s = room({ start: [80, 200], enemies: [foe({ x: 30, y: 40, hp: 900 }), foe({ x: 150, y: 60, hp: 900 })], mods: mods('tempesta') });
  shoot(s, UP + 0.05, 1);
  const storms = s.events.filter((ev) => ev.t === 'storm').length;
  const zaps = s.events.filter((ev) => ev.t === 'hit' && ev.src === 'storm');
  assert.ok(storms >= 1 && zaps.length === storms * 2 && zaps.every((z) => z.dmg === 2), `${storms} rebots, ${zaps.length} cops`);
  // Baldufa: rebotar contra un enemic no frena
  const after = (m) => {
    const r = room({ enemies: [{ type: 'guardia', x: 80, y: 100, hp: 900 }], mods: m });
    launch(r, UP, 0.6);
    for (let i = 0; i < 4000 && r.phase === 'flight' && !r.events.some((ev) => ev.t === 'hit'); i++) step(r, DT);
    return Math.hypot(r.hero.vx, r.hero.vy);
  };
  assert.ok(after(mods('baldufa')) > after(mods()) * 1.04, `${after(mods('baldufa'))} contra ${after(mods())}`);
  // Segell del mercader: la botiga és més barata
  run = RUN.newRun(8);
  const potion = RUN.shopStock(run).find((it) => it.heal).price;
  RUN.addRelic(run, 'segell');
  assert.equal(RUN.shopStock(run).find((it) => it.heal).price, Math.round(potion * 0.75));
  // Trèvol: surten més relíquies bones
  const good = (ids) => {
    let c = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const r = RUN.newRun(seed);
      r.relics = ids.slice();
      c += RUN.offer(r, 3, 0).filter((x) => x.rar > 1 && !x.curse).length;
    }
    return c;
  };
  assert.ok(good(['trevol']) > good(['oli']) * 1.15, `${good(['trevol'])} contra ${good(['oli'])}`);
});

test('els conjunts donen un avantatge amb dues peces i un altre amb tres', () => {
  assert.equal(computeMods(['pedra']).atk, 3);
  assert.equal(computeMods(['pedra', 'guant']).atk, 3 + 2);
  assert.equal(computeMods(['pedra', 'guant', 'martell']).atk, 3 + 2 + 3);
  assert.equal(computeMods(['cor', 'bena']).maxHp, 2 + 2);
  assert.equal(computeMods(['cor', 'bena', 'escut']).healClear, 2);
  assert.ok(Math.abs(computeMods(['molla', 'mussol']).comboStep - 0.09) < 1e-9);
  assert.equal(computeMods(['bossa', 'pic']).gold, 1.3 * 1.25);
  assert.equal(computeMods(['bossa', 'rellotge']).gold, 1.3 * 0.5 * 1.25);
  // Peces de conjunts diferents no s'ajuden
  assert.equal(computeMods(['pedra', 'cor']).atk, 3);
  // El que diu la targeta abans d'agafar-la
  assert.equal(setGain(['pedra'], 'guant'), SETS.ferro.steps[0]);
  assert.equal(setGain(['pedra', 'guant'], 'martell'), SETS.ferro.steps[1]);
  assert.equal(setGain([], 'pedra'), null);
  assert.equal(setGain(['pedra', 'guant', 'martell'], 'tall'), null, 'amb quatre peces no hi ha cap pas nou');
  assert.equal(setGain(['pedra'], 'oli'), null, 'una relíquia sense conjunt');
  const st = setState(['pedra', 'guant', 'cor']);
  assert.deepEqual(st.map((x) => [x.id, x.n, x.steps.map((p) => p.on)]), [['ferro', 2, [true, false]], ['sang', 1, [false, false]]]);
  for (const k in SETS) assert.ok(SETS[k].name.startsWith('Conjunt ') && SETS[k].steps.length === 2 && SETS[k].steps[0].need === 2 && SETS[k].steps[1].need === 3, k);
});

test('les ofertes: una de maleïda a la sala maleïda i llegendàries només amb sort', () => {
  const count = (luck, o, runs = 600) => {
    const c = { curse: 0, leg: 0, n: 0 };
    for (let seed = 1; seed <= runs; seed++) {
      const list = RUN.offer(RUN.newRun(seed), 3, luck, o);
      assert.equal(new Set(list.map((r) => r.id)).size, 3);
      c.n += 3;
      c.curse += list.filter((r) => r.curse).length;
      c.leg += list.filter((r) => r.rar === 4).length;
      if (o && o.curse) assert.ok(list[2].curse && !list[0].curse && !list[1].curse, 'la maleïda ha de ser l’última i l’única');
    }
    return c;
  };
  const plain = count(0);
  assert.ok(plain.curse > 0 && plain.curse / plain.n < 0.12, `maleïdes ${plain.curse}/${plain.n}`);
  assert.ok(plain.leg / plain.n < 0.012, `llegendàries sense sort ${plain.leg}/${plain.n}`);
  const lucky = count(2.5);
  assert.ok(lucky.leg > plain.leg && lucky.leg / lucky.n > 0.012 && lucky.leg / lucky.n < 0.1, `llegendàries amb sort ${lucky.leg}/${lucky.n}`);
  assert.equal(count(1.5, { curse: true }).curse, 600);
  assert.equal(RUN.rewardOf(RUN.newRun(1), 'maleida').curse, true);
  // Si ja es porten totes les maleïdes, la sala maleïda ofereix relíquies normals
  const owned = RELICS.filter((r) => r.curse).map((r) => r.id);
  assert.equal(rollRelics(Math.random, owned, 3, 1, { curse: true }).filter((r) => r.curse).length, 0);
  // Quan en queden poques, se n'ofereixen les que hi ha
  assert.equal(rollRelics(Math.random, RELICS.slice(2).map((r) => r.id), 3, 0).length, 2);
});

test('la botiga ven una relíquia a cegues que no repeteix cap de les que ensenya', () => {
  let seen = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const run = RUN.newRun(seed);
    run.gold = 500;
    const stock = RUN.shopStock(run);
    const blind = stock.find((it) => it.blind);
    assert.ok(blind && blind.price === RUN.RULES.blind.price, 'la botiga ha de tenir la relíquia a cegues');
    const shown = stock.map((it) => it.relic).filter(Boolean);
    const r = RUN.blindRelic(run, shown);
    assert.ok(r && !shown.includes(r.id) && !run.relics.includes(r.id), `llavor ${seed}: ${r && r.id}`);
    if (r.rar > 1) seen++;
  }
  assert.ok(seen > 30 && seen < 110, `a cegues ha de sortir de tot: ${seen}/120 no comunes`);
  // El preu queda a prop del que costa una relíquia de mitjana: és una aposta, no una ganga
  assert.ok(RUN.RULES.blind.price > PRICE[1] && RUN.RULES.blind.price < PRICE[2]);
  // La botiga: dues relíquies a la vista, la relíquia a cegues i la poció
  assert.deepEqual(RUN.shopStock(RUN.newRun(2)).map((it) => (it.relic ? 'r' : it.blind ? 'cega' : 'pocio')), ['r', 'r', 'cega', 'pocio']);
  // Si ja es porten gairebé totes, no se'n ven cap a cegues
  const full = RUN.newRun(1);
  for (const r of RELICS.slice(0, RELICS.length - 3)) RUN.addRelic(full, r.id);
  assert.deepEqual(RUN.shopStock(full).map((it) => (it.relic ? 'r' : it.blind ? 'cega' : 'pocio')), ['r', 'r', 'r', 'pocio']);
  // Una relíquia que no existeix no s'afegeix
  RUN.addRelic(full, 'inventada');
  assert.equal(full.relics.includes('inventada'), false);
});

// ---------- Caps amb dues fases ----------

// Un cap a la sala, amb l'heroi a sota mateix i molta vida perquè les proves no depenguin dels reforços
const bossRoom = (type, hp = 1000) => {
  const s = room({ start: [89, 240], enemies: [{ type, x: 89, y: 60, hp, boss: true }] });
  s.hero.hp = s.hero.maxHp = 60;
  return [s, s.enemies[0]];
};
// Deixa passar un torn sense tocar el cap: un llançament curt cap a un costat
const pass = (s) => {
  s.events.length = 0;
  shoot(s, s.hero.x < 89 ? 0 : Math.PI, 0.2);
};
// Posa l'heroi sota el cap i el llança cap amunt
const strikeBoss = (s, e) => {
  s.hero.x = e.x;
  s.hero.y = Math.min(270, e.y + 90);
  s.events.length = 0;
  shoot(s, UP, 1);
};

test('tots els caps tenen segona fase, amb nom i dibuix propis', () => {
  for (const z of RUN.ZONES) {
    const p = ENEMIES[z.boss].phase2;
    assert.ok(p && p.name && SPRITES[p.sprite], z.boss);
    if (p.shut) assert.ok(SPRITES[p.shut], z.boss);
    assert.ok(ENEMIES[p.adds[0]] && p.adds[1] > 0, z.boss);
  }
});

test('a mitja vida el cap canvia de fase: el cop s’atura a la meitat, queda protegit i aquell torn no ataca', () => {
  const [s, e] = bossRoom('campana', 100);
  s.hero.atk = 400;
  const first = e.intent.kind;
  strikeBoss(s, e);
  assert.equal(e.phase, 2);
  assert.equal(e.hp, 50, 'un sol llançament no li treu més de la meitat');
  assert.ok(s.events.some((x) => x.t === 'phase'));
  const hits = s.events.filter((x) => x.t === 'hit' && x.id === e.id);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].dmg, 50);
  // No fa l'atac que tenia anunciat: crida reforços
  const strikes = s.events.filter((x) => x.t === 'strike' && x.id === e.id).map((x) => x.kind);
  assert.deepEqual(strikes, ['shift']);
  assert.notEqual(first, 'shift');
  assert.ok(s.enemies.some((x) => x.type === 'ratpenat'), 'reforços');
  // Quan li torna a tocar ja no està protegit i comença el segon repertori
  assert.equal(e.ward, false);
  assert.equal(e.intent.kind, 'peal');
  // Mentre canvia, la resta de cops del mateix llançament no li fan res
  const [s2, e2] = bossRoom('campana', 100);
  shift(s2, e2);
  s2.hero.x = e2.x;
  s2.hero.y = e2.y + 60;
  s2.events.length = 0;
  launch(s2, UP, 1);
  for (let i = 0; i < 4000 && s2.phase === 'flight' && !s2.events.some((x) => x.t === 'ward'); i++) step(s2, DT);
  assert.ok(s2.events.some((x) => x.t === 'ward'));
  assert.equal(e2.hp, 50);
});

test('un cap atordit rep el doble de mal', () => {
  const dmgOf = (open) => {
    const [s, e] = bossRoom('flor');
    e.phase = 2;
    e.open = open;
    s.events.length = 0;
    launch(s, UP, 1);
    for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((x) => x.t === 'hit'); i++) step(s, DT);
    return s.events.find((x) => x.t === 'hit').dmg;
  };
  assert.equal(OPEN, 2);
  assert.equal(dmgOf(true), dmgOf(false) * OPEN);
});

test('la campana esquerdada: dos repics que es complementen i un toc de morts que arriba a tot arreu', () => {
  const [s, e] = bossRoom('campana');
  shift(s, e);
  pass(s);
  assert.equal(e.intent.kind, 'peal');
  const a = threats(s).filter((z) => z.id === e.id);
  pass(s);
  assert.equal(e.intent.kind, 'peal');
  const b = threats(s).filter((z) => z.id === e.id);
  // On pica el primer repic no pica el segon, i a l'inrevés
  for (const d of [10, 45, 80]) assert.notEqual(a.some((z) => inZone(z, e.x, e.y + d)), b.some((z) => inZone(z, e.x, e.y + d)), `a ${d}`);
  pass(s);
  assert.equal(e.intent.kind, 'knell');
  assert.equal(e.intent.n, 2);
  assert.equal(threats(s).filter((z) => z.id === e.id).length, 0, 'el primer torn del compte enrere encara no pica');
  pass(s);
  assert.equal(e.intent.n, 1);
  const k = threats(s).find((z) => z.id === e.id);
  for (const [x, y] of [[4, 4], [174, 283], [89, 140]]) assert.ok(inZone(k, x, y));
  pass(s);
  const hurt = s.events.find((x) => x.t === 'hurt' && x.src === 'campana');
  assert.ok(hurt && hurt.dmg === 2, 'el toc de morts treu un cor');
  assert.equal(e.intent.kind, 'rebound');
});

test('el toc de morts es trenca a cops: la campana queda atordida un torn sencer', () => {
  const [s, e] = bossRoom('campana');
  shift(s, e);
  pass(s);
  pass(s);
  pass(s);
  assert.equal(e.intent.kind, 'knell');
  const need = e.intent.need;
  assert.equal(need, Math.round(e.maxHp * 0.13));
  s.hero.atk = need;
  const hp = s.hero.hp;
  strikeBoss(s, e);
  assert.ok(s.events.some((x) => x.t === 'break'));
  // Des que es trenca, els cops que queden del llançament ja compten el doble
  const hits = s.events.filter((x) => x.t === 'hit' && x.id === e.id && x.src === 'hero');
  if (hits.length > 1) assert.ok(hits[1].open);
  assert.equal(e.intent.kind, 'open');
  assert.equal(e.open, true);
  assert.ok(!s.events.some((x) => x.t === 'strike' && x.kind === 'knell'));
  assert.ok(!s.events.some((x) => x.t === 'hurt' && x.src === 'campana'), `vida ${hp} → ${s.hero.hp}`);
  pass(s);
  assert.equal(e.open, false);
  assert.equal(e.intent.kind, 'rebound');
});

test('l’envestida amb rebot: dues franges, la segona surt de la paret, i la campana acaba al final', () => {
  const [s, e] = bossRoom('campana');
  shift(s, e);
  e.mem.k = 4;
  pass(s);
  assert.equal(e.intent.kind, 'rebound');
  const [z1, z2] = threats(s).filter((z) => z.id === e.id);
  const ex = z1.x + Math.cos(z1.ang) * z1.len;
  const ey = z1.y + Math.sin(z1.ang) * z1.len;
  assert.ok(Math.hypot(ex - z2.x, ey - z2.y) < 0.01, 'la segona comença on acaba la primera');
  assert.ok(Math.abs(Math.cos(z1.ang) - Math.cos(z2.ang)) > 0.01 || Math.abs(Math.sin(z1.ang) - Math.sin(z2.ang)) > 0.01, 'canvia de direcció');
  const tx = z2.x + Math.cos(z2.ang) * z2.len;
  const ty = z2.y + Math.sin(z2.ang) * z2.len;
  pass(s);
  const d = s.events.find((x) => x.t === 'dash' && x.id === e.id);
  assert.ok(d && d.via, 'el salt passa pel punt de rebot');
  assert.ok(Math.hypot(d.x1 - tx, d.y1 - ty) < 30, 'acaba prop del final de la segona franja');
});

test('la flor desclosa: files d’arrels alternes, tancada punxa i després queda oberta', () => {
  const [s, e] = bossRoom('flor');
  shift(s, e);
  pass(s);
  assert.equal(e.intent.kind, 'rows');
  assert.equal(spiky(e), true);
  const rows1 = threats(s).filter((z) => z.id === e.id).map((z) => z.y);
  // Tancada: qui la toca es punxa i no li fa res
  const hp = e.hp;
  strikeBoss(s, e);
  assert.ok(s.events.some((x) => x.t === 'prick'));
  assert.equal(e.hp, hp);
  assert.equal(e.intent.kind, 'seeds');
  assert.equal(spiky(e), false);
  pass(s);
  assert.equal(e.intent.kind, 'spores');
  pass(s);
  assert.equal(e.intent.kind, 'open');
  assert.equal(e.open, true);
  pass(s);
  assert.equal(e.intent.kind, 'rows');
  const rows2 = threats(s).filter((z) => z.id === e.id).map((z) => z.y);
  assert.ok(rows1.length >= 6 && rows2.length >= 6);
  // Les files de la segona vegada cauen als passadissos que la primera deixava lliures
  for (const y of rows2) assert.ok(rows1.every((y1) => Math.abs(y1 - y) > 15), `fila ${y}`);
});

test('el forjador roent: tocar-lo crema un cop per llançament, la pluja deixa foc i cada volta en cauen més', () => {
  const [s, e] = bossRoom('forjador');
  shift(s, e);
  pass(s);
  assert.equal(e.intent.kind, 'rain');
  assert.equal(scalding(e), true);
  const n1 = threats(s).filter((z) => z.id === e.id).length;
  const hp = s.hero.hp;
  const boss = e.hp;
  s.hazards.length = 0;
  strikeBoss(s, e);
  assert.equal(s.events.filter((x) => x.t === 'scald').length, 1);
  assert.ok(e.hp < boss, 'el cop entra igualment');
  assert.ok(s.hero.hp <= hp - 1);
  assert.ok(s.hazards.filter((z) => z.kind === 'foc').length >= n1 - 1, 'cada brasa deixa foc');
  assert.equal(e.intent.kind, 'beam');
  assert.equal(threats(s).filter((z) => z.id === e.id).length, 6);
  pass(s);
  assert.equal(e.intent.kind, 'slam');
  assert.equal(scalding(e), false);
  pass(s);
  assert.equal(e.intent.kind, 'charge');
  pass(s);
  assert.equal(e.intent.kind, 'open');
  pass(s);
  assert.equal(e.intent.kind, 'rain');
  assert.equal(threats(s).filter((z) => z.id === e.id).length, n1 + 1);
});

console.log(`${n} proves correctes`);
