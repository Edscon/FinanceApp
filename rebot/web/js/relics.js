// relics.js — relíquies: objectes que canvien les regles de la partida.
// Cada relíquia suma (add) o multiplica (mul) valors de `mods`, que la simulació llegeix.

export const BASE_MODS = {
  atk: 0, // atac extra
  atkMul: 1,
  speed: 1, // velocitat de sortida
  decel: 1, // frenada (menys = llisques més)
  comboStep: 0, // mal extra per rebot
  comboStart: 0, // rebots ja comptats en sortir
  maxHp: 0,
  bonk: 1, // mal quan estampes un enemic
  knock: 1, // força de l'empenta
  brakeBurst: 0, // mal de l'ona en fer servir l'habilitat
  pierce: 0, // enemics que travesses per llançament
  first: 1, // multiplicador del primer cop
  wallSpark: 0, // mal de l'espurna a cada rebot de paret
  boom: 1, // cristalls
  gold: 1,
  thorns: 0,
  lastStand: 1,
  aim: 0, // rebots extra a la línia de punteria
  shield: 0, // cops que no fan mal a cada sala
  mud: 0, // 1 = els bassals no frenen
  vamp: 0, // cada N morts, mig cor
  splash: 0, // part del mal que esquitxa
  stunBonus: 1,
  healClear: 0, // mig cors en netejar una sala
  extra: 0, // segons llançaments per sala
  big: 0, // radi extra
  comet: 0, // cada N rebots, explosió
  loot: 1, // or del que trenques
  price: 1, // preus de la botiga
  luck: 0, // sort a les ofertes de relíquies
  hitRest: 0, // velocitat que deixa de perdre en rebotar contra un enemic
  execute: 0, // remata els enemics que queden per sota d'aquesta part de la vida
  streak: 0, // atac extra per cada enemic mort en el mateix llançament
  opener: 1, // multiplicador del mal al primer torn de cada sala
  frail: 0, // cops per sala que li treuen mig cor de més
  healMul: 1, // part de cada cura que rep
  foeHp: 1, // vida dels enemics
  perRelic: 0, // atac per cada relíquia que porta
  echo: 0, // part del mal que es repeteix a cada cop
  storm: 0, // mal a tots els enemics a cada rebot de paret
};

export const RELICS = [
  // --- Comunes ---
  { id: 'pedra', name: "Pedra d'esmolar", desc: '+3 d’atac.', rar: 1, set: 'ferro', add: { atk: 3 } },
  { id: 'oli', name: 'Oli de llàntia', desc: 'Llisques un 25 % més lluny.', rar: 1, mul: { decel: 0.78 } },
  { id: 'molla', name: 'Molla rovellada', desc: 'Cada rebot suma un 5 % més de mal.', rar: 1, set: 'rebot', add: { comboStep: 0.05 } },
  { id: 'cor', name: 'Cor de vidre', desc: '+1 cor màxim, i te’l cura.', rar: 1, set: 'sang', add: { maxHp: 2 }, heal: 2 },
  { id: 'bossa', name: 'Bossa de cuir', desc: 'Trobes un 30 % més d’or.', rar: 1, set: 'fortuna', mul: { gold: 1.3 } },
  { id: 'mussol', name: 'Ull de mussol', desc: 'La línia de punteria és més llarga i mostra un rebot més.', rar: 1, set: 'rebot', add: { aim: 1 } },
  { id: 'guant', name: 'Guant de ferro', desc: 'Empens els enemics un 50 % més fort.', rar: 1, set: 'ferro', mul: { knock: 1.5 } },
  { id: 'botes', name: 'Botes de pantà', desc: 'Els bassals no et frenen.', rar: 1, add: { mud: 1 } },
  { id: 'fona', name: 'Fona nova', desc: 'Surts un 12 % més ràpid.', rar: 1, mul: { speed: 1.12 } },
  { id: 'bena', name: 'Bena', desc: 'Recuperes mig cor cada cop que neteges una sala.', rar: 1, set: 'sang', add: { healClear: 1 } },
  { id: 'pic', name: 'Pic de miner', desc: 'El que trenques et dona el doble d’or.', rar: 1, set: 'fortuna', mul: { loot: 2 } },
  { id: 'segell', name: 'Segell del mercader', desc: 'La botiga et fa un 25 % de descompte.', rar: 1, set: 'fortuna', mul: { price: 0.75 } },
  { id: 'trevol', name: 'Trèvol de tinta', desc: 'Les relíquies bones et surten més sovint.', rar: 1, set: 'fortuna', add: { luck: 0.8 } },
  { id: 'baldufa', name: 'Baldufa', desc: 'No perds velocitat en rebotar contra un enemic.', rar: 1, set: 'rebot', add: { hitRest: 0.12 } },
  // --- Poc comunes ---
  { id: 'espurna', name: 'Espurna de paret', desc: 'Cada rebot a la paret llança una espurna de 5 de mal a l’enemic més proper.', rar: 2, set: 'rebot', add: { wallSpark: 5 } },
  { id: 'martell', name: "Martell d'eco", desc: 'Els enemics que estampes contra una paret reben el triple de mal.', rar: 2, set: 'ferro', mul: { bonk: 3 } },
  { id: 'tall', name: 'Primer tall', desc: 'El primer cop de cada llançament fa el doble de mal.', rar: 2, set: 'ferro', mul: { first: 2 } },
  { id: 'tro', name: 'Clavada de tro', desc: 'En fer servir l’habilitat en ple vol, una ona fa 15 de mal als enemics propers.', rar: 2, add: { brakeBurst: 15 } },
  { id: 'polvora', name: 'Pólvora', desc: 'Els cristalls fan el doble de mal.', rar: 2, mul: { boom: 2 } },
  { id: 'espines', name: "Capa d'espines", desc: 'Qui et fa mal en rep 12.', rar: 2, set: 'sang', add: { thorns: 12 } },
  { id: 'arrencada', name: 'Arrencada', desc: 'Cada llançament comença amb 2 rebots ja comptats.', rar: 2, set: 'rebot', add: { comboStart: 2 } },
  { id: 'set', name: 'Set de tinta', desc: 'Cada 4 enemics morts recuperes mig cor.', rar: 2, set: 'sang', add: { vamp: 4 } },
  { id: 'escut', name: "Escut d'os", desc: 'El primer cop que reps a cada sala no et fa mal.', rar: 2, set: 'sang', add: { shield: 1 } },
  { id: 'esquitx', name: 'Esquitx', desc: 'Cada cop esquitxa el 35 % del mal als enemics del voltant.', rar: 2, add: { splash: 0.35 } },
  { id: 'ganivet', name: 'Ganivet de rematar', desc: 'Els teus cops rematen els enemics que deixen amb menys d’un 20 % de vida. Amb els guardians no val.', rar: 2, set: 'ferro', add: { execute: 0.2 } },
  { id: 'ratxa', name: 'Ratxa', desc: 'En un mateix llançament, cada enemic que mates et dona +4 d’atac.', rar: 2, add: { streak: 4 } },
  // --- Rares ---
  { id: 'fantasma', name: 'Pas de fantasma', desc: 'Travesses el primer enemic de cada llançament. Li fas mal igualment.', rar: 3, add: { pierce: 1 } },
  { id: 'ale', name: 'Últim alè', desc: 'Amb un cor o menys, fas el doble de mal.', rar: 3, set: 'sang', mul: { lastStand: 2 } },
  { id: 'estrella', name: 'Estrella de billar', desc: 'Els enemics atordits reben el doble de mal.', rar: 3, mul: { stunBonus: 2 } },
  { id: 'segon', name: 'Segon vol', desc: 'Un cop per sala, el primer llançament no gasta torn: en tens un altre de seguida.', rar: 3, add: { extra: 1 } },
  { id: 'cascavell', name: 'Cascavell gros', desc: 'Ets més gros: +4 d’atac i empentes més fortes, però llisques menys.', rar: 3, set: 'ferro', add: { big: 1.5, atk: 4 }, mul: { knock: 1.4, decel: 1.15 } },
  { id: 'cometa', name: 'Cometa', desc: 'Cada 5 rebots d’un mateix llançament, esclates i fas 18 de mal al voltant.', rar: 3, set: 'rebot', add: { comet: 5 } },
  { id: 'emboscada', name: 'Emboscada', desc: 'Al primer torn de cada sala fas un 60 % més de mal.', rar: 3, mul: { opener: 1.6 } },
  // --- Maleïdes: un avantatge fort amb un preu ---
  { id: 'vidre', name: 'Pacte de vidre', desc: 'Fas un 60 % més de mal. Tens un cor màxim menys.', rar: 2, curse: true, set: 'sang', mul: { atkMul: 1.6 }, add: { maxHp: -2 } },
  { id: 'rabia', name: 'Ràbia', desc: '+8 d’atac. A cada sala, el primer cop que reps et treu mig cor més.', rar: 2, curse: true, set: 'ferro', add: { atk: 8, frail: 1 } },
  { id: 'avar', name: 'Moneda de l’avar', desc: 'Trobes el doble d’or. Els enemics tenen un 20 % més de vida.', rar: 2, curse: true, set: 'fortuna', mul: { gold: 2, foeHp: 1.2 } },
  { id: 'plom', name: 'Cor de plom', desc: '+2 cors màxims, i te’ls cura. Des d’ara, totes les cures et curen la meitat.', rar: 2, curse: true, set: 'sang', add: { maxHp: 4 }, heal: 4, mul: { healMul: 0.5 } },
  { id: 'rellotge', name: 'Rellotge empenyorat', desc: 'Dos llançaments de franc a cada sala. Trobes la meitat d’or.', rar: 2, curse: true, set: 'fortuna', add: { extra: 2 }, mul: { gold: 0.5 } },
  // --- Llegendàries ---
  { id: 'corona', name: 'Corona del col·leccionista', desc: '+1 d’atac per cada relíquia que portes.', rar: 4, set: 'fortuna', add: { perRelic: 1 } },
  { id: 'eco', name: 'Eco', desc: 'Cada cop teu es repeteix amb la meitat de mal.', rar: 4, add: { echo: 0.5 } },
  { id: 'tempesta', name: 'Tempesta', desc: 'Cada rebot a la paret fa 2 de mal a tots els enemics.', rar: 4, set: 'rebot', add: { storm: 2 } },
];

export const RELIC = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const RARITY = ['', 'Comuna', 'Poc comuna', 'Rara', 'Llegendària'];
export const rarityOf = (r) => (r.curse ? 'Maleïda' : RARITY[r.rar]);
export const PRICE = [0, 28, 48, 78, 125];

// Conjunts: relíquies que es potencien entre elles. Cada pas s'activa en portar-ne `need` del mateix conjunt.
export const SETS = {
  rebot: { name: 'Conjunt del Rebot', steps: [{ need: 2, text: 'Cada rebot suma un 4 % més de mal.', add: { comboStep: 0.04 } }, { need: 3, text: 'Cada llançament comença amb 1 rebot ja comptat.', add: { comboStart: 1 } }] },
  ferro: { name: 'Conjunt del Ferro', steps: [{ need: 2, text: '+2 d’atac.', add: { atk: 2 } }, { need: 3, text: '+3 d’atac més.', add: { atk: 3 } }] },
  sang: { name: 'Conjunt de la Sang', steps: [{ need: 2, text: 'Tens un cor màxim més.', add: { maxHp: 2 } }, { need: 3, text: 'Recuperes mig cor en netejar cada sala.', add: { healClear: 1 } }] },
  fortuna: { name: 'Conjunt de la Fortuna', steps: [{ need: 2, text: 'Trobes un 25 % més d’or.', mul: { gold: 1.25 } }, { need: 3, text: 'Les relíquies bones et surten encara més sovint.', add: { luck: 1 } }] },
};

// Quantes peces de cada conjunt hi ha en una llista de relíquies
export function setCounts(ids) {
  const n = {};
  for (const id of ids) {
    const r = RELIC[id];
    if (r && r.set) n[r.set] = (n[r.set] || 0) + 1;
  }
  return n;
}

// Estat dels conjunts començats: [{ id, name, n, steps: [{ need, text, on }] }]
export function setState(ids) {
  const n = setCounts(ids);
  return Object.keys(SETS).filter((k) => n[k]).map((k) => ({ id: k, name: SETS[k].name, n: n[k], steps: SETS[k].steps.map((st) => ({ need: st.need, text: st.text, on: n[k] >= st.need })) }));
}

// El pas de conjunt que s'activaria en afegir la relíquia `id` a les que ja es porten (o null)
export function setGain(ids, id) {
  const r = RELIC[id];
  if (!r || !r.set || ids.includes(id)) return null;
  const n = (setCounts(ids)[r.set] || 0) + 1;
  return SETS[r.set].steps.find((st) => st.need === n) || null;
}

export function computeMods(ids, ...extras) {
  const m = { ...BASE_MODS };
  const apply = (r) => {
    if (r.add) for (const k in r.add) m[k] += r.add[k];
    if (r.mul) for (const k in r.mul) m[k] *= r.mul[k];
  };
  for (const id of ids) if (RELIC[id]) apply(RELIC[id]);
  const n = setCounts(ids);
  for (const k in n) for (const st of SETS[k].steps) if (n[k] >= st.need) apply(st);
  for (const x of extras) if (x) apply(x);
  m.atk += m.perRelic * ids.filter((id) => RELIC[id]).length;
  return m;
}

// Pes de cada relíquia a les ofertes: les maleïdes surten de tant en tant; les llegendàries, gairebé només amb sort
const weight = (r, luck) => (r.curse ? 2.2 : r.rar === 1 ? 10 : r.rar === 2 ? 5 + luck * 3 : r.rar === 3 ? 1.6 + luck * 3 : 0.25 + luck * 0.9);

// Tria n relíquies que el jugador encara no té. `luck` puja la probabilitat de les rares.
// `o.curse`: una de les n és segur maleïda (si en queda cap).
export function rollRelics(rnd, owned, n = 3, luck = 0, o = {}) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  const out = [];
  const draw = (list) => {
    let total = 0;
    for (const r of list) total += weight(r, luck);
    let k = rnd() * total;
    let i = 0;
    for (; i < list.length - 1; i++) {
      k -= weight(list[i], luck);
      if (k <= 0) break;
    }
    return pool.splice(pool.indexOf(list[i]), 1)[0];
  };
  let cursed = null;
  if (o.curse && n > 0 && pool.some((r) => r.curse)) {
    cursed = draw(pool.filter((r) => r.curse));
    n--;
  }
  while (out.length < n && pool.length) out.push(draw(cursed ? pool.filter((r) => !r.curse) : pool));
  if (cursed) out.push(cursed);
  return out;
}
