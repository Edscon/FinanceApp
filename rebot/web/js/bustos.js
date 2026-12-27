// bustos.js — el bust de cada heroi, per a la graella, i els fragments: un tros de vidre amb l'heroi a dins i la vora del color de la seva raresa.
// Tot és en un full fet amb art/bustos.py.
import { W, H, COLS, VORES, FORAT, BUSTOS } from './taula-bustos.js';
import { imatge, hiEs } from './imatges.js';

export const MIDA_BUST = { w: W, h: H };
export const bustosAPunt = () => hiEs('bustos');
export const teBust = (id) => BUSTOS.includes(id);

function posa(c, i, x, y, w, h) {
  const im = imatge('bustos');
  if (!im) return;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, (i % COLS) * W, Math.floor(i / COLS) * H, W, H, x, y, w, h);
}
export const pintaBust = (c, id, x, y, w, h) => posa(c, VORES + BUSTOS.indexOf(id), x, y, w, h);

// Un fragment: el bust, retallat pel forat del vidre, dues llums que hi rellisquen i la vora
export function pintaFragment(c, id, rar, x, y, w) {
  const h = (w * H) / W;
  const cami = () => {
    c.beginPath();
    FORAT.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * w, y + b * h));
    c.closePath();
  };
  c.save();
  cami();
  c.clip();
  c.fillStyle = '#14121a';
  c.fillRect(x, y, w, h);
  pintaBust(c, id, x + w * 0.09, y + h * 0.09, w * 0.78, h * 0.86);
  c.globalCompositeOperation = 'lighter';
  for (const [a, ample, k] of [[0.3, 0.09, 0.2], [0.46, 0.035, 0.16]]) {
    c.fillStyle = `rgba(255,255,255,${k})`;
    c.beginPath();
    c.moveTo(x + (a + 0.26) * w, y);
    c.lineTo(x + (a + 0.26 + ample) * w, y);
    c.lineTo(x + (a - 0.2 + ample) * w, y + h);
    c.lineTo(x + (a - 0.2) * w, y + h);
    c.fill();
  }
  c.restore();
  posa(c, rar, x, y, w, h);
}
