// eixam-ruleta.js — L'Eixam: la ruleta dels cofres. Una tira de cartes que passa de pressa, es va aturant i es queda en el que ha tocat.
//
// El premi ja està donat abans de començar (obreCofre i openChest, a eixam.js): aquí només s'ensenya, i per això es pot saltar en
// qualsevol moment. Les cartes que passen surten amb les probabilitats de debò: cap no hi és per fer dentetes.
// Un toc la salta i un altre continua; i aquest segon toc ja és el dit que torna a guiar l'heroi. Si el dit no s'ha aixecat des
// que s'ha obert el cofre, la nit continua tota sola al cap d'un moment.
import { el, iconEl, spriteEl, show, close } from './ui.js';
import { pintaMarc } from './marcs.js';
import { icon } from './icons.js';
import { halo } from './ink.js';
import { INK, PAL, withAlpha } from './art.js';
import { tr } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import * as PZ from './pinzell.js';

export const CARTES = 28; // les que té cada tira
export const FI = CARTES - 4; // on hi ha la que ha tocat
const DE = 2; // la carta del mig quan arrenca
const TEMPS = 1.55; // el que triga la primera tira a aturar-se, en segons
const TREMOLA = 0.2; // el cofre, abans d'obrir-se
const RND = Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const surt = (k) => 1 - (1 - k) ** 3;
// Segons quantes tires hi ha (de cap cofre no en surten més de tres): l'alçada de cada una i la mida de les cartes
const MIDES = [null, { alt: 112, w: 78, h: 98 }, { alt: 90, w: 62, h: 78 }, { alt: 82, w: 56, h: 71 }];
// El que salta segons la raresa: paperets, l'ona i la vibració
const FESTA = [{ n: 0, ona: 0, buzz: 8 }, { n: 12, ona: 0, buzz: 12 }, { n: 34, ona: 1, buzz: [20, 30, 40] }, { n: 80, ona: 2, buzz: [30, 40, 60, 40, 90] }];

const fulls = new Map();
// Una carta: el fons fosc amb el color que hi puja de baix, el marc pintat i la icona. c: { icon, marc, color }; u: píxels per unitat
function carta(c, w, h, u) {
  const clau = `${c.icon}|${c.marc}|${c.color}|${w}|${u}`;
  let cv = fulls.get(clau);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = Math.round(w * u);
  cv.height = Math.round(h * u);
  const g = cv.getContext('2d');
  g.beginPath();
  g.roundRect(3 * u, 3 * u, cv.width - 6 * u, cv.height - 6 * u, 5 * u);
  g.fillStyle = '#1b1a21';
  g.fill();
  const f = g.createLinearGradient(0, cv.height * 0.2, 0, cv.height);
  f.addColorStop(0, withAlpha(c.color, 0.04));
  f.addColorStop(1, withAlpha(c.color, 0.5));
  g.fillStyle = f;
  g.fill();
  pintaMarc(g, c.marc, cv.width, cv.height, u * (0.5 + (0.5 * w) / 78));
  const q = Math.round(w * 0.66 * u);
  g.drawImage(icon(c.icon, q), Math.round((cv.width - q) / 2), Math.round((cv.height - q) / 2));
  fulls.set(clau, cv);
  return cv;
}

// El nom, la raresa i què fa: un element ja fet (cos) o una descripció, on {x} és la xifra d'ara i, si ja se'n portava, també la d'abans
function explica(p) {
  const d = el('div', 'que');
  d.style.setProperty('--c', p.color);
  const rar = el('div', 'rar');
  rar.append(el('span', null, p.sota));
  if (p.extra) rar.append(p.extra);
  if (p.n > 1) rar.append(el('b', 'quants', `×${p.n}`));
  if (p.granats) {
    const v = el('b', 'nova', 'Nova');
    v.append(iconEl('granat', 14), `+${p.granats}`);
    rar.append(v);
  }
  d.append(el('div', 'nom', p.nom), rar);
  if (p.cos) d.append(p.cos);
  else {
    const desc = el('div', 'desc');
    const [a, b] = tr(p.desc).split('{x}');
    desc.append(a);
    if (b != null) desc.append(el('b', null, p.abans != null ? `${p.abans} → ${p.ara}` : String(p.ara)), b);
    d.append(desc);
  }
  return d;
}

// or: el cofre és dels bons (els que no es paguen). titol: una línia a sobre, si cal. tires: [{ cartes: [carta…], premi }], amb el premi a FI;
// premi: { icon, marc, color, rar (de 0 a 3), nom, sota, cos o desc, n, abans, ara, granats, extra }. ritme: 1, tan llarga com pot ser.
// segueix(): si el dit no s'ha aixecat. onFi(e): e, el toc que l'ha tancada (o null)
export function ruleta({ or = false, titol = '', tires, ritme = 1, segueix = () => false, onFi }) {
  const n = tires.length;
  const M = MIDES[n];
  const pas = M.w + 5;
  const quiet = ACC.calm;
  const body = el('div', `cos eixam-ruleta${n > 1 ? ' unes-quantes' : ''}`);
  const llenc = el('canvas', 'llenc');
  const dalt = el('div', 'dalt');
  if (titol) dalt.append(el('h2', 'titol', titol));
  const camp = el('div', 'tires');
  camp.style.height = `calc(var(--u) * ${M.alt * n})`;
  const sota = el('div', 'tocat');
  const toca = el('p', 'continua', 'Toca per continuar');
  const temps = el('i');
  toca.append(temps);
  body.append(dalt, camp, ...(n > 1 ? [] : [sota]), toca);
  const nom = or ? 'cofre_or' : 'cofre_fusta';
  const [tancat, obert] = [spriteEl(nom, 96), spriteEl(`${nom}_obert`, 112)];

  const R = tires.map((o, i) => ({
    ...o, i, T: TEMPS * ritme * (1 + 0.24 * i), desvia: (RND() - 0.5) * 0.7, pos: DE, tic: DE, para: null, marca: 0,
  }));
  let t = 0;
  let abans = performance.now();
  let obre = false;
  let parades = 0;
  let fi = 0; // quan s'ha aturat l'última
  let fet = false;
  let sol = 0; // el temps que fa que s'espera per continuar sola
  let ona = null;
  let sac = 0;
  const papers = [];

  const veil = show(body, 'rapid ruleta');
  veil.prepend(llenc);

  const tanca = (e) => {
    if (fet) return;
    fet = true;
    window.removeEventListener('keydown', tecla);
    close(true);
    onFi(e);
  };
  const toc = (e) => {
    if (t < 0.18) return;
    if (parades < n) for (const o of R) atura(o, true);
    else if (t - fi > 0.2) tanca(e);
  };
  const tecla = (e) => {
    if (!e.repeat && !fet) toc(null);
  };
  veil.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    toc(e);
  });
  veil.back = () => toc(null);
  window.addEventListener('keydown', tecla);

  const u0 = () => (document.getElementById('app').clientWidth || 360) / 360;
  const alMig = (o) => camp.offsetTop / u0() + M.alt * (o.i + 0.5);

  function atura(o, salta = false) {
    if (o.para != null) return;
    o.para = salta ? t - 0.12 : t;
    o.pos = salta ? FI : o.pos;
    o.de = o.pos;
    parades++;
    const p = o.premi;
    const f = FESTA[p.rar] || FESTA[1];
    if (!salta || parades === n) {
      const bo = salta ? Math.max(...R.map((r) => r.premi.rar)) : p.rar;
      A.play('premi', { k: bo });
      A.buzz((FESTA[bo] || FESTA[1]).buzz);
    }
    const y = alMig(o);
    for (let i = 0; i < (quiet ? 0 : f.n); i++) {
      const a = RND() * 6.28;
      const v = 60 + 190 * RND();
      papers.push({ x: 180, y, vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v - 90, r: RND() * 6.28, vr: (RND() - 0.5) * 16, w: 2.6 + 3.4 * RND(), h: 1.8 + 2.4 * RND(), color: [p.color, p.color, '#fff3d6', PAL.gold][i % 4], t: 0, T: 0.9 + 0.8 * RND() });
    }
    if (f.ona && (!ona || f.ona >= ona.k)) ona = { t: 0, k: f.ona, color: p.color, y };
    if (p.rar > 2 && !quiet) sac = 1;
    // Què és
    const q = explica(p);
    if (n > 1) {
      q.style.cssText += `;top:calc(var(--u) * ${M.alt * o.i});height:calc(var(--u) * ${M.alt});left:calc(var(--u) * ${M.w + 27})`;
      camp.append(q);
    } else sota.append(q);
    if (parades === n) {
      fi = t;
      body.classList.add('feta');
    }
  }

  function pinta(dt) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const W = Math.round(veil.clientWidth * dpr);
    const H = Math.round(veil.clientHeight * dpr);
    const u = u0() * dpr;
    if (llenc.width !== W || llenc.height !== H) {
      llenc.width = W;
      llenc.height = H;
      if (fulls.u !== u) fulls.clear();
      fulls.u = u;
    }
    const c = llenc.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    // A partir d'aquí tot és en unitats de pantalla (360 d'ample), i (180, …) és el mig
    c.setTransform(u, 0, 0, u, (W - 360 * u) / 2 + (sac ? Math.sin(t * 70) * 3.4 * sac * u : 0), 0);
    const amunt = camp.offsetTop / u0();
    const color = parades === n ? R.reduce((a, o) => (o.premi.rar > a.premi.rar ? o : a)).premi.color : PAL.gold;

    // El cofre, amb la llum que en surt quan s'obre
    const k0 = clamp((t - TREMOLA) / 0.2, 0, 1);
    const cy = amunt - 50;
    if (k0 > 0) {
      const r = (62 + 26 * surt(k0)) * (1 + (quiet ? 0 : 0.05 * Math.sin(t * 3)));
      c.globalAlpha = 0.75 * k0;
      c.drawImage(halo(color, 0.35, 0.35), 180 - r, cy + 4 - r, r * 2, r * 2);
      c.globalAlpha = 1;
    }
    const q = obre ? 112 * (1 + 0.16 * Math.sin(Math.PI * clamp((t - TREMOLA) / 0.22, 0, 1))) : 96;
    c.save();
    c.translate(180, cy + (obre ? 0 : 6));
    if (!obre && !quiet) c.rotate(Math.sin(t * 60) * 0.07);
    c.drawImage(obre ? obert : tancat, -q / 2, -q / 2, q, q);
    c.restore();

    for (const o of R) tira(c, o, amunt + M.alt * o.i, u, dt);

    if (ona) {
      // La claror de les coses bones: una sola onada que passa i se'n va
      const k = (ona.t += dt) / 0.8;
      if (k < 1) {
        const r = 60 + 420 * surt(k);
        c.globalAlpha = 0.34 * ona.k * (1 - k);
        c.drawImage(halo(ona.color, 0.35, 0.35), 180 - r, ona.y - r, r * 2, r * 2);
        c.globalAlpha = 1;
        PZ.anell(c, 180, ona.y, 40 + 190 * surt(k), k, ona.color, 5, 3);
      }
    }
    for (let i = papers.length - 1; i >= 0; i--) {
      const p = papers[i];
      if ((p.t += dt) > p.T) {
        papers.splice(i, 1);
        continue;
      }
      p.vy += 330 * dt;
      p.vx *= 1 - 1.4 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.scale(1, Math.cos(p.r * 1.7));
      c.globalAlpha = Math.min(1, (p.T - p.t) * 3);
      c.fillStyle = INK;
      c.fillRect(-p.w / 2 - 0.7, -p.h / 2 - 0.7, p.w + 1.4, p.h + 1.4);
      c.fillStyle = p.color;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      c.restore();
    }
    sac = Math.max(0, sac - dt * 2.4);
  }

  function tira(c, o, y0, u, dt) {
    const y = y0 + M.alt / 2;
    const viu = clamp((t - TREMOLA) / 0.16, 0, 1);
    if (viu <= 0) return;
    const p = o.para != null ? clamp((t - o.para) / 0.2, 0, 1) : 0;
    // Quan n'hi ha unes quantes, la carta que ha tocat se'n va a l'esquerra i deixa lloc per al text
    const cap = n > 1 && o.para != null ? surt(clamp((t - o.para - 0.26) / 0.26, 0, 1)) : 0;
    c.globalAlpha = viu * (1 - cap);
    c.fillStyle = 'rgba(11,10,15,0.84)';
    c.fillRect(-60, y0 + 2, 480, M.alt - 4);
    c.fillStyle = '#4a4750';
    c.fillRect(-60, y0 + 2, 480, 1.2);
    c.fillRect(-60, y0 + M.alt - 3.2, 480, 1.2);
    for (let j = Math.floor(o.pos - 3); j <= Math.ceil(o.pos + 3); j++) {
      const f = o.cartes[j];
      if (!f || (o.para != null && j === FI)) continue;
      const x = 180 + (j - o.pos) * pas;
      if (x < -60 - pas || x > 420 + pas) continue;
      c.globalAlpha = viu * (1 - 0.7 * p) * (1 - cap);
      c.drawImage(carta(f, M.w, M.h, u), x - M.w / 2, y - M.h / 2, M.w, M.h);
    }
    // Les vores s'enfosqueixen, i així sembla que la tira ve de lluny
    c.globalAlpha = viu * (1 - cap);
    for (const s of [-1, 1]) {
      const g = c.createLinearGradient(180 + s * 182, 0, 180 + s * 84, 0);
      g.addColorStop(0, 'rgba(8,7,11,0.96)');
      g.addColorStop(1, 'rgba(8,7,11,0)');
      c.fillStyle = g;
      c.fillRect(s < 0 ? -60 : 264, y0 + 2, 156, M.alt - 4);
    }
    // La que ha tocat: fa un salt i s'il·lumina
    if (o.para != null) {
      const v = t - o.para;
      const x = 180 + (FI - o.pos) * pas + (34 + M.w / 2 - 180 - 10) * cap;
      const pop = 1 + (n > 1 ? 0.08 : 0.16) * surt(clamp(v / 0.12, 0, 1)) + 0.12 * Math.sin(Math.PI * clamp(v / 0.26, 0, 1));
      const r = M.w * (0.95 + 0.5 * Math.max(0, 1 - v * 2.5));
      c.globalAlpha = 0.5 + 0.4 * Math.max(0, 1 - v * 2);
      c.drawImage(halo(o.premi.color, 0.35, 0.35), x - r, y - r, r * 2, r * 2);
      c.globalAlpha = 1;
      const w = M.w * pop;
      const h = M.h * pop;
      c.drawImage(carta(o.premi, M.w, M.h, u), x - w / 2, y - h / 2, w, h);
    }
    // Els dos dits que l'assenyalen: cada carta que passa els dona un copet
    o.marca = Math.max(0, o.marca - dt * 9);
    const a = viu * (o.para != null ? 1 - clamp((t - o.para) * 5, 0, 1) : 1);
    if (a <= 0) return;
    c.globalAlpha = a;
    for (const s of [-1, 1]) {
      c.save();
      c.translate(180, y + s * (M.alt / 2 + 3));
      c.rotate(s * 0.34 * o.marca);
      c.beginPath();
      c.moveTo(0, -s * 15);
      c.lineTo(-8, s * 1);
      c.lineTo(8, s * 1);
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 3.4;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = PAL.gold;
      c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  }

  function quadre(ara) {
    if (fet || !llenc.isConnected) return window.removeEventListener('keydown', tecla);
    const dt = Math.min(0.05, Math.max(0, (ara - abans) / 1000));
    abans = ara;
    t += dt;
    if (!obre && t >= TREMOLA) {
      obre = true;
      A.play('obre_cofre', { or });
    }
    for (const o of R) {
      if (o.para != null) {
        o.pos = o.de + (FI - o.de) * surt(clamp((t - o.para) / 0.16, 0, 1));
        continue;
      }
      if (t < TREMOLA) continue;
      const k = quiet ? 1 : clamp((t - TREMOLA) / o.T, 0, 1);
      o.pos = DE + (FI + o.desvia - DE) * (1 - (1 - k) ** 2.6);
      const j = Math.round(o.pos);
      if (j !== o.tic) {
        o.tic = j;
        o.marca = 1;
        A.play('tic', { k }, 0.032);
      }
      if (k > 0.955 || quiet) atura(o);
    }
    pinta(dt);
    if (parades === n) {
      // Amb el dit a la pantalla, la nit continua sola quan hi ha hagut temps de llegir-ho
      const espera = n > 1 ? 2.6 : tires[0].premi.granats || !(tires[0].premi.n > 1) ? 2.3 : 1.35;
      if (segueix()) sol += dt;
      else sol = 0;
      temps.style.transform = `scaleX(${clamp(sol / espera, 0, 1)})`;
      if (sol >= espera) return tanca(null);
    }
    requestAnimationFrame(quadre);
  }
  requestAnimationFrame(quadre);
}
