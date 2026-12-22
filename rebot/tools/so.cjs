// Mesura el so sense altaveu: pic i nivell mitjà de cada efecte i de cada música.
// Ús: node tools/so.cjs
const { chromium } = require('playwright');

(async () => {
  const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  await page.goto(base + 'audiotest.html');
  await page.waitForFunction(() => window.mesures, null, { timeout: 120000 }).catch(() => errors.push('no s’ha pogut mesurar'));
  const m = await page.evaluate(() => window.mesures);
  await browser.close();
  if (errors.length || !m) { console.log('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  let bad = 0;
  const row = (kind, name, r, lo, hi) => {
    const flag = r.nan ? 'NaN' : r.peak > hi ? 'massa fort' : r.peak < lo ? 'massa fluix' : '';
    if (flag) bad++;
    console.log(`${kind} ${name.padEnd(12)} pic ${String(r.peak).padStart(6)} dB · mitjà ${String(r.rms).padStart(6)} dB · ~${String(r.zc).padStart(5)} Hz ${flag}`);
  };
  // Els efectes han de sobresortir de la música sense saturar
  for (const [k, r] of Object.entries(m.sfx)) row('so    ', k, r, -28, -4);
  for (const [k, r] of Object.entries(m.mus)) row('música', k, r, -24, -10);
  console.log(bad ? `${bad} nivells fora de marge` : 'tots els nivells dins del marge');
  process.exit(bad ? 1 : 0);
})();
