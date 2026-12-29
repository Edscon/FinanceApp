// La masmorra dels safirs: la targeta amb les entrades, la fitxa, la sala a les fosques, un fanal, el final amb el botó i el que s'ha guanyat a l'inici.
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=entra&dia=20000&herois=tots&heroi=escuder&nits=3&espelmes=3&entrades=1&safirs=300" 360 760 2
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=entra&dia=20000&herois=tots&heroi=roc&nits=3&espelmes=3&idioma=es" 360 600 2
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=entra&dia=20000&herois=tots&heroi=roc&nits=3&espelmes=12&entrades=2&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=pobre&dia=20000&nits=3&espelmes=0&entrades=0&rec=71" 360 760 2
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=fanals&mode=eixam&nit=masmorra&seed=4&herois=tots&heroi=escuder&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/masmorra.cjs "captura=cau&mode=eixam&nit=masmorra&seed=8&herois=tots&heroi=fanaler&fet=no&idioma=es" 360 760 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const petit = page.viewportSize().height < 700;
  const snap = (nom) => (petit ? null : shot(`${nom}${idioma ? `-${idioma}` : ''}.jpg`));
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(900);
  // Res fora de la pantalla ni cap text tallat
  const be = async (on, sel) => {
    const dolents = await R((sel) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}, ${Math.round(r.bottom)}`);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && getComputedStyle(e).display !== 'inline') L.push(`${e.className || e.tagName}: no hi cap (${e.scrollWidth} de ${e.clientWidth})`);
      }
      return L;
    }, sel);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  const safirsDalt = () => R(() => +document.querySelector('.caixa.de-safirs b').textContent.replace(/\D/g, ''));

  // El final: el total, el botó de la meitat més un sol cop, i a l'inici, el que s'ha guanyat
  const final = async (titol) => {
    await page.waitForSelector('.final .boto', { timeout: 8000 });
    await page.waitForTimeout(900);
    const got = await R(() => ({ s: window.rebot.EIXAM.estat() ? window.rebot.EIXAM.estat().s.sala.safirs : null, titol: document.querySelector('.final .titol').textContent, val: +document.querySelector('.final .caixa.de-safirs b').textContent.replace(/\D/g, ''), save: window.rebot.save.safirs, rec: window.rebot.save.sala.rec }));
    must(got.titol === titol && got.val === got.rec && got.val > 0, `el final: ${JSON.stringify(got)}`);
    await be('el final', '.final .titol, .final .caixa, .final .boto');
    await snap('masmorra-final');
    await page.click('.final .boto.mes');
    await page.waitForTimeout(1500);
    const mes = await R(() => ({ save: window.rebot.save.safirs, val: +document.querySelector('.final .caixa.de-safirs b').textContent.replace(/\D/g, '') }));
    const n = Math.ceil(got.val / 2);
    must(mes.save === got.save + n && mes.val === got.val + n, `la meitat més: ${JSON.stringify([got, mes])}`);
    await page.click('.final .boto.inici');
    await page.waitForSelector('.camp.on', { timeout: 15000 });
    await page.waitForTimeout(1200);
    must((await page.locator('.vel.on').count()) === 1, 'a l’inici no surt el que s’ha guanyat');
    await snap('masmorra-guanyat');
    await R(() => window.rebotBack());
    await page.waitForTimeout(600);
    await page.waitForTimeout(1200);
    must((await safirsDalt()) === mes.save, `el comptador de safirs de dalt: ${await safirsDalt()} i ${mes.save}`);
  };

  if (what === 'entra' || what === 'pobre') {
    const abans = await R(() => ({ e: window.rebot.save.espelmes, n: window.rebot.save.sala.n }));
    await be('l’inici', '.flanc, .boto.baixa');
    await page.click('.flanc.masmorres');
    await page.waitForSelector('.carta-mapa.masmorra', { timeout: 5000 });
    await page.waitForTimeout(700);
    await be('la targeta', '.carta-mapa.masmorra, .carta-mapa.masmorra *:not(img):not(canvas):not(svg):not(path)');
    await snap(what === 'pobre' ? 'masmorra-pobre' : 'masmorra-targeta');
    if (what === 'pobre') {
      // Sense espelmes no s'hi entra: diu d'on surten i porta a la botiga
      await page.click('[data-va=entra-masmorra]');
      await page.waitForSelector('.info-mapa .fonts li', { timeout: 4000 });
      await page.waitForTimeout(500);
      await be('sense espelmes', '.info-mapa p, .info-mapa li, .info-mapa .boto');
      await snap('masmorra-sense');
      await page.click('.info-mapa .va-botiga');
      await page.waitForTimeout(900);
      const v = await R(() => { const e = document.getElementById('espelmes') || document.querySelector('[data-id=espelmes]'); return e ? Math.round(e.getBoundingClientRect().top) : null; });
      must(v !== null && v < page.viewportSize().height, `la botiga no ensenya les espelmes: ${v}`);
      return;
    }
    await page.click('.carta-mapa.masmorra .quadret.info');
    await page.waitForSelector('.info-mapa .fila-m', { timeout: 4000 });
    await page.waitForTimeout(500);
    await be('la fitxa', '.info-mapa .fila-m, .info-mapa p, .info-mapa li');
    await snap('masmorra-info');
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await page.click('[data-va=entra-masmorra]');
    await page.waitForFunction(() => window.rebot.EIXAM.estat() && window.rebot.EIXAM.estat().s.sala, null, { timeout: 15000 });
    await page.waitForTimeout(1200);
    const ara = await R(() => ({ e: window.rebot.save.espelmes, n: window.rebot.save.sala.n, sala: window.rebot.EIXAM.estat().s.nit }));
    must(ara.n === abans.n + 1 && abans.e - ara.e === (abans.n >= 2 ? 2 : 1) && ara.sala === 'masmorra', `l’entrada: ${JSON.stringify([abans, ara])}`);
    await snap('masmorra-comenca');
    return;
  }

  // Dins de la sala. L'heroi va d'un fanal a l'altre
  await page.waitForFunction(() => window.rebot.EIXAM.estat() && window.rebot.EIXAM.estat().s.sala, null, { timeout: 15000 });
  await R(() => {
    const e = window.rebot.EIXAM.estat();
    window.rebot.manual(true);
    e.s.need = 1e9; // cap pujada pel mig
    e.pilot = (s) => {
      const h = s.hero;
      if (!window.queCaigui) h.hp = h.maxHp;
      const f = s.sala.F.filter((x) => !x.ple).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0];
      const [dx, dy] = [f.x + 26 - h.x, f.y + 10 - h.y];
      const d = Math.hypot(dx, dy);
      return d < 3 ? { x: 0, y: 0 } : { x: dx / d, y: dy / d };
    };
  });
  // Fa anar el joc fins que passi una cosa, a trossos, perquè la pàgina respiri
  const fins = async (que, segons) => {
    for (let k = 0; k < segons; k++) {
      const r = await R((que) => {
        const s = window.rebot.EIXAM.estat().s;
        const ja = { compta: () => s.sala.F.some((f) => f.prop && f.t > 0.35 && f.t < 0.6), ences: () => s.sala.fanals >= 1, fi: () => s.phase !== 'joc' }[que];
        for (let i = 0; i < 60; i++) {
          if (ja()) return true;
          window.rebot.steps(1);
        }
        return ja();
      }, que);
      if (r) return;
    }
    must(false, `en ${segons} segons no ha passat: ${que}`);
  };
  if (what === 'fanals') {
    await fins('compta', 40);
    await page.waitForTimeout(150);
    await snap('masmorra-compta');
    await fins('ences', 15);
    await R(() => window.rebot.steps(10));
    await page.waitForTimeout(150);
    await snap('masmorra-ences');
    // S'acaba el temps
    await R(() => { const s = window.rebot.EIXAM.estat().s; s.tm = 177; });
    await fins('fi', 10);
    await R(() => window.rebot.manual(false));
    await final('Temps esgotat');
    return;
  }
  if (what === 'cau') {
    await fins('ences', 60);
    await R(() => window.rebot.steps(90));
    await R(() => { window.queCaigui = true; const s = window.rebot.EIXAM.estat().s; s.hero.hp = 1; s.hero.inv = 0; for (const e of s.foes.slice(0, 6)) [e.x, e.y] = [s.hero.x + 4, s.hero.y]; });
    await fins('fi', 60);
    await R(() => window.rebot.manual(false));
    must(!(await page.locator('.reviu').count()), 'a la masmorra no es torna a la vida');
    await final({ es: 'Has caído', en: 'You fell', ko: '쓰러졌습니다' }[new URL(page.url()).searchParams.get('idioma')] || 'Has caigut');
    return;
  }
  throw new Error('captura desconeguda: ' + what);
};
