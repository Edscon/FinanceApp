// Captures i comprovacions del còdex i les fites (fase 17).
//   node tools/play.cjs tools/guions/codex.cjs "captura=codex&codex=mig&granats=90" 360 760 2
//   node tools/play.cjs tools/guions/codex.cjs "captura=codex&codex=mig&granats=90" 360 640 2
//   node tools/play.cjs tools/guions/codex.cjs "captura=ple&codex=ple&herois=tots&nivell=10" 360 760 2
//   node tools/play.cjs tools/guions/codex.cjs "captura=buit" 360 760 2
//   node tools/play.cjs tools/guions/codex.cjs "captura=partida&seed=4&enemics=rata&n=2" 360 760 2
const premi = require('../premi.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

const { aInici, confirma } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const small = page.viewportSize().height < 700;
  const snap = async (name) => {
    if (!small) await shot(name);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  // Obre el còdex i una de les seves pestanyes; res no ha de sortir de la pantalla
  const openCodex = async () => {
    if (!(await page.locator('.rombe[data-va=codex]').count())) await page.click('.pestanya[data-va=jugar]');
    await page.click('.rombe[data-va=codex]');
    await page.waitForSelector('.rotlle.codex', { timeout: 5000 });
    await page.waitForTimeout(450);
  };
  // Les fites són a les missions, amb les proeses. Retorna quantes n'hi ha de recollides
  const openFites = async () => {
    await page.click('.pestanya[data-va=jugar]');
    await page.waitForTimeout(200);
    await page.click('.pestanya[data-va=missions]');
    await page.click('.apartats [data-sub=fites]');
    await page.waitForSelector('.de-tasques.g-fites', { timeout: 5000 });
    await page.waitForTimeout(400);
    return cobrades();
  };
  const FITA = '.tasca:not(.proesa):not(.assoliment)';
  const cobrades = async () => page.locator(`${FITA}.cobrada`).count();
  const tab = async (name) => {
    await page.click(`.subpestanyes .sub[data-sub="${name}"]`);
    await page.waitForSelector(`.rotlle.codex.de-${name}`, { timeout: 5000 });
    await page.waitForTimeout(400);
    const fits = await page.$$eval('.rotlle.codex .carta, .subpestanyes .sub', (els) => els.every((c) => c.getBoundingClientRect().right <= innerWidth + 0.5 && c.getBoundingClientRect().left >= -0.5 && [...c.children].every((x) => x.classList.contains('marc') || x.getBoundingClientRect().right <= c.getBoundingClientRect().right + 1)));
    must(fits, `la pestanya ${name} del còdex no cap a l’amplada de la pantalla`);
    // La llista es pot recórrer fins al final
    const scroll = await page.$eval('.rotlle.codex', (l) => {
      l.scrollTop = l.scrollHeight;
      const last = l.lastElementChild.getBoundingClientRect();
      const box = l.getBoundingClientRect();
      const ok = last.top < box.bottom;
      l.scrollTop = 0;
      return ok;
    });
    must(scroll, `no es pot arribar al final de la pestanya ${name}`);
  };
  // Quants enemics té el bestiari: a mig omplir (?codex=mig) en falta un de cada tres
  const N = await R(async () => (await import('./js/codex.js')).BEAST_IDS.length);
  const mig = N - Math.floor(N / 3);
  const counts = () => page.$$eval('.subpestanyes .sub', (els) => Object.fromEntries(els.map((b) => [b.dataset.sub, b.querySelector('b').textContent])));

  if (what === 'codex') {
    must(await page.locator('.pestanya[data-va=missions].pendent').count(), 'el botó de fites no avisa que hi ha fites per cobrar');
    await openCodex();
    const c = await counts();
    must(c.enemics === `${mig}/${N}` && c.reliquies === '18/42' && !('fites' in c), `els comptadors del còdex no lliguen: ${JSON.stringify(c)}`);
    const beasts = await page.$$eval('.rotlle.codex .carta:not(.gent)', (els) => ({ all: els.length, unknown: els.filter((e) => e.classList.contains('incognit')).length, zones: document.querySelectorAll('.rotlle.codex .zona').length }));
    must(N >= 33 && beasts.all === N && beasts.unknown === N - mig && beasts.zones === 6, `el bestiari no és el que toca: ${JSON.stringify(beasts)}`);
    // I, al final, la gent del camí: de qui no s'ha fet tracte només en surt la silueta
    const folk = await page.$$eval('.rotlle.codex .carta.gent', (els) => els.map((e) => [e.dataset.id, e.classList.contains('incognit'), e.textContent]));
    must(folk.length === 3 && folk.filter((f) => f[1]).length === 2 && folk.every((f) => !f[1] || /\?\?\?/.test(f[2])), `la gent del camí no és la que toca: ${JSON.stringify(folk)}`);
    // Un enemic desconegut no diu ni el nom ni què fa
    const hidden = await page.$eval('.rotlle.codex .carta.incognit', (e) => e.textContent);
    must(/\?\?\?/.test(hidden) && /no l’has trobat/.test(hidden), `un enemic desconegut ensenya massa: ${hidden}`);
    await tab('enemics');
    await snap('147-codex-enemics.jpg');
    await tab('reliquies');
    const rel = await page.$$eval('.rotlle.codex .carta', (els) => ({ all: els.length, unknown: els.filter((e) => e.classList.contains('incognit')).length }));
    must(rel.all === 42 + 12 && rel.unknown === 24, `les relíquies del còdex no són les que toquen: ${JSON.stringify(rel)}`);
    await snap('148-codex-reliquies.jpg');
    must((await openFites()) === 0, 'encara no s’ha cobrat cap fita');
    const fit = await page.$$eval(FITA, (els) => ({ all: els.length, can: els.filter((e) => e.classList.contains('cobra')).length, first: els[0].classList.contains('cobra') }));
    must(fit.all >= 20 && fit.can >= 3 && fit.first, `les fites no surten amb les cobrables al davant: ${JSON.stringify(fit)}`);
    await snap('149-codex-fites.jpg');
    // Cobrar-ne una: surt el que se n'aconsegueix, puja a la capçalera, la fita queda cobrada i es desa
    const before = await R(() => ({ granats: window.rebot.save.granats, claus: Object.values(window.rebot.save.cofres).reduce((a, b) => a + b, 0) }));
    const id = await page.$eval(`${FITA}.cobra`, (e) => e.dataset.id);
    await page.click(`${FITA}.cobra .recull`);
    await page.waitForTimeout(500);
    const surt = await confirma(page);
    await page.waitForTimeout(1200);
    const after = await R((id) => ({ granats: window.rebot.save.granats, claus: Object.values(window.rebot.save.cofres).reduce((a, b) => a + b, 0), paid: !!window.rebot.save.fites[id], chip: document.querySelector('.caixa.de-granats b').textContent, stored: Object.keys(localStorage).some((k) => localStorage.getItem(k).includes(`"${id}":true`)) }), id);
    const mes = after.granats - before.granats ? `de-granats ${after.granats - before.granats}` : `de-clau ${after.claus - before.claus}`;
    must(surt.length === 1 && surt[0] === mes && !/ 0$/.test(mes) && after.paid && after.chip === String(after.granats) && after.stored, `la fita no s’ha cobrat bé: ${surt} · ${JSON.stringify([before, after])}`);
    must((await page.locator(`${FITA}.cobra`).count()) === fit.can - 1, 'la fita cobrada es pot tornar a cobrar');
    must((await cobrades()) === 1, 'el comptador de fites no ha pujat');
    // Els assoliments, a dalt de tot: es recull l'esglaó, dona safirs, i en surt el següent
    const ass = '.tasca.assoliment.cobra';
    if (await page.locator(ass).count()) {
      const d = await page.$eval(ass, (e) => ({ id: e.dataset.id, s: Number(e.querySelector('.casella-premi b').textContent.replace(/\D/g, '')) }));
      const abans = await R((id) => [window.rebot.save.safirs, window.rebot.save.ass.fets[id] || 0], d.id);
      await page.click(`${ass} .recull`);
      await page.waitForTimeout(300);
      await confirma(page);
      const ara = await R((id) => [window.rebot.save.safirs, window.rebot.save.ass.fets[id]], d.id);
      must(d.s > 0 && ara[0] - abans[0] === d.s && ara[1] === abans[1] + 1, `l’assoliment no s’ha cobrat bé: ${JSON.stringify([d, abans, ara])}`);
    }
    must((await page.locator('.tasca.assoliment').count()) >= 8, 'falten els assoliments');
    // «Jugar» torna a l'inici
    await page.click('.pestanya[data-va=jugar]');
    await page.waitForTimeout(400);
    must(!(await page.locator('.de-tasques').count()), 'les missions no es tanquen');
  } else if (what === 'ple') {
    await openCodex();
    must(!(await page.locator('.rotlle.codex .carta.incognit').count()), 'amb tot trobat no hi ha d’haver cap enemic desconegut');
    const c = await counts();
    must(c.enemics === `${N}/${N}` && c.reliquies === '42/42', `els comptadors no són plens: ${JSON.stringify(c)}`);
    await tab('enemics');
    await page.$eval('.rotlle.codex', (l) => { l.scrollTop = l.scrollHeight; });
    await page.waitForTimeout(300);
    await snap('150-codex-caps.jpg');
    await openFites();
    // Es cobren totes, una darrere l'altra: el punt d'avís s'apaga
    let n = 0;
    for (; n < 40 && (await page.locator(`${FITA}.cobra`).count()); n++) {
      await page.click(`${FITA}.cobra .recull`);
      await page.waitForTimeout(120);
      await confirma(page);
    }
    const st = await R(() => ({ granats: window.rebot.save.granats, claus: Object.values(window.rebot.save.cofres).reduce((a, b) => a + b, 0), paid: Object.keys(window.rebot.save.fites).length }));
    must(n === st.paid && n >= 20 && st.granats >= 100 && st.claus >= 5, `no s’han cobrat totes les fites: ${n} · ${JSON.stringify(st)}`);
    // I el que quedi, de cop
    if (await page.locator('.recull-tot.pendent').count()) {
      await page.click('.recull-tot');
      await page.waitForTimeout(300);
      await confirma(page);
    }
    await page.click('.pestanya[data-va=jugar]');
    must(!(await page.locator('.pestanya[data-va=missions].pendent').count()), 'el botó continua avisant sense fites per cobrar');
    await openFites();
    await snap('151-codex-fites-cobrades.jpg');
  } else if (what === 'buit') {
    must(!(await page.locator('.pestanya[data-va=missions].pendent').count()), 'en una partida nova no hi ha res per cobrar');
    await openCodex();
    const c = await counts();
    must(c.enemics === `0/${N}` && c.reliquies === '0/42', `un desat nou no ha de conèixer res: ${JSON.stringify(c)}`);
    must((await page.locator('.rotlle.codex .carta.incognit').count()) === N + 3, 'en un desat nou tots els enemics i tota la gent del camí són desconeguts');
    await openFites();
    must(!(await page.locator('.tasca.cobra').count()), 'en un desat nou no hi ha fites fetes');
  } else if (what === 'partida') {
    // En una partida de debò: els enemics de la sala queden apuntats i, en vèncer-los, compten
    await R(() => {
      window.rebot.manual(true);
      window.rebot.steps(150);
    });
    const seen = await R(() => window.rebot.run.seen.slice());
    must(seen.join() === 'rata', `la sala no ha apuntat els seus enemics: ${seen.join()}`);
    const ph = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (let k = 0; k < 8 && s.phase !== 'clear'; k++) {
        const e = s.enemies.find((x) => x.alive);
        if (!e) break;
        e.hp = 1;
        const h = s.hero;
        h.hp = h.maxHp;
        h.x = e.x;
        h.y = Math.min(270, e.y + e.r + 24);
        rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 0.5);
        rb.steps(2400, (l, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      }
      rb.steps(60);
      return { phase: s.phase, slain: rb.run.slain };
    });
    must(ph.phase === 'clear' && ph.slain.rata === 2, `les rates vençudes no s’han apuntat: ${JSON.stringify(ph)}`);
    await premi(page);
    await R(() => window.rebot.manual(false));
    // Abandona: el que s'ha vist passa al desat i el còdex ho ensenya
    await page.click('.pausa');
    await page.waitForTimeout(400);
    await page.click('.ajustos .boto.fluix');
    await page.waitForTimeout(200);
    await page.click('.ajustos .boto.fluix');
    await page.waitForSelector('.final', { timeout: 5000 });
    await page.waitForTimeout(500);
    await aInici(page);
    await page.waitForTimeout(900);
    const dex = await R(() => window.rebot.save.dex);
    must(dex.e.rata === 2, `el desat no ha recollit les rates: ${JSON.stringify(dex)}`);
    await openCodex();
    const card = await page.$eval('.rotlle.codex .carta[data-id="rata"]', (e) => e.textContent);
    must(/Rata/.test(card) && /2/.test(card) && /vençuts/.test(card), `la fitxa de la rata no diu el que toca: ${card}`);
    must((await counts()).enemics === `1/${N}`, 'el comptador d’enemics no ha pujat');
  } else throw new Error(`captura desconeguda: ${what}`);
};
