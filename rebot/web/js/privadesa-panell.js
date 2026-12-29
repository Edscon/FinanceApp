// privadesa-panell.js — Ajustos › Privacitat: què es desa, on, i qui ho veu. Cada servei només hi surt si aquesta versió el té; a la que s'instal·la a mà no
// n'hi ha cap. El text sencer, el que demana la llei, és a botiga/privadesa: aquí n'hi ha el resum, i un botó que l'obre.
import { el, button, frame, show, close, isOpen } from './ui.js';
import { pot } from './aplicacio.js';
import * as CONNEXIO from './connexio.js';

// [servei que cal, títol, text]. teCopia: a Android, la partida entra a la còpia del mòbil
const PARTS = [
  [null, 'La partida', 'Es desa en aquest mòbil. No es demana cap nom, ni cap correu, ni cap permís.'],
  ['copia', 'La còpia del mòbil', 'Si tens activada la còpia de seguretat d’Android, la partida també hi va, al teu compte de Google.'],
  ['jocs', 'Google Play Games', 'Només si hi entres: hi desa la partida i les teves marques, i els altres jugadors hi veuen el teu nom de jugador.'],
  ['anuncis', 'Anuncis', 'Els posa Google, que fa servir l’identificador d’anuncis del mòbil. Només en surt un quan el demanes tu.'],
  ['compres', 'Compres', 'Les cobra Google Play. El joc no veu mai ni la targeta ni les teves dades.'],
  ['amics', 'Codis d’amic', 'A Internet hi ha el teu codi, qui l’ha fet servir i un número a l’atzar. Cap nom ni cap correu.'],
];
const hiEs = (que) => !que || (que === 'copia' ? CONNEXIO.teCopia() : que === 'amics' ? CONNEXIO.hiHaAmics() : que === 'jocs' ? CONNEXIO.hiEs() : pot(que));

// codi: el propi, o '' si encara no en té. torna: què fa en tancar-se
export function obre({ codi, torna }) {
  const body = el('div', 'cos privadesa');
  body.append(el('h2', 'titol', 'Privacitat'));
  const L = PARTS.filter(([que]) => hiEs(que));
  if (!L.some(([que]) => que && que !== 'copia')) body.append(el('p', 'sub', 'Aquesta versió no envia res a Internet.'));
  const caixa = el('div', 'resum');
  frame(caixa, { fill: '#1c1b21', seed: 71 });
  for (const [, nom, text] of L) {
    const f = el('div', 'part');
    f.append(el('b', null, nom), el('p', null, text));
    caixa.append(f);
  }
  body.append(caixa);
  if (CONNEXIO.teFull()) body.append(button('Llegeix-la sencera', () => CONNEXIO.obreFull(), 'petit'));
  if (CONNEXIO.hiHaAmics()) body.append(esborra(codi));
  const fi = () => {
    close();
    torna();
  };
  body.append(button('Torna', fi));
  show(body, 'fosc').back = fi;
}

// El primer toc pregunta i el segon ho fa. El botó mateix diu com ha anat
function esborra(codi) {
  let pas = 0;
  const diu = el('p', 'sub');
  diu.hidden = true;
  const b = button('Esborra el que hi ha a Internet', async () => {
    if (pas === 2) return;
    if (!pas) {
      pas = 1;
      diu.hidden = false;
      diu.textContent = '';
      diu.append(el('span', null, 'S’esborra el teu codi i qui l’ha fet servir. Els premis que ja tens no es perden.'));
      b.querySelector('span').replaceWith(el('span', null, 'Sí, esborra-ho'));
      return;
    }
    pas = 2;
    b.disabled = true;
    const r = await CONNEXIO.oblida(codi);
    if (!isOpen()) return;
    pas = 0;
    b.disabled = false;
    diu.textContent = '';
    diu.append(el('span', null, r && r.be ? 'Fet: ja no hi ha res teu.' : 'No hi ha connexió. Torna-ho a provar més tard.'));
    if (r && r.be) b.remove();
    else b.querySelector('span').replaceWith(el('span', null, 'Esborra el que hi ha a Internet'));
  }, 'petit');
  const g = el('div', 'esborra');
  g.append(diu, b);
  return g;
}
