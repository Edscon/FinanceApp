// guia-panell.js — la missió de dalt de l'inici: què s'ha de fer, quant se'n porta, el premi i el botó per anar-hi o per reclamar-lo. Mentre en quedin, són les
// que ensenyen el joc (guia.js); després, les del dia, de la setmana i del mes (missions.js).
import { el, button, frame, iconEl, hubOpen, hubMira, hubRefresh } from './ui.js';
import * as GUIA from './guia.js';
import * as MIS from './missions.js';
import { barraFeta, caixes } from './missions-panell.js';
import { aconseguits, caixaPremi } from './monedes-panell.js';
import { T, num } from './i18n.js';
import * as A from './audio.js';

const CAIXA = 38;

// La de missions que toca: { grup, m }. Primer una de feta; si no, la que està més a prop del grup que s'acaba abans
function deMissions(save) {
  const L = ['dia', 'set', 'mes'].map((grup) => [grup, MIS.llista(save, grup).filter((m) => !m.paid)]);
  for (const [grup, q] of L) {
    const m = q.find((x) => x.done);
    if (m) return { grup, m };
  }
  for (const [grup, q] of L) if (q.length) return { grup, m: q.sort((a, b) => b.n / b.goal - a.n / a.goal)[0] };
  return null;
}

// Retorna la targeta, o null si no queda res per fer
export function tira(c) {
  const { save } = c.o;
  const g = GUIA.actual(save);
  const q = g ? null : deMissions(save);
  if (!g && !q) return null;
  const m = g || q.m;
  const node = el('div', `tira${m.done ? ' feta' : ''}${g ? ' guia' : ''}`);
  node.dataset.id = m.id;
  frame(node, { fill: 'rgba(20,19,25,0.9)', inner: m.done ? '#c9963a' : '#57525c', line: 1.4, k: 2, seed: 23 });
  const premis = el('div', 'premis');
  premis.append(...(g ? caixes(g.premi, CAIXA) : [caixaPremi(iconEl('segell', CAIXA * 0.66), m.p, CAIXA, 'segell')]));
  const lliure = (fn) => () => {
    if (c.leaving) return;
    fn();
  };
  const reclama = lliure(() => {
    if (g) {
      const p = GUIA.cobra(save, g.id);
      if (!p) return;
      A.play('caucofre');
      c.o.onChange('guia', g.id);
      hubRefresh();
      aconseguits(p, { titol: 'Missió feta' });
      return;
    }
    if (!MIS.cobra(save, q.grup, m.id)) return;
    A.play('segell');
    c.o.onChange('segells');
    hubRefresh();
  });
  const ves = lliure(() => {
    A.play('tab');
    if (!g) return hubOpen('missions', q.grup);
    if (g.va[0] !== 'juga') {
      hubOpen(...g.va);
      if (g.mira) hubMira(g.mira);
      return;
    }
    if (save.stats.nits + save.stats.runs) return hubOpen('mapes');
    c.start();
  });
  const b = m.done ? button('Reclama', reclama, 'petit reclama', { fill: '#6b4a1c' }) : button('Vés-hi', ves, 'petit ves');
  node.append(el('b', 'que', T(m.text, { n: num(m.goal) })), barraFeta(m), premis, b);
  return node;
}
