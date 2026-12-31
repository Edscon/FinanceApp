// imatges.js — carrega els dibuixos del joc (assets/art/*.webp). Surten de les maquetes de la carpeta `art`: art/al_joc.py els hi posa i
// escriu taula-art.js, que diu quant fan i on tenen els peus. Els grans van cada un en el seu fitxer; els petits, junts en fulls. Aquí tot es
// demana pel nom del dibuix, i no cal saber en quin full és. Què cal a cada lloc del joc, i en quin ordre, és a carregues.js.
import { TAULA, FULLS, PES } from './taula-art.js';
import { SOLES } from './taula-icones.js';

const LLOC = new URL('../assets/art/', import.meta.url).href;
const COPS = 5; // si un fitxer falla tantes tongades seguides, no s'espera més
const ESPERA = [4000, 12000]; // un que ha fallat es torna a demanar al cap de tant i, si ja ha fallat molts cops, de més
// Els que es fan servir a cada fotograma es guarden ja descomprimits: si el navegador els oblida, refer-los atura el joc un moment
const SEMPRE = new Set(['icones_inici', 'icones', 'marcs', 'efectes', 'atacs', 'anima']);
// Un fitxer: { im, ok, espera, blob: tal com ha arribat, obert: descomprimit de moment, falla: quan ha fallat, cops: quantes tongades }
const fets = new Map();
const oients = new Set();

const enFull = (nom) => !!TAULA[nom] && TAULA[nom].length > 5;
const dins = new Map(FULLS.map((f) => [f, []])); // els dibuixos de cada full
for (const nom in TAULA) if (enFull(nom)) dins.get(FULLS[TAULA[nom][5]]).push(nom);

// En quin fitxer és un dibuix: el full on va o, si va sol, el seu
export const fitxer = (nom) => (enFull(nom) ? FULLS[TAULA[nom][5]] : nom);
const fitxers = (noms) => [...new Set(noms.map(fitxer))];
const pes = (f) => PES[f] || 50;

// Avisa cada cop que arriba un dibuix, per qui n'havia desat una versió buida
export const quanArribi = (f) => oients.add(f);

// Es baixa com a dades (blob) perquè només així es pot descomprimir a part: d'una <img>, el navegador en treu els píxels quan es pinta, i
// amb un full gros el joc s'atura una bona estona. Si no es pot (fitxer obert del disc, un visor que no ho deixa), es fa amb una <img> i prou.
let perDades = typeof fetch === 'function' && typeof createImageBitmap === 'function' && /^http/.test(LLOC);
const daImatge = (src, fons) => new Promise((ok, no) => {
  const im = new Image();
  im.decoding = 'async';
  if (fons) im.fetchPriority = 'low';
  im.onload = () => ok(im);
  im.onerror = () => no(new Error(src));
  im.src = src;
});
async function baixa(f, fons) {
  const url = `${LLOC}${f}.webp`;
  if (!perDades) return { im: await daImatge(url, fons) };
  let blob = null;
  try {
    const r = await fetch(url, fons ? { priority: 'low' } : undefined);
    if (r.ok) blob = await r.blob();
    if (SEMPRE.has(f)) return { blob, im: await createImageBitmap(blob) };
    return { blob, im: await daImatge(URL.createObjectURL(blob)) };
  } catch (_) {
    // O no hi ha connexió, i això també fallarà, o aquí les dades no es poden fer servir
    const im = await daImatge(url, fons);
    perDades = false;
    return { im };
  }
}

function demana(f, fons = false) {
  const vell = fets.get(f);
  if (vell && !(vell.falla && performance.now() > vell.falla + ESPERA[vell.cops < COPS ? 0 : 1])) return vell;
  const d = { im: null, ok: false, espera: null, blob: null, obert: null, falla: 0, cops: vell ? vell.cops : 0 };
  fets.set(f, d);
  d.espera = (async () => {
    for (let n = 0; n < 3; n++) {
      if (n) await new Promise((fet) => setTimeout(fet, 350 * n));
      try {
        Object.assign(d, await baixa(f, fons));
        d.ok = true;
        for (const nom of dins.get(f) || [f]) for (const avisa of oients) avisa(nom);
        repassa();
        return true;
      } catch (_) { /* s'hi torna */ }
    }
    d.falla = performance.now();
    d.cops++;
    return false;
  })();
  return d;
}

// La imatge on és un dibuix (el full sencer, si hi va), si ja hi és; si no, la demana i de moment torna null
export function imatge(nom) {
  const d = demana(fitxer(nom));
  return d.ok ? d.obert || d.im : null;
}

// Obre el full d'un dibuix, descomprimit a part, per treure'n uns quants de seguits (vegeu `prepare`, a art.js). N'hi ha un de sol obert cada
// vegada: ocupen molt més que tal com s'han baixat.
let ara = null;
export const esObert = (nom) => !!ara && fets.get(fitxer(nom)) === ara;
export async function obre(nom) {
  if (esObert(nom)) return;
  tancaFull();
  const d = fets.get(fitxer(nom));
  if (!d || !d.ok) return;
  ara = d;
  if (d.blob && !SEMPRE.has(fitxer(nom))) d.obert = await createImageBitmap(d.blob).catch(() => null);
}
export function tancaFull() {
  if (ara && ara.obert) ara.obert.close();
  if (ara) ara.obert = null;
  ara = null;
}
// El terra del mapa on es juga també es pinta a cada fotograma: es té descomprimit mentre dura el mapa
let terra = null;
export async function fixa(nom) {
  const f = fitxer(nom);
  const d = demana(f);
  if (d === terra) return;
  if (terra && terra.obert) terra.obert.close();
  if (terra) terra.obert = null;
  terra = d;
  await d.espera;
  if (!d.blob || terra !== d) return;
  const im = await createImageBitmap(d.blob).catch(() => null);
  if (terra === d) d.obert = im;
  else if (im) im.close();
}
export function hiEs(nom) {
  const d = fets.get(fitxer(nom));
  return !!d && d.ok;
}

// El que es pinta un sol cop (un cofre, un retrat, el fons d'una pantalla) espera aquí fins que hi ha tots els dibuixos que li calen. Si algun falla, es
// torna a demanar tantes vegades com calgui: una estona sense connexió no hi ha de deixar cap forat. `node`: l'element on es pinta, si n'hi ha
const esperen = new Set();
let rellotge = 0;
const totsHiSon = (F) => F.every((f) => fets.has(f) && fets.get(f).ok);
export function quanHiSiguin(noms, fes, node = null) {
  const F = fitxers(noms);
  if (totsHiSon(F)) return void fes();
  if (node) node.classList.add('arribant');
  esperen.add({ F, fes, node });
  F.forEach((f) => demana(f));
  if (!rellotge) rellotge = setInterval(repassa, 1000);
}
function repassa() {
  for (const q of esperen) {
    if (!totsHiSon(q.F)) {
      q.F.forEach((f) => demana(f));
      continue;
    }
    esperen.delete(q);
    if (q.node) q.node.classList.remove('arribant');
    q.fes();
  }
  if (esperen.size > 400) for (const q of esperen) if (q.node && !q.node.isConnected) esperen.delete(q); // molta estona sense connexió: els que ja no es veuen
  if (esperen.size || !rellotge) return;
  clearInterval(rellotge);
  rellotge = 0;
}
// Torna la connexió: el que havia fallat es demana de seguida
if (typeof addEventListener === 'function') {
  addEventListener('online', () => {
    for (const d of fets.values()) if (d.falla) d.falla = -1e9;
    repassa();
  });
}
// Un dibuix sencer (un paisatge, una corona) posat en una <img>, o de fons d'un element
const adreca = (f) => {
  const { im } = fets.get(f);
  return im.src || `${LLOC}${f}.webp`;
};
export function imatgeEl(nom, cls = '') {
  const im = document.createElement('img');
  if (cls) im.className = cls;
  im.alt = '';
  im.draggable = false;
  quanHiSiguin([nom], () => (im.src = adreca(nom)));
  return im;
}
export const posaFons = (node, nom) => quanHiSiguin([nom], () => (node.style.backgroundImage = `url("${adreca(nom)}")`));

// Carrega els fitxers d'una llista de dibuixos, uns quants alhora. `avis(k)` rep la part feta, de 0 a 1, segons el que pesen.
export function carrega(noms, avis = null, alhora = 8) {
  const cua = fitxers(noms);
  const total = cua.reduce((t, f) => t + pes(f), 0);
  let fet = 0;
  const fil = async () => {
    while (cua.length) {
      const f = cua.shift();
      await demana(f).espera;
      fet += pes(f);
      if (avis) avis(fet / total);
    }
  };
  return Promise.all(Array.from({ length: Math.min(alhora, cua.length) }, fil));
}

// El que encara no fa falta: es baixa de fons, de pocs en pocs i per ordre, i així no fa esperar el que es demana de debò
const FONS = 3;
let cua = [];
let fils = 0;
function corre() {
  while (fils < FONS && cua.length) {
    const f = cua.shift();
    if (fets.has(f) && !fets.get(f).falla) continue;
    fils++;
    demana(f, true).espera.then((be) => {
      fils--;
      if (!be) setTimeout(() => (cua.push(f), corre()), ESPERA[1]); // sense presses, però que acabi arribant
      corre();
    });
  }
}
// Refà la cua: primer aquests, i després els que ja hi havia
export function deFons(noms) {
  cua = [...new Set([...fitxers(noms), ...cua])];
  corre();
}

// Ja hi és, tot això? Els que han fallat es tornen a demanar; si no hi ha manera, es juga sense
export function tinc(noms) {
  let si = true;
  for (const f of fitxers(noms)) {
    const d = demana(f);
    if (!d.ok && d.cops < COPS) si = false;
  }
  return si;
}
// Quina part en tinc, de 0 a 1, i si hi ha algun fitxer que no arriba (sense connexió)
export function part(noms) {
  const L = fitxers(noms);
  let [fet, total, falla] = [0, 0, false];
  for (const f of L) {
    const d = fets.get(f);
    total += pes(f);
    if (d && d.ok) fet += pes(f);
    else if (d && d.cops) falla = true;
  }
  return { k: total ? fet / total : 1, falla };
}

// Tots els fitxers del joc. Les icones, els marcs, els efectes, els atacs i les cares del rànquing tenen la seva pròpia taula.
export const TOTES = ['icones_inici', 'marcs', 'icones', 'icones_casa', 'icones_equip', 'icones_fos', 'efectes', 'atacs', 'anima', 'cares', 'bustos', ...SOLES, ...new Set(Object.keys(TAULA).map(fitxer))];

// Quant ocupa un dibuix, en unitats del joc i amb l'origen al punt d'on penja: [x, y, amplada, alçada]
export function caixa(nom) {
  const [w, h, k, ox, oy] = TAULA[nom];
  return [-ox / k, -oy / k, w / k, h / k];
}

// Posa un dibuix a (x, y). `s`: escala; `m`: mirall. Torna si s'ha pogut pintar.
export function posa(c, nom, x = 0, y = 0, s = 1, m = false) {
  const im = imatge(nom);
  if (!im) return false;
  const [w, h, k, ox, oy, full, fx, fy] = TAULA[nom];
  c.save();
  c.translate(x, y);
  c.scale(m ? -s : s, s);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  if (full === undefined) c.drawImage(im, -ox / k, -oy / k, w / k, h / k);
  else c.drawImage(im, fx, fy, w, h, -ox / k, -oy / k, w / k, h / k);
  c.restore();
  return true;
}
