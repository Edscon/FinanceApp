// comu.cjs — el que comparteixen uns quants recorreguts. No és cap guió: no s'executa sol.

// Els rebots no surten a l'inici: s'hi entra des del botó del costat de «Juga». Obre el plafó i, si cal, tria el mapa i la dificultat (0–3)
const modes = async (page, id = null, nivell = null) => {
  if (!(await page.locator('.rotlle.mapes').count())) await page.click('.rombe[data-va=modes]');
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

// «Juga»: la primera partida de totes comença tot seguit; després s'obre la tria de mapa, i s'entra al que es digui (o al que hi ha triat) amb la
// dificultat que es digui (0–3)
const juga = async (page, id = null, grau = null) => {
  await page.click('.boto.baixa');
  await page.waitForFunction(() => window.rebot.g.mode === 'eixam' || document.querySelector('.finestra.tria, .espera'), null, { timeout: 8000 });
  if (!(await page.locator('.finestra.tria').count())) return;
  await page.waitForTimeout(350);
  const carta = page.locator(`.carta-mapa${id ? `[data-id=${id}]` : '.triat'}`);
  await carta.scrollIntoViewIfNeeded();
  if (grau != null) {
    await carta.locator(`.grau-mapa[data-grau="${grau}"]`).click();
    await page.waitForTimeout(300);
  }
  await carta.locator('.entra-mapa').click();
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

module.exports = { modes, rebots, juga, aInici, confirma, analisi, surtAnalisi };
