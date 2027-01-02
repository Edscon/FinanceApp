// Mesures i comprovacions del so (fase 19): es renderitza fora de temps real i es mira què en surt.
//   node tools/play.cjs tools/guions/so.cjs "captura=mesures" 360 760 1
//   node tools/play.cjs tools/guions/so.cjs "captura=joc&seed=4" 360 760 1
//   node tools/play.cjs tools/guions/so.cjs "captura=gravada&mode=eixam&un=si&nit=panta" 360 760 1
//   node tools/play.cjs tools/guions/so.cjs "captura=gravada&talla=si&mode=eixam&un=si&nit=panta" 360 760 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page) => {
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => !document.getElementById('carrega'), null, { timeout: 20000 });
  if (what === 'mesures') {
    const out = await page.evaluate(async () => {
      const { createEngine, THEMES } = await import('./js/audio.js');
      const { GRAVADES } = await import('./js/musica.js');
      const SR = 22050;
      // Renderitza `dur` segons del que prepari `setup` i en dona el volum mitjà, el pic i l'envolupant
      const render = async (dur, setup, gravades = []) => {
        const ctx = new OfflineAudioContext(2, Math.floor(SR * dur), SR);
        const eng = createEngine(ctx);
        for (const nom of gravades) await eng.avanca(nom);
        setup(eng, dur);
        const buf = await ctx.startRendering();
        const a = buf.getChannelData(0);
        const b = buf.getChannelData(1);
        let sum = 0;
        let peak = 0;
        const win = Math.floor(SR * 0.2);
        const envl = [];
        let acc = 0;
        // Activitat: quant puja el volum d'un instant (25 ms) al següent. Els cops i les notes soltes hi compten; un coixí llarg, no
        const fine = Math.floor(SR * 0.025);
        let facc = 0;
        let last = 0;
        let flux = 0;
        for (let i = 0; i < a.length; i++) {
          const v = (a[i] + b[i]) / 2;
          sum += v * v;
          acc += v * v;
          facc += v * v;
          if ((i + 1) % fine === 0) {
            const e = Math.sqrt(facc / fine);
            flux += Math.max(0, e - last);
            last = e;
            facc = 0;
          }
          if (Math.abs(a[i]) > peak) peak = Math.abs(a[i]);
          if (Math.abs(b[i]) > peak) peak = Math.abs(b[i]);
          if ((i + 1) % win === 0) {
            envl.push(Math.sqrt(acc / win));
            acc = 0;
          }
        }
        return { rms: Math.sqrt(sum / a.length), peak, envl, flux: flux / dur };
      };
      const corr = (x, y) => {
        const n = Math.min(x.length, y.length);
        const mx = x.slice(0, n).reduce((p, c) => p + c, 0) / n;
        const my = y.slice(0, n).reduce((p, c) => p + c, 0) / n;
        let sxy = 0;
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < n; i++) {
          sxy += (x[i] - mx) * (y[i] - my);
          sx += (x[i] - mx) ** 2;
          sy += (y[i] - my) ** 2;
        }
        return sxy / Math.sqrt(sx * sy || 1);
      };
      const res = { themes: {}, sfx: {}, names: [] };
      const DUR = 28;
      for (const name of Object.keys(THEMES)) {
        const G = GRAVADES[name];
        const music = await render(DUR, (e, d) => { e.setMusic(name); e.musicUntil(d); }, G && [name]);
        const boss = await render(DUR, (e, d) => { e.setMusic(name, true); e.musicUntil(d); }, G && [name]);
        const amb = await render(DUR, (e, d) => { e.setAmbient(name); e.ambientUntil(d); });
        // Tot alhora, amb una ràfega de cops forts cada mig segon: no ha de saturar
        const mix = await render(12, (e, d) => {
          e.setMusic(name, true);
          e.musicUntil(d);
          e.setAmbient(name);
          e.ambientUntil(d);
          for (let t = 1; t < d - 1; t += 0.5) {
            e.sfx('hit', { at: t, f: 1, n: 6 }, 0);
            e.sfx('bounce', { at: t + 0.1, k: 1, n: 7 }, 0);
            e.sfx('kill', { at: t + 0.2, big: true, n: 8 }, 0);
          }
        }, G && [name]);
        res.themes[name] = { gravada: !!G, mateixa: !!(G && G.cap),  flux: music.flux, bossFlux: boss.flux, music: music.rms, boss: boss.rms, amb: amb.rms, ambPeak: amb.peak, musicPeak: music.peak, bossPeak: boss.peak, mixPeak: mix.peak, envl: music.envl, ambKind: THEMES[name].amb };
      }
      const names = Object.keys(res.themes);
      res.pairs = [];
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) res.pairs.push([names[i], names[j], corr(res.themes[names[i]].envl, res.themes[names[j]].envl)]);
      for (const n of names) delete res.themes[n].envl;
      // Efectes: cap de mut, cap que saturi, i els que depenen de la força, més forts com més força
      const one = (name, o) => render(2.5, (e) => { e.setKey('cripta'); e.sfx(name, { at: 0.1, ...o }, 0); });
      const probe = createEngine(new OfflineAudioContext(1, 64, SR));
      res.names = probe.names;
      for (const name of probe.names) {
        const r = await one(name, {});
        res.sfx[name] = [r.rms, r.peak];
      }
      res.force = {
        hit: [(await one('hit', { f: 0.15 })).rms, (await one('hit', { f: 1 })).rms],
        bounce: [(await one('bounce', { k: 0.2 })).rms, (await one('bounce', { k: 1 })).rms],
        launch: [(await one('launch', { power: 0.3 })).rms, (await one('launch', { power: 1 })).rms],
        streak: [(await one('streak', { k: 1 })).rms, (await one('streak', { k: 2 })).rms, (await one('streak', { k: 3 })).rms],
        kill: [(await one('kill', { n: 0 })).rms, (await one('kill', { n: 8 })).rms],
      };
      return res;
    });
    const f = (x) => x.toFixed(4);
    for (const [name, t] of Object.entries(out.themes)) console.log(`tema ${name.padEnd(7)} música ${f(t.music)} cap ${f(t.boss)} activitat ${f(t.flux)} → ${f(t.bossFlux)} ambient ${f(t.amb)} (${t.ambKind}) pics ${f(t.musicPeak)} ${f(t.bossPeak)} ${f(t.ambPeak)} tot ${f(t.mixPeak)}`);
    console.log('força', JSON.stringify(Object.fromEntries(Object.entries(out.force).map(([k, v]) => [k, v.map((x) => +x.toFixed(4))]))));
    const kinds = new Set();
    for (const [name, t] of Object.entries(out.themes)) {
      must(t.music > 0.004, `la música de ${name} gairebé no se sent (${f(t.music)})`);
      // (on la del mapa és gravada, la del cap és una altra peça: n'hi ha prou que soni més forta)
      must(name === 'camp' || t.mateixa || (t.gravada ? t.boss > t.music * 1.2 : t.bossFlux > t.flux * 1.3), `la variació de cap de ${name} no és més moguda (${f(t.flux)} → ${f(t.bossFlux)})`);
      must(t.amb > 0.0008, `l’ambient de ${name} no se sent (${f(t.amb)})`);
      must(t.amb < t.music * 0.7, `l’ambient de ${name} tapa la música (${f(t.amb)} contra ${f(t.music)})`);
      must(t.mixPeak < 0.98, `amb tot sonant alhora, ${name} satura (${f(t.mixPeak)})`);
      must(t.ambKind && !kinds.has(t.ambKind), `l’ambient de ${name} no és propi`);
      kinds.add(t.ambKind);
    }
    for (const [a, b, c] of out.pairs) must(c < 0.9, `la música de ${a} i la de ${b} s’assemblen massa (${c.toFixed(2)})`);
    must(out.names.includes('streak'), 'falta el so de la ratxa');
    for (const name of out.names) {
      const [rms, peak] = out.sfx[name];
      must(rms > 0.0004, `l’efecte ${name} és mut (${f(rms)})`);
      must(peak < 0.98, `l’efecte ${name} satura (${f(peak)})`);
    }
    const up = (v) => v.every((x, i) => i === 0 || x > v[i - 1] * 1.05);
    for (const [k, v] of Object.entries(out.force)) must(up(v), `${k} no sona més fort amb més força: ${v.map(f).join(' → ')}`);
  } else if (what === 'joc') {
    // Dins del joc: l'ambient de la zona s'engega amb el primer toc i calla amb l'interruptor del so
    await page.waitForTimeout(600);
    await page.tap('#game');
    await page.waitForTimeout(700);
    let st = await page.evaluate(() => window.rebot.A.state());
    must(st.running && st.music === 'cripta' && st.ambient === 'gotes', `a la Cripta no sona el que toca: ${JSON.stringify(st)}`);
    await page.click('.pausa');
    await page.waitForSelector('.ajustos', { timeout: 4000 });
    await page.click('.ajustos .commuta >> nth=0');
    await page.waitForTimeout(400);
    st = await page.evaluate(() => window.rebot.A.state());
    must(st.ambient === null && st.music === 'cripta', `amb el so apagat, l’ambient ha de callar i la música no: ${JSON.stringify(st)}`);
    await page.click('.ajustos .commuta >> nth=0');
    await page.waitForTimeout(400);
    st = await page.evaluate(() => window.rebot.A.state());
    must(st.ambient === 'gotes', `en tornar a engegar el so, l’ambient no torna: ${JSON.stringify(st)}`);
    // La ratxa: en arribar a quatre rebots sona el toc
    await page.click('.ajustos .boto:not(.fluix)');
    await page.waitForTimeout(300);
    const played = await page.evaluate(() => {
      const rb = window.rebot;
      const before = rb.A.state().played.streak || 0;
      for (const n of [3, 4, 5, 8]) rb.SONS.onEvent({ t: 'bounce', n, v: 250 }, rb.g.s);
      return (rb.A.state().played.streak || 0) - before;
    });
    must(played >= 1, `la ratxa no sona: ${played}`);
  } else if (what === 'gravada') {
    // La música gravada: sona al Pantà, deixa el lloc a la partitura quan surt el cap i torna després. Sense fitxers, hi ha la partitura des del principi
    const talla = new URL(page.url()).searchParams.get('talla');
    const sona = async (nom, pista, quan) => {
      const be = await page.waitForFunction(([n, p]) => { const s = window.rebot.A.state(); return s.running && s.music === n && s.pista === p; }, [nom, pista], { timeout: 12000 }).catch(() => null);
      must(be, `${quan}: no sona el que toca: ${JSON.stringify(await page.evaluate(() => window.rebot.A.state()))}`);
      await page.waitForTimeout(400);
    };
    await page.waitForTimeout(600);
    await page.tap('#game');
    await sona('pantà', !talla, 'al Pantà');
    await page.evaluate(() => window.rebot.A.silenci());
    await page.evaluate(() => window.rebot.A.music('pantà', true));
    await sona('pantà', false, 'contra el cap');
    await page.evaluate(() => window.rebot.A.music('pantà'));
    await sona('pantà', !talla, 'quan ha caigut el cap');
    // Dos llocs demanats de seguida: es queda l'últim
    await page.evaluate(() => { window.rebot.A.music('far', true); window.rebot.A.music('camp'); });
    await sona('camp', !talla, 'a la pàgina principal');
    await page.evaluate(() => window.rebot.A.music('far', true));
    await sona('far', !talla, 'al combat final');
    await page.evaluate(() => window.rebot.A.music('far', 3));
    await sona('far', !talla, 'a l’última fase');
  } else throw new Error(`captura desconeguda: ${what}`);
};
// Amb ?talla=si, els fitxers de música no arriben
module.exports.abans = (page, consulta) => consulta.get('talla') && page.route('**/assets/so/*.mp3', (r) => r.abort());
module.exports.tolera = /assets\/so|ERR_FAILED/;
