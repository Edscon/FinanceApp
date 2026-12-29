// temporada.js — el passi de temporada. Cada temporada dura dos mesos i té el seu tema, el seu paisatge, un aspecte per a un heroi i els fragments d'un
// de llegendari. Només dades i regles (sense DOM).
//
// Cada setmana s'obren quatre missions més, i totes es poden fer fins que s'acaba la temporada. Donen punts, i cada cinquanta punts es puja un nivell. No cal
// fer-les totes per arribar al final. El que s'havia guanyat i no s'havia recollit no es perd: es dona sol quan s'acaba.
import { HEROES } from './data.js';
import * as MONEDA from './monedes.js';
import * as FRAG from './fragments.js';
import * as VESTITS from './vestits.js';
import { COFRE_IDS, vellesClaus } from './cofres.js';
import { avanca, buit, fesPassi, mesDe, nomesBons, normalitzaPassi, primerDia } from './passis.js';

// ---------- Les temporades ----------

// vestit: l'aspecte que dona; heroi: el llegendari dels fragments; color: el de la seva llum. Quan s'acaben, tornen a començar per la primera: les noves
// s'afegeixen al final, abans que els toqui
export const TEMPORADES = [
  { id: 'neu', name: 'La gran nevada', vestit: 'neu_fanaler', heroi: 'hivernera', color: '#8fdcff' },
  { id: 'carnaval', name: 'L’última nit de Carnaval', vestit: 'gala_arlequi', heroi: 'dalla', color: '#ffb45a' },
];
const PRIMERA = 12162; // la que comença l'1 de desembre de 2026
export const quina = (dia) => Math.floor((mesDe(dia) + 1) / 2); // de dos mesos en dos mesos: desembre i gener, febrer i març…
export const temporadaDe = (k) => TEMPORADES[(((k - PRIMERA) % TEMPORADES.length) + TEMPORADES.length) % TEMPORADES.length];
export const comenca = (k) => primerDia(2 * k - 1);
export const ultimDia = (k) => primerDia(2 * k + 1) - 1;
export const deSave = (save) => temporadaDe(save.temp.k);

// ---------- Les missions ----------

export const SETMANES = 8;
const M = (que, n, p, text, o = {}) => ({ que, n, p, text, ...o });
// Les quatre de cada setmana: cada cop demanen una mica més
const PER_SETMANA = [
  [M('partida', 5, 40, 'Juga {n} partides.'), M('cofre', 4, 40, 'Obre {n} cofres o gerres.'), M('enemics', 2500, 50, 'Venç {n} enemics.'), M('elits', 15, 50, 'Venç {n} enemics forts.')],
  [M('altars', 8, 40, 'Omple {n} altars a l’Eixam.'), M('masmorra', 3, 40, 'Baixa {n} cops a la masmorra dels safirs.'), M('camp', 30, 50, 'Obre {n} cofres del camp a l’Eixam.'), M('caps', 3, 50, 'Venç {n} caps finals.')],
  [M('arena', 5, 40, 'Juga {n} cops a l’Arena.'), M('puja', 6, 40, 'Fes {n} millores: herois, peces o permanents.'), M('fusions', 6, 50, 'Fes {n} fusions a l’Eixam.'), M('nivell', 25, 50, 'Arriba al nivell {n} en una partida.', { max: true })],
  [M('tranquils', 6, 40, 'Venç {n} monstres tranquils a l’Eixam.'), M('partida', 8, 40, 'Juga {n} partides.'), M('reaccions', 1500, 50, 'Fes {n} reaccions a l’Eixam.'), M('barra', 4, 50, 'Arriba als 100 segells del dia {n} vegades.')],
  [M('cofre', 10, 40, 'Obre {n} cofres o gerres.'), M('compres', 5, 40, 'Compra {n} coses al Mercader de l’Eixam.'), M('enemics', 6000, 50, 'Venç {n} enemics.'), M('elits', 40, 50, 'Venç {n} enemics forts.')],
  [M('masmorra', 5, 40, 'Baixa {n} cops a la masmorra dels safirs.'), M('altars', 15, 40, 'Omple {n} altars a l’Eixam.'), M('caps', 6, 50, 'Venç {n} caps finals.'), M('camp', 60, 50, 'Obre {n} cofres del camp a l’Eixam.')],
  [M('puja', 12, 40, 'Fes {n} millores: herois, peces o permanents.'), M('arena', 8, 40, 'Juga {n} cops a l’Arena.'), M('nivell', 32, 50, 'Arriba al nivell {n} en una partida.', { max: true }), M('fusions', 12, 50, 'Fes {n} fusions a l’Eixam.')],
  [M('tranquils', 10, 40, 'Venç {n} monstres tranquils a l’Eixam.'), M('partida', 12, 40, 'Juga {n} partides.'), M('setmana', 1, 50, 'Arriba als 100 segells de la setmana.'), M('enemics', 10000, 50, 'Venç {n} enemics.')],
];
export const MISSIONS = Object.fromEntries(PER_SETMANA.flatMap((L, s) => L.map((m, i) => [`t${s}_${i}`, { ...m, s }])));
const MISSIO_IDS = Object.keys(MISSIONS);
// Quantes setmanes hi ha obertes, i els dies que falten perquè se n'obri una (comptant des de 0)
export const obertes = (dia) => Math.min(SETMANES, Math.floor((dia - comenca(quina(dia))) / 7) + 1);
export const diesPerSetmana = (s, dia) => Math.max(0, comenca(quina(dia)) + s * 7 - dia);

// ---------- Els premis ----------

export const PER_NIVELL = 50; // punts
export const NIVELLS = 24;
const S = (n) => ({ safirs: n });
const G = (n) => ({ granats: n });
const T = (n) => ({ torxes: n });
const E = (n) => ({ espelmes: n });
const B = (cofre, n = 1) => ({ cofres: Array(n).fill(cofre) }); // les claus d'aquest cofre
const F = (n) => ({ frags: n }); // de l'heroi llegendari de la temporada
// [de franc, passi de cristall, passi negre]
const PREMIS = [
  [B('fusta'), F(1), { vestit: true, ...F(2) }], [T(2), S(300), S(800)], [G(80), G(250), G(600)], [T(3), T(8), T(20)],
  [S(15), S(300), S(800)], [B('fusta'), B('or'), B('or', 2)], [G(100), G(250), G(600)], [B('fang'), B('or'), B('negra')],
  [T(3), S(300), S(800)], [E(1), E(2), E(4)], [G(100), S(300), S(800)], [B('ferro'), F(1), F(2)],
  [S(20), G(300), G(700)], [T(3), S(300), S(800)], [G(120), T(10), T(25)], [B('or'), B('negra'), B('negra')],
  [B('ferrer'), S(300), S(800)], [G(120), B('ferrer'), B('ferrer', 2)], [E(1), S(300), S(800)], [T(4), G(350), G(800)],
  [S(25), S(300), S(800)], [G(150), E(2), E(4)], [B('fang'), B('negra'), B('negra')], [F(1), F(1), F(2)],
];
const NOMS = [['franc', 'De franc'], ['temp1', 'Passi de cristall', 'temp1'], ['temp2', 'Passi negre', 'temp2']];
const ESPECIALS = [0, 11, 23]; // els nivells que es marquen
export const especial = (i) => ESPECIALS.includes(i);
const memoria = {};
// Les tres columnes d'una temporada, amb l'aspecte i l'heroi que hi toquen
export function columnesDe(t) {
  return (memoria[t.id] = memoria[t.id] || NOMS.map(([id, name, icon], c) => ({
    id, name, icon,
    premis: PREMIS.map((f) => ({ ...f[c], ...(f[c].vestit ? { vestit: t.vestit } : {}), ...(f[c].frags ? { frags: [{ id: t.heroi, n: f[c].frags }] } : {}) })),
  })));
}
export const columnes = (save) => columnesDe(deSave(save));
export const totalDe = (save, col, k) => columnes(save)[col].premis.reduce((s, p) => s + (p[k] || 0), 0);

// El que ja no serviria de res es dona en safirs: un aspecte que ja es té, i els fragments d'un heroi que ja és al màxim
export const PER_VESTIT = 500;
export const PER_FRAGMENT = 60;
export function valdria(save, p) {
  const { vestit, frags = [], ...q } = p;
  const L = frags.map((f) => ({ id: f.id, n: Math.min(f.n, FRAG.falten(save, f.id)) }));
  const safirs = (vestit && VESTITS.te(save, vestit) ? PER_VESTIT : 0) + frags.reduce((s, f, i) => s + (f.n - L[i].n) * PER_FRAGMENT, 0);
  return { ...q, ...(safirs ? { safirs: (q.safirs || 0) + safirs } : {}), frags: L.filter((f) => f.n > 0), vestits: vestit && !VESTITS.te(save, vestit) ? [vestit] : [] };
}
// Dona un premi. Retorna { premi, equip, frags, vestits }: el que cal per ensenyar-ho
export function dona(save, p) {
  const { frags, vestits, ...q } = valdria(save, p);
  for (const id of vestits) VESTITS.dona(save, id);
  return { premi: MONEDA.dona(save, q), equip: [], frags: frags.map((f) => FRAG.dona(save, f.id, f.n)), vestits };
}
export function suma(...L) {
  const got = L.filter(Boolean);
  const frags = [];
  for (const f of got.flatMap((g) => g.frags)) {
    const x = frags.find((y) => y.id === f.id);
    if (x) Object.assign(x, { n: x.n + f.n, ara: f.ara, nou: x.nou || f.nou });
    else frags.push({ ...f });
  }
  return { premi: MONEDA.suma(...got.map((g) => g.premi)), equip: [], frags, vestits: got.flatMap((g) => g.vestits) };
}
export const hiHa = (g) => !!g && (Object.values(g.premi).some((v) => (Array.isArray(v) ? v.length : v)) || !!g.frags.length || !!g.vestits.length);

export const PASSI = fesPassi({ lloc: (save) => save.temp.passi, columnes, per: PER_NIVELL, dona, suma });

// ---------- El desat ----------

// k: quina temporada és; ids, n i fetes: les missions obertes, el que se'n porta fet i les recollides; deute: el que es va donar sol en acabar-se l'altra
export const buida = (k = 0) => ({ k, ids: [], n: {}, fetes: [], passi: buit(), deute: null });

// Comença la temporada que toca i obre les missions de la setmana. Un rellotge una mica endarrerit no torna a obrir la d'abans. Retorna si ha canviat res
export function refresca(save, dia) {
  const k = quina(dia);
  let canvi = false;
  if (k === save.temp.k - 1) return false;
  if (k !== save.temp.k) {
    let deute = save.temp.deute;
    if (save.temp.k) {
      cobraMissions(save);
      const got = PASSI.cobraTot(save);
      if (hiHa(got)) deute = deute ? suma(deute, got) : got;
    }
    save.temp = { ...buida(k), deute };
    canvi = true;
  }
  const s = obertes(dia);
  for (const id of MISSIO_IDS) {
    if (MISSIONS[id].s >= s || save.temp.ids.includes(id)) continue;
    save.temp.ids.push(id);
    canvi = true;
  }
  return canvi;
}
// El que es va donar sol, per ensenyar-ho un sol cop
export function deute(save) {
  const d = save.temp.deute;
  save.temp.deute = null;
  return d;
}
export const progress = (save, add) => avanca(save.temp, MISSIONS, add);

// ---------- Recollir ----------

// Les missions obertes: { id, s, text, goal, n, p, done, paid }
export const llista = (save) =>
  save.temp.ids.map((id) => {
    const m = MISSIONS[id];
    const n = Math.min(m.n, save.temp.n[id] || 0);
    return { id, s: m.s, text: m.text, goal: m.n, n, p: m.p, done: n >= m.n, paid: save.temp.fetes.includes(id) };
  });
// Recull una missió feta. Retorna els punts que dona, o 0
export function cobraMissio(save, id) {
  const x = llista(save).find((q) => q.id === id);
  if (!x || !x.done || x.paid) return 0;
  save.temp.fetes.push(id);
  PASSI.guanya(save, x.p);
  return x.p;
}
export const cobraMissions = (save) => llista(save).reduce((s, x) => s + cobraMissio(save, x.id), 0);
export const missionsPendents = (save) => llista(save).filter((x) => x.done && !x.paid).length;
export const pendents = (save) => missionsPendents(save) + PASSI.pendents(save) + (save.temp.deute ? 1 : 0);
// Per a les proves: dona per fetes les primeres missions, fins a sumar aquests punts
export function omple(save, punts) {
  let s = 0;
  for (const id of save.temp.ids) {
    if (s >= punts) break;
    save.temp.n[id] = MISSIONS[id].n;
    s += MISSIONS[id].p;
  }
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  const t = raw.temp;
  s.temp = buida();
  if (!t || typeof t !== 'object' || !num(t.k)) return;
  const q = (s.temp = buida(num(t.k)));
  q.ids = nomesBons(t.ids, (id) => MISSIONS[id]);
  for (const id of q.ids) {
    const n = Math.min(MISSIONS[id].n, num(t.n && t.n[id]));
    if (n) q.n[id] = n;
  }
  q.fetes = nomesBons(t.fetes, (id) => q.ids.includes(id) && q.n[id] >= MISSIONS[id].n);
  if (t.passi && typeof t.passi === 'object') q.passi = normalitzaPassi(t.passi, num, NIVELLS, PER_NIVELL);
  const d = t.deute;
  if (!d || typeof d !== 'object' || !d.premi) return;
  const premi = { cofres: vellesClaus(num(d.premi.claus)) };
  for (const k of MONEDA.MONEDA_IDS) if (num(d.premi[k])) premi[k] = num(d.premi[k]);
  if (Array.isArray(d.premi.cofres)) premi.cofres.push(...d.premi.cofres.filter((id) => COFRE_IDS.includes(id)));
  const frags = (Array.isArray(d.frags) ? d.frags : []).filter((f) => f && HEROES[f.id] && num(f.n)).map((f) => ({ id: f.id, n: num(f.n), abans: num(f.abans), ara: num(f.ara), calen: num(f.calen), nou: !!f.nou }));
  const got = { premi, equip: [], frags, vestits: nomesBons(d.vestits, (id) => VESTITS.VESTITS[id]) };
  if (hiHa(got)) q.deute = got;
}
