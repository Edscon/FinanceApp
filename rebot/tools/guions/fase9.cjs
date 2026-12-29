// Captures del repàs final en altres mides de pantalla.
// Ús: node tools/play.cjs tools/guions/fase9.cjs "captura=petit&granats=320&herois=tots&calabos=baixada&fosc=si" 360 640 2
//     node tools/play.cjs tools/guions/fase9.cjs "captura=tauleta&seed=9&zona=1&pas=6&sala=cap" 800 1280 1
//     node tools/play.cjs tools/guions/fase9.cjs "captura=ajustos&granats=320" 360 760 2
module.exports = async (page, shot) => {
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForTimeout(1200);
  if (what === 'petit') {
    // En un mòbil curt hi cap tot, sense trepitjar-se, i el botó de millorar queda sencer
    const boxes = await page.evaluate(() => ['.casa', '.qui', '.juga', '.baix'].map((q) => {
      const r = document.querySelector(`.camp ${q}`).getBoundingClientRect();
      return [q, Math.round(r.top), Math.round(r.bottom)];
    }));
    for (let i = 1; i < boxes.length; i++) must(boxes[i][1] >= boxes[i - 1][2] - 2, `${boxes[i][0]} trepitja ${boxes[i - 1][0]}: ${JSON.stringify(boxes)}`);
    // La missió de dalt, entre les dues columnes de botons
    const T = await page.evaluate(() => {
      const t = document.querySelector('.tira').getBoundingClientRect();
      return [...document.querySelectorAll('.laterals .rombe')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top; }).map((e) => e.dataset.va);
    });
    must(!T.length, `la missió tapa ${T}`);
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
    const last = page.locator('.camp .millora-una');
    const lb = await last.boundingBox();
    const nav = await page.locator('.camp .baix').boundingBox();
    must(lb && lb.y + lb.height <= nav.y + 2, 'el botó de millorar queda tapat per la barra de baix');
  } else if (what === 'tauleta') {
    await page.waitForTimeout(1800);
    await shot('38-tauleta.jpg');
  } else if (what === 'ajustos') {
    await page.click('.camp .menu');
    await page.waitForTimeout(700);
    const v = await page.evaluate(() => [document.querySelector('.ajustos .versio')?.textContent, window.rebot.HEROES ? 1 : 0]);
    must(/^Rebot \d+\.\d+(\.\d+)?$/.test(v[0] || ''), `els ajustos no diuen la versió: ${v[0]}`);
    await shot('39-versio.jpg');
  }
};
