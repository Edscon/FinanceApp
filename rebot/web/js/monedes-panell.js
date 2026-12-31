// monedes-panell.js — les monedes a la pantalla: la capçalera de l'inici, com s'escriu un premi i «Objectes aconseguits».
// Les regles són a monedes.js, i el que se'n ven, a venda-panell.js.
import { el, button, frame, iconEl, show, close, hash } from './ui.js';
import { MONEDES, TORXA, clausComptades, falta } from './monedes.js';
import { COFRES, COFRE_IDS, iconaClau } from './cofres.js';
import { queObre } from './proeses.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import { perfil } from './compte-panell.js';
import * as A from './audio.js';

const ORDRE = ['granats', 'safirs', 'torxes', 'espelmes'];

// Un premi amb les seves icones: { granats, safirs, torxes, espelmes, cofre, cofres }, amb una d'aquestes coses o més
export function prizeEl(p, size = 18) {
  const box = el('span', 'premi');
  for (const k of ORDRE) {
    if (!p[k]) continue;
    const x = el('span', `de-${k}`);
    x.dataset.que = k;
    x.append(el('b', null, `+${num(p[k])}`), iconEl(MONEDES[k].icon, size));
    box.append(x);
  }
  for (const [id, n] of Object.entries(clausComptades(p))) {
    const x = el('span', 'de-clau');
    x.dataset.que = `clau:${id}`;
    x.append(el('b', null, `+${n}`), iconEl(iconaClau(id), size * 1.35));
    box.append(x);
  }
  return box;
}
// El mateix en paraules, per a qui escolta la pantalla: «3 torxes»
const diu = (n, k) => `${num(n)} ${tr(MONEDES[k].name).toLowerCase()}`;

// El que es té d'una moneda, per a les pantalles que tapen la capçalera i on se'n pot gastar
export function tincEl(save, k) {
  const b = el('div', `caixa tinc de-${k}`);
  frame(b, { fill: '#1c1b21', inner: '#4b4751', line: 1, brush: 4, k: 2, seed: hash(k) });
  b.append(iconEl(MONEDES[k].icon, 17), el('b', null, num(save[k])));
  b.setAttribute('role', 'img');
  b.setAttribute('aria-label', put(T('Tens {que}', { que: diu(save[k], k) })));
  return b;
}

// ---------- La capçalera ----------

// A l'esquerra, qui juga, amb el poder que té; en tocar-ho, onQui(). A la dreta, les torxes amb el que falta per a la pròxima; els granats i els safirs, l'un sota l'altre, amb el botó
// de més; i el menú. onMes(moneda) quan es toca una caixa. Retorna { node, refresca, rete, compta }
export function capsalera({ save, onQui, onMes, onMenu }) {
  const node = el('header', 'dalt');
  const qui = perfil(save, onQui);
  const caixa = (k, mida) => {
    const b = el('button', `caixa de-${k}`);
    b.type = 'button';
    b.dataset.moneda = k;
    frame(b, { fill: '#1c1b21', inner: false, line: 1, brush: 4, k: 2, seed: hash(k) });
    b.append(iconEl(MONEDES[k].icon, mida), el('b'));
    b.addEventListener('click', () => {
      A.play('tap');
      onMes(k);
    });
    return b;
  };
  const torxes = caixa('torxes', 22);
  const temps = el('small');
  torxes.append(temps);
  const pila = el('div', 'pila');
  const files = {};
  for (const k of ['granats', 'safirs']) {
    files[k] = caixa(k, 16);
    files[k].append(el('i', 'mes'));
    pila.append(files[k]);
  }
  const menu = el('button', 'pausa dalt menu');
  menu.type = 'button';
  menu.setAttribute('aria-label', tr('Ajustos'));
  menu.append(el('i'), el('i'), el('i'));
  menu.addEventListener('click', () => {
    A.play('tap');
    onMenu();
  });
  const dreta = el('div', 'dreta');
  dreta.append(torxes, pila, menu);
  node.append(qui.node, dreta);

  let retingut = null; // el que s'acaba de guanyar i encara no s'ha comptat a la vista
  const posa = (k, n) => {
    files[k].querySelector('b').textContent = num(n);
    files[k].setAttribute('aria-label', diu(n, k));
  };
  const laTorxa = () => {
    const ms = falta(save);
    const s = Math.ceil(ms / 1000);
    const n = Math.max(0, save.torxes.n - ((retingut && retingut.torxes) || 0));
    torxes.querySelector('b').textContent = `${n}/${TORXA.max}`;
    temps.textContent = ms ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
    torxes.classList.toggle('buida', n < 1);
    torxes.setAttribute('aria-label', `${diu(n, 'torxes')} / ${TORXA.max}`);
  };
  const refresca = () => {
    qui.refresca();
    for (const k in files) posa(k, Math.max(0, save[k] - ((retingut && retingut[k]) || 0)));
    laTorxa();
  };
  const tic = setInterval(() => (node.isConnected ? laTorxa() : clearInterval(tic)), 1000);
  return {
    node,
    refresca,
    // Ensenya el que hi havia abans d'aquest premi, fins que es crida `compta`
    rete(premi) {
      retingut = premi;
      refresca();
    },
    // I ara, comptant, el que hi ha
    compta() {
      const p = retingut || {};
      retingut = null;
      laTorxa();
      const K = Object.keys(files).filter((k) => p[k]);
      const t0 = performance.now() + 120;
      const run = (now) => {
        if (retingut || !node.isConnected) return;
        const k = ACC.calm ? 1 : Math.max(0, Math.min(1, (now - t0) / 800));
        for (const q of K) {
          posa(q, Math.round(save[q] - p[q] * (1 - k) * (1 - k)));
          files[q].classList.toggle('puja', k > 0 && k < 1);
        }
        if (k < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    },
  };
}

// ---------- Objectes aconseguits ----------

// Una caixa amb una cosa i quantes n'hi ha: el dibuix a dalt i la xifra a sota, sense tapar-se mai. Si n'hi ha una de sola, el dibuix i prou. mida: en unitats de
// pantalla; les petites (menys de PETITA) porten la xifra al costat. que: què és, per explicar-ho en tocar-la (vegeu que-es.js)
const PETITA = 44;
export function caixaPremi(icona, n, mida = 74, que = null) {
  const q = el('div', 'casella-premi');
  if (que) q.dataset.que = que;
  if (mida !== 74) q.style.setProperty('--m', mida);
  frame(q, { fill: '#141318', inner: '#7d756b', line: 2, shade: 0.12, light: 0.02, k: 2, seed: 11 + mida });
  if (n > 1) {
    const d = el('i', 'dibuix');
    d.append(icona);
    q.classList.add(mida < PETITA ? 'de-costat' : 'amb-n');
    q.append(d, el('b', n > 999 && mida < 60 ? 'llarg' : null, num(n)));
  } else q.append(icona);
  return q;
}

// Tot el que s'acaba d'aconseguir, sobre un fons gairebé negre: una caixa per cosa i un sol botó. premi: el de `dona` (monedes.js) i, a més,
// obre: [proeses] que han obert un artefacte o una ulti. nota: una frase, si cal dir d'on surt. peces: caselles ja fetes
// (vegeu `casella` a equip-panell.js). Retorna fals si no hi havia res per ensenyar
export function aconseguits(premi, { nota = null, onClose = null, titol = 'Objectes aconseguits', peces = [] } = {}) {
  const coses = [];
  for (const p of peces) {
    const x = el('div', 'cosa');
    x.append(p);
    x.style.setProperty('--i', coses.length);
    coses.push(x);
  }
  const cosa = (cls, que, icona, n, nom, mostra = false) => {
    const x = el('div', `cosa ${cls}`);
    x.append(caixaPremi(icona, n, 74, que));
    if (mostra) x.append(el('span', null, nom));
    else x.setAttribute('aria-label', put(`${n ? `${num(n)} ` : ''}${tr(nom)}`));
    x.style.setProperty('--i', coses.length);
    coses.push(x);
  };
  for (const k of ORDRE) if (premi[k]) cosa(`de-${k}`, k, iconEl(MONEDES[k].icon, 46), premi[k], MONEDES[k].name);
  const C = clausComptades(premi);
  for (const id of COFRE_IDS) if (C[id]) cosa('de-clau', `clau:${id}`, iconEl(iconaClau(id), 52), C[id], COFRES[id].clau, true);
  for (const p of premi.obre || []) cosa('nova', `artefacte:${p.obre}`, iconEl(queObre(p).icon, 52), 0, queObre(p).name, true);
  if (!coses.length) return false;
  const body = el('div', 'cos aconseguits');
  const grid = el('div', `coses${coses.length > 6 ? ' moltes' : ''}`);
  grid.append(...coses);
  const fi = () => {
    if (!body.isConnected) return;
    close();
    if (onClose) onClose();
  };
  body.append(iconEl('bossa', 34), el('h2', 'titol', titol), el('i', 'rombet'));
  if (nota) body.append(el('p', 'sub', nota));
  body.append(grid, button('Confirma', fi));
  show(body, 'aconseguit').back = fi;
  A.play(peces.length || (premi.obre && premi.obre.length) ? 'fusio' : 'buy');
  return true;
}
