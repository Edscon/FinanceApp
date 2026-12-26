// qualitat.js — quant es dibuixa: la resolució i els detalls, segons el que el mòbil pot moure.
// A «Automàtica» s'hi dibuixa tot i, si el mòbil fa tard, s'abaixa un esglaó cada vegada. L'esglaó on s'arriba es desa: el pròxim cop ja s'hi
// comença, i no s'ha de tornar a notar. Si s'arriba a l'últim i va igual de lent, la culpa no és del dibuix (molts mòbils, per estalviar
// bateria, no passen de 30 fotogrames per segon): es torna on s'era i no es toca més. `Q` el llegeixen render.js, fx.js, pinzell.js i el dibuix
// de L'Eixam.

export const QUALITATS = [['auto', 'Automàtica'], ['alta', 'Alta'], ['mitjana', 'Mitjana'], ['baixa', 'Lleugera']];
// De més a menys: [cap: píxels de dibuix per cada píxel de la pantalla, com a molt; menys: 0 tots els detalls, 1 menys, 2 els justos]
export const ESGLAONS = [[3, 0], [2, 0], [2, 1], [1.5, 1], [1.5, 2], [1, 2]];
const FIX = { alta: 0, mitjana: 2, baixa: 4 };
const TARD = 0.022; // segons per fotograma: per sobre d'això (menys de 45 per segon) es nota
const MOSTRA = 90; // fotogrames que es miren cada vegada
const GUANY = 0.88; // abaixar-ho fins a baix ha servit si cada fotograma dura menys d'aquesta part del que durava

// prou: ja s'ha vist que abaixar-la no hi fa res
export const Q = { cap: 3, menys: 0, esglao: 0, auto: true, prou: false };
let abans = null; // l'esglaó i la durada de quan es va començar a abaixar
// El que es mira per saber si fa tard: fotogrames, segons que han durat i segons que encara s'espera (just després d'un canvi, res no compta)
const mira = { n: 0, suma: 0, espera: 3 };

function posa(e) {
  Q.esglao = e;
  [Q.cap, Q.menys] = ESGLAONS[e];
  Object.assign(mira, { n: 0, suma: 0, espera: 3 });
}

// L'esglaó on es comença sense saber res del mòbil: amb poca memòria, a mig camí
export const primer = (memoria) => (memoria && memoria <= 3 ? FIX.mitjana : 0);

// Des dels ajustos i en arrencar. `desat`: { v, e, prou }, l'esglaó on s'havia arribat i en quina versió del joc. Torna si ha canviat res.
export function tria(quina, desat, versio, memoria = 0) {
  const era = Q.esglao;
  const val = !!desat && desat.v === versio && !!ESGLAONS[desat.e];
  Q.auto = !(quina in FIX);
  Q.prou = Q.auto && val && !!desat.prou;
  abans = null;
  posa(!Q.auto ? FIX[quina] : val ? desat.e : primer(memoria));
  return Q.esglao !== era;
}

// Un fotograma ha durat `dt` segons en una pantalla de `dpr`. Torna true si ha canviat l'esglaó.
export function fotograma(dt, dpr) {
  const baix = Q.esglao >= ESGLAONS.length - 1;
  if (!Q.auto || Q.prou || dt > 0.25 || (baix && !abans)) return false;
  if (mira.espera > 0) {
    mira.espera -= dt;
    return false;
  }
  mira.n++;
  mira.suma += dt;
  if (mira.n < MOSTRA) return false;
  const mitjana = mira.suma / mira.n;
  mira.n = mira.suma = 0;
  if (baix) {
    // El primer que es mesura a baix de tot diu si ha servit d'alguna cosa
    const { e, dura } = abans;
    abans = null;
    if (mitjana <= TARD || mitjana < dura * GUANY) return false;
    Q.prou = true;
    posa(e);
    return true;
  }
  if (mitjana <= TARD) return false;
  if (!abans) abans = { e: Q.esglao, dura: mitjana };
  // El primer que canviï alguna cosa: en una pantalla de 2, passar de 3 a 2 no en canvia cap
  let e = Q.esglao + 1;
  while (e < ESGLAONS.length - 1 && Math.min(dpr, ESGLAONS[e][0]) === Math.min(dpr, Q.cap) && ESGLAONS[e][1] === Q.menys) e++;
  posa(e);
  return true;
}

// Quantes en surten, d'una cosa que és només de guarniment (espurnes, pols, estelles)
const PART = [1, 0.55, 0.3];
export const menys = (n) => (Q.menys && n > 0 ? Math.max(1, Math.round(n * PART[Q.menys])) : n);
