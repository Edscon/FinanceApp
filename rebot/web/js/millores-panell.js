// millores-panell.js — la pantalla de les millores permanents: vuit rombes amb el seu nivell i un sol botó. Es paga amb granats, la llum va
// saltant d'un rombe a l'altre i el que toca és on s'atura. Les regles (què dona cada una i què costa) són a meta.js.
import { el, frame, iconEl, shake, hash, hubAvisos, midaPx } from './ui.js';
import * as META from './meta.js';
import { shape, withAlpha, rng, INK } from './ink.js';
import { tras, FULLA } from './pinzell.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

// De quin color és el fons de cada rombe
const COLOR = { mal: '#2c7fd6', cors: '#b0242f', rapid: '#94703c', recarrega: '#1f8b92', saber: '#7350b8', crit: '#c98d1c', critmal: '#d0561b', cura: '#3f9c4c' };
// La llum: quants salts fa i què s'està a cada un, en segons. Al principi vola i, cap al final, s'hi pensa
const SALTS = 17;
const espera = (i) => 0.055 + 0.27 * (i / (SALTS - 1)) ** 2.6;
const COSTAT = 86; // el llenç del rombe, en unitats de pantalla

// El que dona una millora a un nivell, en una frase curta
export function diuMillora(id, n) {
  const v = META.dona(id, n);
  return id === 'cors' && v === 1 ? tr('+1 cor') : put(tr(META.UPGRADE[id].diu).replace('{n}', num(v)));
}

const punts = (c, r) => [[c, c - r, 1], [c + r, c, 1], [c, c + r, 1], [c - r, c, 1]];
// El rombe pintat: vora negra gruixuda, un filet i el fons a pinzellades del seu color. `encesa`: el mateix rombe, amb la llum a sobre
function rombe(id, encesa) {
  const px = midaPx(COSTAT);
  const cv = el('canvas', encesa ? 'encesa' : 'fons');
  cv.width = cv.height = px;
  const c = cv.getContext('2d');
  const k = px / 100;
  c.scale(k, k);
  const seed = hash(id);
  const R = rng(seed);
  if (encesa) {
    // Un halo suau per fora i el filet encès: el dibuix de dins s'ha de continuar veient
    for (const [w, a] of [[13, 0.1], [8.5, 0.18], [5, 0.4]]) shape(c, punts(50, 37), { fill: null, line: w, seed, stroke: withAlpha('#ffd98a', a), amp: 0.1 });
    shape(c, punts(50, 37), { fill: null, line: 2.6, seed, stroke: '#fff6dc', amp: 0.15 });
    return cv;
  }
  shape(c, punts(50, 41), { fill: '#19181d', line: 6.5, seed, amp: 0.35, shade: 0, light: 0, hatch: 0 });
  c.save();
  c.beginPath();
  for (const [i, [x, y]] of punts(50, 34).entries()) c[i ? 'lineTo' : 'moveTo'](x, y);
  c.closePath();
  c.clip();
  // Unes quantes pinzellades en diagonal, més clares al mig
  for (let i = 0; i < 9; i++) {
    const y = 20 + i * 7.6 + R() * 5;
    const x = 50 + (R() - 0.5) * 18;
    const l = 26 + R() * 16;
    tras(c, [[x - l, y + 11 + R() * 5], [x, y + (R() - 0.5) * 5], [x + l, y - 11 - R() * 5]], 7 + R() * 6, FULLA, seed + i, 0.5);
    c.fillStyle = withAlpha(COLOR[id], 0.4 + 0.45 * R());
    c.fill();
  }
  const g = c.createRadialGradient(50, 46, 4, 50, 50, 38);
  g.addColorStop(0, withAlpha(COLOR[id], 0.55));
  g.addColorStop(1, withAlpha(INK, 0.62));
  c.fillStyle = g;
  c.fillRect(0, 0, 100, 100);
  c.restore();
  shape(c, punts(50, 35), { fill: null, line: 1.5, seed: seed + 3, stroke: '#7c756f', amp: 0.15 });
  return cv;
}

// c: la pantalla d'inici (vegeu hubRefresh a ui.js)
export function millores(c) {
  const { save } = c.o;
  const body = el('div', 'atzar');
  let triada = null; // la que s'explica a sota
  let salta = null; // la llum, mentre va saltant
  const viu = () => body.isConnected;

  // «Salta l'animació», amb la seva casella
  const casella = el('button', 'salta');
  casella.type = 'button';
  casella.setAttribute('role', 'checkbox');
  const quadre = el('i');
  casella.append(el('span', null, 'Salta l’animació'), quadre);
  const marca = () => {
    casella.classList.toggle('si', !!save.opts.salta);
    casella.setAttribute('aria-checked', String(!!save.opts.salta));
  };
  casella.addEventListener('click', () => {
    save.opts.salta = !save.opts.salta;
    marca();
    A.play('tab');
    c.o.onChange('opts', 'salta');
    if (save.opts.salta && salta) salta.acaba();
  });
  marca();

  const tauler = el('div', 'tauler');
  const X = {};
  for (const u of META.UPGRADES) {
    const b = el('button', 'losang');
    b.type = 'button';
    b.dataset.id = u.id;
    b.style.setProperty('--c', COLOR[u.id]);
    const dib = el('div', 'dib');
    dib.append(rombe(u.id), rombe(u.id, true), iconEl(`m_${u.id}`, 50));
    const nom = el('span', 'nom');
    nom.append(el('b', null, u.name));
    frame(nom, { fill: '#0d0c10', inner: false, line: 0.8, shade: 0, light: 0, k: 2, seed: hash(u.id) });
    b.append(dib, nom, el('span', 'nv'));
    b.addEventListener('click', () => {
      if (salta) return salta.acaba();
      A.play('tap');
      triada = u.id;
      explica();
    });
    X[u.id] = b;
    tauler.append(b);
  }

  // El que dona la triada ara i el que donarà
  const diu = el('div', 'explica');
  const explica = (nova = false) => {
    for (const id in X) X[id].classList.toggle('triada', id === triada);
    diu.textContent = '';
    if (!triada) return;
    const n = META.levelOf(save, triada);
    const u = META.UPGRADE[triada];
    const p = el('p');
    p.style.setProperty('--c', COLOR[triada]);
    if (n) p.append(el('b', null, diuMillora(triada, n)));
    if (n < META.NIVELLS && !nova) p.append(el('span', null, T('Nivell {n}: {x}', { n: n + 1, x: diuMillora(triada, n + 1) })));
    diu.append(p);
    if (u.rebots && !nova) diu.append(el('small', null, 'També al mode de rebots.'));
    diu.classList.toggle('nova', nova);
  };

  const boto = el('button', 'boto millora-una');
  boto.type = 'button';
  frame(boto, { fill: '#1d1b20', inner: '#6d645f', line: 1.5, shade: 0.2, light: 0.03, k: 2 });
  const preu = el('span', 'preu');
  boto.append(el('span', null, 'Millora ×1'), preu);

  const pinta = () => {
    for (const id in X) {
      const n = META.levelOf(save, id);
      const nv = X[id].querySelector('.nv');
      nv.textContent = n >= META.NIVELLS ? tr('Màxim') : T('Nv. {n}', { n });
      X[id].classList.toggle('ple', n >= META.NIVELLS);
      X[id].classList.toggle('zero', !n);
      X[id].setAttribute('aria-label', `${tr(META.UPGRADE[id].name)}, ${nv.textContent}`);
    }
    const cost = META.preuMillora(save);
    preu.textContent = '';
    if (cost === null) preu.append(el('b', null, 'Màxim'));
    else preu.append(iconEl('granat', 24), el('b', null, num(cost)));
    boto.classList.toggle('car', cost !== null && save.granats < cost);
    boto.disabled = cost === null;
  };

  const llum = (id) => {
    for (const k in X) X[k].classList.toggle('llum', k === id);
  };
  // La llum es passeja per les que encara podien pujar i s'atura a la que ha tocat. Un toc enlloc, i s'atura de seguida
  const passeja = (id, L, fi) => {
    let i = 0;
    let ara = null;
    let espera_ = 0;
    const acaba = () => {
      clearTimeout(espera_);
      salta = null;
      if (viu()) fi();
    };
    const pas = () => {
      if (!viu()) return;
      if (i >= SALTS - 1) {
        llum(id);
        A.play('tic', { k: 1 }, 0.032);
        espera_ = setTimeout(acaba, 420);
        return;
      }
      // Mai dos cops seguits la mateixa, i la penúltima no pot ser la que ha tocat
      const pot = L.filter((k) => k !== ara && (i < SALTS - 2 || k !== id));
      ara = pot[Math.floor(Math.random() * pot.length)] || id;
      llum(ara);
      A.play('tic', { k: i / SALTS }, 0.032);
      espera_ = setTimeout(pas, espera(i) * 1000);
      i++;
    };
    salta = { acaba };
    pas();
  };

  boto.addEventListener('click', () => {
    if (salta) return salta.acaba();
    const L = META.UPGRADES.map((u) => u.id).filter((id) => META.levelOf(save, id) < META.NIVELLS);
    const id = META.millora(save);
    if (!id) {
      A.play('tap');
      shake(boto);
      return;
    }
    // Ja és pagada i desada: el que ve és per mirar
    c.o.onChange('upgrade', id);
    c.cap.refresca();
    A.play('tap');
    triada = null;
    explica();
    for (const k in X) X[k].classList.remove('toca');
    body.classList.add('gira');
    const fi = () => {
      body.classList.remove('gira');
      llum(null);
      pinta();
      triada = id;
      explica(true);
      void X[id].offsetWidth;
      X[id].classList.add('toca');
      A.play('fusio');
      A.buzz(24);
      hubAvisos();
    };
    if (save.opts.salta || save.opts.calma || L.length < 2) fi();
    else passeja(id, L, fi);
  });

  pinta();
  const marc = el('div', 'marc-atzar');
  marc.append(tauler);
  body.append(casella, marc, diu, boto);
  c.mid.append(body);
  return body;
}
