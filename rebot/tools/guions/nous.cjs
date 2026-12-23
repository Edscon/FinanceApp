// Captures i comprovacions dels dos herois nous: el Cremallot (flames que esclaten) i el Pescallunes (estrebada).
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/nous.cjs "captura=metxa&heroi=cremallot&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=estrebada&heroi=pescallunes&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=sis&herois=tots&heroi=cremallot" 360 760 2
//   node tools/play.cjs tools/guions/nous.cjs "captura=compra&espurnes=400" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'metxa') {
    // El Cremallot deixa una flama a tocar d'un enemic i continua; la flama esclata quan ell s'atura
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const dist = (o) => Math.hypot(o.x - s.hero.x, o.y - s.hero.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      const hp = s.enemies.reduce((n, o) => n + o.hp, 0);
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      rb.steps(600, () => dist(e) < e.r + s.hero.r + 12 || s.phase !== 'flight');
      const ok = rb.skill(0, 0);
      const flames = (s.shot.flames || []).length;
      const again = rb.skill(0, 0);
      rb.steps(16);
      return { type: s.hero.type, ok, again, flames, hp, n: rb.log.length };
    });
    console.log(JSON.stringify(a));
    must(a.type === 'cremallot' && a.ok && !a.again && a.flames === 1, `la flama no s’ha deixat bé: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('68-cremallot-metxa.jpg');
    const b = await R((n) => {
      const rb = window.rebot;
      const s = rb.g.s;
      rb.steps(2400, (log) => log.slice(n).includes('burst'));
      rb.steps(7);
      return { burst: rb.log.slice(n).includes('burst'), hp: s.enemies.reduce((k, o) => k + o.hp, 0), left: (s.shot.flames || []).length };
    }, a.n);
    console.log(JSON.stringify(b));
    must(b.burst && b.left === 0 && b.hp < a.hp, `la flama no ha esclatat: ${JSON.stringify(b)}`);
    await page.waitForTimeout(120);
    await shot('69-cremallot-esclat.jpg');
  } else if (what === 'estrebada') {
    // El Pescallunes estira cap a ell els enemics del voltant
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const h = s.hero;
      const dist = (o) => Math.hypot(o.x - h.x, o.y - h.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 1);
      rb.steps(600, () => dist(e) < 34 || s.phase !== 'flight');
      const before = s.enemies.filter((o) => o.alive).map((o) => ({ id: o.id, d: dist(o) }));
      const speed = Math.hypot(h.vx, h.vy);
      const ok = rb.skill(0, 0);
      // Enemics que ara es mouen cap a l'heroi
      const pulled = s.enemies.filter((o) => o.alive && (h.x - o.x) * o.vx + (h.y - o.y) * o.vy > 1).length;
      const kept = Math.hypot(h.vx, h.vy) >= speed - 0.001;
      rb.steps(7);
      return { type: h.type, ok, pulled, kept, near: before.filter((o) => o.d < 60).length };
    });
    console.log(JSON.stringify(a));
    must(a.type === 'pescallunes' && a.ok && a.pulled >= 1 && a.kept, `l’estrebada no ha estirat ningú: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('70-pescallunes-estrebada.jpg');
  } else if (what === 'sis') {
    // Amb tots els herois oberts: cinc companys al campament i sis targetes, cadascuna amb el seu retrat
    const camp = await R(() => ({ amics: window.rebot.g.s.props.filter((p) => p.type.startsWith('amic_')).map((p) => p.type), heroi: window.rebot.g.s.hero.type, total: window.rebot.META.HERO_IDS.length }));
    console.log(JSON.stringify(camp));
    must(camp.total === 6 && camp.amics.length === 5 && camp.heroi === 'cremallot' && camp.amics.includes('amic_pescallunes'), `campament incorrecte: ${JSON.stringify(camp)}`);
    await shot('72-campament-sis.jpg');
    await page.tap('.pestanya >> nth=0');
    await page.waitForTimeout(700);
    const a = await R(() => [...document.querySelectorAll('.carta.heroi')].map((c) => ({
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
    })));
    console.log(JSON.stringify(a));
    const by = Object.fromEntries(a.map((x) => [x.nom, x]));
    must(a.length === 6 && by.Cremallot && by.Cremallot.habilitat === 'Metxa' && by.Pescallunes && by.Pescallunes.habilitat === 'Estrebada', `falten herois: ${JSON.stringify(a)}`);
    must(a.every((x) => x.retrat >= 5), `hi ha algun retrat buit: ${JSON.stringify(a.map((x) => [x.nom, x.retrat]))}`);
    await R(() => document.querySelector('.carta.heroi:last-child').scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(300);
    await shot('71-herois-nous.jpg');
  } else if (what === 'compra') {
    // Amb 400 espurnes es pot comprar el Cremallot (350) però no el Pescallunes (450)
    await page.tap('.pestanya >> nth=0');
    await page.waitForTimeout(600);
    const card = (nom) => `.carta.heroi:has(.nom:text-is("${nom}"))`;
    await page.locator(card('Pescallunes')).scrollIntoViewIfNeeded();
    await page.tap(card('Pescallunes'));
    await page.waitForTimeout(400);
    let s = await R(() => ({ heroes: window.rebot.save.heroes.slice(), sparks: window.rebot.save.sparks }));
    must(!s.heroes.includes('pescallunes') && s.sparks === 400, `no s’hauria d’haver pogut comprar: ${JSON.stringify(s)}`);
    await page.locator(card('Cremallot')).scrollIntoViewIfNeeded();
    await page.tap(card('Cremallot'));
    await page.waitForTimeout(700);
    s = await R(() => ({ heroes: window.rebot.save.heroes.slice(), sparks: window.rebot.save.sparks, hero: window.rebot.save.hero, room: window.rebot.g.s.hero.type }));
    console.log(JSON.stringify(s));
    must(s.heroes.includes('cremallot') && s.hero === 'cremallot' && s.room === 'cremallot' && s.sparks === 50, `compra incorrecta: ${JSON.stringify(s)}`);
  } else throw new Error('captura desconeguda: ' + what);
};
