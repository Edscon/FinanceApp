// eixam-dades.js — L'Eixam, el mode sense rebots: artefactes, fusions, enemics i etapes de la nit. Només dades.

// Els artefactes surten de l'heroi i ataquen sols. A més, tots compten al molinet: el cop que fa l'heroi en aturar-se (vegeu eixam.js).
// Les icones són les de les relíquies.
// q: xifres per nivell (I, II i III). cd: segons entre atac i atac. r: radi. far: fins on arriba.
// st: el que canvia de l'heroi (talismans), també per nivell.
// tancat: no surt fins que s'obre amb una proesa (vegeu PROESES); la nit rep els que hi ha oberts a `oberts`.
// mena: de què és el seu cop (vegeu MENES). La Constel·lació en té dues: la dels orbes i la dels llampecs que els lliguen.
export const ARTEFACTES = {
  // --- Armes: ataquen soles ---
  orbes: { name: 'Orbes', mena: 'esperit', desc: 'Dos orbes que fan guàrdia al teu voltant i piquen qui toquen.', up: ['Tres orbes, més forts i més lluny.', 'Quatre orbes, més forts i més lluny.'], q: { n: [2, 3, 4], dmg: [16, 23, 32], r: [36, 42, 48] } },
  espurna: { name: 'Llampec', mena: 'llamp', desc: 'Fulmina l’enemic més proper.', up: ['Més fort, i salta a dos enemics més.', 'Més fort, i salta a cinc enemics més.'], q: { cd: [1, 0.85, 0.7], dmg: [26, 32, 38], far: [78, 90, 102], salts: [0, 2, 5] } },
  baldufa: { name: 'Baldufa', mena: 'cop', desc: 'Surt rodant i va d’un enemic a l’altre.', up: ['Pica més fort i en toca més.', 'Pica més fort i encara en toca més.'], q: { cd: [2.4, 2, 1.6], dmg: [18, 26, 36], salts: [7, 10, 14] } },
  polvora: { name: 'Pólvora', mena: 'foc', desc: 'Deixa barrils a terra que esclaten quan algú els toca.', up: ['Esclats més grossos i més sovint.', 'Esclats encara més grossos i més sovint.'], q: { cd: [2.6, 2.2, 1.8], dmg: [34, 56, 84], r: [25, 29, 34] } },
  tro: { name: 'Clavada de tro', mena: 'llamp', desc: 'Quan t’atures, una ona pica tot el que tens a prop.', up: ['L’ona arriba més lluny i pica més fort.', 'L’ona arriba molt lluny i atordeix.'], q: { cd: [2.2, 2, 1.8], dmg: [22, 34, 50], r: [56, 66, 78], stun: [0, 0, 0.7] } },
  martell: { name: 'Martell', mena: 'cop', desc: 'Cops amples que envien els enemics lluny.', up: ['Més ample i més fort.', 'Encara més ample i més fort.'], q: { cd: [1.7, 1.5, 1.3], dmg: [32, 48, 66], r: [23, 27, 32] } },
  escut: { name: 'Escut d’os', mena: 'cop', desc: 'Para els trets i, de tant en tant, un cop sencer.', up: ['Es refà abans i pica més.', 'Es refà molt abans i pica més.'], q: { cd: [15, 12, 9], touch: [2, 2.4, 2.8] } },
  tall: { name: 'Segadora', mena: 'tall', desc: 'Una dalla enorme talla el que tens al davant.', up: ['Més ampla i més forta.', 'Encara més ampla i més forta.'], q: { cd: [1.2, 1.05, 0.9], dmg: [13, 17, 21], r: [52, 62, 72], ang: [0.84, 0.96, 1.12] } },
  oli: { name: 'Oli de llàntia', mena: 'foc', desc: 'Deixa bassals que cremen i fan anar a poc a poc.', up: ['Bassals més grossos i més calents.', 'Bassals encara més grossos i més calents.'], q: { cd: [1.5, 1.3, 1.1], dmg: [19, 28, 41], r: [15, 18, 22] } },
  fona: { name: 'Fona', mena: 'cop', desc: 'Carrega pedres mentre camines. Quan t’atures, surten totes alhora.', up: ['Fins a nou pedres, i més fortes.', 'Fins a tretze pedres, i encara més fortes.'], q: { cd: [0.32, 0.26, 0.2], n: [6, 9, 13], dmg: [20, 28, 38], pierce: [1, 2, 3] } },
  cometa: { name: 'Cometa', mena: 'glac', desc: 'Cau del cel damunt d’un enemic i esclata.', up: ['Més sovint i amb més força.', 'Molt més sovint i amb més força.'], q: { cd: [2.3, 1.9, 1.5], dmg: [20, 32, 44], r: [20, 24, 29] } },
  ganivet: { name: 'Ganivet', mena: 'tall', desc: 'Es llança a l’enemic més proper.', up: ['Dos ganivets, cadascun a un enemic. En travessen un.', 'Quatre ganivets, cadascun a un enemic. En travessen dos.'], q: { cd: [0.85, 0.8, 0.75], dmg: [20, 24, 30], n: [1, 2, 4], pierce: [0, 1, 2] } },
  fantasma: { name: 'Fantasma', mena: 'esperit', desc: 'Deixa anar un esperit que travessa els enemics.', up: ['Surt més sovint i pica més.', 'Surt molt més sovint i pica més.'], q: { cd: [2.6, 2.1, 1.6], dmg: [13, 20, 28] } },
  // n: quantes abelles. cd: segons entre fiblada i fiblada de cada una
  rusc: { name: 'Rusc', mena: 'veri', tancat: true, desc: 'Tres abelles s’enganxen als enemics i els piquen fins que cauen.', up: ['Cinc abelles, i piquen més fort.', 'Vuit abelles, i piquen encara més fort.'], q: { n: [3, 5, 8], dmg: [7, 9.5, 13], cd: 0.5 } },
  oliba: { name: 'Òliba', mena: 'tall', tancat: true, desc: 'Vola amb tu i es llança sobre l’enemic més fort que veu.', up: ['Hi cau més sovint i amb més força.', 'Hi cau encara més sovint i amb molta més força.'], q: { cd: [2.8, 2.3, 1.9], dmg: [70, 115, 175], r: [14, 17, 20] } },
  // r: fins on arriba el fum quan ha crescut del tot. dmg: el que crema per segon
  encenser: { name: 'Encenser', mena: 'foc', tancat: true, desc: 'El fum t’envolta i crema qui hi entra. Com més camines, més creix.', up: ['El fum arriba més lluny i crema més.', 'El fum arriba molt lluny i crema més.'], q: { dmg: [12, 20, 31], r: [36, 44, 53] } },
  // fred: segons que qui la rep camina a poc a poc. gel: segons que es queda glaçat
  carambell: { name: 'Caramell de glaç', mena: 'glac', tancat: true, desc: 'Llança una punta de glaç que esclata: qui la rep camina a poc a poc.', up: ['Dues puntes, i més fortes.', 'Tres puntes, i qui les rep es queda glaçat un moment.'], q: { cd: [1.5, 1.35, 1.2], n: [1, 2, 3], dmg: [18, 23, 30], r: [17, 19, 22], fred: [1.3, 1.6, 1.9], gel: [0, 0, 0.9] } },
  // Les cinc que es queden una estona al camp o van i tornen (vegeu eixam-ginys.js)
  destral: { name: 'Destral', mena: 'tall', desc: 'Surt girant, travessa tothom i torna a la mà.', up: ['Més forta i més sovint.', 'Encara més forta i més sovint.'], q: { cd: [1.9, 1.7, 1.5], dmg: [22, 31, 42] } },
  // dmg: el que crema per segon
  gola: { name: 'Gola de drac', mena: 'foc', desc: 'Una calavera de drac escup foc cap on hi ha més enemics.', up: ['El foc arriba més lluny i crema més.', 'El foc arriba molt lluny i crema més.'], q: { cd: [3, 2.7, 2.4], dmg: [60, 88, 125], r: [62, 72, 84] } },
  ballesta: { name: 'Ballesta plantada', mena: 'cop', desc: 'Es planta a terra i dispara sola una estona.', up: ['Els virots són més forts i en travessen dos.', 'Els virots són encara més forts i en travessen tres.'], q: { cd: [9, 8, 7], dmg: [32, 44, 58], pierce: [1, 2, 3] } },
  pou: { name: 'Pou sense fons', mena: 'esperit', tancat: true, desc: 'S’obre on hi ha més enemics, els xucla i els rosega.', up: ['Més ample, i rosega més.', 'Encara més ample, i rosega més.'], q: { cd: [6.4, 5.7, 5], dmg: [34, 50, 72], r: [34, 40, 47] } },
  ninot: { name: 'Ninot de palla', mena: 'foc', tancat: true, desc: 'Els enemics van cap a ell i, al cap de quatre segons, peta.', up: ['Peta més fort, i en surt un més sovint.', 'Peta molt més fort, i en surt un encara més sovint.'], q: { cd: [11, 10, 9], dmg: [70, 110, 160], r: [34, 38, 44] } },
  // --- Talismans: et canvien a tu o a tots els altres ---
  molla: { name: 'Molla rovellada', tal: true, desc: 'Tots els artefactes ataquen un 12 % més de pressa.', up: ['Un 24 % més de pressa.', 'Un 36 % més de pressa.'], st: { cad: [0.12, 0.24, 0.36] } },
  guant: { name: 'Guant de ferro', tal: true, desc: 'El molinet pica un 75 % més, i empeny més.', up: ['Dues vegades i mitja més fort.', 'Més del triple de fort.'], st: { touch: [0.75, 1.5, 2.25], knock: [0.4, 0.8, 1.2] } },
  espines: { name: 'Capa d’espines', mena: 'veri', tal: true, desc: 'Qui et toca rep 25 de mal.', up: ['Qui et toca en rep 50.', 'Qui et toca en rep 90.'], st: { thorns: [25, 50, 90] } },
  cor: { name: 'Cor de vidre', tal: true, desc: 'Un cor més, i te’l cura.', up: ['Un altre cor més.', 'Un altre cor més.'], st: { maxHp: [2, 4, 6] } },
  bena: { name: 'Bena', tal: true, desc: 'Recuperes mig cor cada 30 segons.', up: ['Cada 20 segons.', 'Cada 13 segons.'], st: { regen: [30, 20, 13] } },
  pedra: { name: 'Pedra d’esmolar', tal: true, desc: 'Fas un 15 % més de mal.', up: ['Un 30 % més de mal.', 'Un 45 % més de mal.'], st: { dmg: [0.15, 0.3, 0.45] } },
  bossa: { name: 'Bossa de cuir', tal: true, desc: 'Les cuques de llum et donen un 20 % més.', up: ['Un 40 % més.', 'Un 60 % més.'], st: { xp: [0.2, 0.4, 0.6] } },
  pic: { name: 'Pic de miner', tal: true, desc: 'Cada 80 enemics morts, cau un cor o un imant.', up: ['Cada 60 enemics.', 'Cada 42 enemics.'], st: { loot: [80, 60, 42] } },
  esquitx: { name: 'Esquitx', tal: true, desc: 'Tots els esclats i les ones són un 15 % més amples.', up: ['Un 30 % més amples.', 'Un 45 % més amples.'], st: { area: [0.15, 0.3, 0.45] } },
  ratxa: { name: 'Ratxa', tal: true, desc: 'Cada mort et dona un 1 % de mal, fins al 25 %. Si et toquen, es perd.', up: ['Fins al 45 %.', 'Fins al 70 %.'], st: { heat: [0.25, 0.45, 0.7] } },
  emboscada: { name: 'Emboscada', tal: true, desc: 'El primer cop a cada enemic fa el doble de mal.', up: ['Fa gairebé el triple.', 'Fa gairebé quatre vegades més mal.'], st: { first: [1, 1.8, 2.8] } },
  botes: { name: 'Botes de pantà', tal: true, desc: 'Camines un 8 % més ràpid.', up: ['Un 16 % més ràpid.', 'Un 24 % més ràpid.'], st: { spd: [0.08, 0.16, 0.24] } },
  mussol: { name: 'Ull de mussol', tal: true, desc: 'Reculls les cuques de llum de més lluny, i com més lluny és un enemic, més mal li fas.', up: ['Encara de més lluny, i amb més força.', 'De molt lluny, i amb molta més força.'], st: { mag: [0.6, 1.2, 2], lluny: [0.25, 0.45, 0.7] } },
  trevol: { name: 'Trèvol', tal: true, tancat: true, desc: 'Un 8 % dels cops fan el triple de mal.', up: ['Un 15 % dels cops.', 'Un 22 % dels cops.'], st: { crit: [0.08, 0.15, 0.22] } },
  // Un talisman que també fa una cosa: cada `cd` segons atura `T` segons els que hi ha fins a `r`
  rellotge: { name: 'Rellotge aturat', tal: true, tancat: true, desc: 'Cada 24 segons, els enemics del voltant s’aturen un moment.', up: ['Cada 20 segons, i més estona.', 'Cada 16 segons, i encara més estona.'], q: { cd: [24, 20, 16], T: [1.7, 2.1, 2.6], r: [95, 110, 128] } },
  // mes: el que en llança de més tot el que en llança uns quants (vegeu `stats` a eixam.js)
  bessona: { name: 'Calavera bessona', tal: true, tancat: true, desc: 'Tot el que es llança, en llança un més.', up: ['I tot ataca un 10 % més de pressa.', 'En llança dos més.'], st: { mes: [1, 1, 2], cad: [0, 0.1, 0.1] } },
  // arm: la part de cada cop que no et fa mal
  malla: { name: 'Cota de malla', tal: true, desc: 'Els cops et fan un 10 % menys de mal.', up: ['Un 17 % menys de mal.', 'Un 24 % menys de mal.'], st: { arm: [0.1, 0.17, 0.24] } },
  // llarg: el que duren de més les coses que duren
  metxa: { name: 'Metxa llarga', tal: true, desc: 'El foc, els esperits, el glaç i el que plantes duren un 30 % més.', up: ['Duren un 60 % més.', 'Duren el doble.'], st: { llarg: [0.3, 0.6, 1] } },
  pota: { name: 'Pota de llebre', tal: true, desc: 'Et toquen coses més rares, a les targetes i als cofres, i més monedes.', up: ['Encara més rares, i més monedes.', 'Molt més rares, i moltes més monedes.'], st: { sort: [0.4, 0.8, 1.3], or: [0.15, 0.3, 0.45] } },
};

// Dos artefactes a nivell 3 es poden fondre en encendre un fanal. Qualsevol parella val, i cada una en fa un de nou (vegeu eixam-fosos.js). Aquestes
// setze, a més, tenen recepta pròpia: les dotze primeres són les mateixes que al mode de rebots, i les quatre últimes, les dels artefactes que s'obren
// jugant.
export const RECEPTES = {
  constellacio: { name: 'Constel·lació', mena: 'esperit', segona: 'llamp', from: ['orbes', 'espurna'], desc: 'Cinc orbes lligats amb llampecs: qui toca el fil, crema.', q: { n: 5, dmg: 76, fil: 170, r: 50 } },
  perpetu: { name: 'Moviment perpetu', mena: 'cop', from: ['molla', 'baldufa'], desc: 'Tres baldufes que no s’aturen mai, i tot ataca un 30 % més de pressa.', q: { n: 3, dmg: 36 }, st: { cad: 0.3 } },
  volca: { name: 'Cor de volcà', mena: 'foc', from: ['polvora', 'tro'], desc: 'Plouen bombes de lava sobre els enemics. Quan t’atures, en cau una tempesta.', q: { n: 11, dmg: 88, r: 24, cd: 2.2 } },
  puny: { name: 'Puny de gegant', mena: 'cop', from: ['guant', 'martell'], desc: 'Un puny de pedra cau on hi ha més enemics.', q: { cd: 1.5, dmg: 120, r: 38 }, st: { touch: 0.6, knock: 1 } },
  cuirassa: { name: 'Cuirassa viva', mena: 'veri', from: ['escut', 'espines'], desc: 'Para un cop cada 6 segons i esclata en punxes. Qui et toca rep 200 de mal.', q: { cd: 6, dmg: 190, r: 56, touch: 4.6 }, st: { thorns: 200 } },
  batec: { name: 'Cor que batega', mena: 'cop', from: ['cor', 'bena'], desc: 'Quatre cors més. Cada batec pica al voltant, i cada setze et cura.', q: { cd: 1.1, dmg: 48, r: 58, cura: 16 }, st: { maxHp: 8 } },
  fil: { name: 'Fil perfecte', mena: 'tall', from: ['pedra', 'tall'], desc: 'Dues dalles surten girant i travessen tota la pantalla. Fas un 45 % més de mal.', q: { cd: 1.2, dmg: 112, ample: 10 }, st: { dmg: 0.45 } },
  tresor: { name: 'Butxaca sense fons', mena: 'cop', from: ['bossa', 'pic'], desc: 'Cada cuca de llum que reculls dispara una moneda a un enemic, i val un 60 % més.', q: { dmg: 72, pierce: 4 }, st: { xp: 0.6, loot: 50 } },
  vendaval: { name: 'Vendaval', mena: 'foc', from: ['oli', 'fona'], desc: 'Tres remolins van cap a on hi ha més enemics i els tenen agafats.', q: { n: 3, dmg: 74, r: 26 } },
  pluja: { name: 'Pluja d’estels', mena: 'glac', from: ['esquitx', 'cometa'], desc: 'No paren de caure estels. Tot és un 50 % més ample.', q: { cd: 0.45, dmg: 60, r: 25 }, st: { area: 0.5 } },
  carnisser: { name: 'Carnisser', mena: 'tall', from: ['ganivet', 'ratxa'], desc: 'Vuit ganivets surten i tornen. Rematen qui queda a una tercera part de la vida.', q: { cd: 1.4, n: 8, dmg: 34, remata: 0.34 }, st: { heat: 0.7 } },
  ombra: { name: 'Ombra', mena: 'esperit', from: ['fantasma', 'emboscada'], desc: 'La teva ombra caça sola, d’enemic en enemic.', q: { cd: 0.3, dmg: 112 }, st: { first: 1.4 } },
  reina: { name: 'La Reina', mena: 'veri', from: ['rusc', 'trevol'], desc: 'Deu abelles més fortes. De cada enemic que maten en neix una altra, fins a vint.', q: { n: 10, max: 20, dmg: 16, cd: 0.45 }, st: { crit: 0.22 } },
  cacera: { name: 'Cacera', mena: 'tall', from: ['oliba', 'mussol'], desc: 'Tres òlibes cacen alhora, i les cuques de llum et venen de molt lluny.', q: { n: 3, cd: 1.5, dmg: 155, r: 24 }, st: { mag: 2 } },
  processo: { name: 'Processó', mena: 'foc', from: ['encenser', 'botes'], desc: 'Cinc encaputxats caminen al teu voltant, i el seu fum crema tothom. Camines un 24 % més ràpid.', q: { n: 5, lluny: 46, dmg: 105, r: 24 }, st: { spd: 0.24 } },
  // gel (a `st`): el mal de més que reben els glaçats
  hivern: { name: 'Hivern', mena: 'glac', from: ['carambell', 'rellotge'], desc: 'Neva al teu voltant. Cada set segons tothom es queda glaçat, i els glaçats reben un 50 % més de mal.', q: { cd: 7, T: 1.5, dmg: 34, r: 84 }, st: { gel: 0.5 } },
};
const RECEPTA = {};
for (const [id, f] of Object.entries(RECEPTES)) {
  RECEPTA[f.from.join('+')] = id;
  RECEPTA[[...f.from].reverse().join('+')] = id;
}
export const recepta = (a, b) => RECEPTA[`${a}+${b}`] || null;
// Amb qui té fusió pròpia un artefacte: { amb, dona }
export const PARELLA = {};
for (const [id, f] of Object.entries(RECEPTES)) {
  PARELLA[f.from[0]] = { amb: f.from[1], dona: id };
  PARELLA[f.from[1]] = { amb: f.from[0], dona: id };
}

// ---------- Menes i reaccions ----------

// Cada artefacte que ataca té una mena. El seu cop deixa l'enemic marcat; si abans que la marca s'esborri el toca una altra mena, les
// dues reaccionen: la marca es gasta i passa una cosa grossa, diferent per a cada parella (vegeu eixam-reaccions.js).
// Qui mor marcat passa la marca al del costat. color: el de tot el que és d'aquella mena; clar: el mateix, gairebé blanc.
export const MENES = {
  foc: { name: 'Foc', icon: 'mn_foc', color: '#ff8a3a', clar: '#ffd7a6' },
  glac: { name: 'Glaç', icon: 'mn_glac', color: '#86d6ff', clar: '#e2f6ff' },
  llamp: { name: 'Llamp', icon: 'mn_llamp', color: '#b18cff', clar: '#e9deff' },
  veri: { name: 'Verí', icon: 'mn_veri', color: '#a2dc4e', clar: '#e2f7bd' },
  tall: { name: 'Tall', icon: 'mn_tall', color: '#ff5468', clar: '#ffc6cc' },
  cop: { name: 'Cop', icon: 'mn_cop', color: '#f2cf8a', clar: '#fff0cf' },
  esperit: { name: 'Esperit', icon: 'mn_esperit', color: '#4fe6cf', clar: '#d2fff6' },
};
export const MARCA = 5; // segons que dura una marca

// Una reacció per a cada parella de menes. cd: segons que han de passar entre dues d'iguals (un molinet ben carregat no s'espera).
// Totes creixen amb el nivell (REACCIO.nivell). dmg: el mal; r: el radi; T: el que dura; n: quants.
// pausa: segons que han de passar entre dues reaccions qualssevol, perquè cada una tingui el seu moment i es pugui llegir. Només se la salta
// el molinet ben carregat, que en fa passar fins a `fuet` seguides, cada `pas` segons.
export const REACCIO = { nivell: 0.075, cadena: 0.004, maxCadena: 100, fuet: 8, pas: 0.05, pausa: 0.35 };
export const REACCIONS = {
  vapor: { name: 'Vapor', de: ['foc', 'glac'], cd: 0.8, desc: 'Un núvol bullent crema els del voltant i els deixa a les palpentes.', q: { dmg: 21, r: 38, fred: 1.8 } },
  sobrecarrega: { name: 'Sobrecàrrega', de: ['foc', 'llamp'], cd: 0.9, desc: 'Un gran esclat que ho envia tot pels aires.', q: { dmg: 32, r: 40, push: 210 } },
  deflagracio: { name: 'Deflagració', de: ['foc', 'veri'], cd: 1, desc: 'El verí s’inflama: una onada de foc deixa cremant tots els que toca.', q: { dmg: 22, r: 50 } },
  roent: { name: 'Tall roent', de: ['foc', 'tall'], cd: 0.7, desc: 'Dos talls de foc en creu. Rematen qui queda a una quarta part de la vida.', q: { dmg: 46, r: 27, remata: 0.25 } },
  bola: { name: 'Bola de foc', de: ['foc', 'cop'], cd: 0.9, desc: 'Surt rodant una bola de foc que travessa els enemics i esclata.', q: { dmg: 26, r: 26, v: 215, T: 0.5 } },
  follet: { name: 'Foc follet', de: ['foc', 'esperit'], cd: 1.1, desc: 'Tres flames es desperten i persegueixen els enemics.', q: { dmg: 12, n: 3, T: 1.9 } },
  calamarsa: { name: 'Calamarsa', de: ['glac', 'llamp'], cd: 1.2, desc: 'Pedregada: cauen set pedres de glaç damunt dels enemics.', q: { dmg: 24, n: 7, r: 14, fred: 1.2, lluny: 82 } },
  gebre: { name: 'Flor de gebre', de: ['glac', 'veri'], cd: 1.6, desc: 'A terra s’obre una flor de gebre que fa mal i marca de glaç qui la trepitja.', q: { dmg: 21, r: 27, T: 4 } },
  sangfreda: { name: 'Sang freda', de: ['glac', 'tall'], cd: 1.3, desc: 'La sang es glaça: tots els del voltant queden quiets un moment.', q: { dmg: 14, r: 42, gel: 1.1 } },
  trencadissa: { name: 'Trencadissa', de: ['glac', 'cop'], cd: 0.7, desc: 'El glaç es trenca i les estelles surten en totes direccions.', q: { dmg: 17, n: 10, r: 16 } },
  torb: { name: 'Torb', de: ['glac', 'esperit'], cd: 1.4, desc: 'Una ventada de neu aparta els enemics i els deixa sense forces.', q: { dmg: 16, r: 60, push: 230, fred: 1.8 } },
  contagi: { name: 'Contagi', de: ['llamp', 'veri'], cd: 1, desc: 'El verí salta amb els llampecs d’un enemic a l’altre, fins a set.', q: { dmg: 19, n: 7, far: 62 } },
  llamproig: { name: 'Llamp roig', de: ['llamp', 'tall'], cd: 1, desc: 'Un llamp cau sobre l’enemic més fort que es veu.', q: { dmg: 96, r: 15 } },
  retruny: { name: 'Retruny', de: ['llamp', 'cop'], cd: 1.2, desc: 'Un tro sacseja el terra i atordeix tots els del voltant.', q: { dmg: 19, r: 52, stun: 0.8 } },
  santelm: { name: 'Foc de Sant Elm', de: ['llamp', 'esperit'], cd: 1.8, desc: 'Es queda surant una llum que fulmina qui passa a prop.', q: { dmg: 15, T: 3, far: 54, cada: 0.27 } },
  gangrena: { name: 'Gangrena', de: ['veri', 'tall'], cd: 0.8, desc: 'La ferida es podreix: l’enemic perd una gran part de la vida, i el mal passa als del costat.', q: { part: 0.42, fort: 0.09, cap: 0.007, r: 24, veins: 0.18 } },
  pustula: { name: 'Pústula', de: ['veri', 'cop'], cd: 0.8, desc: 'Rebenta i esquitxa: enverina tots els del voltant.', q: { dmg: 24, r: 38 } },
  malefici: { name: 'Malefici', de: ['veri', 'esperit'], cd: 1.5, desc: 'Vuit enemics queden maleïts: reben la meitat més de mal.', q: { dmg: 10, n: 8, far: 66, T: 5, mes: 0.5 } },
  fractura: { name: 'Fractura', de: ['tall', 'cop'], cd: 0.6, desc: 'Un cop que trenca els ossos: mal enorme, i les estelles fereixen els de darrere.', q: { dmg: 74, n: 4, tros: 20 } },
  setdesang: { name: 'Set de sang', de: ['tall', 'esperit'], cd: 0.8, desc: 'L’esperit beu de la ferida. Cada trenta cops, et torna mig cor.', q: { dmg: 27, r: 24, cada: 30 } },
  resso: { name: 'Ressò', de: ['cop', 'esperit'], cd: 0.9, desc: 'El cop es repeteix sol sobre quatre enemics més.', q: { dmg: 21, r: 19, n: 4, far: 84 } },
};
const REACCIO_DE = {};
for (const [id, r] of Object.entries(REACCIONS)) REACCIO_DE[r.de.join('+')] = REACCIO_DE[[...r.de].reverse().join('+')] = id;
export const reaccioDe = (a, b) => REACCIO_DE[`${a}+${b}`] || null;

// La cadena: reaccions seguides, sense que passi gaire estona entre l'una i l'altra. Com més llarga, menys s'espera.
// temps: [fins a quantes, segons]. fites: el que es guanya en arribar-hi. Passades les cent, a cada cinquanta es van tornant els de `segueix`.
// or: el que dona abans i després de la cinquantena, en cofres (vegeu `grapat` a eixam-troballes.js).
// El cofre surt un sol cop per cadena: si en sortissin més, com més plena és la nit més en plourien, i no s'acabaria mai (mesurat: deu per nit).
export const CADENA = {
  temps: [[10, 3], [25, 2.3], [50, 1.7], [100, 1.3], [200, 1], [400, 0.75], [1e9, 0.55]],
  fites: { 10: 'or', 25: 'iman', 50: 'or', 75: 'iman', 100: 'cofre' },
  cada: 50, segueix: ['iman', 'or'], or: [0.2, 0.2],
};

// El que surt en pujar de nivell quan ja no queden artefactes per triar
export const EXTRES = {
  foc: { name: 'Brasa viva', icon: 'm_repos', desc: 'Fas un 6 % més de mal fins al final de la partida.' },
  cura: { name: 'Un respir', icon: 'heart', desc: 'Recuperes dos cors.' },
  or: { name: 'Un grapat de monedes', icon: 'coin', desc: 'Les que calen per obrir un cofre.' },
};

// Amb quin artefacte comença cada heroi
export const INICI = { fanaler: 'orbes', arlequi: 'fantasma', arna: 'espurna', roc: 'tall', cremallot: 'polvora', vibria: 'polvora', escuder: 'tall', carter: 'ganivet',
  errant: 'martell', soldat: 'tall', lladre: 'ganivet', timbaler: 'tro', abellaire: 'rusc', homuncle: 'orbes', cervol: 'oliba', arnau: 'tall',
  mercenaria: 'ganivet', frare: 'encenser', llop: 'baldufa', nigromant: 'fantasma', botxi: 'tall', ocellaire: 'oliba', gargola: 'martell', astrologa: 'orbes',
  bruixa: 'encenser', titellaire: 'fantasma', metge: 'encenser', rei: 'tall', hivernera: 'oliba', dalla: 'tall', ofegat: 'martell', filadora: 'fantasma' };

// El tret de cada heroi: el que el fa jugar la nit d'una altra manera. Surt del que ja és al mode de rebots, i cada un s'enganxa
// a un gest diferent: els fanals, el molinet, arrencar a caminar, empènyer, aturar-se, rebre un cop.
// Les xifres de `q` que són llistes van per rang, del 0 al 3: és el rang de l'habilitat de l'heroi, que puja amb el seu nivell
// (vegeu herois.js). pas: el que camina. hp: la vida amb què entra a la nit, en mitjos cors (aquí tothom en té tres de sencers,
// i el Roc quatre: els dos cors del Cremallot són del mode de rebots). `desc` s'omple amb les xifres de `diu`,
// també per rang; `hint` és la frase curta de l'avís en començar la nit, i `mesura`, el que canvia quan puja de rang. crit: la part dels cops que fan el triple de mal. mena: la del seu cop (vegeu MENES). Cap no és un raig.
export const TRETS = {
  // mal: el que fa de més a la llum d'un fanal (dins del seu cercle, encès o per encendre). cura: mitjos cors per fanal encès.
  // (Abans li calia menys per encendre'ls: arribava al cap final amb menys nivell i hi perdia.)
  fanaler: { name: 'Encenedor', icon: 't_encenedor', pas: 1, hp: 6, crit: 0.03, hint: 'Fa més mal a la llum dels fanals', desc: 'A la llum d’un fanal, encès o per encendre, fa un {a} % més de mal. Cada fanal que encén el cura un cor.', diu: { a: [40, 48, 57, 68] }, mesura: 'Mal a la llum dels fanals: {a} %', q: { mal: [0.4, 0.48, 0.57, 0.68], cura: 2 } },
  // carrega: part del temps que li cal per carregar el molinet
  arlequi: { name: 'Pirueta', icon: 't_gir', pas: 1.1, hp: 6, crit: 0.05, hint: 'El molinet es carrega molt abans', desc: 'Camina un 10 % més de pressa i carrega el molinet un {a} % abans.', diu: { a: [64, 67, 70, 73] }, mesura: 'El molinet es carrega un {a} % abans', q: { carrega: [0.36, 0.33, 0.3, 0.27] } },
  // v: quantes vegades més de pressa va durant el salt. T: el que dura. r: a quina distància pica. quieta: segons aturada perquè surti
  arna: { name: 'Aleteig', mena: 'esperit', icon: 't_aleteig', pas: 1, hp: 6, crit: 0.04, hint: 'Arrenca a caminar i escombra els de darrere', desc: 'Quan arrenca a caminar, surt disparada sense que la puguin tocar, i el cop d’ala escombra els enemics que deixa enrere. Cada {a} s.', diu: { a: [6, 5.5, 5, 4.5] }, mesura: 'Cada {a} s', q: { cd: [6, 5.5, 5, 4.5], dmg: [32, 41, 51, 64], v: 3.4, T: 0.26, r: 13, quieta: 0.2, vent: 210, lluny: 150, ample: 20, empenta: 150 } },
  // knock: el que empeny de més. v: a quina velocitat ha d'anar un enemic empès perquè faci mal en topar amb un altre. passa: part de l'empenta que s'endú l'altre
  roc: { name: 'Estampada', mena: 'cop', icon: 't_estampada', pas: 0.95, hp: 10, crit: 0.02, hint: 'Els enemics que empeny fan mal als altres', desc: 'Empeny un {a} % més fort, i els enemics que surten empesos fan mal als que toquen. Té dos cors més, i camina un 5 % més a poc a poc.', diu: { a: [80, 100, 125, 150] }, mesura: 'Empeny un {a} % més fort', q: { knock: [0.8, 1, 1.25, 1.5], dmg: [56, 72, 92, 118], v: 70, passa: 0.6 } },
  // llarg: fins on arriba la metxa. tram: cada quant hi ha un esclat. r: radi de cada esclat. pas: segons entre un esclat i el següent
  cremallot: { name: 'Metxa', mena: 'foc', icon: 't_metxa', pas: 1.05, hp: 6, crit: 0.03, hint: 'Atura’t i cala foc als del voltant', desc: 'Quan s’atura, cala foc als enemics del voltant: {a} de mal per segon. Els que moren cremant esclaten i encenen els veïns.', diu: { a: [35, 45, 56, 70] }, mesura: 'Crema: {a} de mal per segon', q: { crema: [35, 45, 56, 70], dmg: [24, 31, 39, 49], r: [50, 55, 60, 65], dura: 3, esclat: 24, llarg: 60, pas: 0.09, tic: 0.3 } },
  // cd: segons entre una alenada i la següent. dura: el que bufa. r i obre: fins on arriba el foc i quant s'obre, en radiants, a cada banda. gira: com de pressa el torna quan canvia de rumb. brasa: part del mal per segon que fan les brases que deixa, i viu, el que duren
  vibria: { name: 'Alenada', mena: 'foc', icon: 't_alenada', pas: 1, hp: 6, crit: 0.05, hint: 'El foc surt cap on camines: encara’t amb ells', desc: 'Cada 4 s, quan té algú al davant, escup foc cap on camina: {a} de mal per segon a tot el que hi ha, i hi deixa brases. Mentre bufa no li poden fer mal, i si es gira, el foc gira amb ella.', diu: { a: [70, 88, 112, 145] }, mesura: 'El foc fa {a} de mal per segon', q: { cd: 4, dura: 1.1, escates: 0.25, r: 82, obre: 0.44, gira: 4.2, cada: 0.15, push: 46, brasa: 0.14, viu: 2.2, dps: [70, 88, 112, 145] } },
  // planta: segons que l'armadura fa d'esquer. refa: segons fins que la torna a portar, si no la recull. crida: fins on atreu.
  // lleuger: el que corre sense. fora: s'ha d'haver allunyat això abans de poder-la recollir
  escuder: { name: 'Armadura', mena: 'cop', icon: 't_armadura', pas: 0.9, hp: 6, crit: 0.03, hint: 'L’armadura para un cop i fa d’esquer', desc: 'L’armadura para un cop i es queda plantada {a} s: els enemics van per ella. Amb ella camina a poc a poc i, sense, corre. Es refà sola, i el doble de ràpid si la recull.', diu: { a: [4, 5, 6, 7] }, mesura: 'L’armadura fa d’esquer {a} s', q: { planta: [4, 5, 6, 7], refa: [56, 50, 44, 38], recull: 0.5, crida: 85, lleuger: 1.25, fora: 34, esclat: 12 } },
  // far: fins on va la carta. v: de pressa que va
  carter: { name: 'Carta', mena: 'esperit', icon: 't_carta', pas: 0.95, hp: 6, crit: 0.05, hint: 'La carta va lluny i torna amb les cuques', desc: 'Cada {a} s envia una carta lluny. Torna cap a ell amb les cuques de llum que troba, i pica d’anada i de tornada.', diu: { a: [9, 8.4, 7.7, 7] }, mesura: 'Cada {a} s', q: { cd: [9, 8.4, 7.7, 7], dmg: [12, 16, 21, 26], far: 135, v: 250 } },
  // Els que han vingut després: les seves regles són a eixam-trets.js
  // cd: cada quant surt la llança. llarg i ample: fins on arriba i quant agafa a cada banda. dura: el que triga a sortir i tornar. push: el que els fa recular
  errant: { name: 'Llançada', mena: 'tall', icon: 't_llancada', pas: 0.95, hp: 8, crit: 0.03, hint: 'La llança surt cap on camines', desc: 'Cada 3 s la llança surt cap on camina i travessa tots els que té al davant: {a} de mal, i els fa recular. Té un cor més.', diu: { a: [60, 77, 98, 126] }, mesura: 'La llança fa {a} de mal', q: { cd: 3, llarg: 82, ample: 9, dura: 0.42, push: 150, dmg: [60, 77, 98, 126] } },
  // cd: cada quant es pot desmuntar. refa: el que triga a tornar-se a muntar. inv: segons de més sense rebre. n: quants ossos. v i life: com de pressa surten i quant volen abans de tornar
  soldat: { name: 'Fet trossos', mena: 'cop', icon: 't_trossos', pas: 1, hp: 6, crit: 0.03, hint: 'Si et toquen, et desmuntes i no et fan mal', desc: 'Un cop cada 42 s, si li han de fer mal es desmunta: no perd vida, i els ossos surten disparats i tornen. Cada os fa {a} de mal.', diu: { a: [20, 25, 33, 42] }, mesura: 'Cada os fa {a} de mal', q: { cd: 42, refa: 0.95, inv: 0.3, n: 7, v: 235, life: 1.1, gira: 0.72, r: 9, push: 90, dmg: [20, 25, 33, 42] } },
  // cada: morts fins que un deixa un sac. max: quants n'hi pot haver. peu: a quina distància es recull. viu: segons que s'hi està. pressa: el que ataca més de pressa, i dura, quants segons. or: les monedes, en enemics. far: al far, cada quant en surt un de sol
  lladre: { name: 'Espoli', mena: 'cop', icon: 't_espoli', pas: 1, hp: 6, crit: 0.03, hint: 'Recull els sacs: monedes i més pressa', desc: 'Cada {a} enemics que cauen, un deixa un sac. Si el recull, té monedes i ataca un 40 % més de pressa durant 5 s.', diu: { a: [14, 12, 10, 8] }, mesura: 'Un sac cada {a} enemics', q: { cada: [14, 12, 10, 8], max: 4, peu: 14, viu: 14, pressa: 0.4, dura: 5, or: 5, far: 7 } },
  // doble: segons que té per fer el molinet que fa el doble
  timbaler: { name: 'Redoble', mena: 'cop', icon: 't_redoble', pas: 1, hp: 6, crit: 0.03, hint: 'Després del redoble, el molinet fa el doble', desc: 'Cada {a} s el timbal ressona i aparta els enemics. El molinet que ve just després fa el doble de mal.', diu: { a: [7, 6.5, 5.9, 5.3] }, mesura: 'Cada {a} s', q: { cd: [7, 6.5, 5.9, 5.3], dmg: [48, 61, 78, 101], r: 70, push: 170, stun: 0.3, doble: 4 } },
  // cd: segons que descansa cada abella entre picada i picada
  abellaire: { name: 'Guàrdia', mena: 'veri', icon: 't_guardia', pas: 1, hp: 6, crit: 0.03, hint: 'Les abelles piquen qui s’acosta', desc: '{a} abelles de guàrdia volten l’heroi, i piquen qui s’hi acosta.', diu: { a: [3, 4, 5, 6] }, mesura: '{a} abelles de guàrdia', q: { n: [3, 4, 5, 6], dmg: [6, 8, 10, 13], far: 50, v: 230, cd: 2.2, fre: 0.2, push: 18 } },
  // reac: el que fan de més les reaccions. dmg i r: l'esquitxada de quan canvia
  homuncle: { name: 'Elements', icon: 't_elements', pas: 1, hp: 6, crit: 0.03, hint: 'Cada pocs segons canvia d’element', desc: 'Cada 4 s canvia d’element: foc, glaç, llamp o verí. El molinet el porta, i les reaccions fan un {a} % més de mal.', diu: { a: [42, 54, 66, 80] }, mesura: 'Les reaccions fan un {a} % més', q: { cd: 4, reac: [0.42, 0.54, 0.66, 0.8], dmg: [15, 20, 26, 33], r: 46 } },
  // cada: segons caminant per cada llumeta
  cervol: { name: 'Llumetes', mena: 'esperit', icon: 't_llumetes', pas: 1.05, hp: 6, crit: 0.05, hint: 'Camina per encendre llumetes i atura’t', desc: 'Mentre camina se li encenen llumetes a les banyes, fins a {a}. Quan s’atura, volen cap als enemics.', diu: { a: [6, 7, 8, 9] }, mesura: 'Fins a {a} llumetes', q: { n: [6, 7, 8, 9], cada: 0.33, dmg: [36, 45, 56, 70], v: 215 } },
  // cada: morts fins que ve el cavall. min: segons entre l'un i l'altre, com a mínim. cap: amb un cap final al camp, cada quants segons ve encara que no caigui ningú
  arnau: { name: 'El cavall de foc', mena: 'foc', icon: 't_cavall', pas: 0.95, hp: 8, crit: 0.05, hint: 'El cavall ve quan n’han caigut prou', desc: 'Cada {a} enemics que cauen, un cavall de foc travessa el camp i hi deixa un rastre de flames. Amb un cap final, ve tot sol. Té un cor més.', diu: { a: [40, 36, 32, 28] }, mesura: 'Ve cada {a} enemics', q: { cada: [40, 36, 32, 28], dmg: [46, 58, 74, 95], dps: [10, 13, 16, 21], v: 310, r: 19, min: 4, cap: 9, cadaFoc: 20, dura: 1.8 } },
  // cada: molinets fins al virot. far: fins on arriba. v: com de pressa. forts: quantes vegades més de mal als forts i als caps
  mercenaria: { name: 'Virot', mena: 'tall', icon: 't_virot', pas: 1, hp: 6, crit: 0.05, hint: 'Cada tercer molinet, dispara la ballesta', desc: 'Cada tercer molinet dispara un virot a l’enemic més fort que té a prop: travessa tothom i fa {a} de mal. Als forts i als caps finals, el doble.', diu: { a: [44, 56, 72, 92] }, mesura: 'El virot fa {a} de mal', q: { cada: 3, far: 190, v: 420, r: 6, push: 70, forts: 2, dmg: [44, 56, 72, 92] } },
  // r0 i r: fins on arriba el cercle, en començar i sencer. puja i para: segons que triga a créixer i a encongir-se. cada: cada quant pica. fre: segons que van a poc a poc després de cada cop. push: el que els aparta
  frare: { name: 'Cercle negre', mena: 'esperit', icon: 't_cercle', pas: 0.95, hp: 8, crit: 0.03, hint: 'Quiet, el cercle d’espelmes creix', desc: 'Mentre està quiet, un cercle d’espelmes negres creix al seu voltant: els que hi entren reben {a} de mal cada mig segon. Té un cor més.', diu: { a: [6, 8, 10, 13] }, mesura: 'El cercle fa {a} de mal cada mig segon', q: { r0: 22, r: [50, 53, 57, 62], puja: 1.5, para: 0.7, cada: 0.5, fre: 0.1, push: 50, dmg: [6, 8, 10, 13] } },
  // cada: morts fins que surt la lluna. dura: segons que s'aguanta. corre: quantes vegades més de pressa. cop: cada quant esgarrapa. r: fins on. far: al far, cada quants segons surt
  llop: { name: 'Lluna plena', mena: 'tall', icon: 't_lluna', pas: 1.05, hp: 6, crit: 0.05, hint: 'Cada 75 enemics, surt la lluna plena', desc: 'Cada 75 enemics que cauen surt la lluna plena: durant {a} s corre un 25 % més i esgarrapa tothom que té a prop.', diu: { a: [3, 3.3, 3.6, 4] }, mesura: 'La lluna plena dura {a} s', q: { cada: 75, dura: [3, 3.3, 3.6, 4], corre: 1.25, cop: 0.34, r: 42, push: 60, far: 16, dmg: [12, 14, 18, 23] } },
  // cd: cada quant s'obre. far: fins a quina distància en busca la colla. obre: el que triga. dura: segons que aguanta. cada: cada quant treuen vida. fre: el que frena els forts. anima: quants n'hi han de morir per recuperar mig cor
  nigromant: { name: 'Fossa', mena: 'esperit', icon: 't_fossa', pas: 1, hp: 6, crit: 0.04, hint: 'Porta’ls a la fossa: les mans els agafen', desc: 'Cada 7 s s’obre una fossa sota la colla més grossa: les mans els agafen i els treuen {a} de vida per segon. Cada 25 que hi moren, recupera mig cor.', diu: { a: [22, 28, 36, 46] }, mesura: 'La fossa treu {a} de vida per segon', q: { cd: 7, far: 120, obre: 0.35, dura: 3, r: 36, cada: 0.3, fre: 0.5, anima: 25, dps: [22, 28, 36, 46] } },
  // baixa: el que triga la destral. terc: per sota d'aquesta part de la vida, el mata. aviat: segons fins a la següent, si en mata un. r i part: fins on arriba el cop, i quina part del mal rep qui hi ha al costat. queda: el que s'està clavada a terra
  botxi: { name: 'Sentència', mena: 'tall', icon: 't_sentencia', pas: 0.95, hp: 8, crit: 0.03, hint: 'Deixa’ls tocats: la destral els acaba', desc: 'Cada 7 s la destral cau sobre l’enemic més fort de prop: {a} de mal. Si li queda menys d’un terç de la vida, el mata, i la següent cau de seguida. Té un cor més.', diu: { a: [70, 90, 114, 148] }, mesura: 'La destral fa {a} de mal', q: { cd: 7, far: 105, baixa: 0.42, terc: 0.33, aviat: 2.5, r: 26, part: 0.5, queda: 0.55, push: 90, dmg: [70, 90, 114, 148] } },
  // mes: el mal de més que rep qui té l'ocell a sobre. canvi: segons fins que en pot triar un altre. pica: cada quant. premi: segons entre regal i regal
  ocellaire: { name: 'Ocell de presa', mena: 'foc', icon: 't_ocell', pas: 1.05, hp: 6, crit: 0.05, hint: 'Ves pel que té l’ocell a sobre', desc: 'L’ocell es posa damunt de l’enemic més fort: el pica i, mentre hi és, tot li fa un {a} % més de mal. Si cau, deixa un regal.', diu: { a: [80, 100, 125, 155] }, mesura: 'Al marcat, un {a} % més de mal', q: { far: 150, v: 250, canvi: 4, pica: 0.7, premi: 1.2, or: 3, mes: [0.8, 1, 1.25, 1.55], dmg: [30, 38, 48, 61] } },
  // para: el que ha d'estar quieta per tornar-se de pedra. dura: el màxim que s'hi està; com més s'hi està, més aigua (minim: la part que en surt si se'n desfà de seguida). guarda: encara no li fan mal, just en despertar. raig: el que es veu l'aigua
  gargola: { name: 'Pedra viva', mena: 'glac', icon: 't_pedra', pas: 1, hp: 6, crit: 0.03, hint: 'Atura’t quan t’encerclin', desc: 'Quan s’atura amb enemics a prop, es torna de pedra fins a 1,5 s, i no li poden fer mal. En despertar, escup l’aigua tot al voltant: {a} de mal, i els aparta. Cada 6 s.', diu: { a: [84, 107, 137, 176] }, mesura: 'L’aigua fa {a} de mal', q: { cd: 6, para: 0.18, dura: 1.5, minim: 0.45, guarda: 0.3, raig: 0.5, r: 80, prop: 60, push: 190, slow: 1.2, dmg: [84, 107, 137, 176] } },
  // n: planetes. torna: segons fins que el mateix planeta torna a picar el mateix enemic. cd: segons entre alineacions. estels: els que cauen, un cada tants segons
  astrologa: { name: 'Alineació', mena: 'esperit', icon: 't_planetes', pas: 1, hp: 6, crit: 0.05, hint: 'Quan els planetes s’alineen, plouen estels', desc: 'Els planetes la volten i piquen qui toquen. Cada 9 s s’alineen i cauen {a} estels damunt dels enemics.', diu: { a: [7, 9, 11, 14] }, mesura: 'Cauen {a} estels', q: { cd: 9, n: [2, 3, 3, 4], r: 8, torna: 0.55, dmg: [8, 11, 14, 18], estels: [7, 9, 11, 14], estel: [18, 23, 29, 37], esclat: 21, cada: 0.11, cau: 0.45 } },
  // vol: el que triga l'ampolla. r: fins on esquitxa. n: quants enemics petits hi tornen gripaus. dura: quant de temps. mes i fort: el mal de més que reben els gripaus i els forts, que no s'hi tornen
  bruixa: { name: 'Gripaus', mena: 'veri', icon: 't_gripaus', pas: 0.95, hp: 8, crit: 0.03, hint: 'Pica els gripaus: reben el doble de mal', desc: 'Cada 7 s tira una poció a la colla més grossa: fins a {a} enemics petits es tornen gripaus durant 5 s. No poden fer mal, i reben el doble. Té un cor més.', diu: { a: [7, 9, 11, 14] }, mesura: 'Fins a {a} gripaus', q: { cd: 7, far: 120, vol: 0.5, r: 46, n: [7, 9, 11, 14], dura: 5, mes: 1, fort: 0.4, dmg: [16, 20, 26, 34] } },
  // cada: morts per titella. max: quants n'hi pot haver alhora. viu: segons que aguanta dret. pica: cada quant pega
  titellaire: { name: 'Titelles', mena: 'esperit', icon: 't_titelles', pas: 1, hp: 6, crit: 0.04, hint: 'Els que cauen s’aixequen i lluiten per tu', desc: 'Els enemics que cauen s’aixequen fets titelles i lluiten al seu costat: fins a {a} alhora, 9 s cada un.', diu: { a: [2, 3, 4, 5] }, mesura: 'Fins a {a} titelles', q: { cada: 6, max: [2, 3, 4, 5], viu: 9, v: 112, far: 120, pica: 0.6, r: 16, dmg: [7, 9, 11, 15], stun: 0.18, sols: 3.5 } },
  // n: quants n'empesta de cop. dura: segons. cada: cada quant fa mal. fre: segons que els frena, cada cop. salts i passa: a quants salta quan en mor un, i fins on. max: quants n'hi pot haver alhora
  metge: { name: 'Pesta', mena: 'veri', icon: 't_pesta', pas: 1, hp: 6, crit: 0.03, hint: 'La pesta salta de l’un a l’altre', desc: 'Cada 7 s empesta els quatre enemics més propers: {a} de mal per segon durant 4 s, i van més a poc a poc. Quan en mor un, la pesta salta als dos que té més a prop.', diu: { a: [6, 8, 10, 13] }, mesura: 'La pesta fa {a} de mal per segon', q: { cd: 7, n: 4, far: 95, dura: 4, cada: 0.5, fre: 0.15, salts: 2, passa: 42, max: 7, dps: [6, 8, 10, 13] } },
  // baixa: el que triga l'espasa a clavar-se. r: el radi de cada anell, i ample, el que agafa a banda i banda. cada: segons entre un anell i el següent. clava: el que s'hi queden enganxats. torna: el que triguen a tornar a terra. or: el tribut de cada un que hi mor
  rei: { name: 'Tribut', mena: 'cop', icon: 't_tribut', pas: 0.95, hp: 6, crit: 0.05, hint: 'Deixa que s’acostin: les puntes els claven', desc: 'Cada 7 s clava l’espasa a terra i en surten tres anells de puntes d’os: {a} de mal, i els enemics hi queden clavats. Els que hi moren li paguen tribut: una moneda.', diu: { a: [23, 30, 38, 49] }, mesura: 'Les puntes fan {a} de mal', q: { cd: 7, baixa: 0.14, anells: 3, r: 26, salt: 24, ample: 12, cada: 0.13, clava: 0.65, torna: 0.25, or: 1, dmg: [23, 30, 38, 49] } },
  // temps: segons a prop seu fins que un enemic es glaça; cap: els que triga el cap final o un minicap, que no es glacen: s'esquerden. cada: segons entre un i l'altre. gel: els que s'hi queden
  hivernera: { name: 'Gebre', mena: 'glac', icon: 't_gebre', pas: 1, hp: 6, crit: 0.05, hint: 'Acosta-t’hi, glaça’ls i trenca’ls', desc: 'Els enemics que té a prop es van glaçant. El primer cop que reben els fa a miques: {a} de mal als del voltant, i si també són glaçats, es trenquen en cadena.', diu: { a: [32, 41, 52, 67] }, mesura: 'En trencar-se, {a} de mal', q: { r: 56, temps: 1.1, cap: 2.2, cada: 0.22, gel: 2.6, esclat: 30, cadena: 0.09, dmg: [32, 41, 52, 67] } },
  // tall i fort: per sota de quina part de la vida els remata, els petits i els forts. anima: el que dona cada ànima. volta: segons que triga a fer-la
  dalla: { name: 'Sega', mena: 'tall', icon: 't_sega', pas: 1, hp: 6, crit: 0.05, hint: 'La dalla remata els que estan ferits', desc: 'Cada 5 s la dalla fa la volta i remata els enemics a qui queda poca vida. Cada ànima que recull li dona un 1 % més de mal, fins a un {a} %.', diu: { a: [22, 30, 38, 48] }, mesura: 'Les ànimes sumen fins a un {a} % de mal', q: { cd: 5, r: 68, volta: 0.5, tall: 0.45, fort: 0.2, anima: 0.01, max: [22, 30, 38, 48], dmg: [26, 33, 42, 54] } },
  // Els dos de les gerres especials.
  // n: quants tentacles. far: fins a quina distància busquen gent. lluny: el que hi ha, com a mínim, entre l'un i l'altre. obre: el que triga l'aigua a obrir-se abans que surtin. puja: el que triguen a sortir. agafa: el que estrenyen. baixa: el que triguen a tornar-se'n. r: fins on arriben. estreny: el mal del final, en parts del primer cop
  ofegat: { name: 'Tentacles', mena: 'cop', icon: 't_tentacles', pas: 0.95, hp: 8, crit: 0.05, hint: 'Porta’ls junts: els tentacles els agafen', desc: 'Cada 4 s surten {a} tentacles sota els enemics més junts: els agafen, els estrenyen i els deixen clavats un segon. Té un cor més.', diu: { a: [3, 4, 5, 6] }, mesura: 'Surten {a} tentacles', q: { cd: 4, n: [3, 4, 5, 6], far: 118, lluny: 34, obre: 0.32, puja: 0.16, agafa: 1, baixa: 0.3, r: 25, tira: 40, estreny: 1.4, dmg: [24, 31, 40, 52] } },
  // n: quants fils. far: fins a quina distància lliga. on: a quina distància de la Filadora teixeix la teranyina, com a molt. llanca: el que triga el fil a arribar. tira: el que triga a arrossegar-los. r: el que fa de gran. clava: segons que s'hi queden enganxats. fort: el mal de més als que no es deixen arrossegar
  filadora: { name: 'Teranyina', mena: 'esperit', icon: 't_teranyina', pas: 1.05, hp: 6, crit: 0.05, hint: 'Els lliga, els ajunta i l’agulla els travessa', desc: 'Cada 5 s lliga {a} enemics amb els seus fils i els arrossega fins a una teranyina. Quan hi són tots, l’agulla els travessa.', diu: { a: [9, 12, 15, 19] }, mesura: 'Lliga {a} enemics', q: { cd: 5, n: [9, 12, 15, 19], far: 125, on: 70, llanca: 0.16, tira: 0.42, r: 30, clava: 1.3, fort: 1.5, dmg: [52, 67, 86, 112] } },
};
// El mal dels trets creix amb el nivell de la nit, perquè no es quedin enrere: un 12 % per nivell
export const TRET_NIVELL = 0.12;
// Però en un viatge la vida dels enemics es multiplica per milers: el que pica d'un sol cop creix amb ella (elevada a això, que els artefactes sempre van més de pressa),
// que si no al segon mapa el tret ja no es notava
export const TRET_VIDA = 0.8;
export const TRET_FAR = 0.45; // dalt del far no n'hi ha cap més que ell, i tots li anirien a sobre: allà piquen aquesta part
// El que fa el tret d'un heroi, amb les xifres del seu rang. num: com s'escriu un nombre en l'idioma d'ara (vegeu i18n.js)
export const tretDiu = (id, rang = 0, num = String) => TRETS[id].desc.replace('{a}', num(TRETS[id].diu.a[Math.max(0, Math.min(3, rang || 0))]));

// Enemics. Cap no ataca amb un raig: en aquest mode, amb tanta gent a sobre, un raig que travessa la pantalla només fa nosa.
// mass: com costa d'empènyer. xp: el que val la cuca de llum que deixa. dmg: mig cors. far: a quina distància ataca.
// avis: segons que avisa abans d'atacar (amb la postura d'atac). cd: segons entre atacs.
// Els enemics normals només fan mal de prop, si arriben a tocar l'heroi. Els d'ai 'cop' s'hi tiren: s'aturen un moment, fan una embranzida curta (corre: com
// de ràpida; embat: els segons que dura) i es queden sense alè (cansa). Atacar de lluny queda per als forts, els minicaps, els tranquils i els caps finals.
// pista: el que se n'ha de saber; surt escrit a baix la primera vegada que es veu de prop (una vegada per partida desada).
export const FOES = {
  rata: { sprite: 'rata', r: 5.2, hp: 9, spd: 30, mass: 0.8, xp: 1 },
  ratpenat: { sprite: 'ratpenat', r: 4.8, hp: 7, spd: 62, mass: 0.5, xp: 1, fly: true },
  llotet: { sprite: 'llot', scale: 0.62, r: 4.3, hp: 8, spd: 25, mass: 0.5, xp: 1 },
  calavera: { sprite: 'calavera', pista: 'La calavera s’hi tira de cop:\nquan aixeca el braç, fes-te enrere', r: 5.3, hp: 16, spd: 23, mass: 1, xp: 2, ai: 'cop', far: 26, avis: 0.42, cd: 2.8, torn: 0.3, corre: 96, embat: 0.24, cansa: 0.7 },
  llot: { sprite: 'llot', pista: 'El llot gros, en morir,\nes parteix en tres de petits', r: 6.6, hp: 42, spd: 15, mass: 2, xp: 3, parts: ['llotet', 3] },
  taut: { sprite: 'taut', pista: 'El taüt s’obre i en surten rates:\ncom més aviat caigui, millor', r: 7.4, hp: 70, spd: 12, mass: 3.4, xp: 4, ai: 'obre', avis: 0.8, cd: 5.5 },
  guardia: { sprite: 'guardia', pista: 'A prop del guàrdia, als altres\nels fas la meitat de mal: comença per ell', r: 6.9, hp: 58, spd: 18, mass: 2.6, xp: 4, aura: 38 },
  enterramorts: { sprite: 'enterramorts', pista: 'L’enterramorts aixeca calaveres\nd’on han caigut els altres: ves-lo a buscar', r: 6.1, hp: 34, spd: 20, mass: 1, xp: 4, ai: 'aixeca', far: 130, avis: 1, cd: 6 },
  banyut: { sprite: 'banyut', name: 'Banyut', scale: 1.4, r: 12.4, hp: 210, spd: 21, mass: 6, xp: 8, dmg: 2, ai: 'envesteix', far: 105, avis: 0.85, cd: 3.4, corre: 175, elit: true, llum: 12 },
  // El Gegant, el minicap del Cementiri (vegeu eixam-minicaps.js). balla: fins on toquen els braços (r), quants segons balla (T), com li costa de girar cap a l'heroi
  // (gira: radiants per segon) i, cada quants segons (cada), el cop que s'emporta els altres (mal, per la mida que tenen a aquella hora). rendit: els segons que es
  // queda sense alè, que és quan rep més
  gegant: { sprite: 'gegant', name: 'El Gegant', scale: 1.1, r: 12.5, hp: 1700, spd: 33, mass: 9, xp: 12, dmg: 2, ai: 'balla', far: 112, avis: 0.9, cd: 1.3, corre: 64, balla: { r: 27, T: 2.6, gira: 1.5, cada: 0.3, mal: 13 }, rendit: 1.58, elit: true, mini: true, llum: 14 },
  // Cap final de la primera nit
  campana: { sprite: 'campana', name: 'La Campana Vella', scale: 1.8, r: 23, hp: 235000, spd: 17, mass: 60, xp: 0, dmg: 2, ai: 'campana', cap: true },

  // --- El Pantà ---
  // salta: va a bots. anell: el rauc del vell toca qui és entre aquestes dues distàncies; ni qui té a tocar ni qui és lluny.
  // torn: segons que han de passar entre dos atacs d'aquesta mena, els faci qui els faci. max: quants n'hi pot haver alhora.
  gripau: { sprite: 'gripau', pista: 'El gripau s’arronsa i salta sobre teu:\nfes-te a un costat', r: 5.7, hp: 12, spd: 34, mass: 0.9, xp: 1, salta: true, ai: 'cop', far: 34, avis: 0.4, cd: 3.6, torn: 0.3, corre: 100, embat: 0.34, cansa: 0.6 },
  // Volta a prop sense acostar-se, i es llança sobre qui s'atura
  mosquit: { sprite: 'mosquit', pista: 'El mosquit es llança sobre qui s’atura:\nno et quedis quiet', r: 4.1, hp: 6, spd: 60, mass: 0.4, xp: 1, fly: true, ai: 'pica', far: 76, avis: 0.45, cd: 3, corre: 190 },
  // nuvol: el radi del núvol d'espores que porta al voltant, de petit a gros, i el que creix per segon. Cada cop que rep, s'encongeix.
  bolet: { sprite: 'bolet', pista: 'El bolet porta un núvol que fa mal:\ncada cop que li dones el fa petit', r: 5.7, hp: 44, spd: 12, mass: 2.4, xp: 3, max: 6, nuvol: [9, 18, 2] },
  // closca: la part del mal que passa mentre la té sencera. Es trenca amb un molinet ben carregat o un cop molt fort.
  cargol: { sprite: 'cargol', pista: 'La closca del cargol para els cops:\ntrenca-la amb el molinet ben carregat', nu: 'cargol_nu', r: 6.3, hp: 46, spd: 13, mass: 1.5, xp: 4, max: 5, closca: 0.3 },
  trito: { sprite: 'trito', pista: 'El tritó s’hi tira com una fletxa:\nfes-te a un costat quan s’atura', r: 5.9, hp: 24, spd: 24, mass: 1.1, xp: 3, max: 7, fang: true, ai: 'cop', far: 32, avis: 0.45, cd: 3, torn: 0.3, corre: 118, embat: 0.28, cansa: 0.8 },
  // Teixeix una teranyina allà on vas. tela: el radi. Qui la trepitja camina a poc a poc, i llavors l'aranya ve.
  aranya: { sprite: 'aranya', pista: 'La teranyina t’enganxa i l’aranya ve:\nestripa-la caminant o crema-la', r: 6.1, hp: 30, spd: 25, mass: 1, xp: 4, max: 3, ai: 'teixeix', far: 112, avis: 0.7, cd: 5.5, tela: 16 },
  gripau_vell: { sprite: 'gripau', name: 'Gripau vell', scale: 1.58, r: 12, hp: 87, spd: 23, mass: 6, xp: 8, dmg: 2, salta: true, ai: 'rauca', far: 70, avis: 1.05, cd: 3.6, anell: [30, 62], elit: true, llum: 12 },
  // La Cucafera, el minicap del Pantà. queixala: quantes vegades mossega (n), el cercle de cada una (r), el que triga a caure-hi (T), cada quant (cada), fins on li arriba el
  // coll (prop, lluny), quants segons endavant mira on anirà l'heroi (avanca) i el que triga a recollir el cap (torna)
  cucafera: { sprite: 'cucafera', name: 'La Cucafera', scale: 1.1, r: 13.5, hp: 255, spd: 31, mass: 10, xp: 12, dmg: 2, ai: 'queixala', far: 94, avis: 0.8, cd: 1.2, queixala: { n: 3, r: 15, T: 0.62, cada: 0.68, prop: 20, lluny: 88, avanca: 0.4, torna: 0.4 }, rendit: 1.5, elit: true, mini: true, llum: 14 },
  // Cap final del Pantà: no es mou
  flor: { sprite: 'flor', name: 'La Flor del Fang', scale: 1.8, r: 22, hp: 2200000, spd: 0, mass: 999, xp: 0, dmg: 2, ai: 'flor', cap: true },

  // --- La Farga ---
  caliu: { sprite: 'caliu', r: 5, hp: 9, spd: 36, mass: 0.8, xp: 1 },
  // Esclata quan mor, i també quan té l'heroi a tocar i se li acaba la metxa. L'esclat fa mal a tothom: a l'heroi i als altres.
  // esclat: el radi, el mal que fa als enemics (per la mida que tenen aquella hora de la nit), la metxa quan arriba a l'heroi
  // i la metxa quan mor.
  bomba: { sprite: 'bomba', pista: 'La bomba esclata i fa mal a tothom:\nque s’emporti els altres', r: 5.3, hp: 14, spd: 30, mass: 0.9, xp: 2, max: 7, ai: 'bomba', far: 24, esclat: [30, 20, 0.95, 0.55] },
  // fora: el dibuix amb les punxes dretes, mentre avisa i mentre s'hi tira.
  espinos: { sprite: 'espinos', fora: 'espinos_fora', pista: 'L’espinós treu les punxes i s’hi tira:\nespera que es cansi', r: 6.5, hp: 40, spd: 17, mass: 2, xp: 3, max: 8, ai: 'cop', far: 27, avis: 0.5, cd: 3.2, torn: 0.3, corre: 78, embat: 0.34, cansa: 1 },
  // Lent, i costa molt d'empènyer
  braser: { sprite: 'braser', pista: 'El braser és lent i aguanta molt:\nque no et tanqui el pas', r: 7.4, hp: 60, spd: 15, mass: 3.4, xp: 4, max: 6, ai: 'cop', far: 27, avis: 0.55, cd: 3.2, torn: 0.3, corre: 74, embat: 0.34, cansa: 1.1 },
  // Passen volant tots junts. encen: fins on encenen la metxa de les bombes que troben
  follet: { sprite: 'follet', pista: 'Els follets encenen les bombes\nper on passen: aparta-te’n', r: 4.6, hp: 8, spd: 64, mass: 0.5, xp: 1, fly: true, encen: 12 },
  // punxes: quantes en dispara al voltant, a quina velocitat i quant duren (no arriben gaire lluny). dues: en dispara una segona tanda al cap d'aquests segons, pels
  // forats de la primera
  espinos_gros: { sprite: 'espinos', fora: 'espinos_fora', name: 'Espinós gros', scale: 1.58, r: 11.5, hp: 55, spd: 19, mass: 6, xp: 8, dmg: 2, ai: 'punxes', far: 76, avis: 0.95, cd: 3.8, punxes: [12, 66, 1.25], dues: 0.5, elit: true, llum: 12 },
  // El Drac, el minicap de la Farga. traca: quantes rotllanes (n), cada quant (cada), quantes espurnes (raig) i quantes n'hi falten al forat (buit), com corren (v), quant
  // duren (life), com gira el forat de l'una a l'altra (gira) i el foc que deixa per on passa ([cada quant, radi, segons])
  drac: { sprite: 'drac', name: 'El Drac', scale: 1.1, r: 12.5, hp: 170, spd: 32, mass: 9, xp: 12, dmg: 2, ai: 'traca', far: 100, avis: 0.9, cd: 1.3, traca: { n: 5, cada: 0.5, raig: 13, buit: 3, v: 46, life: 2.3, gira: 0.7, foc: [0.42, 9, 2.4] }, rendit: 1.42, elit: true, mini: true, llum: 14 },
  // Cap final de la Farga. bombes: la part de la vida que li treu cada bomba que l'enxampa.
  // roent: la part del mal que passa mentre és roent; i, quan una bomba li esclata a tocar, els segons que es queda esquerdat
  // (sense fer res) i els que triga a tornar-se a escalfar, comptats des de l'esclat.
  forjador: { sprite: 'forjador', ell: true, name: 'El Forjador', scale: 1.8, r: 23, hp: 11500000, spd: 16, mass: 60, xp: 0, dmg: 2, ai: 'forjador', cap: true, bombes: 0.06, roent: [0.3, 2.6, 5.5] },

  // --- La Vila Buida ---
  napet: { sprite: 'napet', r: 5, hp: 9, spd: 33, mass: 0.8, xp: 1 },
  corb: { sprite: 'corb', ales: ['corb', 'corb_b', 'corb', 'corb_c'], r: 4.6, hp: 7, spd: 64, mass: 0.5, xp: 1, fly: true },
  // Envesteix de dret. Si topa amb una cosa del camp o se li acaba l'embranzida, l'olla li cau als ulls i es queda un moment perdut
  porquet: { sprite: 'porquet', cec: 'porquet_cec', pista: 'El porquet envesteix de dret:\nespera’l i fes-te a un costat', r: 6.6, hp: 34, spd: 24, mass: 1.8, xp: 3, max: 7, ai: 'envesteix', far: 88, avis: 0.7, cd: 4.4, torn: 0.8, corre: 150 },
  // xiscle: fins on el senten els seus i quants segons corren més (`rabia`: per quant es multiplica la velocitat). A l'heroi no li fa res
  mandragora: { sprite: 'mandragora', crit: 'mandragora_crida', pista: 'La mandràgora xiscla i esvera els altres:\nfes-la callar abans', r: 6, hp: 44, spd: 15, mass: 2.6, xp: 4, max: 5, ai: 'crida', far: 46, avis: 1.05, cd: 5, torn: 1.2, xiscle: [95, 4] },
  // vol: els segons que és enlaire. cau: el cercle on cau. embolic: els segons que tarda a desfer-se dels fils
  titella: { sprite: 'titella', pista: 'La titella et salta a sobre pels fils:\nfes-te a un costat i estarà embolicada', r: 5.6, hp: 26, spd: 26, mass: 1, xp: 3, max: 6, ai: 'penja', far: 52, avis: 0.45, cd: 4.2, torn: 0.6, vol: 0.8, cau: 11, embolic: 1.3 },
  // maca: quants cops seguits (n), el cercle de cada un (r), el que triga a baixar (T), com de lluny del cos (davant) i el que li costa de recuperar l'alè (cansat)
  // prou: si encerta l'heroi amb un dels cops, no fa els que li quedaven
  cavaller: { sprite: 'cavaller', prou: true, name: 'El Cavaller de la campana', scale: 1.5, r: 12, hp: 70, spd: 22, mass: 6, xp: 8, dmg: 2, ai: 'maca', far: 74, avis: 0.6, cd: 3.4, corre: 40, maca: { n: 3, r: 16, T: 0.72, davant: 12, cansat: 1.5 }, elit: true, llum: 12 },
  // El Troll, el minicap de la Vila. escombra: quants cops de garrot de costat (n), fins on arriben (r), el que avisa cada un (T), quant agafen per l'altre costat
  // (passa, en radiants), el que fan als altres (mal) i el cop de dalt a baix que els acaba (cop: el cercle i el que avisa). rendit: el garrot se li queda clavat
  troll: { sprite: 'troll', ferit: 'troll2', name: 'El Troll del Peatge', scale: 1.1, r: 13, hp: 212, spd: 34, mass: 10, xp: 12, dmg: 2, ai: 'escombra', far: 62, avis: 0.5, cd: 1.1, corre: 20, escombra: { n: 2, r: 47, T: [0.95, 0.8], passa: 0.4, mal: 14, cop: [23, 0.85] }, rendit: 1.58, elit: true, mini: true, llum: 14 },
  // Cap final de la Vila (vegeu ESPANTALL). fals: el dibuix dels altres espantaocells
  espantall: { sprite: 'espantall', prou: true, ell: true, amb: ['carbassa_bola'], name: 'L’Espantall', scale: 1.8, r: 21, hp: 2200000, spd: 18, mass: 60, xp: 0, dmg: 2, ai: 'espantall', cap: true },

  // --- La Geoda (vegeu CRISTALLS, més avall) ---
  menairo: { sprite: 'menairo', r: 5, hp: 9, spd: 34, mass: 0.8, xp: 1 },
  espia: { sprite: 'espia', ales: ['espia', 'espia_b'], r: 4.4, hp: 7, spd: 64, mass: 0.5, xp: 1, fly: true },
  // salt: el primer cop que rep se l'endú el vidre, i ell surt per l'altra banda de l'heroi, entre aquestes dues distàncies
  reflex: { sprite: 'reflex', nu: 'reflex_nu', pista: 'El reflex rep el primer cop al vidre\ni et surt per l’altra banda: gira’t', r: 5.8, hp: 22, spd: 33, mass: 1.1, xp: 3, max: 7, salt: [38, 72] },
  // sembra: quants cristalls planta al seu voltant (n), a quina distància (r) i el que triguen a créixer (T)
  sembrador: { sprite: 'sembrador', pista: 'El sembrador planta cristalls:\ntrenca’ls, que fereixen els del costat', r: 6.4, hp: 40, spd: 15, mass: 2.2, xp: 4, max: 5, ai: 'sembra', far: 116, avis: 0.8, cd: 4.6, torn: 1.1, sembra: { n: 3, r: [16, 26], T: 0.7 } },
  diapaso: { sprite: 'diapaso', pista: 'El diapasó pica fort i de prop:\nquan s’atura, fes-te enrere', r: 6.8, hp: 46, spd: 18, mass: 2.6, xp: 4, max: 6, ai: 'cop', far: 28, avis: 0.5, cd: 3, torn: 0.3, corre: 86, embat: 0.3, cansa: 0.9 },
  // cant: fins on se sent (r), amb quina força estira (v), els segons que dura (T) i els que descansa després
  goja: { sprite: 'goja', pista: 'El cant de la goja t’arrossega cap a ella:\ncamina en contra o fes-la callar', r: 5.8, hp: 38, spd: 20, mass: 1.6, xp: 4, max: 3, ai: 'canta', far: 78, avis: 0.8, cd: 5.5, torn: 3, cant: { r: 92, v: 27, T: 2.6, descans: 1.6 } },
  // guarda: la part del mal que passa mentre té el mirall alçat. ventall: quants bocins (n), en quantes tandes, com corren (v), l'angle entre l'un i l'altre (obert), quant duren
  // (life) i els segons d'una tanda a l'altra (cada). empolva: els segons que es queda empolvant-se la perruca, amb el mirall avall
  marques: { sprite: 'mirall', baix: 'mirall_baix', name: 'El Marquès del Mirall', scale: 1.5, r: 11.5, hp: 58, spd: 22, mass: 6, xp: 8, dmg: 2, ai: 'ventall', far: 104, avis: 0.8, cd: 2.4, guarda: 0.4, ventall: { n: 4, tandes: 2, v: 50, obert: 0.3, life: 2.8, cada: 0.85 }, empolva: 2.2, elit: true, llum: 12 },
  // El Talp, el minicap de la Geoda. excava: quantes vegades surt de sota terra (n), el que triga a enfonsar-se (baixa), els segons que va per sota, com a molt (va) i com corre (v),
  // el cercle on surt (r) i el que avisa (T), fins on arriba (lluny) i quants segons endavant mira (avanca), els que és fora entre un cop i l'altre (fora), el que fa als altres (mal)
  // i els cristalls que deixa al voltant (vidres). rendit: s'encalla a mig sortir
  talp: { sprite: 'talp', ferit: 'talp_ferit', clavat: 'talp_clavat', name: 'El Talp Miner', scale: 1.1, r: 13, hp: 204, spd: 31, mass: 10, xp: 12, dmg: 2, ai: 'excava', far: 104, avis: 0.8, cd: 1.3, excava: { n: 2, baixa: 0.45, va: 1.7, v: 82, r: 27, T: 1.05, lluny: 34, avanca: 0.35, fora: 0.45, mal: 14, vidres: 4 }, rendit: 1.58, elit: true, mini: true, llum: 14 },
  // Cap final de la Geoda (vegeu MIRALLERA)
  mirallera: { sprite: 'mirallera', prou: true, ell: false, name: 'La Mirallera', scale: 1.8, r: 20, hp: 2200000, spd: 20, mass: 60, xp: 0, dmg: 2, ai: 'mirallera', cap: true },

  // ---------- L'últim mapa ----------
  // L'Apagallums (vegeu FAR i eixam-far.js). fosc: el que rep de cada cop quan no li toca la claror de cap fanal
  apagallums: { sprite: 'apagallums', name: 'L’Apagallums', scale: 1.62, r: 18, hp: 66000000, spd: 20, mass: 60, xp: 0, dmg: 2, ai: 'apagallums', cap: true, fosc: 0.35 },

  // --- Els tranquils (vegeu CALMA i eixam-tranquils.js): no fan res fins que se'ls pega ---
  boc: { sprite: 'boc', name: 'El Boc de les tombes', scale: 1.45, r: 11, hp: 100, spd: 27, mass: 6, xp: 14, dmg: 2, ai: 'envesteix', far: 120, avis: 0.75, cd: 2.6, corre: 195, elit: true, tranquil: true, llum: 12 },
  tortuga: { sprite: 'tortuga', name: 'La Tortuga de molsa', scale: 1.4, r: 13, hp: 100, spd: 16, mass: 9, xp: 14, dmg: 2, ai: 'rauca', far: 76, avis: 0.95, cd: 2.4, anell: [18, 66], elit: true, tranquil: true, llum: 12 },
  salamandra: { sprite: 'salamandra', name: 'La Salamandra vella', scale: 1.45, r: 12, hp: 100, spd: 24, mass: 6, xp: 14, dmg: 2, ai: 'carbons', far: 130, avis: 0.6, cd: 1.9, vol: 0.95, brasa: [15, 3.6], elit: true, tranquil: true, jeu: true, llum: 12 },
  mulassa: { sprite: 'mulassa', name: 'La Mulassa', scale: 1.42, r: 12, hp: 100, spd: 30, mass: 7, xp: 14, dmg: 2, ai: 'envesteix', far: 96, avis: 0.6, cd: 1.7, corre: 165, elit: true, tranquil: true, llum: 12 },
  escarabat: { sprite: 'escarabat', name: 'L’Escarabat de quars', scale: 1.5, r: 12, hp: 100, spd: 20, mass: 8, xp: 14, dmg: 2, ai: 'punxes', far: 90, avis: 0.8, cd: 2.6, punxes: [12, 62, 1.4], dues: 0.5, elit: true, tranquil: true, llum: 12 },

  // --- El que passa a mitja nit (vegeu FETS) ---
  // La garsa no ataca: vola al voltant amb el que ha robat, es posa a terra una estona i, si no la fan caure, se'n va.
  // manso: no fa mal en tocar. boti: el que deixa anar en caure. vol i posa: segons volant i segons a terra.
  // enlaire: la part del mal que rep mentre vola. espanta: la part de la vida que es deixa treure cada cop que es posa.
  garsa: { sprite: 'garsa', pista: 'La garsa només es deixa tocar a terra:\na la tercera, deixa anar el que porta', name: 'Garsa', r: 5.5, hp: 46, spd: 74, mass: 1.4, xp: 6, fly: true, ai: 'garsa', manso: true, boti: true, vol: 3, posa: 2.1, lluny: 76, enlaire: 0.2, espanta: 0.4, llum: 3 },
};

// Els minicaps (vegeu eixam-minicaps.js). No han de ser una paret de vida: el que costa és com ataquen. El primer ataca com diu FOES i cada un que ve després en sap una
// mica més (`rang`: quants n'han vingut abans en aquest mapa, i un més per cada grau de dificultat i per cada mapa del viatge).
// cadena: quants atacs més encadena abans de quedar-se rendit, segons el rang. seguit: la part de l'avís que fa entre l'un i l'altre. pas: el que corre de més per cada rang.
// rendit: per quant es multiplica el que rep mentre està rendit: és el moment de pegar-li. cansa: des de quants segons de combat, i cada quants, rep una vegada més de
// mal: així cap no es fa etern, porti el que porti l'heroi.
// crida: a mitja vida, brama (T segons) i fa sortir els seus al voltant de l'heroi: n: quants, els que s'hi sumen per rang i el màxim; r: a quina distància; obert: el
// tros del rotllo que queda obert, en radiants, per sortir-ne
export const MINICAP = {
  cadena: [0, 1, 1, 2], seguit: 0.6, pas: 0.05, rendit: 2, cansa: [8, 7],
  crida: { T: 0.9, n: [9, 2, 17], r: 66, obert: 1.6 },
};

// De què són els esclats que s'emporten cada cap final i cada minicap quan cauen, i el color del que en salta
export const TOMBA = {
  campana: ['esclat', '#a98a4e'], flor: ['llot', '#5d7a38'], forjador: ['esclat', '#6c7078'], espantall: ['esclat', '#c99a45'], apagallums: ['vapor', '#39426e'],
  gegant: ['esclat', '#a8323e'], cucafera: ['llot', '#5f8a6a'], drac: ['esclat', '#d9703a'], troll: ['esclat', '#8f8b96'], mirallera: ['esclat', '#c9a6ff'], talp: ['esclat', '#6d6472'],
};

// Els mapes. Cada un té el seu lloc (vegeu LLOCS a eixam-camp.js), els seus enemics i el seu cap final. Com de dur és cada un depèn de quan s'hi arriba
// (vegeu VIATGE); aquí només hi ha el que li és propi. dur: per quant es multiplica la vida dels enemics. durcap: i la del cap final.
// primers: els que ja hi ha en començar. esbart: els que arriben de cop, tots junts. elits: els enemics forts, el de sempre i el minicap. cap: el cap final. el: com se'n diu, amb l'article. tresor: el que deixa en caure. a: com es diu que s'hi va.
// etapes: a mesura que corre el rellotge (l'última, amb el cap final i després); mix: quins enemics surten i amb quin pes; esbart: cada quant arriben els de cop.
export const NITS = {
  cementiri: {
    name: 'El Cementiri', desc: 'Rates, ossos i ratpenats entre les tombes.',
    final: 'La Campana Vella ha callat.', ve: 'Sents una campana…', el: 'la Campana Vella', tresor: 'El tresor de la Campana Vella', a: 'cap al Cementiri',
    musica: 'cementiri', dur: 1, durcap: 1, primers: 'rata', esbart: 'ratpenat', elits: ['banyut', 'gegant'], cap: 'campana',
    etapes: [
      { mix: { rata: 1 } },
      { mix: { rata: 6, calavera: 1 }, esbart: 1 },
      { mix: { rata: 6, calavera: 2, llot: 1 }, esbart: 1 },
      { mix: { rata: 6, calavera: 2, llot: 2, taut: 1 }, esbart: 1 },
      { mix: { rata: 6, calavera: 2, llot: 2, taut: 1, guardia: 1 }, esbart: 1.3 },
      { mix: { rata: 6, calavera: 3, llot: 2, taut: 1, guardia: 1, enterramorts: 1 }, esbart: 1.5 },
      { mix: { rata: 7, calavera: 2, llot: 1, enterramorts: 1 }, esbart: 1 },
    ],
  },
  panta: {
    name: 'El Pantà', desc: 'Gripaus que et salten a sobre, mosquits i un terra que t’enganxa.',
    final: 'La Flor del Fang s’ha pansit.', ve: 'El fang bull sota els teus peus…', el: 'la Flor del Fang', tresor: 'El tresor de la Flor del Fang', a: 'cap al Pantà',
    musica: 'pantà', dur: 1, durcap: 1, primers: 'gripau', esbart: 'mosquit', elits: ['gripau_vell', 'cucafera'], cap: 'flor',
    etapes: [
      { mix: { gripau: 1 } },
      { mix: { gripau: 6, mosquit: 2 }, esbart: 1 },
      { mix: { gripau: 6, mosquit: 2, bolet: 1 }, esbart: 1 },
      { mix: { gripau: 6, mosquit: 2, bolet: 1, trito: 1, cargol: 1 }, esbart: 1 },
      { mix: { gripau: 6, mosquit: 2, bolet: 1, trito: 1.5, cargol: 1, aranya: 1 }, esbart: 1.3 },
      { mix: { gripau: 6, mosquit: 3, bolet: 1.2, trito: 2, cargol: 1.5, aranya: 1.5 }, esbart: 1.5 },
      { mix: { gripau: 7, mosquit: 2 }, esbart: 1 },
    ],
  },
  farga: {
    name: 'La Farga', desc: 'Bombes que s’ho emporten tot, follets i punxes.',
    final: 'El Forjador ha deixat caure el martell.', ve: 'Sents cops de martell…', el: 'el Forjador', tresor: 'El tresor del Forjador', a: 'cap a la Farga',
    musica: 'brasa', dur: 1, durcap: 1, primers: 'caliu', esbart: 'follet', elits: ['espinos_gros', 'drac'], cap: 'forjador',
    etapes: [
      { mix: { caliu: 1 } },
      { mix: { caliu: 6, bomba: 1 }, esbart: 1 },
      { mix: { caliu: 6, bomba: 1.2, espinos: 1 }, esbart: 1 },
      { mix: { caliu: 6, bomba: 1.4, espinos: 1, braser: 0.8 }, esbart: 1 },
      { mix: { caliu: 6, bomba: 1.6, espinos: 1.6, braser: 1.2 }, esbart: 1.3 },
      { mix: { caliu: 6, bomba: 2, espinos: 2.2, braser: 1.6 }, esbart: 1.5 },
      { mix: { caliu: 1 }, esbart: 1 }, // amb el Forjador, les úniques bombes són les seves
    ],
  },
  vila: {
    name: 'La Vila Buida', desc: 'La festa parada i ningú als carrers: naps, titelles i corbs.',
    final: 'L’Espantall ha caigut del pal.', ve: 'Els corbs callen de cop…', el: 'l’Espantall', tresor: 'El tresor de l’Espantall', a: 'cap a la Vila Buida',
    musica: 'vila', dur: 1, durcap: 1, primers: 'napet', esbart: 'corb', elits: ['cavaller', 'troll'], cap: 'espantall',
    etapes: [
      { mix: { napet: 1 } },
      { mix: { napet: 6, porquet: 1 }, esbart: 1 },
      { mix: { napet: 6, porquet: 1.2, titella: 1 }, esbart: 1 },
      { mix: { napet: 6, porquet: 1.2, titella: 1.2, mandragora: 0.8 }, esbart: 1 },
      { mix: { napet: 6, porquet: 1.5, titella: 1.6, mandragora: 1 }, esbart: 1.3 },
      { mix: { napet: 6, porquet: 2, titella: 2, mandragora: 1.4 }, esbart: 1.5 },
      { mix: { napet: 7, porquet: 1 }, esbart: 1 },
    ],
  },
  geoda: {
    name: 'La Geoda', desc: 'Cristalls que tornen a créixer: trenca’ls i s’ho enduen tot.',
    final: 'La Mirallera s’ha fet miques.', ve: 'S’entelen tots els miralls…', el: 'la Mirallera', tresor: 'El tresor de la Mirallera', a: 'cap a la Geoda',
    musica: 'geoda', dur: 1, durcap: 1, primers: 'menairo', esbart: 'espia', elits: ['marques', 'talp'], cap: 'mirallera',
    etapes: [
      { mix: { menairo: 1 } },
      { mix: { menairo: 6, reflex: 1 }, esbart: 1 },
      { mix: { menairo: 6, reflex: 1.2, sembrador: 0.8 }, esbart: 1 },
      { mix: { menairo: 6, reflex: 1.2, sembrador: 1, diapaso: 0.8 }, esbart: 1 },
      { mix: { menairo: 6, reflex: 1.5, sembrador: 1.2, diapaso: 1, goja: 0.7 }, esbart: 1.3 },
      { mix: { menairo: 6, reflex: 2, sembrador: 1.6, diapaso: 1.3, goja: 0.9 }, esbart: 1.5 },
      { mix: { menairo: 7, reflex: 1 }, esbart: 1 },
    ],
  },
  // La masmorra dels safirs: no és cap mapa del viatge, i no té cap final (vegeu SALA)
  masmorra: {
    name: 'La masmorra dels safirs', desc: 'Tres minuts a les fosques.', inici: 'Tens tres minuts. Els fanals blaus són els que en donen més.',
    musica: 'far', dur: 1, durcap: 1, primers: 'rata', esbart: 'ratpenat', elits: [], cap: null,
    etapes: [
      { mix: { rata: 1 } },
      { mix: { rata: 6, calavera: 1 }, esbart: 1 },
      { mix: { rata: 6, calavera: 2, llot: 1 }, esbart: 1 },
      { mix: { rata: 6, calavera: 3, llot: 1, guardia: 1 }, esbart: 1 },
      { mix: { rata: 5, calavera: 3, llot: 1, guardia: 1.5 }, esbart: 1.3 },
      { mix: { rata: 5, calavera: 4, guardia: 2 }, esbart: 1.5 },
      { mix: { rata: 5, calavera: 4, guardia: 2 }, esbart: 1.5 },
    ],
  },
  // L'Arena: tampoc no és cap mapa. Hi surten els de tots els altres, i per això no en té cap de seu (vegeu SORRA i `mescla` a eixam-arena.js)
  arena: {
    name: 'L’Arena', desc: 'Aguanta tant com puguis.', inici: 'Aguanta tant com puguis',
    musica: 'cripta', dur: 1, durcap: 1, primers: 'rata', esbart: 'ratpenat', elits: [], cap: null, etapes: [{ mix: { rata: 1 } }],
  },
  // sol: aquí no hi ha eixam, ni rellotge, ni cofres, ni portal: només el cap final (vegeu FAR)
  far: {
    name: 'El Far Apagat', desc: 'Només hi ha l’Apagallums. A les fosques gairebé no rep mal: porta’l a la llum.', sol: true,
    inici: 'Dalt de tot hi ha algú', final: 'El far torna a cremar.', ve: 'S’apaga una llum…', el: 'l’Apagallums', a: 'cap al far',
    musica: 'far', dur: 1, durcap: 1, cap: 'apagallums', etapes: [],
  },
};

// ---------- La Campana Vella ----------

// El primer cap final. Tot el que fa es veu venir, i equivocar-se costa un sol cop (vegeu `serie` a eixam.js). De cada parella de números, el primer és d'abans
// de mitja vida i el segon, de després. plans: el que fa, per ordre.
// salta: avisa on caurà (avis), i al principi encara segueix l'heroi (segueix); vola, i es queda clavada a terra (clavada): és el moment de picar-la.
//   A la segona meitat, quan cau, també fa un anell.
// toca: marca dos passadissos (avis) i després fa n anells, un cada tants segons, tots amb els passadissos al mateix lloc. tandes: quants cops ho fa; de l'una a l'altra,
//   els passadissos giren (gira).
// ona: els anells: com corren, fins on arriben i mitja amplada de cada passadís. creu: cinc cercles, el d'on és l'heroi i un a cada banda; aspa: a la segona
//   meitat, segons que triga a caure l'altra creu, de gairell. crida: quants esbarts, i de quants. descans: segons fins al següent.
export const CAMPANA = {
  plans: [['salta', 'toca', 'salta', 'crida', 'salta', 'creu'], ['fona', 'salta', 'creu', 'toca', 'salta', 'fona', 'crida', 'creu', 'toca']],
  salta: { avis: [1.2, 1.1], segueix: [0.5, 0.45], vol: 0.45, r: 34, clavada: [1.7, 1.35] },
  toca: { avis: [1.2, 1.1], n: [3, 2], cada: 0.8, tandes: [1, 2], gira: 1.05, descans: [1.7, 1.3] },
  ona: { v: 62, max: 175, buit: 0.62 },
  creu: { r: 17, lluny: 34, T: 1.15, aspa: 0.8, descans: [1.8, 1.7] },
  crida: { n: [1, 2], de: 9, descans: [1.8, 1.4] },
};

// L'Espantall, el cap final de la Vila Buida. A cada parella, el segon valor és per a quan ja s'ha encès (a mitja vida).
// plans: l'ordre dels atacs. avis: el que avisa abans de cridar els corbs o de fer rodolar les carbasses.
// forca: n, quantes embranzides seguides; T, el que avisa cada una; vol, el que triga a fer-la; el passadís són `trams` cercles de radi r, cada `pas`; clavada: els
//   segons que es queda clavat al final. foc: segons que crema on cau.
// corbs: una filera de n corbs, cada `sep`, amb un forat de `buit`, que va a v; lluny: a quina distància de l'heroi queda el forat. segona: segons fins a l'altra filera.
// carbasses: n, quantes; v, com rodolen; obert, l'angle entre l'una i l'altra; vida, els segons que rodolen (mínim i màxim); r i T, el cercle on peten i el que avisen.
// amaga: n, quants espantaocells; r, a quina distància surten; T, els segons per trobar-lo; surt, el que triguen a sortir; prop, com s'hi ha d'acostar;
//   enxampat, els segons que cau si se'l troba; fals i trampa, el que passa si s'acosta a un dels altres (i els corbs que en surten).
export const ESPANTALL = {
  plans: [['forca', 'corbs', 'carbasses', 'forca', 'amaga'], ['baldufa', 'corbs', 'forca', 'amaga', 'baldufa', 'carbasses', 'forca', 'corbs', 'amaga']],
  avis: [0.9, 0.75],
  forca: { n: [2, 3], T: [0.95, 0.8], vol: 0.3, r: 14, pas: 19, trams: 5, clavada: [2, 1.7], foc: 3 },
  corbs: { n: 17, sep: 15, buit: 4, v: 62, lluny: [26, 62], segona: 1.1, descans: [2.6, 2.4] },
  carbasses: { n: [3, 5], v: 50, obert: [0.5, 0.42], vida: [0.8, 2.4], r: 25, T: 0.9, foc: 3.5, descans: [2.4, 2] },
  amaga: { n: [4, 5], r: 72, T: [4, 3.6], surt: 0.8, prop: 35, enxampat: 3, fals: 20, trampa: { r: 24, T: 0.75 }, corbs: 3, descans: [1.8, 1.5] },
};

// Com entra cada cap final. T: segons que dura; mentrestant ningú no li pot fer res, i els que l'acompanyen no vénen fins que ha acabat. cop: quan en falten tants,
// el moment fort: la Campana cau, la Flor es bada, el Forjador s'encén, l'Espantall obre els ulls, la Mirallera surt del mirall i l'Apagallums cau a sobre de la torre
// (vegeu eixam-caps.js i eixam-far.js).
export const ENTRADA = {
  campana: { T: 3.4, cop: 0.9 },
  flor: { T: 3.2, cop: 0.95 },
  forjador: { T: 3.8, cop: 1 },
  espantall: { T: 3.4, cop: 1 },
  mirallera: { T: 2.2, cop: 0.72 },
  apagallums: { T: 3.4, cop: 1 },
};
// I com canvien tots a mitja vida. T: el que dura el canvi, sense que se'ls pugui fer res; cop: quan en falten tants, l'esclat; fora: fins on n'aparta l'heroi
export const CANVI = { T: 1.9, cop: 0.5, fora: 46 };
// L'atac que cada un només fa a la segona meitat.
// FONA, el batall de la Campana. avis; l: la llargada de la cadena; r: el crani; gir: radians per segon; voltes; lluny: fins on el llança; r2 i T: on cau i el que avisa;
//   vol: el que triga a arribar-hi; clavada: segons que el tiba, i rep de valent.
// PETALS, els de la Flor. n: quants; lluny: fins on arriben; T: anar i tornar; gir: radians per segon; descans.
// COLADA, els rius de ferro del Forjador. rius: quants, i l'angle entre l'un i l'altre (obert); trams de radi r, cada `pas`, que surten cada `cada` segons; volta i torta:
//   com serpentegen; crema: segons que cremen.
// BALDUFA, l'espiral de l'Espantall. dura: el que triga a fer-la; r0: radi del començament, mínim i màxim; final: el del final; voltes; r: fins on toca; foc: el que hi
//   deixa; marejat: segons que cau, i rep més.
export const FONA = { avis: 1, l: 62, r: 11, gir: 4.1, voltes: 1.3, lluny: 96, r2: 24, T: 0.8, vol: 0.28, clavada: 2 };
export const PETALS = { avis: 1, n: 10, r: 4.6, lluny: 118, T: 3.8, gir: 0.62, descans: 3.6 };
export const COLADA = { avis: 1.05, rius: 3, obert: 0.72, trams: 9, pas: 14, r: 10, cada: 0.17, T: 0.7, volta: 0.9, torta: 11, crema: 4.2, refreda: 0.8, descans: 2.3 };
export const BALDUFA = { avis: 1.2, dura: 3.1, r0: [50, 64], final: 12, voltes: 2, r: 12, foc: { r: 9, crema: 1.9, cada: 0.15 }, marejat: 2.4 };

// Els cristalls de la Geoda (vegeu eixam-geoda.js). cada: segons fins que en brota un altre; lluny: a quina distància de l'heroi; max: quants n'hi pot haver; creix i life: el
// que triguen a créixer i el que duren. toca: com s'hi ha d'acostar per trencar-los; r i mal: fins on arriba el vidre i el que fa als enemics; cadena: els cristalls que hi ha
// tan a prop també peten, al cap de tants segons. cap: la part de la vida que treu a la Mirallera. llum: un de cada tants deixa anar una cuca, i el que val.
// veta: quants cristalls d'or (n), cada quants segons surt el següent, a quina distància, com serpenteja i els segons que duren.
export const CRISTALLS = {
  cada: 2, lluny: [38, 105], max: 28, creix: 0.9, life: 26, toca: 10.5, r: 28, mal: 11, cadena: [30, 0.09], cap: 0.004, llum: [3, 2],
  veta: { n: 11, cada: 0.34, pas: 23, serp: 15, life: 11 },
};

// La Mirallera, el cap final de la Geoda. De cada parella, el segon valor és per a quan ja s'ha esquerdat (a mitja vida).
// corona: files de cristalls (bracos) que surten d'ella, un cercle de radi r cada `pas` fins a `lluny`; cada: el que triga cada un més que l'anterior; tandes: quantes corones, i
//   segona: els segons de l'una a l'altra, que surt pels forats; torta: com es cargolen.
// pluja: vidre que cau en caselles alternades, com les d'un tauler: sep i r, la mida; tandes: cada `segona` segons cau l'altra meitat; mida: caselles a cada banda.
// reflexos: quantes còpies de l'heroi, a quants segons d'ell (retard), i entre elles (sep), els que duren, els que triguen a formar-se i com piquen de lluny.
// passa: quants miralls (n), a quina distància; alca: el que triguen a sortir; surt: quants cops en surt; T: el que avisa cada un, dins d'un `cercle`; fora: el que s'està fora;
//   toca: com s'hi ha d'acostar per trencar-los; cau: els segons que cau si li trenquen el seu; clavada: els que descansa quan acaba; bocins: el vidre que llança en sortir.
export const MIRALLERA = {
  plans: [['corona', 'passa', 'pluja', 'reflexos', 'corona', 'passa'], ['pluja', 'reflexos', 'passa', 'corona', 'pluja', 'passa', 'reflexos', 'corona']],
  avis: [0.85, 0.7],
  corona: { bracos: 6, r: 8.5, pas: 16, lluny: 132, T: 0.8, cada: 0.055, segona: 0.95, tandes: [2, 3], torta: [0, 0.075], descans: [2.7, 3.1] },
  pluja: { sep: 34, r: 15.5, T: 1.05, segona: 0.95, tandes: [2, 3], mida: [3, 4], descans: [2.9, 3.5] },
  reflexos: { n: [1, 3], retard: 1.15, sep: 0.55, dura: 7, forma: 1, r: 6, descans: [1.2, 1] },
  passa: { n: [4, 5], r: 72, alca: 0.9, surt: [2, 3], T: [1.05, 0.9], cercle: 25, fora: [0.85, 0.7], toca: 11, cau: 3, clavada: [2.2, 1.9], bocins: { n: [5, 7], obert: 0.36, v: 56, life: 2.6 } },
};

// ---------- El viatge ----------

// Una partida és un viatge de PASSOS mapes, d'un en un, amb el mateix heroi i tot el que ha anat guanyant. A cada mapa corre un rellotge: quan
// s'acaba ve el cap final i, quan cau, s'obren dos portals i se'n tria un. S'hi pot entrar de seguida o quedar-se a farmejar: l'eixam no para de
// créixer, i els punts tampoc.
// dura: segons de rellotge. avisos: quan en queden tants, s'avisa. ve: segons des que s'acaba fins que surt el cap.
// corba: el ritme del mapa. En cada moment del rellotge, quina part ha arribat ja del que ha de créixer (la gent, i com de dura és). Comença tranquil i puja a
//   poc a poc; quan falten `desperta` segons, l'eixam es desperta: n'arriben `brot` de cop i, d'aquí al cap, molts més.
// cap: el combat amb el cap final és cosa seva. retira: quan falten tants segons, l'eixam toca el dos, els de més lluny primer, fins que no queda ningú.
//   espera: el que se'ls espera, com a molt, si encara se'n veu algun. amb: quants en surten amb ell. sols: els segons que l'heroi el té gairebé per a ell
//   sol, amb `pocs` enemics alhora com a molt. torna: els que l'eixam triga, des de llavors, a tornar a ser el de sempre (`amb`, la part de la gent).
//   cansa: com més dura el combat, més mal li fa tot: des del segon tal, el mal de sempre més una vegada cada tants segons (vegeu `cansat`).
// gent: quanta n'hi ha (vegeu `pressure` a eixam.js): amb quanta s'arriba a cada mapa, la que hi suma el rellotge del principi al final i la que hi suma
//   cada segon de més. vida: el mateix, de com són de durs (`duresa`). lent: com compten els segons de més mentre el cap encara és viu.
// xp: per quant val més la llum de les cuques a cada mapa: els nivells costen cada cop més, i així se'n continua pujant de pressa.
// amb: la part de la gent que hi ha mentre hi és el cap final. cors: els que deixa quan cau. cop: mig cors de més
//   que treu cada cop a cada mapa. avis: com es diu en arribar-hi.
// forts: a quin segon del rellotge arriben els enemics forts de cada mapa i quins (dia): 0, el de sempre; 1, el minicap (vegeu `elits` a NITS). Amb el portal obert
//   en venen dos cada tants segons (cada), cada cop més seguits, fins a un mínim (min).
// portal: sep: quan n'hi ha dos, la meitat del que hi ha de l'un a l'altre; r: on s'hi entra; obre: el que triga a obrir-se; entra: segons que s'hi ha d'estar; passa: el que dura l'entrada; lluny: a quina distància
//   s'alça, [mínim, el que pot variar]; mossega: qui s'hi queda massa ho paga: al cap de tants segons cada cop treu mig cor més, i mig més cada
//   tants. cura: la part de la vida que falta que es recupera en passar-lo.
// llum: per quant es multiplica, a cada mapa, el que costa encendre un fanal (LLUM).
// punts: els que dona un enemic, un de fort, un cap final i un fanal; al mapa n valen n vegades més. cada: segons de farmejar fins que tot en val
//   mig cop més (vegeu `mult`).
// graus: per quant es multiplica, a cada mapa del viatge i a cada grau, la vida dels enemics (a més de la de GRAUS; vegeu vidaGrau), perquè cada grau sigui un
//   pas semblant. capgraus: el mateix per al cap final, que el combat no s'allargui massa. vidacap: la vida del cap final de cada mapa.
// Sempre es comença al Cementiri i s'acaba dalt del far. Entremig, els mapes que es van triant de MITJOS, sense repetir-ne cap.
export const PRIMER = 'cementiri';
export const DARRER = 'far';
export const MITJOS = ['panta', 'farga', 'vila', 'geoda'];
export const MAPES = [PRIMER, ...MITJOS, DARRER];
export const PASSOS = 4;
// El camí de sempre: el que es fa si no es diu res més
export const RUTA = ['cementiri', 'panta', 'farga', 'far'];
// Un camí que acabi al mapa `nit`, sent el que fa n (si no es diu, on hi és al de sempre)
export function rutaFins(nit, n = Math.max(+(nit !== PRIMER), RUTA.indexOf(nit))) {
  if (nit === PRIMER || nit === DARRER) return RUTA.slice(0, RUTA.indexOf(nit) + 1);
  const L = RUTA.slice(1, -1).filter((id) => id !== nit);
  return [PRIMER, ...L.slice(0, Math.max(0, Math.min(n, PASSOS - 2) - 1)), nit];
}
// El que dona cada portal, a més de portar a un altre mapa. Es veu abans d'entrar-hi i es rep en arribar (vegeu `regala` a eixam.js).
// n: quants. A triar-ne un entre dos portals, mai no donen el mateix; l'últim, cap al far, no en porta cap.
export const REGALS = {
  nivells: { icon: 'nav_millores', name: 'Pujades de nivell', diu: '{n} pujades de nivell de cop', n: 3 },
  tresor: { icon: 'tresor', name: 'Un cofre de cap final', diu: 'Un cofre com el del cap final', n: 1 },
  vida: { icon: 'heart', name: 'Vida', diu: '{n} cors més, i tota la vida', n: 2 },
  ulti: { icon: 'ulti', name: 'Una ulti', diu: 'Una ulti per triar', n: 1 },
  or: { icon: 'coin', name: 'Or', diu: 'Or per obrir {n} cofres', n: 4 },
};
// Les ajudes que surten escrites la primera vegada, a part de les dels enemics (`pista`, a FOES): les que no siguin aquí no es recorden en tancar el joc
export const PISTES = ['ulti', 'cofre', 'portal', 'indret', 'esclat', 'temps', 'furia', 'far_atura', 'far_mantell', 'far_encen', 'far_fosc', 'vidre'];

// Els granats que es troben jugant (vegeu eixam-granats.js). primer i cada: quan surt el primer i cada quants segons en surt un altre, [mínim, màxim]; lluny: a quina
// distància de l'heroi; alhora: quants n'hi pot haver per terra dels que surten sols; perd: a partir de quina distància es perd; agafa: de com a prop se n'ha de passar.
// fort, mini i tranquil: les possibilitats que té de deixar-ne un cada enemic fort, cada minicap i cada tranquil. tope: els que dona un mapa de nou minuts, com a
// molt; cap: els del cap final, a part
export const GRANATS = { primer: [8, 15], cada: [9, 16], lluny: [80, 145], alhora: 6, perd: 460, agafa: 13, fort: 0.2, mini: 1, tranquil: 1, tope: 36, cap: 4 };

export const VIATGE = {
  dura: 300, avisos: [60, 10], ve: 2.4, desperta: 78, brot: 22,
  cap: { retira: 12, espera: 4, amb: 6, sols: 30, pocs: 7, torna: 30, cansa: [45, 45] },
  corba: {
    gent: [[0, 0.01], [0.08, 0.05], [0.25, 0.14], [0.5, 0.24], [0.7, 0.36], [0.78, 0.58], [0.88, 0.84], [0.95, 1], [1, 1]],
    llum: [[0, 0.8], [0.25, 0.65], [0.5, 0.85], [0.78, 1], [1, 1]],
    vida: [[0, 0], [0.3, 0.18], [0.6, 0.47], [0.85, 0.9], [1, 1]],
  },
  gent: { mapa: [0, 3.3, 5.3, 12.5], rellotge: [8.5, 8.2, 8.2, 0], segon: 1 / 18 },
  vida: { mapa: [0, 16.5, 44, 47], rellotge: [9.6, 14.2, 24, 0], segon: 1 / 13 },
  xp: [1.4, 2.2, 3.1, 1],
  fort: { elit: 1.9, mini: 0.76, calma: 4 }, // per quant es multiplica, aquí, la vida dels enemics forts, dels minicaps i dels tranquils (aquests, respecte del fort del mapa)
  forts: {
    dia: [
      [[120, 0], [144, 1], [170, 0], [204, 1], [228, 0], [258, 1, 0]],
      [[120, 0], [146, 1], [168, 0], [189, 0], [211, 1, 0], [234, 0], [258, 1, 0]],
      [[120, 0], [146, 1], [168, 0], [189, 0], [211, 1, 0], [234, 0], [258, 1, 0]],
      [],
    ],
    cada: 50, min: 14,
  },
  graus: [[1, 1.3, 1.2, 1], [1, 1.9, 1.55, 2.2], [1, 2.5, 2.6, 5.6], [1, 1, 1, 1]],
  capgraus: [[1, 1, 1, 1], [1, 1, 1, 1.1], [1, 1.1, 1.35, 2], [1, 1.05, 1.2, 1.55]], vidacap: [270000, 3000000, 15500000, 75000000],
  avis: [null, 'Aquí cada cop treu mig cor més', 'Aquí cada cop treu un cor més', 'L’últim combat. D’aquí no se’n surt per cap portal'],
  amb: 0.35, cors: 3, cop: [1.25, 2.25, 3.25, 6.25], lent: 0.35, cura: [0.5, 0.5, 0.5, 1], llum: [1, 1.8, 2.6, 1],
  portal: { sep: 47, r: 13, obre: 1.6, entra: 0.7, passa: 1.1, lluny: [74, 20], mossega: [120, 60] },
  punts: { mort: 1, fort: 25, cap: 500, fanal: 50, cada: 20 },
};

// Una partida d'un sol mapa, que és el de cada dia: es tria el lloc i com de dur ha de ser, i es guanya vencent-ne el cap final. El que no hi ha aquí és
// com al viatge (vegeu VIATGE). Dura gairebé el doble que un mapa del viatge, i pel camí creix el que allà creix en dos.
// fins: on s'arriba, comptat en mapes del viatge (vegeu `lluny`): el mal, la llum i el que costen els fanals van d'un número a l'altre de les llistes de VIATGE
// or: per quant es multiplica el que val un cofre. fort: la vida dels enemics forts, dels minicaps i dels tranquils, al principi i al final (cada mapa té els seus, i al viatge
//   surten en hores diferents). entre: des de quan i fins quan passa d'una a l'altra. minigraus i minimapa: el que es corregeix la dels minicaps a cada grau i a cada mapa,
//   perquè un combat contra un d'ells duri semblant a tot arreu (mesurat amb tools/quiet.mjs). fi: el que es veu un cop vençut el cap
// dur i durcap: el que es corregeix a cada mapa perquè tots siguin igual de difícils, la vida dels enemics i la del cap final (mesurat amb tools/eixam.mjs, UN=si).
// ordre: com es passa de fàcil a difícil: per a cada mapa i cada grau, [per quant es multiplica la vida de tots, cap final inclòs; els mitjos cors de menys per cop que
//   al viatge]. Mesurat amb tools/corba.mjs, amb el que es porta de debò quan s'hi arriba, perquè cap pas no sigui un salt. A l'Abisme, de nivell en nivell, tots els
//   mapes es van igualant: al fons de tot ja no es descompta res.
// capcop: el que treu de més cada cop mentre hi ha el cap.
// onades: en quina part del rellotge comença a sortir cada colla nova d'enemics (les `etapes` de NITS). La primera dura poc: més d'un minut amb una sola mena avorreix.
// corba.llum: el que dona cada enemic petit, en llum i en or, respecte del de sempre. Al principi en venen molts i cada un dona menys: així hi ha més feina, però no es puja més de pressa.
export const UN = {
  dura: 540, avisos: [180, 60, 10], desperta: 88, brot: 22, fins: 0.8, or: 1,
  corba: {
    gent: [[0, 0.03], [0.05, 0.08], [0.11, 0.18], [0.19, 0.3], [0.3, 0.42], [0.5, 0.57], [0.65, 0.65], [0.83, 0.73], [0.9, 0.86], [0.96, 1], [1, 1]],
    llum: [[0, 0.7], [0.11, 0.55], [0.3, 0.7], [0.5, 1], [1, 1]],
    vida: [[0, 0], [0.18, 0.08], [0.36, 0.22], [0.55, 0.42], [0.75, 0.68], [1, 1]],
  },
  onades: [0.07, 0.17, 0.33, 0.5, 0.67], gent: 11, vida: 24.5, segon: { gent: 1 / 18, vida: 1 / 13 },
  forts: [[122, 0], [156, 1], [184, 0], [212, 0], [244, 1], [280, 0], [332, 1, 0], [364, 0], [394, 0], [420, 1, 0], [456, 0], [500, 1, 0]], cada: 34,
  fort: { elit: [720, 190], mini: [3900, 344], calma: [6000, 520], entre: [0.35, 0.8], minigraus: [1, 0.7, 0.65, 0.65], minimapa: { vila: 0.62, geoda: 0.8 } },
  vidacap: 1200000,
  durcap: { cementiri: 0.75, panta: 1.15, farga: 1.4, vila: 0.8, geoda: 0.75 }, capcop: 1.5,
  dur: { cementiri: 1, panta: 0.74, farga: 0.7, vila: 0.9, geoda: 0.78 },
  ordre: {
    cementiri: [[0.1, 0.5], [0.175, 2.3], [0.28, 3.5], [0.225, 4.7]],
    panta: [[0.23, 0.3], [0.4, 2.3], [0.46, 3.4], [0.6, 4.1]],
    farga: [[0.98, 0], [0.87, 2.3], [0.69, 3.4], [0.84, 4.1]],
    vila: [[1.18, 0], [0.97, 2.3], [0.78, 3.1], [1.03, 3.5]],
    geoda: [[1.27, 0], [1.04, 1.6], [0.86, 2.8], [1.05, 3.5]],
  },
  fi: 3.4,
};
// El valor en un punt d'una corba feta de trams rectes: [[on, quant], …]
export function corba(C, x) {
  let i = 1;
  while (i < C.length - 1 && C[i][0] < x) i++;
  const [[a, u], [b, v]] = [C[i - 1], C[i]];
  return u + (v - u) * Math.max(0, Math.min(1, (x - a) / (b - a)));
}
// L'Arena (vegeu eixam-arena.js): el clos i el que hi creix. r: el radi. reixes: quantes n'hi ha; prop: per les que té més a la vora, no en surten.
// tongada: segons que cada família surt sola. dura: segons fins que hi ha tants enemics com al final d'un mapa. gent i vida: com UN, minut a minut; mes: el
// que hi suma cada minut passat l'últim punt (la vida, per quant es multiplica; el cop, en mitjos cors), i pressa: com més petit, més s'acceleren;
// ferm i corren: el que costa d'empènyer-los i com corren de més, amb el màxim. fort: la vida dels forts i dels minicaps (com UN.fort).
// forts: quan ve el primer i cada quants segons; menys: els que es descompten per minut, fins a `min`; mini: cada quants ve un minicap; dos: a partir de quin minut venen de dos en dos.
// cofre i gerra: quan cau el primer, cada quants segons i quants n'hi pot haver. nivell: el dels herois, tots iguals. grau i millora: els de la peça d'equip.
export const SORRA = {
  nit: 'arena', r: 330, reixes: 8, prop: 90, tongada: 75, dura: 560,
  gent: [[0, 0.6], [1.5, 1.3], [3, 2.4], [5, 4.3], [7.5, 6.8], [10, 10]],
  vida: [[0, 0], [1.5, 0.6], [3, 1.7], [5, 4.2], [7.5, 8.6], [10, 14]],
  mes: { gent: 0.9, vida: 1.26, cop: 0.8, pressa: 7, ferm: 0.12, corren: [0.03, 1.2] },
  fort: { elit: [330, 170], mini: [1520, 336] },
  forts: { primer: 120, cada: 42, menys: 2.6, min: 13, mini: 4, dos: 7 },
  cofre: [14, 26, 3], gerra: [30, 38, 3],
  nivell: 5, grau: 2, millora: 5,
};
// La masmorra dels safirs (vegeu eixam-sala.js). dura: el temps que hi ha. max: els que se'n poden treure, com a molt, d'una sola entrada.
// terra: els que hi ha escampats: un, com a molt, a cada casella d'aquestes unitats; part: quantes en tenen; grossos: quina part d'aquests en val tres; iman: des
// d'on venen sols. fanal: r, el cercle; temps, els segons que s'hi ha d'estar; perd, els que triga a tornar a zero si se'n surt; dona, els safirs de cada
// un que s'encén; crida, els enemics que hi venen de cop, i els que s'hi sumen per cada fanal ja encès; primers i lluny, a quina distància surten; sep, el que se separen.
// gent i vida: quants enemics hi ha i com de durs són, segons la part del temps que ha passat.
export const SALA = {
  nit: 'masmorra', dura: 180, max: 300, avisos: [60, 10],
  terra: { casella: 128, part: 0.4, grossos: 0.2, iman: 30 },
  fanal: { r: 46, temps: 10, perd: 16, dona: [6, 8, 10, 12, 14, 16, 18], crida: [6, 2], primers: [150, 300], lluny: [300, 400], sep: 290 },
  gent: [[0, 0.2], [0.3, 1.8], [0.65, 4], [1, 7]],
  vida: [[0, 0], [0.35, 1.4], [0.7, 4], [1, 7.5]],
};
// Els segons de rellotge del mapa, i la part que ja n'ha corregut
export const dura = (s) => (s.sala ? SALA.dura : s.sorra ? SORRA.dura : s.un ? UN.dura : VIATGE.dura);
export const corre = (s) => Math.min(1, s.tm / dura(s));
// Com de lluny s'és, comptat en mapes del viatge
export const lluny = (s) => (s.un ? UN.fins * corre(s) : s.mapa);
// El valor d'una llista que en té un per a cada mapa del viatge. En un sol mapa, va d'un número a l'altre a mesura que corre el rellotge
export function deMapa(s, L) {
  const x = Math.min(L.length - 1, lluny(s));
  const i = Math.floor(x);
  return i === x ? L[i] : L[i] + (L[i + 1] - L[i]) * (x - i);
}
// Els enemics forts que venen, i a quin segon. Els primers dos minuts de cada mapa no en ve cap (ABANS); a partir d'aquí, com més dur és el grau, més seguits arriben, i
// el temps que queda en continuen venint
export const ABANS = 120;
const DIES = new Map();
export function dia(s) {
  const { aviat } = durDe(s);
  const clau = `${s.un ? 'un' : s.mapa}|${aviat}`;
  if (!DIES.has(clau)) {
    const L = (s.un ? UN.forts : VIATGE.forts.dia[s.mapa]).map(([t, ...qui]) => [ABANS + (t - ABANS) * aviat, ...qui]);
    const fi = dura(s) - 34;
    for (let t = L.length ? L[L.length - 1][0] : fi; (t += UN.cada) < fi;) L.push([t, 1, 0]);
    DIES.set(clau, L);
  }
  return DIES.get(clau);
}

// L'últim mapa: el capdamunt d'un far apagat, rodó i sense barana. No hi ha ningú més que l'Apagallums, que es guarda les llums que ha anat apagant. Hi ha
// quatre fanals: si li toca la claror d'algun rep tot el mal, i a les fosques gairebé gens; per això els va apagant. Es tornen a encendre quedant-s'hi al
// costat una estona o, de cop, aturant-s'hi amb el molinet carregat (vegeu eixam-far.js).
export const FAR = {
  r: 168, vista: 348, mig: 17, entra: [0, 90], ve: 2.4, // la plataforma, i el que es veu d'esquerra a dreta: hi cap tota; el pilar del mig, que atura llums i envestides; on arriba l'heroi, i segons fins que surt ell
  n: 4, lluny: 104, llum: [70, 49], minva: 130, // els fanals: quants, a quina distància del mig i fins on fan claror, en començar i al cap de tants segons
  encen: [25, 1.5], fuet: [42, 0.7], nou: 3.5, // per encendre'n un: on s'ha de ser i quanta estona; des d'on hi arriba el molinet i com ha d'anar de carregada. nou: segons que ell el deixa estar
  enlluerna: 1.7, atura: 2, xoca: 2.3, crema: 0.03, // segons que es queda aturat: si se li encén un fanal al costat, si un molinet carregat l'enxampa apagant-ne un, i si envesteix el pilar.
  //   crema: des de la tercera fase, cada fanal que s'encén li treu aquesta part de la vida, sigui on sigui
  talls: [0.68, 0.37, 0.1], canvi: 1.7, cors: 1, // a quina part de la vida canvia de fase, el que dura el canvi i els cors que hi deixa caure
  avanca: [0, 1, 1, 2], // a cada grau, de quantes fases va avançat en tot el que té un número per fase (menys a l'última)
  ritme: [0.85, 0.66, 0.58, 0.58], grau: 0.09, pressa: [80, 90, 0.42], // com s'escurcen les pauses: a cada fase, a cada grau i si el combat s'allarga ([des de quan, en quants segons, quant])
  cansa: [100, 60], // com VIATGE.cap.cansa
  alhora: [0, 0.6, 0.75, 0.75], // la marea i les mans no l'ocupen: quina part de la seva estona ja comença el que ve després, a cada fase
  mans: [[3, 1.6], [1.9, 1.05], [1.7, 0.95], [1.7, 0.95]], // l'heroi a les fosques: quan surt la primera mà de terra i cada quant les altres, a cada fase
  mantell: [0, 2, 3, 4], trenca: 2.6, // en canviar de fase ho apaga tot i s'embolcalla de fosca: no rep mal fins que hi ha tants fanals encesos alhora. trenca: segons que llavors es queda aturat.
  //   A l'última el que el venç són els fanals: cadascun li crema una part del que li queda, i el quart l'acaba
  // Des de la segona fase, els fanals apagats tiren llums cap a l'heroi. Només un cada cop, i per torns: s'infla durant T segons i, quan en falten `fixa`, ja no
  // canvia de lloc on apunta. Surten obertes de manera que, allà on és l'heroi, entre l'una i l'altra hi ha `forat` unitats: sempre s'hi passa. obre: l'angle,
  // de mínim i de màxim. cada: segons entre una tirada i l'altra, amb un sol fanal apagat; cada un de més n'escurça `mes`. prop: no tira si hi és tan a prop
  robat: { n: [0, 3, 4, 5], cada: [0, 3.1, 2.7, 2.9], mes: 0.25, primer: 1.6, T: 1.1, fixa: 0.4, forat: 34, obre: [0.3, 0.85], prop: 42, v: 60 },
  // El que fa a cada fase, per ordre
  plans: [
    ['apaga', 'corona', 'con', 'apaga', 'marea', 'con', 'corona'],
    ['gira', 'apaga', 'con', 'ombres', 'carrega', 'corona', 'apaga', 'marea'],
    ['carrega', 'gira', 'con', 'marea', 'ombres', 'carrega', 'corona', 'totfosc'],
    ['marea', 'con', 'corona', 'ombres', 'gira', 'carrega'],
  ],
  va: 84, apaga: 1.6, totfosc: 2.3, // la pressa amb què va cap a un fanal, i el que triga a apagar-lo; i a apagar-los tots
  corona: { n: [2, 4, 4, 3], cada: 0.66, llums: 24, buit: [4, 4, 4, 4], gir: [0.5, 0.35], v: 62 }, // rotllanes de llums robades, amb dos forats per on passar; gir: el que es desplacen els forats de l'una a l'altra
  gira: { dura: 3.6, cada: 0.29, bracos: [2, 3, 4, 3], gir: 0.44, v: 66 }, // una espiral que a mig fer canvia de sentit. Entre dues llums hi ha espai per passar
  con: { n: [4, 6, 6, 5], cada: 0.8, r: 28, T: 1.25, segueix: 0.4 }, // l'apagador, que cau on és l'heroi
  marea: { n: [1, 2, 2, 2], cada: 66, v: -42, buit: 0.56, prop: 0.8, gir: [0.4, 0.35] }, // un cercle de fosca que es tanca des de la vora, amb dos forats. prop: com de lluny de l'heroi pot quedar el primer; gir: el que es desplaça el de després
  ombres: { n: 10, cada: 0.42, r: 15, T: 0.8 }, // mans que surten de terra darrere dels passos de l'heroi
  carrega: { n: [1, 2, 2, 1], T: 0.95, fixa: 0.42, v: 225, dura: 0.58 }, // una envestida curta. fixa: quan falten tants segons, ja no canvia de direcció
  alba: 5.5, punts: [240, 12], // un cop vençut, segons que es veu el far encès; i els punts de més per cada segon que ha sobrat de tants
};

// El que passa a mitja nit: cada tant, una cosa que trenca el ritme (vegeu `fets` a eixam.js). Surten d'una baralla que es
// barreja, i no se'n repeteix cap fins que han sortit totes. nit: la nit on passa (sense, a totes). dura: segons, com a molt.
export const FETS = {
  cofre: { name: 'Ha caigut un cofre', sub: 'Ves-hi abans que s’enfonsi', icon: 'cofre', dura: 42 },
  cuques: { name: 'Un riu de cuques', sub: 'Segueix-lo abans que s’apagui', icon: 'cuca', dura: 25 },
  lluna: { name: 'Lluna roja', sub: 'Venen de pressa, i tot val el doble', icon: 'lluna', dura: 24 },
  setge: { name: 'T’envolten', sub: 'Obre’t pas abans que es tanquin', icon: 'emboscada', dura: 12 },
  garsa: { name: 'Una garsa lladre', sub: 'Fes-la caure i deixarà anar el que porta', icon: 'garsa', dura: 24 },
  difunts: { nit: 'cementiri', name: 'Toc de difunts', sub: 'S’aixequen d’on hi ha una creu', icon: 'skull', dura: 10 },
  cor: { nit: 'panta', name: 'Cor de gripaus', sub: 'Salten l’un darrere l’altre', icon: 'gripau', dura: 14 },
  cendra: { nit: 'farga', name: 'Pluja de cendra', sub: 'Surt dels cercles i no trepitgis les brases', icon: 'cendra', dura: 11 },
  banda: { nit: 'vila', name: 'La banda toca', sub: 'Quan sona, corren. Quan calla, són teus', icon: 'tr_corn', dura: 15 },
  veta: { nit: 'geoda', name: 'S’obre una veta', sub: 'Trenca els cristalls d’or abans que s’enfonsin', icon: 'veta', dura: 26 },
};
// Els monstres tranquils: quin hi ha a cada mapa, i com van. En surt un de sol en tota la partida, també al viatge. surt: a quin segon arriba, [mínim, el que pot variar]. torna: si
// l'heroi ha tirat cap a un altre cantó i no l'ha arribat a veure, els segons fins que el troba en un altre lloc. vora: a quina distància de la vora de la pantalla surt, i obert, l'angle que fa amb els costats. lluny: a partir d'on
// es considera que l'ha deixat enrere. veu: des d'on se'n diu el nom, el primer cop. r: fins on l'heroi es pot acostar sense que els seus atacs el toquin. v: com camina. (La vida
// que té, a UN.fort.calma i a VIATGE.fort.) fi: quan falten tants segons, ja no surt. or: el que deixa, comptat en cofres. safirs: els del seu cofre, a cada dificultat
export const TRANQUILS = { cementiri: 'boc', panta: 'tortuga', farga: 'salamandra', vila: 'mulassa', geoda: 'escarabat' };
export const CALMA = { surt: [130, 130], torna: 7, vora: 30, obert: 1.6, lluny: 440, veu: 105, r: 44, v: 7, fi: 60, or: 0.8, safirs: [10, 15, 20, 25] };
// La banda de la Vila: els segons que sona i els que calla, i per quant es multiplica la pressa dels enemics mentrestant
export const BANDA = { sona: 0.62, calla: 0.95, corre: 2.1, para: 0.04 };
// Segons fins al primer i entre l'un i l'altre: [mínim, el que pot variar]
// Quants n'hi ha alhora a terra, com a molt, del que deixa el Pic de miner: cada un de nou treu el més vell, i així sempre n'hi ha a prop
export const PIC = { cor: 6, iman: 1 };
export const FET_RITME = { primer: [48, 20], entre: [42, 16] };

// ---------- Proeses ----------

// Fites d'un sol cop (vegeu proeses.js). mena: què es mira; n: quant se'n demana. «En un viatge» vol dir en un mateix viatge; la resta s'acumula.
// obre: l'artefacte tancat que obre. cofre, granats: el premi de les altres.
export const PROESES = {
  llums: { name: 'Quatre llums', icon: 't_encenedor', desc: 'Encén {n} fanals en una partida', mena: 'fanals', n: 4, obre: 'encenser' },
  fosa: { name: 'Doble fosa', icon: 'perpetu', desc: 'Fes {n} fusions en una partida', mena: 'foses', n: 2, obre: 'trevol' },
  cementiri: { name: 'La campana calla', icon: 'mp_cementiri', desc: 'Venç la Campana Vella', mena: 'cap', nit: 'cementiri', n: 1, obre: 'rusc' },
  forts: { name: 'Caça major', icon: 'elite', desc: 'Venç {n} enemics forts', mena: 'forts', n: 15, obre: 'oliba' },
  panta: { name: 'Flor pansida', icon: 'mp_panta', desc: 'Venç la Flor del Fang', mena: 'cap', nit: 'panta', n: 1, obre: 'carambell' },
  farga: { name: 'Martell a terra', icon: 'mp_farga', desc: 'Venç el Forjador', mena: 'cap', nit: 'farga', n: 1, obre: 'rellotge' },
  colles: { name: 'Mà foradada', icon: 'cofre', desc: 'Obre {n} cofres del camp en una partida', mena: 'cofres', n: 10, obre: 'ninot' },
  ofrenes: { name: 'Qui dona, rep', icon: 'ofrena', desc: 'Omple {n} altars en una partida', mena: 'altars', n: 3, obre: 'pou' },
  sisena: { name: 'Bessonada', icon: 'nav_millores', desc: 'Porta un artefacte fins al nivell {n}', mena: 'cim', n: 6, obre: 'bessona' },
  vila: { name: 'Festa major', icon: 'mp_vila', desc: 'Venç l’Espantall', mena: 'cap', nit: 'vila', n: 1, cofre: 'or' },
  geoda: { name: 'Set anys de sort', icon: 'mp_geoda', desc: 'Venç la Mirallera', mena: 'cap', nit: 'geoda', n: 1, cofre: 'or' },
  // I les que obren una ulti
  ultis: { name: 'Dit al botó', icon: 'ulti', desc: 'Llança {n} ultis', mena: 'ultis', n: 30, obre: 'arrel' },
  gegants: { name: 'De tu a tu', icon: 'elite', desc: 'Venç {n} Gegants', mena: 'mini', que: 'gegant', n: 8, obre: 'passes' },
  revolada: { name: 'D’una revolada', icon: 'skull', desc: 'Endu-te {n} enemics amb una sola ulti', mena: 'revolada', n: 120, obre: 'esbarzer' },
  monedes: { name: 'Tot el que toques', icon: 'coin', desc: 'Aplega {n} monedes en una partida', mena: 'or', n: 40000, obre: 'mans' },
  viatge: { name: 'De punta a punta', icon: 'portal', desc: 'Venç l’Apagallums i acaba el viatge', mena: 'viatge', n: 1, safirs: 750 },
  enlluerna: { name: 'Cop de llum', icon: 'mp_far', desc: 'Enlluerna l’Apagallums {n} cops en un combat', mena: 'far', que: 'enlluerna', n: 3, cofre: 'ferro' },
  pilar: { name: 'De cara al pilar', icon: 'stun', desc: 'Fes que l’Apagallums s’estavelli contra el pilar', mena: 'far', que: 'xoca', n: 1, granats: 75 },
  multitud: { name: 'Contra una multitud', icon: 'skull', desc: 'Venç {n} enemics en una partida', mena: 'morts', n: 6000, safirs: 225 },
  receptes: { name: 'Fonedor', icon: 'llibre', desc: 'Descobreix {n} grans fusions', mena: 'receptes', n: 8, cofre: 'ferro' },
  intacte: { name: 'Gairebé intacte', icon: 'heart', desc: 'Venç un cap final amb {cops} cops rebuts, com a molt, en tot el mapa', mena: 'intacte', n: 1, cops: 3, cofre: 'or' },
  herois: { name: 'Tots hi valen', icon: 'nav_herois', desc: 'Venç un cap final amb {n} herois diferents', mena: 'herois', n: 4, safirs: 750 },
  infern: { name: 'Viatge a l’Infern', icon: 'hard', desc: 'Acaba el viatge en grau Infern', mena: 'viatge', grau: 2, n: 1, safirs: 750 },
  estona: { name: 'Una estona més', icon: 'estrella', desc: 'Fes que els punts valguin ×{n} amb un portal obert', mena: 'mult', n: 4, granats: 200 },
  cadena: { name: 'En cadena', icon: 'mn_llamp', desc: 'Fes una cadena de {n} reaccions', mena: 'cadena', n: 250, safirs: 225 },
  alquimia: { name: 'Alquímia', icon: 'mn_foc', desc: 'Descobreix les {n} reaccions', mena: 'reaccions', n: 21, granats: 500 },
  cofres: { name: 'Mans llargues', icon: 'cofre', desc: 'Obre {n} cofres del camp en una partida', mena: 'cofres', n: 30, cofre: 'ferro' },
  altars: { name: 'Mans plenes', icon: 'ofrena', desc: 'Omple {n} altars en una partida', mena: 'altars', n: 12, granats: 150 },
  idols: { name: 'Avarícia', icon: 'idol', desc: 'Acaba el viatge havent tocat els {n} ídols', mena: 'idols', n: 3, cofre: 'or' },
  cim: { name: 'Sense sostre', icon: 'nav_millores', desc: 'Porta un artefacte fins al nivell {n}', mena: 'cim', n: 15, granats: 125 },
  llegendes: { name: 'Bona estrella', icon: 'm_sort', desc: 'Queda’t {n} pujades llegendàries en una partida', mena: 'llegendes', n: 6, cofre: 'ferro' },
  troballes: { name: 'Drapaire', icon: 'bossa', desc: 'Descobreix les {n} troballes', mena: 'troballes', n: 33, granats: 500 },
  receptari: { name: 'Receptari complet', icon: 'modes', desc: 'Descobreix les {n} grans fusions', mena: 'receptes', n: 16, granats: 600 },
  gresol: { name: 'Al gresol', icon: 'arrencada', desc: 'Descobreix {n} fusions', mena: 'fusions', n: 40, safirs: 225 },
  gresol2: { name: 'Gresol sense fons', icon: 'volca', desc: 'Descobreix {n} fusions', mena: 'fusions', n: 160, cofre: 'or' },
};

// ---------- El mercader ----------

// Passa dos cops a cada mapa, a mig rellotge i quan s'obre el portal, i compra i ven amb l'or que es porta (vegeu `mercader` a eixam.js).
// quan: la part del rellotge que ha d'haver corregut. espera: segons després que s'obri el portal. dura: segons que s'hi queda. despres: els que li queden un cop s'hi ha parlat. r: on s'hi ha de parar.
// lluny: a quina distància apareix, [mínim, el que pot variar].
// quan: a quina part del rellotge arriba; dos: el mateix, en una partida d'un sol mapa, que ve dos cops.
// Els preus són en cofres (vegeu `grapat` a eixam-troballes.js): valen el mateix al primer mercader que al segon.
// puja: el que val pujar un artefacte a cada nivell (al principi, passat el 3), i per quant es multiplica segons la raresa (rar). nou: el que en val un que
// no portes, que ja ve a nivell 2. venda: el que en paga, i el que hi afegeix cada nivell passat el 3 (mes).
export const MERCAT = {
  quan: 0.5, dos: [0.3, 0.68], espera: 3, dura: 45, despres: 9, r: 26, lluny: [104, 26],
  manta: ['bossa', 'font', 'granat'], // el que s'hi veu mentre encara no s'hi ha parlat
  puja: [1.4, 0, 1.1, 1.7], rar: [1, 1, 1.5, 2.2], nou: 1.5, venda: [0, 0.4, 0.8, 1.2], mes: 0.2,
  coses: {
    aigua: { name: 'Aigua de la font', icon: 'font', desc: 'Et cura dos cors.', preu: 0.9, cura: 4 },
    cor: { name: 'Cor de repost', icon: 'm_vida', desc: 'Un cor més fins al final de la partida.', preu: 1.9, hp: 2 },
    ale: { name: 'Segon alè', icon: 'm_ale', desc: 'Si caus, t’aixeques un cop amb mitja vida.', preu: 4 },
  },
};

// Com de dur és un mapa. Els noms són els mateixos que al mode de rebots. A cada mapa, i al viatge, cada un s'obre passant l'anterior.
// Més dificultat no vol dir més enemics: vol dir que peguen més fort, que aguanten més i que els forts surten abans.
// hp: vida dels enemics passada la meitat del primer mapa (abans, vegeu GRAU_PES). pas: el que corren. aviat: quan arriben els enemics forts i els nous, respecte
// del Normal. escorta: els que arriben amb el cap final. cap: vida del cap final. cop: mig cors de més per cada cop. sort: el que
// millora les troballes dels cofres
export const GRAUS = [
  { id: 'normal', name: 'Normal', rule: '', hp: 1, pas: 1, aviat: 1, escorta: 0, cap: 1, cop: 0, sort: 0, punts: 1 },
  { id: 'dificil', name: 'Difícil', rule: 'Peguen més fort i aguanten més. Els forts venen més seguits.', hp: 1.7, pas: 1.05, aviat: 0.82, escorta: 0, cap: 1.8, cop: 3, sort: 0.5, punts: 1.5 },
  { id: 'infern', name: 'Infern', rule: 'Peguen i aguanten molt més, i els forts venen molt més seguits.', hp: 2.7, pas: 1.09, aviat: 0.68, escorta: 1, cap: 2.6, cop: 5, sort: 1, punts: 2 },
  { id: 'abisme', name: 'Abisme', rule: 'Aguantaràs ben pocs cops, i els forts no paren de venir.', hp: 4.4, pas: 1.13, aviat: 0.54, escorta: 1, cap: 3.6, cop: 7, sort: 1.5, punts: 3 },
];
export const MAX_GRAU = GRAUS.length - 1;
export const grauDe = (n) => GRAUS[Math.max(0, Math.min(MAX_GRAU, n || 0))];
// L'Abisme no s'acaba: quan s'hi ha vençut un mapa, el mateix mapa hi continua baixant, nivell a nivell, fins a `max`. Cada nivell és com l'Abisme i, a més:
// vida: la dels enemics i la del cap final, (1 + n/vida[0])^vida[1] vegades. cop: mitjos cors de més per cada cop, per nivell. aviat i pas: els de l'Abisme van
// fins a aquests al cap de tants nivells: [a quant arriba, en quants]. punts i sort: el que hi suma cada nivell (la sort, fins a sortMax).
// gros: cada quants nivells hi ha un premi gros. net: amb quina part de la vida s'ha d'acabar per baixar dos nivells de cop, o tres
export const FONS = { max: 440, vida: [55, 1.5], cop: 0.0077, aviat: [0.4, 440], pas: [1.2, 440], punts: 0.05, sort: 0.02, sortMax: 1.5, gros: 5, net: [0.5, 0.8] };
// En un mapa sol, el que hi toca per l'ordre en què es juga (vegeu UN.ordre)
export function ordreDe(s) {
  const o = s.un && UN.ordre[s.nit] && UN.ordre[s.nit][s.grau];
  if (!o || !s.fons) return o || [1, 0];
  const x = s.fons / FONS.max;
  return [o[0] ** (1 - x), o[1] * (1 - x)];
}
export const vidaFons = (n) => (n ? (1 + n / FONS.vida[0]) ** FONS.vida[1] : 1);
const FONDARIES = new Map();
export function grauFons(n) {
  const G = GRAUS[MAX_GRAU];
  if (!n) return G;
  if (!FONDARIES.has(n)) {
    const cap = (a, [b, en]) => a + (b - a) * Math.min(1, n / en);
    const k = vidaFons(n);
    FONDARIES.set(n, { ...G, fons: n, hp: G.hp * k, cap: G.cap * k, cop: G.cop + FONS.cop * n, aviat: cap(G.aviat, FONS.aviat), pas: cap(G.pas, FONS.pas), punts: G.punts + FONS.punts * n, sort: G.sort + Math.min(FONS.sortMax, FONS.sort * n) });
  }
  return FONDARIES.get(n);
}
// El que fa més dura una partida que la normal: el seu grau i, si és a l'Abisme, el nivell
export const durDe = (s) => (s.fons ? grauFons(s.fons) : grauDe(s.grau));
// La vida de més dels enemics va entrant a mesura que corre el rellotge del primer mapa: un terç al principi i tota a partir de la quarta etapa. Si
// entrés de cop, el viatge es decidiria als dos primers minuts, quan encara no es porta gairebé res (mesurat: hi queien gairebé totes les morts).
export const GRAU_PES = [0.35, 0.45, 0.55, 0.75];
// mapa: quin fa, al viatge; en un sol mapa, null. fons: el nivell de l'Abisme, si n'hi ha
export const vidaPlena = (n, mapa = 0, fons = 0) => vidaFons(fons) * grauDe(n).hp * (mapa == null ? 1 : VIATGE.graus[mapa][GRAUS.indexOf(grauDe(n))]);
export const vidaGrau = (n, etapa, mapa = 0, fons = 0) => 1 + (vidaPlena(n, mapa, fons) - 1) * (mapa ? 1 : GRAU_PES[etapa] ?? 1);
// Enemics que hi havia hagut i ja no hi són: si una nit desada en té, es reprèn sense ells
export const RETIRATS = ['ull'];
export const FANALS = 4; // els que es poden encendre a cada mapa
// Quanta gent ve i com de dura és. surt: enemics per segon, i els que s'hi sumen per cada punt de `pressure`. alhora: el mateix, dels que hi
// pot haver a la vegada. vida: per quant es multiplica la de tots amb la pressió p: vida[0] + vida[1]·p + vida[2]·p² + vida[3]·p³. pas: el que corren de més
// per cada punt, com a molt, i de sortida. nivell: el que costa pujar del nivell n al següent: nivell[0] + nivell[1]·n^nivell[2].
// cuca: les possibilitats que té cada enemic petit de deixar una cuca de llum (els forts, sempre)
// Com venen: un a un i en onades, i la majoria pel mateix cantó, que va canviant. ona: el que puja i baixa el ritme (dues ones que no lliguen: [quant, com de pressa]).
// muda: cada quants segons canvien de cantó, [mínim, el que pot variar]. cara: la part que en ve per aquell cantó, amb l'heroi quiet; darrere i davant: i amb l'heroi
// caminant, les parts que en venen de darrere seu i de cara. obert: com d'ample és el front. fora: a quina distància de la vora neixen, [mínim, el que pot variar].
// Cadascun va a la seva: front: fins on es desvia cada un del camí recte (unitats), i entre quines distàncies de l'heroi ho deixa de fer. serp: el que serpenteja.
// lluny: on deixa que se li escapi l'heroi abans de córrer, com a part de la pantalla, [el que menys, el que pot variar]. empaita: el que corren de més, com a molt.
// junts: el lloc que es fan segur, respecte del que ocupen; aire: el que els agrada tenir, [mínim, el que pot variar], i amb quina força se'l fan.
// gent: el front s'eixampla quan són molts: [amb quants és el de sèrie, el que menys, el que més]. tendre: la vida dels normals es multiplica per això:
// com que no van apilats, cada cop de l'heroi en toca menys
// Qui no es mou: l'eixam l'ensuma. Si l'heroi fa més de `des` segons que no surt d'un tros de `r` unitats, en `ple` segons més en venen fins a `surt` vegades més, fins a
// `alhora` més a la vegada, de tots cantons, i corren fins a `corren` vegades més. I llavors la terra s'obre: cada tants segons en surten uns quants tot al voltant seu (terra: cada quants segons, quants,
// els que s'hi sumen a cada tongada i el màxim, la distància més curta i el que pot variar, i la vida que tenen respecte dels altres, i la que s'hi suma a cada tongada): com més
// s'hi està, pitjor, fins que es mou. Aturar-se a fer el molinet, obrir un altar o parar a comprar no hi arriba
export const ENSUMA = { r: 30, des: 3.5, ple: 4, surt: 1.6, alhora: 26, corren: 0.5, terra: [2.2, 6, 2, 16, 25, 12, 2, 1.5] };
export const COLLA = {
  ona: [[0.5, 0.62], [0.35, 1.45]], muda: [7, 6], cara: 0.6, darrere: 0.5, davant: 0.18, obert: 0.5, fora: [14, 40],
  front: 105, prop: [22, 75], serp: 0.3, lluny: [0.74, 0.55], empaita: 42, junts: 0.8, aire: [1.3, 0.85, 0.14], gent: [40, 0.8, 1.7], tendre: 0.7,
};
export const RITME = { surt: [1.1, 1.8], alhora: [12, 21], vida: [1, 0.6, 0.5, 0.12], pas: [0.055, 0.55, 0.84], nivell: [4, 2.4, 1.76], cuca: 0.33 };
export const LLUM = [30, 120, 240, 380]; // enemics que has de vèncer sent dins del cercle de cada fanal per encendre'l, al primer mapa (vegeu VIATGE.llum)

// El que dona cada fanal, a més de deixar fondre
export const PREMIS = {
  cofre: { name: 'Cofre', icon: 'cofre', desc: 'Puja dos artefactes de nivell.' },
  font: { name: 'Font', icon: 'font', desc: 'Et cura tres cors.' },
  bossa: { name: 'Grapat de monedes', icon: 'bossa', desc: 'Un bon grapat de monedes.' },
};
