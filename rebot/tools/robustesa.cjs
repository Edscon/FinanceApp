// Proves de robustesa: què passa quan alguna cosa falla. Fa servir el servidor local (com tools/play.cjs).
//  1. Si falta un fitxer del joc, la pantalla de càrrega ho diu (no es queda carregant per sempre).
//  2. Si un fotograma falla, el joc continua.
//  3. Els avisos de l'aplicació Android (amaga/torna) posen la pausa i fan callar i tornar el so.
// Ús: node tools/robustesa.cjs [captura.jpg]
const { chromium } = require('playwright');

const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
const shotFile = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  const fails = [];
  const must = (ok, msg) => { if (!ok) fails.push(msg); };
  const open = async () => browser.newPage({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 2, hasTouch: true });

  // 1. Falta un fitxer
  let page = await open();
  await page.route('**/js/fx.js', (r) => r.fulfill({ status: 404, body: '' }));
  await page.goto(base + 'index.html');
  await page.waitForSelector('#carrega.error', { timeout: 12000 }).catch(() => fails.push('sense un fitxer, la pantalla de càrrega no avisa'));
  const text = await page.evaluate(() => document.querySelector('#carrega .avis').textContent);
  must(/The game could not be opened/.test(text) && /main\.js|fx\.js/.test(text), `l’avís no diu què passa: ${text}`);
  if (shotFile) await page.screenshot({ path: shotFile, type: 'jpeg', quality: 88 });
  await page.close();

  // Sense cap fallada, l'avís no surt mai
  page = await open();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  await page.goto(base + 'index.html?seed=5');
  await page.waitForFunction(() => window.rebot && window.rebot.g.s && !document.getElementById('carrega'), null, { timeout: 15000 });
  await page.waitForTimeout(9000);
  must((await page.locator('#carrega').count()) === 0 && errors.length === 0, `arrencada normal amb errors: ${errors.join(' | ')}`);

  // 2. Un fotograma que falla
  const t0 = await page.evaluate(() => {
    let n = 0;
    window.rebot.g.banner = { text: '', t: 0, get dur() { if (n++ === 0) throw new Error('fotograma de prova'); return 0.01; } };
    return window.rebot.g.time;
  });
  await page.waitForTimeout(600);
  const t1 = await page.evaluate(() => window.rebot.g.time);
  must(errors.some((e) => e.includes('fotograma de prova')), 'el fotograma de prova no ha fallat');
  must(t1 - t0 > 0.3, `després d’un fotograma fallit el joc s’ha aturat (${(t1 - t0).toFixed(2)} s)`);

  // 3. Avisos de l'aplicació
  await page.tap('#game');
  await page.waitForTimeout(400);
  must(await page.evaluate(() => window.rebot.A.state().running), 'el so no s’ha engegat');
  await page.evaluate(() => window.rebotAmaga());
  await page.waitForTimeout(500);
  must((await page.locator('.ajustos').count()) === 1, 'en amagar l’aplicació no es posa la pausa');
  must(await page.evaluate(() => !window.rebot.A.state().running), 'en amagar l’aplicació el so no calla');
  await page.evaluate(() => window.rebotTorna());
  await page.waitForTimeout(400);
  must(await page.evaluate(() => window.rebot.A.state().running), 'en tornar, el so no es reprèn');
  must((await page.locator('.ajustos').count()) === 1, 'en tornar, la pausa s’hauria de mantenir fins que el jugador continuï');

  await browser.close();
  if (fails.length) { console.log('ERRORS:\n' + fails.join('\n')); process.exit(1); }
  console.log('ok');
})();
