// save.js — desa la progressió al dispositiu. Si no es pot (mode privat, sense espai), el joc continua igual.
import { newSave, normalize } from './meta.js';

const KEY = 'rebot.desat.v1';

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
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

export function wipe() {
  try {
    localStorage.removeItem(KEY);
  } catch (_) { /* res a esborrar */ }
}
