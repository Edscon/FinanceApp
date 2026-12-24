// Les sales de cada zona: terra propi, llums de paret i objectes amb la llum de la sala.
//   node tools/play.cjs tools/guions/zones.cjs "captura=212-sala-panta&zona=2&pas=3&seed=8" 360 760 2
//   node tools/play.cjs tools/guions/zones.cjs "captura=213-sala-brasa&zona=3&pas=3&seed=8" 360 760 2
//   node tools/play.cjs tools/guions/zones.cjs "captura=214-sala-taller&calabos=torre&zona=1&pas=2&seed=4" 360 760 2
//   node tools/play.cjs tools/guions/zones.cjs "captura=215-sala-maquinaria&calabos=torre&zona=2&pas=3&seed=4" 360 760 2
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

module.exports = async (page, shot) => {
  const what = new URL(page.url()).searchParams.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const rb = window.rebot;
    rb.manual(true);
    rb.steps(150, null, true);
    rb.aim(null);
    rb.steps(20);
    return { lamps: rb.v.lamps, doors: rb.g.s.doors.map((d) => d.x), phase: rb.g.s.phase };
  });
  must(r.phase === 'aim', `la sala no està a punt: ${r.phase}`);
  // Amb tres portes no queda paret per als llums de dalt: només hi ha els dels costats
  must(r.lamps.length >= (r.doors.length > 2 ? 2 : 3), `falten llums de paret: ${r.lamps.length}`);
  for (const l of r.lamps) must(l.side || r.doors.every((x) => Math.abs(x - l.x) > 16), 'un llum tapa una porta');
  await page.waitForTimeout(250);
  await shot(`${what}.jpg`);
};
