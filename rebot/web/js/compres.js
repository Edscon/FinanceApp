// compres.js — les compres amb diners de debò, amb Google Play (vegeu aplicacio.js). A la versió que no en té, es veu tot el que s'hi podria comprar i no es
// cobra res. Es cobra i es lliura sempre pel mateix ordre: es paga, es dona, es desa i només llavors es diu a Google que està lliurat. Si el joc es tanca pel
// mig, el que s'havia pagat surt a `pendents` el pròxim cop que s'obre, i es dona llavors: no es perd mai res.
import { demana, pot } from './aplicacio.js';
import { PRODUCTES, PRODUCTE_IDS, posaPreus } from './productes.js';
import * as LL from './lliuraments.js';

export { PRODUCTES } from './productes.js';

let prova = false;
export const enProva = (si) => (prova = !!si); // per a les proves: fa veure que tot es paga
export const reals = () => pot('compres');
export const actives = () => prova || reals();

// save: la partida; desa(): la guarda a l'instant; dia(): el d'avui (vegeu serveis.js)
let joc = null;
const donats = new Set(); // i els d'ara mateix: la llista de Google pot arribar tard i portar-ne un que ja s'ha donat i tancat
export const engega = (x) => (joc = x);

export async function demanaPreus() {
  const r = pot('compres') ? await demana('preus', { ids: PRODUCTE_IDS }) : null;
  if (!r || !r.preus) return false;
  posaPreus(r.preus);
  return true;
}

// Demana de cobrar un producte. Compleix amb { got } si s'ha pagat (el que s'ha donat, com a lliuraments.js), o amb { que }: 'apagat' (en aquesta versió no
// se'n fan), 'cancelat', 'pendent' (es pagarà més tard, i es donarà quan arribi) o 'error'
export async function compra(id) {
  if (!actives()) return { que: 'apagat' };
  if (prova) return { got: LL.dona(joc.save, id, joc.dia()) };
  const r = await demana('compra', { id }, 0);
  if (!r || r.estat !== 'pagat') return { que: (r && r.estat) || 'error' };
  return { got: lliura({ id, rebut: r.rebut }) };
}

// Dona una compra pagada, la desa i ho diu a Google. Retorna el que s'ha donat, o null si ja es tenia.
// save.rebuts: els que ja s'han donat i Google encara no sap que estan lliurats, que si no a la pròxima es donarien dos cops. Els passis no en necessiten:
// o el d'ara ja es té, o no
function lliura({ id, rebut }) {
  const { save, desa, dia } = joc;
  const passi = !!PRODUCTES[id].passi;
  let got = null;
  if (passi || !(donats.has(rebut) || save.rebuts.includes(rebut))) {
    got = LL.dona(save, id, dia());
    if (!passi) save.rebuts.push(rebut);
    donats.add(rebut);
    desa();
  }
  // Un passi no es consumeix mentre dura: si es canvia de mòbil, es torna a trobar
  demana(passi ? 'guarda' : 'consumeix', { rebut }).then((r) => {
    if (passi || !r || !r.be) return;
    save.rebuts = save.rebuts.filter((x) => x !== rebut);
    desa();
  });
  return got;
}

// El que s'ha pagat i encara no s'ha donat: una compra que va quedar a mitges, una que s'ha pagat més tard o, en un mòbil nou, un passi que encara dura.
// Compleix amb [{ id, got }], o amb null si no s'ha pogut saber
export async function pendents() {
  if (!pot('compres')) return [];
  const r = await demana('pendents');
  if (!r) return null;
  const fets = [];
  for (const x of r.L || []) {
    if (!PRODUCTES[x.id]) continue;
    if (PRODUCTES[x.id].passi && x.guardat && !LL.dura(x.id, x.quan, joc.dia())) {
      demana('consumeix', { rebut: x.rebut }); // el passi d'un altre mes: ja se'n pot tornar a comprar un
      continue;
    }
    const got = lliura(x);
    if (got) fets.push({ id: x.id, got });
  }
  return fets;
}
