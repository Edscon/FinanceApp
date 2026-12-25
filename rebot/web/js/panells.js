// panells.js — els apartats nous de la pantalla d'inici: mapes, cofres, missions, regal del dia i rècords.
// Cada funció omple `c.mid` amb una capçalera i una llista, com la resta de pestanyes del campament (vegeu ui.js).
import { el, button, frame, iconEl, spriteEl, hash, show, close, hubRefresh, RAR_LINE } from './ui.js';
import * as META from './meta.js';
import * as COFRES from './cofres.js';
import { DUNGEONS, beforeOf, LEVELS, NIGHT, normaOf } from './run.js';
import { FANALS, NITS, ORDRE, GRAUS, TRETS, RECEPTES, ARTEFACTES } from './eixam-dades.js';
import { descobertes } from './proeses.js';
import { receptari } from './eixam-panells.js';
import { HEROES } from './data.js';
import { gains } from './herois.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';
import { paintCard } from './inici.js';

const head = (title, sub) => {
  const h = el('div', 'cap');
  h.append(el('h2', 'titol', title), el('p', 'sub', sub));
  return h;
};

// Un premi amb la seva icona: { vidres } | { sparks } | { cofre }
export function prizeEl(p, size = 18) {
  const box = el('span', `premi ${p.vidres ? 'de-vidres' : p.sparks ? 'de-espurnes' : 'de-cofre'}`);
  if (p.cofre) box.append(spriteEl(`cofre_${p.cofre}`, size * 1.7));
  else box.append(el('b', null, `+${p.vidres || p.sparks}`), iconEl(p.vidres ? 'vidres' : 'spark', size));
  return box;
}
// El premi d'una proesa de l'Eixam: l'artefacte que obre, un cofre o vidres
export function featPrize(p, size = 18) {
  if (!p.obre) return prizeEl(p, size);
  const box = el('span', 'premi de-artefacte');
  box.append(iconEl(p.obre, size * 1.7));
  return box;
}
const prizeSound = (p) => A.play(p.cofre ? 'pick' : 'buy');

// ---------- Mapes ----------

// Vora de la targeta segons la dificultat triada
const LEVEL_LINE = ['#2f8fa0', '#b98a34', '#b04a2c', '#8358c4'];
// Els mapes (calabossos) i els modes (la Vetlla i el Pou) comparteixen la mateixa llista de targetes
export const maps = (c) => places(c, false);
export const modes = (c) => places(c, true);
function places(c, mode) {
  const { save } = c.o;
  const list = el('div', 'rotlle mapes');
  // L'Eixam va al davant dels altres modes: és el que es pot jugar des del primer dia
  const L = DUNGEONS.map((d, i) => [d, i]).sort((a, b) => (b[0].swarm ? 1 : 0) - (a[0].swarm ? 1 : 0));
  L.forEach(([d, i]) => {
    if (!!d.at !== mode) return;
    const open = META.isOpen(save, i);
    const won = META.wonAt(save, i);
    const picked = save.dungeon === i;
    // L'Eixam: la nit triada i el seu grau, que fa de dificultat
    const nit = d.swarm ? META.nightOf(save) : null;
    const grau = d.swarm ? META.gradeOf(save) : 0;
    const level = d.swarm ? grau : picked ? save.level : 0;
    const card = el('div', `carta mapa${picked ? ' triat' : ''}${open ? '' : ' tancat'}`);
    card.dataset.id = d.id;
    frame(card, { fill: level > 1 ? '#1d1719' : '#1c1b21', inner: picked ? LEVEL_LINE[level] : RAR_LINE[0], seed: 53 + i });
    const art = el('canvas', 'vista');
    paintCard(art, i, !open);
    const tx = el('div', 'tx');
    tx.append(el('div', 'nom', d.name), el('div', 'desc', !open ? (d.vigil ? 'Tancat. Venç el primer cap d’una partida per obrir-la.' : d.mine ? 'Tancat. Venç el primer cap d’una partida per obrir-la.' : d.well ? 'Tancat. Venç dos caps en una partida per obrir-lo.' : T('Tancat. Venç {name} per obrir-lo.', { name: tr(DUNGEONS[beforeOf(i)].to) })) : d.desc));
    if (open && d.vigil && save.rec.vetlla) tx.append(el('div', 'record', T('Rècord: {n} hores de {total}', { n: save.rec.vetlla, total: NIGHT })));
    const done = d.mine && COFRES.mineDone(save, c.o.day);
    if (open && d.mine) {
      const n = normaOf(c.o.day);
      tx.lastChild.textContent = '';
      tx.lastChild.append(el('b', 'norma', T('Avui: {name}', { name: tr(n.name) })), ` ${tr(n.desc)}`);
    }
    if (open && d.well) tx.append(el('div', 'record', save.rec.pou ? T('Rècord: tram {n}', { n: save.rec.pou }) : 'Un cofre a cada tram.'));
    // L'Eixam: el rècord és el de la nit triada, en el grau triat
    const rec = d.swarm ? META.nightRec(save, nit, grau) : null;
    if (d.swarm && !save.stats.nits) tx.append(el('div', 'record', 'Mode nou'));
    if (d.swarm && rec.fanals) tx.append(el('div', 'record', rec.alba ? T('Rècord: s’ha fet de dia en {t}', { t: `${Math.floor(rec.alba / 60)}:${String(rec.alba % 60).padStart(2, '0')}` }) : T('Rècord: {n} fanals de {total}', { n: rec.fanals, total: FANALS })));
    card.append(art, tx);
    if (open) {
      const row = el('div', 'peu');
      // Les quatre dificultats: cada una s'obre vencent el mapa en l'anterior
      const pickLevel = (n) => {
        const b = el('button', `nivel n${n}${picked && save.level === n ? ' actiu' : ''}`);
        const free = won >= n;
        b.type = 'button';
        b.dataset.nivell = String(n);
        b.setAttribute('aria-pressed', String(picked && save.level === n));
        b.setAttribute('aria-label', tr(LEVELS[n].name));
        if (!free) b.append(iconEl('lock', 13));
        b.append(el('span', null, LEVELS[n].name));
        if (won > n) b.append(iconEl('check', 12));
        b.disabled = !free;
        b.addEventListener('click', () => {
          A.play('tab');
          META.setDungeon(save, i);
          META.setLevel(save, n);
          c.o.onChange('dungeon', i);
          hubRefresh();
        });
        return b;
      };
      // El Pou es comença des de dalt o des de l'últim tram que s'ha superat
      const from = (deep, label, free) => {
        const on = picked && !!save.pouAvall === deep;
        const b = el('button', `nivel${on ? ' actiu' : ''}`);
        b.type = 'button';
        b.dataset.avall = String(deep);
        b.setAttribute('aria-pressed', String(on));
        if (!free) b.append(iconEl('lock', 14));
        b.append(el('span', null, label));
        b.disabled = !free;
        b.addEventListener('click', () => {
          A.play('tab');
          META.setDungeon(save, i);
          save.pouAvall = deep;
          c.o.onChange('dungeon', i);
          hubRefresh();
        });
        return b;
      };
      if (d.mine) {
        // El premi: es tria abans d'entrar
        const tabs = el('div', 'nivells vetes');
        for (const v of COFRES.VETES) {
          const on = COFRES.veta(save).id === v.id;
          const b = el('button', `nivel${on ? ' actiu' : ''}`);
          b.type = 'button';
          b.dataset.veta = v.id;
          b.setAttribute('aria-pressed', String(on));
          b.disabled = done;
          b.append(prizeEl(v.prize, 16));
          b.addEventListener('click', () => {
            A.play('tab');
            META.setDungeon(save, i);
            save.mina.pick = v.id;
            c.o.onChange('dungeon', i);
            hubRefresh();
          });
          tabs.append(b);
        }
        card.append(tabs);
        row.append(el('div', 'desc avisnivell', done ? 'Feta. Demà n’hi haurà una altra.' : 'Tria el premi. Es cobra un cop al dia.'));
      }
      if (d.swarm) {
        // Les nits: cada una s'obre fent-se de dia a l'anterior
        const tabs = el('div', 'nivells nits');
        for (const id of ORDRE) {
          const free = META.nightOpen(save, id);
          const on = nit === id;
          const b = el('button', `nivel${on ? ' actiu' : ''}`);
          b.type = 'button';
          b.dataset.nit = id;
          b.setAttribute('aria-pressed', String(on));
          if (!free) b.append(iconEl('lock', 13));
          b.append(el('span', null, NITS[id].name));
          if (NITS[id].aviat) b.append(el('small', 'aviat', 'aviat'));
          if (META.nightRec(save, id).alba) b.append(iconEl('check', 12));
          b.disabled = !free;
          b.addEventListener('click', () => {
            A.play('tab');
            META.setDungeon(save, i);
            META.setNight(save, id);
            c.o.onChange('dungeon', i);
            hubRefresh();
          });
          tabs.append(b);
        }
        card.append(tabs);
        // Els graus de la nit triada: cada un s'obre fent-s'hi de dia en l'anterior
        const guanyats = META.nightWon(save, nit);
        const graus = el('div', 'nivells graus');
        GRAUS.forEach((g, n) => {
          const free = guanyats >= n;
          const b = el('button', `nivel n${n}${grau === n ? ' actiu' : ''}`);
          b.type = 'button';
          b.dataset.grau = String(n);
          b.setAttribute('aria-pressed', String(grau === n));
          b.setAttribute('aria-label', tr(g.name));
          if (!free) b.append(iconEl('lock', 13));
          b.append(el('span', null, g.name));
          if (guanyats > n) b.append(iconEl('check', 12));
          b.disabled = !free;
          b.addEventListener('click', () => {
            A.play('tab');
            META.setDungeon(save, i);
            META.setGrade(save, n);
            c.o.onChange('dungeon', i);
            hubRefresh();
          });
          graus.append(b);
        });
        card.append(graus);
        // Amb qui s'hi entra i què hi sap fer, en una ratlla
        const tret = TRETS[save.hero];
        const qui = el('div', 'tret-eixam');
        const rang = gains(save.hero, META.heroLevel(save, save.hero).level).rank;
        const txt = el('span');
        txt.append(el('b', null, put(`${tr(HEROES[save.hero].name)} · ${tr(tret.name)}${['', ' II', ' III', ' IV'][rang]}`)), ` ${tr(tret.hint)}`);
        qui.append(iconEl(tret.icon, 22), txt);
        card.append(qui);
        // El receptari de fusions
        const llibre = el('button', 'tret-eixam llibre');
        llibre.type = 'button';
        llibre.dataset.va = 'receptari';
        llibre.append(iconEl('llibre', 22), el('span', null, T('Receptari: {n} de {total} fusions', { n: descobertes(save), total: Object.keys(RECEPTES).length })), el('b', 'fletxa', '›'));
        llibre.addEventListener('click', () => {
          A.play('tap');
          receptari({ save, onMarca: () => c.o.onChange('recepta', save.crida), onClose: () => hubRefresh() });
        });
        card.append(llibre);
        // En el primer grau, què hi ha a la nit i com s'obre la següent (fent-hi de dia); en els altres, què canvia
        const tancada = ORDRE.find((id) => NITS[id].obre === nit && !META.nightOpen(save, id) && !NITS[id].aviat);
        const info = META.gradeInfo(grau);
        const say = grau ? `${tr(info.rule)} ${T('Fins a +{n} % de vida, i +{m} % d’espurnes i vidres.', { n: info.hp, m: info.sparks })}` : `${tr(NITS[nit].desc)}${tancada ? ` ${T('Fes-hi de dia per obrir {name}.', { name: tr(NITS[tancada].name) })}` : ''}`;
        row.append(el('div', `desc avisnivell n${grau}`, put(say)));
      }
      if (d.well) row.append(from(false, T('Tram {n}', { n: 1 }), true), from(true, T('Tram {n}', { n: Math.max(2, save.rec.pou || 0) }), save.rec.pou > 1));
      if (!d.at) {
        const tabs = el('div', 'nivells');
        LEVELS.forEach((_, n) => tabs.append(pickLevel(n)));
        card.append(tabs);
        const info = META.levelInfo(i, level);
        const say = level ? `${tr(info.rule)} ${T('+{n} % de vida i +{m} % d’espurnes i vidres.', { n: info.hp, m: info.sparks })}${info.deep ? ` ${tr('Hi ha un cap amagat al fons.')}` : ''}` : won > 0 ? 'Vençut. Prova’l en una dificultat més alta.' : 'El primer cop que el vencis, un cofre d’or.';
        row.append(el('div', `desc avisnivell n${level}`, say));
      }
      const go = button('Entra', () => {
        if (!picked) {
          META.setDungeon(save, i);
          c.o.onChange('dungeon', i);
        }
        c.start();
      }, 'entra');
      row.append(go);
      card.append(row);
      if (d.well && picked && META.wellFrom(save)) tx.append(el('div', 'desc', 'Comences amb relíquies i or.'));
    }
    list.append(card);
  });
  c.mid.append(mode ? head('Modes', 'Altres maneres de jugar, amb el seu rècord.') : head('Mapes', 'Tria on vas i amb quina dificultat.'), list);
  return list;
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
    const what = el('div', 'dins');
    what.append(el('span', null, `${d.vidres[0]}–${d.vidres[1]}`), iconEl('vidres', 15), el('span', null, `${d.sparks[0]}–${d.sparks[1]}`), iconEl('spark', 15));
    tx.append(what);
    if (d.gift) tx.append(el('div', 'desc', d.gift === 1 ? 'I una relíquia per començar la partida següent.' : 'A vegades, una relíquia per començar la partida.'));
    if (!n) tx.append(el('div', 'desc', DE_ON[id]));
    card.append(ic, tx);
    if (n) card.append(button('Obre', () => openOne(c, id), 'obre'));
    list.append(card);
  }
  c.mid.append(head('Cofres', save.gifts ? T('Relíquies a punt per a la sortida: {n}', { n: save.gifts }) : 'Es guanyen jugant. Els vidres pugen els herois de nivell.'), list);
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
    loot.append(cell(iconEl('vidres', 34), `+${got.vidres}`, 'vidres'), cell(iconEl('spark', 34), `+${got.sparks}`, 'espurnes'));
    if (got.gift) loot.append(cell(iconEl('bossa', 34), '+1', 'relíquia de sortida'));
    if (save.cofres[id] > 0) {
      body.append(button(T('Obre’n un altre ({n})', { n: save.cofres[id] }), () => {
        close(true);
        openOne(c, id);
      }));
      body.append(button('Torna', leave, 'fluix'));
    } else body.append(button('Recull-ho', leave));
  };
  show(body, 'fosc').back = leave;
  A.play('pick');
  if (ACC.calm) reveal();
  else {
    stage.classList.add('tremola');
    setTimeout(reveal, 620);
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
  sec.append(el('h3', null, 'Proeses de l’Eixam'), el('p', 'sub', 'Es fan un sol cop. Sis obren un artefacte nou.'));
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
  if (p.obre) tx.append(el('div', 'obre', T(p.feta ? 'Ha obert: {x}' : 'Obre: {x}', { x: tr(ARTEFACTES[p.obre].name) })));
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

// ---------- Rècords ----------

export function recordsPanel(c) {
  const list = el('div', 'rotlle records');
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 61 });
  for (const [label, value] of c.o.stats()) {
    const row = el('div', 'fila');
    row.append(el('span', null, label), el('b', null, typeof value === 'number' ? num(value) : value));
    box.append(row);
  }
  list.append(box);
  c.mid.append(head('Rècords', 'Tot el que has fet fins ara.'), list);
  return list;
}
