// El Pou, el mode sense final: trams de quatre sales i un cap, amb un pacte obligat cada cop que es baixa.
//   node tools/play.cjs tools/guions/pou.cjs "captura=modes&calabos=pou&record=4" 360 760 2
//   node tools/play.cjs tools/guions/pou.cjs "captura=pacte&calabos=pou&seed=7&zona=1&pas=5&sala=cap&millores=max&nivell=10" 360 760 2
//   node tools/play.cjs tools/guions/pou.cjs "captura=sala&calabos=pou&seed=5&zona=6&pas=2&sala=combat&millores=max&pacte=ferro" 360 760 2
//   node tools/play.cjs tools/guions/pou.cjs "captura=final&calabos=pou&seed=7&zona=5&pas=3&sala=combat" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

const { analisi } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'modes') {
    await page.click('.rombe[data-va=modes]');
    await page.waitForTimeout(500);
    const card = page.locator('.mapa[data-id=pou]');
    must(/triat/.test(await card.getAttribute('class')), 'el Pou no és el que hi ha triat');
    await shot('221-pou-inici.jpg');
    must(/Rècord: tram 4/.test(await card.innerText()), `la targeta no diu el rècord: ${await card.innerText()}`);
    await card.locator('[data-avall=true]').click();
    await page.waitForTimeout(400);
    must(/relíquies/.test(await card.innerText()), 'no diu que es comença amb relíquies');
    await shot('222-modes.jpg');
    // Des del tram 4, amb relíquies a la bossa
    await card.locator('.entra').click();
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 8000 });
    const run = await R(() => ({ zone: window.rebot.g.run.zone, from: window.rebot.g.run.from, relics: window.rebot.g.run.relics.length }));
    must(run.zone === 3 && run.from === 3 && run.relics >= 4, `no comença al tram 4: ${JSON.stringify(run)}`);
    return;
  }

  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(200);
  });
  if (what === 'sala') {
    must(/Tram 6/.test(await R(() => window.rebot.g.label)), 'el rètol no diu el tram');
    await R(() => window.rebot.steps(60));
    await shot('223-pou-tram.jpg');
    return;
  }
  if (what === 'final') {
    await R(() => {
      const rb = window.rebot;
      rb.g.run.revives = 0;
      rb.g.s.hero.hp = 1;
      rb.g.run.kills = 74;
      for (let i = 0; i < 25 && rb.g.s.phase !== 'dead'; i++) {
        rb.g.s.hero.hp = Math.min(1, rb.g.s.hero.hp);
        for (const e of rb.g.s.enemies) e.hp = e.maxHp = 9999;
        rb.launch(0.3 + i, 0.5);
        rb.steps(2400, (log, q) => q.phase === 'aim' || q.phase === 'dead', true);
      }
    });
    must(await R(() => window.rebot.g.s.phase === 'dead'), 'no ha caigut');
    await R(() => window.rebot.manual(false));
    await page.waitForSelector('.cos.final', { timeout: 15000 });
    await page.waitForTimeout(2200);
    const txt = await page.locator('.cos.final').innerText();
    must(/tram 5 del Pou/.test(txt) && /Rècord nou/.test(txt), `el resum no quadra: ${txt}`);
    await shot('225-pou-final.jpg');
    await analisi(page);
    must((await page.locator('.analisi .cami .tram').count()) === 4, 'el camí ha de tenir quatre trams');
    return;
  }
  // El cap del primer tram: en vèncer-lo i sortir per la porta, s'ha de signar un pacte
  await R(() => {
    const rb = window.rebot;
    for (let i = 0; i < 60 && rb.g.s.phase !== 'clear'; i++) {
      rb.g.s.hero.hp = rb.g.s.hero.maxHp;
      for (const e of rb.g.s.enemies) e.hp = Math.min(e.hp, 20);
      const b = rb.bestShot();
      rb.launch(b.ang, 1);
      rb.steps(2400, (log, q) => q.phase === 'aim' || q.phase === 'clear' || q.phase === 'dead', true);
    }
  });
  must(await R(() => window.rebot.g.s.phase === 'clear'), 'no s’ha vençut el cap');
  await R(() => window.rebot.manual(false));
  await page.waitForSelector('.carta[data-id], .cos .carta', { timeout: 15000 });
  await page.waitForTimeout(900);
  await page.locator('.cos .carta').first().click();
  await page.waitForTimeout(500);
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(60);
    const t = rb.shotTo(0);
    rb.launch(t.ang, t.p);
    rb.steps(700, (log) => log.includes('exit'));
    rb.steps(30);
    rb.manual(false);
  });
  await page.waitForSelector('.cos.pacte', { timeout: 15000 });
  await page.waitForTimeout(900);
  must((await page.locator('.cos.pacte .boto.fluix').count()) === 0, 'al Pou no s’hauria de poder baixar sense pacte');
  must((await page.locator('.ofrena').count()) === 2, 'hi ha d’haver dos pactes');
  await shot('224-pou-pacte.jpg');
  await page.locator('.ofrena').first().click();
  await page.waitForTimeout(700);
  must(await R(() => !!(window.rebot.g.run.nextPact || window.rebot.g.run.pact)), 'el pacte no ha quedat triat'); // (si ja s'ha baixat, ja és el que compta)
};
