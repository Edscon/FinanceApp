// monedes-panell.js — les monedes a la pantalla: la capçalera de l'inici, el plafó que diu per a què és cada una, com s'escriu un premi
// i «Objectes aconseguits». Les regles són a monedes.js.
import { el, button, frame, iconEl, spriteEl, show, close, hash, hubRefresh, shake, RAR_LINE } from './ui.js';
import { MONEDES, MONEDA_IDS, TORXA, CANVIS, refes, falta, quant, potCanviar, canvia } from './monedes.js';
import { COFRES, COFRE_IDS } from './cofres.js';
import { queObre } from './proeses.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const ORDRE = ['granats', 'safirs', 'torxes', 'claus'];

// Un premi amb les seves icones: { granats, safirs, torxes, claus, cofre }, amb una d'aquestes coses o més
export function prizeEl(p, size = 18) {
  const box = el('span', 'premi');
  for (const k of ORDRE) {
    if (!p[k]) continue;
    const x = el('span', `de-${k}`);
    x.append(el('b', null, `+${num(p[k])}`), iconEl(MONEDES[k].icon, size));
    box.append(x);
  }
  if (p.cofre) {
    const x = el('span', 'de-cofre');
    x.append(spriteEl(COFRES[p.cofre].art, size * 1.7));
    box.append(x);
  }
  return box;
}
// El mateix en paraules, per a qui escolta la pantalla: «3 torxes»
const diu = (n, k) => `${num(n)} ${tr(MONEDES[k].name).toLowerCase()}`;

// ---------- La capçalera ----------

// A l'esquerra, el nom del joc. A la dreta, les torxes amb el que falta per a la pròxima; els granats i els safirs, l'un sota l'altre, amb el botó
// de més; i el menú. onMes(moneda) quan es toca una caixa. Retorna { node, refresca, rete, compta }
export function capsalera({ save, onMes, onMenu }) {
  const node = el('header', 'dalt');
  const nom = el('img', 'marca');
  nom.src = 'assets/art/titol.webp';
  nom.alt = 'Rebot';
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
  const torxes = caixa('torxes', 24);
  const temps = el('small');
  torxes.append(temps);
  const pila = el('div', 'pila');
  const files = {};
  for (const k of ['granats', 'safirs']) {
    files[k] = caixa(k, 19);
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
  node.append(nom, dreta);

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

// ---------- Per a què és cada una ----------

export function monedes(c) {
  const { save } = c.o;
  refes(save);
  const cap = el('div', 'cap');
  cap.append(el('h2', 'titol', 'Monedes'), el('p', 'sub', save.torxes.n < 1 ? 'Sense torxes no es pot entrar als mapes. Se’n refan soles.' : 'Quatre, i cada una per a una cosa.'));
  const list = el('div', 'rotlle de-monedes');
  for (const k of MONEDA_IDS) {
    const d = MONEDES[k];
    const card = el('div', `carta moneda de-${k}`);
    card.dataset.id = k;
    frame(card, { fill: '#201f26', inner: RAR_LINE[0], seed: hash(k) });
    const ic = el('div', 'ic');
    ic.append(iconEl(d.icon, 54));
    const tx = el('div', 'tx');
    const nom = el('div', 'nom', d.name);
    nom.append(el('b', null, num(quant(save, k))));
    tx.append(nom, el('div', 'desc', T(d.desc, { n: TORXA.cada / 60000 })));
    card.append(ic, tx);
    if (CANVIS[k]) card.append(canviEl(c, k));
    list.append(card);
  }
  c.mid.append(cap, list);
  return list;
}

// El botó que canvia safirs per una altra moneda: el que en surt i, a sota, el que costa
function canviEl(c, k) {
  const { save } = c.o;
  const { dona, val } = CANVIS[k];
  const b = button('', () => {
    const p = canvia(save, k);
    if (!p) return shake(b);
    c.o.onChange('canvi', k);
    hubRefresh(k);
    aconseguits(p);
  }, `petit canvi-moneda${potCanviar(save, k) ? '' : ' car'}`);
  const surt = el('span', `surt de-${k}`);
  surt.append(el('b', null, `+${dona}`), iconEl(MONEDES[k].icon, 17));
  const preu = el('span', 'val de-safirs');
  preu.append(iconEl('safir', 14), el('b', null, num(val)));
  b.querySelector('span').remove(); // el text, que aquí no en porta
  b.append(surt, preu);
  b.setAttribute('aria-label', put(`${diu(dona, k)}: ${diu(val, 'safirs')}`));
  return b;
}

// ---------- Objectes aconseguits ----------

// Una caixa amb una cosa i quantes n'hi ha. mida: en unitats de pantalla
export function caixaPremi(icona, n, mida = 74) {
  const q = el('div', 'casella-premi');
  if (mida !== 74) q.style.setProperty('--m', mida);
  frame(q, { fill: '#141318', inner: '#7d756b', line: 2, shade: 0.12, light: 0.02, k: 2, seed: 11 + mida });
  q.append(icona);
  if (n) q.append(el('b', null, num(n)));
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
  const cosa = (cls, icona, n, nom, mostra = false) => {
    const x = el('div', `cosa ${cls}`);
    x.append(caixaPremi(icona, n));
    if (mostra) x.append(el('span', null, nom));
    else x.setAttribute('aria-label', put(`${n ? `${num(n)} ` : ''}${tr(nom)}`));
    x.style.setProperty('--i', coses.length);
    coses.push(x);
  };
  for (const k of ORDRE) if (premi[k]) cosa(`de-${k}`, iconEl(MONEDES[k].icon, 46), premi[k], MONEDES[k].name);
  const C = {};
  for (const id of [...(premi.cofre ? [premi.cofre] : []), ...(premi.cofres || [])]) C[id] = (C[id] || 0) + 1;
  for (const id of COFRE_IDS) if (C[id]) cosa('de-cofre', spriteEl(COFRES[id].art, 58), C[id], COFRES[id].name);
  for (const p of premi.obre || []) cosa('nova', iconEl(queObre(p).icon, 52), 0, queObre(p).name, true);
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
