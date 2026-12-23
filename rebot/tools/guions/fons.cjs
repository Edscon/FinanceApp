// Captures i comprovacions del cap amagat (fase 16): la porta del fons després de la Mirallera, els fanals, la claror, l'eclipsi i el final.
//   node tools/play.cjs tools/guions/fons.cjs "captura=porta&seed=4&zona=4&sala=cap&pas=6&fondaria=5&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=combat&seed=4&zona=4&sala=fons&pas=7&fondaria=5&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=combat&seed=4&zona=4&sala=fons&pas=7&fondaria=5&millores=max" 360 640 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=final&seed=4&zona=4&sala=fons&pas=7&fondaria=5&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=caiguda&seed=4&zona=4&sala=fons&pas=7&fondaria=5&hp=1" 360 760 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=quatre&seed=4&zona=4&sala=cap&pas=6&fondaria=4&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/fons.cjs "captura=camp&fondaria=5" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const small = page.viewportSize().height < 700;
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  if (what === 'camp') {
    // El campament avisa que a l'última fondària hi ha algú més
    await page.waitForSelector('.fondaria', { timeout: 8000 });
    const tx = await page.$eval('.fondaria .tx', (x) => x.textContent);
    must(/Fondària 5/.test(tx) && /cap amagat al fons/.test(tx), `el campament no avisa del cap amagat: ${tx}`);
    const fits = await page.$eval('.fondaria', (x) => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1);
    must(fits, 'el selector de fondària no cap a la pantalla');
    await page.waitForTimeout(600);
    await shot('145-fons-campament.jpg');
    return;
  }
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(150);
  });
  const snap = async (name) => {
    await R(() => window.rebot.steps(30));
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    if (!small) await shot(name);
  };
  const state = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const b = s.enemies.find((e) => e.boss);
      return {
        zone: rb.run.zone, step: rb.run.step, deep: !!rb.run.deep, over: !!rb.run.over, won: !!rb.run.won, label: rb.g.label, banner: rb.g.banner ? `${rb.g.banner.text} · ${rb.g.banner.sub}` : '',
        boss: b ? { type: b.type, phase: b.phase, hp: b.hp, kind: b.intent && b.intent.kind, shaded: rb.SIM.shaded(s, b), x: b.x, y: b.y } : null,
        lamps: s.props.filter((p) => p.type === 'fanal').map((p) => p.lit || 0), enemies: s.enemies.filter((e) => e.alive).length, phase: s.phase, hp: s.hero.hp, theme: rb.g.room.zone.theme, last: rb.g.room.last,
        doors: s.doors.map((d) => d.kind), open: rb.UI.isOpen(),
      };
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
  const loot = async () => {
    await R(() => window.rebot.steps(120));
    await page.waitForSelector('.vel.on .carta', { timeout: 5000 });
    await page.waitForTimeout(450);
    await page.click('.vel.on .carta');
    await page.waitForTimeout(700);
    await R(() => window.rebot.steps(60));
    must(!(await R(() => window.rebot.UI.isOpen())), 'la tria de relíquia no s’ha tancat');
  };
  // Llança l'heroi contra el fanal `i` des de sota, fluix: l'encén i es queda dins la claror
  const light = (i) =>
    R((i) => {
      const rb = window.rebot;
      const s = rb.g.s;
      const l = s.props.filter((p) => p.type === 'fanal')[i];
      s.hero.x = l.x;
      s.hero.y = l.y + 30;
      s.hero.hp = s.hero.maxHp;
      rb.log.length = 0;
      rb.launch(-Math.PI / 2, 0.2);
      rb.steps(2400, (lg, st) => st.phase === 'aim' || st.phase === 'dead' || st.phase === 'clear');
      rb.steps(30);
      return [...new Set(rb.log)];
    }, i);

  if (what === 'porta') {
    const a = await state();
    must(a.boss && a.boss.type === 'mirallera' && a.last === false, `a la fondària 5 la Mirallera no ha de ser l’última sala: ${JSON.stringify(a)}`);
    must((await clear()) === 'clear', 'la sala de la Mirallera no s’ha netejat');
    await R(() => window.rebot.steps(60));
    must(!(await page.locator('.final').count()), 'la partida s’ha acabat amb la Mirallera');
    await loot();
    const b = await state();
    must(b.doors.length === 1 && b.doors[0] === 'fons', `no hi ha la porta del fons: ${JSON.stringify(b.doors)}`);
    await snap('139-fons-porta.jpg');
    // Passa la porta: sense plafó de pacte, cap a la sala del fons
    const ph = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const d = s.doors[0];
      s.hero.x = d.x;
      s.hero.y = 40;
      rb.launch(-Math.PI / 2, 0.6);
      rb.steps(600, (l, st) => st.phase === 'exit');
      rb.steps(120);
      return rb.g.s.phase;
    });
    must(ph === 'aim', `no s’ha entrat a la sala del fons (${ph})`);
    must(!(await page.locator('.vel.on .pacte').count()), 'abans del fons no hi ha d’haver pacte');
    const c = await state();
    must(c.deep && c.theme === 'fons' && c.last === true && c.boss && c.boss.type === 'apagallums', `la sala del fons no és la que toca: ${JSON.stringify(c)}`);
    must(c.label.startsWith('El fons') && /Apagallums/.test(c.banner) && /fons/.test(c.banner), `la sala no es presenta: ${JSON.stringify(c)}`);
    must(c.lamps.length === 3 && c.lamps.every((n) => n === 0) && c.enemies === 1, `hi ha d’haver tres fanals apagats i només el cap: ${JSON.stringify(c)}`);
    must(c.boss.shaded === true, 'el cap ha de començar a les fosques');
    await page.waitForTimeout(300);
    if (!small) await shot('140-fons-arribada.jpg');
    // La partida desada es reprèn al fons
    const saved = await R(() => Object.keys(localStorage).some((k) => /"kind":"fons"/.test(localStorage.getItem(k))));
    must(saved, 'la partida desada no apunta a la sala del fons');
  } else if (what === 'combat') {
    const a = await state();
    must(a.deep && a.boss.type === 'apagallums' && a.boss.shaded, `no és la sala del fons: ${JSON.stringify(a)}`);
    // A les fosques, un cop directe gairebé no li fa res
    const dark = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const b = s.enemies.find((e) => e.boss);
      const hp = b.hp;
      s.hero.x = b.x;
      s.hero.y = b.y + 60;
      const pv = rb.SIM.preview(s, -Math.PI / 2, 1);
      rb.launch(-Math.PI / 2, 1);
      rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'dead');
      return { lost: hp - b.hp, said: pv.hit && pv.hit.dmg };
    });
    must(dark.said >= 1 && dark.lost < 12, `a les fosques el cop ha de ser petit: ${JSON.stringify(dark)}`);
    // S'encén un fanal: el cap hi va i avisa que l'ofegarà; mentrestant és a la claror
    const lg = await light(0);
    const b = await state();
    must(lg.includes('light'), `el fanal no s’ha encès: ${lg.join()}`);
    must(b.lamps[0] > 0 && b.boss.kind === 'snuff' && b.boss.shaded === false, `el cap no ha anat a la claror: ${JSON.stringify(b)}`);
    await snap('141-fons-claror.jpg');
    // Ara el mateix cop li fa molt més mal
    const lit = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const b = s.enemies.find((e) => e.boss);
      const hp = b.hp;
      s.hero.x = b.x + 30;
      s.hero.y = b.y + 50;
      const ang = Math.atan2(b.y - s.hero.y, b.x - s.hero.x);
      const pv = rb.SIM.preview(s, ang, 1);
      rb.launch(ang, 1);
      rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'dead');
      return { lost: hp - b.hp, said: pv.hit && pv.hit.dmg, lamps: s.props.filter((p) => p.type === 'fanal').map((p) => p.lit || 0) };
    });
    must(lit.said >= dark.said * 4, `a la claror el cop ha de ser sencer: ${JSON.stringify({ dark, lit })}`);
    must(lit.lamps[0] === 0, `el cap no ha ofegat el fanal: ${JSON.stringify(lit)}`);
    // Segona fase: l'eclipsi omple la sala i apaga tots els fanals
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.SIM.shift(s, s.enemies.find((e) => e.boss));
      s.hero.x = 89;
      s.hero.y = 250;
      s.hero.hp = s.hero.maxHp;
      rb.launch(0, 0.2);
      rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'dead');
      rb.steps(40);
    });
    const c = await state();
    must(c.boss.phase === 2 && c.boss.kind === 'eclipse' && c.lamps.every((n) => n === 0), `no hi ha eclipsi: ${JSON.stringify(c)}`);
    must(c.enemies === 3, `l’Apagallums eclipsat ha de cridar dos ratpenats: ${c.enemies}`);
    await snap('142-fons-eclipsi.jpg');
    // Refugi: l'heroi encén el fanal de baix i s'hi queda; l'eclipsi no el toca
    const hp = (await state()).hp;
    await R(() => {
      const s = window.rebot.g.s;
      for (const e of s.enemies) if (!e.boss) e.alive = false;
    });
    const lg2 = await light(2);
    const d = await state();
    must(lg2.includes('light') && lg2.includes('strike'), `l’eclipsi no ha caigut: ${lg2.join()}`);
    must(d.hp >= (await R(() => window.rebot.g.s.hero.maxHp)) - 0 && d.hp >= hp - 0, `la claror no ha protegit l’heroi: ${hp} → ${d.hp}`);
    await snap('143-fons-refugi.jpg');
  } else if (what === 'final') {
    must((await clear()) === 'clear', 'la sala del fons no s’ha netejat');
    await R(() => window.rebot.steps(200));
    await page.waitForSelector('.final', { timeout: 8000 });
    const sub = await page.locator('.final .sub').first().textContent();
    must(/fons de tot/.test(sub), `el final no parla del fons: ${sub}`);
    const st = await R(() => ({ won: window.rebot.run.won, deep: window.rebot.run.deep, fons: window.rebot.save.stats.fons }));
    must(st.won && st.deep && st.fons === 1, `la victòria al fons no ha quedat apuntada: ${JSON.stringify(st)}`);
    // El camí del resum té un tram més, el del fons, i tot fet
    const way = await page.$$eval('.final .cami .tram', (els) => els.map((t) => [t.querySelector('span').textContent, t.querySelectorAll('i.fet').length, t.querySelectorAll('i').length]));
    must(way.length === 5 && way[4].join() === 'Fons,1,1' && way.every((t) => t[1] === t[2]), `el camí del resum no arriba al fons: ${JSON.stringify(way)}`);
    must(await page.$eval('.final .cami', (x) => x.getBoundingClientRect().right <= innerWidth && x.getBoundingClientRect().left >= 0), 'el camí del resum no cap a la pantalla');
    await page.waitForTimeout(900);
    await shot('144-fons-final.jpg');
  } else if (what === 'caiguda') {
    // Caure al fons: el resum diu on has caigut, sense «sala 7 de 6»
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = 1;
      s.hero.x = 20;
      s.hero.y = 270;
      for (let k = 0; k < 12 && s.phase !== 'dead'; k++) {
        s.hero.hp = 1;
        const b = s.enemies.find((e) => e.boss);
        s.hero.x = b.x;
        s.hero.y = Math.min(270, b.y + 40);
        rb.launch(0, 0.2);
        rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'dead');
      }
      rb.steps(240);
    });
    await page.waitForSelector('.final', { timeout: 8000 });
    const sub = await page.locator('.final .sub').first().textContent();
    must(/El fons/.test(sub) && /Apagallums/.test(sub) && !/sala 7/.test(sub), `el resum de la caiguda no és el que toca: ${sub}`);
    const way = await page.$$eval('.final .cami .tram', (els) => els.map((t) => [t.querySelector('span').textContent, t.querySelectorAll('i.fet').length, t.querySelectorAll('i.aqui').length, t.className]));
    must(way.length === 5 && way[3][1] === 6 && way[3][2] === 0 && way[4][2] === 1 && / ara/.test(way[4][3]) && !/ ara/.test(way[3][3]), `el camí no diu que has caigut al fons: ${JSON.stringify(way)}`);
    await page.waitForTimeout(900);
    await shot('146-fons-caiguda.jpg');
  } else if (what === 'quatre') {
    // Per sota de l'última fondària, la Mirallera continua sent el final
    const a = await state();
    must(a.last === true, `a la fondària 4 la Mirallera ha de ser l’última sala: ${JSON.stringify(a)}`);
    must((await clear()) === 'clear', 'la sala de la Mirallera no s’ha netejat');
    await R(() => window.rebot.steps(200));
    await page.waitForSelector('.final', { timeout: 8000 });
    const st = await R(() => ({ won: window.rebot.run.won, deep: !!window.rebot.run.deep }));
    must(st.won && !st.deep, `la partida no s’ha acabat amb la Mirallera: ${JSON.stringify(st)}`);
  } else throw new Error(`captura desconeguda: ${what}`);
};
