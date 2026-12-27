// Captures i comprovacions de la interfície: final de partida, pausa, tria de relíquia i canvi de sala.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/interficie.cjs "captura=final&seed=12&zona=2&pas=4&reliquies=oli,tall,espurna&espurnes=60" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=victoria&seed=4&zona=4&sala=cap&pas=6&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=pausa&seed=7&zona=2&pas=3&reliquies=pedra,molla,tall,espurna" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=tria&seed=3&sala=hard&pas=2&reliquies=pedra,molla" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=transicio&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=botiga&seed=9&sala=botiga&pas=3&or=140&hp=3&reliquies=pedra,molla" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  // Juga la sala fins que s'acaba; amb `lose`, es deixa caure
  const play = (lose) => R((lose) => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(30);
    let n = 0;
    while (rb.g.s.phase !== 'clear' && rb.g.s.phase !== 'dead' && n++ < 40) {
      if (lose) rb.launch(Math.PI / 2, 0.2);
      else { const b = rb.bestShot(); rb.launch(b.ang, 1); }
      rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
    }
    rb.steps(200);
    rb.manual(false);
    return rb.g.s.phase;
  }, lose);
  await page.waitForTimeout(600);

  if (what === 'final') {
    await R(() => { window.rebot.g.s.hero.hp = 1; });
    must((await play(true)) === 'dead', 'l’heroi no ha caigut');
    await page.waitForTimeout(2400);
    const f = await R(() => ({
      final: document.querySelectorAll('.final').length,
      trams: document.querySelectorAll('.final .cami .tram').length,
      aqui: document.querySelectorAll('.final .cami i.aqui').length,
      xifres: document.querySelectorAll('.final .xifra').length,
      figura: document.querySelectorAll('.final .figura canvas').length,
      botons: [...document.querySelectorAll('.final .boto')].map((b) => b.textContent),
      espurnes: document.querySelector('.final .espurnes b').textContent,
      consell: document.querySelector('.final .consell')?.textContent || '',
    }));
    must(f.final === 1 && f.trams === 4 && f.aqui === 1 && f.xifres === 4 && f.figura === 1, `el resum no és complet: ${JSON.stringify(f)}`);
    must(f.botons.join('|') === 'Torna-hi|Torna al campament', `botons inesperats: ${f.botons}`);
    must(/^\+\d+$/.test(f.espurnes) && f.espurnes !== '+0', `les espurnes no han pujat: ${f.espurnes}`);
    must(f.consell.includes('millora'), 'amb 60 espurnes hauria d’avisar que hi ha una millora a l’abast');
    await shot('47-final.jpg');
    // «Torna-hi» comença una partida nova sense passar pel campament
    await page.click('.final .boto:has-text("Torna-hi")');
    await page.waitForTimeout(1500);
    const s = await R(() => {
      const rb = window.rebot;
      return { mode: rb.g.mode, zone: rb.run.zone, step: rb.run.step, runs: rb.save.stats.runs, final: document.querySelectorAll('.final').length, hub: document.querySelectorAll('.camp').length, pausa: document.querySelectorAll('.pausa').length };
    });
    must(s.mode === 'run' && s.zone === 0 && s.step === 1 && s.runs === 1 && s.final === 0 && s.hub === 0 && s.pausa === 1, `no ha començat una partida nova: ${JSON.stringify(s)}`);
  } else if (what === 'victoria') {
    // Amb poca vida als enemics: aquí es mira el resum de la victòria, no el combat
    await R(() => window.rebot.g.s.enemies.forEach((e) => { e.hp = Math.ceil(e.hp / 4); }));
    must((await play(false)) === 'clear', 'no s’ha vençut el cap final');
    await page.waitForTimeout(2800);
    const f = await R(() => ({
      final: document.querySelectorAll('.final').length,
      fets: document.querySelectorAll('.final .cami i.fet').length,
      punts: document.querySelectorAll('.final .cami i').length,
      titol: document.querySelector('.final .titol')?.textContent,
    }));
    must(f.final === 1 && f.fets === f.punts && f.punts === 24 && f.titol === 'Has vençut', `el resum de la victòria no és complet: ${JSON.stringify(f)}`);
    await shot('48-victoria.jpg');
    await page.click('.final .boto:not(.fluix)');
    await page.waitForTimeout(900);
    must((await R(() => window.rebot.g.mode)) === 'camp', 'el resum no ha tornat al campament');
  } else if (what === 'pausa') {
    await page.waitForTimeout(1200);
    await page.click('.pausa');
    await page.waitForTimeout(700);
    const p = await R(() => ({ n: document.querySelector('.ajustos .motxilla b')?.textContent, icones: document.querySelectorAll('.ajustos .motxilla .icona').length }));
    must(p.n === '4' && p.icones === 4, `la pausa no ensenya les relíquies: ${JSON.stringify(p)}`);
    await shot('49-pausa.jpg');
    // La llista s'obre per sobre de la pausa i hi torna; el joc continua aturat
    await page.click('.ajustos .motxilla');
    await page.waitForTimeout(700);
    must((await page.locator('.llista .carta').count()) === 4, 'la llista de relíquies no surt des de la pausa');
    await page.click('.llista .boto');
    await page.waitForTimeout(700);
    must((await page.locator('.ajustos .motxilla').count()) === 1, 'en tancar la llista no es torna a la pausa');
    await page.click('.ajustos .boto:not(.fluix)');
    await page.waitForTimeout(500);
    must(!(await R(() => window.rebot.UI.isOpen())), 'la pausa no s’ha tancat');
  } else if (what === 'tria') {
    must((await play(false)) === 'clear', 'la sala no s’ha netejat');
    await page.waitForTimeout(1600);
    const t = await R(() => ({ cartes: document.querySelectorAll('.carta').length, portes: document.querySelectorAll('.portes .icona').length }));
    must(t.cartes === 3 && t.portes === 2, `la tria no ensenya el que ja portes: ${JSON.stringify(t)}`);
    await shot('50-tria.jpg');
  } else if (what === 'transicio') {
    must((await play(false)) === 'clear', 'la sala no s’ha netejat');
    await page.waitForTimeout(1500);
    if (await page.locator('.carta').count()) {
      await page.locator('.carta').nth(0).click();
      await page.waitForTimeout(700);
    }
    const tr = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(60);
      const t = rb.shotTo(0);
      if (!t) return null;
      rb.launch(t.ang, t.p);
      // Fins a mitja transició de sortida
      rb.steps(900, () => rb.g.exiting && rb.g.fade > 0.42);
      return { fade: rb.g.fade, iris: rb.g.iris, door: rb.g.s.doors[0].x };
    });
    must(tr && tr.iris && Math.abs(tr.iris.x - tr.door) < 4 && tr.fade > 0.4 && tr.fade < 1, `la transició no es tanca sobre la porta: ${JSON.stringify(tr)}`);
    await shot('51-transicio.jpg');
    const after = await R(() => {
      const rb = window.rebot;
      const step = rb.run.step;
      rb.steps(120, () => rb.run.step === step + 1);
      rb.steps(8);
      const r = { step: rb.run.step - step, fade: rb.g.fade, iris: rb.g.iris, hero: [rb.g.s.hero.x, rb.g.s.hero.y] };
      rb.steps(60);
      rb.manual(false);
      return { ...r, fi: rb.g.fade };
    });
    must(after.step === 1 && after.fade > 0.5 && Math.abs(after.iris.x - after.hero[0]) < 1 && after.fi === 0, `la sala nova no s’obre sobre l’heroi: ${JSON.stringify(after)}`);
  } else if (what === 'botiga') {
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(100);
      const t = rb.shotTo('botiga');
      rb.launch(t.ang, t.p);
      rb.steps(600, (log) => log.includes('use'));
      rb.steps(60);
      rb.manual(false);
    });
    await page.waitForTimeout(900);
    const n0 = await page.locator('.portes .icona').count();
    must(n0 === 2, `la botiga no ensenya el que ja portes: ${n0}`);
    // En comprar una relíquia, s'afegeix a la filera
    await page.locator('.carta').nth(0).click();
    await page.waitForTimeout(400);
    const n1 = await page.locator('.portes .icona').count();
    // (o, si ja la portava, la de la filera puja a nivell 2)
    const has = await R(() => window.rebot.run.relics);
    must(n1 === has.length && (has.length === 3 || has.some((id) => id.endsWith('+'))), `la relíquia comprada no surt a la filera: ${n1}`);
    await shot('52-botiga.jpg');
  } else throw new Error('captura desconeguda: ' + what);
};
