// Fulls de referència per encarregar il·lustracions dels personatges: cada dibuix actual, amb el número i el nom de
// fitxer que ha de tenir la imatge nova. La llista és art/encarrec/llista.json.
// Ús: node tools/encarrec.cjs   (cal el servidor local: cd web && python3 -m http.server 8765)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'art', 'encarrec');
const { fulls } = JSON.parse(fs.readFileSync(path.join(dir, 'llista.json'), 'utf8'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
  await page.goto((process.env.REBOT_URL || 'http://127.0.0.1:8765/') + 'spritetest.html');
  await page.addStyleTag({ url: '/css/style.css' }); // la lletra del joc
  for (const f of fulls) {
    const url = await page.evaluate(async (f) => {
      const ART = await import('/js/art.js');
      await Promise.all([document.fonts.load('40px "Caveat Brush"'), document.fonts.load('500 20px "Fredoka"')]);
      const W = 380, H = 440, cols = f.cols, rows = Math.ceil(f.items.length / cols);
      const cv = document.createElement('canvas');
      cv.width = cols * W + 40;
      cv.height = rows * H + 110;
      const c = cv.getContext('2d');
      c.fillStyle = '#6d7078';
      c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#fff';
      c.font = '56px "Caveat Brush"';
      c.fillText(f.titol, 36, 72);
      f.items.forEach((it, i) => {
        const x = 20 + (i % cols) * W, y = 100 + Math.floor(i / cols) * H;
        c.fillStyle = '#7c808a';
        c.beginPath();
        c.roundRect(x + 8, y + 8, W - 16, H - 16, 18);
        c.fill();
        const [, , bw, bh] = ART.SPRITES[it.sprite].box;
        const s = ART.sprite(it.sprite, Math.min((W - 40) / bw, (H - 110) / bh), 0);
        // Mateix sentit per a tots: cap a la dreta
        c.save();
        c.translate(x + W / 2, y + 16 + (H - 110) / 2);
        if (it.gira) c.scale(-1, 1);
        c.drawImage(s.cv, -s.cv.width / 2, -s.cv.height / 2);
        c.restore();
        c.textAlign = 'center';
        c.fillStyle = '#fff';
        c.font = `${it.nom.length > 20 ? 28 : 34}px "Caveat Brush"`;
        c.fillText(it.n + '. ' + it.nom, x + W / 2, y + H - 56);
        c.font = '500 19px "Fredoka"';
        c.fillStyle = '#e6e8ee';
        c.fillText(it.fitxer + '.png', x + W / 2, y + H - 28);
        c.textAlign = 'left';
      });
      return cv.toDataURL('image/png');
    }, f);
    fs.writeFileSync(path.join(dir, f.fitxer), Buffer.from(url.split(',')[1], 'base64'));
    console.log(f.fitxer);
  }
  await browser.close();
})();
