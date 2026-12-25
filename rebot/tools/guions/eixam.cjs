// L'Eixam, el mode sense rebots: la porta, la tria, la fornal, la pantalla plena, el cap final, la nit desada, les nits del Pantà i de la Farga,
// els graus de cada nit i el que passa a mitja nit.
//   node tools/play.cjs tools/guions/eixam.cjs "captura=porta&calabos=eixam" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=modes" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tria&mode=eixam&seed=3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fornal&mode=eixam&seed=3&arts=orbes:3,espurna:3,tall:3,pedra:3,oli:2&temps=200&fanals=2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=plena&mode=eixam&seed=6&fusio=constellacio,volca,vendaval&arts=pic:2,botes:3&temps=330&fanals=5&nivell=26" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cap&mode=eixam&seed=4&heroi=roc&herois=tots&temps=430&fanals=6&cap=si&fusio=puny,fil,pluja&arts=martell:2,cor:3&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=dit" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=represa" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nit&mode=eixam&seed=2&heroi=arna&herois=tots" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2&text=2&daltonic=1&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nits" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nits&alba=cementiri" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=panta&mode=eixam&nit=panta&seed=3&temps=250&fanals=4&morts=540&nivell=12&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=flor&mode=eixam&nit=panta&seed=6&heroi=arna&herois=tots&temps=430&fanals=6&morts=3300&cap=si&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=panta&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=panta&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nits&alba=cementiri,panta" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=farga&seed=3&lloc=obrador" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=farga&mode=eixam&nit=farga&seed=3&temps=250&fanals=4&morts=540&nivell=12&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=forjador&mode=eixam&nit=farga&seed=6&heroi=arna&herois=tots&temps=430&fanals=6&morts=3300&cap=si&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=farga&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=farga&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=graus&alba=cementiri:2,panta" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cofre&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cuques&nit=panta&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=lluna&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=setge&nit=farga&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=garsa&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=difunts&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cor&nit=panta&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cendra&nit=farga&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
const fs = require('fs');
const path = require('path');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  const base = new URL('.', page.url()).href;

  // El jugador automàtic de les mesures, dins de la pàgina: porta l'heroi i, si `tot`, també tria
  const pilot = async (tot) => {
    const codi = fs.readFileSync(path.join(__dirname, '..', 'eixam-bot.mjs'), 'utf8').replaceAll("'../web/", `'${base}`);
    await R(async ([codi, tot]) => {
      const url = URL.createObjectURL(new Blob([codi], { type: 'text/javascript' }));
      const m = await import(url);
      const E = (window.E = window.rebot.EIXAM.estat());
      const bot = m.createBot(E.s);
      E.pilot = () => m.think(bot);
      if (tot) E.auto = m.triaArtefacte;
    }, [codi, tot]);
  };
  const obert = () => R(() => !!document.querySelector('.vel.on'));
  // Avança la nit sense esperar, fins que passi una cosa (o s'obri un panell). Retorna si ha passat.
  const fins = (secs, cond = 'false') =>
    R(([n, c]) => {
      const f = (0, eval)(`(E) => (${c})`);
      let ok = false;
      window.rebot.steps(n, () => (ok = !!f(window.rebot.EIXAM.estat())) || !!document.querySelector('.vel.on'), true);
      window.rebot.EIXAM.tick(0);
      return ok;
    }, [Math.round(secs * 60), cond]);
  // Cap targeta ni cap botó surt de la pantalla (si el panell es desplaça, només compten els costats), i cap text surt de la seva targeta
  const cap = () =>
    R(() => {
      const fora = [];
      const W = document.getElementById('app').getBoundingClientRect();
      for (const e of document.querySelectorAll('.vel.on .carta, .vel.on .boto, .vel.on .lloc, .vel.on .titol')) {
        const r = e.getBoundingClientRect();
        let llarg = false;
        for (let q = e; q && q.id !== 'app'; q = q.parentElement) llarg ||= q.scrollHeight > q.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(q).overflowY);
        if (r.left < W.left - 1 || r.right > W.right + 1 || (!llarg && (r.top < W.top - 1 || r.bottom > W.bottom + 1))) fora.push(`${e.className}: ${Math.round(r.top)}–${Math.round(r.bottom)} de ${Math.round(W.bottom)}`);
        if (e.scrollWidth > e.clientWidth + 2) fora.push(`${e.className}: text ample`);
      }
      return fora;
    });

  if (what === 'porta') {
    await page.waitForTimeout(900);
    must(/L’Eixam/.test(await page.locator('.boto.baixa').innerText()), 'L’Eixam no és el mode triat');
    await shot('289-eixam-porta.jpg');
    return;
  }
  if (what === 'modes') {
    await page.waitForTimeout(500);
    await page.click('.ala.modes');
    await page.waitForTimeout(700);
    const ids = await page.locator('.mapa').evaluateAll((L) => L.map((e) => e.dataset.id));
    must(ids[0] === 'eixam', `el primer mode és ${ids[0]}`);
    must(await page.locator('.mapa[data-id=eixam] .boto').count(), 'L’Eixam no es pot triar d’entrada');
    await shot('eixam-modes.jpg');
    return;
  }

  if (what === 'nits') {
    // La tria de nit: cada nit és tancada fins que es fa de dia a l'anterior (?alba=cementiri,panta)
    const fetes = (q.get('alba') || '').split(',').filter(Boolean);
    const ORDRE = ['cementiri', 'panta', 'farga'];
    const NOM = { cementiri: 'El Cementiri', panta: 'El Pantà', farga: 'La Farga' };
    const PRIMER = { cementiri: 'rata', panta: 'gripau', farga: 'caliu' };
    const DIU = { cementiri: /Rates/, panta: /Gripaus/, farga: /Bombes/ };
    await page.waitForTimeout(500);
    await page.click('.ala.modes');
    await page.waitForTimeout(700);
    const carta = page.locator('.mapa[data-id=eixam]');
    const nits = () => carta.locator('.nits .nivel').evaluateAll((L) => L.map((e) => [e.dataset.nit, e.disabled, e.classList.contains('actiu')]));
    const a = await nits();
    must(a.map((x) => x[0]).join() === ORDRE.join() && a[0][2], `les nits: ${JSON.stringify(a)}`);
    // Obertes: la primera i les que venen darrere d'una on ja s'ha fet de dia
    ORDRE.forEach((id, i) => must(a[i][1] === !(i === 0 || fetes.includes(ORDRE[i - 1])), `${id} hauria de ser ${a[i][1] ? 'oberta' : 'tancada'}: ${JSON.stringify(a)}`));
    must(!/aviat/.test(await carta.innerText()), 'encara diu «aviat»');
    const dins = async (nit) => {
      // Entra i mira quina nit és i qui hi ha
      await carta.locator('.boto').click();
      await page.waitForTimeout(500);
      if (!(await R(() => window.rebot.g.mode === 'eixam'))) await page.click('.boto.baixa');
      await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
      const e = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { nit: s.nit, qui: [...new Set(s.foes.map((f) => f.type))].join() }; });
      must(e.nit === nit && e.qui === PRIMER[nit], `no és ${nit}: ${JSON.stringify(e)}`);
    };
    // L'última nit oberta: es tria, queda desada, explica què hi ha i, si en té una de tancada darrere, diu com s'obre
    const nit = ORDRE[fetes.length];
    const seguent = ORDRE[fetes.length + 1];
    if (fetes.length) {
      await carta.locator(`.nivel[data-nit=${nit}]`).click();
      await page.waitForTimeout(600);
      const b = await nits();
      must(b.every((x) => x[2] === (x[0] === nit)), `${nit} no queda triada: ${JSON.stringify(b)}`);
      must(await R((nit) => window.rebot.save.nit === nit, nit), 'la nit triada no es desa');
    }
    const diu = await carta.innerText();
    must(DIU[nit].test(diu), `no explica ${NOM[nit]}: ${diu}`);
    must(seguent ? diu.includes(`Fes-hi de dia per obrir ${NOM[seguent]}`) : !/Fes-hi de dia/.test(diu), `no diu bé com s’obre la nit següent: ${diu}`);
    await shot({ 0: 'eixam-nits-tancada.jpg', 1: '304-eixam-nits.jpg', 2: '310-eixam-nits-farga.jpg' }[fetes.length]);
    await dins(nit);
    if (!fetes.length) return;
    await page.waitForTimeout(1600);
    await shot(`eixam-${nit}-inici.jpg`);
    return;
  }

  if (what === 'graus') {
    // Els graus d'una nit: s'obren d'un en un fent-s'hi de dia, es trien a «Modes» i el que es tria és el que es juga.
    // ?alba=cementiri:2,panta: al Cementiri s'hi ha fet de dia en dos graus; al Pantà, en un.
    await page.waitForTimeout(500);
    await page.click('.ala.modes');
    await page.waitForTimeout(700);
    const carta = page.locator('.mapa[data-id=eixam]');
    const graus = () => carta.locator('.graus .nivel').evaluateAll((L) => L.map((e) => [e.innerText.trim(), e.disabled, e.classList.contains('actiu')]));
    const tria = async (sel) => {
      await carta.locator(sel).click();
      await page.waitForTimeout(500);
    };
    let g = await graus();
    must(g.map((x) => x[0]).join() === 'Normal,Difícil,Infern,Abisme', `els graus: ${JSON.stringify(g)}`);
    must(g.map((x) => x[1]).join() === 'false,false,false,true' && g[0][2], `al Cementiri hi hauria d’haver tres graus oberts: ${JSON.stringify(g)}`);
    await tria('.graus .nivel[data-grau="2"]');
    g = await graus();
    must(g[2][2] && (await R(() => window.rebot.save.grau === 2)), `el grau triat no es desa: ${JSON.stringify(g)}`);
    const diu = await carta.innerText();
    must(/escorta/.test(diu) && /mig cor/.test(diu) && /Fins a \+200\s%\sde vida/.test(diu), `no explica l’Infern: ${diu}`);
    await shot('314-eixam-graus.jpg');
    // Al Pantà només s'hi ha fet de dia en Normal: hi ha obert fins al Difícil, i el grau triat, que aquí no hi és, torna al primer
    await tria('.nivel[data-nit=panta]');
    g = await graus();
    must(g.map((x) => x[1]).join() === 'false,false,true,true' && g[0][2] && (await R(() => window.rebot.save.grau === 0)), `els graus del Pantà: ${JSON.stringify(g)}`);
    // Es juga el que s'ha triat: l'Infern del Cementiri
    await tria('.nivel[data-nit=cementiri]');
    await tria('.graus .nivel[data-grau="2"]');
    await carta.locator('.boto').click();
    await page.waitForTimeout(500);
    if (!(await R(() => window.rebot.g.mode === 'eixam'))) await page.click('.boto.baixa');
    await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
    await R(() => window.rebot.manual(true));
    const e = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, grau: E.s.grau, avis: E.avis && E.avis.text }; });
    must(e.nit === 'cementiri' && e.grau === 2 && e.avis === 'El Cementiri · Infern', `no és l’Infern del Cementiri: ${JSON.stringify(e)}`);
    await page.waitForTimeout(900);
    await shot('eixam-grau-inici.jpg');
    // A la pausa també hi diu el grau
    await R(() => window.rebotBack());
    must((await obert()) && /El Cementiri · Infern/.test(await page.locator('.vel.on').innerText()), 'la pausa no diu el grau');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    // Els enemics forts hi venen de dos en dos, amb un sol avís
    await pilot(true);
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      s.hero.hp = s.hero.maxHp = 12;
      X.avanca(s, 1); // amb el primer fanal encès ja en venen
      s.clock.elite = 0.5;
    }, base);
    const dos = await fins(8, 'E.s.foes.filter((o) => o.type === "banyut" && !o.dead).length >= 2 && E.avis && /Venen 2/.test(E.avis.text)');
    must(dos, `els forts no venen de dos en dos: ${JSON.stringify(await R(() => { const E = window.rebot.EIXAM.estat(); return { t: E.s.t, lit: E.s.lit, elite: E.s.clock.elite, forts: E.s.foes.filter((o) => o.type === 'banyut').length, avis: E.avis && E.avis.text, cua: E.cua.map((a) => a.text), obert: !!document.querySelector('.vel.on') }; }))}`);
    const f = await R(() => { const E = window.rebot.EIXAM.estat(); return { avis: E.avis.text, sub: E.avis.sub, cua: E.cua.map((a) => a.text) }; });
    must(f.avis === 'Venen 2 Banyuts' && !f.cua.some((t) => /Banyut/.test(t)), `l’avís dels forts: ${JSON.stringify(f)}`);
    await R(() => window.rebot.steps(20));
    await shot('315-eixam-infern.jpg');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 60; });
    // S'hi fa de dia: el cap final arriba amb escorta i, vençut, s'obre l'Abisme
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      E.avis = null;
      E.cua.length = 0;
      for (const o of s.foes) if (!o.dead) X.fereix(s, o, 1e6, { raw: true });
      X.avanca(s, 6);
      s.clock.boss = 0.5;
    }, base);
    must(await fins(8, 'E.s.boss'), 'el cap final no arriba');
    const c = await R(() => { const E = window.rebot.EIXAM.estat(); return { forts: E.s.foes.filter((o) => !o.dead && o.type === 'banyut').length, avisos: [E.avis && E.avis.text, ...E.cua.map((a) => a.text)] }; });
    must(c.forts >= 1 && !c.avisos.some((t) => /Banyut/.test(t || '')), `l’escorta: ${JSON.stringify(c)}`);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; s.boss.hp = 1; });
    for (let i = 0; i < 4 && !(await obert()); i++) await fins(20);
    must(await obert(), 'la nit no s’acaba');
    await page.waitForTimeout(900);
    const fi = await page.locator('.vel.on').innerText();
    must(/S’ha fet de dia/.test(fi) && /S’ha obert un grau nou: Abisme/.test(fi), `el resultat no diu el grau nou: ${fi}`);
    must(await R(() => { const { save } = window.rebot; return save.rec.graus.cementiri[2].a > 0 && save.rec.alba > 0; }), 'no es desa el rècord del grau');
    await shot('eixam-grau-alba.jpg');
    return;
  }

  // Del menú a la nit, com ho fa qui juga
  const entra = async () => {
    await page.waitForTimeout(500);
    await page.click('.ala.modes');
    await page.waitForTimeout(500);
    await page.click('.mapa[data-id=eixam] .boto');
    await page.waitForTimeout(500);
    if (!(await R(() => window.rebot.g.mode === 'eixam'))) await page.click('.boto.baixa');
    await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
  };

  if (what === 'dit') {
    await entra();
    const cdp = await page.context().newCDPSession(page);
    const toc = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const h = () => R(() => { const { s } = window.rebot.EIXAM.estat(); return { x: s.hero.x, y: s.hero.y, walk: s.hero.walk, load: s.load }; });
    await toc('touchStart', 180, 560);
    for (let i = 1; i <= 8; i++) await toc('touchMove', 180 + i * 6, 560);
    await page.waitForFunction(() => window.rebot.EIXAM.estat().s.load > 0.5, null, { timeout: 12000 });
    const a = await h();
    must(a.walk && a.x > 20 && Math.abs(a.y) < 4, `no camina cap a la dreta: ${JSON.stringify(a)}`);
    await R(() => { window.fuet = 0; const E = window.rebot.EIXAM.estat(); const f0 = E.apres.fuets; window.mira = () => E.apres.fuets - f0; });
    await toc('touchEnd');
    await page.waitForFunction(() => window.mira() > 0, null, { timeout: 5000 });
    await page.waitForTimeout(300);
    must(!(await h()).walk, 'segueix caminant sense el dit');
    // Enrere: pausa; i enrere altre cop, segueix
    await R(() => window.rebotBack());
    must(await obert(), 'enrere no fa pausa');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    must(!(await obert()), 'no surt de la pausa');
    return;
  }

  if (what === 'represa') {
    await entra();
    await R(() => window.rebot.manual(true));
    await pilot(true);
    await fins(50);
    // Que ja hagi sortit la pista d'algun enemic: també s'ha de recordar
    for (let i = 0; i < 8 && !(await R(() => Object.keys(window.rebot.save.pistes).length)); i++) await fins(15);
    const mira = () => R(() => { const { s, pausat } = window.rebot.EIXAM.estat(); return { t: s.t, n: s.level, k: s.kills, a: s.slots.map((x) => x.ids.join('+') + x.lvl).join(' '), pausat, pistes: Object.keys(window.rebot.save.pistes).join() }; });
    await R(() => window.rebotAmaga());
    const a = await mira();
    must(a.pistes, 'en dos minuts no ha sortit cap pista d’enemic');
    await page.reload();
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat(), null, { timeout: 20000 });
    await page.waitForTimeout(400);
    const b = await mira();
    must(b.t === a.t && b.n === a.n && b.k === a.k && b.a === a.a, `no és la mateixa nit: ${JSON.stringify([a, b])}`);
    must(b.pistes === a.pistes, `les pistes ensenyades no es recorden: ${JSON.stringify([a.pistes, b.pistes])}`);
    must(b.pausat, 'no comença en pausa');
    await page.locator('.vel.on .boto', { hasText: 'Continua' }).click();
    await page.waitForFunction((t) => window.rebot.EIXAM.estat().s.t > t + 0.3, b.t, { timeout: 8000 });
    // Abandonar-la l'esborra: en tornar a obrir el joc, s'és al campament
    await R(() => window.rebotBack());
    await page.locator('.vel.on .boto.fluix').last().click();
    await page.waitForTimeout(200);
    await page.locator('.vel.on .boto.fluix').last().click();
    await page.waitForTimeout(600);
    must(/Retirada/.test(await page.locator('.vel.on').innerText()), 'no surt el resultat');
    await page.reload();
    await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on'), null, { timeout: 20000 });
    must(await R(() => window.rebot.g.mode === 'camp'), 'la nit abandonada torna');
    return;
  }

  await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 20000 });
  await R(() => window.rebot.manual(true));

  if (what === 'tria') {
    await pilot(false);
    await R(() => { window.rebot.EIXAM.estat().s.gold = 15; });
    await fins(60);
    must(await obert(), 'no ha pujat de nivell en un minut');
    const cartes = () => page.locator('.vel.on .carta.eix').evaluateAll((L) => L.map((e) => e.dataset.id));
    const abans = await cartes();
    must(abans.length === 3, `${abans.length} targetes`);
    await page.waitForTimeout(600);
    const f = await cap();
    must(!f.length, `fora de lloc: ${f.join(' · ')}`);
    await shot('290-eixam-tria.jpg');
    // Amb prou monedes es poden canviar les tres targetes; després ja no n'hi ha prou
    const or = await R(() => window.rebot.EIXAM.estat().s.gold);
    const canvi = page.locator('.vel.on .boto.canvi');
    must(or >= 10 && (await canvi.count()), `no es poden canviar, amb ${or} monedes`);
    await canvi.click();
    await page.waitForTimeout(600);
    const ara = await cartes();
    must(ara.length === 3 && ara.every((id) => !abans.includes(id)), `no han canviat: ${abans} → ${ara}`);
    must((await R(() => window.rebot.EIXAM.estat().s.gold)) === or - 10, 'no ha cobrat el canvi');
    const n = await R(() => window.rebot.EIXAM.estat().s.slots.length);
    await page.locator('.vel.on .carta.eix').first().click();
    await page.waitForTimeout(400);
    must(await R(([id, k]) => { const { s } = window.rebot.EIXAM.estat(); return s.slots.length >= k && s.slots.some((a) => a.ids.includes(id)); }, [ara[0], n]), `no ha agafat ${ara[0]}`);
    must(!(await obert()), 'el panell no es tanca');
    return;
  }
  if (what === 'fornal') {
    await pilot(false);
    await fins(1);
    await R(() => { const l = window.rebot.EIXAM.estat().s.lamps.find((o) => !o.lit); l.fill = l.need; });
    await fins(3);
    must(await page.locator('.eixam-fornal').count(), 'no surt la fornal');
    const f = await cap();
    must(!f.length, `fora de lloc: ${f.join(' · ')}`);
    must(/Fil perfecte|Constel·lació/.test(await page.locator('.resultat').innerText()), 'no proposa una fusió pròpia');
    await page.waitForTimeout(450);
    await shot('291-eixam-fornal.jpg');
    const n = await R(() => window.rebot.EIXAM.estat().s.slots.length);
    await page.locator('.vel.on .boto.baixa').click();
    await page.waitForTimeout(200);
    must((await R(() => window.rebot.EIXAM.estat().s.slots.length)) === n - 1, 'no s’han fos');
    return;
  }
  if (what === 'plena') {
    await pilot(true);
    await fins(16);
    const e = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { foes: s.foes.length, kills: s.kills }; });
    must(e.kills > 60, `pocs enemics: ${JSON.stringify(e)}`);
    await R(() => window.rebot.steps(2));
    await shot('292-eixam-plena.jpg');
    return;
  }
  if (what === 'cap') {
    await pilot(true);
    must(await fins(8, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.5'), 'el cap no salta');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('293-eixam-cap.jpg');
    must(await fins(12, 'E.s.waves.length > 1'), 'la campana no toca');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; s.boss.hp = 1; });
    await fins(25);
    must(await obert(), 'la nit no s’acaba');
    await page.waitForTimeout(900);
    must(/S’ha fet de dia/.test(await page.locator('.vel.on').innerText()), 'no surt el resultat bo');
    must(await R(() => window.rebot.save.stats.albes === 1 && window.rebot.save.rec.alba > 0), 'no es desa el rècord');
    await shot('294-eixam-alba.jpg');
    return;
  }
  if (what === 'panta') {
    // El Pantà a mitja nit: només els seus enemics, la pista del primer que es veu, i la closca del cargol
    const seus = ['gripau', 'mosquit', 'bolet', 'cargol', 'trito', 'aranya', 'gripau_vell'];
    await pilot(true);
    // Qui arriba al Pantà ja ha fet de dia al Cementiri: les indicacions de les primeres nits ja no surten
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, pista: E.pista, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))] }; });
    must(p.nit === 'panta' && p.qui.every((t) => seus.includes(t)), `enemics d’una altra nit: ${JSON.stringify(p)}`);
    must(p.vistos.includes(p.de) && seus.includes(p.de), `la pista no es desa: ${JSON.stringify(p)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('301-eixam-panta.jpg');
    // Cada pista surt una sola vegada: passada una estona, la del primer ja no torna
    must(await fins(12, `!E.enemic || E.enemic.type !== '${p.de}'`), 'la pista no s’acaba');
    must(await R((de) => { const E = window.rebot.EIXAM.estat(); return E.save.pistes[de] === 1 && (!E.enemic || E.enemic.type !== de); }, p.de), 'la pista torna a sortir');
    // La closca: sencera, para la major part del cop; trencada, el cargol es queda nu i ho rep tot
    must(await fins(45, 'E.s.foes.some((f) => f.type === "cargol" && f.shell && !f.dead)'), 'no surt cap cargol');
    const c = await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const e = s.foes.find((f) => f.type === 'cargol' && f.shell && !f.dead);
      e.hp = e.maxHp = 400;
      const mal = (o) => { const a = e.hp; X.fereix(s, e, 10, o); return Math.round((a - e.hp) * 10) / 10; };
      const amb = mal({});
      X.fereix(s, e, 1, { crack: true });
      const nu = !e.shell;
      const sense = mal({});
      [e.x, e.y] = [s.hero.x + 22, s.hero.y - 26];
      window.rebot.steps(3);
      return { amb, nu, sense };
    }, base);
    must(c.nu && c.amb > 0 && c.amb < c.sense * 0.5, `la closca: ${JSON.stringify(c)}`);
    await shot('eixam-cargol-nu.jpg');
    return;
  }
  if (what === 'flor') {
    // La Flor del Fang: surt de terra, tanca el clos d'arrels, i en vèncer-la es fa de dia al Pantà
    await pilot(true);
    must(await fins(8, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.35'), 'la Flor no ataca');
    const f = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { type: s.boss.type, arena: !!s.arena, quieta: s.boss.vx === 0 && s.boss.vy === 0 }; });
    must(f.type === 'flor' && f.arena && f.quieta, `la Flor: ${JSON.stringify(f)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('302-eixam-flor.jpg');
    // A mitja vida es tanca i dispara punxes que giren. Mentre no es deixa anar el dit, segueix tancada: aquí es volta sense parar.
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 40; s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(20, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.next === "tanca"'), 'la Flor no es tanca');
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      window.pilota = E.pilot;
      E.pilot = () => { const { hero: h, boss: b } = E.s; const an = Math.atan2(h.y - b.y, h.x - b.x) + (b.sentit || 1) * 1.45; return { x: Math.cos(an), y: Math.sin(an) }; };
    });
    must(await fins(6, 'E.s.boss.shut > 0 && E.s.bolts.filter((b) => b.k === "punxa").length > 20'), 'la Flor tancada no dispara punxes');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-flor-tancada.jpg');
    // Una fuetada ben carregada l'obre a la força, i llavors rep més
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = window.pilota; E.s.hero.hp = E.s.hero.maxHp; });
    must(await fins(8, 'E.s.boss.daze > 0'), 'la fuetada no obre la Flor');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; s.boss.hp = 1; });
    await fins(25);
    must(await obert(), 'la nit no s’acaba');
    await page.waitForTimeout(900);
    must(/S’ha fet de dia/.test(await page.locator('.vel.on').innerText()), 'no surt el resultat bo');
    must(await R(() => { const { save } = window.rebot; return save.stats.albes === 1 && save.rec.nits.panta.a > 0 && save.rec.nits.panta.f === 6 && !save.rec.alba; }), 'no es desa el rècord del Pantà');
    await shot('eixam-panta-alba.jpg');
    return;
  }
  if (what === 'lloc') {
    // El lloc d'una nit: el barri demanat amb ?lloc=, amb les seves peces i els seus llums. L'heroi s'hi queda quiet,
    // i per a la captura es treuen els primers enemics: és el lloc, el que s'ha de veure.
    await fins(4.5);
    const l = await R(async (base) => {
      const { COSES, LLOCS } = await import(`${base}js/eixam-camp.js`);
      const { s } = window.rebot.EIXAM.estat();
      const B = LLOCS[s.nit].barris[new URL(location.href).searchParams.get('lloc')];
      const seves = new Set([...B.gran, ...B.petites].flat().map((c) => c[0]));
      const prop = s.coses.filter((c) => Math.hypot(c.cx - s.hero.x, c.cy - s.hero.y) < 110).map((c) => c.nom);
      return { prop, seves: prop.filter((n) => seves.has(n)).length, llums: prop.filter((n) => COSES[n].llums).length };
    }, base);
    must(l.seves >= 3, `poques coses del barri a prop: ${JSON.stringify(l)}`);
    must(l.llums >= 1, `cap llum a prop: ${JSON.stringify(l)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.s.foes.length = 0; window.rebot.steps(2); });
    await shot(`eixam-${q.get('nit')}-${q.get('lloc')}.jpg`);
    return;
  }
  if (what === 'farga') {
    // La Farga a mitja nit: només els seus enemics, la pista del primer que es veu, i les bombes, que s'emporten els del voltant
    const seus = ['caliu', 'bomba', 'espinos', 'braser', 'follet', 'espinos_gros'];
    await pilot(true);
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, pista: E.pista, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))] }; });
    must(p.nit === 'farga' && p.qui.every((t) => seus.includes(t)), `enemics d’una altra nit: ${JSON.stringify(p)}`);
    must(p.vistos.includes(p.de) && seus.includes(p.de), `la pista no es desa: ${JSON.stringify(p)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('307-eixam-farga.jpg');
    // Dues bombes i quatre calius, apartats de l'heroi perquè res més no els toqui: en caure la primera, avisa amb un cercle
    // i s'emporta els de dins; la segona, que era a tocar, peta tot seguit. Un caliu que era més enllà no rep.
    must(await fins(70, 'E.s.foes.filter((f) => f.type === "bomba" && !f.dead && f.st !== "metxa").length >= 2 && E.s.foes.filter((f) => f.type === "caliu" && !f.dead).length >= 5'), 'no surten prou bombes');
    const b = await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const h = s.hero;
      const [B1, B2] = s.foes.filter((f) => f.type === 'bomba' && !f.dead && f.st !== 'metxa').sort((u, v) => v.hpk - u.hpk);
      const C = s.foes.filter((f) => f.type === 'caliu' && !f.dead).slice(0, 5);
      const [x, y] = [h.x + 190, h.y + 60];
      const posa = (e, dx, dy) => Object.assign(e, { x: x + dx, y: y + dy, kx: 0, ky: 0, stun: 4 });
      posa(B1, 0, 0);
      posa(B2, 20, 0);
      C.slice(0, 4).forEach((c, i) => posa(c, Math.cos(i * 1.6 + 2) * 15, Math.sin(i * 1.6 + 2) * 15));
      posa(C[4], 86, 0);
      const k0 = s.kills;
      X.fereix(s, B1, 9999, { raw: true });
      window.grup = { B1, B2, C, k0 };
      return { mort: B1.dead, avisos: s.marks.filter((m) => m.k === 'bomba' && m.foes > 0).length };
    }, base);
    must(b.mort && b.avisos === 1, `la bomba no avisa: ${JSON.stringify(b)}`);
    must(await fins(0.4, 'window.grup.C.slice(0, 4).some((c) => c.dead)') === false, 'esclata sense donar temps');
    must(await fins(1, 'window.grup.C.slice(0, 4).every((c) => c.dead) && window.grup.B2.dead'), 'la bomba no s’emporta els del voltant');
    await fins(1.2, 'E.s.marks.every((m) => m.k !== "bomba")');
    const c = await R(() => { const { s } = window.rebot.EIXAM.estat(); const g = window.grup; return { testimoni: !g.C[4].dead, morts: s.kills - g.k0 }; });
    must(c.testimoni && c.morts >= 6, `les bombes: ${JSON.stringify(c)}`);
    // Al costat de l'heroi: una bomba amb la metxa encesa i enemics a dins del cercle
    const cond = 'E.s.foes.some((b) => b.type === "bomba" && !b.dead && b.st === "metxa" && b.wait < 0.3 && Math.hypot(b.x - E.s.hero.x, b.y - E.s.hero.y) < 70 && E.s.foes.filter((f) => !f.dead && f !== b && Math.hypot(f.x - b.x, f.y - b.y) < 30).length >= 3)';
    let vist = false;
    for (let i = 0; i < 12 && !(vist = await fins(15, cond)); i++) if (await obert()) break;
    must(vist, 'cap bomba encesa enmig dels altres, en tres minuts');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('308-eixam-bomba.jpg');
    return;
  }
  if (what === 'forjador') {
    // El Forjador: entra caminant i pica amb el martell; a mitja vida es posa roent i gairebé no rep mal fins que una de les seves
    // bombes li peta a tocar i l'esquerda. Vençut, es fa de dia a la Farga.
    await pilot(true);
    must(await fins(12, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.35'), 'el Forjador no pica');
    const f = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { type: s.boss.type, clos: !!s.arena, r: s.boss.mark.r }; });
    must(f.type === 'forjador' && !f.clos && f.r > 20, `el Forjador: ${JSON.stringify(f)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-forjador-martell.jpg');
    must(await fins(3, 'E.s.brases.some((b) => b.crater)'), 'el martell no deixa cap cràter');
    // A mitja vida es posa roent: el mateix cop li fa menys d'un terç
    const mal = () => R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const a = s.boss.hp;
      X.fereix(s, s.boss, 100, { raw: true });
      return Math.round(a - s.boss.hp);
    }, base);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 40; });
    const fred = await mal();
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(3, 'E.s.boss.roent'), 'no es posa roent');
    const roent = await mal();
    must(fred === 100 && roent === 30, `roent rep ${roent} de ${fred}`);
    await fins(0.8);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('309-eixam-forjador.jpg');
    // Llança bombes: si una li peta al costat, l'esquerda; s'atura, es refreda i rep de valent
    const aprop = 'E.s.foes.some((f) => f.type === "bomba" && !f.dead && Math.hypot(f.x - E.s.boss.x, f.y - E.s.boss.y) < 38)';
    must(await fins(14, aprop), 'el Forjador no llança bombes');
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const B = s.boss;
      const b = s.foes.filter((f) => f.type === 'bomba' && !f.dead).sort((u, v) => Math.hypot(u.x - B.x, u.y - B.y) - Math.hypot(v.x - B.x, v.y - B.y))[0];
      X.fereix(s, b, 9999, { raw: true });
    }, base);
    must(await fins(1.5, 'E.s.boss.daze > 0 && !E.s.boss.roent && E.s.boss.fred > 0'), 'la bomba no esquerda el Forjador');
    const esquerdat = await mal();
    must(esquerdat === 140, `esquerdat rep ${esquerdat}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-forjador-esquerdat.jpg');
    // Al cap d'una estona es torna a escalfar
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; });
    must(await fins(9, 'E.s.boss.roent'), 'no es torna a escalfar');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; s.boss.roent = false; s.boss.hp = 1; });
    await fins(25);
    must(await obert(), 'la nit no s’acaba');
    await page.waitForTimeout(900);
    must(/S’ha fet de dia/.test(await page.locator('.vel.on').innerText()), 'no surt el resultat bo');
    must(await R(() => { const { save } = window.rebot; return save.stats.albes === 1 && save.rec.nits.farga.a > 0 && save.rec.nits.farga.f === 6 && !save.rec.alba; }), 'no es desa el rècord de la Farga');
    await shot('eixam-farga-alba.jpg');
    return;
  }
  if (what === 'fet') {
    // El que passa a mitja nit (?fet=cofre): avisa amb el seu nom i la seva icona, es veu mentre dura i s'acaba.
    const id = q.get('fet');
    const NOM = { cofre: 'Ha caigut un cofre', cuques: 'Un riu de cuques', lluna: 'Lluna roja', setge: 'T’envolten', garsa: 'Una garsa lladre', difunts: 'Toc de difunts', cor: 'Cor de gripaus', cendra: 'Pluja de cendra' };
    const FOTO = { cofre: '317-eixam-fet-cofre.jpg', lluna: '318-eixam-fet-lluna.jpg', garsa: '319-eixam-fet-garsa.jpg', cendra: '320-eixam-fet-cendra.jpg', difunts: '321-eixam-fet-difunts.jpg', cuques: '322-eixam-fet-cuques.jpg' };
    const foto = async (nom = FOTO[id] || `eixam-fet-${id}.jpg`) => {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.steps(2); });
      await shot(nom);
    };
    const mira = (codi) => R((c) => (0, eval)(`(E) => (${c})`)(window.rebot.EIXAM.estat()), codi);
    await pilot(true);
    // Que no sigui la primera nit (no surten les pistes de com es juga) i que l'heroi aguanti: aquí es mira el fet, no si se'n surt
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.hero.hp = E.s.hero.maxHp = 12;
      E.s.revives = 9;
    });
    // L'avís: primer el nom de la nit i tot seguit el del fet, amb la seva icona
    must(await fins(2, `E.avis && E.avis.text === ${JSON.stringify(NOM[id])}`), `no avisa de ${id}`);
    const a = await mira('({ id: E.s.fets.ara && E.s.fets.ara.id, icones: E.avis.icones, sub: E.avis.sub, n: E.s.fets.n })');
    must(a.id === id && a.n === 1 && a.icones.length === 1 && a.sub, `l’avís de ${id}: ${JSON.stringify(a)}`);
    await R(() => window.rebot.steps(22));
    await shot(`eixam-fet-${id}-avis.jpg`);
    if (id === 'cofre') {
      // Un cofre lluny, que es veu amb una columna de llum; en acostar-s'hi, l'emboscada surt de terra
      must(await mira('E.s.picks.filter((p) => p.fet).length === 1'), 'no hi ha cofre');
      must(await fins(40, 'E.s.fets.ara && E.s.fets.ara.obert'), 'no hi ha emboscada');
      must(await mira('E.s.foes.filter((e) => e.neix > 0).length >= 5'), 'ningú no surt de terra');
      await R(() => window.rebot.steps(14));
      await foto();
      must(await fins(40, '!E.s.fets.ara'), 'el cofre no s’acaba');
      must(await mira('!E.s.picks.some((p) => p.fet)'), 'el cofre encara hi és');
    } else if (id === 'cuques') {
      // Trenta cuques en filera; si el riu passa a tocar, alguna ja pot ser a la butxaca
      const riu = await mira('[E.s.gems.filter((g) => g.riu).length, E.s.fets.ara && E.s.fets.ara.id]');
      must(riu[0] >= 20 && riu[0] <= 30 && riu[1] === 'cuques', `no hi ha riu: ${JSON.stringify(riu)}`);
      const xp = await mira('E.s.level + E.s.xp / E.s.need');
      await R(() => window.rebot.steps(50));
      await foto();
      must(await fins(27, '!E.s.fets.ara'), 'el riu no s’acaba');
      must((await mira('E.s.level + E.s.xp / E.s.need')) > xp + 0.3 && (await mira('!E.s.gems.some((g) => g.riu && !g.on)')), 'el riu no dona llum');
    } else if (id === 'lluna') {
      must(await fins(3, 'E.lluna > 0.9'), 'la nit no es torna roja');
      await foto();
      must(await fins(25, '!E.s.fets.ara'), 'la lluna roja no s’acaba');
      must(await fins(4, 'E.lluna < 0.05'), 'la nit es queda roja');
    } else if (id === 'setge') {
      const n = await mira('E.s.foes.length');
      must(await mira('E.s.fets.ara.avis > 0'), 'l’encerclament no avisa');
      must(await fins(3, 'E.s.fets.ara && E.s.fets.ara.avis == null'), 'no es tanquen');
      must((await mira('E.s.foes.length')) >= n + 10, 'no surten prou enemics');
      await R(() => window.rebot.steps(30));
      await foto();
      must(await fins(14, '!E.s.fets.ara'), 'l’encerclament no s’acaba');
    } else if (id === 'garsa') {
      // Vola amb la bossa, es posa a terra i, si la toquen prou, s'espanta i li cau una moneda
      const g = 'E.s.foes.find((e) => e.type === "garsa" && !e.dead)';
      must(await mira(`${g}.st === 'vola'`), 'la garsa no vola');
      const aVista = `Math.abs(${g}.x - E.cam.x) < E.w - 14 && Math.abs(${g}.y - E.cam.y) < E.h - 40`;
      must(await fins(12, `${g} && ${g}.st === 'posa' && ${aVista}`), 'la garsa no es posa a terra a la vista');
      await foto();
      await R(() => window.rebot.steps(60));
      must(await fins(8, `${g} && ${g}.st === 'vola' && ${aVista}`), 'la garsa no torna a volar');
      await foto('eixam-fet-garsa-vol.jpg');
      must(await fins(30, '!E.s.fets.ara'), 'la garsa no se’n va');
      must(await mira('!E.s.foes.some((e) => e.type === "garsa" && !e.dead)'), 'la garsa encara hi és');
    } else if (id === 'difunts') {
      must(await mira('E.s.marks.filter((m) => m.k === "tomba").length >= 5'), 'no hi ha cap tomba que s’obri');
      must(await fins(2.4, 'E.s.foes.filter((e) => e.type === "calavera" && e.neix > 0).length >= 2'), 'no s’aixeca ningú');
      await foto();
      must(await fins(12, '!E.s.fets.ara'), 'el toc de difunts no s’acaba');
    } else if (id === 'cor') {
      must(await mira('E.s.fets.ara.n >= 5'), 'no surt cap gripau');
      // Perquè arribin a raucar, que l'heroi gairebé no els faci res
      await R(() => { window.rebot.EIXAM.estat().s.power = 0.02; });
      must(await fins(8, 'E.s.foes.filter((e) => e.type === "gripau" && e.st === "avis").length >= 1 && E.s.foes.filter((e) => e.type === "gripau" && Math.hypot(e.x - E.s.hero.x, e.y - E.s.hero.y) < 70).length >= 5'), 'no rauquen');
      await foto();
      must(await fins(16, '!E.s.fets.ara'), 'el cor de gripaus no s’acaba');
    } else if (id === 'cendra') {
      must(await fins(4, 'E.s.marks.filter((m) => m.k === "cendra").length >= 2 && E.s.brases.length >= 2'), 'no cau cendra');
      await foto();
      must(await fins(12, '!E.s.fets.ara'), 'la pluja de cendra no s’acaba');
    }
    // Acabat, el següent no ve tot seguit, i la nit continua
    const z = await mira('({ espera: E.s.fets.espera, fase: E.s.phase, n: E.s.fets.n })');
    must(z.espera > 40 && z.fase === 'joc' && z.n === 1, `després de ${id}: ${JSON.stringify(z)}`);
    return;
  }
  if (what === 'nit') {
    await pilot(true);
    for (let i = 0; i < 30 && !(await obert()); i++) await fins(30);
    const r = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { fase: s.phase, t: Math.round(s.t), lit: s.lit, nivell: s.level }; });
    must(['fi', 'mort'].includes(r.fase), `la nit no s’acaba: ${JSON.stringify(r)}`);
    must(r.nivell >= 8, `poc nivell: ${JSON.stringify(r)}`);
    must(await R(() => window.rebot.save.stats.nits === 1), 'la nit no es compta');
    return;
  }
  if (what === 'textos') {
    // Totes les pantalles del mode en un idioma (o amb la lletra més grossa), i que res no surti de lloc ni quedi sense traduir
    const falten = async (on) => {
      const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
      must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
      const f = await cap();
      must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
    };
    await pilot(false);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.pending = 1; window.rebot.steps(1); });
    await page.waitForTimeout(500);
    await falten('tria');
    await shot(`eixam-${q.get('idioma') || 'gran'}-tria.jpg`);
    await page.locator('.vel.on .carta.eix').first().click();
    await page.waitForTimeout(400);
    await R(() => { const l = window.rebot.EIXAM.estat().s.lamps.find((o) => !o.lit); l.fill = l.need; });
    await fins(3);
    await page.waitForTimeout(450);
    await falten('fornal');
    await shot(`eixam-${q.get('idioma') || 'gran'}-fornal.jpg`);
    await page.locator('.vel.on .boto').last().click();
    await fins(1);
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await falten('pausa');
    await page.click('.vel.on .motxilla');
    await page.waitForTimeout(400);
    await falten('llista');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    await R(() => window.rebotBack());
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => ({ x: 0, y: 0 }); E.s.hero.maxHp = E.s.hero.hp = 1; E.s.hero.baseHp = 1; for (const a of E.s.slots) a.shield = false; E.s.slots.length = 1; });
    for (let i = 0; i < 6 && !/fanals|faroles|lamps/.test((await obert()) ? await page.locator('.vel.on').innerText() : ''); i++) {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.s.pending = 0; const v = document.querySelector('.vel.on'); if (v && v.querySelector('.eixam-tria')) v.querySelector('.carta').click(); });
      await page.waitForTimeout(350);
      await fins(40);
    }
    await page.waitForTimeout(700);
    await falten('resultat');
    await shot(`eixam-${q.get('idioma') || 'gran'}-resultat.jpg`);
  }
};
