// eixam-sala.js — La masmorra dels safirs: una sala a les fosques i tres minuts per emportar-se'n tants com es pugui. No hi ha portals, ni cap final, ni or,
// ni cofres. Els safirs són per terra, i els fanals apagats en donen un bon grapat a qui s'hi queda deu segons a tocar; els enemics només deixen
// experiència. Quan s'acaba el temps, o si l'heroi cau, s'emporta el que hagi aplegat.
import { SALA } from './eixam-dades.js';
import { hash } from './eixam-camp.js';

const TAU = Math.PI * 2;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

// El que en guarda la partida. safirs: els que porta. fanals: els que ha encès. F: els fanals que hi ha a la sala, encesos o no; t: la part que ja n'ha
// fet (d'1, encès). n: quants se n'han posat
export const nova = () => ({ safirs: 0, fanals: 0, F: [], n: 0 });
// Els que dona el fanal que toca encendre ara
export const donaFanal = (s) => SALA.fanal.dona[Math.min(s.sala.fanals, SALA.fanal.dona.length - 1)];
// Els segons que falten per encendre'l
export const falten = (f) => Math.ceil((1 - f.t) * SALA.fanal.temps - 1e-6);

// U: el que cal del motor (vegeu eixam.js): clar, atzar, blast, spawn, vora (un punt fora de la vista), mix
export function sala(U) {
  // Un fanal, a una certa distància de l'heroi i lluny dels altres
  function posa(s, an, d) {
    const q = s.sala;
    const r = U.atzar(s, 811, q.n++);
    let [x, y] = [0, 0];
    for (let k = 0; k < 8; k++) {
      [x, y] = U.clar(s, r, d, k ? r() * TAU : an);
      if (!q.F.some((f) => hyp(f.x - x, f.y - y) < SALA.fanal.sep)) break;
    }
    q.F.push({ id: s.ids++, x, y, t: 0, ple: false, crida: false });
  }
  function comenca(s) {
    const [a, b] = SALA.fanal.primers;
    const an = -Math.PI / 2 + (s.rnd() - 0.5) * 1.2;
    posa(s, an, a);
    posa(s, an + Math.PI * (0.75 + 0.5 * s.rnd()), b);
  }

  // Els safirs de terra que hi ha a prop: per a la mateixa llavor, sempre són al mateix lloc. Els que ja venen cap a l'heroi no es toquen
  function entorn(s) {
    const { casella: C, part, grossos } = SALA.terra;
    const h = s.hero;
    s.safirs = s.safirs.filter((o) => o.on || o.salta > 0);
    const i0 = Math.floor(h.x / C);
    const j0 = Math.floor(h.y / C);
    for (let i = i0 - 5; i <= i0 + 5; i++) {
      for (let j = j0 - 8; j <= j0 + 8; j++) {
        const id = `s${i},${j}`;
        const k = hash(i, j, s.seed + 71);
        if (k > part || s.broken.has(id) || (Math.abs(i + 0.5) < 1 && Math.abs(j + 0.5) < 1)) continue;
        const x = (i + 0.15 + 0.7 * hash(i, j, s.seed + 72)) * C;
        const y = (j + 0.15 + 0.7 * hash(i, j, s.seed + 73)) * C;
        if (s.coses.some((c) => !c.trencada && Math.abs(c.cx - x) < c.a + c.r + 6 && Math.abs(c.cy - y) < c.r + 9)) continue;
        s.safirs.push({ id, x, y, n: k < part * grossos ? 3 : 1, on: false, sp: 0, salta: 0, vx: 0, vy: 0 });
      }
    }
  }

  function pas(s, dt) {
    if (s.phase !== 'joc') return;
    const q = s.sala;
    const h = s.hero;
    // Els fanals: s'omplen amb l'heroi a dins del cercle i, si en surt, tornen enrere a poc a poc
    for (const f of q.F) {
      if (f.ple) continue;
      f.prop = hyp(f.x - h.x, f.y - h.y) < SALA.fanal.r;
      const abans = f.t;
      f.t = Math.min(1, Math.max(0, f.t + (f.prop ? dt / SALA.fanal.temps : -dt / SALA.fanal.perd)));
      if (f.prop && !f.crida) {
        // La claror els crida: en venen de tots cantons
        f.crida = true;
        for (let i = SALA.fanal.crida[0] + SALA.fanal.crida[1] * q.fanals; i > 0; i--) U.spawn(s, U.mix(s), ...U.vora(s));
        s.events.push({ t: 'campament', x: f.x, y: f.y });
      }
      if (f.t < 1) {
        if (f.prop && Math.floor(abans * SALA.fanal.temps) < Math.floor(f.t * SALA.fanal.temps)) s.events.push({ t: 'compta', n: falten(f), x: f.x, y: f.y });
        continue;
      }
      f.ple = true;
      const n = donaFanal(s);
      q.fanals++;
      s.encesos++;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + s.rnd() * 0.5;
        const v = 70 + 60 * s.rnd();
        s.safirs.push({ id: null, x: f.x, y: f.y - 8, n: 1, on: false, sp: 0, salta: 0.45 + 0.25 * s.rnd(), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 });
      }
      s.events.push({ t: 'campfet', x: f.x, y: f.y, n });
      U.blast(s, f.x, f.y, 95, 40, { by: 'fanal', push: 190 });
      const [a, b] = SALA.fanal.lluny;
      posa(s, Math.atan2(h.y - f.y, h.x - f.x) + (s.rnd() - 0.5) * 2.6, a + (b - a) * s.rnd());
    }
    // Els safirs: els que surten d'un fanal boten una mica; després, tots venen quan se'ls passa a prop
    const iman = SALA.terra.iman * s.st.mag;
    let got = 0;
    for (const o of s.safirs) {
      if (o.salta > 0) {
        o.salta -= dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.vx *= 1 - 3 * dt;
        o.vy *= 1 - 3 * dt;
        if (o.salta <= 0) o.on = true;
        continue;
      }
      const dx = h.x - o.x;
      const dy = h.y - 4 - o.y;
      const d = hyp(dx, dy) || 1;
      if (!o.on && d < iman) Object.assign(o, { on: true, sp: -40 });
      if (!o.on) continue;
      o.sp = Math.min(340, o.sp + 560 * dt);
      o.x += (dx / d) * o.sp * dt;
      o.y += (dy / d) * o.sp * dt;
      if (d > 8) continue;
      o.gone = true;
      if (o.id) s.broken.add(o.id);
      got += o.n;
    }
    if (!got) return;
    s.safirs = s.safirs.filter((o) => !o.gone);
    const n = Math.min(got, SALA.max - q.safirs);
    q.safirs += n;
    s.events.push({ t: 'safir', n, ple: q.safirs >= SALA.max });
  }

  return { comenca, posa, entorn, pas };
}
