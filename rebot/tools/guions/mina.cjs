// La Mina, el repte del dia: la targeta amb la norma i el premi, una sala de cada mena i el resum.
//   node tools/play.cjs tools/guions/mina.cjs "captura=targeta&calabos=mina&dia=20001&heroi=arlequi&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/mina.cjs "captura=sala&calabos=mina&dia=20000&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/mina.cjs "captura=sala2&calabos=mina&dia=20003&sala=hard&heroi=roc&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/mina.cjs "captura=final&calabos=mina&dia=20004&sala=elite&pas=3&millores=max&nivell=6" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  if (what === 'targeta') {
    must((await page.locator('.rombe[data-va=modes].pendent').count()) === 1, 'el botó de modes no avisa que la Mina està per fer');
    await page.click('.rombe[data-va=modes]');
    await page.waitForTimeout(400);
    const card = page.locator('.mapa[data-id=mina]');
    must(/Avui: /.test(await card.innerText()), 'la targeta no diu la norma');
    await card.locator('[data-veta=cofre]').click();
    await page.waitForTimeout(400);
    must((await R(() => window.rebot.save.mina.pick)) === 'cofre', 'el premi no s’ha desat');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot('226-mina-targeta.jpg');
    await card.locator('.entra').click();
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 8000 });
    must(await R(() => window.rebot.g.run.day === 20001 && window.rebot.g.room.kind === 'hard'), 'no s’entra a la mina d’avui');
    return;
  }
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(260);
  });
  if (what !== 'final') {
    must(/La Mina · /.test(await R(() => window.rebot.g.label)), 'el rètol no diu la norma');
    await R(() => window.rebot.steps(60));
    await shot(what === 'sala' ? '227-mina-sala.jpg' : '228-mina-norma.jpg');
    return;
  }
  await R(() => {
    const rb = window.rebot;
    for (let i = 0; i < 60 && rb.g.s.phase !== 'clear'; i++) {
      rb.g.s.hero.hp = rb.g.s.hero.maxHp;
      for (const e of rb.g.s.enemies) e.hp = Math.min(e.hp, 12);
      const b = rb.bestShot();
      rb.launch(b.ang, 1);
      rb.steps(2400, (log, q) => q.phase === 'aim' || q.phase === 'clear' || q.phase === 'dead', true);
    }
  });
  must(await R(() => window.rebot.g.s.phase === 'clear'), 'no s’ha netejat la sala');
  await R(() => window.rebot.manual(false));
  await page.waitForSelector('.cos.final', { timeout: 15000 });
  await page.waitForTimeout(2300);
  const txt = await page.locator('.cos.final').innerText();
  must(/Veta trobada/.test(txt) && /mina d’avui/.test(txt), `el resum no quadra: ${txt}`);
  must(await R(() => window.rebot.save.mina.day === 20004 && window.rebot.save.stats.mines === 1), 'el dia no ha quedat fet');
  await shot('229-mina-final.jpg');
};
