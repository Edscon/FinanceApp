// Captures i comprovacions de la pantalla d'inici: l'escena, les missions, el passi, l'assistència i la guia (els cofres, a cofres.cjs).
//   node tools/play.cjs tools/guions/inici.cjs "captura=inici&dia=20000&herois=tots&heroi=arlequi&frags=roc:12&granats=90&cofres=2,1,1&dificultat=1" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000&guia=fetes&segells=50" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=missions&dia=20000&guia=fetes&segells=50&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/inici.cjs "captura=passi&dia=20000&passi=160&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=passi&dia=20000&passi=160&compres=si&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/inici.cjs "captura=assistencia&dia=20000&assist=si" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=assistencia&dia=20000&assist=6&idioma=es&text=2" 320 568 1
//   node tools/play.cjs tools/guions/inici.cjs "captura=guia&guia=cofre&dia=20000&cofres=1&frags=fanaler:12" 360 760 2
//   node tools/play.cjs tools/guions/inici.cjs "captura=primeres&dia=20000&idioma=ko&text=2" 320 640 1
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
    must((await dot('.pestanya[data-va=botiga]')) && (await dot('.rombe[data-va=assistencia]')) && (await dot('.canvia')), 'els punts d’avís no lliguen');
    // La de missions avisa si hi ha alguna fita per cobrar (haver vençut les dificultats d'abans en pot fer alguna)
    const cobra = await R(async () => (await import('/js/codex.js')).claimable(window.rebot.save));
    must(!!(await dot('.pestanya[data-va=missions]')) === (cobra > 0), `el punt de les missions, amb ${cobra} fites per cobrar`);
    await shot('216-inici.jpg');
    // Tocar l'heroi obre la llista. A terra no hi ha cap cofre, encara que hi hagi claus: són a la botiga
    await page.mouse.click(w / 2, h * 0.53);
    await page.waitForTimeout(400);
    must(await page.locator('.carta.heroi').count(), 'tocar l’heroi no obre la llista');
    // Pujar un heroi des de la fitxa no el tria
    await page.click('.carta.heroi[data-id=roc]');
    await page.waitForTimeout(500);
    await page.click('.fitxa-heroi .boto.pot');
    await page.waitForTimeout(400);
    const s = await R(() => [window.rebot.save.hero, window.rebot.save.lvl.roc, window.rebot.save.frag.roc]);
    must(s.join() === 'arlequi,2,2', `pujar des de la fitxa: ${s}`);
    await page.click('.fitxa-heroi .tanca');
    await page.waitForTimeout(400);
    await home();
    await page.mouse.click(w * 0.78, h * 0.6);
    await page.waitForTimeout(400);
    must(!(await page.locator('.rotlle.baguls').count()), 'a l’inici encara hi ha un cofre');
    await home();
    // Els rebots comencen a la dificultat triada
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 5000 });
    must((await R(() => window.rebot.run.level)) === 1, 'la partida no és a Difícil');
  } else if (what === 'missions') {
    // Amb ?segells=50: hi ha tres missions del dia fetes, i dues ja fan 40 segells
    must((await dot('.pestanya[data-va=missions]')) && (await page.locator('.tira.feta').count()), 'no avisa de les missions fetes');
    must((await page.locator('.tira .premis [data-que=segell]').count()) === 1, 'la targeta de dalt no diu quants segells dona');
    await page.click('.pestanya[data-va=missions]');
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
    must((await confirma(page)).join().trim() === 'de-torxes', 'en recollir-ho tot falta el segon cofre'); // una de sola va sense xifra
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
  } else if (what === 'assistencia') {
    // Surt sola. Els set dies, a la vista, i cada premi s'explica en tocar-lo
    const D = '.assistencia .dia-assist';
    const fets = await R(() => window.rebot.save.assist.n);
    must((await page.locator(D).count()) === 7 && (await page.locator(`${D}.pres`).count()) === fets && (await page.locator(`${D}.avui`).count()) === 1, 'l’assistència no surt sola, o no té set dies');
    const fora = await page.$$eval(D, (els) => els.flatMap((e) => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll('.casella-premi, .casella, .peca')].map((x) => x.getBoundingClientRect()).filter((x) => x.left < r.left - 0.5 || x.right > r.right + 0.5 || x.bottom > r.bottom + 0.5).map(() => e.dataset.dia); }));
    must(!fora.length, `premis que surten del seu dia: ${fora}`);
    const full = await page.locator('.full-assist').boundingBox();
    must(full.x >= 0 && full.x + full.width <= w && full.y >= 0 && full.y + full.height <= h, `el full no hi cap: ${JSON.stringify(full)}`);
    await shot('220-assistencia.jpg');
    await page.click(`${D}.ultim [data-que]`);
    await page.waitForTimeout(400);
    must((await page.locator('.vel.on .damunt .fitxa-obj').count()) === 1, 'el premi del setè dia no s’explica');
    await page.click('.vel.on .damunt .creu');
    await page.waitForTimeout(400);
    // El segell cau, el premi s'ensenya, i ja no avisa més
    await page.click('.full-assist > .boto');
    await page.waitForTimeout(150);
    must((await page.locator(`${D}.pres`).count()) === fets + 1, 'el dia no queda segellat');
    await page.waitForTimeout(1100);
    const surt = await confirma(page);
    must(surt.length === (fets ? 1 : 2), `el premi del dia: ${surt}`);
    must(!(await dot('.rombe[data-va=assistencia]')) && (await R(() => window.rebot.save.assist.n)) === fets + 1, 'continua avisant, o no s’ha recollit');
    await page.click('.rombe[data-va=assistencia]');
    await page.waitForTimeout(400);
    must((await page.locator(`${D}.pres`).count()) === fets + 1 && (await page.locator('.full-assist > .boto').isDisabled()), 'avui ja no se’n pot recollir cap més');
    await shot('220-assistencia-fet.jpg');
  } else if (what === 'guia') {
    // Amb ?guia=cofre i ?cofres=1: ja ha jugat, i hi ha una clau. La targeta de dalt porta als cofres, i en obrir-ne un es pot reclamar
    const diu = () => page.locator('.tira').getAttribute('data-id');
    must((await diu()) === 'cofre' && !(await page.locator('.tira.feta').count()), `la primera missió: ${await diu()}`);
    await page.click('.tira .premis [data-que]');
    await page.waitForTimeout(350);
    must((await page.locator('.vel.on .nomes-fitxa').count()) === 1, 'el premi de la missió no s’explica');
    await R(() => window.rebotBack());
    await page.waitForTimeout(350);
    await page.click('.tira .boto');
    await page.waitForTimeout(500);
    must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === 'cofres', 'no porta als cofres');
    await R(async () => { (await import('/js/cofres.js')).obre(window.rebot.save, 'fusta'); window.rebot.camp(); });
    await page.waitForTimeout(700);
    must((await diu()) === 'cofre' && (await page.locator('.tira.feta').count()) === 1, 'el cofre obert no fa la missió');
    await shot('221-guia.jpg');
    await page.click('.tira .boto', { force: true }); // batega, i no s'està mai quiet
    await page.waitForTimeout(700);
    must((await confirma(page)).join() === 'de-safirs 40', 'el premi de la missió');
    // Amb fragments de sobra, la d'abans de tot és pujar l'heroi
    must((await diu()) === 'heroi', `després: ${await diu()}`);
    await page.click('.tira .boto');
    await page.waitForTimeout(500);
    must(await page.locator('.carta.heroi').count(), 'no porta als herois');
  } else if (what === 'primeres') {
    await page.click('.pestanya[data-va=missions]');
    await page.waitForTimeout(500);
    for (const g of ['dia', 'set', 'mes']) {
      if (g !== 'dia') await page.click(`.apartats [data-sub=${g}]`);
      await page.waitForTimeout(400);
      must((await page.locator('.fila-temps .primeres').count()) === 1 && (await page.locator('.tasca').count()) >= 6, `les primeres missions, a ${g}`);
      const surt = await page.$$eval('.de-missions *, .tasca *', (els) => els.filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'visible').map((e) => e.className));
      must(!surt.length, `textos tallats a ${g}: ${surt}`);
      await shot(`222-primeres-${g}.jpg`);
    }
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
    for (const q of ['.canvia', '.rombe[data-va=modes]', '.rombe[data-va=rang]', '.rombe[data-va=codex]', '.rombe[data-va=assistencia]']) {
      await page.click(q);
      await page.waitForTimeout(350);
      const torna = page.locator('.cap .torna, .finestra .creu, .full-assist .creu'); // les finestres es tanquen amb la creu
      must((await torna.count()) === 1, `a ${q} no hi ha com tornar`);
      await torna.click();
      await page.waitForTimeout(350);
      must((await page.locator('.boto.baixa').count()) === 1, `de ${q} no es torna a l’inici`);
    }
  } else throw new Error('captura desconeguda: ' + what);
};
