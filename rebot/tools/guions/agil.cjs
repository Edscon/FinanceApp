// El mode de rebots, més àgil: embranzida, l'últim acorralat, una millora a cada combat i tocar una porta per anar-hi.
// Ús (una comprovació per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/agil.cjs "captura=embranzida&mode=run&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=acorralat&mode=run&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=premi&mode=run&seed=5&zona=2&pas=3&sala=combat&reliquies=molla,espurna,cor" 360 760 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=repte-perdut&mode=run&seed=6&sala=repte&pas=3" 360 760 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=tocar&mode=run&seed=11&zona=1&pas=3&sala=cofre" 360 760 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=moltes&mode=run&seed=5&zona=3&pas=4&moltes=26" 360 640 2
//   node tools/play.cjs tools/guions/agil.cjs "captura=moltes&mode=run&seed=5&zona=3&pas=4&moltes=28&text=2" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const must = (ok, why) => {
    if (!ok) throw new Error(why);
  };
  await page.waitForTimeout(400);
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(60, null, true);
    // Quatre rates: dues en fila, amb un toc de vida, i dues més lluny
    window.quatre = async () => {
      const s = rb.g.s;
      const mk = (i, x, y, hp) => {
        if (!s.enemies[i]) s.enemies.push({ ...structuredClone(s.enemies[0]), id: 900 + i });
        Object.assign(s.enemies[i], { type: s.enemies[0].type, x, y, hp, maxHp: Math.max(hp, 20), vx: 0, vy: 0, trait: null });
      };
      mk(0, 80, 170, 1);
      mk(1, 80, 138, 1);
      mk(2, 34, 70, 400);
      mk(3, 128, 72, 400);
      s.enemies.length = 4;
      s.props.length = 0;
      s.pits.length = 0;
      Object.assign(s.hero, { x: 80, y: 236 });
      s.mods.pierce = 9;
    };
    // Fa caure tothom com si ho fes l'heroi
    window.neta = (n = 30) => {
      for (let i = 0; i < n && rb.g.s.phase !== 'clear'; i++) {
        for (const e of rb.g.s.enemies) e.hp = 1;
        const b = rb.bestShot();
        rb.launch(b.ang, 1);
        rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead', true);
      }
      return rb.g.s.phase;
    };
  });
  // Toca la pantalla en un punt de la sala
  const css = (x, y) => R(([x, y]) => {
    const v = window.rebot.v;
    return [(v.ox + x * v.S) / v.dpr, (v.oy + y * v.S) / v.dpr];
  }, [x, y]);
  const tap = async (x, y) => page.touchscreen.tap(...(await css(x, y)));
  const tria = async () => {
    await R(() => window.rebot.steps(150));
    await page.waitForTimeout(1100);
    const n = await page.locator('.carta').count();
    must(n === 3, `després de cada combat s'han de poder triar tres relíquies: ${n}`);
  };

  if (what === 'embranzida') {
    const a = await R(async () => {
      const rb = window.rebot;
      await window.quatre();
      const t0 = rb.g.s.turn;
      rb.launch(-Math.PI / 2, 0.75);
      rb.steps(600, (log) => log.includes('rush'), true);
      rb.steps(10);
      const s = rb.g.s;
      return { t0, turn: s.turn, phase: s.phase, rushes: s.rushes, nudge: rb.g.nudge, alive: s.enemies.length };
    });
    console.log(JSON.stringify(a));
    must(a.phase === 'aim' && a.turn === a.t0 && a.rushes === 1 && a.alive === 2, 'dos d’una tirada: es torna a llançar sense que passi el torn');
    must(/torn|llançar/.test(a.nudge), `s'ha d'explicar els primers cops: «${a.nudge}»`);
    await shot('348-embranzida.jpg');
  } else if (what === 'acorralat') {
    const a = await R(async () => {
      const rb = window.rebot;
      await window.quatre();
      const s = rb.g.s;
      rb.launch(-Math.PI / 2, 0.75);
      rb.steps(600, (log) => log.includes('rush'), true);
      const [c, d] = s.enemies;
      c.hp = 1;
      s.mods.pierce = 0;
      Object.assign(s.hero, { x: c.x, y: c.y + 70 });
      rb.launch(-Math.PI / 2, 0.6);
      rb.steps(600, () => s.enemies.filter((e) => e.alive).length === 1, true);
      rb.steps(14);
      return { last: d.alive, open: rb.SIM.cornered(s, d), nudge: rb.g.nudge, phase: s.phase };
    });
    console.log(JSON.stringify(a));
    must(a.last && a.open && /acorralat/.test(a.nudge), 'l’últim ha de quedar acorralat, i s’ha de dir');
    await shot('349-acorralat.jpg');
    // En tornar a apuntar es llegeix a baix per què surt el «×2»
    const hint = await R(() => {
      const rb = window.rebot;
      rb.steps(600, () => rb.g.s.phase === 'aim', true);
      rb.steps(10);
      return rb.g.hint;
    });
    must(/doble de mal/.test(hint), hint);
  } else if (what === 'premi') {
    must((await R(() => window.neta())) === 'clear', 'la sala ha de quedar neta');
    await tria();
    await shot('350-premi.jpg');
    const abans = await R(() => window.rebot.run.relics.join());
    await page.locator('.carta').nth(0).click();
    await page.waitForTimeout(500);
    must((await R(() => window.rebot.run.relics.join())) !== abans, 'la relíquia triada s’ha d’afegir, o pujar de nivell la que ja es portava');
  } else if (what === 'repte-perdut') {
    const a = await R(() => {
      const rb = window.rebot;
      rb.g.challenge.lost = true;
      return { phase: window.neta(), done: rb.g.challenge.done };
    });
    must(a.phase === 'clear' && !a.done, JSON.stringify(a));
    await tria();
    must((await page.locator('.vel.on .titol').first().textContent()) === 'Tria una relíquia', 'un repte perdut no dona el premi del repte');
  } else if (what === 'tocar') {
    const st = () => R(() => {
      const s = window.rebot.g.s;
      return { phase: s.phase, kind: window.rebot.g.room.kind, step: window.rebot.run.step, x: s.hero.x, y: s.hero.y, shots: s.stats.shots, hint: window.rebot.g.hint };
    });
    const a = await st();
    must(a.hint === 'Toca el cofre per obrir-lo', a.hint);
    await tap(...(await R(() => {
      const o = window.rebot.g.s.props.find((p) => p.type === 'cofre');
      return [o.x, o.y];
    })));
    await R(() => window.rebot.steps(14));
    must((await st()).phase === 'flight', 'en tocar el cofre, l’heroi hi ha d’anar');
    await tria();
    await page.locator('.carta').nth(0).click();
    await page.waitForTimeout(500);
    await R(() => window.rebot.steps(90));
    // Amb el dit a sobre d'una porta es diu què hi ha darrere, i en deixar-la anar l'heroi hi va
    const door = await R(() => window.rebot.g.s.doors[2] || window.rebot.g.s.doors[0]);
    const [x, y] = await css(door.x, 6);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await R(() => window.rebot.steps(3));
    const b = await st();
    must(b.hint.length > 10 && b.phase === 'clear', `què hi ha darrere la porta: «${b.hint}»`);
    await shot('351-tocar-porta.jpg');
    await page.mouse.up();
    await R(() => window.rebot.steps(400, (log) => log.includes('exit')));
    await R(() => window.rebot.steps(90));
    const c = await st();
    console.log(JSON.stringify([a, b, c]));
    must(c.kind === door.kind && c.step === a.step + 1 && b.shots === a.shots, 'ha de portar a la sala que deia la porta');
  } else if (what === 'moltes') {
    const n = +q.get('moltes');
    const box = await R(async (n) => {
      const rb = window.rebot;
      const { RELICS } = await import('./js/relics.js');
      for (const r of RELICS.slice(0, n)) if (!rb.run.relics.includes(r.id)) rb.RUN.addRelic(rb.run, r.id);
      rb.steps(30);
      const v = rb.v;
      return { box: v.relicBox.map((x) => x / v.dpr), w: innerWidth, h: innerHeight, foot: (v.oy + 287 * v.S) / v.dpr, n: rb.run.relics.length };
    }, n);
    console.log(JSON.stringify(box));
    const pausa = await page.locator('#pausa, .pausa, button[aria-label="Pausa"]').first().boundingBox();
    must(box.n >= n && box.box[2] <= (pausa ? pausa.x + 4 : box.w - 40), `les relíquies no han de tocar el botó de pausa: ${JSON.stringify([box, pausa])}`);
    must(box.box[1] >= box.foot - 2, 'ni la sala');
    if (box.h > 700) await shot('352-moltes.jpg');
    await R(() => window.rebotBack());
    await page.waitForTimeout(500);
    const inside = await R(() => {
      const b = document.querySelector('.motxilla').getBoundingClientRect();
      return { icons: document.querySelectorAll('.motxilla img, .motxilla canvas, .motxilla svg').length, over: b.right > innerWidth + 1 || b.left < -1, sobra: document.documentElement.scrollWidth - innerWidth };
    });
    must(!inside.over && inside.sobra <= 0, `la pausa no ha de sobresortir: ${JSON.stringify(inside)}`);
  } else {
    throw new Error('captura desconeguda: ' + what);
  }
};
