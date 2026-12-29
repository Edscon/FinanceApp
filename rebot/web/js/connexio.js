// connexio.js — el que surt del joc cap enfora: el compte de Google, el rànquing amb gent de debò i els codis dels amics. I la còpia de la partida al mòbil.
// De moment està apagat: no es demana res a Internet, i on hi hauria d'haver gent s'hi veuen marques de mostra. Quan el joc sigui a Google Play, `ACTIVA` serà
// cert i qui respondrà serà l'aplicació d'Android (window.RebotApp), amb els serveis de Google Play Games.
export const ACTIVA = false;

let prova = null; // per a les proves: { nom, amics, falla }, i respon aquest fitxer
export const enProva = (o) => (prova = o);
export const hiEs = () => ACTIVA || !!prova;

const app = () => (typeof window === 'undefined' ? null : window.RebotApp) || null;

// Demana una cosa a l'aplicació i n'espera la resposta: null si no pot, o si triga massa
const esperes = new Map();
let n = 0;
const PACIENCIA = 12000;
function demana(que, amb = {}) {
  if (prova) return new Promise((fet) => setTimeout(() => fet(prova.falla ? null : deMostra(que, amb)), 300));
  const a = app();
  if (!ACTIVA || !a || !a.demana) return Promise.resolve(null);
  return new Promise((fet) => {
    const id = ++n;
    const acaba = (x) => {
      clearTimeout(t);
      esperes.delete(id);
      fet(x);
    };
    const t = setTimeout(() => acaba(null), PACIENCIA);
    esperes.set(id, acaba);
    window.rebotResposta = (quin, text) => {
      const f = esperes.get(quin);
      if (!f) return;
      try {
        f(text ? JSON.parse(text) : null);
      } catch (_) {
        f(null);
      }
    };
    a.demana(id, que, JSON.stringify(amb));
  });
}
function deMostra(que, amb) {
  if (que === 'entra') return { nom: prova.nom || 'Foguera' };
  if (que === 'codi') return { be: true };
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

// ---------- La còpia de la partida ----------

// A Android, la partida també es guarda en un fitxer de l'aplicació. És l'únic que entra a la còpia de seguretat que el mateix Android fa al compte de Google
// del mòbil: en instal·lar el joc en un altre, torna sola. No cal connexió ni cap permís
const ESPERA = 1500;
let text = null;
let t = 0;
export function buida() {
  clearTimeout(t);
  t = 0;
  const a = app();
  if (text !== null && a && a.guarda) a.guarda(text);
  text = null;
}
export function copia(nou) {
  const a = app();
  if (!a || !a.guarda) return;
  text = nou;
  if (!t) t = setTimeout(buida, ESPERA);
}
export function deLaCopia() {
  const a = app();
  try {
    return (a && a.guardat && a.guardat()) || null;
  } catch (_) {
    return null;
  }
}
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
