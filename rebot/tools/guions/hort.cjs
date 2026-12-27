// La Vila Buida: la porta a l'inici, la targeta del mapa, les carbasses, el Porquet, la Mandràgora i l'Espantall.
//   node tools/play.cjs tools/guions/hort.cjs "captura=entrada&calabos=vila&record=99&herois=tots&heroi=carter" 360 760 2
//   node tools/play.cjs tools/guions/hort.cjs "captura=carbassa&calabos=vila&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/hort.cjs "captura=porquet&calabos=vila&seed=9&pas=2&sala=combat&enemics=porquet&n=2" 360 760 2
//   node tools/play.cjs tools/guions/hort.cjs "captura=mandragora&calabos=vila&seed=9&pas=2&sala=combat&enemics=mandragora&n=1&heroi=arlequi" 360 760 2
//   node tools/play.cjs tools/guions/hort.cjs "captura=espantall&calabos=vila&seed=5&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/hort.cjs "captura=ences&calabos=vila&seed=5&sala=cap&fase=2" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'entrada') {
    await shot('250-inici-vila.jpg');
    await page.click('.ala.modes');
    await page.waitForTimeout(500);
    // S'obre amb el mode principal a la vista; la Vila, triada, és l'última de la llista i s'hi ha de poder arribar
    must(await R(() => document.querySelector('.rotlle.mapes').scrollTop === 0 && document.querySelector('.mapa.triat').dataset.id === 'vila'), 'els modes no s’obren per dalt, o la Vila no és la triada');
    await R(() => { const l = document.querySelector('.rotlle.mapes'); l.scrollTop = l.scrollHeight; });
    await page.waitForTimeout(300);
    const seen = await R(() => {
      const c = document.querySelector('.mapa.triat').getBoundingClientRect();
      const l = document.querySelector('.rotlle.mapes').getBoundingClientRect();
      return { id: document.querySelector('.mapa.triat').dataset.id, dins: c.top >= l.top - 1 && c.bottom <= l.bottom + 1 };
    });
    must(seen.id === 'vila' && seen.dins, `la targeta triada no es veu sencera: ${JSON.stringify(seen)}`);
    await shot('251-mapa-vila.jpg');
    await page.locator('.mapa[data-id=vila] .entra').click();
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 8000 });
    must(await R(() => window.rebot.g.room.zone.theme === 'hort'), 'la primera zona no és l’Hort');
    return;
  }

  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(260);
    window.rebot.g.s.hero.hp = window.rebot.g.s.hero.maxHp = 40;
  });
  // Deixa l'heroi amb la vida de debò abans de fer una captura
  const snap = async (name, n = 2) => {
    await R((k) => {
      const h = window.rebot.g.s.hero;
      h.maxHp = 6;
      h.hp = 6;
      window.rebot.steps(k);
    }, n);
    await page.waitForTimeout(200);
    await shot(name);
    await R(() => (window.rebot.g.s.hero.hp = window.rebot.g.s.hero.maxHp = 40));
  };
  const log = () => R(() => window.rebot.log);

  if (what === 'carbassa') {
    // Un llançament que faci rodar una carbassa cap a un enemic
    const r = await R(() => {
      const { SIM, g, launch, steps } = window.rebot;
      let ang = null;
      for (let i = 0; i < 240 && ang === null; i++) {
        const a = (i / 240) * Math.PI * 2;
        const p = SIM.preview(g.s, a, 1);
        if (p.rolls.length && p.rolls[0].hit) ang = a;
      }
      if (ang === null) return null;
      window.rebot.aim(ang, 1);
      steps(6);
      return ang;
    });
    must(r !== null, 'cap llançament no fa rodar una carbassa contra ningú');
    await snap('252-hort-punteria.jpg');
    const hit = await R((a) => {
      const { g, launch, steps, log } = window.rebot;
      window.rebot.aim(null);
      const n = log.length;
      launch(a, 1);
      steps(900, () => log.slice(n).includes('bowl') || g.s.phase !== 'flight');
      return log.slice(n);
    }, r);
    must(hit.includes('roll') && hit.includes('bowl'), `la carbassa no ha enxampat ningú: ${hit}`);
    await snap('253-hort-carbassa.jpg', 3);
    return;
  }

  if (what === 'porquet') {
    // Es queda quiet lluny d'on carrega: el Porquet topa amb la paret i l'olla li tapa els ulls
    const cec = await R(() => {
      const { g, launch, steps, SIM } = window.rebot;
      for (let i = 0; i < 12; i++) {
        let best = null;
        for (let k = 0; k < 36; k++) {
          const c = SIM.clone(g.s);
          c.rec = true;
          SIM.launch(c, (k / 36) * Math.PI * 2, 0.45);
          SIM.settle(c);
          const prop = Math.min(...c.enemies.filter((e) => e.alive).map((e) => Math.hypot(e.x - c.hero.x, e.y - c.hero.y)));
          const v = c.enemies.filter((e) => e.alive && e.open).length * 10 - (g.s.hero.hp - c.hero.hp) + Math.min(prop, 60) / 4;
          if (!best || v > best.v) best = { v, a: (k / 36) * Math.PI * 2 };
        }
        launch(best.a, 0.45);
        steps(2400, (l, s) => s.phase === 'aim' || s.phase === 'clear');
        if (g.s.enemies.some((e) => e.alive && e.open)) break;
      }
      return g.s.enemies.filter((e) => e.alive).map((e) => [e.type, e.open, e.intent.kind]);
    });
    must(cec.some((e) => e[1] && e[2] === 'open'), `cap Porquet no s’ha quedat a les fosques: ${JSON.stringify(cec)}`);
    must((await log()).includes('clonk'), 'no ha sonat l’olla');
    await snap('254-porquet-olla.jpg', 20);
    return;
  }

  if (what === 'mandragora') {
    const crit = await R(() => {
      const { g, steps, log } = window.rebot;
      const n = log.length;
      const h = g.s.hero;
      window.rebot.launch(0.32, 1);
      h.vx *= 1.8;
      h.vy *= 1.8;
      steps(1500, () => log.slice(n).includes('shriek') || g.s.phase !== 'flight');
      return { t: log.slice(n), n: log.slice(n).filter((t) => t === 'count').length, rebots: g.s.shot.rebots };
    });
    must(crit.t.includes('shriek') && crit.n === 3 && crit.rebots === 4, `la Mandràgora no ha cridat quan tocava: ${JSON.stringify(crit)}`);
    await snap('255-mandragora-crit.jpg', 7);
    const ronca = await R(() => {
      window.rebot.steps(2400, (l, s) => s.phase === 'aim' || s.phase === 'clear');
      const e = window.rebot.g.s.enemies.find((o) => o.type === 'mandragora');
      return e.intent.kind;
    });
    must(ronca === 'hush', `després de cridar ha de quedar ronca: ${ronca}`);
    return;
  }

  // L'Espantall: primer es veu on atacarà; després, una carbassa li fa saltar el cap
  const dos = what === 'ences';
  const cap = () => R(() => window.rebot.g.s.enemies.filter((e) => e.boss).map((e) => ({ type: e.type, fase: e.phase, intent: e.intent.kind, open: e.open, hp: e.hp }))[0]);
  const first = await cap();
  must(first.type === 'espantall' && (first.fase === 2) === dos, `el cap no és el que toca: ${JSON.stringify(first)}`);
  // Passa torns fins que ensenyi l'atac que es vol captura
  await R((want) => {
    const { g, steps, launch } = window.rebot;
    for (let i = 0; i < 9 && g.s.enemies.find((e) => e.boss).intent.kind !== want; i++) {
      launch(Math.PI / 2, 0.12);
      steps(2400, (l, s) => s.phase === 'aim');
    }
    // Que ningú no tapi l'heroi a la captura
    const h = g.s.hero;
    g.s.enemies = g.s.enemies.filter((o) => o.boss || Math.hypot(o.x - h.x, o.y - h.y) > 45);
    steps(40);
  }, dos ? 'crows' : 'fork');
  await snap(dos ? '258-espantall-ences.jpg' : '256-espantall-forca.jpg', 10);
  const caigut = await R(() => {
    const { g, steps, launch, log } = window.rebot;
    const s = g.s;
    const e = s.enemies.find((o) => o.boss);
    const p = s.props.find((o) => o.alive && o.type === 'carbassa');
    if (!p) return null;
    // Col·loca la carbassa entre l'heroi i ell
    Object.assign(p, { x: e.x - 6, y: e.y + 62 });
    s.props = s.props.filter((o) => o === p || Math.hypot(o.x - e.x, o.y - (e.y + 80)) > 60);
    Object.assign(s.hero, { x: e.x - 8, y: e.y + 104 });
    s.enemies = s.enemies.filter((o) => o === e || Math.hypot(o.x - e.x, o.y - (e.y + 80)) > 60);
    s.hazards = [];
    const n = log.length;
    launch(Math.atan2(p.y - s.hero.y, p.x - s.hero.x), 1);
    steps(900, () => log.slice(n).includes('break') || s.phase !== 'flight');
    return { t: log.slice(n), open: e.open };
  });
  must(caigut && caigut.t.includes('break') && caigut.open, `la carbassa no li ha fet saltar el cap: ${JSON.stringify(caigut)}`);
  await snap(dos ? '259-espantall-ences-caigut.jpg' : '257-espantall-caigut.jpg', 14);
  await R(() => window.rebot.steps(2400, (l, s) => s.phase === 'aim' || s.phase === 'clear'));
  const after = await cap();
  must(after.open && after.intent === 'open', `sense cap ha de quedar obert un torn sencer: ${JSON.stringify(after)}`);
};
