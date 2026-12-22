// data.js — fitxes d'herois, enemics i objectes. Només dades.

export const HEROES = {
  fanaler: { name: 'Fanaler', sprite: 'fanaler', ball: 'fanaler_bola', r: 6, hp: 6, atk: 10, speed: 1 },
};

// mass: com costa d'empènyer. gold: monedes que deixa [mín, màx].
export const ENEMIES = {
  rata: { name: 'Rata', sprite: 'rata', r: 6.5, mass: 0.8, hp: 20, gold: [1, 2], ai: 'rata' },
  ratpenat: { name: 'Ratpenat', sprite: 'ratpenat', r: 6, mass: 0.6, hp: 16, gold: [1, 2], ai: 'ratpenat', fly: true },
  ull: { name: 'Ull', sprite: 'ull', r: 6.5, mass: 1.2, hp: 26, gold: [2, 3], ai: 'ull' },
  llot: { name: 'Llot', sprite: 'llot', r: 7.5, mass: 1.6, hp: 34, gold: [2, 3], ai: 'llot' },
  llotet: { name: 'Llotet', sprite: 'llot', scale: 0.62, r: 4.6, mass: 0.5, hp: 10, gold: [0, 1], ai: 'llotet' },
  calavera: { name: 'Calavera', sprite: 'calavera', r: 6, mass: 1, hp: 22, gold: [2, 3], ai: 'calavera' },
  banyut: { name: 'Banyut', sprite: 'banyut', scale: 1.15, r: 11, mass: 4, hp: 90, gold: [6, 9], ai: 'banyut', elite: true },
};

export const PROPS = {
  roca: { sprite: 'roca', r: 8.5, solid: true },
  cristall: { sprite: 'cristall', r: 6, solid: true, boom: { r: 34, dmg: 16, push: 220 } },
  gerra: { sprite: 'gerra', r: 5, breakable: true, gold: [1, 3] },
  cofre: { sprite: 'cofre', used: 'cofre_obert', r: 8, solid: true, use: 'cofre', once: true },
  font: { sprite: 'font', used: 'font_seca', r: 9, solid: true, use: 'font', once: true, heal: 4 },
  mercader: { sprite: 'mercader', r: 8.5, solid: true, use: 'botiga' },
};
