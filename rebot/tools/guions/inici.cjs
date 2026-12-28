// Captures i comprovacions de la pantalla d'inici: l'escena, els cofres, les missions i el regal del dia.
//   node tools/play.cjs tools/guions/inici.cjs "captura=inici&dia=20000&herois=tots&heroi=arlequi&frags=roc:5&granats=90&cofres=2,1,1&calabos=torre" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=cofres&dia=20000&cofres=2,1,1" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=regal&dia=20000" 360 640 2
const { rebots, confirma } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForSelector('.camp.on', { timeout: 20000 });
  await page.waitForTimeout(900);
  const dot = (q) => page.locator(`${q}.pendent`).count();
  const home = () => page.click('.pestanya[data-va=jugar]');
  const [w, h] = [page.viewportSize().width, page.viewportSize().height];

  if (what === 'inici') {
    // (Les dues caixes de monedes, l'una sobre l'altra, agafen el dit quatre punts més enllà per dalt i per baix.)
    // Tot cap a la pantalla, cada cosa al seu lloc, i els punts d'avís on toca
    const out = await page.$$eval('.camp button', (els) => els.filter((b) => { const r = b.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.width < 30 || r.height + (b.closest('.pila') ? 8 : 0) < 28; }).map((b) => b.textContent));
    must(!out.length, `botons fora de lloc o massa petits: ${out}`);
    must((await dot('.rombe[data-va=cofres]')) && (await dot('.rombe[data-va=regal]')) && (await dot('.pestanya[data-va=herois]')) && !(await dot('.rombe[data-va=missions]')), 'els punts d’avís no lliguen');
    await shot('216-inici.jpg');
    // Tocar l'heroi obre la seva fitxa o la llista; tocar el cofre de l'escena, els cofres
    await page.mouse.click(w / 2, h * 0.53);
    await page.waitForTimeout(400);
    must(await page.locator('.carta.heroi').count(), 'tocar l’heroi no obre la llista');
    // Pujar un heroi des de la fitxa no el tria
    await page.click('.carta.heroi[data-id=roc]');
    await page.waitForTimeout(500);
    await page.click('.fitxa-heroi .boto.pot');
    await page.waitForTimeout(400);
    const s = await R(() => [window.rebot.save.hero, window.rebot.save.lvl.roc, window.rebot.save.frag.roc]);
    must(s.join() === 'arlequi,2,1', `pujar des de la fitxa: ${s}`);
    await page.click('.fitxa-heroi .tanca');
    await page.waitForTimeout(400);
    await home();
    await page.mouse.click(w * 0.78, h * 0.6);
    await page.waitForTimeout(400);
    must(await page.locator('.rotlle.cofres').count(), 'tocar el cofre no obre els cofres');
    await home();
    // I «Juga» comença la partida al mapa triat
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 5000 });
    must((await R(() => window.rebot.run.dungeon)) === 1, 'la partida no és a la Torre');
  } else if (what === 'cofres') {
    // Si amb el cofre s'ajunten els últims fragments d'un heroi, primer se'l veu a ell, sol
    const nous = async () => {
      while (await page.locator('.vel.on .heroi-nou').count()) {
        await page.click('.vel.on .heroi-nou .tria');
        await page.waitForTimeout(500);
      }
    };
    await page.click('.rombe[data-va=cofres]');
    await page.waitForTimeout(500);
    await shot('217-cofres.jpg');
    await page.click('.carta.cofre[data-id=or] .obre');
    await page.waitForTimeout(1600);
    await nous();
    await shot('218-cofre-obert.jpg');
    const s = await R(() => ({ v: window.rebot.save.granats, g: window.rebot.save.gifts, or: window.rebot.save.cofres.or, desat: JSON.parse(localStorage.getItem('rebot.desat.v1')).granats }));
    must(s.v >= 24 && s.g === 1 && s.or === 0 && s.desat === s.v, `el cofre d’or: ${JSON.stringify(s)}`);
    await page.click('.obertura .boto');
    await page.waitForTimeout(400);
    // Dos de fusta seguits, sense tornar a la llista
    await page.click('.carta.cofre[data-id=fusta] .obre');
    await page.waitForTimeout(1300);
    await nous();
    await page.click('.obertura .boto:not(.fluix)');
    await page.waitForTimeout(1300);
    await nous();
    must((await R(() => window.rebot.save.cofres.fusta)) === 0 && (await page.locator('.obertura .boto').count()) === 1, 'no s’han obert els dos cofres');
    await page.click('.obertura .boto');
    await page.waitForTimeout(400);
    // La relíquia de sortida és a la bossa i es gasta
    await home();
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 5000 });
    const r = await R(() => [window.rebot.run.relics.length, window.rebot.save.gifts]);
    must(r.join() === '1,0', `la relíquia de sortida: ${r}`);
  } else if (what === 'missions') {
    await R(() => {
      const sv = window.rebot.save;
      for (const id of sv.mis.ids) sv.mis.n[id] = 999;
      sv.mis.n.sales = 6;
      window.rebot.camp();
    });
    await page.waitForTimeout(700);
    must((await dot('.rombe[data-va=missions]')) && (await page.locator('.tira.feta').count()), 'no avisa de les missions fetes');
    await page.click('.tira');
    await page.waitForTimeout(500);
    await shot('219-missions.jpg');
    must((await page.locator('.missio.cobra').count()) === 3, 'n’hi hauria d’haver tres per cobrar');
    for (let i = 0; i < 3; i++) {
      await page.click('.missio.cobra');
      await page.waitForTimeout(300);
      must((await confirma(page)).length, 'en cobrar una missió no es veu què se n’aconsegueix');
    }
    must(!(await page.locator('.missio.cobra').count()) && (await page.locator('.missio.cobrada').count()) === 3, 'no s’han cobrat bé');
    await R(() => { window.rebot.save.mis.n.sales = 10; window.rebot.camp(); });
    await page.waitForTimeout(500);
    await page.click('.tira');
    await page.waitForTimeout(300);
    await page.click('.missio.cobra');
    await page.waitForTimeout(300);
    await confirma(page);
    await page.click('.missio.totes.cobra');
    await page.waitForTimeout(300);
    const surt = await confirma(page);
    must(surt.some((x) => /^de-cofre/.test(x)), `el premi de totes: ${surt}`);
    must((await R(() => window.rebot.save.cofres.ferro)) === 1 && (await R(() => window.rebot.save.mis.all)), 'el premi de totes no ha arribat');
  } else if (what === 'regal') {
    await page.click('.rombe[data-va=regal]');
    await page.waitForTimeout(400);
    await page.click('.regal.ara');
    await page.waitForTimeout(500);
    const surt = await confirma(page);
    must(surt.join() === 'de-granats 6', `el regal: ${surt}`);
    must((await R(() => window.rebot.save.granats)) === 6 && (await page.locator('.regal.recollit').count()) === 1 && !(await page.locator('.regal.ara').count()), 'el regal no s’ha recollit bé');
    await shot('220-regal.jpg');
    await home();
    must(!(await dot('.rombe[data-va=regal]')), 'continua avisant del regal ja recollit');
  } else throw new Error('captura desconeguda: ' + what);
};
