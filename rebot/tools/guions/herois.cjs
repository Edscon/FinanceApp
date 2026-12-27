// Captures i comprovacions del nivell propi dels herois: targetes, pujar amb granats, el botí al final i habilitat millorada.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/herois.cjs "captura=nivells&espurnes=120&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=granats&seed=12&zona=2&pas=4&reliquies=oli,tall,espurna&granats=11" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=clavada&seed=7&pas=3&sala=hard&nivell=6" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'nivells') {
    // Cada heroi té el seu nivell: es veu a la targeta, amb la barra i el que ve
    await R(() => {
      const rb = window.rebot;
      Object.assign(rb.save.lvl, { fanaler: 5, guilla: 2, roc: 10 });
      rb.save.granats = 9;
      rb.camp();
    });
    await page.waitForTimeout(700);
    await page.tap('.pestanya >> nth=0');
    await page.waitForTimeout(700);
    const a = await R(() => [...document.querySelectorAll('.carta.heroi')].map((c) => ({
      nom: c.querySelector('.nom').textContent,
      nivell: (c.querySelector('.nivell b') || {}).textContent,
      barra: !!c.querySelector('.nivell .barra'),
      seguent: (c.querySelector('.seguent') || {}).textContent,
      habilitat: c.querySelector('.habilitat b').textContent,
      atac: c.querySelector('.dades').textContent,
      // El retrat il·lustrat: quants punts no són foscos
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
    must(by.Fanaler.nivell === 'Nivell 5' && by.Fanaler.habilitat === 'Clavada II' && by.Fanaler.atac.includes('Atac 12') && by.Fanaler.seguent === 'Nivell 6: Clavada III', `Fanaler: ${JSON.stringify(by.Fanaler)}`);
    must(by.Guilla.nivell === 'Nivell 2' && by.Guilla.barra && by.Guilla.atac.includes('Atac 12'), `Guilla: ${JSON.stringify(by.Guilla)}`);
    must(by.Arna.nivell === 'Nivell 1' && by.Arna.habilitat === 'Aleteig', `Arna: ${JSON.stringify(by.Arna)}`);
    must(by.Roc.nivell === 'Nivell 10' && !by.Roc.barra && !by.Roc.seguent && by.Roc.habilitat === 'Terratrèmol IV', `Roc: ${JSON.stringify(by.Roc)}`);
    must(a.every((x) => x.retrat >= 5), `hi ha algun retrat buit: ${JSON.stringify(a.map((x) => [x.nom, x.retrat]))}`);
    await shot('58-herois-nivells.jpg');
  } else if (what === 'granats') {
    // En acabar una partida es recullen granats i cofres, i a l'inici l'heroi puja pagant-ne
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(30);
      rb.run.granats = 2;
      rb.g.s.hero.hp = 1;
      let n = 0;
      while (rb.g.s.phase !== 'dead' && n++ < 40) {
        rb.launch(Math.PI / 2, 0.2);
        rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'dead');
      }
      rb.steps(200);
      rb.manual(false);
    });
    await page.waitForTimeout(3000);
    const a = await R(() => ({ deixats: window.rebot.run.granats, granats: window.rebot.save.granats, cofres: window.rebot.save.cofres, linia: document.querySelector('.final .granats b').textContent, dibuixos: document.querySelectorAll('.final .cofres canvas').length, nivell: window.rebot.META.heroLevel(window.rebot.save, 'fanaler').level }));
    console.log(JSON.stringify(a));
    // Zona 2: un cap vençut (4 granats i un cofre de fusta) i els que hagin deixat els enemics d'elit
    must(a.granats === 11 + 4 + a.deixats && a.linia === `+${4 + a.deixats}` && a.cofres.fusta === 1 && a.dibuixos === 1, `el botí no lliga: ${JSON.stringify(a)}`);
    must(a.nivell === 1, 'jugar no ha de pujar el nivell');
    await shot('59-final-granats.jpg');
    await page.click('.final .boto:not(.fluix)');
    await page.waitForSelector('.placa', { timeout: 5000 });
    await page.waitForTimeout(800);
    const granats = a.granats;
    await page.click('.boto.puja');
    await page.waitForTimeout(500);
    const b = await R(() => ({ granats: window.rebot.save.granats, gema: document.querySelector('.gema').textContent, guany: document.querySelector('.camp .guany').textContent, xip: document.querySelector('.xip.granats b').textContent }));
    must(b.granats === granats - 5 && b.gema === '2' && b.guany === 'Nivell 2: +1 d’atac' && b.xip === String(b.granats), `no ha pujat de nivell: ${JSON.stringify(b)}`);
    // Sense prou granats no es puja
    await R(() => { window.rebot.save.granats = 0; window.rebot.camp(); });
    await page.waitForTimeout(600);
    await page.click('.boto.puja');
    await page.waitForTimeout(300);
    must((await page.locator('.gema').textContent()) === '2', 'ha pujat sense granats');
  } else if (what === 'clavada') {
    // Fanaler de nivell 6: la clavada colpeja al voltant
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const rank = s.hero.rank;
      const atk = s.hero.atk;
      // Llança cap a l'enemic més proper i es clava just abans de tocar-lo
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => Math.hypot(p.x - s.hero.x, p.y - s.hero.y) - Math.hypot(q.x - s.hero.x, q.y - s.hero.y))[0];
      const hp = e.hp;
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      rb.steps(600, () => Math.hypot(e.x - s.hero.x, e.y - s.hero.y) < e.r + s.hero.r + 12 || s.phase !== 'flight');
      const ok = rb.skill(0, 0);
      rb.steps(4);
      return { rank, atk, ok, hurt: hp - e.hp, burst: rb.log.includes('burst'), hits: rb.log.filter((t) => t === 'hit').length };
    });
    console.log(JSON.stringify(a));
    must(a.rank === 2 && a.atk === 12, `el nivell no ha entrat a la sala: ${JSON.stringify(a)}`);
    must(a.ok && a.burst && a.hurt >= 5, `la clavada no ha colpejat: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('60-clavada.jpg');
  } else throw new Error('captura desconeguda: ' + what);
};
