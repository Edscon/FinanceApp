// eixam-arena.js — L'Arena: un clos rodó de sorra i vuit reixes. No s'hi guanya: s'hi aguanta. Cada família d'enemics obre una estona, una darrere
// l'altra, i després surten barrejades; cada cop són més, més durs i peguen més fort, sense sostre. Els cofres cauen del cel, i cap mort no torna.
import { SORRA, NITS, PRIMER, MITJOS, corba } from './eixam-dades.js';
import { hash } from './eixam-camp.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// reixes: els angles per on s'entra. ordre: les famílies, començant sempre pel Cementiri. fam: la tongada que toca ara. cofre i gerra: segons que falten per
// a la següent. fort i nf: el mateix per als enemics forts, i quants n'han vingut.
// mig, ferm i pas: cada mig minut, com de ferms i de ràpids són tots
export function nova(seed) {
  const L = [...MITJOS];
  const ordre = [PRIMER];
  for (let i = 0; L.length; i++) ordre.push(L.splice(Math.floor(hash(seed, 831, i) * L.length), 1)[0]);
  const gir = hash(seed, 832, 0) * (TAU / SORRA.reixes);
  return {
    reixes: Array.from({ length: SORRA.reixes }, (_, i) => (gir + (i * TAU) / SORRA.reixes) % TAU), ordre, fam: 0, cofre: SORRA.cofre[0], gerra: SORRA.gerra[0], nc: 0, ng: 0,
    fort: SORRA.forts.primer, nf: 0, mig: 0, ferm: 1, pas: 1,
  };
}

export const minuts = (s) => s.tm / 60;
// Les famílies que surten ara: una, mentre n'hi ha per estrenar; després, de dues en dues i, al final, de tres en tres
export function families(s, k = Math.floor(s.tm / SORRA.tongada)) {
  const { ordre } = s.sorra;
  if (k < ordre.length) return [ordre[k]];
  const n = k < ordre.length * 2 ? 2 : 3;
  return Array.from({ length: n }, (_, i) => ordre[(k + i * 2 + Math.floor(k / ordre.length)) % ordre.length]);
}
export const familia = (s) => families(s)[0];
// Els que en surten: de cada família, com més endavant, els que costen més
const MESCLES = new Map();
export function mescla(s) {
  const k = Math.floor(s.tm / SORRA.tongada);
  const mig = (s.tm % SORRA.tongada) / SORRA.tongada > 0.5 ? 1 : 0;
  const L = families(s);
  const etapa = Math.min(5, k + mig + (k > 0 ? 1 : 0));
  const clau = `${L}|${etapa}`;
  if (!MESCLES.has(clau)) {
    const mix = {};
    for (const f of L) for (const [id, n] of Object.entries(NITS[f].etapes[etapa].mix)) mix[id] = (mix[id] || 0) + n;
    MESCLES.set(clau, mix);
  }
  return MESCLES.get(clau);
}

// Quanta gent hi ha i com de durs són, minut a minut. Passat l'últim punt de la corba, continuen pujant sense parar
// (enlla: els minuts que en fa; cada cop compten més, perquè ningú no hi pugui aguantar per sempre)
const enlla = (L, m) => {
  const x = Math.max(0, m - L[L.length - 1][0]);
  return x + (x * x) / SORRA.mes.pressa;
};
export const gent = (s) => corba(SORRA.gent, minuts(s)) + SORRA.mes.gent * enlla(SORRA.gent, minuts(s));
export const vida = (s) => corba(SORRA.vida, minuts(s));
export const creix = (s) => SORRA.mes.vida ** enlla(SORRA.vida, minuts(s));
// Mitjos cors de més per cada cop
export const cop = (s) => SORRA.mes.cop * enlla(SORRA.vida, minuts(s));
// I quant de ferms: d'aquí en endavant, cada cop corren més i costa més empènyer-los, atordir-los i frenar-los. Si no, qui els té sempre glaçats no cauria mai
export const ferms = (s) => 1 + SORRA.mes.ferm * enlla(SORRA.vida, minuts(s));
export const pas = (s) => 1 + Math.min(SORRA.mes.corren[1], SORRA.mes.corren[0] * enlla(SORRA.vida, minuts(s)));

// U: el que cal del motor (vegeu eixam.js): arriben (fa venir els forts), cofre (en deixa un)
export function arena(U) {
  // Un punt de dins del clos, a una certa distància de l'heroi
  function dins(s, k, n, [a, b]) {
    const h = s.hero;
    let [x, y] = [0, 0];
    for (let i = 0; i < 14; i++) {
      const an = hash(s.seed, k + i, n) * TAU;
      const d = a + (b - a) * hash(s.seed, k + 50 + i, n);
      [x, y] = [h.x + Math.cos(an) * d, h.y + Math.sin(an) * d];
      if (hyp(x, y) < SORRA.r - 34) return [x, y];
    }
    const D = hyp(x, y);
    return [(x / D) * (SORRA.r - 40), (y / D) * (SORRA.r - 40)];
  }

  // Per on surten: fora de la vista, si encara és dins del clos; si no, per una reixa que no sigui a tocar de l'heroi
  function vora(s, fora) {
    for (let i = 0; i < 4; i++) {
      const p = fora();
      if (hyp(p[0], p[1]) < SORRA.r - 12) return p;
    }
    const h = s.hero;
    const L = s.sorra.reixes.map((an) => [Math.cos(an) * (SORRA.r - 1), Math.sin(an) * (SORRA.r - 1)]).filter(([x, y]) => hyp(x - h.x, y - h.y) > SORRA.prop);
    L.sort(([a, b], [c, d]) => hyp(a - h.x, b - h.y) - hyp(c - h.x, d - h.y));
    const [x, y] = L[Math.floor(s.rnd() ** 1.6 * L.length)];
    const an = Math.atan2(y, x) + (s.rnd() - 0.5) * 0.07;
    return [Math.cos(an) * (SORRA.r - 1), Math.sin(an) * (SORRA.r - 1)];
  }

  function passa(s, dt) {
    if (s.phase !== 'joc') return;
    const q = s.sorra;
    // Cada mig minut, els que ja hi són també es fan més ferms i més ràpids
    const m = Math.floor(s.tm / 30);
    if (m !== q.mig) {
      q.mig = m;
      const [f, v] = [ferms(s), pas(s)];
      for (const e of s.foes) {
        e.mass *= f / q.ferm;
        e.fast *= v / q.pas;
      }
      Object.assign(q, { ferm: f, pas: v });
    }
    // Obre una altra família
    const k = Math.floor(s.tm / SORRA.tongada);
    if (k !== q.fam) {
      q.fam = k;
      s.events.push({ t: 'familia', L: families(s), k });
    }
    if ((q.fort -= dt) <= 0) {
      const { cada, min, menys, mini } = SORRA.forts;
      q.fort = Math.max(min, cada - menys * minuts(s));
      q.nf++;
      U.arriben(s, q.nf % mini ? [0] : minuts(s) > SORRA.forts.dos ? [1, 0] : [1]);
    }
    // Els cofres i les gerres: en cauen de tant en tant, i no se n'acumulen gaires
    if ((q.cofre -= dt) <= 0) {
      q.cofre = SORRA.cofre[1];
      if (s.cofres.filter((c) => !c.obert).length < SORRA.cofre[2]) {
        const [x, y] = dins(s, 840, q.nc++, [70, 190]);
        U.cofre(s, `a${q.nc}`, x, y);
        s.events.push({ t: 'caucofre', x, y });
      }
    }
    if ((q.gerra -= dt) <= 0) {
      q.gerra = SORRA.gerra[1];
      if (s.jars.length < SORRA.gerra[2]) {
        const [x, y] = dins(s, 940, q.ng++, [60, 200]);
        s.jars.push({ id: `g${q.ng}`, x, y });
      }
    }
    // El que cau tocant a la paret, que s'hi pugui arribar
    for (const L of [s.gems, s.picks]) {
      for (const g of L) {
        const D = hyp(g.x, g.y);
        if (D > SORRA.r - 12) (g.x *= (SORRA.r - 12) / D), (g.y *= (SORRA.r - 12) / D);
      }
    }
  }
  return { pas: passa, vora };
}
