// Obre el joc en un navegador sense finestra i executa un guió de prova.
// Ús: node tools/play.cjs <guio.cjs> [consulta] [amplada] [alçada] [escala]
// El guió exporta async (page, shot) => {...}; shot(nom) desa una captura. Qualsevol error a la consola el fa fallar, tret dels que diu
// que espera (exports.tolera, una expressió). Pot exportar també `abans(page, consulta)`, que s'executa abans d'obrir el joc.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [, , script, query = '', w = '360', h = '760', dpr = '3'] = process.argv;
const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
const outDir = process.env.REBOT_OUT || path.join(__dirname, '..', 'seguiment', 'shots');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, hasTouch: true });
  const errors = [];
  const guio = require(path.resolve(script));
  page.on('console', (m) => { if (m.type() === 'error' && !(guio.tolera && guio.tolera.test(m.text()))) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  if (guio.abans) await guio.abans(page, new URLSearchParams(query)); // el que s'ha de posar a la pàgina abans que hi hagi el joc
  // Els recorreguts donen el tutorial per fet, tret dels que el demanen (?tutorial=si)
  const full = /(^|&)tutorial=/.test(query) ? query : `${query}${query ? '&' : ''}tutorial=no`;
  await page.goto(base + 'index.html?' + full);
  await page.waitForFunction(() => window.rebot && (window.rebot.g.s || window.rebot.EIXAM.estat()), null, { timeout: 15000 }).catch(() => errors.push('el joc no ha arrencat'));
  const shot = async (name, opts = {}) => {
    const file = path.join(outDir, name);
    await page.screenshot({ path: file, type: name.endsWith('.jpg') ? 'jpeg' : 'png', quality: name.endsWith('.jpg') ? 88 : undefined, ...opts });
    if (process.env.REBOT_REPASSA) { // i, si es demana, què s'hi veu malament
      for (const f of await require('./repassa.cjs')(page)) fs.appendFileSync(process.env.REBOT_REPASSA, JSON.stringify({ captura: name, mida: `${w}x${h}`, consulta: query, ...f }) + '\n');
    }
    console.log('captura', file);
  };
  try {
    await guio(page, shot);
  } catch (e) {
    errors.push(String(e.stack || e));
  }
  await browser.close();
  if (errors.length) { console.log('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  console.log('ok');
})();
