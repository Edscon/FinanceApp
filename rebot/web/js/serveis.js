// serveis.js — els serveis de Google mentre el joc és obert: les compres que encara s'han de lliurar, els anuncis, la partida desada al compte i el codi de
// l'amic que ha enviat l'enllaç. A la versió que no en té (vegeu aplicacio.js), res d'això no fa res. main.js l'engega un cop, i després de cada entrada a
// l'inici crida `alInici`, que és on s'ensenya el que hagi arribat mentrestant.
import { el, button, iconEl, frame, show, close, hubRefresh, isOpen } from './ui.js';
import * as COMPRES from './compres.js';
import * as ANUNCIS from './anuncis.js';
import * as CONNEXIO from './connexio.js';
import * as COMPTE from './compte.js';
import * as SAVE from './save.js';
import { PRODUCTES } from './productes.js';
import { fet } from './venda-panell.js';
import { sola } from './que-es.js';
import { aconseguits } from './monedes-panell.js';
import * as MIS from './missions.js';
import * as PRIV from './privadesa-panell.js';
import { num } from './i18n.js';

// save, desa(), dia() i hiSom(): si ara es veu l'inici, sense res al davant. canvia(text): posa una altra partida al lloc d'aquesta
let o = null;
const arribats = []; // el que s'ha donat i encara no s'ha pogut ensenyar

export function engega(x) {
  o = x;
  COMPRES.engega(o);
  ANUNCIS.quanNoNHiHa(() => sola({ petit: 'Anunci', nom: 'Ara no n’hi ha cap', figura: iconEl('nav_botiga', 46), cos: el('p', null, 'No hi ha cap anunci per veure. Torna-ho a provar d’aquí a una estona.') }));
  ANUNCIS.prepara();
  preus();
  window.rebotPagat = () => comencat && reclama(); // una compra que s'ha acabat de pagar fora del joc
  alInici();
}

// ---------- Les compres ----------

// Els preus del país. Sense connexió no n'hi ha: es tornen a demanar fins que arriben
function preus() {
  if (!COMPRES.reals()) return;
  COMPRES.demanaPreus().then((si) => (si ? !isOpen() && hubRefresh() : setTimeout(preus, 20000)));
}

// (després de començar de zero, també: el passi que encara dura no es perd)
export async function reclama() {
  const L = await COMPRES.pendents();
  if (L) arribats.push(...L);
  alInici();
  return L;
}
// El primer cop que es veu l'inici, i ja se sap qui juga: primer, quina partida és la bona; després, el que hi hagi per lliurar-hi. A l'inrevés, una compra
// podria anar a parar a la partida que es deixa
let comencat = false;
async function comenca() {
  comencat = true;
  await delNuvol();
  await reclama();
}
export function alInici() {
  if (!o || !o.hiSom()) return;
  if (!comencat) return void comenca();
  if (!arribats.length) return void delAmic();
  const { id, got } = arribats.shift();
  const c = { o: { save: o.save, onChange: o.desa } };
  if (!got.passi) fet(c, got, 'compra', 'És el que havies comprat.');
  else {
    const mes = PRODUCTES[id].passi === 'mes';
    hubRefresh();
    sola({ petit: mes ? 'Passi del mes' : 'Passi de temporada', nom: 'Ja és obert', figura: iconEl(mes ? MIS.COLUMNES.find((x) => x.id === id).icon : id, 46), cos: el('p', null, 'És el que havies comprat.') });
  }
}
// Els botons d'Ajustos que depenen dels serveis: [text, valor, què fa]. torna(): torna a obrir Ajustos
export function ajustos(torna) {
  const L = [];
  if (COMPRES.actives()) L.push(['Compres', 'Recupera-les', async () => {
    const r = await reclama();
    if (r && r.length) return;
    sola({ petit: 'Compres', nom: r ? 'Tot és al seu lloc' : 'No hi ha connexió', figura: iconEl('nav_botiga', 46), cos: el('p', null, r ? 'No hi ha cap compra pendent de lliurar.' : 'Google Play no ha respost. Torna-ho a provar més tard.') });
  }]);
  if (ANUNCIS.teOpcions()) L.push(['Privacitat dels anuncis', 'Canvia', () => ANUNCIS.opcions()]);
  L.push(['Privacitat', '›', () => PRIV.obre({ codi: o ? o.save.compte.codi : '', torna })]);
  return L;
}

// ---------- La partida al compte ----------

// En entrar amb el compte, i cada cop que s'obre el joc: si la partida que hi ha desada va més endavant que aquesta, es pot continuar aquella
// Fins que no s'ha llegit la del compte no se n'hi desa cap: la d'un mòbil nou, buida, la trepitjaria
export async function delNuvol() {
  if (o.save.compte.com !== 'google' || CONNEXIO.desaAlNuvol()) return;
  const text = await CONNEXIO.nuvol();
  if (text === null) return;
  const seva = text && SAVE.llegeix(text);
  // En un mòbil nou es posa sola; a qui ha tornat a començar expressament se li pregunta
  if (seva && COMPTE.avenc(seva) > COMPTE.avenc(o.save) && ((!COMPTE.avenc(o.save) && !o.save.compte.nou) || await tria(seva))) {
    o.canvia(text);
    o.save.compte.com = 'google';
  }
  CONNEXIO.alNuvol(() => COMPTE.avenc(o.save));
}
// Compleix amb cert si es vol la del compte
function tria(seva) {
  return new Promise((fet) => {
    const body = el('div', 'cos de-nuvol');
    const fila = (nom, s) => {
      const b = el('div', 'resum');
      frame(b, { fill: '#1c1b21', seed: 61 });
      for (const [k, v] of [['Partides', s.stats.runs + s.stats.nits], ['Herois', s.heroes.length], ['Enemics vençuts', s.stats.kills], ['Safirs', s.safirs]]) {
        const f = el('div', 'fila');
        f.append(el('span', null, k), el('b', null, num(v)));
        b.append(f);
      }
      return [el('h3', null, nom), b];
    };
    const fi = (si) => {
      close();
      fet(si);
    };
    body.append(el('h2', 'titol', 'Dues partides'), el('p', 'sub', 'Al teu compte n’hi ha una que va més endavant. Quina vols continuar?'),
      ...fila('Al compte', seva), button('Continua la del compte', () => fi(true), '', { fill: '#3a3236', marc: 'or' }), ...fila('En aquest mòbil', o.save), button('Continua la d’aquest mòbil', () => fi(false), 'petit'));
    show(body, 'fosc').back = () => fi(false);
  });
}

// ---------- L'enllaç d'un amic ----------

// Si el joc s'ha instal·lat des de l'enllaç d'un amic, el seu codi es posa sol, un cop
let mirant = false;
async function delAmic() {
  if (mirant || o.save.compte.de || o.save.compte.mirat) return;
  mirant = true;
  const c = await CONNEXIO.deLEnllac();
  if (!c || COMPTE.perQueNo(o.save, c)) {
    if (c !== null) o.save.compte.mirat = true;
    return;
  }
  const r = await CONNEXIO.codi(COMPTE.codiBe(c));
  if (!r) return; // sense connexió: es torna a provar quan es torni a obrir el joc
  o.save.compte.mirat = true;
  const g = r.be && COMPTE.posaCodi(o.save, c);
  o.desa();
  if (g && o.hiSom()) aconseguits(g, { nota: 'Gràcies per venir de part d’un amic.', onClose: hubRefresh });
}
