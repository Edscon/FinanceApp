// Captures i comprovacions de la sensació de joc: punteria, cops, tinta i càmera.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/sensacio.cjs "captura=punteria&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/sensacio.cjs "captura=cop&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/sensacio.cjs "captura=so&seed=7&pas=3&sala=hard" 360 760 2
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Un llançament que rebota a la paret i després toca un enemic
  const pick = () => R(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(40);
    let best = null;
    for (let i = 0; i < 360; i++) {
      const ang = (i / 360) * Math.PI * 2;
      const pv = rb.SIM.preview(rb.g.s, ang, 1);
      if (!pv.hit || !pv.hit.id || pv.hit.armor || pv.hit.bad) continue;
      const val = (pv.bounces === 1 ? 10 : pv.bounces === 2 ? 6 : 0) + (pv.hit.kill ? 0 : 2);
      if (!best || val > best.val) best = { ang, val, bounces: pv.bounces, dmg: pv.hit.dmg, pts: pv.pts.length };
    }
    return best;
  });

  if (what === 'punteria') {
    const t = await pick();
    must(t && t.bounces >= 1 && t.dmg > 0, `cap llançament amb rebot i cop: ${JSON.stringify(t)}`);
    const a = await R((ang) => {
      const rb = window.rebot;
      rb.aim(ang, 1);
      rb.steps(2);
      const pv = rb.g.aim.pv;
      return { pts: pv.pts.length, bounces: pv.bounces, dmg: pv.hit && pv.hit.dmg };
    }, t.ang);
    // La previsió ensenya el rebot i el mal que farà
    must(a.pts >= 3 && a.bounces >= 1 && a.dmg > 0, `la previsió no ensenya el rebot i el cop: ${JSON.stringify(a)}`);
    await page.waitForTimeout(150);
    await shot('53-punteria.jpg');
  } else if (what === 'cop') {
    const t = await pick();
    must(t, 'cap llançament que toqui un enemic');
    const a = await R((ang) => {
      const rb = window.rebot;
      rb.launch(ang, 1);
      const n = rb.steps(500, (log) => log.includes('hit'));
      const fx = rb.g.fx;
      return { n, bursts: fx.bursts.length, ink: fx.parts.filter((p) => p.k === 'i').length, kick: Math.hypot(fx.kvx, fx.kvy), trail: fx.trail.length };
    }, t.ang);
    // El cop deixa un esclat, tinta i una empenta de càmera; l'estela acompanya l'heroi
    must(a.n < 500 && a.bursts >= 1 && a.ink >= 4 && a.kick > 0 && a.trail >= 2, `el cop no té prou efecte: ${JSON.stringify(a)}`);
    await R(() => window.rebot.steps(3));
    await page.waitForTimeout(120);
    await shot('54-cop.jpg');
    // La tinta taca el terra, i la càmera torna al seu lloc
    const b = await R(() => {
      const rb = window.rebot;
      rb.steps(1500, (log, s) => s.phase !== 'flight');
      rb.steps(120);
      const fx = rb.g.fx;
      return { specks: rb.v.specks, sx: fx.sx, sy: fx.sy, kx: fx.kx, ky: fx.ky };
    });
    must(b.specks >= 1, `la tinta no ha tacat el terra: ${JSON.stringify(b)}`);
    must(b.sx === 0 && b.sy === 0 && b.kx === 0 && b.ky === 0, `la càmera no ha tornat al seu lloc: ${JSON.stringify(b)}`);
    await page.waitForTimeout(120);
    await shot('55-tinta.jpg');
  } else if (what === 'so') {
    // El so del cop i del rebot depèn de la força; la vibració també
    const buzz = await R(() => {
      const rb = window.rebot;
      window.__buzz = [];
      navigator.vibrate = (ms) => {
        window.__buzz.push(ms);
        return true;
      };
      return typeof rb.A.buzz;
    });
    must(buzz === 'function', 'no hi ha vibració');
    const vp = page.viewportSize();
    await page.mouse.move(vp.width / 2, vp.height * 0.6);
    await page.mouse.down();
    await page.mouse.move(vp.width / 2 + 20, vp.height * 0.6 + 110, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(2600);
    const a = await R(() => ({ ...window.rebot.A.state(), buzz: window.__buzz }));
    console.log('sons', JSON.stringify(a.played), 'vibracions', JSON.stringify(a.buzz));
    must(a.running && a.played.launch >= 1 && a.played.bounce >= 1, `no han sonat el llançament i el rebot: ${JSON.stringify(a.played)}`);
    must(a.buzz.length >= 1 && a.buzz.every((ms) => (Array.isArray(ms) ? ms.every((x) => x > 0 && x <= 80) : ms > 0 && ms <= 80)), `vibracions fora de mida: ${JSON.stringify(a.buzz)}`);
  } else throw new Error('captura desconeguda: ' + what);
};
