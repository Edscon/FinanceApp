// Captures i comprovacions de la fase 5 (campament, herois, millores, habilitats i segon alè).
// Ús:
//   node tools/play.cjs tools/guions/fase5.cjs "captura=camp&espurnes=135&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/fase5.cjs "captura=herois&espurnes=135" 360 760 2
//   node tools/play.cjs tools/guions/fase5.cjs "captura=millores&espurnes=400" 360 760 2
//   node tools/play.cjs tools/guions/fase5.cjs "captura=habilitat&heroi=roc&seed=5&enemics=rata,ratpenat&n=6" 360 760 2
//   node tools/play.cjs tools/guions/fase5.cjs "captura=ale&seed=5&millores=max" 360 760 2
const { rebots } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForTimeout(900);

  if (what === 'camp') {
    must((await R(() => window.rebot.g.mode)) === 'camp', 'no és al campament');
    await shot('22-campament.jpg');
    // Des de «Modes» comença una partida de rebots
    await rebots(page);
    await page.waitForTimeout(2000);
    must((await R(() => window.rebot.g.mode)) === 'run', 'la partida no ha començat');
    must((await R(() => window.rebot.g.s.enemies.length)) > 0, 'la primera sala no té enemics');
  } else if (what === 'herois') {
    await page.click('.pestanya[data-va=herois]');
    await page.waitForTimeout(400);
    must((await R(() => document.querySelectorAll('.carta.heroi.tancat').length)) === (await R(() => window.rebot.META.HERO_IDS.length - 1)), 'tots els herois menys el primer haurien d’estar tancats');
    await page.click('.carta.heroi:nth-child(2)');
    await page.waitForTimeout(600);
    const s = await R(() => ({ hero: window.rebot.save.hero, sparks: window.rebot.save.sparks, room: window.rebot.g.s.hero.type }));
    const left = +q.get('espurnes') - (await R(() => window.rebot.HEROES.guilla.cost));
    must(s.hero === 'guilla' && s.sparks === left && s.room === 'guilla', `compra d’heroi incorrecta: ${JSON.stringify(s)}`);
    await shot('23-herois.jpg');
  } else if (what === 'millores') {
    await page.click('.pestanya[data-va=millores]');
    await page.waitForTimeout(400);
    const bought = ['vida', 'forca', 'forca', 'estalvis', 'sort', 'repos'];
    const spent = await R((ids) => {
      const lvl = {};
      return ids.reduce((a, id) => a + window.rebot.META.UPGRADE[id].cost[(lvl[id] = (lvl[id] || 0) + 1) - 1], 0);
    }, bought);
    for (const id of bought) {
      await page.click(`.carta.millora[data-id="${id}"]`);
      await page.waitForTimeout(160);
    }
    await page.waitForTimeout(500);
    const s = await R(() => ({ up: window.rebot.save.up, sparks: window.rebot.save.sparks, saved: JSON.parse(localStorage.getItem('rebot.desat.v1')) }));
    must(s.up.forca === 2 && s.up.vida === 1 && s.sparks === +q.get('espurnes') - spent, `millores incorrectes (gastat ${spent}): ${JSON.stringify(s)}`);
    must(s.saved && s.saved.up.forca === 2, 'no s’ha desat');
    await shot('24-millores.jpg');
  } else if (what === 'habilitat') {
    await R(() => window.rebot.manual(true));
    await R(() => window.rebot.steps(130)); // espera que marxi el rètol de la zona
    const best = await R(() => window.rebot.bestShot());
    await R((a) => window.rebot.launch(a, 1), best.ang);
    await R(() => window.rebot.steps(400, (log) => log.includes('hit')));
    await R(() => window.rebot.steps(5));
    must(await R(() => window.rebot.skill(40, 40)), 'l’habilitat no s’ha pogut fer servir');
    must(!(await R(() => window.rebot.skill(40, 40))), 'l’habilitat només es pot fer servir un cop per llançament');
    await R(() => window.rebot.steps(7));
    await shot(`25-habilitat.jpg`);
    await R(() => window.rebot.steps(400, (log, s) => s.phase !== 'flight'));
  } else if (what === 'ale') {
    must((await R(() => window.rebot.run.revives)) === 1, 'hauria de tenir un segon alè');
    await R(() => {
      const s = window.rebot.g.s;
      s.hero.hp = 0;
      s.phase = 'dead';
      s.events.push({ t: 'dead' });
    });
    await page.waitForTimeout(1250);
    await shot('26-segon-ale.jpg');
    await page.waitForTimeout(900);
    const s = await R(() => ({ phase: window.rebot.g.s.phase, hp: window.rebot.g.s.hero.hp, left: window.rebot.run.revives, open: window.rebot.UI.isOpen() }));
    const hp = await R(() => window.rebot.RUN.RULES.reviveHp);
    must(s.phase === 'aim' && s.hp === hp && s.left === 0 && !s.open, `el segon alè no ha funcionat: ${JSON.stringify(s)}`);
    // La segona vegada ja no hi ha res a fer
    await R(() => {
      const s = window.rebot.g.s;
      s.hero.hp = 0;
      s.phase = 'dead';
      s.events.push({ t: 'dead' });
    });
    await page.waitForTimeout(2600);
    must(await R(() => window.rebot.UI.isOpen()), 'hauria de sortir el resum de la partida');
  }
};
