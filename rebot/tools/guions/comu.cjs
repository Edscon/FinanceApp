// comu.cjs — el que comparteixen uns quants recorreguts. No és cap guió: no s'executa sol.

// Els rebots no surten a l'inici: s'hi entra des de «Modes». Obre el plafó i, si cal, tria el mapa i la dificultat (0–3)
const modes = async (page, id = null, nivell = null) => {
  if (!(await page.locator('.rotlle.mapes').count())) await page.click('.ala.modes');
  await page.waitForSelector('.rotlle.mapes', { timeout: 5000 });
  await page.waitForTimeout(300);
  if (id && !(await page.locator(`.carta.mapa.triat[data-id=${id}]`).count())) {
    await page.click(`.carta.mapa[data-id=${id}]`);
    await page.waitForTimeout(250);
  }
  if (nivell != null) {
    await page.click(`.carta.mapa.triat [data-nivell="${nivell}"]`);
    await page.waitForTimeout(250);
  }
};
// I hi entra
const rebots = async (page, id, nivell) => {
  await modes(page, id, nivell);
  await page.click('.carta.mapa.triat .entra');
};

// Del final d'una partida a l'inici: el botó i, si s'hi ha guanyat res, la pantalla «Objectes aconseguits», que es confirma. Retorna què hi sortia
const aInici = async (page) => {
  await page.click('.vel.on .inici');
  await page.waitForFunction(() => window.rebot.g.mode === 'camp' && document.querySelector('.camp.on'), null, { timeout: 8000 });
  await page.waitForTimeout(500);
  return confirma(page);
};
// Tanca «Objectes aconseguits», si hi és. Retorna una línia per cosa: «de-granats 14»
const confirma = async (page) => {
  if (!(await page.locator('.vel.on .aconseguits').count())) return [];
  const L = await page.$$eval('.vel.on .cosa', (els) => els.map((e) => `${e.classList[1]} ${e.innerText.trim()}`));
  await page.click('.vel.on .aconseguits .boto');
  await page.waitForTimeout(350);
  return L;
};
// Del final de la partida a «Anàlisi del combat», i enrere
const analisi = async (page) => {
  await page.click('.vel.on .boto.analisi');
  await page.waitForSelector('.vel.on .cos.analisi', { timeout: 4000 });
  await page.waitForTimeout(350);
};
const surtAnalisi = async (page) => {
  await page.click('.vel.on .cos.analisi .peu-fix .boto');
  await page.waitForSelector('.vel.on .final', { timeout: 4000 });
  await page.waitForTimeout(250);
};

module.exports = { modes, rebots, aInici, confirma, analisi, surtAnalisi };
