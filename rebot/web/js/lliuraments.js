// lliuraments.js — què es fa amb el desat quan s'ha pagat un producte (vegeu productes.js), sigui d'on sigui. Només regles: qui cobra és compres.js.
import * as BOTIGA from './botiga.js';
import * as CORB from './corb.js';
import * as MISSIONS from './missions.js';
import { PASSI } from './temporada.js';
import { PRODUCTES } from './productes.js';
import { mesDe } from './passis.js';
import { quina } from './temporada.js';
import { dayOf } from './cofres.js';

const passiDe = (id) => ({ mes: MISSIONS, temporada: PASSI })[PRODUCTES[id].passi];
const deCorb = (id) => id === CORB.GUARDIOLA || id.startsWith('corb_');

// Si ara es pot demanar de pagar un producte
export function potPagar(save, id, dia) {
  if (!PRODUCTES[id]) return false;
  if (PRODUCTES[id].passi) return passiDe(id).potPagar(save, id);
  return (deCorb(id) ? CORB : BOTIGA).potPagar(save, id, dia);
}
// Dona un producte ja pagat. Retorna { premi, equip, frags }, { passi: true } si ha obert un passi, o null si aquest passi ja es tenia
export function dona(save, id, dia) {
  if (PRODUCTES[id].passi) return passiDe(id).pagat(save, id) ? { passi: true } : null;
  return (deCorb(id) ? CORB : BOTIGA).pagat(save, id, dia);
}
// Si un passi que es va pagar en aquest moment (en mil·lisegons) encara dura
export function dura(id, quan, dia) {
  const d = dayOf(new Date(quan));
  return PRODUCTES[id].passi === 'mes' ? mesDe(d) === mesDe(dia) : quina(d) === quina(dia);
}
