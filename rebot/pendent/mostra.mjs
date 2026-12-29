// mostra.mjs <carpeta del joc> <sortida.jsonl> <n> [llavor]: partides soltes amb herois a tots els punts de la progressió, per saber quan es guanya segons el poder.
// PUNTS='[[nivell, millores, [grau, nivell de peça], [dificultats]]…]' tria els herois; FONS='[0,110,220,330,440]', els nivells de l'Abisme. Els resultats els llegeixen ajusta.py i quins.py
import fs from 'node:fs';
const [, , C, OUT, N, LLAVOR = '1'] = process.argv;
const D = fs.realpathSync(C);
const { newSave, metaOf, repartides, HERO_IDS } = await import(`${D}/web/js/meta.js`);
const { alEixam } = await import(`${D}/web/js/herois.js`);
const { poderDe } = await import(`${D}/web/js/poder.js`);
const EQ = await import(`${D}/web/js/equip.js`);
const DA = await import(`${D}/web/js/eixam-dades.js`);
const INDR = await import(`${D}/web/js/eixam-indrets.js`);
const { TANCATS_TOTS } = await import(`${D}/web/js/proeses.js`);
const { play } = await import(`${D}/tools/eixam-bot.mjs`);
if (process.env.V) for (const [c, v] of Object.entries(JSON.parse(process.env.V))) { const p = c.split('.'); const k = p.pop(); const o = p.reduce((q, x) => q[x], DA); if (Array.isArray(o[k])) o[k].splice(0, o[k].length, ...v); else o[k] = v; }
const MAPES = ['cementiri', 'panta', 'farga', 'vila', 'geoda'];
// [nivell, millores, equip, graus que toca provar]
const PUNTS = process.env.PUNTS ? JSON.parse(process.env.PUNTS) : [[1, 0, null, [0]], [3, 6, null, [0]], [4, 12, [0, 3], [0, 1]], [5, 20, [1, 6], [0, 1]], [6, 30, [2, 10], [1, 2]], [8, 45, [3, 18], [1, 2, 3]], [9, 65, [4, 24], [2, 3]], [10, 80, [5, 30], [2, 3]], [10, 80, [6, 40], [3]], [10, 80, [8, 60], [3]]];
let k = 48271 * +LLAVOR; const rnd = () => (k = (k * 48271) % 2147483647) / 2147483647;
for (let i = 0; i < +N; i++) {
  const [lv, mil, eq, G] = PUNTS[Math.floor(rnd() * PUNTS.length)];
  const grau = Math.floor(rnd() * 100) % G.length; const g = G[grau];
  const fons = g === 3 && process.env.FONS ? JSON.parse(process.env.FONS)[Math.floor(rnd() * JSON.parse(process.env.FONS).length)] : 0;
  const hero = HERO_IDS[Math.floor(rnd() * HERO_IDS.length)]; const mapa = MAPES[Math.floor(rnd() * 5)]; const seed = 1 + Math.floor(rnd() * 1e6);
  const save = newSave(); if (eq) EQ.omple(save, eq[0], rnd, null, eq[1]);
  const E = eq ? EQ.sumari(save) : null; const q = alEixam(hero, lv, metaOf({ ...newSave(), mil: repartides(mil) }), E);
  const { s } = play({ ...q, seed, grau: g, fons, nit: mapa, un: true, oberts: lv > 5 ? TANCATS_TOTS : [] }, { max: 1500, reflexos: 0.2, farmeja: 0, mapes: 1 });
  const won = !!(s.won || s.vencuts.includes(mapa));
  fs.appendFileSync(OUT, JSON.stringify({ pw: Math.round(poderDe(q)), g, fons, hero, mapa, won, t: Math.round(s.t), kills: s.kills, elits: s.elits, tranquils: s.tranq.morts, lit: s.encesos, cofres: s.tro.vistos, altars: INDR.fets(s, 'altar', 'gran'), foses: s.foses, reaccions: s.re.total, compres: s.mercat.compres, level: s.level, vida: +(Math.max(0, s.hero.hp) / s.hero.maxHp).toFixed(2), punt: [lv, mil, eq] }) + '\n');
}
