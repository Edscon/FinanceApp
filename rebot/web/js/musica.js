// musica.js — la música: fosca, de cova. Gairebé tota és feta aquí mateix: els instruments es calculen el primer cop que calen (una nota per a cada tros
// del registre) i després només se'n toquen les mostres, que costa molt menys que sintetitzar-los nota a nota mentre es juga. Uns quants llocs la tenen
// gravada. `FONTS` són els instruments, `TEMES` les partitures, `GRAVADES` les pistes i `creaMusica` qui ho toca. Els efectes i l'ambient són a audio.js.

export const SR = 32000; // les mostres. No hi ha res d'agut: amb això n'hi ha de sobres
const TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function atzar(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Les eines ----------

const nova = (segons) => new Float32Array(Math.round(segons * SR));

// Un filtre de segon ordre, sobre el mateix so
function filtra(d, tipus, f, q = 0.7) {
  const w = (TAU * Math.min(f, SR * 0.46)) / SR;
  const c = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  const a0 = 1 + al;
  let [b0, b1, b2] = tipus === 'greus' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : tipus === 'aguts' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [al, 0, -al];
  [b0, b1, b2] = [b0 / a0, b1 / a0, b2 / a0];
  const [a1, a2] = [(-2 * c) / a0, (1 - al) / a0];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < d.length; i++) {
    const x = d[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    d[i] = y;
  }
  return d;
}
const greus = (d, f, q) => filtra(d, 'greus', f, q);
const aguts = (d, f, q) => filtra(d, 'aguts', f, q);
const banda = (d, f, q) => filtra(d, 'banda', f, q);

// Un parcial que s'apaga sol: T, els segons que triga a perdre 60 dB
function parcial(d, f, amp, T, des = 0) {
  if (f > SR * 0.45) return;
  const w = (TAU * f) / SR;
  const r = 10 ** (-3 / (T * SR));
  const [k1, k2] = [2 * r * Math.cos(w), -r * r];
  let y1 = 0;
  let y2 = -Math.sin(w) / r;
  y1 = 0;
  for (let i = des; i < d.length; i++) {
    const y = k1 * y1 + k2 * y2;
    d[i] += amp * y1;
    y2 = y1;
    y1 = y;
  }
}
// Una serra sense els aguts que no hi caben. cents(t): el que es desafina a cada moment
function serrada(d, f, amp, fase, cents) {
  let p = fase;
  let dt = f / SR;
  for (let i = 0; i < d.length; i++) {
    if (cents && !(i & 31)) dt = (f * 2 ** (cents(i / SR) / 1200)) / SR;
    p += dt;
    if (p >= 1) p -= 1;
    let y = 2 * p - 1;
    if (p < dt) {
      const x = p / dt;
      y -= x + x - x * x - 1;
    } else if (p > 1 - dt) {
      const x = (p - 1) / dt;
      y -= x * x + x + x + 1;
    }
    d[i] += y * amp;
  }
}
function soroll(d, R, amp = 1) {
  for (let i = 0; i < d.length; i++) d[i] += (R() * 2 - 1) * amp;
  return d;
}
// La forma: puja en `a` segons, s'aguanta fins a `fi` i s'apaga en `r`. T: si s'apaga sol des que ha pujat, en quants segons
function forma(d, a, T = 0, fi = 0, r = 0) {
  const na = Math.max(1, a * SR);
  const k = T ? 10 ** (-3 / (T * SR)) : 1;
  let g = 1;
  for (let i = 0; i < d.length; i++) {
    const x = Math.min(1, i / na);
    d[i] *= x * x * (3 - 2 * x) * g;
    if (i > na) g *= k;
    if (r && i > fi * SR) d[i] *= Math.max(0, 1 - (i / SR - fi) / r) ** 2;
  }
  return d;
}
const suma = (d, e, amp = 1, des = 0) => {
  for (let i = 0; i < e.length && i + des < d.length; i++) d[i + des] += e[i] * amp;
  return d;
};
const satura = (d, k) => {
  const n = Math.tanh(k);
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k) / n;
  return d;
};
// El pic, sempre al mateix lloc; i el final, a zero, que no faci cap clic
function anivella(d, pic = 0.9) {
  let m = 0;
  for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  const n = Math.min(d.length, Math.round(0.02 * SR));
  for (let i = 0; i < d.length; i++) d[i] *= (pic / (m || 1)) * Math.min(1, (d.length - 1 - i) / n);
  return d;
}
// La mateixa font passada per uns quants ressonadors: el cos d'un instrument o una boca
function ressona(font, L) {
  const d = new Float32Array(font.length);
  for (const [f, q, amp] of L) suma(d, banda(font.slice(), f, q), amp);
  return d;
}

export const eines = { nova, soroll, greus, aguts, banda, parcial, serrada, forma, suma, satura, anivella }; // per als efectes (cops.js)

// ---------- Els instruments ----------

// notes: a quines (MIDI) se'n fa una mostra; les altres surten de la més propera. fes(f, R): la mostra. vol, lloc (d'esquerra a dreta), cova (la part que
// va a la reverberació) i eco: com seu a la mescla
export const FONTS = {
  // Un violoncel que pica l'arc: el que porta el ritme
  arc: {
    notes: [28, 33, 38, 43, 48], vol: 0.5, lloc: -0.12, cova: 0.16,
    fes(f, R) {
      const d = nova(0.75);
      for (const c of [-7, 0, 8]) serrada(d, f * 2 ** (c / 1200), 0.33, R());
      const cos = ressona(d, [[190, 2.2, 0.8], [330, 2.6, 0.9], [620, 2.4, 0.7], [1150, 2, 0.62], [2400, 1.6, 0.42]]);
      greus(suma(cos, greus(d.slice(), Math.max(240, f * 3)), 0.7), 4200);
      const fre = banda(soroll(nova(0.75), R, 0.5), 1900, 1.1);
      suma(cos, forma(fre, 0.004, 0.09), 0.9);
      return forma(cos, 0.012, 0.62);
    },
  },
  // Cordes greus que s'aguanten
  corda: {
    notes: [36, 43, 50, 57, 64, 71], vol: 0.24, lloc: 0.1, cova: 0.42,
    fes(f, R) {
      const d = nova(6.5);
      for (const c of [-13, -5, 4, 12]) {
        const [v, a, b] = [4.4 + R() * 1.2, R() * TAU, R() * TAU];
        serrada(d, f, 0.25, R(), (t) => c + 5 * Math.sin(TAU * v * t + a) + 4 * Math.sin(TAU * 0.31 * t + b));
      }
      const cos = ressona(d, [[290, 1.4, 0.8], [560, 1.6, 0.7], [1050, 1.8, 0.34]]);
      return forma(greus(suma(cos, greus(d, Math.max(300, f * 2.2)), 0.7), 1900), 0.7, 0, 4.7, 1.8);
    },
  },
  // Un cor d'homes, ben endins de la cova: «u» fosca que s'obre una mica
  cor: {
    notes: [45, 52, 59, 66], vol: 0.3, lloc: 0, cova: 0.7,
    fes(f, R) {
      const d = nova(6.5);
      for (let k = 0; k < 5; k++) {
        const veu = nova(6.5);
        const [c, v, a, des] = [(k - 2) * 7 + (R() - 0.5) * 6, 4.7 + R() * 1.3, R() * TAU, Math.round(R() * 0.12 * SR)];
        serrada(veu, f, 0.3, R(), (t) => c + Math.min(1, t / 1.4) * 15 * Math.sin(TAU * v * t + a));
        suma(d, veu, 1, des);
      }
      suma(d, soroll(nova(6.5), R, 0.05));
      greus(d, 1500, 0.6);
      const u = ressona(d, [[330, 5, 1], [720, 6, 0.5], [2350, 8, 0.1]]);
      const o = ressona(d, [[480, 5, 1], [900, 6, 0.62], [2500, 8, 0.14]]);
      for (let i = 0; i < u.length; i++) {
        const x = 0.5 - 0.5 * Math.cos(Math.min(1, i / (3.2 * SR)) * Math.PI);
        u[i] = u[i] * (1 - 0.8 * x) + o[i] * 0.8 * x;
      }
      return forma(u, 0.55, 0, 4.5, 2);
    },
  },
  // Una serra musical: el plany que porta la melodia
  serra: {
    notes: [62, 69, 76, 83], vol: 0.2, lloc: 0.22, cova: 0.75, eco: 0.3,
    fes(f, R) {
      const d = nova(4.2);
      const a = R() * TAU;
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        const c = -70 * Math.exp(-t * 16) + Math.min(1, t / 0.7) * 26 * Math.sin(TAU * 5.4 * t + a);
        p += (f * 2 ** (c / 1200)) / SR;
        const w = TAU * p;
        d[i] = Math.sin(w) + 0.16 * Math.sin(2 * w + 0.4) + 0.07 * Math.sin(3 * w) + 0.02 * Math.sin(5 * w);
      }
      suma(d, banda(soroll(nova(4.2), R), f * 2, 5), 0.06);
      return forma(d, 0.13, 7, 2.9, 1.3);
    },
  },
  // Un piano vell, amb un drap entre les cordes i els martells
  piano: {
    notes: [38, 45, 52, 59, 66, 73, 80], vol: 0.34, lloc: -0.18, cova: 0.38, eco: 0.12,
    fes(f, R) {
      const d = nova(3.4);
      for (let k = 1; k <= 13; k++) {
        const fk = k * f * Math.sqrt(1 + 0.00035 * k * k);
        const amp = (Math.abs(Math.sin(Math.PI * k * 0.137)) + 0.05) / k ** 1.45 / (1 + (fk / 1500) ** 2);
        const T = (6.5 * (110 / f) ** 0.35) / (1 + 0.32 * k);
        parcial(d, fk, amp, T);
        parcial(d, fk * 1.0006, amp * 0.6, T * 1.5, Math.round(R() * 20));
      }
      suma(d, forma(greus(soroll(nova(0.12), R), 420), 0.002, 0.07), 1.6);
      return forma(greus(d, 2600), 0.003);
    },
  },
  // Una caixeta de música que algú ha deixat oberta
  caixa: {
    notes: [67, 74, 81, 88], vol: 0.3, lloc: 0.26, cova: 0.5, eco: 0.5,
    fes(f, R) {
      const d = nova(2.2);
      for (const [k, amp, T] of [[1, 1, 2.6], [1.003, 0.35, 2.2], [2.01, 0.12, 1.2], [3.9, 0.1, 0.5], [5.42, 0.16, 0.38], [6.79, 0.06, 0.24]]) parcial(d, f * k, amp, T);
      suma(d, forma(banda(soroll(nova(0.03), R), 3600, 1.5), 0.001, 0.02), 0.5);
      return forma(d, 0.002);
    },
  },
  // Vidre: com la caixeta, però sense principi, com si el toquessin amb un dit moll
  vidre: {
    notes: [67, 74, 81, 88], vol: 0.2, lloc: -0.3, cova: 0.7, eco: 0.45,
    fes(f) {
      const d = nova(2.6);
      for (const [k, amp, T] of [[1, 1, 2.8], [1.004, 0.6, 2.8], [2.76, 0.2, 1.3], [5.4, 0.07, 0.6]]) parcial(d, f * k, amp, T);
      return forma(d, 0.022);
    },
  },
  // Una canya greu, de nas: la veu del Pantà
  canya: {
    notes: [55, 62, 69, 76], vol: 0.25, lloc: 0.2, cova: 0.5, eco: 0.26,
    fes(f, R) {
      const d = nova(2.6);
      const a = R() * TAU;
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        p += (f * 2 ** ((-45 * Math.exp(-t * 22) + Math.min(1, t / 0.6) * 14 * Math.sin(TAU * 4.8 * t + a)) / 1200)) / SR;
        const w = TAU * p;
        d[i] = Math.sin(w) + 0.05 * Math.sin(2 * w) + 0.42 * Math.sin(3 * w) + 0.24 * Math.sin(5 * w) + 0.1 * Math.sin(7 * w);
      }
      suma(d, banda(soroll(nova(2.6), R), f * 3, 2), 0.16);
      return forma(greus(d, Math.min(2400, f * 5.5)), 0.05, 5, 1.7, 0.85);
    },
  },
  // El baix: una corda gruixuda, pinçada, amb prou cos perquè se senti en l'altaveu d'un mòbil
  baix: {
    notes: [28, 33, 38, 43], vol: 0.5, lloc: 0, cova: 0.05,
    fes(f, R) {
      const d = nova(1.5);
      for (let k = 1; k <= 14; k++) parcial(d, f * k * Math.sqrt(1 + 0.0001 * k * k), (Math.abs(Math.sin(Math.PI * k * 0.21)) + 0.08) / k ** 0.85 / (1 + (f * k / 900) ** 2), 2.4 / (1 + 0.3 * k));
      suma(d, forma(banda(soroll(nova(0.05), R), 900, 1), 0.001, 0.03), 0.7);
      return forma(satura(anivella(d, 1), 1.8), 0.004);
    },
  },
  // El mateix baix, però de ferro i cremat
  ferralla: {
    notes: [28, 33, 38, 43], vol: 0.36, lloc: 0, cova: 0.08,
    fes(f, R) {
      const d = nova(0.7);
      for (const c of [-9, 6]) serrada(d, f * 2 ** (c / 1200), 0.6, R());
      serrada(d, f * 2.997, 0.2, R());
      forma(d, 0.004, 0.9);
      return forma(greus(satura(d, 3.2), 1500, 0.9), 0.003, 0.75);
    },
  },
  // Una trompa enorme que bramula
  bram: {
    notes: [28, 35, 42, 49], vol: 0.42, lloc: 0, cova: 0.45,
    fes(f, R) {
      const d = nova(3.4);
      for (const c of [-15, -4, 5, 14]) serrada(d, f * 2 ** (c / 1200), 0.3, R(), (t) => c * 0.4 + 5 * Math.sin(TAU * 3.1 * t + c));
      satura(d, 2);
      const fosc = greus(d.slice(), Math.max(260, f * 3));
      const obert = greus(d, 1700);
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        const x = Math.min(1, t / 0.35) * Math.exp(-Math.max(0, t - 0.35) * 1.9);
        obert[i] = obert[i] * x + fosc[i] * (1 - 0.6 * x);
      }
      return forma(obert, 0.07, 6, 1.9, 1.4);
    },
  },
  campana: {
    notes: [48, 55], vol: 0.3, lloc: -0.05, cova: 0.75, eco: 0.1,
    fes(f, R) {
      const d = nova(6);
      for (const [k, amp, T] of [[0.5, 0.75, 9], [1, 0.8, 6.5], [1.19, 0.65, 5.2], [1.5, 0.28, 3.6], [2, 0.85, 4], [2.51, 0.3, 2.3], [2.67, 0.24, 2], [3.01, 0.28, 1.7], [4.17, 0.2, 1.1], [5.43, 0.12, 0.7]]) {
        parcial(d, f * k, amp, T);
        parcial(d, f * k * 1.0025, amp * 0.5, T * 0.9);
      }
      suma(d, forma(banda(soroll(nova(0.08), R), 1500, 1), 0.001, 0.05), 0.8);
      return forma(greus(d, 3000), 0.002);
    },
  },
  // Una gota que cau en un toll, afinada
  gota: {
    notes: [74, 84], vol: 0.36, lloc: -0.35, cova: 0.8, eco: 0.65,
    fes(f) {
      const d = nova(0.4);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        p += (f * (1 - 0.24 * Math.exp(-t * 60))) / SR;
        d[i] = Math.sin(TAU * p) * Math.exp(-t * 26) + 0.25 * Math.sin(TAU * p * 2.02) * Math.exp(-t * 60);
      }
      return forma(d, 0.002);
    },
  },
  // ---------- El que es pica
  // Un bombo de pell, tan gros com una porta
  tro: {
    notes: [36], vol: 0.8, lloc: 0, cova: 0.3,
    fes(_, R) {
      const d = nova(1.5);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        p += (47 + 62 * Math.exp(-t * 30)) / SR;
        d[i] = Math.sin(TAU * p) * Math.exp(-t * 4.6);
      }
      for (const [f, a, T] of [[88, 0.32, 0.7], [131, 0.22, 0.45], [196, 0.16, 0.28], [287, 0.1, 0.18]]) parcial(d, f, a, T);
      suma(d, forma(greus(soroll(nova(0.25), R), 700), 0.001, 0.13), 1);
      suma(d, forma(banda(soroll(nova(0.03), R), 1900, 0.9), 0.001, 0.018), 0.7);
      return satura(anivella(d, 1), 1.5);
    },
  },
  tambor: {
    notes: [48], vol: 0.55, lloc: -0.25, cova: 0.35,
    fes(_, R) {
      const d = nova(0.8);
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / SR;
        p += (112 + 60 * Math.exp(-t * 38)) / SR;
        d[i] = Math.sin(TAU * p) * Math.exp(-t * 9);
      }
      for (const [f, a, T] of [[178, 0.4, 0.4], [259, 0.26, 0.26], [372, 0.14, 0.16]]) parcial(d, f, a, T);
      return suma(d, forma(greus(soroll(nova(0.15), R), 1500), 0.001, 0.07), 0.9);
    },
  },
  // Dos ossos que piquen
  os: {
    notes: [60], vol: 0.5, lloc: 0.12, cova: 0.45,
    fes(_, R) {
      const d = nova(0.35);
      for (const [f, a, T] of [[640, 0.8, 0.13], [1130, 1, 0.09], [1720, 0.6, 0.07], [2550, 0.35, 0.05]]) parcial(d, f, a, T);
      suma(d, forma(banda(soroll(nova(0.2), R), 1500, 0.8), 0.001, 0.1), 1.1);
      return d;
    },
  },
  // Un grapat de sorra
  sorra: {
    notes: [60], vol: 0.2, lloc: 0.38, cova: 0.18,
    fes: (_, R) => forma(banda(soroll(nova(0.16), R), 5200, 0.9), 0.018, 0.12),
  },
  cadena: {
    notes: [60], vol: 0.2, lloc: 0.45, cova: 0.6,
    fes(_, R) {
      const d = nova(1);
      for (let k = 0; k < 13; k++) {
        const e = nova(0.16);
        for (let j = 0; j < 4; j++) parcial(e, 1900 + R() * 4600, 0.3 + R() * 0.7, 0.05 + R() * 0.09);
        suma(d, e, 0.35 + 0.65 * Math.sin((Math.PI * (k + 1)) / 14), Math.round((k * 0.052 + R() * 0.03) * SR));
      }
      return d;
    },
  },
  // Un martell damunt d'una enclusa, uns quants passadissos més enllà
  enclusa: {
    notes: [60], vol: 0.24, lloc: 0.3, cova: 0.75,
    fes(_, R) {
      const d = nova(1.2);
      for (const [f, a, T] of [[523, 0.35, 0.5], [1174, 1, 0.9], [1871, 0.7, 0.7], [2790, 0.55, 0.5], [4130, 0.3, 0.3]]) parcial(d, f, a, T);
      return suma(d, forma(aguts(soroll(nova(0.03), R), 2500), 0.001, 0.02), 0.7);
    },
  },
  // Un platet del revés: avisa que ve el tros següent
  alenada: {
    notes: [60], vol: 0.2, lloc: 0, cova: 0.5,
    fes(_, R) {
      const d = ressona(soroll(nova(2.4), R), [[1300, 1.2, 0.7], [3100, 1.4, 0.5], [5600, 1.6, 0.24]]);
      for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, i / d.length / 0.94) ** 3.4 * Math.min(1, (d.length - i) / (0.05 * SR));
      return d;
    },
  },
};
const FI = { arc: 0.35, baix: 0.5, ferralla: 0.25 }; // quant s'allarga una nota curta després de deixar-la anar, si no és el que diu `deixa`
const deixa = (i) => FI[i] || 0.7;

// ---------- Les partitures ----------

// tonic: la nota de casa (MIDI). ppm: les negres per minut. vol: perquè totes sonin igual de fortes (mesurat amb tools/guions/so.cjs). n: en quants trossos es parteix un compàs (setze, o dotze si és de tres). gronxa: el que
// s'endarrereix cada segon tros. escala i to: per als efectes, que hi encaixin (vegeu audio.js). amb: l'ambient. acords: per al fons, un per compàs.
// capes: què toca cada instrument. p: un compàs cada línia, i torna a començar. Un número és una nota, en semitons des de `tonic` + `puja`; «.», res.
// En els de percussió, X, x i o són fort, mitjà i fluix. dur: quants trossos s'aguanta (si no, fins a la nota següent). seg: a quins dels quatre trossos
// de la cançó (de vuit compassos cada un) hi és. des: amb quanta empenta entra, de 0 a 3 (vegeu `empenta`). cap: només contra el cap final; pau: només fora.
// ple: en contra del cap final, els silencis s'omplen amb la mateixa nota
const L = (s) => s.trim().split(/\s*\|\s*/);
const PAS = 'X.....x...X.....|X.....x...X..x..';

export const TEMES = {
  // La pàgina principal: germana de les dels mapes. La melodia del Cementiri, més lenta i més lluny, i un instrument de cada lloc: la caixeta, la canya del Pantà,
  // l'enclusa de la Farga i el vidre de la Geoda
  camp: {
    tonic: 48, ppm: 76, n: 16, vol: 1.1, gronxa: 0.08, amb: 'foc', escala: [0, 3, 5, 7, 10],
    acords: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2], [0, 3, 7], [3, 7, 10], [1, 5, 8], [-5, -1, 2]],
    altres: [[-7, -4, 0], [0, 3, 7], [1, 5, 8], [-5, -1, 2], [-7, -4, 0], [3, 7, 10], [-4, 0, 3], [-5, -1, 2]],
    capes: [
      { i: 'piano', puja: 0, vol: 0.62, dur: 7, seg: '0', p: L('0 . 7 . 12 . 15 . 14 . 12 . 7 . 3 . | -4 . 3 . 8 . 12 . 10 . 8 . 3 . 0 . | -7 . 0 . 5 . 8 . 7 . 5 . 0 . -4 . | -5 . 2 . 7 . 11 . 8 . 7 . 2 . -1 . | 0 . 7 . 12 . 15 . 14 . 12 . 7 . 3 . | 3 . 7 . 10 . 15 . 14 . 10 . 7 . 3 . | 1 . 5 . 8 . 13 . 12 . 8 . 5 . 1 . | -5 . 2 . 7 . 11 . 8 . 7 . 2 . -1 .') },
      { i: 'arc', puja: -12, vol: 0.8, seg: '13', p: L('0 . . 0 . . 3 . 2 . . 0 . . -1 . | -4 . . -4 . . 0 . -2 . . -4 . . -2 . | -7 . . -7 . . -4 . -5 . . -7 . . -5 . | -5 . . -5 . . -1 . 2 . . -1 . . -5 . | 0 . . 0 . . 3 . 2 . . 0 . . 2 . | 3 . . 3 . . 7 . 5 . . 3 . . 2 . | 1 . . 1 . . 5 . 3 . . 1 . . 0 . | -5 . . -5 . . 2 . -1 . . -5 . . -1 .') },
      { i: 'arc', puja: -12, vol: 0.8, seg: '2', p: L('-7 . . -7 . . -4 . 0 . . -4 . . -7 . | 0 . . 0 . . 3 . 2 . . 0 . . 3 . | 1 . . 1 . . 5 . 3 . . 1 . . 0 . | -5 . . -5 . . -1 . 2 . . -1 . . -5 . | -7 . . -7 . . -4 . 0 . . -4 . . -7 . | 3 . . 3 . . 7 . 5 . . 3 . . 2 . | -4 . . -4 . . 0 . 3 . . 0 . . -4 . | -5 . . -5 . . -1 . 2 . . 5 . . -1 .') },
      { i: 'baix', puja: -12, vol: 0.8, seg: '013', p: L('0 . . . . . . . . . 0 . . . . . | -4 . . . . . . . . . -4 . . . . . | -7 . . . . . . . . . -7 . . . . . | -5 . . . . . . . . . -5 . . -1 . . | 0 . . . . . . . . . 0 . . . . . | 3 . . . . . . . . . 3 . . . . . | 1 . . . . . . . . . 1 . . . . . | -5 . . . . . . . . . -5 . . -1 . .') },
      { i: 'baix', puja: -12, vol: 0.8, seg: '2', p: L('-7 . . . . . . . . . -7 . . . . . | 0 . . . . . . . . . 0 . . . . . | 1 . . . . . . . . . 1 . . . . . | -5 . . . . . . . . . -5 . . -1 . . | -7 . . . . . . . . . -7 . . . . . | 3 . . . . . . . . . 3 . . . . . | -4 . . . . . . . . . -4 . . . . . | -5 . . . . . . . . . -5 . . -1 . .') },
      { i: 'caixa', puja: 24, vol: 0.9, seg: '03', p: L('7 . . 8 . . 7 . 3 . . . 2 . . . | 3 . . . . . 2 . 0 . . . . . . . | 5 . . 7 . . 5 . 0 . . . -4 . . . | 2 . . 3 . . 2 . -1 . . . . . . . | 12 . . 14 . . 12 . 10 . . . 7 . . . | 10 . . . . . 7 . 3 . . . . . . . | 8 . . 7 . . 5 . 1 . . . . . . . | 2 . . . . . -1 . . . . . . . . .') },
      { i: 'serra', puja: 24, vol: 0.9, seg: '13', p: L('7 . . . . . . . 3 . . . 2 . . . | 0 . . . . . . . . . . . 3 . . . | 8 . . . . . . . 7 . . . 5 . . . | 7 . . . . . . . -1 . . . . . . . | 12 . . . . . . . 10 . . . 7 . . . | 10 . . . . . . . 7 . . . 3 . . . | 8 . . . . . . . 5 . . . 1 . . . | 2 . . . . . . . -1 . . . . . . .') },
      { i: 'canya', puja: 12, vol: 0.9, seg: '2', p: L('8 . . 7 . . 8 . 5 . . . 0 . . . | 7 . . . . . 5 . 3 . . . . . . . | 5 . . 8 . . 5 . 1 . . . . . . . | 2 . . 3 . . 2 . -1 . . . . . . . | 8 . . 10 . . 12 . 8 . . . 5 . . . | 10 . . . . . 7 . 3 . . . . . . . | 8 . . 7 . . 3 . 0 . . . . . . . | 2 . . . . . -1 . . . . . . . . .') },
      { i: 'vidre', puja: 24, vol: 0.55, seg: '2', p: L('. . . . . . . . . . 12 . . . 8 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . 13 . . . 8 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . 12 . . . 8 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . 12 . . . 8 . | . . . . . . . . . . . . . . . .') },
      { i: 'cor', fons: true, puja: 0, vol: 0.85 },
      { i: 'corda', fons: true, puja: 0, vol: 0.75, seg: '123' },
      { i: 'tro', vol: 0.75, p: L('X.....x.........|x..........o....') },
      { i: 'os', vol: 0.6, seg: '123', p: L('....x.......x...|....x.......x..o') },
      { i: 'sorra', vol: 0.7, seg: '13', p: L('o...x...o...x.o.') },
      { i: 'tambor', vol: 0.8, seg: '123', p: L('................|................|................|................|................|................|................|..........x..x.x') },
      { i: 'gota', puja: 24, vol: 0.5, seg: '02', p: L('. . . . . . . . . . . . . . 12 . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . 7 . . . .') },
      { i: 'enclusa', cada: 8, a: 7, vol: 0.4, p: L('........x.......') },
      { i: 'cadena', cada: 8, a: 3, vol: 0.8, p: L('............x...') },
      { i: 'campana', puja: 0, vol: 0.9, cada: 8, p: L('0 . . . . . . . . . . . . . . .') },
    ],
  },
  // El Cementiri: passes lentes, un arc que insisteix i una caixeta de música
  cementiri: {
    tonic: 48, ppm: 86, n: 16, vol: 1, gronxa: 0.08, amb: 'nit', escala: [0, 3, 5, 7, 10],
    acords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]],
    altres: [[-7, -4, 0], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]],
    capes: [
      { i: 'arc', puja: -12, ple: true, des: 0.7, seg: '013', p: L('0 . . 0 . . 3 . 2 . . 0 . . -1 . | 0 . . 0 . . 3 . 5 . . 3 . . 2 . | -4 . . -4 . . 0 . -2 . . -4 . . -2 . | -5 . . -5 . . -1 . 2 . . -1 . . -5 .') },
      { i: 'arc', puja: -12, ple: true, des: 0.7, seg: '2', p: L('-7 . . -7 . . -4 . 0 . . -4 . . -7 . | 0 . . 0 . . 3 . 2 . . 0 . . 3 . | -4 . . -4 . . 0 . 3 . . 0 . . -4 . | -5 . . -5 . . -1 . 2 . . 5 . . -1 .') },
      { i: 'baix', puja: -12, vol: 0.9, seg: '013', p: L('0 . . . . . . . . . 0 . . . . . | 0 . . . . . . . . . 0 . . 2 . . | -4 . . . . . . . . . -4 . . . . . | -5 . . . . . . . . . -5 . . -1 . .') },
      { i: 'baix', puja: -12, vol: 0.9, seg: '2', p: L('-7 . . . . . . . . . -7 . . . . . | 0 . . . . . . . . . 0 . . . . . | -4 . . . . . . . . . -4 . . . . . | -5 . . . . . . . . . -5 . . -1 . .') },
      { i: 'caixa', puja: 24, seg: '013', p: L('7 . . 8 . . 7 . 3 . . . 2 . . . | 0 . . . . . 2 . 3 . . . . . . . | 8 . . 7 . . 8 . 3 . . . 0 . . . | 2 . . 3 . . 2 . -1 . . . . . . .') },
      { i: 'gota', puja: 36, vol: 0.7, seg: '013', p: L('. . . . . . . . . . . . . . . . | . . . . . . . . . . 0 . . -5 . .') },
      { i: 'serra', puja: 24, seg: '2', p: L('8 . . . . . . . 7 . . . 5 . . . | 7 . . . . . . . . . . . 3 . . . | 3 . . . . . . . 2 . . . 0 . . . | 2 . . . . . . . -1 . . . . . . .') },
      { i: 'cor', fons: true, puja: 0, des: 1.6, vol: 0.8 },
      { i: 'corda', fons: true, puja: 0, vol: 0.7, des: 0, seg: '123' },
      { i: 'tro', p: L(PAS), des: 0.5 },
      { i: 'os', p: L('....X.......X...|....X.......X..o'), des: 0.9 },
      { i: 'sorra', p: L('o.x.o.x.o.x.o.xo'), des: 1.2 },
      { i: 'tambor', p: L('................|..............xx|................|..........x..x.x'), des: 1.8 },
      { i: 'cadena', cada: 4, a: 3, p: L('............x...') },
      { i: 'campana', puja: 0, vol: 0.9, cada: 8, p: L('0 . . . . . . . . . . . . . . .') },
    ],
  },
  // El Pantà: camina coix, amb una canya de nas
  pantà: {
    tonic: 43, ppm: 74, n: 16, vol: 1, gronxa: 0.24, amb: 'aiguamoll', escala: [0, 1, 5, 7, 8],
    acords: [[0, 3, 7], [0, 3, 7], [1, 5, 8], [-2, 1, 5]],
    capes: [
      { i: 'baix', puja: -12, ple: true, p: L('0 . . . . . 0 . 1 . . . 0 . . . | 0 . . . . . 3 . 1 . . . 0 . -2 . | 1 . . . . . 1 . 5 . . . 1 . . . | -2 . . . . . -2 . 1 . . . -2 . -1 .') },
      { i: 'arc', puja: 0, vol: 0.7, des: 1.3, p: L('. . . . 7 . . 7 . . . . 7 . . . | . . . . 7 . . 7 . . . . 7 . 5 . | . . . . 8 . . 8 . . . . 8 . . . | . . . . 5 . . 5 . . . . 5 . 3 .') },
      { i: 'canya', puja: 24, seg: '03', p: L('7 . . 8 . . 7 . . . 5 . 3 . . . | 1 . . . 3 . 1 . 0 . . . . . . . | 8 . . 7 . . 8 . . . 10 . 8 . . . | 5 . . . 3 . 1 . -2 . . . . . . .') },
      { i: 'canya', puja: 12, vol: 1.1, seg: '1', p: L('7 . . 8 . . 7 . . . 5 . 3 . . . | 1 . . . 3 . 1 . 0 . . . . . . . | 8 . . 7 . . 8 . . . 10 . 8 . . . | 5 . . . 3 . 1 . -2 . . . . . . .') },
      { i: 'serra', puja: 24, seg: '2', p: L('0 . . . . . . . 1 . . . 0 . . . | 3 . . . . . . . . . . . 1 . . . | 5 . . . . . . . 8 . . . 5 . . . | 1 . . . . . . . -2 . . . . . . .') },
      { i: 'gota', puja: 36, vol: 0.8, p: L('. . . . . . . . . . 0 . . 1 . . | . . . . . . . . . . . . . . . .') },
      { i: 'cor', fons: true, puja: 12, vol: 0.7, des: 1.6 },
      { i: 'corda', fons: true, puja: 0, vol: 0.7, seg: '123' },
      { i: 'tro', p: L('X.........x.....|X......o..x.....'), des: 0.5 },
      { i: 'os', p: L('....X..o....X...|....X..o....X.o.'), des: 0.9 },
      { i: 'tambor', p: L('................|................|................|......x...x..x.x'), des: 1.6 },
      { i: 'sorra', p: L('x..ox..ox..ox..o'), des: 1.2 },
    ],
  },
  // La Farga: ferro contra ferro
  brasa: {
    tonic: 40, ppm: 98, n: 16, vol: 0.95, amb: 'forja', escala: [0, 1, 4, 7, 8],
    acords: [[0, 4, 7], [0, 4, 7], [1, 5, 8], [-2, 1, 5]],
    capes: [
      { i: 'ferralla', puja: -12, ple: true, des: 0.8, p: L('0 . 0 0 . . 0 . 1 . . 0 . . -2 . | 0 . 0 0 . . 0 . 4 . . 1 . . 0 . | 1 . 1 1 . . 1 . 5 . . 1 . . 0 . | -2 . -2 -2 . . -2 . 1 . . 1 . . -1 .') },
      { i: 'baix', puja: -12, vol: 0.9, p: L('0 . . . . . 0 . . . . . . . . . | 0 . . . . . 0 . . . . . 0 . . . | 1 . . . . . 1 . . . . . . . . . | -2 . . . . . -2 . . . . . -1 . . .') },
      { i: 'arc', puja: 0, vol: 0.8, des: 1.4, seg: '123', p: L('0 . . 0 . . 0 . 1 . . 0 . . . . | 0 . . 0 . . 0 . 4 . . 1 . . . . | 1 . . 1 . . 1 . 5 . . 1 . . . . | -2 . . -2 . . -2 . 1 . . -2 . . . .') },
      { i: 'bram', puja: 0, vol: 0.62, seg: '02', p: L('7 . . . . . 8 . 7 . . . 4 . . . | 0 . . . . . . . . . . . 1 . . . | 5 . . . . . 8 . 5 . . . 1 . . . | 1 . . . . . . . -2 . . . . . . .') },
      { i: 'serra', puja: 24, seg: '13', p: L('7 . . . . . 8 . 7 . . . 4 . . . | 0 . . . . . . . . . . . 1 . . . | 5 . . . . . 8 . 5 . . . 1 . . . | 1 . . . . . . . -2 . . . . . . .') },
      { i: 'cor', fons: true, puja: 12, vol: 0.8, des: 1.6 },
      { i: 'corda', fons: true, puja: 0, vol: 0.6 },
      { i: 'tro', p: L('X.....x...X.x...|X.....x...X...x.'), des: 0.6 },
      { i: 'enclusa', p: L('....X.......X...|....X.......X.x.') },
      { i: 'tambor', p: L('......x.......xx|......x...x..x.x'), des: 1.4 },
      { i: 'sorra', p: L('x.o.x.o.x.o.x.o.'), des: 1.6 },
    ],
  },
  // La Vila Buida: un vals per a ningú
  vila: {
    tonic: 45, ppm: 112, n: 12, vol: 1, gronxa: 0, amb: 'tardor', escala: [0, 3, 5, 7, 8],
    acords: [[0, 3, 7], [0, 3, 7], [-5, -1, 2], [-5, -1, 2], [-7, -4, 0], [0, 3, 7], [-5, -1, 2], [0, 3, 7]],
    capes: [
      { i: 'baix', puja: -12, ple: true, p: L('0 . . . . . . . . . . . | -5 . . . . . . . . . . . | -5 . . . . . . . . . . . | 2 . . . . . . . -1 . . . | 5 . . . . . . . . . . . | 0 . . . . . . . . . . . | -5 . . . . . . . 2 . . . | 0 . . . . . . . . . . .') },
      { i: 'piano', puja: 12, vol: 0.62, dur: 3, p: L('. . . . 3 . . . 3 . . . | . . . . 3 . . . 3 . . . | . . . . 2 . . . 2 . . . | . . . . 2 . . . 2 . . . | . . . . 5 . . . 5 . . . | . . . . 3 . . . 3 . . . | . . . . 2 . . . 2 . . . | . . . . 3 . . . . . . .') },
      { i: 'piano', puja: 12, vol: 0.55, dur: 3, p: L('. . . . 7 . . . 7 . . . | . . . . 7 . . . 7 . . . | . . . . -1 . . . -1 . . . | . . . . -1 . . . -1 . . . | . . . . 8 . . . 8 . . . | . . . . 7 . . . 7 . . . | . . . . -1 . . . -1 . . . | . . . . 7 . . . . . . .') },
      { i: 'caixa', puja: 36, seg: '03', p: L('7 . . . 8 . . . 7 . . . | 3 . . . . . 2 . 0 . . . | -1 . . . 2 . . . 5 . . . | 2 . . . . . . . -1 . . . | 5 . . . 8 . . . 12 . . . | 12 . . . . . 10 . 7 . . . | 8 . . . 7 . . . 2 . . . | 0 . . . . . . . . . . .') },
      { i: 'canya', puja: 24, vol: 0.9, seg: '1', p: L('7 . . . 8 . . . 7 . . . | 3 . . . . . 2 . 0 . . . | -1 . . . 2 . . . 5 . . . | 2 . . . . . . . -1 . . . | 5 . . . 8 . . . 12 . . . | 12 . . . . . 10 . 7 . . . | 8 . . . 7 . . . 2 . . . | 0 . . . . . . . . . . .') },
      { i: 'serra', puja: 24, seg: '2', p: L('12 . . . . . . . . . . . | 10 . . . . . . . 7 . . . | 11 . . . . . . . . . . . | 8 . . . . . . . 7 . . . | 8 . . . . . . . 5 . . . | 7 . . . . . . . 3 . . . | 2 . . . . . . . -1 . . . | 0 . . . . . . . . . . .') },
      { i: 'arc', puja: 0, vol: 0.75, des: 1.4, p: L('0 . . 0 . . 0 . . 0 . . | 0 . . 0 . . 0 . . -1 . . | -5 . . -5 . . -5 . . -5 . . | -5 . . -5 . . -5 . . -1 . . | -7 . . -7 . . -7 . . -7 . . | 0 . . 0 . . 0 . . 0 . . | -5 . . -5 . . -5 . . -1 . . | 0 . . 0 . . 0 . . 0 . .') },
      { i: 'cor', fons: true, puja: 12, vol: 0.75, des: 1.6 },
      { i: 'corda', fons: true, puja: 0, vol: 0.6, seg: '123' },
      { i: 'tro', p: L('X...........|X.......o...'), des: 0.5 },
      { i: 'os', p: L('....x...x...|....x...x.o.'), des: 0.9 },
      { i: 'tambor', p: L('............|............|............|......x.x.xx'), des: 1.6 },
      { i: 'cadena', cada: 8, a: 7, p: L('....x.......') },
    ],
  },
  // La Geoda: vidre que dringa sobre un fons molt fosc
  geoda: {
    tonic: 47, ppm: 82, n: 16, vol: 1, amb: 'cristalls', escala: [0, 2, 3, 7, 10],
    acords: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]],
    capes: [
      { i: 'vidre', puja: 24, p: L('0 . 7 . 14 . 3 . 7 . 14 . 3 . 7 . | -4 . 3 . 7 . 0 . 3 . 7 . 0 . 3 . | -7 . 0 . 8 . 5 . 0 . 8 . 5 . 0 . | -5 . 2 . 11 . 7 . 2 . 11 . 7 . 2 .') },
      { i: 'baix', puja: -12, ple: true, p: L('0 . . . . . 0 . . . 0 . . . . . | -4 . . . . . -4 . . . -4 . . . . . | -7 . . . . . -7 . . . -7 . . . . . | -5 . . . . . -5 . . . -5 . . -1 . .') },
      { i: 'serra', puja: 24, seg: '13', p: L('7 . . . . . 10 . 14 . . . . . . . | 12 . . . . . 10 . 7 . . . . . . . | 8 . . . . . 7 . 5 . . . . . . . | 7 . . . . . . . -1 . . . . . . .') },
      { i: 'caixa', puja: 24, vol: 0.9, seg: '2', p: L('. . . . 7 . . 8 . . 7 . 3 . . . | . . . . 7 . . 3 . . 2 . 0 . . . | . . . . 8 . . 7 . . 5 . 0 . . . | . . . . 2 . . 7 . . -1 . . . . .') },
      { i: 'arc', puja: 0, vol: 0.8, des: 1.2, p: L('0 . . 0 . . 0 . 3 . . 2 . . 0 . | -4 . . -4 . . -4 . 0 . . -2 . . -4 . | -7 . . -7 . . -7 . -4 . . -5 . . -7 . | -5 . . -5 . . -5 . -1 . . 2 . . -1 .') },
      { i: 'cor', fons: true, puja: 12, vol: 0.8, des: 1.4 },
      { i: 'corda', fons: true, puja: 0, vol: 0.7 },
      { i: 'tro', p: L('X.......x.X.....|X.......x.X...o.'), des: 0.5 },
      { i: 'os', p: L('....x.......x...|....x..o....x...'), des: 0.9 },
      { i: 'tambor', p: L('................|................|................|........x..x.x.x'), des: 1.6 },
      { i: 'sorra', p: L('o...x...o...x...'), des: 1.2 },
    ],
  },
  // El far: el final de tot, amb el cor sencer
  far: {
    tonic: 50, ppm: 92, n: 16, vol: 0.95, amb: 'mar', escala: [0, 2, 3, 7, 8],
    acords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5], [0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]],
    capes: [
      { i: 'arc', puja: -12, ple: true, p: L('0 . . 0 . . 12 . 7 . . 0 . . 7 . | -4 . . -4 . . 8 . 3 . . -4 . . 3 . | 3 . . 3 . . 10 . 7 . . 3 . . 7 . | -2 . . -2 . . 10 . 5 . . -2 . . 2 . | 0 . . 0 . . 12 . 7 . . 0 . . 7 . | -4 . . -4 . . 8 . 3 . . -4 . . 3 . | 5 . . 5 . . 12 . 8 . . 5 . . 0 . | -5 . . -5 . . 7 . 2 . . -1 . . 2 .') },
      { i: 'baix', puja: -12, vol: 0.9, p: L('0 . . . . . . . . . 0 . . . . . | -4 . . . . . . . . . -4 . . . . . | 3 . . . . . . . . . 3 . . . . . | -2 . . . . . . . . . -2 . . . . . | 0 . . . . . . . . . 0 . . . . . | -4 . . . . . . . . . -4 . . . . . | -7 . . . . . . . . . -7 . . . . . | -5 . . . . . . . . . -5 . . -1 . .') },
      { i: 'serra', puja: 24, seg: '02', p: L('7 . . . . . . . 8 . . . 7 . . . | 3 . . . . . . . . . . . 2 . . . | 3 . . . . . . . 7 . . . . . . . | 5 . . . . . . . 2 . . . . . . . | 7 . . . . . . . 8 . . . 10 . . . | 12 . . . . . . . 8 . . . 7 . . . | 8 . . . . . . . 7 . . . 5 . . . | 7 . . . . . . . -1 . . . . . . .') },
      { i: 'corda', puja: 12, vol: 1.3, seg: '13', p: L('7 . . . . . . . 8 . . . 7 . . . | 3 . . . . . . . . . . . 2 . . . | 3 . . . . . . . 7 . . . . . . . | 5 . . . . . . . 2 . . . . . . . | 7 . . . . . . . 8 . . . 10 . . . | 12 . . . . . . . 8 . . . 7 . . . | 8 . . . . . . . 7 . . . 5 . . . | 7 . . . . . . . -1 . . . . . . .') },
      { i: 'cor', fons: true, puja: 12, vol: 1 },
      { i: 'corda', fons: true, puja: 0, vol: 0.7 },
      { i: 'campana', puja: 0, vol: 0.9, cada: 4, p: L('0 . . . . . . . . . . . . . . .') },
      { i: 'tro', p: L('X.....x...X.....|X.....x...X.x...'), des: 0.4 },
      { i: 'os', p: L('....X.......X...'), des: 0.9 },
      { i: 'tambor', p: L('................|..............xx|................|......x..x..x.xx'), des: 1.6 },
      { i: 'sorra', p: L('x...o...x...o...'), des: 1.6 },
    ],
  },
  // La Baixada. La Cripta: gotes, i un baix que va a les palpentes
  cripta: {
    tonic: 45, ppm: 78, n: 16, vol: 1.05, gronxa: 0.1, amb: 'gotes', escala: [0, 3, 5, 7, 10],
    acords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2]],
    capes: [
      { i: 'baix', puja: -12, ple: true, p: L('0 . . . . . 3 . . . 2 . 0 . . . | 0 . . . . . -1 . . . 0 . . . . . | -4 . . . . . 0 . . . 3 . 0 . . . | -5 . . . . . -1 . . . 2 . -1 . . .') },
      { i: 'gota', puja: 24, seg: '02', p: L('. . . . 7 . . 8 . . 7 . . . . . | . . . . 3 . . 2 . . 0 . . . . . | . . . . 8 . . 7 . . 3 . . . . . | . . . . 2 . . 3 . . -1 . . . . .') },
      { i: 'caixa', puja: 24, vol: 0.85, seg: '13', p: L('. . . . 7 . . 8 . . 7 . . . . . | . . . . 3 . . 2 . . 0 . . . . . | . . . . 8 . . 7 . . 3 . . . . . | . . . . 2 . . 3 . . -1 . . . . .') },
      { i: 'serra', puja: 24, vol: 0.9, seg: '2', p: L('0 . . . . . . . 3 . . . 2 . . . | 0 . . . . . . . . . . . . . . . | 3 . . . . . . . 5 . . . 3 . . . | 2 . . . . . . . -1 . . . . . . .') },
      { i: 'corda', fons: true, puja: 0, vol: 0.8 },
      { i: 'cor', fons: true, puja: 12, vol: 0.7, seg: '23' },
      { i: 'arc', puja: 0, vol: 0.7, seg: '13', p: L('0 . . . 0 . . . . . 0 . . . . . | 0 . . . 0 . . . . . -1 . . . . . | -4 . . . -4 . . . . . -4 . . . . . | -5 . . . -5 . . . . . -1 . . . . .') },
      { i: 'tro', vol: 0.8, p: L('X.........o.....|X.........x.....') },
      { i: 'os', vol: 0.8, p: L('............x...|....o.......x...') },
      { i: 'cadena', cada: 8, a: 7, p: L('........x.......') },
    ],
  },
  // El fons: gairebé res. Una campana que no se sap d'on ve
  fons: {
    tonic: 42, ppm: 60, n: 16, vol: 1.2, amb: 'buit', escala: [0, 1, 5, 7, 8],
    acords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 1, 5]],
    capes: [
      { i: 'corda', fons: true, puja: 0, vol: 1 },
      { i: 'cor', fons: true, puja: 12, vol: 0.9 },
      { i: 'baix', puja: -12, ple: true, p: L('0 . . . . . . . . . . . 0 . . . | 1 . . . . . . . . . . . 1 . . . | 0 . . . . . . . . . . . 0 . . . | -2 . . . . . . . . . . . -1 . . .') },
      { i: 'piano', puja: 24, vol: 0.9, p: L('. . . . 7 . . . . . 8 . 7 . . . | . . . . 5 . . . . . . . 1 . . . | . . . . 3 . . . . . 1 . 0 . . . | . . . . -2 . . . . . . . . . . .') },
      { i: 'gota', puja: 36, vol: 0.8, p: L('. . . . . . . . . . . . . . . . | . . . . . . . . . . 1 . . . . . | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . 0 . . .') },
      { i: 'campana', puja: 0, vol: 0.9, cada: 4, p: L('0 . . . . . . . . . . . . . . .') },
      { i: 'tro', vol: 0.6, p: L('x...............|................') },
    ],
  },
};

// Els llocs que tenen la música gravada, a assets/so (d'on surt i amb quina llicència: CREDITS.md; qui la prepara: tools/pista.py). volta: els segons que
// triga a tornar a començar. cap: si també és la del cap final; si no, hi sona la partitura del lloc. vol: perquè soni igual de forta que les partitures.
// tonic i escala: per als efectes, que hi encaixin. Si el fitxer no arriba, també hi ha la partitura
export const GRAVADES = {
  camp: { fitxer: 'poble-maleit', volta: 2886536 / 44100, vol: 1.23, tonic: 49, escala: [0, 3, 5, 7, 10] },
  pantà: { fitxer: 'xaman', volta: 2268000 / 44100, vol: 1.15, tonic: 48, escala: [0, 3, 5, 7, 8] },
  far: { fitxer: 'compte-final', volta: 2170579 / 44100, vol: 1.72, tonic: 46, escala: [0, 3, 5, 7, 10], cap: true },
};
// La que toca en un lloc, si n'hi ha
export const gravada = (nom, cap) => (GRAVADES[nom] && (!cap || GRAVADES[nom].cap) ? GRAVADES[nom] : null);
// El fitxer porta un segon més que la volta, del començament una altra vegada: el bucle hi passa una mica endins, i així no es nota
export const ENTRA = 0.1;

// El que s'hi afegeix contra qualsevol cap final. `nivell`: a partir de quina fase del combat (el del far en té tres)
const DE_CAP = {
  16: [
    { i: 'tro', p: L('X..x..X.x.X..x..|X..x..X.x.X.x.xx') },
    { i: 'tambor', p: L('..x..x....x..x.x|..x..x....xx.xxx') },
    { i: 'os', p: L('....X.......X...') },
    { i: 'sorra', p: L('x.x.x.x.x.x.x.x.') },
    { i: 'enclusa', vol: 0.8, nivell: 2, p: L('..x...x...x...x.') },
    { i: 'tro', vol: 0.8, nivell: 3, p: L('.x..x..x.x.x.x.x') },
  ],
  12: [
    { i: 'tro', p: L('X..x..X..x..|X..x..X..xxx') },
    { i: 'tambor', p: L('..x..x..x..x') },
    { i: 'os', p: L('....X...X...') },
    { i: 'sorra', p: L('x.x.x.x.x.x.') },
  ],
};
const DE_PELL = ['tro', 'tambor', 'os', 'sorra', 'cadena', 'enclusa', 'alenada'];
const FORT = { X: 1, x: 0.62, o: 0.34 };
export const COMPASSOS = 8; // els que té cada tros de la cançó; en són quatre

// Una línia, feta passos: [quan, nota o força, quants passos dura]
const fetes = new Map();
export function llegeix(capa, k, n) {
  const t = capa.p[k % capa.p.length];
  const clau = `${capa.i}|${t}`;
  if (!fetes.has(clau)) {
    const pell = DE_PELL.includes(capa.i);
    const P = pell ? t.split('') : t.split(/\s+/);
    const N = [];
    P.forEach((x, s) => {
      if (x === '.') return;
      N.push([s, pell ? FORT[x] : +x, n - s]);
      if (N.length > 1) N.at(-2)[2] = s - N.at(-2)[0];
    });
    fetes.set(clau, { N, passos: P.length });
  }
  return fetes.get(clau);
}
// Les mostres que fan falta per tocar un tema, també contra el cap final
const mesA = (font, m) => FONTS[font].notes.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
// Les que toca una capa al compàs k
const acordDe = (T, k) => (Math.floor(k / COMPASSOS) % 4 === 2 && T.altres ? T.altres : T.acords);
function quines(T, c, k) {
  if (DE_PELL.includes(c.i)) return [[c.i, FONTS[c.i].notes[0]]];
  const A = acordDe(T, k);
  const N = c.fons ? A[k % A.length] : llegeix(c, c.cada ? 0 : k, T.n).N.map((n) => n[1]);
  return N.map((q) => [c.i, mesA(c.i, T.tonic + c.puja + q)]);
}
// Totes, per l'ordre en què fan falta: així la cançó pot començar amb les del primer compàs, mentre es fan les altres. Al final, les del cap final
export function calenPer(nom) {
  const T = TEMES[nom];
  const L = new Map();
  const vol = (q) => L.has(q.join(':')) || L.set(q.join(':'), q);
  const primer = [...T.capes].sort((a, b) => !!a.des - !!b.des); // les que hi són encara que no hi hagi empenta, davant
  for (let k = 0; k < COMPASSOS * 4; k++) {
    for (const c of primer) if (!c.seg || c.seg.includes(String(Math.floor(k / COMPASSOS)))) quines(T, c, k).forEach(vol);
  }
  vol(['alenada', 60]);
  for (const c of DE_CAP[T.n]) quines(T, c, 0).forEach(vol);
  for (const a of [...T.acords, ...(T.altres || [])]) vol(['bram', mesA('bram', T.tonic - 12 + a[0])]);
  return [...L.values()];
}
// El que cal per començar: el primer compàs de les capes que hi són sempre
export const perComencar = (nom) => TEMES[nom].capes.filter((c) => !c.des && (!c.seg || c.seg.includes('0'))).flatMap((c) => quines(TEMES[nom], c, 0));
export const mostra = (i, m) => anivella(FONTS[i].fes(hz(m), atzar(i.length * 131 + m)));

// ---------- Qui la toca ----------

// surt i cova: on van el so i la reverberació. obrer(quines, rep, despres): qui fa les mostres a part (vegeu audio.js). La música entra quan hi ha les del
// primer compàs, i cada instrument, quan té les seves; mentrestant continua sonant la d'abans. Sense obrer es fan al moment, que és el que cal per
// mesurar-la o gravar-la sense altaveu
export function creaMusica(ctx, surt, cova, obrer = null) {
  const buf = new Map();
  let mus = null;
  let espera = null; // la que ha d'entrar quan tingui el primer compàs, o el fitxer: { nom, cap, gravada }
  const pistes = new Map(); // les gravades que ja hi són
  // Un mòbil no fa sentir els greus, i aquí n'hi ha molts: se'n treu el que només ocuparia lloc i s'obre una mica la part de dalt
  const filtre = (type, f, gain, on) => {
    const b = ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.gain.value = gain;
    b.connect(on);
    return b;
  };
  const entrada = filtre('highpass', 36, 0, filtre('lowshelf', 90, -2.5, filtre('highshelf', 2200, 6, surt)));
  let empenta = 1.5; // de 0 a 3: com més n'hi ha, més instruments hi toquen

  const te = (i, m) => buf.has(`${i}:${m}`);
  function desa(i, m, d) {
    const b = ctx.createBuffer(1, d.length, SR);
    b.copyToChannel(d, 0);
    buf.set(`${i}:${m}`, b);
    if (espera && !espera.gravada && aPunt(espera.nom)) entra(espera.nom, espera.cap);
  }
  const aPunt = (nom) => perComencar(nom).every((q) => te(...q));
  function prepara(nom, despres = false) {
    const L = calenPer(nom).filter((q) => !te(...q));
    if (!L.length) return;
    if (obrer) obrer(L, desa, despres);
    else for (const q of L) desa(...q, mostra(...q));
  }

  // Porta una pista gravada. Torna si hi és; si no ha arribat, el proper cop que calgui es torna a demanar
  const venen = new Map();
  function porta(nom) {
    if (pistes.has(nom)) return Promise.resolve(true);
    if (!venen.has(nom)) {
      venen.set(nom, (async () => {
        try {
          const r = await fetch(new URL(`../assets/so/${GRAVADES[nom].fitxer}.mp3`, import.meta.url));
          if (!r.ok) throw new Error(r.status);
          // Al ritme de les mostres: ocupa un terç menys de memòria i no s'hi perd res
          pistes.set(nom, await new OfflineAudioContext(2, 1, SR).decodeAudioData(await r.arrayBuffer()));
        } catch (_) { /* hi haurà la partitura */ }
        venen.delete(nom);
        return pistes.has(nom);
      })());
    }
    return venen.get(nom);
  }

  // Cada instrument té el seu canal: volum, lloc, cova i eco. L'eco va a temps amb la cançó
  function taula(T, mestre) {
    const eco = ctx.createDelay(2);
    const pas = 60 / T.ppm / 4;
    eco.delayTime.value = pas * 3;
    const torna = ctx.createGain();
    torna.gain.value = 0.42;
    const fosc = ctx.createBiquadFilter();
    fosc.type = 'lowpass';
    fosc.frequency.value = 1500;
    eco.connect(fosc);
    fosc.connect(torna);
    torna.connect(eco);
    const g = ctx.createGain();
    g.gain.value = 0.6;
    fosc.connect(g);
    g.connect(mestre);
    const aCova = ctx.createGain();
    aCova.gain.value = 1;
    mestre.connect(entrada);
    aCova.connect(cova);
    g.connect(aCova);
    const canals = {};
    return {
      aCova,
      eco,
      canal(i) {
        if (canals[i]) return canals[i];
        const F = FONTS[i];
        const e = ctx.createGain();
        e.gain.value = F.vol;
        const p = ctx.createStereoPanner();
        p.pan.value = F.lloc;
        e.connect(p);
        p.connect(mestre);
        for (const [k, on] of [[F.cova, aCova], [F.eco || 0, eco]]) {
          if (!k) continue;
          const s = ctx.createGain();
          s.gain.value = k;
          e.connect(s);
          s.connect(on);
        }
        return (canals[i] = e);
      },
    };
  }

  function nota(m, i, midi, t, vol, dur) {
    const base = mesA(i, midi);
    if (!te(i, base)) return;
    const src = ctx.createBufferSource();
    src.buffer = buf.get(`${i}:${base}`);
    src.playbackRate.value = 2 ** ((midi - base) / 12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    const llarg = src.buffer.duration / src.playbackRate.value;
    let fi = t + llarg;
    if (dur && dur + deixa(i) < llarg) {
      fi = t + dur + deixa(i);
      g.gain.setValueAtTime(vol, t + dur);
      g.gain.linearRampToValueAtTime(0.0001, fi);
    }
    src.connect(g);
    g.connect(m.taula.canal(i));
    src.start(t);
    src.stop(fi + 0.02);
  }

  function compas(m) {
    const { T, R, cap } = m;
    const pas = 60 / T.ppm / 4 / (cap ? 1.14 : 1);
    const tros = Math.floor(m.k / COMPASSOS) % 4;
    const dins = m.k % COMPASSOS;
    const quan = (s) => m.next + (s + (s % 2 ? T.gronxa || 0 : 0)) * pas + R() * 0.006;
    const toca = (c, forca = 1) => {
      if (c.cada && m.k % c.cada !== (c.a || 0)) return;
      if (!cap && c.des > empenta) return;
      if (!quines(T, c, m.k).every((q) => te(...q))) return; // encara s'està fent
      const { N } = llegeix(c, c.cada ? 0 : m.k, T.n);
      const pell = DE_PELL.includes(c.i);
      const vol = (c.vol || 1) * forca;
      for (const [s, x, dur] of N) nota(m, c.i, pell ? FONTS[c.i].notes[0] : T.tonic + c.puja + x, quan(s), vol * (pell ? x : s % 4 ? 0.82 : 1) * (0.92 + 0.12 * R()), pell ? 0 : (c.dur || dur) * pas);
      // Contra el cap final, l'arc i el baix no paren: entre nota i nota, la mateixa, més fluixa
      if (cap && c.ple) {
        for (let s = 0; s < T.n; s++) {
          const ant = N.filter((q) => q[0] <= s).at(-1);
          if (ant && ant[0] !== s && (s % 2 === 0 || (s - ant[0]) % 3 !== 2)) nota(m, c.i, T.tonic + c.puja + ant[1], quan(s), vol * 0.5, pas * 0.8);
        }
      }
    };
    const A = acordDe(T, m.k);
    const acord = A[m.k % A.length];
    for (const c of T.capes) {
      // Contra el cap final hi són tots, i la melodia no s'espera
      if (c.seg && !cap && !c.seg.includes(String(tros))) continue;
      if (c.seg && cap && c.seg === '2' && T.altres && tros !== 2) continue;
      if (c.seg && cap && T.altres && tros === 2 && !c.seg.includes('2')) continue;
      if (cap && DE_PELL.includes(c.i)) continue;
      if (c.fons) {
        if (!cap && c.des > empenta) continue;
        acord.forEach((q, j) => nota(m, c.i, T.tonic + c.puja + q, m.next + j * 0.03, (c.vol || 1) * (j ? 0.8 : 1) * (cap ? 1.15 : 1), T.n * pas));
        continue;
      }
      toca(c);
    }
    if (cap) {
      for (const c of DE_CAP[T.n]) if (cap >= (c.nivell || 1)) toca(c);
      if (dins % 2 === 0) nota(m, 'bram', T.tonic - 12 + acord[0], m.next, dins ? 0.7 : 1, T.n * pas * 0.8);
      if (cap >= 3 || dins === 0) nota(m, 'campana', T.tonic + acord[0], m.next, 0.8, 0);
    } else if (dins === COMPASSOS - 1 && empenta >= 1) {
      // Abans del tros següent, una alenada que hi porta
      const b = 2.3;
      const fi = m.next + T.n * pas;
      if (fi - b > ctx.currentTime) nota(m, 'alenada', 60, fi - b, 0.55 + 0.15 * empenta, 0);
    }
    m.next += T.n * pas;
    m.k++;
  }

  // La que sona s'esvaeix
  function surtAra() {
    if (!mus) return;
    const ara = ctx.currentTime;
    const { mestre, taula: q, pista } = mus;
    for (const { gain: g } of q ? [mestre, q.aCova] : [mestre]) {
      g.cancelScheduledValues(ara);
      g.setValueAtTime(g.value, ara);
      g.linearRampToValueAtTime(0.0001, ara + 1.6);
    }
    if (pista) pista.stop(ara + 1.7);
    else if (obrer) setTimeout(() => [mestre, q.aCova, q.eco].forEach((x) => x.disconnect()), 9000);
    mus = null;
  }
  function entra(nom, cap, G = null) {
    const T = TEMES[nom];
    const ara = ctx.currentTime;
    const mestre = ctx.createGain();
    mestre.gain.setValueAtTime(0.0001, ara);
    mestre.gain.linearRampToValueAtTime((G || T).vol, ara + (mus ? 1 : G ? 0.05 : 0.25));
    surtAra();
    espera = null;
    if (G) {
      const pista = ctx.createBufferSource();
      pista.buffer = pistes.get(nom);
      pista.loop = true;
      pista.loopStart = ENTRA;
      pista.loopEnd = ENTRA + G.volta;
      pista.connect(mestre);
      mestre.connect(surt);
      pista.start(ara + 0.05);
      mus = { nom, cap, mestre, pista };
      if (!G.cap) prepara(nom, true); // la partitura, per quan surti el cap final
      return;
    }
    mus = { T, nom, cap, mestre, taula: taula(T, mestre), next: ara + 0.12, k: 0, R: atzar(nom.length * 97 + 5) };
    if (obrer && ctx.state === 'running') fins(ara + 1.5);
  }
  function fins(moment) {
    if (!mus || mus.pista) return;
    // Si el joc s'ha aturat una estona, no es toca de cop tot el que faltava
    if (mus.next < ctx.currentTime - 0.05) mus.next = ctx.currentTime + 0.05;
    for (let g = 0; mus.next < moment && g < 64; g++) compas(mus);
  }

  return {
    fins,
    posa(nom, cap = 0) {
      if (!TEMES[nom]) {
        espera = null;
        return surtAra();
      }
      const G = gravada(nom, cap);
      if (mus && mus.nom === nom && !!mus.pista === !!G) {
        espera = null;
        return void (mus.cap = +cap);
      }
      if (espera && espera.nom === nom && espera.gravada === G) return void (espera.cap = +cap);
      const e = (espera = { nom, cap: +cap, gravada: G });
      if (G && pistes.has(nom)) return entra(nom, +cap, G);
      if (G) {
        porta(nom).then((hiEs) => {
          if (espera !== e) return; // mentrestant, se n'ha demanat una altra
          if (hiEs) return entra(nom, e.cap, G);
          if (mus && mus.nom === nom) return void (espera = null); // ja hi sona la partitura
          e.gravada = null;
          prepara(nom);
          if (espera === e && aPunt(nom)) entra(nom, e.cap);
        });
        return;
      }
      prepara(nom);
      if (espera && aPunt(nom)) entra(nom, +cap);
    },
    // Té a punt la música d'un lloc on potser s'anirà, darrere de tot el que hi hagi per fer
    avanca: (nom) => (GRAVADES[nom] ? porta(nom) : TEMES[nom] && prepara(nom, true)),
    empenta: (x) => (empenta = Math.max(0, Math.min(3, x))),
    get nom() {
      return espera ? espera.nom : mus ? mus.nom : null;
    },
    // Si la que sona ara és gravada
    get pista() {
      return !!(mus && mus.pista);
    },
  };
}
