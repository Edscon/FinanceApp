// La Vetlla, el segon mode: una nit en una sola sala, amb onades cada hora.
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=campament&calabos=vetlla&record=7" 360 760 2
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=hora&calabos=vetlla&seed=7&zona=1&pas=3&sala=hora&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=matinada&calabos=vetlla&seed=7&zona=3&pas=2&sala=hora&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=cap&calabos=vetlla&seed=7&zona=2&pas=4&sala=cap&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=alba&calabos=vetlla&seed=7&zona=3&pas=4&sala=cap&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/vetlla.cjs "captura=seguida&calabos=vetlla&seed=7&zona=1&pas=1&sala=hora&millores=max" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  const snap = async (name, n = 20) => {
    await R((k) => window.rebot.steps(k), n);
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(1));
    await shot(name);
  };
  if (what === 'campament') {
    must(/La Vetlla/.test(await page.locator('.boto.baixa').innerText()) && (await page.locator('.ala.modes.actiu').count()), 'la Vetlla no és el mode triat');
    await shot('207-vetlla-campament.jpg');
    await page.click('.ala.modes');
    await page.waitForTimeout(400);
    const txt = await page.locator('.mapa[data-id=vetlla]').innerText();
    must(/Rècord: 7 hores/.test(txt), `la targeta no diu el rècord: ${txt}`);
    return;
  }
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(200);
  });
  // Un torn: el llançament que fa més cops, sense dibuixar-lo, i amb tota la vida
  const turn = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = s.hero.maxHp;
      const b = rb.bestShot();
      rb.launch(b.ang, 1);
      rb.steps(2400, (log, q) => q.phase === 'aim' || q.phase === 'clear' || q.phase === 'dead', true);
      rb.steps(30, null, true);
      return { phase: rb.g.s.phase, live: rb.g.s.enemies.length, left: rb.g.s.horde.left.length, marks: rb.g.s.horde.marks.length };
    });

  if (what === 'hora' || what === 'matinada') {
    let st = null;
    for (let i = 0; i < 6; i++) {
      st = await turn();
      if (st.marks > 0 && st.live >= 5) break;
    }
    must(st.marks > 0, `no se n’anuncia cap: ${JSON.stringify(st)}`);
    await snap(what === 'hora' ? '208-vetlla-hora.jpg' : '209-vetlla-matinada.jpg');
  } else if (what === 'cap') {
    await turn();
    must(await R(() => window.rebot.g.s.enemies.some((e) => e.boss)), 'no hi ha cap');
    await snap('210-vetlla-cap.jpg');
  } else if (what === 'alba') {
    // Vèncer l'últim cap: s'ha fet de dia, amb dotze hores i rècord
    await R(() => window.rebot.g.s.enemies.forEach((e) => (e.hp = e.boss ? 1 : e.hp)));
    let st = { phase: 'aim' };
    for (let i = 0; i < 45 && st.phase === 'aim'; i++) {
      st = await turn();
      await R(() => window.rebot.g.s.enemies.forEach((e) => (e.hp = 1)));
    }
    must(st.phase === 'clear', `el cap no cau: ${JSON.stringify(st)}`);
    await R(() => window.rebot.steps(200, null, true));
    await page.waitForTimeout(1600);
    const txt = await page.locator('body').innerText();
    must(/S’ha fet de dia/.test(txt) && /Rècord nou/.test(txt) && /12\s*hores/.test(txt), `el final no és el que toca: ${txt.slice(0, 400)}`);
    await shot('211-vetlla-alba.jpg');
  } else if (what === 'seguida') {
    // Tota una hora: s'acaba, es tria la relíquia i la següent comença al mateix lloc, sense portes
    let st = { phase: 'aim' };
    for (let i = 0; i < 45 && st.phase === 'aim'; i++) st = await turn();
    must(st.phase === 'clear', `l’hora no s’acaba: ${JSON.stringify(st)}`);
    await R(() => window.rebot.steps(120, null, true));
    await page.waitForTimeout(400);
    const pos = await R(() => [window.rebot.g.s.hero.x, window.rebot.g.s.hero.y]);
    await page.locator('.reliquia, .carta').first().click();
    await page.waitForTimeout(500);
    // Confirmar, si la tria ho demana
    const ok = page.locator('button:has-text("Agafa")');
    if (await ok.count()) await ok.first().click();
    await page.waitForTimeout(500);
    await R(() => window.rebot.steps(80, null, true));
    const now = await R(() => ({ step: window.rebot.run.step, at: [window.rebot.g.s.hero.x, window.rebot.g.s.hero.y], n: window.rebot.g.s.enemies.length, hours: window.rebot.run.hours }));
    must(now.step === 2 && now.hours === 1, `no ha començat la segona hora: ${JSON.stringify(now)}`);
    must(Math.hypot(now.at[0] - pos[0], now.at[1] - pos[1]) < 1, 'l’heroi ha canviat de lloc');
    must(now.n >= 5, 'no hi ha ningú a la segona hora');
  } else throw new Error(`captura desconeguda: ${what}`);
};
