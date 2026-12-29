// save.js — desa la progressió al dispositiu. Si no es pot (mode privat, sense espai), el joc continua igual.
import { newSave, normalize, settleFeats } from './meta.js';
import { copia, deLaCopia } from './connexio.js';

const KEY = 'rebot.desat.v1';

// Un heroi pot marxar i deixar el lloc a un altre: el que se n'havia guanyat (nivell, fragments, mestria, marques) passa al nou.
// 0.068: la Guilla se'n va i hi ha l'Arlequí. 0.079: el Pescallunes se'n va i hi ha la Víbria. 0.080: el Gall del penell és ara el Rei d'ossos, i el Núvol, la Gàrgola.
// 0.081: la Teixidora és ara el Nigromant; el Bus, el Botxí; la Cuinera, la Bruixa, i el Barrinaire, el Metge de la pesta.
// 0.082: el Boter és ara el Cavaller errant; el Boletaire, el Soldat esquelet; el Carboner, el Lladre de tombes; l'Escura-xemeneies, la Mercenària; el Moliner, el Monjo negre, i el Pastor, l'Home llop.
const RELLEU = { guilla: 'arlequi', pescallunes: 'vibria', penell: 'rei', nuvol: 'gargola', teixidora: 'nigromant', bus: 'botxi', cuinera: 'bruixa', barrinaire: 'metge',
  boter: 'errant', boletaire: 'soldat', carboner: 'lladre', escura: 'mercenaria', moliner: 'frare', pastor: 'llop' };
export const relleu = (text) => String(text).replace(/"([a-z]+)(_[a-z]+)?"/g, (tot, id, cua) => (Object.hasOwn(RELLEU, id) ? `"${RELLEU[id]}${cua || ''}"` : tot));

export function load() {
  try {
    const raw = localStorage.getItem(KEY) || deLaCopia(); // en un mòbil nou, la que hi ha tornat Android
    if (raw) return deText(raw);
  } catch (_) { /* partida nova */ }
  return newSave();
}
function deText(raw) {
  const s = normalize({ ...JSON.parse(relleu(raw)), compte: JSON.parse(raw).compte }); // el nom de qui juga no és cap heroi: no es toca
  settleFeats(s); // les proeses que ja s'havien fet abans que n'hi hagués
  return s;
}
// La partida que hi ha en un text (la que ve del compte, vegeu serveis.js), o null si no s'entén
export function llegeix(raw) {
  try {
    return deText(raw);
  } catch (_) {
    return null;
  }
}

export function store(save) {
  try {
    const text = JSON.stringify(save);
    copia(text);
    localStorage.setItem(KEY, text);
    return true;
  } catch (_) {
    return false;
  }
}

// La partida en curs: es desa en entrar a cada sala, per reprendre-la si el sistema tanca l'aplicació
const RUN_KEY = 'rebot.partida.v1';

export function storeRun(snap) {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(snap));
  } catch (_) { /* sense desat, la partida continua igual */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    return raw ? JSON.parse(relleu(raw)) : null;
  } catch (_) {
    return null;
  }
}

export function clearRun() {
  try {
    localStorage.removeItem(RUN_KEY);
  } catch (_) { /* res a esborrar */ }
}

// La nit de l'Eixam a mitges: es desa quan l'aplicació s'amaga, en fer pausa i a cada fanal
const NIT_KEY = 'rebot.nit.v1';

export function storeNit(text) {
  try {
    localStorage.setItem(NIT_KEY, text);
  } catch (_) { /* sense desat, la nit continua igual */ }
}

export function loadNit() {
  try {
    const text = localStorage.getItem(NIT_KEY);
    return text ? relleu(text) : null;
  } catch (_) {
    return null;
  }
}

export function clearNit() {
  try {
    localStorage.removeItem(NIT_KEY);
  } catch (_) { /* res a esborrar */ }
}

export function wipe() {
  try {
    localStorage.removeItem(KEY);
  } catch (_) { /* res a esborrar */ }
}
