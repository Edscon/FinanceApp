// Dibuixa la icona de l'aplicació amb l'art del joc i la desa a totes les mides d'Android.
// Ús: node tools/icona.cjs   (cal el servidor local: cd web && python3 -m http.server 8765)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
const res = path.join(__dirname, '..', 'android', 'res');
const LEGACY = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
const LAYER = { xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 }; // capa del davant de la icona adaptativa (108 dp); el fons és res/drawable/ic_fons.xml

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
  await page.goto(base + 'spritetest.html');
  // kind: 'heroi' (capa del davant, transparent), 'mono' (la mateixa, d'un sol color, per a les icones amb tema d'Android 13)
  // o 'sencera' (icona clàssica)
  const draw = (size, kind) =>
    page.evaluate(
      async ([size, kind]) => {
        const ART = await import('/js/art.js');
        await (await import('/js/imatges.js')).loadImages();
        const cv = document.createElement('canvas');
        cv.width = cv.height = size;
        const c = cv.getContext('2d');
        const whole = kind === 'sencera' || kind === 'botiga';
        if (kind === 'sencera') {
          // Quadrat de cantons arrodonits
          const r = size * 0.2;
          c.beginPath();
          c.moveTo(r, 0);
          c.arcTo(size, 0, size, size, r);
          c.arcTo(size, size, 0, size, r);
          c.arcTo(0, size, 0, 0, r);
          c.arcTo(0, 0, size, 0, r);
          c.closePath();
          c.clip();
        }
        if (whole) {
          c.fillStyle = '#15141a';
          c.fillRect(0, 0, size, size);
          // Llum del fanal i ombra a les vores
          let g = c.createRadialGradient(size * 0.5, size * 0.52, 0, size * 0.5, size * 0.52, size * 0.5);
          g.addColorStop(0, 'rgba(98,234,255,0.36)');
          g.addColorStop(0.55, 'rgba(60,110,130,0.10)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, size, size);
          g = c.createRadialGradient(size * 0.5, size * 0.5, size * 0.3, size * 0.5, size * 0.5, size * 0.74);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(1, 'rgba(0,0,0,0.62)');
          c.fillStyle = g;
          c.fillRect(0, 0, size, size);
        }
        if (kind !== 'fons') {
          // L'heroi, centrat. A la capa adaptativa ha de cabre dins el cercle central (el 61 %).
          const def = ART.SPRITES.fanaler;
          const [, , bw, bh] = def.body || def.box;
          const fit = (whole ? 0.8 : 0.58) * size;
          const scale = fit / Math.max(bw, bh);
          const s = ART.sprite('fanaler', scale, 0);
          const x = (size - s.cv.width) / 2;
          const y = (size - s.cv.height) / 2 + size * (whole ? 0.02 : 0.01);
          // (amb una il·lustració, es centra la figura i no el marge que deixa per a la claror)
          const [ox, oy, ow, oh] = def.box;
          const dx = def.body ? (ox + ow / 2 - (def.body[0] + bw / 2)) * scale : 0;
          const dy = def.body ? (oy + oh / 2 - (def.body[1] + bh / 2)) * scale : 0;
          c.drawImage(s.cv, x + dx, y + dy);
        }
        if (kind === 'mono') {
          // D'un sol color: la roba i la llum queden plenes; la foscor de la caputxa i les línies, buides
          const d = c.getImageData(0, 0, size, size);
          for (let i = 0; i < d.data.length; i += 4) {
            const l = Math.max(d.data[i], d.data[i + 1], d.data[i + 2]) / 255;
            const k = Math.min(1, Math.max(0, (l - 0.3) / 0.22));
            d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
            // La claror del fanal és mig transparent: en un sol color només faria una taca
            d.data[i + 3] = d.data[i + 3] < 150 ? 0 : Math.round(d.data[i + 3] * k * k * (3 - 2 * k));
          }
          c.putImageData(d, 0, 0);
        }
        return cv.toDataURL('image/png');
      },
      [size, kind],
    );
  const save = async (file, size, kind) => {
    const url = await draw(size, kind);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  };
  for (const [d, px] of Object.entries(LEGACY)) await save(path.join(res, `mipmap-${d}`, 'ic_launcher.png'), px, 'sencera');
  for (const [d, px] of Object.entries(LAYER)) await save(path.join(res, `mipmap-${d}`, 'ic_launcher_heroi.png'), px, 'heroi');
  for (const [d, px] of Object.entries(LAYER)) await save(path.join(res, `mipmap-${d}`, 'ic_launcher_mono.png'), px, 'mono');
  await save(path.join(__dirname, '..', 'botiga', 'icona-512.png'), 512, 'botiga'); // la fitxa de Google Play: quadrada, sense cantons (els hi posa la botiga)
  await save(path.join(__dirname, '..', 'seguiment', 'shots', '36-icona.png'), 512, 'sencera'); // per a la web de seguiment
  await browser.close();
  console.log('icones desades a android/res');
})();
