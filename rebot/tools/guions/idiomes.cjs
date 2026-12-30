// Idiomes i accessibilitat (fase 20): cada pantalla en cada idioma, sense textos per traduir i sense res que surti del marc.
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=es&codex=mig&granats=900&herois=tots&nivell=6&mestria=9,20,7" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=en&codex=ple&granats=900&herois=tots&nivell=6&mestria=feta" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=es&codex=ple&granats=900&herois=tots&nivell=6&text=2" 360 640 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=ca&codex=ple&granats=900&herois=tots&nivell=6&text=2" 360 640 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=ko&codex=ple&granats=900&herois=tots&nivell=6&mestria=9,20,7" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=pantalles&idioma=ko&codex=ple&granats=900&herois=tots&nivell=6&text=2" 360 640 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=joc&idioma=en&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=joc&idioma=ko&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=joc&idioma=es&seed=5&text=2&daltonic=1" 360 640 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=tria" 360 760 2
//   node tools/play.cjs tools/guions/idiomes.cjs "captura=daltonic&daltonic=1&calma=1&seed=5&enemics=ull,calavera,guardia,braser&zona=2" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

const { analisi } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const Q = new URL(page.url()).searchParams;
  const what = Q.get('captura');
  const lang = Q.get('idioma') || 'ca';
  const small = page.viewportSize().height < 700;
  const snap = async (name) => {
    if (!small) await shot(name);
  };
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  const problems = [];
  // Cap text sortit del seu marc ni de la pantalla
  const fits = async (name) => {
    await page.waitForTimeout(350);
    const bad = await R(() => {
      const out = [];
      const W = innerWidth + 0.5;
      for (const e of document.querySelectorAll('#ui *')) {
        if (e.tagName === 'CANVAS' || e.tagName === 'IMG' || !e.offsetParent) continue; // els dibuixos poden sortir de la vora
        const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        const r = e.getBoundingClientRect();
        if (r.right > W || r.left < -0.5) out.push(`fora: ${e.className} «${e.textContent.slice(0, 40)}»`);
        else if (text && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`tallat: ${e.className} «${e.textContent.slice(0, 40)}»`);
      }
      for (const b of document.querySelectorAll('#ui .boto')) {
        const s = b.querySelector('span');
        const rb = b.getBoundingClientRect();
        const rs = s && s.getBoundingClientRect();
        if (rs && rs.width && (rs.left < rb.left || rs.right > rb.right || rs.bottom > rb.bottom + 1)) out.push(`botó: «${s.textContent}»`);
      }
      // Un panell que no es pot recórrer ha de cabre sencer
      const cos = document.querySelector('.vel .cos');
      if (cos) {
        const veil = cos.closest('.vel');
        const r = cos.getBoundingClientRect();
        const scrolls = [veil, cos].some((x) => /auto|scroll/.test(getComputedStyle(x).overflowY));
        if (!scrolls && (r.top < -1 || r.bottom > innerHeight + 1)) out.push(`massa alt: ${cos.className} ${Math.round(r.height)}`);
      }
      return out;
    });
    for (const b of bad.slice(0, 5)) problems.push(`${name}: ${b}`);
  };
  const untranslated = async () => {
    const left = (await R(() => window.rebot.I18N.missing())).filter((t) => !/ (II|III|IV)$/.test(t) && !/^(Rebot|Català|Castellano|English|한국어)/.test(t));
    if (left.length) problems.push(`per traduir (${lang}): ${left.slice(0, 12).join(' | ')}`);
  };

  if (what === 'pantalles') {
    must((await R(() => document.documentElement.lang)) === lang, 'la pàgina no diu en quin idioma és');
    const pic = (n, name) => snap(`${lang === 'es' ? n : n + 1}-${lang}-${name}.jpg`);
    await fits('campament');
    if (lang !== 'ca') await pic(160, 'campament');
    await page.click('.pestanya[data-va=equip]');
    await fits('equip');
    await page.click('.pestanya[data-va=millores]');
    await fits('millores');
    if (lang !== 'ca') await pic(162, 'millores');
    await page.click('.pestanya[data-va=jugar]');
    await page.click('.canvia');
    await page.waitForTimeout(200);
    await fits('herois');
    await page.click('.carta.heroi >> nth=0');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await fits('fitxa');
    await page.locator('.fitxa-heroi .mestria').scrollIntoViewIfNeeded();
    await page.click('.fitxa-heroi .mestria');
    await fits('mestria');
    await R(() => window.rebot.UI.close(true));
    await page.click('.pestanya[data-va=jugar]');
    await fits('inici');
    for (const va of ['assistencia', 'rang', 'passi']) {
      await page.click(`.rombe[data-va=${va}]`);
      await fits(va);
      await R(() => window.rebot.UI.close(true)); // l'assistència és una finestra: tapa les pestanyes
      await page.click('.pestanya[data-va=jugar]');
    }
    await page.click('.pestanya[data-va=botiga]');
    for (const sub of ['cofres', 'gerres', 'monedes']) {
      await page.click(`.apartats [data-sub=${sub}]`);
      await fits(`botiga ${sub}`);
    }
    await page.click('.pestanya[data-va=missions]');
    for (const g of ['dia', 'set', 'mes', 'fites']) {
      await page.click(`.apartats [data-sub=${g}]`);
      await fits(`missions ${g}`);
    }
    await page.click('.pestanya[data-va=jugar]');
    await page.click('.rombe[data-va=modes]');
    await fits('modes');
    await page.click('.pestanya[data-va=jugar]');
    await R(() => { window.rebot.save.stats.nits = window.rebot.save.stats.nits || 1; window.rebot.camp(); });
    await page.waitForTimeout(300);
    await page.click('.boto.baixa');
    await fits('tria de mapa');
    await page.click('.pestanya[data-va=jugar]');
    await page.click('.rombe[data-va=codex]');
    for (const t of ['enemics', 'reliquies']) {
      await page.click(`.subpestanyes .sub[data-sub="${t}"]`);
      await fits(`còdex ${t}`);
    }
    await R(() => window.rebot.camp());
    await page.waitForTimeout(300);
    await page.click('.camp .menu');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    await fits('ajustos');
    if (lang !== 'ca') await pic(164, 'ajustos');
    await page.click('.ajustos .acces');
    await page.waitForSelector('.accessibilitat', { timeout: 4000 });
    await fits('accessibilitat');
    await R(() => window.rebot.UI.close(true));
    // Els panells de la partida, un per un, amb els textos més llargs
    const ids = await R(async () => {
      const { RELICS } = await import('./js/relics.js');
      window.__rel = RELICS;
      return RELICS.map((r) => r.id);
    });
    for (let i = 0; i < ids.length; i += 3) {
      await R((three) => window.rebot.UI.relicChoice({ relics: window.__rel.filter((r) => three.includes(r.id)), owned: [], skip: 12, onPick() {}, onSkip() {} }), ids.slice(i, i + 3)).catch((e) => problems.push(`relíquies ${i}: ${String(e).slice(0, 120)}`));
      await fits(`relíquies ${i}`);
      await R(() => window.rebot.UI.close(true));
    }
    await R(() => window.rebot.UI.altar({ offers: window.rebot.RUN.altarOffers(6), onPick() {}, onSkip() {} }));
    await fits('altar');
    await R(() => window.rebot.UI.close(true));
    await untranslated();
  } else if (what === 'joc') {
    // Els textos que es dibuixen al llenç: cada sala, el cap de cada zona i el final de la partida
    const go = async (params) => {
      const p = new URLSearchParams({ idioma: lang, tutorial: 'no', ...params });
      if (Q.get('text')) p.set('text', Q.get('text'));
      if (Q.get('daltonic')) p.set('daltonic', '1');
      await page.goto(`${new URL(page.url()).origin}${new URL(page.url()).pathname}?${p}`);
      await page.waitForFunction(() => window.rebot && window.rebot.g.s && !document.getElementById('carrega'), null, { timeout: 20000 });
      await page.waitForTimeout(900);
    };
    for (const sala of ['combat', 'repte', 'maleida', 'altar', 'tresor', 'botiga', 'font']) {
      await go({ seed: '5', sala, zona: '1', pas: '3' });
      if (sala === 'repte') await snap(`${lang === 'en' ? 166 : 167}-${lang}-repte.jpg`);
      await untranslated();
    }
    for (const zona of ['1', '2', '3', '4']) {
      await go({ seed: '5', zona, sala: 'cap' });
      await page.waitForTimeout(1300);
      if (zona === '1') await snap(`${lang === 'en' ? 168 : 169}-${lang}-cap.jpg`);
      await go({ seed: '5', zona, sala: 'cap', fase: '2' });
      await untranslated();
    }
    await go({ seed: '5', sala: 'combat', reliquies: 'molla,oli', pacte: 'fosca' });
    await page.click('.pausa');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    await fits('pausa');
    // Abandonar: dos tocs, i surt el resum
    await page.click('.ajustos .boto.fluix');
    await page.waitForTimeout(150);
    await fits('segur?');
    await page.click('.ajustos .boto.fluix');
    await page.waitForSelector('.final', { timeout: 8000 });
    await page.waitForTimeout(1200);
    await fits('final');
    await analisi(page);
    await fits('anàlisi');
    await untranslated();
  } else if (what === 'tria') {
    // Canviar l'idioma des dels ajustos: tot canvia a l'acte i es recorda
    await page.click('.camp .menu');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    must((await page.textContent('.ajustos h2')) === 'Ajustos', 'hauria de començar en català');
    const passa = async (titol, botiga) => {
      await page.click('.ajustos .idioma');
      await page.waitForTimeout(500);
      const h2 = await page.textContent('.ajustos h2');
      must(h2 === titol, `havia de dir «${titol}» i diu «${h2}»`);
      must((await page.$$eval('.camp', (c) => c[c.length - 1].textContent)).includes(botiga), `el campament no diu «${botiga}»`);
    };
    for (const x of [['설정', '상점'], ['Settings', 'Shop'], ['Ajustes', 'Tienda'], ['Ajustos', 'Botiga'], ['설정', '상점'], ['Settings', 'Shop']]) await passa(...x);
    // L'accessibilitat: la mida del text es veu a l'acte
    const size = () => page.$eval('.accessibilitat .commuta', (e) => parseFloat(getComputedStyle(e).fontSize));
    await page.click('.ajustos .acces');
    await page.waitForSelector('.accessibilitat', { timeout: 4000 });
    const a = await size();
    await page.click('.mides .mida >> nth=2');
    await page.waitForTimeout(200);
    must((await size()) > a * 1.2, 'la lletra no es fa més gran');
    await page.click('.accessibilitat .commuta >> nth=0');
    await page.click('.accessibilitat .commuta >> nth=1');
    await page.waitForTimeout(500);
    await snap('170-accessibilitat.jpg');
    must(await R(() => document.documentElement.classList.contains('daltonic') && document.documentElement.classList.contains('calma')), 'els ajustos no s’apliquen');
    await page.click('.accessibilitat .boto');
    await page.waitForTimeout(400);
    must((await page.textContent('.ajustos h2')) === 'Settings', '«Torna» ha de tornar als ajustos');
    await page.reload();
    await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
    const o = await R(() => ({ ...window.rebot.save.opts, lang: window.rebot.I18N.getLang(), t: document.documentElement.style.getPropertyValue('--t') }));
    must(o.lang === 'en' && o.text === 2 && o.daltonic && o.calma && +o.t > 1.2, `els ajustos no s’han recordat: ${JSON.stringify(o)}`);
  } else if (what === 'daltonic') {
    await page.waitForTimeout(1500);
    await snap('171-daltonic.jpg');
    const st = await R(() => {
      const { fx } = window.rebot.g;
      fx.kx = 5;
      window.rebot.steps(2);
      return [fx.sx, fx.sy];
    });
    must(Math.abs(st[0]) + Math.abs(st[1]) < 0.001, `amb menys moviment la càmera no s’ha de moure: ${st}`);
  } else throw new Error(`captura desconeguda: ${what}`);
  must(!problems.length, problems.join('\n'));
};
