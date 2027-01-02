// credits-panell.js — Ajustos › Crèdits: de qui és el que no s'ha fet per a aquest joc. Les llicències CC BY i OGA-BY demanen que hi siguin el títol, l'autor,
// la llicència i que s'ha adaptat. La llista sencera, amb els enllaços, és a CREDITS.md.
import { el, button, frame, show, close } from './ui.js';

const BY = 'CC BY 4.0 · creativecommons.org/licenses/by/4.0';
const OFL = 'SIL Open Font License 1.1';
// [apartat, nota, [títol, de qui, llicència]…]
export const CREDITS = [
  ['Música', 'N’hi sona un tros de cada una, adaptat per al joc. La resta és feta per al joc.',
    ['A Darkness Opus', 'Alexandr Zhelanov · soundcloud.com/alexandr-zhelanov', 'OGA-BY 3.0 · static.opengameart.org/OGA-BY-3.0.txt'],
    ['Shamanistic', 'Kevin MacLeod · incompetech.com', BY],
    ['Final Count', 'Kevin MacLeod · incompetech.com', BY]],
  ['Sons', null, ['100 CC0 metal and wood SFX', 'rubberduck · opengameart.org · CC0']],
  ['Lletra', 'Totes dues, repassades amb tinta.', ['Protest Strike', 'The Protest Project Authors', OFL], ['Alegreya Sans', 'The Alegreya Sans Project Authors', OFL]],
];

// torna: què fa en tancar-se
export function obre(torna) {
  const body = el('div', 'cos privadesa credits');
  body.append(el('h2', 'titol', 'Crèdits'));
  CREDITS.forEach(([nom, nota, ...L], i) => {
    const caixa = el('div', 'resum');
    frame(caixa, { fill: '#1c1b21', seed: 81 + i });
    caixa.append(el('h3', null, nom));
    for (const [titol, ...linies] of L) {
      const f = el('div', 'part');
      // Noms propis: es diuen igual en tots els idiomes
      for (const [que, text] of [['b', titol], ...linies.map((t) => ['p', t])]) f.appendChild(document.createElement(que)).textContent = text;
      caixa.append(f);
    }
    if (nota) caixa.append(el('p', 'nota', nota));
    body.append(caixa);
  });
  const fi = () => {
    close();
    torna();
  };
  body.append(button('Torna', fi));
  show(body, 'fosc').back = fi;
}
