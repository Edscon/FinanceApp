// data.js — fitxes d'herois, enemics i objectes. Només dades.

// skill: què fa quan toques la pantalla en ple vol. mods: avantatges propis (com una relíquia).
// rar: la raresa, del 0 (comú) al 3 (llegendari). Diu com costen de trobar els seus fragments (vegeu herois.js i fragments.js).
// ranks: com millora l'habilitat als nivells 3, 6 i 9 de l'heroi (desc: què hi afegeix; now: com queda). perks: avantatges dels nivells 4 i 7 (vegeu herois.js).
// Versió del joc (la mateixa que android/AndroidManifest.xml; build.sh ho comprova)
export const VERSION = '0.093';

export const HEROES = {
  fanaler: { name: 'Fanaler', sprite: 'fanaler', ball: 'fanaler_bola', r: 6, hp: 6, atk: 10, speed: 1, rar: 0, skill: 'clavada', skillName: 'Clavada', tap: 'Toca per clavar-te', desc: 'Equilibrat i fiable.', skillDesc: 'Toca en ple vol per aturar-te en sec.',
    ranks: [
      { desc: 'En clavar-te, colpeges al voltant amb el 35 % de l’atac.', now: 'En clavar-te, colpeges al voltant (35 % de l’atac).', burst: 0.35, burstR: 22 },
      { desc: 'El cop de la clavada puja al 50 % i arriba més lluny.', now: 'En clavar-te, colpeges al voltant (50 % de l’atac).', burst: 0.5, burstR: 26 },
      { desc: 'El cop de la clavada fa el 65 % i atordeix un torn.', now: 'En clavar-te, colpeges al voltant (65 % de l’atac) i atordeixes un torn.', burst: 0.65, burstR: 30, stun: 1 },
    ],
    // Variant de l'habilitat, que s'obre amb la mestria (vegeu mestria.js). carry: rebots amb què surt el llançament següent
    alt: { name: 'Clavada carregada', tap: 'Toca per clavar-te', desc: 'En clavar-te no colpeges al voltant: el llançament següent comença amb 3 rebots ja comptats.', carry: 3 },
    perks: [
      { name: 'Ull de fanal', desc: 'La punteria és més llarga i mostra un rebot més.', add: { aim: 1 } },
      { name: 'Primer cop', desc: 'El primer cop de cada llançament fa un 25 % més de mal.', mul: { first: 1.25 } },
    ],
  },
  arlequi: { name: 'Arlequí', sprite: 'arlequi', ball: 'arlequi_bola', r: 5.6, hp: 6, atk: 11, speed: 1.1, rar: 0, trail: '#ff9cc4', skill: 'gir', skillName: 'Pirueta', tap: 'Toca on vulguis anar', mods: { add: { comboStep: 0.05 } }, desc: 'Ràpid. Cada rebot suma un 20 % de mal.', skillDesc: 'Toca un punt en ple vol i hi gira de cop.',
    ranks: [
      { desc: 'La pirueta conserva més velocitat.', now: 'La pirueta conserva més velocitat.', keep: 0.75 },
      { desc: 'Dues piruetes per llançament.', now: 'Dues piruetes per llançament, amb més velocitat.', keep: 0.75, uses: 2 },
      { desc: 'La pirueta no perd velocitat i compta com un rebot.', now: 'Dues piruetes per llançament, sense perdre velocitat. Cada una compta com un rebot.', keep: 1, uses: 2, combo: 1 },
    ],
    // keep: part de la velocitat que es conserva en girar. pierce: enemics que travessa després de cada pirueta
    alt: { name: 'Pirueta fantasma', tap: 'Toca on vulguis anar', desc: 'Després de cada pirueta travesses l’enemic següent, però conserves menys velocitat.', keep: 0.8, pierce: 1 },
    perks: [
      { name: 'Ratxa', desc: 'Cada rebot suma un 5 % més de mal.', add: { comboStep: 0.05 } },
      { name: 'Cames lleugeres', desc: 'Surt un 10 % més ràpid.', mul: { speed: 1.1 } },
    ],
  },
  arna: { name: 'Arna', sprite: 'arna', ball: 'arna_bola', r: 5.8, hp: 6, atk: 13, speed: 1, rar: 2, trail: '#cfc8e4', skill: 'aleteig', skillName: 'Aleteig', tap: 'Toca per agafar embranzida', mods: { add: { pierce: 1, shield: 1 } }, desc: 'Travessa el primer enemic que toca. El primer cop de cada sala no li fa mal.', skillDesc: 'Toca en ple vol per recuperar l’embranzida.',
    // dust: després de l'aleteig, els enemics que travessa queden atordits
    ranks: [
      { desc: 'L’aleteig torna a tota velocitat i compta com un rebot.', now: 'L’aleteig torna a tota velocitat i compta com un rebot.', keep: 1, combo: 1 },
      { desc: 'Després de l’aleteig travesses un enemic més, i els que travesses queden atordits un torn.', now: 'L’aleteig torna a tota velocitat, compta com un rebot, travessa un enemic més i atordeix els que travesses.', keep: 1, combo: 1, pierce: 1, dust: true },
      { desc: 'Dos aleteigs per llançament.', now: 'Dos aleteigs per llançament, a tota velocitat. Cadascun compta com un rebot, travessa un enemic més i atordeix els que travesses.', keep: 1, combo: 1, pierce: 1, uses: 2, dust: true },
    ],
    // keep: part de l'embranzida de l'aleteig que queda en girar cua. uses: aleteigs per llançament, sigui quin sigui el rang
    alt: { name: 'Mitja volta', tap: 'Toca per girar cua', desc: 'L’aleteig et fa girar cua i tornar pel mateix camí, amb menys embranzida. Un sol aleteig per llançament.', keep: 0.35, uses: 1 },
    perks: [
      { name: 'Ales fines', desc: 'Llisca un 10 % més lluny.', mul: { decel: 0.9 } },
      { name: 'Vol net', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
    ],
  },
  roc: { name: 'Roc', sprite: 'roc', ball: 'roc_bola', r: 7, hp: 6, atk: 9, speed: 0.9, quake: 0.4, quakeR: 32, rar: 0, trail: '#c4e8bc', skill: 'terratremol', skillName: 'Terratrèmol', tap: 'Toca per fer tremolar el terra', mods: { mul: { knock: 1.2, bonk: 1.5 } }, desc: 'Lent i pesant. Empeny fort i estampar fa més mal.', skillDesc: 'Toca en ple vol per aturar-te i colpejar al voltant.',
    ranks: [
      { desc: 'El terratrèmol fa el 45 % de l’atac i arriba més lluny.', now: 'El terratrèmol fa el 45 % de l’atac.', quake: 0.45, quakeR: 34 },
      { desc: 'El terratrèmol fa el 50 % i arriba més lluny.', now: 'El terratrèmol fa el 50 % de l’atac.', quake: 0.5, quakeR: 36 },
      { desc: 'El terratrèmol fa el 60 % i atordeix un torn.', now: 'El terratrèmol fa el 60 % de l’atac i atordeix un torn.', quake: 0.6, quakeR: 38, stun: 1 },
    ],
    // quake: part del mal del terratrèmol que queda
    alt: { name: 'Rèplica', tap: 'Toca per fer tremolar el terra', desc: 'El terratrèmol no t’atura, però fa la meitat de mal.', quake: 0.5 },
    perks: [
      { name: 'Espatlla', desc: 'Empeny un 20 % més fort.', mul: { knock: 1.2 } },
      { name: 'Cop de mall', desc: 'Estampar fa un 15 % més de mal.', mul: { bonk: 1.15 } },
    ],
  },
  // blast: part de l'atac que fa cada flama en esclatar (com més rebots, més fort). blastR: fins on arriba.
  cremallot: { name: 'Cremallot', sprite: 'cremallot', ball: 'cremallot_bola', r: 5.6, hp: 4, atk: 10, speed: 1.05, blast: 0.9, blastR: 30, rar: 1, trail: '#ffb066', skill: 'metxa', skillName: 'Metxa', tap: 'Toca per deixar una flama', desc: 'Fràgil. Com més rebots, més fort esclaten les flames.', skillDesc: 'Toca en ple vol per deixar una flama que esclata quan t’atures.',
    ranks: [
      { desc: 'La flama esclata amb el 100 % de l’atac i arriba més lluny.', now: 'La flama fa el 100 % de l’atac.', blast: 1, blastR: 33 },
      { desc: 'Dues flames per llançament.', now: 'Dues flames per llançament, amb el 100 % de l’atac.', blast: 1, blastR: 33, uses: 2 },
      { desc: 'Les flames fan el 120 % i arriben més lluny.', now: 'Dues flames per llançament, amb el 120 % de l’atac.', blast: 1.2, blastR: 36, uses: 2 },
    ],
    // blast: part de la força de la flama que queda
    alt: { name: 'Guspira', tap: 'Toca per fer esclatar una flama', desc: 'La flama esclata a l’acte, sense esperar que t’aturis, amb un 30 % menys de força.', blast: 0.7 },
    perks: [
      { name: 'Metxa llarga', desc: 'Comences cada llançament amb un rebot ja comptat.', add: { comboStart: 1 } },
      { name: 'Cera calenta', desc: 'Cada rebot suma un 3 % més de mal.', add: { comboStep: 0.03 } },
    ],
  },
  // breath: part de l'atac que fa el foc (com més rebots, més fort). breathR i obre: fins on arriba i quant s'obre, en radiants, a cada banda
  vibria: { name: 'Víbria', sprite: 'vibria', ball: 'vibria_bola', r: 6.4, hp: 6, atk: 11, speed: 1, breath: 0.7, breathR: 58, obre: 0.5, rar: 3, trail: '#ffa05a', skill: 'alenada', skillName: 'Alenada', tap: 'Toca on vulguis escopir foc', desc: 'Crema tot el que té al davant.', skillDesc: 'Toca en ple vol i escup foc cap on toques. Com més rebots, més crema.',
    ranks: [
      { desc: 'El foc fa el 85 % de l’atac i arriba més lluny.', now: 'El foc fa el 85 % de l’atac.', breath: 0.85, breathR: 64 },
      { desc: 'Dues alenades per llançament.', now: 'Dues alenades per llançament, amb el 85 % de l’atac.', breath: 0.85, breathR: 64, uses: 2 },
      { desc: 'El foc fa el 100 % i atordeix un torn.', now: 'Dues alenades per llançament, amb el 100 % de l’atac, que atordeixen un torn.', breath: 1, breathR: 68, uses: 2, stun: 1 },
    ],
    // blast: part de la força del foc que queda. empenta: la velocitat amb què surt disparada, respecte de la d'un llançament sencer
    alt: { name: 'Contrafoc', tap: 'Toca on vulguis escopir foc', desc: 'El foc la fa sortir disparada cap al costat contrari, amb un 30 % menys de força.', blast: 0.7, empenta: 0.85 },
    perks: [
      { name: 'Escates', desc: 'Qui et colpeja rep 6 de mal.', add: { thorns: 6 } },
      { name: 'El tresor', desc: 'Els enemics deixen un 25 % més de monedes.', mul: { gold: 1.25 } },
    ],
  },
  // bare: com és quan ha saltat de l'armadura (mida, velocitat, part del mal i dibuixos). keep: velocitat del salt.
  // hold: cops que aguanta l'armadura plantada. back: velocitat amb què surt, com a mínim, quan la recupera al vol.
  escuder: { name: 'Escuder', sprite: 'escuder', ball: 'escuder_bola', r: 6.3, hp: 6, atk: 11, speed: 0.95, rar: 2, trail: '#e2c27a', keep: 0.65, hold: 2, back: 0.6, bare: { r: 4.5, speed: 1.2, dmg: 0.9, sprite: 'escuder_sol', ball: 'escuder_sol_bola' }, skill: 'salt', skillName: 'Salt', tap: 'Toca on vulguis saltar', desc: 'Deixa l’armadura plantada i els enemics l’ataquen a ella.', skillDesc: 'Toca en ple vol i salta de l’armadura cap on toques. Per recuperar-la, passa-hi per sobre.',
    // slam: part de l'atac que fa l'armadura al voltant en plantar-se i en recuperar-la. stun: torns que atordeix quan cau
    ranks: [
      { desc: 'L’armadura aguanta 3 cops.', now: 'L’armadura aguanta 3 cops.', hold: 3 },
      { desc: 'En plantar-se i en recuperar-la, l’armadura colpeja al voltant amb el 50 % de l’atac.', now: 'L’armadura aguanta 3 cops i, en plantar-se i en recuperar-la, colpeja al voltant (50 % de l’atac).', hold: 3, slam: 0.5, slamR: 28 },
      { desc: 'L’armadura aguanta 4 cops, colpeja més fort i, quan cau, atordeix un torn els enemics del voltant.', now: 'L’armadura aguanta 4 cops, colpeja al voltant (60 % de l’atac) i, quan cau, atordeix un torn els del voltant.', hold: 4, slam: 0.6, slamR: 28, stun: 1, stunR: 44 },
    ],
    // walk: fins on camina l'armadura cada torn. part: part de l'atac que fa quan arriba a un enemic
    alt: { name: 'Armadura encantada', tap: 'Toca on vulguis saltar', desc: 'L’armadura ja no atrau els enemics: camina sola cap al més proper i el colpeja.', walk: 46, part: 0.8 },
    perks: [
      { name: 'Reblons', desc: 'Qui et colpeja, a tu o a l’armadura, rep 6 de mal.', add: { thorns: 6 } },
      { name: 'Oportunista', desc: 'Fas un 25 % més de mal als enemics atordits.', mul: { stunBonus: 1.25 } },
    ],
  },
  // letter: part de l'atac que fa la carta a cada enemic que toca, a l'anada i a la tornada (com més rebots, més fort)
  carter: { name: 'Carter', sprite: 'carter', ball: 'carter_bola', r: 6, hp: 6, atk: 8, speed: 1, letter: 0.5, rar: 1, trail: '#a9dcf2', skill: 'carta', skillName: 'Carta', tap: 'Toca on vulguis enviar la carta', desc: 'Pica de lluny: la carta va i torna.', skillDesc: 'Toca en ple vol i envia una carta cap on toques. Quan t’atures, torna cap a tu i pica tot el que troba.',
    ranks: [
      { desc: 'La carta fa el 60 % de l’atac.', now: 'La carta fa el 60 % de l’atac.', letter: 0.6 },
      { desc: 'En tornar, la carta atordeix un torn.', now: 'La carta fa el 60 % de l’atac i, en tornar, atordeix un torn.', letter: 0.6, stun: 1 },
      { desc: 'La carta fa el 75 % de l’atac.', now: 'La carta fa el 75 % de l’atac i, en tornar, atordeix un torn.', letter: 0.75, stun: 1 },
    ],
    // letter: part de la força de la carta que queda
    alt: { name: 'Correu urgent', tap: 'Toca on vulguis enviar la carta', desc: 'La carta no torna: rebota per la sala fins que t’atures, amb la meitat de força.', letter: 0.5 },
    perks: [
      { name: 'Ruta', desc: 'En un mateix llançament, cada enemic que mates et dona +2 d’atac.', add: { streak: 2 } },
      { name: 'Client de sempre', desc: 'La botiga et fa un 15 % de descompte.', mul: { price: 0.85 } },
    ],
  },
};
// Els que han vingut després comparteixen l'habilitat dels rebots amb un dels de sempre: n'agafen el que fa, els rangs i la variant. El que té de propi cada un
// és com es mou, com pega i els seus avantatges; i, a L'Eixam, un tret que no té ningú més (vegeu eixam-trets.js).
const com = (id) => JSON.parse(JSON.stringify(Object.fromEntries(['skill', 'skillName', 'tap', 'skillDesc', 'ranks', 'alt', 'quake', 'quakeR', 'blast', 'blastR', 'pullR', 'pull', 'breath', 'breathR', 'obre'].filter((k) => k in HEROES[id]).map((k) => [k, HEROES[id][k]]))));
// El Cérvol té l'estrebada, que no és de cap dels de sempre: va davant perquè l'Home llop l'agafa d'ell.
// pullR: fins on arriba. pull: part del camí que fa un enemic lleuger cap a l'heroi. yank: part de l'atac que fa.
Object.assign(HEROES, {
  cervol: { name: 'Cérvol', sprite: 'cervol', ball: 'cervol_bola', r: 6.3, hp: 6, atk: 10, speed: 1.05, rar: 2, trail: '#a8ffe8', pullR: 56, pull: 0.75, skill: 'estrebada', skillName: 'Estrebada', tap: 'Toca per estirar els enemics', skillDesc: 'Toca en ple vol per estirar cap a tu els enemics del voltant.', mods: { mul: { bonk: 1.2 } }, desc: 'Aplega els enemics i els estampa més fort.',
    ranks: [
      { desc: 'L’estrebada arriba més lluny i fa el 30 % de l’atac.', now: 'L’estrebada fa el 30 % de l’atac.', pullR: 62, pull: 0.85, yank: 0.3 },
      { desc: 'Dues estrebades per llançament.', now: 'Dues estrebades per llançament, amb el 30 % de l’atac.', pullR: 62, pull: 0.85, yank: 0.3, uses: 2 },
      { desc: 'Les estrebades fan el 40 % i arriben més lluny.', now: 'Dues estrebades per llançament, amb el 40 % de l’atac.', pullR: 68, pull: 0.95, yank: 0.4, uses: 2 },
    ],
    // push: empenta de més que reben els enemics, en unitats de sala
    alt: { name: 'Reflux', tap: 'Toca per empènyer els enemics', desc: 'En lloc d’estirar-los, empeny els enemics del voltant cap enfora.', push: 22 },
    perks: [
      { name: 'Banyes', desc: 'Estampar fa un 25 % més de mal.', mul: { bonk: 1.25 } },
      { name: 'Oportunista', desc: 'Fas un 25 % més de mal als enemics atordits.', mul: { stunBonus: 1.25 } },
    ],
  },
});
Object.assign(HEROES, {
  errant: { name: 'Cavaller errant', sprite: 'errant', ball: 'errant_bola', r: 6.7, hp: 6, atk: 10, speed: 0.95, rar: 0, trail: '#cfe6ff', ...com('roc'), mods: { mul: { bonk: 1.15 } }, desc: 'Atordeix. Pesa molt, i estampa més fort.',
    perks: [
      { name: 'Cuirassa', desc: 'Qui et colpeja rep 6 de mal.', add: { thorns: 6 } },
      { name: 'Estocada', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
    ],
  },
  soldat: { name: 'Soldat esquelet', sprite: 'soldat', ball: 'soldat_bola', r: 6.3, hp: 6, atk: 9, speed: 1, rar: 0, trail: '#a8d8ff', ...com('cremallot'), mods: { add: { thorns: 4 } }, desc: 'Resistent. Qui el toca rep 4 de mal.',
    perks: [
      { name: 'Ossos esmolats', desc: 'Qui et colpeja rep 6 de mal més.', add: { thorns: 6 } },
      { name: 'Casc de ferro', desc: 'Estampar fa un 15 % més de mal.', mul: { bonk: 1.15 } },
    ],
  },
  lladre: { name: 'Lladre de tombes', sprite: 'lladre', ball: 'lladre_bola', r: 6.4, hp: 6, atk: 9, speed: 1, rar: 0, trail: '#ffd08a', ...com('fanaler'), mods: { mul: { gold: 1.2 } }, desc: 'Els enemics deixen un 20 % més de monedes.',
    perks: [
      { name: 'Butxaques fondes', desc: 'Els enemics deixen un 25 % més de monedes.', mul: { gold: 1.25 } },
      { name: 'Regateig', desc: 'La botiga et fa un 15 % de descompte.', mul: { price: 0.85 } },
    ],
  },
  timbaler: { name: 'Timbaler', sprite: 'timbaler', ball: 'timbaler_bola', r: 6.2, hp: 6, atk: 10, speed: 1, rar: 1, trail: '#ffd890', ...com('roc'), mods: { add: { comboStart: 1 } }, desc: 'Comença cada llançament amb un rebot ja comptat.',
    perks: [
      { name: 'Ritme', desc: 'Cada rebot suma un 5 % més de mal.', add: { comboStep: 0.05 } },
      { name: 'Entrada', desc: 'El primer cop de cada llançament fa un 25 % més de mal.', mul: { first: 1.25 } },
    ],
  },
  abellaire: { name: 'Abellaire', sprite: 'abellaire', ball: 'abellaire_bola', r: 6.2, hp: 6, atk: 10, speed: 1.05, rar: 1, trail: '#ffe08a', ...com('arna'), mods: { mul: { decel: 0.9 } }, desc: 'Llisca més lluny que els altres.',
    perks: [
      { name: 'Fibló', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
      { name: 'Mel', desc: 'La botiga et fa un 15 % de descompte.', mul: { price: 0.85 } },
    ],
  },
  homuncle: { name: 'Homuncle', sprite: 'homuncle', ball: 'homuncle_bola', r: 6, hp: 6, atk: 11, speed: 1.05, rar: 2, trail: '#d0ff8a', ...com('arlequi'), mods: { mul: { stunBonus: 1.25 } }, desc: 'Fa un 25 % més de mal als enemics atordits.',
    perks: [
      { name: 'Bombolleig', desc: 'Cada rebot suma un 5 % més de mal.', add: { comboStep: 0.05 } },
      { name: 'Vidre prim', desc: 'Surt un 10 % més ràpid.', mul: { speed: 1.1 } },
    ],
  },
  arnau: { name: 'Comte Arnau', sprite: 'arnau', ball: 'arnau_bola', r: 6.4, hp: 6, atk: 13, speed: 1, rar: 3, trail: '#ff8a6a', ...com('arna'), mods: { add: { pierce: 1 }, mul: { first: 1.25 } }, desc: 'Travessa el primer enemic, i el primer cop fa un 25 % més de mal.',
    perks: [
      { name: 'Espasa negra', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
      { name: 'Galop', desc: 'Llisca un 10 % més lluny.', mul: { decel: 0.9 } },
    ],
  },
  mercenaria: { name: 'Mercenària', sprite: 'mercenaria', ball: 'mercenaria_bola', r: 6.2, hp: 6, atk: 10, speed: 1.05, rar: 0, trail: '#d8ff9a', ...com('carter'), letter: 0.5, mods: { add: { aim: 1 } }, desc: 'Pica de lluny. La punteria mostra un rebot més.',
    perks: [
      { name: 'L’ull bo', desc: 'La punteria és més llarga i mostra un rebot més.', add: { aim: 1 } },
      { name: 'Virots de ferro', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
    ],
  },
  frare: { name: 'Monjo negre', sprite: 'frare', ball: 'frare_bola', r: 6.6, hp: 6, atk: 10, speed: 0.95, rar: 0, trail: '#d8b0ff', ...com('cervol'), mods: { add: { comboStep: 0.03 } }, desc: 'Aplega els enemics. Cada rebot suma un 3 % més de mal.',
    perks: [
      { name: 'Cera negra', desc: 'Fas un 25 % més de mal als enemics atordits.', mul: { stunBonus: 1.25 } },
      { name: 'Caputxa buida', desc: 'Cada rebot suma un 3 % més de mal.', add: { comboStep: 0.03 } },
    ],
  },
  llop: { name: 'Home llop', sprite: 'llop', ball: 'llop_bola', r: 6.8, hp: 6, atk: 10, speed: 1.05, rar: 0, trail: '#ffe28a', ...com('arlequi'), mods: { mul: { knock: 1.25 } }, desc: 'Rodola i empeny fort.',
    perks: [
      { name: 'Pes de bèstia', desc: 'Empeny un 20 % més fort.', mul: { knock: 1.2 } },
      { name: 'A quatre grapes', desc: 'Llisca un 10 % més lluny.', mul: { decel: 0.9 } },
    ],
  },
  nigromant: { name: 'Nigromant', sprite: 'nigromant', ball: 'nigromant_bola', r: 6, hp: 6, atk: 10, speed: 1.05, rar: 1, trail: '#a8ffb8', ...com('carter'), letter: 0.5, mods: { add: { streak: 1 } }, desc: 'Pica de lluny, i cada enemic que mates en un llançament et dona +1 d’atac.',
    perks: [
      { name: 'Llibre dels morts', desc: 'Cada rebot suma un 5 % més de mal.', add: { comboStep: 0.05 } },
      { name: 'Ullal de cobra', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
    ],
  },
  botxi: { name: 'Botxí', sprite: 'botxi', ball: 'botxi_bola', r: 6.8, hp: 7, atk: 10, speed: 0.95, rar: 1, trail: '#ffb27a', ...com('cremallot'), mods: { mul: { bonk: 1.15 } }, desc: 'Resistent. Pesa molt, i estampa més fort.',
    perks: [
      { name: 'Cos de senglar', desc: 'Empeny un 20 % més fort.', mul: { knock: 1.2 } },
      { name: 'Ullals', desc: 'Qui et colpeja rep 6 de mal.', add: { thorns: 6 } },
    ],
  },
  ocellaire: { name: 'Ocellaire', sprite: 'ocellaire', ball: 'ocellaire_bola', r: 6.2, hp: 6, atk: 11, speed: 1.05, rar: 2, trail: '#ffc890', ...com('arna'), mods: { mul: { first: 1.3 } }, desc: 'El primer cop de cada llançament fa un 30 % més de mal.',
    perks: [
      { name: 'Vol llarg', desc: 'Llisca un 10 % més lluny.', mul: { decel: 0.9 } },
      { name: 'Ull d’ocell', desc: 'La punteria és més llarga i mostra un rebot més.', add: { aim: 1 } },
    ],
  },
  gargola: { name: 'Gàrgola', sprite: 'gargola', ball: 'gargola_bola', r: 6.5, hp: 6, atk: 11, speed: 0.95, rar: 2, trail: '#9fe4ff', ...com('roc'), mods: { mul: { stunBonus: 1.3 } }, desc: 'Fa un 30 % més de mal als enemics atordits.',
    perks: [
      { name: 'Pes mort', desc: 'Estampar fa un 20 % més de mal.', mul: { bonk: 1.2 } },
      { name: 'Front de pedra', desc: 'Estampar fa un 25 % més de mal.', mul: { bonk: 1.25 } },
    ],
  },
  astrologa: { name: 'Astròloga', sprite: 'astrologa', ball: 'astrologa_bola', r: 6.2, hp: 6, atk: 12, speed: 1.05, rar: 3, trail: '#ffe9ae', ...com('fanaler'), mods: { add: { aim: 1, comboStart: 1 } }, desc: 'Veu un rebot més, i comença cada llançament amb un rebot ja comptat.',
    perks: [
      { name: 'Conjunció', desc: 'Cada rebot suma un 6 % més de mal.', add: { comboStep: 0.06 } },
      { name: 'Bona estrella', desc: 'Els enemics deixen un 25 % més de monedes.', mul: { gold: 1.25 } },
    ],
  },
  bruixa: { name: 'Bruixa', sprite: 'bruixa', ball: 'bruixa_bola', r: 6.5, hp: 7, atk: 10, speed: 0.95, rar: 1, trail: '#ff9ae8', ...com('cremallot'), mods: { mul: { gold: 1.2 } }, desc: 'Resistent. Els enemics deixen un 20 % més de monedes.',
    perks: [
      { name: 'Escombra', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
      { name: 'Pell de berrugues', desc: 'Qui et colpeja rep 6 de mal.', add: { thorns: 6 } },
    ],
  },
  titellaire: { name: 'Titellaire', sprite: 'titellaire', ball: 'titellaire_bola', r: 6.3, hp: 6, atk: 10, speed: 1, rar: 1, trail: '#ff9aa4', ...com('carter'), letter: 0.5, mods: { add: { streak: 1 } }, desc: 'Pica de lluny, i cada enemic que mates en un llançament et dona +1 d’atac.',
    perks: [
      { name: 'Fils curts', desc: 'Cada rebot suma un 5 % més de mal.', add: { comboStep: 0.05 } },
      { name: 'Taquilla', desc: 'Els enemics deixen un 25 % més de monedes.', mul: { gold: 1.25 } },
    ],
  },
  metge: { name: 'Metge de la pesta', sprite: 'metge', ball: 'metge_bola', r: 6.4, hp: 6, atk: 11, speed: 0.95, rar: 1, trail: '#fff08a', ...com('roc'), mods: { mul: { knock: 1.2 } }, desc: 'Atordeix, i empeny un 20 % més fort.',
    perks: [
      { name: 'Serra d’os', desc: 'Fas un 25 % més de mal als enemics atordits.', mul: { stunBonus: 1.25 } },
      { name: 'Sagnia', desc: 'Estampar fa un 20 % més de mal.', mul: { bonk: 1.2 } },
    ],
  },
  rei: { name: 'Rei d’ossos', sprite: 'rei', ball: 'rei_bola', r: 6.5, hp: 7, atk: 11, speed: 0.95, rar: 2, trail: '#ff9ab8', ...com('roc'), mods: { add: { thorns: 5 } }, desc: 'Resistent. Qui et colpeja rep 5 de mal.',
    perks: [
      { name: 'Tresor reial', desc: 'Els enemics deixen un 25 % més de monedes.', mul: { gold: 1.25 } },
      { name: 'Espasa oscada', desc: 'El primer cop de cada llançament fa un 30 % més de mal.', mul: { first: 1.3 } },
    ],
  },
  hivernera: { name: 'Hivernera', sprite: 'hivernera', ball: 'hivernera_bola', r: 6.2, hp: 6, atk: 12, speed: 1.05, rar: 3, trail: '#bfeaff', ...com('roc'), mods: { mul: { stunBonus: 1.4 } }, desc: 'Atordeix, i fa un 40 % més de mal als enemics atordits.',
    perks: [
      { name: 'Gebrada', desc: 'Cada rebot suma un 6 % més de mal.', add: { comboStep: 0.06 } },
      { name: 'Sang freda', desc: 'Fas un 25 % més de mal als enemics atordits.', mul: { stunBonus: 1.25 } },
    ],
  },
  dalla: { name: 'La Dalla', sprite: 'dalla', ball: 'dalla_bola', r: 6.4, hp: 6, atk: 13, speed: 1, rar: 3, trail: '#8affc8', ...com('arna'), mods: { add: { streak: 1, pierce: 1 } }, desc: 'Travessa el primer enemic, i cada enemic que mates en un llançament et dona +1 d’atac.',
    perks: [
      { name: 'Tall net', desc: 'Travessa un enemic més a cada llançament.', add: { pierce: 1 } },
      { name: 'L’hora justa', desc: 'El primer cop de cada llançament fa un 30 % més de mal.', mul: { first: 1.3 } },
    ],
  },
});
// Els dibuixos (dret i en bola) que porta l'heroi ara mateix: l'Escuder, sense l'armadura, en té uns altres
export const lookOf = (h) => (h.bare ? HEROES[h.type].bare : HEROES[h.type]);

// mass: com costa d'empènyer. gold: monedes que deixa [mín, màx].
// armor: part del mal directe que rep (la resta rebota a la closca). bonk: multiplicador del mal d'estampar-lo.
// slide: com llisca quan l'empenyen (menys = més lluny). hot: no li fan res el foc ni la lava. boss: nom que surt a la barra de vida.
// entry: com entra a la sala un cap (vegeu `entrance` a render.js). eats: qui se li ennuega si l'hi estampes. quench: l'aigua el refreda.
// phase2: a mitja vida, el cap canvia de nom, de dibuix i d'atacs (els atacs són a ai.js) i crida reforços (`adds`: quins i quants).
export const ENEMIES = {
  rata: { name: 'Rata', sprite: 'rata', r: 6.5, mass: 0.8, hp: 20, gold: [1, 2], ai: 'rata' },
  ratpenat: { name: 'Ratpenat', sprite: 'ratpenat', r: 6, mass: 0.6, hp: 16, gold: [1, 2], ai: 'ratpenat', fly: true },
  ull: { name: 'Ull', sprite: 'ull', r: 6.5, mass: 1.2, hp: 26, gold: [2, 3], ai: 'ull' },
  llot: { name: 'Llot', sprite: 'llot', r: 7.5, mass: 1.6, hp: 34, gold: [2, 3], ai: 'llot' },
  llotet: { name: 'Llotet', sprite: 'llot', scale: 0.62, r: 4.6, mass: 0.5, hp: 10, gold: [0, 1], ai: 'llotet' },
  calavera: { name: 'Calavera', sprite: 'calavera', r: 6, mass: 1, hp: 22, gold: [2, 3], ai: 'calavera', hot: true },
  guardia: { name: 'Guardià', sprite: 'guardia', r: 7.5, mass: 2.4, hp: 36, gold: [3, 4], ai: 'guardia', aura: { r: 40, armor: 0.5 } },
  taut: { name: 'Taüt', sprite: 'taut', r: 8, mass: 3.4, hp: 42, gold: [3, 4], ai: 'taut' },
  enterramorts: { name: 'Enterramorts', sprite: 'enterramorts', r: 6.5, mass: 1, hp: 26, gold: [3, 4], ai: 'enterramorts', glow: '#a8f0a0' },
  banyut: { name: 'Banyut', sprite: 'banyut', scale: 1.15, r: 11, mass: 4, hp: 90, gold: [6, 9], ai: 'banyut', elite: true },

  // Pantà
  gripau: { name: 'Gripau', sprite: 'gripau', r: 7.5, mass: 1.4, hp: 30, gold: [2, 3], ai: 'gripau' },
  bolet: { name: 'Bolet', sprite: 'bolet', r: 6.5, mass: 2.2, hp: 26, gold: [2, 3], ai: 'bolet' },
  cargol: { name: 'Cargol', sprite: 'cargol', r: 7, mass: 0.7, hp: 24, gold: [2, 3], ai: 'cargol', armor: 0.2, bonk: 3, slide: 0.3 },
  mosquit: { name: 'Mosquit', sprite: 'mosquit', r: 5, mass: 0.5, hp: 16, gold: [1, 2], ai: 'mosquit', fly: true },
  trito: { name: 'Tritó', sprite: 'trito', r: 7, mass: 1.3, hp: 26, gold: [2, 3], ai: 'trito' },
  aranya: { name: 'Aranya', sprite: 'aranya', r: 7, mass: 1.1, hp: 28, gold: [2, 3], ai: 'aranya' },
  gripau_vell: { name: 'Gripau vell', sprite: 'gripau', scale: 1.5, r: 11.5, mass: 4, hp: 105, gold: [6, 9], ai: 'gripau', elite: true },

  // Brasa
  bomba: { name: 'Bomba', sprite: 'bomba', r: 6, mass: 0.9, hp: 18, gold: [1, 2], ai: 'bomba', hot: true },
  espinos: { name: 'Espinós', sprite: 'espinos', spiky: 'espinos_fora', r: 7, mass: 1.3, hp: 30, gold: [2, 3], ai: 'espinos', hot: true },
  caliu: { name: 'Caliu', sprite: 'caliu', r: 5.5, mass: 0.7, hp: 18, gold: [1, 2], ai: 'caliu', hot: true },
  follet: { name: 'Follet', sprite: 'follet', r: 5.5, mass: 0.6, hp: 20, gold: [2, 3], ai: 'follet', fly: true, hot: true, glow: '#c9a0ff' },
  braser: { name: 'Braser', sprite: 'braser', r: 8, mass: 3.2, hp: 38, gold: [3, 4], ai: 'braser', hot: true },
  espinos_gros: { name: 'Espinós gros', sprite: 'espinos', spiky: 'espinos_fora', scale: 1.5, r: 11, mass: 4, hp: 110, gold: [6, 9], ai: 'espinos', elite: true, hot: true },

  // Geoda
  // front: part del mal que entra quan el cop ve de cara al mirall (vegeu `glances` a ai.js). low: dibuix amb el mirall abaixat.
  // glow: color de la llum pròpia, que porten a l'esquena.
  mirall: { name: 'Mirall', sprite: 'mirall', low: 'mirall_baix', r: 7, mass: 1.6, hp: 30, gold: [2, 3], ai: 'mirall', front: 0.3, glow: '#d9a0ff' },
  prisma: { name: 'Prisma', sprite: 'prisma', r: 6.5, mass: 1.2, hp: 24, gold: [2, 3], ai: 'prisma', glow: '#d9a0ff' },
  reflex: { name: 'Reflex', sprite: 'reflex', r: 6.5, mass: 1, hp: 24, gold: [1, 2], ai: 'reflex', glow: '#ff6fd8' },
  diapaso: { name: 'Diapasó', sprite: 'diapaso', r: 7, mass: 2.4, hp: 34, gold: [3, 4], ai: 'diapaso', glow: '#d9a0ff' },
  mirall_gros: { name: 'Mirall major', sprite: 'mirall', low: 'mirall_baix', scale: 1.5, r: 11, mass: 4, hp: 120, gold: [7, 10], ai: 'mirall', front: 0.3, elite: true, glow: '#d9a0ff' },

  // La Torre del Rellotge
  // out: dibuix de quan surt de casa. shut: part del mal que rep mentre és tancat a dins (vegeu `closed` a sim.js)
  corda: { name: 'Soldat de corda', sprite: 'corda', r: 6.5, mass: 1.1, hp: 28, gold: [2, 3], ai: 'corda', glow: '#ffcf6b' },
  cucut: { name: 'Cucut', sprite: 'cucut', out: 'cucut_fora', r: 6.5, mass: 1, hp: 22, gold: [2, 3], ai: 'cucut', shut: 0.3, glow: '#ffcf6b' },
  engranatge: { name: 'Engranatge', sprite: 'engranatge', r: 7, mass: 1.8, hp: 30, gold: [2, 3], ai: 'engranatge', glow: '#ffcf6b' },
  sorra: { name: 'Rellotge de sorra', sprite: 'sorra', r: 7, mass: 2.6, hp: 30, gold: [3, 4], ai: 'sorra', glow: '#ffcf6b' },
  pendol: { name: 'Pèndol', sprite: 'pendol', r: 7.5, mass: 60, hp: 38, gold: [3, 4], ai: 'pendol', rooted: true, glow: '#ffcf6b' },
  corda_gros: { name: 'Capità de corda', sprite: 'corda', scale: 1.5, r: 10.5, mass: 4, hp: 110, gold: [6, 9], ai: 'corda', elite: true, glow: '#ffcf6b' },
  engranatge_gros: { name: 'Roda mestra', sprite: 'engranatge', scale: 1.5, r: 11, mass: 5, hp: 120, gold: [7, 10], ai: 'engranatge', elite: true, glow: '#ffcf6b' },

  cucut_gros: { name: 'Cucut de torre', sprite: 'cucut', out: 'cucut_fora', scale: 1.5, r: 10, mass: 4, hp: 115, gold: [7, 10], ai: 'cucut', shut: 0.35, elite: true, glow: '#ffcf6b' },

  // La Vila Buida
  // dazed: dibuix de quan és obert. ears: rebots que aguanta la Mandràgora abans de cridar; cry: fins on arriba el crit i el mal que fa
  porquet: { name: 'Porquet', sprite: 'porquet', dazed: 'porquet_cec', r: 7.5, mass: 1.5, hp: 30, gold: [2, 3], ai: 'porquet' },
  mandragora: { name: 'Mandràgora', sprite: 'mandragora', cries: 'mandragora_crida', r: 6.5, mass: 60, hp: 26, gold: [3, 4], ai: 'mandragora', rooted: true, ears: 3, cry: { r: 62, dmg: 14 } },
  porquet_gros: { name: 'Verro', sprite: 'porquet', dazed: 'porquet_cec', scale: 1.45, r: 11, mass: 4, hp: 115, gold: [7, 10], ai: 'porquet', elite: true },

  titella: { name: 'Titella', sprite: 'titella', r: 6, mass: 0.7, hp: 22, gold: [2, 3], ai: 'titella', strings: true, glow: '#ffd98a' },
  cavaller: { name: 'Cavaller de la campana', sprite: 'cavaller', r: 7.5, mass: 2, hp: 42, gold: [3, 4], ai: 'cavaller' },
  cavaller_gros: { name: 'Campaner major', sprite: 'cavaller', scale: 1.42, r: 11, mass: 4, hp: 125, gold: [7, 10], ai: 'cavaller', elite: true },

  // worn: dibuix de quan ja s'ha fos mig cos. holds: el de quan té algú encadenat. hand: on té la mà que aguanta la cadena (davant, amunt)
  cera: { name: 'Vetlladora', sprite: 'cera', worn: 'cera_fosa', r: 7, mass: 1.6, hp: 34, gold: [2, 3], ai: 'cera', hot: true, glow: '#ffbe6a' },
  grillo: { name: 'Grilló', sprite: 'grillo', holds: 'grillo_pres', hand: [17, 12.5], r: 7.5, mass: 3.2, hp: 34, gold: [2, 3], ai: 'grillo' },
  cera_gros: { name: 'Vetlladora major', sprite: 'cera', worn: 'cera_fosa', scale: 1.42, r: 10.5, mass: 4, hp: 125, gold: [7, 10], ai: 'cera', elite: true, hot: true, glow: '#ffbe6a' },

  // Caps finals
  // jail: el Carceller. Porta el davant de ferro (`front`, com els miralls) i les seves reixes l’enxampen a ell també.
  // A cada fase: arc, l’amplada del ferro; far, fins on corre; key, el que treu la clau (en mig cors)
  carceller: { name: 'El Carceller', sprite: 'carceller', dazed: 'carceller_pres', r: 13.5, mass: 6, hp: 115, gold: [26, 32], ai: 'carceller', entry: 'fosca', elite: true, front: 0.12, jail: true, arc: [3, 3.4], far: [76, 100], key: [2, 3], hand: [19, 12], glow: '#ffb35a', phase2: { name: 'El Carceller Sense Presos', sprite: 'carceller2', hand: [24, 15], dazed: 'carceller2_pres', adds: ['grillo', 2] } },
  // stone: pell de pedra. Només rep tot el mal penjat de la vora, on falta la barana
  troll: { name: 'El Troll del Peatge', sprite: 'troll', dazed: 'troll_vora', r: 13.5, mass: 6, hp: 76, gold: [24, 30], ai: 'troll', entry: 'cau', elite: true, shut: 0.45, stone: true, glow: '#ffc764', phase2: { name: 'El Troll Sense Pont', sprite: 'troll2', dazed: 'troll2_vora', adds: ['titella', 1] } },
  // straw: el cos és de palla. Mentre no li fan saltar el cap amb una carbassa, només rep `shut` del mal
  espantall: { name: 'L’Espantall', sprite: 'espantall', dazed: 'espantall_caigut', r: 13, mass: 6, hp: 92, gold: [22, 28], ai: 'espantall', entry: 'brota', elite: true, shut: 0.35, straw: true, phase2: { name: 'L’Espantall Encès', sprite: 'espantall2', dazed: 'espantall2_caigut', adds: ['porquet', 1] } },
  cucut_rei: { name: 'El Cucut Major', sprite: 'cucut_rei', out: 'cucut_rei_fora', r: 13, mass: 6, hp: 125, gold: [18, 24], ai: 'cucut_rei', entry: 'cau', elite: true, shut: 0.45, glow: '#ffcf6b', phase2: { name: 'El Cucut Desbocat', sprite: 'cucut_rei2', out: 'cucut_rei2_fora', adds: ['cucut', 2] } },
  // weights: contrapesos que cal tocar per aturar-lo. Mentre en queda cap d'alçat, només rep `shut` del mal
  rellotger: { name: 'El Gran Rellotge', sprite: 'rellotger', r: 15, mass: 60, hp: 95, gold: [26, 32], ai: 'rellotger', entry: 'brota', elite: true, rooted: true, shut: 0.35, weights: true, glow: '#ffcf6b', phase2: { name: 'El Gran Rellotge Boig', sprite: 'rellotger2', adds: ['corda', 1] } },
  // twin: el bessó que entra amb ell, a l'altra banda. link: no té vida pròpia, tot el mal que rep el perd l'altre.
  // angry: dibuixos del bessó a la segona fase
  bessons: { name: 'Els Bessons de l’Hora', sprite: 'sol', out: 'sol_despert', r: 12, mass: 60, hp: 200, gold: [28, 34], ai: 'bessons', entry: 'cau', elite: true, rooted: true, plural: true, shut: 0.35, twin: 'lluna', glow: '#ffcf6b', phase2: { name: 'Els Bessons Desfermats', sprite: 'sol2', out: 'sol2_despert', adds: ['cucut', 1] } },
  lluna: { name: 'La Lluna', sprite: 'lluna', out: 'lluna_desperta', r: 12, mass: 60, hp: 200, gold: [0, 0], ai: 'lluna', elite: true, rooted: true, shut: 0.35, link: 'bessons', glow: '#9fc4ff', angry: { sprite: 'lluna2', out: 'lluna2_desperta' } },
  campana: { name: 'La Campana Vella', sprite: 'campana', r: 13, mass: 6, hp: 185, gold: [14, 18], ai: 'campana', entry: 'cau', elite: true, fem: true, phase2: { name: 'La Campana Esquerdada', sprite: 'campana2', adds: ['ratpenat', 1] } },
  flor: { name: 'La Flor del Fang', sprite: 'flor', r: 13, mass: 60, hp: 155, gold: [16, 20], ai: 'flor', entry: 'brota', eats: 'llotet', elite: true, rooted: true, fem: true, phase2: { name: 'La Flor Desclosa', sprite: 'flor2', shut: 'flor2_tancada', adds: ['llotet', 3] } },
  forjador: { name: 'El Forjador', sprite: 'forjador', r: 13.5, mass: 6, hp: 275, gold: [20, 26], ai: 'forjador', entry: 'foc', quench: true, elite: true, hot: true, phase2: { name: 'El Forjador Roent', sprite: 'forjador2', adds: ['bomba', 2] } },
  // phase2.cracked: dibuix amb el mirall esquerdat. phase2.cracks: cops per darrere que calen per trencar-li el mirall.
  // L'Apagallums: el cap amagat, al fons de tot. `shade`: part del mal que rep quan no és dins la claror de cap fanal encès
  apagallums: { name: 'L’Apagallums', sprite: 'apagallums', lit: 'apagallums_clar', r: 13.5, mass: 6, hp: 90, gold: [40, 50], ai: 'apagallums', entry: 'fosca', elite: true, shade: 0.2, glow: '#8fb4ff', phase2: { name: 'L’Apagallums Eclipsat', sprite: 'apagallums2', lit: 'apagallums2_clar', adds: ['ratpenat', 2] } },
  mirallera: { name: 'La Mirallera', sprite: 'mirallera', low: 'mirallera_baixa', r: 13.5, mass: 6, hp: 170, gold: [24, 30], ai: 'mirallera', entry: 'vidre', elite: true, fem: true, front: 0.35, glow: '#d9a0ff', phase2: { name: 'La Mirallera Esberlada', sprite: 'mirallera2', low: 'mirallera2_baixa', cracked: 'mirallera2_esquerdada', cracks: 2, adds: ['reflex', 2] } },
};

// Campions: enemics normals que surten amb un tret afegit, més vida i més or.
//   rapid: es mou dos cops per torn · blindat: rep menys mal directe · explosiu: en morir esclata i deixa foc
export const TRAITS = {
  rapid: { name: 'Ràpid', color: '#f4d35e' },
  blindat: { name: 'Blindat', color: '#a9c0d6', armor: 0.6 },
  explosiu: { name: 'Explosiu', color: '#ff6a3c', r: 30, dmg: 14 },
};
export const GRANAT_ELIT = 2; // els que deixa cada enemic que en porta, al mode de rebots
export const CHAMP = { hp: 1.5, gold: 2, granat: 2 }; // granat: cada quants campions d'una sala en deixa un

// Radi de la claror d'un fanal encès
export const LIGHT = 46;

export const PROPS = {
  roca: { sprite: 'roca', r: 8.5, solid: true },
  columna: { sprite: 'columna', r: 7.5, solid: true },
  // Murs: rectangles (`box`: mitja amplada i mitja alçada). Travessat i dempeus
  mur: { sprite: 'mur', r: 6, solid: true, box: [26, 5.5] },
  mur_dret: { sprite: 'mur_dret', r: 6, solid: true, box: [5.5, 22] },
  cristall: { sprite: 'cristall', r: 6, solid: true, boom: { r: 34, dmg: 16, push: 220 } },
  gerra: { sprite: 'gerra', r: 5, breakable: true, gold: [1, 3] },
  // Runa: un tros de volta que fa caure la Campana. Para les envestides, i qui hi topa queda atordit
  runa: { sprite: 'runa', r: 8.5, solid: true },
  // Bronze: la campana que piquen els bessons. L'heroi hi rebota fort
  bronze: { sprite: 'bronze', r: 10, solid: true, bump: 150 },
  // Bóta d'aigua: en trencar-la deixa un bassal que apaga el foc i refreda el Forjador. water: radi del bassal
  bota: { sprite: 'bota', r: 7, breakable: true, water: 34 },
  bolet_salt: { sprite: 'bolet_salt', r: 7.5, solid: true, bump: 150 },
  // Drusa: un pom d'agulles. thorn: mig cors que perd l'heroi si hi rebota. bonk: multiplicador del mal d'estampar-hi un enemic
  drusa: { sprite: 'drusa', r: 7, solid: true, thorn: 1, bonk: 2.5 },
  // Fanal de peu: l'heroi l'encén en tocar-lo. `lamp`: torns que crema. La seva claror arriba fins a LIGHT
  fanal: { sprite: 'fanal', on: 'fanal_ences', r: 6.5, solid: true, lamp: 3 },
  cofre: { sprite: 'cofre', used: 'cofre_obert', r: 8, solid: true, use: 'cofre', once: true },
  font: { sprite: 'font', used: 'font_seca', r: 9, solid: true, use: 'font', once: true, heal: 4 },
  mercader: { sprite: 'mercader', r: 8.5, solid: true, use: 'botiga' },
  // Altar: s'hi deixa vida a canvi d'una relíquia (el panell el porta main.js). `calm`: només es pot fer servir amb la sala neta
  altar: { sprite: 'altar', used: 'altar_usat', r: 9, solid: true, use: 'altar', calm: true },
  // Gent del camí (vegeu TROBADES a run.js) i els seus trastos
  erico: { sprite: 'erico', r: 9, solid: true, use: 'trobada' },
  casera: { sprite: 'casera', r: 9, solid: true, use: 'trobada' },
  fornal: { sprite: 'fornal', r: 10, solid: true, use: 'trobada' },
  taula_te: { sprite: 'taula_te', r: 7, solid: true },
  llit: { sprite: 'llit', r: 7, solid: true, box: [14, 6] },
  carbo: { sprite: 'carbo', r: 7.5, solid: true },
  // Contrapès del Gran Rellotge: l'heroi l'abaixa en tocar-lo
  pes: { sprite: 'pes', down: 'pes_avall', r: 7, solid: true, weight: true },
  // L'armadura que l'Escuder deixa plantada (vegeu `plant` a sim.js)
  armadura: { sprite: 'escuder_arm', r: 6.3, solid: true, suit: true },
  // Secret: un tros de paret esquerdada. L'heroi l'obre a cops i a dins hi ha or i un granat
  esquerda: { sprite: 'esquerda', worn: 'esquerda_tocada', r: 7, solid: true, hits: 2, gold: [10, 15], granats: 2 },
  // Carbassa: l'heroi la pica i surt rodolant contra qui trobi (vegeu `rollers` a sim.js). roll: què pesa; wear: xocs que aguanta
  carbassa: { sprite: 'carbassa', worn: 'carbassa_tocada', ball: 'carbassa_bola', r: 7.5, solid: true, roll: 0.9, wear: 3, gold: [1, 3] },
  // Reixes de la Presó: cada cop que l'heroi s'atura, les alçades baixen i les abaixades pugen (vegeu `swap` a sim.js).
  // low: dibuix de quan és avall, un rail a terra
  barrots: { sprite: 'barrots', low: 'barrots_baix', r: 6, solid: true, box: [22, 3], gate: true },
  barrots_dret: { sprite: 'barrots_dret', low: 'barrots_dret_baix', r: 6, solid: true, box: [3, 22], gate: true },
  // Una gàbia que deixa caure el Carceller
  gabia: { sprite: 'gabia', r: 9, solid: true },
  // El foc de la Vetlla: qui el toca s'escalfa i, en aquell llançament, pica més fort (vegeu HEAT a sim.js)
  foc_viu: { sprite: 'foguera', r: 8, solid: true, warm: true, heat: true, bump: 110 },
};

// Perills fixos del terra. dmg: mig cors que treu a l'heroi si s'hi atura. hurts: mal als enemics que hi són a sobre.
// period 2: només piquen un torn de cada dos.
export const TRAPS = {
  punxes: { r: 10.5, dmg: 1, hurts: 14, period: 2 },
  lava: { r: 15, dmg: 1, hurts: 10, period: 1, hot: true },
  // Roda dentada: no fa mal, però corba el camí de tot el que hi passa per sobre. turn: quant gira per cada unitat de camí
  roda: { r: 17, dmg: 0, turn: 0.075 },
};

// Consells que surten les primeres vegades que apareix cada cosa
export const TIPS = {
  gripau: 'El rauc del gripau no arriba a tocar d’ell',
  bolet: 'Colpeja el bolet perquè el núvol no creixi',
  cargol: 'El cargol només es trenca si l’estampes',
  bomba: 'La bomba esclata quan el compte arriba a zero',
  espinos: 'No toquis l’espinós amb les punxes fora',
  punxes: 'Les punxes surten un torn sí i un no',
  lava: 'No t’aturis damunt la lava',
  bolet_salt: 'Els bolets verds et fan rebotar més fort',
  ull: 'El raig de l’ull gira cada torn',
  llot: 'Els bassals de llot et frenen',
  guardia: 'El guardià protegeix els enemics del seu cercle',
  taut: 'Del taüt surten rates fins que el trenques',
  mosquit: 'No acabis el llançament dins del cercle del mosquit',
  trito: 'El tritó escup tres línies cap on ets',
  caliu: 'El caliu deixa foc allà d’on surt',
  braser: 'El braser cura els enemics del cercle verd',
  mirall: 'El mirall para els cops de cara: pica’l per darrere',
  prisma: 'El raig del prisma rebota a la paret',
  reflex: 'El reflex salta a l’altra banda quan el toques',
  diapaso: 'Com més rebotes, més fort canta el diapasó',
  drusa: 'No rebotis a la drusa: estampa-hi els enemics',
  corda: 'El soldat de corda s’atura cada quatre torns: aprofita-ho',
  cucut: 'Pica el cucut quan surt de casa',
  engranatge: 'L’engranatge només va en línia recta',
  sorra: 'Quan s’acaba la sorra, tots els enemics es curen',
  pendol: 'El pèndol canvia de costat a cada torn',
  roda: 'Les rodes dentades corben el teu camí',
  rellotger: 'Toca els contrapesos per aturar el Gran Rellotge',
  enterramorts: 'L’Enterramorts torna a aixecar els caiguts: comença per ell',
  foc_viu: 'Toca el foc: en aquell llançament piques més fort',
  aranya: 'Una teranyina t’atura en sec, però es trenca',
  follet: 'El Follet encén el terra allà on t’atures: no hi tornis',
  bessons: 'Toca tots dos bessons en un mateix llançament',
  campana: 'Posa una pedra entre la Campana i tu: hi toparà',
  flor: 'Estampa un llotet contra la Flor i se li ennuegarà',
  forjador: 'Trenca una bóta d’aigua a prop del Forjador',
  apagallums: 'Toca un fanal: a la claror rep tot el mal',
  campio: 'Els campions porten un tret i deixen més or',
  esquerda: 'Una paret esquerdada amaga un tresor: pica-hi dos cops',
  altar: 'Neteja la sala: després, l’altar et canvia vida per una relíquia',
  carbassa: 'Pica una carbassa: rodola i fa mal a qui troba',
  porquet: 'Aparta’t del Porquet: si topa amb la paret, l’olla li tapa els ulls',
  mandragora: 'Si rebotes més de tres cops, la Mandràgora crida i caus en sec',
  espantall: 'Fes-li saltar el cap amb una carbassa',
  barana: 'On falta la barana s’hi cau: fes que hi caiguin ells',
  titella: 'La Titella salta d’una marca a l’altra a cada rebot teu',
  cavaller: 'Si fas sonar la campana, tots els altres fan un pas cap a tu',
  troll: 'Fes que el Troll envesteixi cap on falta la barana',
  reixa: 'Cada cop que t’atures, les reixes canvien: no et quedis damunt d’un rail amb fletxes',
  cera: 'La Vetlladora es fon tota sola, però pren vida als altres',
  grillo: 'Si el Grilló t’encadena, pica’l i et deixarà anar',
  carceller: 'Fes que el Carceller trepitgi un rail: la reixa l’enxamparà',
};
