// imatges.js — carrega els dibuixos del joc (assets/art/*.webp). Surten de les maquetes de la carpeta `art`: art/al_joc.py
// les hi posa i escriu taula-art.js, que diu quant fa cada imatge i on hi té els peus.
import { TAULA } from './taula-art.js';

const LLOC = new URL('../assets/art/', import.meta.url).href;
const fetes = new Map(); // nom → { im, ok, espera, falla }
const oients = new Set();

// Avisa cada cop que arriba un dibuix, per qui n'havia desat una versió buida
export const quanArribi = (f) => oients.add(f);

function demana(nom) {
  let d = fetes.get(nom);
  if (d && !(d.falla && performance.now() > d.falla + 4000)) return d;
  d = { im: null, ok: false, espera: null, falla: 0 };
  fetes.set(nom, d);
  d.espera = new Promise((fet) => {
    const prova = (n) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        d.im = im;
        d.ok = true;
        for (const f of oients) f(nom);
        fet(true);
      };
      im.onerror = () => {
        if (n < 2) return setTimeout(prova, 350 * (n + 1), n + 1);
        d.falla = performance.now();
        fet(false);
        return 0;
      };
      im.src = `${LLOC}${nom}.webp`;
    };
    prova(0);
  });
  return d;
}

// La imatge, si ja hi és; si no, la demana i de moment torna null
export function imatge(nom) {
  const d = demana(nom);
  return d.ok ? d.im : null;
}
export const hiEs = (nom) => !!(fetes.get(nom) && fetes.get(nom).ok);

// Carrega una llista de dibuixos, uns quants alhora. `avis(k)` rep la part feta, de 0 a 1.
export function carrega(noms, avis = null, alhora = 8) {
  const cua = [...new Set(noms)];
  const total = cua.length;
  let fets = 0;
  const fil = async () => {
    while (cua.length) {
      await demana(cua.shift()).espera;
      fets++;
      if (avis) avis(fets / total);
    }
  };
  return Promise.all(Array.from({ length: Math.min(alhora, total) }, fil));
}

// Totes les imatges del joc, i si ja hi són. Les icones i els marcs van junts en una de sola cada un, i no tenen lloc a la taula.
export const TOTES = ['icones', 'marcs', 'efectes', ...Object.keys(TAULA)];
export const totCarregat = () => TOTES.every((n) => fetes.has(n) && (fetes.get(n).ok || fetes.get(n).falla));

// Quant ocupa un dibuix, en unitats del joc i amb l'origen al punt d'on penja: [x, y, amplada, alçada]
export function caixa(nom) {
  const [w, h, k, ox, oy] = TAULA[nom];
  return [-ox / k, -oy / k, w / k, h / k];
}

// Posa un dibuix a (x, y). `s`: escala; `m`: mirall. Torna si s'ha pogut pintar.
export function posa(c, nom, x = 0, y = 0, s = 1, m = false) {
  const im = imatge(nom);
  if (!im) return false;
  const [bx, by, bw, bh] = caixa(nom);
  c.save();
  c.translate(x, y);
  c.scale(m ? -s : s, s);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, bx, by, bw, bh);
  c.restore();
  return true;
}
