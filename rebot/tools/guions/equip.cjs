// L'equipament: la pestanya amb l'heroi i els sis llocs, la fitxa d'una peça, posar-la i treure-la, millorar-la, bloquejar-la, vendre-la,
// combinar-la (d'una en una i totes de cop), vendre'n unes quantes, endreçar-les, la que surt d'un cofre, i el que fan a l'Eixam. També un desat d'abans que n'hi hagués, que té vidres en lloc de granats.
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=0,1&peces=14&granats=120&herois=tots&heroi=escuder&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=0,1&peces=14&granats=120&herois=tots&heroi=carter&dia=20000&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=0,1&peces=14&granats=120&dia=20000&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=buit&granats=3&cofres=1,1,1,1&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=buit&granats=3&cofres=1,1,1,1&dia=20000&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=vell" 360 760 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=camp&mode=eixam&equip=7,20&seed=3&fet=no&mercat=no&cofre=no&indret=no&temps=200&arts=orbes:2,tall:2,espurna:1&ulti=correfoc:2" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=camp&mode=eixam&equip=7,20&seed=4&fet=no&mercat=no&cofre=no&indret=no&temps=200&arts=orbes:2,tall:2,espurna:1&ulti=correfoc:2&idioma=es&text=2&calma=1" 320 640 1
const { alsCofres } = require('./comu.cjs');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  const idioma = q.get('idioma');
  const foto = (nom, n) => shot(idioma ? `equip-${idioma}-${nom}.jpg` : `${n}-${nom}.jpg`);
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(600);
  // Res no surt de la pantalla, cap text no surt del seu lloc, i tot és en l'idioma triat
  const be = async (on) => {
    await page.waitForTimeout(350);
    const f = await R(() => {
      const W = document.getElementById('app').getBoundingClientRect();
      const fora = [];
      for (const e of document.querySelectorAll('.equipament .peca, .nino .lloc span, .dreceres .boto, .barra-equip .boto, .plafo, .plafo .boto, .plafo .titol, .plafo .nom-peca, .vel.on .grau span, .vel.on .boto, .vel.on .peca, .vel.on .titol, .vel.on .dada, .vel.on .nom-peca, .vel.on .tros .desc, .vel.on .fila-tret .desc')) {
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < W.left - 1 || r.right > W.right + 1) fora.push(`${e.className}: ${Math.round(r.left)}–${Math.round(r.right)}`);
        if (!e.classList.contains('peca') && !e.querySelector('.avis') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') fora.push(`${e.className}: text ample`);
      }
      return fora;
    });
    must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
    const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
  };
  const desat = () => R(() => { const { equip, granats } = window.rebot.save; return { peces: equip.peces.map((p) => ({ ...p })), posat: { ...equip.posat[window.rebot.save.hero] }, granats }; });
  // El que hi ha escrit al telèfon és el mateix que es té a la mà
  const escrit = async (on) => must(await R(() => {
    const d = JSON.parse(localStorage.getItem('rebot.desat.v1'));
    const { save } = window.rebot;
    return JSON.stringify(d.equip) === JSON.stringify(save.equip) && d.granats === save.granats;
  }), `${on}: no s’ha desat`);
  const obre = async () => {
    await page.click('.pestanya[data-va=equip]');
    await page.waitForSelector('.rotlle.equipament', { timeout: 5000 });
  };

  if (what === 'equip') {
    await obre();
    must((await page.locator('.nino .peca').count()) === 6, 'no hi ha els sis llocs');
    let d = await desat();
    // El que es porta és als sis llocs, i no a la llista de sota
    const lliures = (x) => x.peces.filter((p) => !Object.values(x.posat).includes(p.i));
    must((await page.locator('.peces .peca').count()) === lliures(d).length && !(await page.locator('.peces .peca .duta').count()), 'a la llista no hi ha d’haver el que es porta, i sí tota la resta');
    must((await page.locator('.peces .peca .nv').count()) === lliures(d).filter((p) => p.l).length, 'no es veu el nivell de cada una');
    await be('l’equip');
    await foto('equip', 441);

    // La llista es recorre fins al final
    must(await R(() => {
      const l = document.querySelector('.rotlle.equipament');
      l.scrollTop = l.scrollHeight;
      const ok = [...l.querySelectorAll('.peces .peca')].pop().getBoundingClientRect().bottom <= l.getBoundingClientRect().bottom + 2;
      l.scrollTop = 0;
      return ok;
    }), 'no s’arriba a l’última peça');

    // «Equipa el millor» posa la més bona de cada lloc, i després ja no es pot tocar
    const drecera = page.locator('.dreceres .millor');
    must(!(await drecera.isDisabled()), 'no es pot equipar el millor');
    await drecera.click();
    await page.waitForTimeout(300);
    d = await desat();
    must(await R(async () => !(await import('./js/equip.js')).potMillorar(window.rebot.save).length), '«Equipa el millor» no ho fa');
    must(await drecera.isDisabled(), '«Equipa el millor» encara es pot tocar');
    await escrit('en equipar');

    // Tot el que suma
    await page.click('.totals');
    await page.waitForSelector('.vel.on .de-tot', { timeout: 5000 });
    await be('els trets');
    await foto('trets', 442);
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    must(await page.locator('.rotlle.equipament').isVisible(), 'enrere no torna a l’equip');

    // Una peça: el grau, la xifra, els sis trets amb els tancats a la vista i el darrer amb un interrogant
    await page.click('.nino .peca[data-lloc=casc]');
    await page.waitForSelector('.vel.on .fitxa-peca', { timeout: 5000 });
    await be('la fitxa');
    await foto('peca', 443);
    const casc = () => desat().then((x) => x.peces.find((p) => p.i === x.posat.casc));
    const p0 = await casc();
    const vista = await R(async (p) => {
      const EQ = await import('./js/equip.js');
      const L = EQ.ratlles(p);
      return { trossos: L.length + 1, tancats: L.filter((x) => !x.obert).length, amagats: L.filter((x) => x.amagada).length, un: EQ.costMillora(p, 1).preu, deu: EQ.costMillora(p, 10), sostre: EQ.sostre(p) };
    }, p0);
    must((await page.locator('.trosos .tros').count()) === vista.trossos && (await page.locator('.trosos .tros.tancat').count()) === vista.tancats, 'no hi ha tots els trets');
    must((await page.locator('.trosos .tros .desc', { hasText: /^\?$/ }).count()) === vista.amagats, 'el tret amagat no té l’interrogant');
    must((await page.locator('.accions .boto').count()) === 4, 'no hi ha els quatre botons');

    // Millorar-la: d'un en un, i de deu en deu fins al límit del seu grau. El preu, sense cap menys, i els granats que es tenen, a la vista
    const g0 = (await desat()).granats;
    const xifres = () => R(() => ['.accions .millora[data-n="1"] .preu', '.fitxa-peca .tinc'].map((q) => document.querySelector(q).textContent.replace(/[.,\s]/g, '')).join());
    must((await xifres()) === `${vista.un},${g0}`, `el preu i el que es té: ${await xifres()}`);
    await page.click('.accions .millora[data-n="1"]');
    await page.waitForTimeout(250);
    must((await casc()).l === p0.l + 1 && (await desat()).granats === g0 - vista.un, 'un nivell');
    await R(() => { window.rebot.save.granats += 9000; });
    await page.click('.accions .millora[data-n="10"]');
    await page.waitForTimeout(250);
    must((await casc()).l === Math.min(vista.sostre, p0.l + 11), `deu nivells: ${(await casc()).l}`);
    if ((await casc()).l === vista.sostre) must(await page.locator('.accions .millora[data-n="1"]').isDisabled(), 'al màxim encara es pot millorar');
    await escrit('en millorar');
    await be('en millorar');

    // Bloquejada no es ven
    await page.click('.pany');
    await page.waitForTimeout(250);
    must((await casc()).b === 1 && (await page.locator('.accions .ven').isDisabled()), 'bloquejada, encara es ven');
    await page.click('.pany');
    await page.waitForTimeout(250);
    must(!(await casc()).b && !(await page.locator('.accions .ven').isDisabled()), 'no es desbloqueja');

    // Es treu i es torna a posar
    await page.click('.accions .equipa');
    await page.waitForTimeout(250);
    must(!(await desat()).posat.casc, 'la peça no es treu');
    await be('treta');
    await page.click('.accions .equipa');
    await page.waitForTimeout(250);
    must((await desat()).posat.casc === p0.i, 'la peça no es posa');
    await page.click('.accions .equipa');
    await page.click('.creu');
    await page.waitForTimeout(300);
    must((await page.locator('.nino .peca.buida[data-lloc=casc]').count()) === 1, 'el lloc no queda buit');
    await page.click('.nino .peca.buida[data-lloc=casc]');
    await page.waitForSelector('.vel.on .tria-peca, .vel.on .fitxa-peca', { timeout: 5000 });
    await be('triar una peça');
    if (await page.locator('.vel.on .tria-peca').count()) await page.locator('.tria-peca .peca').first().click();
    await page.click('.vel.on .fitxa-peca .accions .equipa');
    await page.waitForTimeout(250);
    must((await desat()).posat.casc, 'la peça no es posa');
    await page.click('.creu');
    await page.waitForTimeout(300);

    // Endreçar-les i veure'n només les d'un lloc
    await page.click('.de-ordre');
    await page.waitForTimeout(200);
    const graus = await R(() => [...document.querySelectorAll('.peces .peca')].map((x) => window.rebot.save.equip.peces.find((p) => p.i === +x.dataset.i).r));
    must(graus.every((r, i) => !i || r <= graus[i - 1]), `per grau: ${graus}`);
    await page.click('.de-lloc');
    await page.waitForTimeout(200);
    d = await desat();
    must((await page.locator('.peces .peca').count()) === (await R(async () => {
      const EQ = await import('./js/equip.js');
      return EQ.lliures(window.rebot.save).filter((p) => EQ.llocDe(p) === 'casc').length;
    })), 'no surten només els cascos');
    await be('només els cascos');
    for (let i = 0; i < 6; i++) await page.click('.de-lloc');
    for (let i = 0; i < 2; i++) await page.click('.de-ordre');
    must((await page.locator('.peces .peca').count()) === lliures(await desat()).length, 'no tornen a ser-hi totes');

    // Combinar: ja n'hi ha una de triada amb les dues que es trencaran. Se'n treu una i es torna a posar
    await page.click('.de-combina');
    await page.waitForSelector('.plafo.de-combinar', { timeout: 5000 });
    must((await page.locator('.peces .triada').count()) === 3 && !(await page.locator('.nino').count()), 'no n’hi ha tres de triades');
    await be('combinar');
    await foto('combinar', 444);
    await page.locator('.trencades .peca').first().click();
    await page.waitForTimeout(200);
    must((await page.locator('.peces .triada').count()) === 2 && (await page.locator('.peu-plafo .principal').isDisabled()), 'amb una de sola encara es pot combinar');
    await page.locator('.peces .peca:not(.triada):not(.fora)').first().click();
    await page.waitForTimeout(200);
    must((await page.locator('.peces .triada').count()) === 3, 'la que falta no s’hi posa');
    // La que puja surt, i se'n tria una altra
    await page.locator('.suma > .casa .peca').click();
    await page.waitForTimeout(200);
    must((await page.locator('.peces .triada').count()) === 0, 'la que pujava no surt');
    await be('combinar, sense cap');
    await page.locator('.peces .peca:not(.fora)').first().click();
    await page.waitForTimeout(200);
    must((await page.locator('.peces .triada').count()) === 3, 'no se’n tria una altra');
    // El «?» ho explica
    await page.click('.pregunta');
    await page.waitForSelector('.vel.on .ajuda-combina', { timeout: 5000 });
    await be('l’ajuda');
    await page.click('.ajuda-combina .boto');
    await page.waitForTimeout(300);
    // El que s'ensenya és el que surt
    d = await desat();
    const nom = await page.locator('.plafo .nom-peca').innerText();
    await page.click('.peu-plafo .principal');
    await page.waitForFunction((n) => window.rebot.save.equip.peces.length === n, d.peces.length - 2, { timeout: 5000 });
    await page.waitForTimeout(900);
    let e = await desat();
    const puja = e.peces.filter((p) => d.peces.some((x) => x.i === p.i && x.r === p.r - 1));
    must(puja.length === 1 && e.granats >= d.granats, `combinar: ${d.peces.length} → ${e.peces.length} peces`);
    must((await R(async (p) => {
      const EQ = await import('./js/equip.js');
      const { tr } = await import('./js/i18n.js');
      return `[${tr(EQ.GRAUS[p.r].name)}] ${tr(EQ.PECES[p.m].name)}`;
    }, puja[0])) === nom, `no ha sortit el que s’ensenyava: ${nom}`);
    await escrit('en combinar');
    await be('després de combinar');
    await foto('combinada', 445);

    // Combinar-ho tot fins a un grau
    await R(async () => {
      const EQ = await import('./js/equip.js');
      for (let i = 0; i < 9; i++) EQ.guarda(window.rebot.save, EQ.nova(EQ.PECA_IDS[i], 0));
    });
    await page.click('.peu-plafo .principal ~ .boto');
    await page.waitForTimeout(200);
    must(await page.locator('.nino').isVisible(), '«Cancel·la» no torna a l’heroi');
    await page.click('.de-combina');
    await page.click('.peu-plafo .tot');
    await page.waitForSelector('.vel.on .de-cop', { timeout: 5000 });
    await be('combinar-ho tot');
    await foto('combina-tot', 446);
    must((await page.locator('.grau').count()) === 8, 'no hi ha els vuit graus');
    d = await desat();
    await page.locator('.grau:not(:disabled)').first().click();
    await page.click('.de-cop .principal');
    await page.waitForSelector('.vel.on .aconseguits', { timeout: 5000 });
    await page.waitForTimeout(500);
    await be('les que han pujat');
    await foto('han-pujat', 447);
    e = await desat();
    must(e.peces.length < d.peces.length && (await page.locator('.aconseguits .peca').count()) > 0, 'combinar-ho tot no fa res');
    await escrit('en combinar-ho tot');
    await page.click('.aconseguits .boto');
    await page.waitForTimeout(300);
    // Enrere deixa el que s'estava fent, i no la pestanya
    await R(() => window.rebotBack());
    await page.waitForTimeout(200);
    must(await page.locator('.nino').isVisible(), 'enrere no torna a l’heroi');

    // Vendre'n unes quantes
    await R(async () => {
      const EQ = await import('./js/equip.js');
      for (let i = 0; i < 4; i++) EQ.guarda(window.rebot.save, EQ.nova(EQ.PECA_IDS[i], 0));
    });
    await page.click('.de-ven');
    await page.waitForSelector('.plafo.de-vendre', { timeout: 5000 });
    await page.click('.peu-plafo .tot');
    await page.waitForTimeout(200);
    const n = await page.locator('.peces .triada').count();
    must(n >= 4, `no es trien totes les del grau: ${n}`);
    await be('vendre’n unes quantes');
    await foto('vendre', 448);
    d = await desat();
    await page.click('.peu-plafo .principal');
    must((await desat()).peces.length === d.peces.length, 'es venen d’un sol toc');
    await page.click('.peu-plafo .principal');
    await page.waitForTimeout(300);
    e = await desat();
    must(e.peces.length === d.peces.length - n && e.granats > d.granats, 'no es venen');
    await escrit('en vendre’n unes quantes');
    await page.click('.de-ven');
    await page.waitForTimeout(200);

    // Des de la fitxa d'una es va de dret a vendre-la: demana dos tocs, i torna els granats que s'hi havien posat
    await page.locator('.peces .peca').first().click();
    await page.waitForSelector('.vel.on .fitxa-peca', { timeout: 5000 });
    const ven = page.locator('.accions .ven');
    await ven.click();
    must((await desat()).peces.length === e.peces.length, 'es ven d’un sol toc');
    await be('abans de vendre');
    await ven.click();
    await page.waitForTimeout(300);
    const f = await desat();
    must(f.peces.length === e.peces.length - 1 && f.granats > e.granats, 'no es ven');
    await escrit('en vendre');
    // En tornar a obrir el joc hi és tot
    await page.reload();
    await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
    must((await desat()).granats >= 0, 'el desat no torna');
    return;
  }

  if (what === 'buit') {
    // Sense cap peça: diu d'on surten i hi porta. Els cofres en donen, i van a la bossa: no se n'ha de posar cap sola
    await obre();
    must((await page.locator('.nino .peca.buida').count()) === 6 && !(await page.locator('.totals').count()), 'sense peces, no hi ha sis llocs buits');
    await be('sense cap peça');
    await foto('sense-peces', 'equip');
    await page.click('.nino .peca[data-lloc=anell]');
    await page.waitForSelector('.vel.on .tria-peca', { timeout: 5000 });
    await be('un lloc buit');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    await page.click('.peces .buit .boto');
    await page.waitForSelector('.baguls [data-id=fusta]', { timeout: 5000 });
    for (const [i, id] of ['fusta', 'ferro', 'or', 'ferrer'].entries()) {
      await page.locator(`.baguls [data-id=${id}] .obre`).first().scrollIntoViewIfNeeded();
      await page.locator(`.baguls [data-id=${id}] .obre`).first().click();
      if (id === 'ferro') {
        await page.waitForSelector('.vel.on .cinc .peca', { timeout: 8000 });
        await page.locator('.vel.on .cinc .peca').nth(2).click();
        await page.click('.vel.on .tria-cinc .boto');
        await page.waitForTimeout(500);
      } else await page.waitForSelector('.vel.on .obrint.obert .de-peca', { timeout: 8000 });
      await page.waitForTimeout(900);
      const d = await desat();
      must(d.peces.length === i + 1, `el cofre ${id} no ha donat cap peça`);
      must(!Object.keys(d.posat).length, `la peça del cofre ${id} s’ha posat sola`);
      await be(`el cofre ${id}`);
      await escrit(`el cofre ${id}`);
      if (id === 'or') await foto('cofre-peca', 'equip');
      if (id !== 'ferro') await R(() => window.rebotBack());
      await page.waitForTimeout(400);
    }
    return;
  }

  if (what === 'vell') {
    // Un desat de la 0.062: els vidres són granats, i hi ha dues calaixeres més per estrenar l'equip, un sol cop
    const obreAmb = async (canvia) => {
      await R((c) => {
        history.replaceState(null, '', `${location.pathname}?tutorial=no`);
        const d = JSON.parse(localStorage.getItem('rebot.desat.v1')) || window.rebot.save;
        if (c) {
          delete d.equip;
          delete d.granats;
          Object.assign(d, { v: 2, vidres: 37, cofres: { ferro: 1 } });
          d.stats.runs = 12;
        }
        localStorage.setItem('rebot.desat.v1', JSON.stringify(d));
      }, canvia);
      await page.reload();
      await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
      return R(() => { const s = window.rebot.save; return [s.granats, s.cofres.ferro, s.equip.peces.length, 'vidres' in s]; });
    };
    const a = await obreAmb(true);
    must(a.join() === '185,3,0,false', `un desat d’abans: ${a}`);
    await alsCofres(page);
    await page.locator('.baguls [data-id=ferro] .obre').scrollIntoViewIfNeeded();
    await page.locator('.baguls [data-id=ferro] .obre').click();
    await page.waitForSelector('.vel.on .cinc .peca', { timeout: 8000 });
    await page.locator('.vel.on .cinc .peca').first().click();
    await page.click('.vel.on .tria-cinc .boto');
    await page.waitForTimeout(500);
    const b = await obreAmb(false);
    must(b[1] === 2 && b[2] === 1, `en tornar-hi: ${b}`);
    return;
  }

  if (what === 'camp') {
    // A l'Eixam: les xifres hi són, la pausa ho explica, i el que fan les peces es veu
    await R(() => window.rebot.manual(true));
    const eq = await R(() => { const { s } = window.rebot.EIXAM.estat(); return s.eq && { n: s.eq.de.peces.length, dmg: s.st.dmg, trets: Object.keys(s.eq.de.trets).length }; });
    must(eq && eq.n === 6 && eq.trets >= 6, `l’equip no entra a la partida: ${JSON.stringify(eq)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; E.s.need = 1e9; E.pilot = (s) => { if (s.hero.hp < 10) [s.hero.hp, s.hero.maxHp] = [15, 18]; return { x: Math.cos(s.t), y: Math.sin(s.t) }; }; });
    const vist = await R(() => {
      const L = new Set();
      for (let i = 0; i < 3600 && L.size < 2; i++) {
        window.rebot.EIXAM.estat().s.gold = 0; // que no obri cap cofre
        if (document.querySelector('.vel.on')) window.rebotBack();
        window.rebot.steps(1);
        for (const c of window.rebot.EIXAM.estat().senyals.L) if (/^eq_/.test(c.id)) L.add(c.id);
      }
      const { s } = window.rebot.EIXAM.estat();
      return { L: [...L], by: Object.keys(s.by).filter((k) => /^eq_/.test(k)) };
    }).catch((e) => ({ error: String(e) }));
    must(!vist.error, vist.error);
    must(vist.L.length >= 2 && vist.by.length >= 1, `les peces no es veuen al camp: ${JSON.stringify(vist)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; if (document.querySelector('.vel.on')) window.rebotBack(); });
    await page.waitForTimeout(400);
    await foto('equip-camp', 446);
    // La partida es desa i es reprèn amb l'equip
    must(await R(async () => {
      const X = await import('./js/eixam.js');
      const { s } = window.rebot.EIXAM.estat();
      const t = X.repren(X.desa(s));
      return JSON.stringify(t.eq) === JSON.stringify(s.eq) && t.st.dmg === s.st.dmg;
    }), 'en reprendre la partida, l’equip no hi és');
    await R(() => window.rebotBack());
    await page.waitForTimeout(500);
    await page.click('.vel.on .motxilla');
    await page.waitForSelector('.vel.on .de-tot', { timeout: 5000 });
    await R(() => { const b = document.querySelector('.vel.on .de-tot'); b.scrollIntoView({ block: 'center' }); });
    must((await page.locator('.vel.on .de-tot .fila-tret').count()) === eq.n, 'a la pausa no hi ha tots els trets');
    await be('la pausa');
    await foto('equip-pausa', 'eixam');
    return;
  }
  throw new Error(`captura desconeguda: ${what}`);
};
