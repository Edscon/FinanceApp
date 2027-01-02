// eixam-joc.js — L'Eixam: la partida. Connecta les regles (eixam.js) amb el dit, la pantalla (eixam-dibuix.js), els sons i
// els panells (eixam-panells.js). En surt quan s'acaba el viatge, quan l'heroi cau o quan es plega.
import * as X from './eixam.js';
import { COSES, LLOCS } from './eixam-camp.js';
import { ARTEFACTES, RECEPTES, PROESES, FOES, TOMBA, FANALS, NITS, GRAUS, FONS, FETS, TRETS, MENES, REACCIONS, RUTA, MAPES, PASSOS, DARRER, VIATGE, dura, tretDiu } from './eixam-dades.js';
import { mida, pinta, midaMostra, pintaMostra, resolucio, esFerit, escala, LLETRA } from './eixam-dibuix.js';
import * as MO from './eixam-mostra.js';
import * as FE from './eixam-efectes.js';
import * as OR from './eixam-or.js';
import * as SD from './eixam-sala-dibuix.js';
import * as GRD from './eixam-granats-dibuix.js';
import * as ARD from './eixam-arena-dibuix.js';
import * as VI from './eixam-viatge.js';
import * as RV from './eixam-rang.js';
import * as FD from './eixam-far-dibuix.js';
import * as IND from './eixam-indrets-dibuix.js';
import * as MCD from './eixam-minicaps-dibuix.js';
import * as VLD from './eixam-vila-dibuix.js';
import * as GDD from './eixam-geoda-dibuix.js';
import { intocable } from './eixam-caps.js';
import * as CPD from './eixam-caps-dibuix.js';
import { crescut } from './eixam-geoda.js';
import { INDRETS, CAIGUDES, fets } from './eixam-indrets.js';
import * as PANELL from './eixam-panells.js';
import { ruleta, CARTES, FI } from './eixam-ruleta.js';
import { TROBALLES, TROB_IDS, RARESES, iconaDe, raresaDe, una, xifra, preu } from './eixam-troballes.js';
import * as PU from './eixam-pujades.js';
import { idDe, nomDe, descDe, esFos } from './eixam-fosos.js';
import * as FOD from './eixam-fosos-dibuix.js';
import * as GYD from './eixam-ginys-dibuix.js';
import * as EN from './eixam-eines-dibuix.js';
import { ULTIS } from './eixam-ulti.js';
import * as UD from './eixam-ulti-dibuix.js';
import * as TXD from './eixam-trets-dibuix.js';
import * as FX from './fx.js';
import * as UI from './ui.js';
import * as A from './audio.js';
import * as META from './meta.js';
import { HEROES } from './data.js';
import { alEixam } from './herois.js';
import * as EQUIP from './equip.js';
import * as PROESA from './proeses.js';
import { suma } from './monedes.js';
import * as MAS from './masmorra.js';
import * as ARENA from './arena.js';
import { alFinal } from './arena-panell.js';
import { ending } from './final.js';
import * as AN from './anuncis.js';
import { PAL, llumDe, postura, prepare, clearSprites, quedaNomes } from './art.js';
import { enOrdre, totDe } from './carregues.js';
import { fixa } from './imatges.js';
import { T, tr, put, num } from './i18n.js';
import { ACC } from './acces.js';

const RND = Math.random;
const ESCM = 0.98; // com de gran es dibuixa el mercader al camp
const PAS_LLARG = 1 / 40; // el pas més llarg que es fa d'un sol cop, en segons
let E = null;

export const estat = () => E;
export const actiu = () => !!E;

// ---------- Començar i acabar ----------

// El nom de la nit, amb el grau si no és el primer: «El Pantà · Infern»
const nomNit = (s) => (s.grau ? T('{a} · {b}', { a: tr(NITS[s.nit].name), b: `${tr(GRAUS[s.grau].name)}${s.fons ? ` ${s.fons}` : ''}` }) : tr(NITS[s.nit].name));

// El que s'està veient al camp i s'acaba sol. En passar a un altre mapa, comença de zero.
const net = () => ({
  fx: Object.assign(FX.createFx(), { lletra: LLETRA }), brases: [], batudes: [], fils: [], ratlles: [], punxes: [], batecs: [], esquerdes: [], creus: [], arrels: [], esferes: [], gebres: [],
  tapes: new Map(), // coses del camp que tapen l'heroi, i com de transparents es veuen
  forts: [], ferits: new Set(), enemic: null, assenyalat: 0, capHp: 1,
  lluna: 0, // com de roja és la nit ara mateix (la lluna roja entra i se'n va a poc a poc)
  ...FE.nou(), // les reaccions que s'estan veient i la cadena
  ...GDD.nou(), // els cristalls de la Geoda que es trenquen
  caps: CPD.nou(), // les entrades i els canvis dels caps finals
  ...IND.nou(), // els llocs del camp i el que fan les coses que cauen
  ...SD.nou(), // la masmorra dels safirs: el comptador i els fanals
  ...GRD.nou(), // els granats: el comptador
  ...EN.nou(), // les eines que cauen: la guadanya, el martell…
  ...FOD.nou(), // el que fan els artefactes fosos
  ...UD.nou(), // la ulti: la franja, el que deixa i el botó
});

// El dibuix que té un cap final quan cau: el de l'última fase
const ultima = (d) => postura(postura(d.sprite, '2'), '_clar');
// El que li salta a cada enemic fort quan es queda a mitja vida: banya, pètals, claus; i als minicaps, or, escates i lona
export const TROSSOS = { banyut: '#ddcda9', gripau: '#c9b8dc', espinos: '#a9a6b0', gegant: '#e0b04a', cucafera: '#5f8a6a', drac: '#c8643a', cavaller: '#5f9a8a', troll: '#8f8b96', mirall: '#e0b04a', talp: '#6a5f86' };

// Tot el que té a la vista una partida, a part de les regles (s)
const escenari = (v, s, save, o) => ({
  v, s, save, o, time: 0, cam: { x: 0, y: 0 }, joy: null, tecles: new Set(), pilot: null,
  xp: 0, nivellT: 0, malT: 0, pops: {}, tretT: 0,
  ull: 0, mostra: null,
  sumes: new Map(), // les xifres que encara poden créixer, per enemic
  compas: new Map(), vists: new Set(), estrena: null, focus: 0, tapat: 0, tapatCap: 0, multitud: 0, marques: new Map(), // quan torna a atacar cada artefacte, els que ja s'han estrenat i el que ho fa ara
  racons: [0, 0], // fins on arriba el que hi ha escrit als dos racons de dalt
  llanca: false, teclat: false, // s'ha demanat la ulti; i es juga amb el teclat
  avis: null, cua: [], aire: 99, oberts: [], caiguts: [], pista: '', desar: false, fosa: 1, cauT: 0, sols: 0, fiT: 0, gel: 0, lent: 0, arrenca: 0, pausat: false, fet: false,
  ratxa: 0, ratxaT: 0, apres: { camina: 0, fuets: 0, fortes: 0, vist: {} }, gest: false,
  ...net(),
  ...OR.nou(), // l'or, els cofres i les troballes
  ...VI.nou(), // el rellotge, el portal i el pas d'un mapa a l'altre
  ...FD.nou(), // l'últim mapa
  ...RV.nou(save, s), // a qui s'ha passat al rànquing
  ...ARD.nou(save, s), // l'Arena: el lloc on es va i el que hi ha al voltant del clos
  girs: 0, // ruletes que s'han vist aquest viatge: les primeres són més llargues
});

// o: { v, save, seed, quina: a quin mapa es comença (el primer, si no es diu), grau: com de dur és el viatge (GRAUS), fons: el nivell de l'Abisme, nit: el que s'ha de reprendre,
//      guarda(text): desa el viatge (null, l'esborra), store: desa la progressió, onOpts: ajustos, onFi(gained, torna): cap al campament, prova: paràmetres
//      de prova }
export function inicia(o) {
  const { v, save } = o;
  // A l'Arena no hi va l'heroi de l'inici, ni les millores ni l'equip: només el que s'hi ha triat (vegeu arena.js)
  const id = o.nit ? o.nit.hero.type : o.sorra ? o.sorra.heroi : save.hero;
  // «rang=2» prova el tret de l'heroi amb aquest rang, sense haver-lo de pujar de nivell
  const rang = o.prova && o.prova.get('rang');
  const de = alEixam(id, META.heroLevel(save, id).level, META.metaOf(save), EQUIP.sumari(save, id));
  // La primera nit de totes s'espera que es llegeixi què s'ha de fer (primera=si, per provar-ho)
  const primera = o.sorra ? false : o.prova ? o.prova.get('primera') === 'si' : !save.stats.nits;
  // I les altres, que es posi el dit a la pantalla: amb l'heroi quiet i res encara a les mans, els primers enemics el tombaven en sis segons
  const calma = primera ? 14 : o.prova ? 0 : 10;
  const s = o.nit || X.create(o.sorra ? ARENA.dePartida(o.sorra.dia, o.sorra) : {
    seed: o.seed ?? Math.floor(RND() * 1e9),
    ...(o.sala ? { sala: true } : { nit: MAPES.includes(o.quina) ? o.quina : RUTA[0], un: !!o.un, pas: o.pas, grau: o.grau || 0, fons: o.fons || 0 }),
    ...de,
    rank: rang ? +rang : de.rank,
    oberts: o.prova && o.prova.get('oberts') === 'tots' ? PROESA.TANCATS_TOTS : PROESA.oberts(save),
    crida: save.crida,
    calma,
  });
  if (o.sorra && !o.nit) s.calma = calma;
  if (o.sorra) s.sorra.dia = o.sorra.dia; // si s'acaba passada la mitjanit, compta pel dia que s'hi ha entrat
  E = escenari(v, s, save, o);
  mida(E);
  s.view = [E.w, E.h];
  if (o.prova) prova(o.prova);
  aPunt();
  for (const a of s.slots) E.vists.add(idDe(a)); // els que ja es portaven no s'estrenen
  E.or.veu = s.gold;
  E.girs = s.tro.total;
  UI.pauseButton(true, pausa, true);
  A.music(NITS[s.nit].musica);
  if (s.far) [E.cam.x, E.cam.y] = FD.camera(E);
  if (o.nit) {
    if (!s.far) [E.cam.x, E.cam.y] = [s.hero.x, s.hero.y];
    E.capHp = s.boss ? s.boss.hp / s.boss.maxHp : 1;
  } else {
    avisa({ text: nomNit(s), sub: VI.saluda(s), dur: primera ? 4 : 2.6, y: s.far ? 0.63 : 0 });
    // I el tret de l'heroi amb què s'hi entra, en una frase (la primera nit, amb l'objectiu i el gest ja n'hi ha prou)
    const d = TRETS[id];
    if (!primera) avisa({ segueix: true, text: put(`${tr(d.name)}${['', ' II', ' III', ' IV'][s.tret.rang]}`), sub: d.hint, icones: [d.icon], color: '#ffd98a', dur: 3 });
  }
  window.addEventListener('keydown', tecla);
  window.addEventListener('keyup', tecla);
  // Una nit represa comença en pausa, perquè doni temps de tornar-s'hi a posar
  if (o.nit) pausa();
  return E;
}

// Els dibuixos d'un mapa es posen a la mida de la pantalla abans que surtin: així el primer cop que es veu un enemic no hi ha cap estrebada
export function prepara(v, mapa, hero, res = resolucio(v.cv.width)) {
  fixa(LLOCS[mapa].fons);
  const daurats = (NITS[mapa].elits || []).flatMap((id) => [FOES[id].sprite, FOES[id].fora]).filter(Boolean).flatMap(totDe); // els enemics forts van perfilats d'or
  for (const nom of enOrdre(mapa, hero)) prepare(nom, res, daurats.includes(nom) ? PAL.gold : null);
}
// I, ja al mapa, els altres que hi havia fets (els de l'inici, els del mapa d'abans) no calen: ocupen
function aPunt() {
  quedaNomes([...enOrdre(E.s.nit, E.s.hero.type), ...UD.noms(E.s)]);
  prepara(E.v, E.s.nit, E.s.hero.type, E.res);
  UD.prepara(E);
}

// Desa la nit tal com és ara, per si el sistema tanca l'aplicació
export function guarda() {
  if (!E || E.fet || !E.o.guarda || !(E.s.phase === 'joc' || X.potTornar(E.s))) return;
  E.o.guarda(X.desa(E.s));
  // I les pistes que s'han ensenyat aquesta nit, perquè no tornin a sortir si la nit es reprèn
  if (E.desar) E.o.store();
  E.desar = false;
}
export const repren = (text) => X.repren(text);

export function tanca() {
  if (!E) return;
  E = null;
  window.removeEventListener('keydown', tecla);
  window.removeEventListener('keyup', tecla);
  UI.pauseButton(false);
}

// `suau`: només ha baixat la resolució, enmig de la partida; els dibuixos que ja hi ha serveixen
export function remida(suau = false) {
  if (!E) return;
  if (!suau) clearSprites();
  mida(E, suau);
  E.s.view = [E.w, E.h];
  if (!suau) aPunt();
}

// Proves: ?mode=eixam&nit=panta&fanals=3&temps=200&morts=400&arts=orbes:3,tall:2&fusio=fil,oli*tro&cap=si&nivell=5&lloc=canyar&troballes=llima:3,petard&cofre=si&or=80
// temps: segons que fa que corre el rellotge del mapa. cap: ve ara mateix. portal=si: ja és obert (portal=45: i fa quaranta-cinc segons que s'hi farmeja)
function prova(q) {
  const { s } = E;
  if (q.get('arts')) {
    s.slots.length = 0;
    for (const a of q.get('arts').split(',')) {
      const [id, lvl] = a.split(':');
      if (!ARTEFACTES[id]) continue;
      for (let i = 0; i < (+lvl || 1); i++) X.take(s, { id });
    }
  }
  // «fusio=fil,ganivet*tro»: les del receptari, pel nom, i les altres, pels dos que s'hi fonen
  for (const id of (q.get('fusio') || '').replace(/[ *]/g, '+').split(',')) if (RECEPTES[id] || esFos(id)) s.slots.push(X.fusio(id));
  for (const a of (q.get('troballes') || '').split(',')) {
    const [id, n] = a.split(':');
    if (id === 'totes') for (const k of TROB_IDS) X.troba(s, k);
    if (TROBALLES[id]) for (let i = 0; i < (+n || 1); i++) X.troba(s, id);
  }
  X.refresca(s);
  if (q.get('temps')) X.posaHora(s, +q.get('temps')), (s.t = s.mapa * VIATGE.dura + s.tm);
  if (q.get('fanals')) X.avanca(s, Math.min(FANALS, +q.get('fanals')));
  if (q.get('nivell')) while (s.level < +q.get('nivell')) s.need = X.needOf(++s.level);
  if (q.get('cap') && !s.far) X.posaHora(s, dura(s)), Object.assign(s.clock, { ve: true, boss: 1 });
  if (q.get('punts')) s.punts = +q.get('punts');
  if (q.get('portal')) X.obrePortal(s), (s.portal.t = +q.get('portal') || 0), (s.mes = s.portal.t);
  if (q.get('hp')) s.hero.hp = +q.get('hp');
  // «ulti=correfoc:2,mans» les dona, amb l'última posada i a punt; «ulti=tria», per triar-ne una; «ulti=cau», el medalló a tocar
  for (const a of (q.get('ulti') || '').split(',')) {
    const [id, n] = a.split(':');
    if (ULTIS[id]) X.donaUlti(s, id, +n || 1);
    else if (id === 'tria') s.ulti.tria = 1;
    else if (id === 'cau') s.picks.push({ k: 'ulti', x: s.hero.x + 52, y: s.hero.y + 4, t: 0 }), (s.ulti.donada = true);
  }
  if (q.get('morts')) s.kills = +q.get('morts');
  if (LLOCS[s.nit].barris[q.get('lloc')]) X.porta(s, q.get('lloc')), (E.cam.x = s.hero.x), (E.cam.y = s.hero.y);
  // «fet=lluna» fa que passi ara mateix; «fet=no», que aquesta nit no passi res
  if (q.get('or')) s.gold = +q.get('or');
  // «cofre=si» en posa un del camp a tocar; «cofre=6», també, i com si ja se n'haguessin pagat sis
  if (q.get('cofre')) {
    s.tro.oberts = +q.get('cofre') || 0;
    s.tro.fix.push({ id: 'prova', x: s.hero.x + 44, y: s.hero.y + 6 });
    s.cofres.push({ id: 'prova', x: s.hero.x + 44, y: s.hero.y + 6, obert: false });
  }
  // «indret=altar,pedra» posa aquests llocs a tocar («indret=no»: que no en surti cap), i «deixa=esclat,furia» hi fa caure aquestes coses
  const llocs = (q.get('indret') || '').split(',').filter((k) => INDRETS[k]);
  if (llocs.length || q.get('indret') === 'no') for (const k in s.indrets.cues) s.indrets.cues[k].t = 1e9;
  llocs.forEach((k, i) => X.posaIndret(s, k, s.hero.x + [0, 74, -74, 0][i % 4], s.hero.y + [-58, 10, 10, 70][i % 4]));
  (q.get('deixa') || '').split(',').forEach((k, i) => CAIGUDES[k] && k !== 'cada' && X.deixaCaure(s, k, s.hero.x + 44 - i * 30, s.hero.y + 34));
  if (q.get('deixa') === 'no') s.indrets.cau.t = 1e9;
  if (q.get('idols')) (s.indrets.idols = +q.get('idols')), X.refresca(s);
  // «mercat=si» el fa venir ara mateix; «mercat=2», com si fos el segon cop; «mercat=no», que no vingui
  const m = q.get('mercat');
  if (m === 'no') Object.assign(s.mercat, { n: 9, port: true });
  else if (m) (s.mercat.n = Math.max(0, (+m || 1) - 1)), X.para(s);
  if (q.get('tranquil') === 'no') s.tranq.t = 1e9;
  else if (q.get('tranquil')) X.posaTranquil(s, s.hero.x + 62, s.hero.y - 12);
  if (q.get('cofrecalma')) X.posaCofreCalma(s, s.hero.x + 44, s.hero.y + 6, +q.get('cofrecalma')); // ?cofrecalma=15: el cofre del monstre tranquil, amb quinze safirs
  if (q.get('fet') === 'no') s.fets.espera = 1e9;
  else if (q.get('fet')) X.passa(s, q.get('fet'));
}

// Ha caigut: quinze segons per dir si hi torna, un sol cop per partida
const TORNAR = 15;
function obreTornar() {
  E.joy = null;
  E.tecles.clear();
  const posa = PANELL.tornar({ total: TORNAR, onTria: (hiTorna) => {
    E.tornar = null;
    if (!hiTorna) return void acaba(false);
    const e = E;
    E.anunci = true;
    AN.mira('tornar').then((vist) => {
      if (E !== e) return;
      E.anunci = false;
      if (!vist) return void acaba(false);
      X.torna(E.s);
      E.fiT = 0;
      E.arrenca = 0;
      guarda();
    });
  } });
  E.tornar = { t: TORNAR, posa };
  A.play('compte');
}
function avancaTornar(dt) {
  const q = E.tornar;
  const abans = Math.ceil(q.t);
  q.t -= dt;
  q.posa(q.t);
  if (Math.ceil(q.t) < abans && q.t < 5 && q.t > 0) A.play('compte', { k: 1 - q.t / 5 });
  if (q.t > 0) return;
  E.tornar = null;
  UI.close(true);
  acaba(false);
}

// «Abisme 5 superat. Ara, el 6», i si se n'han baixat uns quants de cop, quants
function diuFons({ de, fins }) {
  const n = fins - de + 1;
  return fins >= FONS.max ? 'Has arribat al fons de l’Abisme' : n > 1 ? T('Has baixat {n} nivells de cop: ara, l’Abisme {k}', { n, k: fins + 1 }) : T('Abisme {n} superat: ara, el {k}', { n: fins, k: fins + 1 });
}

// La masmorra dels safirs: caigui com caigui, el que s'hi ha recollit no es perd
function acabaSala(won, quit) {
  const { s, save, o } = E;
  const got = MAS.tanca(save, { safirs: s.sala.safirs, fanals: s.sala.fanals, kills: s.kills, level: s.level });
  o.store();
  let mes = 0;
  ending({
    won,
    title: won ? 'Temps esgotat' : quit ? 'Retirada' : 'Has caigut',
    sub: nomNit(s),
    gran: [rellotge(s.t), 'Temps'],
    note: got.record && got.abans ? 'No n’havies tret mai tants' : got.abans ? T('El màxim que n’has tret: {n}', { n: num(Math.max(got.abans, got.safirs)) }) : '',
    path: null,
    stats: [[rellotge(s.t), 'temps'], [num(s.kills), 'enemics'], [s.sala.fanals, 'fanals'], [s.level, 'nivell']],
    relics: s.slots.map(idDe),
    mal: PANELL.quiPica(s, 6),
    loot: { safirs: got.safirs, claus: [] },
    onMes: () => {
      mes = MAS.mes(save, got.safirs);
      o.store();
      return mes;
    },
    onDone: () => {
      tanca();
      o.onFi(suma({ safirs: got.safirs + mes }));
    },
  });
}

// L'Arena: el temps que s'ha aguantat, el lloc on es queda i el que en sortiria si la setmana s'acabés ara
function acabaArena(quit) {
  const { s, save, o } = E;
  const { dia } = s.sorra;
  const got = ARENA.tanca(save, dia, { t: s.t, heroi: s.hero.type, kills: s.kills, level: s.level });
  o.store();
  const torna = (on) => {
    tanca();
    o.onFi(null, on);
  };
  const altra = ARENA.queden(save, dia);
  ending({
    won: got.record && got.lloc <= 10,
    title: quit ? 'Retirada' : 'Has caigut',
    sub: nomNit(s),
    gran: [rellotge(got.t), 'Has aguantat'],
    note: got.sempre ? 'No havies aguantat mai tant' : got.record ? '' : T('La teva marca de la setmana: {t}', { t: rellotge(got.abans) }),
    lloc: alFinal(got),
    path: null,
    stats: [[rellotge(s.t), 'temps'], [num(s.kills), 'enemics'], [s.elits + s.minis, 'forts'], [`×${s.re.cadena.max}`, 'cadena'], [s.level, 'nivell']],
    relics: s.slots.map(idDe),
    mal: PANELL.quiPica(s, 6),
    trob: s.tro.ordre.map((k) => [iconaDe(k), s.tro.n[k]]),
    onDone: () => torna(['arena']),
    altre: altra ? [T('Torna-hi ({n})', { n: altra }), () => torna(['arena', 'tria'])] : null,
  });
}

function acaba(won, quit = false) {
  if (E.fet) return;
  E.fet = true;
  const { s, save, o } = E;
  UI.pauseButton(false);
  if (o.guarda) o.guarda(null);
  if (s.sala) return acabaSala(won, quit);
  if (s.sorra) return acabaArena(quit);
  const passats = s.mapa; // els portals: de l'últim mapa no se'n surt per cap
  const got = META.bankSwarm(save, {
    un: s.un, nit: s.nit, tranquils: s.tranq.morts,
    grau: s.grau, fons: s.fons, vida: s.hero.hp / s.hero.maxHp, set: ARENA.setmana(o.dia), won, vencuts: s.vencuts, passats, t: s.t, punts: Math.floor(s.punts), granats: s.gra.n, safirs: s.blaus, kills: s.kills, lit: s.encesos, elits: s.elits, minis: s.minis, ultis: s.ulti.n, revolada: s.ulti.max, or: s.tro.guanyat, hero: s.hero.type, level: s.level,
    foses: s.foses, reaccions: s.re.total, cadena: s.re.cadena.max, compres: s.mercat.compres, cofres: s.tro.vistos, altars: fets(s, 'altar', 'gran'), idols: s.indrets.idols, cim: s.cim, llegendes: s.llegendes, net: s.net, mult: s.multMax, far: s.far,
  });
  o.store();
  const fetes = got.proeses.map((id) => PROESES[id]);
  let mes = 0; // els granats que hi suma el botó del final
  ending({
    won,
    title: won ? (s.un ? 'Mapa vençut' : 'Viatge acabat') : quit ? 'Retirada' : 'Has caigut',
    sub: s.un ? nomNit(s) : won ? 'Has vençut l’Apagallums i el far torna a cremar.' : T('{name}, mapa {n} de {total}', { name: tr(NITS[s.nit].name), n: s.mapa + 1, total: PASSOS }),
    gran: [rellotge(s.t), 'Temps'],
    note: got.fons ? diuFons(got.fons) : got.obreFons ? 'L’Abisme s’ha obert: ara baixa nivell a nivell' : got.puja ? T('S’ha obert una dificultat: {name}', { name: tr(GRAUS[got.puja].name) }) : got.obreFar ? 'S’ha obert el camí del far' : got.record ? (s.un ? 'El teu millor temps!' : 'Rècord nou!') : null,
    punts: Math.floor(s.punts),
    rang: got.rang,
    path: null,
    viatge: s.un ? null : { mapes: Array.from({ length: PASSOS }, (_, i) => {
      const id = i === PASSOS - 1 ? DARRER : s.ruta[i];
      return { icon: id ? VI.EMBLEMA[id] : 'portal', name: id ? NITS[id].name : '???', fet: i < passats || (!!id && s.vencuts.includes(id)), ara: !won && i === s.mapa };
    }) },
    stats: [[rellotge(s.t), 'temps'], [num(s.kills), 'enemics'], ...(s.un ? [[s.elits, 'forts']] : []), [`×${s.re.cadena.max}`, 'cadena'], [s.tro.vistos, 'cofres']],
    relics: s.slots.map(idDe),
    mal: PANELL.quiPica(s, 6),
    trob: s.tro.ordre.map((k) => [iconaDe(k), s.tro.n[k]]),
    loot: { granats: got.granats, blaus: got.safirs, claus: got.claus },
    feats: got.proeses,
    onMes: () => {
      mes = META.bankMes(save, got.granats);
      o.store();
      return mes;
    },
    // A l'inici es veu tot junt: el del viatge i el de les proeses que s'hi han fet
    onDone: () => {
      tanca();
      o.onFi({ ...suma({ granats: got.granats + mes, safirs: got.safirs, cofres: got.claus }, got.fons && got.fons.premi, ...fetes.filter((p) => !p.obre)), obre: fetes.filter((p) => p.obre) });
    },
  });
}
const rellotge = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function pausa() {
  if (!E || E.fet || UI.isOpen() || E.s.phase !== 'joc') return;
  const h = HEROES[E.s.hero.type];
  guarda();
  E.pausat = true;
  E.joy = null;
  E.tecles.clear();
  const torna = () => {
    E.pausat = false;
    E.arrenca = 0;
  };
  UI.settings({
    run: true,
    opts: E.save.opts,
    note: [put(`${h.name}, ${nomNit(E.s)}. ${E.s.sala ? T('Has recollit {n} safirs', { n: num(E.s.sala.safirs) }) : E.s.sorra ? T('Ara et quedaries al lloc {n}', { n: E.sorra.lloc }) : E.s.un ? T('Guanyes quan vences {name}', { name: tr(NITS[E.s.nit].el) }) : T('Mapa {n} de {total}', { n: E.s.mapa + 1, total: PASSOS })}.`), put(`${tr(TRETS[E.s.hero.type].name)}${['', ' II', ' III', ' IV'][E.s.tret.rang]}: ${tretDiu(E.s.hero.type, E.s.tret.rang, num)}`), tr('Camina per carregar el molinet; atura’t i pica tot el que tens al voltant.')],
    relics: E.s.slots.map(idDe),
    relicsName: E.s.tro.total ? 'Artefactes i troballes' : 'Artefactes',
    trob: E.s.tro.ordre.map((k) => [iconaDe(k), E.s.tro.n[k]]),
    // Les ultis que es tenen: tocar-ne una la posa, i la càrrega es queda com estava
    bloc: E.s.ulti.id ? () => PANELL.blocUlti(E.s, (id) => {
      X.posaUlti(E.s, id);
      UD.prepara(E);
      guarda();
    }) : null,
    onRelics: () => PANELL.llista({ s: E.s, mostra, onClose: () => { E.pausat = false; pausa(); } }),
    llibre: PROESA.alReceptari(E.save),
    onLlibre: () => PANELL.receptari({ save: E.save, mostra, onMarca: () => { E.s.crida = E.save.crida; E.o.store(); }, onClose: () => { E.pausat = false; pausa(); } }),
    onOpts: E.o.onOpts,
    onClose: torna,
    onQuit: () => {
      torna();
      acaba(false, true);
    },
  });
}

// ---------- El dit i el teclat ----------

const radi = () => 40 * (E.v.u / E.v.dpr);

export function dit(e, rect) {
  if (!E) return;
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const j = E.joy;
  if (e.type === 'pointerdown') {
    e.preventDefault();
    if (E.pausat || UI.isOpen()) return;
    // El botó de la ulti va amb qualsevol dit, també mentre un altre guia l'heroi
    if (UD.toca(E, x * E.v.dpr, y * E.v.dpr)) return demanaUlti();
    if (j) return;
    if (E.pas) VI.saltaPas(E); // el mateix dit ja és el que guiarà l'heroi
    E.joy = { id: e.pointerId, x0: x, y0: y, x: 0, y: 0 };
    try {
      E.v.cv.setPointerCapture(e.pointerId);
    } catch (_) { /* no passa res */ }
    return;
  }
  if (!j || e.pointerId !== j.id) return;
  if (e.type !== 'pointermove') {
    E.joy = null;
    return;
  }
  const r = radi();
  const dx = x - j.x0;
  const dy = y - j.y0;
  const d = Math.hypot(dx, dy);
  if (d > r * 1.4) {
    // Si el dit se'n va lluny, la palanca el segueix
    j.x0 = x - (dx / d) * r * 1.4;
    j.y0 = y - (dy / d) * r * 1.4;
  }
  const k = d < r * 0.16 ? 0 : 1 / r;
  j.x = (x - j.x0) * k;
  j.y = (y - j.y0) * k;
}

// Llança la que es porta posada, si és plena; si no, el botó diu que no
function demanaUlti() {
  const Q = E.s.ulti;
  if (Q.ara) return;
  if (Q.c >= 1) return void (E.llanca = true);
  E.ult.nega = 1;
  A.play('deny', undefined, 0.3);
}

const CAP_A = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
function tecla(e) {
  if (E && E.pas && e.type === 'keydown') VI.saltaPas(E);
  if (E && (e.code === 'Space' || e.code === 'KeyE')) {
    if (e.type !== 'keydown' || e.repeat || E.pausat || UI.isOpen() || !UD.hiHaBoto(E)) return;
    e.preventDefault();
    E.teclat = true;
    return demanaUlti();
  }
  if (!E || !CAP_A[e.code]) return;
  E.teclat = true;
  if (e.type === 'keydown' && !UI.isOpen()) E.tecles.add(e.code);
  else E.tecles.delete(e.code);
}

function entrada() {
  const inp = guia();
  if (!E.llanca) return inp;
  E.llanca = false;
  return { x: inp.x, y: inp.y, ulti: true };
}
function guia() {
  if (E.pilot) return E.pilot(E.s);
  if (E.joy) return E.joy;
  let x = 0;
  let y = 0;
  for (const k of E.tecles) {
    x += CAP_A[k][0];
    y += CAP_A[k][1];
  }
  return { x, y };
}

// ---------- El que passa, en imatge i so ----------

const avisa = (a) => {
  // Els avisos es posen a la cua; si se n'acumulen, els vells passen de pressa: el darrer sempre és el que corre.
  // `segueix`: aquest s'espera que els altres s'hagin llegit
  const b = { t: 0, dur: 1.7, ...a };
  if (!E.avis) E.avis = b;
  else {
    if (!a.segueix) for (const v of [E.avis, ...E.cua]) v.dur = Math.min(v.dur, v.t + 0.6);
    E.cua.push(b);
  }
};
// Els que ja porten el seu cop dibuixat, on toca: cap estrella al mig
const SEVA = { batec: 1, tro: 1, martell: 1, puny: 1, escut: 1 };
const anell = (x, y, r0, r1, color, dur = 0.34, w = 1.8, light = false) => E.fx.rings.push({ x, y, r0, r1, color, life: 0, max: dur, w, light, s: RND() * 60 });

// Com es veu i com sona cada esclat: color (el de la seva mena), so, tremolor, enderrocs
const ESCLAT = {
  polvora: ['#ff9a4a', 'boom', 1, '#4a3b30'], lava: ['#ff8a3a', 'flama', 0.5, '#3b2a26'], cometa: ['#86d6ff', 'burst', 0.4, '#6b7788'], pluja: ['#a9e4ff', 'burst', 0.3, '#cfefff'],
  puny: ['#f2cf8a', 'slam', 1.8, '#6c7078'], tro: ['#b18cff', 'quake', 1, '#545862'], martell: ['#f2cf8a', 'bonk', 0.5, '#6c7078'], batec: ['#ffb07a', 'bump', 0, null],
  escut: ['#f2dcae', 'block', 0.8, null], cuirassa: ['#a2dc4e', 'spikes', 1, null], fanal: ['#ffb35a', 'flama', 1.6, null],
  bomba: ['#ff8a4a', 'boom', 1.5, '#3b2a26'], // la dels enemics de la Farga
  oliba: ['#ff7a88', 'urpes', 0.5, '#f2e6cf'], cacera: ['#ff7a88', 'urpes', 0.5, '#f2e6cf'], gel: ['#a9e4ff', 'glac', 0, '#cfefff'],
  ninot: ['#ff9a4a', 'boom', 0.9, '#6b5432'], // el ninot de palla, quan peta
  metxa: ['#ffb35a', 'flama', 0.3, '#3b2a26'], armadura: ['#ffd9a0', 'block', 1, null], // els trets del Cremallot i de l'Escuder
  bola: ['#ff8a3a', 'boom', 1, '#3b2a26'], calamarsa: ['#a9e4ff', 'glac', 0.15, '#cfefff'], // les reaccions que cauen o que roden
  redoble: ['#ffb648', 'tabal', 0, null], // el timbal del Timbaler
  doll: ['#6fd8ff', 'glac', 0, null], estel: ['#ffd66a', 'burst', 0.35, null], // l'aigua de la Gàrgola i els estels de l'Astròloga
  gebre: ['#bfeaff', 'glac', 0.2, '#cfefff'], // el gel que es trenca
  tentacle: ['#38f0dc', 'estreny', 0.8, null], // els tentacles de l'Ofegat, quan estrenyen
  petard: ['#ff8a3a', 'petard', 0.35, null], esquella: ['#ffe9b0', 'soft', 0.5, null], // les troballes que esclaten
  eq_davantal: ['#ff9a4a', 'flama', 0.6, '#3b2a26'], eq_brasa: ['#ff9a4a', 'petard', 0.2, '#3b2a26'], // i les peces d'equip
  eq_lluna: ['#cfd8ff', 'burst', 0.3, null], eq_esclops: ['#e8c79a', 'slam', 0.5, '#6b5a48'],
};
// Quan ve un enemic fort es diu qui és, i prou: el que fa es veu a terra. El nom, com es diu quan en venen uns quants, i el so
const FORTS = {
  banyut: ['Ve un Banyut', 'Venen {n} Banyuts', 'toll'],
  gripau_vell: ['Ve un Gripau vell', 'Venen {n} Gripaus vells', 'croak'],
  espinos_gros: ['Ve un Espinós gros', 'Venen {n} Espinosos grossos', 'spikes'],
  gegant: ['Ve el Gegant', 'Venen {n} Gegants', 'gegant'],
  cucafera: ['Ve la Cucafera', 'Venen {n} Cucaferes', 'cucafera'],
  drac: ['Ve el Drac', 'Venen {n} Dracs', 'drac'],
  cavaller: ['Ve el Cavaller de la campana', 'Venen {n} Cavallers de la campana', 'dong'],
  troll: ['Ve el Troll', 'Venen {n} Trolls', 'gegant'],
  marques: ['Ve el Marquès del Mirall', 'Venen {n} Marquesos del Mirall', 'vestir'],
  talp: ['Ve el Talp Miner', 'Venen {n} Talps Miners', 'quake'],
};
// El que passa a mitja nit: com sona i de quin color és l'avís
// El que es diu quan surt un cap final: segons si és ella o ell, i si encara quedarà camí per triar o només el far
const VENC = [['Venç-la i s’obriran dos portals', 'Venç-la i s’obrirà l’últim portal'], ['Venç-lo i s’obriran dos portals', 'Venç-lo i s’obrirà l’últim portal']];
const SO_FET = { cofre: 'fall', cuques: 'pick', lluna: 'summon', setge: 'trap', garsa: 'corbs', difunts: 'toll', cor: 'croak', cendra: 'flama', banda: 'gralla', veta: 'brotvidre' };
const COLOR_FET = { lluna: '#ff8a7a', setge: '#ff8a7a', difunts: '#c9d8e6', cor: '#c9f08a', cendra: '#ffb48a', banda: '#ffd98a', veta: '#ffd56a' };

// Com sona cada tranquil quan s'enfada
const TRANQUIL_SO = { boc: 'toll', tortuga: 'croak', salamandra: 'flama', mulassa: 'gralla', escarabat: 'brotvidre' };
const SUMA = 0.32; // segons que una xifra encara pot créixer amb el cop següent
// Una xifra de mal: curta quan és molt grossa (63k, 1,2M), que en caben moltes i no tapen
const curt = (n) => (n < 1e4 ? String(Math.max(1, Math.round(n))) : n < 1e6 ? `${Math.floor(n / 1e3)}k` : `${num(Math.floor(n / 1e5) / 10, n < 1e7 ? 1 : 0)}M`);
// El que els altres mòduls poden fer servir quan passa alguna cosa: un anell, un rètol, un so i què s'hi guanya, de vèncer aquest cap
const EINES = {
  anell,
  avisa,
  so: (nom, gap, o) => A.play(nom, o, gap),
  diu: (type) => (E.s.un ? (FOES[type].ell ? 'Venç-lo i hauràs guanyat' : 'Venç-la i hauràs guanyat') : VENC[+(FOES[type].ell === true)][+(E.s.mapa >= PASSOS - 2)]),
};
function passa(ev) {
  const { fx, s } = E;
  const h = s.hero;
  if (s.far && FD.senyal(E, ev, { avisa, anell })) return;
  if (IND.senyal(E, ev, { avisa, anell })) return;
  if ((E.s.sala && SD.senyal(E, ev, { avisa, anell })) || GRD.senyal(E, ev)) return;
  if (E.s.sorra && ARD.senyal(E, ev, { avisa, anell })) return;
  if (MCD.senyal(E, ev, { anell, so: (nom, gap) => A.play(nom, undefined, gap) })) return;
  if (CPD.senyal(E, ev, EINES) || VLD.senyal(E, ev, EINES) || GDD.senyal(E, ev, EINES)) return;
  if (ev.t === 'ulti' && !E.mostra) {
    const P = E.save.pistes || (E.save.pistes = {});
    P.ulti = 1;
  }
  EN.senyal(E, ev);
  if (FOD.senyal(E, ev, EINES) || GYD.senyal(E, ev, EINES) || UD.senyal(E, ev, EINES) || TXD.senyal(E, ev, EINES)) return;
  switch (ev.t) {
    case 'cop': {
      // Les xifres són del color de la mena que ha picat; les d'una reacció, més grosses
      const m = MENES[ev.re ? REACCIONS[ev.re].de[1] : ev.mena];
      if (s.far && s.boss && !s.boss.clar) {
        // A les fosques gairebé no li fa res: xifres petites i grises, sense espurnes
        if (fx.nums.length < 7) FX.num(fx, ev.x, ev.y - 17, curt(ev.n), '#7c88aa', 6);
        if (!ev.suau) A.play('soft', undefined, 0.16);
        break;
      }
      if (fx.parts.length < 170 && !ev.suau) FX.sparks(fx, ev.x, ev.y - 6, ev.big ? 4 : 2, m ? m.clar : '#fff3d6', 70);
      // Els cops seguits d'un mateix color al mateix enemic se sumen a la mateixa xifra, que creix: menys xifres i més grosses
      const col = ev.crit ? '#ffe95c' : m ? (ev.re || ev.big ? m.color : m.clar) : PAL.bone;
      const mida = ev.ulti ? 7.5 : ev.crit ? 11 : ev.big ? (ev.re ? 11.5 : 9.5) : ev.re ? 8 : ev.suau ? 6 : 7;
      const dalt = s.boss && ev.id === s.boss.id && !s.far ? 72 : 17; // les d'un cap final li surten per sobre: que se'l vegi a ell
      const v = E.sumes.get(ev.id);
      if (v && v.o.color === col && v.o.life < SUMA && v.n < 1e9) {
        v.n += ev.n;
        v.cops++;
        FX.creix(v.o, `${curt(v.n)}${ev.crit ? '!' : ''}`, mida * Math.min(1.5, 1 + 0.07 * v.cops), ev.x, ev.y - dalt);
      } else if (fx.nums.length < (ev.ulti ? 13 : ev.big ? 24 : ev.re ? 20 : ev.suau ? 7 : 12)) {
        E.sumes.set(ev.id, { n: ev.n, cops: 1, o: FX.num(fx, ev.x, ev.y - dalt, `${curt(ev.n)}${ev.crit ? '!' : ''}`, col, mida) });
        if (E.sumes.size > 80) for (const [id, q] of E.sumes) if (q.o.life >= q.o.max) E.sumes.delete(id);
      }
      if (!ev.suau) A.play('soft', ev.crit || ev.big ? { crit: true } : undefined, 0.075);
      break;
    }
    // ----- Les reaccions i la cadena -----
    case 'reaccio':
      reaccio(ev);
      break;
    case 'hereta':
      if (E.salts.length < 12) E.salts.push({ ...ev, s: RND() * 50, life: 0, max: 0.24 });
      break;
    case 'eco':
      E.ecos.push({ x: ev.x, y: ev.y, r: ev.r, s: RND() * 50, life: 0, max: 0.5 });
      if (fx.parts.length < 210) FX.dust(fx, ev.x, ev.y, 3, '#9a958c', 60);
      A.play('bonk', undefined, 0.09);
      break;
    case 'fita':
      E.cadena.fita = { n: ev.n, p: ev.p, or: ev.or, t: 0 };
      A.play('fita', { k: Math.min(4, Math.floor(ev.n / 25)) }, 0.2);
      if (ev.p === 'iman') anell(h.x, h.y, 120, 8, PAL.spirit, 0.5, 2.6, true);
      else if (ev.p === 'cofre') {
        anell(h.x, h.y - 6, 8, 120, '#c8a2ff', 0.7, 3.4, true);
        FX.shake(fx, 2);
        A.buzz([20, 30, 40]);
      }
      break;
    // ----- L'or, els cofres del camp i les troballes -----
    case 'tro':
      OR.senyal(E, ev);
      break;
    case 'falta':
      FX.num(fx, ev.x, ev.y - 44, T(ev.n === 1 ? 'Falta 1 moneda' : 'Falten {n} monedes', { n: ev.n }), '#ffb0a0', 9);
      A.play('deny', undefined, 0.3);
      break;
    case 'cofre':
      E.oberts.push([ev.x, ev.y]);
      FX.sparks(fx, ev.x, ev.y - 10, 16, PAL.gold, 130);
      FX.dust(fx, ev.x, ev.y, 5, '#8a7763', 50);
      anell(ev.x, ev.y - 6, 6, 40, PAL.gold, 0.45, 2.4, true);
      A.buzz(16);
      break;
    case 'cofre_calma':
      // S'obre de cop: la llum blava, els safirs que salten i el que s'emporta
      FX.sparks(fx, ev.x, ev.y - 14, 30, '#6fc4ff', 170);
      FX.sparks(fx, ev.x, ev.y - 14, 12, '#e6f8ff', 110);
      FX.dust(fx, ev.x, ev.y, 5, '#6d7386', 50);
      anell(ev.x, ev.y - 8, 8, 66, '#4fb2ff', 0.6, 3, true);
      FX.num(fx, ev.x, ev.y - 66, T('+{n} safirs', { n: ev.n }), '#a9dcff', 17);
      A.play('safir', { k: 0.2 });
      A.play('safir', { k: 0.9 }, 0);
      A.play('relic');
      A.buzz([18, 40, 26]);
      break;
    case 'cadena_fi':
      E.cadena.n = ev.n;
      E.cadena.fi = 1;
      break;
    case 'mort': {
      const d = FOES[ev.type];
      E.ratxa = Math.min(24, E.ratxa + 1);
      E.ratxaT = 1.2;
      if (!d.manso && !E.mostra) OR.moneda(E, ev.x, ev.y, ev.elit || ev.boss ? 7 : 1);
      if (ev.boss || d.mini) FE.ensorra(E, d.mini ? d.ferit || postura(d.sprite, '_ferit') : ultima(d), ev.x, ev.y, { flip: ev.face < 0, mida: escala(d), tira: TOMBA[ev.type][0], trossos: TOMBA[ev.type][1], r: d.mini ? 16 : 24 });
      else if (fx.ghosts.length < 26 && !d.esclat) FX.ghost(fx, ev.elit ? postura(d.sprite, '_ferit') : d.sprite, ev.x, ev.y, { flip: ev.face < 0, scale: escala(d) }); // la bomba no se'n va: peta
      if (fx.parts.length < 220) FX.splat(fx, ev.x, ev.y - 5, ev.elit || ev.boss ? 26 : 5, ev.elit ? 120 : 62);
      A.play('kill', { big: ev.elit || ev.boss, n: Math.floor(E.ratxa / 3) }, 0.065);
      if (ev.elit) {
        FX.shake(fx, 2.2);
        A.buzz(30);
        anell(ev.x, ev.y, 6, 46, PAL.gold, 0.5, 2.4, true);
      }
      break;
    }
    case 'esclat': {
      if (E.s.sala && ev.by === 'fanal') break; // a la masmorra, l'onada del fanal és de llum, i deixa veure els safirs que en surten
      const clau = ESCLAT[ev.by] && ev.k !== 'lava' ? ev.by : ev.k;
      const [col0, so, sac, runa] = ESCLAT[clau] || ESCLAT.martell;
      const col = FOD.to(E, ev.by, col0);
      anell(ev.x, ev.y, ev.r * 0.3, ev.r, col, 0.32, 2.6, ev.r > 20);
      if (!FE.esclata(E, clau, ev.x, ev.y, ev.r) && !SEVA[ev.k]) FX.burst(fx, ev.x, ev.y - 4, ev.r * 0.62, col, RND() * 6.28, 0.17);
      if (fx.parts.length < 210) {
        FX.sparks(fx, ev.x, ev.y - 4, 7, col, ev.r * 5);
        if (runa) FX.chips(fx, ev.x, ev.y - 3, 4, runa, ev.r * 3.6);
        if (ev.k !== 'batec') FX.dust(fx, ev.x, ev.y, 4, '#8f8b96', ev.r * 1.6);
      }
      // El que té de propi cada un: punxes, un cor que s'infla, o el terra que s'esquerda
      if (ev.by === 'cuirassa') E.punxes.push({ x: ev.x, y: ev.y, r: ev.r, s: RND() * 50, life: 0, max: 0.36 });
      else if (ev.k === 'batec') E.batecs.push({ x: ev.x, y: ev.y, life: 0, max: 0.62 });
      else if (ev.k === 'puny' || ev.k === 'martell') E.esquerdes.push({ x: ev.x, y: ev.y, r: ev.r * (ev.k === 'puny' ? 1.05 : 0.75), s: RND() * 50, life: 0, max: ev.k === 'puny' ? 1.6 : 0.9 });
      else if (ev.k === 'bomba') {
        if (E.esquerdes.length < 14) E.esquerdes.push({ x: ev.x, y: ev.y, r: ev.r * 0.62, s: RND() * 50, life: 0, max: 1.3 });
        if (fx.parts.length < 230) FX.dust(fx, ev.x, ev.y - 6, 7, '#3a3236', ev.r * 2.2);
        A.buzz(18);
      }
      FX.shake(fx, sac);
      A.play(so, undefined, 0.11);
      break;
    }
    case 'remata':
      // El Carnisser remata: una creu vermella sobre qui cau
      if (E.creus.length < 14) E.creus.push({ x: ev.x, y: ev.y - 12, s: RND() * 40, life: 0, max: 0.34 });
      break;
    case 'fuetada':
      E.apres.fuets++;
      FX.shake(fx, 0.3 + ev.pow * 0.9);
      FX.dust(fx, ev.x, ev.y, 4 + Math.round(ev.pow * 5), '#9a97a4', 46);
      A.play('gir', undefined, 0.1);
      if (ev.pow > 0.85) {
        A.play('launch', { power: 0.8 }, 0.1);
        A.buzz(14);
        anell(ev.x, ev.y - 6, 12, 46, llumDe(h.type), 0.42, 2.2, true);
      }
      break;
    // ----- Els artefactes que s'obren jugant -----
    case 'oliba':
      A.play('oliba', undefined, 0.6);
      break;
    case 'neix':
      FX.sparks(fx, ev.x, ev.y - 8, 4, '#ffcf4a', 40);
      A.play('brunzit', undefined, 0.3);
      break;
    case 'atura':
      E.esferes.push({ x: ev.x, y: ev.y, r: ev.r, life: 0, max: 1.3 });
      A.play('atura');
      break;
    case 'glacada':
      E.gebres.push({ x: ev.x, y: ev.y, r: ev.r, s: RND() * 50, life: 0, max: 1.1 });
      anell(ev.x, ev.y, 12, ev.r * 1.5, '#cfefff', 0.6, 2.6, true);
      A.play('glacada');
      break;
    case 'llampec':
      A.play('zap', undefined, 0.12);
      break;
    case 'tall':
      A.play('gir', undefined, 0.14);
      break;
    case 'fil':
      E.fils.push({ ...ev, life: 0, max: 0.6 });
      // Gotes de tinta que salten al llarg del tall
      if (fx.parts.length < 200) for (const d of [-70, -25, 25, 70]) FX.splat(fx, ev.x + Math.cos(ev.an) * d, ev.y - 5 + Math.sin(ev.an) * d, 2, 55, ev.an + Math.PI / 2, 0.9, '#ff8a96');
      A.play('fil', undefined, 0.2);
      break;
    case 'ombra':
      {
        // Només l'última embranzida: una ratlla de punta a punta semblaria un raig
        const q = Math.min(1, 42 / (Math.hypot(ev.x1 - ev.x0, ev.y1 - ev.y0) || 1));
        E.ratlles.push({ x0: ev.x1, y0: ev.y1, x1: ev.x1 + (ev.x0 - ev.x1) * q, y1: ev.y1 + (ev.y0 - ev.y1) * q, life: 0, max: 0.24 });
      }
      A.play('dash', undefined, 0.16);
      break;
    case 'fona':
      FX.dust(fx, ev.x, ev.y, 3 + Math.round(ev.n / 2), '#b9ab92', 60);
      A.play('launch', { power: 0.5 }, 0.1);
      break;
    case 'escut':
      anell(ev.x, ev.y - 6, 3, 13, PAL.steel, 0.3, 1.4);
      A.play('vestir', undefined, 0.2);
      break;
    case 'para':
      FX.sparks(fx, ev.x, ev.y - 6, 6, PAL.steel, 90);
      A.play('clank', undefined, 0.08);
      if (!ev.small) FX.num(fx, ev.x, ev.y - 50, T('Parat'), PAL.steel, 10); // per damunt de la barra de vida
      break;
    case 'mal':
      E.malT = 0.5;
      E.gel = ACC.calm ? 0 : 0.055;
      FX.shake(fx, 3);
      FX.splat(fx, ev.x, ev.y - 8, 8, 80, null, undefined, '#b8262e');
      A.play('hurt');
      A.buzz(45);
      break;
    case 'reviu':
      if (!ev.torna) avisa({ text: 'Segon alè', dur: 1.6 });
      anell(ev.x, ev.y, 8, 100, PAL.spirit, 0.7, 3, true);
      A.play('revive');
      break;
    case 'fi':
      guarda(); // si es tanca el joc amb el compte enrere en marxa, en tornar-hi es torna a trobar
      E.lent = 0.5;
      E.avis = null;
      E.cua.length = 0;
      FX.splat(fx, ev.x, ev.y - 8, 22, 90);
      A.play('dead');
      A.buzz([60, 60, 120]);
      break;
    case 'elit': {
      // Si en venen uns quants, un sol avís: el del més important. I els que fan d'escorta arriben amb l'avís del cap final
      if (ev.i > 0 || ev.escorta || ev.darrere) break;
      const [text, molts, so] = FORTS[ev.type];
      const { mini } = FOES[ev.type];
      avisa({ text: ev.n > 1 ? T(molts, { n: ev.n }) : text, icones: ['elite', 'cofre'], color: mini ? '#ffb48a' : undefined, dur: mini ? 2.2 : 1.8 });
      if (mini) FX.shake(fx, 1.6);
      A.play(so);
      break;
    }
    // ----- El que passa a mitja nit -----
    case 'fet': {
      const f = FETS[ev.id];
      avisa({ text: f.name, sub: f.sub, icones: [f.icon], color: COLOR_FET[ev.id] || '#ffd98a', dur: 2.6 });
      A.play(SO_FET[ev.id]);
      if (ev.id === 'cofre') {
        // Ha caigut del cel: una claror on ha anat a parar
        anell(ev.x, ev.y, 8, 70, PAL.gold, 0.7, 3, true);
        FX.dust(fx, ev.x, ev.y, 10, '#8f8b96', 60);
      } else if (ev.id === 'lluna' || ev.id === 'difunts') FX.shake(fx, 1.2);
      break;
    }
    case 'fet_fi':
      break;
    case 'mercader':
      avisa({ text: 'El Mercader', sub: ev.n > 1 ? 'Ha tornat, i porta una cosa cara' : 'Ha parat a prop: atura’t al seu costat', icones: ['botiga'], color: '#ffb3dc', dur: 2.8, segueix: true });
      anell(ev.x, ev.y, 6, 40, '#ffb3dc', 0.6, 2.4, true);
      FX.dust(fx, ev.x, ev.y, 6, '#8f8b96', 50);
      A.play('mercat');
      break;
    case 'mercader_fi':
      FX.ghost(fx, 'mercader', ev.x, ev.y, { scale: ESCM });
      FX.dust(fx, ev.x, ev.y, 9, '#8f8b96', 60);
      A.play('exit', undefined, 0.2);
      break;
    case 'compra':
      if (ev.id) E.pops[ev.id] = 1;
      FX.sparks(fx, h.x, h.y - 10, 12, ev.k === 'puja' || ev.k === 'nou' ? '#ffd98a' : '#ff8aa0', 110);
      anell(h.x, h.y - 6, 5, 34, '#ffd98a', 0.5, 2.2, true);
      break;
    case 'venda':
      break;
    case 'emboscada':
      FX.num(fx, ev.x, ev.y - 34, T('Emboscada!'), '#ff8a7a', 11);
      anell(ev.x, ev.y, 30, 58, '#ff8a7a', 0.42, 2.4, true);
      FX.shake(fx, 1.8);
      A.play('bite');
      A.buzz(30);
      break;
    case 'surt':
      // Algú que surt de terra
      if (fx.parts.length < 170) {
        FX.dust(fx, ev.x, ev.y, 4, '#5a4a3a', 46);
        FX.chips(fx, ev.x, ev.y, 3, '#4a4038', 70);
      }
      A.play('spawn', undefined, 0.12);
      break;
    case 'enfonsa':
      FX.dust(fx, ev.x, ev.y, 12, '#5a4a3a', 50);
      FX.num(fx, ev.x, ev.y - 22, T('S’ha enfonsat'), '#b9b3c4', 9);
      A.play('bump');
      break;
    case 'obre_terra':
      // Fa massa estona que no es mou: la terra s'obre al seu voltant
      FX.shake(fx, 1.6);
      A.play('roots');
      A.buzz(20);
      break;
    case 'setge':
      anell(ev.x, ev.y, ev.r + 26, ev.r - 10, '#ff8a7a', 0.6, 3, true);
      FX.shake(fx, 2.2);
      A.play('slam');
      A.buzz([20, 30, 40]);
      break;
    case 'espanta':
      // La garsa s'enlaira abans d'hora: plomes, i la moneda que li cau
      FX.chips(fx, ev.x, ev.y - 8, 6, '#2a2a3a', 90);
      FX.sparks(fx, ev.x, ev.y - 8, 4, PAL.gold, 60);
      A.play('aleteig', undefined, 0.2);
      break;
    case 'sen_va':
      FX.chips(fx, ev.x, ev.y - 14, 7, '#2a2a3a', 80);
      FX.num(fx, ev.x, ev.y - 30, T('Se n’ha anat'), '#b9b3c4', 9);
      A.play('aleteig', undefined, 0.2);
      break;
    // ----- El rellotge, el cap final i el portal -----
    case 'queda':
      E.quedaT = 1;
      if (ev.n < 30) break;
      if (s.sala) avisa({ text: 'Queda un minut', color: SD.BLAU, dur: 2.2 });
      else avisa({ text: 'Queda un minut', sub: T('Després ve {el}', { el: tr(NITS[s.nit].el) }), color: '#ffcf6e', dur: 2.2 });
      A.play('minut');
      A.buzz(20);
      break;
    case 'desperta':
      // Falten dos minuts i ja no afluixarà: un corn lluny, terra que tremola i la música més ferma fins que caigui el cap
      E.quedaT = 1;
      avisa({ text: 'L’eixam es desperta', sub: 'Queden dos minuts', color: '#ff9c86', dur: 2.4 });
      anell(h.x, h.y - 6, 230, 24, '#ff9c86', 1, 3, true);
      FX.shake(fx, 3);
      A.play('desperta');
      A.buzz([30, 60, 30, 60, 70]);
      A.music(NITS[s.nit].musica, true);
      break;
    case 'retirada':
      // L'eixam toca el dos i la música s'esvaeix: alguna cosa en ve
      A.play('retirada');
      A.silenci();
      break;
    case 'temps':
      // Ja no queda ningú: el rellotge a zero, la fosca que s'acosta, el cor que batega i alguna cosa que se sent
      E.quedaT = 1;
      E.avis = null;
      E.cua.length = 0;
      avisa({ text: NITS[s.nit].ve, color: '#ff9c86', dur: 2 });
      if (s.gems.length) A.play('xucla');
      A.silenci();
      A.play('batecs');
      A.buzz([40, 150, 30, 830, 60, 150, 40]);
      break;
    case 'deixa_cofre':
      FX.chips(fx, ev.x, ev.y - 6, 6, '#8a6a3c', 90);
      FX.sparks(fx, ev.x, ev.y - 8, 8, PAL.gold, 90);
      A.play('relic', undefined, 0.3);
      break;
    case 'tornen':
      avisa({ text: 'L’eixam torna', color: '#ff9c86', dur: 1.8 });
      A.play('tornen');
      A.buzz([20, 60, 30]);
      break;
    case 'cap':
      // Com entra cada un, i el seu nom, a eixam-caps-dibuix.js
      A.music(NITS[s.nit].musica, true);
      break;
    case 'venc':
      // El cap cau: tot s'alenteix un moment i una claror s'emporta els altres
      E.cauT = 1;
      E.lent = 1.1;
      E.avis = null;
      E.cua.length = 0;
      avisa({ text: NITS[s.nit].final, dur: 2.1, color: '#ffe0a0' });
      anell(ev.x, ev.y - 8, 10, 250, '#ffe0a0', 1, 5, true);
      FX.sparks(fx, ev.x, ev.y - 12, 34, PAL.gold, 210);
      FX.shake(fx, 4.5);
      A.play('venc');
      A.buzz([40, 50, 40, 50, 140]);
      A.music(NITS[s.nit].musica);
      break;
    case 'tranquil':
      // El primer cop que se'n veu un de prop: qui és i que no fa res
      E.vistos = E.vistos || new Set();
      if (E.vistos.has(ev.type)) break;
      E.vistos.add(ev.type);
      avisa({ text: FOES[ev.type].name, sub: 'No et farà res si no el toques. Guarda un cofre de safirs', color: '#d8e6c4', dur: 3, segueix: true });
      break;
    case 'enfada':
      anell(ev.x, ev.y - 6, 8, 52, '#ff9a7a', 0.45, 3, true);
      FX.shake(fx, 1.6);
      A.play(TRANQUIL_SO[ev.type] || 'gegant', undefined, 0.3);
      break;
    case 'portal':
      if (ev.n > 1) avisa({ text: 'S’han obert dos portals', sub: 'Tria camí. O queda’t, i en vindran més', icones: s.portal.portes.map((p) => VI.EMBLEMA[p.a]), color: '#ffe0a0', dur: 3.4, segueix: true });
      else avisa({ text: 'S’ha obert un portal', sub: T('Et porta {a}. O queda’t, i en vindran més', { a: tr(NITS[s.portal.a].a) }), icones: ['portal'], color: VI.llumDe(s.portal.a).clar, dur: 3.4, segueix: true });
      A.play('portal_alca');
      break;
    case 'mult':
      // Quedar-s'hi val cada cop més, i es veu
      E.multT = 1;
      FX.num(fx, h.x, h.y - 40, T('Punts ×{n}', { n: num(ev.n, 1) }), PAL.gold, 11);
      A.play('multi', { k: Math.min(5, (ev.n - 1) * 2) }, 0.2);
      break;
    case 'mossega':
      // I també es paga cada cop més
      E.dentsT = 1;
      if (ev.n === 1) avisa({ text: 'L’eixam s’enfurisma', sub: 'Com més t’hi quedis, més mal et faran', icones: ['heartHalf'], color: '#ff8a78', dur: 3, segueix: true });
      A.play('crida', {}, 0.5);
      A.buzz(30);
      break;
    case 'passa':
      E.joy = null;
      E.tecles.clear();
      E.avis = null;
      E.cua.length = 0;
      anell(ev.x, ev.y - 30, 90, 8, VI.llumDe(VI.desti(s)).color, 0.8, 4, true);
      A.play('portal_passa');
      A.buzz([20, 30, 60]);
      break;
    case 'arriba':
      // A l'altra banda: camp nou, i res del que es veia a l'altre
      Object.assign(E, net(), FD.nou());
      mida(E);
      [E.cam.x, E.cam.y] = s.far ? FD.camera(E) : [s.hero.x, s.hero.y];
      E.multT = E.dentsT = E.quedaT = E.portalT = E.fitxaT = E.cauT = E.sols = E.lent = E.gel = 0;
      VI.comencaPas(E, ev.mapa - 1, ev.mapa, ev.fet);
      UI.pauseButton(false);
      A.music(NITS[s.nit].musica);
      guarda();
      break;
    case 'regal':
      // El regal del portal es veu mentre es passa d'un mapa a l'altre
      if (E.pas) E.pas.dona = ev.id;
      break;
    case 'esbart':
      A.play('aleteig', undefined, 0.3);
      break;
    case 'avis':
      if (ev.type === 'banyut') A.play('bite', undefined, 0.25);
      else if (ev.type === 'gripau' || ev.type === 'gripau_vell') A.play('croak', undefined, 0.3);
      break;
    // Un enemic s'hi tira
    case 'embat':
      A.play('embat', { gros: FOES[ev.type].mass > 1.6 }, 0.12);
      break;
    // ----- El Pantà -----
    case 'rauc':
      anell(ev.x, ev.y, ev.a, ev.b + 3, '#ffd9a0', 0.3, ev.elit ? 3 : 2, true);
      if (ev.elit) FX.shake(fx, 1.2);
      A.play('bump', undefined, 0.12);
      break;
    case 'picada':
      A.play('dash', undefined, 0.15);
      break;
    case 'tela':
      E.ratlles.push({ x0: ev.x0, y0: ev.y0 + 2, x1: ev.x, y1: ev.y + 8, w: 2.2, color: '#f1f4ff', fons: '#3a4252', life: 0, max: 0.3 });
      A.play('trap', undefined, 0.15);
      break;
    case 'enganxat':
      FX.num(fx, ev.x, ev.y - 22, T('Teranyina!'), '#f1f4ff', 10);
      A.play('trap', undefined, 0.2);
      break;
    case 'estripa':
      FX.chips(fx, ev.x, ev.y - 2, 7, '#e6ebf5', 60);
      if (ev.foc) FX.sparks(fx, ev.x, ev.y - 3, 6, '#ffb35a', 70);
      break;
    case 'closca':
      FX.chips(fx, ev.x, ev.y - 10, 9, '#8a8177', 110);
      FX.dust(fx, ev.x, ev.y - 4, 6, '#9a97a4', 50);
      FX.num(fx, ev.x, ev.y - 30, T('Closca trencada'), PAL.gold, 9);
      A.play('bonk', undefined, 0.1);
      break;
    case 'fuig':
      // S'enfonsa al fang
      FX.splat(fx, ev.x, ev.y - 4, 7, 55, null, undefined, '#4a5632');
      FX.dust(fx, ev.x, ev.y, 4);
      break;
    case 'menja':
      FX.num(fx, ev.x, ev.y - 30, '+', '#9be06a', 14);
      FX.splat(fx, ev.x, ev.y - 8, 6, 60, null, undefined, '#6f8a44');
      A.play('xucla', undefined, 0.15);
      break;
    case 'llavors':
      A.play('seeds');
      break;
    case 'tanca':
      FX.shake(fx, 2);
      A.play('spikes');
      break;
    case 'desclou':
      if (ev.sola) break;
      FX.num(fx, ev.x, ev.y - 58, T('Oberta!'), PAL.gold, 12);
      FX.shake(fx, 3.4);
      E.gel = ACC.calm ? 0 : 0.09;
      anell(ev.x, ev.y - 20, 10, 70, '#fff3c9', 0.4, 3, true);
      FX.sparks(fx, ev.x, ev.y - 24, 14, '#fff3d6', 140);
      A.play('smash');
      A.buzz(30);
      break;
    case 'punxa':
      A.play('spikes', undefined, 0.35);
      break;
    case 'capfa':
      if (ev.what === 'arrels' || ev.what === 'tija') A.play('roots', undefined, 0.2);
      else if (ev.what === 'espores') A.play('spores', undefined, 0.2);
      else if (ev.what === 'martell') A.play('cadena', undefined, 0.2);
      else if (ev.what === 'ferro') A.play('ferralla', undefined, 0.2);
      else if (ev.what === 'bombes') A.play('lob', undefined, 0.2);
      break;
    // ----- La Farga -----
    case 'metxa':
      if (fx.parts.length < 200) FX.sparks(fx, ev.x, ev.y - 16, 4, '#ffd98a', 60);
      A.play('metxa', undefined, 0.12);
      break;
    case 'pues':
      if (ev.elit) FX.shake(fx, 1);
      A.play('spikes', undefined, 0.15);
      break;
    case 'llança':
      FX.sparks(fx, ev.x, ev.y - 30, 5, '#ffb35a', 70);
      A.play('lob', undefined, 0.15);
      break;
    case 'esquerda':
      // Una bomba ha esclatat a tocar del Forjador roent: s'esquerda, es refreda i queda aturat
      FX.shake(fx, 4);
      E.gel = ACC.calm ? 0 : 0.1;
      anell(ev.x, ev.y - 14, 12, 90, '#bfe6ff', 0.55, 3.2, true);
      FX.chips(fx, ev.x, ev.y - 16, 14, '#4a4d58', 140);
      FX.dust(fx, ev.x, ev.y - 18, 12, '#c9d6de', 70);
      FX.num(fx, ev.x, ev.y - 64, T('Esquerdat'), PAL.gold, 10);
      A.play('smash');
      A.buzz(30);
      break;
    case 'roent':
      anell(ev.x, ev.y - 14, 10, 70, '#ff8a3a', 0.5, 2.8, true);
      FX.num(fx, ev.x, ev.y - 64, T('Roent'), '#ff9a4a', 9);
      A.play('flama', undefined, 0.2);
      break;
    case 'obre':
      FX.dust(fx, ev.x, ev.y, 9, '#7a6a58', 50);
      A.play('bonk', undefined, 0.1);
      break;
    case 'aixeca':
      for (const [x, y] of ev.at || []) {
        FX.dust(fx, x, y, 7, '#6a5c4c', 40);
        FX.chips(fx, x, y, 3, '#4a3f36', 60);
      }
      A.play('summon', undefined, 0.2);
      break;
    case 'envesteix':
      FX.dust(fx, ev.x, ev.y, 8, '#8f8b96', 50);
      A.play('dash', undefined, 0.1);
      break;
    case 'xoc':
      // El que envestia s'ha estavellat contra una cosa del camp
      FX.shake(fx, 1.6);
      FX.sparks(fx, ev.x, ev.y - 8, 8, '#fff3d6', 110);
      FX.dust(fx, ev.x, ev.y, 7, '#9a97a4', 60);
      A.play('slam', undefined, 0.1);
      A.buzz(22);
      FX.num(fx, ev.x, ev.y - 54, T('Estabornit'), PAL.gold, 10);
      break;
    case 'trenca': {
      const fusta = !!COSES[ev.nom].fusta;
      const n = 1 + Math.round(ev.a / 9);
      for (let i = 0; i < n; i++) {
        const x = ev.x + (n > 1 ? (i / (n - 1) - 0.5) * ev.a * 1.6 : 0);
        FX.chips(fx, x, ev.y - 8, 7, fusta ? '#6b4a34' : '#7d7f92', 95);
        FX.dust(fx, x, ev.y - 2, 6, fusta ? '#8a7763' : '#9a97a4', 48);
      }
      FX.shake(fx, 1.4);
      A.play(fusta ? 'bonk' : 'slam', undefined, 0.12);
      break;
    }
    case 'cau':
      if (ev.k === 'arrel' || ev.k === 'tija') {
        // Una arrel que surt de terra de cop (o, al voltant de la Flor, tot un cercle)
        E.arrels.push({ x: ev.x, y: ev.y, r: ev.r, k: ev.k, s: RND() * 50, life: 0, max: ev.k === 'tija' ? 0.55 : 0.46 });
        if (fx.parts.length < 150) FX.dust(fx, ev.x, ev.y, ev.k === 'tija' ? 12 : 3, '#5a4a3a', ev.r * 2.2);
        if (ev.k === 'tija') FX.shake(fx, 2.4), A.play('slam', undefined, 0.1);
        break;
      }
      if (ev.k === 'espora') {
        FX.splat(fx, ev.x, ev.y - 3, 6, 50, null, undefined, '#9bbf4a');
        A.play('spores', undefined, 0.15);
        break;
      }
      if (ev.martell) {
        // El martell del Forjador: el cop més fort de la nit
        anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.5, '#ffb35a', 0.45, 3.6, true);
        FX.sparks(fx, ev.x, ev.y - 4, 14, '#ffd98a', 170);
        FX.chips(fx, ev.x, ev.y, 10, '#3b2a26', 130);
        FX.dust(fx, ev.x, ev.y, 12, '#5a4a44', ev.r * 2.4);
        FX.shake(fx, 4.2);
        A.play('enclusa');
        A.buzz(40);
        break;
      }
      if (ev.k === 'carbo' || ev.k === 'ferro' || ev.k === 'cendra') {
        const foc = ev.k !== 'ferro';
        anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.2, foc ? '#ff8a3a' : '#c9d2dc', 0.34, 2, foc);
        if (fx.parts.length < 200) {
          if (foc) FX.sparks(fx, ev.x, ev.y - 3, 7, '#ffb35a', 90);
          else FX.chips(fx, ev.x, ev.y, 5, '#4a4d58', 90);
          FX.dust(fx, ev.x, ev.y, 4, foc ? '#5a3a30' : '#8f8b96', ev.r * 2);
        }
        A.play(foc ? 'flama' : 'clank', undefined, 0.12);
        break;
      }
      anell(ev.x, ev.y, ev.r * 0.4, ev.r * 1.25, ev.small ? '#ff9a6a' : '#ffd9a0', 0.38, ev.small ? 1.8 : 3.2, true);
      FX.dust(fx, ev.x, ev.y, ev.small ? 5 : 14, '#8f8b96', ev.r * 2.4);
      if (!ev.small) {
        FX.chips(fx, ev.x, ev.y, 9, '#545862', 120);
        FX.shake(fx, 3.4);
        A.play('slam');
        A.buzz(35);
      } else A.play('runa', undefined, 0.12);
      break;
    case 'toc':
      A.play('dong', undefined, 0.2);
      break;
    case 'cuca':
      A.play('spark', undefined, 0.09);
      break;
    case 'nivell':
      E.nivellT = 1;
      anell(h.x, h.y, 6, 40, PAL.spirit, 0.5, 2.2, true);
      break;
    case 'recull':
      A.play(ev.k === 'cor' ? 'heal' : ev.k === 'iman' ? 'xucla' : ev.k === 'cofre' || ev.k === 'tresor' || ev.k === 'ulti' ? 'relic' : 'coin');
      if (ev.k === 'moneda') {
        FX.num(fx, ev.x, ev.y - 14, `+${ev.n}`, PAL.gold, 8);
        OR.moneda(E, ev.x, ev.y, 3);
      }
      else if (ev.k === 'cofre') E.caiguts.push([ev.x, ev.y]);
      else if (ev.k === 'iman') anell(ev.x, ev.y, 100, 8, PAL.spirit, 0.45, 2, true);
      break;
    case 'gerra':
      FX.chips(fx, ev.x, ev.y - 6, 7, '#8a6a4c', 80);
      A.play('smash', undefined, 0.08);
      break;
    case 'llum':
      if (E.brases.length < 40) E.brases.push({ x0: ev.x, y0: ev.y - 8, x1: ev.x1, y1: ev.y1 - 46, t: 0, T: 0.5 + RND() * 0.22, cx: (RND() - 0.5) * 34, cy: 12 + RND() * 22 });
      break;
    case 'fanal':
      FX.shake(fx, 2.4);
      anell(ev.x, ev.y - 40, 10, 170, '#ffcf8a', 0.9, 4, true);
      FX.sparks(fx, ev.x, ev.y - 44, 26, '#ffcf8a', 150);
      A.play('clear');
      A.buzz([25, 40, 60]);
      break;
    case 'fusio': {
      // La primera vegada que es fa cada una, queda apuntada al receptari i dona granats
      const ids = ev.id ? [ev.id] : ev.ids;
      const premi = PROESA.fosa(E.save, ids);
      E.o.store();
      E.pops[ids[0]] = 1;
      E.lent = 0.35;
      anell(h.x, h.y - 6, 8, 120, '#ffd98a', 0.8, 4, true);
      FX.sparks(fx, h.x, h.y - 8, 30, '#ffd98a', 170);
      FX.shake(fx, 2.6);
      A.play('fusio');
      avisa({ text: put(nomDe({ ids })), sub: put(descDe({ ids })), peu: premi ? T('Fusió nova: +{n} granats', { n: premi }) : '', fusio: { id: ids.join('+'), de: ev.id ? RECEPTES[ev.id].from : ids }, dur: premi ? 3.4 : 2.8 });
      break;
    }
    case 'cura':
      FX.num(fx, ev.x, ev.y - 28, '+', '#ff8a8a', 14);
      A.play('mend', undefined, 0.2);
      break;
    // ----- El tret de cada heroi -----
    case 'encenedor':
      // El Fanaler: el fanal que acaba d'encendre el refà
      E.tretT = 1;
      FX.num(fx, ev.x, ev.y - 30, '+', '#ff8a8a', 15);
      anell(ev.x, ev.y - 8, 6, 30, '#ffcf8a', 0.5, 2, true);
      A.play('heal', undefined, 0.2);
      break;
    case 'aleteig':
      // L'Arna surt disparada: polsim on era i un cop d'aire
      E.tretT = 1;
      FX.dust(fx, ev.x, ev.y, 7, '#b9a6d8', 70);
      if (fx.parts.length < 200) FX.sparks(fx, ev.x, ev.y - 8, 6, '#e6c8ff', 90);
      A.play('aleteig', undefined, 0.1);
      break;
    case 'estampada': {
      // El Roc: dos enemics que topen. Una estrella de cop on es toquen i pols cap on anava l'empès
      E.tretT = 1;
      const k = Math.min(1, ev.n / 220);
      if (fx.bursts.length < 14) FX.burst(fx, ev.x, ev.y - 7, 8 + 6 * k, '#fff0b8', ev.an || 0, 0.17);
      if (fx.parts.length < 210) {
        FX.sparks(fx, ev.x, ev.y - 6, 4, '#fff0b8', 110);
        FX.dust(fx, ev.x, ev.y - 2, 3, '#9a958c', 52, ev.an || 0, 1.2);
      }
      if (fx.rings.length < 26) anell(ev.x, ev.y - 6, 3, 13 + 5 * k, '#ffe9a8', 0.22, 2.2);
      FX.shake(fx, 0.5 + 0.6 * k);
      A.play('bonk', undefined, 0.09);
      break;
    }
    case 'reguera':
      // El Cremallot s'atura i cala foc als del voltant: un anell de foc que s'obre fins on arriba
      E.tretT = 1;
      anell(ev.x, ev.y - 4, 8, ev.r, '#ff9a4a', 0.34, 2.4, true);
      if (fx.parts.length < 200) FX.sparks(fx, ev.x, ev.y - 14, 8, '#ffe0a8', 110);
      A.play('metxa', undefined, 0.12);
      break;
    case 'armadura':
      E.tretT = 1;
      if (ev.k === 'planta') {
        // L'armadura s'ha endut el cop i s'ha quedat plantada
        FX.sparks(fx, ev.x, ev.y - 10, 9, '#ffd9a0', 120);
        FX.num(fx, ev.x, ev.y - 30, T('Parat'), PAL.steel, 10);
        FX.shake(fx, 1.6);
        A.play('ferralla', undefined, 0.1);
        A.buzz(20);
      } else if (ev.k === 'cau') {
        // Ja no enganya ningú: es desfà
        FX.ghost(fx, 'escuder_arm', ev.x, ev.y, { scale: 0.98 });
        FX.dust(fx, ev.x, ev.y, 6, '#8f8b96', 50);
        A.play('clank', undefined, 0.1);
      } else {
        // Se la torna a posar (recollida o refeta)
        anell(ev.x, ev.y - 8, 20, 6, '#ffa63c', 0.3, 2, true);
        A.play('vestir', undefined, 0.2);
      }
      break;
    case 'carta':
      E.tretT = 1;
      A.play('carta', undefined, 0.2);
      break;
    case 'guanyada':
      E.guanyada = true;
      A.music('camp');
      A.play('victory');
      break;
    default:
  }
}

// Quant tremola tot amb cada reacció (0.3, si no hi és) i les engrunes que en salten
const SACSEJA = { sobrecarrega: 1.7, retruny: 1.6, llamproig: 1.5, deflagracio: 1, fractura: 0.9, trencadissa: 0.7, vapor: 0.5, setdesang: 0.5 };
const gotes = (x, y, n, color) => {
  for (let i = 0; i < n && E.gotes.length < 18; i++) {
    const a = RND() * 6.28;
    E.gotes.push({ x, y: y - 8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 30, color, s: RND() * 50, t: 0 });
  }
};
const ENGRUNES = {
  trencadissa: (fx, { x, y }) => FX.chips(fx, x, y - 6, 9, '#cfefff', 150),
  sangfreda: (fx, { x, y }) => FX.chips(fx, x, y - 4, 7, '#cfefff', 110),
  sobrecarrega: (fx, { x, y }) => (FX.chips(fx, x, y - 4, 7, '#3b2a26', 170), FX.dust(fx, x, y, 7, '#5a4a44', 90)),
  retruny: (fx, { x, y }) => (FX.chips(fx, x, y - 2, 7, '#6c7078', 130), FX.dust(fx, x, y, 8, '#8f8b96', 100)),
  fractura: (fx, { x, y, an }) => (FX.chips(fx, x, y - 8, 7, '#fff0cf', 140), FX.splat(fx, x, y - 8, 5, 90, an, 0.9, '#c8283c')),
  roent: (fx, { x, y }) => FX.sparks(fx, x, y - 6, 9, '#ffd56a', 170),
  gangrena: (fx, { x, y }) => FX.splat(fx, x, y - 6, 9, 80, null, undefined, '#7ba33a'),
  pustula: (fx, { x, y }) => FX.splat(fx, x, y - 6, 12, 110, null, undefined, '#a2dc4e'),
  contagi: (fx, { x, y }) => FX.splat(fx, x, y - 6, 5, 70, null, undefined, '#a2dc4e'),
  setdesang: (fx, { x, y }) => (FX.splat(fx, x, y - 6, 8, 90, null, undefined, '#d8283e'), gotes(x, y, 4, '#ff5468')),
  bola: (fx, { x, y, an }) => FX.dust(fx, x, y, 5, '#5a4a44', 80, an + Math.PI, 0.9),
  llamproig: (fx, { x1, y1 }) => (FX.sparks(fx, x1, y1 - 6, 12, '#ff8a98', 170), FX.dust(fx, x1, y1, 6, '#5a4a4c', 80)),
};
// Dues menes han reaccionat: es dibuixa, sona i, si és la primera vegada, s'explica
function reaccio(ev) {
  const { fx, save } = E;
  const R = REACCIONS[ev.id];
  FE.neix(E, ev);
  E.cadena.n = ev.n;
  E.cadena.pop = 1;
  if (ev.fort) E.apres.fortes++;
  if (fx.parts.length < 230) {
    for (const m of R.de) FX.sparks(fx, ev.x, ev.y - 6, 4, MENES[m].color, 120);
    if (ENGRUNES[ev.id]) ENGRUNES[ev.id](fx, ev);
  }
  FX.shake(fx, SACSEJA[ev.id] || 0.3);
  A.play(`r_${ev.id}`, { n: ev.n }, 0.12);
  if (PROESA.reacciona(save, ev.id)) {
    // La primera vegada de totes: el temps va a poc a poc un moment i un rètol diu què ha passat
    E.desar = true;
    E.lent = Math.max(E.lent, 0.5);
    anell(ev.x, ev.y - 6, 10, 80, MENES[R.de[1]].color, 0.7, 3.2, true);
    A.play('troballa', undefined, 0.3);
    if (E.cua.length < 2) avisa({ text: R.name, sub: R.desc, peu: T('Reacció nova: +{n} granats', { n: PROESA.PREMI_REACCIO }), reaccio: ev.id, dur: 2.7, segueix: true });
  }
}

// Un artefacte que es porta, pel seu id (o el del primer, si és fos); si encara no es porta, tot sol
const dut = (id) => E.s.slots.find((o) => o.ids[0] === id) || { ids: [id] };
const nomTot = (o) => (o.k === 'tro' ? tr(TROBALLES[o.id].name) : T('{x} nv. {n}', { x: nomDe(dut(o.id)), n: PU.nivell(o) }));
const pujats = (got) => put(got.map(nomTot).join(' · '));
const dibuixDe = (o) => (o.k === 'tro' ? iconaDe(o.id) : idDe(dut(o.id)));

// ---------- Els cofres ----------

const cartaTro = (id) => ({ icon: iconaDe(id), marc: PANELL.MARC_RAR[TROBALLES[id].rar], color: raresaDe(id).color });
const cartaArt = (id, rar) => ({ icon: idDe(dut(id)), marc: PANELL.MARC_RAR[rar], color: RARESES[rar].color });
// Una tira de la ruleta: les cartes que passen i, al seu lloc, el que ha tocat. L: els artefactes que podien pujar. min: la raresa que tenen com a mínim
function tira(o, L, min) {
  const { s, save } = E;
  const passen = o.k === 'tro' ? () => cartaTro(una(s, RND)) : () => cartaArt(L.length ? L[Math.floor(RND() * L.length)] : o.id, PU.raresa(s, RND, min));
  const cartes = Array.from({ length: CARTES }, passen);
  let premi;
  if (o.k === 'tro') {
    const d = TROBALLES[o.id];
    const nova = PROESA.trobada(save, o.id);
    if (nova) E.desar = true;
    premi = { ...cartaTro(o.id), rar: d.rar, nom: d.name, sota: raresaDe(o.id).name, desc: d.desc, n: o.n, abans: o.n > 1 ? num(xifra(o.id, o.n - 1)) : null, ara: num(xifra(o.id, o.n)), granats: nova ? PROESA.PREMI_TROBALLA : 0 };
  } else premi = { ...cartaArt(o.id, o.rar), rar: o.rar, nom: put(nomDe(dut(o.id))), sota: put(`${tr(RARESES[o.rar].name)} · ${PANELL.nivellEl(o)}`), cos: PANELL.filesEl(o.canvis), n: 1 };
  cartes[FI] = premi;
  return { cartes, premi };
}
// Un cofre corrent no para la partida: s'obre allà mateix, es llegeix què ha tocat i se'n va al seu lloc. La ruleta es guarda per als primers de cada
// partida, per quan en surt una cosa rara o millor i per quan en surt més d'una.
const RULETES = 2;
const raresaQue = (o) => (o.k === 'tro' ? TROBALLES[o.id].rar : o.rar);
function obreCofre(got, L, fusta, [x, y] = [E.s.hero.x, E.s.hero.y - 18]) {
  const [o] = got;
  if (E.auto || got.length > 1 || E.girs < RULETES || raresaQue(o) > 1) return ensenya(got, L, fusta);
  const { color } = o.k === 'tro' ? raresaDe(o.id) : RARESES[o.rar];
  A.play('obre_cofre', { or: !fusta });
  A.play('targeta', { k: raresaQue(o), i: 0, d: 0.16 }, 0);
  A.buzz(8);
  OR.mostra(E, { x, y, icon: dibuixDe(o), color, nom: o.k === 'tro' ? put(tr(TROBALLES[o.id].name) + (o.n > 1 ? ` ×${o.n}` : '')) : put(nomTot(o)), id: o.id, n: o.k === 'tro' ? o.n : 0 });
  if (o.k !== 'tro' || !PROESA.trobada(E.save, o.id)) return;
  // La primera vegada que es troba, un rètol en diu l'efecte, sense parar
  E.desar = true;
  const [a, b = ''] = tr(TROBALLES[o.id].desc).split('{x}');
  avisa({ text: TROBALLES[o.id].name, sub: put(a + (b ? num(xifra(o.id, o.n)) : '') + b), icones: [iconaDe(o.id)], color, dur: 3 });
}
// Ensenya el que ha sortit d'un cofre, que ja està donat. fusta: és un dels del camp. titol: el que hi va a sobre, si no és un cofre qualsevol. min: la raresa
// que tenen com a mínim les pujades. Qui juga sol (E.auto) només en veu l'avís.
export function ensenya(got, L, fusta, titol = '', min = 1) {
  const { s } = E;
  if (E.auto) {
    for (const o of got) if (o.k !== 'tro') E.pops[o.id] = 1;
    return avisa({ text: titol || 'Cofre', sub: pujats(got), icones: got.map(dibuixDe), color: PAL.gold, dur: 1.2 });
  }
  const tires = got.map((o) => tira(o, L, min));
  E.girs++;
  E.tecles.clear();
  ruleta({
    or: !fusta, tires,
    titol: titol || (got.length > 2 ? 'Tres de cop!' : got.length > 1 ? (fusta ? 'Doble fons!' : 'Dos de cop!') : ''),
    ritme: (E.girs < 4 ? 1 : E.girs < 12 ? 0.8 : 0.62) * (fusta ? 1 : 0.86),
    segueix: () => !!(E && E.joy),
    onFi: (e) => {
      E.arrenca = 0;
      s.hero.inv = Math.max(s.hero.inv, 0.7);
      const { cv, u } = E.v;
      got.forEach((o, i) => (o.k === 'tro' ? OR.vola(E, o.id, cv.width / 2, cv.height * 0.46 + (i - (got.length - 1) / 2) * 70 * u, i) : (E.pops[o.id] = 1)));
      // El toc que l'ha tancada és el dit que torna a guiar l'heroi, si no queda res més per triar
      if (e && !s.pending && !s.fondre && !s.chests && !s.tresors && !s.tro.cua && !s.indrets.tria && !s.ulti.tria) dit({ type: 'pointerdown', pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, preventDefault() {} }, cv.getBoundingClientRect());
    },
  });
}
// Els artefactes que ara mateix pot pujar un cofre: primer, els que encara han de canviar de forma
function pujables(s) {
  const L = s.slots.filter((a) => !X.isMax(a));
  return (L.length ? L : s.slots).map((a) => a.ids[0]);
}
// Fon la primera parella que es pugui (qui juga sol)
function fonSol(s) {
  const L = X.fusions(s);
  if (L.length) X.fuse(s, L[0]);
  s.fondre = false;
}

const AIRE = 5; // segons de joc que hi ha d'haver entre l'última parada i una pujada de nivell
const ENGANXAT = 0.15; // i el marge perquè compti com la mateixa parada
// Els panells: la tria de cada nivell, el que surt dels cofres i les fusions dels fanals i del tresor dels caps
function panells(dt) {
  const { s } = E;
  E.aire = UI.isOpen() || E.pausat ? 0 : E.aire + dt;
  if (UI.isOpen() || E.pausat || E.pas || E.fet || s.phase !== 'joc' || E.cossos.length) return; // si cau un cap, primer es veu com cau
  // Els cofres: primer els del camp, que s'acaben d'obrir, i després els que han deixat els altres
  if (s.tro.cua > 0) return void obreCofre(X.obreCofre(s), [], true, E.oberts.shift());
  if (s.chests > 0) {
    s.chests--;
    const L = pujables(s);
    return void obreCofre(X.openChest(s), L, false, E.caiguts.shift());
  }
  if (s.tresors > 0) {
    // El tresor d'un cap final: la ruleta de tres tires i, si n'hi ha per fondre, el fornal
    const L = pujables(s);
    const got = X.obreTresor(s);
    E.premi = { icones: got.map(dibuixDe), text: pujats(got) };
    if (E.auto && s.fondre) fonSol(s);
    guarda();
    return void ensenya(got, L, false, NITS[s.nit].tresor, 2);
  }
  if (s.ulti.tria > 0) {
    // El medalló que ha deixat el primer enemic fort del mapa: una ulti de tres
    const L = X.ofertesUlti(s);
    const pren = (id) => {
      X.triaUlti(s, id);
      PROESA.ultiTriada(E.save, id);
      E.arrenca = 0;
      s.hero.inv = Math.max(s.hero.inv, 0.7);
      guarda();
    };
    if (!L.length) return void (s.ulti.tria = 0);
    if (E.auto) return void pren(E.auto.ulti ? E.auto.ulti(s, X) : L[0].id);
    E.joy = null;
    E.tecles.clear();
    PANELL.ulti({ s, ofertes: L, save: E.save, mostra, onPick: pren });
    return;
  }
  if (s.forge) {
    const L0 = pujables(s);
    const r = X.claim(s);
    const premi = r.k === 'cofre' ? { icones: r.got.map(dibuixDe), text: pujats(r.got) } : r.k === 'font' ? { icones: ['font'], text: r.n ? tr('La font t’ha curat') : T('Ja tens tota la vida: +{n} monedes', { n: r.or }) } : { icones: ['bossa'], text: T('+{n} monedes', { n: r.n }) };
    const L = X.fusions(s);
    s.fondre = L.length > 0;
    E.premi = premi;
    if (E.auto) fonSol(s);
    if (!s.fondre) avisa({ text: T('Fanal {n} de {total}', { n: s.lit, total: FANALS }), sub: premi.text, icones: premi.icones, color: '#ffcf8a', dur: 2.2 });
    guarda();
    if (r.k === 'cofre' && !E.auto) return void ensenya(r.got, L0, false, T('Fanal {n} de {total}', { n: s.lit, total: FANALS }));
    for (const o of r.got || []) E.pops[o.id] = 1;
  }
  if (s.fondre) {
    const surt = () => {
      s.fondre = false;
      E.arrenca = 0;
    };
    E.joy = null;
    E.tecles.clear();
    PANELL.fornal({
      s, premi: E.premi, parelles: X.fusions(s), mostra,
      onFuse: (f) => {
        X.fuse(s, f);
        surt();
      },
      onSkip: surt,
    });
    return;
  }
  const M = s.mercat.ara;
  if (M && M.obre && !s.pending) {
    M.obre = false;
    if (E.auto) return void (E.auto.mercat && E.auto.mercat(s, X));
    E.joy = null;
    E.tecles.clear();
    A.play('mercat');
    PANELL.mercader({ s, X, save: E.save, onSurt: () => { E.arrenca = 0; s.hero.inv = Math.max(s.hero.inv, 0.8); guarda(); } });
    return;
  }
  if (s.indrets.tria) {
    // L'altar que s'acaba d'omplir: una troballa de tres o, amb prou or, totes
    const L = X.ofertes(s);
    const pren = (id) => {
      const got = X.triaAltar(s, id);
      const { cv, u } = E.v;
      got.forEach((o, i) => {
        if (PROESA.trobada(E.save, o.id)) E.desar = true;
        OR.vola(E, o.id, cv.width / 2, cv.height * 0.46 + (i - (got.length - 1) / 2) * 60 * u, i);
      });
      E.arrenca = 0;
      s.hero.inv = Math.max(s.hero.inv, 0.7);
      guarda();
    };
    if (E.auto) return void pren(E.auto.altar ? E.auto.altar(s, X) : L[0]);
    E.joy = null;
    E.tecles.clear();
    PANELL.altar({ s, gran: s.indrets.tria === 'gran', ofertes: L, preu: X.preuTotes(s), save: E.save, onPick: pren });
    return;
  }
  // Les pujades no venen enganxades a una altra parada: o surten tot seguit, com si fos la mateixa, o s'esperen una estona de joc
  if (s.pending > 0 && (E.auto || E.aire < ENGANXAT || E.aire >= AIRE)) {
    const L = X.offers(s);
    const pren = (o) => {
      X.take(s, o);
      E.pops[o.id] = 1;
      E.arrenca = 0;
    };
    if (E.auto) return pren(E.auto(s, L));
    E.joy = null;
    E.tecles.clear();
    const obre = (ofertes, rapid) => PANELL.tria({
      s, level: s.level - s.pending + 1, ofertes, queden: s.pending - 1, onPick: pren, rapid,
      or: s.gold, preu: X.preuCanvi(s), save: E.save,
      onCanvi: X.hiHaAltres(s, ofertes) ? () => {
        const n = X.canvia(s, ofertes);
        if (n) obre(n, true);
      } : null,
    });
    obre(L);
  }
}

// El que surt escrit a baix: les primeres nits, com es juga; i sempre, el que cal saber d'un enemic que no s'havia vist mai
function pista() {
  const { s } = E;
  E.assenyalat = 0;
  if (s.far) return s.phase === 'joc' && !E.pas ? FD.pista(E) : '';
  if (s.phase !== 'joc' || E.pas) return '';
  if (s.boss) return ''; // amb un cap final davant, res escrit: el que fa es veu a terra
  const p = E.fitxaT ? '' : primerPortal() || primeraUlti() || (E.save.stats.nits > 1 ? '' : primeres()) || IND.pista(E) || primerVidre() || primerCofre();
  if (p) return p;
  const q = pistaEnemic();
  if (q) E.assenyalat = E.enemic.id;
  return q;
}

// La primera vegada que es veu de prop un enemic que té el seu què, una línia ho explica (una vegada per partida desada).
// Mentre es llegeix, l'enemic de qui parla porta un cercle (E.assenyalat).
function pistaEnemic() {
  const { s } = E;
  const P = E.save.pistes || (E.save.pistes = {});
  const dins = (e, m) => !e.dead && Math.abs(e.x - s.hero.x - s.mira[0]) < s.view[0] - m && Math.abs(e.y - s.hero.y - s.mira[1]) < s.view[1] - m;
  let q = E.enemic;
  if (q && (q.t += 1 / 60) > 6.5) q = E.enemic = null;
  if (!q) {
    const e = s.foes.find((f) => FOES[f.type].pista && !P[f.type] && dins(f, 14));
    if (!e) return '';
    P[e.type] = 1;
    E.desar = true;
    q = E.enemic = { type: e.type, id: e.id, t: 0 };
  }
  // Si aquell ja no hi és, n'assenyala un altre de la mateixa mena
  if (!s.foes.some((f) => f.id === q.id && !f.dead)) q.id = (s.foes.find((f) => f.type === q.type && dins(f, 0)) || { id: 0 }).id;
  return FOES[q.type].pista;
}

// El primer portal: les dues coses que es poden fer. Surt fins que se n'ha creuat un
function primerPortal() {
  const { s } = E;
  const P = E.save.pistes || (E.save.pistes = {});
  if (P.portal) return '';
  if (s.mapa) {
    P.portal = 1;
    E.desar = true;
  }
  return X.obertPortal(s) ? 'Entra a un portal quan vulguis marxar.\nSi et quedes, més enemics i més punts' : '';
}

// El primer cofre del camp: què s'ha de fer quan ja hi ha prou or. Surt fins que se n'ha obert un
function primerCofre() {
  const { s } = E;
  const P = E.save.pistes;
  if (P.cofre) return '';
  if (s.tro.vistos) {
    P.cofre = 1;
    E.desar = true;
  }
  return s.gold >= preu(s) ? 'Ja tens prou or:\nvés fins a un cofre i s’obrirà' : '';
}

// Els cristalls de la Geoda: què se n'ha de fer. Surt fins que se n'han trencat uns quants
function primerVidre() {
  const { s } = E;
  const P = E.save.pistes;
  if (P.vidre || s.nit !== 'geoda') return '';
  if (E.primers >= 6) {
    P.vidre = 1;
    E.desar = true;
  }
  return s.vidres.some((v) => crescut(v) && Math.hypot(v.x - s.hero.x, v.y - s.hero.y) < 90) ? 'Passa per sobre dels cristalls:\nel vidre s’emporta els del voltant' : '';
}

// Les primeres nits, quatre indicacions a mesura que calen
// Fins que no se'n llança una de primera, es diu on és el botó
function primeraUlti() {
  const Q = E.s.ulti;
  if (!Q.id || Q.c < 1 || Q.ara || (E.save.pistes && E.save.pistes.ulti)) return '';
  return E.teclat ? 'Prem Espai per llançar la ulti' : 'Toca el botó gros per llançar la ulti';
}
function primeres() {
  const { s, apres } = E;
  if (s.hero.walk) apres.camina += 1 / 60;
  if (apres.camina < 0.6) return E.time > 0.6 ? 'Arrossega el dit per caminar' : '';
  // Si en catorze segons no se'n fa cas, cada pista calla: no s'ha de quedar escrita tota la partida
  const calla = (k) => (apres.vist[k] || 0) >= 14;
  const diu = (k, text) => {
    apres.vist[k] = (apres.vist[k] || 0) + 1 / 60;
    return text;
  };
  if (apres.fuets < 1 && !calla('molinet')) return s.load > 0.7 ? diu('molinet', 'Ara deixa anar el dit:\nel molinet pica tot el que tens al voltant') : '';
  if (s.re.total && apres.fortes < 1 && s.load > 0.7 && !calla('marcats')) return diu('marcats', 'Deixa anar el dit entre els marcats:\nel molinet els fa reaccionar tots');
  if (s.level < 2 && s.gems.length > 1 && !calla('cuques')) return diu('cuques', 'Recull les cuques de llum:\namb prou llum puges de nivell');
  const l = s.lamps.find((o) => !o.lit && o.near);
  if (l && s.lit < 1 && !calla('fanal')) return diu('fanal', 'Lluita dins del cercle:\ncada enemic vençut encén una mica el fanal');
  if (!s.mapa && s.level > 1 && s.tm > 24 && s.tm < 33) return 'Dalt hi ha el rellotge: quan arriba a zero\nve el cap final. Puja tan de pressa com puguis';
  if (s.lit === 1 && s.t - s.stageT < 9 && s.t - s.stageT > 3) return 'Tria cap a quin fanal vas:\ncadascun dona un premi diferent';
  if (!l && s.lit > 0 && X.fusions(s).length && !calla('fosa')) return diu('fosa', 'Tens dos artefactes a nivell 3:\nencén un fanal per fondre’ls');
  return '';
}

// ---------- Bucle ----------

// Cada artefacte té el seu compàs: quant falta perquè torni a atacar (l'anell del marcador, que s'omple) i el moment que ho fa (un cop de llum)
const SEGUIT = 0.35; // els que ataquen més sovint que això no paren: l'anell, sempre ple
function compas(dt) {
  const { s, compas: C } = E;
  for (const a of s.slots) {
    let c = C.get(a);
    const nou = !c;
    if (nou) C.set(a, (c = { falta: 0, tot: 0, k: 1, llum: 0 }));
    c.llum = Math.max(0, c.llum - dt * 3.4);
    let id = null;
    let falta = 0;
    for (const i of a.ids) {
      const f = i === 'escut' || i === 'cuirassa' ? (a.shield ? 0 : a.cd.shield) : a.cd[i];
      if (f !== undefined && (id === null || f > falta)) [id, falta] = [i, f];
    }
    if (id && !nou && falta > c.falta + 0.05) {
      c.tot = falta;
      if (falta > SEGUIT) c.llum = 1;
    }
    if (nou) c.tot = falta;
    // Un de fos també fa el centelleig quan surt el que hi ha posat el segon
    if (a.salta && a.salta !== c.salta) {
      c.salta = a.salta;
      c.llum = 1;
    }
    const ataca = c.llum === 1 || (id && c.tot <= SEGUIT) || a.ids.some((i) => ['orbes', 'constellacio', 'perpetu', 'ombra'].includes(i));
    c.falta = falta;
    c.k = c.tot > SEGUIT ? Math.max(0, Math.min(1, 1 - falta / c.tot)) : 1;
    const qui = idDe(a);
    if (E.vists.has(qui)) continue;
    if (!PANELL.ataca(a.ids)) E.vists.add(qui);
    else if (ataca && !E.estrena && E.arrenca >= 0.9 && !UI.isOpen() && s.phase === 'joc') estrena(qui, a);
  }
}
// La primera vegada que ataca un artefacte nou o una fusió: el temps s'alenteix un moment, tot el del voltant s'enfosqueix i en surt el nom
const ESTRENA = { dura: 1.5, lent: 1, pas: 0.4 };
function estrena(id, a) {
  E.vists.add(id);
  if (E.mostra) return;
  const fusio = a.own || a.ids.length > 1;
  E.estrena = { id, name: put(nomDe(a)), color: a.menes[0] ? MENES[a.menes[0]].color : PAL.gold, t: 0, dur: ESTRENA.dura, fusio };
  A.play('estrena', { k: fusio ? 1 : 0 });
}

// Un dels esclats que s'emporten un cap final; amb l'últim, el tresor queda a la vista
function peta(o) {
  const fi = o.peta > 1;
  const y = o.y - o.h;
  FX.chips(E.fx, o.x, y, fi ? 20 : 6, o.trossos, fi ? 190 : 120);
  FX.dust(E.fx, o.x, o.y, fi ? 14 : 3, '#6f6a72', fi ? 120 : 60);
  if (fi) anell(o.x, o.y, 14, 92, '#ffe0a0', 0.55, 4, true);
  FX.shake(E.fx, fi ? 5.5 : 1.7);
  A.play('cap_peta', { k: fi ? 1 : 0 });
  A.buzz(fi ? [70, 30, 90] : 22);
}

function anima(dt) {
  const { s, fx } = E;
  const h = s.hero;
  if (!UI.isOpen() || E.mostra) compas(dt);
  if (E.estrena && (E.estrena.t += dt) >= E.estrena.dur) E.estrena = null;
  const vol = E.estrena && !ACC.calm && E.estrena.t < ESTRENA.lent ? 1 : 0;
  E.focus += (vol - E.focus) * Math.min(1, dt * (vol ? 14 : 5));
  const k = 1 - Math.exp(-7 * dt);
  const [cx, cy] = s.far ? FD.camera(E) : [h.x + h.vx * 0.14 + s.mira[0], h.y - 8 + h.vy * 0.14 + s.mira[1]];
  E.cam.x += (cx - E.cam.x) * k;
  E.cam.y += (cy - E.cam.y) * k;
  FX.update(fx, dt);
  FE.avanca(E, dt, peta);
  OR.avanca(E, dt);
  VI.avanca(E, dt);
  IND.avanca(E, dt);
  SD.avanca(E, dt);
  GRD.avanca(E, dt);
  if (E.s.sorra) ARD.avanca(E, dt);
  MCD.avanca(E, dt);
  VLD.avanca(E, dt);
  VLD.envelleix(E, dt);
  GDD.avanca(E, dt);
  CPD.avanca(E, dt, EINES);
  GDD.envelleix(E, dt);
  FOD.avanca(E, dt);
  EN.avanca(E, dt);
  UD.avanca(E, dt);
  if (s.far) FD.avanca(E, dt);
  E.xp += (s.xp / s.need - E.xp) * Math.min(1, 12 * dt);
  if (E.nivellT > 0 && !UI.isOpen()) E.nivellT = Math.max(s.pending ? 0.6 : 0, E.nivellT - dt * 2); // el nivell es queda encès mentre la tria s'espera
  E.malT = Math.max(0, E.malT - dt);
  if ((E.ratxaT -= dt) <= 0) E.ratxa = 0;
  if (s.boss) E.capHp = Math.max(s.boss.hp / s.boss.maxHp, E.capHp - dt * 0.12);
  for (const id in E.pops) if ((E.pops[id] -= dt * 1.6) <= 0) delete E.pops[id];
  // Un enemic fort que es queda a mitja vida: se li trenca el que el feia fort, i es nota
  for (const e of E.forts) {
    if (e.dead || E.ferits.has(e.id) || !esFerit(e)) continue;
    E.ferits.add(e.id);
    const c = TROSSOS[FOES[e.type].sprite] || '#cfc8b8';
    FX.chips(fx, e.x, e.y - 20, 14, c, 150);
    anell(e.x, e.y, 5, 30, c, 0.4, 2.6, true);
    FX.shake(fx, 2.6);
    A.play('ferit', undefined, 0.2);
    A.buzz(24);
  }
  E.tretT = Math.max(0, E.tretT - dt * 2.4);
  for (const L of [E.fils, E.ratlles, E.punxes, E.batecs, E.esquerdes, E.creus, E.arrels, E.esferes, E.gebres]) for (let i = L.length - 1; i >= 0; i--) if ((L[i].life += dt) >= L[i].max) L.splice(i, 1);
  for (let i = E.brases.length - 1; i >= 0; i--) if ((E.brases[i].t += dt) >= E.brases[i].T) E.brases.splice(i, 1);
  if (!E.pas) E.fosa = Math.max(0, E.fosa - dt / 0.5);
  E.lluna += ((X.passant(s, 'lluna') ? 1 : 0) - E.lluna) * Math.min(1, dt * 1.8);
  const fa = s.fets.ara;
  if (fa && fa.id === 'garsa' && fx.parts.length < 150 && RND() < dt * 7) {
    // A la garsa li cau or de la bossa
    const e = s.foes.find((o) => o.id === fa.qui);
    if (e && !e.dead && e.st !== 'posa') FX.sparks(fx, e.x, e.y - 16, 1, PAL.gold, 22);
  }
  // El brunzit de les abelles, quan n'hi ha que piquen
  if (s.phase === 'joc' && !UI.isOpen() && s.slots.some((a) => a.bees && a.bees.some((b) => b.to))) A.play('brunzit', undefined, 0.75);
  E.cauT = Math.max(0, E.cauT - dt / 1.5);
  // L'escenari del cap final: la fosca s'acosta mentre l'eixam es retira i, amb ell al camp, la llum és per a ells dos fins que els altres tornen
  const sols = s.far || s.portal || s.phase !== 'joc' ? 0 : s.boss ? 1 - X.tornada(s) : 1 - X.queda(s) / VIATGE.cap.retira;
  E.sols += (Math.max(0, sols) - E.sols) * Math.min(1, dt * 2.4);
  if (s.phase === 'mort') E.fiT += dt;
  // La música creix amb la partida: cap a l'última mitja hi toca tothom
  if (s.phase === 'joc') A.empenta(s.far || s.portal ? 2 : Math.min(3, 0.6 + (3.6 * s.tm) / dura(s)));
  E.obert = UI.isOpen() || !!E.pas; // amb un panell obert, els avisos s'esperen
  // Mentre un cap entra o canvia, a la pantalla només hi ha ell: els avisos també s'esperen
  E.mirat = !!s.boss && !s.boss.dead && intocable(s.boss);
  if (E.avis && !E.obert && !E.mirat && (E.avis.t += dt) > E.avis.dur) E.avis = E.cua.shift() || null;
  E.pista = E.obert ? '' : pista();
  E.gest = !E.save.stats.nits && !!E.pista && E.apres.camina < 0.25 && !E.joy;
}

// ---------- Les mostres ----------

// Les finestretes de les targetes, on el teu heroi fa anar un artefacte de debò. Cadascuna és una partida petita, amb els mateixos efectes: mentre es
// mou, `E` és ella, i no sona res. Quan el seu full ja no és a la pàgina, s'oblida.
let mostres = [];
const PRIMERS = 1.5; // segons que ja porta quan s'ensenya: que d'entrada ja s'hi vegi l'atac

// cv: el full on es pinta, que ja ha de tenir la mida. a: el que ja se'n porta; o: la targeta que hi puja
export function mostra(cv, { a = null, o = null, ulti = null, seed = 1, nit = E ? E.s.nit : RUTA[0], hero = E ? E.s.hero.type : 'fanaler', power = E ? E.s.power : 1 } = {}) {
  if (!ulti && !MO.enTe(a ? a.ids : [o.id])) return null;
  const fes = () => creaMostra(cv, { a, o, ulti, seed, nit, hero, power });
  const m = { cv, fes, Q: seVeu(cv) ? fes() : null }; // la que encara no es veu, es farà quan s'hi arribi
  mostres.push(m);
  return m;
}
const seVeu = (cv) => {
  const r = cv.getBoundingClientRect();
  return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
};
function creaMostra(cv, { a, o, ulti, seed, nit, hero, power }) {
  const M = MO.crea({ nit, hero, power, seed, a, o, ulti, alt: cv.height / cv.width });
  const vist = new Proxy({}, { get: () => 1 }); // tot està vist: a les mostres no s'estrena ni s'apunta res
  const save = { hero, stats: { nits: 9 }, reaccions: vist, pistes: vist, opts: {}, vist };
  const Q = Object.assign(escenari({ cv, ctx: cv.getContext('2d'), u: cv.width / 110 }, M.s, save, { store: () => {} }), { mostra: M, fosa: 0 });
  midaMostra(Q, M.w, E ? E.res : resolucio(window.innerWidth * Math.min(2, window.devicePixelRatio || 1)));
  mou(Q, () => {
    for (let t = 0; t < PRIMERS; t += 1 / 30) pasMostra(1 / 30);
    pintaMostra(Q);
  });
  return Q;
}
// Fa una cosa com si la partida fos aquesta mostra
function mou(Q, fes) {
  const de = E;
  E = Q;
  A.calla(true);
  try {
    fes();
  } finally {
    E = de;
    A.calla(false);
  }
}
function pasMostra(dt) {
  E.time += dt;
  const n = Math.max(1, Math.ceil(dt / PAS_LLARG));
  for (let i = 0; i < n; i++) MO.pas(E.mostra, dt / n);
  for (const ev of E.s.events.splice(0)) passa(ev);
  anima(dt);
}
// Fa avançar les que es veuen. Retorna quantes n'hi ha
export function avancaMostres(dt) {
  if (!mostres.length) return 0;
  mostres = mostres.filter((m) => m.cv.isConnected);
  let n = 0;
  let nova = false;
  for (const m of mostres) {
    if (!seVeu(m.cv)) continue;
    n++;
    if (!m.Q) {
      // Les que apareixen en baixar per una llista, d'una en una: que no s'encalli
      if (!nova) m.Q = m.fes();
      nova = true;
      continue;
    }
    mou(m.Q, () => {
      if (dt > 0) pasMostra(Math.min(dt, 0.05));
      pintaMostra(m.Q);
    });
  }
  return n;
}

// Un fotograma. `cec`: les proves llargues avancen sense dibuixar
export function tick(dt, cec = false) {
  if (!E) return;
  const { s } = E;
  E.time += dt;
  if (!E.pausat && !UI.isOpen()) {
    if (E.pas) {
      // Entre un mapa i l'altre, el camp s'espera
      if (E.pas.t === 0) aPunt();
      if (VI.avancaPas(E, dt)) {
        E.arrenca = 0;
        UI.pauseButton(true, pausa, true);
      }
    } else if (E.gel > 0) E.gel -= dt;
    else {
      // En tancar un panell, el temps torna a poc a poc, perquè doni temps de posar-hi el dit
      E.arrenca = Math.min(1, E.arrenca + dt / 0.5);
      let q = dt * (0.2 + 0.8 * E.arrenca);
      if (E.lent > 0) {
        E.lent -= dt;
        q *= 0.3;
      } else if (E.estrena && !ACC.calm && E.estrena.t < ESTRENA.lent) q *= ESTRENA.pas;
      const n = Math.max(1, Math.ceil(q / PAS_LLARG));
      for (let i = 0; i < n; i++) X.step(s, entrada(), q / n);
      for (const ev of s.events.splice(0)) passa(ev);
    }
  }
  panells(dt);
  if (!E) return;
  for (const ev of s.events.splice(0)) passa(ev);
  anima(dt);
  if (s.phase === 'joc' && !s.sala) {
    const a = s.sorra ? ARD.passat(E) : RV.passat(E);
    if (a) {
      avisa(a);
      A.play('passa', undefined, 1);
    }
  }
  if (E.tornar) avancaTornar(dt);
  else if (s.phase === 'mort' && !E.fet && !E.anunci && E.fiT > (X.potTornar(s) ? 0.9 : 1.5)) {
    if (X.potTornar(s) && !E.auto) obreTornar();
    else acaba(false);
  } else if (E.guanyada) acaba(true);
  if (!E || cec) return;
  // Amb targetes que es mouen al davant, el camp de darrere s'està quiet: n'hi ha prou de repintar-lo de tant en tant
  const hiHa = avancaMostres(dt);
  if (!hiHa || E.ull++ % 4 === 0) pinta(E);
}
