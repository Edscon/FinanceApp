// icons.js — les icones del joc. Són en fulls fets amb art/icones.py (el de la pantalla d'inici, el de la resta i el dels motius de les fusions), i les
// dels trets dels herois, soltes; aquí se'n treu la casella que toca, a la mida que es demana. Una icona ocupa sempre un quadrat, amb el dibuix al mig.
//
// La d'un artefacte fos es fa aquí mateix, amb les dels dos: «orbes+tro» és el dibuix del primer, tenyit del color del segon i amb el motiu que el segon
// hi posa, una part al darrere (mb_) i l'altra al davant (mf_). «ganivet~tro» només és tenyida: és per al que vola.
import { ICONES, SOLES, COSTAT, COLS } from './taula-icones.js';
import { imatge, hiEs } from './imatges.js';
import { colorFos } from './eixam-fosos.js';

const LLOC = {}; // nom → [full, casella]
for (const full in ICONES) ICONES[full].forEach((n, i) => (LLOC[n] = [full, i]));
for (const n of SOLES) LLOC[n] = [n, 0]; // les dels trets dels herois, cada una en el seu fitxer
const MIRALL = { fletxa_e: 'fletxa_d' }; // les que són una altra vista de cara al mirall
const cache = new Map();
const MOTIUS = 'icones_fos';
const FORMA = 0.76; // quina part de la casella ocupa el primer, dins del motiu
const TENYIT = 0.42;
const nua = (name) => name.replace('+', '');

const llocDe = (name) => LLOC[MIRALL[name] || name];
// [el primer, el segon, si hi va el motiu], si és la d'un de fos
function dosDe(name) {
  const i = name.search(/[+~]/);
  return i > 0 && i < name.length - 1 ? [name.slice(0, i), name.slice(i + 1), name[i] === '+'] : null;
}

export const hasIcon = (name) => (dosDe(name) ? dosDe(name).slice(0, 2).every((id) => !!llocDe(id)) : !!llocDe(nua(name)));
// Els fulls que li calen
export function fullsDe(name) {
  const dos = dosDe(name);
  if (dos) return [llocDe(dos[0])[0], ...(dos[2] ? [MOTIUS] : [])];
  return [llocDe(nua(name))[0], ...(name.endsWith('+') ? [LLOC.plus[0]] : [])];
}
// Ja es pot pintar? Si no, `icon` la torna buida i s'ha de repintar quan arribi el seu full
const iconaAPunt = (name) => fullsDe(name).every(hiEs);

function llenc(w) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, w);
  const cv = document.createElement('canvas');
  cv.width = cv.height = w;
  return cv;
}

// La casella reduïda a `size`. Es redueix a meitats, que així el dibuix no perd la línia quan és petit.
function redueix(im, i, size) {
  let font = im;
  let x = (i % COLS) * COSTAT;
  let y = Math.floor(i / COLS) * COSTAT;
  let w = COSTAT;
  for (;;) {
    const nou = w / 2 >= size ? w / 2 : size;
    const cv = llenc(nou);
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(font, x, y, w, w, 0, 0, nou, nou);
    if (nou === size) return cv;
    font = cv;
    x = y = 0;
    w = nou;
  }
}

// El dibuix d'un, del color d'un altre
function tenyida(id, de, w) {
  const font = icon(id, w);
  const cv = llenc(w);
  const c = cv.getContext('2d');
  c.drawImage(font, 0, 0);
  c.globalCompositeOperation = 'color';
  c.globalAlpha = TENYIT;
  c.fillStyle = colorFos(de);
  c.fillRect(0, 0, w, w);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in';
  c.drawImage(font, 0, 0);
  return cv;
}
function fosa([a, b, motiu], size) {
  if (!motiu) return tenyida(a, b, size);
  const im = imatge(MOTIUS);
  const cv = llenc(size);
  const c = cv.getContext('2d');
  const w = Math.round(size * FORMA);
  const o = (size - w) / 2;
  if (im && LLOC[`mb_${b}`]) c.drawImage(redueix(im, LLOC[`mb_${b}`][1], size), 0, 0);
  c.drawImage(tenyida(a, b, w), o, o);
  if (im && LLOC[`mf_${b}`]) c.drawImage(redueix(im, LLOC[`mf_${b}`][1], size), 0, 0);
  return cv;
}

// La icona `name` en un llenç de px × px. Un «+» al final hi posa la creu daurada del nivell 2.
export function icon(name, px) {
  const size = Math.max(8, Math.round(px));
  const key = `${name}|${size}`;
  let cv = cache.get(key);
  if (cv) return cv;
  const dos = dosDe(name);
  if (dos) {
    cv = fosa(dos, size);
    if (iconaAPunt(name)) cache.set(key, cv);
    return cv;
  }
  const n = nua(name);
  const mes = name.endsWith('+') ? imatge(LLOC.plus[0]) : null;
  const [full, i] = llocDe(n);
  const im = imatge(full);
  if (!im || (name.endsWith('+') && !mes)) return llenc(size);
  cv = redueix(im, i, size);
  if (MIRALL[n]) {
    const m = llenc(size);
    const c = m.getContext('2d');
    c.translate(size, 0);
    c.scale(-1, 1);
    c.drawImage(cv, 0, 0);
    cv = m;
  }
  if (mes) {
    const w = Math.round(size * 0.44);
    cv.getContext('2d').drawImage(redueix(mes, LLOC.plus[1], w), size - w, size - w);
  }
  cache.set(key, cv);
  return cv;
}
