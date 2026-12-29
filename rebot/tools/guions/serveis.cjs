// Els serveis de Google, amb una aplicació de mentida al lloc de la d'Android (window.RebotApp, vegeu web/js/aplicacio.js): les compres, els anuncis, la
// partida al compte, el rànquing i els amics, amb tot el que hi pot anar malament.
//   node tools/play.cjs tools/guions/serveis.cjs "captura=compres&dia=20000&nits=3&granats=715&safirs=560" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=compres&dia=20000&nits=3&granats=715&safirs=560&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/serveis.cjs "captura=preus&dia=20000&nits=3&idioma=en" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=preus&dia=20000&nits=3&idioma=ko&text=2" 320 640 1
//   node tools/play.cjs tools/guions/serveis.cjs "captura=passis&dia=20816&nits=3" 360 760 1
//   node tools/play.cjs tools/guions/serveis.cjs "captura=anuncis&dia=20000&nits=3&granats=15" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=ajustos&dia=20000&nits=3" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=ajustos&dia=20000&nits=3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/serveis.cjs "captura=ajustos&dia=20000&nits=3&idioma=es" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=compte&dia=20000&entrada=si" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=dues&dia=20000&nits=3" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=dues&dia=20000&nits=3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/serveis.cjs "captura=gent&dia=20816&nits=3&arena=412,escuder,1" 360 760 2
//   node tools/play.cjs tools/guions/serveis.cjs "captura=amic&dia=20000&nits=3" 360 760 2
const { confirma } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

// L'aplicació de mentida. El que sap Google es queda a localStorage, i així hi és després de tornar a obrir el joc. `fals.que` diu què ha de passar
const fals = () => {
  const G = JSON.parse(localStorage.getItem('fals') || '{"comprats":[],"nuvol":"","n":0}');
  const desa = () => localStorage.setItem('fals', JSON.stringify(G));
  window.fals = { G, desa, que: { compra: 'pagat', anunci: 'vist', nuvol: true, llista: true }, cridades: [] };
  const Q = window.fals.que;
  const MILIONS = { safirs1: 1190000, guardiola: 5990000 };
  // Un preu com l'escriu Google Play a cada país
  const MON = { USD: ['en-US', 1.1], KRW: ['ko-KR', 1600], JPY: ['ja-JP', 170], COP: ['en-CO', 4600], IDR: ['id-ID', 18500], CHF: ['de-CH', 0.95] };
  const enMoneda = (eur, c) => new Intl.NumberFormat(MON[c][0], { style: 'currency', currency: c, currencyDisplay: c === 'COP' ? 'code' : 'symbol' }).format(eur * MON[c][1]);
  const fa = {
    preus: ({ ids }) => (Q.preus === 'cap' ? null : Q.preus ? { preus: Object.fromEntries(ids.map((id) => [id, { t: enMoneda(Q.base ? Q.base[id].eur : 104.99, Q.preus), m: 1, c: Q.preus }])) } : { preus: Object.fromEntries(ids.map((id) => [id, { t: `${((MILIONS[id] || 6490000) / 1e6).toFixed(2).replace('.', ',')} €`, m: MILIONS[id] || 6490000, c: 'EUR' }])) }),
    compra: ({ id }) => {
      if (Q.compra === 'cancelat' || Q.compra === 'error') return { estat: Q.compra };
      const x = { id, rebut: `r${++G.n}`, quan: +new URLSearchParams(location.search).get('dia') * 864e5, guardat: false, pendent: Q.compra === 'pendent' };
      if (Q.compra === 'talla') Q.mut = true; // es paga, i el joc es tanca abans de saber-ho
      G.comprats.push(x);
      desa();
      return x.pendent ? { estat: 'pendent' } : { estat: 'pagat', rebut: x.rebut, quan: x.quan };
    },
    pendents: () => ({ L: G.comprats.filter((x) => !x.pendent) }),
    guarda: ({ rebut }) => {
      for (const x of G.comprats) if (x.rebut === rebut) x.guardat = true;
      desa();
      return { be: true };
    },
    consumeix: ({ rebut }) => {
      if (Q.consumeix === 'falla') return null;
      G.comprats = G.comprats.filter((x) => x.rebut !== rebut);
      desa();
      return { be: true };
    },
    prepara: () => ({ pot: true, privacitat: true }),
    anunci: () => ({ vist: Q.anunci === 'vist', cap: Q.anunci === 'cap' }),
    privacitat: () => ({ be: true }),
    entra: () => ({ nom: 'Foguera' }),
    nuvol: () => (Q.nuvol ? { text: G.nuvol } : null),
    desa: ({ text }) => {
      G.nuvol = text;
      desa();
      return { be: true };
    },
    puntua: () => ({ be: true }),
    llista: () => (Q.llista ? { L: [...Array(25)].map((_, i) => ({ n: i + 1, name: `Jugador ${i + 1}`, v: 1490 - i * 17, h: i % 2 ? 'roc' : 'res', jo: false })).concat({ n: 412, name: 'Foguera', v: 412, h: 'escuder', jo: true }) } : null),
    codi: () => ({ be: true }),
    oblida: () => (Q.oblida === 'falla' ? null : { be: true }),
    privadesa: () => ({ be: true }),
    amics: () => ({ n: 2 }),
    enllac: () => ({ c: Q.enllac || localStorage.getItem('fals.enllac') || '' }),
  };
  window.RebotApp = {
    sap: () => 'compres,anuncis,jocs,amics,privadesa',
    guarda: () => {},
    guardat: () => null,
    demana: (id, que, amb) => {
      window.fals.cridades.push(que);
      const x = fa[que](JSON.parse(amb));
      if (!Q.mut) setTimeout(() => window.rebotResposta(id, x ? JSON.stringify(x) : ''), que === 'compra' || que === 'anunci' ? 250 : 40);
    },
  };
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const petit = page.viewportSize().width < 360;
  const snap = (nom) => (petit ? null : shot(`${nom}${idioma ? `-${idioma}` : ''}.jpg`));
  const espera = (ms = 500) => page.waitForTimeout(ms);
  const alInici = async () => {
    await page.waitForSelector('.camp.on', { timeout: 20000 });
    await espera(900);
  };
  // Torna a obrir el joc, ara amb la partida desada i prou
  const reobre = async () => {
    await page.goto(`${page.url().split('?')[0]}?dia=${q.get('dia')}&tutorial=no${idioma ? `&idioma=${idioma}` : ''}`);
    await alInici();
  };
  const que = (o) => R((o) => void Object.assign(window.fals.que, o), o);
  const G = () => R(() => window.fals.G);
  const save = (k) => R((k) => JSON.parse(JSON.stringify(window.rebot.save[k])), k);
  const text = (sel) => page.locator(sel).last().innerText();
  // Res fora de la pantalla ni cap text tallat
  const be = async (on, sel) => {
    const dolents = await R((sel) => {
      const L = [];
      for (const e of document.querySelectorAll(sel)) {
        if (e.tagName === 'IMG' || e.tagName === 'CANVAS') continue;
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < -0.5 || r.right > innerWidth + 0.5) L.push(`${e.className || e.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}`);
        if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector('canvas, svg') && getComputedStyle(e).display !== 'inline') L.push(`${e.className || e.tagName}: no hi cap «${e.textContent}»`);
      }
      return L;
    }, sel);
    must(!dolents.length, `${on}: ${JSON.stringify(dolents.slice(0, 4))}`);
  };
  const botiga = async (sub) => {
    if (!(await page.locator('.apartats').count())) await page.click('.pestanya[data-va=botiga]');
    await espera();
    await page.click(`.apartats [data-sub=${sub}]`);
    await espera();
  };
  const sense = async (on) => {
    const L = (await R(() => window.rebot.I18N.missing())).filter((t) => !/^Rebot( |$)|^Google Play Games$|^(Català|Castellano|Español|English|한국어)$/.test(t));
    must(!L.length, `${on}, sense traduir: ${JSON.stringify(L.slice(0, 8))}`);
  };
  const tanca = async () => {
    await page.locator('.fitxa-obj .creu, .fitxa-obj button').last().click();
    await espera();
  };
  const compra = async (id) => {
    const b = page.locator(`[data-producte=${id}]`).first();
    await b.scrollIntoViewIfNeeded();
    await b.click();
    await espera(800);
  };

  if (what !== 'compte') await alInici();
  await guions[what]({ page, R, snap, espera, reobre, alInici, que, G, save, text, be, botiga, compra, sense, tanca, idioma });
};

const guions = {
  // La moneda de cada país: el joc ensenya el preu tal com el diu Google Play, hi cap sempre i, si encara no se sap, no se n'inventa cap en euros
  async preus({ page, R, snap, espera, be, botiga, que, idioma }) {
    const llocs = async (c) => {
      await botiga('monedes');
      await be(`monedes, ${c}`, '[data-producte], [data-producte] *:not(canvas):not(svg):not(path)');
      const L = await page.locator('[data-producte]').allInnerTexts();
      await botiga('avui').catch(() => {});
      return L;
    };
    const demana = (c, deDebo = false) => R(async ([base, c, deDebo]) => {
      window.fals.que.preus = c;
      const [C, P, U] = await Promise.all(['compres', 'productes', 'ui'].map((x) => import(`${base}js/${x}.js`)));
      window.fals.que.base = deDebo && P.PRODUCTES; // si no, tots com el més car, que és el que ha de cabre
      P.posaPreus({});
      await C.demanaPreus();
      U.hubRefresh();
    }, [page.url().split('index.html')[0], c, deDebo]);
    for (const [c, re] of [['USD', /^\$/], ['KRW', /^₩/], ['JPY', /^[¥￥]/], ['COP', /^COP/], ['IDR', /^Rp/], ['CHF', /CHF/], ['cap', /^…$/]]) {
      await demana(c);
      await espera(200);
      const L = await llocs(c);
      must(L.length >= 9 && L.every((t) => re.test(t.trim())), `${c}: ${L.join(' | ')}`);
      if (c === (idioma === 'ko' ? 'KRW' : 'USD')) {
        await demana(c, true);
        await botiga('monedes');
        await snap('serveis-preus');
      }
    }
  },
  // Pagar, cancel·lar, pagar més tard, un error i un joc que es tanca just després de pagar: no es perd res ni es dona dos cops
  async compres({ page, snap, espera, reobre, que, G, save, text, be, botiga, compra, sense, tanca, R }) {
    await botiga('monedes');
    must(/6,49/.test(await text('[data-producte=safirs2]')) && /1,19/.test(await text('[data-producte=safirs1]')), 'el preu no és el de Google Play');
    must(!(await page.locator('.gerra, .cofre-gran, .de-tres').filter({ hasText: '€' }).count()), 'els preus en safirs no han de dir res en euros');
    await be('monedes', '.camp .mig *');
    await sense('monedes');
    await snap('serveis-monedes');
    const abans = await save('safirs');
    await compra('safirs1');
    const un = (await save('safirs')) - abans;
    must(un > 0, 'no s’ha donat el que s’ha comprat');
    await snap('serveis-comprat');
    await confirma(page);
    await espera(300);
    must(!(await G()).comprats.length && !(await save('rebuts')).length, 'la compra no s’ha tancat amb Google');
    // Cancel·lar no diu res
    await que({ compra: 'cancelat' });
    await compra('safirs2');
    must(!(await page.locator('.fitxa-obj').count()) && (await save('safirs')) === abans + un, 'cancel·lar ha fet alguna cosa');
    // Un error ho diu, i no dona res
    await que({ compra: 'error' });
    await compra('safirs2');
    must((await page.locator('.fitxa-obj').count()) === 1, 'un error no diu res');
    await be('error', '.fitxa-obj *');
    await tanca();
    // Es paga més tard: ho diu, i arriba quan Google ho cobra, encara que el joc ja sigui obert
    await que({ compra: 'pendent' });
    await compra('safirs2');
    must((await save('safirs')) === abans + un, 's’ha donat abans de cobrar');
    await be('pendent', '.fitxa-obj *');
    await snap('serveis-pendent');
    await sense('pendent');
    await tanca();
    await R(() => {
      window.fals.G.comprats[0].pendent = false;
      window.fals.desa();
      window.rebotPagat();
    });
    await espera(400);
    const dos = await save('safirs');
    must(dos > abans + un, 'la compra pagada més tard no ha arribat');
    await page.click('.pestanya[data-va=inici]').catch(() => {});
    // Es paga i el joc es tanca abans de saber-ho: en tornar-lo a obrir, hi és
    await botiga('monedes');
    await confirma(page);
    await que({ compra: 'talla' });
    await compra('safirs2');
    must((await save('safirs')) === dos, 'encara no se’n pot saber res');
    await reobre();
    await page.waitForSelector('.vel.on .aconseguits', { timeout: 5000 });
    const tres = await save('safirs');
    must(tres > dos, 'el que s’havia pagat s’ha perdut');
    await snap('serveis-lliurat');
    await confirma(page);
    // Si Google no se n'assabenta, no es dona un altre cop
    await que({ consumeix: 'falla' });
    await botiga('monedes');
    await compra('safirs1');
    await confirma(page);
    const quatre = await save('safirs');
    must((await G()).comprats.length === 1 && (await save('rebuts')).length === 1, 'el rebut no s’ha apuntat');
    await reobre();
    await espera(400);
    must((await save('safirs')) === quatre && !(await page.locator('.vel.on').count()), 's’ha donat dos cops');
    must(!(await G()).comprats.length && !(await save('rebuts')).length, 'no s’ha acabat de tancar');
  },
  // Un passi no es consumeix mentre dura, torna en un mòbil nou, i quan s'acaba se'n pot comprar un altre
  async passis({ page, espera, reobre, G, save, compra, R }) {
    await page.click('.baner');
    await page.waitForSelector('.temporada', { timeout: 5000 });
    await espera(600);
    await compra('temp1');
    const passi = async () => JSON.stringify((await save('temp')).passi);
    const pagat = await passi();
    must((await G()).comprats[0].guardat, 'el passi no s’ha dit a Google');
    // Un mòbil nou: la partida és buida, i el passi hi torna sol
    await R(() => {
      const c = window.rebot.save.compte;
      localStorage.setItem('rebot.desat.v1', JSON.stringify({ v: 3, compte: c, stats: { nits: 1 } }));
    });
    await reobre();
    await espera(500);
    must((await page.locator('.fitxa-obj').count()) === 1, 'no diu que el passi ha tornat');
    must(/true|1/.test(await passi()) && pagat.length > 0, 'el passi no ha tornat');
    // La temporada s'acaba: el de Google es tanca i se'n pot tornar a comprar un
    await R(() => {
      window.fals.G.comprats[0].quan -= 200 * 864e5;
      window.fals.desa();
    });
    await reobre();
    await espera(500);
    must(!(await G()).comprats.length, 'el passi d’una altra temporada encara hi és');
  },
  // Vist sencer, tancat abans d'hora i cap per veure
  async anuncis({ page, snap, espera, que, save, be, botiga, sense, tanca }) {
    await botiga('monedes');
    must((await page.locator('.marca-anunci').count()) > 0, 'cap botó no porta la marca d’anunci');
    await sense('anuncis');
    await snap('serveis-anuncis');
    const b = () => page.locator('.mig .amb-anunci').first();
    const tot = async () => JSON.stringify([await save('granats'), await save('safirs'), await save('torxes')]);
    const abans = await tot();
    await que({ anunci: 'tancat' });
    await b().click();
    await espera(700);
    must((await tot()) === abans && !(await page.locator('.vel.on, .fitxa-obj').count()), 'un anunci tancat abans d’hora ha donat premi');
    await que({ anunci: 'cap' });
    await b().click();
    await espera(700);
    must((await tot()) === abans && (await page.locator('.fitxa-obj').count()) === 1, 'no diu que no n’hi ha cap');
    await be('cap anunci', '.fitxa-obj *');
    await snap('serveis-cap-anunci');
    await sense('cap anunci');
    await tanca();
    await que({ anunci: 'vist' });
    await b().click();
    await espera(900);
    must((await tot()) !== abans, 'un anunci vist no ha donat premi');
  },
  async ajustos({ page, R, snap, espera, be, sense, que, idioma }) {
    await page.click('.camp .menu');
    await page.waitForSelector('.vel.on .ajustos', { timeout: 4000 });
    await espera();
    must((await page.locator('.ajustos .fila.enllac').count()) >= 3, 'falten les compres o la privacitat');
    await be('ajustos', '.vel.on .ajustos *');
    await sense('ajustos');
    await page.locator('.ajustos .fila.enllac').last().scrollIntoViewIfNeeded();
    await snap('serveis-ajustos');
    const fila = (nom) => page.locator('.ajustos .fila.enllac').filter({ hasText: nom });
    const [anuncis, tot] = { en: ['Ad privacy', /^Privacy/], es: ['Privacidad de los anuncios', /^Privacidad(?! de)/], ko: ['광고 개인정보 설정', /^개인정보 보호/] }[idioma] || ['Privacitat dels anuncis', /^Privacitat(?! dels)/];
    await fila(anuncis).click();
    await espera(300);
    must((await R(() => window.fals.cridades)).includes('privacitat'), 'no obre la privacitat dels anuncis');
    // Què es desa i on; el text sencer; i esborrar el que hi ha a Internet: un toc pregunta, l'altre ho fa, i sense connexió es pot tornar a provar
    await page.click('.camp .menu');
    await page.waitForSelector('.vel.on .ajustos', { timeout: 4000 });
    await fila(tot).click();
    await page.waitForSelector('.vel.on .privadesa', { timeout: 4000 });
    await espera();
    must((await page.locator('.privadesa .part').count()) >= 5, 'falten serveis a la privacitat');
    await be('privacitat', '.vel.on .privadesa *');
    await sense('privacitat');
    await snap('serveis-privadesa');
    await page.locator('.privadesa > .boto').first().click();
    await espera(200);
    must((await R(() => window.fals.cridades)).includes('privadesa'), 'no obre el text sencer');
    const b = page.locator('.privadesa .esborra .boto');
    const cops = () => R(() => window.fals.cridades.filter((x) => x === 'oblida').length);
    await b.click();
    await espera(200);
    must((await cops()) === 0, 'esborra sense preguntar');
    await be('privacitat, pregunta', '.vel.on .privadesa *');
    await que({ oblida: 'falla' });
    await b.click();
    await espera(400);
    must((await cops()) === 1 && (await b.count()) === 1, 'sense connexió s’ha de poder tornar a provar');
    await que({ oblida: '' });
    await b.click();
    await espera(200);
    await b.click();
    await espera(400);
    must((await cops()) === 2 && !(await b.count()), 'no s’ha esborrat');
    await sense('privacitat, esborrat');
    await page.locator('.privadesa > .boto').last().click();
    await page.waitForSelector('.vel.on .ajustos', { timeout: 4000 });
  },
  // Un mòbil nou: s'hi entra amb el compte i la partida és la que hi havia desada. I la partida buida no la trepitja
  async compte({ page, R, espera, save, G }) {
    await page.waitForSelector('.entrada', { timeout: 20000 });
    await R(() => {
      const s = JSON.parse(JSON.stringify(window.rebot.META.newSave()));
      Object.assign(s, { safirs: 777, compte: { com: 'google', nom: 'Foguera', codi: '', n: 0, cobrats: 0, de: '' } });
      s.stats.nits = 40;
      window.fals.G.nuvol = JSON.stringify(s);
      window.fals.desa();
    });
    await espera(400);
    await page.click('.amb-google');
    await page.waitForSelector('.camp.on', { timeout: 8000 });
    await espera(900);
    must(!(await page.locator('.entrada').count()) && (await save('safirs')) === 777 && (await save('compte')).com === 'google', 'la partida del compte no ha tornat');
    must(JSON.parse((await G()).nuvol).stats.nits === 40, 's’ha trepitjat la partida del compte');
    // I a partir d'ara s'hi desa
    await R(async () => {
      window.rebot.save.stats.nits = 41;
      (await import('./js/save.js')).store(window.rebot.save);
      (await import('./js/connexio.js')).buida(true);
    });
    await page.waitForFunction(() => JSON.parse(window.fals.G.nuvol).stats.nits === 41, null, { timeout: 5000 });
  },
  // Dues partides començades: es tria
  async dues({ page, R, snap, espera, reobre, save, be, sense }) {
    await R(() => {
      window.rebot.save.stats.nits = 12;
      const s = JSON.parse(JSON.stringify(window.rebot.save));
      s.stats.nits += 60;
      s.safirs = 777;
      window.fals.G.nuvol = JSON.stringify(s);
      window.fals.desa();
      window.rebot.save.compte.com = 'google';
      window.rebot.camp();
    });
    await espera(300);
    await R(() => localStorage.setItem('rebot.desat.v1', JSON.stringify(window.rebot.save)));
    await reobre();
    await page.waitForSelector('.de-nuvol', { timeout: 5000 });
    await espera();
    await be('dues partides', '.de-nuvol *');
    await sense('dues partides');
    await snap('serveis-dues');
    await page.locator('.de-nuvol .boto').first().click();
    await espera(900);
    must((await save('safirs')) === 777, 'no s’ha posat la del compte');
  },
  // El rànquing amb gent de debò, i el lloc de veritat a l'Arena
  async gent({ page, snap, espera, be, save, sense, text }) {
    await page.click('.rombe[data-va=ranquing], [data-va=rang]');
    await espera(900);
    await be('rànquing', '.vel.on *, .rang *');
    await sense('rànquing');
    must(/Jugador 1\b/.test(await page.locator('body').innerText()), 'no hi ha la gent de debò');
    must(/412/.test(await text('.jo')), `el lloc de debò no hi és: ${await text('.jo')}`);
    must(!(await page.locator('.amb-google').count()), 'demana d’entrar-hi quan ja s’hi és');
    await snap('serveis-gent');
    must((await save('arena')).real && (await save('arena')).real.n === 412, 'no s’apunta el lloc de debò');
  },
  // Qui ve de l'enllaç d'un amic té el codi posat, un sol cop
  async amic({ page, R, snap, espera, reobre, save, sense }) {
    const abans = await save('safirs');
    await R(async () => {
      const C = await import('./js/compte.js');
      localStorage.setItem('fals.enllac', C.codiNou());
      localStorage.setItem('rebot.desat.v1', JSON.stringify({ ...window.rebot.save, compte: { ...window.rebot.save.compte, mirat: undefined } }));
    });
    await reobre();
    await page.waitForSelector('.vel.on .aconseguits', { timeout: 5000 });
    await sense('amic');
    await snap('serveis-amic');
    await confirma(page);
    const ara = await save('safirs');
    must(ara > abans, 'l’enllaç no ha donat res');
    await reobre();
    await espera(500);
    must((await save('safirs')) === ara, 's’ha donat dos cops');
  },
};
module.exports.abans = (page) => page.addInitScript(fals);
