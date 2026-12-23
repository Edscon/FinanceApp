// Captures i comprovacions, dins del joc, de les formes de sala de la versió 0.011.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/formes.cjs "captura=columnes&seed=5&pas=4&forma=columnes" 360 760 2
//   node tools/play.cjs tools/guions/formes.cjs "captura=passadis&seed=6&pas=4&forma=passadis" 360 760 2
//   node tools/play.cjs tools/guions/formes.cjs "captura=carrers&seed=7&pas=4&forma=passadis" 360 760 2
//   node tools/play.cjs tools/guions/formes.cjs "captura=illes&seed=5&zona=2&pas=3&forma=illes" 360 760 2
//   node tools/play.cjs tools/guions/formes.cjs "captura=seguides&seed=9" 360 760 2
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
    // Peces fixes de la sala, per tipus
    window.peces = () => {
      const out = {};
      for (const p of rb.g.s.props) out[p.type] = (out[p.type] || 0) + 1;
      return out;
    };
    // Fa el llançament a tota força que rebota contra una peça del tipus demanat sense perdre vida, i diu com ha anat
    window.rebota = (types) => {
      const s = rb.g.s;
      let top = null;
      for (let i = 0; i < 180; i++) {
        const ang = (i / 180) * Math.PI * 2;
        const c = rb.SIM.clone(s);
        c.rec = true;
        c.events = [];
        rb.SIM.launch(c, ang, 1);
        rb.SIM.settle(c);
        const n = c.events.filter((e) => e.t === 'bounce' && types.includes(e.what)).length;
        if (!n || c.hero.hp < s.hero.hp) continue;
        const v = n * 10 + c.shot.hits;
        if (!top || v > top.v) top = { v, ang, n };
      }
      if (!top) return { found: false };
      const n0 = rb.log.length;
      rb.launch(top.ang, 1);
      rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
      rb.steps(20);
      const h = s.hero;
      return {
        found: true,
        expected: top.n,
        bounces: rb.log.slice(n0).filter((t) => t === 'bounce').length,
        inside: s.props.some((p) => p.alive && rb.SIM.touches(p, h.x, h.y, h.r - 0.6)),
        phase: s.phase,
        hp: h.hp,
      };
    };
  });

  const fixed = { columnes: ['columna'], passadis: ['mur'], carrers: ['mur_dret'], illes: ['roca'] };
  if (fixed[what]) {
    const types = fixed[what];
    const a = await R(() => ({ peces: window.peces(), shape: window.rebot.run.shape, enemics: window.rebot.g.s.enemies.length }));
    console.log(JSON.stringify(a));
    const n = types.reduce((t, k) => t + (a.peces[k] || 0), 0);
    must(a.shape === (what === 'carrers' ? 'passadis' : what), `la forma no és la demanada: ${a.shape}`);
    if (what === 'columnes') must(n === 5 || n === 6, `columnes: ${n}`);
    if (what === 'passadis') must(n === 2 || n === 4, `murs travessats: ${n}`);
    if (what === 'carrers') must(n === 4, `murs dempeus: ${n}`);
    if (what === 'illes') must(n === 6 || n === 9, `roques de les illes: ${n}`);
    must(a.enemics >= 3, 'hi ha d’haver enemics');
    await page.waitForTimeout(150);
    await shot({ columnes: '91-sala-columnes.jpg', passadis: '92-sala-passadis.jpg', carrers: '93-sala-carrers.jpg', illes: '94-sala-illes.jpg' }[what]);
    // Un llançament que rebota contra les peces: compta els rebots i l'heroi no queda mai a dins de cap
    const b = await R((t) => window.rebota(t), types);
    console.log(JSON.stringify(b));
    must(b.found, 'cap llançament rebota contra les peces de la sala');
    must(b.bounces >= b.expected, `rebots comptats: ${JSON.stringify(b)}`);
    must(!b.inside, 'l’heroi ha quedat dins d’una peça');
    must(b.phase === 'aim' || b.phase === 'clear', `la sala ha de continuar: ${b.phase}`);
    // Tres torns més amb el millor llançament: els enemics es mouen entre les peces sense que res es trenqui
    const c = await R(() => {
      const rb = window.rebot;
      const s = rb.g.s;
      let turns = 0;
      while (turns < 3 && s.phase === 'aim') {
        rb.launch(rb.bestShot().ang, 1);
        rb.steps(1500, () => s.phase !== 'flight' && s.phase !== 'enemy');
        rb.steps(20);
        turns++;
      }
      const bad = s.enemies.filter((e) => e.alive && !e.fly && s.props.some((p) => p.alive && p.r > 5.5 && rb.SIM.touches(p, e.x, e.y, e.r - 1.5))).map((e) => e.type);
      return { turns, phase: s.phase, bad, hp: s.hero.hp };
    });
    console.log(JSON.stringify(c));
    must(c.bad.length === 0, `enemics dins d'una peça: ${c.bad.join(',')}`);
    must(c.phase === 'aim' || c.phase === 'clear' || c.phase === 'dead', `fase inesperada: ${c.phase}`);
  } else if (what === 'seguides') {
    // Una partida normal: la primera sala és oberta i no hi ha dues sales seguides amb la mateixa forma
    const a = await R(() => {
      const rb = window.rebot;
      const out = [rb.run.shape || 'oberta'];
      for (let i = 0; i < 5; i++) {
        rb.next(i % 2 ? 'hard' : 'combat');
        rb.steps(30);
        out.push(rb.run.shape);
      }
      return out;
    });
    console.log(JSON.stringify(a));
    must(a[0] === 'oberta', `la primera sala ha de ser oberta: ${a[0]}`);
    for (let i = 1; i < a.length; i++) must(a[i] === 'oberta' || a[i] !== a[i - 1], `forma repetida: ${a.join(' ')}`);
    must(new Set(a).size >= 3, `massa poca varietat: ${a.join(' ')}`);
    await page.waitForTimeout(150);
  } else {
    throw new Error('captura desconeguda: ' + what);
  }
};
