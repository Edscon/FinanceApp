// Captures i comprovacions de l'Escuder (salta de l'armadura i la deixa plantada) i el Carter (la carta que va i torna).
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/escuder-carter.cjs "captura=salt&heroi=escuder&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/escuder-carter.cjs "captura=armadura&heroi=escuder&mestria=feta&variant=1&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/escuder-carter.cjs "captura=carta&heroi=carter&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/escuder-carter.cjs "captura=urgent&heroi=carter&mestria=feta&variant=1&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/escuder-carter.cjs "captura=targetes&herois=tots&heroi=escuder" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Llança cap a l'enemic més proper i, quan hi és a prop, fa servir l'habilitat cap a `cap`
  const toca = (marge, cap) =>
    R(
      ([m, to]) => {
        const rb = window.rebot;
        rb.manual(true);
        rb.steps(40);
        const s = rb.g.s;
        const h = s.hero;
        const dist = (o) => Math.hypot(o.x - h.x, o.y - h.y);
        const list = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q));
        const e = list[0];
        rb.launch(Math.atan2(e.y - h.y, e.x - h.x) + 0.35, 1);
        rb.steps(600, () => dist(e) < e.r + h.r + m || s.phase !== 'flight');
        const n = rb.log.length;
        const hp = s.enemies.reduce((k, o) => k + o.hp, 0);
        const p = to === 'enemic' ? list[1] : { x: 89, y: 240 };
        const ok = rb.skill(p.x, p.y);
        return { ok, n, hp, x: h.x, y: h.y, fase: s.phase };
      },
      [marge, cap]
    );

  if (what === 'salt') {
    const a = await toca(22, 'avall');
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(11);
      const p = s.props.find((o) => o.id === s.suit);
      return { bare: !!s.hero.bare, r: s.hero.r, armadura: p && { x: p.x, y: p.y, hp: p.hp, viva: p.alive } };
    });
    console.log(JSON.stringify([a, b]));
    must(a.ok && b.bare && b.armadura && b.armadura.viva && b.armadura.hp >= 2 && Math.hypot(b.armadura.x - a.x, b.armadura.y - a.y) < 1, `no ha deixat l’armadura on era: ${JSON.stringify([a, b])}`);
    await page.waitForTimeout(120);
    await shot('243-escuder-salt.jpg');
    // Els enemics se'n van cap a l'armadura; quan torna a tocar-li, passa per sobre i se la posa
    const c = await R((n) => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(3000, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      return { fase: s.phase, cops: rb.log.slice(n).filter((t) => t === 'clank').length, mal: rb.log.slice(n).filter((t) => t === 'hurt').length, plantada: !!s.suit };
    }, a.n);
    console.log(JSON.stringify(c));
    must(c.fase === 'aim', `el torn no s’ha acabat: ${JSON.stringify(c)}`);
    await page.waitForTimeout(200);
    await shot('244-escuder-armadura.jpg');
    if (c.plantada) {
      const d = await R(() => {
        const rb = window.rebot;
        const s = rb.g.s;
        const p = s.props.find((o) => o.id === s.suit);
        const n = rb.log.length;
        rb.launch(Math.atan2(p.y - s.hero.y, p.x - s.hero.x), 1);
        rb.steps(900, () => !s.suit || s.phase !== 'flight');
        return { posada: !s.hero.bare, wear: rb.log.slice(n).includes('wear'), suit: s.suit || 0 };
      });
      console.log(JSON.stringify(d));
      must(d.posada && d.wear && !d.suit, `no ha recuperat l’armadura en passar-hi: ${JSON.stringify(d)}`);
    }
  } else if (what === 'armadura') {
    // Variant: l'armadura camina sola cap a l'enemic més proper i el colpeja
    const a = await toca(62, 'avall');
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const p = s.props.find((o) => o.id === s.suit);
      const x = p.x;
      const y = p.y;
      const n = rb.log.length;
      rb.steps(3000, (log) => log.slice(n).includes('march') || s.phase === 'aim');
      rb.steps(4);
      return { alt: s.hero.alt, camina: rb.log.slice(n).includes('march'), lluny: Math.hypot(p.x - x, p.y - y) };
    });
    console.log(JSON.stringify([a, b]));
    must(a.ok && b.alt && b.camina && b.lluny > 1, `l’armadura no ha caminat: ${JSON.stringify([a, b])}`);
    await page.waitForTimeout(120);
    await shot('245-armadura-encantada.jpg');
  } else if (what === 'carta') {
    const a = await toca(46, 'enemic');
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(5);
      return { cartes: (s.shot.mail || []).length, hp: s.enemies.reduce((k, o) => k + o.hp, 0) };
    });
    console.log(JSON.stringify([a, b]));
    must(a.ok && b.cartes === 1, `la carta no ha sortit: ${JSON.stringify([a, b])}`);
    await page.waitForTimeout(120);
    await shot('246-carter-carta.jpg');
    const c = await R((n) => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(3000, (log) => log.slice(n).includes('recall') || s.phase === 'aim');
      const torna = rb.log.slice(n).includes('recall');
      rb.steps(12);
      return { torna, hp: s.enemies.reduce((k, o) => k + o.hp, 0) };
    }, a.n);
    console.log(JSON.stringify(c));
    must(c.torna && c.hp < a.hp, `la carta no ha tornat: ${JSON.stringify(c)}`);
    await page.waitForTimeout(120);
    await shot('247-carter-torna.jpg');
    const d = await R((n) => {
      const rb = window.rebot;
      rb.steps(3000, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
      return { posted: rb.log.slice(n).includes('posted'), fase: rb.g.s.phase };
    }, a.n);
    console.log(JSON.stringify(d));
    must(d.posted && d.fase !== 'flight', `la carta no ha arribat a les seves mans: ${JSON.stringify(d)}`);
  } else if (what === 'urgent') {
    const a = await toca(46, 'enemic');
    const b = await R((n) => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(30);
      const vola = (s.shot.mail || []).length;
      rb.steps(3000, () => s.phase !== 'flight');
      return { alt: s.hero.alt, vola, torna: rb.log.slice(n).includes('recall'), hp: s.enemies.reduce((k, o) => k + o.hp, 0) };
    }, a.n);
    console.log(JSON.stringify([a, b]));
    must(a.ok && b.alt && b.vola === 1 && b.hp < a.hp, `el correu urgent no ha rebotat: ${JSON.stringify([a, b])}`);
  } else if (what === 'targetes') {
    // Amb tots els herois oberts: cinc companys al fons i vuit targetes, cadascuna amb el seu retrat
    const camp = await R(() => ({ amics: window.rebot.save.heroes.filter((id) => id !== window.rebot.save.hero), heroi: window.rebot.g.s.hero.type, total: window.rebot.META.HERO_IDS.length }));
    console.log(JSON.stringify(camp));
    must(camp.total === 8 && camp.amics.length === 7 && camp.heroi === 'escuder', `inici incorrecte: ${JSON.stringify(camp)}`);
    await shot('248-inici-escuder.jpg');
    await page.tap('.pestanya >> nth=0');
    await page.waitForTimeout(700);
    const a = await R(() =>
      [...document.querySelectorAll('.carta.heroi')].map((c) => ({
        nom: c.querySelector('.nom').textContent,
        habilitat: c.querySelector('.habilitat b').textContent,
        retrat: (() => {
          const cv = c.querySelector('.retrat .pintura');
          if (!cv || !cv.width) return 0;
          const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
          let n = 0;
          for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 240) n++;
          return Math.round((n / (d.length / 16)) * 100);
        })(),
      }))
    );
    console.log(JSON.stringify(a));
    const by = Object.fromEntries(a.map((x) => [x.nom, x]));
    must(a.length === 8 && by.Escuder && by.Escuder.habilitat === 'Salt' && by.Carter && by.Carter.habilitat === 'Carta', `falten herois: ${JSON.stringify(a)}`);
    must(a.every((x) => x.retrat >= 5), `hi ha algun retrat buit: ${JSON.stringify(a.map((x) => [x.nom, x.retrat]))}`);
    await R(() => document.querySelector('.carta.heroi:last-child').scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(300);
    await shot('249-targetes-noves.jpg');
  } else throw new Error('captura desconeguda: ' + what);
};
