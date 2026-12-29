// anuncis.js — Els anuncis amb premi. Només en surt un quan qui juga toca un botó que en porta la marca. Si aquesta versió del joc no en té (vegeu aplicacio.js),
// el premi es dona de seguida i no se'n veu cap.
import { demana, pot } from './aplicacio.js';

export const hiHa = () => pot('anuncis');

// En obrir el joc: es demana el permís que toca, si en cal, i es té el primer anunci a punt. `privacitat`: si s'ha de poder canviar d'opinió als ajustos
let privacitat = false;
export async function prepara() {
  if (!hiHa()) return;
  const r = await demana('prepara', {}, 0);
  privacitat = !!(r && r.privacitat);
}
export const teOpcions = () => privacitat;
export const opcions = () => demana('privacitat', {}, 0);

// motiu: per a què és ('tornar', 'doble'…). Compleix amb cert si s'ha vist sencer, i llavors es dona el premi. Si no n'hi ha cap per veure, `avisa()` ho diu;
// per tornar a la vida, però, es torna igual: qui ha caigut no hi pot fer res, i no ha de perdre la partida per això
let avisa = () => {};
export const quanNoNHiHa = (fn) => (avisa = fn);
let obert = false; // un toc de més no n'ha d'obrir dos
export async function mira(motiu) {
  if (!hiHa()) return true;
  if (obert) return false;
  obert = true;
  const r = await demana('anunci', { motiu }, 0);
  obert = false;
  if (r && r.vist) return true;
  if (r && !r.cap) return false; // s'ha tancat abans d'hora
  if (motiu === 'tornar') return true;
  avisa();
  return false;
}

// La marca dels botons que porten a un anunci: un cercle negre amb el triangle blanc, que surt per la banda esquerra. Sense anuncis, res
export function marca(boto) {
  if (!hiHa()) return;
  const m = document.createElement('span');
  m.className = 'marca-anunci';
  m.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5"/><path d="M15 11.5 29 20 15 28.5Z"/></svg>';
  boto.classList.add('amb-anunci');
  boto.append(m);
}
