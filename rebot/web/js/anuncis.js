// anuncis.js — Els anuncis amb premi. Només en surt un quan qui juga toca un botó que en porta la marca. Si aquesta versió del joc no en té (vegeu aplicacio.js),
// el premi es dona de seguida, i un avís petit diu que és una versió de prova.
import { demana, pot } from './aplicacio.js';
import { tr } from './i18n.js';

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
  if (!hiHa()) {
    deProva();
    return true;
  }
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

// A la versió que no en té: que quedi clar que aquí n'hi anirà un
let nota = null;
function deProva() {
  if (typeof document === 'undefined') return;
  if (nota) nota.remove();
  nota = document.createElement('p');
  nota.className = 'nota-anunci';
  nota.setAttribute('role', 'status');
  nota.textContent = tr('Aquí hi va un anunci. La versió de prova no en té cap.');
  nota.addEventListener('animationend', (e) => e.target.remove());
  document.body.append(nota);
}

// La marca dels botons que porten a un anunci: un cercle negre amb el triangle blanc, a l'esquerra del text
export function marca(boto) {
  const m = document.createElement('span');
  m.className = 'marca-anunci';
  m.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5"/><path d="M15 11.5 29 20 15 28.5Z"/></svg>';
  boto.classList.add('amb-anunci');
  boto.append(m);
}
