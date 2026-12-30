// Els cofres i les gerres: les targetes, les probabilitats i el nivell, el que en pot sortir, el lloc de l'arca, obrir-ne un, deu o tots seguits,
// la calaixera, el cofre de franc de cada dia, i les gerres amb els seus fragments.
//   node tools/play.cjs tools/guions/cofres.cjs "captura=cofres&dia=20000&granats=900&safirs=6000&obres=52&cofres=3,0,1,2&herois=tots&heroi=escuder" 360 760 2
//   node tools/play.cjs tools/guions/cofres.cjs "captura=cofres&dia=20000&granats=900&safirs=6000&obres=52&cofres=3,0,1,2&herois=tots&heroi=escuder&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/cofres.cjs "captura=cofres&dia=20000&granats=900&safirs=6000&obres=52&cofres=3,0,1,2&herois=tots&heroi=escuder&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/cofres.cjs "captura=gerres&dia=20000&safirs=3480&frags=escuder:7&herois=tots&heroi=escuder" 360 760 2
//   node tools/play.cjs tools/guions/cofres.cjs "captura=gerres&dia=20000&safirs=3480&frags=escuder:7&herois=tots&heroi=escuder&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/cofres.cjs "captura=gerres&dia=20000&safirs=3480&frags=escuder:7&herois=tots&heroi=escuder&idioma=en&calma=1" 360 600 1
//   node tools/play.cjs tools/guions/cofres.cjs "captura=especials&dia=20817&safirs=4300" 360 760 2
//   node tools/play.cjs tools/guions/cofres.cjs "captura=especials&dia=20817&safirs=4300&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/cofres.cjs "captura=preus&dia=20000&cofres=0,1,1&safirs=300" 360 760 1
const { alsCofres } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const foto = (nom) => shot(idioma ? `cofres-${idioma}-${nom}.jpg` : `cofres-${nom}.jpg`);
  await page.waitForFunction(() => document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Res fora de la pantalla ni tallat, i tot en l'idioma triat
  const be = async (on) => {
    await page.waitForTimeout(350);
    const mal = await R(() => {
      const out = [];
      const W = document.getElementById('app').getBoundingClientRect();
      const L = document.querySelector('.vel.on') ? '.vel.on *' : '.camp .mig *';
      for (const e of document.querySelectorAll(L)) {
        if (e.tagName === 'CANVAS' || !e.offsetParent || e.closest('svg')) continue;
        const r = e.getBoundingClientRect();
        const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!text && !e.matches('button')) continue;
        const diu = `${e.className || e.tagName} «${e.textContent.slice(0, 34)}»`;
        if (r.left < W.left - 1 || r.right > W.right + 1) out.push(`fora: ${diu}`);
        else if (text && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`tallat: ${diu}`);
        let corre = false;
        for (let p = e; p && p.id !== 'app'; p = p.parentElement) corre = corre || /auto|scroll/.test(getComputedStyle(p).overflowY);
        if (!corre && (r.top < W.top - 1 || r.bottom > W.bottom + 1)) out.push(`massa avall: ${diu}`);
        // Cap text no surt del botó que el porta
        const b = text && e.closest('button');
        if (b && b !== e && !e.closest('.compte')) {
          const B = b.getBoundingClientRect();
          if (r.left < B.left - 1 || r.right > B.right + 1) out.push(`surt del botó: ${diu}`);
        }
      }
      return out;
    });
    must(!mal.length, `${on}: ${mal.slice(0, 5).join(' | ')}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `${on}, sense traduir: ${JSON.stringify(sense.slice(0, 8))}`);
  };
  const desat = () => R(() => { const s = JSON.parse(JSON.stringify(window.rebot.save)); return { ...s, disc: JSON.parse(localStorage.getItem('rebot.desat.v1')) }; });
  const creu = async () => {
    await page.locator('.vel.on .creu').last().click();
    await page.waitForTimeout(350);
  };
  const net = async (on) => must(!(await page.locator('.vel.on').count()), `${on}: queda una finestra oberta`);
  // Espera que s'acabi d'obrir. Si surt un heroi nou, primer se'l veu a ell
  const obert = async () => {
    await page.waitForSelector('.vel.on .obrint.obert, .vel.on .tria-cinc, .vel.on .heroi-nou', { timeout: 8000 });
    while (await page.locator('.vel.on .heroi-nou').count()) {
      await page.click('.vel.on .heroi-nou .tria');
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(q.get('calma') ? 700 : 1700);
    // El que ha sortit no es tapa amb el títol ni amb els botons de sota
    const tapat = await R(() => {
      const [t, s, p] = ['.obrint > .titol', '.surt-bagul', '.peu-bagul'].map((x) => document.querySelector(`.vel.on ${x}`));
      if (!s || !s.children.length) return null;
      const L = [...s.querySelectorAll('.frag-surt, .cosa')].map((x) => x.getBoundingClientRect());
      const [dalt, baix] = [Math.min(...L.map((r) => r.top)), Math.max(...L.map((r) => r.bottom))];
      return dalt < t.getBoundingClientRect().bottom - 1 || baix > p.getBoundingClientRect().top + 1 ? [dalt, baix, t.getBoundingClientRect().bottom, p.getBoundingClientRect().top] : null;
    });
    must(!tapat, `el que surt queda tapat: ${tapat}`);
  };
  const targ = (id) => page.locator(`.baguls [data-id=${id}]`);
  await alsCofres(page);
  await page.waitForSelector('.rotlle.baguls', { timeout: 5000 });
  await page.waitForTimeout(700);

  if (what === 'cofres') {
    must((await page.locator('.baguls .bo').count()) === 2 && (await page.locator('.baguls .basic').count()) === 2, 'hi ha d’haver quatre cofres');
    await be('els cofres');
    await foto('targetes');
    // Les probabilitats: s'obre al nivell que es té (52 obertures: el 3), sumen cent, i les fletxes porten als altres
    await targ('or').locator('.percent').click();
    await page.waitForSelector('.vel.on .marc-percent');
    const nivell = async () => +(await page.locator('.tria-nivell .on').innerText()).replace(/\D/g, '');
    const suma = async () => (await page.locator('.fila-pes b').allInnerTexts()).reduce((a, x) => a + parseFloat(x.replace(',', '.')), 0);
    must((await nivell()) === 3 && Math.abs((await suma()) - 100) < 0.05, 'les probabilitats del nivell');
    await be('les probabilitats');
    await foto('percent');
    await page.click('.fletxa.dre');
    must((await nivell()) === 4 && (await page.locator('.diu-nivell.tancat').count()) && Math.abs((await suma()) - 100) < 0.05, 'un nivell que no es té ha de sortir tancat');
    await be('un nivell tancat');
    for (let i = 0; i < 6; i++) if (await page.locator('.fletxa.dre:not([disabled])').count()) await page.click('.fletxa.dre');
    must((await nivell()) === 8 && (await desat()).obres.nivell === 0, 'mirar un nivell que no es té no el tria');
    // Se'n tria un de més baix, i les targetes ho diuen; i es torna al més alt
    for (let i = 0; i < 6; i++) await page.click('.fletxa.esq');
    await creu();
    must((await desat()).disc.obres.nivell === 2 && /2/.test(await targ('or').locator('.nv-cofre > b').innerText()), 'triar un nivell');
    await targ('ferrer').locator('.percent').click();
    must((await nivell()) === 2, 'el nivell triat val per als dos');
    await page.click('.fletxa.dre');
    await creu();
    must((await desat()).obres.nivell === 0, 'tornar al nivell més alt');
    // Tot el que en pot sortir, i la fitxa d'una peça
    await targ('or').locator('.figura').click();
    await page.waitForSelector('.vel.on .quadrets');
    must((await page.locator('.vel.on .quadrets .quadret').count()) === 24, 'han de sortir totes les peces');
    await be('el que en pot sortir');
    await foto('llista');
    await page.locator('.vel.on .quadrets .quadret').nth(7).click();
    await be('la fitxa d’una peça');
    await foto('fitxa');
    await page.locator('.vel.on .damunt .creu').click();
    await creu();
    await net('la llista');
    // L'arca del ferrer: es tria el lloc i deu de cop surten d'aquell lloc. Amb dues claus no n'hi ha prou: es paguen amb safirs, i les claus es queden
    await targ('ferrer').scrollIntoViewIfNeeded();
    must((await R(() => window.rebot.save.obres.tria)) === null, 'de sèrie, l’arca ha d’anar a l’atzar');
    await targ('ferrer').locator('.lloc').click();
    await be('de quin lloc');
    must((await page.locator('.lloc-gran.triat').getAttribute('data-id')) === 'atzar', 'no surt triat l’atzar');
    await foto('lloc');
    await page.locator('.lloc-gran[data-id=guants]').click();
    await page.waitForTimeout(400);
    const a = await desat();
    await targ('ferrer').locator('.obre').nth(1).click();
    await obert();
    const b = await desat();
    const surten = await R(() => { const s = window.rebot.save; return s.equip.peces.slice(-10).map((p) => window.rebot.EQUIP.llocDe(p)); }).catch(() => null);
    must(b.safirs === a.safirs - 2970 && b.cofres.ferrer === 2 && b.equip.peces.length === a.equip.peces.length + 10 && b.obres.n === a.obres.n + 10 && b.granats > a.granats, `deu de cop: ${JSON.stringify([a.safirs, b.safirs, b.equip.peces.length])}`);
    must(!surten || surten.every((l) => l === 'guants'), `l’arca ha de donar guants: ${surten}`);
    await be('deu de cop');
    await foto('deu');
    must((await page.locator('.vel.on .cosa.de-peca').count()) === 10, 'no es veuen les deu peces');
    await creu();
    await net('deu de cop');
    // «Obre seguit»: continua mentre hi ha claus d'aquell cofre, i s'atura
    await targ('fusta').scrollIntoViewIfNeeded();
    await targ('fusta').locator('.obre').click();
    await obert();
    await page.click('.vel.on .obre-seguit');
    must((await page.locator('.vel.on .obre-seguit.si').count()) === 1, '«Obre seguit» no s’engega');
    await page.waitForFunction(() => !window.rebot.save.cofres.fusta, null, { timeout: 12000 });
    await page.waitForTimeout(3600);
    const c = await desat();
    must(c.safirs === b.safirs && c.equip.peces.length === b.equip.peces.length + 3 && !(await page.locator('.vel.on .obre-seguit.si').count()), `obrir seguit: ${JSON.stringify([c.safirs, c.equip.peces.length])}`);
    await be('obrir seguit');
    await foto('un');
    await creu();
    // La calaixera, de franc: cinc peces, se'n tria una; si es tanca, espera, també amb el joc tancat
    await targ('ferro').scrollIntoViewIfNeeded();
    await targ('ferro').locator('.franc').click();
    await obert();
    must((await page.locator('.vel.on .cinc .peca').count()) === 5, 'la calaixera n’ensenya cinc');
    await be('la calaixera');
    await creu();
    await be('una tria pendent');
    await R(() => history.replaceState(null, '', location.href.replace(/&(cofres|safirs|granats|obres)=[^&]*/g, '')));
    await page.reload();
    await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
    await page.waitForTimeout(700);
    must((await page.locator('.pestanya[data-va=botiga].pendent').count()) === 1, 'no avisa de la tria pendent');
    await alsCofres(page);
    await page.waitForTimeout(600);
    await targ('ferro').scrollIntoViewIfNeeded();
    await targ('ferro').locator('.boto.tria').click();
    await page.waitForTimeout(500);
    await page.click('.tria-cinc .boto');
    must((await page.locator('.tria-cinc').count()) === 1, 'sense triar-ne cap no s’ha de tancar');
    await page.locator('.cinc .peca').nth(3).click();
    await be('una de les cinc');
    await foto('calaixera');
    const triada = (await desat()).tria[3].m;
    await page.click('.tria-cinc .boto');
    await page.waitForTimeout(500);
    const d = await desat();
    must(d.equip.peces.length === c.equip.peces.length + 1 && d.equip.peces.at(-1).m === triada && !d.tria && !d.disc.tria, 'no s’ha endut la que tocava');
    // El de franc d'avui ja està gastat
    must((await targ('ferro').locator('.franc.gastat').count()) === 1 && (await targ('fusta').locator('.franc:not(.gastat)').count()) === 1, 'els de franc');
    await targ('ferro').locator('.franc').click();
    await page.waitForTimeout(300);
    await net('el de franc, gastat');
    await be('els cofres, després');
    await page.click('.cap .info');
    await be('com van els cofres');
    await foto('ajuda');
    await creu();
  } else if (what === 'gerres') {
    must(!(await page.locator('.apartats [data-sub=gerres].pendent').count()), 'les gerres sempre es paguen: no hi ha res per obrir');
    await page.click('.apartats [data-sub=gerres]');
    await page.waitForTimeout(500);
    must((await page.locator('.gerres .gerra').count()) === 3 && !(await page.locator('.el-meu').count()), 'hi ha d’haver tres gerres, i prou');
    // A la targeta, només la gerra i el preu; el que porta i les probabilitats, en tocar-la
    must((await page.locator('.gerra[data-id=fang]').innerText()).replace(/\s/g, '') === '225', `la targeta diu coses: ${await page.locator('.gerra[data-id=fang]').innerText()}`);
    must((await page.locator('.gerres .val').allInnerTexts()).join('|').replace(/[\s.,]/g, '') === '225|750|2500' && !(await page.locator('.gerres .de-clau').count()), 'les gerres es paguen amb safirs, i prou');
    await be('les gerres');
    await foto('gerres');
    await targ('negra').locator('.figura').click();
    await page.waitForSelector('.vel.on .vidre');
    must((await page.locator('.vel.on .vidre').count()) === 30, 'han de sortir tots els herois que s’hi poden trobar');
    must((await page.locator('.vel.on h3 b').allInnerTexts()).join() === '×1,×3,×8,×30' && (await page.locator('.vel.on .vidre small').allInnerTexts()).every((x) => /\d.*%/.test(x)), 'ha de dir quants de cada raresa, i les probabilitats');
    await be('els fragments que en poden sortir');
    await foto('gerra-llista');
    await page.locator('.vel.on .vidre[data-id=nigromant]').click();
    await be('la fitxa d’un heroi');
    await foto('gerra-heroi');
    await page.locator('.vel.on .damunt .creu').click();
    await creu();
    // La Benedicció, a la més cara: es trien quatre llegendaris, i el cinquè no hi cap
    await page.click('.segell-benedit');
    await page.waitForSelector('.vel.on .de-benediccio');
    for (let i = 0; i < 5; i++) await page.locator('.de-benediccio .vidre').nth(i).click();
    must((await page.locator('.de-benediccio .vidre.triat').count()) === 4 && (await desat()).beneits.length === 4, 'la Benedicció: se n’han de poder triar quatre');
    await be('la Benedicció');
    await foto('benediccio');
    await creu();
    must((await page.locator('.segell-benedit b').innerText()) === '4/4', 'el segell no diu quants n’hi ha');
    // Totes tres amb safirs: només fragments, i sempre els que diu la fitxa
    let a = await desat();
    for (const [id, safirs] of [['fang', 225], ['negra', 750], ['reial', 2500]]) {
      await targ(id).locator('.obre').click();
      if (id === 'negra' && !q.get('calma')) {
        await page.waitForTimeout(420);
        await foto('gerra-blanca');
      }
      await obert();
      const b = await desat();
      must(!b.cofres[id] && b.safirs === a.safirs - safirs && b.equip.peces.length === a.equip.peces.length, `la gerra ${id}: ${JSON.stringify([b.cofres, b.safirs])}`);
      must(JSON.stringify(b.disc.frag) === JSON.stringify(b.frag) && JSON.stringify(a.frag) !== JSON.stringify(b.frag), `la gerra ${id} no dona fragments, o no es desen`);
      must((await page.locator('.vel.on .frag-surt').count()) >= (id === 'fang' ? 2 : 3) && !(await page.locator('.vel.on .de-peca').count()), `el que surt de la gerra ${id}`);
      await be(`la gerra ${id}`);
      if (id !== 'fang') await foto(`gerra-${id}`);
      await creu();
      a = b;
    }
    await page.click('.cap .info');
    await be('com van les gerres');
    await creu();
  } else if (what === 'especials') {
    // Les gerres especials: a dalt de tot, amb els dos herois al costat, i només la gerra i el preu
    await page.click('.apartats [data-sub=gerres]');
    await page.waitForTimeout(500);
    const [e, g] = [await page.locator('.especials').boundingBox(), await page.locator('.gerra[data-id=fang]').boundingBox()];
    must(e && g && e.y + e.height <= g.y, 'han d’anar per sobre de les altres');
    must((await page.locator('.especials .val').allInnerTexts()).join('|').replace(/[\s.,]/g, '') === '1000|3000' && (await page.locator('.especials .qui .figura').count()) === 2, 'dues gerres, amb els dos herois');
    await be('les gerres especials');
    await foto('especials');
    await page.waitForTimeout(q.get('calma') ? 0 : 3400);
    await foto('especials-altre');
    await targ('enfonsada').locator('.figura').click();
    await page.waitForSelector('.vel.on .vidre');
    must((await page.locator('.vel.on .vidre.seu').evaluateAll((L) => L.map((x) => x.dataset.id))).join() === 'ofegat,filadora' && (await page.locator('.vel.on .vidre').first().getAttribute('data-id')) === 'ofegat', 'els dos herois han de sortir els primers');
    await be('el que porta la gerra enfonsada');
    await foto('especials-llista');
    await page.locator('.vel.on .vidre[data-id=ofegat]').click();
    await be('la fitxa de l’Ofegat');
    await foto('especials-heroi');
    await page.locator('.vel.on .damunt .creu').click();
    await creu();
    let a = await desat();
    for (const [id, safirs] of [['lligada', 1000], ['enfonsada', 3000]]) {
      await targ(id).locator('.obre').click();
      await obert();
      const b = await desat();
      must(b.safirs === a.safirs - safirs && JSON.stringify(a.frag) !== JSON.stringify(b.frag), `la gerra ${id}: ${JSON.stringify([a.safirs, b.safirs])}`);
      await be(`la gerra ${id}`);
      await foto(`especials-${id}`);
      await creu();
      a = b;
    }
    must((await page.locator('.especials .obre.car').count()) === 2, 'ja no se’n pot pagar cap');
  } else if (what === 'preus') {
    // Amb la clau del reial, la de la calaixera i 300 safirs: el que s'hi arriba, s'obre i es paga; el que no, no fa res
    const mira = async () => { const s = await desat(); return [s.cofres.or || 0, s.cofres.ferro || 0, s.safirs, s.equip.peces.length + (s.tria ? 1 : 0)].join(); };
    must((await targ('or').locator('.obre.car').count()) === 1, 'el de deu ha de sortir com a car');
    await targ('or').locator('.obre').nth(1).click();
    await page.waitForTimeout(300);
    must((await mira()) === '1,1,300,0', 'deu, sense prou safirs');
    await targ('or').locator('.obre').first().click();
    await obert();
    must((await mira()) === '0,1,300,1', 'un, amb la seva clau');
    await creu();
    await targ('or').locator('.obre').first().click();
    await obert();
    must((await mira()) === '0,1,0,2', 'un, amb 300 safirs');
    must((await page.locator('.vel.on .obre.car').count()) === 2, 'ja no se’n pot pagar cap');
    await creu();
    await targ('ferro').scrollIntoViewIfNeeded();
    await targ('ferro').locator('.obre').click();
    await obert();
    must((await mira()) === '0,0,0,3', 'la calaixera, amb la seva clau');
    await creu();
    await targ('fusta').locator('.obre').click();
    await page.waitForTimeout(300);
    must((await mira()) === '0,0,0,3', 'el cofre vell, sense clau');
    await page.click('.apartats [data-sub=gerres]');
    await page.waitForTimeout(400);
    must((await page.locator('.gerres .obre.car').count()) === 3, 'les tres gerres han de sortir com a cares');
    await targ('fang').locator('.obre').click();
    await page.waitForTimeout(300);
    await net('una gerra que no es pot pagar');
  } else throw new Error('captura desconeguda: ' + what);
};
