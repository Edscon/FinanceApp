// eixam-or.js — L'Eixam: com es veuen l'or, els cofres del camp i les troballes (les regles, a eixam-troballes.js).
//
// Al camp, cada cofre porta el preu a sobre i fa saltirons quan es pot pagar, i cada troballa fa un senyal propi quan passa: s'ha
// de poder saber què ha estat sense mirar enlloc més. Al marcador hi ha l'or, amb un anell que s'omple fins al cofre següent, i a
// baix la filera de les troballes que es porten; la que acaba de fer alguna cosa hi fa un bot.
import { INK, PAL, drawSprite, withAlpha } from './art.js';
import { halo } from './ink.js';
import { icon } from './icons.js';
import { T } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as FX from './fx.js';
import { MENES } from './eixam-dades.js';
import { TROBALLES, COFRE, iconaDe, raresaDe, preu } from './eixam-troballes.js';
import { Q as EQ } from './eixam-equip.js';
import { cosa, esVeu, lluir, noHiCap, retol } from './eixam-dibuix.js';
import { estrella, bafarada } from './eixam-efectes.js';
import * as PZ from './pinzell.js';

const TAU = Math.PI * 2;
const RND = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - k) ** 3;
const PER_FILA = 18; // troballes que caben a cada fila de baix
const Q = 17; // costat de cada una, en unitats de pantalla
const PAS = 18.4;
const LLUNA = EQ.lluna;

// or.veu: el número que es llegeix, que corre darrere del de debò. or.M: les monedes que hi van volant. or.apunt: ja n'hi ha prou per a un cofre.
// senyals.L: els que s'estan veient. pop: les de la filera que fan un bot. cd: quan es va veure l'últim de cada una. volen: el que acaba de sortir
// d'un cofre i va cap al seu lloc.
export const nou = () => ({ or: { veu: 0, pop: 0, apunt: false, nou: 0, M: [], x: 0, y: 0 }, senyals: { L: [], pop: {}, cd: {}, volen: [], surten: [] } });

// ---------- Els cofres del camp ----------

export function cofre(E, c) {
  const { ctx } = E.v;
  const [nom, gran] = c.safirs ? ['cofre_calma', 1.42] : ['cofre_fusta', 1.22]; // el del monstre tranquil és només seu
  if (c.obert) return drawSprite(ctx, `${nom}_obert`, c.x, c.y, { res: E.res, scale: gran * 0.92, alpha: c.safirs ? 1 : 0.8 });
  // El que deixa la pedra cau de dalt i rebota un cop
  const k = c.premi ? (E.s.t - c.t) / COFRE.cau : 1;
  if (k < 1) {
    const alt = k < 0.5 ? 1 - (k / 0.5) ** 2 : 0.16 * Math.sin(((k - 0.5) / 0.5) * Math.PI);
    const xafa = k > 0.46 && k < 0.6 ? 0.16 : 0;
    return drawSprite(ctx, nom, c.x, c.y - 70 * alt, { res: E.res, scale: gran, sx: 1 + xafa, sy: 1 - xafa, alpha: Math.min(1, k * 5) });
  }
  const bot = (E.or.apunt || c.premi) && !ACC.calm ? Math.max(0, Math.sin(E.time * 5 + c.x)) ** 2 : 0;
  return drawSprite(ctx, nom, c.x, c.y - bot * 2.2, { res: E.res, scale: gran, sx: 1 - 0.05 * bot, sy: 1 + 0.07 * bot });
}
export function llumCofre(E, c) {
  if (c.safirs) return lluir(E.v.ctx, c.x, c.y - 14, 52, '#4fb2ff', c.obert ? 0.22 : 0.3);
  const bo = E.or.apunt || c.premi;
  if (!c.obert) lluir(E.v.ctx, c.x, c.y - 8, bo ? 30 : 19, '#ffd98a', bo ? 0.55 : 0.28);
}

// El preu, a sobre de cada cofre
export function preus(E) {
  const { ctx } = E.v;
  const val = String(preu(E.s));
  for (const c of E.s.cofres) {
    if (c.obert || c.safirs || !esVeu(E, c.x, c.y - 14) || noHiCap(E, c.x, c.y - 31) || (c.premi && E.s.t - c.t < COFRE.cau)) continue;
    const p = c.premi ? T('Gratis') : val; // el que deixa la pedra que crida no es paga
    const pot = E.or.apunt || c.premi;
    ctx.font = '11px "Rebot Tinta", sans-serif';
    const w = c.premi ? ctx.measureText(p).width + 14 : 20 + p.length * 5.7;
    const x = c.x - w / 2;
    const y = c.y - 31 + (ACC.calm ? 0 : Math.sin(E.time * (pot ? 4.4 : 2.2) + c.x) * (pot ? 1.6 : 0.8));
    ctx.beginPath();
    ctx.roundRect(x, y - 7.5, w, 15, 7.5);
    ctx.fillStyle = 'rgba(20,18,26,0.9)';
    ctx.fill();
    ctx.lineWidth = pot ? 1.4 : 1;
    ctx.strokeStyle = pot ? PAL.gold : 'rgba(150,143,130,0.7)';
    ctx.stroke();
    if (!c.premi) cosa(E, 'coin', x + 9, y, 11, 0, 1, 1, pot ? 1 : 0.65);
    retol(ctx, p, x + (c.premi ? 7 : 16.5), y + 0.6, 11, pot ? '#ffe39a' : '#a8a297', 'left');
  }
}

// El que surt d'un cofre corrent, al lloc on hi havia el preu: la icona i el nom, amb el color de la raresa. Al cap d'un moment, la icona se'n va a baix.
// q: { x, y (el cofre), icon, nom, color, id, n: quantes se'n porten, si és una troballa; 0, si és un artefacte que puja }
const SURT = { T: 1.5, vola: 1.15, m: 17 };
export function mostra(E, q) {
  const L = E.senyals.surten;
  if (L.length > 3) L.shift();
  L.push({ ...q, t: 0, fora: false, alt: altDe(E, q) });
}
// A quina alçada va: a sobre del cofre o, si l'heroi és allà mateix, a sobre de la seva barra de vida
function altDe(E, q) {
  const { hero } = E.s;
  const y = q.y - 33;
  return Math.abs(q.x - hero.x) < 70 && y > hero.y - 68 && y < hero.y + 14 ? hero.y - 68 : y;
}
export function surten(E) {
  const { ctx, cv, u } = E.v;
  for (const q of E.senyals.surten) {
    const k = clamp(q.t / 0.24, 0, 1);
    const puja = ACC.calm ? 1 : surt(k) + 0.22 * Math.sin(k * Math.PI);
    const a = clamp((SURT.T - q.t) / (SURT.T - SURT.vola), 0, 1); // quan la icona se'n va, el nom s'esborra
    ctx.font = '11.5px "Rebot Tinta", sans-serif';
    const w = SURT.m + 15 + ctx.measureText(q.nom).width;
    // Sempre sencer dins de la pantalla; si a dalt hi ha el marcador, a sota del cofre
    const [x0, x1] = [E.cam.x + (7 * u - E.ox) / E.S + w / 2, E.cam.x + (cv.width - 7 * u - E.ox) / E.S - w / 2];
    const x = clamp(q.x, x0, Math.max(x0, x1));
    const baix = noHiCap(E, x - w / 2, q.alt) || noHiCap(E, x + w / 2, q.alt) || !esVeu(E, x, q.alt - 13);
    const y = baix ? Math.max(q.y, E.s.hero.y) + 20 : q.alt + 14 * (1 - puja);
    q.a = [x - w / 2 + 6 + SURT.m / 2, y];
    ctx.globalAlpha = a * Math.min(1, k * 3);
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 11, w, 22, 11);
    ctx.fillStyle = 'rgba(20,18,26,0.92)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = q.color;
    ctx.stroke();
    retol(ctx, q.nom, x - w / 2 + SURT.m + 9, y + 0.6, 11.5, q.color, 'left');
    if (!q.fora || !q.n) cosa(E, q.icon, ...q.a, SURT.m * puja);
    ctx.globalAlpha = 1;
  }
}

// El cofre tancat de més a prop, quan ja es pot pagar o en falta poc; i abans que cap altre, un que no s'hagi de pagar. És per a la fletxa de la vora.
// Retorna [x, y, es pot obrir] o null
export function cap(E) {
  const { s } = E;
  const gratis = s.cofres.some((c) => c.premi && !c.obert);
  if (s.boss || (!gratis && s.gold < 0.7 * preu(s))) return null;
  let bo = null;
  let lluny = 1e9;
  for (const c of s.cofres) {
    if (c.obert || (gratis && !c.premi)) continue;
    const d = (c.x - s.hero.x) ** 2 + (c.y - s.hero.y) ** 2;
    if (d < lluny) (bo = c), (lluny = d);
  }
  return bo && [bo.x, bo.y - 10, E.or.apunt || gratis];
}

// ---------- El que deixen al camp ----------

// Els abrulls que hi ha per terra
export function aTerra(E) {
  for (const a of E.s.tro.abrulls) {
    const k = Math.min(1, (TROBALLES.abrulls.q.life - a.t) * 7);
    cosa(E, 'tr_abrulls', a.x, a.y - 1.5, 9 * (1.35 - 0.35 * k), ((a.x * 7 + a.y * 3) % 1) - 0.5, 1, 1, Math.min(1, a.t));
  }
}
// El núvol del Bolet sec: uns quants bolets que treuen el cap d'un tel verd clar. No s'assembla gens a la boira dels enemics
export function bolets(E, p) {
  const { ctx } = E.v;
  const a = Math.min(1, p.life * 2.4);
  const v = p.max - p.life;
  const col = MENES.veri.color;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, p.r * surt(Math.min(1, v * 4)), p.r * 0.74 * surt(Math.min(1, v * 4)), 0, 0, TAU);
  ctx.fillStyle = withAlpha(col, 0.17 * a);
  ctx.fill();
  const s = (p.x * 0.37 + p.y * 0.23) % 6.28;
  for (let i = 0; i < 6; i++) {
    // Les espores, que pugen
    const t = ACC.calm ? 0.4 : (E.time * 0.7 + i * 0.37 + s) % 1;
    const an = s + i * 2.1;
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(an) * p.r * 0.72, p.y + Math.sin(an) * p.r * 0.5 - t * 15, 1.1 * (1 - 0.5 * t), 0, TAU);
    ctx.fillStyle = withAlpha('#e9ffb0', 0.8 * a * (1 - t));
    ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const an = s + i * 1.7;
    const k = clamp((v - i * 0.06) * 6, 0, 1);
    const m = (i ? 7.6 : 11) * (1 + 0.3 * Math.sin(Math.min(1, k) * Math.PI)) * k;
    if (m > 1) cosa(E, 'tr_bolet', p.x + Math.cos(an) * p.r * (i ? 0.58 : 0.08), p.y + Math.sin(an) * p.r * 0.42 * (i ? 1 : 0.2) - m * 0.36, m, 0, i % 2 ? -1 : 1, 1, a);
  }
}
// L'ànima que surt de la Capsa: una llàgrima de llum que en busca d'altres
export function anima(E, g) {
  const { ctx } = E.v;
  const a = Math.min(1, g.life * 3);
  const an = Math.atan2(g.vy, g.vx);
  const y = g.y - 9;
  PZ.estela(ctx, g.x, y, an, 26, 4.6, '#2fc4b0', 0.75 * a, g.v * 0.1 + (g.dmg % 7), { llum: true, tinta: 0.45, clar: '#d9fff7' });
  ctx.globalCompositeOperation = 'lighter';
  lluir(ctx, g.x, y, 13, '#4fe6cf', 0.7 * a);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = a;
  ctx.beginPath();
  ctx.arc(g.x, y, 4, 0, TAU);
  ctx.fillStyle = '#eafffb';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// ---------- El senyal de cada una ----------

// La icona de la troballa, que puja i s'esborra
function puja(E, o, k, mida = 12, dalt = 20) {
  const pop = k < 0.2 ? 0.5 + 2.9 * k : 1.08 - 0.08 * Math.min(1, (k - 0.2) * 5);
  cosa(E, iconaDe(o.id), o.x, o.y - dalt - 11 * surt(k), mida * pop, 0, 1, 1, Math.min(1, (1 - k) * 3));
}
// La icona s'està quieta i s'infla mentre s'esborra
const infla = (E, o, k, mida, dy = 8, rot = 0) => cosa(E, iconaDe(o.id), o.x, o.y - dy, mida * (1 + 0.5 * k), rot, 1, 1, Math.min(1, (1 - k) * 2.4));
const segueix = (o, E) => ((o.x = E.s.hero.x), (o.y = E.s.hero.y)); // els que van amb l'heroi

// max: quant es veu. cada: el mínim entre dos d'iguals. so: el que se sent (i cada quan). fx: el que en salta. pinta(E, o, k): el dibuix, amb k de 0 a 1
const SENYAL = {
  calze: { max: 0.9, so: 'heal', fx: (E) => FX.num(E.fx, E.s.hero.x + 9, E.s.hero.y - 44, '+', '#ff8a8a', 14), pinta: (E, o, k) => (segueix(o, E), puja(E, o, k, 14, 38)) },
  clau: {
    max: 0.9, so: 'clauet',
    fx: (E, e) => (FX.num(E.fx, e.x, e.y - 56, T('De franc!'), '#ffe39a', 11), FX.sparks(E.fx, e.x, e.y - 12, 8, '#ffe39a', 80)),
    pinta: (E, o, k) => cosa(E, 'tr_clau', o.x, o.y - 45, 16, k < 0.35 ? -0.6 + 1.8 * k : 0.03, 1, 1, Math.min(1, (1 - k) * 3)),
  },
  ploma: { max: 0.8, so: 'aleteig', fx: (E, e) => FX.chips(E.fx, e.x, e.y - 8, 7, '#3a3c56', 90), pinta: (E, o, k) => (segueix(o, E), puja(E, o, k, 14, 38)) },
  abrulls: { max: 0.3, cada: 0.12, so: 'abrull', fx: (E, e) => FX.chips(E.fx, e.x, e.y - 3, 3, '#aab0bd', 80), pinta: (E, o, k) => infla(E, o, k, 9, 3) },
  corn: {
    max: 1, so: 'corn',
    pinta(E, o, k) {
      const { ctx } = E.v;
      segueix(o, E);
      infla(E, o, k * 0.4, 17, 45, -0.12);
      // Tres arcs que surten de la boca del corn
      for (let i = 0; i < 3; i++) {
        const q = k * 1.7 - i * 0.22;
        if (q > 0 && q < 1) PZ.arc(ctx, o.x + 6, o.y - 47, 8 + 15 * q, 8 + 15 * q, -0.95, 0.55, 1.7, PZ.FULLA, '#ffd98a', 0.9 * (1 - q), i * 4, { tinta: 0.5 });
      }
    },
  },
  mirall: {
    max: 0.45, cada: 0.35,
    pinta(E, o, k) {
      infla(E, o, k * 0.5, 11, 17);
      estrella(E.v.ctx, o.x + 4, o.y - 21, 5.5 * Math.sin(Math.PI * Math.min(1, k * 1.6)), 4, 2, '#f2fbff', 1, { dins: 0.24, gir: k * 1.4 });
    },
  },
  didal: {
    max: 0.6, so: 'didal', fx: (E, e) => FX.num(E.fx, e.x, e.y - 26, T('Esquivat!'), '#e8edf5', 10),
    pinta(E, o, k) {
      segueix(o, E);
      PZ.anell(E.v.ctx, o.x, o.y - 9, 9 + 11 * surt(k), k, '#dfe6f2', 2.4, 3);
      infla(E, o, k * 0.5, 12, 41);
    },
  },
  petard: {
    max: 0.36, cada: 0.04,
    // Trossets del paper vermell que l'embolicava
    fx: (E, e) => E.fx.parts.length < 230 && (FX.chips(E.fx, e.x, e.y - 5, 6, '#d8303c', 130), FX.chips(E.fx, e.x, e.y - 5, 3, '#f4e6c8', 100)),
    pinta(E, o, k) {
      const { ctx } = E.v;
      estrella(ctx, o.x, o.y - 6, 19 * surt(Math.min(1, k * 2.4)), 9, o.s, '#ff5a3a', 1 - k * k, { gir: o.s });
      estrella(ctx, o.x, o.y - 6, 11.5 * surt(Math.min(1, k * 3)), 8, o.s + 3, '#ffd56a', 1 - k * k, { gir: o.s + 0.3, tinta: 0 });
      if (k < 0.55) cosa(E, 'tr_petard', o.x, o.y - 8, 12, o.s, 1, 1, 1 - k);
    },
  },
  neu: {
    max: 0.55, cada: 0.1, so: 'neu',
    fx: (E, e) => E.fx.parts.length < 230 && FX.chips(E.fx, e.x, e.y - 9, 5, '#f2faff', 95),
    pinta(E, o, k) {
      const { ctx } = E.v;
      for (let i = 0; i < 4; i++) {
        const an = o.s + (i * TAU) / 4;
        bafarada(ctx, o.x + Math.cos(an) * 10 * surt(k), o.y - 9 + Math.sin(an) * 7 * surt(k), 5.4 * (1 - 0.4 * k), 1 - k, '#ffffff', '#a9cfe6');
      }
      if (k < 0.4) cosa(E, 'tr_neu', o.x, o.y - 10, 12 * (1 - k), 0, 1, 1, 1 - k * 2);
    },
  },
  ampolla: { max: 0.5, cada: 0.3, pinta: (E, o, k) => infla(E, o, k * 0.6, 13, 16) },
  bolet: { max: 0.1, cada: 0.05, so: 'bolet', fx: (E, e) => E.fx.parts.length < 200 && FX.dust(E.fx, e.x, e.y, 4, '#b9e86a', 34), pinta() {} },
  navalla: {
    max: 0.24, cada: 0.05, so: 'navalla',
    pinta(E, o, k) {
      // Un tall rodó i prim, amb la navalla al cap
      const q = surt(Math.min(1, k * 1.5));
      const a1 = o.s + 4.6 * q;
      const r = o.r * 0.86;
      PZ.arc(E.v.ctx, o.x, o.y - 7, r, r * 0.8, a1, a1 - 3.4 * Math.min(1, q * 1.6), 2.6 * (1 - 0.6 * k), PZ.PUNTA, '#ff3f58', 1 - k * k, o.s, { tinta: 0.8, clar: '#fff0f0' });
      cosa(E, 'tr_navalla', o.x + Math.cos(a1) * r, o.y - 7 + Math.sin(a1) * r * 0.8, 11, a1 + 1.2, 1, 1, 1 - k * k);
    },
  },
  esquella: {
    max: 0.8, so: 'esquella',
    pinta(E, o, k) {
      // L'esquella, que dringa sobre l'heroi
      segueix(o, E);
      const { ctx } = E.v;
      ctx.save();
      ctx.translate(o.x, o.y - 43);
      ctx.rotate(Math.sin(k * 24) * 0.55 * (1 - k));
      ctx.translate(-o.x, -(o.y - 43));
      cosa(E, 'cascavell', o.x, o.y - 34, 19, 0, 1, 1, Math.min(1, (1 - k) * 4));
      ctx.restore();
      PZ.anell(ctx, o.x, o.y - 6, o.r * surt(k), k, '#ffe9b0', 2.4, o.s);
    },
  },
  capsa: {
    max: 0.5, cada: 0.1, so: 'anima',
    pinta(E, o, k) {
      PZ.anell(E.v.ctx, o.x, o.y - 8, 5 + 12 * surt(k), k, '#4fe6cf', 2, o.s, true);
      puja(E, o, k, 12, 10);
    },
  },
  dalla: {
    max: 0.5, cada: 0.12, so: 'dalla',
    fx: (E, e) => (FX.splat(E.fx, e.x, e.y - 8, 9, 110), FX.shake(E.fx, 1.1)),
    pinta(E, o, k) {
      // La dalla cau d'un costat a l'altre i deixa la mitja lluna del cop
      const { ctx } = E.v;
      const q = surt(Math.min(1, k * 2.2));
      const a1 = -2.7 + 3.9 * q;
      const a = Math.min(1, (1 - k) * 2);
      PZ.arc(ctx, o.x, o.y - 10, 23, 17, a1, a1 - 2.9 * Math.min(1, q * 1.5), 5 * (1 - 0.7 * k), PZ.PUNTA, '#e9f0ff', a, 4, { tinta: 0.9, clar: '#ffffff', vora: 1.2 });
      cosa(E, 'tr_dalla', o.x + Math.cos(a1) * 13, o.y - 13 + Math.sin(a1) * 9, 21, a1 + 0.9, 1, 1, a);
    },
  },
  lluna: {
    max: 0.8, cada: 0.12,
    pinta(E, o, k) {
      const { ctx } = E.v;
      ctx.globalCompositeOperation = 'lighter';
      lluir(ctx, o.x, o.y - 24 - 11 * surt(k), 17, '#cfd8ff', 0.7 * (1 - k));
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      puja(E, o, k, 13, 24);
    },
  },
  doblefons: { max: 0.05, pinta() {} }, // es veu a la ruleta

  // I les peces de l'equip que fan alguna cosa (vegeu eixam-equip.js)
  eq_capell: {
    max: 0.7, so: 'block',
    fx: (E, e) => (FX.num(E.fx, e.x, e.y - 28, T('Parat!'), '#e8edf5', 11), FX.sparks(E.fx, e.x, e.y - 14, 10, '#fff0c8', 130)),
    pinta(E, o, k) {
      segueix(o, E);
      PZ.anell(E.v.ctx, o.x, o.y - 12, 8 + 15 * surt(k), k, '#cfd8e6', 3.2, 5);
      infla(E, o, k * 0.5, 19, 43);
    },
  },
  eq_roses: {
    max: 0.32, cada: 0.12, so: 'abrull', fx: (E, e) => E.fx.parts.length < 220 && FX.chips(E.fx, e.x, e.y - 10, 5, '#b8323f', 95),
    pinta(E, o, k) {
      // Sis espines que surten de cop, com una estrella
      for (let i = 0; i < 6; i++) PZ.punxa(E.v.ctx, o.x, o.y - 9, o.s + i * 1.047, 5 + 8 * surt(k), 2.6, '#8a2a34', 1 - k * k, i);
    },
  },
  eq_corall: {
    max: 1.2, fx: (E, e) => FX.chips(E.fx, e.x, e.y - 14, 14, '#e2404a', 150),
    pinta: (E, o, k) => (segueix(o, E), puja(E, o, k, 24, 40)),
  },
  eq_serp: {
    max: 0.42, cada: 0.14,
    pinta(E, o, k) {
      // Dues gotes que rellisquen avall, com d'una mossegada
      const { ctx } = E.v;
      for (const c of [-3.4, 3.4]) {
        const y = o.y - 15 + 8 * k * k;
        ctx.beginPath();
        ctx.moveTo(o.x + c, y - 6);
        ctx.quadraticCurveTo(o.x + c + 3.2, y + 0.6, o.x + c, y + 2.4);
        ctx.quadraticCurveTo(o.x + c - 3.2, y + 0.6, o.x + c, y - 6);
        ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
        ctx.fillStyle = MENES.veri.color;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  },
  eq_neu: { max: 0.4, cada: 0.14, pinta: (E, o, k) => estrella(E.v.ctx, o.x, o.y - 12, 11 * Math.sin(Math.PI * Math.min(1, 0.25 + k)), 6, o.s, '#cfefff', 1 - k * k, { dins: 0.3, gir: k * 0.8 }) },
  eq_lluna: { max: 0.05, so: 'anima', pinta() {} }, // la llàgrima que cau, a `llagrimes`
  eq_llegues: {
    max: 0.9, so: 'aleteig', fx: (E, e) => (FX.num(E.fx, e.x, e.y - 30, T('A córrer!'), '#ffe39a', 11), FX.dust(E.fx, e.x, e.y, 10, '#c9b896', 80)),
    pinta: (E, o, k) => (segueix(o, E), puja(E, o, k, 18, 38)),
  },
  eq_campaneta: {
    max: 0.9, so: 'esquella',
    pinta(E, o, k) {
      segueix(o, E);
      PZ.anell(E.v.ctx, o.x, o.y - 8, 10 + 30 * surt(k), k, '#e8edf5', 2.6, 4);
    },
  },
  eq_esclops: { max: 0.45, fx: (E, e) => FX.shake(E.fx, 1.2), pinta: (E, o, k) => infla(E, o, k * 0.5, 17, 4) },
  eq_follet: {
    max: 0.7, so: 'aleteig', fx: (E, e) => (FX.num(E.fx, e.x, e.y - 26, T('Esquivat!'), '#c9f08a', 10), FX.chips(E.fx, e.x, e.y - 8, 7, '#6fae4a', 100)),
    pinta: (E, o, k) => (segueix(o, E), puja(E, o, k, 15, 34)),
  },
};

// Les llàgrimes del Medalló de lluna, que cauen sobre un enemic, i la Campaneta de plata, que guarda l'heroi mentre sona
function equip(E) {
  const { eq, hero: h, t } = E.s;
  if (!eq) return;
  const { ctx } = E.v;
  for (const p of eq.llagrimes) {
    const k = clamp(1 - p.t / LLUNA.triga, 0, 1);
    const y = p.y - 12 - 74 * (1 - k * k);
    const a = Math.min(1, k * 5);
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, p.x, p.y - 2, 5 + 13 * k, '#cfd8ff', 0.5 * k);
    lluir(ctx, p.x, y, 15, '#cfd8ff', 0.6 * a);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(p.x, y - 13);
    ctx.quadraticCurveTo(p.x + 7.5, y + 1, p.x, y + 5);
    ctx.quadraticCurveTo(p.x - 7.5, y + 1, p.x, y - 13);
    ctx.fillStyle = '#eef2ff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const q = eq.guarda - t;
  if (q > 0) {
    const a = Math.min(1, q * 2.5);
    const b = ACC.calm ? 0 : Math.sin(E.time * 3.2);
    ctx.globalCompositeOperation = 'lighter';
    lluir(ctx, h.x, h.y - 16, 34 + b, '#dfe8ff', 0.34 * a);
    ctx.globalCompositeOperation = 'source-over';
    PZ.cercol(ctx, h.x, h.y, 17 + b * 0.6, 2, 7, 0, 0.62);
    ctx.globalAlpha = 0.8 * a;
    ctx.fillStyle = '#e8edf5';
    ctx.fill('evenodd');
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(h.x, h.y - 47);
    ctx.rotate(ACC.calm ? 0 : Math.sin(E.time * 9) * 0.3);
    ctx.translate(-h.x, -(h.y - 47));
    cosa(E, 'eq_campaneta', h.x, h.y - 42, 15, 0, 1, 1, a);
    ctx.restore();
  }
}

// Una troballa acaba de fer alguna cosa (ev: { id, x, y, r })
export function senyal(E, ev) {
  const S = E.senyals;
  const q = SENYAL[ev.id];
  if (!q) return;
  if ((S.pop[ev.id] || 0) < 0.45) S.pop[ev.id] = 1;
  if (q.so) A.play(q.so, undefined, Math.max(0.1, q.cada || 0));
  if (q.cada && E.time - (S.cd[ev.id] ?? -9) < q.cada) return;
  S.cd[ev.id] = E.time;
  if (S.L.length > 14) S.L.shift();
  S.L.push({ id: ev.id, x: ev.x, y: ev.y, r: ev.r || (TROBALLES[ev.id] && TROBALLES[ev.id].q?.r) || 20, s: (ev.x * 0.37 + ev.y * 0.13) % 6.28, life: 0, max: q.max });
  if (q.fx) q.fx(E, ev);
}
export function sobre(E) {
  equip(E);
  for (const o of E.senyals.L) SENYAL[o.id].pinta(E, o, o.life / o.max);
  E.v.ctx.globalAlpha = 1;
}

// ---------- El marcador ----------

// Una moneda per cada enemic que cau, que vola fins al comptador. n: quantes
export function moneda(E, x, y, n = 1) {
  const { M } = E.or;
  const { u } = E.v;
  if (n < 2 && (M.length > 9 || (M.length && M[M.length - 1].t < 0.05))) return;
  for (let i = 0; i < n && M.length < 26; i++) {
    M.push({ x: (x - E.cam.x) * E.S + E.ox, y: (y - 8 - E.cam.y) * E.S + E.oy, t: -i * 0.05, T: 0.5 + 0.16 * RND(), a: RND() * TAU, r: (10 + 22 * RND()) * u });
  }
}

// L'or que es porta i, al voltant del cofre, la part que ja es té del que val el següent. (x, y): el mig de l'anell
export function comptador(E, x, y) {
  const { ctx, u } = E.v;
  const { s, or } = E;
  const r = 9 * u;
  const p = preu(s);
  const k = clamp(or.veu / p, 0, 1);
  or.x = x;
  or.y = y;
  if (or.apunt) {
    const bat = ACC.calm ? 0.5 : 0.5 + 0.5 * Math.sin(E.time * 4.4);
    ctx.globalAlpha = 0.45 + 0.3 * bat;
    ctx.drawImage(halo(PAL.gold, 0.35, 0.35), x - r * (2.1 + or.nou), y - r * (2.1 + or.nou), r * (4.2 + 2 * or.nou), r * (4.2 + 2 * or.nou));
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = 'rgba(24,22,31,0.86)';
  ctx.fill();
  ctx.lineWidth = 1.2 * u;
  ctx.strokeStyle = 'rgba(107,102,115,0.7)';
  ctx.stroke();
  if (k > 0.01) {
    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k);
    ctx.lineWidth = (or.apunt ? 2.6 : 2) * u;
    ctx.lineCap = 'round';
    ctx.strokeStyle = or.apunt ? PAL.gold : '#c49a4a';
    ctx.stroke();
  }
  const q = r * 1.6 * (1 + 0.16 * or.pop + 0.4 * or.nou);
  ctx.globalAlpha = or.apunt ? 1 : 0.72;
  ctx.drawImage(icon('cofre', Math.round(r * 1.6)), x - q / 2, y - q / 2, q, q);
  ctx.globalAlpha = 1;
  const x1 = x + r + 4 * u;
  const te = String(Math.round(or.veu));
  const m1 = 15 * u * (1 + 0.1 * or.pop);
  retol(ctx, te, x1, y, m1, '#ffd76a', 'left');
  retol(ctx, `/ ${p}`, x1 + ctx.measureText(te).width + 4 * u, y + 0.8 * u, 11.5 * u, or.apunt ? '#ffe9b0' : '#a8a297', 'left');
  for (const m of or.M) {
    if (m.t < 0) continue;
    const t = m.t / m.T;
    const f = t * t * (3 - 2 * t);
    const obre = Math.sin(Math.PI * Math.min(1, t * 1.25)) * m.r;
    const mx = m.x + (x - m.x) * f + Math.cos(m.a) * obre;
    const my = m.y + (y - m.y) * f + Math.sin(m.a) * obre;
    const w = 9 * u * (1 - 0.25 * t);
    const gir = ACC.calm ? 1 : Math.max(0.25, Math.abs(Math.cos(m.a + m.t * 13)));
    ctx.drawImage(icon('coin', Math.round(9 * u)), mx - (w * gir) / 2, my - w / 2, w * gir, w);
  }
}

// La motxilla, a baix de tot: com més artefactes es porten, més petits es dibuixen i en més files. [fins a quants, mida, pas, quants per fila]
const MOTXILLA = [[8, 31, 36, 8], [20, 25, 28.5, 10], [99, 21, 24, 12]];
export function motxilla(E) {
  const n = E.s.slots.length;
  const [, m, pas, per] = MOTXILLA.find(([max]) => n <= max);
  return { n, m, pas, per, files: Math.max(1, Math.ceil(n / per)) };
}
// El que s'aixeca el que hi ha a sobre quan la motxilla té més d'una fila
const altFiles = (E) => {
  const q = motxilla(E);
  return (q.files - 1) * q.pas;
};
// Quantes files ocupen les troballes, i què s'aixeca per tot plegat el que hi ha a sobre, en unitats de pantalla
export const files = (E) => Math.ceil(E.s.tro.ordre.length / PER_FILA);
export const alcada = (E) => altFiles(E) + (files(E) ? 4 + files(E) * (Q + 1.5) : 0);
const lloc = (E, i) => [(12 + Q / 2 + (i % PER_FILA) * PAS) * E.v.u, E.v.cv.height - (57 + altFiles(E) + (files(E) - 1 - Math.floor(i / PER_FILA)) * (Q + 1.5)) * E.v.u];

export function filera(E) {
  const { ctx, u } = E.v;
  const Tr = E.s.tro;
  const S = E.senyals;
  const n = Tr.ordre.length;
  if (!n) return;
  const q = Q * u;
  // Un fons fosc i suau, perquè es llegeixin a sobre de qualsevol cosa
  const [ax, ay] = lloc(E, 0);
  ctx.beginPath();
  ctx.roundRect(ax - q / 2 - 4 * u, ay - q / 2 - 2.5 * u, (Math.min(n, PER_FILA) - 1) * PAS * u + q + 9 * u, q + 5 * u + (files(E) - 1) * (Q + 1.5) * u, 6 * u);
  ctx.fillStyle = 'rgba(14,13,18,0.5)';
  ctx.fill();
  Tr.ordre.forEach((id, i) => {
    if (Tr.n[id] === 1 && [...S.volen, ...S.surten].some((v) => v.id === id && v.n === 1 && !v.fora)) return; // encara hi va
    const [x, y] = lloc(E, i);
    const pop = S.pop[id] || 0;
    if (pop) {
      ctx.globalAlpha = 0.8 * pop;
      ctx.drawImage(halo(raresaDe(id).color, 0.35, 0.35), x - q, y - q, q * 2, q * 2);
      ctx.globalAlpha = 1;
    }
    const m = q * (1 + 0.42 * pop);
    ctx.drawImage(icon(iconaDe(id), Math.round(q)), x - m / 2, y - m / 2 - 2 * u * pop, m, m);
    if (Tr.n[id] > 1) retol(ctx, String(Tr.n[id]), x + q * 0.52, y + q * 0.4, 9 * u, '#ffe9b0', 'right');
  });
  // El que acaba de sortir d'un cofre: del mig de la pantalla al seu lloc
  for (const v of S.volen) {
    const i = Tr.ordre.indexOf(v.id);
    if (i < 0 || v.t < 0) continue;
    const [x, y] = lloc(E, i);
    const k = v.t / v.T;
    const f = k * k * (3 - 2 * k);
    const m = q * (v.gran + (1 - v.gran) * f);
    ctx.drawImage(icon(iconaDe(v.id), Math.round(q * 3)), v.x + (x - v.x) * f - m / 2, v.y + (y - v.y) * f - Math.sin(k * Math.PI) * 26 * u - m / 2, m, m);
  }
}
// Fa que una troballa acabada de guanyar vagi cap a la filera. (x, y): d'on surt, en píxels. gran: com de grossa comença
export const vola = (E, id, x, y, i = 0, gran = 3) => E.senyals.volen.push({ id, n: E.s.tro.n[id], x, y, gran, t: -0.07 * i, T: 0.46 });

// ---------- El pas del temps ----------

export function avanca(E, dt) {
  const { s, or, senyals: S } = E;
  for (const o of S.L) o.life += dt;
  if (S.L.some((o) => o.life >= o.max)) S.L = S.L.filter((o) => o.life < o.max);
  for (const id in S.pop) if ((S.pop[id] -= dt * 2.6) <= 0) delete S.pop[id];
  for (const v of S.volen) if ((v.t += dt) >= v.T) S.pop[v.id] = 1;
  for (const q of S.surten) {
    q.alt += (altDe(E, q) - q.alt) * Math.min(1, dt * 14);
    if ((q.t += dt) < SURT.vola || q.fora || !q.a) continue;
    q.fora = true;
    if (q.n) vola(E, q.id, (q.a[0] - E.cam.x) * E.S + E.ox, (q.a[1] - E.cam.y) * E.S + E.oy, 0, 1.3);
    else E.pops[q.id] = 1;
  }
  if (S.surten.some((q) => q.t >= SURT.T)) S.surten = S.surten.filter((q) => q.t < SURT.T);
  if (S.volen.some((v) => v.t >= v.T)) S.volen = S.volen.filter((v) => v.t < v.T);
  for (const m of or.M) if ((m.t += dt) >= m.T) or.pop = Math.min(1, or.pop + 0.6);
  if (or.M.some((m) => m.t >= m.T)) or.M = or.M.filter((m) => m.t < m.T);
  or.pop = Math.max(0, or.pop - dt * 6);
  or.nou = Math.max(0, or.nou - dt * 2.2);
  const d = s.gold - or.veu;
  or.veu = Math.abs(d) < 0.6 ? s.gold : or.veu + d * Math.min(1, dt * 9);
  const apunt = s.gold >= preu(s) && s.phase === 'joc';
  if (apunt && !or.apunt) {
    or.nou = 1;
    A.play('apunt', undefined, 0.8);
  }
  or.apunt = apunt;
  // Qui corre amb la Ploma de garsa va deixant plomes
  if (s.tro.ploma > s.t && s.hero.walk && !E.obert && E.fx.parts.length < 200 && RND() < dt * 16) FX.chips(E.fx, s.hero.x, s.hero.y - 6, 1, '#3a3c56', 34);
}
