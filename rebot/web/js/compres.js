// compres.js — les compres amb diners de debò. De moment estan apagades: es veu tot el que s'hi podrà comprar, i no es cobra res.
// Quan el joc surti a la venda, `ACTIVES` serà cert i `cobra` cridarà la botiga de l'aplicació d'Android. El que dona cada producte, a botiga.js; el que obren els passis, a missions.js i a temporada.js; els lots del Corb i la guardiola, a corb.js.
export const ACTIVES = false;

// Els productes: el preu, en euros, i de quina mena és. El preu que val és el de la botiga d'Android; aquests són els que s'ensenyen mentrestant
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
  lot0: { eur: 3.19 },
  lot1: { eur: 4.99 },
  lot2: { eur: 7.49 },
  lot3: { eur: 19.99 },
  passi1: { eur: 5.49 },
  passi2: { eur: 12.99 },
  temp1: { eur: 8.49 },
  temp2: { eur: 19.99 },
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

let prova = false;
export const enProva = (si) => (prova = !!si); // per a les proves: fa veure que tot es paga
export const espotpagar = () => ACTIVES || prova;

// Demana de cobrar un producte. Compleix amb cert només si s'ha pagat, i llavors es dona el que hi ha
export function cobra(id) {
  if (prova) return Promise.resolve(true);
  const app = ACTIVES && PRODUCTES[id] && window.RebotApp;
  if (!app || !app.compra) return Promise.resolve(false);
  return new Promise((fet) => {
    window.rebotCompra = (pagat) => {
      window.rebotCompra = null;
      fet(!!pagat);
    };
    app.compra(id);
  });
}
