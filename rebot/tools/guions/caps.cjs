// Captures i comprovacions dels caps amb dues fases (fase 13): el canvi de fase i el segon repertori de cada cap.
// `fase=2` fa començar el cap a la segona fase; sense, el guió el porta a mitja vida i comprova el canvi.
//   node tools/play.cjs tools/guions/caps.cjs "captura=canvi&seed=4&zona=1&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps.cjs "captura=campana&seed=4&zona=1&sala=cap&pas=6&fase=2" 360 760 2
//   node tools/play.cjs tools/guions/caps.cjs "captura=flor&seed=4&zona=2&sala=cap&pas=6&fase=2" 360 760 2
//   node tools/play.cjs tools/guions/caps.cjs "captura=forjador&seed=4&zona=3&sala=cap&pas=6&fase=2" 360 760 2
//   node tools/play.cjs tools/guions/caps.cjs "captura=forjador&seed=4&zona=3&sala=cap&pas=6&fase=2" 360 640 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(150);
  });
  // L'estat del cap, tal com el veu el joc
  const boss = () =>
    R(() => {
      const s = window.rebot.g.s;
      const e = s.enemies.find((x) => x.boss);
      if (!e) return null;
      return { phase: e.phase, hp: e.hp, max: e.maxHp, kind: e.intent ? e.intent.kind : '', n: e.intent ? e.intent.n : 0, open: e.open, ward: e.ward, spikes: !!e.mem.spikes, hot: !!e.mem.hot, zones: s.enemies.length, x: e.x, y: e.y };
    });
  // Deixa passar un torn sense tocar el cap (un llançament curt cap a un costat) i amb la vida plena, perquè el guió no depengui de la sort
  const pass = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = s.hero.maxHp;
      rb.launch(s.hero.x < 89 ? 0 : Math.PI, 0.22);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      rb.steps(40);
      return s.phase;
    });
  const until = async (kind, n = 0, max = 8) => {
    for (let i = 0; i < max; i++) {
      const b = await boss();
      if (b.kind === kind && (!n || b.n === n)) return b;
      must((await pass()) === 'aim', `la sala s’ha acabat abans de veure «${kind}»`);
    }
    throw new Error(`el cap no anuncia «${kind}»`);
  };
  const snap = async (name) => {
    await R(() => window.rebot.steps(30));
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    await shot(name);
  };

  if (what === 'canvi') {
    // El cap, a un cop de la meitat; l'heroi, amb prou força per passar-se'n
    await R(() => {
      const s = window.rebot.g.s;
      const e = s.enemies.find((x) => x.boss);
      e.hp = Math.ceil(e.maxHp * 0.5) + 6;
      s.hero.atk = 60;
      s.hero.hp = s.hero.maxHp;
    });
    const first = (await boss()).kind;
    const got = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const e = s.enemies.find((x) => x.boss);
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      return rb.steps(2400, (log) => log.includes('phase'));
    });
    let b = await boss();
    must(b.phase === 2, 'el cap no ha canviat de fase');
    must(b.hp === Math.ceil(b.max * 0.5), `el cop no s’ha aturat a mitja vida: ${b.hp}/${b.max}`);
    must(b.ward && b.kind === 'shift', 'no queda protegit mentre canvia');
    await R(() => window.rebot.steps(34));
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    await shot('113-canvi-de-fase.jpg');
    const n0 = b.zones;
    await R(() => {
      const rb = window.rebot;
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      rb.steps(40);
    });
    b = await boss();
    must(!b.ward, 'continua protegit quan li torna a tocar');
    must(b.kind === 'peal', `no comença el segon repertori: ${b.kind} (abans: ${first})`);
    must(b.zones > n0 - 1, 'no ha cridat reforços');
    console.log('ok', JSON.stringify({ got: !!got, hp: b.hp, max: b.max }));
    return;
  }

  let b = await boss();
  must(b && b.phase === 2, 'el cap no comença a la segona fase');

  if (what === 'campana') {
    await until('peal');
    await snap('114-campana-repic.jpg');
    b = await until('knell', 2);
    await snap('115-toc-de-morts.jpg');
    await until('knell', 1);
    await snap('116-toc-de-morts-a-punt.jpg');
    // Es trenca a cops: amb prou força, un sol llançament de dret cap a ella (i amb vida de sobres, perquè no mori del cop)
    const hurt = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const e = s.enemies.find((x) => x.boss);
      e.hp = e.maxHp;
      s.hero.atk = e.intent.need + 2;
      s.hero.hp = s.hero.maxHp;
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      const log = [];
      rb.steps(2400, (l, st) => {
        for (const t of l) log.push(t);
        return st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead';
      });
      rb.steps(40);
      return log.includes('break');
    });
    must(hurt, 'el toc de morts no s’ha trencat');
    b = await boss();
    must(b && b.open && b.kind === 'open', `la campana no queda atordida: ${b && b.kind}`);
    await snap('117-campana-atordida.jpg');
  } else if (what === 'flor') {
    b = await until('rows');
    must(b.spikes, 'la flor no està tancada mentre treu les arrels');
    await snap('118-flor-files.jpg');
    b = await until('open');
    must(b.open && !b.spikes, 'la flor no queda oberta');
    await snap('119-flor-oberta.jpg');
  } else if (what === 'forjador') {
    b = await until('rain');
    must(b.hot, 'el forjador no està roent mentre fa ploure brases');
    await snap('120-forjador-pluja.jpg');
    await until('beam');
    await snap('121-forjador-raigs.jpg');
    b = await until('open');
    must(b.open && !b.hot, 'el forjador no queda atordit');
  } else throw new Error(`captura desconeguda: ${what}`);
  console.log('ok');
};
