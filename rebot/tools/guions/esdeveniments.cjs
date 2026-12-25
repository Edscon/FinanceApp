// Captures i comprovacions, dins del joc, de les sales de la versió 0.012: altar, repte, sala maleïda i paret esquerdada.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=altar&seed=5&pas=3&sala=altar&hp=6" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=altar-just&seed=5&pas=3&sala=altar&hp=3" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=repte&seed=6&pas=3&sala=repte&repte=torns" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=repte-net&seed=6&pas=3&sala=repte&repte=net" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=maleida&seed=7&zona=2&pas=3&sala=maleida" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=secret&seed=5&pas=3&secret=1" 360 760 2
//   node tools/play.cjs tools/guions/esdeveniments.cjs "captura=portes&seed=12&pas=3" 360 760 2
const premi = require('../premi.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  await R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(40);
    // Fa córrer el joc fins que l'heroi torna a estar quiet
    window.espera = () => {
      const s = rb.g.s;
      rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(30);
    };
    // Juga amb el millor llançament fins que la sala queda neta (o s'acaben els torns)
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
    window.panell = () => {
      const t = document.querySelector('.vel.on .titol');
      return t ? t.textContent : '';
    };
  });
  const text = () => R(() => window.panell());

  if (what === 'altar' || what === 'altar-just') {
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      return { altar: s.props.filter((p) => p.type === 'altar').length, enemics: s.enemies.length, hp: s.hero.hp, kind: rb.g.room.kind, hint: rb.g.hint };
    });
    console.log(JSON.stringify(a));
    must(a.altar === 1 && a.enemics >= 3 && a.kind === 'altar', 'la sala ha de tenir un altar guardat per enemics');
    if (what === 'altar') {
      await R(() => window.rebot.steps(60));
      await shot('96-altar.jpg');
    }
    // Mentre hi ha enemics, l'altar només fa de paret; un cop neta la sala, s'hi pot fer l'ofrena
    await R(() => {
      for (const e of window.rebot.g.s.enemies) e.hp = 1;
      window.neteja(25);
    });
    await premi(page);
    const pre = await R((hp0) => {
      const rb = window.rebot;
      const s = rb.g.s;
      // Les proves de l'ofrena es fan amb la vida del principi
      s.hero.hp = hp0;
      rb.steps(5);
      return { phase: s.phase, open: rb.UI.isOpen(), hint: rb.g.hint, used: !!s.props.find((p) => p.type === 'altar').used };
    }, a.hp);
    console.log(JSON.stringify(pre));
    must(pre.phase === 'clear' && !pre.open && !pre.used, 'la sala s’ha de netejar sense que l’altar s’obri sol');
    must(pre.hint.includes('altar'), `falta la pista de l'altar: «${pre.hint}»`);
    // Tocar l'altar obre les ofrenes
    await R(() => {
      const rb = window.rebot;
      const m = rb.shotTo('altar');
      rb.launch(m.ang, m.p);
      window.espera();
      rb.steps(40);
    });
    await page.waitForTimeout(700);
    must((await text()) === 'Altar', `no s'ha obert l'altar: «${await text()}»`);
    const cards = await R(() => [...document.querySelectorAll('.carta.ofrena')].map((c) => ({ no: c.classList.contains('car'), cors: c.querySelectorAll('.cors canvas').length })));
    console.log(JSON.stringify(cards));
    must(cards.length === 2 && cards[0].cors === 1 && cards[1].cors === 2, 'hi ha d’haver dues ofrenes: un cor i dos cors');
    if (what === 'altar-just') {
      // Amb un cor i mig, només es pot fer l'ofrena petita; la gran no fa res
      must(!cards[0].no && cards[1].no, 'amb tres mig cors només es pot fer l’ofrena petita');
      await page.waitForTimeout(400);
      await page.click('.carta.ofrena:nth-of-type(2)');
      await page.waitForTimeout(500);
      must((await text()) === 'Altar', 'l’ofrena gran no s’havia de poder fer');
      must((await R(() => window.rebot.g.s.hero.hp)) === a.hp, 'no s’havia de perdre vida');
      // Passar de llarg: l'altar es queda com estava i s'hi pot tornar
      await page.click('.vel.on .boto.fluix');
      await page.waitForTimeout(400);
      const b = await R(() => {
        const rb = window.rebot;
        rb.steps(30);
        return { open: rb.UI.isOpen(), used: !!rb.g.s.props.find((p) => p.type === 'altar').used, hp: rb.g.s.hero.hp };
      });
      console.log(JSON.stringify(b));
      must(!b.open && !b.used && b.hp === a.hp, 'passar de llarg no ha de canviar res');
      return;
    }
    must(!cards[0].no && !cards[1].no, 'amb tres cors es poden fer totes dues ofrenes');
    await page.waitForTimeout(900);
    await shot('97-altar-ofrenes.jpg');
    // L'ofrena gran: dos cors menys i una relíquia a triar
    const n0 = await R(() => window.rebot.run.relics.join());
    await page.waitForTimeout(400);
    await page.click('.carta.ofrena:nth-of-type(2)');
    await page.waitForTimeout(500);
    await R(() => window.rebot.steps(80));
    await page.waitForTimeout(700);
    must((await text()) === 'Regal de l’altar', `no s'ha obert la tria de relíquies: «${await text()}»`);
    must((await R(() => window.rebot.g.s.hero.hp)) === a.hp - 4, 'l’ofrena gran costa dos cors');
    await page.waitForTimeout(400);
    await page.click('.vel.on .carta');
    await page.waitForTimeout(600);
    const c = await R(() => {
      const rb = window.rebot;
      rb.steps(40);
      const s = rb.g.s;
      const p = s.props.find((x) => x.type === 'altar');
      // Tornar-hi no dona res més
      const h = s.hero;
      const n = rb.log.length;
      rb.launch(Math.atan2(p.y - h.y, p.x - h.x), 0.8);
      window.espera();
      rb.steps(40);
      return { relics: rb.run.relics.join(), used: !!p.used, open: rb.UI.isOpen(), hurt: s.stats.hurt, uses: rb.log.slice(n).filter((t) => t === 'use').length, hp: s.hero.hp };
    });
    console.log(JSON.stringify(c));
    must(c.relics !== n0, 'l’altar ha de donar una relíquia');
    must(c.used && !c.open && c.uses === 0, 'un cop feta l’ofrena, l’altar ja no dona res');
    must(c.hurt === 0, 'l’ofrena no compta com a mal rebut');
  } else if (what === 'repte' || what === 'repte-net') {
    const a = await R(() => {
      const rb = window.rebot;
      // Es torna a entrar a la sala per veure el rètol d'entrada des del principi
      rb.enter('repte', true);
      rb.steps(30);
      return { ch: rb.g.room.spec.challenge, label: rb.g.label, banner: rb.g.banner && [rb.g.banner.text, rb.g.banner.sub], enemics: rb.g.s.enemies.length };
    });
    console.log(JSON.stringify(a));
    must(a.ch && a.ch.kind === (what === 'repte' ? 'torns' : 'net'), 'la sala no porta el repte demanat');
    must(a.banner && a.banner[0] === 'Repte' && a.banner[1] === a.ch.text, 'en entrar s’ha de dir la condició');
    must(a.label.startsWith('Repte · '), `el rètol de dalt ha de seguir el repte: ${a.label}`);
    if (what === 'repte') {
      await shot('98-repte.jpg');
      // Es juga fins a netejar la sala: amb premi si ha estat dins dels torns, sense si no
      const b = await R(() => {
        const rb = window.rebot;
        const s = rb.g.s;
        for (const e of s.enemies) e.hp = Math.min(e.hp, 4);
        const turns = window.neteja(20);
        rb.steps(120);
        return { turns, turn: s.turn, phase: s.phase, label: rb.g.label, lost: rb.g.challenge.lost };
      });
      await page.waitForTimeout(700);
      const t = await text();
      console.log(JSON.stringify(b), t);
      must(b.phase === 'clear', `la sala s'havia de netejar: ${b.phase}`);
      const won = b.turn <= a.ch.n;
      must(won === !b.lost, 'el repte s’ha comptat malament');
      must(b.label === (won ? 'Repte superat' : 'Repte perdut'), `rètol final: ${b.label}`);
      must(t === (won ? 'Premi del repte' : 'Tria una relíquia'), `premi: «${t}»`);
      if (won) {
        await page.waitForTimeout(900);
        await shot('99-repte-superat.jpg');
      }
    } else {
      // Rebre un cop fa perdre el repte: s'avisa, la sala es pot acabar i el premi és el d'un combat qualsevol
      const b = await R(() => {
        const rb = window.rebot;
        const s = rb.g.s;
        s.stats.hurt = 1;
        rb.steps(10);
        const mid = { label: rb.g.label, lost: rb.g.challenge.lost };
        for (const e of s.enemies) e.hp = 1;
        window.neteja(20);
        rb.steps(120);
        return { mid, phase: s.phase, label: rb.g.label, banner: rb.g.banner && rb.g.banner.sub, relics: rb.run.relics.length };
      });
      await page.waitForTimeout(700);
      const t = await text();
      console.log(JSON.stringify(b), t);
      must(b.mid.lost && b.mid.label === 'Repte perdut', 'amb vida perduda, el repte s’ha de perdre a l’instant');
      must(b.phase === 'clear' && t === 'Tria una relíquia', `un repte perdut dona el premi d’un combat qualsevol: «${t}»`);
    }
  } else if (what === 'maleida') {
    const a = await R(() => {
      const rb = window.rebot;
      rb.enter('maleida', true);
      const s = rb.g.s;
      rb.steps(30);
      return {
        banner: rb.g.banner && [rb.g.banner.text, rb.g.banner.sub],
        enemics: s.enemies.map((e) => `${e.type}:${e.trait || '-'}`),
        sense: s.enemies.filter((e) => !e.trait && rb.RUN.traitsFor(e.type).length).length,
      };
    });
    console.log(JSON.stringify(a));
    must(a.banner && a.banner[0] === 'Sala maleïda', 'en entrar s’ha d’avisar que la sala és maleïda');
    must(a.sense === 0 && a.enemics.filter((e) => !e.endsWith(':-')).length >= 3, 'tots els enemics que poden han de ser campions');
    await shot('100-sala-maleida.jpg');
    const b = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (const e of s.enemies) e.hp = 1;
      const turns = window.neteja(25);
      rb.steps(120);
      return { turns, phase: s.phase, sparks: rb.run.sparks + s.sparks };
    });
    await page.waitForTimeout(700);
    const t = await text();
    console.log(JSON.stringify(b), t);
    must(b.phase === 'clear' || b.phase === 'dead', `fase inesperada: ${b.phase}`);
    if (b.phase === 'clear') must(t === 'Botí maleït', `la sala maleïda dona una relíquia: «${t}»`);
  } else if (what === 'secret') {
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const w = s.props.filter((p) => p.type === 'esquerda');
      return { n: w.length, x: w[0] && w[0].x, y: w[0] && w[0].y, tip: rb.g.tip };
    });
    console.log(JSON.stringify(a));
    must(a.n === 1 && (a.x === 3 || a.x === 175), 'hi ha d’haver una paret esquerdada en un costat');
    await R(() => window.rebot.steps(60));
    await shot('101-secret.jpg');
    // Dos cops: el primer l'esquerda i el segon l'obre
    const hit = () =>
      R(() => {
        const rb = window.rebot;
        const s = rb.g.s;
        let top = null;
        for (let i = 0; i < 360 && !top; i++) {
          const ang = (i / 360) * Math.PI * 2;
          const c = rb.SIM.clone(s);
          c.rec = true;
          c.events = [];
          rb.SIM.launch(c, ang, 1);
          rb.SIM.settle(c);
          if (c.hero.hp === s.hero.hp && c.events.some((e) => e.t === 'crack' || (e.t === 'smash' && e.type === 'esquerda'))) top = ang;
        }
        if (top === null) return { found: false };
        const n = rb.log.length;
        const gold0 = rb.run.gold + s.gold;
        const sp0 = rb.run.sparks + s.sparks;
        rb.launch(top, 1);
        window.espera();
        const w = s.props.find((p) => p.type === 'esquerda');
        return { found: true, log: rb.log.slice(n).filter((t) => t === 'crack' || t === 'smash'), alive: !!(w && w.alive), hp: w ? w.hp : 0, gold: rb.run.gold + s.gold - gold0, sparks: rb.run.sparks + s.sparks - sp0, phase: s.phase };
      });
    const b = await hit();
    console.log(JSON.stringify(b));
    must(b.found && b.log.includes('crack') && b.alive && b.hp === 1, 'el primer cop l’ha d’esquerdar');
    await shot('102-secret-tocat.jpg');
    const c = await hit();
    console.log(JSON.stringify(c));
    must(c.found && c.log.includes('smash') && !c.alive, 'el segon cop l’ha d’obrir');
    must(c.gold >= 10 && c.sparks >= 2, `el secret ha de donar or i espurnes: ${JSON.stringify(c)}`);
  } else if (what === 'portes') {
    // Les tres portes noves: nom, icona i, en apuntar-hi, què hi ha darrere
    await R(() => {
      for (const e of window.rebot.g.s.enemies) e.hp = 1;
      window.neteja(25);
    });
    await premi(page);
    const a = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      const kinds = ['repte', 'maleida', 'altar'];
      s.doors.forEach((d, i) => (d.kind = kinds[i % kinds.length]));
      // Un tir que la punteria ensenyi sencer (amb més de tres rebots, la porta no surt a la línia)
      let m = rb.shotTo(0);
      for (let k = 0; k < 180; k++) {
        const ang = (k / 180) * Math.PI * 2;
        const hit = rb.SIM.preview(s, ang, 1, 300, 3).hit;
        if (hit && hit.door === 0) {
          m = { ang, p: 1 };
          break;
        }
      }
      rb.aim(m.ang, m.p);
      rb.steps(20);
      return { phase: s.phase, doors: s.doors.map((d) => d.kind), hint: rb.g.hint, m };
    });
    console.log(JSON.stringify(a));
    must(a.phase === 'clear' && a.doors.length >= 2, 'calen portes obertes');
    must(a.hint === 'Compleix la condició i la relíquia serà millor.', `en apuntar a la porta s'ha de dir què hi ha: «${a.hint}»`);
    await shot('103-portes-noves.jpg');
    // Sortir per la porta del repte porta a una sala de repte
    const b = await R((m) => {
      const rb = window.rebot;
      rb.aim(null);
      rb.launch(m.ang, m.p);
      rb.steps(400, () => rb.g.room.kind === 'repte');
      rb.steps(40);
      return { kind: rb.g.room.kind, ch: rb.g.room.spec.challenge, label: rb.g.label };
    }, a.m);
    console.log(JSON.stringify(b));
    must(b.kind === 'repte' && b.ch && b.label.startsWith('Repte'), 'la porta del repte ha de portar a una sala de repte');
  } else {
    throw new Error('captura desconeguda: ' + what);
  }
};
