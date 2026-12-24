// El Pont, segona zona de la Vila Buida: la barana trencada, la Titella, el Cavaller de la campana i el Troll del Peatge.
//   node tools/play.cjs tools/guions/pont.cjs "captura=titella&calabos=vila&zona=2&seed=5&sala=combat&enemics=titella&n=2" 360 760 2
//   node tools/play.cjs tools/guions/pont.cjs "captura=campana&calabos=vila&zona=2&seed=5&sala=combat&enemics=cavaller:1,rata&n=4" 360 760 2
//   node tools/play.cjs tools/guions/pont.cjs "captura=caiguda&calabos=vila&zona=2&seed=5&sala=combat&enemics=porquet,rata&n=2" 360 760 2
//   node tools/play.cjs tools/guions/pont.cjs "captura=corda&calabos=vila&zona=2&seed=3&sala=cap&or=12" 360 760 2
//   node tools/play.cjs tools/guions/pont.cjs "captura=vora&calabos=vila&zona=2&seed=3&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/pont.cjs "captura=sensepont&calabos=vila&zona=2&seed=3&sala=cap&fase=2&or=20" 360 760 2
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
  must(await R(() => window.rebot.g.room.zone.theme === 'pont'), 'no és el Pont');
  must(await R(() => window.rebot.g.s.gaps.length > 0), 'no hi falta cap tros de barana');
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

  if (what === 'titella') {
    // Un tir que la piqui a l'altra marca: la guia ja ho diu
    const r = await R(() => {
      const { SIM, g, aim, steps } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.type === 'titella');
      s.props = [];
      let ang = null;
      // Des d'on calgui: la guia només ensenya els primers rebots
      for (let y = 250; y > 90 && ang === null; y -= 20) {
        for (let x = 24; x < 160 && ang === null; x += 26) {
          if (s.enemies.some((o) => Math.hypot(o.x - x, o.y - y) < 48 || Math.hypot(o.mem.b[0] - x, o.mem.b[1] - y) < 34)) continue;
          Object.assign(s.hero, { x, y });
          for (let i = 0; i < 120 && ang === null; i++) {
            const a = (i / 120) * Math.PI * 2;
            const p = SIM.preview(s, a, 1);
            if (p.hit && p.hit.id === e.id && p.beats === 1 && p.hit.tx === e.mem.b[0]) ang = a;
          }
        }
      }
      if (ang === null) return null;
      aim(ang, 1);
      steps(20);
      return { ang, id: e.id, b: e.mem.b };
    });
    must(r, 'cap tir no pica la Titella a l’altra marca');
    await snap('260-titella-marques.jpg');
    const hit = await R((o) => {
      const { g, launch, steps, log } = window.rebot;
      window.rebot.aim(null);
      const n = log.length;
      launch(o.ang, 1);
      steps(900, () => log.slice(n).includes('hit') || g.s.phase !== 'flight');
      return log.slice(n);
    }, r);
    must(hit.includes('tug') && hit.includes('hit'), `la Titella no ha saltat o no l’ha tocada: ${hit}`);
    return;
  }

  if (what === 'campana') {
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.type === 'cavaller');
      Object.assign(s.hero, { x: e.x > 89 ? e.x - 46 : e.x + 46, y: e.y + 34 });
      s.props = [];
      s.enemies = s.enemies.filter((o) => o === e || Math.hypot(o.x - s.hero.x, o.y - s.hero.y) > 40);
      const n = log.length;
      launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      steps(900, () => log.slice(n).includes('bell') || s.phase !== 'flight');
      return { t: log.slice(n), stun: e.stun, altres: s.enemies.length - 1 };
    });
    must(r.t.includes('bell') && r.stun > 0 && r.altres > 0, `la campana no ha sonat: ${JSON.stringify(r)}`);
    await snap('261-cavaller-campana.jpg', 9);
    return;
  }

  if (what === 'caiguda') {
    // Un Porquet que envesteix cap on falta la barana: l'avís diu que caurà, i cau
    const r = await R(() => {
      const { g, steps, SIM } = window.rebot;
      const s = g.s;
      const p = s.gaps[0];
      const y = (p.y0 + p.y1) / 2;
      const e = s.enemies.find((o) => o.type === 'porquet');
      Object.assign(e, { x: p.side > 0 ? 60 : 118, y });
      Object.assign(s.hero, { x: p.side > 0 ? 128 : 50, y: y + 34 });
      s.props = [];
      s.enemies = s.enemies.filter((o) => o === e || Math.hypot(o.x - 89, o.y - y) > 60);
      const ang = p.side > 0 ? 0 : Math.PI;
      e.intent = { kind: 'charge', dmg: 1, zones: [{ shape: 'band', x: 0, y: 0, ang, len: 118, hw: 9, follow: true }] };
      steps(30);
      return { cau: !!SIM.dropping(s, e), id: e.id };
    });
    must(r.cau, 'l’avís no diu que caurà');
    await snap('262-pont-caura.jpg');
    const t = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const n = log.length;
      launch(Math.PI / 2, 0.12);
      steps(1500, () => log.slice(n).includes('fall') || g.s.phase === 'clear');
      steps(9);
      return log.slice(n);
    });
    must(t.includes('fall'), `el Porquet no ha caigut: ${t}`);
    await snap('263-pont-caiguda.jpg', 3);
    return;
  }

  const cap = () => R(() => window.rebot.g.s.enemies.filter((e) => e.boss).map((e) => ({ type: e.type, fase: e.phase, intent: e.intent.kind, next: e.mem.next, open: e.open, hp: e.hp, x: e.x, y: e.y }))[0]);
  const first = await cap();
  must(first.type === 'troll' && (first.fase === 2) === (what === 'sensepont'), `el cap no és el que toca: ${JSON.stringify(first)}`);
  // Passa torns fins que ensenyi l'atac que es vol captura; l'heroi, on convingui
  const fins = (want, on) =>
    R(
      ([w, p]) => {
        const { g, steps, launch } = window.rebot;
        const s = g.s;
        const e = s.enemies.find((o) => o.boss);
        for (let i = 0; i < 14 && !(e.intent.kind === w && (w !== 'gate' || e.intent.price)); i++) {
          if (p) Object.assign(s.hero, { x: p[0], y: p[1] });
          if (w === 'gate') Object.assign(e, { x: 89, y: 60 }); // la corda va entremig: lluny
          s.hero.hp = 40;
          launch(Math.PI / 2, 0.12);
          steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
        }
        s.enemies = s.enemies.filter((o) => o.boss || Math.hypot(o.x - s.hero.x, o.y - s.hero.y) > 45);
        steps(40);
        return e.intent.kind;
      },
      [want, on],
    );

  if (what === 'corda') {
    must((await fins('gate', [89, 250])) === 'gate' && (await R(() => !!window.rebot.g.s.enemies.find((o) => o.boss).intent.price)), 'no ha posat la corda');
    await snap('264-troll-corda.jpg');
    const r = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const or = window.rebot.g.run.gold;
      const n = log.length;
      s.props = [];
      launch(-Math.PI / 2 + 0.25, 1);
      steps(900, () => log.slice(n).includes('toll') || s.phase !== 'flight');
      steps(4);
      return { t: log.slice(n), or, bossa: s.purse, deute: s.owed };
    });
    must(r.t.includes('toll') && r.deute > 0 && r.bossa < r.or, `no ha cobrat: ${JSON.stringify(r)}`);
    return;
  }

  if (what === 'vora') {
    // Davant d'un forat, fins que envesteix: hi queda a la vora, obert
    const r = await R(() => {
      const { g, launch, steps, log, SIM } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.boss);
      const p = s.gaps.find((o) => o.side > 0) || s.gaps[0];
      const y = (p.y0 + p.y1) / 2;
      s.props = [];
      Object.assign(e, { x: p.side > 0 ? 62 : 116, y: y - 6 });
      Object.assign(s.hero, { x: p.side > 0 ? 128 : 50, y: y + 30 });
      const ang = Math.atan2(y - e.y, (p.side > 0 ? 178 : 0) - e.x);
      e.intent = { kind: 'charge', dmg: 2, zones: [{ shape: 'band', x: 0, y: 0, ang, len: 122, hw: 12, follow: true }] };
      e.mem.next = 'gate';
      const cau = !!SIM.dropping(s, e);
      const n = log.length;
      launch(Math.PI / 2, 0.12);
      steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
      return { cau, t: log.slice(n), open: e.open, penja: SIM.hung(e), costat: p.side };
    });
    must(r.cau && r.open && r.penja && r.t.includes('break'), `el Troll no ha quedat a la vora: ${JSON.stringify(r)}`);
    await snap('265-troll-vora.jpg', 30);
    // Vençut allà mateix: cau, i torna el peatge
    const f = await R(() => {
      const { g, launch, steps, log } = window.rebot;
      const s = g.s;
      const e = s.enemies.find((o) => o.boss);
      Object.assign(e, { hp: 1, phase: 2 });
      s.owed = 6;
      s.enemies = [e];
      Object.assign(s.hero, { x: 89, y: e.y });
      const n = log.length;
      launch(e.x > 89 ? 0 : Math.PI, 1);
      steps(900, () => log.slice(n).includes('kill') || s.phase !== 'flight');
      steps(16);
      return { t: log.slice(n), deute: s.owed };
    });
    must(f.t.includes('kill') && f.t.includes('refund') && f.deute === 0, `no ha caigut o no ha tornat el peatge: ${JSON.stringify(f)}`);
    await snap('266-troll-cau.jpg', 4);
    return;
  }

  // Segona fase: els trossos de pont foraden el terra
  must((await fins('chunks', [89, 200])) === 'chunks', 'no ha tirat trossos de pont');
  await snap('267-troll-sense-pont.jpg');
  const r = await R(() => {
    const { g, launch, steps, log } = window.rebot;
    const s = g.s;
    const n = log.length;
    launch(-Math.PI / 2, 0.9);
    steps(3000, () => s.phase === 'aim' || s.phase === 'clear');
    return { t: log.slice(n), forats: s.pits.length };
  });
  must(r.t.includes('hole') && r.forats > 0, `cap forat a terra: ${JSON.stringify(r)}`);
};
