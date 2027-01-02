// Comprova l'APK sense telèfon: obre el joc tal com el serveix l'aplicació (els fitxers de dins l'APK,
// des de l'adreça interna https://rebot.joc/, sense xarxa) en un navegador amb mida i tacte de mòbil.
// No substitueix la prova en un dispositiu real: el codi Java de l'aplicació no s'executa aquí.
// Ús: node tools/apk-prova.cjs [apk] [captura.jpg]
const { chromium, devices } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dist = path.join(__dirname, '..', 'android', 'dist');
// L'APK més recent per data, no per nom: les versions no s'ordenen bé alfabèticament
const built = fs.existsSync(dist) ? fs.readdirSync(dist).filter((f) => f.endsWith('.apk')).sort((x, y) => fs.statSync(path.join(dist, x)).mtimeMs - fs.statSync(path.join(dist, y)).mtimeMs) : [];
const apk = path.resolve(process.argv[2] || path.join(dist, built[built.length - 1] || 'rebot.apk'));
const shotFile = process.argv[3];
// Els mateixos tipus que MainActivity.java
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg' };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rebot-apk-'));
  execFileSync('unzip', ['-q', apk, 'assets/*', '-d', dir]);
  const rootDir = path.join(dir, 'assets', 'web');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  const errors = [];
  const outside = [];
  const missing = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'rebot.joc') {
      outside.push(u.href);
      return route.abort();
    }
    const p = u.pathname === '/' ? '/index.html' : u.pathname;
    const type = TYPES[p.split('.').pop().toLowerCase()];
    const file = path.join(rootDir, p);
    if (!type || p.includes('..') || !fs.existsSync(file)) {
      missing.push(p);
      return route.fulfill({ status: 404, body: '' });
    }
    const text = type.startsWith('text/') || type.endsWith('json') || type.endsWith('xml');
    return route.fulfill({ status: 200, contentType: text ? `${type}; charset=utf-8` : type, body: fs.readFileSync(file), headers: { 'Cache-Control': 'no-cache' } });
  });
  const must = (ok, msg) => { if (!ok) errors.push(msg); };
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  await page.goto('https://rebot.joc/index.html');
  await page.waitForFunction(() => window.rebot && window.rebot.g.s && !document.getElementById('carrega'), null, { timeout: 20000 }).catch(() => errors.push('el joc no ha arrencat'));
  await page.waitForTimeout(800);
  must(await R(() => document.fonts.check('20px "Rebot Tinta"') && document.fonts.check('14px "Rebot Text"')), 'les lletres no s’han carregat');
  must((await R(() => window.rebot.g.mode)) === 'camp', 'no arrenca al campament');
  // El primer dia es tria com s'hi entra: de convidat
  await page.waitForSelector('.entrada .boto.baixa', { timeout: 5000 }).catch(() => errors.push('no surt l’entrada del primer dia'));
  must((await R(() => window.rebotBack())) === false, 'enrere a l’entrada hauria de sortir de l’aplicació');
  await page.tap('.entrada .boto.baixa');
  await page.waitForTimeout(900);
  must(await R(() => !document.querySelector('.entrada') && window.rebot.save.compte.com === 'convidat'), 'no s’hi pot entrar de convidat');
  // El primer cop surt l'assistència, i «enrere» la tanca
  await page.waitForSelector('.vel.on .full-assist', { timeout: 4000 }).catch(() => errors.push('no surt l’assistència el primer dia'));
  must((await R(() => window.rebotBack())) === true, 'enrere no tanca l’assistència');
  await page.waitForTimeout(500);
  // Botó «enrere»: al campament surt; amb una pestanya oberta, la tanca
  must((await R(() => window.rebotBack())) === false, 'enrere al campament hauria de sortir de l’aplicació');
  await page.tap('.pestanya >> nth=0');
  await page.waitForTimeout(350);
  must((await R(() => window.rebotBack())) === true && !(await page.locator('.camp.panell').count()), 'enrere no tanca la pestanya');
  if (shotFile) await page.screenshot({ path: shotFile, type: 'jpeg', quality: 88 });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, px, py) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] });
  // «Juga» comença sempre l'Eixam: hi entra i camina amb el dit
  await page.tap('.boto.baixa');
  await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 }).catch(() => errors.push('l’Eixam no comença'));
  await page.waitForTimeout(700);
  await touch('touchStart', 180, 560);
  for (let i = 1; i <= 8; i++) await touch('touchMove', 180 + i * 6, 560);
  await page.waitForTimeout(1500);
  must(await R(() => { const { s } = window.rebot.EIXAM.estat(); return s.hero.walk && s.hero.x > 10; }), 'arrossegar amb el dit no fa caminar l’heroi');
  await touch('touchEnd');
  // Plega el viatge des de la pausa, torna a l'inici i, des de «Modes», entra als rebots
  must((await R(() => window.rebotBack())) === true, 'enrere no obre la pausa de la nit');
  await page.waitForTimeout(400);
  for (let i = 0; i < 2; i++) {
    await page.locator('.vel.on .boto.fluix').last().tap();
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(500);
  await page.locator('.vel.on .boto', { hasText: 'Torna a l’inici' }).tap();
  await page.waitForFunction(() => window.rebot.g.mode === 'camp' && document.querySelector('.camp.on'), null, { timeout: 20000 });
  await page.waitForTimeout(900);
  // Si s'hi ha guanyat res, primer surten els objectes aconseguits
  if (await page.locator('.vel.on.aconseguit').count()) await page.locator('.vel.on .boto').tap(), await page.waitForTimeout(500);
  await page.tap('.rombe[data-va=modes]');
  await page.waitForTimeout(500);
  // Jugar amb el dit: baixa, apunta i llança
  await page.tap('.carta.mapa.triat .entra');
  await page.waitForTimeout(2600);
  must((await R(() => window.rebot.g.mode)) === 'run', 'la partida no comença');
  const box = await page.locator('#game').boundingBox();
  const hero = await R(() => { const rb = window.rebot; const h = rb.g.s.hero; return [rb.v.ox + h.x * rb.v.S, rb.v.oy + h.y * rb.v.S, rb.v.dpr]; });
  const x = box.x + hero[0] / hero[2];
  const y = box.y + hero[1] / hero[2];
  await touch('touchStart', x, y + 30);
  for (let i = 1; i <= 6; i++) await touch('touchMove', x + i * 3, y + 30 + i * 22);
  await touch('touchEnd');
  await page.waitForTimeout(400);
  must(await R(() => window.rebot.g.s.phase !== 'aim' || window.rebot.g.s.turn > 1), 'arrossegar amb el dit no llança l’heroi');
  must(await R(() => window.rebot.A.state().running), 'el so no s’engega amb el primer toc');
  await page.waitForTimeout(3000);
  // Enrere dins la partida: pausa; un altre cop: continua
  must((await R(() => window.rebotBack())) === true && (await page.locator('.ajustos').count()) === 1, 'enrere no obre la pausa');
  await page.waitForTimeout(300);
  // Els ajustos es desen a l'adreça interna de l'aplicació
  await page.tap('.commuta >> nth=1');
  await page.waitForTimeout(200);
  must(await R(() => JSON.parse(localStorage.getItem('rebot.desat.v1') || '{}').opts?.musica === false), 'els ajustos no es desen');
  await page.tap('.commuta >> nth=1');
  must((await R(() => window.rebotBack())) === true, 'enrere no tanca la pausa');
  await page.waitForTimeout(400);
  must((await page.locator('.vel.on .ajustos').count()) === 0, 'la pausa no s’ha tancat');
  must(outside.length === 0, `el joc ha demanat coses a fora: ${outside.join(', ')}`);
  must(missing.filter((p) => p !== '/favicon.ico').length === 0, `falten fitxers a l’APK: ${missing.join(', ')}`);
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
  if (errors.filter(Boolean).length) { console.log('ERRORS:\n' + errors.filter(Boolean).join('\n')); process.exit(1); }
  console.log(`ok · ${path.basename(apk)} · ${(fs.statSync(apk).size / 1024).toFixed(0)} KB · sense peticions a fora`);
})();
