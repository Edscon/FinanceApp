// i18n.js — idiomes. El text en català fa de clau: `TEXTS[català] = [castellà, anglès]` (a lang.js).
// Tres maneres d'arribar-hi:
//  · tr(text): cerca exacta. La fan servir els punts on el text arriba a la pantalla (el() i button() de ui.js,
//    els textos del canvas), així que un literal fix no cal tocar-lo.
//  · T('Zona {n} de {total}', { n, total }): per als textos que es componen. Es tradueix la plantilla i després s'omple.
//  · tables(...): les taules de dades (herois, relíquies, enemics…) es tradueixen al seu lloc en canviar d'idioma,
//    i tothom que les llegeix ja les troba traduïdes.
import { TEXTS } from './lang.js';

export const LANGS = [['ca', 'Català'], ['es', 'Castellano'], ['en', 'English']];
const COL = { es: 0, en: 1 };
let lang = 'ca';
const made = new Set(); // textos que ja han sortit traduïts (per no donar-los per pendents)
const pending = new Set(); // textos que han arribat a la pantalla sense traducció

// L'idioma que toca segons els del telèfon: el primer que tinguem; si no n'hi ha cap, anglès
export function pick(langs) {
  for (const l of langs || []) {
    const c = String(l).slice(0, 2).toLowerCase();
    if (COL[c] != null || c === 'ca') return c;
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
  if (lang !== 'ca') made.add(s);
  return s;
}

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
  lang = l === 'es' || l === 'en' ? l : 'ca';
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  apply();
  return lang;
}
export const getLang = () => lang;
// Un nombre amb la coma o el punt que toqui: num(1.5) → «1,5» o «1.5»; num(2000) → «2.000» o «2,000»
export const num = (n, dec) => {
  const s = dec != null ? n.toFixed(dec) : String(n);
  const [i, d] = s.split('.');
  const [k, p] = lang === 'en' ? [',', '.'] : ['.', ','];
  return i.replace(/\B(?=(\d{3})+$)/g, k) + (d ? p + d : '');
};
// Per a les proves: textos que han arribat a la pantalla sense traducció
export const missing = () => [...pending];
