// Il·lustracions dels personatges. Cada imatge que hi ha a la taula substitueix el dibuix fet per codi del mateix nom;
// si una no es pot llegir, es queda el dibuix i el joc continua igual.
import { SPRITES } from './art.js';
import { glow } from './ink.js';
import { IMATGES } from './imatges-taula.js';

// Apagades fins que hi siguin tots els personatges: barrejar els dos estils queda malament.
// Per veure-les abans d'hora: ?illustrats=si
const ACTIVES = false;
const wanted = () => ACTIVES || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('illustrats') === 'si');

const HALO = 1.5; // marge al voltant de la figura

async function load(id) {
  const d = IMATGES[id];
  const img = new Image();
  img.src = new URL(`../assets/personatges/${id}.webp`, import.meta.url).href;
  await img.decode();
  const lights = d.llums || [];
  const x0 = Math.min(d.x, ...lights.map((l) => l[0] - l[2])) - HALO;
  const y0 = Math.min(d.y, ...lights.map((l) => l[1] - l[2])) - HALO;
  const x1 = Math.max(d.x + d.w, ...lights.map((l) => l[0] + l[2])) + HALO;
  const y1 = Math.max(d.y + d.h, ...lights.map((l) => l[1] + l[2])) + HALO;
  SPRITES[id] = {
    still: true, // totes les variants del traç són iguals: només se'n guarda una
    box: [x0, y0, x1 - x0, y1 - y0],
    body: [d.x, d.y, d.w, d.h],
    draw(c) {
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, d.x, d.y, d.w, d.h);
      c.restore();
      // La claror que surt de la llum que porta: per sobre de la figura i cap enfora
      for (const [x, y, r, a, color] of lights) glow(c, x, y, r, color, a);
    },
  };
}

// S'ha de cridar abans de preparar els dibuixos
export async function loadImages(force = false) {
  if (!force && !wanted()) return 0;
  const res = await Promise.allSettled(Object.keys(IMATGES).map(load));
  return res.filter((r) => r.status === 'fulfilled').length;
}
