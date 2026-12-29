// main.js — bucle principal: connecta la partida, la simulació, la pantalla, el tacte i els efectes.
import { createRoom, step, launch, brake, skill, preview, applyMods, heal, shift, DT, P } from './sim.js';
import * as SIM from './sim.js';
import { createView, resize, setRoom, addGap, addPit, draw, punch, tween, animOf, updateAnim, stain, speck, toWorld, SPR, COSA, escala, INTRO } from './render.js';
import * as FX from './fx.js';
import * as QUAL from './qualitat.js';
import { PAL, INK, preparat } from './art.js';
import { carrega, deFons, tinc, part, TOTES } from './imatges.js';
import { perJugar, perEixam, perRebots, deFonsAra } from './carregues.js';
import { ENEMIES, PROPS, HEROES, TIPS, TRAITS, LIGHT, GRANAT_ELIT, VERSION, lookOf } from './data.js';
import * as RUN from './run.js';
import { RELIC, computeMods } from './relics.js';
import * as UI from './ui.js';
import * as META from './meta.js';
import * as MAPA from './mapes.js';
import * as RANG from './rang.js';
import * as CODEX from './codex.js';
import * as COMPRES from './compres.js';
import * as CORB from './corb.js';
import * as COFRES from './cofres.js';
import * as MISSIONS from './missions.js';
import * as TEMPORADA from './temporada.js';
import * as VESTITS from './vestits.js';
import * as MONEDA from './monedes.js';
import * as MAS from './masmorra.js';
import * as ARENA from './arena.js';
import * as COMPTE from './compte.js';
import * as CONNEXIO from './connexio.js';
import { entrada } from './compte-panell.js';
import * as SERVEIS from './serveis.js';
import { puja } from './llistes.js';
import { ending, prepara as preparaFinal } from './final.js';
import { dona as donaFrags } from './fragments.js';
import * as MESTRIA from './mestria.js';
import * as SAVE from './save.js';
import { ARTEFACTES, RECEPTES, REACCIONS, RUTA, GRAUS, FONS, NITS, SALA, SORRA } from './eixam-dades.js';
import { queSurt } from './eixam-fosos.js';
import { TROB_IDS } from './eixam-troballes.js';
import * as A from './audio.js';
import * as SONS from './sons.js';
import * as EIXAM from './eixam-joc.js';
import { RW, RH, THEMES as SCENES } from './scene.js';
import * as I18N from './i18n.js';
import { ALL as TAULES } from './taules.js';
import { T } from './i18n.js';
import { ACC, setAcc } from './acces.js';
import { rng } from './ink.js';
import * as EQUIP from './equip.js';
import { hitHome, prepareHome, imatgesInici } from './inici.js';

window.rebotViu = true; // tots els mòduls s'han llegit bé (ho mira el vigilant d'arrencada d'index.html)
const q = new URLSearchParams(location.search);
const cv = document.getElementById('game');
const v = createView(cv);
const g = {
  mode: 'camp', // camp | run | eixam
  leaving: false, // l'heroi ja surt del campament
  s: null,
  run: null,
  room: null,
  fx: FX.createFx(),
  time: 0,
  aim: null,
  goldShown: 0,
  goldPop: 0,
  granatPop: 0,
  relicPop: null,
  hurtT: 0,
  combo: { n: 0, pop: 0, fade: 0 },
  label: '',
  hint: '',
  banner: null,
  hideHero: false,
  gate: 0, // 0 portes tancades … 1 obertes
  fade: 0, // fosa a negre entre sales
  exiting: null,
  stock: null,
};
const ses = { pending: 0, shots: 0, doors: 0, skills: 0, first: true, tips: {}, tutor: false, nudges: 0, stung: {} };
const save = SAVE.load();
VESTITS.vesteix(save);
// Idioma: el que s'ha triat als ajustos; si no, el del telèfon. Les proves automàtiques (navigator.webdriver) van en català,
// que és la llengua dels textos que comproven; ?idioma=es|en|ca|auto el força.
I18N.tables(...TAULES, SCENES);
{
  const asked = q.get('idioma');
  const auto = () => I18N.pick(navigator.languages || [navigator.language]);
  I18N.setLang(asked === 'auto' ? auto() : asked || save.opts.idioma || (navigator.webdriver ? 'ca' : auto()));
  // ?text=1|2, ?daltonic=1 i ?calma=1: els ajustos d'accessibilitat, per a proves
  if (q.get('text')) save.opts.text = +q.get('text');
  if (q.get('daltonic')) save.opts.daltonic = true;
  if (q.get('calma')) save.opts.calma = true;
  setAcc(save.opts);
}
let run = null;
let acc = 0;
const TAU = Math.PI * 2;
let freeze = 0;
let heroV = 0; // velocitat de l'heroi just abans de l'últim pas: la força amb què arriba a un cop
let slowmo = 0;
let drag = null;
let busy = 0; // panells que s'han d'obrir d'aquí a un moment
let paused = false;
let blind = false; // les proves llargues avancen sense dibuixar cada fotograma
let manual = false; // les proves avancen el joc fotograma a fotograma
const DROP = 0.13; // el que triga una gàbia a arribar a terra, en segons
const timers = [];
const log = [];
// El nombre de zones, amb lletres, per al resum de la victòria
const zonesTxt = () => (I18N.getLang() === 'ca' && ['zero', 'una', 'dues', 'tres', 'quatre', 'cinc', 'sis'][RUN.zonesOf(run).length]) || RUN.zonesOf(run).length;
const later = (t, fn) => timers.push({ t, fn });
const blocked = () => busy > 0 || UI.isOpen() || !!UI.hubTab() || g.leaving || !!g.exiting || g.fade > 0.6;

// ---------- Campament ----------

// A l'inici no hi ha sala de debò: l'escena la dibuixa inici.js. La simulació hi té una sala buida, neta, amb l'heroi triat.
function campRoom() {
  const h = HEROES[save.hero];
  const s = createRoom({
    kind: 'camp',
    seed: 4242,
    start: [Math.round(RW / 2), Math.round(RH * 0.6)],
    hero: { type: save.hero, hp: h.hp, maxHp: h.hp, atk: h.atk, speed: h.speed },
    mods: computeMods([], h.mods),
    doors: [{ x: RW / 2, kind: 'next' }],
    props: [],
  });
  s.events.length = 0;
  g.s = s;
  g.intro = null;
  g.aim = null;
  drag = null;
  v.anim.clear();
}
// Dia d'avui, per a les missions i el regal (?dia=20000 el fixa a les proves)
const today = () => +q.get('dia') || COFRES.dayOf();

// premi: el que s'acaba de guanyar, per ensenyar-ho en arribar-hi (vegeu `aconseguits`). on: l'apartat que s'hi ha de trobar obert
function openCamp(premi = null, on = null) {
  g.mode = 'camp';
  META.setMode(save, true); // «Juga» és sempre l'Eixam; als rebots s'hi entra des de «Rebots»
  g.leaving = false;
  run = null;
  g.run = null;
  g.room = null;
  g.fx = FX.createFx();
  g.combo = { n: 0, pop: 0, fade: 0 };
  g.hideHero = false;
  g.exiting = null;
  g.gate = 1;
  g.fade = 1;
  g.iris = null;
  g.banner = null;
  g.hint = '';
  ses.pending = 0;
  timers.length = 0;
  busy = 0;
  campRoom();
  if (MISSIONS.refresca(save, today(), META.openIds(save))) SAVE.store(save);
  if (ARENA.tancaSetmana(save, today())) SAVE.store(save); // la setmana de l'Arena s'ha acabat: hi ha un premi per recollir
  g.home = { save, chest: COFRES.claus(save) > 0 };
  deFons(deFonsAra(save)); // el que caldrà per jugar
  paused = false;
  UI.pauseButton(false);
  A.music('camp');
  // El primer dia, abans de res, com s'hi vol entrar
  if (!COMPTE.haEntrat(save)) {
    UI.hubClose();
    UI.close(true);
    entrada({ save, onLang: (code) => llengua(code), onFet: () => { SAVE.store(save); openCamp(premi, on); } });
    return;
  }
  puja(save, today());
  UI.hub({
    mostra: (cv, o) => EIXAM.mostra(cv, { hero: save.hero, ...o }), // les finestretes del receptari
    save,
    day: today(),
    premi,
    on,
    stats: records,
    onStart: () => descend(),
    onMasmorra: () => descend({ sala: true }),
    onArena: (tria) => descend({ sorra: { dia: today(), ...tria } }),
    onSettings: openSettings,
    onChange: (kind) => {
      SAVE.store(save);
      if (kind === 'alt') A.play('pick');
      g.home.chest = COFRES.claus(save) > 0;
      if (kind === 'hero') campRoom();
      if (kind === 'hero' || kind === 'nivell') g.home.flash = 1;
      // Si ha canviat l'heroi, en calen uns altres. I a «Rebots», els del mapa de rebots que hi ha triat, per si s'hi entra
      deFons(kind === 'rebots' ? perRebots(META.rebots(save).i, save.hero) : deFonsAra(save));
    },
  });
  SERVEIS.alInici();
}

const setOpt = (quina) => {
  A.setOptions(save.opts);
  setAcc(save.opts);
  if (quina === 'dibuix') {
    // Tornar a triar «Automàtica» la fa començar de nou, amb tot
    save.fluid = null;
    if (triaQualitat()) remida();
  }
  SAVE.store(save);
};

// Els punts del millor viatge de l'Eixam, en qualsevol grau
const puntsEixam = () => Math.max(0, ...GRAUS.map((_, g) => META.tripRec(save, g).p));
// Les xifres del panell de rècords
function records() {
  const st = save.stats;
  return [
    ['Partides', st.runs],
    ['Victòries', st.wins],
    ['Enemics vençuts', st.kills],
    ['Millor ratxa de rebots', st.best],
    ...(st.wins > 0 ? [['Calabossos vençuts', `${RUN.DUNGEONS.filter((d) => !d.at && save.won[d.id]).length}/${RUN.DUNGEONS.filter((d) => !d.at).length}`]] : []),
    ...(save.rec.pou ? [['Rècord del Pou (trams)', save.rec.pou]] : []),
    ...(save.rec.vetlla ? [['Rècord de la Vetlla (hores)', `${save.rec.vetlla}/${RUN.NIGHT}`]] : []),
    ...(st.nits > 0 ? [['Viatges de l’Eixam acabats', `${st.viatges}/${st.nits}`], ['Caps finals de l’Eixam vençuts', st.albes]] : []),
    ...(puntsEixam() ? [['Rècord de punts de l’Eixam', I18N.num(puntsEixam())]] : []),
    ...(st.fons > 0 ? [['Vegades al fons de tot', st.fons]] : []),
  ];
}

// Posa una altra partida al lloc d'aquesta: una de nova, o la que hi havia al compte
function canviaPartida(altra) {
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, altra);
  VESTITS.vesteix(save);
  SAVE.store(save);
  openCamp();
}

// Ajustos, des del campament
function llengua(code) {
  save.opts.idioma = code;
  I18N.setLang(code);
  SAVE.store(save);
  openCamp();
}
function openSettings() {
  UI.settings({
    opts: save.opts,
    onOpts: setOpt,
    mes: SERVEIS.ajustos(openSettings),
    onTutor: () => {
      ses.tutor = true;
      META.setMode(save, false); // el tutorial és del mode de rebots
      descend();
    },
    // Canvi d'idioma: es desa, es tradueixen les taules i es torna a pintar el campament i els ajustos
    onLang: (code) => {
      llengua(code);
      openSettings();
    },
    onReset: () => {
      const fresh = META.newSave();
      fresh.opts = save.opts;
      canviaPartida(fresh);
    },
  });
}

// Pausa, dins la partida
function openPause() {
  if (g.mode === 'eixam') {
    EIXAM.guarda(); // també amb un panell obert
    return EIXAM.pausa();
  }
  if (g.mode !== 'run' || UI.isOpen() || busy > 0 || g.exiting || !run || run.over) return;
  const h = HEROES[run.hero];
  paused = true;
  drag = null;
  g.aim = null;
  UI.settings({
    run: true,
    opts: save.opts,
    note: [I18N.put(`${h.name} · ${h.skillName}.`), h.skillDesc],
    pact: RUN.PACTS[run.pact] ? [RUN.PACTS[run.pact].name, RUN.PACTS[run.pact].curse] : null,
    relics: run.relics,
    // La llista de relíquies s'obre per sobre de la pausa i hi torna
    onRelics: () => UI.relicList({ relics: run.relics, onClose: () => { paused = false; openPause(); } }),
    onOpts: setOpt,
    onClose: () => {
      paused = false;
    },
    onQuit: () => {
      paused = false;
      finish(false, true);
    },
    // Al tutorial, en comptes d'abandonar, es pot saltar: comença la partida de debò
    onSkip: g.room && g.room.tutor ? () => {
      paused = false;
      run.tutor = RUN.TUTOR.length;
      g.aim = null;
      drag = null;
      g.exiting = { kind: 'combat', t: 0 };
    } : null,
  });
}

// A l'inici, quan ja s'ha baixat tot el que cal per jugar a L'Eixam, es van posant a mida els dibuixos del primer mapa: en tocar «Juga» ja
// hi són, i la partida comença sense estrebades. Torna si ja està fet. `ara`: sense esperar el pròxim repàs.
// `on`: a quin lloc s'entra. Buit, al mapa que s'ha triat; { sala: true }, a la masmorra dels safirs; { sorra: { dia, heroi, peca, habilitat } }, a l'Arena
const apunt = { de: '', t: 0 };
const nitDe = (on) => (on.sala ? SALA.nit : on.sorra ? SORRA.nit : MAPA.triat(save).nit);
const heroiDe = (on) => (on.sorra ? on.sorra.heroi : save.hero);
const calen = (on) => (on.sala || on.sorra ? perEixam(nitDe(on), heroiDe(on)) : perJugar(save));
function aPuntPerJugar(ara = false, dt = 0, on = {}) {
  if (!RUN.DUNGEONS[save.dungeon].swarm) return true;
  const nit = nitDe(on);
  const de = `${heroiDe(on)}|${nit}|${v.cv.width}`;
  if (apunt.de !== de) {
    apunt.t -= dt;
    if (!ara && apunt.t > 0) return false;
    apunt.t = 0.5;
    if (part(calen(on)).k < 1) return false;
    apunt.de = de;
    EIXAM.prepara(v, nit, heroiDe(on));
  }
  return preparat();
}

// «Juga»: l'heroi se'n va cap a la porta i comença la partida
function descend(on = {}) {
  UI.hubClose();
  g.leaving = true;
  g.aim = null;
  drag = null;
  g.exiting = { kind: 'next', t: 0, on, cal: calen(on) };
  carrega(g.exiting.cal);
}

// Un llançament que surt per la porta `id` (número) o que toca l'objecte d'un tipus (text)
function shotTo(target) {
  // Primer prova la línia recta cap a l'objectiu; després, qualsevol angle
  const h = g.s.hero;
  const o = typeof target === 'number' ? { x: g.s.doors[target].x, y: h.r - 1 } : g.s.props.find((p) => PROPS[p.type].use === target) || { x: h.x, y: 0 };
  const direct = Math.atan2(o.y - h.y, o.x - h.x);
  for (const p of [1, 0.8, 0.6]) {
    for (let i = 0; i < 360; i++) {
      const ang = direct + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 180);
      const c = SIM.clone(g.s);
      c.rec = true;
      c.events = [];
      SIM.launch(c, ang, p);
      SIM.settle(c);
      if (typeof target === 'number' ? c.phase === 'exit' && c.exit === target : c.events.some((e) => e.t === 'use' && e.kind === target)) return { ang, p };
    }
  }
  return null;
}

// ---------- Partida ----------

// L'Eixam no té sales ni rebots: la partida la porta eixam-joc.js, i aquí només s'hi entra i se'n surt
// nit: la que s'ha de reprendre, si n'hi havia una a mitges. on: el lloc on s'entra (vegeu aPuntPerJugar)
function startSwarm(test = false, nit = null, on = {}) {
  ses.first = false;
  apunt.de = '';
  UI.hubClose();
  run = null;
  Object.assign(g, { mode: 'eixam', run: null, room: null, leaving: false, exiting: null, fade: 0 });
  if (!test && !nit) {
    // Entrar-hi costa una torxa; a la masmorra, una espelma, i a l'Arena, una de les entrades del dia. Reprendre una partida a mitges, no
    if (on.sala) MAS.entra(save, today());
    else if (on.sorra) ARENA.entra(save, on.sorra.dia);
    else MONEDA.gastaTorxa(save);
    SAVE.store(save);
  }
  preparaFinal();
  paused = false;
  // El mapa i la dificultat que s'han triat (vegeu mapes.js). En una prova, el viatge sencer, si no es diu «un=si»
  const que = test ? { nit: q.get('nit') || undefined, un: q.get('un') === 'si', grau: q.get('grau') ? +q.get('grau') : q.get('nit') ? 0 : META.gradeOf(save), fons: +q.get('abisme') || 0 } : MAPA.triat(save);
  EIXAM.inicia({
    v,
    save,
    seed: test && q.get('seed') ? +q.get('seed') : undefined,
    prova: test ? q : null,
    dia: today(),
    quina: que.nit,
    sala: on.sala || (test && q.get('nit') === SALA.nit),
    sorra: on.sorra || (test && q.get('nit') === SORRA.nit ? sorraDeProva() : null),
    un: que.un,
    grau: que.grau,
    fons: que.fons,
    nit,
    guarda: test ? null : (text) => (text ? SAVE.storeNit(text) : SAVE.clearNit()),
    store: () => {
      MISSIONS.refresca(save, today(), META.openIds(save));
      SAVE.store(save);
    },
    onOpts: setOpt,
    onFi: openCamp,
  });
}
const partida = (on = {}) => (on.sala || on.sorra || RUN.DUNGEONS[save.dungeon].swarm ? startSwarm(false, null, on) : startRun());
// ?mode=eixam&nit=arena: amb el primer de cada tres del dia, o amb ?tria=1,2,0
function sorraDeProva() {
  const dia = today();
  const o = ARENA.ofertes(dia);
  const [i, j, k] = (q.get('tria') || '').split(',').map((x) => +x || 0);
  return { dia, heroi: o.herois[i || 0], peca: o.peces[j || 0], habilitat: o.habilitats[k || 0] };
}

function startRun() {
  const test = ses.first;
  ses.first = false;
  preparaFinal();
  UI.hubClose();
  UI.pauseButton(true, openPause);
  g.mode = 'run';
  g.leaving = false;
  paused = false;
  const mine = !!RUN.DUNGEONS[save.dungeon].mine;
  run = RUN.newRun(test && q.get('seed') ? +q.get('seed') : mine ? RUN.mineSeed(today()) : Math.floor(Math.random() * 1e9), save.hero, META.metaOf(save), save.level, META.heroLevel(save, save.hero).level, META.usesAlt(save, save.hero), save.dungeon);
  if (mine) RUN.startMine(run, today());
  if (RUN.isWell(run) && !test) RUN.startAt(run, META.wellFrom(save));
  // La relíquia de sortida, si n'hi havia cap, ja és a la bossa
  if (run.meta.gift) {
    save.gifts--;
    SAVE.store(save);
  }
  let kind = mine ? 'hard' : 'combat';
  // La primera vegada (o si es demana des dels ajustos), abans de la partida hi ha el tutorial
  if (!test && (ses.tutor || !save.tutor)) kind = 'guia';
  ses.tutor = false;
  // La primera partida de totes, tret de les dificultats altes, és una mica més amable (vegeu `gentle` a run.js)
  if (!test) run.gentle = save.stats.runs === 0 && run.level === 0;
  if (test) {
    // Paràmetres per a proves: ?zona=2&pas=3&sala=botiga&reliquies=pedra,molla&or=80&hp=3
    if (q.get('zona')) run.zone = +q.get('zona') - 1;
    if (q.get('pas')) run.step = +q.get('pas') - 1;
    if (q.get('or')) run.gold = +q.get('or');
    if (q.get('reliquies')) for (const id of q.get('reliquies').split(',')) if (RELIC[id]) RUN.addRelic(run, id);
    if (q.get('hp')) run.hp = +q.get('hp');
    if (RUN.ARMES[q.get('arma')]) run.arma = { id: q.get('arma'), left: RUN.RULES.arma }; // ?arma=espasa, fletxa, daga o maca
    // ?pacte=ferro comença amb aquest pacte de zona
    if (RUN.PACTS[q.get('pacte')]) run.pact = q.get('pacte');
    if (q.get('sala')) kind = q.get('sala');
  }
  g.run = run;
  ses.pending = 0;
  ses.shots = 0;
  timers.length = 0;
  busy = 0;
  enter(kind, test);
}

function enter(kind, test = false, at = null) {
  const o = { at };
  // ?enemics=rata,guardia:1 → només aquests enemics; el número de després dels dos punts és el màxim per sala
  if (test && q.get('enemics')) o.pool = q.get('enemics').split(',').map((t) => [t.split(':')[0], 1, +t.split(':')[1] || 0]);
  if (test && q.get('n')) o.count = +q.get('n');
  // ?campio=tots reparteix els tres trets entre els enemics; ?campio=rapid (o blindat, explosiu) el posa a tots
  if (test && q.get('campio')) o.champ = q.get('campio');
  // ?forma=columnes (o illes, passadis) tria la forma de la sala; sense res, la sala de proves és oberta
  if (test) o.shape = q.get('forma') || 'oberta';
  // ?secret=1 posa una paret esquerdada a la sala (sense res, a la sala de proves no n'hi ha); ?repte=net (o torns) tria la condició del repte
  if (test) o.secret = q.get('secret') === '1';
  if (test && q.get('repte')) o.challenge = q.get('repte');
  if (test && q.get('qui')) o.who = q.get('qui'); // ?sala=trobada&qui=erico, casera o fornal
  // Es desa la partida tal com és abans d'entrar: si l'aplicació es tanca, es reprèn al començament d'aquesta sala
  if (!test) SAVE.storeRun({ run, kind });
  MESTRIA.enterRoom(run);
  const r = RUN.enterRoom(run, kind, o);
  // Un cop passat (o saltat) el tutorial, no torna a sortir sol
  if (!r.tutor && run.tutor && !save.tutor) {
    save.tutor = true;
    SAVE.store(save);
  }
  const s = createRoom(r.spec);
  // Per al còdex: els enemics d'aquesta sala ja s'han trobat
  for (const e of s.enemies) RUN.note(run, e.type);
  // ?fase=2 posa el cap directament a la segona fase (a mitja vida)
  if (test && q.get('fase') === '2') for (const e of s.enemies) if (e.boss) shift(s, e);
  s.events.length = 0;
  g.room = r;
  g.s = s;
  g.stock = null;
  g.deals = null;
  g.fx = FX.createFx();
  g.fx.onDrop = (x, y, r) => speck(v, x, y, r);
  g.fx.onCoin = () => {
    ses.pending = Math.max(0, ses.pending - 1);
    g.goldPop = 1;
    A.play('coin', {}, 0.06);
  };
  g.aim = null;
  drag = null;
  g.combo = { n: 0, pop: 0, fade: 0 };
  g.hideHero = false;
  g.exiting = null;
  g.gate = s.cleared ? 1 : 0;
  g.intro = s.enemies.some((e) => e.boss) && !s.cleared ? { t: 0, done: false } : null;
  // D'hora en hora, a la Vetlla, no s'apaga res: la nit continua
  g.fade = at ? 0 : 1;
  g.iris = { x: s.hero.x, y: s.hero.y - 8 };
  const pact = RUN.PACTS[run.pact];
  g.label = run.level ? `${I18N.tr(r.zone.name)} · ${I18N.tr(RUN.levelAt(run.level).name)}` : r.zone.name;
  const night = RUN.isVigil(run) && r.kind !== 'botiga' ? T('Hora {n} de {total}', { n: RUN.hourOf(run), total: RUN.NIGHT }) : '';
  if (RUN.isMine(run)) g.label = `${I18N.tr('La Mina')} · ${I18N.tr(RUN.normaOf(run.day).name)}`;
  if (RUN.isWell(run)) g.label = `${r.zone.name} · ${I18N.tr(r.zone.place)}`;
  if (night) g.label = `${I18N.tr(r.zone.name)} · ${night}`;
  g.pact = pact ? pact.name : '';
  g.banner = null;
  g.told = {};
  g.stings = 0;
  g.stung = false;
  g.nudge = '';
  // Consell sobre la primera cosa nova que hi hagi a la sala
  g.tip = '';
  const champs = s.enemies.filter((e) => e.trait);
  for (const t of r.tutor ? [] : [...(champs.length ? ['campio'] : []), ...(s.gaps.length ? ['barana'] : []), ...(s.props.some((p) => PROPS[p.type].gate) ? ['reixa'] : []), ...s.enemies.map((e) => e.type), ...s.hazards.map((hz) => hz.kind), ...s.props.map((p) => p.type)]) {
    const k = t.replace(/_(vell|gros)$/, '');
    if (!TIPS[k] || (ses.tips[k] || 0) >= 2) continue;
    ses.tips[k] = (ses.tips[k] || 0) + 1;
    g.tip = TIPS[k];
    break;
  }
  // Cada campió diu el seu tret en entrar a la sala
  for (const e of champs) later(0.5, () => e.alive && FX.num(g.fx, e.x, e.y - e.r - 15, TRAITS[e.trait].name, TRAITS[e.trait].color, 6.5));
  // Sala de repte: la condició es diu en entrar i es va seguint a dalt de tot
  g.challenge = r.spec.challenge ? { ...r.spec.challenge, lost: false } : null;
  g.labelColor = null;
  if (r.kind === 'maleida') {
    g.label = T('{zona} · sala maleïda', { zona: r.zone.name });
    g.labelColor = '#c79bff';
  }
  if (r.tutor) {
    const t = RUN.TUTOR[r.tutor - 1];
    g.label = T('Tutorial · {n} de {total}', { n: r.tutor, total: RUN.TUTOR.length });
    g.tutorLen = RUN.TUTOR.length;
    g.banner = { text: t.name, sub: t.sub || skillOf(s.hero).tap, t: 0, dur: 2.2, color: PAL.spirit };
  } else if (r.kind === 'cap') g.banner = r.deep ? { text: ENEMIES[r.boss].name, sub: 'Al fons de tot', t: 0, dur: 2.4, color: '#8fb4ff' } : { text: ENEMIES[r.zone.boss].name, sub: s.call ? 'Li arriben reforços' : 'Cap final', t: 0, dur: 1.8, color: '#ff8a6a' };
  else if (RUN.isMine(run) && run.step === 1) g.banner = { text: RUN.normaOf(run.day).name, sub: RUN.normaOf(run.day).desc, t: 0, dur: 3.2, color: PAL.gold };
  else if (g.challenge) g.banner = { text: 'Repte', sub: g.challenge.text, t: 0, dur: 2.2, color: PAL.gold };
  else if (r.who) g.banner = { text: RUN.TROBADES[r.who].name, t: 0, dur: 1.6, color: PAL.gold };
  else if (r.kind === 'maleida') g.banner = { text: 'Sala maleïda', sub: 'Tots els enemics són campions', t: 0, dur: 2, color: '#c79bff' };
  else if (run.step === 1) g.banner = { text: r.zone.name, sub: pact ? I18N.put(`${pact.name}: ${pact.curse.toLowerCase().replace(/\.$/, '')}`) : r.zone.warn ? r.zone.warn : RUN.isWell(run) ? r.zone.place : T('Zona {n} de {total}', { n: run.zone + 1, total: RUN.zonesOf(run).length }), t: 0, dur: pact || r.zone.warn ? 2.6 : 1.8, color: pact ? '#c79bff' : PAL.bone };
  if (night && r.kind === 'hora' && run.step > 1) g.banner = { text: night, sub: '', t: 0, dur: 1.3, color: PAL.bone };
  setRoom(v, { seed: RUN.isVigil(run) ? run.seed % 100000 : r.seed, theme: r.zone.theme, pits: r.spec.pits, gaps: r.spec.gaps, doors: s.doors, traps: r.spec.traps });
  A.music(r.zone.theme, r.kind === 'cap');
  for (const e of s.enemies) animOf(v, e.id);
  FX.ring(g.fx, s.hero.x, s.hero.y, 3, 18, PAL.spirit, 0.45, 1.2);
}

// Reprèn la partida desada, al començament de la sala on es va quedar
function resumeRun(snap) {
  UI.hubClose();
  UI.pauseButton(true, openPause);
  g.mode = 'run';
  g.leaving = false;
  paused = false;
  run = snap.run;
  g.run = run;
  ses.pending = 0;
  ses.shots = 1; // qui reprèn una partida ja sap llançar: sense gest d'ajuda
  timers.length = 0;
  busy = 0;
  enter(snap.kind);
  if (g.room.kind !== 'cap') g.banner = { text: 'Partida represa', sub: T('{zona} · sala {n} de {total}', { zona: g.room.zone.name, n: run.step, total: RUN.lenOf(run) }), t: 0, dur: 1.8, color: PAL.bone };
}

// Passa a la partida el que ha canviat a la sala
function bank(s) {
  if (!run) return;
  if (s.gold) {
    run.gold += s.gold;
    run.earned += s.gold;
    s.gold = 0;
  }
  // El peatge del Troll: el que ha cobrat o el que ha tornat. No són monedes guanyades
  if (s.fee) {
    run.gold += s.fee;
    s.fee = 0;
  }
  run.hp = s.hero.hp;
  run.vampN = s.vampN;
  if (s.stats.best > run.best) run.best = s.stats.best;
}

function takeRelic(id) {
  const s = g.s;
  const h = s.hero;
  run.hp = h.hp;
  const { got, fused } = RUN.addRelic(run, id);
  applyMods(s, RUN.modsOf(run));
  if (run.hp > h.hp) heal(s, run.hp - h.hp, true);
  g.relicPop = { id: (fused || got || { id }).id, t: 0 };
  A.play('relic');
  if (fused) setTimeout(() => UI.fused(fused), 420);
  FX.ring(g.fx, h.x, h.y, 4, 26, PAL.gold, 0.5, 2);
  FX.sparks(g.fx, h.x, h.y - 6, 18, PAL.gold, 110);
}

function choose(luck, title, o = {}) {
  const offer = RUN.offer(run, 3, luck, o);
  if (!offer.length) {
    run.gold += 25;
    g.goldPop = 1;
    return;
  }
  drag = null;
  g.aim = null;
  UI.relicChoice({
    title,
    relics: offer,
    owned: run.relics,
    skip: 12,
    onPick: takeRelic,
    onSkip: () => {
      run.gold += 12;
      run.earned += 12;
      g.goldPop = 1;
    },
  });
}

// Pacte de zona: es tria (o no) just abans de baixar; la sortida espera que es tanqui el plafó
function openPact() {
  const zone = RUN.zonesOf(run)[run.zone + 1];
  if (!zone || run.over) return;
  UI.pact({
    zone: zone.to,
    forced: RUN.mustPact(run),
    offers: RUN.pactOffers(run).map((id) => ({ id, ...RUN.PACTS[id], prize: RUN.pactPrize(run.zone + 1, id, RUN.zoneCount(run)) })),
    onPick: (id) => RUN.setPact(run, id),
  });
}

// Altar: s'hi deixa vida i es tria una relíquia. Es pot passar de llarg i tornar-hi mentre no s'hagi fet cap ofrena.
function openAltar(id) {
  const s = g.s;
  const p = s.props.find((x) => x.id === id);
  if (!p || p.used) return;
  drag = null;
  g.aim = null;
  UI.altar({
    offers: RUN.altarOffers(s.hero.hp),
    onPick: (a) => {
      if (!SIM.pay(s, a.cost)) return;
      p.used = true;
      busy++;
      later(0.7, () => {
        busy--;
        choose(a.luck, 'Regal de l’altar');
      });
    },
  });
}

function openShop() {
  g.stock = g.stock || RUN.shopStock(run);
  drag = null;
  g.aim = null;
  UI.shop({
    items: g.stock,
    gold: () => run.gold,
    full: () => g.s.hero.hp >= g.s.hero.maxHp,
    owned: () => run.relics,
    onBuy: (it) => {
      if (run.gold < it.price) return false;
      if (it.heal && g.s.hero.hp >= g.s.hero.maxHp) return false;
      if (it.blind) {
        const r = RUN.blindRelic(run, g.stock.map((x) => x.relic).filter(Boolean));
        if (!r) return false;
        it.relic = r.id;
      }
      run.gold -= it.price;
      if (it.relic) takeRelic(it.relic);
      else heal(g.s, it.heal);
      return true;
    },
  });
}

// Trobada: algú proposa els seus tractes. Es pot passar de llarg i tornar-hi mentre no se n'hagi fet cap
function openDeal(id) {
  const s = g.s;
  const p = s.props.find((x) => x.id === id);
  const { who } = g.room;
  if (!p || p.used || !who) return;
  drag = null;
  g.aim = null;
  g.deals = g.deals || RUN.dealsOf(run, who);
  const many = who === 'fornal';
  UI.deal({
    who,
    ...RUN.TROBADES[who],
    deals: g.deals,
    many,
    gold: () => run.gold,
    owned: () => run.relics,
    can: (d) => RUN.canDeal(run, d),
    lost: (d) => !d.done && RUN.lostDeal(run, d),
    onPick: (d) => {
      const h = s.hero;
      run.hp = h.hp;
      const got = RUN.strike(run, d);
      d.done = true;
      p.used = !many || g.deals.every((x) => x.done || RUN.lostDeal(run, x));
      if (d.hp) h.base.maxHp += d.hp;
      applyMods(s, RUN.modsOf(run));
      if (got.heal) heal(s, got.heal);
      if (run.hp > h.hp) heal(s, run.hp - h.hp, true);
      if (got.got) g.relicPop = { id: got.got.id, t: 0 };
      if (d.arma) g.relicPop = { id: `a_${d.arma}`, t: 0 };
      if (got.fused) setTimeout(() => UI.fused(got.fused), 420);
      A.play({ erico: d.arma ? 'desenfunda' : 'heal', casera: 'son', fornal: 'enclusa' }[who]);
      FX.ring(g.fx, h.x, h.y, 4, 26, PAL.gold, 0.5, 2);
      FX.sparks(g.fx, h.x, h.y - 6, 18, who === 'fornal' ? '#ff9a4a' : PAL.gold, 110);
      if (d.price || d.purse) g.goldPop = 1;
    },
  });
}

// És una hora de la Vetlla (el Mercader no compta)?
const onVigil = () => RUN.isVigil(run) && g.room.kind !== 'botiga';

function finish(won, quit = false) {
  run.won = won;
  run.over = true;
  SAVE.clearRun();
  UI.pauseButton(false);
  if (won) A.play('victory');
  const zone = RUN.zonesOf(run)[run.zone];
  const opened = META.opens(save, run);
  const vigil = RUN.isVigil(run);
  const well = RUN.isWell(run);
  const trams = RUN.stretches(run);
  const record = vigil ? (run.hours || 0) > (save.rec.vetlla || 0) : well && trams > 0 && run.zone > (save.rec.pou || 0);
  const near = well ? Math.max(0, run.zone - 3) : 0; // del Pou es dibuixen els quatre últims trams
  MISSIONS.refresca(save, today(), META.openIds(save));
  const loot = META.bankRun(save, run);
  // I l'avenç dels seus reptes passa al desat
  const mastery = META.bankMastery(save, run);
  SAVE.store(save);
  let mes = 0; // els granats que hi suma el botó del final
  ending({
    won,
    title: won ? (RUN.isMine(run) ? 'Veta trobada' : vigil ? 'S’ha fet de dia' : 'Has vençut') : quit ? 'Retirada' : 'Has caigut',
    sub: RUN.isMine(run) ? (won ? (loot.paid ? 'Has buidat la mina d’avui. Demà, una altra.' : 'El premi d’avui ja el tenies.') : T('{zona} · sala {n} de {total}', { zona: zone.name, n: run.step, total: 3 })) : well ? T('Has arribat al tram {n} del Pou, sala {m} de {total}.', { n: run.zone + 1, m: run.step, total: RUN.lenOf(run) }) : vigil ? (won ? 'Has aguantat tota la nit vora el foc.' : T('Has aguantat {n} hores de {total}.', { n: run.hours || 0, total: RUN.NIGHT })) : won && run.deep ? 'Has arribat al fons de tot i has encès l’últim fanal.' : won ? (run.level ? T('Has vençut {name} a {nivell}.', { name: I18N.tr(RUN.dungeonOf(run).to), nivell: I18N.tr(RUN.levelAt(run.level).name) }) : T('Has travessat les {n} zones.', { n: zonesTxt() })) : run.deep ? `${RUN.DEEP.name} · ${ENEMIES[RUN.DEEP.boss].name}` : T('{zona} · sala {n} de {total}', { zona: zone.name, n: run.step, total: RUN.ZONE_LEN }),
    note: record ? 'Rècord nou!' : opened ? (opened.next ? T('S’ha obert {name}, i també la dificultat {nivell} del mapa que acabes de vèncer.', { name: I18N.tr(opened.next.to), nivell: I18N.tr(RUN.levelAt(opened.level).name) }) : T('S’ha obert la dificultat {nivell} d’aquest mapa.', { nivell: I18N.tr(RUN.levelAt(opened.level).name) })) : null,
    gran: vigil ? [run.hours || 0, 'Hores aguantades'] : [run.rooms - (won ? 0 : 1), 'Sales superades'],
    path: { zones: (well ? RUN.zonesOf(run).slice(near, run.zone + 1) : RUN.zonesOf(run)).map((z) => z.name), len: RUN.lenOf(run), zone: run.zone - near, step: run.step, deep: run.deep ? 'Fons' : null },
    stats: [
      vigil ? [run.hours || 0, 'hores'] : [run.rooms - (won ? 0 : 1), 'sales'],
      [run.kills, 'enemics'],
      [run.best, 'millor ratxa'],
      [run.earned, 'or'],
    ],
    relics: run.relics,
    loot,
    mastery,
    onMes: () => {
      mes = META.bankMes(save, loot.granats);
      SAVE.store(save);
      return mes;
    },
    onDone: () => openCamp({ granats: loot.granats, cofres: loot.claus }),
  });
}

function coinTarget() {
  const c = v.coinAt || [v.cv.width - 40, 30];
  return [(c[0] - v.ox) / v.S, (c[1] - v.oy) / v.S];
}

function drop(x, y, n) {
  if (!n) return;
  const shown = Math.min(n, 14);
  ses.pending += shown;
  const [tx, ty] = coinTarget();
  FX.coins(g.fx, x, y, shown, tx, ty);
}

// Granats que s'acaben d'aconseguir: el número, i el comptador de dalt fa un bot
const GRANAT = '#ff7a6e';
function mesGranats(n, x, y) {
  run.granats = (run.granats ?? run.elits ?? 0) + n;
  FX.num(g.fx, x, y, `+${n}`, GRANAT, 7);
  g.granatPop = 1;
}

function comboUp(n) {
  g.combo.n = n;
  g.combo.pop = 1;
  g.combo.fade = 1;
}

// ---------- Efectes de cada cosa que passa a la sala ----------

function onEvent(ev) {
  // Força del cop, de 0 a 1, segons la velocitat amb què hi arriba l'heroi
  if (ev.t === 'hit' && ev.src === 'hero') ev.f = Math.min(1, heroV / (P.v0 * 0.85));
  SONS.onEvent(ev, g.s);
  // Reptes de l'heroi: cada fet del combat hi pot sumar; en completar-ne un, s'avisa
  if (g.mode === 'run' && run && !run.over) {
    const i = MESTRIA.feed(run, ev, g.s, save.reptes[run.hero]);
    if (i >= 0) {
      // Un instant després, perquè passi per davant de l'avís de «Sala neta» si coincideixen
      const name = MESTRIA.REPTES[run.hero][i].name;
      later(0.02, () => {
        g.banner = { text: name, sub: 'Repte superat', t: 0, dur: 1.8, color: PAL.spirit };
        A.play('buy');
      });
    }
  }
  log.push(ev.t);
  if (log.length > 400) log.shift();
  const fx = g.fx;
  const s = g.s;
  const h = s.hero;
  switch (ev.t) {
    case 'launch': {
      g.stung = false;
      g.nudge = '';
      const p = ev.power ?? 1;
      FX.dust(fx, h.x, h.y + 3, 5 + Math.round(p * 5), '#8f8b96', 22 + p * 16, ev.ang + Math.PI, 1.6);
      FX.sparks(fx, h.x, h.y, Math.round(p * 6), PAL.spirit, 60 + p * 60, ev.ang + Math.PI, 0.9);
      FX.ring(fx, h.x, h.y, 4, 10 + p * 7, PAL.spirit, 0.25, 1);
      // La fona es deixa anar: la càmera recula una mica cap enrere
      FX.kick(fx, -Math.cos(ev.ang), -Math.sin(ev.ang), 0.5 + p * 0.9);
      g.combo = { n: 0, pop: 0, fade: 1 };
      if (!g.leaving) ses.shots++;
      break;
    }
    case 'bounce': {
      const a = Math.atan2(ev.ny, ev.nx);
      const k = Math.min(1, ev.v / 300);
      FX.dust(fx, ev.x, ev.y, 3 + Math.round(k * 4), '#a39fa8', 20 + k * 16, a, 2.2);
      FX.sparks(fx, ev.x, ev.y, 3 + Math.round(k * 5), PAL.spiritHot, 60 + ev.v * 0.25, a, 2.4);
      if (k > 0.35) FX.burst(fx, ev.x - ev.nx * h.r * 0.8, ev.y - ev.ny * h.r * 0.8, 2.5 + k * 3.5, PAL.spiritHot, a + Math.PI / 2, 0.11);
      // Contra la paret, la càmera cedeix en la direcció del cop
      FX.kick(fx, -ev.nx, -ev.ny, 0.25 + k * 0.9);
      animOf(v, 0).sqv = 4 + k * 5;
      if (ev.id) animOf(v, ev.id).sqv = 8;
      comboUp(ev.n);
      break;
    }
    case 'hit': {
      punch(v, ev.id, ev.src === 'hero' ? 1 : 0.7);
      const e = s.enemies.find((o) => o.id === ev.id);
      const r = e ? e.r : 6;
      const cx = ev.x + ev.nx * r;
      const cy = ev.y + ev.ny * r;
      const away = Math.atan2(-ev.ny, -ev.nx);
      if (ev.src === 'hero' && e && e.trait === 'blindat') {
        // Campió blindat: la planxa esmorteeix el cop
        FX.sparks(fx, cx, cy, 6, TRAITS.blindat.color, 120, away + Math.PI, 2.6);
        if (!g.told.blindat) FX.num(fx, ev.x, ev.y - r - 17, 'Blindat', TRAITS.blindat.color, 6.5);
        g.told.blindat = true;
      }
      if (ev.guard) {
        // L'escut del guardià se n'emporta la meitat
        FX.ring(fx, ev.x, ev.y, r * 0.8, r * 1.9, PAL.steel, 0.22, 1.5);
        FX.sparks(fx, cx, cy, 6, PAL.steel, 110, away + Math.PI, 2.6);
        if (!g.told.escut) FX.num(fx, ev.x, ev.y - r - 17, 'Protegit', PAL.steel, 6.5);
        g.told.escut = true;
      }
      if (ev.src === 'hero' && e && ENEMIES[e.type].armor) {
        // La closca atura el cop
        FX.sparks(fx, cx, cy, 9, PAL.stone, 130, away + Math.PI, 2.8);
        FX.ring(fx, cx, cy, 2, 10, PAL.stone, 0.2, 1.4);
        FX.shake(fx, 1.4);
        if (!g.told.closca) FX.num(fx, ev.x, ev.y - r - 17, 'Closca', PAL.stone, 6.5);
        g.told.closca = true;
        comboUp(ev.n);
      } else if (ev.src === 'hero') {
        // Com més fort arriba, més pausa, més tinta i més empenta
        const f = ev.f ?? 0.6;
        FX.sparks(fx, cx, cy, 5 + Math.round(f * 6) + Math.min(ev.n, 8), PAL.spiritHot, 90 + f * 70, away + Math.PI, 2.6);
        FX.ring(fx, cx, cy, 2, 8 + f * 5 + Math.min(ev.n, 10), PAL.spiritHot, 0.2, 1.4);
        FX.burst(fx, cx, cy, 4 + f * 5 + Math.min(ev.n, 8) * 0.3, '#fff6e2', away + Math.PI / 2, 0.12 + f * 0.04);
        FX.splat(fx, ev.x, ev.y, 4 + Math.round(f * 8), 60 + f * 70, away, 1.3, INK, 0.5);
        FX.kick(fx, -ev.nx, -ev.ny, 0.5 + f * 1.3 + Math.min(ev.n, 10) * 0.06);
        FX.shake(fx, 0.5 + f * 0.6);
        freeze = Math.max(freeze, 0.022 + f * 0.045 + Math.min(0.03, ev.n * 0.003));
        comboUp(ev.n);
      } else {
        FX.splat(fx, ev.x, ev.y, 4, 60);
      }
      if (e && ENEMIES[e.type].stone && !e.open) {
        // Troll: la pell de pedra se'n menja gairebé tot el cop
        FX.chips(fx, cx, cy, 6, PAL.stone, 100);
        if (ev.src === 'hero' && !g.told.stone) FX.num(fx, ev.x, ev.y - r - 18, 'Pell de pedra', PAL.stone, 6.5);
        if (ev.src === 'hero') g.told.stone = true;
      }
      const col = ev.open ? PAL.gold : ev.src === 'boom' || ev.src === 'bomba' || ev.src === 'lava' ? '#ff9a5c' : ev.src === 'spark' || ev.src === 'tro' || ev.src === 'cometa' || ev.src === 'storm' ? PAL.spirit : ev.src === 'eco' ? PAL.pale : ev.src === 'carta' ? '#ffe2a6' : ev.src === 'carbassa' ? '#ffb35a' : ev.src === 'reixa' ? '#cdd6ea' : ev.n >= 8 ? PAL.gold : ev.n >= 4 ? PAL.spiritHot : PAL.bone;
      if (ev.dmg > 0) FX.num(fx, ev.x, ev.y - r - 9, ev.dmg, col, 7.5 + Math.min(ev.n, 10) * 0.45 + (ev.open ? 1.5 : 0));
      break;
    }
    case 'bonk':
      FX.dust(fx, ev.x, ev.y, 6, '#a39fa8', 34);
      FX.sparks(fx, ev.x, ev.y, 6, PAL.bone, 90);
      FX.shake(fx, 1.6);
      if (ev.what === 'drusa') {
        // Estampat contra una drusa: les agulles fan molt més mal
        FX.sparks(fx, ev.x, ev.y, 14, '#ff9be4', 150);
        FX.ring(fx, ev.x, ev.y, 3, 18, '#ff6fd8', 0.26, 1.8);
        FX.shake(fx, 3);
      }
      break;
    case 'kill':
    case 'fall': {
      const d = ENEMIES[ev.type];
      if (run) {
        run.kills++;
        if (ev.granat) {
          run.granats = (run.granats ?? run.elits ?? 0) + GRANAT_ELIT;
          FX.num(fx, ev.x, ev.y - d.r - 10, T('+{n} granats', { n: GRANAT_ELIT }), '#ff6a5e', 6.5);
        }
        if (ev.elit) run.elits = (run.elits || 0) + 1;
        RUN.slay(run, ev.type);
      }
      if (ev.off) {
        // El Troll penjava de la vora: l'últim cop li fa deixar anar les mans
        const dins = ev.x < RW / 2 ? -1 : 1;
        FX.ghost(fx, 'troll2_vora', ev.x, ev.y + d.r * 0.5, { flip: dins < 0, kind: 'fall', tx: ev.off.x + dins * 12, ty: ev.off.y + 30, scale: escala(d) });
        FX.dust(fx, ev.x, ev.y, 18, '#8f8b96', 60);
        FX.chips(fx, ev.x, ev.y, 12, PAL.stone, 130);
        FX.ring(fx, ev.x, ev.y, d.r, d.r + 26, PAL.ember, 0.36, 2);
        FX.shake(fx, 6);
        freeze = Math.max(freeze, 0.16);
      } else if (ev.t === 'kill') {
        FX.ghost(fx, d.worn || d.sprite, ev.x, ev.y + d.r * 0.5, { flip: ev.face < 0, scale: escala(d) });
        FX.splat(fx, ev.x, ev.y, d.elite ? 30 : 18, d.elite ? 150 : 120, null, TAU, INK, 0.6);
        FX.ring(fx, ev.x, ev.y, d.r, d.r + 16, PAL.ember, 0.3, 1.6);
        FX.burst(fx, ev.x, ev.y, d.r * 1.5 + 4, '#ffd9b8', Math.random() * TAU, 0.16);
        FX.sparks(fx, ev.x, ev.y, 8, PAL.ember, 110);
        stain(v, ev.x, ev.y + 2);
        FX.shake(fx, d.elite ? 5 : 2.2);
        freeze = Math.max(freeze, d.elite ? 0.16 : 0.075);
      } else {
        const run0 = ev.late && g.dashed && g.dashed.id === ev.id ? [g.dashed.x0, g.dashed.y0 + d.r * 0.5] : null;
        FX.ghost(fx, d.sprite, run0 ? g.dashed.x1 : ev.x, (run0 ? g.dashed.y1 : ev.y) + d.r * 0.5, { flip: ev.face < 0, kind: 'fall', tx: ev.px, ty: ev.py, from: run0, scale: escala(d) });
        FX.dust(fx, ev.px, ev.py, 8, '#6f6b78', 30);
        if (run0) FX.num(fx, Math.max(22, Math.min(RW - 22, ev.x)), ev.y - 18, 'A baix!', PAL.gold, 8);
      }
      if (ev.src === 'fosa') {
        // La Vetlladora s'ha acabat de fondre
        FX.splat(fx, ev.x, ev.y, 14, 70, null, TAU, '#e6d9b8', 0.7);
        FX.num(fx, ev.x, ev.y - d.r - 16, 'S’ha fos!', '#ffe2ae', 7.5);
      }
      drop(ev.x, ev.y - 4, ev.gold);
      v.anim.delete(ev.id);
      // Quan només en queda un, es diu: rep el doble de mal
      const last = s.enemies.find((e) => e.alive);
      if (last && SIM.cornered(s, last) && g.told.last !== last.id) {
        g.told.last = last.id;
        FX.num(fx, last.x, last.y - last.r - 25, 'Acorralat', PAL.gold, 7.5);
        if ((ses.tips.last = (ses.tips.last || 0) + 1) <= 2) g.nudge = 'L’últim que queda està acorralat: rep el doble de mal';
      }
      break;
    }
    case 'smash':
      if (ev.type === 'esquerda') {
        // El secret s'obre: runa, claror i el tresor que hi havia darrere
        FX.chips(fx, ev.x, ev.y - 6, 16, '#8f8b96', 130);
        FX.dust(fx, ev.x, ev.y, 10, '#8f8b96', 44);
        FX.sparks(fx, ev.x, ev.y - 8, 22, PAL.gold, 150);
        FX.ring(fx, ev.x, ev.y - 6, 5, 30, PAL.gold, 0.45, 2);
        fx.rings[fx.rings.length - 1].light = true;
        FX.shake(fx, 3);
        FX.num(fx, Math.max(26, Math.min(RW - 26, ev.x)), ev.y - 24, 'Secret', PAL.gold, 7.5);
        if (ev.granats) mesGranats(ev.granats, Math.max(26, Math.min(RW - 26, ev.x)), ev.y - 12);
        drop(ev.x, ev.y - 6, ev.gold);
        break;
      }
      if (PROPS[ev.type].roll) {
        // La carbassa rebenta: polpa, llavors i alguna moneda
        FX.splat(fx, ev.x, ev.y, 16, 110, null, TAU, '#d9742c', 0.7);
        FX.chips(fx, ev.x, ev.y - 3, 14, '#e8873a', 130);
        FX.chips(fx, ev.x, ev.y - 3, 8, '#f3e3b0', 90);
        FX.shake(fx, 2.4);
        drop(ev.x, ev.y - 3, ev.gold);
        v.anim.delete(ev.id);
        break;
      }
      if (PROPS[ev.type].gate || ev.type === 'gabia') {
        // Una reixa o una gàbia que rebenta: ferro pertot
        FX.chips(fx, ev.x, ev.y - 5, 16, PAL.steel, 140);
        FX.chips(fx, ev.x, ev.y - 3, 6, PAL.rust, 100);
        FX.dust(fx, ev.x, ev.y, 9, '#8f8b96', 44);
        FX.shake(fx, 2.6);
        v.anim.delete(ev.id);
        break;
      }
      FX.chips(fx, ev.x, ev.y - 3, 9, PAL.rust, 90);
      FX.dust(fx, ev.x, ev.y, 5, '#a08070', 30);
      FX.shake(fx, 1);
      drop(ev.x, ev.y - 3, ev.gold);
      break;
    case 'roll':
      FX.dust(fx, ev.x, ev.y + 4, 5, '#8c7a62', 34, ev.ang + Math.PI, 1.4);
      break;
    case 'thud':
      FX.dust(fx, ev.x, ev.y, 3 + Math.round(Math.min(1, ev.v / 300) * 4), '#8c7a62', 24, Math.atan2(ev.ny, ev.nx), 2);
      animOf(v, ev.id).sqv = 6;
      if (ev.v > 160) FX.shake(fx, 0.7);
      break;
    case 'bowl':
      // Una carbassa enxampa un enemic
      FX.burst(fx, ev.x, ev.y, 6 + Math.min(1, ev.v / 300) * 4, '#ffd9a0', Math.atan2(ev.ny, ev.nx) + Math.PI / 2, 0.14);
      FX.chips(fx, ev.x, ev.y - 2, 7, '#e8873a', 110);
      FX.shake(fx, 1.8);
      freeze = Math.max(freeze, 0.04);
      animOf(v, ev.id).sqv = 9;
      break;
    case 'dent':
      FX.chips(fx, ev.x, ev.y - 3, 5, '#f3e3b0', 70);
      break;
    case 'sink':
      FX.ghost(fx, PROPS[ev.type].sprite, ev.x, ev.y + 4, { kind: 'fall', tx: ev.px, ty: ev.py, scale: COSA });
      FX.dust(fx, ev.px, ev.py, 6, '#6f6b78', 26);
      v.anim.delete(ev.id);
      break;
    case 'crack':
      animOf(v, ev.id).sqv = 7;
      FX.chips(fx, ev.x, ev.y - 6, 8, '#8f8b96', 100);
      FX.dust(fx, ev.x, ev.y, 6, '#8f8b96', 36);
      FX.sparks(fx, ev.x, ev.y - 8, 8, PAL.gold, 90);
      FX.shake(fx, 1.6);
      FX.num(fx, Math.max(26, Math.min(RW - 26, ev.x)), ev.y - 22, 'S’esquerda', PAL.pale, 5.5);
      break;
    case 'pay':
      // Ofrena a l'altar: la vida se'n va cap a la pedra
      animOf(v, 0).flash = 0.6;
      FX.sparks(fx, ev.x, ev.y - 6, 14, '#ff5a6e', 110);
      FX.ring(fx, ev.x, ev.y, 4, 22, '#ff5a6e', 0.35, 1.8);
      FX.num(fx, ev.x, ev.y - 22, ev.n === 2 ? '−1 cor' : T('−{n} cors', { n: I18N.num(ev.n / 2) }), '#ff8a94', 6.5);
      break;
    case 'boom': {
      FX.ring(fx, ev.x, ev.y, 4, ev.r, '#ff8a4a', 0.34, 2.4);
      fx.rings[fx.rings.length - 1].light = true;
      FX.ring(fx, ev.x, ev.y, 2, ev.r * 0.6, '#ffe6b0', 0.22, 1.6);
      FX.sparks(fx, ev.x, ev.y, 26, '#ffb070', 190);
      FX.chips(fx, ev.x, ev.y - 3, 8, '#ff7a3c', 120);
      FX.dust(fx, ev.x, ev.y, 10, '#b08a7a', 50);
      FX.shake(fx, 5);
      freeze = Math.max(freeze, 0.05);
      break;
    }
    case 'brake':
      ses.skills++;
      FX.ring(fx, ev.x, ev.y, 3, 12, PAL.bone, 0.22, 1.1);
      FX.dust(fx, ev.x, ev.y + 3, 8, '#8f8b96', 36);
      if (ev.alt) {
        // Clavada carregada (variant): la llum es recull cap a l'heroi
        FX.ring(fx, ev.x, ev.y, 26, 6, PAL.spirit, 0.34, 1.4);
        fx.rings[fx.rings.length - 1].light = true;
        FX.sparks(fx, ev.x, ev.y - 4, 8, PAL.spiritHot, 60);
      }
      break;
    case 'skill':
      ses.skills++;
      if (ev.kind === 'gir') {
        // Pirueta de l'Arlequí: un cop sec i surt disparat cap al punt tocat
        FX.ring(fx, ev.x, ev.y, 3, 15, PAL.spiritHot, 0.26, 1.4);
        FX.sparks(fx, ev.x, ev.y, 10, PAL.spiritHot, 150, ev.ang, 0.7);
        FX.dust(fx, ev.x, ev.y + 3, 6, '#8f8b96', 40, ev.ang + Math.PI, 1.2);
      } else if (ev.kind === 'aleteig') {
        // Aleteig de l'Arna: pols d'ales cap enrere
        FX.ring(fx, ev.x, ev.y, 4, 20, '#cfc8e4', 0.3, 1.2);
        FX.dust(fx, ev.x, ev.y, 12, '#b9b2cf', 60, ev.ang + Math.PI, 1.5);
        FX.sparks(fx, ev.x, ev.y, 8, PAL.spirit, 110, ev.ang + Math.PI, 1.1);
      } else if (ev.kind === 'metxa') {
        // Metxa del Cremallot: la flama queda encesa a terra (la dibuixa render.js). Amb la variant esclata a l'acte
        if (!ev.alt) {
          FX.ring(fx, ev.x, ev.y, 2, 11, PAL.spirit, 0.24, 1.2);
          FX.sparks(fx, ev.x, ev.y, 7, PAL.spiritHot, 70);
        }
      } else if (ev.kind === 'estrebada' && ev.alt) {
        // Reflux (variant): la rotllana s'obre cap enfora
        FX.ring(fx, ev.x, ev.y, 7, ev.r, '#c9d2ff', 0.3, 1.8);
        fx.rings[fx.rings.length - 1].light = true;
        FX.ring(fx, ev.x, ev.y, 4, ev.r * 0.6, PAL.spiritHot, 0.22, 1.1);
        FX.sparks(fx, ev.x, ev.y, 10, PAL.spiritHot, 120);
      } else if (ev.kind === 'estrebada') {
        // L'estrebada del Cérvol: una rotllana que es tanca cap a ell
        FX.ring(fx, ev.x, ev.y, ev.r, 9, '#c9d2ff', 0.3, 1.6);
        FX.ring(fx, ev.x, ev.y, ev.r * 0.62, 5, PAL.spiritHot, 0.24, 1.1);
        fx.rings[fx.rings.length - 1].light = true;
        FX.sparks(fx, ev.x, ev.y, 8, PAL.spiritHot, 90);
      } else if (ev.kind === 'alenada') {
        // El foc de la Víbria (el dibuixa render.js)
        v.foc = { x: ev.x, y: ev.y, a: ev.ang, r: ev.r, t: 0 };
        FX.sparks(fx, ev.x, ev.y - 4, 18, '#ffd07a', 210, ev.ang, 0.9);
        FX.dust(fx, ev.x, ev.y + 3, 6, '#6f6468', 50, ev.ang + Math.PI, 1.2);
      } else if (ev.kind === 'salt') {
        // Salt de l'Escuder: surt per la visera cap on has tocat
        FX.ring(fx, ev.x, ev.y - 6, 3, 14, PAL.bone, 0.24, 1.3);
        FX.sparks(fx, ev.x, ev.y - 5, 9, '#ffe2a6', 130, ev.ang, 0.8);
        FX.dust(fx, ev.x, ev.y + 3, 6, '#8f8b96', 40, ev.ang + Math.PI, 1.2);
      } else if (ev.kind === 'carta') {
        // El Carter envia la carta (la dibuixa render.js)
        FX.ring(fx, ev.x, ev.y, 2, 10, '#ffe2a6', 0.22, 1.1);
        FX.sparks(fx, ev.x, ev.y, 5, '#ffe2a6', 80);
      }
      animOf(v, 0).sqv = 9;
      break;
    // ---------- L'armadura de l'Escuder ----------
    case 'plant':
      animOf(v, ev.id).sqv = 8;
      FX.dust(fx, ev.x, ev.y + 3, 9, '#8f8b96', 40);
      FX.ring(fx, ev.x, ev.y + 2, 4, 15, PAL.steel, 0.28, 1.4);
      break;
    case 'clank':
      punch(v, ev.id, 1);
      FX.sparks(fx, ev.x, ev.y - 8, 12, '#ffe6b0', 130);
      FX.ring(fx, ev.x, ev.y - 6, 4, 15, PAL.steel, 0.26, 1.8);
      FX.num(fx, ev.x, ev.y - 34, 'Aturat', PAL.steel, 6.5);
      FX.shake(fx, 1.6);
      break;
    case 'crumble':
      v.anim.delete(ev.id);
      FX.chips(fx, ev.x, ev.y - 6, 14, PAL.steel, 130);
      FX.chips(fx, ev.x, ev.y - 4, 6, '#6d5a48', 90);
      FX.dust(fx, ev.x, ev.y, 12, '#8f8b96', 50);
      FX.ring(fx, ev.x, ev.y - 2, 4, ev.r || 18, ev.r ? PAL.spirit : PAL.steel, 0.34, ev.r ? 2.4 : 1.6);
      FX.shake(fx, 3);
      break;
    case 'wear':
      // Se la torna a posar: les peces van cap a ell
      if (ev.id) v.anim.delete(ev.id);
      if (ev.how !== 'vol' && (ev.x !== ev.hx || ev.y !== ev.hy)) FX.streak(fx, ev.x, ev.y - 6, ev.hx, ev.hy - 4, PAL.steel, 0.24);
      FX.ring(fx, ev.hx, ev.hy, 16, 5, PAL.steel, 0.26, 1.6);
      FX.sparks(fx, ev.hx, ev.hy - 4, ev.how === 'vol' ? 12 : 6, '#ffe6b0', ev.how === 'vol' ? 120 : 70);
      animOf(v, 0).sqv = 8;
      break;
    case 'march':
      // Armadura encantada (variant): camina sola fins a l'enemic i el colpeja
      if (ev.x0 !== ev.x1 || ev.y0 !== ev.y1) tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.26, 3);
      FX.dust(fx, ev.x0, ev.y0 + 3, 5, '#8f8b96', 26);
      if (ev.hit) {
        FX.streak(fx, ev.x1, ev.y1 - 6, ev.ex, ev.ey - 4, PAL.steel, 0.18);
        FX.ring(fx, ev.ex, ev.ey, 3, 14, PAL.bone, 0.24, 1.6);
        FX.shake(fx, 2);
      }
      break;
    // ---------- Les cartes del Carter ----------
    case 'pinned':
      FX.dust(fx, ev.x, ev.y, 3, '#a39fa8', 20, ev.ang + Math.PI, 2);
      FX.sparks(fx, ev.x, ev.y, 5, '#ffe2a6', 80, ev.ang + (ev.alt ? 0 : Math.PI), 2);
      break;
    case 'recall':
      FX.ring(fx, ev.x, ev.y, 2, 9, '#ffe2a6', 0.22, 1.1);
      break;
    case 'posted':
      if (!ev.alt) animOf(v, 0).sqv = 6;
      FX.ring(fx, ev.x, ev.y, 9, 3, '#ffe2a6', 0.22, 1.2);
      FX.sparks(fx, ev.x, ev.y, 5, '#ffe2a6', 60);
      break;
    case 'revive':
      FX.ring(fx, ev.x, ev.y, 4, 44, PAL.spiritHot, 0.6, 2.6);
      fx.rings[fx.rings.length - 1].light = true;
      FX.ring(fx, ev.x, ev.y, 2, 26, '#ff9aa2', 0.45, 1.8);
      FX.sparks(fx, ev.x, ev.y - 6, 26, PAL.spiritHot, 150);
      FX.shake(fx, 3);
      g.hurtT = 0;
      break;
    case 'burst':
      if (ev.what === 'roc') {
        // Terratrèmol del Roc
        FX.ring(fx, ev.x, ev.y, 5, ev.r, PAL.stone, 0.34, 3);
        FX.ring(fx, ev.x, ev.y, 3, ev.r * 0.62, PAL.bone, 0.24, 1.8);
        FX.dust(fx, ev.x, ev.y + 2, 18, '#8f8b96', 80);
        FX.chips(fx, ev.x, ev.y - 2, 10, PAL.stone, 130);
        FX.shake(fx, 6);
        freeze = Math.max(freeze, 0.06);
        break;
      }
      if (ev.what === 'armadura') {
        // L'armadura de l'Escuder colpeja al voltant
        FX.ring(fx, ev.x, ev.y, 5, ev.r, PAL.steel, 0.3, 2.4);
        FX.ring(fx, ev.x, ev.y, 3, ev.r * 0.6, PAL.bone, 0.2, 1.4);
        FX.sparks(fx, ev.x, ev.y - 4, 14, '#ffe6b0', 150);
        FX.dust(fx, ev.x, ev.y + 2, 8, '#8f8b96', 60);
        FX.shake(fx, 3.4);
        freeze = Math.max(freeze, 0.04);
        break;
      }
      if (ev.what === 'alenada') {
        FX.shake(fx, 3.6);
        freeze = Math.max(freeze, 0.04);
        break;
      }
      if (ev.what === 'metxa') {
        // La flama del Cremallot esclata
        FX.ring(fx, ev.x, ev.y, 4, ev.r, PAL.spirit, 0.34, 2.6);
        fx.rings[fx.rings.length - 1].light = true;
        FX.ring(fx, ev.x, ev.y, 2, ev.r * 0.6, PAL.spiritHot, 0.22, 1.7);
        FX.sparks(fx, ev.x, ev.y, 24, PAL.spiritHot, 180);
        FX.dust(fx, ev.x, ev.y, 9, '#7d8a96', 50);
        FX.shake(fx, 4.5);
        freeze = Math.max(freeze, 0.05);
        break;
      }
      if (ev.what === 'bomba' || ev.what === 'campio') {
        FX.ring(fx, ev.x, ev.y, 4, ev.r, '#ff8a4a', 0.36, 2.6);
        fx.rings[fx.rings.length - 1].light = true;
        FX.ring(fx, ev.x, ev.y, 2, ev.r * 0.6, '#ffe6b0', 0.22, 1.8);
        FX.sparks(fx, ev.x, ev.y, 28, '#ffb070', 200);
        FX.chips(fx, ev.x, ev.y - 3, 9, '#40383e', 130);
        FX.dust(fx, ev.x, ev.y, 12, '#6f6468', 55);
        FX.shake(fx, 5.5);
        freeze = Math.max(freeze, 0.05);
        break;
      }
      FX.ring(fx, ev.x, ev.y, 4, ev.r, PAL.spirit, 0.3, 2.2);
      fx.rings[fx.rings.length - 1].light = true;
      FX.sparks(fx, ev.x, ev.y, 16, PAL.spiritHot, 150);
      FX.shake(fx, 2.4);
      break;
    case 'zap':
      FX.bolt(fx, ev.x0, ev.y0, ev.x1, ev.y1, PAL.spirit);
      FX.sparks(fx, ev.x1, ev.y1, 6, PAL.spiritHot, 90);
      break;
    case 'orbs':
      for (const [x, y] of ev.to) FX.bolt(fx, ev.x, ev.y - 6, x, y, PAL.spirit);
      FX.ring(fx, ev.x, ev.y, 10, 34, PAL.spirit, 0.3, 1.6);
      break;
    case 'storm':
      for (const [x, y] of ev.to) FX.bolt(fx, ev.x, ev.y, x, y, PAL.spiritHot);
      FX.ring(fx, ev.x, ev.y, 4, 20, PAL.spirit, 0.3, 1.5);
      break;
    case 'block':
      FX.ring(fx, ev.x, ev.y, 5, 18, PAL.bone, 0.35, 2);
      FX.num(fx, ev.x, ev.y - 16, 'Aturat', PAL.bone, 7);
      break;
    case 'heal':
      FX.ring(fx, ev.x, ev.y, 4, 20, '#ff8a94', 0.4, 1.6);
      FX.sparks(fx, ev.x, ev.y - 6, 10, '#ffc2c8', 70, -Math.PI / 2, 1.6);
      FX.num(fx, ev.x, ev.y - 16, ev.n === 1 ? '+mig cor' : ev.n === 2 ? '+1 cor' : T('+{n} cors', { n: I18N.num(ev.n / 2) }), '#ff9aa2', 6.5);
      g.hurtT = 0;
      break;
    case 'extra':
      FX.num(fx, h.x, h.y - 18, 'Segon vol', PAL.spiritHot, 7.5);
      FX.ring(fx, h.x, h.y, 4, 20, PAL.spirit, 0.35, 1.6);
      break;
    case 'rush': {
      // Embranzida: n'han caigut uns quants d'una tirada i torna a llançar abans que els altres es moguin
      const k = Math.min(ev.n, 4);
      FX.num(fx, h.x, h.y - 32, ev.n > 1 ? `${I18N.tr('Embranzida')} ×${ev.n}` : 'Embranzida', PAL.gold, 8.5 + k * 0.7);
      FX.ring(fx, h.x, h.y, 5, 24 + k * 5, PAL.gold, 0.45, 2.2);
      FX.sparks(fx, h.x, h.y - 2, 8 + k * 5, PAL.gold, 110);
      if ((ses.tips.rush = (ses.tips.rush || 0) + 1) <= 2) g.nudge = T('{n} enemics d’una tirada: tornes a llançar abans que es moguin', { n: ev.kills });
      break;
    }
    case 'land':
      FX.dust(fx, ev.x, ev.y + 3, 4, '#8f8b96', 16);
      g.combo.fade = Math.min(g.combo.fade, 0.999);
      g.combo.hold = 0.7;
      break;
    case 'strike': {
      const a = animOf(v, ev.id);
      a.lunge = 1;
      a.atac = 0.45; // la postura d'atac, fins que ha acabat el cop
      a.sqv = 7;
      if (ev.kind === 'glint') {
        // Raig de llum que rebota: un tram darrere l'altre, amb una espurna a cada paret
        ev.zones.forEach((z, i) =>
          later(i * 0.07, () => {
            FX.zoneFlash(fx, [z], '#d9a0ff');
            FX.zoneFlash(fx, [{ ...z, hw: z.hw * 0.35 }], '#f6e9ff');
            if (i) FX.sparks(fx, z.x, z.y, 8, '#f6e9ff', 110);
          })
        );
        FX.shake(fx, 2.2);
      } else if (ev.kind === 'sing') {
        // El cant: ones liles fins on arriba
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#d9a0ff');
        for (let i = 0; i < 3; i++) later(i * 0.07, () => FX.ring(fx, z.x, z.y, 5, z.r, '#e9c8ff', 0.34, 1.6));
        FX.shake(fx, 1.5 + z.r / 30);
        a.sqv = 10;
      } else if (ev.kind === 'snuff') {
        // L'Apagallums ofega el fanal: un cop sec al seu voltant
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#8fb4ff');
        FX.ring(fx, z.x, z.y, 4, z.r, '#cfe0ff', 0.3, 1.6);
        FX.shake(fx, 2.4);
      } else if (ev.kind === 'eclipse') {
        // Eclipsi: la sala sencera es fa negra un instant; a la claror dels fanals no passa res
        FX.zoneFlash(fx, ev.zones, '#020208');
        FX.ring(fx, ev.x, ev.y - 20, 8, 240, '#8fb4ff', 0.6, 2.2);
        FX.shake(fx, 4);
        a.sqv = 12;
      } else if (ev.kind === 'gloom') {
        FX.zoneFlash(fx, ev.zones, '#8fb4ff');
        FX.shake(fx, 2);
      } else if (ev.kind === 'shove') {
        // Empenta amb el mirall
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#c9d2f0');
        FX.sparks(fx, z.x + Math.cos(z.ang) * z.len * 0.6, z.y + Math.sin(z.ang) * z.len * 0.6, 7, '#e8eeff', 100, z.ang, 1.2);
        a.sqv = 9;
      } else if (ev.kind === 'beam') {
        FX.zoneFlash(fx, ev.zones, '#ff7a3c');
        FX.zoneFlash(fx, ev.zones.map((z) => ({ ...z, hw: z.hw * 0.4 })), '#fff3d6');
        FX.shake(fx, 2.4);
      } else if (ev.kind === 'lob') {
        const z = ev.zones[0];
        FX.streak(fx, ev.x, ev.y - 14, z.x, z.y, '#ff9a5c', 0.2);
        FX.zoneFlash(fx, ev.zones);
        FX.sparks(fx, z.x, z.y, 14, '#ffb070', 110);
        FX.ring(fx, z.x, z.y, 3, z.r, '#ff8a4a', 0.3, 1.6);
      } else if (ev.kind === 'slam') {
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones);
        FX.ring(fx, z.x, z.y, 6, z.r, '#ffb070', 0.3, 2.4);
        FX.dust(fx, z.x, z.y, 16, '#8f8b96', 70);
        FX.shake(fx, 4);
        a.sqv = 12;
      } else if (ev.kind === 'peal') {
        // Repic: una ona per cada zona, de dins cap enfora
        FX.zoneFlash(fx, ev.zones, PAL.ember);
        ev.zones.forEach((z, i) => later(i * 0.08, () => FX.ring(fx, z.x, z.y, (z.r0 || 4) * 0.8, z.r1 || z.r, '#ffcf8a', 0.34, 1.8)));
        FX.shake(fx, 4);
        a.sqv = 11;
      } else if (ev.kind === 'knell') {
        // Toc de morts: omple la sala
        FX.zoneFlash(fx, ev.zones, PAL.ember);
        for (let i = 0; i < 5; i++) later(i * 0.07, () => FX.ring(fx, ev.x, ev.y, 10, 90 + i * 55, '#ffcf8a', 0.5, 2.6 - i * 0.4));
        FX.shake(fx, 7);
        freeze = Math.max(freeze, 0.1);
        a.sqv = 14;
      } else if (ev.kind === 'rain') {
        // Pluja de brases: cada una cau del cel al seu cercle
        ev.zones.forEach((z, i) => {
          later(i * 0.04, () => {
            FX.streak(fx, z.x + 14, z.y - 120, z.x, z.y, '#ff9a5c', 0.16);
            FX.sparks(fx, z.x, z.y, 9, '#ffb070', 110);
            FX.ring(fx, z.x, z.y, 3, z.r, '#ff8a4a', 0.3, 1.6);
          });
        });
        FX.zoneFlash(fx, ev.zones, '#ff7a3c');
        FX.shake(fx, 3);
      } else if (ev.kind === 'shift') {
        FX.ring(fx, ev.x, ev.y, 30, 6, PAL.ember, 0.4, 1.6);
        a.sqv = 10;
      } else if (ev.kind === 'toll' || ev.kind === 'croak') {
        // Ona de so: anells que s'obren fins a la vora de la zona
        const z = ev.zones[0];
        const col = ev.kind === 'toll' ? '#ffcf8a' : '#c8f08a';
        FX.zoneFlash(fx, ev.zones, ev.kind === 'toll' ? PAL.ember : '#b7f26a');
        for (let i = 0; i < 3; i++) later(i * 0.07, () => FX.ring(fx, z.x, z.y, z.r0 * 0.6, z.r1, col, 0.34, 1.8 - i * 0.4));
        FX.shake(fx, ev.kind === 'toll' ? 4 : 2);
        a.sqv = 11;
      } else if (ev.kind === 'spores') {
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#b78ad0');
        FX.dust(fx, z.x, z.y - 4, 18, '#b9a2c8', 16 + z.r * 1.1);
        FX.ring(fx, z.x, z.y, 4, z.r, '#cdb4e0', 0.4, 1.4);
      } else if (ev.kind === 'roots' || ev.kind === 'rows') {
        FX.zoneFlash(fx, ev.zones, '#9db36a');
        for (const z of ev.zones) {
          for (let d = 16; d < z.len; d += 16) FX.dust(fx, z.x + Math.cos(z.ang) * d, z.y + Math.sin(z.ang) * d, 2, '#6f7a55', 22);
        }
        FX.shake(fx, 3);
      } else if (ev.kind === 'grab') {
        // Mandràgora: una arrel que surt de terra
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#c9b27a');
        FX.dust(fx, z.x, z.y, 10, '#7a6448', 46);
        FX.chips(fx, z.x, z.y - 2, 7, '#8a6a44', 90);
        FX.ring(fx, z.x, z.y, 3, z.r, '#e2cf9a', 0.26, 1.6);
        FX.shake(fx, 1.2);
      } else if (ev.kind === 'fork') {
        // L'Espantall clava la forca: tres carrers que s'obren de cop
        FX.zoneFlash(fx, ev.zones, '#ffb35a');
        ev.zones.forEach((z, i) =>
          later(i * 0.03, () => {
            const [x1, y1] = [z.x + Math.cos(z.ang) * z.len, z.y + Math.sin(z.ang) * z.len];
            FX.streak(fx, z.x, z.y, x1, y1, '#ffe2ae', 0.18);
            for (let d = 14; d < z.len; d += 20) FX.dust(fx, z.x + Math.cos(z.ang) * d, z.y + Math.sin(z.ang) * d, 2, '#8c7a62', 26);
          })
        );
        FX.shake(fx, 3);
        a.sqv = 10;
      } else if (ev.kind === 'crows') {
        // Els corbs es deixen caure, cadascun al seu cercle
        ev.zones.forEach((z, i) =>
          later(i * 0.05, () => {
            FX.streak(fx, z.x + (i % 2 ? 26 : -26), z.y - 96, z.x, z.y, '#15131c', 0.2);
            FX.streak(fx, z.x + (i % 2 ? 22 : -22), z.y - 92, z.x, z.y, '#4a4f63', 0.14);
            FX.dust(fx, z.x, z.y, 7, '#2a2833', 52);
            FX.chips(fx, z.x, z.y - 3, 5, '#1c1a24', 90);
            FX.ring(fx, z.x, z.y, 3, z.r, '#c9d2f0', 0.24, 1.4);
          })
        );
        FX.zoneFlash(fx, ev.zones, '#8a90a8');
        FX.shake(fx, 2.2);
      } else if (ev.kind === 'lash') {
        // Titella: gira com una baldufa, amb els fils tibats
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#ffb35a');
        FX.ring(fx, z.x, z.y, z.r * 0.4, z.r, '#ffe6b0', 0.24, 1.6);
        FX.sparks(fx, z.x, z.y, 7, '#ffe6b0', 90);
        a.sqv = 10;
      } else if (ev.kind === 'clapper') {
        // Cavaller de la campana: cop de batall
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#ffb070');
        for (let i = 0; i < 2; i++) later(i * 0.07, () => FX.ring(g.fx, z.x, z.y, 5, z.r, i ? '#ffe6b0' : '#ffcf8a', 0.3, 2.2 - i * 0.8));
        FX.dust(fx, z.x, z.y + 3, 12, '#8f8b96', 60);
        FX.shake(fx, 3);
        a.sqv = 11;
      } else if (ev.kind === 'gate') {
        // La barrera escombra el pont de banda a banda
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#e6ddcb');
        FX.zoneFlash(fx, [{ ...z, hw: z.hw * 0.35 }], '#d8443c');
        for (let x = 14; x < RW; x += 18) later((x / RW) * 0.12, () => FX.dust(g.fx, x, z.y + 3, 2, '#8f8b96', 34));
        FX.shake(fx, 2.6);
        a.sqv = 10;
      } else if (ev.kind === 'chunks') {
        // Trossos de pont que cauen a sobre
        ev.zones.forEach((z, i) =>
          later(i * 0.05, () => {
            FX.streak(g.fx, ev.x, ev.y - 26, z.x, z.y, '#c9c4d0', 0.2);
            FX.chips(g.fx, z.x, z.y - 3, 8, '#8b8a93', 120);
            FX.dust(g.fx, z.x, z.y, 8, '#8f8b96', 52);
            FX.ring(g.fx, z.x, z.y, 3, z.r, '#e6e1ea', 0.26, 1.6);
          })
        );
        FX.zoneFlash(fx, ev.zones, '#a9a6b2');
        FX.shake(fx, 4);
        a.sqv = 12;
      } else if (ev.kind === 'blaze') {
        // La Vetlladora: la flama s'obre en rotllana
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#ffb35a');
        FX.ring(fx, z.x, z.y, 5, z.r, '#ffe2ae', 0.32, 2);
        fx.rings[fx.rings.length - 1].light = true;
        FX.sparks(fx, z.x, z.y - 10, 14, '#ffc46a', 40 + z.r * 2.4);
        FX.shake(fx, 1.6);
        a.sqv = 9;
      } else if (ev.kind === 'sip' || ev.kind === 'hunt') {
        a.sqv = 8; // el que es veu ve amb `sip` i amb `stride`
      } else if (ev.kind === 'chain') {
        // L'argolla surt disparada
        for (const z of ev.zones) {
          if (z.spears) continue; // la reixa nova: vegeu `spring`
          const [x1, y1] = [z.x + Math.cos(z.ang) * z.len, z.y + Math.sin(z.ang) * z.len];
          FX.streak(fx, z.x, z.y, x1, y1, '#e8eeff', 0.2);
          for (let k = 12; k < z.len; k += 9) FX.sparks(fx, z.x + Math.cos(z.ang) * k, z.y + Math.sin(z.ang) * k, 1, '#cdd6ea', 40);
          if (z.stop) {
            // Ha topat amb una reixa
            FX.sparks(fx, x1, y1, 12, '#ffe6b0', 130, z.ang + Math.PI, 2.2);
            if (!g.told.chainStop) FX.num(fx, x1, y1 - 16, 'Aturada', PAL.steel, 6.5);
            g.told.chainStop = true;
          }
        }
        FX.zoneFlash(fx, ev.zones, '#cdd6ea');
        FX.shake(fx, 1.6);
        a.sqv = 9;
      } else if (ev.kind === 'thrash') {
        // El Grilló fa voltar la cadena amb tu a l'altre cap
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#cdd6ea');
        FX.ring(fx, z.x, z.y, z.r * 0.4, z.r, '#e8eeff', 0.26, 1.8);
        FX.sparks(fx, z.x, z.y, 9, '#ffe6b0', 110);
        FX.shake(fx, 2);
        a.sqv = 11;
      } else if (ev.kind === 'clout') {
        // El Carceller descarrega la clau
        const z = ev.zones[0];
        FX.zoneFlash(fx, ev.zones, '#ffc764');
        FX.ring(fx, z.x, z.y, 6, z.r, '#ffe6b0', 0.3, 2.6);
        FX.ring(fx, z.x, z.y, 3, z.r * 0.6, PAL.gold, 0.22, 1.6);
        FX.dust(fx, z.x, z.y + 3, 16, '#8f8b96', 76);
        FX.chips(fx, z.x, z.y, 9, '#8b8a93', 130);
        FX.shake(fx, 5);
        freeze = Math.max(freeze, 0.04);
        a.sqv = 14;
      } else if (ev.kind === 'cages') {
        // Gàbies que cauen del sostre
        for (const z of ev.zones) FX.streak(fx, z.x, z.y - 130, z.x, z.y - 8, '#cdd6ea', DROP);
        later(DROP, () => {
          for (const z of ev.zones) {
            FX.chips(g.fx, z.x, z.y - 3, 8, PAL.steel, 120);
            FX.dust(g.fx, z.x, z.y + 3, 9, '#8f8b96', 56);
            FX.ring(g.fx, z.x, z.y, 3, z.r, '#e6e1ea', 0.26, 1.6);
          }
          FX.shake(g.fx, 4);
        });
        FX.zoneFlash(fx, ev.zones, '#a9a6b2');
        a.sqv = 12;
      } else if (ev.kind === 'hop') {
        const z = ev.zones[0];
        later(0.16, () => {
          FX.zoneFlash(g.fx, ev.zones);
          FX.ring(g.fx, z.x, z.y, 6, ev.zones[1].r1, '#ffcf8a', 0.36, 2.4);
          FX.dust(g.fx, z.x, z.y, 18, '#8c7a62', 80);
          FX.chips(g.fx, z.x, z.y, 8, '#d8b25e', 120);
          FX.shake(g.fx, 4.5);
        });
      } else if (ev.kind === 'sow') {
        FX.chips(fx, ev.x, ev.y - 18, 12, '#d8b25e', 110);
        a.sqv = 11;
      } else if (ev.kind === 'seeds') {
        for (const z of ev.zones) {
          FX.streak(fx, ev.x, ev.y - 20, z.x, z.y, '#b7f26a', 0.22);
          FX.splat(fx, z.x, z.y, 7, 50, null, 6.3, '#4d6238');
          FX.ring(fx, z.x, z.y, 2, z.r, '#b7f26a', 0.3, 1.4);
        }
        FX.zoneFlash(fx, ev.zones, '#b7f26a');
      } else if (ev.kind === 'spikes') {
        FX.zoneFlash(fx, ev.zones);
        FX.sparks(fx, ev.x, ev.y - 4, 12, PAL.bone, 120);
        FX.ring(fx, ev.x, ev.y, 4, ev.zones[0].r, PAL.bone, 0.22, 1.4);
      } else if (ev.kind === 'spit') {
        for (const z of ev.zones) {
          const x1 = z.x + Math.cos(z.ang) * z.len;
          const y1 = z.y + Math.sin(z.ang) * z.len;
          FX.streak(fx, ev.x, ev.y - 8, x1, y1, '#f0d27a', 0.2);
          FX.splat(fx, x1, y1, 5, 46, z.ang + Math.PI, 2.4, '#5d6a3a');
        }
        FX.zoneFlash(fx, ev.zones, '#f0d27a');
      } else if (ev.kind === 'sting') {
        FX.zoneFlash(fx, ev.zones, ev.hit ? PAL.ember : '#7a3a34');
      } else if (ev.kind === 'mend') {
        FX.ring(fx, ev.x, ev.y, 6, 40, PAL.balm, 0.45, 1.6);
        FX.sparks(fx, ev.x, ev.y - 16, 8, PAL.balmHot, 60, -Math.PI / 2, 1.8);
        a.sqv = 8;
      } else if (ev.kind === 'summon') {
        FX.ring(fx, ev.x, ev.y, 30, 6, PAL.ember, 0.4, 1.6);
        FX.shake(fx, 2);
        a.sqv = 10;
      } else {
        FX.zoneFlash(fx, ev.zones);
      }
      break;
    }
    case 'prick':
      FX.sparks(fx, ev.x, ev.y, 10, ev.what === 'drusa' ? '#ff9be4' : PAL.bone, 130);
      FX.num(fx, ev.x, ev.y - 14, 'Punxes!', '#ff8a6a', 7);
      break;
    case 'light':
      // Un fanal que s'encén: la claror s'obre fins on arribarà
      FX.ring(fx, ev.x, ev.y, 4, LIGHT, '#ffd08a', 0.4, 1.8);
      FX.sparks(fx, ev.x, ev.y - 17, 9, '#fff4cf', 90, -Math.PI / 2, 1.4);
      if (!g.told.light) FX.num(fx, ev.x, ev.y - 30, 'Encès!', '#ffd08a', 7);
      g.told.light = true;
      break;
    case 'snuff':
    case 'dim':
      FX.sparks(fx, ev.x, ev.y - 17, 6, '#8d8aa6', 50, -Math.PI / 2, 0.9);
      FX.ring(fx, ev.x, ev.y, LIGHT * 0.5, LIGHT, '#8d8aa6', 0.35, 1.1);
      break;
    case 'glance': {
      // De cara al mirall: el cop hi rellisca
      FX.sparks(fx, ev.x, ev.y, 9, '#e8eeff', 140, Math.atan2(ev.ny, ev.nx), 1.6);
      FX.ring(fx, ev.x, ev.y, 2, 11, '#c9d2f0', 0.2, 1.2);
      const by = s.enemies.find((o) => o.id === ev.id);
      if (!g.told.glance) FX.num(fx, ev.x, ev.y - 15, by && ENEMIES[by.type].jail ? 'Ferro!' : 'Mirall!', '#c9d2f0', 7);
      g.told.glance = true;
      break;
    }
    case 'fissure': {
      // Un cop per darrere: el mirall del cap s'esquerda
      const e = s.enemies.find((o) => o.id === ev.id);
      const r = e ? e.r : 12;
      animOf(v, ev.id).flash = 1;
      animOf(v, ev.id).sqv = -9;
      FX.sparks(fx, ev.x, ev.y - r * 0.6, 16, '#ff9be4', 150);
      FX.ring(fx, ev.x, ev.y, r, r + 26, '#e9c8ff', 0.3, 1.8);
      FX.num(fx, ev.x, ev.y - r - 20, 'Esquerdat!', '#ffb7ec', 8.5);
      FX.shake(fx, 3);
      break;
    }
    case 'leap': {
      // El reflex salta a l'altra banda: es desfà on era i apareix al punt mirall
      const e = s.enemies.find((o) => o.id === ev.id);
      const d = e ? ENEMIES[e.type] : null;
      if (d) FX.ghost(fx, d.sprite, ev.x0, ev.y0 + d.r * 0.5, { flip: e.face < 0, scale: escala(d) });
      FX.streak(fx, ev.x0, ev.y0 - 3, ev.x1, ev.y1 - 3, '#ff9be4', 0.14);
      FX.ring(fx, ev.x1, ev.y1, 12, 3, '#ff9be4', 0.22, 1.4);
      FX.sparks(fx, ev.x1, ev.y1 - 3, 7, '#ffd3f4', 80);
      animOf(v, ev.id).pop = 0.25;
      break;
    }
    case 'scald':
      // El cap està roent: el cop ha entrat, però crema
      FX.sparks(fx, ev.x, ev.y, 12, '#ffb070', 130);
      FX.num(fx, ev.x, ev.y - 14, 'Crema!', '#ff9a5c', 7);
      break;
    case 'phase': {
      // El cap canvia de fase: s'atura tot un instant i surt el nom nou
      const d = ENEMIES[ev.type];
      animOf(v, ev.id).flash = 1;
      animOf(v, ev.id).sqv = 16;
      FX.ring(fx, ev.x, ev.y, d.r, d.r + 70, '#ffcf8a', 0.5, 2.6);
      later(0.1, () => FX.ring(fx, ev.x, ev.y, d.r, d.r + 110, PAL.ember, 0.6, 1.8));
      FX.sparks(fx, ev.x, ev.y - d.r, 26, PAL.emberHot, 170);
      FX.splat(fx, ev.x, ev.y, 16, 130, null, TAU, INK, 0.5);
      FX.shake(fx, 7);
      freeze = Math.max(freeze, 0.22);
      g.banner = { text: d.phase2.name, sub: 'Segona fase', t: 0, dur: 2, color: '#ff8a6a' };
      g.told.ward = false;
      break;
    }
    case 'ward': {
      // Mentre canvia de fase, els cops no li fan res
      const e = s.enemies.find((o) => o.id === ev.id);
      const r = e ? e.r : 10;
      FX.ring(fx, ev.x, ev.y, r * 0.8, r * 1.8, PAL.steel, 0.22, 1.5);
      FX.sparks(fx, ev.x + ev.nx * r, ev.y + ev.ny * r, 6, PAL.steel, 110);
      if (!g.told.ward) FX.num(fx, ev.x, ev.y - r - 17, 'Protegit', PAL.steel, 6.5);
      g.told.ward = true;
      break;
    }
    case 'break': {
      // Li han trencat el toc de morts: queda atordida
      const e = s.enemies.find((o) => o.id === ev.id);
      const r = e ? e.r : 10;
      animOf(v, ev.id).flash = 1;
      animOf(v, ev.id).sqv = -14;
      FX.ring(fx, ev.x, ev.y, r, r + 46, PAL.gold, 0.4, 2.4);
      FX.sparks(fx, ev.x, ev.y - r, 22, PAL.gold, 160);
      FX.num(fx, Math.max(30, Math.min(RW - 30, ev.x)), ev.y - r - (ev.why === 'gate' ? 43 : 22), { steam: 'Refredat!', gulp: 'Ennuegada!', both: 'Atordits!', head: 'Sense cap!', hang: 'A la vora!', gate: 'Clavat!', break: 'Trencat!' }[ev.why || 'break'], PAL.gold, 10);
      FX.shake(fx, 5);
      freeze = Math.max(freeze, 0.14);
      break;
    }
    case 'trap':
      if (ev.kind === 'punxes') {
        FX.trap(fx, ev.x, ev.y);
        FX.dust(fx, ev.x, ev.y, 4, '#8f8b96', 20);
      }
      break;
    case 'weight': {
      // Contrapès avall: diu quants en queden
      animOf(v, ev.id).sqv = 10;
      FX.ring(fx, ev.x, ev.y - 3, 5, 20, '#ffd890', 0.3, 1.6);
      FX.sparks(fx, ev.x, ev.y - 6, 9, '#ffd890', 110);
      FX.num(fx, ev.x, ev.y - 20, ev.left ? T('En falta {n}', { n: ev.left }) : 'Aturat!', '#ffd890', 7);
      FX.shake(fx, 1.6);
      break;
    }
    case 'wheel':
      FX.ring(fx, ev.x, ev.y, 6, ev.r, '#ffd890', 0.24, 1);
      break;
    case 'heat':
      // El foc de la Vetlla: l'heroi en surt encès
      FX.ring(fx, ev.x, ev.y, 3, 22, '#ffb35a', 0.35, 1.8);
      FX.sparks(fx, ev.x, ev.y, 12, '#ffd08a', 120);
      if (!g.told.heat) FX.num(fx, ev.x, ev.y - 20, 'Escalfat!', '#ffb35a', 7);
      g.told.heat = true;
      break;
    case 'stuck':
      // Enganxat a la teranyina: s'esquinça i l'heroi queda clavat al mig
      FX.ring(fx, ev.x, ev.y, 4, ev.r + 8, '#dee6f2', 0.35, 1.6);
      FX.chips(fx, ev.x, ev.y, 9, '#dee6f2', 60);
      FX.num(fx, ev.x, ev.y - 18, 'Enganxat!', '#dee6f2', 7);
      break;
    case 'rubble':
      if (ev.type === 'gabia') {
        // Cau del sostre: la pols i les espurnes, quan toca a terra (vegeu el cop `cages`)
        animOf(v, ev.id).drop = DROP;
        break;
      }
      // Un tros de volta que cau
      FX.dust(fx, ev.x, ev.y, 10, '#8f8b96', 46);
      FX.chips(fx, ev.x, ev.y, 7, '#8f8b96', 90);
      FX.shake(fx, 3);
      break;
    case 'steam':
      // L'aigua refreda el Forjador: tot el bassal se'n va en vapor
      FX.dust(fx, ev.x, ev.y, 22, '#d6e6ea', 80);
      FX.ring(fx, ev.x, ev.y, 8, ev.r + 14, '#bfe6ee', 0.5, 2.4);
      break;
    case 'douse':
      FX.dust(fx, ev.x, ev.y - 3, 9, '#8f8790', 34);
      break;
    case 'gulp':
      FX.splat(fx, ev.x, ev.y, 9, 60, null, 6.3, '#4d6238');
      break;
    case 'bump': {
      animOf(v, ev.id).sqv = 12;
      FX.ring(fx, ev.x, ev.y - 3, 5, 17, '#b7f26a', 0.26, 1.6);
      FX.sparks(fx, ev.x + ev.nx * 6, ev.y + ev.ny * 6, 8, '#d7efa0', 110, Math.atan2(ev.ny, ev.nx), 2.2);
      FX.shake(fx, 1.4);
      break;
    }
    case 'dash': {
      // Amb `via`, l'envestida rebota a la paret: dos trams seguits
      g.dashed = ev;
      const legs = ev.via ? [[ev.x0, ev.y0, ev.via[0], ev.via[1]], [ev.via[0], ev.via[1], ev.x1, ev.y1]] : [[ev.x0, ev.y0, ev.x1, ev.y1]];
      legs.forEach(([x0, y0, x1, y1], i) => {
        const go = () => {
          tween(v, ev.id, x0, y0, x1, y1, i < legs.length - 1 ? 0.19 : 0.17, 0);
          const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12);
          for (let k = 0; k <= n; k++) FX.dust(fx, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, 2, '#8f8b96', 18);
          FX.shake(fx, 1.6);
          if (i) FX.sparks(fx, x0, y0, 10, PAL.bone, 120);
        };
        if (i) later(0.17 * i, go);
        else go();
      });
      break;
    }
    case 'hop':
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.26, 34);
      FX.dust(fx, ev.x0, ev.y0 + 4, 9, '#8c7a62', 40);
      break;
    case 'clonk': {
      // El Porquet s'ha estampat i l'olla li ha caigut als ulls
      const [px, py] = [ev.x + Math.cos(ev.ang) * 8, ev.y + Math.sin(ev.ang) * 8 - 4];
      later(0.17, () => {
        FX.sparks(g.fx, px, py, 12, '#ffe2ae', 130, ev.ang + Math.PI, 2.4);
        FX.ring(g.fx, px, py, 3, 18, '#ffe2ae', 0.24, 1.5);
        FX.shake(g.fx, 2.4);
        animOf(v, ev.id).sqv = -12;
        if (!g.told.clonk) FX.num(g.fx, ev.x, ev.y - 24, 'Encegat!', '#ffd890', 7);
        g.told.clonk = true;
      });
      break;
    }
    case 'count':
      // Ha sentit un rebot
      FX.ring(fx, ev.x, ev.y - 10, 16, 6, ev.left ? '#d7e8a0' : ACC.warn.hot, 0.22, 1.1);
      animOf(v, ev.id).sqv = 4 + (3 - ev.left) * 2;
      break;
    case 'shriek': {
      FX.zoneFlash(fx, [{ shape: 'circle', x: ev.x, y: ev.y, r: ev.r }], '#e8f0a8');
      for (let i = 0; i < 4; i++) later(i * 0.06, () => FX.ring(g.fx, ev.x, ev.y - 6, 5, ev.r * (1 + i * 0.45), i % 2 ? '#d7e8a0' : '#fff6d0', 0.42, 2.2 - i * 0.4));
      FX.ring(fx, ev.hx, ev.hy, 14, 3, '#fff6d0', 0.26, 1.6);
      FX.dust(fx, ev.hx, ev.hy, 6, '#8f8b96', 30);
      FX.shake(fx, 6);
      freeze = Math.max(freeze, 0.12);
      animOf(v, ev.id).sqv = 14;
      if (!g.told.shriek) FX.num(fx, ev.x, ev.y - 30, 'Massa soroll!', '#fff6d0', 8);
      g.told.shriek = true;
      break;
    }
    // ---------- El Pont ----------
    case 'tug': {
      // Un rebot ha estirat els fils: la Titella fa un salt fins a l'altra marca
      const e = s.enemies.find((o) => o.id === ev.id);
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.2, 22);
      for (const d of [-3.4, 0, 3.4]) FX.streak(fx, ev.x0 + d, ev.y0 - 12, ev.x1 + d, ev.y1 - 14, '#ffe6b0', 0.2);
      FX.dust(fx, ev.x0, ev.y0 + 4, 4, '#8f8b96', 24);
      if (e) FX.ring(fx, ev.x1, ev.y1 + e.r * 0.45, 9, 3, '#ffd98a', 0.24, 1.1);
      break;
    }
    case 'bell':
      // La campana del Cavaller: les ones van fins a tots els altres
      punch(v, ev.id, 1.4);
      for (let i = 0; i < 4; i++) later(i * 0.06, () => FX.ring(g.fx, ev.x, ev.y - 12, 8, 46 + i * 42, '#ffcf8a', 0.42, 2 - i * 0.35));
      FX.num(fx, ev.x, ev.y - 34, 'Dong!', '#ffcf8a', 9);
      FX.shake(fx, 2.2);
      for (const e of s.enemies) if (e.alive && e.id !== ev.id) animOf(v, e.id).sqv = 5;
      break;
    case 'breach':
    case 'hole': {
      // El Troll rebenta un tros de barana o fa un forat a terra: cau quan ell hi arriba
      const wall = ev.t === 'breach';
      const [x, y] = [ev.x, ev.y];
      later(wall ? 0.17 : 0.05, () => {
        if (g.s !== s) return;
        if (wall) addGap(v, { side: ev.side, y0: ev.y0, y1: ev.y1 });
        else addPit(v, { x: ev.x, y: ev.y, rx: ev.rx, ry: ev.ry, seed: ev.seed });
        for (let k = 0; k < 5; k++) {
          const at = wall ? [x, ev.y0 + ((k + 0.5) / 5) * (ev.y1 - ev.y0)] : [x + (k - 2) * 5, y];
          FX.dust(g.fx, at[0], at[1], 4, '#8f8b96', 46);
          FX.chips(g.fx, at[0], at[1], 4, k % 2 ? '#8b8a93' : '#6c6b75', 120);
        }
        FX.shake(g.fx, wall ? 6 : 4);
        freeze = Math.max(freeze, 0.06);
      });
      break;
    }
    // ---------- La Presó ----------
    case 'gates':
      // Les reixes s'intercanvien: les que pugen fan pols i trontollen; les que baixen, només pols
      for (const p of s.props) {
        if (!p.alive || !PROPS[p.type].gate || p.held) continue;
        const up = ev.up.includes(p.id);
        const flat = p.hw > p.hh;
        for (const q of [-0.8, -0.27, 0.27, 0.8]) FX.dust(fx, p.x + (flat ? q * p.hw : 0), p.y + (flat ? 2 : q * p.hh), up ? 2 : 1, '#8f8b96', up ? 28 : 16);
        if (up) animOf(v, p.id).sqv = 8;
      }
      if (ev.up.length) FX.shake(fx, 1.1);
      break;
    case 'snap':
      // La reixa puja amb algú a sobre: l'aparta d'una empenta o, si és un cap, el deixa clavat
      if (ev.x0 !== ev.x1 || ev.y0 !== ev.y1) tween(v, ev.who, ev.x0, ev.y0, ev.x1, ev.y1, 0.2, ev.boss ? 1.5 : 7);
      if (!ev.bad) break;
      FX.sparks(fx, ev.x0, ev.y0, ev.boss ? 26 : 12, '#ffe6b0', ev.boss ? 170 : 120, -Math.PI / 2, 2.4);
      FX.ring(fx, ev.x0, ev.y0, 3, ev.boss ? 26 : 15, PAL.steel, 0.26, 1.7);
      if (ev.boss) FX.chips(fx, ev.x0, ev.y0, 12, PAL.steel, 130);
      break;
    case 'spring': {
      // Una reixa nova que surt de terra
      animOf(v, ev.id).up = 0;
      const [hw, hh] = PROPS[ev.type].box;
      for (const q of [-0.8, -0.4, 0, 0.4, 0.8]) {
        const [x, y] = hw > hh ? [ev.x + q * hw, ev.y] : [ev.x, ev.y + q * hh];
        FX.dust(fx, x, y, 3, '#8f8b96', 44);
        FX.chips(fx, x, y, 3, '#6c6b75', 110);
      }
      FX.shake(fx, 3);
      break;
    }
    case 'chain':
      FX.ring(fx, ev.x, ev.y + 3, 15, 4, '#cdd6ea', 0.24, 1.8);
      FX.sparks(fx, ev.x, ev.y + 2, 11, '#e8eeff', 110);
      FX.num(fx, ev.x, ev.y - 26, 'Encadenat!', '#cdd6ea', 7.5);
      FX.shake(fx, 1.8);
      break;
    case 'unchain':
      FX.chips(fx, ev.x, ev.y + 2, 7, PAL.steel, 90);
      FX.ring(fx, ev.x, ev.y + 2, 4, 12, '#cdd6ea', 0.22, 1.2);
      break;
    case 'haul': {
      // La cadena l'arrossega
      tween(v, 0, ev.x0, ev.y0, ev.x1, ev.y1, 0.26, 1.5);
      const n = Math.ceil(Math.hypot(ev.x1 - ev.x0, ev.y1 - ev.y0) / 9);
      for (let k = 0; k <= n; k++) FX.dust(fx, ev.x0 + ((ev.x1 - ev.x0) * k) / n, ev.y0 + 4 + ((ev.y1 - ev.y0) * k) / n, 2, '#8f8b96', 20);
      break;
    }
    case 'stride': {
      // El Carceller corre cap a on ets
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.34, 3);
      const n = Math.ceil(Math.hypot(ev.x1 - ev.x0, ev.y1 - ev.y0) / 16);
      for (let k = 0; k <= n; k++) later((k / n) * 0.3, () => FX.dust(g.fx, ev.x0 + ((ev.x1 - ev.x0) * k) / n + (k % 2 ? 5 : -5), ev.y0 + 6 + ((ev.y1 - ev.y0) * k) / n, 3, '#8f8b96', 26));
      later(0.3, () => {
        FX.shake(g.fx, 2);
        if (ev.rail) FX.sparks(g.fx, ev.x1, ev.y1 + 4, 9, '#ffe6b0', 80, -Math.PI / 2, 2.6);
      });
      break;
    }
    case 'sip': {
      // La Vetlladora pren vida a un company
      for (let k = 0; k < 4; k++) later(k * 0.05, () => FX.streak(g.fx, ev.x0 + (k - 1.5) * 3, ev.y0 - 6, ev.x1, ev.y1 - 14, '#ffcf8a', 0.22));
      punch(v, ev.from, 0.6);
      FX.num(fx, ev.x0, ev.y0 - 18, `−${ev.n}`, PAL.pale, 6.5);
      later(0.2, () => {
        FX.ring(g.fx, ev.x1, ev.y1 - 8, 13, 4, '#ffcf8a', 0.24, 1.4);
        FX.num(g.fx, ev.x1, ev.y1 - 28, `+${ev.n}`, '#ffcf8a', 6.5);
      });
      break;
    }
    case 'toll':
      // Ha travessat la corda: el Troll cobra
      if (ev.n) {
        FX.num(fx, ev.x, ev.y - 12, `−${ev.n}`, PAL.gold, 9);
        FX.chips(fx, ev.x, ev.y - 4, ev.n * 2, '#f2c14e', 90);
        FX.ring(fx, ev.x, ev.y, 3, 14, PAL.gold, 0.26, 1.4);
        if (!g.told.toll) FX.num(fx, ev.x, ev.y - 24, 'Peatge', PAL.pale, 6.5);
        g.told.toll = true;
      } else FX.num(fx, ev.x, ev.y - 24, 'Sense monedes!', '#ff8a6a', 7);
      break;
    case 'refund':
      // Vençut, torna tot el que havia cobrat
      drop(ev.x, ev.y - 8, ev.n);
      FX.num(fx, Math.max(40, Math.min(RW - 40, ev.x)), ev.y - 44, 'Et torna el peatge', PAL.gold, 7.5);
      break;
    case 'sprout':
      animOf(v, ev.id).sqv = -11;
      FX.dust(fx, ev.x, ev.y + 3, 8, '#7a6448', 40);
      FX.chips(fx, ev.x, ev.y, 5, '#8fa35a', 70);
      FX.ring(fx, ev.x, ev.y, 3, 14, '#ffb35a', 0.28, 1.4);
      break;
    case 'hazard':
      if (ev.kind === 'aigua') {
        FX.splat(fx, ev.x, ev.y, 14, 90, null, 6.3, '#3f8aa3');
        FX.ring(fx, ev.x, ev.y, 6, ev.r, '#a9e6ee', 0.35, 2);
      }
      if (ev.kind === 'bassal') FX.splat(fx, ev.x, ev.y, 7, 40, null, 6.3, '#4d6238');
      if (ev.kind === 'cera') FX.splat(fx, ev.x, ev.y, 5, 34, null, 6.3, '#e6d9b8');
      break;
    case 'mend':
      animOf(v, ev.id).sqv = 7;
      FX.sparks(fx, ev.x, ev.y - 6, 7, PAL.balm, 55, -Math.PI / 2, 1.5);
      FX.num(fx, ev.x, ev.y - 15, `+${ev.n}`, PAL.balm, 6);
      break;
    case 'burn':
      FX.sparks(fx, ev.x, ev.y, 10, ev.kind === 'punxes' ? PAL.bone : '#ffb070', 90);
      break;
    case 'hurt':
      animOf(v, 0).flash = 1;
      animOf(v, 0).mal = 0.5;
      animOf(v, 0).sqv = -8;
      FX.sparks(fx, ev.x, ev.y - 4, 12, PAL.ember, 120);
      FX.ring(fx, ev.x, ev.y, 4, 20, PAL.ember, 0.3, 1.8);
      FX.burst(fx, ev.x, ev.y - 4, 9, '#ff9a7a', Math.random() * TAU, 0.16);
      FX.shake(fx, 3.6);
      FX.kick(fx, 0, 1, 1.6);
      g.hurtT = 0.5;
      freeze = Math.max(freeze, 0.09);
      stung(ev.src);
      break;
    case 'heroFall':
      FX.ghost(fx, lookOf(h).ball, ev.x, ev.y + 6, { kind: 'fall', tx: ev.px, ty: ev.py, scale: COSA });
      g.hideHero = true;
      later(0.5, () => {
        if (g.exiting) return;
        g.hideHero = false;
        FX.ring(g.fx, g.s.hero.x, g.s.hero.y, 3, 16, PAL.spirit, 0.3, 1.2);
      });
      fx.trail.length = 0;
      break;
    case 'move':
      tween(v, ev.id, ev.x0, ev.y0, ev.x1, ev.y1, 0.3, ev.fly ? 1.5 : 5);
      FX.dust(fx, ev.x0, ev.y0 + 3, 3, '#8f8b96', 14);
      break;
    case 'spawn': {
      animOf(v, ev.id).pop = 0.25;
      const born = run && g.s.enemies.find((e) => e.id === ev.id);
      if (born) RUN.note(run, born.type);
      break;
    }
    case 'use': {
      animOf(v, ev.id).sqv = 9;
      if (ev.kind === 'cofre') {
        brake(s);
        const gold = 8 + Math.floor(RUN.rrand(run) * 7) + run.zone * 4;
        run.gold += gold;
        run.earned += gold;
        drop(ev.x, ev.y - 8, gold);
        FX.sparks(fx, ev.x, ev.y - 8, 24, PAL.gold, 140);
        FX.ring(fx, ev.x, ev.y - 4, 5, 30, PAL.gold, 0.45, 2);
        fx.rings[fx.rings.length - 1].light = true;
        FX.shake(fx, 2.5);
        busy++;
        later(0.8, () => {
          busy--;
          choose(0.4, 'Tresor');
        });
      } else if (ev.kind === 'font') {
        brake(s);
        FX.ring(fx, ev.x, ev.y - 6, 5, 36, PAL.spirit, 0.5, 2);
        fx.rings[fx.rings.length - 1].light = true;
        FX.sparks(fx, ev.x, ev.y - 10, 22, PAL.spiritHot, 120);
      } else if (ev.kind === 'altar') {
        brake(s);
        if (!blocked()) {
          busy++;
          later(0.32, () => {
            busy--;
            openAltar(ev.id);
          });
        }
      } else if (ev.kind === 'botiga') {
        brake(s);
        if (!blocked()) {
          busy++;
          later(0.32, () => {
            busy--;
            openShop();
          });
        }
      } else if (ev.kind === 'trobada') {
        brake(s);
        if (!blocked()) {
          busy++;
          later(0.32, () => {
            busy--;
            openDeal(ev.id);
          });
        }
      }
      break;
    }
    case 'full':
      FX.num(fx, ev.x, ev.y - 22, 'Ja tens tots els cors', PAL.pale, 5.5);
      break;
    case 'exit':
      g.hideHero = true;
      g.aim = null;
      drag = null;
      fx.trail.length = 0;
      FX.ring(fx, ev.x, 2, 3, 16, v.theme.accent, 0.3, 1.6);
      FX.sparks(fx, ev.x, 2, 10, v.theme.accent, 80, Math.PI / 2, 2);
      g.exiting = { kind: ev.kind, t: 0 };
      g.iris = { x: ev.x, y: 0 };
      // Abans de baixar a una zona nova s'ofereix un pacte
      if (g.mode === 'run' && ev.kind === 'next') {
        busy++;
        later(0.2, () => {
          busy--;
          openPact();
        });
      }
      ses.doors++;
      break;
    case 'clear': {
      slowmo = 0.35;
      if (onVigil()) run.hours = RUN.hourOf(run);
      if (g.room.kind === 'cap') A.music(g.room.zone.theme, false);
      // L'arma de l'Eriçó gasta un ús i, si era l'últim, es trenca
      const worn = RUN.wearArma(run, g.room.kind);
      if (worn) {
        applyMods(s, RUN.modsOf(run));
        later(0.5, () => {
          A.play('smash', {}, 0.05);
          FX.num(g.fx, h.x, h.y - 24, 'L’arma s’ha trencat', PAL.pale, 6);
          FX.sparks(g.fx, h.x, h.y - 6, 14, PAL.steel, 120);
        });
      }
      if (g.room.last) {
        g.banner = { text: 'Has vençut', t: 0, dur: 2, color: PAL.gold };
        busy++;
        later(1.9, () => {
          busy--;
          finish(true);
        });
        break;
      }
      g.banner = { text: onVigil() ? 'Una hora menys' : 'Sala neta', t: 0, dur: 0.95, color: PAL.spiritHot };
      // Sala de repte: el premi és millor si s'ha complert la condició
      let won = true;
      if (g.challenge) {
        won = !g.challenge.lost && RUN.challengeDone(g.challenge, { turns: s.turn, hurt: s.stats.hurt });
        g.challenge.done = won;
        g.banner = won ? { text: 'Repte superat', t: 0, dur: 1.3, color: PAL.gold } : { text: 'Sala neta', sub: 'El repte s’ha perdut', t: 0, dur: 1.5, color: PAL.pale };
      }
      const rw = RUN.rewardOf(run, s.kind, won);
      if (rw) {
        if (rw.granats) {
          mesGranats(rw.granats, h.x + 8, h.y - 12);
        }
        if (rw.gold) {
          s.gold += rw.gold;
          g.goldPop = 1;
        }
        if (rw.pact) {
          run.pacts = (run.pacts || 0) + 1;
          FX.num(fx, h.x, h.y - 24, 'Pacte complert', '#c79bff', 6.5);
        }
        if (rw.heal) heal(s, rw.heal);
        busy++;
        later(0.8, () => {
          busy--;
          choose(rw.luck, s.kind === 'cap' ? 'Botí del guardià' : s.kind === 'repte' && won ? 'Premi del repte' : s.kind === 'maleida' ? 'Botí maleït' : 'Tria una relíquia', { curse: rw.curse });
        });
      }
      break;
    }
    case 'dead':
      if (run.revives > 0) {
        // Segon alè: s'aixeca un cop per partida
        run.revives--;
        g.banner = { text: 'Segon alè', sub: 'Tornes a aixecar-te', t: 0, dur: 1.9, color: PAL.spiritHot };
        busy++;
        later(1.1, () => {
          busy--;
          SIM.revive(g.s, RUN.RULES.reviveHp);
        });
        break;
      }
      g.banner = { text: 'Has caigut', t: 0, dur: 1.7, color: '#ff8a6a' };
      // L'heroi s'esvaeix i deixa una taca de tinta
      later(0.5, () => {
        const hero = g.s.hero;
        FX.ghost(g.fx, lookOf(hero).sprite, hero.x, hero.y + hero.r * 0.5, { flip: hero.face < 0, scale: SPR });
        FX.splat(g.fx, hero.x, hero.y, 18, 110);
        FX.ring(g.fx, hero.x, hero.y, 4, 26, PAL.spirit, 0.4, 1.6);
        stain(v, hero.x, hero.y + 2);
        g.hideHero = true;
      });
      busy++;
      later(1.6, () => {
        busy--;
        finish(false);
      });
      break;
    default:
  }
}

// ---------- Tacte ----------

// ---------- Entrada d'un cap ----------
// El moment que ja és del tot a la sala: cada un ho fa notar a la seva manera
function land() {
  g.intro.done = true;
  const boss = g.s.enemies.find((o) => o.boss);
  if (!boss) return;
  for (const e of g.s.enemies) if (e.boss || ENEMIES[e.type].link === boss.type) thud(e, ENEMIES[boss.type].entry);
}
function thud(e, how) {
  const fx = g.fx;
  const a = animOf(v, e.id);
  if (how === 'cau' || how === 'brota') {
    a.sqv = 15;
    FX.dust(fx, e.x, e.y + e.r * 0.5, 16, '#8f8b96', 70);
    FX.chips(fx, e.x, e.y, 10, how === 'cau' ? '#8f8b96' : '#6b5a43', 120);
    FX.ring(fx, e.x, e.y, e.r, e.r + 60, PAL.bone, 0.45, 2);
    FX.shake(fx, 7);
    A.play('quake');
    A.buzz([30, 20, 60]);
  } else if (how === 'foc') {
    FX.sparks(fx, e.x, e.y - 8, 30, PAL.emberHot, 170);
    FX.ring(fx, e.x, e.y, e.r, e.r + 60, PAL.ember, 0.45, 2.4);
    FX.shake(fx, 5);
    A.play('boom');
    A.buzz(50);
  } else if (how === 'vidre') {
    FX.chips(fx, e.x, e.y - 10, 18, '#d9c8ff', 150);
    FX.ring(fx, e.x, e.y, e.r, e.r + 60, '#d9a0ff', 0.45, 2);
    A.play('smash');
    A.buzz(30);
  } else A.play('toll');
}
// Salta el que queda de l'entrada
function arrive() {
  if (!g.intro.done) land();
  g.intro = null;
}

const canAim = (s) => !g.intro && (s.phase === 'aim' || s.phase === 'clear') && !g.hideHero && !blocked();

function setAim(x, y) {
  const dx = x - drag.x0;
  const dy = y - drag.y0;
  const len = Math.hypot(dx, dy);
  const dead = 12;
  if (len >= dead) drag.moved = true;
  if (len < dead) {
    g.aim = null;
    return;
  }
  const max = Math.min(v.W * 0.36, 150);
  const raw = Math.min(1, (len - dead) / max);
  const power = P.minPower + (1 - P.minPower) * raw;
  aimAt(Math.atan2(-dy, -dx), power);
  if (Math.abs(dx) > 2) g.s.hero.face = dx < 0 ? 1 : -1;
}

function aimAt(ang, power) {
  const s = g.s;
  // Amb la sala neta la línia és més llarga: ajuda a encertar la porta
  g.aim = { ang, power, pv: s.cleared ? preview(s, ang, power, 300, 3) : preview(s, ang, power) };
}

cv.addEventListener('pointerdown', (e) => {
  if (g.mode === 'eixam') return EIXAM.dit(e, cv.getBoundingClientRect());
  // A l'inici, tocar l'heroi obre la llista d'herois i tocar el cofre, els cofres
  if (g.mode === 'camp') {
    if (blocked()) return;
    const rect = cv.getBoundingClientRect();
    const hit = hitHome(v, ((e.clientX - rect.left) * cv.width) / rect.width, ((e.clientY - rect.top) * cv.height) / rect.height, g.home.chest);
    if (!hit) return;
    A.play('tab');
    if (hit === 'heroi') UI.hubOpen('herois');
    else UI.hubOpen('botiga', 'cofres');
    return;
  }
  e.preventDefault();
  const s = g.s;
  if (!s) return;
  const rect = cv.getBoundingClientRect();
  const px = (e.clientX - rect.left) * v.dpr;
  const py = (e.clientY - rect.top) * v.dpr;
  if (s.phase === 'flight') {
    // Tocar en ple vol fa servir l'habilitat de l'heroi
    if (!g.leaving) skill(s, ...toWorld(v, e.clientX - rect.left, e.clientY - rect.top));
    return;
  }
  // Tocar la pantalla mentre entra un cap la salta
  if (g.intro && !g.leaving) arrive();
  if (!canAim(s)) return;
  // Tocar la filera de relíquies n'obre la llista
  const box = v.relicBox;
  if (box && px >= box[0] && px <= box[2] && py >= box[1] && py <= box[3]) {
    UI.relicList({ relics: run.relics, arma: run.arma });
    return;
  }
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) { /* no passa res */ }
  drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, door: s.phase === 'clear' ? doorAt(s, ...toWorld(v, e.clientX - rect.left, e.clientY - rect.top)) : null };
});
cv.addEventListener('pointermove', (e) => {
  if (g.mode === 'eixam') return EIXAM.dit(e, cv.getBoundingClientRect());
  if (!drag || e.pointerId !== drag.id) return;
  if (!canAim(g.s)) {
    drag = null;
    g.aim = null;
    return;
  }
  setAim(e.clientX, e.clientY);
});
// Amb la sala neta, tocar una porta o un objecte hi fa anar l'heroi, sense haver d'encertar-la
function tapGo(e) {
  const s = g.s;
  if (s.phase !== 'clear') return;
  const rect = cv.getBoundingClientRect();
  const [x, y] = toWorld(v, e.clientX - rect.left, e.clientY - rect.top);
  const p = s.props.find((o) => o.alive && PROPS[o.type].use && !o.used && Math.hypot(x - o.x, y - o.y + 6) < o.r + 12);
  const d = doorAt(s, x, y);
  if (p || d) SIM.goTo(s, p ? { prop: p.id } : { door: d.id });
}
// La porta que hi ha sota el dit
const doorAt = (s, x, y) => (y < 26 && s.doors.find((o) => Math.abs(x - o.x) < o.w / 2 + 12)) || null;
const release = (e) => {
  if (g.mode === 'eixam') return EIXAM.dit(e, cv.getBoundingClientRect());
  if (!drag || e.pointerId !== drag.id) return;
  if (e.type === 'pointerup' && canAim(g.s)) {
    if (g.aim) launch(g.s, g.aim.ang, g.aim.power);
    else if (!drag.moved) tapGo(e);
  }
  drag = null;
  g.aim = null;
};
cv.addEventListener('pointerup', release);
cv.addEventListener('pointercancel', release);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- Bucle ----------

function hintOf(s) {
  // Apuntant a una porta, es diu què hi ha darrere
  if (g.aim && g.mode === 'run' && s.phase === 'clear' && !blocked()) {
    const hit = g.aim.pv && g.aim.pv.hit;
    const d = hit && hit.door != null ? s.doors.find((x) => x.id === hit.door) : null;
    return (d && RUN.KINDS[d.kind] && RUN.KINDS[d.kind].hint) || '';
  }
  // Amb el dit sobre una porta, també
  if (drag && drag.door && !drag.moved && g.mode === 'run') return (RUN.KINDS[drag.door.kind] || {}).hint || '';
  if (blocked() || g.aim || g.mode === 'camp') return '';
  if (g.room && g.room.tutor) return tutorHint(s, g.room.tutor);
  if (s.phase === 'aim') return ses.shots < 2 ? 'Arrossega enrere i deixa anar' : g.nudge || (s.turn <= 2 ? g.tip : '');
  // El gest de l'habilitat: les primeres vegades i, a les primeres partides, mentre no s'hagi fet servir mai
  const untried = ses.skills === 0 ? ses.shots < 6 || early() : ses.skills < 2 && ses.shots < 6;
  if (s.phase === 'flight') return untried && !s.shot.used && !s.hero.braking && !s.cleared ? skillOf(s.hero).tap : '';
  if (s.phase === 'clear') {
    const p = s.props.find((o) => PROPS[o.type].use && !o.used);
    if (p && p.type === 'cofre') return 'Toca el cofre per obrir-lo';
    if (p && p.type === 'font' && s.hero.hp < s.hero.maxHp) return 'Toca la font per curar-te';
    if (p && p.type === 'mercader' && !g.stock) return 'Toca el mercader per comprar';
    if (p && PROPS[p.type].use === 'trobada' && !g.deals) return 'Acosta-t’hi: et vol proposar un tracte';
    if (p && p.type === 'altar') return 'Toca l’altar per fer-hi una ofrena';
    return s.doors.length && ses.doors < 4 ? 'Toca una porta per anar-hi' : '';
  }
  return '';
}

// L'habilitat que porta l'heroi (la de sempre o la variant)
const skillOf = (h) => (h.alt ? HEROES[h.type].alt : HEROES[h.type]);
// Les primeres partides: encara s'expliquen coses
const early = () => save.stats.runs < 3;

// La línia de consell de cada sala del tutorial
function tutorHint(s, n) {
  if (s.phase === 'clear') return s.doors.length ? 'Toca la porta per continuar' : '';
  const sk = skillOf(s.hero);
  if (n === 1) {
    if (s.phase === 'aim') return s.turn <= 1 ? 'Arrossega enrere i deixa anar' : 'Com més rebots, més fort piques';
    return '';
  }
  if (n === 2) {
    if (s.phase === 'aim') return g.stung ? 'T’han tocat: acaba el llançament fora del vermell' : 'El vermell és on picaran: no hi acabis';
    return '';
  }
  if (s.phase === 'aim') return T('En ple vol, toca la pantalla: {name}', { name: HEROES[s.hero.type].skillName });
  if (s.phase === 'flight') return !s.shot.used && !s.hero.braking && !s.cleared ? sk.tap : '';
  return '';
}

// L'heroi ha rebut mal: a les primeres partides, si es repeteix, es recorda com evitar-ho
function stung(src) {
  g.stung = true;
  g.stings = (g.stings || 0) + 1;
  if ((g.room && g.room.tutor) || !early() || ses.nudges >= 4) return;
  const k = String(src || '').replace(/_(vell|gros)$/, '');
  ses.stung[k] = (ses.stung[k] || 0) + 1;
  // El mateix enemic t'ha tocat tres cops: es torna a dir què fa. Dos cops a la mateixa sala: es recorda què vol dir el vermell
  const text = ses.stung[k] === 3 && TIPS[k] ? TIPS[k] : g.stings === 2 ? 'El vermell és on picaran: acaba el llançament a fora' : '';
  if (!text) return;
  g.nudge = text;
  ses.nudges++;
}

let last = 0;
// Quant es dibuixa (vegeu qualitat.js): el que s'ha triat als ajustos o, si és automàtic, el que el mòbil pot moure
const triaQualitat = () => QUAL.tria(save.opts.dibuix, save.fluid, VERSION, navigator.deviceMemory);
const mesura = navigator.maxTouchPoints > 0 && !navigator.webdriver; // només en pantalles tàctils, i mai a les proves
function watchSpeed(raw) {
  if (!mesura || manual || paused || !QUAL.fotograma(raw, window.devicePixelRatio || 1)) return;
  save.fluid = { v: VERSION, e: QUAL.Q.esglao, prou: QUAL.Q.prou };
  SAVE.store(save);
  remida(true);
}
// `suau`: enmig de la partida, L'Eixam aprofita els dibuixos que ja té fets, encara que siguin més grossos
const remida = (suau = false) => {
  resize(v);
  EIXAM.remida(suau === true);
};

function frame(now) {
  requestAnimationFrame(frame); // primer de tot: si un fotograma falla, el joc no es queda congelat
  const raw = (now - last) / 1000 || 0;
  const dt = Math.min(0.05, raw);
  last = now;
  watchSpeed(raw);
  if (!manual) tick(dt);
}

// L'aplicació Android avisa quan s'amaga i quan torna (a més de l'avís del navegador, per si no arribés)
window.rebotAmaga = () => {
  A.sleep(true);
  openPause();
};
window.rebotTorna = () => A.sleep(false);

// Botó «enrere» d'Android: tanca panells o posa la pausa. Retorna false si l'aplicació ha de sortir.
window.rebotBack = () => {
  if (UI.back()) return true;
  if (g.mode === 'eixam' || (g.mode === 'run' && !run.over)) {
    openPause();
    return true;
  }
  return false;
};

function tick(dt) {
  if (g.mode === 'eixam') return EIXAM.tick(dt, blind);
  EIXAM.avancaMostres(dt); // les del receptari, si està obert
  const s = g.s;
  g.time += dt;
  if (freeze > 0) freeze -= dt;
  else if (!paused) {
    if (slowmo > 0) slowmo -= dt;
    // Els vols llargs s'acceleren a mesura que s'allarguen (tret de qui ha demanat menys moviment)
    acc = Math.min(acc + dt * (slowmo > 0 ? 0.3 : ACC.calm ? 1 : SIM.pressa(s)), DT * 14);
    while (acc >= DT) {
      heroV = Math.hypot(s.hero.vx, s.hero.vy);
      step(s, DT);
      acc -= DT;
      if (s.events.length) {
        // Un efecte pot generar més fets (curar-se, per exemple): es processen tots
        for (let guard = 0; s.events.length && guard < 8; guard++) {
          const evs = s.events.splice(0);
          for (const ev of evs) onEvent(ev);
        }
        if (freeze > 0 || g.s !== s) break;
      }
    }
  }
  bank(g.s);
  const h = g.s.hero;
  const sp = Math.hypot(h.vx, h.vy);
  if (g.s.phase === 'flight' && sp > P.stopV && freeze <= 0) {
    v.rot += sp * dt * 0.085 * (h.vx >= 0 ? 1 : -1);
    g.fx.trail.push({ x: h.x, y: h.y, life: 0 });
  }
  FX.update(g.fx, dt);
  updateAnim(v, dt);
  if (v.foc) v.foc.t += dt;
  g.goldPop = Math.max(0, g.goldPop - dt * 5);
  g.granatPop = Math.max(0, g.granatPop - dt * 4);
  g.hurtT = Math.max(0, g.hurtT - dt);
  g.combo.pop = Math.max(0, g.combo.pop - dt * 6);
  if (g.relicPop && (g.relicPop.t += dt) > 0.5) g.relicPop = null;
  if (g.s.phase !== 'flight') {
    if (g.combo.hold > 0) g.combo.hold -= dt;
    else g.combo.fade = Math.max(0, g.combo.fade - dt * 3);
    if (g.combo.fade <= 0) g.combo.n = 0;
  }
  // Les portes s'obren quan la sala és neta i ja s'ha triat la recompensa
  const open = g.s.cleared && busy === 0 && !UI.isOpen() ? 1 : 0;
  g.gate += Math.max(-dt / 0.3, Math.min(dt / 0.45, open - g.gate));
  if (g.home && g.home.flash > 0) g.home.flash = Math.max(0, g.home.flash - dt * 1.6);
  // Entre hora i hora de la Vetlla no hi ha portes: triada la relíquia, la següent comença sola
  if (g.mode === 'run' && g.room.auto && g.s.cleared && g.s.phase === 'clear' && busy === 0 && !UI.isOpen() && !g.exiting && !run.over) {
    g.restT = (g.restT || 0) + dt;
    if (g.restT > 0.7) {
      g.restT = 0;
      bank(g.s);
      return enter('hora', false, [g.s.hero.x, g.s.hero.y]);
    }
  } else g.restT = 0;
  if (g.mode === 'camp' && !g.exiting) aPuntPerJugar(false, dt);
  if (g.exiting && busy === 0 && !UI.isOpen()) {
    g.exiting.t += dt;
    g.fade = Math.min(1, g.exiting.t / 0.3);
    if (g.exiting.t >= 0.36) {
      if (g.mode === 'camp') {
        // Si encara arriben dibuixos (connexió lenta), s'espera amb la barra
        const { cal, on } = g.exiting;
        if (tinc(cal)) {
          UI.espera(null);
          // I que estiguin posats a mida: si s'ha esperat una mica a l'inici, ja ho estan
          if (aPuntPerJugar(true, 0, on) || g.exiting.t > 2) partida(on);
        } else if (g.exiting.t > 0.6) UI.espera(part(cal), on.sala || on.sorra ? NITS[nitDe(on)].name : RUN.DUNGEONS[save.dungeon].swarm ? NITS[MAPA.triat(save).nit].name : RUN.DUNGEONS[save.dungeon].name);
      }
      else enter(g.exiting.kind);
    }
  } else if (g.fade > 0 && !g.exiting) g.fade = Math.max(0, g.fade - dt / 0.4);
  g.goldShown = run ? Math.max(0, run.gold - ses.pending) : 0;
  g.hint = hintOf(g.s);
  // Sala de repte: el rètol de dalt diu com va i avisa quan es perd
  if (g.challenge && g.mode === 'run') {
    const ch = g.challenge;
    const s = g.s;
    if (!ch.lost && !s.cleared && (ch.kind === 'net' ? s.stats.hurt > 0 : s.turn > ch.n)) {
      ch.lost = true;
      A.play('deny');
      FX.num(g.fx, s.hero.x, s.hero.y - 26, 'Repte perdut', '#ff8a6a', 7);
    }
    g.label = ch.lost ? 'Repte perdut' : ch.done ? 'Repte superat' : ch.kind === 'net' ? 'Repte · sense perdre vida' : T('Repte · torn {n} de {total}', { n: Math.min(s.turn, ch.n), total: ch.n });
    g.labelColor = ch.lost ? 'rgba(255,138,106,0.85)' : PAL.gold;
  }
  // Gest d'ajuda fins al primer llançament del jugador
  g.demo = ses.shots === 0 && save.stats.runs === 0 && !drag && !blocked() && !g.intro && !g.hideHero && g.mode === 'run' && g.s.phase === 'aim';
  if (g.intro) {
    g.intro.t += dt;
    if (!g.intro.done && g.intro.t >= INTRO.from + INTRO.len) land();
    if (g.intro && g.intro.t >= INTRO.dur) g.intro = null;
  }
  if (g.banner) {
    g.banner.t += dt;
    if (g.banner.dur && g.banner.t > g.banner.dur) g.banner = null;
  }
  for (const tm of timers.slice()) {
    tm.t -= dt;
    if (tm.t > 0) continue;
    const i = timers.indexOf(tm);
    if (i < 0) continue;
    timers.splice(i, 1);
    tm.fn();
  }
  // Un temporitzador pot haver començat una nit de l'Eixam, que es dibuixa a part
  if (!blind && g.mode !== 'eixam') draw(v, g);
}

async function boot() {
  try {
    await Promise.all([document.fonts.load('20px "Rebot Tinta"'), document.fonts.load('500 14px "Rebot Text"'), document.fonts.load('600 14px "Rebot Text"'), document.fonts.load('400 14px "Rebot Text"'), document.fonts.load('20px "Rebot Tinta"', '12+')]);
  } catch (_) { /* es fa servir la lletra del sistema */ }
  // ?dibuix=alta|mitjana|baixa: la qualitat, per a proves
  if (QUAL.QUALITATS.some(([id]) => id === q.get('dibuix'))) save.opts.dibuix = q.get('dibuix');
  triaQualitat();
  resize(v);
  // Primer es carrega el que es veu a la pantalla d'inici, amb la barra; la resta arriba de fons mentre es tria (carregues.js).
  // Si hi ha una partida a mitges, el que cal per continuar-la; i les proves que hi van de dret ho carreguen tot.
  const splash = document.getElementById('carrega');
  const bar = splash && splash.querySelector('i');
  const directe = ['seed', 'sala', 'zona', 'pas', 'enemics', 'partida', 'mode'].some((k) => q.has(k));
  let snap = directe ? null : SAVE.loadRun();
  if (snap && !RUN.validRun(snap.run, snap.kind)) snap = null;
  const nit = directe ? null : EIXAM.repren(SAVE.loadNit());
  if (!snap) META.setMode(save, true); // a l'inici hi ha sempre l'Eixam (vegeu openCamp)
  let cal = imatgesInici(save);
  if (snap) cal = perRebots(snap.run.dungeon || 0, snap.run.hero);
  else if (nit) cal = perEixam(nit.nit, nit.hero.type);
  else if (directe) {
    // «fons=no»: només el que toca al lloc on es va, per comprovar que n'hi ha prou
    const h = q.get('heroi') || save.hero;
    cal = !q.has('fons') ? TOTES : q.get('mode') === 'eixam' ? perEixam(q.get('nit') || RUTA[0], h) : perRebots(Math.max(0, RUN.DUNGEONS.findIndex((d) => d.id === q.get('calabos'))), h);
  }
  await carrega(cal, (k) => {
    if (bar) bar.style.transform = `scaleX(${k})`;
  });
  if (!directe && !snap && !nit) prepareHome(v, save.hero);
  if (!q.has('fons')) deFons(deFonsAra(save));
  if (splash) {
    if (bar) bar.style.transform = 'scaleX(1)';
    splash.classList.add('fora');
    setTimeout(() => splash.remove(), 500);
  }
  // Paràmetres per a proves: ?granats=500&herois=tots&heroi=arlequi&millores=max&calabos=torre&dificultat=2
  // ?granats=120, ?safirs=90 i ?torxes=5 (o 5,300: en falten 300 segons per a la pròxima) en donen; ?cofres=2,1,1,0,3 dona claus de cada cofre, per l'ordre de COFRE_IDS; ?obres=75, els cofres bons que ja s'han obert
  // ?espelmes=2 en dona, i ?entrades=2 fa que avui ja s'hagi entrat dos cops a la masmorra
  for (const k of ['granats', 'safirs', 'espelmes']) if (q.get(k)) save[k] = +q.get(k);
  if (q.get('entrades')) Object.assign(save.sala, { dia: today(), n: +q.get('entrades'), rec: +q.get('rec') || 0 });
  // ?arena=412,ferrer,2 (segons, heroi i entrades d'avui): la marca d'aquesta setmana. ?premi=8: el lloc on es va quedar la setmana passada
  if (q.get('arena')) {
    const [t, h, n] = q.get('arena').split(',');
    Object.assign(save.arena, { dia: today(), n: +n || 0, set: ARENA.setmana(today()), t: +t, rec: +t, h: HEROES[h] ? h : save.hero, cops: 1 });
  }
  if (q.get('premi')) save.arena.premi = { set: ARENA.setmana(today()) - 1, lloc: +q.get('premi'), t: ARENA.marques(ARENA.setmana(today()) - 1)[+q.get('premi') - 1].t };
  if (q.get('torxes')) {
    const [n, seg] = q.get('torxes').split(',').map(Number);
    save.torxes = { n, t: seg ? Date.now() + seg * 1000 - MONEDA.TORXA.cada : 0 };
  }
  if (q.get('herois') === 'tots') save.heroes = Object.keys(HEROES);
  // Els recorreguts de prova no passen per l'entrada; amb ?entrada=si, sí. ?nom=Foguera hi posa el nom, ?amics=4,1 els amics convidats i els premis cobrats (bits),
  // i ?connexio=si fa veure que el joc ja és a Google Play
  if (q.get('entrada') === 'si') save.compte = COMPTE.buit();
  else if (!COMPTE.haEntrat(save) && (directe || q.has('tutorial'))) COMPTE.entra(save, 'convidat', q.get('nom') || 'Brasa4821', rng(7));
  else if (q.get('nom')) COMPTE.canviaNom(save, q.get('nom'));
  if (q.get('amics')) [save.compte.n, save.compte.cobrats] = q.get('amics').split(',').map((x) => +x || 0).concat(0);
  if (q.get('connexio')) CONNEXIO.enProva({ nom: 'Foguera', falla: q.get('connexio') === 'mal', amics: q.get('amics') ? +q.get('amics').split(',')[0] : 0 });
  A.init(save.opts);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      openPause();
      CONNEXIO.buida(true); // el sistema pot tancar l'aplicació sense avisar
    }
  });
  if (HEROES[q.get('heroi')]) {
    if (!save.heroes.includes(q.get('heroi'))) save.heroes.push(q.get('heroi'));
    save.hero = q.get('heroi');
  }
  if (q.get('millores')) save.mil = META.repartides(q.get('millores') === 'max' ? META.UPGRADES.length * META.NIVELLS : +q.get('millores') || 0); // millores=max, o quantes
  // ?mestria=feta dona per fets els reptes de l'heroi triat (o ?mestria=9,20,7 hi posa xifres); ?variant=1 li tria la variant
  if (q.get('mestria')) META.setMastery(save, save.hero, q.get('mestria'));
  if (q.get('variant')) META.setAlt(save, save.hero, q.get('variant') === '1');
  // ?nivell=6 posa l'heroi triat a aquest nivell
  if (q.get('nivell')) META.setHeroLevel(save, save.hero, +q.get('nivell'));
  // ?frags=arlequi:9,roc:4 dona fragments d'aquests herois
  if (q.get('frags')) for (const x of q.get('frags').split(',')) donaFrags(save, x.split(':')[0], +x.split(':')[1]);
  // ?equip=3 posa una peça d'aquest grau (de 0 a 8) a cada lloc, i amb ?equip=3,12 també d'aquest nivell; &peces=12 en deixa tantes més a la bossa
  if (q.get('equip')) {
    const [r, l] = q.get('equip').split(',').map((x) => +x || 0);
    EQUIP.omple(save, Math.min(EQUIP.ULTIM, r), rng(+q.get('seed') || 5), null, l || 0);
  }
  if (q.get('peces')) for (let i = 0, r = rng(+q.get('seed') || 20); i < +q.get('peces'); i++) EQUIP.guarda(save, EQUIP.deCofre(['fusta', 'fusta', 'ferro', 'or'][i % 4], r));
  if (q.get('obres')) save.obres.n = +q.get('obres');
  // ?segells=20,100,0 fa missions del dia, de la setmana i del mes fins a arribar-hi (sense recollir-les), i ?passi=240,1,2 hi posa els segells i les columnes pagades
  if (q.get('segells') || q.get('passi')) {
    MISSIONS.refresca(save, today(), META.openIds(save));
    (q.get('segells') || '').split(',').forEach((n, i) => MISSIONS.omple(save, MISSIONS.GRUPS[i], +n || 0));
    const [p, ...cols] = (q.get('passi') || '0').split(',').map((x) => +x || 0);
    save.mis.passi.p = p;
    for (const col of cols) if (MISSIONS.COLUMNES[col]) MISSIONS.pagat(save, MISSIONS.COLUMNES[col].id);
  }
  // ?temporada=260,1,2 hi posa els punts i les columnes pagades; ?fetes=90 dona per fetes missions de la temporada fins a sumar-los; ?vestits=neu_fanaler els dona
  if (q.get('temporada') || q.get('fetes')) {
    MISSIONS.refresca(save, today(), META.openIds(save));
    const [p, ...cols] = (q.get('temporada') || '0').split(',').map((x) => +x || 0);
    TEMPORADA.PASSI.guanya(save, p);
    for (const col of cols) TEMPORADA.PASSI.pagat(save, `temp${col}`);
    if (q.get('fetes')) TEMPORADA.omple(save, +q.get('fetes') || 0);
  }
  if (q.get('vestits')) for (const id of q.get('vestits').split(',')) VESTITS.dona(save, id);
  if (q.get('guardiola')) save.guardiola.n = Math.min(CORB.MAX, +q.get('guardiola') || 0); // ?guardiola=1240: els safirs que s'ha empassat
  if (q.get('compres')) COMPRES.enProva(true); // ?compres=si: fa veure que tot el que es ven amb diners es paga
  if (q.get('cofres')) q.get('cofres').split(',').forEach((n, i) => COFRES.donaClau(save, COFRES.COFRE_IDS[i], +n));
  // ?tutorial=no el dona per fet (els recorreguts de prova el porten sempre); ?tutorial=si el torna a posar
  if (q.get('tutorial') === 'no') save.tutor = true;
  if (q.get('tutorial') === 'si') save.tutor = false;
  // ?seed, ?sala… porten de dret a una partida de rebots (vegeu més avall)
  const deDret = q.get('mode') !== 'eixam' && ['seed', 'sala', 'zona', 'pas', 'enemics', 'partida'].some((k) => q.has(k));
  if (deDret) META.setMode(save, false);
  // ?codex=mig (o ple) omple el còdex i les estadístiques; ?panell=codex l'obre en arribar al campament
  if (q.get('codex')) CODEX.fillDex(save, q.get('codex'));
  // ?calabos=torre (o el número) el tria, amb els d'abans vençuts; ?dificultat=1 (Difícil), 2 (Infern) o 3 (Abisme) la tria; ?fosc=si és Infern
  const hard = q.get('fosc') === 'si' ? RUN.DEEP_LEVEL : Math.min(RUN.MAX_LEVEL, +q.get('dificultat') || 0);
  if (q.get('calabos') || hard) {
    const i = Math.max(0, RUN.DUNGEONS.findIndex((d, k) => d.id === q.get('calabos') || k + 1 === +q.get('calabos')));
    RUN.DUNGEONS.forEach((d, k) => {
      if (k < i) save.won[d.id] = save.won[d.id] || 1;
      if (k === i && hard) save.won[d.id] = Math.max(save.won[d.id] || 0, hard);
    });
    save.stats.runs = save.stats.runs || 1;
    if (RUN.DUNGEONS[i].at) save.stats.deepest = Math.max(save.stats.deepest, RUN.DUNGEONS[i].at);
    // ?record=7: hores del rècord de la Vetlla, o trams del Pou; ?avall=si comença el Pou des de l'últim tram
    if (q.get('record')) save.rec[RUN.DUNGEONS[i].id] = +q.get('record');
    if (q.get('avall') === 'si') save.pouAvall = true;
    META.setDungeon(save, i);
    META.setLevel(save, hard);
  }
  // ?viatge=3,1: l'Eixam, fins on s'ha arribat en cada grau: els caps vençuts en el primer, en el segon… (amb 4, el viatge s'ha acabat i s'obre el grau següent)
  (q.get('viatge') || '').split(',').forEach((x, grau) => {
    const n = Math.min(RUTA.length, +x || 0);
    if (n && META.gradeOpen(save, grau)) META.bankSwarm(save, { grau, won: n === RUTA.length, vencuts: RUTA.slice(0, n), passats: Math.min(RUTA.length - 1, n), t: 400 * n, punts: 7800 * n, kills: 900 * n, lit: 4 * n, elits: 0, net: 9 });
  });
  // ?mapes=cementiri:2,panta:1: mapes sols que ja s'han vençut, i fins a quina dificultat (1, la normal). ?cobrats=cementiri:1, els premis del cofre que ja s'han cobrat
  const parells = (k) => (q.get(k) || '').split(',').filter(Boolean).map((x) => x.split(':'));
  for (const [id, n] of parells('mapes')) for (let grau = 0; grau < +n; grau++) META.bankSwarm(save, { un: true, nit: id, grau, won: true, vencuts: [id], t: 578 + 21 * grau, kills: 700, lit: 8, elits: 6, net: 9 });
  for (const [id, n] of parells('cobrats')) save.mapa.cobrat[id] = 2 ** +n - 1;
  // ?abisme=cementiri:12 (amb mapes=cementiri:4): els nivells de l'Abisme que ja s'hi han baixat
  for (const [id, n] of parells('abisme')) if (n && MAPA.sensefi(save, id)) save.mapa.fons[id] = Math.min(FONS.max, +n);
  // ?marques=21000,9000: els punts d'altres viatges, amb el grau que hi ha triat
  if (q.get('marques')) q.get('marques').split(',').forEach((p, i) => RANG.apunta(save, { p: +p, g: META.gradeOf(save), m: Math.min(RUTA.length, Math.floor(+p / 9000)), t: Math.round(300 + +p / 25), k: Math.round(+p / 9), l: 4 + Math.round(+p / 700), h: Object.keys(HEROES)[i % 8] }));
  // ?receptes=6 (o tots): fusions que ja s'han descobert
  if (q.get('receptes')) for (const id of Object.keys(RECEPTES).slice(0, q.get('receptes') === 'tots' ? 99 : +q.get('receptes'))) save.receptes[id] = 1;
  // ?fusions=40 (o totes): el mateix, amb les que no tenen recepta, escampades per tot el receptari
  if (q.get('fusions')) {
    const L = Object.keys(ARTEFACTES).flatMap((a, i, K) => K.slice(i + 1).map((b) => queSurt(a, b))).filter((id) => !RECEPTES[id]);
    const n = q.get('fusions') === 'totes' ? L.length : +q.get('fusions');
    for (let i = 0; i < Math.min(n, L.length); i++) save.fusions[L[(i * 173) % L.length]] = 1;
  }
  // ?reaccions=9 (o tots, o vapor,bola): reaccions que ja s'han vist
  if (q.get('reaccions')) {
    const r = q.get('reaccions');
    const L = Object.keys(REACCIONS);
    for (const id of r === 'tots' ? L : +r ? L.slice(0, +r) : L.filter((k) => r.split(',').includes(k))) save.reaccions[id] = 1;
  }
  // ?trob=14 (o totes): troballes que ja han sortit algun cop
  if (q.get('trob')) for (const id of TROB_IDS.slice(0, q.get('trob') === 'totes' ? 99 : +q.get('trob'))) save.trob[id] = 1;
  // Amb paràmetres de sala es va de dret a la partida (proves); si no, al campament
  // ?mode=eixam: una nit de l'Eixam (vegeu `prova` a eixam-joc.js per a la resta de paràmetres)
  if (q.get('mode') === 'eixam') startSwarm(true);
  else if (deDret) startRun();
  else {
    ses.first = false;
    // Si hi havia una partida a mitges (el sistema va tancar l'aplicació), es reprèn
    let resumed = false;
    if (snap) {
      try {
        resumeRun(snap);
        resumed = true;
      } catch (_) {
        run = null;
        g.run = null;
      }
    }
    // I el mateix amb una nit de l'Eixam
    if (nit && !resumed) startSwarm(false, nit);
    else if (!resumed) {
      SAVE.clearRun();
      SAVE.clearNit();
      openCamp();
    }
  }
  SERVEIS.engega({
    save,
    dia: today,
    desa: () => {
      SAVE.store(save);
      CONNEXIO.buida(true);
    },
    hiSom: () => g.mode === 'camp' && COMPTE.haEntrat(save) && !UI.isOpen() && !UI.hubTab() && !g.exiting,
    canvia: (text) => canviaPartida(SAVE.llegeix(text)),
  });
  window.addEventListener('resize', remida);
  requestAnimationFrame((t) => {
    last = t;
    requestAnimationFrame(frame);
  });
}

// Per a proves automàtiques
window.rebot = {
  g,
  v,
  SONS,
  I18N,
  EIXAM,
  get run() {
    return run;
  },
  launch: (a, p) => launch(g.s, a, p),
  brake: () => brake(g.s),
  skill: (x, y) => skill(g.s, x, y),
  save,
  META,
  HEROES,
  camp: openCamp,
  start: startRun,
  pauseGame: openPause,
  A,
  aim: (ang, power) => {
    if (ang === null) g.aim = null;
    else aimAt(ang, power);
  },
  pause: (p) => {
    paused = p;
  },
  enter,
  next: (kind = 'combat') => enter(kind),
  take: takeRelic,
  tick,
  log,
  MESTRIA,
  SIM,
  RUN,
  UI,
  blocked,
  // El llançament que fa més cops (per a captures i proves)
  bestShot: () => {
    let top = null;
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2;
      const c = SIM.clone(g.s);
      SIM.launch(c, ang, 1);
      SIM.settle(c);
      const val = c.shot.dmg + c.shot.kills * 25 + c.shot.rebots - (g.s.hero.hp - c.hero.hp) * 40 + (c.phase === 'clear' ? 200 : 0) - (c.phase === 'dead' ? 1000 : 0);
      if (!top || val > top.v) top = { v: val, ang, hits: c.shot.hits };
    }
    return top;
  },
  shotTo,
  manual: (m) => {
    manual = m;
  },
  // Avança n fotogrames, o fins que `until(log)` sigui cert. Amb `fast` només es dibuixa l'últim
  steps: (n, until, fast) => {
    let i = 0;
    blind = !!fast;
    try {
      for (; i < n; i++) {
        tick(1 / 60);
        if (until && until(log, g.s)) break;
      }
    } finally {
      blind = false;
    }
    if (fast) g.mode === 'eixam' ? EIXAM.tick(0) : draw(v, g);
    return i;
  },
};

boot();
