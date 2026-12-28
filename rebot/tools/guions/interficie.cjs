// Captures i comprovacions de la interfície: final de partida, pausa, tria de relíquia i canvi de sala.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/interficie.cjs "captura=final&seed=12&zona=2&pas=4&reliquies=oli,tall,espurna&granats=60" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=victoria&seed=4&zona=4&sala=cap&pas=6&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=pausa&seed=7&zona=2&pas=3&reliquies=pedra,molla,tall,espurna" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=tria&seed=3&sala=hard&pas=2&reliquies=pedra,molla" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=transicio&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/interficie.cjs "captura=botiga&seed=9&sala=botiga&pas=3&or=140&hp=3&reliquies=pedra,molla" 360 760 2
const { aInici, analisi, surtAnalisi } = require('./comu.cjs');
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
      final: document.querySelectorAll('.final .fitxa-fi.derrota').length,
      corona: document.querySelector('.final .corona').naturalWidth,
      botons: [...document.querySelectorAll('.vel.on .boto')].map((b) => b.textContent),
      caixa: document.querySelector('.final .caixa.de-granats b').textContent,
      desat: window.rebot.save.granats,
    }));
    must(f.final === 1 && f.corona > 0, `el resum no és complet: ${JSON.stringify(f)}`);
    must(f.botons.join('|') === 'Guanya ×1,5|Torna a l’inici|Anàlisi del combat', `botons inesperats: ${f.botons}`);
    must(+f.caixa > 0 && f.desat === 60 + +f.caixa, `els granats no quadren: ${JSON.stringify(f)}`);
    await shot('47-final.jpg');
    // L'anàlisi, a sobre: el camí i les xifres; i es torna
    await analisi(page);
    const an = await R(() => ({ trams: document.querySelectorAll('.analisi .cami .tram').length, aqui: document.querySelectorAll('.analisi .cami i.aqui').length, xifres: document.querySelectorAll('.analisi .xifra').length }));
    must(an.trams === 4 && an.aqui === 1 && an.xifres >= 4, `l’anàlisi no és completa: ${JSON.stringify(an)}`);
    await shot('47-final-analisi.jpg');
    await surtAnalisi(page);
    // El botó del final suma la meitat més, un sol cop
    await page.click('.final .mes');
    await page.waitForTimeout(1300);
    const m = await R(() => ({ caixa: +document.querySelector('.final .caixa.de-granats b').textContent, desat: window.rebot.save.granats, apagat: document.querySelector('.final .mes').disabled }));
    must(m.caixa === +f.caixa + Math.max(1, Math.round(+f.caixa / 2)) && m.desat === 60 + m.caixa && m.apagat, `el ×1,5: ${JSON.stringify([f, m])}`);
    // I a l'inici es veu tot el que s'ha aconseguit
    const surt = await aInici(page);
    must(surt.includes(`de-granats ${m.caixa}`), `els objectes aconseguits: ${surt}`);
    await page.waitForTimeout(1200);
    const s = await R(() => ({ mode: window.rebot.g.mode, runs: window.rebot.save.stats.runs, final: document.querySelectorAll('.final').length, caixa: document.querySelector('.camp .caixa.de-granats b').textContent }));
    must(s.mode === 'camp' && s.runs === 1 && s.final === 0 && s.caixa === String(60 + m.caixa), `no ha tornat bé a l’inici: ${JSON.stringify(s)}`);
  } else if (what === 'victoria') {
    // Amb poca vida als enemics: aquí es mira el resum de la victòria, no el combat
    await R(() => window.rebot.g.s.enemies.forEach((e) => { e.hp = Math.ceil(e.hp / 4); }));
    must((await play(false)) === 'clear', 'no s’ha vençut el cap final');
    await page.waitForTimeout(2800);
    const titol = await R(() => document.querySelector('.final .fitxa-fi.guany .titol')?.textContent);
    await shot('48-victoria.jpg');
    await analisi(page);
    const f = await R(() => ({
      fets: document.querySelectorAll('.analisi .cami i.fet').length,
      punts: document.querySelectorAll('.analisi .cami i').length,
    }));
    await surtAnalisi(page);
    must(f.fets === f.punts && f.punts === 24 && titol === 'Has vençut', `el resum de la victòria no és complet: ${JSON.stringify([titol, f])}`);
    await aInici(page);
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
