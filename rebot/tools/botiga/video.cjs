// video.cjs — el vídeo de la botiga: mig minut a 1920×1080, fotograma a fotograma i amb el so del joc.
// Cada escena té una durada, el que hi diu i, si cal, un tros de partida que porta el jugador automàtic. Tot es dibuixa en un escenari (una pàgina)
// que sap quin aspecte té a cada instant, i cada fotograma en surt fet foto. El so es torna a fer després, amb els mateixos efectes i la mateixa música.
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { obre, BASE } = require('./joc.cjs');
const CAPTURES = require('./captures.cjs');

const FPS = 30;
const W = 1920;
const H = 1080;
const cap = (id) => CAPTURES.find((c) => c.id === id);

const ESCENES = [
  { que: 'titol', dura: 3, llum: '#38b6ff', fons: 'camp_nit', so: [['flama', 0.2], ['dong', 0.55], ['corbs', 1.4]] },
  { que: 'joc', dura: 5, de: '1-eixam', figura: 'art/fanaler', abans: 7.5, so: [['encen', 0]] },
  { que: 'joc', dura: 3.8, de: '3-pujades', figura: 'art/bruixa', tria: 2.9, so: [['arriba', 0.05], ['fusio', 0.5]] },
  { que: 'joc', dura: 5, de: '4-fusions', figura: 'art/astrologa', abans: 19, so: [['fusio', 0]] },
  { que: 'joc', dura: 5, de: '2-cap', figura: 'art/dalla', abans: 6, zoom: 1.62, mira: { x: 0.5, y: 0.46 }, so: [['dong', 0]] },
  { que: 'herois', dura: 4.4, llum: '#ffb04a', fons: 'camp_nit', text: '5-herois', so: [['vestir', 0], ['clang', 0.05]], herois: ['vibria', 'arnau', 'astrologa', 'hivernera', 'rei', 'escuder', 'cervol', 'gargola', 'homuncle', 'llop', 'soldat', 'bruixa', 'nigromant', 'botxi'] },
  { que: 'joc', dura: 4, de: '8-arena', figura: 'art/arlequi', abans: 298, so: [['gong', 0]] },
  { que: 'final', dura: 3.6, llum: '#38b6ff', fons: 'camp_nit', ca: 'Que no s’apagui.', es: 'Que no se apague.', en: 'Keep it burning.', ko: '꺼지지 않게.', so: [['flama', 0], ['dong', 0.3]] },
];
const TOTAL = ESCENES.reduce((a, e) => a + e.dura, 0);

const CSS = (FIGURA) => `
  @font-face { font-family: 'Rebot Tinta'; src: url(${BASE}assets/fonts/RebotTinta.woff2); }
  @font-face { font-family: 'Rebot Tinta'; src: url(${BASE}assets/fonts/RebotTinta-ko.woff2); size-adjust: 94%; unicode-range: U+3000-318F, U+AC00-D7AF; }
  * { box-sizing: border-box; margin: 0; }
  body { width: ${W}px; height: ${H}px; overflow: hidden; position: relative; background: #0b0a0e; font-family: 'Rebot Tinta'; color: #f4efe4; }
  .ple { position: absolute; inset: 0; }
  .fons { inset: -120px; background-size: 1400px; filter: brightness(.62) saturate(1.2); }
  .vora { background: radial-gradient(80% 90% at 50% 50%, transparent 50%, #07070be6); }
  .mobil { position: absolute; left: 606px; top: -40px; width: 708px; height: 1160px; border: 10px solid #08070a; overflow: hidden; }
  .mobil img { position: absolute; }
  h1 { position: absolute; left: 70px; top: 0; width: 500px; height: ${H}px; display: flex; align-items: center; font-weight: 400; font-size: 104px; line-height: 1; text-wrap: balance; word-break: keep-all;
    text-shadow: -4px -4px 0 #08070a, 4px -4px 0 #08070a, -4px 4px 0 #08070a, 4px 4px 0 #08070a, 0 7px 0 #08070a, 0 16px 30px #000a; }
  h1.dalt { left: 100px; right: 100px; width: auto; height: 260px; top: 30px; justify-content: center; text-align: center; font-size: 128px; }
  h1.baix { left: 100px; right: 100px; width: auto; height: 220px; top: 780px; justify-content: center; text-align: center; font-size: 92px; }
  .figura { position: absolute; bottom: -40px; height: 860px; filter: drop-shadow(0 0 3px #08070a) drop-shadow(0 20px 40px #000b); }
  .colla img { position: absolute; }
  .titol { position: absolute; left: 50%; filter: drop-shadow(0 14px 30px #000c); }`;

// ---------- L'escenari: la pàgina que es fotografia ----------

// Corre dins de la pàgina: posa l'escena tal com és a `t` segons d'haver començat
function posa({ e, t, foto }) {
  const suau = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  const $ = (s) => document.querySelector(s);
  const pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2);
  $('.fons').style.transform = `translate(${-t * 9}px, ${-t * 5}px)`;
  const h1 = $('h1');
  if (h1) {
    const a = pop((t - (e.que === 'final' ? 0.7 : 0.08)) / 0.42);
    h1.style.opacity = Math.min(1, a * 1.4);
    h1.style.transform = e.que === 'joc' ? `translateX(${(1 - a) * -160}px)` : `scale(${0.7 + 0.3 * a})`;
  }
  const f = $('.figura');
  if (f) f.style.transform = e.que === 'joc' ? `translateX(${(1 - suau((t - 0.05) / 0.5)) * 420 - t * 7}px) translateY(${Math.sin(t * 2.2) * 6}px)` : `translateX(-50%) scale(${1 + t * 0.018}) translateY(${Math.sin(t * 2.2) * 5}px)`;
  const titol = $('.titol');
  if (titol) {
    const a = pop((t - (e.que === 'titol' ? 0.5 : 0.2)) / 0.38);
    titol.style.opacity = Math.min(1, a * 1.6);
    titol.style.transform = `translateX(-50%) scale(${1.5 - 0.5 * a + t * 0.012})`;
  }
  for (const [i, c] of [...document.querySelectorAll('.colla')].entries()) c.style.transform = `translateX(${(i ? -1 : 1) * t * 10}px) scale(${1 + t * (i ? 0.02 : 0.008)})`;
  const fila = $('.fila');
  if (fila) fila.style.transform = `translateX(${240 - t * 610 - 260 * suau(t / 0.7)}px)`;
  // Entre escena i escena, una claror del color de la nova que se'n va de seguida; al principi i al final, del negre
  const c = $('.claror');
  c.style.opacity = Math.max(0, 0.36 * (1 - t / 0.35));
  $('.negre').style.opacity = e.que === 'titol' ? Math.max(0, 1 - t / 0.5) : e.que === 'final' ? Math.max(0, (t - e.dura + 0.6) / 0.5) : 0;
  if (!foto) return null;
  const img = $('.mobil img');
  img.src = foto;
  return img.decode();
}

function escenari(e, idioma, FIGURA, colles) {
  const c = e.de ? cap(e.de) : null;
  const llum = e.llum || c.llum;
  const text = e.text ? cap(e.text)[idioma] : e[idioma] || (c ? c[idioma] : '');
  const [lluny, prop] = colles;
  const cos = [];
  cos.push(`<div class="ple fons" style="background-image:url(${BASE}assets/art/${e.fons || c.fons}.webp)"></div>`);
  if (e.que === 'titol' || e.que === 'final') cos.push(`<div class="ple colla">${lluny}</div>`);
  cos.push(`<div class="ple" style="background:radial-gradient(${e.que === 'joc' ? '46% 80% at 50% 45%' : '44% 70% at 50% 52%'}, ${llum}88, transparent 75%);mix-blend-mode:screen"></div>`);
  if (e.que === 'titol' || e.que === 'final') {
    cos.push(`<img class="figura" style="left:50%;height:${e.que === 'titol' ? 800 : 640}px;bottom:${e.que === 'titol' ? -110 : 210}px" src="${FIGURA('art/fanaler')}"><div class="ple colla">${prop}</div><div class="ple vora"></div>`);
    cos.push(`<img class="titol" style="top:${e.que === 'titol' ? 26 : 520}px;width:${e.que === 'titol' ? 820 : 700}px" src="${BASE}assets/art/titol.webp">`);
    if (text) cos.push(`<h1 class="baix" data-cap><span>${text}</span></h1>`);
  } else if (e.que === 'herois') {
    cos.push(`<div class="ple vora"></div><div class="ple fila">${e.herois.map((h, i) => `<img src="${FIGURA(`art/${h}`)}" style="position:absolute;bottom:${i % 2 ? 10 : -30}px;left:${i * 345}px;height:${i % 2 ? 600 : 700}px;transform:translateX(-50%);z-index:${i % 2 ? 1 : 2};filter:${i % 2 ? 'brightness(.62) ' : ''}drop-shadow(0 0 3px #08070a) drop-shadow(0 16px 30px #000a)">`).join('')}</div><h1 class="dalt" data-cap><span>${text}</span></h1>`);
  } else {
    cos.push(`<div class="ple vora"></div><div class="mobil" style="box-shadow:0 0 120px ${llum}77, 0 0 0 3px ${llum}aa"><img></div><img class="figura" style="left:1270px" src="${FIGURA(e.figura)}"><h1 data-cap><span>${text}</span></h1>`);
  }
  cos.push(`<div class="ple claror" style="background:${llum}"></div><div class="ple negre" style="background:#050507"></div>`);
  return cos.join('');
}

// ---------- El so ----------

// Torna a fer la banda sonora: el motor de so del joc, sobre un àudio que no sona sinó que s'escriu
async function banda(navegador, sons, fitxer) {
  const page = await navegador.newPage();
  await page.goto(`${BASE}assets/fonts/OFL.txt`);
  const b64 = await page.evaluate(async ({ base, sons, total }) => {
    const { createEngine } = await import(`${base}js/audio.js`);
    const sr = 48000;
    const ctx = new OfflineAudioContext(2, Math.ceil(total * sr), sr);
    const m = createEngine(ctx);
    m.setKey('far');
    m.setMusic('far', true);
    m.musicUntil(total);
    m.musicVolume(1.9);
    for (const [name, at, o, gap] of sons) m.sfx(name, { ...o, at }, gap);
    const buf = await ctx.startRendering();
    // A PCM de 16 bits, amb un final que s'apaga i el nivell just
    const L = [buf.getChannelData(0), buf.getChannelData(1)];
    let pic = 0;
    for (const c of L) for (const v of c) pic = Math.max(pic, Math.abs(v));
    const k = 0.89 / pic;
    const n = buf.length;
    const cua = 1.2 * sr;
    const d = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) d[i * 2 + c] = L[c][i] * k * Math.min(1, (n - i) / cua) * 32767;
    const u = new Uint8Array(d.buffer);
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  }, { base: BASE, sons, total: TOTAL });
  await page.close();
  fs.writeFileSync(fitxer, Buffer.from(b64, 'base64'));
}

// ---------- El vídeo ----------

// quines: només aquestes escenes (pel nom de la captura d'on surten, o pel que són), per mirar-ne una sense fer-les totes
module.exports = async function video(navegador, idioma, { fitxer, FIGURA, colles, encaixa, quines }) {
  const escenes = quines ? ESCENES.filter((e) => quines.includes(e.de || e.que)) : ESCENES;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'video-'));
  const mut = path.join(tmp, 'mut.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', `${FPS}`, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', mut], { stdio: ['pipe', 'inherit', 'inherit'] });
  const acabat = new Promise((be, mal) => ff.on('close', (c) => (c ? mal(new Error(`ffmpeg: ${c}`)) : be())));
  const page = await navegador.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}assets/fonts/OFL.txt`);
  const sons = [];
  let t0 = 0;
  for (const e of escenes) {
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS()}</style>${escenari(e, idioma, FIGURA, colles)}`);
    await encaixa(page);
    for (const [nom, t, o = {}] of e.so) sons.push([nom, t0 + t, { v: 1, ...o }, 0]);
    const c = e.de ? cap(e.de) : null;
    let j = null;
    if (c) {
      j = await obre({ consulta: c.consulta, idioma, dpr: 2.25, h: 720, net: c.net, so: true });
      if (c.net) {
        await j.pilot();
        await j.senseConsells();
        await j.fins(e.abans);
      } else {
        await c.fes(j);
        await j.page.clock.install();
      }
      const { zoom = c.net ? 1.2 : 1, mira = c.mira } = e;
      await page.evaluate(({ zoom, mira, dalt }) => {
        const m = document.querySelector('.mobil');
        const i = m.querySelector('img');
        const w = m.clientWidth * zoom;
        const h = w * 2;
        i.style.width = `${w}px`;
        i.style.left = `${Math.min(0, Math.max(m.clientWidth - w, m.clientWidth / 2 - mira.x * w))}px`;
        i.style.top = `${Math.min(0, Math.max(m.clientHeight - h, m.clientHeight / 2 - mira.y * h)) + dalt}px`;
      }, { zoom, mira, dalt: c.net ? 0 : 56 }); // una pantalla amb títol comença a sota de la vora de dalt
      await j.R(() => (window.SO.length = 0));
    }
    const n = Math.round(e.dura * FPS);
    for (let i = 0; i < n; i++) {
      let foto = null;
      if (j) {
        if (c.net) await j.R((i) => {
          window.FOTO = i;
          window.rebot.steps(2);
        }, i);
        else {
          if (e.tria && i === Math.round(e.tria * FPS)) await j.R(() => document.querySelector('.vel.on .carta.eix').click());
          await j.page.clock.runFor(1000 / FPS);
          await j.R(() => document.querySelector('.vel.on') || window.rebot.steps(2)); // un cop triada, la partida continua
        }
        foto = `data:image/jpeg;base64,${(await j.page.screenshot({ type: 'jpeg', quality: 90 })).toString('base64')}`;
      }
      await page.evaluate(posa, { e: { que: e.que, dura: e.dura }, t: i / FPS, foto });
      const f = await page.screenshot({ type: 'jpeg', quality: 93 });
      if (!ff.stdin.write(f)) await new Promise((be) => ff.stdin.once('drain', be));
    }
    if (j) {
      for (const [que, i, nom, o, gap] of await j.R(() => window.SO)) if (que === 'play') sons.push([nom, t0 + i / FPS, o || {}, gap]);
      await j.tanca();
    }
    t0 += e.dura;
    console.log(idioma, e.de || e.que);
  }
  ff.stdin.end();
  await acabat;
  await page.close();
  sons.sort((a, b) => a[1] - b[1]);
  const pcm = path.join(tmp, 'so.pcm');
  await banda(navegador, sons, pcm);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mut, '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', pcm, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', fitxer], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true });
  if (r.status) throw new Error('ffmpeg, en ajuntar-hi el so');
};
