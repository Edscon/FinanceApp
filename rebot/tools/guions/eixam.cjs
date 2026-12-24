// L'Eixam, el mode sense rebots: la porta, la tria, la fornal, la pantalla plena, el cap final, la nit desada i la nit del Pantà.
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
    // La tria de nit: el Pantà és tancat fins que es fa de dia al Cementiri (?alba=cementiri)
    const oberta = !!q.get('alba');
    await page.waitForTimeout(500);
    await page.click('.ala.modes');
    await page.waitForTimeout(700);
    const carta = page.locator('.mapa[data-id=eixam]');
    const nits = () => carta.locator('.nits .nivel').evaluateAll((L) => L.map((e) => [e.dataset.nit, e.disabled, e.classList.contains('actiu')]));
    const a = await nits();
    must(a.length === 2 && a[0][0] === 'cementiri' && !a[0][1] && a[0][2] && a[1][0] === 'panta' && a[1][1] === !oberta, `les nits: ${JSON.stringify(a)}`);
    const diu = await carta.innerText();
    must(!/aviat/.test(diu), `encara diu «aviat»: ${diu}`);
    must(/Fes-hi de dia per obrir El Pantà/.test(diu) === !oberta, `no diu com s’obre el Pantà: ${diu}`);
    const dins = async (nit) => {
      // Entra i mira quina nit és i qui hi ha
      await carta.locator('.boto').click();
      await page.waitForTimeout(500);
      if (!(await R(() => window.rebot.g.mode === 'eixam'))) await page.click('.boto.baixa');
      await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
      const e = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { nit: s.nit, qui: [...new Set(s.foes.map((f) => f.type))].join() }; });
      must(e.nit === nit && e.qui === (nit === 'panta' ? 'gripau' : 'rata'), `no és ${nit}: ${JSON.stringify(e)}`);
    };
    if (!oberta) {
      await shot('eixam-nits-tancada.jpg');
      await dins('cementiri');
      return;
    }
    await carta.locator('.nivel[data-nit=panta]').click();
    await page.waitForTimeout(600);
    const b = await nits();
    must(b[1][2] && !b[0][2], `el Pantà no queda triat: ${JSON.stringify(b)}`);
    must(/Gripaus/.test(await carta.innerText()), 'no explica el Pantà');
    must(await R(() => window.rebot.save.nit === 'panta'), 'la nit triada no es desa');
    await shot('304-eixam-nits.jpg');
    await dins('panta');
    await page.waitForTimeout(1600);
    await shot('eixam-panta-inici.jpg');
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
