// herois-panell.js — la pestanya «Herois» del campament: la graella, un apartat per raresa, i la fitxa de cada un. També, com s'ensenyen els fragments
// que surten d'un cofre i un heroi acabat d'obrir. Les regles són a herois.js, fragments.js i eixam-dades.js; aquí només s'ensenya i es toca.
import { el, button, frame, iconEl, show, close, hubRefresh, hubOpen, shake, midaPx, masteryRow } from './ui.js';
import { MARC_RAR } from './eixam-panells.js';
import { MIDA_BUST, pintaBust, pintaFragment, teBust } from './bustos.js';
import { fitxaDamunt } from './mapes-panell.js';
import { SPRITES, drawSprite, passa, llumDe } from './art.js';
import { carrega, quanHiSiguin } from './imatges.js';
import { totDe } from './carregues.js';
import { HEROES } from './data.js';
import * as VESTITS from './vestits.js';
import { RARS, HERO_MAX, alEixam, premiEixam, rarDe } from './herois.js';
import { TRETS, INICI, ARTEFACTES, tretDiu } from './eixam-dades.js';
import * as META from './meta.js';
import { T, tr, num, put } from './i18n.js';
import { ACC } from './acces.js';
import * as A from './audio.js';

const FONS = ['#1f1e24', '#1a252b', '#251e31', '#2d2217'];
export const fragIcon = (id) => `frag${rarDe(id)}`;

function llenc(w, h, cls, pinta) {
  const cv = el('canvas', cls);
  cv.width = midaPx(w);
  cv.height = midaPx(h);
  cv.style.width = `calc(var(--u) * ${w})`;
  cv.style.height = `calc(var(--u) * ${h})`;
  quanHiSiguin(['bustos'], () => pinta(cv.getContext('2d'), cv.width, cv.height), cv);
  return cv;
}
// id: un heroi (amb l'aspecte que duu) o un aspecte. seu: l'heroi amb el dibuix de sempre
const quinBust = (id) => (HEROES[id] && teBust(HEROES[id].sprite) ? HEROES[id].sprite : id);
export const bustEl = (id, w, seu = false) => llenc(w, (w * MIDA_BUST.h) / MIDA_BUST.w, 'pintura', (c, a, b) => pintaBust(c, seu ? id : quinBust(id), 0, 0, a, b));
export const fragmentEl = (id, w) => llenc(w, (w * MIDA_BUST.h) / MIDA_BUST.w, 'fragment', (c, a) => pintaFragment(c, id, rarDe(id), 0, 0, a));

// El que ocupa un heroi mentre camina, de les seves passes i del que es decanta: [esquerra, dreta, dalt, baix], des d'on toca a terra
const DECANTA = 0.02;
const ESTIRA = 0.015;
const SALT = 0.7;
function volta(nom) {
  const V = [Infinity, -Infinity, Infinity, -Infinity];
  for (const n of [nom, `${nom}_c`, `${nom}_d`]) {
    if (!SPRITES[n]) continue;
    const [bx, by, bw, bh] = SPRITES[n].box;
    const dec = Math.max(Math.abs(by), Math.abs(by + bh)) * DECANTA;
    V[0] = Math.min(V[0], bx - dec);
    V[1] = Math.max(V[1], bx + bw + dec);
    V[2] = Math.min(V[2], by * (1 + ESTIRA) - SALT);
    V[3] = Math.max(V[3], (by + bh) * (1 + ESTIRA));
  }
  return V;
}
// On té el pes un dibuix, d'esquerra a dreta: amb una llança o un fanal a un costat, el mig de la capsa no és el mig del cos
const pes = {};
function migDe(nom) {
  if (pes[nom] !== undefined) return pes[nom];
  const [bx, by, bw, bh] = SPRITES[nom].box;
  let mig = bx + bw / 2;
  try {
    const cv = el('canvas');
    [cv.width, cv.height] = [64, Math.max(1, Math.round((64 * bh) / bw))];
    const c = cv.getContext('2d', { willReadFrequently: true });
    const k = 64 / bw;
    c.setTransform(k, 0, 0, k, -bx * k, -by * k);
    SPRITES[nom].draw(c);
    const D = c.getImageData(0, 0, 64, cv.height).data;
    let [n, sx] = [0, 0];
    for (let i = 3; i < D.length; i += 4) if (D[i] > 200) (n++, (sx += (i >> 2) % 64));
    if (n) mig = bx + (sx / n + 0.5) / k;
  } catch { /* si el navegador no el deixa llegir, el mig de la capsa */ }
  return (pes[nom] = mig);
}
// La figura sencera, caminant al lloc. Es para sola quan surt de la pantalla. nom: el dibuix, si no és el que duu ara. aire: el que el llenç s'estén per cada costat, perquè
// el cos quedi al mig encara que porti alguna cosa llarga en una mà
export function figuraEl(id, w, h, nom = HEROES[id].sprite, aire = 0) {
  const cv = el('canvas', 'figura-viva');
  const ample = midaPx(w);
  cv.width = midaPx(w + 2 * aire);
  cv.height = midaPx(h);
  cv.style.width = `calc(var(--u) * ${w + 2 * aire})`;
  cv.style.height = `calc(var(--u) * ${h})`;
  const c = cv.getContext('2d');
  const [, by, bw, bh] = SPRITES[nom].box;
  const [esq, dreta, dalt, baix] = volta(nom);
  // Píxels per unitat del dibuix: prou grossa, i que hi càpiga en totes les passes
  const k = Math.min((ample * 0.94) / bw, (cv.height * 0.86) / bh, (ample * 0.98) / (dreta - esq), (cv.height * 0.98) / (baix - dalt));
  let x = null;
  const y = Math.max(cv.height * 0.01 / k - dalt, Math.min(cv.height * 0.99 / k - baix, cv.height / k - 3 - (by + bh)));
  let t0 = 0;
  const pinta = (t) => {
    if (t0 && !cv.isConnected) return;
    t0 = t0 || t;
    if (x === null) x = Math.max((cv.width * 0.01) / k - esq, Math.min((cv.width * 0.99) / k - dreta, cv.width / 2 / k - migDe(nom)));
    const f = ((t - t0) / 1000) * 7.5;
    const quiet = ACC.calm;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, cv.width / k, cv.height / k);
    // La claror als peus
    const px = x;
    const py = y + (by + bh);
    const g = c.createRadialGradient(px, py, 0, px, py, bw * 0.55);
    g.addColorStop(0, llumDe(nom));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.translate(px, py);
    c.scale(1, 0.26);
    c.translate(-px, -py);
    c.globalAlpha = 0.34;
    c.fillStyle = g;
    c.fillRect(px - bw, py - bw, bw * 2, bw * 2);
    c.restore();
    const b = quiet ? 0 : Math.abs(Math.sin(f));
    drawSprite(c, quiet ? nom : passa(nom, f), x, y - b * SALT, { res: Math.min(17, k), sy: 1 + (quiet ? 0 : (b - 0.5) * 2 * ESTIRA), lean: quiet ? 0 : Math.sin(f) * DECANTA });
    if (!quiet) requestAnimationFrame(pinta);
  };
  carrega(totDe(nom)); // les passes: mentre no hi són, camina amb el dibuix de sempre
  quanHiSiguin([nom], () => requestAnimationFrame(pinta), cv);
  return cv;
}

// El rombe amb el nivell, del color de la raresa
export function rombeEl(n, r, cls = '') {
  const g = el('i', `rombe-nv r${r}${cls ? ` ${cls}` : ''}`);
  g.append(el('b', null, String(n)));
  return g;
}

// La barra dels fragments: els que es tenen i els que calen
export function barraFrag(lv, r, amb = true) {
  const box = el('div', `barra-frag${lv.need !== null && lv.into >= lv.need ? ' plena' : ''}`);
  box.style.setProperty('--c', RARS[r].color);
  if (amb) box.append(iconEl(`frag${r}`, 20));
  const bar = el('div', 'barra');
  const fill = el('i');
  fill.style.width = `${lv.need === null ? 100 : Math.min(100, Math.round((lv.into / lv.need) * 100))}%`;
  bar.append(fill, el('b', null, lv.need === null ? 'Màxim' : `${lv.into}/${lv.need}`));
  box.append(bar);
  return box;
}

// El nom, en una sola línia: els llargs (Metge de la pesta), una mica més petits perquè hi càpiguen sencers
const nomEl = (id) => el('span', tr(HEROES[id].name).length > 13 ? 'nom llarg' : 'nom', HEROES[id].name);

// ---------- La graella ----------

function casella(c, id) {
  const { save } = c.o;
  const r = rarDe(id);
  const lv = META.heroLevel(save, id);
  const b = el('button', `carta heroi r${r}${save.hero === id ? ' triat' : ''}${lv.open ? '' : ' tancat'}${META.canLevel(save, id) ? ' puja' : ''}`);
  b.type = 'button';
  b.dataset.id = id;
  b.setAttribute('aria-label', put(`${tr(HEROES[id].name)}, ${tr(RARS[r].name)}, ${lv.open ? T('Nivell {n}', { n: lv.level }) : T('{a} de {b} fragments', { a: lv.into, b: lv.need })}`));
  const quadre = el('div', 'quadre');
  frame(quadre, { fill: null, inner: false, marc: MARC_RAR[r], seed: 5 + r }); // el marc va per sobre del retrat
  const dins = el('div', 'dins-quadre');
  dins.style.background = FONS[r];
  dins.append(bustEl(id, 98));
  quadre.append(dins);
  if (lv.open) quadre.append(rombeEl(lv.level, r));
  else quadre.append(iconEl('lock', 27)); // a la cantonada: al mig li tapava la cara
  if (save.hero === id) quadre.append(iconEl('check', 24));
  else if (META.canLevel(save, id)) quadre.append(el('i', 'avis-puja'));
  b.append(quadre, nomEl(id), barraFrag(lv, r, false));
  b.addEventListener('click', () => {
    A.play('tap');
    fitxa(c, id);
  });
  return b;
}

export function herois(c) {
  const { save } = c.o;
  const cap = el('div', 'cap');
  cap.append(el('h2', 'titol', 'Herois'), el('p', 'sub', T('En tens {a} de {b}. Els fragments, a les gerres.', { a: save.heroes.length, b: META.HERO_IDS.length })));
  const list = el('div', 'rotlle galeria');
  RARS.forEach((d, r) => {
    const L = META.HERO_IDS.filter((id) => rarDe(id) === r);
    if (!L.length) return;
    const h = el('h3', 'raresa', d.name);
    h.style.setProperty('--c', d.color);
    const g = el('div', 'graella');
    for (const id of L) g.append(casella(c, id));
    list.append(h, g);
  });
  c.mid.append(cap, list);
  return list;
}

// ---------- La fitxa ----------

// Un text amb les xifres marcades
export function ambXifres(t, cls) {
  const e = el('span', cls);
  for (const [i, s] of t.split(/(\d+(?:[.,]\d+)?(?:[\s\u00a0]?%)?)/).entries()) if (s) e.append(i % 2 ? el('b', 'xf', put(s)) : s);
  return e;
}
const dada = (icon, nom, val) => {
  const d = el('div', 'dada');
  const v = el('b');
  if (typeof val === 'string') v.textContent = val;
  else v.append(val);
  d.append(iconEl(icon, 19), el('span', null, nom), v);
  return d;
};
// Un capítol de la fitxa: què és, la icona, el nom i què fa
function efecte(que, icon, nom, text) {
  const f = el('div', 'efecte');
  const tx = el('div', 'tx');
  tx.append(el('i', 'que', que), el('b', 'nom', nom), text);
  f.append(iconEl(icon, 40), tx);
  return f;
}

export function fitxa(c, id, fresc = null) {
  const { save } = c.o;
  const h = HEROES[id];
  const r = rarDe(id);
  const lv = META.heroLevel(save, id);
  const st = alEixam(id, lv.level, META.metaOf(save));
  const d = TRETS[id];
  const torna = () => {
    close();
    hubRefresh();
  };
  const body = el('div', 'cos fitxa-heroi');
  body.style.setProperty('--c', RARS[r].color);

  const dalt = el('div', `targeta r${r}${lv.open ? '' : ' tancada'}${fresc ? ' puja' : ''}`);
  frame(dalt, { fill: FONS[r], inner: false, marc: MARC_RAR[r], seed: 11 + r });
  const tanca = el('button', 'tanca');
  tanca.type = 'button';
  tanca.setAttribute('aria-label', tr('Torna'));
  tanca.append(el('i'));
  tanca.addEventListener('click', () => {
    A.play('tap');
    torna();
  });
  const nom = el('div', 'capsal');
  nom.append(lv.open ? rombeEl(lv.level, r, 'gros') : iconEl('lock', 34), el('h2', 'titol', h.name));
  const mig = el('div', 'mig-fitxa');
  const esq = el('div', 'numeros-heroi');
  const cors = el('span', 'cors');
  for (let i = 0; i < st.hp / 2; i++) cors.append(iconEl('heart', 14));
  const pct = (x) => T('{n} %', { n: num(Math.round(x * 100)) });
  esq.append(
    barraFrag(lv, r),
    dada('m_vida', 'Vida', cors),
    dada('m_forca', 'Força', pct(st.power)),
    dada('botes', 'Velocitat', pct(d.pas)),
    dada('tr_ullal', 'Crítics', pct(st.crit)),
  );
  const fig = el('div', 'fig-fitxa');
  fig.append(figuraEl(id, 128, 146));
  if (VESTITS.delHeroi(id).length) fig.append(aspectes(c, id, lv.open));
  mig.append(esq, fig);
  const surt = ARTEFACTES[INICI[id]];
  dalt.append(
    el('span', 'etiqueta', RARS[r].name), tanca, nom, mig, el('i', 'ratlla'),
    efecte('Surt amb', INICI[id], put(`${tr(surt.name)}${st.inici > 1 ? ' II' : ''}`), el('span', 'desc', surt.desc)),
    efecte('Efecte d’heroi', d.icon, put(`${tr(d.name)}${['', ' II', ' III', ' IV'][st.rank]}`), ambXifres(tretDiu(id, st.rank, num), 'desc')),
  );

  // Què dona cada nivell
  const baix = el('div', 'targeta escala');
  frame(baix, { fill: '#17161b', inner: false, line: 1.2, seed: 29 });
  baix.append(el('h3', null, 'Cada nivell'));
  const llista = el('div', 'llista');
  for (let n = 2; n <= HERO_MAX; n++) {
    const p = premiEixam(id, n, (x) => num(x));
    const fet = lv.open && lv.level >= n;
    const f = el('div', `fila-nv${fet ? ' fet' : ''}${lv.open && lv.level === n - 1 ? ' ara' : ''}`);
    const tx = el('span', 'tx');
    // El tret i què mesura ja surten de les taules en l'idioma del joc
    tx.append(el('span', null, p.text ? T(p.text, { ...p.x, nom: p.nom && tr(p.nom) }) : put(`${tr(p.nom)} ${p.grau}`)));
    if (p.sub) tx.append(el('small', null, put(tr(p.sub).replace('{a}', p.x.a))));
    f.append(rombeEl(n, r, fet ? 'petit' : 'petit buit'), iconEl(p.icon, 24), tx);
    if (fet) f.append(iconEl('check', 18));
    llista.append(f);
  }
  baix.append(llista);

  const peu = el('div', 'peu-fitxa');
  if (lv.open) {
    const triat = save.hero === id;
    const tria = button(triat ? 'Triat' : 'Tria', () => {
      if (triat) return;
      META.pickHero(save, id);
      A.play('pick');
      c.o.onChange('hero', null);
      torna();
    }, `tria${triat ? ' ja' : ''}`);
    peu.append(tria);
    if (lv.need !== null) {
      const up = button('Puja de nivell', () => {
        const g = META.levelUp(save, id);
        if (!g) {
          shake(up);
          return;
        }
        A.play('fusio');
        c.o.onChange('nivell', id);
        fitxa(c, id, g);
      }, `puja${META.canLevel(save, id) ? ' pot' : ''}`);
      up.append(iconEl(fragIcon(id), 20), el('b', null, String(lv.need)));
      peu.append(up);
    }
  } else {
    const falta = lv.need - lv.into;
    const p = el('p', 'falten');
    p.append(iconEl(fragIcon(id), 22), el('span', null, falta === 1 ? 'Falta 1 fragment per tenir-lo' : T('Falten {n} fragments per tenir-lo', { n: falta })));
    if (h.especial) p.lastChild.append(el('small', null, 'Només surt de les gerres especials'));
    peu.append(p, button('Gerres', () => {
      close();
      hubOpen('botiga', 'gerres');
    }, 'puja pot'));
  }
  body.append(dalt, baix, masteryRow(c, id, () => fitxa(c, id)), peu);
  show(body, 'ple').back = torna;
  // La llista s'obre pel nivell que ve
  const ara = llista.querySelector('.ara');
  if (ara) llista.scrollTop = Math.max(0, ara.offsetTop - llista.offsetTop - ara.offsetHeight);
}

// ---------- El que surt d'un cofre ----------

// Els fragments, un al costat de l'altre: cada un amb quants n'han sortit i com queda la barra. L: el que torna `dona`, a fragments.js, per a cada heroi
export function fragments(L, mida = L.length > 3 ? 76 : 92) {
  const box = el('div', `fragments n${L.length}`);
  L.forEach((x, i) => {
    const r = rarDe(x.id);
    const t = el('div', `frag-surt r${r}${x.nou ? ' nou' : ''}`);
    t.style.setProperty('--c', RARS[r].color);
    t.style.setProperty('--i', i);
    const ve = el('div', 'vidre');
    ve.dataset.que = `frag:${x.id}`;
    ve.append(fragmentEl(x.id, mida), el('b', 'mes', `+${x.n}`));
    t.append(ve, nomEl(x.id), x.nou ? el('b', 'es-nou', 'Nou!') : barraFrag({ into: x.ara, need: x.calen }, r, false));
    box.append(t);
  });
  return box;
}

// Un heroi que s'acaba d'obrir: tot el plafó és seu
// Els aspectes d'un heroi, sota de la figura: el de sempre i els altres. Es toca per posar-se'l; dels que no es tenen, es diu on són
function aspectes(c, id, obert) {
  const { save } = c.o;
  const fila = el('div', 'aspectes');
  const ara = VESTITS.quinDuu(save, id);
  for (const v of [null, ...VESTITS.delHeroi(id)]) {
    const te = !v || VESTITS.te(save, v);
    const b = el('button', `aspecte${v === ara ? ' triat' : ''}${te ? '' : ' tancat'}`);
    b.type = 'button';
    b.dataset.vestit = v || 'seu';
    b.setAttribute('aria-label', v ? tr(VESTITS.VESTITS[v].name) : tr('Aspecte de sempre'));
    b.append(bustEl(v || id, 32, true));
    if (!te) b.append(iconEl('lock', 14));
    b.addEventListener('click', () => {
      if (te && obert && v !== ara) {
        VESTITS.posa(save, id, v);
        A.play('pick');
        c.o.onChange('hero', null);
        fitxa(c, id);
      } else if (!te) {
        A.play('tap');
        const cos = el('div');
        cos.append(el('p', 'on', 'On es troba'), el('p', null, VESTITS.VESTITS[v].on));
        fitxaDamunt(b.closest('.cos'), { petit: 'Aspecte', nom: VESTITS.VESTITS[v].name, figura: figuraEl(id, 104, 118, v), cos, sola: true });
      }
    });
    fila.append(b);
  }
  return fila;
}
// Un aspecte acabat de guanyar: l'heroi ja el duu posat
export function vestitNou(v, segueix) {
  const d = VESTITS.VESTITS[v];
  const r = rarDe(d.heroi);
  const body = el('div', 'cos heroi-nou');
  body.style.setProperty('--c', RARS[r].color);
  const escena = el('div', 'escena-nou');
  escena.append(el('i', 'claror'), figuraEl(d.heroi, 230, 250, v));
  body.append(el('p', 'dalt-nou', 'Aspecte nou!'), escena, el('h2', 'titol gran', d.name), el('p', 'desc', 'Ja el duu posat. Es canvia a la fitxa de l’heroi.'));
  const peu = el('div', 'peu-fitxa');
  peu.append(button('Continua', segueix, 'tria'));
  body.append(peu);
  show(body, 'ple').back = segueix;
  A.play('fusio');
}

export function heroiNou(c, x, segueix) {
  const { save } = c.o;
  const { id } = x;
  const r = rarDe(id);
  const d = TRETS[id];
  const body = el('div', 'cos heroi-nou');
  body.style.setProperty('--c', RARS[r].color);
  const escena = el('div', 'escena-nou');
  escena.append(el('i', 'claror'));
  if (!ACC.calm) for (let i = 0; i < 7; i++) escena.append(Object.assign(el('i', 'tros'), { style: `--a:${(i * 360) / 7 + 12}deg` }));
  escena.append(figuraEl(id, 230, 250));
  body.append(
    el('p', 'dalt-nou', 'Heroi nou!'), escena, el('h2', 'titol gran', HEROES[id].name), el('span', 'etiqueta', RARS[r].name),
    efecte('Efecte d’heroi', d.icon, d.name, ambXifres(tretDiu(id, 0, num), 'desc')),
    efecte('Surt amb', INICI[id], ARTEFACTES[INICI[id]].name, el('span', 'desc', ARTEFACTES[INICI[id]].desc)),
  );
  const peu = el('div', 'peu-fitxa');
  peu.append(button('Juga-hi', () => {
    META.pickHero(save, id);
    c.o.onChange('hero', null);
    segueix();
  }, 'puja pot'), button('Continua', segueix, 'tria'));
  body.append(peu);
  show(body, 'ple').back = segueix;
  A.play('fusio');
}
