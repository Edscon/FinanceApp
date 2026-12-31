// eixam-fosos.js — L'Eixam: els artefactes que surten de fondre'n dos. Qualsevol parella en fa un de nou, amb nom, icona i una manera de fer pròpia.
//
// Dues armes: la primera hi posa la forma (el que ataca) i la segona, l'efecte: el que passa allà on la forma pica (EFECTE).
// Una arma i un talismà: l'arma guanya un tret (TRET), i el talismà continua fent el que feia.
// Dos talismans: tots dos continuen fent el que feien i, a més, quan passa una cosa, la del primer, en surt una altra, la del segon (QUAN i PASSA).
// Les setze parelles de RECEPTES tenen fusió pròpia i no passen per aquí. Només regles i textos: qui ho dibuixa és eixam-dibuix.js.
import { ARTEFACTES, RECEPTES, FOES, MENES, reaccioDe, recepta } from './eixam-dades.js';
import { COFRE } from './eixam-troballes.js';
import { MILLORES } from './eixam-pujades.js';
import { T, tr, put } from './i18n.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const ult = (v) => (Array.isArray(v) ? v[v.length - 1] : v); // un artefacte fos sempre és a nivell 3

// Quin dels dos hi posa la forma: de dues armes, la que surt abans; una arma, sempre davant d'un talismà; i de dos talismans, el que té el millor «quan»
export const ARMES = ['orbes', 'ganivet', 'destral', 'baldufa', 'tall', 'fona', 'fantasma', 'oliba', 'gola', 'martell', 'carambell', 'espurna', 'ballesta', 'cometa', 'rusc', 'tro', 'encenser', 'oli', 'pou', 'polvora', 'ninot', 'escut'];
export const TALISMANS = ['espines', 'metxa', 'cor', 'pota', 'botes', 'mussol', 'trevol', 'pedra', 'bossa', 'pic', 'ratxa', 'emboscada', 'guant', 'bena', 'malla', 'esquitx', 'bessona', 'molla', 'rellotge'];
const ORDRE = Object.fromEntries([...ARMES, ...TALISMANS].map((id, i) => [id, i]));
export const ordena = (ids) => [...ids].sort((a, b) => ORDRE[a] - ORDRE[b]);
// El nom de dins d'un artefacte: el seu id o, si és fos de dos, tots dos amb un «+»
export const idDe = (a) => a.ids.join('+');
export const esFos = (id) => id.includes('+') && id.split('+').every((x) => ARTEFACTES[x]);
export const parts = (id) => id.split('+');
// De quins dos surt una fusió, tingui recepta o no; i quina surt d'aquests dos
export const fetaDe = (id) => (Object.hasOwn(RECEPTES, id) ? RECEPTES[id].from : parts(id));
export const queSurt = (a, b) => recepta(a, b) || ordena([a, b]).join('+');
const deTalismans = (ids) => ids.length > 1 && !!ARTEFACTES[ids[0]].tal;

// cada: els segons que triga a carregar-se un efecte (se'n guarden fins a `max`; vegeu `carrega`). part: quina part del mal de l'artefacte fa cada un.
// r: quina part de l'abast que tindria sol. alhora: quants n'hi pot haver al camp
export const FOS = {
  espurna: { cada: 0.28, max: 5, part: 1.2, far: 58 },
  baldufa: { cada: 0.6, max: 4, part: 1.2, salts: 0.57, alhora: 7 },
  polvora: { cada: 0.75, max: 4, part: 0.8, r: 0.78, push: 80 },
  tro: { cada: 1, max: 3, part: 0.9, r: 0.56, stun: 0.35, push: 40 },
  martell: { cada: 0.6, max: 4, part: 0.95, lluny: 62, ample: 13 },
  escut: { cada: 0.45, max: 4, dmg: 16, n: 3, avanca: 0.7 }, // dmg: el de cada estella, per cada vegada que l'escut multiplica el toc. avanca: els segons que es refà abans amb cada cop
  tall: { cada: 0.5, max: 3, part: 0.85, r: 0.46 },
  oli: { cada: 0.8, max: 3, part: 1.2, r: 1, life: 2.2, alhora: 7 },
  fona: { cada: 0.5, max: 4, part: 1.15 },
  cometa: { cada: 0.75, max: 4, part: 1.2, r: 0.9 },
  ganivet: { cada: 0.5, max: 4, part: 1.15 },
  fantasma: { cada: 0.9, max: 3, part: 1, life: 2.4, alhora: 6 },
  rusc: { cada: 0.35, max: 4, part: 2.2, van: 3 },
  oliba: { cada: 1, max: 2, part: 1.25 },
  encenser: { cada: 0.9, max: 3, part: 1.2, r: 0.5, life: 2.6, alhora: 5 },
  carambell: { cada: 0.4, max: 5, part: 0.8, r: 0.85 },
  destral: { cada: 0.8, max: 3, part: 0.8, alhora: 7 },
  gola: { cada: 0.8, max: 3, part: 1.1, r: 0.72, T: 0.5, alhora: 5 },
  ballesta: { cada: 0.5, max: 4, part: 1.5 },
  pou: { cada: 1.4, max: 2, part: 1.3, r: 0.66, T: 1.5, alhora: 3 },
  ninot: { cada: 1.4, max: 2, part: 0.75, r: 0.85, T: 1.3, crida: 46, alhora: 4 },
  // Els trets que un talismà dona a una arma
  molla: { part: 0.5, t: 0.16 },
  guant: { cada: 0.05, max: 8, push: 95, stun: 0.2, mal: 1.65 },
  espines: { part: 0.5, T: 3 },
  cor: { cada: 45 },
  bena: { T: 6, pressa: 2, mal: 1.4 },
  pedra: { mes: 0.07, max: 14 },
  bossa: { mes: 1 },
  pic: { mes: 1 },
  esquitx: { cada: 0.2, max: 4, part: 0.32, r: 22 },
  ratxa: { mes: 0.01, max: 1.5 },
  emboscada: { mes: 3 },
  botes: { pressa: 2, mal: 1.6 },
  mussol: { mes: 1.5, lluny: 95 },
  trevol: { prob: 0.2, cada: 0.1, max: 3, part: 1.5, far: 74 },
  bessona: { n: 2, mal: 1.6 }, // mal: el de les que no en llancen uns quants
  malla: { cada: 40, max: 1 },
  metxa: { cada: 0.3, max: 4, r: 24, dmg: 20, push: 70 },
  pota: { prob: 0.1, mal: 7 },
  rellotge: { cada: 0.16, max: 1, T: 0.5, r: 0.42 }, // aquí, `cada`, `T` i `r` són la part dels que té el rellotge tot sol
};
// Les xifres que té de debò un efecte, a partir de les de l'artefacte que el fa, amb tot el que li ha millorat (q): les mateixes que es llegeixen a les targetes
const DE_XIFRA = {
  espurna: (q) => ({ salts: 3 + Math.floor(Math.max(0, ult(q.salts) - 5) / 2) + 2 * (q.n - 1) }),
  baldufa: (q, k) => ({ salts: Math.round(ult(q.salts) * k.salts), n: q.n }),
  polvora: (q) => ({ n: q.n }),
  martell: (q, k) => ({ r: k.ample * (ult(q.r) / 32) }),
  escut: (q, k) => ({ dmg: k.dmg * ult(q.touch), touch: ult(q.touch) }),
  tall: (q) => ({ n: 1 + q.n }),
  fona: (q) => ({ n: 3 + Math.floor(Math.max(0, ult(q.n) - 13) / 2), pierce: Math.max(1, ult(q.pierce) - 1) }),
  cometa: (q) => ({ n: q.n }),
  ganivet: (q) => ({ n: 3 + Math.max(0, ult(q.n) - 4), pierce: Math.max(0, ult(q.pierce) - 1) }),
  fantasma: (q) => ({ n: q.n }),
  rusc: (q) => ({ n: ult(q.n) }),
  oliba: (q) => ({ n: q.n, r: ult(q.r) }),
  destral: (q) => ({ n: q.n }),
  gola: (q) => ({ n: q.n }),
  ballesta: (q) => ({ n: q.n, pierce: ult(q.pierce) + 1 }),
  pou: (q) => ({ n: q.n }),
  ninot: (q) => ({ n: q.n }),
  // Amb més puntes, la glaçada és més ampla
  carambell: (q, k) => ({ r: ult(q.r) * k.r * (1 + 0.12 * (ult(q.n) - 3)), fred: ult(q.fred), gel: ult(q.gel) }),
};
export function efecte(id, q) {
  const k = FOS[id];
  const x = { cd: k.cada * (q.cd ? ult(q.cd) / ult(ARTEFACTES[id].q.cd) : 1) };
  if (q.dmg) x.dmg = ult(q.dmg) * k.part;
  if (q.r && k.r) x.r = ult(q.r) * k.r;
  return Object.assign(x, DE_XIFRA[id] && DE_XIFRA[id](q, k));
}

// Una fusió de dues menes fa més forta la seva reacció: quina part de més pica, i quant triga a poder tornar a passar. Si totes dues són de la mateixa mena, no
// en tenen cap: la forma pica `igual` vegades el que picaria sola, en lloc de `forma`
export const CASA = { mal: 0.6, cd: 0.6 };
export const PICA = { forma: 1.5, igual: 2 };
// Els que sols van a poc a poc, fosos amb una altra arma ataquen més sovint: si no, l'efecte no es veuria gaire
export const PRESSA = { polvora: 1.55, oliba: 1.35, tro: 1.5, cometa: 1.45, oli: 1.25, rusc: 1.2, carambell: 1.2, tall: 1.12, martell: 1.1, destral: 1.15, gola: 1.25, ballesta: 1.2, pou: 1.35, ninot: 1.5 };
export const pica = (ids) => (ids.length < 2 ? 1 : ARTEFACTES[ids[0]].mena && ARTEFACTES[ids[0]].mena === ARTEFACTES[ids[1]].mena ? PICA.igual : PICA.forma);
// La reacció que fa més forta un artefacte fos, si en té
export function reaccioCasa(a) {
  const d = RECEPTES[a.ids[0]];
  const [m, n] = d ? [d.mena, d.segona] : a.ids.map((id) => ARTEFACTES[id].mena);
  return m && n && m !== n ? reaccioDe(m, n) : null;
}
// Dos talismans. QUAN: cada quant passa (cops, morts, segons o passos, segons quin sigui). PASSA: el que en surt i, com a mínim, quants segons han de passar entre dues vegades (cd)
export const QUAN = { espines: 1, cor: 1, botes: 240, mussol: 1.8, trevol: 12, pedra: 1, bossa: 16, pic: 40, ratxa: 10, emboscada: 30, guant: 20, bena: 8, esquitx: 20, molla: 8, bessona: 1, malla: 1, metxa: 1, pota: 1 };
export const PASSA = {
  cor: { cd: 10, n: 1 },
  botes: { cd: 5, T: 3, spd: 0.4 },
  mussol: { cd: 5 },
  trevol: { cd: 7, T: 3, crit: 0.5 },
  pedra: { cd: 7, T: 4, dmg: 0.6 },
  bossa: { cd: 6, n: 7, part: 0.06 },
  pic: { cd: 8 },
  ratxa: { cd: 7, T: 5, touch: 2 },
  emboscada: { cd: 7 },
  guant: { cd: 4, r: 78, dmg: 26, push: 280, stun: 0.4 },
  bena: { cd: 8, T: 1.5 },
  esquitx: { cd: 3, r: 66, dmg: 44, push: 90 },
  molla: { cd: 7, T: 4, cad: 0.5 },
  rellotge: { cd: 7, T: 1.2, cap: 0.35 },
  bessona: { cd: 5 },
  malla: { cd: 14 },
  metxa: { cd: 6, n: 8, lluny: 50, r: 24, dmg: 32, push: 90 },
  pota: { cd: 20 },
};

// El color que el segon dona a tot el que fa el primer: el de la seva mena o, si és un talismà que no en té, el seu
const COLOR = {
  molla: '#8fb8d8', guant: '#aeb9c6', cor: '#ff6f8a', bena: '#ff5a4a', pedra: '#9db0c8', bossa: '#d0935a', pic: '#ffcf4a', esquitx: '#5fc8ff', ratxa: '#ff8a3a', emboscada: '#9a7ad0', botes: '#a4c878', mussol: '#f4c64a', trevol: '#5fd06a', rellotge: '#e6c078',
  bessona: '#d8d2c4', malla: '#b4c0cc', metxa: '#ffab4a', pota: '#c9a27c',
};
export const colorFos = (id) => COLOR[id] || MENES[ARTEFACTES[id].mena].color;

// ---------- Com se'n diu i com s'explica ----------

// El nom és el de la forma i, al darrere, el que hi posa l'altre: «Orbes de tro». En anglès va al revés: «Thunder orbs»
export const NOM = {
  orbes: 'Orbes', ganivet: 'Ganivet', baldufa: 'Baldufa', tall: 'Segadora', fona: 'Fona', fantasma: 'Fantasma', oliba: 'Òliba', martell: 'Martell', carambell: 'Caramell', espurna: 'Llampec', cometa: 'Cometa', rusc: 'Rusc',
  tro: 'Tro', encenser: 'Encenser', oli: 'Oli', polvora: 'Barril', escut: 'Escut', espines: 'Capa', cor: 'Cor', botes: 'Botes', mussol: 'Ull', trevol: 'Trèvol', pedra: 'Pedra', bossa: 'Bossa', pic: 'Pic', ratxa: 'Ratxa',
  emboscada: 'Emboscada', guant: 'Guant', bena: 'Bena', esquitx: 'Esquitx', molla: 'Molla',
  destral: 'Destral', gola: 'Gola', ballesta: 'Ballesta', pou: 'Pou', ninot: 'Ninot', bessona: 'Calavera', malla: 'Malla', metxa: 'Metxa', pota: 'Pota',
};
export const DE = {
  ganivet: 'de ganivets', baldufa: 'de baldufa', tall: 'de tall', fona: 'de fona', fantasma: 'd’esperits', oliba: 'd’òliba', martell: 'de ferrer', carambell: 'de glaç', espurna: 'de llamp', cometa: 'd’estels', rusc: 'd’abelles',
  tro: 'de tro', encenser: 'de fum', oli: 'de foc', polvora: 'de pólvora', escut: 'd’os', cor: 'de vidre', botes: 'de caminant', mussol: 'de mussol', trevol: 'de trèvol', pedra: 'd’esmolet', bossa: 'de cuir', pic: 'de miner',
  ratxa: 'de ratxa', emboscada: 'd’emboscada', guant: 'de ferro', espines: 'd’espines', bena: 'de ràbia', esquitx: 'd’esquitx', molla: 'de molla', rellotge: 'de rellotge',
  destral: 'de llenyataire', gola: 'de drac', ballesta: 'de virots', pou: 'sense fons', ninot: 'de palla', bessona: 'de bessons', malla: 'de malla', metxa: 'de metxa', pota: 'de la sort',
};
export const FORMA = {
  orbes: 'Orbes que giren i piquen qui toquen.',
  ganivet: 'Ganivets que van cap als enemics més propers.',
  baldufa: 'Una baldufa que va d’un enemic a l’altre.',
  tall: 'Una dalla enorme que talla el que tens al davant.',
  fona: 'Pedres que surten totes alhora quan t’atures.',
  fantasma: 'Esperits que travessen els enemics.',
  oliba: 'Una òliba que es llança sobre els més forts.',
  martell: 'Cops amples que ho envien tot lluny.',
  carambell: 'Puntes de glaç que esclaten.',
  espurna: 'Llampecs que salten d’un enemic a l’altre.',
  cometa: 'Estels que cauen damunt dels enemics.',
  rusc: 'Abelles que s’enganxen i piquen sense parar.',
  tro: 'Quan t’atures, una ona pica tot el que tens a prop.',
  encenser: 'Un fum que t’envolta i crema qui hi entra.',
  oli: 'Bassals que cremen qui els trepitja.',
  polvora: 'Barrils que esclaten quan algú els toca.',
  escut: 'Un escut que para els trets i, de tant en tant, un cop sencer.',
  destral: 'Una destral que travessa tothom i torna a la mà.',
  gola: 'Una calavera de drac que escup foc.',
  ballesta: 'Una ballesta plantada que dispara sola.',
  pou: 'Un pou que xucla els enemics i els rosega.',
  ninot: 'Un ninot que enganya els enemics i peta.',
};
export const EFECTE = {
  espurna: 'En picar, salten llampecs als del costat.',
  baldufa: 'En picar, en surt una baldufa que continua sola.',
  polvora: 'Allà on pica, esclata.',
  tro: 'Allà on pica, un tro atordeix tothom.',
  martell: 'Qui rep el cop surt volant i s’endú els altres.',
  escut: 'En picar, en salten estelles d’os, i l’escut es refà abans.',
  tall: 'Allà on pica, un tall en creu.',
  oli: 'Allà on pica, hi queda foc.',
  fona: 'En picar, en surten pedres cap a tot arreu.',
  cometa: 'Allà on pica, hi cau un estel.',
  ganivet: 'En picar, en surten tres ganivets.',
  fantasma: 'De qui rep el cop en surt un esperit.',
  rusc: 'Les abelles s’abraonen sobre qui rep el cop.',
  oliba: 'L’òliba cau sobre qui rep el cop.',
  encenser: 'Allà on pica, hi queda un núvol de fum roent.',
  carambell: 'Qui rep el cop es gela.',
  destral: 'En picar, en surt una destral que torna.',
  gola: 'En picar, en surt una flamarada.',
  ballesta: 'En picar, un virot ho travessa tot.',
  pou: 'Allà on pica, s’obre un pou que els xucla.',
  ninot: 'Allà on pica, hi queda un ninot que peta.',
};
export const TRET = {
  molla: 'Cada cop rebota i torna a picar.',
  guant: 'Cada cop és de ferro: pica més fort, empeny i atordeix.',
  espines: 'Cada cop enverina.',
  cor: 'Cada {n} enemics que mata, et cura mig cor.',
  bena: 'Quan et toquen, s’enfurisma: una estona ataca el doble de pressa.',
  pedra: 'Com més pica el mateix, més mal li fa. Trenca closques.',
  bossa: 'Els enemics que mata deixen el doble de llum.',
  pic: 'Els enemics que mata deixen el doble de monedes.',
  esquitx: 'Cada cop esquitxa els del costat.',
  ratxa: 'Es fa més fort amb cada mort, fins que et toquen.',
  emboscada: 'El primer cop a cada enemic fa el triple de mal.',
  botes: 'Mentre camines, ataca el doble de pressa.',
  mussol: 'Com més lluny és l’enemic, més mal li fa.',
  trevol: 'De tant en tant, un cop salta a un altre enemic.',
  rellotge: 'De tant en tant, un cop atura el temps allà on pica.',
  bessona: 'En surten dos més cada vegada.',
  malla: 'Cada {n} enemics que mata, para el cop següent.',
  metxa: 'Els enemics que mata esclaten.',
  pota: 'Un de cada deu cops fa set vegades més mal.',
};
// La Calavera bessona, amb una arma que no en llança uns quants
export const TRET_SOL = { bessona: 'Pica un 60 % més fort.' };
export const QUAN_ES = {
  espines: 'Quan et toquen',
  cor: 'Quan et cures',
  botes: 'Cada cent passos',
  mussol: 'Quan t’estàs quiet un moment',
  trevol: 'Cada dotze crítics',
  pedra: 'Amb cada molinet ben carregat',
  bossa: 'Cada setze cuques de llum',
  pic: 'Cada quaranta enemics morts',
  ratxa: 'Cada deu reaccions seguides',
  emboscada: 'Cada trenta enemics que toques per primer cop',
  guant: 'Cada vint enemics que toca el molinet',
  bena: 'Després de vuit segons sense cap cop',
  esquitx: 'Cada vint esclats',
  molla: 'Cada vuit segons',
  bessona: 'Cada cop que puges de nivell',
  malla: 'Quan la malla et para mal',
  metxa: 'Quan cau un enemic fort',
  pota: 'Cada cofre que obres',
};
export const PASSA_QUE = {
  cor: 'et cures mig cor',
  botes: 'corres molt més durant tres segons',
  mussol: 'tota la llum del camp ve cap a tu',
  trevol: 'la meitat dels cops són crítics durant tres segons',
  pedra: 'fas un 60 % més de mal durant quatre segons',
  bossa: 'cau un grapat de cuques de llum',
  pic: 'cau una moneda',
  ratxa: 'el molinet pica el triple durant cinc segons',
  emboscada: 'tots els enemics tornen a rebre el primer cop',
  guant: 'una onada ho empeny tot enfora',
  bena: 'no et poden fer mal durant un segon i mig',
  esquitx: 'un gran esclat pica tot el que tens a prop',
  molla: 'tot ataca un 50 % més de pressa durant quatre segons',
  rellotge: 'els enemics s’aturen un instant',
  bessona: 'tots els artefactes ataquen alhora',
  malla: 'el cop següent no et fa res',
  metxa: 'una rotllana d’esclats et volta',
  pota: 'cau un cor o un imant',
};
export const nomDe = (a) => (a.ids.length > 1 ? nom(a.ids) : tr((ARTEFACTES[a.ids[0]] || RECEPTES[a.ids[0]]).name)); // el d'un artefacte que es porta, ja traduït
export const descDe = (a) => (a.ids.length > 1 ? explica(a.ids) : tr((ARTEFACTES[a.ids[0]] || RECEPTES[a.ids[0]]).desc));
export const nom = (ids) => {
  const t = T('{a} {b}', { a: tr(NOM[ids[0]]), b: tr(DE[ids[1]]) });
  return put(t.charAt(0) + t.slice(1).toLowerCase());
};
// Si una arma en llança uns quants
export const moltes = (id) => MILLORES[id].k.includes('n');
// Què fa un de fos, en una o dues frases
export function explica(ids) {
  const [f, e] = ids;
  if (deTalismans(ids)) return T('{a}, {b}.', { a: tr(QUAN_ES[f]), b: tr(PASSA_QUE[e]) });
  return `${tr(FORMA[f])} ${ARTEFACTES[e].tal ? T((!moltes(f) && TRET_SOL[e]) || TRET[e], { n: FOS[e].cada }) : tr(EFECTE[e])}`;
}

// ---------- Les regles ----------

// El que se'n desa. c i t: quants efectes hi ha carregats de cada, i quan es van comptar. n: el que porten comptat els que compten coses. ara: fins quan
// s'han d'esperar els de dos talismans. ecos: els cops que han de tornar. rabia: fins quan dura. mes: fins quan dura cada cosa que un «quan» fa pujar. cota: si el cop següent no farà res
export const nous = () => ({ c: {}, t: {}, n: {}, ara: {}, ecos: [], rabia: 0, mes: {}, net: 0, quiet: 0, on: null, puja: 0, cota: 0 });

// Quins fosos es porten. de: per qui ataca. quan: els de dos talismans, pel seu «quan». re: les reaccions que fan més fortes. x: les xifres de cada efecte
export function apunta(s) {
  const F = { de: {}, quan: {}, re: {}, x: {}, algun: false };
  for (const a of s.slots) {
    if (a.ids.length < 2 && !a.own) continue;
    const re = reaccioCasa(a);
    if (re) F.re[re] = (F.re[re] || 1) + CASA.mal;
    if (a.own) continue;
    F.algun = true;
    F[deTalismans(a.ids) ? 'quan' : 'de'][a.ids[0]] = a;
    if (!ARTEFACTES[a.ids[1]].tal) F.x[a.ids[1]] = efecte(a.ids[1], s.q[a.ids[1]]);
  }
  s.fos = F;
}
// El que pugen una estona els «quan», a les xifres de l'heroi
export function suma(s, st) {
  const { mes } = s.fu;
  for (const [id, k] of [['molla', 'cad'], ['pedra', 'dmg'], ['trevol', 'crit'], ['botes', 'spd'], ['ratxa', 'touch']]) if (mes[id] > s.t) st[k] += PASSA[id][k];
}

const LENTS = { orbes: 1, escut: 1 }; // els que piquen de tocar: no poden anar més de pressa, i piquen més fort

// U: el que cal del motor (vegeu eixam.js): near, hurt, closest, seen, heal, or, blast, zap, comet, shot, gem, cuca, pick, stats, forca, segD, glaca, esclofolla, abella, giny (vegeu eixam-ginys.js)
export function fosos(U) {
  // Si n'hi ha cap a punt. Se'n carrega un cada `cada` segons i se'n guarden fins a `max`: així, el que pica molts cops i el que en fa pocs valen el mateix
  function carrega(s, id, cada, max) {
    const F = s.fu;
    const ple = F.c[id] === undefined ? max : Math.min(max, F.c[id] + ((s.t - F.t[id]) * s.st.cad) / cada);
    F.t[id] = s.t;
    F.c[id] = ple < 1 ? ple : ple - 1;
    return ple >= 1;
  }
  const diu = (s, id, x, y, o) => s.events.push({ t: 'fos', id, x, y, ...o });
  // Cap enfora: des de l'heroi cap a on és l'enemic
  function enfora(s, e) {
    const dx = e.x - s.hero.x;
    const dy = e.y - s.hero.y;
    const d = hyp(dx, dy);
    return d > 1 ? [dx / d, dy / d] : [1, 0];
  }

  // Què passa allà on la forma pica. x: les xifres de l'efecte (vegeu `efecte`); k: les de FOS. Si no té contra qui anar, retorna false i no es gasta
  const FA = {
    espurna(s, a, e, x, k) {
      const vist = [e.id];
      let [x0, y0] = [e.x, e.y];
      for (let i = 0; i < x.salts; i++) {
        const f = U.closest(s, x0, y0, k.far, vist) || (!i && !e.dead ? e : null);
        if (!f) break;
        vist.push(f.id);
        U.zap(s, x0, y0 - (f === e ? 40 : 0), f, x.dmg, 'espurna');
        [x0, y0] = [f.x, f.y];
      }
      return vist.length > 1;
    },
    baldufa(s, a, e, x, k) {
      if (s.tops.filter((t) => t.by === 'baldufa').length >= k.alhora + 2 * (x.n - 1)) return false;
      for (let i = 0; i < x.n; i++) s.tops.push({ x: e.x, y: e.y, left: x.salts, dmg: x.dmg, to: 0, last: [], life: 3, by: 'baldufa' });
    },
    polvora(s, a, e, x, k) {
      const [c, g] = enfora(s, e);
      for (let i = 0; i < x.n; i++) U.blast(s, e.x + c * 16 * i, e.y + g * 16 * i, x.r, x.dmg, { by: 'polvora', push: k.push });
    },
    tro: (s, a, e, x, k) => U.blast(s, e.x, e.y, x.r, x.dmg, { by: 'tro', push: k.push, stun: k.stun }),
    // Surt volant enfora, i tothom que troba pel camí rep el mateix cop
    martell(s, a, e, x, k) {
      const [c, g] = enfora(s, e);
      const lluny = k.lluny * (e.mass >= 5 ? 0.4 : 1) * s.st.area;
      const to = [e.x + c * lluny, e.y + g * lluny];
      const ample = x.r * s.st.area;
      const L = [];
      U.near(s, e.x + (c * lluny) / 2, e.y + (g * lluny) / 2, lluny / 2 + ample, (f) => U.segD(f.x, f.y, [e.x, e.y], to) < ample + f.r && L.push(f));
      for (const f of L) U.hurt(s, f, x.dmg, { by: 'martell', kx: c * (f === e ? 280 : 130), ky: g * (f === e ? 280 : 130), stun: 0.15 });
      diu(s, 'martell', e.x, e.y, { x1: to[0], y1: to[1] });
    },
    // En salten estelles d'os, i l'escut es refà una mica
    escut(s, a, e, x, k) {
      if (!a.shield) a.cd.shield -= k.avanca;
      const [c, g] = enfora(s, e);
      const a0 = Math.atan2(g, c);
      const sol = !U.closest(s, e.x, e.y, 80, [e.id]);
      for (let i = 0; i < k.n; i++) U.shot(s, 'os', e.x, e.y, a0 + (i - (k.n - 1) / 2) * 0.5, 190, x.dmg, { by: 'escut', pierce: 1, r: 3.6, push: 40, life: 0.42, hit: sol ? [] : [e.id] });
    },
    tall(s, a, e, x) {
      const r = x.r * s.st.area;
      U.near(s, e.x, e.y, r, (f) => U.hurt(s, f, x.dmg * (1 + 0.5 * (x.n - 2)), { by: 'tall' }));
      diu(s, 'tall', e.x, e.y, { r, n: x.n, an: s.rnd() * TAU });
    },
    oli(s, a, e, x, k) {
      const r = x.r * s.st.area;
      const L = s.pools.filter((p) => p.by === 'oli');
      if (L.length >= k.alhora || L.some((p) => p.life > 0.8 && hyp(p.x - e.x, p.y - e.y) < r * 0.7)) return false;
      s.pools.push({ k: 'oli', x: e.x, y: e.y, r, dps: x.dmg, life: k.life, max: k.life, tick: 0, by: 'oli', slow: 0.4 });
    },
    fona(s, a, e, x) {
      const a0 = s.rnd() * TAU;
      const sol = !U.closest(s, e.x, e.y, 90, [e.id]);
      for (let i = 0; i < x.n; i++) U.shot(s, 'fona', e.x, e.y, a0 + (i * TAU) / x.n, 190, x.dmg, { pierce: x.pierce, r: 4.4, push: 60, life: 0.55, hit: sol ? [] : [e.id] });
    },
    cometa(s, a, e, x) {
      U.comet(s, e, x.r, x.dmg, 'cometa');
      const vist = [e.id];
      for (let i = 1; i < x.n; i++) {
        const f = U.closest(s, e.x, e.y, 80, vist);
        if (!f) break;
        vist.push(f.id);
        U.comet(s, f, x.r, x.dmg, 'cometa');
      }
    },
    ganivet(s, a, e, x) {
      const vist = [e.id];
      const a0 = s.rnd() * TAU;
      const sol = !U.closest(s, e.x, e.y, 95, [e.id]);
      for (let i = 0; i < x.n; i++) {
        const f = U.closest(s, e.x, e.y, 95, vist);
        if (f) vist.push(f.id);
        const an = f ? Math.atan2(f.y - e.y, f.x - e.x) : a0 + (i * TAU) / x.n;
        U.shot(s, 'ganivet', e.x, e.y, an, 215, x.dmg, { pierce: x.pierce, push: 24, life: 0.6, hit: sol ? [] : [e.id] });
      }
    },
    fantasma(s, a, e, x, k) {
      if (s.ghosts.filter((g) => g.by === 'fantasma').length >= k.alhora + 2 * (x.n - 1)) return false;
      for (let i = 0; i < x.n; i++) s.ghosts.push({ x: e.x, y: e.y, vx: (i - (x.n - 1) / 2) * 60, vy: -60, life: k.life, dmg: x.dmg, last: e.dead ? [] : [e.id], by: 'fantasma', face: 1 });
      diu(s, 'fantasma', e.x, e.y);
    },
    // Les que no piquen ningú, o les més properes, van cap a qui ha rebut el cop
    rusc(s, a, e, x, k) {
      if (e.dead || !a.bees) return false;
      const L = a.bees.filter((b) => b.to !== e.id).sort((b, c) => (b.to ? 1 : 0) - (c.to ? 1 : 0)).slice(0, k.van);
      for (const b of L) Object.assign(b, { to: e.id, t: Math.min(b.t, 0.05) });
      return L.length > 0;
    },
    oliba(s, a, e) {
      const o = (a.owls || []).find((p) => !p.to);
      if (!o) return false;
      Object.assign(o, { to: e.id, t: 0, x0: o.x, y0: o.y, z0: o.z, tx: e.x, ty: e.y, d: e.x < o.x ? -1 : 1 });
      s.events.push({ t: 'oliba', x: o.x, y: o.y });
    },
    encenser(s, a, e, x, k) {
      const r = x.r * s.st.area;
      const L = s.pools.filter((p) => p.k === 'fum');
      if (L.length >= k.alhora || L.some((p) => p.life > 0.8 && hyp(p.x - e.x, p.y - e.y) < r * 0.6)) return false;
      s.pools.push({ k: 'fum', x: e.x, y: e.y, r, dps: x.dmg, life: k.life, max: k.life, tick: 0, by: 'encenser', slow: 0 });
    },
    // Tot el que té a la vora s'alenteix; cada tercer cop, a més, es queda glaçat
    carambell(s, a, e, x) {
      const n = (s.fu.n.carambell = (s.fu.n.carambell || 0) + 1);
      U.blast(s, e.x, e.y, x.r, x.dmg, { by: 'carambell', k: 'gel', push: 8, slow: x.fred, gel: n % 3 ? 0 : x.gel });
    },
    // En surt una de l'enemic enfora, i torna travessant-ho tot fins a l'heroi
    destral(s, a, e, x, k) {
      if (s.shots.filter((p) => p.k === 'destral').length >= k.alhora + 2 * (x.n - 1)) return false;
      const [c, g] = enfora(s, e);
      for (let i = 0; i < x.n; i++) U.giny.tira(s, e.x, e.y, Math.atan2(g, c) + (i - (x.n - 1) / 2) * 0.6, x.dmg, { life: 1.3, r: 7, hit: [e.id] });
    },
    gola(s, a, e, x, k) {
      if (s.ginys.filter((g) => g.k === 'gola').length >= k.alhora) return false;
      const [c, g] = enfora(s, e);
      for (let i = 0; i < x.n; i++) U.giny.posa(s, 'gola', { x: e.x - c * 8, y: e.y - g * 8, an: Math.atan2(g, c) + (i * TAU) / x.n, r: x.r, w: 0.55, dps: x.dmg * (0.9 / k.T), tic: 0, T: k.T, sola: true });
    },
    // Surt de l'heroi, travessa qui ha rebut el cop i continua
    ballesta(s, a, e, x) {
      const h = s.hero;
      const an = Math.atan2(e.y - h.y, e.x - h.x);
      for (let i = 0; i < x.n; i++) U.shot(s, 'fletxa', h.x, h.y, an + (i - (x.n - 1) / 2) * 0.24, 290, x.dmg, { by: 'ballesta', pierce: x.pierce, r: 4.4, push: 40, life: 0.8 });
    },
    pou(s, a, e, x, k) {
      const L = s.ginys.filter((g) => g.k === 'pou');
      const r = x.r * s.st.area;
      if (L.length >= k.alhora || L.some((g) => hyp(g.x - e.x, g.y - e.y) < r) || hyp(e.x - s.hero.x, e.y - s.hero.y) < 20) return false;
      U.giny.posa(s, 'pou', { x: e.x, y: e.y, r: x.r * (1 + 0.15 * (x.n - 1)), dps: x.dmg, tic: 0, T: k.T });
    },
    ninot(s, a, e, x, k) {
      const L = s.ginys.filter((g) => g.k === 'ninot');
      if (L.length >= k.alhora || L.some((g) => hyp(g.x - e.x, g.y - e.y) < 24)) return false;
      U.giny.posa(s, 'ninot', { x: e.x, y: e.y, r: x.r * (1 + 0.15 * (x.n - 1)), dmg: x.dmg, crida: k.crida, T: k.T });
    },
  };

  // El tret que un talismà dona a l'arma: el que fa cada cop. d: el mal que ha fet
  const FA_TRET = {
    molla(s, a, e, d, o, k) {
      if (!e.dead && s.fu.ecos.length < 90) s.fu.ecos.push({ e: e.id, t: k.t, n: d * k.part, by: o.by, suau: !!o.suau });
    },
    guant(s, a, e, d, o, k) {
      if (e.dead || !carrega(s, 'guant', k.cada, k.max)) return;
      const [c, g] = enfora(s, e);
      const m = (s.st.knock / e.mass) * (o.suau ? 0.2 : 1);
      e.kx += c * k.push * m;
      e.ky += g * k.push * m;
      if (!e.boss && !o.suau) e.stun = Math.max(e.stun, k.stun * (FOES[e.type].elit ? 0.4 : 1));
    },
    espines(s, a, e, d, o, k) {
      if (e.dead) return;
      if (!(e.ver > s.t)) e.verT = s.t + 0.4;
      e.ver = s.t + k.T;
    },
    pedra(s, a, e, d, o, k) {
      e.osca = Math.min(k.max, (e.osca || 0) + 1);
      if (e.shell && !e.dead) U.esclofolla(s, e);
    },
    esquitx(s, a, e, d, o, k) {
      if (!carrega(s, 'esquitx', k.cada, k.max)) return;
      const r = k.r * s.st.area;
      let n = 0;
      U.near(s, e.x, e.y, r, (f) => {
        if (f === e) return;
        n++;
        U.hurt(s, f, d * k.part, { by: 'esquitx', mena: a.menes[0], raw: true, fx: true });
      });
      if (n) diu(s, 'esquitx', e.x, e.y, { r, m: a.menes[0] });
      else s.fu.c.esquitx++;
    },
    trevol(s, a, e, d, o, k, crit) {
      if (!(crit || s.rnd() < k.prob) || !carrega(s, 'trevol', k.cada, k.max)) return;
      const f = U.closest(s, e.x, e.y, k.far, [e.id]);
      if (!f) return void s.fu.c.trevol++;
      diu(s, 'trevol', e.x, e.y, { x1: f.x, y1: f.y });
      U.hurt(s, f, d * k.part, { by: 'trevol', mena: a.menes[0], raw: true, fx: true, big: true });
    },
    rellotge(s, a, e, d, o, k) {
      const q = s.q.rellotge;
      if (!carrega(s, 'rellotge', ult(q.cd) * k.cada, k.max)) return;
      const r = ult(q.r) * k.r * s.st.area;
      atura(s, e.x, e.y, r, ult(q.T) * k.T);
      s.events.push({ t: 'atura', x: e.x, y: e.y, r });
    },
  };
  // Tots els que hi ha dins d'un cercle es queden com estaven
  function atura(s, x, y, r, T, elit = 0.5) {
    U.near(s, x, y, r, (e) => {
      if (e.boss) return;
      const t = T * (FOES[e.type].elit ? elit : 1);
      e.stun = Math.max(e.stun, t);
      e.atur = s.t + t;
    });
  }

  // La forma de l'artefacte fos `a` acaba de picar `e`. d: el mal que ha fet; o: el cop (vegeu `hurt` a eixam.js)
  function cop(s, a, e, d, o, crit) {
    const id = a.ids[1];
    const k = FOS[id];
    if (ARTEFACTES[id].tal) return void (FA_TRET[id] && FA_TRET[id](s, a, e, d, o, k, crit));
    const x = s.fos.x[id];
    if (!carrega(s, id, x.cd, k.max)) return;
    if (FA[id](s, a, e, x, k) === false) s.fu.c[id]++;
    else a.salta = s.t; // es veu d'on surt
  }
  // Per quant es multiplica el mal d'un cop de la forma, abans de fer-lo
  function mal(s, a, e, o) {
    const id = a.ids[1];
    const k = FOS[id];
    if (id === 'pedra') return 1 + k.mes * (e.osca || 0);
    if (id === 'mussol') return 1 + k.mes * Math.min(1, hyp(e.x - s.hero.x, e.y - s.hero.y) / k.lluny);
    if (id === 'ratxa') return 1 + Math.min(k.max, k.mes * (s.fu.n.ratxa || 0));
    if (id === 'bena') return s.fu.rabia > s.t ? k.mal : 1;
    if (id === 'guant') return k.mal;
    if (id === 'bessona') return moltes(a.ids[0]) ? 1 : k.mal;
    if (id === 'pota') return s.rnd() < k.prob ? ((o.big = true), k.mal) : 1;
    if (id === 'botes') return s.hero.walk && LENTS[a.ids[0]] ? k.mal : 1;
    if (id !== 'emboscada' || e.emb) return 1;
    e.emb = true;
    return k.mes;
  }
  // I com de pressa va
  function pressa(s, a) {
    const id = a.ids[1];
    if (id === 'bena') return s.fu.rabia > s.t ? FOS.bena.pressa : 1;
    if (id === 'botes') return s.hero.walk ? FOS.botes.pressa : 1;
    return ARTEFACTES[id].tal ? 1 : PRESSA[a.ids[0]] || 1;
  }
  // El que fa a cada pas l'arma que hi posa l'efecte, si n'ha de fer alguna cosa: les abelles i l'òliba són al camp encara que no piquin
  function acompanya(s, a, dt) {
    const id = a.ids[1];
    const x = s.fos.x[id];
    if (id === 'rusc') U.abelles(s, a, x.n, s.q.rusc.cd, x.dmg, 'rusc', dt);
    else if (id === 'oliba') U.olibes(s, a, x.n, 1e9, x.dmg, x.r, 'oliba', dt);
    else if (id === 'escut') U.escuda(s, a, dt);
  }

  // El cop següent no farà res
  function guarda(s) {
    s.fu.cota = 1;
    s.fu.n.cota = 0;
    diu(s, 'malla', s.hero.x, s.hero.y);
  }
  // Rep un cop: si en tenia una de guardada, es gasta i el para
  function cota(s) {
    if (!s.fu.cota) return false;
    s.fu.cota = 0;
    return true;
  }

  // Ha mort per un cop de la forma de `a`
  function mata(s, a, e) {
    const id = a.ids[1];
    const F = s.fu;
    if (FOES[e.type].manso) return;
    if (id === 'cor') {
      F.n.cor = (F.n.cor || 0) + 1;
      if (F.n.cor < FOS.cor.cada || !U.heal(s, 1)) return;
      F.n.cor = 0;
      diu(s, 'cor', e.x, e.y);
    } else if (id === 'ratxa') F.n.ratxa = (F.n.ratxa || 0) + 1;
    else if (id === 'bossa') U.cuca(s, e, FOS.bossa.mes);
    else if (id === 'pic') U.or(s, COFRE.mort * FOS.pic.mes);
    else if (id === 'malla') {
      if (F.cota) return;
      F.n.cota = (F.n.cota || 0) + 1;
      if (F.n.cota >= FOS.malla.cada) guarda(s);
    } else if (id === 'metxa') {
      const k = FOS.metxa;
      if (carrega(s, 'metxa', k.cada, k.max)) U.blast(s, e.x, e.y, k.r, k.dmg * U.forca(s), { by: 'metxa', push: k.push });
    }
    else if (id === 'mussol') {
      for (const g of s.gems) if (!g.on && Math.abs(g.x - e.x) < 5 && Math.abs(g.y - e.y) < 5) [g.on, g.sp] = [true, -45];
    }
  }

  // ---------- Dos talismans ----------

  const pujada = (s, a, id) => {
    s.fu.mes[id] = s.t + PASSA[id].T;
    s.fu.puja = Math.max(s.fu.puja, s.fu.mes[id]);
    U.stats(s);
  };
  const FES = {
    cor: (s, a, p) => U.heal(s, p.n),
    botes: (s, a) => pujada(s, a, 'botes'),
    trevol: (s, a) => pujada(s, a, 'trevol'),
    pedra: (s, a) => pujada(s, a, 'pedra'),
    ratxa: (s, a) => pujada(s, a, 'ratxa'),
    molla: (s, a) => pujada(s, a, 'molla'),
    mussol(s) {
      for (const g of s.gems) g.on = true;
    },
    bossa(s, a, p) {
      const h = s.hero;
      for (let i = 0; i < p.n; i++) U.gem(s, h.x + Math.cos((i * TAU) / p.n) * 34, h.y + Math.sin((i * TAU) / p.n) * 26, Math.max(1, Math.round((s.need * p.part) / p.n)));
    },
    pic(s) {
      const an = s.rnd() * TAU;
      U.pick(s, 'moneda', s.hero.x + Math.cos(an) * 26, s.hero.y + Math.sin(an) * 20);
    },
    emboscada(s) {
      for (const e of s.foes) if (U.seen(s, e, 8)) e.hit = e.emb = false;
    },
    guant: (s, a, p) => U.blast(s, s.hero.x, s.hero.y, p.r, p.dmg * U.forca(s), { by: 'guant', push: p.push, stun: p.stun }),
    esquitx: (s, a, p) => U.blast(s, s.hero.x, s.hero.y, p.r, p.dmg * U.forca(s), { by: 'esquitx', push: p.push }),
    bena(s, a, p) {
      s.hero.inv = Math.max(s.hero.inv, p.T);
    },
    // Tot el que s'ha d'esperar ja no s'espera
    bessona(s) {
      for (const o of s.slots) for (const k in o.cd) if (k !== 'shield') o.cd[k] = Math.min(o.cd[k], 0);
    },
    malla: guarda,
    metxa(s, a, p) {
      const h = s.hero;
      const a0 = s.rnd() * TAU;
      for (let i = 0; i < p.n; i++) U.blast(s, h.x + Math.cos(a0 + (i * TAU) / p.n) * p.lluny, h.y + Math.sin(a0 + (i * TAU) / p.n) * p.lluny, p.r, p.dmg * U.forca(s), { by: 'metxa', push: p.push });
    },
    pota(s) {
      const an = s.rnd() * TAU;
      U.pick(s, s.rnd() < 0.6 ? 'cor' : 'iman', s.hero.x + Math.cos(an) * 30, s.hero.y + Math.sin(an) * 24);
    },
    rellotge: (s, a, p) => atura(s, s.hero.x, s.hero.y, Math.max(...s.view), p.T, p.cap),
  };
  // Ha passat una cosa que un parell de talismans esperava. n: quantes
  function quan(s, id, n = 1) {
    const a = s.fos.quan[id];
    if (!a || s.phase !== 'joc') return;
    const F = s.fu;
    F.n[id] = Math.min(QUAN[id], (F.n[id] || 0) + n);
    if (F.n[id] < QUAN[id] || F.ara[id] > s.t) return;
    const p = PASSA[a.ids[1]];
    F.n[id] = 0;
    F.ara[id] = s.t + p.cd;
    FES[a.ids[1]](s, a, p);
    a.salta = s.t;
    s.events.push({ t: 'poder', id: idDe(a), que: a.ids[1], x: s.hero.x, y: s.hero.y });
  }

  // Han tocat l'heroi
  function tocat(s) {
    const F = s.fu;
    F.net = 0;
    if (F.n.ratxa && Object.values(s.fos.de).some((a) => a.ids[1] === 'ratxa')) F.n.ratxa = 0;
    const a = Object.values(s.fos.de).find((o) => o.ids[1] === 'bena');
    if (a) {
      F.rabia = s.t + FOS.bena.T;
      diu(s, 'bena', s.hero.x, s.hero.y);
    }
    quan(s, 'espines');
  }

  // A cada pas
  function pas(s, dt) {
    const F = s.fu;
    if (F.puja && F.puja <= s.t) {
      F.puja = 0;
      U.stats(s);
    }
    if (!s.fos.algun) return;
    const h = s.hero;
    if (F.ecos.length) {
      for (const q of F.ecos) {
        if ((q.t -= dt) > 0) continue;
        const e = s.foes.find((f) => f.id === q.e && !f.dead);
        if (e) U.hurt(s, e, q.n, { by: q.by, raw: true, fx: true, suau: q.suau });
      }
      F.ecos = F.ecos.filter((q) => q.t > 0);
    }
    const v = s.fos.de && Object.values(s.fos.de).find((a) => a.ids[1] === 'espines');
    if (v) {
      const n = U.canvia('espines', 'thorns', 3, v.m && v.m.espines) * FOS.espines.part * 0.4;
      for (const e of s.foes) {
        if (e.dead || !(e.ver > s.t) || e.verT > s.t) continue;
        e.verT = s.t + 0.4;
        U.hurt(s, e, n, { by: 'espines', mena: 'veri', suau: true });
      }
    }
    const Q = s.fos.quan;
    if (s.phase !== 'joc') return;
    if (Q.molla) quan(s, 'molla', dt);
    if (Q.bena && (F.net += dt) >= QUAN.bena) (F.net = 0), quan(s, 'bena', QUAN.bena);
    if (Q.botes) {
      const [x, y] = F.on || (F.on = [h.x, h.y]);
      const d = hyp(h.x - x, h.y - y);
      F.on = [h.x, h.y];
      if (d < 12) quan(s, 'botes', d); // un salt més gros no és caminar: és un portal
    }
    if (Q.mussol) {
      F.quiet = h.walk ? 0 : F.quiet + dt;
      if (F.quiet >= QUAN.mussol) (F.quiet = 0), quan(s, 'mussol', QUAN.mussol);
    }
  }

  return { cop, mal, cota, pressa, acompanya, mata, quan, tocat, pas };
}
