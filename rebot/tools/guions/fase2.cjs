// Captures de la fase 2: enemics amb atacs anunciats, el cop de terra del banyut i el raig de l'ull.
// Ús: node tools/play.cjs tools/guions/fase2.cjs "seed=5&enemics=ratpenat,ull,calavera,llot,banyut&n=5" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  await page.waitForTimeout(300);
  await R(() => { window.rebot.manual(true); window.rebot.steps(10); });
  await shot('07-enemics.jpg');
  for (let t = 0; t < 2; t++) {
    await R(() => {
      const rb = window.rebot;
      rb.launch(Math.PI / 2 + 0.6, 0.3);
      rb.log.length = 0;
      rb.steps(900, (log) => log.includes('strike'));
      rb.steps(7);
    });
    if (t === 0) await shot('08-cop-de-terra.jpg');
    await R(() => { window.rebot.steps(900, (log, s) => s.phase === 'aim' || s.phase === 'dead'); window.rebot.steps(25); });
  }
  await shot('09-foc-i-bassals.jpg');
};
