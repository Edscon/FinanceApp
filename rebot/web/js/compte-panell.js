// compte-panell.js — qui juga, a la pantalla: l'entrada del primer dia (de convidat o amb el compte de Google), el compte, amb el nom, el codi i els números de tot
// el que s'ha fet, i la finestra per convidar amics. Les regles són a compte.js, i el que surt del joc cap enfora, a connexio.js.
import { el, button, frame, iconEl, caraEl, show, close, root, hubRefresh, seccio } from './ui.js';
import { finestra, creu } from './mapes-panell.js';
import { imatgeEl } from './imatges.js';
import { figura } from './rang-panell.js';
import { aconseguits, caixaPremi } from './monedes-panell.js';
import { explica } from './que-es.js';
import { MONEDES } from './monedes.js';
import { HEROES } from './data.js';
import { caraDe } from './cares.js';
import { rarDe, RARS } from './herois.js';
import { NITS, RUTA, PASSOS } from './eixam-dades.js';
import { poder } from './poder.js';
import * as COMPTE from './compte.js';
import * as CONNEXIO from './connexio.js';
import { delNuvol } from './serveis.js';
import * as RANG from './rang.js';
import { T, tr, num, put, LANGS, getLang } from './i18n.js';
import * as A from './audio.js';

const BOTIGA = 'https://play.google.com/store/apps/details?id=app.rebot.joc';
const TARD = 'S’obrirà quan el joc sigui a Google Play.';
const text = (b) => b.querySelector('span'); // el text d'un botó
const minuts = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// Demana el compte de Google i, si s'hi entra, en posa el nom. fi(si s'hi ha entrat)
function ambGoogle(save, b, fi) {
  b.disabled = true;
  b.classList.add('espera');
  CONNEXIO.entra().then(async (r) => {
    if (r) {
      COMPTE.entra(save, 'google', r.nom);
      await delNuvol(); // potser hi té una partida d'un altre mòbil
    }
    b.disabled = false;
    b.classList.remove('espera');
    fi(!!r);
  });
}

// ---------- L'entrada ----------

// El primer cop que s'obre el joc: el nom a dalt, l'heroi al mig i, a baix, com s'hi vol entrar. onLang(codi) en canvia la llengua, i onFet() porta a l'inici
export function entrada({ save, onLang, onFet }) {
  const node = el('div', 'entrada');
  const marca = imatgeEl('titol', 'marca');
  marca.alt = 'Rebot';
  const peu = el('div', 'peu-entrada');
  const fora = () => {
    node.classList.add('fora');
    node.style.pointerEvents = 'none';
    setTimeout(() => node.remove(), 320);
    onFet();
  };
  const convidat = button('Entra com a convidat', () => {
    COMPTE.entra(save, 'convidat');
    fora();
  }, 'baixa', { fill: '#3a3236', marc: 'or' });
  const google = button('Entra amb Google', () => ambGoogle(save, google, (be) => (be ? fora() : (nota.textContent = tr('No s’hi ha pogut entrar. Torna-ho a provar.')))), 'amb-google', { fill: '#24232a', inner: '#8d857b', line: 1.4, shade: 0.18, light: 0.05 });
  const nota = el('p', null, CONNEXIO.hiEs() ? 'Amb el compte, la partida et segueix a qualsevol mòbil.' : TARD);
  google.disabled = !CONNEXIO.hiEs();
  const llengues = el('div', 'llengues');
  for (const [codi, nom] of LANGS) {
    const b = el('button', codi === getLang() ? 'ara' : null);
    b.type = 'button';
    b.append(put(nom));
    b.addEventListener('click', () => {
      if (codi === getLang()) return;
      A.play('tab');
      node.remove();
      onLang(codi);
    });
    llengues.append(b);
  }
  peu.append(convidat, google, nota, llengues);
  node.append(marca, peu);
  root().append(node);
  return node;
}

// ---------- Escriure ----------

// Una finestreta amb un camp per escriure-hi. mira(text) retorna '' si val, o el que s'ha de dir si no; fet(text) el fa servir, i pot trigar (una promesa que diu '' o què ha fallat)
function escriu({ titol, valor = '', max, com = 'text', boto, nota, mira, fet, torna }) {
  const body = el('div', 'cos escriu');
  const f = el('form', 'fitxa-escriu');
  frame(f, { fill: '#1b1a20', inner: '#6d665f', line: 2, shade: 0.12, light: 0.03, seed: 41 });
  const camp = el('input');
  Object.assign(camp, { type: 'text', value: valor, maxLength: max, autocomplete: 'off', spellcheck: false });
  camp.setAttribute('autocapitalize', com === 'codi' ? 'characters' : 'words');
  camp.setAttribute('enterkeyhint', 'done');
  camp.setAttribute('aria-label', tr(titol));
  const avis = el('p', 'nota', nota);
  const diu = (text) => {
    avis.textContent = tr(text);
    avis.classList.add('mal');
    A.play('deny');
  };
  const va = async (e) => {
    if (e) e.preventDefault();
    const mal = mira(camp.value);
    if (mal) return diu(mal);
    camp.blur();
    ok.disabled = true;
    const falla = await fet(camp.value);
    ok.disabled = false;
    if (falla) diu(falla);
    return null;
  };
  const ok = button(boto, () => va(), 'petit', { fill: '#3a3236', marc: 'or' });
  f.addEventListener('submit', va);
  f.append(el('h2', null, titol), camp, avis, ok, creu(torna));
  body.append(f);
  show(body, 'finestres dalt-de-tot').back = torna;
  setTimeout(() => {
    if (!camp.isConnected) return;
    camp.focus();
    camp.select();
  }, 60);
}

function canviaNom(c) {
  escriu({
    titol: 'El teu nom',
    valor: c.o.save.compte.nom,
    max: COMPTE.NOM_MAX,
    boto: 'Desa',
    nota: T('De {a} a {b} lletres o xifres. És el que es veu al rànquing.', { a: COMPTE.NOM_MIN, b: COMPTE.NOM_MAX }),
    mira: (x) => (COMPTE.nomBe(x) ? '' : T('Ha de tenir de {a} a {b} lletres o xifres.', { a: COMPTE.NOM_MIN, b: COMPTE.NOM_MAX })),
    fet: (x) => {
      COMPTE.canviaNom(c.o.save, x);
      c.o.onChange('compte');
      close();
      hubRefresh();
      return '';
    },
    torna: () => close(),
  });
}

// ---------- El compte ----------

const copiat = (b) => {
  A.play('pick');
  const x = text(b);
  x.textContent = tr('Copiat');
  setTimeout(() => (x.textContent = tr('Copia')), 1400);
};
// El codi propi, amb el botó de copiar-lo
export function elCodi(save) {
  const row = el('div', 'el-codi');
  const b = button('Copia', () => CONNEXIO.posaAlRetalls(COMPTE.mostraCodi(save.compte.codi)).then((be) => be && copiat(b)), 'petit');
  row.append(el('b', null, put(COMPTE.mostraCodi(save.compte.codi))), b);
  return row;
}

export function compte(c) {
  const { save } = c.o;
  const q = save.compte;
  const { node, list } = finestra('El teu compte', null, 'tria de-compte', () => c.obre(null));
  const cap = el('div', 'cap-compte');
  const tx = el('div', 'tx');
  const nom = el('button', 'nom-compte');
  nom.type = 'button';
  nom.setAttribute('aria-label', put(`${tr('Canvia el nom')}: ${q.nom}`));
  nom.append(el('b', null, put(q.nom)), iconEl('tr_ploma', 24));
  nom.addEventListener('click', () => {
    A.play('tap');
    canviaNom(c);
  });
  const p = el('div', 'poder');
  p.append(iconEl('a_espasa', 22), el('b', null, num(poder(save))), el('span', null, 'Poder'));
  tx.append(nom, p, el('small', null, 'Hi compten el nivell de l’heroi, les millores i l’equip que porta.'));
  cap.append(caraEl(caraDe(save.hero), 74, 'or'), tx);
  list.append(cap);

  const fitxa = (cls, ...que) => {
    const b = el('div', `resum ${cls}`);
    frame(b, { fill: '#1c1b21', seed: 60 + cls.length });
    b.append(...que);
    return b;
  };
  const com = el('div', 'fila');
  com.append(el('span', null, 'Hi entres'), el('b', null, q.com === 'google' ? 'Amb Google' : 'Com a convidat'));
  const on = el('div', 'fila');
  on.append(el('span', null, 'La partida es guarda'), el('b', null, q.com === 'google' ? 'Al compte de Google' : 'En aquest mòbil'));
  const dades = [com, on];
  if (q.com !== 'google') {
    const g = button('Entra amb Google', () => ambGoogle(save, g, (be) => {
      if (be) c.o.onChange('compte');
      hubRefresh();
    }), 'petit amb-google');
    g.disabled = !CONNEXIO.hiEs();
    dades.push(g, el('p', 'nota', CONNEXIO.hiEs() ? 'Amb el compte, la partida et segueix a qualsevol mòbil.' : TARD));
  }
  if (CONNEXIO.teCopia()) dades.push(el('p', 'nota', 'Si el mòbil fa còpies de seguretat, Android en guarda una de la partida.'));
  list.append(fitxa('com-entres', ...dades));
  list.append(seccio('El teu codi', 'Per convidar gent al joc.'), elCodi(save));

  const L = RANG.meves(save);
  if (L.length) {
    const files = L.map((r) => {
      const row = el('div', 'fila viatge');
      const qui = el('span', 'qui');
      if (r.h) qui.append(caraEl(caraDe(r.h), 30));
      qui.append(el('span', null, put([r.m >= PASSOS ? T('Acabat en {t}', { t: minuts(r.t) }) : tr(NITS[r.a || RUTA[Math.min(r.m, PASSOS - 1)]].name), r.l > 1 ? T('nivell {n}', { n: r.l }) : ''].filter(Boolean).join(' · '))));
      const pt = el('b', null, num(r.p));
      if (r.g) pt.prepend(iconEl(`grau${r.g}`, 20)); // amb quina dificultat, si no és la primera
      row.append(qui, pt);
      return row;
    });
    list.append(seccio('Els teus millors viatges', ''), fitxa('viatges', ...files));
  }
  list.append(seccio('Els teus números', 'Tot el que has fet fins ara.'), fitxa('de-numeros', ...c.o.stats().map(([label, value]) => {
    const row = el('div', 'fila');
    row.append(el('span', null, label), el('b', null, typeof value === 'number' ? num(value) : value));
    return row;
  })));
  c.mid.append(node);
  return list;
}

// ---------- Els amics ----------

// La icona d'un premi, quants n'hi ha, com es diu i quina moneda és
function icPremi(p, mida) {
  const k = Object.keys(MONEDES).find((x) => p[x]);
  return [iconEl(MONEDES[k].icon, mida), p[k], MONEDES[k].name, k];
}

const TREUEN = ['escuder', 'fanaler', 'abellaire']; // els que treuen el cap per sobre de la finestra

export function amics(c) {
  const { save } = c.o;
  const q = save.compte;
  const obert = CONNEXIO.hiHaAmics();
  const node = el('div', 'amics');
  const body = el('div', 'cos');
  body.append(node);
  const colla = el('div', 'colla');
  TREUEN.forEach((id, i) => {
    const cv = figura(id, 170, 170);
    cv.className = `q${i}`;
    colla.append(cv);
  });
  const f = el('div', 'fitxa-amics');
  frame(f, { fill: '#1b1a20', inner: '#6d5a4c', line: 2.2, shade: 0.12, light: 0.03, seed: 83 });
  const placa = el('div', 'nom-placa');
  frame(placa, { fill: '#141318', inner: '#8d857b', line: 1.6, seed: 84 });
  placa.append(el('h2', null, 'Convida amics'));

  const grid = el('div', 'premis-amics');
  for (const p of COMPTE.premis(save)) {
    const b = el('button', `premi-amic${p.fet && !p.cobrat ? ' a-punt' : ''}${p.cobrat ? ' cobrat' : ''}`);
    b.type = 'button';
    frame(b, { fill: '#141318', inner: p.fet && !p.cobrat ? '#c9973c' : '#4a4650', line: 1.5, seed: 85 + p.i });
    const [icona, n, nom, que] = icPremi(p, 42);
    const caixa = caixaPremi(icona, n, 74, que);
    b.append(caixa, el('b', 'fan', put(`${p.fets}/${p.n}`)), el('i', 'avis'));
    b.setAttribute('aria-label', put(`${n} ${tr(nom)} · ${p.fets}/${p.n}`));
    b.classList.toggle('tancat', !p.fet || p.cobrat);
    b.addEventListener('click', () => {
      const g = COMPTE.cobra(save, p.i);
      if (!g) {
        A.play('tap');
        return explica(save, caixa);
      }
      c.cap.rete(g);
      c.o.onChange('premi');
      hubRefresh();
      aconseguits(g, { nota: T('Per {n} amics convidats.', { n: p.n }), onClose: () => {
        c.cap.compta();
        amics(c);
      } });
    });
    grid.append(b);
  }
  const gent = el('p', 'gent', T('Amics que han fet servir el teu codi: {n}', { n: q.n }));
  const botons = el('div', 'botons');
  const convida = button('Convida', () => CONNEXIO.comparteix(T('Juga amb mi a Rebot! Posa-hi el meu codi, {codi}, i t’enduràs {n} safirs. {url}', { codi: COMPTE.mostraCodi(q.codi), n: COMPTE.PER_CODI.safirs, url: `${BOTIGA}&referrer=${q.codi}` })).then((r) => r === 'copiat' && (nota.textContent = tr('S’ha copiat l’enllaç. Enganxa’l on vulguis.'))), 'petit', { fill: '#3a3236', marc: 'or' });
  const posa = button('Posa un codi', () => posaCodi(c), 'petit');
  const extra = el('span', 'extra');
  extra.append(iconEl('safir', 17), el('b', null, put(`+${COMPTE.PER_CODI.safirs}`)));
  if (q.de) text(posa).textContent = tr('Codi posat');
  else posa.append(extra);
  convida.disabled = !obert;
  posa.disabled = !obert || !!q.de;
  botons.append(convida, posa);
  const nota = el('p', 'nota', obert ? 'Un amic compta quan obre el joc i hi posa el teu codi.' : TARD);
  f.append(grid, el('p', 'el-teu', 'El teu codi'), elCodi(save), gent, botons, nota, creu(() => close()));
  node.append(colla, f, placa);
  const v = show(body, 'finestres');
  v.back = () => close();
  // Pot ser que n'hi hagi de nous
  if (obert) CONNEXIO.amics(q.codi).then((r) => {
    if (!r || r.n <= q.n) return;
    q.n = r.n;
    c.o.onChange('compte');
    hubRefresh();
    if (v.isConnected) amics(c);
  });
}

const PER_QUE = { ja: 'Ja has posat el codi d’un amic.', mal: 'Aquest codi no és bo. Mira si està ben copiat.', teu: 'Aquest codi és el teu.' };
function posaCodi(c) {
  const { save } = c.o;
  escriu({
    titol: 'El codi d’un amic',
    max: 12,
    com: 'codi',
    boto: 'Accepta',
    nota: 'Només se’n pot posar un.',
    mira: (x) => PER_QUE[COMPTE.perQueNo(save, x)] || '',
    fet: async (x) => {
      const r = await CONNEXIO.codi(COMPTE.codiBe(x));
      if (!r) return 'No hi ha connexió. Torna-ho a provar.';
      if (!r.be) return PER_QUE.mal;
      const g = COMPTE.posaCodi(save, x);
      c.cap.rete(g);
      c.o.onChange('premi');
      hubRefresh();
      aconseguits(g, { nota: 'Gràcies per venir de part d’un amic.', onClose: () => {
        c.cap.compta();
        amics(c);
      } });
      return '';
    },
    torna: () => amics(c),
  });
}

// ---------- A la capçalera ----------

// Qui juga: la cara de l'heroi, el nom i el poder. Retorna { node, refresca }
export function perfil(save, onQui) {
  const node = el('button', 'perfil');
  node.type = 'button';
  node.dataset.va = 'compte';
  const cara = el('span', 'la-cara');
  const nom = el('b', 'nom');
  const p = el('span', 'poder');
  const n = el('b');
  p.append(iconEl('a_espasa', 17), n);
  const tx = el('span', 'tx');
  tx.append(nom, p);
  node.append(cara, tx);
  node.addEventListener('click', () => {
    A.play('tap');
    onQui();
  });
  let qui = null;
  const refresca = () => {
    const id = caraDe(save.hero);
    if (id !== qui) cara.replaceChildren(caraEl(id, 42, ['ferro', 'esmalt', 'esmalt', 'or'][rarDe(save.hero)]));
    qui = id;
    nom.textContent = save.compte.nom;
    nom.classList.toggle('llarg', [...save.compte.nom].length > 11);
    const x = num(poder(save));
    n.textContent = x;
    node.setAttribute('aria-label', put(`${save.compte.nom} · ${tr('Poder')}: ${x} · ${tr(HEROES[save.hero].name)}, ${tr(RARS[rarDe(save.hero)].name)}`));
  };
  return { node, refresca };
}
