// i18n.js — idiomes. El principal és l'anglès: és el que surt si el telèfon va en un idioma que no tenim. Els textos s'escriuen en català, i el text en català
// fa de clau: `TEXTS[català] = [castellà, anglès, coreà]` (a lang.js).
// Tres maneres d'arribar-hi:
//  · tr(text): cerca exacta. La fan servir els punts on el text arriba a la pantalla (el() i button() de ui.js,
//    els textos del canvas), així que un literal fix no cal tocar-lo.
//  · T('Zona {n} de {total}', { n, total }): per als textos que es componen. Es tradueix la plantilla i després s'omple.
//  · tables(...): les taules de dades (herois, relíquies, enemics…) es tradueixen al seu lloc en canviar d'idioma,
//    i tothom que les llegeix ja les troba traduïdes.
import { TEXTS } from './lang.js';

export const LANGS = [['en', 'English'], ['es', 'Castellano'], ['ca', 'Català'], ['ko', '한국어']];
export const hiEs = (codi) => LANGS.some(([c]) => c === codi);
const COL = { es: 0, en: 1, ko: 2 };
let lang = 'ca';
const made = new Set(); // textos que ja han sortit traduïts (per no donar-los per pendents)
const pending = new Set(); // textos que han arribat a la pantalla sense traducció

// L'idioma que toca segons els del telèfon: el primer que tinguem; si no n'hi ha cap, anglès
export function pick(langs) {
  for (const l of langs || []) {
    const c = String(l).slice(0, 2).toLowerCase();
    if (hiEs(c)) return c;
    if (c === 'gl' || c === 'eu') return 'es';
  }
  return 'en';
}

const wordy = (s) => /[a-zà-ÿ]{2,}/i.test(s);
// Textos que es diuen d'una altra manera segons els ajustos (els que parlen d'un color, amb el mode per a daltònics)
let alias = null;
export function setAlias(map) {
  alias = map;
  apply();
}
const said = (text) => (alias && alias[text]) || text;
const find = (text) => {
  const t = TEXTS[said(text)];
  return t ? t[COL[lang]] : null;
};

export function tr(text) {
  if (typeof text !== 'string') return text;
  if (lang === 'ca') return said(text);
  const t = find(text);
  if (t != null) {
    made.add(t);
    return t;
  }
  if (wordy(text) && !made.has(text)) pending.add(text);
  return text;
}

export function T(text, vals) {
  let s = lang === 'ca' ? said(text) : find(text);
  if (s == null) {
    pending.add(text);
    s = text;
  }
  if (vals) s = s.replace(/\{(\w+)\}/g, (m, k) => (vals[k] != null ? vals[k] : m));
  if (lang === 'ko') s = particules(s);
  if (lang !== 'ca') made.add(s);
  return s;
}

// Les partícules del coreà canvien segons si la paraula del davant acaba en consonant, i aquí la paraula hi arriba en omplir el forat: el text porta les dues
// formes, «{name}을(를)», i se'n queda la que toca. Un nombre compta com es llegeix (영, 일, 이…)
const DUES = /(\S)([”’»)\]]*)(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|과\(와\)|와\(과\)|\(으\)로|\(이\))/g;
const PARELLA = { 을: '을를', 를: '을를', 이: '이가', 가: '이가', 은: '은는', 는: '은는', 과: '과와', 와: '과와' };
function cua(c) {
  const n = c.charCodeAt(0);
  if (n >= 0xac00 && n <= 0xd7a3) return (n - 0xac00) % 28; // 0: acaba en vocal; 8: en ㄹ
  return { 0: 21, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8 }[c] || (/[lmnr]/i.test(c) ? 8 : 0);
}
export const particules = (s) => s.replace(DUES, (_, c, tanca, p) => {
  const q = cua(c);
  const que = p === '(으)로' ? (q && q !== 8 ? '으로' : '로') : p === '(이)' ? (q ? '이' : '') : PARELLA[p[0]][q ? 0 : 1];
  return c + tanca + que;
});

// ---------- Taules ----------
const roots = [];
const orig = new WeakMap(); // objecte → { clau: text original }
const SKIP = new Set(['id', 'icon', 'theme', 'type', 'kind', 'sprite', 'amb', 'voice', 'beat', 'hero', 'set', 'zoneId', 'key', 'color', 'art']);
const TEXTY = new Set(['warn', 'name', 'up', 'skillName', 'skillDesc', 'tap', 'desc', 'now', 'text', 'hint', 'curse', 'sub', 'to', 'zone', 'list', 'title', 'stat', 'curt', 'tret']);

// Una sola paraula en minúscules és sempre un identificador, també quan és una paraula que es tradueix: el cofre «or», per exemple
const ID = /^[a-z0-9_]+$/;

export function tables(...list) {
  for (const r of list) if (r && typeof r === 'object' && !roots.includes(r)) roots.push(r);
  apply();
}

function apply() {
  const seen = new Set();
  const walk = (o, texty) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    for (const k of Object.keys(o)) {
      const v = o[k];
      const isText = texty || TEXTY.has(k);
      if (typeof v === 'string' || (orig.has(o) && k in orig.get(o))) {
        if (SKIP.has(k)) continue;
        let keep = orig.get(o);
        const src = keep && k in keep ? keep[k] : v;
        if (typeof src !== 'string' || ID.test(src)) continue;
        const t = TEXTS[said(src)];
        if (!t) {
          // A les llistes hi ha identificadors en minúscula («rata», «bolet»): no són text
          if (lang !== 'ca' && isText && wordy(src) && (!Array.isArray(o) || /\s|^[A-ZÀ-Ý]/.test(src))) pending.add(src);
          continue;
        }
        if (!keep) orig.set(o, (keep = {}));
        keep[k] = src;
        const out = lang === 'ca' ? said(src) : t[COL[lang]];
        if (lang !== 'ca') made.add(out);
        try {
          o[k] = out;
        } catch (e) {
          /* propietat de només lectura: es queda en català */
        }
      } else if (v && typeof v === 'object' && k !== 'peces') walk(v, Array.isArray(o) ? texty : TEXTY.has(k));
    }
  };
  for (const r of roots) walk(r, r.__text === true);
}

// Un text fet només de trossos que ja surten traduïts
export const put = (s) => {
  made.add(s);
  return s;
};

export function setLang(l) {
  lang = hiEs(l) ? l : 'en';
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  apply();
  return lang;
}
export const getLang = () => lang;
// Un nombre amb la coma o el punt que toqui: num(1.5) → «1,5» o «1.5»; num(2000) → «2.000» o «2,000»
export const num = (n, dec) => {
  const s = dec != null ? n.toFixed(dec) : String(n);
  const [i, d] = s.split('.');
  const [k, p] = lang === 'en' || lang === 'ko' ? [',', '.'] : ['.', ','];
  return i.replace(/\B(?=(\d{3})+$)/g, k) + (d ? p + d : '');
};
// Per a les proves: textos que han arribat a la pantalla sense traducció
export const missing = () => [...pending];
