// mapes-panell.js — la tria de mapa a la pantalla: una targeta per mapa amb el seu quadre, les quatre dificultats i el botó d'entrar; el cofre amb els premis i la fitxa
// (què s'hi ha de fer, qui hi viu i què s'hi pot trobar). Les regles són a mapes.js.
import { el, button, frame, iconEl, spriteEl, show, close, hash, hubRefresh, shake } from './ui.js';
import * as MAPA from './mapes.js';
import { NITS, FOES, GRAUS, MAX_GRAU, FONS } from './eixam-dades.js';
import { TROBALLES, TROB_IDS, RARESES, iconaDe, xifra } from './eixam-troballes.js';
import { COFRES, iconaClau } from './cofres.js';
import { clausComptades } from './monedes.js';
import { aconseguits } from './monedes-panell.js';
import { carrega, imatgeEl } from './imatges.js';
import { totDe } from './carregues.js';
import { T, tr, num, put } from './i18n.js';
import * as A from './audio.js';

const minuts = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const nomDe = (id) => (id === MAPA.FAR ? 'Viatge al far' : NITS[id].name);
// El que s'ha de passar per obrir un mapa: un altre o, si n'hi ha dos que serveixen, qualsevol dels dos
const quinCal = ({ de, grau }) => {
  const [mapa, altre] = de.map((id) => tr(nomDe(id)));
  return T(altre ? 'Venç {mapa} o {altre} ({grau})' : 'Venç {mapa} ({grau})', { mapa, altre, grau: tr(GRAUS[grau].name) });
};

// La creu dins d'un rombe que tanca una finestra, a cavall del cantó de dalt
export function creu(onClick) {
  const b = el('button', 'creu');
  b.type = 'button';
  b.setAttribute('aria-label', tr('Tanca'));
  b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="r" d="M20 1.5 38.5 20 20 38.5 1.5 20Z"/><path d="M13 11.4 20.4 17.9 27.3 11.8 29.2 14 23 20.3 29 26.8 26.6 29 20 22.8 13.6 29.2 11.2 26.5 17.4 20.2 11.4 13.7Z"/></svg>';
  b.addEventListener('click', () => {
    A.play('tap');
    onClick();
  });
  return b;
}
// Una finestra: el nom a dalt, fora del marc, i a dins una llista que es desplaça entre dues ratlles
export function finestra(nom, sub, cls, onClose) {
  const node = el('div', `finestra ${cls}`);
  const marc = el('div', 'marc-f');
  frame(marc, { fill: '#17161b', inner: '#5d5963', line: 2.2, shade: 0.12, light: 0.03, seed: hash(cls) });
  const list = el('div', 'rotlle');
  const t = el('div', 'etiqueta');
  t.append(el('h2', null, nom));
  if (sub) t.append(el('p', null, sub));
  marc.append(list, creu(onClose));
  node.append(t, marc);
  return { node, marc, list };
}

// ---------- La tria ----------

export function mapes(c) {
  const { save } = c.o;
  const { node, list } = finestra('Tria de mapa', null, 'tria', () => c.obre(null));
  list.classList.add('de-mapes');
  const ara = MAPA.triat(save).id;
  for (const id of MAPA.TRIABLES) {
    const card = targeta(c, id);
    if (id === ara) card.classList.add('triat');
    list.append(card);
  }
  c.mid.append(node);
  return list;
}

export function quadret(cls, icona, label, onClick) {
  const b = el('button', `quadret ${cls}`);
  b.type = 'button';
  b.setAttribute('aria-label', tr(label));
  frame(b, { fill: '#121116', inner: '#6d665f', line: 1.2, k: 2, seed: hash(cls) });
  b.append(typeof icona === 'string' ? el('b', null, icona) : icona, el('i', 'avis'));
  b.addEventListener('click', () => {
    A.play('tap');
    onClick();
  });
  return b;
}

function targeta(c, id) {
  const { save } = c.o;
  const obert = MAPA.obert(save, id);
  const grau = MAPA.grauDe(save, id);
  const far = id === MAPA.FAR;
  const card = el('div', `carta-mapa${far ? ' far' : ''}${obert ? '' : ' tancat'}`);
  card.dataset.id = id;
  const art = imatgeEl(`mapa_${id}`, 'art');
  frame(card, { fill: null, inner: '#6d665f', line: 2, k: 2, seed: 7 + hash(id) });
  card.prepend(art);
  const tx = el('div', 'tx');
  const nom = el('div', 'nom');
  nom.append(el('i'), el('span', null, nomDe(id)));
  tx.append(nom, el('p', null, far ? 'Tres mapes seguits i, al final, l’Apagallums.' : NITS[id].desc));
  card.append(tx);
  const fitxa = quadret('info', '?', 'Informació del mapa', () => informacio(c, id));
  // El cofre: els quatre premis del mapa i, quan ja s'han cobrat tots, els de l'Abisme
  const bagul = quadret('cofre', spriteEl(COFRES.fusta.art, 27), 'Cofre del mapa', () => (acabat(save, id) ? abisme(c, id) : tresor(c, id)));
  if (MAPA.perCobrar(save, id)) bagul.classList.add('pendent');
  const eines = el('div', 'eines');
  eines.append(fitxa, bagul);
  card.append(eines);
  if (!obert) {
    const n = MAPA.capsVencuts(save);
    const pany = el('div', 'cal');
    const cal = far ? T('Venç el cap de {n} mapes ({m}/{n})', { n: MAPA.OBRE_FAR, m: n }) : quinCal(MAPA.CAL[id]);
    pany.append(iconEl('lock', 30), el('span', null, cal));
    card.append(pany);
    return card;
  }
  if (far) {
    const q = el('div', 'fila-rang');
    const best = Math.max(0, ...save.rang.map((r) => r.p));
    if (best) q.append(el('span', 'millor', T('{n} punts', { n: num(best) })));
    q.append(button('Rànquing', () => c.obre('rang'), 'petit de-rang'));
    card.append(q);
  }
  // Les quatre dificultats: les que encara no s'han obert, només amb el pany
  const row = el('div', 'peu');
  const G = el('div', 'graus-mapa');
  GRAUS.forEach((g, n) => {
    const lliure = MAPA.grauObert(save, id, n);
    const b = el('button', `grau-mapa n${n}${grau === n ? ' actiu' : ''}${lliure ? '' : ' tancat'}`);
    b.type = 'button';
    b.dataset.grau = String(n);
    b.setAttribute('aria-pressed', String(grau === n));
    // Un cop vençut a l'Abisme, l'últim botó diu a quin nivell es baixa
    const nivell = n === MAX_GRAU ? MAPA.toca(save, id) : 0;
    b.setAttribute('aria-label', nivell ? put(`${tr(g.name)} ${nivell}`) : lliure ? tr(g.name) : T('{name}: venç el mapa en {abans}', { name: tr(g.name), abans: tr(GRAUS[Math.max(0, n - 1)].name) }));
    frame(b, { fill: '#121116', inner: grau === n ? false : lliure ? '#6d665f' : '#3a3740', line: 1.2, k: 2, seed: 31 + n });
    if (nivell) b.classList.add('avall');
    if (lliure) b.append(nivell ? el('b', nivell > 99 ? 'llarg' : null, num(nivell)) : iconEl(`mapa_grau${n}`, 21), el('span', null, g.name));
    else b.append(iconEl('lock', 22));
    b.addEventListener('click', () => {
      if (!MAPA.triaGrau(save, id, n)) {
        A.play('deny');
        shake(b);
        return;
      }
      A.play('tab');
      MAPA.tria(save, id);
      c.o.onChange('mapa', id);
      hubRefresh();
    });
    G.append(b);
  });
  const go = button('Entra', () => {
    MAPA.tria(save, id);
    c.o.onChange('mapa', id);
    c.start();
  }, 'entra-mapa', { fill: '#24232a', inner: '#8d857b', line: 1.5, shade: 0.18, light: 0.05 });
  const preu = el('small');
  preu.append(iconEl('torxa', 15), '1');
  go.append(preu);
  row.append(G, go);
  card.append(row);
  return card;
}

// ---------- El cofre del mapa ----------

const acabat = (save, id) => MAPA.sensefi(save, id) && MAPA.cofre(save, id).every((x) => x.cobrat);

function tresor(c, id) {
  const { save } = c.o;
  const { node, marc, list } = finestra('', null, 'cofre-mapa', () => close());
  const bagul = el('div', 'bagul');
  bagul.append(spriteEl(COFRES.or.art, 62));
  marc.prepend(bagul);
  list.before(el('h2', 'nom-f', 'Cofre del mapa'));
  const L = MAPA.cofre(save, id);
  const seg = L.findIndex((x) => !x.fet); // la que ve ara
  L.forEach((x, i) => {
    const row = el('div', `premi-mapa${x.cobrat ? ' cobrat' : ''}${x.fet && !x.cobrat ? ' toca' : ''}${!x.fet && i !== seg ? ' lluny' : ''}`);
    row.dataset.grau = String(i);
    frame(row, { fill: '#1c1b21', inner: x.cobrat ? false : '#6d665f', line: 1.5, k: 2, seed: 61 + i });
    const pen = el('div', 'peno');
    const r = el('b');
    r.append(el('span', null, String(i + 1)));
    pen.append(el('span', null, 'Premi'), r);
    const tx = el('div', 'tx');
    tx.append(el('p', null, T(id === MAPA.FAR ? '{map}: acaba’l en {grau}' : '{map}: venç-lo en {grau}', { map: tr(nomDe(id)), grau: tr(GRAUS[i].name) })), premis(x.premi));
    row.append(pen, tx);
    if (x.cobrat) row.append(el('span', 'cobrat-ja', 'Cobrat'));
    else if (x.fet) row.append(button('Cobra', () => {
      const p = MAPA.cobra(save, id, i);
      if (!p) return;
      c.o.onChange('cofremapa', id);
      hubRefresh();
      aconseguits(p, { onClose: () => tresor(c, id) });
    }, 'petit cobra', { fill: '#a3201c', inner: '#ff7a5c', line: 1.5, shade: 0.22, light: 0.08 }));
    list.append(row);
  });
  const body = embolcall(node);
  if (id !== MAPA.FAR) body.append(button('Premis de l’Abisme', () => abisme(c, id), 'petit sota-finestra'));
  show(body, 'finestres').back = () => close();
}
// Els premis en quadrets, amb la quantitat a sota del dibuix, sense tapar-lo; si n'hi ha un de sol, el dibuix i prou. pla: sense marc de tinta, per a les llistes llargues
function premis(p, pla = false) {
  const box = el('div', 'quadrets');
  const posa = (cls, que, ic, n) => {
    const q = el('span', `quadret ${cls}`);
    q.dataset.que = que;
    if (!pla) frame(q, { fill: '#0f0e12', inner: '#4a4750', line: 1.1, k: 2, seed: hash(cls) });
    q.append(ic);
    if (n > 1) q.append(el('b', null, num(n)));
    box.append(q);
  };
  for (const [k, ic] of [['safirs', 'safir'], ['granats', 'granat'], ['torxes', 'torxa'], ['espelmes', 'espelma']]) if (p[k]) posa(`de-${k}`, k, iconEl(ic, p[k] > 1 ? (pla ? 18 : 21) : pla ? 24 : 27), p[k]);
  for (const [id, n] of Object.entries(clausComptades(p))) posa('de-clau', `clau:${id}`, iconEl(iconaClau(id), n > 1 ? (pla ? 20 : 23) : pla ? 27 : 30), n);
  return box;
}

// ---------- Els premis de l'Abisme ----------

// Una fila per nivell, amb el que s'hi guanya. N'hi ha 440: només es fan les que es veuen, i s'obre pel nivell que toca
const FILA = 47; // el que ocupa cada fila, en unitats de la pantalla (com a l'estil)
export function abisme(c, id, torna = () => (acabat(c.o.save, id) ? close() : tresor(c, id))) {
  const { save } = c.o;
  const { node, list } = finestra('Premis de l’Abisme', MAPA.sensefi(save, id) ? NITS[id].name : T('{map}: s’obre quan el vences en Abisme', { map: tr(NITS[id].name) }), 'abisme', torna);
  const fet = MAPA.baixat(save, id);
  const ara = MAPA.toca(save, id);
  const tot = el('div', 'tots-nivells');
  tot.style.height = `calc(var(--u) * ${FILA * FONS.max})`;
  list.append(tot);
  const files = new Map();
  const posa = () => {
    const h = tot.clientHeight / FONS.max;
    if (!h) return;
    const de = Math.max(1, Math.floor(list.scrollTop / h) - 3);
    const fins = Math.min(FONS.max, Math.ceil((list.scrollTop + list.clientHeight) / h) + 4);
    for (const [n, x] of files) if (n < de || n > fins) {
      x.remove();
      files.delete(n);
    }
    for (let n = de; n <= fins; n++) if (!files.has(n)) {
      const x = nivellEl(n, n <= fet, n === ara && n > fet);
      files.set(n, x);
      tot.append(x);
    }
  };
  list.addEventListener('scroll', posa, { passive: true });
  show(embolcall(node), 'finestres').back = torna;
  const obre = () => {
    if (!tot.clientHeight) return node.isConnected && requestAnimationFrame(obre);
    list.scrollTop = Math.max(0, ((ara || 1) - 3) * (tot.clientHeight / FONS.max));
    posa();
  };
  requestAnimationFrame(obre);
}
function nivellEl(n, fet, ara) {
  const x = el('div', `nivell-fons${fet ? ' fet' : ''}${ara ? ' ara' : ''}${MAPA.gros(n) ? ' gros' : ''}`);
  x.dataset.n = String(n);
  x.style.top = `calc(var(--u) * ${FILA * (n - 1)})`;
  x.append(el('b', 'on', put(`${tr(GRAUS[MAX_GRAU].name)} ${num(n)}`)), premis(MAPA.premiFons(n), true));
  if (fet) x.append(iconEl('check', 15));
  return x;
}

export const embolcall = (...L) => {
  const body = el('div', 'cos de-finestra');
  body.append(...L);
  return body;
};

// ---------- La fitxa ----------

function informacio(c, id) {
  const { save } = c.o;
  const far = id === MAPA.FAR;
  const { node, list } = finestra('Informació del mapa', null, 'info-mapa', () => close());
  const p = (text) => list.append(el('p', null, text));
  if (far) {
    p('Un viatge sencer, amb el mateix heroi i tot el que hi vagis trobant.');
    p('Cada mapa té el seu cap final. Quan cau, s’obren dos portals i tries cap on segueixes.');
    p('Després de tres mapes ve el far, amb un sol cap. És el combat més difícil.');
    p('És l’únic que compta per al rànquing.');
  } else {
    p(T('El cap final arriba quan han passat {n} minuts. Guanyes quan el vences.', { n: MAPA.minuts }));
    p('Pel mapa hi ronda un monstre tranquil, un de sol per partida. No fa res si no el toques, i guarda un cofre de safirs.');
  }
  const grau = MAPA.grauDe(save, id);
  const nivell = grau === MAX_GRAU ? MAPA.toca(save, id) : 0;
  if (nivell) {
    p(T('Abisme {n} de {max}. Cada nivell és més dur que l’anterior i dona més bon premi.', { n: nivell, max: FONS.max }));
    p('Si guanyes amb molta vida, en baixes dos o tres de cop.');
  }
  if (!nivell) p(grau ? put(`${tr(GRAUS[grau].name)}: ${tr(GRAUS[grau].rule)}`) : 'Com més dificultat, més fort peguen i abans surten els més forts. També hi ha troballes millors.');
  const m = far || nivell ? { t: 0, s: 0 } : MAPA.marca(save, id, grau);
  if (m.t || m.s) list.append(el('p', 'marca', m.t ? T('El teu millor temps en {grau}: {t}', { grau: tr(GRAUS[grau].name), t: minuts(m.t) }) : T('Has aguantat {t} en {grau}', { grau: tr(GRAUS[grau].name), t: minuts(m.s) })));
  const H = MAPA.habitants(id);
  const fila = (nom, L) => {
    const s = el('div', 'habitants');
    s.append(el('h3', null, nom));
    const r = el('div', 'quadrets');
    for (const f of L) r.append(habitant(f));
    s.append(r);
    list.append(s);
  };
  if (H.colla.length) fila('Enemics', H.colla);
  if (H.forts.length) {
    const s = el('div', 'habitants dobles');
    const cas = (nom, L) => {
      const d = el('div');
      const r = el('div', 'quadrets');
      for (const f of L) r.append(habitant(f));
      d.append(el('h3', null, nom), r);
      s.append(d);
    };
    cas('Forts', H.forts);
    cas('Tranquil', [H.tranquil]);
    cas('Cap final', [H.cap]);
    list.append(s);
  } else fila('Cap final', [H.cap]);
  const body = embolcall(node);
  body.append(button('Llista d’objectes', () => objectes(c, id), 'petit llista-obj'));
  show(body, 'finestres').back = () => close();
}
// Un enemic dins del seu quadret; si el seu dibuix encara no s'ha baixat, hi apareix quan arriba
function habitant(f) {
  const q = el('span', 'quadret viu');
  q.dataset.id = f;
  frame(q, { fill: '#0f0e12', inner: '#4a4750', line: 1.1, k: 2, seed: hash(f) });
  const d = FOES[f];
  if (d.name) q.setAttribute('aria-label', tr(d.name));
  const posa = () => q.append(spriteEl(d.sprite, 34));
  carrega(totDe(d.sprite)).then(posa, posa);
  return q;
}

// Tot el que pot sortir dels cofres del camp: tocar-ne un en diu el nom i què fa
function objectes(c, id) {
  const torna = () => informacio(c, id);
  const { node, list } = finestra('Llista d’objectes', 'El que pot sortir dels cofres del mapa.', 'llista-objectes', torna);
  const body = embolcall(node);
  for (const [r, R] of RARESES.entries()) {
    list.append(el('h3', `r${r}`, R.name));
    const g = el('div', 'quadrets');
    for (const k of TROB_IDS.filter((x) => TROBALLES[x].rar === r)) {
      const b = el('button', `quadret r${r}`);
      b.type = 'button';
      b.dataset.id = k;
      frame(b, { fill: '#121116', inner: '#5d5963', line: 1.2, k: 2, seed: hash(k) });
      b.append(iconEl(iconaDe(k), 34));
      b.setAttribute('aria-label', tr(TROBALLES[k].name));
      b.addEventListener('click', () => {
        A.play('tap');
        fitxaObjecte(body, k);
      });
      g.append(b);
    }
    list.append(g);
  }
  show(body, 'finestres').back = torna;
}
function fitxaObjecte(body, k) {
  const d = TROBALLES[k];
  const [a, b] = tr(d.desc).split('{x}');
  const p = el('p', null, put(a));
  if (b != null) p.append(el('b', null, num(xifra(k, 1))), b);
  fitxaDamunt(body, { r: d.rar, petit: RARESES[d.rar].name, nom: d.name, figura: iconEl(iconaDe(k), 46), cos: p });
}
// La fitxa d'una cosa de la llista, a sobre de la finestra. petit: el que va davant del nom. sola: la figura, sense quadre
export function fitxaDamunt(body, { r = 0, petit, nom: titol, figura, cos, sola = false, fi = null }) {
  const vel = el('div', 'damunt');
  const tanca = () => (fi ? fi() : vel.remove());
  const f = el('div', `fitxa-obj r${r}`);
  frame(f, { fill: '#1c1b21', inner: '#6d665f', line: 2.2, shade: 0.12, light: 0.03, seed: 83 });
  const nom = el('div', 'nom');
  nom.append(el('small', null, petit), el('span', null, titol));
  const q = el('span', sola ? 'figura-sola' : 'quadret');
  if (!sola) frame(q, { fill: '#0f0e12', inner: '#4a4750', line: 1.4, k: 2, seed: 85 });
  q.append(figura);
  const row = el('div', 'fila-obj');
  row.append(q, cos);
  f.append(nom, row, creu(tanca));
  vel.append(f);
  vel.addEventListener('click', (e) => {
    if (e.target === vel) tanca();
  });
  body.append(vel);
}
