// L'equipament: la pestanya amb l'heroi i els sis llocs, la fitxa d'una peça, posar-la i treure-la, millorar-la, bloquejar-la, vendre-la, pujar-la de
// grau, la que surt d'un cofre, i el que fan a l'Eixam. També un desat d'abans que n'hi hagués, que té vidres en lloc de granats.
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=1,2&peces=14&granats=120&herois=tots&heroi=escuder&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=1,2&peces=14&granats=120&herois=tots&heroi=carter&dia=20000&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=equip&equip=1,2&peces=14&granats=120&dia=20000&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=buit&granats=3&cofres=1,1,1&dia=20000" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=buit&granats=3&cofres=1,1,1&dia=20000&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=vell" 360 760 1
//   node tools/play.cjs tools/guions/equip.cjs "captura=camp&mode=eixam&equip=7,20&seed=3&fet=no&mercat=no&cofre=no&indret=no&temps=200&arts=orbes:2,tall:2,espurna:1&ulti=correfoc:2" 360 760 2
//   node tools/play.cjs tools/guions/equip.cjs "captura=camp&mode=eixam&equip=7,20&seed=4&fet=no&mercat=no&cofre=no&indret=no&temps=200&arts=orbes:2,tall:2,espurna:1&ulti=correfoc:2&idioma=es&text=2&calma=1" 320 640 1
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
      for (const e of document.querySelectorAll('.equipament .peca, .equipament .lloc span, .totals, .vel.on .boto, .vel.on .peca, .vel.on .titol, .vel.on .dada, .vel.on .nom-peca, .vel.on .tros .desc, .vel.on .fila-tret .desc')) {
        const r = e.getBoundingClientRect();
        if (!r.width) continue;
        if (r.left < W.left - 1 || r.right > W.right + 1) fora.push(`${e.className}: ${Math.round(r.left)}–${Math.round(r.right)}`);
        if (!e.classList.contains('peca') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') fora.push(`${e.className}: text ample`);
      }
      return fora;
    });
    must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
    const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
  };
  const desat = () => R(() => { const { equip, granats } = window.rebot.save; return { peces: equip.peces.map((p) => ({ ...p })), posat: { ...equip.posat }, granats }; });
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
    must((await page.locator('.peces .peca').count()) === d.peces.length, 'no hi són totes les peces');
    must((await page.locator('.peces .peca .duta').count()) === Object.keys(d.posat).length, 'no es veu quines es porten');
    must((await page.locator('.peces .peca .nv').count()) === d.peces.filter((p) => p.l).length, 'no es veu el nivell de cada una');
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

    // «Equipa el millor» posa la més bona de cada lloc, i després ja no surt
    const drecera = page.locator('.dreceres .boto');
    const n0 = await drecera.count();
    must(n0 === 2, `les dreceres: ${n0}`);
    await drecera.first().click();
    await page.waitForTimeout(300);
    d = await desat();
    must(await R(async () => !(await import('./js/equip.js')).potMillorar(window.rebot.save).length), '«Equipa el millor» no ho fa');
    must((await drecera.count()) === 1, '«Equipa el millor» encara hi és');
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

    // Millorar-la: d'un en un, i de deu en deu fins al límit del seu grau
    const g0 = (await desat()).granats;
    await page.click('.accions .millora[data-n="1"]');
    await page.waitForTimeout(250);
    must((await casc()).l === p0.l + 1 && (await desat()).granats === g0 - vista.un, 'un nivell');
    await R(() => { window.rebot.save.granats += 500; });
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

    // Pujar-ne una de grau: se'n trenquen dues altres, i el que s'ensenya és el que surt
    await page.locator('.dreceres .boto').last().click();
    await page.waitForSelector('.vel.on .combina-peca', { timeout: 5000 });
    await be('pujar de grau');
    await foto('combinar', 444);
    d = await desat();
    const nom = await page.locator('.combina-peca .surt .nom-peca').innerText();
    const oberts = await page.locator('.combina-peca .surt .tros:not(.tancat)').count();
    await page.click('.combina-peca .principal');
    await page.waitForSelector('.vel.on .fitxa-peca.nova', { timeout: 5000 });
    const e = await desat();
    const puja = e.peces.filter((p) => d.peces.some((x) => x.i === p.i && x.r === p.r - 1));
    must(e.peces.length === d.peces.length - 2 && puja.length === 1 && e.granats >= d.granats, `pujar de grau: ${d.peces.length} → ${e.peces.length} peces`);
    must((await page.locator('.fitxa-peca .nom-peca').innerText()) === nom && (await page.locator('.fitxa-peca .tros:not(.tancat)').count()) === oberts, 'no ha sortit el que s’ensenyava');
    await escrit('en pujar de grau');
    await page.waitForTimeout(900);
    await be('la peça que ha pujat');
    await foto('peca-nova', 445);

    // Vendre-la demana dos tocs, i torna els granats que s'hi havien posat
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

  // Un cofre obert: si porta els últims fragments d'un heroi que no es tenia, primer es veu ell, i després el que hi ha a dins
  const dinsDelCofre = async () => {
    await page.waitForSelector('.vel.on .de-peca, .vel.on .heroi-nou', { timeout: 8000 });
    while (await page.locator('.vel.on .heroi-nou').count()) {
      await page.click('.vel.on .heroi-nou .tria');
      await page.waitForTimeout(400);
    }
    await page.waitForSelector('.vel.on .de-peca', { timeout: 5000 });
  };

  if (what === 'buit') {
    // Sense cap peça: diu d'on surten i hi porta. El primer cofre en dona una, i ja queda posada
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
    await page.waitForSelector('.carta[data-id=fusta]', { timeout: 5000 });
    await be('els cofres');
    for (const [i, id] of ['fusta', 'ferro', 'or'].entries()) {
      await page.locator(`.carta[data-id=${id}] .boto, .carta[data-id=${id}] .obre`).first().click();
      await dinsDelCofre();
      await page.waitForTimeout(1300);
      const d = await desat();
      must(d.peces.length === i + 1, `el cofre ${id} no ha donat cap peça`);
      if (!i) must(Object.keys(d.posat).length === 1, 'la primera peça no queda posada');
      await be(`el cofre ${id}`);
      await escrit(`el cofre ${id}`);
      if (id === 'or') await foto('cofre-peca', 'equip');
      await R(() => window.rebotBack());
      await page.waitForTimeout(400);
    }
    return;
  }

  if (what === 'vell') {
    // Un desat de la 0.062: els vidres són granats, i hi ha dos cofres de ferro més per estrenar l'equip, un sol cop
    const obreAmb = async (canvia) => {
      await R((c) => {
        history.replaceState(null, '', `${location.pathname}?tutorial=no`);
        const d = JSON.parse(localStorage.getItem('rebot.desat.v1')) || window.rebot.save;
        if (c) {
          delete d.equip;
          delete d.granats;
          Object.assign(d, { vidres: 37, cofres: { ferro: 1 } });
          d.stats.runs = 12;
        }
        localStorage.setItem('rebot.desat.v1', JSON.stringify(d));
      }, canvia);
      await page.reload();
      await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
      return R(() => { const s = window.rebot.save; return [s.granats, s.cofres.ferro, s.equip.peces.length, 'vidres' in s]; });
    };
    const a = await obreAmb(true);
    must(a.join() === '37,3,0,false', `un desat d’abans: ${a}`);
    await R(() => window.rebot.save && document.querySelector('.rombe[data-va=cofres]').click());
    await page.locator('.carta[data-id=ferro] .boto, .carta[data-id=ferro] .obre').first().click();
    await dinsDelCofre();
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
      for (let i = 0; i < 1800; i++) {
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
