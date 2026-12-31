// La parada del Corb i la guardiola: els tres grups, el lot de franc, un lot pagat, què hi ha a cada casella, i la guardiola a mig omplir i plena.
//   node tools/play.cjs tools/guions/corb.cjs "captura=parada&dia=20000&granats=300&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/corb.cjs "captura=parada&dia=20000&granats=300&idioma=es" 360 640 2
//   node tools/play.cjs tools/guions/corb.cjs "captura=parada&dia=20000&granats=300&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/corb.cjs "captura=guardiola&dia=20000&guardiola=1240" 360 760 2
//   node tools/play.cjs tools/guions/corb.cjs "captura=guardiola&dia=20000&guardiola=2200&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/corb.cjs "captura=guardiola&dia=20000&guardiola=2200&idioma=en&text=2" 320 600 1
const { confirma } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const paga = q.get('compres') === 'si';
  const petit = page.viewportSize().width < 360;
  const snap = (nom) => (petit ? null : shot(`${nom}${idioma ? `-${idioma}` : ''}.jpg`));
  const espera = (ms = 500) => page.waitForTimeout(ms);
  await page.waitForSelector('.camp.on', { timeout: 20000 });
  await espera(900);
  const dot = async (s) => (await page.locator(`${s}.pendent`).count()) > 0;
  const save = (k) => R((k) => JSON.parse(JSON.stringify(window.rebot.save[k])), k);
  // Res fora de la pantalla, cap text tallat ni cap cosa damunt d'una altra
  const be = async (on, sel) => {
    const dolents = await R((sel) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        if (e.closest('.fons') || e.tagName === 'IMG' || e.tagName === 'CANVAS') continue;
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}`);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && getComputedStyle(e).display !== 'inline') L.push(`${e.className || e.tagName}: no hi cap «${e.textContent}» (${e.scrollWidth} de ${e.clientWidth})`);
      }
      return L;
    }, sel);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  // A cada lot, el nom, el botó i les caselles no es trepitgen
  const lots = async (on) => {
    const dolents = await R(() => {
      const L = [];
      for (const t of document.querySelectorAll('.lot-corb')) {
        const c = t.getBoundingClientRect();
        const D = [...t.querySelectorAll('.nom, .boto, .ja, .coses-lot, .cinta-corb')].map((e) => [e.className, e.getBoundingClientRect()]);
        for (const [n, r] of D) if (r.left < c.left || r.right > c.right || r.bottom > c.bottom + 1) L.push(`${t.dataset.id}: ${n} surt de la targeta`);
        for (let i = 0; i < D.length; i++) for (let j = 0; j < i; j++) {
          const [a, b] = [D[i][1], D[j][1]];
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) L.push(`${t.dataset.id}: ${D[i][0]} damunt de ${D[j][0]}`);
        }
      }
      return L;
    });
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };

  if (what === 'parada') {
    must(await dot('.rombe[data-va=corb]'), 'no avisa que hi ha lots de franc');
    await page.click('.rombe[data-va=corb]');
    await page.waitForSelector('.lot-corb', { timeout: 5000 });
    await espera(700);
    for (const g of ['dia', 'set', 'mes']) {
      await page.click(`.grup-corb[data-grup=${g}]`);
      await espera();
      must((await page.locator('.lot-corb').count()) === 4 && (await page.locator('.lot-corb .cinta-corb').count()) === 3, `els lots, a «${g}»`);
      must(await R(() => [...document.querySelectorAll('.lot-corb .fons img, .qui-ven')].every((i) => i.complete && i.naturalWidth > 200)), `falta algun dibuix a «${g}»`);
      await be(`parada, ${g}`, '.corb, .corb *');
      await lots(`parada, ${g}`);
      await snap(`corb-${g}`);
    }
    // El de franc, un cop per grup
    await page.click('.grup-corb[data-grup=dia]');
    await espera();
    const abans = await save('safirs');
    await page.click('.boto[data-franc=corb_dia]');
    await espera();
    await confirma(page);
    await espera();
    must((await save('safirs')) === abans + 10 && (await page.locator('.lot-corb.franc.fet .ja').count()) === 1, 'el lot de franc');
    must(!(await dot('.grup-corb[data-grup=dia]')) && (await dot('.grup-corb[data-grup=set]')), 'els punts dels grups');
    // Tocar una casella diu què és; la d'uns fragments, de quin heroi són
    await page.click('.lot-corb[data-id=corb_dia2] .cosa-lot');
    await espera();
    must((await page.locator('.vel.on').count()) === 1, 'tocar una casella no diu què és');
    await R(() => window.rebotBack());
    await espera();
    await page.click('.grup-corb[data-grup=mes]');
    await espera();
    await page.locator('.lot-corb[data-id=corb_mes3] .cosa-lot').filter({ hasText: /^\s*8\s*$/ }).first().click();
    await espera(700);
    const que = await R(() => { const v = document.querySelector('.vel.on'); return [!!v.querySelector('canvas, img'), v.innerText]; });
    must(que[0] && /fragment|shards|조각/i.test(que[1]), `els fragments del lot no diuen de qui són: ${que[1].slice(0, 160)}`);
    await snap('corb-que-hi-ha');
    await R(() => window.rebotBack());
    await espera();
    // Comprar
    await page.click('.grup-corb[data-grup=dia]');
    await espera();
    const saf = await save('safirs');
    await page.click('.boto[data-producte=corb_dia1]');
    await espera(700);
    if (paga) {
      await confirma(page);
      await espera();
      must((await save('safirs')) === saf + 100 && (await page.locator('.lot-corb[data-id=corb_dia1].fet').count()) === 1, 'el lot pagat no es dona');
      await snap('corb-comprat');
    } else {
      must((await save('safirs')) === saf && (await page.locator('.vel.on').count()) === 1, 'sense compres hauria de dir que encara no es pot');
      await R(() => window.rebotBack());
      await espera();
    }
    await page.click('.corb .creu');
    await espera(700);
    must((await page.locator('.boto.baixa').count()) === 1, 'la creu no torna a l’inici');
  } else if (what === 'guardiola') {
    const n = +q.get('guardiola');
    const plena = n >= 2200;
    must((await dot('.rombe[data-va=guardiola]')) === plena, 'el punt de la guardiola');
    await page.click('.rombe[data-va=guardiola]');
    await page.waitForSelector('.fitxa-guardiola', { timeout: 5000 });
    await espera(800);
    await be('guardiola', '.guardiola, .guardiola *:not(svg):not(path)');
    must((await page.locator('.guardiola .euros').isDisabled()) === !plena, 'el botó de la guardiola');
    await snap(`corb-guardiola${plena ? '-plena' : ''}`);
    if (!plena) {
      await page.click('.guardiola .creu');
    } else {
      const saf = await save('safirs');
      await page.click('.guardiola .euros');
      await espera(800);
      if (paga) {
        await confirma(page);
        await espera();
        must((await save('safirs')) === saf + 2200 && (await save('guardiola')).n === 0, 'la guardiola no dona els safirs');
      } else {
        must((await save('guardiola')).n === 2200, 'sense pagar no s’ha de buidar');
        await R(() => window.rebotBack());
        await espera();
        await R(() => window.rebotBack());
      }
    }
    await espera(700);
    must(!(await page.locator('.vel.on').count()) && !(await dot('.rombe[data-va=guardiola]')), 'en tancar la guardiola');
  }
};
