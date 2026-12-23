// Relíquies de nivell 2, fusions i orbes.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/fusions.cjs "captura=tria&seed=7&pas=3&sala=hard&reliquies=pedra,tall%2B,orbes,polvora" 360 760 2
//   node tools/play.cjs tools/guions/fusions.cjs "captura=fusio&seed=7&pas=3&sala=hard&reliquies=pedra,tall%2B,orbes" 360 760 2
//   node tools/play.cjs tools/guions/fusions.cjs "captura=orbes&seed=7&pas=3&reliquies=constellacio" 360 760 2
module.exports = async (page, shot) => {
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  if (what === 'tria' || what === 'fusio') {
    await page.evaluate(async () => {
      const { RELIC } = await import(new URL('js/relics.js', location.href).href);
      const UI = await import(new URL('js/ui.js', location.href).href);
      const r = window.rebot;
      UI.relicChoice({
        title: 'Tria una relíquia',
        relics: ['pedra+', 'espurna', 'tro'].map((id) => RELIC[id]),
        owned: r.run.relics,
        skip: 12,
        onPick: (id) => r.take(id),
        onSkip: () => {},
      });
    });
    await page.waitForTimeout(900);
    must((await page.locator('.carta .conj.on').count()) === 1, 'la tria no avisa de la fusió');
    must((await page.locator('.carta .conj.prop').count()) >= 1, 'la tria no diu què es pot fondre amb el que ja portes');
    if (what === 'tria') {
      await shot('180-tria-fusio.jpg');
      return;
    }
    await page.locator('.carta').first().click();
    await page.waitForSelector('.fusio', { timeout: 5000 });
    await page.waitForTimeout(700);
    must((await page.evaluate(() => window.rebot.run.relics.join())) === 'orbes,fil', 'no s’ha fet la fusió');
    await shot('181-fusio.jpg');
  } else if (what === 'orbes') {
    const hit = await page.evaluate(() => {
      const r = window.rebot;
      r.manual(true);
      r.steps(40);
      const s = r.g.s;
      const e = s.enemies[0];
      s.hero.x = e.x;
      s.hero.y = e.y + e.r + s.hero.r + 2;
      const hp = e.hp;
      r.launch(Math.PI / 2, 0.12);
      r.steps(400, () => s.phase !== 'flight');
      r.steps(3);
      return { mal: hp - e.hp, d: Math.hypot(e.x - s.hero.x, e.y - s.hero.y), orbs: s.mods.orbs, fase: s.phase };
    });
    must(hit.mal > 0, `els orbes no fan mal: ${JSON.stringify(hit)}`);
    await page.waitForTimeout(120);
    await shot('182-orbes.jpg');
  }
};
