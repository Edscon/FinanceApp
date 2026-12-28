// Captures i comprovacions dels herois: la graella per raresa, la fitxa de cadascun, els fragments que surten dels cofres, un heroi nou, comprar cofres,
// el botí al final d'una partida i l'habilitat millorada.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&nivell=1&frags=fanaler:9,arlequi:14,roc:23,arna:6,cremallot:4,escuder:3" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&herois=tots&nivell=8&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&frags=arlequi:12&idioma=en&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:9,arna:6" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:9,arna:6&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:9,arna:6&idioma=en&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=nou&dia=20000&frags=arlequi:9&cofres=2,1,1" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=nou&dia=20000&frags=arlequi:9&cofres=2,1,1&idioma=es&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=compra&dia=20000&granats=5&claus=7" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=compra&dia=20000&granats=5&claus=7&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=final&seed=12&zona=2&pas=4&reliquies=oli,tall,espurna&granats=11&frags=fanaler:7" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=clavada&seed=7&pas=3&sala=hard&nivell=6" 360 760 2
const { aInici } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const ca = (q.get('idioma') || 'ca') === 'ca';
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  const foto = (name) => (ca ? shot(`${name}.jpg`) : shot(`herois-${q.get('idioma')}-${name}.jpg`));
  // Res fora de la pantalla ni tallat, i tot traduït
  const be = async (on) => {
    await page.waitForTimeout(350);
    const mal = await R(() => {
      const out = [];
      const W = document.getElementById('app').getBoundingClientRect();
      for (const e of document.querySelectorAll('.vel.on *, .camp .mid *, .camp .placa *')) {
        if (e.tagName === 'CANVAS' || !e.offsetParent || e.closest('svg')) continue;
        const r = e.getBoundingClientRect();
        const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!text && !e.matches('button')) continue;
        if (r.left < W.left - 1 || r.right > W.right + 1) out.push(`fora: ${e.className} «${e.textContent.slice(0, 30)}»`);
        else if (text && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`tallat: ${e.className} «${e.textContent.slice(0, 40)}»`);
        // El que no es pot recórrer ha de cabre sencer
        let corre = false;
        for (let p = e; p && p.id !== 'app'; p = p.parentElement) corre = corre || /auto|scroll/.test(getComputedStyle(p).overflowY);
        if (!corre && (r.top < W.top - 1 || r.bottom > W.bottom + 1)) out.push(`massa avall: ${e.className} «${e.textContent.slice(0, 30)}»`);
      }
      return out;
    });
    must(!mal.length, `${on}: ${mal.slice(0, 5).join(' | ')}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `${on}, sense traduir: ${JSON.stringify(sense.slice(0, 8))}`);
  };
  const desat = () => R(() => { const s = window.rebot.save; return { hero: s.hero, heroes: s.heroes.slice(), lvl: { ...s.lvl }, frag: { ...s.frag }, cofres: { ...s.cofres }, claus: s.claus, granats: s.granats, disc: JSON.parse(localStorage.getItem('rebot.desat.v1')) }; });
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Quants punts d'un dibuix no són foscos, en tant per cent
  const PLE = `(cv) => { if (!cv || !cv.width) return 0; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 200) n++; return Math.round((n / (d.length / 16)) * 100); }`;

  if (what === 'graella') {
    await page.waitForTimeout(900);
    await be('l’inici');
    await page.click('.pestanya[data-va=herois]');
    await page.waitForTimeout(900);
    const a = await R((ple) => {
      const P = eval(ple);
      const { META, HEROES, save } = window.rebot;
      return {
        seccions: [...document.querySelectorAll('.galeria .raresa')].map((h) => [getComputedStyle(h).getPropertyValue('--c').trim(), h.nextElementSibling.querySelectorAll('.carta.heroi').length]),
        toca: [0, 1, 2, 3].map((r) => META.HERO_IDS.filter((id) => (HEROES[id].rar || 0) === r).length),
        cartes: [...document.querySelectorAll('.carta.heroi')].map((c) => {
          const id = c.dataset.id;
          const lv = META.heroLevel(save, id);
          return { id, be: lv.open ? c.querySelector('.rombe-nv b').textContent === String(lv.level) : c.classList.contains('tancat') && !c.querySelector('.rombe-nv'), barra: c.querySelector('.barra-frag b').textContent, vol: lv.need === null ? null : `${lv.into}/${lv.need}`, bust: P(c.querySelector('.dins-quadre .pintura')), r: HEROES[id].rar || 0, marc: c.classList.contains(`r${HEROES[id].rar || 0}`), ple: c.querySelector('.quadre').getBoundingClientRect().width / c.getBoundingClientRect().width };
        }),
        total: META.HERO_IDS.length,
      };
    }, PLE);
    console.log(JSON.stringify(a));
    must(a.seccions.length === a.toca.filter(Boolean).length && a.seccions.map((x) => x[1]).join() === a.toca.filter(Boolean).join() && new Set(a.seccions.map((x) => x[0])).size === a.seccions.length, `els apartats per raresa: ${JSON.stringify([a.seccions, a.toca])}`);
    must(a.cartes.length === a.total && a.cartes.every((c) => c.be && c.marc && (c.vol === null || c.barra === c.vol)), `hi ha targetes que no lliguen: ${JSON.stringify(a.cartes.filter((c) => !(c.be && c.marc && (c.vol === null || c.barra === c.vol))))}`);
    must(a.cartes.every((c) => c.ple > 0.95), `el retrat ha d’omplir la targeta: ${JSON.stringify(a.cartes.map((c) => c.ple))}`);
    must(a.cartes.every((c) => c.bust >= 6), `hi ha algun bust buit: ${JSON.stringify(a.cartes.map((c) => [c.id, c.bust]))}`);
    await be('la graella');
    await foto('486-herois-graella');
    // Tocar-ne una obre la fitxa, i tornar porta a la graella sense haver triat ningú
    const abans = (await desat()).hero;
    await page.click('.carta.heroi >> nth=1');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    must((await page.locator('.galeria').count()) === 1 && !(await page.locator('.vel.on').count()) && (await desat()).hero === abans, 'en tornar de la fitxa s’ha de veure la graella');
  } else if (what === 'fitxa') {
    await page.waitForTimeout(900);
    await page.click('.pestanya[data-va=herois]');
    await page.waitForTimeout(500);
    const mira = () =>
      R((ple) => {
        const P = eval(ple);
        const f = document.querySelector('.fitxa-heroi');
        return {
          nom: f.querySelector('.capsal .titol').textContent, nivell: (f.querySelector('.capsal .rombe-nv b') || {}).textContent || null, raresa: f.querySelector('.etiqueta').textContent,
          barra: f.querySelector('.barra-frag b').textContent, dades: f.querySelectorAll('.dada').length, cors: f.querySelectorAll('.dada .cors canvas').length, figura: P(f.querySelector('.figura-viva')),
          efectes: [...f.querySelectorAll('.efecte .nom')].map((e) => e.textContent), textos: [...f.querySelectorAll('.efecte .desc')].map((e) => e.textContent.length),
          nivells: f.querySelectorAll('.fila-nv').length, fets: f.querySelectorAll('.fila-nv.fet').length, ara: f.querySelectorAll('.fila-nv.ara').length, botons: [...f.querySelectorAll('.peu-fitxa .boto')].map((b) => b.className),
        };
      }, PLE);
    // Un que es té, amb prou fragments per pujar
    await page.click('.carta.heroi[data-id=fanaler]');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await page.waitForTimeout(500);
    const a = await mira();
    console.log(JSON.stringify(a));
    must(a.nivell === '1' && a.barra === '9/4' && a.dades === 4 && a.cors === 3 && a.figura >= 4 && a.efectes.length === 2 && a.textos.every((n) => n > 14) && a.nivells === 9 && !a.fets && a.ara === 1, `la fitxa: ${JSON.stringify(a)}`);
    await be('la fitxa');
    await foto('487-heroi-fitxa');
    await page.click('.fitxa-heroi .boto.pot');
    await page.waitForTimeout(500);
    const [b, s] = [await mira(), await desat()];
    must(b.nivell === '2' && b.barra === '5/6' && b.fets === 1 && s.lvl.fanaler === 2 && s.frag.fanaler === 5 && s.disc.lvl.fanaler === 2, `pujar de nivell: ${JSON.stringify([b, s.lvl, s.frag])}`);
    // Sense prou fragments no puja
    await page.click('.fitxa-heroi .peu-fitxa .puja');
    await page.waitForTimeout(300);
    must((await desat()).lvl.fanaler === 2, 'ha pujat sense fragments');
    await be('la fitxa, pujada');
    // La mestria dels rebots, i tornar a la fitxa
    await page.locator('.fitxa-heroi .mestria').scrollIntoViewIfNeeded();
    await page.click('.fitxa-heroi .mestria');
    await page.waitForSelector('.vel.on .reptes', { timeout: 4000 });
    await be('els rebots');
    await page.click('.reptes .boto');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await page.click('.fitxa-heroi .tanca');
    await page.waitForTimeout(400);
    must(!(await page.locator('.vel.on').count()), 'la fitxa no es tanca');
    // Un que no es té: enfosquit, diu quants en falten i porta als cofres
    await page.locator('.carta.heroi[data-id=arna]').scrollIntoViewIfNeeded();
    await page.click('.carta.heroi[data-id=arna]');
    await page.waitForTimeout(700);
    const c = await mira();
    must(c.nivell === null && c.barra === '6/10' && !c.ara && /\b4\b/.test(await page.locator('.fitxa-heroi .falten').innerText()) && c.botons.length === 1, `la fitxa d’un heroi tancat: ${JSON.stringify(c)}`);
    await be('la fitxa tancada');
    await foto('488-heroi-tancat');
    await page.click('.fitxa-heroi .peu-fitxa .boto');
    await page.waitForSelector('.rotlle.cofres', { timeout: 4000 });
    must((await desat()).hero === 'fanaler', 'mirar una fitxa no ha de triar l’heroi');
  } else if (what === 'nou') {
    // El cofre dona els fragments que faltaven: primer es presenta l'heroi, i després surt tot
    await page.click('.rombe[data-va=cofres]');
    await page.waitForTimeout(500);
    await be('els cofres');
    await foto('489-cofres-fragments');
    await R(() => { window.atzar = Math.random; Math.random = () => 0; });
    await page.click('.carta.cofre[data-id=fusta] .obre');
    await page.waitForSelector('.vel.on .heroi-nou', { timeout: 6000 });
    await R(() => { Math.random = window.atzar; });
    await page.waitForTimeout(1500);
    const s = await desat();
    must(s.heroes.includes('arlequi') && s.frag.arlequi === 2 && s.frag.fanaler === 2 && s.disc.heroes.includes('arlequi'), `l’heroi nou: ${JSON.stringify(s)}`);
    await be('un heroi nou');
    await foto('490-heroi-nou');
    await page.click('.heroi-nou .boto.pot');
    await page.waitForSelector('.vel.on .fragments', { timeout: 4000 });
    await page.waitForTimeout(1500);
    must((await desat()).hero === 'arlequi', '«Juga-hi» no el tria');
    const L = await page.locator('.frag-surt').evaluateAll((E) => E.map((e) => [e.querySelector('.mes').textContent, e.classList.contains('nou')]));
    must(JSON.stringify(L) === '[["+2",false],["+3",true]]', `els fragments que surten: ${JSON.stringify(L)}`);
    await be('el que surt del cofre');
    await foto('491-cofre-surt');
    // El d'or: quatre herois
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await R(() => { let k = 9; Math.random = () => (k = (k * 48271) % 2147483647) / 2147483647; });
    await page.click('.carta.cofre[data-id=or] .obre');
    await page.waitForTimeout(2600);
    for (let i = 0; i < 4 && (await page.locator('.vel.on .heroi-nou').count()); i++) {
      await be('un altre heroi nou');
      await page.click('.heroi-nou .boto.tria');
      await page.waitForTimeout(900);
    }
    await R(() => { Math.random = window.atzar; });
    must((await page.locator('.frag-surt').count()) === 4, 'el cofre d’or dona fragments de quatre herois');
    await be('el que surt del cofre d’or');
    await foto('492-cofre-or');
  } else if (what === 'compra') {
    await page.click('.rombe[data-va=cofres]');
    await page.waitForTimeout(500);
    await be('els cofres');
    const compra = async (id) => {
      await page.locator(`.carta.cofre[data-id=${id}] .compra`).scrollIntoViewIfNeeded();
      await page.click(`.carta.cofre[data-id=${id}] .compra`);
      await page.waitForTimeout(350);
      const s = await desat();
      return [s.claus, s.granats, s.cofres.fusta || 0, s.cofres.ferro || 0, s.cofres.or || 0].join();
    };
    must((await compra('or')) === '3,5,0,0,1', 'comprar el d’or');
    must((await compra('or')) === '3,5,0,0,1', 'el d’or s’ha comprat sense prou claus');
    must((await compra('ferro')) === '1,5,0,1,1', 'comprar el de ferro');
    must((await compra('fusta')) === '0,5,1,1,1', 'comprar el de fusta');
    must((await compra('fusta')) === '0,5,1,1,1', 'el de fusta s’ha comprat sense claus');
    must((await page.locator('.carta.cofre .compra.car').count()) === 3 && (await page.locator('.carta.cofre .obre').count()) === 3, 'els botons no diuen el que es pot fer');
    await be('els cofres, comprats');
  } else if (what === 'final') {
    // En acabar una partida es recullen granats i cofres, i a l'inici l'heroi puja amb els seus fragments
    await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(30);
      rb.run.granats = 2;
      rb.g.s.hero.hp = 1;
      let n = 0;
      while (rb.g.s.phase !== 'dead' && n++ < 40) {
        rb.launch(Math.PI / 2, 0.2);
        rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'dead');
      }
      rb.steps(200);
      rb.manual(false);
    });
    await page.waitForTimeout(3000);
    const a = await R(() => ({ deixats: window.rebot.run.granats, granats: window.rebot.save.granats, cofres: window.rebot.save.cofres, linia: document.querySelector('.final .caixa.de-granats b').textContent, dibuixos: document.querySelectorAll('.final .cofres canvas').length, nivell: window.rebot.META.heroLevel(window.rebot.save, 'fanaler').level }));
    console.log(JSON.stringify(a));
    // Zona 2: un cap vençut (4 granats i un cofre de fusta) i els que hagin deixat els enemics d'elit
    must(a.granats === 11 + 4 + a.deixats && a.linia === String(4 + a.deixats) && a.cofres.fusta === 1 && a.dibuixos === 1, `el botí no lliga: ${JSON.stringify(a)}`);
    must(a.nivell === 1, 'jugar no ha de pujar el nivell');
    await shot('59-final-granats.jpg');
    await aInici(page);
    await page.waitForSelector('.placa', { timeout: 5000 });
    await page.waitForTimeout(800);
    await be('l’inici');
    // La placa diu quants fragments té, i el botó de pujar només hi és quan es pot
    must((await page.locator('.placa .barra-frag b').textContent()) === '7/4', 'la barra de la placa');
    await page.click('.boto.puja');
    await page.waitForTimeout(500);
    const b = await R(() => ({ granats: window.rebot.save.granats, frag: window.rebot.save.frag.fanaler, nivell: document.querySelector('.placa .rombe-nv b').textContent, guany: document.querySelector('.camp .guany').textContent, boto: document.querySelectorAll('.boto.puja').length }));
    must(b.granats === a.granats && b.frag === 3 && b.nivell === '2' && /^Nivell 2/.test(b.guany) && !b.boto, `no ha pujat de nivell: ${JSON.stringify(b)}`);
    // Tocar la placa obre la fitxa del que es porta
    await page.click('.placa');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
  } else if (what === 'clavada') {
    // Fanaler de nivell 6: la clavada colpeja al voltant
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const rank = s.hero.rank;
      const atk = s.hero.atk;
      // Llança cap a l'enemic més proper i es clava just abans de tocar-lo
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => Math.hypot(p.x - s.hero.x, p.y - s.hero.y) - Math.hypot(q.x - s.hero.x, q.y - s.hero.y))[0];
      const hp = e.hp;
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      rb.steps(600, () => Math.hypot(e.x - s.hero.x, e.y - s.hero.y) < e.r + s.hero.r + 12 || s.phase !== 'flight');
      const ok = rb.skill(0, 0);
      rb.steps(4);
      return { rank, atk, ok, hurt: hp - e.hp, burst: rb.log.includes('burst'), hits: rb.log.filter((t) => t === 'hit').length };
    });
    console.log(JSON.stringify(a));
    must(a.rank === 2 && a.atk === 12, `el nivell no ha entrat a la sala: ${JSON.stringify(a)}`);
    must(a.ok && a.burst && a.hurt >= 5, `la clavada no ha colpejat: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('60-clavada.jpg');
  } else throw new Error('captura desconeguda: ' + what);
};
