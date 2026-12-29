// El passi de temporada: el bàner, les tres columnes de premis, les missions de cada setmana, comprar-ne un, i l'aspecte nou a l'heroi, a la seva fitxa i al camp.
//   node tools/play.cjs tools/guions/temporada.cjs "captura=premis&dia=20816&temporada=310&fetes=90&nits=3&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=premis&dia=20816&temporada=310&fetes=90&nits=3&idioma=es" 360 640 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=premis&dia=20880&temporada=310&fetes=90&nits=3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/temporada.cjs "captura=missions&dia=20816&temporada=40&fetes=150&nits=3" 360 760 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=missions&dia=20880&fetes=80&nits=3&idioma=en&text=2" 320 600 1
//   node tools/play.cjs tools/guions/temporada.cjs "captura=compra&dia=20816&temporada=120&nits=3" 360 760 1
//   node tools/play.cjs tools/guions/temporada.cjs "captura=compra&dia=20816&temporada=120&nits=3&herois=tots&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=compra&dia=20880&temporada=120&nits=3&herois=tots&heroi=arlequi&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=camp&mode=eixam&nit=cementiri&seed=5&fet=no&vestits=neu_fanaler&temps=70&arts=orbes:2" 360 760 2
//   node tools/play.cjs tools/guions/temporada.cjs "captura=camp&mode=eixam&nit=geoda&seed=5&fet=no&heroi=arlequi&vestits=gala_arlequi&temps=70" 360 760 2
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
  const snap = (nom) => (petit ? null : shot(`temporada-${nom}${idioma ? `-${idioma}` : ''}.jpg`));
  const espera = (ms = 500) => page.waitForTimeout(ms);
  const save = (k) => R((k) => JSON.parse(JSON.stringify(window.rebot.save[k])), k);
  const enrere = async () => {
    await R(() => window.rebotBack());
    await espera(450);
  };

  if (what === 'camp') {
    // Al camp, l'heroi surt amb l'aspecte que duu, i les seves postures són les seves
    await page.waitForFunction(() => window.rebot.g.mode === 'eixam', null, { timeout: 20000 });
    await espera(2500);
    const id = q.get('vestits');
    const es = await R(async (id) => {
      const D = await import('./js/data.js');
      const I = await import('./js/imatges.js');
      return Object.values(D.HEROES).some((h) => h.sprite === id) && !!I.imatge(id);
    }, id);
    must(es, `l'heroi no duu ${id}`);
    await snap(`camp-${id}`);
    return;
  }

  await page.waitForSelector('.camp.on', { timeout: 20000 });
  await espera(900);
  const carnaval = +q.get('dia') > 20850;
  const [vestit, heroi] = carnaval ? ['gala_arlequi', 'arlequi'] : ['neu_fanaler', 'fanaler'];
  // Res fora de la pantalla ni cap text tallat
  const be = async (on, sel) => {
    const dolents = await R((sel) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        if (e.tagName === 'IMG' || e.tagName === 'CANVAS' || e.closest('.qui-duu, .paisatge > .fons, .de-vestit')) continue;
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}`);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && getComputedStyle(e).display !== 'inline') L.push(`${e.className || e.tagName}: no hi cap «${e.textContent}» (${e.scrollWidth} de ${e.clientWidth})`);
      }
      return L;
    }, sel);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  // Dues coses que no s'han de trepitjar
  const net = async (on, a, b) => {
    const x = await R(([a, b]) => {
      const [p, q] = [a, b].map((s) => document.querySelector(s).getBoundingClientRect());
      return Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1;
    }, [a, b]);
    must(!x, `${on}: ${a} damunt de ${b}`);
  };

  // El bàner no tapa ni la missió del dia ni les columnes dels costats
  await be('inici', '.baner, .baner *');
  await net('inici', '.baner', '.tira');
  for (const d of ['guardiola', 'passi']) await net('inici', '.baner', `.rombe[data-va=${d}]`);
  await snap('inici');
  await page.click('.baner');
  await page.waitForSelector('.temporada', { timeout: 5000 });
  await espera(700);
  must(await R(() => [...document.querySelectorAll('.temporada .fons')].every((i) => i.complete && i.naturalWidth > 200)), 'falta el paisatge');
  await be('capçalera', '.temporada .paisatge *');
  await net('capçalera', '.nom-temp', '.nivell-temp-ara');
  await net('capçalera', '.nivell-temp-ara', '.a-missions');

  if (what === 'premis') {
    await be('premis', '.temporada .caps *, .temporada .nivell-temp *, .temporada .sota-temp *');
    must((await page.locator('.nivell-temp').count()) === 24 && (await page.locator('.nivell-temp.obert').count()) === 6, 'els nivells');
    must((await page.locator('.premi-temp.pot').count()) === 6 && !(await page.locator('.premi-temp.c1.pot, .premi-temp.c2.pot').count()), 'només es pot recollir la columna de franc');
    await snap('premis');
    // Un premi de pagament diu què és, i no es dona
    await page.locator('.premi-temp.c2').first().click();
    await espera();
    must(await page.locator('.vel.on').isVisible(), 'no diu què és el premi');
    await snap('aspecte');
    await enrere();
    must((await save('vestits')).te.length === 0, 'l’aspecte s’ha donat sense pagar');
    // Un de franc, i després tots
    const claus = async () => Object.values(await save('cofres')).reduce((a, b) => a + b, 0);
    const abans = await claus();
    await page.locator('.premi-temp.pot').first().click();
    await espera();
    await confirma(page);
    await espera();
    must((await claus()) === abans + 1 && (await page.locator('.premi-temp.pres').count()) === 1, 'la clau del primer nivell');
    await page.click('.recull-tot');
    await espera(700);
    await snap('recollit');
    await confirma(page);
    await espera();
    must(!(await page.locator('.premi-temp.pot').count()) && (await page.locator('.recull-tot').isDisabled()), 'encara en queden per recollir');
    await page.click('.com-va');
    await espera();
    await be('com funciona', '.com-va-temp *');
    await snap('com-funciona');
    await enrere();
  } else if (what === 'missions') {
    await page.click('.a-missions');
    await espera(600);
    await be('missions', '.missions-temp *, .sota-temp *');
    must((await page.locator('.setmana').count()) === 8, 'vuit setmanes');
    must((await page.locator('.setmana.tancada').count()) > 0 && (await page.locator('.tasca-temp').count()) === 4 * (8 - (await page.locator('.setmana.tancada').count())), 'les missions obertes');
    await snap('missions');
    const p = (await save('temp')).passi.p;
    await page.locator('.tasca-temp.cobra').first().click();
    await espera();
    must((await save('temp')).passi.p === p + 40, 'els punts de la missió');
    await page.click('.recull-tot');
    await espera();
    must(!(await page.locator('.tasca-temp.cobra').count()) && (await save('temp')).passi.p > p + 40, 'recollir-les totes');
    await R(() => (document.querySelector('.missions-temp').scrollTop = 1e6));
    await espera(300);
    await snap('missions-baix');
    await page.click('.a-missions');
    await espera();
    must((await page.locator('.nivell-temp').count()) === 24, 'no torna als premis');
  } else if (what === 'compra') {
    await page.click('.caps .boto[data-producte=temp2]');
    await espera(800);
    if (!paga) {
      must(await page.locator('.vel.on').isVisible(), 'hauria de dir que encara no es pot');
      must(!(await save('temp')).passi.pagats.length, 'obert sense pagar');
      await enrere();
    } else {
      must((await save('temp')).passi.pagats.join() === '2' && (await page.locator('.premi-temp.c2.pot').count()) === 2 && !(await page.locator('.premi-temp.c1.pot').count()), 'el passi negre no s’obre');
      await page.locator('.premi-temp.c2.pot').first().click();
      await espera(900);
      await snap(`nou-${vestit}`);
      await page.click('.peu-fitxa .boto');
      await espera(700);
      await confirma(page);
      await espera();
      must((await save('vestits')).duu[heroi] === vestit, 'no se l’ha posat');
      await page.click('.temporada > .creu');
      await espera(700);
      await snap(`inici-${vestit}`);
      // A la fitxa es pot tornar al de sempre
      await page.click('.boto.canvia');
      await espera(700);
      await page.locator(`.carta.heroi[data-id=${heroi}]`).first().click();
      await espera(700);
      must((await page.locator('.aspectes button').count()) === 2, 'els dos aspectes a la fitxa');
      await snap(`fitxa-${vestit}`);
      await page.locator('.aspectes button').first().click();
      await espera(500);
      must(!(await save('vestits')).duu[heroi], 'no torna al de sempre');
      return;
    }
  }
  await page.click('.temporada > .creu');
  await espera(700);
  must((await page.locator('.boto.baixa').count()) === 1, 'la creu no torna a l’inici');
};
