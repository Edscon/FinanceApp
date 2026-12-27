// panells.js — els apartats de la pantalla d'inici: modes, dificultat, rànquing, cofres, missions i regal del dia.
// Cada funció omple `c.mid` amb una capçalera i una llista, com la resta de pestanyes del campament (vegeu ui.js).
import { el, button, frame, iconEl, spriteEl, caraEl, hash, show, close, hubRefresh, shake, RAR_LINE } from './ui.js';
import * as META from './meta.js';
import * as COFRES from './cofres.js';
import { DUNGEONS, beforeOf, LEVELS, NIGHT, normaOf } from './run.js';
import { NITS, RUTA, MAPES, MITJOS, PRIMER, PASSOS, GRAUS } from './eixam-dades.js';
import * as PROESA from './proeses.js';
import * as RANG from './rang.js';
import { HEROES } from './data.js';
import { receptari } from './eixam-panells.js';
import { sortida } from './equip-panell.js';
import { fragments, heroiNou } from './herois-panell.js';
import { SURTEN } from './fragments.js';
import { rarDe } from './herois.js';
import { RARS, SURT } from './equip.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import { paintCard, paintNight } from './inici.js';

const head = (title, sub) => {
  const h = el('div', 'cap');
  h.append(el('h2', 'titol', title), el('p', 'sub', sub));
  return h;
};

// Un premi amb la seva icona: { granats } | { sparks } | { cofre }
export function prizeEl(p, size = 18) {
  const box = el('span', `premi ${p.granats ? 'de-granats' : p.sparks ? 'de-espurnes' : 'de-cofre'}`);
  if (p.cofre) box.append(spriteEl(`cofre_${p.cofre}`, size * 1.7));
  else box.append(el('b', null, `+${p.granats || p.sparks}`), iconEl(p.granats ? 'granat' : 'spark', size));
  return box;
}
// El premi d'una proesa de l'Eixam: l'artefacte que obre, un cofre o granats
export function featPrize(p, size = 18) {
  if (!p.obre) return prizeEl(p, size);
  const box = el('span', 'premi de-artefacte');
  box.append(iconEl(PROESA.queObre(p).icon, size * 1.7));
  return box;
}
const prizeSound = (p) => A.play(p.cofre ? 'pick' : 'buy');

// ---------- Modes ----------

// Vora de la targeta segons la dificultat triada
const LEVEL_LINE = ['#2f8fa0', '#b98a34', '#b04a2c', '#8358c4'];
const minuts = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const seccio = (title, sub) => {
  const s = el('div', 'seccio');
  s.append(el('h3', null, title), el('p', 'sub', sub));
  return s;
};

// Tot el que es pot jugar, en una sola llista: l'Eixam, que és el que comença amb «Juga», i a sota els rebots, amb els seus mapes i els seus reptes
export function modes(c) {
  const list = el('div', 'rotlle mapes');
  list.append(eixamCard(c), seccio('Rebots', 'Llança l’heroi i fes-lo rebotar, sala a sala.'));
  DUNGEONS.forEach((d, i) => {
    if (!d.swarm) list.append(rebotsCard(c, d, i));
  });
  c.o.onChange('rebots', null); // el que caldrà si s'hi entra, que es vagi baixant
  c.mid.append(head('Modes', '«Juga» comença sempre l’Eixam. Als altres s’hi entra des d’aquí.'), list);
  return list;
}

// L'Eixam: els mapes on es pot anar i fins on s'ha arribat amb el grau triat
function eixamCard(c) {
  const { save } = c.o;
  const grau = META.gradeOf(save);
  const card = el('div', 'carta mapa principal');
  card.dataset.id = 'eixam';
  frame(card, { fill: '#211d22', inner: '#c9963a', marc: 'or', seed: 71 });
  const cap = el('div', 'cap-mode');
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', 'L’Eixam'), el('div', 'desc', 'Camines i els artefactes ataquen sols. Tres mapes i un últim combat, amb tot el que portis.'));
  cap.append(iconEl('eixam', 44), tx);
  // El Cementiri i el far hi són sempre; dels d'entremig, a cada viatge se'n trien dos. El que encara no s'ha vist mai, a les fosques
  const via = el('div', 'via');
  const entremig = el('div', 'entremig');
  entremig.append(el('div', 'trio'), el('span', null, 'En tries dos'));
  MAPES.forEach((id) => {
    const mig = MITJOS.includes(id);
    const vist = id === PRIMER || (mig ? META.bossWon(save, PRIMER) > 0 : MITJOS.filter((m) => META.bossWon(save, m)).length >= PASSOS - 2 || META.bossWon(save, id) > 0);
    const fet = META.bossWon(save, id) > grau;
    const p = el('div', `parada${fet ? ' feta' : ''}${vist ? '' : ' tancat'}`);
    p.dataset.id = id;
    const art = el('canvas', 'vista');
    paintNight(art, id, !vist);
    p.append(art, el('span', null, vist ? NITS[id].name : '???'));
    if (fet) p.append(iconEl('check', 16));
    (mig ? entremig.firstChild : via).append(p);
    if (id === MITJOS.at(-1)) via.append(entremig);
  });
  const rec = META.tripRec(save, grau);
  const row = el('div', 'peu');
  row.append(el('div', `desc avisnivell n${grau}`, put([tr(GRAUS[grau].name), rec.p ? T('Rècord: {n} punts', { n: num(rec.p) }) : '', rec.t ? T('acabat en {t}', { t: minuts(rec.t) }) : ''].filter(Boolean).join(' · '))), button('Entra', () => c.start(), 'entra'));
  card.append(cap, via, row);
  return card;
}

// Un mapa de rebots, o un dels seus reptes (la Vetlla, el Pou i la Mina). Només el que hi ha triat s'obre, amb el que s'hi pot triar i el botó d'entrar-hi
function rebotsCard(c, d, i) {
  const { save } = c.o;
  const open = META.isOpen(save, i);
  const won = META.wonAt(save, i);
  const tria = META.rebots(save);
  const picked = open && tria.i === i;
  const level = picked ? tria.n : 0;
  const card = el(open && !picked ? 'button' : 'div', `carta mapa${picked ? ' triat' : ''}${open ? '' : ' tancat'}`);
  if (open && !picked) card.type = 'button';
  card.dataset.id = d.id;
  frame(card, { fill: level > 1 ? '#1d1719' : '#1c1b21', inner: picked ? LEVEL_LINE[level] : RAR_LINE[0], seed: 53 + i });
  const art = el('canvas', 'vista');
  paintCard(art, i, !open);
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', d.name), el('div', 'desc', !open ? (d.vigil || d.mine ? 'Tancada. Venç el primer cap d’una partida per obrir-la.' : d.well ? 'Tancat. Venç dos caps en una partida per obrir-lo.' : T('Tancada. Venç {name} per obrir-la.', { name: tr(DUNGEONS[beforeOf(i)].to.replace(/^a /, '')) })) : d.desc));
  const canvia = (n = 0) => {
    A.play('tab');
    META.triaRebots(save, i, n);
    c.o.onChange('rebots', i);
    hubRefresh();
  };
  if (open && !picked) card.addEventListener('click', () => canvia());
  if (open && d.vigil && save.rec.vetlla) tx.append(el('div', 'record', T('Rècord: {n} hores de {total}', { n: save.rec.vetlla, total: NIGHT })));
  if (open && d.well && save.rec.pou) tx.append(el('div', 'record', T('Rècord: tram {n}', { n: save.rec.pou })));
  const done = d.mine && COFRES.mineDone(save, c.o.day);
  if (open && d.mine) {
    const n = normaOf(c.o.day);
    tx.lastChild.textContent = '';
    tx.lastChild.append(el('b', 'norma', T('Avui: {name}.', { name: tr(n.name) })), ` ${tr(n.desc)}`);
  }
  card.append(art, tx);
  if (!picked) return card;

  const row = el('div', 'peu');
  const opcio = (cls, on, free, label, fn, dada) => {
    const b = el('button', `nivel ${cls}${on ? ' actiu' : ''}`);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(on));
    Object.assign(b.dataset, dada);
    if (!free) b.append(iconEl('lock', 13));
    b.append(...label);
    b.disabled = !free;
    b.addEventListener('click', fn);
    return b;
  };
  if (d.mine) {
    // El premi: es tria abans d'entrar
    const tabs = el('div', 'nivells vetes');
    for (const v of COFRES.VETES) {
      const b = opcio('', COFRES.veta(save).id === v.id, true, [prizeEl(v.prize, 16)], () => {
        save.mina.pick = v.id;
        canvia();
      }, { veta: v.id });
      b.disabled = done;
      tabs.append(b);
    }
    card.append(tabs);
    row.append(el('div', 'desc avisnivell', done ? 'Feta. Demà n’hi haurà una altra.' : 'Tria el premi. Es cobra un cop al dia.'));
  } else if (d.well) {
    // El Pou es comença des de dalt o des de l'últim tram que s'ha superat
    const from = (deep, n, free) => opcio('', !!save.pouAvall === deep, free, [el('span', null, T('Tram {n}', { n }))], () => {
      save.pouAvall = deep;
      canvia();
    }, { avall: String(deep) });
    row.append(from(false, 1, true), from(true, Math.max(2, save.rec.pou || 0), save.rec.pou > 1));
    if (META.wellFrom(save)) tx.append(el('div', 'desc', 'Comences amb relíquies i or.'));
  } else if (!d.at) {
    // Les quatre dificultats: cada una s'obre vencent el mapa en l'anterior
    const tabs = el('div', 'nivells');
    LEVELS.forEach((l, n) => {
      const b = opcio(`n${n}`, level === n, won >= n, [el('span', null, l.name)], () => canvia(n), { nivell: String(n) });
      b.setAttribute('aria-label', tr(l.name));
      if (won > n) b.append(iconEl('check', 12));
      tabs.append(b);
    });
    card.append(tabs);
    const info = META.levelInfo(i, level);
    const say = level ? `${tr(info.rule)} ${T('+{n} % de vida i +{m} % d’espurnes i granats.', { n: info.hp, m: info.sparks })}${info.deep ? ` ${tr('Hi ha un cap amagat al fons.')}` : ''}` : won > 0 ? 'Vençut. Prova’l en una dificultat més alta.' : 'Venç-lo per obrir la dificultat següent.';
    row.append(el('div', `desc avisnivell n${level}`, say));
  }
  row.append(button('Entra', () => {
    META.setMode(save, false);
    c.start();
  }, 'entra'));
  card.append(row);
  return card;
}

// ---------- La dificultat ----------

// Els quatre graus de l'Eixam: què canvia, què hi ha de més i fins on s'hi ha arribat. Tocar-ne un el tria
export function graus(c) {
  const { save } = c.o;
  const ara = META.gradeOf(save);
  const list = el('div', 'rotlle graus');
  GRAUS.forEach((g, n) => {
    const open = META.gradeOpen(save, n);
    const on = ara === n;
    const card = el(open && !on ? 'button' : 'div', `carta grau n${n}${on ? ' triat' : ''}${open ? '' : ' tancat'}`);
    if (open && !on) card.type = 'button';
    card.dataset.grau = String(n);
    frame(card, { fill: on ? '#24222a' : '#1c1b21', inner: on ? LEVEL_LINE[n] : RAR_LINE[0], marc: on ? 'ferro' : undefined, seed: 67 + n });
    const ic = el('div', 'ic');
    ic.append(iconEl(open ? `grau${n}` : 'lock', open ? 52 : 34));
    const tx = el('div', 'tx');
    const info = META.gradeInfo(n);
    tx.append(el('div', 'nom', g.name));
    if (!open) tx.append(el('div', 'desc', T('S’obre acabant el viatge en {name}.', { name: tr(GRAUS[n - 1].name) })));
    else {
      tx.append(el('div', 'desc', n ? info.rule : 'El viatge tal com és.'));
      if (info.sparks) tx.append(el('div', `desc avisnivell n${n}`, T('Punts ×{p}. +{n} % d’espurnes i granats.', { p: num(g.punts), n: info.sparks })));
      const rec = META.tripRec(save, n);
      if (rec.p) tx.append(el('div', 'record', put(`${T('Rècord: {n} punts', { n: num(rec.p) })}${rec.t ? ` · ${T('acabat en {t}', { t: minuts(rec.t) })}` : ''}`)));
    }
    card.append(ic, tx);
    if (on) card.append(button('Juga', () => c.start(), 'entra'));
    else if (open) card.addEventListener('click', () => {
      A.play('tab');
      META.setGrade(save, n);
      c.o.onChange('grau', n);
      hubRefresh();
    });
    list.append(card);
  });
  // Ja s'ha vist quins hi ha oberts
  if ((save.rec.grau || 0) > (save.grauVist || 0)) {
    save.grauVist = save.rec.grau;
    c.o.onChange('grau', ara);
  }
  c.mid.append(head('Dificultat', 'La del viatge. Cada grau s’obre acabant-lo en l’anterior.'), list);
  return list;
}

// ---------- Rànquing ----------

// La taula: la gent del joc, i la teva millor marca al lloc que li toca. A sota, les teves millors partides i els teus números
export function ranquing(c) {
  const { save } = c.o;
  const list = el('div', 'rotlle de-rang');
  const files = RANG.taula(save);
  const jo = files.find((f) => f.jo);
  const seg = RANG.seguent(jo.p);
  for (const f of files) {
    const row = el('div', `carta posicio${f.jo ? ' jo triat' : ''}${f.n < 4 ? ` podi p${f.n}` : ''}${!f.jo && f.p <= jo.p ? ' passat' : ''}`);
    row.dataset.id = f.id || 'jo';
    frame(row, f.jo ? { fill: '#22303a', inner: '#2f8fa0', marc: 'esmalt', seed: 90 } : { fill: '#1c1b21', inner: RAR_LINE[0], seed: 90 + f.n });
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', f.name));
    if (f.jo) tx.append(el('div', 'desc', !f.p ? 'Encara no has fet cap viatge.' : seg ? RANG.ambNom('Et falten {n} punts per passar {name}.', seg.name, { n: num(seg.falten) }) : 'Ets el primer.'));
    row.append(el('b', 'lloc', String(f.n)), caraEl(f.jo ? save.hero : f.id, 46, f.jo ? 'esmalt' : f.n < 4 ? 'or' : 'ferro'), tx, el('b', 'punts', f.p ? num(f.p) : '—'));
    list.append(row);
  }
  const L = RANG.meves(save);
  if (L.length) {
    list.append(seccio('Els teus millors viatges', ''));
    const box = el('div', 'resum');
    frame(box, { fill: '#1c1b21', seed: 63 });
    for (const r of L) {
      const row = el('div', 'fila viatge');
      const qui = el('span', 'qui');
      if (r.h) qui.append(caraEl(r.h, 30));
      qui.append(el('span', null, put([r.m >= PASSOS ? T('Acabat en {t}', { t: minuts(r.t) }) : tr(NITS[r.a || RUTA[Math.min(r.m, PASSOS - 1)]].name), r.l > 1 ? T('nivell {n}', { n: r.l }) : ''].filter(Boolean).join(' · '))));
      const pt = el('b', null, num(r.p));
      if (r.g) pt.prepend(iconEl(`grau${r.g}`, 20)); // amb quina dificultat, si no és la primera
      row.append(qui, pt);
      box.append(row);
    }
    list.append(box);
  }
  list.append(seccio('Els teus números', 'Tot el que has fet fins ara.'));
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 61 });
  for (const [label, value] of c.o.stats()) {
    const row = el('div', 'fila');
    row.append(el('span', null, label), el('b', null, typeof value === 'number' ? num(value) : value));
    box.append(row);
  }
  list.append(box);
  c.mid.append(head('Rànquing', 'Compta el teu millor viatge. A més dificultat, més punts.'), list);
  return list;
}

// El receptari de fusions, que s'obre des dels costats del botó de jugar
export function llibre(c) {
  const { save } = c.o;
  receptari({ save, mostra: c.o.mostra, onMarca: () => c.o.onChange('recepta', save.crida), onClose: () => hubRefresh() });
}

// ---------- Cofres ----------

const DE_ON = { fusta: 'En deixa un cada cap de zona.', ferro: 'Per acabar una partida o totes les missions del dia.', or: 'El primer cop que vences un mapa.' };

export function chestsPanel(c) {
  const { save } = c.o;
  const list = el('div', 'rotlle cofres');
  for (const id of [...COFRES.COFRE_IDS].reverse()) {
    const d = COFRES.COFRES[id];
    const n = save.cofres[id] || 0;
    const card = el('div', `carta cofre${n ? '' : ' buit'}`);
    card.dataset.id = id;
    frame(card, { fill: n ? '#22212a' : '#1c1b21', inner: n ? { fusta: '#8a6a4a', ferro: '#7f8da8', or: '#c9963a' }[id] : RAR_LINE[0], seed: hash(id) });
    const ic = el('div', 'ic');
    ic.append(spriteEl(`cofre_${id}`, 66));
    if (n) ic.append(el('b', 'compte', `×${n}`));
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', d.name));
    // Els fragments: els de l'heroi que es porta i els d'uns quants més, i de quines rareses poden ser
    const S = SURTEN[id];
    const fr = el('div', 'dins de-frags');
    fr.append(iconEl(`frag${rarDe(save.hero)}`, 19), el('span', null, put(`${S.propis[0]}–${S.propis[1]} · ${tr(HEROES[save.hero].name)}`)));
    fr.append(el('span', 'mes', S.altres === 1 ? 'i un altre heroi' : T('i {n} herois més', { n: S.altres })));
    tx.append(fr);
    const what = el('div', 'dins');
    what.append(el('span', null, `${d.granats[0]}–${d.granats[1]}`), iconEl('granat', 15), el('span', null, `${d.sparks[0]}–${d.sparks[1]}`), iconEl('spark', 15));
    tx.append(what);
    // Sempre hi ha una peça d'equip: què és més fàcil que hi surti
    const w = SURT[id];
    const tot = w.reduce((a, b) => a + b, 0);
    const odds = el('div', 'dins odds');
    odds.append(el('span', null, 'Una peça:'));
    w.forEach((x, r) => {
      if (!x) return;
      const o = el('b', null, T('{n} %', { n: Math.round((100 * x) / tot) }));
      o.style.color = RARS[r].color;
      o.setAttribute('aria-label', `${tr(RARS[r].name)}: ${Math.round((100 * x) / tot)} %`);
      odds.append(o);
    });
    tx.append(odds);
    if (d.gift) {
      const g = el('div', 'dins relic');
      g.append(iconEl('bossa', 16), el('span', null, d.gift === 1 ? 'Una relíquia de sortida' : 'A vegades, una relíquia de sortida'));
      tx.append(g);
    }
    if (!n) tx.append(el('div', 'desc', DE_ON[id]));
    card.append(ic, tx);
    // Obrir-ne un, o comprar-ne: la fusta i el ferro, amb espurnes; l'or, amb granats
    const bot = el('div', 'botons');
    if (n) bot.append(button('Obre', () => openOne(c, id), 'obre'));
    const [quin, preu] = Object.entries(COFRES.PREUS[id])[0];
    const pot = COFRES.canBuyChest(save, id);
    const compra = button('Compra', () => {
      if (!COFRES.buyChest(save, id)) {
        shake(compra);
        return;
      }
      A.play('buy');
      c.o.onChange('compra-cofre', id);
      hubRefresh(id);
    }, `petit compra${pot ? '' : ' car'}`);
    compra.append(el('b', null, String(preu)), iconEl(quin === 'granats' ? 'granat' : 'spark', 15));
    compra.setAttribute('aria-label', put(`${tr('Compra')}: ${tr(d.name)}, ${preu} ${tr(quin === 'granats' ? 'granats' : 'espurnes')}`));
    bot.append(compra);
    card.append(bot);
    list.append(card);
  }
  c.mid.append(head('Cofres', save.gifts ? T('Relíquies a punt per a la sortida: {n}', { n: save.gifts }) : 'A dins hi ha fragments d’heroi, una peça d’equip, granats i espurnes.'), list);
  return list;
}

// Obre un cofre a la vista: tremola, s'obre i surt el que hi ha
export function openOne(c, id) {
  const { save } = c.o;
  const got = COFRES.openChest(save, id);
  if (!got) return;
  c.o.onChange('cofre', id);
  const body = el('div', 'cos obertura');
  const stage = el('div', 'escena');
  const shut = spriteEl(`cofre_${id}`, 150);
  stage.append(el('i', 'raig'), shut);
  const loot = el('div', 'boti');
  body.append(el('h2', 'titol', COFRES.COFRES[id].name), stage, loot);
  const leave = () => {
    close();
    hubRefresh();
  };
  const nous = got.frags.filter((x) => x.nou).sort((a, b) => rarDe(a.id) - rarDe(b.id)); // el més rar, l'últim
  const reveal = () => {
    if (!shut.isConnected) return;
    A.play('buy');
    stage.classList.add('obert');
    shut.replaceWith(spriteEl(`cofre_${id}_obert`, 150));
    const cell = (icon, n, label) => {
      const x = el('div', 'troballa');
      x.append(icon, el('b', null, n), el('span', null, label));
      return x;
    };
    if (got.frags.length) stage.after(fragments(got.frags));
    loot.append(cell(iconEl('granat', 34), `+${got.granats}`, 'granats'), cell(iconEl('spark', 34), `+${got.sparks}`, 'espurnes'));
    if (got.gift) loot.append(cell(iconEl('bossa', 34), '+1', 'relíquia de sortida'));
    body.insertBefore(sortida(got.equip), loot);
    if (got.equip.peca.r > 1) A.play('fusio');
    if (save.cofres[id] > 0) {
      body.append(button(T('Obre’n un altre ({n})', { n: save.cofres[id] }), () => {
        close(true);
        openOne(c, id);
      }));
      body.append(button('Torna', leave, 'fluix'));
    } else body.append(button('Recull-ho', leave));
  };
  const mostra = () => {
    show(body, 'ple').back = leave;
    reveal();
  };
  // Si hi ha els últims fragments d'un heroi que no es tenia, primer es veu ell, sol
  const presenta = () => (nous.length ? heroiNou(c, nous.shift(), presenta) : mostra());
  const obre = () => {
    if (!shut.isConnected) return;
    if (nous.length) presenta();
    else reveal();
  };
  show(body, 'ple').back = leave;
  A.play('pick');
  if (ACC.calm) obre();
  else {
    stage.classList.add('tremola');
    setTimeout(obre, 620);
  }
}

// ---------- Missions ----------

export function missionsPanel(c) {
  const { save } = c.o;
  const list = el('div', 'rotlle missions');
  const all = COFRES.missions(save);
  const rank = (m) => (m.done && !m.paid ? 0 : m.paid ? 2 : 1);
  for (const m of [...all].sort((a, b) => rank(a) - rank(b))) list.append(missionCard(m.id, T(m.text, { n: m.goal }), m, () => COFRES.claimMission(save, m.id), c));
  const paid = all.filter((m) => m.paid).length;
  const full = { n: paid, goal: all.length, prize: COFRES.FULL_DAY, done: paid === all.length && paid > 0, paid: save.mis.all };
  const last = missionCard('totes', 'Totes les missions d’avui', full, () => COFRES.claimAll(save), c);
  last.classList.add('totes');
  list.append(last);
  // Les proeses de l'Eixam: d'un sol cop, i es cobren soles
  const noves = save.proeses.noves.splice(0);
  if (noves.length) c.o.onChange('proeses', noves);
  const sec = el('div', 'seccio');
  sec.append(el('h3', null, 'Proeses de l’Eixam'), el('p', 'sub', 'Es fan un sol cop. Sis obren un artefacte nou i quatre, una ulti.'));
  list.append(sec);
  for (const p of META.feats(save)) list.append(featCard(p, noves.includes(p.id)));
  c.mid.append(head('Missions', 'Cada dia n’hi ha quatre de noves.'), list);
  return list;
}

function featCard(p, nova) {
  const card = el('div', `carta fitxa fita missio proesa${p.feta ? ' cobrada' : ''}${nova ? ' nova' : ''}`);
  card.dataset.id = p.id;
  frame(card, { fill: '#201f26', inner: nova ? '#c9963a' : RAR_LINE[0], seed: hash(p.id) });
  const ic = el('div', 'ic');
  ic.append(iconEl(p.icon, 30));
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', T(p.desc, { n: num(p.goal), cops: p.cops })));
  if (p.obre) tx.append(el('div', 'obre', T(p.feta ? 'Ha obert: {x}' : 'Obre: {x}', { x: tr(PROESA.queObre(p).name) })));
  if (!p.feta) tx.append(progressRow(p));
  const side = el('div', 'costat');
  side.append(featPrize(p, 20));
  if (p.feta) side.append(iconEl('check', 20));
  card.append(ic, tx, side);
  return card;
}

function missionCard(id, text, m, claim, c) {
  const can = m.done && !m.paid;
  const card = el(can ? 'button' : 'div', `carta fitxa fita missio${can ? ' cobra' : m.paid ? ' cobrada' : ''}`);
  if (can) card.type = 'button';
  card.dataset.id = id;
  frame(card, { fill: can ? '#22262c' : '#201f26', inner: can ? '#2f8fa0' : RAR_LINE[0], seed: hash(id) });
  const tx = el('div', 'tx');
  tx.append(el('div', 'nom', text), progressRow(m));
  const side = el('div', 'costat');
  if (m.paid) side.append(iconEl('check', 22), el('span', 'estat', 'Cobrada'));
  else {
    side.append(prizeEl(m.prize));
    if (can) side.append(el('span', 'estat tria', 'Cobra'));
  }
  card.append(tx, side);
  if (can) card.addEventListener('click', () => {
    const p = claim();
    if (!p) return;
    prizeSound(p);
    c.o.onChange('missio', id);
    hubRefresh(id);
  });
  return card;
}

export function progressRow(m) {
  const row = el('div', 'avanc');
  const bar = el('div', 'barra');
  const fill = el('i');
  fill.style.width = `${Math.round((m.n / m.goal) * 100)}%`;
  bar.append(fill);
  row.append(bar, el('span', null, `${m.n}/${m.goal}`));
  return row;
}

// ---------- Regal del dia ----------

export function giftPanel(c) {
  const { save, day } = c.o;
  const ready = COFRES.giftReady(save, day);
  const at = save.regal.n % COFRES.REGALS.length;
  // Recollit el setè, la setmana es veu plena fins l'endemà
  const done = !ready && at === 0 && save.regal.n > 0 ? COFRES.REGALS.length : at;
  const grid = el('div', 'rotlle regals');
  COFRES.REGALS.forEach((p, i) => {
    const now = ready && i === at;
    const cell = el(now ? 'button' : 'div', `carta regal${i < done ? ' recollit' : now ? ' ara' : ''}${i === COFRES.REGALS.length - 1 ? ' gran' : ''}`);
    if (now) cell.type = 'button';
    cell.dataset.id = `dia${i + 1}`;
    frame(cell, { fill: now ? '#22262c' : '#1f1e25', inner: now ? '#2f8fa0' : RAR_LINE[0], seed: 31 + i });
    cell.append(el('span', 'dia', T('Dia {n}', { n: i + 1 })), prizeEl(p, 24));
    if (i < done) cell.append(iconEl('check', 24));
    if (now) {
      cell.append(el('span', 'estat tria', 'Recull'));
      cell.addEventListener('click', () => {
        const got = COFRES.claimGift(save, day);
        if (!got) return;
        prizeSound(got);
        c.o.onChange('regal', i);
        hubRefresh(cell.dataset.id);
      });
    }
    grid.append(cell);
  });
  c.mid.append(head('Regal del dia', ready ? 'Si un dia no entres, no perds res.' : 'Ja tens el d’avui. Demà, un altre.'), grid);
  return grid;
}
