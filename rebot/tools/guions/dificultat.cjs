// Captures i comprovacions de la dificultat per zones (fase 21): l'avís en entrar a una zona que pica més fort,
// els cors dibuixats a les zones de perill, els reforços dels caps i les targetes d'herois canviades.
//   node tools/play.cjs tools/guions/dificultat.cjs "captura=avis&seed=6&zona=2&pas=1" 360 640 2
//   node tools/play.cjs tools/guions/dificultat.cjs "captura=avis&seed=6&zona=4&pas=1&idioma=en&text=2" 360 760 2
//   node tools/play.cjs tools/guions/dificultat.cjs "captura=reforc&seed=4&zona=3&sala=cap&pas=6" 360 760 2
//   node tools/play.cjs tools/guions/dificultat.cjs "captura=cops&seed=9&zona=4&pas=4&n=6" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(400);
  await R(() => window.rebot.manual(true));
  const snap = async (name) => {
    await page.waitForTimeout(250);
    await R(() => window.rebot.steps(2));
    await shot(`${name}.jpg`);
  };
  const attacks = () => R(() => window.rebot.g.s.enemies.filter((e) => e.alive && e.intent.dmg).map((e) => ({ type: e.type, big: !!e.boss || !!e.trait, dmg: e.intent.dmg })));

  if (what === 'avis') {
    // L'avís surt sota el nom de la zona i hi cap sencer
    await R(() => window.rebot.steps(70));
    const b = await R(() => ({ sub: window.rebot.g.banner && window.rebot.g.banner.sub, warn: window.rebot.g.room.zone.warn }));
    must(b.warn && b.sub === b.warn, `avís: ${JSON.stringify(b)}`);
    await snap(q.get('zona') === '2' ? '172-avis-zona' : '173-avis-zona-en');
    return;
  }
  await R(() => window.rebot.steps(260));
  if (what === 'cops') {
    // A la Geoda, tots els atacs treuen un cor o més
    const a = await attacks();
    must(a.length && a.every((x) => x.dmg >= 2), `cops: ${JSON.stringify(a)}`);
    await snap('174-geoda-cops');
    return;
  }
  // Reforços: al cap de quatre torns n'arriba un, amb el combat en marxa
  const n = await R(() => {
    const rb = window.rebot;
    const s = rb.g.s;
    const boss = s.enemies.find((e) => e.boss);
    boss.hp = boss.maxHp = 1e6;
    for (const e of s.enemies) if (!e.boss) e.alive = false;
    const seen = [];
    for (let t = 0; t < 5 && s.phase === 'aim'; t++) {
      s.hero.hp = s.hero.maxHp;
      const n0 = s.enemies.length;
      rb.launch(Math.PI / 2 + 0.4 * t, 0.3);
      rb.steps(3000, (l, st) => st.phase === 'aim' || st.phase === 'dead');
      seen.push([s.turn, s.enemies.slice(n0).filter((e) => e.poor).length]);
    }
    return { seen, call: s.call };
  });
  must(n.call && n.seen.some(([t, k]) => k === 1 && (t - 1) % n.call.every === 0), `reforços: ${JSON.stringify(n)}`);
  must((await attacks()).filter((x) => x.big).every((x) => x.dmg >= 2), 'el cap treu un cor com a mínim');
  await R(() => window.rebot.steps(60));
  await snap('175-reforcos');
};
