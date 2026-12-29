// masmorra.js — la masmorra dels safirs, vista des de l'inici: el que costa entrar-hi, les entrades d'avui i les marques. Només dades i regles (sense DOM).
// El que passa a dins és a eixam-sala.js. S'hi entra amb una espelma blava, que dura tres minuts. Cada dia hi ha dues entrades d'una espelma; les que
// se'n facin de més, en gasten dues.
import { mesDe } from './monedes.js';
import { progress } from './missions.js';
import { engreixa } from './corb.js';

export const AL_DIA = 2;
export const PREU = [1, 2]; // espelmes: les entrades del dia, i les de més

// dia i n: quantes se n'han fet avui. rec: el màxim de safirs que se n'ha tret. cops: les vegades que s'hi ha entrat
export const buida = () => ({ dia: 0, n: 0, rec: 0, cops: 0 });
export const queden = (save, dia) => (save.sala.dia === dia ? Math.max(0, AL_DIA - save.sala.n) : AL_DIA);
export const preu = (save, dia) => PREU[queden(save, dia) ? 0 : 1];
export const potEntrar = (save, dia) => save.espelmes >= preu(save, dia);
// Gasta l'espelma i compta l'entrada. Retorna si es podia
export function entra(save, dia) {
  if (!potEntrar(save, dia)) return false;
  save.espelmes -= preu(save, dia);
  if (save.sala.dia !== dia) Object.assign(save.sala, { dia, n: 0 });
  save.sala.n++;
  save.sala.cops++;
  return true;
}

// Tanca una partida: dona els safirs i mira si és rècord. n: { safirs, fanals, kills, level }. Retorna { safirs, abans: el rècord que hi havia, record }
export function tanca(save, n) {
  const abans = save.sala.rec;
  save.safirs += n.safirs;
  save.sala.rec = Math.max(abans, n.safirs);
  engreixa(save, { kills: n.kills });
  progress(save, { partida: 1, masmorra: 1, sales: n.fanals, enemics: n.kills, nivell: n.level });
  return { safirs: n.safirs, abans, record: n.safirs > abans };
}
// El botó del final: la meitat més. Retorna els que hi ha sumat
export function mes(save, safirs) {
  const n = mesDe(safirs);
  save.safirs += n;
  return n;
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw, num) {
  const q = raw.sala;
  if (q && typeof q === 'object') s.sala = { dia: num(q.dia), n: num(q.n), rec: num(q.rec), cops: num(q.cops) };
}
