// Captures i comprovacions dels herois: la graella per raresa, la fitxa de cadascun, els fragments que surten de les gerres, un heroi nou,
// el botí al final d'una partida i l'habilitat millorada.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&nivell=1&frags=fanaler:19,arlequi:64,roc:83,arna:6,cremallot:4,escuder:3" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&herois=tots&nivell=8&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=graella&dia=20000&frags=arlequi:12&idioma=en&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:19,arna:6" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:19,arna:6&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=fitxa&dia=20000&frags=fanaler:19,arna:6&idioma=en&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=nou&dia=20000&frags=arlequi:78&safirs=975" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=nou&dia=20000&frags=arlequi:78&safirs=975&idioma=es&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/herois.cjs "captura=final&seed=12&zona=2&pas=4&reliquies=oli,tall,espurna&granats=11&frags=fanaler:17" 360 760 2
//   node tools/play.cjs tools/guions/herois.cjs "captura=clavada&seed=7&pas=3&sala=hard&nivell=6" 360 760 2
const { aInici, alsCofres } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  // Els fragments que calen per obrir un heroi i per pujar-lo, segons les regles del joc
  const cal = (id, nivell = 0) => R(async ([i, n]) => { const H = await import(new URL('js/herois.js', location.href).href); return n ? H.priceOf(i, n) : H.obreDe(i); }, [id, nivell]);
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
      for (const e of document.querySelectorAll('.vel.on *, .camp .mig *, .camp .placa *')) {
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
  const desat = () => R(() => { const s = window.rebot.save; return { hero: s.hero, heroes: s.heroes.slice(), lvl: { ...s.lvl }, frag: { ...s.frag }, cofres: { ...s.cofres }, granats: s.granats, disc: JSON.parse(localStorage.getItem('rebot.desat.v1')) }; });
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Quants punts d'un dibuix no són foscos, en tant per cent
  const PLE = `(cv) => { if (!cv || !cv.width) return 0; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 200) n++; return Math.round((n / (d.length / 16)) * 100); }`;

  if (what === 'graella') {
    await page.waitForTimeout(900);
    await be('l’inici');
    await page.click('.canvia');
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
    await page.click('.canvia');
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
    const [p1, p2, obre] = [await cal('fanaler', 1), await cal('fanaler', 2), await cal('arna')];
    must(a.nivell === '1' && a.barra === `19/${p1}` && a.dades === 4 && a.cors === 3 && a.figura >= 4 && a.efectes.length === 2 && a.textos.every((n) => n > 14) && a.nivells === 9 && !a.fets && a.ara === 1, `la fitxa: ${JSON.stringify(a)}`);
    await be('la fitxa');
    await foto('487-heroi-fitxa');
    await page.click('.fitxa-heroi .boto.pot');
    await page.waitForTimeout(500);
    const [b, s] = [await mira(), await desat()];
    must(b.nivell === '2' && b.barra === `${19 - p1}/${p2}` && b.fets === 1 && s.lvl.fanaler === 2 && s.frag.fanaler === 19 - p1 && s.disc.lvl.fanaler === 2, `pujar de nivell: ${JSON.stringify([b, s.lvl, s.frag])}`);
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
    // Un que no es té: enfosquit, diu quants en falten i porta a les gerres
    await page.locator('.carta.heroi[data-id=arna]').scrollIntoViewIfNeeded();
    await page.click('.carta.heroi[data-id=arna]');
    await page.waitForTimeout(700);
    const c = await mira();
    must(c.nivell === null && c.barra === `6/${obre}` && !c.ara && new RegExp(`\\b${obre - 6}\\b`).test(await page.locator('.fitxa-heroi .falten').innerText()) && c.botons.length === 1, `la fitxa d’un heroi tancat: ${JSON.stringify(c)}`);
    await be('la fitxa tancada');
    await foto('488-heroi-tancat');
    await page.click('.fitxa-heroi .peu-fitxa .boto');
    await page.waitForSelector('.rotlle.baguls.de-gerres', { timeout: 4000 });
    must((await desat()).hero === 'fanaler', 'mirar una fitxa no ha de triar l’heroi');
  } else if (what === 'nou') {
    // La gerra dona els fragments que faltaven: primer es presenta l'heroi, i després surt tot
    await alsCofres(page);
    await page.waitForTimeout(400);
    await page.click('.apartats [data-sub=gerres]');
    await page.waitForTimeout(500);
    await be('les gerres');
    await R(() => { window.atzar = Math.random; Math.random = () => 0; });
    await page.click('.gerra[data-id=fang] .obre');
    await page.waitForSelector('.vel.on .heroi-nou', { timeout: 6000 });
    await R(() => { Math.random = window.atzar; });
    await page.waitForTimeout(1500);
    const s = await desat();
    must(s.heroes.includes('arlequi') && s.frag.fanaler >= 1 && s.disc.heroes.includes('arlequi'), `l’heroi nou: ${JSON.stringify(s)}`);
    await be('un heroi nou');
    await foto('490-heroi-nou');
    await page.click('.heroi-nou .boto.pot');
    await page.waitForSelector('.vel.on .fragments', { timeout: 4000 });
    await page.waitForTimeout(1500);
    must((await desat()).hero === 'arlequi', '«Juga-hi» no el tria');
    const L = await page.locator('.frag-surt').evaluateAll((E) => E.map((e) => [e.querySelector('.mes').textContent, e.classList.contains('nou')]));
    must(L.length === 5 && L.filter((x) => x[1]).length === 1, `els fragments que surten: ${JSON.stringify(L)}`);
    await be('el que surt de la gerra');
    await foto('491-gerra-surt');
    // La gerra negra: set herois
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await R(() => { let k = 9; Math.random = () => (k = (k * 48271) % 2147483647) / 2147483647; });
    await page.click('.gerra[data-id=negra] .obre');
    await page.waitForTimeout(2600);
    for (let i = 0; i < 6 && (await page.locator('.vel.on .heroi-nou').count()); i++) {
      await be('un altre heroi nou');
      await page.click('.heroi-nou .boto.tria');
      await page.waitForTimeout(900);
    }
    await R(() => { Math.random = window.atzar; });
    must((await page.locator('.frag-surt').count()) === 7, 'la gerra negra dona fragments de set herois');
    await be('el que surt de la gerra negra');
    await foto('492-gerra-negra');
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
    // Zona 2: un cap vençut (8 granats i la clau d'un cofre de fusta), els que hagin deixat els enemics d'elit i els safirs de les sales passades
    must(a.granats === 11 + 8 + a.deixats && a.linia === String(8 + a.deixats) && a.cofres.fusta === 1 && a.dibuixos === 2, `el botí no lliga: ${JSON.stringify(a)}`);
    must(a.nivell === 1, 'jugar no ha de pujar el nivell');
    await shot('59-final-granats.jpg');
    await aInici(page);
    await page.waitForSelector('.placa', { timeout: 5000 });
    await page.waitForTimeout(800);
    await be('l’inici');
    // La placa diu quants fragments té i avisa quan pot pujar; tocant-la, la fitxa, i d'allà es puja
    must((await page.locator('.placa .barra-frag b').textContent()) === `17/${await cal('fanaler', 1)}`, 'la barra de la placa');
    must((await page.locator('.placa.pot').count()) === 1 && !(await page.locator('.canvia.pendent').count()), 'l’avís ha de ser a la placa, i no a «Canvia d’heroi»');
    await page.click('.placa');
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await page.click('.fitxa-heroi .boto.pot');
    await page.waitForTimeout(500);
    await page.click('.fitxa-heroi .tanca');
    await page.waitForTimeout(500);
    const b = await R(() => ({ granats: window.rebot.save.granats, frag: window.rebot.save.frag.fanaler, nivell: document.querySelector('.placa .rombe-nv b').textContent, pot: document.querySelectorAll('.placa.pot').length }));
    must(b.granats === a.granats && b.frag === 17 - (await cal('fanaler', 1)) && b.nivell === '2' && !b.pot, `no ha pujat de nivell: ${JSON.stringify(b)}`);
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
