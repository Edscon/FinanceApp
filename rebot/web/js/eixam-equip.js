// eixam-equip.js — L'Eixam: què fa a la partida l'equipament que l'heroi porta de casa (les peces i com es combinen, a equip.js).
// Només regles; el que passa surt a s.events, com a senyals ({ t: 'tro', id: 'eq_…' }, vegeu eixam-or.js) i com a esclats.
//
// Les xifres dels llocs i la meitat dels trets són números que se sumen als de l'heroi (vegeu `suma`). Els altres fan passar coses: quan el toquen, quan
// mata, quan camina, quan obre un cofre o quan llança la ulti.
import { PECES, GRAUS, QUE } from './equip.js';
import { FOES, ARTEFACTES, MENES } from './eixam-dades.js';

const hyp = (x, y) => Math.sqrt(x * x + y * y);

// Les xifres que no són a la descripció de cada peça
export const Q = {
  capell: { inv: 0.7 },
  roses: { cd: 0.3 },
  davantal: { r: 46, push: 120 },
  brasa: { r: 25, dmg: 18, push: 90, triga: 0.13, max: 10 },
  esclops: { cada: 210, r: 38, push: 120, stun: 0.25 },
  llegues: { v: 1.35 },
  serp: { dmg: 7, cd: 0.16 },
  neu: { dmg: 5, T: 1, cd: 0.16 },
  lluna: { r: 27, dmg: 70, push: 70, triga: 0.5, lluny: 130 },
  corall: { inv: 2, r: 100, dmg: 30, push: 220 },
};

// El que en guarda la partida. de: el que suma (vegeu `sumari` a equip.js). La resta, el que compta cada tret: capell: quan torna a parar; pas: el que ha
// caminat; llegues: fins quan corre; morts: els que fan caure la llàgrima; focs i llagrimes: els esclats que encara han d'arribar; toc i cd: quan es pot
// tornar a fer cada cosa; alcat: el corall ja ha fet servei; guarda: fins quan dura la campaneta
export const equipat = (de) => (de && de.peces && de.peces.length ? { de, capell: 0, pas: 0, llegues: 0, morts: 0, focs: [], llagrimes: [], cd: {}, alcat: false, guarda: 0 } : null);
// Si el que porta una partida desada encara té sentit
const conjunt = (o, clau, val) => !!o && typeof o === 'object' && Object.keys(o).every((k) => clau(k) && val(o[k]));
export const bo = (eq) => !!eq && !!eq.de && conjunt(eq.de.trets, (m) => PECES[m], Number.isFinite) && conjunt(eq.de.mes, (k) => k in QUE, Number.isFinite) && conjunt(eq.de.mena, (k) => MENES[k], Number.isFinite)
  && conjunt(eq.de.art, (k) => ARTEFACTES[k], (v) => !!v && Number.isFinite(v.mal) && Number.isFinite(v.cad)) && Array.isArray(eq.de.peces) && eq.de.peces.every((p) => Array.isArray(p) && PECES[p[0]] && GRAUS[p[1]]);

// La xifra d'un tret, o 0 si no es porta
export const tret = (s, m) => (s.eq && s.eq.de.trets[m] ? PECES[m].x(s.eq.de.trets[m]) : 0);
const junta = (a, b) => 1 - (1 - a) * (1 - b); // dues probabilitats de la mateixa cosa

export function suma(s, st) {
  if (!s.eq) return;
  const { de } = s.eq;
  const t = (m) => tret(s, m) / 100;
  st.area += de.abast / 100;
  st.maxHp += de.cors;
  st.spd += de.velocitat / 100;
  st.crit += de.critics / 100;
  st.ulti += de.ulti / 100;
  st.critmes += t('corb');
  st.xp += t('barretina');
  st.ferit += t('llop');
  st.fort += t('ferro');
  st.or += t('lladre');
  st.cad += t('os');
  st.mag += t('espardenyes');
  st.esq = junta(st.esq, t('follet'));
  st.sort += t('trevol');
  st.remata = Math.max(st.remata, t('calavera'));
  st.dent += t('dent');
  // El que obren els graus. L'escomesa d'esquivar es junta amb la que ja es té, i els cors es compten en mitjos
  for (const k in de.mes) {
    if (k === 'esq') st.esq = junta(st.esq, de.mes.esq / 100);
    else st[k] += QUE[k].cors ? de.mes[k] : de.mes[k] / 100;
  }
  st.dmg *= 1 + de.mal / 100; // els guants, sobre tot el que es té: si només s'hi sumessin, a mitja partida ja no es notarien
  const m = tret(s, 'molsa');
  if (m) st.regen = st.regen ? 1 / (1 / st.regen + 1 / m) : m;
}

// El que hi posa l'equip a un artefacte (també si és mig d'un de fos): el mal, i com ataca de seguit
const dArt = (s, a, k) => (s.eq ? 1 + a.ids.reduce((n, id) => n + (s.eq.de.art[id] ? s.eq.de.art[id][k] : 0), 0) / 100 : 1);
export const malArt = (s, a) => dArt(s, a, 'mal');
export const cadArt = (s, a) => dArt(s, a, 'cad');
export const malMena = (s, mena) => (mena && s.eq && s.eq.de.mena[mena] ? 1 + s.eq.de.mena[mena] / 100 : 1);

// U: el que cal del motor (vegeu eixam.js): near, hurt, blast, forca
export function equips(U) {
  const apunt = (s, id, cd) => {
    if (s.eq.cd[id] > s.t) return false;
    s.eq.cd[id] = s.t + cd;
    return true;
  };
  const diu = (s, id, x, y, o) => s.events.push({ t: 'tro', id: `eq_${id}`, x, y, ...o });

  // El capell de ferro para el cop que ara tocaria. Retorna si l'ha parat
  function para(s) {
    const T = tret(s, 'capell');
    if (!T || s.eq.capell > s.t) return false;
    s.eq.capell = s.t + T;
    s.hero.inv = Q.capell.inv;
    diu(s, 'capell', s.hero.x, s.hero.y);
    return true;
  }
  // Qui el toca es punxa
  function punxa(s, e) {
    const n = tret(s, 'roses');
    if (!n || !apunt(s, `roses${e.id % 8}`, Q.roses.cd)) return;
    diu(s, 'roses', (s.hero.x + e.x) / 2, (s.hero.y + e.y) / 2);
    U.hurt(s, e, n * U.forca(s), { by: 'eq_roses', mena: 'tall', tro: true });
  }
  // L'han tocat
  function tocat(s) {
    const h = s.hero;
    h.inv += tret(s, 'pitral') / 10;
    const n = tret(s, 'davantal');
    if (n) U.blast(s, h.x, h.y, Q.davantal.r, n * U.forca(s), { by: 'eq_davantal', mena: 'foc', push: Q.davantal.push, tro: true });
  }
  // Ha de caure: la branca de corall l'aixeca, un cop. Retorna si ho ha fet
  function alca(s) {
    const n = tret(s, 'corall');
    if (!n || s.eq.alcat) return false;
    const h = s.hero;
    s.eq.alcat = true;
    h.hp = Math.max(1, Math.ceil((h.maxHp * n) / 100));
    h.inv = Q.corall.inv;
    diu(s, 'corall', h.x, h.y);
    U.blast(s, h.x, h.y, Q.corall.r, Q.corall.dmg, { by: 'fanal', push: Q.corall.push });
    s.events.push({ t: 'reviu', x: h.x, y: h.y });
    return true;
  }

  // Un cop acabat de fer (vegeu `fereix` a eixam-troballes.js: el fum, la neu i les reaccions piquen molts cops, i hi compten menys)
  function fereix(s, e, o) {
    if (e.dead || e.hp <= 0) return;
    const k = o.suau ? 0.25 : o.re ? 0.5 : 1;
    const v = tret(s, 'serp') / 100;
    if (v && s.rnd() < v * k && apunt(s, 'serp', Q.serp.cd)) {
      diu(s, 'serp', e.x, e.y);
      U.hurt(s, e, Q.serp.dmg * U.forca(s), { by: 'eq_serp', mena: 'veri', tro: true });
    }
    const g = tret(s, 'neu') / 100;
    if (g && !e.dead && s.rnd() < g * k && apunt(s, 'neu', Q.neu.cd)) {
      diu(s, 'neu', e.x, e.y);
      U.hurt(s, e, Q.neu.dmg * U.forca(s), { by: 'eq_neu', mena: 'glac', gel: Q.neu.T, tro: true });
    }
  }
  // Un enemic que ha mort
  function mata(s, e) {
    if (FOES[e.type].manso) return;
    const E = s.eq;
    const f = tret(s, 'brasa') / 100;
    if (f && E.focs.length < Q.brasa.max && s.rnd() < f) E.focs.push({ x: e.x, y: e.y, t: Q.brasa.triga });
    const n = tret(s, 'lluna');
    if (!n || ++E.morts < n) return;
    // La llàgrima va al més gros dels que hi ha a prop
    let g = null;
    U.near(s, s.hero.x, s.hero.y, Q.lluna.lluny, (o) => {
      if (!o.dead && !FOES[o.type].manso && (!g || o.hp > g.hp)) g = o;
    });
    if (!g) return void (E.morts = n - 1);
    E.morts = 0;
    E.llagrimes.push({ x: g.x, y: g.y, to: g.id, t: Q.lluna.triga });
    diu(s, 'lluna', g.x, g.y);
  }
  const corre = (s) => (s.eq && s.eq.llegues > s.t ? Q.llegues.v : 1);
  function obre(s) {
    const n = tret(s, 'llegues');
    if (!n) return;
    s.eq.llegues = s.t + n;
    diu(s, 'llegues', s.hero.x, s.hero.y);
  }
  function llanca(s) {
    const n = tret(s, 'campaneta');
    if (!n) return;
    s.hero.inv = Math.max(s.hero.inv, n);
    s.eq.guarda = s.t + n;
    diu(s, 'campaneta', s.hero.x, s.hero.y);
  }

  // A cada pas
  function pas(s, dt) {
    const E = s.eq;
    if (!E) return;
    const h = s.hero;
    if (E.focs.length) {
      const q = Q.brasa;
      for (const p of E.focs) if ((p.t -= dt) <= 0) U.blast(s, p.x, p.y, q.r, q.dmg * U.forca(s), { by: 'eq_brasa', mena: 'foc', push: q.push, tro: true });
      E.focs = E.focs.filter((p) => p.t > 0);
    }
    if (E.llagrimes.length) {
      const q = Q.lluna;
      for (const p of E.llagrimes) {
        const e = s.foes.find((f) => f.id === p.to && !f.dead);
        if (e) Object.assign(p, { x: e.x, y: e.y });
        if ((p.t -= dt) <= 0) U.blast(s, p.x, p.y, q.r, q.dmg * U.forca(s), { by: 'eq_lluna', mena: 'esperit', push: q.push, tro: true });
      }
      E.llagrimes = E.llagrimes.filter((p) => p.t > 0);
    }
    const n = tret(s, 'esclops');
    if (n && s.phase === 'joc') {
      const q = Q.esclops;
      if (h.walk) E.pas = Math.min(q.cada, E.pas + hyp(h.vx, h.vy) * dt);
      if (E.pas >= q.cada) {
        // S'espera que n'hi hagi algun a tocar
        let hi = false;
        U.near(s, h.x, h.y, q.r * 0.8, () => (hi = true));
        if (hi) {
          E.pas = 0;
          diu(s, 'esclops', h.x, h.y);
          U.blast(s, h.x, h.y, q.r, n * U.forca(s), { by: 'eq_esclops', mena: 'cop', push: q.push, stun: q.stun, tro: true });
        }
      }
    }
  }
  return { para, punxa, tocat, alca, fereix, mata, corre, obre, llanca, pas };
}
