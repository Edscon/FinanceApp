// compte.js — qui juga: com ha entrat al joc, el seu nom, el codi per convidar gent i els premis que se'n treuen. Només dades i regles (sense DOM).
// El que lliga tot això amb el compte de Google i amb la gent de debò és a connexio.js.
import { dona } from './monedes.js';

// com: '' mentre no s'ha triat com entrar-hi; després, 'convidat' o 'google'. nom: el que es veu al rànquing. codi: el propi. n: els amics que l'han fet servir.
// cobrats: els premis que ja s'han recollit, un bit cada un. de: el codi d'amic que s'hi ha posat. mirat: ja s'ha mirat si l'enllaç d'instal·lació en portava un.
// nou: ha reiniciat el progrés expressament
export const buit = () => ({ com: '', nom: '', codi: '', n: 0, cobrats: 0, de: '' });

// ---------- El nom ----------

export const NOM_MIN = 3;
export const NOM_MAX = 14;
const PARTS = ['Corb', 'Cendra', 'Boira', 'Xiprer', 'Grèvol', 'Òliba', 'Brasa', 'Molsa', 'Llop', 'Ferro', 'Gebre', 'Ombra', 'Murtra', 'Roure', 'Mussol', 'Sutge', 'Teixó', 'Drac', 'Bruc', 'Foc'];
export const nomNou = (rnd = Math.random) => `${PARTS[Math.floor(rnd() * PARTS.length)]}${1000 + Math.floor(rnd() * 9000)}`;
// El nom net, o null si no val: de 3 a 14 lletres, xifres, punts, guionets o espais, i ha de començar per una lletra o una xifra
export function nomBe(text) {
  const nom = String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  return [...nom].length >= NOM_MIN && [...nom].length <= NOM_MAX && /^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(nom) ? nom : null;
}

// ---------- El codi per convidar ----------

// Vuit signes que no es confonen entre ells (no hi ha ni 0 ni O, ni 1, I o L). L'últim surt dels altres, i així un codi mal copiat es veu de seguida
const SIGNES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ultim = (c) => SIGNES[[...c].reduce((s, x, i) => (s * 7 + SIGNES.indexOf(x) * (i + 3)) % 9973, 5) % SIGNES.length];
export function codiNou(rnd = Math.random) {
  let c = '';
  for (let i = 0; i < 7; i++) c += SIGNES[Math.floor(rnd() * SIGNES.length)];
  return c + ultim(c);
}
export const mostraCodi = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;
// El codi que s'ha escrit, net, o null si no en pot ser cap
export function codiBe(text) {
  const c = String(text || '').toUpperCase().replace(/[\s-]/g, '');
  return c.length === 8 && [...c].every((x) => SIGNES.includes(x)) && c[7] === ultim(c.slice(0, 7)) ? c : null;
}

// ---------- Entrar-hi ----------

// La primera vegada: queda dit com s'hi entra, i ja hi ha un nom i un codi
export function entra(save, com, nom = null, rnd = Math.random) {
  const q = save.compte;
  q.com = com;
  q.nom = nomBe(nom) || q.nom || nomNou(rnd);
  q.codi = q.codi || codiNou(rnd);
  return q;
}
// Com de lluny va una partida: només puja. Serveix per saber quina de dues és la bona
export const avenc = (save) => save.stats.runs + save.stats.nits + save.arena.cops + 5 * Object.values(save.comprats).reduce((a, b) => a + b, 0) + save.obres.n;
export const haEntrat = (save) => !!save.compte.com;
// Canvia el nom. Retorna si valia
export function canviaNom(save, text) {
  const nom = nomBe(text);
  if (nom) save.compte.nom = nom;
  return !!nom;
}

// ---------- Els amics ----------

// Per quants amics (n) hi ha cada premi
export const PREMIS = [
  { n: 1, safirs: 300 },
  { n: 2, granats: 750 },
  { n: 4, safirs: 600 },
  { n: 7, espelmes: 5 },
  { n: 10, granats: 2500 },
  { n: 15, safirs: 2000 },
];
export const PER_CODI = { safirs: 200 }; // el que es dona a qui posa el codi d'un amic, un sol cop
// Els premis amb el que hi falta: { ...premi, fets, a punt, cobrat }
export const premis = (save) => PREMIS.map((p, i) => ({ ...p, i, fets: Math.min(p.n, save.compte.n), fet: save.compte.n >= p.n, cobrat: !!(save.compte.cobrats & (1 << i)) }));
export const pendents = (save) => premis(save).filter((p) => p.fet && !p.cobrat).length;
export function cobra(save, i) {
  const p = premis(save)[i];
  if (!p || !p.fet || p.cobrat) return null;
  save.compte.cobrats |= 1 << i;
  const { n: _, ...premi } = PREMIS[i];
  return dona(save, premi);
}
// Es pot posar aquest codi? '' si sí; si no, per què no
export function perQueNo(save, text) {
  const c = codiBe(text);
  if (save.compte.de) return 'ja';
  if (!c) return 'mal';
  return c === save.compte.codi ? 'teu' : '';
}
// S'ha acceptat el codi d'un amic (vegeu connexio.js): en dona el regal
export function posaCodi(save, text) {
  if (perQueNo(save, text)) return null;
  save.compte.de = codiBe(text);
  return dona(save, { ...PER_CODI });
}

// Repara la part del desat que és d'aquest fitxer. Qui ja jugava no torna a passar per l'entrada: hi és de convidat
export function normalitza(s, raw, num) {
  const q = raw.compte && typeof raw.compte === 'object' ? raw.compte : {};
  s.compte = {
    com: ['convidat', 'google'].includes(q.com) ? q.com : '',
    nom: nomBe(q.nom) || '',
    codi: codiBe(q.codi) || '',
    n: num(q.n),
    cobrats: num(q.cobrats) & ((1 << PREMIS.length) - 1),
    de: codiBe(q.de) || '',
    ...(q.mirat ? { mirat: true } : {}),
    ...(q.nou ? { nou: true } : {}),
  };
  const jugava = num(raw.stats && raw.stats.runs) + num(raw.stats && raw.stats.nits) > 0;
  if (s.compte.com ? !s.compte.nom || !s.compte.codi : jugava) entra(s, s.compte.com || 'convidat');
}
