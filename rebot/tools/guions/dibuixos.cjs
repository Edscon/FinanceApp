// Cap dibuix en blanc encara que la connexió falli: cada full d'art falla les primeres vegades que es demana i, tot i així, cada pantalla ha
// d'acabar pintada sencera sense haver-ne de sortir. `falles`, quantes vegades falla cada full; `com=429`, el servidor diu «massa peticions».
//   node tools/play.cjs tools/guions/dibuixos.cjs "captura=botiga&dia=20000&nits=3&falles=5&granats=900&safirs=900&herois=tots" 360 760 1
//   node tools/play.cjs tools/guions/dibuixos.cjs "captura=inici&dia=20000&nits=3&falles=5&com=429&granats=900&safirs=900&herois=tots" 360 760 1
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const vist = {};
exports = module.exports = async (page, shot) => {
  const what = new URL(page.url()).searchParams.get('captura');
  const blancs = () => page.evaluate(() => {
    const L = [];
    const ple = (c) => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 8) return true;
      return false;
    };
    const aLaVista = (e) => { const r = e.getBoundingClientRect(); return e.offsetParent && r.width && r.bottom > 0 && r.top < innerHeight; };
    for (const c of document.querySelectorAll('canvas')) if (c.width && aLaVista(c) && !ple(c)) L.push(`${c.className || 'canvas'} dins ${c.parentElement.className}`);
    for (const i of document.querySelectorAll('img')) if (aLaVista(i) && !(i.complete && i.naturalWidth)) L.push(i.getAttribute('src'));
    return L;
  });
  await page.waitForFunction(() => document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 40000 });
  const casa = '.pestanya[data-va=jugar]';
  const PASSOS = {
    botiga: [['avui', ['.pestanya[data-va=botiga]']], ['cofres', ['.apartats [data-sub=cofres]']], ['gerres', ['.apartats [data-sub=gerres]']], ['monedes', ['.apartats [data-sub=monedes]']], ['triar', [casa, '.canvia']]],
    inici: [['inici', []], ['equip', ['.pestanya[data-va=equip]']], ['millores', ['.pestanya[data-va=millores]']], ['missions', ['.pestanya[data-va=missions]']], ['ranquing', [casa, '.rombe[data-va=rang]']], ['assistencia', [casa, '.rombe[data-va=assistencia]']]],
  };
  for (const [nom, clics] of PASSOS[what]) {
    for (const c of clics) {
      await page.click(c, { timeout: 8000 });
      await page.waitForTimeout(350);
    }
    let L = ['?'];
    for (let t = 0; t < 70 && L.length; t++) {
      await page.waitForTimeout(300);
      L = await blancs();
    }
    must(!L.length, `${nom}: ${L.length} dibuixos en blanc: ${L.slice(0, 4).join(', ')}`);
    await shot(`dibuixos-${nom}.jpg`);
  }
  must(Object.values(vist).filter((n) => n > 1).length > 4, `cap full no ha fallat: ${JSON.stringify(vist)}`);
};
exports.tolera = /ERR_FAILED|Failed to load resource/;
exports.abans = async (page, q) => {
  const falles = +(q.get('falles') || 2);
  await page.route('**/assets/art/*.webp*', (r) => {
    const f = r.request().url().split('/').pop().split('?')[0];
    vist[f] = (vist[f] || 0) + 1;
    if (vist[f] > falles) return r.continue();
    return q.get('com') === '429' ? r.fulfill({ status: 429, body: '' }) : r.abort();
  });
};
