// mestria.js — els reptes de cada heroi i la variant de l'habilitat que obren. Només dades i regles (sense DOM).
// Cada heroi té tres reptes pensats per a la seva manera de jugar. L'avenç s'acumula de partida en partida;
// quan tots tres són fets, s'obre la variant de l'habilitat (`alt` a data.js), que es pot triar al campament.
import { HEROES } from './data.js';

// Un repte compta fets fins a `goal`. `on` diu quan es mira: 'shot' (en acabar un llançament) o
// 'room' (en netejar una sala amb enemics). `n` rep el recompte del llançament o de la sala i diu quants en suma.
// Recompte d'un llançament: { rebots, kills, falls, bonks, touched, through, skill, near, moved, after, bonksAfter, skillKills, multi, bare, back, both }
// Recompte d'una sala: { hurt, kills, clanks }
const once = (ok) => (ok ? 1 : 0);
export const REPTES = {
  fanaler: [
    { name: 'Bon lloc', text: 'Neteja 10 sales sense rebre mal.', goal: 10, on: 'room', n: (r) => once(r.hurt === 0) },
    { name: 'A tocar', text: 'Clava’t a tocar d’un enemic 20 cops.', goal: 20, on: 'shot', n: (t) => once(t.near > 0) },
    { name: 'Dos d’un cop', text: 'Mata 2 enemics o més amb un sol llançament, 8 cops.', goal: 8, on: 'shot', n: (t) => once(t.kills >= 2) },
  ],
  arlequi: [
    { name: 'Rebotador', text: 'Fes 6 rebots o més en un llançament, 12 cops.', goal: 12, on: 'shot', n: (t) => once(t.rebots >= 6) },
    { name: 'Pirueta mortal', text: 'Mata 15 enemics després d’una pirueta.', goal: 15, on: 'shot', n: (t) => t.after },
    { name: 'D’un a l’altre', text: 'Toca 3 enemics diferents en un llançament, 10 cops.', goal: 10, on: 'shot', n: (t) => once(t.touched >= 3) },
  ],
  arna: [
    { name: 'Travessia', text: 'Travessa 2 enemics o més en un llançament, 10 cops.', goal: 10, on: 'shot', n: (t) => once(t.through >= 2) },
    { name: 'Segon vol', text: 'Mata 15 enemics després d’un aleteig.', goal: 15, on: 'shot', n: (t) => t.after },
    { name: 'Vol llarg', text: 'Fes 7 rebots o més en un llançament, 8 cops.', goal: 8, on: 'shot', n: (t) => once(t.rebots >= 7) },
  ],
  roc: [
    { name: 'Estampador', text: 'Estampa 30 enemics contra parets o altres enemics.', goal: 30, on: 'shot', n: (t) => t.bonks },
    { name: 'Tremolor', text: 'Toca 3 enemics o més amb un sol terratrèmol, 8 cops.', goal: 8, on: 'shot', n: (t) => t.multi },
    { name: 'Al forat', text: 'Fes caure 8 enemics als forats.', goal: 8, on: 'shot', n: (t) => t.falls },
  ],
  cremallot: [
    { name: 'Bona metxa', text: 'Toca 2 enemics o més amb una sola flama, 10 cops.', goal: 10, on: 'shot', n: (t) => t.multi },
    { name: 'Foc lent', text: 'Fes esclatar una flama amb 5 rebots o més, 10 cops.', goal: 10, on: 'shot', n: (t) => once(t.skill > 0 && t.rebots >= 5) },
    { name: 'Cremat', text: 'Mata 20 enemics amb les flames.', goal: 20, on: 'shot', n: (t) => t.skillKills },
  ],
  vibria: [
    { name: 'Foc a la gola', text: 'Toca 3 enemics o més amb una sola alenada, 10 cops.', goal: 10, on: 'shot', n: (t) => t.multi },
    { name: 'Foc covat', text: 'Escup foc amb 5 rebots o més, 10 cops.', goal: 10, on: 'shot', n: (t) => once(t.skill > 0 && t.rebots >= 5) },
    { name: 'Rostit', text: 'Mata 20 enemics amb el foc.', goal: 20, on: 'shot', n: (t) => t.skillKills },
  ],
  cervol: [
    { name: 'Ramat', text: 'Mou 3 enemics o més amb una sola estrebada, 10 cops.', goal: 10, on: 'shot', n: (t) => once(t.moved >= 3) },
    { name: 'Daltabaix', text: 'Fes caure 6 enemics als forats.', goal: 6, on: 'shot', n: (t) => t.falls },
    { name: 'Topada', text: 'Estampa 25 enemics després d’una estrebada.', goal: 25, on: 'shot', n: (t) => t.bonksAfter },
  ],
  escuder: [
    { name: 'Ferro vell', text: 'Fes que l’armadura rebi 25 cops per tu.', goal: 25, on: 'room', n: (r) => r.clanks },
    { name: 'En camisa', text: 'Mata 15 enemics sense l’armadura.', goal: 15, on: 'shot', n: (t) => t.bare },
    { name: 'Vestit al vol', text: 'Recupera l’armadura en ple vol, 12 cops.', goal: 12, on: 'shot', n: (t) => t.back },
  ],
  carter: [
    { name: 'Anada i tornada', text: 'Toca el mateix enemic quan la carta va i quan torna, 15 cops.', goal: 15, on: 'shot', n: (t) => t.both },
    { name: 'Repartiment', text: 'Toca 3 enemics o més amb una sola carta, 10 cops.', goal: 10, on: 'shot', n: (t) => t.multi },
    { name: 'Carta de comiat', text: 'Mata 20 enemics amb les cartes.', goal: 20, on: 'shot', n: (t) => t.skillKills },
  ],
};
// Els que comparteixen habilitat amb un dels de sempre tenen els mateixos reptes, que són els d'aquella habilitat
for (const [id, d] of Object.entries(HEROES)) if (!REPTES[id]) REPTES[id] = REPTES[Object.keys(REPTES).find((o) => HEROES[o].skill === d.skill)].map((r) => ({ ...r }));

// Com es diu, als fets del combat, el mal que fa l'habilitat de cada heroi (camp `src` o `what`); per al Roc, 3 tocats o més
const SRC = { clavada: 'clavada', terratremol: 'roc', metxa: 'metxa', estrebada: 'estrebada', alenada: 'alenada', salt: 'armadura', carta: 'carta' };
const MULTI = { terratremol: 3, metxa: 2, carta: 3, alenada: 3 };
const NEAR = 30; // «a tocar»: distància, en unitats de sala, entre l'heroi clavat i la vora d'un enemic

const newShot = () => ({ rebots: 0, kills: 0, falls: 0, bonks: 0, touched: 0, through: 0, skill: 0, near: 0, moved: 0, after: 0, bonksAfter: 0, skillKills: 0, multi: 0, bare: 0, back: 0, both: 0, ids: [], wave: -1 });
const newRoom = () => ({ hurt: 0, kills: 0, clanks: 0 });
// El recompte d'una partida: `add` és el que s'ha sumat a cada repte; es passa al desat en acabar-la
export const newTrack = () => ({ add: [0, 0, 0], shot: null, room: newRoom() });

// En entrar a una sala el recompte de la sala torna a zero
export function enterRoom(run) {
  if (!REPTES[run.hero]) return;
  const k = run.trk || (run.trk = newTrack());
  k.shot = null;
  k.room = newRoom();
}

// Tanca l'ona d'habilitat oberta: si ha tocat prou enemics, compta com un cop múltiple
function closeWave(t, need) {
  if (t.wave >= need) t.multi++;
  t.wave = -1;
}

// Mira un fet del combat (vegeu `emit` a sim.js). `s` és la sala i `base` l'avenç desat de l'heroi.
// Retorna l'índex del repte que s'acaba de completar amb aquest fet, o -1.
export function feed(run, ev, s, base = []) {
  const list = REPTES[run.hero];
  if (!list || run.over) return -1;
  const k = run.trk || (run.trk = newTrack());
  const kind = HEROES[run.hero].skill || 'clavada';
  const mine = SRC[kind];
  const need = MULTI[kind] || 99;
  if (ev.t === 'launch') {
    k.shot = newShot();
    return -1;
  }
  if (ev.t === 'hurt') k.room.hurt += ev.dmg || 1;
  if (ev.t === 'clank') k.room.clanks++;
  const t = k.shot;
  let on = null;
  let tally = null;
  if (t) {
    switch (ev.t) {
      case 'brake':
        if (kind === 'clavada') {
          t.skill++;
          t.near = s.enemies.filter((e) => e.alive && Math.hypot(e.x - ev.x, e.y - ev.y) - e.r <= NEAR).length;
        }
        break;
      case 'skill':
        t.skill++;
        t.moved = Math.max(t.moved, ev.n || 0);
        break;
      case 'burst':
        if (ev.what === mine) {
          closeWave(t, need);
          t.wave = 0;
        }
        break;
      case 'hit':
        if (ev.src === 'hero' && !t.ids.includes(ev.id)) {
          t.ids.push(ev.id);
          t.touched = t.ids.length;
        } else if (ev.src === mine && t.wave >= 0) t.wave++;
        break;
      case 'bonk':
        t.bonks++;
        if (t.skill) t.bonksAfter++;
        break;
      case 'kill':
      case 'fall':
        t.kills++;
        k.room.kills++;
        if (ev.t === 'fall') t.falls++;
        if (t.skill) t.after++;
        if (s.hero?.bare) t.bare++;
        if (ev.src === mine) t.skillKills++;
        break;
      // L'Escuder recupera l'armadura; una carta del Carter torna a les seves mans
      case 'wear':
        if (ev.how === 'vol') t.back++;
        break;
      case 'posted':
        t.both += ev.both;
        if (ev.n >= need) t.multi++;
        break;
      case 'land':
        closeWave(t, need);
        t.rebots = ev.rebots || 0;
        t.through = ev.through || 0;
        on = 'shot';
        tally = t;
        k.shot = null;
        break;
      default:
    }
  }
  if (ev.t === 'clear' && k.room.kills > 0) {
    on = 'room';
    tally = k.room;
  }
  if (!on) return -1;
  let done = -1;
  list.forEach((r, i) => {
    if (r.on !== on) return;
    const before = Math.min(r.goal, (base[i] || 0) + k.add[i]);
    k.add[i] += Math.max(0, r.n(tally) || 0);
    if (before < r.goal && (base[i] || 0) + k.add[i] >= r.goal) done = i;
  });
  if (on === 'room') k.room = newRoom();
  return done;
}

// L'estat de la mestria d'un heroi a partir de l'avenç desat (`counts`: tres xifres).
// { list: [{ name, text, goal, n, done }], done, total, open, alt }
export function stateOf(id, counts = []) {
  const list = (REPTES[id] || []).map((r, i) => {
    const n = Math.min(r.goal, Math.max(0, Math.floor(counts[i] || 0)));
    return { name: r.name, text: r.text, goal: r.goal, n, done: n >= r.goal };
  });
  const done = list.filter((r) => r.done).length;
  return { list, done, total: list.length, open: list.length > 0 && done === list.length, alt: HEROES[id].alt || null };
}
