// connexio.js — el que surt del joc cap enfora: el compte de Google, el rànquing amb gent de debò i els codis dels amics. I la còpia de la partida al mòbil.
// Tot ho fa l'aplicació d'Android (vegeu aplicacio.js), i només la versió de Google Play. On no hi és no es demana res a Internet, i on hi hauria d'haver gent
// s'hi veuen marques de mostra.
import { app, demana as aLAplicacio, pot } from './aplicacio.js';

let prova = null; // per a les proves: { nom, amics, falla }, i respon aquest fitxer
export const enProva = (o) => (prova = o);
export const hiEs = () => !!prova || pot('jocs'); // el compte i el rànquing
export const hiHaAmics = () => !!prova || pot('amics');

// Demana una cosa i n'espera la resposta: null si no pot, o si triga massa. En entrar amb el compte hi ha una pantalla de Google, i es té més paciència
function demana(que, amb = {}) {
  if (prova) return new Promise((fet) => setTimeout(() => fet(prova.falla ? null : deMostra(que, amb)), 300));
  return aLAplicacio(que, amb, que === 'entra' ? 120000 : undefined);
}
function deMostra(que, amb) {
  if (que === 'entra') return { nom: prova.nom || 'Foguera' };
  if (que === 'codi' || que === 'oblida') return { be: true };
  if (que === 'amics') return { n: +prova.amics || 0 };
  return que === 'llista' ? { L: amb.mostra } : {};
}

// Entra amb el compte de Google. Compleix amb { nom }, o amb null si no s'hi ha pogut entrar
export const entra = () => demana('entra');
// Una llista del rànquing: { L: [{ id, name, v, h, jo }] }, de dalt a baix, o null si no hi ha connexió. mostra: la que hi posen les proves
export const llista = (id, abast, mostra) => demana('llista', prova ? { id, abast, mostra } : { id, abast });
// Hi apunta una marca. h: amb quin heroi s'ha fet
export const puntua = (id, v, h) => (hiEs() ? demana('puntua', { id, v, h }) : Promise.resolve(null));
// Diu que s'ha entrat amb el codi d'un amic. { be }: si el codi existeix
export const codi = (c) => demana('codi', { c });
// Quants amics han fet servir el codi propi: { n }
export const amics = (c) => demana('amics', { c });
// Esborra tot el que hi ha dels codis d'amic a Internet: el propi, el que s'ha fet servir i l'usuari sense nom. { be }, o null si no s'ha pogut
export const oblida = (c) => demana('oblida', { c });
// Obre la política de privacitat al navegador del mòbil. Només hi és si l'aplicació en porta l'adreça
export const teFull = () => pot('privadesa');
export const obreFull = () => aLAplicacio('privadesa');
// El codi de l'enllaç amb què s'ha instal·lat el joc, si venia d'un amic. '' si no en venia, i null si no s'ha pogut saber
export const deLEnllac = async () => {
  const r = pot('amics') ? await demana('enllac') : null;
  return r ? r.c || '' : null;
};

// ---------- La còpia de la partida ----------

// A Android, la partida també es guarda en un fitxer de l'aplicació. És l'únic que entra a la còpia de seguretat que el mateix Android fa al compte de Google
// del mòbil: en instal·lar el joc en un altre, torna sola. No cal connexió ni cap permís
const ESPERA = 1500;
let text = null;
let t = 0;
// ja: se'n va, o s'acaba de pagar una cosa. No s'espera a res
export function buida(ja = false) {
  clearTimeout(t);
  t = 0;
  const a = app();
  if (text !== null && a && a.guarda) a.guarda(text);
  if (text !== null) perPujar = text;
  text = null;
  puja(ja);
}
export function copia(nou) {
  const a = app();
  if (!a || !a.guarda) return;
  text = nou;
  if (!t) t = setTimeout(() => buida(), ESPERA);
}
export function deLaCopia() {
  const a = app();
  try {
    return (a && a.guardat && a.guardat()) || null;
  } catch (_) {
    return null;
  }
}

// I a qui ha entrat amb el seu compte de Google se li desa allà, i la troba a qualsevol mòbil. avenc(): com de lluny va, que és el que mira Google si dos
// mòbils n'han desat una alhora
const CADA = 60000; // no cal fer-ho a cada moneda
let avenc = null;
let pujat = 0;
let perPujar = null;
export const alNuvol = (fn) => (avenc = fn);
export const desaAlNuvol = () => !!avenc;
function puja(ja) {
  if (!avenc || perPujar === null || (!ja && Date.now() - pujat < CADA)) return;
  pujat = Date.now();
  demana('desa', { text: perPujar, avenc: avenc() });
  perPujar = null;
}
// La partida del compte: un text, '' si encara no n'hi ha cap, o null si no s'ha pogut saber
export const nuvol = async () => {
  const r = hiEs() ? await demana('nuvol') : null;
  return r ? r.text || '' : null;
};
export const teCopia = () => !!(app() && app().guarda);

// Obre el menú de compartir del mòbil amb un text. Si no n'hi ha, el copia. Retorna 'obert', 'copiat' o ''
export async function comparteix(que) {
  const a = app();
  if (a && a.comparteix) {
    a.comparteix(que);
    return 'obert';
  }
  if (navigator.share) {
    try {
      await navigator.share({ text: que });
      return 'obert';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'obert'; // s'ha obert i s'ha tancat
    }
  }
  return (await posaAlRetalls(que)) ? 'copiat' : '';
}
export async function posaAlRetalls(que) {
  try {
    await navigator.clipboard.writeText(que);
    return true;
  } catch (_) { /* sense permís: es prova a l'antiga */ }
  const x = document.createElement('textarea');
  x.value = que;
  x.style.cssText = 'position:fixed;opacity:0';
  document.body.append(x);
  x.select();
  let be = false;
  try {
    be = document.execCommand('copy');
  } catch (_) { /* no es pot copiar */ }
  x.remove();
  return be;
}
