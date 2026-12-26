// eixam-panells.js — L'Eixam: els panells. Triar un artefacte en pujar de nivell, fondre'n dos a la llum d'un fanal i mirar
// el que portes. Els marcs, els botons i les targetes són els de tot el joc (ui.js).
import { el, frame, iconEl, spriteEl, button, show, close, hash } from './ui.js';
import * as A from './audio.js';
import { T, tr, put, num } from './i18n.js';
import { ARTEFACTES, RECEPTES, PARELLA, JUNTS, EXTRES, PROESES, MERCAT, MENES, REACCIONS, VIATGE, reaccioDe } from './eixam-dades.js';
import { TROBALLES, TROB_IDS, RARESES, iconaDe, raresaDe, xifra } from './eixam-troballes.js';
import { menesDe } from './eixam-reaccions.js';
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

// Esmolar: el mal de més que fa, en tant per cent, el que ja era a dalt de tot. n: quants cops s'ha esmolat
export const tall = (n) => num(Math.round(VIATGE.esmola * 100 * n));
export const esmolat = (n) => (n > 1 ? T('Esmolat {n} cops', { n }) : tr('Esmolat'));
const fos = (a) => a.own || a.ids.length > 1;

// La mena d'un atac: la icona i, si es vol, el nom, del seu color
function menaEl(m, text = MENES[m].name, mida = 16) {
  const e = el('span', 'mena');
  e.dataset.mena = m;
  e.style.setProperty('--c', MENES[m].color);
  if (mida) e.append(iconEl(MENES[m].icon, mida));
  if (text) e.append(el('b', null, text));
  return e;
}
const menesEl = (ids) => menesDe(ids).map((m) => menaEl(m));

// El nom d'una reacció, dels colors de les dues menes que la fan
function reaccioEl(id, tag = 'b') {
  const e = el(tag, 'reaccio', REACCIONS[id].name);
  const [a, b] = REACCIONS[id].de;
  e.style.setProperty('--a', MENES[a].color);
  e.style.setProperty('--b', MENES[b].color);
  return e;
}

// Quines reaccions noves obriria un artefacte que encara no portes. De les que no s'han vist mai no se'n diu el nom.
function obriria(slots, id, save) {
  const meves = new Set(slots.flatMap((a) => menesDe(a.ids)));
  const L = menesDe([id]).filter((m) => !meves.has(m)).flatMap((m) => [...meves].map((k) => [k, reaccioDe(m, k)]));
  if (!L.length) return null;
  const line = el('div', 'conj reaccions');
  line.append(el('span', null, L.length > 1 ? 'Reaccions noves:' : 'Reacció nova:'));
  for (const [k, r] of L) {
    const vista = !save || save.reaccions[r];
    const c = menaEl(k, vista ? null : '?');
    if (vista) c.append(reaccioEl(r));
    else c.classList.add('per-veure');
    line.append(c);
  }
  return line;
}

// La línia de sota: amb qui té fusió pròpia, si ja el portes
function parella(slots, id) {
  const p = PARELLA[id];
  if (!p) return null;
  const mate = slots.find((a) => !a.own && a.ids.length === 1 && a.ids[0] === p.amb);
  const line = el('div', `conj parella${mate ? ' on' : ''}`);
  line.append(iconEl(p.amb, 17), el('span', null, mate ? T('Amb {x}, els dos a nivell III: {y}', { x: tr(ARTEFACTES[p.amb].name), y: tr(RECEPTES[p.dona].name) }) : T('Es fon amb {x}', { x: tr(ARTEFACTES[p.amb].name) })));
  return line;
}

function targeta(slots, o, i, save) {
  const especial = EXTRES[o.id];
  const a = ARTEFACTES[o.id] || RECEPTES[o.id]; // una fusió no puja de nivell, però es pot esmolar
  const nou = o.lvl === 1;
  const duu = o.mes && slots.find((x) => x.ids[0] === o.id);
  const c = el('button', `carta eix${especial ? ' extra' : nou ? '' : ' r2'}`);
  c.type = 'button';
  c.dataset.id = o.id;
  c.style.setProperty('--i', i);
  frame(c, { fill: '#201f26', inner: especial || nou ? LINIA.nou : o.mes ? LINIA.fos : LINIA.puja, marc: duu && fos(duu) ? 'trena' : MARC[especial ? 1 : o.lvl], seed: hash(o.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(especial ? especial.icon : o.id, 50));
  const tx = el('div', 'tx');
  if (especial) tx.append(el('div', 'nom', especial.name), el('div', 'desc', especial.desc));
  else {
    const rar = el('div', 'rar');
    rar.append(el('span', 'que', nou ? (a.tal ? 'Talismà nou' : 'Artefacte nou') : o.mes ? 'Esmola’l' : T('Puja a nivell {n}', { n: ROMA[o.lvl] })), ...menesEl([o.id]));
    const diu = !o.mes ? descDe(o.id, o.lvl) : o.mes > 1 ? T('Fa un {x} % més de mal. Fins ara, un {y} %.', { x: tall(o.mes), y: tall(o.mes - 1) }) : T('Fa un {x} % més de mal.', { x: tall(1) });
    tx.append(el('div', 'nom', a.name), rar, el('div', 'desc', diu));
    const r = nou && obriria(slots, o.id, save);
    if (r) tx.append(r);
    const p = parella(slots, o.id);
    if (p) tx.append(p);
    c.append(punts(o.lvl));
  }
  c.append(ic, tx);
  return c;
}

// L'anell d'un lloc de la motxilla és del color de la mena del que hi ha
function anell(b, a) {
  if (a.mes) b.append(el('b', 'mes', `+${a.mes}`)); // els cops que s'ha esmolat
  const [m, n] = menesDe(a.ids);
  if (!m) return;
  b.classList.add('te-mena');
  b.style.setProperty('--c', MENES[m].color);
  b.style.setProperty('--d', MENES[n || m].color);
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
      anell(b, a);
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
export function tria({ slots, level, ofertes, queden, onPick, or = 0, preu = 0, onCanvi = null, rapid = false, save = null }) {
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
    const c = targeta(slots, o, i, save);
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
export function mercader({ s, X, onSurt, save = null }) {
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
      const c = q ? cosa(q) : targeta(s.slots, { id: o.id, lvl: o.lvl }, i, save);
      if (o.k === 'nou') {
        // Qui no el porta no sap què fa: se'n diu tot, i el que guanya de venir ja pujat
        const a = ARTEFACTES[o.id];
        const mes = tr(a.up[o.lvl - 2]);
        c.querySelector('.rar .que').textContent = tr(a.tal ? 'Talismà nou' : 'Artefacte nou');
        const r = obriria(s.slots, o.id, save);
        if (r) c.querySelector('.desc').after(r);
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
      anell(b, a);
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
    const rar = el('div', 'rar');
    rar.append(el('span', 'que', f.own ? 'Fusió pròpia' : 'Fusió lliure'), ...menesEl(f.own ? [f.own] : f.ids));
    tx.append(el('div', 'nom', f.own ? RECEPTES[f.own].name : put(nameOf({ ids: f.ids }).map(tr).join(' + '))), rar);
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

// El receptari té tres apartats. Les fusions pròpies: les que falten per descobrir ensenyen de què es fan, però no què en surt; tocar-ne
// una la marca, i els seus dos artefactes surten més sovint (vegeu `possibles` a eixam.js); a sota, els artefactes que encara són
// tancats. Les reaccions: totes les parelles de menes; tocar una mena n'ensenya les seves i quins artefactes en fan. I les troballes, per raresa.
let apartat = 'fusions';
export function receptari({ save, onMarca, onClose, obre = null }) {
  const body = el('div', 'cos llista receptari');
  const list = el('div', 'rotlle');
  const sub = el('p', 'sub');
  const subs = el('div', 'subpestanyes');
  if (obre) apartat = obre;
  let mena = null; // la que es mira, a les reaccions
  const fusions = () => {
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
      if (vista) {
        const rar = el('div', 'rar');
        rar.append(...menesEl([id]));
        tx.append(rar, el('div', 'desc', r.desc));
      }
      const de = el('div', 'conj parts');
      r.from.forEach((art, i) => {
        if (i) de.append(el('i', null, '+'));
        const tancat = !PROESA.obert(save, art);
        const p = el('span', tancat ? 'tancat' : '');
        p.append(iconEl(tancat ? 'lock' : art, 20), el('span', null, ARTEFACTES[art].name));
        de.append(p);
      });
      tx.append(de);
      if (on) tx.append(el('div', 'conj crida', 'Marcada: surt més sovint'));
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
      const rar = el('div', 'rar');
      rar.append(...menesEl([art]));
      tx.append(el('div', 'nom', a.name));
      if (rar.children.length) tx.append(rar);
      tx.append(el('div', 'desc', a.desc), el('div', 'conj com', T(p.desc, { n: p.n, cops: p.cops })));
      c.append(ic, tx);
      list.append(c);
    }
  };
  const reaccions = () => {
    // Les set menes: tocar-ne una deixa només les seves
    const row = el('div', 'menes');
    for (const m in MENES) {
      const b = menaEl(m, MENES[m].name, 30);
      const c = el('button', `tria-mena${mena === m ? ' actiu' : ''}`);
      c.type = 'button';
      c.dataset.mena = m;
      c.style.setProperty('--c', MENES[m].color);
      c.setAttribute('aria-pressed', String(mena === m));
      c.append(b);
      c.addEventListener('click', () => {
        mena = mena === m ? null : m;
        A.play('tab');
        pinta();
      });
      row.append(c);
    }
    list.append(row);
    if (mena) {
      const qui = el('div', 'qui-fa');
      const t = T('Atacs de {x}:', { x: tr(MENES[mena].name).toLowerCase() });
      qui.append(el('span', null, put(t[0].toUpperCase() + t.slice(1))));
      for (const id in ARTEFACTES) if (ARTEFACTES[id].mena === mena) {
        const i = iconEl(id, 30);
        i.title = tr(ARTEFACTES[id].name);
        if (!PROESA.obert(save, id)) i.classList.add('tancat');
        qui.append(i);
      }
      list.append(qui);
    }
    // Primer, les que ja s'han vist
    const L = Object.keys(REACCIONS).filter((id) => !mena || REACCIONS[id].de.includes(mena));
    for (const id of L.sort((a, b) => !save.reaccions[a] - !save.reaccions[b])) {
      const r = REACCIONS[id];
      const vista = !!save.reaccions[id];
      const c = el('div', `carta eix recepta de-reaccio${vista ? '' : ' oculta'}`);
      c.dataset.id = id;
      frame(c, { fill: '#201f26', inner: vista ? MENES[r.de[0]].color : LINIA.nou, marc: vista ? 'ferro' : null, seed: hash(id) });
      const ic = el('div', 'ic doble');
      ic.append(...r.de.map((m) => iconEl(MENES[m].icon, 36)));
      const tx = el('div', 'tx');
      const nom = el('div', 'nom', vista ? null : 'Per descobrir');
      if (vista) nom.append(reaccioEl(id));
      tx.append(nom);
      if (vista) tx.append(el('div', 'desc', r.desc));
      const de = el('div', 'conj parts');
      r.de.forEach((m, i) => {
        if (i) de.append(el('i', null, '+'));
        de.append(menaEl(m, MENES[m].name, 0));
      });
      tx.append(de);
      c.append(ic, tx);
      list.append(c);
    }
  };
  const troballes = () => {
    RARESES.forEach((r, q) => {
      const L = TROB_IDS.filter((id) => TROBALLES[id].rar === q).sort((a, b) => !save.trob[a] - !save.trob[b]);
      const t = el('h3', 'seccio de-raresa', PLURAL[q]);
      t.style.setProperty('--c', r.color);
      t.append(el('span', null, `${L.filter((id) => save.trob[id]).length}/${L.length}`));
      list.append(t);
      for (const id of L) list.append(cartaTroballa(id, save.trob[id] ? 1 : 0));
    });
  };
  const pinta = () => {
    const F = [PROESA.descobertes(save), Object.keys(RECEPTES).length];
    const R = [PROESA.vistes(save), Object.keys(REACCIONS).length];
    const O = [PROESA.trobades(save), TROB_IDS.length];
    subs.textContent = '';
    for (const [k, label, n] of [['fusions', 'Fusions', F], ['reaccions', 'Reaccions', R], ['troballes', 'Troballes', O]]) {
      const b = el('button', `sub${apartat === k ? ' actiu' : ''}`);
      b.type = 'button';
      b.dataset.sub = k;
      b.append(el('span', null, label), el('b', null, n.join('/')));
      b.addEventListener('click', () => {
        if (apartat === k) return;
        apartat = k;
        A.play('tab');
        pinta();
        list.scrollTop = 0;
      });
      subs.append(b);
    }
    sub.textContent = tr({
      fusions: 'Toca’n una per marcar-la: els seus dos artefactes sortiran més sovint.',
      reaccions: 'El primer cop marca l’enemic. Si després el toca un atac d’una altra mena, tots dos reaccionen.',
      troballes: 'Surten dels cofres del camp i es queden tot el viatge. Si en trobes una de repetida, suma.',
    }[apartat]);
    list.textContent = '';
    ({ fusions, reaccions, troballes })[apartat]();
  };
  pinta();
  body.append(el('h2', 'titol', 'Receptari'), subs, sub, list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc ple').back = tanca;
}

// La targeta d'una troballa. n: quantes se'n porten (o 0, si encara no s'ha descobert)
const PLURAL = ['Comunes', 'Poc comunes', 'Rares', 'Llegendàries'];
function cartaTroballa(id, n, amb = false) {
  const d = TROBALLES[id];
  const c = el('div', `carta eix recepta de-troballa${n ? '' : ' oculta'}`);
  c.dataset.id = id;
  c.style.setProperty('--c', raresaDe(id).color);
  frame(c, { fill: '#201f26', inner: n ? raresaDe(id).color : LINIA.nou, seed: hash(id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(iconaDe(id), 38));
  const tx = el('div', 'tx');
  const nom = el('div', 'nom', n ? d.name : 'Per descobrir');
  if (amb && n > 1) nom.append(el('b', null, ` ×${n}`));
  tx.append(nom);
  if (n) {
    const desc = el('div', 'desc');
    const [a, b] = tr(d.desc).split('{x}');
    desc.append(a);
    if (b != null) desc.append(el('b', null, num(xifra(id, n))), b);
    tx.append(desc);
  }
  c.append(ic, tx);
  return c;
}

// El que portes, un per un (des de la pausa)
export function llista({ slots, tro, onClose }) {
  const body = el('div', 'cos llista eixam-llista');
  body.append(el('h2', 'titol', tro && tro.total ? 'Artefactes i troballes' : 'Artefactes'));
  const list = el('div', 'rotlle');
  for (const a of slots) {
    for (const id of a.ids) {
      const c = el('div', 'carta eix');
      frame(c, { fill: '#201f26', inner: a.own || a.ids.length > 1 ? LINIA.fos : LINIA.nou, marc: a.own || a.ids.length > 1 ? 'trena' : MARC[a.lvl], seed: hash(id) });
      const ic = el('div', 'ic');
      ic.append(iconEl(id, 42));
      const tx = el('div', 'tx');
      const d = ARTEFACTES[id] || RECEPTES[id];
      const rar = el('div', 'rar');
      rar.append(el('span', 'que', a.own ? 'Fusió pròpia' : a.ids.length > 1 ? 'Fusió lliure' : T('Nivell {n}', { n: ROMA[a.lvl] })), ...menesEl([id]));
      tx.append(el('div', 'nom', d.name), rar);
      tx.append(el('div', 'desc', d.desc));
      if (!a.own && a.ids.length === 1 && a.lvl > 1) tx.append(el('div', 'conj', descDe(id, a.lvl)));
      if (a.mes) tx.append(el('div', 'conj', put(`${esmolat(a.mes)}. ${T('Fa un {x} % més de mal.', { x: tall(a.mes) })}`)));
      const p = !a.own && a.ids.length === 1 && parella(slots, id);
      if (p) tx.append(p);
      c.append(ic, tx);
      list.append(c);
    }
  }
  if (tro && tro.total) {
    const t = el('h3', 'seccio', 'Troballes');
    t.append(el('span', null, String(tro.total)));
    list.append(t);
    for (const id of [...tro.ordre].sort((a, b) => TROBALLES[b].rar - TROBALLES[a].rar)) list.append(cartaTroballa(id, tro.n[id], true));
  }
  body.append(list);
  const tanca = () => {
    close();
    onClose();
  };
  body.append(button('Torna', tanca));
  show(body, 'fosc').back = tanca;
}
