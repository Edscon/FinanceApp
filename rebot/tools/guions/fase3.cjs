// Captures de la fase 3: portes, tria de relíquia, botiga, cap final i resum de la partida.
// Ús (una captura per crida, segons el paràmetre `captura`):
//   node tools/play.cjs tools/guions/fase3.cjs "captura=portes&seed=5" 360 760 2
//   node tools/play.cjs tools/guions/fase3.cjs "captura=reliquia&seed=3&sala=hard&pas=2&reliquies=pedra,molla" 360 760 2
//   node tools/play.cjs tools/guions/fase3.cjs "captura=botiga&seed=9&sala=botiga&pas=3&or=140&hp=3&reliquies=pedra,molla" 360 760 2
//   node tools/play.cjs tools/guions/fase3.cjs "captura=cap&seed=4&sala=cap&pas=6&reliquies=pedra,molla,tall,espurna" 360 760 2
//   node tools/play.cjs tools/guions/fase3.cjs "captura=final&seed=12&reliquies=oli,tall,espurna" 360 760 2
const { rebots, aInici } = require('./comu.cjs');
const premi = require('../premi.cjs');
module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForTimeout(400);
  await R(() => { window.rebot.manual(true); window.rebot.steps(20); });
  // Juga la sala fins que quedi neta (o fins que l'heroi caigui, si `lose`)
  const play = (lose) => R((lose) => {
    const rb = window.rebot;
    let n = 0;
    while (rb.g.s.phase !== 'clear' && rb.g.s.phase !== 'dead' && n++ < 40) {
      if (lose) rb.launch(Math.PI / 2, 0.2);
      else { const b = rb.bestShot(); rb.launch(b.ang, 1); }
      rb.steps(1800, (log, s) => s.phase === 'aim' || s.phase === 'clear' || s.phase === 'dead');
    }
    return rb.g.s.phase;
  }, lose);
  const settle = async (frames) => {
    await R((n) => window.rebot.steps(n), frames);
    await page.waitForTimeout(700);
    await R(() => window.rebot.steps(2));
  };

  if (what === 'portes') {
    await play(false);
    await premi(page);
    await R(() => {
      const rb = window.rebot;
      rb.steps(110);
      const t = rb.shotTo(0);
      rb.aim(t.ang, t.p);
      rb.steps(2);
    });
    await shot('11-portes.jpg');
    // Comprova que sortir per la porta porta a la sala següent
    const next = await R(() => {
      const rb = window.rebot;
      const t = rb.shotTo(0);
      const kind = rb.g.s.doors[0].kind;
      rb.aim(null);
      rb.launch(t.ang, t.p);
      rb.steps(700, (log) => log.includes('exit'));
      rb.steps(90);
      return { kind, now: rb.g.room.kind, step: rb.run.step };
    });
    if (next.kind !== next.now || next.step !== 2) throw new Error('la porta no ha dut a la sala esperada: ' + JSON.stringify(next));
  } else if (what === 'reliquia') {
    await play(false);
    await settle(150);
    if ((await page.locator('.carta').count()) !== 3) throw new Error('no hi ha tres relíquies per triar');
    await shot('12-reliquia.jpg');
    const before = await R(() => window.rebot.run.relics.length);
    await page.locator('.carta').nth(1).click();
    await page.waitForTimeout(500);
    await R(() => window.rebot.steps(60));
    const st = await R(() => ({ n: window.rebot.run.relics.length, open: window.rebot.UI.isOpen(), gate: window.rebot.g.gate }));
    if (st.n !== before + 1 || st.open || st.gate < 1) throw new Error('la tria de relíquia no ha funcionat: ' + JSON.stringify(st));
  } else if (what === 'botiga') {
    await R(() => {
      const rb = window.rebot;
      rb.steps(100);
      const t = rb.shotTo('botiga');
      rb.launch(t.ang, t.p);
      rb.steps(600, (log) => log.includes('use'));
    });
    await settle(60);
    const gold = await R(() => window.rebot.run.gold);
    await page.locator('.carta').nth(0).click();
    await page.waitForTimeout(350);
    await shot('13-botiga.jpg');
    await page.locator('.carta').nth(3).click();
    await page.waitForTimeout(200);
    await page.locator('.boto').click();
    await page.waitForTimeout(350);
    await R(() => window.rebot.steps(30));
    const st = await R(() => ({ gold: window.rebot.run.gold, n: window.rebot.run.relics.reduce((n, id) => n + (id.endsWith('+') ? 2 : 1), 0), hp: window.rebot.g.s.hero.hp, open: window.rebot.UI.isOpen() }));
    if (!(st.gold < gold) || st.n !== 3 || st.hp !== 5 || st.open) throw new Error('la botiga no ha funcionat: ' + JSON.stringify(st));
  } else if (what === 'cap') {
    await R(() => window.rebot.steps(30));
    await shot('14-cap-final.jpg');
    await play(false);
    await settle(150);
    if ((await page.locator('.titol').first().textContent()) !== 'Botí del guardià') throw new Error('el cap final no ha donat botí');
    await page.locator('.carta').nth(0).click();
    await page.waitForTimeout(500);
    await R(() => {
      const rb = window.rebot;
      rb.steps(60);
      const t = rb.shotTo(0);
      rb.launch(t.ang, t.p);
      rb.steps(700, (log) => log.includes('exit'));
      rb.steps(30);
    });
    // Abans de baixar s'ofereix un pacte: aquí es baixa sense
    await page.waitForSelector('.vel.on .pacte', { timeout: 5000 });
    await page.waitForTimeout(450);
    await page.click('.pacte .boto.fluix');
    await page.waitForTimeout(400);
    const next = await R(() => {
      const rb = window.rebot;
      rb.steps(90);
      return { zone: rb.run.zone, step: rb.run.step };
    });
    if (next.zone !== 1 || next.step !== 1) throw new Error('després del cap no s’ha passat de zona: ' + JSON.stringify(next));
    await R(() => window.rebot.steps(10));
    await shot('15-zona-nova.jpg');
  } else if (what === 'final') {
    // Juga unes quantes sales de debò (portes, cofres i tries incloses) i després es deixa caure
    const pick = async () => {
      await settle(150);
      if (await page.locator('.carta').count()) {
        if (await page.locator('.preu').count()) await page.locator('.boto').click();
        else await page.locator('.carta').nth(0).click();
        await page.waitForTimeout(500);
        await R(() => window.rebot.steps(40));
      }
    };
    for (let room = 0; room < 9; room++) {
      // A partir de la quarta sala, la primera amb enemics serà l'última
      if (room >= 3 && (await R(() => window.rebot.g.s.phase)) === 'aim') break;
      if ((await play(false)) !== 'clear') throw new Error('el bot ha caigut abans d’hora');
      await pick();
      const kind = await R(() => window.rebot.g.room.kind);
      if (kind === 'cofre') {
        await R(() => {
          const rb = window.rebot;
          const t = rb.shotTo('cofre');
          rb.launch(t.ang, t.p);
          rb.steps(600, (log) => log.includes('use'));
        });
        await pick();
      }
      const ok = await R(() => {
        const rb = window.rebot;
        const step = rb.run.step;
        const t = rb.shotTo(0);
        if (!t) return false;
        rb.launch(t.ang, t.p);
        // Espera el canvi de sala de debò: el registre pot conservar una sortida anterior
        rb.steps(900, () => rb.run.step === step + 1);
        rb.steps(90);
        return rb.run.step === step + 1;
      });
      if (!ok) throw new Error('no s’ha pogut passar a la sala següent');
    }
    await R(() => { window.rebot.g.s.hero.hp = 1; });
    if ((await play(true)) !== 'dead') throw new Error('l’heroi no ha caigut');
    await settle(130);
    if (!(await page.locator('.fitxa-fi').count())) throw new Error('no surt el resum de la partida');
    await shot('16-resum.jpg');
    const surt = await aInici(page);
    await page.waitForTimeout(400);
    await R(() => window.rebot.steps(60));
    // El resum torna a l'inici, que ensenya el que s'hi ha aconseguit; des d'allà es comença de zero
    const camp = await R(() => ({ mode: window.rebot.g.mode, granats: window.rebot.save.granats, runs: window.rebot.save.stats.runs }));
    if (camp.mode !== 'camp' || camp.runs !== 1 || (camp.granats > 0) !== surt.some((x) => x === `de-granats ${camp.granats}`)) throw new Error('no ha tornat bé al campament: ' + JSON.stringify([camp, surt]));
    await rebots(page);
    await page.waitForTimeout(300);
    await R(() => window.rebot.steps(200, () => window.rebot.g.mode === 'run'));
    await R(() => window.rebot.steps(60));
    const st = await R(() => ({ step: window.rebot.run.step, zone: window.rebot.run.zone, n: window.rebot.run.relics.length, hp: window.rebot.g.s.hero.hp }));
    if (st.step !== 1 || st.zone !== 0 || st.n !== 0 || st.hp !== 6) throw new Error('la partida nova no comença de zero: ' + JSON.stringify(st));
  } else {
    throw new Error('falta el paràmetre captura');
  }
};
