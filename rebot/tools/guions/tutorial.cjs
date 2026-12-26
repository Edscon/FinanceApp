// Captures i comprovacions del tutorial i de la primera partida (fase 18).
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=tutorial&tutorial=si" 360 760 2
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=tutorial&tutorial=si" 360 640 2
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=salta&tutorial=si" 360 760 2
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=repeteix" 360 760 2
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=represa&tutorial=si" 360 760 2
//   node tools/play.cjs tools/guions/tutorial.cjs "captura=consells&seed=4&enemics=ull&n=1" 360 760 2
const { rebots } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const small = page.viewportSize().height < 700;
  const snap = async (name) => {
    if (!small) await shot(name);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  const st = () => R(() => {
    const rb = window.rebot;
    return { mode: rb.g.mode, tutor: rb.g.room ? rb.g.room.tutor : -1, kind: rb.g.room ? rb.g.room.kind : '', phase: rb.g.s.phase, hint: rb.g.hint, label: rb.g.label, hp: rb.g.s.hero.hp, max: rb.g.s.hero.maxHp, n: rb.g.s.enemies.filter((e) => e.alive).length, step: rb.run ? rb.run.step : -1, done: rb.save.tutor, runs: rb.save.stats.runs };
  });
  // Baixa des del campament i espera que la sala estigui a punt
  const descend = async () => {
    await rebots(page);
    await page.waitForFunction(() => window.rebot.g.mode === 'run' && window.rebot.g.s.phase === 'aim' && !window.rebot.g.exiting, null, { timeout: 8000 });
    await page.waitForTimeout(700);
  };
  // Neteja la sala a cops segurs (sense passar pel dit): cada enemic queda a un cop
  const clear = () => R(() => {
    const rb = window.rebot;
    const s = rb.g.s;
    rb.manual(true);
    for (let k = 0; k < 12 && s.phase !== 'clear'; k++) {
      const e = s.enemies.find((x) => x.alive);
      if (!e) break;
      e.hp = 1;
      const h = s.hero;
      h.x = e.x;
      h.y = Math.min(270, e.y + e.r + 24);
      rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 0.5);
      rb.steps(2400, (l, t) => t.phase === 'aim' || t.phase === 'clear' || t.phase === 'dead');
    }
    rb.steps(90);
    rb.manual(false);
    return s.phase;
  });
  // Surt per la porta i espera la sala següent
  const leave = async () => {
    const before = await R(() => window.rebot.run.rooms);
    await R(() => {
      const rb = window.rebot;
      const shot = rb.shotTo(0);
      rb.launch(shot.ang, shot.p);
    });
    await page.waitForFunction((n) => window.rebot.run.rooms > n && window.rebot.g.s.phase === 'aim' && !window.rebot.g.exiting, before, { timeout: 8000 });
    await page.waitForTimeout(700);
  };

  if (what === 'tutorial') {
    must(!(await st()).done, 'amb ?tutorial=si el tutorial ha d’estar per fer');
    await descend();
    // Sala 1: llançar
    let s = await st();
    must(s.tutor === 1 && s.kind === 'guia' && s.n === 2 && s.step === 0, `la primera sala del tutorial no és la que toca: ${JSON.stringify(s)}`);
    must(s.label === 'Tutorial · 1 de 3' && /Arrossega enrere/.test(s.hint), `la primera sala no explica el gest: ${JSON.stringify(s)}`);
    await snap('153-tutorial-llanca.jpg');
    // Un llançament de debò, amb el dit: el consell canvia
    const hero = await R(() => { const rb = window.rebot; const h = rb.g.s.hero; return [(rb.v.ox + h.x * rb.v.S) / rb.v.dpr, (rb.v.oy + h.y * rb.v.S) / rb.v.dpr]; });
    const box = await page.locator('#game').boundingBox();
    await page.mouse.move(box.x + hero[0], box.y + hero[1]);
    await page.mouse.down();
    await page.mouse.move(box.x + hero[0] + 14, box.y + hero[1] + 90, { steps: 6 });
    await page.mouse.up();
    await page.waitForFunction(() => window.rebot.g.s.phase !== 'flight', null, { timeout: 15000 });
    await page.waitForFunction(() => ['aim', 'clear'].includes(window.rebot.g.s.phase), null, { timeout: 15000 });
    await page.waitForTimeout(500);
    s = await st();
    must(s.phase === 'clear' || /rebots/.test(s.hint), `després del primer llançament el consell no parla dels rebots: ${JSON.stringify(s)}`);
    must((await clear()) === 'clear', 'la primera sala no es neteja');
    await page.waitForTimeout(700);
    s = await st();
    must(/porta/.test(s.hint), `amb la sala neta, el consell no parla de la porta: ${s.hint}`);
    await leave();
    // Sala 2: els avisos. L'heroi es deixa tocar: no hi pot caure, i el consell ho diu
    s = await st();
    must(s.tutor === 2 && s.label === 'Tutorial · 2 de 3' && /vermell/.test(s.hint) && s.hp === s.max, `la segona sala no és la que toca: ${JSON.stringify(s)}`);
    await page.waitForTimeout(1700);
    await snap('154-tutorial-avisos.jpg');
    const hurt = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.manual(true);
      s.hero.hp = 1;
      // Es queda dins del raig de l'ull: un llançament curt al llarg de la banda
      const eye = s.enemies.find((e) => e.type === 'ull');
      const z = eye.intent.zones[0];
      s.hero.x = eye.x + Math.cos(z.ang) * 40;
      s.hero.y = eye.y + Math.sin(z.ang) * 40;
      rb.launch(z.ang, 0.05);
      rb.steps(2400, (l, t) => t.phase === 'aim' || t.phase === 'dead');
      rb.steps(30);
      rb.manual(false);
      return { phase: s.phase, hp: s.hero.hp, hurt: s.stats.hurt };
    });
    must(hurt.phase === 'aim' && hurt.hp === 1 && hurt.hurt > 0, `al tutorial l’heroi no hi pot caure: ${JSON.stringify(hurt)}`);
    await page.waitForTimeout(400);
    s = await st();
    must(/T’han tocat/.test(s.hint), `després de rebre, el consell no ho diu: ${s.hint}`);
    await clear();
    await page.waitForTimeout(600);
    await leave();
    // Sala 3: l'habilitat
    s = await st();
    must(s.tutor === 3 && s.n === 4 && /toca la pantalla/.test(s.hint) && s.hp === s.max, `la tercera sala no és la que toca: ${JSON.stringify(s)}`);
    await page.waitForTimeout(1700);
    await snap('155-tutorial-habilitat.jpg');
    // En ple vol, el consell és el gest de l'habilitat
    const fly = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.launch(-Math.PI / 2 + 0.5, 1);
      rb.steps(12);
      return rb.g.s.phase;
    });
    must(fly === 'flight', 'l’heroi no vola');
    await R(() => window.rebot.manual(false));
    await page.waitForTimeout(120);
    s = await st();
    must(s.phase !== 'flight' || /Toca per/.test(s.hint), `en ple vol no surt el gest de l’habilitat: ${JSON.stringify(s)}`);
    await page.waitForFunction(() => ['aim', 'clear'].includes(window.rebot.g.s.phase), null, { timeout: 15000 });
    await clear();
    await page.waitForTimeout(600);
    must(!(await st()).done, 'el tutorial es dona per fet abans d’acabar-lo');
    await leave();
    // La partida de debò: primera sala de la Cripta, amb tots els cors i el tutorial fet
    s = await st();
    must(s.tutor === 0 && s.kind === 'combat' && s.step === 1 && s.done && s.hp === s.max, `després del tutorial no comença la partida: ${JSON.stringify(s)}`);
    const gentle = await R(() => ({ gentle: window.rebot.run.gentle, n: window.rebot.g.s.enemies.length }));
    must(gentle.gentle === true && gentle.n === 2, `la primera partida no és més amable: ${JSON.stringify(gentle)}`);
    await page.waitForTimeout(1500);
    await snap('156-primera-sala.jpg');
  } else if (what === 'salta') {
    await descend();
    must((await st()).tutor === 1, 'no ha començat el tutorial');
    await page.click('.pausa');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    await page.waitForTimeout(400);
    const txt = await page.$$eval('.ajustos .boto', (els) => els.map((b) => b.textContent));
    must(txt.join('|') === 'Continua|Salta el tutorial', `la pausa del tutorial no ofereix saltar-lo: ${txt.join('|')}`);
    await snap('157-tutorial-salta.jpg');
    await page.click('.ajustos .boto.fluix');
    await page.waitForFunction(() => window.rebot.g.room && window.rebot.g.room.kind === 'combat' && window.rebot.g.s.phase === 'aim' && !window.rebot.g.exiting, null, { timeout: 8000 });
    const s = await st();
    must(s.done && s.step === 1 && s.tutor === 0 && s.hp === s.max, `saltar el tutorial no porta a la partida: ${JSON.stringify(s)}`);
    // I a la partida, la pausa torna a oferir abandonar
    await page.waitForTimeout(600);
    await page.click('.pausa');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    const txt2 = await page.$$eval('.ajustos .boto', (els) => els.map((b) => b.textContent));
    must(txt2.join('|') === 'Continua|Abandona la partida', `la pausa de la partida no és la de sempre: ${txt2.join('|')}`);
  } else if (what === 'repeteix') {
    // Amb el tutorial fet, baixar va de dret a la partida; des dels ajustos es pot repetir
    must((await st()).done, 'els recorreguts han de portar el tutorial fet');
    await page.click('.camp .roda');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    await page.waitForTimeout(400);
    await snap('158-ajustos-tutorial.jpg');
    await page.click('.ajustos .fila.repeteix');
    await page.waitForFunction(() => window.rebot.g.mode === 'run' && window.rebot.g.s.phase === 'aim' && !window.rebot.g.exiting, null, { timeout: 8000 });
    const s = await st();
    must(s.tutor === 1 && s.kind === 'guia', `els ajustos no tornen a obrir el tutorial: ${JSON.stringify(s)}`);
    const gentle = await R(() => window.rebot.run.gentle);
    must(gentle === true, 'en un desat nou, la partida que segueix el tutorial ha de ser l’amable');
  } else if (what === 'represa') {
    // Si es tanca el joc a mig tutorial, es reprèn a la mateixa sala
    await descend();
    await clear();
    await page.waitForTimeout(600);
    await leave();
    must((await st()).tutor === 2, 'no s’ha arribat a la segona sala');
    await page.goto(page.url().replace('&tutorial=si', '').replace('tutorial=si', 'x=1'));
    await page.waitForFunction(() => window.rebot && window.rebot.g.s && !document.getElementById('carrega'), null, { timeout: 20000 });
    await page.waitForFunction(() => window.rebot.g.mode === 'run' && window.rebot.g.s.phase === 'aim', null, { timeout: 8000 });
    const s = await st();
    must(s.tutor === 2 && s.kind === 'guia' && s.label === 'Tutorial · 2 de 3' && !s.done, `el tutorial no es reprèn on era: ${JSON.stringify(s)}`);
  } else if (what === 'consells') {
    // Primeres partides: si l'heroi rep dos cops a la mateixa sala, el consell recorda què vol dir el vermell
    await page.waitForTimeout(500);
    const into = () => R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.manual(true);
      const eye = s.enemies.find((e) => e.type === 'ull');
      const z = eye.intent.zones[0];
      s.hero.hp = s.hero.maxHp;
      s.hero.x = eye.x + Math.cos(z.ang) * 40;
      s.hero.y = eye.y + Math.sin(z.ang) * 40;
      rb.launch(z.ang, 0.05);
      rb.steps(2400, (l, t) => t.phase === 'aim' || t.phase === 'dead');
      rb.steps(20);
      rb.manual(false);
      return s.stats.hurt;
    });
    must((await into()) > 0, 'l’ull no ha tocat l’heroi');
    await page.waitForTimeout(300);
    must(!/vermell/.test((await st()).hint), 'amb un sol cop encara no cal el consell');
    await into();
    await page.waitForTimeout(300);
    let s = await st();
    must(/El vermell és on picaran/.test(s.hint), `després de dos cops a la mateixa sala no surt el consell: ${s.hint}`);
    await snap('159-consell-vermell.jpg');
    // El gest de l'habilitat torna a sortir en ple vol mentre no s'hagi fet servir mai
    for (let i = 0; i < 6; i++) {
      await R(() => {
        const rb = window.rebot;
        rb.manual(true);
        rb.g.s.hero.hp = rb.g.s.hero.maxHp;
        rb.g.s.hero.x = 30;
        rb.g.s.hero.y = 250;
        rb.launch(-0.1, 0.15);
        rb.steps(2400, (l, t) => t.phase === 'aim' || t.phase === 'dead');
        rb.manual(false);
      });
    }
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.g.s.hero.x = 30;
      rb.g.s.hero.y = 250;
      rb.launch(-Math.PI / 2, 1);
      rb.steps(10);
      rb.manual(false);
    });
    await page.waitForTimeout(100);
    s = await st();
    must(s.phase !== 'flight' || /Toca per/.test(s.hint), `amb l’habilitat sense estrenar, el gest no torna a sortir: ${JSON.stringify(s)}`);
    // Amb tres partides fetes, ja no es recorda res
    const late = await R(() => {
      const rb = window.rebot;
      rb.save.stats.runs = 3;
      return true;
    });
    await page.waitForFunction(() => ['aim', 'clear'].includes(window.rebot.g.s.phase), null, { timeout: 15000 });
    await into();
    await into();
    await page.waitForTimeout(300);
    must(late && !/vermell/.test((await st()).hint), 'amb tres partides fetes el consell ja no ha de sortir');
  } else throw new Error(`captura desconeguda: ${what}`);
};
