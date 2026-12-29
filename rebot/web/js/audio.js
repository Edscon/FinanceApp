// audio.js — so i música sintetitzats amb WebAudio: cap fitxer de so.
// `createEngine(ctx)` funciona igual amb un AudioContext normal que amb un OfflineAudioContext (per a proves).

import { REACCIONS } from './eixam-dades.js';

const semi = (n) => 2 ** (n / 12);

// Cada zona té la seva tonalitat: la música i les notes dels rebots hi encaixen.
// chords: semitons respecte de `root`. scale: escala pentatònica per a melodies i rebots.
// voice: l'instrument de la melodia. motif: la frase pròpia de la zona, [pas del compàs (de 0 a 7), grau de l'escala];
// sona un compàs sí i un no (contra el cap final, a cada compàs i més greu). beat: el pols propi de la zona.
// amb: el so d'ambient (vegeu AMBIENT).
export const THEMES = {
  camp: { root: 146.83, bar: 6.4, scale: [0, 2, 4, 7, 9], chords: [[0, 7, 14, 16], [-7, 0, 9, 12], [-3, 4, 7, 12], [-5, 2, 7, 12]], pluck: 0.3, cut: 900, warm: true, voice: 'pluck', motif: [[0, 2], [2, 4], [4, 5], [6, 4]], amb: 'foc' },
  cripta: { root: 110, bar: 6.4, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 15, 19], [-4, 3, 12, 19], [5, 12, 17, 20], [-5, 7, 14, 19]], pluck: 0.34, cut: 720, voice: 'bell', motif: [[0, 4], [3, 2], [4, 3], [6, 0]], beat: 'cor', amb: 'gotes' },
  pantà: { root: 146.83, bar: 7.2, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 15, 19], [-2, 5, 14, 17], [-7, 0, 8, 12], [0, 7, 12, 15]], pluck: 0.3, cut: 620, voice: 'reed', motif: [[0, 0], [2, 2], [3, 1], [6, 3]], amb: 'aiguamoll' },
  taller: { root: 130.81, bar: 5.8, scale: [0, 2, 3, 7, 9], chords: [[0, 7, 14, 15], [-3, 4, 7, 12], [5, 12, 14, 21], [-5, 2, 7, 14]], pluck: 0.4, cut: 900, voice: 'pick', motif: [[0, 4], [1, 2], [2, 4], [4, 6], [6, 2]], beat: 'pas', amb: 'rellotge' },
  maquina: { root: 103.83, bar: 5.4, scale: [0, 2, 3, 7, 8], chords: [[0, 7, 15, 19], [-4, 3, 12, 14], [3, 10, 15, 20], [-5, 2, 11, 14]], pluck: 0.36, cut: 860, voice: 'bell', motif: [[0, 0], [2, 3], [4, 4], [6, 3]], beat: 'enclusa', amb: 'maquina' },
  vetlla: { root: 123.47, bar: 5.2, scale: [0, 3, 5, 7, 10], chords: [[0, 7, 12, 15], [-4, 3, 8, 15], [-2, 5, 10, 14], [-5, 2, 7, 10]], pluck: 0.36, cut: 860, voice: 'pluck', motif: [[0, 0], [1, 2], [2, 3], [4, 4], [6, 2]], beat: 'cor', amb: 'nit' },
  campanar: { root: 116.54, bar: 6, scale: [0, 2, 3, 7, 10], chords: [[0, 7, 14, 19], [-2, 5, 10, 17], [3, 10, 15, 22], [-5, 2, 10, 14]], pluck: 0.32, cut: 980, voice: 'bell', motif: [[0, 4], [2, 3], [4, 1], [6, 0]], beat: 'cor', amb: 'altura' },
  fons: { root: 98, bar: 7.6, scale: [0, 1, 5, 7, 8], chords: [[0, 7, 12, 15], [-4, 3, 8, 15], [1, 8, 13, 17], [-2, 5, 10, 13]], pluck: 0.3, cut: 760, voice: 'bell', motif: [[0, 1], [4, 0]], beat: 'pas', amb: 'buit' },
  geoda: { root: 123.47, bar: 6.8, scale: [0, 2, 5, 7, 9], chords: [[0, 7, 14, 17], [-5, 2, 9, 14], [5, 12, 14, 21], [-2, 5, 12, 17]], pluck: 0.36, cut: 1000, voice: 'glass', motif: [[0, 5], [1, 7], [2, 6], [4, 8], [6, 5]], beat: 'arpegi', amb: 'cristalls' },
  hort: { root: 98, bar: 6, scale: [0, 2, 3, 7, 10], chords: [[0, 7, 15, 19], [-2, 5, 10, 17], [-4, 3, 8, 15], [-5, 2, 7, 14]], pluck: 0.36, cut: 760, voice: 'reed', motif: [[0, 4], [1, 5], [2, 4], [4, 2], [5, 3], [6, 0]], beat: 'pas', amb: 'tardor' },
  pont: { root: 87.31, bar: 6.2, scale: [0, 2, 3, 7, 9], chords: [[0, 7, 14, 15], [3, 10, 15, 19], [-2, 5, 10, 17], [-5, 2, 9, 14]], pluck: 0.34, cut: 820, voice: 'pluck', motif: [[0, 3], [2, 4], [3, 5], [4, 3], [6, 1]], beat: 'pas', amb: 'riu' },
  preso: { root: 92.5, bar: 6.6, scale: [0, 3, 5, 7, 8], chords: [[0, 7, 15, 19], [-4, 3, 8, 15], [5, 12, 15, 20], [-1, 6, 11, 14]], pluck: 0.3, cut: 700, voice: 'reed', motif: [[0, 3], [2, 4], [3, 3], [5, 1], [6, 0]], beat: 'pas', amb: 'masmorra' },
  brasa: { root: 82.41, bar: 5.6, scale: [0, 3, 5, 7, 10], chords: [[12, 19, 24, 27], [13, 20, 25, 29], [12, 19, 27, 31], [10, 17, 22, 25]], pluck: 0.4, cut: 820, voice: 'pick', motif: [[0, 0], [1, 0], [3, 2], [4, 3], [6, 2]], beat: 'enclusa', amb: 'forja' },
  far: { root: 110, bar: 5.4, scale: [0, 2, 3, 7, 8], chords: [[0, 7, 15, 19], [-4, 3, 8, 15], [3, 10, 15, 22], [-2, 5, 10, 17], [0, 7, 14, 15], [-4, 3, 8, 12], [5, 12, 15, 20], [-5, 2, 11, 14]], pluck: 0.26, cut: 900, voice: 'bell', motif: [[0, 4], [2, 5], [3, 4], [4, 2], [6, 1]], beat: 'cor', amb: 'mar' },
};

function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createEngine(ctx) {
  const sr = ctx.sampleRate;
  // Sortida: un compressor suau evita que res saturi
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -16;
  out.knee.value = 14;
  out.ratio.value = 5;
  out.attack.value = 0.004;
  out.release.value = 0.22;
  // Un marge al final: amb música, ambient i uns quants cops forts alhora, els pics no arriben al límit
  const master = ctx.createGain();
  master.gain.value = 0.82;
  out.connect(master);
  master.connect(ctx.destination);
  const mk = (v, dest) => {
    const g = ctx.createGain();
    g.gain.value = v;
    if (dest) g.connect(dest);
    return g;
  };
  const SFXV = 1.4;
  const sfxBus = mk(SFXV, out);
  const MUS = 0.26; // la música queda per sota dels efectes
  const musBus = mk(MUS, out);
  const AMB = 1; // i l'ambient, per sota de tot (els seus sons ja són fluixos)
  const ambBus = mk(AMB, out);

  // Soroll blanc i resposta de la reverberació (una cova fosca)
  const noiseBuf = ctx.createBuffer(1, sr * 2, sr);
  {
    const R = rng(7);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
  }
  const rev = ctx.createConvolver();
  {
    const len = Math.floor(sr * 2.8);
    const ir = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const R = rng(31 + c);
      const d = ir.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const k = 1 - i / len;
        lp += (R() * 2 - 1 - lp) * (0.12 + 0.5 * k);
        d[i] = lp * k ** 2.6;
      }
    }
    rev.buffer = ir;
  }
  rev.connect(mk(0.8, out));
  const sfxRev = mk(1, rev);
  const musRev = mk(1, rev);
  const ambRev = mk(1, rev);

  // ---------- Peces ----------

  const env = (g, t, a, d, peak) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };

  // Nota: oscil·lador amb caiguda. f1: freqüència final (lliscament).
  function tone(t, o) {
    const { type = 'sine', f, f1 = 0, dur = 0.15, vol = 0.3, a = 0.004, dest = sfxBus, send = 0, sendTo = sfxRev, detune = 0 } = o;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (f1) osc.frequency.exponentialRampToValueAtTime(f1, t + a + dur);
    if (detune) osc.detune.value = detune;
    const g = ctx.createGain();
    env(g, t, a, dur, vol);
    osc.connect(g);
    g.connect(dest);
    if (send) g.connect(mk(send, sendTo));
    osc.start(t);
    osc.stop(t + a + dur + 0.05);
  }

  // Soroll filtrat. f1: freqüència final del filtre.
  function noise(t, o) {
    const { dur = 0.2, vol = 0.3, type = 'lowpass', f = 1200, f1 = 0, q = 0.8, a = 0.003, dest = sfxBus, send = 0, sendTo = sfxRev } = o;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.setValueAtTime(f, t);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + a + dur);
    fl.Q.value = q;
    const g = ctx.createGain();
    env(g, t, a, dur, vol);
    src.connect(fl);
    fl.connect(g);
    g.connect(dest);
    if (send) g.connect(mk(send, sendTo));
    src.start(t, (t * 7.31) % 1.7);
    src.stop(t + a + dur + 0.05);
  }

  // Campana: parcials que no són harmònics
  function bell(t, f, vol = 0.2, long = 1, dest = sfxBus, sendTo = sfxRev) {
    const P = [[1, 1, 1.5], [2, 0.55, 1.1], [2.76, 0.38, 0.8], [5.4, 0.2, 0.45], [8.93, 0.08, 0.25]];
    for (const [k, amp, d] of P) tone(t, { f: f * k, dur: d * long, vol: vol * amp, a: 0.003, dest, send: 0.5, sendTo });
  }

  // ---------- Efectes ----------

  let key = THEMES.cripta;
  // Nota número n de l'escala de la zona (els rebots van pujant)
  const note = (n, oct = 1) => {
    const sc = key.scale;
    const k = Math.max(0, Math.min(n, 14));
    let f = key.root * oct * semi(sc[k % sc.length] + 12 * Math.floor(k / sc.length));
    while (f < 196) f *= 2;
    while (f > 1700) f /= 2;
    return f;
  };

  const boom = (t, k = 1) => {
    noise(t, { f: 2400, f1: 110, dur: 0.5 * k, vol: 0.6 * k, send: 0.3 });
    tone(t, { f: 115, f1: 36, dur: 0.5 * k, vol: 0.7 * k });
  };
  const shing = (t, vol = 0.2) => {
    noise(t, { type: 'bandpass', f: 5200, q: 3, dur: 0.09, vol });
    tone(t, { type: 'triangle', f: 2300, f1: 1400, dur: 0.06, vol: vol * 0.4 });
  };
  const chime = (t, freqs, gap = 0.08, vol = 0.14) => freqs.forEach((f, i) => bell(t + i * gap, f, vol, 0.8));

  const SFX = {
    launch: (t, o) => {
      const p = o.power ?? 1;
      noise(t, { type: 'bandpass', f: 480, f1: 1500 + 1100 * p, q: 0.9, dur: 0.1 + 0.08 * p, vol: 0.12 + 0.14 * p });
      tone(t, { f: 130 + 30 * p, f1: 85, dur: 0.09, vol: 0.2 + 0.1 * p });
      // A tota força, la fona espetega
      if (p > 0.85) noise(t + 0.01, { type: 'highpass', f: 3600, dur: 0.04, vol: 0.09 });
    },
    // k: força del rebot, de 0 a 1. Els rebots forts tenen un cop greu a sota.
    bounce: (t, o) => {
      const k = o.k ?? 0.7;
      tone(t, { type: 'triangle', f: note(o.n ?? 0), dur: 0.13 + k * 0.06, vol: 0.11 + k * 0.12, send: 0.3 });
      noise(t, { type: 'highpass', f: 3000, dur: 0.025, vol: 0.03 + k * 0.06 });
      if (k > 0.55) tone(t, { f: 120, f1: 60, dur: 0.07, vol: (k - 0.55) * 0.5 });
    },
    // f: força del cop, de 0 a 1. Un cop fort és més greu, més llarg i més ple.
    hit: (t, o) => {
      const f = o.f ?? 0.6;
      tone(t, { f: 205 - f * 40, f1: 74 - f * 16, dur: 0.08 + f * 0.06, vol: 0.26 + f * 0.24 });
      tone(t, { type: 'triangle', f: 430, f1: 170, dur: 0.07, vol: 0.12 + f * 0.12 });
      noise(t, { f: 700 + f * 500, dur: 0.05 + f * 0.04, vol: 0.14 + f * 0.16 });
      tone(t, { type: 'triangle', f: note(o.n ?? 0), dur: 0.16 + f * 0.08, vol: 0.11 + f * 0.09, send: 0.3 });
    },
    // Ratxa de rebots: una escala que puja, més llarga com més alta és la ratxa (k: 1, 2 o 3)
    streak: (t, o) => {
      const k = o.k ?? 1;
      for (let i = 0; i < 2 + k; i++) bell(t + i * 0.055, note(4 + k * 2 + i), 0.05 + k * 0.012, 0.5 + k * 0.12);
      noise(t, { type: 'highpass', f: 5200, dur: 0.12 + k * 0.05, vol: 0.03 + k * 0.012, a: 0.02 });
    },
    // Tornar a llançar: una bufada que puja i un acord curt, més agut com més embranzides seguides
    embranzida: (t, o) => {
      const k = o.k ?? 1;
      noise(t, { type: 'bandpass', f: 420, f1: 2600 + k * 300, dur: 0.24, vol: 0.13, q: 1.1, a: 0.05 });
      for (let i = 0; i < 3; i++) bell(t + 0.05 + i * 0.05, note(2 + k + i * 2), 0.075, 0.5);
    },
    soft: (t) => {
      tone(t, { f: 150, f1: 70, dur: 0.08, vol: 0.2 });
      noise(t, { f: 700, dur: 0.05, vol: 0.12 });
    },
    clank: (t) => {
      tone(t, { type: 'square', f: 1250, dur: 0.05, vol: 0.07 });
      tone(t, { type: 'square', f: 1873, dur: 0.07, vol: 0.05 });
      noise(t, { type: 'bandpass', f: 3200, q: 4, dur: 0.05, vol: 0.22 });
      tone(t, { f: 170, f1: 80, dur: 0.07, vol: 0.25 });
    },
    bonk: (t) => {
      tone(t, { f: 125, f1: 52, dur: 0.14, vol: 0.5 });
      tone(t, { type: 'triangle', f: 310, f1: 130, dur: 0.09, vol: 0.2 });
      noise(t, { f: 700, dur: 0.06, vol: 0.28 });
    },
    kill: (t, o) => {
      noise(t, { type: 'bandpass', f: 720, f1: 170, q: 1.2, dur: 0.22, vol: 0.42 });
      tone(t, { f: 140, f1: 44, dur: 0.2, vol: 0.45 });
      // Amb ratxa, l'enemic cau amb la nota que toca: com més rebots, més aguda
      if (o.n >= 3) bell(t + 0.02, note(Math.min(12, o.n)), 0.05, 0.6);
      if (o.big) boom(t + 0.03, 1.1);
    },
    fall: (t) => tone(t, { f: 520, f1: 90, dur: 0.4, vol: 0.16 }),
    smash: (t) => {
      noise(t, { type: 'highpass', f: 2200, dur: 0.12, vol: 0.26 });
      tone(t, { type: 'triangle', f: 900, f1: 480, dur: 0.05, vol: 0.1 });
      for (let i = 0; i < 3; i++) tone(t + 0.03 + i * 0.035, { f: 2300 + ((i * 577) % 1400), dur: 0.05, vol: 0.05 });
    },
    // Un enemic fort a mitja vida: el cruixit del que se li trenca i un bram curt
    ferit: (t) => {
      noise(t, { type: 'bandpass', f: 1500, f1: 420, q: 1.1, dur: 0.11, vol: 0.4 });
      noise(t + 0.05, { type: 'highpass', f: 2600, dur: 0.05, vol: 0.18 });
      tone(t + 0.04, { type: 'sawtooth', f: 118, f1: 62, dur: 0.34, vol: 0.13 });
      tone(t, { f: 150, f1: 58, dur: 0.12, vol: 0.34 });
    },
    // Carbassa: un cop buit, més greu com més fort; i com rebenta
    carbassa: (t, o) => {
      const k = o.k ?? 0.6;
      tone(t, { f: 230 - k * 50, f1: 92, dur: 0.13, vol: 0.18 + k * 0.3 });
      tone(t, { type: 'triangle', f: 410, f1: 240, dur: 0.05, vol: 0.05 + k * 0.08 });
      noise(t, { type: 'bandpass', f: 620, q: 1.6, dur: 0.05, vol: 0.08 + k * 0.14 });
    },
    xof: (t) => {
      tone(t, { f: 170, f1: 60, dur: 0.16, vol: 0.42 });
      noise(t, { type: 'bandpass', f: 1300, f1: 380, q: 0.9, dur: 0.2, vol: 0.4 });
      for (let i = 0; i < 4; i++) noise(t + 0.06 + i * 0.04, { type: 'bandpass', f: 900 + ((i * 431) % 700), q: 3, dur: 0.03, vol: 0.12 });
    },
    // El Porquet topa amb la paret i l'olla li cau als ulls
    olla: (t) => {
      tone(t, { f: 130, f1: 60, dur: 0.12, vol: 0.36 });
      for (const [k, amp, d] of [[1, 0.13, 0.5], [2.76, 0.07, 0.3], [5.4, 0.035, 0.18]]) tone(t + 0.02, { f: 610 * k, dur: d, vol: amp, a: 0.002, send: 0.4 });
      noise(t, { type: 'bandpass', f: 2600, q: 3, dur: 0.05, vol: 0.2 });
    },
    // La Mandràgora: compta un rebot (left: els que li queden de paciència) i, quan no en pot més, crida
    compta: (t, o) => tone(t, { type: 'triangle', f: 520 + (3 - (o.left ?? 2)) * 110, f1: 480 + (3 - (o.left ?? 2)) * 100, dur: 0.09, vol: 0.1, a: 0.006 }),
    crit: (t) => {
      for (const [f, d] of [[1040, 0], [1108, 0.012], [1568, 0.02]]) tone(t + d, { type: 'sawtooth', f: f * 0.72, f1: f, dur: 0.5, vol: 0.085, a: 0.03, send: 0.5 });
      noise(t, { type: 'bandpass', f: 2300, f1: 3400, q: 1.1, dur: 0.5, vol: 0.34, a: 0.03, send: 0.4 });
      tone(t + 0.42, { type: 'sawtooth', f: 900, f1: 260, dur: 0.3, vol: 0.05 });
    },
    // El Pont: la fusta i els fils de la Titella, la campana, la pedra que cau al buit i les monedes que canvien de mans
    fils: (t) => {
      tone(t, { type: 'triangle', f: 540, f1: 1080, dur: 0.07, vol: 0.12 });
      for (let i = 0; i < 3; i++) noise(t + 0.05 + i * 0.035, { type: 'bandpass', f: 1500 + ((i * 521) % 900), q: 6, dur: 0.03, vol: 0.2 });
    },
    dong: (t) => {
      bell(t, 233, 0.19, 1.3);
      tone(t, { f: 116.5, dur: 0.7, vol: 0.2 });
      noise(t, { type: 'bandpass', f: 2400, q: 3, dur: 0.04, vol: 0.14 });
    },
    runa: (t) => {
      noise(t, { f: 1500, f1: 120, dur: 0.4, vol: 0.55, send: 0.3 });
      tone(t, { f: 105, f1: 38, dur: 0.36, vol: 0.55 });
      for (let i = 0; i < 7; i++) noise(t + 0.12 + i * 0.075, { type: 'bandpass', f: 1300 - i * 120, q: 4, dur: 0.05, vol: 0.2 - i * 0.022, send: 0.6 });
    },
    peatge: (t, o) => {
      const up = o.back ? 1 : -1;
      for (let i = 0; i < 3; i++) tone(t + i * 0.055, { f: 1760 * semi(up * i * 3), dur: 0.09, vol: 0.1, send: 0.2 });
      noise(t + 0.15, { type: 'bandpass', f: 1900, q: 4, dur: 0.04, vol: 0.18 });
    },
    // Trobades: una arma que surt de les punxes, la Dispesera que bressola i la Fornal que pica
    desenfunda: (t) => {
      noise(t, { type: 'bandpass', f: 1800, f1: 6200, q: 5, dur: 0.24, vol: 0.32, a: 0.05, send: 0.3 });
      bell(t + 0.2, 1318, 0.09, 0.7);
      bell(t + 0.21, 1976, 0.04, 0.5);
    },
    son: (t) => {
      [392, 330, 262, 294, 196].forEach((f, i) => bell(t + i * 0.19, f, 0.1, 1.1));
      noise(t, { type: 'lowpass', f: 420, dur: 1, vol: 0.09, a: 0.4 });
    },
    enclusa: (t) => {
      for (const [d, v] of [[0, 1], [0.26, 0.7], [0.4, 1]]) {
        noise(t + d, { type: 'bandpass', f: 3100, q: 4, dur: 0.05, vol: 0.34 * v, send: 0.3 });
        bell(t + d, 1108, 0.13 * v, 0.6);
        bell(t + d, 1661, 0.06 * v, 0.4);
      }
      noise(t + 0.42, { f: 900, f1: 200, dur: 0.4, vol: 0.2, a: 0.03 });
    },
    // La Presó: trinquets i el cop de la reixa, la cadena, l'argolla que es tanca, la vida que se'n va, la clau i les gàbies
    reixa: (t, o) => {
      const n = o.open ? 5 : 3;
      for (let i = 0; i < n; i++) noise(t + i * 0.036, { type: 'bandpass', f: 2700 - i * 230, q: 7, dur: 0.03, vol: 0.17 });
      const e = t + n * 0.036;
      tone(e, { type: 'triangle', f: o.big ? 230 : 330, f1: o.big ? 120 : 210, dur: 0.13, vol: o.big ? 0.3 : 0.17 });
      noise(e, { type: 'bandpass', f: 1500, f1: 650, q: 2.2, dur: 0.12, vol: o.big ? 0.5 : 0.28, send: 0.35 });
    },
    cadena: (t, o) => {
      for (let i = 0, n = o.drag ? 10 : 6; i < n; i++) noise(t + i * (o.drag ? 0.034 : 0.026), { type: 'bandpass', f: 2900 + ((i * 733) % 1500), q: 8, dur: 0.035, vol: 0.2 });
    },
    grillo: (t) => {
      SFX.cadena(t, {});
      noise(t + 0.15, { type: 'bandpass', f: 1900, q: 3, dur: 0.06, vol: 0.4, send: 0.3 });
      tone(t + 0.15, { type: 'square', f: 392, f1: 294, dur: 0.06, vol: 0.09 });
    },
    xucla: (t) => {
      tone(t, { f: 330, f1: 880, dur: 0.3, vol: 0.09, a: 0.1, send: 0.4 });
      noise(t, { type: 'bandpass', f: 700, f1: 2200, q: 1.6, dur: 0.3, vol: 0.13, a: 0.1 });
    },
    clau: (t) => {
      noise(t, { f: 1700, f1: 130, dur: 0.24, vol: 0.55, send: 0.25 });
      tone(t, { f: 120, f1: 42, dur: 0.26, vol: 0.55 });
      bell(t + 0.01, 622, 0.07, 0.5);
    },
    gabies: (t) => {
      for (let i = 0; i < 3; i++) {
        noise(t + i * 0.05, { type: 'bandpass', f: 1300 + i * 260, q: 2, dur: 0.1, vol: 0.3, send: 0.3 });
        tone(t + i * 0.05, { type: 'triangle', f: 260 + i * 44, f1: 170, dur: 0.11, vol: 0.16 });
      }
      noise(t + 0.03, { f: 700, f1: 110, dur: 0.3, vol: 0.5 });
    },
    // L'Espantall: la forca que xiula, els corbs que es deixen caure i les llavors que broten
    forca: (t) => {
      for (let i = 0; i < 3; i++) noise(t + i * 0.03, { type: 'bandpass', f: 900 + i * 500, f1: 3400 + i * 300, q: 2.2, dur: 0.17, vol: 0.26 });
      tone(t + 0.12, { f: 150, f1: 60, dur: 0.14, vol: 0.34 });
    },
    corbs: (t) => {
      for (let i = 0; i < 4; i++) {
        const f = 560 + ((i * 97) % 160);
        tone(t + i * 0.075, { type: 'sawtooth', f, f1: f * 0.7, dur: 0.14, vol: 0.075, a: 0.012, send: 0.3 });
        noise(t + i * 0.075, { type: 'bandpass', f: 1700, q: 1.6, dur: 0.09, vol: 0.14, a: 0.01 });
      }
    },
    brot: (t) => {
      noise(t, { f: 420, f1: 160, dur: 0.16, vol: 0.3 });
      tone(t + 0.04, { f: 170, f1: 330, dur: 0.12, vol: 0.18 });
    },
    boom: (t) => boom(t, 1),
    brake: (t) => {
      tone(t, { f: 165, f1: 58, dur: 0.1, vol: 0.4 });
      noise(t, { f: 950, dur: 0.08, vol: 0.24 });
    },
    gir: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 3800, q: 2, dur: 0.13, vol: 0.42 });
      tone(t, { type: 'triangle', f: 520, f1: 1040, dur: 0.1, vol: 0.1 });
    },
    aleteig: (t) => {
      for (let i = 0; i < 3; i++) noise(t + i * 0.06, { type: 'bandpass', f: 1500 + i * 300, q: 1.4, dur: 0.05, vol: 0.32 });
    },
    // Cremallot: la flama s'encén (un buf curt) i, després, esclata
    metxa: (t) => {
      noise(t, { type: 'bandpass', f: 2600, f1: 900, q: 1.2, dur: 0.12, vol: 0.3 });
      tone(t, { type: 'triangle', f: 700, f1: 1100, dur: 0.09, vol: 0.09 });
    },
    flama: (t) => {
      boom(t, 0.7);
      bell(t + 0.02, note(9), 0.07, 0.4);
    },
    // La Víbria: agafa aire i el foc surt amb un bram
    alenada: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 300, q: 1.2, dur: 0.1, vol: 0.16, a: 0.05 });
      noise(t + 0.06, { type: 'lowpass', f: 420, f1: 1900, q: 0.7, dur: 0.72, vol: 0.5, a: 0.08, send: 0.16 });
      noise(t + 0.1, { type: 'bandpass', f: 2600, f1: 1500, q: 0.8, dur: 0.5, vol: 0.14, a: 0.1 });
      tone(t + 0.04, { type: 'sawtooth', f: 74, f1: 46, dur: 0.6, vol: 0.2, a: 0.05 });
      tone(t + 0.05, { f: 92, f1: 40, dur: 0.5, vol: 0.34 });
    },
    // El Cérvol: el fil de llum que xiula i l'estrebada
    estrebada: (t) => {
      noise(t, { type: 'bandpass', f: 3200, f1: 700, q: 2.4, dur: 0.2, vol: 0.34 });
      tone(t + 0.05, { type: 'triangle', f: 420, f1: 180, dur: 0.14, vol: 0.14 });
    },
    // Escuder: surt de l'armadura d'un bot; la ferralla que cau, i quan se la torna a posar
    salt: (t) => {
      tone(t, { type: 'triangle', f: 380, f1: 900, dur: 0.12, vol: 0.16 });
      noise(t, { type: 'bandpass', f: 2400, q: 3, dur: 0.06, vol: 0.26 });
      tone(t + 0.02, { type: 'square', f: 1210, dur: 0.08, vol: 0.04 });
    },
    ferralla: (t) => {
      for (let i = 0; i < 6; i++) {
        const at = t + i * 0.055 + (i % 2) * 0.012;
        noise(at, { type: 'bandpass', f: 1500 + ((i * 911) % 2600), q: 5, dur: 0.07, vol: 0.3 - i * 0.03 });
        tone(at, { type: 'square', f: 640 + ((i * 377) % 900), dur: 0.06, vol: 0.04 });
      }
      tone(t, { f: 140, f1: 60, dur: 0.16, vol: 0.3 });
    },
    vestir: (t) => {
      for (let i = 0; i < 3; i++) {
        noise(t + i * 0.05, { type: 'bandpass', f: 1700 + i * 500, q: 4, dur: 0.05, vol: 0.24 });
        tone(t + i * 0.05, { type: 'square', f: 900 + i * 260, dur: 0.05, vol: 0.035 });
      }
    },
    passos: (t) => {
      for (let i = 0; i < 3; i++) {
        noise(t + i * 0.1, { type: 'bandpass', f: 1300, q: 3, dur: 0.05, vol: 0.16 });
        tone(t + i * 0.1, { f: 110, f1: 60, dur: 0.07, vol: 0.2 });
      }
    },
    // Carter: el paper que talla l'aire, el cop sec en clavar-se i quan li torna a la mà
    carta: (t, o) => {
      noise(t, { type: 'bandpass', f: o.back ? 2200 : 1500, f1: o.back ? 1200 : 4200, q: 2, dur: 0.16, vol: 0.3 });
      tone(t, { type: 'triangle', f: o.back ? 760 : 520, f1: o.back ? 420 : 980, dur: 0.1, vol: 0.07 });
    },
    clavat: (t) => {
      tone(t, { type: 'triangle', f: 420, f1: 210, dur: 0.06, vol: 0.2 });
      noise(t, { type: 'bandpass', f: 1900, q: 2, dur: 0.035, vol: 0.24 });
    },
    paper: (t) => {
      noise(t, { type: 'highpass', f: 2600, dur: 0.05, vol: 0.16 });
      tone(t + 0.02, { f: note(5), dur: 0.09, vol: 0.09 });
    },
    quake: (t) => {
      tone(t, { f: 96, f1: 30, dur: 0.6, vol: 0.75 });
      noise(t, { f: 520, f1: 80, dur: 0.6, vol: 0.55, send: 0.3 });
      noise(t, { type: 'bandpass', f: 950, f1: 220, q: 0.8, dur: 0.4, vol: 0.3 });
    },
    burst: (t) => {
      noise(t, { type: 'bandpass', f: 1400, f1: 500, q: 1, dur: 0.2, vol: 0.25, send: 0.3 });
      bell(t, note(7), 0.08, 0.5);
    },
    // Els artefactes que s'obren jugant: les abelles, l'òliba que es llança, el glaç que esclata, la glaçada i el rellotge que s'atura
    brunzit: (t) => {
      tone(t, { type: 'sawtooth', f: 196, f1: 232, dur: 0.2, vol: 0.03, a: 0.05 });
      tone(t + 0.02, { type: 'sawtooth', f: 203, f1: 188, dur: 0.24, vol: 0.026, a: 0.05 });
    },
    oliba: (t) => {
      noise(t, { type: 'bandpass', f: 2700, f1: 1500, q: 3, dur: 0.26, vol: 0.15, a: 0.03, send: 0.5 });
      tone(t, { type: 'sawtooth', f: 1480, f1: 980, dur: 0.24, vol: 0.016, a: 0.03, send: 0.5 });
      noise(t + 0.14, { type: 'bandpass', f: 500, f1: 1500, q: 1, dur: 0.18, vol: 0.26 });
    },
    urpes: (t) => {
      noise(t, { type: 'bandpass', f: 2100, f1: 900, q: 1.6, dur: 0.08, vol: 0.28 });
      tone(t, { f: 190, f1: 70, dur: 0.12, vol: 0.3 });
    },
    glac: (t) => {
      noise(t, { type: 'highpass', f: 4800, dur: 0.07, vol: 0.14, send: 0.3 });
      for (let i = 0; i < 3; i++) tone(t + i * 0.022, { f: 2350 + ((i * 787) % 1200), dur: 0.09 - i * 0.015, vol: 0.05, a: 0.002, send: 0.4 });
    },
    glacada: (t) => {
      noise(t, { type: 'highpass', f: 6400, f1: 2600, dur: 0.6, vol: 0.12, a: 0.06, send: 0.5 });
      [2637, 2093, 1760, 1318.5].forEach((f, i) => bell(t + 0.05 + i * 0.07, f, 0.045, 0.9));
      tone(t, { f: 140, f1: 60, dur: 0.4, vol: 0.2 });
    },
    atura: (t) => {
      // tic, tac… cada cop més a poc a poc, i prou
      [0, 0.1, 0.23, 0.4].forEach((d, i) => noise(t + d, { type: 'bandpass', f: i % 2 ? 2500 : 3300, q: 9, dur: 0.03, vol: 0.34, send: 0.3 }));
      bell(t + 0.42, 392, 0.13, 1.2);
      tone(t + 0.42, { f: 98, dur: 0.6, vol: 0.2 });
    },
    zap: (t) => {
      noise(t, { type: 'highpass', f: 4000, dur: 0.05, vol: 0.22 });
      tone(t, { type: 'square', f: 1800, f1: 900, dur: 0.05, vol: 0.05 });
    },
    coin: (t) => {
      tone(t, { f: 1568, dur: 0.05, vol: 0.11 });
      tone(t + 0.05, { f: 2093, dur: 0.1, vol: 0.11, send: 0.2 });
    },
    spark: (t) => chime(t, [1318.5, 1975.5], 0.07, 0.06),
    banya: (t, o) => tone(t, { type: 'triangle', f: 880 * semi([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, (o.n ?? 1) - 1)]), dur: 0.12, vol: 0.06, send: 0.5 }),
    hurt: (t) => {
      tone(t, { type: 'sawtooth', f: 330, f1: 66, dur: 0.28, vol: 0.2 });
      tone(t, { f: 110, f1: 45, dur: 0.25, vol: 0.5 });
      noise(t, { type: 'bandpass', f: 520, q: 1, dur: 0.14, vol: 0.3 });
    },
    block: (t) => {
      tone(t, { type: 'triangle', f: 700, dur: 0.09, vol: 0.24, send: 0.3 });
      noise(t, { type: 'bandpass', f: 2500, q: 3, dur: 0.05, vol: 0.22 });
    },
    heal: (t) => [4, 6, 8].forEach((n, i) => tone(t + i * 0.075, { f: note(n), dur: 0.3, vol: 0.14, send: 0.5 })),
    bump: (t) => {
      tone(t, { f: 260, f1: 540, dur: 0.16, vol: 0.24 });
      tone(t, { f: 390, f1: 800, dur: 0.16, vol: 0.09 });
    },
    // Atacs dels enemics
    bite: (t) => {
      noise(t, { type: 'bandpass', f: 1800, q: 1.5, dur: 0.06, vol: 0.42 });
      tone(t, { type: 'square', f: 220, f1: 105, dur: 0.08, vol: 0.1 });
    },
    slam: (t) => boom(t, 0.75),
    // El Fil perfecte: una fulla que surt volant
    fil: (t) => {
      noise(t, { type: 'bandpass', f: 3400, f1: 900, q: 1.1, dur: 0.24, vol: 0.2 });
      tone(t, { type: 'triangle', f: 2100, f1: 1500, dur: 0.2, vol: 0.07 });
      bell(t + 0.01, 2640, 0.05, 0.35);
    },
    beam: (t) => {
      tone(t, { type: 'sawtooth', f: 880, f1: 170, dur: 0.3, vol: 0.17 });
      tone(t, { f: 1760, f1: 340, dur: 0.3, vol: 0.09 });
      noise(t, { type: 'highpass', f: 3000, dur: 0.2, vol: 0.08 });
    },
    lob: (t) => {
      tone(t, { f: 720, f1: 240, dur: 0.2, vol: 0.13 });
      noise(t + 0.2, { f: 1400, f1: 300, dur: 0.18, vol: 0.34 });
    },
    // La Geoda. n: quants cristalls s'han trencat seguits: cada un, una mica més agut
    vidre: (t, o) => {
      const f = 1180 * 2 ** (Math.min(14, o.n ?? 0) / 12) * (o.or ? 1.25 : 1);
      noise(t, { type: 'highpass', f: 4200, dur: 0.07, vol: 0.1 });
      for (const [k, d, v] of [[1, 0, 0.09], [1.5, 0.018, 0.06], [2.38, 0.036, 0.04]]) tone(t + d, { type: 'triangle', f: f * k, dur: 0.16, vol: v, a: 0.002, send: 0.35 });
      if (o.or) bell(t + 0.03, f * 1.5, 0.06, 0.5);
    },
    brotvidre: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 2600, q: 1.6, dur: 0.16, vol: 0.09 });
      for (const [f, d] of [[1400, 0.04], [1860, 0.09], [2480, 0.14]]) tone(t + d, { type: 'triangle', f, dur: 0.12, vol: 0.03, send: 0.4 });
    },
    // La forca del Diapasó: una nota neta que batega. fort: quan ja fa cantar els cristalls
    forqueta: (t, o) => {
      const v = o.fort ? 0.11 : 0.055;
      noise(t, { type: 'bandpass', f: 3000, q: 3, dur: 0.03, vol: v });
      for (const d of [0, 14]) tone(t, { f: 523, dur: o.fort ? 1.3 : 0.7, vol: v, a: 0.006, detune: d, send: 0.5 });
      if (o.fort) tone(t, { f: 1567, dur: 0.8, vol: 0.03, send: 0.5 });
    },
    // El cant de la Goja i de la Mirallera: dues veus que pugen i tornen a baixar. curt: només l'arrencada
    cant: (t, o) => {
      const L = o.curt ? [[587, 0]] : [[587, 0], [784, 0.34], [698, 0.72], [587, 1.1]];
      for (const [f, d] of L) {
        for (const q of [-7, 7]) tone(t + d, { f: f * 0.985, f1: f, dur: 0.46, vol: 0.055, a: 0.09, detune: q, send: 0.7 });
        tone(t + d, { type: 'triangle', f: f * 1.5, dur: 0.4, vol: 0.016, a: 0.12, send: 0.7 });
      }
    },
    toll: (t) => {
      bell(t, 196, 0.2, 1.5);
      tone(t, { f: 98, dur: 1, vol: 0.26 });
    },
    croak: (t) => {
      tone(t, { type: 'sawtooth', f: 162, f1: 104, dur: 0.22, vol: 0.16 });
      tone(t, { type: 'sawtooth', f: 171, f1: 110, dur: 0.22, vol: 0.16 });
    },
    spores: (t) => noise(t, { type: 'bandpass', f: 2400, f1: 800, q: 0.7, dur: 0.36, vol: 0.2, a: 0.05 }),
    roots: (t) => {
      noise(t, { f: 320, f1: 90, dur: 0.4, vol: 0.5 });
      for (let i = 0; i < 4; i++) noise(t + 0.03 + i * 0.07, { type: 'highpass', f: 2500, dur: 0.02, vol: 0.12 });
    },
    seeds: (t) => {
      for (let i = 0; i < 3; i++) tone(t + i * 0.07, { f: 520 - i * 40, f1: 300, dur: 0.12, vol: 0.12 });
    },
    spit: (t) => {
      noise(t, { type: 'bandpass', f: 1800, f1: 600, q: 2, dur: 0.16, vol: 0.3 });
      tone(t + 0.02, { f: 420, f1: 180, dur: 0.14, vol: 0.1 });
    },
    mend: (t) => [2, 5].forEach((n, i) => tone(t + i * 0.09, { type: 'triangle', f: note(n) * 0.5, dur: 0.34, vol: 0.1, send: 0.5 })),
    spikes: (t) => shing(t, 0.34),
    trap: (t) => shing(t, 0.22),
    summon: (t) => {
      tone(t, { type: 'sawtooth', f: 70, f1: 140, dur: 0.5, vol: 0.12, a: 0.2 });
      noise(t, { type: 'bandpass', f: 300, f1: 900, q: 1, dur: 0.5, vol: 0.12, a: 0.2, send: 0.3 });
    },
    dash: (t) => noise(t, { type: 'bandpass', f: 400, f1: 1400, q: 1, dur: 0.17, vol: 0.5 }),
    spawn: (t) => tone(t, { f: 260, f1: 520, dur: 0.12, vol: 0.12 }),
    // Sala i partida
    clear: (t) => {
      noise(t, { f: 260, dur: 0.5, vol: 0.26, a: 0.1 });
      bell(t + 0.05, note(5), 0.08, 0.9);
      bell(t + 0.2, note(7), 0.08, 1.1);
    },
    exit: (t) => noise(t, { type: 'bandpass', f: 1800, f1: 300, q: 0.8, dur: 0.3, vol: 0.4 }),
    // El mercader: la campaneta que porta penjada i quatre monedes
    mercat: (t) => {
      bell(t, 1174.7, 0.09, 0.9);
      bell(t + 0.13, 1568, 0.08, 1.1);
      bell(t + 0.3, 1174.7, 0.05, 0.8);
      SFX.coin(t + 0.42);
    },
    relic: (t) => chime(t, [1, 1.25, 1.5, 2].map((k) => key.root * 4 * k * (key.root < 100 ? 2 : 1)), 0.085, 0.075),
    revive: (t) => {
      tone(t, { f: 300, f1: 1200, dur: 0.5, vol: 0.12, a: 0.05, send: 0.5 });
      chime(t + 0.3, [note(7), note(9), note(12)], 0.09, 0.075);
    },
    dead: (t) => {
      tone(t, { type: 'triangle', f: 220, f1: 55, dur: 1, vol: 0.3, send: 0.6 });
      tone(t, { f: 110, f1: 40, dur: 0.9, vol: 0.4 });
    },
    victory: (t) => chime(t, [1, 1.25, 1.5, 2, 2.5].map((k) => 392 * k), 0.12, 0.09),
    // El viatge: queda un minut; els últims segons, d'un en un (k: de 0 a 1, com més a prop del final); cau el cap; el portal que s'alça, rasca i
    // s'encén; el pas a l'altra banda, i els punts que valen més
    minut: (t) => {
      for (const d of [0, 0.42]) {
        bell(t + d, 659.3, 0.11, 0.9);
        tone(t + d, { f: 110, f1: 82, dur: 0.24, vol: 0.24 });
      }
    },
    // L'Arena: el cofre que tiren a la sorra des de la grada
    caucofre: (t) => {
      noise(t, { type: 'bandpass', f: 1500, f1: 420, q: 1.2, dur: 0.16, vol: 0.1, a: 0.08 });
      tone(t + 0.14, { f: 118, f1: 46, dur: 0.24, vol: 0.5 });
      noise(t + 0.14, { f: 760, f1: 160, dur: 0.2, vol: 0.34, send: 0.2 });
      for (const [d, f] of [[0.2, 1480], [0.27, 1976], [0.33, 1661]]) bell(t + d, f, 0.05, 0.4);
    },
    // Els minicaps. El Gegant ve amb tabal i gralla, fa sonar la gralla abans de ballar i xiula a cada volta; la Cucafera fa petar les dents, estira la manxa
    // del coll i mossega; el Drac xiula com un coet abans d'esclatar. I quan un es queda sense alè, esbufega
    gegant: (t) => {
      for (const [d, v] of [[0, 0.5], [0.17, 0.26], [0.34, 0.5], [0.44, 0.26], [0.54, 0.26], [0.68, 0.62]]) {
        tone(t + d, { f: 132, f1: 72, dur: 0.17, vol: v });
        noise(t + d, { type: 'bandpass', f: 950, q: 1, dur: 0.03, vol: v * 0.32 });
      }
      [0, 4, 7, 5, 7].forEach((n, i) => SFX.gralla(t + 0.2 + i * 0.17, { n, curt: i < 4 }));
    },
    gralla: (t, o) => {
      const f = 587.3 * semi(o.n ?? 7);
      const dur = o.curt ? 0.13 : 0.42;
      for (const [k, v] of [[1, 0.05], [1.007, 0.042], [2, 0.022]]) tone(t, { type: 'sawtooth', f: f * k * 0.97, f1: f * k, dur, vol: v, a: 0.012, send: 0.3 });
      noise(t, { type: 'bandpass', f: 2600, q: 3, dur: dur * 0.8, vol: 0.05, a: 0.01 });
    },
    // El cavall de foc de l'Arnau: un renill, el galop que passa i la bufada de les flames. I el sac que cau, ple de monedes
    cavall: (t) => {
      noise(t, { f: 700, f1: 200, dur: 0.75, vol: 0.3, a: 0.12, send: 0.3 });
      for (let i = 0; i < 4; i++) for (const [d, v] of [[0, 0.3], [0.07, 0.22], [0.14, 0.34]]) {
        tone(t + 0.1 + i * 0.24 + d, { f: 150, f1: 58, dur: 0.09, vol: v });
        noise(t + 0.1 + i * 0.24 + d, { type: 'bandpass', f: 780, q: 1.4, dur: 0.03, vol: v * 0.5 });
      }
      for (const k of [1, 1.51]) tone(t, { type: 'sawtooth', f: 520 * k, f1: 250 * k, dur: 0.5, vol: 0.05, a: 0.03, send: 0.4 });
    },
    sac: (t) => {
      noise(t, { type: 'lowpass', f: 620, f1: 180, dur: 0.12, vol: 0.26, a: 0.003 });
      [0.03, 0.08, 0.12].forEach((d, i) => tone(t + d, { type: 'triangle', f: 1900 + 340 * i, f1: 1850 + 340 * i, dur: 0.09, vol: 0.05, a: 0.001, send: 0.3 }));
    },
    tabal: (t) => {
      for (const d of [0, 0.11, 0.22]) tone(t + d, { f: 140, f1: 70, dur: 0.14, vol: 0.34 });
      noise(t + 0.05, { type: 'bandpass', f: 420, f1: 1100, q: 1, dur: 0.3, vol: 0.24, a: 0.05 });
    },
    // Els trets de la 0.070: el xiscle de l'ocell i els planetes que s'alineen
    xiscle: (t) => {
      tone(t, { type: 'sawtooth', f: 1750, f1: 1180, dur: 0.24, vol: 0.035, a: 0.02, send: 0.5 });
      noise(t, { type: 'bandpass', f: 2700, f1: 1700, q: 5, dur: 0.24, vol: 0.1, a: 0.02, send: 0.4 });
    },
    alinea: (t) => {
      [0, 5, 9, 12, 17].forEach((n, i) => tone(t + i * 0.07, { type: 'triangle', f: 523.3 * semi(n), dur: 0.5, vol: 0.075, a: 0.004, send: 0.7 }));
      noise(t + 0.1, { type: 'bandpass', f: 3200, f1: 5200, q: 2, dur: 0.6, vol: 0.04, a: 0.2, send: 0.5 });
    },
    // Els de la 0.081: la fossa que s'obre, l'ànima que es beu, la sentència, la destral que cau, la poció que es trenca i l'encenser
    fossa: (t) => {
      noise(t, { type: 'lowpass', f: 520, f1: 110, dur: 0.6, vol: 0.36, a: 0.03 });
      tone(t + 0.05, { type: 'sawtooth', f: 73, f1: 55, dur: 0.7, vol: 0.05, a: 0.1, send: 0.6 });
      [0, 3, 6].forEach((n, i) => tone(t + 0.12 + i * 0.05, { type: 'triangle', f: 220 * semi(n), f1: 208 * semi(n), dur: 0.7, vol: 0.035, a: 0.15, send: 0.8 }));
    },
    beu: (t) => [0, 5, 12].forEach((n, i) => tone(t + i * 0.07, { type: 'triangle', f: 330 * semi(n), f1: 336 * semi(n), dur: 0.26, vol: 0.09, a: 0.01, send: 0.6 })),
    condemna: (t) => tone(t, { type: 'triangle', f: 165, f1: 156, dur: 0.4, vol: 0.13, a: 0.01, send: 0.6 }),
    destral: (t) => {
      noise(t, { type: 'lowpass', f: 1300, f1: 130, dur: 0.26, vol: 0.42, a: 0.002 });
      tone(t, { f: 110, f1: 48, dur: 0.22, vol: 0.38 });
      tone(t + 0.01, { type: 'triangle', f: 1660, f1: 1610, dur: 0.36, vol: 0.06, a: 0.002, send: 0.5 });
    },
    pocio: (t) => {
      noise(t, { type: 'bandpass', f: 5200, f1: 3000, q: 3, dur: 0.09, vol: 0.2, a: 0.001 });
      [0.05, 0.12, 0.18, 0.25].forEach((d, i) => tone(t + d, { f: 240 + 60 * i, f1: 620 + 130 * i, dur: 0.08, vol: 0.12 }));
    },
    pesta: (t) => {
      // L'encenser que gronxa: la cadena i el fum que en surt
      [0, 0.05, 0.11].forEach((d, i) => tone(t + d, { type: 'triangle', f: 2100 + 260 * i, f1: 2060 + 260 * i, dur: 0.12, vol: 0.04, a: 0.001, send: 0.6 }));
      noise(t + 0.06, { type: 'bandpass', f: 1800, f1: 700, q: 0.9, dur: 0.5, vol: 0.18, a: 0.1, send: 0.3 });
    },
    // Els de la 0.082: la llança que surt, els ossos que s'escampen, la ballesta, les espelmes que s'encenen i l'udol
    estocada: (t) => {
      noise(t, { type: 'bandpass', f: 700, f1: 3200, q: 1.3, dur: 0.14, vol: 0.26, a: 0.02 });
      tone(t + 0.07, { type: 'triangle', f: 1480, f1: 1440, dur: 0.22, vol: 0.05, a: 0.002, send: 0.4 });
    },
    ossos: (t) => {
      noise(t, { type: 'lowpass', f: 1500, f1: 260, dur: 0.16, vol: 0.32, a: 0.002 });
      [0, 0.04, 0.07, 0.12, 0.17, 0.25].forEach((d, i) => tone(t + d, { type: 'triangle', f: 880 - 70 * ((i * 3) % 5), f1: 560 - 40 * i, dur: 0.045, vol: 0.12, a: 0.001 }));
    },
    ballesta: (t) => {
      tone(t, { type: 'triangle', f: 310, f1: 120, dur: 0.09, vol: 0.26, a: 0.001 });
      noise(t, { type: 'bandpass', f: 2600, f1: 900, q: 1, dur: 0.05, vol: 0.24, a: 0.001 });
      noise(t + 0.03, { type: 'bandpass', f: 3400, f1: 1300, q: 2.2, dur: 0.26, vol: 0.1, a: 0.01 });
    },
    espelmes: (t) => {
      noise(t, { type: 'bandpass', f: 520, f1: 980, q: 1.2, dur: 0.34, vol: 0.1, a: 0.08, send: 0.3 });
      [0, 3].forEach((n) => tone(t, { type: 'triangle', f: 110 * semi(n), dur: 0.4, vol: 0.05, a: 0.08, send: 0.6 }));
    },
    udol: (t) => {
      // Puja, s'hi està i cau
      for (const [k, v] of [[1, 0.075], [1.5, 0.026], [2.01, 0.018]]) {
        tone(t, { type: 'triangle', f: 290 * k, f1: 520 * k, dur: 0.34, vol: v, a: 0.05, send: 0.7 });
        tone(t + 0.3, { type: 'triangle', f: 520 * k, f1: 505 * k, dur: 0.6, vol: v, a: 0.04, send: 0.8 });
        tone(t + 0.86, { type: 'triangle', f: 505 * k, f1: 300 * k, dur: 0.44, vol: v * 0.8, a: 0.03, send: 0.8 });
      }
    },
    esbufegada: (t) => noise(t, { type: 'bandpass', f: 1500, f1: 800, q: 1.2, dur: 0.18, vol: 0.1, a: 0.03 }),
    // Els de la 0.071: la fusta de les titelles, la roca que s'obre, el gall, el gel que cruix, la dalla i les ànimes
    fusta: (t) => [0, 0.06, 0.13].forEach((d, i) => tone(t + d, { type: 'triangle', f: 620 - 90 * i, f1: 380 - 50 * i, dur: 0.045, vol: 0.14, a: 0.001 })),
    tac: (t) => tone(t, { type: 'triangle', f: 540, f1: 260, dur: 0.05, vol: 0.12, a: 0.001 }),
    roca: (t) => {
      noise(t, { type: 'lowpass', f: 700, f1: 160, dur: 0.26, vol: 0.32, a: 0.004 });
      tone(t + 0.05, { type: 'triangle', f: 1180, f1: 1170, dur: 0.24, vol: 0.05, send: 0.5 });
    },
    decret: (t) => {
      // L'espasa que es clava: ferro i terra
      noise(t, { type: 'lowpass', f: 900, f1: 140, dur: 0.3, vol: 0.34, a: 0.003 });
      tone(t, { type: 'triangle', f: 196, f1: 98, dur: 0.34, vol: 0.16, a: 0.003, send: 0.3 });
      tone(t + 0.02, { type: 'triangle', f: 1240, f1: 1210, dur: 0.4, vol: 0.05, a: 0.002, send: 0.6 });
    },
    puntes: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 2600, q: 1.8, dur: 0.12, vol: 0.24, a: 0.004 });
      [0, 0.03, 0.055].forEach((d, i) => tone(t + d, { type: 'triangle', f: 420 + 130 * i, f1: 300 + 90 * i, dur: 0.05, vol: 0.09, a: 0.001 }));
    },
    doll: (t) => {
      // L'aigua que surt de cop i cau a terra
      noise(t, { type: 'lowpass', f: 2600, f1: 320, dur: 0.55, vol: 0.34, a: 0.02, send: 0.25 });
      noise(t + 0.16, { type: 'bandpass', f: 3400, f1: 1500, q: 0.9, dur: 0.42, vol: 0.12, a: 0.05, send: 0.3 });
      tone(t, { type: 'sine', f: 150, f1: 70, dur: 0.24, vol: 0.2, a: 0.004 });
    },
    cruix: (t) => {
      noise(t, { type: 'bandpass', f: 4200, f1: 2600, q: 4, dur: 0.08, vol: 0.12, a: 0.002 });
      tone(t + 0.02, { type: 'triangle', f: 1760, f1: 1720, dur: 0.12, vol: 0.05, send: 0.5 });
    },
    sega: (t) => {
      noise(t, { type: 'bandpass', f: 500, f1: 2600, q: 1.6, dur: 0.4, vol: 0.26, a: 0.12, send: 0.2 });
      tone(t + 0.16, { type: 'triangle', f: 1480, f1: 1390, dur: 0.4, vol: 0.05, a: 0.01, send: 0.6 });
    },
    animeta: (t, o) => tone(t, { f: 440 * semi(Math.min(12, ((o && o.n) || 1) % 13)), f1: 660 * semi(Math.min(12, ((o && o.n) || 1) % 13)), dur: 0.14, vol: 0.06, a: 0.01, send: 0.5 }),
    molinet: (t) => noise(t, { type: 'bandpass', f: 380, f1: 1250, q: 1.3, dur: 0.24, vol: 0.2, a: 0.06 }),
    cucafera: (t) => {
      SFX.manxa(t);
      [0.3, 0.52, 0.68, 0.79, 0.88].forEach((d) => SFX.queixal(t + d));
    },
    queixals: (t) => [0, 0.13, 0.24, 0.33].forEach((d) => SFX.queixal(t + d, { fluix: true })),
    queixal: (t, o) => {
      const v = o && o.fluix ? 0.45 : 1;
      noise(t, { type: 'bandpass', f: 1250, q: 4, dur: 0.045, vol: 0.5 * v });
      tone(t, { type: 'triangle', f: 330, f1: 170, dur: 0.07, vol: 0.26 * v });
      if (v === 1) tone(t, { f: 96, f1: 52, dur: 0.16, vol: 0.4 });
    },
    manxa: (t) => {
      noise(t, { type: 'bandpass', f: 260, f1: 720, q: 1.4, dur: 0.38, vol: 0.32, a: 0.12 });
      tone(t + 0.04, { type: 'sawtooth', f: 116, f1: 178, dur: 0.3, vol: 0.04, a: 0.08 });
    },
    drac: (t) => {
      for (const [d, f] of [[0, 760], [0.34, 980]]) tone(t + d, { type: 'triangle', f, f1: f * 2.7, dur: 0.42, vol: 0.09, a: 0.03, send: 0.4 });
      [0.5, 0.86, 1].forEach((d) => SFX.petard(t + d));
    },
    esbufec: (t) => {
      noise(t, { type: 'bandpass', f: 1000, f1: 280, q: 0.9, dur: 0.5, vol: 0.28, a: 0.05 });
      tone(t, { f: 170, f1: 74, dur: 0.4, vol: 0.18 });
    },
    // L'eixam es desperta: un corn que ve de lluny, un altre que li respon, i molts peus
    desperta: (t) => {
      for (const [d, f] of [[0, 98], [0.62, 130.8]]) for (const [k, v] of [[1, 0.13], [1.006, 0.1], [2, 0.05]]) tone(t + d, { type: 'sawtooth', f: f * k * 0.94, f1: f * k, dur: 0.8, vol: v, a: 0.12, send: 0.7 });
      noise(t, { type: 'bandpass', f: 300, f1: 520, q: 1.1, dur: 1.4, vol: 0.16, a: 0.3, send: 0.5 });
      for (let i = 0; i < 9; i++) tone(t + 0.35 + i * 0.13, { f: 84 - (i % 3) * 9, f1: 44, dur: 0.12, vol: 0.12 + 0.022 * i });
      boom(t + 1.5, 0.7);
    },
    // L'eixam toca el dos: molts peus que s'allunyen i el vent, que es queda sol
    retirada: (t) => {
      for (let i = 0; i < 14; i++) tone(t + i * 0.09 + (i % 3) * 0.02, { f: 92 - (i % 4) * 8, f1: 48, dur: 0.09, vol: 0.17 * (1 - i / 15) });
      noise(t, { type: 'bandpass', f: 620, f1: 210, q: 0.8, dur: 2.2, vol: 0.2, a: 0.5, send: 0.5 });
    },
    // El silenci d'abans d'un cap final: dos batecs, cada cop més forts
    batecs: (t) => {
      [[0, 0.34], [0.19, 0.22], [1.05, 0.46], [1.24, 0.3], [1.95, 0.56], [2.12, 0.36]].forEach(([d, v]) => {
        tone(t + d, { f: 62, f1: 38, dur: 0.17, vol: v });
        noise(t + d, { f: 120, f1: 60, dur: 0.08, vol: v * 0.3 });
      });
    },
    // I l'eixam que torna: el corn d'abans, més curt, i els peus que s'acosten
    tornen: (t) => {
      for (const [k, v] of [[1, 0.13], [1.006, 0.1], [2, 0.05]]) tone(t, { type: 'sawtooth', f: 123 * k, f1: 130.8 * k, dur: 0.7, vol: v, a: 0.12, send: 0.5 });
      for (let i = 0; i < 8; i++) tone(t + 0.2 + i * 0.12, { f: 84 - (i % 3) * 9, f1: 44, dur: 0.12, vol: 0.07 + 0.024 * i });
    },
    // Un safir: una nota de vidre, més aguda com més se'n porten
    safir: (t, o) => {
      const f = 1174.7 * semi(Math.round(7 * (o.k ?? 0)) + Math.floor(Math.random() * 3) * 2);
      bell(t, f, 0.075, 0.4);
      tone(t, { type: 'triangle', f: f / 2, f1: f / 2, dur: 0.06, vol: 0.08, a: 0.001, send: 0.3 });
    },
    // Un fanal que s'encén: el foc que agafa i un acord fred que s'obre
    fanal: (t) => {
      noise(t, { type: 'bandpass', f: 420, f1: 2600, q: 0.8, dur: 0.5, vol: 0.3, a: 0.05, send: 0.4 });
      tone(t, { f: 90, f1: 46, dur: 0.24, vol: 0.4 });
      [0, 7, 12, 16].forEach((n, i) => bell(t + 0.08 + i * 0.07, 523.3 * semi(n), 0.07, 1.3));
    },
    compte: (t, o) => {
      const k = o.k ?? 0.5;
      tone(t, { type: 'triangle', f: 740 + 440 * k, f1: 660 + 400 * k, dur: 0.07, vol: 0.12 + 0.1 * k, a: 0.001, send: 0.25 });
      tone(t, { f: 128, f1: 70, dur: 0.1, vol: 0.18 + 0.2 * k });
    },
    venc: (t) => {
      boom(t, 0.9);
      [0, 7, 12, 16, 19, 24].forEach((n, i) => bell(t + 0.16 + i * 0.09, 392 * semi(n), 0.085, 1.4));
      noise(t + 0.16, { type: 'highpass', f: 4800, dur: 0.9, vol: 0.05, a: 0.3, send: 0.5 });
    },
    // Un cap final que s'ensorra: cada esclat i, al final, tot el que quedava dret
    cap_peta: (t, o) => {
      boom(t, o.k ? 1.05 : 0.5);
      noise(t + 0.03, { type: 'bandpass', f: o.k ? 700 : 1100, f1: 260, q: 0.9, dur: o.k ? 0.7 : 0.22, vol: o.k ? 0.3 : 0.2, send: 0.25 });
      if (o.k) for (let i = 0; i < 6; i++) noise(t + 0.22 + i * 0.09, { type: 'bandpass', f: 1500 - i * 140, q: 2.2, dur: 0.06, vol: 0.13 });
    },
    portal_alca: (t) => {
      noise(t, { f: 260, f1: 150, dur: 1.25, vol: 0.5, a: 0.18, send: 0.25 });
      for (let i = 0; i < 7; i++) noise(t + 0.08 + i * 0.165, { type: 'bandpass', f: 900 + (i % 3) * 260, f1: 420, q: 1.6, dur: 0.12, vol: 0.2 });
      tone(t + 1.22, { f: 74, f1: 40, dur: 0.4, vol: 0.5 });
      [0, 7, 12, 19].forEach((n, i) => tone(t + 1.25 + i * 0.05, { type: 'triangle', f: 220 * semi(n), f1: 224 * semi(n), dur: 1.3, vol: 0.05, a: 0.25, send: 0.6 }));
      noise(t + 1.25, { type: 'bandpass', f: 700, f1: 3600, q: 1.2, dur: 0.8, vol: 0.12, a: 0.3, send: 0.5 });
    },
    portal_passa: (t) => {
      noise(t, { type: 'bandpass', f: 300, f1: 4200, q: 1, dur: 1.05, vol: 0.34, a: 0.5, send: 0.5 });
      tone(t, { type: 'triangle', f: 146.8, f1: 587.3, dur: 1, vol: 0.12, a: 0.4, send: 0.5 });
      [0, 5, 12].forEach((n, i) => bell(t + 0.7 + i * 0.1, 587.3 * semi(n), 0.07, 1.2));
    },
    arriba: (t) => {
      tone(t, { f: 150, f1: 58, dur: 0.18, vol: 0.5 });
      noise(t, { f: 900, f1: 200, dur: 0.12, vol: 0.3 });
      bell(t + 0.04, 523.3, 0.1, 1.1);
      bell(t + 0.16, 784, 0.08, 1.3);
    },
    multi: (t, o) => {
      const k = o.k ?? 1;
      for (let i = 0; i < 3; i++) bell(t + i * 0.055, 659.3 * semi([0, 4, 7][i] + k * 2), 0.075, 0.6);
    },
    // L'últim mapa. L'Apagallums arriba (aire fred i un toc molt greu); va cap a un fanal; ofega la flama, que xiula; l'apaga d'una bufada; i un
    // fanal que es torna a encendre: un misto i dues notes càlides, més amunt com més n'hi ha d'encesos (n: d'1 a 4)
    apagallums: (t) => {
      noise(t, { type: 'bandpass', f: 240, f1: 900, q: 1.1, dur: 1.5, vol: 0.32, a: 0.9, send: 0.6 });
      bell(t + 0.75, 98, 0.19, 2);
      bell(t + 0.78, 146.8, 0.08, 1.6);
      tone(t + 0.75, { f: 49, dur: 1.4, vol: 0.34 });
      noise(t + 0.8, { type: 'highpass', f: 3000, dur: 0.8, vol: 0.05, a: 0.05, send: 0.6 });
    },
    vaapagar: (t) => {
      for (const [d, f] of [[0, 622.3], [0.17, 466.2]]) {
        bell(t + d, f, 0.1, 0.55);
        noise(t + d, { type: 'bandpass', f: 3400, q: 6, dur: 0.05, vol: 0.12 });
      }
    },
    xiu: (t) => {
      noise(t, { type: 'bandpass', f: 5200, f1: 1500, q: 1.4, dur: 0.75, vol: 0.2, a: 0.06, send: 0.3 });
      tone(t, { f: 330, f1: 150, dur: 0.7, vol: 0.12, a: 0.08 });
    },
    apaga: (t) => {
      noise(t, { f: 2600, f1: 160, dur: 0.34, vol: 0.52, a: 0.012, send: 0.4 });
      tone(t + 0.02, { f: 210, f1: 62, dur: 0.36, vol: 0.34 });
      noise(t + 0.16, { type: 'highpass', f: 4600, dur: 0.6, vol: 0.045, a: 0.12, send: 0.5 });
    },
    encen: (t, o) => {
      const n = o.n ?? 1;
      noise(t, { type: 'bandpass', f: 1700, f1: 5200, q: 1.1, dur: 0.16, vol: 0.32, a: 0.02 });
      noise(t + 0.13, { f: 900, f1: 260, dur: 0.4, vol: 0.3, a: 0.04 });
      const f = 293.7 * semi([0, 3, 7, 12][Math.max(0, Math.min(3, n - 1))]);
      bell(t + 0.14, f, 0.13, 1.2);
      bell(t + 0.24, f * 1.5, 0.1, 1.4);
    },
    // Enlluernat (un esclat de vidre i un cop sec); la gran campanada de quan pica contra el pilar; agafa embranzida, i aplega les llums
    enlluerna: (t) => {
      tone(t, { f: 180, f1: 62, dur: 0.22, vol: 0.5 });
      noise(t, { type: 'highpass', f: 3800, dur: 0.12, vol: 0.2 });
      [0, 7, 12, 16, 19].forEach((n, i) => bell(t + i * 0.035, 880 * semi(n), 0.07, 1));
      noise(t + 0.06, { type: 'bandpass', f: 6400, f1: 2600, q: 1, dur: 0.8, vol: 0.08, a: 0.03, send: 0.7 });
    },
    gong: (t) => {
      boom(t, 0.8);
      for (const [k, v, d] of [[1, 0.22, 2.2], [1.47, 0.13, 1.7], [2.09, 0.11, 1.3], [2.56, 0.07, 1], [3.9, 0.04, 0.6]]) tone(t, { f: 123.5 * k, dur: d, vol: v, a: 0.004, send: 0.6 });
      noise(t + 0.02, { type: 'bandpass', f: 1500, f1: 420, q: 1.2, dur: 0.5, vol: 0.18, send: 0.4 });
    },
    agafa: (t) => {
      noise(t, { type: 'bandpass', f: 260, f1: 1500, q: 1.6, dur: 0.7, vol: 0.34, a: 0.35 });
      tone(t, { type: 'sawtooth', f: 62, f1: 132, dur: 0.72, vol: 0.13, a: 0.3 });
    },
    reculls: (t) => {
      for (let i = 0; i < 7; i++) tone(t + i * 0.075, { type: 'triangle', f: 330 * semi([0, 2, 3, 7, 8, 12, 14][i]), dur: 0.16, vol: 0.05 + i * 0.008, a: 0.01, send: 0.5 });
      noise(t, { type: 'bandpass', f: 700, f1: 3400, q: 1, dur: 0.6, vol: 0.12, a: 0.3, send: 0.3 });
    },
    // L'onada freda que ve de la vora; el compte enrere de la gran fosca; l'anell de llums, i una de sola
    marea: (t) => {
      noise(t, { f: 260, f1: 1500, dur: 1.5, vol: 0.4, a: 0.8, send: 0.5 });
      noise(t + 0.5, { type: 'highpass', f: 2800, dur: 1.1, vol: 0.06, a: 0.5, send: 0.5 });
      tone(t, { f: 73.4, f1: 58, dur: 1.3, vol: 0.2, a: 0.5 });
    },
    fosca: (t) => {
      for (const [f, v] of [[55, 0.21], [58.3, 0.14], [110, 0.08]]) tone(t, { type: 'triangle', f, f1: f * 1.32, dur: 2.1, vol: v, a: 1.5, send: 0.4 });
      for (let i = 0; i < 6; i++) tone(t + i * 0.36, { f: 98, f1: 52, dur: 0.18, vol: 0.15 + i * 0.035 });
      noise(t, { type: 'bandpass', f: 380, f1: 1700, q: 1.4, dur: 2.1, vol: 0.13, a: 1.7, send: 0.4 });
    },
    corona: (t) => {
      noise(t, { f: 500, f1: 2400, dur: 0.34, vol: 0.36, a: 0.05, send: 0.25 });
      for (let i = 0; i < 4; i++) noise(t + 0.04 + i * 0.045, { type: 'highpass', f: 3000, dur: 0.03, vol: 0.1 });
      tone(t, { type: 'triangle', f: 233, f1: 349, dur: 0.24, vol: 0.12, a: 0.02 });
    },
    // La fosca que embolcalla l'Apagallums, quan es trenca: un esquerdall greu, i a sobre la claror
    trencafosca: (t) => {
      boom(t, 1);
      for (let i = 0; i < 7; i++) noise(t + 0.02 + i * 0.045, { type: 'bandpass', f: 2600 + 900 * ((i * 5) % 7), q: 5, dur: 0.12, vol: 0.2 - i * 0.018, send: 0.4 });
      [0, 4, 7, 12].forEach((n, i) => bell(t + 0.1 + i * 0.07, 440 * semi(n), 0.13, 1.1));
    },
    // Un fanal apagat que escup les llums que li ha robat
    escup: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 2300, q: 1.2, dur: 0.18, vol: 0.34, a: 0.02 });
      tone(t, { type: 'triangle', f: 294, f1: 440, dur: 0.16, vol: 0.13, a: 0.012 });
    },
    llumeta: (t) => {
      noise(t, { type: 'bandpass', f: 1500, f1: 2800, q: 1.4, dur: 0.12, vol: 0.26, a: 0.015 });
      tone(t, { type: 'triangle', f: 466, f1: 587, dur: 0.1, vol: 0.09, a: 0.01 });
    },
    // Les mans d'ombra que treuen el cap; l'apagador gros quan cau; canvia (n: 2, s'encén la corona; 3, tot s'enfosqueix)
    ma: (t) => {
      noise(t, { type: 'bandpass', f: 520, f1: 240, q: 2.4, dur: 0.5, vol: 0.3, a: 0.18, send: 0.4 });
      for (let i = 0; i < 3; i++) noise(t + 0.12 + i * 0.09, { type: 'bandpass', f: 1500 - i * 260, q: 4, dur: 0.06, vol: 0.16 });
    },
    clang: (t) => {
      tone(t, { f: 92, f1: 40, dur: 0.32, vol: 0.5 });
      for (const [k, v, d] of [[1, 0.15, 0.9], [1.71, 0.11, 0.7], [2.83, 0.08, 0.45], [4.3, 0.05, 0.3]]) tone(t, { f: 311 * k, dur: d, vol: v, a: 0.002, send: 0.35 });
      noise(t, { type: 'bandpass', f: 2700, q: 1.6, dur: 0.09, vol: 0.28 });
    },
    fase: (t, o) => {
      const puja = (o.n ?? 2) === 2;
      boom(t, 1);
      noise(t + 0.1, { type: 'bandpass', f: puja ? 300 : 2600, f1: puja ? 3000 : 220, q: 0.9, dur: 1.3, vol: 0.26, a: 0.25, send: 0.5 });
      (puja ? [0, 3, 7, 12, 15] : [12, 8, 3, 0, -5]).forEach((n, i) => bell(t + 0.18 + i * 0.13, 220 * semi(n), 0.11, 1.5));
      tone(t + 0.1, { type: 'triangle', f: puja ? 73.4 : 110, f1: puja ? 110 : 55, dur: 1.3, vol: 0.2, a: 0.2 });
    },
    // El far torna a cremar: es fa el silenci, la flama arrenca, creix, i un acord major que s'obre a poc a poc
    alba: (t) => {
      boom(t, 1);
      noise(t + 0.05, { f: 1900, f1: 120, dur: 1.2, vol: 0.4, send: 0.6 });
      noise(t + 1.2, { type: 'bandpass', f: 1500, f1: 4800, q: 1.1, dur: 0.18, vol: 0.24, a: 0.02 });
      noise(t + 1.35, { f: 220, f1: 1300, dur: 2.2, vol: 0.34, a: 1.2, send: 0.4 });
      [0, 7, 12, 16].forEach((n, i) => tone(t + 1.5 + i * 0.18, { type: 'triangle', f: 146.8 * semi(n), dur: 2.6, vol: 0.085, a: 0.9, send: 0.6 }));
      [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => bell(t + 1.7 + i * 0.24, 293.7 * semi(n), 0.08, 1.7));
    },
    // Passar algú al rànquing: tres notes que s'enfilen i un cop de vent
    passa: (t) => {
      [0, 7, 12].forEach((n, i) => bell(t + i * 0.075, 587.3 * semi(n), 0.085, 0.8));
      noise(t, { type: 'bandpass', f: 900, f1: 3200, q: 0.9, dur: 0.28, vol: 0.07, a: 0.04 });
    },
    // Les reaccions: cada mena té una veu, i cada reacció són les dues veus de les seves menes, una darrere l'altra (vegeu VEUS)
    fita: (t, o) => {
      const k = o.k ?? 0;
      for (let i = 0; i < 3 + Math.min(2, k); i++) bell(t + i * 0.06, 523.25 * semi([0, 4, 7, 12, 16][i] + k * 2), 0.07, 0.7);
      noise(t, { type: 'highpass', f: 5600, dur: 0.2, vol: 0.05, a: 0.03 });
    },
    troballa: (t) => {
      [0, 5, 9, 12, 17].forEach((n, i) => bell(t + i * 0.075, 440 * semi(n), 0.085, 1));
      noise(t, { type: 'bandpass', f: 900, f1: 5200, q: 1, dur: 0.4, vol: 0.07, a: 0.1, send: 0.4 });
    },
    // Els cofres de l'Eixam: ja n'hi ha prou per a un; el pany i la tapa; cada carta que passa (k: com d'aturada està la ruleta), i el que ha
    // tocat, que sona més ple com més rar és (k: de 0 a 3)
    apunt: (t) => {
      tone(t, { f: 1046.5, dur: 0.07, vol: 0.09 });
      tone(t + 0.07, { f: 1568, dur: 0.16, vol: 0.1, send: 0.3 });
    },
    obre_cofre: (t, o) => {
      noise(t, { type: 'bandpass', f: 2600, q: 5, dur: 0.04, vol: 0.34 });
      tone(t, { type: 'square', f: 420, f1: 260, dur: 0.05, vol: 0.06 });
      noise(t + 0.05, { type: 'bandpass', f: 420, f1: 1300, q: 5, dur: 0.17, vol: 0.4, a: 0.02 });
      tone(t + 0.05, { f: 130, f1: 220, dur: 0.16, vol: 0.2, a: 0.02 });
      noise(t + 0.1, { type: 'highpass', f: 3800, dur: 0.3, vol: 0.05, a: 0.08, send: 0.4 });
      if (o.or) chime(t + 0.12, [784, 1174.7], 0.06, 0.05);
    },
    tic: (t, o) => {
      const k = o.k ?? 0.5;
      tone(t, { type: 'triangle', f: 1250 + 500 * k, f1: 900 + 300 * k, dur: 0.028 + 0.02 * k, vol: 0.09 + 0.07 * k, a: 0.001 });
      noise(t, { type: 'bandpass', f: 3400, q: 3, dur: 0.012, vol: 0.12 + 0.1 * k, a: 0.001 });
    },
    // Una targeta que surt en pujar de nivell: el fregadís del paper i, a sobre, segons la raresa (k), res, una nota, dues o tot un acord. d: quan surt
    targeta: (t, o) => {
      const k = o.k ?? 0;
      const q = t + (o.d ?? 0);
      noise(q, { type: 'bandpass', f: 2100 + 350 * (o.i ?? 0), f1: 3600, q: 1.1, dur: 0.06, vol: 0.2, a: 0.004 });
      if (k === 1) bell(q + 0.03, 880, 0.05, 0.5);
      if (k === 2) [0, 7].forEach((n, i) => bell(q + 0.03 + i * 0.065, 880 * semi(n), 0.07, 0.8));
      if (k > 2) {
        [0, 4, 7, 12, 16].forEach((n, i) => bell(q + 0.03 + i * 0.06, 783.99 * semi(n), 0.075, 1.2));
        for (const n of [0, 7]) tone(q + 0.03, { type: 'triangle', f: 196 * semi(n), dur: 0.7, vol: 0.08, a: 0.02, send: 0.5 });
        noise(q + 0.05, { type: 'highpass', f: 5400, dur: 0.5, vol: 0.05, a: 0.06, send: 0.4 });
      }
    },
    premi: (t, o) => {
      const k = o.k ?? 0;
      // El cop sec de la carta que es planta i, a sobre, un acord que puja: de dues notes a tota una escala
      noise(t, { type: 'bandpass', f: 1500, q: 1.4, dur: 0.05, vol: 0.26 });
      tone(t, { f: 180, f1: 80, dur: 0.12, vol: 0.26 + 0.08 * k });
      const N = [[0, 7], [0, 4, 7], [0, 4, 7, 11, 14], [0, 4, 7, 12, 16, 19, 24]][k] || [0, 7];
      N.forEach((n, i) => bell(t + 0.02 + i * (k > 2 ? 0.07 : 0.055), 587.3 * semi(n), 0.055 + 0.008 * k, 0.6 + 0.25 * k));
      if (k > 1) noise(t + 0.02, { type: 'highpass', f: 5200, dur: 0.25 + 0.2 * k, vol: 0.05, a: 0.05, send: 0.4 });
      if (k > 2) for (const n of [0, 7, 12]) tone(t + 0.02, { type: 'triangle', f: 146.8 * semi(n), dur: 1, vol: 0.09, a: 0.02, send: 0.5 });
    },
    // El primer atac d'un artefacte nou: el temps que s'aguanta (un greu que cau i un alè que s'obre) i el nom que surt. Una fusió, amb tot l'acord
    estrena: (t, o) => {
      const k = o.k ?? 0;
      tone(t, { f: 150, f1: 58, dur: 0.5, vol: 0.3 + 0.06 * k, a: 0.004 });
      noise(t, { type: 'bandpass', f: 520, f1: 2900, q: 0.9, dur: 0.42, vol: 0.13, a: 0.16, send: 0.4 });
      const N = k ? [0, 7, 12, 16, 19] : [0, 7, 12];
      N.forEach((n, i) => bell(t + 0.05 + i * 0.05, 493.9 * semi(n), 0.07 + 0.01 * k, 0.9 + 0.3 * k));
      if (k) for (const n of [0, 7]) tone(t + 0.05, { type: 'triangle', f: 123.5 * semi(n), dur: 0.9, vol: 0.1, a: 0.02, send: 0.5 });
    },
    // Una fusió: els dos vénen un cap a l'altre (0,46 s, com el rètol), topen com ferro a l'enclusa i en surt el nou. I el que fan després els
    // artefactes fosos: l'esquitx, el trèvol que salta, la ràbia i el poder de dos talismans
    fusio: (t) => {
      noise(t, { type: 'bandpass', f: 380, f1: 3600, q: 1.1, dur: 0.44, vol: 0.2, a: 0.3, send: 0.3 });
      for (const n of [0, 7]) tone(t, { type: 'triangle', f: 98 * semi(n), f1: 196 * semi(n), dur: 0.42, vol: 0.1, a: 0.28 });
      const x = t + 0.46;
      noise(x, { type: 'bandpass', f: 2100, q: 1.2, dur: 0.07, vol: 0.28 });
      tone(x, { f: 150, f1: 44, dur: 0.46, vol: 0.33 });
      for (const [f, v] of [[523.3, 0.12], [1409, 0.06], [2237, 0.035]]) tone(x, { type: 'triangle', f, dur: 0.36, vol: v, a: 0.002, send: 0.5 });
      [0, 7, 12, 16, 19, 24].forEach((n, i) => bell(x + 0.08 + i * 0.055, 392 * semi(n), 0.06, 1.2));
      noise(x + 0.06, { type: 'highpass', f: 5200, dur: 0.6, vol: 0.05, a: 0.08, send: 0.4 });
      for (const n of [0, 7]) tone(x + 0.04, { type: 'triangle', f: 98 * semi(n), dur: 0.9, vol: 0.1, a: 0.02, send: 0.4 });
    },
    esquitx: (t) => {
      noise(t, { type: 'bandpass', f: 900, f1: 3000, q: 0.9, dur: 0.12, vol: 0.24, a: 0.01 });
      for (let i = 0; i < 3; i++) tone(t + 0.03 + i * 0.04, { f: 520 + ((i * 331) % 420), f1: 900 + ((i * 277) % 500), dur: 0.045, vol: 0.085 });
    },
    esperit: (t) => VEUS.esperit(t, 1.1),
    trevol: (t) => [0, 7, 12].forEach((n, i) => tone(t + i * 0.045, { type: 'triangle', f: 783.99 * semi(n), dur: 0.09, vol: 0.1, a: 0.002, send: 0.3 })),
    rabia: (t) => {
      noise(t, { type: 'bandpass', f: 460, f1: 1900, q: 1, dur: 0.3, vol: 0.3, a: 0.03 });
      for (const n of [0, 7]) tone(t, { type: 'sawtooth', f: 110 * semi(n), f1: 165 * semi(n), dur: 0.32, vol: 0.075, a: 0.02, send: 0.3 });
      tone(t, { f: 90, f1: 170, dur: 0.24, vol: 0.3, a: 0.01 });
    },
    poder: (t) => {
      tone(t, { f: 170, f1: 72, dur: 0.22, vol: 0.3 });
      noise(t, { type: 'bandpass', f: 1200, f1: 4200, q: 1.1, dur: 0.2, vol: 0.12, a: 0.04, send: 0.4 });
      [0, 7, 12].forEach((n, i) => bell(t + 0.03 + i * 0.055, 587.3 * semi(n), 0.075, 0.8));
    },
    // La ulti. En llançar-la: l'aire que s'aspira, el cop i un acord obert; i, quan el món torna a córrer, la veu de cada una (id)
    ulti: (t, o) => {
      noise(t, { type: 'bandpass', f: 300, f1: 3400, q: 0.9, dur: 0.13, vol: 0.34, a: 0.1 });
      boom(t + 0.15, 0.54);
      [0, 7, 12, 19].forEach((n, i) => tone(t + 0.15 + i * 0.012, { type: 'sawtooth', f: 146.8 * semi(n), dur: 0.5, vol: 0.05, a: 0.006, send: 0.5 }));
      noise(t + 0.17, { type: 'highpass', f: 5200, dur: 0.4, vol: 0.06, a: 0.02, send: 0.5 });
      const veu = ULTI_VEU[o.id];
      if (veu) veu(t + 0.48);
    },
    // El botó torna a ser ple
    ulti_apunt: (t) => {
      [0, 7, 12].forEach((n, i) => bell(t + i * 0.07, 587.3 * semi(n), 0.075, 0.9));
      noise(t, { type: 'bandpass', f: 1200, f1: 6000, q: 1.2, dur: 0.24, vol: 0.06, a: 0.08, send: 0.4 });
    },
    // El toc de la campana grossa, cada un una mica més ple (k)
    u_toc: (t, o) => {
      const k = Math.min(1.25, 0.95 + 0.07 * (o.k ?? 0));
      boom(t, 0.5 * k);
      for (const [q, v, d] of [[0.5, 0.2, 2.4], [1, 0.19, 2.2], [1.19, 0.08, 1.8], [1.5, 0.07, 1.5], [2, 0.09, 1.3], [2.74, 0.05, 0.8], [4.07, 0.03, 0.5]]) tone(t, { f: 131 * q, dur: d, vol: v * k, a: 0.003, send: 0.6 });
      noise(t, { type: 'bandpass', f: 2700, q: 2.4, dur: 0.05, vol: 0.2 });
    },
    // Petards que salten de les forques: secs i cada un d'una alçada
    u_petards: (t) => {
      for (let i = 0; i < 2; i++) {
        const d = i * 0.045 + ((t * 7.7) % 1) * 0.03;
        noise(t + d, { type: 'highpass', f: 2200 + ((t * 9137 + i * 777) % 1900), dur: 0.03, vol: 0.24, a: 0.001 });
        tone(t + d, { type: 'triangle', f: 420, f1: 130, dur: 0.05, vol: 0.12, a: 0.001 });
      }
    },
    // Tot el glaç alhora
    u_esberla: (t) => {
      noise(t, { type: 'highpass', f: 3600, f1: 1600, dur: 0.42, vol: 0.3, a: 0.004, send: 0.4 });
      tone(t, { f: 128, f1: 40, dur: 0.36, vol: 0.42 });
      for (let i = 0; i < 12; i++) tone(t + 0.02 + i * 0.034, { f: 1700 + ((i * 1237) % 2900), dur: 0.1, vol: 0.055 * (1 - i / 16), a: 0.001, send: 0.5 });
    },
    // Un estel que cau: el xiulet curt i el cop, amb una nota clara
    u_estel: (t) => {
      const n = [0, 3, 7, 10, 12][Math.floor((t * 311) % 5)];
      tone(t, { f: 150, f1: 52, dur: 0.17, vol: 0.27 });
      noise(t, { type: 'bandpass', f: 1900, f1: 600, q: 0.9, dur: 0.14, vol: 0.17 });
      bell(t, 880 * semi(n), 0.045, 0.7);
    },
    u_clava: (t) => {
      noise(t, { type: 'highpass', f: 3000, dur: 0.035, vol: 0.16, a: 0.001 });
      tone(t, { type: 'square', f: 1250, f1: 200, dur: 0.09, vol: 0.05 });
    },
    // L'arrel que es descarrega: el tro de debò
    u_peta: (t) => {
      boom(t, 0.85);
      for (let i = 0; i < 6; i++) noise(t + i * 0.032, { type: 'highpass', f: 3800 - i * 480, dur: 0.035, vol: 0.2, a: 0.001 });
      noise(t + 0.1, { f: 520, f1: 90, dur: 0.9, vol: 0.3, a: 0.05, send: 0.5 });
    },
    // Un enemic d'or que s'esberla en monedes
    u_or: (t) => {
      const f = 1318.5 * semi([0, 2, 4, 7, 9][Math.floor((t * 173) % 5)]);
      bell(t, f, 0.05, 0.5);
      bell(t + 0.05, f * 1.335, 0.05, 0.7);
      noise(t, { type: 'highpass', f: 6200, dur: 0.05, vol: 0.07 });
    },
    // Una passa de gegant
    u_passa: (t) => {
      tone(t, { f: 92, f1: 30, dur: 0.3, vol: 0.55 });
      noise(t, { f: 420, f1: 90, dur: 0.24, vol: 0.4 });
      for (let i = 0; i < 3; i++) noise(t + 0.06 + i * 0.05, { type: 'bandpass', f: 900 + i * 260, q: 2, dur: 0.03, vol: 0.12 });
    },
    // Els llocs del camp (m: quin): un que surt de terra; s'hi entra; cada cinquena part que s'omple (k: d'1 a 4); l'altar que s'obre (k: 1, el gran); la
    // pedra que crida i la que calla; i l'ídol
    indret_surt: (t) => {
      noise(t, { f: 420, f1: 160, dur: 0.5, vol: 0.4, a: 0.08, send: 0.2 });
      for (let i = 0; i < 4; i++) noise(t + 0.05 + i * 0.11, { type: 'bandpass', f: 900 + (i % 2) * 300, f1: 420, q: 1.8, dur: 0.09, vol: 0.18 });
      tone(t + 0.42, { f: 96, f1: 46, dur: 0.22, vol: 0.34 });
    },
    cercle: (t, o) => {
      const f = { pedra: 98, idol: 247, gran: 165 }[o.m] || 220;
      tone(t, { type: 'triangle', f, f1: f * 1.122, dur: 0.42, vol: 0.13, a: 0.1, send: 0.5 });
      noise(t, { type: 'bandpass', f: 500, f1: 1500, q: 1.2, dur: 0.34, vol: 0.1, a: 0.12, send: 0.3 });
    },
    carrega: (t, o) => {
      const k = o.k ?? 1;
      if (o.m === 'pedra') {
        tone(t, { f: 92 + 13 * k, f1: 52, dur: 0.2, vol: 0.34 });
        noise(t, { type: 'bandpass', f: 520 + 90 * k, q: 2, dur: 0.07, vol: 0.2 });
      } else if (o.m === 'idol') {
        tone(t, { f: 1174.7 * semi(k * 2), dur: 0.05, vol: 0.09 });
        tone(t + 0.05, { f: 1568 * semi(k * 2), dur: 0.12, vol: 0.09, send: 0.3 });
      } else bell(t, (o.m === 'gran' ? 329.6 : 440) * semi([0, 2, 5, 7, 9][Math.min(4, k)]), 0.1, 0.8);
    },
    altar: (t, o) => {
      const k = o.k ?? 0;
      noise(t, { type: 'bandpass', f: 600, f1: 4200, q: 0.9, dur: 0.5 + 0.2 * k, vol: 0.13, a: 0.2, send: 0.5 });
      (k ? [-5, 2, 7, 11, 14, 19] : [0, 7, 12, 16]).forEach((n, i) => bell(t + 0.05 + i * 0.055, 440 * semi(n), 0.085, 1 + 0.4 * k));
      for (const n of k ? [-5, 2, 7] : [0, 7]) tone(t + 0.04, { type: 'triangle', f: 220 * semi(n), dur: 0.8 + 0.4 * k, vol: 0.075, a: 0.05, send: 0.5 });
      if (k) boom(t, 0.55);
    },
    crida: (t) => {
      boom(t, 0.7);
      for (const [f, d] of [[73, 0], [77.5, 0.01], [110, 0.05]]) tone(t + d, { type: 'sawtooth', f: f * 0.8, f1: f * 1.3, dur: 0.75, vol: 0.12, a: 0.14, send: 0.5 });
      noise(t + 0.03, { type: 'bandpass', f: 340, f1: 820, q: 1.5, dur: 0.8, vol: 0.34, a: 0.16, send: 0.4 });
      bell(t + 0.1, 116.5, 0.14, 1.4);
    },
    calla: (t) => {
      tone(t, { f: 130, f1: 48, dur: 0.3, vol: 0.44 });
      noise(t, { f: 700, f1: 150, dur: 0.24, vol: 0.3 });
      [0, 4, 7, 12].forEach((n, i) => bell(t + 0.16 + i * 0.07, 523.3 * semi(n), 0.085, 1));
    },
    avaricia: (t) => {
      for (let i = 0; i < 6; i++) tone(t + i * 0.055, { f: 1568 * semi([0, 5, 2, 7, 4, 12][i]), dur: 0.09, vol: 0.085, send: 0.2 });
      // I el riure de l'ídol, tres cops i cap avall
      for (let i = 0; i < 4; i++) {
        tone(t + 0.34 + i * 0.13, { type: 'sawtooth', f: 175 - i * 14, f1: 128 - i * 10, dur: 0.09, vol: 0.13, a: 0.01, send: 0.4 });
        noise(t + 0.34 + i * 0.13, { type: 'bandpass', f: 720 - i * 60, q: 2.4, dur: 0.08, vol: 0.2, a: 0.01, send: 0.3 });
      }
    },
    // Les coses que cauen: que n'ha caigut una; l'esclat, el temps que s'atura, la fúria i com s'apaga
    deixa: (t) => {
      bell(t, 1318.5, 0.06, 0.6);
      bell(t + 0.07, 1760, 0.06, 0.8);
      noise(t, { type: 'highpass', f: 5200, dur: 0.22, vol: 0.035, a: 0.04 });
    },
    esclat: (t) => {
      boom(t, 1);
      noise(t + 0.04, { type: 'bandpass', f: 380, f1: 3400, q: 0.8, dur: 0.6, vol: 0.32, a: 0.1, send: 0.5 });
      [0, 7, 12, 19].forEach((n, i) => bell(t + 0.06 + i * 0.05, 392 * semi(n), 0.08, 1.2));
    },
    temps: (t) => {
      noise(t, { type: 'bandpass', f: 3600, f1: 320, q: 1, dur: 0.55, vol: 0.24, a: 0.03, send: 0.5 });
      [19, 12, 7, 0].forEach((n, i) => bell(t + 0.04 + i * 0.09, 523.3 * semi(n), 0.08, 1.3));
      [0.5, 0.74, 1.06].forEach((d, i) => noise(t + d, { type: 'bandpass', f: i % 2 ? 2300 : 3100, q: 9, dur: 0.03, vol: 0.26 - 0.05 * i, send: 0.4 }));
      tone(t + 0.02, { f: 147, f1: 65, dur: 0.6, vol: 0.26 });
    },
    furia: (t) => {
      noise(t, { f: 420, f1: 3200, dur: 0.5, vol: 0.42, a: 0.06, send: 0.3 });
      for (const n of [0, 7, 12]) tone(t, { type: 'sawtooth', f: 98 * semi(n), f1: 146.8 * semi(n), dur: 0.55, vol: 0.085, a: 0.04, send: 0.4 });
      tone(t, { f: 82, f1: 164, dur: 0.4, vol: 0.34, a: 0.02 });
      [0, 7].forEach((n, i) => bell(t + 0.26 + i * 0.08, 587.3 * semi(n), 0.08, 0.8));
    },
    furia_fi: (t) => {
      noise(t, { f: 1500, f1: 220, dur: 0.4, vol: 0.2, a: 0.02, send: 0.3 });
      tone(t, { type: 'triangle', f: 196, f1: 110, dur: 0.3, vol: 0.12, a: 0.02 });
    },
    // I les troballes, quan fan alguna cosa
    clauet: (t) => {
      noise(t, { type: 'bandpass', f: 2900, q: 6, dur: 0.03, vol: 0.3 });
      noise(t + 0.07, { type: 'bandpass', f: 1900, q: 6, dur: 0.04, vol: 0.34 });
      bell(t + 0.13, 1318.5, 0.07, 0.7);
      bell(t + 0.2, 1975.5, 0.06, 0.8);
    },
    abrull: (t) => {
      tone(t, { type: 'square', f: 2100, f1: 1500, dur: 0.04, vol: 0.06 });
      noise(t, { type: 'bandpass', f: 4300, q: 3, dur: 0.05, vol: 0.42 });
    },
    corn: (t) => {
      for (const [d, f, l] of [[0, 220, 0.2], [0.21, 330, 0.55]]) for (const [m, v] of [[1, 0.07], [1.006, 0.05], [2, 0.022]]) tone(t + d, { type: 'sawtooth', f: f * m * 0.97, f1: f * m, dur: l, vol: v, a: 0.04, send: 0.4 });
      noise(t, { type: 'bandpass', f: 600, q: 1, dur: 0.6, vol: 0.06, a: 0.05 });
    },
    didal: (t) => {
      tone(t, { type: 'triangle', f: 2637, dur: 0.18, vol: 0.13, send: 0.4 });
      noise(t, { type: 'bandpass', f: 1200, f1: 3400, q: 1.4, dur: 0.12, vol: 0.3, a: 0.02 });
    },
    petard: (t) => {
      noise(t, { f: 5200, f1: 500, dur: 0.12, vol: 0.42 });
      tone(t, { f: 210, f1: 60, dur: 0.1, vol: 0.32 });
      noise(t + 0.05, { type: 'highpass', f: 4200, dur: 0.09, vol: 0.06 });
    },
    neu: (t) => {
      noise(t, { type: 'bandpass', f: 1500, f1: 600, q: 0.7, dur: 0.11, vol: 0.28 });
      tone(t, { f: 240, f1: 110, dur: 0.07, vol: 0.14 });
    },
    bolet: (t) => {
      tone(t, { f: 260, f1: 620, dur: 0.07, vol: 0.18 });
      noise(t + 0.04, { type: 'bandpass', f: 1700, f1: 700, q: 0.8, dur: 0.22, vol: 0.13, a: 0.03 });
    },
    navalla: (t) => {
      noise(t, { type: 'bandpass', f: 3600, f1: 7200, q: 2.2, dur: 0.09, vol: 0.48 });
      tone(t + 0.01, { type: 'triangle', f: 3100, f1: 2300, dur: 0.07, vol: 0.05, send: 0.3 });
    },
    esquella: (t) => {
      for (const [d, v] of [[0, 1], [0.13, 0.6]]) {
        for (const [f, q] of [[587, 0.07], [845, 0.055], [1410, 0.025]]) tone(t + d, { type: 'square', f, dur: 0.2, vol: q * v * 0.8, a: 0.002, send: 0.3 });
        noise(t + d, { type: 'bandpass', f: 2200, q: 3, dur: 0.03, vol: 0.2 * v });
      }
    },
    anima: (t) => {
      tone(t, { f: 740, f1: 1180, dur: 0.26, vol: 0.07, a: 0.05, send: 0.7 });
      tone(t + 0.03, { f: 1110, f1: 1480, dur: 0.22, vol: 0.035, a: 0.05, send: 0.7 });
    },
    dalla: (t) => {
      noise(t, { type: 'bandpass', f: 700, f1: 4200, q: 1.6, dur: 0.16, vol: 0.34, a: 0.03 });
      tone(t + 0.12, { f: 120, f1: 44, dur: 0.2, vol: 0.4 });
      noise(t + 0.12, { type: 'bandpass', f: 2700, q: 4, dur: 0.05, vol: 0.2, send: 0.4 });
    },
    // Interfície
    tap: (t) => tone(t, { f: 880, dur: 0.035, vol: 0.15 }),
    tab: (t) => tone(t, { f: 660, dur: 0.04, vol: 0.13 }),
    buy: (t) => {
      SFX.coin(t);
      bell(t + 0.08, 1318.5, 0.1, 0.7);
    },
    pick: (t) => chime(t, [659.3, 987.8], 0.07, 0.07),
    deny: (t) => {
      tone(t, { type: 'square', f: 165, dur: 0.06, vol: 0.1 });
      tone(t + 0.09, { type: 'square', f: 150, dur: 0.07, vol: 0.1 });
    },
  };

  // Una veu per a cada mena: el foc bufa, el glaç dringa, el llamp espetega, el verí fa bombolles, el tall xiula, el cop pica i
  // l'esperit canta. k: com de fort.
  // Com comença cada ulti, just quan la pantalla torna a córrer (les que no hi són comencen amb el seu primer cop)
  const ULTI_VEU = {
    correfoc: (t) => {
      for (const [d, v] of [[0, 0.5], [0.16, 0.28], [0.32, 0.5], [0.42, 0.28], [0.52, 0.28], [0.66, 0.5]]) {
        tone(t + d, { f: 128, f1: 66, dur: 0.16, vol: v });
        noise(t + d, { type: 'bandpass', f: 980, q: 1, dur: 0.03, vol: v * 0.34 });
      }
      noise(t, { type: 'bandpass', f: 700, f1: 2800, q: 0.8, dur: 0.6, vol: 0.2, a: 0.14 });
    },
    gelada: (t) => SFX.glacada(t),
    estels: (t) => [24, 19, 17, 12, 7].forEach((n, i) => bell(t + i * 0.075, 440 * semi(n), 0.05, 1.1)),
    corbs: (t) => {
      SFX.corbs(t);
      SFX.aleteig(t + 0.06);
      SFX.corbs(t + 0.34);
    },
    esbarzer: (t) => {
      SFX.roots(t);
      for (let i = 0; i < 6; i++) noise(t + 0.06 + i * 0.08, { type: 'bandpass', f: 700 + ((i * 331) % 900), f1: 1500, q: 5, dur: 0.07, vol: 0.2, a: 0.01 });
      tone(t, { f: 70, f1: 112, dur: 0.6, vol: 0.3, a: 0.1 });
    },
    arrel: (t) => {
      for (let i = 0; i < 11; i++) noise(t + i * 0.08, { type: 'highpass', f: 2400 + ((i * 977) % 2600), dur: 0.03, vol: 0.09 + 0.012 * i, a: 0.001 });
      tone(t, { type: 'sawtooth', f: 55, f1: 116, dur: 0.95, vol: 0.09, a: 0.2, send: 0.3 });
    },
    mans: (t) => [0, 4, 7, 11, 14, 16].forEach((n, i) => bell(t + i * 0.05, 1046.5 * semi(n), 0.045, 1)),
    passes: (t) => {
      tone(t, { f: 58, f1: 150, dur: 0.34, vol: 0.45, a: 0.05 });
      tone(t, { type: 'sawtooth', f: 87, f1: 220, dur: 0.34, vol: 0.06, a: 0.05, send: 0.4 });
    },
  };
  const VEUS = {
    foc: (t, k) => {
      noise(t, { type: 'bandpass', f: 380, f1: 1500, q: 0.8, dur: 0.2, vol: 0.34 * k, a: 0.012 });
      tone(t, { f: 130, f1: 46, dur: 0.22, vol: 0.34 * k });
    },
    glac: (t, k) => {
      noise(t, { type: 'highpass', f: 5200, dur: 0.06, vol: 0.13 * k, send: 0.4 });
      for (let i = 0; i < 4; i++) tone(t + i * 0.024, { f: 2100 + ((i * 911) % 1700), dur: 0.1, vol: 0.05 * k, a: 0.002, send: 0.4 });
    },
    llamp: (t, k) => {
      for (let i = 0; i < 3; i++) noise(t + i * 0.028, { type: 'highpass', f: 3400 - i * 700, dur: 0.026, vol: 0.26 * k });
      tone(t, { type: 'square', f: 1500, f1: 240, dur: 0.11, vol: 0.055 * k });
    },
    veri: (t, k) => {
      for (let i = 0; i < 4; i++) tone(t + i * 0.045, { f: 210 + ((i * 97) % 160), f1: 430 + ((i * 131) % 260), dur: 0.05, vol: 0.17 * k });
      noise(t, { type: 'bandpass', f: 640, f1: 300, q: 2, dur: 0.18, vol: 0.13 * k });
    },
    tall: (t, k) => {
      noise(t, { type: 'bandpass', f: 2600, f1: 6200, q: 2.4, dur: 0.11, vol: 0.32 * k });
      tone(t + 0.02, { type: 'triangle', f: 2500, f1: 1500, dur: 0.1, vol: 0.07 * k, send: 0.3 });
    },
    cop: (t, k) => {
      tone(t, { f: 150, f1: 44, dur: 0.16, vol: 0.36 * k });
      noise(t, { type: 'bandpass', f: 1100, q: 1.4, dur: 0.045, vol: 0.24 * k });
    },
    esperit: (t, k) => {
      tone(t, { f: 660, f1: 990, dur: 0.3, vol: 0.075 * k, a: 0.04, send: 0.7 });
      tone(t + 0.02, { type: 'triangle', f: 992, f1: 1320, dur: 0.26, vol: 0.045 * k, a: 0.05, send: 0.7 });
    },
  };
  // La nota de sobre puja amb la cadena: se sent que en portes moltes de seguides
  for (const id in REACCIONS) {
    const [a, b] = REACCIONS[id].de;
    SFX[`r_${id}`] = (t, o) => {
      VEUS[a](t, 0.72);
      VEUS[b](t + 0.05, 0.8);
      tone(t + 0.03, { type: 'triangle', f: 392 * semi([0, 2, 4, 7, 9][(o.n || 0) % 5] + 12 * Math.min(2, Math.floor((o.n || 0) / 20))), dur: 0.13, vol: 0.06, send: 0.3 });
    };
  }

  // No es repeteix el mateix so més sovint que `gap` segons
  const lastAt = {};
  function sfx(name, o = {}, gap = 0.035) {
    const fn = SFX[name];
    if (!fn) return false;
    const t = Math.max(ctx.currentTime, o.at || 0);
    if (lastAt[name] !== undefined && t - lastAt[name] < gap) return false;
    lastAt[name] = t;
    fn(t + 0.002, o);
    return true;
  }

  // ---------- Música ----------

  // Cada tema: coixí d'acords lents, baix, notes soltes amb eco i, contra els caps finals, un tambor greu.
  let mus = null;
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = 0.6;
  const fb = mk(0.34, delay);
  delay.connect(fb);
  delay.connect(mk(0.6, musBus));
  delay.connect(mk(0.5, musRev));

  function pad(t, th, chord, g, hi) {
    const dur = th.bar;
    const fl = ctx.createBiquadFilter();
    fl.type = 'lowpass';
    fl.Q.value = 0.6;
    fl.frequency.setValueAtTime(th.cut * 0.6, t);
    fl.frequency.linearRampToValueAtTime(th.cut * (hi ? 1.5 : 1.15), t + dur * 0.55);
    fl.frequency.linearRampToValueAtTime(th.cut * 0.6, t + dur + 2.4);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0.0001, t);
    vg.gain.linearRampToValueAtTime(1, t + 1.9);
    vg.gain.setValueAtTime(1, t + dur);
    vg.gain.linearRampToValueAtTime(0.0001, t + dur + 2.6);
    fl.connect(vg);
    vg.connect(g);
    vg.connect(mk(0.45, musRev));
    chord.forEach((n, i) => {
      const f = th.root * semi(n);
      for (const [type, det, vol] of [['triangle', -6, 0.034], ['sawtooth', 7, th.warm ? 0.011 : 0.015]]) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = det + i * 1.5;
        const og = mk(vol * (i === 0 ? 1.15 : 1), fl);
        o.connect(og);
        o.start(t);
        o.stop(t + dur + 2.7);
      }
    });
    // Baix
    let bf = (th.root * semi(chord[0])) / 2;
    while (bf < 42) bf *= 2;
    const b = ctx.createOscillator();
    b.type = 'sine';
    b.frequency.value = bf;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(0.11, t + 1.4);
    bg.gain.setValueAtTime(0.11, t + dur - 0.4);
    bg.gain.linearRampToValueAtTime(0.0001, t + dur + 1.6);
    b.connect(bg);
    bg.connect(g);
    b.start(t);
    b.stop(t + dur + 1.7);
  }

  function pluck(t, f, vol, g) {
    const dry = mk(1, g);
    const wet = mk(0.55, delay);
    for (const [k, amp, d] of [[1, 1, 1.3], [2, 0.3, 0.7], [3.01, 0.11, 0.35]]) {
      tone(t, { f: f * k, dur: d, vol: vol * amp, a: 0.006, dest: dry, send: 0.4, sendTo: musRev });
      tone(t, { f: f * k, dur: d, vol: vol * amp, a: 0.006, dest: wet });
    }
  }

  // L'instrument de la melodia de cada zona
  function voice(t, th, f, vol, g) {
    const kind = th.voice || 'pluck';
    if (kind === 'bell') return bell(t, f, vol * 0.8, 1.1, g, musRev);
    if (kind === 'reed') {
      // Flauta de canya: entra a poc a poc, amb una octava a sota
      tone(t, { type: 'triangle', f, dur: 1.5, vol: vol * 0.85, a: 0.09, dest: g, send: 0.5, sendTo: musRev });
      tone(t, { f: f / 2, dur: 1.2, vol: vol * 0.4, a: 0.12, dest: g });
      return;
    }
    if (kind === 'glass') {
      // Vidre: parcials aguts i llargs, amb eco
      for (const [k, amp, d] of [[1, 1, 1.8], [2, 0.4, 1.2], [3, 0.16, 0.7], [4.2, 0.07, 0.4]]) {
        tone(t, { f: f * k, dur: d, vol: vol * amp * 0.8, a: 0.004, dest: g, send: 0.6, sendTo: musRev });
        tone(t, { f: f * k, dur: d * 0.6, vol: vol * amp * 0.45, a: 0.004, dest: mk(0.55, delay) });
      }
      return;
    }
    if (kind === 'pick') {
      // Corda greu i seca, com picada amb ferro
      tone(t, { type: 'sawtooth', f: f / 2, dur: 0.5, vol: vol * 0.32, a: 0.004, dest: g, send: 0.25, sendTo: musRev });
      tone(t, { type: 'triangle', f, dur: 0.8, vol: vol * 0.9, a: 0.004, dest: g, send: 0.3, sendTo: musRev });
      return;
    }
    pluck(t, f, vol, g);
  }

  // El pols propi de cada zona, fora dels caps finals
  function beat(t, th, chord, i, sd, g) {
    if (th.beat === 'cor') {
      // Un batec lent, cada dos compassos
      if (i % 2 === 0) for (const [s, v] of [[0, 0.15], [0.42, 0.1]]) drum(t + s, g, v);
    } else if (th.beat === 'pas') {
      drum(t, g, 0.12);
    } else if (th.beat === 'enclusa') {
      // Cops de martell llunyans
      for (const s of [0, 4]) {
        tone(t + s * sd, { type: 'square', f: 1250, dur: 0.05, vol: 0.02, dest: g, send: 0.5, sendTo: musRev });
        noise(t + s * sd, { type: 'bandpass', f: 3200, q: 4, dur: 0.05, vol: 0.05, dest: g, send: 0.5, sendTo: musRev });
        drum(t + s * sd, g, 0.1);
      }
    } else if (th.beat === 'arpegi') {
      // Les notes de l'acord, una a una, molt amunt
      for (const [k, s] of [[0, 1], [1, 3], [2, 5], [3, 7]]) {
        let f = th.root * semi(chord[k % chord.length]);
        while (f < 880) f *= 2;
        tone(t + s * sd, { f, dur: 0.7, vol: 0.022, a: 0.004, dest: g, send: 0.7, sendTo: musRev });
      }
    }
  }

  function drum(t, g, vol = 0.34) {
    tone(t, { f: 78, f1: 36, dur: 0.3, vol, dest: g });
    noise(t, { f: 180, dur: 0.12, vol: vol * 0.35, dest: g });
  }

  function bar(m) {
    const th = m.th;
    const t = m.next;
    const i = m.bar;
    const R = m.R;
    const chord = th.chords[i % th.chords.length];
    pad(t, th, chord, m.gain, m.boss);
    const steps = 8;
    const sd = th.bar / steps;
    const sc = th.scale;
    const pitch = (deg, lo = 330, hi = 1320) => {
      let f = th.root * semi(sc[deg % sc.length] + 12 * Math.floor(deg / sc.length));
      while (f < lo) f *= 2;
      while (f > hi) f /= 2;
      return f;
    };
    // El motiu de la zona: un compàs sí i un no. Contra el cap final, sempre, més greu i doblat
    const tune = th.motif && (m.boss || i % 2 === 0);
    if (tune) {
      for (const [s, deg] of th.motif) {
        const f = pitch(deg + (i % 4 === 2 ? 1 : 0));
        voice(t + s * sd, th, m.boss ? f / 2 : f, 0.13, m.gain);
        if (m.boss) voice(t + s * sd + 0.02, th, f, 0.065, m.gain);
      }
    }
    // Entremig, un passeig per l'escala, amb silencis (més escàs quan sona el motiu)
    for (let s = 0; s < steps; s++) {
      const p = (m.boss ? 1.5 : 1) * th.pluck * (s % 2 ? 0.75 : 1.15) * (tune ? 0.35 : 1);
      if (R() > p) continue;
      m.walk = Math.max(0, Math.min(9, m.walk + Math.round((R() - 0.5) * 4.4)));
      pluck(t + s * sd + (R() - 0.5) * 0.04, pitch(m.walk), 0.085 + R() * 0.035, m.gain);
    }
    if (m.boss) {
      for (const s of [0, 3, 4, 6]) drum(t + s * sd, m.gain, s === 0 ? 0.3 : 0.2);
      // Un baix que no para: setze pulsacions per compàs
      let bf = (th.root * semi(chord[0])) / 2;
      while (bf < 55) bf *= 2;
      while (bf > 110) bf /= 2;
      for (let s = 0; s < steps * 2; s++) tone(t + (s * sd) / 2, { type: 'triangle', f: s % 4 === 3 ? bf * 1.5 : bf, dur: 0.22, vol: s % 2 ? 0.14 : 0.2, a: 0.006, dest: m.gain });
      // Contra l'últim cap, cada fase hi afegeix coses: un platet a contratemps, i després campanes i el doble de cops
      if (m.boss >= 2) for (let s = 0; s < steps; s++) noise(t + (s + 0.5) * sd, { type: 'highpass', f: 5400, dur: 0.05, vol: s % 2 ? 0.05 : 0.03, dest: m.gain });
      if (m.boss >= 3) {
        for (const s of [1, 5, 7]) drum(t + s * sd, m.gain, 0.17);
        for (const s of [0, 4]) bell(t + s * sd, th.root * semi(chord[0]) * 2, 0.075, 1.5, m.gain, musRev);
      }
    } else beat(t, th, chord, i, sd, m.gain);
    m.next += th.bar;
    m.bar++;
  }

  // Programa la música fins al moment `until` (en segons del rellotge de l'àudio)
  function musicUntil(until) {
    if (!mus) return;
    for (let guard = 0; mus.next < until && guard < 64; guard++) bar(mus);
  }

  function setMusic(name, boss = false) {
    const th = THEMES[name] || null;
    if (th) key = th;
    if (mus && mus.th === th) {
      mus.boss = boss;
      return;
    }
    const now = ctx.currentTime;
    if (mus) {
      const g = mus.gain;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0.0001, now + 1.6);
      setTimeout(() => g.disconnect(), 9000);
      mus = null;
    }
    if (!th) return;
    const gain = mk(0.0001, musBus);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1, now + 1.2);
    mus = { th, name, boss, gain, next: now + 0.15, bar: 0, walk: 4, R: rng(name.length * 97 + 5) };
  }

  // ---------- Ambient ----------
  // Sons solts que fan la sala: cada un surt de tant en tant (`every`, en segons de mitjana) i no és mai igual.
  const U = (R, a, b) => a + R() * (b - a);
  const amb1 = { dest: ambBus, sendTo: ambRev };
  const crackle = (t, R, vol) => {
    for (let k = 0, n = 1 + Math.floor(R() * 3); k < n; k++) noise(t + k * U(R, 0.03, 0.09), { type: 'highpass', f: U(R, 2200, 4200), dur: 0.014, vol: vol * U(R, 0.5, 1), a: 0.001, ...amb1 });
  };
  const AMBIENT = {
    // Cripta: gotes que cauen lluny i un fons greu
    gotes: [
      { every: 2.3, make: (t, R) => {
        const f = U(R, 1300, 2300);
        tone(t, { f, f1: f * 0.62, dur: 0.07, vol: 0.06, send: 0.9, ...amb1 });
        if (R() < 0.3) tone(t + U(R, 0.09, 0.16), { f: f * 1.2, f1: f * 0.8, dur: 0.05, vol: 0.035, send: 0.9, ...amb1 });
      } },
      { every: 8, make: (t, R) => noise(t, { f: U(R, 70, 110), dur: 3.6, vol: 0.05, a: 1.4, ...amb1 }) },
    ],
    // Pantà: granotes, insectes i bombolles
    aiguamoll: [
      { every: 3.4, make: (t, R) => {
        const f = U(R, 140, 195);
        for (let k = 0, n = 2 + Math.floor(R() * 2); k < n; k++) tone(t + k * 0.13, { type: 'square', f, f1: f * 1.25, dur: 0.07, vol: 0.016, a: 0.01, send: 0.4, ...amb1 });
      } },
      { every: 2.2, make: (t, R) => {
        const f = U(R, 4800, 6400);
        for (let k = 0; k < 4; k++) noise(t + k * 0.06, { type: 'bandpass', f, q: 9, dur: 0.035, vol: 0.02, a: 0.004, ...amb1 });
      } },
      { every: 4.2, make: (t, R) => tone(t, { f: U(R, 260, 380), f1: U(R, 560, 760), dur: 0.08, vol: 0.035, a: 0.01, send: 0.5, ...amb1 }) },
    ],
    // Brasa: el foc espetega, la forja bufa i algú pica ferro lluny
    forja: [
      { every: 0.45, make: (t, R) => crackle(t, R, 0.05) },
      { every: 2.4, make: (t, R) => noise(t, { f: U(R, 180, 260), dur: 2.8, vol: 0.05, a: 1.1, ...amb1 }) },
      { every: 7.5, make: (t, R) => {
        tone(t, { type: 'square', f: U(R, 1100, 1400), dur: 0.06, vol: 0.012, send: 1, ...amb1 });
        noise(t, { type: 'bandpass', f: 3000, q: 4, dur: 0.05, vol: 0.035, send: 1, ...amb1 });
      } },
    ],
    // Geoda: dringadissa de cristalls i un aire que xiula
    cristalls: [
      { every: 1.7, make: (t, R) => {
        const f = U(R, 2200, 4400);
        tone(t, { f, dur: U(R, 0.3, 0.7), vol: 0.02, send: 1, ...amb1 });
        if (R() < 0.4) tone(t + 0.07, { f: f * 1.5, dur: 0.3, vol: 0.012, send: 1, ...amb1 });
      } },
      { every: 5, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 600, 800), f1: U(R, 950, 1300), q: 2.2, dur: 3.2, vol: 0.03, a: 1.3, ...amb1 }) },
    ],
    // Taller: l'aire d'una sala de fusta, un tic-tac de paret i, de tant en tant, un que dona corda
    rellotge: [
      { every: 3.2, make: (t, R) => noise(t, { f: U(R, 180, 240), dur: 2.6, vol: 0.03, a: 1, ...amb1 }) },
      { every: 2.2, make: (t, R) => {
        for (let k = 0; k < 2; k++) noise(t + k * 0.5, { type: 'bandpass', f: k ? 1500 : 2100, q: 5, dur: 0.05, vol: 0.12, a: 0.002, send: 1, ...amb1 });
      } },
      { every: 8, make: (t, R) => {
        for (let k = 0; k < 7; k++) noise(t + k * 0.09, { type: 'bandpass', f: U(R, 2400, 3000), q: 5, dur: 0.035, vol: 0.05, a: 0.002, ...amb1 });
      } },
    ],
    // Maquinària: rodes grosses que giren lluny i metall que cruix
    maquina: [
      { every: 1.5, make: (t, R) => noise(t, { f: U(R, 130, 170), dur: 1, vol: 0.07, a: 0.35, ...amb1 }) },
      { every: 3.1, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 850, 1100), q: 6, dur: 0.09, vol: 0.05, a: 0.003, send: 1, ...amb1 }) },
      { every: 9, make: (t, R) => bell(t, U(R, 130, 150), 0.02, 2.2, ambBus, ambRev) },
    ],
    // Campanar: vent a gran alçada, bigues que cruixen i una campana petita
    altura: [
      { every: 3.4, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 420, 560), f1: U(R, 260, 360), q: 1.4, dur: 4, vol: 0.055, a: 1.5, ...amb1 }) },
      { every: 7, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 300, 380), q: 11, dur: 0.3, vol: 0.04, a: 0.05, send: 1, ...amb1 }) },
      { every: 10, make: (t, R) => bell(t, U(R, 290, 330), 0.018, 2, ambBus, ambRev) },
    ],
    // El fons: vent en un lloc molt gran i una campana que no se sap d'on ve
    buit: [
      { every: 3.8, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 260, 340), f1: U(R, 160, 210), q: 1.6, dur: 4.6, vol: 0.06, a: 1.8, ...amb1 }) },
      { every: 11, make: (t, R) => bell(t, U(R, 180, 210), 0.018, 1.6, ambBus, ambRev) },
    ],
    // L'Hort: el vent entre les canyes seques, grills i algun corb lluny
    tardor: [
      { every: 3.1, make: (t, R) => {
        noise(t, { type: 'bandpass', f: U(R, 700, 950), f1: U(R, 420, 600), q: 0.8, dur: 3.4, vol: 0.05, a: 1.3, ...amb1 });
        for (let k = 0, n = 3 + Math.floor(R() * 4); k < n; k++) noise(t + 0.8 + k * U(R, 0.1, 0.24), { type: 'bandpass', f: U(R, 2600, 3800), q: 2.5, dur: 0.05, vol: 0.022, a: 0.012, ...amb1 });
      } },
      { every: 2.6, make: (t, R) => {
        const f = U(R, 3500, 4100);
        for (let k = 0; k < 3; k++) noise(t + k * 0.08, { type: 'bandpass', f, q: 11, dur: 0.05, vol: 0.013, a: 0.004, ...amb1 });
      } },
      { every: 8.5, make: (t, R) => {
        const f = U(R, 520, 640);
        for (let k = 0, n = 2 + Math.floor(R() * 2); k < n; k++) {
          tone(t + k * 0.34, { type: 'sawtooth', f, f1: f * 0.74, dur: 0.2, vol: 0.011, a: 0.03, send: 1, ...amb1 });
          noise(t + k * 0.34, { type: 'bandpass', f: f * 2.4, q: 2, dur: 0.18, vol: 0.02, a: 0.03, send: 1, ...amb1 });
        }
      } },
    ],
    // El Pont: el riu molt avall, el vent entre les pedres i una cadena que grinyola
    riu: [
      { every: 1.6, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 380, 520), q: 0.6, dur: 2.4, vol: 0.045, a: 0.9, ...amb1 }) },
      { every: 4.6, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 640, 820), f1: U(R, 340, 460), q: 1.5, dur: 3.6, vol: 0.045, a: 1.4, ...amb1 }) },
      { every: 7.5, make: (t, R) => {
        const f = U(R, 620, 760);
        for (let k = 0; k < 2; k++) tone(t + k * 0.55, { type: 'sawtooth', f: f * (k ? 0.9 : 1), f1: f * (k ? 1.02 : 0.88), dur: 0.26, vol: 0.006, a: 0.08, send: 1, ...amb1 });
      } },
    ],
    // La Presó: gotes, una cadena que algú arrossega lluny i un manyoc de claus que passa
    masmorra: [
      { every: 3, make: (t, R) => {
        const f = U(R, 1100, 1900);
        tone(t, { f, f1: f * 0.6, dur: 0.08, vol: 0.05, send: 1, ...amb1 });
      } },
      { every: 6, make: (t, R) => noise(t, { f: U(R, 80, 125), dur: 3.4, vol: 0.055, a: 1.3, ...amb1 }) },
      { every: 5.5, make: (t, R) => {
        for (let k = 0, n = 5 + Math.floor(R() * 5); k < n; k++) noise(t + k * U(R, 0.08, 0.14), { type: 'bandpass', f: U(R, 2300, 3400), q: 8, dur: 0.045, vol: 0.022, a: 0.003, send: 1, ...amb1 });
      } },
      { every: 9.5, make: (t, R) => {
        for (let k = 0, n = 3 + Math.floor(R() * 3); k < n; k++) tone(t + k * U(R, 0.05, 0.11), { type: 'triangle', f: U(R, 2600, 3900), dur: 0.12, vol: 0.009, send: 1, ...amb1 });
      } },
    ],
    // La Vetlla: grills, el foc i un mussol lluny
    nit: [
      { every: 0.9, make: (t, R) => crackle(t, R, 0.04) },
      { every: 1.9, make: (t, R) => {
        const f = U(R, 3900, 4600);
        for (let k = 0; k < 4; k++) noise(t + k * 0.07, { type: 'bandpass', f, q: 11, dur: 0.045, vol: 0.016, a: 0.004, ...amb1 });
      } },
      { every: 9, make: (t, R) => {
        const f = U(R, 330, 380);
        tone(t, { f, f1: f * 0.92, dur: 0.24, vol: 0.03, a: 0.05, send: 1, ...amb1 });
        tone(t + 0.42, { f: f * 0.97, f1: f * 0.86, dur: 0.5, vol: 0.03, a: 0.06, send: 1, ...amb1 });
      } },
    ],
    // El far: les onades que piquen molt avall, el vent a gran alçada i una gavina perduda
    mar: [
      { every: 4.4, make: (t, R) => {
        noise(t, { f: U(R, 260, 340), f1: U(R, 520, 700), dur: 3.4, vol: 0.085, a: 1.5, ...amb1 });
        noise(t + 1.3, { type: 'highpass', f: U(R, 2300, 3000), dur: 2.2, vol: 0.016, a: 0.7, ...amb1 });
      } },
      { every: 5.2, make: (t, R) => noise(t, { type: 'bandpass', f: U(R, 380, 500), f1: U(R, 250, 330), q: 1.7, dur: 4.4, vol: 0.05, a: 1.8, ...amb1 }) },
      { every: 14, make: (t, R) => {
        const f = U(R, 980, 1150);
        for (let k = 0, n = 2 + Math.floor(R() * 2); k < n; k++) tone(t + k * 0.42, { type: 'triangle', f, f1: f * 0.76, dur: 0.26, vol: 0.009, a: 0.06, send: 1, ...amb1 });
      } },
    ],
    // Campament: la foguera i els grills
    foc: [
      { every: 0.6, make: (t, R) => crackle(t, R, 0.04) },
      { every: 3, make: (t, R) => noise(t, { f: U(R, 200, 300), dur: 2.6, vol: 0.03, a: 1, ...amb1 }) },
      { every: 3.2, make: (t, R) => {
        for (let k = 0; k < 3; k++) noise(t + k * 0.075, { type: 'bandpass', f: 4300, q: 11, dur: 0.045, vol: 0.013, a: 0.004, ...amb1 });
      } },
    ],
  };
  let amb = null;
  function setAmbient(name) {
    const th = THEMES[name];
    const kind = th && AMBIENT[th.amb] ? th.amb : null;
    if (amb && amb.kind === kind) return;
    if (!kind) return void (amb = null);
    const R = rng(kind.length * 131 + 3);
    const now = ctx.currentTime;
    amb = { kind, R, next: AMBIENT[kind].map((l) => now + 0.3 + R() * l.every) };
  }
  // Programa l'ambient fins al moment `until`
  function ambientUntil(until) {
    if (!amb) return;
    AMBIENT[amb.kind].forEach((l, k) => {
      for (let guard = 0; amb.next[k] < until && guard < 64; guard++) {
        l.make(amb.next[k], amb.R);
        amb.next[k] += l.every * (0.45 + amb.R() * 1.1);
      }
    });
  }

  const fade = (bus, v, t = 0.25) => {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.linearRampToValueAtTime(v, now + t);
  };

  return {
    ctx,
    sfx,
    names: Object.keys(SFX),
    setMusic,
    musicUntil,
    setKey: (name) => {
      if (THEMES[name]) key = THEMES[name];
    },
    setAmbient,
    ambientUntil,
    ambientVolume: (v) => fade(ambBus, v * AMB, 0.6),
    get ambient() {
      return amb ? amb.kind : null;
    },
    sfxVolume: (v) => fade(sfxBus, v * SFXV),
    musicVolume: (v) => fade(musBus, v * MUS, 0.6),
    get music() {
      return mus ? mus.name : null;
    },
  };
}

// ---------- El so del joc ----------

const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
let eng = null;
let want = { theme: null, boss: false };
const opts = { so: true, musica: true, vibra: true };

function ensure() {
  if (eng || !AC) return eng;
  try {
    eng = createEngine(new AC({ latencyHint: 'interactive' }));
  } catch (_) {
    return null;
  }
  eng.sfxVolume(opts.so ? 1 : 0);
  eng.ambientVolume(opts.so ? 1 : 0);
  eng.musicVolume(opts.musica ? 1 : 0);
  setInterval(() => {
    if (eng.ctx.state !== 'running') return;
    if (opts.musica) eng.musicUntil(eng.ctx.currentTime + 1.5);
    // L'ambient és so, no música: va amb l'interruptor del so
    if (opts.so) eng.ambientUntil(eng.ctx.currentTime + 1.5);
  }, 300);
  return eng;
}

// Els navegadors només deixen sonar després d'un gest: s'engega al primer toc
export function unlock() {
  const e = ensure();
  if (!e) return;
  if (e.ctx.state === 'suspended') e.ctx.resume().catch(() => {});
  if (opts.musica && want.theme && !want.mut && e.music !== want.theme) e.setMusic(want.theme, want.boss);
  if (opts.so && want.theme) e.setAmbient(want.theme);
}

export function init(o) {
  Object.assign(opts, o);
  if (typeof window === 'undefined') return;
  for (const ev of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(ev, unlock, { passive: true });
  document.addEventListener('visibilitychange', () => sleep(document.hidden));
}

// Atura o reprèn tot el so (quan el joc queda amagat)
export function sleep(on) {
  if (!eng) return;
  (on ? eng.ctx.suspend() : eng.ctx.resume()).catch(() => {});
}

export function setOptions(o) {
  Object.assign(opts, o);
  if (!eng) return;
  eng.sfxVolume(opts.so ? 1 : 0);
  eng.ambientVolume(opts.so ? 1 : 0);
  eng.setAmbient(opts.so ? want.theme : null);
  eng.musicVolume(opts.musica ? 1 : 0);
  if (!opts.musica) eng.setMusic(null);
  else if (want.theme && !want.mut) eng.setMusic(want.theme, want.boss);
}

const played = {}; // quants cops ha sonat cada efecte (per a proves)
let callat = false;
// Mentre es mou el que no és el joc (les mostres de les targetes), ni sona ni vibra res
export const calla = (si) => (callat = si);
export function play(name, o, gap) {
  if (callat || !eng || !opts.so || eng.ctx.state !== 'running') return;
  // Un so que falla no ha d'aturar mai el joc
  try {
    if (eng.sfx(name, o, gap)) played[name] = (played[name] || 0) + 1;
  } catch (e) {
    console.error('so', name, e);
  }
}

export function music(theme, boss = false) {
  want = { theme, boss, mut: false };
  if (!eng) return;
  eng.setKey(theme);
  if (opts.so) eng.setAmbient(theme);
  if (opts.musica && eng.ctx.state === 'running') eng.setMusic(theme, boss);
}

// La música s'esvaeix i queda només el lloc: el silenci d'abans d'un cap final. Torna quan se'n demana una altra (vegeu `music`)
export function silenci() {
  want.mut = true;
  if (eng) eng.setMusic(null);
}

export function buzz(ms) {
  if (callat || !opts.vibra || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(ms);
  } catch (_) { /* no hi ha vibració */ }
}

export const state = () => ({ on: !!eng, running: !!eng && eng.ctx.state === 'running', music: eng ? eng.music : null, ambient: eng ? eng.ambient : null, want: want.theme, boss: want.boss, played: { ...played }, ...opts });
