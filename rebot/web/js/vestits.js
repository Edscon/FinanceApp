// vestits.js — els aspectes dels herois: el mateix heroi, dibuixat d'una altra manera. Juga exactament igual. Només dades i regles (sense DOM).
// Un aspecte és un dibuix més, amb totes les postures: quan un heroi en duu un, la seva fitxa de data.js en porta el nom (`vesteix`), i tot el joc el dibuixa així.
import { HEROES } from './data.js';

export const VESTITS = {
  neu_fanaler: { heroi: 'fanaler', name: 'Fanaler de la nevada', on: 'Al passi de temporada «La gran nevada».', trail: '#e6f6ff' },
  gala_arlequi: { heroi: 'arlequi', name: 'Arlequí de gala', on: 'Al passi de temporada «L’última nit de Carnaval».', trail: '#ffd890' },
};
export const VESTIT_IDS = Object.keys(VESTITS);
export const delHeroi = (heroi) => VESTIT_IDS.filter((id) => VESTITS[id].heroi === heroi);

export const buits = () => ({ te: [], duu: {} }); // te: els que es tenen; duu: el que porta posat cada heroi
export const te = (save, id) => save.vestits.te.includes(id);
export const quinDuu = (save, heroi) => save.vestits.duu[heroi] || null;

// En dona un, i l'heroi ja se'l posa. Retorna si no es tenia
export function dona(save, id) {
  if (!VESTITS[id] || te(save, id)) return false;
  save.vestits.te.push(id);
  posa(save, VESTITS[id].heroi, id);
  return true;
}
// Posa un aspecte a un heroi, o el de sempre, amb null
export function posa(save, heroi, id = null) {
  if (id && (!te(save, id) || VESTITS[id].heroi !== heroi)) return false;
  if (id) save.vestits.duu[heroi] = id;
  else delete save.vestits.duu[heroi];
  vesteix(save);
  return true;
}

const SEUS = Object.fromEntries(VESTIT_IDS.map((id) => VESTITS[id].heroi).map((h) => [h, { sprite: HEROES[h].sprite, ball: HEROES[h].ball, trail: HEROES[h].trail }]));
// Deixa cada heroi dibuixat amb el que duu en aquest desat
export function vesteix(save) {
  for (const h in SEUS) {
    const id = quinDuu(save, h);
    Object.assign(HEROES[h], id ? { sprite: id, ball: `${id}_bola`, trail: VESTITS[id].trail } : SEUS[h]);
  }
}

// Repara la part del desat que és d'aquest fitxer
export function normalitza(s, raw) {
  const v = raw.vestits;
  s.vestits = buits();
  if (!v || typeof v !== 'object') return;
  if (Array.isArray(v.te)) s.vestits.te = [...new Set(v.te.filter((id) => VESTITS[id]))];
  for (const h in SEUS) if (v.duu && te(s, v.duu[h]) && VESTITS[v.duu[h]].heroi === h) s.vestits.duu[h] = v.duu[h];
}
