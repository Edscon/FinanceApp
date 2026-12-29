// codex.js — el còdex: què se sap de cada enemic i les fites amb premi. Només dades i regles (sense DOM).
import { ENEMIES, HEROES } from './data.js';
import { RELICS, RELIC, baseOf } from './relics.js';
import { DUNGEONS } from './run.js';
import { HERO_MAX } from './herois.js';
import { dona } from './monedes.js';

// Bestiari: els enemics per zones, en l'ordre en què es troben, amb una línia que diu què fan
export const BESTIARI = [
  {
    zone: 'Cripta',
    list: [
      ['rata', 'Ve de dret cap a tu i mossega a tocar.'],
      ['ratpenat', 'Envesteix en línia recta cap on ets. Descansa un torn de cada tres.'],
      ['ull', 'No es mou. Dispara un raig que travessa la sala i gira cada torn.'],
      ['guardia', 'Cobreix els enemics del seu cercle: reben la meitat de mal.'],
      ['taut', 'En surten rates fins que el trenques.'],
      ['enterramorts', 'Fuig de tu i torna a aixecar els que han caigut. Els que cauen en un forat, no.'],
      ['banyut', 'Alterna un cop de terra al seu voltant i una envestida que treu un cor.'],
      ['campana', 'Repica en anells i envesteix; esquerdada, fa un toc de morts que s’ha de trencar a cops.'],
    ],
  },
  {
    zone: 'Pantà',
    list: [
      ['llot', 'Lent. Deixa bassals que et frenen i, en morir, es parteix en llotets.'],
      ['aranya', 'Teixeix teranyines entre tu i els altres. T’hi quedes enganxat, i llavors ve.'],
      ['llotet', 'Un tros de llot: petit, ràpid i fluix.'],
      ['gripau', 'Rauca en un anell: no toca qui és a tocar d’ell ni qui és lluny.'],
      ['cargol', 'La closca para gairebé tot. Es trenca si l’estampes contra una paret.'],
      ['bolet', 'El seu núvol creix cada torn. Un cop el torna a fer petit.'],
      ['mosquit', 'Vigila un cercle ample: si hi acabes el llançament, se’t tira a sobre.'],
      ['trito', 'Escup tres línies cap on ets.'],
      ['gripau_vell', 'Un gripau enorme, amb un anell molt més ample.'],
      ['flor', 'No es mou: fa sortir arrels en files i, desclosa, es tanca i punxa.'],
    ],
  },
  {
    zone: 'Brasa',
    list: [
      ['calavera', 'Fuig de tu i et llança foc de lluny.'],
      ['bomba', 'S’acosta amb un compte enrere: quan arriba a zero, esclata.'],
      ['espinos', 'Un torn sí i un no treu les punxes: llavors no el toquis.'],
      ['caliu', 'Salta d’un lloc a l’altre i deixa foc allà d’on surt.'],
      ['follet', 'Vola lluny i encén el terra allà on t’atures.'],
      ['braser', 'Cura els enemics del seu cercle verd.'],
      ['espinos_gros', 'Un espinós enorme: punxa més i aguanta molt més.'],
      ['forjador', 'Pica amb el martell i fa ploure brases; roent, crema qui el toca.'],
    ],
  },
  {
    zone: 'Geoda',
    list: [
      ['mirall', 'Para els cops de cara amb el mirall: pica’l per darrere o pels costats.'],
      ['reflex', 'Salta a l’altra banda de la sala quan el toques.'],
      ['prisma', 'Dispara un raig que rebota a la paret. Descansa un torn de cada tres.'],
      ['diapaso', 'Canta més fort com més has rebotat en el darrer llançament.'],
      ['mirall_gros', 'Envesteix fins a la paret i s’hi clava: si falla, queda atordit.'],
      ['mirallera', 'Raig amb rebot, cant i envestida; esberlada, cal trencar-li el mirall per darrere.'],
    ],
  },
  {
    zone: 'La Torre del Rellotge',
    list: [
      ['corda', 'Envesteix tres cops, cada vegada més lluny, i s’atura a donar-se corda: llavors rep el doble de mal.'],
      ['cucut', 'Un torn tancat a casa, on gairebé no rep mal, i el següent surt a picar en creu.'],
      ['engranatge', 'Roda en línia recta fins a la paret: de costat a costat o de dalt a baix.'],
      ['sorra', 'Quan s’acaba la sorra, cura tots els altres. Un cop torna a girar el compte.'],
      ['pendol', 'Plantat a terra: un torn escombra de costat a costat i el següent, de dalt a baix.'],
      ['corda_gros', 'Un soldat de corda enorme: envesteix més lluny i pica més fort.'],
      ['engranatge_gros', 'Un engranatge enorme, que ocupa mig passadís quan roda.'],
      ['cucut_rei', 'Pica en creu quan surt de casa. Si el bec no et toca, s’hi queda encallat.'],
      ['cucut_gros', 'La casa més grossa de la torre: quan surt, el bec arriba molt més lluny.'],
      ['rellotger', 'Les agulles escombren la sala. Toca els dos contrapesos per aturar-lo.'],
      ['bessons', 'El Sol i la Lluna piquen per torns i comparteixen la vida. Toca’ls tots dos en un mateix llançament.'],
    ],
  },
  {
    zone: 'La Vila Buida',
    list: [
      ['porquet', 'Envesteix fins a la paret. Si hi topa sense enxampar-te, l’olla li tapa els ulls i rep el doble de mal.'],
      ['mandragora', 'Compta els teus rebots: al quart, crida, t’atura en sec i fa mal a tothom que té a prop.'],
      ['porquet_gros', 'Un porquet enorme: envesteix més ample i treu un cor.'],
      ['espantall', 'És de palla i els cops gairebé no hi entren: una carbassa li fa saltar el cap. Encès, crema qui el toca.'],
      ['titella', 'Té dues marques a terra i salta de l’una a l’altra a cada rebot teu. Pica tot el que té al voltant.'],
      ['cavaller', 'El primer cop de cada tir fa sonar la campana: queda atordit, però tots els altres fan un pas cap a tu.'],
      ['cavaller_gros', 'La campana més grossa: no s’atordeix i, un torn sí i un no, el toc arriba molt més lluny.'],
      ['troll', 'Pell de pedra: els cops gairebé no hi entren. Si envesteix cap on falta la barana, a la vora rep el doble.'],
      ['grillo', 'Llança l’argolla en línia recta. Si t’enxampa, el tir següent no te’n pots allunyar fins que el piques.'],
      ['cera', 'Es fon a cada torn i deixa cera, que frena. Un torn crema al voltant i el següent beu vida d’un company.'],
      ['cera_gros', 'Una espelma enorme: el cercle de foc arriba molt més lluny i beu vida de dos companys alhora.'],
      ['carceller', 'Davant de ferro: pica’l per darrere. Si trepitja un rail quan puja la reixa, s’hi queda clavat.'],
    ],
  },
  {
    zone: 'El fons',
    list: [['apagallums', 'A les fosques gairebé no rep mal: encén un fanal i pica’l a la claror.']],
  },
];
export const BEAST_IDS = BESTIARI.flatMap((z) => z.list.map((e) => e[0]));
// La gent del camí (vegeu TROBADES a run.js): surten al còdex quan hi has fet un tracte
export const GENT = [
  ['erico', 'Tothom qui l’ha volgut matar li ha deixat l’arma clavada. En pots arrencar una, que durarà uns combats.'],
  ['casera', 'Porta la casa posada de barret i lloga llits. Qui dorm de franc a la palla es desperta sense or.'],
  ['fornal', 'Un forn que camina. Puja una relíquia al nivell 2, o en fon dues en una de més forta.'],
];
const BOSSES = ['campana', 'flor', 'forjador', 'mirallera', 'cucut_rei', 'rellotger', 'bessons', 'espantall', 'troll', 'carceller'];

const empty = () => ({ e: {}, r: {}, g: {} });
const dexOf = (save) => save.dex || empty();
// Quants enemics i quantes relíquies del còdex ja es coneixen
export const seenBeasts = (save) => BEAST_IDS.filter((id) => id in dexOf(save).e).length;
export const seenRelics = (save) => RELICS.filter((r) => dexOf(save).r[r.id] > 0).length;
// Tractes fets amb algú del camí, i amb quants d'ells se n'ha fet algun
export const dealt = (save, id) => (dexOf(save).g || {})[id] || 0;
export const seenFolk = (save) => GENT.filter(([id]) => dealt(save, id)).length;
// El que el còdex pot ensenyar de qualsevol enemic, trobat o no (per a la silueta)
export const sheet = (id) => ENEMIES[id];
// Fitxa d'un enemic per al còdex: null si encara no s'ha trobat
export function beast(save, id) {
  const d = dexOf(save);
  if (!(id in d.e) || !ENEMIES[id]) return null;
  const e = ENEMIES[id];
  return { id, name: e.name, sprite: e.sprite, kills: d.e[id], boss: !!e.phase2, elite: !!e.elite && !e.phase2 };
}

// Passa al desat el que la partida ha vist: enemics trobats (`run.seen`), vençuts (`run.slain`) i relíquies agafades
export function bankDex(save, run) {
  const d = (save.dex = save.dex || empty());
  for (const t of run.seen || []) if (ENEMIES[t] && !ENEMIES[t].link && !(t in d.e)) d.e[t] = 0;
  for (const t in run.slain || {}) if (ENEMIES[t] && !ENEMIES[t].link) d.e[t] = (d.e[t] || 0) + run.slain[t];
  d.g = d.g || {};
  for (const [id] of GENT) if ((run.tractes || {})[id]) d.g[id] = (d.g[id] || 0) + run.tractes[id];
  // Una fusió compta com les dues relíquies de què surt
  for (const x of run.relics || []) for (const id of (RELIC[x] || {}).from || [baseOf(x)]) d.r[id] = (d.r[id] || 0) + 1;
}
// Repara el còdex d'un desat: només el que el joc coneix
export function normalizeDex(raw) {
  const d = empty();
  const num = (x) => (Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0);
  if (raw && typeof raw === 'object') {
    for (const t in raw.e || {}) if (ENEMIES[t]) d.e[t] = num(raw.e[t]);
    for (const r of RELICS) if (num(raw.r && raw.r[r.id]) > 0) d.r[r.id] = num(raw.r[r.id]);
    for (const [id] of GENT) if (num(raw.g && raw.g[id]) > 0) d.g[id] = num(raw.g[id]);
  }
  return d;
}

// Per a proves: omple el còdex a mitges ('mig') o del tot ('ple'), amb unes estadístiques que hi lliguin
export function fillDex(save, how) {
  const full = how === 'ple';
  const d = (save.dex = empty());
  BEAST_IDS.forEach((id, i) => {
    if (full || i % 3 !== 2) d.e[id] = full ? 12 + i * 3 : ENEMIES[id].phase2 ? (i < 8 ? 2 : 0) : 4 + i * 2;
  });
  RELICS.forEach((r, i) => {
    if (full || i % 5 < 2) d.r[r.id] = 1 + (i % 4);
  });
  GENT.forEach(([id], i) => {
    if (full || i < 1) d.g[id] = 3 - i;
  });
  if (full) save.rec.pou = 10;
  save.won = full ? Object.fromEntries(DUNGEONS.map((x) => [x.id, 4])) : { baixada: 1 };
  Object.assign(save.stats, full ? { runs: 40, wins: 16, kills: 2100, best: 11, fons: 2, pactes: 16, mines: 8, nits: 9, albes: 6, viatges: 5 } : { runs: 9, wins: 2, kills: 140, best: 7, fons: 0, pactes: 1 });
}

// Fites: `of(save)` diu fins on s'ha arribat; en arribar a `goal` es pot cobrar el premi, un sol cop: granats o, les més grosses, la clau d’un cofre
const kills = (id) => (save) => dexOf(save).e[id] || 0;
const wins = (save, id) => (save.won && save.won[id]) || 0;
const PLACES = DUNGEONS.filter((d) => !d.at);
const beat = (level) => (save) => PLACES.filter((d) => wins(save, d.id) > level).length;
const well = (save) => (save.rec && save.rec.pou) || 0;
const stat = (k) => (save) => save.stats[k] || 0;
export const FITES = [
  { id: 'campana', name: 'Fora campanes', desc: 'Venç la Campana Vella.', goal: 1, prize: { granats: 15 }, of: kills('campana') },
  { id: 'flor', name: 'Males herbes', desc: 'Venç la Flor del Fang.', goal: 1, prize: { granats: 20 }, of: kills('flor') },
  { id: 'forjador', name: 'Ferro fred', desc: 'Venç el Forjador.', goal: 1, prize: { granats: 25 }, of: kills('forjador') },
  { id: 'mirallera', name: 'Set anys de mala sort', desc: 'Venç la Mirallera.', goal: 1, prize: { granats: 35 }, of: kills('mirallera') },
  { id: 'apagallums', name: 'L’últim fanal', desc: 'Venç l’Apagallums, al fons de tot.', goal: 1, prize: { cofre: 'ferro' }, of: kills('apagallums') },
  { id: 'victoria1', name: 'Primera sortida', desc: 'Acaba una partida.', goal: 1, prize: { granats: 20 }, of: stat('wins') },
  { id: 'victoria5', name: 'Camí après', desc: 'Acaba 5 partides.', goal: 5, prize: { granats: 40 }, of: stat('wins') },
  { id: 'victoria15', name: 'Com a casa', desc: 'Acaba 15 partides.', goal: 15, prize: { granats: 80 }, of: stat('wins') },
  { id: 'torre', name: 'Fora d’hora', desc: 'Venç la Torre del Rellotge.', goal: 1, prize: { granats: 60 }, of: (save) => Math.min(1, wins(save, 'torre')) },
  { id: 'vila', name: 'Fora de temporada', desc: 'Venç la Vila Buida.', goal: 1, prize: { granats: 70 }, of: (save) => Math.min(1, wins(save, 'vila')) },
  { id: 'fosc1', name: 'Més avall', desc: 'Venç un calabós a Infern.', goal: 1, prize: { granats: 60 }, of: beat(2) },
  { id: 'fosc', name: 'Fins on s’acaba', desc: 'Venç tots els calabossos a Infern.', goal: PLACES.length, prize: { cofre: 'or' }, of: beat(2) },
  { id: 'abisme1', name: 'Res a perdre', desc: 'Venç un calabós a Abisme.', goal: 1, prize: { cofre: 'or' }, of: beat(3) },
  { id: 'pou3', name: 'Mal de fondària', desc: 'Supera el tram 3 del Pou.', goal: 3, prize: { granats: 30 }, of: well },
  { id: 'pou6', name: 'On no arriba la corda', desc: 'Supera el tram 6 del Pou.', goal: 6, prize: { granats: 70 }, of: well },
  { id: 'pou10', name: 'Sense fons', desc: 'Supera el tram 10 del Pou.', goal: 10, prize: { cofre: 'or' }, of: well },
  { id: 'mina1', name: 'Primera veta', desc: 'Completa la Mina un dia.', goal: 1, prize: { granats: 15 }, of: stat('mines') },
  { id: 'mina7', name: 'Miner de debò', desc: 'Completa la Mina 7 dies.', goal: 7, prize: { cofre: 'ferro' }, of: stat('mines') },
  { id: 'nit1', name: 'Primera llum', desc: 'Venç un cap final de l’Eixam.', goal: 1, prize: { granats: 30 }, of: stat('albes') },
  { id: 'nit5', name: 'Nits en blanc', desc: 'Venç 5 caps finals de l’Eixam.', goal: 5, prize: { cofre: 'ferro' }, of: stat('albes') },
  { id: 'viatge5', name: 'Camí fet', desc: 'Acaba 5 viatges de l’Eixam.', goal: 5, prize: { cofre: 'or' }, of: stat('viatges') },
  { id: 'enemics100', name: 'Mà trencada', desc: 'Venç 100 enemics.', goal: 100, prize: { granats: 15 }, of: stat('kills') },
  { id: 'enemics500', name: 'Ofici', desc: 'Venç 500 enemics.', goal: 500, prize: { granats: 40 }, of: stat('kills') },
  { id: 'enemics2000', name: 'Plaga de plagues', desc: 'Venç 2.000 enemics.', goal: 2000, prize: { granats: 90 }, of: stat('kills') },
  { id: 'ratxa6', name: 'Carambola', desc: 'Fes una ratxa de 6 rebots.', goal: 6, prize: { granats: 15 }, of: stat('best') },
  { id: 'ratxa10', name: 'Pilota boja', desc: 'Fes una ratxa de 10 rebots.', goal: 10, prize: { granats: 40 }, of: stat('best') },
  { id: 'pacte1', name: 'Paraula donada', desc: 'Compleix un pacte de zona.', goal: 1, prize: { granats: 15 }, of: stat('pactes') },
  { id: 'pacte5', name: 'Bon pagador', desc: 'Compleix 5 pactes de zona.', goal: 5, prize: { granats: 30 }, of: stat('pactes') },
  { id: 'pacte15', name: 'Signatura fàcil', desc: 'Compleix 15 pactes de zona.', goal: 15, prize: { cofre: 'fusta' }, of: stat('pactes') },
  { id: 'gent', name: 'Gent de tracte', desc: 'Fes tractes amb tota la gent del camí.', goal: GENT.length, prize: { cofre: 'fusta' }, of: seenFolk },
  { id: 'reliquies15', name: 'Butxaques plenes', desc: 'Troba 15 relíquies diferents.', goal: 15, prize: { granats: 20 }, of: seenRelics },
  { id: 'reliquies30', name: 'Col·leccionista', desc: 'Troba 30 relíquies diferents.', goal: 30, prize: { granats: 40 }, of: seenRelics },
  { id: 'reliquies', name: 'Vitrina plena', desc: 'Troba totes les relíquies.', goal: RELICS.length, prize: { cofre: 'ferro' }, of: seenRelics },
  { id: 'bestiari', name: 'Coneixes el veïnat', desc: 'Troba tots els enemics del còdex.', goal: BEAST_IDS.length, prize: { cofre: 'fusta' }, of: seenBeasts },
  { id: 'caps', name: 'Cap per cap', desc: 'Venç tots els caps de zona.', goal: BOSSES.length, prize: { cofre: 'fusta' }, of: (save) => BOSSES.filter((b) => kills(b)(save) > 0).length },
  { id: 'herois', name: 'Colla completa', desc: 'Tingues tots els herois.', goal: Object.keys(HEROES).length, prize: { cofre: 'ferrer' }, of: (save) => save.heroes.length },
  { id: 'nivell10', name: 'Mestre d’ofici', desc: `Puja un heroi al nivell ${HERO_MAX}.`, goal: HERO_MAX, prize: { granats: 50 }, of: (save) => Math.max(1, ...Object.values(save.lvl || {})) },
];
export const FITA = Object.fromEntries(FITES.map((f) => [f.id, f]));

// Estat de cada fita: { id, name, desc, prize, n, goal, done, paid } (n i goal ja en la forma que es llegeix)
export function fites(save) {
  return FITES.map((f) => {
    const raw = f.of(save);
    const done = raw >= f.goal;
    const goal = f.total || f.goal;
    return { id: f.id, name: f.name, desc: f.desc, prize: f.prize, n: Math.min(goal, f.show ? f.show(raw) : raw), goal, done, paid: !!(save.fites && save.fites[f.id]) };
  });
}
// Quantes fites es poden cobrar ara mateix
export const claimable = (save) => fites(save).filter((f) => f.done && !f.paid).length;
// Cobra una fita feta. Retorna el premi, o null si no es pot
export function claim(save, id) {
  const f = fites(save).find((x) => x.id === id);
  if (!f || !f.done || f.paid) return null;
  save.fites = save.fites || {};
  save.fites[id] = true;
  return dona(save, f.prize);
}
