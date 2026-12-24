// Full de dibuixos ampliats, per revisar l'art fora del joc. Cal el servidor local (vegeu el README).
// Ús: node tools/fitxa.cjs herois sortida.png [escala] [columnes]    # els herois drets i fets una bola
//     node tools/fitxa.cjs retrats sortida.png [escala] [columnes]   # els retrats il·lustrats
//     node tools/fitxa.cjs guardia,taut sortida.png [escala]         # qualsevol dibuix, pel seu nom
const { chromium } = require('playwright');
const [, , what = 'herois', out = 'fitxa.png', scale, cols] = process.argv;
const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e.message)));
  await p.goto(base + 'index.html');
  const size = await p.evaluate(
    async ({ what, S, cols }) => {
      const A = await import('/js/art.js');
      const { HEROES } = await import('/js/data.js');
      const { carrega } = await import('/js/imatges.js');
      const ids = Object.keys(HEROES);
      const C = cols || (what === 'herois' || what === 'retrats' ? ids.length : what.split(',').length);
      const cv = document.createElement('canvas');
      cv.id = 'fitxa';
      cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
      const c = cv.getContext('2d');
      const bg = () => {
        c.fillStyle = '#1b1a20';
        c.fillRect(0, 0, cv.width, cv.height);
      };
      if (what === 'retrats') {
        await carrega(ids.flatMap(A.imatgesRetrat));
        const { w, h } = A.PORTRAIT;
        cv.width = (w * S + 16) * C + 16;
        cv.height = (h * S + 16) * Math.ceil(ids.length / C) + 16;
        bg();
        ids.forEach((id, i) => {
          c.save();
          c.translate(16 + (i % C) * (w * S + 16), 16 + Math.floor(i / C) * (h * S + 16));
          c.scale(S, S);
          A.portrait(c, id);
          c.restore();
        });
      } else {
        const names = what === 'herois' ? [...ids.map((id) => HEROES[id].sprite), ...ids.map((id) => HEROES[id].ball)] : what.split(',');
        await carrega(names.map((n) => A.SPRITES[n].img));
        const cw = Math.max(...names.map((n) => A.SPRITES[n].box[2])) * S + 20;
        const ch = Math.max(...names.map((n) => A.SPRITES[n].box[3])) * S + 20;
        cv.width = cw * C;
        cv.height = ch * Math.ceil(names.length / C);
        bg();
        names.forEach((n, i) => {
          const [bx, by, bw, bh] = A.SPRITES[n].box;
          c.save();
          c.translate((i % C) * cw + 10 + (cw - 20 - bw * S) / 2, Math.floor(i / C) * ch + 10 + (ch - 20 - bh * S));
          c.scale(S, S);
          c.translate(-bx, -by);
          A.SPRITES[n].draw(c);
          c.restore();
        });
      }
      document.body.append(cv);
      return [cv.width, cv.height];
    },
    { what, S: +(scale || (what === 'retrats' ? 5 : 9)), cols: +(cols || 0) },
  );
  await p.setViewportSize({ width: size[0], height: size[1] });
  await p.locator('#fitxa').screenshot({ path: out });
  await b.close();
  if (errs.length) {
    console.log('ERRORS:\n' + errs.join('\n'));
    process.exit(1);
  }
  console.log(`${out} · ${size.join(' × ')}`);
})();
