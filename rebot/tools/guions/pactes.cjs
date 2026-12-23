// Captures i comprovacions dels pactes de zona (fase 15): el plafó abans de baixar, la zona amb el pacte i el premi del cap.
//   node tools/play.cjs tools/guions/pactes.cjs "captura=tria&seed=4&zona=1&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/pactes.cjs "captura=tria&seed=4&zona=1&sala=cap&pas=6" 360 640 2
//   node tools/play.cjs tools/guions/pactes.cjs "captura=premi&seed=4&zona=2&sala=cap&pas=6&pacte=ferro" 360 760 2
//   node tools/play.cjs tools/guions/pactes.cjs "captura=sala&seed=6&zona=3&pas=3&pacte=campions&fondaria=3" 360 760 2
//   node tools/play.cjs tools/guions/pactes.cjs "captura=ultima&seed=4&zona=3&sala=cap&pas=6" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(150);
  });
  const snap = async (name) => {
    await R(() => window.rebot.steps(30));
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    await shot(name);
  };
  const state = () =>
    R(() => {
      const rb = window.rebot;
      return { zone: rb.run.zone, step: rb.run.step, pact: rb.run.pact, next: rb.run.nextPact, label: rb.g.label, tag: rb.g.pact, gold: rb.run.gold + rb.g.s.gold, sparks: rb.run.sparks + rb.g.s.sparks, phase: rb.g.s.phase, open: rb.UI.isOpen(), banner: rb.g.banner ? `${rb.g.banner.text} / ${rb.g.banner.sub || ''}` : '' };
    });
  // Neteja la sala: cada enemic es queda amb un punt de vida i l'heroi hi va de dret
  const clear = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (let k = 0; k < 14 && s.phase !== 'clear'; k++) {
        const e = s.enemies.find((x) => x.alive);
        if (!e) break;
        e.hp = 1;
        e.mem.mir = null;
        const h = s.hero;
        h.hp = h.maxHp;
        h.x = e.x;
        h.y = Math.min(270, e.y + e.r + 24);
        rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 0.5);
        rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      }
      return s.phase;
    });
  // Tria la primera relíquia del botí
  const loot = async () => {
    await R(() => window.rebot.steps(120));
    await page.waitForSelector('.vel.on .carta', { timeout: 5000 });
    await page.waitForTimeout(450);
    await page.click('.vel.on .carta');
    await page.waitForTimeout(700);
    await R(() => window.rebot.steps(60));
    must(!(await R(() => window.rebot.UI.isOpen())), 'la tria de relíquia no s’ha tancat');
  };
  // Surt per la porta de baixada: s'ha d'obrir el plafó del pacte
  const descend = async () => {
    const ph = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const d = s.doors[0];
      s.hero.x = d.x;
      s.hero.y = 40;
      rb.launch(-Math.PI / 2, 0.6);
      rb.steps(600, (l, st) => st.phase === 'exit');
      rb.steps(30);
      return s.phase;
    });
    must(ph === 'exit', `l’heroi no ha sortit per la porta (${ph})`);
    await page.waitForSelector('.vel.on .pacte', { timeout: 5000 });
    await page.waitForTimeout(450);
  };

  if (what === 'tria') {
    const a = await state();
    must(a.zone === 0 && !a.pact, `la partida no comença sense pacte: ${JSON.stringify(a)}`);
    must((await clear()) === 'clear', 'la sala del cap no s’ha netejat');
    await loot();
    await descend();
    const cards = await page.$$eval('.pacte .carta', (els) => els.map((c) => ({ id: c.dataset.pacte, nom: c.querySelector('.nom').textContent, premi: c.querySelector('.premi').textContent })));
    must(cards.length === 2 && cards[0].id !== cards[1].id, `no hi ha dos pactes diferents: ${JSON.stringify(cards)}`);
    must(cards.every((c) => /d’or/.test(c.premi) && /espurnes/.test(c.premi)), `falta el premi a les cartes: ${JSON.stringify(cards)}`);
    // Res no surt de la pantalla
    const fits = await page.$$eval('.pacte .carta, .pacte .boto', (els) => els.every((c) => c.getBoundingClientRect().bottom <= innerHeight && c.getBoundingClientRect().right <= innerWidth));
    must(fits, 'el plafó del pacte no cap a la pantalla');
    await shot('133-pacte.jpg');
    // Mentre el plafó és obert, la baixada espera
    await R(() => window.rebot.steps(120));
    must((await state()).zone === 0, 'la baixada no ha esperat la tria del pacte');
    await page.click('.pacte .carta');
    await page.waitForTimeout(700);
    await R(() => window.rebot.steps(60));
    const b = await state();
    must(b.zone === 1 && b.step === 1 && b.pact === cards[0].id && !b.next, `no s’ha entrat a la zona amb el pacte triat: ${JSON.stringify(b)}`);
    must(b.tag.includes('Pacte') && b.banner.includes('Pacte'), `la zona no diu quin pacte hi ha: ${JSON.stringify(b)}`);
    await snap('134-pacte-zona.jpg');
    // La partida desada porta el pacte
    const saved = await R(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => localStorage.getItem(k).includes('"pact"')))) && true);
    must(saved, 'el pacte no és a la partida desada');
  } else if (what === 'premi') {
    const a = await state();
    must(a.pact === 'ferro' && a.tag === 'Pacte de ferro', `la sala no porta el pacte: ${JSON.stringify(a)}`);
    must((await clear()) === 'clear', 'la sala del cap no s’ha netejat');
    await R(() => window.rebot.steps(20));
    const b = await state();
    must(b.gold - a.gold >= 60 && b.sparks - a.sparks >= 19, `el cap no ha pagat el premi del pacte: or +${b.gold - a.gold}, espurnes +${b.sparks - a.sparks}`);
    await shot('135-pacte-complert.jpg');
    await loot();
    await descend();
    // Es pot baixar sense pacte: la zona següent ja no en porta cap
    await page.click('.pacte .boto.fluix');
    await page.waitForTimeout(500);
    await R(() => window.rebot.steps(60));
    const c = await state();
    must(c.zone === 2 && c.pact === null && !c.tag, `el pacte no s’ha acabat amb la zona: ${JSON.stringify(c)}`);
  } else if (what === 'sala') {
    const a = await state();
    must(a.pact === 'campions', `la sala no porta el pacte: ${JSON.stringify(a)}`);
    const champs = await R(() => window.rebot.g.s.enemies.filter((e) => e.trait).length);
    must(champs >= 3, `amb el pacte dels campions n’hi ha d’haver tres: ${champs}`);
    await snap('136-pacte-campions.jpg');
    // La pausa recorda quin pacte hi ha
    await page.click('.pausa');
    await page.waitForSelector('.vel.on .ajustos', { timeout: 5000 });
    const note = await page.$eval('.pacte-actiu', (x) => x.textContent);
    must(/Pacte dels campions/.test(note) && /tres campions/.test(note), `la pausa no diu el pacte: ${note}`);
    await page.waitForTimeout(400);
    await shot('138-pacte-pausa.jpg');
  } else if (what === 'ultima') {
    // A la baixada cap a l'última zona el premi són només espurnes
    must((await clear()) === 'clear', 'la sala del cap no s’ha netejat');
    await loot();
    await descend();
    const prizes = await page.$$eval('.pacte .carta .premi', (els) => els.map((c) => c.textContent));
    must(prizes.length === 2 && prizes.every((t) => /espurnes/.test(t) && !/d’or/.test(t)), `el premi de l’última zona ha de ser només espurnes: ${JSON.stringify(prizes)}`);
    await shot('137-pacte-ultima.jpg');
  } else throw new Error(`captura desconeguda: ${what}`);
};
