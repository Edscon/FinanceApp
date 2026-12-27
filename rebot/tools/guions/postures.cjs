// Postures: qui t'atacarà ja ho té a punt, l'heroi s'ajup quan apunta i es doblega quan rep, i cada bust té el seu lloc.
//   node tools/play.cjs tools/guions/postures.cjs "captura=apunt&seed=8&zona=1&sala=combat&enemics=banyut,calavera,rata:1&n=3&hp=6&heroi=arlequi" 360 760 2
//   node tools/play.cjs tools/guions/postures.cjs "captura=cop&seed=3&zona=1&sala=combat&enemics=guardia,rata:1&n=3&heroi=arlequi&hp=6" 360 760 2
//   node tools/play.cjs tools/guions/postures.cjs "captura=cap&calabos=vila&seed=5&zona=2&sala=cap&hp=6" 360 760 2
//   node tools/play.cjs tools/guions/postures.cjs "captura=retrats&herois=tots" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  if (what === 'retrats') {
    await page.waitForTimeout(1500); // els dibuixos que falten arriben després de la portada
    await page.click('[data-va=herois]');
    await page.waitForTimeout(1400);
    // Cada bust té un fons diferent: es mira una franja de dalt, on no hi arriba l'heroi
    const tons = await R(() =>
      [...document.querySelectorAll('.carta.heroi .dins-quadre .pintura')].map((cv) => {
        const d = cv.getContext('2d').getImageData(cv.width * 0.12, cv.height * 0.02, cv.width * 0.2, cv.height * 0.1).data;
        let t = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) t = t.map((x, j) => x + d[i + j]);
        return t.map((x) => Math.round((x / d.length) * 4)).join();
      })
    );
    const n = await R(() => window.rebot.META.HERO_IDS.length);
    must(tons.length === n && new Set(tons).size === n, `fons dels busts: ${tons.join(' · ')}`);
    return shot('286-retrats.jpg');
  }
  await R(() => {
    window.rebot.manual(true);
    window.rebot.steps(260);
  });
  // Quin dibuix ha sortit per a cada enemic i per a l'heroi, i qui ens té a tret
  const vist = () =>
    R(() => {
      const { g, v } = window.rebot;
      return { armats: [...(v.armats || [])], heroi: v.anim.get(0).pose, enemics: g.s.enemies.filter((e) => e.alive).map((e) => [e.id, v.anim.get(e.id).pose]) };
    });
  // L'heroi, envoltat: cada enemic, tan lluny com pot sense perdre'l de tret
  const rodeja = () =>
    R(() => {
      const { g, SIM } = window.rebot;
      const s = g.s;
      Object.assign(s.hero, { x: 89, y: 196 });
      s.props = s.props.filter((p) => Math.hypot(p.x - 89, p.y - 170) > 52);
      s.enemies.forEach((e, i) => {
        const n = s.enemies.length;
        const a = Math.PI * (n > 1 ? 0.12 + (0.76 * i) / (n - 1) : 0.5);
        for (let d = 60; d > 16; d -= 2) {
          Object.assign(e, { x: 89 + d * Math.cos(a), y: 196 - d * Math.sin(a) });
          if (SIM.threats(s).some((z) => z.id === e.id && SIM.inZone(z, 89, 196))) break;
        }
      });
    });

  if (what === 'apunt') {
    await rodeja();
    await R(() => {
      window.rebot.aim(-Math.PI / 2, 0.75);
      window.rebot.steps(20);
    });
    await page.waitForTimeout(900); // que arribin els dibuixos de les postures
    await R(() => window.rebot.steps(6));
    const t = await vist();
    must(t.armats.length, 'cap enemic no té l’heroi a tret');
    for (const [id, pose] of t.enemics) must(pose.endsWith('_a') === t.armats.includes(id), `la postura no lliga amb el perill: ${pose}`);
    must(t.heroi.endsWith('_a'), `apuntant, l’heroi surt amb ${t.heroi}`);
    return shot('283-a-punt.jpg');
  }

  if (what === 'cop') {
    await rodeja();
    await page.waitForTimeout(700);
    const r = await R(() => {
      const { g, log, launch, steps, SIM } = window.rebot;
      const n = log.length;
      const hp = g.s.hero.hp;
      // Un llançament curt que el deixi a l'abast d'algú
      let ang = null;
      for (let i = 0; i < 48 && ang === null; i++) {
        const c = SIM.clone(g.s);
        SIM.launch(c, (i / 48) * Math.PI * 2, 0.16);
        SIM.settle(c);
        if (c.hero.hp < hp && c.phase === 'aim') ang = (i / 48) * Math.PI * 2;
      }
      if (ang === null) return { hurt: false };
      launch(ang, 0.16);
      steps(900, (l) => l.slice(n).includes('hurt'));
      steps(5);
      return { hurt: log.slice(n).includes('hurt'), perd: hp - g.s.hero.hp };
    });
    must(r.hurt && r.perd > 0, 'no ha rebut cap cop');
    const t = await vist();
    must(t.heroi.endsWith('_f'), `rebent, l’heroi surt amb ${t.heroi}`);
    await page.waitForTimeout(100);
    await shot('284-cop-rebut.jpg');
    await R(() => window.rebot.steps(120));
    must(!(await vist()).heroi.endsWith('_f'), 'la postura del cop no se’n va');
    return;
  }

  // Un cap final, amb l'heroi dins d'una de les seves zones
  await R(() => {
    const { g } = window.rebot;
    const s = g.s;
    const c = s.enemies[0];
    const { SIM } = window.rebot;
    // On el té a tret: una zona seva o, si va per torns, quan ja li toca
    for (let i = 0; i < 6 && !SIM.threats(s).some((z) => z.id === c.id); i++) {
      window.rebot.launch(Math.PI / 2, 0.05);
      window.rebot.steps(900, () => s.phase === 'aim');
      s.hero.hp = s.hero.maxHp;
    }
    const z = SIM.threats(s).filter((q) => q.id === c.id);
    let lloc = null;
    for (let y = 250; y > 60 && !lloc; y -= 4) for (let x = 24; x < 156 && !lloc; x += 4) if (Math.hypot(x - c.x, y - c.y) > 40 && z.some((q) => SIM.inZone(q, x, y))) lloc = { x, y };
    if (lloc) Object.assign(s.hero, lloc);
    window.rebot.steps(20);
  });
  await page.waitForTimeout(900);
  await R(() => window.rebot.steps(6));
  const t = await vist();
  must(t.enemics.some(([id, pose]) => t.armats.includes(id) && pose.endsWith('_a')), `el cap no es posa a punt: ${JSON.stringify(t)}`);
  await shot('285-cap-a-punt.jpg');
};
