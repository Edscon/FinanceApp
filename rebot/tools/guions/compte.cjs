// El compte: l'entrada del primer dia, el nom i el codi, el rànquing amb una pestanya per llista, i convidar amics.
//   node tools/play.cjs tools/guions/compte.cjs "captura=entrada&entrada=si" 360 760 2
//   node tools/play.cjs tools/guions/compte.cjs "captura=entrada&entrada=si&connexio=si&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/compte.cjs "captura=entrada&entrada=si&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/compte.cjs "captura=rang&dia=20816&nits=3&herois=tots&heroi=escuder&arena=412,escuder,1&mapes=cementiri:4&abisme=cementiri:52&marques=21000,9000&equip=4,20" 360 760 2
//   node tools/play.cjs tools/guions/compte.cjs "captura=rang&dia=20817&nits=3&mapes=panta:4&abisme=panta:7&connexio=si&idioma=en&text=2&nom=WWWWWWWWWWWWWW" 320 640 1
//   node tools/play.cjs tools/guions/compte.cjs "captura=rang&dia=20818&nits=3&connexio=mal&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/compte.cjs "captura=compte&nits=3&marques=21000,9000&equip=4,20&nom=Foguera" 360 760 2
//   node tools/play.cjs tools/guions/compte.cjs "captura=compte&nits=3&marques=21000,9000&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/compte.cjs "captura=amics&nits=3" 360 760 2
//   node tools/play.cjs tools/guions/compte.cjs "captura=amics&nits=3&connexio=si&amics=8,1" 360 760 2
//   node tools/play.cjs tools/guions/compte.cjs "captura=amics&nits=3&connexio=si&amics=2&idioma=en&text=2" 320 640 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const lligat = q.get('connexio') === 'si';
  const petit = page.viewportSize().height < 700;
  const snap = (nom) => (petit ? null : shot(`${nom}${lligat ? '-lligat' : ''}${idioma ? `-${idioma}` : ''}.jpg`));
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(900);
  // Res fora de la pantalla ni cap text tallat
  const be = async (on, sel) => {
    const dolents = await R((sel) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.top < -0.5) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}, ${Math.round(r.top)}..${Math.round(r.bottom)}`);
        const s = getComputedStyle(e);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && s.display !== 'inline' && s.textOverflow !== 'ellipsis') L.push(`${e.className || e.tagName} «${e.textContent.slice(0, 24)}»: no hi cap (${e.scrollWidth} de ${e.clientWidth})`);
      }
      return L;
    }, sel);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  const compte = () => R(() => ({ ...window.rebot.save.compte }));
  const tot = ':not(svg):not(path):not(canvas)';

  if (what === 'entrada') {
    // El primer cop: el nom del joc, com s'hi entra i la llengua. Encara no hi ha ni la barra de baix ni cap altre botó
    await page.waitForSelector('.entrada .boto.baixa', { timeout: 5000 });
    await be('l’entrada', `.entrada .marca, .peu-entrada, .peu-entrada *${tot}`);
    must(!(await page.locator('.pestanya, .flanc, .rombe').count()), 'a l’entrada no hi ha d’haver res més');
    must((await page.locator('.entrada .amb-google').isDisabled()) === !lligat, 'el botó de Google');
    await snap('compte-entrada');
    // La llengua es canvia aquí mateix, sense sortir-ne
    const abans = await page.locator('.entrada .boto.baixa').innerText();
    await page.locator('.llengues button', { hasText: idioma === 'es' ? 'English' : 'Castellano' }).click();
    await page.waitForTimeout(600);
    must((await page.locator('.entrada').count()) === 1 && (await page.locator('.entrada .boto.baixa').innerText()) !== abans, 'la llengua no canvia');
    await page.click(lligat ? '.entrada .amb-google' : '.entrada .boto.baixa');
    await page.waitForFunction(() => !document.querySelector('.entrada'), null, { timeout: 5000 });
    await page.waitForSelector('.perfil', { timeout: 5000 });
    const c = await compte();
    must(c.com === (lligat ? 'google' : 'convidat') && c.nom && c.codi, `ha entrat així: ${JSON.stringify(c)}`);
    must((await page.locator('.perfil .nom').innerText()) === c.nom, 'a dalt no hi ha el nom');
    must((await page.locator('.perfil .poder b').innerText()) === (idioma === 'es' ? '1,000' : '1.000'), 'qui comença té mil de poder');
    await page.waitForTimeout(500);
    await be('l’inici', '.perfil, .perfil .poder, .convida, .convida > span, .canvia');
    await snap('compte-inici');
    return;
  }

  if (what === 'rang') {
    await page.click('.rombe[data-va=rang]');
    await page.waitForSelector('.finestra.de-rang', { timeout: 5000 });
    await page.waitForTimeout(700);
    const mal = q.get('connexio') === 'mal';
    const noms = await page.locator('.una-llista').evaluateAll((L) => L.map((e) => e.dataset.llista));
    must(noms.length === 7 && noms[0] === 'arena' && noms.at(-1) === 'viatge', `les pestanyes: ${noms}`);
    const s = await R(() => ({ arena: { ...window.rebot.save.arena }, fons: { ...window.rebot.save.mapa.fons }, rang: window.rebot.save.rang.length }));
    for (const id of ['arena', q.get('abisme') ? q.get('abisme').split(':')[0] : 'cementiri', 'viatge']) for (const abast of id === 'viatge' ? [null] : ['setmana', 'sempre']) {
      if ((await page.locator('.una-llista.ara').getAttribute('data-llista')) !== id) await page.click(`.una-llista[data-llista=${id}]`);
      if (abast && (await page.locator('.abasts .ara').getAttribute('data-abast')) !== abast) await page.click(`.abasts [data-abast=${abast}]`);
      await page.waitForTimeout(lligat || mal ? 900 : 400);
      await be(`${id}, ${abast}`, `.finestra.de-rang, .cap-rang, .cap-rang *${tot}, .al-podi b, .al-podi span, .abasts button, .una-llista span, .fila-meva, .fila-meva *${tot}, .peu-arena, .peu-arena *${tot}`);
      // El peu no s'amaga a sota de la barra de baix
      const xoc = await R(() => document.querySelector('.peu-arena').getBoundingClientRect().bottom - document.querySelector('.pestanya').getBoundingClientRect().top);
      must(xoc < 2, `${id}: el peu xoca amb la barra de baix (${xoc})`);
      const F = await R(() => [...document.querySelectorAll('.al-podi, .de-llocs .fila-lloc')].map((e) => { const [m, s] = (e.querySelector('.t') || e.querySelector('span')).textContent.split(':'); return { v: s ? +m * 60 + +s : +m.replace(/\D/g, ''), jo: e.classList.contains('jo') }; }));
      if (mal && id !== 'viatge') must(await page.locator('.de-llocs .buida').count(), `${id}: no diu que no hi ha connexió`);
      else must(F.length >= (id === 'viatge' ? 13 : 99) && F.every((f, i) => !i || f.v <= F[i - 1].v), `${id}: no va de més a menys`);
      const hiEs = id === 'viatge' ? true : id === 'arena' ? (abast === 'sempre' ? s.arena.rec : s.arena.t) > 0 : abast === 'sempre' && s.fons[id] > 0;
      must((await page.locator('.fila-meva .fila-lloc').count()) === +hiEs, `${id}, ${abast}: la fila pròpia`);
      if (id === 'arena' && abast === 'setmana') await snap('compte-rang-arena');
      if (id !== 'arena') await snap(`compte-rang-${id === 'viatge' ? 'viatge' : `mapa-${abast}`}`);
    }
    // La fitxa de qui hi ha en una fila
    await page.locator('.de-llocs .fila-lloc').first().click();
    await page.waitForSelector('.vel.on .fitxa-jugador', { timeout: 4000 });
    await page.waitForTimeout(500);
    await be('la fitxa', `.fitxa-jugador, .fitxa-jugador *${tot}`);
    must(!(await page.locator('.fitxa-jugador .poder').count()), 'el poder dels altres no se sap');
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    // I la pròpia, amb el poder
    await page.locator('.fila-meva .fila-lloc').click();
    await page.waitForSelector('.vel.on .fitxa-jugador .poder', { timeout: 4000 });
    await page.waitForTimeout(500);
    await snap('compte-fitxa');
    return;
  }

  if (what === 'compte') {
    await page.click('.perfil');
    await page.waitForSelector('.finestra.de-compte', { timeout: 5000 });
    await page.waitForTimeout(600);
    await be('el compte', `.finestra.de-compte, .cap-compte, .cap-compte *${tot}`);
    await snap('compte-meu');
    // Un nom que no val es diu, i no canvia res; un de bo, sí
    const { nom } = await compte();
    await page.click('.nom-compte');
    await page.waitForSelector('.fitxa-escriu input', { timeout: 4000 });
    must((await page.inputValue('.fitxa-escriu input')) === nom, 'no hi ha el nom que ja tenia');
    await page.fill('.fitxa-escriu input', 'a');
    await page.click('.fitxa-escriu .boto');
    await page.waitForTimeout(300);
    must((await page.locator('.fitxa-escriu .nota.mal').count()) === 1 && (await compte()).nom === nom, 'un nom massa curt no val');
    await be('escriure el nom', `.fitxa-escriu, .fitxa-escriu *${tot}`);
    await snap('compte-nom');
    await page.fill('.fitxa-escriu input', ' Mussol  Vell ');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('.fitxa-escriu'), null, { timeout: 4000 });
    must((await compte()).nom === 'Mussol Vell' && (await page.locator('.perfil .nom').innerText()) === 'Mussol Vell' && (await page.locator('.nom-compte b').innerText()) === 'Mussol Vell', 'el nom nou no es veu');
    await R(() => { const r = document.querySelector('.de-compte .rotlle'); r.scrollTop = r.scrollHeight; });
    await page.waitForTimeout(400);
    must(await R(() => { const r = document.querySelector('.de-compte .rotlle'); return r.scrollWidth <= r.clientWidth + 1; }), 'el compte vessa pels costats');
    await snap('compte-meu-baix');
    // El nom es queda en tornar a obrir el joc (la prova no desa res si no es demana)
    return;
  }

  // Convidar amics
  await page.click('.convida');
  await page.waitForSelector('.fitxa-amics .premi-amic', { timeout: 5000 });
  await page.waitForTimeout(900);
  await be('els amics', `.amics, .fitxa-amics *${tot}`);
  await snap('compte-amics');
  const c = await compte();
  const codi = `${c.codi.slice(0, 4)}-${c.codi.slice(4)}`;
  must((await page.locator('.el-codi b').innerText()) === codi, 'no hi ha el codi');
  await page.click('.el-codi .boto');
  await page.waitForTimeout(300);
  must((await R(() => navigator.clipboard.readText().catch(() => null))) === codi || /Copiat|Copied|Copiado/.test(await page.locator('.el-codi').innerText()), 'el codi no es copia');
  const P = page.locator('.premi-amic.a-punt');
  const quants = await P.count();
  const n = +(q.get('amics') || '0').split(',')[0];
  must(quants === (lligat ? [1, 2, 4, 7, 10, 15].filter((x, i) => n >= x && !((+(q.get('amics') || '').split(',')[1] || 0) & (1 << i))).length : 0), `${quants} premis per recollir`);
  if (quants) {
    await P.first().click();
    await page.waitForSelector('.vel.on .aconseguits .cosa', { timeout: 6000 });
    await page.waitForTimeout(700);
    await snap('compte-amics-premi');
    await page.click('.aconseguits .boto');
    await page.waitForSelector('.fitxa-amics', { timeout: 5000 });
    must((await P.count()) === quants - 1, 'el premi es pot tornar a cobrar');
  }
  const posa = page.locator('.fitxa-amics .botons .boto').nth(1);
  if (!lligat) {
    must((await posa.isDisabled()) && /Google Play/.test(await page.locator('.fitxa-amics').innerText()), 'sense connexió, no s’hi pot posar cap codi, i ho ha de dir');
    return;
  }
  // El codi d'un amic: el propi no val, un de mal copiat tampoc, i un de bo dona safirs un sol cop
  const saf = await R(() => window.rebot.save.safirs);
  const bo = await R(async (meu) => { const M = await import('./js/compte.js'); let x = M.codiNou(); while (x === meu) x = M.codiNou(); return x; }, c.codi);
  await posa.click();
  await page.waitForSelector('.fitxa-escriu input', { timeout: 4000 });
  for (const mal of [c.codi, 'AAAABBBB']) {
    await page.fill('.fitxa-escriu input', mal);
    await page.click('.fitxa-escriu .boto');
    await page.waitForTimeout(500);
    must(await page.locator('.fitxa-escriu .nota.mal').count(), `${mal} no hauria de valer`);
  }
  await page.fill('.fitxa-escriu input', bo.toLowerCase());
  await page.click('.fitxa-escriu .boto');
  await page.waitForSelector('.vel.on .aconseguits .cosa', { timeout: 6000 });
  await page.waitForTimeout(500);
  await page.click('.aconseguits .boto');
  await page.waitForSelector('.fitxa-amics', { timeout: 5000 });
  must((await R(() => window.rebot.save.safirs)) - saf === 200 && (await compte()).de === bo, 'el codi de l’amic no dona els safirs');
  must(await posa.isDisabled(), 'només se’n pot posar un');
};
