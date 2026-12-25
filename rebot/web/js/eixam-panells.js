// eixam-panells.js — L'Eixam: els panells. Triar un artefacte en pujar de nivell, fondre'n dos a la llum d'un fanal i mirar
// el que portes. Els marcs, els botons i les targetes són els de tot el joc (ui.js).
import { el, frame, iconEl, spriteEl, button, show, close, hash } from './ui.js';
import * as A from './audio.js';
import { T, tr, put } from './i18n.js';
import { ARTEFACTES, RECEPTES, PARELLA, JUNTS, EXTRES, PROESES, MERCAT } from './eixam-dades.js';
import * as PROESA from './proeses.js';
import { MAX_LVL, SLOTS, isMax, nameOf } from './eixam.js';

const ROMA = ['', 'I', 'II', 'III'];
const LINIA = { nou: '#4a4750', puja: '#2f8fa0', fos: '#c9613a' };
const MARC = ['ferro', 'ferro', 'esmalt', 'or']; // segons el nivell; una fusió va amb la trena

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
  frame(c, { fill: '#201f26', inner: especial || nou ? LINIA.nou : LINIA.puja, marc: MARC[especial ? 1 : o.lvl], seed: hash(o.id) });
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

// El mercader: tres coses per comprar i, a sota, el que portes, per si te'n vols vendre un i fer lloc.
// s: la nit. X: les regles (vegeu eixam.js): pega, compra, valor i ven
export function mercader({ s, X, onSurt }) {
  const body = el('div', 'cos eixam-tria eixam-mercat');
  const cap = el('div', 'cap-mercat');
  const bossa = el('p', 'sub bossa');
  const tx = el('div');
  tx.append(el('h2', 'titol', 'Mercader'), bossa);
  cap.append(spriteEl('mercader', 78), tx);
  const taula = el('div', 'taula-mercat');
  const teus = el('div', 'motxilla-eix venda');
  const peu = el('div', 'peu-mercat');
  let sel = null;
  const armed = performance.now() + 260;
  const pots = () => performance.now() >= armed;
  const no = (c) => {
    A.play('deny');
    c.classList.remove('no');
    void c.offsetWidth;
    c.classList.add('no');
  };
  const pinta = () => {
    bossa.textContent = '';
    bossa.append(tr('Tens '), el('b', null, String(s.gold)), iconEl('coin', 17));
    taula.textContent = '';
    s.mercat.ara.gen.forEach((o, i) => {
      const q = MERCAT.coses[o.k];
      const per = X.pega(s, o);
      const c = q ? cosa(q) : targeta(s.slots, { id: o.id, lvl: o.lvl }, i);
      if (o.k === 'nou') {
        // Qui no el porta no sap què fa: se'n diu tot, i el que guanya de venir ja pujat
        const a = ARTEFACTES[o.id];
        const mes = tr(a.up[o.lvl - 2]);
        c.querySelector('.rar').textContent = tr(a.tal ? 'Talismà nou' : 'Artefacte nou');
        c.querySelector('.desc').textContent = `${tr(a.desc)} ${T('Ja ve a nivell {n}: {x}', { n: ROMA[o.lvl], x: mes[0].toLowerCase() + mes.slice(1) })}`;
      }
      const tag = el('div', 'preu');
      if (o.venut) tag.append(el('span', null, 'Venut'));
      else tag.append(el('b', null, String(o.preu)), iconEl('coin', 17));
      c.append(tag);
      c.style.setProperty('--i', i);
      c.dataset.k = o.k;
      c.classList.toggle('venut', !!o.venut);
      c.classList.toggle('car', !o.venut && !!per);
      if (MOTIU[per]) c.querySelector('.tx').append(el('div', 'motiu', MOTIU[per]));
      c.addEventListener('click', () => {
        if (!pots() || o.venut) return;
        if (!X.compra(s, o)) return no(c);
        A.play('buy');
        sel = null;
        pinta();
      });
      taula.append(c);
    });
    teus.textContent = '';
    s.slots.forEach((a) => {
      const n = X.valor(s, a);
      const b = el('button', `lloc${a.own || a.ids.length > 1 ? ' fos' : ''}${sel === a ? ' triat' : ''}${n ? '' : ' fix'}`);
      b.type = 'button';
      b.disabled = !n;
      b.dataset.id = a.ids[0];
      for (const id of a.ids) b.append(iconEl(id, a.ids.length > 1 ? 20 : 27));
      if (!a.own && a.ids.length === 1) b.append(punts(a.lvl));
      b.addEventListener('click', () => {
        A.play('tab');
        sel = sel === a ? null : a;
        pinta();
      });
      teus.append(b);
    });
    peu.textContent = '';
    if (sel) {
      const n = X.valor(s, sel);
      const b = button(T('Ven {x}', { x: tr(ARTEFACTES[sel.ids[0]].name) }), () => {
        if (!pots() || !X.ven(s, sel)) return;
        A.play('coin');
        sel = null;
        pinta();
      }, 'fluix canvi ven');
      const p = el('span', 'preu');
      p.append(el('b', null, `+${n}`), iconEl('coin', 17));
      b.append(p);
      peu.append(b);
    } else peu.append(el('span', null, 'Toca’n un per vendre’l i fer lloc'));
  };
  const surt = () => {
    escolta(null);
    close(true);
    onSurt();
  };
  pinta();
  body.append(cap, taula, teus, peu, button('Segueix', surt));
  show(body, 'rapid mercat').back = surt;
  escolta((e) => {
    const i = ['1', '2', '3'].indexOf(e.key);
    if (i >= 0 && taula.children[i]) taula.children[i].click();
    else if (e.key === 'Enter' || e.key === 'Escape') surt();
  });
}
const MOTIU = { lloc: 'No et queda lloc: ven-ne un.', vida: 'Ja tens tota la vida.', perdut: 'Ja no el portes.' };
// Una cosa del mercader que no és cap artefacte
function cosa(q) {
  const c = el('button', 'carta eix');
  c.type = 'button';
  frame(c, { fill: '#201f26', inner: LINIA.nou, marc: 'ferro', seed: hash(q.name) });
  const ic = el('div', 'ic');
  ic.append(iconEl(q.icon, 46));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', q.name), el('div', 'desc', q.desc));
  c.append(ic, tx);
  return c;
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
  frame(card, { fill: '#241d1c', inner: LINIA.fos, marc: 'trena', seed: 61 });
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

// El receptari: les fusions pròpies. Les que falten per descobrir ensenyen de què es fan, però no què en surt. Tocar-ne una la
// marca: els seus dos artefactes surten més sovint (vegeu `possibles` a eixam.js). A sota, els artefactes que encara són tancats.
export function receptari({ save, onMarca, onClose }) {
  const body = el('div', 'cos llista receptari');
  const list = el('div', 'rotlle');
  const pinta = () => {
    list.textContent = '';
    for (const id in RECEPTES) {
      const r = RECEPTES[id];
      const vista = save.receptes[id] || 0;
      const pot = PROESA.possible(save, id);
      const on = save.crida === id;
      const c = el(pot ? 'button' : 'div', `carta eix recepta${vista ? '' : ' oculta'}${on ? ' marcada' : ''}${pot ? '' : ' tancada'}`);
      if (pot) {
        c.type = 'button';
        c.setAttribute('aria-pressed', String(on));
      }
      c.dataset.id = id;
      frame(c, { fill: on ? '#2a2418' : '#201f26', inner: on ? '#c9963a' : vista ? LINIA.fos : LINIA.nou, marc: vista ? 'trena' : on ? 'or' : null, seed: hash(id) });
      const ic = el('div', 'ic');
      ic.append(iconEl(id, 48));
      const tx = el('div', 'tx');
      tx.append(el('div', 'nom', vista ? r.name : 'Per descobrir'));
      if (vista) tx.append(el('div', 'desc', r.desc));
      const de = el('div', 'conj parts');
      r.from.forEach((art, i) => {
        if (i) de.append(el('i', null, '+'));
        const tancat = !PROESA.obert(save, art);
        const p = el('span', tancat ? 'tancat' : '');
        p.append(iconEl(tancat ? 'lock' : art, 20), el('span', null, ARTEFACTES[art].name));
        de.append(p);
      });
      tx.append(de);
      if (on) tx.append(el('div', 'rar', 'Marcada: surt més sovint'));
      c.append(ic, tx);
      if (pot) c.addEventListener('click', () => {
        PROESA.marca(save, id);
        A.play('tab');
        onMarca();
        pinta();
      });
      list.append(c);
    }
    const falten = PROESA.TANCATS.filter((art) => !PROESA.obert(save, art));
    if (falten.length) list.append(el('h3', 'seccio', 'Artefactes per obrir'));
    for (const art of falten) {
      const a = ARTEFACTES[art];
      const p = PROESES[PROESA.quiObre(art)];
      const c = el('div', 'carta eix recepta oculta per-obrir');
      c.dataset.id = art;
      frame(c, { fill: '#1b1a20', inner: LINIA.nou, seed: hash(art) });
      const ic = el('div', 'ic');
      ic.append(iconEl(art, 44));
      const tx = el('div', 'tx');
      tx.append(el('div', 'nom', a.name), el('div', 'desc', a.desc), el('div', 'conj com', T(p.desc, { n: p.n, cops: p.cops })));
      c.append(ic, tx);
      list.append(c);
    }
  };
  pinta();
  body.append(el('h2', 'titol', 'Receptari'), el('p', 'sub', T('{n} de {total} descobertes. Toca’n una per marcar-la: els seus dos artefactes sortiran més sovint.', { n: PROESA.descobertes(save), total: Object.keys(RECEPTES).length })), list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc ple').back = tanca;
}

// El que portes, un per un (des de la pausa)
export function llista({ slots, onClose }) {
  const body = el('div', 'cos eixam-llista');
  body.append(el('h2', 'titol', 'Artefactes'));
  const list = el('div', 'rotlle llista');
  for (const a of slots) {
    for (const id of a.ids) {
      const c = el('div', 'carta eix');
      frame(c, { fill: '#201f26', inner: a.own || a.ids.length > 1 ? LINIA.fos : LINIA.nou, marc: a.own || a.ids.length > 1 ? 'trena' : MARC[a.lvl], seed: hash(id) });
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
