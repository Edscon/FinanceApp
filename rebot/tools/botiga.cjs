// botiga.cjs — tot el que demana la fitxa de Google Play, fet amb el joc de debò: les captures, la portada i el vídeo, en cada idioma.
//   REBOT_URL=http://127.0.0.1:8765/ NODE_PATH=$(npm root -g) node tools/botiga.cjs captures [idiomes] [quines]
//   … node tools/botiga.cjs portada
//   … node tools/botiga.cjs video [idiomes] [quines]
// Ho desa a botiga/<idioma>/ (o on digui BOTIGA_OUT). El que hi surt escrit és a tools/botiga/.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { obre, BASE } = require('./botiga/joc.cjs');

const [, , QUE = 'captures', IDIOMES = 'en,es,ca,ko', QUINES = ''] = process.argv;
const OUT = process.env.BOTIGA_OUT || path.join(__dirname, '..', 'botiga');
const lloc = (idioma, nom) => {
  const f = path.join(OUT, idioma, nom);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  return f;
};

// Espera la lletra i els dibuixos, i fa cada text gros tan petit com cal perquè càpiga a la seva caixa
const encaixa = (page) => page.evaluate(async () => {
  await document.fonts.load("40px 'Rebot Tinta'", document.body.innerText);
  await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode()));
  for (const e of document.querySelectorAll('[data-cap]')) {
    let n = parseFloat(getComputedStyle(e).fontSize);
    while ((e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight + 2) && n > 30) e.style.fontSize = `${(n -= 2)}px`;
  }
});

// Una pàgina amb la lletra i els dibuixos del joc, feta foto a la mida que es demana
async function pinta(navegador, { w, h, css, cos }, fitxer, opcions = {}) {
  const page = await navegador.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}assets/fonts/OFL.txt`); // la mateixa adreça que el joc, per poder-ne fer servir la lletra
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: 'Rebot Tinta'; src: url(${BASE}assets/fonts/RebotTinta.woff2); }
    @font-face { font-family: 'Rebot Tinta'; src: url(${BASE}assets/fonts/RebotTinta-ko.woff2); size-adjust: 94%; unicode-range: U+3000-318F, U+AC00-D7AF; }
    * { box-sizing: border-box; margin: 0; }
    body { width: ${w}px; height: ${h}px; overflow: hidden; position: relative; background: #0b0a0e; font-family: 'Rebot Tinta'; color: #f4efe4; }
    ${css}</style>${cos}`);
  await encaixa(page);
  await page.screenshot({ path: fitxer, type: 'jpeg', quality: 92, ...opcions });
  await page.close();
}
const TINTA = '-4px -4px 0 #08070a, 4px -4px 0 #08070a, -4px 4px 0 #08070a, 4px 4px 0 #08070a, 0 6px 0 #08070a, 0 14px 26px rgba(0,0,0,.6)';

// ---------- Les captures: 1080×1920 ----------

const FIGURA = (f) => (f.startsWith('art/') ? `${BASE}assets/${f}.webp` : `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, 'botiga', 'figures', `${f}.webp`)).toString('base64')}`);

async function captures(navegador, idioma) {
  for (const c of require('./botiga/captures.cjs')) {
    if (QUINES && !QUINES.split(',').some((q) => c.id.startsWith(q))) continue;
    // El mòbil: tan ample com es pot, i cap avall fins que surt de la imatge. La pantalla del joc té la mateixa forma que el forat que se'n veu
    const [mw, mh, my] = [842, 1572, 339];
    const alt = c.alt || (c.zoom ? 720 : Math.round((360 * mh) / mw));
    const j = await obre({ consulta: c.consulta, idioma, h: alt, net: c.net });
    await c.fes(j);
    const foto = (await j.page.screenshot({ type: 'png' })).toString('base64');
    await j.tanca();
    const { zoom = 1, mira = { x: 0.5, y: 0.5 } } = c;
    const w = mw * zoom;
    const h = (w * alt) / 360;
    const x = Math.min(0, Math.max(mw - w, mw / 2 - mira.x * w));
    const y = Math.min(0, Math.max(mh - h, mh / 2 - mira.y * h));
    await pinta(navegador, {
      w: 1080, h: 1920,
      css: `
        .fons { position: absolute; inset: 0; background: url(${BASE}assets/art/${c.fons}.webp) center/1500px; filter: brightness(.7) saturate(1.2); }
        .llum { position: absolute; inset: 0; background: radial-gradient(80% 40% at 50% 26%, ${c.llum}77, transparent 72%), linear-gradient(#0b0a0eaa, transparent 26%, transparent 70%, #0b0a0ecc); }
        h1 { position: absolute; left: 60px; right: 60px; top: 38px; height: 262px; display: flex; align-items: center; justify-content: center; text-align: center; text-wrap: balance; word-break: keep-all; font-weight: 400; font-size: 126px; line-height: .98; text-shadow: ${TINTA}; }
        .mobil { position: absolute; left: ${(1080 - mw) / 2 - 9}px; top: ${my - 9}px; width: ${mw + 18}px; height: ${mh + 80}px; border-radius: 36px 32px 0 0; border: 9px solid #08070a; outline: 3px solid ${c.llum}aa; overflow: hidden; box-shadow: 0 0 110px ${c.llum}66, 0 30px 80px #000; }
        .mobil img { position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; }
        .figura { position: absolute; bottom: -30px; right: -34px; max-width: 540px; max-height: 640px; filter: drop-shadow(0 0 3px #08070a) drop-shadow(0 18px 30px rgba(0,0,0,.75)); }
        .ombra { position: absolute; left: 0; right: 0; bottom: 0; height: 420px; background: linear-gradient(transparent, #08070add); }`,
      cos: `<div class="fons"></div><div class="llum"></div><h1 data-cap><span>${c[idioma]}</span></h1>
        <div class="mobil"><img src="data:image/png;base64,${foto}"></div>${c.figura ? `<div class="ombra"></div><img class="figura" src="${FIGURA(c.figura)}">` : ''}`,
    }, lloc(idioma, `captures/${c.id}.jpg`));
    console.log(idioma, c.id);
  }
}

// ---------- La portada: 1024×500 ----------

// La nit sencera al voltant d'un fanal. Primer els de lluny, més foscos, i després els de prop. [qui, x del peu, y del peu, alçada]
const LLUNY = [['ratpenat', 560, 150, 74], ['ratpenat', 955, 128, 84], ['banyut', 30, 352, 190], ['cavaller', 128, 340, 158], ['napet', 214, 345, 140], ['menairo', 292, 340, 132], ['monjo', 372, 338, 146], ['titella', 446, 342, 146], ['talp', 520, 338, 132], ['moliner', 850, 336, 150], ['enterramorts', 922, 340, 170], ['forjador2', 1002, 350, 196]];
const PROP = [['gripau', 52, 512, 168], ['calavera', 172, 505, 158], ['rata', 282, 512, 176], ['caliu', 398, 508, 160], ['menairo', 486, 515, 150], ['napet', 868, 508, 160], ['caliu', 966, 515, 176]];
const colla = (L, filtre, mig, k = 1, dx = 0) => L.map(([f, x, y, h]) => `<img src="${FIGURA(f)}" style="left:${x * k + dx}px;top:${(y - h) * k}px;height:${h * k}px;transform:translateX(-50%) ${x < mig ? '' : 'scaleX(-1)'};filter:${filtre}">`).join('');
async function portada(navegador, idioma) {
  await pinta(navegador, {
    w: 1024, h: 500,
    css: `
      .fons { position: absolute; inset: 0; background: url(${BASE}assets/art/camp_nit.webp) 40% 30%/900px; filter: brightness(.6) saturate(1.3) hue-rotate(12deg); }
      .cel { position: absolute; inset: 0; background: linear-gradient(#0a0b14f2 0%, #101426cc 40%, transparent 72%); }
      .llum { position: absolute; inset: 0; background: radial-gradient(420px 380px at 700px 250px, #38b6ff99, #1d63b055 45%, transparent 75%); mix-blend-mode: screen; }
      .vora { position: absolute; inset: 0; background: radial-gradient(75% 110% at 62% 50%, transparent 45%, #07070bdd); }
      .colla img { position: absolute; }
      .heroi { position: absolute; left: 700px; top: 34px; height: 470px; transform: translateX(-50%); filter: drop-shadow(0 0 2px #08070a) drop-shadow(0 0 34px #38b6ff88); }
      .terra { position: absolute; left: 0; right: 0; bottom: 0; height: 90px; background: linear-gradient(transparent, #07070bcc); }
      .titol { position: absolute; left: 40px; top: 18px; width: 470px; filter: drop-shadow(0 8px 18px #000c); }`,
    cos: `<div class="fons"></div><div class="cel"></div><div class="colla">${colla(LLUNY, 'brightness(.42) saturate(.8)', 700)}</div><div class="llum"></div>
      <img class="heroi" src="${BASE}assets/art/fanaler.webp"><div class="colla">${colla(PROP, 'brightness(.8) drop-shadow(0 0 2px #08070a)', 700)}</div><div class="terra"></div><div class="vora"></div><img class="titol" src="${BASE}assets/art/titol.webp">`,
  }, lloc(idioma, 'portada.jpg'));
}

// ---------- El vídeo: 1920×1080, mig minut ----------

const VLLUNY = [['banyut', 60, 620, 300], ['cavaller', 215, 600, 250], ['napet', 350, 610, 220], ['menairo', 470, 600, 210], ['monjo', 590, 600, 235], ['titella', 715, 610, 240], ['talp', 1200, 600, 210], ['moliner', 1330, 610, 240], ['enterramorts', 1455, 610, 270], ['mosquit', 1580, 560, 230], ['monjo', 1700, 600, 235], ['forjador2', 1850, 625, 310], ['ratpenat', 330, 250, 130], ['ratpenat', 1640, 230, 150]];
const VPROP = [['gripau', 90, 1000, 300], ['calavera', 300, 985, 270], ['rata', 490, 1005, 300], ['caliu', 680, 990, 260], ['menairo', 1240, 1000, 260], ['napet', 1420, 985, 270], ['caliu', 1610, 1005, 290], ['rata', 1810, 1000, 310]];
const video = (navegador, idioma) => require('./botiga/video.cjs')(navegador, idioma, {
  fitxer: lloc(idioma, 'video.mp4'), FIGURA, encaixa, quines: QUINES && QUINES.split(','),
  colles: [colla(VLLUNY, 'brightness(.4) saturate(.8)', 960, 1, 0), colla(VPROP, 'brightness(.78) drop-shadow(0 0 3px #08070a)', 960, 1.08, -76)],
});

(async () => {
  const navegador = await chromium.launch();
  // La portada no té lletra: n'hi ha prou amb una
  if (QUE === 'portada') await portada(navegador, '.');
  else for (const idioma of IDIOMES.split(',')) await { captures, video }[QUE](navegador, idioma);
  await navegador.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
