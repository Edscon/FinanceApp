// Full de les icones de les relíquies, ampliades, per revisar-les (com fitxa.cjs amb els dibuixos).
// Ús, amb el servidor local engegat: node tools/icones.cjs <sortida.png> [ids separats per comes; sense res, totes]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const ids = process.argv[3] || '';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?seed=1');
  await p.waitForFunction(() => window.rebot, null, { timeout: 15000 });
  await p.evaluate(async (ids) => {
    const { icon } = await import('./js/icons.js');
    const { RELICS } = await import('./js/relics.js');
    const list = ids ? ids.split(',') : RELICS.map((r) => r.id);
    document.body.innerHTML = '<div id="g" style="display:grid;grid-template-columns:repeat(' + Math.min(list.length, 8) + ',1fr);gap:8px;padding:12px;background:#201f26;position:fixed;left:0;top:0;width:100%;box-sizing:border-box;z-index:99"></div>';
    const g = document.getElementById('g');
    for (const n of list) {
      const d = document.createElement('div');
      d.style.cssText = 'display:flex;flex-direction:column;align-items:center;color:#bdb6a9;font:11px sans-serif';
      const cv = document.createElement('canvas');
      cv.width = cv.height = 200;
      cv.style.cssText = 'width:100px;height:100px';
      cv.getContext('2d').drawImage(icon(n, 200), 0, 0);
      d.append(cv, n);
      g.append(d);
    }
  }, ids);
  await p.waitForTimeout(300);
  await p.locator('#g').screenshot({ path: out });
  console.log('errors:', errs.length, errs.slice(0, 3).join(' | '));
  await b.close();
})();
