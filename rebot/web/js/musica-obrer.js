// musica-obrer.js — fa les mostres dels instruments i dels efectes en un altre fil i les va enviant (vegeu `obrer` a audio.js).
import { mostra, FONTS } from './musica.js';
import { mostraCop } from './cops.js';

onmessage = ({ data }) => {
  for (const [i, m] of data) {
    const d = FONTS[i] ? mostra(i, m) : mostraCop(i, m);
    postMessage([i, m, d], [d.buffer]);
  }
};
