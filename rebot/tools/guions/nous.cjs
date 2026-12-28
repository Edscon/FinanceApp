// Captures i comprovacions del Cremallot (flames que esclaten), el Cérvol (estrebada), la Víbria (alenada) i la compra d'un heroi.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/nous.cjs "captura=metxa&heroi=cremallot&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=estrebada&heroi=cervol&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=alenada&heroi=vibria&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=compra&frags=cremallot:10" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'metxa') {
    // El Cremallot deixa una flama a tocar d'un enemic i continua; la flama esclata quan ell s'atura
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const dist = (o) => Math.hypot(o.x - s.hero.x, o.y - s.hero.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      const hp = s.enemies.reduce((n, o) => n + o.hp, 0);
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      rb.steps(600, () => dist(e) < e.r + s.hero.r + 12 || s.phase !== 'flight');
      const ok = rb.skill(0, 0);
      const flames = (s.shot.flames || []).length;
      const again = rb.skill(0, 0);
      rb.steps(16);
      return { type: s.hero.type, ok, again, flames, hp, n: rb.log.length };
    });
    console.log(JSON.stringify(a));
    must(a.type === 'cremallot' && a.ok && !a.again && a.flames === 1, `la flama no s’ha deixat bé: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('68-cremallot-metxa.jpg');
    const b = await R((n) => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(2400, (log) => log.slice(n).includes('burst'));
      rb.steps(7);
      return { burst: rb.log.slice(n).includes('burst'), hp: s.enemies.reduce((k, o) => k + o.hp, 0), left: (s.shot.flames || []).length };
    }, a.n);
    console.log(JSON.stringify(b));
    must(b.burst && b.left === 0 && b.hp < a.hp, `la flama no ha esclatat: ${JSON.stringify(b)}`);
    await page.waitForTimeout(120);
    await shot('69-cremallot-esclat.jpg');
  } else if (what === 'estrebada') {
    // El Cérvol estira cap a ell els enemics del voltant
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const h = s.hero;
      const dist = (o) => Math.hypot(o.x - h.x, o.y - h.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 1);
      rb.steps(600, () => dist(e) < 34 || s.phase !== 'flight');
      const before = s.enemies.filter((o) => o.alive).map((o) => ({ id: o.id, d: dist(o) }));
      const speed = Math.hypot(h.vx, h.vy);
      const ok = rb.skill(0, 0);
      // Enemics que ara es mouen cap a l'heroi
      const pulled = s.enemies.filter((o) => o.alive && (h.x - o.x) * o.vx + (h.y - o.y) * o.vy > 1).length;
      const kept = Math.hypot(h.vx, h.vy) >= speed - 0.001;
      rb.steps(7);
      return { type: h.type, ok, pulled, kept, near: before.filter((o) => o.d < 60).length };
    });
    console.log(JSON.stringify(a));
    must(a.type === 'cervol' && a.ok && a.pulled >= 1 && a.kept, `l’estrebada no ha estirat ningú: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('70-cervol-estrebada.jpg');
  } else if (what === 'alenada') {
    // La Víbria escup foc cap on es toca: l'enemic més proper el rep i surt empès
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const h = s.hero;
      const dist = (o) => Math.hypot(o.x - h.x, o.y - h.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      const hp = s.enemies.reduce((n, o) => n + o.hp, 0);
      rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 1);
      rb.steps(600, () => dist(e) < 44 || s.phase !== 'flight');
      const ok = rb.skill(e.x, e.y);
      rb.steps(8);
      return { type: h.type, ok, perdut: hp - s.enemies.reduce((n, o) => n + o.hp, 0) };
    });
    console.log(JSON.stringify(a));
    must(a.type === 'vibria' && a.ok && a.perdut > 0, `el foc no ha tocat ningú: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('69-vibria-alenada.jpg');
  } else if (what === 'compra') {
    // Un heroi que no es té no es pot triar; quan s'ajunten els seus fragments, sí
    await page.tap('.pestanya >> nth=0');
    await page.waitForTimeout(600);
    const mira = async (id) => {
      await page.locator(`.carta.heroi[data-id=${id}]`).scrollIntoViewIfNeeded();
      await page.tap(`.carta.heroi[data-id=${id}]`);
      await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
      await page.waitForTimeout(400);
    };
    await mira('vibria');
    must(!(await page.locator('.fitxa-heroi .boto.tria').count()) && (await page.locator('.fitxa-heroi .falten').count()) === 1, 'la Víbria no s’hauria de poder triar');
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await mira('cremallot');
    await page.tap('.fitxa-heroi .boto.tria');
    await page.waitForTimeout(700);
    const s = await R(() => ({ heroes: window.rebot.save.heroes.slice(), hero: window.rebot.save.hero, room: window.rebot.g.s.hero.type }));
    console.log(JSON.stringify(s));
    must(s.heroes.includes('cremallot') && s.hero === 'cremallot' && s.room === 'cremallot', `tria incorrecta: ${JSON.stringify(s)}`);
  } else throw new Error('captura desconeguda: ' + what);
};
