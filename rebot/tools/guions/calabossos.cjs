// Captures i comprovacions dels calabossos: la tria de mapa, les dificultats i la Torre del Rellotge amb els seus caps.
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=tria&calabos=torre&granats=240&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=tancat&granats=20&codex=mig" 360 640 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=victoria&seed=4&zona=4&sala=cap&pas=6&millores=max" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=taller&calabos=torre&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=maquina&calabos=torre&seed=12&zona=2&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=roda&calabos=torre&seed=7&pas=2" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=cucut&calabos=torre&seed=7&pas=6&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=rellotge&calabos=torre&seed=9&zona=2&pas=6&sala=cap" 360 760 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=rellotge&calabos=torre&seed=9&zona=2&pas=6&sala=cap" 360 640 2
//   node tools/play.cjs tools/guions/calabossos.cjs "captura=final&calabos=torre&seed=9&zona=3&pas=6&sala=cap&millores=max" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

const { aInici, analisi, surtAnalisi } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const small = page.viewportSize().height < 700;
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  // ---- Campament ----
  const card = (id) => page.locator(`.mapa[data-id="${id}"]`);
  const maps = async () => {
    await page.click('.rombe[data-va=modes]');
    await page.waitForSelector('.rotlle.mapes', { timeout: 4000 });
    await page.waitForTimeout(300);
  };
  // El que hi ha escrit i dibuixat a cada targeta hi cap (el marc no compta: el daurat surt una mica enfora)
  const fits = () =>
    page.$$eval('.mapa', (els) =>
      els.every((x) => {
        const r = x.getBoundingClientRect();
        return r.right <= innerWidth && [...x.querySelectorAll('*:not(.marc)')].every((n) => {
          const q = n.getBoundingClientRect();
          return !q.width || (q.right <= r.right + 1 && q.bottom <= r.bottom + 1);
        });
      }),
    );
  if (what === 'tria') {
    // La Baixada, vençuda fins a Difícil: Infern és obert
    await R(() => (window.rebot.save.won.baixada = 2));
    must(!/Torre/.test(await page.locator('.boto.baixa').textContent()), 'el botó de jugar ha de ser sempre el de l’Eixam');
    await maps();
    must(/triat/.test(await card('torre').getAttribute('class')), 'no surt la Torre triada');
    must(await card('torre').locator('.nivel.n1').isDisabled(), 'sense vèncer-la, la Torre només té la dificultat normal');
    must(await fits(), 'les targetes dels mapes no hi caben');
    await shot('186-calabossos.jpg');
    await card('baixada').click(); // les dificultats es veuen al mapa triat
    await page.waitForTimeout(400);
    await card('baixada').locator('.nivel.n2').click();
    await page.waitForTimeout(300);
    const s = await R(() => [...window.rebot.save.abans, ...JSON.parse(localStorage.getItem('rebot.desat.v1')).abans]);
    must(s.join() === '0,2,0,2', `la dificultat no s’ha desat: ${s}`);
    must(/cap amagat al fons/.test(await card('baixada').textContent()) && (await fits()), 'Infern no avisa del cap amagat, o no hi cap');
    await shot('187-dificultats.jpg');
    // La partida surt amb la dificultat triada
    await card('baixada').locator('.entra').click();
    await page.waitForTimeout(3200);
    const r = await R(() => ({ level: window.rebot.run.level, label: window.rebot.g.label }));
    must(r.level === 2 && /Infern/.test(r.label), `la sala no és d’Infern: ${JSON.stringify(r)}`);
    return;
  }
  if (what === 'tancat') {
    // Un desat que encara no ha vençut res: la Torre es veu, però no es pot triar
    await R(() => {
      window.rebot.save.won = {};
      window.rebot.camp();
    });
    await page.waitForTimeout(900);
    await maps();
    must(/Tancada. Venç la Baixada/.test(await card('torre').textContent()) && (await fits()), 'no diu com s’obre la Torre');
    must(!(await card('torre').locator('button').count()), 'un mapa tancat no s’ha de poder triar');
    return;
  }

  // ---- Sales ----
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(150);
  });
  const snap = async (name, n = 30) => {
    await R((k) => window.rebot.steps(k), n);
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    if (!small) await shot(name);
  };
  // Neteja la sala: tots els enemics a un cop de caure
  const clear = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      for (let n = 0; s.phase !== 'clear' && s.phase !== 'dead' && n < 30; n++) {
        for (const e of s.enemies) {
          e.hp = 1;
          e.phase = 2;
        }
        s.hero.hp = s.hero.maxHp;
        rb.launch(rb.bestShot().ang, 1);
        rb.steps(1800, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      }
      rb.steps(200);
      return s.phase;
    });
  const boss = () =>
    R(() => {
      const s = window.rebot.g.s;
      const e = s.enemies.find((x) => x.boss);
      return e && { kind: e.intent.kind, open: !!e.open, out: !!e.mem.out, down: s.props.filter((p) => p.down).length, line: document.querySelector('.cap-info, .avis-cap')?.textContent };
    });
  // Un torn curt, lluny del cap i amb la vida plena
  const pass = () =>
    R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.hero.hp = s.hero.maxHp;
      s.call = null;
      rb.launch(s.hero.x < 89 ? 0 : Math.PI, 0.2);
      rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      rb.steps(40);
      return s.phase;
    });
  const until = async (kind, max = 8) => {
    for (let i = 0; i < max; i++) {
      const b = await boss();
      if (b.kind === kind) return b;
      must((await pass()) === 'aim', `la sala s’ha acabat abans de veure «${kind}»`);
    }
    throw new Error(`el cap no anuncia «${kind}»`);
  };

  if (what === 'victoria' || what === 'final') {
    must((await clear()) === 'clear', 'la sala del cap no s’ha netejat');
    await R(() => window.rebot.manual(false));
    await page.waitForSelector('.final', { timeout: 9000 });
    await page.waitForTimeout(900);
    const note = await page.locator('.final .avis').textContent();
    const w = await R(() => window.rebot.save.won);
    if (what === 'victoria') {
      must(/Torre del Rellotge/.test(note) && w.baixada === 1, `la victòria no ha obert la Torre: ${note} ${JSON.stringify(w)}`);
      await shot('33-victoria.jpg');
    } else {
      must(/Difícil/.test(note) && w.torre === 1, `la victòria no ha obert la dificultat següent: ${note} ${JSON.stringify(w)}`);
      await analisi(page);
      const way = await page.locator('.analisi .cami .tram').count();
      await surtAnalisi(page);
      must(way === 3, `el camí ha de tenir les tres plantes de la Torre: ${way}`);
    }
    await aInici(page);
    await page.waitForTimeout(900);
    await maps();
    must(/triat/.test(await card('torre').getAttribute('class')), 'no queda triada la Torre');
    // Les dificultats es veuen al mapa triat
    if (what === 'victoria') {
      await card('baixada').click();
      await page.waitForTimeout(400);
    }
    must(await card(what === 'victoria' ? 'baixada' : 'torre').locator('.nivel.n1').isEnabled(), 'no s’ofereix la dificultat següent');
    must((await R(() => window.rebot.save.cofres.or)) === 1, 'el primer cop que es venç un mapa ha de donar un cofre reial');
  } else if (what === 'taller' || what === 'maquina') {
    const s = await R(() => ({ rodes: window.rebot.g.s.hazards.filter((h) => h.turn).length, label: window.rebot.g.label }));
    must(s.rodes > 0 && s.label.includes(what === 'taller' ? 'Taller' : 'Maquinària'), `la sala no és la que toca: ${JSON.stringify(s)}`);
    await snap(what === 'taller' ? '188-taller.jpg' : '189-maquinaria.jpg');
    must((await clear()) === 'clear', 'la sala no s’ha pogut netejar');
  } else if (what === 'roda') {
    // La punteria ja ensenya com la roda corba el camí
    const bend = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.enemies.length = 1;
      s.enemies[0].x = 30;
      s.enemies[0].y = 40;
      for (const p of s.props) p.alive = false;
      const w = s.hazards.filter((h) => h.turn);
      s.hazards = w.slice(0, 1);
      w[0].x = 89;
      w[0].y = 190;
      s.hero.x = 89;
      s.hero.y = 270;
      rb.aim(-Math.PI / 2, 0.95);
      const xs = rb.g.aim.pv.pts.map((p) => (Array.isArray(p) ? p[0] : p.x));
      return Math.max(...xs.map((x) => Math.abs(x - 89)));
    });
    must(bend > 10, `el camí no es corba: ${bend}`);
    await R(() => window.rebot.aim(-Math.PI / 2, 0.95));
    await snap('190-roda.jpg', 4);
  } else if (what === 'cucut') {
    let b = await until('cuckoo');
    must(b.out, 'el Cucut Major hauria de ser fora');
    await snap('191-cucut-major.jpg');
    b = await until('beak');
    await snap('192-cucut-bec.jpg');
    await pass();
    b = await boss();
    must(b.kind === 'open' || b.kind === 'rest', `després del bec ha de descansar: ${JSON.stringify(b)}`);
  } else if (what === 'rellotge') {
    await until('hands');
    await snap('193-gran-rellotge.jpg');
    // Tocar els dos contrapesos l'atura
    await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      s.call = null;
      for (const e of s.enemies) if (!e.boss) e.alive = false;
      s.enemies = s.enemies.filter((e) => e.boss);
      for (const p of s.props.filter((x) => x.type === 'pes')) {
        s.hero.hp = s.hero.maxHp;
        s.hero.x = p.x;
        s.hero.y = p.y + p.r + 24;
        rb.launch(-Math.PI / 2, 0.5);
        rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.phase === 'dead');
      }
    });
    let b = await boss();
    must(b.open && b.down === 2, `els contrapesos no l’han aturat: ${JSON.stringify(b)}`);
    await snap('194-rellotge-aturat.jpg');
    await pass();
    await pass();
    b = await boss();
    must(!b.open && b.down === 0, `ha de tornar a donar-se corda: ${JSON.stringify(b)}`);
    await until('midnight');
    await snap('195-les-dotze.jpg');
  } else throw new Error(`captura desconeguda: ${what}`);
};
