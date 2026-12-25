// El premi d'un combat, per als guions de prova: espera el plafó de triar relíquia, n'agafa una i deixa que el joc continuï.
// Retorna el títol del plafó. Ús dins d'un guió: const premi = require('../premi.cjs'); … await premi(page);
module.exports = async (page, n = 0) => {
  await page.evaluate(() => window.rebot.steps(120, () => window.rebot.UI.isOpen()));
  const cards = page.locator('.vel.on .carta');
  await cards.first().waitFor({ timeout: 6000 });
  await page.waitForTimeout(700); // mentre entren, les targetes no es poden tocar
  const title = await page.locator('.vel.on .titol').first().textContent();
  await cards.nth(n).click();
  await page.waitForTimeout(600);
  await page.evaluate(() => window.rebot.steps(60));
  return title;
};
