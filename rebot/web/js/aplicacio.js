// aplicacio.js — el pont amb l'aplicació d'Android (window.RebotApp; l'altra banda és a android/src/app/rebot/joc/Pont.java). Al navegador, i a l'APK que
// s'instal·la a mà, no hi ha cap servei de Google: `pot` és fals per a tot, i cada part del joc que en demana un funciona sense.
export const app = () => (typeof window === 'undefined' ? null : window.RebotApp) || null;

// Quins serveis hi ha en aquesta versió: 'compres', 'anuncis', 'jocs' (el rànquing), 'amics' i 'privadesa' (el text sencer). No canvien mentre el joc és obert
let sap = null;
export const oblida = () => (sap = null); // per a les proves
export function pot(que) {
  if (!sap) {
    const a = app();
    let L = '';
    try {
      L = (a && a.sap && a.sap()) || '';
    } catch (_) { /* una versió d'abans */ }
    sap = new Set(String(L).split(',').filter(Boolean));
  }
  return sap.has(que);
}

// Demana una cosa a l'aplicació. Compleix amb el que respon, o amb null si no ho pot fer o si triga més de `paciencia` (0: s'espera sempre, perquè hi ha
// una pantalla de Google al davant i qui juga hi està fent alguna cosa)
const esperes = new Map();
let n = 0;
export const PACIENCIA = 12000;
export function demana(que, amb = {}, paciencia = PACIENCIA) {
  const a = app();
  if (!a || !a.demana) return Promise.resolve(null);
  return new Promise((fet) => {
    const id = ++n;
    let t = 0;
    const acaba = (x) => {
      clearTimeout(t);
      esperes.delete(id);
      fet(x);
    };
    if (paciencia) t = setTimeout(() => acaba(null), paciencia);
    esperes.set(id, acaba);
    window.rebotResposta = respon;
    a.demana(id, que, JSON.stringify(amb));
  });
}
function respon(id, text) {
  const f = esperes.get(id);
  if (!f) return;
  let x = null;
  try {
    x = text ? JSON.parse(text) : null;
  } catch (_) { /* una resposta que no s'entén és com si no n'hi hagués */ }
  f(x);
}
