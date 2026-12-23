// Captures i comprovacions, dins del joc, de les relíquies de la versió 0.013: maleïdes, llegendàries i conjunts.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=noves&seed=9&pas=3&reliquies=pedra" 360 760 2
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=conjunts&seed=9&pas=3&reliquies=pedra,guant,cor" 360 760 2
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=maleit&seed=7&zona=1&pas=3&sala=maleida" 360 760 2
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=tempesta&seed=5&pas=3&reliquies=tempesta,eco&enemics=rata,ratpenat&n=5" 360 760 2
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=botiga&seed=11&pas=3&sala=botiga&or=300&reliquies=segell,bossa" 360 640 2
//   node tools/play.cjs tools/guions/reliquies.cjs "captura=botiga&seed=11&pas=3&sala=botiga&or=300&reliquies=segell,bossa" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await R(async () => {
    const rb = window.rebot;
    window.REL = await import('./js/relics.js');
    rb.manual(true);
    rb.steps(40);
    // Fa córrer el joc fins que l'heroi torna a estar quiet
    window.espera = () => {
      const s = rb.g.s;
      rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(30);
    };
    window.neteja = (max) => {
      const s = rb.g.s;
      let turns = 0;
      while (turns < max && s.phase === 'aim') {
        rb.launch(rb.bestShot().ang, 1);
        window.espera();
        turns++;
      }
      return turns;
    };
    // El que es llegeix a les targetes del panell obert
    window.targetes = () =>
      [...document.querySelectorAll('.vel.on .carta')].map((c) => ({
        nom: c.querySelector('.nom').textContent,
        rar: (c.querySelector('.rar') || {}).textContent || '',
        conj: (c.querySelector('.conj') || {}).textContent || '',
        activa: !!c.querySelector('.conj.on'),
        maleida: c.classList.contains('maleida'),
        preu: (c.querySelector('.preu') || {}).textContent || '',
      }));
    // Obre la tria amb les relíquies que es diguin (la mateixa pantalla que surt en netejar una sala)
    window.tria = (ids) => rb.UI.relicChoice({ relics: ids.map((id) => window.REL.RELIC[id]), owned: rb.run.relics, skip: 12, onPick: rb.take });
  });
  const cards = () => R(() => window.targetes());
  const title = () => R(() => (document.querySelector('.vel.on .titol') || {}).textContent || '');
  let names = null;
  const nameOf = (id) => names[id];
  names = await R(() => Object.fromEntries(window.REL.RELICS.map((r) => [r.id, r.name])));
  const tap = async (i) => {
    await page.waitForTimeout(500);
    await page.locator('.vel.on .carta').nth(i).click();
    await page.waitForTimeout(700);
  };

  if (what === 'noves') {
    // Una llegendària, una maleïda i una comuna nova: cada una es llegeix diferent
    await R(() => window.tria(['corona', 'vidre', 'pic']));
    await page.waitForTimeout(900);
    const c = await cards();
    console.log(JSON.stringify(c));
    must(c.length === 3 && c[0].rar === 'Llegendària' && c[1].rar === 'Maleïda' && c[1].maleida && c[2].rar === 'Comuna', 'cada targeta ha de dir la seva raresa');
    must(c[0].conj === 'Conjunt de la Fortuna' && c[1].conj === 'Conjunt de la Sang', 'les tres són d’un conjunt i ho han de dir');
    await shot('105-reliquies-noves.jpg');
    // El Pacte de vidre: més mal i un cor màxim menys, de seguida
    const pre = await R(() => ({ max: window.rebot.g.s.hero.maxHp, hp: window.rebot.g.s.hero.hp, mul: window.rebot.g.s.mods.atkMul }));
    await tap(1);
    const post = await R(() => ({ max: window.rebot.g.s.hero.maxHp, hp: window.rebot.g.s.hero.hp, mul: window.rebot.g.s.mods.atkMul, relics: window.rebot.run.relics, runHp: window.rebot.run.hp }));
    console.log(JSON.stringify({ pre, post }));
    must(post.relics.includes('vidre') && post.max === pre.max - 2 && post.hp <= post.max && post.runHp === post.hp, 'el Pacte de vidre ha de treure un cor màxim');
    must(Math.abs(post.mul - pre.mul * 1.6) < 1e-9, 'i ha de fer un 60 % més de mal');
  } else if (what === 'conjunts') {
    // Amb dues peces del Ferro ja hi ha el primer avantatge
    const a = await R(() => ({ atk: window.rebot.RUN.modsOf(window.rebot.run).atk, hero: window.rebot.g.s.hero.atk }));
    must(a.atk === 3 + 2, `amb la Pedra i el Guant, l’atac extra ha de ser 5: ${a.atk}`);
    // La tria diu què s'activaria amb cada relíquia
    await R(() => window.tria(['martell', 'bena', 'oli']));
    await page.waitForTimeout(900);
    const c = await cards();
    console.log(JSON.stringify(c));
    must(c[0].activa && c[0].conj === 'Activa el conjunt del Ferro: +3 d’atac més.', `el Martell seria la tercera peça: «${c[0].conj}»`);
    must(c[1].activa && c[1].conj === 'Activa el conjunt de la Sang: Tens un cor màxim més.', `la Bena seria la segona de la Sang: «${c[1].conj}»`);
    must(!c[2].activa && c[2].conj === 'Es pot fondre amb Fona nova', `l’Oli no és de cap conjunt i només avisa de la fusió: «${c[2].conj}»`);
    await shot('106-conjunt-tria.jpg');
    await tap(0);
    const b = await R(() => ({ atk: window.rebot.RUN.modsOf(window.rebot.run).atk, hero: window.rebot.g.s.hero.atk, relics: window.rebot.run.relics }));
    console.log(JSON.stringify(b));
    must(b.relics.includes('martell') && b.atk === 3 + 2 + 3 && b.hero === a.hero + 3, 'amb tres peces del Ferro, tres punts d’atac més');
    // La llista de relíquies fa el resum dels conjunts
    await R(() => window.rebot.UI.relicList({ relics: window.rebot.run.relics }));
    await page.waitForTimeout(900);
    const l = await R(() => ({
      conjunts: [...document.querySelectorAll('.vel.on .conjunt')].map((x) => [x.querySelector('.cap b').textContent, x.querySelector('.cap span').textContent, x.querySelectorAll('.pas.on').length]),
      cartes: document.querySelectorAll('.vel.on .carta').length,
      ample: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    console.log(JSON.stringify(l));
    must(JSON.stringify(l.conjunts) === JSON.stringify([['Conjunt del Ferro', '3 peces', 2], ['Conjunt de la Sang', '1 peça', 0]]), 'el resum dels conjunts no és el que toca');
    must(l.cartes === 4 && !l.ample, 'la llista ha de mostrar les quatre relíquies sense desbordar');
    await shot('107-conjunts.jpg');
  } else if (what === 'maleit') {
    // La sala maleïda sempre ofereix una relíquia maleïda (l'última targeta)
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (const e of s.enemies) e.hp = 1;
      const turns = window.neteja(25);
      rb.steps(120);
      return { turns, phase: s.phase };
    });
    await page.waitForTimeout(900);
    const t = await title();
    const c = await cards();
    console.log(JSON.stringify(b), t, JSON.stringify(c));
    must(b.phase === 'clear', `la sala s’havia de netejar: ${b.phase}`);
    must(t === 'Botí maleït' && c.length === 3 && c[2].maleida && c[2].rar === 'Maleïda' && !c[0].maleida && !c[1].maleida, 'la tercera targeta ha de ser la maleïda');
    await shot('108-boti-maleit.jpg');
    await tap(2);
    const r = await R(() => ({ relics: window.rebot.run.relics, curse: window.rebot.run.relics.map((id) => !!window.REL.RELIC[id].curse) }));
    console.log(JSON.stringify(r));
    must(r.curse.filter(Boolean).length === 1, 'la relíquia maleïda s’ha d’haver afegit');
  } else if (what === 'tempesta') {
    // Tempesta: el primer rebot de paret ja fa mal a tots els enemics, sense tocar-ne cap
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (const e of s.enemies) e.hp = e.maxHp = 400;
      const n = s.enemies.length;
      rb.launch(Math.PI * 1.02, 1); // cap a la paret de l'esquerra
      rb.steps(400, () => s.enemies.some((e) => e.hp < e.maxHp));
      const tocats = s.enemies.filter((e) => e.hp === e.maxHp - 2).length;
      rb.steps(5);
      return { n, tocats, hits: s.stats.hits };
    });
    console.log(JSON.stringify(a));
    must(a.n >= 3 && a.tocats === a.n && a.hits === 0, 'el rebot de paret ha de fer 2 de mal a tots els enemics');
    await shot('109-tempesta.jpg');
    // Eco: cada cop de l'heroi en porta un segon de la meitat
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      window.espera();
      if (s.phase !== 'aim') return { phase: s.phase };
      const shot2 = rb.bestShot();
      const log = [];
      const hp = new Map(s.enemies.map((e) => [e.id, e.hp]));
      rb.launch(shot2.ang, 1);
      // Es mira la vida a cada pas: un cop de l'heroi i el seu eco cauen al mateix pas
      for (let i = 0; i < 1500 && s.phase === 'flight'; i++) {
        const before = s.stats.hits;
        rb.steps(1);
        if (s.stats.hits > before) for (const e of s.enemies) if (hp.get(e.id) !== e.hp) log.push(hp.get(e.id) - e.hp);
        for (const e of s.enemies) hp.set(e.id, e.hp);
      }
      return { phase: s.phase, hits: s.stats.hits, log: log.slice(0, 6) };
    });
    console.log(JSON.stringify(b));
    must(b.hits > 0, 'el segon llançament havia de tocar algú');
  } else if (what === 'botiga') {
    // Segell del mercader: tot un 25 % més barat. I, amb la Bossa, el conjunt de la Fortuna ja té dues peces.
    const a = await R(() => {
      const rb = window.rebot;
      const m = rb.RUN.modsOf(rb.run);
      // Es mira el que vendria una botiga amb una còpia de la partida, per no gastar l'atzar de la de debò
      const stock = rb.RUN.shopStock(JSON.parse(JSON.stringify(rb.run)));
      return { kind: rb.g.room.kind, zone: rb.run.zone, price: m.price, gold: m.gold, stock: stock.map((it) => ({ ...it, rar: it.relic ? window.REL.RELIC[it.relic].rar : 0 })) };
    });
    console.log(JSON.stringify(a));
    must(a.kind === 'botiga' && a.price === 0.75, 'amb el Segell, el preu ha de ser el 75 %');
    must(Math.abs(a.gold - 1.3 * 1.25) < 1e-9, 'la Bossa i el Segell activen el conjunt de la Fortuna');
    for (const it of a.stock) {
      const top = it.relic ? [0, 28, 48, 78, 125][it.rar] * 1.15 * 0.75 : it.blind ? 36 * 0.75 : (12 + a.zone * 5) * 0.75;
      must(it.price > 0 && it.price <= Math.round(top), `preu massa alt: ${JSON.stringify(it)}`);
    }
    must(a.stock.find((it) => it.heal).price === Math.round((12 + a.zone * 5) * 0.75), 'la poció també té descompte');
    // L'aposta: una relíquia a cegues, que es destapa en pagar-la
    await R(() => {
      const rb = window.rebot;
      const t = rb.shotTo('botiga');
      rb.launch(t.ang, t.p);
      rb.steps(600, (log) => log.includes('use'));
      rb.steps(60);
      rb.manual(false);
    });
    await page.waitForSelector('.vel.on .carta', { timeout: 8000 });
    await page.waitForTimeout(1500);
    const fits = async () => {
      const b = await R(() => {
        const r = document.querySelector('.vel.on .cos').getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: window.innerHeight };
      });
      if (b.top < 0 || b.bottom > b.h) console.log(`el panell va de ${b.top} a ${b.bottom} en una pantalla de ${b.h}`);
      return b.top >= 0 && b.bottom <= b.h;
    };
    const c = await cards();
    const i = c.findIndex((x) => x.nom === 'Relíquia a cegues');
    const pre = await R(() => ({ gold: window.rebot.run.gold, relics: window.rebot.run.relics.slice() }));
    console.log(JSON.stringify(c.map((x) => [x.nom, x.preu])), JSON.stringify(pre));
    must(c.length === 4 && i === 2 && c[3].nom === 'Poció' && c[i].preu === String(Math.round(36 * 0.75)), 'la botiga ha de tenir dues relíquies a la vista, la relíquia a cegues (amb el descompte) i la poció');
    must(await fits(), 'la botiga no hi cap a la pantalla');
    // Amb 300 d'or tot es pot pagar: només la poció queda apagada, perquè la vida ja és plena
    const dim = await R(() => [...document.querySelectorAll('.vel.on .carta')].map((x) => x.classList.contains('car')));
    must(JSON.stringify(dim) === '[false,false,false,true]', `targetes apagades sense motiu: ${JSON.stringify(dim)}`);
    await shot('110-botiga-a-cegues.jpg');
    await page.locator('.vel.on .carta').nth(i).click();
    await page.waitForTimeout(900);
    const c2 = await cards();
    const post = await R(() => ({ gold: window.rebot.run.gold, relics: window.rebot.run.relics.slice(), destapada: document.querySelectorAll('.vel.on .carta.destapada').length }));
    console.log(JSON.stringify(c2.map((x) => [x.nom, x.preu])), JSON.stringify(post));
    const got = post.relics.filter((id) => !pre.relics.includes(id));
    must(got.length === 1 && post.gold === pre.gold - 27 && post.destapada === 1, 'en pagar-la s’ha d’afegir una relíquia i cobrar el preu');
    must(c2[i].nom === nameOf(got[0]) && c2[i].preu === 'Venut', `la targeta s’ha de destapar: ${JSON.stringify(c2[i])}`);
    must(!c.slice(0, 2).some((x) => x.nom === c2[i].nom), 'no pot sortir cap de les que la botiga ja ensenyava');
    must(await fits(), 'la botiga, amb la relíquia destapada, no hi cap a la pantalla');
    await shot('111-a-cegues-destapada.jpg');
  } else {
    throw new Error(`captura desconeguda: ${what}`);
  }
};
