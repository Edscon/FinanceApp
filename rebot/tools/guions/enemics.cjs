// Captures i comprovacions, dins del joc, dels sis enemics de la versió 0.009.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/enemics.cjs "captura=cripta&seed=5&pas=4&enemics=rata,guardia:1,taut:1&n=6" 360 760 2
//   node tools/play.cjs tools/guions/enemics.cjs "captura=panta&seed=6&zona=2&pas=3&enemics=mosquit:2,trito:2,gripau&n=5" 360 760 2
//   node tools/play.cjs tools/guions/enemics.cjs "captura=brasa&seed=9&zona=3&pas=3&enemics=calavera,caliu:2,braser:1&n=6" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Eines que es fan servir dins de la pàgina
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(40);
    // Un torn sense fer res: el llançament curt que deixa l'heroi més lluny dels enemics i sense rebre
    window.passa = () => {
      const s = rb.g.s;
      let top = null;
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        rb.SIM.launch(c, ang, 0.12);
        rb.SIM.settle(c);
        const v = (c.hero.hp - s.hero.hp) * 1000 - c.shot.hits * 200 - c.shot.kills * 500 + Math.min(...c.enemies.map((e) => Math.hypot(e.x - c.hero.x, e.y - c.hero.y)), 200);
        if (!top || v > top.v) top = { v, ang };
      }
      rb.launch(top.ang, 0.12);
      rb.steps(1200, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(20);
      return s.phase;
    };
    window.vius = () => rb.g.s.enemies.filter((e) => e.alive);
  });

  if (what === 'cripta') {
    // El guardià va a tocar del taüt i el cobreix; el taüt compta els torns fins que s'obre
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const of = (t) => window.vius().filter((e) => e.type === t);
      const box = of('taut')[0];
      const out = { guards: of('guardia').length, boxes: of('taut').length, first: box && box.intent.kind + ':' + box.intent.n, turns: 0 };
      if (!box || !of('guardia').length) return out;
      while (out.turns < 6 && s.phase === 'aim' && !rb.SIM.guarded(s, box)) {
        window.passa();
        out.turns++;
      }
      out.covered = !!rb.SIM.guarded(s, box);
      out.rats = of('rata').length;
      out.poor = of('rata').filter((e) => e.poor).length;
      out.intent = box.intent.kind;
      out.hp = s.hero.hp;
      return out;
    });
    console.log(JSON.stringify(a));
    must(a.guards === 1 && a.boxes === 1, `hi ha d'haver un guardià i un taüt: ${JSON.stringify(a)}`);
    must(a.first === 'brood:1', `el taüt ha de començar comptant: ${a.first}`);
    must(a.covered, 'el guardià no ha arribat a cobrir el taüt');
    await page.waitForTimeout(150);
    await shot('83-guardia-taut.jpg');
    // Un cop al taüt cobert: l'escut se n'emporta la meitat
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const box = window.vius().find((e) => e.type === 'taut');
      for (let i = 0; i < 180; i++) {
        const ang = (i / 180) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        c.rec = true;
        c.events = [];
        rb.SIM.launch(c, ang, 1);
        rb.SIM.settle(c);
        const hit = c.events.find((e) => e.t === 'hit' && e.id === box.id && e.src === 'hero');
        if (!hit || !hit.guard || c.hero.hp < s.hero.hp) continue;
        const hp = box.hp;
        rb.launch(ang, 1);
        rb.steps(1200, () => s.phase !== 'flight' && s.phase !== 'enemy');
        return { found: true, dmg: hit.dmg, lost: hp - box.hp, told: !!rb.g.told.escut };
      }
      return { found: false };
    });
    console.log(JSON.stringify(b));
    must(b.found && b.lost >= b.dmg && b.told, `el cop cobert no ha anat bé: ${JSON.stringify(b)}`);
  } else if (what === 'panta') {
    // El cercle ample del mosquit i el ventall del tritó
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const zs = rb.SIM.threats(s);
      const out = { mosquits: window.vius().filter((e) => e.type === 'mosquit').length, tritons: window.vius().filter((e) => e.type === 'trito').length };
      out.sting = zs.filter((z) => z.kind === 'sting' && z.shape === 'circle' && z.r === 40).length;
      out.spit = zs.filter((z) => z.kind === 'spit' && z.shape === 'band').length;
      return out;
    });
    console.log(JSON.stringify(a));
    must(a.mosquits >= 1 && a.tritons >= 1, `hi ha d'haver mosquits i tritons: ${JSON.stringify(a)}`);
    must(a.sting === a.mosquits && a.spit === a.tritons * 3, `els avisos no quadren: ${JSON.stringify(a)}`);
    await page.waitForTimeout(150);
    await shot('84-mosquit-trito.jpg');
    // Dos torns sencers, perquè es vegin picar i escopir sense que res es trenqui
    const b = await R(() => {
      const p1 = window.passa();
      const p2 = window.passa();
      return { p1, p2, hp: window.rebot.g.s.hero.hp };
    });
    console.log(JSON.stringify(b));
    must(b.hp > 0, 'l’heroi no hauria de morir en dos torns');
  } else if (what === 'brasa') {
    // El caliu deixa foc per on passa i el braser cura els seus
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const out = { calius: window.vius().filter((e) => e.type === 'caliu').length, brasers: window.vius().filter((e) => e.type === 'braser').length };
      window.passa();
      out.focs = s.hazards.filter((h) => h.kind === 'foc' && h.r === 11).length;
      const b = window.vius().find((e) => e.type === 'braser');
      if (!b) return out;
      out.intent = b.intent.kind;
      // Es fereix qui té més a prop, perquè tingui algú per curar
      const near = window.vius().filter((e) => e !== b).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y))[0];
      out.dist = Math.round(Math.hypot(near.x - b.x, near.y - b.y));
      near.hp = Math.round(near.maxHp * 0.4);
      out.before = near.hp;
      window.nearId = near.id;
      return out;
    });
    console.log(JSON.stringify(a));
    must(a.calius >= 1 && a.brasers === 1, `hi ha d'haver calius i un braser: ${JSON.stringify(a)}`);
    must(a.focs >= 1 && a.focs <= a.calius, `cada caliu deixa un foc com a molt: ${JSON.stringify(a)}`);
    must(a.intent === 'mend', `el braser ha de voler curar: ${a.intent}`);
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      // Un llançament curt i, quan el braser cura, s'atura per fer la foto
      let top = null;
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        rb.SIM.launch(c, ang, 0.12);
        rb.SIM.settle(c);
        const v = (c.hero.hp - s.hero.hp) * 1000 - c.shot.hits * 200;
        if (!top || v > top.v) top = { v, ang };
      }
      const n0 = rb.log.length;
      rb.launch(top.ang, 0.12);
      rb.steps(1200, (log) => log.indexOf('mend', n0) >= 0 || (s.phase !== 'flight' && s.phase !== 'enemy'));
      const mended = rb.log.indexOf('mend', n0) >= 0;
      rb.steps(9);
      const near = s.enemies.find((e) => e.id === window.nearId);
      return { mended, hp: near ? near.hp : -1 };
    });
    console.log(JSON.stringify(b));
    must(b.mended && b.hp > a.before, `el braser no ha curat: ${JSON.stringify({ a, b })}`);
    await page.waitForTimeout(120);
    await shot('85-caliu-braser.jpg');
    const c = await R(() => {
      const rb = window.rebot;
      rb.steps(1200, (log, s) => s.phase !== 'flight' && s.phase !== 'enemy');
      return rb.g.s.phase;
    });
    must(c === 'aim' || c === 'clear', `la sala ha de continuar: ${c}`);
  } else {
    throw new Error('captura desconeguda: ' + what);
  }
};
