// eixam-panells.js — L'Eixam: els panells. Triar un artefacte en pujar de nivell, fondre'n dos a la llum d'un fanal i mirar
// el que portes. Els marcs, els botons i les targetes són els de tot el joc (ui.js).
import { el, frame, iconEl, button, show, close, hash } from './ui.js';
import * as A from './audio.js';
import { T, tr, put } from './i18n.js';
import { ARTEFACTES, RECEPTES, PARELLA, JUNTS, EXTRES } from './eixam-dades.js';
import { MAX_LVL, SLOTS, isMax, nameOf } from './eixam.js';

const ROMA = ['', 'I', 'II', 'III'];
const LINIA = { nou: '#4a4750', puja: '#2f8fa0', fos: '#c9613a' };

export const punts = (lvl) => {
  const p = el('div', 'punts-nivell');
  for (let i = 1; i <= MAX_LVL; i++) p.append(el('i', i <= lvl ? 'ple' : ''));
  return p;
};

// Què diu un artefacte a cada nivell
export const descDe = (id, lvl) => {
  const a = ARTEFACTES[id];
  return !a ? RECEPTES[id].desc : lvl > 1 ? a.up[lvl - 2] : a.desc;
};

// La línia de sota: amb qui té fusió pròpia, si ja el portes
function parella(slots, id) {
  const p = PARELLA[id];
  if (!p) return null;
  const mate = slots.find((a) => !a.own && a.ids.length === 1 && a.ids[0] === p.amb);
  const line = el('div', `conj parella${mate ? ' on' : ''}`);
  line.append(iconEl(p.amb, 17), el('span', null, mate ? T('Amb {x}, els dos a nivell III: {y}', { x: tr(ARTEFACTES[p.amb].name), y: tr(RECEPTES[p.dona].name) }) : T('Es fon amb {x}', { x: tr(ARTEFACTES[p.amb].name) })));
  return line;
}

function targeta(slots, o, i) {
  const especial = EXTRES[o.id];
  const a = ARTEFACTES[o.id];
  const nou = o.lvl === 1;
  const c = el('button', `carta eix${especial ? ' extra' : nou ? '' : ' r2'}`);
  c.type = 'button';
  c.dataset.id = o.id;
  c.style.setProperty('--i', i);
  frame(c, { fill: '#201f26', inner: especial || nou ? LINIA.nou : LINIA.puja, seed: hash(o.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(especial ? especial.icon : o.id, 50));
  const tx = el('div', 'tx');
  if (especial) tx.append(el('div', 'nom', especial.name), el('div', 'desc', especial.desc));
  else {
    tx.append(el('div', 'nom', a.name), el('div', 'rar', nou ? (a.tal ? 'Talismà nou' : 'Artefacte nou') : T('Puja a nivell {n}', { n: ROMA[o.lvl] })), el('div', 'desc', descDe(o.id, o.lvl)));
    const p = parella(slots, o.id);
    if (p) tx.append(p);
    c.append(punts(o.lvl));
  }
  c.append(ic, tx);
  return c;
}

// La filera del que ja portes, sota les targetes
function filera(slots) {
  const row = el('div', 'motxilla-eix');
  for (let i = 0; i < SLOTS; i++) {
    const a = slots[i];
    const b = el('div', `lloc${a ? '' : ' buit'}${a && (a.own || a.ids.length > 1) ? ' fos' : ''}`);
    if (a) {
      for (const id of a.ids) b.append(iconEl(id, a.ids.length > 1 ? 20 : 27));
      if (!a.own && a.ids.length === 1) b.append(punts(a.lvl));
    }
    row.append(b);
  }
  return row;
}

let tecles = null;
function escolta(fn) {
  if (tecles) window.removeEventListener('keydown', tecles);
  tecles = fn;
  if (fn) window.addEventListener('keydown', fn);
}

// Pujada de nivell: tria una targeta, o paga per canviar-les. `queden`: quantes tries més vindran darrere
export function tria({ slots, level, ofertes, queden, onPick, or = 0, preu = 0, onCanvi = null, rapid = false }) {
  const body = el('div', 'cos eixam-tria');
  body.append(el('h2', 'titol', T('Nivell {n}', { n: level })), el('p', 'sub', queden > 1 ? T('Tria’n un. Te’n queden {n} més.', { n: queden }) : queden ? 'Tria’n un. Te’n queda un altre.' : 'Tria’n un.'));
  let done = false;
  const armed = performance.now() + 260; // evita triar sense voler si el dit ja era a la pantalla
  const pick = (o, c) => {
    if (done || performance.now() < armed) return;
    done = true;
    escolta(null);
    A.play('tap');
    c.classList.add('triada');
    body.classList.add('fet');
    setTimeout(() => {
      close(true);
      onPick(o);
    }, 170);
  };
  const L = ofertes.map((o, i) => {
    const c = targeta(slots, o, i);
    c.addEventListener('click', () => pick(o, c));
    body.append(c);
    return c;
  });
  body.append(filera(slots));
  if (onCanvi) {
    const b = button('Canvia-les', () => {
      if (done || or < preu) return;
      done = true;
      escolta(null);
      A.play('coin');
      close(true);
      onCanvi();
    }, `fluix canvi${or < preu ? ' no-pot' : ''}`);
    const p = el('span', 'preu');
    p.append(iconEl('coin', 17), el('b', null, String(preu)));
    b.append(p);
    const peu = el('div', 'peu-tria');
    peu.append(b, el('span', null, T('En tens {n}', { n: or })));
    body.append(peu);
  }
  show(body, `rapid${rapid ? ' altres' : ''}`);
  escolta((e) => {
    const i = ['1', '2', '3', '4'].indexOf(e.key);
    if (i >= 0 && L[i]) pick(ofertes[i], L[i]);
  });
}

// Un fanal encès: es poden fondre dos artefactes a nivell III. Primer es proposa la millor parella; se'n pot triar una altra.
export function fornal({ slots, premi, parelles, onFuse, onSkip }) {
  const body = el('div', 'cos eixam-fornal');
  body.append(el('h2', 'titol', 'Fanal encès'));
  if (premi) {
    const p = el('p', 'sub premi-fanal');
    for (const id of premi.icones) p.append(iconEl(id, 22));
    p.append(el('span', null, premi.text));
    body.append(p);
  }
  body.append(el('p', 'sub', 'Amb la seva llum pots fondre dos artefactes de nivell III.'));
  let sel = [parelles[0].i, parelles[0].j];
  let done = false;
  const armed = performance.now() + 350;
  const row = el('div', 'gresol');
  const card = el('div', 'carta eix resultat');
  frame(card, { fill: '#241d1c', inner: LINIA.fos, seed: 61 });
  const cos = el('div', 'dins');
  card.append(cos);
  const go = button('Fon-los', () => {
    const f = actual();
    if (done || !f || performance.now() < armed) return;
    done = true;
    escolta(null);
    close(true);
    onFuse(f);
  }, 'baixa');
  const actual = () => parelles.find((f) => sel.includes(f.i) && sel.includes(f.j));
  const pinta = () => {
    row.textContent = '';
    slots.forEach((a, i) => {
      const pot = isMax(a) && !a.own && a.ids.length === 1;
      const b = el('button', `lloc${pot ? ' pot' : ''}${sel.includes(i) ? ' triat' : ''}${a.own || a.ids.length > 1 ? ' fos' : ''}`);
      b.type = 'button';
      b.disabled = !pot;
      for (const id of a.ids) b.append(iconEl(id, a.ids.length > 1 ? 24 : 34));
      if (!a.own && a.ids.length === 1) b.append(punts(a.lvl));
      b.addEventListener('click', () => {
        A.play('tab');
        if (sel.includes(i)) sel = sel.filter((x) => x !== i);
        else sel = [...sel.slice(-1), i];
        pinta();
      });
      row.append(b);
    });
    cos.textContent = '';
    const f = actual();
    go.classList.toggle('no-pot', !f);
    if (!f) {
      cos.append(el('div', 'tx', 'Tria’n dos.'));
      return;
    }
    const ic = el('div', 'ic');
    if (f.own) ic.append(iconEl(f.own, 60));
    else ic.append(iconEl(f.ids[0], 36), iconEl(f.ids[1], 36));
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', f.own ? RECEPTES[f.own].name : put(nameOf({ ids: f.ids }).map(tr).join(' + '))), el('div', 'rar', f.own ? 'Fusió pròpia' : 'Fusió lliure'));
    tx.append(el('div', 'desc', f.own ? RECEPTES[f.own].desc : T('Fa el que feien tots dos, un {n} % més fort, i et deixa un lloc lliure.', { n: Math.round((JUNTS - 1) * 100) })));
    cos.append(ic, tx);
  };
  pinta();
  body.append(row, card, go, button('Ara no', () => {
    if (done || performance.now() < armed) return;
    done = true;
    escolta(null);
    close(true);
    onSkip();
  }, 'fluix'));
  show(body, 'rapid');
  escolta((e) => {
    if (e.key === 'Enter') go.click();
  });
}

// El que portes, un per un (des de la pausa)
export function llista({ slots, onClose }) {
  const body = el('div', 'cos eixam-llista');
  body.append(el('h2', 'titol', 'Artefactes'));
  const list = el('div', 'rotlle llista');
  for (const a of slots) {
    for (const id of a.ids) {
      const c = el('div', 'carta eix');
      frame(c, { fill: '#201f26', inner: a.own || a.ids.length > 1 ? LINIA.fos : LINIA.nou, seed: hash(id) });
      const ic = el('div', 'ic');
      ic.append(iconEl(id, 42));
      const tx = el('div', 'tx');
      const d = ARTEFACTES[id] || RECEPTES[id];
      tx.append(el('div', 'nom', d.name), el('div', 'rar', a.own ? 'Fusió pròpia' : a.ids.length > 1 ? 'Fusió lliure' : T('Nivell {n}', { n: ROMA[a.lvl] })));
      tx.append(el('div', 'desc', d.desc));
      if (!a.own && a.ids.length === 1 && a.lvl > 1) tx.append(el('div', 'conj', descDe(id, a.lvl)));
      const p = !a.own && a.ids.length === 1 && parella(slots, id);
      if (p) tx.append(p);
      c.append(ic, tx);
      list.append(c);
    }
  }
  body.append(list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc').back = tanca;
}
