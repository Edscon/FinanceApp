// anima.cjs [nom …] — pinta els fotogrames d'anima.js i d'anima2.js i els desa, transparents, a ../sortida/anima/<nom>_<i>.png, amb la posició del zero (<nom>_<i>.meta.json).
// FULL=/tmp/x.png: a més, tots junts en una tira, sobre un fons com el del joc, per mirar-los.
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');
const ARREL = path.join(__dirname, '..', '..');
const OUT = path.join(__dirname, '..', 'sortida', 'anima');
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<meta charset=utf8>'); return; }
  const f = path.join(ARREL, path.normalize(u));
  if (!f.startsWith(ARREL) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  const R = await p.evaluate(async (noms) => {
    const { ANIMES: A1, carrega } = await import('/art/tinta/anima.js');
    const { NOUS } = await import('/art/tinta/anima2.js');
    const ANIMES = { ...A1, ...NOUS };
    await carrega();
    const out = [];
    for (const nom of noms.length ? noms : Object.keys(ANIMES)) {
      const A = ANIMES[nom];
      const k = A.k * 2; // el doble de gros, i qui l'ajunta el fa petit
      for (let i = 0; i < A.n; i++) {
        const cv = document.createElement('canvas');
        cv.width = A.U * k;
        cv.height = A.H * k;
        const c = cv.getContext('2d');
        c.scale(k, k);
        c.translate(A.U / 2, A.y0);
        A.fes(c, i);
        out.push({ nom, i, u: cv.toDataURL('image/png'), k, ox: A.U / 2, oy: A.y0 });
      }
    }
    return out;
  }, process.argv.slice(2));
  for (const f of R) {
    fs.writeFileSync(`${OUT}/${f.nom}_${f.i}.png`, Buffer.from(f.u.split(',')[1], 'base64'));
    fs.writeFileSync(`${OUT}/${f.nom}_${f.i}.meta.json`, JSON.stringify({ k: f.k, ox: f.ox, oy: f.oy }));
  }
  if (process.env.FULL) {
    const cols = +process.env.COLS || 5;
    const u = await p.evaluate(async ([L, cols]) => {
      const q = 480;
      const cv = document.createElement('canvas');
      cv.width = q * cols;
      cv.height = q * Math.ceil(L.length / cols);
      const c = cv.getContext('2d');
      c.fillStyle = '#474a55';
      c.fillRect(0, 0, cv.width, cv.height);
      for (const [i, x] of L.entries()) {
        const im = new Image();
        im.src = x;
        await im.decode();
        const s = q / Math.max(im.width, im.height);
        c.drawImage(im, (i % cols) * q, Math.floor(i / cols) * q, im.width * s, im.height * s);
        c.strokeStyle = '#6a6e7a';
        c.strokeRect((i % cols) * q, Math.floor(i / cols) * q, q, q);
      }
      return cv.toDataURL('image/png');
    }, [R.map((f) => f.u), cols]);
    fs.writeFileSync(process.env.FULL, Buffer.from(u.split(',')[1], 'base64'));
  }
  console.log(`${R.length} fotogrames`);
  await b.close();
  srv.close();
})();
