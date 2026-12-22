// Captures de la fase 1: punteria, vol amb rebots i sala amb forat.
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  await page.waitForTimeout(400);
  // Punteria real amb el dit: estira avall a la dreta
  await page.mouse.move(180, 600);
  await page.mouse.down();
  await page.mouse.move(232, 688, { steps: 6 });
  await page.waitForTimeout(160);
  await shot('04-punteria.jpg');
  await page.mouse.up();
  await page.waitForTimeout(300);
  await R(() => { window.rebot.manual(true); window.rebot.steps(600, (log, s) => s.phase === 'aim'); });
  // Busca el tir que fa més cops i atura't just després del tercer
  await R(() => {
    const rb = window.rebot;
    const b = rb.bestShot();
    rb.log.length = 0;
    rb.launch(b.ang, 1);
    rb.steps(500, (log) => log.filter((t) => t === 'hit').length >= Math.min(3, b.hits));
    rb.steps(4);
  });
  await shot('05-rebots.jpg');
  await R(() => { window.rebot.steps(900, (log, s) => s.phase === 'aim' || s.phase === 'clear'); window.rebot.next(); window.rebot.steps(20); window.rebot.aim(-2.0, 0.8); window.rebot.steps(8); });
  await shot('06-forat.jpg');
};
