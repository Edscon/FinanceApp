// Comprovacions de la fase 8: la partida es reprèn si l'aplicació es tanca a mitges.
// Ús: node tools/play.cjs tools/guions/fase8.cjs "" 360 760 2
const { rebots } = require('./comu.cjs');
const premi = require('../premi.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  const boot = () => page.waitForFunction(() => window.rebot && window.rebot.g.s && !document.getElementById('carrega'), null, { timeout: 15000 });
  await R(() => localStorage.clear());
  await page.reload();
  await boot();
  await page.waitForTimeout(600);
  must((await R(() => window.rebot.g.mode)) === 'camp', 'sense partida desada ha d’obrir el campament');
  // Comença una partida, neteja la primera sala i passa a la segona
  await rebots(page);
  await page.waitForTimeout(2400);
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    for (let n = 0; rb.g.s.phase !== 'clear' && rb.g.s.phase !== 'dead' && n < 40; n++) {
      const b = rb.bestShot();
      rb.launch(b.ang, 1);
      rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
    }
  });
  await premi(page);
  const before = await R(() => {
    const rb = window.rebot;
    const t = rb.shotTo(0);
    rb.launch(t.ang, t.p);
    rb.steps(700, (log) => log.includes('exit'));
    rb.steps(120);
    rb.manual(false);
    const s = rb.g.s;
    return { step: rb.run.step, hp: s.hero.hp, gold: rb.run.gold, kind: rb.g.room.kind, enemies: s.enemies.map((e) => [e.type, Math.round(e.x), Math.round(e.y)]), seed: rb.run.seed };
  });
  must(before.step === 2, `no ha arribat a la segona sala: ${JSON.stringify(before)}`);
  // L'aplicació es tanca de cop i es torna a obrir
  await page.reload();
  await boot();
  await page.waitForTimeout(500);
  const after = await R(() => {
    const rb = window.rebot;
    const s = rb.g.s;
    return { mode: rb.g.mode, step: rb.run.step, hp: s.hero.hp, gold: rb.run.gold, kind: rb.g.room.kind, enemies: s.enemies.map((e) => [e.type, Math.round(e.x), Math.round(e.y)]), seed: rb.run.seed, banner: rb.g.banner && rb.g.banner.text, demo: rb.g.demo };
  });
  must(after.mode === 'run' && after.step === 2 && after.seed === before.seed && after.kind === before.kind && after.gold === before.gold && after.hp === before.hp, `la partida no s’ha reprès igual: ${JSON.stringify([before, after])}`);
  must(JSON.stringify(after.enemies) === JSON.stringify(before.enemies), 'la sala represa no és la mateixa');
  must(after.banner === 'Partida represa' && !after.demo, 'falta l’avís de partida represa');
  await page.waitForTimeout(500);
  await shot('35-represa.jpg');
  // Abandonar-la la tanca del tot: en tornar a obrir, campament
  await page.waitForTimeout(1800);
  await page.click('.pausa');
  await page.waitForTimeout(400);
  await page.click('.ajustos .boto.fluix');
  await page.waitForTimeout(200);
  await page.click('.ajustos .boto.fluix');
  await page.waitForTimeout(700);
  must(await R(() => localStorage.getItem('rebot.partida.v1') === null), 'la partida acabada no s’ha esborrat');
  await page.reload();
  await boot();
  await page.waitForTimeout(500);
  must((await R(() => [window.rebot.g.mode, window.rebot.save.stats.runs].join())) === 'camp,1', 'després d’abandonar ha d’obrir el campament');
  // Un desat malmès no bloqueja el joc
  await R(() => localStorage.setItem('rebot.partida.v1', '{"run":{"hero":"ningú"},"kind":"combat"}'));
  await page.reload();
  await boot();
  await page.waitForTimeout(400);
  must((await R(() => window.rebot.g.mode)) === 'camp' && (await R(() => localStorage.getItem('rebot.partida.v1') === null)), 'un desat malmès hauria de portar al campament');
};
