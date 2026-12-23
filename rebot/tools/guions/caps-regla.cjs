// L'entrada dels caps finals, la manera de vèncer cadascun i la tercera planta de la Torre del Rellotge.
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=entrada&seed=4&zona=1&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=salta&seed=4&zona=3&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=campana&seed=4&zona=1&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=flor&seed=4&zona=2&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=forjador&seed=4&zona=3&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=campanar&calabos=torre&seed=12&zona=3&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=bessons&calabos=torre&seed=9&zona=3&pas=6&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/caps-regla.cjs "captura=bessons&calabos=torre&seed=9&zona=3&pas=6&sala=cap" 360 640 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const small = page.viewportSize().height < 700;
  await page.waitForFunction(() => window.rebot && window.rebot.g.intro !== undefined && !document.getElementById('carrega'), null, { timeout: 20000 });

  if (what === 'salta') {
    // Mentre entra no es pot jugar; un toc la salta i ja es pot apuntar
    await page.waitForFunction(() => window.rebot.g.intro && window.rebot.g.intro.t > 0.05, null, { timeout: 9000 });
    must(!(await R(() => window.rebot.g.demo)), 'la mà d’ajuda surt a mitja entrada');
    await page.mouse.click(180, 480);
    must(await R(() => window.rebot.g.intro === null), 'un toc ha de saltar l’entrada');
    return;
  }
  if (what === 'entrada') {
    await R(() => window.rebot.manual(true));
    const t = await R(() => {
      const rb = window.rebot;
      for (let n = 0; n < 200 && rb.g.intro && !rb.g.intro.done; n++) rb.steps(1);
      rb.steps(4);
      return rb.g.intro && rb.g.intro.t;
    });
    must(t > 0.9 && t < 1.3, `l’entrada no va al seu temps: ${t}`);
    await page.waitForTimeout(250);
    await shot('196-entrada-campana.jpg');
    await R(() => window.rebot.steps(120));
    must(await R(() => window.rebot.g.intro === null), 'l’entrada no s’acaba mai');
    return;
  }

  await page.waitForTimeout(700);
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(170);
  });
  const snap = async (name, n = 20) => {
    await R((k) => window.rebot.steps(k), n);
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(1));
    if (!small) await shot(name);
  };
  // Deixa només el cap (i el seu bessó) i cap objecte que no calgui
  const alone = (keep) =>
    R((k) => {
      const s = window.rebot.g.s;
      s.call = null;
      s.enemies = s.enemies.filter((e) => e.boss || e.type === 'lluna' || k.includes(e.type));
      s.props = s.props.filter((p) => k.includes(p.type));
    }, keep);
  const boss = () =>
    R(() => {
      const s = window.rebot.g.s;
      const e = s.enemies.find((x) => x.boss);
      return { kind: e.intent.kind, open: !!e.open, into: e.intent.into || 0, tired: !!e.mem.tired, others: s.enemies.filter((o) => !o.boss).map((o) => !!o.open), waters: s.hazards.filter((h) => h.kind === 'aigua').length };
    });
  const pass = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = s.hero.maxHp;
      rb.launch(s.hero.x < 89 ? 0 : Math.PI, 0.15);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'dead');
      rb.steps(30);
    });

  if (what === 'campana') {
    await alone([]);
    await pass();
    const n = await R(() => window.rebot.g.s.props.filter((p) => p.type === 'runa').length);
    must(n === 2, `el cop ha de fer caure dues pedres: ${n}`);
    // Darrere d'una pedra, la seva envestida s'hi estavella
    let hit = false;
    for (let i = 0; i < 8 && !hit; i++) {
      await R(() => {
        const s = window.rebot.g.s;
        const e = s.enemies[0];
        const p = s.props[0];
        p.x = e.x + (s.hero.x - e.x) * 0.55;
        p.y = e.y + (s.hero.y - e.y) * 0.55;
      });
      const b = await boss();
      if (b.kind === 'charge' && b.into) {
        await pass();
        hit = true;
      } else await pass();
    }
    must(hit && (await boss()).open, 'la Campana no ha topat amb la pedra');
    await snap('197-campana-atordida.jpg');
  } else if (what === 'flor') {
    await alone([]);
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const e = s.enemies[0];
      const o = rb.SIM.spawn(s, 'llotet', e.x, e.y + e.r + 22);
      o.hp = o.maxHp = 300;
      o.intent = { kind: 'rest' };
      s.hero.x = e.x;
      s.hero.y = e.y + 130;
      rb.launch(-Math.PI / 2, 1);
      rb.steps(400, (log, st) => st.enemies[0].open);
      return { open: !!e.open, left: o.alive };
    });
    must(b.open && !b.left, `la Flor no s’ha ennuegat: ${JSON.stringify(b)}`);
    await snap('198-flor-ennuegada.jpg', 6);
  } else if (what === 'forjador') {
    must((await R(() => window.rebot.g.s.props.filter((p) => p.type === 'bota').length)) === 3, 'falten les bótes d’aigua');
    await alone(['bota']);
    const open = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const e = s.enemies[0];
      const p = s.props[0];
      p.x = e.x - 10;
      p.y = e.y + 32;
      s.hero.x = p.x;
      s.hero.y = p.y + 70;
      rb.launch(-Math.PI / 2, 0.8);
      rb.steps(400, (log, st) => st.enemies[0].open);
      return !!e.open;
    });
    must(open, 'l’aigua no ha refredat el Forjador');
    await snap('199-forjador-refredat.jpg', 7);
  } else if (what === 'campanar') {
    const label = await R(() => window.rebot.g.label);
    must(/Campanar/.test(label), `la sala no és del Campanar: ${label}`);
    await snap('200-campanar.jpg');
  } else if (what === 'bessons') {
    await alone(['bronze']);
    await pass();
    let b = await boss();
    must(b.kind === 'rest', `ara li tocava a la Lluna: ${JSON.stringify(b)}`);
    await pass();
    b = await boss();
    must(b.kind === 'chime', `ara tocaven la campana: ${JSON.stringify(b)}`);
    await snap('201-bessons.jpg');
    // Tocar-los tots dos en el mateix llançament
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.props = [];
      s.hero.hp = s.hero.maxHp;
      s.hero.x = 89;
      s.hero.y = 62;
      rb.launch(0, 1);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'dead');
    });
    b = await boss();
    must(b.open && b.others[0], `no han quedat atordits: ${JSON.stringify(b)}`);
    await snap('202-bessons-atordits.jpg');
  } else throw new Error(`captura desconeguda: ${what}`);
};
