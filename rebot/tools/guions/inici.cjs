// Captures i comprovacions de la pantalla d'inici: l'escena, les missions, el passi i el regal del dia (els cofres, a cofres.cjs).
//   node tools/play.cjs tools/guions/inici.cjs "captura=inici&dia=20000&herois=tots&heroi=arlequi&frags=roc:5&granats=90&cofres=2,1,1&dificultat=1" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000&segells=50" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000&segells=50&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/inici.cjs "captura=passi&dia=20000&passi=160&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=passi&dia=20000&passi=160&compres=si&idioma=es&text=2" 320 640 1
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
    must((await dot('.pestanya[data-va=botiga]')) && (await dot('.rombe[data-va=regal]')) && (await dot('.canvia')), 'els punts d’avís no lliguen');
    // La de missions avisa si hi ha alguna fita per cobrar (haver vençut les dificultats d'abans en pot fer alguna)
    const cobra = await R(async () => (await import('/js/codex.js')).claimable(window.rebot.save));
    must(!!(await dot('.pestanya[data-va=missions]')) === (cobra > 0), `el punt de les missions, amb ${cobra} fites per cobrar`);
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
    // Els rebots comencen a la dificultat triada
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 5000 });
    must((await R(() => window.rebot.run.level)) === 1, 'la partida no és a Difícil');
  } else if (what === 'missions') {
    // Amb ?segells=50: hi ha tres missions del dia fetes, i dues ja fan 40 segells
    must((await dot('.pestanya[data-va=missions]')) && (await page.locator('.tira.feta').count()), 'no avisa de les missions fetes');
    await page.click('.tira');
    await page.waitForTimeout(500);
    const segells = () => R(() => [...document.querySelectorAll('.barra-segells .total b')].map((e) => +e.textContent)[0]);
    must((await page.locator('.tasca.cobra').count()) === 3 && (await page.locator('.tasca').count()) === 9, 'n’hi hauria d’haver tres per recollir, de nou');
    must((await page.locator('.cofre-fita.pot').count()) === 0 && (await segells()) === 0, 'la barra ha de començar buida');
    await shot('600-missions.jpg');
    await page.click('.tasca.cobra .recull');
    await page.waitForTimeout(400);
    must((await segells()) === 20 && (await page.locator('.tasca.cobra').count()) === 2 && (await page.locator('.tasca.cobrada').count()) === 1, 'en recollir una missió no pugen els segells');
    // El primer cofre de la barra s'obre tocant-lo; un que encara no toca ensenya el que hi ha
    await page.click('.cofre-fita.pot');
    await page.waitForTimeout(400);
    must((await confirma(page)).join() === 'de-granats 20', 'el primer cofre de la barra');
    must((await page.locator('.cofre-fita.obert').count()) === 1 && !(await page.locator('.cofre-fita.pot').count()), 'el cofre no queda obert');
    await page.click('.cofre-fita.final');
    await page.waitForTimeout(400);
    must((await page.locator('.que-hi-ha .casella-premi').count()) === 2, 'no ensenya què hi ha al cofre del final');
    await page.click('.que-hi-ha .creu');
    await page.waitForTimeout(400);
    // I tota la resta, d'un cop
    await page.click('.recull-tot');
    await page.waitForTimeout(400);
    must((await confirma(page)).join() === 'de-torxes 1', 'en recollir-ho tot falta el segon cofre');
    must((await segells()) === 50 && !(await page.locator('.tasca.cobra').count()) && (await page.locator('.recull-tot').isDisabled()), 'encara queda alguna cosa per recollir');
    // La setmana, el mes i les fites, a la tira de baix
    for (const g of ['set', 'mes', 'fites']) {
      await page.click(`.apartats [data-sub=${g}]`);
      await page.waitForTimeout(400);
      must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === g && (await page.locator('.tasca').count()) >= 9, `no surten les de ${g}`);
      must((await page.locator('.barra-segells').count()) === (g === 'fites' ? 0 : 1), `la barra, a ${g}`);
    }
    must((await R(() => window.rebot.save.mis.passi.p)) === 50, 'els segells no han anat al passi');
  } else if (what === 'passi') {
    // Amb ?passi=160 i ?compres=si: tres nivells fets, i es pot pagar
    must(await dot('.rombe[data-va=passi]'), 'no avisa que hi ha premis al passi');
    await page.click('.rombe[data-va=passi]');
    await page.waitForTimeout(700);
    must((await page.locator('.nivell-passi').count()) === 30 && (await page.locator('.nivell-passi.obert').count()) === 3 && (await page.locator('.premi-passi.pot').count()) === 3, 'els nivells del passi');
    await shot('601-passi.jpg');
    await page.click('.premi-passi.pot');
    await page.waitForTimeout(400);
    must((await confirma(page)).join() === 'de-granats 50', 'el primer premi del passi');
    must((await page.locator('.premi-passi.pres').count()) === 1, 'el premi no queda marcat');
    // En pagar el de ferro, els tres nivells que ja s'havien passat es poden recollir
    await page.click('.euros[data-producte=passi1]');
    await page.waitForTimeout(500);
    must((await page.locator('.premi-passi.pot').count()) === 5 && !(await page.locator('.euros[data-producte=passi1]').count()), 'en pagar el passi no s’obre la seva columna');
    await page.click('.passi .recull-tot');
    await page.waitForTimeout(400);
    const surt = await confirma(page);
    must(surt.includes('de-safirs 310') && surt.includes('de-torxes 2'), `tot el passi: ${surt}`);
    must((await page.locator('.premi-passi.pot').count()) === 0 && !(await dot('.rombe[data-va=passi]')), 'encara hi ha premis per recollir');
    await page.click('.passi .creu');
    await page.waitForTimeout(400);
    must((await page.locator('.boto.baixa').count()) === 1, 'la creu del passi no torna a l’inici');
    // Des de les missions, s'hi va amb el botó de baix, i la creu hi torna
    await page.click('.pestanya[data-va=missions]');
    await page.waitForTimeout(300);
    await page.click('.al-passi');
    await page.waitForTimeout(400);
    await page.click('.passi .creu');
    await page.waitForTimeout(400);
    must((await page.locator('.de-tasques').count()) === 1, 'la creu del passi no torna a les missions');
  } else if (what === 'regal') {
    await page.click('.rombe[data-va=regal]');
    await page.waitForTimeout(400);
    await page.click('.regal.ara');
    await page.waitForTimeout(500);
    const surt = await confirma(page);
    must(surt.join() === 'de-granats 50', `el regal: ${surt}`);
    must((await R(() => window.rebot.save.granats)) === 50 && (await page.locator('.regal.recollit').count()) === 1 && !(await page.locator('.regal.ara').count()), 'el regal no s’ha recollit bé');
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
    for (const q of ['.canvia', '.rombe[data-va=modes]', '.rombe[data-va=rang]', '.rombe[data-va=codex]', '.rombe[data-va=regal]']) {
      await page.click(q);
      await page.waitForTimeout(350);
      const torna = page.locator('.cap .torna, .finestra .creu'); // les finestres es tanquen amb la creu
      must((await torna.count()) === 1, `a ${q} no hi ha com tornar`);
      await torna.click();
      await page.waitForTimeout(350);
      must((await page.locator('.boto.baixa').count()) === 1, `de ${q} no es torna a l’inici`);
    }
  } else throw new Error('captura desconeguda: ' + what);
};
