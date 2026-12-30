// Captures i comprovacions de la fase 6 (so, pausa, ajustos i ajuda del primer llançament).
// Ús:
//   node tools/play.cjs tools/guions/fase6.cjs "captura=ajuda" 360 760 2
//   node tools/play.cjs tools/guions/fase6.cjs "captura=so&seed=4&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/fase6.cjs "captura=pausa" 360 760 2
const { rebots, aInici } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  const drag = async (dx, dy) => {
    const box = await page.locator('#game').boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height * 0.6;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + dx, cy + dy, { steps: 6 });
    await page.mouse.up();
  };
  await page.waitForTimeout(900);

  if (what === 'ajuda') {
    // Jugador nou: el consell surt a l'inici, i el gest d'ajuda a la primera sala, fins al primer llançament
    must(await page.locator('.camp .pista').count(), 'el consell per començar no surt a l’inici');
    await rebots(page);
    await page.waitForTimeout(2600);
    must(await R(() => window.rebot.g.demo && window.rebot.g.mode === 'run'), 'el gest d’ajuda no surt a la primera sala');
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.g.time = 2.3 * 9 + 1.3;
      rb.tick(0.001);
    });
    await shot('28-ajuda.jpg');
    await R(() => window.rebot.manual(false));
    await drag(20, 120);
    await page.waitForTimeout(3000);
    must(!(await R(() => window.rebot.g.demo)), 'el gest d’ajuda hauria de desaparèixer després del primer llançament');
  } else if (what === 'so') {
    // La música ja és a punt en obrir el joc, i sona així que l'aparell ho permet; segueix la zona i el cap final
    must(await R(() => window.rebot.A.state().on && !!window.rebot.A.state().want), 'la música no és a punt des del principi');
    await drag(15, 120);
    await page.waitForTimeout(1500);
    const a = await R(() => window.rebot.A.state());
    must(a.running && a.music === 'cripta' && a.boss, `la música del cap final no sona: ${JSON.stringify(a)}`);
    must(a.played.launch >= 1, `no ha sonat el llançament: ${JSON.stringify(a.played)}`);
    await page.waitForTimeout(2500);
    const b = await R(() => window.rebot.A.state().played);
    console.log('sons', JSON.stringify(b));
    must(Object.keys(b).length >= 3, 'han sonat massa pocs efectes');
  } else if (what === 'pausa') {
    // Ajustos al campament: es desen
    await page.click('.camp .menu');
    await page.waitForTimeout(450);
    await shot('30-ajustos.jpg');
    await page.click('.commuta:nth-child(3)');
    await page.waitForTimeout(250);
    const o = await R(() => [window.rebot.save.opts.musica, JSON.parse(localStorage.getItem('rebot.desat.v1')).opts.musica, window.rebot.A.state().music]);
    must(o[0] === false && o[1] === false && o[2] === null, `la música no s’ha apagat: ${JSON.stringify(o)}`);
    await page.click('.commuta:nth-child(3)');
    await page.click('.ajustos .boto:not(.fluix)');
    await page.waitForTimeout(400);
    // Pausa dins la partida: el temps s'atura; abandonar torna a l'inici amb els granats
    await rebots(page);
    await page.waitForTimeout(2400);
    await drag(15, 120);
    await page.waitForTimeout(500); // en ple vol: més tard, si el tret buida la sala, sortiria el premi i no la pausa
    await page.click('.pausa');
    await page.waitForTimeout(450);
    await shot('29-pausa.jpg');
    const t0 = await R(() => window.rebot.g.s.time);
    await page.waitForTimeout(400);
    must((await R(() => window.rebot.g.s.time)) === t0, 'la pausa no atura la partida');
    await page.click('.ajustos .boto:not(.fluix)');
    await page.waitForTimeout(500);
    must((await R(() => window.rebot.g.s.time)) > t0, 'en continuar, la partida no es reprèn');
    await page.click('.pausa');
    await page.waitForTimeout(400);
    await page.click('.ajustos .boto.fluix');
    await page.waitForTimeout(200);
    must((await R(() => window.rebot.g.mode)) === 'run', 'abandonar ha de demanar confirmació');
    await page.click('.ajustos .boto.fluix');
    await page.waitForTimeout(700);
    must(await page.locator('.final').count(), 'no surt el resum en abandonar');
    await aInici(page);
    await page.waitForTimeout(800);
    const s = await R(() => [window.rebot.g.mode, window.rebot.save.stats.runs, window.rebot.A.state().want]);
    must(s[0] === 'camp' && s[1] === 1 && s[2] === 'camp', `no ha tornat bé al campament: ${JSON.stringify(s)}`);
  } else {
    throw new Error('falta el paràmetre captura');
  }
};
