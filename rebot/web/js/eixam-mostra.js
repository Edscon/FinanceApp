// eixam-mostra.js — L'Eixam: les mostres. En una finestreta, el teu heroi fa anar un artefacte de debò, i així es veu què fa abans de triar-lo.
// El combat és el de sempre (eixam.js) i el dibuix, també (eixam-dibuix.js). Aquí hi ha el que canvia: com es mou l'heroi, quants enemics li venen i
// d'on, i quant de camp es veu. Qui les fa córrer és eixam-joc.js.
import * as X from './eixam.js';
import { ARTEFACTES, NITS, REACCIONS } from './eixam-dades.js';

const TAU = Math.PI * 2;
// ample: les unitats del camp que es veuen de banda a banda. gent: quants enemics hi ha alhora. a: com vénen, «volta» (de tot arreu) o «colla» (junts,
// d'un sol costat). toquen: poden tocar l'heroi, pels que responen quan els toquen. quiet: segons que l'heroi està aturat cada cop, i camina, caminant.
// tomba: a quants cops cau un enemic (vegeu COPS_MOSTRA)
const DE_SERIE = { ample: 104, gent: 5, a: 'volta', camina: 1.3, quiet: 1.7 };
const GUIONS = {
  orbes: { gent: 6, tomba: 1 },
  espurna: { a: 'colla' },
  baldufa: { a: 'colla' },
  polvora: { camina: 2.2, quiet: 0.8 },
  tro: { gent: 7, ample: 132, tomba: 2 },
  martell: { a: 'colla' },
  escut: { toquen: true, camina: 0.6, quiet: 3, tomba: 1 },
  tall: { gent: 6, ample: 122 },
  oli: { camina: 2.6, quiet: 0.6 },
  fona: { ample: 122 },
  cometa: { a: 'colla' },
  ganivet: { ample: 118 },
  oliba: { ample: 118, tomba: 1 },
  encenser: { gent: 6 },
  carambell: { ample: 118 },
  destral: { ample: 126 },
  gola: { ample: 132, gent: 6 },
  ballesta: { ample: 122, camina: 0.6, quiet: 4 },
  pou: { ample: 132, gent: 8, camina: 0.6, quiet: 3 },
  ninot: { ample: 132, gent: 7, camina: 1.6, quiet: 2, tomba: 1 },
  rellotge: { gent: 7, ample: 122 },
  volca: { gent: 8, ample: 122, camina: 0.6, quiet: 4.6, tomba: 1 },
  puny: { gent: 7, ample: 122 },
  cuirassa: { toquen: true, gent: 6, ample: 118, camina: 0.6, quiet: 3 },
  batec: { gent: 7, ample: 122 },
  fil: { gent: 7, ample: 132 },
  vendaval: { gent: 7, ample: 132 },
  pluja: { gent: 7, ample: 132 },
  constellacio: { gent: 6, ample: 122 },
  perpetu: { gent: 6, ample: 122 },
  reina: { gent: 6, ample: 122 },
  hivern: { gent: 7, ample: 122 },
  processo: { gent: 7, ample: 128 },
  tresor: { gent: 6, ample: 122, camina: 2.6, quiet: 0.6, tomba: 1 },
  ombra: { gent: 6, ample: 122 },
  cacera: { gent: 6, ample: 122 },
  carnisser: { gent: 6, ample: 122 },
};
// Les ultis es miren de més lluny i amb una colla al voltant; cada quant es torna a llançar, en segons
const ULTI = { ample: 206, gent: 13, a: 'volta', camina: 0.9, quiet: 2.2, cada: 2.1 };
const ULTIS = {
  mitjanit: { cada: 1.4 },
  estels: { gent: 15 },
  corbs: { cada: 1.2 },
  arrel: { ample: 230, gent: 15 },
  mans: { gent: 15 },
  passes: { camina: 3.2, quiet: 0.2, cada: 1.4 },
};
const guioDe = (ids) => {
  const L = ids.map((id) => ({ ...DE_SERIE, ...(GUIONS[id] || {}) }));
  if (L.length === 1) return L[0];
  // Dos artefactes fosos: que hi càpiguen tots dos
  return { ...L[0], ample: Math.max(...L.map((g) => g.ample)), gent: Math.max(...L.map((g) => g.gent)), toquen: L.some((g) => g.toquen) };
};

// Per ensenyar una reacció calen dos atacs, un de cada mena: aquests són els que la fan passar més sovint
const DE_MENA = { foc: 'oli', glac: 'cometa', llamp: 'espurna', veri: 'rusc', tall: 'ganivet', cop: 'martell', esperit: 'fantasma' };
export const perReaccio = (id) => ({ ids: REACCIONS[id].de.map((m) => DE_MENA[m]), lvl: 3, own: false });

// Els talismans no ataquen: no tenen mostra
export const enTe = (ids) => ids.some((id) => !ARTEFACTES[id] || !ARTEFACTES[id].tal);

// nit, hero i power: els de la partida. a: el que ja se'n porta (si se'n porta); o: la targeta; o bé ulti: { id, lvl }. alt: quantes vegades és més alta que
// ampla la finestreta
export function crea({ nit, hero, power, seed, alt = 1.3, a = null, o = null, ulti = null }) {
  const g = ulti ? { ...ULTI, ...(ULTIS[ulti.id] || {}) } : guioDe(a ? a.ids : [o.id]);
  const w = (g.ample / 2) * Math.max(1, 0.78 / alt); // en una d'ampla mana l'alçada: que hi càpiga igualment tot l'atac
  const s = X.creaMostra({ nit, hero, power, seed, a, o, toquen: !!g.toquen, tomba: g.tomba, view: [w, w * alt] });
  const M = { s, g, w, h: w * alt, t: 0, an: hashA(seed), falten: 0, colla: 0, ulti: ulti ? 0.5 : 0 };
  if (ulti) X.donaUlti(s, ulti.id, ulti.lvl);
  // Per començar ja n'hi ha a la vora: la primera estona és la que més es mira
  for (let i = 0; i < g.gent; i++) entra(M, 0.5 + 0.5 * ((i * 0.37) % 1));
  return M;
}
const hashA = (n) => ((Math.sin((n || 1) * 91.7) * 43758.5453) % 1) * TAU;

// Fa entrar un enemic per la vora de la finestreta. k: a quina part del camí ja és (1, a la vora; 0, sobre l'heroi)
function entra(M, k = 1) {
  const { s, g } = M;
  const h = s.hero;
  if (g.a === 'colla') {
    if (M.colla-- <= 0) (M.colla = 3), (M.an += TAU * 0.382);
  } else M.an += TAU * 0.382; // la raó d'or: repartits, sense semblar-ho
  const an = M.an + (s.rnd() - 0.5) * 0.7;
  const x = Math.cos(an) * (M.w + 9) * k;
  const y = Math.sin(an) * (M.h + 7) * k + 4;
  // Una ulti treu una part de la vida de cadascú: amb la vida de debò, cauen quan toca i els números són els de sempre
  X.entraMostra(s, NITS[s.nit].primers, h.x + x, h.y + y, ...(g.cada ? [52] : []));
}

// Un pas: l'heroi va i ve, i s'atura perquè el molinet surti; els que falten van entrant
export function pas(M, dt) {
  const { s, g } = M;
  M.t += dt;
  const T = g.camina + g.quiet;
  const n = Math.floor(M.t / T);
  const camina = M.t - n * T < g.camina;
  // Cap a un costat i cap a l'altre, i sempre una mica torçat: que no sembli un rellotge
  const an = (n & 1 ? Math.PI : 0) + [0.35, -0.3, -0.55, 0.5][n & 3];
  // La ulti surt de seguida i, quan s'acaba, al cap d'una estona hi torna
  const llanca = M.ulti > 0 && !s.ulti.ara && (M.ulti -= dt) <= 0;
  if (llanca) M.ulti = g.cada;
  X.pasMostra(s, { x: camina ? Math.cos(an) * 0.5 : 0, y: camina ? Math.sin(an) * 0.5 : 0, ulti: llanca }, dt);
  const h = s.hero;
  for (const e of s.foes) {
    // Els que s'han quedat enrere tornen a entrar per davant
    if (Math.abs(e.x - h.x) > M.w + 30 || Math.abs(e.y - h.y) > M.h + 30) e.dead = e.left = true;
  }
  if (s.foes.length < g.gent) {
    if ((M.falten -= dt) <= 0) {
      entra(M);
      M.falten = g.cada ? 0.12 : 0.22;
    }
  }
}
