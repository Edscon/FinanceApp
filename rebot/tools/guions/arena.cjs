// L'Arena: el rànquing amb el podi, els premis, la tria d'un heroi, una peça i una habilitat, el clos, el final amb el lloc, i el premi de la setmana.
//   node tools/play.cjs tools/guions/arena.cjs "captura=rang&dia=20000&herois=tots&nits=3&arena=412,escuder,1" 360 760 2
//   node tools/play.cjs tools/guions/arena.cjs "captura=rang&dia=20001&nits=3&idioma=es" 360 600 2
//   node tools/play.cjs tools/guions/arena.cjs "captura=rang&dia=20002&nits=3&idioma=en&text=2&arena=95,roc,3" 320 640 1
//   node tools/play.cjs tools/guions/arena.cjs "captura=premi&dia=20000&nits=3&premi=3" 360 760 2
//   node tools/play.cjs tools/guions/arena.cjs "captura=clos&mode=eixam&nit=arena&dia=20000&nits=3&herois=tots&fet=no&arena=300,escuder,1" 360 760 2
//   node tools/play.cjs tools/guions/arena.cjs "captura=clos&mode=eixam&nit=arena&dia=20005&nits=3&tria=2,1,1&fet=no&idioma=en" 360 760 1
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
  const be = async (on, sel, { avall = false } = {}) => {
    const dolents = await R(([sel, avall]) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5 || (!avall && r.bottom > innerHeight + 0.5)) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}, ${Math.round(r.bottom)}`);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && getComputedStyle(e).display !== 'inline') L.push(`${e.className || e.tagName} «${e.textContent.slice(0, 24)}»: no hi cap (${e.scrollWidth} de ${e.clientWidth})`);
      }
      return L;
    }, [sel, avall]);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  const segons = (t) => t.split(':').reduce((a, b) => a * 60 + +b, 0);

  if (what === 'premi') {
    // La setmana passada ja s'ha acabat: en obrir l'Arena surt el premi, i es cobra un sol cop
    const abans = await R(() => ({ s: window.rebot.save.safirs, g: window.rebot.save.granats, e: window.rebot.save.espelmes }));
    must((await page.locator('.flanc.arena.pendent').count()) === 1, 'el botó no avisa que hi ha premi');
    await page.click('.flanc.arena');
    await page.waitForSelector('.vel.on .aconseguits .cosa', { timeout: 6000 });
    await page.waitForTimeout(700);
    await snap('arena-premi');
    const ara = await R(() => ({ s: window.rebot.save.safirs, g: window.rebot.save.granats, e: window.rebot.save.espelmes, p: window.rebot.save.arena.premi, n: document.querySelectorAll('.aconseguits .cosa').length }));
    must(ara.s - abans.s === 150 && ara.g - abans.g === 250 && ara.e - abans.e === 1 && !ara.p && ara.n === 3, `el premi: ${JSON.stringify([abans, ara])}`);
    await page.click('.aconseguits .boto');
    await page.waitForSelector('.finestra.de-rang', { timeout: 4000 });
    return;
  }

  // El final: el temps, el lloc i el que falta per al següent. Retorna el que hi diu
  const final = async () => {
    await page.waitForSelector('.final .boto.inici', { timeout: 8000 });
    await page.waitForTimeout(900);
    await be('el final', '.final .titol, .final .rang-fi, .final .rang-fi .desc, .final .boto, .final .xips-premi', { avall: true });
    return R(() => ({ gran: document.querySelector('.final .gran, .final .xifra-gran, .final b').textContent, lloc: +document.querySelector('.final .fila-rang .lloc b').textContent, arena: { ...window.rebot.save.arena }, altre: !!document.querySelector('.final .boto.altre') }));
  };
  // Fa que caigui
  const cau = async () => {
    await R(() => {
      window.rebot.manual(true);
      const s = window.rebot.EIXAM.estat().s;
      s.need = 1e9;
      window.rebot.EIXAM.estat().pilot = () => ({ x: 0, y: 0 });
      s.hero.hp = 1;
    });
    for (let k = 0; k < 90; k++) {
      const fet = await R(() => {
        const s = window.rebot.EIXAM.estat().s;
        s.hero.hp = Math.min(s.hero.hp, 1);
        for (const e of s.foes.slice(0, 6)) [e.x, e.y, e.hp] = [s.hero.x + 4, s.hero.y, 1e6]; // que l'heroi no els mati abans
        window.rebot.steps(60, null, true);
        return s.phase !== 'joc';
      });
      if (fet) break;
    }
    await R(() => window.rebot.manual(false));
    must(!(await page.locator('.reviu').count()), 'a l’Arena no es torna a la vida');
  };

  if (what === 'rang') {
    const abans = await R(() => ({ ...window.rebot.save.arena }));
    await be('l’inici', '.flanc, .boto.baixa');
    await page.click('.flanc.arena');
    await page.waitForSelector('.finestra.de-rang .fila-lloc', { timeout: 5000 });
    await page.waitForTimeout(900);
    await be('el rànquing', '.finestra.de-rang, .cap-rang *:not(svg):not(path), .al-podi span, .fila-meva, .fila-meva *:not(canvas), .peu-arena, .peu-arena *:not(svg):not(path)');
    const taula = await R(() => ({ podi: [...document.querySelectorAll('.al-podi span')].map((e) => e.textContent), L: [...document.querySelectorAll('.de-llocs .fila-lloc')].map((e) => [+e.querySelector('.segell b').textContent, e.querySelector('.t').textContent, e.classList.contains('jo')]), meva: document.querySelector('.fila-meva').textContent, cau: document.querySelector('.podi-arena img').naturalWidth }));
    must(taula.podi.length === 3 && taula.cau > 0 && taula.L[0][0] === 4 && taula.L.length === (abans.t ? 97 : 96), `la taula: ${JSON.stringify([taula.podi, taula.L.length, taula.L[0]])}`);
    const T = [...taula.podi, ...taula.L.map((f) => f[1])].map(segons);
    must(T.every((t, i) => !i || t <= T[i - 1]), 'la taula no va de més a menys');
    must(!!abans.t === taula.L.some((f) => f[2]), 'la fila pròpia');
    await snap('arena-ranquing');
    await page.click('.de-premis');
    await page.waitForSelector('.premis-arena .fila-premi', { timeout: 4000 });
    await page.waitForTimeout(400);
    await be('els premis', '.premis-arena .fila-premi, .premis-arena .xips-premi, .premis-arena .on');
    await snap('arena-premis');
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    const go = page.locator('[data-va=entra-arena]');
    if (abans.n >= 3) {
      must(await go.isDisabled(), 'sense entrades no s’hi pot entrar');
      return;
    }
    await go.click();
    await page.waitForSelector('.finestra.de-entrada .opcio-a', { timeout: 4000 });
    await page.waitForTimeout(700);
    must((await page.locator('.opcio-a').count()) === 9 && (await page.locator('.opcio-a.triat').count()) === 3, 'tres de cada, i un de triat');
    await be('la tria', '.finestra.de-entrada .opcio-a, .opcio-a .nom, .que-fa, .que-fa p, .comenca');
    await snap('arena-tria');
    // Cada una diu què fa
    for (const sel of ['.de-herois .opcio-a:nth-child(2)', '.de-peces .opcio-a:nth-child(3)', '.de-habilitats .opcio-a:nth-child(2)']) {
      await page.click(sel);
      await page.waitForTimeout(150);
      must((await page.locator(`${sel}.triat`).count()) === 1, `no s’ha triat: ${sel}`);
      const r = await R(() => { const e = document.querySelector('.que-fa'); return { nom: e.querySelector('h4').textContent, text: e.textContent.length, sobra: e.scrollHeight - e.clientHeight }; });
      must(r.nom && r.text > 20 && r.sobra <= 1, `el que fa: ${JSON.stringify(r)}`);
    }
    await page.click('[data-va=comenca-arena]');
    await page.waitForFunction(() => window.rebot.EIXAM.estat() && window.rebot.EIXAM.estat().s.sorra, null, { timeout: 15000 });
    await page.waitForTimeout(1500);
    const ara = await R(() => { const s = window.rebot.EIXAM.estat().s; return { a: { ...window.rebot.save.arena }, nit: s.nit, art: s.slots.map((x) => x.ids[0]), heroi: s.hero.type }; });
    must(ara.a.n === abans.n + 1 && ara.nit === 'arena' && ara.art.length === 2, `l’entrada: ${JSON.stringify([abans, ara])}`);
    await snap('arena-comenca');
    await cau();
    const fi = await final();
    must(fi.altre === (fi.arena.n < 3), `el segon botó: ${JSON.stringify(fi)}`);
    if (fi.altre) {
      // «Torna-hi» porta de dret a la tria
      await page.click('.final .boto.altre');
      await page.waitForSelector('.finestra.de-entrada', { timeout: 15000 });
    } else {
      await page.click('.final .boto.inici');
      await page.waitForSelector('.finestra.de-rang', { timeout: 15000 });
    }
    return;
  }

  // Dins del clos. L'heroi fa voltes i no cau fins que se li diu
  await page.waitForFunction(() => window.rebot.EIXAM.estat() && window.rebot.EIXAM.estat().s.sorra, null, { timeout: 15000 });
  await R(() => {
    const e = window.rebot.EIXAM.estat();
    window.rebot.manual(true);
    e.s.need = 1e9; // cap pujada pel mig
    e.pilot = (s) => {
      const h = s.hero;
      h.hp = h.maxHp;
      s.cofres.length = 0; // la ruleta ho aturaria tot
      const an = s.t * 0.45;
      const [dx, dy] = [Math.cos(an) * 90 - h.x, Math.sin(an) * 90 - 120 - h.y];
      const d = Math.hypot(dx, dy) || 1;
      return { x: dx / d, y: dy / d };
    };
  });
  const passa = async (seg) => { // a trossos, perquè la pàgina respiri; es dibuixa només el final de cada segon
    for (let k = 0; k < seg; k++) await R(() => (window.rebot.steps(52, null, true), window.rebot.steps(8)));
  };
  // Es comença a baix de tot, i s'hi va pujant
  await passa(20);
  await page.waitForTimeout(200);
  await snap('arena-clos');
  const lloc = () => R(() => window.rebot.EIXAM.estat().sorra.lloc);
  const primer = await lloc();
  await R(() => { const s = window.rebot.EIXAM.estat().s; s.tm = 224; s.t = 296; });
  await passa(8);
  await page.waitForTimeout(200);
  await snap('arena-tongada');
  must((await lloc()) < primer, `el lloc no puja: ${primer} i ${await lloc()}`);
  await R(() => { const s = window.rebot.EIXAM.estat().s; s.tm = 520; s.t = 898; });
  await passa(26);
  await page.waitForTimeout(200);
  await snap('arena-podi');
  must((await lloc()) <= 4, `el lloc: ${await lloc()}`);
  await cau();
  const fi = await final();
  must(fi.lloc <= 4 && fi.arena.t >= 898 && fi.arena.rec === fi.arena.t, `el final: ${JSON.stringify(fi)}`);
  await snap('arena-final');
  await page.click('.final .boto.inici');
  await page.waitForSelector('.finestra.de-rang', { timeout: 15000 });
  await page.waitForTimeout(900);
  must((await page.locator('.fila-meva .fila-lloc').count()) === 1, 'la fila pròpia no surt al rànquing');
};
