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
};

export const RELICS = [
  // --- Comunes ---
  { id: 'pedra', name: "Pedra d'esmolar", desc: '+3 d’atac.', rar: 1, add: { atk: 3 } },
  { id: 'oli', name: 'Oli de llàntia', desc: 'Llisques un 25 % més lluny.', rar: 1, mul: { decel: 0.78 } },
  { id: 'molla', name: 'Molla rovellada', desc: 'Cada rebot suma un 5 % més de mal.', rar: 1, add: { comboStep: 0.05 } },
  { id: 'cor', name: 'Cor de vidre', desc: '+1 cor màxim, i te’l cura.', rar: 1, add: { maxHp: 2 }, heal: 2 },
  { id: 'bossa', name: 'Bossa de cuir', desc: 'Trobes un 30 % més d’or.', rar: 1, mul: { gold: 1.3 } },
  { id: 'mussol', name: 'Ull de mussol', desc: 'La línia de punteria és més llarga i mostra un rebot més.', rar: 1, add: { aim: 1 } },
  { id: 'guant', name: 'Guant de ferro', desc: 'Empens els enemics un 50 % més fort.', rar: 1, mul: { knock: 1.5 } },
  { id: 'botes', name: 'Botes de pantà', desc: 'Els bassals no et frenen.', rar: 1, add: { mud: 1 } },
  { id: 'fona', name: 'Fona nova', desc: 'Surts un 12 % més ràpid.', rar: 1, mul: { speed: 1.12 } },
  { id: 'bena', name: 'Bena', desc: 'Recuperes mig cor cada cop que neteges una sala.', rar: 1, add: { healClear: 1 } },
  // --- Poc comunes ---
  { id: 'espurna', name: 'Espurna de paret', desc: 'Cada rebot a la paret llança una espurna de 5 de mal a l’enemic més proper.', rar: 2, add: { wallSpark: 5 } },
  { id: 'martell', name: "Martell d'eco", desc: 'Els enemics que estampes contra una paret reben el triple de mal.', rar: 2, mul: { bonk: 3 } },
  { id: 'tall', name: 'Primer tall', desc: 'El primer cop de cada llançament fa el doble de mal.', rar: 2, mul: { first: 2 } },
  { id: 'tro', name: 'Clavada de tro', desc: 'En fer servir l’habilitat en ple vol, una ona fa 15 de mal als enemics propers.', rar: 2, add: { brakeBurst: 15 } },
  { id: 'polvora', name: 'Pólvora', desc: 'Els cristalls fan el doble de mal.', rar: 2, mul: { boom: 2 } },
  { id: 'espines', name: "Capa d'espines", desc: 'Qui et fa mal en rep 12.', rar: 2, add: { thorns: 12 } },
  { id: 'arrencada', name: 'Arrencada', desc: 'Cada llançament comença amb 2 rebots ja comptats.', rar: 2, add: { comboStart: 2 } },
  { id: 'set', name: 'Set de tinta', desc: 'Cada 4 enemics morts recuperes mig cor.', rar: 2, add: { vamp: 4 } },
  { id: 'escut', name: "Escut d'os", desc: 'El primer cop que reps a cada sala no et fa mal.', rar: 2, add: { shield: 1 } },
  { id: 'esquitx', name: 'Esquitx', desc: 'Cada cop esquitxa el 35 % del mal als enemics del voltant.', rar: 2, add: { splash: 0.35 } },
  // --- Rares ---
  { id: 'fantasma', name: 'Pas de fantasma', desc: 'Travesses el primer enemic de cada llançament. Li fas mal igualment.', rar: 3, add: { pierce: 1 } },
  { id: 'ale', name: 'Últim alè', desc: 'Amb un cor o menys, fas el doble de mal.', rar: 3, mul: { lastStand: 2 } },
  { id: 'estrella', name: 'Estrella de billar', desc: 'Els enemics atordits reben el doble de mal.', rar: 3, mul: { stunBonus: 2 } },
  { id: 'segon', name: 'Segon vol', desc: 'Un cop per sala, el primer llançament no gasta torn: en tens un altre de seguida.', rar: 3, add: { extra: 1 } },
  { id: 'cascavell', name: 'Cascavell gros', desc: 'Ets més gros: +4 d’atac i empentes més fortes, però llisques menys.', rar: 3, add: { big: 1.5, atk: 4 }, mul: { knock: 1.4, decel: 1.15 } },
  { id: 'cometa', name: 'Cometa', desc: 'Cada 5 rebots d’un mateix llançament, esclates i fas 18 de mal al voltant.', rar: 3, add: { comet: 5 } },
];

export const RELIC = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const RARITY = ['', 'Comuna', 'Poc comuna', 'Rara'];
export const PRICE = [0, 28, 48, 78];

export function computeMods(ids, ...extras) {
  const m = { ...BASE_MODS };
  const apply = (r) => {
    if (r.add) for (const k in r.add) m[k] += r.add[k];
    if (r.mul) for (const k in r.mul) m[k] *= r.mul[k];
  };
  for (const id of ids) if (RELIC[id]) apply(RELIC[id]);
  for (const x of extras) if (x) apply(x);
  return m;
}

// Tria n relíquies que el jugador encara no té. `luck` puja la probabilitat de les rares.
export function rollRelics(rnd, owned, n = 3, luck = 0) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  const out = [];
  const w = (r) => (r.rar === 1 ? 10 : r.rar === 2 ? 5 + luck * 3 : 1.6 + luck * 3);
  while (out.length < n && pool.length) {
    let total = 0;
    for (const r of pool) total += w(r);
    let k = rnd() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      k -= w(pool[i]);
      if (k <= 0) break;
    }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
