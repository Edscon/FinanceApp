// economia.mjs — juga mesos sencers sense pantalla, amb les regles de debò (cofres, missions, botiga, passis…), i diu quant es guanya i quant es gasta de
// cada moneda, i fins on s'arriba. Les partides no es juguen: si es guanyen o no surt del poder de l'heroi (vegeu economia-dades.mjs).
// Ús: node tools/economia.mjs [dies] [jugadors]
//   QUI=franc,anuncis,passis,gros (qui juga: vegeu PERFILS)   ESTONA=45 (minuts que juga cada dia)   DETALL=1 (d'on surt i on va cada moneda)
//   ARRIBA=1 (amb què s'arriba per primer cop a cada mapa i dificultat: d'aquí surten els passos de corba.mjs)
import { newSave, bankSwarm, bankMes, millora, preuMillora, quantes, potMillorar, levelUp, canLevel, pickHero, metaOf } from '../web/js/meta.js';
import { poder } from '../web/js/poder.js';
import { FONS, GRAUS, MAX_GRAU } from '../web/js/eixam-dades.js';
import { rarDe } from '../web/js/herois.js';
import * as MAPA from '../web/js/mapes.js';
import * as MONEDA from '../web/js/monedes.js';
import * as COFRES from '../web/js/cofres.js';
import * as FRAG from '../web/js/fragments.js';
import * as MISSIONS from '../web/js/missions.js';
import * as ASSOL from '../web/js/assoliments.js';
import * as ASSIST from '../web/js/assistencia.js';
import * as GUIA from '../web/js/guia.js';
import * as TEMPORADA from '../web/js/temporada.js';
import * as EQUIP from '../web/js/equip.js';
import * as SALA from '../web/js/masmorra.js';
import * as ARENA from '../web/js/arena.js';
import * as BOTIGA from '../web/js/botiga.js';
import * as CORB from '../web/js/corb.js';
import { PRODUCTES } from '../web/js/compres.js';
import { guanya, PARTIDA } from './economia-dades.mjs';

const ENV = process.env;
const DIES = +process.argv[2] || 90;
const N = +process.argv[3] || 12;
const ESTONA = +ENV.ESTONA || 45;
const DIA0 = 20820; // el primer dia: 1 de gener del 2027
const VISTES = [1, 3, 7, 14, 30, 60, 90, 180, 365, 540, 730].filter((d) => d <= DIES);

// Qui juga. anuncis: si mira els que hi ha; compra: el que paga cada cop que torna a sortir (vegeu compres.js); safirs: el que compra cada mes, a part
const PERFILS = {
  franc: { nom: 'Sense pagar ni anuncis' },
  anuncis: { nom: 'Sense pagar, amb anuncis', anuncis: true },
  passis: { nom: 'Els dos passis barats', anuncis: true, compra: ['passi1', 'temp1', 'guardiola'] },
  gros: { nom: 'Ho paga gairebé tot', anuncis: true, compra: ['passi1', 'passi2', 'temp1', 'temp2', 'guardiola', 'pack1', 'pack3', 'corb_dia2', 'corb_set2', 'corb_set3', 'corb_mes1', 'corb_mes2', 'corb_mes3'] },
};
const COSES = ['granats', 'safirs', 'espelmes'];

function atzar(llavor) {
  let a = llavor >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mitjana = (L) => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0);

function jugador(quin, llavor) {
  const P = PERFILS[quin];
  const rnd = atzar(llavor * 7919 + 13);
  const save = newSave();
  const llibre = {}; // { d'on: { moneda: quant } }
  const mes = (de, k, n) => ((llibre[de] = llibre[de] || {})[k] = (llibre[de][k] || 0) + n);
  // Fa una cosa i apunta quant ha canviat cada moneda, i quantes claus de les bones (les que no són dels dos cofres bàsics)
  const BONES = COFRES.COFRE_IDS.filter((id) => !COFRES.BASICS.includes(id));
  const bones = () => BONES.reduce((n, id) => n + (save.cofres[id] || 0), 0);
  const compta = (de, f) => {
    const abans = COSES.map((k) => save[k]);
    const claus = bones();
    const r = f();
    COSES.forEach((k, i) => save[k] !== abans[i] && mes(de, k, save[k] - abans[i]));
    if (bones() !== claus) mes(de, 'claus', bones() - claus);
    return r;
  };
  let euros = 0;
  let jugades = 0;
  const safirsA = { herois: 0, equip: 0 }; // els que se n'han gastat en cada cosa
  const estats = {};
  const arriba = {}; // el primer cop a cada mapa i dificultat: amb què s'hi va, quin dia, i quantes partides costa passar-lo
  const paga = (id) => (euros += PRODUCTES[id].eur);
  const surt = (x) => x || {};

  // El que es porta ara mateix
  function porta() {
    const posades = EQUIP.LLOC_IDS.map((l) => EQUIP.posada(save, l)).filter(Boolean);
    return { poder: poder(save), nivell: nivellHeroi(), millores: quantes(save), peces: posades.length, grau: posades.length ? mitjana(posades.map((p) => p.r)) : -1, peca: mitjana(posades.map((p) => p.l)) };
  }

  // ---------- Una partida de l'Eixam ----------
  function partida(dia, ara) {
    if (!MONEDA.gastaTorxa(save, ara)) return 0;
    const pw = poder(save);
    // On va: al lloc més dur que té prou possibilitats de passar; si no n'hi ha cap, al més fàcil dels que li queden
    const L = MAPA.SOLS.filter((id) => MAPA.obert(save, id)).map((id) => {
      const v = MAPA.vencut(save, id);
      return v > MAX_GRAU ? { id, grau: MAX_GRAU, fons: MAPA.toca(save, id), acabat: MAPA.baixat(save, id) >= FONS.max } : { id, grau: v, fons: 0 };
    }).filter((x) => !x.acabat).map((x) => ({ ...x, p: guanya(pw, x.grau, x.fons, x.id) }));
    if (!L.length) return 0;
    const q = L.sort((a, b) => b.p - a.p || a.id.localeCompare(b.id))[0];
    const won = rnd() < q.p;
    if (!q.fons) {
      const a = (arriba[`${q.id} ${q.grau}`] ||= { ...porta(), dia: dia - DIA0, partida: jugades + 1, cops: 0 });
      a.cops++;
    }
    const R = PARTIDA(q.grau, won, rnd);
    MAPA.triaGrau(save, q.id, q.grau);
    const vida = won ? Math.min(1, Math.max(0.05, q.p * (0.6 + 0.8 * rnd()))) : 0;
    const got = compta('partides', () => bankSwarm(save, { un: true, nit: q.id, grau: q.grau, fons: q.fons, vida, set: ARENA.setmana(dia), won, vencuts: won ? [q.id] : [], hero: save.hero, ...R }));
    if (P.anuncis) compta('partides (anunci)', () => bankMes(save, got.granats));
    if (MAPA.perCobrar(save, q.id)) compta('cofre del mapa', () => { for (let g = 0; g <= MAX_GRAU; g++) MAPA.cobra(save, q.id, g); });
    jugades++;
    return R.t / 60;
  }

  // ---------- Gastar ----------
  const nivellHeroi = () => save.lvl[save.hero] || 1;
  function obreTot(dia) {
    for (const id of COFRES.COFRE_IDS) while (save.cofres[id]) compta('cofres amb clau', () => obreUn(id, null));
    for (const id of COFRES.BASICS) if (P.anuncis && COFRES.franc(save, id, dia)) compta('cofres de franc (anunci)', () => obreUn(id, dia));
  }
  function obreUn(id, dia, n = 1) {
    const got = COFRES.obre(save, id, n, { rnd, dia });
    if (got && got.tria) COFRES.tria(save, got.tria.map((p, i) => [p.r, i]).sort((a, b) => b[0] - a[0])[0][1]);
    return got;
  }
  function gasta() {
    for (const id of BONES) while (save.cofres[id]) compta('cofres amb clau', () => obreUn(id, null));
    // Els safirs van a parts iguals a herois i a equip, i sempre de la manera que surt més a compte
    for (let k = 0; k < 400; k++) {
      const herois = safirsA.herois <= safirsA.equip && FRAG.falten(save, save.hero) > 0;
      const [id, n] = herois ? ['negra', 1] : ['or', COFRES.DEU];
      const { val, pot } = COFRES.preu(save, id, n);
      if (!pot) break;
      compta(herois ? 'gerres amb safirs' : 'cofres amb safirs', () => obreUn(id, null, n));
      safirsA[herois ? 'herois' : 'equip'] += val;
    }
    for (const id of save.heroes) while (canLevel(save, id)) levelUp(save, id);
    // Si un altre heroi que ja es té va prou per sobre, hi canvia
    const pw = poder(save);
    const amb = (id) => { save.equip.posat = { [id]: EQUIP.duu(save) }; save.hero = id; }; // s'endú l'equip d'un a l'altre
    const seu = save.hero;
    const millor = save.heroes.map((id) => (amb(id), [id, poder(save)])).sort((a, b) => b[1] - a[1])[0];
    amb(millor[1] > pw * 1.15 ? millor[0] : seu);
    EQUIP.posaMillor(save);
    compta('combinar', () => EQUIP.deCop(save, EQUIP.ULTIM));
    EQUIP.posaMillor(save);
    // Els granats: el que doni més poder per granat, entre la millora a l'atzar i la peça més endarrerida
    for (let k = 0; k < 2000; k++) {
      const peces = EQUIP.LLOC_IDS.map((l) => EQUIP.posada(save, l)).filter((p) => p && p.l < EQUIP.sostre(p)).sort((a, b) => a.l - b.l);
      const p = peces[0];
      const cp = p ? EQUIP.costMillora(p, 1).preu : Infinity;
      const cm = preuMillora(save) || Infinity;
      // Una millora permanent puja el poder un 3 %, si fa no fa, i un nivell de peça, mig: les millores van davant fins que costen sis cops més
      if (cm <= cp * 6 && cm < Infinity) {
        if (!potMillorar(save)) break;
        compta('millores', () => millora(save, rnd));
      } else if (cp < Infinity) {
        if (save.granats < cp) break;
        compta('nivells de peça', () => EQUIP.millora(save, p.i, 1));
      } else break;
    }
  }

  function compres(dia) {
    for (const id of P.compra || []) {
      if (id === 'guardiola' || id.startsWith('corb')) {
        if (CORB.potPagar(save, id, dia)) paga(id), compta(id === 'guardiola' ? 'guardiola (€)' : 'lots del Corb (€)', () => CORB.pagat(save, id, dia));
      } else if (id.startsWith('pack')) {
        if (BOTIGA.potPagar(save, id, dia)) paga(id), compta('packs d’heroi (€)', () => BOTIGA.pagat(save, id, dia));
      } else if (id.startsWith('passi')) {
        if (MISSIONS.potPagar(save, id)) paga(id), MISSIONS.pagat(save, id);
      } else if (TEMPORADA.PASSI.potPagar(save, id)) paga(id), TEMPORADA.PASSI.pagat(save, id);
    }
  }
  function recull(dia) {
    for (const g of MISSIONS.GRUPS) compta('missions', () => MISSIONS.cobraTot(save, g));
    compta('assoliments', () => ASSOL.cobraTot(save));
    compta('passi del mes', () => MISSIONS.cobraTotPassi(save));
    TEMPORADA.cobraMissions(save);
    compta('passi de temporada', () => TEMPORADA.PASSI.cobraTot(save));
    if (ARENA.tancaSetmana(save, dia)) compta('Arena', () => ARENA.cobra(save));
  }

  // ---------- Els dies ----------
  for (let d = 1; d <= DIES; d++) {
    const dia = DIA0 + d;
    let ara = dia * 86400000 + 18 * 3600000;
    MONEDA.refes(save, ara);
    compta('missions', () => MISSIONS.refresca(save, dia, MAPA.obert(save, MAPA.FAR) ? ['far'] : []));
    compta('assistència', () => surt(ASSIST.recull(save, dia)));
    compta('guia', () => GUIA.actual(save) && GUIA.cobra(save, GUIA.actual(save).id));
    BOTIGA.parada(save, dia);
    if (P.anuncis) compta('botiga: anuncis', () => BOTIGA.compra(save, 0, dia, ara));
    if (P.anuncis) for (const id of ['mes', 'torxes']) compta('botiga: anuncis', () => BOTIGA.franc(save, id, dia, ara));
    if (P.anuncis) for (const g of CORB.GRUPS) compta('Corb: anuncis', () => surt(CORB.franc(save, g, dia, ara)));
    compres(dia);
    recull(dia);
    obreTot(dia);
    gasta();
    let queda = ESTONA;
    const passa = (min) => ((queda -= min), (ara += min * 60000));
    while (queda > 0 && SALA.queden(save, dia) && SALA.potEntrar(save, dia)) {
      compta('entrades a la masmorra', () => SALA.entra(save, dia));
      const n = Math.round(60 + 90 * rnd() * Math.min(1.3, poder(save) / 4000 + 0.8));
      compta('masmorra', () => SALA.tanca(save, { safirs: n, fanals: 4, kills: 260, level: 12 }));
      if (P.anuncis) compta('masmorra (anunci)', () => SALA.mes(save, n));
      passa(3);
    }
    if (queda > 0 && ARENA.queden(save, dia)) {
      ARENA.entra(save, dia);
      const t = 300 + 420 * rnd();
      ARENA.tanca(save, dia, { t, heroi: 'fanaler', kills: 1500, level: 20 });
      passa(t / 60);
    }
    while (queda > 0) {
      const min = partida(dia, ara);
      if (!min) break;
      passa(min + 0.7);
      recull(dia);
      gasta();
    }
    recull(dia);
    obreTot(dia);
    gasta();
    if (VISTES.includes(d)) {
      const posades = EQUIP.LLOC_IDS.map((l) => EQUIP.posada(save, l)).filter(Boolean);
      estats[d] = {
        poder: poder(save), nivell: nivellHeroi(), rar: rarDe(save.hero), herois: save.heroes.length, ll: [0, 1, 2, 3].map((r) => save.heroes.filter((h) => rarDe(h) === r).length), millores: quantes(save), grau: mitjana(posades.map((p) => p.r)), pl: mitjana(posades.map((p) => p.l)), cofre: COFRES.nivell(save),
        mapes: GRAUS.map((_, g) => MAPA.SOLS.filter((id) => MAPA.vencut(save, id) > g).length), fons: Math.max(...MAPA.SOLS.map((id) => MAPA.baixat(save, id))), tots: mitjana(MAPA.SOLS.map((id) => MAPA.baixat(save, id))), jugades, euros,
        granats: save.granats, safirs: save.safirs,
      };
    }
  }
  return { estats, llibre, arriba };
}

const med = (L) => L.sort((a, b) => a - b)[Math.floor(L.length / 2)];
for (const quin of (ENV.QUI || 'franc,anuncis,passis,gros').split(',')) {
  const J = Array.from({ length: N }, (_, i) => jugador(quin, i + 1));
  console.log(`\n${PERFILS[quin].nom} · ${ESTONA} minuts al dia, ${N} jugadors (la mediana)`);
  console.log('  dia   poder  heroi  herois (C/PC/R/L)  millores  equip (grau, nivell)  cofre  mapes N/D/I/A       Abisme més avall (mitjana)  partides   €');
  for (const d of VISTES) {
    const m = (f) => med(J.map((j) => f(j.estats[d])));
    console.log(`  ${String(d).padStart(3)}  ${String(m((e) => e.poder)).padStart(6)}  ${String(m((e) => e.nivell)).padStart(4)}${['·', '+', '++', '★'][m((e) => e.rar)].padEnd(2)}  ${`${m((e) => e.herois)} (${[0, 1, 2, 3].map((r) => m((e) => e.ll[r])).join('/')})`.padStart(16)}  ${String(m((e) => e.millores)).padStart(7)}   ${m((e) => e.grau).toFixed(1).padStart(9)}, ${m((e) => e.pl).toFixed(0).padStart(2)}  ${String(m((e) => e.cofre)).padStart(12)}   ${GRAUS.map((_, g) => m((e) => e.mapes[g])).join('/').padEnd(14)} ${String(m((e) => e.fons)).padStart(8)} (${m((e) => e.tots).toFixed(0)})  ${String(m((e) => e.jugades)).padStart(18)}  ${m((e) => e.euros).toFixed(0).padStart(5)}`);
  }
  if (ENV.ARRIBA) {
    console.log('  primer cop a…       hi arriben  dia  partida  poder  heroi  millores  peces (grau, nivell)  partides per passar-lo');
    const claus = [...new Set(J.flatMap((j) => Object.keys(j.arriba)))].map((k) => [k, J.map((j) => j.arriba[k]).filter(Boolean)]);
    for (const [k, L] of claus.map(([k, L]) => [k, L, med(L.map((a) => a.partida))]).sort((a, b) => a[2] - b[2])) {
      const m = (f) => med(L.map(f));
      const [id, g] = k.split(' ');
      console.log(`  ${`${id} ${GRAUS[g].id}`.padEnd(18)} ${`${L.length}/${N}`.padStart(9)}  ${String(m((a) => a.dia)).padStart(4)}  ${String(m((a) => a.partida)).padStart(6)}  ${String(m((a) => a.poder)).padStart(6)}  ${String(m((a) => a.nivell)).padStart(4)}  ${String(m((a) => a.millores)).padStart(7)}  ${String(m((a) => a.peces)).padStart(6)} (${m((a) => a.grau).toFixed(1)}, ${m((a) => a.peca).toFixed(1)})  ${mitjana(L.map((a) => a.cops)).toFixed(1).padStart(10)}`);
    }
  }
  if (ENV.DETALL) {
    const fonts = [...new Set(J.flatMap((j) => Object.keys(j.llibre)))];
    const C = [...COSES, 'claus'];
    console.log(`  per dia:${''.padEnd(22)}${C.map((k) => k.padStart(9)).join('')}`);
    const fila = (f) => C.map((k) => { const v = mitjana(J.map((j) => (j.llibre[f] || {})[k] || 0)) / DIES; return (v ? v.toFixed(Math.abs(v) < 10 ? 2 : 0) : '·').padStart(9); }).join('');
    for (const f of fonts) console.log(`    ${f.padEnd(27)}${fila(f)}`);
  }
}
