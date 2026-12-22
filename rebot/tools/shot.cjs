// Captura de pantalla d'una pàgina del joc.
// Ús: node tools/shot.cjs <ruta> <sortida.png> [amplada] [alçada] [espera_ms] [escala]
const { chromium } = require('playwright');

const [, , path = 'index.html', out = 'shot.png', w = '360', h = '720', wait = '600', dpr = '3'] = process.argv;
const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
(async () => {
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(base + path);
await page.waitForTimeout(+wait);
await page.screenshot({ path: out });
await browser.close();
if (errors.length) console.log('ERRORS:\n' + errors.join('\n'));
else console.log('ok', out);
})();
