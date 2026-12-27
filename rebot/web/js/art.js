// art.js — personatges i objectes: els dibuixos es carreguen com a imatges (imatges.js) i aquí es posen a la mida de la
// pantalla, es tenyeixen i es col·loquen. Tots miren a la dreta i tenen l'origen (0,0) al punt on toquen a terra.
import { INK, shape, glow, withAlpha } from './ink.js';
import { TAULA } from './taula-art.js';
import { imatge, hiEs, caixa, posa, obre, esObert, tancaFull } from './imatges.js';

export const PAL = {
  ink: INK,
  bone: '#ddd6c6',
  pale: '#bdb6a9',
  stone: '#8d877f',
  slate: '#66636a',
  dusk: '#4a4750',
  shade: '#2f2d35',
  pit: '#121116',
  ember: '#ff5a2b',
  emberHot: '#ffe6b0',
  spirit: '#62eaff',
  spiritHot: '#f0fdff',
  gold: '#f4bb45',
  moss: '#77895a',
  rust: '#9c624a',
  plum: '#6f4c78',
  blood: '#b8262e',
  steel: '#a9c0d6', // l'escut del guardià
  balm: '#8fe07a', // el foc que cura
  balmHot: '#f2ffd8',
  amethyst: '#d9a0ff', // la llum lila de la Geoda
  amethystHot: '#f6e9ff',
  magenta: '#ff6fd8', // nuclis petits: la drusa i el Reflex
  magentaHot: '#ffd3f4',
  glass: '#aeb6d6', // vidre fred dels miralls
  corona: '#8fb4ff', // la corona de l'eclipsi: la llum freda de l'Apagallums
  coronaHot: '#eef4ff',
  lamp: '#ffc45a', // la flama dels fanals de peu
  lampHot: '#fff4cf',
};

// Els dibuixos que es mouen, es toquen o surten a cada fotograma. Les peces de les sales (portes, llums, parets) les col·loca scene.js.
const PECA = /^(sala|porta|llum|paret|dalt|forat|inici|lava|retrat|camp)(_|$)/;
const fer = (nom) => ({
  box: caixa(nom),
  img: nom,
  draw(c) {
    posa(c, nom);
  },
});
export const SPRITES = Object.fromEntries(Object.keys(TAULA).filter((n) => !PECA.test(n)).map((n) => [n, fer(n)]));
SPRITES.cofre = SPRITES.cofre_fusta;
SPRITES.cofre_obert = SPRITES.cofre_fusta_obert;

// La postura d'un personatge: «rata» + «_a» (a punt d'atacar) o «_f» (rebent un cop); els herois, també «_c» i «_d» (una passa i l'altra).
// Si no en té, o encara no ha arribat, el dibuix de sempre.
export function postura(nom, sufix) {
  const p = nom + sufix;
  return SPRITES[p] && hiEs(p) ? p : nom;
}

// Caminant: una passa, els peus junts, l'altra passa, els peus junts. `f`: per on va el pas, en radiants (dues passes per volta)
export function passa(nom, f) {
  const k = Math.cos(f);
  return k > 0.45 ? postura(nom, '_c') : k < -0.45 ? postura(nom, '_d') : nom;
}

// La llum pròpia de cada heroi: la bassa de claror de la pantalla d'inici, l'estela i el retrat
const LLUM = { fanaler: '#62eaff', guilla: '#ffc04a', arna: '#c79bff', roc: '#8dff9a', cremallot: '#ff8a3a', pescallunes: '#ffeaa0', escuder: '#ffb450', carter: '#ff5f4a' };
export const llumDe = (name) => LLUM[name] || PAL.spirit;

function canvas(w, h) {
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

const cache = new Map();
const masks = new Map();
export function clearSprites() {
  cache.clear();
  queue.clear();
  masks.clear();
}

// Retorna un canvas amb el dibuix a l'escala demanada (píxels per unitat). Si encara no ha arribat, un de buit que no es desa.
export function sprite(name, scale) {
  const key = `${name}|${scale}`;
  let s = cache.get(key);
  if (s) return s;
  const def = SPRITES[name];
  const [bx, by, bw, bh] = def.box;
  const cv = canvas(Math.max(1, Math.ceil(bw * scale)), Math.max(1, Math.ceil(bh * scale)));
  s = { cv, ox: -bx, oy: -by, w: cv.width / scale, h: cv.height / scale };
  if (!imatge(def.img)) return s;
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  c.translate(-bx, -by);
  def.draw(c);
  cache.set(key, s);
  return s;
}

// Les mides que caldran es preparen a estones, perquè no hi hagi estrebades. Van per ordre, però els dibuixos d'un mateix full es fan
// seguits: el full es descomprimeix un sol cop.
const TROS = 6; // mil·lèsimes de segon seguides, com a molt, abans de deixar passar el joc
const queue = new Map();
let busy = false;
async function next() {
  const t0 = performance.now();
  while (queue.size && performance.now() - t0 < TROS) {
    let key = null;
    for (const [k, [nom]] of queue) {
      const { img } = SPRITES[nom];
      if (!imatge(img)) continue; // encara no ha arribat
      if (!key) key = k;
      if (esObert(img)) {
        key = k;
        break;
      }
    }
    if (!key) {
      // Tot el que queda és per arribar: s'hi torna d'aquí a una mica
      tancaFull();
      return void setTimeout(next, 150);
    }
    const job = queue.get(key);
    await obre(SPRITES[job[0]].img);
    if (!queue.delete(key)) continue;
    sprite(job[0], job[1]);
    if (job[2]) mask(job[0], job[1], job[2], true);
  }
  if (queue.size) return void setTimeout(next, 8);
  busy = false;
  tancaFull();
}
// `contorn`: i també la silueta d'aquest color, per a qui en porta
export function prepare(name, scale, contorn = null) {
  const key = `${name}|${scale}`;
  if (!SPRITES[name] || (cache.has(key) && (!contorn || masks.has(`${key}|${contorn}|1`)))) return;
  queue.set(key, [name, scale, contorn]);
  if (!busy) {
    busy = true;
    setTimeout(next, 8);
  }
}
// Ja és fet tot el que s'havia de preparar?
export const preparat = () => !queue.size;
// Es queda només els dibuixos d'aquests noms: els altres ja no surten, i ocupen
export function quedaNomes(noms) {
  const L = new Set(noms);
  for (const m of [cache, queue, masks]) for (const key of m.keys()) if (!L.has(key.slice(0, key.indexOf('|')))) m.delete(key);
}

// Una peça que no es mou ni es tenyeix, ja a la mida de la pantalla. `s`: escala; `m`: mirall
export function peca(ctx, name, x, y, s, m, res) {
  const q = sprite(name, res);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m ? -s : s, s);
  ctx.drawImage(q.cv, -q.ox, -q.oy, q.w, q.h);
  ctx.restore();
}

// Silueta d'un dibuix, d'un sol color (centelleigs d'impacte). `hard`: només el cos, sense halos de llum (contorns)
function mask(name, scale, color, hard = false) {
  const key = `${name}|${scale}|${color}|${hard ? 1 : 0}`;
  let m = masks.get(key);
  if (m) return m;
  const s = sprite(name, scale);
  const cv = canvas(s.cv.width, s.cv.height);
  const c = cv.getContext('2d');
  c.drawImage(s.cv, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, cv.width, cv.height);
  if (hard) {
    const img = c.getImageData(0, 0, cv.width, cv.height);
    const px = img.data;
    for (let i = 3; i < px.length; i += 4) px[i] = px[i] > 170 ? 255 : 0;
    c.putImageData(img, 0, 0);
  }
  m = { cv };
  if (hiEs(SPRITES[name].img)) masks.set(key, m);
  return m;
}

// Dibuixa un sprite al món (unitats lògiques), amb gir i deformació opcionals.
export function drawSprite(ctx, name, x, y, o = {}) {
  const { scale = 1, flip = false, sx = 1, sy = 1, rot = 0, alpha = 1, res = 6, pivotY = 0, tint = null, tintA = 0, outline = null, lean = 0 } = o;
  const s = sprite(name, res);
  ctx.save();
  ctx.translate(x, y + pivotY);
  if (rot) ctx.rotate(rot);
  if (lean) ctx.transform(1, 0, -lean, 1, 0, 0); // els peus no es mouen: el cap es decanta
  ctx.scale((flip ? -1 : 1) * scale * sx, scale * sy);
  ctx.translate(0, -pivotY);
  ctx.globalAlpha *= alpha;
  if (outline) {
    // Contorn de color: la silueta, repetida al voltant, per sota del dibuix
    const m = mask(name, res, outline, true).cv;
    const d = 0.62;
    for (let i = 0; i < 8; i++) ctx.drawImage(m, -s.ox + Math.cos((i * Math.PI) / 4) * d, -s.oy + Math.sin((i * Math.PI) / 4) * d, s.w, s.h);
  }
  ctx.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
  if (tint && tintA > 0.01) {
    ctx.globalAlpha *= Math.min(1, tintA);
    ctx.drawImage(mask(name, res, tint).cv, -s.ox, -s.oy, s.w, s.h);
  }
  ctx.restore();
}

// ---------- Retrats ----------
// Cada heroi en un quadre: el seu lloc al fons i la figura gran. Es dibuixa en un full de PORTRAIT.w × PORTRAIT.h unitats.
export const PORTRAIT = { w: 64, h: 84 };
// De mig cos i de prop: el que ha de quedar clar és la cara. `x`, `y`: on queden els peus (per sota del quadre)
const RETRATS = {
  fanaler: { scale: 2.55, x: 26, y: 108 },
  guilla: { scale: 2.5, x: 30, y: 103 },
  arna: { scale: 2.35, x: 26, y: 103 },
  roc: { scale: 2.05, x: 27, y: 92 },
  cremallot: { scale: 2.45, x: 28, y: 104 },
  pescallunes: { scale: 2.35, x: 26, y: 100 },
  escuder: { scale: 2.2, x: 29, y: 96 },
  carter: { scale: 2.5, x: 24, y: 104 },
};
export const hasPortrait = (id) => !!RETRATS[id];
// Les imatges que calen per pintar-lo
export const imatgesRetrat = (id) => [id, 'retrat_' + id];

export function portrait(c, id) {
  const { w, h } = PORTRAIT;
  const d = RETRATS[id] || RETRATS.fanaler;
  const llum = llumDe(id);
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.fillStyle = '#14121a';
  c.fillRect(0, 0, w, h);
  posa(c, 'retrat_' + id, 32, 75.6, 64 / 110); // el lloc de cada heroi (art/maquetes/fig_retrats.py)
  c.fillStyle = 'rgba(10,9,14,0.22)'; // una mica més fosc, que l'heroi se'n desenganxi
  c.fillRect(0, 0, w, h);
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(c, 32, 44, 46, llum, 0.42);
  c.restore();
  posa(c, id, d.x, d.y, d.scale);
  // Vinyeta
  const v = c.createRadialGradient(w / 2, h * 0.5, h * 0.34, w / 2, h * 0.5, h * 0.76);
  v.addColorStop(0, 'rgba(6,5,9,0)');
  v.addColorStop(1, 'rgba(6,5,9,0.8)');
  c.fillStyle = v;
  c.fillRect(0, 0, w, h);
  // Marc a tinta, amb un fil clar per dins
  shape(c, [[2.1, 2.1, 1], [w - 2.1, 2.1, 1], [w - 2.1, h - 2.1, 1], [2.1, h - 2.1, 1]], { fill: null, line: 0.35, seed: 71, stroke: '#6b6774', amp: 0.08, passes: 1 });
  shape(c, [[0.7, 0.7, 1], [w - 0.7, 0.7, 1], [w - 0.7, h - 0.7, 1], [0.7, h - 0.7, 1]], { fill: null, line: 1.5, seed: 72, amp: 0.1 });
  c.restore();
}

export { INK, withAlpha };
