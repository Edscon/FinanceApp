// Captures i comprovacions de la fase 4: enemics de cada zona, perills del terra i caps finals.
// Paràmetres: nom (fitxer de la captura), fins (espera que algun enemic anunciï aquest atac),
// torns (màxim de torns que juga abans de capturar), acaba=1 (després juga la sala fins al final).
//   node tools/play.cjs tools/guions/fase4.cjs "nom=17-panta&zona=2&pas=3&seed=11&enemics=gripau,bolet,cargol,llot&n=5&fins=croak" 360 760 2
//   node tools/play.cjs tools/guions/fase4.cjs "nom=18-brasa&zona=3&pas=3&seed=11&enemics=bomba,espinos,calavera&n=5&fins=spikes" 360 760 2
//   node tools/play.cjs tools/guions/fase4.cjs "nom=19-campana&zona=1&sala=cap&pas=6&seed=4&fins=toll&acaba=1" 360 760 2
//   node tools/play.cjs tools/guions/fase4.cjs "nom=20-flor&zona=2&sala=cap&pas=6&seed=4&fins=roots&acaba=1" 360 760 2
//   node tools/play.cjs tools/guions/fase4.cjs "nom=21-forjador&zona=3&sala=cap&pas=6&seed=4&fins=beam&acaba=1" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const until = q.get('fins');
  const max = +(q.get('torns') || 8);
  await page.waitForTimeout(400);
  await R(() => { window.rebot.manual(true); window.rebot.steps(150); });
  const turn = (fast) => R((f) => {
    const rb = window.rebot;
    // Amb `acaba` es comprova que la sala es pot acabar, no que el bot sobrevisqui
    if (/acaba=1/.test(location.search)) rb.g.s.hero.hp = rb.g.s.hero.maxHp;
    const b = rb.bestShot();
    rb.launch(b.ang, b.p || 1);
    rb.steps(2400, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead', f);
    rb.steps(40, null, f);
    return rb.g.s.phase;
  }, !!fast);
  const seen = () => R(() => window.rebot.g.s.enemies.filter((e) => e.alive && e.intent && e.stun <= 0).map((e) => e.intent.kind));
  for (let i = 0; i < max; i++) {
    if (!until || (await seen()).includes(until)) break;
    if ((await turn()) !== 'aim') break;
  }
  const kinds = await seen();
  if (until && !kinds.includes(until)) throw new Error(`cap enemic anuncia "${until}" (${kinds.join(', ')})`);
  await R(() => window.rebot.steps(30));
  await page.waitForTimeout(250);
  await R(() => window.rebot.steps(2));
  if (q.get('nom')) await shot(q.get('nom') + '.jpg');
  if (q.get('acaba')) {
    let ph = 'aim';
    for (let i = 0; i < 60 && ph === 'aim'; i++) ph = await turn(true);
    const st = await R(() => ({ phase: window.rebot.g.s.phase, hp: window.rebot.g.s.hero.hp, turn: window.rebot.g.s.turn }));
    console.log('final', JSON.stringify(st));
    if (st.phase !== 'clear') throw new Error('la sala no ha quedat neta: ' + st.phase);
  }
};
