// La botiga: els sis objectes del dia, el que és de franc, les gerres i els lots d'heroi, i les monedes. Els quatre apartats, sencers i en l'idioma triat.
//   node tools/play.cjs tools/guions/botiga.cjs "captura=avui&dia=20000&granats=715&safirs=2560&torxes=5&herois=tots&heroi=dalla&frags=dalla:3,rei:3" 360 760 2
//   node tools/play.cjs tools/guions/botiga.cjs "captura=packs&dia=20000&granats=715&safirs=2560&torxes=5&herois=fanaler,arlequi,roc&heroi=fanaler&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/botiga.cjs "captura=monedes&dia=20000&granats=715&safirs=560&torxes=5&compres=si" 360 760 2
//   node tools/play.cjs tools/guions/botiga.cjs "captura=tot&dia=20003&granats=715&safirs=560&idioma=es&herois=tots" 360 600 1
//   node tools/play.cjs tools/guions/botiga.cjs "captura=tot&dia=20005&granats=12715&safirs=14560&idioma=en&text=2&calma=1" 320 640 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const foto = (nom) => shot(idioma ? `botiga-${idioma}-${nom}.jpg` : `botiga-${nom}.jpg`);
  await page.waitForFunction(() => document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  // Res fora de la pantalla ni tallat, i tot en l'idioma triat
  const be = async (on) => {
    await page.waitForTimeout(350);
    const mal = await R(() => {
      const out = [];
      const W = document.getElementById('app').getBoundingClientRect();
      const L = document.querySelector('.vel.on') ? '.vel.on *' : '.camp .mig *';
      for (const e of document.querySelectorAll(L)) {
        if (e.tagName === 'CANVAS' || !e.offsetParent || e.closest('svg')) continue;
        let r = e.getBoundingClientRect();
        const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!text && !e.matches('button')) continue;
        const diu = `${e.className || e.tagName} «${e.textContent.slice(0, 34)}»`;
        // De la cinta de la rebaixa, que va de biaix i retallada, el que compta és que se'n llegeixi tot el text
        const cinta = e.closest('.cinta.rebaixa');
        if (cinta) {
          const g = document.createRange();
          g.selectNodeContents(e);
          r = g.getBoundingClientRect();
          const C = cinta.getBoundingClientRect();
          if (r.left < C.left - 1 || r.right > C.right + 1 || r.top < C.top - 1 || r.bottom > C.bottom + 1) out.push(`cinta tallada: ${diu}`);
        }
        if (r.left < W.left - 1 || r.right > W.right + 1) out.push(`fora: ${diu}`);
        else if (text && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`tallat: ${diu}`);
        let corre = false;
        for (let p = e; p && p.id !== 'app'; p = p.parentElement) corre = corre || /auto|scroll/.test(getComputedStyle(p).overflowY);
        if (!corre && (r.top < W.top - 1 || r.bottom > W.bottom + 1)) out.push(`massa avall: ${diu}`);
        // Cap text no surt del botó que el porta
        const b = text && e.closest('button');
        if (b && b !== e && !e.closest('.compte, .casella-frag')) {
          const B = b.getBoundingClientRect();
          if (r.left < B.left - 1 || r.right > B.right + 1) out.push(`surt del botó: ${diu}`);
        }
      }
      return out;
    });
    must(!mal.length, `${on}: ${mal.slice(0, 5).join(' | ')}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `${on}, sense traduir: ${JSON.stringify(sense.slice(0, 8))}`);
  };
  const desat = () => R(() => { const s = window.rebot.save; return { granats: s.granats, safirs: s.safirs, torxes: s.torxes.n, peces: s.equip.peces.length, frag: { ...s.frag }, cofres: { ...s.cofres }, heroes: s.heroes.length }; });
  const apartat = async (id) => {
    await page.click(`.apartats [data-sub=${id}]`);
    await page.waitForTimeout(350);
    must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === id && (await page.locator('.fons-botiga').count()) === 1, `no s’obre ${id}`);
  };
  // Tanca «Objectes aconseguits» i, si hi ha hagut un heroi nou, la seva pantalla
  const confirma = async () => {
    await page.waitForSelector('.vel.on .boto', { timeout: 4000 });
    await page.waitForTimeout(500);
    const surt = await R(() => [...document.querySelectorAll('.vel.on .casella-premi, .vel.on .casella-frag, .vel.on .peca')].length);
    for (let i = 0; i < 4 && (await page.locator('.vel.on .boto').count()); i++) {
      await page.locator('.vel.on .boto').last().click();
      await page.waitForTimeout(500);
    }
    must(!(await page.locator('.vel.on').count()), 'no es tanca');
    return surt;
  };
  const baixaA = (sel) => page.locator(sel).scrollIntoViewIfNeeded();

  must((await page.locator('.pestanya[data-va=botiga].pendent').count()) === 1, 'la pestanya no avisa que hi ha coses de franc');
  await page.click('.pestanya[data-va=botiga]');
  await page.waitForTimeout(500);
  must((await page.locator('.apartats button').evaluateAll((L) => L.map((e) => e.dataset.sub))).join() === 'avui,cofres,gerres,monedes', 'els apartats');

  if (what === 'avui') {
    await be('avui');
    await foto('avui');
    const L = await R(() => window.rebot.save.parada.L);
    must((await page.locator('.article.del-dia').count()) === 6 && L.length === 6, 'no n’hi ha sis');
    let a = await desat();
    await page.click('[data-id=dia0] .boto');
    must((await confirma()) === 1, 'el de franc');
    let b = await desat();
    must(b.safirs === a.safirs + L[0].n && (await page.locator('[data-id=dia0].fet').count()) === 1 && !(await page.locator('.apartats [data-sub=avui].pendent').count()), `els safirs de franc: ${JSON.stringify([a, b])}`);
    // Se'n mira la fitxa i es compra
    await page.click('[data-id=dia1] .figura');
    await be('la fitxa');
    await foto('fitxa');
    await page.click('.fitxa-obj .creu');
    await page.waitForTimeout(350);
    must(!(await page.locator('.vel.on').count()), 'la fitxa no es tanca');
    for (const i of [1, 3, 4]) {
      a = await desat();
      const x = L[i];
      const val = +(await page.locator(`[data-id=dia${i}] .boto .val b`).innerText()).replace(/\D/g, '');
      await page.click(`[data-id=dia${i}] .boto`);
      await confirma();
      b = await desat();
      const mes = x.k === 'peca' ? b.peces - a.peces === 1 : x.k === 'frag' ? (b.frag[x.id] || 0) - (a.frag[x.id] || 0) === x.n || b.heroes > a.heroes : true;
      must(val > 0 && b[x.mon] === a[x.mon] - val + (x.k === x.mon ? x.n : 0) && mes, `${JSON.stringify(x)}: ${JSON.stringify([a, b])}`);
    }
    await foto('avui-comprat');
    // Renovar: tot és nou, menys el que era de franc
    await page.click('.boto.renova');
    await page.waitForTimeout(400);
    must((await page.locator('.article.fet').count()) === 1 && /2\/3/.test(await page.locator('.boto.renova').innerText()), 'no es renova');
    // Sense prou monedes, res
    await R(() => { window.rebot.save.granats = 0; window.rebot.save.safirs = 0; });
    a = await desat();
    await page.click('[data-id=dia2] .boto');
    await page.waitForTimeout(300);
    must(JSON.stringify(await desat()) === JSON.stringify(a) && !(await page.locator('.vel.on').count()), 'ha comprat sense pagar');
  } else if (what === 'packs') {
    await apartat('gerres');
    // Els llegendaris primer, i cada pack amb el seu lloc al darrere, el que val i el límit de la setmana
    const quins = await R(() => [...document.querySelectorAll('.carta.pack')].map((x) => [x.dataset.id, x.className.match(/ r(\d)/)[1], x.querySelector('.lloc').style.backgroundImage, x.querySelector('.cinta').innerText, x.querySelector('.limit').innerText]));
    must(quins.length >= 3 && quins.length <= 4 && quins[0][1] === '3' && quins[1][1] === '3' && new Set(quins.map((x) => x[2])).size === quins.length && quins.every((x) => /url\(/.test(x[2]) && /\d{3}/.test(x[3]) && /0\/3/.test(x[4])), `els packs: ${JSON.stringify(quins)}`);
    await baixaA('[data-id=pack1]');
    await be('els packs');
    await foto('packs');
    await page.click('[data-id=pack1] .canvia-pack');
    await be('la tria');
    await foto('pack-tria');
    const nom = await page.locator('.tria-pack .vidre').last().getAttribute('data-id');
    await page.locator('.tria-pack .vidre').last().click();
    await page.waitForTimeout(400);
    must((await R(() => window.rebot.save.lots.tria.pack1)) === nom, 'no canvia d’heroi');
    // El primer ja obre l'heroi; al tercer, s'ha acabat fins a la setmana que ve
    for (let k = 1; k <= 3; k++) {
      const a = await desat();
      await page.click('[data-id=pack1] .euros');
      await confirma();
      const b = await desat();
      must(b.safirs === a.safirs + 1000 && (k > 1 || b.heroes === a.heroes + 1), `el pack, ${k}: ${JSON.stringify([a, b])}`);
      must(new RegExp(`${k}/3`).test(await page.locator('[data-id=pack1] .limit').innerText()), `no compta que ja en són ${k}`);
    }
    must((await page.locator('[data-id=pack1].fet').count()) === 1 && !(await page.locator('[data-id=pack1] .euros').count()), 'el quart no s’hauria de poder comprar');
    await foto('packs-fets');
  } else if (what === 'monedes') {
    await page.click('.pestanya[data-va=jugar]');
    await page.waitForTimeout(400);
    // El «+» de cada moneda porta al seu tros
    await page.locator('.dalt .mes').first().click();
    await page.waitForTimeout(500);
    must((await page.locator('.apartats .actiu').getAttribute('data-sub')) === 'monedes', 'el «+» no hi porta');
    must((await page.locator('.camp .rotlle').evaluate((e) => e.scrollTop)) > 100, 'el «+» dels granats no baixa fins als granats');
    await be('els granats');
    await foto('granats');
    let a = await desat();
    must(!(await page.locator('[data-franc=granats]').count()), 'els 50 granats encara hi són');
    await page.click('[data-franc=mes]');
    await confirma();
    await page.click('[data-franc=torxes]');
    await confirma();
    let b = await desat();
    must(b.granats === a.granats + 250 && b.torxes === a.torxes + 3 && !(await page.locator('.apartats [data-sub=monedes].pendent').count()), `de franc: ${JSON.stringify([a, b])}`);
    a = b;
    await page.click('[data-canvi=granats1]');
    await confirma();
    b = await desat();
    must(b.granats === a.granats + 750 && b.safirs === a.safirs - 150, `el canvi: ${JSON.stringify([a, b])}`);
    a = b;
    await baixaA('[data-id=safirs2]');
    await be('els safirs');
    await foto('safirs');
    for (const [n, hi] of [[1000, 0], [500, 0]]) {
      await page.click('[data-producte=safirs2]');
      await confirma();
      b = await desat();
      must(b.safirs === a.safirs + n && (await page.locator('[data-id=safirs2] .cinta').count()) === hi, `la compra de safirs: ${JSON.stringify([a, b])}`);
      a = b;
    }
    await baixaA('[data-id=torxes3]');
    await foto('torxes');
  } else if (what === 'tot') {
    // Tot de dalt a baix, i sense poder pagar amb diners encara
    for (const id of ['avui', 'cofres', 'gerres', 'monedes']) {
      await apartat(id);
      const n = await R(() => { const r = document.querySelector('.camp .rotlle'); return Math.ceil(r.scrollHeight / r.clientHeight); });
      for (let i = 0; i < n; i++) {
        await R((i) => { const r = document.querySelector('.camp .rotlle'); r.scrollTop = i * r.clientHeight * 0.9; }, i);
        await be(`${id} ${i}`);
        await foto(`${id}-${i + 1}`);
      }
    }
    const a = await desat();
    await baixaA('[data-id=safirs1]');
    await page.click('[data-producte=safirs1]');
    await be('encara no es pot');
    await foto('encara');
    must((await page.locator('.vel.on .fitxa-obj').count()) === 1 && JSON.stringify(await desat()) === JSON.stringify(a), 'no hauria de cobrar res');
  } else throw new Error('captura desconeguda: ' + what);
};
