// Proves de les regles del combat, sense navegador. Ús: node tools/proves.mjs
// Es reparteixen soles en quatre processos alhora (FILS=1: en un de sol, i en ordre).
import assert from 'node:assert/strict';
import { createRoom, launch, settle, step, inZone, inPit, threats, armed, spiky, skill, revive, guarded, free, touches, pay, DT } from '../web/js/sim.js';
import { mirrored, glances, mirrorSpot, preview } from '../web/js/sim.js';
import { aiOf } from '../web/js/ai.js';
import { SHAPES } from '../web/js/rooms.js';
import { PROPS, TIPS } from '../web/js/data.js';
import { RW, THEMES, lamps as wallLamps } from '../web/js/scene.js';
import { rng } from '../web/js/ink.js';
import * as META from '../web/js/meta.js';
import { HEROES } from '../web/js/data.js';
import { ENEMIES, TRAITS, CHAMP, GRANAT_ELIT } from '../web/js/data.js';
import * as RUN from '../web/js/run.js';
import * as HL from '../web/js/herois.js';
import * as MESTRIA from '../web/js/mestria.js';
import * as ASSIST from '../web/js/assistencia.js';
import * as GUIA from '../web/js/guia.js';
import { rarDe as H_RAR, HERO_MAX } from '../web/js/herois.js';
import * as COFRES from '../web/js/cofres.js';
import * as MISSIONS from '../web/js/missions.js';
import * as ASSOL from '../web/js/assoliments.js';
import * as MONEDES from '../web/js/monedes.js';
import * as BOTIGA from '../web/js/botiga.js';
import * as COMPRES from '../web/js/compres.js';
import * as ANUNCIS from '../web/js/anuncis.js';
import * as APP from '../web/js/aplicacio.js';
import * as LLIU from '../web/js/lliuraments.js';
import * as PRO from '../web/js/productes.js';
import * as CORB from '../web/js/corb.js';
import * as TEMPORADA from '../web/js/temporada.js';
import * as VESTITS from '../web/js/vestits.js';
import * as MASMORRA from '../web/js/masmorra.js';
import * as ARENA from '../web/js/arena.js';
import * as SORRA from '../web/js/eixam-arena.js';
import { SPRITES } from '../web/js/art.js';
import { teBust } from '../web/js/bustos.js';
import * as FRAG from '../web/js/fragments.js';
import { TAULA } from '../web/js/taula-art.js';
import { RELICS, RELIC, FUSIONS, BASE_MODS, SETS, PRICE, computeMods, rollRelics, rarityOf, setGain, setState } from '../web/js/relics.js';
import { hasIcon } from '../web/js/icons.js';
import { heroDmg, heal, shift, scalding, mult, OPEN, RITME, cornered, pressa, goTo, clone } from '../web/js/sim.js';
import * as EIX from '../web/js/eixam.js';
import * as ED from '../web/js/eixam-dades.js';
const MAPES = ED.MAPES.filter((id) => !ED.NITS[id].sol); // els que tenen rellotge i portal: tots menys l'últim
import * as CAMP from '../web/js/eixam-camp.js';
import * as REAC from '../web/js/eixam-reaccions.js';
import * as TRO from '../web/js/eixam-troballes.js';
import * as PUJ from '../web/js/eixam-pujades.js';
import * as PROESA from '../web/js/proeses.js';
import * as MAPA from '../web/js/mapes.js';
import * as GRA from '../web/js/eixam-granats.js';
import * as RANG from '../web/js/rang.js';
import { CARES } from '../web/js/taula-cares.js';
import * as FOS from '../web/js/eixam-fosos.js';
import * as GY from '../web/js/eixam-ginys.js';
import * as I18 from '../web/js/i18n.js';
import { MARCS, COSTAT, CANTO, VORA, K } from '../web/js/taula-marcs.js';
import { EFECTES } from '../web/js/taula-efectes.js';
import { ATACS } from '../web/js/taula-atacs.js';
import { ANIMA } from '../web/js/taula-anima.js';
import { TIRES, VOLTA } from '../web/js/esclats.js';
import { TROSSOS } from '../web/js/eixam-joc.js';
import { esFerit } from '../web/js/eixam-dibuix.js';
import { createBot, think, play, triaArtefacte } from './eixam-bot.mjs';
import { escapa, alFar } from './escapa.mjs';

const room = (o = {}) => createRoom({ seed: 3, start: [80, 200], enemies: [], props: [], pits: [], traps: [], ...o });
const shoot = (s, ang, p = 1) => {
  launch(s, ang, p);
  settle(s);
  return s;
};
const UP = -Math.PI / 2;
const types = (s) => s.events.map((e) => e.t);
let n = 0;
// NOMES=«tros del nom»: passa només les proves que el porten (per anar de pressa mentre se n'escriu una)
const NOMES = process.env.NOMES || '';
// SEGUEIX=1: no s'atura a la primera que falla; les diu totes (per quan un canvi en toca moltes alhora)
const SEGUEIX = !!process.env.SEGUEIX;
const fallen = [];
// PART=2/4: només la segona de quatre parts. Cada prova llarga (les que juguen nits senceres) va a una part, i les curtes, totes a l'última
const [PART, PARTS] = (process.env.PART || '1/1').split('/').map(Number);
if (!process.env.PART && !NOMES && process.env.FILS !== '1') {
  const { spawn } = await import('node:child_process');
  const { fileURLToPath } = await import('node:url');
  const part = (i) => new Promise((ok) => {
    const k = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, PART: `${i}/4` } });
    let out = '';
    for (const c of [k.stdout, k.stderr]) c.on('data', (d) => (out += d));
    k.on('close', (codi) => ok([codi, out]));
  });
  const L = await Promise.all([4, 1, 2, 3].map(part));
  const fi = /^(\d+) proves correctes.*\n?/m;
  for (const [, out] of L) process.stdout.write(out.replace(fi, ''));
  const correctes = L.reduce((a, [, out]) => a + +(out.match(fi) || [0, 0])[1], 0);
  const malament = L.filter(([codi]) => codi).length;
  console.log(malament ? `${correctes} proves correctes, i ${malament} de les 4 parts amb errors` : `${correctes} proves correctes`);
  process.exit(malament ? 1 : 0);
}
let llargues = 0;
const test = (name, fn, llarga = false) => {
  if (NOMES && !name.includes(NOMES)) return;
  if ((llarga ? (llargues++ % PARTS) + 1 : PARTS) !== PART) return;
  if (SEGUEIX) {
    try {
      fn();
    } catch (e) {
      fallen.push(name);
      console.log('  FALLA ·', name, '\n     ', String(e.message).split('\n').slice(0, 3).join(' | '), '\n     ', (String(e.stack).match(/proves\.mjs:\d+/) || [''])[0]);
      return;
    }
  } else fn();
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
  for (const t of ['guardia', 'taut', 'mosquit', 'trito', 'caliu', 'braser', 'mirall', 'prisma', 'reflex', 'diapaso']) {
    assert.ok(seen.has(t), t + ' no surt mai');
    assert.ok(SPRITES[ENEMIES[t].sprite], t + ' no té dibuix');
  }
  assert.equal(RUN.ZONES[0].pool.find((p) => p[0] === 'guardia')[3], 1);
  assert.equal(RUN.ZONES[2].pool.find((p) => p[0] === 'braser')[3], 1);
  assert.equal(RUN.ZONES[3].pool.find((p) => p[0] === 'diapaso')[3], 1);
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
  // Dona el doble d'or i, el primer de la sala, un granat
  const kill = s.events.find((e) => e.t === 'kill');
  assert.ok(kill.gold >= ENEMIES.rata.gold[0] * CHAMP.gold);
  assert.ok(kill.granat && s.stats.granats === GRANAT_ELIT);
});

test('els campions surten més sovint com més avall, mai a l’inici, i tenen més vida', () => {
  // Qui pot portar cada tret
  for (const t of ['guardia', 'taut', 'braser', 'llotet', 'banyut', 'campana', 'mirall_gros', 'mirallera']) assert.deepEqual(RUN.traitsFor(t), [], t);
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
  const fons = count(2, 4, 1);
  assert.ok(cripta.rate > 0 && cripta.top <= 1, 'a la Cripta, un com a molt: ' + JSON.stringify(cripta));
  assert.ok(brasa.rate > cripta.rate * 1.5 && brasa.top <= RUN.RULES.champ.max[2], JSON.stringify(brasa));
  assert.ok(fons.rate > brasa.rate && fons.top <= RUN.RULES.champ.max[2] + 1, JSON.stringify(fons));
  assert.equal(count(2, 4, 1, 'elite').rate, 0, 'a les sales d’elit no n’hi ha');
  // Cada zona, una mica més que l'anterior
  const odds = RUN.ZONES.map((_, zone) => RUN.champOdds({ zone, step: 4, level: 0 }).p);
  for (let z = 1; z < odds.length; z++) assert.ok(odds[z] > odds[z - 1], odds.join(' '));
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
      run.zone = i % RUN.ZONES.length;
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

test('les millores: es paga amb granats i en toca una a l’atzar; cada cop costa més, i totes tenen un màxim', () => {
  const save = META.newSave();
  assert.equal(META.UPGRADES.length, 8);
  assert.equal(META.millora(save), null, 'sense granats, res');
  save.granats = 1e6;
  // La que surt depèn de l'atzar i prou, i es paga el que deia el botó
  const abans = META.preuMillora(save);
  assert.equal(META.millora(save, () => 0), META.UPGRADES[0].id);
  assert.equal(META.millora(save, () => 0.999), META.UPGRADES[7].id);
  assert.equal(save.granats, 1e6 - abans - META.preuDe(1));
  let preu = 0;
  let n = 2;
  let pagat = 1e6 - save.granats;
  for (let c; (c = META.preuMillora(save)) !== null; n++) {
    assert.ok(c >= preu, `la ${n}`);
    preu = c;
    pagat += c;
    const L = { ...save.mil };
    const id = META.millora(save, rng(n));
    assert.equal(save.mil[id], (L[id] || 0) + 1);
    assert.ok(save.mil[id] <= META.NIVELLS);
  }
  assert.equal(n, 8 * META.NIVELLS);
  assert.equal(META.quantes(save), n);
  assert.ok(preu > 5 * abans, 'l’última costa molt més que la primera');
  // La primera ja costa; al principi cada cop puja més, i després sempre el mateix
  assert.ok(abans >= 100 && abans <= 150, `la primera: ${abans}`);
  const P = [...Array(8 * META.NIVELLS)].map((_, i) => META.preuDe(i));
  const D = P.slice(1).map((p, i) => p - P[i]);
  const recta = D[D.length - 1];
  const des = D.findIndex((d, i) => D.slice(i).every((x) => x === recta));
  assert.ok(des >= 4 && des <= 10 && D[0] < D[des - 1] && P[des] >= 6 * P[0], `puja de pressa fins a la ${des} (${P[des]}), i després ${recta} cada cop`);
  assert.equal(META.millora(save), null, 'al màxim ja no en surt cap');
  assert.equal(save.granats, 1e6 - pagat);
  // Totes surten més o menys igual
  const de = {};
  for (let i = 0; i < 1600; i++) {
    const s = { ...META.newSave(), granats: META.preuDe(0) };
    const id = META.millora(s, rng(i * 7919 + 3));
    de[id] = (de[id] || 0) + 1;
  }
  assert.equal(Object.keys(de).length, 8);
  for (const id in de) assert.ok(de[id] > 140 && de[id] < 260, `${id}: ${de[id]}`);
});

test('les millores: les que valen als rebots hi compten, i el que diu cada una és el que dona', () => {
  const save = { ...META.newSave(), mil: META.repartides(24) };
  assert.deepEqual(Object.values(save.mil), Array(8).fill(3));
  const run = RUN.newRun(5, 'fanaler', META.metaOf(save));
  assert.equal(run.hp, HEROES.fanaler.hp + 3, 'mig cor per nivell');
  const m = RUN.modsOf(run);
  const m0 = RUN.modsOf(RUN.newRun(5, 'fanaler'));
  assert.ok(Math.abs(m.atkMul / m0.atkMul - 1.24) < 1e-9 && Math.abs(m.speed / m0.speed - 1.045) < 1e-9);
  assert.equal(RUN.rewardOf(run, 'cap').heal, RUN.RULES.bossHeal + 3, 'els caps finals curen més');
  assert.deepEqual(META.UPGRADES.filter((u) => u.rebots).map((u) => u.id), ['mal', 'cors', 'rapid', 'cura']);
  // El que diu la pantalla i el que arriba a la partida
  const meta = META.metaOf(save);
  assert.deepEqual(META.UPGRADES.map((u) => META.dona(u.id, 3)), [24, 1.5, 4.5, 7.5, 12, 4.5, 30, 130]);
  assert.deepEqual([meta.dmg, meta.hp / 2, meta.spd, meta.cad, meta.xp, meta.crit, meta.critmes].map((x) => Math.round(x * 1000) / 1000), [0.24, 1.5, 0.045, 0.075, 0.12, 0.045, 0.3]);
  assert.equal(meta.regen, 130);
  // I a l'Eixam, totes vuit
  const a = EIX.create({ ...HL.alEixam('fanaler'), seed: 3 });
  const b = EIX.create({ ...HL.alEixam('fanaler', 1, meta), seed: 3 });
  const d = (k) => Math.round((b.st[k] - a.st[k]) * 1000) / 1000;
  assert.deepEqual([d('spd'), d('cad'), d('xp'), d('crit'), d('critmes'), b.st.regen, b.hero.hp - a.hero.hp], [0.045, 0.075, 0.12, 0.045, 0.3, 130, 3]);
  assert.ok(Math.abs(b.power / a.power - 1.24) < 1e-9);
  assert.ok(META.dona('cura', META.NIVELLS) >= 50, 'mai de pressa del tot');
});

test('les millores: d’un desat d’abans, el que s’havia pagat torna en granats, i es diu un sol cop', () => {
  const vell = { ...META.newSave(), v: 2, granats: 12, up: { vida: 2, forca: 3, ale: 1, butxaca: 1, inventada: 4 } };
  delete vell.mil;
  const s = META.normalize(vell);
  assert.equal(s.granats, 5 * (12 + 14 + 36 + 5 + 12 + 24 + 44 + 32), 'i cada granat d’abans en són cinc');
  assert.equal(s.canvi, s.granats - 5 * 12);
  assert.deepEqual([s.mil, s.up], [{}, undefined]);
  // Un cop tornat, ja no torna a passar
  assert.equal(META.normalize(JSON.parse(JSON.stringify(s))).granats, s.granats);
});

test('canviar de mode: de l’Eixam es torna als rebots, a la dificultat que hi havia', () => {
  const { BAIXADA, EIXAM } = RUN;
  assert.deepEqual(RUN.DUNGEONS.map((d) => d.id), ['baixada', 'eixam'], 'un sol mode de rebots, i l’Eixam');
  assert.ok(RUN.DUNGEONS[EIXAM].swarm && RUN.DUNGEONS[BAIXADA].zones.length === 4);
  const save = META.newSave();
  const on = (s) => [s.dungeon, s.level, s.abans];
  assert.equal(META.setMode(save, false), false, 'ja hi és');
  assert.equal(META.setMode(save, true), true);
  assert.deepEqual(on(save), [EIXAM, 0, 0]);
  assert.equal(META.setMode(save, true), false);
  assert.equal(META.setMode(save, false), true);
  assert.deepEqual(on(save), [BAIXADA, 0, 0]);
  // Des de «Rebots» es tria sense moure's de l'Eixam, i només el que és obert
  META.setMode(save, true);
  assert.equal(META.triaRebots(save, 1), false, 'Difícil encara és tancat');
  save.won = { baixada: 2 };
  for (const [n, val] of [[2, true], [3, false], [0.5, false], [-1, false], [99, false], [1, true]]) assert.equal(META.triaRebots(save, n), val, String(n));
  assert.deepEqual([META.rebots(save), ...on(save)], [1, EIXAM, 0, 1], '«Juga» continua sent l’Eixam');
  // En entrar-hi, es juga el que s'ha triat; i es recorda per al proper cop, també si pel mig es tanca el joc
  const nou = META.normalize(JSON.parse(JSON.stringify(save)));
  for (const s of [save, nou]) {
    META.setMode(s, false);
    assert.deepEqual([s.dungeon, s.level, META.rebots(s)], [BAIXADA, 1, 1]);
    META.setMode(s, true);
    assert.equal(META.rebots(s), 1);
  }
  // Desats trencats o amb una dificultat que ara és tancada: Normal
  for (const abans of [undefined, 'x', 99, -1, 2]) {
    const s = META.normalize({ v: 4, dungeon: EIXAM, abans });
    assert.deepEqual(on(s), [EIXAM, 0, 0], JSON.stringify(abans));
  }
});

test('els desats d’abans, amb sis modes de rebots: es conserva el que s’ha fet a la Baixada i l’Eixam torna al seu lloc', () => {
  const { BAIXADA, EIXAM } = RUN;
  // Era a l'inici, amb l'Eixam (el setè de la llista), i a «Modes» tenia triada la Baixada a Infern
  const vell = { v: 3, granats: 500, dungeon: 6, level: 0, abans: [0, 2], won: { baixada: 3, torre: 2, vila: 1 }, rec: { vetlla: 5, pou: 7 }, pouAvall: true, mina: { day: 20000, pick: 'claus' }, stats: { runs: 30, mines: 4, wins: 6 }, fites: { torre: true, campana: true } };
  const s = META.normalize(JSON.parse(JSON.stringify(vell)));
  assert.deepEqual([s.v, s.dungeon, s.level, s.abans, s.won, s.granats, s.stats.runs, s.stats.wins], [META.newSave().v, EIXAM, 0, 2, { baixada: 3 }, 500, 30, 6]);
  for (const k of ['mina', 'pouAvall']) assert.ok(!(k in s), k);
  assert.ok(!('mines' in s.stats) && !s.rec.pou && !s.rec.vetlla);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(s))), s, 'i el desat nou ja no es torna a convertir');
  // Si tenia triat un mode que ja no hi és, la Baixada a Normal; i si hi era a dins, també
  assert.equal(META.normalize({ ...vell, abans: [1, 1] }).abans, 0);
  for (const dungeon of [1, 2, 3, 4, 5, 7]) assert.deepEqual([META.normalize({ ...vell, dungeon, level: 1 }).dungeon, META.normalize({ ...vell, dungeon, level: 1 }).level], [BAIXADA, 0], String(dungeon));
  assert.deepEqual([META.normalize({ ...vell, dungeon: 0, level: 1 }).dungeon, META.normalize({ ...vell, dungeon: 0, level: 1 }).level], [BAIXADA, 1]);
  // Una partida a mitges d'un mode que ja no hi és no es reprèn; una de la Baixada, sí
  const mig = RUN.newRun(3);
  RUN.enterRoom(mig, 'combat');
  assert.ok(RUN.validRun(JSON.parse(JSON.stringify(mig)), 'combat'));
  for (const dungeon of [1, 2, 3, 6]) assert.ok(!RUN.validRun({ ...JSON.parse(JSON.stringify(mig)), dungeon }, 'combat'), String(dungeon));
});

test('la Baixada: cada dificultat s’obre vencent l’anterior', () => {
  const save = META.newSave();
  assert.equal(META.setLevel(save, 1), false);
  // Perdre no obre res
  let run = RUN.newRun(3);
  META.bankRun(save, run);
  assert.deepEqual(save.won, {});
  run.won = true;
  assert.equal(META.opens(save, run), 1);
  META.bankRun(save, run);
  assert.equal(META.wonAt(save), 1);
  assert.equal(META.opens(save, run), 0, 'tornar-la a vèncer no obre res més');
  assert.equal(META.setLevel(save, 1), true);
  assert.equal(META.setLevel(save, 2), false, 'Infern encara no');
  // Cada dificultat obre la següent i, el primer cop, dona la clau del cofre reial
  for (let n = 1; n <= RUN.MAX_LEVEL; n++) {
    run = RUN.newRun(3, 'fanaler', {}, n);
    run.won = true;
    assert.equal(META.opens(save, run), n < RUN.MAX_LEVEL ? n + 1 : 0);
    assert.equal(META.bankRun(save, run).claus.at(-2), 'or', RUN.LEVELS[n].name);
    assert.equal(META.wonAt(save), n + 1);
    assert.equal(META.bankRun(save, run).claus.at(-2), 'ferro');
  }
  // Desats trencats i dels primers de tots
  assert.deepEqual(META.normalize({ won: { baixada: 99, res: 3 }, dungeon: 7, level: 9 }).won, { baixada: 3 });
  assert.deepEqual(META.normalize({ v: 2, won: { baixada: 99, torre: 2 } }).won, { baixada: 4 });
  // La versió fosca d'abans és ara Infern, i el desat nou no es torna a convertir
  const dark = META.normalize({ v: 1, won: { baixada: 2 }, dungeon: 0, level: 1 });
  assert.deepEqual([dark.won.baixada, dark.level, dark.v], [3, 2, META.newSave().v]);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(dark))).won, { baixada: 3 });
  const old = META.normalize({ depth: 3, level: 3, stats: { runs: 9 } });
  assert.deepEqual([old.won.baixada, old.dungeon, old.level], [1, 0, 0]);
  assert.equal(META.normalize({ depth: 5, stats: { runs: 9, fons: 1 } }).won.baixada, 3);
  // Infern: més vida, un enemic més per sala i un d'escorta; i més granats
  const a = RUN.enterRoom(RUN.newRun(8, 'fanaler', {}, 0), 'combat').spec;
  const b = RUN.enterRoom(RUN.newRun(8, 'fanaler', {}, 2), 'combat').spec;
  assert.equal(b.enemies.length, a.enemies.length + 1);
  assert.ok(b.enemies[0].hp >= a.enemies[0].hp * 1.8);
  const cap = (level) => {
    const r = RUN.newRun(8, 'fanaler', {}, level);
    r.step = RUN.ZONE_LEN - 1;
    return RUN.enterRoom(r, 'cap').spec.enemies;
  };
  assert.equal(cap(2).length, cap(0).length + 1);
  assert.ok(cap(2)[0].hp < cap(0)[0].hp * 2, 'els caps finals no han de ser esponges');
  const pay = (level) => {
    const r = RUN.newRun(3, 'fanaler', {}, level);
    r.granats = 100;
    return COFRES.granatsOf(r);
  };
  assert.ok(pay(1) > pay(0), 'el que costa més, paga més');
  assert.deepEqual([META.levelInfo(2).hp, META.levelInfo(2).deep, META.levelInfo(1).deep], [Math.round((RUN.LEVELS[2].hp - 1) * 100), true, false]);
});

test('les quatre dificultats: cada una és més dura que l’anterior i canvia regles, no només vida', () => {
  const L = RUN.LEVELS;
  for (let n = 1; n < L.length; n++) for (const k of ['hp', 'big', 'champ', 'premi']) assert.ok(L[n][k] > L[n - 1][k], `${L[n].name}: ${k}`);
  for (let n = 1; n < L.length; n++) for (const k of ['more', 'escort', 'max', 'sure']) assert.ok(L[n][k] >= L[n - 1][k], `${L[n].name}: ${k}`);
  const enter = (level, zone, step, kind) => {
    const run = RUN.newRun(21, 'fanaler', {}, level);
    run.zone = zone;
    run.step = step - 1;
    return [run, RUN.enterRoom(run, kind).spec];
  };
  // Campions segurs, però no a la primera sala de totes
  for (let n = 1; n < L.length; n++) {
    assert.ok(enter(n, 1, 3, 'combat')[1].enemies.filter((e) => e.trait).length >= L[n].sure, L[n].name);
    assert.equal(enter(n, 0, 1, 'combat')[1].enemies.filter((e) => e.trait).length, 0);
  }
  // Els caps: a Infern canvien de fase abans i criden reforços ja a la Cripta
  assert.equal(enter(0, 0, 6, 'cap')[1].call, undefined);
  const inf = createRoom(enter(2, 0, 6, 'cap')[1]);
  assert.deepEqual([inf.half, inf.call.every], [0.7, 3]);
  assert.equal(createRoom(enter(0, 0, 6, 'cap')[1]).half, 0.5);
  // A Abisme, mig cor més per cop, i un pacte per força en baixar
  assert.equal(enter(3, 1, 2, 'combat')[1].hit.all, RUN.ZONES[1].hit.all + 1);
  assert.equal(RUN.ZONES[1].hit.all, 1, 'la zona no s’ha tocat');
  const run = RUN.newRun(4, 'fanaler', {}, 3);
  run.step = 6;
  RUN.enterRoom(run, 'next');
  assert.ok(RUN.PACTS[run.pact]);
  const soft = RUN.newRun(4, 'fanaler', {}, 2);
  soft.step = 6;
  RUN.enterRoom(soft, 'next');
  assert.equal(soft.pact, null);
});

// Una sala de cap sense escorta ni reforços, per provar-ne la regla
const capRoom = (zone, dungeon = 0) => {
  const run = RUN.newRun(5, 'fanaler', {}, 0, 1, false, dungeon);
  run.zone = zone;
  run.step = RUN.ZONE_LEN - 1;
  const s = createRoom(RUN.enterRoom(run, 'cap').spec);
  s.call = null;
  s.enemies = s.enemies.filter((e) => e.boss);
  s.pits = [];
  return [s, s.enemies[0]];
};
const wait = (s) => {
  s.hero.hp = s.hero.maxHp = 90;
  launch(s, Math.PI / 2, 0.2);
  settle(s);
};

test('la Campana: el cop fa caure pedres, i si envesteix amb una pedra al mig hi topa i queda atordida', () => {
  const [s, e] = capRoom(0);
  s.props = [];
  assert.equal(e.intent.kind, 'slam');
  assert.equal(e.intent.zones.length, 3);
  s.hero.x = RW / 2;
  s.hero.y = 270;
  wait(s);
  assert.equal(s.props.filter((p) => p.type === 'runa').length, 2, 'han de caure dues pedres');
  // Una pedra just entre tots dos, i torns fins que envesteixi
  let n = 0;
  for (; n < 6; n++) {
    s.props = [{ id: 900, type: 'runa', x: (e.x + s.hero.x) / 2, y: (e.y + s.hero.y) / 2, r: 8.5, alive: true }];
    const at = e.intent.kind;
    wait(s);
    if (at === 'charge') break;
  }
  assert.ok(n < 6, 'no ha envestit');
  assert.ok(e.open, 'hauria de quedar atordida');
  assert.equal(s.props.filter((p) => p.type === 'runa').length, 0, 'la pedra es trenca');
  wait(s);
  assert.ok(!e.open, 'només un torn');
});

test('la Flor s’ennuega amb un llotet estampat', () => {
  const [s, e] = capRoom(1);
  s.props = [];
  e.x = RW / 2;
  e.y = 60;
  const small = { type: 'llotet', x: RW / 2, y: 100, hp: 200 };
  const t = createRoom({ seed: 3, start: [RW / 2, 200], enemies: [{ type: 'flor', x: RW / 2, y: 60, hp: 300, boss: true }, small], props: [], pits: [], traps: [], hero: { type: 'fanaler', hp: 20, maxHp: 20, atk: 10, speed: 1 } });
  const f = t.enemies[0];
  launch(t, UP, 1);
  for (let n = 0; n < 1500 && t.phase === 'flight' && !f.open; n++) step(t, DT);
  assert.ok(f.open, 'la Flor hauria d’estar atordida');
  assert.ok(t.events.some((x) => x.t === 'gulp') || !t.rec);
  settle(t);
  assert.ok(f.open, 'i encara ho està el torn següent');
});

test('el Forjador es refreda si trenques una bóta a prop, i l’aigua apaga el foc', () => {
  const [s, e] = capRoom(2);
  assert.equal(s.props.filter((p) => p.type === 'bota').length, 3);
  s.props = [{ id: 900, type: 'bota', x: e.x, y: e.y + 38, r: 7, alive: true }];
  s.hazards = [{ kind: 'foc', shape: 'circle', x: e.x + 14, y: e.y + 44, r: 12, turns: 9, dmg: 1 }];
  s.hero.x = e.x;
  s.hero.y = e.y + 90;
  s.hero.hp = s.hero.maxHp = 90;
  launch(s, UP, 0.5);
  for (let n = 0; n < 1500 && s.phase === 'flight' && s.props.length && s.props[0].alive; n++) step(s, DT);
  assert.ok(e.open, 'hauria de quedar atordit');
  assert.ok(!s.hazards.some((h) => h.kind === 'foc'), 'l’aigua apaga el foc');
  // Lluny del Forjador, el bassal es queda uns torns esperant-lo
  const [t, b] = capRoom(2);
  t.props = [{ id: 900, type: 'bota', x: 30, y: 250, r: 7, alive: true }];
  t.hero.x = 30;
  t.hero.y = 275;
  t.hero.hp = t.hero.maxHp = 90;
  launch(t, UP, 0.3);
  settle(t);
  assert.ok(!b.open && t.hazards.some((h) => h.kind === 'aigua'));
});

test('cada esdeveniment té un sol cas a la pantalla i al so', () => {
  for (const f of ['main', 'sons']) {
    const src = fs.readFileSync(new URL(`../web/js/${f}.js`, import.meta.url), 'utf8');
    const all = [...src.matchAll(/^    case '(\w+)':/gm)].map((m) => m[1]);
    assert.deepEqual(all.filter((x, i) => all.indexOf(x) !== i), [], f);
  }
});

test('cada cap té la seva manera d’entrar a la sala', () => {
  const ways = ['cau', 'brota', 'foc', 'vidre', 'fosca'];
  for (const d of RUN.DUNGEONS) for (const z of d.zones) for (const b of z.bosses || [z.boss]) assert.ok(ways.includes(ENEMIES[b].entry), b);
  assert.ok(ways.includes(ENEMIES[RUN.DEEP.boss].entry));
});

test('l’Enterramorts aixeca l’últim que ha caigut, un sol cop, a mitja vida i sense or', () => {
  const s = room({ start: [89, 250], enemies: [{ type: 'enterramorts', x: 30, y: 40, hp: 500 }, { type: 'rata', x: 89, y: 200, hp: 1 }, { type: 'ull', x: 150, y: 40, hp: 500 }] });
  s.hero.hp = s.hero.maxHp = 90;
  shoot(s, UP, 0.4);
  assert.deepEqual(s.graves.map((g) => g.type), ['rata']);
  const e = s.enemies.find((x) => x.type === 'enterramorts');
  for (let n = 0; n < 4 && !s.enemies.some((x) => x.type === 'rata'); n++) {
    s.hero.x = 20;
    s.hero.y = 270;
    if (e.intent.kind === 'raise') assert.equal(e.intent.what, 'rata');
    wait(s);
  }
  const r = s.enemies.find((x) => x.type === 'rata');
  assert.ok(r && r.poor && r.hp === Math.round(r.maxHp * 0.5), 'hauria d’haver tornat');
  assert.equal(s.graves.length, 0);
});

test('l’Aranya posa teranyines que aturen l’heroi en sec, i la punteria ja ho ensenya', () => {
  const s = room({ start: [89, 250], enemies: [{ type: 'ull', x: 89, y: 30, hp: 500 }] });
  s.hazards.push({ kind: 'teranyina', shape: 'circle', x: 89, y: 180, r: 14, turns: 6, web: true });
  const p = preview(s, UP, 1);
  assert.ok(p.stopped && Math.abs(p.pts[p.pts.length - 1][1] - 180) < 24, JSON.stringify(p.pts[p.pts.length - 1]));
  shoot(s, UP, 1);
  assert.ok(Math.abs(s.hero.y - 180) < 24, `s’ha aturat a ${s.hero.y}`);
  assert.ok(!s.hazards.some((h) => h.web), 'la teranyina es trenca');
  // I en posa quan en té ocasió, mai damunt de l'heroi
  const t = room({ start: [89, 250], enemies: [{ type: 'aranya', x: 60, y: 60, hp: 500 }, { type: 'ull', x: 120, y: 60, hp: 500 }] });
  let webs = 0;
  for (let n = 0; n < 8; n++) {
    wait(t);
    const w = t.hazards.filter((h) => h.web);
    webs = Math.max(webs, w.length);
    for (const h of w.slice(-1)) assert.ok(Math.hypot(h.x - t.hero.x, h.y - t.hero.y) > 14, 'li ha caigut a sobre');
  }
  assert.ok(webs > 0);
});

test('el Follet encén el lloc on t’has aturat, i no et crema fins que hi tornes', () => {
  const s = room({ start: [89, 250], enemies: [{ type: 'follet', x: 40, y: 40, hp: 500 }] });
  s.hero.hp = s.hero.maxHp = 20;
  shoot(s, 0, 0.3);
  const f = s.hazards.find((h) => h.kind === 'foc');
  assert.ok(f && Math.hypot(f.x - s.hero.x, f.y - s.hero.y) < 1);
  assert.equal(s.hero.hp, 20);
  s.hero.x = 30;
  shoot(s, UP, 0.3);
  assert.equal(s.hero.hp, 20, 'si te’n vas, no passa res');
});

test('el Guardià es posa entre l’heroi i qui val més la pena de protegir', () => {
  const s = room({ start: [89, 260], enemies: [{ type: 'guardia', x: 150, y: 90, hp: 900 }, { type: 'enterramorts', x: 60, y: 40, hp: 500 }, { type: 'rata', x: 160, y: 60, hp: 900 }] });
  s.hero.hp = s.hero.maxHp = 90;
  const [g, e] = s.enemies;
  const d0 = Math.hypot(g.x - e.x, g.y - e.y);
  for (let n = 0; n < 5; n++) {
    s.hero.x = 89;
    s.hero.y = 260;
    wait(s);
  }
  assert.ok(Math.hypot(g.x - e.x, g.y - e.y) < d0 * 0.6, 'se li ha d’acostar');
  assert.ok(g.y > e.y, 'ha de quedar entre tots dos');
});

test('com més avall, abans arriben els enemics; els caps finals van al seu ritme', () => {
  const run = (type, pace) => {
    const s = room({ start: [89, 270], enemies: [{ type, x: 89, y: 60, hp: 900 }], hit: { pace } });
    s.hero.hp = s.hero.maxHp = 90;
    wait(s);
    return Math.hypot(s.hero.x - s.enemies[0].x, s.hero.y - s.enemies[0].y);
  };
  assert.ok(run('espinos', 1.5) < run('espinos', 1) - 2, 'hauria d’haver arribat més a prop');
  for (const d of RUN.DUNGEONS) d.zones.forEach((z, i) => assert.ok(z.hit.pace >= 1 && (!i || z.hit.pace > d.zones[i - 1].hit.pace), z.name));
});

test('llums de paret: sempre els mateixos per a una sala, mai a sobre d’una porta, i cap al ras', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    for (let seed = 1; seed < 40; seed++) {
      const doors = [[89], [62, 116], [40, 89, 138]][seed % 3].map((x) => ({ x }));
      const L = wallLamps(t, seed, doors);
      assert.deepEqual(wallLamps(t, seed, doors), L);
      if (t.grass) assert.equal(L.length, 0, id);
      else assert.ok(L.length >= 2 && L.length <= 4, `${id}: ${L.length}`);
      for (const l of L) assert.ok(l.side || doors.every((d) => Math.abs(d.x - l.x) > 16), `${id} ${seed}`);
    }
  }
});

test('els grups pensats: surten sovint, sencers, i mai a la primera sala', () => {
  for (const [k, d] of RUN.DUNGEONS.entries()) {
    for (let z = 0; z < d.zones.length; z++) {
      const zone = d.zones[z];
      for (const q of zone.squads) for (const t of q) assert.ok(ENEMIES[t], t);
      let n = 0;
      for (let seed = 1; seed < 40; seed++) {
        const run = RUN.newRun(seed, 'fanaler', {}, 0, 1, false, k);
        run.zone = z;
        run.step = 3;
        const r = RUN.enterRoom(run, 'combat');
        const list = r.spec.enemies.map((e) => e.type);
        const q = zone.squads.find((l) => l.every((t, i) => list[i] === t));
        if (q) n++;
        // Ningú no surt damunt d'un altre ni d'una paret
        for (const e of r.spec.enemies) assert.ok(e.x > 4 && e.x < RW - 4 && e.y > 10, e.type);
        run.step = 0;
        assert.equal(RUN.squadOf({ ...run, step: 1 }, seed, zone), null);
      }
      assert.ok(n >= 12, `${zone.name}: ${n} de 39`);
    }
  }
});

test('una partida a mitges es pot reprendre a la mateixa sala', () => {
  const run = RUN.newRun(77, 'arlequi', { atk: 2 }, 1);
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
  const s = META.normalize({ granats: -5, safirs: 'x', claus: null, torxes: { n: -3, t: 'x' }, mil: { cors: 99, inventada: 3 }, heroes: ['arlequi', 'ningú'], hero: 'ningú', stats: { runs: 'x' } });
  assert.deepEqual([s.granats, s.safirs, s.cofres, s.torxes, s.canvi, 'claus' in s], [0, 0, {}, { n: 0, t: 0 }, undefined, false]);
  assert.deepEqual(s.mil, { cors: META.NIVELLS });
  assert.deepEqual(s.heroes, ['fanaler', 'arlequi']);
  assert.equal(s.hero, 'fanaler');
  assert.equal(s.stats.runs, 0);
  const nou = (x) => ({ ...x, assist: { ...x.assist, llavor: 0 } }); // la llavor de l'assistència és a l'atzar
  assert.deepEqual(nou(META.normalize(null)), nou(META.newSave()));
});

test('els herois s’obren ajuntant els seus fragments i tenen estadístiques pròpies', () => {
  const save = META.newSave();
  assert.equal(META.pickHero(save, 'arlequi'), false);
  const obre = HL.obreDe('arlequi');
  // Com més rar, menys fragments calen, perquè en surten molts menys
  assert.ok(HL.OBRE.every((n, r) => !r || n < HL.OBRE[r - 1]) && META.HERO_IDS.every((id) => HL.obreDe(id) === HL.OBRE[HL.rarDe(id)]));
  const a = FRAG.dona(save, 'arlequi', obre - 1);
  assert.deepEqual([a.nou, a.abans, a.ara, a.calen, save.heroes.length], [false, 0, obre - 1, obre, 1]);
  assert.deepEqual(META.heroLevel(save, 'arlequi'), { level: 1, into: obre - 1, need: obre, open: false });
  // Els que sobren, compten per al nivell següent
  assert.equal(FRAG.dona(save, 'arlequi', 3).nou, true);
  assert.deepEqual([save.heroes, FRAG.fragsDe(save, 'arlequi')], [['fanaler', 'arlequi'], 2]);
  assert.equal(META.pickHero(save, 'arlequi'), true);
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
  // Arlequí: gira cap al punt tocat
  let s = mk('arlequi');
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

test('els herois pugen de nivell amb els seus fragments, no amb cap moneda ni per jugar', () => {
  const save = META.newSave();
  assert.deepEqual(META.heroLevel(save, 'fanaler'), { level: 1, into: 0, need: HL.priceOf('fanaler', 1), open: true });
  save.granats = save.safirs = 9999;
  FRAG.dona(save, 'arlequi', 5);
  assert.equal(META.levelUp(save, 'fanaler'), null, 'ni les monedes ni els fragments d’un altre no hi fan res');
  save.granats = save.safirs = 0;
  FRAG.dona(save, 'fanaler', HL.priceOf('fanaler', 1) + HL.priceOf('fanaler', 2) + 1);
  assert.equal(META.levelUp(save, 'fanaler').kind, 'atk');
  const up = META.levelUp(save, 'fanaler');
  assert.deepEqual([up.level, up.kind, up.title], [3, 'rank', 'Clavada II']);
  assert.equal(FRAG.fragsDe(save, 'fanaler'), 1);
  assert.equal(META.heroLevel(save, 'arlequi').level, 1, 'el nivell és de cada heroi');
  assert.equal(META.levelUp(save, 'arlequi'), null, 'un heroi que no es té no es pot pujar');
  assert.equal(META.heroNext(save, 'fanaler').level, 4);
  // Jugar no puja el nivell
  META.bankRun(save, { hero: 'fanaler', rooms: 20, kills: 80, elits: 3, zone: 2, won: false, level: 0, best: 4, dungeon: 0 }, 30);
  assert.equal(META.heroLevel(save, 'fanaler').level, 3);
  // El nivell té un màxim i el desat el respecta
  FRAG.dona(save, 'fanaler', FRAG.falten(save, 'fanaler'));
  while (META.levelUp(save, 'fanaler'));
  assert.deepEqual(META.heroLevel(save, 'fanaler'), { level: HL.HERO_MAX, into: 0, need: null, open: true });
  assert.equal(FRAG.falten(save, 'fanaler'), 0);
  assert.equal(META.heroNext(save, 'fanaler'), null);
  save.lvl.fanaler = 44;
  assert.equal(META.normalize(JSON.parse(JSON.stringify(save))).lvl.fanaler, HL.HERO_MAX);
  assert.deepEqual(META.normalize({ lvl: { fanaler: -5, ningu: 4, roc: 'x' } }).lvl, {});
  // Un desat d'abans dels granats conserva els nivells guanyats, i el que sobrava es torna granats
  const old = META.normalize({ heroes: ['fanaler', 'roc'], xp: { fanaler: 70 + 100 + 60, roc: 24 } });
  assert.deepEqual(old.lvl, { fanaler: 3 });
  assert.equal(old.granats, 7);
  // Cada nivell dona alguna cosa, i tots els herois tenen el camí sencer
  assert.equal(HL.PRICE.length, HL.HERO_MAX - 1);
  for (const id of META.HERO_IDS) {
    for (let l = 2; l <= HL.HERO_MAX; l++) {
      assert.ok(HL.rewardAt(id, l).title, `${id} nivell ${l}`);
      const p = HL.premiEixam(id, l);
      assert.ok(p && (p.text || p.nom) && hasIcon(p.icon), `${id}, a l'Eixam, nivell ${l}`);
    }
    assert.equal(HL.premiEixam(id, 1), null);
    const g = HL.gains(id, HL.HERO_MAX);
    assert.deepEqual([g.atk, g.hp, g.rank, g.mods.length], [3, 2, 3, 2]);
    assert.deepEqual(HL.gains(id, 1), { atk: 0, hp: 0, rank: 0, mods: [] });
  }
});

test('els fragments: a quins herois toquen, no en surten de més i, quan ja no en falta cap, es tornen granats', () => {
  const rnd = (seed) => {
    let k = seed;
    return () => ((k = (k * 48271) % 2147483647) / 2147483647);
  };
  const r = rnd(77);
  // Els tants per cent de la fitxa són els de debò: l'heroi per obrir que en té més surt més sovint, i els de la Benedicció, també
  for (const [gerra, posa] of [['fang', { frag: { roc: 4 } }], ['negra', { frag: { arnau: 2, rei: 1 } }], ['reial', { beneits: ['vibria', 'dalla'] }]]) {
    const P = FRAG.oportunitats(Object.assign(META.newSave(), structuredClone(posa)), gerra);
    const c = {};
    const N = 2500;
    for (let i = 0; i < N; i++) for (const f of FRAG.deGerra(Object.assign(META.newSave(), structuredClone(posa)), gerra, r).frags) c[f.id] = (c[f.id] || 0) + 1;
    P.forEach((L, q) => {
      if (!FRAG.GERRES[gerra].n[q]) return assert.deepEqual(L, {});
      assert.deepEqual(Object.keys(L), HL.deRaresa(q));
      for (const id in L) assert.ok(Math.abs((c[id] || 0) / N - L[id]) < 0.045, `${gerra}, ${id}: ${(c[id] || 0) / N} · ${L[id]}`);
    });
    if (gerra === 'fang') assert.ok(P[0].roc > P[0].arlequi * 2);
    if (gerra === 'reial') assert.ok(P[3].vibria > P[3].arnau * 1.4 && P[3].vibria === P[3].dalla);
  }
  // Un heroi que ja és al màxim no surt, i no n'hi diu cap
  const ple = Object.assign(META.newSave(), { heroes: ['fanaler', 'roc'], lvl: { roc: HL.HERO_MAX } });
  assert.equal(FRAG.oportunitats(ple, 'fang')[0].roc, 0);
  // Obrint gerres i més gerres: tothom arriba al màxim, ningú no en té de més, i llavors surten granats. Els de les gerres especials, d'aquestes no en surten
  const save = META.newSave();
  const tots = META.HERO_IDS.filter((id) => !HEROES[id].especial);
  for (let i = 0; i < 1500; i++) {
    FRAG.deGerra(save, 'reial', r);
    for (const id of save.heroes) while (META.levelUp(save, id));
  }
  assert.deepEqual([save.heroes.length, save.frag, tots.every((id) => META.heroLevel(save, id).level === HL.HERO_MAX)], [tots.length, {}, true]);
  const buit = FRAG.deGerra(save, 'negra', r);
  assert.deepEqual([buit.frags, buit.granats], [[], FRAG.GERRES.negra.n.reduce((t, n, q) => t + n * FRAG.GRANATS[q], 0)]);
  // El desat: anada i tornada, i el que ve malmès
  const s2 = META.newSave();
  FRAG.dona(s2, 'arna', 6);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(s2))).frag, { arna: 6 });
  const mal = META.normalize({ v: 5, frag: { arna: 'x', ningu: 5, roc: HL.obreDe('roc') + 4, fanaler: 1e9 }, beneits: ['vibria', 'roc', 'ningu', 'vibria'] });
  assert.deepEqual([mal.heroes, mal.frag.roc, 'ningu' in mal.frag], [['fanaler', 'roc'], 4, false]);
  assert.equal(mal.frag.fanaler, FRAG.falten(META.newSave(), 'fanaler'));
  assert.deepEqual(mal.beneits, ['vibria']);
  // Fins a la 0.103 en calien menys per a tothom: qui en tenia no hi perd
  const vell = META.normalize({ v: 4, frag: { roc: 9, arna: 6, vibria: 14, fanaler: 4 } });
  assert.deepEqual(vell.frag, { roc: 48, arna: 10, vibria: 19, fanaler: 10 });
});

test('la Benedicció: fins a quatre llegendaris, es treuen i es posen, i no val per a cap altra raresa', () => {
  const s = META.newSave();
  const L = HL.deRaresa(3);
  assert.ok(L.length > FRAG.BENEDICCIO.max, 'se n’ha de poder triar');
  for (const id of L.slice(0, 4)) assert.ok(FRAG.beneeix(s, id));
  assert.deepEqual([FRAG.beneeix(s, L[4]), s.beneits.length], [false, 4]);
  assert.ok(FRAG.beneeix(s, L[1]) && !s.beneits.includes(L[1]) && FRAG.beneeix(s, L[4]));
  assert.equal(FRAG.beneeix(Object.assign(s, { beneits: [] }), 'roc'), false);
  // El que diu és el que fa: en triï quants en triï, cada un surt exactament el doble que qualsevol dels altres
  for (let n = 1; n <= 4; n++) {
    const P = FRAG.oportunitats(Object.assign(META.newSave(), { beneits: L.slice(0, n) }), 'reial')[3];
    assert.ok(L.slice(0, n).every((id) => L.slice(n).every((o) => Math.abs(P[id] - 2 * P[o]) < 1e-6)), `${n}`);
  }
  assert.deepEqual(COFRES.GERRA_IDS.filter((id) => FRAG.GERRES[id].beneida), ['reial']);
});

test('les gerres especials: dues, més cares que les seves iguals, i les úniques d’on surten l’Ofegat i la Filadora', () => {
  assert.deepEqual([COFRES.ESPECIAL_IDS, HL.ESPECIALS], [['lligada', 'enfonsada'], ['ofegat', 'filadora']]);
  assert.ok(HL.ESPECIALS.every((id) => HL.rarDe(id) === 3 && !HL.deRaresa(3).includes(id) && HL.deRaresa(3, true).includes(id)));
  assert.equal(HL.NORMALS.length + 2, Object.keys(HEROES).length);
  const [petita, gran] = COFRES.ESPECIAL_IDS;
  for (const [e, n] of [[petita, 'negra'], [gran, 'reial']]) {
    assert.ok(COFRES.COFRES[e].safirs > COFRES.COFRES[n].safirs && FRAG.GERRES[e].n.every((x, r) => x >= FRAG.GERRES[n].n[r]) && !FRAG.GERRES[e].beneida, e);
    const s = META.newSave();
    const P = FRAG.oportunitats(s, e)[3];
    // El doble de sovint que els altres. I si la Benedicció està posada, aquí no hi compta
    assert.ok(HL.ESPECIALS.every((id) => HL.deRaresa(3).every((o) => Math.abs(P[id] - 2 * P[o]) < 1e-6)) && Math.abs(Object.values(P).reduce((a, b) => a + b, 0) - FRAG.GERRES[e].de[3]) < 1e-9, e);
    FRAG.beneeix(s, 'vibria');
    assert.deepEqual(FRAG.oportunitats(s, e)[3], P);
    // El que n'està a punt surt més; i un altre llegendari a mig fer no els passa al davant
    s.frag = { filadora: 3, dalla: 20 };
    const Q = FRAG.oportunitats(s, e)[3];
    assert.ok(Q.filadora > Q.ofegat && Q.ofegat > Q.dalla && Math.abs(Q.dalla - Q.vibria) < 1e-9, e);
    // El que hi diu i el que en surt van a l'una
    const r = rng(e === petita ? 105 : 106);
    const N = 4000;
    const cops = {};
    let total = 0;
    for (let i = 0; i < N; i++) {
      const u = META.newSave();
      const { frags } = FRAG.deGerra(u, e, r);
      for (const f of frags) if (HL.rarDe(f.id) === 3) cops[f.id] = (cops[f.id] || 0) + 1;
      total += frags.reduce((t, f) => t + (HL.rarDe(f.id) === 3 ? f.n : 0), 0);
    }
    assert.equal(total, N * FRAG.GERRES[e].n[3]);
    for (const id of HL.deRaresa(3, true)) assert.ok(Math.abs(cops[id] / N - P[id]) < 0.035, `${e} ${id} ${cops[id] / N} ${P[id]}`);
  }
  // Enlloc més: ni a les altres gerres, ni a l'assistència, als packs, al Corb, a la botiga del dia o als passis
  const r = rng(107);
  const s = META.newSave();
  for (let i = 0; i < 400; i++) for (const id of COFRES.GERRA_IDS) assert.ok(!FRAG.deGerra(META.newSave(), id, r).frags.some((f) => HL.ESPECIALS.includes(f.id)), id);
  for (let dia = 20000; dia < 20120; dia++) {
    const t = JSON.stringify([BOTIGA.parada(s, dia).L, BOTIGA.packs(s, dia), CORB.LOTS]);
    assert.ok(!/ofegat|filadora/.test(t), `${dia}`);
  }
  assert.ok(!/ofegat|filadora/.test(JSON.stringify([TEMPORADA.TEMPORADES, MISSIONS.COFRES, MISSIONS.COLUMNES, ASSIST.MENES])));
  // I els altres comptes no els demanen: la colla completa es fa amb els trenta de sempre
  assert.equal(CODEX.FITES.find((f) => f.id === 'herois').goal, HL.NORMALS.length);
});

test('les gerres especials: fins al 28 del segon mes de cada temporada, i tornen amb la que ve', () => {
  const dia = (a, m, d) => Math.round(Date.UTC(a, m - 1, d) / 86400000);
  const ara = COFRES.especials(dia(2026, 12, 30));
  assert.deepEqual(ara, { hi: true, fins: dia(2027, 1, 28), torna: dia(2027, 2, 1) });
  assert.deepEqual([28, 29, 31].map((d) => COFRES.especials(dia(2027, 1, d)).hi), [true, false, false]);
  assert.deepEqual(COFRES.especials(dia(2027, 2, 1)), { hi: true, fins: dia(2027, 3, 28), torna: dia(2027, 4, 1) });
  for (let d = dia(2026, 12, 1); d < dia(2028, 6, 1); d++) {
    const e = COFRES.especials(d);
    const k = TEMPORADA.quina(d);
    assert.ok(e.torna === TEMPORADA.comenca(k + 1) && e.fins < TEMPORADA.ultimDia(k) && e.fins > TEMPORADA.comenca(k) && e.hi === d <= e.fins, `${d}`);
  }
});

test('obrir un cofre: cada un amb la seva clau i, els bons, si no n’hi ha prou, amb safirs; les gerres, sempre amb safirs', () => {
  const obre = (id, n, posa) => {
    const s = Object.assign(META.newSave(), posa);
    const p = COFRES.preu(s, id, n);
    const got = COFRES.obre(s, id, n, { rnd: () => 0.5 });
    return { p, got, s };
  };
  const altra = (id) => COFRES.COFRE_IDS.find((x) => x !== id);
  const ambClau = COFRES.COFRE_IDS.filter((id) => !COFRES.COFRES[id].gerra);
  for (const id of ambClau) {
    const d = COFRES.COFRES[id];
    // Una clau, un cofre: els safirs no es toquen
    let x = obre(id, 1, { cofres: { [id]: 1 }, safirs: 9999 });
    assert.deepEqual([x.p.amb, x.got.n, x.s.cofres[id], x.s.safirs], ['clau', 1, undefined, 9999], id);
    // Sense res, no se n'obre cap i no canvia res; i la clau d'un altre no serveix
    for (const cofres of [{}, { [altra(id)]: 50 }]) {
      x = obre(id, 1, { cofres: { ...cofres } });
      assert.deepEqual([x.p.pot, x.got, x.s.cofres, x.s.safirs, x.s.equip.peces.length], [false, null, cofres, 0, 0], id);
    }
    if (d.safirs) {
      x = obre(id, 1, { safirs: d.safirs + 5 });
      assert.deepEqual([x.p.amb, !!x.got, x.s.safirs], ['safir', true, 5], id);
      // De deu en deu: amb deu claus o, amb rebaixa, amb safirs. Les claus soltes es guarden
      const deu = COFRES.preu(META.newSave(), id, COFRES.DEU).val;
      assert.ok(deu < 10 * d.safirs && deu >= 8 * d.safirs, id);
      x = obre(id, COFRES.DEU, { safirs: deu, cofres: { [id]: 3 } });
      assert.deepEqual([x.got.n, x.s.safirs, x.s.cofres[id]], [10, 0, 3], id);
      x = obre(id, COFRES.DEU, { safirs: 7, cofres: { [id]: 12 } });
      assert.deepEqual([x.p.amb, x.got.n, x.s.safirs, x.s.cofres[id]], ['clau', 10, 7, 2], id);
    } else assert.equal(COFRES.preu(Object.assign(META.newSave(), { safirs: 1e6 }), id, 1).amb, 'clau', `${id}: només amb clau`);
    // Cada clau té el seu nom i el seu dibuix
    assert.ok(TEXTS[d.clau] && hasIcon(COFRES.iconaClau(id)), id);
  }
  assert.equal(new Set(ambClau.map((id) => COFRES.COFRES[id].clau)).size, ambClau.length);
  // Les gerres no tenen clau, i la d'un desat d'abans torna els safirs que val
  for (const id of [...COFRES.GERRA_IDS, ...COFRES.ESPECIAL_IDS]) {
    const { safirs, clau } = COFRES.COFRES[id];
    let x = obre(id, 1, { safirs: safirs + 5 });
    assert.deepEqual([clau, x.p.amb, !!x.got, x.s.safirs], [undefined, 'safir', true, 5], id);
    x = obre(id, 1, { safirs: safirs - 1, cofres: { or: 50 } });
    assert.deepEqual([x.p.pot, x.got, x.s.safirs, x.s.cofres], [false, null, safirs - 1, { or: 50 }], id);
    const vell = META.normalize({ ...JSON.parse(JSON.stringify(META.newSave())), safirs: 30, cofres: { or: 1, [id]: 2 } });
    assert.deepEqual([vell.safirs, vell.cofres], [30 + 2 * safirs, { or: 1 }], id);
    assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(vell))).safirs, vell.safirs, 'es canvien un sol cop');
  }
  // Els dos bàsics no es venen; dels altres, com millors són, més costen
  const s = (id) => COFRES.COFRES[id].safirs;
  assert.ok(!s('fusta') && !s('ferro') && s('or') && s('ferrer') && s('fang') < s('negra') && s('negra') < s('reial'));
});

test('les claus només surten dels mapes, de les missions, de l’assistència i dels dos passis: ni es venen ni es regalen enlloc més', () => {
  const porta = (o) => /"cofres?"/.test(JSON.stringify(o));
  for (const id of MAPA.TRIABLES) assert.ok(MAPA.premisDe(id).every(porta), id);
  assert.ok(MISSIONS.GRUPS.every((g) => porta(MISSIONS.COFRES[g])) && porta(MISSIONS.COLUMNES) && TEMPORADA.TEMPORADES.every((_, k) => porta(TEMPORADA.columnes({ temp: { k } }))));
  for (const L of [BOTIGA.COSES, BOTIGA.CANVIS, CORB.LOTS, ARENA.PREMIS, QUI.PREMIS]) assert.ok(L && !porta(L), JSON.stringify(L).slice(0, 200));
  for (let dia = 20000; dia < 20060; dia++) assert.ok(!porta(BOTIGA.parada(META.newSave(), dia).L), `${dia}`);
  // I cap premi no dona la clau d'una gerra, que no en tenen
  const fons = Array.from({ length: 100 }, (_, i) => MAPA.premiFons(i + 1));
  for (const o of [MAPA.PREMIS, fons, MISSIONS.COFRES, MISSIONS.PRIMERS, MISSIONS.COLUMNES, GUIA.GUIA, ASSIST.MENES, TEMPORADA.TEMPORADES.map((_, k) => TEMPORADA.columnes({ temp: { k } })), ED.PROESES]) assert.ok(!/"(fang|negra|reial)"/.test(JSON.stringify(o)), JSON.stringify(o).slice(0, 200));
  // Qui tenia un cofre a la botiga d'avui, d'abans d'aquest canvi, hi troba granats
  const vell = META.normalize({ parada: { dia: 20000, n: 0, fets: [], L: [{ k: 'safirs', n: 40, mon: 'granats', val: 0, des: 0 }, { k: 'cofre', id: 'or', n: 1, mon: 'safirs', val: 300, des: 0 }] } });
  assert.ok(!porta(vell.parada));
});

test('els dos cofres bàsics: un de franc cada dia, i prou', () => {
  assert.deepEqual(COFRES.BASICS, ['fusta', 'ferro']);
  const s = META.newSave();
  assert.ok(COFRES.perObrir(s, 100));
  assert.deepEqual([COFRES.obre(s, 'fusta', 1, { dia: 100 }).n, COFRES.obre(s, 'fusta', 1, { dia: 100 }), COFRES.franc(s, 'ferro', 100)], [1, null, true]);
  assert.ok(COFRES.obre(s, 'ferro', 1, { dia: 100 }).tria.length === 5 && COFRES.perObrir(s, 100), 'queda una peça per triar');
  COFRES.tria(s, 0);
  assert.equal(COFRES.perObrir(s, 100), false);
  // Es recorda en tancar el joc, i l'endemà n'hi torna a haver
  const back = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([COFRES.franc(back, 'fusta', 100), COFRES.franc(back, 'fusta', 101), COFRES.franc(back, 'or', 101)], [false, true, false]);
  assert.equal(COFRES.obre(back, 'or', 1, { dia: 101 }), null, 'els altres no en tenen');
});

test('els cofres bons pugen de nivell a còpia d’obrir-ne, i cada nivell dona peces més rares', () => {
  const s = META.newSave();
  const total = COFRES.PASSOS.reduce((a, b) => a + b, 0);
  assert.deepEqual([COFRES.nivell(s), COFRES.avenc(s)], [1, { nivell: 1, n: 0, de: COFRES.PASSOS[0] }]);
  s.obres.n = COFRES.PASSOS[0] - 1;
  s.cofres.or = 1;
  assert.deepEqual([COFRES.obre(s, 'or').puja, COFRES.nivell(s), COFRES.nivellTriat(s)], [2, 2, 2]);
  s.obres.n = total;
  assert.deepEqual([COFRES.nivell(s), COFRES.avenc(s).de], [EQUIP.NIVELLS.length, 0]);
  // Es pot triar un nivell dels que es tenen; si no es toca res, el més alt
  assert.ok(COFRES.triaNivell(s, 3) && COFRES.nivellTriat(s) === 3 && !COFRES.triaNivell(s, 9) && !COFRES.triaNivell(s, 0));
  assert.ok(COFRES.triaNivell(s, 8) && COFRES.nivellTriat(s) === 8);
  const petit = META.newSave();
  assert.ok(!COFRES.triaNivell(petit, 2));
  // Les probabilitats sumen cent, no hi surt cap grau amb +, i a cada nivell n'hi ha més de bones i menys de les altres
  for (const w of [...Object.values(EQUIP.SURT), ...EQUIP.NIVELLS]) {
    assert.ok(Math.abs(w.reduce((a, b) => a + b, 0) - 100) < 1e-9, w.join());
    w.forEach((x, r) => assert.ok(!x || !EQUIP.mesos(r)));
  }
  for (let k = 1; k < EQUIP.NIVELLS.length; k++) {
    const [a, b] = [EQUIP.NIVELLS[k - 1], EQUIP.NIVELLS[k]];
    assert.ok(b[0] < a[0] && b[1] > a[1] && b[3] > a[3] && b[6] > a[6], `nivell ${k + 1}`);
  }
  // Els cofres bàsics no compten per pujar
  const n = s.obres.n;
  Object.assign(s, { cofres: { fusta: 1, ferro: 1 }, safirs: 225 });
  for (const id of ['fusta', 'ferro', 'fang']) COFRES.obre(s, id);
  assert.equal(s.obres.n, n);
});

test('els cofres bons: una peça bona segura cada tantes obertures, amb el compte a la vista', () => {
  for (const id of COFRES.BONS) {
    const s = META.newSave();
    const [a, b] = COFRES.GARANTIA;
    assert.deepEqual(COFRES.falten(s, id), [{ r: a.r, n: a.n }, { r: b.r, n: b.n }]);
    // Amb la pitjor sort del món (l'atzar sempre al començament), les bones són les segures
    const graus = [];
    for (let i = 0; i < 2 * b.n; i++) {
      s.cofres[id] = 1;
      const segur = COFRES.falten(s, id);
      const { peca } = COFRES.obre(s, id, 1, { rnd: () => 0 }).equip[0];
      graus.push(peca.r);
      for (const g of segur) if (g.n === 1) assert.ok(peca.r >= g.r, `${id}, obertura ${i + 1}`);
    }
    assert.deepEqual([graus.filter((r) => r === a.r).length, graus.filter((r) => r === b.r).length], [6, 2], id);
    // El compte es recorda, i cada cofre porta el seu
    const back = META.normalize(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(COFRES.falten(back, id), COFRES.falten(s, id));
    const altre = COFRES.BONS.find((x) => x !== id);
    assert.deepEqual(COFRES.falten(back, altre), [{ r: a.r, n: a.n }, { r: b.r, n: b.n }]);
  }
});

test('l’arca del ferrer: si no es toca res, peces a l’atzar; si se’n demana un lloc, totes d’aquell; la calaixera n’ensenya cinc i se n’endú una', () => {
  const s = META.newSave();
  // De sèrie, i també en un desat d'abans amb un lloc que ningú no havia triat: de tot
  const vell = JSON.parse(JSON.stringify(s));
  vell.obres.lloc = 'casc';
  for (const q of [s, META.normalize(vell)]) {
    assert.equal(q.obres.tria, null);
    q.cofres.ferrer = 60;
    const L = [];
    for (let i = 0; i < 6; i++) L.push(...COFRES.obre(q, 'ferrer', 10).equip.map((x) => EQUIP.llocDe(x.peca)));
    assert.equal(new Set(L).size, EQUIP.LLOC_IDS.length, L.join());
  }
  for (const lloc of EQUIP.LLOC_IDS) {
    assert.ok(COFRES.triaLloc(s, lloc));
    s.cofres.ferrer = 10;
    for (const x of COFRES.obre(s, 'ferrer', 10).equip) assert.equal(EQUIP.llocDe(x.peca), lloc);
  }
  assert.ok(!COFRES.triaLloc(s, 'cua'));
  assert.equal(META.normalize(JSON.parse(JSON.stringify(s))).obres.tria, EQUIP.LLOC_IDS.at(-1));
  assert.ok(COFRES.triaLloc(s, null) && META.normalize(JSON.parse(JSON.stringify(s))).obres.tria === null, 'i es pot tornar a l’atzar');
  // La calaixera: cinc de diferents, també amb un atzar encallat, i cap no és teva fins que la tries
  for (const rnd of [() => 0, () => 0.999, Math.random]) {
    const q = META.newSave();
    q.cofres.ferro = 2;
    const got = COFRES.obre(q, 'ferro', 1, { rnd });
    assert.deepEqual([new Set(got.tria.map((p) => p.m)).size, q.equip.peces.length, got.equip.length], [5, 0, 0]);
    // Si es tanca el joc, les cinc esperen; i mentre esperen no se n'obre cap més
    const back = META.normalize(JSON.parse(JSON.stringify(q)));
    assert.deepEqual([back.tria, COFRES.obre(back, 'ferro'), back.cofres.ferro], [got.tria, null, 1]);
    assert.equal(COFRES.tria(back, 7), null);
    const e = COFRES.tria(back, 3);
    assert.deepEqual([e.peca.m, back.equip.peces.length, back.tria, COFRES.tria(back, 3)], [got.tria[3].m, 1, undefined, null]);
    assert.ok(COFRES.obre(back, 'ferro'));
  }
});

test('les gerres només donen fragments d’heroi, sempre els mateixos de cada raresa, i com millor és la gerra, més n’hi ha', () => {
  let abans = [0, 0, 0, 0];
  for (const id of COFRES.GERRA_IDS) {
    const F = FRAG.GERRES[id];
    let k = 11;
    const rnd = () => ((k = (k * 48271) % 2147483647) / 2147483647);
    for (let i = 0; i < 300; i++) {
      const s = META.newSave();
      s.cofres[id] = 1;
      const got = COFRES.obre(s, id, 1, { rnd });
      assert.deepEqual([got.equip.length, got.granats, got.gifts], [0, 0, 0], id);
      assert.deepEqual([0, 1, 2, 3].map((r) => got.frags.filter((x) => HL.rarDe(x.id) === r).reduce((a, x) => a + x.n, 0)), F.n, id);
      assert.deepEqual([0, 1, 2, 3].map((r) => got.frags.filter((x) => HL.rarDe(x.id) === r).length), F.de.map((n, r) => (F.n[r] ? n : 0)), `${id}: de quants herois`);
    }
    assert.ok(F.n.every((n, r) => n > abans[r] || (!n && !abans[r])), `${id}: ${F.n} · ${abans}`);
    abans = F.n;
  }
  // Deu de cop: cada heroi surt un sol cop a la llista, amb tot el que li toca
  const s = META.newSave();
  s.safirs = COFRES.preu(s, 'fang', 10).val;
  const got = COFRES.obre(s, 'fang', 10);
  assert.equal(new Set(got.frags.map((x) => x.id)).size, got.frags.length);
});

test('els cofres d’un desat d’abans es queden, i els fragments que duien van a part, en safirs per a gerres, un sol cop', () => {
  const s = META.normalize({ v: 2, frag: {}, cofres: { fusta: 5, ferro: 2, or: 1 } });
  assert.deepEqual([s.cofres, s.safirs], [{ fusta: 5, ferro: 2, or: 1 }, 5 * 225 + 750]);
  const altre = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([altre.cofres, altre.safirs], [s.cofres, s.safirs]);
  // El que ve malmès s'arregla
  const m = META.normalize({ v: 2, frag: {}, obres: { n: -4, nivell: 7, lloc: 'cua', sec: { or: [99, 'x'] } }, diari: { dia: 9, fets: { fusta: 1, or: true } }, tria: [{ m: 'cap', r: 1 }, null], cofres: { rar: 3 } });
  assert.deepEqual([m.obres, m.diari, m.tria, m.cofres], [{ n: 0, nivell: 0, sec: { or: [9, 0] }, tria: null }, { dia: 9, fets: {} }, undefined, {}]);
});

test('les torxes: n’hi ha set, entrar en gasta una i es refan soles, també amb el joc tancat', () => {
  const { max, cada } = MONEDES.TORXA;
  assert.deepEqual([max, cada], [7, 20 * 60 * 1000], 'una cada vint minuts');
  const T0 = 1e12;
  const s = META.newSave();
  assert.deepEqual([s.torxes, MONEDES.falta(s, T0)], [{ n: max, t: 0 }, 0], 'plenes, no hi ha res per esperar');
  assert.equal(MONEDES.gastaTorxa(s, T0), true);
  assert.deepEqual([MONEDES.quant(s, 'torxes'), MONEDES.falta(s, T0)], [max - 1, cada]);
  // Gastar-ne una altra no torna a començar el compte
  MONEDES.gastaTorxa(s, T0 + cada / 3);
  assert.deepEqual([s.torxes.n, MONEDES.falta(s, T0 + cada / 3)], [max - 2, cada - cada / 3]);
  assert.equal(MONEDES.falta(s, T0 + cada), cada, 'se n’ha refet una i en comença una altra');
  assert.equal(s.torxes.n, max - 1);
  MONEDES.refes(s, T0 + 50 * cada);
  assert.deepEqual(s.torxes, { n: max, t: 0 }, 'no passen de set');
  // Sense cap, no s'hi entra
  for (let i = 0; i < max; i++) assert.ok(MONEDES.gastaTorxa(s, T0));
  assert.deepEqual([MONEDES.gastaTorxa(s, T0), s.torxes.n], [false, 0]);
  // Les de regal sí que en passen, i llavors no se'n refà cap fins que en torna a faltar
  MONEDES.dona(s, { torxes: max + 3 });
  MONEDES.refes(s, T0 + 9 * cada);
  assert.deepEqual([s.torxes, MONEDES.falta(s, T0 + 9 * cada)], [{ n: max + 3, t: 0 }, 0]);
  // Si el rellotge del telèfon va enrere, es torna a comptar des d'ara i prou
  s.torxes = { n: 2, t: T0 + 90 * cada };
  assert.deepEqual([MONEDES.falta(s, T0), s.torxes], [cada, { n: 2, t: T0 }]);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(s))).torxes, s.torxes);
});

test('la botiga del dia: sis objectes, el primer de franc, i cada dia uns altres', () => {
  const vistos = { k: new Set(), des: new Set(), graus: new Set() };
  for (let dia = 20000; dia < 20160; dia++) {
    const s = META.newSave();
    const { L } = BOTIGA.parada(s, dia);
    assert.equal(L.length, 6);
    assert.deepEqual([L[0].k, BOTIGA.preu(L[0])], ['safirs', 0]);
    assert.ok(L[0].n >= 30 && L[0].n <= 50, `${L[0].n}`);
    assert.deepEqual(BOTIGA.parada(META.newSave(), dia).L, L, 'el mateix dia, els mateixos objectes');
    for (const x of L.slice(1)) {
      assert.ok(BOTIGA.preu(x) > 0 && BOTIGA.preu(x) <= x.val && (x.des ? BOTIGA.preu(x) < x.val : BOTIGA.preu(x) === x.val), JSON.stringify(x));
      vistos.k.add(x.k);
      vistos.des.add(x.des);
      if (x.k === 'peca') vistos.graus.add(x.r);
    }
    // Cap peça repetida
    const P = L.filter((x) => x.k === 'peca').map((x) => x.m);
    assert.equal(new Set(P).size, P.length);
  }
  assert.deepEqual([[...vistos.k].sort(), [...vistos.des].sort((a, b) => a - b), [...vistos.graus].sort()], [['espelmes', 'frag', 'granats', 'peca', 'torxes'], [0, 25, 40], [0, 1, 2, 3]]);
  // El que també es ven a l'apartat de monedes o de gerres hi val el mateix: la rebaixa és de debò
  for (const x of BOTIGA.COSES) {
    if (x.k === 'espelmes') continue; // amb monedes, només es ven aquí
    const c = BOTIGA.canvisDe(x.k).find((y) => y[x.k] === x.n).val;
    assert.equal(x.val, c, JSON.stringify(x));
  }
});

test('comprar a la botiga del dia: es paga, es rep i no torna a sortir fins l’endemà; renovar, tres cops', () => {
  const s = META.newSave();
  const dia = 20000;
  Object.assign(s, { granats: 0, safirs: 0 });
  assert.ok(BOTIGA.perRecollir(s, dia));
  const n = BOTIGA.parada(s, dia).L[0].n;
  assert.deepEqual([BOTIGA.compra(s, 0, dia).premi.safirs, s.safirs], [n, n]);
  assert.deepEqual([BOTIGA.compra(s, 0, dia), s.safirs, BOTIGA.perRecollir(s, dia)], [null, n, false]);
  s.safirs = 0;
  for (let i = 1; i < 6; i++) assert.equal(BOTIGA.compra(s, i, dia), null, 'sense monedes, no');
  for (let r = 0; r <= BOTIGA.RENOVA; r++) {
    Object.assign(s, { granats: 9999, safirs: 9999 });
    const { L } = BOTIGA.parada(s, dia);
    for (let i = 1; i < 6; i++) {
      const x = L[i];
      const abans = { g: s.granats, z: s.safirs };
      const got = BOTIGA.compra(s, i, dia, 1e12);
      assert.ok(got, JSON.stringify(x));
      const pagat = x.mon === 'granats' ? abans.g - s.granats : abans.z - s.safirs;
      assert.equal(pagat, BOTIGA.preu(x), JSON.stringify(x));
      if (x.k === 'peca') assert.equal(got.equip[0].peca.m, x.m);
      if (x.k === 'frag') assert.deepEqual([got.frags[0].id, got.frags[0].n], [x.id, x.n]);
      if (x.k === 'granats') assert.equal(s.granats, abans.g + x.n);
    }
    assert.equal(BOTIGA.renova(s, dia), r < BOTIGA.RENOVA);
    if (r < BOTIGA.RENOVA) assert.deepEqual([BOTIGA.parada(s, dia).fets, BOTIGA.renovacions(s, dia), BOTIGA.parada(s, dia).L[0].n], [[0], BOTIGA.RENOVA - r - 1, n], 'el de franc no torna a sortir');
  }
  // Es desa, i l'endemà tot és nou
  const t = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(t.parada, s.parada);
  assert.ok(BOTIGA.perRecollir(t, dia + 1) && BOTIGA.renovacions(t, dia + 1) === BOTIGA.RENOVA);
  // Una parada malmesa es llença
  for (const dolenta of [{ dia, L: [1, 2] }, { dia, L: s.parada.L.map(() => ({ k: 'peca', m: 'res' })) }, 7]) assert.deepEqual(META.normalize({ v: 3, parada: dolenta }).parada, BOTIGA.buida());
});

test('els granats i les torxes de la botiga: un cop al dia cada cosa, mirant un anunci, i res més', () => {
  const s = META.newSave();
  s.granats = 0;
  assert.deepEqual(Object.keys(BOTIGA.FRANC), ['mes', 'torxes']);
  assert.deepEqual([BOTIGA.franc(s, 'mes', 9).granats, s.granats, BOTIGA.franc(s, 'mes', 9)], [250, 250, null]);
  assert.ok(BOTIGA.monedesDeFranc(s, 9));
  BOTIGA.franc(s, 'torxes', 9);
  assert.deepEqual([MONEDES.quant(s, 'torxes'), BOTIGA.monedesDeFranc(s, 9), BOTIGA.monedesDeFranc(s, 10)], [MONEDES.TORXA.max + 3, false, true]);
  assert.equal(BOTIGA.franc(s, 'res', 10), null);
});

test('les compres amb diners: els safirs, el doble el primer cop, i els packs d’heroi, tres de cada per setmana', () => {
  // Els dels passis, la parada del Corb i la guardiola tenen proves pròpies
  const deBotiga = Object.keys(COMPRES.PRODUCTES).filter((id) => !/^(passi|temp|corb_|guardiola)/.test(id));
  assert.deepEqual(deBotiga.sort(), [...Object.keys(BOTIGA.SAFIRS), ...Object.keys(BOTIGA.ESPELMES), ...BOTIGA.PACKS.map((p) => p.id)].sort());
  const E = (id) => COMPRES.PRODUCTES[id].eur;
  // Com més gros el munt, més safirs per euro
  Object.keys(BOTIGA.SAFIRS).reduce((a, b) => (assert.ok(BOTIGA.SAFIRS[b] / E(b) > BOTIGA.SAFIRS[a] / E(a), b), b));
  const s = META.newSave();
  s.safirs = 0;
  BOTIGA.pagat(s, 'safirs1', 1);
  assert.deepEqual([s.safirs, BOTIGA.doble(s, 'safirs1'), BOTIGA.doble(s, 'safirs2')], [176, false, true]);
  BOTIGA.pagat(s, 'safirs1', 1);
  assert.equal(s.safirs, 264);
  // El munt d'uns vint euros arriba per obrir deu cofres bons de cop
  assert.ok(BOTIGA.SAFIRS.safirs4 >= COFRES.preu({ ...META.newSave(), safirs: 9999 }, 'or', COFRES.DEU).val);
  const dll = 20003 - ((20003 + 3) % 7); // un dilluns
  // Cada pack obre de debò l'heroi que ensenya, i encara en sobren per pujar-lo. Els llegendaris, primer; com a molt n'hi ha quatre
  const rs = BOTIGA.PACKS.map((p) => p.r);
  assert.deepEqual([rs, rs.filter((r) => r === 3).length], [[...rs].sort((a, b) => b - a), 2]);
  for (const p of BOTIGA.PACKS) assert.ok(p.frags > HL.OBRE[p.r], p.id);
  const set = Array.from({ length: 6 }, (_, k) => BOTIGA.packs(META.newSave(), dll + 7 * k));
  for (const L of set) {
    assert.ok(L.length >= 3 && L.length <= 4 && new Set(L.map((p) => p.heroi)).size === L.length, JSON.stringify(L));
    assert.ok(L.every((p) => HL.rarDe(p.heroi) === p.r && p.heroi !== 'fanaler'));
  }
  assert.ok(set.some((L) => L.length === 4) && set.some((L) => L.length === 3) && new Set(set.map((L) => L[0].heroi)).size > 3, 'cada setmana en toca un altre');
  assert.deepEqual(BOTIGA.packs(s, dll + 6), BOTIGA.packs(s, dll), 'fins diumenge, els mateixos');
  for (const { id, r, frags, safirs, heroi } of BOTIGA.packs(s, dll)) {
    const L = BOTIGA.delPack(s, id);
    assert.ok(L.length >= 5 && L.every((h) => HL.rarDe(h) === r));
    const nou = L.find((h) => h !== heroi && !s.heroes.includes(h) && !BOTIGA.packs(s, dll).some((p) => p.heroi === h));
    assert.ok(BOTIGA.triaPack(s, id, nou, dll) && !BOTIGA.triaPack(s, id, 'fanaler', dll) && !BOTIGA.triaPack(s, 'pack9', nou, dll));
    for (let k = 0; k < BOTIGA.PER_SETMANA; k++) {
      assert.ok(BOTIGA.potPagar(s, id, dll));
      const abans = s.safirs;
      const got = BOTIGA.pagat(s, id, dll);
      assert.deepEqual([got.frags[0].id, got.frags[0].n, got.frags[0].nou, s.safirs - abans], [nou, frags, !k, safirs], `${id}, ${k}`);
    }
    assert.deepEqual([0, 6, 7].map((k) => BOTIGA.potPagar(s, id, dll + k)), [false, false, true], 'fins dilluns vinent');
  }
  // Triar per a un pack l'heroi que ja és a l'altre se'ls canvia
  const u = META.newSave();
  const [p1, p2] = BOTIGA.packs(u, dll);
  assert.ok(BOTIGA.triaPack(u, p1.id, p2.heroi, dll));
  assert.deepEqual(BOTIGA.packs(u, dll).slice(0, 2).map((p) => p.heroi), [p2.heroi, p1.heroi]);
  // El valor que diu la cinta surt dels preus de la mateixa botiga
  for (const p of BOTIGA.PACKS) {
    const v = CORB.percentDe(p.id, { frags: { [p.r]: p.frags }, safirs: p.safirs });
    assert.ok(v >= 400 && v <= 900 && v % 10 === 0, `${p.id}: ${v}`);
  }
  // Sense ningú per pujar en aquella raresa, el pack no surt
  const tots = Object.assign(META.newSave(), { heroes: [...META.HERO_IDS], lvl: Object.fromEntries(HL.deRaresa(3).map((h) => [h, HL.HERO_MAX])) });
  assert.ok(BOTIGA.packs(tots, dll).every((p) => p.r < 3));
  // El que s'ha pagat es dona sempre, encara que ja s'hagi arribat al límit
  assert.ok(BOTIGA.pagat(s, 'pack3', dll).frags[0].n);
  const t = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([t.lots, t.comprats], [s.lots, s.comprats]);
});

test('les monedes: es compren amb safirs, els premis se sumen, i les espurnes d’abans passen a ser granats', () => {
  const s = META.newSave();
  for (const { id, val, ...x } of BOTIGA.CANVIS) {
    const [k] = Object.keys(x);
    const abans = MONEDES.quant(s, k);
    s.safirs = val - 1;
    assert.deepEqual([BOTIGA.canvia(s, id), MONEDES.quant(s, k)], [null, abans], id);
    s.safirs = val + 1;
    assert.deepEqual([BOTIGA.canvia(s, id)[k], MONEDES.quant(s, k), s.safirs], [x[k], abans + x[k], 1], id);
  }
  // Com més gros el munt, més en donen per cada safir
  for (const k of ['granats', 'torxes']) BOTIGA.canvisDe(k).reduce((a, b) => (assert.ok(b[k] / b.val > a[k] / a.val, b.id), b));
  assert.deepEqual(MONEDES.suma({ granats: 3, cofre: 'fusta' }, null, { granats: 2, cofres: ['ferro', 'fusta'] }), { granats: 5, cofres: ['fusta', 'ferro', 'fusta'] });
  assert.deepEqual(MONEDES.clausComptades({ cofre: 'fusta', cofres: ['ferro', 'fusta'] }), { fusta: 2, ferro: 1 });
  // Un desat amb espurnes: es canvien un sol cop, arrodonint a favor, i queda apuntat per dir-ho
  const vell = META.normalize({ v: 2, granats: 10, sparks: 101 });
  assert.deepEqual([vell.granats, vell.canvi, 'sparks' in vell, vell.torxes.n], [151, 101, false, MONEDES.TORXA.max]);
  const nou = META.normalize(JSON.parse(JSON.stringify(vell)));
  assert.deepEqual([nou.granats, nou.canvi], [151, 101], 'el canvi de mida dels granats es fa un sol cop');
  // Dels cofres i de les fites no en surten safirs; de les missions, cada dia
  const surt = (o) => JSON.stringify(o).includes('safirs');
  assert.ok(COFRES.COFRE_IDS.every((id) => !surt(COFRES.obre(Object.assign(META.newSave(), { cofres: { [id]: 1 } }), id))) && !surt(CODEX.FITES) && MISSIONS.GRUPS.every((g) => surt(MISSIONS.COFRES[g])) && MISSIONS.safirsDe(0) > 0);
  // El botó del final: la meitat més, arrodonint a favor
  s.granats = 0;
  assert.deepEqual([META.bankMes(s, 7), s.granats], [4, 4]);
  // I tot té nom, dibuix i text en els tres idiomes
  for (const id of MONEDES.MONEDA_IDS) {
    const m = MONEDES.MONEDES[id];
    assert.ok(TEXTS[m.name] && TEXTS[m.desc] && hasIcon(m.icon) && TAULA_IC.ICONES.icones_inici.includes(m.icon), id);
  }
});

test('l’Eixam: cada heroi té els seus cops crítics, que creixen al nivell 4, i al 7 surt amb l’artefacte de nivell II', () => {
  for (const id of META.HERO_IDS) {
    const [a, b, c] = [3, 4, 7].map((l) => HL.alEixam(id, l));
    assert.ok(a.crit >= 0.02 && a.crit <= 0.06, id);
    assert.ok(Math.abs(b.crit - a.crit - 0.03) < 1e-9, id);
    assert.deepEqual([a.inici, b.inici, c.inici], [1, 1, 2], id);
    const s = EIX.create({ ...c, seed: 3 });
    assert.deepEqual([s.slots[0].ids, s.slots[0].lvl, s.st.crit], [[ED.INICI[id]], 2, c.crit], id);
  }
  // Sense dir-ho, cap crític: les partides de prova no canvien
  assert.equal(EIX.create({ seed: 3 }).st.crit, 0);
});

test('granats i claus: en donen els enemics d’elit i els caps, i cada cofre dona el que diu', () => {
  const run = { hero: 'fanaler', rooms: 13, kills: 50, elits: 3, zone: 2, won: false, level: 0, best: 5, dungeon: 0 };
  assert.equal(COFRES.granatsOf(run), 3 + 2 * 8);
  assert.ok(COFRES.granatsOf({ ...run, level: 1 }) > COFRES.granatsOf(run));
  assert.deepEqual(COFRES.clausOf(run, false), ['fusta', 'fusta']);
  assert.deepEqual(COFRES.clausOf({ ...run, zone: 3, won: true }, true), ['fusta', 'fusta', 'fusta', 'or', 'ferro']);
  assert.deepEqual(COFRES.clausOf({ ...run, zone: 3, won: true }, false), ['fusta', 'fusta', 'fusta', 'ferro', 'ferro']);
  const save = META.newSave();
  const got = META.bankRun(save, { ...run, zone: 3, won: true }, 0);
  assert.deepEqual(got.claus, ['fusta', 'fusta', 'fusta', 'or', 'ferro']);
  assert.equal(META.bankRun(save, { ...run, zone: 3, won: true }, 0).claus[3], 'ferro', 'el reial és només el primer cop');
  assert.equal(COFRES.COFRE_IDS.reduce((n, id) => n + (save.cofres[id] || 0), 0), 10);
  for (const id of COFRES.COFRE_IDS.filter((x) => !COFRES.COFRES[x].gerra)) {
    const d = COFRES.COFRES[id];
    for (const k of [0, 0.5, 0.999]) {
      const one = META.newSave();
      COFRES.donaClau(one, id);
      const r = COFRES.obre(one, id, 1, { rnd: () => k });
      assert.ok(r.granats >= d.granats[0] && r.granats <= d.granats[1]);
      assert.deepEqual([r.frags, r.equip.length, one.granats, one.cofres[id]], [[], d.tria ? 0 : 1, r.granats, undefined]);
    }
  }
  // La relíquia de sortida: la partida següent comença amb una de poc comuna o millor
  save.gifts = 0;
  COFRES.obre(save, 'or', 1, { rnd: () => 0.5 });
  assert.equal(save.gifts, 1);
  const start = RUN.newRun(8, 'fanaler', META.metaOf(save));
  assert.equal(start.relics.length, 1);
  assert.ok(RELIC[start.relics[0]].rar >= 2);
  // I el desat ho conserva tot
  const back = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.granats, back.cofres, back.gifts], [save.granats, { fusta: 6, ferro: 3 }, 1]);
});

test('la paga: els campions deixen un granat un sí i un no, i els d’elit de debò, sempre', () => {
  const s = room({ start: [89, 250], enemies: [0, 1, 2, 3, 4].map((i) => ({ type: 'rata', x: 25 + i * 32, y: 60, hp: 1, trait: 'rapid' })).concat({ type: 'rata', x: 89, y: 130, hp: 900 }) });
  s.mods.pierce = 9;
  const granats = [];
  for (let k = 0; k < 40 && s.stats.elits < 5 && s.phase === 'aim'; k++) {
    s.hero.hp = s.hero.maxHp;
    const e = s.enemies.find((x) => x.alive && x.trait);
    launch(s, Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
    settle(s);
    for (const ev of s.events) if (ev.t === 'kill' || ev.t === 'fall') granats.push(ev.granat);
    s.events.length = 0;
  }
  assert.deepEqual([s.stats.elits, s.stats.granats], [5, 3 * GRANAT_ELIT]);
  assert.deepEqual(granats, [true, false, true, false, true]);
  const run = RUN.newRun(3, 'fanaler');
  assert.equal(run.granats, 0);
  Object.assign(run, { granats: 7, elits: 12, zone: 2 });
  assert.equal(COFRES.granatsOf(run), 7 + 2 * 8, 'es cobren els granats que han caigut, no els enemics');
  assert.equal(COFRES.granatsOf({ ...run, granats: undefined }), 12 + 2 * 8, 'una partida desada d’abans compta com abans');
});

test('els enemics d’elit vençuts es compten', () => {
  const s = room({ start: [89, 220], enemies: [{ type: 'rata', x: 89, y: 160, hp: 1, trait: 'blindat' }, { type: 'rata', x: 30, y: 30, hp: 900 }] });
  launch(s, -Math.PI / 2, 1);
  settle(s);
  const kill = s.events.find((e) => e.t === 'kill' || e.t === 'fall');
  if (kill) assert.equal(kill.elit, true);
  assert.equal(s.stats.elits, s.stats.kills);
});

test('missions: les del dia canvien cada dia, la barra té cinc cofres, i tot es recull un sol cop', () => {
  const seen = new Set();
  const total = (L) => L.reduce((x, id) => x + MISSIONS.MISSIONS[id].p, 0);
  for (let day = 1; day < 90; day++) {
    const ids = MISSIONS.tria(day);
    assert.equal(new Set(ids).size, MISSIONS.AL_DIA);
    assert.ok(!ids.includes('portals'), 'els modes tancats no surten a les missions');
    assert.ok(total(ids) >= 100, 'amb les del dia s’ha de poder omplir la barra');
    assert.deepEqual(MISSIONS.tria(day), ids);
    for (const id of MISSIONS.tria(day, ['far'])) seen.add(id);
  }
  assert.equal(seen.size, MISSIONS.DE_GRUP.dia.length, 'han de sortir totes');
  for (const g of ['set', 'mes']) assert.ok(total(MISSIONS.DE_GRUP[g].map((m) => m.id)) >= 100, g);
  const save = META.newSave();
  save.stats.nits = 1; // ja ha jugat: les missions de sempre, i no les de qui comença
  assert.equal(MISSIONS.refresca(save, 20000), true);
  assert.equal(MISSIONS.refresca(save, 20000), false);
  assert.deepEqual([MISSIONS.pendents(save), MISSIONS.cobra(save, 'dia', 'enemics')], [0, 0], 'encara no és feta');
  // El que es fa compta per al dia, la setmana i el mes alhora
  MISSIONS.progress(save, { enemics: 300 });
  MISSIONS.progress(save, { enemics: 300, partida: 1 });
  assert.deepEqual([save.mis.dia.n.enemics, save.mis.set.n.s_enemics, save.mis.mes.n.m_partida], [400, 600, 1]);
  assert.equal(MISSIONS.pendents(save), 2);
  assert.deepEqual([MISSIONS.cobra(save, 'dia', 'enemics'), MISSIONS.cobra(save, 'dia', 'enemics')], [20, 0]);
  // Amb 20 segells s'obre el primer cofre, i cap més
  assert.deepEqual([MISSIONS.segells(save, 'dia'), save.mis.passi.p, MISSIONS.FITES.map((_, i) => MISSIONS.potCofre(save, 'dia', i))], [20, 20, [true, false, false, false, false]]);
  assert.deepEqual(MISSIONS.cobraCofre(save, 'dia', 0), MISSIONS.COFRES.dia[0]);
  assert.deepEqual([MISSIONS.cobraCofre(save, 'dia', 0), MISSIONS.cobraCofre(save, 'dia', 1), save.granats], [null, null, 20]);
  const back = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.mis, save.mis);
  // Tot d'un cop: les missions, els cofres, i la que compta quants dies s'ha arribat a dalt de tot
  for (const id of save.mis.dia.ids) save.mis.dia.n[id] = MISSIONS.MISSIONS[id].n;
  const got = MISSIONS.cobraTot(save, 'dia');
  assert.deepEqual([got.p, got.premi], [total(save.mis.dia.ids) - 20, MONEDES.suma(...MISSIONS.COFRES.dia.slice(1))]);
  assert.deepEqual([MISSIONS.segells(save, 'dia'), save.mis.set.n.s_barra, save.mis.mes.n.m_barra, MISSIONS.perCobrar(save, 'dia')], [100, 1, 1, 0]);
  assert.ok(save.cofres.fusta === 2 && save.safirs === 20);
});

test('missions: el dia, la setmana i el mes tornen a començar quan toca, i el que no s’havia recollit es dona sol', () => {
  const save = META.newSave();
  save.stats.nits = 1; // ja ha jugat: les missions de sempre, i no les de qui comença
  const dia = 20000; // un divendres: el 4 d'octubre de 2024
  assert.deepEqual(MISSIONS.GRUPS.map((g) => MISSIONS.diesFins(g, dia)), [0, 2, 27]);
  for (let d = dia; d < dia + 70; d++) {
    const [w, m] = [new Date((d + 1) * 86400000).getUTCDay() === 1, new Date((d + 1) * 86400000).getUTCDate() === 1];
    assert.deepEqual([MISSIONS.setmanaDe(d) !== MISSIONS.setmanaDe(d + 1), MISSIONS.mesDe(d) !== MISSIONS.mesDe(d + 1)], [w, m], String(d));
    assert.deepEqual([MISSIONS.diesFins('set', d) === 0, MISSIONS.diesFins('mes', d) === 0], [w, m], String(d));
  }
  MISSIONS.refresca(save, dia);
  MISSIONS.progress(save, { partida: 3, enemics: 900 });
  // L'endemà: noves les del dia, i les altres segueixen. Els segells i el primer cofre s'han donat sols, i es diu un cop
  assert.equal(MISSIONS.refresca(save, dia + 1), true);
  assert.deepEqual([save.mis.dia.n, save.mis.dia.fetes, save.mis.dia.cof, save.mis.set.n.s_partida, save.mis.passi.p], [{}, [], [], 3, 40]);
  assert.deepEqual([save.granats, save.torxes.n], [MISSIONS.COFRES.dia[0].granats, MONEDES.TORXA.max + 1]);
  const back = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.mis, save.mis);
  assert.deepEqual([MISSIONS.deute(save), MISSIONS.deute(save)], [{ granats: 20, torxes: 1, cofres: [] }, null]);
  // Quan canvia el mes, el passi torna a zero, i el que hi quedava per recollir també es dona sol
  save.mis.passi.p = 120;
  MISSIONS.pagat(save, 'passi1');
  const [g, s] = [save.granats, save.safirs];
  MISSIONS.refresca(save, dia + 28);
  assert.deepEqual([save.mis.passi.p, save.mis.passi.pagats, save.mis.passi.fets, save.mis.mes.n], [0, [], [[], [], []], {}]);
  assert.deepEqual([save.granats - g, save.safirs - s], [50, 200]);
  // Un desat d'abans, o de trencat, en té de noves i no perd res més
  for (const mis of [{ day: 5, ids: ['sales'], n: { sales: 3 }, paid: {}, all: false }, 7, { passi: 3, dia: { ids: ['res'] } }, { passi: { k: 'x', p: 1e9, fets: [[99, 'a', 2]], pagats: [0, 1, 7] }, deute: { granats: -3, cofres: ['cap'] } }]) {
    const f = META.normalize({ v: 3, granats: 9, stats: { nits: 1 }, mis });
    assert.ok(f.granats === 9 && MISSIONS.refresca(f, dia) && MISSIONS.llista(f, 'dia').length === MISSIONS.AL_DIA && f.mis.deute === null, JSON.stringify(mis));
  }
});

test('el passi del mes: trenta nivells i tres columnes, i les de pagament només si s’han pagat', () => {
  const save = META.newSave();
  save.stats.nits = 1; // ja ha jugat: les missions de sempre
  MISSIONS.refresca(save, 20000);
  assert.ok(MISSIONS.COLUMNES.length === 3 && MISSIONS.COLUMNES.every((c) => c.premis.length === MISSIONS.NIVELLS && c.premis.every((p) => MISSIONS.hiHa(p))));
  save.mis.passi.p = 149;
  assert.deepEqual([MISSIONS.nivellPassi(save), MISSIONS.pendentsPassi(save)], [2, 2]);
  assert.deepEqual([MISSIONS.cobraPassi(save, 0, 0), MISSIONS.cobraPassi(save, 0, 0), MISSIONS.cobraPassi(save, 0, 2), MISSIONS.cobraPassi(save, 1, 0)], [MISSIONS.COLUMNES[0].premis[0], null, null, null]);
  // En pagar-ne una, tot el que ja s'havia passat es pot recollir
  assert.ok(MISSIONS.potPagar(save, 'passi1') && MISSIONS.pagat(save, 'passi1') && !MISSIONS.potPagar(save, 'passi1') && !MISSIONS.pagat(save, 'passi1') && !MISSIONS.pagat(save, 'franc') && !MISSIONS.potPagar(save, 'lot0'));
  assert.equal(MISSIONS.pendentsPassi(save), 3);
  assert.deepEqual(MISSIONS.cobraTotPassi(save), { torxes: 2, safirs: 200, cofres: [] });
  assert.equal(MISSIONS.pendentsPassi(save), 0);
  // Els passis són productes de la botiga, amb preu, nom i dibuix, i el car dona més que el barat
  for (const c of MISSIONS.COLUMNES.slice(1)) assert.ok(COMPRES.PRODUCTES[c.id].eur > 0 && hasIcon(c.icon) && TEXTS[c.name], c.id);
  assert.ok(MISSIONS.safirsDe(2) > 2 * MISSIONS.safirsDe(1) && MISSIONS.safirsDe(1) > 4 * MISSIONS.safirsDe(0));
  // Amb un mes de missions, sense fer-les totes, s'arriba al final: dos dies de cada tres i les setmanes senceres
  assert.ok(20 * 100 + 4 * 100 >= MISSIONS.NIVELLS * MISSIONS.PER_NIVELL);
  // I totes les missions tenen nom i text en els tres idiomes
  for (const [id, m] of Object.entries(MISSIONS.MISSIONS)) assert.ok(TEXTS[m.name] && TEXTS[m.text] && m.p >= 10 && m.p % 5 === 0 && m.n > 0, id);
});

test('la parada del Corb: tres grups de quatre lots, el primer de franc, i cada un un cop fins que el grup torna a començar', () => {
  const save = META.newSave();
  const DIA = 20000; // un dimecres
  for (const g of CORB.GRUPS) {
    const L = CORB.lots(save, g, DIA);
    assert.ok(L.length === 4 && !L[0].id && L.slice(1).every((x) => COMPRES.PRODUCTES[x.id].eur > 0) && L.every((x) => !x.fet && TEXTS[x.name]), g);
  }
  // El de franc es dona un cop, i torna quan toca: l'endemà, el dilluns o el dia 1
  assert.ok(CORB.perRecollir(save, DIA));
  const abans = [save.safirs, save.granats];
  assert.deepEqual([CORB.franc(save, 'dia', DIA).premi.safirs, save.safirs - abans[0], CORB.franc(save, 'dia', DIA), CORB.potFranc(save, 'dia', DIA + 1)], [CORB.LOTS.dia[0].que.safirs, CORB.LOTS.dia[0].que.safirs, null, true]);
  // Els granats només es regalen a la botiga, els de cada dia
  assert.deepEqual([save.granats, CORB.GRUPS.some((g) => CORB.LOTS[g][0].que.granats)], [abans[1], false]);
  assert.ok(CORB.franc(save, 'set', DIA) && CORB.franc(save, 'mes', DIA) && !Object.keys(save.cofres).length);
  const cops = (g) => [...Array(70)].reduce((n, _, i) => n + (CORB.franc(save, g, DIA + 1 + i) ? 1 : 0), 0);
  assert.equal(cops('set'), 10);
  assert.ok([2, 3].includes(cops('mes')));
  assert.equal(CORB.perRecollir(save, DIA + 71), true);
  // Un lot pagat es dona sencer, i no es pot tornar a demanar fins que el grup torna a començar
  const s2 = META.newSave();
  for (const g of CORB.GRUPS) for (const x of CORB.lots(s2, g, DIA).slice(1)) {
    assert.ok(CORB.potPagar(s2, x.id, DIA), x.id);
    const te = { ...s2, torxes: s2.torxes.n };
    const F = x.frags.map((f) => ({ ...f, te: s2.heroes.includes(f.id) }));
    const got = CORB.pagat(s2, x.id, DIA, 1);
    for (const k of ['granats', 'safirs', 'espelmes']) assert.equal(s2[k] - te[k], x.que[k] || 0, `${x.id} ${k}`);
    assert.equal(s2.torxes.n - te.torxes, x.que.torxes || 0);
    assert.deepEqual([got.frags.map((f) => [f.id, f.n]), F.map((f) => HL.rarDe(f.id))], [F.map((f) => [f.id, f.n]), Object.keys(x.que.frags || {}).map(Number)], 'els fragments que es donen són els que s’ensenyaven');
    assert.deepEqual(got.equip.map((e) => [e.peca.m, e.peca.r]), x.peca ? [[x.peca.m, x.que.peca]] : [], 'la peça que es dona és la que s’ensenyava');
    assert.ok(!CORB.potPagar(s2, x.id, DIA) && CORB.potPagar(s2, x.id, DIA + 40) && s2.comprats[x.id] === 1);
  }
  assert.ok(!CORB.potPagar(s2, 'pack1', DIA) && !CORB.potPagar(s2, undefined, DIA) && !CORB.pagat(s2, 'safirs1', DIA));
});

test('la parada del Corb: el «×N» de cada lot és veritat, comptat amb els preus de la botiga', () => {
  // La vara de mesurar: per aquests diners, els safirs que donaria la botiga. Pagant el que val cada munt, com a mínim els seus
  for (const id in BOTIGA.SAFIRS) assert.ok(CORB.safirsPer(COMPRES.PRODUCTES[id].eur) >= BOTIGA.SAFIRS[id] - 1e-6, id);
  // Tot el que hi ha en un lot es ven a la botiga: cada cosa, al seu preu més baix
  for (const x of BOTIGA.CANVIS) assert.ok(x.val >= CORB.valor({ granats: x.granats, torxes: x.torxes }) - 1e-6, x.id);
  for (const x of BOTIGA.COSES) assert.ok(CORB.valor({ [x.k]: x.n }) <= (x.mon === 'granats' ? CORB.valor({ granats: x.val }) : x.val) + 1e-6, x.k);
  for (const g of CORB.GRUPS) for (const x of CORB.LOTS[g].slice(1)) {
    const n = CORB.vegades(x.id, x.que);
    assert.ok(n >= 3 && n <= 5, `${x.id}: ×${n}`);
    assert.ok(CORB.valor(x.que) >= n * CORB.safirsPer(COMPRES.PRODUCTES[x.id].eur) - 1e-6, `${x.id} no arriba a ×${n}`);
  }
  assert.deepEqual([CORB.vegades('guardiola', { safirs: CORB.MAX }), CORB.aLaBotiga('guardiola')], [4, 550]);
  // Qui no paga també té alguna cosa cada dia, cada setmana i cada mes
  for (const g of CORB.GRUPS) assert.ok(CORB.valor(CORB.LOTS[g][0].que) > 0);
});

test('la guardiola: s’empassa safirs a cada partida, no en deixa escapar cap i només s’obre plena', () => {
  const save = META.newSave();
  META.bankSwarm(save, { un: true, nit: 'cementiri', grau: 0, won: true, vencuts: ['cementiri'], t: 700, kills: 1600, elits: 8 });
  assert.equal(save.guardiola.n, 40 + 16 + 15);
  assert.ok(CORB.queSempassa({ kills: 90000, elits: 90, caps: 4 }) === 100 && CORB.queSempassa({}) === 0);
  assert.ok(!CORB.potPagar(save, 'guardiola', 1));
  // Entre vint i seixanta partides, plena; i a partir d'aquí ja no n'hi caben més
  let n = 0;
  while (!CORB.plena(save)) CORB.engreixa(save, { kills: 1600, elits: 8, caps: 1 }), n++;
  assert.ok(n >= 20 && n <= 60, `${n} partides`);
  assert.equal(CORB.engreixa(save, { kills: 1600 }), 0);
  const abans = save.safirs;
  assert.ok(CORB.potPagar(save, 'guardiola', 1));
  assert.equal(CORB.pagat(save, 'guardiola', 1).premi.safirs, CORB.MAX);
  assert.deepEqual([save.safirs - abans, save.guardiola, CORB.potPagar(save, 'guardiola', 1)], [CORB.MAX, { n: 0, cops: 1, vist: false }, false]);
  // També s'engreixa a la masmorra, a l'Arena i als rebots
  MASMORRA.tanca(save, { safirs: 0, fanals: 0, kills: 400, level: 1 });
  ARENA.tanca(save, 20000, { t: 60, heroi: 'fanaler', kills: 400, level: 1 });
  assert.equal(save.guardiola.n, 20);
  // Una que ja s'havia vist plena quan n'hi cabien menys, ho continua sent
  assert.ok(CORB.plena(META.normalize({ guardiola: { n: 2000, cops: 0, vist: true } })));
  // Un desat estrany no la trenca, ni els lots
  const s = META.normalize({ guardiola: { n: 1e9, cops: -3 }, corb: { dia: { p: 5, fets: [0, 9, 'a', 2] }, set: 7 }, comprats: { guardiola: 2, corb_mes3: 1, res: 4 } });
  assert.deepEqual([s.guardiola, s.corb, s.comprats], [{ n: CORB.MAX, cops: 0, vist: false }, { dia: { p: 5, fets: [0, 2] }, set: { p: 0, fets: [] }, mes: { p: 0, fets: [] } }, { corb_mes3: 1, guardiola: 2 }]);
});

// ---------- El passi de temporada ----------

const DIA_NEU = 20816; // 29 de desembre de 2026
test('el passi de temporada: dos mesos cada un, quatre missions més cada setmana, i amb totes se n’acaba de sobra', () => {
  const k = TEMPORADA.quina(DIA_NEU);
  const data = (d) => new Date(d * 86400000).toISOString().slice(0, 10);
  assert.deepEqual([data(TEMPORADA.comenca(k)), data(TEMPORADA.ultimDia(k)), TEMPORADA.temporadaDe(k).id], ['2026-12-01', '2027-01-31', 'neu']);
  assert.deepEqual([data(TEMPORADA.comenca(k + 1)), data(TEMPORADA.ultimDia(k + 1)), TEMPORADA.temporadaDe(k + 1).id], ['2027-02-01', '2027-03-31', 'carnaval']);
  for (let d = TEMPORADA.comenca(k); d < TEMPORADA.comenca(k) + 800; d++) {
    const q = TEMPORADA.quina(d);
    assert.ok(d >= TEMPORADA.comenca(q) && d <= TEMPORADA.ultimDia(q), data(d));
  }
  const save = META.newSave();
  MISSIONS.refresca(save, TEMPORADA.comenca(k));
  assert.equal(save.temp.ids.length, 4);
  assert.equal(TEMPORADA.diesPerSetmana(1, TEMPORADA.comenca(k)), 7);
  MISSIONS.refresca(save, DIA_NEU);
  assert.equal(save.temp.ids.length, 20);
  assert.equal(TEMPORADA.obertes(TEMPORADA.ultimDia(k)), TEMPORADA.SETMANES);
  // Fins a l'última setmana queden dies per fer-la, i no cal fer-les totes
  assert.ok(TEMPORADA.ultimDia(k) - TEMPORADA.comenca(k) - 7 * (TEMPORADA.SETMANES - 1) >= 7);
  const L = Object.values(TEMPORADA.MISSIONS);
  const punts = L.reduce((s, m) => s + m.p, 0);
  const cal = TEMPORADA.PER_NIVELL * TEMPORADA.NIVELLS;
  assert.ok(punts >= cal * 1.15 && punts <= cal * 1.35, `${punts} punts de ${cal}`);
});

test('el passi de temporada: les missions s’omplen jugant, donen punts, i cada columna es cobra un sol cop i només si és oberta', () => {
  const save = META.newSave();
  MISSIONS.refresca(save, DIA_NEU);
  for (let i = 0; i < 5; i++) MISSIONS.progress(save, { partida: 1, enemics: 600 });
  assert.equal(TEMPORADA.missionsPendents(save), 2);
  assert.equal(TEMPORADA.cobraMissio(save, 't0_0'), 40);
  assert.equal(TEMPORADA.cobraMissio(save, 't0_0'), 0);
  assert.equal(TEMPORADA.cobraMissions(save), 50);
  const P = TEMPORADA.PASSI;
  assert.deepEqual([P.nivell(save), P.pendents(save), P.pot(save, 0, 0), P.pot(save, 1, 0), P.pot(save, 0, 1)], [1, 1, true, false, false]);
  const [clau] = TEMPORADA.columnes(save)[0].premis[0].cofres;
  assert.deepEqual(P.cobra(save, 0, 0).premi.cofres, [clau]);
  assert.deepEqual([save.cofres[clau], P.cobra(save, 0, 0), P.cobra(save, 2, 0)], [1, null, null]);
  // Un passi pagat dona també els nivells d'abans, i un de sol no obre l'altre
  assert.ok(P.pagat(save, 'temp2'));
  assert.ok(!P.pagat(save, 'temp2') && !P.obert(save, 1));
  const got = P.cobra(save, 2, 0);
  assert.deepEqual([got.vestits, got.frags.map((f) => [f.id, f.n])], [['neu_fanaler'], [['hivernera', 4]]]);
  assert.equal(HEROES.fanaler.sprite, 'neu_fanaler');
  VESTITS.posa(save, 'fanaler', null);
  assert.equal(HEROES.fanaler.sprite, 'fanaler');
});

test('el passi de temporada: el que no s’ha recollit es dona sol en acabar-se, els passis no passen a la següent i el rellotge endarrerit no hi fa res', () => {
  const save = META.newSave();
  MISSIONS.refresca(save, DIA_NEU);
  TEMPORADA.PASSI.pagat(save, 'temp1');
  TEMPORADA.omple(save, 200);
  const k = save.temp.k;
  const safirs = save.safirs;
  assert.equal(TEMPORADA.refresca(save, DIA_NEU - 60), false);
  assert.deepEqual([save.temp.k, save.temp.ids.length], [k, 20]);
  MISSIONS.refresca(save, TEMPORADA.comenca(k + 1));
  assert.deepEqual([save.temp.k, save.temp.ids.length, TEMPORADA.PASSI.obert(save, 1), TEMPORADA.PASSI.nivell(save)], [k + 1, 4, false, 0]);
  assert.equal(save.safirs - safirs, 300);
  assert.equal(TEMPORADA.pendents(save), 1);
  const s = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(s.temp, save.temp);
  const d = TEMPORADA.deute(save);
  assert.ok(d.premi.safirs === 300 && d.premi.cofres.length === 1 && d.frags[0].id === 'hivernera');
  assert.equal(TEMPORADA.deute(save), null);
  // Un aspecte que ja es té, i els fragments que ja no serveixen, es donen en safirs
  VESTITS.dona(save, 'gala_arlequi');
  const v = TEMPORADA.valdria(save, TEMPORADA.columnes(save)[2].premis[0]);
  assert.deepEqual([v.vestits, v.safirs], [[], TEMPORADA.PER_VESTIT]);
  VESTITS.posa(save, 'arlequi', null);
});

test('el passi de temporada: a cada nivell hi ha premi a les tres columnes, i cada columna de pagament dona més que l’anterior', () => {
  const save = META.newSave();
  for (const t of TEMPORADA.TEMPORADES) {
    assert.equal(HL.rarDe(t.heroi), 3, t.heroi);
    assert.ok(VESTITS.VESTITS[t.vestit] && TAULA[t.vestit] && PES[`tem_${t.id}`], t.vestit);
    for (const e of ['_a', '_f', '_c', '_d', '_bola']) assert.ok(TAULA[t.vestit + e], t.vestit + e);
    const C = TEMPORADA.columnesDe(t);
    assert.ok(C.length === 3 && C.every((c) => c.premis.length === TEMPORADA.NIVELLS));
    const frags = C.map((c) => c.premis.reduce((s, p) => s + (p.frags ? p.frags[0].n : 0), 0));
    assert.deepEqual(frags, [2, 6, 12]);
    assert.equal(frags.reduce((a, b) => a + b, 0), HL.obreDe(t.heroi), 'amb totes tres columnes, l’heroi de la temporada és teu');
  }
  MISSIONS.refresca(save, DIA_NEU);
  assert.deepEqual([0, 1, 2].map((c) => TEMPORADA.totalDe(save, c, 'safirs')), [360, 3900, 9400]);
  // Un desat estrany no el trenca
  const s = META.normalize({ temp: { k: 12162, ids: ['t0_0', 'x', 't0_0'], n: { t0_0: 99 }, fetes: ['t0_0', 't0_1'], passi: { p: -4, pagats: [1, 7], fets: [[0, 0, 90], 3] }, deute: 5 }, vestits: { te: ['neu_fanaler', 'x'], duu: { fanaler: 'gala_arlequi' } } });
  assert.deepEqual([s.temp.ids, s.temp.n, s.temp.fetes, s.temp.passi.p, s.temp.deute], [['t0_0'], { t0_0: 5 }, ['t0_0'], 0, null]);
  assert.equal(VESTITS.quinDuu(s, 'fanaler'), null);
});

test('assistència: un premi per dia, set per volta, i saltar-se un dia no fa perdre res', () => {
  const save = META.newSave();
  const { llavor } = save.assist;
  const conta = {};
  for (let k = 0; k < 400; k++) {
    const V = ASSIST.volta(llavor + k, k % 5);
    assert.deepEqual(ASSIST.volta(llavor + k, k % 5), V, 'es veu des del primer dia, i no canvia');
    // El primer, una clau i una peça d'equip; el setè, fragments d'un heroi rar o llegendari; i mai torxes
    assert.ok(V.length === 7 && COFRES.COFRES[V[0].cofre] && !COFRES.COFRES[V[0].cofre].gerra && EQUIP.PECES[V[0].peca.m], JSON.stringify(V[0]));
    assert.ok(H_RAR(V[6].frag) >= 2 && V[6].n === { 2: 3, 3: 1 }[H_RAR(V[6].frag)] && Object.keys(V[6]).length === 2, JSON.stringify(V[6]));
    assert.ok(!/torxes|espelmes/.test(JSON.stringify(V)));
    V.slice(1, 6).forEach((p, i) => {
      const [q, ...mes] = Object.keys(p);
      assert.ok(!mes.length && (!i || Object.keys(V[i])[0] !== q), `${JSON.stringify(V)}: dos dies seguits el mateix`);
      conta[q] = (conta[q] || 0) + 1;
    });
  }
  // Els safirs són el que més surt, i els granats, el que menys
  assert.ok(conta.safirs > conta.cofre && conta.safirs > conta.peca && conta.granats < conta.peca && conta.granats < conta.cofre && conta.granats > 40, JSON.stringify(conta));
  // El primer cop que s'obre el joc ja n'hi ha un
  assert.ok(ASSIST.aPunt(save, 50));
  const V = ASSIST.premis(save);
  let E = ASSIST.estat(save, 50);
  assert.deepEqual([E.i, E.fets, E.ara], [0, 0, true]);
  const got = ASSIST.recull(save, 50);
  assert.deepEqual([MONEDES.clausComptades(got.premi), got.equip.length, save.cofres[V[0].cofre], save.equip.peces.length], [{ [V[0].cofre]: 1 }, 1, 1, 1]);
  assert.equal(ASSIST.recull(save, 50), null);
  assert.equal(ASSIST.recull(save, 49), null, 'canviar el rellotge enrere no en dona cap');
  E = ASSIST.estat(save, 50);
  assert.deepEqual([E.i, E.fets, E.ara], [0, 1, false]);
  assert.deepEqual([ASSIST.estat(save, 58).i, ASSIST.estat(save, 58).ara], [1, true], 'tot i els dies perduts, toca el segon');
  for (let d = 0; d < 5; d++) assert.ok(ASSIST.recull(save, 60 + d));
  // El setè: els fragments, i la volta es veu plena fins l'endemà
  const f = ASSIST.recull(save, 70).frags[0];
  assert.deepEqual([f.id, f.n, save.frag[f.id]], [V[6].frag, V[6].n, V[6].n]);
  E = ASSIST.estat(save, 70);
  assert.deepEqual([E.i, E.fets, E.ara, E.premis], [6, 7, false, V]);
  E = ASSIST.estat(save, 71);
  assert.ok(E.i === 0 && E.fets === 0 && E.ara && JSON.stringify(E.premis) !== JSON.stringify(V), 'després del setè, una altra volta, amb altres premis');
  // Si l'heroi ja és al màxim, safirs
  const ple = META.newSave();
  const { frag: h, n: quants } = ASSIST.premis(ple)[6];
  Object.assign(ple, { heroes: ['fanaler', h], lvl: { [h]: HERO_MAX }, assist: { ...ple.assist, n: 6 } });
  assert.deepEqual([ASSIST.recull(ple, 5).premi.safirs, ple.frag[h]], [ASSIST.PER_FRAGMENT * quants, undefined]);
  // El rellotge del mòbil anava avançat, i es posa bé: no s'ha d'esperar fins aquell dia. D'un dia per l'altre, en canvi, no se'n guanya cap
  const av = META.newSave();
  av.assist.dia = 500;
  assert.ok(ASSIST.aPunt(av, 100) && !ASSIST.aPunt(av, 499) && !ASSIST.aPunt(av, 500) && ASSIST.aPunt(av, 501));
  // Es desa, i qui ja havia recollit el regal d'avui, d'abans que hi hagués l'assistència, no en té un altre fins demà
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(save))).assist, save.assist);
  const vell = META.normalize({ regal: { day: 90, n: 12 } });
  assert.deepEqual([ASSIST.aPunt(vell, 90), ASSIST.aPunt(vell, 91), vell.assist.n, 'regal' in vell], [false, true, 0, false]);
});

test('la guia: ensenya el joc amb missions, la que es pot fer ara passa al davant, i cada premi es reclama un sol cop', () => {
  const ids = GUIA.GUIA.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of GUIA.GUIA) assert.ok(TEXTS[g.text] && g.n > 0 && MISSIONS.hiHa(g.premi) && g.va.length && !/%|«/.test(g.text), g.id);
  const save = META.newSave();
  const ara = () => GUIA.actual(save);
  assert.deepEqual([ara().id, ara().n, ara().goal, ara().done], ['partida', 0, 1, false], 'la primera, jugar');
  assert.equal(GUIA.cobra(save, 'partida'), null, 'encara no és feta');
  // Amb la clau de l'assistència ja es pot obrir un cofre, però la primera continua sent jugar. Si s'obre, es pot reclamar
  save.cofres.fusta = 1;
  assert.equal(ara().id, 'partida');
  COFRES.obre(save, 'fusta', 1, { rnd: rng(3) });
  assert.deepEqual([ara().id, ara().done], ['cofre', true]);
  assert.deepEqual([GUIA.cobra(save, 'cofre').safirs, GUIA.cobra(save, 'cofre'), save.safirs], [40, null, 40]);
  assert.equal(ara().id, 'partida');
  MISSIONS.progress(save, { partida: 1 });
  assert.ok(ara().done && MONEDES.clausComptades(GUIA.cobra(save, 'partida')).fusta === 1);
  delete save.cofres.fusta;
  // Dues peces iguals: es poden combinar, i és el que es demana. Amb una de gastada, ja no
  assert.equal(ara().id, 'missio', 'amb una sola peça no se’n demanen dues');
  for (let i = 0; i < 4; i++) EQUIP.guarda(save, EQUIP.nova(EQUIP.PECA_IDS[0], 0));
  assert.ok(EQUIP.perPujar(save));
  assert.ok(ara().id === 'equip' && !ara().done, 'tenir-les no és portar-les: s’han de posar');
  assert.equal(EQUIP.posaMillor(save).length, 2);
  assert.ok(ara().done && GUIA.cobra(save, 'equip'));
  assert.equal(ara().id, 'combina');
  assert.ok(EQUIP.deCop(save, 3).n > 0);
  assert.deepEqual([ara().id, ara().done], ['combina', true]);
  assert.equal(GUIA.cobra(save, 'combina').safirs, 60);
  // Prou fragments per pujar un heroi, i prou safirs per a una gerra
  save.frag.fanaler = 50;
  assert.equal(ara().id, 'heroi');
  assert.ok(META.levelUp(save, 'fanaler') && ara().done && GUIA.cobra(save, 'heroi'));
  save.safirs = COFRES.COFRES.fang.safirs;
  assert.equal(ara().id, 'gerra');
  COFRES.obre(save, 'fang', 1, { rnd: rng(5) });
  assert.ok(ara().done && GUIA.cobra(save, 'gerra'));
  // Es desa; i, quan són totes fetes, no en queda cap
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(save))).guia, save.guia);
  save.guia.fetes = ids.slice();
  assert.equal(GUIA.actual(save), null);
  // Qui ja jugava abans que n'hi hagués només en troba les que li queden de debò, i cap de feta per cobrar
  const vell = META.normalize({ v: 4, stats: { nits: 20 }, ass: { n: { partida: 20, cofre: 9, caps: 3 } }, mil: { [META.UPGRADES[0].id]: 6 }, rec: { caps: { cementiri: 2 } } });
  assert.ok(['partida', 'cofre', 'equip', 'cap', 'dificil', 'millores'].every((id) => vell.guia.fetes.includes(id)) && !vell.guia.fetes.includes('infern'), vell.guia.fetes.join());
  assert.ok(!GUIA.actual(vell).done);
  assert.deepEqual(META.normalize({ guia: { n: { peca: -3, x: 9 }, fetes: ['x', 'cofre', 'cofre'] } }).guia, { n: {}, fetes: ['cofre'] });
});

test('la guia: no se’n queda cap encallada, i la del cofre diu quin és el que es pot obrir', () => {
  // Sense claus, ni granats, ni safirs, ni peces: el que es demana sempre es pot fer jugant
  const save = META.newSave();
  MISSIONS.progress(save, { partida: 1 });
  save.guia.fetes.push('partida');
  const gratis = ['missio', 'camp', 'fusio', 'masmorra', 'cap', 'arena', 'tranquil', 'dificil', 'colla', 'infern', 'far'];
  const vistes = [];
  for (let g = GUIA.actual(save); g; g = GUIA.actual(save)) {
    vistes.push(g.id);
    save.guia.fetes.push(g.id);
  }
  assert.deepEqual(vistes, gratis);
  // Amb una clau de la calaixera, el cofre que s'assenyala és aquest, i no el reial, que és a dalt de tot
  save.guia.fetes = ['partida'];
  assert.equal(GUIA.actual(save).id, 'missio');
  save.cofres.ferro = 1;
  assert.deepEqual([GUIA.actual(save).id, GUIA.actual(save).mira], ['cofre', 'ferro']);
  COFRES.obre(save, 'ferro', 1, { rnd: rng(4) });
  assert.ok(GUIA.cobra(save, 'cofre'));
  // Amb prou granats, la millora; sense, no
  save.granats = META.preuMillora(save) - 1;
  assert.notEqual(GUIA.actual(save).id, 'millora');
  save.granats++;
  assert.equal(GUIA.actual(save).id, 'millora');
});

test('reiniciar el progrés: tot torna a zero, menys qui juga, els ajustos i les compres per tancar', () => {
  const save = META.newSave();
  QUI.entra(save, 'google', 'Corb1234', rng(2));
  Object.assign(save, { heroes: ['fanaler', 'rei'], hero: 'rei', granats: 900, safirs: 4000, rebuts: ['abc'], tutor: true, gifts: 2 });
  Object.assign(save.opts, { idioma: 'ca', vol: 0.3 });
  save.compte.cobrats = 3;
  save.cofres.or = 2;
  save.guia.fetes = GUIA.GUIA.map((g) => g.id);
  save.stats.nits = 40;
  EQUIP.guarda(save, EQUIP.nova(EQUIP.PECA_IDS[0], 0));
  const nou = META.deZero(save);
  const zero = META.newSave();
  for (const k of Object.keys(zero)) if (!['opts', 'compte', 'rebuts', 'assist'].includes(k)) assert.deepEqual(nou[k], zero[k], k); // l'assistència reparteix a l'atzar
  assert.deepEqual([nou.opts, nou.rebuts], [save.opts, ['abc']]);
  assert.deepEqual([nou.compte.nom, nou.compte.codi, nou.compte.cobrats, nou.compte.nou], ['Corb1234', save.compte.codi, 3, true]);
  assert.equal(GUIA.actual(nou).id, 'partida');
  assert.ok(ASSIST.aPunt(nou, 100), 'l’assistència, des del primer dia');
  // I es desa: en tornar a obrir el joc, la del compte de Google no se li posa sola
  const obert = META.normalize(JSON.parse(JSON.stringify(nou)));
  assert.deepEqual([obert.compte, obert.guia.fetes, obert.heroes], [nou.compte, [], ['fanaler']]);
});

test('els rebots donen safirs: més com més avall s’arriba, i un premi en guanyar', () => {
  const run = (o) => ({ hero: 'fanaler', rooms: 1, kills: 0, zone: 0, won: false, level: 0, best: 0, dungeon: 0, ...o });
  const L = Array.from({ length: 24 }, (_, i) => COFRES.safirsOf(run({ rooms: i + 1, zone: Math.floor(i / 6) })));
  assert.equal(L[0], 0, 'sense passar cap sala, res');
  assert.ok(L.every((x, i) => !i || x > L[i - 1]), L.join());
  const tot = COFRES.safirsOf(run({ rooms: 24, zone: 3, won: true }));
  assert.ok(tot > L[23] + COFRES.SAFIRS_REBOTS.guanyar - 1 && tot >= 150 && tot <= 250, `${tot}`);
  assert.ok(COFRES.safirsOf(run({ rooms: 24, zone: 3, won: true, level: 1 })) > tot);
  // El que diu cada sala en acabar-la és el que se'n cobra
  assert.equal(COFRES.safirsOf(run({ rooms: 2 })), COFRES.safirsSala(run({ rooms: 1 })));
  const save = META.newSave();
  const got = META.bankRun(save, run({ rooms: 9, zone: 1 }));
  assert.ok(got.safirs > 0 && save.safirs === got.safirs);
});

test('missions: el primer dia, la primera setmana i el primer mes de qui comença en tenen d’altres, i els cofres són més bons', () => {
  const val = (g) => { // el que valen, a ull: els safirs, i cada clau segons el cofre
    const V = { fusta: 40, ferro: 90, or: 220, ferrer: 260 };
    return (L) => L[g].reduce((s, p) => s + (p.safirs || 0) + (p.granats || 0) * 0.3 + Object.entries(MONEDES.clausComptades(p)).reduce((x, [id, n]) => x + n * V[id], 0), 0);
  };
  for (const g of MISSIONS.GRUPS) {
    assert.equal(MISSIONS.PRIMERES[g].reduce((s, m) => s + m.p, 0), 100, g);
    assert.ok(MISSIONS.PRIMERS[g].length === 5 && val(g)(MISSIONS.PRIMERS) > 1.6 * val(g)(MISSIONS.COFRES), `${g}: ${val(g)(MISSIONS.PRIMERS)} i ${val(g)(MISSIONS.COFRES)}`);
  }
  // Un dilluns 2: tot és el primer
  const dl = COFRES.dayOf(new Date(2024, 8, 2, 12));
  const save = META.newSave();
  MISSIONS.refresca(save, dl);
  assert.deepEqual(MISSIONS.GRUPS.map((g) => save.mis[g].pr), [1, 1, 1]);
  assert.deepEqual(save.mis.dia.ids, MISSIONS.PRIMERES.dia.map((m) => m.id));
  MISSIONS.progress(save, { partida: 1, enemics: 300, cofre: 1, puja: 1, nivell: 9, camp: 3 });
  const { p, premi } = MISSIONS.cobraTot(save, 'dia');
  assert.deepEqual([p, premi], [100, MONEDES.suma(...MISSIONS.PRIMERS.dia)]);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(save))).mis, save.mis);
  // L'endemà, les de sempre; la setmana i el mes segueixen fins que s'acaben
  save.stats.nits = 1;
  MISSIONS.refresca(save, dl + 1);
  assert.deepEqual([MISSIONS.GRUPS.map((g) => save.mis[g].pr), save.mis.dia.ids], [[0, 1, 1], MISSIONS.tria(dl + 1)]);
  MISSIONS.refresca(save, dl + 7);
  assert.deepEqual([save.mis.set.pr, save.mis.mes.pr, MISSIONS.cofres(save, 'set')], [0, 1, MISSIONS.COFRES.set]);
  // Qui comença un dissabte 28 en té tan pocs dies que la setmana i el mes següents també ho són
  const tard = META.newSave();
  const ds = COFRES.dayOf(new Date(2024, 8, 28, 12));
  MISSIONS.refresca(tard, ds);
  tard.stats.nits = 4;
  assert.deepEqual(MISSIONS.GRUPS.map((g) => tard.mis[g].pr), [1, 2, 2]);
  MISSIONS.refresca(tard, ds + 3);
  assert.deepEqual(MISSIONS.GRUPS.map((g) => tard.mis[g].pr), [0, 1, 1]);
  MISSIONS.refresca(tard, ds + 40);
  assert.deepEqual(MISSIONS.GRUPS.map((g) => tard.mis[g].pr), [0, 0, 0]);
  // I qui ja jugava no les té
  const vell = META.normalize({ stats: { nits: 9 } });
  MISSIONS.refresca(vell, dl);
  assert.deepEqual(MISSIONS.GRUPS.map((g) => vell.mis[g].pr), [0, 0, 0]);
});

test('el dia és el del telèfon, no el de Greenwich', () => {
  const noon = new Date(2026, 11, 24, 0, 30);
  assert.equal(COFRES.dayOf(noon), COFRES.dayOf(new Date(2026, 11, 24, 23, 30)));
  assert.equal(COFRES.dayOf(noon) + 1, COFRES.dayOf(new Date(2026, 11, 25, 0, 5)));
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
  // Arlequí: al rang 2 gira dues vegades per llançament; al rang 3 cada gir compta com un rebot
  s = mk('arlequi', 0, []);
  fly(s, 10);
  assert.equal(skill(s, 150, s.hero.y), true);
  assert.equal(skill(s, 10, s.hero.y), false);
  s = mk('arlequi', 2, []);
  fly(s, 10);
  assert.equal(skill(s, 150, s.hero.y), true);
  assert.equal(skill(s, 10, s.hero.y), true);
  assert.ok(s.hero.vx < 0);
  assert.equal(skill(s, 150, s.hero.y), false);
  s = mk('arlequi', 3, []);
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
  // Pols: després de l'aleteig, l'enemic que travessa queda atordit; sense aleteig, no
  for (const flap of [true, false]) {
    s = mk('arna', 2, [{ type: 'rata', x: 80, y: 150, hp: 500 }]);
    s.hero.x = 80;
    s.hero.y = 230;
    launch(s, UP, 1);
    for (let i = 0; i < 2; i++) step(s, DT);
    if (flap) skill(s, 0, 0);
    for (let i = 0; i < 600 && s.phase === 'flight' && s.enemies[0].hp === 500; i++) step(s, DT);
    assert.ok(s.enemies[0].hp < 500);
    assert.equal(s.enemies[0].stun, flap ? 1 : 0);
  }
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
  for (const n of [2, 3]) assert.equal(quake(n), Math.round(HEROES.roc.atk * HEROES.roc.ranks[n - 1].quake));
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

test('l’estrebada (el Cérvol i el Pastor) porta els enemics cap a l’heroi; els pesants, menys', () => {
  const mk = (rank, enemies) => room({ hero: { type: 'cervol', rank }, enemies });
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
  // Rangs: fa mal i, des del segon, n'hi ha dues
  for (const [rank, twice] of [[1, false], [2, true], [3, true]]) {
    q = pull(rank, 'rata', 40);
    assert.equal(500 - q.e.hp, Math.round(HEROES.cervol.atk * HEROES.cervol.ranks[rank - 1].yank));
    assert.equal(skill(q.s, 0, 0), twice);
    assert.equal(skill(q.s, 0, 0), false);
  }
  // Estirar un enemic per sobre d'un forat el fa caure
  const s = room({ hero: { type: 'cervol' }, enemies: [{ type: 'rata', x: 128, y: 120, hp: 500 }], pits: [{ x: 102, y: 120, rx: 14, ry: 12 }] });
  s.hero.y = 120;
  s.hero.x = 70;
  s.rec = true;
  launch(s, UP, 0.5);
  step(s, DT);
  skill(s, 0, 0);
  settle(s);
  assert.ok(s.events.some((e) => e.t === 'fall'), 'la rata ha de caure al forat');
});

test('l’Escuder salta de l’armadura i la deixa plantada: els enemics hi van i l’ataquen a ella', () => {
  const mk = (o, enemies, more = {}) => room({ hero: { type: 'escuder', ...o }, enemies, ...more });
  const fly = (s, n) => {
    for (let i = 0; i < n && s.phase === 'flight'; i++) step(s, DT);
  };
  const suitOf = (s) => s.props.find((p) => p.id === s.suit);
  // Surt cap on toca; l'armadura es queda on era i ell, sense, és més petit i més ràpid, però pica més fluix
  let s = mk({}, [{ type: 'rata', x: 150, y: 60, hp: 500 }]);
  launch(s, UP, 0.6);
  const [r0, v0, d0] = [s.hero.r, s.hero.speed, heroDmg(s, s.enemies[0])];
  fly(s, 12);
  const at = [s.hero.x, s.hero.y];
  assert.equal(skill(s, 20, 280), true);
  let suit = suitOf(s);
  assert.deepEqual([suit.type, suit.x, suit.y, suit.hp], ['armadura', ...at, HEROES.escuder.hold]);
  assert.ok(s.hero.bare && s.hero.r < r0 && s.hero.speed > v0 && heroDmg(s, s.enemies[0]) < d0, 'sense l’armadura: més petit, més ràpid i més fluix');
  assert.ok(s.hero.vx < 0 && s.hero.vy > 0, 'surt cap al punt tocat');
  assert.equal(skill(s, 20, 20), false, 'un salt per llançament');
  // La rata va cap a l'armadura; amb la variant, cap a l'heroi
  for (const alt of [false, true]) {
    s = mk({ alt }, [{ type: 'rata', x: 100, y: 60, hp: 500 }], { start: [50, 200] });
    launch(s, UP, 0.4);
    fly(s, 12);
    skill(s, 175, 270);
    while (s.phase === 'flight') step(s, DT);
    s.hero.x = 165;
    s.hero.y = 230;
    const e = s.enemies[0];
    const [x0, y0] = [e.x, e.y];
    suit = suitOf(s);
    const way = (o) => {
      const [ax, ay, bx, by] = [e.x - x0, e.y - y0, o.x - x0, o.y - y0];
      return (ax * bx + ay * by) / Math.hypot(ax, ay) / Math.hypot(bx, by);
    };
    settle(s);
    assert.ok(Math.hypot(e.x - x0, e.y - y0) > 5, 'la rata s’ha de moure');
    const [w1, w2] = [way(alt ? s.hero : suit), way(alt ? suit : s.hero)];
    assert.ok(w1 > 0.93 && w1 > w2 + 0.05, `${alt ? 'variant' : 'normal'}: va cap ${alt ? 'a l’heroi' : 'a l’armadura'} (${w1.toFixed(2)} / ${w2.toFixed(2)})`);
  }
  // Aguanta dos cops i cau; l'heroi no rep mal i, acabat el torn, la torna a portar
  s = mk({}, [{ type: 'rata', x: 84, y: 150, hp: 500 }]);
  s.rec = true;
  launch(s, UP, 0.12);
  fly(s, 3);
  skill(s, 10, 250);
  settle(s);
  const hp = s.hero.hp;
  for (let i = 0; i < 6 && s.hero.bare; i++) {
    s.hero.x = 20;
    s.hero.y = 270;
    shoot(s, Math.PI / 2, 0.12);
  }
  const L = types(s);
  assert.equal(L.filter((t) => t === 'clank').length, HEROES.escuder.hold, 'dos cops');
  assert.equal(L.filter((t) => t === 'crumble').length, 1);
  assert.deepEqual([s.hero.bare, s.suit, s.hero.hp, s.hero.r], [false, 0, hp, r0]);
  assert.equal(s.events.find((e) => e.t === 'wear').how, 'cau');
  // Si s'hi atura al davant, l'atac li fa mal a ell i no a l'armadura
  assert.equal(L.includes('hurt'), false);
  // La recupera passant-hi per sobre: surt amb embranzida i compta com un rebot
  s = mk({}, [{ type: 'bolet', x: 20, y: 30, hp: 500 }]);
  launch(s, UP, 0.5);
  fly(s, 20);
  skill(s, 10, 250);
  settle(s);
  suit = suitOf(s);
  s.events.length = 0;
  launch(s, Math.atan2(suit.y - s.hero.y, suit.x - s.hero.x), 0.5);
  while (s.phase === 'flight' && s.hero.bare) step(s, DT);
  assert.equal(s.events.find((e) => e.t === 'wear').how, 'vol');
  assert.ok(!s.hero.bare && s.shot.rebots === 1 && Math.hypot(s.hero.vx, s.hero.vy) > 200, 'torna a ser a dins');
  assert.equal(skill(s, 20, 20), true, 'i en pot tornar a saltar');
  // Amb la sala neta la torna a portar tot seguit
  s = mk({}, [{ type: 'rata', x: 30, y: 236, hp: 1 }]);
  launch(s, UP, 0.5);
  fly(s, 10);
  skill(s, 10, 250);
  settle(s);
  assert.deepEqual([s.phase, s.hero.bare, s.suit], ['clear', false, 0]);
  assert.equal(s.events.find((e) => e.t === 'wear').how, 'net');
  // Rang 1: aguanta tres cops. Rang 2: colpeja en plantar-se i en recuperar-la. Rang 3: en caure, atordeix
  const slam = (rank) => {
    const q = mk({ rank }, [{ type: 'bolet', x: 104, y: 196, hp: 500 }]);
    launch(q, UP, 0.2);
    step(q, DT);
    skill(q, 20, 285);
    return { hold: suitOf(q).hp, lost: 500 - q.enemies[0].hp };
  };
  assert.deepEqual([slam(0), slam(1), slam(2)], [{ hold: 2, lost: 0 }, { hold: 3, lost: 0 }, { hold: 3, lost: Math.round(HEROES.escuder.atk * 0.5) }]);
  for (const rank of [2, 3]) {
    s = mk({ rank }, [{ type: 'rata', x: 84, y: 150, hp: 5000 }]);
    s.rec = true;
    launch(s, UP, 0.12);
    fly(s, 3);
    skill(s, 10, 250);
    settle(s);
    for (let i = 0; i < 9 && !types(s).includes('crumble'); i++) {
      s.hero.x = 20;
      s.hero.y = 270;
      launch(s, Math.PI / 2, 0.12);
      while (s.phase === 'flight') step(s, DT);
      while (s.phase === 'enemy' && !types(s).includes('crumble')) step(s, DT);
    }
    assert.ok(types(s).includes('crumble'));
    assert.equal(s.enemies[0].stun > 0, rank === 3, `rang ${rank}: ${rank === 3 ? 'atordeix' : 'no atordeix'}`);
  }
  // Armadura encantada (variant): camina cap a l'enemic més proper i, si hi arriba, el colpeja
  s = mk({ alt: true }, [{ type: 'bolet', x: 80, y: 138, hp: 500 }]);
  s.rec = true;
  launch(s, UP, 0.12);
  fly(s, 3);
  skill(s, 10, 250);
  suit = suitOf(s);
  const y1 = suit.y;
  while (s.phase === 'flight') step(s, DT);
  const m = s.events.find((e) => e.t === 'march');
  assert.ok(m && suit.y < y1 - 20 && m.hit === true, `ha de caminar i colpejar: ${JSON.stringify(m)}`);
  const want = HEROES.escuder.atk * HEROES.escuder.alt.part * mult(s.shot.rebots, 0);
  assert.equal(500 - s.enemies[0].hp, Math.round(want), 'la força compta els rebots');
});

test('el Carter envia una carta que travessa tothom, es clava a la paret i, quan ell s’atura, torna i torna a picar', () => {
  const mk = (o, enemies, more = {}) => room({ hero: { type: 'carter', ...o }, enemies, ...more });
  const two = () => [{ type: 'bolet', x: 80, y: 120, hp: 500 }, { type: 'bolet', x: 80, y: 70, hp: 500 }];
  const base = HEROES.carter;
  const lost = (s) => s.enemies.map((e) => 500 - e.hp);
  // Llança cap a la dreta i envia la carta amunt: pica els dos de la filera i es clava a la paret
  let s = mk({}, two());
  s.rec = true;
  launch(s, 0, 0.12);
  step(s, DT);
  assert.equal(skill(s, s.hero.x, 20), true);
  assert.equal(skill(s, s.hero.x, 20), false, 'una carta per llançament');
  for (let i = 0; i < 400 && s.shot.mail[0].st === 'out'; i++) step(s, DT);
  assert.equal(s.shot.mail[0].st, 'stuck');
  assert.ok(s.shot.mail[0].y < 8 || s.phase !== 'flight', 'clavada a la paret de dalt');
  const one = Math.round(base.atk * base.letter);
  assert.deepEqual(lost(s), [one, one], 'travessa tots dos enemics');
  // En aturar-se, la carta torna a les seves mans i pica altre cop
  while (s.phase === 'flight' && !types(s).includes('recall')) step(s, DT);
  s.hero.x = 80; // al davant de la filera
  while (s.phase === 'flight') step(s, DT);
  assert.ok(types(s).includes('recall'));
  const p = s.events.find((e) => e.t === 'posted');
  assert.ok(p && p.n === 2 && p.both === 2, `la carta ha de tornar havent tocat els dos: ${JSON.stringify(p)}`);
  assert.deepEqual(lost(s), [one * 2, one * 2]);
  assert.equal(s.shot.mail.length, 0);
  // Una gerra al mig es trenca; una pedra l'atura i s'hi clava
  s = mk({}, [{ type: 'bolet', x: 80, y: 60, hp: 500 }], { props: [{ type: 'gerra', x: 80, y: 150 }, { type: 'roca', x: 80, y: 100 }] });
  s.rec = true;
  launch(s, 0, 0.12);
  step(s, DT);
  skill(s, 80, 20);
  for (let i = 0; i < 400 && s.shot.mail[0]?.st === 'out'; i++) step(s, DT);
  assert.ok(s.events.some((e) => e.t === 'smash' && e.type === 'gerra'), 'trenca la gerra');
  assert.ok(s.shot.mail[0].y > 95, 'es clava a la pedra');
  assert.equal(s.enemies[0].hp, 500, 'la pedra tapa l’enemic');
  // Rangs: al 2 la carta atordeix quan torna, i al 3 pica més fort. Només se n'envia una per llançament
  const send = (rank, n = 1) => {
    const q = mk({ rank }, [{ type: 'rata', x: 80, y: 120, hp: 5000 }]);
    q.rec = true;
    launch(q, 0, 0.12);
    step(q, DT);
    let k = 0;
    for (let i = 0; i < n; i++) if (skill(q, q.hero.x, 20)) k++;
    for (let i = 0; i < 400 && q.phase === 'flight' && !types(q).includes('recall'); i++) step(q, DT);
    const go = 5000 - q.enemies[0].hp;
    q.hero.x = 80; // al davant de la rata
    while (q.phase === 'flight') step(q, DT);
    return { k, go, stun: q.enemies[0].stun };
  };
  const ranks = base.ranks;
  assert.deepEqual(send(1), { k: 1, go: Math.round(base.atk * ranks[0].letter), stun: 0 });
  const r2 = send(2, 3);
  assert.ok(r2.k === 1 && r2.go === Math.round(base.atk * ranks[1].letter) && r2.stun > 0, `rang 2: ${JSON.stringify(r2)}`);
  const r3 = send(3, 3);
  assert.ok(r3.k === 1 && r3.go === Math.round(base.atk * ranks[2].letter) && r3.go > r2.go && r3.stun > 0, `rang 3: ${JSON.stringify(r3)}`);
  // Correu urgent (variant): no torna, rebota i pot tornar a picar el mateix enemic
  s = mk({ alt: true }, [{ type: 'bolet', x: 80, y: 120, hp: 500 }]);
  s.rec = true;
  launch(s, 0, 0.9);
  step(s, DT);
  skill(s, s.hero.x, 20);
  while (s.phase === 'flight') step(s, DT);
  assert.ok(s.events.filter((e) => e.t === 'pinned' && e.alt).length >= 2, 'ha de rebotar');
  assert.equal(types(s).includes('recall'), false, 'no torna');
  const hits = s.events.filter((e) => e.t === 'hit' && e.src === 'carta');
  assert.ok(hits.length >= 2 && hits[0].dmg < one, `pica més d’un cop i amb menys força: ${hits.map((e) => e.dmg)}`);
});

test('cada heroi té el seu dibuix, la seva forma de bola i el seu retrat', () => {
  for (const id of META.HERO_IDS) {
    const h = HEROES[id];
    assert.ok(SPRITES[h.sprite] && SPRITES[h.ball], `${id}: falta algun dibuix`);
    assert.ok(teBust(id), `${id}: falta el bust`);
    assert.ok(HL.RARS[h.rar], `${id}: falta la raresa`);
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
    assert.equal(s.carry || 0, alt ? HEROES.fanaler.alt.carry : 0);
    settle(s);
    launch(s, Math.PI, 0.3);
    assert.equal(s.shot.rebots, alt ? HEROES.fanaler.alt.carry : 0, 'rebots de sortida');
    assert.equal(s.carry, 0, 'la càrrega es gasta');
  }
  // Arlequí · Pirueta fantasma: conserva menys velocitat i travessa un enemic
  const gir = (alt) => {
    const s = mk('arlequi', alt, 1);
    launch(s, UP, 1);
    step(s, DT);
    skill(s, 150, s.hero.y);
    return { v: speed(s), pierce: s.shot.pierce };
  };
  assert.ok(Math.abs(gir(true).v / gir(false).v - HEROES.arlequi.alt.keep) < 0.01);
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
  // Cérvol · Reflux: empeny cap enfora en lloc d'estirar
  const tide = (alt) => {
    const s = mk('cervol', alt, 1, [{ type: 'rata', x: 120, y: 120, hp: 500 }]);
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

test('la Víbria escup foc cap on es toca: crema els del ventall, no els altres, i el Contrafoc la fa sortir enrere', () => {
  const mk = (rank, alt = false) => {
    const s = room({ hero: { type: 'vibria', rank, alt }, enemies: [{ type: 'rata', x: 125, y: 122, hp: 500 }, { type: 'rata', x: 40, y: 120, hp: 500 }, { type: 'rata', x: 80, y: 60, hp: 500 }] });
    s.rec = true;
    s.hero.y = 120;
    launch(s, UP, 0.5);
    step(s, DT);
    s.hero.y = 120;
    const ok = skill(s, 160, 121);
    return { s, ok, perdut: s.enemies.map((e) => 500 - e.hp), ev: s.events.find((e) => e.t === 'skill') };
  };
  const V = HEROES.vibria;
  const a = mk(0);
  assert.equal(a.ok, true);
  assert.ok(a.perdut[0] === Math.round(V.atk * V.breath) && a.perdut[1] === 0 && a.perdut[2] === 0, a.perdut.join());
  assert.ok(Math.abs(a.ev.ang) < 0.1 && a.s.hero.vy < 0, 'ella continua amunt');
  assert.ok(a.s.enemies[0].vx > 20, 'el foc empeny');
  assert.equal(skill(a.s, 160, 121), false, 'una alenada per llançament');
  // Rangs: més mal, dues alenades i, a l'últim, atordeix
  const b = mk(3);
  assert.equal(b.perdut[0], Math.round(V.atk * V.ranks[2].breath));
  assert.ok(b.s.enemies[0].stun >= 1);
  assert.deepEqual([skill(b.s, 160, 121), skill(b.s, 160, 121)], [true, false]);
  // Contrafoc: surt disparada cap al costat contrari, amb menys foc
  const c = mk(1, true);
  assert.ok(c.s.hero.vx < -80 && Math.abs(c.s.hero.vy) < 20, `${c.s.hero.vx}, ${c.s.hero.vy}`);
  assert.ok(c.perdut[0] > 0 && c.perdut[0] < mk(1).perdut[0]);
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
  // Cérvol: una estrebada que mou tres enemics i en fa caure un al forat
  let run = RUN.newRun(1, 'cervol');
  MESTRIA.enterRoom(run);
  let s = room({
    hero: { type: 'cervol' },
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
  assert.equal(run.trk.add[0], 1, 'Ramat: tres enemics moguts');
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
  // Escuder: cops que para l'armadura, morts sense portar-la i recuperar-la al vol
  const home = run;
  run = RUN.newRun(1, 'escuder');
  MESTRIA.enterRoom(run);
  const bare = { enemies: [], hero: { bare: true } };
  say([{ t: 'launch' }, { t: 'skill', kind: 'salt', out: true }, { t: 'kill', src: 'hero' }, { t: 'land', rebots: 0 }, { t: 'clank' }, { t: 'clank' }], [0, 0, 0], bare);
  say([{ t: 'launch' }, { t: 'wear', how: 'vol' }, { t: 'kill', src: 'hero' }, { t: 'land', rebots: 1 }, { t: 'wear', how: 'net' }, { t: 'clear' }], [0, 0, 0], { enemies: [], hero: { bare: false } });
  assert.deepEqual(run.trk.add, [2, 1, 1]);
  // Carter: el mateix enemic en anar i en tornar, tres enemics amb una carta i morts amb les cartes
  run = RUN.newRun(1, 'carter');
  MESTRIA.enterRoom(run);
  say([{ t: 'launch' }, { t: 'skill', kind: 'carta' }, { t: 'kill', src: 'carta' }, { t: 'posted', n: 3, both: 2 }, { t: 'land', rebots: 0 }]);
  say([{ t: 'launch' }, { t: 'skill', kind: 'carta' }, { t: 'kill', src: 'hero' }, { t: 'posted', n: 2, both: 0 }, { t: 'land', rebots: 0 }]);
  assert.deepEqual(run.trk.add, [2, 1, 1]);
  run = home;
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
    run.zone = seed % RUN.ZONES.length;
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

test('la paret esquerdada s’obre amb dos cops de l’heroi i dona or i un granat', () => {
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
  assert.deepEqual([ev.granats, s.stats.granats], [PROPS.esquerda.granats, PROPS.esquerda.granats]);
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

test('a les sales de repte el premi és millor si es compleix la condició', () => {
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
  const perdut = RUN.rewardOf(run, 'repte', false);
  const fet = RUN.rewardOf(run, 'repte', true);
  assert.ok(perdut.relics === 3 && fet.relics === 3 && fet.luck > perdut.luck && !perdut.granats && fet.granats > 0, 'perdut, el premi és el d’un combat normal');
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

test('tots els combats donen una millora, i els que costen més la donen millor', () => {
  const run = RUN.newRun(1);
  const sort = (k) => RUN.rewardOf(run, k).luck;
  for (const k of ['combat', 'altar', 'hard', 'repte', 'maleida', 'elite', 'cap']) assert.equal(RUN.rewardOf(run, k).relics, 3, k);
  assert.ok(sort('combat') < sort('hard') && sort('hard') < sort('elite') && sort('elite') < sort('cap'));
  assert.equal(sort('altar'), sort('combat'), 'l’altar ja dona la seva, a canvi de vida');
  for (const k of ['cofre', 'botiga', 'font', 'trobada']) assert.equal(RUN.rewardOf(run, k), null, k);
  // El que diuen les portes
  assert.match(RUN.KINDS.combat.hint, /Dona una relíquia/);
});

test('embranzida: qui en tomba dos d’una tirada torna a llançar abans que els altres es moguin', () => {
  const taula = (hp, o = {}) => room({ ...o, enemies: [{ type: 'rata', x: 80, y: 150, hp: hp[0] }, { type: 'rata', x: 80, y: 110, hp: hp[1] }, { type: 'rata', x: 30, y: 60, hp: 900 }, { type: 'rata', x: 130, y: 60, hp: 900 }] });
  // Travessa els dos primers i els mata: no hi ha torn dels enemics
  const s = taula([1, 1], { mods: { ...BASE_MODS, pierce: 9 } });
  s.extra = 1;
  shoot(s, UP, 0.7);
  assert.equal(s.stats.kills, 2);
  const r = s.events.find((e) => e.t === 'rush');
  assert.deepEqual([r.n, r.kills], [1, 2]);
  assert.deepEqual([s.phase, s.turn, s.extra], ['aim', 1, 1], 'ni passa el torn ni gasta el segon vol');
  assert.ok(!types(s).includes('turn') && !types(s).includes('strike'), types(s).join(' '));
  // El següent llançament, si no en tomba dos, ja és normal i s'acaba la ratxa
  s.extra = 0;
  Object.assign(s.hero, { x: 80, y: 220 });
  shoot(s, 0, 0.2);
  assert.deepEqual([s.phase, s.turn, s.rushes], ['aim', 2, 0]);
  // Amb un de sol no n'hi ha prou
  const u = taula([1, 900], { mods: { ...BASE_MODS, pierce: 9 } });
  shoot(u, UP, 0.7);
  assert.equal(u.stats.kills, 1);
  assert.ok(!types(u).includes('rush') && u.turn === 2);
  // I si la sala queda neta, no cal
  assert.equal(RITME.rush, 2);
  const n = room({ enemies: [{ type: 'rata', x: 80, y: 150, hp: 1 }, { type: 'rata', x: 80, y: 110, hp: 1 }], mods: { ...BASE_MODS, pierce: 9 } });
  shoot(n, UP, 0.7);
  assert.ok(n.phase === 'clear' && !types(n).includes('rush'));
});

test('l’últim que queda dret està acorralat i rep el doble de mal, tret dels grossos i dels caps', () => {
  const s = room({ enemies: [{ type: 'rata', x: 80, y: 120, hp: 900 }, { type: 'rata', x: 30, y: 60, hp: 900 }] });
  const [a, b] = s.enemies;
  const cop = () => {
    const hp = a.hp;
    Object.assign(a, { x: 80, y: 120, vx: 0, vy: 0, stun: 0 });
    Object.assign(s.hero, { x: 80, y: 160 });
    s.events.length = 0;
    launch(s, UP, 0.6);
    while (s.phase === 'flight' && a.hp === hp) step(s, DT);
    const h = s.events.find((e) => e.t === 'hit' && e.id === a.id);
    settle(s);
    return h;
  };
  const abans = cop();
  assert.ok(!cornered(s, a) && !abans.open, 'encara en queden dos');
  b.alive = false;
  s.stats.kills = 1;
  assert.ok(!cornered(s, a), 'en una sala de dos no hi ha ningú a qui acorralar');
  s.stats.kills = 2;
  assert.ok(cornered(s, a) && !cornered(s, { ...a, boss: true }) && !cornered(s, { ...a, type: 'banyut' }));
  const ara = cop();
  assert.equal(ara.dmg, Math.round(abans.dmg * RITME.last));
  assert.ok(ara.open, 'es veu com un cop doble');
});

test('els grossos de les sales d’elit porten menys vida que un cap: sols, el combat s’eternitzava', () => {
  const run = RUN.newRun(4);
  run.zone = 1;
  run.step = 3;
  const e = RUN.enterRoom(run, 'elite').spec.enemies[0];
  assert.ok(ENEMIES[e.type].elite && !e.boss);
  assert.equal(e.hp, Math.round(Math.round(ENEMIES[e.type].hp * RUN.hpScale(run, true)) * RUN.RULES.elite));
  run.step = 6;
  const c = RUN.enterRoom(run, 'cap').spec.enemies[0];
  assert.equal(c.hp, Math.round(Math.round(ENEMIES[c.type].hp * RUN.hpScale(run, true)) * (1 + RUN.RULES.cap)), 'els caps, més vida per cada zona que ja es porta');
  run.zone = 0;
  const p = RUN.enterRoom(run, 'cap').spec.enemies[0];
  assert.equal(p.hp, Math.round(ENEMIES[p.type].hp * RUN.hpScale(run, true)), 'el primer, la que tenia');
});

test('els últims trams d’un calabós piquen més fort i de més lluny que els primers', () => {
  for (const d of RUN.DUNGEONS.filter((x) => (x.zones || []).length > 1)) {
    const run = RUN.newRun(3, 'fanaler', undefined, 0, 1, false, RUN.DUNGEONS.indexOf(d));
    const z = RUN.zonesOf(run);
    for (let i = 1; i < z.length; i++) {
      assert.ok(z[i].hp > z[i - 1].hp, `${d.id}: ${z[i].id} té més vida`);
      for (const k of ['all', 'big', 'wide', 'pace']) assert.ok(z[i].hit[k] >= z[i - 1].hit[k], `${d.id}: ${z[i].id} ${k}`);
    }
    assert.equal(z[0].hit.all, 1, `${d.id}: al començament, un cop és mig cor`);
  }
  // Els campions també: cada zona, més sovint i més per sala
  const { p, max } = RUN.RULES.champ;
  for (let i = 1; i < p.length; i++) assert.ok(p[i] > p[i - 1] && max[i] >= max[i - 1]);
});

test('amb la sala neta, tocar una porta o un objecte hi fa anar l’heroi, sense tocar res pel camí', () => {
  // Mentre queda algú, no
  const s = room({ enemies: [{ type: 'rata', x: 80, y: 120, hp: 900 }] });
  s.doors = [{ id: 0, kind: 'combat', x: 80, w: 24 }];
  assert.equal(goTo(s, { door: 0 }), false);
  // Totes les portes i objectes de moltes sales de debò, des de qualsevol racó
  let voltes = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const run = RUN.newRun(seed, 'fanaler', undefined, 0, 1, false, seed % 2 ? 0 : 5);
    run.zone = seed % 3;
    run.step = 1 + (seed % 4);
    const kind = ['combat', 'hard', 'cofre', 'font', 'botiga', 'altar', 'trobada'][seed % 7];
    const base = createRoom(RUN.enterRoom(run, kind).spec);
    base.enemies = [];
    base.horde = null;
    base.hazards = [];
    settle((launch(base, UP, 0.3), base));
    if (base.phase !== 'clear') continue;
    base.hero.hp = 1;
    const metes = [...base.doors.map((d) => ({ door: d.id })), ...base.props.filter((p) => PROPS[p.type].use && !p.used).map((p) => ({ prop: p.id }))];
    for (const to of metes) {
      const c = clone(base);
      c.rec = true;
      c.events = [];
      const shots = c.stats.shots;
      assert.ok(goTo(c, to));
      if (c.shot.go.pts.length > 2) voltes++;
      const p = to.prop != null ? c.props.find((o) => o.id === to.prop) : null;
      let n = 0;
      while (c.phase === 'flight' && n++ < 1200) {
        step(c, DT);
        const h = c.hero;
        for (const o of c.props) if (o !== p && PROPS[o.type].solid && !PROPS[o.type].gate) assert.ok(!touches(o, h.x, h.y, h.r - 2.5), `sala ${seed}: passa per sobre de ${o.type}`);
        assert.ok(!c.pits.some((o) => inPit(o, h.x, h.y, 0.85)), `sala ${seed}: passa per un forat`);
      }
      assert.ok(n < 480, `sala ${seed}: massa estona`);
      assert.equal(c.stats.shots, shots, 'no compta com un llançament');
      if (p) assert.ok(c.phase === 'clear' && c.events.some((e) => e.t === 'use' && e.id === p.id), `sala ${seed}: ${p.type}`);
      else assert.deepEqual([c.phase, c.exit], ['exit', to.door]);
    }
  }
  assert.ok(voltes > 10, `cal que alguna porta demani fer la volta: ${voltes}`);
});

test('els vols llargs s’ensenyen més de pressa, però el que hi passa és el mateix', () => {
  const s = room();
  assert.equal(pressa(s), 1, 'mentre s’apunta, res');
  launch(s, UP, 1);
  assert.equal(pressa(s), 1);
  let top = 1;
  let n = 0;
  while (s.phase === 'flight') {
    const abans = pressa(s);
    step(s, DT);
    n++;
    if (s.phase !== 'flight') break;
    assert.ok(pressa(s) >= abans && pressa(s) <= RITME.fast);
    top = pressa(s);
  }
  assert.ok(top > 1, 'un vol de més d’un segon s’accelera');
  assert.ok(s.stats.real < n * DT, 'i a la pantalla dura menys');
});

test('els marcs pintats: un per raresa, i la taula quadra amb la imatge', () => {
  assert.deepEqual(MARCS, ['ferro', 'esmalt', 'or', 'coure', 'espines', 'trena', 'ametista']);
  const b = fs.readFileSync(new URL('../web/assets/art/marcs.webp', import.meta.url));
  const at = b.indexOf('VP8X');
  const [w, h] = at > 0 ? [b.readUIntLE(at + 12, 3) + 1, b.readUIntLE(at + 15, 3) + 1] : [0, 0];
  assert.deepEqual([w, h], [MARCS.length * COSTAT * K, COSTAT * K]);
  assert.ok(CANTO * 2 < COSTAT && VORA < CANTO);
});

// L'amplada i l'alçada d'un webp, amb transparència o sense
const midaDe = (nom) => {
  const b = fs.readFileSync(new URL(`../web/assets/art/${nom}.webp`, import.meta.url));
  const at = b.indexOf('VP8X');
  if (at > 0 && at < 20) return [b.readUIntLE(at + 12, 3) + 1, b.readUIntLE(at + 15, 3) + 1];
  return b.toString('latin1', 12, 16) === 'VP8 ' ? [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff] : [0, 0];
};

test('els dibuixos de les eines dels atacs: tots són a la imatge, no es trepitgen i el joc els fa servir tots', () => {
  const [W, H] = midaDe('atacs');
  const L = Object.entries(ATACS);
  for (const [i, [a, [x, y, w, h, , , k]]] of L.entries()) {
    assert.ok(x >= 0 && y >= 0 && w > 8 && h > 8 && x + w <= W && y + h <= H && k > 2, `${a} surt de la imatge`);
    for (const [b, [u, v, p, q]] of L.slice(i + 1)) assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${a} i ${b} es trepitgen`);
  }
  const cal = new Set();
  for (const f of fs.readdirSync(new URL('../web/js/', import.meta.url))) {
    const codi = fs.readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8');
    for (const [, crida] of codi.matchAll(/ATC\.(?:llenc\(|posa\([\w.]+, )([^,]+)/g)) for (const [, n] of crida.matchAll(/'(\w+)'/g)) cal.add(n);
  }
  assert.deepEqual([...cal].sort(), Object.keys(ATACS).sort());
});

test('els atacs animats: cada un té tots els fotogrames, cap no surt de la imatge ni en trepitja un altre, i el joc els fa servir tots', () => {
  const [W, H] = midaDe('anima');
  const L = Object.entries(ANIMA).flatMap(([nom, { k, f }]) => f.map((q, i) => [`${nom} ${i}`, q, k]));
  for (const [i, [a, [x, y, w, h], k]] of L.entries()) {
    assert.ok(x >= 0 && y >= 0 && w > 8 && h > 8 && x + w <= W && y + h <= H && k > 2, `${a} surt de la imatge`);
    for (const [b, [u, v, p, q]] of L.slice(i + 1)) assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${a} i ${b} es trepitgen`);
  }
  // Cap no és un sol dibuix estampat, i els que tenen principi, cop i final en porten uns quants de cada
  for (const [nom, { f }] of Object.entries(ANIMA)) assert.ok(f.length >= 3, nom);
  for (const nom of ['guadanya', 'martell', 'puny', 'escut']) assert.ok(ANIMA[nom].f.length >= 8, nom);
  const cal = new Set();
  for (const f of fs.readdirSync(new URL('../web/js/', import.meta.url))) {
    const codi = fs.readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8');
    for (const [, n] of codi.matchAll(/ATC\.fot\([\w.]+, '(\w+)'/g)) cal.add(n);
  }
  assert.deepEqual([...cal].sort(), Object.keys(ANIMA).sort());
});

test('els esclats pintats: hi són tots els que el joc demana, i la taula quadra amb la imatge', () => {
  const [W, H] = midaDe('efectes');
  const L = Object.entries(EFECTES);
  for (const [nom, [x, y, w, h, , , k]] of L) assert.ok(x >= 0 && y >= 0 && w > 8 && h > 8 && x + w <= W && y + h <= H && k > 3, `${nom} surt de la imatge`);
  for (const [i, [a, [x, y, w, h]]] of L.entries()) {
    for (const [b, [u, v, p, q]] of L.slice(i + 1)) assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${a} i ${b} es trepitgen`);
  }
  const cal = new Set();
  for (const [nom, T] of Object.entries(TIRES)) {
    T.passos.forEach((_, i) => cal.add(nom + i));
    assert.equal(T.passos.at(-1), 1, nom);
    assert.ok(T.passos.every((p, i) => !i || p > T.passos[i - 1]), nom);
  }
  for (const [nom, v] of Object.entries(VOLTA)) for (let i = 0; i < v; i++) cal.add(nom + i);
  for (const f of ['eixam-efectes', 'eixam-dibuix', 'eixam-far-dibuix', 'eixam-indrets-dibuix']) {
    const codi = fs.readFileSync(new URL(`../web/js/${f}.js`, import.meta.url), 'utf8');
    for (const [, nom] of codi.matchAll(/ES\.posa\([\w.]+, '(\w+)'/g)) cal.add(nom);
  }
  assert.deepEqual([...cal].sort(), Object.keys(EFECTES).sort());
});

test('cada enemic fort té el seu dibuix de ferit, i només s’hi veu a partir de mitja vida', () => {
  const forts = Object.keys(ED.FOES).filter((t) => ED.FOES[t].elit);
  assert.ok(forts.length >= 3);
  for (const t of forts) {
    const { sprite, fora, tranquil, ferit = `${sprite}_ferit` } = ED.FOES[t];
    if (tranquil) {
      // Els tranquils no van ferits: tenen el dibuix d'estar-se tranquils i el d'enfadats
      assert.ok(TAULA[sprite] && TAULA[`${sprite}_a`], `${t}, enfadat`);
      continue;
    }
    assert.ok(TAULA[ferit], `${t}, ferit`);
    assert.equal(!!TAULA[`${sprite}_a`], !!TAULA[`${ferit}_a`], `${t}, ferit i atacant`);
    if (fora) assert.ok(TAULA[`${sprite}_ferit_fora`], `${t}, ferit i avisant`);
    assert.ok(TROSSOS[sprite], `${t}, el que li salta`);
    assert.equal(esFerit({ type: t, hp: 51, maxHp: 100 }), false);
    assert.equal(esFerit({ type: t, hp: 50, maxHp: 100 }), true);
  }
  for (const t of Object.keys(ED.FOES)) if (!ED.FOES[t].elit) assert.ok(!esFerit({ type: t, hp: 1, maxHp: 100 }), t);
});

test('cada cap final cau amb els seus esclats', () => {
  for (const nit of ED.RUTA) {
    const t = ED.TOMBA[ED.NITS[nit].cap];
    assert.ok(t, nit);
    assert.ok(TIRES[t[0]], `${nit}: ${t[0]}`);
    assert.match(t[1], /^#[0-9a-f]{6}$/);
  }
});

test('a la sala maleïda tots els enemics que poden són campions i el premi és millor', () => {
  for (let seed = 1; seed <= 30; seed++) {
    for (let zone = 0; zone < RUN.ZONES.length; zone++) {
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
  assert.ok(m.luck > e.luck && m.granats > e.granats);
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
  assert.ok(Math.abs(first - later * RELIC.emboscada.mul.opener) <= 1 && later === base, `${first} i ${later}`);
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
  e.hp = 9000; // que no caigui, per molts cops que rebi en aquest llançament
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

// ---------- Quarta zona: Geoda (versió 0.015) ----------

// Llança i s'atura al primer esdeveniment del tipus `t` (o quan s'acaba el vol)
const until = (s, ang, t, p = 1) => {
  s.events.length = 0;
  launch(s, ang, p);
  for (let i = 0; i < 8000 && s.phase === 'flight' && !s.events.some((x) => x.t === t); i++) step(s, DT);
  return s.events.find((x) => x.t === t);
};
// Hi ha algun racó de la sala on no piqui cap avís?
const safeSpot = (s) => {
  const zs = threats(s);
  for (let y = 10; y < 280; y += 6) for (let x = 10; x < 170; x += 6) if (!zs.some((z) => inZone(z, x, y))) return true;
  return false;
};

test('la Geoda: enemics, elit, cap i druses al seu lloc, i les altres zones no canvien', () => {
  const z = RUN.ZONES[3];
  assert.equal(RUN.ZONES.length, 4);
  assert.deepEqual([z.id, z.name, z.theme, z.elite, z.boss, z.adds], ['geoda', 'Geoda', 'geoda', 'mirall_gros', 'mirallera', 'reflex']);
  // Fitxes: el que hi llegeix la presentació
  for (const t of ['mirall', 'mirall_gros', 'mirallera']) assert.ok(ENEMIES[t].front > 0 && ENEMIES[t].front < 1 && ENEMIES[t].low, t);
  for (const t of ['mirall', 'prisma', 'reflex', 'diapaso', 'mirall_gros', 'mirallera']) assert.ok(/^#[0-9a-f]{6}$/.test(ENEMIES[t].glow), t);
  const p2 = ENEMIES.mirallera.phase2;
  assert.ok(p2.low && p2.cracked && p2.cracks >= 2);
  for (const t of ['mirall', 'prisma', 'reflex', 'diapaso', 'drusa']) assert.ok(TIPS[t], 'consell: ' + t);
  // Dibuixos del contracte
  for (const d of [ENEMIES.mirall, ENEMIES.mirallera, p2]) for (const k of ['sprite', 'low', 'cracked']) if (d[k]) assert.ok(SPRITES[d[k]], 'falta el dibuix ' + d[k]);
  assert.ok(SPRITES[PROPS.drusa.sprite], 'falta el dibuix drusa');
  // Druses: una o dues a les sales de combat i d'elit, cap a la del cap, i mai fora de la Geoda
  const druses = (zone, kind, i) => {
    const run = RUN.newRun(700 + i);
    run.zone = zone;
    run.step = kind === 'cap' ? RUN.ZONE_LEN - 1 : 2 + (i % 3);
    const { spec } = RUN.enterRoom(run, kind);
    for (const p of spec.props.filter((q) => q.type === 'drusa')) {
      assert.ok(Math.hypot(p.x - spec.start[0], p.y - spec.start[1]) > 58, 'drusa massa a prop de la sortida');
      for (const q of spec.props) if (q !== p && PROPS[q.type].solid) assert.ok(!touches({ ...q, r: PROPS[q.type].r, hw: (PROPS[q.type].box || [])[0], hh: (PROPS[q.type].box || [])[1] }, p.x, p.y, PROPS.drusa.r), 'drusa sobre ' + q.type);
    }
    return spec.props.filter((q) => q.type === 'drusa').length;
  };
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    for (const kind of ['combat', 'hard', 'elite']) {
      const n = druses(3, kind, i);
      assert.ok(n >= 1 && n <= 2, `${kind}: ${n} druses`);
      seen.add(n);
    }
    assert.equal(druses(3, 'cap', i), 0);
    for (let zone = 0; zone < 3; zone++) assert.equal(druses(zone, 'hard', i), 0);
  }
  assert.equal(seen.size, 2);
  // L'última sala de la partida és ara el cap de la Geoda
  const run = RUN.newRun(5);
  run.zone = 2;
  run.step = RUN.ZONE_LEN - 1;
  assert.equal(RUN.enterRoom(run, 'cap').last, false);
  run.zone = 3;
  run.step = RUN.ZONE_LEN - 1;
  const end = RUN.enterRoom(run, 'cap');
  assert.ok(end.last && end.spec.doors.length === 0);
});

test('el mirall para els cops de cara: n’entra el 30 %; pels costats, per darrere o estampat, sencer', () => {
  const s0 = room({ enemies: [{ type: 'mirall', x: 80, y: 100, hp: 500 }] });
  const e0 = s0.enemies[0];
  // Gira el mirall cap on és l'heroi i empeny una franja curta al seu davant
  assert.equal(e0.intent.kind, 'shove');
  assert.ok(Math.abs(e0.mem.mir - Math.PI / 2) < 1e-9);
  assert.equal(e0.mem.arc, 2.44);
  assert.equal(mirrored(e0), true);
  const z = threats(s0)[0];
  assert.equal(z.shape, 'band');
  assert.ok(inZone(z, 80, 125) && !inZone(z, 80, 85) && !inZone(z, 80, 135));
  assert.equal(glances(e0, 0, 1), true);
  assert.equal(glances(e0, 0, -1), false);
  assert.equal(glances(e0, 1, 0), false, 'de costat no hi ha mirall');
  // El mateix cop, amb el mirall girat cap a cada banda
  const hitWith = (mir, o = {}) => {
    const s = room({ enemies: [{ type: 'mirall', x: 80, y: 100, hp: 500 }] });
    Object.assign(s.enemies[0], o).mem.mir = mir;
    const hit = until(s, UP, 'hit');
    return { dmg: hit.dmg, glance: s.events.filter((x) => x.t === 'glance') };
  };
  const back = hitWith(-Math.PI / 2);
  const front = hitWith(Math.PI / 2);
  assert.equal(back.glance.length, 0);
  assert.equal(front.glance.length, 1);
  assert.ok(front.glance[0].ny > 0.99, 'la normal va de l’enemic cap a l’heroi');
  assert.equal(front.dmg, Math.max(1, Math.round(back.dmg * ENEMIES.mirall.front)));
  assert.equal(ENEMIES.mirall.front, 0.3);
  // La vora de l'arc: 140° en total, 70° a cada banda
  assert.equal(hitWith(Math.PI / 2 + 1.2).glance.length, 1);
  assert.equal(hitWith(Math.PI / 2 - 1.2).glance.length, 1);
  assert.equal(hitWith(Math.PI / 2 + 1.25).dmg, back.dmg);
  assert.equal(hitWith(Math.PI / 2 - 1.25).dmg, back.dmg);
  // Atordit porta el mirall abaixat: el cop de cara entra sencer
  const down = hitWith(Math.PI / 2, { stun: 1 });
  assert.equal(down.dmg, back.dmg);
  assert.equal(down.glance.length, 0);
  // Estampat contra la paret rep el mateix que qualsevol altre, miri on miri
  const bonked = (type) => {
    const s = room({ start: [150, 250], enemies: [{ type, x: 20, y: 100, hp: 500 }] });
    const e = s.enemies[0];
    if (e.mem.mir !== undefined) e.mem.mir = Math.PI;
    e.vx = -400;
    until(s, 0, 'bonk', 0.2);
    return s.events.find((x) => x.t === 'hit' && x.src === 'bonk').dmg;
  };
  assert.equal(bonked('mirall'), bonked('rata'));
});

test('el raig del prisma rebota a la paret: dues franges encadenades, i descansa un torn de cada tres', () => {
  const s = room({ enemies: [{ type: 'prisma', x: 60, y: 100, hp: 500 }] });
  const e = s.enemies[0];
  assert.equal(e.intent.kind, 'glint');
  const [z1, z2] = threats(s);
  assert.equal(threats(s).length, 2);
  assert.ok(inZone(z1, s.hero.x, s.hero.y), 'apunta cap on ets');
  const ex = z1.x + Math.cos(z1.ang) * z1.len;
  const ey = z1.y + Math.sin(z1.ang) * z1.len;
  assert.ok(Math.abs(ey - 287) < 0.01, 'el primer tram arriba a la paret');
  assert.ok(Math.hypot(ex - z2.x, ey - z2.y) < 0.01, 'el segon comença on acaba el primer');
  assert.ok(Math.abs(Math.sin(z2.ang) + Math.sin(z1.ang)) < 1e-9 && Math.abs(Math.cos(z2.ang) - Math.cos(z1.ang)) < 1e-9, 'rebota com en un mirall');
  assert.ok(z2.len <= 140);
  assert.ok(inZone(z2, ex + Math.cos(z2.ang) * 30, ey + Math.sin(z2.ang) * 30));
  // Contra una paret de costat gira en horitzontal
  const s2 = room({ start: [170, 100], enemies: [{ type: 'prisma', x: 60, y: 60, hp: 500 }] });
  const [a, b] = threats(s2);
  assert.ok(Math.abs(a.x + Math.cos(a.ang) * a.len - 178) < 0.01);
  assert.ok(Math.cos(b.ang) < 0 && Math.sin(b.ang) > 0);
  // No es mou, i el cicle és raig, raig, descans
  const kinds = [];
  for (let i = 0; i < 6; i++) {
    kinds.push(e.intent.kind);
    assert.ok(safeSpot(s));
    shoot(s, i % 2 ? Math.PI : 0, 0.17);
  }
  assert.deepEqual(kinds, ['glint', 'glint', 'rest', 'glint', 'glint', 'rest']);
  assert.deepEqual([e.x, e.y], [60, 100]);
  assert.ok(!RUN.traitsFor('prisma').includes('rapid'));
});

test('el reflex salta a l’altra banda quan el toques: l’heroi no se’n va amb ell, i el cop que el mata no el fa saltar', () => {
  const s = room({ start: [40, 200], enemies: [{ type: 'reflex', x: 40, y: 100, hp: 500 }] });
  const e = s.enemies[0];
  assert.deepEqual(mirrorSpot(s, e), [138, 100]);
  const leap = until(s, UP, 'leap');
  assert.ok(leap && leap.id === e.id);
  assert.deepEqual([leap.x1, leap.y1], [e.x, e.y]);
  assert.ok(Math.abs(e.x - (178 - leap.x0)) < 1e-9 && e.y === leap.y0, 'cau al punt emmirallat');
  assert.ok(Math.abs(leap.x0 - 40) < 1 && Math.abs(leap.y0 - 100) < 1, 'salta d’on era, sense que el cop l’empenyi');
  assert.deepEqual([e.vx, e.vy], [0, 0]);
  assert.equal(s.events.filter((x) => x.t === 'hit' && x.id === e.id).length, 1, 'el cop entra igualment');
  assert.ok(s.hero.x < 60, 'l’heroi es queda a la seva banda');
  assert.equal(s.phase, 'flight');
  // La mossegada va amb ell
  const zb = threats(s).find((q) => q.id === e.id);
  assert.ok(Math.hypot(zb.x - e.x, zb.y - e.y) < 1e-9);
  settle(s);
  assert.equal(s.events.filter((x) => x.t === 'leap').length, 1, 'un sol salt per contacte');
  // El cop que el mata no el fa saltar
  const s2 = room({ start: [40, 200], enemies: [{ type: 'reflex', x: 40, y: 100, hp: 5 }, { type: 'rata', x: 160, y: 30, hp: 500 }] });
  s2.events.length = 0;
  shoot(s2, UP, 1);
  assert.ok(s2.events.some((x) => x.t === 'kill' && x.type === 'reflex'));
  assert.ok(!s2.events.some((x) => x.t === 'leap'));
  // Massa a prop de l'eix, o amb el lloc ocupat, no salta: el cop l'empeny com a qualsevol altre
  const s3 = room({ start: [80, 200], enemies: [{ type: 'reflex', x: 80, y: 100, hp: 500 }] });
  assert.equal(mirrorSpot(s3, s3.enemies[0]), null);
  until(s3, UP, 'hit');
  assert.ok(!s3.events.some((x) => x.t === 'leap'));
  assert.ok(s3.enemies[0].vy < 0, 'surt empès');
  const s4 = room({ start: [40, 200], enemies: [{ type: 'reflex', x: 40, y: 100, hp: 500 }], props: [{ type: 'roca', x: 138, y: 100 }] });
  assert.equal(mirrorSpot(s4, s4.enemies[0]), null);
  until(s4, UP, 'hit');
  assert.ok(!s4.events.some((x) => x.t === 'leap'));
  // Només el contacte de l'heroi: un esclat no el fa saltar
  assert.equal(aiOf('reflex').hurt({ mem: {} }, null, null, 'clavada'), undefined);
});

test('el diapasó canta més fort com més has rebotat: el radi surt dels rebots del darrer vol, sense comptar els d’inici', () => {
  const s = room({ enemies: [{ type: 'diapaso', x: 89, y: 40, hp: 500 }] });
  const e = s.enemies[0];
  // Abans del primer llançament no hi ha cap vol per comptar
  assert.equal(s.shot, null);
  assert.equal(e.intent.kind, 'sing');
  assert.equal(e.intent.n, 0);
  assert.equal(threats(s)[0].r, 20);
  // Un vol amb rebots de paret
  s.hero.y = 250;
  shoot(s, 0.2, 1);
  const n = s.shot.rebots;
  assert.ok(n >= 2 && n <= 8, 'rebots: ' + n);
  assert.equal(s.shot.base, 0);
  assert.equal(e.intent.n, n);
  const z = threats(s)[0];
  assert.equal(z.shape, 'circle');
  assert.equal(z.r, 20 + 7 * n);
  assert.deepEqual([z.x, z.y], [e.x, e.y]);
  // Un vol sense rebots el torna a fer petit
  shoot(s, s.hero.x < 89 ? 0 : Math.PI, 0.17);
  assert.equal(e.intent.n, 0);
  assert.deepEqual([e.x, e.y], [89, 40], 'no es mou');
  // Els rebots amb què ja surt el llançament (relíquies, clavada carregada) no compten
  const s2 = room({ mods: { comboStart: 3 }, enemies: [{ type: 'diapaso', x: 89, y: 40, hp: 500 }] });
  shoot(s2, 0, 0.17);
  assert.deepEqual([s2.shot.rebots, s2.shot.base], [3, 3]);
  assert.equal(s2.enemies[0].intent.n, 0);
  // Sostre: vuit rebots, radi 76
  const top = aiOf('diapaso').plan({ mem: {} }, { shot: { rebots: 40, base: 2 } });
  assert.equal(top.n, 8);
  assert.equal(top.zones[0].r, 76);
});

test('la drusa: l’heroi hi rebota però es punxa un sol cop per llançament, i estampar-hi un enemic fa ×2,5', () => {
  // Entre la paret de baix i la drusa: hi rebota uns quants cops
  const mk = (enemies) => room({ start: [80, 262], enemies, props: [{ type: 'drusa', x: 80, y: 225 }] });
  const s = mk([{ type: 'prisma', x: 20, y: 20, hp: 500 }]);
  const id = s.props[0].id;
  s.enemies[0].intent = { kind: 'rest' };
  s.events.length = 0;
  shoot(s, UP, 1);
  const bounces = s.events.filter((x) => x.t === 'bounce' && x.what === 'drusa');
  assert.ok(bounces.length >= 2, 'rebots a la drusa: ' + bounces.length);
  assert.ok(s.shot.rebots >= bounces.length, 'compten per al combo');
  const pricks = s.events.filter((x) => x.t === 'prick');
  assert.equal(pricks.length, 1);
  assert.deepEqual([pricks[0].what, pricks[0].id], ['drusa', id]);
  const hurts = s.events.filter((x) => x.t === 'hurt' && x.src === 'drusa');
  assert.equal(hurts.length, 1);
  assert.equal(hurts[0].dmg, PROPS.drusa.thorn);
  assert.equal(s.props[0].alive, true, 'no es trenca');
  // Al llançament següent torna a punxar
  s.hero.x = 80;
  s.hero.y = 262;
  s.events.length = 0;
  shoot(s, UP, 1);
  assert.equal(s.events.filter((x) => x.t === 'prick').length, 1);
  // El cop que et deixa sense vida atura el vol
  const s2 = mk([{ type: 'prisma', x: 20, y: 20, hp: 500 }]);
  s2.hero.hp = 1;
  shoot(s2, UP, 1);
  assert.equal(s2.phase, 'dead');
  // Amb la sala neta ja no punxa (com els forats)
  const s3 = mk([]);
  assert.equal(s3.phase, 'clear');
  s3.events.length = 0;
  shoot(s3, UP, 1);
  assert.ok(s3.events.some((x) => x.t === 'bounce' && x.what === 'drusa'));
  assert.ok(!s3.events.some((x) => x.t === 'prick' || x.t === 'hurt'));
  // Un enemic estampat contra la drusa rep ×2,5; contra una roca, el de sempre
  const bonked = (prop) => {
    const q = room({ start: [150, 250], enemies: [{ type: 'rata', x: 60, y: 120, hp: 500 }], props: [{ type: prop, x: 100, y: 120 }] });
    q.enemies[0].vx = 400;
    const b = until(q, 0, 'bonk', 0.2);
    assert.equal(b.what, prop);
    return q.events.find((x) => x.t === 'hit' && x.src === 'bonk').dmg;
  };
  assert.equal(PROPS.drusa.bonk, 2.5);
  assert.equal(bonked('roca'), 5);
  assert.equal(bonked('drusa'), Math.round(5 * PROPS.drusa.bonk));
  // La punteria s'hi atura i ho marca com a dolent; amb la sala neta hi rebota com en una roca
  const pv = preview(s, UP, 1);
  assert.deepEqual([pv.hit.prop, pv.hit.bad, pv.hit.tx, pv.hit.ty, pv.hit.tr], [id, true, 80, 225, 7]);
  assert.equal(pv.bounces, 0);
  const pv3 = preview(s3, UP, 1);
  assert.ok(!pv3.hit && pv3.bounces >= 1);
});

test('el Mirall major envesteix fins a la paret i s’hi clava: atordit només si l’envestida falla', () => {
  const mk = () => {
    const s = room({ start: [89, 240], enemies: [{ type: 'mirall_gros', x: 89, y: 60, hp: 2000 }] });
    s.hero.hp = s.hero.maxHp = 40;
    return [s, s.enemies[0]];
  };
  const [s, e] = mk();
  assert.equal(e.intent.kind, 'charge');
  assert.equal(e.intent.dmg, 2);
  assert.equal(mirrored(e), true);
  const z = threats(s)[0];
  assert.ok(Math.abs(z.len - (287 - 60 - e.r - 1)) < 0.01, 'la franja arriba a la paret');
  assert.ok(safeSpot(s));
  // L'heroi surt de la franja: l'envestida falla, queda clavat a la paret, sense mirall i atordit
  s.events.length = 0;
  shoot(s, 0, 0.3);
  assert.ok(!s.events.some((x) => x.t === 'hurt'));
  const d = s.events.find((x) => x.t === 'dash' && x.id === e.id);
  assert.ok(d && e.y > 287 - e.r - 3, 'acaba a la paret');
  assert.equal(e.intent.kind, 'open');
  assert.equal(e.open, true);
  assert.equal(e.mem.mir, null);
  assert.equal(mirrored(e), false);
  // Atordit rep el doble, vingui d'on vingui
  s.hero.x = e.x;
  s.hero.y = e.y - 60;
  const hit = until(s, Math.PI / 2, 'hit');
  assert.ok(hit.open && !s.events.some((x) => x.t === 'glance'));
  assert.equal(hit.dmg, OPEN * heroDmg(s, e, 0, false));
  settle(s);
  // Després torna a acostar-se i a envestir, amb el mirall al davant
  assert.ok(s.events.some((x) => x.t === 'move' && x.id === e.id));
  assert.equal(e.intent.kind, 'charge');
  assert.equal(mirrored(e), true);
  assert.equal(e.open, false);
  // Si l'envestida et toca, només descansa: clavat i sense mirall, però no atordit
  const [s2, e2] = mk();
  s2.events.length = 0;
  shoot(s2, UP, 0.16);
  const got = s2.events.find((x) => x.t === 'hurt');
  assert.ok(got && got.dmg === 2 && got.src === 'mirall_gros');
  assert.equal(e2.intent.kind, 'rest');
  assert.equal(e2.open, false);
  assert.equal(mirrored(e2), false);
  pass(s2);
  assert.equal(e2.intent.kind, 'charge');
});

test('la Mirallera: raig amb rebot, cant i envestida; clavada a la paret queda atordida només si no t’ha tocat', () => {
  const [s, e] = bossRoom('mirallera');
  // De cara només n'entra una part
  const front = ENEMIES.mirallera.front;
  assert.ok(front >= 0.25 && front <= 0.35);
  assert.equal(mirrored(e), true);
  assert.equal(e.mem.arc, 2.44);
  assert.equal(e.intent.kind, 'glint');
  assert.equal(e.intent.dmg, 1);
  const ray = threats(s).filter((z) => z.id === e.id);
  assert.equal(ray.length, 2);
  assert.ok(inZone(ray[0], s.hero.x, s.hero.y) && ray[1].len <= 150);
  assert.ok(safeSpot(s));
  pass(s);
  assert.equal(e.intent.kind, 'sing');
  assert.equal(e.intent.n, Math.min(6, s.shot.rebots));
  assert.equal(threats(s).find((z) => z.id === e.id).r, 34 + 6 * e.intent.n);
  assert.ok(safeSpot(s));
  pass(s);
  assert.equal(e.intent.kind, 'charge');
  assert.equal(e.intent.dmg, 2);
  assert.equal(mirrored(e), true, 'envesteix amb el mirall al davant');
  assert.ok(safeSpot(s));
  // L'heroi surt de la franja: falla, es clava a la paret sense mirall i queda atordida
  pass(s);
  assert.ok(!s.events.some((x) => x.t === 'hurt'));
  assert.ok(s.events.some((x) => x.t === 'dash' && x.id === e.id));
  assert.equal(e.intent.kind, 'open');
  assert.equal(e.open, true);
  assert.equal(mirrored(e), false);
  const at = [e.x, e.y];
  // Després torna cap al mig de la sala i reprèn el cicle amb el mirall alçat (l'heroi, lluny, perquè no li barri el pas)
  s.hero.x = 20;
  s.hero.y = 30;
  pass(s);
  assert.equal(e.intent.kind, 'glint');
  assert.equal(mirrored(e), true);
  const d0 = Math.hypot(at[0] - 89, at[1] - 110);
  const d1 = Math.hypot(e.x - 89, e.y - 110);
  assert.ok(d0 - d1 > 30 && d0 - d1 < 45.01, `s’acosta al mig: ${d0.toFixed(1)} → ${d1.toFixed(1)}`);
  // Si l'envestida et toca, descansa sense atordir-se
  pass(s);
  pass(s);
  assert.equal(e.intent.kind, 'charge');
  const hp = s.hero.hp;
  s.events.length = 0;
  shoot(s, Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 0.16);
  assert.equal(s.hero.hp, hp - 2);
  assert.equal(e.intent.kind, 'rest');
  assert.equal(e.open, false);
  assert.equal(mirrored(e), false, 'clavada: sense mirall');
  // El cop de cara, amb el mirall alçat i sense
  const dmgOf = (mir) => {
    const [q, b] = bossRoom('mirallera');
    b.mem.mir = mir;
    return until(q, UP, 'hit').dmg;
  };
  assert.equal(dmgOf(Math.PI / 2), Math.max(1, Math.round(dmgOf(null) * front)));
  assert.equal(dmgOf(-Math.PI / 2), dmgOf(null));
});

test('la Mirallera esberlada: tres trams de raig, cant, envestida amb rebot i un raig curt, sense cap torn de descans i sempre emmirallada', () => {
  const [s, e] = bossRoom('mirallera');
  shift(s, e);
  const seen = [];
  for (let i = 0; i < 9; i++) {
    pass(s);
    seen.push(e.intent.kind);
    assert.equal(mirrored(e), true, 'no abaixa mai el mirall: ' + e.intent.kind);
    assert.equal(e.mem.arc, 3.49);
    assert.equal(e.open, false);
    assert.ok(safeSpot(s), e.intent.kind);
    const zs = threats(s).filter((z) => z.id === e.id);
    if (e.intent.kind === 'glint' && i % 4 === 3) {
      // El raig curt de després de l'envestida: un sol rebot i la meitat de mal
      assert.equal(zs.length, 2);
      assert.equal(e.intent.dmg, 1);
      assert.ok(s.events.some((x) => x.t === 'dash' && x.id === e.id && x.via), 've de l’envestida amb rebot');
    } else if (e.intent.kind === 'glint') {
      assert.equal(zs.length, 3);
      assert.equal(e.intent.dmg, 2);
      assert.ok(zs[2].len <= 120);
      for (let k = 1; k < 3; k++) assert.ok(Math.hypot(zs[k - 1].x + Math.cos(zs[k - 1].ang) * zs[k - 1].len - zs[k].x, zs[k - 1].y + Math.sin(zs[k - 1].ang) * zs[k - 1].len - zs[k].y) < 0.01, 'trams encadenats');
    }
    if (e.intent.kind === 'sing') {
      assert.equal(e.intent.dmg, 2);
      assert.equal(zs[0].r, 44 + 7 * e.intent.n);
    }
    if (e.intent.kind === 'rebound') assert.equal(zs.length, 2);
  }
  assert.deepEqual(seen, ['glint', 'sing', 'rebound', 'glint', 'glint', 'sing', 'rebound', 'glint', 'glint']);
  // El cant arriba com a molt a 86
  const top = aiOf('mirallera').plan({ phase: 2, x: 89, y: 60, r: 13.5, mem: { k: 1 } }, { hero: { x: 89, y: 240 }, shot: { rebots: 30, base: 0 } });
  assert.deepEqual([top.kind, top.n, top.zones[0].r], ['sing', 6, 86]);
});

test('dos llançaments que toquen la Mirallera esberlada per darrere li trenquen el mirall: perd l’atac i queda atordida', () => {
  const [s, e] = bossRoom('mirallera');
  shift(s, e);
  pass(s);
  assert.equal(e.intent.kind, 'glint');
  // Sense els reflexos que ha cridat, perquè no es posin entremig
  s.enemies = s.enemies.filter((x) => x === e);
  // De cara no s'esquerda
  e.mem.mir = Math.PI / 2;
  strikeBoss(s, e);
  assert.ok(s.events.some((x) => x.t === 'glance'));
  assert.ok(!s.events.some((x) => x.t === 'fissure' || x.t === 'break'));
  assert.ok(!e.mem.cracks);
  assert.equal(e.intent.kind, 'sing');
  // Per darrere: una esquerda per llançament, per molts cops que hi entrin
  e.mem.mir = -Math.PI / 2;
  strikeBoss(s, e);
  const fs = s.events.filter((x) => x.t === 'fissure');
  assert.equal(fs.length, 1);
  assert.deepEqual([fs[0].id, fs[0].left], [e.id, 1]);
  assert.equal(e.mem.cracks, 1);
  assert.ok(s.events.some((x) => x.t === 'strike' && x.id === e.id && x.kind === 'sing'), 'amb una esquerda encara ataca');
  assert.equal(e.intent.kind, 'rebound');
  // L'esquerda es conserva encara que passin torns
  pass(s);
  pass(s);
  assert.equal(e.mem.cracks, 1);
  assert.equal(e.intent.kind, 'glint');
  // La segona el trenca: l'atac anunciat s'anul·la i queda atordida la resta del vol i tot el torn següent
  e.mem.mir = -Math.PI / 2;
  const hp = s.hero.hp;
  strikeBoss(s, e);
  assert.equal(s.events.filter((x) => x.t === 'break' && x.id === e.id).length, 1);
  assert.ok(!s.events.some((x) => x.t === 'strike' && x.id === e.id), 'no fa l’atac que tenia anunciat');
  assert.equal(s.hero.hp, hp);
  const hits = s.events.filter((x) => x.t === 'hit' && x.id === e.id && x.src === 'hero');
  assert.equal(hits[0].open, false);
  for (const h of hits.slice(1)) assert.ok(h.open, 'des que es trenca, la resta del vol ja compta el doble');
  assert.equal(e.intent.kind, 'open');
  assert.equal(e.open, true);
  assert.equal(e.mem.cracks, 0);
  assert.equal(mirrored(e), false);
  // El torn següent rep el doble, també de cara
  const at = [e.x, e.y];
  s.hero.x = e.x;
  s.hero.y = e.y + 60;
  const hit = until(s, UP, 'hit');
  assert.ok(hit.open && !s.events.some((x) => x.t === 'glance'));
  assert.equal(hit.dmg, OPEN * heroDmg(s, e, 0, false));
  settle(s);
  assert.ok(!s.events.some((x) => x.t === 'fissure' || x.t === 'break'), 'atordida no s’esquerda');
  assert.ok(!s.events.some((x) => x.t === 'move' && x.id === e.id) && Math.hypot(e.x - at[0], e.y - at[1]) < 40, 'atordida no camina');
  // Després refà el mirall, sense esquerdes, i segueix el cicle sense repetir l'atac perdut
  assert.equal(e.intent.kind, 'sing');
  assert.equal(e.open, false);
  assert.equal(mirrored(e), true);
  assert.equal(e.mem.cracks, 0);
  // A la primera fase el mirall no s'esquerda
  const [s1, e1] = bossRoom('mirallera');
  e1.mem.mir = -Math.PI / 2;
  strikeBoss(s1, e1);
  assert.ok(!s1.events.some((x) => x.t === 'fissure' || x.t === 'break'));
});

test('a mitja vida la Mirallera crida dos reflexos, i cap dels seus avisos no deixa la sala sense racó segur', () => {
  const [s, e] = bossRoom('mirallera', 100);
  s.hero.atk = 400;
  strikeBoss(s, e);
  assert.equal(e.phase, 2);
  assert.equal(e.hp, 50);
  assert.deepEqual(s.events.filter((x) => x.t === 'strike' && x.id === e.id).map((x) => x.kind), ['shift']);
  assert.equal(s.enemies.filter((x) => x.type === 'reflex').length, 2);
  assert.deepEqual(ENEMIES.mirallera.phase2.adds, ['reflex', 2]);
  assert.equal(e.intent.kind, 'glint');
  assert.equal(mirrored(e), true);
  // Una sala del cap sencera, amb escorta, jugada uns quants torns: sempre queda algun lloc on no pica res
  for (let i = 0; i < 6; i++) {
    const run = RUN.newRun(60 + i);
    run.zone = 3;
    run.step = RUN.ZONE_LEN - 1;
    const q = createRoom(RUN.enterRoom(run, 'cap').spec);
    q.hero.hp = q.hero.maxHp = 99;
    if (i % 2) shift(q, q.enemies[0]);
    for (let t = 0; t < 10 && q.phase === 'aim'; t++) {
      assert.ok(safeSpot(q), `llavor ${i}, torn ${t}`);
      shoot(q, t * 2.4 + i, 0.5 + (t % 3) * 0.25);
    }
  }
  // I a les sales normals de la zona
  for (let i = 0; i < 12; i++) {
    const run = RUN.newRun(80 + i);
    run.zone = 3;
    run.step = 2 + (i % 3);
    const q = createRoom(RUN.enterRoom(run, i % 3 ? 'hard' : 'elite').spec);
    q.hero.hp = q.hero.maxHp = 99;
    for (let t = 0; t < 8 && q.phase === 'aim'; t++) {
      assert.ok(safeSpot(q), `sala ${i}, torn ${t}`);
      shoot(q, t * 2.4 + i, 0.5 + (t % 3) * 0.25);
    }
  }
});

test('la punteria davant d’un mirall diu el mal que entrarà de debò', () => {
  for (const [type, mir, ang] of [['mirall', Math.PI / 2, UP], ['mirall', -Math.PI / 2, UP], ['mirall', Math.PI / 2, UP + 0.05], ['mirall', 0, UP - 0.04], ['mirall_gros', Math.PI / 2, UP], ['mirallera', Math.PI / 2, UP + 0.08], ['mirallera', -Math.PI / 2, UP]]) {
    const s = room({ enemies: [{ type, x: 80, y: 100, hp: 5000 }] });
    const e = s.enemies[0];
    e.mem.mir = mir;
    const pv = preview(s, ang, 1);
    assert.equal(pv.hit.id, e.id);
    const front = glances(e, (pv.hit.x - e.x) / (s.hero.r + e.r), (pv.hit.y - e.y) / (s.hero.r + e.r));
    assert.equal(pv.hit.glance, front, `${type} ${mir}`);
    if (front) assert.equal(pv.hit.armor, true);
    const hit = until(s, ang, 'hit');
    assert.equal(pv.hit.dmg, hit.dmg, `${type} ${mir}: la punteria diu ${pv.hit.dmg} i n’entren ${hit.dmg}`);
    assert.equal(s.events.some((x) => x.t === 'glance'), front);
  }
  // Amb el mirall abaixat (atordit), la punteria ja no el marca
  const s = room({ enemies: [{ type: 'mirall', x: 80, y: 100, hp: 5000, }] });
  s.enemies[0].stun = 1;
  const pv = preview(s, UP, 1);
  assert.equal(pv.hit.glance, false);
  assert.equal(pv.hit.armor, false);
});

test('els pactes de zona: s’ofereixen dos, duren una zona i el cap paga el premi', () => {
  const run = RUN.newRun(11, 'fanaler');
  // Sempre dos pactes diferents, i els mateixos si es torna a mirar (la partida desada ensenya el mateix)
  for (let z = 1; z < RUN.ZONES.length; z++) {
    const a = RUN.pactOffers(run, z);
    assert.equal(a.length, 2);
    assert.notEqual(a[0], a[1]);
    assert.ok(a.every((id) => RUN.PACTS[id]));
    assert.deepEqual(RUN.pactOffers(run, z), a);
  }
  // Amb dos cors no s'ofereix el pacte de vidre
  const poor = { ...run, baseMaxHp: 4 };
  for (let sd = 0; sd < 40; sd++) assert.ok(!RUN.pactOffers({ ...poor, seed: sd }, 1).includes('vidre'));
  // Sense pacte, el cap no paga res de més
  run.step = RUN.ZONE_LEN - 1;
  RUN.enterRoom(run, 'cap');
  const plain = RUN.rewardOf(run, 'cap');
  assert.equal(plain.gold, 0);
  assert.equal(plain.pact, false);
  // El pacte triat comença a comptar en baixar
  RUN.setPact(run, 'ferro');
  assert.equal(run.pact, null);
  const base = RUN.hpScale({ ...run, zone: 1 });
  RUN.enterRoom(run, 'next');
  assert.equal(run.zone, 1);
  assert.equal(run.pact, 'ferro');
  assert.equal(run.nextPact, null);
  assert.ok(Math.abs(RUN.hpScale(run) - base * 1.3) < 1e-9);
  assert.ok(RUN.validRun(run, 'combat'));
  // El cap de la zona paga el premi
  const rw = RUN.rewardOf(run, 'cap');
  const prize = RUN.pactPrize(1, 'ferro');
  assert.deepEqual([rw.gold, rw.granats, rw.pact], [prize.gold, plain.granats + prize.granats, true]);
  // Els pactes que costen més paguen més, i a l'última zona tot són granats
  assert.ok(prize.gold > RUN.pactPrize(1, 'fosca').gold && prize.granats > RUN.pactPrize(1, 'fosca').granats);
  const end = RUN.pactPrize(RUN.ZONES.length - 1, 'fosca');
  assert.equal(end.gold, 0);
  assert.ok(end.granats > RUN.pactPrize(1, 'fosca').granats);
  assert.ok(rw.luck > plain.luck);
  // I a la zona següent ja no hi és
  RUN.setPact(run, null);
  run.step = RUN.ZONE_LEN;
  RUN.enterRoom(run, 'next');
  assert.equal(run.pact, null);
  assert.ok(Math.abs(RUN.hpScale(run) - RUN.hpScale({ ...run, pact: 'ferro' }) / 1.3) < 1e-9);
  // Un pacte que no existeix no es desa ni es reprèn
  RUN.setPact(run, 'res');
  assert.equal(run.nextPact, null);
  assert.ok(!RUN.validRun({ ...run, pact: 'res' }, 'combat'));
});

test('cada pacte fa el que diu', () => {
  const at = (pact, seed = 5) => {
    const run = RUN.newRun(seed, 'fanaler');
    run.zone = 1;
    run.step = 2;
    run.pact = pact;
    return { run, room: RUN.enterRoom(run, 'combat', { shape: 'oberta' }) };
  };
  for (let sd = 1; sd <= 12; sd++) {
    const plain = at(null, sd);
    // Colla: un enemic més
    assert.equal(at('colla', sd).room.spec.enemies.length, plain.room.spec.enemies.length + 3, `colla ${sd}`);
    // Campions: n'hi ha tres com a mínim
    assert.ok(at('campions', sd).room.spec.enemies.filter((e) => e.trait).length >= 3, `campions ${sd}`);
    // Punxes: les trampes del pacte
    const traps = (x) => x.room.spec.traps.length;
    assert.equal(traps(at('punxes', sd)), traps(plain) + RUN.PACTS.punxes.spikes, `punxes ${sd}`);
    // Ferro: tothom té més vida
    const iron = at('ferro', sd).room.spec.enemies;
    plain.room.spec.enemies.forEach((e, i) => assert.ok(iron[i].hp > e.hp, `ferro ${sd}`));
  }
  // Vidre: un cor menys, i la vida que es porta no passa del màxim
  const glass = RUN.newRun(3, 'fanaler');
  const full = RUN.maxHpOf(glass);
  RUN.setPact(glass, 'vidre');
  glass.step = RUN.ZONE_LEN;
  const r = RUN.enterRoom(glass, 'next');
  assert.equal(RUN.maxHpOf(glass), full - 2);
  assert.equal(glass.hp, full - 2);
  assert.equal(createRoom(r.spec).hero.maxHp, full - 2);
  // Fosca: la punteria és més curta
  assert.equal(RUN.modsOf(at('fosca').run).aim, RUN.modsOf(at(null).run).aim - 1);
});

// ---------- El fons: l'Apagallums ----------
import { lamps, inLight, shaded, shielded } from '../web/js/sim.js';
import { LIGHT } from '../web/js/data.js';

// Sala del cap amagat: tres fanals apagats i l'Apagallums al mig de dalt
const deepRoom = (hp = 1000) => {
  const s = room({
    start: [89, 250],
    enemies: [{ type: 'apagallums', x: 89, y: 60, hp, boss: true }],
    props: RUN.DEEP.lamps.map(([x, y]) => ({ type: 'fanal', x, y })),
  });
  s.hero.hp = s.hero.maxHp = 60;
  return [s, s.enemies[0], s.props.filter((p) => p.type === 'fanal')];
};
// Llança l'heroi contra un fanal des de sota, fluix, perquè només l'encengui
const lightUp = (s, l) => {
  s.hero.x = l.x;
  s.hero.y = l.y + 30;
  s.events.length = 0;
  shoot(s, UP, 0.2);
};

test('el fanal de peu s’encén quan el toques, fa claror tres torns i després s’apaga sol', () => {
  const [s, , ls] = deepRoom();
  assert.equal(PROPS.fanal.lamp, 3);
  assert.ok(SPRITES.fanal && SPRITES.fanal_ences);
  assert.equal(lamps(s).length, 0);
  // L'Apagallums no hi és a prop: es treu del mig perquè no l'apagui
  s.enemies[0].alive = false;
  s.enemies.push({ ...s.enemies[0], id: 99, type: 'rata', alive: true, x: 20, y: 20, hp: 500, r: 6, intent: null, mem: {}, stun: 99 });
  lightUp(s, ls[2]);
  assert.ok(s.events.some((x) => x.t === 'light' && x.id === ls[2].id));
  // En acabar el torn dels enemics ja n'ha cremat un
  assert.deepEqual(lamps(s).map((l) => [l.id, l.left, l.r]), [[ls[2].id, 2, LIGHT]]);
  assert.ok(inLight(s, ls[2].x + LIGHT - 2, ls[2].y) && !inLight(s, ls[2].x + LIGHT + 2, ls[2].y));
  pass(s);
  assert.equal(lamps(s)[0].left, 1);
  pass(s);
  assert.equal(lamps(s).length, 0);
  assert.ok(s.events.some((x) => x.t === 'dim' && x.id === ls[2].id));
  // Tornar-lo a tocar mentre crema el torna a omplir, sense tornar a avisar
  lightUp(s, ls[0]);
  s.events.length = 0;
  ls[0].lit = 1;
  s.hero.x = ls[0].x;
  s.hero.y = ls[0].y + 40;
  launch(s, UP, 0.3);
  while (s.phase === 'flight') step(s);
  assert.equal(ls[0].lit, 3);
  assert.ok(!s.events.some((x) => x.t === 'light'));
});

test('l’Apagallums a les fosques rep el 20 % del mal i a la claror d’un fanal, sencer; la punteria diu el mateix', () => {
  const [s, e, ls] = deepRoom();
  assert.equal(ENEMIES.apagallums.shade, 0.2);
  assert.equal(shaded(s, e), true);
  assert.equal(shielded(s, e, 10), 2);
  assert.equal(shielded(s, e, 2), 1);
  // Cop directe a les fosques
  e.x = 60;
  e.y = 160;
  s.hero.x = 60;
  s.hero.y = 250;
  const dark = preview(s, UP, 1).hit;
  assert.equal(dark.id, e.id);
  s.events.length = 0;
  const hp0 = e.hp;
  launch(s, UP, 1);
  while (s.phase === 'flight') step(s);
  assert.equal(s.events.find((x) => x.t === 'hit' && x.id === e.id).dmg, dark.dmg);
  assert.ok(hp0 - e.hp < 10, 'a les fosques, un llançament sencer amb prou feines el toca');
  // El mateix cop amb el fanal del costat encès: cinc vegades més
  const [s2, e2, ls2] = deepRoom();
  e2.x = ls2[2].x;
  e2.y = ls2[2].y - 30;
  ls2[2].lit = 3;
  assert.equal(shaded(s2, e2), false);
  assert.equal(shielded(s2, e2, 10), 10);
  // Fora de la claror torna a ser a les fosques
  e2.y = ls2[2].y - LIGHT - e2.r;
  assert.equal(shaded(s2, e2), true);
  // La punteria: si el llançament encén el fanal abans de picar el cap, ja compta el mal sencer
  // (el llançament frega el fanal de baix pel costat i continua cap al cap, que és just darrere)
  let checked = 0;
  for (let dx = 7; dx <= 13; dx++) {
    const [s3, e3, ls3] = deepRoom();
    const l = ls3[2];
    e3.x = l.x + 16;
    e3.y = l.y - 36;
    s3.hero.x = l.x + dx;
    s3.hero.y = l.y + 50;
    const pv = preview(s3, UP, 1);
    if (!pv.hit || pv.hit.id !== e3.id || pv.bounces < 1) continue;
    launch(s3, UP, 1);
    while (s3.phase === 'flight') step(s3);
    assert.ok(l.lit > 0, `dx ${dx}`);
    assert.equal(s3.events.find((x) => x.t === 'hit' && x.id === e3.id).dmg, pv.hit.dmg, `dx ${dx}`);
    assert.ok(pv.hit.dmg >= 5, `dx ${dx}`);
    checked++;
  }
  assert.ok(checked > 0, 'cap llançament de prova frega el fanal i pica el cap');
  void ls;
});

test('l’Apagallums va cap al fanal encès i l’ofega: l’avís és un cercle al voltant del fanal i ell hi queda dins la claror', () => {
  const [s, e, ls] = deepRoom();
  // A les fosques alterna envestida i ombra
  assert.equal(e.intent.kind, 'charge');
  pass(s);
  assert.equal(e.intent.kind, 'gloom');
  assert.ok(safeSpot(s));
  // S'encén el fanal de baix: en aquell torn s'hi acosta i avisa que l'ofegarà
  lightUp(s, ls[2]);
  assert.equal(e.intent.kind, 'snuff');
  assert.equal(e.intent.lamp, ls[2].id);
  const z = threats(s).find((t) => t.id === e.id);
  assert.deepEqual([z.shape, z.x, z.y, z.r], ['circle', ls[2].x, ls[2].y, 30]);
  assert.equal(shaded(s, e), false, 'mentre el fanal crema, és a la claror: la finestra per picar-lo');
  assert.ok(Math.hypot(e.x - ls[2].x, e.y - ls[2].y) < LIGHT);
  // El cop següent l'apaga, i torna a ser a les fosques
  s.hero.x = 20;
  s.hero.y = 270;
  pass(s);
  assert.ok(s.events.some((x) => x.t === 'snuff' && x.id === ls[2].id && x.by === e.id));
  assert.equal(lamps(s).length, 0);
  assert.equal(shaded(s, e), true);
  assert.notEqual(e.intent.kind, 'snuff');
});

test('l’Apagallums eclipsat: un eclipsi cada tres torns que només perdona la claror dels fanals; el primer els apaga tots', () => {
  const [s, e, ls] = deepRoom();
  ls[0].lit = 3;
  ls[1].lit = 3;
  shift(s, e);
  assert.equal(e.phase, 2);
  assert.equal(ENEMIES.apagallums.phase2.name, 'L’Apagallums Eclipsat');
  pass(s); // el torn del canvi de fase no ataca
  assert.equal(e.intent.kind, 'eclipse');
  assert.equal(e.intent.dmg, 2);
  assert.equal(lamps(s).length, 0, 'en començar l’eclipsi apaga tots els fanals');
  const z = threats(s).find((t) => t.id === e.id);
  assert.equal(z.shape, 'dark');
  assert.ok(inZone(z, 20, 270) && inZone(z, ls[2].x, ls[2].y + 20));
  assert.ok(!safeSpot(s), 'sense cap fanal encès no hi ha racó segur');
  // L'heroi encén un fanal i es queda dins la claror: l'eclipsi no el toca
  const hp = s.hero.hp;
  lightUp(s, ls[2]);
  assert.ok(inLight(s, s.hero.x, s.hero.y), 'l’heroi ha quedat dins la claror');
  assert.ok(s.events.some((x) => x.t === 'strike' && x.kind === 'eclipse'));
  assert.equal(s.hero.hp, hp);
  // Els dos torns següents no són eclipsi, i el tercer torna a ser-ho (sense apagar res)
  const kinds = [e.intent.kind];
  pass(s);
  kinds.push(e.intent.kind);
  assert.ok(!kinds.includes('eclipse'), kinds.join());
  ls[1].lit = 3;
  pass(s);
  assert.equal(e.intent.kind, 'eclipse');
  assert.ok(lamps(s).some((l) => l.id === ls[1].id), 'el segon eclipsi no apaga res');
  // A les fosques, l'eclipsi treu un cor sencer
  const [s2, e2] = deepRoom();
  shift(s2, e2);
  pass(s2);
  const hp2 = s2.hero.hp;
  pass(s2);
  assert.equal(hp2 - s2.hero.hp >= 2, true);
});

test('el fons: només a la Baixada, des d’Infern, després de la Mirallera, amb tres fanals i sense cap altre enemic', () => {
  assert.equal(RUN.DEEP.boss, 'apagallums');
  for (const k of ['apagallums', 'apagallums_clar', 'apagallums2', 'apagallums2_clar']) assert.ok(SPRITES[k], k);
  assert.ok(TIPS.apagallums);
  const at = (level) => {
    const run = RUN.newRun(7, 'fanaler', {}, level);
    run.zone = RUN.ZONES.length - 1;
    run.step = RUN.ZONE_LEN - 1;
    return run;
  };
  // Per sota d'Infern, la Mirallera és el final
  const low = at(RUN.DEEP_LEVEL - 1);
  assert.equal(RUN.hasDeep(low), false);
  assert.equal(RUN.enterRoom(low, 'cap').last, true);
  // A Infern, després de la Mirallera hi ha una porta més
  const run = at(RUN.DEEP_LEVEL);
  assert.equal(RUN.hasDeep(run), true);
  const boss = RUN.enterRoom(run, 'cap');
  assert.equal(boss.last, false);
  assert.equal(boss.boss, 'mirallera');
  assert.deepEqual(RUN.nextDoors(run), ['fons']);
  assert.ok(RUN.KINDS.fons && hasIcon(RUN.KINDS.fons.icon));
  run.pact = 'ferro';
  // La partida es desa abans d'entrar a la sala: al fons també es pot reprendre
  assert.ok(RUN.validRun(JSON.parse(JSON.stringify(run)), 'fons'));
  const deep = RUN.enterRoom(run, 'fons');
  assert.equal(run.deep, true);
  assert.equal(run.pact, null, 'al fons no hi ha pacte');
  assert.equal(deep.last, true);
  assert.equal(deep.kind, 'cap');
  assert.equal(deep.boss, 'apagallums');
  assert.equal(deep.deep, true);
  assert.deepEqual([deep.zone.name, deep.zone.theme], ['El fons', 'fons']);
  assert.deepEqual(deep.spec.enemies.map((e) => e.type), ['apagallums']);
  assert.equal(deep.spec.props.filter((p) => p.type === 'fanal').length, 3);
  assert.equal(deep.spec.pits.length, 0);
  const s = createRoom(deep.spec);
  assert.equal(s.enemies[0].boss, true);
});

// ---------- Còdex, fites i millores noves ----------
import * as CODEX from '../web/js/codex.js';
import * as DESAT from '../web/js/save.js';

test('el còdex: la partida apunta què ha trobat i vençut, i en acabar passa al desat', () => {
  // Tots els enemics del joc són al bestiari, un sol cop, amb text i dibuix
  // (la Lluna no hi té fitxa pròpia: va dins la dels Bessons)
  const all = Object.keys(ENEMIES).filter((t) => !TRAITS[t] && !ENEMIES[t].link);
  assert.deepEqual([...CODEX.BEAST_IDS].sort(), all.sort());
  assert.equal(new Set(CODEX.BEAST_IDS).size, CODEX.BEAST_IDS.length);
  for (const z of CODEX.BESTIARI) for (const [id, text] of z.list) assert.ok(text.length > 12 && text.length < 110 && SPRITES[ENEMIES[id].sprite], id);
  const save = META.newSave();
  assert.deepEqual(save.dex, { e: {}, r: {}, g: {} });
  assert.equal(CODEX.beast(save, 'rata'), null);
  const run = RUN.newRun(3, 'fanaler');
  RUN.note(run, 'rata');
  RUN.note(run, 'rata');
  RUN.note(run, 'ull');
  RUN.slay(run, 'rata');
  RUN.slay(run, 'rata');
  RUN.slay(run, 'campana');
  assert.deepEqual(run.seen, ['rata', 'ull', 'campana']);
  assert.deepEqual(run.slain, { rata: 2, campana: 1 });
  RUN.addRelic(run, 'pedra');
  RUN.addRelic(run, 'molla');
  run.pacts = 1;
  // La partida a mitges es desa amb el que porta vist
  assert.deepEqual(JSON.parse(JSON.stringify(run)).slain, { rata: 2, campana: 1 });
  META.bankRun(save, run, 0);
  assert.deepEqual(save.dex.e, { rata: 2, ull: 0, campana: 1 });
  assert.deepEqual(save.dex.r, { pedra: 1, molla: 1 });
  assert.equal(save.stats.pactes, 1);
  assert.deepEqual(CODEX.beast(save, 'rata'), { id: 'rata', name: 'Rata', sprite: 'rata', kills: 2, boss: false, elite: false });
  assert.equal(CODEX.beast(save, 'ull').kills, 0);
  assert.equal(CODEX.beast(save, 'campana').boss, true);
  assert.equal(CODEX.beast(save, 'gripau'), null);
  assert.equal(CODEX.seenBeasts(save), 3);
  assert.equal(CODEX.seenRelics(save), 2);
  // Una segona partida suma, i una partida vella (sense registre) no trenca res
  const again = RUN.newRun(4, 'fanaler');
  RUN.slay(again, 'rata');
  RUN.addRelic(again, 'pedra');
  META.bankRun(save, again, 0);
  assert.equal(save.dex.e.rata, 3);
  assert.equal(save.dex.r.pedra, 2);
  const old = RUN.newRun(5, 'fanaler');
  delete old.seen;
  delete old.slain;
  delete old.pacts;
  META.bankRun(save, old, 0);
  RUN.slay(old, 'ull');
  assert.deepEqual(old.slain, { ull: 1 });
  // El desat es repara: només queda el que el joc coneix
  const fixed = META.normalize({ ...JSON.parse(JSON.stringify(save)), dex: { e: { rata: 3, drac: 9, ull: -4 }, r: { pedra: 2, res: 5, molla: 0 } }, fites: { campana: true, res: true, flor: 'si' } });
  assert.deepEqual(fixed.dex, { e: { rata: 3, ull: 0 }, r: { pedra: 2 }, g: {} });
  assert.deepEqual(fixed.fites, { campana: true });
  assert.deepEqual(META.normalize({ granats: 5 }).dex, { e: {}, r: {}, g: {} });
  assert.equal(META.normalize({ granats: 5 }).stats.pactes, 0);
});

test('les fites: es fan amb el que diu el desat i el premi es cobra un sol cop', () => {
  assert.equal(new Set(CODEX.FITES.map((f) => f.id)).size, CODEX.FITES.length);
  for (const f of CODEX.FITES) assert.ok(f.name && f.desc.endsWith('.') && f.goal > 0 && Object.keys(f.prize).length === 1 && (f.prize.cofre ? !!COFRES.COFRES[f.prize.cofre] : f.prize.granats >= 15 && f.prize.granats <= 100), f.id);
  const save = META.newSave();
  assert.equal(CODEX.claimable(save), 0);
  assert.ok(CODEX.fites(save).every((f) => !f.done && !f.paid && f.n <= f.goal));
  assert.equal(CODEX.claim(save, 'campana'), null);
  // Vèncer la campana i acabar una partida en fan dues
  const run = RUN.newRun(3, 'fanaler');
  RUN.slay(run, 'campana');
  run.won = true;
  run.best = 7;
  META.bankRun(save, run, 0);
  const done = CODEX.fites(save).filter((f) => f.done).map((f) => f.id);
  assert.deepEqual(done.sort(), ['campana', 'ratxa6', 'victoria1']);
  assert.equal(CODEX.claimable(save), 3);
  const before = save.granats;
  assert.deepEqual(CODEX.claim(save, 'campana'), { granats: 15 });
  assert.equal(save.granats, before + 15);
  assert.equal(CODEX.claim(save, 'campana'), null, 'no es cobra dues vegades');
  assert.equal(CODEX.claim(save, 'flor'), null, 'ni una que no està feta');
  assert.equal(CODEX.claim(save, 'res'), null);
  assert.equal(save.granats, before + 15);
  assert.equal(CODEX.claimable(save), 2);
  assert.equal(CODEX.fites(save).find((f) => f.id === 'campana').paid, true);
  // La de baixar fins al fons compta les vençudes a Infern
  const f1 = (s) => CODEX.fites(s).find((f) => f.id === 'fosc1');
  assert.deepEqual([f1(save).n, f1(save).goal, f1(save).done], [0, 1, false]);
  save.won.baixada = 1;
  assert.equal(f1(save).n, 0, 'vençut tal com és no hi compta');
  save.won.baixada = 3;
  assert.deepEqual([f1(save).n, f1(save).goal, f1(save).done], [1, 1, true]);
  // Amb tot fet, totes es poden cobrar i el total és el que diu la llista
  const full = META.newSave();
  CODEX.fillDex(full, 'ple');
  full.heroes = Object.keys(HEROES);
  META.setHeroLevel(full, 'fanaler', 10);
  assert.equal(CODEX.claimable(full), CODEX.FITES.length);
  const tot = MONEDES.suma(...CODEX.FITES.map((f) => CODEX.claim(full, f.id)));
  assert.deepEqual([full.granats, full.cofres], [tot.granats, MONEDES.clausComptades(tot)]);
  assert.deepEqual(tot, MONEDES.suma(...CODEX.FITES.map((f) => f.prize)));
  assert.equal(CODEX.claimable(full), 0);
  // El còdex a mitges, per a les captures, deixa coses per descobrir
  const half = META.newSave();
  CODEX.fillDex(half, 'mig');
  assert.ok(CODEX.seenBeasts(half) > 10 && CODEX.seenBeasts(half) < CODEX.BEAST_IDS.length);
  assert.ok(CODEX.claimable(half) >= 3);
});

// ---------- Tutorial i primera partida ----------

test('el tutorial: tres sales fixes abans de la partida, sense comptar com a sales de la zona i sense poder-hi caure', () => {
  assert.equal(RUN.TUTOR.length, 3);
  const run = RUN.newRun(21, 'fanaler');
  assert.ok(RUN.validRun(run, 'guia'));
  const rooms = [];
  for (let i = 1; i <= 3; i++) {
    run.hp = 2; // arriba tocat: cada sala del tutorial el torna a omplir
    const r = RUN.enterRoom(run, 'guia');
    rooms.push(r);
    assert.equal(r.tutor, i);
    assert.equal(r.kind, 'guia');
    assert.equal(run.step, 0, 'el tutorial no avança la zona');
    assert.equal(run.zone, 0);
    assert.equal(r.spec.safe, true);
    assert.equal(r.spec.hero.hp, RUN.maxHpOf(run));
    assert.deepEqual(r.spec.doors.map((d) => d.kind), [i < 3 ? 'guia' : 'combat']);
    assert.deepEqual(r.spec.enemies.map((e) => e.type), RUN.TUTOR[i - 1].enemies.map((e) => e[0]));
    assert.ok(r.spec.enemies.every((e) => !e.trait && e.hp === ENEMIES[e.type].hp));
    assert.equal(r.spec.props.length, 0);
    assert.equal(RUN.rewardOf(run, 'guia'), null);
    // La partida a mitges es pot reprendre a la mateixa sala
    assert.ok(RUN.validRun(JSON.parse(JSON.stringify(run)), i < 3 ? 'guia' : 'combat'));
  }
  // La segona sala ensenya un avís: l'ull marca una banda abans de disparar
  const s2 = createRoom(rooms[1].spec);
  assert.ok(threats(s2).some((z) => z.shape === 'band'), 'l’ull ha d’avisar amb una banda');
  // A dins no s'hi pot caure: el mal deixa l'heroi amb mig cor
  const eye = s2.enemies.find((e) => e.type === 'ull');
  s2.hero.hp = 1;
  const z = eye.intent.zones[0];
  s2.hero.x = eye.x + Math.cos(z.ang) * 40;
  s2.hero.y = eye.y + Math.sin(z.ang) * 40;
  launch(s2, z.ang, 0.05);
  settle(s2);
  assert.equal(s2.hero.hp, 1);
  assert.ok(s2.stats.hurt > 0, 'l’ull l’ha d’haver tocat');
  assert.notEqual(s2.phase, 'dead');
  // Fora del tutorial, el mateix cop el fa caure
  const real = createRoom({ ...rooms[1].spec, safe: false });
  const eye2 = real.enemies.find((e) => e.type === 'ull');
  real.hero.hp = 1;
  const z2 = eye2.intent.zones[0];
  real.hero.x = eye2.x + Math.cos(z2.ang) * 40;
  real.hero.y = eye2.y + Math.sin(z2.ang) * 40;
  launch(real, z2.ang, 0.05);
  settle(real);
  assert.equal(real.phase, 'dead');
  // En sortir, comença la partida de debò: primera sala de la zona, amb tots els cors
  run.hp = 1;
  const first = RUN.enterRoom(run, 'combat');
  assert.equal(first.tutor, 0);
  assert.equal(run.step, 1);
  assert.equal(first.spec.hero.hp, RUN.maxHpOf(run));
  assert.ok(!first.spec.safe);
  // Els cors només es tornen a omplir un cop
  run.hp = 3;
  assert.equal(RUN.enterRoom(run, 'combat').spec.hero.hp, 3);
});

test('la primera partida és més amable només a la primera zona; el desat recorda el tutorial', () => {
  const count = (gentle, zone, step, kind = 'combat') => {
    const run = RUN.newRun(33, 'fanaler');
    run.gentle = gentle;
    run.zone = zone;
    run.step = step - 1;
    return RUN.enterRoom(run, kind).spec.enemies.length;
  };
  for (const step of [1, 2, 3, 4]) assert.equal(count(true, 0, step), Math.max(2, count(false, 0, step) - 1), `sala ${step}`);
  assert.equal(count(true, 0, 5, 'cap'), count(false, 0, 5, 'cap') - 1, 'el primer cap porta un acompanyant menys');
  assert.equal(count(true, 1, 2), count(false, 1, 2), 'a partir de la segona zona, tot igual');
  // Sense campions a la primera zona de la primera partida
  const run = RUN.newRun(8, 'fanaler');
  run.gentle = true;
  run.step = 4;
  assert.ok(RUN.enterRoom(run, 'maleida').spec.enemies.every((e) => !e.trait));
  // El desat: nou, tutorial per fer; amb partides jugades (desats d'abans), fet
  assert.equal(META.newSave().tutor, false);
  assert.equal(META.normalize({ granats: 3 }).tutor, false);
  assert.equal(META.normalize({ stats: { runs: 4 } }).tutor, true);
  assert.equal(META.normalize({ tutor: true }).tutor, true);
  assert.equal(META.normalize({ tutor: 'si' }).tutor, false);
});

// ---------- So ----------
import { THEMES as SONS } from '../web/js/audio.js';
import * as MUSICA from '../web/js/musica.js';
import { COPS, mostraCop } from '../web/js/cops.js';
import { CREDITS } from '../web/js/credits-panell.js';
import { gravat } from '../web/js/mostres.js';

test('cada lloc té la seva música i el seu ambient, i no en sobra cap', () => {
  const calen = new Set(['camp', RUN.DEEP.theme, ...RUN.DUNGEONS.flatMap((d) => d.zones.map((z) => z.theme)), ...Object.values(ED.NITS).map((n) => n.musica)]);
  assert.deepEqual(Object.keys(MUSICA.TEMES).sort(), [...calen].sort());
  assert.deepEqual(Object.keys(SONS), Object.keys(MUSICA.TEMES));
  const ambs = Object.values(SONS).map((t) => t.amb);
  assert.equal(new Set(ambs).size, ambs.length, ambs.join(' '));
  for (const [nom, t] of Object.entries(SONS)) assert.ok(t.scale.length === 5 && t.root > 60 && t.root < 300, nom);
});

test('la música gravada: cada pista té el fitxer, la volta exacta, la llicència escrita i la partitura per si no arriba', () => {
  const llegeix = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  const opcions = JSON.parse(llegeix('art/musica/opcions.json'));
  const fitxa = llegeix('art/musica/LLEGEIX.md');
  const noms = fs.readdirSync(new URL('../web/assets/so/', import.meta.url)).sort();
  assert.deepEqual(noms, Object.values(MUSICA.GRAVADES).map((G) => `${G.fitxer}.mp3`).sort());
  const dits = new Map(CREDITS.flatMap(([, , ...L]) => L).map(([titol, ...x]) => [titol, x.join(' ')]));
  for (const [nom, G] of Object.entries(MUSICA.GRAVADES)) {
    assert.ok(MUSICA.TEMES[nom], `${nom}: partitura`);
    assert.ok(G.vol > 0 && G.escala.length === 5 && G.tonic > 36 && G.tonic < 60, nom);
    const n = +fitxa.match(new RegExp(`\\| (\\d+), [^|]+\\| \`web/assets/so/${G.fitxer}\\.mp3\``))[1];
    const o = opcions.find((x) => x.n === n);
    assert.ok(Math.abs(G.volta * 44100 - o.mostres) < 0.01, `${nom}: la volta`);
    const [titol, autor, llicencia] = o.de.replace(/ \((opengameart|incompetech)[^)]*\)/, '').split(' · ');
    for (const x of [titol, autor, llicencia]) assert.ok(llegeix('CREDITS.md').includes(x), `CREDITS.md: ${x}`);
    assert.ok(dits.get(titol)?.includes(autor) && dits.get(titol).includes(llicencia), `als crèdits del joc: ${titol}`);
  }
  // L'aplicació ha de saber servir-les
  assert.ok(llegeix('android/src/app/rebot/joc/MainActivity.java').includes('TYPES.put("mp3", "audio/mpeg")'));
  // Contra el cap final, el Pantà té la seva
  assert.ok(MUSICA.gravada('pantà', 0) && !MUSICA.gravada('pantà', true) && MUSICA.gravada('far', 2) && !MUSICA.gravada('brasa', 0));
});

test('les partitures quadren: cada compàs té els trossos que toquen, cada instrument existeix i cap nota se surt del seu registre', () => {
  for (const [nom, T] of Object.entries(MUSICA.TEMES)) {
    assert.ok(T.acords.every((a) => a.length === 3), `${nom}: acords`);
    for (const c of T.capes) {
      const F = MUSICA.FONTS[c.i];
      assert.ok(F, `${nom}: ${c.i}`);
      if (c.fons) continue;
      assert.ok(MUSICA.COMPASSOS % c.p.length === 0, `${nom} · ${c.i}: ${c.p.length} compassos`);
      for (let k = 0; k < c.p.length; k++) {
        const { N, passos } = MUSICA.llegeix(c, k, T.n);
        assert.equal(passos, T.n, `${nom} · ${c.i}, compàs ${k + 1}: «${c.p[k]}»`);
        for (const [s, x, dur] of N) assert.ok(Number.isFinite(x) && dur > 0 && s + dur <= T.n, `${nom} · ${c.i}, compàs ${k + 1}, tros ${s}`);
      }
    }
    // Les mostres es toquen més de pressa o més a poc a poc per fer les notes del costat: massa lluny, l'instrument ja no se li assembla
    for (const c of T.capes) {
      if (c.fons || c.puja === undefined) continue;
      const L = MUSICA.FONTS[c.i].notes;
      for (const t of c.p) for (const x of t.split(/\s+/)) if (x !== '.') assert.ok(Math.min(...L.map((m) => Math.abs(m - (T.tonic + c.puja + +x)))) <= 9, `${nom} · ${c.i}: ${T.tonic + c.puja + +x}`);
    }
  }
});

test('els instruments sonen: cada mostra té el mateix pic, comença i acaba en silenci i no pesa massa', () => {
  const vistes = new Map();
  for (const nom of Object.keys(MUSICA.TEMES)) for (const [i, m] of MUSICA.calenPer(nom)) vistes.set(`${i}:${m}`, [i, m]);
  let trossos = 0;
  for (const [clau, [i, m]] of vistes) {
    const d = MUSICA.mostra(i, m);
    trossos += d.length;
    let pic = 0;
    for (const x of d) pic = Math.max(pic, Math.abs(x));
    assert.ok(Math.abs(pic - 0.9) < 0.02, `${clau}: pic ${pic}`);
    assert.ok(Math.abs(d[0]) < 0.12 && Math.abs(d.at(-1)) < 0.002, `${clau}: fa clic`);
  }
  assert.ok(trossos * 4 < 26e6, `${(trossos * 4e-6).toFixed(1)} MB`);
});

// ---------- Idiomes i accessibilitat ----------
import fs from 'node:fs';
import * as I18N from '../web/js/i18n.js';
import { TEXTS } from '../web/js/lang.js';
import { ALL as TAULES } from '../web/js/taules.js';
import { ACC, setAcc } from '../web/js/acces.js';

test('tots els textos del joc tenen castellà, anglès i coreà, amb els mateixos forats i les mateixes xifres', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  const digits = (s) => (s.replace(/[.,]/g, '').match(/\d+/g) || []).sort().join();
  for (const [ca, t] of Object.entries(TEXTS)) {
    assert.equal(t.length, 3, ca);
    assert.ok(!/[À-ÖØ-öø-ÿ]/.test(t[2]) && (/[가-힣]/.test(t[2]) || !/[a-z]{3}/i.test(t[1].replace(/\{\w+\}/g, '')) || t[1] === t[2]), `sense coreà: ${ca} → ${t[2]}`);
    for (const x of t) {
      assert.ok(x && x.trim(), `buit: ${ca}`);
      assert.equal(holes(x), holes(ca), `forats: ${ca} → ${x}`);
      // En coreà, els mesos i els minuts van amb xifra encara que aquí s'escriguin amb lletres
      if (x !== t[2] || !(/^\d+월$/.test(x) || /minut/i.test(ca))) assert.equal(digits(x), digits(ca), `xifres: ${ca} → ${x}`);
      assert.deepEqual([/^\s/.test(x), /\s$/.test(x)], [/^\s/.test(ca), /\s$/.test(ca)], `espais a les vores: «${ca}» → «${x}»`);
    }
  }
  // El codi: tot el que passa per T('…') o tr('…')
  for (const f of ['ui', 'main', 'render', 'run', 'fx']) {
    const src = fs.readFileSync(new URL(`../web/js/${f}.js`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/\b(?:T|tr)\(\s*'((?:[^'\\]|\\.)*)'/g)) assert.ok(TEXTS[m[1]], `sense traducció a ${f}.js: ${m[1]}`);
  }
});

test('les taules es tradueixen al seu lloc i tornen al català sense perdre res', () => {
  I18N.tables(...TAULES);
  const abans = JSON.stringify(TAULES);
  const ids = () => {
    const L = [];
    JSON.stringify(TAULES, (_, v) => (typeof v === 'string' && /^[a-z0-9_]+$/.test(v) && L.push(v), v));
    return L.join();
  };
  const idsAbans = ids();
  for (const l of ['es', 'en', 'ko']) {
    I18N.setLang(l);
    assert.deepEqual(I18N.missing(), [], `textos de les taules sense traducció (${l})`);
    assert.notEqual(JSON.stringify(TAULES), abans);
    assert.deepEqual(ids(), idsAbans, l); // els identificadors no es toquen: el cofre «or» no pot passar a dir-se «oro»
  }
  assert.ok(/[가-힣]/.test(HEROES.fanaler.name) && I18N.num(2000) === '2,000');
  I18N.setLang('en');
  assert.equal(HEROES.fanaler.name, 'Lamplighter');
  assert.equal(I18N.T('Nivell {n}', { n: 3 }), 'Level 3');
  assert.equal(I18N.num(2000), '2,000');
  I18N.setLang('ca');
  assert.equal(JSON.stringify(TAULES), abans);
  assert.equal(I18N.num(1.5), '1,5');
  assert.equal(I18N.num(1234567), '1.234.567');
});

test('l’idioma surt dels del telèfon: el primer que hi hagi i, si no, anglès, que és el principal', () => {
  assert.deepEqual(I18N.LANGS.map(([c]) => c), ['en', 'es', 'ca', 'ko']);
  assert.equal(I18N.pick(['ko-KR', 'en']), 'ko');
  assert.equal(I18N.setLang('xx'), 'en');
  I18N.setLang('ca');
  assert.equal(I18N.pick(['ca-ES', 'es']), 'ca');
  assert.equal(I18N.pick(['es-MX']), 'es');
  assert.equal(I18N.pick(['fr-FR', 'es-ES']), 'es');
  assert.equal(I18N.pick(['gl-ES']), 'es');
  assert.equal(I18N.pick(['de-DE']), 'en');
  assert.equal(I18N.pick([]), 'en');
});

test('el coreà: les partícules segueixen la paraula que omple el forat, i la lletra té totes les que surten als textos', () => {
  const P = (a) => a.map((x) => I18N.particules(x));
  assert.deepEqual(P(['사신을(를)', '기사을(를)', '사신이(가)', '기사이(가)', '«유물»은(는)', '검과(와)', '검(으)로', '활(으)로', '숲(으)로', '3이(가)', '2을(를)', '10(으)로']),
    ['사신을', '기사를', '사신이', '기사가', '«유물»은', '검과', '검으로', '활로', '숲으로', '3이', '2를', '10으로']);
  // Les dues formes només van just després d'un forat: enlloc més no se sabria quina toca
  for (const [ca, t] of Object.entries(TEXTS)) assert.ok(!/(^|[^}”’»)\s])(을\(를\)|이\(가\)|은\(는\)|과\(와\)|\(으\)로)/.test(t[2]), `${ca} → ${t[2]}`);
  I18N.setLang('ko');
  for (const [ca, t] of Object.entries(TEXTS)) {
    const k = Object.fromEntries((ca.match(/\{\w+\}/g) || []).map((x) => [x.slice(1, -1), '검']));
    assert.ok(!/을\(를\)|이\(가\)|은\(는\)|과\(와\)|\(으\)로/.test(I18N.T(ca, k)), t[2]);
  }
  I18N.setLang('ca');
});

test('accessibilitat: el mode per a daltònics no parla de vermell ni de verd, i els ajustos es desen nets', () => {
  setAcc({ daltonic: true, text: 2, calma: true });
  for (const l of ['ca', 'es', 'en', 'ko']) {
    I18N.setLang(l);
    assert.ok(!/vermell|rojo|\bred\b|빨간|붉은/i.test(RUN.TUTOR[1].sub), RUN.TUTOR[1].sub);
    assert.ok(!/verd|green|초록|녹색/i.test(JSON.stringify(CODEX.BESTIARI)), l);
    for (const k of ['El vermell és on picaran: no hi acabis', 'T’han tocat: acaba el llançament fora del vermell']) assert.ok(!/vermell|rojo|\bred\b|빨간|붉은/i.test(I18N.tr(k)), I18N.tr(k));
  }
  I18N.setLang('ca');
  assert.equal(ACC.shake, 0);
  assert.ok(ACC.text > 1.2);
  setAcc({});
  assert.equal(RUN.TUTOR[1].sub, 'El vermell és on picaran');
  assert.ok(ACC.text === 1 && ACC.shake === 1);
  const o = META.normalize({ v: 1, opts: { idioma: 'xx', text: 9, daltonic: 'sí', calma: true, so: false } }).opts;
  assert.deepEqual([o.idioma, o.text, o.daltonic, o.calma, o.so], [null, 0, false, true, false]);
  assert.equal(META.normalize({ v: 1, opts: { idioma: 'en', text: 2 } }).opts.idioma, 'en');
});

// ---------- Dificultat ----------

test('com més avall, més fort piquen: al Pantà i a la Brasa els grossos i els campions, i a la Geoda tothom', () => {
  const dmg = (zone, kind, o) => {
    const run = RUN.newRun(21, 'fanaler');
    run.zone = zone;
    run.step = kind === 'cap' ? RUN.ZONE_LEN - 1 : 2;
    const s = createRoom(RUN.enterRoom(run, kind, o).spec);
    const out = [];
    for (let t = 0; t < 6 && s.phase === 'aim'; t++) {
      for (const e of s.enemies) if (e.alive && e.intent.dmg) out.push([!!(ENEMIES[e.type].elite || e.trait), e.intent.dmg]);
      s.hero.hp = s.hero.maxHp = 60;
      launch(s, 1 + t, 0.4);
      settle(s);
    }
    assert.ok(out.length, `zona ${zone}: ningú no ataca`);
    return out;
  };
  const rats = { pool: [['rata', 1, 0]], count: 4 };
  assert.ok(dmg(0, 'combat', { ...rats, champ: 'rapid' }).every(([, d]) => d === 1));
  assert.ok(dmg(1, 'combat', { ...rats, champ: 'rapid' }).every(([big, d]) => d === (big ? 2 : 1)));
  assert.ok(dmg(1, 'cap').every(([big, d]) => !big || d >= 2));
  assert.ok(dmg(2, 'cap').every(([big, d]) => !big || d >= 2));
  assert.ok(dmg(3, 'combat', rats).every(([, d]) => d >= 2));
  // La zona que pica més fort que l'anterior ho diu en entrar-hi
  RUN.ZONES.forEach((z, i) => {
    const p = RUN.ZONES[i - 1];
    assert.equal(!!z.warn, !!p && (z.hit.all > p.hit.all || z.hit.big > p.hit.big), z.id);
  });
});

test('als caps, tret del primer i de l’amagat, els arriben reforços cada quatre torns, sense or i sense passar del límit', () => {
  const enter = (zone, o = {}) => {
    const run = RUN.newRun(5, 'fanaler', {}, o.level || 0);
    run.zone = zone;
    run.step = RUN.ZONE_LEN - 1;
    return createRoom(RUN.enterRoom(run, o.kind || 'cap').spec);
  };
  assert.equal(enter(0).call, null);
  assert.equal(enter(3, { kind: 'fons', level: RUN.MAX_LEVEL }).call, null);
  const s = enter(3);
  assert.deepEqual(s.call, { every: RUN.RULES.call.every, max: RUN.RULES.call.max, what: 'reflex' });
  for (const e of s.enemies) if (!e.boss) e.alive = false;
  let more = 0;
  for (let t = 0; t < 16 && s.phase === 'aim'; t++) {
    s.hero.hp = s.hero.maxHp = 90;
    const boss = s.enemies.find((e) => e.boss);
    boss.hp = boss.maxHp = 1e6; // que no canviï de fase
    const n0 = s.enemies.length;
    launch(s, 0.3 + t, 0.3);
    settle(s);
    const alive = s.enemies.filter((e) => e.alive).length;
    const fresh = s.enemies.slice(n0);
    if (fresh.length) {
      assert.equal((s.turn - 1) % s.call.every, 0);
      assert.ok(alive <= s.call.max && fresh.every((e) => e.poor && e.type === 'reflex'));
      more += fresh.length;
    }
  }
  assert.ok(more >= 2, `${more} reforços`);
});

test('agafar una relíquia dues vegades la puja a nivell 2, i dues de nivell 2 que lliguen es fonen', () => {
  const run = RUN.newRun({ seed: 4 });
  run.relics = [];
  RUN.addRelic(run, 'pedra');
  assert.deepEqual(run.relics, ['pedra']);
  assert.equal(RUN.modsOf(run).atk, 3);
  RUN.addRelic(run, 'corona');
  RUN.addRelic(run, 'pedra');
  assert.deepEqual(run.relics, ['pedra+', 'corona'], 'el nivell 2 ocupa el mateix lloc');
  assert.equal(RUN.modsOf(run).atk, 6 + 2, 'el nivell 2 substitueix el nivell 1');
  assert.equal(RUN.addRelic(run, 'pedra').got, null, 'del nivell 2 no passa');
  assert.equal(RUN.addRelic(run, 'corona').got, null, 'les llegendàries no pugen');
  RUN.addRelic(run, 'tall');
  assert.equal(RUN.addRelic(run, 'tall+').fused.id, 'fil');
  assert.deepEqual(run.relics, ['corona', 'fil']);
  assert.equal(RUN.modsOf(run).first, 4);
  // Les que ha gastat la fusió no tornen a sortir
  for (let i = 0; i < 40; i++) for (const r of RUN.offer(run, 3, 1)) assert.ok(!['pedra', 'tall', 'pedra+', 'tall+', 'fil', 'corona'].includes(r.id), r.id);
});

test('totes les fusions lliguen dues relíquies que pugen de nivell, i són millors que les dues juntes', () => {
  assert.ok(FUSIONS.length >= 12);
  const parts = FUSIONS.flatMap((f) => f.from);
  assert.equal(new Set(parts).size, parts.length, 'una relíquia només es fon d’una manera');
  for (const f of FUSIONS) {
    assert.ok(hasIcon(f.id) && f.name && f.desc);
    const two = computeMods(f.from.map((id) => `${id}+`));
    const one = computeMods([f.id]);
    let better = 0;
    for (const k in one) {
      if (one[k] === two[k]) continue;
      const less = k === 'decel' || k === 'price' || k === 'comet' || k === 'vamp';
      assert.ok(less ? one[k] < two[k] : one[k] > two[k], `${f.id}: ${k} passa de ${two[k]} a ${one[k]}`);
      better++;
    }
    assert.ok(better >= 1, `${f.id} no millora res`);
  }
  for (const r of RELICS) assert.equal(!!RELIC[`${r.id}+`], !r.curse && r.rar < 4, r.id);
});

test('les ofertes deixen pujar sovint una relíquia que ja es porta', () => {
  const run = RUN.newRun({ seed: 9 });
  run.relics = ['molla', 'baldufa+', 'eco'];
  let ups = 0;
  for (let i = 0; i < 400; i++) {
    const o = RUN.offer(run, 3, 0);
    assert.equal(new Set(o.map((r) => r.base || r.id)).size, 3, 'no es repeteixen');
    for (const r of o) assert.ok(!['molla', 'baldufa', 'baldufa+', 'eco'].includes(r.id));
    if (o.some((r) => r.id === 'molla+')) ups++;
  }
  assert.ok(ups > 280 && ups < 360, `${ups} de 400`);
});

test('els orbes piquen qui és a prop quan l’heroi s’atura, i després del torn dels enemics', () => {
  const s = room({ start: [80, 200], mods: computeMods(['orbes']), enemies: [{ type: 'banyut', x: 80, y: 160 }, { type: 'banyut', x: 80, y: 40 }] });
  const [near, far] = s.enemies;
  const h0 = near.hp;
  shoot(s, Math.PI / 2, 0.05);
  assert.ok(near.hp <= h0 - 7, 'pica qui és a prop');
  assert.ok(s.events.some((e) => e.t === 'orbs') || near.hp < h0);
  assert.equal(far.hp, far.maxHp, 'no arriba a qui és lluny');
});

// ---------- Trobades pel camí ----------
// Baixa triant portes a l'atzar i torna, per a cada zona, les sales on s'ha ofert una trobada
const roam = (seed, take = false) => {
  const run = RUN.newRun(seed);
  const found = [];
  let kind = 'combat';
  for (let i = 0; i < 40; i++) {
    const r = RUN.enterRoom(run, kind);
    if (kind === 'trobada') found[run.zone].who = r.who;
    if (r.last) break;
    const doors = r.spec.doors.map((d) => d.kind);
    assert.equal(new Set(doors).size, doors.length, `portes repetides: ${doors}`);
    if (doors.includes('trobada')) {
      assert.ok(!found[run.zone], `dues trobades a la zona ${run.zone + 1} (llavor ${seed})`);
      found[run.zone] = { step: run.step + 1, len: RUN.lenOf(run), doors };
    }
    const rest = doors.filter((k) => k !== 'trobada');
    kind = take && doors.includes('trobada') ? 'trobada' : rest[(seed + i) % rest.length];
  }
  return { run, found };
};

test('a cada zona hi ha una porta amb algú que proposa un tracte, i només una', () => {
  const at = {};
  for (let seed = 1; seed <= 150; seed++) {
    const { found, run } = roam(seed);
    for (let z = 0; z < 3; z++) {
      const f = found[z];
      assert.ok(f, `zona ${z + 1}, llavor ${seed}: no s’hi troba ningú`);
      assert.ok(f.step >= (z ? 2 : 3) && f.step <= f.len - 2, `surt a la sala ${f.step} de ${f.len}`);
      assert.ok(f.doors.length >= 2 && f.doors.length <= 3 && f.doors.some((k) => k !== 'trobada'));
      if (!z) at[f.step] = (at[f.step] || 0) + 1;
    }
    assert.ok(run.zone >= 2);
  }
  // No surt sempre al mateix lloc
  assert.ok(Object.keys(at).length >= 2 && Math.max(...Object.values(at)) < 120, JSON.stringify(at));
});

test('no es repeteix ningú fins que els has vist tots, i la Fornal només hi és si té feina', () => {
  const who = {};
  for (let seed = 1; seed <= 200; seed++) {
    const { found } = roam(seed, true);
    const list = found.filter(Boolean).map((f) => f.who);
    assert.equal(list.length >= 3, true, `llavor ${seed}: ${list}`);
    for (const id of list) who[id] = (who[id] || 0) + 1;
    // Sense relíquies la Fornal no hi és: es poden repetir els altres dos, però mai seguits
    for (let i = 1; i < list.length; i++) assert.notEqual(list[i], list[i - 1], `llavor ${seed}: ${list}`);
  }
  assert.ok(!who.fornal && who.erico > 100 && who.casera > 100, JSON.stringify(who));
  const run = RUN.newRun(9);
  RUN.addRelic(run, 'pedra');
  const seen = [];
  for (let i = 0; i < 6; i++) seen.push(RUN.enterRoom(run, 'trobada').who);
  assert.equal(new Set(seen.slice(0, 3)).size, 3, String(seen));
  assert.equal(new Set(seen.slice(3)).size, 3, String(seen));
  // La sala: la persona, els seus trastos i cap enemic
  const { spec, who: id } = RUN.enterRoom(run, 'trobada', { who: 'casera' });
  assert.equal(id, 'casera');
  assert.ok(!spec.enemies.length && spec.props.some((p) => p.type === 'casera') && spec.props.some((p) => p.type === 'llit'));
  assert.equal(createRoom(spec).cleared, true);
  for (const k in RUN.TROBADES) assert.ok(SPRITES[k] && PROPS[k].use === 'trobada', k);
});

test('els tractes fan el que diuen i costen el que diuen', () => {
  const run = RUN.newRun(4);
  run.gold = 60;
  const by = (who) => Object.fromEntries(RUN.dealsOf(run, who).map((d) => [d.id, d]));
  // La Dispesera: de franc, però sense or; un llit; i una cambra que dona un cor més
  let c = by('casera');
  assert.deepEqual(Object.keys(c), ['palla', 'llit', 'cambra']);
  assert.ok(!c.palla.price && c.llit.price < c.cambra.price);
  const poor = { ...run, gold: c.llit.price - 1 };
  assert.ok(RUN.canDeal(poor, c.palla) && !RUN.canDeal(poor, c.llit));
  const max = RUN.maxHpOf(run);
  assert.equal(RUN.strike(run, c.llit).heal, 4);
  assert.equal(run.gold, 60 - c.llit.price);
  run.gold = 60;
  assert.ok(RUN.strike(run, c.cambra).heal > max);
  assert.equal(RUN.maxHpOf(run), max + 2);
  run.gold = 60;
  RUN.strike(run, c.palla);
  assert.equal(run.gold, 0);
  // Més avall, més car
  run.zone = 2;
  assert.ok(by('casera').cambra.price > c.cambra.price);
  run.zone = 0;
  // L'Eriçó: dues armes i una tassa de te, tot de franc; mai la que ja portes
  for (let i = 0; i < 30; i++) {
    run.rooms = i;
    const e = RUN.dealsOf(run, 'erico');
    assert.equal(e.filter((d) => d.arma).length, 2);
    assert.equal(new Set(e.map((d) => d.id)).size, 3);
    assert.ok(e.every((d) => !d.price && d.id !== (run.arma || {}).id));
    if (i === 15) RUN.strike(run, e[0]);
  }
  // Cada tracte queda apuntat, per al còdex
  assert.deepEqual(run.tractes, { casera: 3, erico: 1 });
  // La Fornal: puja de nivell i fon, encara que les dues meitats no siguin de nivell 2
  run.arma = null;
  run.gold = 200;
  const f = FUSIONS[0];
  const [a, b] = f.from;
  RUN.addRelic(run, a);
  RUN.addRelic(run, b);
  RUN.addRelic(run, 'cor');
  const list = RUN.dealsOf(run, 'fornal');
  const fuse = list.find((d) => d.fuse);
  assert.ok(fuse && fuse.into === f.id && list.length === 3 && list[0] === fuse, JSON.stringify(list));
  const up = list.find((d) => d.up === a || d.up === b);
  assert.ok(up && up.price < fuse.price);
  const out = RUN.strike(run, fuse);
  assert.equal(out.fused.id, f.id);
  assert.ok(run.relics.includes(f.id) && !run.relics.includes(a) && !run.relics.includes(b));
  // La relíquia que s'ha fos ja no es pot pujar
  assert.ok(RUN.lostDeal(run, up) && !RUN.canDeal(run, up));
  const lone = RUN.dealsOf(run, 'fornal').find((d) => d.up);
  assert.ok(RUN.canDeal(run, lone));
  RUN.strike(run, lone);
  assert.ok(run.relics.includes(`${lone.up}+`));
});

test('les armes de l’Eriçó: cada una fa el que diu, duren quatre combats i es desen', () => {
  const run = RUN.newRun(6);
  const base = RUN.modsOf(run);
  const mods = (id) => RUN.modsOf({ ...run, arma: { id, left: 1 } });
  assert.ok(Math.abs(mods('espasa').atkMul / base.atkMul - 1.6) < 1e-9);
  assert.ok(mods('fletxa').pierce >= 99);
  assert.ok(Math.abs(mods('daga').execute - base.execute - 0.5) < 1e-9);
  assert.ok(Math.abs(mods('maca').bonk / base.bonk - 4) < 1e-9 && mods('maca').knock > base.knock);
  for (const id of RUN.ARMA_IDS) assert.ok(hasIcon(`a_${id}`) && RUN.ARMES[id].desc.length <= 110, id);
  RUN.strike(run, { id: 'maca', arma: 'maca', who: 'erico' });
  assert.equal(run.arma.left, RUN.RULES.arma);
  // Les sales tranquil·les no la gasten
  for (const k of ['cofre', 'botiga', 'font', 'trobada']) assert.equal(RUN.wearArma(run, k), null);
  assert.equal(run.arma.left, RUN.RULES.arma);
  for (let i = 1; i < RUN.RULES.arma; i++) assert.equal(RUN.wearArma(run, i % 2 ? 'combat' : 'elite'), null);
  assert.equal(run.arma.left, 1);
  const saved = JSON.parse(JSON.stringify(run));
  assert.equal(RUN.validRun(saved, 'combat'), true);
  assert.equal(RUN.validRun({ ...saved, arma: { id: 'sabre', left: 1 } }, 'combat'), false);
  assert.equal(RUN.wearArma(run, 'cap').name, RUN.ARMES.maca.name);
  assert.equal(run.arma, null);
  // A mitja sala, el mal ja hi compta: el mateix cop, un 60 % més fort
  const hit = (arma) => {
    const s = room({ start: [89, 250], enemies: [{ type: 'ull', x: 89, y: 120, hp: 900 }], mods: arma ? mods(arma) : base });
    shoot(s, UP, 1);
    return s.events.find((e) => e.t === 'hit').dmg;
  };
  assert.ok(Math.abs(hit('espasa') / hit() - 1.6) < 0.08, `${hit('espasa')} contra ${hit()}`);
});

test('la guia de punteria ensenya tots els enemics que travessaràs, i el mal de cada un', () => {
  const list = () => [{ type: 'ull', x: 89, y: 200, hp: 900 }, { type: 'ull', x: 89, y: 160, hp: 900 }, { type: 'ull', x: 89, y: 120, hp: 900 }];
  const real = (s) => {
    launch(s, UP, 1);
    for (let i = 0; i < 4000 && s.phase === 'flight' && !s.events.some((e) => e.t === 'bounce'); i++) step(s, DT);
    return s.events.filter((e) => e.t === 'hit').map((e) => [e.id, e.dmg]);
  };
  for (const [pierce, want] of [[0, 1], [1, 2], [2, 3], [99, 3]]) {
    const s = room({ start: [89, 250], enemies: list(), mods: { ...BASE_MODS, pierce } });
    const pv = preview(s, UP, 1);
    const seen = [...pv.thru, ...(pv.hit ? [pv.hit] : [])].map((h) => [h.id, h.dmg]);
    assert.equal(seen.length, want, `amb ${pierce}: ${JSON.stringify(seen)}`);
    assert.equal(pv.thru.length, Math.min(pierce, 3));
    // I és el que passa de debò
    assert.deepEqual(real(s).slice(0, want), seen, `amb ${pierce}`);
  }
  // Els que mor no gasten: amb un de sol, travessa el fluix i encara el següent
  const s = room({ start: [89, 250], enemies: [{ type: 'ull', x: 89, y: 200, hp: 1 }, { type: 'ull', x: 89, y: 160, hp: 900 }, { type: 'ull', x: 89, y: 120, hp: 900 }], mods: { ...BASE_MODS, pierce: 1 } });
  const pv = preview(s, UP, 1);
  assert.deepEqual(pv.thru.map((h) => h.kill), [true, false]);
  assert.equal(pv.hit.id, s.enemies[2].id);
});

test('la gent del camí surt al còdex quan hi has fet un tracte, i amb tots hi ha una fita', () => {
  const save = META.newSave();
  assert.equal(CODEX.seenFolk(save), 0);
  assert.deepEqual(CODEX.GENT.map((g) => g[0]).sort(), Object.keys(RUN.TROBADES).sort());
  for (const [, text] of CODEX.GENT) assert.ok(text.length < 110, text);
  const run = RUN.newRun(3);
  run.gold = 500;
  RUN.addRelic(run, 'pedra');
  for (const who of ['erico', 'casera', 'casera']) RUN.strike(run, RUN.dealsOf(run, who)[1]);
  META.bankRun(save, run, 0);
  assert.deepEqual(save.dex.g, { erico: 1, casera: 2 });
  const fita = CODEX.FITES.find((f) => f.id === 'gent');
  assert.equal(fita.of(save), 2);
  assert.equal(fita.goal, 3);
  const more = RUN.newRun(4);
  more.gold = 500;
  RUN.addRelic(more, 'pedra');
  RUN.strike(more, RUN.dealsOf(more, 'fornal')[0]);
  META.bankRun(save, more, 0);
  assert.equal(fita.of(save), 3);
  // El desat es repara: només queda la gent que el joc coneix
  const fixed = META.normalize({ ...JSON.parse(JSON.stringify(save)), dex: { ...save.dex, g: { erico: 2, bruixa: 4, casera: -1 } } });
  assert.deepEqual(fixed.dex.g, { erico: 2 });
});

test('cada personatge té dibuixada la postura del que està a punt de fer', () => {
  const falten = [];
  const cal = (nom) => nom in TAULA || falten.push(nom);
  // Els que ja canvien de dibuix quan es posen a punt (punxes fora, el cucut que surt, l'astre que obre els ulls) no en necessiten cap altra
  const apunt = (d) => d.spiky || d.out;
  for (const d of Object.values(ENEMIES)) {
    if (!apunt(d)) cal(`${d.sprite}_a`);
    if (d.lit) cal(`${d.lit}_a`);
    const dos = d.phase2;
    if (dos && !apunt({ ...d, ...dos })) cal(`${dos.sprite}_a`);
    if (dos && dos.lit) cal(`${dos.lit}_a`);
  }
  for (const h of Object.values(HEROES)) for (const nom of [`${h.sprite}_a`, `${h.sprite}_f`, `${h.sprite}_c`, `${h.sprite}_d`]) cal(nom);
  assert.deepEqual(falten, []);
});

// ---------- L'Eixam, el mode sense rebots ----------

// Els artefactes que s'obren jugant
const TANCATS = Object.keys(ED.ARTEFACTES).filter((id) => ED.ARTEFACTES[id].tancat);

// Una nit sense ningú, per mirar una sola cosa
const nit = (o = {}, arts = []) => {
  const s = EIX.create({ seed: 5, hero: 'fanaler', first: null, ...o });
  s.foes.length = 0;
  s.clock.spawn = -1e9;
  s.clock.flock = 1e9;
  s.clock.elite = 1e9;
  s.clock.terra = 1e9; // ni que s'obri la terra perquè l'heroi està quiet
  // Ni cap lloc del camp, ni cap monstre tranquil, ni res que caigui dels enemics
  s.tranq.t = 1e9;
  s.indrets.cau.t = 1e9;
  for (const k in s.indrets.cues) s.indrets.cues[k].t = 1e9;
  for (const [id, lvl] of arts) for (let i = 0; i < lvl; i++) EIX.take(s, { id });
  return s;
};
const gent = (s, type, x, y, o = {}) => {
  // El director no treu ningú: s'hi posen a mà, amb la forma que tenen els de debò
  const mostra = EIX.create({ seed: 9 }).foes[0];
  const d = ED.FOES[type];
  const e = { ...mostra, id: s.ids++, type, x, y, r: d.r, mass: d.mass, hp: d.hp, maxHp: d.hp, hpk: 1, xp: d.xp, boss: !!d.cap, tick: mostra.tick.slice(), cd: 1e9, ...o };
  s.foes.push(e);
  return e;
};
const passa = (s, t, inp = { x: 0, y: 0 }) => {
  for (let i = 0; i < Math.round(t * 60); i++) EIX.step(s, inp);
  return s;
};
// Una cosa del camp posada a mà, i cap altra
const cosaA = (s, nom, x, y) => {
  const c = CAMP.COSES[nom];
  const cx = x + (c.dx || 0);
  const o = { id: `p${s.coses.length}`, nom, x, y, m: false, a: c.a, r: c.r, cx, cy: y + (c.dy || 0), x0: cx - c.a - c.r, x1: cx + c.a + c.r };
  s.coses.push(o);
  return o;
};
// Tots els que cauen hi deixen la seva cuca de llum, també els petits
const totesLesCuques = (s) => Object.assign(s, { rnd: Object.assign(() => 0, s.rnd) });
const camp = (o, arts) => {
  const s = nit(o, arts);
  s.coses = [];
  s.jars = [];
  s.lamps.length = 0;
  return s;
};
// Porta n vegades una troballa
const porta = (s, id, n = 1) => {
  for (let i = 0; i < n; i++) EIX.troba(s, id);
  return s;
};
// Posa el rellotge al començament de l'etapa n del mapa, i fa venir el cap final ara mateix
const etapaA = (s, n) => EIX.posaHora(s, (n / 6) * ED.VIATGE.dura + 0.01);
const capA = (s) => {
  EIX.posaHora(s, ED.VIATGE.dura);
  Object.assign(s.clock, { ve: true, boss: 0.01, espera: 99 }); // sense esperar que el camp sigui buit
};
// Amb el cap ja al camp, els pocs que l'acompanyen se'n van: queden ell i l'heroi
const aSoles = (s) => {
  s.foes = s.foes.filter((e) => e.boss);
};
// Deixa que el cap entri del tot. Els pocs que l'acompanyen surten quan ha acabat: també se'n van
const entrat = (s) => {
  const L = mira(s, ED.ENTRADA[s.boss.type].T + 0.05);
  aSoles(s);
  return L;
};
// Tomba un cap final d'un cop: cap cop, per fort que sigui, no li estalvia el canvi de mitja vida
const venc = (s, e) => {
  e.hp = 1;
  EIX.fereix(s, e, 1e9, { by: 'prova' });
};
const esdev = (s, t) => s.events.filter((e) => e.t === t);
// Fa venir els forts de la fila n del calendari del mapa (VIATGE.forts.dia) i torna els seus avisos
const vindran = (s, n) => {
  EIX.posaHora(s, ED.dia(s)[n][0] - 0.05);
  return mira(s, 0.1).filter((e) => e.t === 'elit');
};
// Passa el temps i torna el que ha passat en aquesta estona
const mira = (s, t, inp = { x: 0, y: 0 }) => {
  s.events.length = 0;
  for (let i = 0; i < Math.round(t * 60); i++) EIX.step(s, inp);
  return s.events.splice(0);
};

test('l’Eixam: cada artefacte té tres nivells, cada recepta té les seves dues peces i tot té dibuix', () => {
  const usats = {};
  for (const [id, a] of Object.entries(ED.ARTEFACTES)) {
    assert.ok(a.name && a.desc.endsWith('.') && a.up.length === 2 && a.up.every((t) => t.endsWith('.')), id);
    assert.ok(hasIcon(id), `icona ${id}`);
    assert.ok(a.tal ? a.st || a.q : a.q, id);
    for (const v of Object.values(a.q || a.st)) assert.ok(v > 0 || v.length === 3, id);
  }
  for (const [id, f] of Object.entries(ED.RECEPTES)) {
    assert.ok(f.name && f.desc.endsWith('.') && hasIcon(id), id);
    for (const p of f.from) {
      assert.ok(ED.ARTEFACTES[p], `${id}: ${p}`);
      assert.ok(!usats[p], `${p} és en dues receptes`);
      usats[p] = id;
    }
    assert.equal(ED.recepta(f.from[0], f.from[1]), id);
    assert.equal(ED.recepta(f.from[1], f.from[0]), id);
    // Cap recepta és de dos talismans que no ataquin: totes fan alguna cosa que es veu
    assert.ok(f.q && f.q.dmg > 0, id);
  }
  assert.equal(ED.recepta('orbes', 'tall'), null);
  for (const o of [...Object.values(ED.EXTRES), ...Object.values(ED.PREMIS), ...Object.values(ED.FETS)]) assert.ok(hasIcon(o.icon), o.name);
  for (const h of Object.keys(HEROES)) assert.ok(ED.ARTEFACTES[ED.INICI[h]] && !ED.ARTEFACTES[ED.INICI[h]].tal, `${h} comença amb una arma`);
  for (const [id, d] of Object.entries(ED.FOES)) {
    assert.ok(TAULA[d.sprite], id);
    if (d.ai && !d.cap) assert.ok(TAULA[d.fora || `${d.sprite}_a`], `${id} avisa amb la postura d’atac`);
  }
  assert.equal(ED.LLUM.length, ED.FANALS);
  // Hi ha els mapes i, a part, la masmorra dels safirs i l'Arena, que no són de cap viatge ni tenen cap final (tenen proves pròpies)
  assert.deepEqual(Object.keys(ED.NITS).sort(), [...ED.MAPES, ED.SALA.nit, ED.SORRA.nit].sort());
  // Un viatge: el Cementiri, dos dels d'entremig i un últim combat. La ruta de sempre és una de les que es poden fer
  assert.ok(ED.RUTA.length === ED.PASSOS && ED.PASSOS === 4 && ED.RUTA[0] === ED.PRIMER && ED.RUTA.at(-1) === ED.DARRER && ED.NITS[ED.DARRER].sol);
  assert.ok(ED.MITJOS.length >= ED.PASSOS - 2 && ED.RUTA.slice(1, -1).every((id) => ED.MITJOS.includes(id)), 'tres mapes i un últim combat');
  for (const k of ['graus', 'capgraus', 'vidacap', 'avis', 'cop', 'xp', 'llum', 'cura']) assert.equal(ED.VIATGE[k].length, ED.PASSOS, k);
  // Si en un mapa els cops fan més mal que a l'anterior, es diu
  ED.VIATGE.avis.forEach((a, i) => assert.ok(a ? ED.VIATGE.cop[i] > ED.VIATGE.cop[i - 1] && TEXTS[a] : i === 0, `mapa ${i + 1}: avís`));
  for (const [id, N] of Object.entries(ED.NITS)) {
    if (id === ED.SORRA.nit) continue; // qui hi surt no va per etapes
    assert.equal(N.etapes.length, N.sol ? 0 : 7, id); // una per cada sisena part del rellotge i la del cap final
    for (const e of N.etapes) for (const q in e.mix) assert.ok(ED.FOES[q] && !ED.FOES[q].cap && !ED.FOES[q].elit, `${id}: ${q}`);
    // La primera etapa només té l'enemic amb què es comença, que és el primer de totes les altres (el que surt quan d'un altre ja n'hi ha prou)
    for (const e of N.etapes) assert.equal(Object.keys(e.mix)[0], N.primers, id);
    assert.ok(SONS[N.musica], `${id}: música`);
    assert.ok(CAMP.LLOCS[id], `${id}: lloc`);
    if (id === ED.SALA.nit) {
      assert.ok(N.cap === null && !N.elits.length && ED.FOES[N.esbart] && ['name', 'desc', 'inici'].every((k) => TEXTS[N[k]]), id);
      continue;
    }
    assert.ok(ED.FOES[N.cap].cap && (N.sol || ED.FOES[N.esbart]), id);
    // Els enemics forts del mapa: el de sempre i el minicap
    if (!N.sol) assert.deepEqual(N.elits.map((t) => [ED.FOES[t].elit, !!ED.FOES[t].mini]), [[true, false], [true, true]], id);
    for (const k of ['name', 'desc', 'final', 've', 'el', 'a', N.sol ? 'inici' : 'tresor']) assert.ok(N[k] && TEXTS[N[k]], `${id}: ${k} sense traducció`);
    assert.ok(N.dur > 0 && (N.sol || N.durcap > 0), id);
  }
  for (let i = 1; i < ED.FANALS; i++) assert.ok(ED.LLUM[i] > ED.LLUM[i - 1]);
});

test('l’Eixam: els artefactes surten de l’heroi i no fan cap mal de seguir-lo; aturant-se, el molinet pica un cop tothom que hi ha a l’abast', () => {
  const s = nit({}, [['pedra', 1], ['cor', 1], ['mussol', 1]]);
  // Talismans: caminant entre enemics no en pica cap
  const a = gent(s, 'taut', 30, 12, { hp: 1e6, maxHp: 1e6, stun: 99 });
  passa(s, 0.5, { x: 1, y: 0 });
  assert.equal(a.hp, 1e6);
  assert.ok(s.slots.every((q) => q.x === s.hero.x && q.y === s.hero.y));
  passa(s, 1.4, { x: 1, y: 0 });
  const h = s.hero;
  const r = EIX.abastDe(s);
  assert.ok(h.x > 90 && r > 40 && r < 60, `abast de ${r}`);
  const volta = [0, 1, 2, 3, 4, 5].map((i) => gent(s, 'taut', h.x + Math.cos(i * 1.05) * (r - 6), h.y + Math.sin(i * 1.05) * (r - 6), { hp: 1e6, maxHp: 1e6, stun: 99, mass: 1e9 }));
  const lluny = gent(s, 'taut', h.x + r + 30, h.y, { hp: 1e6, maxHp: 1e6, stun: 99, mass: 1e9 });
  s.events.length = 0;
  passa(s, 1);
  assert.equal(s.events.filter((v) => v.t === 'fuetada').length, 1);
  const mal = volta.map((e) => 1e6 - e.hp);
  assert.ok(mal.every((m) => m > 0) && Math.max(...mal) < Math.min(...mal) * 1.02, `${mal}`); // tots el mateix (el Mussol hi afegeix una mica als de més lluny), i un sol cop
  assert.equal(lluny.hp, 1e6);
  assert.equal(s.whip, null);
  // Quiet no en fa cap més
  const abans = volta[0].hp;
  passa(s, 3);
  assert.equal(volta[0].hp, abans);
});

test('l’Eixam: el molinet pica més fort com més s’ha caminat, i no n’hi ha si no s’ha caminat prou', () => {
  const cop = (t) => {
    const s = nit({}, [['pedra', 1]]);
    passa(s, t, { x: 1, y: 0 });
    const e = gent(s, 'taut', s.hero.x + 24, s.hero.y, { hp: 1e6, maxHp: 1e6 });
    s.events.length = 0;
    passa(s, 0.4);
    return { mal: 1e6 - e.hp, fuet: s.events.some((v) => v.t === 'fuetada') };
  };
  const [poc, mig, molt] = [cop(0.3), cop(0.8), cop(2)];
  assert.equal(poc.fuet, false);
  assert.ok(mig.fuet && molt.fuet);
  assert.ok(molt.mal > mig.mal * 1.3, `${mig.mal} → ${molt.mal}`);
});

test('l’Eixam: les targetes no repeteixen, al començament donen armes i els artefactes pugen sense sostre', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = EIX.create({ seed, hero: 'roc' });
    const L = EIX.offers(s);
    assert.equal(new Set(L.map((o) => o.id)).size, 3);
    assert.ok(L.filter((o) => !ED.ARTEFACTES[o.id].tal).length >= 2, 'dues armes la primera vegada');
    for (let i = 0; i < 60; i++) {
      const O = EIX.offers(s);
      assert.equal(new Set(O.map((o) => o.id)).size, O.length);
      for (const o of O) {
        if (!o.lvl) continue;
        const a = s.slots.find((q) => q.ids.includes(o.id));
        // El que ja es porta puja un nivell; un de nou surt a nivell 1 i, si és raro o llegendari, a 2 o a 3
        assert.equal(PUJ.nivell(o), a ? PUJ.nivell(a) + 1 : [1, 1, 2, 3][o.rar], o.id);
        assert.ok(o.lvl <= EIX.MAX_LVL && (!o.mes || o.lvl === EIX.MAX_LVL));
      }
      s.pending = 1;
      EIX.take(s, O[i % 3]);
      assert.equal(s.pending, 0);
    }
    // No hi ha límit: se'n porten molts més de sis, i tot i així els que ja es portaven també han pujat
    assert.ok(s.slots.length > 9 && s.slots.filter((a) => a.lvl === EIX.MAX_LVL).length > 5, `${s.slots.length} artefactes`);
  }
  // Com més se'n porten, menys en surten de nous; i quan ja es porta tot, continuen sortint tres pujades
  const nous = (n) => {
    const s = nit({ seed: 4 }, Object.keys(ED.ARTEFACTES).filter((id) => !ED.ARTEFACTES[id].tancat).slice(0, n).map((id) => [id, 2]));
    let k = 0;
    for (let i = 0; i < 300; i++) k += EIX.offers(s).filter((o) => o.lvl === 1 || !s.slots.some((a) => a.ids.includes(o.id))).length;
    return k / 900;
  };
  const [tres, sis, dotze] = [nous(3), nous(6), nous(12)];
  assert.ok(tres > sis + 0.1 && sis > dotze + 0.05 && dotze > 0.15 && dotze < 0.4, `${tres} ${sis} ${dotze}`);
  const ple = nit({ oberts: TANCATS }, Object.keys(ED.ARTEFACTES).map((id) => [id, 3]));
  assert.equal(ple.slots.length, Object.keys(ED.ARTEFACTES).length);
  for (let i = 0; i < 40; i++) {
    const O = EIX.offers(ple);
    assert.ok(O.length === 3 && O.every((o) => o.mes));
    ple.pending = 1;
    EIX.take(ple, O[0]);
  }
  assert.equal(ple.slots.reduce((t, a) => t + (a.mes || 0), 0), 40);
  // Només quan ja es porta tot i no pot millorar més, s'omple amb el que sempre va bé
  for (const a of ple.slots) a.m = { [a.ids[0]]: Object.fromEntries(PUJ.MILLORES[a.ids[0]].k.map((k) => [k, 99])) };
  assert.deepEqual(EIX.offers(ple).map((o) => o.id), ['foc', 'cura', 'or']);
  ple.slots.pop();
  assert.equal(EIX.offers(ple)[0].lvl > 0, true, 'si encara en falta un, surt');
});

test('l’Eixam, les pujades: cada raresa surt el que toca, la sort la mou i els nivells rodons en porten una de bona', () => {
  const s = nit({ seed: 3 });
  const reparteix = (N = 20000) => {
    const n = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) n[PUJ.raresa(s, s.rnd)]++;
    return n.map((v) => v / N);
  };
  const tot = PUJ.PUJA.pes.reduce((a, b) => a + b, 0);
  // Al començament de tot, gairebé només en surten de comunes: les bones van arribant amb els nivells
  const inici = reparteix();
  assert.ok(inici[0] > 0.78 && inici[2] < 0.02 && inici[3] === 0, `al nivell 1: ${inici}`);
  s.level = Math.round(PUJ.PUJA.ple / 2);
  const mig = reparteix();
  s.level = PUJ.PUJA.ple;
  const net = reparteix();
  for (const i of [1, 2, 3]) assert.ok(inici[i] < mig[i] && mig[i] < net[i], `raresa ${i}: ${inici[i]}, ${mig[i]}, ${net[i]}`);
  net.forEach((p, i) => assert.ok(Math.abs(p - PUJ.PUJA.pes[i] / tot) < 0.015, `${i}: ${p}`));
  s.st.sort = 1;
  const sort = reparteix();
  assert.ok(sort[0] < net[0] - 0.08 && sort[3] > net[3] * 1.8, `${net} → ${sort}`);
  for (const min of [1, 2, 3]) for (let i = 0; i < 200; i++) assert.ok(PUJ.raresa(s, s.rnd, min) >= min);
  // Cada cinc nivells, com a mínim una de poc comuna; cada deu, una de rara
  for (let seed = 1; seed <= 60; seed++) for (const [nivell, min] of [[5, 1], [10, 2], [15, 1], [20, 2]]) {
    const p = nit({ seed });
    Object.assign(p, { level: nivell + 1, pending: 2 }); // en queden dues: aquesta és la del nivell rodó
    assert.ok(Math.max(...EIX.offers(p).map((o) => o.rar)) >= min, `nivell ${nivell}`);
  }
});

test('l’Eixam, les pujades: com més rara, més números i més grossos; i cap no passa del seu màxim', () => {
  const quants = (m) => Object.values(m).reduce((t, o) => t + Object.keys(o).length, 0);
  for (const id of [...Object.keys(ED.ARTEFACTES), ...Object.keys(ED.RECEPTES)]) {
    const M = PUJ.MILLORES[id];
    const d = ED.ARTEFACTES[id] || ED.RECEPTES[id];
    assert.ok(M && M.k.length, `${id}: no té res per millorar`);
    // Tot el que pot millorar hi és de debò
    for (const k of M.k) assert.ok(k[0] === '+' ? d.st && k.slice(1) in d.st : k === 'n' ? M.u : d.q && k in d.q, `${id}: ${k}`);
    const s = nit({ seed: 4 }, [[Object.keys(ED.ARTEFACTES).includes(id) ? id : 'tall', 3]]);
    if (ED.RECEPTES[id]) s.slots = [EIX.fusio(id)];
    EIX.refresca(s);
    const a = s.slots[0];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 25; i++) {
      const m = PUJ.millora({ ids: [id] }, r, s.rnd);
      const lliures = M.k.filter((k) => k !== 'n' || r >= (M.n ? M.n[2] || 0 : 2));
      assert.equal(quants(m), Math.min(PUJ.PUJA.n[r], lliures.length), `${id}, raresa ${r}: ${JSON.stringify(m)}`);
    }
    // Pujant sense parar, cada targeta canvia alguna cosa que es llegeix, i els números es queden en el seu lloc
    for (let i = 0; i < 90 && PUJ.potMillorar(a); i++) {
      const o = EIX.carta(s, id, i % 4);
      assert.ok(PUJ.canvis(s, a, o).length > 0, `${id}: una targeta que no canvia res`);
      assert.ok(PUJ.canvis(s, a, o).every((c) => (['cd', '+regen', '+loot'].includes(c.k) ? c.ara < c.abans : c.ara > c.abans)), `${id}: ${JSON.stringify(PUJ.canvis(s, a, o))}`);
      EIX.take(s, o);
      assert.equal(PUJ.nivell(a), 4 + i);
    }
    const q = s.q[id];
    if (q) for (const k in q) for (const v of [].concat(q[k])) assert.ok(Number.isFinite(v) && v >= 0, `${id}.${k} = ${v}`);
    if (q && q.cd !== undefined) assert.ok([].concat(q.cd).at(-1) >= [].concat(d.q.cd).at(-1) / 3 - 1e-9, `${id}: ataca massa de pressa`);
    if (q && q.n !== undefined) assert.ok(Number.isInteger([].concat(q.n).at(-1)) && [].concat(q.n).at(-1) <= 32, `${id}: ${q.n}`);
  }
});

test('l’Eixam, les pujades: el que diu la targeta és el que passa', () => {
  // La taula: el mal es multiplica, els segons es divideixen i els enters se sumen; els altres nivells no es toquen
  const t = PUJ.taula('ganivet', 3, { dmg: 0.5, cd: 0.5, n: 2, pierce: 1 });
  assert.deepEqual([t.dmg, t.cd, t.n, t.pierce], [[20, 24, 45], [0.85, 0.8, 0.5], [1, 2, 6], [0, 1, 3]]);
  assert.deepEqual(ED.ARTEFACTES.ganivet.q.dmg, [20, 24, 30], 'la taula de tothom queda com era');
  // El que en porta més d'un sense que la seva taula ho digui
  assert.deepEqual([PUJ.taula('cometa', 3).n, PUJ.taula('cometa', 3, { n: 2 }).n], [1, 3]);
  // El fil de la Constel·lació puja amb el mal, i les abelles que hi caben, amb les que en surten
  assert.ok(Math.abs(PUJ.taula('constellacio', 3, { dmg: 1 }).fil - ED.RECEPTES.constellacio.q.fil * 2) < 1e-9);
  assert.deepEqual([PUJ.taula('reina', 3, { n: 4 }).n, PUJ.taula('reina', 3, { n: 4 }).max], [14, 24]);
  // Talismans: el que canvia de l'heroi
  const s = nit({}, [['pedra', 3], ['bena', 3], ['cor', 1]]);
  const [dmg, regen, vida] = [s.st.dmg, s.st.regen, s.hero.maxHp];
  EIX.take(s, { id: 'pedra', lvl: 3, mes: 1, rar: 0, m: { pedra: { '+dmg': 0.1 } } });
  EIX.take(s, { id: 'bena', lvl: 3, mes: 1, rar: 0, m: { bena: { '+regen': 0.3 } } });
  EIX.take(s, { id: 'cor', lvl: 2, mes: 0, rar: 1, m: { cor: { '+maxHp': 1 } } });
  assert.ok(Math.abs(s.st.dmg - dmg - 0.1) < 1e-9 && Math.abs(s.st.regen - regen / 1.3) < 1e-9);
  assert.equal(s.hero.maxHp, vida + 3);
  // I les armes: el mal que fa puja just el que deia
  const mal = (m) => {
    const u = nit({ hp: 9999 }, [['martell', 3]]);
    u.slots[0].m = m && { martell: m };
    u.slots[0].mes = m ? 1 : 0;
    EIX.refresca(u);
    const e = gent(u, 'taut', 14, 0, { hp: 1e9, maxHp: 1e9, mass: 1e9, stun: 1e9 });
    passa(u, 12);
    return u.by.martell;
  };
  const [abans, doble] = [mal(null), mal({ dmg: 1 })];
  assert.ok(Math.abs(doble / abans - 2) < 1e-6, `${abans} → ${doble}`);
  // Més d'un de cop: es veuen, i cadascun fa la seva feina
  const surten = (id, n) => {
    const u = nit({ hp: 9999, seed: 5 }, [[id, 3]]);
    u.slots[0].m = { [id]: { n } };
    EIX.refresca(u);
    for (let i = 0; i < 12; i++) gent(u, 'taut', Math.cos(i * 0.52) * (24 + (i % 3) * 9), Math.sin(i * 0.52) * (24 + (i % 3) * 9), { hp: 1e9, maxHp: 1e9, mass: 1e9, stun: 1e9 });
    passa(u, 9);
    return u.by[id === 'polvora' ? 'polvora' : id] || 0;
  };
  for (const id of ['espurna', 'baldufa', 'polvora', 'tall', 'cometa', 'fantasma', 'oliba', 'ganivet', 'carambell', 'rusc', 'orbes']) assert.ok(surten(id, 2) > surten(id, 0) * 1.15, `${id}: ${surten(id, 0)} → ${surten(id, 2)}`);
});

test('l’Eixam, les pujades: el viatge recorda el nivell més alt i les llegendàries, també en reprendre’l', () => {
  const s = nit({}, [['orbes', 3], ['espurna', 2]]);
  assert.deepEqual([s.cim, s.llegendes], [3, 0]);
  for (let i = 0; i < 4; i++) EIX.take(s, EIX.carta(s, 'orbes', i < 3 ? 3 : 1));
  EIX.take(s, EIX.carta(s, 'espurna', 2));
  assert.deepEqual([s.cim, s.llegendes], [7, 3]);
  // En fondre'ls se sumen els nivells de més, i vendre'n un no el fa oblidar
  Object.assign(s.slots[1], { mes: 5 });
  EIX.fuse(s, EIX.fusions(s)[0]);
  assert.equal(s.cim, 12);
  s.slots.length = 0;
  EIX.refresca(s);
  const o = JSON.parse(EIX.desa(s));
  assert.deepEqual([o.cim, o.llegendes], [12, 3]);
  // Una partida desada d'abans no en sap res
  const v = nit({}, [['orbes', 3]]);
  const vell = JSON.parse(EIX.desa(v));
  delete vell.cim;
  delete vell.llegendes;
  const r = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([r.cim, r.llegendes], [0, 0]);
});

test('l’Eixam, les pujades: una fusió es queda el que havien millorat els dos', () => {
  // Pròpia: el que ella també té, igual; la resta, en mal
  const s = nit({}, [['orbes', 3], ['espurna', 3], ['tall', 3], ['oli', 3]]);
  Object.assign(s.slots[0], { mes: 3, m: { orbes: { n: 2, dmg: 0.4, r: 0.08 } } });
  Object.assign(s.slots[1], { mes: 2, m: { espurna: { salts: 4, dmg: 0.2 } } });
  EIX.refresca(s);
  const f = EIX.fuse(s, EIX.fusions(s).find((x) => x.own === 'constellacio'));
  assert.equal(PUJ.nivell(f), 8);
  assert.equal(f.m.constellacio.n, 2);
  // 0,4 i 0,2 de mal, i els quatre salts, que ella no té, són dos passos de mal
  assert.ok(Math.abs(f.m.constellacio.dmg - (0.4 + 0.2 + 2 * 0.2)) < 1e-9, JSON.stringify(f.m));
  assert.ok(Math.abs(f.m.constellacio.r - 0.08) < 1e-9);
  assert.equal(s.q.constellacio.n, ED.RECEPTES.constellacio.q.n + 2);
  // Lliure: cadascun conserva el seu, i en pujar poden millorar els de tots dos
  const i = s.slots.findIndex((a) => a.ids[0] === 'tall');
  s.slots[i].m = { tall: { dmg: 0.6 } };
  const g = EIX.fuse(s, EIX.fusions(s).find((x) => x.ids.includes('tall') && x.ids.includes('oli')));
  assert.deepEqual(g.m, { tall: { dmg: 0.6 } });
  const tocats = new Set();
  for (let k = 0; k < 60; k++) for (const id in EIX.carta(s, g.ids[0], 2).m) tocats.add(id);
  assert.deepEqual([...tocats].sort(), ['oli', 'tall']);
  // Cap fusió no hereta res per sobre del seu màxim, vingui del que vingui
  for (const [id, r] of Object.entries(ED.RECEPTES)) {
    const p = nit({ seed: 8 }, r.from.map((x) => [x, 3]));
    for (const a of p.slots) for (let k = 0; k < 40 && PUJ.potMillorar(a); k++) EIX.take(p, EIX.carta(p, a.ids[0], 3));
    const b = EIX.fuse(p, EIX.fusions(p)[0]);
    assert.ok(b.own && b.m[id].dmg > 0, id);
    for (const k in b.m[id]) assert.ok(PUJ.MILLORES[id].k.includes(k), `${id}: ${k}`);
    if (b.m[id].n) assert.ok(Number.isInteger(b.m[id].n) && p.q[id].n <= 32, id);
  }
});

test('l’Eixam, els crítics: passat el 100 %, cada un que se suma torna a doblar', () => {
  const cop = (crit) => {
    const s = nit({ hp: 9999 });
    s.st.crit = crit;
    const e = gent(s, 'taut', 60, 0, { hp: 1e9, maxHp: 1e9 });
    const N = {};
    for (let i = 0; i < 4000; i++) {
      const n = s.events.length;
      EIX.fereix(s, e, 10, { by: 'prova' });
      const v = s.events.slice(n).find((x) => x.t === 'cop');
      N[Math.round(v.n)] = (N[Math.round(v.n)] || 0) + 1;
      s.events.length = 0;
    }
    return N;
  };
  const poc = cop(0.25);
  assert.deepEqual(Object.keys(poc).map(Number).sort((a, b) => a - b), [10, 30]);
  assert.ok(Math.abs(poc[30] / 4000 - 0.25) < 0.03);
  const molt = cop(1.5);
  assert.deepEqual(Object.keys(molt).map(Number).sort((a, b) => a - b), [30, 60]);
  assert.ok(Math.abs(molt[60] / 4000 - 0.5) < 0.04);
});

test('l’Eixam: una partida desada abans de les rareses es reprèn, i cada nivell passat el 3 continua sent un quart més de mal', () => {
  const s = nit({}, [['tall', 3], ['pedra', 3]]);
  s.slots[0].mes = 2;
  const text = EIX.desa(s);
  assert.ok(!('q' in JSON.parse(text)), 'les taules no es desen');
  const v = EIX.repren(text);
  assert.deepEqual(v.slots[0].m, { tall: { dmg: 0.5 } });
  assert.ok(Math.abs(v.q.tall.dmg[2] - ED.ARTEFACTES.tall.q.dmg[2] * 1.5) < 1e-9);
  assert.equal(v.slots[1].m, undefined);
  // Una d'ara torna igual
  const p = nit({}, [['ganivet', 3], ['trevol', 2]]);
  for (let i = 0; i < 6; i++) EIX.take(p, EIX.carta(p, 'ganivet', i % 4));
  const q = EIX.repren(EIX.desa(p));
  assert.deepEqual([q.slots[0].m, q.slots[0].mes, q.q], [p.slots[0].m, 6, p.q]);
});

test('l’Eixam: amb fusions a la motxilla i ben poca cosa per pujar, la tria segueix donant tres targetes', () => {
  const obre = Object.keys(ED.ARTEFACTES).filter((id) => !ED.ARTEFACTES[id].tancat);
  for (const [i, id] of Object.keys(ED.RECEPTES).entries()) for (const n of [1, 2]) {
    // Una o dues fusions, i tota la resta del que es pot portar, a dalt de tot
    const altra = Object.keys(ED.RECEPTES)[(i + 5) % Object.keys(ED.RECEPTES).length];
    const F = [id, altra].slice(0, n);
    const s = nit({ seed: i + 1 }, obre.filter((t) => !F.some((f) => ED.RECEPTES[f].from.includes(t))).map((t) => [t, 3]));
    s.slots.push(...F.map(EIX.fusio));
    EIX.refresca(s);
    let surten = 0;
    for (let k = 0; k < 180; k++) {
      const O = EIX.offers(s);
      assert.ok(O.length === 3 && O.every((o) => o.mes), `${id}: ${O.length} targetes`);
      if (O.some((o) => s.slots.some((a) => a.own && a.ids[0] === o.id))) surten++;
    }
    assert.ok(surten > 3, `${id}: la fusió no surt per pujar`);
    s.pending = 1;
    EIX.take(s, EIX.carta(s, id));
    assert.equal(s.slots.find((a) => a.ids[0] === id).mes, 1);
  }
});

test('l’Eixam: canviar les targetes costa monedes, i cada vegada una mica més', () => {
  const s = nit();
  s.gold = 35;
  assert.equal(EIX.preuCanvi(s), 8);
  assert.equal(EIX.canvia(s).length, 3);
  assert.deepEqual([s.gold, EIX.preuCanvi(s)], [27, 14]);
  EIX.canvia(s);
  assert.deepEqual([s.gold, EIX.preuCanvi(s)], [13, 20]);
  assert.equal(EIX.canvia(s), null, 'sense prou monedes, no');
  assert.equal(s.gold, 13);
  // El preu va lligat al dels cofres: a mitja nit, quan ja es guanya molt més or, també costa més
  s.tro.nMapa = 6;
  assert.equal(EIX.preuCanvi(s), Math.round(TRO.preu(s) * 1.4));
  // Les que surten no són mai les que hi havia
  for (let k = 0; k < 40; k++) {
    const t = EIX.create({ seed: 60 + k, hero: 'fanaler' });
    t.gold = 1000;
    let ara = EIX.offers(t);
    for (let i = 0; i < 5; i++) {
      assert.ok(EIX.hiHaAltres(t, ara));
      const altres = EIX.canvia(t, ara);
      assert.equal(altres.length, 3);
      assert.ok(altres.every((o) => !ara.some((q) => q.id === o.id)), `repeteix: ${ara.map((o) => o.id)} → ${altres.map((o) => o.id)}`);
      ara = altres;
    }
  }
  // Si a la taula ja hi fossin totes, no hi hauria res per canviar
  const p = nit({}, [['orbes', 2], ['tall', 2]]);
  assert.equal(EIX.hiHaAltres(p, Object.keys(ED.ARTEFACTES).map((id) => ({ id }))), false);
});

test('l’Eixam: no hi ha límit d’artefactes, i al molinet hi piquen uns quants dels que es porten, amb tots els elements repartits', () => {
  const tots = Object.keys(ED.ARTEFACTES);
  let abans = 0;
  for (const n of [1, 4, 9, 15, tots.length]) {
    const s = nit({ oberts: TANCATS, hp: 9999 }, tots.slice(0, n).map((id) => [id, 1]));
    assert.equal(s.slots.length, n);
    const r = EIX.abastDe(s);
    assert.ok(r >= abans && r <= 66, `${n}: ${r}`); // l'abast creix, però té sostre
    abans = r;
  }
  // Només talismans, que no ataquen sols, i l'Espurna, de llamp: a cada enemic li'n piquen tres, i de diferents
  const s = nit({}, [['pedra', 1], ['cor', 1], ['mussol', 1], ['pic', 1], ['espurna', 1]]);
  passa(s, 1.8, { x: 1, y: 0 });
  s.slots.forEach((a) => (a.cd = {}));
  const L = Array.from({ length: 10 }, (_, i) => gent(s, 'taut', s.hero.x + Math.cos(i * 0.62) * 32, s.hero.y + Math.sin(i * 0.62) * 32, { hp: 1e6, maxHp: 1e6, stun: 99, mass: 1e9 }));
  s.events.length = 0;
  passa(s, 0.5);
  assert.ok(L.every((e) => e.hp < 1e6));
  // El llamp en marca uns quants; els que no els ha tocat ell, no
  const marcats = L.filter((e) => e.mena === 'llamp').length;
  assert.ok(marcats > 2 && marcats < 10, `${marcats} marcats`);
});

test('l’Eixam: dos artefactes a nivell 3 es fonen; si són parella, donen la seva fusió, i al lloc de dos en queda un', () => {
  const s = nit({}, [['orbes', 3], ['tall', 3], ['pedra', 3], ['oli', 2]]);
  const F = EIX.fusions(s);
  assert.equal(F.length, 3, 'l’Oli, a nivell 2, encara no');
  assert.equal(F[0].own, 'fil', 'la que té recepta surt primera');
  EIX.fuse(s, F[0]);
  assert.equal(s.slots.length, 3);
  const a = s.slots.find((q) => q.own);
  assert.deepEqual([a.ids, a.lvl], [['fil'], 3]);
  assert.ok(Math.abs(s.st.dmg - 1.45) < 1e-9);
  assert.equal(EIX.fusions(s).length, 0);
  // I les parelles sense recepta sumen el que feien tots dos
  const u = nit({}, [['orbes', 3], ['molla', 3]]);
  EIX.fuse(u, EIX.fusions(u)[0]);
  assert.deepEqual(u.slots.map((q) => [q.ids, q.own]), [[['orbes', 'molla'], false]]);
  assert.ok(Math.abs(u.st.cad - 1.36) < 1e-9);
  passa(u, 0.2);
  assert.equal(u.slots[0].orbs.length, 4, 'els orbes hi són');
  // El que s'ha fos no torna a sortir per separat: només per pujar la fusió sencera
  for (let i = 0; i < 30; i++) for (const o of EIX.offers(u)) assert.ok(o.id !== 'molla' && (o.id !== 'orbes' || o.mes));
  for (let i = 0; i < 30; i++) for (const o of EIX.offers(s)) assert.ok(!['tall', 'pedra'].includes(o.id) && (o.id !== 'fil' || o.mes));
});

test('l’Eixam: cada fusió pròpia fa mal per ella mateixa, i més que cap de les seves dues peces', () => {
  const mal = (posa) => {
    const s = nit({ seed: 8, hp: 9999 });
    posa(s);
    EIX.refresca(s);
    // Un grup que no s'acaba: els que cauen, tornen
    const L = Array.from({ length: 26 }, (_, i) => gent(s, 'taut', Math.cos(i * 2.4) * (26 + i * 2.6), Math.sin(i * 2.4) * (26 + i * 2.6), { hp: 1e7, maxHp: 1e7, stun: 1e9 }));
    for (let i = 0; i < 12; i++) {
      s.gems.push({ x: s.hero.x + 20, y: s.hero.y, v: 1, sp: 0, on: false });
      passa(s, 0.9, { x: i % 2 ? -1 : 1, y: 0 });
      passa(s, 0.9);
      s.events.length = 0;
    }
    return L.reduce((a, e) => a + 1e7 - e.hp, 0);
  };
  for (const [id, f] of Object.entries(ED.RECEPTES)) {
    const own = mal((s) => s.slots.push(EIX.fusio(id)));
    const peces = f.from.map((p) => mal((s) => { for (let i = 0; i < 3; i++) EIX.take(s, { id: p }); }));
    assert.ok(own > Math.max(...peces), `${id}: ${Math.round(own)} contra ${peces.map(Math.round)}`);
  }
});

// ---------- Les fusions de dos artefactes qualssevol (eixam-fosos.js) ----------

// Totes les que es poden fer: les setze grans i les altres, com a «orbes+tro»
const FUSIONS_TOTES = Object.keys(ED.ARTEFACTES).flatMap((a, i, L) => L.slice(i + 1).map((b) => FOS.queSurt(a, b)));
const LLIURES = FUSIONS_TOTES.filter((id) => !ED.RECEPTES[id]);
// Tots els seus textos, per mirar que tinguin traducció
const FUSIONS_TEXTOS = new Set([FOS.NOM, FOS.DE, FOS.FORMA, FOS.EFECTE, FOS.TRET, FOS.QUAN_ES, FOS.PASSA_QUE].flatMap((t) => Object.values(t)).concat('{a} {b}', '{a}, {b}.'));
const esTal = (id) => !!ED.ARTEFACTES[id].tal;
// Una nit amb aquests artefactes fosos, i res més
const ambFos = (ids, o = {}) => {
  const s = nit({ seed: 8, hp: 9999, oberts: TANCATS, ...o });
  for (const id of ids) s.slots.push(EIX.fusio(id));
  EIX.refresca(s);
  return s;
};
// Una quiets de gent que ni es mou ni cau
const quiets = (s, n = 14, r = 26, o = {}) => Array.from({ length: n }, (_, i) => gent(s, 'taut', s.hero.x + Math.cos(i * 2.4) * (r + i * 3), s.hero.y + Math.sin(i * 2.4) * (r + i * 3), { hp: 1e7, maxHp: 1e7, mass: 1e9, stun: 1e9, ...o }));
// Camina i para, una estona
const campa = (s, cops, inp = null) => {
  const seen = [];
  for (let i = 0; i < cops; i++) {
    for (const q of [inp || { x: i % 2 ? -1 : 1, y: 0 }, { x: 0, y: 0 }]) {
      passa(s, 0.9, q);
      seen.push(...s.events.splice(0));
    }
  }
  return seen;
};

test('l’Eixam, les fusions: de cada dos artefactes en surt un de nou, amb nom, icona i explicació propis', () => {
  assert.deepEqual([FUSIONS_TOTES.length, new Set(FUSIONS_TOTES).size, LLIURES.length], [820, 820, 804]);
  assert.equal(PROESA.PARELLES, 820);
  const noms = new Set();
  const diuen = new Set();
  for (const id of FUSIONS_TOTES) {
    const a = EIX.fusio(id);
    assert.equal(FOS.idDe(a), id);
    assert.equal(FOS.esFos(id), !ED.RECEPTES[id], id);
    noms.add(FOS.nomDe(a));
    diuen.add(FOS.descDe(a));
    assert.ok(hasIcon(id), id);
    assert.ok(!/undefined|\{/.test(FOS.nomDe(a) + FOS.descDe(a)), `${FOS.nomDe(a)}: ${FOS.descDe(a)}`);
    // Tant és en quin ordre es posin; i de cada una se sap de quins dos surt
    const [p, q] = FOS.fetaDe(id);
    assert.deepEqual([FOS.queSurt(p, q), FOS.queSurt(q, p)], [id, id]);
    // Una arma sempre hi posa la forma: davant d'un talismà
    if (!ED.RECEPTES[id]) assert.ok(!esTal(p) || esTal(q), id);
  }
  assert.deepEqual([noms.size, diuen.size], [820, 820]);
  // I en els altres idiomes, igual
  for (const l of ['es', 'en', 'ko']) {
    I18.setLang(l);
    const N = new Set(LLIURES.map((id) => FOS.nomDe({ ids: FOS.parts(id) })));
    for (const id of LLIURES) FOS.descDe({ ids: FOS.parts(id) });
    assert.deepEqual([N.size, I18.missing().filter((t) => FUSIONS_TEXTOS.has(t))], [804, []], l);
    if (l === 'en') assert.equal(FOS.nomDe({ ids: ['orbes', 'tro'] }), 'Thunder orbs');
  }
  I18.setLang('ca');
  assert.equal(FOS.nomDe({ ids: ['orbes', 'tro'] }), 'Orbes de tro');
});

test('l’Eixam, les fusions: de dues armes, allà on pica la primera passa el que fa la segona', () => {
  for (const id of LLIURES.filter((x) => !x.split('+').some(esTal))) {
    const s = ambFos([id]);
    quiets(s);
    campa(s, 5);
    const [f, e] = FOS.parts(id);
    // L'escut no té cap atac propi: pica en tocar
    const forma = f === 'escut' ? s.by.cua + s.by.roda : s.by[f];
    assert.ok(forma > 0, `${id}: ${f} no pica`);
    assert.ok(s.by[e] > 0, `${id}: ${e} no hi passa`);
  }
});

test('l’Eixam, les fusions: totes valen més que qualsevol dels dos artefactes sol', () => {
  const mal = (posa) => {
    const s = nit({ seed: 8, hp: 9999, oberts: TANCATS });
    posa(s);
    EIX.refresca(s);
    const L = quiets(s, 20, 24);
    campa(s, 7);
    return L.reduce((a, e) => a + 1e7 - e.hp, 0);
  };
  const sol = Object.fromEntries(Object.keys(ED.ARTEFACTES).map((p) => [p, mal((s) => { for (let i = 0; i < 3; i++) EIX.take(s, { id: p }); })]));
  // Una de cada cinc, escampades: hi surten tots
  for (const id of LLIURES.filter((_, i) => i % 5 === 0)) {
    const [p, q] = FOS.parts(id);
    const fos = mal((s) => s.slots.push(EIX.fusio(id)));
    assert.ok(fos > Math.max(sol[p], sol[q]) * 0.98, `${id}: ${Math.round(fos)} contra ${Math.round(sol[p])} i ${Math.round(sol[q])}`);
  }
});

test('l’Eixam, les fusions: cada talismà dona a l’arma el seu tret', () => {
  // Un ganivet fos amb el talismà, sense que ataqui sol: els cops es fan a mà
  const prova = (tal, o = {}) => {
    const s = ambFos([`ganivet+${tal}`], o);
    s.slots[0].cd.ganivet = 1e9;
    s.st.crit = 0;
    return s;
  };
  const u = (s, x = 60, y = 0, o = {}) => gent(s, 'taut', x, y, { hp: 1e6, maxHp: 1e6, stun: 1e9, mass: 1, ...o });
  const pica = (s, e, n = 10) => {
    const abans = e.hp;
    EIX.fereix(s, e, n, { by: 'ganivet' });
    return abans - e.hp;
  };
  const base = (s, n = 10) => n * s.power * s.st.dmg * (1 + s.heat); // el talismà de la Ratxa, a part del tret, també escalfa
  const igual = (a, b, que) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${que}: ${a}, i havia de ser ${b}`);
  {
    const s = prova('molla');
    const e = u(s);
    const d = pica(s, e);
    const hp = e.hp;
    passa(s, 0.3);
    igual(hp - e.hp, d * FOS.FOS.molla.part, 'la Molla torna a picar');
  }
  {
    const s = prova('guant');
    const e = u(s, 60, 0, { stun: 0 });
    igual(pica(s, e), base(s) * FOS.FOS.guant.mal, 'el Guant pica més fort');
    assert.ok(e.kx > 50 && e.stun > 0, 'l’empeny enfora i l’atordeix');
  }
  {
    const s = prova('espines');
    const e = u(s);
    pica(s, e);
    const hp = e.hp;
    passa(s, FOS.FOS.espines.T + 1);
    assert.ok(hp - e.hp > 0 && !(e.ver > s.t), 'la Capa enverina una estona');
  }
  {
    const s = prova('cor');
    s.hero.hp = 4;
    for (let i = 0; i < FOS.FOS.cor.cada; i++) {
      assert.equal(s.hero.hp, 4);
      pica(s, u(s, 60 + i, 0, { hp: 1, maxHp: 1 }));
    }
    assert.equal(s.hero.hp, 5, 'el Cor cura mig cor cada tants');
  }
  {
    const s = prova('bena');
    s.slots[0].cd.ganivet = 0;
    u(s, 60, 0, { mass: 1e9 });
    const trets = (t) => {
      let n = 0;
      for (let i = 0; i < t * 60; i++) {
        EIX.step(s, { x: 0, y: 0 });
        for (const p of s.shots) if (!p.vist && p.k === 'ganivet') (p.vist = true), n++;
      }
      return n;
    };
    const tranquil = trets(5);
    s.hero.inv = 0;
    const m = u(s, 2, 0, { mass: 1e9 });
    m.stun = 0;
    passa(s, 0.2);
    m.dead = true;
    assert.ok(s.fu.rabia > s.t, 'el toquen, i s’enfurisma');
    assert.ok(trets(5) > tranquil * 1.6, 'i ataca més de pressa');
  }
  {
    const s = prova('pedra');
    const e = u(s);
    const d = pica(s, e);
    igual(pica(s, e), d * (1 + FOS.FOS.pedra.mes), 'l’Esmolet, cada cop més');
    const c = gent(s, 'cargol', 70, 0, { hp: 1e6, maxHp: 1e6, shell: true, stun: 1e9 });
    pica(s, c);
    assert.ok(!c.shell, 'i trenca closques');
  }
  for (const [tal, que] of [['bossa', (s) => s.gems.reduce((a, g) => a + g.v, 0)], ['pic', (s) => s.gold]]) {
    const cau = (id) => {
      const s = ambFos([id]);
      s.slots[0].cd.ganivet = 1e9;
      s.gems.length = 0;
      const g = que(s);
      for (let i = 0; i < 40; i++) EIX.fereix(s, u(s, 90, i * 4 - 80, { hp: 1, maxHp: 1 }), 10, { by: 'ganivet' });
      return que(s) - g;
    };
    const [sense, amb2] = [cau('ganivet+mussol'), cau(`ganivet+${tal}`)];
    assert.ok(amb2 > sense * 1.6, `${tal}: ${sense} → ${amb2}`);
  }
  {
    const s = prova('esquitx');
    const [e, f] = [u(s), u(s, 60, 14)];
    passa(s, 1 / 60);
    const d = pica(s, e);
    igual(1e6 - f.hp, d * FOS.FOS.esquitx.part, 'l’Esquitx arriba al del costat');
  }
  {
    const s = prova('ratxa');
    const e = u(s);
    const d = pica(s, e);
    for (let i = 0; i < 20; i++) pica(s, u(s, 80, i, { hp: 1, maxHp: 1 }));
    igual(pica(s, e) / (1 + s.heat), d * (1 + 20 * FOS.FOS.ratxa.mes), 'la Ratxa creix amb cada mort');
    s.hero.inv = 0;
    const m = u(s, 2, 0, { stun: 0 });
    passa(s, 0.2);
    m.dead = true;
    igual(pica(s, e), base(s), 'i en tocar-te s’acaba');
  }
  {
    const s = prova('emboscada');
    s.st.first = 0;
    const e = u(s);
    const d = pica(s, e);
    igual(d, pica(s, e) * FOS.FOS.emboscada.mes, 'l’Emboscada, el primer cop');
  }
  {
    const s = prova('mussol');
    const [a, b] = [u(s, 10), u(s, 95)];
    assert.ok(pica(s, b) > pica(s, a) * 1.9, 'el Mussol, com més lluny més fort');
  }
  {
    const s = prova('trevol');
    const [e, f] = [u(s), u(s, 60, 40)];
    for (let i = 0; i < 60; i++) {
      pica(s, e);
      passa(s, 0.1);
    }
    assert.ok(f.hp < 1e6 && s.by.trevol > 0, 'el Trèvol fa saltar algun cop');
  }
  {
    const s = prova('rellotge');
    const e = u(s, 60, 0, { stun: 0 });
    passa(s, 1 / 60);
    pica(s, e);
    assert.ok(e.atur > s.t, 'el Rellotge atura el temps allà on pica');
  }
  {
    // La Calavera bessona: dos ganivets més; i una arma que no en llança uns quants, un 60 % més forta
    const surten = (id) => {
      const s = ambFos([id]);
      quiets(s, 12, 40); // cada ganivet se'n va cap a un de diferent
      EIX.step(s, { x: 0, y: 0 });
      s.slots[0].cd.ganivet = 0;
      EIX.step(s, { x: 0, y: 0 });
      return s.shots.length;
    };
    assert.equal(surten('ganivet+bessona') - surten('ganivet+mussol'), 2 + ED.ARTEFACTES.bessona.st.mes[2]);
    const s = ambFos(['oli+bessona']);
    const e = u(s);
    const hp = e.hp;
    s.st.crit = 0;
    EIX.fereix(s, e, 10, { by: 'oli' });
    igual(hp - e.hp, base(s) * FOS.FOS.bessona.mal, 'la Calavera, amb l’Oli');
    assert.ok(FOS.descDe({ ids: ['oli', 'bessona'] }).includes(FOS.TRET_SOL.bessona) && FOS.descDe({ ids: ['ganivet', 'bessona'] }).includes(FOS.TRET.bessona));
  }
  {
    // La Malla: cada quaranta morts guarda un cop, i el següent no fa res
    const s = prova('malla');
    s.st.arm = 0;
    for (let i = 0; i < FOS.FOS.malla.cada; i++) {
      assert.equal(s.fu.cota, 0);
      pica(s, u(s, 60 + i, 0, { hp: 1, maxHp: 1 }));
    }
    assert.equal(s.fu.cota, 1);
    const hp = s.hero.hp;
    s.hero.inv = 0;
    const m = u(s, 2, 0, { stun: 0, mass: 1e9 });
    passa(s, 0.2);
    assert.deepEqual([s.hero.hp, s.fu.cota], [hp, 0]);
    s.hero.inv = 0;
    m.x = s.hero.x + 2;
    passa(s, 0.2);
    assert.ok(s.hero.hp < hp, 'i el d’després, sí');
  }
  {
    const s = prova('metxa');
    const f = u(s, 60, 12);
    passa(s, 1 / 60);
    pica(s, u(s, 60, 0, { hp: 1, maxHp: 1 }));
    assert.ok(f.hp < 1e6 && s.by.metxa > 0, 'la Metxa fa esclatar els que mata');
  }
  {
    const s = prova('pota');
    const e = u(s);
    const L = Array.from({ length: 400 }, () => pica(s, e) / base(s));
    const grossos = L.filter((x) => x > 1.5);
    assert.ok(grossos.length > 20 && grossos.length < 65, String(grossos.length));
    grossos.forEach((x) => igual(x, FOS.FOS.pota.mal, 'la Pota de llebre'));
  }
  {
    // Les Botes: caminant, ataca més sovint
    const quants = (inp) => {
      const s = ambFos(['ganivet+botes']);
      let n = 0;
      for (let i = 0; i < 360; i++) {
        s.foes.length = 0;
        gent(s, 'taut', s.hero.x + 60, s.hero.y, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
        EIX.step(s, inp);
        for (const p of s.shots) if (!p.vist) (p.vist = true), n++;
      }
      return n;
    };
    assert.ok(quants({ x: 1, y: 0 }) > quants({ x: 0, y: 0 }) * 1.6);
  }
});

test('l’Eixam, les fusions: dos talismans, quan passa una cosa en surt una altra', () => {
  // El que fa el segon: amb la Capa d'espines al davant, n'hi ha prou que el toquin un cop
  const fa = {
    cor: (s) => s.events.some((v) => v.t === 'cura'),
    botes: (s, b) => s.st.spd > b.spd + 0.3,
    mussol: (s) => s.gems.length > 0 && s.gems.every((g) => g.on),
    trevol: (s, b) => Math.abs(s.st.crit - b.crit - FOS.PASSA.trevol.crit) < 1e-9,
    pedra: (s, b) => Math.abs(s.st.dmg - b.dmg - FOS.PASSA.pedra.dmg) < 1e-9,
    bossa: (s) => s.gems.length >= 1 + FOS.PASSA.bossa.n,
    pic: (s) => s.picks.some((p) => p.k === 'moneda'),
    ratxa: (s, b) => s.st.touch > b.touch + 1.9,
    emboscada: (s) => s.foes.some((e) => e.lluny && !e.hit),
    guant: (s) => s.foes.some((e) => e.prop && (e.kx || e.ky || e.stun > 0)),
    bena: (s) => s.hero.inv > 1.3,
    esquitx: (s) => s.by.esquitx > 0,
    molla: (s, b) => Math.abs(s.st.cad - b.cad - FOS.PASSA.molla.cad) < 1e-9,
    rellotge: (s) => s.foes.some((e) => e.atur > s.t),
    bessona: (s) => s.slots[1].cd.ganivet < 1, // havia d'esperar mitja hora, i ja no
    malla: (s) => s.fu.cota === 1,
    metxa: (s) => s.by.metxa > 0,
    pota: (s) => s.picks.some((p) => p.k === 'cor' || p.k === 'iman'),
  };
  for (const id of FOS.TALISMANS.filter((x) => x !== 'espines')) {
    const s = ambFos([`espines+${id}`], { hp: 10 });
    s.foes.length = 0;
    s.gems.push({ x: 100, y: 100, v: 1, on: false, vx: 0, vy: 0, t: 0, sp: 0 });
    gent(s, 'taut', 90, 0, { hp: 1e6, maxHp: 1e6, hit: true, lluny: true });
    gent(s, 'taut', 40, 0, { hp: 1e6, maxHp: 1e6, prop: true });
    s.hero.inv = 0;
    if (id === 'bessona') {
      EIX.take(s, { id: 'ganivet' });
      s.slots[1].cd.ganivet = 1800;
    }
    const abans = { ...s.st };
    const m = gent(s, 'taut', 3, 0, { hp: 1e6, maxHp: 1e6, mass: 1e9 });
    for (let i = 0; i < 30 && !s.events.some((v) => v.t === 'poder'); i++) EIX.step(s, { x: 0, y: 0 });
    m.dead = true;
    const v = s.events.find((x) => x.t === 'poder');
    assert.deepEqual([v && v.id, v && v.que], [`espines+${id}`, id]);
    assert.ok(fa[id](s, abans), `espines+${id} no fa res`);
    // El que puja una estona torna a baixar tot sol
    const p = FOS.PASSA[id];
    if (p.T && ['botes', 'trevol', 'pedra', 'ratxa', 'molla'].includes(id)) {
      s.foes.length = 0;
      passa(s, p.T + 0.2);
      assert.deepEqual(s.st, abans, `${id}: el que ha pujat no baixa`);
    }
  }
  // I el que espera el primer: una estona de joc de debò, amb un altre parell d'atacs perquè hi hagi reaccions i esclats
  for (const id of Object.keys(FOS.QUAN)) {
    const amb1 = FOS.TALISMANS.slice(FOS.TALISMANS.indexOf(id) + 1).reverse().find((q) => !ED.recepta(id, q));
    const s = ambFos([`${id}+${amb1}`, ...(id === 'espines' ? [] : ['polvora+fantasma', 'espurna+baldufa', 'oli+escut'])], { hp: 40, seed: 11 });
    let n = 0;
    for (let i = 0; i < 40 * 60 && n < 1; i++) {
      if (s.foes.length < 22 && id !== 'bena') gent(s, 'rata', s.hero.x + Math.cos(i * 1.7) * 60, s.hero.y + Math.sin(i * 1.7) * 60, { hp: id === 'espines' || id === 'malla' ? 1e5 : 25, maxHp: 1e5 });
      const t = (i / 60) % 4;
      s.hero.hp = Math.max(s.hero.hp, 12);
      if (id === 'cor' && i % 60 === 0) {
        s.hero.hp = Math.min(s.hero.hp, s.hero.maxHp - 1); // que sempre hi hagi què curar
        EIX.heal(s, 1);
      }
      if (id !== 'bessona') s.xp = 0;
      if (id === 'metxa' && i % 90 === 0) gent(s, 'banyut', s.hero.x + 40, s.hero.y, { hp: 1, maxHp: 1 });
      if (id === 'pota' && i === 60) EIX.obreCofre(s);
      if (id === 'malla') s.hero.inv = 0;
      EIX.step(s, t < 1.8 ? { x: Math.cos(i / 400), y: Math.sin(i / 400) } : { x: 0, y: 0 });
      n += s.events.splice(0).filter((v) => v.t === 'poder' && v.id === `${id}+${amb1}`).length;
      while (s.pending > 0) s.pending--;
      s.chests = 0;
    }
    assert.ok(n > 0, `${id}+${amb1}: en quaranta segons no ha passat cap cop`);
  }
});

test('l’Eixam, les fusions: cada deu reaccions seguides es desperta la Ratxa', () => {
  const s = ambFos(['ratxa+bena']);
  s.re.cadena.n = 9;
  s.re.cadena.t = 5;
  const e = gent(s, 'taut', 60, 0, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
  EIX.fereix(s, e, 1, { by: 'oli', mena: 'foc' });
  EIX.fereix(s, e, 1, { by: 'cometa', mena: 'glac' });
  passa(s, 0.3);
  assert.equal(s.re.cadena.n, 10);
  assert.ok(s.events.some((v) => v.t === 'poder' && v.que === 'bena') && s.hero.inv > 1);
});

test('l’Eixam, les fusions: un viatge amb fusions de tota mena no s’espatlla, i es desa i es reprèn igual', () => {
  // Totes les parelles, de vuit en vuit, en un camp ple: cap número que no ho sigui, i tot igual en reprendre'l
  const usats = [];
  const L = LLIURES.filter((_, i) => i % 3 === 0);
  const colles = [];
  for (const id of L) {
    const c = colles.find((q) => q.length < 6 && !q.some((o) => o.split('+').some((p) => id.split('+').includes(p))));
    if (c) c.push(id);
    else colles.push([id]);
  }
  for (const [k, c] of colles.filter((_, i) => i % 4 === 0).entries()) {
    const s = ambFos(c, { seed: 20 + k, hero: Object.keys(HEROES)[k % 8] });
    EIX.posaHora(s, 200);
    const juga = (q, t0, t) => {
      for (let i = t0 * 60; i < (t0 + t) * 60; i++) {
        q.hero.hp = q.hero.maxHp;
        EIX.step(q, (i / 60) % 3 < 1.7 ? { x: Math.cos(i / 200), y: Math.sin(i / 200) } : { x: 0, y: 0 });
        q.events.length = 0;
        while (q.pending > 0) EIX.take(q, EIX.offers(q)[0]);
        if (q.forge) EIX.claim(q);
      }
    };
    juga(s, 0, 9);
    for (const e of s.foes) assert.ok([e.x, e.y, e.hp, e.kx, e.ky].every(Number.isFinite), c.join(' '));
    for (const p of [...s.shots, ...s.pools, ...s.gems, s.hero]) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), c.join(' '));
    for (const n of Object.values(s.by)) assert.ok(Number.isFinite(n) && n >= 0, c.join(' '));
    const text = EIX.desa(s);
    const u = EIX.repren(text, s.view);
    assert.equal(EIX.desa(u), text);
    juga(s, 9, 4);
    juga(u, 9, 4);
    assert.equal(EIX.desa(u), EIX.desa(s), c.join(' '));
    usats.push(...c);
  }
  assert.ok(usats.length > 30, String(usats.length));
});

test('l’Eixam: un fanal s’encén amb els que caus al seu cercle, i dona el premi', () => {
  const s = nit({ first: 'orbes' });
  const l = s.lamps[0];
  assert.equal(s.lamps.length, 1, 'el primer és un de sol');
  assert.equal(l.need, ED.LLUM[0]);
  const cau = (x, y, type = 'rata') => {
    const e = gent(s, type, x, y, { hp: 0.01, stun: 1e9 });
    e.hp = 0.01;
    s.pools.push({ k: 'oli', x, y, r: 4, dps: 100, life: 0.1, max: 1, tick: 0, by: 'oli', slow: 0 });
    passa(s, 1 / 60);
    return e;
  };
  // Lluny del fanal, i l'heroi també: no compta
  s.hero.x = l.x + 400;
  s.hero.y = l.y;
  cau(l.x + 380, l.y);
  assert.equal(l.fill, 0);
  // Cau a dins del cercle: sí
  cau(l.x + 20, l.y);
  assert.equal(l.fill, 1);
  // L'heroi és a dins i l'enemic, a fora: també
  s.hero.x = l.x;
  passa(s, 1 / 60);
  cau(l.x + EIX.R.lampR + 40, l.y);
  assert.equal(l.fill, 2);
  // Un d'elit en val dotze
  cau(l.x + 60, l.y, 'banyut');
  assert.equal(l.fill, 2 + ED.FOES.banyut.llum);
  l.fill = l.need;
  passa(s, 1 / 60);
  assert.ok(l.lit && s.forge && s.lit === 1);
  const r = EIX.claim(s);
  assert.equal(r.k, 'cofre');
  assert.equal(s.slots[0].lvl, 2, 'el cofre puja el que portes');
  // Després, dos fanals per triar, a bandes diferents i amb premis diferents
  const [a, b] = s.lamps.filter((q) => !q.lit);
  assert.equal(s.lamps.filter((q) => !q.lit).length, 2);
  assert.notEqual(a.prize, b.prize);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 300);
  // En encendre'n un, l'altre desapareix
  a.fill = a.need;
  passa(s, 1 / 60);
  assert.ok(!s.lamps.includes(b));
  // La font cura; amb la vida plena no es perd: dona monedes
  s.gold = 0;
  s.hero.hp = s.hero.maxHp - 1;
  s.forge = { prize: 'font' };
  assert.deepEqual(EIX.claim(s), { k: 'font', n: 1, or: 0 });
  s.forge = { prize: 'font' };
  assert.deepEqual(EIX.claim(s), { k: 'font', n: 0, or: TRO.preu(s) }, 'el que val un cofre');
  assert.equal(s.gold, TRO.preu(s));
});

test('l’Eixam: quan s’acaba el rellotge ve la Campana Vella i, quan cau, s’obre el portal', () => {
  const s = nit({ hp: 9999 }, [['tall', 1]]);
  assert.equal(EIX.queda(s), ED.VIATGE.dura);
  // Els fanals no la fan venir: només donen premis
  for (let i = 0; i < ED.FANALS; i++) {
    const l = s.lamps.find((q) => !q.lit);
    l.fill = l.need;
    passa(s, 1 / 60);
    EIX.claim(s);
  }
  assert.deepEqual([s.lit, s.encesos, s.lamps.filter((q) => !q.lit).length], [ED.FANALS, ED.FANALS, 0]);
  passa(s, 8);
  assert.equal(s.boss, null);
  // El rellotge avisa quan queda un minut i quan en queden deu segons, un cop cada un
  EIX.posaHora(s, ED.VIATGE.dura - 60.2);
  let L = mira(s, 1);
  assert.deepEqual(L.filter((v) => v.t === 'queda').map((v) => v.n), [60]);
  EIX.posaHora(s, ED.VIATGE.dura - 10.2);
  L = mira(s, 10.4);
  assert.deepEqual(L.filter((v) => v.t === 'queda' || v.t === 'temps').map((v) => v.n || 0), [10, 0]);
  assert.ok(EIX.queda(s) === 0 && !s.boss);
  for (let t = ED.VIATGE.ve + ED.VIATGE.cap.espera + 0.1; t > 0 && !s.boss; t -= 1 / 60) passa(s, 1 / 60);
  assert.ok(s.boss && s.boss.type === 'campana');
  const e = s.boss;
  // El salt avisa prou: la marca surt quasi un segon abans i, el darrer mig segon, ja no es mou
  let marca = 0;
  let clavada = null;
  for (let i = 0; i < 600 && !marca; i++) {
    passa(s, 1 / 60, { x: 1, y: 0 });
    if (e.st === 'avis') {
      clavada = null;
      let n2 = 0;
      while (e.st === 'avis') {
        if (e.wait <= 0.5) clavada = clavada || [e.mark.x, e.mark.y];
        if (clavada) assert.deepEqual([e.mark.x, e.mark.y], clavada);
        passa(s, 1 / 60, { x: 1, y: 0 });
        n2++;
      }
      marca = n2 / 60;
    }
  }
  assert.ok(marca > 0.8, `avisa ${marca} s`);
  // Les ones deixen dues esquerdes, l'una davant de l'altra
  while (!s.waves.length) passa(s, 1 / 60, { x: 1, y: 0 });
  for (const w of s.waves) for (const an of [w.gap, w.gap + Math.PI]) assert.ok(EIX.inGap(w, an) && !EIX.inGap(w, an + Math.PI / 2));
  // Mentre hi és, no hi ha portal; quan cau, els que hi havia amb ella fugen, deixa el tresor i uns quants cors, i el portal s'alça a prop
  assert.equal(s.portal, null);
  s.hero.hp = 1;
  s.events.length = 0;
  s.picks.length = 0; // els que han caigut de les gerres del camí no compten
  Object.assign(e, { two: true, hp: e.maxHp * 0.4 }); // ja ha canviat de fase: cap cop no se la salta
  EIX.fereix(s, e, 1e9, { by: 'prova' });
  passa(s, 1 / 60);
  assert.deepEqual([s.phase, s.boss, s.vencuts], ['joc', null, ['cementiri']]);
  assert.ok(esdev(s, 'venc').length === 1 && esdev(s, 'portal').length === 1 && !esdev(s, 'portal')[0].fi);
  assert.ok(!s.waves.length && !s.marks.length);
  assert.equal(s.picks.filter((p) => p.k === 'tresor').length, 1);
  assert.equal(s.picks.filter((p) => p.k === 'cor').length, ED.VIATGE.cors);
  const d = Math.hypot(s.portal.x - s.hero.x, s.portal.y - s.hero.y);
  assert.ok(d > 30 && d < 140, `el portal és a ${d}`);
  assert.ok(CAMP.espai(s.seed, s.portal.x, s.portal.y, s.broken, s.nit) > 0, 'en un lloc net');
});

// Un cap final posat a mà, a punt de fer el que se li digui
const capQuiet = (s, type, x, y, o = {}) => {
  const e = gent(s, type, x, y, { hp: 1e9, maxHp: 1e9, wait: 99, n: 0, st: null, ...o });
  s.boss = e;
  s.arena = null;
  return e;
};

// El que treu un cop de res al primer mapa, en mitjos cors
const COP = 1 + ED.VIATGE.cop[0];

test('l’Eixam, els caps finals: equivocar-se un cop costa un sol cop', () => {
  // Els tres anells d'un mateix toc van junts: si el primer et toca, els altres dos ja no fan res
  for (const quiet of [true, false]) {
    const s = nit({ hp: 9999, nit: 'cementiri' });
    const e = capQuiet(s, 'campana', s.hero.x, s.hero.y - 80, { st: 'toca', wait: 0.5, tanda: 1, gap: 0 }); // passadissos a dreta i esquerra; l'heroi és a sota
    const A = EIX.anunci(e);
    assert.ok(A && EIX.inGap(A, 0) && EIX.inGap(A, Math.PI) && !EIX.inGap(A, Math.PI / 2), 'els passadissos s’anuncien abans que surti cap anell');
    if (!quiet) [s.hero.x, s.hero.y] = [e.x + 80, e.y];
    let anells = 0;
    let mal = 0;
    for (let i = 0; i < 60 * 7; i++) {
      s.events.length = 0;
      EIX.step(s, { x: 0, y: 0 });
      if (s.waves.length) anells = Math.max(anells, new Set(s.waves.map((w) => w.gap)).size);
      mal += s.events.filter((v) => v.t === 'mal').length;
      if (!e.st) break;
    }
    assert.equal(anells, 1, 'tots els anells del mateix toc deixen els mateixos passadissos');
    assert.equal(mal, quiet ? 1 : 0, quiet ? 'fora del passadís, un cop i prou' : 'al passadís, cap');
  }
  // Els cinc cercles de la creu, igual; i entre braç i braç hi ha lloc
  for (const [dx, dy, cops] of [[0, 0, 1], [34, 0, 1], [26, 26, 0], [-26, 26, 0]]) {
    const s = nit({ hp: 9999, nit: 'cementiri' });
    capQuiet(s, 'campana', s.hero.x, s.hero.y - 120, { wait: 0, n: 5 });
    passa(s, 1 / 60);
    assert.equal(s.marks.filter((m) => m.k === 'runa').length, 5);
    s.boss.wait = 99;
    s.hero.x += dx;
    s.hero.y += dy;
    const hp = s.hero.hp;
    passa(s, 1.6);
    assert.equal(hp - s.hero.hp, cops * COP, `la creu, a ${dx}, ${dy}`);
  }
});

test('l’Eixam, els caps finals: el cos aparta, i després d’un cop hi ha temps de refer-se', () => {
  const s = nit({ hp: 9999, nit: 'cementiri' });
  const e = capQuiet(s, 'campana', s.hero.x + 4, s.hero.y);
  assert.equal(mira(s, 1.4).filter((v) => v.t === 'mal').length, 1, 'el cos pica un cop, i no cap més');
  assert.ok(Math.hypot(s.hero.x - e.x, s.hero.y - e.y) > s.hero.r + e.r * 0.72, 'ha quedat a dins');
  // Amb un cap davant, una estona més llarga sense rebre
  s.hero.inv = 0;
  s.hero.kx = s.hero.ky = 0;
  [s.hero.x, s.hero.y] = [e.x, e.y];
  passa(s, 1 / 60);
  assert.ok(Math.abs(s.hero.inv - EIX.R.invCap) < 0.05 && EIX.R.invCap > EIX.R.inv);
  // I sense cap, la de sempre
  const q = nit({ hp: 9999 });
  gent(q, 'rata', q.hero.x, q.hero.y);
  passa(q, 1 / 60);
  assert.ok(Math.abs(q.hero.inv - EIX.R.inv) < 0.05);
});

test('l’Eixam: la Campana, després de caure, es queda clavada i és quan més mal rep', () => {
  const s = nit({ hp: 9999, nit: 'cementiri' });
  const e = capQuiet(s, 'campana', s.hero.x, s.hero.y - 100, { wait: 0, n: 0 });
  passa(s, 1 / 60, { x: 1, y: 0 });
  assert.equal(e.st, 'avis');
  const L = mira(s, 3, { x: 1, y: 0 }).filter((v) => v.t === 'cau');
  assert.ok(L.length === 1 && !esdev(s, 'mal').length, 'caminant, el salt no l’atrapa');
  Object.assign(e, { st: null, wait: 99, daze: 0 });
  const a = e.hp;
  EIX.fereix(s, e, 100, { by: 'prova' });
  const b = e.hp;
  e.daze = 1;
  EIX.fereix(s, e, 100, { by: 'prova' });
  assert.ok(Math.abs((b - e.hp) / (a - b) - 1.4) < 0.01);
});

// ---------- Com entren, com canvien i què fan de nou els caps finals ----------

import { intocable, cami } from '../web/js/eixam-caps.js';
const FREDA = ED.COLADA.refreda;

test('l’Eixam, els caps finals: mentre entren no fan mal ni se’ls en fa, i els que els acompanyen vénen després', () => {
  for (const nitId of MAPES) {
    const s = nit({ nit: nitId, hp: 40 });
    capA(s);
    let L = mira(s, 0.05);
    const e = s.boss;
    const { T, cop } = ED.ENTRADA[e.type];
    assert.ok(e.st === 'entra' && intocable(e) && L.some((v) => v.t === 'cap'), nitId);
    assert.equal(s.foes.filter((f) => !f.boss).length, 0, `${nitId}: entra tot sol`);
    const hp = s.hero.hp;
    EIX.fereix(s, e, 1e12, { by: 'prova' });
    assert.equal(e.hp, e.maxHp, `${nitId}: mentre entra, res no li fa mal`);
    // Ni l'heroi en rep, ni que se li posi a sobre o tingui algú altre a tocar
    const r = gent(s, 'rata', s.hero.x, s.hero.y);
    mira(s, 0.3);
    [s.hero.x, s.hero.y] = [e.x, e.y + 4];
    L = mira(s, T - cop - 0.5);
    assert.ok(!L.some((v) => v.t === 'imposa') && s.hero.hp === hp, nitId);
    // El moment fort passa una sola vegada, i a l'heroi l'aparta sense fer-li mal
    r.dead = true;
    L = mira(s, 0.4);
    assert.equal(L.filter((v) => v.t === 'imposa').length, 1, `${nitId}: ${L.map((v) => v.t)}`);
    L = mira(s, cop);
    assert.ok(e.st == null && s.hero.hp === hp && !L.some((v) => v.t === 'imposa'), nitId);
    assert.ok(Math.hypot(s.hero.x - e.x, s.hero.y - e.y) > e.r * 0.72, `${nitId}: no hi queda a sota`);
    assert.ok(s.foes.filter((f) => !f.boss && !f.dead).length >= 3, `${nitId}: i ara ja vénen els altres`);
  }
  assert.deepEqual(Object.keys(ED.ENTRADA).sort(), ED.MAPES.map((m) => ED.NITS[m].cap).sort(), 'cada cap té la seva entrada');
});

test('l’Eixam, els caps finals: a mitja vida ho deixen tot i canvien a la vista, i cap cop no els ho estalvia', () => {
  for (const nitId of MAPES) {
    const s = nit({ nit: nitId, hp: 40 });
    capA(s);
    mira(s, 0.05);
    entrat(s);
    const e = s.boss;
    // Per fort que sigui, el cop s'atura a la meitat
    e.roent = false;
    e.daze = 0;
    e.st = null;
    EIX.fereix(s, e, 1e15, { by: 'prova', raw: true });
    assert.ok(!e.dead && Math.abs(e.hp / e.maxHp - 0.5) < 1e-5, `${nitId}: ${e.hp / e.maxHp}`);
    s.bolts.push({ k: 'carbo', x: e.x, y: e.y - 40, vx: 0, vy: 0, r: 5, life: 9, dmg: 1 });
    s.marks.push({ x: s.hero.x, y: s.hero.y, r: 20, t: 0, T: 1, dmg: 1, k: 'runa' });
    const hp = s.hero.hp;
    let L = mira(s, 0.05);
    assert.ok(e.two && e.st === 'canvi' && intocable(e) && L.filter((v) => v.t === 'fase2').length === 1, nitId);
    assert.ok(!s.bolts.length && !s.marks.length && !s.waves.length, `${nitId}: el que hi havia a l’aire se’n va`);
    const v = e.hp;
    EIX.fereix(s, e, 1e12, { by: 'prova' });
    assert.equal(e.hp, v, `${nitId}: mentre canvia, res no li fa mal`);
    L = mira(s, ED.CANVI.T);
    assert.ok(L.filter((o) => o.t === 'canviat').length === 1 && !intocable(e) && s.hero.hp === hp, nitId);
    // Només canvia un cop, i ara sí que se'l pot tombar
    L = mira(s, 0.2);
    assert.ok(!L.some((o) => o.t === 'fase2'), nitId);
    venc(s, e);
    mira(s, 1 / 60);
    assert.ok(e.dead && s.portal, nitId);
  }
});

// Un cap a la segona meitat, a punt de fer el seu atac nou, amb l'heroi on es digui
const nouAtac = (type, nitId, dx, dy, o = {}) => {
  const s = nit({ nit: nitId, hp: 9999 });
  s.coses = [];
  const e = capQuiet(s, type, s.hero.x - dx, s.hero.y - dy, { two: true, hp: 4e8, ...o });
  return [s, e];
};
const mals = (L) => L.filter((v) => v.t === 'mal').length;

test('l’Eixam, la Campana esquerdada: fa rodar el batall; a dins i ben enfora no toca, i al mig pica un sol cop', () => {
  const q = ED.FONA;
  for (const [lluny, cops] of [[34, 0], [q.l, 1], [q.l + 34, 0]]) {
    const [s, e] = nouAtac('campana', 'cementiri', 0, lluny, { r: 1 });
    Object.assign(e, { n: 0, wait: 0 });
    let mal = 0;
    let roda = 0;
    for (let i = 0; i < 60 * 6 && !(e.bat && e.bat.f === 2) && !(e.left && e.wait < 0.3); i++) {
      [s.hero.x, s.hero.y] = [e.x, e.y + lluny];
      const L = mira(s, 1 / 60);
      mal += mals(L);
      if (e.bat && e.bat.f === 1) roda++;
    }
    assert.ok(roda > 60, `${lluny}: ${roda}`);
    assert.equal(mal, cops, `a ${lluny}`);
    // Després el llança, avisant on; hi queda clavat, i és quan més mal rep
    if (!cops) {
      const m = s.marks.find((v) => v.k === 'batall');
      assert.ok(m && m.r === q.r2);
      [s.hero.x, s.hero.y] = [e.x - 90, e.y - 60];
      const L = mira(s, 0.5);
      assert.ok(!mals(L) && e.bat && e.bat.f === 3 && e.daze > q.clavada - 0.6);
      mira(s, q.clavada + 0.2);
      assert.ok(!e.bat, 'i el recupera');
    }
  }
});

test('l’Eixam, la Flor desclosa: els pètals van i tornen, s’hi passa pel mig, i tota la corona és un sol cop', () => {
  const q = ED.PETALS;
  const [s, f] = nouAtac('flor', 'panta', 0, 160);
  Object.assign(f, { n: 0, wait: 0 });
  let L = mira(s, 2.6);
  assert.ok(L.some((v) => v.t === 'petals'));
  const P = s.bolts.filter((b) => b.k === 'petal');
  assert.equal(P.length, q.n);
  assert.equal(new Set(P.map((b) => b.serie)).size, 1);
  // Sempre a la mateixa distància d'ella, i repartits: entre l'un i l'altre hi cap l'heroi quan són lluny
  const D = P.map((b) => Math.hypot(b.x - f.x, b.y - f.y));
  assert.ok(Math.max(...D) - Math.min(...D) < 1e-6);
  let lluny = 0;
  for (let i = 0; i < 60 * q.T; i++) {
    [s.hero.x, s.hero.y] = [f.x, f.y + 160];
    mira(s, 1 / 60);
    for (const b of s.bolts) if (b.k === 'petal') lluny = Math.max(lluny, Math.hypot(b.x - f.x, b.y - f.y));
  }
  assert.ok(Math.abs(lluny - q.lluny) < 2, `${lluny}`);
  assert.ok(2 * q.lluny * Math.sin(Math.PI / q.n) - 2 * q.r > 2 * s.hero.r * 1.4, 'hi ha lloc entre pètal i pètal');
  assert.ok(!s.bolts.some((b) => b.k === 'petal'), 'i s’acaben');
});

test('l’Eixam, el Forjador roent: la colada baixa a poc a poc, crema un cop i es fa escòria', () => {
  const q = ED.COLADA;
  const [s, e] = nouAtac('forjador', 'farga', 0, 70, { roent: true });
  Object.assign(e, { n: 0, wait: 0 });
  let L = mira(s, q.avis + 0.1);
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'colada') && L.some((v) => v.t === 'colada'));
  const M = s.marks.filter((m) => m.k === 'colada');
  assert.equal(M.length, q.rius * q.trams);
  assert.equal(new Set(M.map((m) => m.serie)).size, 1, 'un sol cop, encara que en toqui dos trams');
  // De dins cap enfora, un tram darrere l'altre; entre riu i riu hi ha lloc
  const riu = M.filter((m) => m.riu === 1).sort((a, b) => a.tram - b.tram);
  for (let i = 1; i < riu.length; i++) assert.ok(riu[i].t < riu[i - 1].t && Math.hypot(riu[i].x - riu[i - 1].x, riu[i].y - riu[i - 1].y) < q.r * 2, 'és un riu sencer');
  Object.assign(e, { wait: 99 });
  [e.vx, e.vy] = [0, 0];
  [s.hero.x, s.hero.y] = [e.x, e.y - 200];
  mira(s, q.T + q.cada * q.trams + 0.1);
  const B = s.brases.filter((b) => b.riu !== undefined);
  assert.ok(B.length > q.rius * 5 && B.every((b) => b.tram >= 0), `${B.length}`);
  // Quan ja s'ha fet escòria, s'hi pot passar per sobre
  const b = B[B.length - 1];
  for (const [vida, crema] of [[2, 1], [FREDA * 0.9, 0]]) {
    s.brases = [Object.assign(b, { life: vida, gone: false })];
    s.hero.inv = 0;
    [s.hero.x, s.hero.y] = [b.x, b.y];
    s.foes = s.foes.filter((f) => f === e);
    [e.x, e.y] = [b.x, b.y - 300];
    assert.equal(mals(mira(s, 0.1)), crema, `amb ${vida} s`);
  }
});

test('l’Eixam, l’Espantall encès: la baldufa va pel camí que ha ensenyat, i en acabar queda marejat', () => {
  const q = ED.BALDUFA;
  const [s, e] = nouAtac('espantall', 'vila', 0, 60);
  const plans = ED.ESPANTALL.plans[1];
  assert.ok(plans.includes('baldufa') && !ED.ESPANTALL.plans[0].includes('baldufa'));
  Object.assign(e, { n: plans.indexOf('baldufa'), wait: 0 });
  mira(s, 0.1);
  assert.ok(e.st === 'baldufa' && e.gira);
  // L'espiral comença on és ell i es tanca cap a on era l'heroi
  const [a, b] = [cami(e, 0), cami(e, 1)];
  assert.ok(Math.hypot(a[0] - e.x, a[1] - e.y) < 1 && Math.hypot(b[0] - s.hero.x, b[1] - s.hero.y) < q.final + 1);
  assert.equal(mals(mira(s, q.avis - 0.2)), 0, 'l’avís no fa mal');
  let mal = 0;
  let fora = 0;
  for (let i = 0; i < 60 * (q.dura + 0.3) && e.st === 'baldufa'; i++) {
    s.brases.length = 0;
    mal += mals(mira(s, 1 / 60));
    if (e.st === 'baldufa' && e.gira.k > 0) {
      const p = cami(e, e.gira.k);
      fora = Math.max(fora, Math.hypot(p[0] - e.x, p[1] - e.y));
    }
  }
  assert.ok(fora < 1.5, `se’n surt ${fora}`);
  assert.equal(mal, 1, 'quiet al mig, un cop i prou');
  assert.ok(e.daze > q.marejat - 0.3);
});

test('l’Eixam, els caps finals: es desa i es reprèn igual a mig entrar, a mig canviar i a mig atac nou', () => {
  const casos = [
    ['cementiri', 'entra'], ['farga', 'entra'], ['geoda', 'canvi'], ['cementiri', 'fona'], ['panta', 'petals'], ['farga', 'colada'], ['vila', 'baldufa'],
  ];
  for (const [nitId, que] of casos) {
    const s = nit({ nit: nitId, hp: 9999 });
    capA(s);
    mira(s, 1);
    const e = s.boss;
    const hi = () => (que === 'petals' ? s.bolts.some((b) => b.k === 'petal') : que === 'colada' ? s.brases.some((b) => b.riu !== undefined) : e.st === que);
    if (que !== 'entra') {
      entrat(s);
      e.hp = e.maxHp * 0.49;
      for (let i = 0; i < 60 * 60 && !hi(); i++) (e.hp = e.maxHp * 0.49), mira(s, 1 / 60);
      mira(s, 0.4);
    }
    assert.ok(hi(), `${nitId}: ${que}`);
    const v = EIX.repren(EIX.desa(s), s.view);
    for (let i = 0; i < 400; i++) {
      const inp = { x: Math.cos(i * 0.03), y: Math.sin(i * 0.03) };
      EIX.step(s, inp);
      EIX.step(v, inp);
    }
    assert.equal(EIX.desa(v), EIX.desa(s), `${nitId}: ${que}`);
  }
});

// Un mapa amb el portal ja obert, sense haver de vèncer el cap
const portalA = (o = {}, arts = [['tall', 1]]) => {
  const s = nit(o, arts);
  s.fets.espera = 1e9;
  s.mercat.n = 9;
  s.mercat.port = true;
  EIX.obrePortal(s);
  s.foes.length = 0;
  s.events.length = 0;
  return s;
};
// a: el mapa on es vol anar; si no es diu, el del primer portal
const entra = (s, a = null) => {
  const p = a ? s.portal.portes.find((q) => q.a === a) || Object.assign(s.portal.portes[0], { a, dona: null }) : s.portal.portes[0];
  [s.hero.x, s.hero.y] = [p.x, p.y];
  return p;
};

// ---------- L'Eixam: els minicaps ----------

import { picat, abast, garrotada } from '../web/js/eixam-minicaps.js';

const MINIS = [['cementiri', 'gegant'], ['panta', 'cucafera'], ['farga', 'drac']];
// Un minicap a punt d'atacar, a `D` de l'heroi, que ja ha cridat els seus. Torna l'estat i el minicap
const minicap = (id, D, o = {}, e = {}) => {
  const s = camp({ nit: MINIS.find((q) => q[1] === id)[0], hp: 9999, ...o });
  return [s, gent(s, id, s.hero.x + D, s.hero.y, { hp: 1e9, maxHp: 1e9, cd: 0, two: true, ...e })];
};
// Passa el temps fins que es queda rendit. Torna el que ha passat
const finsRendit = (s, inp = () => ({ x: 0, y: 0 })) => {
  const L = [];
  for (let i = 0; i < 60 * 12; i++) {
    s.events.length = 0;
    EIX.step(s, inp(s, i));
    L.push(...s.events);
    if (s.events.some((v) => v.t === 'rendit')) return L;
  }
  assert.fail('no es rendeix mai');
};

test('l’Eixam, els enemics forts: venen quan toca, cada mapa té el seu minicap, i com més a prop del final, més junts', () => {
  const V = ED.VIATGE;
  V.forts.dia.slice(0, 3).forEach((dia, m) => {
    const [fort, mini] = ED.NITS[ED.RUTA[m]].elits;
    assert.equal(mini, MINIS[m][1]);
    // El primer és el de sempre i va sol; el minicap ve abans de la meitat del rellotge; i a l'últim terç venen de dos en dos
    assert.deepEqual(dia[0].slice(1), [0]);
    assert.ok(dia.find((d) => d.includes(1))[0] < V.dura * 0.6);
    assert.ok(dia[0][0] >= ED.ABANS, 'els primers dos minuts, cap');
    for (let i = 1; i < dia.length; i++) assert.ok(dia[i][0] > dia[i - 1][0] + 20 && dia[i][0] < V.dura - 20, `${m}: ${dia[i]}`);
    const s = nit({ nit: ED.RUTA[m], hp: 9999 });
    dia.forEach(([, ...qui], n) => {
      s.foes.length = 0;
      const L = vindran(s, n);
      assert.deepEqual(L.map((e) => e.type), [...qui].sort((a, b) => b - a).map((q) => [fort, mini][q]), `mapa ${m}, ${n}`);
      // Un sol avís: el del minicap, si n'hi ha
      assert.deepEqual(L.filter((e) => !e.i && !e.darrere && !e.escorta).length, 1);
      assert.deepEqual(L.map((e) => !!e.darrere), L.map((e) => qui.includes(1) && e.type === fort));
    });
    assert.equal(mira(s, 5).filter((e) => e.t === 'elit').length, 0, 'i entremig, cap');
  });
  // Amb el portal obert en continuen venint, cada cop més de pressa
  const p = portalA({ hp: 9999 });
  p.clock.elite = 0.01;
  assert.deepEqual(mira(p, 0.1).filter((e) => e.t === 'elit').map((e) => e.type), ['gegant', 'banyut']);
  const [a, b] = [p.clock.elite, (p.mes = 60, (p.clock.elite = 0.01), mira(p, 0.1), p.clock.elite)];
  assert.ok(b < a && b >= V.forts.min - 0.2, `${a} → ${b}`);
});

test('l’Eixam, els minicaps: avisen, ataquen i es queden rendits; equivocar-se costa un sol cop, i qui se n’aparta no en rep cap', () => {
  for (const [, id] of MINIS) {
    const d = ED.FOES[id];
    const cop = d.dmg + ED.VIATGE.cop[MINIS.findIndex((q) => q[1] === id)];
    for (const ferit of [false, true]) {
      // Quiet davant seu
      const [s, e] = minicap(id, 40, {}, ferit ? { hp: 4e8 } : {});
      assert.equal(picat(e), ferit);
      const hp = s.hero.hp;
      const L = finsRendit(s);
      const quan = (t) => L.findIndex((v) => v.t === t);
      assert.ok(quan('avis') >= 0 && quan('avis') < quan(d.ai) && quan(d.ai) < quan('rendit'), `${id}: ${L.map((v) => v.t)}`);
      assert.ok(e.wait === 0 && e.st === null && Math.abs(e.daze - d.rendit) < 0.05, `${id}: ${e.st}, ${e.daze}`);
      assert.equal(L.filter((v) => v.t === 'mal').length, 1, `${id}${ferit ? ', ferit' : ''}: quiet, un cop`);
      assert.ok(hp - s.hero.hp === cop || (id === 'drac' && hp - s.hero.hp === cop - 1), `${id}: ${hp - s.hero.hp}`); // una espurna fa una mica menys de mal
      // Rendit: ni es mou ni fa mal de tocar, i rep més
      s.marks.length = s.bolts.length = s.brases.length = 0;
      s.hero.inv = 0;
      [s.hero.x, s.hero.y] = [e.x, e.y];
      const [x, y] = [e.x, e.y];
      assert.equal(mira(s, d.rendit * 0.6).filter((v) => v.t === 'mal').length, 0, `${id}: rendit no fa mal`);
      assert.ok(Math.hypot(e.x - x, e.y - y) < 3 && e.daze > 0, id);
      const h0 = e.hp;
      EIX.fereix(s, e, 100, { by: 'prova' });
      const daze = e.daze;
      e.daze = 0;
      const h1 = e.hp;
      EIX.fereix(s, e, 100, { by: 'prova' });
      assert.ok(Math.abs((h0 - h1) / (h1 - e.hp) - ED.MINICAP.rendit) < 0.01, id);
      // I després torna a caminar, i a atacar
      e.daze = daze;
      e.cd = Math.min(e.cd, 0.2);
      [s.hero.x, s.hero.y] = [e.x + 60, e.y];
      assert.ok(finsRendit(s).some((v) => v.t === 'avis'), id);
    }
  }
});

test('l’Eixam, el Gegant: gira cap a l’heroi, costa de fer-lo girar cua, s’emporta els altres i ningú no l’atura', () => {
  const d = ED.FOES.gegant;
  // Corre una mica més que l'heroi: qui se'n va de dret quan avisa, se n'escapa; qui s'espera, no
  for (const [espera, cops] of [[0, 0], [2.2, 1]]) {
    const [s, e] = minicap('gegant', 60);
    let gir = 0;
    let an = null;
    const L = finsRendit(s, (q, i) => {
      if (e.st === 'balla') {
        if (an != null) gir = Math.max(gir, Math.abs(Math.atan2(Math.sin(e.an - an), Math.cos(e.an - an))));
        an = e.an;
      }
      return i / 60 < espera ? { x: 0, y: 0 } : { x: -1, y: 0 };
    });
    assert.equal(L.filter((v) => v.t === 'mal').length, cops, `espera ${espera} s`);
    assert.ok(gir <= d.balla.gira / 60 + 1e-6, 'no gira de cop');
  }
  // El que té al voltant rep, però ni els altres forts ni ell mateix
  const [q, g] = minicap('gegant', 60);
  const r = gent(q, 'rata', q.hero.x + 60, q.hero.y + 14, { hp: 1e6, maxHp: 1e6 });
  const b = gent(q, 'banyut', q.hero.x + 60, q.hero.y - 14, { hp: 1e6, maxHp: 1e6, cd: 99 });
  passa(q, d.avis + 0.1);
  assert.equal(g.st, 'balla');
  assert.equal(abast(g, d), d.balla.r);
  g.stun = 2;
  passa(q, 0.7);
  assert.ok(g.st === 'balla' && g.stun === 0, 'estabornir-lo no l’atura');
  assert.ok(r.hp < 1e6 && b.hp === 1e6 && g.hp === 1e9, `${r.hp} ${b.hp} ${g.hp}`);
  assert.ok(q.by.ball > 0, 'i el mal és seu');
  // I ferit, balla més estona
  const dura = (hp) => {
    const [p] = minicap('gegant', 60, {}, { hp });
    const T = [];
    for (let i = 0; i < 60 * 9 && T.length < 2; i++) {
      p.events.length = 0;
      EIX.step(p, { x: 0, y: 0 });
      if (p.events.some((v) => v.t === 'balla' || v.t === 'rendit')) T.push(p.t);
    }
    return T[1] - T[0];
  };
  assert.ok(Math.abs(dura(1e9) - d.balla.T) < 0.05 && Math.abs(dura(4e8) - 1.25 * d.balla.T) < 0.05);
});

test('l’Eixam, la Cucafera: mossega allà on anirà l’heroi, un cop rere l’altre, i si cau no queda cap queixalada penjada', () => {
  const d = ED.FOES.cucafera;
  const { n, T, r } = d.queixala;
  for (const [hp, quantes] of [[1e9, n], [4e8, n + 1]]) {
    const [s, e] = minicap('cucafera', 60, {}, { hp });
    const llocs = [];
    // Camina, i a cada avís canvia de costat: cap no l'enxampa
    let costat = 1;
    const L = finsRendit(s, (q) => {
      const m = q.marks.find((v) => v.k === 'mos');
      if (m && !llocs.includes(m)) {
        llocs.push(m);
        costat = -costat;
      }
      return { x: 0, y: costat };
    });
    assert.equal(llocs.length, quantes);
    assert.equal(L.filter((v) => v.t === 'mal').length, 0, 'fent el salt, no l’enxampa');
    assert.ok(llocs.every((m) => m.T === T && m.r === r && Math.hypot(m.x - e.x, m.y - e.y) <= d.queixala.lluny + 1));
    assert.ok(new Set(llocs.map((m) => m.serie)).size === 1 && e.cap, 'totes d’un mateix atac, i el cap s’hi queda');
    passa(s, d.rendit + d.queixala.torna + 0.1);
    assert.equal(e.cap, null, 'i després el recull');
  }
  // Va cap on camina l'heroi, no cap on és
  const [s] = minicap('cucafera', 60);
  passa(s, d.avis + 0.05, { x: 0, y: 1 });
  assert.ok(s.marks[0].y > s.hero.y + 12, `${s.marks[0].y} ${s.hero.y}`);
  // Si cau a mig atac
  const [q, c] = minicap('cucafera', 40);
  passa(q, d.avis + 0.1);
  assert.equal(q.marks.length, 1);
  EIX.fereix(q, c, 1e12, { by: 'prova' });
  assert.ok(c.dead && !q.marks.length);
});

test('l’Eixam, el Drac: la traca surt en rotllanes lentes amb un forat, i per on passa crema el terra', () => {
  const d = ED.FOES.drac;
  const { n, raig, buit, v, r, foc } = d.traca;
  for (const [hp, quantes] of [[1e9, n], [4e8, n + 1]]) {
    const [s, e] = minicap('drac', 145, {}, { hp, st: 'avis', wait: 0.01 });
    const sal = [];
    let brases = 0;
    for (let i = 0; i < 60 * 6 && !(e.daze > 0); i++) {
      s.events.length = 0;
      EIX.step(s, { x: 0, y: 0 });
      brases = Math.max(brases, s.brases.length);
      if (s.events.some((q) => q.t === 'salva')) sal.push(s.bolts.slice(-raig));
    }
    assert.equal(sal.length, quantes);
    assert.ok(brases > 2);
    const forats = sal.map((L) => {
      assert.ok(L.length === raig && L.every((b) => Math.abs(Math.hypot(b.vx, b.vy) - v) < 1e-6 && v < EIX.R.speed), 'més lentes que l’heroi');
      const an = L.map((b) => Math.atan2(b.vy, b.vx)).sort((a, b) => a - b);
      const salts = an.map((a, i) => (i ? a - an[i - 1] : a - an[an.length - 1] + 2 * Math.PI));
      const gran = Math.max(...salts);
      assert.ok(Math.abs(gran - ((buit + 1) * 2 * Math.PI) / (raig + buit)) < 1e-6, `${gran}`);
      const k = salts.indexOf(gran);
      return an[k] - gran / 2;
    });
    // El forat va girant sempre cap al mateix costat
    const gir = forats.slice(1).map((a, i) => Math.atan2(Math.sin(a - forats[i]), Math.cos(a - forats[i])));
    assert.ok(gir.every((g) => Math.abs(Math.abs(g) - d.traca.gira) < 1e-6 && Math.sign(g) === Math.sign(gir[0])), gir.join(' '));
  }
  assert.ok(foc[1] < 12 && foc[2] < 3);
});

test('l’Eixam, els minicaps: com més tard venen, més atacs encadenen; però si encerten, prou', () => {
  const { cadena, seguit } = ED.MINICAP;
  assert.ok(cadena[0] === 0 && cadena.every((n, i) => !i || n >= cadena[i - 1]), 'el primer, un atac i prou');
  const TOTS = [...MINIS.map((q) => q[1]), 'troll', 'talp'];
  for (const id of TOTS) for (const rang of [0, 1, 3, 9]) {
    const nit = Object.keys(ED.NITS).find((k) => ED.NITS[k].elits && ED.NITS[k].elits[1] === id);
    const fa = (toca) => {
      const s = camp({ nit, hp: 9999 });
      const e = gent(s, id, s.hero.x + 60, s.hero.y, { hp: 1e9, maxHp: 1e9, cd: 0, two: true, rang });
      const temps = [];
      let avisos = 0;
      for (let i = 0; i < 60 * 25; i++) {
        s.events.length = 0;
        EIX.step(s, { x: 0, y: 0 });
        if (!toca && e.st !== 'avis') s.hero.y = e.y + (Math.floor(i / 12) % 2 ? 190 : -190); // no l'enxampen mai
        for (const v of s.events) if (v.t === 'avis') avisos++, temps.push(e.wait);
        if (s.events.some((v) => v.t === 'rendit')) return [avisos, temps, e];
      }
      assert.fail(`${id}, ${rang}: no es rendeix mai`);
    };
    const quants = 1 + cadena[Math.min(rang, cadena.length - 1)];
    const [n, T, e] = fa(false);
    assert.equal(n, quants, `${id}, ${rang}: ${n} avisos`);
    // Els que encadena avisen menys estona, però avisen
    assert.ok(T.slice(1).every((w) => Math.abs(w - ED.FOES[id].avis * seguit) < 0.03 && w > 0.25), `${id}: ${T}`);
    assert.ok(e.cadena === null && e.daze > 0, id);
    assert.equal(fa(true)[0], 1, `${id}, ${rang}: si encerta, es rendeix`);
  }
});

test('l’Eixam, els minicaps: a mitja vida bramen un sol cop, i els seus surten al voltant de l’heroi i deixen un pas obert', () => {
  const { crida } = ED.MINICAP;
  for (const rang of [0, 2, 9]) {
    const [s, e] = minicap('gegant', 90, {}, { two: false, cd: 99, rang });
    mira(s, 0.5);
    assert.ok(!e.st && !e.two, 'sencer, no');
    e.hp = 4e8;
    const abans = s.foes.length;
    const L = mira(s, crida.T + 0.05);
    assert.deepEqual(L.filter((v) => v.t === 'brama' || v.t === 'criden').map((v) => v.t), ['brama', 'criden']);
    const nous = s.foes.slice(abans);
    assert.equal(nous.length, Math.min(crida.n[2], crida.n[0] + crida.n[1] * rang));
    assert.ok(nous.every((q) => q.neix > 0 && Math.abs(Math.hypot(q.x - s.hero.x, q.y - s.hero.y) - crida.r) < 6), 'surten de terra, a la mateixa distància');
    assert.ok(!L.some((v) => v.t === 'mal'), 'bramar no fa mal');
    // El pas: al costat contrari del minicap
    const an = nous.map((q) => Math.atan2(q.y - s.hero.y, q.x - s.hero.x));
    assert.ok(an.every((a) => Math.abs(Math.abs(a) - Math.PI) > crida.obert / 2 - 0.1), an.join());
    // I no hi torna
    assert.ok(!mira(s, 6).some((v) => v.t === 'brama') && e.two);
  }
});

test('l’Eixam, els minicaps: cap no es fa etern: es van cansant, i cada un que ve corre una mica més', () => {
  const [espera, cada] = ED.MINICAP.cansa;
  const [s, e] = minicap('gegant', 300, {}, { cd: 1e9, stun: 0 });
  const rep = () => {
    const h = e.hp;
    EIX.fereix(s, e, 100, { by: 'prova' });
    return h - e.hp;
  };
  const primer = rep();
  s.t += espera;
  assert.ok(Math.abs(rep() / primer - 1) < 0.02, 'els primers segons, com sempre');
  s.t += cada;
  assert.ok(Math.abs(rep() / primer - 2) < 0.02, 'i després, cada vegada més');
  // De debò, en una partida d'un sol mapa: el rang puja d'un en un, i amb els graus se'n comença més amunt
  for (const grau of [0, 2]) {
    const u = nit({ hp: 9999, un: true, grau });
    const V = [];
    for (let n = 0; V.length < 3; n++) V.push(...vindran(u, n).filter((q) => ED.FOES[q.type].mini).map((q) => u.foes.find((m) => m.id === q.id)));
    assert.deepEqual(V.slice(0, 3).map((q) => q.rang), [grau, grau + 1, grau + 2]);
    assert.ok(V[2].fast > V[0].fast);
  }
});

test('l’Eixam: qui no es mou ho paga: l’eixam l’ensuma, i la terra s’obre al seu voltant; qui camina, no', () => {
  const Q = ED.ENSUMA;
  const fa = (inp, secs, o = {}) => {
    const s = nit({ hp: 9999, un: true, ...o });
    s.clock.terra = 0;
    EIX.posaHora(s, 60);
    const L = mira(s, secs, inp);
    return { s, L, surten: L.filter((v) => v.t === 'obre_terra').length, mal: 9999 - s.hero.hp };
  };
  const quiet = fa({ x: 0, y: 0 }, 20);
  const camina = fa({ x: 1, y: 0.2 }, 20);
  assert.ok(quiet.surten >= 4 && camina.surten === 0, `${quiet.surten}, ${camina.surten}`);
  assert.ok(EIX.ensumat(quiet.s) === 1 && EIX.ensumat(camina.s) === 0);
  assert.ok(quiet.mal > camina.mal && quiet.mal >= 4, `${quiet.mal} ${camina.mal}`);
  // Una estona curta, la del molinet, no compta; fer voltes petites al mateix tros, sí que compta
  assert.equal(EIX.ensumat(fa({ x: 0, y: 0 }, Q.des - 0.3).s), 0);
  const voltes = nit({ hp: 9999, un: true });
  for (let i = 0; i < 60 * 9; i++) EIX.step(voltes, { x: Math.cos(i / 9), y: Math.sin(i / 9) });
  assert.equal(EIX.ensumat(voltes), 1, 'fer voltes al mateix tros no val');
  for (let i = 0; i < 60; i++) EIX.step(voltes, { x: 1, y: 0 });
  assert.equal(EIX.ensumat(voltes), 0, 'i en moure’s de debò, s’acaba');
  // Cap no surt a sobre de l'heroi, i tenen el mateix temps per sortir de terra que els altres
  const [, , , , prop] = Q.terra;
  const s = nit({ hp: 9999, un: true });
  s.clock.terra = s.slots.length = 0;
  EIX.posaHora(s, 60);
  let vist = 0;
  for (let i = 0; i < 60 * 14; i++) {
    s.events.length = 0;
    EIX.step(s, { x: 0, y: 0 });
    if (!s.events.some((v) => v.t === 'obre_terra')) continue;
    for (const v of s.events.filter((q) => q.t === 'surt')) vist++, assert.ok(Math.hypot(v.x - s.hero.x, v.y - s.hero.y) >= prop - 1);
  }
  assert.ok(vist > 12, `${vist}`);
  // Amb un cap final, no: és el seu moment
  const b = nit({ hp: 9999 });
  b.clock.terra = 0;
  capA(b);
  mira(b, 0.5);
  assert.ok(b.boss && !mira(b, 15).some((v) => v.t === 'obre_terra'));
});

test('l’Eixam, un sol mapa: als dos primers minuts hi ha feina: més gent i, de seguida, més d’una mena; però no es puja més de pressa', () => {
  const [a, b] = [ED.UN.corba.gent, ED.UN.corba.llum];
  assert.ok(ED.corba(a, 60 / ED.UN.dura) >= 0.15 && ED.corba(a, 110 / ED.UN.dura) >= 0.28, 'la pujada');
  assert.ok(ED.corba(b, 0.15) < 0.7 && ED.corba(b, 1) === 1, 'i cada un dona menys');
  for (const id of ['cementiri', 'panta', 'farga', 'vila', 'geoda']) {
    const s = EIX.create({ seed: 4, nit: id, hp: 9999, un: true });
    s.fets.espera = 1e9;
    EIX.posaHora(s, 50);
    const menes = new Set();
    let n = 0;
    for (let i = 0; i < 40; i++) {
      mira(s, 1, { x: 1, y: Math.sin(i / 3) });
      for (const e of s.foes) if (!ED.FOES[e.type].elit && !ED.FOES[e.type].manso) menes.add(e.type);
      n = Math.max(n, s.foes.length);
    }
    assert.ok(menes.size >= 2, `${id}: ${[...menes]}`);
    assert.ok(n >= 22, `${id}: ${n} alhora`);
  }
});

test('l’Eixam, els minicaps: el viatge es desa i es reprèn a mig atac, i si es queden enrere ho deixen córrer', () => {
  for (const [, id] of MINIS) for (const ferit of [false, true]) {
    for (const t of [0.4, 1.2, 1.9, 2.6, 3.4, 4.6]) {
      const [s] = minicap(id, 60, {}, ferit ? { hp: 4e8 } : {});
      passa(s, t, { x: 0.3, y: 0.4 });
      const u = EIX.repren(EIX.desa(s), s.view);
      assert.equal(EIX.desa(u), EIX.desa(s), `${id}, ${t}`);
      passa(s, 3, { x: 0.2, y: -0.5 });
      passa(u, 3, { x: 0.2, y: -0.5 });
      assert.equal(EIX.desa(u), EIX.desa(s), `${id}, ${t}, continuant`);
    }
    const [s, e] = minicap(id, 60);
    passa(s, ED.FOES[id].avis + 0.3);
    assert.equal(e.st, ED.FOES[id].ai);
    s.hero.x += 900;
    passa(s, 1 / 60);
    assert.ok(e.st === null && e.cap === null && !e.daze && !s.marks.length && Math.abs(e.x - s.hero.x) < s.view[0] + 60, id);
  }
});

// Quants enemics pot haver-hi alhora en un moment del mapa, sense els forts
const gentAlhora = (id, tm) => {
  const s = EIX.create({ seed: 7, nit: id, hp: 9999 });
  s.slots.length = 0;
  s.fets.espera = 1e9;
  EIX.posaHora(s, Math.max(0, tm - 25));
  mira(s, 25, { x: 1, y: 0 });
  return s.foes.filter((e) => !ED.FOES[e.type].elit).length;
};
test('l’Eixam, el ritme: comença amb pocs, la multitud arriba al final i llavors no afluixa', () => {
  const V = ED.VIATGE;
  for (const id of ED.RUTA.slice(0, 3)) {
    // Quanta gent hi ha alhora, sense que en caigui cap
    const gent2 = (tm, secs) => {
      const s = EIX.create({ seed: 6, nit: id, hp: 9999 });
      s.slots.length = 0;
      s.fets.espera = 1e9;
      EIX.posaHora(s, tm);
      // El moment que n'hi ha més: a la Farga, les bombes que encén el Drac en fan caure un munt de cop
      let n = 0;
      for (let i = 0; i < secs; i++) mira(s, 1, { x: 1, y: 0 }), (n = Math.max(n, s.foes.length));
      return n;
    };
    const [aviat, mig, tard] = [gent2(20, 25), gent2(135, 25), gent2(260, 25)];
    const k = id === ED.RUTA[0] ? 2 : 1.15; // al primer mapa, la pujada és molt més forta
    assert.ok(aviat * k < mig && mig * k < tard, `${id}: ${aviat}, ${mig}, ${tard}`);
  }
  // Al primer mapa, al primer minut ja hi ha feina (qui es quedava quiet s'avorria), i a l'últim n'hi ha més de cinc vegades més
  const [primer, ultim] = [gentAlhora('cementiri', 45), gentAlhora('cementiri', 275)];
  assert.ok(primer >= 20 && primer < 34 && ultim > primer * 5, `${primer}, ${ultim}`);
  // A la meitat del mapa encara no hi ha ni un terç de la gent del final: la multitud no arriba massa aviat
  assert.ok(gentAlhora('cementiri', 150) < ultim / 3, `a la meitat, massa gent: ${gentAlhora('cementiri', 150)} de ${ultim}`);
  assert.ok(V.desperta <= 90, 'l’eixam es desperta al final');
  // L'onada: quan l'eixam es desperta, una bona colla de cop
  const s = nit({ hp: 9999 });
  EIX.posaHora(s, V.dura - V.desperta - 0.05);
  const abans = s.foes.length;
  const L = mira(s, 0.1);
  assert.ok(L.some((e) => e.t === 'desperta') && s.foes.length >= abans + V.brot, `${abans} → ${s.foes.length}`);
});

test('l’Eixam, el cap final té el seu espai: l’eixam es retira, silenci, surt amb uns pocs i els altres tornen a poc a poc', () => {
  const V = ED.VIATGE;
  const C = V.cap;
  for (const [id, forts] of [['cementiri', ['banyut', 'gegant']], ['panta', ['gripau_vell', 'cucafera']], ['farga', ['espinos_gros', 'drac']]]) {
    const s = nit({ hp: 9999, nit: id });
    const h = s.hero;
    const comu = Object.keys(ED.NITS[id].etapes[3].mix)[0];
    for (let i = 0; i < 90; i++) gent(s, comu, h.x + Math.cos(i) * (50 + i), h.y + Math.sin(i) * (50 + i));
    const F = forts.map((type, i) => gent(s, type, h.x + 90 - 180 * i, h.y + 20, { cd: 99 }));
    F[0].hp = F[0].maxHp * 0.4;
    s.gems.push({ x: h.x + 70, y: h.y + 40, v: 1, sp: 0 });
    const vius = () => s.foes.filter((e) => !e.dead && !e.boss);
    const queden = () => vius().filter((e) => e.dir == null).length;
    EIX.posaHora(s, V.dura - C.retira - 0.02);
    assert.ok(mira(s, 0.1).some((e) => e.t === 'retirada'), id);
    // Cada cop n'hi ha menys, i no en ve cap de nou
    const ids = new Set(vius().map((e) => e.id));
    for (let i = 0, abans = queden() + 1; i < 4; i++) {
      passa(s, 2);
      assert.ok(queden() < abans, `${id}: ${abans} → ${queden()}`);
      assert.ok(vius().every((e) => ids.has(e.id)), `${id}: no n’ha de venir cap de nou`);
      abans = queden();
    }
    assert.ok(F.every((e) => e.dead || e.dir == null), `${id}: els forts, els últims`);
    // A zero ja no en queda cap que no marxi, la llum del camp ve sola i qui anava ferit ha deixat el cofre
    const L = mira(s, 4);
    assert.ok(L.some((e) => e.t === 'temps') && queden() === 0, id);
    assert.ok(s.gems.every((g) => g.on), id);
    if (!F[0].dead || F[0].left) assert.ok(L.some((e) => e.t === 'deixa_cofre'), `${id}: el fort ferit deixa el cofre`);
    // El cap no surt fins que el camp és buit, i surt acompanyat de pocs
    let t = 0;
    for (; t < V.ve + C.espera + 0.1 && !s.boss; t += 1 / 60) {
      passa(s, 1 / 60);
      if (!s.boss) assert.ok(vius().every((e) => e.dir != null || ED.FOES[e.type].manso), `${id}: el silenci`);
    }
    assert.ok(s.boss && t > V.ve - 0.2, `${id}: ${t}`);
    assert.ok(vius().length <= C.amb + 6, `${id}: surt amb ${vius().length}`);
    // Una bona estona, gairebé a soles (els que crida ell mateix a part). Després avisen, i tornen
    const pocs = () => vius().filter((e) => e.type !== ED.NITS[id].esbart && !e.feed);
    s.boss.hp = s.boss.maxHp = 1e12;
    s.clock.spawn = 0;
    assert.equal(EIX.tornada(s), 0);
    let mes = 0;
    let qui = '';
    let torna = 0;
    for (let i = 0; i < (C.sols + 5) * 60 && !torna; i++) {
      if (mira(s, 1 / 60).some((e) => e.t === 'tornen')) torna = s.clock.cap;
      s.pending = 0;
      if (i > 240 && pocs().length > mes) (mes = pocs().length), (qui = pocs().map((e) => e.type).sort().join(' '));
    }
    assert.ok(Math.abs(torna - C.sols) < 0.1 && mes <= C.pocs + 4, `${id}: tornen als ${torna} s, i abans n’hi havia fins a ${mes}: ${qui}`);
    // (al Forjador, les seves bombes li treuen una part de la vida: que no hi caigui abans d'hora)
    const viu = (T) => {
      for (let i = 0; i < T; i++) (s.boss.hp = s.boss.maxHp), passa(s, 1);
    };
    viu(C.torna / 2);
    const mig = EIX.tornada(s);
    viu(C.torna / 2 + 1);
    assert.ok(mig > 0.3 && mig < 0.7 && EIX.tornada(s) === 1, `${id}: ${mig} → ${EIX.tornada(s)}`);
    assert.ok(pocs().length > mes * 1.4, `${id}: ${mes} → ${pocs().length}`);
  }
});

test('l’Eixam: amb un cap final al camp, la pantalla s’hi decanta perquè hi càpiguen tots dos, i en caure torna a lloc', () => {
  const s = camp({ hp: 9999 });
  assert.deepEqual(s.mira, [0, 0]);
  const e = capQuiet(s, 'campana', s.hero.x + 60, s.hero.y - 190);
  for (let i = 0; i < 240; i++) (e.x = s.hero.x + 60), (e.y = s.hero.y - 190), passa(s, 1 / 60);
  assert.ok(s.mira[0] > 10 && s.mira[0] <= EIX.R.mira[0] && s.mira[1] < -60 && s.mira[1] >= -EIX.R.mira[1], `${s.mira}`);
  // El que en surt al voltant, també surt de fora de la pantalla de debò
  for (let i = 0; i < 60; i++) {
    const [x, y] = EIX.vorera(s);
    assert.ok(Math.abs(x - s.hero.x - s.mira[0]) >= s.view[0] || Math.abs(y - s.hero.y - s.mira[1]) >= s.view[1]);
  }
  venc(s, e);
  passa(s, 4);
  assert.ok(Math.abs(s.mira[0]) < 1 && Math.abs(s.mira[1]) < 1, `${s.mira}`);
});

test('l’Eixam: un cap final es cansa, i com més dura el combat més mal li fa tot', () => {
  const [de, en] = ED.VIATGE.cap.cansa;
  const cop = (s, e) => {
    const abans = e.hp;
    EIX.fereix(s, e, 100, { by: 'prova' });
    return abans - e.hp;
  };
  const s = camp({ hp: 9999 });
  const e = capQuiet(s, 'campana', s.hero.x, s.hero.y - 120);
  e.maxHp = e.hp = 1e9;
  s.clock.cap = de - 1;
  const un = cop(s, e);
  assert.ok(un > 0);
  s.clock.cap = de + 2 * en;
  assert.ok(Math.abs(cop(s, e) / un - 3) < 1e-6, 'no es cansa');
  // Els altres, no
  const r = gent(s, 'gegant', s.hero.x + 60, s.hero.y, { hp: 1e9, maxHp: 1e9 });
  const [a, b] = [cop(s, r), ((s.clock.cap = 0), cop(s, r))];
  assert.equal(a, b);
  // I al far, amb el seu propi compte
  const f = nit({ nit: 'far', hp: 9999 });
  f.tm = ED.FAR.cansa[0];
  assert.equal(EIX.cansat(f), 1);
  f.tm += ED.FAR.cansa[1];
  assert.equal(EIX.cansat(f), 2);
});

test('l’Eixam, el Pic de miner: el que deixa no s’escampa per tot el camp', () => {
  const s = camp({ hp: 9999 }, [['pic', 3]]);
  for (let i = 0; i < 6000; i++) {
    const a = i * 0.7;
    EIX.fereix(s, gent(s, 'rata', s.hero.x + Math.cos(a) * 90, s.hero.y + Math.sin(a) * 90), 1e9, { by: 'prova' });
    if (i % 40 === 0) passa(s, 1 / 60);
    s.foes = s.foes.filter((e) => !e.dead);
  }
  passa(s, 1 / 60);
  const n = (k) => s.picks.filter((p) => p.k === k && p.life == null).length;
  assert.ok(n('cor') > 2 && n('cor') <= ED.PIC.cor && n('iman') <= ED.PIC.iman, `${n('cor')} cors i ${n('iman')} imants`);
});
test('l’Eixam, el portal: triga un moment a obrir-se, s’hi entra quedant-s’hi a dins i no s’hi passa sense voler', () => {
  const s = portalA({ hp: 9999 });
  assert.ok(!EIX.obertPortal(s));
  entra(s);
  passa(s, ED.VIATGE.portal.obre - 0.1);
  assert.ok(s.phase === 'joc' && s.portal.dins === 0, 'encara no és obert');
  // Passar-hi per sobre no n'hi ha prou
  passa(s, 0.4);
  assert.ok(EIX.obertPortal(s) && s.portal.dins > 0 && s.phase === 'joc');
  s.hero.x += 60;
  passa(s, 1);
  assert.equal(s.portal.dins, 0);
  assert.equal(s.phase, 'joc');
  // Quedar-s'hi, sí
  entra(s);
  const L = mira(s, ED.VIATGE.portal.entra + 0.1);
  assert.equal(s.phase, 'passa');
  assert.deepEqual(L.filter((v) => v.t === 'passa').map((v) => v.mapa), [0]);
  // Mentre el travessa, res no li pot fer mal i ja no mana el dit
  gent(s, 'rata', s.hero.x, s.hero.y, { hp: 1e6, mass: 1e6 });
  const hp = s.hero.hp;
  mira(s, ED.VIATGE.portal.passa - 0.2, { x: 1, y: 0 });
  assert.ok(s.hero.hp === hp && Math.hypot(s.hero.x - s.portal.x, s.hero.y - s.portal.y) < 6);
});

test('l’Eixam, el viatge: a l’altra banda del portal hi ha el mapa següent, amb tot el que es porta', () => {
  const s = portalA({ seed: 6, hp: 10, revives: 1 }, [['tall', 3], ['orbes', 2], ['cor', 1]]);
  porta(s, 'llima', 3);
  Object.assign(s, { level: 17, xp: 5, need: EIX.needOf(17), gold: 321, kills: 900, punts: 1500, lit: 3, encesos: 3, foses: 1 });
  s.tro.vistos = 6;
  s.tro.nMapa = 6;
  Object.assign(s.slots[0], { mes: 2, m: { tall: { dmg: 0.4 } } });
  EIX.refresca(s);
  s.hero.hp = s.hero.maxHp - 5;
  const [hp, seed, t] = [s.hero.hp, s.seed, s.t];
  const abans = JSON.stringify([s.slots.map((a) => [a.ids, a.lvl, a.mes, a.m]), s.level, s.xp, s.need, s.gold, s.kills, s.foses, s.tro.n, s.tro.vistos, s.revives]);
  // El tresor i els cofres que encara eren a terra també passen
  s.picks.push({ k: 'tresor', x: 300, y: 0, t: 0 }, { k: 'cofre', x: -300, y: 0, t: 0 }, { k: 'moneda', x: 0, y: 300, t: 0 });
  entra(s, 'panta').dona = null; // el regal té la seva prova
  s.portal.t = ED.VIATGE.portal.obre;
  const L = mira(s, ED.VIATGE.portal.entra + ED.VIATGE.portal.passa + 0.1);
  const a = L.find((v) => v.t === 'arriba');
  assert.deepEqual([a.mapa, a.nit, s.mapa, s.nit, s.phase], [1, 'panta', 1, 'panta', 'joc']);
  assert.ok(a.fet.morts === 900 && a.fet.cofres === 6 && a.fet.t > 0);
  assert.equal(JSON.stringify([s.slots.map((q) => [q.ids, q.lvl, q.mes, q.m]), s.level, s.xp, s.need, s.gold, s.kills, s.foses, s.tro.n, s.tro.vistos, s.revives]), abans);
  assert.deepEqual([s.tresors, s.chests, s.picks.length], [1, 1, 0]);
  // El mapa comença de nou: rellotge, fanals, terreny i enemics propis
  assert.ok(s.tm < 0.2 && s.mes === 0 && s.portal === null && s.lit === 0 && s.encesos === 3 && s.tro.nMapa === 0);
  assert.ok(s.seed !== seed && s.t > t);
  assert.ok(s.foes.length === 5 && s.foes.every((e) => e.type === 'gripau'));
  assert.ok(Math.abs(s.hero.x) < 1 && Math.abs(s.hero.y) < 1);
  assert.equal(s.lamps.length, 1);
  assert.equal(s.lamps[0].need, Math.round(ED.LLUM[0] * ED.VIATGE.llum[1]));
  // I recupera la meitat de la vida que li faltava
  assert.equal(s.hero.hp, hp + Math.ceil(5 * ED.VIATGE.cura[1]));
  // El camí sencer: Cementiri, Pantà, un altre dels d'entremig i, a l'altra banda de l'últim portal, el Far
  const vist = [s.nit];
  for (let i = 0; i < 2; i++) {
    EIX.obrePortal(s);
    s.portal.t = ED.VIATGE.portal.obre;
    entra(s, i ? 'far' : 'farga');
    s.hero.maxHp = 9999;
    s.hero.hp = 5000;
    mira(s, ED.VIATGE.portal.entra + ED.VIATGE.portal.passa + 0.1);
    assert.equal(s.phase, 'joc');
    vist.push(s.nit);
  }
  assert.deepEqual(vist, ['panta', 'farga', 'far']);
  assert.ok(s.far && s.portal === null && s.foes.length === 0 && s.hero.hp === s.hero.maxHp, 'a l’últim combat s’hi arriba amb tota la vida');
  // La mateixa llavor, el mateix viatge; i cada mapa té un terreny diferent
  const camí = (llavor) => {
    const q = EIX.create({ seed: llavor });
    const T = [q.seed];
    for (const n of [1, 2]) EIX.arriba(q, n), T.push(q.seed);
    return T;
  };
  assert.deepEqual(camí(4), camí(4));
  assert.equal(new Set([...camí(4), ...camí(5)]).size, 6);
});

test('l’Eixam, farmejar: amb el portal obert, l’eixam no para de créixer i tot val cada cop més', () => {
  const V = ED.VIATGE;
  const s = portalA({ hp: 9999 });
  assert.equal(EIX.mult(s), 1);
  // Cada vint segons, mig cop més
  let L = mira(s, V.punts.cada - 0.5);
  assert.ok(EIX.mult(s) === 1 && !L.some((v) => v.t === 'mult'));
  L = mira(s, V.punts.cada + 0.2);
  assert.deepEqual([EIX.mult(s), L.filter((v) => v.t === 'mult').map((v) => v.n), s.multMax], [1.5, [1.5], 1.5]);
  // Un enemic i un de fort donen el que diu, pel que valgui en aquell moment
  const val = (type) => {
    const p = s.punts;
    EIX.fereix(s, gent(s, type, 200, 0), 1e9, { by: 'prova' });
    return s.punts - p;
  };
  assert.deepEqual([val('rata'), val('banyut')], [V.punts.mort * 1.5, V.punts.fort * 1.5]);
  // Mentre el cap és viu, creix a poc a poc; amb el portal obert, de debò
  const creix = (amb) => {
    const q = nit({ hp: 9999 });
    if (amb) EIX.obrePortal(q);
    else EIX.posaHora(q, V.dura);
    const p0 = [EIX.pressure(q), EIX.duresa(q)];
    q.clock.boss = 1e9; // el cap no arriba
    passa(q, 10);
    return [EIX.pressure(q) - p0[0], EIX.duresa(q) / p0[1]];
  };
  const [poc, molt] = [creix(false), creix(true)];
  assert.ok(Math.abs(molt[0] - 10 * V.gent.segon) < 1e-6 && Math.abs(poc[0] - molt[0] * V.lent) < 1e-6);
  assert.ok(molt[1] > poc[1] && poc[1] > 1);
  // Com més lluny s'és, més valen els punts d'un enemic
  const lluny = V.punts.fort * [0, 1, 2].map((m) => {
    const q = nit({ nit: ED.RUTA[m] });
    EIX.fereix(q, gent(q, 'banyut', 200, 0), 1e9, { by: 'prova' });
    return q.punts / V.punts.fort;
  }).reduce((a, b) => a + b, 0);
  assert.equal(lluny, V.punts.fort * 6);
});

test('l’Eixam, els mapes: cada un comença més fluix que no acaba l’anterior, però els enemics no paren d’endurir-se, i a cada un els cops treuen més', () => {
  const V = ED.VIATGE;
  const a = (m, tm) => {
    const q = EIX.create({ seed: 5, nit: ED.RUTA[m] });
    EIX.posaHora(q, tm);
    return [EIX.pressure(q), EIX.duresa(q), EIX.etapa(q)];
  };
  for (let m = 0; m < 3; m++) {
    const L = [0, 60, 120, 180, 240, 300].map((t) => a(m, t));
    for (let i = 1; i < L.length; i++) assert.ok(L[i][0] > L[i - 1][0] && L[i][1] > L[i - 1][1], `${ED.RUTA[m]} ${i}`);
    assert.deepEqual(L.map((q) => q[2]), [0, 1, 2, 3, 4, 6], 'una etapa per cada sisena part; amb el cap, l’última');
    if (!m) continue;
    const fi = a(m - 1, V.dura);
    assert.ok(L[0][0] < fi[0] && L[0][1] > fi[1], `${ED.RUTA[m]}: menys gent i més dura`);
  }
  // Com més endavant, més enemics forts
  assert.ok(V.forts.dia[0].length <= V.forts.dia[1].length && V.forts.dia[1].length <= V.forts.dia[2].length);
  // El mal d'una rata a cada mapa
  const mal = [0, 1, 2].map((m) => {
    const q = camp({ nit: ED.RUTA[m] });
    gent(q, 'rata', q.hero.x + 4, q.hero.y);
    mira(q, 0.3);
    return 6 - q.hero.hp;
  });
  assert.deepEqual(mal, V.cop.slice(0, 3).map((c) => 1 + c));
});

test('l’Eixam, el tresor del cap: una troballa i dos artefactes que pugen, tot raro o millor', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const s = nit({ seed }, [['tall', 1], ['orbes', 3], ['cor', 3], ['oli', 2]]);
    s.tresors = 1;
    const G = EIX.obreTresor(s);
    assert.equal(s.tresors, 0);
    assert.equal(G.length, 3);
    assert.ok(G[0].k === 'tro' && TRO.TROBALLES[G[0].id].rar >= 2, G[0].id);
    assert.deepEqual(G.slice(1).map((g) => g.id).sort(), ['oli', 'tall'], 'primer, els que encara han de canviar de forma');
    assert.ok(G.slice(1).every((g) => g.rar >= 2 && g.canvis.length));
    // Amb tot a nivell 3, passen al 4
    const p = nit({ seed }, [['tall', 3], ['orbes', 3], ['cor', 3]]);
    p.tresors = 1;
    const Q = EIX.obreTresor(p);
    assert.ok(Q.length === 3 && Q[1].id !== Q[2].id && Q.slice(1).every((g) => g.mes === 1 && g.rar >= 2));
    assert.equal(p.fondre, true, 'i com que se’n poden fondre dos, el fornal és calent');
  }
});

test('l’Eixam: després d’un cop hi ha un moment de respir, l’escut en para un i el segon alè aixeca un cop', () => {
  const s = nit({ hp: 6 });
  gent(s, 'rata', 0, 0, { hp: 1e6, mass: 1e6 });
  passa(s, 0.1);
  assert.equal(s.hero.hp, 6 - COP);
  passa(s, EIX.R.inv - 0.2);
  assert.equal(s.hero.hp, 6 - COP, 'mentre dura el respir, no en rep cap més');
  const u = nit({ hp: 3 }, [['escut', 1]]);
  const e = gent(u, 'rata', 0, 0, { hp: 1e6, mass: 1e6 });
  passa(u, 0.1);
  assert.equal(u.hero.hp, 3);
  assert.ok(u.events.some((q) => q.t === 'para') && !u.slots[0].shield && e.hp < 1e6);
  const r = nit({ hp: 1, revives: 1 });
  gent(r, 'rata', 0, 0, { hp: 1e6, mass: 1e6 });
  passa(r, 0.05);
  assert.deepEqual([r.phase, r.revives, r.hero.hp], ['joc', 0, 2]);
  r.hero.hp = 1;
  r.hero.inv = 0;
  gent(r, 'rata', r.hero.x, r.hero.y, { hp: 1e6, mass: 1e6 });
  passa(r, 0.05);
  assert.equal(r.phase, 'mort');
});

test('l’Eixam: un cop per partida, qui cau es pot tornar a aixecar', () => {
  const s = nit({ hp: 6 });
  const cau = () => {
    Object.assign(s.hero, { hp: 0.5, inv: 0 });
    const e = gent(s, 'rata', s.hero.x, s.hero.y, { hp: 1e6 });
    passa(s, 0.05);
    e.dead = true;
  };
  assert.ok(!EIX.potTornar(s) && !EIX.torna(s), 'viu, no hi ha res a fer');
  cau();
  assert.ok(s.phase === 'mort' && EIX.potTornar(s));
  // Si es tanca el joc amb el compte enrere en marxa, en tornar-hi encara es pot triar
  const v = EIX.repren(EIX.desa(s));
  assert.ok(v && v.phase === 'mort' && EIX.potTornar(v));
  s.bolts.push({ k: 'os', x: s.hero.x + 20, y: s.hero.y, vx: 0, vy: 0, r: 2, life: 9, dmg: 1 });
  assert.ok(EIX.torna(s));
  assert.ok(s.phase === 'joc' && s.hero.hp === s.hero.maxHp && s.hero.inv >= 3 && !s.bolts.length, 'amb tota la vida, i sense res a sobre');
  s.hero.hp = 0.5;
  gent(s, 'rata', s.hero.x, s.hero.y, { hp: 1e6 });
  passa(s, 1);
  assert.equal(s.phase, 'joc', 'els primers segons, res no li fa mal');
  cau();
  assert.ok(s.phase === 'mort' && !EIX.potTornar(s) && !EIX.torna(s), 'el segon cop ja no');
  assert.equal(EIX.repren(EIX.desa(s)), null, 'i una partida acabada no es reprèn');
});

test('l’Eixam: el ritme, més pausat', () => {
  // Pujar de nivell costa cada cop més, i la multitud arriba cap al final del mapa, no al mig
  for (let n = 1; n < 60; n++) assert.ok(EIX.needOf(n + 1) > EIX.needOf(n));
  const s = nit({});
  const gentA = (t) => { s.tm = t * ED.VIATGE.dura; return EIX.pressure(s); };
  const total = gentA(1);
  assert.ok(gentA(0.5) < total * 0.25 && gentA(0.7) < total * 0.4 && gentA(0.95) > total * 0.95);
  assert.ok(EIX.despert(Object.assign(s, { tm: 230 })) && !EIX.despert(Object.assign(s, { tm: 210 })));
  // Els cops: amb sis mitjos cors, tres cops de res i a terra; i a cada mapa, més
  const { cop } = ED.VIATGE;
  assert.ok(Math.ceil(6 / (1 + cop[0])) === 3 && cop.every((v, i) => !i || v > cop[i - 1]));
  // I tothom més lent que l'heroi, menys els que volen o es llancen
  for (const d of [ED.FOES.rata, ED.FOES.calavera, ED.FOES.llot, ED.FOES.guardia]) assert.ok(d.spd * (ED.RITME.pas[2] + 0.16 + ED.RITME.pas[1]) < EIX.R.speed);
});

test('l’Eixam: cap enemic normal fa mal de lluny: els que ataquen s’hi han de tirar, de prop, i avisen', () => {
  const NORMALS = Object.entries(ED.FOES).filter(([, d]) => !d.cap && !d.elit && !d.tranquil && !d.manso);
  const COPS = NORMALS.filter(([, d]) => d.ai === 'cop');
  assert.deepEqual(COPS.map(([id]) => id).sort(), ['braser', 'calavera', 'diapaso', 'espinos', 'gripau', 'trito']);
  for (const [id, d] of NORMALS) assert.ok(!['tira', 'escup', 'punxes', 'carbons', 'rauca', 'vibra'].includes(d.ai), id);
  for (const [id, d] of COPS) {
    // Comencen a tocar, i no arriben gaire més lluny d'on eren
    assert.ok(d.far <= 34 && d.corre * d.embat <= 36 && d.avis >= 0.4 && d.cansa >= 0.6, id);
    const un = (inp, D = d.far - 2) => {
      const s = camp({ hp: 50 });
      gent(s, id, D, 0, { cd: 0, hp: 1e6, maxHp: 1e6 });
      const L = mira(s, d.avis + d.embat + 0.1, inp);
      assert.equal(s.bolts.length + s.marks.length, 0, `${id}: no llança res`);
      return { L, mal: 50 - s.hero.hp, e: s.foes[0], s };
    };
    const q = un({ x: 0, y: 0 });
    assert.ok(q.mal > 0 && q.L.find((v) => v.t === 'mal').from === id, `${id}: quiet, el toca`);
    assert.ok(q.L.findIndex((v) => v.t === 'avis') < q.L.findIndex((v) => v.t === 'embat'), `${id}: avisa abans`);
    assert.equal(un({ x: 0, y: 1 }).mal, 0, `${id}: de costat, se n’escapa`);
    assert.ok(!un({ x: 0, y: 0 }, d.far + 40).L.some((v) => v.t === 'avis'), `${id}: de lluny, no ataca`);
    // Després es cansa: un moment que no es mou
    mira(q.s, 0.05);
    assert.equal(q.e.st, 'cansat', id);
  }
});

test('l’Eixam: l’eixam és una horda i no una pilota: el que segueix l’heroi és un front ample, i cadascun es fa el seu lloc', () => {
  const corre = (x, y) => {
    const s = EIX.create({ seed: 7, hp: 9999 });
    s.slots.length = 0;
    s.fets.espera = 1e9;
    EIX.posaHora(s, 200);
    mira(s, 24, { x, y });
    const P = s.foes.filter((e) => !ED.FOES[e.type].elit && e.dir == null);
    const darrere = P.filter((e) => (e.x - s.hero.x) * x + (e.y - s.hero.y) * y < 0);
    // De través i de fons, respecte de cap on corre
    const desvia = (f) => {
      const L = darrere.map(f);
      const m = L.reduce((a, b) => a + b, 0) / L.length;
      return Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length);
    };
    let encavallats = 0;
    for (const a of darrere) if (darrere.some((b) => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 0.75)) encavallats++;
    return { part: darrere.length / P.length, n: darrere.length, ample: desvia((e) => (e.x - s.hero.x) * -y + (e.y - s.hero.y) * x), fons: desvia((e) => (e.x - s.hero.x) * x + (e.y - s.hero.y) * y), encavallats: encavallats / darrere.length };
  };
  for (const [x, y] of [[1, 0], [-1, 0], [0, -1]]) {
    const q = corre(x, y);
    assert.ok(q.part > 0.6 && q.n > 25, `el mur creix darrere seu: ${JSON.stringify([x, y, q])}`);
    assert.ok(q.ample > 28 && q.fons > 9 && q.ample > q.fons * 0.8, `és ample: ${JSON.stringify([x, y, q])}`);
    assert.ok(q.encavallats < 0.12, `no van l’un sobre l’altre: ${JSON.stringify([x, y, q])}`);
  }
});

test('l’Eixam: els enemics arriben un a un i en onades, i la majoria del mateix cantó', () => {
  // De quatre partides: en una de sola, l'atzar pot fer que canviïn més de cantó
  let cantons = 0;
  for (const seed of [9, 10, 11, 12]) {
    const s = EIX.create({ seed, hp: 9999 });
    s.slots.length = 0;
    s.fets.espera = 1e9;
    EIX.posaHora(s, 170);
    const nous = [];
    const vistos = new Set(s.foes.map((e) => e.id));
    for (let i = 0; i < 40 * 60; i++) {
      s.clock.lloc = null; // com si s'anés movent: si l'ensumessin, vindrien de tots cantons
      mira(s, 1 / 60);
      for (const e of s.foes) {
        if (vistos.has(e.id)) continue;
        vistos.add(e.id);
        if (!ED.FOES[e.type].elit && e.dir == null && e.type !== 'rata') nous.push([i / 60, Math.atan2(e.y - s.hero.y, e.x - s.hero.x), e.x, e.y]);
      }
      if (s.foes.length > 40) s.foes.splice(0, 20); // que sempre hi càpiga més gent
    }
    assert.ok(nous.length > 60, `en venen ${nous.length}`);
    // Cap bloc: dos que arriben seguits no surten mai enganxats (les rates no compten, que del taüt sí que en surten de tres en tres)
    let junts = 0;
    for (let i = 1; i < nous.length; i++) if (nous[i][0] - nous[i - 1][0] < 0.1 && Math.hypot(nous[i][2] - nous[i - 1][2], nous[i][3] - nous[i - 1][3]) < 12) junts++;
    assert.ok(junts < nous.length * 0.06, `${junts} surten enganxats`);
    // En onades: a estones en venen molts més que a d'altres
    const per = Array.from({ length: 13 }, (_, k) => nous.filter(([t]) => t >= k * 3 && t < k * 3 + 3).length);
    assert.ok(Math.max(...per) >= 2 * Math.max(1, Math.min(...per)), per.join());
    // I per trossos de temps, la majoria del mateix cantó
    for (let k = 0; k < 8; k++) {
      const L = nous.filter(([t]) => t >= k * 5 && t < k * 5 + 5);
      cantons += Math.hypot(L.reduce((a, q) => a + Math.cos(q[1]), 0), L.reduce((a, q) => a + Math.sin(q[1]), 0)) / Math.max(1, L.length) > 0.35;
    }
  }
  assert.ok(cantons >= 20, `${cantons} de 32`);
});

test('l’Eixam: els enemics forts avisen abans d’atacar', () => {
  for (const type of ['banyut', 'taut', 'enterramorts']) {
    const d = ED.FOES[type];
    assert.ok(d.avis >= 0.7, type);
    const s = nit({ hp: 9999 });
    for (let i = 0; i < 6; i++) s.graves.push([70 + i, 0]);
    const e = gent(s, type, 70, 0, { cd: 0 });
    passa(s, 2 / 60);
    assert.equal(e.st, 'avis', type);
    const t0 = s.t;
    while (e.st === 'avis') passa(s, 1 / 60);
    assert.ok(s.t - t0 > d.avis - 0.1, type);
  }
});

test('l’Eixam: el viatge es desa i es reprèn tal com era, també a mig cap final, amb el portal obert i mentre es travessa', () => {
  for (const [seed, t, prep] of [[3, 95], [7, 40, (s) => (s.slots.push(EIX.fusio('perpetu'), EIX.fusio('vendaval'), EIX.fusio('constellacio'), EIX.fusio('ombra')), etapaA(s, 3))], [4, 14, (s) => (s.slots.push(EIX.fusio('volca'), EIX.fusio('carnisser'), EIX.fusio('pluja')), capA(s), (s.clock.boss = 0.5))]]) {
    const s = EIX.create({ seed, hero: 'carter', hp: 9999 });
    if (prep) prep(s);
    EIX.refresca(s);
    const b = createBot(s);
    const avanca = (q, bot, secs) => {
      for (let i = 0; i < secs * 60; i++) {
        EIX.step(q, think(bot));
        q.events.length = 0;
        while (q.pending > 0) EIX.take(q, EIX.offers(q)[0]);
        if (q.forge) EIX.claim(q);
      }
    };
    avanca(s, b, t);
    assert.equal(s.phase, 'joc');
    const text = EIX.desa(s);
    assert.ok(text.length < 400000, `${text.length} lletres`);
    const u = EIX.repren(text, s.view);
    assert.equal(EIX.desa(u), text);
    assert.equal(!!u.boss, !!s.boss);
    if (u.boss) assert.ok(u.foes.includes(u.boss), 'el cap és el mateix que és al camp');
    // I continua exactament igual
    const [b1, b2] = [createBot(s), createBot(u)];
    avanca(s, b1, 12);
    avanca(u, b2, 12);
    assert.equal(EIX.desa(u), EIX.desa(s));
  }
  // Amb el portal obert, a mig travessar-lo i just a l'altra banda
  const p = portalA({ seed: 9, hp: 9999 }, [['tall', 3], ['orbes', 2]]);
  const igual = (q, secs) => {
    const v = EIX.repren(EIX.desa(q), q.view);
    assert.equal(EIX.desa(v), EIX.desa(q));
    passa(q, secs, { x: 0.2, y: 0 });
    passa(v, secs, { x: 0.2, y: 0 });
    assert.equal(EIX.desa(v), EIX.desa(q));
  };
  igual(p, ED.VIATGE.portal.obre + 0.2);
  entra(p);
  passa(p, ED.VIATGE.portal.entra + 0.3);
  assert.equal(p.phase, 'passa');
  igual(p, 0.3);
  passa(p, ED.VIATGE.portal.passa);
  assert.deepEqual([p.phase, p.mapa], ['joc', 1]);
  igual(p, 5);
  // Un desat malmès, d'una altra versió o d'un viatge acabat no serveix
  const text = EIX.desa(EIX.create({ seed: 2 }));
  assert.ok(EIX.repren(text));
  assert.equal(EIX.repren(null), null);
  assert.equal(EIX.repren(text.slice(0, 300)), null);
  assert.equal(EIX.repren(text.replace('"format":1', '"format":0')), null);
  // Qui ha caigut encara pot tornar a la vida, un cop: si es tanca el joc amb el compte en marxa, s'hi torna. El segon cop, ja no
  assert.equal(EIX.repren(text.replace('"phase":"joc"', '"phase":"mort"')).phase, 'mort');
  assert.equal(EIX.repren(text.replace('"phase":"joc"', '"phase":"mort"').replace('"tornat":false', '"tornat":true')), null);
  assert.equal(EIX.repren(text.replace('"rata"', '"griu"')), null);
});

test('l’Eixam: el que es guanya en un viatge va al desat: granats, claus, missions i rècord', () => {
  const save = META.newSave();
  MISSIONS.refresca(save, 20000, META.openIds(save));
  save.mis.dia.ids = ['sales', 'enemics', 'elits', 'caps'];
  // Els granats són els que s'han recollit
  const a = META.bankSwarm(save, { granats: 7, t: 200, kills: 30, lit: 3, punts: 1600, elits: 2, cofres: 4 });
  assert.deepEqual({ ...a, rang: a.rang.lloc }, { granats: 7, safirs: 0, claus: [], record: false, puja: 0, proeses: [], obreFar: false, rang: RANG.lloc(1600) });
  assert.deepEqual([save.granats, META.tripRec(save)], [7, { m: 0, p: 1600, k: 30, t: 0 }]);
  assert.deepEqual(save.mis.dia.n, { sales: 3, enemics: 30, elits: 2 });
  // Amb més punts que mai, rècord; amb els mateixos, no
  assert.equal(META.bankSwarm(save, { t: 300, kills: 1, punts: 1700 }).record, true);
  assert.equal(META.bankSwarm(save, { t: 300, kills: 1, punts: 1700 }).record, false);
  // Un cap vençut dona, el primer cop, la clau d'una calaixera; quatre fanals, la d'un cofre vell
  const b = META.bankSwarm(save, { vencuts: ['cementiri'], passats: 1, t: 420, kills: 1, lit: 4 });
  assert.deepEqual([b.granats, b.claus, save.cofres], [0, ['fusta', 'ferro'], { fusta: 1, ferro: 1 }]);
  assert.deepEqual([META.bossWon(save, 'cementiri'), META.bossWon(save, 'panta'), META.tripRec(save).m], [1, 0, 1]);
  // El mateix cap, un altre cop: només els granats que s'hagin recollit
  assert.deepEqual(META.bankSwarm(save, { vencuts: ['cementiri'], passats: 1, t: 420, kills: 1 }).claus, []);
  // El primer viatge acabat dona la clau d'una calaixera i la d'un cofre reial, i obre el grau Difícil; els altres, dues de calaixera
  const tot = { vencuts: ED.RUTA, passats: 3, won: true, t: 980.7, kills: 1, lit: 12, punts: 30000, granats: 61 };
  const c = META.bankSwarm(save, tot);
  assert.deepEqual([c.claus, c.record, c.puja, c.granats], [['fusta', 'fusta', 'fusta', 'ferro', 'ferro', 'ferro', 'ferro', 'or'], true, 1, 61]);
  assert.deepEqual(META.tripRec(save), { m: 3, p: 30000, k: 30, t: 980 });
  const d = META.bankSwarm(save, { ...tot, t: 1020 });
  assert.deepEqual([d.claus, d.record, d.puja, META.tripRec(save).t], [['fusta', 'fusta', 'fusta', 'ferro', 'ferro'], false, 0, 980]);
  assert.deepEqual([save.stats.nits, save.stats.albes, save.stats.viatges, save.stats.runs], [7, 10, 2, 0]);
  const fixed = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([META.tripRec(fixed), META.bossWon(fixed, 'farga'), fixed.stats.albes], [{ m: 3, p: 30000, k: 30, t: 980 }, 1, 10]);
  assert.ok(CODEX.fites(save).find((f) => f.id === 'nit1').done);
});


test('l’Eixam: el camp és el mateix per a la mateixa nit; cada cosa té dibuix, i on es comença no n’hi ha cap', () => {
  for (const [nom, c] of Object.entries(CAMP.COSES)) {
    assert.ok(TAULA[nom] && SPRITES[nom], `${nom}: dibuix`);
    assert.ok(c.r >= 3 && c.alt > 0, nom);
  }
  for (const n of ['nit_runes', 'nit_estelles']) assert.ok(TAULA[n], n);
  for (const [lloc, Ll] of Object.entries(CAMP.LLOCS)) {
    if (ED.NITS[lloc].sol) continue; // el Far no té camp
    assert.ok(TAULA[Ll.fons], `${lloc}: terra`);
    if (lloc === 'arena') continue; // sorra neta
    assert.ok(/^#[0-9a-f]{6}$/.test(Ll.base) && /^#[0-9a-f]{6}$/.test(Ll.nit), lloc);
    assert.equal(Object.keys(Ll.barris).length, 5, `${lloc}: cinc barris`);
  }
  for (const [b, B] of Object.values(CAMP.LLOCS).flatMap((Ll) => Object.entries(Ll.barris))) {
    assert.ok(/^#[0-9a-f]{6}$/.test(B.to), b);
    for (const t of B.terra) assert.ok(TAULA[t], `${b}: ${t}`);
    assert.ok(B.gran.length && B.petites.length >= 4, b);
    for (const E of [...B.gran, ...B.petites]) {
      for (const [nom] of E) assert.ok(CAMP.COSES[nom], `${b}: ${nom}`);
      // Dues coses d'una escena, o es toquen (i fan paret) o deixen passar
      const C = E.map(([nom, x, y, gir]) => ({ nom, cx: x + (CAMP.COSES[nom].dx || 0) * (gir ? -1 : 1), cy: y + (CAMP.COSES[nom].dy || 0), a: CAMP.COSES[nom].a, r: CAMP.COSES[nom].r }));
      for (let i = 0; i < C.length; i++) {
        for (let j = i + 1; j < C.length; j++) {
          const d = Math.hypot(Math.max(0, Math.abs(C[i].cx - C[j].cx) - C[i].a - C[j].a), C[i].cy - C[j].cy) - C[i].r - C[j].r;
          assert.ok(d <= 1 || d >= 10, `${b}: ${C[i].nom} i ${C[j].nom} deixen un pas de ${d.toFixed(1)}`);
        }
      }
      // I cap escena surt del seu solar
      for (const c of C) assert.ok(Math.abs(c.cx) + c.a + c.r < CAMP.SOLAR / 2 - 9 && Math.abs(c.cy) + c.r < CAMP.SOLAR / 2 - 9, `${b}: ${c.nom} surt del solar`);
    }
  }
  for (const seed of [1, 2, 3, 40, 77]) {
    assert.deepEqual(CAMP.solar(seed, 0, 0), []);
    assert.deepEqual(CAMP.solar(seed, 2, -3), CAMP.solar(seed, 2, -3));
    const noms = new Set();
    let grans = 0;
    for (let i = -6; i <= 6; i++) {
      for (let j = -6; j <= 6; j++) {
        const b = CAMP.barri(seed, i, j);
        noms.add(b.nom);
        if (b.i === i && b.j === j) grans++;
      }
    }
    assert.equal(noms.size, 5, 'a prop hi ha barris de totes les menes');
    assert.ok(grans >= 10 && grans <= 18, `${grans} coses grans en 169 solars`);
    // Una nit de debò: ni els fanals ni les gerres queden a dins de res, ni amagats al darrere
    const s = EIX.create({ seed, hero: 'roc' });
    assert.ok(s.coses.length > 30);
    for (let k = 0; k < 4; k++) {
      for (const l of s.lamps) assert.ok(CAMP.espai(seed, l.x, l.y, s.broken) > 9, `fanal ${k} massa a prop d’una cosa`);
      for (const j of s.jars) for (const c of s.coses) assert.ok(CAMP.vora(c, j.x, j.y).d >= 11 && !CAMP.amaga(c, j.x, j.y), 'gerra tapada');
      if (k < 3) EIX.avanca(s, k + 1);
    }
  }
  const tros = (seed) => JSON.stringify(Array.from({ length: 25 }, (_, i) => CAMP.solar(seed, 2 + (i % 5), Math.floor(i / 5) - 6)));
  assert.ok(tros(1).length > 200 && tros(1) !== tros(2));
});

test('l’Eixam: l’heroi no trepitja les coses del camp, i els enemics les volten', () => {
  // Va de dret contra un panteó: no hi entra, i acaba passant pel costat
  const s = camp();
  const p = cosaA(s, 'nit_pante', 6, -50);
  passa(s, 4, { x: 0, y: -1 });
  assert.ok(s.hero.y < p.cy - p.r, `ha passat a l’altra banda (${s.hero.y.toFixed(0)})`);
  // En cap moment hi és a dins
  const t = camp();
  const q = cosaA(t, 'nit_tanca1', 0, -30);
  for (let i = 0; i < 240; i++) {
    EIX.step(t, { x: 0.3, y: -1 });
    assert.ok(CAMP.vora(q, t.hero.x, t.hero.y).d > t.hero.r * 0.75 - 0.01);
  }
  // Dues tanques de costat fan paret: les rates surten de darrere i arriben igualment, voltant-la
  const u = camp();
  u.hero.hp = u.hero.maxHp = 99;
  const a = cosaA(u, 'nit_tanca1', -22, -40);
  const b = cosaA(u, 'nit_tanca1', 22, -40);
  a.x0 = b.x0 = Math.min(a.x0, b.x0);
  a.x1 = b.x1 = Math.max(a.x1, b.x1);
  const R = [-24, -6, 12, 26].map((x) => gent(u, 'rata', x, -100));
  passa(u, 9);
  for (const e of R) assert.ok(Math.hypot(e.x - u.hero.x, e.y - u.hero.y) < 30, `la rata ha arribat (${e.x.toFixed(0)}, ${e.y.toFixed(0)})`);
  // Els que volen passen per sobre
  const v = camp();
  cosaA(v, 'nit_pante', 0, -50);
  const bat = gent(v, 'ratpenat', 0, -90);
  passa(v, 0.8);
  assert.ok(Math.abs(bat.x) < 14 && bat.y > -70, 'el ratpenat hi passa per sobre');
});

test('l’Eixam: el Banyut s’estavella contra el que és ferm i trenca el que no ho és; les coses altes paren els trets', () => {
  for (const [nom, ferm] of [['nit_angel', true], ['nit_tomba1', false]]) {
    const s = camp();
    const c = cosaA(s, nom, 0, -40);
    const e = gent(s, 'banyut', 0, -90, { st: 'corre', wait: 0.62, an: Math.PI / 2 });
    passa(s, 0.5);
    assert.equal(!!c.trencada, !ferm, nom);
    assert.equal(s.broken.has(c.id), !ferm);
    assert.ok(e.stun > (ferm ? 1.9 : 1) && e.st === null, `${nom}: queda estabornit (${e.stun.toFixed(1)})`);
    assert.ok(e.y < c.cy, 'no ha passat');
    if (!ferm) {
      // El que s'ha trencat ja no fa nosa
      passa(s, 2, { x: 0, y: -1 });
      assert.ok(s.hero.y < -45);
    }
  }
  // Un os que ve de cara: amb una làpida al mig, no arriba
  for (const amb of [true, false]) {
    const s = camp();
    if (amb) cosaA(s, 'nit_tomba1', 0, -30);
    s.bolts.push({ k: 'os', x: 0, y: -70, vx: 0, vy: 60, r: 3.4, life: 4, dmg: 1 });
    passa(s, 1.5);
    assert.equal(s.hero.hp, amb ? 6 : 6 - COP, amb ? 'parat' : 'tocat');
  }
});

test('l’Eixam: cap enemic ataca amb un raig, i una nit desada amb ulls es reprèn sense ells', () => {
  for (const [id, d] of Object.entries(ED.FOES)) assert.ok(d.ai !== 'raig' && !d.llarg, id);
  assert.ok(!ED.FOES.ull && ED.RETIRATS.includes('ull'));
  for (const N of Object.values(ED.NITS)) for (const e of N.etapes) assert.ok(!e.mix.ull);
  // Al Cementiri, cada fanal encès continua portant un enemic nou
  const E = ED.NITS.cementiri.etapes.map((e) => Object.keys(e.mix));
  for (let i = 1; i < E.length - 1; i++) assert.equal(E[i].length, E[i - 1].length + 1, `etapa ${i}`);
  // Una nit de la versió d'abans, amb dos ulls a mig avís: es reprèn, sense ells i sense res d'ells
  const s = EIX.create({ seed: 3 });
  passa(s, 3, { x: 1, y: 0 });
  const o = JSON.parse(EIX.desa(s));
  const n = o.foes.length;
  const mostra = o.foes[0];
  o.foes.push({ ...mostra, id: 9001, type: 'ull', st: 'avis', wait: 0.4, an: 1, llarg: 150 }, { ...mostra, id: 9002, type: 'ull' });
  const r = EIX.repren(JSON.stringify(o));
  assert.ok(r && r.foes.length === n && !r.foes.some((e) => e.type === 'ull'));
  passa(r, 2, { x: 0, y: 1 });
  assert.equal(r.phase, 'joc');
});

test('l’Eixam: la Campana Vella esmicola el que troba, i el que s’ha trencat es recorda en reprendre la nit', () => {
  const s = camp();
  const lluny = cosaA(s, 'nit_creu1', 90, 60);
  const sota = cosaA(s, 'nit_pante', 0, -60);
  const e = gent(s, 'campana', 0, -60, { st: null, wait: 9, n: 0 });
  s.boss = e;
  passa(s, 0.2);
  assert.ok(sota.trencada && !lluny.trencada);
  // Una nit de debò: se'n trenca una, es desa, i en reprendre continua trencada
  const n = EIX.create({ seed: 4, hero: 'roc' });
  const prop = (o) => Math.hypot(o.cx, o.cy);
  const c = n.coses.filter((o) => !CAMP.COSES[o.nom].ferm).sort((a, b) => prop(a) - prop(b))[0];
  assert.ok(prop(c) < 200, 'n’hi ha una a la vora');
  const b = gent(n, 'banyut', c.cx, c.cy - 40, { st: 'corre', wait: 0.62, an: Math.PI / 2 });
  for (let i = 0; i < 40 && !c.trencada; i++) EIX.step(n, { x: 0, y: 0 });
  assert.ok(c.trencada, 'trencada');
  assert.ok(b.stun > 0);
  const r = EIX.repren(EIX.desa(n));
  assert.ok(r.coses.find((o) => o.id === c.id).trencada);
  assert.equal(r.coses.length, n.coses.length);
  assert.deepEqual(r.jars, n.jars);
});

// Mentre juga, mira que tots els enemics tinguin els mateixos camps i en el mateix ordre (vegeu enemic() a eixam.js): si no, el joc va
// molt més a poc a poc
const formes = () => {
  const L = new Set();
  let i = 0;
  return [(s) => (i++ % 45 ? null : s.foes.forEach((e) => L.add(Object.keys(e).join()))), L];
};

// Els viatges sencers dels jugadors automàtics. L'equilibri es mira amb tools/eixam.mjs, que en juga centenars; aquí, que es puguin fer:
// que s'acabin, que es passin mapes i que no hi hagi enemics de més d'una forma.
const amb = (n) => META.metaOf({ ...META.newSave(), mil: META.repartides(n) });
const MIG = [5, amb(12)]; // un heroi a nivell 5, i unes quantes millores permanents
const PLE = [10, amb(26)];
const viatges = (L, amb = MIG) => {
  const [onStep, F] = formes();
  const R = L.map(([hero, seed]) => play({ ...HL.alEixam(hero, ...amb), seed }, { max: 3000, onStep }));
  const com = R.map(({ s, log }) => `${s.hero.type}: ${log.mapes.length} mapes, ${s.phase}, ${s.t.toFixed(0)} s`).join(' · ');
  assert.ok(R.every(({ s }) => ['fi', 'mort'].includes(s.phase)), `algun no s’acaba: ${com}`);
  assert.equal(F.size, 1, 'enemics de més d’una forma');
  return { R, com, n: (k) => R.filter(({ log }) => log.mapes.length >= k).length };
};

test('l’Eixam: el jugador automàtic passa mapes, i en quatre minuts ja porta moltes millores', () => {
  // Són tres partides, i prou per veure que res no es trenca. Com de difícil és es mira amb moltes més: a la 0.117, de 96, el primer mapa el passen 81
  const { R, com, n } = viatges([['fanaler', 26], ['roc', 27], ['arlequi', 30]]);
  assert.ok(n(1) >= 2, com);
  for (const { s, log } of R) if (s.t > 240) assert.ok(log.ups.filter((u) => u[0] < 240).length >= 14, `en quatre minuts, catorze millores o més: ${com}`);
  // El cap ve quan s'acaba el rellotge, i el portal porta al mapa següent
  for (const { log } of R) if (log.caps[0]) assert.ok(log.caps[0].tm >= ED.VIATGE.dura + ED.VIATGE.ve - 0.1 && log.caps[0].tm < ED.VIATGE.dura + ED.VIATGE.ve + ED.VIATGE.cap.espera + 1, `${log.caps[0].tm}`);
}, true);

// ---------- L'Eixam: la nit del Pantà ----------


test('l’Eixam: cada enemic que té el seu què porta una pista de dues ratlles, traduïda, i el desat recorda les que ja s’han ensenyat', () => {
  // Tots els que fan alguna cosa més que venir a tocar. Els forts i els caps finals, no: el que fan s'ha d'entendre mirant-los
  for (const [id, d] of Object.entries(ED.FOES)) {
    const cal = !d.cap && !d.elit && !!(d.ai || d.parts || d.aura || d.nuvol || d.closca || d.encen || d.salt);
    assert.equal(!!d.pista, cal, id);
    if (!d.pista) continue;
    const L = d.pista.split('\n');
    assert.ok(L.length === 2 && L.every((t) => t.length > 8 && t.length <= 46), `${id}: ${d.pista}`);
    const t = TEXTS[d.pista];
    assert.ok(t && t.length === 3, `${id}: sense traducció`);
    t.forEach((x, l) => assert.ok(x.split('\n').length === 2 && x.split('\n').every((r) => r.length > (l === 2 ? 3 : 8) && r.length <= (l === 2 ? 26 : 46)), `${id}: ${x}`)); // en coreà, cada lletra és gairebé el doble d'ampla
  }
  // Cap pista no parla de raigs (en aquest mode no n'hi ha)
  for (const d of Object.values(ED.FOES)) assert.ok(!/\b(raigs?|rayos?|beams?)\b/i.test(`${d.pista || ''} ${(TEXTS[d.pista] || []).join(' ')}`));
  const save = META.newSave();
  assert.deepEqual(save.pistes, {});
  const fixed = META.normalize({ ...JSON.parse(JSON.stringify(save)), pistes: { gripau: 1, cargol: true, rata: 1, ull: 1, drac: 1, calavera: 0 } });
  assert.deepEqual(fixed.pistes, { gripau: 1, cargol: 1 });
  assert.deepEqual(META.normalize({ pistes: 'x' }).pistes, {});
  // Les altres ajudes escrites (els cofres, el portal, els altars, el far…): totes les que el joc marca com a vistes es recorden
  const joc = ['eixam-joc.js', 'eixam-far-dibuix.js', 'eixam-indrets-dibuix.js'].map((f) => fs.readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const usades = new Set([...joc.matchAll(/\bcal\('(\w+)'/g), ...joc.matchAll(/\bP\.(\w+) = 1/g)].map((m) => m[1]).concat(INDR.CAUEN.filter((k) => k !== 'iman')));
  assert.ok(usades.size >= 10, `només se n'han trobat ${usades.size}`);
  assert.deepEqual([...usades].sort(), [...ED.PISTES].sort());
  assert.deepEqual(META.normalize({ pistes: Object.fromEntries(ED.PISTES.map((k) => [k, 1])) }).pistes, Object.fromEntries(ED.PISTES.map((k) => [k, 1])));
});

test('l’Eixam: un desat de quan cada mapa era una nit solta conserva els caps vençuts i els graus oberts', () => {
  const buit = META.normalize({});
  assert.deepEqual([META.gradeOf(buit), META.gradeOpen(buit, 0), META.gradeOpen(buit, 1), buit.rec.caps, buit.rec.viatge], [0, true, false, undefined, undefined]);
  // Fins a la 0.052: rec.alba i rec.nits, el temps de la millor nit guanyada en grau normal; rec.graus, el dels altres graus
  const vell = (rec) => META.normalize({ ...JSON.parse(JSON.stringify(META.newSave())), rec });
  const a = vell({ alba: 420, nits: { panta: { f: 6, a: 610 } } });
  assert.deepEqual([a.rec.caps, a.rec.grau, a.rec.viatge], [{ cementiri: 1, panta: 1 }, 1, undefined]);
  assert.ok(META.gradeOpen(a, 1) && !META.gradeOpen(a, 2) && !META.tripWon(a));
  const b = vell({ alba: 420, graus: { cementiri: { 1: { f: 6, a: 500 }, 2: { f: 6, a: 520 } }, farga: { 2: { a: 9 } } } });
  assert.deepEqual([b.rec.caps, b.rec.grau], [{ cementiri: 3 }, 3], 'un grau sense els d’abans no compta');
  // Qui no havia guanyat cap nit comença de zero
  assert.deepEqual([vell({ eixam: 4 }).rec.caps, vell({ eixam: 4 }).rec.grau], [undefined, undefined]);
  // Un desat fet malbé no obre res ni regala res
  const c = vell({ alba: 'x', nits: 7, caps: { cementiri: -2, drac: 3, farga: 'si' }, viatge: { 0: { m: 99, p: 'x', k: -4 }, 9: { t: 5 }, x: 1 }, grau: 'tot' });
  assert.deepEqual([c.rec.caps, c.rec.viatge, c.rec.grau], [undefined, { 0: { m: 3 } }, undefined]);
  // I el que es desa ara torna tal com era
  const d = META.newSave();
  META.bankSwarm(d, { vencuts: ED.RUTA, passats: 3, won: true, t: 900, kills: 4000, punts: 25000 });
  assert.ok(MAPA.triaGrau(d, MAPA.FAR, 1));
  META.bankSwarm(d, { grau: 1, vencuts: ['cementiri'], passats: 1, t: 400, kills: 900, punts: 3000 });
  const e = META.normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual([e.rec, e.grau], [d.rec, 1]);
});

test('l’Eixam, el Pantà: comença amb gripaus, hi ve el Gripau vell i al final la Flor del Fang; el Cementiri no ha canviat', () => {
  const s = EIX.create({ seed: 4, nit: 'panta' });
  assert.ok(s.foes.length === 5 && s.foes.every((e) => e.type === 'gripau'));
  assert.ok(EIX.create({ seed: 4 }).foes.every((e) => e.type === 'rata'));
  // Els del Pantà comencen més durs que no acaben els del Cementiri
  const c = EIX.create({ seed: 4 });
  assert.equal(s.foes[0].hpk, EIX.duresa(s));
  EIX.posaHora(c, ED.VIATGE.dura);
  assert.ok(s.foes[0].hpk > EIX.duresa(c));
  assert.deepEqual(vindran(s, 0).map((e) => e.type), ['gripau_vell']);
  assert.ok(s.foes.some((e) => e.type === 'gripau_vell'));
  // Només hi surten enemics del Pantà
  mira(s, 20, { x: 1, y: 0 });
  const seus = new Set([...ED.NITS.panta.etapes.flatMap((e) => Object.keys(e.mix)), 'mosquit', 'gripau_vell', 'cucafera']);
  for (const e of s.foes) assert.ok(seus.has(e.type), e.type);
  // I d'alguns n'hi ha un màxim alhora
  const t = EIX.create({ seed: 8, nit: 'panta' });
  EIX.posaHora(t, 0.8 * ED.VIATGE.dura);
  t.hero.hp = t.hero.maxHp = 500;
  mira(t, 45, { x: 0.3, y: 1 });
  assert.ok(t.foes.filter((e) => e.type === 'trito' && !e.dead).length <= ED.FOES.trito.max);
});

test('l’Eixam, el Pantà: el gripau va a bots i s’hi tira d’un salt; el rauc del Gripau vell toca en un anell, ni a tocar d’ell ni lluny', () => {
  const a = nit({ nit: 'panta' });
  const e = gent(a, 'gripau', 200, 0);
  const bots = new Set();
  const x0 = e.x;
  for (let i = 0; i < 90; i++) {
    EIX.step(a, { x: 0, y: 0 });
    bots.add(e.bot > 0.5 ? 'dalt' : e.bot > 0 ? 'mig' : 'terra');
  }
  assert.deepEqual([...bots].sort(), ['dalt', 'mig', 'terra']);
  assert.ok(x0 - e.x > 30, `${x0 - e.x}`);
  // El salt: enlaire pel camí, i a terra quan arriba
  const b = camp({ nit: 'panta', hp: 50 });
  const g = gent(b, 'gripau', 30, 0, { cd: 0 });
  mira(b, ED.FOES.gripau.avis + 0.05);
  let dalt = 0;
  while (g.st === 'corre') mira(b, 1 / 60), (dalt = Math.max(dalt, g.bot));
  assert.ok(dalt > 0.8 && g.st === 'cansat' && g.bot === 0);
  // El Gripau vell no toca qui s'hi enganxa, ni qui és lluny
  const vell = (D) => {
    const s = nit({ nit: 'panta' });
    gent(s, 'gripau_vell', D, 0, { cd: 0 });
    mira(s, ED.FOES.gripau_vell.avis + 0.1);
    return 6 - s.hero.hp;
  };
  assert.deepEqual([vell(22), vell(45), vell(66)], [0, 1 + ED.VIATGE.cop[1], 0]);
});

test('l’Eixam, el Pantà: el mosquit volta sense acostar-se i només es llança sobre qui s’atura', () => {
  const s = nit({ nit: 'panta' });
  const e = gent(s, 'mosquit', 50, 0, { cd: 0 });
  // Caminant en rodó, no pica mai
  s.events.length = 0;
  for (let i = 0; i < 300; i++) {
    EIX.step(s, { x: Math.cos(i * 0.05), y: Math.sin(i * 0.05) });
    const D = Math.hypot(e.x - s.hero.x, e.y - s.hero.y);
    if (i > 120) assert.ok(D > 12 && D < 90, `volta a ${D.toFixed(0)}`);
  }
  assert.ok(!s.events.some((v) => v.t === 'avis' || v.t === 'picada'));
  assert.equal(s.hero.hp, 6);
  let L;
  // S'atura: avisa i s'hi tira de dret, molt de pressa
  L = mira(s, 0.3 + ED.FOES.mosquit.avis + 0.05);
  assert.ok(L.some((v) => v.t === 'avis') && L.some((v) => v.t === 'picada'));
  assert.equal(e.st, 'corre');
  assert.ok(Math.abs(Math.hypot(e.vx, e.vy) - ED.FOES.mosquit.corre) < 1e-6);
  L = mira(s, 0.6);
  assert.deepEqual([6 - s.hero.hp, (L.find((v) => v.t === 'mal') || {}).from], [1 + ED.VIATGE.cop[1], 'mosquit']);
  // Si quan avisa es torna a caminar, passa de llarg
  const u = nit({ nit: 'panta' });
  const m = gent(u, 'mosquit', 50, 0, { cd: 0 });
  L = mira(u, 0.42);
  assert.equal(m.st, 'avis');
  mira(u, 1.2, { x: 0, y: 1 });
  assert.equal(u.hero.hp, 6);
});

test('l’Eixam, el Pantà: el núvol del bolet creix, fa mal a qui s’hi queda i cada cop el torna a fer petit', () => {
  const [petit, gros, creix] = ED.FOES.bolet.nuvol;
  const s = nit({ nit: 'panta' });
  const e = gent(s, 'bolet', 40, 0, { cloud: petit, hp: 1e6, maxHp: 1e6 });
  e.spd0 = 0;
  // Fora del núvol no passa res, per molta estona que passi
  mira(s, 2);
  assert.ok(Math.abs(e.cloud - (petit + creix * 2)) < 0.2);
  assert.equal(s.hero.hp, 6);
  // El núvol arriba a l'heroi: al cap de mig segon de respirar-lo, mal; i va repetint
  e.cloud = gros;
  [e.x, e.y] = [s.hero.x + 15, s.hero.y];
  let L = mira(s, 0.3);
  assert.equal(s.hero.hp, 6);
  assert.ok(s.gas > 0.2);
  L = mira(s, 0.3);
  assert.deepEqual([6 - s.hero.hp, L.find((v) => v.t === 'mal').from], [1 + ED.VIATGE.cop[1], 'espores']);
  // Un cop a la tija l'encongeix; mai més petit que al principi
  e.cloud = 30;
  EIX.fereix(s, e, 1, { by: 'prova' });
  assert.equal(e.cloud, 23);
  for (let i = 0; i < 5; i++) EIX.fereix(s, e, 1, { by: 'prova' });
  assert.equal(e.cloud, petit);
  // Qui en surt, deixa de respirar-lo
  [e.x, e.y] = [s.hero.x + 300, s.hero.y];
  mira(s, 0.5);
  assert.equal(s.gas, 0);
});

test('l’Eixam, el Pantà: la closca del cargol para els cops, i es trenca amb un molinet ben carregat, un cop molt fort o estampant-lo', () => {
  const k = ED.FOES.cargol.closca;
  const nou = (s, x = 60) => gent(s, 'cargol', x, 0, { shell: true });
  const s = camp({ nit: 'panta' });
  const a = nou(s);
  EIX.fereix(s, a, 10, { by: 'prova' });
  assert.ok(Math.abs(a.maxHp - a.hp - 10 * k) < 1e-6 && a.shell);
  // Un molinet ben carregat la trenca, i aquell cop ja entra sencer
  s.events.length = 0;
  EIX.fereix(s, a, 10, { by: 'fuetada', crack: true });
  assert.ok(!a.shell && a.stun > 0.5 && esdev(s, 'closca').length === 1);
  assert.ok(Math.abs(a.maxHp - a.hp - 10 * k - 10) < 1e-6);
  // Un cop que li hauria tret mitja vida, també
  const b = nou(s, 90);
  EIX.fereix(s, b, b.maxHp * 0.5, { by: 'prova' });
  assert.ok(!b.shell && Math.abs(b.hp - b.maxHp * 0.5) < 1e-6);
  const c = nou(s, 120);
  EIX.fereix(s, c, c.maxHp * 0.45, { by: 'prova' });
  assert.ok(c.shell);
  // Estampat contra una pedra
  const t = camp({ nit: 'panta' });
  cosaA(t, 'roca', 100, 0);
  const d = nou(t, 70);
  d.kx = 260;
  const L = mira(t, 0.5);
  assert.ok(!d.shell && d.stun > 0 && L.some((v) => v.t === 'xoc' && v.closca) && L.some((v) => v.t === 'closca'));
  // I el molinet de debò: carregat del tot la trenca; a mitges, no
  const fuet = (camina) => {
    const u = camp({ nit: 'panta' }, [['pedra', 1]]);
    passa(u, camina, { x: 1, y: 0 });
    const e = gent(u, 'cargol', u.hero.x + 24, u.hero.y, { shell: true, hp: 1e6, maxHp: 1e6 });
    passa(u, 0.5);
    return e.shell;
  };
  assert.deepEqual([fuet(2), fuet(0.6)], [false, true]);
});



test('l’Eixam, el Pantà: l’aranya teixeix on vas; la tela enganxa, s’estripa caminant-hi i el foc la crema', () => {
  const d = ED.FOES.aranya;
  const s = camp({ nit: 'panta' });
  const e = gent(s, 'aranya', 80, 40);
  passa(s, 0.5, { x: 0, y: 1 });
  e.cd = 0;
  const ya = s.hero.y;
  let L = mira(s, d.avis + 0.1, { x: 0, y: 1 });
  assert.equal(s.webs.length, 1);
  const w = s.webs[0];
  // La tela és endavant de l'heroi, no on era quan l'aranya ha començat
  assert.ok(w.y > ya + 35 && w.r === d.tela && L.some((v) => v.t === 'tela'), `${w.y} ${ya}`);
  // Hi entra: camina molt més a poc a poc, i l'aranya ve de pressa
  Object.assign(w, { x: s.hero.x, y: s.hero.y + 6, on: false, wear: 0 });
  const y0 = s.hero.y;
  const x1 = e.x;
  L = mira(s, 0.5, { x: 0, y: 1 });
  assert.ok(s.hero.snare > 0 && L.some((v) => v.t === 'enganxat'));
  assert.ok(s.hero.y - y0 < 0.5 * EIX.R.speed * 0.5, `${s.hero.y - y0}`);
  assert.ok(Math.hypot(e.vx, e.vy) > d.spd * 1.5);
  // Al cap d'un segon i mig de ser-hi, s'estripa
  w.x = s.hero.x;
  w.y = s.hero.y;
  L = [];
  for (let i = 0; i < 80 && s.webs.length; i++) {
    [w.x, w.y] = [s.hero.x, s.hero.y];
    L.push(...mira(s, 1 / 60, { x: 0, y: 1 }));
  }
  assert.ok(!s.webs.length && L.some((v) => v.t === 'estripa' && !v.foc));
  mira(s, 0.4, { x: 0, y: 1 });
  assert.equal(s.hero.snare, 0);
  // El foc les crema de cop
  s.webs.push({ id: 99, x: 300, y: 300, r: d.tela, life: 9, wear: 0, on: false });
  s.pools.push({ x: 304, y: 300, r: 12, life: 2, max: 2, k: 'oli', dmg: 0, tick: 9 });
  L = mira(s, 0.05);
  assert.ok(!s.webs.length && L.some((v) => v.t === 'estripa' && v.foc));
  // No n'hi ha mai més de les que toca
  const u = camp({ nit: 'panta' });
  for (let i = 0; i < EIX.R.teles; i++) u.webs.push({ id: i, x: 400 + i * 40, y: 400, r: d.tela, life: 9, wear: 0, on: false });
  const g = gent(u, 'aranya', 80, 0, { cd: 0 });
  mira(u, 0.5);
  assert.equal(g.st, null);
});

// La Flor, ja sortida de terra i a punt de fer el que se li digui
const florA = (o = {}, arts = []) => {
  const s = camp({ nit: 'panta', ...o }, arts);
  s.coses = [];
  s.foes.length = 0;
  capA(s);
  mira(s, 0.1);
  aSoles(s);
  const f = s.boss;
  entrat(s);
  return { s, f };
};

test('l’Eixam, la Flor del Fang: surt de terra, no es mou i tanca l’heroi en un clos d’esbarzers', () => {
  const s = camp({ nit: 'panta' });
  // Posa coses a prop: les del clos es trenquen quan surt
  s.coses = [];
  const dins = cosaA(s, 'roca', s.hero.x + 40, s.hero.y - 60);
  const fora = cosaA(s, 'roca', s.hero.x + 400, s.hero.y);
  capA(s);
  let L = mira(s, 0.1);
  aSoles(s);
  const f = s.boss;
  assert.equal(L.find((v) => v.t === 'cap').type, 'flor');
  assert.deepEqual([f.type, f.st, f.boss], ['flor', 'entra', true]);
  assert.deepEqual([s.arena.x, s.arena.y, s.arena.r], [f.x, f.y, EIX.R.clos]);
  assert.ok(dins.trencada && !fora.trencada);
  assert.ok(Math.hypot(f.x - s.hero.x, f.y - s.hero.y) < 130, 'surt a la vista');
  // Amb ella a fora, els que embruten el terra s'enfonsen al fang, i les teles se'n van; gripaus, mosquits i l'enemic fort es queden
  const t = camp({ nit: 'panta' });
  t.foes.length = 0;
  const colla = ['bolet', 'trito', 'aranya', 'cargol', 'gripau', 'mosquit', 'gripau_vell'].map((type, i) => gent(t, type, 60 + i * 20, 80));
  t.webs.push({ id: 1, x: 0, y: 30, r: 16, life: 9, wear: 0, on: false });
  capA(t);
  L = mira(t, 0.1);
  assert.deepEqual(colla.map((e) => !!e.dead), [true, true, true, true, false, false, false]);
  assert.equal(L.filter((v) => v.t === 'fuig').length, 4);
  assert.equal(t.webs.length, 0);
  // I mentre dura el combat, només hi venen gripaus i mosquits
  mira(t, 25, { x: 0.5, y: 0.5 });
  for (const e of t.foes) assert.ok(['flor', 'gripau', 'mosquit', 'gripau_vell', 'llotet'].includes(e.type), e.type);
  // L'heroi no en pot sortir, per molt que camini
  const [x0, y0] = [f.x, f.y];
  mira(s, 8, { x: 1, y: 0 });
  assert.ok(Math.abs(Math.hypot(s.hero.x - f.x, s.hero.y - f.y) - (EIX.R.clos - s.hero.r)) < 0.5);
  // Ni travessar-la: és sòlida, però tocar-la no fa mal
  s.marks.length = s.bolts.length = 0;
  s.foes = s.foes.filter((e) => e === f);
  [s.hero.x, s.hero.y] = [f.x - 60, f.y];
  s.hero.hp = s.hero.maxHp;
  s.hero.inv = 0;
  f.wait = 99;
  const hp = s.hero.hp;
  mira(s, 2, { x: 1, y: 0 });
  assert.ok(s.hero.x < f.x - f.r * 0.7 && s.hero.hp === hp);
  // No s'ha mogut ni un pam, ni empenyent-la
  EIX.fereix(s, f, 10, { by: 'prova', kx: 900, ky: 900 });
  mira(s, 0.5);
  assert.deepEqual([f.x, f.y], [x0, y0]);
  // Quan mor, el clos s'obre i surt el portal
  venc(s, f);
  mira(s, 1 / 60);
  assert.deepEqual([s.arena, s.phase, !!s.portal, s.vencuts], [null, 'joc', true, ['panta']]);
});

test('l’Eixam, la Flor del Fang: files d’arrels, espores que deixen núvol i llotets que, si hi arriben, la curen', () => {
  // Arrels: una estrella de files que surten d'ella; una apunta a l'heroi, i després una altra tanda pels buits
  let { s, f } = florA();
  [s.hero.x, s.hero.y] = [f.x, f.y + 90];
  f.wait = 0;
  f.n = 0;
  let L = mira(s, 0.72);
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'arrels'));
  const A = s.marks.filter((m) => m.k === 'arrel');
  assert.ok(A.length > 80 && A.length < 160, `${A.length} avisos`);
  for (const m of A) assert.ok(Math.hypot(m.x - f.x, m.y - f.y) < EIX.R.clos);
  const cap = A.filter((m) => Math.abs(m.x - f.x) < 0.01 && m.y > f.y);
  assert.ok(cap.length >= 8, 'una fila va de dret cap a l’heroi');
  // Petant de dins cap enfora
  const ordre = cap.slice().sort((a, b) => a.y - b.y).map((m) => m.t);
  for (let i = 1; i < ordre.length; i++) assert.ok(ordre[i] < ordre[i - 1]);
  // Quiet a la fila, el toca; un pas al costat (entre dues files), no
  mira(s, 2);
  assert.equal(s.hero.hp, 5 - ED.VIATGE.cop[1]);
  ({ s, f } = florA());
  // Les files de la segona tanda passen pel mig de les de la primera: entre unes i altres hi ha lloc
  const an = Math.PI / 2 + Math.PI / 12;
  [s.hero.x, s.hero.y] = [f.x, f.y + 90];
  f.wait = 0;
  f.n = 0;
  mira(s, 0.72);
  [s.hero.x, s.hero.y] = [f.x + Math.cos(an) * 90, f.y + Math.sin(an) * 90];
  const m0 = s.marks.filter((m) => m.k === 'arrel');
  assert.ok(m0.every((m) => Math.hypot(m.x - s.hero.x, m.y - s.hero.y) > m.r + s.hero.r), 'hi ha lloc entre les files');
  f.wait = 99;
  mira(s, 2.2);
  assert.equal(s.hero.hp, 6);
  // Espores: cauen a prop de l'heroi i deixen un núvol que fa mal a qui s'hi queda
  ({ s, f } = florA());
  [s.hero.x, s.hero.y] = [f.x, f.y + 100];
  f.wait = 0;
  f.n = 3;
  L = mira(s, 0.72);
  const E = s.marks.filter((m) => m.k === 'espora');
  assert.equal(E.length, 6);
  assert.ok(E.every((m) => Math.hypot(m.x - s.hero.x, m.y - s.hero.y) < 32), 'una clapa atapeïda');
  f.wait = 99;
  L = mira(s, 1.9, { x: 0, y: 1 });
  assert.equal(s.gasos.length, 6);
  assert.equal(s.hero.hp, 6, 'caminant se n’escapa');
  [s.hero.x, s.hero.y] = [s.gasos[0].x, s.gasos[0].y];
  L = mira(s, 0.6);
  assert.deepEqual([6 - s.hero.hp, L.find((v) => v.t === 'mal').from], [1 + ED.VIATGE.cop[1], 'espores']);
  // El núvol dura uns segons i se'n va
  [s.hero.x, s.hero.y] = [f.x, f.y - 100];
  mira(s, 4);
  assert.equal(s.gasos.length, 6);
  mira(s, 2.5);
  assert.equal(s.gasos.length, 0);
  // Llavors: llotets que surten de la vora i van cap a ella; cada un que hi arriba la cura
  ({ s, f } = florA());
  [s.hero.x, s.hero.y] = [f.x, f.y + 100];
  f.hp = f.maxHp * 0.8;
  f.wait = 0;
  f.n = 1;
  L = mira(s, 0.72);
  assert.ok(L.some((v) => v.t === 'llavors'));
  const Ll = s.foes.filter((e) => e.type === 'llotet');
  assert.equal(Ll.length, 5);
  assert.ok(Ll.every((e) => e.feed === f.id && Math.hypot(e.x - f.x, e.y - f.y) > EIX.R.clos - 12));
  f.wait = 99;
  const d0 = Math.hypot(Ll[0].x - f.x, Ll[0].y - f.y);
  mira(s, 1);
  assert.ok(Math.hypot(Ll[0].x - f.x, Ll[0].y - f.y) < d0 - 10, 'van cap a la Flor, no cap a l’heroi');
  // En mata dos; els altres tres hi arriben
  EIX.fereix(s, Ll[0], 1e9, { by: 'prova' });
  EIX.fereix(s, Ll[1], 1e9, { by: 'prova' });
  const hp = f.hp;
  L = mira(s, 14);
  assert.equal(L.filter((v) => v.t === 'menja').length, 3);
  assert.ok(Math.abs(f.hp - hp - (1 + 0.95 + 0.95 ** 2) * 0.012 * f.maxHp) < 1e-6);
  assert.ok(!s.foes.some((e) => e.type === 'llotet' && !e.dead));
  // Cada un la cura menys: per molts que en mengi, no pot refer més d'una quarta part de la vida, i el combat s'acaba sempre
  f.hp = 1;
  for (let i = 0; i < 400; i++) {
    gent(s, 'llotet', f.x + 20, f.y, { feed: f.id });
    mira(s, 0.05);
  }
  assert.ok(f.hp < f.maxHp * 0.24, `refà ${(100 * f.hp / f.maxHp).toFixed(0)} %`);
});

test('l’Eixam, la Flor del Fang: desclosa, es tanca i dispara punxes; un molinet ben carregat la torna a obrir', () => {
  let { s, f } = florA();
  f.hp = f.maxHp * 0.49;
  f.wait = 0;
  let L = mira(s, 0.05);
  assert.ok(L.some((v) => v.t === 'fase2' && v.type === 'flor') && f.two);
  // Un cop ha acabat de canviar, es tanca
  mira(s, ED.CANVI.T);
  Object.assign(f, { n: 1, wait: 0 });
  L = mira(s, 0.75);
  assert.ok(L.some((v) => v.t === 'tanca') && f.shut > 5);
  [s.hero.x, s.hero.y] = [f.x, f.y + 150];
  // Tancada gairebé no rep mal, i dispara tres braços de punxes que giren
  const hp = f.hp;
  EIX.fereix(s, f, 100, { by: 'prova' });
  assert.ok(Math.abs(hp - f.hp - 15) < 1e-6);
  L = mira(s, 1.2);
  const P = s.bolts.filter((b) => b.k === 'punxa');
  assert.ok(P.length >= 9 && P.length % 3 === 0, `${P.length} punxes`);
  const a0 = Math.atan2(P[0].vy, P[0].vx);
  const a1 = Math.atan2(P[1].vy, P[1].vx);
  assert.ok(Math.abs((((a1 - a0) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - (Math.PI * 2) / 3) < 1e-6);
  // Si no se l'obre, al cap d'una estona es desclou sola i torna a atacar
  s.hero.hp = s.hero.maxHp = 60;
  L = mira(s, 5);
  assert.ok(L.some((v) => v.t === 'desclou' && v.sola) && f.shut === 0 && !f.daze);
  // Un molinet ben carregat l'obre: queda atordida i rep més
  f.shut = 4;
  s.events.length = 0;
  EIX.fereix(s, f, 100, { by: 'fuetada', crack: true });
  assert.ok(f.shut === 0 && f.daze > 2 && esdev(s, 'desclou').length === 1 && !esdev(s, 'desclou')[0].sola);
  const hp2 = f.hp;
  EIX.fereix(s, f, 100, { by: 'prova' });
  assert.ok(Math.abs(hp2 - f.hp - 140) < 1e-6);
  const n = s.bolts.length + s.marks.length;
  s.bolts.length = s.marks.length = 0;
  mira(s, 2);
  assert.equal(s.bolts.length + s.marks.length, 0, 'atordida no ataca');
  // I el molinet de debò, caminant fins al seu costat
  ({ s, f } = florA({}, [['pedra', 1]]));
  f.two = true;
  f.shut = 9;
  f.tir = 99;
  [s.hero.x, s.hero.y] = [f.x - 130, f.y];
  mira(s, 1.65, { x: 1, y: 0 });
  assert.ok(Math.hypot(s.hero.x - f.x, s.hero.y - f.y) < f.r + 26, `${Math.hypot(s.hero.x - f.x, s.hero.y - f.y)}`);
  L = mira(s, 0.6);
  assert.ok(L.some((v) => v.t === 'desclou' && !v.sola) && f.daze > 0);
  // Si l'heroi se li enganxa, fueteja tot el voltant
  ({ s, f } = florA());
  [s.hero.x, s.hero.y] = [f.x, f.y + 30];
  f.wait = 0;
  L = mira(s, 0.05);
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'tija') && s.marks.some((m) => m.k === 'tija'));
  mira(s, 1);
  assert.equal(s.hero.hp, 5 - ED.VIATGE.cop[1]);
});

test('l’Eixam, el Pantà: una nit a mitges es desa i es reprèn igual, i les desades d’abans són del Cementiri', () => {
  const s = EIX.create({ seed: 12, hero: 'arlequi', nit: 'panta', hp: 9999 });
  const b = createBot(s);
  for (let i = 0; i < 60 * 70; i++) {
    EIX.step(s, think(b));
    while (s.pending > 0) EIX.take(s, EIX.offers(s)[0]);
  }
  s.webs.push({ id: 5, x: 10, y: 10, r: 16, life: 5, wear: 0.2, on: true });
  s.gasos.push({ x: -40, y: 12, r: 19, life: 3, max: 6 });
  const text = EIX.desa(s);
  const u = EIX.repren(text, s.view);
  assert.deepEqual([u.nit, u.webs.length, u.gasos.length], ['panta', 1, 1]);
  assert.equal(EIX.desa(u), text);
  for (let i = 0; i < 600; i++) {
    const inp = { x: Math.cos(i * 0.02), y: Math.sin(i * 0.02) };
    EIX.step(s, inp);
    EIX.step(u, inp);
  }
  assert.equal(EIX.desa(u), EIX.desa(s));
  // Amb la Flor a mig combat, en un camp de debò: el clos, les coses que ha trencat en sortir i el que estava fent
  const c = EIX.create({ seed: 7, hero: 'carter', nit: 'panta' });
  c.hero.hp = c.hero.maxHp = c.hero.baseHp = 60;
  capA(c);
  mira(c, 5);
  c.boss.hp = c.boss.maxHp * 0.4;
  mira(c, 3, { x: 0.6, y: 0.8 });
  assert.ok(c.broken.size > 0 && c.boss.two, 'ha trencat coses en sortir, i ja és desclosa');
  const v = EIX.repren(EIX.desa(c), c.view);
  assert.ok(v.boss && v.boss.type === 'flor' && v.arena && v.arena.r === EIX.R.clos);
  assert.ok(v.coses.filter((o) => o.trencada).length === c.coses.filter((o) => o.trencada).length);
  for (let i = 0; i < 480; i++) {
    const inp = { x: Math.cos(i * 0.03), y: Math.sin(i * 0.03) };
    EIX.step(c, inp);
    EIX.step(v, inp);
  }
  assert.equal(EIX.desa(v), EIX.desa(c));
  // Una nit desada abans que hi hagués el Pantà: és del Cementiri i no li falta res
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 2 })));
  const viatge = ['mapa', 'llavor', 'tm', 'mes', 'vencuts', 'portal', 'tresors', 'punts', 'encesos', 'copsMapa', 'abans', 'guany', 'net', 'multMax'];
  for (const k of ['nit', 'webs', 'gasos', 'arena', 'quiet', 'gas', 'torns', ...viatge]) delete vell[k];
  delete vell.hero.snare;
  const r = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([r.nit, r.webs, r.gasos, r.arena, r.hero.snare], ['cementiri', [], [], null, 0]);
  mira(r, 2, { x: 1, y: 0 });
  // I de quan cada mapa era una nit solta: es reprèn al mapa que toca, amb el rellotge segons els fanals que hi havia encesos (en feien falta sis)
  const solta = JSON.parse(EIX.desa(EIX.create({ seed: 2, nit: 'panta' })));
  for (const k of viatge) delete solta[k];
  Object.assign(solta, { lit: 3 });
  const q = EIX.repren(JSON.stringify(solta));
  assert.deepEqual([q.nit, q.mapa, q.tm, q.encesos, q.vencuts, q.punts], ['panta', 1, ED.VIATGE.dura / 2, 3, [], 0]);
  mira(q, 2, { x: 1, y: 0 });
  assert.equal(q.phase, 'joc');
  assert.equal(EIX.repren(EIX.desa(EIX.create({ seed: 2 })).replace('"nit":"cementiri"', '"nit":"lluna"')), null);
});

test('l’Eixam, el Pantà: el jugador automàtic hi arriba i el passa', () => {
  // Amb les millores del campament posades: el que es mira és que el Pantà es pugui passar, i no com n'és de difícil
  const { com, n } = viatges([['carter', 8], ['escuder', 9], ['arna', 8], ['gargola', 8]], PLE);
  assert.ok(n(1) >= 2 && n(2) >= 1, com);
}, true);

test('l’Eixam, la Farga: comença amb calius, hi ve l’Espinós gros i al final el Forjador', () => {
  const s = EIX.create({ seed: 4, nit: 'farga' });
  assert.ok(s.foes.length === 5 && s.foes.every((e) => e.type === 'caliu'));
  assert.deepEqual(vindran(s, 0).map((e) => e.type), ['espinos_gros']);
  // Només hi surten enemics de la Farga, i d'alguns n'hi ha un màxim alhora
  const t = EIX.create({ seed: 8, nit: 'farga' });
  EIX.posaHora(t, 0.8 * ED.VIATGE.dura);
  t.hero.hp = t.hero.maxHp = 500;
  mira(t, 45, { x: 0.3, y: 1 });
  const seus = new Set([...ED.NITS.farga.etapes.flatMap((e) => Object.keys(e.mix)), 'follet', 'espinos_gros', 'drac']);
  for (const e of t.foes) assert.ok(seus.has(e.type), e.type);
  for (const id of ['espinos', 'braser']) assert.ok(t.foes.filter((e) => e.type === id && !e.dead).length <= ED.FOES[id].max, id);
  // Amb el Forjador, les úniques bombes són les seves
  assert.deepEqual(Object.keys(ED.NITS.farga.etapes[6].mix), ['caliu']);
});

test('l’Eixam, la Farga: la bomba encén la metxa amb l’heroi a tocar, i l’esclat fa mal a tothom: a l’heroi i als altres enemics', () => {
  const B = ED.FOES.bomba;
  const [radi, mal, metxa, morta] = B.esclat;
  // Al costat de l'heroi: encén la metxa, s'atura i peta
  const s = nit({ nit: 'farga' });
  const b = gent(s, 'bomba', B.far - 6, 0);
  let L = mira(s, 0.1);
  assert.ok(L.some((v) => v.t === 'metxa' && v.id === b.id) && b.st === 'metxa');
  const x = b.x;
  L = mira(s, metxa + 0.1);
  assert.ok(b.dead && Math.abs(b.x - x) < 1e-9 && L.some((v) => v.t === 'esclat' && v.k === 'bomba' && v.r === radi));
  assert.deepEqual([6 - s.hero.hp, L.find((v) => v.t === 'mal').from], [1 + ED.VIATGE.cop[2], 'bomba']);
  // Si l'heroi se'n va mentre crema la metxa, no el toca; i de lluny no l'encén
  const t = nit({ nit: 'farga' });
  gent(t, 'bomba', B.far - 6, 0);
  L = mira(t, metxa + 0.2, { x: -1, y: 0 });
  assert.ok(L.some((v) => v.t === 'esclat') && t.hero.hp === 6);
  const lluny = nit({ nit: 'farga' });
  const q = gent(lluny, 'bomba', B.far + 40, 0);
  mira(lluny, 0.3);
  assert.ok(q.st !== 'metxa' && q.x < B.far + 40, 'camina cap a l’heroi');
  // Morta a cops també esclata, al cap d'un moment: s'emporta els que té a prop i no toca els de més enllà
  const u = totesLesCuques(nit({ nit: 'farga' }));
  u.power = 5; // el mal de l'esclat no depèn de la força de l'heroi
  const c = gent(u, 'bomba', 200, 0, { stun: 9 });
  const prop = [gent(u, 'caliu', 212, 0, { stun: 9 }), gent(u, 'caliu', 190, 9, { stun: 9 })];
  const gros = gent(u, 'espinos', 200, 20, { stun: 9 });
  const fora = gent(u, 'caliu', 200 + radi + 14, 0, { stun: 9 });
  assert.ok(mal > ED.FOES.caliu.hp && mal < ED.FOES.espinos.hp && mal > B.hp, 'mata els petits i les altres bombes; als grossos només els fa mal');
  mira(u, 0.05);
  EIX.fereix(u, c, 999, { by: 'prova' });
  assert.ok(c.dead && u.marks.length === 1 && u.marks[0].k === 'bomba');
  L = mira(u, morta - 0.1);
  assert.ok(!L.some((v) => v.t === 'esclat') && prop.every((e) => !e.dead));
  const morts = u.kills;
  L = mira(u, 0.2);
  assert.ok(L.some((v) => v.t === 'esclat') && prop.every((e) => e.dead) && !fora.dead && fora.hp === ED.FOES.caliu.hp);
  assert.equal(gros.hp, ED.FOES.espinos.hp - mal);
  assert.equal(u.kills, morts + 2);
  assert.ok(u.gems.length >= 2, 'els que s’emporta deixen cuques de llum');
  assert.equal(u.hero.hp, 6);
  // En cadena: cada bomba que cau fa petar la del costat, amb un moment entremig
  const w = nit({ nit: 'farga' });
  const fila = [0, 1, 2, 3].map((i) => gent(w, 'bomba', 200 + i * 24, 0, { stun: 9 }));
  mira(w, 0.05);
  EIX.fereix(w, fila[0], 999, { by: 'prova' });
  const quan = [];
  for (let i = 0; i < 60 * 4; i++) {
    EIX.step(w, { x: 0, y: 0 });
    for (const v of w.events) if (v.t === 'esclat') quan.push(w.t);
    w.events.length = 0;
  }
  assert.equal(quan.length, 4);
  for (let i = 1; i < 4; i++) assert.ok(Math.abs(quan[i] - quan[i - 1] - morta) < 0.05, `${quan}`);
  // L'esclat esmicola les coses del camp que té al costat
  const camp = EIX.create({ seed: 5, hero: 'fanaler', first: null, nit: 'farga' });
  camp.foes.length = 0;
  camp.clock.spawn = -1e9;
  const cosa = camp.coses.find((o) => !o.trencada);
  camp.marks.push({ x: cosa.cx, y: cosa.cy, r: radi, t: 0, T: 0.05, dmg: 1, k: 'bomba', foes: mal });
  mira(camp, 0.2);
  assert.ok(cosa.trencada && camp.broken.has(cosa.id));
});

test('l’Eixam, la Farga: l’Espinós gros dispara dues tandes de punxes curtes al voltant', () => {
  let L;
  // L'Espinós gros: dues tandes, la segona pels forats de la primera
  const G = ED.FOES.espinos_gros;
  const g = nit({ nit: 'farga' });
  g.hero.hp = g.hero.maxHp = 50;
  const gros = gent(g, 'espinos_gros', 60, 0, { cd: 0 });
  mira(g, 0.05 + G.avis);
  const primera = g.bolts.map((b) => Math.atan2(b.vy, b.vx));
  assert.equal(primera.length, G.punxes[0]);
  assert.equal(gros.st, 'avis');
  L = mira(g, G.dues + 0.05);
  assert.equal(g.bolts.length, 2 * G.punxes[0]);
  const segona = g.bolts.slice(G.punxes[0]).map((b) => Math.atan2(b.vy, b.vx));
  const prop = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const a of segona) assert.ok(Math.abs(Math.min(...primera.map((b) => prop(a, b))) - Math.PI / G.punxes[0]) < 1e-6);
  assert.ok(gros.st !== 'avis' && !gros.segona);
});

test('l’Eixam, la Farga: el foc de terra crema qui el trepitja, s’apaga sol i encén les bombes', () => {
  const [radi, dura] = [13, 4];
  const s = nit({ nit: 'farga' });
  s.brases.push({ x: 60, y: 0, r: radi, life: dura, max: dura });
  mira(s, 0.5);
  assert.equal(s.hero.hp, 6);
  [s.hero.x, s.hero.y] = [62, 0];
  let L = mira(s, 0.1);
  assert.deepEqual([6 - s.hero.hp, L.find((x) => x.t === 'mal').from], [1 + ED.VIATGE.cop[2], 'brasa']);
  s.hero.x += 200;
  mira(s, dura);
  assert.equal(s.brases.length, 0);
  // Una bomba que hi passa s'encén; i els follets encenen les que troben
  const u = nit({ nit: 'farga' });
  u.brases.push({ x: 150, y: 0, r: radi, life: 9, max: 9 });
  const bomba = gent(u, 'bomba', 150 + radi + 20, 0);
  mira(u, 0.2);
  assert.ok(bomba.st !== 'metxa');
  L = mira(u, 1.2);
  assert.ok(L.some((x) => x.t === 'metxa' && x.id === bomba.id), 'en passar pel foc');
  const w = nit({ nit: 'farga' });
  const quieta = gent(w, 'bomba', 150, 0, { stun: 9 });
  const follet = gent(w, 'follet', 150 - ED.FOES.follet.encen - 30, 0, { dir: 0 });
  mira(w, 0.2);
  assert.ok(quieta.st !== 'metxa');
  mira(w, 0.5);
  assert.equal(quieta.st, 'metxa');
  assert.ok(!follet.dead);
});

test('l’Eixam, el Forjador: entra caminant, pica amb el martell, fa ploure ferro, llança bombes i crida follets', () => {
  const F = ED.FOES.forjador;
  const s = nit({ nit: 'farga', hp: 60 });
  capA(s);
  let L = mira(s, 0.1);
  aSoles(s);
  const e = s.boss;
  assert.ok(e && e.type === 'forjador' && e.st === 'entra' && L.some((v) => v.t === 'cap'));
  assert.ok(e.y < s.hero.y - s.view[1], 'encara no es veu');
  assert.ok(!s.arena, 'no tanca l’heroi enlloc');
  const { T, cop } = ED.ENTRADA.forjador;
  mira(s, T - cop - 0.1);
  assert.ok(e.st === 'entra' && Math.abs(e.y - e.y1) < 2 && e.y > s.hero.y - s.view[1], 'ja és a lloc, i es veu');
  mira(s, cop + 0.05);
  assert.ok(e.st == null);
  const fa = (que) => {
    const plan = ['martell', 'bombes', 'martell', 'ferro', 'martell', 'crida'];
    Object.assign(e, { n: plan.indexOf(que), wait: 0, st: null, mark: null });
    s.marks.length = s.bolts.length = s.brases.length = 0;
    s.foes = s.foes.filter((f) => f === e);
    [e.x, e.y] = [s.hero.x + 60, s.hero.y];
    return mira(s, 0.05);
  };
  // El martell: un avís rodó cap a l'heroi; on cau, mal de debò, un cràter de brases i espurnes tot al voltant
  L = fa('martell');
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'martell') && e.st === 'avis' && e.mark && e.mark.r > 25);
  assert.ok(Math.hypot(e.mark.x - s.hero.x, e.mark.y - s.hero.y) < 12, 'apunta a l’heroi');
  const vida = s.hero.hp;
  L = mira(s, 1.2);
  assert.ok(L.some((v) => v.t === 'cau' && v.martell) && !e.mark);
  assert.deepEqual([vida - s.hero.hp, L.find((v) => v.t === 'mal').from], [1 + 1 + ED.VIATGE.cop[2], 'forjador']);
  assert.ok(s.brases.length === 1 && s.brases[0].crater);
  assert.equal(s.bolts.filter((b) => b.k === 'espurna').length, 8);
  // De lluny no hi arriba: fa ploure ferro
  Object.assign(e, { n: 0, wait: 0, st: null });
  s.marks.length = s.bolts.length = 0;
  [e.x, e.y] = [s.hero.x + 150, s.hero.y];
  L = mira(s, 0.05);
  assert.equal(L.find((v) => v.t === 'capfa').what, 'ferro');
  // El ferro: uns quants avisos al voltant de l'heroi, un a sobre
  L = fa('ferro');
  assert.equal(s.marks.filter((m) => m.k === 'ferro').length, 6);
  assert.ok(s.marks.some((m) => Math.hypot(m.x - s.hero.x, m.y - s.hero.y) < 1));
  assert.ok(s.marks.every((m) => !m.brasa), 'abans de posar-se roent, el ferro no deixa foc');
  // Les bombes surten del seu costat
  L = fa('bombes');
  const bombes = s.foes.filter((f) => f.type === 'bomba');
  assert.equal(bombes.length, 3);
  for (const b of bombes) assert.ok(Math.hypot(b.x - e.x, b.y - e.y) < e.r + 24 && b.x < e.x, 'surten del seu costat, cap a l’heroi');
  // I crida follets
  L = fa('crida');
  assert.ok(L.some((v) => v.t === 'esbart' && v.type === 'follet') && s.foes.filter((f) => f.type === 'follet').length >= 8);
  // Si l'heroi se'n va lluny, allarga el pas
  Object.assign(e, { wait: 5, st: null });
  [e.x, e.y] = [s.hero.x + 60, s.hero.y];
  mira(s, 0.05);
  const prop = Math.hypot(e.vx, e.vy);
  [e.x, e.y] = [s.hero.x + 220, s.hero.y];
  mira(s, 0.05);
  assert.ok(Math.abs(prop - F.spd) < 1e-6 && Math.hypot(e.vx, e.vy) > F.spd * 2);
});

test('l’Eixam, el Forjador: a mitja vida es posa roent i gairebé no rep mal, fins que una bomba li esclata a tocar', () => {
  const F = ED.FOES.forjador;
  const [part, aturat, fred] = F.roent;
  const s = nit({ nit: 'farga', hp: 60 });
  capA(s);
  mira(s, 0.1);
  entrat(s);
  const e = s.boss;
  e.wait = 99;
  // Abans, un cop li fa el que li ha de fer
  const cop = (n = 100) => {
    const v = e.hp;
    EIX.fereix(s, e, n, { by: 'prova' });
    return v - e.hp;
  };
  assert.equal(cop(), 100);
  e.hp = e.maxHp * 0.49;
  let L = mira(s, 0.05);
  assert.ok(e.two && L.some((v) => v.t === 'fase2' && v.type === 'forjador'));
  mira(s, ED.CANVI.T);
  assert.ok(e.roent && e.st == null);
  assert.ok(Math.abs(cop() - 100 * part) < 1e-6);
  // Roent, crema el terra per on passa
  e.wait = 99;
  mira(s, 1.5);
  assert.ok(s.brases.length >= 2 && s.brases.every((b) => !b.crater));
  // Una bomba que peta lluny no li fa res
  e.wait = 99;
  const lluny = gent(s, 'bomba', e.x + 120, e.y, { stun: 9 });
  EIX.fereix(s, lluny, 999, { by: 'prova' });
  mira(s, ED.FOES.bomba.esclat[3] + 0.1);
  assert.ok(e.roent);
  // Una que li peta a tocar l'esquerda: s'atura, es refreda i rep de valent
  const vida = e.hp;
  const b = gent(s, 'bomba', e.x + e.r + 8, e.y, { stun: 9 });
  EIX.fereix(s, b, 999, { by: 'prova' });
  L = mira(s, ED.FOES.bomba.esclat[3] + 0.1);
  assert.ok(L.some((v) => v.t === 'esquerda') && !e.roent && e.daze > 0 && e.fred > 0);
  assert.ok(Math.abs(vida - e.hp - e.maxHp * F.bombes * 1.4) < 1e-6, 'la bomba li treu una part de la vida, sigui quin sigui el grau');
  assert.equal(cop(), 140);
  const on = [e.x, e.y];
  e.wait = 0;
  L = mira(s, aturat - 0.4);
  assert.ok(e.daze > 0 && Math.hypot(e.x - on[0], e.y - on[1]) < 1e-6 && !L.some((v) => v.t === 'capfa'), 'esquerdat, no fa res');
  mira(s, 0.5);
  assert.ok(!(e.daze > 0));
  assert.equal(cop(), 100);
  // I al cap d'una estona es torna a escalfar
  e.wait = 99;
  L = mira(s, fred - aturat + 0.3);
  assert.ok(e.roent && L.some((v) => v.t === 'roent'));
  assert.ok(Math.abs(cop() - 100 * part) < 1e-6);
  // Roent, el ferro que fa ploure deixa foc, i les bombes que llança són més
  Object.assign(e, { n: 3, wait: 0, st: null });
  s.marks.length = 0;
  L = mira(s, 0.05);
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'ferro') && s.marks.every((m) => m.brasa > 0) && s.marks.length === 9);
  // Quan cau, s'obre el portal i no queda foc
  s.events.length = 0;
  venc(s, e);
  passa(s, 1 / 60);
  assert.ok(s.phase === 'joc' && s.portal && s.brases.length === 0 && s.marks.length === 0);
  assert.equal(esdev(s, 'portal').length, 1);
});

test('l’Eixam, la Farga: una nit a mitges es desa i es reprèn igual, també amb el Forjador a mig combat', () => {
  const s = EIX.create({ seed: 12, hero: 'arlequi', nit: 'farga' });
  const b = createBot(s);
  etapaA(s, 4);
  s.hero.hp = s.hero.maxHp = s.hero.baseHp = 999;
  for (let i = 0; i < 60 * 40; i++) {
    EIX.step(s, think(b));
    while (s.pending > 0) EIX.take(s, EIX.offers(s)[0]);
  }
  s.brases.push({ x: 20, y: 12, r: 14, life: 3, max: 4.5 });
  const text = EIX.desa(s);
  const u = EIX.repren(text, s.view);
  assert.deepEqual([u.nit, u.brases.length], ['farga', s.brases.length]);
  assert.equal(EIX.desa(u), text);
  for (let i = 0; i < 600; i++) {
    const inp = { x: Math.cos(i * 0.02), y: Math.sin(i * 0.02) };
    EIX.step(s, inp);
    EIX.step(u, inp);
  }
  assert.equal(EIX.desa(u), EIX.desa(s));
  // Amb el Forjador roent, bombes amb la metxa encesa i foc a terra
  const c = EIX.create({ seed: 7, hero: 'carter', nit: 'farga' });
  c.hero.hp = c.hero.maxHp = c.hero.baseHp = 90;
  capA(c);
  mira(c, 4);
  c.boss.hp = c.boss.maxHp * 0.45;
  mira(c, 6, { x: 0.6, y: 0.8 });
  assert.ok(c.boss.two && c.brases.length > 0);
  const v = EIX.repren(EIX.desa(c), c.view);
  assert.ok(v.boss && v.boss.type === 'forjador' && v.boss.two && v.brases.length === c.brases.length);
  for (let i = 0; i < 600; i++) {
    const inp = { x: Math.cos(i * 0.03), y: Math.sin(i * 0.03) };
    EIX.step(c, inp);
    EIX.step(v, inp);
  }
  assert.equal(EIX.desa(v), EIX.desa(c));
  // Una nit desada abans que hi hagués la Farga no té brases, i es reprèn igualment
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 2, nit: 'panta' })));
  delete vell.brases;
  const r = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([r.nit, r.brases], ['panta', []]);
  mira(r, 2, { x: 1, y: 0 });
});

// ---------- El Far Apagat: l'últim combat ----------
import * as FARO from '../web/js/eixam-far.js';

// Dalt del far, amb l'Apagallums ja a la plataforma. No fa res pel seu compte fins que la prova li ho digui
const farA = (o = {}, arts = []) => {
  const s = nit({ nit: 'far', hp: 9999, ...o }, arts);
  mira(s, ED.FAR.ve + 0.05);
  const e = s.boss;
  mira(s, 1.8);
  Object.assign(e, { st: null, next: null, wait: 1e9 });
  return { s, e };
};
const apagat = (s, i) => {
  s.far.foc.cd = 1e9; // i que no tiri fins que la prova ho vulgui
  return Object.assign(s.lamps[i], { lit: false, fill: 0, t: s.t });
};
// L'heroi es queda al costat del fanal i fins que l'encén
const encenA = (s, i) => {
  [s.hero.x, s.hero.y] = [s.lamps[i].x * 0.9, s.lamps[i].y * 0.9];
  return mira(s, ED.FAR.encen[1] + 0.05);
};
// Li treu la vida que calgui perquè canviï de fase, i passa el canvi
const canviaA = (s, e) => {
  EIX.fereix(s, e, 1e12, { by: 'prova', raw: true, ple: true });
  const L = mira(s, ED.FAR.canvi + 0.1);
  e.wait = 1e9;
  return L;
};

test('l’Eixam, el Far: ni rellotge, ni eixam, ni cofres, ni portal; quatre fanals encesos i l’Apagallums', () => {
  const s = EIX.create({ seed: 5, nit: 'far', hero: 'roc', hp: 9999 });
  assert.ok(s.far && s.lamps.length === ED.FAR.n && FARO.encesos(s) === 4 && s.mapa === ED.RUTA.length - 1);
  assert.deepEqual([s.foes.length, s.cofres.length, s.jars.length, s.coses.length, s.portal], [0, 0, 0, 0, null]);
  let L = mira(s, ED.FAR.ve + 0.1);
  assert.deepEqual(L.filter((v) => v.t === 'cap').map((v) => v.type), ['apagallums']);
  // Surt lluny de l'heroi, i mentre entra no se li pot fer mal
  const e = s.boss;
  assert.ok(Math.hypot(e.x - s.hero.x, e.y - s.hero.y) > 100);
  EIX.fereix(s, e, 1e9, { by: 'prova' });
  assert.equal(e.hp, e.maxHp);
  // Per molt que duri, no hi ve ningú més ni hi passa res del que passa als altres mapes
  L = mira(s, 60);
  assert.ok(s.foes.length === 1 && s.mes === 0 && !s.fets.ara && !s.mercat.ara && !s.portal && s.cofres.length === 0 && s.gems.length === 0);
  assert.ok(!L.some((v) => ['fet', 'elit', 'etapa', 'queda', 'temps', 'portal'].includes(v.t)));
  // I de la plataforma no se'n surt
  mira(s, 8, { x: 0, y: 1 });
  assert.ok(Math.hypot(s.hero.x, s.hero.y) <= ED.FAR.r);
});

test('l’Eixam, el Far: les quatre fases tenen tots els números, i res no és instantani ni travessa la plataforma de cop', () => {
  const F = ED.FAR;
  const n = F.talls.length + 1;
  assert.equal(n, 4);
  for (const [k, L] of Object.entries({ ritme: F.ritme, mans: F.mans, mantell: F.mantell, plans: F.plans, robat: F.robat.n, robatC: F.robat.cada, corona: F.corona.n, buit: F.corona.buit, gira: F.gira.bracos, con: F.con.n, marea: F.marea.n, carrega: F.carrega.n })) assert.equal(L.length, n, k);
  assert.ok(F.talls.every((t, i) => t > 0 && t < (F.talls[i - 1] || 1)) && F.mantell.every((m, i) => m <= F.n && (!i || m > F.mantell[i - 1])));
  // El que vola va a poc a poc, i el que pica avisa abans
  for (const v of [F.corona.v, F.gira.v, F.robat.v, -F.marea.v]) assert.ok(v > 20 && v < 70, `${v}`);
  for (const t of [F.con.T, F.ombres.T, F.carrega.T, F.robat.T, F.apaga, F.totfosc, F.canvi]) assert.ok(t >= 0.75, `${t}`);
  assert.ok(F.carrega.v * F.carrega.dura < F.r, 'l’envestida és curta');
  // La plataforma hi cap sencera, d'esquerra a dreta: res no ve de fora de la pantalla
  assert.ok(F.vista >= 2 * F.r && F.vista < 2 * F.r + 30);
  // Entre dues de les llums que tira un fanal hi cap l'heroi més de dues vegades, i entre dues de l'espiral, a mig camí, també hi passa
  const toca = 2 * (3.2 + 5.2 * 0.75);
  assert.ok(F.robat.forat > 2.2 * toca && F.robat.prop * F.robat.obre[1] > 2 * toca);
  assert.ok(Math.hypot(F.gira.v * F.gira.cada, F.gira.gir * 55) > 1.9 * toca);
  // Els forats de la rotllana: hi passa l'heroi amb marge quan li arriba
  for (const b of F.corona.buit) assert.ok(60 * 2 * Math.PI * ((b + 1) / F.corona.llums) > 30);
  const text = ['name', 'desc', 'inici', 'final', 've'].map((k) => `${ED.NITS.far[k]} ${TEXTS[ED.NITS.far[k]].join(' ')}`).join(' ');
  assert.ok(!/\b(raigs?|rayos?|beams?|lasers?)\b/i.test(text));
});

test('l’Eixam, el Far: a la claror d’un fanal l’Apagallums rep tot el mal; a les fosques, una tercera part', () => {
  const { s, e } = farA();
  const cop = () => {
    const hp = e.hp;
    EIX.fereix(s, e, 1000, { by: 'prova', raw: true });
    return Math.round(hp - e.hp);
  };
  [s.hero.x, s.hero.y] = [0, 60];
  [e.x, e.y] = [s.lamps[2].x * 0.8, s.lamps[2].y * 0.8];
  mira(s, 0.05);
  assert.ok(e.clar && FARO.clar(s, e.x, e.y));
  assert.equal(cop(), 1000);
  apagat(s, 2);
  mira(s, 0.05);
  assert.ok(!e.clar);
  assert.equal(cop(), Math.round(1000 * ED.FOES.apagallums.fosc));
  assert.ok(ED.FOES.apagallums.fosc < 0.4);
  // La claror dels fanals es va fent petita amb el temps, fins a un mínim
  const r0 = s.far.llum;
  s.tm = ED.FAR.minva * 2;
  mira(s, 0.05);
  assert.deepEqual([r0 > 60, s.far.llum], [true, ED.FAR.llum[1]]);
});

test('l’Eixam, el Far: va a apagar els fanals; un molinet carregat a tocar seu l’atura, i sense ell el fanal s’apaga', () => {
  const amb = (fuet) => {
    const { s, e } = farA();
    [s.hero.x, s.hero.y] = [0, 120];
    Object.assign(e, { n: 0, wait: 0 });
    let [anuncia, apaga] = [0, 0];
    for (let i = 0; i < 60 * 8 && !apaga && !(e.daze > 0); i++) {
      for (const v of mira(s, 1 / 60)) {
        if (v.t === 'apagara') anuncia = s.t;
        if (v.t === 'apaga') apaga = s.t;
      }
      if (fuet && anuncia && s.t - anuncia > 0.5) EIX.fereix(s, e, 10, { by: 'fuetada', crack: true });
    }
    return { s, e, anuncia, apaga };
  };
  const a = amb(false);
  assert.ok(a.anuncia && Math.abs(a.apaga - a.anuncia - ED.FAR.apaga) < 0.05, 'avisa abans d’apagar-lo');
  assert.equal(FARO.encesos(a.s), 3);
  const b = amb(true);
  assert.deepEqual([b.apaga, FARO.encesos(b.s), b.s.far.atura], [0, 4, 1]);
  assert.ok(b.e.daze > ED.FAR.atura - 0.1);
  // Aturat no fa res, i rep més
  const hp = b.e.hp;
  EIX.fereix(b.s, b.e, 1000, { by: 'prova', raw: true, ple: true });
  assert.equal(Math.round(hp - b.e.hp), 1400);
  // Un molinet carregat quan no n'apaga cap no l'atura
  const c = farA();
  EIX.fereix(c.s, c.e, 10, { by: 'fuetada', crack: true });
  assert.ok(!(c.e.daze > 0));
});

test('l’Eixam, el Far: un fanal es torna a encendre quedant-s’hi o amb el molinet, i si ell és a prop l’enlluerna', () => {
  const { s, e } = farA({}, [['tall', 1]]);
  [e.x, e.y] = [0, -120];
  apagat(s, 0);
  let L = encenA(s, 0);
  assert.deepEqual(L.filter((v) => v.t === 'encen').map((v) => [v.com, v.n]), [['peu', 4]]);
  assert.ok(!(e.daze > 0), 'de lluny, l’esclat no li arriba');
  // Si se'n va abans d'hora, el que portava es va perdent
  apagat(s, 0);
  [s.hero.x, s.hero.y] = [s.lamps[0].x, s.lamps[0].y - 10];
  mira(s, 1);
  const ple = s.lamps[0].fill;
  s.hero.y -= 60;
  mira(s, 1);
  assert.ok(ple > 0.6 && s.lamps[0].fill < ple && !s.lamps[0].lit);
  // Caminant i aturant-s'hi amb el molinet carregat, de cop
  [e.x, e.y] = [s.lamps[0].x, s.lamps[0].y - 40];
  [s.hero.x, s.hero.y] = [s.lamps[0].x - 110, s.lamps[0].y];
  for (let i = 0; i < 400 && s.lamps[0].x - s.hero.x > 34; i++) EIX.step(s, { x: 1, y: 0 });
  assert.ok(!s.lamps[0].lit && s.load >= ED.FAR.fuet[1]);
  L = mira(s, 0.3);
  assert.deepEqual(L.filter((v) => v.t === 'encen').map((v) => v.com), ['fuet']);
  assert.ok(L.some((v) => v.t === 'enlluerna') && e.daze > 0 && s.far.enlluerna === 1);
});

test('l’Eixam, el Far: no se salta cap fase; en canviar-ne ho apaga tot i no rep mal fins que hi ha prou fanals encesos alhora', () => {
  const { s, e } = farA();
  for (const f of [2, 3]) {
    let L = canviaA(s, e);
    assert.deepEqual(L.filter((v) => v.t === 'fase').map((v) => v.n), [f], 'una fase cada cop, per fort que se li pegui');
    assert.ok(Math.abs(e.hp / e.maxHp - ED.FAR.talls[f - 2]) < 1e-9);
    assert.ok(L.some((v) => v.t === 'totfosc') && FARO.encesos(s) === 0 && e.mantell === ED.FAR.mantell[f - 1]);
    const hp = e.hp;
    EIX.fereix(s, e, 1e9, { by: 'prova' });
    EIX.fereix(s, e, 1e9, { by: 'fuetada', crack: true });
    assert.equal(e.hp, hp, 'embolcallat, res no li fa mal');
    for (let i = 0; i < ED.FAR.mantell[f - 1]; i++) {
      assert.ok(e.mantell && !(e.daze > 0), `${f}: ${i}`);
      L = encenA(s, i);
    }
    // El darrer trenca la fosca, i es queda estabornit
    assert.ok(L.some((v) => v.t === 'trenca') && !e.mantell && e.daze > 0 && s.far.trenca === f - 1);
    // Des de la tercera, cada fanal el crema
    assert.ok(Math.abs(hp - e.hp - (f > 2 ? ED.FAR.mantell[f - 1] * e.maxHp * ED.FAR.crema : 0)) < 1);
    EIX.fereix(s, e, 1000, { by: 'prova', raw: true });
    assert.ok(e.hp < hp);
    e.daze = 0;
  }
  // Mentre va embolcallat no se'n torna a apagar cap: si no, no s'acabaria mai
  const q = farA();
  canviaA(q.s, q.e);
  encenA(q.s, 0);
  q.e.wait = 0;
  for (let i = 0; i < 60 * 25; i++) {
    [q.s.hero.x, q.s.hero.y] = [q.s.lamps[0].x * 0.9, q.s.lamps[0].y * 0.9];
    EIX.step(q.s, { x: 0, y: 0 });
  }
  assert.ok(q.e.mantell === 2 && q.s.lamps[0].lit && FARO.encesos(q.s) === 1);
});

test('l’Eixam, el Far: a l’última fosca el vencen els fanals: el quart és el cop de gràcia, i el far torna a cremar', () => {
  const { s, e } = farA({ hero: 'roc' }, [['tall', 3]]);
  for (let i = 0; i < 3; i++) {
    canviaA(s, e);
    if (i < 2) (e.mantell = 0), (e.daze = 0);
  }
  assert.ok(FARO.darrera(e) && e.mantell === ED.FAR.n);
  const hp = e.hp;
  assert.ok(Math.abs(hp / e.maxHp - ED.FAR.talls[2]) < 1e-9);
  s.tm = 100;
  const punts = s.punts;
  for (let i = 0; i < 4; i++) {
    assert.ok(!e.dead && s.phase === 'joc');
    const L = encenA(s, i);
    if (i < 3) assert.ok(Math.abs(e.hp - hp * (1 - (i + 1) / 4)) < 9, `${i}: ${e.hp / hp}`);
    else assert.ok(L.some((v) => v.t === 'venc' && v.far));
  }
  // Tots encesos, res no pot fer mal, i al cap d'un moment s'acaba el viatge
  assert.ok(e.dead && s.phase === 'alba' && FARO.encesos(s) === 4 && s.bolts.length + s.marks.length + s.waves.length === 0);
  assert.ok(s.punts > punts + (ED.FAR.punts[0] - 115) * ED.FAR.punts[1], 'com més aviat, més punts');
  assert.deepEqual(s.vencuts.slice(-1), ['far']);
  const vida = s.hero.hp;
  const L = mira(s, ED.FAR.alba + 0.1);
  assert.ok(s.phase === 'fi' && s.hero.hp === vida && L.filter((v) => v.t === 'guanyada').length === 1);
});

test('l’Eixam, el Far: a les fosques surten mans de terra; i des de la segona fase, dels fanals apagats, llums', () => {
  const { s, e } = farA();
  const [primera] = ED.FAR.mans[0];
  const compta = (t) => {
    const L = [];
    for (let i = 0; i < t * 60; i++) L.push(...mira(s, 1 / 60));
    return (k) => L.filter((v) => v.t === k).length;
  };
  // A la claror, cap mà
  [s.hero.x, s.hero.y] = [s.lamps[0].x * 0.8, s.lamps[0].y * 0.8];
  assert.equal(compta(primera * 2)('mans'), 0);
  // A les fosques, sí: al cap d'una estona i just on és
  [s.hero.x, s.hero.y] = [0, 40];
  assert.ok(!FARO.clar(s, 0, 40));
  assert.equal(compta(primera - 0.2)('mans'), 0);
  assert.ok(compta(0.4)('mans') === 1 && s.marks.some((m) => m.k === 'ma' && m.T === ED.FAR.ombres.T));
  // A la primera fase, un fanal apagat no fa res
  apagat(s, 2);
  s.far.foc.cd = 0;
  assert.equal(compta(4)('escup'), 0);
  // A la segona tiren per torns: mai dos alhora, cada un s'infla abans i no repeteix si n'hi ha un altre
  canviaA(s, e);
  [s.hero.x, s.hero.y] = [0, 60];
  s.bolts.length = 0;
  const q = ED.FAR.robat;
  const N = q.n[1];
  const L = [];
  for (let i = 0; i < 15 * 60; i++) {
    const n = s.bolts.length;
    const h = { x: s.hero.x, y: s.hero.y };
    for (const v of mira(s, 1 / 60)) {
      if (v.t === 'inflama') L.push({ id: v.id, de: i / 60 });
      if (v.t !== 'escup') continue;
      const o = L.at(-1);
      assert.ok(o.id === v.id && !o.a, 'el que tira és el que s’havia inflat');
      o.a = i / 60;
      const B = s.bolts.slice(-N);
      assert.ok(s.bolts.length >= n - N && B.every((b) => b.k === 'llum' && Math.abs(Math.hypot(b.vx, b.vy) - q.v) < 1e-6));
      // Allà on és l'heroi, entre l'una i l'altra hi ha el forat promès
      const D = Math.hypot(h.x - v.x, h.y - v.y);
      const A = B.map((b) => Math.atan2(b.vy, b.vx));
      for (let k = 1; k < N; k++) {
        const g = Math.abs(Math.atan2(Math.sin(A[k] - A[k - 1]), Math.cos(A[k] - A[k - 1])));
        assert.ok(2 * D * Math.sin(g / 2) > q.forat * 0.85, `${D.toFixed(0)} lluny, ${g.toFixed(2)} obert`);
      }
    }
    s.hero.hp = 9999;
  }
  const F = L.filter((o) => o.a);
  assert.ok(F.length >= 4 && new Set(F.map((o) => o.id)).size >= 3, `${F.length} tirades`);
  for (const [i, o] of F.entries()) assert.ok(Math.abs(o.a - o.de - q.T) < 0.05 && (!i || (o.de >= F[i - 1].a && o.id !== F[i - 1].id)));
  // Al final ja no canvia de lloc on apunta: qui es mou, l'esquiva
  Object.assign(s.far.foc, { id: 0, cd: 0 });
  mira(s, 0.05);
  s.far.foc.t = q.fixa - 0.01;
  mira(s, 1 / 60);
  const an = s.far.foc.an;
  s.hero.x = 40;
  mira(s, 0.1);
  assert.equal(s.far.foc.an, an);
  // Si l'heroi l'està encenent ho deixa córrer, i quan l'Apagallums és estabornit no en tira cap
  for (const l of s.lamps) Object.assign(l, { lit: l.id !== s.far.foc.id });
  const l = s.lamps.find((o) => !o.lit);
  [s.hero.x, s.hero.y] = [l.x, l.y - 12];
  assert.equal(compta(0.6)('escup'), 0);
  assert.equal(s.far.foc.id, 0);
  [s.hero.x, s.hero.y] = [0, 60];
  Object.assign(l, { lit: false, fill: 0 });
  s.far.foc.cd = 0;
  e.daze = 2;
  assert.equal(compta(1.8)('escup'), 0);
  // Una partida desada d'abans que tiressin per torns
  delete s.far.foc;
  const v = EIX.repren(EIX.desa(s));
  mira(v, 0.5);
  assert.ok(v.far.foc);
});

test('l’Eixam, el Far: faci el que faci, i amb els quatre fanals apagats, sempre hi ha per on sortir-ne', () => {
  // Es busca un camí sense cap cop des de cada un dels atacs de cada fase, l'un darrere l'altre com els fa de debò (vegeu escapa.mjs). L'heroi hi fa el
  // doble de bulto i només canvia de direcció quatre cops per segon: si així se'n surt, hi ha un forat que es veu
  const tancats = [];
  ED.FAR.plans.forEach((P, f) => P.forEach((a, i) => {
    const o = { fase: f + 1, primer: i, grau: (i % 2) * 3, seed: 11 + i, lloc: i };
    const surt = [16, 60].some((feix) => escapa(alFar(o).s, { segons: 7, cada: 0.25, marge: 2, feix }).viu >= 7);
    if (!surt) tancats.push(`fase ${f + 1}, ${a}, grau ${o.grau}`);
  }));
  assert.deepEqual(tancats, []);
}, true);

test('l’Eixam, el Far: si envesteix contra el pilar es queda estabornit, i ni ell ni l’heroi no surten de la plataforma', () => {
  const { s, e } = farA();
  [e.x, e.y] = [0, -60];
  [s.hero.x, s.hero.y] = [0, 50]; // el pilar és entre tots dos
  Object.assign(e, { n: ED.FAR.plans[1].indexOf('carrega'), fase: 2, wait: 0 });
  let L = mira(s, 0.1);
  assert.ok(L.some((v) => v.t === 'capfa' && v.what === 'carrega') && e.st === 'avis');
  L = mira(s, ED.FAR.carrega.T + ED.FAR.carrega.dura);
  assert.ok(L.some((v) => v.t === 'xoca') && e.daze > 1 && s.far.xoca === 1);
  assert.ok(Math.hypot(e.x, e.y) >= ED.FAR.mig);
  // Jugat de debò, a cada grau i a cada fase
  for (let g = 0; g <= ED.MAX_GRAU; g++) {
    const q = farA({ grau: g, hero: Object.keys(ED.INICI)[g * 2], seed: 20 + g }, [['tall', 3], ['orbes', 3], ['botes', 2]]);
    const b = createBot(q.s);
    q.e.wait = 0.1;
    let [fora, llums, rapid] = [0, 0, 0];
    for (let i = 0; i < 60 * 80 && q.s.phase === 'joc'; i++) {
      EIX.step(q.s, think(b));
      q.s.events.length = 0;
      if (i === 60 * 20 || i === 60 * 45) EIX.fereix(q.s, q.e, 1e12, { by: 'prova', raw: true, ple: true });
      const h = q.s.hero;
      if (Math.hypot(h.x, h.y) > ED.FAR.r + 0.01 || Math.hypot(q.e.x, q.e.y) > ED.FAR.r + 0.01 || Math.hypot(h.x, h.y) < ED.FAR.mig - 0.01) fora++;
      llums = Math.max(llums, q.s.bolts.length);
      for (const o of q.s.bolts) rapid = Math.max(rapid, Math.hypot(o.vx, o.vy));
    }
    assert.ok(q.e.fase >= 2 && fora === 0, `grau ${g}: fase ${q.e.fase}, fora ${fora}`);
    assert.ok(llums > 20 && llums < 320 && rapid < 70, `grau ${g}: ${llums} llums, ${rapid}`);
  }
});

test('l’Eixam, el Far: el combat es desa i es reprèn tal com era, també embolcallat de fosca i mentre el far s’encén', () => {
  const s = EIX.create({ seed: 8, nit: 'far', hero: 'arlequi', hp: 9999, first: 'orbes' });
  const b = createBot(s);
  const juga = (t) => { for (let i = 0; i < t * 60; i++) EIX.step(s, think(b)); };
  const igual = (t, com) => {
    const v = EIX.repren(EIX.desa(s));
    assert.ok(v && v.far && v.boss && v.boss.type === 'apagallums', com);
    for (let i = 0; i < t * 60; i++) EIX.step(v, { x: Math.sin(i / 40), y: Math.cos(i / 55) });
    for (let i = 0; i < t * 60; i++) EIX.step(s, { x: Math.sin(i / 40), y: Math.cos(i / 55) });
    assert.equal(EIX.desa(v), EIX.desa(s), com);
  };
  juga(12);
  igual(6, 'a la primera fase');
  EIX.fereix(s, s.boss, 1e12, { by: 'prova', raw: true, ple: true });
  juga(2.2);
  assert.ok(s.boss.mantell === 2);
  igual(3, 'embolcallat');
  s.phase = 'alba';
  s.far.fi = 2;
  const v = EIX.repren(EIX.desa(s));
  passa(v, 2.1);
  assert.equal(v.phase, 'fi');
});

test('l’Eixam, el Far: amb un bon equip, el jugador automàtic el venç; a cada grau aguanta més', () => {
  const equip = (s) => {
    for (const [id, n] of [['tall', 3], ['orbes', 3], ['espurna', 3], ['oli', 3], ['cor', 3], ['botes', 3]]) for (let i = 0; i < n; i++) EIX.take(s, { id });
    s.power *= 340;
  };
  // Mesurat amb setze llavors per heroi, tots al màxim: l'Arna i l'Escuder hi guanyen sempre; el Cremallot i el Fanaler, sis cops; el Roc, dos. A Infern, l'Escuder, cap
  const R = [['escuder', 5], ['escuder', 6], ['arna', 1], ['arna', 2]].map(([hero, seed]) => {
    let posat = false;
    return play({ ...HL.alEixam(hero, ...PLE), seed, nit: 'far', first: null, hp: 60 }, { max: 900, onStep: (s) => posat || ((posat = true), equip(s)) });
  });
  const com = R.map(({ s }) => `${s.hero.type}: ${s.phase}, ${s.tm.toFixed(0)} s`).join(' · ');
  assert.ok(R.every(({ s }) => ['fi', 'mort'].includes(s.phase)), com);
  assert.ok(R.filter(({ s }) => s.phase === 'fi').length >= 2, com);
  const vida = [0, 1, 2, 3].map((g) => farA({ grau: g }).e.maxHp);
  assert.ok(vida[0] === ED.FOES.apagallums.hp && vida.every((v, i) => !i || v > vida[i - 1]), vida.join());
});

test('l’Eixam, la Farga: el jugador automàtic acaba viatges', () => {
  // Ben equipats, algun ha d'arribar al final
  const { com, n } = viatges([['vibria', 41], ['cremallot', 42], ['escuder', 43]], PLE);
  assert.ok(n(3) >= 1, com);
}, true);

// Una partida d'un sol mapa, acabada
const partida = (save, nit, grau, won, o = {}) => META.bankSwarm(save, { un: true, nit, grau, won, vencuts: won ? [nit] : [], t: 580.6, kills: 900, lit: 0, elits: 0, ...o });

test('la tria de mapa: al principi només hi ha la dificultat normal, i cada una s’obre vencent el mapa en l’anterior', () => {
  const save = META.newSave();
  const obertes = (id) => [0, 1, 2, 3].map((g) => MAPA.grauObert(save, id, g));
  assert.deepEqual(MAPA.TRIABLES, [...MAPA.SOLS, MAPA.FAR]);
  assert.deepEqual(MAPA.SOLS, ED.MAPES.filter((id) => id !== ED.DARRER));
  const cap = [true, false, false, false];
  MAPA.SOLS.forEach((id, i) => assert.deepEqual(obertes(id), i < 2 ? cap : [false, false, false, false], `${id}: només la normal, i si el mapa és obert`));
  // Triar-ne una de tancada no fa res
  for (const g of [1, 2, 3, -1, 1.5, 4]) assert.ok(!MAPA.triaGrau(save, 'cementiri', g), `${g}`);
  assert.equal(MAPA.grauDe(save, 'cementiri'), 0);
  // Perdre no obre res
  assert.equal(partida(save, 'cementiri', 0, false).puja, 0);
  assert.deepEqual(obertes('cementiri'), cap);
  // Guanyar en obre una, la següent, i només en aquest mapa
  for (const [g, puja] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
    assert.equal(partida(save, 'cementiri', g, true).puja, puja, `en guanyar la ${g}`);
    assert.deepEqual(obertes('cementiri'), [0, 1, 2, 3].map((n) => n <= g + 1));
    // Tornar-la a guanyar no en salta cap
    assert.equal(partida(save, 'cementiri', g, true).puja, 0, `en tornar a guanyar la ${g}`);
    assert.deepEqual(obertes('cementiri'), [0, 1, 2, 3].map((n) => n <= g + 1));
  }
  MAPA.SOLS.slice(1).forEach((id, i) => assert.deepEqual(obertes(id), i < 2 ? cap : [false, false, false, false], id)); // passat l'Abisme, també s'ha obert la Farga
  // La que hi ha triada va per mapa, i es recorda
  assert.ok(MAPA.triaGrau(save, 'cementiri', 2) && !MAPA.triaGrau(save, 'panta', 2));
  assert.ok(MAPA.tria(save, 'cementiri'));
  const torna = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(MAPA.triat(torna), { id: 'cementiri', grau: 2, fons: 0, un: true, nit: 'cementiri' });
  assert.deepEqual([MAPA.grauDe(torna, 'panta'), torna.mapa], [0, save.mapa]);
  // Un desat fet malbé no obre cap dificultat
  const mal = META.normalize({ ...JSON.parse(JSON.stringify(META.newSave())), mapa: { id: 'lluna', graus: { cementiri: 3, panta: 'x', lluna: 1 }, cobrat: { farga: 99, vila: -1 }, marques: { geoda: { 0: { t: 'a' }, 9: { t: 4 } }, vila: 3 } } });
  assert.deepEqual([MAPA.triat(mal), MAPA.grauDe(mal, 'panta'), mal.mapa.marques], [{ id: ED.PRIMER, grau: 0, fons: 0, un: true, nit: ED.PRIMER }, 0, {}]);
  assert.deepEqual(META.normalize({ ...JSON.parse(JSON.stringify(META.newSave())), mapa: 'x' }).mapa, MAPA.buit());
});

test('la tria de mapa: els dos primers són oberts, la Farga s’obre passant l’Abisme de qualsevol dels dos, i cada un dels altres, l’Infern del d’abans', () => {
  const save = META.newSave();
  const oberts = (s) => MAPA.SOLS.filter((id) => MAPA.obert(s, id));
  const [a, b, c, d, e] = MAPA.SOLS;
  assert.deepEqual([oberts(save), MAPA.SOLS.map((id) => (MAPA.CAL[id] || { de: null }).de)], [[a, b], [null, null, [a, b], [c], [d]]]);
  assert.ok(!MAPA.tria(save, c) && !MAPA.triaGrau(save, c, 0) && MAPA.tria(save, b));
  // Per a la Farga, tant és el Cementiri com el Pantà, però cal passar-ne l'Abisme
  for (const m of [a, b]) {
    const s = META.newSave();
    for (const g of [0, 1, 2]) partida(s, m, g, true);
    assert.deepEqual(oberts(s), [a, b], `${m}: amb l’Infern no n’hi ha prou`);
    partida(s, m, 3, false);
    assert.deepEqual(oberts(s), [a, b], `${m}: ni perdent a l’Abisme`);
    partida(s, m, 3, true);
    assert.deepEqual([oberts(s), MAPA.tria(s, c), MAPA.obert(s, MAPA.FAR)], [[a, b, c], true, false], m);
  }
  // Qui ja hi havia jugat quan es demanava menys, hi pot continuar entrant
  const hiEra = META.newSave();
  partida(hiEra, c, 0, false);
  assert.deepEqual(oberts(META.normalize(JSON.parse(JSON.stringify(hiEra)))), [a, b, c]);
  for (const g of [0, 1, 2, 3]) partida(save, a, g, true);
  partida(save, b, 0, true);
  for (const id of [c, d]) for (const g of [0, 1, 2]) partida(save, id, g, true);
  assert.deepEqual([oberts(save), MAPA.obert(save, MAPA.FAR)], [[a, b, c, d, e], true]);
  // Un mapa que ja s'havia vençut abans que n'hi hagués de tancats continua obert, i els altres no
  const vell = META.newSave();
  vell.rec.caps = { [e]: 1 };
  assert.deepEqual(oberts(META.normalize(JSON.parse(JSON.stringify(vell)))), [a, b, e]);
  // I si el que hi havia triat ara és tancat, es torna al primer
  vell.rec.caps = {};
  vell.mapa.id = d;
  assert.equal(MAPA.triat(META.normalize(JSON.parse(JSON.stringify(vell)))).id, a);
});

test('els assoliments: se sumen jugant, cada esglaó es recull un cop i en dona més que el d’abans', () => {
  assert.equal(new Set(ASSOL.LLISTA.map((a) => a.id)).size, ASSOL.LLISTA.length);
  for (const a of ASSOL.LLISTA) {
    for (const t of [a.name, a.text, a.un].filter(Boolean)) assert.ok(TEXTS[t], `sense traducció: ${t}`);
    assert.ok(a.text.includes('{n}') && (a.fites[0][0] > 1 || a.un) && hasIcon(a.icon), a.id);
    a.fites.reduce((x, y) => (assert.ok(y[0] > x[0] && y[1] > x[1], `${a.id}: ${y}`), y));
  }
  const save = META.newSave();
  assert.deepEqual([ASSOL.perCobrar(save), ASSOL.recollits(save)[0], ASSOL.cobraTot(save)], [0, 0, {}]);
  // El que se suma, i el que es queda amb el millor
  ASSOL.progress(save, { enemics: 900, nivell: 15, partida: 1 });
  ASSOL.progress(save, { enemics: 200, nivell: 9, res: 4 });
  const e = (id) => ASSOL.llista(save).find((x) => x.id === id);
  assert.deepEqual([e('enemics').done, save.ass.n.enemics, save.ass.n.nivell, 'res' in save.ass.n], [true, 1100, 15, false]);
  assert.equal(e('partides').text, 'Juga una partida');
  const s0 = save.safirs;
  const p = ASSOL.cobra(save, 'enemics');
  assert.deepEqual([p.safirs, save.safirs - s0, ASSOL.cobra(save, 'enemics'), ASSOL.cobra(save, 'res')], [ASSOL.ASSOLIMENT.enemics.fites[0][1], p.safirs, null, null]);
  assert.deepEqual([e('enemics').k, e('enemics').goal], [1, ASSOL.ASSOLIMENT.enemics.fites[1][0]]);
  assert.equal(e('partides').done && ASSOL.cobra(save, 'partides') && e('partides').text, 'Juga {n} partides');
  // Tot de cop, i es recorda
  ASSOL.progress(save, { caps: 40 });
  const n = ASSOL.perCobrar(save);
  assert.ok(n >= 1 && ASSOL.cobraTot(save).safirs > 0 && !ASSOL.perCobrar(save));
  const torna = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(torna.ass, save.ass);
  // Qui ja jugava abans comença amb el que en diuen les estadístiques; un desat malmès no trenca res
  const vell = JSON.parse(JSON.stringify(META.newSave()));
  delete vell.ass;
  Object.assign(vell.stats, { runs: 3, nits: 9, albes: 4, wins: 1, kills: 7000 });
  assert.deepEqual(META.normalize(vell).ass, { n: { partida: 12, caps: 5, enemics: 7000 }, fets: {} });
  const mal = META.normalize({ ...vell, ass: { n: { enemics: 'x', caps: -3, res: 9 }, fets: { enemics: 99, res: 1 } } });
  assert.ok(!mal.ass.n.enemics && !('res' in mal.ass.n) && !('res' in mal.ass.fets));
  assert.deepEqual(META.normalize({ ...vell, ass: 3 }).ass.fets, {});
});

test('la tria de mapa: el far és a part i s’obre amb tres caps diferents; el seu grau, acabant el viatge', () => {
  const save = META.newSave();
  assert.ok(!MAPA.obert(save, MAPA.FAR) && !MAPA.tria(save, MAPA.FAR) && !MAPA.grauObert(save, MAPA.FAR, 0));
  assert.equal(partida(save, 'cementiri', 0, true).obreFar, false);
  assert.equal(partida(save, 'cementiri', 1, true).obreFar, false, 'el mateix cap en una altra dificultat no compta');
  assert.equal(partida(save, 'geoda', 0, true).obreFar, false);
  assert.equal(partida(save, 'vila', 0, true).obreFar, true);
  assert.equal(partida(save, 'panta', 0, true).obreFar, false, 'ja ho era');
  assert.ok(MAPA.tria(save, MAPA.FAR) && !MAPA.triaGrau(save, MAPA.FAR, 1));
  assert.deepEqual(MAPA.triat(save), { id: MAPA.FAR, grau: 0, fons: 0, un: false, nit: ED.PRIMER });
  // Qui ja hi havia anat abans de la tria de mapa el té obert
  const vell = META.newSave();
  META.bankSwarm(vell, { passats: 1, vencuts: ['cementiri'], t: 500, punts: 900 });
  assert.ok(MAPA.obert(META.normalize(JSON.parse(JSON.stringify(vell))), MAPA.FAR));
});

test('la tria de mapa: el cofre de cada mapa té un premi per dificultat, i cada un es cobra un sol cop', () => {
  const save = META.newSave();
  for (const id of MAPA.TRIABLES) {
    const P = MAPA.premisDe(id);
    assert.equal(P.length, ED.GRAUS.length);
    for (let g = 1; g < P.length; g++) assert.ok(P[g].safirs > P[g - 1].safirs, `${id}: a més dificultat, més premi`);
    assert.ok(!MAPA.perCobrar(save, id) && MAPA.cobra(save, id, 0) === null, `${id}: encara no toca`);
  }
  partida(save, 'panta', 0, true);
  assert.deepEqual(MAPA.TRIABLES.filter((id) => MAPA.perCobrar(save, id)), ['panta']);
  const [s0, c0] = [save.safirs, { ...save.cofres }];
  const p = MAPA.premisDe('panta')[0];
  assert.ok(MAPA.cobra(save, 'panta', 0) && !MAPA.cobra(save, 'panta', 0) && !MAPA.cobra(save, 'panta', 1));
  assert.equal(save.safirs - s0, p.safirs);
  for (const [id, k] of Object.entries(MONEDES.clausComptades(p))) assert.equal(save.cofres[id] - (c0[id] || 0), k, id);
  assert.ok(!MAPA.algunPerCobrar(save));
  // I es recorda
  const torna = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.ok(MAPA.cofre(torna, 'panta')[0].cobrat && !MAPA.cobra(torna, 'panta', 0));
  // La millor marca de cada mapa i dificultat: el temps més curt que s'ha guanyat, i el que més s'hi ha aguantat
  const m = META.newSave();
  assert.equal(partida(m, 'farga', 0, false, { t: 300 }).record, false);
  assert.deepEqual(MAPA.marca(m, 'farga', 0), { t: 0, s: 300 });
  assert.equal(partida(m, 'farga', 0, true, { t: 640.9 }).record, true);
  assert.equal(partida(m, 'farga', 0, true, { t: 700 }).record, false);
  assert.equal(partida(m, 'farga', 0, true, { t: 610 }).record, true);
  assert.deepEqual([MAPA.marca(m, 'farga', 0), MAPA.marca(m, 'farga', 1)], [{ t: 610, s: 700 }, { t: 0, s: 0 }]);
  // Un mapa sol no toca ni el rècord del viatge ni el rànquing
  assert.deepEqual([META.tripRec(m).p, m.rang], [0, []]);
});

test('l’Abisme, nivell a nivell: s’obre vencent-hi el mapa, cada partida guanyada en baixa un, dos o tres, i en dona els premis', () => {
  const save = META.newSave();
  const MAX = ED.FONS.max;
  assert.equal(MAX, 440);
  // Fins que no s'ha vençut el mapa en Abisme, no hi ha res per baixar
  for (let g = 0; g < 3; g++) partida(save, 'cementiri', g, true);
  assert.ok(MAPA.triaGrau(save, 'cementiri', 3) && !MAPA.sensefi(save, 'cementiri'));
  assert.deepEqual(MAPA.triat(save), { id: 'cementiri', grau: 3, fons: 0, un: true, nit: 'cementiri' });
  assert.equal(partida(save, 'cementiri', 3, true).obreFons, true);
  assert.equal(partida(save, 'cementiri', 3, true).obreFons, false, 'només s’obre un cop');
  assert.deepEqual([MAPA.triat(save).fons, MAPA.sensefi(save, 'panta')], [1, false]);
  // El que es guanya va directe al desat, i res no canvia si es perd
  const baixa = (fons, won, vida) => {
    const abans = { ...save, cofres: { ...save.cofres } };
    const got = partida(save, 'cementiri', 3, won, { fons, vida, vencuts: won ? ['cementiri'] : [] });
    return { got, dif: save.safirs - abans.safirs, or: (save.cofres.or || 0) - (abans.cofres.or || 0) };
  };
  assert.equal(baixa(1, false, 1).got.fons, null);
  assert.equal(MAPA.toca(save, 'cementiri'), 1);
  const P = MAPA.premiFons;
  let x = baixa(1, true, 0.2);
  assert.deepEqual([x.got.fons.de, x.got.fons.fins, x.dif, MAPA.toca(save, 'cementiri')], [1, 1, P(1).safirs, 2]);
  // Amb la meitat de la vida, dos; amb quasi tota, tres. I es cobren també els que es passen de llarg
  x = baixa(2, true, 0.5);
  assert.deepEqual([x.got.fons.fins, x.dif, x.or], [3, P(2).safirs + P(3).safirs, 0]);
  x = baixa(4, true, 1);
  assert.deepEqual([x.got.fons.fins, x.dif, x.or], [6, P(4).safirs + P(5).safirs + P(6).safirs, 1]);
  // Un nivell que no toca no dona res
  for (const n of [1, 6, 9]) assert.equal(baixa(n, true, 1).got.fons, null, `nivell ${n}`);
  assert.equal(MAPA.baixat(save, 'cementiri'), 6);
  // I es recorda
  const torna = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([MAPA.toca(torna, 'cementiri'), torna.mapa], [7, save.mapa]);
  // Al fons s'acaba: no se'n passa, i es pot tornar a jugar sense cobrar-lo dos cops
  save.mapa.fons.cementiri = MAX - 1;
  assert.deepEqual([baixa(MAX, true, 1).got.fons.fins, MAPA.toca(save, 'cementiri')], [MAX, MAX]);
  assert.equal(baixa(MAX, true, 1).got.fons, null);
  save.mapa.fons = { cementiri: 9999, far: 12, panta: 'x' };
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(save))).mapa.fons, { cementiri: MAX });
});

test('l’Abisme, nivell a nivell: cada un és més dur, no hi ha més enemics, i cada cinc el premi és gros', () => {
  const val = (p) => (p.safirs || 0) + (p.granats || 0) / 5 + (p.cofres || []).reduce((s, id) => s + COFRES.COFRES[id].safirs, 0);
  for (let n = 1; n <= ED.FONS.max; n++) {
    const [a, b] = [ED.grauFons(n - 1), ED.grauFons(n)];
    assert.ok(b.hp > a.hp && b.cap > a.cap && b.cop > a.cop, `nivell ${n}`);
    assert.ok(b.aviat <= a.aviat && b.aviat >= 0.3 && b.pas >= a.pas && b.pas < 1.3 && b.sort >= a.sort, `nivell ${n}`);
    const p = MAPA.premiFons(n);
    assert.equal(!!p.cofres, n % 5 === 0);
    // Els grossos van per torns: cada deu hi ha una gerra i, cada cinquanta, una de les bones
    if (n > 50) assert.ok(val(p) >= val(MAPA.premiFons(n - 50)), `${n}: com més avall, més premi`);
    if (n % 5 === 0) assert.ok(val(p) > 2.5 * val(MAPA.premiFons(n - 1)), `${n}: premi gros`);
  }
  const a = nit({ un: true, grau: 3, nit: 'farga' });
  const b = nit({ un: true, grau: 3, fons: 100, nit: 'farga' });
  assert.deepEqual([a.fons, b.fons], [0, 100]);
  a.tm = b.tm = 400;
  assert.equal(EIX.pressure(a), EIX.pressure(b), 'la mateixa gent');
  // La vida hi puja nivell a nivell, sense cap graó, i al fons tots els mapes són igual de durs
  assert.ok(EIX.duresa(b) > 2 * EIX.duresa(a) && EIX.duresa(b) < 6 * EIX.duresa(a) && ED.dia(b)[0][0] < ED.dia(a)[0][0]);
  for (const id of MAPA.SOLS) {
    for (let n = 1; n <= ED.FONS.max; n++) assert.ok(ED.grauFons(n).hp * ED.ordreDe({ un: true, nit: id, grau: 3, fons: n })[0] < 1.045 * ED.grauFons(n - 1).hp * ED.ordreDe({ un: true, nit: id, grau: 3, fons: n - 1 })[0], `${id}, nivell ${n}`);
    assert.deepEqual(ED.ordreDe({ un: true, nit: id, grau: 3, fons: ED.FONS.max }), [1, 0]);
  }
  // Només n'hi ha en un mapa sol i a l'Abisme, i es reprèn on era
  assert.deepEqual([nit({ un: true, grau: 2, fons: 9 }).fons, nit({ grau: 3, fons: 9 }).fons, nit({ un: true, grau: 3, fons: 999 }).fons], [0, 0, ED.FONS.max]);
  assert.equal(EIX.repren(EIX.desa(b), b.view).fons, 100);
  const vell = JSON.parse(EIX.desa(a));
  delete (vell.s || vell).fons;
  assert.equal(EIX.repren(JSON.stringify(vell), a.view).fons, 0);
});

test('l’Eixam, un sol mapa: el cap ve quan s’acaba el rellotge, i en vèncer-lo s’ha guanyat, sense portals', () => {
  for (const id of MAPA.SOLS) {
    const s = nit({ nit: id, un: true, hp: 1e6 });
    assert.deepEqual([s.un, s.ruta, ED.dura(s), Math.round(EIX.queda(s))], [true, [id], ED.UN.dura, ED.UN.dura], id);
    // El rellotge té el mateix calendari per a tothom, i acaba abans que vingui el cap
    assert.ok(ED.dia(s).length >= ED.UN.forts.length && ED.dia(s).at(-1)[0] < ED.UN.dura, id);
    capA(s);
    mira(s, 0.1);
    assert.ok(s.boss && s.boss.type === ED.NITS[id].cap, id);
    assert.ok(Math.abs(s.boss.maxHp / (ED.UN.vidacap * ED.UN.durcap[id] * ED.NITS[id].durcap * ED.UN.ordre[id][0][0]) - 1) < 1e-9, `${id}: vida del cap`);
    entrat(s);
    s.events.length = 0;
    venc(s, s.boss);
    const L = [...s.events, ...mira(s, 0.2)];
    assert.ok(L.some((e) => e.t === 'venc' && e.un), `${id}: vençut`);
    assert.ok(s.phase === 'alba' && !s.portal, `${id}: ${s.phase}`);
    // I el joc es pot deixar i reprendre mentre se celebra
    assert.equal(EIX.repren(EIX.desa(s), s.view).phase, 'alba');
    const F = mira(s, ED.UN.fi + 0.2);
    assert.ok(L.concat(F).some((e) => e.t === 'guanyada') && s.phase === 'fi', id);
    assert.deepEqual(s.vencuts, [id]);
  }
});

test('l’Eixam: cap partida no comença fins que l’heroi es mou (o passen uns segons), i llavors els enemics venen de fora', () => {
  for (const [nit, grau] of [['cementiri', 0], ['panta', 1], ['geoda', 3]]) {
    const s = EIX.create({ seed: 100, nit, grau, un: true, calma: 10 });
    for (let i = 0; i < 9 * 60; i++) EIX.step(s, { x: 0, y: 0 });
    assert.ok(s.t === 0 && s.tm === 0 && !s.foes.length && s.hero.hp === s.hero.maxHp, `${nit}: quiet, no passa res`);
    const de = [s.hero.x, s.hero.y];
    EIX.step(s, { x: 1, y: 0 });
    EIX.step(s, { x: 1, y: 0 });
    assert.ok(s.calma === 0 && s.t > 0 && s.hero.x > de[0], `${nit}: en arrencar a caminar, comença`);
    for (let i = 0; i < 60; i++) EIX.step(s, { x: 1, y: 0 });
    assert.ok(s.foes.length >= 4, `${nit}: i ja venen`);
    // Qui no es mou mai també hi acaba jugant
    const q = EIX.create({ seed: 100, nit, grau, un: true, calma: 10 });
    for (let i = 0; i < 12 * 60; i++) EIX.step(q, { x: 0, y: 0 });
    assert.ok(q.t > 1.5 && q.t < 2.5 && q.foes.length, `${nit}: passats deu segons, comença igual`);
  }
});

test('l’Eixam, els monstres tranquils: no ataquen si no se’ls pega; de lluny, cap atac no els toca, i deixen un cofre', () => {
  for (const id of MAPA.SOLS) {
    const type = ED.TRANQUILS[id];
    const D = ED.FOES[type];
    assert.ok(D && D.tranquil && D.elit && TEXTS[D.name], `${id}: ${type}`);
    const s = camp({ nit: id, un: true, hp: 99 });
    const e = EIX.posaTranquil(s, 150, 0);
    assert.deepEqual([e.type, e.calm], [type, true]);
    // De lluny i sense tocar-lo, ni fa res ni rep
    passa(s, 4);
    assert.ok(e.calm && e.sota && s.hero.hp === 99, `${id}: tranquil`);
    // Passar-hi per sobre no fa mal
    Object.assign(e, { x: s.hero.x, y: s.hero.y });
    s.slots.length = 0;
    passa(s, 1);
    assert.ok(e.calm && s.hero.hp === 99, `${id}: tocar-lo no fa res`);
    // El primer cop el desperta
    s.events.length = 0;
    EIX.fereix(s, e, 1, { by: 'fanal' });
    assert.ok(!e.calm && !e.sota && s.events.some((v) => v.t === 'enfada'), `${id}: s’enfada`);
    passa(s, 6);
    assert.ok(s.hero.hp < 99, `${id}: i ataca`);
    // I vençut, deixa un cofre sense pagar
    e.hp = 0.1;
    EIX.fereix(s, e, 5, { by: 'fanal' });
    mira(s, 0.1);
    assert.ok(e.dead && s.tranq.morts === 1, id);
    const c = s.cofres.find((q) => q.id === `calma${e.id}`);
    assert.ok(c?.premi && c.safirs === ED.CALMA.safirs[0], `${id}: el cofre`);
    // El cofre no és com els altres: dona safirs i cap troballa per triar
    s.t += 5;
    s.events.length = 0;
    Object.assign(s.hero, { x: c.x, y: c.y, hp: 99 });
    const L = mira(s, 0.1);
    assert.ok(s.cofres.find((q) => q.id === c.id).obert && s.blaus === c.safirs && s.phase === 'joc' && L.some((v) => v.t === 'cofre_calma'), `${id}: els safirs`);
    assert.equal(EIX.repren(EIX.desa(s)).blaus, s.blaus);
  }
  assert.ok(ED.CALMA.safirs.length === ED.GRAUS.length && ED.CALMA.safirs.every((n, i, L) => !i || n > L[i - 1]));
  // Al far no n'hi ha; i al viatge, també n'hi ha
  assert.ok(!ED.TRANQUILS[MAPA.FAR]);
});

test('l’Eixam, el monstre tranquil: en surt un de sol en tota la partida, i el que porta el seu cofre es cobra al final', () => {
  const { surt, torna, fi } = ED.CALMA;
  for (const seed of [3, 4, 5, 6]) {
    const s = camp({ seed, un: true, hp: 1e6 });
    s.tranq.t = null;
    s.slots.length = 0;
    const net = (q) => q.foes.forEach((e) => e.calm || (e.dead = true));
    let [t, vist] = [0, null];
    while (!vist && t < surt[0] + surt[1] + 1) {
      passa(s, 0.5), net(s), (t += 0.5);
      vist = s.foes.find((e) => e.calm && !e.dead);
    }
    assert.ok(vist && t >= surt[0] - 1, `${seed}: surt al segon ${t}`);
    // Si l'heroi se'n va sense haver-lo vist, el trobarà en un altre lloc
    assert.ok(!s.tranq.vist, `${seed}: surt fora de la pantalla`);
    s.hero.x += 900;
    passa(s, torna + 1), net(s);
    const altre = s.foes.find((e) => e.calm && !e.dead);
    assert.ok(altre && altre !== vist && s.tranq.n === 2, `${seed}: el torna a trobar`);
    // Un cop vist, es queda on és i no en ve cap més, ni que l'heroi se'n vagi ben lluny
    Object.assign(s.hero, { x: altre.x - 60, y: altre.y });
    passa(s, 0.2);
    assert.ok(s.tranq.vist);
    s.hero.x += 1500;
    for (let i = 0; i < 60; i++) passa(s, 1), net(s);
    assert.ok(s.tranq.n === 2 && !altre.dead, `${seed}: cap més`);
  }
  // Tampoc al mapa següent del viatge, ni quan ja s'ha vençut; i si queda poc per al cap final, ja no surt
  const v = nit({ seed: 3 });
  v.tranq.vist = true;
  assert.ok(EIX.repren(EIX.desa(v)).tranq.vist);
  const w = nit({ seed: 3, un: true });
  w.tm = ED.dura(w) - fi + 1;
  w.tranq.t = 0;
  passa(w, 0.2);
  assert.equal(w.tranq.n, 0);
  // I al final de la partida, els safirs van amb els altres
  const save = META.newSave();
  const abans = save.safirs;
  const got = META.bankSwarm(save, { hero: 'fanaler', t: 300, kills: 10, level: 3, un: true, nit: 'cementiri', safirs: 15 });
  assert.ok(got.safirs === 15 && save.safirs === abans + 15);
});

test('l’Eixam, les cuques de llum: els petits en deixen una de tant en tant, i els forts, sempre', () => {
  const s = nit({ seed: 3 });
  const n = (tipus, k) => {
    let q = 0;
    for (let i = 0; i < k; i++) {
      s.gems.length = s.events.length = 0;
      EIX.fereix(s, gent(s, tipus, 300, 0), 1e6, { by: 'prova' });
      q += s.gems.length;
    }
    return q / k;
  };
  assert.ok(Math.abs(n('rata', 400) - ED.RITME.cuca) < 0.07);
  assert.equal(n('banyut', 6), 1);
});

test('l’Eixam, els granats: en surt un de tant en tant en un lloc qualsevol, s’ha d’anar a trepitjar, i un mapa no en dona mai més que el que toca', () => {
  const s = nit({ seed: 11, un: true });
  const h = s.hero;
  const lluny = (o) => Math.hypot(o.x - h.x, o.y - h.y);
  const passen = (u, segons) => {
    for (let i = 0; i < segons * 20; i++) GRA.pas(u, 1 / 20);
  };
  // Al principi no n'hi ha cap; al cap d'una estona en surt un, sol i a una distància que s'hi ha d'anar
  GRA.pas(s, 1 / 60);
  assert.equal(s.gra.L.length, 0);
  passen(s, ED.GRANATS.primer[0] - 1);
  assert.equal(s.gra.L.length, 0);
  passen(s, ED.GRANATS.primer[1] - ED.GRANATS.primer[0] + 2);
  assert.equal(s.gra.L.length, 1);
  const [o] = s.gra.L;
  const [min, max] = ED.GRANATS.lluny;
  assert.ok(o.n === 1 && lluny(o) >= min - 0.01 && lluny(o) <= max + 0.01, `${lluny(o)}`);
  // Si no s'hi va, s'hi està; i mai no n'hi ha més de sis alhora
  passen(s, 600);
  assert.deepEqual([s.gra.n, s.gra.L.length, s.gra.L.includes(o)], [0, ED.GRANATS.alhora, true]);
  // Trepitjar-lo: se'n compta un. I si queda molt enrere, es perd
  Object.assign(h, { x: o.x, y: o.y });
  s.events.length = 0;
  GRA.pas(s, 1 / 60);
  assert.deepEqual([s.gra.n, s.gra.L.includes(o), s.events.filter((e) => e.t === 'granat').length], [1, false, 1]);
  h.x += ED.GRANATS.perd * 2;
  GRA.pas(s, 1 / 60);
  assert.equal(s.gra.L.length, 0);
  // Encara que es reculli tot el que surt i es vencin tots els forts, un mapa té un màxim, i els del cap final hi van a més
  const t = nit({ seed: 12, un: true });
  for (let k = 0; k < 90; k++) {
    passen(t, 20);
    GRA.cau(t, t.hero.x, t.hero.y, 3);
    passen(t, 1);
    for (const g of [...t.gra.L]) {
      Object.assign(t.hero, { x: g.x, y: g.y });
      GRA.pas(t, 1 / 60);
    }
  }
  assert.deepEqual([t.gra.n, GRA.tope(t)], [ED.GRANATS.tope, ED.GRANATS.tope]);
  GRA.delCap(t, { x: 0, y: 0 });
  assert.ok(t.gra.n === ED.GRANATS.tope + ED.GRANATS.cap && t.gra.n === 40, 'el doble que abans, que n’hi havia vint');
  // Surten a l'atzar: dues partides no els tenen al mateix lloc
  const de = (seed) => {
    const u = nit({ seed, un: true });
    passen(u, 70);
    return u.gra.L.map((x) => Math.round(x.x)).join();
  };
  assert.notEqual(de(21), de(22));
  // Els mapes del viatge duren menys i en donen menys, i en passar a l'altre el compte torna a començar
  const v = nit({ seed: 13 });
  assert.ok(GRA.tope(v) < ED.GRANATS.tope);
  Object.assign(v.gra, { n: 5, mapa: GRA.tope(v) });
  GRA.net(v);
  assert.deepEqual([v.gra.n, v.gra.mapa, v.gra.L.length], [5, 0, 0]);
  // Els que deixa un enemic boten i es queden a terra
  const w = nit({ seed: 11, un: true });
  GRA.cau(w, w.hero.x, w.hero.y, 2);
  GRA.pas(w, 1 / 60);
  assert.equal(w.gra.n, 0, 'mentre bota no s’agafa');
  for (let i = 0; i < 40; i++) GRA.pas(w, 1 / 60);
  assert.ok(w.gra.L.length === 2 && w.gra.L.every((x) => Math.hypot(x.x - w.hero.x, x.y - w.hero.y) > 5));
  // Un tranquil en pot deixar un, i el cap final porta els seus de cop, amb els que hi havia pel camp
  const q = nit({ seed: 11, un: true });
  let n = 0;
  for (let i = 0; i < 60; i++) {
    q.gra.L = [];
    const e = EIX.posaTranquil(q, 60, 0);
    e.sota = false; // de prop
    e.hp = 0.1;
    EIX.fereix(q, e, 5, { by: 'fanal' });
    n += q.gra.L.length;
  }
  assert.ok(Math.abs(n / 60 - ED.GRANATS.tranquil) < 0.2, `${n} de 60`);
  q.gra.L = [];
  GRA.cau(q, 0, 0, 2);
  GRA.delCap(q, { x: 0, y: 0 });
  assert.deepEqual([q.gra.n, q.gra.L.length], [ED.GRANATS.cap + 2, 0]);
  // I es desen amb la partida, també la d'una versió d'abans
  assert.deepEqual(EIX.repren(EIX.desa(w)).gra, JSON.parse(JSON.stringify(w.gra)));
  const vella = JSON.parse(EIX.desa(w));
  vella.gra = { n: 7, L: [], fets: [1, 2] };
  const r = EIX.repren(JSON.stringify(vella));
  passen(r, 1);
  assert.deepEqual([r.gra.n, r.gra.mapa], [7, 0]);
});

test('l’Eixam, en un mapa sol: cada dificultat demana més que l’anterior, i cada mapa, més que el d’abans, sense cap salt', () => {
  const O = ED.UN.ordre;
  assert.deepEqual(Object.keys(O), MAPA.SOLS);
  for (const id of MAPA.SOLS) {
    // A cada mapa, amb cada grau aguanten més i peguen més fort, a qualsevol moment del rellotge
    for (const tm of [0, 120, 270, 420, 539]) {
      const D = [0, 1, 2, 3].map((grau) => { const s = nit({ un: true, nit: id, grau }); s.tm = tm; return [EIX.duresa(s), EIX.mesCop(s)]; });
      for (let g = 1; g < 4; g++) {
        assert.ok(D[g][0] >= D[g - 1][0] * 0.999 && D[g][1] > D[g - 1][1], `${id}, grau ${g}, segon ${tm}: ${JSON.stringify(D)}`);
        assert.ok(D[g][0] < D[g - 1][0] * 3, `${id}, grau ${g}, segon ${tm}: massa salt (${D[g - 1][0].toFixed(1)} → ${D[g][0].toFixed(1)})`);
      }
    }
  }
  // I de mapa en mapa, a cada grau
  for (let g = 0; g < 4; g++) assert.ok(MAPA.SOLS.every((id, i) => !i || (O[id][g][0] > O[MAPA.SOLS[i - 1]][g][0] && O[id][g][1] <= O[MAPA.SOLS[i - 1]][g][1])), `grau ${g}`);
});

test('l’Eixam, els graus: cada un és més dur que l’anterior, paga més i té el seu text', () => {
  const G = ED.GRAUS;
  assert.deepEqual(G.map((g) => g.id), RUN.LEVELS.map((l) => l.id));
  assert.deepEqual(G.map((g) => g.name), RUN.LEVELS.map((l) => l.name));
  assert.deepEqual([G[0].hp, G[0].pas, G[0].aviat, G[0].escorta, G[0].cap, G[0].cop, G[0].sort], [1, 1, 1, 0, 1, 0, 0]);
  for (let n = 1; n < G.length; n++) {
    // Peguen més fort, aguanten més i els forts surten abans; i es paga més
    for (const k of ['hp', 'cop', 'cap', 'sort', 'punts']) assert.ok(G[n][k] > G[n - 1][k], `${G[n].id}: ${k}`);
    for (const k of ['pas', 'escorta']) assert.ok(G[n][k] >= G[n - 1][k], `${G[n].id}: ${k}`);
    assert.ok(G[n].aviat < G[n - 1].aviat && !('gent' in G[n]), `${G[n].id}: abans, i no pas més gent`);
    assert.ok(G[n].rule && TEXTS[G[n].rule] && TEXTS[G[n].name], G[n].id);
  }
  assert.equal(ED.MAX_GRAU, 3);
  assert.equal(ED.grauDe(99), G[3]);
  assert.equal(ED.grauDe(undefined), G[0]);
});

test('l’Eixam, els graus: més vida, forts que surten abans, cada cop fa més mal i, des de l’Infern, escorta amb el cap; de gent, la mateixa', () => {
  // Un grau que no existeix es queda en el més proper
  assert.deepEqual([EIX.create({ grau: 9 }).grau, EIX.create({ grau: -2 }).grau, EIX.create({ grau: 'x' }).grau, EIX.create({}).grau], [3, 0, 0, 0]);
  for (const id of MAPES) {
    const a = EIX.create({ seed: 4, nit: id });
    const m = a.mapa;
    for (let g = 1; g <= ED.MAX_GRAU; g++) {
      const G = ED.GRAUS[g];
      const b = EIX.create({ seed: 4, nit: id, grau: g });
      // Els mateixos enemics al mateix lloc, amb més vida i més pressa. Al primer mapa, el grau pesa a poc a poc; als altres, de seguida
      assert.equal(b.foes.length, a.foes.length);
      assert.ok(Math.abs(b.foes[0].hp / a.foes[0].hp - ED.vidaGrau(g, 0, m)) < 1e-9, `${id} ${g}: vida`);
      const vides = [0, 1, 2, 3, 4, 5, 6].map((n) => ED.vidaGrau(g, n, m));
      const plena = G.hp * ED.VIATGE.graus[m][g];
      if (!m) assert.ok(vides[0] > 1 && vides.every((v, n) => !n || v >= vides[n - 1]) && vides[3] < plena, `${id} ${g}: la vida de més entra a poc a poc`);
      else assert.ok(vides.every((v) => v === plena), id);
      assert.deepEqual(vides.slice(4), [plena, plena, plena]);
      assert.ok(plena > ED.vidaPlena(g - 1, m), `${id} ${g}: més vida que el grau d’abans`);
      assert.ok(Math.abs(b.foes[0].fast / a.foes[0].fast - G.pas) < 1e-9, `${id} ${g}: pas`);
      // Els fanals costen el mateix
      assert.equal(b.lamps[0].need, a.lamps[0].need);
      // Els enemics forts són els mateixos i venen en el mateix ordre, però abans; i quan ja han vingut tots, encara en venen més
      const s = nit({ nit: id, grau: g });
      const [fort] = ED.NITS[id].elits;
      const D = ED.dia(s);
      const D0 = ED.dia(a);
      assert.ok(D.length >= D0.length && D0.every(([t, ...qui], n) => Math.abs(D[n][0] - (ED.ABANS + (t - ED.ABANS) * G.aviat)) < 1e-9 && D[n][0] >= ED.ABANS && D[n].slice(1).join() === qui.join()), `${id} ${g}: el calendari dels forts`);
      assert.ok(D.at(-1)[0] < ED.dura(s) - 30, `${id} ${g}: cap a tocar del cap final`);
      assert.deepEqual(vindran(s, 0).map((e) => e.type), D[0].slice(1).map((k) => ED.NITS[id].elits[k]));
      // I el cap final arriba amb més vida i amb escorta
      const c = nit({ nit: id, grau: g });
      capA(c);
      mira(c, 0.1);
      assert.ok(c.boss && Math.abs(c.boss.maxHp / (ED.VIATGE.vidacap[m] * ED.NITS[id].durcap) - G.cap * ED.VIATGE.capgraus[m][g]) < 1e-9, `${id} ${g}: cap`);
      // L'escorta no ve amb ell: arriba quan l'eixam torna, després de l'estona a soles
      const escorta = () => c.foes.filter((e) => e.type === fort).length;
      assert.equal(escorta(), 0, `${id} ${g}: escorta, massa aviat`);
      Object.assign(c.boss, { st: null, wait: 99 });
      c.clock.cap = ED.VIATGE.cap.sols - 0.05;
      assert.ok(mira(c, 0.1).some((e) => e.t === 'tornen'));
      assert.equal(escorta(), G.escorta, `${id} ${g}: escorta`);
    }
    // En el grau normal el cap arriba sol
    const c = nit({ nit: id });
    capA(c);
    mira(c, 0.1);
    assert.ok(c.boss && Math.abs(c.boss.maxHp / (ED.VIATGE.vidacap[m] * ED.NITS[id].durcap) - 1) < 1e-9 && !c.foes.some((e) => ED.FOES[e.type].elit));
  }
  // De gent, tanta com sempre
  const gent2 = (g) => {
    const s = EIX.create({ seed: 11, grau: g, hp: 9999 });
    etapaA(s, 3);
    mira(s, 30, { x: 1, y: 0 });
    return s.foes.length;
  };
  assert.ok(Math.abs(gent2(3) / gent2(0) - 1) < 0.25, `${gent2(0)} → ${gent2(3)}`);
  // Cada cop fa el mal que diu el grau
  const cop = (g) => {
    const s = camp({ grau: g, hp: 99 });
    gent(s, 'rata', s.hero.x + 4, s.hero.y);
    const L = mira(s, 0.3);
    return [99 - s.hero.hp, L.find((e) => e.t === 'mal').n];
  };
  assert.deepEqual([0, 1, 2, 3].map(cop), ED.GRAUS.map((g) => [COP + g.cop, COP + g.cop]));
  // El grau es desa amb la nit, i una nit desada d'abans dels graus és normal
  const s = EIX.create({ seed: 6, nit: 'panta', grau: 2, hp: 999 });
  mira(s, 3, { x: 1, y: 0 });
  const text = EIX.desa(s);
  assert.equal(EIX.repren(text).grau, 2);
  const vell = JSON.parse(text);
  delete vell.grau;
  assert.equal(EIX.repren(JSON.stringify(vell)).grau, 0);
  assert.equal(EIX.repren(JSON.stringify({ ...vell, grau: 99 })).grau, 3);
  assert.equal(EIX.repren(JSON.stringify({ ...vell, grau: 'x' })).grau, 0);
});

test('l’Eixam, els graus: cada un s’obre acabant el viatge en l’anterior, i té el seu rècord i el seu premi', () => {
  const save = META.newSave();
  const fi = (o) => META.bankSwarm(save, { grau: 0, won: true, vencuts: ED.RUTA, passats: 3, t: 900, kills: 9000, lit: 0, punts: 20000, elits: 10, ...o });
  const tria = (n) => MAPA.triaGrau(save, MAPA.FAR, n);
  assert.deepEqual([META.tripWon(save), META.gradeOf(save)], [false, 0]);
  assert.ok(META.gradeOpen(save, 0) && !META.gradeOpen(save, 1) && !tria(1));
  // Caure pel camí no obre res, encara que hagin caigut els tres primers caps; acabar-lo, sí
  assert.equal(fi({ won: false, passats: 3, vencuts: MAPES, far: { enlluerna: 1, atura: 2, xoca: 0 } }).puja, 0);
  const a = fi();
  assert.deepEqual([a.puja, a.claus.at(-1)], [1, 'or']);
  assert.ok(META.tripWon(save) && !META.tripWon(save, 1) && META.gradeOpen(save, 1) && !META.gradeOpen(save, 2));
  assert.ok(!tria(2) && !tria(1.5) && !tria(-1) && tria(1));
  assert.equal(META.gradeOf(save), 1);
  // El grau Difícil: rècord propi i claus noves
  fi();
  const b = fi({ grau: 1, t: 1020.9, punts: 12000 });
  assert.deepEqual([b.puja, b.claus], [2, ['ferro', 'ferro', 'ferro', 'ferro', 'ferro', 'or']]);
  assert.deepEqual([META.tripRec(save), META.tripRec(save, 1), META.tripRec(save, 2)], [{ m: 3, p: 20000, k: 9000, t: 900 }, { m: 3, p: 12000, k: 9000, t: 1020 }, { m: 0, p: 0, k: 0, t: 0 }]);
  // Tornar-hi: acabar el viatge deixa una gerra i una calaixera
  assert.deepEqual([fi({ grau: 1 }).claus, fi({ grau: 1 }).puja], [['ferro', 'ferro'], 0]);
  assert.equal(META.bossWon(save, 'cementiri'), 2);
  // Caure en un grau també hi desa fins on s'ha arribat i els punts
  const c = fi({ grau: 2, won: false, vencuts: ['cementiri'], passats: 1, punts: 5000 });
  assert.deepEqual([c.puja, c.claus, META.tripRec(save, 2)], [0, ['ferro'], { m: 1, p: 5000, k: 9000, t: 0 }]);
  // L'últim grau no n'obre cap més
  fi({ grau: 2 });
  assert.deepEqual([fi({ grau: 3 }).puja, META.gradeOpen(save, 3), META.gradeOpen(save, 4)], [0, true, false]);
  // El desat ho recorda tot
  const fixed = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([fixed.grau, META.tripRec(fixed, 1).t, META.bossWon(fixed, 'cementiri')], [1, 900, 4]);
  // I si el grau triat no és obert, es torna al normal
  assert.equal(META.normalize({ ...JSON.parse(JSON.stringify(META.newSave())), grau: 3 }).grau || 0, 0);
});

test('l’Eixam, a mitja nit: els fets surten d’una baralla, d’un en un, i no n’hi ha cap amb el cap final a punt', () => {
  // Cada nit té els de totes i el seu
  const propis = { cementiri: 'difunts', panta: 'cor', farga: 'cendra', vila: 'banda', geoda: 'veta' };
  for (const [id, f] of Object.entries(ED.FETS)) {
    assert.ok(TEXTS[f.name] && TEXTS[f.sub] && f.dura >= 8 && f.dura <= 45, id);
    assert.ok(!f.nit || propis[f.nit] === id, id);
    // Cap fet no és un raig
    assert.ok(!/\b(raigs?|rayos?|beams?)\b/i.test(`${f.name} ${f.sub} ${TEXTS[f.name].join(' ')} ${TEXTS[f.sub].join(' ')}`), id);
  }
  for (const nitId of MAPES) {
    const [[a0, a1], [b0, b1]] = [ED.FET_RITME.primer, ED.FET_RITME.entre];
    const s = nit({ nit: nitId, hp: 9999 });
    // Abans del primer no passa res; arriba abans del minut i quart
    assert.ok(s.fets.espera >= a0 && s.fets.espera <= a0 + a1 && a0 + a1 < 75 && !s.fets.ara, nitId);
    assert.equal(EIX.create({ seed: 5, nit: nitId }).fets.espera, s.fets.espera);
    const vist = [];
    const seus = Object.keys(ED.FETS).filter((id) => !ED.FETS[id].nit || ED.FETS[id].nit === nitId);
    assert.equal(seus.length, 6);
    for (let i = 0; i < 12; i++) {
      s.fets.espera = 0.01;
      const L = mira(s, 0.05);
      const f = L.find((e) => e.t === 'fet');
      assert.ok(f && s.fets.ara && s.fets.ara.id === f.id, `${nitId}: ${i}`);
      vist.push(f.id);
      // Mentre en passa un, no en comença cap altre
      s.fets.espera = 0;
      assert.ok(!mira(s, 0.3).some((e) => e.t === 'fet'));
      // S'acaba sol quan li toca, i el següent es fa esperar
      s.fets.ara.t = 0.01;
      assert.ok(mira(s, 0.05).some((e) => e.t === 'fet_fi' && e.id === f.id));
      assert.ok(!s.fets.ara && s.fets.espera >= b0 && s.fets.espera <= b0 + b1);
      s.foes.length = 0;
      s.marks.length = 0;
      s.brases.length = 0;
      s.hero.hp = 9999;
    }
    // Els sis primers són tots diferents, i els sis següents també; i el setè no és el sisè
    assert.deepEqual([...vist.slice(0, 6)].sort(), [...seus].sort(), nitId);
    assert.deepEqual([...vist.slice(6)].sort(), [...seus].sort(), nitId);
    assert.notEqual(vist[5], vist[6]);
    // Amb el rellotge a punt d'acabar-se ja no en comença cap, i el que passa s'acaba quan arriba el cap
    const c = nit({ nit: nitId, hp: 9999 });
    EIX.posaHora(c, ED.VIATGE.dura - 13);
    c.fets.espera = 0.01;
    assert.ok(!mira(c, 1).some((e) => e.t === 'fet'));
    const b = nit({ nit: nitId, hp: 9999 });
    EIX.passa(b, 'lluna');
    capA(b);
    const L = mira(b, 0.2);
    assert.ok(b.boss && !b.fets.ara && L.some((e) => e.t === 'fet_fi' && e.id === 'lluna'), nitId);
  }
  // Un fet d'una altra nit no es pot fer passar, ni un que no existeix
  const s = nit({ nit: 'panta' });
  assert.equal(EIX.passa(s, 'difunts'), null);
  assert.equal(EIX.passa(s, 'drac'), null);
  assert.ok(EIX.passa(s, 'cor') && s.fets.ara.id === 'cor');
  // La mateixa llavor, els mateixos fets en el mateix ordre
  const ordre = (seed) => {
    const t = nit({ seed, hp: 9999 });
    const L = [];
    for (let i = 0; i < 6; i++) L.push(EIX.passa(t).id);
    return L.join();
  };
  assert.equal(ordre(3), ordre(3));
  assert.notEqual(ordre(3), ordre(4));
});

test('l’Eixam, a mitja nit: el cofre cau lluny, té emboscada i s’enfonsa si no s’hi arriba', () => {
  const s = camp({ seed: 8 });
  etapaA(s, 2);
  s.lamps.length = 0;
  const a = EIX.passa(s, 'cofre');
  const d = Math.hypot(a.x - s.hero.x, a.y - s.hero.y);
  assert.ok(d > 110 && d < 190, d);
  assert.equal(s.picks.filter((p) => p.k === 'cofre' && p.fet).length, 1);
  // De lluny no passa res
  assert.ok(!mira(s, 1).some((e) => e.t === 'emboscada') && s.foes.length === 0);
  // En acostar-s'hi surten de terra tot al voltant, i triguen una mica a moure's
  s.hero.x = a.x - 60;
  s.hero.y = a.y;
  const L = mira(s, 0.05);
  assert.ok(L.some((e) => e.t === 'emboscada'));
  const n = s.foes.length;
  assert.ok(n >= 8 && n <= 12 && s.foes.every((e) => e.type === 'rata' && e.neix > 0 && Math.hypot(e.x - s.hero.x, e.y - s.hero.y) > 24), n);
  assert.equal(L.filter((e) => e.t === 'surt').length, n);
  const on = s.foes.map((e) => [e.x, e.y]);
  mira(s, 0.4);
  assert.deepEqual(s.foes.map((e) => [e.x, e.y]), on);
  assert.equal(s.hero.hp, 6);
  mira(s, 0.6);
  assert.ok(s.foes.some((e, i) => Math.hypot(e.x - on[i][0], e.y - on[i][1]) > 2));
  // L'emboscada només salta un cop
  assert.ok(!mira(s, 0.5).some((e) => e.t === 'emboscada'));
  // Agafar-lo dona el que dona un cofre i acaba el fet
  s.foes.length = 0;
  s.hero.x = a.x;
  s.hero.y = a.y;
  const R = mira(s, 0.4);
  assert.ok(R.some((e) => e.t === 'recull' && e.k === 'cofre') && s.chests === 1);
  assert.ok(R.some((e) => e.t === 'fet_fi' && e.id === 'cofre' && e.be) && !s.fets.ara);
  // Si no s'hi arriba a temps, s'enfonsa
  const t = camp({ seed: 8 });
  const b = EIX.passa(t, 'cofre');
  b.t = 0.05;
  const F = mira(t, 0.2);
  assert.ok(F.some((e) => e.t === 'enfonsa') && F.some((e) => e.t === 'fet_fi' && !e.be));
  assert.equal(t.picks.length, 0);
  // Els cofres dels enemics forts no s'enfonsen
  const u = camp({ seed: 8 });
  u.ulti.donada = true; // si no, el primer deixaria una ulti
  EIX.fereix(u, gent(u, 'banyut', 40, 0), 1e6, { by: 'prova' });
  EIX.passa(u, 'cofre').t = 0.05;
  mira(u, 0.2);
  assert.deepEqual(u.picks.map((p) => [p.k, !!p.fet]), [['cofre', false]]);
});

test('l’Eixam, a mitja nit: el riu de cuques val gairebé un nivell, s’apaga si no s’hi arriba, i la lluna roja ho dobla tot', () => {
  const s = camp({ seed: 8 });
  s.level = 9;
  s.need = EIX.needOf(9);
  const a = EIX.passa(s, 'cuques');
  const riu = s.gems.filter((g) => g.riu);
  assert.equal(riu.length, 30);
  const total = riu.reduce((n, g) => n + g.v, 0);
  assert.ok(total > 0.6 * s.need && total < 1.05 * s.need, `${total} de ${s.need}`);
  // Fa camí: comença a prop i acaba lluny
  const D = riu.map((g) => Math.hypot(g.x - s.hero.x, g.y - s.hero.y));
  assert.ok(D[0] < 45 && D[29] > 280 && D.every((d, i) => !i || d > D[i - 1] - 6));
  // Seguint-lo es recull; les de més enllà s'apaguen quan toca
  const xp0 = s.xp + s.level * 1e6;
  for (let i = 0; i < 60 * 4; i++) EIX.step(s, { x: Math.cos(a.an), y: Math.sin(a.an) });
  assert.ok(s.xp + s.level * 1e6 > xp0);
  const queden = s.gems.filter((g) => g.riu).length;
  assert.ok(queden > 0 && queden < 30, queden);
  s.events.length = 0;
  mira(s, 26);
  assert.equal(s.gems.filter((g) => g.riu).length, 0);
  assert.ok(!s.fets.ara);
  // Sense seguir-lo, s'apaga tot sol i el fet s'acaba
  const t = camp({ seed: 8 });
  EIX.passa(t, 'cuques');
  assert.ok(mira(t, 25).some((e) => e.t === 'fet_fi' && e.id === 'cuques'));
  assert.equal(t.gems.length, 0);
  // La lluna roja: una rata deixa una cuca que val el doble i encén el doble el fanal
  const cau = (lluna) => {
    const u = totesLesCuques(nit({ seed: 8 }));
    if (lluna) EIX.passa(u, 'lluna');
    u.lamps[0].near = true;
    EIX.fereix(u, gent(u, 'rata', 30, 0), 1e6, { by: 'prova' });
    return [u.gems[0].v, u.lamps[0].fill];
  };
  assert.deepEqual([cau(false), cau(true)], [[1, 1], [2, 2]]);
  // I mentre dura en venen més i corren més
  const corre = (lluna) => {
    const u = camp({ seed: 8, hp: 9999 });
    if (lluna) EIX.passa(u, 'lluna');
    const e = gent(u, 'rata', 100, 0);
    mira(u, 0.5);
    return 100 - e.x;
  };
  assert.ok(Math.abs(corre(true) / corre(false) - 1.12) < 0.01);
  const venen = (lluna) => {
    const u = EIX.create({ seed: 12, hp: 9999 });
    etapaA(u, 2);
    if (lluna) EIX.passa(u, 'lluna');
    u.kills = 0;
    mira(u, 20, { x: 1, y: 0 });
    return u.foes.length + u.kills;
  };
  assert.ok(venen(true) > venen(false) * 1.2, `${venen(false)} → ${venen(true)}`);
});

test('l’Eixam, a mitja nit: l’encerclament avisa i després surten tots de cop, en rotllo; la garsa no fa mal, es posa a terra i, a la tercera, deixa anar el que porta', () => {
  const s = camp({ seed: 8, hp: 9999 });
  etapaA(s, 3);
  s.lamps.length = 0;
  EIX.passa(s, 'setge');
  // Durant l'avís encara no hi ha ningú
  assert.ok(!mira(s, 2.3).some((e) => e.t === 'setge') && s.foes.length === 0);
  const L = mira(s, 0.2);
  const ev = L.find((e) => e.t === 'setge');
  assert.ok(ev && ev.r > s.view[0] && ev.r < s.view[0] + 12); // just fora de la pantalla, pels costats
  const n = s.foes.length;
  assert.ok(n >= 18 && n <= 24 && s.foes.every((e) => e.type === 'rata'), n);
  // Fan rotllo: tots a la mateixa distància i repartits per tots els cantons
  const angles = s.foes.map((e) => Math.atan2(e.y - ev.y, e.x - ev.x)).sort((a, b) => a - b);
  assert.ok(s.foes.every((e) => Math.abs(Math.hypot(e.x - ev.x, e.y - ev.y) - ev.r) < 16));
  assert.ok(angles.every((a, i) => !i || a - angles[i - 1] < 0.45));
  // En un grau més alt en surten més
  const t = camp({ seed: 8, hp: 9999, grau: 3 });
  etapaA(t, 3);
  t.lamps.length = 0;
  EIX.passa(t, 'setge');
  mira(t, 2.5);
  assert.ok(t.foes.length > n);

  // La garsa: surt de fora de la pantalla, volta de lluny i no fa mal encara que la toquis
  const g = camp({ seed: 8 });
  const a = EIX.passa(g, 'garsa');
  const e = g.foes.find((o) => o.id === a.qui);
  assert.ok(e && e.type === 'garsa' && e.st === 'vola');
  assert.ok(Math.abs(e.x - g.hero.x) > g.view[0] || Math.abs(e.y - g.hero.y) > g.view[1]);
  mira(g, 3.2);
  const d = Math.hypot(e.x - g.hero.x, e.y - g.hero.y);
  assert.ok(d > 50 && d < 120, d);
  e.x = g.hero.x + 2;
  e.y = g.hero.y;
  mira(g, 0.2);
  assert.equal(g.hero.hp, 6);
  // Es posa a terra una estona i torna a volar
  const estats = [];
  for (let i = 0; i < 60 * 8; i++) {
    const abans = [e.x, e.y];
    EIX.step(g, { x: 0, y: 0 });
    if (estats[estats.length - 1] !== e.st) estats.push(e.st);
    if (e.st === 'posa') assert.deepEqual([e.x, e.y], abans);
  }
  assert.ok(estats.join().includes('vola,posa,vola'), estats.join());
  // Mentre vola gairebé no es deixa tocar: rep la cinquena part del mal
  a.t = 99;
  const fins = (st) => {
    for (let i = 0; i < 60 * 6 && e.st !== st; i++) EIX.step(g, { x: 0, y: 0 });
    assert.equal(e.st, st);
  };
  fins('vola');
  EIX.fereix(g, e, 10, { by: 'prova', raw: true });
  assert.ok(Math.abs(e.maxHp - e.hp - 2) < 1e-6, e.hp);
  // A terra, cada cop que es posa es deixa treure dos cinquens de la vida: llavors s'espanta, s'enlaira i li cau una moneda
  fins('posa');
  g.events.length = 0;
  EIX.fereix(g, e, 1e6, { by: 'prova', raw: true });
  assert.ok(e.st === 'vola' && Math.abs(e.maxHp * 0.6 - 2 - e.hp) < 1e-6, e.hp);
  assert.ok(g.events.some((o) => o.t === 'espanta'));
  assert.deepEqual(g.picks.map((p) => p.k), ['moneda']);
  fins('posa');
  EIX.fereix(g, e, 1e6, { by: 'prova', raw: true });
  assert.ok(e.st === 'vola' && e.hp > 0 && !e.dead);
  // A la tercera cau: deixa anar un cofre i tres monedes més, i el fet s'acaba bé
  fins('posa');
  g.events.length = 0;
  g.picks.length = 0;
  EIX.fereix(g, e, 1e6, { by: 'prova', raw: true });
  const R = mira(g, 0.1);
  assert.deepEqual(g.picks.map((p) => p.k).sort(), ['cofre', 'moneda', 'moneda', 'moneda']);
  assert.ok(R.some((o) => o.t === 'fet_fi' && o.id === 'garsa' && o.be));
  // Si no, se'n va sense deixar res
  const h = camp({ seed: 8 });
  const b = EIX.passa(h, 'garsa');
  b.t = 0.05;
  const F = mira(h, 0.2);
  assert.ok(F.some((o) => o.t === 'sen_va' && o.type === 'garsa') && F.some((o) => o.t === 'fet_fi' && !o.be));
  assert.ok(h.foes.length === 0 && h.picks.length === 0 && h.kills === 0);
});

test('l’Eixam, a mitja nit: el toc de difunts aixeca calaveres d’on hi ha creu, el cor de gripaus rauca per torns i la pluja de cendra deixa brases', () => {
  // El Cementiri: marques que no fan mal i de les quals surt una calavera, primer d'on han caigut els altres
  const s = camp({ seed: 8 });
  etapaA(s, 2);
  s.lamps.length = 0;
  s.graves.push([60, 0], [0, -70], [300, 300]);
  EIX.passa(s, 'difunts');
  assert.equal(s.marks.length, 7);
  assert.ok(s.marks.every((m) => m.k === 'tomba' && m.surt === 'calavera' && !m.dmg));
  assert.ok(s.marks.some((m) => m.x === 60 && m.y === 0) && s.marks.some((m) => m.x === 0 && m.y === -70) && !s.marks.some((m) => m.x === 300));
  for (const m of s.marks) {
    const d = Math.hypot(m.x - s.hero.x, m.y - s.hero.y);
    assert.ok(d > 34 && d < 115, d);
  }
  // L'heroi a sobre d'una marca no rep: la calavera hi surt, i triga un moment a moure's
  const primera = s.marks.find((m) => m.t === 0);
  s.hero.x = primera.x;
  s.hero.y = primera.y;
  const L = mira(s, 1.6);
  assert.ok(L.some((e) => e.t === 'surt' && e.type === 'calavera') && !L.some((e) => e.t === 'mal'));
  assert.equal(s.hero.hp, 6);
  s.hero.hp = s.hero.maxHp = 9999;
  L.push(...mira(s, 1.8));
  assert.equal(L.filter((e) => e.t === 'surt' && e.type === 'calavera').length, 7);
  assert.equal(s.foes.filter((e) => e.type === 'calavera').length, 7);
  // Tenen la vida que toca a aquesta hora, com les altres
  assert.ok(s.foes[0].maxHp <= ED.FOES.calavera.hp * EIX.duresa(s) * 1.01, s.foes[0].maxHp);
  assert.equal(s.marks.length, 0);

  // El Pantà: els gripaus surten tot al voltant, quiets un moment, i s'hi tiren l'un darrere l'altre
  const p = camp({ seed: 8, nit: 'panta' });
  etapaA(p, 2);
  p.lamps.length = 0;
  EIX.passa(p, 'cor');
  assert.equal(p.foes.length, 6);
  assert.ok(p.foes.every((e) => e.type === 'gripau' && e.neix > 0 && Math.abs(Math.hypot(e.x - p.hero.x, e.y - p.hero.y) - 56) < 1));
  let alhora = 0;
  let salts = 0;
  for (let i = 0; i < 60 * 9; i++) {
    EIX.step(p, { x: 0, y: 0 });
    alhora = Math.max(alhora, p.foes.filter((e) => e.st === 'avis').length);
    salts += p.events.filter((e) => e.t === 'embat').length;
    p.events.length = 0;
    p.hero.hp = 6;
    p.hero.inv = 0;
  }
  assert.ok(salts >= 6 && alhora <= 2, `${salts} salts, ${alhora} alhora`);

  // La Farga: cauen brases al voltant, amb avís, i deixen foc una estona; els últims segons ja no en cau cap
  const f = camp({ seed: 8, nit: 'farga', hp: 9999 });
  const a = EIX.passa(f, 'cendra');
  let marques = 0;
  let lluny = 0;
  for (let i = 0; i < 60 * 9; i++) {
    const abans = f.marks.length;
    EIX.step(f, { x: 0, y: 0 });
    if (f.marks.length > abans) {
      const m = f.marks[f.marks.length - 1];
      marques++;
      assert.ok(m.k === 'cendra' && m.dmg === 1 && m.brasa > 0 && m.T >= 1);
      lluny = Math.max(lluny, Math.hypot(m.x - f.hero.x, m.y - f.hero.y));
    }
  }
  assert.ok(marques >= 18 && marques <= 24 && lluny < 80, `${marques} marques, ${lluny}`);
  assert.ok(f.brases.length > 0);
  assert.ok(a.t < 2.1);
  const abans = f.marks.length;
  mira(f, 1.2);
  assert.ok(f.marks.length <= abans);
  mira(f, 5);
  assert.ok(!f.fets.ara && f.marks.length === 0 && f.brases.length === 0);
});

test('l’Eixam, a mitja nit: el que passa es desa amb la nit, i una nit desada d’abans en té de nous', () => {
  const s = EIX.create({ seed: 6, nit: 'farga', hp: 9999 });
  mira(s, 2, { x: 1, y: 0 });
  EIX.passa(s, 'cofre');
  mira(s, 1, { x: 1, y: 0 });
  const text = EIX.desa(s);
  const t = EIX.repren(text);
  assert.deepEqual(t.fets, JSON.parse(JSON.stringify(s.fets)));
  assert.ok(t.picks.some((p) => p.fet));
  // Continuen igual: el cofre s'enfonsa al mateix moment a totes dues
  for (const u of [s, t]) u.fets.ara.t = 0.5;
  assert.deepEqual(mira(t, 1, { x: 1, y: 0 }).filter((e) => e.t.startsWith('fet')), mira(s, 1, { x: 1, y: 0 }).filter((e) => e.t.startsWith('fet')));
  assert.deepEqual(t.fets, JSON.parse(JSON.stringify(s.fets)));
  // Una nit desada abans que hi hagués fets
  const vell = JSON.parse(text);
  delete vell.fets;
  const v = EIX.repren(JSON.stringify(vell));
  assert.ok(v.fets && !v.fets.ara && v.fets.espera > 0 && v.fets.baralla.length === 0);
  v.fets.espera = 0.01;
  v.picks = [];
  assert.ok(mira(v, 0.1).some((e) => e.t === 'fet'));
});

// ---------- L'Eixam: el tret de cada heroi ----------

// Un enemic que no es mou ni mor, per mirar què li fan
const ninot = (s, x, y, o = {}) => gent(s, 'rata', x, y, { hp: 1e6, maxHp: 1e6, mass: 1e6, stun: 1e9, ...o });
const malTret = (s) => s.by.tret || 0;

test('l’Eixam, els trets: cada heroi en té un, amb quatre rangs, i el que diu el text és el que fa', () => {
  const Q = ED.TRETS;
  assert.deepEqual(Object.keys(Q).sort(), Object.keys(HEROES).sort());
  const noms = new Set();
  for (const [id, d] of Object.entries(Q)) {
    assert.ok(d.name && !noms.has(d.name) && d.desc.includes('{a}') && d.pas > 0.8 && d.pas < 1.2, id);
    noms.add(d.name);
    // Té la seva icona, una frase curta per a l'avís, i el text surt amb la xifra del rang al lloc
    assert.ok(hasIcon(d.icon) && d.hint && d.hint.length < 48 && !d.hint.endsWith('.'), id);
    assert.ok(!ED.tretDiu(id, 0).includes('{a}') && ED.tretDiu(id, 0).includes(String(d.diu.a[0])) && ED.tretDiu(id, 9).includes(String(d.diu.a[3])), id);
    assert.equal(ED.tretDiu(id, 1, (n) => `«${n}»`), d.desc.replace('{a}', `«${d.diu.a[1]}»`), id);
    assert.equal(d.diu.a.length, 4, id);
    for (const v of Object.values(d.q)) assert.ok(typeof v === 'number' || (v.length === 4 && v.every((x) => x > 0)), id);
    // El rang ve del nivell de l'heroi: 0 al nivell 1 i 3 al nivell 9, i no passa de 3
    assert.deepEqual([1, 3, 6, 9, 10].map((l) => HL.alEixam(id, l).rank), [0, 1, 2, 3, 3], id);
    assert.equal(EIX.create({ hero: id, rank: 9 }).tret.rang, 3);
    assert.equal(EIX.create({ hero: id }).pace, d.pas);
    // A l'Eixam tothom entra amb tres cors; el Cavaller errant, l'Arnau, el Monjo, el Botxí, la Bruixa i l'Ofegat, amb quatre, i el Roc amb cinc. Qui en té de més, ho diu
    assert.equal(d.hp, { roc: 10, errant: 8, arnau: 8, frare: 8, botxi: 8, bruixa: 8, ofegat: 8 }[id] || 6, id);
    assert.equal(d.hp > 6, /un cor més|dos cors més/.test(d.desc), id);
    assert.deepEqual([EIX.create({ hero: id }).hero.hp, HL.alEixam(id).hp], [d.hp, d.hp], id);
  }
  const iguals = (a, b) => assert.deepEqual(a.map((x) => Math.round(x * 100) / 100), b);
  iguals(Q.fanaler.q.mal.map((x) => x * 100), Q.fanaler.diu.a);
  iguals(Q.arlequi.q.carrega.map((x) => (1 - x) * 100), Q.arlequi.diu.a);
  iguals(Q.arna.q.cd, Q.arna.diu.a);
  iguals(Q.roc.q.knock.map((x) => x * 100), Q.roc.diu.a);
  iguals(Q.cremallot.q.crema, Q.cremallot.diu.a);
  iguals(Q.vibria.q.dps, Q.vibria.diu.a);
  iguals(Q.escuder.q.planta, Q.escuder.diu.a);
  iguals(Q.carter.q.cd, Q.carter.diu.a);
  iguals(Q.errant.q.dmg, Q.errant.diu.a);
  iguals(Q.soldat.q.dmg, Q.soldat.diu.a);
  iguals(Q.lladre.q.cada, Q.lladre.diu.a);
  iguals(Q.timbaler.q.cd, Q.timbaler.diu.a);
  iguals(Q.abellaire.q.n, Q.abellaire.diu.a);
  iguals(Q.homuncle.q.reac.map((x) => x * 100), Q.homuncle.diu.a);
  assert.ok(Q.homuncle.desc.includes(`Cada ${Q.homuncle.q.cd} s`));
  iguals(Q.cervol.q.n, Q.cervol.diu.a);
  iguals(Q.arnau.q.cada, Q.arnau.diu.a);
  iguals(Q.mercenaria.q.dmg, Q.mercenaria.diu.a);
  iguals(Q.frare.q.dmg, Q.frare.diu.a);
  iguals(Q.llop.q.dura, Q.llop.diu.a);
  assert.ok(Q.errant.desc.includes(`Cada ${Q.errant.q.cd} s`) && Q.soldat.desc.includes(`cada ${Q.soldat.q.cd} s`) && Q.lladre.desc.includes(`un ${Q.lladre.q.pressa * 100} % més de pressa durant ${Q.lladre.q.dura} s`));
  assert.ok(Q.mercenaria.q.cada === 3 && Q.mercenaria.q.forts === 2 && Q.frare.q.cada === 0.5 && Q.llop.desc.includes(`Cada ${Q.llop.q.cada} enemics`) && Q.llop.desc.includes(`un ${Math.round((Q.llop.q.corre - 1) * 100)} % més`));
  iguals(Q.nigromant.q.dps, Q.nigromant.diu.a);
  iguals(Q.botxi.q.dmg, Q.botxi.diu.a);
  iguals(Q.ocellaire.q.mes.map((x) => x * 100), Q.ocellaire.diu.a);
  iguals(Q.gargola.q.dmg, Q.gargola.diu.a);
  iguals(Q.astrologa.q.estels, Q.astrologa.diu.a);
  iguals(Q.bruixa.q.n, Q.bruixa.diu.a);
  iguals(Q.titellaire.q.max, Q.titellaire.diu.a);
  iguals(Q.metge.q.dps, Q.metge.diu.a);
  iguals(Q.rei.q.dmg, Q.rei.diu.a);
  iguals(Q.hivernera.q.dmg, Q.hivernera.diu.a);
  iguals(Q.dalla.q.max.map((x) => x * Q.dalla.q.anima * 100), Q.dalla.diu.a);
  iguals(Q.ofegat.q.n, Q.ofegat.diu.a);
  iguals(Q.filadora.q.n, Q.filadora.diu.a);
  assert.ok(Q.ofegat.desc.includes(`Cada ${Q.ofegat.q.cd} s`) && Q.ofegat.q.agafa === 1 && Q.ofegat.hp === 8 && Q.filadora.desc.includes(`Cada ${Q.filadora.q.cd} s`));
  assert.ok(Q.bruixa.desc.includes(`Cada ${Q.bruixa.q.cd} s`) && Q.bruixa.desc.includes(`durant ${Q.bruixa.q.dura} s`) && Q.bruixa.q.mes === 1 && Q.titellaire.desc.includes(`${Q.titellaire.q.viu} s cada un`) && Q.metge.desc.includes(`Cada ${Q.metge.q.cd} s`) && Q.metge.desc.includes(`durant ${Q.metge.q.dura} s`) && Q.metge.q.n === 4 && Q.metge.q.salts === 2 && Q.rei.desc.includes(`Cada ${Q.rei.q.cd} s`) && Q.rei.q.anells === 3 && Q.rei.q.or === 1 && Q.dalla.desc.includes(`Cada ${Q.dalla.q.cd} s`) && Q.vibria.desc.includes(`Cada ${Q.vibria.q.cd} s`));
  assert.ok(Q.nigromant.desc.includes(`Cada ${Q.nigromant.q.cd} s`) && Q.nigromant.desc.includes(`Cada ${Q.nigromant.q.anima} que`) && Q.botxi.desc.includes(`Cada ${Q.botxi.q.cd} s`) && Q.botxi.q.terc === 0.33 && Q.gargola.desc.includes(`Cada ${Q.gargola.q.cd} s`) && Q.gargola.desc.includes(`${String(Q.gargola.q.dura).replace('.', ',')} s`) && Q.astrologa.desc.includes(`Cada ${Q.astrologa.q.cd} s`));
  // Cada rang és millor que l'anterior
  const puja = (L, cap = 1) => L.every((x, i) => !i || (x - L[i - 1]) * cap > 0);
  assert.ok(puja(Q.fanaler.q.mal) && puja(Q.arlequi.q.carrega, -1) && puja(Q.arna.q.cd, -1) && puja(Q.arna.q.dmg) && puja(Q.roc.q.knock) && puja(Q.roc.q.dmg));
  assert.ok(puja(Q.cremallot.q.crema) && puja(Q.cremallot.q.r) && puja(Q.cremallot.q.dmg) && puja(Q.vibria.q.dps) && puja(Q.escuder.q.planta) && puja(Q.escuder.q.refa, -1) && puja(Q.carter.q.cd, -1) && puja(Q.carter.q.dmg));
  assert.ok(puja(Q.errant.q.dmg) && puja(Q.soldat.q.dmg) && puja(Q.lladre.q.cada, -1) && puja(Q.timbaler.q.cd, -1) && puja(Q.timbaler.q.dmg) && puja(Q.abellaire.q.n) && puja(Q.abellaire.q.dmg));
  assert.ok(puja(Q.homuncle.q.reac) && puja(Q.homuncle.q.dmg) && puja(Q.cervol.q.n) && puja(Q.cervol.q.dmg) && puja(Q.arnau.q.cada, -1) && puja(Q.arnau.q.dmg) && puja(Q.arnau.q.dps));
  assert.ok(puja(Q.mercenaria.q.dmg) && puja(Q.frare.q.r) && puja(Q.frare.q.dmg) && puja(Q.llop.q.dura) && puja(Q.llop.q.dmg) && puja(Q.nigromant.q.dps));
  assert.ok(puja(Q.botxi.q.dmg) && puja(Q.ocellaire.q.mes) && puja(Q.ocellaire.q.dmg) && puja(Q.gargola.q.dmg) && puja(Q.astrologa.q.dmg) && puja(Q.astrologa.q.estels) && puja(Q.astrologa.q.estel));
  assert.ok(puja(Q.bruixa.q.n) && puja(Q.bruixa.q.dmg) && puja(Q.titellaire.q.max) && puja(Q.titellaire.q.dmg) && puja(Q.metge.q.dps) && puja(Q.rei.q.dmg) && puja(Q.hivernera.q.dmg) && puja(Q.dalla.q.max) && puja(Q.dalla.q.dmg) && puja(Q.ofegat.q.n) && puja(Q.ofegat.q.dmg) && puja(Q.filadora.q.n) && puja(Q.filadora.q.dmg));
  // L'armadura sempre cau abans de refer-se
  for (let r = 0; r < 4; r++) assert.ok(Q.escuder.q.refa[r] > Q.escuder.q.planta[r] + 3);
  // El mal del tret creix amb el nivell de la nit
  const s = nit({ hero: 'arna' });
  assert.equal(EIX.forca(s), 1);
  s.level = 11;
  assert.ok(Math.abs(EIX.forca(s) - (1 + 10 * ED.TRET_NIVELL)) < 1e-9);
  // I el dels cops dels trets, amb la vida dels enemics: al final del viatge encara es noten
  assert.equal(EIX.creix(nit({ hero: 'arna' })), 1);
  const t = EIX.create({ hero: 'errant', seed: 3 });
  let abans = 0;
  for (let m = 0; m < 3; m++) for (const k of [0, 3, 5.9]) {
    t.mapa = m;
    etapaA(t, k);
    const c = EIX.creix(t);
    assert.ok(c > abans && c >= EIX.duresa(t) ** ED.TRET_VIDA - 1e-9, `mapa ${m + 1}, etapa ${k}: ${c}`);
    abans = c;
  }
});

test('l’Eixam, el Fanaler: a la llum d’un fanal fa més mal, i cada fanal que encén el cura un cor', () => {
  const Q = ED.TRETS.fanaler.q;
  // Els fanals li costen el mateix que a tothom
  assert.equal(nit({ hero: 'fanaler', rank: 3 }).lamps[0].need, ED.LLUM[0]);
  const cop = (s) => {
    const e = ninot(s, s.hero.x + 300, s.hero.y);
    EIX.fereix(s, e, 10, { by: 'prova' });
    return 1e6 - e.hp;
  };
  const s = nit({ hero: 'fanaler' });
  const l = s.lamps[0];
  // Lluny del fanal, res
  passa(s, 0.05);
  assert.ok(!s.tret.llum && EIX.tretApunt(s) === 0);
  assert.equal(cop(s), 10);
  // Dins del cercle del fanal, encara per encendre: més mal a tot arreu on piqui
  s.hero.x = l.x + EIX.R.lampR - 4;
  s.hero.y = l.y;
  passa(s, 0.05);
  assert.ok(s.tret.llum && EIX.tretApunt(s) === 1);
  assert.ok(Math.abs(cop(s) - 10 * (1 + Q.mal[0])) < 1e-9);
  s.hero.x = l.x + EIX.R.lampR + 4;
  passa(s, 0.05);
  assert.ok(!s.tret.llum);
  // En encendre'l, el cura un cor; i el fanal encès continua fent-li llum
  s.hero.x = l.x + 10;
  s.hero.hp = 3;
  l.fill = l.need;
  const ev = mira(s, 0.05);
  assert.deepEqual([s.lit, s.hero.hp], [1, 5]);
  assert.ok(ev.some((e) => e.t === 'encenedor'));
  passa(s, 0.05);
  assert.ok(s.tret.llum && l.lit);
  // Amb la vida plena no hi ha res per curar
  s.hero.hp = s.hero.maxHp;
  const m = s.lamps.find((o) => !o.lit);
  m.fill = m.need;
  assert.ok(!mira(s, 0.05).some((e) => e.t === 'encenedor'));
  // Amb més rang, més mal
  const t = nit({ hero: 'fanaler', rank: 3 });
  t.hero.x = t.lamps[0].x;
  t.hero.y = t.lamps[0].y;
  passa(t, 0.05);
  assert.ok(Math.abs(cop(t) - 10 * (1 + Q.mal[3])) < 1e-9);
  // I a un altre heroi el fanal ni el cura ni li fa fer més mal
  const r = nit({ hero: 'arlequi' });
  r.hero.x = r.lamps[0].x;
  r.hero.y = r.lamps[0].y;
  r.hero.hp = 3;
  passa(r, 0.05);
  assert.equal(cop(r), 10);
  r.lamps[0].fill = r.lamps[0].need;
  mira(r, 0.05);
  assert.deepEqual([r.lit, r.hero.hp, r.tret.llum], [1, 3, false]);
});

test('desat: el que s’havia guanyat amb un heroi que ja no hi és passa al que ha ocupat el seu lloc', () => {
  const vell = { v: META.newSave().v, heroes: ['fanaler', 'guilla'], hero: 'guilla', lvl: { guilla: 4 }, frag: { guilla: 3 } };
  const s = META.normalize(JSON.parse(DESAT.relleu(JSON.stringify(vell))));
  assert.deepEqual([s.heroes, s.hero, META.heroLevel(s, 'arlequi').level, FRAG.fragsDe(s, 'arlequi')], [['fanaler', 'arlequi'], 'arlequi', 4, 3]);
  // Qui tenia el Pescallunes té la Víbria, amb el mateix nivell
  const p = META.normalize(JSON.parse(DESAT.relleu(JSON.stringify({ v: META.newSave().v, heroes: ['fanaler', 'pescallunes'], hero: 'pescallunes', lvl: { pescallunes: 5 }, frag: { pescallunes: 2 } }))));
  assert.deepEqual([p.heroes, p.hero, META.heroLevel(p, 'vibria').level, FRAG.fragsDe(p, 'vibria')], [['fanaler', 'vibria'], 'vibria', 5, 2]);
  // I els altres que han marxat, cada un amb el seu
  for (const [abans, ara] of [['penell', 'rei'], ['nuvol', 'gargola'], ['teixidora', 'nigromant'], ['bus', 'botxi'], ['cuinera', 'bruixa'], ['barrinaire', 'metge'],
    ['boter', 'errant'], ['boletaire', 'soldat'], ['carboner', 'lladre'], ['escura', 'mercenaria'], ['moliner', 'frare'], ['pastor', 'llop']]) {
    const q = META.normalize(JSON.parse(DESAT.relleu(JSON.stringify({ v: META.newSave().v, heroes: ['fanaler', abans], hero: abans, lvl: { [abans]: 6 }, frag: { [abans]: 1 } }))));
    assert.deepEqual([q.heroes, q.hero, META.heroLevel(q, ara).level, FRAG.fragsDe(q, ara)], [['fanaler', ara], ara, 6, 1]);
  }
  // També les partides a mitges, amb els noms dels dibuixos; i res més no canvia
  assert.equal(DESAT.relleu('{"type":"guilla","sprite":"guilla_bola","altre":"la guilla"}'), '{"type":"arlequi","sprite":"arlequi_bola","altre":"la guilla"}');
  const text = JSON.stringify(META.newSave());
  assert.equal(DESAT.relleu(text), text);
});

test('l’Eixam, l’Arlequí: camina més de pressa i carrega el molinet molt abans', () => {
  const f = passa(nit({ hero: 'fanaler' }), 0.5, { x: 1, y: 0 });
  const g = passa(nit({ hero: 'arlequi' }), 0.5, { x: 1, y: 0 });
  assert.ok(Math.abs(f.load - 0.5 / EIX.R.load) < 0.02);
  assert.ok(Math.abs(g.load - 0.5 / (EIX.R.load * ED.TRETS.arlequi.q.carrega[0])) < 0.02);
  assert.ok(g.hero.x > f.hero.x * 1.08 && g.hero.x < f.hero.x * 1.12);
  // Al rang més alt, en menys d'un segon la té carregada del tot
  assert.equal(passa(nit({ hero: 'arlequi', rank: 3 }), 0.7, { x: 1, y: 0 }).load, 1);
  assert.ok(passa(nit({ hero: 'fanaler' }), 0.7, { x: 1, y: 0 }).load < 0.5);
});

// El mal del tret creix una mica cada segon, amb la vida dels enemics: es compara amb un marge
const aprop = (a, b, k = 0.04) => Math.abs(a - b) <= b * k;
test('l’Eixam, l’Arna: en arrencar a caminar surt disparada sense que la toquin, i el cop d’ala escombra els de darrere', () => {
  const s = nit({ hero: 'arna' });
  // Al començament de la nit, sense haver estat quieta, no surt disparada
  passa(s, 0.3, { x: 1, y: 0 });
  assert.ok(!s.tret.vol && s.tret.cd === 0 && s.hero.x < 20);
  passa(s, 0.4);
  const x0 = s.hero.x;
  const a = ninot(s, x0 + 15, 0);
  const b = ninot(s, x0 + 32, 3);
  const lluny = ninot(s, x0 + 20, 40);
  const ev = mira(s, 0.4, { x: 1, y: 0 });
  assert.ok(ev.some((e) => e.t === 'aleteig'));
  assert.ok(s.hero.x - x0 > 45, `ha fet ${s.hero.x - x0}`);
  assert.equal(s.hero.hp, 6, 'els ha travessat sense rebre');
  assert.ok(a.hp < 1e6 && b.hp < 1e6 && lluny.hp === 1e6);
  assert.ok(aprop(1e6 - a.hp, ED.TRETS.arna.q.dmg[0]), 'un sol cop a cadascun');
  assert.ok(aprop(malTret(s), 2 * ED.TRETS.arna.q.dmg[0]));
  // El cop d'ala: la ràfega se'n va cap enrere, pica una vegada tot el que troba fins on arriba i ho empeny lluny d'ella
  const Q = ED.TRETS.arna.q;
  const r = nit({ hero: 'arna' });
  passa(r, 0.4);
  const rere = gent(r, 'rata', r.hero.x - 60, 5, { hp: 1e6, maxHp: 1e6 });
  const rere2 = gent(r, 'rata', r.hero.x - 120, -8, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
  const massa = ninot(r, r.hero.x - Q.lluny - 40, 0);
  const costat = ninot(r, r.hero.x - 70, Q.ample + 30);
  rere.stun = 1e9;
  const x = rere.x;
  mira(r, 0.1, { x: 1, y: 0 });
  assert.ok(r.shots.some((p) => p.k === 'rafega' && p.vx < 0), 'surt cap enrere');
  passa(r, 1.2, { x: 1, y: 0 });
  assert.ok(aprop(1e6 - rere.hp, Q.dmg[0]) && aprop(1e6 - rere2.hp, Q.dmg[0]), 'un cop a cadascun');
  assert.ok(rere.x < x - 8, 'i se l’endú enrere');
  assert.ok(massa.hp === 1e6 && costat.hp === 1e6 && !r.shots.length, 'no arriba més lluny ni més ample del que toca');
  // Fins que no torna a estar a punt, arrencar és arrencar
  assert.ok(s.tret.cd > 4 && !s.tret.vol);
  passa(s, 0.4);
  const x1 = s.hero.x;
  passa(s, 0.4, { x: 1, y: 0 });
  assert.ok(s.hero.x - x1 < 25 && EIX.tretApunt(s) < 1);
  // Quan passa l'estona, torna a sortir disparada
  passa(s, 0.3);
  passa(s, 5);
  assert.equal(EIX.tretApunt(s), 1);
  assert.ok(mira(s, 0.1, { x: 0, y: 1 }).some((e) => e.t === 'aleteig'));
  // Enganxada a una teranyina no pot
  const t = nit({ hero: 'arna' });
  passa(t, 0.4);
  t.hero.snare = 2;
  assert.ok(!mira(t, 0.1, { x: 1, y: 0 }).some((e) => e.t === 'aleteig'));
  // I cap altre heroi no ho fa
  const f = nit({ hero: 'fanaler' });
  passa(f, 0.4);
  assert.ok(!mira(f, 0.4, { x: 1, y: 0 }).some((e) => e.t === 'aleteig') && f.hero.x < 25);
});

test('l’Eixam, el Roc: empeny més fort, i qui surt empès fa mal a qui toca i li passa l’empenta', () => {
  const xoc = (hero, rank = 0) => {
    const s = nit({ hero, rank });
    s.hero.x = -200;
    const a = gent(s, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, stun: 5 });
    const b = gent(s, 'rata', 16, 0, { hp: 1e6, maxHp: 1e6, stun: 5 });
    const c = gent(s, 'rata', 0, 60, { hp: 1e6, maxHp: 1e6, stun: 5 });
    EIX.step(s, { x: 0, y: 0 });
    EIX.fereix(s, a, 10, { by: 'prova', kx: 200, ky: 0 });
    const ev = mira(s, 0.5);
    return { s, a, b, c, ev };
  };
  const f = xoc('fanaler');
  assert.ok(!malTret(f.s) && f.b.hp === 1e6 && !f.ev.some((e) => e.t === 'estampada'));
  const r = xoc('roc');
  assert.equal(r.s.st.knock, 1 + ED.TRETS.roc.q.knock[0]);
  assert.ok(r.ev.some((e) => e.t === 'estampada'));
  assert.ok(r.b.hp < 1e6 && r.a.hp < 1e6 - 10 && r.c.hp === 1e6, 'es fan mal els dos que topen, i ningú més');
  assert.ok(r.b.x > 20, `l’altre també surt empès: ${r.b.x}`);
  assert.ok(malTret(r.s) > ED.TRETS.roc.q.dmg[0]);
  // Amb més rang, empeny i pica més
  const r3 = xoc('roc', 3);
  assert.equal(r3.s.st.knock, 1 + ED.TRETS.roc.q.knock[3]);
  assert.ok(malTret(r3.s) > malTret(r.s) * 1.5);
  // Un que amb prou feines es mou no fa mal a ningú
  const s = nit({ hero: 'roc' });
  s.hero.x = -200;
  const a = gent(s, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, stun: 5 });
  gent(s, 'rata', 14, 0, { hp: 1e6, maxHp: 1e6, stun: 5 });
  EIX.step(s, { x: 0, y: 0 });
  EIX.fereix(s, a, 10, { by: 'prova', kx: 20, ky: 0 });
  assert.ok(!mira(s, 0.5).some((e) => e.t === 'estampada'));
  // I camina més a poc a poc
  assert.ok(passa(nit({ hero: 'roc' }), 1, { x: 1, y: 0 }).hero.x < passa(nit({ hero: 'fanaler' }), 1, { x: 1, y: 0 }).hero.x * 0.97);
});

test('l’Eixam, el Cremallot: quan s’atura cala foc als del voltant, i qui mor cremant esclata i encén els veïns', () => {
  const q = ED.TRETS.cremallot.q;
  const s = nit({ hero: 'cremallot' });
  // La metxa es carrega caminant
  passa(s, 0.5, { x: 1, y: 0 });
  assert.ok(EIX.tretApunt(s) > 0.2 && EIX.tretApunt(s) < 0.8);
  passa(s, 1.5, { x: 1, y: 0 });
  assert.deepEqual([s.tret.metxa, EIX.tretApunt(s)], [q.llarg, 1], 'no passa de plena');
  // Sense ningú a l'abast, aturar-se no la gasta
  assert.ok(!mira(s, 0.3).some((e) => e.t === 'reguera') && s.tret.metxa === q.llarg);
  passa(s, 0.3, { x: 1, y: 0 });
  const x = s.hero.x + 16; // on s'acabarà aturant, més o menys
  const prop = ninot(s, x + 30, 0);
  const lluny = ninot(s, x + q.r[0] + 40, 0);
  const garsa = gent(s, 'garsa', x, 30, { st: 'posa', wait: 9, stun: 1e9 });
  passa(s, 0.2, { x: 1, y: 0 });
  let ev = mira(s, 0.1);
  const r = ev.find((e) => e.t === 'reguera');
  assert.ok(r && r.n === 1 && r.r === q.r[0], 'encén els de l’abast, i diu fins on arriba');
  assert.ok(prop.crema > q.dura - 0.2 && !(lluny.crema > 0) && !(garsa.crema > 0), 'la garsa no crema');
  assert.equal(s.tret.metxa, 0, 'i la metxa es gasta');
  // Crema: perd vida a poc a poc, sense fer saltar xifres, i al cap d'una estona s'apaga
  ev = mira(s, 1);
  const perSegon = q.crema[0] * EIX.forca(s) * s.power;
  assert.ok(Math.abs(1e6 - prop.hp - perSegon * 1.1) < perSegon * 0.35, `crema ${q.crema[0]} per segon`);
  assert.ok(!ev.some((e) => e.t === 'cop'), 'el foc no fa saltar xifres');
  passa(s, q.dura);
  assert.ok(!(prop.crema > 0));
  const vida = prop.hp;
  passa(s, 1);
  assert.equal(prop.hp, vida, 'apagat, ja no perd vida');
  // Qui mor cremant esclata i el foc passa als del costat; qui mor sense cremar, no
  const t = nit({ hero: 'cremallot' });
  passa(t, 1.5, { x: 1, y: 0 });
  const feble = gent(t, 'rata', t.hero.x + 34, 0, { hp: 2, maxHp: 2, stun: 1e9 });
  const vei = ninot(t, t.hero.x + 34 + 20, 6);
  const apartat = ninot(t, t.hero.x + 34 + 80, 0);
  ev = mira(t, 1);
  assert.ok(feble.dead && ev.some((e) => e.t === 'esclat' && e.k === 'metxa'), 'esclata');
  assert.ok(vei.crema > 0 && vei.hp < 1e6 && !(apartat.crema > 0), 'i encén el veí');
  assert.ok(malTret(t) > 0);
  const u = nit({ hero: 'cremallot' }, [['espurna', 1]]);
  const rata = gent(u, 'rata', u.hero.x + 30, 0, { hp: 2, maxHp: 2, stun: 1e9 });
  const sa = ninot(u, u.hero.x + 42, 0);
  const evu = mira(u, 3);
  assert.ok(rata.dead && !evu.some((e) => e.t === 'esclat' && e.k === 'metxa') && !(sa.crema > 0), 'mort pel llampec, sense foc: no esclata');
  // Amb més rang arriba més lluny i crema més
  assert.ok(q.r[3] > q.r[0] && q.crema[3] > q.crema[0] && q.dmg[3] > q.dmg[0]);
  // I tampoc no es pot fer servir sense parar: s'ha de tornar a caminar
  const v = nit({ hero: 'cremallot' });
  passa(v, 1.5, { x: 1, y: 0 });
  ninot(v, v.hero.x + 30, 0);
  assert.ok(mira(v, 0.2).some((e) => e.t === 'reguera'));
  passa(v, 0.2, { x: 1, y: 0 });
  ninot(v, v.hero.x + 30, 20);
  assert.ok(!mira(v, 0.2).some((e) => e.t === 'reguera'), 'amb quatre passes no n’hi ha prou');
});

test('l’Eixam, la Víbria: escup foc cap on camina quan té algú al davant, el foc gira amb ella i hi deixa brases', () => {
  const Q = ED.TRETS.vibria.q;
  const G = { hp: 1e6, maxHp: 1e6, stun: 99, mass: 1e6 };
  const s = nit({ hero: 'vibria' });
  s.hero.dir = 0;
  passa(s, Q.cd + 0.1);
  assert.ok(!s.tret.ale && EIX.tretApunt(s) === 1, 'sense ningú, s’espera carregada');
  // Algú al darrere: encara no
  const h = s.hero;
  const rere = gent(s, 'rata', h.x - 50, h.y, { ...G });
  assert.ok(!mira(s, 0.1).some((e) => e.t === 'alenada'), 'a l’esquena no');
  // Algú al davant: el foc surt cap allà, i només crema el que hi ha
  const davant = gent(s, 'rata', h.x + 50, h.y + 6, { ...G });
  const lluny = gent(s, 'rata', h.x + Q.r + 40, h.y, { ...G });
  const ev = mira(s, 0.05).find((e) => e.t === 'alenada');
  assert.ok(ev && Math.abs(ev.a) < 0.01);
  passa(s, Q.dura * 0.5);
  assert.ok(davant.hp < 1e6 && rere.hp === 1e6 && lluny.hp === 1e6, [davant.hp, rere.hp, lluny.hp].join());
  passa(s, Q.dura);
  assert.ok(!s.tret.ale, 'el foc s’acaba');
  assert.ok(s.pools.some((p) => p.k === 'brases'), 'i deixa brases');
  const mal = 1e6 - davant.hp;
  assert.ok(mal > Q.dps[0] * Q.dura * 0.5 && mal < Q.dps[0] * Q.dura * 2.6, `el mal: ${mal}`);
  // Si es gira mentre bufa, el foc gira amb ella, però no de cop
  const t = nit({ hero: 'vibria' });
  t.hero.dir = 0;
  gent(t, 'rata', t.hero.x + 40, t.hero.y, { ...G });
  t.tret.t = Q.cd;
  passa(t, 0.05);
  assert.ok(t.tret.ale);
  t.hero.dir = Math.PI / 2;
  passa(t, 0.1);
  const a1 = t.tret.ale.a;
  passa(t, 0.3);
  assert.ok(a1 > 0.2 && a1 < 0.8 && Math.abs(t.tret.ale.a - Math.PI / 2) < 0.2, `${a1} → ${t.tret.ale.a}`);
  // Mentre bufa, les escates l'aguanten; quan acaba, torna a rebre
  const w = nit({ hero: 'vibria' });
  w.hero.dir = 0;
  w.tret.t = Q.cd;
  gent(w, 'rata', w.hero.x + 4, w.hero.y, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  passa(w, 0.05);
  const vida = w.hero.hp;
  passa(w, Q.dura * 0.8);
  assert.ok(w.tret.ale && w.hero.hp === vida, 'bufant, no li fan mal');
  w.foes[0].x = w.hero.x;
  w.foes[0].y = w.hero.y;
  passa(w, Q.escates + 0.6);
  assert.ok(!w.tret.ale && w.hero.hp < vida, 'i després, sí');
  // Amb més rang, crema més
  const fa = (rank) => {
    const v = nit({ hero: 'vibria', rank });
    v.hero.dir = 0;
    const e = gent(v, 'rata', v.hero.x + 40, v.hero.y, { ...G });
    v.tret.t = Q.cd;
    passa(v, Q.dura);
    return 1e6 - e.hp;
  };
  const F = [0, 1, 2, 3].map(fa);
  assert.ok(F.every((x, i) => !i || x > F[i - 1]), F.join());
});

test('l’Eixam, l’Escuder: l’armadura para un cop i es queda plantada fent d’esquer; sense ella corre més, i si la recull es refà abans', () => {
  const Q = ED.TRETS.escuder.q;
  const s = nit({ hero: 'escuder' });
  const r = gent(s, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  let ev = mira(s, 0.1);
  assert.equal(s.hero.hp, 6, 'el cop se l’endú l’armadura');
  assert.ok(ev.some((e) => e.t === 'armadura' && e.k === 'planta'));
  assert.ok(s.tret.arm && s.tret.arm.x === 0 && s.tret.arm.y === 0);
  assert.ok(s.tret.sola > Q.refa[0] - 0.2 && EIX.tretApunt(s) < 0.02);
  r.dead = true;
  // Un altre cop, ara que va sense, sí que el rep
  s.hero.inv = 0;
  const r2 = gent(s, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  mira(s, 0.05);
  assert.equal(s.hero.hp, 6 - COP);
  r2.dead = true;
  // Sense armadura corre més
  const sol = passa(s, 1, { x: 1, y: 0 }).hero.x;
  const amb = passa(nit({ hero: 'escuder' }), 1, { x: 1, y: 0 }).hero.x;
  assert.ok(Math.abs(sol / amb - Q.lleuger) < 0.03, `${sol} i ${amb}`);
  // Els enemics que tenen l'armadura a prop van per ella, no per ell; els forts no s'hi deixen enganyar
  const rata = gent(s, 'rata', -40, 30, {});
  const banyut = gent(s, 'banyut', -40, -30, { cd: 1e9 });
  const lluny = gent(s, 'rata', 20, 150, {});
  const d0 = Math.hypot(rata.x, rata.y);
  passa(s, 0.6, { x: 1, y: 0 });
  assert.ok(Math.hypot(rata.x, rata.y) < d0 - 10, 'la rata s’acosta a l’armadura');
  assert.ok(banyut.x > -40, 'el Banyut ve cap a ell');
  assert.ok(lluny.y < 150 && lluny.x > 20, 'el de lluny, també');
  for (const e of [rata, banyut, lluny]) e.dead = true;
  // Passat el temps, l'armadura cau; i més tard, es refà
  ev = mira(s, Q.planta[0], { x: 1, y: 0 });
  assert.ok(ev.some((e) => e.t === 'armadura' && e.k === 'cau') && !s.tret.arm && s.tret.sola > 0);
  ev = mira(s, Q.refa[0] - Q.planta[0], { x: 0, y: 0 });
  assert.ok(ev.some((e) => e.t === 'armadura' && e.k === 'refeta'));
  assert.deepEqual([s.tret.sola, EIX.tretApunt(s)], [0, 1]);
  // Si hi torna a passar, s'endú les peces i la refà el doble de ràpid: però abans se n'ha d'haver apartat
  const t = nit({ hero: 'escuder', hp: 6 });
  gent(t, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, mass: 1e6 }).dead = false;
  mira(t, 0.05);
  t.foes.length = 0;
  ev = mira(t, 1.5);
  assert.ok(t.tret.arm && !ev.some((e) => e.k === 'recull'), 'quiet damunt seu no la recull');
  mira(t, 0.9, { x: 1, y: 0 });
  assert.ok(t.tret.arm.lluny);
  ev = mira(t, 1.2, { x: -1, y: 0 });
  assert.ok(ev.some((e) => e.t === 'armadura' && e.k === 'recull'));
  assert.equal(t.tret.arm, null);
  const resta = t.tret.sola;
  assert.ok(resta > Q.refa[0] * Q.recull - 3 && resta < Q.refa[0] * Q.recull, `en queda ${resta}`);
  // No la torna de cop (seria parar cops sense fi): fins que no és refeta, el cop següent el rep
  t.hero.inv = 0;
  const r3 = gent(t, 'rata', t.hero.x, t.hero.y, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  mira(t, 0.05);
  assert.equal(t.hero.hp, 6 - COP);
  r3.dead = true;
  ev = mira(t, resta, { x: 0, y: 0 });
  assert.ok(ev.some((e) => e.t === 'armadura' && e.k === 'refeta') && t.tret.sola === 0);
  // I, refeta, torna a parar-ne un
  t.hero.inv = 0;
  gent(t, 'rata', t.hero.x, t.hero.y, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  mira(t, 0.05);
  assert.equal(t.hero.hp, 6 - COP);
  assert.ok(t.tret.arm);
});

test('l’Eixam, el Carter: la carta va lluny i torna, pica d’anada i de tornada i s’endú les cuques de llum', () => {
  const Q = ED.TRETS.carter.q;
  const s = nit({ hero: 'carter' });
  assert.ok(!mira(s, 0.3).some((e) => e.t === 'carta'), 'sense ningú a l’abast no l’envia');
  const prop = ninot(s, 45, 0);
  const lluny = ninot(s, 105, 0);
  const massa = ninot(s, 0, Q.far + 40);
  s.gems.push({ x: 100, y: 8, v: 3, sp: 0, on: false });
  let ev = mira(s, 0.25);
  assert.ok(ev.some((e) => e.t === 'carta'));
  assert.ok(s.shots.some((p) => p.k === 'carta' && p.vx > 200), 'va cap al més llunyà que té a l’abast');
  const cops = (e) => Math.round((1e6 - e.hp) / Q.dmg[0]);
  ev = ev.concat(mira(s, 1.6));
  assert.deepEqual([cops(prop), cops(lluny), cops(massa)], [2, 2, 0], 'un cop d’anada i un de tornada');
  assert.ok(!s.shots.length, 'en tornar, la recull');
  assert.ok(s.xp >= 3 || s.level > 1, 'la cuca de llum ha vingut amb la carta');
  assert.ok(s.tret.cd > 2.5 && s.tret.cd <= Q.cd[0]);
  // No en surt cap altra fins que toca
  assert.ok(!mira(s, s.tret.cd - 0.2).some((e) => e.t === 'carta'));
  assert.ok(mira(s, 0.4).some((e) => e.t === 'carta'));
  // Si hi ha un enemic fort, va cap a ell encara que n'hi hagi de més llunyans
  const t = nit({ hero: 'carter' });
  ninot(t, 110, 0);
  gent(t, 'banyut', -60, 0, { hp: 1e6, maxHp: 1e6, stun: 9, cd: 1e9 });
  mira(t, 0.1);
  assert.ok(t.shots.some((p) => p.k === 'carta' && p.vx < -200));
});

test('l’Eixam, el Cavaller errant: la llança surt cap on camina, travessa els del davant un cop cada un, i sense ningú s’espera', () => {
  const Q = ED.TRETS.errant.q;
  const s = nit({ hero: 'errant' });
  mira(s, 0.1, { x: 1, y: 0 });
  assert.ok(!mira(s, Q.cd + 1).some((e) => e.t === 'llancada') && EIX.tretApunt(s) === 1, 'sense ningú davant, se la guarda');
  const x = s.hero.x;
  const L = [24, 50, 76].map((d) => ninot(s, x + d, s.hero.y + (d === 50 ? 8 : 0)));
  const [rere, costat, lluny] = [ninot(s, x - 40, s.hero.y), ninot(s, x + 40, s.hero.y + 40), ninot(s, x + 130, s.hero.y)];
  const ev = mira(s, Q.dura + 0.1);
  assert.deepEqual(ev.filter((e) => e.t === 'llancada').map((e) => e.a), [0]);
  assert.ok(L.every((e) => Math.abs((1e6 - e.hp) / Q.dmg[0] / EIX.creix(s) - 1) < 0.02), L.map((e) => 1e6 - e.hp).join());
  assert.deepEqual([rere.hp, costat.hp, lluny.hp, s.tret.L.length], [1e6, 1e6, 1e6, 0]);
  // La següent, al cap de 3 s i cap on miri
  assert.ok(!mira(s, Q.cd - 0.8).some((e) => e.t === 'llancada'));
  mira(s, 0.05, { x: -1, y: 0 });
  assert.ok(mira(s, 0.6).some((e) => e.t === 'llancada' && Math.abs(Math.abs(e.a) - Math.PI) < 1e-6) && rere.hp < 1e6);
  // I els petits, els fa recular
  const r = gent(s, 'rata', s.hero.x - 40, s.hero.y, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
  s.tret.t = Q.cd;
  const x0 = r.x;
  mira(s, 0.5);
  assert.ok(r.x < x0 - 10, `${x0 - r.x}`);
});

test('l’Eixam, el Soldat esquelet: el cop que l’hauria de ferir el desmunta, els ossos piquen i tornen, i el següent ja fa mal', () => {
  const Q = ED.TRETS.soldat.q;
  const s = nit({ hero: 'soldat', hp: 99 });
  const L = [0, 1, 2, 3].map((i) => ninot(s, Math.cos(i * 1.571) * 70, Math.sin(i * 1.571) * 70, { r: 26 }));
  gent(s, 'rata', 0, 0, { hp: 1e6, maxHp: 1e6, mass: 1e6 });
  const ev = mira(s, 0.4);
  assert.ok(ev.some((e) => e.t === 'trossos') && !ev.some((e) => e.t === 'ferit') && s.hero.hp === 99, 'el cop no compta');
  assert.ok(s.shots.filter((p) => p.k === 'os').length === Q.n && s.tret.n > 0 && s.hero.inv > 0);
  const ev2 = mira(s, Q.refa - 0.4 + Q.inv / 2); // refet, encara té un moment de coll
  assert.ok(ev2.some((e) => e.t === 'refet') && s.tret.n === 0 && s.hero.hp === 99 && L.every((e) => e.hp < 1e6), L.map((e) => 1e6 - e.hp).join());
  mira(s, 1);
  assert.ok(!s.shots.some((p) => p.k === 'os'), 'els ossos tornen');
  assert.ok(s.hero.hp < 99 && !mira(s, 2).some((e) => e.t === 'trossos'), 'fins d’aquí a una estona, els cops fan mal');
  // Al cap d'una estona hi torna a ser
  s.foes.length = 0;
  mira(s, Q.cd);
  s.hero.hp = 6;
  assert.equal(EIX.tretApunt(s), 1);
  gent(s, 'rata', s.hero.x, s.hero.y, { hp: 1e6, maxHp: 1e6 });
  assert.ok(mira(s, 0.4).some((e) => e.t === 'trossos') && s.hero.hp === 6);
});

test('l’Eixam, el Lladre de tombes: on cau l’enemic que fa el compte queda un sac; recollit, monedes i pressa una estona', () => {
  const Q = ED.TRETS.lladre.q;
  const s = nit({ hero: 'lladre' });
  const mata = (x, y) => EIX.fereix(s, gent(s, 'rata', x, y, { hp: 1 }), 50, { by: 'prova' });
  for (let i = 1; i < Q.cada[0]; i++) mata(90, 0);
  assert.equal(s.tret.L.length, 0);
  mata(70, 40);
  assert.deepEqual([s.tret.L.length, s.tret.L[0].x, s.tret.L[0].y, s.tret.n], [1, 70, 40, 0]);
  mira(s, 1);
  assert.equal(s.tret.L.length, 1, 'lluny, s’hi queda');
  const [cad, gold] = [s.st.cad, s.gold];
  [s.hero.x, s.hero.y] = [62, 40];
  assert.ok(mira(s, 0.1).some((e) => e.t === 'espoli') && !s.tret.L.length);
  assert.ok(Math.abs(s.st.cad / cad - 1 - Q.pressa) < 1e-9 && s.gold >= gold + Q.or, `${s.st.cad / cad} i ${s.gold - gold}`);
  mira(s, Q.dura);
  assert.ok(Math.abs(s.st.cad - cad) < 1e-9, 'la pressa s’acaba');
  // Si no el cull, al cap d'una estona se'n va; i no n'hi ha mai més dels que hi caben
  s.tret.L.push({ x: s.hero.x + 200, y: 0, t: Q.viu - 0.05 });
  assert.ok(!mira(s, 0.2).some((e) => e.t === 'espoli') && !s.tret.L.length);
  for (let i = 0; i < Q.cada[0] * (Q.max + 3); i++) mata(s.hero.x + 300, i);
  assert.equal(s.tret.L.length, Q.max);
});

test('l’Eixam, el Timbaler: el redoble aparta els del voltant, i només el molinet de després fa el doble', () => {
  const Q = ED.TRETS.timbaler.q;
  const s = nit({ hero: 'timbaler' }, [['bossa', 1]]);
  assert.ok(!mira(s, Q.cd[0] + 1).some((e) => e.t === 'redoble'), 'sense ningú a prop, s’espera');
  const e = ninot(s, 40, 0);
  const lluny = ninot(s, 0, Q.r + 30);
  assert.ok(mira(s, 0.1).some((v) => v.t === 'redoble'));
  assert.ok(Math.abs((1e6 - e.hp) / Q.dmg[0] - 1.05) < 0.1 && lluny.hp === 1e6); // el mal creix una mica amb el rellotge
  const fuet = () => {
    mira(s, 0.05, { x: 1, y: 0 });
    s.load = 1;
    mira(s, 1 / 60);
    const mes = s.whip.mes || 1;
    mira(s, 0.7);
    return mes;
  };
  assert.deepEqual([fuet(), fuet()], [2, 1]);
  // I si triga massa, ja no
  s.tret.t = Q.cd[0];
  mira(s, Q.doble + 0.1);
  s.tret.t = 0;
  assert.equal(fuet(), 1);
});

test('l’Eixam, l’Abellaire: tantes abelles com diu; surten a picar qui s’acosta i no van per qui és lluny', () => {
  const Q = ED.TRETS.abellaire.q;
  for (let r = 0; r < 4; r++) {
    const s = nit({ hero: 'abellaire', rank: r });
    mira(s, 0.1);
    assert.equal(s.tret.L.length, Q.n[r]);
  }
  const s = nit({ hero: 'abellaire' });
  const L = [[50, 0], [-40, 20], [0, -50]].map(([x, y]) => ninot(s, x, y));
  const lluny = ninot(s, 140, 0);
  mira(s, 4);
  assert.ok(L.every((e) => e.hp < 1e6), 'tots tres en reben');
  assert.equal(lluny.hp, 1e6);
  // En un minut, no piquen més del que poden
  const abans = malTret(s);
  mira(s, 20);
  assert.ok(malTret(s) - abans <= (20 / Q.cd + 1) * Q.n[0] * Q.dmg[0] * 1.35, String(malTret(s) - abans));
});

test('l’Eixam, l’Homuncle: canvia d’element cada pocs segons, i el molinet i l’esquitxada en porten', () => {
  const Q = ED.TRETS.homuncle.q;
  const s = nit({ hero: 'homuncle' });
  const vist = [];
  for (let i = 0; i < 5; i++) vist.push(...mira(s, Q.cd).filter((e) => e.t === 'element').map((e) => e.m));
  assert.deepEqual(vist.slice(0, 4), ['glac', 'llamp', 'veri', 'foc']);
  // Les reaccions fan més mal, i amb el rang encara més
  const reac = (o) => EIX.create({ seed: 5, ...o }).st.reac;
  assert.ok(Math.abs(reac({ hero: 'homuncle' }) - reac({ hero: 'fanaler' }) - Q.reac[0]) < 1e-9);
  assert.ok(Math.abs(reac({ hero: 'homuncle', rank: 3 }) - reac({ hero: 'fanaler' }) - Q.reac[3]) < 1e-9);
  // Els de prop queden marcats amb l'element nou, i el canvi següent ja els fa reaccionar
  const e = ninot(s, s.hero.x + 30, s.hero.y);
  const ev = mira(s, Q.cd * 2 + 0.2);
  assert.ok(e.hp < 1e6 && ev.some((v) => v.t === 'reaccio'));
});

test('l’Eixam, el Cérvol: caminant se li encenen llumetes, fins al màxim; en aturar-se en vola cada una cap a un de diferent', () => {
  const Q = ED.TRETS.cervol.q;
  const s = nit({ hero: 'cervol' });
  mira(s, 1);
  assert.equal(s.tret.n, 0, 'quiet, no se n’encén cap');
  mira(s, Q.cada * 2.5, { x: 1, y: 0 });
  assert.equal(s.tret.n, 2);
  mira(s, 6, { x: 1, y: 0 });
  assert.equal(s.tret.n, Q.n[0]);
  mira(s, 0.5);
  assert.equal(s.tret.n, Q.n[0], 'sense ningú a prop, se les guarda');
  const L = [0, 1, 2, 3, 4].map((i) => ninot(s, s.hero.x + 90 + 12 * i, s.hero.y - 40 + 20 * i));
  mira(s, 0.1, { x: 1, y: 0 });
  assert.ok(mira(s, 0.1).some((e) => e.t === 'llumetes') && s.tret.n === 0 && s.tret.L.length === Q.n[0]);
  mira(s, 2.6);
  assert.equal(s.tret.L.length, 0);
  assert.ok(L.filter((e) => e.hp < 1e6).length >= 4, L.map((e) => 1e6 - e.hp).join());
});

test('l’Eixam, el Comte Arnau: el cavall passa per on n’hi ha més, pica cada un un sol cop i hi deixa flames; amb un cap final, ve tot sol', () => {
  const Q = ED.TRETS.arnau.q;
  const s = nit({ hero: 'arnau' });
  const fila = [-60, -30, 0, 30, 60].map((x) => ninot(s, x, 90));
  const sol = ninot(s, 20, -90);
  Object.assign(s.tret, { n: Q.cada[0] - 1, t: 99 });
  assert.ok(!mira(s, 0.2).some((e) => e.t === 'cavall'));
  EIX.fereix(s, gent(s, 'rata', 300, 300, { hp: 1 }), 50, { by: 'prova' });
  assert.ok(mira(s, 0.1).some((e) => e.t === 'cavall') && s.tret.L[0].y === 90 && s.tret.n === 0);
  s.pools.length = 0;
  const cops = [];
  for (let i = 0; i < 90; i++) {
    mira(s, 1 / 60);
    s.pools.length = 0; // només el que fa el cavall, sense les flames
    cops.push(fila[2].hp);
  }
  assert.equal(new Set(cops).size, 2, 'un sol cop');
  assert.ok(fila.every((e) => e.hp < 1e6) && sol.hp === 1e6 && !s.tret.L.length);
  // Amb un cap final, ve cada pocs segons encara que no en caigui cap
  const t = nit({ hero: 'arnau' });
  t.boss = gent(t, 'banyut', 60, 40, { hp: 1e6, maxHp: 1e6, stun: 1e9, cd: 1e9 });
  const n = mira(t, Q.cap * 2 + 0.5).filter((e) => e.t === 'cavall').length;
  assert.equal(n, 2);
});

test('l’Eixam, la Mercenària: cada tercer molinet, un virot al més fort que té a prop; als forts, el doble', () => {
  const Q = ED.TRETS.mercenaria.q;
  const s = nit({ hero: 'mercenaria' }, [['bossa', 1]]);
  const fuet = () => {
    mira(s, 0.1, { x: 1, y: 0 });
    s.load = 1;
    return mira(s, 0.6);
  };
  assert.ok(![...fuet(), ...fuet()].some((e) => e.t === 'virot'));
  assert.equal(s.tret.n, 2);
  const [x, y] = [s.hero.x + 7, s.hero.y];
  const cami = gent(s, 'rata', x, y - 70, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
  const top = gent(s, 'banyut', x, y - 120, { hp: 1e7, maxHp: 1e7, mass: 1e6, stun: 1e9, cd: 1e9 });
  const altre = ninot(s, x + 130, y);
  s.by.tret = 0;
  const ev = fuet().concat(mira(s, 0.5));
  const v = ev.filter((e) => e.t === 'virot');
  assert.ok(v.length === 1 && Math.abs(v[0].an + Math.PI / 2) < 0.1 && s.tret.n === 0, 'va cap al més fort');
  assert.ok(Math.abs((1e6 - cami.hp) / Q.dmg[0] / EIX.creix(s) - 1) < 0.02 && Math.abs((1e7 - top.hp) / Q.dmg[0] / Q.forts / EIX.creix(s) - 1) < 0.02, `${1e6 - cami.hp} i ${1e7 - top.hp}`);
  assert.equal(altre.hp, 1e6);
});

test('l’Eixam, el Monjo negre: quiet, el cercle d’espelmes creix i fa mal cada mig segon; en caminar, s’apaga', () => {
  const Q = ED.TRETS.frare.q;
  const s = nit({ hero: 'frare' });
  const prop = ninot(s, 18, 0);
  const lluny = ninot(s, 44, 0);
  mira(s, 0.72);
  assert.ok(prop.hp < 1e6 && lluny.hp === 1e6, 'al principi no hi arriba');
  mira(s, 1.4);
  assert.ok(lluny.hp < 1e6 && Math.abs(EIX.tretApunt(s) - 1) < 1e-9);
  assert.ok(Math.abs(s.tret.L[0].r - Q.r[0] * s.st.area) < 1e-6);
  const abans = 1e6 - lluny.hp;
  mira(s, Q.cada * 5);
  assert.ok(Math.abs(1e6 - lluny.hp - abans - 5 * Q.dmg[0]) < Q.dmg[0] * 1.2, `${1e6 - lluny.hp - abans}`);
  // Cada cop frena un moment qui toca
  const r = gent(s, 'rata', 30, 10, { hp: 1e6, maxHp: 1e6 });
  let slow = 0;
  for (let i = 0; i < 30; i++) mira(s, 0.02), (slow = Math.max(slow, r.slow));
  assert.ok(slow > 0, `${slow}`);
  mira(s, Q.para + 0.1, { x: 0, y: -1 });
  assert.equal(EIX.tretApunt(s), 0);
});

test('l’Eixam, l’Home llop: cada tants enemics surt la lluna plena; mentre dura corre més i esgarrapa els del voltant', () => {
  const Q = ED.TRETS.llop.q;
  const s = nit({ hero: 'llop' });
  const mata = () => EIX.fereix(s, gent(s, 'rata', 200, 0, { hp: 1 }), 50, { by: 'prova' });
  const prop = ninot(s, 34, 0);
  const lluny = ninot(s, 110, 0);
  for (let i = 1; i < Q.cada; i++) mata();
  assert.ok(!mira(s, 0.5).some((e) => e.t === 'lluna_plena') && prop.hp === 1e6 && !(s.tret.t > 0));
  mata();
  assert.ok(Math.abs(s.tret.t - Q.dura[0]) < 0.05 && s.tret.n === 0);
  const n = mira(s, Q.dura[0]).filter((e) => e.t === 'urpada').length;
  assert.ok(Math.abs(n - Q.dura[0] / Q.cop) <= 1.5, `${n} urpades`);
  assert.ok(prop.hp < 1e6 && lluny.hp === 1e6 && s.tret.t < 0.05);
  const [a, b] = [nit({ hero: 'llop' }), nit({ hero: 'llop' })];
  a.tret.t = 4;
  for (const u of [a, b]) mira(u, 2, { x: 1, y: 0 });
  assert.ok(Math.abs(a.hero.x / b.hero.x - Q.corre) < 0.03, `${a.hero.x / b.hero.x}`);
});

test('l’Eixam, el Nigromant: la fossa s’obre sota la colla, agafa els petits, frena els forts i torna mig cor cada tants morts', () => {
  const Q = ED.TRETS.nigromant.q;
  const s = nit({ hero: 'nigromant', hp: 999 });
  const L = [0, 1, 2, 3].map((i) => gent(s, 'rata', 70 + 8 * i, -10 + 6 * i, { hp: 1e6, maxHp: 1e6, mass: 3 }));
  const fort = gent(s, 'banyut', 82, 8, { hp: 1e6, maxHp: 1e6, cd: 1e9, mass: 1e6 });
  const fora = ninot(s, -90, 0);
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.1).some((e) => e.t === 'fossa') && s.tret.L.length === 1);
  const f = s.tret.L[0];
  assert.ok(f.x > 60, 'on n’hi ha més');
  mira(s, Q.obre + 0.1);
  assert.ok(L.every((e) => e.stun > 0 && e.hp < 1e6) && !(fort.stun > 0) && fort.slow > 0 && fort.hp < 1e6 && fora.hp === 1e6);
  // Els que hi moren compten; els de fora, no
  s.hero.hp = 1;
  for (let i = 0; i < Q.anima; i++) {
    EIX.fereix(s, gent(s, 'rata', -150, 0, { hp: 1 }), 50, { by: 'prova' });
    assert.equal(s.hero.hp, 1);
  }
  for (let i = 0; i < Q.anima; i++) EIX.fereix(s, gent(s, 'rata', f.x, f.y, { hp: 1 }), 50, { by: 'prova' });
  assert.equal(s.hero.hp, 2);
  mira(s, Q.dura);
  assert.ok(!s.tret.L.length, 'es tanca');
  // Sense ningú a prop, espera
  const t = nit({ hero: 'nigromant' });
  t.tret.t = Q.cd;
  assert.ok(!mira(t, 1).some((e) => e.t === 'fossa'));
});

test('l’Eixam, el Botxí: la destral cau sobre el més fort, el mata si està prou tocat i llavors torna a caure de seguida', () => {
  const Q = ED.TRETS.botxi.q;
  const s = nit({ hero: 'botxi', hp: 999 });
  const petit = ninot(s, -80, 0, { hp: 500, maxHp: 500 });
  const gros = ninot(s, 75, 0);
  const costat = ninot(s, 75 + Q.r - 4, 0, { hp: 9e5, maxHp: 9e5 });
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.1).some((e) => e.t === 'sentencia'));
  assert.equal(s.tret.L[0].id, gros.id);
  assert.equal(gros.hp, 1e6, 'encara no ha caigut');
  const ev = mira(s, Q.baixa).filter((e) => e.t === 'destral');
  assert.ok(ev.length === 1 && !ev[0].mort && gros.hp < 1e6 && costat.hp < 9e5 && petit.hp === 500);
  assert.ok(1e6 - gros.hp > (9e5 - costat.hp) * 1.5, 'als del costat, menys');
  // Amb menys d'un terç, cau; i la següent ve de seguida
  const t = nit({ hero: 'botxi', hp: 999 });
  const a = ninot(t, 60, 0, { hp: 3e5 });
  ninot(t, -60, 0, { hp: 1e5, maxHp: 1e5 });
  t.tret.t = Q.cd;
  const e1 = mira(t, Q.baixa + 0.1);
  assert.ok(a.dead && e1.some((e) => e.t === 'destral' && e.mort));
  assert.ok(mira(t, Q.aviat + 0.1).some((e) => e.t === 'sentencia'));
  // Al cap final no el remata, però hi va primer
  const u = nit({ hero: 'botxi', hp: 999 });
  ninot(u, 30, 0);
  const cap = ninot(u, 60, 0, { hp: 1e5, boss: true });
  u.tret.t = Q.cd;
  mira(u, Q.baixa + 0.1);
  assert.ok(!cap.dead && cap.hp < 1e5);
});

test('l’Eixam, l’Ocellaire: l’ocell es posa damunt del més fort, que rep més mal de tot, i quan cau deixa un regal', () => {
  const Q = ED.TRETS.ocellaire.q;
  const s = nit({ hero: 'ocellaire' });
  const feble = gent(s, 'rata', 30, 0, { hp: 500, maxHp: 500, mass: 1e6, stun: 1e9 });
  const fort = gent(s, 'rata', 90, 0, { hp: 5000, maxHp: 5000, mass: 1e6, stun: 1e9 });
  const ev = mira(s, 1);
  assert.ok(ev.some((e) => e.t === 'posat') && s.tret.L[0].to === fort.id && s.tret.L[0].posat && feble.hp === 500);
  const cop = (e) => {
    const h0 = e.hp;
    EIX.fereix(s, e, 100, { by: 'prova' });
    return h0 - e.hp;
  };
  const [a, b] = [cop(fort), cop(feble)];
  assert.ok(Math.abs(a / b - 1 - Q.mes[0]) < 0.02, `${a} i ${b}`);
  const [or, cuques] = [s.gold, s.gems.length];
  EIX.fereix(s, fort, 1e6, { by: 'prova' });
  assert.ok(s.events.some((e) => e.t === 'presal') && s.gems.length > cuques && s.gold >= or, `${s.gems.length} i ${cuques}`);
  mira(s, 1);
  assert.equal(s.tret.L[0].to, feble.id, 'i va pel següent');
  // El cap final, abans que ningú
  s.boss = gent(s, 'banyut', -60, 0, { hp: 1e5, maxHp: 1e6, stun: 1e9, cd: 1e9, boss: true });
  mira(s, Q.canvi + 1);
  assert.equal(s.tret.L[0].to, s.boss.id);
});

test('l’Eixam, la Gàrgola: quieta i encerclada es torna de pedra, no li fan mal i en despertar escup l’aigua', () => {
  const Q = ED.TRETS.gargola.q;
  const s = nit({ hero: 'gargola' });
  // Sense ningú a prop, o caminant, no s'hi torna
  s.tret.t = Q.cd;
  mira(s, 0.6);
  assert.ok(!s.tret.pedra);
  const L = [0, 1, 2, 3].map((i) => ninot(s, 34 * Math.cos(i * 1.5), 34 * Math.sin(i * 1.5)));
  const lluny = ninot(s, Q.r + 40, 0);
  mira(s, 0.5, { x: 0.02, y: 1 });
  assert.ok(!s.tret.pedra, 'caminant, no');
  Object.assign(s.hero, { x: 0, y: 0 });
  const ev = mira(s, Q.para + 0.1);
  assert.ok(ev.some((e) => e.t === 'pedra') && s.tret.pedra);
  // Un enemic que la toca no li treu cap cor, i l'aigua encara no ha sortit
  const v = s.hero.hp;
  const r = gent(s, 'rata', 4, 0, { hp: 1e6, maxHp: 1e6 });
  mira(s, 0.8);
  assert.ok(s.tret.pedra && s.hero.hp === v && L.every((e) => e.hp === 1e6));
  r.dead = true;
  const ev2 = mira(s, Q.dura);
  assert.equal(ev2.filter((e) => e.t === 'doll').length, 1);
  assert.equal(ev2.find((e) => e.t === 'doll').ple, 1);
  assert.ok(!s.tret.pedra && L.every((e) => e.hp < 1e6 && e.slow > 0) && lluny.hp === 1e6);
  // Si se'n desfà de seguida, en surt menys; i fins que no passa el temps, no hi torna
  const ple = 1e6 - L[0].hp;
  const t = nit({ hero: 'gargola' });
  const e = ninot(t, 34, 0);
  t.tret.t = Q.cd;
  mira(t, Q.para + 0.1);
  assert.ok(t.tret.pedra);
  mira(t, 0.05, { x: 0, y: 1 });
  assert.ok(!t.tret.pedra && 1e6 - e.hp > 0 && 1e6 - e.hp < ple * 0.7);
  mira(t, Q.cd * 0.6);
  assert.ok(!t.tret.pedra);
});

test('l’Eixam, l’Astròloga: els planetes piquen qui toquen, i quan s’alineen cauen tants estels com diu', () => {
  const Q = ED.TRETS.astrologa.q;
  for (let r = 0; r < 4; r++) {
    const s = nit({ hero: 'astrologa', rank: r });
    mira(s, 0.1);
    assert.equal(s.tret.L.length, Q.n[r]);
  }
  const s = nit({ hero: 'astrologa' });
  // Al volt de l'heroi, cada planeta al seu pas: a l'alineació hi són tots a la mateixa banda
  s.tret.t = Q.cd - 0.02;
  mira(s, 1 / 60);
  assert.ok(s.tret.L.every((p) => Math.abs(p.x - s.hero.x) < 3 && p.y < s.hero.y - 15), JSON.stringify(s.tret.L));
  const prop = ninot(s, 24, 0);
  const lluny = ninot(s, 95, 60);
  s.tret.t = 1;
  mira(s, 4);
  assert.ok(prop.hp < 1e6 && lluny.hp === 1e6);
  s.tret.t = Q.cd - 0.05;
  const ev = mira(s, Q.estels[0] * Q.cada + Q.cau + 0.5);
  assert.ok(ev.some((e) => e.t === 'alinea') && ev.filter((e) => e.t === 'esclat' && e.k === 'estel').length === Q.estels[0]);
  assert.ok(lluny.hp < 1e6 && !s.tret.focs.length);
});

// El que treu un mateix cop a un enemic
const copDe = (s, e, n = 100) => {
  const h0 = e.hp;
  EIX.fereix(s, e, n, { by: 'prova' });
  return h0 - e.hp;
};

test('l’Eixam, la Bruixa: els petits es tornen gripaus: ni toquen ni persegueixen i reben el doble; els forts, no s’hi tornen', () => {
  const Q = ED.TRETS.bruixa.q;
  const s = nit({ hero: 'bruixa' });
  const L = [0, 1, 2].map((i) => gent(s, 'rata', 70, -10 + 10 * i, { hp: 1e6, maxHp: 1e6 }));
  const fort = gent(s, 'banyut', 84, 0, { hp: 1e6, maxHp: 1e6, cd: 1e9, stun: 1e9 });
  const net = copDe(s, L[0]);
  const netFort = copDe(s, fort);
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.1).some((e) => e.t === 'ampolla') && !L[0].grip);
  const ev = mira(s, Q.vol + 0.05);
  assert.equal(ev.filter((e) => e.t === 'gripau').length, 3);
  assert.ok(ev.some((e) => e.t === 'pocio') && L.every((e) => e.hp < 1e6 && e.grip > s.t) && fort.grip > s.t);
  assert.ok(Math.abs(copDe(s, L[0]) / net - 1 - Q.mes) < 0.02 && Math.abs(copDe(s, fort) / netFort - 1 - Q.fort) < 0.02);
  // Enganxats a l'heroi, no li fan res
  const cors = s.hero.hp;
  for (let i = 0; i < 10; i++) {
    for (const e of L) Object.assign(e, { x: s.hero.x, y: s.hero.y });
    s.hero.inv = 0;
    mira(s, 0.05);
  }
  assert.equal(s.hero.hp, cors);
  // I quan s'acaba, tornen a ser el que eren
  for (const e of L) Object.assign(e, { x: s.hero.x + 4, y: s.hero.y, grip: s.t - 1 });
  s.tret.t = 0;
  mira(s, 0.5);
  assert.ok(s.hero.hp < cors);
  // N'hi caben uns quants, no tots
  const t = nit({ hero: 'bruixa' });
  for (let i = 0; i < Q.n[0] + 6; i++) ninot(t, 70 + 2 * i, 0, { mass: 3 });
  t.tret.t = Q.cd;
  assert.equal(mira(t, Q.vol + 0.1).filter((e) => e.t === 'gripau').length, Q.n[0]);
});

test('l’Eixam, el Titellaire: els que cauen s’aixequen, lluiten pel seu compte i al cap d’una estona cauen', () => {
  const Q = ED.TRETS.titellaire.q;
  for (let r = 0; r < 4; r += 3) {
    const s = nit({ hero: 'titellaire', rank: r });
    for (let i = 0; i < Q.cada * 9; i++) EIX.fereix(s, gent(s, 'rata', 40, 0, { hp: 1 }), 50, { by: 'prova' });
    assert.equal(s.tret.L.length, Q.max[r], 'no en porta més dels que diu');
  }
  const s = nit({ hero: 'titellaire' });
  for (let i = 0; i < Q.cada; i++) EIX.fereix(s, gent(s, 'rata', 30, 0, { hp: 1 }), 50, { by: 'prova' });
  assert.ok(s.tret.L.length === 1 && s.events.some((e) => e.t === 'aixeca'));
  const e = ninot(s, 90, 10);
  const lluny = ninot(s, 0, -230);
  const ev = mira(s, 3);
  assert.ok(ev.filter((v) => v.t === 'titella').length >= 2 && e.hp < 1e6 && lluny.hp === 1e6 && Math.hypot(s.tret.L[0].x - e.x, s.tret.L[0].y - e.y) < 24);
  assert.ok(mira(s, Q.viu - 2.9).some((v) => v.t === 'cau'));
  // Si no en cau cap, en treu un de la caixa: al far hi ha un sol enemic
  const t = nit({ hero: 'titellaire' });
  ninot(t, 60, 0);
  assert.ok(!mira(t, Q.sols - 0.2).some((v) => v.t === 'aixeca') && mira(t, 0.4).some((v) => v.t === 'aixeca'));
});

test('l’Eixam, el Metge de la pesta: empesta els més propers i, quan en mor un, la pesta salta als del costat', () => {
  const Q = ED.TRETS.metge.q;
  const s = nit({ hero: 'metge', hp: 999 });
  const L = [40, 50, 60, 70, 80].map((x) => ninot(s, x, 0));
  const lluny = ninot(s, 100 + Q.passa, 0);
  s.tret.t = Q.cd;
  const ev = mira(s, 0.1);
  assert.equal(ev.find((e) => e.t === 'empesta').L.length, Q.n);
  assert.ok(L.slice(0, 4).every((e) => e.pesta > s.t) && !L[4].pesta);
  mira(s, 1.2);
  assert.ok(L.slice(0, 4).every((e) => e.hp < 1e6 && e.slow > 0) && L[4].hp === 1e6);
  // En mor un: la té el que encara era net i és a prop; el de lluny, no
  s.events.length = 0;
  EIX.fereix(s, L[3], 2e6, { by: 'prova' });
  assert.ok(s.events.some((e) => e.t === 'salta_pesta') && L[4].pesta > s.t && !lluny.pesta);
  // Un de net que mor no encomana res
  s.events.length = 0;
  EIX.fereix(s, lluny, 2e6, { by: 'prova' });
  assert.ok(!s.events.some((e) => e.t === 'salta_pesta'));
  // Se'ls passa, i mai no n'hi ha més del compte
  s.tret.t = 0;
  mira(s, Q.dura - 1.3);
  const net = L[0].hp;
  s.tret.t = 0;
  mira(s, 1.5);
  assert.equal(L[0].hp, net);
  const t = nit({ hero: 'metge', hp: 999 });
  for (let i = 0; i < 60; i++) ninot(t, 40 + (i % 10) * 3, -20 + Math.floor(i / 10) * 6);
  for (let i = 0; i < 40; i++) {
    t.tret.t = Q.cd;
    mira(t, 0.05);
  }
  assert.ok(t.foes.filter((e) => e.pesta > t.t).length <= Q.max + Q.n);
});

test('l’Eixam, el Rei d’ossos: tres anells de puntes, un cop a cada un, que els claven i els fan pagar tribut', () => {
  const Q = ED.TRETS.rei.q;
  const s = nit({ hero: 'rei', hp: 999 });
  EIX.posaHora(s, ED.VIATGE.dura * 0.9); // que cada mort valgui una moneda sencera
  const L = [0, 1, 2].map((i) => gent(s, 'rata', (Q.r + i * Q.salt) * Math.cos(i), (Q.r + i * Q.salt) * Math.sin(i), { hp: 1e6, maxHp: 1e6, mass: 1e6 }));
  const fora = ninot(s, Q.r + 2 * Q.salt + Q.ample + 30, 0);
  s.tret.t = Q.cd;
  const ev = mira(s, Q.baixa + Q.cada * 2 + 0.1);
  assert.equal(ev.filter((e) => e.t === 'decret').length, 1);
  assert.deepEqual(ev.filter((e) => e.t === 'puntes').map((e) => e.k), [0, 1, 2], 'de dins cap enfora');
  const mal = L.map((e) => 1e6 - e.hp);
  assert.ok(mal.every((x) => x > 0) && fora.hp === 1e6);
  assert.ok(Math.max(...mal) < Math.min(...mal) * 2.2, 'un sol cop a cada un');
  assert.ok(L.every((e) => e.stun > 0 && e.clavat > s.t), 'clavats');
  // El que hi mor paga; el que mor després, no
  const or0 = s.gold;
  EIX.fereix(s, L[0], 2e6, { by: 'prova' });
  const amb = s.gold - or0;
  mira(s, Q.clava + 0.3);
  const or1 = s.gold;
  EIX.fereix(s, L[1], 2e6, { by: 'prova' });
  assert.ok(amb >= s.gold - or1 + Q.or, `${amb} i ${s.gold - or1}`);
  assert.equal(s.tret.L.length, 0, 'les puntes tornen a terra');
  // Sense ningú a prop, espera
  const t = nit({ hero: 'rei' });
  t.tret.t = Q.cd;
  assert.ok(!mira(t, 1).some((e) => e.t === 'decret'));
});

test('l’Eixam, l’Hivernera: els de prop es glacen, el primer cop els trenca i el gel es trenca en cadena', () => {
  const Q = ED.TRETS.hivernera.q;
  const s = nit({ hero: 'hivernera' });
  const L = [0, 1, 2].map((i) => gent(s, 'rata', 30 + 8 * i, -12 + 12 * i, { hp: 1e6, maxHp: 1e6, mass: 1e6, spd: 0 }));
  const fora = ninot(s, 150, 0);
  assert.ok(!mira(s, Q.temps * 0.8).some((e) => e.t === 'gebre'));
  mira(s, Q.temps * 0.2 + Q.cada * 3 + 0.2);
  assert.ok(L.every((e) => e.gebre && e.gel > s.t) && !fora.gebre && L.every((e) => e.hp === 1e6));
  EIX.fereix(s, L[0], 10, { by: 'prova' });
  assert.ok(!L[0].gebre && s.tret.focs.length === 1);
  const ev = mira(s, Q.cadena * 3 + 0.05).filter((e) => e.t === 'esclat' && e.k === 'gebre');
  assert.equal(ev.length, 3, 'un trenca l’altre');
  assert.ok(L.every((e) => e.hp < 1e6 && !e.gebre) && fora.hp === 1e6);
  // El cap final no es glaça: s'esquerda
  const t = nit({ hero: 'hivernera' });
  t.boss = gent(t, 'banyut', 30, 0, { hp: 1e6, maxHp: 1e6, stun: 1e9, cd: 1e9, boss: true });
  const ev2 = mira(t, Q.cap + 0.4);
  assert.ok(!ev2.some((e) => e.t === 'gebre') && ev2.some((e) => e.t === 'esclat' && e.k === 'gebre') && t.boss.hp < 1e6);
});

test('l’Eixam, la Dalla: la volta remata els que ja estan ferits, i les ànimes que recull li donen mal fins al seu límit', () => {
  const Q = ED.TRETS.dalla.q;
  const s = nit({ hero: 'dalla' });
  const ferits = [[40, 0], [0, 40], [-40, 0]].map(([x, y]) => gent(s, 'rata', x, y, { hp: 4000, maxHp: 1e4, mass: 1e6, stun: 1e9 }));
  const sencer = ninot(s, 20, -40);
  const fort = gent(s, 'banyut', -30, -30, { hp: 3000, maxHp: 1e4, stun: 1e9, cd: 1e9 });
  const fora = ninot(s, 160, 0);
  const net = copDe(s, fora);
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.05).some((e) => e.t === 'sega'));
  mira(s, Q.volta + 0.1);
  assert.ok(ferits.every((e) => e.dead) && !sencer.dead && sencer.hp < 1e6 && !fort.dead && fort.hp < 3000 && fora.hp > 1e6 - net - 1);
  mira(s, 2);
  assert.ok(s.tret.n === 3 && !s.tret.L.length, `${s.tret.n}`);
  assert.ok(Math.abs(copDe(s, fora) / net - 1 - 3 * Q.anima) < 1e-3);
  s.tret.n = Q.max[0] - 1;
  for (let i = 0; i < 4; i++) gent(s, 'rata', 30, 10 * i, { hp: 100, maxHp: 1e4, mass: 1e6, stun: 1e9 });
  s.tret.t = Q.cd;
  mira(s, 3);
  assert.equal(s.tret.n, Q.max[0]);
});

test('l’Eixam, l’Ofegat: els tentacles surten sota els més junts, els claven i estrenyen', () => {
  const Q = ED.TRETS.ofegat.q;
  const s = nit({ hero: 'ofegat' });
  const A = [[60, 0], [70, 8], [64, -9]].map(([x, y]) => gent(s, 'rata', x, y, { hp: 1e6, maxHp: 1e6, stun: 1e9, cd: 1e9 }));
  const B = [[-60, 30], [-66, 40]].map(([x, y]) => gent(s, 'rata', x, y, { hp: 1e6, maxHp: 1e6, stun: 1e9, cd: 1e9 }));
  const sol = ninot(s, 0, 90);
  const quart = ninot(s, 20, -90);
  const cap = gent(s, 'banyut', 62, 20, { hp: 1e6, maxHp: 1e6, stun: 0, cd: 1e9, spd: 0 });
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.05).some((e) => e.t === 'aigua' && e.n === Q.n[0]));
  assert.ok([...A, ...B].every((e) => e.hp === 1e6), 'abans de sortir no fan mal');
  // Mai dos al mateix lloc, i el primer, on n'hi ha més
  const L = s.tret.L.map((c) => [c.x, c.y]);
  assert.ok(Math.hypot(L[0][0] - 62, L[0][1] - 4) < 20, `${L[0]}`);
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(L[i][0] - L[j][0], L[i][1] - L[j][1]) >= Q.lluny);
  const ev = mira(s, Q.obre + Q.puja + 0.2);
  assert.equal(ev.filter((e) => e.t === 'tentacle').length, Q.n[0]);
  const cop = 1e6 - A[0].hp;
  assert.ok(cop > 0 && A.every((e) => e.clavat > s.t) && !(cap.clavat > s.t) && cap.hp < 1e6);
  assert.ok(sol.hp === 1e6 || quart.hp === 1e6, 'amb tres tentacles no arriben a tot arreu');
  const ev2 = mira(s, Q.agafa + 0.2);
  assert.equal(ev2.filter((e) => e.t === 'esclat' && e.k === 'tentacle').length, Q.n[0]);
  assert.ok(1e6 - A[0].hp > cop * (1 + Q.estreny) * 0.9);
  mira(s, 0.6);
  assert.equal(s.tret.L.length, 0);
});

test('l’Eixam, la Filadora: lliga els de prop, els arrossega a la teranyina i l’agulla els travessa tots', () => {
  const Q = ED.TRETS.filadora.q;
  const s = nit({ hero: 'filadora' });
  const L = [[80, 0], [96, 20], [70, 34], [90, -26], [60, -40]].map(([x, y]) => gent(s, 'rata', x, y, { hp: 1e6, maxHp: 1e6 }));
  const lluny = ninot(s, -170, 0);
  const cap = gent(s, 'banyut', 100, 40, { hp: 1e6, maxHp: 1e6, cd: 1e9 });
  s.tret.t = Q.cd;
  assert.ok(mira(s, 0.05).some((e) => e.t === 'teranyina'));
  const w = s.tret.L[0];
  assert.ok(Math.hypot(w.x - s.hero.x, w.y - s.hero.y) <= Q.on + 1e-6 && !w.fils.includes(lluny.id) && w.fils.length === 6);
  assert.ok(mira(s, Q.llanca + Q.tira + 0.03).some((e) => e.t === 'agulla' && e.n === 6));
  assert.ok(L.every((e) => Math.hypot(e.x - w.x, e.y - w.y) < w.r && e.hp < 1e6 && e.clavat > s.t), 'no hi són tots');
  assert.ok(cap.hp < 1e6 && Math.hypot(cap.x - w.x, cap.y - w.y) > 12 && lluny.hp === 1e6, 'als forts els fa mal, però no els arrossega');
  mira(s, Q.clava + 0.1);
  assert.equal(s.tret.L.length, 0);
  // No en lliga més dels que toca
  const u = nit({ hero: 'filadora' });
  for (let i = 0; i < 20; i++) ninot(u, 60 + (i % 5) * 9, -20 + Math.floor(i / 5) * 9);
  u.tret.t = Q.cd;
  mira(u, 0.05);
  assert.equal(u.tret.L[0].fils.length, Q.n[0]);
});

test('l’Eixam: totes les millores permanents hi compten', () => {
  const res = JSON.stringify(HL.alEixam('fanaler', 1, META.metaOf(META.newSave())));
  for (const u of META.UPGRADES) assert.notEqual(JSON.stringify(HL.alEixam('fanaler', 1, META.metaOf({ ...META.newSave(), mil: { [u.id]: 1 } }))), res, u.id);
});

test('l’Eixam, els trets: el que es porta de fora també hi compta, i la nit es desa i es reprèn amb el tret tal com era', () => {
  // Amb què hi entra cada heroi
  assert.deepEqual(HL.alEixam('fanaler'), { hero: 'fanaler', hp: 6, power: 1, rank: 0, equip: null, crit: 0.03, inici: 1, casa: { spd: 0, cad: 0, xp: 0, critmes: 0, regen: 0 } });
  const ple = { ...HL.alEixam('cremallot', 10, { hp: 4, dmg: 0.2, spd: 0.05 }), revives: 1, gold: 30, discount: 0.2, luck: 3, gift: 1 };
  assert.deepEqual([ple.hp, ple.rank, ple.casa.spd], [12, 3, 0.05]);
  assert.ok(Math.abs(ple.power - 1.36 * 1.2) < 1e-9);
  // Monedes de sortida, i canviar targetes més barat
  const s = EIX.create({ ...ple, seed: 4 });
  assert.equal(s.gold, 30);
  assert.deepEqual([EIX.preuCanvi(s), EIX.preuCanvi(EIX.create({ seed: 4 }))], [7, 8]);
  assert.deepEqual([TRO.preu(s), TRO.preu(EIX.create({ seed: 4 }))], [11, 14], 'i els cofres del camp també');
  // Un talismà de casa, sempre el mateix per a la mateixa nit
  assert.equal(s.slots.length, 2);
  assert.ok(ED.ARTEFACTES[s.slots[1].ids[0]].tal && s.slots[1].lvl === 1);
  assert.equal(EIX.create({ ...ple, seed: 4 }).slots[1].ids[0], s.slots[1].ids[0]);
  assert.ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => EIX.create({ ...ple, seed }).slots[1].ids[0])).size > 2);
  // Amb sort, el que lliga amb el que es porta surt més sovint
  const surt = (luck) => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const u = EIX.create({ seed, hero: 'fanaler', luck });
      for (let i = 0; i < 5; i++) if (EIX.offers(u).some((o) => o.id === 'espurna')) n++;
    }
    return n;
  };
  assert.ok(surt(3) > surt(0) * 1.15, `${surt(3)} i ${surt(0)}`);
  // Desar i reprendre: l'armadura plantada, la metxa a mig cremar i la carta en vol
  for (const [hero, prepara] of [
    ['escuder', (u) => (gent(u, 'rata', u.hero.x, u.hero.y, { hp: 1e6, maxHp: 1e6, mass: 1e6 }), mira(u, 0.3, { x: 1, y: 0 }))],
    ['cremallot', (u) => (mira(u, 2, { x: 1, y: 0 }), mira(u, 0.1))],
    ['carter', (u) => (ninot(u, 90, 0), mira(u, 0.3))],
    ['arna', (u) => (mira(u, 0.4), mira(u, 0.1, { x: 1, y: 0 }))],
    ['errant', (u) => (ninot(u, 60, 0), (u.tret.t = 9), mira(u, 0.2, { x: 1, y: 0 }))],
    ['soldat', (u) => (gent(u, 'rata', u.hero.x, u.hero.y, { hp: 1e6, maxHp: 1e6, mass: 1e6 }), mira(u, 0.3))],
    ['lladre', (u) => (u.tret.L.push({ x: 60, y: 0, t: 1 }), mira(u, 0.3))],
    ['abellaire', (u) => (ninot(u, 50, 0), mira(u, 0.4))],
    ['homuncle', (u) => mira(u, 7)],
    ['cervol', (u) => (ninot(u, 200, 0), mira(u, 3, { x: 1, y: 0 }), mira(u, 0.2))],
    ['arnau', (u) => (ninot(u, 50, 40), Object.assign(u.tret, { n: 99, t: 99 }), mira(u, 0.3))],
    ['mercenaria', (u) => (ninot(u, 60, 0), (u.tret.n = 2), (u.load = 1), mira(u, 0.2))],
    ['frare', (u) => (ninot(u, 40, 0), mira(u, 1))],
    ['llop', (u) => (ninot(u, 30, 0), (u.tret.n = 29), EIX.fereix(u, gent(u, 'rata', 90, 0, { hp: 1 }), 50, { by: 'prova' }), mira(u, 0.5))],
    ['nigromant', (u) => ([0, 1, 2].forEach((i) => ninot(u, 60, 20 * i)), (u.tret.t = 9), mira(u, 0.7))],
    ['botxi', (u) => (ninot(u, 60, 0), (u.tret.t = 9), mira(u, 0.2))],
    ['ocellaire', (u) => (ninot(u, 60, 0), mira(u, 0.9))],
    ['gargola', (u) => (ninot(u, 40, 0), (u.tret.t = 9), mira(u, 0.8))],
    ['astrologa', (u) => (ninot(u, 40, 0), (u.tret.t = 8.9), mira(u, 0.4))],
    ['bruixa', (u) => (gent(u, 'rata', 60, 0, { hp: 1e6, maxHp: 1e6 }), (u.tret.t = 9), mira(u, 0.7))],
    ['titellaire', (u) => (ninot(u, 60, 0), (u.tret.t = 9), mira(u, 0.9))],
    ['metge', (u) => (ninot(u, 60, 0), (u.tret.t = 9), mira(u, 0.7))],
    ['rei', (u) => (ninot(u, 40, 0), (u.tret.t = 9), mira(u, 0.2))],
    ['hivernera', (u) => (ninot(u, 40, 0), ninot(u, 30, 20), mira(u, 1.6))],
    ['dalla', (u) => (ninot(u, 40, 0), ninot(u, 0, 40, { hp: 10 }), (u.tret.t = 9), mira(u, 0.3))],
    ['ofegat', (u) => (ninot(u, 60, 0), ninot(u, -50, 20), (u.tret.t = 9), mira(u, 0.7))],
    ['filadora', (u) => (gent(u, 'rata', 60, 0, { hp: 1e6, maxHp: 1e6 }), ninot(u, 40, 30), (u.tret.t = 9), mira(u, 0.4))],
  ]) {
    const u = EIX.create({ seed: 8, hero, rank: 2, hp: 999 });
    prepara(u);
    const v = EIX.repren(EIX.desa(u));
    assert.deepEqual(v.tret, JSON.parse(JSON.stringify(u.tret)), hero);
    assert.equal(v.pace, u.pace);
    const a = mira(u, 2, { x: 0.3, y: 1 });
    const b = mira(v, 2, { x: 0.3, y: 1 });
    assert.deepEqual(b.filter((e) => ['esclat', 'armadura', 'carta', 'aleteig'].includes(e.t)), a.filter((e) => ['esclat', 'armadura', 'carta', 'aleteig'].includes(e.t)), hero);
    assert.deepEqual([v.hero.x, v.hero.y, v.tret], [u.hero.x, u.hero.y, JSON.parse(JSON.stringify(u.tret))], hero);
  }
  // Una nit desada abans que hi hagués trets es reprèn amb el del seu heroi, al primer rang
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 8, hero: 'carter' })));
  delete vell.tret;
  delete vell.rebaixa;
  delete vell.sort;
  const w = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([w.tret.rang, w.tret.cd, w.rebaixa, w.sort], [0, 0, 0, 0]);
  ninot(w, 60, 0);
  assert.ok(mira(w, 0.2).some((e) => e.t === 'carta'));
});

// ---------- L'Eixam: artefactes que s'obren jugant, proeses, receptari i mercader ----------

const dur = { hp: 1e6, maxHp: 1e6, mass: 1e6, stun: 1e9 };

test('l’Eixam: els artefactes tancats no surten fins que s’obren, i la recepta marcada surt més sovint', () => {
  assert.deepEqual([...TANCATS].sort(), ['bessona', 'carambell', 'encenser', 'ninot', 'oliba', 'pou', 'rellotge', 'rusc', 'trevol']);
  const surten = (o) => {
    const n = Object.fromEntries(Object.keys(ED.ARTEFACTES).map((id) => [id, 0]));
    for (let k = 0; k < 150; k++) {
      const s = EIX.create({ seed: 100 + k, hero: 'arlequi', ...o });
      s.took = 3;
      for (let i = 0; i < 4; i++) for (const c of EIX.offers(s)) n[c.id]++;
    }
    return n;
  };
  const cap = surten({});
  assert.ok(TANCATS.every((id) => !cap[id]));
  const un = surten({ oberts: ['rusc'] });
  assert.ok(un.rusc > 10 && TANCATS.every((id) => id === 'rusc' || !un[id]), String(un.rusc));
  const tots = surten({ oberts: TANCATS });
  assert.ok(TANCATS.every((id) => tots[id] > 3), JSON.stringify(tots)); // els talismans, als primers nivells, surten poc
  const crida = surten({ oberts: TANCATS, crida: 'reina' });
  for (const id of ED.RECEPTES.reina.from) assert.ok(crida[id] > tots[id] * 1.6, `${id}: ${tots[id]} → ${crida[id]}`);
  // Tampoc no venen de regal, i una nit no es creu una recepta que no existeix
  for (let k = 0; k < 60; k++) assert.ok(!EIX.create({ seed: k, gift: 3 }).slots.some((a) => TANCATS.includes(a.ids[0])));
  const parella = surten({ oberts: TANCATS, crida: 'orbes+tro' });
  for (const id of ['orbes', 'tro']) assert.ok(parella[id] > tots[id] * 1.4, `${id}: ${tots[id]} → ${parella[id]}`);
  assert.equal(EIX.create({ crida: 'res' }).crida, null);
  // Una nit desada abans que n'hi hagués es reprèn sense cap d'obert
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 3 })));
  for (const k of ['oberts', 'crida', 'foses', 'mercat']) delete vell[k];
  const r = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([r.oberts, r.crida, r.foses, r.mercat], [[], null, 0, { n: 0, ara: null, compres: 0 }]);
  passa(r, 1, { x: 1, y: 0 });
});

test('l’Eixam: les abelles s’enganxen a qui piquen, l’òliba cau sobre el més fort i el fum creix caminant', () => {
  const s = nit({}, [['rusc', 1]]);
  const e = gent(s, 'taut', 40, 0, dur);
  passa(s, 3);
  const B = s.slots[0].bees;
  assert.ok(B.length === 3 && B.every((b) => b.to === e.id && Math.hypot(b.x - e.x, b.y - e.y) < e.r + 4));
  assert.ok(s.by.rusc > 60, String(s.by.rusc));
  // Al mateix n'hi van tres com a molt: les altres dues busquen feina
  const m = nit({}, [['rusc', 2]]);
  gent(m, 'taut', 40, 0, dur);
  gent(m, 'taut', -44, 0, dur);
  passa(m, 2);
  assert.deepEqual(m.foes.map((f) => m.slots[0].bees.filter((b) => b.to === f.id).length).sort(), [2, 3]);

  const o = nit({}, [['oliba', 1]]);
  const feble = gent(o, 'taut', 0, 60, { ...dur, hp: 50, maxHp: 50 });
  const fort = gent(o, 'taut', -75, 0, dur);
  passa(o, 4);
  assert.ok(o.events.some((v) => v.t === 'oliba') && feble.hp === 50 && fort.hp < 1e6);

  const f = nit({}, [['encenser', 1]]);
  const quiet = EIX.radiFum(f, f.slots[0]);
  passa(f, 3, { x: 1, y: 0 });
  const gran = EIX.radiFum(f, f.slots[0]);
  assert.ok(gran > quiet * 2, `${quiet} → ${gran}`);
  gent(f, 'taut', f.hero.x + gran - 3, f.hero.y, dur);
  passa(f, 0.4);
  assert.ok(f.by.encenser > 0);
  passa(f, 5);
  assert.ok(EIX.radiFum(f, f.slots[0]) < quiet * 1.2, 'quiet, es desfà');
});

test('l’Eixam, les armes que es queden al camp: la destral torna, el pou xucla, la gola crema cap on n’hi ha més, la ballesta dispara i el ninot enganya', () => {
  // La destral travessa els dos, torna a la mà i pica dos cops cada un
  const d = nit({}, [['destral', 1]]);
  const [a, b] = [gent(d, 'taut', 40, 0, dur), gent(d, 'taut', 70, 0, dur)];
  while (!d.shots.length && d.t < 3) EIX.step(d, { x: 0, y: 0 });
  assert.equal(d.shots.filter((p) => p.k === 'destral').length, 1);
  d.slots[0].cd.destral = 1e9;
  passa(d, 1.5);
  assert.deepEqual([d.shots.length, a.hp, b.hp], [0, 1e6 - 44, 1e6 - 44]);

  // El pou s'obre on n'hi ha més, mai a sobre de l'heroi; els hi porta, i al cap final no el mou
  const p = nit({ oberts: TANCATS }, [['pou', 1]]);
  const colla = Array.from({ length: 6 }, (_, i) => gent(p, 'taut', 70 + (i % 3) * 14, (i > 2 ? 1 : -1) * 14, { hp: 1e6, maxHp: 1e6, spd: 0 }));
  while (!p.ginys.length && p.t < 9) EIX.step(p, { x: 0, y: 0 });
  const [g] = p.ginys;
  assert.ok(g.k === 'pou' && Math.hypot(g.x, g.y) > 30, `${g.x} ${g.y}`);
  const lluny = (L) => L.reduce((t, e) => t + Math.hypot(e.x - g.x, e.y - g.y), 0);
  const abans = lluny(colla);
  passa(p, 1.6);
  assert.ok(lluny(colla) < abans * 0.6 && colla.every((e) => e.hp < 1e6), `${abans} → ${lluny(colla)}`);
  passa(p, 1.2);
  assert.equal(p.ginys.length, 0);

  // Els que tindrien l'heroi pel mig no els estira: li caurien a sobre. Els d'un costat, sí
  const m = nit({ oberts: TANCATS }, [['pou', 3]]);
  Array.from({ length: 6 }, (_, i) => gent(m, 'taut', 46 + (i % 3) * 6, (i > 2 ? 1 : -1) * 8, dur));
  while (!m.ginys.length && m.t < 9) EIX.step(m, { x: 0, y: 0 });
  const [forat] = m.ginys;
  const an = Math.atan2(forat.y, forat.x);
  const al = Math.hypot(forat.x, forat.y);
  const [rere, costat] = [[-20, 0], [al, 60]].map(([u, v]) => gent(m, 'taut', u * Math.cos(an) - v * Math.sin(an), u * Math.sin(an) + v * Math.cos(an), { hp: 1e6, maxHp: 1e6, stun: 1e9 }));
  const del = (e) => Math.hypot(e.x - forat.x, e.y - forat.y);
  const era = [del(rere), del(costat)];
  assert.ok(Math.max(...era) < forat.r * GY.GINY.pou.xucla, `massa lluny: ${era}`);
  passa(m, 0.6);
  assert.ok(era[0] - del(rere) < 1 && era[1] - del(costat) > 6, `${era} → ${del(rere)} ${del(costat)}`);

  // La gola va amb l'heroi i crema els del seu davant, no els del darrere
  const o = nit({}, [['gola', 1]]);
  const davant = [28, 54].map((x) => gent(o, 'taut', x, 0, dur));
  const darrere = gent(o, 'taut', -45, 0, dur);
  while (!o.ginys.length && o.t < 9) EIX.step(o, { x: 0, y: 0 });
  passa(o, 0.4);
  passa(o, 0.1, { x: 0, y: 1 });
  assert.ok(davant.every((e) => 1e6 - e.hp > 1e6 - darrere.hp + 10) && o.by.gola > 40, JSON.stringify([davant.map((e) => 1e6 - e.hp), 1e6 - darrere.hp, o.by])); // el molinet, en aturar-se, sí que els toca tots
  assert.deepEqual([o.ginys[0].x, o.ginys[0].y], [o.hero.x, o.hero.y]);

  // La ballesta es queda on l'han plantada i dispara sola fins que s'acaba
  const t = nit({}, [['ballesta', 2]]);
  const cop = gent(t, 'taut', 90, 0, dur);
  while (!t.ginys.length && t.t < 9) EIX.step(t, { x: 0, y: 0 });
  const lloc = [t.ginys[0].x, t.ginys[0].y];
  passa(t, 4, { x: 0, y: 0.2 });
  assert.deepEqual([t.ginys[0].x, t.ginys[0].y], lloc);
  assert.ok(1e6 - cop.hp > 21 * 5, String(1e6 - cop.hp));
  assert.ok(t.ginys.length <= GY.GINY.ballesta.max);

  // El ninot: els que li passen a prop hi van, i els forts no; després peta
  const n = nit({ oberts: TANCATS }, [['ninot', 1]]);
  n.slots[0].cd.ninot = 0.05;
  const [e, fort] = [gent(n, 'rata', 62, 24, { hp: 1e6, maxHp: 1e6 }), gent(n, 'banyut', 70, -50, { hp: 1e6, maxHp: 1e6 })];
  while (!n.ginys.length && n.t < 9) EIX.step(n, { x: 0, y: 0 });
  const q = { ...n.ginys[0] };
  passa(n, 3);
  const aVora = (x) => Math.hypot(x.x - q.x, x.y - q.y);
  assert.ok(aVora(e) < 16 && Math.hypot(e.x, e.y) > 30, `la rata, a ${aVora(e)}`);
  assert.ok(aVora(fort) > 16, 'el Banyut va a la seva');
  const hp = e.hp;
  passa(n, 2);
  assert.ok(hp - e.hp >= 70 && !n.ginys.length, `${hp - e.hp}`);
});

test('l’Eixam: la Calavera bessona, la Cota de malla, la Metxa llarga i la Pota de llebre', () => {
  // Un més de tot el que en llança uns quants, i de res més
  const sense = nit({ oberts: TANCATS }, [['orbes', 2], ['ganivet', 1], ['martell', 1]]);
  const amb = nit({ oberts: TANCATS }, [['orbes', 2], ['ganivet', 1], ['martell', 1], ['bessona', 3]]);
  const n = (s, id) => (Array.isArray(s.q[id].n) ? s.q[id].n[s.slots.find((a) => a.ids[0] === id).lvl - 1] : s.q[id].n);
  for (const id of ['orbes', 'ganivet']) assert.equal(n(amb, id) - n(sense, id), 2, id);
  EIX.refresca(amb);
  EIX.refresca(amb);
  assert.equal(n(amb, 'orbes') - n(sense, 'orbes'), 2, 'per molt que es refaci el compte');
  assert.equal(ED.ARTEFACTES.orbes.q.n[1], n(sense, 'orbes'), 'i les taules no es toquen');

  // La malla: el mateix cop, un 24 % més petit
  const cop = (arts) => {
    const m = nit({ hp: 40 }, arts);
    m.st.regen = 0;
    m.hero.inv = 0;
    gent(m, 'taut', m.hero.x + 2, m.hero.y, { mass: 1e9 });
    const hp = m.hero.hp;
    passa(m, 0.2);
    return hp - m.hero.hp;
  };
  const [nu, armat] = [cop([]), cop([['malla', 3]])];
  assert.ok(nu > 0 && Math.abs(armat / nu - (1 - ED.ARTEFACTES.malla.st.arm[2])) < 1e-6, `${nu} → ${armat}`);

  // La metxa: el bassal dura el doble, i el ninot també
  const dura = (tal) => {
    const s = nit({}, [['oli', 1], ...tal]);
    passa(s, 0.6, { x: 1, y: 0 });
    let t = 0;
    s.slots[0].cd.oli = 1e9;
    for (; s.pools.length && t < 30; t += 1 / 60) EIX.step(s, { x: 0, y: 0 });
    return t;
  };
  const [curt, llarg] = [dura([]), dura([['metxa', 3]])];
  assert.ok(Math.abs(llarg / curt - 2) < 0.15, `${curt} → ${llarg}`);

  const p = nit({}, [['pota', 2]]);
  assert.deepEqual([p.st.sort, p.st.or].map((x) => +x.toFixed(2)), [ED.ARTEFACTES.pota.st.sort[1], +(1 + ED.ARTEFACTES.pota.st.or[1]).toFixed(2)]);
});

test('l’Eixam: la dalla i el martell es veuen abans de picar, i si es canvia de mapa a mig cop no en queda res', () => {
  for (const [id, ev] of [['tall', 'tall'], ['martell', 'mall']]) {
    const s = nit({}, [[id, 3]]);
    const e = gent(s, 'taut', 22, 0, dur);
    let surt = 0;
    let pica = 0;
    for (let i = 1; i < 240 && !pica; i++) {
      s.events.length = 0;
      EIX.step(s, { x: 0, y: 0 });
      if (!surt && s.events.some((v) => v.t === ev)) surt = i;
      if (e.hp < 1e6) pica = i;
    }
    assert.ok(surt && pica - surt >= 4 && pica - surt <= 10, `${id}: surt al ${surt} i pica al ${pica}`);
  }
});

test('l’Eixam: amb la Fona plena, caminant en va tirant una', () => {
  const s = nit({}, [['fona', 1]]);
  const e = gent(s, 'taut', 40, -230, dur);
  passa(s, ED.ARTEFACTES.fona.q.cd[0] * (ED.ARTEFACTES.fona.q.n[0] + 6), { x: 0, y: -1 });
  assert.ok(s.by.fona > 0 || s.shots.some((o) => o.by === 'fona'), 'encara que no s’aturi mai');
  assert.ok(s.slots[0].stones >= ED.ARTEFACTES.fona.q.n[0] - 2, 'i la resta, guardades per quan s’aturi');
  assert.ok(e.maxHp > 0);
});

test('l’Eixam: els remolins del Vendaval van cap a la gentada, no passen per sobre de l’heroi i qui hi queda agafat no pica', () => {
  const s = nit({ hp: 9999 }, []);
  s.slots.push(EIX.fusio('vendaval'));
  EIX.refresca(s);
  const G = [0, 1, 2, 3, 4].map((i) => gent(s, 'taut', 90 + (i % 2) * 8, -16 + i * 8, { ...dur, stun: 0, vy: 0 }));
  let prop = 1e9;
  for (let i = 0; i < 360; i++) {
    EIX.step(s, { x: 0, y: 0 });
    if (i > 60) for (const w of s.winds) prop = Math.min(prop, Math.hypot(w.x - s.hero.x, w.y - s.hero.y));
  }
  assert.ok(s.by.vendaval > 500, String(s.by.vendaval));
  assert.ok(prop > 12, `un remolí li passa a ${prop}`);
  assert.ok(G.some((e) => e.stun > 0));
});

test('l’Eixam: les bombes del Cor de volcà cauen sobre els enemics, també caminant', () => {
  const s = nit({ hp: 9999 }, []);
  s.slots.push(EIX.fusio('volca'));
  EIX.refresca(s);
  gent(s, 'taut', 0, -110, dur);
  passa(s, 4, { x: 0, y: -0.2 });
  assert.ok(s.by.volca > 0);
});

test('l’Eixam: amb l’Ull de mussol, com més lluny és l’enemic, més mal li fan', () => {
  const mal = (d, arts) => {
    const s = nit({}, arts);
    const e = gent(s, 'taut', d, 0, dur);
    EIX.fereix(s, e, 100, { by: 'fona', kx: 0, ky: 0 });
    return 1e6 - e.hp;
  };
  const q = ED.ARTEFACTES.mussol.st.lluny;
  assert.equal(Math.round(mal(200, [])), 100);
  assert.equal(Math.round(mal(200, [['mussol', 1]])), Math.round(100 * (1 + q[0])));
  assert.ok(mal(40, [['mussol', 3]]) < mal(80, [['mussol', 3]]));
});

test('l’Eixam: el glaç fa anar a poc a poc i glaça, el rellotge atura tothom menys el cap, i el trèvol fa cops triples', () => {
  const a = nit({}, [['carambell', 1]]);
  const e = gent(a, 'taut', 50, 0, dur);
  passa(a, 2.5);
  assert.ok(a.by.carambell > 0 && e.slow > 0 && !(e.gel > 0), 'a nivell 1, només a poc a poc');
  const b = nit({}, [['carambell', 3]]);
  const g = gent(b, 'taut', 60, 0, { ...dur, stun: 0 });
  passa(b, 2.5);
  assert.ok(g.gel > 0, 'a nivell 3, glaçat');

  const r = nit({ hp: 9999 }, [['rellotge', 1]]);
  const q = ED.ARTEFACTES.rellotge.q;
  const quan = () => mira(r, 0.1).some((v) => v.t === 'atura');
  // Amb dos enemics no es gasta
  const G = [0, 1].map((i) => gent(r, 'taut', Math.cos(i * 2) * 60, Math.sin(i * 2) * 60, { ...dur, stun: 0 }));
  for (let k = 0; k < 120; k++) assert.ok(!quan());
  G.push(gent(r, 'taut', 50, 50, { ...dur, stun: 0 }));
  const cap = gent(r, 'campana', 90, 0, { ...dur, stun: 0 });
  assert.ok(quan() && G.every((x) => x.stun > q.T[0] - 0.2) && !(cap.stun > 0));
  cap.dead = true; // si no, apartaria l'heroi dels altres
  // I fins al cap de `cd` segons, no hi torna
  for (let k = 0; k < (q.cd[0] - 0.5) * 10; k++) assert.ok(!quan());
  mira(r, 0.6);
  assert.ok(G.every((x) => x.stun > q.T[0] - 0.7));

  const c = nit({}, [['orbes', 3], ['trevol', 3]]);
  for (let i = 0; i < 8; i++) gent(c, 'taut', Math.cos(i) * 48, Math.sin(i) * 48, dur);
  passa(c, 30);
  const L = c.events.filter((v) => v.t === 'cop');
  const part = L.filter((v) => v.crit).length / L.length;
  assert.ok(L.length > 150 && Math.abs(part - ED.ARTEFACTES.trevol.st.crit[2]) < 0.08, `${L.length} cops, ${part}`);
});

test('l’Eixam: les quatre fusions noves fan el que diuen', () => {
  const de = (id) => {
    const s = nit({ hp: 9999 });
    s.slots.push(EIX.fusio(id));
    EIX.refresca(s);
    return s;
  };
  // La Reina: deu abelles, i en neixen més dels que maten, fins a vint
  const r = de('reina');
  passa(r, 0.1);
  assert.equal(r.slots[0].bees.length, 10);
  for (let k = 0; k < 14; k++) {
    for (let i = 0; i < 6; i++) gent(r, 'rata', Math.cos(i) * 40, Math.sin(i) * 40, { hp: 20, maxHp: 20, stun: 1e9 });
    passa(r, 1.2);
  }
  assert.equal(r.slots[0].bees.length, ED.RECEPTES.reina.q.max);
  // La Cacera: tres òlibes, cadascuna sobre un de diferent
  const c = de('cacera');
  const C = [[60, 0], [-60, 0], [0, 70]].map(([x, y]) => gent(c, 'taut', x, y, dur));
  passa(c, 5);
  assert.ok(c.slots[0].owls.length === 3 && C.every((e) => e.hp < 1e6));
  // La Processó: cinc encaputxats al voltant, i camina més de pressa
  const p = de('processo');
  passa(p, 1, { x: 1, y: 0 });
  assert.ok(p.slots[0].monjos.length === 5 && Math.abs(p.st.spd - 1.24) < 1e-9);
  assert.ok(p.slots[0].monjos.every(([x, y]) => Math.abs(Math.hypot(x - p.hero.x, y - p.hero.y) - ED.RECEPTES.processo.q.lluny) < 2));
  // L'Hivern: cada set segons tothom es queda glaçat, i els glaçats reben la meitat més
  const h = de('hivern');
  const x = gent(h, 'taut', 70, 0, { ...dur, stun: 0 });
  const T = [];
  for (let k = 0; k < 180; k++) {
    if (!mira(h, 0.1).some((v) => v.t === 'glacada')) continue;
    T.push(h.t);
    assert.ok(x.gel > h.t + 1 && x.stun > 1);
  }
  assert.ok(T.length === 3 && T.every((t, i) => !i || Math.abs(t - T[i - 1] - ED.RECEPTES.hivern.q.cd) < 0.2), T.join());
  assert.ok(Math.abs(h.st.gel - 0.5) < 1e-9);
  // Es desen i es reprenen amb el que feien
  for (const s of [r, c, p, h]) {
    const v = EIX.repren(EIX.desa(s));
    passa(s, 1, { x: 0, y: 1 });
    passa(v, 1, { x: 0, y: 1 });
    assert.equal(EIX.desa(v), EIX.desa(s), s.slots[0].ids[0]);
  }
});

test('l’Eixam, les proeses: cada una es fa un sol cop, nou obren un artefacte, quatre obren una ulti i les altres donen un premi', () => {
  for (const [id, p] of Object.entries(ED.PROESES)) {
    assert.ok(TEXTS[p.name] && TEXTS[p.desc] && p.n > 0 && hasIcon(p.icon || p.obre), id);
    assert.equal(!!p.obre + !!p.cofre + !!p.granats + !!p.safirs, 1, `${id}: o obre o dona`);
  }
  assert.deepEqual(TANCATS.map((a) => PROESA.quiObre(a)).filter(Boolean).length, 9, 'tots es poden obrir');
  const save = META.newSave();
  assert.deepEqual(PROESA.oberts(save), []);
  const base = { grau: 0, t: 300, kills: 1500, lit: 4, punts: 2000, elits: 4, foses: 1, hero: 'fanaler' };
  assert.deepEqual(META.bankSwarm(save, base).proeses, ['llums']);
  assert.deepEqual([PROESA.oberts(save), save.proeses.n.forts], [['encenser'], 4]);
  // Un bon viatge en fa cinc de cop, i no es tornen a cobrar
  const cofres = { ...save.cofres };
  const bona = { ...base, vencuts: ['cementiri'], passats: 1, t: 420, kills: 6100, lit: 6, elits: 11, foses: 4, net: 3, mult: 2.5 };
  assert.deepEqual(META.bankSwarm(save, bona).proeses.sort(), ['cementiri', 'forts', 'fosa', 'intacte', 'multitud']);
  assert.ok(save.cofres.ferro > (cofres.ferro || 0) && save.cofres.or > (cofres.or || 0));
  assert.equal(save.safirs, ED.PROESES.multitud.safirs);
  assert.deepEqual(META.bankSwarm(save, bona).proeses, []);
  assert.deepEqual(PROESA.oberts(save).sort(), ['encenser', 'oliba', 'rusc', 'trevol']);
  // Vèncer un cap amb més cops no és anar intacte; acabar el viatge i fer valer els punts per quatre, a part
  const net = META.newSave();
  bona.elits = 0;
  assert.ok(!META.bankSwarm(net, { ...bona, net: 4 }).proeses.includes('intacte'));
  assert.equal(net.proeses.n.estona, 2);
  assert.deepEqual(META.bankSwarm(net, { ...bona, vencuts: ED.RUTA, passats: 3, won: true, net: 9, mult: 4.5, cofres: 31, far: { enlluerna: 2, xoca: 0 } }).proeses.sort(), ['cofres', 'colles', 'estona', 'farga', 'panta', 'viatge']);
  // Les de les pujades: compta el millor viatge
  assert.deepEqual([META.bankSwarm(net, { ...base, cim: 14, llegendes: 6 }).proeses.sort(), net.proeses.n.cim], [['llegendes', 'sisena'], 14]);
  assert.deepEqual(META.bankSwarm(net, { ...base, cim: 15 }).proeses, ['cim']);
  // Les de l'últim combat: enlluernar-lo tres cops i fer-lo clavar contra el pilar, encara que no es guanyi. Compta el millor combat, no la suma
  assert.deepEqual([net.proeses.n.enlluerna, META.bankSwarm(net, { ...base, far: { enlluerna: 3, xoca: 1 } }).proeses], [2, ['enlluerna', 'pilar']]);
  assert.ok(!net.proeses.fetes.infern && META.bankSwarm(net, { ...bona, grau: 2, won: true, net: 9 }).proeses.includes('infern'));
  // Les de les reaccions: la cadena més llarga d'un viatge, i haver-les vist totes
  META.bankSwarm(save, { ...base, cadena: 60 });
  assert.equal(save.proeses.n.cadena, 60);
  for (const id in ED.REACCIONS) PROESA.reacciona(save, id);
  assert.deepEqual(META.bankSwarm(save, { ...base, cadena: 260 }).proeses.sort(), ['alquimia', 'cadena']);
  assert.equal(ED.PROESES.alquimia.n, Object.keys(ED.REACCIONS).length);
  // Un desat d'abans que hi hagués proeses: el que ja s'havia fet compta
  const vell = META.newSave();
  META.bankSwarm(vell, { ...bona, kills: 10, elits: 0, foses: 0, net: 20 });
  vell.proeses = { fetes: {}, n: {}, herois: {}, noves: [] };
  assert.deepEqual(META.settleFeats(vell), ['cementiri']);
  // I un desat malmès no regala res
  const brut = META.normalize({ v: 2, proeses: { fetes: { x: true, llums: 'si' }, n: { forts: 1e9, y: 3 }, herois: { ningu: true, arlequi: true } }, receptes: { res: 4, fil: 'a' }, crida: 'hivern' });
  assert.deepEqual([Object.keys(brut.proeses.fetes), Object.keys(brut.proeses.herois), Object.keys(brut.receptes), brut.crida], [[], ['arlequi'], [], null]);
});

test('l’Eixam, el receptari: cada fusió nova dona granats un sol cop, i només se’n pot marcar una que es pugui fer', () => {
  const save = META.newSave();
  const abans = save.granats;
  assert.deepEqual([PROESA.fosa(save, ['fil']), PROESA.fosa(save, ['fil'])], [PROESA.PREMI_RECEPTA, 0]);
  assert.deepEqual([PROESA.fosa(save, ['orbes', 'tro']), PROESA.fosa(save, ['orbes', 'tro'])], [PROESA.PREMI_FUSIO, 0]);
  assert.equal(save.granats, abans + PROESA.PREMI_RECEPTA + PROESA.PREMI_FUSIO);
  assert.deepEqual([PROESA.descobertes(save), PROESA.parelles(save), save.receptes.fil, save.fusions['orbes+tro']], [1, 2, 2, 2]);
  assert.deepEqual([PROESA.feta(save, 'fil'), PROESA.feta(save, 'orbes+tro'), PROESA.feta(save, 'orbes+oli')], [2, 2, 0]);
  assert.equal(PROESA.fosa(save, ['orbes', 'res']), 0, 'una que no existeix no compta');
  assert.ok(PROESA.marca(save, 'fil') && save.crida === 'fil');
  assert.ok(PROESA.marca(save, 'fil') && save.crida === null, 'tornant-hi, es desmarca');
  assert.equal(PROESA.marca(save, 'hivern'), false, 'té les dues parts tancades');
  PROESA.marca(save, 'pluja');
  const torna = () => META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([torna().receptes, torna().fusions, torna().crida], [save.receptes, save.fusions, 'pluja']);
  // També se'n pot marcar una de les que no tenen recepta, si els seus dos ja surten
  assert.equal(PROESA.marca(save, 'orbes+carambell'), false);
  assert.ok(PROESA.marca(save, 'orbes+oli') && torna().crida === 'orbes+oli');
  // El que hi hagi d'escrit malament al desat, fora
  Object.assign(save.fusions, { 'tro+orbes': 3, 'tall+pedra': 1, 'orbes+res': 1, 'orbes+orbes': 1, orbes: 2, 'orbes+oli+tro': 1, 'fona+cor': -2 });
  assert.deepEqual(torna().fusions, { 'orbes+tro': 2 });
  save.crida = 'oli+orbes';
  assert.equal(torna().crida, null);
  // I hi ha dues proeses per a qui en faci moltes
  const rec = { cap: () => 0, viatge: () => false };
  for (const id of LLIURES.slice(0, 39)) save.fusions[id] = 1;
  for (const k of Object.keys(save.fusions)) if (!LLIURES.includes(k)) delete save.fusions[k];
  assert.equal(PROESA.quant(save, 'gresol', rec), Math.min(40, PROESA.parelles(save)));
});

// Un mapa amb el mercader a punt de venir, a mig rellotge o, amb el portal obert, al final; i ningú al camp
const fira = (fi = false, o = {}, arts = []) => {
  const s = nit(o, arts);
  s.fets.espera = 1e9;
  if (fi) {
    s.mercat.n = 1;
    EIX.obrePortal(s);
  } else EIX.posaHora(s, ED.MERCAT.quan * ED.VIATGE.dura - 0.3);
  return s;
};
// El que falta perquè hi sigui
const falta = (s) => (s.portal ? ED.MERCAT.espera + 0.3 : 0.5);
// L'heroi s'atura al costat del mercader
const atura = (s) => {
  const m = s.mercat.ara;
  s.hero.x = m.x - 18;
  s.hero.y = m.y;
  passa(s, 0.1);
  return m;
};

test('l’Eixam, el Mercader: ve a mig rellotge i quan s’obre el portal, es planta a prop i se’n va al cap d’una estona', () => {
  for (const fi of [false, true]) {
    const s = fira(fi, { hp: 9999 }); // mentre hi és, l'eixam es desperta
    passa(s, falta(s) - 0.4);
    assert.equal(s.mercat.ara, null, 'encara no');
    passa(s, 0.6);
    const m = s.mercat.ara;
    assert.ok(m && s.events.some((v) => v.t === 'mercader'), fi ? 'amb el portal obert' : 'a mig rellotge');
    const d = Math.hypot(m.x - s.hero.x, m.y - s.hero.y);
    assert.ok(d > 60 && d < 160, `a ${d}`);
    assert.ok(CAMP.espai(s.seed, m.x, m.y, s.broken, s.nit) > 6, 'en un lloc on no hi ha res');
    assert.ok(s.lamps.every((l) => Math.hypot(l.x - m.x, l.y - m.y) > 60), 'ni enganxat a un fanal');
    if (s.portal) assert.ok(Math.hypot(s.portal.x - m.x, s.portal.y - m.y) > 40, 'ni al davant del portal');
    // Mentre hi és, no comença cap fet
    s.fets.espera = 0;
    passa(s, 3);
    assert.equal(s.fets.ara, null);
    s.fets.espera = 1e9;
    passa(s, ED.MERCAT.dura);
    assert.ok(!s.mercat.ara && s.events.some((v) => v.t === 'mercader_fi'));
    passa(s, 30);
    assert.equal(s.mercat.ara, null, 'i no torna fins que toca');
  }
  // Ni darrere del portal: l'arc és alt i el taparia
  for (let seed = 1; seed <= 60; seed++) {
    const s = fira(true, { seed });
    const m = EIX.para(s);
    const [dx, dy] = [m.x - s.portal.x, m.y - s.portal.y];
    assert.ok(Math.abs(dx) >= 52 || dy >= 0 || dy <= -130, `llavor ${seed}: ${dx.toFixed(0)}, ${dy.toFixed(0)}`);
  }
  // Ni abans d'hora ni amb el cap final a punt de venir
  const aviat = nit();
  aviat.fets.espera = 1e9;
  passa(aviat, 20);
  assert.equal(aviat.mercat.ara, null);
  const tard = nit({ hp: 9999 });
  tard.fets.espera = 1e9;
  capA(tard);
  passa(tard, 5);
  assert.equal(tard.mercat.ara, null);
  // Dos viatges amb la mateixa llavor el tenen al mateix lloc, amb el mateix gènere
  const L = [0, 1].map(() => {
    const s = fira(false, { seed: 31 }, [['orbes', 1], ['oli', 2]]);
    passa(s, falta(s));
    const m = atura(s);
    return [m.x, m.y, m.gen];
  });
  assert.deepEqual(L[0], L[1]);
});

test('l’Eixam, el Mercader: s’hi parla aturant-s’hi al costat, i per tornar-hi cal haver-se’n apartat', () => {
  const s = fira(false, {}, [['orbes', 1], ['oli', 2]]);
  passa(s, falta(s));
  const m = s.mercat.ara;
  // Passant-hi de llarg, no obre
  s.hero.x = m.x - 20;
  s.hero.y = m.y - 4;
  passa(s, 0.2, { x: 0, y: 1 });
  assert.equal(m.gen, null);
  atura(s);
  assert.ok(m.obre && m.gen.length === 3 && m.t <= ED.MERCAT.despres);
  assert.deepEqual(m.gen.map((o) => o.k).slice(0, 2), ['puja', 'nou']);
  m.obre = false; // el plafó s'ha tancat
  passa(s, 1);
  assert.equal(m.obre, false, 'quiet al mateix lloc, no es torna a obrir');
  s.hero.x = m.x - 60;
  passa(s, 0.1);
  const abans = m.gen;
  atura(s);
  assert.ok(m.obre);
  assert.deepEqual(m.gen, abans, 'porta el mateix');
  // No es deixa trepitjar, ni per l'heroi ni pels de peu
  s.hero.x = m.x + 1;
  s.hero.y = m.y;
  const e = gent(s, 'rata', m.x - 1, m.y, { stun: 1e9 });
  passa(s, 0.2);
  assert.ok(Math.hypot(s.hero.x - m.x, s.hero.y - m.y) > 11 && Math.hypot(e.x - m.x, e.y - m.y) > 10);
});

test('l’Eixam, el Mercader: pujar, comprar, curar-se i vendre', () => {
  const s = fira(false, { hp: 8 }, [['orbes', 1], ['oli', 2]]);
  s.hero.hp = 2;
  passa(s, falta(s));
  const m = atura(s);
  const [puja, nou, aigua] = m.gen;
  assert.equal(aigua.k, 'aigua', 'a qui va malament, li porta aigua');
  assert.equal(EIX.pega(s, puja), 'monedes');
  assert.equal(EIX.compra(s, puja), false);
  s.gold = 200;
  const a = s.slots.find((q) => q.ids[0] === puja.id);
  const or0 = (k) => TRO.grapat(s, k); // els preus van en cofres
  assert.ok(puja.rar >= 1 && nou.rar === 2, 'el que porta és bo');
  assert.deepEqual([puja.lvl, puja.preu], [a.lvl + 1, or0(ED.MERCAT.puja[a.lvl + 1] * ED.MERCAT.rar[puja.rar])]);
  assert.ok(EIX.compra(s, puja) && a.lvl === puja.lvl && s.gold === 200 - puja.preu);
  assert.deepEqual([EIX.pega(s, puja), EIX.compra(s, puja)], ['venut', false]);
  // L'artefacte nou ve a nivell 2, no el portava i ataca de seguida
  assert.ok(!s.slots.some((q) => q.ids.includes(nou.id)) && !ED.ARTEFACTES[nou.id].tancat);
  assert.ok(EIX.compra(s, nou));
  assert.deepEqual([s.slots.at(-1).ids, s.slots.at(-1).lvl], [[nou.id], 2]);
  assert.ok(EIX.compra(s, aigua) && s.hero.hp === 6);
  assert.equal(s.mercat.compres, 3);
  assert.equal(s.gold, 200 - puja.preu - nou.preu - aigua.preu);
  // Vendre: torna una part del que val, i deixa el lloc lliure
  const or = s.gold;
  const b = s.slots.at(-1);
  assert.equal(EIX.ven(s, b), or0(ED.MERCAT.venda[2]));
  assert.ok(s.gold === or + or0(ED.MERCAT.venda[2]) && s.slots.length === 2 && !s.slots.includes(b));
  assert.ok(ED.MERCAT.venda.every((v, i) => !i || v < ED.MERCAT.nou), 'comprar per vendre no surt a compte');
  assert.equal(EIX.ven(s, b), 0, 'el que ja no es porta no es ven');
  // L'últim que ataca no es pot vendre, i les fusions tampoc
  const u = nit({}, [['orbes', 3], ['pedra', 1]]);
  assert.deepEqual(u.slots.map((q) => EIX.valor(u, q)), [0, or0(ED.MERCAT.venda[1])]);
  u.slots.push(EIX.fusio('fil'));
  assert.deepEqual(u.slots.map((q) => EIX.valor(u, q)), [or0(ED.MERCAT.venda[3]), or0(ED.MERCAT.venda[1]), 0]);
  // Se'n porten els que se'n porten, sempre n'hi cap un altre
  const p = fira(false, {}, [['orbes', 2], ['tall', 2], ['oli', 1], ['cometa', 1], ['pic', 1], ['botes', 1]]);
  p.gold = 300;
  passa(p, falta(p));
  assert.ok(EIX.compra(p, atura(p).gen.find((o) => o.k === 'nou')) && p.slots.length === 7);
});

test('l’Eixam, el Mercader: el segon cop porta el segon alè, el regateig hi compta i tot es desa amb la nit', () => {
  const s = fira(true, { discount: 0.2 }, [['orbes', 1], ['oli', 2]]);
  s.gold = 400;
  passa(s, falta(s));
  const m = atura(s);
  const ale = m.gen.find((o) => o.k === 'ale');
  assert.equal(ale.preu, Math.round(TRO.COFRE.preu[0] * 0.8) * ED.MERCAT.coses.ale.preu);
  assert.ok(EIX.compra(s, ale) && s.revives === 1);
  const v = EIX.repren(EIX.desa(s));
  assert.deepEqual([v.mercat, v.revives], [JSON.parse(JSON.stringify(s.mercat)), 1]);
  passa(s, 4, { x: 1, y: 0 });
  passa(v, 4, { x: 1, y: 0 });
  assert.equal(EIX.desa(v), EIX.desa(s));
  s.hero.inv = 0;
  s.hero.hp = 1;
  gent(s, 'rata', s.hero.x, s.hero.y, { hp: 1e6, mass: 1e6 });
  passa(s, 1);
  assert.ok(s.phase === 'joc' && s.revives === 0 && s.hero.hp > 1, 's’aixeca');
  // Qui ja en té un no en troba un altre
  const t = fira(true, { revives: 1 }, [['orbes', 1]]);
  passa(t, falta(t));
  assert.ok(!atura(t).gen.some((o) => o.k === 'ale'));
  // Totes les coses que porta tenen text i dibuix
  for (const [k, c] of Object.entries(ED.MERCAT.coses)) assert.ok(TEXTS[c.name] && TEXTS[c.desc] && hasIcon(c.icon) && c.preu > 0, k);
  assert.ok(SPRITES.mercader && TAULA.terra_manta && hasIcon('botiga'));
});

test('l’Eixam: les missions de fusions, compres, nivell, caps i portals avancen amb el viatge', () => {
  const save = META.newSave();
  MISSIONS.refresca(save, 20000, META.openIds(save));
  save.mis.dia.ids = ['sales', 'fusions', 'compres', 'nivell', 'camp'];
  const base = { t: 200, kills: 30, lit: 2 };
  META.bankSwarm(save, { ...base, foses: 1, compres: 1, level: 14, cofres: 7 });
  assert.deepEqual(save.mis.dia.n, { sales: 2, fusions: 1, compres: 1, nivell: 14, camp: 7 });
  META.bankSwarm(save, { ...base, foses: 1, compres: 0, level: 11 });
  assert.deepEqual([save.mis.dia.n.fusions, save.mis.dia.n.compres, save.mis.dia.n.nivell], [2, 1, 14], 'el nivell no s’acumula: compta el més alt');
  const altre = META.newSave();
  MISSIONS.refresca(altre, 20000, META.openIds(altre));
  altre.mis.dia.ids = ['caps', 'portals'];
  META.bankSwarm(altre, { ...base, vencuts: ['cementiri', 'panta'], passats: 2 });
  assert.deepEqual(altre.mis.dia.n, { caps: 1, portals: 2 });
});

test('l’Eixam: el jugador automàtic s’atura al mercader, hi compra i fa nits senceres amb els artefactes nous', () => {
  const L = [['escuder', 11], ['arna', 1], ['carter', 3]].map(([hero, seed]) => play({ ...HL.alEixam(hero, ...MIG), seed, oberts: TANCATS }, { max: 2100 }));
  const com = L.map(({ s, log }) => `${s.hero.type}: ${s.lit} fanals, ${s.phase}, ${log.compres.map((c) => c.slice(1).join(' ')).join(', ')}`).join(' · ');
  assert.ok(L.every(({ s }) => ['fi', 'mort'].includes(s.phase)), com);
  assert.ok(L.some(({ s }) => s.phase === 'fi') && L.filter(({ log }) => log.compres.length).length >= 2, com);
}, true);

// ---------- L'Eixam: les reaccions ----------

// Una rotllana de `n` enemics que no es mouen, al voltant d'un punt; el primer, al mig
const rotllana = (s, n, x, y, o = {}) => Array.from({ length: n }, (_, i) => {
  const a = (i * 2 * Math.PI) / Math.max(1, n - 1);
  const d = i ? (i % 2 ? 17 : 27) : 0;
  return gent(s, 'taut', x + Math.cos(a) * d, y + Math.sin(a) * d, { ...dur, ...o });
});
const marcat = (s, e, m) => Object.assign(e, { mena: m, menaT: s.t + ED.MARCA });
// Fa passar una reacció sense esperar que dos atacs coincideixin
const reacciona = (s, id, e) => s.re.cua.push({ id, e: e.id, x: e.x, y: e.y, t: 0 });

test('l’Eixam, les menes: cada atac en té una, cada parella té la seva reacció i tot es pot llegir en tres idiomes', () => {
  const M = Object.keys(ED.MENES);
  assert.equal(M.length, 7);
  for (const [id, m] of Object.entries(ED.MENES)) assert.ok(TEXTS[m.name] && hasIcon(m.icon) && /^#[0-9a-f]{6}$/.test(m.color) && /^#[0-9a-f]{6}$/.test(m.clar), id);
  assert.equal(new Set(M.map((m) => ED.MENES[m].color)).size, 7);
  for (const [id, a] of Object.entries(ED.ARTEFACTES)) assert.equal(!!a.mena, !a.tal || !!a.st?.thorns, `${id}: té mena si fa mal`);
  for (const [id, a] of [...Object.entries(ED.ARTEFACTES), ...Object.entries(ED.RECEPTES)]) for (const m of [a.mena, a.segona]) assert.ok(!m || ED.MENES[m], `${id}: ${m}`);
  for (const id in ED.RECEPTES) assert.ok(ED.RECEPTES[id].mena, id);
  // De cada mena n'hi ha dos artefactes o més, i almenys un surt des del primer dia
  for (const m of M) {
    const L = Object.keys(ED.ARTEFACTES).filter((id) => ED.ARTEFACTES[id].mena === m);
    assert.ok(L.length >= 2 && L.some((id) => !ED.ARTEFACTES[id].tancat), `${m}: ${L}`);
  }
  const vistes = new Set();
  for (const a of M) for (const b of M) {
    const id = ED.reaccioDe(a, b);
    if (a === b) assert.equal(id, null);
    else {
      assert.ok(id && id === ED.reaccioDe(b, a), `${a} + ${b}`);
      vistes.add(id);
    }
  }
  assert.equal(vistes.size, 21);
  assert.deepEqual([...vistes].sort(), Object.keys(ED.REACCIONS).sort());
  for (const [id, r] of Object.entries(ED.REACCIONS)) assert.ok(TEXTS[r.name] && TEXTS[r.desc] && r.desc.endsWith('.') && r.cd >= 0.5, id);
  assert.equal(new Set(Object.values(ED.REACCIONS).map((r) => r.name)).size, 21);
});

test('l’Eixam, les reaccions: el primer cop marca, una altra mena fa reaccionar i la marca es gasta; amb una sola mena no passa res', () => {
  const s = nit({}, [['orbes', 1]]);
  const e = gent(s, 'taut', 0, -ED.ARTEFACTES.orbes.q.r[0], dur);
  passa(s, 3);
  assert.ok(e.mena === 'esperit' && e.menaT > s.t && s.re.total === 0);
  // La marca s'esborra sola
  s.slots.length = 0;
  passa(s, ED.MARCA + 0.1);
  assert.ok(e.menaT <= s.t);
  // Tres atacs de la mateixa mena, cap reacció
  const u = nit({}, [['orbes', 3], ['fantasma', 3], ['carta', 0]]);
  rotllana(u, 8, 0, 20);
  passa(u, 8);
  assert.ok(u.by.orbes > 0 && u.by.fantasma > 0 && u.re.total === 0, String(u.re.total));
  // Dues menes: només la seva, i diu on i quina
  const t = nit({}, [['orbes', 2], ['tall', 2]]);
  rotllana(t, 8, 0, 30);
  const ev = mira(t, 6).filter((v) => v.t === 'reaccio');
  assert.ok(ev.length >= 3 && ev.every((v) => v.id === 'setdesang' && Number.isFinite(v.x + v.y)), String(ev.length));
  assert.deepEqual(Object.keys(t.re.n), ['setdesang']);
  assert.equal(t.re.total, t.re.n.setdesang);
  // El cas més senzill, pas a pas: marcat de foc, li cau un cop i surt la bola de foc
  const v = nit({}, []);
  const x = gent(v, 'taut', 40, 0, dur);
  passa(v, 0.05);
  marcat(v, x, 'foc');
  EIX.fereix(v, x, 5, { by: 'martell' });
  assert.ok(v.re.cua.length === 1 && v.re.cua[0].id === 'bola' && !x.mena);
  // Els objectes que no són enemics de debò no es marquen
  const mans = Object.keys(ED.FOES).find((k) => ED.FOES[k].manso);
  if (mans) {
    const g = gent(v, mans, 20, 0, dur);
    EIX.fereix(v, g, 5, { by: 'martell' });
    assert.ok(!g.mena);
  }
});

test('l’Eixam, les reaccions: les vint-i-una fan mal, cadascuna fa el que diu i cap no travessa la pantalla', () => {
  const fa = {};
  for (const id in ED.REACCIONS) {
    const s = nit({}, []);
    const L = rotllana(s, 12, 60, 0, { stun: 0, mass: 3 });
    passa(s, 0.05);
    reacciona(s, id, L[0]);
    const ev = mira(s, 0.5);
    const r = ev.find((v) => v.t === 'reaccio');
    assert.ok(r && r.id === id && r.n === 1, id);
    const [glacats, lents, atordits, verinosos, cremats] = [L.filter((e) => e.gel > s.t).length, L.filter((e) => e.slow > 0).length, L.filter((e) => e.stun > 0).length, L.filter((e) => e.mena === 'veri').length, L.filter((e) => e.mena === 'foc').length];
    const [bassa, elms] = [s.pools.some((p) => p.k === 'gebre'), s.re.elms.length];
    ev.push(...mira(s, 3.5));
    assert.ok(s.by[`r_${id}`] > 0, `${id} no fa mal`);
    // Res no és un raig: cap llampec no fa més que d'un enemic al del costat
    for (const v of ev) if (v.t === 'llampec') assert.ok(Math.hypot(v.x1 - v.x0, v.y1 - v.y0) < 75, `${id}: ${Math.hypot(v.x1 - v.x0, v.y1 - v.y0)}`);
    const tocats = L.filter((e) => e.hp < e.maxHp).length;
    fa[id] = { mal: Math.round(s.by[`r_${id}`]), tocats, glacats, lents, atordits, verinosos, cremats, bassa, elms, maleits: L.filter((e) => e.mal > 0).length };
  }
  const ok = (id, x, k) => assert.ok(x, `${id}: ${k} ${JSON.stringify(fa[id])}`);
  for (const id of ['vapor', 'sobrecarrega', 'deflagracio', 'sangfreda', 'torb', 'retruny', 'pustula']) ok(id, fa[id].tocats >= 6, 'toca els del voltant');
  for (const id of ['contagi', 'malefici', 'calamarsa', 'trencadissa', 'resso', 'bola', 'follet']) ok(id, fa[id].tocats >= 3, 'en toca uns quants');
  ok('sangfreda', fa.sangfreda.glacats >= 6, 'glaça');
  ok('vapor', fa.vapor.lents >= 6, 'alenteix');
  ok('torb', fa.torb.lents >= 6, 'alenteix');
  ok('retruny', fa.retruny.atordits >= 6, 'atordeix');
  for (const id of ['contagi', 'pustula', 'gangrena']) ok(id, fa[id].verinosos >= 3, 'escampa el verí');
  ok('deflagracio', fa.deflagracio.cremats >= 6, 'deixa cremant');
  ok('gebre', fa.gebre.bassa, 'deixa la flor');
  ok('santelm', fa.santelm.elms === 1, 'deixa la llum');
  ok('malefici', fa.malefici.maleits >= 6, 'maleeix');
  // El maleït rep la meitat més de mal, i el tall roent remata qui queda a una quarta part
  const m = nit({}, []);
  const [a, b] = [gent(m, 'taut', 60, 0, dur), gent(m, 'taut', -60, 0, dur)];
  a.mal = 99;
  for (const e of [a, b]) EIX.fereix(m, e, 100, { by: 'x', raw: true });
  assert.ok(Math.abs((1e6 - a.hp) / (1e6 - b.hp) - 1 - ED.REACCIONS.malefici.q.mes) < 1e-9);
  const q = nit({}, []);
  const [c, d] = [gent(q, 'taut', 60, 0, { ...dur, hp: 2.4e5 }), gent(q, 'taut', 70, 0, { ...dur, hp: 2.7e5 })];
  passa(q, 0.05);
  reacciona(q, 'roent', c);
  passa(q, 0.2);
  assert.ok(c.dead && !d.dead);
});

test('l’Eixam, les reaccions: una d’igual s’ha d’esperar una mica, però el molinet ben carregat les fa passar totes, d’una en una', () => {
  const s = nit({}, []);
  const [a, b] = [gent(s, 'taut', 60, 0, dur), gent(s, 'taut', -60, 0, dur)];
  passa(s, 0.05);
  for (const e of [a, b]) {
    marcat(s, e, 'foc');
    EIX.fereix(s, e, 5, { by: 'martell' });
  }
  assert.ok(s.re.cua.length === 1 && !a.mena && b.mena === 'foc', 'el segon es queda marcat');
  passa(s, ED.REACCIONS.bola.cd + 0.1);
  EIX.fereix(s, b, 5, { by: 'martell' });
  passa(s, 0.1);
  assert.equal(s.re.n.bola, 2);
  // Amb el molinet carregat
  const u = nit({}, [['martell', 1]]);
  passa(u, 2.4, { x: 1, y: 0 });
  u.slots[0].cd = { martell: 99, 0: 99 };
  const L = Array.from({ length: 12 }, (_, i) => gent(u, 'taut', u.hero.x + Math.cos((i * Math.PI) / 6) * 32, u.hero.y + Math.sin((i * Math.PI) / 6) * 32, dur));
  for (const e of L) marcat(u, e, 'foc');
  const T = [];
  for (let i = 0; i < 60; i++) for (const v of mira(u, 1 / 60)) if (v.t === 'reaccio') T.push([u.t, v]);
  const forts = T.filter(([, v]) => v.fort);
  assert.ok(forts.length >= 4 && forts.length <= ED.REACCIO.fuet, `${forts.length} de ${T.length}`);
  assert.ok(new Set(forts.map(([t]) => t.toFixed(3))).size >= forts.length - 1, 'una darrere l’altra');
});

test('l’Eixam, les reaccions: qui mor marcat passa la marca al del costat', () => {
  const s = nit({}, []);
  const a = gent(s, 'rata', 60, 0, { stun: 1e9, hp: 1 });
  const [prop, lluny] = [gent(s, 'taut', 74, 0, dur), gent(s, 'taut', 60, 80, dur)];
  passa(s, 0.05);
  marcat(s, a, 'glac');
  EIX.fereix(s, a, 50, { by: 'x' });
  assert.ok(a.dead && prop.mena === 'glac' && prop.menaT > s.t + 4 && !lluny.mena);
  assert.ok(s.events.some((v) => v.t === 'hereta' && v.m === 'glac'));
});

test('l’Eixam, la cadena: creix amb cada reacció, s’escurça l’espera, dona premis i es trenca si passa massa estona', () => {
  assert.deepEqual([10, 25, 50, 75, 100, 150, 200, 250, 300, 11, 110].map(REAC.fitaCadena), ['or', 'iman', 'or', 'iman', 'cofre', 'iman', 'or', 'iman', 'or', null, null]);
  const s = nit({}, []);
  const e = gent(s, 'taut', 60, 0, dur);
  passa(s, 0.05);
  const or = s.gold;
  const fites = [];
  let espera = 9;
  for (let i = 1; i <= 100; i++) {
    reacciona(s, 'vapor', e);
    if (i === 24) s.gems.push({ x: 200, y: 200, v: 1, on: false, vx: 0, vy: 0, t: 0 });
    for (const v of mira(s, 1 / 60)) if (v.t === 'fita') fites.push([v.n, v.p]);
    assert.equal(s.re.cadena.n, i);
    assert.ok(s.re.cadena.T <= espera, 'cada cop s’ha d’anar més de pressa');
    espera = s.re.cadena.T;
    if (i === 25) assert.ok(s.gems.every((g) => g.on), 'l’imant crida totes les cuques de llum');
  }
  assert.deepEqual(fites, [[10, 'or'], [25, 'iman'], [50, 'or'], [75, 'iman'], [100, 'cofre']]);
  assert.equal(s.gold - or, TRO.grapat(s, ED.CADENA.or[0]) + TRO.grapat(s, ED.CADENA.or[1]));
  assert.equal(s.chests, 1);
  // Com més llarga, més pica
  const mal = (n) => {
    const t = nit({}, []);
    const f = gent(t, 'taut', 60, 0, dur);
    passa(t, 0.05);
    t.re.cadena.n = n;
    t.re.cadena.t = 9;
    reacciona(t, 'sobrecarrega', f);
    passa(t, 0.1);
    return 1e6 - f.hp;
  };
  assert.ok(mal(50) > mal(0) * 1.15 && mal(500) < mal(0) * 1.5, `${mal(0)} → ${mal(50)} → ${mal(500)}`);
  const ev = mira(s, espera + 0.1);
  assert.ok(ev.some((v) => v.t === 'cadena_fi' && v.n === 100) && s.re.cadena.n === 0 && s.re.cadena.max === 100);
});

test('l’Eixam, les reaccions: es desen amb la nit, i una nit desada d’abans en té de noves', () => {
  const s = nit({}, []);
  const L = rotllana(s, 6, 60, 0, { stun: 0 });
  passa(s, 0.05);
  for (const id of ['santelm', 'gebre', 'resso', 'bola', 'follet', 'malefici']) reacciona(s, id, L[0]);
  passa(s, 0.05);
  marcat(s, L[1], 'llamp');
  const r = EIX.repren(EIX.desa(s));
  assert.deepEqual(r.re, JSON.parse(JSON.stringify(s.re)));
  assert.equal(r.foes.find((e) => e.id === L[1].id).mena, 'llamp');
  passa(r, 4, { x: 1, y: 0 });
  assert.ok(r.re.elms.length === 0 && r.re.ecos.length === 0 && r.re.total === 6);
  const vell = JSON.parse(EIX.desa(nit({}, [['orbes', 1]])));
  delete vell.re;
  const v = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([v.re.total, v.re.cadena.n], [0, 0]);
  passa(v, 1);
});

test('l’Eixam, les reaccions: la primera vegada que se’n veu una dona un vidre, i el desat les recorda', () => {
  const save = META.newSave();
  const abans = save.granats;
  assert.equal(PROESA.reacciona(save, 'vapor'), true);
  assert.equal(PROESA.reacciona(save, 'vapor'), false);
  assert.equal(PROESA.reacciona(save, 'res'), false);
  assert.deepEqual([save.granats - abans, PROESA.vistes(save), save.reaccions.vapor], [PROESA.PREMI_REACCIO, 1, 2]);
  save.reaccions.inventada = 3;
  const t = META.normalize(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(t.reaccions, { vapor: 2 });
  assert.deepEqual(META.normalize({}).reaccions, {}, 'un desat d’abans no en té cap');
});

test('l’Eixam, les targetes: amb una sola mena, sempre se n’ofereix una altra; i el jugador automàtic les busca', () => {
  for (const hero of Object.keys(ED.INICI)) for (let seed = 1; seed <= 20; seed++) {
    const s = EIX.create({ seed, hero });
    const m = ED.ARTEFACTES[ED.INICI[hero]].mena;
    for (let i = 0; i < 4; i++) {
      const L = EIX.offers(s);
      assert.ok(L.some((o) => !s.slots.some((a) => a.ids.includes(o.id)) && ED.ARTEFACTES[o.id].mena && ED.ARTEFACTES[o.id].mena !== m), `${hero} ${seed}: ${L.map((o) => o.id)}`);
      // El jugador automàtic se la queda, si és una arma (un talismà, encara que porti una altra mena, no li cal tant)
      const nova = L.some((o) => ED.ARTEFACTES[o.id].mena && ED.ARTEFACTES[o.id].mena !== m && !ED.ARTEFACTES[o.id].tal);
      if (nova) assert.notEqual(ED.ARTEFACTES[triaArtefacte(s, L.map((o) => ({ ...o, rar: 0 }))).id].mena, m, `a igual raresa: ${hero} ${seed}`);
    }
  }
});

test('l’Eixam: en una nit jugada, les reaccions arriben aviat, són sovint i fan cadenes llargues', () => {
  const L = [['fanaler', 5], ['roc', 4], ['arna', 6]].map(([hero, seed]) => {
    let primera = 0;
    const { s } = play({ hero, seed }, { max: 400, onEvent: (e, q) => { if (e.t === 'reaccio' && !primera) primera = q.t; } });
    return { hero, primera, total: s.re.total, t: s.t, max: s.re.cadena.max, menes: Object.keys(s.re.n).length };
  });
  const com = JSON.stringify(L);
  assert.ok(L.every((o) => o.primera > 0 && o.primera < 75), com);
  assert.ok(L.every((o) => o.total / o.t > 0.3) && L.some((o) => o.max >= 25), com);
}, true);

// ---------- L'Eixam: l'or, els cofres del camp i les troballes ----------

const diuen = (L, id) => L.filter((v) => v.t === 'tro' && v.id === id);

test('l’Eixam, les troballes: n’hi ha de quatre rareses, cada una amb dibuix, text en tres idiomes i una xifra que creix', () => {
  const per = [0, 0, 0, 0];
  const noms = new Set();
  for (const id of TRO.TROB_IDS) {
    const d = TRO.TROBALLES[id];
    per[d.rar]++;
    noms.add(d.name);
    assert.ok(hasIcon(TRO.iconaDe(id)), `${id}: dibuix`);
    assert.ok(TEXTS[d.name] && TEXTS[d.desc] && TEXTS[d.desc].every((t) => t.includes('{x}')), `${id}: textos`);
    assert.ok(d.desc.includes('{x}') && d.desc.endsWith('.') && d.desc.length < 100, id);
    // Dues valen més que una
    const [u, dos] = [1, 2].map((n) => TRO.xifra(id, n));
    assert.ok(Number.isFinite(u) && u > 0 && (['calze', 'esquella', 'capsa'].includes(id) ? dos < u : dos > u), `${id}: ${u} → ${dos}`);
    assert.ok(d.x || [d.st, d.prob].filter(Boolean).length === 1, `${id}: d’on surt la xifra`);
  }
  assert.equal(noms.size, TRO.TROB_IDS.length);
  assert.deepEqual(per, [12, 9, 7, 5]);
  assert.ok(per[0] > per[1] && TRO.RARESES.every((r) => TEXTS[r.name] && /^#[0-9a-f]{6}$/.test(r.color)));
  // Hi ha una rara per a cada mena: totes les reaccions es poden buscar també amb troballes
  assert.deepEqual(TRO.TROB_IDS.map((id) => TRO.TROBALLES[id].mena).filter(Boolean).sort(), Object.keys(ED.MENES).sort());
  // Les probabilitats s'acumulen cada cop menys, i mai no arriben al cent per cent
  assert.ok(TRO.part(0.1, 1) > 0.09 && TRO.part(0.1, 2) < 2 * TRO.part(0.1, 1) && TRO.part(0.5, 99) < 1);
});

test('l’Eixam, els cofres del camp: s’obren acostant-s’hi amb prou or, cada un és més car, i no es tornen a omplir', () => {
  const s = nit();
  const c = s.cofres[0];
  assert.ok(Math.hypot(c.x - s.hero.x, c.y - s.hero.y) < 100, 'el primer és a prop d’on es comença');
  assert.ok(Math.hypot(c.x - s.lamps[0].x, c.y - s.lamps[0].y) > 25, 'i no enganxat al fanal');
  const preus = Array.from({ length: 12 }, (_, n) => TRO.preu({ mapa: 0, tro: { nMapa: n }, rebaixa: 0 }));
  assert.equal(preus[0], TRO.COFRE.preu[0]);
  assert.ok(preus.every((p, i) => !i || p > preus[i - 1]) && preus[11] > 25 * preus[0], preus.join(' '));
  // A cada mapa es torna a començar, però més amunt
  for (const m of [1, 2]) assert.equal(TRO.preu({ mapa: m, tro: { nMapa: 0 }, rebaixa: 0 }), TRO.COFRE.preu[0] * TRO.COFRE.mapa[m]);
  // Sense prou or, diu què falta (un sol cop) i no s'obre
  const alCostat = () => ([s.hero.x, s.hero.y] = [c.x + 6, c.y + 8]);
  s.gold = 13;
  alCostat();
  let L = mira(s, 1);
  assert.deepEqual(L.filter((v) => v.t === 'falta').map((v) => v.n), [1]);
  assert.ok(!s.cofres[0].obert && s.tro.cua === 0);
  // Amb prou, sí: es paga i queda per ensenyar el que hi ha a dins
  s.gold = 20;
  L = mira(s, 0.1);
  assert.deepEqual(L.filter((v) => v.t === 'cofre').map((v) => [v.preu, v.franc]), [[14, false]]);
  assert.deepEqual([s.gold, s.tro.oberts, s.tro.vistos, s.tro.cua, TRO.preu(s)], [6, 1, 1, 1, TRO.COFRE.preu.reduce((a, b) => a + b)]);
  const [g] = EIX.obreCofre(s);
  assert.ok(g.k === 'tro' && g.n === 1 && TRO.TROBALLES[g.id]);
  assert.deepEqual([s.tro.cua, s.tro.total, s.tro.ordre], [0, 1, [g.id]]);
  // Anar-se'n lluny i tornar no l'omple
  s.gold = 999;
  s.hero.x += 900;
  passa(s, 0.1);
  s.hero.x -= 900;
  alCostat();
  passa(s, 0.3);
  assert.ok(s.cofres.find((q) => q.id === c.id).obert && s.tro.vistos === 1);
  // Per tot el camp n'hi ha: de mitjana, més d'un a cada pantalla i mitja, i mai a sobre d'una altra cosa
  for (const lloc of MAPES) {
    let n = 0;
    for (let i = -12; i < 12; i++) for (let j = -12; j < 12; j++) {
      const Ls = CAMP.solar(11, i, j, lloc);
      const q = TRO.delSolar({ seed: 11 }, i, j, Ls);
      if (!q) continue;
      n++;
      assert.ok(Ls.every((o) => CAMP.vora(o, q.x, q.y).d >= 15), `${lloc} ${i},${j}`);
      assert.deepEqual(TRO.delSolar({ seed: 11 }, i, j, Ls), q, 'sempre és al mateix lloc');
    }
    assert.ok(n > 90 && n < 144, `${lloc}: ${n} cofres en 144 blocs`);
  }
});

test('l’Eixam, l’or: cada enemic en deixa, els forts més, i val més amb la Moneda foradada', () => {
  const s = nit();
  const mata = (type) => {
    const abans = s.gold;
    EIX.fereix(s, gent(s, type, 80, 0), 1e6, { by: 'x' });
    return s.gold - abans;
  };
  // Al principi en venen més i cada un dona una mica menys; d'aquí a una estona, el que val de debò
  const [mort, fort] = [TRO.COFRE.mort, TRO.COFRE.fort];
  const deu = Array.from({ length: 10 }, () => mata('rata')).reduce((a, n) => a + n, 0);
  assert.ok(deu < 10 * mort && deu >= 6 * mort && mata('banyut') >= fort, `${deu}`);
  EIX.posaHora(s, ED.VIATGE.dura * 0.9);
  s.gold = s.tro.guanyat = Math.round(s.gold);
  assert.deepEqual([mata('rata'), mata('banyut')], [mort, fort]);
  porta(s, 'foradada', 5); // +60 %: en deu enemics, sis monedes més
  let n = 0;
  for (let i = 0; i < 10; i++) n += mata('rata');
  assert.equal(n, 16);
  assert.equal(s.tro.guanyat, s.gold);
  // El que val un grapat puja amb el preu dels cofres: a mitja nit no queda en res
  assert.equal(TRO.grapat(s, 1), 14);
  s.tro.nMapa = 8;
  assert.equal(TRO.grapat(s, 0.5), Math.round(TRO.preu(s) / 2));
});

test('l’Eixam, les troballes: les bones surten poc, la sort les porta i, si fa massa que no en surt cap, també', () => {
  const conta = (prep) => {
    const s = nit();
    s.t = TRO.COFRE.ple;
    if (prep) prep(s);
    const per = [0, 0, 0, 0];
    let k = 1;
    const r = () => ((k = (k * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 6000; i++) per[TRO.TROBALLES[TRO.una(s, r)].rar]++;
    return per.map((n) => n / 60);
  };
  // Als primers minuts, menys: les bones van arribant
  const inici = conta((s) => (s.t = 0));
  const net = conta();
  assert.ok(inici[0] > net[0] + 10 && inici[2] < net[2] / 2 && inici[3] === 0, inici.join(' '));
  assert.ok(Math.abs(net[0] - 58) < 3 && Math.abs(net[1] - 26) < 3 && Math.abs(net[2] - 12.5) < 2 && Math.abs(net[3] - 3.5) < 1, net.join(' '));
  const sort = conta((s) => porta(s, 'ferradura', 3));
  const seca = conta((s) => (s.tro.seca = 6));
  const casa = conta((s) => (s.sort = 3));
  for (const L of [sort, seca, casa]) assert.ok(L[2] + L[3] > 1.25 * (net[2] + net[3]) && L[0] < net[0], L.join(' '));
  // Les que tenen un màxim deixen de sortir quan s'hi arriba
  const s = porta(nit(), 'espero', 8);
  let k = 7;
  const r = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 400; i++) assert.notEqual(TRO.una(s, r, [1, 0, 0, 0]), 'espero');
});

test('l’Eixam, les troballes comunes: cada una suma el que diu', () => {
  const st = (id, n = 1) => porta(nit(), id, n).st;
  const net = nit().st;
  for (const [id, k, v] of [['llima', 'dmg', 0.06], ['pendol', 'cad', 0.06], ['espero', 'spd', 0.05], ['lupa', 'area', 0.06], ['dau', 'crit', 0.04], ['candela', 'xp', 0.08], ['salabret', 'mag', 0.3], ['foradada', 'or', 0.12], ['ullal', 'fort', 0.14], ['morter', 'reac', 0.12]]) {
    for (const n of [1, 3]) assert.ok(Math.abs(st(id, n)[k] - net[k] - v * n) < 1e-9, `${id} ×${n}: ${net[k]} → ${st(id, n)[k]}`);
    assert.equal(TRO.xifra(id, 3), Math.round(300 * v), id);
  }
  // El pa dona un cor més, i ve ple
  const p = nit();
  p.hero.hp -= 3;
  const [hp, max] = [p.hero.hp, p.hero.maxHp];
  porta(p, 'pa');
  assert.deepEqual([p.hero.maxHp, p.hero.hp], [max + 2, hp + 2]);
  // El didal esquiva alguns cops, sense gastar res més
  const d = porta(nit({ hp: 9999 }), 'didal', 6);
  let [fora, cops] = [0, 0];
  for (let i = 0; i < 300; i++) {
    d.hero.inv = 0;
    d.foes.length = 0;
    gent(d, 'rata', d.hero.x + 3, d.hero.y, { stun: 0, cd: 0 });
    const L = mira(d, 1 / 60);
    fora += diuen(L, 'didal').length;
    cops += L.filter((v) => v.t === 'mal').length;
  }
  const part = fora / (fora + cops);
  assert.ok(fora + cops > 250 && Math.abs(part - TRO.xifra('didal', 6) / 100) < 0.08, `${fora} esquivats de ${fora + cops}`);
  // L'ullal i el morter fan el que diuen
  const mal = (id, n, type, o) => {
    const s = porta(nit(), id, n);
    const e = gent(s, type, 80, 0, dur);
    EIX.fereix(s, e, 100, { by: 'x', ...o });
    return 1e6 - e.hp;
  };
  assert.ok(Math.abs(mal('ullal', 2, 'banyut') / mal('ullal', 2, 'rata') - 1.28) < 0.01);
  assert.ok(Math.abs(mal('morter', 5, 'rata', { re: 'vapor' }) / mal('morter', 5, 'rata') - 1.6) < 0.01);
});

test('l’Eixam, les troballes poc comunes: calze, clau, ploma, abrulls, corn, sorra, cinyell i mirall', () => {
  // Calze: cada noranta enemics morts, mig cor
  const a = porta(nit(), 'calze');
  a.hero.hp = 2;
  for (let i = 0; i < 89; i++) EIX.fereix(a, gent(a, 'rata', 90, 0), 1e6, { by: 'x' });
  assert.equal(a.hero.hp, 2);
  EIX.fereix(a, gent(a, 'rata', 90, 0), 1e6, { by: 'x' });
  assert.equal(a.hero.hp, 3);
  // Clau: una part dels cofres del camp no es paguen, i el preu no puja
  const b = porta(nit({ hp: 9999 }), 'clau', 8);
  let francs = 0;
  for (let i = 0; i < 60; i++) {
    b.gold = 1e6;
    b.tro.fix.push({ id: `x${i}`, x: 200 + 40 * i, y: 0 });
  }
  for (let i = 0; i < 60; i++) {
    [b.hero.x, b.hero.y] = [200 + 40 * i, 4];
    b.on = '';
    b.foes.length = 0;
    for (const v of mira(b, 2 / 60)) if (v.t === 'cofre') francs += v.franc ? 1 : 0;
    while (b.tro.cua) EIX.obreCofre(b);
    b.tro.n.clau = 8;
  }
  assert.ok(b.tro.vistos >= 55 && b.tro.francs === francs && b.tro.oberts === b.tro.vistos - francs, `${b.tro.vistos} cofres, ${francs} de franc`);
  assert.ok(francs / b.tro.vistos > 0.35 && francs / b.tro.vistos < 0.75, `${francs} de ${b.tro.vistos}`);
  // Ploma: després d'un cop, corre més
  const corre = (n) => {
    const s = porta(nit({ hp: 9999 }), 'ploma', n);
    gent(s, 'rata', s.hero.x + 4, s.hero.y, { stun: 0, cd: 0 });
    passa(s, 0.1);
    assert.ok(s.hurtN === 1);
    s.foes.length = 0;
    const x0 = s.hero.x;
    passa(s, 1, { x: 1, y: 0 });
    return s.hero.x - x0;
  };
  assert.ok(corre(1) > corre(0) * 1.35);
  // Abrulls: en deixa caminant, fins a un màxim, i claven qui els trepitja
  const c = porta(nit(), 'abrulls');
  passa(c, 6, { x: 0, y: -1 });
  assert.equal(c.tro.abrulls.length, TRO.xifra('abrulls', 1));
  const t = c.tro.abrulls[4];
  const e = gent(c, 'rata', t.x, t.y, dur);
  const L = mira(c, 0.05);
  assert.ok(diuen(L, 'abrulls').length === 1 && e.hp < 1e6 - 25 && c.by.abrulls > 0 && e.slow > 0);
  assert.equal(c.tro.abrulls.length, TRO.xifra('abrulls', 1) - 1, 'cada un serveix un cop');
  // Corn: en obrir un cofre, ataca més de pressa una estona
  const g = porta(nit(), 'corn');
  const cad = g.st.cad;
  g.gold = 14;
  [g.hero.x, g.hero.y] = [g.cofres[0].x, g.cofres[0].y + 6];
  passa(g, 0.1);
  assert.ok(Math.abs(g.st.cad - cad - 0.4) < 1e-9);
  passa(g, TRO.xifra('corn', 1) + 0.2);
  assert.ok(Math.abs(g.st.cad - cad) < 1e-9, 'i després s’acaba');
  // Rellotge de sorra: la cadena aguanta més
  const aguanta = (n) => {
    const s = porta(nit(), 'sorra', n);
    reacciona(s, 'vapor', gent(s, 'taut', 60, 0, dur));
    passa(s, 1 / 60);
    return s.re.cadena.T;
  };
  assert.ok(Math.abs(aguanta(2) / aguanta(0) - 1.6) < 1e-6);
  // Cinyell: com menys vida, més mal
  const h = porta(nit({ hp: 10 }), 'cinyell', 2);
  const cop = () => {
    const f = gent(h, 'rata', 80, 0, dur);
    EIX.fereix(h, f, 100, { by: 'x' });
    return 1e6 - f.hp;
  };
  const ple = cop();
  h.hero.hp = 2; // en falten quatre
  assert.ok(Math.abs(cop() / ple - 1.56) < 0.01);
  // Mirall: una part dels atacs surten dues vegades
  const surten = (n) => {
    const s = porta(nit({}, [['fona', 2]]), 'mirall', n);
    gent(s, 'taut', 70, 0, dur);
    let k = 0;
    for (const v of mira(s, 40, { x: 0, y: 0 })) if (v.t === 'tro' && v.id === 'mirall') k++;
    return k;
  };
  assert.ok(surten(0) === 0 && surten(5) > 3, `${surten(5)}`);
});

test('l’Eixam, les troballes rares: n’hi ha una per a cada mena, i totes fan mal i reaccions', () => {
  // Petard: qui mor esclata, i d'un en pot sortir un altre
  const a = porta(nit(), 'petard', 60);
  const L0 = rotllana(a, 9, 80, 0, { hp: 5, maxHp: 5, mass: 1 });
  EIX.fereix(a, L0[0], 50, { by: 'x' });
  let L = mira(a, 2);
  assert.ok(diuen(L, 'petard').length >= 3 && a.by.petard > 0 && a.foes.length <= 6, `${diuen(L, 'petard').length} petards, en queden ${a.foes.length}`);
  // Bola de neu: glaça
  const prova = (id, n, cops = 60) => {
    const s = porta(nit(), id, n);
    const G = rotllana(s, 6, 80, 0);
    let ev = [];
    for (let i = 0; i < cops; i++) {
      EIX.fereix(s, G[0], 10, { by: 'x' });
      ev = ev.concat([...s.events], mira(s, 0.25));
    }
    return { s, G, n: diuen(ev, id).length, ev };
  };
  const neu = prova('neu', 10);
  assert.ok(neu.n > 8 && neu.s.by.neu > 0 && neu.G[0].gel > 0, `neu ${neu.n}`);
  const amp = prova('ampolla', 6);
  assert.ok(amp.n > 8 && amp.s.by.ampolla > 0 && amp.G.slice(1).some((e) => e.hp < 1e6) && amp.ev.some((v) => v.t === 'llampec'), `ampolla ${amp.n}`);
  // Bolet: un núvol de verí on ha mort algú
  const b = porta(nit(), 'bolet', 80);
  const [p, veina] = rotllana(b, 2, 80, 0);
  Object.assign(p, { hp: 5, maxHp: 5 });
  EIX.fereix(b, p, 50, { by: 'x' });
  assert.ok(b.pools.some((q) => q.k === 'bolet'));
  passa(b, 2);
  assert.ok(veina.hp < 1e6 && b.by.bolet > 0 && veina.mena === 'veri', 'el del costat hi queda emmetzinat');
  passa(b, 3);
  assert.ok(!b.pools.some((q) => q.k === 'bolet'), 'i al cap d’una estona s’esvaeix');
  // Navalla: els cops de triple mal tallen els del costat
  const nav = prova('navalla', 14);
  assert.ok(nav.n > 20 && nav.s.by.navalla > 0 && nav.G.slice(1).every((e) => e.hp < 1e6), `navalla ${nav.n}`);
  // Esquella: cada tants segons, només si hi ha algú a prop
  const c = porta(nit(), 'esquella');
  assert.equal(diuen(mira(c, 12), 'esquella').length, 0, 'no toca per a ningú');
  const f = gent(c, 'rata', 30, 0, { stun: 0, hp: 1e6, maxHp: 1e6 });
  L = mira(c, 0.1);
  assert.ok(diuen(L, 'esquella').length === 1 && c.by.esquella > 0 && f.kx > 0 && f.stun > 0);
  // Capsa: cada trenta, una ànima que en busca d'altres
  const d = porta(nit(), 'capsa');
  const dolent = gent(d, 'taut', 60, 0, dur);
  for (let i = 0; i < 30; i++) EIX.fereix(d, gent(d, 'rata', 90, 0), 1e6, { by: 'x' });
  assert.equal(d.ghosts.filter((g) => g.k === 'anima').length, 1);
  passa(d, 2);
  assert.ok(d.by.capsa > 0 && dolent.hp < 1e6);
  // I la mena de cada una reacciona amb la d'un altre atac
  const r = porta(nit(), 'esquella');
  const g = gent(r, 'taut', 30, 0, dur);
  marcat(r, g, 'foc');
  r.tro.toc = 99;
  assert.ok(mira(r, 0.2).some((v) => v.t === 'reaccio'));
  // Portar-ne una també compta quan una carta diu amb què combina
  assert.ok(EIX.menesDutes(r).has('cop'));
});

test('l’Eixam, les troballes llegendàries: brasa, corona, doble fons, dalla i lluna', () => {
  // Cor de brasa: aixeca un cop
  const a = porta(nit(), 'brasa');
  assert.equal(a.revives, 1);
  a.hero.hp = 1;
  gent(a, 'rata', a.hero.x + 3, a.hero.y, { stun: 0, cd: 0 });
  passa(a, 0.3);
  assert.ok(a.phase === 'joc' && a.revives === 0 && a.hero.hp > 1);
  // Corona: més mal per cada troballa que es porta, ella inclosa
  const b = porta(nit(), 'corona');
  const u = b.st.dmg;
  porta(b, 'salabret', 9);
  assert.ok(Math.abs(b.st.dmg - u - 0.27) < 1e-9);
  // Doble fons: en una bona part dels cofres del camp hi ha dues coses, i mai en els que no són del camp
  const c = porta(nit(), 'doblefons', 2);
  let dobles = 0;
  for (let i = 0; i < 80; i++) dobles += EIX.obreCofre(c).length === 2 ? 1 : 0;
  assert.ok(dobles > 30 && dobles < 80 && c.tro.dobles === dobles, `${dobles}`);
  // Dalla: mata a l'instant, i als forts els fa deu vegades més mal
  const d = porta(nit(), 'dalla', 9);
  let morts = 0;
  let cops = 0;
  for (let i = 0; i < 400; i++) {
    d.t += 0.3;
    const e = gent(d, 'taut', 80, 0, { hp: 1e6, maxHp: 1e6 });
    EIX.fereix(d, e, 1, { by: 'x' });
    cops++;
    if (e.dead) morts++;
    d.foes.length = 0;
  }
  assert.ok(morts > 20 && morts < 90, `${morts} de ${cops}`);
  const gros = gent(d, 'banyut', 80, 0, dur);
  let top = 0;
  for (let i = 0; i < 200; i++) {
    d.t += 0.3;
    const abans = gros.hp;
    EIX.fereix(d, gros, 100, { by: 'x' });
    top = Math.max(top, abans - gros.hp);
  }
  assert.ok(!gros.dead && top >= 990 && top < 3500, `${top}`);
  // Bocí de lluna: algunes reaccions passen dos cops, i el segon no en porta cap altre
  const reac = (n) => {
    const s = porta(nit(), 'lluna', n);
    const e = gent(s, 'taut', 60, 0, dur);
    let k = 0;
    for (let i = 0; i < 40; i++) {
      reacciona(s, 'vapor', e);
      k += mira(s, 0.5).filter((v) => v.t === 'reaccio').length;
    }
    return k;
  };
  assert.equal(reac(0), 40);
  const k = reac(2);
  assert.ok(k > 48 && k <= 80, `${k}`);
});

test('l’Eixam, els cofres que no es paguen: pugen el que es porta, sempre de poc comú en amunt', () => {
  const s = nit({}, [['tall', 2], ['orbes', 1]]);
  const puja = () => EIX.openChest(s, 1)[0];
  // Primer, els que encara han de canviar de forma
  for (let i = 0; i < 3; i++) assert.ok(puja().lvl > 1 && s.slots.every((a) => !a.mes));
  assert.ok(s.slots.every((a) => a.lvl === EIX.MAX_LVL));
  const a0 = JSON.stringify(s.slots.map((a) => a.m));
  const g = puja();
  assert.ok(g.mes === 1 && g.rar >= 1 && g.canvis.length > 0 && JSON.stringify(s.slots.map((a) => a.m)) !== a0);
  // El que diu que ha canviat és el que hi ha ara
  for (const c of g.canvis) assert.ok(Math.abs(PUJ.numeros(s, c.id, 3, s.slots.find((a) => a.ids[0] === g.id).m[c.id])[c.k] - c.ara) < 1e-9, JSON.stringify(c));
  // Si no hi ha res que pugui pujar, una troballa
  const u = nit({}, [['botes', 3]]);
  u.slots[0].m = { botes: { '+spd': 99 } };
  const t = EIX.openChest(u, 1)[0];
  assert.ok(t.k === 'tro' && u.tro.n[t.id] === 1);
  // De tant en tant, tres de cop, i no repeteix artefacte
  let tres = 0;
  for (let i = 0; i < 300; i++) {
    const G = EIX.openChest(nit({ seed: i + 1 }, [['tall', 3], ['orbes', 3], ['cor', 3]]));
    if (G.length !== 3) continue;
    tres++;
    assert.equal(new Set(G.map((x) => x.id)).size, 3);
  }
  assert.ok(Math.abs(tres / 300 - TRO.COFRE.tres) < 0.07, `${tres} de 300`);
});

test('l’Eixam, cada tres nivells passat el 3, la pujada d’un artefacte val el doble, amb qualsevol raresa', () => {
  const [cada, mes] = PUJ.PUJA.fita;
  assert.deepEqual([cada, mes], [3, 2]);
  // Els mateixos daus, amb un nivell que val el doble i amb un altre que no
  const pas = (nivells, rar) => {
    const s = nit({}, [['tro', 3 + nivells]]);
    const [a] = s.slots;
    a.m = {};
    const o = EIX.carta(s, 'tro', rar, () => 0.3);
    return { fita: PUJ.esFita(o), nv: PUJ.nivell(o), m: o.m.tro };
  };
  for (const rar of [0, 1, 2, 3]) {
    const [un, dos] = [pas(1, rar), pas(2, rar)];
    assert.ok(un.nv === 5 && !un.fita && dos.nv === 6 && dos.fita, JSON.stringify([un, dos]));
    for (const k in un.m) assert.ok(Math.abs(dos.m[k] - 2 * un.m[k]) < 1e-9 || dos.m[k] === PUJ.pasDe('tro', k)[1], `${rar} ${k}: ${un.m[k]} i ${dos.m[k]}`);
  }
  // Fins al 3, on ja canvia de forma, cap; i després, el 6, el 9, el 12…
  assert.deepEqual([1, 2, 3].map((lvl) => PUJ.esFita({ lvl, mes: 0 })), [false, false, false]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((m) => PUJ.esFita({ lvl: 3, mes: m })), [3, 6, 9]);
});

test('l’Eixam, les troballes: es desen amb la nit, i una nit desada amb la versió d’abans es pot reprendre', () => {
  const s = EIX.create({ seed: 12, hero: 'arlequi', hp: 9999 });
  for (const id of TRO.TROB_IDS) EIX.troba(s, id);
  s.gold = 500;
  const b = createBot(s);
  const juga = (q, bot, secs) => {
    for (let i = 0; i < secs * 60; i++) {
      EIX.step(q, think(bot));
      q.events.length = 0;
      while (q.pending > 0) EIX.take(q, EIX.offers(q)[0]);
      while (q.tro.cua) EIX.obreCofre(q);
      if (q.forge) EIX.claim(q);
    }
  };
  juga(s, b, 30);
  assert.ok(s.tro.total > TRO.TROB_IDS.length, 'n’ha obert algun');
  const text = EIX.desa(s);
  const u = EIX.repren(text, s.view);
  assert.equal(EIX.desa(u), text);
  assert.deepEqual([u.tro.n, u.st, u.cofres.map((c) => [c.id, c.obert])], [s.tro.n, s.st, s.cofres.map((c) => [c.id, c.obert])]);
  const [b1, b2] = [createBot(s), createBot(u)];
  juga(s, b1, 8);
  juga(u, b2, 8);
  assert.equal(EIX.desa(u), EIX.desa(s));
  // D'una versió sense cofres del camp, i amb menys coses apuntades de les reaccions
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 2 })));
  delete vell.tro;
  delete vell.re.altres;
  const r = EIX.repren(JSON.stringify(vell));
  assert.ok(r.tro.total === 0 && Array.isArray(r.re.altres) && r.cofres.length > 0);
  passa(r, 2, { x: 1, y: 0 });
});

test('l’Eixam, les troballes: el receptari les apunta el primer cop, amb un vidre, i dues proeses les compten', () => {
  const save = META.newSave();
  const abans = save.granats;
  assert.ok(PROESA.trobada(save, 'llima') && !PROESA.trobada(save, 'llima') && !PROESA.trobada(save, 'drac'));
  assert.deepEqual([save.granats - abans, PROESA.trobades(save), save.trob.llima], [PROESA.PREMI_TROBALLA, 1, 2]);
  assert.deepEqual(META.normalize({ ...JSON.parse(JSON.stringify(save)), trob: { llima: 3, drac: 1, petard: -2 } }).trob, { llima: 3 });
  assert.deepEqual(META.normalize({}).trob, {});
  // Descobrir-les totes, i obrir-ne trenta en un viatge
  assert.equal(ED.PROESES.troballes.n, TRO.TROB_IDS.length);
  for (const id of TRO.TROB_IDS) PROESA.trobada(save, id);
  const got = META.bankSwarm(save, { t: 300, kills: 10, cofres: 30 });
  assert.deepEqual(got.proeses.sort(), ['cofres', 'colles', 'troballes']); // la segona és la que obre el Ninot
  for (const id of ['cofres', 'troballes']) assert.ok(TEXTS[ED.PROESES[id].name] && TEXTS[ED.PROESES[id].desc] && hasIcon(ED.PROESES[id].icon), id);
});

test('l’Eixam: el jugador automàtic va a buscar els cofres del camp i n’obre una dotzena bona en set minuts', () => {
  const L = [['fanaler', 3], ['roc', 4], ['arna', 5]].map(([hero, seed]) => play({ hero, seed, hp: 40 }, { max: 420 }));
  const com = L.map(({ s, log }) => `${s.hero.type}: ${s.tro.vistos} cofres, ${s.tro.total} troballes, el primer als ${log.cofres[0] && log.cofres[0][0].toFixed(0)} s`).join(' · ');
  assert.ok(L.every(({ s, log }) => s.tro.vistos >= 7 && s.tro.total >= s.tro.vistos && log.cofres[0][0] < 45), com);
}, true);

test('l’Eixam: per més que s’allargui un mapa, els esbarts i els forts no hi posen enemics sense límit', () => {
  for (const id of ['cementiri', 'panta', 'farga']) {
    for (const [ple, mes] of [[40, true], [EIX.R.max + 60, false]]) {
      const s = nit({ seed: 3, nit: id });
      EIX.posaHora(s, 170);
      for (let i = 0; i < ple; i++) gent(s, ED.NITS[id].primers, s.hero.x + 400 + (i % 40) * 9, s.hero.y + 400 + Math.floor(i / 40) * 9);
      const n = s.foes.length;
      let max = 0;
      for (let k = 0; k < 6; k++) {
        s.clock.flock = s.clock.elite = 0;
        EIX.step(s, { x: 0, y: 0 });
        max = Math.max(max, s.foes.length);
      }
      assert.ok(mes ? max > n + 3 : max <= n, `${id}: de ${n} a ${max}`);
    }
  }
});

// ---------- L'Eixam: que es vegi què fas ----------

import * as MOSTRA from '../web/js/eixam-mostra.js';
import * as COMPTE from '../web/js/eixam-compte.js';

const ATAQUEN = Object.keys(ED.ARTEFACTES).filter((id) => !ED.ARTEFACTES[id].tal);
// Una mostra que corre uns segons: quants cops hi ha hagut, quants enemics han caigut i quants n'hi ha hagut alhora
const mostraA = (o, segons = 7) => {
  const M = MOSTRA.crea({ nit: 'cementiri', hero: 'fanaler', power: 1, seed: 7, alt: 1.3, ...o });
  const r = { M, cops: 0, morts: 0, gent: 0, ferit: false };
  for (let i = 0; i < segons * 60; i++) {
    MOSTRA.pas(M, 1 / 60);
    for (const ev of M.s.events.splice(0)) {
      if (ev.t === 'cop') r.cops++;
      if (ev.t === 'mort') r.morts++;
    }
    r.gent = Math.max(r.gent, M.s.foes.length);
    if (M.s.phase !== 'joc' || M.s.hero.hp <= 0) r.ferit = true;
  }
  return r;
};

test('l’Eixam, les mostres: cada artefacte que ataca i cada fusió hi pica i hi tomba algú, i l’heroi no hi cau mai', () => {
  for (const id of [...ATAQUEN, ...Object.keys(ED.RECEPTES)]) {
    const own = !!ED.RECEPTES[id];
    const r = mostraA(own ? { a: EIX.fusio(id) } : { o: { id, lvl: 1, rar: 0 } });
    assert.ok(r.cops >= 4 && r.morts >= 1, `${id}: ${r.cops} cops i ${r.morts} caiguts`);
    assert.ok(r.gent <= 8 && !r.ferit, `${id}: ${r.gent} enemics`);
    // Només hi pica ell (i el molinet, si s'atura); cap troballa, cap tret, cap fanal
    const altres = Object.keys(r.M.s.by).filter((by) => !['fuetada', id].includes(by) && !by.startsWith('r_'));
    assert.deepEqual(altres.filter((by) => !(own && ED.RECEPTES[id].from.includes(by))), [], id);
  }
  // Un talismà no ataca: no té mostra. Dos artefactes fosos, sí, si n'hi ha un que ataca
  assert.ok(Object.keys(ED.ARTEFACTES).every((id) => MOSTRA.enTe([id]) === !ED.ARTEFACTES[id].tal));
  assert.ok(MOSTRA.enTe(['pedra', 'tall']) && MOSTRA.enTe(['volca']) && !MOSTRA.enTe(['pedra', 'molla']));
});

test('l’Eixam, les mostres: no toquen res de la partida, i la d’una pujada ja porta els números nous', () => {
  const s = nit({ seed: 4 }, [['tall', 3], ['orbes', 2]]);
  passa(s, 3, { x: 1, y: 0 });
  const a = s.slots.find((q) => q.ids[0] === 'tall');
  const o = EIX.carta(s, a.ids[0], 3); // fer la targeta sí que tira els daus de la partida; ensenyar-la, no
  const abans = EIX.desa(s);
  const { M } = mostraA({ a, o, power: s.power }, 2);
  assert.equal(EIX.desa(s), abans);
  assert.equal(M.s.slots.length, 1);
  assert.equal(PUJ.nivell(M.s.slots[0]), PUJ.nivell(a) + 1);
  EIX.take(s, o);
  assert.deepEqual([M.s.slots[0].lvl, M.s.slots[0].mes || 0, M.s.slots[0].m], [a.lvl, a.mes || 0, a.m]);
});

test('l’Eixam, qui ha fet el mal: les parts sumen tot el mal, de més a menys, i tot el que pot picar té nom, icona i color', () => {
  const mira = (by, hero) => {
    const f = COMPTE.font(by, hero);
    assert.ok(f && TEXTS[f.name] && hasIcon(f.icon) && /^#/.test(f.color), `${hero}: ${by}`);
  };
  for (const hero of Object.keys(ED.TRETS)) for (const by of [...ATAQUEN, ...Object.keys(ED.RECEPTES), ...Object.keys(ED.REACCIONS).map((r) => `r_${r}`), 'fuetada', 'fanal', 'bomba', 'tret']) mira(by, hero);
  for (const [hero, seed] of [['cremallot', 5], ['vibria', 6], ['escuder', 7]]) {
    const { s } = play({ hero, seed, hp: 40 }, { max: 200 });
    const L = COMPTE.repartiment(s);
    for (const by in s.by) mira(by, hero);
    assert.ok(L.length > 3 && Math.abs(L.reduce((t, q) => t + q.part, 0) - 1) < 1e-9, hero);
    assert.ok(L.every((q, i) => q.part > 0 && (!i || q.part <= L[i - 1].part)), hero);
    assert.ok(L.some((q) => q.by === 'fuetada'));
    const de = s.slots.map((q) => COMPTE.partDe(s, q.ids));
    assert.ok(de.every((k) => k >= 0 && k <= 1) && de.some((k) => k > 0.02), hero);
  }
  assert.deepEqual(COMPTE.repartiment(nit({ seed: 1 })), []);
}, true);

// ---------- L'Eixam: els llocs del camp i les coses que cauen ----------

import * as INDR from '../web/js/eixam-indrets.js';
const { INDRETS, CAIGUDES, CUES, CAUEN, BUIDA } = INDR;
// Un lloc posat a mà, amb l'heroi a dins del cercle o a fora
const lloc = (k, o = {}, arts = []) => {
  const s = camp({ hp: 9999, ...o }, arts);
  s.cofres = [];
  s.tro.fix = [];
  const l = EIX.posaIndret(s, k, s.hero.x, s.hero.y - 200);
  s.events.length = 0;
  return [s, l];
};
const dins = (s, l) => ([s.hero.x, s.hero.y] = [l.x, l.y + 3]);
const omple = (s, l) => {
  dins(s, l);
  return mira(s, INDRETS[l.k].T + 0.05);
};

test('l’Eixam, els llocs: s’omplen quedant-s’hi dins del cercle, es buiden en sortir-ne i cada un serveix un sol cop', () => {
  for (const k in INDRETS) {
    const d = INDRETS[k];
    const [s, l] = lloc(k);
    passa(s, 1);
    assert.ok(l.c === 0 && !l.dins, `${k}: de lluny no s’omple`);
    dins(s, l);
    const E = mira(s, d.T / 2);
    assert.deepEqual(E.filter((e) => e.t === 'cercle').map((e) => e.k), [k]);
    assert.ok(Math.abs(l.c - 0.5) < 0.02, `${k}: ${l.c}`);
    // Se'n va: es buida, però més a poc a poc que no s'omplia
    s.hero.y += 200;
    passa(s, 0.5);
    assert.ok(Math.abs(l.c - (0.5 - (0.5 * BUIDA) / d.T)) < 0.03, `${k}: ${l.c}`);
    dins(s, l);
    const F = mira(s, d.T);
    assert.deepEqual(F.filter((e) => e.t === 'indret').map((e) => [e.k, e.n]), [[k, 1]]);
    assert.ok(l.fet, k);
    if (s.indrets.tria) EIX.triaAltar(s, EIX.ofertes(s)[0]);
    dins(s, l);
    assert.ok(!mira(s, d.T + 1).some((e) => e.t === 'indret' || e.t === 'cercle'), `${k}: només un cop`);
    // I la pedra no es trepitja
    [s.hero.x, s.hero.y] = [l.x + 1, l.y + d.y];
    passa(s, 0.5);
    assert.ok(Math.hypot(s.hero.x - l.x, s.hero.y - l.y - d.y) >= d.dur, k);
    // Hi ha cercle fora de la pedra: s'hi pot ser sense tocar-la
    assert.ok(d.r > d.dur - d.y + 2 || d.r > d.dur + 6, k);
  }
});

test('l’Eixam, l’altar: tres troballes diferents, sempre les mateixes encara que es desi; se’n tria una o, amb or, totes tres', () => {
  const [s, l] = lloc('altar');
  assert.deepEqual(EIX.ofertes(s), []);
  omple(s, l);
  assert.equal(s.indrets.tria, 'altar');
  const L = EIX.ofertes(s);
  assert.ok(L.length === 3 && new Set(L).size === 3 && L.every((id) => TRO.TROBALLES[id]));
  assert.deepEqual(EIX.ofertes(s), L);
  const r = EIX.repren(EIX.desa(s));
  assert.deepEqual([r.indrets.tria, EIX.ofertes(r)], ['altar', L]);
  // Una que no hi és, no; i sense or, totes tampoc
  s.gold = EIX.preuTotes(s) - 1;
  assert.deepEqual([EIX.triaAltar(s, 'cap'), EIX.triaAltar(s), s.indrets.tria], [[], [], 'altar']);
  assert.deepEqual(EIX.triaAltar(s, L[1]), [{ k: 'tro', id: L[1], n: 1 }]);
  assert.deepEqual([s.indrets.tria, s.tro.total, s.tro.nMapa, EIX.triaAltar(s, L[0])], [null, 1, 0, []]);
  // Totes: costa el mateix que els dos cofres següents, i els cofres del camp també s'apugen
  const [u, m] = lloc('altar');
  omple(u, m);
  const Q = EIX.ofertes(u);
  assert.equal(EIX.preuTotes(u), TRO.preu(u, 1) + TRO.preu(u, 2));
  u.gold = EIX.preuTotes(u) + 7;
  assert.deepEqual(EIX.triaAltar(u).map((o) => o.id), Q);
  assert.deepEqual([u.gold, u.tro.total, u.tro.nMapa, u.indrets.tria], [7, 3, 2, null]);
  // Mentre n'hi ha un que espera, no se n'omple cap més
  const [v, a] = lloc('altar');
  const b = EIX.posaIndret(v, 'altar', a.x + 4, a.y);
  dins(v, a);
  passa(v, INDRETS.altar.T + 1);
  assert.ok(v.indrets.tria && a.fet !== b.fet);
});

test('l’Eixam, l’altar gran: tot el que hi ha és rar o millor, a tots els mapes', () => {
  for (let seed = 1; seed <= 25; seed++) {
    const [s, l] = lloc('gran', { seed, nit: ED.RUTA[seed % 3] });
    omple(s, l);
    const L = EIX.ofertes(s);
    assert.ok(L.length === 3 && L.every((id) => TRO.TROBALLES[id].rar >= 2), `${seed}: ${L}`);
  }
  assert.ok(INDRETS.gran.T > INDRETS.altar.T && INDRETS.gran.totes > INDRETS.altar.totes);
});

test('l’Eixam, la pedra que crida: en surten enemics forts i, quan han caigut tots, deixa un cofre que no es paga i sense res de comú', () => {
  ED.RUTA.slice(0, 3).forEach((nit, mapa) => {
    const [s, l] = lloc('pedra', { nit });
    const E = omple(s, l);
    const n = INDRETS.pedra.forts[mapa];
    const F = s.foes.filter((e) => l.qui.includes(e.id));
    assert.ok(F.length === n && l.qui.length === n && F.every((e) => ED.FOES[e.type].elit), `${nit}: ${F.length}`);
    assert.equal(E.filter((e) => e.t === 'surt').length, n);
    // N'ha caigut un: si n'hi havia més, encara no calla
    F.forEach((e, i) => {
      assert.ok(l.qui && !s.cofres.some((c) => c.premi));
      EIX.fereix(s, e, 1e9, { raw: true });
      passa(s, 0.1);
      if (i < n - 1) assert.ok(l.qui, 'encara en queda un');
    });
    const c = s.cofres.find((o) => o.premi);
    assert.ok(!l.qui && c && Math.hypot(c.x - l.x, c.y - l.y) < 30);
    // Cau de dalt: fins que no és a terra no s'obre, encara que l'heroi hi sigui a sobre
    s.gold = 0;
    [s.hero.x, s.hero.y] = [c.x, c.y];
    s.chests = 0;
    const abans = s.tro.vistos;
    passa(s, TRO.COFRE.cau - 0.2);
    assert.equal(s.tro.vistos, abans);
    const T = mira(s, 0.4);
    assert.ok(T.some((e) => e.t === 'cofre' && e.premi && e.preu === 0), nit);
    assert.deepEqual([s.tro.vistos - abans, s.tro.nMapa, s.gold], [1, 0, 0]);
    for (const o of EIX.obreCofre(s)) assert.ok(TRO.TROBALLES[o.id].rar >= 1, o.id);
  });
});

// ---------- El rànquing (rang.js) ----------

test('el rànquing: dotze a la taula, de menys a més, amb cara i nom', () => {
  const R = RANG.RIVALS;
  assert.equal(R.length, 12);
  assert.equal(RANG.TOTS, 13);
  assert.equal(new Set(R.map((r) => r.id)).size, 12);
  R.forEach((r, i) => assert.ok(Number.isInteger(r.p) && r.p > (i ? R[i - 1].p : 0), r.id));
  // Cada un té la cara dibuixada; i també hi ha la de tots els herois
  for (const r of R) assert.ok(CARES.includes(r.id), r.id);
  for (const id of Object.keys(HEROES)) assert.ok(CARES.includes(id), id);
  // Cada graó costa més que l'anterior, i cap és un salt impossible: passats els primers, entre un quart i mig més
  for (let i = 2; i < R.length; i++) {
    assert.ok(R[i].p - R[i - 1].p >= R[i - 1].p - R[i - 2].p, `${R[i].id}: el graó s’escurça`);
    if (i > 3) assert.ok(R[i].p / R[i - 1].p >= 1.25 && R[i].p / R[i - 1].p <= 1.5, `${R[i].id}: ${R[i].p / R[i - 1].p}`);
  }
});

test('el rànquing: en quin lloc quedes, qui tens a sobre i a qui passes', () => {
  const R = RANG.RIVALS;
  const dalt = R[R.length - 1];
  assert.equal(RANG.lloc(0), 13);
  R.forEach((r, i) => assert.deepEqual([RANG.lloc(r.p - 1), RANG.lloc(r.p)], [13 - i, 12 - i], `${r.id}: empatant, passa`));
  assert.equal(RANG.lloc(1e9), 1);
  assert.deepEqual([RANG.seguent(0).id, RANG.seguent(0).falten], [R[0].id, R[0].p]);
  assert.deepEqual([RANG.seguent(R[0].p).id, RANG.seguent(R[0].p + 0.7).falten], [R[1].id, R[1].p - R[0].p]);
  assert.equal(RANG.seguent(dalt.p), null);
  assert.deepEqual(RANG.passats(R[0].p, R[3].p).map((r) => r.id), [R[1].id, R[2].id, R[3].id]);
  assert.deepEqual(RANG.passats(R[3].p, R[3].p), []);
  // La taula, de dalt a baix, amb tu al mig
  const save = META.newSave();
  const files = (s) => LLISTES.llista(s, 'viatge', 'sempre', 20000).L;
  let T = files(save);
  assert.equal(T.length, 13);
  assert.ok(T[12].jo && T[12].v === 0, 'qui no ha jugat mai hi surt l’últim');
  save.rang = [{ p: R[4].p + 5, g: 0, m: 1, t: 500, k: 100, l: 9, h: 'arlequi' }];
  T = files(save);
  assert.equal(T.findIndex((f) => f.jo), 13 - 6);
  T.forEach((f, i) => assert.ok(f.n === i + 1 && (!i || f.v <= T[i - 1].v), JSON.stringify(f)));
});

test('el rànquing: cada viatge s’hi apunta, en queden cinc, i es diu si és un rècord', () => {
  const save = META.newSave();
  const va = (p, o = {}) => RANG.apunta(save, { p, g: 0, m: 1, a: 'panta', t: 400.9, k: 300, l: 12, h: 'arna', ...o });
  const a = va(4200);
  assert.deepEqual([a.lloc, a.millor, a.curt, a.record, a.passats, a.seguent.id], [11, 4200, false, false, ['porquet', 'titella'], 'mandragora'], 'el primer de tots no és cap rècord');
  const b = va(9000);
  assert.deepEqual([b.lloc, b.curt, b.record, b.passats, b.seguent.falten], [10, false, true, ['mandragora'], 4000]);
  // Un de més fluix no mou el lloc, però també es desa
  const c = va(2000);
  assert.deepEqual([c.lloc, c.millor, c.curt, c.record, c.passats], [10, 9000, true, false, []]);
  assert.deepEqual(save.rang.map((r) => r.p), [9000, 4200, 2000]);
  assert.deepEqual(save.rang[0], { p: 9000, g: 0, m: 1, a: 'panta', t: 400, k: 300, l: 12, h: 'arna' });
  for (const p of [500, 12000.8, 700, 9000]) va(p);
  assert.deepEqual(save.rang.map((r) => r.p), [12000, 9000, 9000, 4200, 2000]);
  // Sense cap punt no hi ha res per apuntar
  const z = va(0);
  assert.deepEqual([save.rang.length, z.curt, z.record], [5, true, false]);
  const nou = META.newSave();
  assert.deepEqual([RANG.apunta(nou, { p: 0 }).lloc, nou.rang], [13, []]);
  // De dalt de tot, no hi ha ningú més
  assert.equal(RANG.apunta(nou, { p: 200000 }).seguent, null);
});

test('el rànquing: el que es desa es repara, i un desat d’abans hi entra amb els rècords que ja tenia', () => {
  const net = (o) => META.normalize(JSON.parse(JSON.stringify({ ...META.newSave(), ...o })));
  const bo = { p: 21000, g: 1, m: 2, a: 'vila', t: 700, k: 4000, l: 31, h: 'roc' };
  assert.deepEqual(net({ rang: [bo] }).rang, [bo]);
  // Trossos trencats: fora els que no tenen punts, i el que no pot ser es deixa al mínim
  assert.deepEqual(net({ rang: [null, 'x', { p: -3 }, { p: 'z' }, { p: 900, g: 7, m: 99, a: 'lluna', t: 'a', l: 0, h: 'ningú' }] }).rang, [{ p: 900, g: 0, m: ED.PASSOS, a: null, t: 0, k: 0, l: 1, h: null }]);
  assert.equal(net({ rang: Array.from({ length: 9 }, (_, i) => ({ ...bo, p: 1000 + i })) }).rang.length, RANG.MARQUES);
  assert.deepEqual(net({ rang: [{ ...bo, p: 10 }, bo] }).rang.map((r) => r.p), [21000, 10]);
  // Un desat de la 0.061: els rècords de cada grau, amb els punts del grau comptats com ara, i un sol cop
  const vell = { ...META.newSave(), rec: { caps: { cementiri: 2, panta: 1, farga: 1, far: 1 }, viatge: { 0: { p: 25000, m: 3, k: 4000, t: 900 }, 1: { p: 6000, m: 1, k: 900 } }, grau: 1 } };
  delete vell.rang;
  const s = META.normalize(JSON.parse(JSON.stringify(vell)));
  assert.deepEqual(s.rang.map((r) => [r.p, r.g, r.m]), [[25000, 0, ED.PASSOS], [6000 * ED.GRAUS[1].punts, 1, 1]]);
  assert.equal(META.tripRec(s, 1).p, 6000 * ED.GRAUS[1].punts);
  const dos = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([dos.rang, dos.rec.viatge], [s.rang, s.rec.viatge], 'tornar-lo a obrir no torna a multiplicar');
});

test('els punts: a més dificultat, més en val cada cosa; els granats, els que s’han recollit', () => {
  const P = ED.GRAUS.map((g) => g.punts);
  assert.equal(P[0], 1);
  P.forEach((p, i) => assert.ok(!i || p > P[i - 1], `grau ${i}`));
  const val = ED.GRAUS.map((g, grau) => {
    const s = nit({ grau });
    const e = gent(s, 'rata', 40, 0);
    passa(s, 1 / 60);
    const p = s.punts;
    EIX.fereix(s, e, 1e6, { raw: true });
    return s.punts - p;
  });
  assert.deepEqual(val, P.map((p) => p * ED.VIATGE.punts.mort));
  // Els granats són els que s'han trobat, a totes les dificultats
  const paga = ED.GRAUS.map((g, grau) => META.bankSwarm(META.newSave(), { grau, t: 300, kills: 1500, punts: 6000 * g.punts, elits: 40, granats: 7 }).granats);
  assert.deepEqual(paga, [7, 7, 7, 7]);
  // I hi queda apuntat amb qui s'hi va
  const save = META.newSave();
  const r = META.bankSwarm(save, { grau: 2, t: 640, kills: 2100, punts: 13500, passats: 1, vencuts: ['cementiri'], level: 22, hero: 'arna', nit: 'vila' });
  assert.deepEqual(save.rang, [{ p: 13500, g: 2, m: 1, a: 'vila', t: 640, k: 2100, l: 22, h: 'arna' }]);
  assert.deepEqual([r.rang.lloc, r.record], [9, false]);
});

test('l’Eixam, l’ídol: els enemics tenen més vida i tot dona més or, llum i punts, fins que s’acaba el viatge', () => {
  const [s, l] = lloc('idol');
  const d = INDRETS.idol;
  const abans = [s.st.or, s.st.xp];
  omple(s, l);
  assert.equal(s.indrets.idols, 1);
  assert.ok(Math.abs(EIX.duresa(s) / EIX.duresa({ ...s, indrets: { ...s.indrets, idols: 0 } }) - 1 - d.hp) < 1e-9);
  assert.ok(Math.abs(s.st.or - abans[0] - d.or) < 1e-9 && Math.abs(s.st.xp - abans[1] - d.xp) < 1e-9);
  // Els punts, també
  const p = s.punts;
  EIX.fereix(s, gent(s, 'rata', s.hero.x + 60, s.hero.y), 1e9, { raw: true });
  assert.ok(Math.abs(s.punts - p - ED.VIATGE.punts.mort * (1 + d.punts)) < 1e-9, `${s.punts - p}`);
  // Passa de mapa i continua valent; la resta de llocs, no
  const u = portalA({ hp: 9999 });
  u.indrets.idols = 2;
  EIX.refresca(u);
  EIX.posaIndret(u, 'altar', 300, 300);
  entra(u);
  passa(u, ED.VIATGE.portal.obre + ED.VIATGE.portal.entra + ED.VIATGE.portal.passa + 0.5);
  assert.deepEqual([u.mapa, u.indrets.idols, u.indrets.L.length], [1, 2, 0]);
  assert.ok(Math.abs(u.st.or - 1 - 2 * d.or) < 1e-9, `${u.st.or}`);
  assert.equal(EIX.repren(EIX.desa(u)).indrets.idols, 2);
});

test('l’Eixam, els llocs surten d’una cua: dos altars alhora com a molt, l’altar gran mai dels primers, i les pedres i l’ídol d’un en un', () => {
  for (const seed of [3, 8, 21]) {
    const s = camp({ seed, hp: 9999 });
    for (const k in CUES) s.indrets.cues[k].t = CUES[k].primer;
    const surten = { altars: [], altres: [] };
    const vist = new Set();
    for (let i = 0; i < 60 * 300; i++) {
      EIX.step(s, { x: 0, y: 0 });
      const vius = (cua) => s.indrets.L.filter((l) => !l.fet && CUES[cua].de.includes(l.k));
      for (const cua in CUES) {
        assert.ok(vius(cua).length <= CUES[cua].vius, `${cua}: ${vius(cua).length}`);
        for (const l of vius(cua)) {
          if (vist.has(l.id)) continue;
          vist.add(l.id);
          surten[cua].push(l.k);
          const D = Math.hypot(l.x - s.hero.x, l.y - s.hero.y);
          assert.ok(D > 100 && D < CUES[cua].prop[0] + CUES[cua].prop[1] + 130, `surt a ${D.toFixed(0)}`);
          assert.ok(!s.cofres.some((c) => Math.hypot(c.x - l.x, c.y - l.y) < 20), 'a sobre d’un cofre');
        }
      }
      // Es fan servir de seguida que surten
      if (i % 120 === 0) for (const l of s.indrets.L) if (!l.fet && s.t - l.t > 3) l.c = 1;
      if (i % 120 === 5) [s.hero.x, s.hero.y] = [s.hero.x, s.hero.y];
      for (const l of s.indrets.L) if (l.c >= 1 && !l.fet) dins(s, l);
      if (s.indrets.tria) EIX.triaAltar(s, EIX.ofertes(s)[0]);
      for (const e of s.foes) if (!e.dead) EIX.fereix(s, e, 1e9, { raw: true });
      s.events.length = s.pending = s.chests = s.tro.cua = 0;
    }
    const quants = (L) => L.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
    const com = JSON.stringify(surten);
    assert.deepEqual(quants(surten.altars), { altar: INDRETS.altar.n, gran: INDRETS.gran.n }, com);
    assert.deepEqual(quants(surten.altres), { pedra: INDRETS.pedra.n, idol: INDRETS.idol.n }, com);
    assert.ok(surten.altars.indexOf('gran') >= 2 && surten.altres[0] === 'pedra', com);
  }
});

test('l’Eixam, els llocs que es deixen enrere tornen: l’altar es muda a prop, i la pedra torna a la cua. I amb el cap final davant no en surt cap', () => {
  const s = camp({ hp: 9999 });
  const a = EIX.posaIndret(s, 'altar', s.hero.x, s.hero.y - CUES.altars.lluny - 20);
  a.c = 0.6;
  passa(s, 0.1);
  assert.ok(Math.hypot(a.x - s.hero.x, a.y - s.hero.y) < 400 && a.c < 0.05, 'l’altar ve');
  s.indrets.cues.altres = { L: ['idol'], t: 0 };
  EIX.posaIndret(s, 'pedra', s.hero.x, s.hero.y - CUES.altres.lluny - 20);
  passa(s, 0.1);
  assert.deepEqual([s.indrets.L.filter((l) => l.k === 'pedra').length, s.indrets.cues.altres.L.filter((k) => k === 'pedra').length], [0, 1]);
  const u = camp({ hp: 9999 });
  capA(u);
  passa(u, 0.1);
  assert.ok(u.boss);
  for (const k in CUES) u.indrets.cues[k].t = 0;
  passa(u, 3);
  assert.equal(u.indrets.L.length, 0);
});

test('l’Eixam, l’esclat: una ona que tomba els petits, treu una part als forts i ben poca al cap final', () => {
  const s = camp({ hp: 9999 });
  const h = s.hero;
  const petit = gent(s, 'rata', h.x + 90, h.y, { hp: 5000, maxHp: 5000 });
  const racó = gent(s, 'rata', h.x + 112, h.y + 236, { hp: 5000, maxHp: 5000 });
  const fort = gent(s, 'banyut', h.x - 90, h.y, { hp: 4000, maxHp: 4000 });
  EIX.deixaCaure(s, 'esclat', h.x, h.y);
  const E = mira(s, 0.32); // les coses de terra no es recullen fins que no hi fa un moment que són
  assert.deepEqual(E.filter((e) => e.t === 'recull').map((e) => e.k), ['esclat']);
  assert.ok(!petit.dead && !racó.dead, 'encara no hi ha arribat');
  mira(s, 0.9);
  assert.ok(petit.dead && racó.dead, 'arriba a tots els que es veuen');
  assert.ok(Math.abs(fort.hp - 4000 * (1 - CAIGUDES.esclat.fort)) < 60, `${fort.hp}`);
  assert.equal(s.indrets.ona, null);
  const u = camp({ hp: 9999 });
  capA(u);
  passa(u, 0.1);
  const vida = u.boss.hp;
  EIX.deixaCaure(u, 'esclat', u.hero.x, u.hero.y);
  passa(u, 1);
  assert.ok(vida - u.boss.hp <= u.boss.maxHp * CAIGUDES.esclat.cap * 1.1 + 1, 'el cap, una mica');
});

test('l’Eixam, el temps aturat: ningú no es mou, el rellotge del mapa tampoc, i l’heroi sí', () => {
  const s = camp({ hp: 9999 });
  const h = s.hero;
  const e = gent(s, 'rata', h.x + 120, h.y);
  EIX.deixaCaure(s, 'temps', h.x, h.y);
  passa(s, 0.3);
  assert.ok(INDR.aturat(s));
  const [x, tm, t, hx] = [e.x, s.tm, s.t, h.x];
  passa(s, CAIGUDES.temps.T - 0.3, { x: -1, y: 0 });
  assert.ok(Math.abs(e.x - x) < 1 && s.tm - tm < 0.05 && s.t > t + 3 && hx - h.x > 100, `${e.x - x} ${s.tm - tm} ${hx - h.x}`);
  passa(s, 1);
  assert.ok(!INDR.aturat(s) && Math.abs(e.x - x) > 5 && s.tm > tm + 0.5);
});

test('l’Eixam, la fúria i l’imant: una suma uns segons i se’n va, i l’altre fa venir tota la llum', () => {
  const s = camp({ hp: 9999 }, [['tall', 2]]);
  const abans = { ...s.st };
  EIX.deixaCaure(s, 'furia', s.hero.x, s.hero.y);
  passa(s, 0.3);
  const f = CAIGUDES.furia;
  assert.ok(INDR.enfuriat(s) && Math.abs(s.st.cad - abans.cad - f.cad) < 1e-9 && Math.abs(s.st.dmg - abans.dmg - f.dmg) < 1e-9 && Math.abs(s.st.spd - abans.spd - f.spd) < 1e-9);
  const E = mira(s, f.T);
  assert.equal(E.filter((e) => e.t === 'furia_fi').length, 1);
  assert.deepEqual([s.st.cad, s.st.dmg, s.st.spd], [abans.cad, abans.dmg, abans.spd]);
  // Desada a mitges, no es perd ni es queda per sempre
  EIX.deixaCaure(s, 'furia', s.hero.x, s.hero.y);
  passa(s, 1);
  const r = EIX.repren(EIX.desa(s));
  assert.ok(INDR.enfuriat(r) && Math.abs(r.st.cad - abans.cad - f.cad) < 1e-9);
  r.indrets.cau.t = 1e9;
  passa(r, f.T);
  assert.ok(!INDR.enfuriat(r) && r.st.cad === abans.cad);
});

test('l’Eixam, les coses que cauen: una cada mitja minutada, d’una baralla, i si no es recullen se’n van', () => {
  const s = camp({ hp: 9999 });
  s.indrets.cau.t = CAIGUDES.primera;
  const L = [];
  for (let i = 0; i < 60 * 260; i++) {
    if (i % 30 === 0) EIX.fereix(s, gent(s, 'rata', s.hero.x + 110, s.hero.y + 60), 1e9, { raw: true });
    EIX.step(s, { x: 0, y: 0 });
    for (const e of s.events) if (e.t === 'deixa') L.push([s.t, e.k]);
    s.events.length = s.pending = 0;
    s.gems.length = 0;
  }
  const com = L.map(([t, k]) => `${t.toFixed(0)} ${k}`).join(' · ');
  assert.ok(L.length >= 7 && L.length <= 11, com);
  assert.ok(L[0][0] >= CAIGUDES.primera && L[0][0] < CAIGUDES.primera + 3, com);
  L.forEach(([t], i) => i && assert.ok(t - L[i - 1][0] >= CAIGUDES.cada[0] - 0.1, com));
  for (let i = 0; i + 4 <= L.length; i += 4) assert.equal(new Set(L.slice(i, i + 4).map(([, k]) => k)).size, CAUEN.length, com);
  // L'última, si no la toca ningú, se'n va
  s.indrets.cau.t = 1e9;
  passa(s, CAIGUDES.life + 0.5);
  assert.ok(!s.picks.some((p) => CAUEN.includes(p.k)), 'encara hi és');
  // Els forts, els caps i els que són fora de la vista no en deixen
  s.indrets.cau.t = 0;
  EIX.fereix(s, gent(s, 'banyut', s.hero.x + 90, s.hero.y), 1e9, { raw: true });
  EIX.fereix(s, gent(s, 'rata', s.hero.x + 500, s.hero.y), 1e9, { raw: true });
  assert.ok(!s.picks.some((p) => CAUEN.includes(p.k)));
});

test('l’Eixam, els llocs i les coses que cauen: tot té nom, explicació, traducció i icona, i el mal de l’esclat es compta', () => {
  for (const [k, d] of [...Object.entries(INDRETS), ...CAUEN.map((id) => [id, CAIGUDES[id]])]) {
    assert.ok(TEXTS[d.name] && TEXTS[d.desc] && hasIcon(d.icon), k);
    for (const t of TEXTS[d.desc]) assert.deepEqual((t.match(/\{\w+\}/g) || []).sort(), (d.desc.match(/\{\w+\}/g) || []).sort(), k);
  }
  const f = COMPTE.font('esclat', 'fanaler');
  assert.ok(f && TEXTS[f.name] && hasIcon(f.icon));
  assert.ok(ED.PROESES.idols.n === ED.RUTA.length - 1 && ED.PROESES.altars.n <= (INDRETS.altar.n + INDRETS.gran.n) * 3);
  // I les proeses: la dels ídols, només si s'acaba el viatge
  const save = META.newSave();
  const base = { grau: 0, t: 900, kills: 10, hero: 'fanaler', altars: 11, idols: 3 };
  assert.deepEqual([META.bankSwarm(save, base).proeses, save.proeses.n.altars, save.proeses.n.idols], [['ofrenes'], 11, undefined]);
  const got = META.bankSwarm(save, { ...base, altars: 12, won: true, passats: 3 }).proeses;
  assert.ok(got.includes('altars') && got.includes('idols'), `${got}`);
});

test('l’Eixam, els llocs: un viatge d’abans que n’hi hagués es reprèn, i a l’últim mapa no n’hi ha', () => {
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 2 })));
  delete vell.indrets;
  const r = EIX.repren(JSON.stringify(vell));
  assert.ok(r && r.indrets.L.length === 0 && r.indrets.idols === 0);
  passa(r, 12, { x: 1, y: 0 });
  assert.ok(r.indrets.L.length > 0, 'en surten');
  const f = EIX.create({ seed: 2, nit: 'far', hp: 9999 });
  for (const k in CUES) f.indrets.cues[k].t = 0;
  f.indrets.cau.t = 0;
  passa(f, 6);
  assert.ok(f.indrets.L.length === 0 && !f.picks.some((p) => CAUEN.includes(p.k)));
});

test('l’Eixam, el portal: qui s’hi queda massa ho paga, i en passar de mapa s’oblida', () => {
  const [des, cada] = ED.VIATGE.portal.mossega;
  const s = portalA({ hp: 9999 }, []);
  // El que treu una rata que el toca
  const cop = () => {
    const abans = s.hero.hp;
    s.hero.inv = 0;
    s.foes.length = 0;
    gent(s, 'rata', s.hero.x + 4, s.hero.y);
    passa(s, 0.3);
    return abans - s.hero.hp;
  };
  s.portal.t = des - 0.5;
  assert.equal(EIX.mossega(s), 0);
  const L = mira(s, 1).filter((v) => v.t === 'mossega');
  assert.deepEqual([EIX.mossega(s), L.map((v) => v.n)], [1, [1]]);
  s.portal.t = des + cada - 0.5;
  assert.equal(EIX.mossega(s), 1);
  assert.deepEqual(mira(s, 1).filter((v) => v.t === 'mossega').map((v) => v.n), [2]);
  assert.equal(cop(), 1 + 2 + ED.VIATGE.cop[0], 'els cops treuen més');
  s.portal = null;
  assert.equal(EIX.mossega(s), 0);
  assert.equal(cop(), 1 + ED.VIATGE.cop[0]);
});

test('l’Eixam: el jugador automàtic omple altars, fa cridar les pedres i en guanya els cofres', () => {
  const L = [['fanaler', 3], ['roc', 4], ['arna', 5]].map(([hero, seed]) => play({ hero, seed, hp: 60 }, { max: 300 }));
  const com = L.map(({ s }) => `${s.hero.type}: ${JSON.stringify(s.indrets.fets)}, ${s.tro.total} troballes`).join(' · ');
  assert.ok(L.every(({ s }) => INDR.fets(s, 'altar', 'gran') >= 3 && INDR.fets(s, 'pedra') >= 1), com);
}, true);

// ---------- L'Eixam: les ultis (eixam-ulti.js) ----------

import * as ULT from '../web/js/eixam-ulti.js';
import { noms as nomsUlti, colorDe as colorUlti } from '../web/js/eixam-ulti-dibuix.js';

// Una nit sense ningú, amb aquesta ulti posada i plena
const ambUlti = (id, lvl = 1, o = {}) => {
  const s = camp({ seed: 12, hp: 9999, ...o });
  EIX.donaUlti(s, id, lvl);
  return s;
};
// La llança i espera que s'acabi. Torna tot el que ha passat i quant ha durat. cada(s): el que s'ha de mirar a cada pas
const llancada = (s, { inp = { x: 0, y: 0 }, cada = () => {} } = {}) => {
  EIX.step(s, inp); // perquè trobi els que s'hi acaben de posar
  s.events.length = 0;
  s.ulti.c = 1;
  EIX.step(s, { ...inp, ulti: true });
  assert.ok(s.ulti.ara, 'no s’ha llançat');
  const L = s.events.splice(0);
  let t = 0;
  while (s.ulti.ara && t < 20) {
    cada(s, t);
    EIX.step(s, inp);
    L.push(...s.events.splice(0));
    t += 1 / 60;
  }
  assert.ok(!s.ulti.ara, 'no s’acaba mai');
  return [L, t];
};
const cops = (L, k) => L.filter((e) => e.t === 'u' && e.k === k);

test('l’Eixam, les ultis: n’hi ha nou, amb nom, icona, color, dibuix i textos en tres idiomes, i cada nivell val més que l’anterior', () => {
  assert.equal(ULT.ULTI_IDS.length, 9);
  assert.equal(new Set(ULT.ULTI_IDS.map((id) => ULT.ULTIS[id].name)).size, 9);
  for (const id of ULT.ULTI_IDS) {
    const u = ULT.ULTIS[id];
    assert.ok(hasIcon(u.icon) && (ED.MENES[u.mena] || id === 'mans') && /^#[0-9a-f]{6}$/.test(colorUlti(id)) && !ED.ARTEFACTES[id], id); // l'or no és de cap mena
    assert.ok(u.up.length === 2 && [u.desc, ...u.up].every((t) => t.endsWith('.')), id);
    for (const t of [u.name, u.desc, ...u.up]) assert.ok(TEXTS[t] && TEXTS[t].length === 3, `${id}: «${t}» sense traducció`);
    for (const [a, b] of [[1, 2], [2, 3]].map((L) => L.map((l) => ULT.xifres(id, l)))) {
      assert.ok(Object.keys(a).some((k) => k !== 'p' && b[k] > a[k]), `${id}: pujar de nivell no hi fa res`);
      for (const k in a) if (k !== 'p') assert.ok(b[k] >= a[k], `${id}: ${k} baixa`); // p: la part del sostre que s'endú cada cop. Si pica més vegades, cada una menys
    }
  }
  for (const k of ['fort', 'cap']) assert.ok(ULT.SOSTRE[k].every((v, i, L) => !i || v > L[i - 1]), k);
  for (const n of nomsUlti({ ulti: { te: ULT.ULTI_IDS.map((id) => ({ id })) } })) assert.ok(TAULA[n], `falta el dibuix ${n}`);
  // Les tancades, cada una té la seva proesa
  assert.equal(ULT.ULTIS_TANCADES.length, 4);
  for (const id of ULT.ULTIS_TANCADES) assert.ok(PROESA.quiObre(id), id);
});

test('l’Eixam, les ultis: la primera cosa forta que cau a cada mapa en deixa una per triar; la resta, cofres', () => {
  const s = camp({ hp: 9999 });
  const cau = (q, type) => {
    q.picks.length = 0;
    EIX.fereix(q, gent(q, type, q.hero.x + 60, q.hero.y), 1e12, { by: 'prova' });
    return q.picks.map((p) => p.k).filter((k) => k === 'ulti' || k === 'cofre').join();
  };
  assert.deepEqual([cau(s, 'banyut'), cau(s, 'banyut'), cau(s, 'gegant')], ['ulti', 'cofre', 'cofre']);
  // S'agafa passant-hi per sobre, i no es perd: espera que es triï
  s.picks.push({ k: 'ulti', x: s.hero.x + 5, y: s.hero.y, t: 1 });
  passa(s, 0.1);
  assert.equal(s.ulti.tria, 1);
  passa(s, 3);
  assert.equal(s.ulti.tria, 1);
  // Si al mapa no n'ha caigut cap, la deixa el cap final; i si ja n'havia donat una, no
  for (const donada of [false, true]) {
    const q = camp({ hp: 9999 });
    q.ulti.donada = donada;
    const e = capQuiet(q, 'campana', q.hero.x + 60, q.hero.y, { hp: 10, maxHp: 10 });
    venc(q, e);
    passa(q, 0.1);
    assert.equal(q.picks.some((p) => p.k === 'ulti'), !donada);
  }
  // Al mapa següent se'n torna a donar una, i la que hi havia per terra ve amb l'heroi
  const p = portalA({ hp: 9999 });
  p.ulti.donada = true;
  p.picks.push({ k: 'ulti', x: p.hero.x + 200, y: p.hero.y, t: 1 });
  entra(p);
  for (let i = 0; i < 400 && p.mapa === 0; i++) EIX.step(p, { x: 0, y: 0 });
  assert.deepEqual([p.mapa, p.ulti.donada, p.ulti.tria], [1, false, 1]);
  // Quan ja es tenen totes al màxim, no en queda cap per donar: un cofre
  const ple = camp({ hp: 9999, oberts: ULT.ULTIS_TANCADES });
  for (const id of ULT.ULTI_IDS) EIX.donaUlti(ple, id, 3);
  assert.deepEqual([EIX.ofertesUlti(ple), cau(ple, 'banyut')], [[], 'cofre']);
});

test('l’Eixam, les ultis: se’n trien tres de diferents, la que es porta hi és mentre pugui pujar, i les tancades no surten fins que s’obren', () => {
  const vistes = [new Set(), new Set()];
  for (let seed = 1; seed <= 60; seed++) {
    for (const obertes of [0, 1]) {
      const s = camp({ seed, oberts: obertes ? ULT.ULTIS_TANCADES : [] });
      const O = EIX.ofertesUlti(s);
      assert.ok(O.length === 3 && new Set(O.map((o) => o.id)).size === 3 && O.every((o) => o.lvl === 1));
      assert.deepEqual(EIX.ofertesUlti(s), O, 'mirar-les un altre cop no les canvia');
      O.forEach((o) => vistes[obertes].add(o.id));
      assert.equal(EIX.triaUlti(s, O[1].id), null, 'sense medalla no se’n tria cap');
      // La primera ve posada i plena. Després hi és sempre, amb un nivell més
      s.ulti.tria = 2;
      assert.equal(EIX.triaUlti(s, 'cap'), null);
      const { id } = O[1];
      assert.deepEqual([EIX.triaUlti(s, id), s.ulti.id, s.ulti.c, s.ulti.tria], [{ id, lvl: 1 }, id, 1, 1]);
      const P = EIX.ofertesUlti(s);
      assert.deepEqual([P[0], P.length, new Set(P.map((o) => o.id)).size], [{ id, lvl: 2 }, 3, 3]);
      // Pujar-la, o triar-ne una de nova, no toca la càrrega
      s.ulti.c = 0.3;
      const nova = P[1 + (seed % 2)].id;
      const q = seed % 3 ? nova : id;
      EIX.triaUlti(s, q);
      assert.deepEqual([s.ulti.id, s.ulti.c, s.ulti.te], [q, 0.3, seed % 3 ? [{ id, lvl: 1 }, { id: nova, lvl: 1 }] : [{ id, lvl: 2 }]]);
    }
  }
  assert.deepEqual([[...vistes[0]].some((id) => ULT.ULTIS_TANCADES.includes(id)), vistes[0].size, vistes[1].size], [false, 5, 9]);
});

test('l’Eixam, les ultis: es carrega sola en un minut, i canviar-la a la pausa no toca ni la càrrega ni el temps', () => {
  const s = camp({ hp: 9999 });
  passa(s, 3);
  assert.equal(s.ulti.c, 0, 'sense cap ulti no s’omple res');
  EIX.donaUlti(s, 'corbs');
  EIX.donaUlti(s, 'gelada', 2);
  s.ulti.c = 0;
  assert.equal(mira(s, ULT.ULTI.T - 1).filter((e) => e.t === 'ulti_apunt').length, 0);
  assert.ok(s.ulti.c > 0.97 && s.ulti.c < 1, String(s.ulti.c));
  const abans = [s.ulti.c, s.t, s.tm, JSON.stringify(s.clock), JSON.stringify(s.ulti.te)];
  assert.ok(EIX.posaUlti(s, 'corbs') && s.ulti.id === 'corbs');
  assert.deepEqual([s.ulti.c, s.t, s.tm, JSON.stringify(s.clock), JSON.stringify(s.ulti.te)], abans);
  assert.deepEqual([EIX.posaUlti(s, 'mans'), s.ulti.id], [false, 'corbs'], 'només les que es tenen');
  // Avisa un sol cop, quan és plena, i no passa d'aquí
  assert.deepEqual(mira(s, 5).filter((e) => e.t === 'ulti_apunt').map((e) => e.id), ['corbs']);
  assert.equal(s.ulti.c, 1);
  // Qui ataca més sovint la carrega abans: la meitat del que hi guanyen els artefactes
  s.ulti.c = 0;
  s.st.cad = 1.8;
  passa(s, 1);
  assert.ok(Math.abs(s.ulti.c * ULT.ULTI.T - (1 + 0.8 * ULT.ULTI.cad)) < 1e-6, String(s.ulti.c * ULT.ULTI.T));
});

test('l’Eixam, les ultis: només surt plena i d’una en una, obre pas i una estona res no toca l’heroi', () => {
  for (const id of ULT.ULTI_IDS) {
    const s = ambUlti(id, 1, { hp: 12 });
    const h = s.hero;
    const L = Array.from({ length: 10 }, (_, i) => gent(s, 'rata', h.x + Math.cos(i) * 15, h.y + Math.sin(i) * 15, { hp: 1e9, maxHp: 1e9, cd: 0 }));
    h.inv = 0.2; // que cap no el toqui abans de llançar-la
    s.ulti.c = 0.9;
    EIX.step(s, { x: 0, y: 0, ulti: true });
    assert.ok(!s.ulti.ara && s.ulti.n === 0, `${id}: a mig carregar`);
    s.ulti.c = 1;
    s.events.length = 0;
    EIX.step(s, { x: 0, y: 0, ulti: true });
    assert.ok(s.ulti.ara && s.ulti.ara.id === id && s.ulti.n === 1 && s.ulti.c < 0.01, id);
    assert.deepEqual(esdev(s, 'ulti').map((e) => [e.id, e.lvl]), [[id, 1]]);
    // Una altra a sobre, no
    s.ulti.c = 1;
    assert.equal(EIX.llancaUlti(s), false, id);
    s.ulti.c = 0;
    assert.ok(h.inv >= ULT.ULTI.inv - 0.05, id);
    assert.equal(mira(s, ULT.ULTI.inv - 0.1).filter((e) => e.t === 'mal').length, 0, `${id}: ha rebut`);
    const prop = L.filter((e) => Math.hypot(e.x - h.x, e.y - h.y) < 13).length;
    assert.ok(prop <= 2, `${id}: encara en té ${prop} a sobre`);
  }
});

test('l’Eixam, les ultis: s’enduen els petits, i als forts i als caps finals mai els treuen més del que diu el sostre', () => {
  for (const id of ULT.ULTI_IDS) {
    let abans = [0, 0];
    for (const lvl of [1, 2, 3]) {
      const s = ambUlti(id, lvl);
      const h = s.hero;
      const R = Array.from({ length: 50 }, (_, i) => gent(s, 'rata', h.x + Math.cos(i * 2.4) * (26 + i * 1.3), h.y + Math.sin(i * 2.4) * (26 + i * 1.3), { hp: 1e5, maxHp: 1e5 }));
      const fort = gent(s, 'banyut', h.x + 34, h.y + 6, { hp: 1e6, maxHp: 1e6, stun: 1e9, mass: 1e9 });
      const cap = capQuiet(s, 'campana', h.x - 40, h.y - 4, { hp: 1e7, maxHp: 1e7 });
      const [L, t] = llancada(s);
      const tret = [fort, cap].map((e) => 1 - e.hp / e.maxHp);
      const nom = `${id} ${lvl}: ${tret.map((v) => v.toFixed(3))}`;
      const S = [ULT.SOSTRE.fort[lvl - 1], ULT.SOSTRE.cap[lvl - 1]];
      tret.forEach((v, i) => assert.ok(v <= S[i] + 1e-9 && v > S[i] * 0.4, nom));
      if (id !== 'estels') tret.forEach((v, i) => assert.ok(v >= abans[i] - 1e-9, `${nom}: pujar-la no hi fa res`));
      abans = tret;
      const morts = R.filter((e) => e.dead).length;
      assert.ok(morts >= (id === 'passes' ? 8 : 24), `${nom}: només ${morts}`);
      assert.ok(t > 1 && t < 11, `${nom}: ${t.toFixed(1)} s`);
      // I ho compta tot: qui s'ha endut, la millor i el mal que ha fet
      const fi = L.filter((e) => e.t === 'ulti_fi');
      assert.ok(fi.length === 1 && fi[0].id === id && fi[0].morts === morts && s.ulti.morts === morts && s.ulti.max === morts, nom);
      assert.ok(s.by.ulti > 0 && s.kills >= morts, nom);
      for (const e of L) for (const k of ['x', 'y', 'n', 'r']) assert.ok(e[k] === undefined || Number.isFinite(e[k]), `${nom}: ${JSON.stringify(e)}`);
    }
  }
});

test('l’Eixam, les ultis: s’acaben igual encara que no pari de venir gent', () => {
  // El que dura cada una com a molt: el que diuen els seus números, i el que tarda a tancar-se
  const dura = { mitjanit: (q) => q.primer + q.n * q.cada + 1.2, correfoc: (q) => q.T + 0.3, gelada: (q) => q.T + 1.6, estels: (q) => q.T + 1.2, corbs: (q) => q.n * 0.05 + 11, esbarzer: (q) => q.T + 1, arrel: (q) => q.T + 0.3, mans: (q) => q.T + 1.2, passes: (q) => q.T + 0.1 };
  for (const id of ULT.ULTI_IDS) {
    for (const lvl of [1, 3]) {
      const s = ambUlti(id, lvl);
      const h = s.hero;
      let k = 0;
      const [, t] = llancada(s, {
        cada: () => {
          for (let i = 0; i < 2 && s.foes.length < 200; i++, k++) gent(s, 'rata', h.x + Math.cos(k * 2.4) * 95, h.y + Math.sin(k * 2.4) * 95, { cd: 1 });
        },
      });
      assert.ok(t < dura[id](ULT.xifres(id, lvl)), `${id} ${lvl}: ${t.toFixed(1)} s`);
    }
  }
});

test('l’Eixam, les ultis: cada una fa el que diu', () => {
  const X = (id, lvl) => ULT.xifres(id, lvl);
  const roda = (s, n, r, o = {}) => Array.from({ length: n }, (_, i) => gent(s, 'rata', s.hero.x + Math.cos((i * 6.283) / n) * r, s.hero.y + Math.sin((i * 6.283) / n) * r, { hp: 1e9, maxHp: 1e9, ...o }));
  // Mitjanit en punt: tants tocs com diu, i cada un empeny i estaborneix
  for (const lvl of [1, 3]) {
    const s = ambUlti('mitjanit', lvl);
    const [e] = roda(s, 1, 90, { mass: 1 });
    let [quiet, prop, lluny] = [0, 1e9, 0];
    const [L] = llancada(s, {
      cada: () => {
        const d = Math.hypot(e.x - s.hero.x, e.y - s.hero.y);
        if (e.stun > 0 && !quiet) [quiet, prop] = [e.stun, d];
        lluny = Math.max(lluny, quiet && d);
      },
    });
    assert.deepEqual(cops(L, 'toc').map((v) => v.n), Array.from({ length: X('mitjanit', lvl).n }, (_, i) => i + 1));
    assert.ok(quiet > 0.7 && lluny > prop + 14, `${quiet.toFixed(2)}, ${prop.toFixed(0)} → ${lluny.toFixed(0)}`);
  }
  // Correfoc: els diables van amb l'heroi
  {
    const s = ambUlti('correfoc', 1);
    const x0 = s.hero.x;
    llancada(s, { inp: { x: 1, y: 0 }, cada: (q, t) => t > 1.5 && t < 4 && assert.ok(Math.abs(q.ulti.ara.x - q.hero.x) < 20 && q.ulti.ara.L.length === X('correfoc', 1).n) });
    assert.ok(s.hero.x - x0 > 100);
  }
  // Gran gelada: tothom quiet fins que s'esberla (a dalt, els empeny el cap final, que hi passa); a ell només el fa anar més lent
  {
    const s = ambUlti('gelada', 1);
    const G = roda(s, 8, 64, { cd: 0 });
    const cap = capQuiet(s, 'campana', s.hero.x, s.hero.y - 112);
    const lloc = [];
    const [L] = llancada(s, {
      cada: (q, t) => {
        if (Math.abs(t - 1) < 0.009) lloc.push(...G.map((e) => [e.x, e.y]));
        if (t > 1 && t < X('gelada', 1).T - 0.1) assert.ok(G.every((e, i) => e.gel > q.t && e.stun > 0 && (e.y < q.hero.y || Math.hypot(e.x - lloc[i][0], e.y - lloc[i][1]) < 1)) && !(cap.stun > 0) && cap.slow > 0, String(t));
      },
    });
    assert.equal(cops(L, 'esberla').length, 1);
    assert.ok(G.every((e) => !e.gel && e.hp < e.maxHp));
  }
  // Llàgrimes de Sant Llorenç: tants estels com diu, i van on hi ha gent
  {
    const s = ambUlti('estels', 2);
    const G = Array.from({ length: 12 }, (_, i) => gent(s, 'rata', s.hero.x + 60 + (i % 4) * 5, s.hero.y + 40 + (i >> 2) * 5, { hp: 1e9, maxHp: 1e9, stun: 1e9, mass: 1e9 }));
    const [L] = llancada(s, { cada: () => G.forEach((e) => (e.hp = e.maxHp)) }); // que no se'ls endugui a la primera
    const E = cops(L, 'estel');
    assert.equal(E.length, X('estels', 2).n);
    assert.ok(E.filter((v) => Math.hypot(v.x - G[5].x, v.y - G[5].y) < 40).length > E.length * 0.9);
  }
  // Estol de corbs: tots els que diu, voltant l'heroi, i piquen els que s'hi acosten encara que ell camini
  {
    const s = ambUlti('corbs', 1);
    const G = roda(s, 10, 60, { stun: 1e9 });
    const [L] = llancada(s, {
      cada: (q, t) => {
        G.forEach((e) => (e.hp = e.maxHp));
        if (t < 5) assert.equal(q.ulti.ara.L.length, X('corbs', 1).n);
      },
    });
    assert.ok(cops(L, 'bec').length > 60, String(cops(L, 'bec').length));
  }
  // Esbarzer: queda plantat, i qui hi entra després també hi queda enganxat
  {
    const s = ambUlti('esbarzer', 1);
    const e = gent(s, 'rata', s.hero.x + 190, s.hero.y, { hp: 1e9, maxHp: 1e9 });
    let lent = false;
    llancada(s, { cada: () => (lent = lent || (e.slow > 0 && e.hp < e.maxHp)) });
    assert.ok(lent);
  }
  // Arrel de llamp: queden clavats fins que peta, i l'espurna salta als del costat
  {
    const s = ambUlti('arrel', 1);
    const G = roda(s, 24, 60);
    const clavats = new Set();
    const [L] = llancada(s, { cada: (q, t) => t > 1.2 && t < X('arrel', 1).T - 0.05 && G.forEach((e) => e.stun > 0 && clavats.add(e.id)) });
    assert.ok(clavats.size >= 12, String(clavats.size));
    assert.ok(cops(L, 'peta').length === 1 && cops(L, 'descarrega').length >= 12);
  }
  // Mans d'or: es tornen d'or i deixen més monedes que si caiguessin sols
  {
    const monedes = (ulti) => {
      const s = ambUlti('mans', 1);
      roda(s, 20, 60, { hp: 10, maxHp: 10 });
      const or = s.tro.guanyat;
      if (ulti) {
        const [L] = llancada(s, { cada: (q, t) => t > 0.4 && t < 1 && q.foes.length && assert.ok(q.foes.every((e) => e.dead || e.daurat > q.t)) });
        assert.equal(cops(L, 'or').length, 20);
      } else for (const e of [...s.foes]) EIX.fereix(s, e, 1e9, { by: 'prova' });
      return s.tro.guanyat - or;
    };
    const [amb, sense] = [monedes(true), monedes(false)];
    assert.ok(amb >= 20 * X('mans', 1).or * TRO.COFRE.mort && amb > sense * 2.5, `${amb} i ${sense}`);
  }
  // Passes de gegant: res no el toca mentre dura, corre més i cada passa aixafa
  {
    const s = ambUlti('passes', 1, { hp: 12 });
    roda(s, 16, 40, { cd: 0 });
    const x0 = s.hero.x;
    const [L, t] = llancada(s, { inp: { x: 1, y: 0 } });
    assert.equal(L.filter((e) => e.t === 'mal').length, 0);
    const q = camp({ hp: 9999 });
    passa(q, t, { x: 1, y: 0 });
    const k = (s.hero.x - x0) / q.hero.x;
    assert.ok(cops(L, 'passa').length >= 14 && k > 1.15 && k < 1.3, `${cops(L, 'passa').length} passes, ×${k.toFixed(2)}`);
  }
});

test('l’Eixam, les ultis: a mig llançar-la es desa i es reprèn igual, i una partida d’abans que n’hi hagués també es reprèn', () => {
  for (const [k, id] of ULT.ULTI_IDS.entries()) {
    const s = EIX.create({ seed: 31 + k, hero: 'fanaler', hp: 9999 });
    EIX.posaHora(s, 150);
    s.need = 1e9;
    const juga = (q, t, inp = { x: 0.6, y: 0.4 }) => {
      for (let i = 0; i < t * 60; i++) {
        EIX.step(q, inp);
        q.events.length = 0;
      }
    };
    juga(s, 8);
    EIX.donaUlti(s, id, 2);
    EIX.step(s, { x: 0, y: 0, ulti: true });
    s.events.length = 0;
    juga(s, 0.8);
    assert.ok(s.ulti.ara, id);
    const text = EIX.desa(s);
    const u = EIX.repren(text, s.view);
    assert.equal(EIX.desa(u), text, id);
    juga(s, 5);
    juga(u, 5);
    assert.equal(EIX.desa(u), EIX.desa(s), id);
  }
  // De la 0.060: ni ultis, ni minicaps comptats, ni fusions noves
  const vell = JSON.parse(EIX.desa(EIX.create({ seed: 4, hp: 9999 })));
  for (const k of ['ulti', 'minis', 'fu']) delete vell[k];
  const s = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([s.ulti, s.minis], [ULT.novaUlti(), {}]);
  EIX.fereix(s, gent(s, 'gegant', s.hero.x + 60, s.hero.y), 1e12, { by: 'prova' });
  assert.deepEqual([s.minis, s.picks.map((p) => p.k)], [{ gegant: 1 }, ['ulti']]);
  passa(s, 2);
  // I si se'n treu alguna del joc, no peta
  vell.ulti = { te: [{ id: 'fora', lvl: 2 }, { id: 'corbs', lvl: 1 }], id: 'fora', c: 0.4, ara: { id: 'fora' }, tria: 0, vistes: 2 };
  const v = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([v.ulti.te, v.ulti.id, v.ulti.c, v.ulti.ara], [[{ id: 'corbs', lvl: 1 }], 'corbs', 0.4, null]);
  passa(v, 1);
});

test('l’Eixam, les ultis: quatre s’obren jugant, i triar-ne una de nova dona granats i la posa al receptari', () => {
  const save = META.newSave();
  const base = { t: 300, kills: 100, lit: 0, hero: 'fanaler' };
  assert.ok(ULT.ULTIS_TANCADES.every((id) => !PROESA.obert(save, id)) && PROESA.obert(save, 'corbs'));
  // Les llançades i els Gegants se sumen d'un viatge a l'altre; la millor revolada i les monedes, no
  const r = { ...base, ultis: 18, revolada: 80, minis: { gegant: 5, drac: 9 }, or: 25000.7 };
  assert.deepEqual(META.bankSwarm(save, r).proeses, []);
  assert.deepEqual(['ultis', 'revolada', 'gegants', 'monedes'].map((id) => save.proeses.n[id]), [18, 80, 5, 25000]);
  assert.deepEqual(META.bankSwarm(save, r).proeses.sort(), ['gegants', 'ultis']);
  assert.deepEqual(PROESA.oberts(save).sort(), ['arrel', 'passes']);
  assert.deepEqual(META.bankSwarm(save, { ...r, revolada: 120, or: 40000 }).proeses.sort(), ['monedes', 'revolada']);
  assert.deepEqual(PROESA.oberts(save).sort(), [...ULT.ULTIS_TANCADES].sort());
  for (const id of ULT.ULTIS_TANCADES) {
    const q = PROESA.queObre(ED.PROESES[PROESA.quiObre(id)]);
    assert.deepEqual(q, { name: ULT.ULTIS[id].name, icon: ULT.ULTIS[id].icon, ulti: true });
  }
  assert.equal(PROESA.queObre(ED.PROESES[PROESA.quiObre('trevol')]).ulti, false);
  // El receptari
  const [abans, [n, tot]] = [save.granats, PROESA.alReceptari(save)];
  assert.deepEqual([PROESA.ultiTriada(save, 'corbs'), PROESA.ultiTriada(save, 'corbs'), PROESA.ultiTriada(save, 'res')], [true, false, false]);
  assert.deepEqual([save.granats - abans, PROESA.triades(save), save.ultis.corbs], [PROESA.PREMI_ULTI, 1, 2]);
  assert.deepEqual([PROESA.alReceptari(save), tot], [[n + 1, tot], 820 + 21 + TRO.TROB_IDS.length + 9]);
  const torna = (o) => META.normalize({ ...JSON.parse(JSON.stringify(save)), ...o });
  assert.deepEqual([torna().ultis, torna({ ultis: { corbs: 3, res: 2, mans: -1 } }).ultis, META.normalize({}).ultis], [{ corbs: 2 }, { corbs: 3 }, {}]);
});

test('l’Eixam, les ultis: el jugador automàtic les tria, les llança i les canvia, i cap no espatlla el viatge', () => {
  const vistes = new Set();
  const L = [['escuder', 7], ['cremallot', 8], ['roc', 11], ['astrologa', 12]].map(([hero, seed]) => play({ ...HL.alEixam(hero, ...PLE), seed, oberts: [...TANCATS, ...ULT.ULTIS_TANCADES] }, { max: 1500 }));
  for (const { s, log } of L) {
    for (const [, id, morts] of log.ultis) vistes.add(id) && assert.ok(morts >= 0);
    if (s.t < 400) continue;
    assert.ok(log.ultis.length >= 5 && s.ulti.n >= log.ultis.length && s.by.ulti > 0, `${s.hero.type}: ${log.ultis.length} en ${s.t.toFixed(0)} s`);
    assert.ok(log.ultis[0][0] < 180, `${s.hero.type}: la primera als ${log.ultis[0][0].toFixed(0)} s`);
  }
  assert.ok(vistes.size >= 4, [...vistes].join());
}, true);

// ---------- Els fulls de dibuixos, què es carrega a cada lloc i la qualitat del dibuix ----------

import { FULLS, PES } from '../web/js/taula-art.js';
import * as TAULA_IC from '../web/js/taula-icones.js';
import * as IMATGES from '../web/js/imatges.js';
import * as CARR from '../web/js/carregues.js';
import * as QUAL from '../web/js/qualitat.js';

const CARPETA = new URL('../web/assets/art/', import.meta.url);

test('els dibuixos, en fulls: tots hi caben sense trepitjar-se, i a la carpeta hi ha els fitxers justos', () => {
  const peus = new Map(FULLS.map((f) => [f, []]));
  for (const [nom, q] of Object.entries(TAULA)) {
    if (q.length > 5) {
      assert.equal(q.length, 8, nom);
      peus.get(FULLS[q[5]]).push([nom, q[6], q[7], q[0], q[1]]);
    } else assert.deepEqual(midaDe(nom), [q[0], q[1]], `${nom}: la mida del fitxer`);
  }
  for (const [f, L] of peus) {
    const [W, H] = midaDe(f);
    assert.ok(W > 0 && W <= 2048 && H <= 2048, `${f}: ${W}×${H}`); // hi ha mòbils que no en saben pintar de més grossos
    assert.ok(L.length > 1, `${f}, buit`);
    for (const [i, [a, x, y, w, h]] of L.entries()) {
      assert.ok(x >= 0 && y >= 0 && x + w <= W && y + h <= H, `${a} surt de ${f}`);
      for (const [b, u, v, p, q] of L.slice(i + 1)) assert.ok(x + w <= u || u + p <= x || y + h <= v || v + q <= y, `${a} i ${b} es trepitgen a ${f}`);
    }
  }
  const hi = fs.readdirSync(CARPETA).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)).sort();
  // Els dos dibuixos del final de partida, els quadres de la tria de mapa i els fons de la botiga van a part: es demanen quan toca (vegeu final.js, mapes-panell.js i botiga-panell.js).
  // També els retrats, els lots i les temporades (ret_, lot_ i tem_), que tenen proves pròpies, i el fons de cada heroi que surt als packs i a les gerres especials (lloc_)
  const solts = (f) => /^(final|mapa|botiga|lloc)_/.test(f);
  hi.splice(0, hi.length, ...hi.filter((f) => !/^(ret|lot|tem)_/.test(f)));
  assert.deepEqual(hi.filter(solts), [...['avui', 'cofres', 'herois', 'monedes'].map((f) => `botiga_${f}`), 'final_guany', 'final_perd', ...[...MAPA.TRIABLES, ED.SALA.nit].map((id) => `mapa_${id}`), ...Object.keys(HEROES).filter((id) => HEROES[id].especial || BOTIGA.PACKS.some((p) => p.r === HL.rarDe(id))).map((id) => `lloc_${id}`)].sort());
  hi.splice(0, hi.length, ...hi.filter((f) => !solts(f)));
  assert.deepEqual(hi, [...new Set(IMATGES.TOTES)].sort());
  for (const f of hi) assert.ok(Math.abs(PES[f] - fs.statSync(new URL(`${f}.webp`, CARPETA)).size / 1000) <= 1.5 || Math.abs(PES[f] - fs.statSync(new URL(`${f}.webp`, CARPETA)).size / 1024) <= 1.5, `${f}: diu que pesa ${PES[f]}`);
});

import * as INICI from '../web/js/inici.js';
test('la pàgina principal: l’única figura és l’heroi triat, sense companys ni monstres al fons', () => {
  const figures = new Set([...Object.values(HEROES), ...Object.values(ENEMIES)].map((q) => q.sprite));
  for (const hero of Object.keys(HEROES)) {
    const save = META.normalize({ heroes: Object.keys(HEROES), hero });
    assert.deepEqual(INICI.imatgesInici(save).filter((n) => figures.has(n)), [HEROES[hero].sprite], hero);
  }
});

test('la pàgina principal: cap heroi no surt del seu espai, entre els botons dels costats i per sota de la missió', () => {
  // Les mides d'un mòbil petit, dos de normals, un de llarg i una tauleta, i fins on arriba la missió en cada una
  for (const [w, h, dalt] of [[320, 568, 94.9], [360, 640, 95.9], [360, 740, 99.2], [412, 915, 101.7], [600, 960, 92.4]]) {
    const L = INICI.layout({ cv: { width: w, height: h } });
    for (const [id, q] of Object.entries(HEROES)) {
      const box = SPRITES[q.sprite].box;
      const { S, x } = INICI.espai(L, box, dalt);
      const on = `${id}, ${w}×${h}`;
      assert.ok(x + box[0] * S >= INICI.ESQ - 0.01 && x + (box[0] + box[2]) * S <= INICI.DRE + 0.01, `${on}: d'amplada, de ${(x + box[0] * S).toFixed(1)} a ${(x + (box[0] + box[2]) * S).toFixed(1)}`);
      assert.ok(L.G + box[1] * S >= dalt, `${on}: a sota de la missió`);
      assert.ok(S > L.E * 0.76, `${on}: massa petit (${(S / L.E).toFixed(2)})`);
      assert.ok(Math.abs(x - INICI.UW / 2) <= 16, `${on}: massa cap a un costat (${x.toFixed(1)})`);
    }
  }
});

test('els quadres que demanen les pantalles hi són tots: cap adreça del codi porta a un dibuix que no existeix', () => {
  const JS = new URL('../web/js/', import.meta.url);
  const vistos = new Set();
  for (const f of fs.readdirSync(JS)) for (const [, nom] of fs.readFileSync(new URL(f, JS), 'utf8').matchAll(/assets\/art\/([a-z0-9_]+)\.webp/g)) {
    assert.ok(fs.existsSync(new URL(`${nom}.webp`, CARPETA)), `${f}: ${nom}`);
    vistos.add(nom);
  }
  assert.ok(vistos.size > 1);
});

test('les icones, en cinc fulls i les dels trets soltes: cap de repetida, i cada full té les caselles que toquen', () => {
  const { ICONES, SOLES, COSTAT: C, COLS } = TAULA_IC;
  assert.deepEqual(Object.keys(ICONES), ['icones_inici', 'icones', 'icones_casa', 'icones_equip', 'icones_fos']);
  // Els motius de les fusions: el que hi ha darrere i davant de la forma, un parell per artefacte que en pot ser el segon
  assert.deepEqual([...new Set(LLIURES.map((id) => FOS.parts(id)[1]))].flatMap((id) => [`mb_${id}`, `mf_${id}`]).sort(), [...ICONES.icones_fos].sort());
  const totes = [...Object.values(ICONES).flat(), ...SOLES];
  assert.equal(new Set(totes).size, totes.length);
  for (const [f, L] of Object.entries(ICONES)) {
    assert.deepEqual(midaDe(f), [COLS * C, Math.ceil(L.length / COLS) * C], f);
    for (const id of L) assert.ok(hasIcon(id), id);
  }
  // Les dels trets, cada una en el seu fitxer: n'hi ha una per heroi
  assert.deepEqual([...SOLES].sort(), Object.values(ED.TRETS).map((T) => T.icon).sort());
  for (const id of SOLES) {
    assert.deepEqual(midaDe(id), [C, C], id);
    assert.ok(hasIcon(id), id);
  }
  assert.deepEqual([...ICONES.icones_equip].sort(), EQUIP.PECA_IDS.map(EQUIP.iconaDe).sort());
  // Cap icona de les que demana el codi pel nom no hi falta: si no hi fos, el joc s'aturaria en pintar-la
  const demanades = new Set([...ED.MERCAT.manta, ...Object.values(ED.MERCAT.coses).map((c) => c.icon)]);
  for (const f of fs.readdirSync(new URL('../web/js/', import.meta.url))) {
    const codi = fs.readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8');
    for (const m of codi.matchAll(/\b(?:icon|iconEl|iconaAPunt)\('(\w+)'|\bcosa\(E, '(\w+)'|\bicones: \[([^\]]*)\]/g)) {
      if (m[1] || m[2]) demanades.add(m[1] || m[2]);
      else for (const n of m[3].matchAll(/(?:^|[,?:]) *'(\w+)'/g)) demanades.add(n[1]);
    }
  }
  assert.ok(demanades.size > 30, `només se n'han trobat ${demanades.size}`);
  for (const id of demanades) assert.ok(hasIcon(id), `falta la icona «${id}»`);
  // Els que es veuen només d'obrir el joc
  for (const id of ['granat', 'safir', 'torxa', 'gear', 'nav_herois', 'nav_millores', 'cofre', 'missions', 'llibre', 'fites', 'assistencia', 'segellat']) assert.ok(ICONES.icones_inici.includes(id), id);
});

test('cada mapa de L’Eixam demana només els seus fulls, els comuns i el de l’heroi', () => {
  const comuns = new Set(['icones_inici', 'marcs', 'icones', 'icones_fos', 'efectes', 'atacs', 'anima', 'cares', ...FULLS.filter((f) => /^full_(inici|comu)\d*$/.test(f))]);
  // El full de la Vila Buida de L'Eixam no és el de la Vila dels rebots; i els corbs són els mateixos que els de la ulti
  const seus = { ...Object.fromEntries(ED.MAPES.map((m) => [m, new RegExp(`^full_${m}\\d*$`)])), vila: /^full_(vilabuida|ulti)\d*$/ };
  const pes = (L) => [...L].reduce((t, f) => t + PES[f], 0);
  for (const hero in HEROES) {
    let ja = new Set();
    for (const [i, mapa] of ED.MAPES.entries()) {
      const F = new Set(CARR.perEixam(mapa, hero).map(IMATGES.fitxer));
      for (const f of F) {
        assert.ok(PES[f], `${mapa}: ${f} no existeix`);
        const meu = comuns.has(f) || f === CAMP.LLOCS[mapa].fons || f === ED.TRETS[hero].icon || seus[mapa].test(f) || f.startsWith(`full_heroi_${hero}`) || f === hero || f.startsWith(`${hero}_`) || (mapa === 'far' && f.startsWith('far_'));
        assert.ok(meu, `${mapa} amb ${hero} demana ${f}`);
      }
      // El que es posa a mida abans d'hora surt tot d'aquí
      for (const nom of CARR.enOrdre(mapa, hero)) assert.ok(SPRITES[nom] && F.has(IMATGES.fitxer(nom)), `${mapa}: ${nom}`);
      // I no creix sense adonar-nos-en: el primer mapa, unes cinc megues i mitja (cada heroi hi porta els dos passos de caminar, i hi ha tots els fotogrames dels atacs); cada un dels altres, poc més d'una. El full de les ultis no hi compta: es baixa
      // tot sol mentre es juga el primer
      const nous = pes([...F].filter((f) => !ja.has(f) && !/^full_ulti/.test(f)));
      assert.ok(nous < (i ? 1180 : 5450), `${mapa} amb ${hero}: ${nous} KB`);
      ja = new Set([...ja, ...F]);
    }
  }
});

test('el full de les peces d’equipament només es demana si se’n porta alguna', () => {
  const save = { ...META.newSave(), dungeon: RUN.DUNGEONS.findIndex((d) => d.swarm) };
  assert.ok(!CARR.perJugar(save).includes('icones_equip') && CARR.deFonsAra(save).includes('icones_equip'));
  assert.ok(!CARR.perJugar(save).includes('icones_casa') && CARR.deFonsAra(save).includes('icones_casa'), 'les de la botiga i les millores no fan falta per jugar');
  const { peca } = EQUIP.guarda(save, EQUIP.nova('corb', 0));
  assert.ok(!CARR.perJugar(save).includes('icones_equip'), 'a la bossa, encara no');
  EQUIP.posa(save, peca.i);
  assert.ok(CARR.perJugar(save).includes('icones_equip'));
  assert.equal(new Set(CARR.perJugar(save)).size, CARR.perJugar(save).length);
});

test('els rebots demanen els seus enemics i les seves sales, i res de L’Eixam', () => {
  const L = CARR.perRebots('fanaler');
  const F = new Set(L.map(IMATGES.fitxer));
  for (const f of F) assert.ok(PES[f] && !f.startsWith('camp_') && f !== 'efectes' && f !== 'atacs' && f !== 'anima', f);
  for (const z of RUN.DUNGEONS[RUN.BAIXADA].zones) {
    assert.ok(F.has(IMATGES.fitxer(ENEMIES[z.boss].sprite)), `hi falta ${z.boss}`);
    assert.ok(F.has(`sala_${THEMES[z.theme].peces.sala}`), `hi falta la sala ${z.theme}`);
  }
});

test('la qualitat del dibuix: baixa si el mòbil fa tard, i si no hi guanya res torna on era', () => {
  const { Q, ESGLAONS, tria, fotograma, menys } = QUAL;
  // `dura(Q)`: el que dura cada fotograma, en mil·lèsimes
  const passa = (dura, segons = 90, dpr = 3) => {
    const L = [];
    for (let t = 0; t < segons; ) {
      const dt = dura(Q) / 1000;
      t += dt;
      if (fotograma(dt, dpr)) L.push(Q.esglao);
    }
    return L;
  };
  tria('auto', null, 'x');
  assert.deepEqual([passa(() => 16.7), Q.cap, Q.menys], [[], 3, 0], 'un mòbil ràpid no nota res');
  // Un de lent: s'atura al primer esglaó que el fa anar bé
  assert.deepEqual(passa((q) => 8 + 4 * q.cap * q.cap), [1, 2, 3], 'cada cop una mica menys');
  assert.ok(Q.cap === 1.5 && !Q.prou);
  // En una pantalla de 2, passar de 3 a 2 no canviaria res: se'l salta
  tria('auto', null, 'x');
  assert.equal(passa(() => 40, 8, 2)[0], 2);
  // Un que no passa de 30 per segon per estalviar bateria: quan es veu que no hi guanya res, torna a dalt i no s'hi torna
  tria('auto', null, 'x');
  assert.deepEqual([passa(() => 33.3), Q.esglao, Q.prou], [[1, 2, 3, 4, 5, 0], 0, true]);
  assert.deepEqual(passa(() => 60), []);
  // I es recorda, però només en aquesta versió
  tria('auto', { v: 'x', e: 3, prou: false }, 'x');
  assert.deepEqual([Q.esglao, Q.prou], [3, false]);
  tria('auto', { v: 'x', e: 0, prou: true }, 'x');
  assert.deepEqual([passa(() => 60), Q.prou], [[], true]);
  tria('auto', { v: 'w', e: 3, prou: true }, 'x');
  assert.deepEqual([Q.esglao, Q.prou], [0, false]);
  // Amb poca memòria, comença a mig camí. Triada a mà, no es toca
  tria('auto', null, 'x', 2);
  assert.equal(Q.esglao, 2);
  for (const [id, e] of [['alta', 0], ['mitjana', 2], ['baixa', 4]]) {
    tria(id, { v: 'x', e: 5, prou: false }, 'x');
    assert.deepEqual([Q.esglao, passa(() => 60), Q.auto], [e, [], false], id);
  }
  // Menys guarniment, però mai res de res
  assert.deepEqual([menys(10), menys(1), menys(0)], [3, 1, 0]);
  tria('alta', null, 'x');
  assert.equal(menys(10), 10);
  for (const [i, [cap, m]] of ESGLAONS.entries()) if (i) assert.ok(cap <= ESGLAONS[i - 1][0] && (cap < ESGLAONS[i - 1][0] || m > ESGLAONS[i - 1][1]), `l’esglaó ${i}`);
  // La tria es desa; i el que no s'entén, com si no hi fos
  const n = (raw) => META.normalize({ v: 2, ...raw });
  assert.equal(META.newSave().opts.dibuix, 'auto');
  assert.deepEqual([n({ opts: { dibuix: 'baixa' } }).opts.dibuix, n({ opts: { dibuix: 'or' } }).opts.dibuix], ['baixa', 'auto']);
  assert.deepEqual(n({ fluid: { v: '0.059', e: 3 } }).fluid, { v: '0.059', e: 3, prou: false });
  assert.deepEqual([n({ fluid: { v: '0.059', e: 99 } }).fluid, n({ fluid: 7 }).fluid], [null, null]);
  for (const [, nom] of QUAL.QUALITATS) assert.ok(TEXTS[nom], nom);
});

// ---------- L'equipament (0.063; els graus i els nivells, 0.084) ----------

import * as EQUIP from '../web/js/equip.js';
import * as EQX from '../web/js/eixam-equip.js';

// Una partida desada nova amb granats, i peces de les que es diuen: [model, grau, nivell]. La primera de cada lloc, posada
const ambPeces = (L, granats = 999) => {
  const save = META.newSave();
  save.granats = granats;
  const peces = L.map(([m, r, l]) => EQUIP.guarda(save, EQUIP.nova(m, r, l || 0)).peca);
  for (const p of peces) if (!EQUIP.posada(save, EQUIP.llocDe(p))) EQUIP.posa(save, p.i);
  return [save, ...peces];
};
// L'heroi al camp amb aquests trets i prou: { model: nivell }
const ambTrets = (trets, o = {}) => {
  const base = { abast: 0, cors: 0, mal: 0, velocitat: 0, critics: 0, ulti: 0 };
  return camp({ seed: 21, hp: 40, equip: { ...base, ...o.xifres, trets, mes: o.mes || {}, art: o.art || {}, mena: o.mena || {}, peces: Object.keys(trets).map((m) => [m, 0, 0]) }, ...o });
};
const senyals = (s, id) => s.events.filter((e) => e.t === 'tro' && e.id === `eq_${id}`);
// Un enemic li cau a sobre i el toca un cop. Torna els mitjos cors que ha perdut
const toca = (s) => {
  const e = gent(s, 'taut', s.hero.x + 4, s.hero.y, { hp: 1e7, maxHp: 1e7 });
  s.hero.inv = 0;
  const abans = s.hero.hp;
  EIX.step(s, { x: 0, y: 0 });
  s.foes = s.foes.filter((f) => f !== e);
  return abans - s.hero.hp;
};

test('l’equipament: nou graus de cinc colors, sis llocs i vint-i-quatre models, i tot hi creix', () => {
  const G = EQUIP.GRAUS;
  assert.deepEqual(G.map((g) => g.name), ['Poc comú', 'Rar', 'Rar+', 'Èlit', 'Èlit+', 'Èlit++', 'Èpic', 'Èpic+', 'Llegendari']);
  assert.ok(G.every((g, r) => TEXTS[g.name] && (!r || (g.max > G[r - 1].max && g.c >= G[r - 1].c))));
  assert.deepEqual(G.map((g, r) => EQUIP.mesos(r)), [0, 0, 1, 0, 1, 2, 0, 1, 0]);
  assert.equal(EQUIP.PECA_IDS.length, 24);
  for (const l of EQUIP.LLOC_IDS) {
    const d = EQUIP.LLOCS[l];
    assert.equal(EQUIP.MODELS[l].length, 4, l);
    assert.ok(d.v.length === G.length && d.v.every((v, i) => !i || v >= d.v[i - 1]) && d.v.at(-1) > 3 * d.v[0] - 1, `${l}: cada grau ha de donar tant o més`);
    for (const x of [d.name, d.stat]) assert.ok(TEXTS[x], x);
    // I cada nivell també, fins al límit del grau
    for (let r = 0; r < G.length; r++) {
      const v = (n) => EQUIP.valor({ m: EQUIP.MODELS[l][0], r, l: n });
      for (let n = 1; n <= G[r].max; n++) assert.ok(v(n) >= v(n - 1), `${l} ${r} ${n}`);
      assert.ok(v(G[r].max) > v(0) || (d.mig && G[r].max < 10), `${l}: millorar-la no fa res`);
    }
  }
  const noms = new Set();
  // Els que compten quant s'espera milloren baixant; la resta, pujant
  const baixen = ['capell', 'molsa', 'lluna'];
  for (const [m, d] of Object.entries(EQUIP.PECES)) {
    assert.ok(TEXTS[d.name] && TEXTS[d.tret], `${m} no té traducció`);
    assert.ok(d.tret.includes('{x}') && TEXTS[d.tret].every((x) => x.includes('{x}')), m);
    assert.ok(Object.values(TAULA_IC.ICONES).flat().includes(EQUIP.iconaDe(m)), `${m} no té icona`);
    noms.add(d.name);
    for (let n = 1; n < 8; n++) {
      const [a, b] = [d.x(n), d.x(n + 1)];
      assert.ok(baixen.includes(m) ? b < a && b > 0 : b > a, `${m}: el nivell ${n + 1} no és millor que el ${n}`);
    }
    if (/ \{x\} %/.test(d.tret) && !/més|vida/.test(d.tret)) assert.ok(d.x(8) < 40, `${m}: massa sovint`);
    // Les cinc ratlles: artefactes, elements i xifres que existeixen, amb text
    assert.equal(d.mes.length, EQUIP.OBRE.length, m);
    for (const [k, de, n] of d.mes) {
      assert.ok(n > 0 && (k === 'st' ? EQUIP.QUE[de] && de in EIX.create({ seed: 1 }).st : k === 'mena' ? ED.MENES[de] : ['mal', 'cad'].includes(k) && ED.ARTEFACTES[de]), `${m}: ${k} ${de} ${n}`);
      if (k === 'st') assert.ok(TEXTS[EQUIP.QUE[de].text].every((x) => x.includes('{x}')), de);
    }
    assert.ok(d.mes.filter((x) => x[0] === 'mal').length >= 2 && d.mes.some((x) => x[0] === 'cad'), `${m}: algun tret ha de fer més fort un artefacte concret`);
  }
  assert.equal(noms.size, 24);
});

test('els trets s’obren amb el grau; el darrer no diu què és fins que la peça és llegendària', () => {
  const oberts = (r) => EQUIP.ratlles({ m: 'capell', r, l: 0 }).filter((x) => x.obert).length;
  assert.deepEqual(EQUIP.GRAUS.map((g, r) => oberts(r)), [0, 1, 1, 2, 2, 2, 3, 4, 5]);
  for (let r = 0; r <= EQUIP.ULTIM; r++) {
    const L = EQUIP.ratlles({ m: 'dent', r, l: 0 });
    assert.deepEqual(L.map((x) => x.amagada), [false, false, false, false, r < EQUIP.ULTIM]);
    if (r) assert.ok(EQUIP.nivellTret({ m: 'dent', r }) >= EQUIP.nivellTret({ m: 'dent', r: r - 1 }));
  }
});

test('millorar una peça: d’un en un o de deu en deu, amb el límit del seu grau', () => {
  const [save, a] = ambPeces([['ferro', 1]], 1000);
  assert.equal(EQUIP.sostre(a), 10);
  const u = EQUIP.costMillora(a, 1);
  assert.deepEqual(u, { n: 1, preu: EQUIP.preuNivell(0) });
  assert.equal(EQUIP.millora(save, a.i), 1);
  assert.deepEqual([a.l, save.granats], [1, 1000 - u.preu]);
  // Deu de cop fan els que hi càpiguen, i costen el mateix que d'un en un
  const d = EQUIP.costMillora(a, 10);
  assert.equal(d.n, 9);
  let suma = 0;
  for (let l = 1; l < 10; l++) suma += EQUIP.preuNivell(l);
  assert.equal(d.preu, suma);
  // Sense prou granats per a tots, cap
  save.granats = d.preu - 1;
  assert.equal(EQUIP.millora(save, a.i, 10), 0);
  save.granats++;
  assert.deepEqual([EQUIP.millora(save, a.i, 10), a.l, save.granats], [9, 10, 0]);
  save.granats = 999;
  assert.deepEqual([EQUIP.millora(save, a.i), EQUIP.costMillora(a), save.granats], [0, { n: 0, preu: 0 }, 999]);
  // Cada cop costa més
  for (let l = 1; l < 60; l++) assert.ok(EQUIP.preuNivell(l) >= EQUIP.preuNivell(l - 1));
  assert.ok(EQUIP.preuNivell(59) > 5 * EQUIP.preuNivell(0));
});

test('vendre una peça torna els granats que s’hi han posat; bloquejada, ni es ven ni es trenca', () => {
  const [save, a, b, c, d] = ambPeces([['dent', 3, 7], ['lluna', 3], ['neu', 3], ['serp', 3]], 0);
  assert.equal(EQUIP.preuVenda(a), EQUIP.VEN[3] + EQUIP.posat(7));
  assert.equal(EQUIP.bloqueja(save, a.i), true);
  assert.deepEqual([EQUIP.ven(save, a.i), save.granats, save.equip.peces.length], [0, 0, 4]);
  assert.ok(!EQUIP.materials(save, b).includes(a));
  assert.equal(EQUIP.bloqueja(save, a.i), false);
  assert.equal(EQUIP.ven(save, a.i), EQUIP.VEN[3] + EQUIP.posat(7));
  assert.ok(save.granats === EQUIP.VEN[3] + EQUIP.posat(7) && !EQUIP.posada(save, 'amulet') && EQUIP.ven(save, a.i) === 0);
  assert.ok(EQUIP.VEN.every((x, r) => !r || x > EQUIP.VEN[r - 1]));
  // Pujar-ne una de grau per vendre-la mai no surt a compte
  for (let r = 0; r < EQUIP.ULTIM; r++) assert.ok(EQUIP.VEN[r + 1] < 3 * EQUIP.VEN[r], `grau ${r}`);
  assert.ok(c && d);
});

test('pujar una peça de grau: es queda, i se’n trenquen dues altres del mateix color', () => {
  const [save, a, b, c, d, e] = ambPeces([['capell', 1, 6], ['corb', 2, 4], ['neu', 1], ['serp', 1, 2], ['ferro', 3]], 0);
  // Ni les posades, ni les d'un altre color: el capell, la neu i el ferro es porten
  assert.deepEqual(EQUIP.materials(save, a).map((p) => p.i), [d.i, b.i], 'les que valen menys, primer');
  assert.deepEqual(EQUIP.materials(save, c).map((p) => p.i), [d.i, b.i]);
  assert.ok(EQUIP.potPujar(save, a) && !EQUIP.potPujar(save, e) && EQUIP.perPujar(save) === a, 'primer, les que es porten; de les del mateix grau, la de més nivell');
  const prev = EQUIP.pujada(a);
  const x = EQUIP.combina(save, a.i, [b.i, d.i]);
  assert.ok(x.peca === a && a.r === prev.r && a.r === 2 && a.l === 6 && a.m === 'capell', 'conserva el model i el nivell');
  assert.deepEqual([x.granats, save.granats], [EQUIP.posat(4) + EQUIP.posat(2), EQUIP.posat(4) + EQUIP.posat(2)], 'els granats de les trencades tornen');
  assert.ok(!EQUIP.peca(save, b.i) && !EQUIP.peca(save, d.i) && EQUIP.duta(save, a) && save.equip.peces.length === 3);
  // El que no es pot: una de sola, la mateixa dos cops, una que es porta, una que no hi és
  const [s2, f, g, h, k] = ambPeces([['os', 0], ['brasa', 0], ['lladre', 0], ['molsa', 0]]);
  for (const L of [[g.i], [g.i, g.i], [g.i, k.i], [g.i, 99], [f.i, g.i]]) assert.equal(EQUIP.combina(s2, f.i, L), null, JSON.stringify(L));
  assert.equal(s2.equip.peces.length, 4);
  assert.ok(EQUIP.combina(s2, f.i, [g.i, h.i]).peca.r === 1);
  // Una de llegendària no puja més
  const [s3, m] = ambPeces([['dent', 8], ['lluna', 8], ['corall', 8]]);
  assert.ok(!EQUIP.materials(s3, m).length && !EQUIP.potPujar(s3, m) && EQUIP.perPujar(s3) === null);
});

test('combinar-ho tot de cop: fins al grau que es tria, abans les que es porten, i el que s’anuncia és el que passa', () => {
  let k = 5;
  const rnd = () => ((k = (k * 48271) % 2147483647) / 2147483647);
  const fes = () => {
    const save = META.newSave();
    for (let i = 0; i < 60; i++) EQUIP.guarda(save, EQUIP.nova(EQUIP.PECA_IDS[Math.floor(rnd() * 24)], [0, 0, 0, 1, 1, 3][Math.floor(rnd() * 6)], Math.floor(rnd() * 4)));
    return save;
  };
  for (let fins = 1; fins <= EQUIP.ULTIM; fins++) {
    const save = fes();
    const posades = JSON.stringify(save.equip.posat);
    const fix = save.equip.peces.find((p) => !EQUIP.duta(save, p) && p.r === 0);
    EQUIP.bloqueja(save, fix.i);
    const [abans, granats, val] = [save.equip.peces.length, save.granats, save.equip.peces.reduce((n, p) => n + EQUIP.posat(p.l), 0)];
    const diu = EQUIP.provaDeCop(save, fins);
    assert.equal(save.equip.peces.length, abans, 'provar-ho no toca res');
    const x = EQUIP.deCop(save, fins);
    assert.deepEqual([x.n, x.n * 2, x.granats], [diu.n, diu.trencades, diu.granats]);
    assert.ok(x.n > 0 && save.equip.peces.length === abans - 2 * x.n && save.granats === granats + x.granats);
    // Cap granat no es perd: els que hi havia a les peces, ara són a les que queden o al moneder
    assert.equal(save.equip.peces.reduce((n, p) => n + EQUIP.posat(p.l), 0) + x.granats, val);
    assert.equal(JSON.stringify(save.equip.posat), posades, 'les que es porten es queden posades');
    assert.ok(EQUIP.peca(save, fix.i), 'una de bloquejada no es trenca');
    // Per sota del grau triat, no en queda cap que encara es pugui pujar; i cap no hi passa per sobre
    assert.ok(!save.equip.peces.some((p) => p.r < fins && EQUIP.potPujar(save, p)));
    assert.ok(x.peces.length && x.peces.every((p) => p.r <= Math.max(fins, 3)));
    assert.equal(EQUIP.deCop(save, fins).n, 0);
  }
});

test('vendre’n unes quantes de cop: ni les que es porten ni les bloquejades', () => {
  const [save, a, b, c, d] = ambPeces([['capell', 0], ['corb', 0, 2], ['barretina', 1], ['corb', 0]], 0);
  EQUIP.bloqueja(save, d.i);
  assert.deepEqual([a, b, c, d].map((p) => EQUIP.venal(save, p)), [false, true, true, false]);
  const n = EQUIP.preuVenda(b) + EQUIP.preuVenda(c);
  assert.equal(EQUIP.venTot(save, [b.i, c.i, d.i]), n);
  assert.ok(save.granats === n && save.equip.peces.length === 2);
});

test('l’equip nou va a la bossa: cap cofre no el posa a l’heroi, i a Equip s’avisa que se’n pot posar', () => {
  for (const id of ['fusta', 'ferro', 'or']) {
    const save = META.newSave();
    save.cofres = { ...save.cofres, [id]: 12 };
    // La calaixera n'ensenya unes quantes i se'n tria una
    const got = Array.from({ length: 12 }, () => (save.tria ? { equip: [COFRES.tria(save, 0)] } : COFRES.obre(save, id))).flatMap((g) => g.equip);
    assert.ok(got.length && got.every((x) => !EQUIP.duta(save, x.peca)), id);
    assert.deepEqual([save.equip.posat, EQUIP.sumari(save), EQUIP.lliures(save).length], [{}, null, got.length], id);
    assert.ok(EQUIP.potMillorar(save).length, id);
  }
});

test('l’equip: posar, treure, el millor de cada lloc i la bossa plena', () => {
  const [save, a, b] = ambPeces([['espardenyes', 0], ['follet', 2]], 0);
  assert.deepEqual(EQUIP.potMillorar(save), ['botes']);
  assert.deepEqual(EQUIP.posaMillor(save), ['botes']);
  assert.ok(EQUIP.duta(save, b) && !EQUIP.potMillorar(save).length);
  assert.ok(EQUIP.posa(save, a.i) && EQUIP.duta(save, a) && !EQUIP.posa(save, 77));
  assert.ok(EQUIP.treu(save, 'botes') && !EQUIP.treu(save, 'botes') && EQUIP.sumari(save) === null);
  // Amb el mateix grau i nivell no cal canviar la que es porta; amb més nivell, sí
  const [s2, c, d] = ambPeces([['neu', 1], ['serp', 1]]);
  assert.ok(!EQUIP.potMillorar(s2).length && EQUIP.millor(s2, 'anell') === c);
  d.l = 1;
  assert.ok(EQUIP.millor(s2, 'anell') === d);
  // Quan no n'hi caben més, la que surt es ven sola
  while (EQUIP.lliures(s2).length < EQUIP.MAX_PECES) EQUIP.guarda(s2, EQUIP.nova('neu', 0));
  const g = s2.granats;
  const r = EQUIP.guarda(s2, EQUIP.nova('dent', 3));
  assert.deepEqual([r.granats, s2.granats - g, EQUIP.lliures(s2).length], [EQUIP.VEN[3], EQUIP.VEN[3], EQUIP.MAX_PECES]);
  assert.equal(new Set(s2.equip.peces.map((p) => p.i)).size, EQUIP.MAX_PECES + 1, 'cada peça té un número propi, i la que es porta posada no ocupa lloc');
});

test('l’equip és de cada heroi: el que porta un no surt a la llista, ni es ven, ni es trenca, ni li pren un altre sense voler', () => {
  const [save, a, b, c] = ambPeces([['espardenyes', 0], ['follet', 2], ['neu', 1]], 0);
  save.heroes = ['fanaler', 'roc'];
  EQUIP.posa(save, b.i);
  EQUIP.posa(save, c.i);
  assert.deepEqual([save.hero, EQUIP.quiDuu(save, b), EQUIP.lliures(save).map((p) => p.i)], ['fanaler', 'fanaler', [a.i]]);
  // Es canvia d'heroi: no porta res, i la llista continua ensenyant només el que és lliure
  save.hero = 'roc';
  assert.deepEqual([EQUIP.duu(save), EQUIP.sumari(save), EQUIP.lliures(save).map((p) => p.i), EQUIP.seva(save, b), EQUIP.duta(save, b)], [{}, null, [a.i], false, true]);
  assert.ok(EQUIP.sumari(save, 'fanaler'));
  // «El millor» tria entre el que és lliure: no despulla ningú
  assert.deepEqual([EQUIP.potMillorar(save), EQUIP.posaMillor(save), EQUIP.quiDuu(save, a), EQUIP.quiDuu(save, b), EQUIP.lliures(save).length], [['botes'], ['botes'], 'roc', 'fanaler', 0]);
  // Ni es ven ni serveix per combinar el que porta algú
  assert.ok(!EQUIP.venal(save, b) && !EQUIP.venal(save, a) && EQUIP.ven(save, b.i) === 0);
  // Si se li dona expressament a un altre, canvia de mans: una peça no la porten dos
  EQUIP.posa(save, b.i, 'roc');
  assert.deepEqual([EQUIP.quiDuu(save, b), EQUIP.posada(save, 'botes', 'fanaler'), EQUIP.posada(save, 'anell', 'fanaler').i, EQUIP.lliures(save).map((p) => p.i)], ['roc', null, c.i, [a.i]]);
  // I en desar i tornar, cadascú amb el seu
  const torna = META.normalize(JSON.parse(JSON.stringify({ v: 2, ...save })));
  assert.deepEqual(torna.equip.posat, save.equip.posat);
});

test('cada cofre porta una peça, més bona com millor és el cofre, i sempre en la proporció que diu el %', () => {
  const mitjana = (id, nivell) => {
    const rnd = rng(7);
    const n = EQUIP.GRAUS.map(() => 0);
    for (let i = 0; i < 6000; i++) n[EQUIP.deCofre(id, rnd, nivell).r]++;
    const w = EQUIP.pesos(id, nivell);
    n.forEach((x, r) => assert.ok(Math.abs(x / 60 - (w[r] || 0)) < 2.5, `${id} ${nivell}, grau ${r}: ${n}`));
    return n.reduce((a, x, r) => a + x * r, 0) / 6000;
  };
  const M = [mitjana('fusta'), mitjana('ferro'), ...EQUIP.NIVELLS.map((_, i) => mitjana('or', i + 1))];
  M.forEach((x, i) => assert.ok(!i || x > M[i - 1], M.map((y) => y.toFixed(2)).join(' ')));
});

test('el desat: els vidres passen a granats, i l’equip es repara si ve malmès', () => {
  const n = (raw) => META.normalize({ v: 2, ...raw });
  assert.deepEqual([n({ vidres: 37 }).granats, n({ granats: 5, vidres: 37 }).granats, 'vidres' in n({ vidres: 37 })], [185, 25, false]);
  // Qui ja jugava troba, un sol cop, dues calaixeres per a les peces i unes quantes gerres per als fragments
  const vell = n({ vidres: 3, stats: { runs: 12 }, cofres: { ferro: 1 } });
  assert.deepEqual([vell.cofres.ferro, vell.safirs >= 4 * COFRES.COFRES.fang.safirs], [3, true]);
  assert.deepEqual(n(JSON.parse(JSON.stringify(vell))).cofres, vell.cofres);
  assert.deepEqual(n({}).cofres, {});
  // Anada i tornada
  const [save, a, b] = ambPeces([['capell', 2, 5], ['lluna', 1]]);
  EQUIP.bloqueja(save, b.i);
  const torna = n(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(torna.equip, save.equip);
  // Les peces d'abans de la 0.084, amb quatre rareses, passen al grau del seu color
  const E = n({ equip: { n: 4, peces: [0, 1, 2, 3].map((r) => ({ i: r + 1, m: 'neu', r, t: [1, 0, 0, 0] })), posat: { anell: 3 } } }).equip;
  assert.deepEqual(E, { n: 4, peces: [0, 1, 3, 6].map((r, i) => ({ i: i + 1, m: 'neu', r, l: 0 })), posat: { fanaler: { anell: 3 } } }, 'i les que es portaven es queden a l’heroi triat');
  // El que no s'entén se'n va; el que li falta, s'arregla
  const F = n({ equip: { n: 2, peces: [{ i: 9, m: 'capell', r: 1, l: 99 }, { i: 9, m: 'corb', r: 0, l: 0 }, { i: 3, m: 'espasa', r: 0 }, { i: 4, m: 'os', r: 19 }, null, { i: 5, m: 'os', r: 0 }], posat: { casc: 9, guants: 9, amulet: 44 } } }).equip;
  assert.deepEqual(F, { n: 9, peces: [{ i: 9, m: 'capell', r: 1, l: 10 }, { i: 5, m: 'os', r: 0, l: 0 }], posat: { fanaler: { casc: 9 } } });
  for (const x of [7, [], { peces: 4 }, null]) assert.deepEqual(n({ equip: x }).equip, EQUIP.buit());
  assert.ok(a);
});

test('tot el que es guanya s’explica en tocar-ho: cada clau, fragment, peça i moneda té la seva fitxa, amb textos als quatre idiomes', () => {
  const src = ['monedes-panell', 'mapes-panell', 'missions-panell', 'rang-panell', 'compte-panell', 'venda-panell', 'corb-panell', 'temporada-panell', 'cofres-panell', 'herois-panell'].map((n) => [n, fs.readFileSync(new URL(`../web/js/${n}.js`, import.meta.url), 'utf8')]);
  for (const [n, t] of src) assert.ok(/dataset\.que|\bque\b|caixaPremi|caixes\(/.test(t), `${n}: els premis no diuen què són`);
  const q = fs.readFileSync(new URL('../web/js/que-es.js', import.meta.url), 'utf8');
  for (const k of ['clau', 'frag', 'peca', 'artefacte', 'segell']) assert.ok(new RegExp(`  ${k}(\\(|:)`).test(q), k);
  // Cada clau diu quin cofre obre
  for (const [id, c] of Object.entries(COFRES.COFRES)) if (c.clau) assert.ok(c.name && c.art, id);
  for (const k of ['Obre: {cofre}', 'Clau', 'Artefacte', 'És a la Botiga, a «Cofres». Cada clau l’obre un cop.', 'A partir d’ara pot sortir a les partides.', 'Botiga del Corb']) assert.equal(TEXTS[k]?.length, 3, k);
});

test('l’equip a l’Eixam: les xifres dels sis llocs i els trets oberts se sumen a l’heroi, a tots per igual', () => {
  const save = META.newSave();
  EQUIP.omple(save, 1, () => 0, 0, 10);
  const de = EQUIP.sumari(save);
  assert.deepEqual([de.abast, de.cors, de.mal, de.velocitat, de.critics, de.ulti], ['capell', 'pitral', 'ferro', 'espardenyes', 'serp', 'dent'].map((m) => EQUIP.valor({ m, r: 1, l: 10 })));
  assert.deepEqual(de.trets, { capell: 2, pitral: 2, ferro: 2, espardenyes: 2, serp: 2, dent: 2 });
  assert.deepEqual([de.mes, de.mena, de.art.martell, de.art.escut], [{}, {}, { mal: 30, cad: 0 }, { mal: 15, cad: 0 }], 'el mateix artefacte se suma');
  for (const hero of Object.keys(ED.INICI)) {
    const a = nit({ ...HL.alEixam(hero, 3, {}, null) }).st;
    const b = nit({ ...HL.alEixam(hero, 3, {}, de) }).st;
    const d = (k) => Math.round((b[k] - a[k]) * 1000) / 1000;
    assert.deepEqual([d('area'), d('maxHp'), Math.round((b.dmg / a.dmg - 1) * 1000) / 1000, d('spd'), d('crit'), d('ulti'), d('fort'), d('dent')], [de.abast / 100, de.cors, de.mal / 100, de.velocitat / 100, de.critics / 100, de.ulti / 100, 0.08, 0.12], hero);
  }
  // Amb tot llegendari, les ratlles obertes hi són totes (el mal, multiplicat pel dels guants)
  const ric = META.newSave();
  EQUIP.omple(ric, 8, () => 0, 0);
  const t = EQUIP.sumari(ric);
  const x = nit({ ...HL.alEixam('fanaler', 3, {}, t) }).st;
  const y = nit({ ...HL.alEixam('fanaler', 3, {}, { ...t, mes: {} }) }).st;
  assert.deepEqual(Object.keys(t.mes).filter((k) => Math.abs(x[k] - y[k] - (EQUIP.QUE[k].cors ? t.mes[k] : t.mes[k] / 100) * (k === 'dmg' ? 1 + t.mal / 100 : 1)) > 1e-9), []);
  // Sense res posat, res no canvia
  assert.equal(EIX.create({ seed: 2, equip: null }).eq, null);
  assert.equal(EIX.create({ seed: 2, equip: EQUIP.sumari(META.newSave()) }).eq, null);
});

test('un tret que fa més fort un artefacte només toca aquell, i un d’element, els atacs d’aquell element', () => {
  const fa = (o) => {
    const s = ambTrets({ dent: 1 }, { ...o, crit: 0, first: null });
    s.slots.length = 0;
    EIX.take(s, { id: 'orbes' });
    s.st.crit = 0;
    const e = gent(s, 'taut', 50, 0, { hp: 1e8, maxHp: 1e8 });
    for (let i = 0; i < 400; i++) {
      Object.assign(e, { x: s.hero.x + 34, y: s.hero.y });
      s.hero.inv = 1;
      EIX.step(s, { x: 0, y: 0 });
    }
    return s.by.orbes;
  };
  const res = fa({});
  assert.ok(res > 0);
  assert.ok(Math.abs(fa({ art: { orbes: { mal: 50, cad: 0 } } }) / res - 1.5) < 0.12, `mal: ${fa({ art: { orbes: { mal: 50, cad: 0 } } }) / res}`);
  assert.equal(fa({ art: { fona: { mal: 50, cad: 50 } } }), res);
  assert.ok(fa({ art: { orbes: { mal: 0, cad: 50 } } }) > res);
  // L'element, a tot cop que en sigui
  const cop = (mena, by) => {
    const s = ambTrets({ dent: 1 }, { mena });
    s.st.crit = 0;
    const e = gent(s, 'taut', 60, 0, { hp: 1e8, maxHp: 1e8 });
    EIX.fereix(s, e, 1000, { by });
    return 1e8 - e.hp;
  };
  const foc = Object.keys(ED.ARTEFACTES).find((a) => ED.ARTEFACTES[a].mena === 'foc');
  const altre = Object.keys(ED.ARTEFACTES).find((a) => ED.ARTEFACTES[a].mena && ED.ARTEFACTES[a].mena !== 'foc');
  assert.ok(Math.abs(cop({ foc: 40 }, foc) / cop({}, foc) - 1.4) < 0.01 && Math.abs(cop({ foc: 40 }, altre) / cop({}, altre) - 1) < 1e-6);
});

test('els trets que sumen: cada un toca la seva xifra', () => {
  const base = ambTrets({ dent: 1 }).st;
  const mira = { corb: ['critmes', 0.18], barretina: ['xp', 0.06], llop: ['ferit', 0.12], ferro: ['fort', 0.08], lladre: ['or', 0.08], os: ['cad', 0.04], espardenyes: ['mag', 0.18], trevol: ['sort', 0.1] };
  for (const [m, [k, x]] of Object.entries(mira)) {
    const st = ambTrets({ dent: 1, [m]: 2 }).st;
    assert.ok(Math.abs(Math.abs(st[k] - base[k]) - x) < 1e-9, `${m}: ${st[k]} contra ${base[k]}`);
  }
  assert.ok(ambTrets({ follet: 3 }).st.esq > 0.05 && ambTrets({ calavera: 3 }).st.remata === 0.06);
  assert.equal(ambTrets({ molsa: 1 }).st.regen, 200);
});

test('el Capell de ferro para un cop sencer i s’ha de refer', () => {
  const s = ambTrets({ capell: 1 });
  const h = s.hero;
  const pica = () => toca(s);
  const r = EQUIP.PECES.capell.x(1);
  assert.equal(pica(), 0);
  assert.ok(h.inv > 0.5, 'i un moment de respir');
  assert.equal(senyals(s, 'capell').length, 1);
  assert.ok(pica() > 0, 'el segon ja toca');
  s.t += r + 0.1;
  assert.equal(pica(), 0, 'al cap de l’estona torna a parar');
});

test('quan el toquen: el Pitral el guarda una mica més i el Davantal esclata', () => {
  const inv = (trets) => {
    const s = ambTrets(trets);
    assert.ok(toca(s) > 0);
    return s.hero.inv;
  };
  assert.ok(Math.abs(inv({ pitral: 2 }) - inv({ dent: 1 }) - 0.15) < 1e-9);
  const s = ambTrets({ davantal: 2 });
  const [prop, lluny] = [gent(s, 'taut', 20, 0, { hp: 1e5, maxHp: 1e5 }), gent(s, 'taut', 120, 0, { hp: 1e5, maxHp: 1e5 })];
  passa(s, 0.05);
  const l = lluny.hp;
  s.events.length = 0;
  toca(s);
  assert.ok(prop.hp < 1e5 - 60 && lluny.hp === l);
  assert.equal(s.events.filter((e) => e.t === 'esclat' && e.by === 'eq_davantal').length, 1);
  assert.ok(s.by.eq_davantal > 0 && COMPTE.font('eq_davantal', 'fanaler').name === EQUIP.PECES.davantal.name);
});

test('la Branca de corall l’aixeca un sol cop per viatge, abans que cap altra cosa', () => {
  const s = ambTrets({ corall: 2 }, { revives: 1 });
  s.hero.hp = 1;
  toca(s);
  assert.deepEqual([s.phase, s.revives, s.eq.alcat], ['joc', 1, true]);
  assert.equal(s.hero.hp, Math.ceil(s.hero.maxHp * 0.3));
  assert.equal(senyals(s, 'corall').length, 1);
  s.hero.hp = 1;
  toca(s);
  assert.equal(s.revives, 0, 'el segon cop ja gasta el segon alè');
});

test('el Medalló de lluna: cada tants morts, una llàgrima al més gros dels de prop', () => {
  const s = ambTrets({ lluna: 8 });
  const n = EQUIP.PECES.lluna.x(8);
  const gros = gent(s, 'taut', 60, 10, { hp: 1e6, maxHp: 1e6 });
  passa(s, 0.05);
  s.events.length = 0;
  for (let i = 0; i < n; i++) {
    const e = gent(s, 'rata', -90 - i, 40, { hp: 1 });
    EIX.fereix(s, e, 99, { by: 'orbes' });
  }
  assert.equal(senyals(s, 'lluna').length, 1, `${n} morts, una llàgrima`);
  const v = gros.hp;
  passa(s, EQX.Q.lluna.triga + 0.1);
  assert.ok(gros.hp < v - 60, 'no li ha caigut a sobre');
  assert.equal(s.eq.llagrimes.length, 0);
});

test('els Esclops trepitgen caminant, i només si hi ha algú a tocar', () => {
  const s = ambTrets({ esclops: 1 });
  passa(s, 8, { x: 1, y: 0 });
  assert.equal(senyals(s, 'esclops').length, 0, 'sense ningú, s’espera');
  assert.equal(s.eq.pas, EQX.Q.esclops.cada);
  const e = gent(s, 'taut', s.hero.x + 24, s.hero.y, { hp: 1e5, maxHp: 1e5 });
  passa(s, 0.1);
  assert.ok(senyals(s, 'esclops').length === 1 && e.hp < 1e5 && s.eq.pas < 30);
});

test('en obrir un cofre, les Botes de set llegües; en llançar la ulti, la Campaneta', () => {
  const s = ambTrets({ llegues: 3 });
  const corre = () => {
    const x = s.hero.x;
    passa(s, 0.5, { x: 1, y: 0 });
    return s.hero.x - x;
  };
  corre();
  const lent = corre();
  EIX.openChest(s, 1);
  assert.equal(senyals(s, 'llegues').length, 1);
  corre();
  assert.ok(corre() > lent * 1.25);
  passa(s, 5);
  corre();
  assert.ok(Math.abs(corre() - lent) < 1, 'dura el que diu');
  const u = ambTrets({ campaneta: 4 }, { ulti: 'correfoc' });
  EIX.donaUlti(u, 'correfoc', 1);
  u.ulti.c = 1;
  EIX.step(u, { x: 0, y: 0, ulti: true });
  assert.ok(u.hero.inv >= 2.9 && senyals(u, 'campaneta').length === 1);
});

test('els anells: la serp enverina i la neu glaça, de tant en tant', () => {
  const prova = (trets) => {
    const s = ambTrets(trets);
    const e = gent(s, 'taut', 60, 0, { hp: 1e8, maxHp: 1e8 });
    let gel = 0;
    for (let i = 0; i < 1500; i++) {
      s.t += 0.05;
      e.gel = 0;
      EIX.fereix(s, e, 5, { by: 'orbes' });
      if (e.gel > 0) gel++;
      s.events.length = 0;
    }
    return [s.by.eq_serp || 0, s.by.eq_neu || 0, gel];
  };
  const [serp, , sense] = prova({ serp: 6 });
  const [, neu] = prova({ neu: 6 });
  assert.ok(serp > 0 && neu > 0 && sense === 0);
  assert.deepEqual(prova({ dent: 1 }), [0, 0, 0]);
});

test('la partida desada guarda el que l’equip té a mig fer, i una de vella hi entra sense', () => {
  const save = META.newSave();
  EQUIP.omple(save, 7, () => 0.4, null, 12);
  const s = camp({ seed: 3, hp: 20, equip: EQUIP.sumari(save) });
  passa(s, 1, { x: 1, y: 0 });
  Object.assign(s.eq, { morts: 7, pas: 55, alcat: true });
  const d = JSON.parse(EIX.desa(s));
  const t = EIX.repren(JSON.stringify(d));
  assert.deepEqual(t.eq, s.eq);
  assert.deepEqual(t.st, s.st);
  delete d.eq;
  assert.equal(EIX.repren(JSON.stringify(d)).eq, null);
  const de = s.eq.de;
  for (const mal of [{ trets: { espasa: 2 }, peces: [] }, { ...de, mes: { no: 3 } }, { ...de, art: { os: 4 } }, { ...de, mes: null }, { ...de, peces: [['capell', 1, [1, 0, 0, 0]], ['espasa', 1, 1]] }, { ...de, mena: { aire: 2 } }]) {
    d.eq = { de: mal };
    assert.equal(EIX.repren(JSON.stringify(d)).eq, null, 'un equip que no s’entén no trenca la partida');
  }
});

test('tot el que fa una peça al camp es veu: cada senyal i cada esclat tenen el seu dibuix', () => {
  const llegeix = (f) => fs.readFileSync(new URL(`../web/js/${f}`, import.meta.url), 'utf8');
  const regles = llegeix('eixam-equip.js');
  const dibuix = llegeix('eixam-or.js');
  const joc = llegeix('eixam-joc.js');
  const fets = [...regles.matchAll(/diu\(s, '(\w+)'/g)].map((m) => m[1]);
  assert.ok(fets.length >= 9);
  for (const id of [...fets, 'follet']) assert.ok(dibuix.includes(`  eq_${id}: {`), `el senyal de ${id}`);
  const esclats = [...regles.matchAll(/U\.blast\([^;]*by: '(eq_\w+)'/g)].map((m) => m[1]);
  assert.ok(esclats.length >= 4);
  for (const id of esclats) assert.ok(new RegExp(`${id}: \\['#`).test(joc), `l’esclat ${id}`);
});

// ---------- L'Eixam: dos camins ----------

test('l’Eixam, els dos portals: porten a mapes diferents, amb regals diferents, mai a un on ja s’ha estat; el tercer mapa només en té un, cap al far', () => {
  const vistos = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    const s = portalA({ seed });
    const P = s.portal.portes;
    assert.equal(P.length, 2);
    assert.ok(P.every((p) => ED.MITJOS.includes(p.a)) && P[0].a !== P[1].a, `${seed}: ${P.map((p) => p.a)}`);
    assert.ok(P.every((p) => ED.REGALS[p.dona]) && P[0].dona !== P[1].dona, `${seed}: ${P.map((p) => p.dona)}`);
    assert.ok(Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) > 2.4 * ED.VIATGE.portal.r, 'amb un peu a cada un no s’hi pot ser');
    P.forEach((p) => vistos.add(p.a));
    // S'entra pel segon, i d'aquell mapa en surten els que queden
    const va = entra(s, P[1].a);
    s.hero.hp = s.hero.maxHp = 99;
    passa(s, ED.VIATGE.portal.obre + ED.VIATGE.portal.entra + ED.VIATGE.portal.passa + 0.3);
    assert.deepEqual([s.nit, s.mapa, s.ruta], [va.a, 1, ['cementiri', va.a]], `${seed}`);
    EIX.obrePortal(s);
    const Q = s.portal.portes.map((p) => p.a);
    assert.ok(Q.length === 2 && Q[0] !== Q[1] && Q.every((a) => ED.MITJOS.includes(a) && a !== va.a), `${seed}: ${Q}`);
    EIX.arriba(s, 2, s.portal.portes[0].a);
    EIX.obrePortal(s);
    assert.deepEqual(s.portal.portes.map((p) => [p.a, p.dona]), [['far', null]], 'del tercer, només cap al far, i sense regal');
  }
  assert.deepEqual([...vistos].sort(), [...ED.MITJOS].sort(), 'surten tots els mapes');
});

test('l’Eixam, els regals dels portals: cada un dona el que diu, un sol cop i en arribar', () => {
  const prova = (id) => {
    const s = portalA({ seed: 4 });
    const P = s.portal.portes[0];
    P.dona = id;
    s.hero.hp = 1;
    const abans = { level: s.level, tresors: s.tresors, tria: s.ulti.tria, or: s.gold, maxHp: s.hero.maxHp };
    entra(s, P.a);
    const L = mira(s, ED.VIATGE.portal.obre + ED.VIATGE.portal.entra + ED.VIATGE.portal.passa + 0.2);
    assert.deepEqual(L.filter((e) => e.t === 'regal').map((e) => [e.id, e.n]), [[id, ED.REGALS[id].n]], id);
    return [s, abans];
  };
  const [a, a0] = prova('nivells');
  assert.equal(a.level, a0.level + ED.REGALS.nivells.n);
  const [b, b0] = prova('tresor');
  assert.equal(b.tresors, b0.tresors + 1);
  const [c, c0] = prova('ulti');
  assert.equal(c.ulti.tria, c0.tria + 1);
  const [d, d0] = prova('vida');
  assert.deepEqual([d.hero.maxHp, d.hero.hp], [d0.maxHp + 2 * ED.REGALS.vida.n, d.hero.maxHp]);
  // L'or és just el que valen els primers cofres del mapa nou
  const [e, e0] = prova('or');
  const [f] = prova('tresor');
  const val = Array.from({ length: ED.REGALS.or.n }, (_, i) => TRO.preu(f, i)).reduce((x, y) => x + y, 0);
  assert.ok(Math.abs(e.gold - e0.or - val) <= 1, `${e.gold - e0.or} i ${val}`);
  // I tots es poden llegir abans d'entrar-hi
  for (const [id, r] of Object.entries(ED.REGALS)) assert.ok(TEXTS[r.name] && TEXTS[r.diu] && hasIcon(r.icon) && r.diu.length <= 34, id);
});

test('l’Eixam, els dos portals: es desen oberts, i una partida de quan n’hi havia un de sol es reprèn', () => {
  const s = portalA({ seed: 6 });
  passa(s, 1);
  const v = EIX.repren(EIX.desa(s));
  assert.deepEqual(v.portal.portes, s.portal.portes);
  passa(s, 1, { x: 1, y: 0 });
  passa(v, 1, { x: 1, y: 0 });
  assert.equal(EIX.desa(v), EIX.desa(s));
  // Com eren abans: sense ruta, i amb un portal que no deia on portava
  const vell = JSON.parse(EIX.desa(s));
  delete vell.ruta;
  delete vell.portal.portes;
  delete vell.portal.a;
  delete vell.portal.dona;
  const w = EIX.repren(JSON.stringify(vell));
  assert.deepEqual([w.ruta, w.portal.portes.length], [['cementiri'], 1]);
  assert.ok(ED.MITJOS.includes(w.portal.portes[0].a));
  // I a mig viatge, el camí que feia tothom
  const f = JSON.parse(EIX.desa(nit({ nit: 'farga' })));
  delete f.ruta;
  const g = EIX.repren(JSON.stringify(f));
  assert.deepEqual(g.ruta, ['cementiri', 'panta', 'farga'].slice(0, g.mapa + 1).slice(0, -1).concat('farga'));
  // Un camí que no pot ser es torna a fer
  const x = EIX.repren(JSON.stringify({ ...JSON.parse(EIX.desa(nit({ nit: 'panta' }))), ruta: ['cementiri', 'lluna'] }));
  assert.deepEqual(x.ruta, ['cementiri', 'panta']);
});

// ---------- L'Eixam: la Geoda ----------

// Un cristall ja crescut, on es vulgui
const cristall = (s, x, y, o = {}) => {
  const v = { id: s.ids++, x, y, t: 5, T: 0.9, life: 26, or: 0, rosa: 0, esb: 0, ...o };
  s.vidres.push(v);
  return v;
};
const geoda = (o = {}) => {
  const s = camp({ nit: 'geoda', hp: 60, ...o });
  s.vidres.length = 0;
  s.clock.vidre = 1e9;
  return s;
};

test('l’Eixam, la Geoda: comença amb menairons, hi venen el Marquès i el Talp, i al final la Mirallera', () => {
  const N = ED.NITS.geoda;
  assert.deepEqual([N.primers, N.esbart, N.elits, N.cap], ['menairo', 'espia', ['marques', 'talp'], 'mirallera']);
  const qui = new Set(N.etapes.flatMap((e) => Object.keys(e.mix)));
  assert.deepEqual([...qui].sort(), ['diapaso', 'goja', 'menairo', 'reflex', 'sembrador']);
  // Cap dels seus enemics no ataca amb un raig
  for (const id of [...qui, N.esbart, ...N.elits, N.cap]) assert.ok(!['raig', 'mira', 'beam'].includes(ED.FOES[id].ai), id);
  const s = nit({ nit: 'geoda' });
  assert.deepEqual([s.nit, s.mapa, s.ruta], ['geoda', 1, ['cementiri', 'geoda']]);
  capA(s);
  const L = mira(s, 3);
  assert.ok(s.boss && s.boss.type === 'mirallera' && L.some((e) => e.t === 'cap' && e.type === 'mirallera'));
});

test('l’Eixam, la Geoda: els cristalls broten sols, en un lloc net i mai massa, i als altres mapes no', () => {
  const s = geoda();
  s.clock.vidre = 0;
  const L = mira(s, 40).filter((e) => e.t === 'brot');
  assert.ok(L.length > 12 && L.length < 40, String(L.length));
  assert.ok(L.every((e) => Math.hypot(e.x - s.hero.x, e.y - s.hero.y) >= ED.CRISTALLS.lluny[0] - 1e-6));
  assert.ok(s.vidres.length <= ED.CRISTALLS.max);
  const t = nit({ nit: 'panta' });
  assert.equal(mira(t, 20).filter((e) => e.t === 'brot').length + t.vidres.length, 0);
});

test('l’Eixam, la Geoda: passar per sobre d’un cristall el trenca, s’emporta els del voltant i fa petar els cristalls del costat; a l’heroi no li fa res', () => {
  const s = geoda();
  const q = ED.CRISTALLS;
  const A1 = cristall(s, 0, 0);
  cristall(s, q.cadena[0] - 4, 0);
  cristall(s, 2 * (q.cadena[0] - 4), 0);
  const lluny = cristall(s, 0, 200);
  const verd = cristall(s, -60, 0, { t: 0.1 });
  const e = gent(s, 'taut', 14, 8, { hp: 1e6, maxHp: 1e6 });
  const f = gent(s, 'taut', 0, 120, { hp: 1e6, maxHp: 1e6 });
  s.foes.forEach((o) => (o.stun = 1e9));
  const abans = s.hero.hp;
  const L = mira(s, 0.6);
  assert.equal(L.filter((v) => v.t === 'vidre').length, 3, 'l’un rere l’altre');
  assert.ok(A1.gone && !lluny.gone && !verd.gone);
  assert.ok(e.hp < e.maxHp && f.hp === f.maxHp);
  assert.equal(s.hero.hp, abans);
  // I també el molinet, d'un cop, tots els que té a l'abast
  const t = camp({ nit: 'geoda', hp: 60 }, [['cor', 3]]);
  t.vidres.length = 0;
  t.clock.vidre = 1e9;
  passa(t, 1.6, { x: 1, y: 0 });
  const r = EIX.abastDe(t);
  const [prop, fora] = [cristall(t, t.hero.x + q.toca + 12, t.hero.y), cristall(t, t.hero.x, t.hero.y - r - q.cadena[0] - 40)];
  const V = mira(t, 0.6).filter((v) => v.t === 'vidre');
  assert.ok(prop.gone && !fora.gone && V.length === 1);
});



test('l’Eixam, la Geoda: el Reflex rep el primer cop al vidre, surt per l’altra banda i hi deixa un cristall', () => {
  const s = geoda();
  const e = gent(s, 'reflex', 50, 0, { shell: true, hp: 1e6, maxHp: 1e6 });
  EIX.fereix(s, e, 40, { by: 'orbes' });
  assert.ok(e.x < 0 && !e.shell && e.hp === e.maxHp, 'el vidre para el cop');
  assert.ok(s.events.some((v) => v.t === 'reflex') && s.vidres.some((v) => Math.hypot(v.x - 50, v.y) < 1));
  EIX.fereix(s, e, 40, { by: 'orbes' });
  assert.ok(e.hp < e.maxHp && e.x < 0, 'el segon ja li fa mal');
  // En surten amb el vidre sencer
  const t = geoda();
  EIX.entraMostra(t, 'reflex', 80, 0, 100);
  assert.ok(t.foes.some((o) => o.type === 'reflex' && o.shell));
});

test('l’Eixam, la Geoda: el Sembrador planta tres cristalls al seu voltant, que no fan mal a l’heroi', () => {
  const s = geoda();
  const d = ED.FOES.sembrador;
  const e = gent(s, 'sembrador', 0, -40, { cd: 0, hp: 1e6, maxHp: 1e6 });
  let L = [];
  for (let i = 0; i < 300 && !L.some((v) => v.t === 'sembra'); i++) L = mira(s, 1 / 60);
  e.cd = 1e9;
  assert.equal(s.vidres.length, d.sembra.n);
  assert.ok(s.vidres.every((v) => Math.hypot(v.x - e.x, v.y - e.y) <= d.sembra.r[1] + 6));
  assert.equal(s.marks.length, 0);
  const abans = s.hero.hp;
  Object.assign(e, { x: 900 });
  Object.assign(s.hero, { x: s.vidres[0].x, y: s.vidres[0].y });
  mira(s, 1);
  assert.equal(s.hero.hp, abans);
});

test('l’Eixam, la Geoda: el cant de la Goja arrossega cap a ella, caminant en contra se’n surt, i un cop fort la fa callar', () => {
  const d = ED.FOES.goja;
  const fes = (inp, fort) => {
    const s = geoda();
    const e = gent(s, 'goja', 60, 0, { cd: 0, hp: 1e6, maxHp: 1e6, spd: 0 });
    for (let i = 0; i < 300 && e.st !== 'canta'; i++) mira(s, 1 / 60);
    assert.equal(e.st, 'canta');
    e.cd = 1e9;
    const x0 = s.hero.x;
    if (fort) EIX.fereix(s, e, 10, { by: 'gong', stun: 1 });
    mira(s, 1.5, inp);
    return s.hero.x - x0;
  };
  assert.ok(fes({ x: 0, y: 0 }) > d.cant.v * 0.9, 'l’arrossega');
  assert.ok(fes({ x: -1, y: 0 }) < -10, 'caminant en contra se’n va');
  assert.ok(Math.abs(fes({ x: 0, y: 0 }, true)) < 6, 'si calla, no arrossega ningú');
  assert.ok(d.cant.v < EIX.R.speed * 0.6);
});

test('l’Eixam, la Geoda: el Marquès llança dos ventalls que fan un sol cop, i després s’empolva i queda sense guarda', () => {
  const s = geoda();
  const d = ED.FOES.marques;
  const e = gent(s, 'marques', 62, 0, { cd: 0, hp: 1e7, maxHp: 1e7, spd: 0 });
  // Mentre es mira al mirall, para una part del cop
  let h0 = e.hp;
  EIX.fereix(s, e, 1000, { by: 'tall' });
  const guardat = h0 - e.hp;
  let mal = 0;
  let tandes = 0;
  let L = [];
  for (let i = 0; i < 60 * 5 && !L.some((v) => v.t === 'empolva'); i++) {
    s.hero.inv = 0;
    L = mira(s, 1 / 60);
    tandes += L.filter((v) => v.t === 'ventall').length;
    mal += L.filter((v) => v.t === 'mal').length;
  }
  assert.deepEqual([tandes, mal], [d.ventall.tandes, 1]);
  assert.ok(e.daze > 1.5);
  h0 = e.hp;
  EIX.fereix(s, e, 1000, { by: 'tall' });
  assert.ok(h0 - e.hp > guardat * 2, `${h0 - e.hp} contra ${guardat}`);
});

test('l’Eixam, el Talp Miner: per sota terra no se’l toca, surt on deia el cercle, i a la segona s’hi queda clavat', () => {
  const s = geoda();
  const d = ED.FOES.talp;
  const e = gent(s, 'talp', 70, 0, { cd: 0, hp: 1e7, maxHp: 1e7 });
  let surt = 0;
  let mal = 0;
  let sota = 0;
  let rendit = false;
  for (let i = 0; i < 60 * 14 && !rendit; i++) {
    s.hero.inv = 0;
    // Quan surt el cercle, l'heroi se'n va caminant
    const m = s.marks.find((q) => q.r === d.excava.r);
    const L = mira(s, 1 / 60, m ? { x: 0, y: 1 } : { x: 0, y: 0 });
    if (e.sota) {
      sota++;
      const h0 = e.hp;
      EIX.fereix(s, e, 1000, { by: 'tall' });
      assert.equal(e.hp, h0, 'per sota terra no se’l toca');
    }
    surt += L.filter((v) => v.t === 'cau' || v.t === 'talp_surt').length ? 1 : 0;
    mal += L.filter((v) => v.t === 'mal').length;
    rendit = L.some((v) => v.t === 'rendit' && v.id === e.id) || (sota > 60 && e.daze > 1);
  }
  assert.ok(rendit && sota > 40 && surt >= 1, `${rendit} ${sota} ${surt}`);
  assert.equal(mal, 0, 'caminant se n’escapa');
});

test('l’Eixam, la Mirallera: cada atac avisa a terra abans i encerta un sol cop, i cap no és un raig', () => {
  const q = ED.MIRALLERA;
  for (const what of ['corona', 'pluja', 'passa']) {
    for (const f of [0, 1]) {
      const s = geoda();
      const e = gent(s, 'mirallera', 60, -30, { hp: 1e12 * (f ? 0.4 : 1), maxHp: 1e12, n: 0, st: null, wait: 0, two: !!f, r: -30 });
      s.boss = e;
      const pla = q.plans[f];
      e.n = pla.indexOf(what);
      let mal = 0;
      let comenca = false;
      let min = 9;
      for (let i = 0; i < 60 * 8; i++) {
        s.hero.inv = 0;
        const L = mira(s, 1 / 60);
        if (L.some((v) => v.t === 'capfa')) {
          if (comenca) break;
          comenca = true;
          assert.equal(e.next, what);
        }
        for (const m of s.marks) min = Math.min(min, m.T);
        mal += L.filter((v) => v.t === 'mal').length;
      }
      assert.ok(comenca && min >= 0.6, `${what} ${min}`);
      // Quiet: com a molt un cop per atac (les sortides del mirall són una sola tirada)
      assert.ok(mal <= 1, `${what} ${f}: ${mal} cops`);
    }
  }
});

test('l’Eixam, la Mirallera: si li trenques el mirall per on vol sortir, cau i queda estabornida; mentre és a dins no se la toca', () => {
  const s = geoda();
  const q = ED.MIRALLERA;
  const e = gent(s, 'mirallera', 60, -30, { hp: 1e12, maxHp: 1e12, n: q.plans[0].indexOf('passa'), st: null, wait: 0 });
  s.boss = e;
  for (let i = 0; i < 300 && !e.sota; i++) mira(s, 1 / 60);
  assert.ok(e.sota && e.qui >= 0 && e.llocs.length === q.passa.n[0]);
  const h0 = e.hp;
  EIX.fereix(s, e, 1e6, { by: 'tall' });
  assert.equal(e.hp, h0);
  const l = e.llocs[e.qui];
  [s.hero.x, s.hero.y] = [l.x, l.y];
  const L = mira(s, 1 / 60);
  assert.ok(L.some((v) => v.t === 'enxampat') && !e.sota && e.daze > q.passa.cau - 0.1);
  assert.ok(!s.marks.some((m) => m.de === e.id), 'el cercle se’n va amb ell');
  // Si no els trenca, surt unes quantes vegades, i després descansa
  const t = geoda();
  const b = gent(t, 'mirallera', 60, -30, { hp: 1e12, maxHp: 1e12, n: q.plans[0].indexOf('passa'), st: null, wait: 0 });
  t.boss = b;
  t.hero.x = 0;
  let surt = 0;
  for (let i = 0; i < 60 * 12 && !(surt && b.daze > 0); i++) surt += mira(t, 1 / 60).filter((v) => v.t === 'mirall_surt').length;
  assert.deepEqual([surt, b.llocs], [q.passa.surt[0], null]);
});

test('l’Eixam, la Mirallera: els reflexos fan el camí que has fet; qui camina no s’hi troba i qui s’atura, un cop', () => {
  const q = ED.MIRALLERA;
  const fes = (inp) => {
    const s = geoda();
    const e = gent(s, 'mirallera', 0, -400, { hp: 1e12, maxHp: 1e12, n: q.plans[0].indexOf('reflexos'), st: null, wait: 0, spd: 0 });
    s.boss = e;
    passa(s, 1.2, { x: 1, y: 0 });
    let mal = 0;
    let n = 0;
    for (let i = 0; i < 60 * 7; i++) {
      s.hero.inv = 0;
      e.wait = Math.max(e.wait, e.copies ? 5 : 0);
      const L = mira(s, 1 / 60, inp(i));
      n = Math.max(n, e.copies ? e.copies.n : 0);
      mal += L.filter((v) => v.t === 'mal').length;
      if (mal || (n && !e.copies)) break;
    }
    assert.equal(n, q.reflexos.n[0]);
    return mal;
  };
  assert.equal(fes(() => ({ x: 1, y: 0 })), 0);
  assert.equal(fes((i) => (i < 60 ? { x: 1, y: 0 } : { x: 0, y: 0 })), 1);
});

test('l’Eixam, la Geoda: la veta fa un camí de cristalls d’or, cada un amb la seva moneda, i la grossa del final porta un cofre', () => {
  const s = geoda();
  s.fets.espera = 0;
  s.fets.baralla = ['veta'];
  s.gold = 0;
  let L = [];
  for (let i = 0; i < 60 * 8 && !L.some((v) => v.t === 'fet' && v.id === 'veta'); i++) L = mira(s, 1 / 60);
  assert.ok(s.fets.ara && s.fets.ara.id === 'veta', 'surt el fet');
  passa(s, ED.CRISTALLS.veta.n * ED.CRISTALLS.veta.cada + 1.2);
  const V = s.vidres.filter((v) => v.or);
  assert.ok(V.some((v) => v.or === 2) && V.length >= 3);
  const g = V.find((v) => v.or === 2);
  const p = V.find((v) => v.or === 1);
  g.t = p.t = 9;
  [s.hero.x, s.hero.y] = [p.x, p.y];
  mira(s, 0.1);
  assert.ok(p.gone);
  [s.hero.x, s.hero.y] = [g.x, g.y];
  const K = mira(s, 0.1);
  assert.ok(g.gone && K.some((v) => v.t === 'vidre' && v.or === 2));
  assert.ok(s.picks.some((o) => o.k === 'cofre') || K.some((v) => v.t === 'pick' && v.k === 'cofre'));
});

// ---------- L'Eixam: la Vila Buida ----------

test('l’Eixam, la Vila Buida: comença amb naps, hi venen el Cavaller i el Troll, i al final l’Espantall', () => {
  const N = ED.NITS.vila;
  assert.deepEqual([N.primers, N.esbart, N.elits, N.cap], ['napet', 'corb', ['cavaller', 'troll'], 'espantall']);
  assert.deepEqual(Object.keys(N.etapes[0].mix || N.etapes[0]).filter((k) => ED.FOES[k]), ['napet']);
  const qui = new Set(N.etapes.flatMap((e) => Object.keys(e.mix)));
  assert.deepEqual([...qui].sort(), ['mandragora', 'napet', 'porquet', 'titella']);
  const s = nit({ nit: 'vila' });
  assert.deepEqual([s.nit, s.mapa, s.ruta], ['vila', 1, ['cementiri', 'vila']]);
  capA(s);
  const L = mira(s, 3);
  assert.ok(s.boss && s.boss.type === 'espantall' && L.some((e) => e.t === 'cap' && e.type === 'espantall'));
});

test('l’Eixam, la Vila Buida: la Mandràgora esvera els altres una estona, i a l’heroi no li fa res', () => {
  const s = camp({ nit: 'vila', hp: 20 });
  const [abast, T] = ED.FOES.mandragora.xiscle;
  const m = gent(s, 'mandragora', 0, -30, { cd: 0, hp: 1e6, maxHp: 1e6 });
  const a = gent(s, 'napet', 60, -30, { hp: 1e6, maxHp: 1e6 });
  const b = gent(s, 'napet', abast + 90, -30, { hp: 1e6, maxHp: 1e6 });
  let L = [];
  for (let i = 0; i < 300 && !L.length; i++) {
    s.foes.forEach((e) => (e.stun = e === m ? 0 : 1e9));
    L = mira(s, 1 / 60).filter((e) => e.t === 'xiscle');
  }
  assert.equal(L.length, 1);
  assert.ok(a.rabia > s.t + T - 0.5 && !(b.rabia > s.t), 'només els que té a prop');
  assert.equal(s.hero.hp, 20);
});

test('l’Eixam, la Vila Buida: la Titella cau on deia la marca, no toca ningú mentre vola i queda embolicada', () => {
  const s = camp({ nit: 'vila', hp: 20 });
  const d = ED.FOES.titella;
  const e = gent(s, 'titella', 60, 0, { cd: 0, hp: 1e6, maxHp: 1e6 });
  for (let i = 0; i < 300 && e.st !== 'salta'; i++) passa(s, 1 / 60);
  assert.equal(e.st, 'salta');
  const m = s.marks.find((q) => q.k === 'titella');
  assert.ok(m && Math.hypot(m.x - e.tx, m.y - e.ty) < 1e-9 && Math.abs(m.T - d.vol) < 1e-9);
  // Se'n surt caminant: no l'enxampa
  const abans = s.hero.hp;
  let alt = 0;
  for (let i = 0; i < d.vol * 60 + 2; i++) {
    EIX.step(s, { x: 0, y: 1 });
    alt = Math.max(alt, e.air || 0);
  }
  assert.ok(alt > 0.95 && e.st === 'cansat' && Math.hypot(e.x - m.x, e.y - m.y) < 2);
  assert.equal(s.hero.hp, abans);
  // Si es queda quiet, un cop
  const t = camp({ nit: 'vila', hp: 20 });
  gent(t, 'titella', 60, 0, { cd: 0, hp: 1e6, maxHp: 1e6 });
  let cops = 0;
  for (let i = 0; i < 150; i++) cops += mira(t, 1 / 60).filter((v) => v.t === 'mal').length;
  assert.equal(cops, 1);
});

test('l’Eixam: cada cap final i cada minicap sap com cau', () => {
  const L = Object.entries(ED.FOES).filter(([, d]) => d.cap || d.mini).map(([id]) => id);
  assert.ok(L.length >= 9);
  for (const id of L) assert.ok(ED.TOMBA[id] && /^#/.test(ED.TOMBA[id][1]) && ['esclat', 'llot', 'vapor'].includes(ED.TOMBA[id][0]), id);
  for (const id of Object.keys(ED.TOMBA)) assert.ok(L.includes(id), id);
});

test('l’Eixam, la Vila Buida: el Cavaller fa tres cops de maça i només en pot encertar un; després reposa', () => {
  const s = camp({ nit: 'vila', hp: 60 });
  const d = ED.FOES.cavaller;
  const e = gent(s, 'cavaller', 40, 0, { cd: 0, hp: 1e7, maxHp: 1e7, r: -99 }); // sense cos: només compta la maça
  let cops = 0;
  let mal = 0;
  let cansat = 0;
  for (let i = 0; i < 60 * (d.avis + d.maca.n * d.maca.T + d.maca.cansat + 1) && !(cansat && e.st == null); i++) {
    s.hero.inv = 0;
    // L'heroi, sempre a sota de la maça i mai a tocar del cos
    const m = s.marks.find((q) => q.k === 'maca');
    if (m) [s.hero.x, s.hero.y] = [m.x, m.y];
    const L = mira(s, 1 / 60);
    cops += L.filter((v) => v.t === 'cau' && v.k === 'maca').length;
    mal += L.filter((v) => v.t === 'mal').length;
    if (e.st === 'cansat') cansat++;
  }
  assert.deepEqual([cops, mal], [1, 1], 'si l’encerta, ja no fa els que li quedaven');
  // I si no hi ha ningú a sota, els fa tots tres
  const t = camp({ nit: 'vila', hp: 60 });
  const f = gent(t, 'cavaller', 40, 0, { cd: 0, hp: 1e7, maxHp: 1e7, r: -99 });
  const L = [];
  for (let i = 0; i < 60 * 5 && f.st !== 'cansat'; i++) {
    const m = t.marks.find((q) => q.k === 'maca');
    if (m) [t.hero.x, t.hero.y] = [m.x + 30, m.y];
    L.push(...mira(t, 1 / 60));
  }
  assert.deepEqual([L.filter((v) => v.t === 'cau').length, L.filter((v) => v.t === 'mal').length], [d.maca.n, 0]);
  assert.ok(Math.abs(cansat / 60 - d.maca.cansat) < 0.1);
});

test('l’Eixam, el Troll del Peatge: cada batuda és mig cercle, l’altra banda és bona, envia els altres a volar i al final es rendeix', () => {
  const d = ED.FOES.troll;
  const fes = (banda) => {
    const s = camp({ nit: 'vila', hp: 60 });
    const e = gent(s, 'troll', 0, -34, { cd: 0, hp: 1e7, maxHp: 1e7 });
    let L = [];
    let mal = 0;
    let rendit = false;
    for (let i = 0; i < 60 * 12 && !rendit; i++) {
      const g = garrotada(e, d);
      if (g) {
        const a = g.a0 + Math.PI / 2 + (banda ? Math.PI : 0);
        [s.hero.x, s.hero.y] = [e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 26];
      } else if (e.st === 'escombra') [s.hero.x, s.hero.y] = [e.x + 90, e.y];
      s.hero.inv = 0;
      const V = mira(s, 1 / 60);
      L.push(...V);
      mal += V.filter((v) => v.t === 'mal').length;
      rendit = V.some((v) => v.t === 'rendit') || e.daze > 0;
    }
    assert.ok(rendit, 'es rendeix');
    return [L.filter((v) => v.t === 'garrotada').length, mal];
  };
  assert.deepEqual(fes(0), [1, 1], 'a dins, un cop i prou');
  assert.deepEqual(fes(1), [d.escombra.n, 0], 'a l’altra banda, cap');
  // Els seus surten disparats
  const s = camp({ nit: 'vila', hp: 60 });
  const e = gent(s, 'troll', 0, -34, { cd: 0, hp: 1e7, maxHp: 1e7 });
  for (let i = 0; i < 400 && e.st !== 'escombra'; i++) passa(s, 1 / 60);
  const g = garrotada(e, d);
  const x = gent(s, 'napet', e.x + Math.cos(g.a0 + 1.5) * 30, e.y + Math.sin(g.a0 + 1.5) * 30, { hp: 1e6, maxHp: 1e6, stun: 1e9 });
  for (let i = 0; i < 90 && x.hp === 1e6; i++) passa(s, 1 / 60);
  assert.ok(x.hp < 1e6 && Math.hypot(x.kx, x.ky) > 100);
});

const espantall = (o = {}) => {
  const s = camp({ nit: 'vila', hp: 60, ...o });
  s.fets.espera = 1e9;
  capA(s);
  passa(s, 3);
  aSoles(s);
  Object.assign(s, { coses: [], marks: [], bolts: [], brases: [] });
  const e = s.boss;
  assert.equal(e.type, 'espantall');
  Object.assign(e, { st: null, wait: 1e9, hp: 1e9, maxHp: 1e9, r: -99 }); // sense cos: només compten els atacs
  return [s, e];
};
// Que faci això ara mateix
const queFaci = (s, e, que) => {
  const f = e.two ? 1 : 0;
  Object.assign(e, { n: ED.ESPANTALL.plans[f].indexOf(que), st: null, wait: 0, daze: 0 });
  aSoles(s);
  const L = mira(s, 1 / 60).filter((v) => v.t === 'capfa');
  assert.deepEqual(L.map((v) => v.what), [que]);
};

test('l’Eixam, l’Espantall: la forca avisa tot el passadís, surt de cara i a l’última es queda encallat', () => {
  const [s, e] = espantall();
  const q = ED.ESPANTALL.forca;
  [s.hero.x, s.hero.y] = [e.x, e.y + 70];
  queFaci(s, e, 'forca');
  assert.equal(s.marks.filter((m) => m.k === 'forca').length, q.trams);
  const vides = s.hero.hp;
  let L = [];
  for (let i = 0; i < 60 * 6 && !(e.daze > 0); i++) {
    s.hero.inv = 0;
    L.push(...mira(s, 1 / 60, { x: 1, y: 0 }));
    aSoles(s);
  }
  assert.ok(e.daze > q.clavada[0] - 0.1 && L.filter((v) => v.t === 'forca').length === q.n[0] && L.filter((v) => v.t === 'clavada').length === 1);
  assert.equal(s.hero.hp, vides, 'fent-se a un costat no toca');
  // Qui s'hi queda, un cop per tota la tongada
  const [t, b] = espantall();
  [t.hero.x, t.hero.y] = [b.x, b.y + 60];
  queFaci(t, b, 'forca');
  let mal = 0;
  for (let i = 0; i < 60 * 6 && !(b.daze > 0); i++) {
    t.hero.inv = 0;
    mal += mira(t, 1 / 60).filter((v) => v.t === 'mal').length;
    [t.hero.x, t.hero.y] = [b.tx, b.ty];
    aSoles(t);
  }
  assert.equal(mal, 1);
});

test('l’Eixam, l’Espantall: la filera de corbs té un forat, a prop i mai just davant, i qui hi passa se’n surt', () => {
  const q = ED.ESPANTALL.corbs;
  for (let seed = 1; seed <= 8; seed++) {
    const [s, e] = espantall({ seed });
    [s.hero.x, s.hero.y] = [e.x, e.y + 90];
    queFaci(s, e, 'corbs');
    let F = null;
    const vides = s.hero.hp;
    for (let i = 0; i < 60 * 8 && !(F && !s.bolts.length); i++) {
      if (!F) F = s.events.concat(mira(s, 1 / 60)).find((v) => v.t === 'filera') || null;
      const dy = F ? F.y - s.hero.y : 0;
      e.x = s.hero.x;
      e.y = s.hero.y - 130;
      e.wait = Math.max(e.wait, F ? 9 : 0);
      if (F) EIX.step(s, { x: 0, y: Math.abs(dy) > 2 ? Math.sign(dy) : 0 });
      aSoles(s);
      if (F && i % 60 === 0) assert.ok(s.bolts.every((b) => b.k !== 'corb' || Math.abs(b.vy) < 1e-9), 'tots de costat a costat');
    }
    assert.ok(F, `${seed}`);
    assert.equal(s.hero.hp, vides, `${seed}: pel forat no toca cap`);
  }
  assert.ok(q.v < 80, 'es veuen venir');
});

test('l’Eixam, l’Espantall: les carbasses rodolen, s’aturen, avisen i peten; de totes, un sol cop', () => {
  const [s, e] = espantall();
  [s.hero.x, s.hero.y] = [e.x, e.y + 70];
  queFaci(s, e, 'carbasses');
  let vistes = 0;
  let marques = 0;
  let mal = 0;
  for (let i = 0; i < 60 * 6; i++) {
    s.hero.inv = 0;
    const L = mira(s, 1 / 60);
    e.wait = Math.max(e.wait, e.st ? e.wait : 9);
    vistes = Math.max(vistes, s.bolts.filter((b) => b.k === 'carbassa').length);
    marques = Math.max(marques, s.marks.filter((m) => m.k === 'carbassa').length);
    mal += L.filter((v) => v.t === 'mal').length;
    aSoles(s);
  }
  assert.ok(vistes === ED.ESPANTALL.carbasses.n[0] && marques >= 1);
  assert.ok(mal <= 1, `${mal} cops`);
});

test('l’Eixam, l’Espantall: s’amaga entre els altres; enxampat, cau; el que no és, peta i en surten corbs; i si passa el temps, tots alhora', () => {
  const q = ED.ESPANTALL.amaga;
  const comenca = () => {
    const [s, e] = espantall();
    [s.hero.x, s.hero.y] = [e.x, e.y + 60];
    queFaci(s, e, 'amaga');
    assert.equal(e.llocs.length, q.n[0]);
    passa(s, q.surt + 0.05);
    aSoles(s);
    assert.ok(e.x === e.llocs[e.qui].x && e.y === e.llocs[e.qui].y, 'surt en un dels llocs');
    assert.ok(e.llocs.every((l) => Math.hypot(l.x - s.hero.x, l.y - s.hero.y) > q.prop), 'cap no surt ja enxampat');
    return [s, e];
  };
  const [s, e] = comenca();
  [s.hero.x, s.hero.y] = [e.x, e.y + q.prop - 3];
  const L = mira(s, 1 / 60);
  assert.ok(L.some((v) => v.t === 'enxampat') && e.daze > q.enxampat - 0.1 && e.llocs === null);
  // Un dels falsos
  const [t, b] = comenca();
  const i = b.llocs.findIndex((l, j) => j !== b.qui && Math.hypot(l.x - b.x, l.y - b.y) > q.prop + q.fals);
  [t.hero.x, t.hero.y] = [b.llocs[i].x, b.llocs[i].y + q.fals - 3];
  const M = mira(t, 1 / 60);
  assert.ok(M.some((v) => v.t === 'fals') && b.llocs[i].fora && b.st === 'amaga');
  assert.equal(t.foes.filter((x) => x.type === 'corb').length, q.corbs);
  assert.equal(t.marks.filter((m) => m.k === 'palla').length, 1);
  // Ningú no el troba
  const [u, c] = comenca();
  const N = mira(u, q.T[0] + 0.2);
  assert.equal(N.filter((v) => v.t === 'forca').length, q.n[0]);
  assert.equal(new Set(u.marks.filter((m) => m.k === 'forca').map((m) => m.serie)).size, 1, 'un sol cop entre tots');
  assert.equal(c.st, null);
});

test('l’Eixam, l’Espantall: a mitja vida s’encén, i amagat entre els altres res no el delata fora de l’ull', () => {
  const [s, e] = espantall();
  e.hp = e.maxHp * 0.49;
  const L = mira(s, 1 / 60);
  assert.ok(e.two && L.some((v) => v.t === 'fase2' && v.type === 'espantall'));
  assert.ok(TAULA.espantall2 && TAULA.espantall_caigut && TAULA.espantall2_caigut && TAULA.espantall_fals);
  // El dibuix del de debò i el dels altres fan la mateixa mida
  const [a, b] = [TAULA.espantall, TAULA.espantall_fals];
  assert.ok(Math.abs(a[1] / a[2] - b[1] / b[2]) < 3, 'la mateixa alçada');
  // Es desa i es reprèn a mig amagar-se
  queFaci(s, e, 'amaga');
  passa(s, 0.4);
  const v = EIX.repren(EIX.desa(s));
  passa(s, 2);
  passa(v, 2);
  assert.equal(EIX.desa(v), EIX.desa(s));
});

test('l’Eixam, la Vila Buida: quan la banda sona corren, i quan calla es queden clavats; els forts no l’escolten', () => {
  const s = camp({ nit: 'vila', hp: 60 });
  s.fets.ara = { id: 'banda', t: 1e9, sona: false, queda: 0.2, n: 0 };
  const a = gent(s, 'napet', 900, 0, { hp: 1e6, maxHp: 1e6 });
  const c = gent(s, 'cavaller', -900, 0, { hp: 1e6, maxHp: 1e6 });
  const V = { true: [], false: [] };
  const F = { true: [], false: [] };
  let L = [];
  for (let i = 0; i < 600; i++) {
    [a.x, a.y, c.x, c.y] = [110, 0, -110, 0];
    [s.hero.x, s.hero.y] = [0, 0];
    const sona = s.fets.ara.sona;
    L.push(...mira(s, 1 / 60).filter((v) => v.t === 'compas'));
    if (sona !== s.fets.ara.sona || i < 20) continue;
    V[sona].push(Math.hypot(a.vx, a.vy));
    F[sona].push(Math.hypot(c.vx, c.vy));
  }
  const m = (l) => l.reduce((p, q) => p + q, 0) / l.length;
  assert.ok(m(V.true) > 6 * m(V.false), `${m(V.true)} i ${m(V.false)}`);
  assert.ok(Math.abs(m(F.true) - m(F.false)) < 0.25 * m(F.true), 'el Cavaller va al seu pas');
  assert.ok(L.length >= 10);
});

// ---------- La masmorra dels safirs ----------

// Una sala sense ningú
const salaBuida = (o = {}) => {
  const s = EIX.create({ seed: 5, hero: 'fanaler', first: null, sala: true, ...o });
  s.foes.length = 0;
  s.clock.spawn = -1e9;
  s.clock.flock = 1e9;
  return s;
};

test('la masmorra dels safirs: tres minuts, sense portals, ni cap final, ni or, ni cofres, i s’acaba sola', () => {
  const s = salaBuida({ hp: 99 });
  assert.ok(s.sala && s.nit === ED.SALA.nit && s.un && !s.far);
  const ev = [];
  for (let i = 0; i < 60 * (ED.SALA.dura - 1); i++) {
    EIX.step(s, { x: Math.cos(i / 400), y: Math.sin(i / 400) });
    s.hero.hp = 99;
    ev.push(...s.events.splice(0));
    s.foes.length = 0;
    assert.ok(!s.portal && !s.boss && !s.cofres.length && !s.jars.length && !s.far);
  }
  assert.equal(s.phase, 'joc');
  assert.deepEqual(ev.filter((e) => e.t === 'queda').map((e) => e.n), ED.SALA.avisos);
  assert.ok(!ev.some((e) => ['temps', 'desperta', 'cap', 'portal', 'mercader', 'fet'].includes(e.t)), 'res del que passa als mapes');
  const fi = mira(s, 1.2);
  assert.ok(s.phase === 'fi' && fi.some((e) => e.t === 'guanyada'));
  // Els enemics deixen experiència i prou
  const q = totesLesCuques(salaBuida());
  const [or, saf] = [q.gold, q.safirs.length];
  EIX.fereix(q, gent(q, 'calavera', 120, 0, { hp: 1 }), 50, { by: 'prova' });
  assert.deepEqual([q.gems.length, q.gold, q.safirs.length], [1, or, saf]);
  // I qui hi cau no pot tornar: s'emporta el que duia
  q.sala.safirs = 9;
  q.hero.hp = 0;
  q.phase = 'mort';
  assert.equal(EIX.potTornar(q), false);
});

test('la masmorra dels safirs, els fanals: deu segons a tocar i n’hi ha un grapat; qui se’n va, perd el que duia fet', () => {
  const Q = ED.SALA.fanal;
  const s = salaBuida({ hp: 99 });
  s.hero.maxHp = s.hero.hp = 1e6;
  const F = s.sala.F;
  assert.ok(F.length === 2 && Math.hypot(F[0].x - F[1].x, F[0].y - F[1].y) > Q.sep);
  // Un dels dos ja es veu, o gairebé, només d'entrar-hi
  assert.ok(Math.min(...F.map((f) => Math.hypot(f.x, f.y))) < Q.primers[0] + 60);
  const f = F[0];
  s.safirs.length = 0;
  [s.hero.x, s.hero.y] = [f.x + 20, f.y + 20];
  const ev = mira(s, Q.temps / 2);
  assert.ok(ev.some((e) => e.t === 'campament') && ev.filter((e) => e.t === 'compta').length >= 4 && Math.abs(f.t - 0.5) < 0.02, `${f.t}`);
  assert.ok(s.foes.length >= Q.crida[0], 'la claror els crida');
  s.foes.length = 0;
  // Si se'n va, torna enrere a poc a poc
  [s.hero.x, s.hero.y] = [f.x + 300, f.y];
  mira(s, 2);
  assert.ok(f.t < 0.42 && f.t > 0.3 && !f.ple, `${f.t}`);
  [s.hero.x, s.hero.y] = [f.x + 20, f.y + 20];
  const abans = s.sala.safirs;
  const L = [];
  for (let i = 0; i < 60 * Q.temps && !f.ple; i++) L.push(...mira(s, 1 / 60)), (s.foes.length = 0);
  assert.ok(L.find((e) => e.t === 'campfet').n === Q.dona[0] && s.sala.fanals === 1);
  assert.equal(F.length, 3, 'i se n’encén un altre més enllà');
  mira(s, 2.5);
  assert.ok(s.sala.safirs - abans >= Q.dona[0], `${s.sala.safirs - abans}`);
  // Cada fanal en dona més que l'anterior, fins al darrer de la llista
  Q.dona.reduce((a, b) => (assert.ok(b > a), b));
  s.sala.fanals = 50;
  assert.equal(EIX.donaFanal ? EIX.donaFanal(s) : Q.dona.at(-1), Q.dona.at(-1));
});

test('la masmorra dels safirs, els de terra: sempre al mateix lloc, un sol cop, i mai més de tres-cents', () => {
  const [a, b] = [salaBuida({ seed: 31 }), salaBuida({ seed: 31 })];
  const llocs = (s) => s.safirs.map((o) => `${o.id} ${o.x.toFixed(2)} ${o.y.toFixed(2)} ${o.n}`).sort();
  assert.ok(a.safirs.length > 12);
  assert.deepEqual(llocs(a), llocs(b));
  assert.notDeepEqual(llocs(a), llocs(salaBuida({ seed: 32 })));
  // N'agafa un, se'n va lluny i torna: ja no hi és
  const o = a.safirs.find((q) => q.n === 1);
  const id = o.id;
  [a.hero.x, a.hero.y] = [o.x, o.y];
  const ev = mira(a, 0.6);
  assert.ok(ev.some((e) => e.t === 'safir' && e.n >= 1) && a.sala.safirs >= 1 && !a.safirs.some((q) => q.id === id));
  [a.hero.x, a.hero.y] = [o.x + 3000, o.y];
  mira(a, 1.2);
  [a.hero.x, a.hero.y] = [o.x, o.y];
  mira(a, 1.2);
  assert.ok(!a.safirs.some((q) => q.id === id));
  // El sostre
  a.sala.safirs = ED.SALA.max - 1;
  a.safirs.push({ id: null, x: a.hero.x, y: a.hero.y, n: 3, on: true, sp: 200, salta: 0, vx: 0, vy: 0 });
  assert.ok(mira(a, 0.3).some((e) => e.t === 'safir' && e.ple));
  assert.equal(a.sala.safirs, ED.SALA.max);
  // Una partida a mitges es desa i es reprèn amb tot el que duia
  a.phase = 'joc';
  const v = EIX.repren(EIX.desa(a));
  assert.deepEqual([v.sala.safirs, v.sala.F.length, v.sala.fanals, v.nit], [ED.SALA.max, a.sala.F.length, a.sala.fanals, ED.SALA.nit]);
});

test('la masmorra dels safirs, l’entrada: dues al dia amb una espelma; de més, en costen dues; i el que se’n treu va al desat', () => {
  const s = META.newSave();
  assert.deepEqual([MASMORRA.queden(s, 40), MASMORRA.preu(s, 40), MASMORRA.potEntrar(s, 40)], [MASMORRA.AL_DIA, 1, s.espelmes >= 1]);
  s.espelmes = 0;
  assert.equal(MASMORRA.entra(s, 40), false, 'sense espelma no s’hi entra');
  assert.equal(s.sala.cops, 0);
  s.espelmes = 6;
  assert.ok(MASMORRA.entra(s, 40) && MASMORRA.entra(s, 40));
  assert.deepEqual([s.espelmes, MASMORRA.queden(s, 40), MASMORRA.preu(s, 40)], [4, 0, 2]);
  assert.ok(MASMORRA.entra(s, 40) && s.espelmes === 2);
  assert.ok(MASMORRA.entra(s, 40) && !MASMORRA.entra(s, 40) && s.espelmes === 0);
  // L'endemà n'hi torna a haver dues
  assert.deepEqual([MASMORRA.queden(s, 41), MASMORRA.preu(s, 41)], [2, 1]);
  // En acabar: els safirs, el rècord i el botó de la meitat més
  s.safirs = 10;
  assert.deepEqual(MASMORRA.tanca(s, { safirs: 71, fanals: 3, kills: 80, level: 6 }), { safirs: 71, abans: 0, record: true });
  assert.equal(MASMORRA.mes(s, 71), 36);
  assert.equal(s.safirs, 10 + 71 + 36);
  assert.deepEqual(MASMORRA.tanca(s, { safirs: 40, fanals: 1, kills: 0, level: 1 }), { safirs: 40, abans: 71, record: false });
  assert.equal(s.sala.rec, 71);
  // El desat ho guarda, i un d'abans que no en sabia res comença de zero
  const back = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([back.sala, back.espelmes], [s.sala, s.espelmes]);
  const vell = JSON.parse(JSON.stringify(s));
  delete vell.sala;
  delete vell.espelmes;
  assert.deepEqual(META.normalize(vell).sala, MASMORRA.buida());
  assert.deepEqual(META.normalize({ ...vell, sala: { dia: 'x', n: -3, rec: null }, espelmes: 'no' }).sala, MASMORRA.buida());
});

test('la masmorra dels safirs: qui comença se n’emporta unes quantes desenes, i ningú no arriba mai a tres-cents', () => {
  const L = [];
  for (const [i, hero] of ['fanaler', 'roc', 'cremallot', 'arlequi', 'fanaler', 'roc'].entries()) {
    const { s } = play({ seed: 40 + i * 13, sala: true, hero });
    L.push(s.sala.safirs);
    assert.ok(['fi', 'mort'].includes(s.phase) && s.tm <= ED.SALA.dura + 1, `${s.phase} ${s.tm}`);
  }
  L.sort((a, b) => a - b);
  assert.ok(L[0] >= 15 && L[3] >= 45 && L[3] <= 170 && L.at(-1) < ED.SALA.max * 0.8, L.join());
});

// ---------- L'Arena ----------

const sorraBuida = (o = {}) => {
  const s = EIX.create({ seed: 5, hero: 'fanaler', first: null, sorra: true, ...o });
  s.foes.length = 0;
  s.clock.spawn = -1e9;
  s.clock.flock = 1e9;
  return s;
};

test('l’Arena, la tria: cada dia, les mateixes tres coses de cada per a tothom, i sempre amb un heroi dels bons', () => {
  const vist = { herois: new Set(), habilitats: new Set(), peces: new Set() };
  for (let dia = 20000; dia < 20120; dia++) {
    const o = ARENA.ofertes(dia);
    assert.deepEqual(o, ARENA.ofertes(dia));
    for (const k of Object.keys(vist)) {
      assert.equal(o[k].length, ARENA.DE_CADA);
      const L = o[k].map((x) => (k === 'peces' ? x.m : x));
      assert.equal(new Set(L).size, L.length, `${dia} ${k}: ${L}`);
      L.forEach((x) => vist[k].add(x));
    }
    assert.ok(o.herois.some((id) => HL.rarDe(id) >= 2), `${dia}: ${o.herois}`);
    assert.equal(new Set(o.peces.map(EQUIP.llocDe)).size, ARENA.DE_CADA);
    // L'habilitat s'afegeix a la de l'heroi: mai no és la mateixa, ni cap talismà
    for (const id of o.habilitats) assert.ok(!ED.ARTEFACTES[id].tal && !o.herois.some((h) => ED.INICI[h] === id), `${dia} ${id}`);
  }
  assert.equal(vist.herois.size, Object.keys(HEROES).length, 'amb uns mesos, hi surten tots');
  assert.equal(vist.peces.size, Object.keys(EQUIP.PECES).length);
});

test('l’Arena: s’hi entra amb el que s’ha triat, ni més ni menys, i es millori el que es millori és igual per a tothom', () => {
  const o = ARENA.ofertes(20003);
  const q = { heroi: o.herois[1], peca: o.peces[2], habilitat: o.habilitats[0] };
  const p = ARENA.dePartida(20003, q);
  assert.deepEqual(p, ARENA.dePartida(20003, q));
  const s = EIX.create(p);
  assert.ok(s.sorra && s.solt && s.un && s.nit === 'arena' && !s.far && s.hero.type === q.heroi);
  assert.deepEqual(s.slots.map((x) => x.ids[0]), [ED.INICI[q.heroi], q.habilitat]);
  assert.equal(s.seed, ARENA.dePartida(20003, { heroi: o.herois[0], peca: o.peces[0], habilitat: o.habilitats[1] }).seed, 'l’Arena d’un dia és la mateixa per a tothom');
});

test('l’Arena: un clos sense portals, ni cap final, ni mercader; hi cauen cofres, i no se’n surt', () => {
  const s = sorraBuida({ hp: 99 });
  const ev = [];
  for (let i = 0; i < 60 * 240; i++) {
    EIX.step(s, { x: 1, y: Math.sin(i / 900) });
    s.hero.hp = 99;
    s.foes.length = 0;
    ev.push(...s.events.splice(0));
    assert.ok(Math.hypot(s.hero.x, s.hero.y) <= ED.SORRA.r && !s.portal && !s.boss && s.cofres.filter((c) => !c.obert).length <= ED.SORRA.cofre[2] && s.jars.length <= ED.SORRA.gerra[2]);
    for (const c of s.cofres) assert.ok(Math.hypot(c.x, c.y) < ED.SORRA.r - 20, 'un cofre dins del clos');
  }
  assert.equal(s.phase, 'joc', 'no s’acaba mai');
  assert.ok(ev.filter((e) => e.t === 'caucofre').length >= 2);
  assert.ok(!ev.some((e) => ['temps', 'cap', 'portal', 'mercader', 'guanyada', 'queda'].includes(e.t)));
  // I qui hi cau no torna
  s.phase = 'mort';
  assert.equal(EIX.potTornar(s), false);
});

test('l’Arena, les tongades: comença el Cementiri, passen les cinc famílies una per una i després es barregen', () => {
  for (const seed of [3, 71, 999]) {
    const s = sorraBuida({ seed });
    const { tongada } = ED.SORRA;
    const L = Array.from({ length: 24 }, (_, k) => SORRA.families(s, k));
    assert.deepEqual(L[0], [ED.PRIMER]);
    assert.deepEqual(L.slice(0, 5).map((l) => l.length), [1, 1, 1, 1, 1]);
    assert.deepEqual([...L.slice(0, 5).flat()].sort(), [ED.PRIMER, ...ED.MITJOS].sort());
    assert.ok(L.slice(5, 10).every((l) => new Set(l).size === 2) && L.slice(10).every((l) => new Set(l).size === 3), JSON.stringify(L));
    // Tot el que en surt existeix i té dibuix
    for (let k = 0; k < 24; k++) {
      for (const mig of [0.1, 0.9]) {
        s.tm = (k + mig) * tongada;
        for (const [id, n] of Object.entries(SORRA.mescla(s))) assert.ok(ED.FOES[id] && n > 0, id);
      }
    }
  }
});

test('l’Arena no para de créixer: cada minut hi ha més gent, més dura, i passats deu minuts també peguen més, corren més i són més ferms', () => {
  const s = sorraBuida();
  const a = (m) => {
    s.tm = m * 60;
    return [SORRA.gent(s), EIX.duresa(s), SORRA.cop(s), SORRA.ferms(s), SORRA.pas(s)];
  };
  let abans = a(0.5);
  for (let m = 1.5; m < 40; m++) {
    const ara = a(m);
    assert.ok(ara[0] > abans[0] && ara[1] > abans[1], `minut ${m}`);
    if (m > 11) assert.ok(ara[2] > abans[2] && ara[3] > abans[3] && ara[4] >= abans[4], `minut ${m}`);
    else if (m < 10) assert.deepEqual(ara.slice(2), [0, 1, 1]);
    abans = ara;
  }
  // Els que ja hi són també
  const e = gent(s, 'calavera', 200, 0);
  s.tm = 60 * 14;
  EIX.step(s, { x: 0, y: 0 });
  const [m, f] = [e.mass, e.fast];
  s.tm = 60 * 18;
  EIX.step(s, { x: 0, y: 0 });
  assert.ok(e.mass > m && e.fast > f);
});

test('l’Arena, el rànquing: cent llocs de dalt a baix, i qui hi entra es posa on li toca', () => {
  const L = ARENA.marques(2857);
  assert.equal(L.length, ARENA.TOTS - 1);
  assert.equal(new Set(L.map((m) => m.name)).size, L.length, 'cap nom repetit');
  for (let i = 1; i < L.length; i++) assert.ok(L[i].t <= L[i - 1].t && HEROES[L[i].h]);
  assert.notDeepEqual(L, ARENA.marques(2858), 'cada setmana, unes altres');
  assert.equal(ARENA.lloc(0, 2857), ARENA.TOTS);
  assert.equal(ARENA.lloc(L[0].t + 1, 2857), 1);
  assert.equal(ARENA.seguent(L[0].t + 1, 2857), null);
  assert.equal(ARENA.lloc(L[20].t, 2857), 1 + L.filter((m) => m.t > L[20].t).length, 'empatant, passa');
  const s = META.newSave();
  const dia = 2857 * 7 - 3;
  assert.equal(ARENA.setmana(dia), 2857);
  assert.deepEqual([ARENA.setmana(dia + 6), ARENA.setmana(dia + 7), ARENA.diesFins(dia), ARENA.diesFins(dia + 6)], [2857, 2858, 6, 0]);
  assert.equal(new Date(dia * 86400000).getUTCDay(), 1, 'les setmanes comencen en dilluns');
  const taula = () => LLISTES.llista(s, 'arena', 'setmana', dia);
  assert.deepEqual([taula().jo, taula().L.length], [null, 99]);
  const got = ARENA.tanca(s, dia, { t: L[30].t + 3.7, heroi: 'escuder', kills: 200, level: 14 });
  assert.ok(got.record && got.era === null && !got.sempre && got.abans === 0 && got.seguent.falten > 0);
  const q = taula();
  assert.ok(q.L.length === 100 && q.jo.n === got.lloc && q.L[got.lloc - 1] === q.jo && q.L.every((f, i) => f.n === i + 1));
  // Una de pitjor no canvia res; una de millor, sí
  const pitjor = ARENA.tanca(s, dia + 1, { t: 40, heroi: 'roc', kills: 9, level: 3 });
  assert.ok(!pitjor.record && pitjor.lloc === got.lloc && pitjor.era === got.lloc && s.arena.h === 'escuder');
  const millor = ARENA.tanca(s, dia + 2, { t: L[3].t + 1, heroi: 'roc', kills: 900, level: 30 });
  assert.ok(millor.record && millor.sempre && millor.lloc <= 4 && millor.era === got.lloc && s.arena.h === 'roc');
});

test('l’Arena, les entrades i la setmana: tres al dia, i el premi arriba el dilluns i es cobra un sol cop', () => {
  const s = META.newSave();
  const dia = 20000;
  assert.equal(ARENA.queden(s, dia), ARENA.AL_DIA);
  for (let i = 0; i < ARENA.AL_DIA; i++) assert.ok(ARENA.entra(s, dia));
  assert.ok(!ARENA.entra(s, dia) && ARENA.queden(s, dia) === 0 && ARENA.queden(s, dia + 1) === ARENA.AL_DIA);
  const got = ARENA.tanca(s, dia, { t: 700, heroi: 'fanaler', kills: 500, level: 25 });
  const back = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back.arena, s.arena, 'el desat ho guarda');
  const dilluns = (ARENA.setmana(dia) + 1) * 7 - 3;
  ARENA.tancaSetmana(s, dilluns - 1);
  assert.equal(s.arena.premi, null, 'fins diumenge, no');
  ARENA.tancaSetmana(s, dilluns);
  assert.deepEqual([s.arena.premi.lloc, s.arena.t, ARENA.marca(s, dilluns)], [got.lloc, 0, 0]);
  assert.equal(s.arena.rec, 700, 'el màxim de sempre es queda');
  const [saf, gra] = [s.safirs, s.granats];
  const p = ARENA.cobra(s);
  const P = ARENA.premiDe(got.lloc);
  assert.deepEqual([s.safirs - saf, s.granats - gra, s.arena.premi, p.lloc], [P.safirs, P.granats, null, got.lloc]);
  // Els premis pugen amb el lloc, i n'hi ha per a tothom
  for (let i = 1; i < ARENA.PREMIS.length; i++) assert.ok(ARENA.PREMIS[i].fins > ARENA.PREMIS[i - 1].fins && ARENA.PREMIS[i].safirs < ARENA.PREMIS[i - 1].safirs && ARENA.PREMIS[i].granats < ARENA.PREMIS[i - 1].granats);
  assert.ok(ARENA.premiDe(ARENA.TOTS));
  // Un desat d'abans, o de trencat, comença de zero
  const vell = JSON.parse(JSON.stringify(s));
  delete vell.arena;
  assert.deepEqual(META.normalize(vell).arena, ARENA.buida());
  assert.deepEqual(META.normalize({ ...vell, arena: { dia: 'x', n: -4, t: null, h: 'ningu', premi: 7 } }).arena, ARENA.buida());
});

test('l’Arena: es triï el que es triï s’hi aguanta uns minuts, i ningú no s’hi queda per sempre', () => {
  const L = [];
  for (let i = 0; i < 8; i++) {
    const dia = 20400 + i;
    const o = ARENA.ofertes(dia);
    const { s } = play(ARENA.dePartida(dia, { heroi: o.herois[i % 3], peca: o.peces[(i >> 1) % 3], habilitat: o.habilitats[(i >> 2) % 3] }), { max: 2400 });
    assert.equal(s.phase, 'mort');
    L.push(Math.round(s.t));
  }
  L.sort((a, b) => a - b);
  assert.ok(L[0] >= 100 && L[4] >= 270 && L[4] <= 900 && L.at(-1) < 1800, L.join());
});

// ---------- El compte, les llistes del rànquing i els amics ----------
import * as QUI from '../web/js/compte.js';
import * as LLISTES from '../web/js/llistes.js';
import * as CONNEXIO from '../web/js/connexio.js';
import { poder } from '../web/js/poder.js';

test('el compte: s’hi entra un cop, el nom es pot canviar, i qui ja jugava no torna a passar per l’entrada', () => {
  const s = META.newSave();
  assert.ok(!QUI.haEntrat(s) && s.compte.nom === '' && s.compte.codi === '');
  QUI.entra(s, 'convidat');
  const { nom, codi } = s.compte;
  assert.ok(QUI.haEntrat(s) && QUI.nomBe(nom) === nom && QUI.codiBe(codi) === codi, `${nom} ${codi}`);
  // Entrar després amb Google es queda el codi; i el nom, si Google no en dona cap de bo
  QUI.entra(s, 'google', '??');
  assert.deepEqual([s.compte.com, s.compte.nom, s.compte.codi], ['google', nom, codi]);
  QUI.entra(s, 'google', 'Foguera');
  assert.equal(s.compte.nom, 'Foguera');
  // Els noms: nets, de 3 a 14 signes, i sense res d'estrany
  for (const [a, b] of [['  Mussol   Vell ', 'Mussol Vell'], ['Òliba_7', 'Òliba_7'], ['L·la', null], ['ab', null], ['<b>corb</b>', null], ['_corb', null], ['quinzelletres15', null], ['catorzelletres', 'catorzelletres'], ['', null], [null, null]]) assert.equal(QUI.nomBe(a), b, a);
  assert.ok(!QUI.canviaNom(s, 'x') && s.compte.nom === 'Foguera');
  assert.ok(QUI.canviaNom(s, 'Corb Negre') && s.compte.nom === 'Corb Negre');
  for (let i = 0; i < 300; i++) assert.ok(QUI.nomBe(QUI.nomNou()));
  // Un desat d'abans: de convidat si ja hi havia jugat, i per l'entrada si no
  const vell = JSON.parse(JSON.stringify(META.newSave()));
  delete vell.compte;
  assert.equal(META.normalize(JSON.parse(JSON.stringify(vell))).compte.com, '');
  vell.stats.nits = 3;
  const q = META.normalize(vell).compte;
  assert.ok(q.com === 'convidat' && q.nom && q.codi);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(s))).compte, s.compte, 'el desat ho guarda');
  // Un desat trencat no pot portar ni un nom ni un codi que no valguin
  assert.deepEqual(META.normalize({ compte: { com: 'lladre', nom: '<i>', codi: 'AAAA', n: -3, cobrats: 'x', de: 7 } }).compte, QUI.buit());
});

test('el codi per convidar: no es confon, i un de mal copiat no val', () => {
  const vistos = new Set();
  let colats = 0;
  for (let i = 0; i < 400; i++) {
    const c = QUI.codiNou();
    vistos.add(c);
    assert.ok(/^[A-HJKMNP-Z2-9]{8}$/.test(c), c);
    assert.equal(QUI.codiBe(` ${QUI.mostraCodi(c).toLowerCase()} `), c);
    const k = i % 8;
    const mal = c.slice(0, k) + (c[k] === 'A' ? 'B' : 'A') + c.slice(k + 1);
    if (QUI.codiBe(mal)) colats++;
  }
  assert.ok(vistos.size === 400 && colats < 40, `${colats} de mal copiats s’han donat per bons`);
  for (const c of ['', 'ABC', 'O000-1111', null]) assert.equal(QUI.codiBe(c), null);
  const s = META.newSave();
  QUI.entra(s, 'convidat');
  let c = QUI.codiNou();
  while (c === s.compte.codi) c = QUI.codiNou();
  assert.deepEqual([QUI.perQueNo(s, 'res'), QUI.perQueNo(s, s.compte.codi), QUI.perQueNo(s, c)], ['mal', 'teu', '']);
  assert.equal(QUI.posaCodi(s, s.compte.codi), null);
  const saf = s.safirs;
  assert.ok(QUI.posaCodi(s, c));
  assert.deepEqual([s.safirs - saf, s.compte.de, QUI.perQueNo(s, c), QUI.posaCodi(s, c)], [QUI.PER_CODI.safirs, c, 'ja', null], 'un sol cop');
});

test('convidar amics: cada premi es cobra un cop, quan ja hi ha prou amics', () => {
  const s = META.newSave();
  QUI.entra(s, 'convidat');
  assert.equal(QUI.PREMIS.length, 6);
  QUI.PREMIS.forEach((p, i) => assert.ok(!i || p.n > QUI.PREMIS[i - 1].n));
  assert.ok(QUI.pendents(s) === 0 && QUI.cobra(s, 0) === null);
  s.compte.n = 4;
  assert.equal(QUI.pendents(s), 3);
  const abans = { safirs: s.safirs, granats: s.granats };
  assert.ok(QUI.cobra(s, 0) && QUI.cobra(s, 1) && QUI.cobra(s, 2));
  for (const k in abans) assert.equal(s[k] - abans[k], QUI.PREMIS.slice(0, 3).reduce((n, x) => n + (x[k] || 0), 0), k);
  assert.deepEqual([QUI.cobra(s, 0), QUI.cobra(s, 3), QUI.pendents(s)], [null, null, 0]);
  const p = QUI.premis(META.normalize(JSON.parse(JSON.stringify(s))));
  assert.deepEqual(p.map((x) => [x.fets, x.fet, x.cobrat]), [[1, true, true], [2, true, true], [4, true, true], [4, false, false], [4, false, false], [4, false, false]]);
});

test('les llistes del rànquing: set, ordenades, i cadascuna amb la marca pròpia al seu lloc', () => {
  const dia = 20816;
  const set = ARENA.setmana(dia);
  assert.deepEqual(LLISTES.LLISTES.map((l) => l.id), ['arena', ...MAPA.SOLS, 'viatge']);
  for (const l of LLISTES.LLISTES) for (const abast of l.abasts ? LLISTES.ABASTS : ['sempre']) {
    const L = LLISTES.deMostra(l.id, abast, set);
    assert.equal(L.length, l.id === 'viatge' ? 12 : 99, l.id);
    L.forEach((m, i) => assert.ok(m.v > 0 && m.name && m.h && (!i || m.v <= L[i - 1].v), `${l.id} ${abast} ${i}`));
    assert.deepEqual(L, LLISTES.deMostra(l.id, abast, set), 'sempre la mateixa');
    if (l.mena === 'nivell') assert.ok(L[0].v <= ED.FONS.max && L.every((m) => HEROES[m.h]));
  }
  assert.notDeepEqual(LLISTES.deMostra('panta', 'setmana', set), LLISTES.deMostra('panta', 'setmana', set + 1), 'cada setmana, unes altres');
  // Els noms de mostra són noms que també podria tenir algú
  for (const m of LLISTES.deMostra('cementiri', 'sempre', set)) assert.equal(QUI.nomBe(m.name), m.name);
  // La pròpia: la de la setmana compta només el que s'ha fet aquesta setmana
  const s = META.newSave();
  QUI.entra(s, 'convidat', 'Foguera');
  s.rec.caps = { panta: 4 };
  assert.equal(LLISTES.llista(s, 'panta', 'sempre', dia).jo, null);
  assert.ok(MAPA.baixa(s, 'panta', 1, 0, set, 'roc'));
  assert.ok(MAPA.baixa(s, 'panta', 2, 0, set, 'arlequi'));
  const L = LLISTES.llista(s, 'panta', 'setmana', dia);
  assert.deepEqual([L.jo.v, L.jo.h, L.jo.name, L.L.length, L.L[L.jo.n - 1] === L.jo], [2, 'arlequi', 'Foguera', 100, true]);
  assert.deepEqual([LLISTES.meva(s, 'panta', 'setmana', dia + 7), LLISTES.meva(s, 'panta', 'sempre', dia + 7).v], [null, 2]);
  assert.ok(MAPA.baixa(s, 'panta', 3, 0, set + 1));
  assert.deepEqual([MAPA.baixatSet(s, 'panta', set), MAPA.baixatSet(s, 'panta', set + 1)], [0, 3]);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(s))).mapa, s.mapa, 'el desat ho guarda');
  // Empatant, passa; i les marques de debò, quan n'hi hagi, ocupen el lloc de les de mostra
  const altres = [{ id: 'a', name: 'Anna', v: 9, h: 'roc' }, { id: 'b', name: 'Biel', v: 3, h: 'fanaler' }, { id: 'c', name: 'Cesc', v: 1, h: 'fanaler' }];
  assert.deepEqual(LLISTES.llista(s, 'panta', 'sempre', dia, altres).L.map((f) => [f.n, f.name]), [[1, 'Anna'], [2, 'Foguera'], [3, 'Biel'], [4, 'Cesc']]);
});

test('el poder: mil per començar, i puja amb el nivell, les millores i l’equip', () => {
  const s = META.newSave();
  assert.equal(poder(s), 1000);
  const amb = (fes) => {
    const x = META.newSave();
    fes(x);
    return poder(x);
  };
  const nivell = amb((x) => (x.lvl.fanaler = 5));
  const casa = amb((x) => (x.mil = META.repartides(40)));
  const [porta] = ambPeces([['espardenyes', 4, 10]], 0);
  EQUIP.posaMillor(porta);
  const equip = poder(porta);
  assert.ok(nivell > 1100 && casa > 1100 && equip > 1050, [nivell, casa, equip].join());
});

// ---------- Els serveis de Google, amb una aplicació de mentida (vegeu web/js/aplicacio.js) ----------

// Executa fn amb la que es digui: fa(que, amb) respon. Torna-la a treure en acabar
async function ambAplicacio(sap, fa, fn) {
  const abans = globalThis.window;
  const cridades = [];
  globalThis.window = { RebotApp: { sap: () => sap, demana: (id, que, amb) => {
    cridades.push(que);
    const x = fa(que, JSON.parse(amb));
    if (x !== undefined) setTimeout(() => globalThis.window.rebotResposta(id, x === null ? '' : JSON.stringify(x)), 0); // undefined: no respon mai
  } } };
  APP.oblida();
  try {
    return await fn(cridades);
  } finally {
    await new Promise((r) => setTimeout(r, 5)); // les respostes que encara vinguin
    globalThis.window = abans;
    APP.oblida();
  }
}
const DIA = 20816;
const engegat = (save) => {
  let desats = 0;
  COMPRES.engega({ save, desa: () => desats++, dia: () => DIA });
  return () => desats;
};
const respira = () => new Promise((r) => setTimeout(r, 5));

const compresFetes = await (async () => {
  const R = {};
  // Sense l'aplicació, no es cobra ni es dona res
  const s = META.newSave();
  engegat(s);
  R.apagat = [COMPRES.actives(), await COMPRES.compra('safirs1'), s.safirs, await COMPRES.pendents(), await COMPRES.demanaPreus()];
  // Una compra que va bé: es dona, es desa i es tanca
  R.be = await ambAplicacio('compres', (que) => (que === 'compra' ? { estat: 'pagat', rebut: 'a', quan: 1 } : { be: true }), async (cridades) => {
    const q = META.newSave();
    const desats = engegat(q);
    const r = await COMPRES.compra('safirs1');
    const alMoment = [q.safirs, [...q.rebuts], desats()];
    await respira();
    return [r.got.premi.safirs, alMoment, [...q.rebuts], cridades];
  });
  // Pagada, i Google no se n'assabenta: el rebut queda apuntat i a la pròxima no es dona dos cops; encara que la partida s'hagi tornat a llegir
  R.dosCops = await ambAplicacio('compres', (que) => (que === 'compra' ? { estat: 'pagat', rebut: 'b', quan: 1 } : que === 'pendents' ? { L: [{ id: 'safirs1', rebut: 'b', quan: 1 }, { id: 'res', rebut: 'z' }] } : null), async () => {
    const q = META.newSave();
    engegat(q);
    await COMPRES.compra('safirs1');
    await respira();
    const torna = META.normalize(JSON.parse(JSON.stringify(q)));
    engegat(torna);
    return [q.rebuts, torna.rebuts, await COMPRES.pendents(), torna.safirs];
  });
  // Pagada amb el joc tancat: es dona en obrir-lo
  R.tard = await ambAplicacio('compres', (que) => (que === 'pendents' ? { L: [{ id: 'pack3', rebut: 'c', quan: 1 }] } : { be: true }), async () => {
    const q = META.newSave();
    engegat(q);
    const L = await COMPRES.pendents();
    await respira();
    return [L.map((x) => x.id), L[0].got.frags[0].n, q.safirs, q.rebuts];
  });
  // Cancel·lar, pagar més tard i no saber què ha passat: no es dona res
  R.no = [];
  for (const x of [{ estat: 'cancelat' }, { estat: 'pendent' }, { estat: 'error' }, null]) {
    R.no.push(await ambAplicacio('compres', () => x, async () => {
      const q = META.newSave();
      const desats = engegat(q);
      const r = await COMPRES.compra('safirs3');
      return [r.que, q.safirs, desats()];
    }));
  }
  // Els passis: es donen, es guarden sense consumir-los, tornen en un mòbil nou, i els d'un altre temps es tanquen
  R.passis = await ambAplicacio('compres', (que) => (que === 'pendents' ? { L: [
    { id: 'passi1', rebut: 'p', quan: DIA * 864e5, guardat: true }, { id: 'temp2', rebut: 't', quan: DIA * 864e5, guardat: true },
    { id: 'passi2', rebut: 'v', quan: (DIA - 70) * 864e5, guardat: true }] } : { be: true }), async (cridades) => {
    const q = META.newSave();
    engegat(q);
    const un = await COMPRES.pendents();
    const dos = await COMPRES.pendents(); // el segon cop ja hi són
    return [un.map((x) => x.id), un.every((x) => x.got.passi), dos, LLIU.potPagar(q, 'passi1', DIA), LLIU.potPagar(q, 'temp2', DIA), q.rebuts, cridades.filter((x) => x === 'consumeix').length];
  });
  R.preus = await ambAplicacio('compres', () => ({ preus: { safirs1: { t: '1,19 €', m: 1190000, c: 'EUR' } } }), async () => {
    const be = await COMPRES.demanaPreus();
    const r = [be, PRO.preuDe('safirs1').t, PRO.preuDe('safirs2')];
    PRO.posaPreus({});
    return r;
  });
  return R;
})();
test('les compres de debò: es dona el que s’ha pagat, un sol cop, passi el que passi pel mig', () => {
  assert.deepEqual(compresFetes.apagat, [false, { que: 'apagat' }, 0, [], false]);
  assert.deepEqual(compresFetes.be, [176, [176, ['a'], 1], [], ['compra', 'consumeix']]);
  assert.deepEqual(compresFetes.dosCops, [['b'], ['b'], [], 176]);
  assert.deepEqual(compresFetes.tard, [['pack3'], BOTIGA.PACKS[2].frags, BOTIGA.PACKS[2].safirs, []]);
  assert.deepEqual(compresFetes.no, [['cancelat', 0, 0], ['pendent', 0, 0], ['error', 0, 0], ['error', 0, 0]]);
  assert.deepEqual(compresFetes.passis, [['passi1', 'temp2'], true, [], false, false, [], 2]);
  assert.deepEqual(compresFetes.preus, [true, '1,19 €', null]);
  // Tot el que es ven se sap donar, i el desat no s'espatlla amb rebuts estranys
  for (const id of PRO.PRODUCTE_IDS) {
    const q = META.newSave();
    assert.equal(typeof LLIU.potPagar(q, id, DIA), 'boolean', id);
    assert.ok(LLIU.dona(q, id, DIA), id);
  }
  assert.equal(LLIU.potPagar(META.newSave(), 'res', DIA), false);
  assert.deepEqual(META.normalize({ rebuts: ['a', 3, '', null, 'b'] }).rebuts, ['a', 'b']);
  assert.deepEqual(META.normalize({ rebuts: 'x' }).rebuts, []);
});

const anuncisVistos = await (async () => {
  const mira = (r, motiu = 'cofre') => ambAplicacio('anuncis', (que) => (que === 'prepara' ? { pot: true, privacitat: true } : r), async () => {
    let avis = 0;
    ANUNCIS.quanNoNHiHa(() => avis++);
    await ANUNCIS.prepara();
    const [a, b] = await Promise.all([ANUNCIS.mira(motiu), ANUNCIS.mira(motiu)]); // dos tocs seguits: només un anunci
    return [a, b, avis, ANUNCIS.teOpcions()];
  });
  return [await ANUNCIS.mira('cofre'), await mira({ vist: true }), await mira({ vist: false }), await mira({ vist: false, cap: true }), await mira(null), await mira(null, 'tornar'), await mira({ vist: false }, 'tornar')];
})();
test('els anuncis: només donen premi si es veuen sencers, i quan no n’hi ha cap es diu; però qui ha caigut hi pot tornar igual', () => {
  assert.deepEqual(anuncisVistos, [true, [true, false, 0, true], [false, false, 0, true], [false, false, 1, true], [false, false, 1, true], [true, false, 0, true], [false, false, 0, true]]);
});

test('el rànquing amb gent de debò: el lloc propi és el que diu Google, i si no se sap no se n’inventa cap', () => {
  const s = META.newSave();
  s.arena = { ...s.arena, set: ARENA.setmana(DIA), t: 412, h: 'escuder', rec: 412, recH: 'escuder' };
  const altres = [...Array(25)].map((_, i) => ({ n: i + 1, name: `J${i}`, v: 1490 - i * 17, h: i ? 'escuder' : 'res' }));
  const meu = { n: 412, name: 'Jo', v: 412, h: 'escuder', jo: true };
  const prop = [{ n: 411, name: 'A', v: 414, h: 'roc' }, meu, { n: 413, name: 'B', v: 400, h: 'roc' }];
  const amb = (L) => LLISTES.llista(s, 'arena', 'setmana', DIA, L);
  const a = amb([...altres, ...prop]);
  assert.deepEqual([a.jo.n, a.L.filter((x) => x.jo).length, a.L[a.L.length - 1].n, a.L.length], [412, 1, 413, 28]);
  assert.ok(a.L.every((x) => HEROES[x.h]), 'un heroi que aquesta versió no coneix');
  assert.deepEqual([amb(altres).jo.n, amb([]).jo.n], [0, 0]);
  // Una marca millor que la que té Google: passa al davant dels que supera
  s.arena.t = 1475;
  assert.equal(amb([...altres, ...prop]).jo.n, 2);
  // I el premi de la setmana és el del lloc de debò
  s.arena.t = 412;
  ARENA.apuntaLloc(s, DIA, meu);
  const q = META.normalize(JSON.parse(JSON.stringify(s)));
  assert.ok(ARENA.tancaSetmana(q, DIA + 7) && q.arena.premi.lloc === 412);
  assert.deepEqual(META.normalize(JSON.parse(JSON.stringify(q))).arena.premi, q.arena.premi);
  assert.equal(ARENA.premiDe(412), ARENA.PREMIS[ARENA.PREMIS.length - 1]);
});

const alNuvol = await (async () => {
  const desats = [];
  return ambAplicacio('jocs', (que, amb) => {
    if (que === 'desa') desats.push(amb);
    return que === 'nuvol' ? { text: 'x' } : { be: true };
  }, async () => {
    globalThis.window.RebotApp.guarda = () => {};
    const s = META.newSave();
    s.stats.nits = 7;
    CONNEXIO.copia('u');
    CONNEXIO.buida(true);
    const abans = desats.length; // encara no s'ha llegit la del compte: no es pot trepitjar
    const text = await CONNEXIO.nuvol();
    CONNEXIO.alNuvol(() => QUI.avenc(s));
    CONNEXIO.copia('dos');
    CONNEXIO.buida(true);
    CONNEXIO.copia('tres');
    CONNEXIO.buida(); // de seguida després: s'espera
    const mig = desats.length;
    CONNEXIO.buida(true);
    CONNEXIO.alNuvol(null);
    return [abans, text, mig, desats];
  });
})();
test('la partida al compte: no s’hi desa res fins que no s’ha llegit la que hi ha, i després, no a cada moment', () => {
  assert.deepEqual(alNuvol, [0, 'x', 1, [{ text: 'dos', avenc: 7 }, { text: 'tres', avenc: 7 }]]);
  // Com de lluny va una partida només puja
  const s = META.newSave();
  assert.equal(QUI.avenc(s), 0);
  let abans = 0;
  for (const fes of [() => s.stats.runs++, () => s.stats.nits++, () => s.arena.cops++, () => BOTIGA.pagat(s, 'safirs1', DIA), () => s.obres.n++]) {
    fes();
    assert.ok(QUI.avenc(s) > abans);
    abans = QUI.avenc(s);
  }
});

test('la connexió, apagada: no es demana res a fora, no s’apunta cap marca i res no queda esperant', () => {
  assert.deepEqual([CONNEXIO.hiEs(), CONNEXIO.hiHaAmics(), COMPRES.actives(), ANUNCIS.hiHa()], [false, false, false, false]);
  // Tot el que surt cap enfora passa per aplicacio.js, i la còpia i compartir, per connexio.js: cap altre fitxer no parla amb l'aplicació, i cap ni un amb cap adreça
  const JS = new URL('../web/js/', import.meta.url);
  for (const f of fs.readdirSync(JS)) {
    const t = fs.readFileSync(new URL(f, JS), 'utf8');
    // Només es demanen els dibuixos i la música, que són a la mateixa carpeta que el joc
    assert.ok(['imatges.js', 'musica.js'].includes(f) || !/\bfetch\(/.test(t), f);
    if (f === 'musica.js') for (const m of t.matchAll(/\bfetch\((.*)/g)) assert.ok(m[1].startsWith('new URL(`../assets/so/'), m[0]);
    assert.ok(!/XMLHttpRequest|WebSocket|sendBeacon/.test(t), f);
    assert.ok(f === 'compte-panell.js' || !/['"`]https?:/.test(t), f); // l'enllaç per convidar
    if (!['connexio.js', 'aplicacio.js'].includes(f)) assert.ok(!/RebotApp|navigator\.share/.test(t.replace(/\/\/.*$/gm, '')), f);
  }
});

test('el desat: el nom de qui juga no es confon mai amb cap heroi, i en un mòbil nou torna la còpia d’Android', () => {
  const abans = { localStorage: globalThis.localStorage, window: globalThis.window };
  const calaix = new Map();
  let fitxer = '';
  globalThis.localStorage = { getItem: (k) => (calaix.has(k) ? calaix.get(k) : null), setItem: (k, v) => calaix.set(k, v), removeItem: (k) => calaix.delete(k) };
  globalThis.window = { RebotApp: { guarda: (t) => (fitxer = t), guardat: () => fitxer } };
  try {
    const s = META.newSave();
    QUI.entra(s, 'convidat', 'pastor'); // un heroi que ja no hi és (vegeu RELLEU)
    s.granats = 321;
    DESAT.store(s);
    assert.equal(fitxer, '', 'no cada vegada que es desa');
    CONNEXIO.buida();
    assert.ok(fitxer.includes('"granats":321'));
    assert.equal(DESAT.load().compte.nom, 'pastor');
    calaix.clear();
    const nou = DESAT.load();
    assert.deepEqual([nou.granats, nou.compte.nom], [321, 'pastor'], 'en un mòbil nou');
    fitxer = 'trencat{';
    assert.equal(DESAT.load().granats, 0, 'una còpia trencada: es comença de nou');
  } finally {
    Object.assign(globalThis, abans);
  }
});

test('un pas de zero segons no mou res ni trenca cap número, amb els caps finals en marxa', () => {
  const net = (o, on) => { for (const [k, v] of Object.entries(o)) assert.ok(typeof v !== 'number' || !Number.isNaN(v), `${on}.${k}`); };
  for (const fase of [1, 2, 3]) {
    const { s } = alFar({ fase });
    for (let i = 0; i < 60 * 15; i++) {
      EIX.step(s, { x: 0, y: 0 });
      const abans = [s.t, s.boss && s.boss.x, s.bolts.length, s.events.length];
      EIX.step(s, { x: 1, y: 0 }, 0);
      assert.deepEqual([s.t, s.boss && s.boss.x, s.bolts.length, s.events.length], abans);
      if (s.boss) net(s.boss, `fase ${fase}`);
      for (const b of s.bolts) net(b, 'llum');
      s.events.length = 0;
    }
  }
});

test('els sons gravats: tots els d’art/so/ són al joc, curts, sense silenci al davant, i amb la llicència escrita', () => {
  const dir = new URL('../art/so/', import.meta.url);
  const llegeix = fs.readFileSync(new URL('LLEGEIX.md', dir), 'utf8');
  const noms = fs.readdirSync(dir).filter((f) => f.endsWith('.wav')).map((f) => f.slice(0, -4));
  assert.deepEqual(Object.keys(COPS).filter((id) => COPS[id].net).sort(), noms.sort());
  for (const id of noms) {
    const d = gravat(id);
    const pic = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
    assert.ok(d.length > 32 && d.length < 32000 * 0.25 && pic > 0.05 && pic <= 1, `${id}: ${d.length} ${pic}`);
    assert.ok(d.findIndex((x) => Math.abs(x) > pic * 0.1) < 32000 * 0.02, `${id}: comença tard`);
    assert.ok(Math.abs(mostraCop(id, 0).reduce((m, x) => Math.max(m, Math.abs(x)), 0) - 0.9) < 0.01);
    assert.ok(llegeix.includes(`\`${id}.wav\``) && llegeix.includes('CC0'));
  }
});

if (fallen.length) {
  console.log(`${fallen.length} proves fallen:\n  ${fallen.join('\n  ')}`);
  process.exitCode = 1;
}
console.log(`${n} proves correctes${NOMES ? ` (només les que diuen «${NOMES}»)` : ''}`);
