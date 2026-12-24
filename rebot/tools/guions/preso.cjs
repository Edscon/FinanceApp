// La Presó, tercera zona de la Vila Buida: les reixes que canvien, el Grilló, la Vetlladora i el Carceller.
//   node tools/play.cjs tools/guions/preso.cjs "captura=reixes&calabos=vila&zona=3&seed=8&sala=combat&enemics=guardia:1,rata&n=4" 360 760 2
//   node tools/play.cjs tools/guions/preso.cjs "captura=grillo&calabos=vila&zona=3&seed=5&sala=combat&enemics=grillo:1,rata&n=3" 360 760 2
//   node tools/play.cjs tools/guions/preso.cjs "captura=cera&calabos=vila&zona=3&seed=11&sala=combat&enemics=cera:1,guardia:1,rata&n=4" 360 760 2
//   node tools/play.cjs tools/guions/preso.cjs "captura=carceller&calabos=vila&zona=3&seed=3&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/preso.cjs "captura=clavat&calabos=vila&zona=3&seed=3&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/preso.cjs "captura=sensepresos&calabos=vila&zona=3&seed=3&sala=cap&fase=2" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(260);
    window.rebot.g.s.hero.hp = window.rebot.g.s.hero.maxHp = 40;
  });
  must(await R(() => window.rebot.g.room.zone.theme === 'preso'), 'no és la Presó');
  const gates = () => R(() => window.rebot.g.s.props.filter((p) => p.alive && p.type.startsWith('barrots')).map((p) => ({ id: p.id, x: p.x, y: p.y, hw: p.hw, hh: p.hh, up: p.up, held: p.held || 0 })));
  must((await gates()).length >= 3, 'hi falten reixes');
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
  // Un torn sencer: un llançament curt des d'on convingui
  const torn = (on, ang = Math.PI / 2, p = 0.12) =>
    R(
      ([at, a, k]) => {
        const { g, launch, steps, log } = window.rebot;
        if (at) Object.assign(g.s.hero, { x: at[0], y: at[1] });
        const n = log.length;
        launch(a, k);
        steps(3000, () => g.s.phase === 'aim' || g.s.phase === 'clear');
        return log.slice(n);
      },
      [on, ang, p],
    );

  if (what === 'reixes') {
    // Cada cop que t'atures, les alçades baixen i les abaixades pugen; damunt d'un rail que puja, l'enemic rep i perd el torn
    const abans = await gates();
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const p = s.props.find((o) => o.type === 'barrots' && !o.up) || s.props.find((o) => o.type.startsWith('barrots') && !o.up);
      const e = s.enemies.find((o) => o.type === 'rata');
      s.enemies = s.enemies.filter((o) => o === e || Math.hypot(o.x - p.x, o.y - p.y) > 34);
      Object.assign(e, { x: p.x, y: p.y });
      const hp = e.hp;
      const n = log.length;
      Object.assign(s.hero, { x: p.x > 89 ? 40 : 138, y: 262 });
      window.rebot.aim(-Math.PI / 2, 0.75);
      steps(16);
      return { id: e.id, hp, n };
    });
    await snap('268-preso-reixes.jpg');
    await R(() => window.rebot.aim(null));
    const t = await R((o) => {
      const { g, launch, steps, log } = window.rebot;
      launch(Math.PI / 2, 0.12);
      steps(900, () => log.slice(o.n).includes('snap'));
      steps(5);
      const e = g.s.enemies.find((q) => q.id === o.id);
      return { t: log.slice(o.n), hp: e ? e.hp : 0 };
    }, r);
    must(t.t.includes('gates') && t.t.includes('snap') && t.hp < r.hp, `la reixa no l’ha enxampat: ${JSON.stringify(t)}`);
    const ara = await gates();
    must(ara.every((p) => p.up !== abans.find((o) => o.id === p.id).up), 'les reixes no s’han intercanviat');
    await snap('269-preso-enxampat.jpg', 1);
    return;
  }

  if (what === 'grillo') {
    // L'argolla l'enxampa, l'acosta, i un cop al Grilló el deixa anar
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.type === 'grillo');
      s.props = s.props.filter((p) => p.type.startsWith('barrots'));
      const [x, y, dx, dy] = [56, 200, 64, 10];
      Object.assign(e, { x, y });
      Object.assign(s.hero, { x: x + dx, y: y + dy });
      s.props = s.props.filter((p) => Math.abs(p.y - y) > 34);
      s.enemies = s.enemies.filter((o) => o === e || Math.hypot(o.x - 89, o.y - y) > 70);
      const ang = Math.atan2(dy, dx);
      e.intent = { kind: 'chain', dmg: 1, zones: [{ shape: 'band', x: 0, y: 0, ang, len: 88, hw: 6, follow: true, cut: 1 }] };
      const n = log.length;
      launch(ang, 0.12);
      steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
      steps(30);
      return { t: log.slice(n), leash: s.leash, id: e.id };
    });
    must(r.leash && r.leash.id === r.id && r.t.includes('chain') && r.t.includes('haul'), `no l’ha encadenat: ${JSON.stringify(r)}`);
    await R(() => window.rebot.aim(-0.9, 0.95));
    await snap('270-grillo-encadenat.jpg', 14);
    const f = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      window.rebot.aim(null);
      const e = s.enemies.find((o) => o.id === s.leash.id);
      const n = log.length;
      launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      steps(900, () => log.slice(n).includes('unchain') || s.phase !== 'flight');
      return { t: log.slice(n), lliure: !s.leash };
    });
    must(f.lliure && f.t.includes('hit'), `piquen el Grilló i no el deixa anar: ${JSON.stringify(f)}`);
    return;
  }

  if (what === 'cera') {
    // Pren vida a un company; i es fon a cada torn, deixant cera
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.type === 'cera');
      const o = s.enemies.find((q) => q.type === 'guardia') || s.enemies.find((q) => q !== e);
      Object.assign(e, { x: 118, y: 112, hp: Math.round(e.maxHp * 0.5) });
      Object.assign(o, { x: 52, y: 128 });
      s.props = s.props.filter((p) => Math.hypot(p.x - 118, p.y - 112) > 34 && Math.hypot(p.x - 52, p.y - 128) > 34);
      s.enemies = s.enemies.filter((q) => q === e || q === o || Math.hypot(q.x - 118, q.y - 112) > 40);
      Object.assign(s.hero, { x: 89, y: 240 });
      e.intent = { kind: 'sip', act: true, from: [o.id] };
      steps(24);
      return { e: e.id, o: o.id, hp: [e.hp, o.hp] };
    });
    await snap('271-vetlladora-beu.jpg');
    const t = await torn([89, 240]);
    const f = await R((o) => {
      const s = window.rebot.g.s;
      const q = (id) => s.enemies.find((e) => e.id === id);
      return { hp: [q(o.e).hp, q(o.o).hp], cera: s.hazards.filter((h) => h.kind === 'cera').length };
    }, r);
    must(t.includes('sip') && f.hp[0] > r.hp[0] && f.hp[1] < r.hp[1] && f.cera >= 1, `no ha begut o no s’ha fos: ${JSON.stringify([t, r, f])}`);
    return;
  }

  const cap = () => R(() => window.rebot.g.s.enemies.filter((e) => e.boss).map((e) => ({ type: e.type, fase: e.phase, intent: e.intent.kind, open: e.open, hp: e.hp, x: e.x, y: e.y }))[0]);
  const first = await cap();
  must(first.type === 'carceller' && (first.fase === 2) === (what === 'sensepresos'), `el cap no és el que toca: ${JSON.stringify(first)}`);
  const fins = async (want, on) => {
    for (let i = 0; i < 12 && (await cap()).intent !== want; i++) await torn(on);
    must((await cap()).intent === want, `no prepara ${want}`);
    await R(() => {
      const s = window.rebot.g.s;
      s.enemies = s.enemies.filter((o) => o.boss || Math.hypot(o.x - s.hero.x, o.y - s.hero.y) > 45);
      window.rebot.steps(40);
    });
  };

  if (what === 'carceller') {
    await fins('hunt', [89, 250]);
    await snap('272-carceller.jpg');
    return;
  }

  if (what === 'clavat') {
    // Una reixa alçada entre tots dos: en aturar-te baixa, ell hi camina i s'hi queda a sobre; al torn següent, puja
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.boss);
      const p = s.props.find((o) => o.type === 'barrots' && o.up && o.x < 89) || s.props.find((o) => o.type === 'barrots' && o.up);
      s.enemies = [e];
      s.props = s.props.filter((o) => o.type.startsWith('barrots'));
      Object.assign(e, { x: p.x, y: p.y - 46 });
      Object.assign(s.hero, { x: p.x, y: p.y + 46 });
      e.mem.k = 1;
      e.mem.mir = Math.PI / 2;
      e.intent = { kind: 'hunt', dmg: 2, walks: true, zones: [{ shape: 'circle', x: 0, y: 0, r: 100, swing: 24, follow: true }] };
      const n = log.length;
      launch(Math.PI / 2, 0.12);
      steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
      const rail = { x: e.x, y: e.y, px: p.x, py: p.y };
      const m = log.length;
      launch(Math.PI / 2, 0.12);
      steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
      return { rail, t: log.slice(n, m), u: log.slice(m), open: e.open, held: !!p.held };
    });
    must(r.t.includes('stride') && Math.abs(r.rail.y - r.rail.py) < 6, `no ha trepitjat el rail: ${JSON.stringify(r)}`);
    must(r.open && r.held && r.u.includes('break'), `no s’hi ha quedat clavat: ${JSON.stringify(r)}`);
    await snap('273-carceller-clavat.jpg', 30);
    return;
  }

  // Sense presos: dues cadenes alhora i una reixa nova sota els peus
  await fins('chain', [89, 236]);
  await snap('274-carceller-sense-presos.jpg');
  const t = await torn(null);
  must(t.includes('spring'), `no ha sortit cap reixa nova: ${t}`);
};
