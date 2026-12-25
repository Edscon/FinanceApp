// Captures i comprovacions, dins del joc, dels campions i dels avisos de la versió 0.010.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/campions.cjs "captura=trets&seed=5&pas=4&enemics=rata,ratpenat,ull&n=6&campio=tots" 360 760 2
//   node tools/play.cjs tools/guions/campions.cjs "captura=rapid&seed=7&pas=4&enemics=rata&n=4&campio=rapid" 360 760 2
//   node tools/play.cjs tools/guions/campions.cjs "captura=avisos&seed=12&sala=elite&pas=4" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(40);
    window.vius = () => rb.g.s.enemies.filter((e) => e.alive);
    // Un torn sense fer res: el llançament curt que deixa l'heroi més lluny dels enemics i sense rebre
    window.passa = () => {
      const s = rb.g.s;
      let top = null;
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        rb.SIM.launch(c, ang, 0.12);
        rb.SIM.settle(c);
        const v = (c.hero.hp - s.hero.hp) * 1000 - c.shot.hits * 500 + Math.min(...c.enemies.map((e) => Math.hypot(e.x - c.hero.x, e.y - c.hero.y)), 200);
        if (!top || v > top.v) top = { v, ang };
      }
      rb.launch(top.ang, 0.12);
      rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(20);
      return s.phase;
    };
    // Busca un llançament a tota força que compleixi `ok(esdeveniments, còpia)` sense que l'heroi hi perdi vida
    window.busca = (ok) => {
      const s = rb.g.s;
      for (let i = 0; i < 180; i++) {
        const ang = (i / 180) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        c.rec = true;
        c.events = [];
        rb.SIM.launch(c, ang, 1);
        rb.SIM.settle(c);
        if (c.hero.hp < s.hero.hp) continue;
        const r = ok(c.events, c);
        if (r) return { ang, r };
      }
      return null;
    };
  });

  if (what === 'trets') {
    // Els tres trets a la mateixa sala: es reconeixen i el joc els presenta
    const a = await R(() => {
      const rb = window.rebot;
      const by = {};
      for (const e of window.vius()) by[e.trait || 'cap'] = (by[e.trait || 'cap'] || 0) + 1;
      const fast = window.vius().find((e) => e.trait === 'rapid');
      const still = window.vius().find((e) => e.type === 'ull');
      return { by, tip: rb.g.tip, ull: still ? still.trait : 'no hi és', more: fast ? fast.maxHp : 0 };
    });
    console.log(JSON.stringify(a));
    must(a.by.rapid >= 1 && a.by.blindat >= 1 && a.by.explosiu >= 1, `hi ha d'haver els tres trets: ${JSON.stringify(a.by)}`);
    must(/campions/.test(a.tip), `falta el consell dels campions: ${a.tip}`);
    must(a.ull !== 'rapid', 'un ull no es mou: no pot ser ràpid');
    await page.waitForTimeout(150);
    await shot('87-campions.jpg');
    // Un cop a un blindat: en rep menys i el joc ho diu
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const ids = window.vius().filter((e) => e.trait === 'blindat').map((e) => e.id);
      const f = window.busca((evs) => evs.find((e) => e.t === 'hit' && e.src === 'hero' && ids.includes(e.id)));
      if (!f) return { found: false };
      const e = s.enemies.find((x) => x.id === f.r.id);
      rb.launch(f.ang, 1);
      rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(20);
      return { found: true, type: e.type, dmg: f.r.dmg, told: !!rb.g.told.blindat, phase: s.phase };
    });
    console.log(JSON.stringify(b));
    must(b.found && b.told, `el cop al blindat no ha anat bé: ${JSON.stringify(b)}`);
    must(b.phase === 'aim' || b.phase === 'clear', `la sala ha de continuar: ${b.phase}`);
    // Un explosiu a punt de morir: esclata, fa mal a qui té al costat i deixa foc
    const c = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      if (s.phase !== 'aim') return { skip: true };
      const boom = window.vius().filter((e) => e.trait === 'explosiu');
      for (const e of boom) e.hp = 1;
      const ids = boom.map((e) => e.id);
      const f = window.busca((evs) => evs.find((e) => e.t === 'kill' && ids.includes(e.id)));
      if (!f) return { found: false, left: boom.length };
      const n0 = rb.log.length;
      rb.launch(f.ang, 1);
      rb.steps(1500, (log) => log.indexOf('burst', n0) >= 0 || (s.phase !== 'flight' && s.phase !== 'enemy'));
      const burst = rb.log.indexOf('burst', n0) >= 0;
      rb.steps(7);
      return { found: true, burst, focs: s.hazards.filter((h) => h.kind === 'foc').length };
    });
    console.log(JSON.stringify(c));
    if (!c.skip) {
      must(c.found && c.burst, `l'explosiu no ha esclatat: ${JSON.stringify(c)}`);
      must(c.focs >= 1, 'l’esclat ha de deixar foc');
      await page.waitForTimeout(120);
      await shot('88-campio-explosiu.jpg');
      const d = await R(() => {
        const rb = window.rebot;
        rb.steps(1500, (log, s) => s.phase !== 'flight' && s.phase !== 'enemy');
        return { phase: rb.g.s.phase, hp: rb.g.s.hero.hp };
      });
      must((d.phase === 'aim' || d.phase === 'clear') && d.hp > 0, `la sala ha de continuar: ${JSON.stringify(d)}`);
    }
  } else if (what === 'rapid') {
    // Una rata ràpida fa dos salts per torn: en un torn s'acosta el doble que una de normal
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const rats = window.vius();
      const before = rats.map((e) => ({ id: e.id, trait: e.trait, x: e.x, y: e.y }));
      window.passa();
      const h = s.hero;
      return {
        all: before.every((b) => b.trait === 'rapid'),
        moved: before.map((b) => {
          const e = s.enemies.find((x) => x.id === b.id);
          return { d: Math.round(Math.hypot(e.x - b.x, e.y - b.y)), near: Math.round(Math.hypot(e.x - h.x, e.y - h.y)) };
        }),
        phase: s.phase,
      };
    });
    console.log(JSON.stringify(a));
    must(a.all, 'totes les rates haurien de ser ràpides');
    // Dos salts de 38, i a la Cripta un quart més llargs: més de 60, tret de les que ja han arribat al costat de l'heroi o han topat amb alguna cosa
    must(a.moved.some((m) => m.d > 60), `cap rata ha fet dos salts: ${JSON.stringify(a.moved)}`);
    must(a.moved.every((m) => m.d <= 96), `cap rata pot fer més de dos salts: ${JSON.stringify(a.moved)}`);
    must(a.phase === 'aim', `la sala ha de continuar: ${a.phase}`);
  } else if (what === 'avisos') {
    // L'envestida del Banyut: fletxes que diuen cap on va i un cor que diu que el cop és fort
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      // El Banyut no envesteix a cada torn: es deixen passar torns fins que ho avisa
      let turns = 0;
      while (turns < 4 && s.phase === 'aim' && !rb.SIM.threats(s).some((z) => z.kind === 'charge')) {
        window.passa();
        turns++;
      }
      const zs = rb.SIM.threats(s);
      return { turns, charge: zs.filter((z) => z.kind === 'charge' && z.shape === 'band').length, strong: zs.filter((z) => z.dmg >= 2).length, champs: window.vius().filter((e) => e.trait).length };
    });
    console.log(JSON.stringify(a));
    must(a.charge >= 1, 'hi ha d’haver una envestida avisada');
    must(a.strong >= 1, 'hi ha d’haver un cop fort avisat');
    must(a.champs === 0, 'a les sales d’elit no hi ha campions');
    await page.waitForTimeout(150);
    await shot('89-avisos.jpg');
  } else {
    throw new Error('captura desconeguda: ' + what);
  }
};
