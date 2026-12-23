// Captures i comprovacions de la quarta zona, la Geoda (fase 14): enemics amb mirall, drusa i el cap, la Mirallera.
//   node tools/play.cjs tools/guions/geoda.cjs "captura=sala&seed=5&zona=4&pas=3" 360 760 2
//   node tools/play.cjs tools/guions/geoda.cjs "captura=mirall&seed=3&zona=4&pas=2&enemics=mirall&n=1" 360 760 2
//   node tools/play.cjs tools/guions/geoda.cjs "captura=reflex&seed=3&zona=4&pas=2&enemics=reflex&n=1" 360 760 2
//   node tools/play.cjs tools/guions/geoda.cjs "captura=cap1&seed=4&zona=4&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/geoda.cjs "captura=cap2&seed=4&zona=4&sala=cap&pas=6&fase=2" 360 760 2
//   node tools/play.cjs tools/guions/geoda.cjs "captura=cap2&seed=4&zona=4&sala=cap&pas=6&fase=2" 360 640 2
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
  // Llança l'heroi de dret contra un enemic des d'on es digui (`side`: 1, de cara al mirall; -1, per darrere) i torna el que ha passat
  const strike = (pick, side) =>
    R(
      ({ pick, side }) => {
        const rb = window.rebot;
        const s = rb.g.s;
        const e = s.enemies.find((x) => (pick === 'cap' ? x.boss : x.type === pick) && x.alive);
        const h = s.hero;
        h.hp = h.maxHp;
        if (side && e.mem.mir != null) {
          // Al costat del mirall que toca, a 40 de distància, sense sortir de la sala
          const a = e.mem.mir + (side > 0 ? 0 : Math.PI);
          h.x = Math.max(12, Math.min(166, e.x + Math.cos(a) * 40));
          h.y = Math.max(12, Math.min(275, e.y + Math.sin(a) * 40));
        }
        const hp = e.hp;
        const from = [e.x, e.y];
        rb.log.length = 0;
        rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 0.55);
        const log = [];
        rb.steps(2400, (l, st) => {
          for (const t of l) if (!log.includes(t)) log.push(t);
          return st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead';
        });
        rb.steps(40);
        return { log, lost: hp - e.hp, moved: Math.hypot(e.x - from[0], e.y - from[1]), open: e.open, kind: e.intent && e.intent.kind, cracks: e.mem.cracks || 0, phase: s.phase };
      },
      { pick, side }
    );
  const boss = () =>
    R(() => {
      const e = window.rebot.g.s.enemies.find((x) => x.boss);
      return e ? { phase: e.phase, kind: e.intent ? e.intent.kind : '', open: e.open, mir: e.mem.mir, cracks: e.mem.cracks || 0, hp: e.hp, max: e.maxHp } : null;
    });
  // Deixa passar un torn sense tocar ningú
  const pass = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = s.hero.maxHp;
      rb.launch(s.hero.x < 89 ? 0 : Math.PI, 0.2);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      rb.steps(40);
      return s.phase;
    });
  const until = async (kind, max = 8) => {
    for (let i = 0; i < max; i++) {
      const b = await boss();
      if (b.kind === kind) return b;
      must((await pass()) === 'aim', `la sala s’ha acabat abans de veure «${kind}»`);
    }
    throw new Error(`el cap no anuncia «${kind}»`);
  };

  if (what === 'sala') {
    const room = await R(() => {
      const s = window.rebot.g.s;
      return { theme: window.rebot.v.theme.name, types: [...new Set(s.enemies.map((e) => e.type))], druses: s.props.filter((p) => p.type === 'drusa').length };
    });
    must(room.theme === 'Geoda', `la sala no és de la Geoda: ${room.theme}`);
    must(room.types.every((t) => ['mirall', 'prisma', 'reflex', 'diapaso'].includes(t)), `hi ha enemics d’una altra zona: ${room.types}`);
    must(room.druses >= 1, 'no hi ha cap drusa');
    await snap('123-geoda.jpg');
  } else if (what === 'mirall') {
    // De cara, el cop rellisca; per darrere, entra sencer
    const front = await strike('mirall', 1);
    must(front.log.includes('glance') && front.lost > 0, `de cara no ha relliscat: ${JSON.stringify(front)}`);
    const back = await strike('mirall', -1);
    must(back.lost > front.lost * 2, `per darrere no entra sencer: ${front.lost} i ${back.lost}`);
    console.log('mirall', front.lost, back.lost);
    await snap('124-mirall.jpg');
  } else if (what === 'reflex') {
    // Lluny de l'eix de la sala, perquè tingui on saltar
    await R(() => {
      const e = window.rebot.g.s.enemies.find((x) => x.type === 'reflex');
      e.x = 44;
      e.y = 110;
    });
    await snap('130-reflex.jpg');
    const a = await strike('reflex', 0);
    must(a.log.includes('leap') && a.moved > 30, `el reflex no ha saltat a l’altra banda: ${JSON.stringify(a)}`);
    console.log('reflex', Math.round(a.moved));
  } else if (what === 'cap1') {
    let b = await boss();
    must(b && b.phase === 1 && b.mir != null, 'el cap no comença emmirallat');
    await until('sing');
    await snap('125-mirallera.jpg');
    // L'envestida que falla la deixa clavada a la paret, sense mirall i atordida
    await until('charge');
    must((await pass()) === 'aim', 'la sala s’ha acabat');
    b = await boss();
    must(b.mir == null && (b.kind === 'open' || b.kind === 'rest'), `després d’envestir no queda clavada: ${JSON.stringify(b)}`);
    await snap('126-mirallera-clavada.jpg');
  } else if (what === 'cap2') {
    let b = await boss();
    must(b && b.phase === 2, 'el cap no comença a la segona fase');
    b = await until('glint');
    must(b.mir != null, 'a la segona fase no porta el mirall alçat');
    await snap('127-mirallera-esberlada.jpg');
    // Sola i al mig de la sala, perquè res no destorbi els llançaments
    await R(() => {
      const s = window.rebot.g.s;
      for (const e of s.enemies) if (!e.boss) e.alive = false;
      const e = s.enemies.find((x) => x.boss);
      e.x = 89;
      e.y = 130;
    });
    // De cara no s'esquerda; per darrere, sí: dos cops en dos llançaments el trenquen
    const front = await strike('cap', 1);
    must(front.log.includes('glance') && !front.log.includes('fissure') && front.cracks === 0, `un cop de cara l’ha esquerdat: ${JSON.stringify(front)}`);
    const one = await strike('cap', -1);
    must(one.log.includes('fissure') && one.cracks === 1, `el primer cop per darrere no l’esquerda: ${JSON.stringify(one)}`);
    await snap('128-mirallera-esquerdada.jpg');
    const two = await strike('cap', -1);
    must(two.log.includes('break') && two.open, `el segon cop per darrere no el trenca: ${JSON.stringify(two)}`);
    await snap('129-mirallera-trencada.jpg');
    b = await boss();
    must(b.open && b.mir == null && b.cracks === 0, `trencat, no queda atordida: ${JSON.stringify(b)}`);
  } else throw new Error(`captura desconeguda: ${what}`);
  console.log('ok');
};
