// missions-panell.js — les missions i el passi, a l'inici. A dalt, la barra amb els cinc cofres i el que falta perquè tornin a començar; al mig, les
// missions (o els assoliments); i a baix, el grup que es mira i el botó del passi. El passi és un estendard que penja davant de l'inici. Les regles són a missions.js.
import { el, button, frame, iconEl, hash, hubRefresh, show, close } from './ui.js';
import * as MIS from './missions.js';
import * as META from './meta.js';
import * as CODEX from './codex.js';
import * as ASSOL from './assoliments.js';
import { queObre } from './proeses.js';
import { featPrize } from './panells.js';
import { MONEDES, clausComptades, suma } from './monedes.js';
import { botoEuros } from './venda-panell.js';
import { finestra, creu } from './mapes-panell.js';
import { imatgeEl } from './imatges.js';
import { aconseguits, caixaPremi } from './monedes-panell.js';
import { iconaClau } from './cofres.js';
import { rng } from './ink.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const GRUPS = [['dia', 'Avui'], ['set', 'Setmana'], ['mes', 'Mes'], ['fites', 'Assoliments']];
const DIU = { dia: 'Les del dia canvien cada nit.', set: 'Les de la setmana, cada dilluns.', mes: 'Les del mes, el dia 1.', fites: 'Sumen amb tot el que jugues, i no caduquen.' };

// El primer dia, la primera setmana i el primer mes de qui comença
const PRIMERES = { dia: 'El teu primer dia: els cofres són més bons.', set: 'La teva primera setmana: els cofres són més bons.', mes: 'El teu primer mes: els cofres són més bons.' };

// El que falta perquè un grup torni a començar: «Falten 4 h 26 min» o «Falten 3 d 5 h»
function falta(g, dia) {
  const ara = new Date();
  const min = Math.max(1, 1440 - ara.getHours() * 60 - ara.getMinutes());
  const d = MIS.diesFins(g, dia);
  return d ? T('Falten {d} d {h} h', { d, h: Math.floor(min / 60) }) : T('Falten {h} h {m} min', { h: Math.floor(min / 60), m: min % 60 });
}

// El que s'havia guanyat i no s'havia recollit, que es va donar sol en canviar de dia: s'ensenya el primer cop que s'hi entra
function deute(c) {
  if (!c.o.save.mis.deute) return;
  const p = MIS.deute(c.o.save);
  c.o.onChange('deute');
  aconseguits(p, { nota: 'Ho havies guanyat i no ho havies recollit.' });
}

// La barra d'una missió: el que se'n porta fet
export function barraFeta(m) {
  const row = el('div', 'avanc');
  const bar = el('div', 'barra');
  const fill = el('i');
  fill.style.width = `${Math.round((m.n / m.goal) * 100)}%`;
  bar.append(fill);
  row.append(bar, el('span', null, `${num(m.n)}/${num(m.goal)}`));
  return row;
}

export function missions(c) {
  const { save, day } = c.o;
  if (!GRUPS.some(([g]) => g === c.grup)) c.grup = 'dia';
  const g = c.grup;
  const dalt = el('div', `de-missions g-${g}`);
  if (g !== 'fites') dalt.append(barra(c, g));
  const fila = el('div', 'fila-temps');
  const tx = el('div', 'tx');
  const F = g === 'fites';
  const [n, m] = F ? ASSOL.recollits(save) : [0, 0];
  const primer = !F && save.mis[g].pr > 0;
  tx.append(el('p', primer ? 'primeres' : null, primer ? PRIMERES[g] : DIU[g]), el('b', null, F ? T('{n} de {m} recollits', { n, m }) : falta(g, day)));
  const pot = F ? CODEX.claimable(save) + ASSOL.perCobrar(save) : MIS.perCobrar(save, g);
  const tot = button('Recull-ho tot', () => reculltot(c, g), `petit recull-tot${pot ? ' pendent' : ''}`);
  tot.disabled = !pot;
  fila.append(tx, tot);
  dalt.append(fila);
  const list = el('div', `rotlle de-tasques g-${g}`);
  if (F) fites(c, list);
  else {
    const ordre = (m) => (m.done && !m.paid ? 0 : m.paid ? 2 : 1);
    for (const m of [...MIS.llista(save, g)].sort((a, b) => ordre(a) - ordre(b))) {
      list.append(
        tasca(c, {
          ...m,
          desc: T(m.text, { n: num(m.goal) }),
          premi: caixaPremi(iconEl('segell', 34), m.p, 50, 'segell'),
          recull: () => {
            if (!MIS.cobra(save, g, m.id)) return;
            A.play('buy');
            c.o.onChange('missio', m.id);
            hubRefresh(m.id);
          },
        }),
      );
    }
  }
  c.mid.append(dalt, list, peu(c));
  // Mentre es mira, el temps va corrent
  const quant = fila.querySelector('b');
  if (!F) {
    const tic = setInterval(() => {
      if (!quant.isConnected) clearInterval(tic);
      else quant.textContent = put(falta(g, day));
    }, 20000);
  }
  deute(c);
  return list;
}

// La barra dels segells, amb els cinc cofres pel camí
function barra(c, g) {
  const { save } = c.o;
  const n = MIS.segells(save, g);
  const node = el('div', 'barra-segells');
  const pista = el('div', 'pista');
  const ple = el('i');
  const abans = c.segells && c.segells.g === g ? c.segells.n : n;
  c.segells = { g, n };
  ple.style.width = `${abans}%`;
  if (abans !== n) requestAnimationFrame(() => requestAnimationFrame(() => (ple.style.width = `${n}%`)));
  pista.append(ple);
  const cap = el('div', 'total');
  cap.append(iconEl('segell', 44), el('b', null, String(n)));
  node.append(pista, cap);
  MIS.FITES.forEach((q, i) => {
    const obert = save.mis[g].cof.includes(i);
    const pot = MIS.potCofre(save, g, i);
    const b = el('button', `cofre-fita${obert ? ' obert' : pot ? ' pot' : ''}${i === 4 ? ' final' : ''}`);
    b.type = 'button';
    b.dataset.i = i;
    b.style.left = `${q}%`;
    b.setAttribute('aria-label', T('Cofre dels {n} segells', { n: q }));
    b.append(iconEl(obert ? 'cofre_buit' : 'cofre', i === 4 ? 42 : 36), el('b', null, String(q)));
    b.addEventListener('click', () => {
      const p = MIS.cobraCofre(save, g, i);
      if (!p) {
        A.play('tap');
        return queHiHa(c, g, i, obert);
      }
      c.o.onChange('segells');
      hubRefresh();
      A.play('caucofre');
      aconseguits(p);
    });
    node.append(b);
  });
  return node;
}

// El que hi ha en un cofre de la barra que encara no es pot obrir
function queHiHa(c, g, i, obert) {
  const { node, list } = finestra(T('Cofre dels {n} segells', { n: MIS.FITES[i] }), obert ? 'Ja l’has obert.' : 'Fes missions per arribar-hi.', 'info-mapa que-hi-ha', () => close());
  const q = el('div', 'coses');
  q.append(...caixes(MIS.cofres(c.o.save, g)[i], 62));
  list.append(q);
  show(node, 'finestres').back = () => close();
}
// Un premi, en caixes: una per cosa
const ORDRE = ['safirs', 'granats', 'torxes', 'espelmes'];
export function caixes(p, mida) {
  const L = ORDRE.filter((k) => p[k]).map((k) => caixaPremi(iconEl(MONEDES[k].icon, mida * 0.62), p[k], mida, k));
  for (const [id, n] of Object.entries(clausComptades(p))) L.push(caixaPremi(iconEl(iconaClau(id), mida * 0.74), n, mida, `clau:${id}`));
  return L;
}

// Una targeta: el nom, el que s'ha de fer i, a la dreta, el que dona i el botó (o el que se'n porta fet)
function tasca(c, m) {
  const can = m.done && !m.paid;
  const card = el('div', `tasca${can ? ' cobra' : m.paid ? ' cobrada' : ''}${m.nova ? ' nova' : ''}${m.icon ? ' amb-icona' : ''}`);
  card.dataset.id = m.id;
  frame(card, { fill: can ? '#22242b' : '#1b1a20', inner: m.nova ? '#c9963a' : can ? '#2f8fa0' : '#57525c', line: 1.6, seed: hash(m.id) });
  const tx = el('div', 'tx');
  const nom = el('div', 'nom', m.name);
  tx.append(nom, el('i', 'ratlla'), el('div', 'desc', m.desc));
  if (m.obre) tx.append(el('div', 'obre', m.obre));
  if (m.de) {
    const q = el('div', 'esglaons');
    for (let i = 0; i < m.de; i++) q.append(el('i', i < m.k ? 'fet' : ''));
    q.setAttribute('aria-label', T('Esglaó {n} de {m}', { n: Math.min(m.k + 1, m.de), m: m.de }));
    tx.append(q);
  }
  const side = el('div', 'costat');
  side.append(m.premi);
  if (m.paid) side.append(iconEl('check', 24));
  else if (can) side.append(button('Recull', m.recull, 'petit recull'));
  else side.append(el('span', 'quant', `${num(m.n)}/${num(m.goal)}`));
  if (m.icon) card.append(iconEl(m.icon, 34));
  card.append(tx, side);
  return card;
}

// Els assoliments i, a sota, el que es fa un sol cop: les fites i les proeses de l'Eixam, que es cobren soles
function fites(c, list) {
  const { save } = c.o;
  const ordre = (f) => (f.done && !f.paid ? 0 : f.paid ? 2 : 1);
  const seccio = (titol, sub) => {
    const s = el('div', 'seccio');
    s.append(el('h3', null, titol));
    if (sub) s.append(el('p', 'sub', sub));
    list.append(s);
  };
  for (const x of ASSOL.llista(save).sort((a, b) => ordre(a) - ordre(b))) {
    const card = tasca(c, {
      ...x,
      desc: T(x.text, { n: num(x.goal) }),
      premi: caixes({ safirs: x.safirs }, 50)[0],
      recull: () => {
        const p = ASSOL.cobra(save, x.id);
        if (!p) return;
        c.o.onChange('assoliment', x.id);
        hubRefresh(x.id);
        aconseguits(p);
      },
    });
    card.classList.add('assoliment');
    list.append(card);
  }
  seccio('Fites', 'Es fan un sol cop.');
  const L = CODEX.fites(save).sort((a, b) => ordre(a) - ordre(b));
  const posa = (f) =>
    list.append(
      tasca(c, {
        ...f,
        premi: caixes(f.prize, 50)[0],
        recull: () => {
          const p = CODEX.claim(save, f.id);
          if (!p) return;
          c.o.onChange('fita', f.id);
          hubRefresh(f.id);
          aconseguits(p);
        },
      }),
    );
  L.filter((f) => !f.paid).forEach(posa);
  const noves = save.proeses.noves.splice(0);
  if (noves.length) c.o.onChange('proeses', noves);
  seccio('Proeses de l’Eixam', 'Es fan un sol cop. Sis obren un artefacte nou i quatre, una ulti.');
  for (const p of META.feats(save)) {
    const card = tasca(c, {
      ...p,
      done: p.feta,
      paid: p.feta,
      nova: noves.includes(p.id),
      desc: T(p.desc, { n: num(p.goal), cops: p.cops }),
      obre: p.obre ? T(p.feta ? 'Ha obert: {x}' : 'Obre: {x}', { x: tr(queObre(p).name) }) : null,
      premi: p.obre ? caixaPremi(iconEl(queObre(p).icon, 34), 0, 50, `artefacte:${p.obre}`) : p.cofre || p.granats || p.safirs ? caixes({ granats: p.granats, safirs: p.safirs, cofre: p.cofre }, 50)[0] : featPrize(p, 20),
    });
    card.classList.add('proesa');
    list.append(card);
  }
  const fetes = L.filter((f) => f.paid);
  if (fetes.length) {
    seccio('Fetes');
    fetes.forEach(posa);
  }
}

function reculltot(c, g) {
  const { save } = c.o;
  if (g === 'fites') {
    const premi = suma(ASSOL.cobraTot(save), ...CODEX.fites(save).filter((f) => f.done && !f.paid).map((f) => CODEX.claim(save, f.id)));
    if (!MIS.hiHa(premi)) return;
    c.o.onChange('fita');
    hubRefresh();
    aconseguits(premi);
    return;
  }
  const { p, premi } = MIS.cobraTot(save, g);
  if (!p && !MIS.hiHa(premi)) return;
  c.o.onChange('missio');
  hubRefresh();
  if (MIS.hiHa(premi)) aconseguits(premi, { nota: p ? T('I {n} segells per al passi.', { n: p }) : null });
  else A.play('buy');
}

// A baix: els quatre grups i el botó del passi
function peu(c) {
  const { save } = c.o;
  const tira = el('div', 'apartats de-missions');
  frame(tira, { fill: '#3a3537', inner: false, line: 1.2, seed: 29 });
  for (const [g, nom] of GRUPS) {
    const pot = g === 'fites' ? CODEX.claimable(save) + ASSOL.perCobrar(save) > 0 || save.proeses.noves.length > 0 : MIS.perCobrar(save, g) > 0;
    const b = el('button', `${c.grup === g ? 'actiu' : ''}${pot ? ' pendent' : ''}`, nom);
    b.type = 'button';
    b.dataset.sub = g;
    b.addEventListener('click', () => {
      if (c.leaving || c.grup === g) return;
      A.play('tab');
      c.grup = g;
      hubRefresh();
    });
    tira.append(b);
  }
  const p = button('Passi', () => c.obre('passi', 'missions'), 'al-passi', { fill: '#1c1a1f', inner: '#8b2a31', line: 1.4 });
  p.dataset.va = 'passi';
  p.querySelector('span').before(iconEl('passi', 24));
  p.append(el('i', 'avis'));
  tira.append(p);
  return tira;
}

// ---------- El passi ----------

export function passi(c) {
  const { save, day } = c.o;
  const M = save.mis.passi;
  const node = el('div', 'passi');
  const pal = imatgeEl('ret_passi', 'pal');
  const drap = el('div', 'drap');
  estendard(drap);
  const cap = el('div', 'cap-passi');
  const d = MIS.diesFins('mes', day) + 1;
  cap.append(el('h2', null, 'Passi del mes'), el('p', null, 'Les missions donen segells, i els segells obren premis.'), el('p', 'fins', d === 1 ? 'Torna a començar demà.' : T('Torna a començar d’aquí a {n} dies.', { n: d })));
  // Els caps de les columnes: els segells que es tenen, i les tres parts del passi
  const caps = el('div', 'fila-passi caps');
  const seg = el('div', 'segells');
  const x = el('div', 'xifra');
  x.append(iconEl('segell', 20), el('b', null, num(M.p)));
  seg.append(el('span', null, 'Segells'), x);
  caps.append(seg);
  MIS.COLUMNES.forEach((col, i) => {
    const q = el('div', `col c${i}${MIS.obertPassi(save, i) ? ' oberta' : ''}`);
    if (i) q.append(iconEl(col.icon, 46));
    q.append(el('span', null, col.name));
    if (i) q.append(MIS.obertPassi(save, i) ? iconEl('check', 20) : botoPassi(c, col.id));
    caps.append(q);
  });
  const list = el('div', 'rotlle de-passi');
  const fins = MIS.nivellPassi(save);
  for (let i = 0; i < MIS.NIVELLS; i++) list.append(nivell(c, i, fins));
  // Al peu: tots els safirs que dona cada passi, i el botó de recollir-ho tot
  const sota = el('div', 'fila-passi sota');
  const tot = button('Recull-ho tot', () => {
    const p = MIS.cobraTotPassi(save);
    if (!MIS.hiHa(p)) return;
    c.o.onChange('passi');
    hubRefresh();
    aconseguits(p);
  }, 'petit recull-tot');
  tot.disabled = !MIS.pendentsPassi(save);
  tot.classList.toggle('pendent', !tot.disabled);
  sota.append(tot);
  for (const i of [1, 2]) {
    const q = el('div', `suma c${i}`);
    q.append(iconEl('safir', 18), el('b', null, `×${num(MIS.safirsDe(i))}`));
    sota.append(q);
  }
  drap.append(cap, caps, list, sota);
  node.append(drap, pal, creu(() => c.obre(c.dePassi === 'missions' ? 'missions' : null)));
  c.mid.append(node);
  // S'obre pel nivell que toca recollir, o pel que s'està fent
  requestAnimationFrame(() => {
    const on = list.querySelector('.pot') || list.children[Math.min(fins, MIS.NIVELLS - 1)];
    if (on && !c.passiVist) list.scrollTop = Math.max(0, (on.closest('.nivell-passi') || on).offsetTop - list.offsetTop - list.clientHeight * 0.3);
    c.passiVist = true;
  });
  deute(c);
  return list;
}

// Un nivell: els segells que demana i els tres premis
function nivell(c, i, fins) {
  const { save } = c.o;
  const obert = i < fins;
  const row = el('div', `fila-passi nivell-passi${obert ? ' obert' : ''}${i === fins ? ' ara' : ''}`);
  row.dataset.i = i;
  const q = el('div', 'demana');
  if (!obert) q.append(iconEl('lock', 20));
  q.append(el('b', null, num((i + 1) * MIS.PER_NIVELL)), el('span', null, 'segells'));
  if (i === fins) {
    const b = el('i', 'fins');
    b.style.width = `${((save.mis.passi.p % MIS.PER_NIVELL) / MIS.PER_NIVELL) * 100}%`;
    q.append(b);
  }
  row.append(q);
  MIS.COLUMNES.forEach((col, k) => {
    const pot = MIS.potPassi(save, k, i);
    const pres = save.mis.passi.fets[k].includes(i);
    const b = el(pot ? 'button' : 'div', `premi-passi c${k}${pot ? ' pot' : ''}${pres ? ' pres' : ''}${MIS.obertPassi(save, k) ? '' : ' tancat'}`);
    b.append(...caixes(col.premis[i], 54));
    if (pres) b.append(iconEl('check', 32));
    if (pot) {
      b.type = 'button';
      b.addEventListener('click', () => {
        const p = MIS.cobraPassi(save, k, i);
        if (!p) return;
        c.o.onChange('passi');
        hubRefresh();
        aconseguits(p);
      });
    }
    row.append(b);
  });
  return row;
}

const botoPassi = (c, id) => botoEuros(c, id, { on: 'Passi del mes', icona: MIS.COLUMNES.find((x) => x.id === id).icon, llest: () => {
  A.play('fusio');
  c.o.onChange('passi');
  hubRefresh();
} });

// El drap: la vora de baix, estripada, amb una punta llarga; tinta gruixuda, un fil vermell a dins i quatre plecs
function estendard(node) {
  const cv = el('canvas', 'marc');
  node.prepend(cv);
  let fet = '';
  const pinta = () => {
    const w = node.clientWidth;
    const h = node.clientHeight;
    if (!w || !h || fet === `${w}x${h}`) return;
    fet = `${w}x${h}`;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const x = cv.getContext('2d');
    const u = w / 330; // unitats del drap
    x.setTransform(dpr * u, 0, 0, dpr * u, 0, 0);
    const W = 330;
    const H = h / u;
    const R = rng(91);
    const j = (k) => (R() - 0.5) * k;
    const cami = (m) => {
      const B = H - 62 - m;
      const baix = [[W - 4 - m, B - 6], [W - 30, B + 5], [W - 52, B - 3], [W - 78, B + 16], [W - 104, B + 9], [W - 132, B + 30], [W - 150, B + 26], [W - 170, B + 58], [W - 184, B + 30], [W - 206, B + 24], [W - 226, B + 6], [W - 254, B + 14], [W - 276, B - 2], [W - 300, B + 6], [4 + m, B - 8]];
      x.beginPath();
      x.moveTo(5 + m, 2 + m);
      for (let i = 1; i <= 6; i++) x.lineTo(5 + m + ((W - 10 - 2 * m) * i) / 6, 2 + m + (m ? 0 : j(1.6)));
      for (let i = 1; i <= 7; i++) x.lineTo(W - 5 - m + (m ? 0 : j(3.4)), 2 + m + ((B - 8) * i) / 8);
      for (const [a, b] of baix) x.lineTo(a, b);
      for (let i = 7; i >= 1; i--) x.lineTo(5 + m + (m ? 0 : j(3.4)), 2 + m + ((B - 8) * i) / 8);
      x.closePath();
    };
    cami(0);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2a1a20');
    g.addColorStop(0.2, '#1d161b');
    g.addColorStop(1, '#141117');
    x.fillStyle = g;
    x.fill();
    x.save();
    x.clip();
    for (const [a, b, k] of [[46, 13, 0.05], [118, 20, 0.035], [205, 16, 0.045], [284, 12, 0.05]]) {
      const p = x.createLinearGradient(a - b, 0, a + b, 0);
      p.addColorStop(0, 'rgba(0,0,0,0)');
      p.addColorStop(0.4, `rgba(0,0,0,${k * 6})`);
      p.addColorStop(0.62, `rgba(255,214,190,${k})`);
      p.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = p;
      x.fillRect(a - b, 0, 2 * b, H);
    }
    x.restore();
    x.lineJoin = 'round';
    x.lineWidth = 4.2;
    x.strokeStyle = '#08070a';
    x.stroke();
    cami(6);
    x.lineWidth = 1.5;
    x.strokeStyle = '#7c2329';
    x.stroke();
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(pinta).observe(node);
  requestAnimationFrame(pinta);
}
