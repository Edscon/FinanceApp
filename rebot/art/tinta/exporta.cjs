// exporta.cjs carpeta_de_sortida k gruix nom nom… — passa a tinta les maquetes fetes (../sortida) i en desa una imatge
// transparent a k píxels per unitat, amb la posició del punt on toquen a terra (<nom>.meta.json).
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');
const ARREL = path.join(__dirname, '..', '..'); // rebot/: el pinzell fa servir la tinta del joc (web/js/ink.js)
const MENA = { '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.html': 'text/html' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<meta charset=utf8>'); return; }
  const f = path.join(ARREL, path.normalize(u));
  if (!f.startsWith(ARREL) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MENA[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
(async () => {
  const [, , out, k, g, ...noms] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  for (const n of noms) {
    const r = await p.evaluate(async ([n, k, g]) => {
      const { carrega, dibuixa } = await import('/art/tinta/volum.js');
      const d = await carrega(n, '/art/sortida');
      const M = 1;
      const cv = document.createElement('canvas');
      cv.width = Math.ceil((d.U + 2 * M) * k);
      cv.height = Math.ceil(((d.H || d.U) + 2 * M) * k);
      const c = cv.getContext('2d');
      c.scale(k, k);
      c.translate(d.U / 2 + M, d.y0 + M);
      dibuixa(c, d, { gruix: g });
      return { u: cv.toDataURL('image/png'), ox: d.U / 2 + M, oy: d.y0 + M };
    }, [n, +k, +g]);
    fs.writeFileSync(`${out}/${n}.png`, Buffer.from(r.u.split(',')[1], 'base64'));
    fs.writeFileSync(`${out}/${n}.meta.json`, JSON.stringify({ k: +k, ox: r.ox, oy: r.oy }));
  }
  await b.close();
  srv.close();
})();
