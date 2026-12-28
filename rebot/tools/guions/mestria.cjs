// Captures i comprovacions de la mestria: els reptes de cada heroi, la variant de l'habilitat que obren i l'avís en superar-ne un.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/mestria.cjs "captura=reptes&herois=tots&heroi=fanaler&mestria=9,20,3" 360 760 2
//   node tools/play.cjs tools/guions/mestria.cjs "captura=variant&herois=tots&heroi=cremallot&mestria=feta" 360 760 2
//   node tools/play.cjs tools/guions/mestria.cjs "captura=guspira&heroi=cremallot&mestria=feta&variant=1&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/mestria.cjs "captura=reflux&heroi=pescallunes&mestria=feta&variant=1&seed=7&pas=3&sala=hard" 360 760 2
//   node tools/play.cjs tools/guions/mestria.cjs "captura=superat&heroi=fanaler&mestria=9,20,8&seed=12" 360 760 2
const { rebots, analisi } = require('./comu.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  const must = (ok, msg) => {
    if (!ok) throw new Error(msg);
  };
  // La fitxa d'un heroi, i d'allà, els seus reptes
  const obre = async (id) => {
    if (!(await page.locator('.galeria').count())) await page.click('.pestanya[data-va=herois]');
    await page.waitForTimeout(500);
    await page.locator(`.carta.heroi[data-id="${id}"]`).scrollIntoViewIfNeeded();
    await page.click(`.carta.heroi[data-id="${id}"]`);
    await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
    await page.waitForTimeout(500);
  };
  const fila = () => R(() => { const m = document.querySelector('.fitxa-heroi .mestria'); return { text: m.querySelector('.etq').textContent, plens: m.querySelectorAll('.gemmes i.fet').length, total: m.querySelectorAll('.gemmes i').length }; });
  const panel = () => R(() => ({
    titol: (document.querySelector('.reptes .titol') || {}).textContent,
    reptes: [...document.querySelectorAll('.reptes .repte')].map((r) => ({ nom: r.querySelector('.fila span').textContent, xifra: r.querySelector('.fila b').textContent, fet: r.classList.contains('fet'), barra: r.querySelector('.barra i').style.width })),
    variant: (document.querySelector('.reptes .variant .fila span') || {}).textContent,
    tancada: !!document.querySelector('.reptes .variant.tancada'),
    commuta: !!document.querySelector('.reptes .variant .commuta'),
  }));
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);

  if (what === 'reptes') {
    // La fitxa de l'heroi ensenya la mestria d'un cop d'ull; tocar-la obre els reptes sense canviar d'heroi
    await R(() => {
      window.rebot.save.hero = 'arlequi';
      window.rebot.camp();
    });
    await page.waitForTimeout(600);
    await obre('fanaler');
    const row = await fila();
    must(row.text === 'Mestria 1/3' && row.plens === 1 && row.total === 3, `fila de mestria incorrecta: ${JSON.stringify(row)}`);
    await page.locator('.fitxa-heroi .mestria').scrollIntoViewIfNeeded();
    await page.tap('.fitxa-heroi .mestria');
    await page.waitForTimeout(700);
    const p = await panel();
    console.log(JSON.stringify(p));
    must(p.titol === 'Mestria de Fanaler' && p.reptes.length === 3, `panell incorrecte: ${JSON.stringify(p)}`);
    must(p.reptes[0].xifra === '9/10' && !p.reptes[0].fet && p.reptes[0].barra === '90%' && p.reptes[1].fet && p.reptes[2].xifra === '3/8', `avenç incorrecte: ${JSON.stringify(p.reptes)}`);
    must(p.variant === 'Variant: Clavada carregada' && p.tancada && !p.commuta, `la variant hauria de ser tancada: ${JSON.stringify(p)}`);
    must((await R(() => window.rebot.save.hero)) === 'arlequi', 'obrir els reptes no ha de canviar l’heroi triat');
    await shot('76-mestria-reptes.jpg');
    await page.tap('.reptes .boto');
    await page.waitForTimeout(500);
    must((await page.locator('.vel.on .fitxa-heroi').count()) === 1 && !(await page.locator('.reptes').count()), 'en tornar s’ha de veure la fitxa de l’heroi');
  } else if (what === 'variant') {
    // Amb els tres reptes fets, la variant es pot triar; la fitxa ho diu i la partida la porta
    await obre('cremallot');
    must((await fila()).text === 'Variant oberta', 'la fila hauria de dir que la variant és oberta');
    await page.locator('.fitxa-heroi .mestria').scrollIntoViewIfNeeded();
    await page.tap('.fitxa-heroi .mestria');
    await page.waitForTimeout(700);
    let p = await panel();
    must(p.reptes.every((r) => r.fet) && !p.tancada && p.commuta && p.variant === 'Variant: Guspira', `panell incorrecte: ${JSON.stringify(p)}`);
    await page.tap('.reptes .variant .commuta');
    await page.waitForTimeout(300);
    const on = await R(() => ({ alt: window.rebot.save.alt.cremallot === true, si: document.querySelector('.reptes .variant .commuta').classList.contains('si'), desat: JSON.parse(localStorage.getItem('rebot.desat.v1')).alt }));
    must(on.alt && on.si && on.desat.cremallot === true, `la variant no s’ha triat o no s’ha desat: ${JSON.stringify(on)}`);
    await shot('77-mestria-variant.jpg');
    must((await page.locator('.als-rebots .habilitat b').first().textContent()) === 'Guspira' || (await page.locator('.reptes .variant .fila span').first().textContent()).includes('Guspira'), 'el plafó no ensenya la variant');
    await page.tap('.reptes .boto');
    await page.waitForTimeout(600);
    must((await fila()).text === 'Variant triada', `la fitxa no diu que la variant és triada: ${JSON.stringify(await fila())}`);
    await shot('78-targeta-variant.jpg');
    await page.click('.fitxa-heroi .tanca');
    await page.waitForTimeout(400);
    await page.click('.pestanya[data-va=jugar]');
    await rebots(page);
    await page.waitForTimeout(2000);
    const run = await R(() => ({ mode: window.rebot.g.mode, alt: window.rebot.g.s.hero.alt, run: window.rebot.run.alt }));
    must(run.mode === 'run' && run.alt === true && run.run === true, `la partida no porta la variant: ${JSON.stringify(run)}`);
  } else if (what === 'guspira') {
    // Guspira (variant del Cremallot): la flama esclata a l'acte i no en queda cap a terra
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const dist = (o) => Math.hypot(o.x - s.hero.x, o.y - s.hero.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      const hp = s.enemies.reduce((n, o) => n + o.hp, 0);
      rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
      rb.steps(600, () => dist(e) < e.r + s.hero.r + 14 || s.phase !== 'flight');
      const n = rb.log.length;
      const ok = rb.skill(0, 0);
      rb.steps(5);
      return { alt: s.hero.alt, ok, flames: (s.shot.flames || []).length, burst: rb.log.slice(n).includes('burst'), lost: hp - s.enemies.reduce((k, o) => k + o.hp, 0), flying: s.phase === 'flight' };
    });
    console.log(JSON.stringify(a));
    must(a.alt && a.ok && a.flames === 0 && a.burst && a.lost > 0, `la guspira no ha esclatat a l’acte: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('79-guspira.jpg');
  } else if (what === 'reflux') {
    // Reflux (variant del Pescallunes): empeny els enemics cap enfora
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      const h = s.hero;
      const dist = (o) => Math.hypot(o.x - h.x, o.y - h.y);
      const e = s.enemies.filter((o) => o.alive).sort((p, q) => dist(p) - dist(q))[0];
      rb.launch(Math.atan2(e.y - h.y, e.x - h.x), 1);
      rb.steps(600, () => dist(e) < 34 || s.phase !== 'flight');
      const ok = rb.skill(0, 0);
      const away = s.enemies.filter((o) => o.alive && (o.x - h.x) * o.vx + (o.y - h.y) * o.vy > 1).length;
      const towards = s.enemies.filter((o) => o.alive && (h.x - o.x) * o.vx + (h.y - o.y) * o.vy > 1).length;
      rb.steps(7);
      return { alt: h.alt, ok, away, towards };
    });
    console.log(JSON.stringify(a));
    must(a.alt && a.ok && a.away >= 1 && a.towards === 0, `el reflux no ha empès ningú: ${JSON.stringify(a)}`);
    await page.waitForTimeout(120);
    await shot('80-reflux.jpg');
  } else if (what === 'superat') {
    // Netejar una sala sense rebre mal completa «Bon lloc»: el joc avisa i, al final, ho resumeix i obre la variant
    const a = await R(() => {
      const rb = window.rebot;
      rb.manual(true);
      rb.steps(40);
      const s = rb.g.s;
      for (const e of s.enemies) {
        e.hp = 1;
        e.stun = 9;
      }
      let n = 0;
      while (s.phase !== 'clear' && !s.cleared && n++ < 30) {
        const e = s.enemies.find((o) => o.alive);
        if (!e) break;
        rb.launch(Math.atan2(e.y - s.hero.y, e.x - s.hero.x), 1);
        rb.steps(2400, (log, st) => st.phase === 'aim' || st.phase === 'clear' || st.cleared);
      }
      rb.steps(12);
      return { cleared: s.cleared, add: rb.run.trk.add.slice(), banner: rb.g.banner && [rb.g.banner.text, rb.g.banner.sub], desat: (rb.save.reptes.fanaler || []).slice() };
    });
    console.log(JSON.stringify(a));
    must(a.cleared && a.add[0] === 1 && a.banner && a.banner[0] === 'Bon lloc' && a.banner[1] === 'Repte superat', `el repte no s’ha completat: ${JSON.stringify(a)}`);
    must(a.desat[0] === 9, 'l’avenç no passa al desat fins que s’acaba la partida');
    await page.waitForTimeout(120);
    await shot('81-repte-superat.jpg');
    await R(() => {
      const rb = window.rebot;
      rb.steps(150);
      rb.next('combat');
      rb.steps(30);
      rb.g.s.hero.hp = 1;
      let n = 0;
      while (rb.g.s.phase !== 'dead' && n++ < 60) {
        rb.launch(Math.PI / 2, 0.2);
        rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'dead');
      }
      rb.steps(200);
      rb.manual(false);
    });
    await page.waitForTimeout(3200);
    await analisi(page);
    const b = await R(() => ({
      files: [...document.querySelectorAll('.avenc .fila')].map((f) => [f.querySelector('span').textContent, f.classList.contains('fet')]),
      oberta: (document.querySelector('.avenc .oberta') || {}).textContent,
      desat: window.rebot.save.reptes.fanaler,
      disc: JSON.parse(localStorage.getItem('rebot.desat.v1')).reptes.fanaler,
      open: window.rebot.META.mastery(window.rebot.save, 'fanaler').open,
    }));
    console.log(JSON.stringify(b));
    must(b.files.some((f) => f[0] === 'Repte superat: Bon lloc' && f[1]), `el final no diu el repte superat: ${JSON.stringify(b)}`);
    must(b.oberta && b.oberta.startsWith('Variant oberta: Clavada carregada') && b.open && b.desat[0] === 10 && b.disc[0] === 10, `la variant no s’ha obert o no s’ha desat: ${JSON.stringify(b)}`);
    await R(() => document.querySelector('.avenc').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(200);
    await shot('82-final-repte.jpg');
  } else throw new Error('captura desconeguda: ' + what);
};
