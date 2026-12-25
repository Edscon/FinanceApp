// save.js — desa la progressió al dispositiu. Si no es pot (mode privat, sense espai), el joc continua igual.
import { newSave, normalize, settleFeats } from './meta.js';

const KEY = 'rebot.desat.v1';

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = normalize(JSON.parse(raw));
      settleFeats(s); // les proeses que ja s'havien fet abans que n'hi hagués
      return s;
    }
  } catch (_) { /* partida nova */ }
  return newSave();
}

export function store(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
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
    return raw ? JSON.parse(raw) : null;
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
    return localStorage.getItem(NIT_KEY);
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
