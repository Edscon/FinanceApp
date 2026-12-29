// musica-obrer.js — fa les mostres dels instruments en un altre fil i les va enviant (vegeu `obrer` a audio.js).
import { mostra } from './musica.js';

onmessage = ({ data }) => {
  for (const [i, m] of data) {
    const d = mostra(i, m);
    postMessage([i, m, d], [d.buffer]);
  }
};
