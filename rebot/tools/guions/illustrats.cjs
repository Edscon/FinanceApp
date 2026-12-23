// Els personatges il·lustrats: que les imatges es carreguin, que substitueixin el dibuix i que es vegin bé.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/illustrats.cjs "illustrats=si&captura=campament&herois=tots&heroi=fanaler" 360 760 2
//   node tools/play.cjs tools/guions/illustrats.cjs "illustrats=si&captura=retrats&herois=tots&heroi=roc" 360 1500 2
//   node tools/play.cjs tools/guions/illustrats.cjs "illustrats=si&captura=sala&heroi=arna&seed=5&pas=3" 360 760 2
//   node tools/play.cjs tools/guions/illustrats.cjs "illustrats=si&captura=bola&heroi=guilla&seed=5&pas=3" 360 760 2
module.exports = async (page, shot) => {
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(900);
  const res = await page.evaluate(async () => {
    const { SPRITES } = await import(new URL('js/art.js', location.href).href);
    const { IMATGES } = await import(new URL('js/imatges-taula.js', location.href).href);
    const ids = Object.keys(IMATGES);
    return { n: ids.length, sense: ids.filter((id) => !SPRITES[id].still) };
  });
  must(res.n > 0 && !res.sense.length, `imatges que no s'han carregat: ${res.sense.join(', ')}`);
  if (what === 'campament') {
    await shot('176-campament-illustrat.jpg');
  } else if (what === 'retrats') {
    await page.getByText('Herois', { exact: true }).click();
    await page.waitForTimeout(700);
    await shot('177-retrats-illustrats.jpg');
  } else if (what === 'sala') {
    await page.evaluate(() => { window.rebot.manual(true); window.rebot.steps(60); });
    await page.waitForTimeout(150);
    await shot('178-arna-sala.jpg');
  } else if (what === 'bola') {
    await page.evaluate(() => {
      const r = window.rebot;
      r.manual(true);
      r.steps(40);
      r.launch(-1.2, 1);
      r.steps(16);
    });
    await page.waitForTimeout(150);
    await shot('179-guilla-bola.jpg');
  }
};
