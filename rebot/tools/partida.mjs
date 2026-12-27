// Bot de partides senceres: juga de la primera sala al cap final sense navegador.
// Serveix per comprovar que l'estructura no es trenca i per mesurar l'equilibri.
// Ús: node tools/partida.mjs [partides] [habilitat 0..1] [llavor] [heroi] [nivell de l'heroi 1..10] [variant]
//   `variant` al final fa jugar l'heroi amb la variant de la seva habilitat.
//   habilitat 1 = tria sempre el millor llançament; 0.3 = jugador que encerta poc.
import { createRoom, clone, launch, goTo, settle, heal, applyMods, step, DT, skill as useSkill, usesOf, revive, pay } from '../web/js/sim.js';
import * as RUN from '../web/js/run.js';
import { RELICS, RELIC, fusionOf } from '../web/js/relics.js';
import { ENEMIES, PROPS } from '../web/js/data.js';
import * as META from '../web/js/meta.js';
import { granatsOf, chestsOf } from '../web/js/cofres.js';
import { score } from './bot.mjs';

export function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fa un llançament sencer; `m.taps` són els tocs per fer l'habilitat de l'heroi: { t: segons des del llançament, x, y }
export function fire(s, m) {
  launch(s, m.ang, m.p);
  let at = 0;
  for (const tap of m.taps || []) {
    for (let n = Math.round((tap.t - at) / DT); s.phase === 'flight' && n > 0; n--) step(s, DT);
    if (s.phase !== 'flight') break;
    useSkill(s, tap.x, tap.y);
    at = tap.t;
  }
  settle(s);
}

// Contrapesos abaixats en aquest llançament: el bot sap que val la pena (i no els torna a comptar quan ja pugen)
const down = (s) => s.props.filter((p) => p.down).length;
const pull = (c, s) => (c.enemies.some((e) => e.open && ENEMIES[e.type].weights) ? 30 : Math.max(0, down(c) - down(s)) * 14);

// Prova uns quants llançaments i es queda el millor; amb poca habilitat en prova pocs i apunta malament.
// La meitat dels intents fan servir l'habilitat de l'heroi en algun moment del vol.
// `steady`: juga com una persona que mira on caurà. Sense, el bot tria llançaments que només surten bé per un pèl i, en
// desviar-se gens, falla: guanya molt menys que un jugador de debò.
export function shoot(s, R, skill, steady = false) {
  const tries = Math.max(2, Math.round(3 + skill * 30));
  let top = null;
  const all = [];
  const wobble = steady ? 0.06 - 0.05 * skill : (1 - skill) * 0.16;
  const slip = steady ? 0.1 : (1 - skill) * 0.25;
  const shaky = (m) => ({ ...m, ang: m.ang + (R() - 0.5) * wobble, taps: m.taps.map((tap) => ({ ...tap, t: Math.max(0.05, tap.t + (R() - 0.5) * slip) })) });
  for (let i = 0; i < tries; i++) {
    const m = { ang: R() * Math.PI * 2, p: 0.45 + R() * 0.55, taps: [] };
    // Si a la sala hi ha fanals o contrapesos, un de cada tres intents hi apunta de dret, com faria qui els vol tocar
    const lamps = s.props.filter((p) => p.alive && (PROPS[p.type].lamp || (PROPS[p.type].weight && !p.down)));
    // Contra un cap de palla, un de cada tres intents envia una carbassa cap a ell: la pica pel costat contrari
    const straw = s.enemies.find((e) => e.alive && !e.open && ENEMIES[e.type].straw);
    const balls = straw ? s.props.filter((p) => p.alive && PROPS[p.type].roll) : [];
    if (balls.length && i % 3 === 0) {
      const b = balls[Math.floor(R() * balls.length)];
      const d = Math.hypot(straw.x - b.x, straw.y - b.y) || 1;
      const off = PROPS[b.type].r + s.hero.r;
      m.ang = Math.atan2(b.y - ((straw.y - b.y) / d) * off - s.hero.y, b.x - ((straw.x - b.x) / d) * off - s.hero.x) + (R() - 0.5) * 0.06;
      m.p = 0.8 + R() * 0.2;
    } else if (lamps.length && i % 3 === 0) {
      const l = lamps[Math.floor(R() * lamps.length)];
      m.ang = Math.atan2(l.y - s.hero.y, l.x - s.hero.x) + (R() - 0.5) * 0.12;
      m.p = 0.3 + R() * 0.5;
    } else if (i % 2 && s.enemies.length) {
      // Un toc cada vegada que l'heroi pot fer l'habilitat en aquest llançament
      for (let t = 0, k = usesOf(s.hero); k > 0; k--) {
        const e = s.enemies[Math.floor(R() * s.enemies.length)];
        t += t ? 0.15 + R() * 0.8 : 0.15 + R() * 1.6;
        m.taps.push({ t, x: e.x, y: e.y });
      }
    }
    const c = clone(s);
    fire(c, m);
    // El prudent, si el combat s'allarga, dona més valor a picar: si no, esquivaria sempre i no acabaria mai
    const v = score(c, s.hero.hp) + pull(c, s) + (steady ? (c.shot.dmg * s.turn) / 10 : 0);
    if (steady) all.push({ v, m });
    if (!top || v > top.v) top = { v, m };
  }
  // Jugador prudent: dels millors llançaments, es queda el que surt més bé encara que la mà li tremoli una mica
  if (steady) {
    top = null;
    for (const a of all.sort((x, y) => y.v - x.v).slice(0, 6)) {
      let v = a.v;
      for (let k = 0; k < 4; k++) {
        const c = clone(s);
        fire(c, shaky(a.m));
        v += score(c, s.hero.hp) + (c.shot.dmg * s.turn) / 10;
      }
      if (!top || v > top.v) top = { v, m: a.m };
    }
  }
  return shaky(top.m);
}

// Quina millora agafa: a l'atzar o, si `smart`, com ho faria qui mira què porta: la que acaba una fusió o s'hi acosta i, si no, la més rara
function choose(list, owned, R, smart) {
  if (!smart) return list[Math.floor(R() * list.length)].id;
  let top = null;
  for (const { id } of list) {
    const r = RELIC[id];
    const half = (fusionOf(id, owned) || { has: 0 }).has;
    const v = (r.rar || 1) + half * 2 + (r.level === 2 ? 1 : 0) - (r.curse ? 2 : 0) + R() * 0.6;
    if (!top || v > top.v) top = { v, id };
  }
  return top.id;
}

// Amb la sala neta, el bot va a peu fins a una porta o un objecte, com el jugador que la toca. Diu si n'ha sortit el que volia
function walk(s, to, done) {
  const rec = s.rec;
  s.rec = true;
  s.events.length = 0;
  const ok = goTo(s, to) && settle(s) && done(s);
  s.rec = rec;
  return ok;
}

// o: { hero, meta, level, hl } — l'heroi, el que donen les millores permanents, la dificultat (level: 0 a 3), el nivell de l'heroi i el calabós (dungeon)
export function playRun(seed, skill = 1, log = null, o = {}) {
  const R = rng(seed * 7919 + 13);
  const run = RUN.newRun(seed, o.hero || 'fanaler', o.meta || {}, o.level || 0, o.hl || 1, !!o.alt, o.dungeon || 0);
  run.gentle = !!o.gentle; // la primera partida de totes
  if (RUN.isMine(run)) RUN.startMine(run, o.day || 1);
  if (o.from) RUN.startAt(run, o.from); // el Pou, des de més avall
  if (o.tweak) o.tweak(run); // per a experiments d'equilibri
  for (const id of o.relics || []) RUN.addRelic(run, id); // relíquies amb què comença (RELIQUIES=eco,tempesta)
  // ritme: com ha anat cada sala (llançaments, segons, enemics). millores: quantes n'ha agafat, comptant les que pugen de nivell
  const out = { ritme: [], millores: 0, seed, won: false, rooms: 0, zone: 0, step: 0, relics: 0, hurt: 0, turns: 0, problems: [], pactes: 0, tractes: [], byZone: Array.from({ length: Math.max(RUN.WELL_MAX * !!RUN.isWell(run), RUN.zonesOf(run).length) }, () => ({ rooms: 0, hurt: 0, turns: 0 })), killer: null, caps: [], reptes: [], kinds: {} };
  let kind = RUN.isMine(run) ? 'hard' : 'combat';
  for (let guard = 0; guard < (o.guard || 60); guard++) {
    const r = RUN.enterRoom(run, kind);
    const s = createRoom(r.spec);
    s.events.length = 0;
    const sync = () => {
      run.gold += s.gold + s.fee; // el peatge del Troll no són monedes guanyades
      run.earned += s.gold;
      s.gold = s.fee = 0;
      run.sparks += s.sparks;
      s.sparks = 0;
      run.hp = s.hero.hp;
      run.vampN = s.vampN;
      s.events.length = 0;
    };
    const take = (id) => {
      run.hp = s.hero.hp;
      out.millores++;
      RUN.addRelic(run, id);
      applyMods(s, RUN.modsOf(run));
      if (run.hp > s.hero.hp) heal(s, run.hp - s.hero.hp, true);
    };
    let hurt = 0;
    // Si fa estona que no toca ningú (enemics que no es mouen, darrere d'un mur), fa volta: el bot només mira un llançament enllà
    let left = Infinity;
    let idle = 0;
    while (s.phase === 'aim' && s.turn <= 60) {
      const hp0 = s.hero.hp;
      const now = s.enemies.reduce((n, e) => n + (e.alive ? e.hp : 0), 0);
      idle = now < left ? 0 : idle + 1;
      left = Math.min(left, now);
      fire(s, idle > 6 && idle % 2 ? { ang: R() * Math.PI * 2, p: 0.5 + R() * 0.5, taps: [] } : shoot(s, R, skill, o.steady));
      hurt += Math.max(0, hp0 - s.hero.hp);
      // Segon alè
      if (s.phase === 'dead' && run.revives > 0) {
        run.revives--;
        revive(s, RUN.RULES.reviveHp);
      }
    }
    out.turns += s.turn;
    out.ritme.push({ z: run.zone, step: run.step, kind: r.kind, turns: s.stats.shots || s.turn, t: s.stats.real || s.time, foes: s.stats.kills, hurt: s.stats.hurt, dead: s.phase === 'dead' });
    run.kills += s.stats.kills;
    run.elits += s.stats.elits;
    run.granats += s.stats.granats;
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
      if (process.env.DEBUG) console.log(JSON.stringify({ seed, shape: r.spec.shape, hero: [s.hero.x, s.hero.y, s.hero.r, s.hero.atk], enemies: s.enemies.filter((e) => e.alive).map((e) => [e.type, e.trait, Math.round(e.x), Math.round(e.y), e.hp, e.maxHp, e.intent.kind]), props: s.props.filter((q) => q.alive).map((q) => [q.type, q.x, q.y, q.r]), hazards: s.hazards.length }));
      break;
    }
    if (RUN.isVigil(run) && r.kind !== 'botiga') out.hours = run.hours = RUN.hourOf(run);
    RUN.wearArma(run, r.kind);
    // Recompenses (a les sales de repte, només si s'ha complert la condició)
    out.kinds[r.kind] = (out.kinds[r.kind] || 0) + 1;
    const ch = r.spec.challenge;
    const ok = ch ? RUN.challengeDone(ch, { turns: s.turn, hurt }) : true;
    if (ch) out.reptes.push({ kind: ch.kind, ok });
    const rw = RUN.rewardOf(run, r.kind, ok);
    if (rw) {
      if (rw.sparks) run.sparks += rw.sparks;
      if (rw.gold) {
        run.gold += rw.gold;
        run.earned += rw.gold;
      }
      if (rw.pact) out.pactes++;
      if (rw.heal) heal(s, rw.heal);
      const list = RUN.offer(run, rw.relics, rw.luck, { curse: rw.curse });
      if (list.length) take(choose(list, run.relics, R, o.tria === 'llesta'));
    }
    for (const what of ['cofre', 'font', 'botiga', 'altar', 'trobada']) {
      if (r.kind !== what) continue;
      if (what === 'font' && s.hero.hp >= s.hero.maxHp) continue;
      // A l'altar, el bot només hi deixa vida si en va sobrat (o.altar: 'mai', 'petit', 'gros' o, sense res, segons la vida)
      let gift = null;
      if (what === 'altar') {
        const [a, b] = RUN.altarOffers(s.hero.hp);
        const hp = s.hero.hp;
        if (o.altar === 'mai') gift = null;
        else if (o.altar === 'petit') gift = a.ok ? a : null;
        else if (o.altar === 'gros') gift = b.ok ? b : a.ok ? a : null;
        else gift = hp >= b.cost + 5 ? b : hp >= a.cost + 4 ? a : null;
        if (!gift) continue;
      }
      const p = s.props.find((x) => x.alive && !x.used && PROPS[x.type].use === what);
      if (!p || !walk(s, { prop: p.id }, () => s.phase === 'clear' && s.events.some((e) => e.t === 'use' && e.kind === what))) {
        out.problems.push(`no arriba a: ${what}`);
        continue;
      }
      if (what === 'cofre') {
        const list = RUN.offer(run, 3, 0.4);
        if (list.length) take(choose(list, run.relics, R, o.tria === 'llesta'));
      }
      if (what === 'altar') {
        pay(s, gift.cost);
        const list = RUN.offer(run, 3, gift.luck);
        if (list.length) take(choose(list, run.relics, R, o.tria === 'llesta'));
      }
      if (what === 'trobada') {
        // Tria com ho faria una persona: cura si li cal i, si no, el que el fa més fort
        const want = Math.ceil(s.hero.maxHp / 2) >= s.hero.hp;
        const deals = RUN.dealsOf(run, r.who);
        const deal = (d) => {
          if (!d || !RUN.canDeal(run, d)) return;
          run.hp = s.hero.hp;
          const got = RUN.strike(run, d);
          d.done = true;
          out.tractes.push(d.id);
          applyMods(s, RUN.modsOf(run));
          if (got.heal) heal(s, got.heal);
          else if (run.hp > s.hero.hp) heal(s, run.hp - s.hero.hp, true);
        };
        const by = (id) => deals.find((d) => d.id === id && RUN.canDeal(run, d));
        if (o.trobades === 'mai') continue;
        if (r.who === 'fornal') deals.forEach(deal);
        else if (r.who === 'erico') deal(want ? by('te') : deals[Math.floor(R() * 2)]);
        else deal(by('cambra') || (want ? (run.gold > 12 && by('llit')) || by('palla') : null));
      }
      if (what === 'botiga') {
        const stock = RUN.shopStock(run);
        for (const it of stock) {
          if (run.gold < it.price) continue;
          if (it.heal && s.hero.hp >= s.hero.maxHp) continue;
          if (it.blind) {
            const b = RUN.blindRelic(run, stock.map((x) => x.relic).filter(Boolean));
            if (!b) continue;
            it.relic = b.id;
          }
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
    // La Vetlla: la següent hora comença tota sola
    if (r.auto) {
      sync();
      kind = 'hora';
      continue;
    }
    // Abans de baixar a una altra zona, el pacte (o.pacts: 'sempre' en tria un a l'atzar; un nom, aquell; sense res, cap)
    if (r.kind === 'cap' && o.pacts && s.doors.some((d) => d.kind === 'next')) {
      const ids = RUN.pactOffers(run);
      RUN.setPact(run, o.pacts === 'sempre' ? ids[Math.floor(R() * ids.length)] : o.pacts);
    }
    // Tria una porta a l'atzar i hi surt
    if (s.phase === 'exit') {
      kind = s.doors[s.exit].kind;
      continue;
    }
    // Per mesurar si un tipus de porta és sempre el bo, el bot en pot preferir un (o.doors '+repte') o evitar-lo ('-repte')
    let pick = s.doors;
    if (o.doors) {
      const want = o.doors.slice(1).split(',');
      const f = s.doors.filter((x) => want.includes(x.kind) === (o.doors[0] === '+'));
      if (f.length) pick = f;
    }
    const d = pick[Math.floor(R() * pick.length)];
    if (!walk(s, { door: d.id }, () => s.phase === 'exit')) {
      out.problems.push(`cap porta a l'abast (${r.kind})`);
      if (process.env.DEBUG) console.log(JSON.stringify({ seed, kind: r.kind, shape: r.spec.shape, hero: [s.hero.x, s.hero.y, s.hero.r], doors: s.doors, props: s.props.filter((p) => p.alive).map((p) => [p.type, p.x, p.y]), pits: s.pits, phase: s.phase }));
      break;
    }
    sync();
    kind = s.doors[s.exit].kind;
  }
  out.relics = run.relics.length;
  out.list = run.relics;
  out.gold = run.earned;
  out.sparks = RUN.payout({ ...run, won: out.won });
  out.granats = granatsOf({ ...run, won: out.won });
  out.chests = chestsOf({ ...run, won: out.won }, !!o.first);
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
  if (process.env.MES) RUN.RULES.crowd = [].concat(RUN.RULES.crowd).map((n) => n + +process.env.MES); // MES=1: un enemic més per sala, a totes les zones
  // CALABOS=2 juga al segon calabós; NIVELL=2, a Infern (0 a 3); MILLORES=max, amb totes les millores permanents
  const level = +(process.env.NIVELL || 0);
  const dungeon = +(process.env.CALABOS || 1) - 1;
  const meta = process.env.MILLORES === 'max' ? META.metaOf({ up: Object.fromEntries(META.UPGRADES.map((u) => [u.id, u.cost.length])) }) : {};
  const t0 = Date.now();
  const tot = { won: 0, rooms: 0, relics: 0, hurt: 0, turns: 0, sparks: 0, problems: [], reptes: {}, kinds: {}, tractes: {} };
  const seen = new Set();
  const died = {};
  for (let i = 0; i < n; i++) {
    const o = playRun(seed0 + i, skill, n === 1 ? console.log : null, { hero, hl, alt, level, dungeon, meta, steady: !!process.env.PRUDENT, altar: process.env.ALTAR, pacts: process.env.PACTES, doors: process.env.PORTES, trobades: process.env.TROBADES, relics: (process.env.RELIQUIES || '').split(',').filter(Boolean) });
    if (o.won) tot.won++;
    else died[`${o.zone}.${o.step}`] = (died[`${o.zone}.${o.step}`] || 0) + 1;
    tot.rooms += o.rooms;
    tot.relics += o.relics;
    tot.hurt += o.hurt;
    tot.turns += o.turns;
    tot.sparks += o.sparks;
    for (const id of o.list) seen.add(id);
    for (const k in o.kinds) tot.kinds[k] = (tot.kinds[k] || 0) + o.kinds[k];
    for (const id of o.tractes) tot.tractes[id] = (tot.tractes[id] || 0) + 1;
    for (const c of o.reptes) {
      const t = (tot.reptes[c.kind] = tot.reptes[c.kind] || [0, 0]);
      t[0] += c.ok ? 1 : 0;
      t[1]++;
    }
    for (const p of o.problems) tot.problems.push(`llavor ${o.seed}: ${p}`);
  }
  console.log(`${n} partides (${hero}, nivell ${hl}${alt ? ', variant' : ''}) amb habilitat ${skill} en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log(`guanyades ${tot.won}/${n} · sales/partida ${(tot.rooms / n).toFixed(1)} · relíquies/partida ${(tot.relics / n).toFixed(1)} · mig cors perduts/partida ${(tot.hurt / n).toFixed(1)}`);
  console.log(`torns/sala ${(tot.turns / tot.rooms).toFixed(1)} · espurnes/partida ${(tot.sparks / n).toFixed(0)} · relíquies vistes ${seen.size}/${RELICS.length}`);
  if (Object.keys(tot.reptes).length) console.log('reptes complerts:', Object.entries(tot.reptes).map(([k, t]) => `${k} ${t[0]}/${t[1]}`).join(' · '), '· sales:', Object.entries(tot.kinds).map(([k, t]) => `${k} ${t}`).join(' '));
  if (Object.keys(tot.tractes).length) console.log('tractes:', Object.entries(tot.tractes).map(([k, t]) => `${k} ${t}`).join(' '));
  if (Object.keys(died).length) console.log('on moren (zona.sala):', Object.entries(died).sort().map(([k, v2]) => `${k}×${v2}`).join(' '));
  console.log(tot.problems.length ? `PROBLEMES:\n${tot.problems.join('\n')}` : 'cap problema d’estructura');
  if (tot.problems.length) process.exit(1);
}
