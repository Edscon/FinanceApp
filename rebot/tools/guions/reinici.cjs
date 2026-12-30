// Reiniciar el progrés: l'avís, se'n pot desdir, i en fer-ho tot torna a zero, amb les missions des de la primera i sense quedar-se encallat al cofre.
//   node tools/play.cjs tools/guions/reinici.cjs "captura=reinici&dia=20817&nits=3&herois=tots&safirs=6400&granats=900&peces=12&guia=camp&assist=si&idioma=ca" 412 915 2
//   node tools/play.cjs tools/guions/reinici.cjs "captura=reinici&dia=20817&nits=3&herois=tots&safirs=6400&granats=900&peces=12&guia=camp&assist=si&idioma=es&text=2" 320 568 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const petit = page.viewportSize().height < 700;
  const snap = (nom) => (petit ? null : shot(`${nom}.jpg`));
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(900);
  const estat = () => R(() => {
    const { save } = window.rebot;
    const desat = JSON.parse(localStorage.getItem('rebot.desat.v1') || '{}');
    return { h: save.heroes.length, g: save.granats, s: save.safirs, nom: save.compte.nom, fetes: save.guia.fetes.length, desat: [desat.safirs, (desat.heroes || []).length], tira: document.querySelector('.tira')?.dataset.id };
  });
  const ajustos = async () => {
    await R(() => window.rebot.UI.close(true));
    await page.click('header .menu');
    await page.waitForSelector('.vel.on .ajustos', { timeout: 5000 });
    await R(() => [...document.querySelectorAll('.vel.on .boto.fluix')].at(-1).click());
    await page.waitForSelector('.vel.on .de-reinici', { timeout: 5000 });
    await page.waitForTimeout(350);
  };
  const a = await estat();
  must(a.h > 20 && a.s > 6000, `per començar: ${JSON.stringify(a)}`);
  await ajustos();
  await snap('reinici-avis');
  // Hi cap tot, i diu les xifres de qui juga
  const v = await R(() => {
    const V = document.querySelector('.vel.on');
    return { cap: V.scrollHeight <= V.clientHeight + 1, xifres: [...V.querySelectorAll('.fila b')].map((b) => +b.textContent.replace(/\D/g, '')) };
  });
  must(v.cap && v.xifres[0] === a.h && v.xifres.at(-1) === a.s, `l’avís: ${JSON.stringify(v)}`);
  // Se'n desdiu: res no canvia, i torna als ajustos
  await page.click('.vel.on .de-reinici .boto:not(.esborra)');
  await page.waitForSelector('.vel.on .ajustos', { timeout: 5000 });
  must((await estat()).s === a.s, 'desdir-se no esborra res');
  // I ara sí
  await ajustos();
  await page.waitForTimeout(700);
  await page.click('.vel.on .de-reinici .esborra');
  await page.waitForTimeout(900);
  const b = await estat();
  must(b.h === 1 && !b.g && !b.s && b.nom === a.nom && !b.fetes && b.desat[0] === 0 && b.desat[1] === 1 && b.tira === 'partida', `reiniciat: ${JSON.stringify(b)}`);
  // L'assistència torna a sortir sola, com el primer dia, i dona una clau: tot i això, la primera missió continua sent jugar
  must(await R(() => !!document.querySelector('.vel.on .casella-premi')), 'l’assistència del primer dia');
  await R(() => [...document.querySelectorAll('.vel.on .boto')].at(-1).click());
  await page.waitForTimeout(700);
  await R(() => {
    window.rebot.UI.close(true);
    window.rebot.UI.hubOpen(null);
  });
  const c = await R(() => ({ tira: document.querySelector('.tira').dataset.id, claus: Object.values(window.rebot.save.cofres).reduce((x, y) => x + y, 0) }));
  must(c.tira === 'partida' && c.claus > 0, `amb la clau: ${JSON.stringify(c)}`);
  await snap('reinici-comenca');
  // Quan toca obrir el cofre, el botó porta al que es pot obrir, i es veu sencer
  await R(() => {
    const { save, UI } = window.rebot;
    save.guia.fetes.push('partida');
    UI.hubOpen(null);
  });
  must(await R(() => document.querySelector('.tira').dataset.id) === 'cofre', 'la del cofre');
  await page.click('.tira .ves');
  await page.waitForSelector('.carta.crida', { timeout: 5000 });
  await page.waitForTimeout(350);
  const d = await R(() => {
    const x = document.querySelector('.carta.crida');
    const r = x.getBoundingClientRect();
    const L = x.closest('.rotlle').getBoundingClientRect();
    return { id: x.dataset.id, te: window.rebot.save.cofres[x.dataset.id], cap: r.top >= L.top - 2 && r.bottom <= L.bottom + 2 };
  });
  must(d.te > 0 && d.cap, `el cofre que es pot obrir: ${JSON.stringify(d)}`);
  await snap('reinici-cofre');
};
