// Captures i comprovacions de la fase 7 (fondària: la dificultat que s'obre guanyant).
// Ús:
//   node tools/play.cjs tools/guions/fase7.cjs "captura=fondaria&fondaria=2&obertes=3&espurnes=240&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/fase7.cjs "captura=victoria&seed=4&zona=4&sala=cap&pas=6&millores=max" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForTimeout(900);

  if (what === 'fondaria') {
    // El campament deixa triar entre les fondàries obertes i ho desa
    const less = page.locator('.fondaria .pas').nth(0);
    const more = page.locator('.fondaria .pas').nth(1);
    must((await page.locator('.fondaria b').textContent()) === 'Fondària 2', 'no surt la fondària triada');
    await more.click();
    await page.waitForTimeout(250);
    must(await more.isDisabled(), 'no s’hauria de poder passar de la fondària oberta');
    const s = await R(() => [window.rebot.save.level, JSON.parse(localStorage.getItem('rebot.desat.v1')).level]);
    must(s[0] === 3 && s[1] === 3, `la fondària no s’ha desat: ${JSON.stringify(s)}`);
    await shot('31-fondaria.jpg');
    for (let i = 0; i < 3; i++) {
      await less.click();
      await page.waitForTimeout(150);
    }
    must((await page.locator('.fondaria b').textContent()) === 'Baixada normal' && (await less.isDisabled()), 'no torna a la baixada normal');
    await more.click();
    await more.click();
    await page.waitForTimeout(200);
    // La partida surt amb els enemics de la fondària triada
    await page.click('.boto.baixa');
    await page.waitForTimeout(3200);
    const r = await R(() => {
      const rb = window.rebot;
      const e = rb.g.s.enemies[0];
      return { level: rb.run.level, label: rb.g.label, n: rb.g.s.enemies.length, hp: e.maxHp, base: Math.round(20 * rb.RUN.RULES.tough * (1 + rb.RUN.RULES.levelHp * 2)) };
    });
    must(r.level === 2 && r.label.includes('fondària 2') && r.n === 4 && r.hp === r.base, `la sala no és de fondària 2: ${JSON.stringify(r)}`);
    await shot('32-fondaria-sala.jpg');
  } else if (what === 'victoria') {
    // Guanyar a la fondària més alta oberta n'obre una altra
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(140);
      for (const e of rb.g.s.enemies) e.hp = 1;
      for (let n = 0; rb.g.s.phase !== 'clear' && rb.g.s.phase !== 'dead' && n < 30; n++) {
        const b = rb.bestShot();
        rb.launch(b.ang, 1);
        rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
      }
      rb.steps(200);
      rb.manual(false);
    });
    await page.waitForTimeout(2600);
    must(await page.locator('.final').count(), 'no surt el resum de la victòria');
    const note = await page.locator('.final .avis').textContent();
    const s = await R(() => [window.rebot.save.depth, window.rebot.save.level, window.rebot.save.stats.top, window.rebot.save.stats.wins]);
    must(/fondària 1/.test(note) && s.join() === '1,1,1,1', `la victòria no ha obert la fondària: ${note} ${JSON.stringify(s)}`);
    await shot('33-victoria.jpg');
    await page.click('.final .boto:not(.fluix)');
    await page.waitForTimeout(900);
    must((await page.locator('.fondaria b').textContent()) === 'Fondària 1', 'el campament no ofereix la fondària nova');
  } else {
    throw new Error('falta el paràmetre captura');
  }
};
