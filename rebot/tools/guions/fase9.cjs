// Captures del repàs final en altres mides de pantalla.
// Ús: node tools/play.cjs tools/guions/fase9.cjs "captura=petit&espurnes=320&herois=tots&calabos=baixada&fosc=si" 360 640 2
//     node tools/play.cjs tools/guions/fase9.cjs "captura=tauleta&seed=9&zona=1&pas=6&sala=cap" 800 1280 1
//     node tools/play.cjs tools/guions/fase9.cjs "captura=ajustos&espurnes=320" 360 760 2
module.exports = async (page, shot) => {
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForTimeout(1200);
  if (what === 'petit') {
    // En un mòbil curt hi cap tot, sense trepitjar-se, i la llista de millores es pot recórrer fins al final
    const boxes = await page.evaluate(() => ['.tira', '.laterals', '.qui', '.juga', '.baix'].map((q) => {
      const r = document.querySelector(`.camp ${q}`).getBoundingClientRect();
      return [q, Math.round(r.top), Math.round(r.bottom)];
    }));
    for (let i = 1; i < boxes.length; i++) must(boxes[i][1] >= boxes[i - 1][2] - 2, `${boxes[i][0]} trepitja ${boxes[i - 1][0]}: ${JSON.stringify(boxes)}`);
    await shot('37-mobil-petit.jpg');
    // El consell de principiant marxa quan ja s'han jugat tres viatges
    must((await page.locator('.camp .pista').count()) === 1, 'a qui comença li cal saber de què va');
    await page.evaluate(() => {
      window.rebot.save.stats.nits = 3;
      window.rebot.camp();
    });
    await page.waitForTimeout(900);
    must((await page.locator('.camp .pista').count()) === 0, 'a qui ja ha jugat no li cal el consell de principiant');
    await page.click('.pestanya[data-va=millores]');
    await page.waitForTimeout(400);
    const last = page.locator('.camp .rotlle .carta').last();
    await last.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const lb = await last.boundingBox();
    const nav = await page.locator('.camp .baix').boundingBox();
    must(lb && lb.y + lb.height <= nav.y + 2, 'l’última millora queda tapada per la barra de baix');
  } else if (what === 'tauleta') {
    await page.waitForTimeout(1800);
    await shot('38-tauleta.jpg');
  } else if (what === 'ajustos') {
    await page.click('.camp .roda');
    await page.waitForTimeout(700);
    const v = await page.evaluate(() => [document.querySelector('.ajustos .versio')?.textContent, window.rebot.HEROES ? 1 : 0]);
    must(/^Rebot \d+\.\d+(\.\d+)?$/.test(v[0] || ''), `els ajustos no diuen la versió: ${v[0]}`);
    await shot('39-versio.jpg');
  }
};
