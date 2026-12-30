// productes.js — el que es ven amb diners de debò, i a quin preu. El que dona cada producte, a botiga.js, corb.js, missions.js i temporada.js.

// eur: el preu base. Google Play en fa el de cada país, amb la seva moneda i els seus impostos, i és el que s'ensenya i es cobra. El preu en euros només
// es veu on no es pot comprar (el navegador i l'APK de prova). passi: fins quan dura, si és un passi
export const PRODUCTES = {
  safirs1: { eur: 1.09 },
  safirs2: { eur: 5.49 },
  safirs3: { eur: 10.99 },
  safirs4: { eur: 20.99 },
  safirs5: { eur: 54.99 },
  safirs6: { eur: 104.99 },
  espelmes1: { eur: 2.19 },
  espelmes2: { eur: 5.49 },
  espelmes3: { eur: 10.99 },
  pack1: { eur: 19.99 },
  pack2: { eur: 19.99 },
  pack3: { eur: 7.49 },
  pack4: { eur: 4.99 },
  passi1: { eur: 5.49, passi: 'mes' },
  passi2: { eur: 12.99, passi: 'mes' },
  temp1: { eur: 8.49, passi: 'temporada' },
  temp2: { eur: 19.99, passi: 'temporada' },
  corb_dia1: { eur: 1.09 },
  corb_dia2: { eur: 3.19 },
  corb_dia3: { eur: 5.49 },
  corb_set1: { eur: 7.49 },
  corb_set2: { eur: 12.99 },
  corb_set3: { eur: 19.99 },
  corb_mes1: { eur: 10.99 },
  corb_mes2: { eur: 32.99 },
  corb_mes3: { eur: 54.99 },
  guardiola: { eur: 5.49 },
};
export const PRODUCTE_IDS = Object.keys(PRODUCTES);

// Els preus de Google Play, amb la moneda i els impostos del país: { id: { t: '$1.09', m: milionèsimes, c: 'USD' } }
let preus = {};
export const posaPreus = (P) => (preus = P);
export const preuDe = (id) => preus[id] || null;

// Repara la part del desat que és de les compres (save.rebuts, vegeu compres.js)
export function normalitza(s, raw) {
  s.rebuts = (Array.isArray(raw.rebuts) ? raw.rebuts : []).filter((x) => typeof x === 'string' && x).slice(-40);
}
