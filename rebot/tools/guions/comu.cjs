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

module.exports = { modes, rebots };
