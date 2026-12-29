// joc.cjs — obre el joc per fer-ne les captures i el vídeo de la botiga: el jugador automàtic el porta, i avança fotograma a fotograma.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const BASE = process.env.REBOT_URL || 'http://127.0.0.1:8765/';

// so: que apunti cada so que faria el joc, i quan (per fer-ne després la banda sonora del vídeo). net: només el camp, sense marcador, palanca ni menú;
// 'palanca', només sense palanca
async function obre({ consulta, idioma, w = 360, h = 720, dpr = 3, so = false, net = false }) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  if (so) {
    await page.addInitScript(() => (window.SO = []));
    await page.route('**/js/audio.js', async (r) => {
      const t = await (await r.fetch()).text();
      const posa = (a, b) => {
        if (!t.includes(a)) throw new Error(`audio.js ha canviat: no hi ha «${a}»`);
        return [a, a + b];
      };
      const canvis = [
        posa('export function play(name, o, gap) {', "\n  if (!callat && window.SO) window.SO.push(['play', window.FOTO || 0, name, o, gap]);"),
        posa('export function music(theme, boss = false) {', "\n  if (window.SO) window.SO.push(['music', window.FOTO || 0, theme, boss]);"),
        posa('export function silenci() {', "\n  if (window.SO) window.SO.push(['silenci', window.FOTO || 0]);"),
      ];
      r.fulfill({ contentType: 'text/javascript', body: canvis.reduce((x, [a, b]) => x.replace(a, () => b), t) });
    });
  }
  if (net) {
    await page.route('**/js/eixam-dibuix.js', async (r) => {
      const t = await (await r.fetch()).text();
      const fora = net === 'palanca' ? '  palanca(E);\n' : '  palanca(E);\n  marcador(E);\n';
      if (!t.includes(fora)) throw new Error('eixam-dibuix.js ha canviat: ja no es dibuixa el marcador al mateix lloc');
      r.fulfill({ contentType: 'text/javascript', body: t.replace(fora, '') });
    });
    // El rètol d'un cap final, només amb el nom: la frase de sota, vista de més a prop, sortiria tallada
    await page.route('**/js/eixam-caps-dibuix.js', async (r) => {
      const t = await (await r.fetch()).text();
      if (!t.includes('if (o.sub) {')) throw new Error('eixam-caps-dibuix.js ha canviat: el rètol del cap final ja no es dibuixa igual');
      r.fulfill({ contentType: 'text/javascript', body: t.replaceAll('(o.sub ?', '(false ?').replace('if (o.sub) {', 'if (false) {') });
    });
  }
  await page.goto(`${BASE}index.html?${consulta}&tutorial=no&dia=20816&nits=${/nits=/.test(consulta) ? '' : 9}&idioma=${idioma}`);
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega') && (window.rebot.g.s || window.rebot.EIXAM.estat()), null, { timeout: 30000 });
  await page.waitForTimeout(700);
  if (net === true) await page.addStyleTag({ content: '.pausa { visibility: hidden !important; }' });
  const R = (fn, ...a) => page.evaluate(fn, ...a);

  // El jugador automàtic de les mesures porta l'heroi i tria les millores
  const pilot = async () => {
    const codi = fs.readFileSync(path.join(__dirname, '..', 'eixam-bot.mjs'), 'utf8').replaceAll("'../web/", `'${BASE}`);
    await R(async (codi) => {
      window.rebot.manual(true);
      const m = await import(URL.createObjectURL(new Blob([codi], { type: 'text/javascript' })));
      const E = (window.E = window.rebot.EIXAM.estat());
      const bot = m.createBot(E.s);
      E.pilot = (s) => {
        s.hero.hp = Math.max(s.hero.hp, Math.ceil(s.hero.maxHp * 0.6)); // que no caigui a mig fer la foto
        return m.think(bot);
      };
      E.auto = m.triaArtefacte;
      E.ultis = () => m.llanca(bot);
    }, codi);
  };
  // Avança `secs` segons, o fins que passi `cond`. La ruleta dels cofres es tanca i se segueix
  const fins = async (secs, cond = 'false') => {
    let n = Math.round(secs * 60);
    while (n > 0) {
      const r = await R(([n, c]) => {
        const f = (0, eval)(`(E) => (${c})`);
        let ok = false;
        let fets = 0;
        window.rebot.steps(n, () => (fets++, (ok = !!f(window.rebot.EIXAM.estat()))) || !!document.querySelector('.vel.on'), true);
        return { ok, fets, obert: !!document.querySelector('.vel.on') };
      }, [n, cond]);
      if (r.ok) return true;
      n -= Math.max(1, r.fets);
      for (let i = 0; i < 40 && (await R(() => !!document.querySelector('.vel.on'))); i++) {
        await page.waitForTimeout(60);
        await R(() => window.rebotBack());
      }
      if (await R(() => !!document.querySelector('.vel.on'))) throw new Error(`queda obert: ${await R(() => document.querySelector('.vel.on').innerText.slice(0, 200))}`);
    }
    return false;
  };
  // Que no surti cap consell escrit
  const senseConsells = () => R(() => {
    const E = window.rebot.EIXAM.estat();
    E.cua.length = 0;
    Object.defineProperty(E, 'avis', { get: () => null, set: () => {} });
  });
  const tanca = async () => {
    await browser.close();
    if (errors.length) throw new Error(errors.join('\n'));
  };
  return { page, R, BASE, pilot, fins, senseConsells, tanca };
}
module.exports = { obre, BASE };
