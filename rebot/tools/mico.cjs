// El mico: toca botons a l'atzar per tot el joc, juga trossos de partida, salta hores i dies i tanca i torna a obrir el joc, i vigila que
// no peti res, que cap xifra del desat sigui impossible, que el que es desa sigui el que es torna a llegir, que no surti cap text trencat i
// que no es quedi mai sense sortida. Fa servir el servidor local (com tools/play.cjs).
// Ús: node tools/mico.cjs <llavor> [segons] [amplada] [alçada] [consulta per començar]
const { chromium } = require('playwright');

const [, , llavor = '1', segons = '50', w = '360', h = '640', consulta = ''] = process.argv;
const base = process.env.REBOT_URL || 'http://127.0.0.1:8765/';
let r = (+llavor * 2654435761) >>> 0 || 1;
const rnd = () => ((r = (r ^ (r << 13)) >>> 0), (r = (r ^ (r >>> 17)) >>> 0), (r = (r ^ (r << 5)) >>> 0), r / 4294967296);
const enter = (n) => Math.floor(rnd() * n);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  const vist = new Map();
  const cami = [];
  let passos = 0;
  const falla = (que) => {
    const k = que.replace(/\d+/g, '#').slice(0, 160);
    vist.set(k, (vist.get(k) || 0) + 1);
    if (vist.get(k) === 1) console.log(`FALLA (pas ${passos}): ${que}\n   abans: ${cami.slice(-9).join(' → ')}`);
  };
  page.on('console', (m) => m.type() === 'error' && falla(`consola: ${m.text().slice(0, 700)}`));
  page.on('pageerror', (e) => falla(`error: ${String(e.stack || e).slice(0, 700)}`));
  // El rellotge que es pot fer saltar, i l'atzar de la llavor
  await page.addInitScript(([ll]) => {
    const D = Date;
    const salt = () => +(localStorage.getItem('mico.salt') || 0);
    window.Date = class extends D {
      constructor(...a) {
        a.length ? super(...a) : super(D.now() + salt());
      }

      static now() {
        return D.now() + salt();
      }
    };
    let s = (+ll * 40503 + (+(localStorage.getItem('mico.n') || 0)) * 7919) >>> 0 || 7;
    localStorage.setItem('mico.n', +(localStorage.getItem('mico.n') || 0) + 1);
    Math.random = () => ((s = (s + 0x6d2b79f5) >>> 0), ((t) => ((t = Math.imul(t ^ (t >>> 15), t | 1)), (t ^= t + Math.imul(t ^ (t >>> 7), t | 61)), ((t ^ (t >>> 14)) >>> 0) / 4294967296))(s));
  }, [llavor]);
  const obre = async (q = '') => {
    await page.goto(`${base}index.html${q ? `?${q}` : ''}`);
    await page.waitForFunction(() => window.rebot && (window.rebot.g.s || window.rebot.EIXAM.estat()) && !document.getElementById('carrega'), null, { timeout: 25000 }).catch(() => falla('el joc no ha arrencat'));
    await page.evaluate(() => window.rebot.manual(true));
  };
  await obre(consulta);
  if (consulta) await obre(); // a partir d'aquí, amb el que hi ha desat

  const mira = () => page.evaluate(() => {
    const { save, META, EIXAM } = window.rebot;
    const F = [];
    const volta = (x, on) => {
      if (typeof x === 'number') {
        if (!Number.isFinite(x)) F.push(`${on} = ${x}`);
        else if (x < 0 && !/\.(t|dia|quan|racha)$/.test(on)) F.push(`${on} negatiu: ${x}`);
      } else if (x && typeof x === 'object') for (const k of Object.keys(x)) volta(x[k], `${on}.${k}`);
      else if (x === undefined) F.push(`${on} sense valor`);
    };
    volta(save, 'desat');
    for (const k of ['granats', 'safirs', 'espelmes']) if (!Number.isInteger(save[k])) F.push(`${k} no és sencer: ${save[k]}`);
    // El que es desa i es torna a llegir ha de ser el mateix
    const tornat = META.normalize(JSON.parse(JSON.stringify(save)));
    const difs = (a, b, on) => {
      if (F.length > 12 || a === b) return;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return void F.push(`en tornar a obrir, ${on}: ${JSON.stringify(a)?.slice(0, 80)} → ${JSON.stringify(b)?.slice(0, 80)}`);
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) difs(a[k], b[k], `${on}.${k}`);
    };
    difs(JSON.parse(JSON.stringify(save)), JSON.parse(JSON.stringify(tornat)), 'desat');
    const text = document.body.innerText;
    const mal = /undefined|NaN|\[object|Infinity|\{[a-z]\}|\bnull\b/.exec(text);
    if (mal) F.push(`text trencat: «${text.slice(Math.max(0, mal.index - 40), mal.index + 40).replace(/\n/g, ' | ')}»`);
    const E = EIXAM.estat();
    if (E) for (const k of ['x', 'y', 'hp', 'xp', 'lvl']) if (E.s.hero[k] !== undefined && !Number.isFinite(E.s.hero[k])) F.push(`heroi.${k} = ${E.s.hero[k]}`);
    return F;
  });

  // Els botons que es veuen i es poden tocar ara mateix
  const botons = () => page.evaluate(() => {
    const L = [];
    for (const e of document.querySelectorAll('button, [role=button], input[type=range], a[href]')) {
      if (e.disabled || !e.offsetParent) continue;
      const q = e.getBoundingClientRect();
      const x = q.left + q.width / 2;
      const y = q.top + q.height / 2;
      if (q.width < 4 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      const d = document.elementFromPoint(x, y);
      if (d && (e === d || e.contains(d))) L.push({ x, y, t: (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 26).replace(/\s+/g, ' ') });
    }
    const E = window.rebot.EIXAM.estat();
    return { L, joc: !!(E && !document.querySelector('.vel.on')), mode: window.rebot.g.mode, rebots: window.rebot.g.mode === 'run' && !document.querySelector('.vel.on') };
  });

  const fi = Date.now() + segons * 1000;
  let sense = 0;
  let partides = 0;
  const tecles = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  while (Date.now() < fi) {
    passos++;
    const d = rnd();
    try {
      const { L, joc, mode, rebots } = await botons();
      if (d < 0.012) {
        const dies = [1 / 24, 1, 1, 3, 8, -1][enter(6)];
        cami.push(`salt de ${dies.toFixed(1)} dies`);
        await page.evaluate((x) => localStorage.setItem('mico.salt', +(localStorage.getItem('mico.salt') || 0) + x), Math.round(dies * 864e5));
      } else if (d < 0.024) {
        cami.push('tanca i torna a obrir');
        const abans = await page.evaluate(() => { const { safirs, granats, heroes } = JSON.parse(localStorage.getItem('rebot.desat.v1') || '{}'); return { safirs, granats, n: (heroes || []).length }; });
        await obre();
        const ara = await page.evaluate(() => ({ safirs: window.rebot.save.safirs, granats: window.rebot.save.granats, n: window.rebot.save.heroes.length }));
        if (abans.n && (ara.safirs < abans.safirs || ara.granats < abans.granats || ara.n < abans.n)) falla(`en tornar a obrir s’ha perdut: ${JSON.stringify([abans, ara])}`);
      } else if (d < 0.05) {
        cami.push('enrere');
        await page.keyboard.press('Escape');
      } else if (joc && d < 0.93) {
        const k = [tecles[enter(4)], tecles[enter(4)]];
        for (const t of k) await page.keyboard.down(t);
        const n = 60 + enter(900);
        await page.evaluate((x) => window.rebot.steps(x, () => !!document.querySelector('.vel.on'), true), n);
        for (const t of k) await page.keyboard.up(t);
        cami.push(`juga ${n}`);
        // Perquè la partida avanci de debò: de tant en tant, vida i nivells
        if (rnd() < 0.12) await page.evaluate((x) => { const E = window.rebot.EIXAM.estat(); if (E && E.s.phase === 'joc') { if (x < 0.5) E.s.hero.hp = E.s.hero.max || E.s.hero.hp + 4; else if (x < 0.8) E.s.t += 45; else E.s.hero.hp = 0.5; } }, rnd());
      } else if (rebots && d < 0.9) {
        cami.push('llança');
        await page.evaluate(([a, f]) => { const R = window.rebot; if (R.g.s && R.g.s.phase === 'aim') R.launch(a, f); R.steps(420, () => !!document.querySelector('.vel.on')); }, [rnd() * 6.283, 0.4 + rnd() * 0.6]);
      } else if (L.length) {
        const b = L[enter(L.length)];
        if (/^(Juga|Jugar|Play|Entra)/.test(b.t)) partides++;
        cami.push(`«${b.t}»`);
        await page.mouse.click(b.x, b.y);
        await page.waitForTimeout(rnd() < 0.3 ? 260 : 25);
        if (mode !== 'camp' || joc) await page.evaluate(() => window.rebot.steps(20));
      } else {
        // «Toca per continuar», una ruleta que gira, un fos…
        cami.push('toca');
        await page.mouse.click(+w / 2, +h * (0.3 + rnd() * 0.6));
        await page.waitForTimeout(150);
        await page.evaluate(() => window.rebot.steps(30));
      }
      sense = L.length || joc || rebots ? 0 : sense + 1;
      if (sense === 40) {
        falla(`encallat: cap botó, en mode ${mode}`);
        await page.screenshot({ path: `${process.env.REBOT_OUT || '.'}/mico-${llavor}.png` });
        await obre();
      }
      if (passos % 5 === 0) for (const f of await mira()) falla(f);
    } catch (e) {
      if (/closed|crashed/.test(e.message)) throw e;
      falla(`el mico: ${e.message.slice(0, 300)}`);
    }
  }
  const final = await page.evaluate(() => { const s = window.rebot.save; return { granats: s.granats, safirs: s.safirs, herois: s.heroes.length, nits: s.stats.nits, partides: s.stats.runs }; }).catch(() => ({}));
  await browser.close();
  console.log(`mico ${llavor}: ${passos} passos, ${partides} entrades a jugar, ${JSON.stringify(final)} · ${vist.size ? `${vist.size} menes de fallada` : 'ok'}`);
  process.exit(vist.size ? 1 : 0);
})();
