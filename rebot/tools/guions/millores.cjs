// Les millores permanents: vuit rombes, un sol botó i la llum que va saltant.
//   node tools/play.cjs tools/guions/millores.cjs "captura=una&granats=6000&millores=11" 360 760 2
//   node tools/play.cjs tools/guions/millores.cjs "captura=una&granats=4000" 360 640 2
//   node tools/play.cjs tools/guions/millores.cjs "captura=una&granats=60000&millores=70&idioma=es" 360 760 2
//   node tools/play.cjs tools/guions/millores.cjs "captura=una&granats=20000&millores=33&idioma=en" 360 640 2
//   node tools/play.cjs tools/guions/millores.cjs "captura=salta&granats=140000&millores=74" 360 760 2
//   node tools/play.cjs tools/guions/millores.cjs "captura=pobre&granats=3&millores=5" 360 760 2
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
  await page.waitForTimeout(700);
  await page.click('.pestanya[data-va=millores]');
  await page.waitForSelector('.tauler .losang', { timeout: 5000 });
  await page.waitForTimeout(500);
  const estat = () => R(() => {
    const { save, META } = window.rebot;
    return { mil: { ...save.mil }, n: META.quantes(save), granats: save.granats, preu: META.preuMillora(save), dalt: document.querySelector('.caixa.de-granats b').textContent.replace(/\D/g, ''), boto: document.querySelector('.millora-una .preu').textContent, toca: [...document.querySelectorAll('.losang.toca')].map((e) => e.dataset.id), diu: document.querySelector('.explica').textContent, nv: [...document.querySelectorAll('.losang .nv')].map((e) => e.textContent), pendent: document.querySelector('.pestanya[data-va=millores]').classList.contains('pendent') };
  });
  // Tot dins de la pantalla i res que en tapi un altre
  const cap = () => R(() => {
    const dolents = [];
    const r = (e) => e.getBoundingClientRect();
    const nav = r(document.querySelector('.pestanya')).top;
    for (const e of document.querySelectorAll('.losang, .salta, .millora-una, .explica')) if (r(e).left < 0 || r(e).right > innerWidth + 0.5 || r(e).bottom > nav + 1) dolents.push(e.className);
    for (const e of document.querySelectorAll('.losang .nom b')) if (r(e).width > r(e.parentNode).width || r(e).height > r(e.parentNode).height + 1) dolents.push(e.textContent);
    if (r(document.querySelector('.millora-una')).bottom > r(document.querySelector('.explica')).top + 1) dolents.push('explica');
    return dolents;
  });
  const bones = async () => {
    const dolents = await cap();
    must(!dolents.length, `coses fora de lloc: ${JSON.stringify(dolents)}`);
  };
  await bones();
  let a = await estat();
  must(a.nv.length === 8 && a.boto.replace(/[.,]/g, '') === String(a.preu ?? a.boto) && a.dalt === String(a.granats), `la pantalla: ${JSON.stringify(a)}`);

  if (what === 'una') {
    await snap('millores');
    // Tocar-ne una diu què dona, i no gasta res
    const T = await R(() => window.rebot.META.UPGRADES.map((u) => u.id));
    for (const id of T) {
      await page.click(`.losang[data-id=${id}]`);
      await page.waitForTimeout(40);
      const b = await estat();
      must(b.diu.length > 4 && !/[{}]|undefined|NaN/.test(b.diu) && b.granats === a.granats, `${id}: ${b.diu}`);
      await bones();
    }
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    // Un toc: es paga de seguida, la llum va saltant i s'atura en una
    await page.click('.millora-una');
    const vistes = new Set();
    let salts = 0;
    let ara = null;
    for (let i = 0; i < 400; i++) {
      const e = await R(() => ({ llum: [...document.querySelectorAll('.losang.llum')].map((x) => x.dataset.id), toca: document.querySelectorAll('.losang.toca').length }));
      must(e.llum.length < 2, `dues llums alhora: ${e.llum}`);
      if (e.llum[0] && e.llum[0] !== ara) (ara = e.llum[0]), vistes.add(ara), salts++;
      if (salts === 9 && ara && !vistes.foto) (vistes.foto = true), await snap('millores-llum');
      if (e.toca) break;
      await page.waitForTimeout(12);
    }
    await page.waitForTimeout(90);
    await snap('millores-toca');
    const b = await estat();
    must(salts >= 8 && vistes.size >= 4, `la llum no es passeja: ${salts} salts, ${[...vistes]}`);
    must(b.toca.length === 1 && b.n === a.n + 1 && b.mil[b.toca[0]] === (a.mil[b.toca[0]] || 0) + 1, `la que ha tocat: ${JSON.stringify([a.mil, b.mil, b.toca])}`);
    must(ara === b.toca[0], `la llum s’ha aturat a ${ara} i ha pujat ${b.toca[0]}`);
    must(b.granats === a.granats - a.preu && b.dalt === String(b.granats) && b.boto.replace(/[.,]/g, '') === String(b.preu), `el preu: ${JSON.stringify([a, b])}`);
    const desat = await R(() => JSON.parse(localStorage.getItem('rebot.desat.v1') || 'null'));
    must(!desat || desat.mil[b.toca[0]] === b.mil[b.toca[0]], 'no s’ha desat');
    // Un toc mentre salta, i s'atura de seguida
    await page.click('.millora-una');
    await page.waitForTimeout(260);
    await page.click('.millora-una');
    await page.waitForTimeout(120);
    const c = await estat();
    must(c.n === b.n + 1 && c.toca.length === 1, `el segon toc: ${JSON.stringify(c)}`);
    // Sortir a mig salt no trenca res, i el que s'ha pagat hi és
    await page.click('.millora-una');
    await page.waitForTimeout(200);
    await page.click('.pestanya[data-va=jugar]');
    await page.waitForTimeout(900);
    await page.click('.pestanya[data-va=millores]');
    await page.waitForTimeout(400);
    const d = await estat();
    must(d.n === c.n + 1 && !d.toca.length && d.granats === c.granats - c.preu, `en tornar: ${JSON.stringify([c, d])}`);
    return;
  }
  if (what === 'salta') {
    // Amb la casella marcada surt de seguida; i així fins que totes són al màxim
    await page.click('.salta');
    must((await R(() => window.rebot.save.opts.salta)) === true, 'la casella no es marca');
    while (a.preu !== null) {
      await page.click('.millora-una');
      const b = await estat();
      must(b.n === a.n + 1 && b.toca.length === 1 && b.granats === a.granats - a.preu, `de cop: ${JSON.stringify([a, b])}`);
      a = b;
    }
    must(a.n === 80 && (await page.locator('.millora-una').isDisabled()) && (await page.locator('.losang.ple').count()) === 8 && !a.pendent, `al màxim: ${JSON.stringify(a)}`);
    await page.click('.losang[data-id=cura]');
    await page.waitForTimeout(1600);
    await bones();
    await snap('millores-ple');
    return;
  }
  if (what === 'pobre') {
    // Sense prou granats, el botó diu que no i no passa res
    must(!a.pendent && (await page.locator('.millora-una.car').count()) === 1, 'hauria de dir que no n’hi ha prou');
    await page.click('.millora-una');
    await page.waitForTimeout(200);
    const b = await estat();
    must(b.n === a.n && b.granats === a.granats && !b.toca.length, `ha comprat sense pagar: ${JSON.stringify(b)}`);
    return;
  }
  throw new Error(`captura desconeguda: ${what}`);
};
