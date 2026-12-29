// passis.js — com funciona un passi: uns quants nivells, cada un amb un premi de franc i dos més de pagament. El fan servir el del mes (missions.js) i el
// de la temporada (temporada.js). També, com avancen les missions i com es compten els dies. Només regles (sense DOM).

// ---------- Els dies, les setmanes i els mesos ----------

// Els dies es compten des de l'1 de gener de 1970, que era dijous: les setmanes comencen en dilluns
export const setmanaDe = (dia) => Math.floor((dia + 3) / 7);
const dataDe = (dia) => new Date(dia * 86400000);
export const mesDe = (dia) => dataDe(dia).getUTCFullYear() * 12 + dataDe(dia).getUTCMonth();
export const primerDia = (mes) => Math.round(Date.UTC(Math.floor(mes / 12), mes % 12, 1) / 86400000); // el dia 1 d'un mes

// ---------- Les missions ----------

// que: el que compta; n: quant se'n demana; p: els punts que dona; max: es queda amb el millor en lloc de sumar
// Suma avenços a les missions d'un grup, { ids, n }. taula: les missions, pel seu nom
export function avanca(G, taula, add) {
  for (const id of G.ids) {
    const { que, n, max } = taula[id];
    const got = add[que] || 0;
    if (got > 0) G.n[id] = Math.min(n, max ? Math.max(G.n[id] || 0, got) : (G.n[id] || 0) + got);
  }
}

// ---------- El passi ----------

export const buit = () => ({ p: 0, fets: [[], [], []], pagats: [] });

// lloc(save): on es desa. p: els punts que es tenen; fets: els nivells ja recollits de cada columna; pagats: les columnes de pagament que es tenen
// columnes(save): les que hi ha ara, { id, name, premis }, amb la de franc primer. per: els punts de cada nivell. dona i suma: com es dona un premi i com s'ajunten
export function fesPassi({ lloc, columnes, per, dona, suma }) {
  const de = (save, id) => columnes(save).findIndex((c) => c.id === id);
  const llarg = (save) => columnes(save)[0].premis.length;
  const nivell = (save) => Math.min(llarg(save), Math.floor(lloc(save).p / per));
  const obert = (save, col) => !col || lloc(save).pagats.includes(col);
  const pot = (save, col, i) => obert(save, col) && i < nivell(save) && !lloc(save).fets[col].includes(i);
  function cobra(save, col, i) {
    const C = columnes(save)[col];
    if (!C || !C.premis[i] || !pot(save, col, i)) return null;
    lloc(save).fets[col].push(i);
    return dona(save, C.premis[i]);
  }
  const potPagar = (save, id) => de(save, id) > 0 && !lloc(save).pagats.includes(de(save, id));
  return {
    nivell,
    obert,
    pot, // si es pot recollir el premi d'una columna a un nivell, comptant des de 0
    cobra,
    guanya: (save, n) => (lloc(save).p = Math.min(per * llarg(save), lloc(save).p + n)),
    cobraTot: (save) => suma(...columnes(save).flatMap((c, col) => c.premis.map((_, i) => cobra(save, col, i)))),
    pendents: (save) => columnes(save).reduce((s, c, col) => s + c.premis.filter((_, i) => pot(save, col, i)).length, 0),
    potPagar,
    // Obre una columna de pagament, ja pagada (vegeu compres.js), fins que s'acabi el passi
    pagat(save, id) {
      if (!potPagar(save, id)) return false;
      lloc(save).pagats.push(de(save, id));
      return true;
    },
  };
}

// Repara un passi desat, que té aquests nivells
const bons = (L, bo) => (Array.isArray(L) ? [...new Set(L.filter(bo))] : []);
export const nomesBons = bons;
export const normalitzaPassi = (p, num, nivells, per) => ({
  p: Math.min(per * nivells, num(p.p)),
  fets: [0, 1, 2].map((c) => bons(p.fets && p.fets[c], (i) => Number.isInteger(i) && i >= 0 && i < nivells)),
  pagats: bons(p.pagats, (c) => c === 1 || c === 2),
});
