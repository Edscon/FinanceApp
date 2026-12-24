// scene.js — la sala: el terra i les parets, les portes, els llums, els guarniments, els forats i la lava.
// És un fons que no es mou: es munta un cop per sala, amb peces pintades (imatges.js) que es trien amb la llavor.
import { rng, withAlpha, glow, noise1 } from './ink.js';
import { posa, caixa } from './imatges.js';

export const RW = 178; // amplada del terra
export const RH = 287; // alçada del terra
export const WALL = 9; // gruix de les parets laterals i inferior
export const WALL_TOP = 22; // alçada de la paret superior (es veu de cara)

// Cada lloc: el color de fora, la boira, la llum pròpia (accent) i les peces amb què es munta:
//   sala (també el seu forat), porta, llum i roca · paret: guarniments de la paret de dalt · terra: detalls plans ·
//   dalt: què hi ha damunt de les parets dels costats · barana: la peça d'un tros de paret de costat que falta (`_e` i `_d`).
// `grass`: prat sense llums de paret. `pilars`: a quines alçades hi ha pilar a les baranes, que és on van els llums i els corbs
export const THEMES = {
  cripta: { name: 'Cripta', out: '#0b0b0e', mist: '#8fa3c4', accent: '#62eaff', peces: { sala: 'cripta', porta: 'cripta', llum: 'blau', paret: ['ninxol', 'cadenes', 'estendard'], terra: ['ossos', 'claveguera', 'cera'], dalt: ['crani'], roca: 'roca' } },
  pantà: { name: 'Pantà', out: '#090b09', mist: '#9db88a', accent: '#b7f26a', peces: { sala: 'panta', porta: 'panta', llum: 'bolet', paret: ['cara', 'bolets'], terra: ['fulles', 'cercle'], dalt: ['herba'], roca: 'roca_panta' } },
  brasa: { name: 'Brasa', out: '#0c0808', mist: '#d98a66', accent: '#ff8a4a', peces: { sala: 'brasa', porta: 'brasa', llum: 'brasa', paret: ['forn', 'eines'], terra: ['cendra', 'ferros'], dalt: [], roca: 'roca_brasa' } },
  geoda: { name: 'Geoda', out: '#0a0710', mist: '#b9a3e8', accent: '#d9a0ff', peces: { sala: 'geoda', porta: 'geoda', llum: 'cristall', paret: ['agata', 'drusa'], terra: ['esquerdills', 'llesca'], dalt: ['cristalls'], roca: 'roca_geoda' } },
  taller: { name: 'Taller', out: '#0c0906', mist: '#d8b27a', accent: '#ffc45a', peces: { sala: 'taller', porta: 'torre', llum: 'oli', paret: ['serres', 'prestatge'], terra: ['encenalls', 'planol'], dalt: ['oliera'], roca: 'roca_torre' } },
  maquina: { name: 'Maquinària', out: '#07090a', mist: '#a9c4b4', accent: '#ffc45a', peces: { sala: 'maquina', porta: 'torre', llum: 'oli', paret: ['manometre', 'quadre'], terra: ['oli', 'rodetes'], dalt: ['oliera'], roca: 'roca_torre' } },
  campanar: { name: 'Campanar', out: '#06080e', mist: '#a9bcec', accent: '#ffd27a', peces: { sala: 'campanar', porta: 'torre', llum: 'oli', paret: ['finestra', 'campaneta'], terra: ['rotllo', 'plomes'], dalt: ['corb'], roca: 'roca_torre' } },
  // La Vetlla: un prat de nit, amb el foc al mig
  vetlla: { name: 'La Vetlla', out: '#070a0c', mist: '#8fb4cf', accent: '#ffb35a', grass: true, peces: { sala: 'vetlla', porta: 'vetlla', llum: 'calid', paret: ['escut', 'pell'], terra: ['petjades', 'manta'], dalt: [], roca: 'roca_vetlla' } },
  mina: { name: 'La Mina', out: '#0a0807', mist: '#d0b48c', accent: '#ff8fe0', peces: { sala: 'mina', porta: 'mina', llum: 'oli', paret: ['vena', 'penjador'], terra: ['pic'], dalt: ['gerra'], roca: 'roca_mina' } },
  hort: { name: 'Hort', out: '#0c0908', mist: '#d8a878', accent: '#ffb45a', peces: { sala: 'hort', porta: 'hort', llum: 'nap', paret: ['dalla', 'forcs', 'canyes'], terra: ['rasclet', 'tardor'], dalt: ['corb'], roca: 'roca_hort' } },
  pont: { name: 'Pont', out: '#070a10', mist: '#8fb4d8', accent: '#ffc764', pilars: [72, 130, 188], peces: { sala: 'pont', porta: 'pont', llum: 'farola', paret: ['peatge', 'bustia', 'rems'], terra: ['carro', 'tardor'], dalt: ['corb'], roca: 'roca_pont', barana: 'barana' } },
  preso: { name: 'Presó', out: '#07080c', mist: '#8a9cc4', accent: '#ffb35a', peces: { sala: 'preso', porta: 'preso', llum: 'ciris', paret: ['reixeta', 'claus', 'cep'], terra: ['palla', 'comptes', 'grillo'], dalt: [], roca: 'roca_preso' } },
  // El Pou només en té la porta: les sales són trossos dels altres llocs
  pou: { name: 'El Pou', out: '#08070b', mist: '#a68fd8', accent: '#c79bff', peces: { sala: 'cripta', porta: 'pou', llum: 'fred', paret: [], terra: [], dalt: [], roca: 'roca' } },
  fons: { name: 'El fons', out: '#050509', mist: '#8fa6d8', accent: '#8fb4ff', peces: { sala: 'fons', porta: 'fons', llum: 'fred', paret: ['fanals', 'gravat'], terra: ['vidres', 'grillo', 'cera_f'], dalt: [], roca: 'roca' } },
};

// Les imatges que necessita un lloc
export const imatgesDe = ({ peces: t }) => [`sala_${t.sala}`, `porta_${t.porta}`, `llum_${t.llum}`, `llum_${t.llum}_c`, `forat_${t.sala}`, t.roca, ...t.paret.map((n) => `paret_${n}`), ...t.terra.map((n) => `terra_${n}`), ...t.dalt.map((n) => `dalt_${n}`), ...(t.barana ? [`${t.barana}_e`, `${t.barana}_d`] : [])];

// Llums de paret: dues a dalt (entre les portes) i dues a cada costat. La sala les pinta i `render.js` les fa tremolar.
export function lamps(theme, seed, doors = []) {
  if (theme.grass || theme.dark) return [];
  const R = rng(seed + 577);
  const out = [];
  for (const x of [RW * 0.17, RW * 0.5, RW * 0.83]) {
    const px = x + (R() - 0.5) * 8;
    if (doors.every((d) => Math.abs(d.x - px) > (d.w || 24) / 2 + 9)) out.push({ x: px, y: -9, side: 0 });
  }
  if (out.length > 2) out.splice(1, 1);
  const y = RH * (0.34 + R() * 0.16);
  out.push({ x: -1.5, y, side: 1 }, { x: RW + 1.5, y: RH * (0.52 + R() * 0.18), side: -1 });
  if (theme.pilars) for (const l of out) if (l.side) l.y = theme.pilars.reduce((a, b) => (Math.abs(b - l.y - 14) < Math.abs(a - l.y - 14) ? b : a)) - 14;
  return out;
}

// Quins guarniments hi ha i on. A la paret de dalt, un a cada tram lliure entre portes i llums; al terra, detalls plans i a tocar
// de les parets (res que es pugui confondre amb un obstacle); i alguna cosa damunt d'una paret lateral. Res d'això no va on falta barana.
export function guarniments(theme, seed, doors = [], llums = lamps(theme, seed, doors), gaps = []) {
  const { paret, terra, dalt } = theme.peces;
  const R = rng(seed * 7 + 131);
  const pick = (L) => L[Math.floor(R() * L.length)];
  const out = [];
  if (paret.length) {
    const tall = [[-1e3, 26], [152, 1e3], ...doors.map((d) => [d.x - 18, d.x + 18]), ...llums.filter((l) => !l.side).map((l) => [l.x - 8, l.x + 8])].sort((a, b) => a[0] - b[0]);
    let abans = null;
    let x0 = 26;
    for (const [a, b] of tall) {
      const lliure = a - x0;
      // Els trams llargs (sales sense portes) en porten més d'un
      const n = Math.min(3, Math.floor(lliure / 32) || (lliure >= 21 ? 1 : 0));
      for (let i = 0; i < n; i++) {
        const nom = paret.length > 1 ? pick(paret.filter((q) => q !== abans)) : paret[0];
        const [, , w] = caixa(`paret_${nom}`);
        const tros = lliure / n;
        if (R() < 0.86 && w <= tros + 1) out.push({ nom: `paret_${nom}`, x: x0 + tros * (i + 0.5) + (R() - 0.5) * Math.max(0, tros - w) * 0.5, y: 0 });
        abans = nom;
      }
      x0 = Math.max(x0, b);
    }
  }
  if (terra.length) {
    const quins = [...terra].sort(() => R() - 0.5); // cap de repetit a la mateixa sala
    const n = Math.min(quins.length, 1 + Math.floor(R() * 2.4));
    const llocs = [[15, 0.16, 0.9, 0], [RW - 15, 0.16, 0.9, 0], [0, 0, 0, 1]].sort(() => R() - 0.5);
    for (let i = 0; i < n; i++) {
      const [x, a, b, baix] = llocs[i];
      const cau = (y) => gaps.some((g) => g.side < 0 === x < RW / 2 && y > g.y0 - 13 && y < g.y1 + 13);
      let y = baix ? RH - 11 : RH * (a + R() * (b - a));
      for (let k = 0; k < 8 && !baix && cau(y); k++) y = RH * (a + R() * (b - a));
      if (baix) out.push({ nom: `terra_${quins[i]}`, x: 24 + R() * (RW - 48), y, m: R() < 0.5, pla: true });
      else if (!cau(y)) out.push({ nom: `terra_${quins[i]}`, x, y, m: R() < 0.5, pla: true });
    }
  }
  if (dalt.length && R() < 0.75) {
    const m = R() < 0.5;
    const l = llums.find((q) => q.side === (m ? -1 : 1));
    let y = 50 + R() * 190;
    if (l && Math.abs(l.y + 6 - y) < 30) y = l.y > RH / 2 ? y - 60 : y + 60;
    if (theme.pilars) y = theme.pilars.filter((p) => !l || Math.abs(p - l.y - 14) > 1).reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
    out.push({ nom: `dalt_${pick(dalt)}`, x: m ? RW : 0, y, m });
  }
  return out;
}

// La claror d'un llum que cau al terra
function claror(ctx, x, y, r, color, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, withAlpha(color, a));
  g.addColorStop(0.45, withAlpha(color, a * 0.36));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function paintRoom(ctx, theme, seed = 1, o = {}) {
  const doors = o.doors || [];
  const gaps = o.gaps || [];
  const llums = lamps(theme, seed, doors);
  const color = theme.lamp || theme.accent;
  ctx.fillStyle = theme.out;
  ctx.fillRect(-WALL - 4, -WALL_TOP - 4, RW + WALL * 2 + 8, RH + WALL + WALL_TOP + 8);
  // Cada sala és el mateix lloc vist d'un costat o de l'altre
  const gira = rng(seed + 41)() < 0.5;
  posa(ctx, `sala_${theme.peces.sala}`, RW / 2, 0, 1, gira);
  const peces = guarniments(theme, seed, doors, llums, gaps);
  for (const p of peces) if (p.pla) posa(ctx, p.nom, p.x, p.y, 1, p.m);
  // Trossos de barana que falten: la peça del mateix costat de la sala, girada si la sala també ho està
  if (theme.peces.barana) for (const g of gaps) posa(ctx, `${theme.peces.barana}_${g.side < 0 !== gira ? 'e' : 'd'}`, g.side < 0 ? 0 : RW, (g.y0 + g.y1) / 2, 1, gira);
  for (const p of peces) if (!p.pla) posa(ctx, p.nom, p.x, p.y, 1, p.m);
  for (const d of doors) posa(ctx, `porta_${theme.peces.porta}`, d.x, 0);
  for (const l of llums) {
    claror(ctx, l.x + l.side * 16, l.side ? l.y + 14 : 13, 46, color, 0.2);
    if (!l.side) posa(ctx, `llum_${theme.peces.llum}`, l.x, 0);
    else posa(ctx, `llum_${theme.peces.llum}_c`, l.side > 0 ? 0 : RW, l.y + 14, 1, l.side < 0);
  }
}

export function paintPit(ctx, pit, t) {
  // La imatge fa 16 × 12; el mirall depèn de la llavor perquè no es vegin iguals
  ctx.save();
  ctx.translate(pit.x, pit.y);
  ctx.scale((pit.seed % 2 ? -1 : 1) * (pit.rx / 16), pit.ry / 12);
  posa(ctx, `forat_${t.peces.sala}`);
  ctx.restore();
}

export function paintLava(ctx, lv) {
  posa(ctx, 'lava', lv.x, lv.y, lv.r / 15, !!(lv.seed % 2));
}

// Boira suau que es mou (es dibuixa cada fotograma, per sobre del terra)
export function mist(ctx, theme, time, gaps = []) {
  // Del buit de sota el pont en puja una mica pels trossos sense barana
  gaps.forEach((g, i) => {
    for (let k = 0; k < 2; k++) {
      const t = (time * 0.09 + i * 0.37 + k * 0.5) % 1;
      const y = g.y0 + (g.y1 - g.y0) * (0.25 + 0.5 * k) - t * 9;
      glow(ctx, (g.side < 0 ? 0 : RW) + g.side * (6 - t * 9), y, 13 + t * 9, theme.mist, 0.17 * Math.sin(t * Math.PI));
    }
  });
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, RW, RH);
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    const x = RW * (0.5 + 0.55 * noise1(time * 0.05 + i * 3.1, 7 + i));
    const y = RH * (0.5 + 0.5 * noise1(time * 0.04 + i * 1.7, 19 + i));
    glow(ctx, x, y, 70, theme.mist, 0.05);
  }
  ctx.restore();
}
