// Com arriben els dibuixos: amb la connexió lenta (la barra), sense (l'avís, i que es torna a provar), el pas d'un mapa a l'altre que s'espera, el
// viatge desat en obrir el joc i la qualitat del dibuix. Aquí es frena o es talla la xarxa expressament, i per això els errors de xarxa no compten.
//   node tools/play.cjs tools/guions/carrega.cjs "captura=lent" 360 760 2
//   node tools/play.cjs tools/guions/carrega.cjs "captura=lent&idioma=en&text=2" 360 640 1
//   node tools/play.cjs tools/guions/carrega.cjs "captura=lent&rebots=si" 360 760 1
//   node tools/play.cjs tools/guions/carrega.cjs "captura=sense" 360 760 2
//   node tools/play.cjs tools/guions/carrega.cjs "captura=pas&mode=eixam&seed=4&portal=si&fanals=4&nivell=20&hp=60&arts=orbes:3,tall:3&fet=no&fons=no" 360 760 2
//   node tools/play.cjs tools/guions/carrega.cjs "captura=pas&mode=eixam&nit=farga&seed=4&portal=si&fanals=4&nivell=30&hp=60&arts=orbes:3,tall:3&fet=no&fons=no&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/carrega.cjs "captura=represa" 360 760 1
//   node tools/play.cjs tools/guions/carrega.cjs "captura=qualitat" 360 760 2
//   node tools/play.cjs tools/guions/carrega.cjs "captura=qualitat&idioma=es&text=2" 360 640 1
const { rebots, juga } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const Q = new URL(page.url()).searchParams;
  const what = Q.get('captura');
  const lang = Q.get('idioma') || 'ca';
  const small = page.viewportSize().height < 700;
  const snap = async (name) => {
    if (!small) await shot(name);
  };
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const enJoc = () => R(() => { const E = window.rebot.EIXAM.estat(); return !!E || window.rebot.g.mode === 'run' || !!(window.rebot.g.run); });
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(500);
  // A partir d'ara, els dibuixos passen per aquí: `xarxa.com` diu què se'n fa. Els de la pantalla d'inici arriben sempre.
  const xarxa = { com: 'passa', espera: [] };
  await page.route('**/assets/art/*.webp', async (r) => {
    const f = r.request().url().split('/').pop().split('.')[0];
    if (!/^(icones|efectes|full_(?!inici).*|camp_(?!nit).*|sala_.*|far_.*)$/.test(f) || xarxa.com === 'passa') return r.continue().catch(() => {});
    if (xarxa.com === 'talla') return r.abort('internetdisconnected');
    await new Promise((ok) => xarxa.espera.push(ok));
    return r.continue().catch(() => {});
  });
  // Torna a obrir el joc amb la xarxa així, i espera a la pantalla d'inici
  const obre = async (com) => {
    xarxa.com = com;
    await page.goto(page.url());
    await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
    await page.waitForTimeout(500);
  };
  const deixa = () => {
    xarxa.com = 'passa';
    for (const ok of xarxa.espera.splice(0)) ok();
  };
  const barra = () => R(() => { const e = document.querySelector('.espera'); return e && { text: e.textContent, w: +(/scaleX\(([\d.]+)/.exec(e.querySelector('i').style.transform) || [0, 0])[1], r: e.getBoundingClientRect().toJSON() }; });
  const dit = { ca: ['Carregant', 'Sense connexió'], es: ['Cargando', 'Sin conexión'], en: ['Loading', 'No connection'], ko: ['불러오는 중', '연결이 끊겼습니다'] }[lang];

  if (what === 'lent') {
    // Es toca «Juga» i encara falten dibuixos: hi ha una barra que avança, i la partida comença quan ja hi són tots
    await obre('atura');
    if (Q.get('rebots')) await rebots(page);
    else await juga(page);
    await page.waitForFunction(() => document.querySelector('.espera'), null, { timeout: 6000 });
    await page.waitForTimeout(900);
    const a = await barra();
    must(a.text.includes(dit[0]), `la barra diu «${a.text}»`);
    must(a.r.left >= 0 && a.r.right <= 360.5 && a.r.bottom <= page.viewportSize().height, `la barra surt de la pantalla: ${JSON.stringify(a.r)}`);
    must(!(await enJoc()), 'la partida ha començat sense els dibuixos');
    if (!Q.get('rebots')) await snap('407-carrega-lenta.png');
    // N'arriben uns quants: la barra ha d'avançar
    for (const ok of xarxa.espera.splice(0, 3)) ok();
    let b = null;
    for (let i = 0; i < 25 && !(b && b.w > a.w); i++) { // amb l'ordinador ple, els dibuixos triguen a llegir-se
      await page.waitForTimeout(200);
      b = await barra();
    }
    must(b && b.w > a.w, `la barra no avança: ${a.w} i ${b && b.w}`);
    deixa();
    await page.waitForFunction(() => window.rebot.EIXAM.estat() || window.rebot.g.run, null, { timeout: 15000 });
    await page.waitForTimeout(400);
    must(!(await barra()), 'la barra s’hi ha quedat');
    return;
  }

  if (what === 'sense') {
    // Sense connexió: es diu, no es penja, i quan torna es comença sol
    await obre('talla');
    await juga(page);
    await page.waitForFunction((t) => { const e = document.querySelector('.espera'); return e && e.textContent.includes(t); }, dit[1], { timeout: 15000 });
    must(!(await enJoc()), 'la partida ha començat sense els dibuixos');
    await page.waitForTimeout(500);
    await snap('408-sense-connexio.png');
    deixa();
    await page.waitForFunction(() => window.rebot.EIXAM.estat() || window.rebot.g.run, null, { timeout: 20000 });
    must(!(await barra()), 'l’avís s’hi ha quedat');
    return;
  }

  if (what === 'pas') {
    // Es travessa el portal i els dibuixos de l'altre mapa no han arribat: s'espera al pas, i no es pot saltar
    xarxa.com = 'atura';
    await R(() => {
      window.rebot.manual(true);
      const E = window.rebot.EIXAM.estat();
      E.auto = (S, L) => L[0];
      E.pilot = (s) => { const P = s.portal; const d = P ? Math.hypot(P.x - s.hero.x, P.y - s.hero.y) || 1 : 1; return P ? { x: (P.x - s.hero.x) / d, y: (P.y - s.hero.y) / d } : { x: 0, y: 0 }; };
    });
    let pas = false;
    for (let i = 0; i < 40 && !pas; i++) pas = await R(() => { window.rebot.steps(30); return !!window.rebot.EIXAM.estat().pas; });
    must(pas, 'no ha travessat el portal');
    const abans = await R(() => window.rebot.EIXAM.estat().s.mapa);
    await R(() => { for (let i = 0; i < 20; i++) window.rebot.steps(30); });
    const E1 = await R(() => { const E = window.rebot.EIXAM.estat(); return { pas: !!E.pas, espera: E.pas && E.pas.espera, t: E.pas && E.pas.t }; });
    must(E1.pas && E1.espera, `havia d’esperar els dibuixos: ${JSON.stringify(E1)}`);
    await page.mouse.click(180, 400);
    await R(() => window.rebot.steps(60));
    must(await R(() => !!window.rebot.EIXAM.estat().pas), 's’ha pogut saltar sense els dibuixos');
    await snap('409-pas-que-espera.png');
    deixa();
    let ja = false;
    for (let i = 0; i < 60 && !ja; i++) {
      await page.waitForTimeout(150);
      ja = await R(() => { window.rebot.steps(10); return !window.rebot.EIXAM.estat().pas; });
    }
    must(ja, 'no ha passat quan els dibuixos ja hi eren');
    must((await R(() => window.rebot.EIXAM.estat().s.mapa)) === abans, 'i ha canviat de mapa');
    // I tot el que s'ha de veure hi és
    await R(() => window.rebot.steps(120));
    await snap('410-despres-del-pas.png');
    return;
  }

  if (what === 'represa') {
    // Un viatge desat al segon mapa: en obrir el joc es demana el que li cal, i res dels altres mapes abans de començar
    await juga(page);
    await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 15000 });
    await R(() => {
      window.rebot.manual(true);
      const G = window.rebot.EIXAM;
      const E = G.estat();
      E.s.hero.hp = E.s.hero.maxHp = 50;
      window.rebot.steps(60);
    });
    // Es desa com si ja fos al Pantà
    await R(async () => {
      const G = window.rebot.EIXAM;
      G.guarda();
      const o = JSON.parse(localStorage.getItem('rebot.nit.v1'));
      o.nit = 'panta';
      o.mapa = 1;
      localStorage.setItem('rebot.nit.v1', JSON.stringify(o));
      window.rebot.EIXAM.estat().o.guarda = null; // que en sortir no ho torni a desar
    });
    await page.unroute('**/assets/art/*.webp');
    const demanats = [];
    page.on('request', (r) => { const m = /art\/([a-z_0-9]+)\.webp/.exec(r.url()); if (m) demanats.push(m[1]); });
    await page.goto(page.url());
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat() && !document.getElementById('carrega'), null, { timeout: 20000 });
    must((await R(() => window.rebot.EIXAM.estat().s.nit)) === 'panta', 'no s’ha reprès al Pantà');
    const primers = demanats.slice(0, 12).join(' ');
    must(demanats.includes('camp_panta') && demanats.some((f) => f.startsWith('full_panta')), `hi falten els del Pantà: ${primers}`);
    const cem = demanats.findIndex((f) => f.startsWith('full_cementiri') || f === 'camp_nit');
    must(cem < 0 || cem > demanats.indexOf('camp_panta'), `ha demanat el Cementiri primer: ${primers}`);
    return;
  }

  if (what === 'qualitat') {
    // Als ajustos: cada toc, la següent; es nota de seguida i es recorda
    const noms = { ca: ['Automàtica', 'Alta', 'Mitjana', 'Lleugera'], es: ['Automática', 'Alta', 'Media', 'Ligera'], en: ['Automatic', 'High', 'Medium', 'Low'], ko: ['자동', '높음', '중간', '낮음'] }[lang];
    await page.click('.camp .menu');
    await page.waitForTimeout(400);
    const llegeix = () => R(() => ({ text: document.querySelector('.fila.dibuix b').textContent, w: document.querySelector('canvas').width }));
    const L = [await llegeix()];
    if (lang === 'ca') await snap('411-qualitat-del-dibuix.png');
    for (let i = 0; i < 4; i++) {
      await page.click('.fila.dibuix');
      await page.waitForTimeout(250);
      L.push(await llegeix());
    }
    must(L.map((x) => x.text).join() === [...noms, noms[0]].join(), `diu ${L.map((x) => x.text).join()}`);
    const dpr = await R(() => window.devicePixelRatio);
    must(L[3].w < L[1].w || dpr <= 1.5, `la lleugera no dibuixa més petit: ${L.map((x) => x.w).join()}`);
    await page.click('.fila.dibuix');
    await page.click('.fila.dibuix');
    await page.waitForTimeout(200);
    // Es recorda en tornar a obrir el joc
    await page.unroute('**/assets/art/*.webp');
    await page.goto(page.url());
    await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
    await page.waitForTimeout(500);
    must((await R(() => window.rebot.save.opts.dibuix)) === 'mitjana', 'no s’ha desat');
    const W = await R(() => document.querySelector('canvas').width);
    must(W === L[2].w, `en tornar a obrir no hi és: ${W} i ${L[2].w}`);
    return;
  }
  throw new Error(`captura desconeguda: ${what}`);
};
// La xarxa que es talla expressament deixa errors a la consola del navegador: no són del joc
module.exports.tolera = /ERR_INTERNET_DISCONNECTED/;
