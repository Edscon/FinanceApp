// final.js — el final d'una partida, de tots dos modes: una targeta amb fins on s'ha arribat i el que s'ha guanyat, i un sol botó per tornar a
// l'inici. La resta (el camí, les xifres, el que es portava i qui ha fet el mal) és a «Anàlisi del combat», que s'obre a sobre.
import { el, button, frame, iconEl, caraEl, show, close, trobEl } from './ui.js';
import { featPrize } from './panells.js';
import { ambNom, RIVALS } from './rang.js';
import { PROESES } from './eixam-dades.js';
import { iconaClau } from './cofres.js';
import { queObre } from './proeses.js';
import { MONEDES, MES, clausComptades, mesDe } from './monedes.js';
import { mira, marca } from './anuncis.js';
import { carrega, imatgeEl } from './imatges.js';
import { T, tr, num } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const CORONA = { true: 'final_guany', false: 'final_perd' };
// El dibuix que corona la targeta es demana en començar la partida: quan s'acaba, ja hi és
export function prepara() {
  carrega(Object.values(CORONA));
}

// gran: [xifra, etiqueta], el que es veu sota el títol. punts i rang: els punts del viatge i el que en diu RANG.apunta, a l'Eixam.
// path: { zones: [noms], len, zone, step, deep: nom del fons si s'hi ha arribat }, als rebots; viatge: { mapes: [{ icon, name, fet, ara }] }, a l'Eixam.
// stats: [[xifra, etiqueta]]. loot: { granats o safirs, claus: [de quins cofres són] }. feats: les proeses que s'han fet.
// lloc: el que va sota la xifra gran, ja fet (l'Arena). Sense `loot`, no hi ha res per cobrar. altre: [text, funció], un segon botó.
// mastery: { rows: [{ name, n, goal, done, gain, fresh }], opened }: els reptes de l'heroi que han avançat i la variant, si s'acaba d'obrir.
// onMes(): suma els granats de més i retorna quants. onDone(): quan es torna a l'inici
export function ending(o) {
  const { won, title, sub, note, gran, loot, onMes, onDone } = o;
  const body = el('div', 'cos fi final');
  const card = el('div', `fitxa-fi ${won ? 'guany' : 'derrota'}`);
  frame(card, { fill: '#17161b', inner: '#6d665f', line: 2.6, shade: 0.14, light: 0.03, seed: 41 });
  const corona = imatgeEl(CORONA[!!won], 'corona');
  const titol = el('h2', 'titol', title);
  card.append(corona, titol, el('p', 'on', sub));
  card.append(el('span', 'que', gran[1]), el('b', 'gran', String(gran[0])));
  if (o.rang) card.append(rangEl(o.punts, o.rang));
  if (o.lloc) card.append(...o.lloc);
  if (note) card.append(el('p', 'avis', note));
  if (loot) guanys(card, loot, onMes);
  body.append(card);
  let fet = false;
  const boto = (text, fn, cls) => button(text, () => {
    if (fet) return;
    fet = true;
    close();
    fn();
  }, cls);
  const peu = el('div', 'peu-fi');
  if (o.altre) peu.append(boto(o.altre[0], o.altre[1], 'altre'));
  peu.append(boto('Torna a l’inici', onDone, 'inici'));
  body.append(peu);
  // L'anàlisi, a dalt a la dreta, petita
  const obre = () => {
    const v = show(body, `fi ${won ? 'guany' : 'derrota'}`);
    const an = button('Anàlisi del combat', () => analisi(o, obre), 'fluix analisi');
    v.append(an);
    encaixa(titol, card);
  };
  obre();
  if (o.punts && card.querySelector('.pt')) compta([[card.querySelector('.pt'), o.punts]]);
}

// Un títol llarg («Temps esgotat») es fa més petit fins que hi cap, sense tocar el marc
function encaixa(titol, card) {
  titol.style.fontSize = '';
  const g = document.createRange();
  g.selectNodeContents(titol);
  const k = (card.clientWidth * 0.86) / g.getBoundingClientRect().width;
  if (k < 1) titol.style.fontSize = `calc(${getComputedStyle(titol).fontSize} * ${k.toFixed(3)})`;
}

// El que s'ha guanyat, i el botó que ho multiplica, al costat
function guanys(card, loot, onMes) {
  card.append(el('hr'), el('span', 'que', 'Has guanyat'));
  const row = el('div', 'guanys');
  const mon = loot.safirs === undefined ? 'granats' : 'safirs';
  const n = el('b', null, num(loot[mon]));
  const box = el('div', `caixa de-${mon}`);
  frame(box, { fill: '#0f0e12', inner: false, line: 1, k: 2, seed: 19 });
  box.append(iconEl(MONEDES[mon].icon, 22), n);
  row.append(box);
  if (loot[mon] > 0) {
    const mes = button(T('Guanya ×{n}', { n: num(1 + MES) }), async () => {
      if (mes.disabled) return;
      mes.disabled = true;
      if (!(await mira('doble'))) {
        mes.disabled = false;
        return;
      }
      const de = loot[mon];
      const tot = de + onMes();
      loot[mon] = tot;
      A.play('buy');
      mes.classList.add('fet');
      box.classList.add('puja');
      compta([[n, tot]], de);
    }, 'mes', { fill: '#a3201c', inner: '#ff7a5c', line: 1.6, shade: 0.22, light: 0.08 });
    mes.setAttribute('aria-label', `${T('Guanya ×{n}', { n: num(1 + MES) })}: +${mesDe(loot[mon])}`);
    marca(mes);
    row.append(mes);
  }
  card.append(row);
  if (loot.claus.length || loot.blaus) {
    const cr = el('div', 'cofres');
    if (loot.blaus) cr.append(iconEl(MONEDES.safirs.icon, 28), el('b', 'blaus', `+${num(loot.blaus)}`)); // els del cofre del monstre tranquil
    for (const [id, n] of Object.entries(clausComptades({ cofres: loot.claus }))) cr.append(iconEl(iconaClau(id), 32), el('b', null, `×${n}`));
    card.append(cr);
  }
}

// Fa pujar unes xifres comptant; sense animacions, de cop
function compta(L, de = 0) {
  const t0 = performance.now() + (de ? 0 : 350);
  const run = () => {
    const k = ACC.calm ? 1 : Math.max(0, Math.min(1, (performance.now() - t0) / 700));
    for (const [e, n] of L) e.textContent = num(Math.round(de + (n - de) * k ** 0.6));
    if (k < 1) requestAnimationFrame(run);
  };
  run();
}

// El rànquing a la targeta: el lloc dins d'un rombe, els punts d'aquest viatge i el que falta per al següent
function rangEl(punts, { lloc, millor, curt, passats, seguent }) {
  const box = el('div', `rang-fi${passats.length ? ' puja' : ''}`);
  const fila = el('div', 'fila-rang');
  const r = el('span', 'lloc');
  r.append(el('b', null, String(lloc)));
  r.setAttribute('aria-label', T('Lloc {n} del rànquing', { n: lloc }));
  const meta = curt ? millor : seguent ? seguent.p : punts;
  const bar = el('div', 'barra');
  const ple = el('i');
  ple.style.width = `${Math.round(100 * Math.min(1, punts / Math.max(1, meta)))}%`;
  const tx = el('span');
  tx.append(el('b', 'pt', num(punts)), ` ${tr('punts')}`);
  bar.append(ple, tx);
  fila.append(r, bar);
  // El que falta es compta des del rècord: si aquest viatge no l'ha millorat, es diu quin és
  box.append(fila, el('p', 'desc', passats.length ? ambNom('Has passat {name}', RIVALS.find((x) => x.id === passats.at(-1)).name) : curt ? T('El teu rècord: {n} punts', { n: num(millor) }) : seguent ? ambNom('Et falten {n} punts per passar {name}.', seguent.name, { n: num(seguent.falten) }) : 'Ets el primer.'));
  return box;
}

// ---------- Anàlisi del combat ----------

function analisi(o, torna) {
  const { won, path, viatge, stats, relics, mal = null, trob = [], feats = [], mastery: mst = null, rang } = o;
  const body = el('div', 'cos ajustos analisi');
  body.append(el('h2', 'titol', 'Anàlisi del combat'), el('p', 'sub', o.sub));
  if (viatge) {
    // Els mapes, l'un darrere l'altre
    const way = el('div', 'parades');
    viatge.mapes.forEach((m, i) => {
      if (i) way.append(el('i', viatge.mapes[i - 1].fet ? 'fet' : ''));
      const p = el('div', `parada${m.fet ? ' feta' : ''}${m.ara ? ' ara' : ''}`);
      const ic = el('span', 'ic');
      ic.append(iconEl(m.icon, 34));
      if (m.fet) ic.append(iconEl('check', 15));
      p.append(ic, el('span', null, m.name));
      way.append(p);
    });
    body.append(way);
  }
  if (rang && rang.passats.length) {
    // A qui s'ha passat per primer cop
    const L = el('p', 'passats');
    L.append(el('span', null, 'Has passat'));
    for (const id of rang.passats.slice(-5).reverse()) L.append(caraEl(id, 27, 'ferro'));
    if (rang.passats.length > 5) L.append(el('span', null, `+${rang.passats.length - 5}`));
    body.append(L);
  }
  if (path) {
    // Un punt per sala i un rombe per cada cap final
    const way = el('div', `cami${won ? ' guany' : ''}`);
    path.zones.forEach((name, z) => {
      const part = el('div', `tram${z === path.zone && !won && !path.deep ? ' ara' : ''}`);
      const dots = el('div', 'punts');
      for (let i = 0; i < path.len; i++) {
        const done = won || z < path.zone || (z === path.zone && i < path.step - 1);
        const here = !won && z === path.zone && i === path.step - 1;
        dots.append(el('i', `${i === path.len - 1 ? 'cap ' : ''}${done ? 'fet' : here ? 'aqui' : ''}`));
      }
      part.append(dots, el('span', null, name));
      way.append(part);
    });
    if (path.deep) {
      // El fons: una sola sala, la del cap amagat
      const part = el('div', `tram${won ? '' : ' ara'}`);
      const dots = el('div', 'punts');
      dots.append(el('i', `cap ${won ? 'fet' : 'aqui'}`));
      part.append(dots, el('span', null, path.deep));
      way.append(part);
    }
    body.append(way);
  }
  const box = el('div', 'resum');
  frame(box, { fill: '#1c1b21', seed: 41 });
  const grid = el('div', `xifres${stats.some(([v]) => String(v).length > 5) ? ' llargues' : ''}`);
  for (const [val, k] of stats) {
    const cell = el('div', 'xifra');
    cell.append(el('b', null, String(val)), el('span', null, k));
    grid.append(cell);
  }
  box.append(grid);
  if (relics.length) {
    const rr = el('div', 'reliquies');
    for (const id of relics) rr.append(iconEl(id, id.includes('+') ? 32 : 26));
    box.append(rr);
  }
  if (trob.length) {
    const tb = el('div', 'reliquies de-troballes');
    tb.append(...trobEl(trob));
    box.append(tb);
  }
  if (mal) box.append(mal);
  if (mst && mst.rows.length) {
    // Reptes de l'heroi que han avançat en aquesta partida
    const rp = el('div', 'avenc');
    for (const r of mst.rows) {
      const row = el('div', `fila${r.fresh ? ' fet' : ''}`);
      const val = el('b');
      if (r.done) val.append(iconEl('check', 16));
      else val.textContent = `${r.n}/${r.goal}`;
      row.append(el('span', null, r.fresh ? T('Repte superat: {name}', { name: r.name }) : T('Repte: {name}', { name: r.name })), val);
      rp.append(row);
    }
    if (mst.opened) rp.append(el('p', 'oberta', T('Variant oberta: {name}. Tria-la a la targeta de l’heroi.', { name: mst.opened })));
    box.append(rp);
  }
  if (feats.length) {
    // Proeses de l'Eixam fetes en aquest viatge: el premi ja s'ha cobrat
    const rp = el('div', 'avenc proeses');
    for (const id of feats) {
      const p = PROESES[id];
      const row = el('div', 'fila fet');
      const tx = el('div', 'tx');
      tx.append(el('b', null, p.name), el('span', null, p.obre ? T(queObre(p).ulti ? 'Ulti nova: {name}' : 'Artefacte nou: {name}', { name: tr(queObre(p).name) }) : 'Proesa de l’Eixam'));
      row.append(tx, featPrize(p, 22));
      rp.append(row);
    }
    box.append(rp);
  }
  body.append(box);
  const peu = el('div', 'peu-fix');
  peu.append(button('Torna', torna));
  body.append(peu);
  show(body, 'fosc ple').back = torna;
}
