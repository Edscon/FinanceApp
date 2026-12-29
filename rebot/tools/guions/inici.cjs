// Captures i comprovacions de la pantalla d'inici: l'escena, les missions i el regal del dia (els cofres, a cofres.cjs).
//   node tools/play.cjs tools/guions/inici.cjs "captura=inici&dia=20000&herois=tots&heroi=arlequi&frags=roc:5&granats=90&cofres=2,1,1&calabos=torre" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=regal&dia=20000" 360 640 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=botiga&dia=20000&cofres=1&granats=90" 360 760 2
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
    must((await dot('.rombe[data-va=cofres]')) && (await dot('.rombe[data-va=regal]')) && (await dot('.canvia')) && !(await dot('.pestanya[data-va=missions]')), 'els punts d’avís no lliguen');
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
    must(await page.locator('.rotlle.baguls').count(), 'tocar el cofre no obre els cofres');
    await home();
    // I «Juga» comença la partida al mapa triat
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 5000 });
    must((await R(() => window.rebot.run.dungeon)) === 1, 'la partida no és a la Torre');
  } else if (what === 'missions') {
    await R(() => {
      const sv = window.rebot.save;
      for (const id of sv.mis.ids) sv.mis.n[id] = 999;
      sv.mis.n.sales = 6;
      window.rebot.camp();
    });
    await page.waitForTimeout(700);
    must((await dot('.pestanya[data-va=missions]')) && (await page.locator('.tira.feta').count()), 'no avisa de les missions fetes');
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
    must((await R(() => window.rebot.save.cofres.fang)) === 1 && (await R(() => window.rebot.save.mis.all)), 'el premi de totes no ha arribat');
  } else if (what === 'regal') {
    await page.click('.rombe[data-va=regal]');
    await page.waitForTimeout(400);
    await page.click('.regal.ara');
    await page.waitForTimeout(500);
    const surt = await confirma(page);
    must(surt.join() === 'de-granats 30', `el regal: ${surt}`);
    must((await R(() => window.rebot.save.granats)) === 30 && (await page.locator('.regal.recollit').count()) === 1 && !(await page.locator('.regal.ara').count()), 'el regal no s’ha recollit bé');
    await shot('220-regal.jpg');
    await home();
    must(!(await dot('.rombe[data-va=regal]')), 'continua avisant del regal ja recollit');
  } else if (what === 'botiga') {
    // Cinc pestanyes a baix; la de la botiga, amb els seus apartats. Dels plafons que no en són cap, se'n torna amb la fletxa
    const P = await page.locator('.pestanya').evaluateAll((L) => L.map((e) => e.dataset.va));
    must(P.join() === 'equip,millores,jugar,botiga,missions', `les pestanyes: ${P}`);
    must(await dot('.pestanya[data-va=botiga]'), 'la botiga no avisa que hi ha un cofre per obrir');
    await page.click('.pestanya[data-va=botiga]');
    await page.waitForSelector('.rotlle.venda', { timeout: 4000 });
    await page.waitForTimeout(400);
    const A = await page.locator('.apartats button').evaluateAll((L) => L.map((e) => e.dataset.sub));
    must(A.join() === 'avui,cofres,gerres,monedes', `els apartats: ${A}`);
    must(!(await page.locator('.cap .torna').count()), 'la botiga és una pestanya: no li cal fletxa de tornar');
    await page.click('.apartats [data-sub=monedes]');
    await page.waitForTimeout(400);
    must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === 'monedes' && (await page.locator('.rotlle.baguls').count()) === 0, 'no canvia d’apartat');
    // La botiga recorda on era, i el «+» de les monedes hi porta de dret
    await home();
    await page.locator('.camp .mes').first().click();
    await page.waitForTimeout(400);
    must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === 'monedes', 'el «+» no porta a les monedes');
    await home();
    for (const q of ['.canvia', '.rombe[data-va=modes]', '.rombe[data-va=rang]', '.rombe[data-va=codex]', '.rombe[data-va=fites]', '.rombe[data-va=regal]']) {
      await page.click(q);
      await page.waitForTimeout(350);
      must((await page.locator('.cap .torna').count()) === 1, `a ${q} no hi ha com tornar`);
      await page.click('.cap .torna');
      await page.waitForTimeout(350);
      must((await page.locator('.boto.baixa').count()) === 1, `de ${q} no es torna a l’inici`);
    }
  } else throw new Error('captura desconeguda: ' + what);
};
