// fotogrames.cjs — un atac de L'Eixam, fotograma a fotograma, en una tira: serveix per veure si es mou de debò o si és un sol dibuix estampat.
// Ús: node tools/fotogrames.cjs <sortida.png> <arts, com a ?arts=> [fotogrames] [cada quants seixantens] [costat del retall, en unitats] [consulta de més]
//   ESPERA=tall (comença quan el motor en dona el senyal: tall, reaccio, para…; si no, de seguida)  ENEMICS=6  LLUNY=34  MOU=1 (l'heroi camina)  ULTI=1 (la llança; «ulti=correfoc:2» a la consulta)  ESCALA=2  COLS=8
const { chromium } = require('playwright');
const fs = require('fs');
const [, , out, arts, n = '16', cada = '2', costat = '150', mes = ''] = process.argv;
const ENV = process.env;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: +(ENV.ESCALA || 2) });
  page.on('pageerror', (e) => console.log('ERROR', String(e.stack || e)));
  const fos = arts.startsWith('fusio=') ? arts : `arts=${arts}`;
  await page.goto(`${ENV.REBOT_URL || 'http://127.0.0.1:8940/'}index.html?tutorial=no&mode=eixam&un=si&nit=cementiri&seed=5&fet=no&mercat=no&tranquil=no&indret=no&oberts=tots&${fos}${mes ? `&${mes}` : ''}`);
  await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat() && !document.getElementById('carrega'), null, { timeout: 25000 });
  await page.waitForTimeout(1200);
  const url = await page.evaluate(async (o) => {
    window.requestAnimationFrame = () => 0;
    await new Promise((r) => setTimeout(r, 80));
    const J = window.rebot.EIXAM;
    const X = await import(new URL('js/eixam.js', location.href).href);
    const E = J.estat();
    const { s } = E;
    s.calma = 0;
    s.foes.length = 0;
    s.cofres.length = 0;
    s.clock.spawn = s.clock.flock = s.clock.elite = 1e9;
    for (let i = 0; i < o.enemics; i++) {
      const a = o.angle + (i - (o.enemics - 1) / 2) * o.obre;
      X.entraMostra(s, 'rata', s.hero.x + Math.cos(a) * (o.lluny + (i % 3) * 9), s.hero.y + Math.sin(a) * (o.lluny + (i % 3) * 9), 1e7);
    }
    for (const e of s.foes) e.spd = 0, (e.speed = 0);
    const lloc = s.foes.map((e) => [e.x, e.y]);
    if (o.mou) E.tecles.add('ArrowRight');
    let trobat = !o.espera;
    const visto = {};
    const push = s.events.push;
    s.events.push = function (...a) {
      for (const e of a) { visto[e.t] = (visto[e.t] || 0) + 1; if (o.espera && (e.t === o.espera || (e.t === 'esclat' && e.k === o.espera))) trobat = true; }
      return push.apply(this, a);
    };
    const pas = () => {
      J.tick(1 / 60);
      s.hero.hp = s.hero.maxHp;
      if (!o.mou) s.foes.forEach((e, i) => { if (lloc[i]) [e.x, e.y] = lloc[i]; });
    };
    if (o.ulti) s.ulti.c = 1, (E.llanca = true);
    let k = 0;
    while (!trobat && k++ < 900) pas();
    const cv = document.querySelector('canvas');
    const S = E.S * (cv.width / cv.clientWidth === 1 ? 1 : 1);
    const q = Math.round(o.costat * S);
    const st = document.createElement('canvas');
    const cols = o.cols;
    st.width = q * cols;
    st.height = q * Math.ceil(o.n / cols);
    const c = st.getContext('2d');
    for (let i = 0; i < o.n; i++) {
      const sx = cv.width / 2 + (s.hero.x - E.cam.x) * S - q / 2 + o.dx * S;
      const sy = cv.height / 2 + (s.hero.y - E.cam.y) * S - q / 2 + o.dy * S;
      c.drawImage(cv, sx, sy, q, q, (i % cols) * q, Math.floor(i / cols) * q, q, q);
      c.strokeStyle = '#777';
      c.strokeRect((i % cols) * q, Math.floor(i / cols) * q, q, q);
      for (let j = 0; j < o.cada; j++) pas();
    }
    return { url: st.toDataURL('image/png'), trobat, k, visto, S: E.S, w: cv.width };
  }, { espera: ENV.ESPERA || '', enemics: +(ENV.ENEMICS || 6), lluny: +(ENV.LLUNY || 34), angle: +(ENV.ANGLE || 0), obre: +(ENV.OBRE || 0.42), n: +n, cada: +cada, costat: +costat, mou: !!ENV.MOU, ulti: !!ENV.ULTI, cols: +(ENV.COLS || 8), dx: +(ENV.DX || 0), dy: +(ENV.DY || 0) });
  fs.writeFileSync(out, Buffer.from(url.url.split(',')[1], 'base64'));
  console.log(out, JSON.stringify({ ...url, url: undefined }));
  await browser.close();
})();
