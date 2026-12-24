// Trobades pel camí: l'Eriçó de les espases, la Dispesera i la Fornal, cadascun amb el seu tracte.
//   node tools/play.cjs tools/guions/trobades.cjs "captura=erico&zona=1&seed=3&sala=trobada&qui=erico&hp=2" 360 760 2
//   node tools/play.cjs tools/guions/trobades.cjs "captura=arma&zona=2&seed=7&sala=combat&arma=fletxa&enemics=rata,rata,rata,guardia:1&n=4" 360 760 2
//   node tools/play.cjs tools/guions/trobades.cjs "captura=casera&zona=2&seed=4&sala=trobada&qui=casera&hp=2&or=60" 360 760 2
//   node tools/play.cjs tools/guions/trobades.cjs "captura=palla&zona=2&seed=4&sala=trobada&qui=casera&hp=1&or=33" 360 760 2
//   node tools/play.cjs tools/guions/trobades.cjs "captura=fornal&zona=3&seed=5&sala=trobada&qui=fornal&or=130&reliquies=orbes,espurna,molla,cor" 360 760 2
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
    window.rebot.steps(260);
  });
  const run = () => R(() => (({ gold, hp, relics, arma, baseMaxHp }) => ({ gold, hp, relics, arma, baseMaxHp }))(window.rebot.run));
  const hero = () => R(() => (({ hp, maxHp }) => ({ hp, maxHp }))(window.rebot.g.s.hero));
  // S'hi acosta (un llançament recte des de sota) i s'obre el plafó dels tractes
  const parla = async (who) => {
    await R((w) => {
      const { g, launch, steps } = window.rebot;
      const p = g.s.props.find((o) => o.type === w);
      g.s.props = g.s.props.filter((o) => o === p || Math.abs(o.x - p.x) > 16 || o.y < p.y - 10);
      Object.assign(g.s.hero, { x: p.x, y: p.y + 60 });
      launch(-Math.PI / 2, 0.45);
      steps(200, () => g.s.phase === 'aim' || g.s.phase === 'clear');
      steps(40);
    }, who);
    await page.waitForSelector('.tracte', { timeout: 6000 });
    await page.waitForTimeout(900);
  };
  const tria = async (id) => {
    await page.click(`.carta[data-tracte="${id}"]`);
    await page.waitForTimeout(700);
  };

  if (what === 'arma') {
    // La fletxa travessa tothom: la guia passa per sobre dels tres, i a baix es veu l'arma amb els combats que li queden
    await R(() => {
      const { g, steps } = window.rebot;
      const s = g.s;
      s.props = s.props.filter((p) => Math.abs(p.x - 89) > 26);
      s.enemies.forEach((e, i) => Object.assign(e, i < 3 ? { x: 89, y: 176 - i * 44 } : { x: 146, y: 96 }));
      Object.assign(s.hero, { x: 89, y: 240 });
      window.rebot.aim(-Math.PI / 2, 0.9);
      steps(20);
    });
    await page.waitForTimeout(200);
    await shot('277-arma-fletxa.jpg');
    const t = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      window.rebot.aim(null);
      const n = log.length;
      launch(-Math.PI / 2, 0.9);
      steps(60);
      return log.slice(n).filter((x) => x === 'hit' || x === 'kill').length;
    });
    must(t >= 3, `la fletxa no els travessa tots: ${t}`);
    return;
  }

  if (what === 'erico') {
    await shot('275-trobada-erico.jpg');
    await parla('erico');
    await shot('276-tracte-erico.jpg');
    must((await page.$$('.tracte .carta')).length === 3, 'l’Eriçó ha de proposar tres tractes');
    const id = await R(() => document.querySelector('.tracte .carta[data-tracte]:not([data-tracte="te"])').dataset.tracte);
    await tria(id);
    const r = await run();
    must(r.arma && r.arma.id === id && r.arma.left === 4, `no s’ha endut l’arma: ${JSON.stringify(r.arma)}`);
    must(!(await page.$('.tracte')), 'el plafó no s’ha tancat');
    return;
  }

  if (what === 'casera') {
    await shot('278-trobada-dispesera.jpg');
    await parla('casera');
    await shot('279-tracte-dispesera.jpg');
    await tria('cambra');
    const [r, h] = [await run(), await hero()];
    must(r.gold < 60 && h.maxHp === 8 && h.hp === 8, `la cambra no ha fet el que diu: ${JSON.stringify([r, h])}`);
    return;
  }

  if (what === 'palla') {
    await parla('casera');
    must(await page.$('.carta.car[data-tracte="cambra"]'), 'la cambra hauria de sortir massa cara');
    await tria('palla');
    const [r, h] = [await run(), await hero()];
    must(r.gold === 0 && h.hp === h.maxHp, `la palla no ha fet el que diu: ${JSON.stringify([r, h])}`);
    await R(() => window.rebot.steps(30));
    // Si passes de llarg pots tornar-hi, però un cop fet el tracte ja no s'obre
    must(!(await page.$('.tracte')), 'el plafó no s’ha tancat');
    return;
  }

  if (what === 'fornal') {
    await shot('280-trobada-fornal.jpg');
    await parla('fornal');
    await shot('281-tracte-fornal.jpg');
    const abans = await run();
    const ids = await R(() => [...document.querySelectorAll('.tracte .carta')].map((c) => c.dataset.tracte));
    must(ids.length === 3, `la Fornal hauria de tenir tres feines: ${ids}`);
    await page.click(`.carta[data-tracte="${ids[0]}"]`);
    await page.waitForTimeout(900);
    const r = await run();
    must(r.gold < abans.gold && r.relics.join() !== abans.relics.join(), `no ha treballat: ${JSON.stringify([ids, abans, r])}`);
    await shot('282-fornal-feta.jpg');
  }
};
