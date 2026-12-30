// reinici-panell.js — començar de zero: un avís que diu tot el que es perd, amb les xifres de qui juga, i el botó que ho esborra
import { el, button, frame, show, close } from './ui.js';
import * as COMPRES from './compres.js';
import { capsVencuts } from './mapes.js';
import { num } from './i18n.js';

const ESPERA = 700; // un segon toc sense voler no ha de poder esborrar res

// save: la partida d'ara. fes(): l'esborra. torna(): se'n desdiu
export function reinici({ save, fes, torna }) {
  const body = el('div', 'cos de-reinici');
  const caixa = el('div', 'resum');
  frame(caixa, { fill: '#1c1b21', seed: 67 });
  const L = [
    ['Herois', save.heroes.length], ['Peces d’equip', save.equip.peces.length], ['Millores permanents', Object.values(save.mil).reduce((a, b) => a + b, 0)],
    ['Caps finals vençuts', capsVencuts(save)], ['Granats', save.granats], ['Safirs', save.safirs],
  ];
  for (const [k, v] of L) {
    const f = el('div', 'fila');
    f.append(el('span', null, k), el('b', null, num(v)));
    caixa.append(f);
  }
  const no = () => {
    close();
    torna();
  };
  const t0 = performance.now();
  const si = button('Sí, esborra-ho tot', () => {
    if (performance.now() - t0 < ESPERA) return;
    close();
    fes();
  }, 'esborra', { fill: '#8e1f1c', inner: '#ff7a5c', line: 1.6, shade: 0.22, light: 0.08 });
  body.append(el('h2', 'titol', 'Vols reiniciar el progrés?'), el('p', 'sub', 'S’esborraran tots els herois, l’equip, les millores i tot el que has aconseguit. Tornaràs a començar des de zero.'),
    caixa, el('p', 'avis', 'No es pot desfer.'), el('p', 'nota', 'El teu nom i els ajustos es queden com estan.'));
  if (COMPRES.actives()) body.append(el('p', 'nota', 'També es perden els safirs i els lots que has comprat. Els passis que encara durin, no.'));
  body.append(button('No, torna', no), si);
  show(body, 'fosc').back = no;
}
