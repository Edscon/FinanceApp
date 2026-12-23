// Els enemics que fan pensar (Enterramorts, Aranya i Follet) i els grups pensats de cada zona.
//   node tools/play.cjs tools/guions/pensar.cjs "captura=enterramorts&seed=4&zona=1&pas=4" 360 760 2
//   node tools/play.cjs tools/guions/pensar.cjs "captura=aranya&seed=4&zona=2&pas=3" 360 760 2
//   node tools/play.cjs tools/guions/pensar.cjs "captura=follet&seed=4&zona=3&pas=3" 360 760 2
//   node tools/play.cjs tools/guions/pensar.cjs "captura=grup&seed=4&zona=1&pas=4&sala=hard" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(170);
  });
  const snap = async (name, n = 30) => {
    await R((k) => window.rebot.steps(k), n);
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(1));
    await shot(name);
  };
  // Sala amb els enemics que diguem, tots amb prou vida per no caure
  const cast = (list) =>
    R((l) => {
      const s = window.rebot.g.s;
      s.enemies = [];
      s.hazards = [];
      s.pits = [];
      s.props = s.props.filter((p) => p.type === 'roca');
      for (const [t, x, y, hp] of l) {
        const e = window.rebot.SIM.spawn(s, t, x, y);
        if (hp) e.hp = hp;
        e.intent = { kind: 'rest' };
      }
      window.rebot.steps(30);
    }, list);
  const go = (ang, p) =>
    R(
      ([a, q]) => {
        const rb = window.rebot;
        const s = rb.g.s;
        s.hero.hp = s.hero.maxHp;
        rb.launch(a, q);
        rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'dead' || st.phase === 'clear');
      },
      [ang, p],
    );
  const intent = (type) => R((t) => (window.rebot.g.s.enemies.find((e) => e.type === t) || { intent: {} }).intent.kind, type);

  if (what === 'enterramorts') {
    await cast([['guardia', 60, 90], ['enterramorts', 50, 40], ['rata', 128, 170, 1]]);
    await R(() => {
      const h = window.rebot.g.s.hero;
      h.x = 128;
      h.y = 235;
    });
    await go(-Math.PI / 2, 0.55);
    must((await R(() => window.rebot.g.s.graves.length)) === 1, 'no consta el caigut');
    for (let i = 0; i < 3 && (await intent('enterramorts')) !== 'raise'; i++) await go(0, 0.1);
    must((await intent('enterramorts')) === 'raise', 'l’Enterramorts no el vol aixecar');
    await snap('203-enterramorts.jpg');
    await go(0, 0.1);
    must(await R(() => window.rebot.g.s.enemies.some((e) => e.type === 'rata' && e.poor)), 'la rata no ha tornat');
  } else if (what === 'aranya') {
    await cast([['ull', 120, 60], ['aranya', 50, 60], ['bolet', 40, 130]]);
    let webs = 0;
    for (let i = 0; i < 6 && webs < 2; i++) {
      await go(i % 2 ? Math.PI : 0, 0.12);
      webs = await R(() => window.rebot.g.s.hazards.filter((h) => h.web).length);
    }
    must(webs >= 1, 'no hi ha cap teranyina');
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const w = s.hazards.find((h) => h.web);
      rb.aim(Math.atan2(w.y - s.hero.y, w.x - s.hero.x), 0.9);
    });
    await snap('204-aranya.jpg', 6);
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const w = s.hazards.find((h) => h.web);
      rb.launch(Math.atan2(w.y - s.hero.y, w.x - s.hero.x), 0.9);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'dead');
    });
    must((await intent('aranya')) === 'charge', `l’Aranya no va a buscar l’enganxat: ${await intent('aranya')}`);
  } else if (what === 'follet') {
    await cast([['bomba', 60, 70], ['follet', 90, 40], ['bomba', 120, 70]]);
    for (const a of [-0.3, -0.3, Math.PI + 0.4]) await go(a, 0.35);
    must((await R(() => window.rebot.g.s.hazards.filter((h) => h.kind === 'foc').length)) >= 2, 'el Follet no encén els llocs');
    await snap('205-follet.jpg');
  } else if (what === 'grup') {
    const list = await R(() => window.rebot.g.s.enemies.map((e) => e.type));
    must(list.length >= 3, `la sala és buida: ${list}`);
    await snap('206-grup.jpg');
  } else throw new Error(`captura desconeguda: ${what}`);
};
