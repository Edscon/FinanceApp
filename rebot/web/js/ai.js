// ai.js — comportament dels enemics. Cada IA decideix on es mou i quin atac anuncia.
// Un atac anunciat (intent) és { kind, dmg, zones: [...] }. Una zona amb follow:true
// es mou amb l'enemic: si l'empens, la zona de perill va amb ell.
const hyp = Math.hypot;

function approach(e, s, api, max, jitter = 0.5) {
  const h = s.hero;
  const d = hyp(h.x - e.x, h.y - e.y);
  const want = e.r + h.r + 4;
  if (d <= want + 2) return null;
  const step = Math.min(max, d - want);
  const a = Math.atan2(h.y - e.y, h.x - e.x) + (api.rand(s) - 0.5) * jitter;
  return api.spot(s, e, e.x + Math.cos(a) * step, e.y + Math.sin(a) * step);
}

const bite = (r, dmg = 1) => ({ kind: 'bite', dmg, zones: [{ shape: 'circle', x: 0, y: 0, r, follow: true }] });

export const AI = {
  // Rata: salta cap a l'heroi i mossega tot el que té a prop.
  rata: {
    move: (e, s, api) => approach(e, s, api, 38),
    plan: () => bite(21),
  },
};

export function aiOf(name) {
  return AI[name] || AI.rata;
}
