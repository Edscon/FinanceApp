// inici.js — l'escena de la pantalla d'inici: una sala de pedra amb la porta del calabós al fons, els fanals penjats
// i l'heroi triat, gran, damunt d'un cercle de llosa. Es munta amb peces pintades (imatges.js), en unitats: 180 d'ample,
// l'alçada que toqui.
import { withAlpha, glow, noise1 } from './ink.js';
import { drawSprite, sprite, llumDe, SPRITES } from './art.js';
import { posa, quanArribi, quanHiSiguin, imatge, hiEs } from './imatges.js';
import { HEROES, ENEMIES } from './data.js';
import { companys } from './herois.js';
import { THEMES } from './scene.js';
import { DUNGEONS } from './run.js';
import { NITS, RUTA } from './eixam-dades.js';
import { ACC } from './acces.js';

export const UW = 180;
const FOSC = '#0b0a0d'; // el color de la interfície: l'escena s'hi fon a dalt i a baix
const mk = (w, h) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
};

// Mides de l'escena segons la pantalla: k (píxels per unitat), H (alçada en unitats), G (on trepitja l'heroi) i E (la seva escala)
export function layout(v) {
  // En pantalles amples, l'escena no s'eixampla: queda al mig
  const wide = Math.min(v.cv.width, v.cv.height * 0.62);
  const k = wide / UW;
  const H = v.cv.height / k;
  const G = H * 0.58;
  return { k, ox: (v.cv.width - wide) / 2, H, G, E: Math.min(2.7, Math.max(1.9, (G - 70) / 58)), left: -(v.cv.width - wide) / 2 / k };
}

// La porta de cada mode
const PORTA = { baixada: 'inici_cripta', eixam: 'inici_eixam' };
// Com es veu cada mapa de l'Eixam, a la seva targeta i, el primer del viatge, també a la reixa: el terra, el cel, la llum, qui hi ronda (a prop i lluny)
// i el que hi ha dret a l'horitzó
const VISTES = {
  cementiri: { terra: 'camp_nit', cel: ['#0a0f14', '#1d2b31'], fosca: '14,20,26', llum: '#ffb35a', prop: 'rata', lluny: 'calavera', drets: ['nit_angel', 'nit_creu1'] },
  panta: { terra: 'camp_panta', cel: ['#09120e', '#1f3528'], fosca: '12,21,16', llum: '#c9e36a', prop: 'gripau', lluny: 'trito', drets: ['panta_cabana', 'panta_totem'] },
  farga: { terra: 'camp_farga', cel: ['#120a0a', '#3c2119'], fosca: '25,14,12', llum: '#ff7a3a', prop: 'caliu', lluny: 'bomba', drets: ['farga_martinet', 'farga_forn'] },
  vila: { terra: 'camp_vila', cel: ['#140d18', '#3a2940'], fosca: '22,15,26', llum: '#ff9f6a', prop: 'napet', lluny: 'titella', drets: ['vila_casa', 'vila_pal'] },
  geoda: { terra: 'camp_geoda', cel: ['#120d1e', '#362a56'], fosca: '20,15,32', llum: '#c9a6ff', prop: 'menairo', lluny: 'sembrador', drets: ['geoda_bastida', 'geoda_gran'] },
  // L'últim és el capdamunt d'una torre, al mig del mar: un fanal encès, la lent apagada i l'Apagallums entremig
  far: { terra: 'camp_far', cel: ['#060a17', '#22355f'], fosca: '9,14,30', llum: '#8ea9e8', prop: 'fanal_ences', lluny: 'far_lent', drets: [], torre: 'far_terra' },
};
const vistaDe = (nit) => VISTES[nit] || VISTES.cementiri;
const dinsDe = (d, nit = RUTA[0]) => (d.swarm ? ['fanal_ences', vistaDe(nit).terra, vistaDe(nit).prop, vistaDe(nit).lluny] : []);
// La claror de la porta diu la dificultat triada; a la normal, és la del lloc
const DOOR = [null, '#ffb84a', '#ff5a2e', '#a35cff'];
const claror = (i, level = 0, nit = RUTA[0]) => DOOR[level] || (DUNGEONS[i].swarm ? vistaDe(nit).llum : THEMES[DUNGEONS[i].theme].lamp || THEMES[DUNGEONS[i].theme].accent);
// Les imatges que cal tenir per ensenyar l'escena
export const imatgesInici = (save) => ['icones_inici', 'marcs', 'inici_fons', 'inici_fanal', PORTA[DUNGEONS[save.dungeon].id], ...dinsDe(DUNGEONS[save.dungeon]), HEROES[save.hero].sprite];

// La porta i el que s'hi veu a dins: el buit fosc i la claror. L'origen és als peus de l'heroi, al mig.
function porta(c, i, color, a = 1, nit = RUTA[0]) {
  c.fillStyle = '#08070b';
  c.beginPath();
  c.moveTo(-33, -30);
  c.lineTo(-33, -84);
  c.ellipse(0, -84, 33, 34, 0, Math.PI, Math.PI * 2);
  c.lineTo(33, -30);
  c.closePath();
  c.fill();
  if (DUNGEONS[i].swarm) camp(c, color, a, nit);
  else {
    c.save();
    c.globalCompositeOperation = 'lighter';
    glow(c, 0, -44, 56, color, 0.8 * a);
    glow(c, 0, -40, 30, color, 0.55 * a);
    c.restore();
  }
  posa(c, PORTA[DUNGEONS[i].id]);
}

// El camp de l'Eixam, vist des de la porta: l'herba que s'allunya, un fanal encès al mig i els que hi ronden, a contrallum
function camp(c, color, a, nit) {
  const V = vistaDe(nit);
  c.save();
  c.clip();
  let g = c.createLinearGradient(0, -118, 0, -66);
  g.addColorStop(0, V.cel[0]);
  g.addColorStop(1, V.cel[1]);
  c.fillStyle = g;
  c.fillRect(-34, -120, 68, 92);
  const im = imatge(V.terra);
  if (im) {
    c.save();
    c.translate(0, -70);
    c.scale(0.5, 0.24);
    for (let x = -1; x < 1; x++) c.drawImage(im, x * 256, 0, 256, 256);
    c.restore();
  }
  // La fosca cau per lluny i pels costats
  g = c.createLinearGradient(0, -74, 0, -34);
  g.addColorStop(0, `rgba(${V.fosca},0.95)`);
  g.addColorStop(1, `rgba(${V.fosca},0)`);
  c.fillStyle = g;
  c.fillRect(-34, -74, 68, 40);
  c.globalCompositeOperation = 'lighter';
  glow(c, 2, -72, 46, color, 0.55 * a);
  c.globalCompositeOperation = 'source-over';
  const qui = (n, x, y, m, flip) => drawSprite(c, n, x, y, { scale: m, flip, res: 6, tint: '#0b0d12', tintA: 0.72 });
  qui(V.prop, -17, -53, 0.42, false);
  qui(V.lluny, 18, -56, 0.38, true);
  if (hiEs('fanal_ences')) drawSprite(c, 'fanal_ences', 2, -46, { scale: 0.98, res: 8 });
  c.globalCompositeOperation = 'lighter';
  glow(c, 2, -76, 17, color, 0.6 * a);
  glow(c, 2, -47, 20, color, 0.22 * a);
  c.globalCompositeOperation = 'source-over';
  qui(V.prop, -21, -36, 0.7, false);
  qui(V.prop, 22, -33, 0.78, true);
  c.restore();
}

// El que no es mou: la paret, la porta i el terra, que es perden en la fosca cap amunt i cap avall
function paintBack(ctx, L, dungeon, color, nit) {
  const { H, G } = L;
  const x0 = L.left - 4;
  const w = UW - L.left * 2 + 8;
  ctx.fillStyle = FOSC;
  ctx.fillRect(x0, 0, w, H);
  ctx.save();
  ctx.translate(UW / 2, G);
  posa(ctx, 'inici_fons');
  porta(ctx, dungeon, color, 1, nit);
  ctx.restore();
  let g = ctx.createLinearGradient(0, G - 262, 0, G - 84);
  g.addColorStop(0, withAlpha(FOSC, 0.94));
  g.addColorStop(1, withAlpha(FOSC, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x0, 0, w, Math.max(0, G - 84));
  g = ctx.createLinearGradient(0, G + 12, 0, G + 52);
  g.addColorStop(0, withAlpha(FOSC, 0));
  g.addColorStop(1, FOSC);
  ctx.fillStyle = g;
  ctx.fillRect(x0, G + 12, w, H - G);
  // En pantalles amples, els costats també s'hi perden
  if (L.left < -1) {
    for (const s of [-1, 1]) {
      const vora = s < 0 ? -11 : UW + 11;
      g = ctx.createLinearGradient(vora, 0, vora - s * 30, 0);
      g.addColorStop(0, FOSC);
      g.addColorStop(1, withAlpha(FOSC, 0));
      ctx.fillStyle = g;
      ctx.fillRect(s < 0 ? x0 : vora - 30, 0, s < 0 ? vora + 30 - x0 : x0 + w - vora + 30, H);
    }
  }
}

// Fanal penjat d'una cadena, que es gronxa
function lantern(ctx, x, y, time, i) {
  const sway = ACC.calm ? 0 : Math.sin(time * 1.1 + i * 2.1) * 0.05;
  const f = 0.8 + noise1(time * 4.1, i * 7 + 2) * 0.16;
  ctx.save();
  ctx.translate(x, y - 58);
  ctx.rotate(sway);
  ctx.translate(0, 58);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, -11, 40, '#ffb35a', 0.24 * f);
  ctx.restore();
  posa(ctx, 'inici_fanal', 0, 0, 1);
  ctx.restore();
}

// Quan arriba un dibuix que faltava, l'escena es torna a muntar
let arribades = 0;
quanArribi((nom) => {
  if (nom.startsWith('inici_') || nom === 'fanal_ences' || Object.values(VISTES).some((V) => [V.terra, V.prop, V.lluny].includes(nom))) arribades++;
});

// La bassa de llum als peus de l'heroi, del color de la seva
function bassa(ctx, y, color, a) {
  ctx.save();
  ctx.translate(UW / 2, y);
  ctx.scale(1, 0.27);
  ctx.globalCompositeOperation = 'lighter';
  const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 66);
  pool.addColorStop(0, withAlpha(color, 0.5 * a));
  pool.addColorStop(0.5, withAlpha(color, 0.26 * a));
  pool.addColorStop(0.8, withAlpha(color, 0.08 * a));
  pool.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = pool;
  ctx.fillRect(-68, -68, 136, 136);
  ctx.restore();
}

// Fins on arriba, per dalt, el que hi ha a sobre de l'escena: la missió de dalt o, si ja no n'hi ha, la temporada. Es mesura de tant en tant,
// perquè la missió va i ve i perquè el forat de la càmera d'alguns mòbils fa baixar la capçalera.
function sostre(v, L) {
  const ara = performance.now();
  if (!v.sostre || v.sostre.k !== L.k || ara - v.sostre.t > 400) {
    const n = document.querySelector('.camp .tira') || document.querySelector('.camp .baner');
    const R = v.cv.getBoundingClientRect();
    const y = n && R.height ? ((n.getBoundingClientRect().bottom - R.top) * v.cv.height) / R.height / L.k : 0;
    v.sostre = { t: ara, k: L.k, y: y > 0 ? y : v.sostre && v.sostre.k === L.k ? v.sostre.y : L.H * 0.085 + 68 };
  }
  return v.sostre.y;
}

// On es posa l'heroi (x) i com de gros (S) perquè ni ell ni el que porta a la mà no quedin a sota de res: entre les dues fileres de botons
// i per sota de la missió. Es decanta cap a l'altra banda tant com cal i, si encara no hi cap, es fa una mica més petit.
export const [ESQ, DRE] = [32, 148];
export function espai(L, [bx, by, bw], dalt) {
  const S = Math.max(L.E * 0.75, Math.min(L.E, (DRE - ESQ) / bw, 72 / (bx + bw), (L.G - dalt - 2) / -by));
  return { S, x: Math.min(Math.max(UW / 2, ESQ - bx * S), DRE - (bx + bw) * S) };
}
const onVa = (v, L, nom) => espai(L, SPRITES[nom].box, sostre(v, L));

// Mentre encara arriben dibuixos, abans de començar: tot és fosc menys l'heroi, amb la seva llum. La barra va a sota (UI.espera).
export function drawEspera(v, g) {
  const a = Math.min(1, (g.exiting.t - 0.6) / 0.6);
  if (a <= 0) return;
  const { ctx } = v;
  const L = layout(v);
  const { k, G } = L;
  const nom = HEROES[g.home.save.hero].sprite;
  const { S, x } = onVa(v, L, nom);
  const t = ACC.calm ? 0 : g.time;
  const puls = 0.9 + 0.1 * Math.sin(t * 2.1);
  ctx.save();
  ctx.setTransform(k, 0, 0, k, L.ox, 0);
  bassa(ctx, G, llumDe(nom), puls * a);
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, x, G - 17 * S, 30 * S, llumDe(nom), 0.24 * puls * a);
  ctx.globalCompositeOperation = 'source-over';
  const br = Math.sin(t * 2) * 0.013;
  drawSprite(ctx, nom, x, G + 1.5, { res: heroRes(L), scale: S, sx: 1 - br, sy: 1 + br, lean: Math.sin(t * 1.3) * 0.018, alpha: a });
  ctx.restore();
}

// L'escena sencera. g.home = { save }; g.exiting: l'heroi ja se'n va cap a la porta
export function drawHome(v, g) {
  const { ctx } = v;
  const { time } = g;
  const save = g.home.save;
  const L = layout(v);
  const { k, G } = L;
  const swarm = !!DUNGEONS[save.dungeon].swarm;
  const llum = claror(save.dungeon, swarm ? save.grau : save.level, RUTA[0]);
  const lloc = `${save.dungeon}`;
  const key = `${v.cv.width}x${v.cv.height}|${lloc}|${save.level}|${save.grau}|${arribades}`;
  if (v.homeKey !== key) {
    // D'una porta a l'altra, una fosa curta
    if (v.homeBg && v.homeLloc !== lloc && v.homeBg.width === v.cv.width && !ACC.calm) Object.assign(v, { homeOld: v.homeBg, homeT: time });
    v.homeLloc = lloc;
    v.homeKey = key;
    v.homeBg = mk(v.cv.width, v.cv.height);
    const c = v.homeBg.getContext('2d');
    c.setTransform(k, 0, 0, k, L.ox, 0);
    paintBack(c, L, save.dungeon, llum, RUTA[0]);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(v.homeBg, 0, 0);
  if (v.homeOld) {
    const a = 1 - (time - v.homeT) / 0.28;
    if (a > 0 && a <= 1 && v.homeOld.width === v.cv.width) {
      ctx.globalAlpha = a;
      ctx.drawImage(v.homeOld, 0, 0);
      ctx.globalAlpha = 1;
    } else v.homeOld = null;
  }
  ctx.setTransform(k, 0, 0, k, L.ox, 0);
  const color = llumDe(HEROES[save.hero].sprite);
  // La claror de la porta batega
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, UW / 2, G - 42, 66, llum, 0.17 + 0.05 * Math.sin(time * 1.7));
  ctx.restore();
  lantern(ctx, 43, G - 118, time, 0);
  lantern(ctx, 139, G - 108, time, 1);

  // Els companys esperen al fons, a la penombra
  const seats = [[45, -13], [136, -14], [62, -22], [119, -22]];
  companys(save).forEach((id, i) => {
    const [x, dy] = seats[i];
    ctx.fillStyle = 'rgba(5,4,8,0.5)';
    ctx.beginPath();
    ctx.ellipse(x, G + dy, 11, 3, 0, 0, 7);
    ctx.fill();
    drawSprite(ctx, HEROES[id].sprite, x, G + dy, { res: Math.ceil(k * 1.2 * 2) / 2, scale: 1.2, flip: x > UW / 2, tint: '#0b0a10', tintA: 0.5, lean: ACC.calm ? 0 : Math.sin(time * 1.2 + i * 1.9) * 0.02 });
  });

  // Bassa de llum als peus de l'heroi, que batega
  const go = g.exiting ? Math.min(1, g.exiting.t / 0.34) : 0;
  const y = G - go * 24;
  const qui = onVa(v, L, HEROES[save.hero].sprite);
  const S = qui.S * (1 - go * 0.45);
  const hx = qui.x + (UW / 2 - qui.x) * go;
  const puls = 0.9 + 0.1 * Math.sin(time * 2.1);
  bassa(ctx, y, color, puls);
  // Raconada de llum darrere de l'heroi, que el separa del fons
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, hx, y - 17 * S, 25 * S, color, 0.2 * puls);
  ctx.restore();

  ctx.fillStyle = 'rgba(5,4,8,0.6)';
  ctx.beginPath();
  ctx.ellipse(hx, y, 11.5 * S, 3 * S, 0, 0, 7);
  ctx.fill();
  const br = ACC.calm ? 0 : Math.sin(time * 2) * 0.013;
  drawSprite(ctx, HEROES[save.hero].sprite, hx, y + 1.5, { res: heroRes(L), scale: S, sx: 1 - br, sy: 1 + br, lean: ACC.calm ? 0 : Math.sin(time * 1.3) * 0.018 + go * 0.06, tint: '#0b0a10', tintA: go * 0.6 });

  // Acaba de triar-se o de pujar de nivell: un anell i una claror
  const fl = g.home.flash || 0;
  if (fl > 0 && !ACC.calm) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, hx, y - 15 * S, 34 * S, color, 0.5 * fl);
    ctx.strokeStyle = withAlpha(color, fl);
    ctx.lineWidth = 2.4 * fl;
    ctx.beginPath();
    ctx.ellipse(UW / 2, y, 16 + (1 - fl) * 62, (16 + (1 - fl) * 62) * 0.27, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
  }

  // Guspires que pugen
  if (!ACC.calm) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const p = (time * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1;
      const x = 22 + ((i * 53) % 136) + Math.sin(time * 0.9 + i) * 5;
      ctx.fillStyle = withAlpha(i % 3 ? color : '#ffcf8a', 0.75 * Math.sin(p * Math.PI));
      ctx.beginPath();
      ctx.arc(x, G + 6 - p * 130, 0.45 + (i % 4) * 0.18, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
}

// Si s'ha tocat l'heroi de l'escena (px i py en píxels de la pantalla de dibuix)
export function hitHome(v, px, py, id) {
  const L = layout(v);
  const x = (px - L.ox) / L.k;
  const y = py / L.k;
  const q = onVa(v, L, HEROES[id].sprite);
  return Math.abs(x - q.x) < 14 * q.S && y > L.G - 32 * q.S && y < L.G + 5;
}

const heroRes = (L) => Math.min(20, Math.ceil(L.k * L.E));
// Prepara l'heroi gran abans d'ensenyar l'escena (és el dibuix que més costa)
export function prepareHome(v, id) {
  sprite(HEROES[id].sprite, heroRes(layout(v)));
}

// La vista d'un mode per a la seva targeta: la porta del lloc, amb la seva llum i la silueta de l'últim cap a dins
export function paintCard(cv, i) {
  const d = DUNGEONS[i];
  const [w, h, k] = [96, 84, 3];
  cv.width = w * k;
  cv.height = h * k;
  const ctx = cv.getContext('2d');
  const color = claror(i);
  const last = d.zones[d.zones.length - 1];
  const cap = last ? ENEMIES[last.boss || last.bosses[0]].sprite : null;
  const pinta = () => {
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.fillStyle = FOSC;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(48, 97);
    ctx.scale(0.62, 0.62);
    posa(ctx, 'inici_fons');
    porta(ctx, i, color);
    ctx.restore();
    if (cap) {
      // El cap, dret al llindar, a contrallum
      const [bx, by, bw, bh] = SPRITES[cap].box;
      const z = Math.min(44 / bw, 42 / bh);
      drawSprite(ctx, cap, 48 - (bx + bw / 2) * z, 77 - (by + bh) * z, { res: Math.ceil(k * z), scale: z, tint: '#0a080e', tintA: 0.62 });
    }
  };
  pinta();
  quanHiSiguin(['inici_fons', PORTA[d.id], ...dinsDe(d), ...(cap ? [cap] : [])], pinta);
}

// La vista d'un mapa de l'Eixam per a la seva targeta: el camp cap a l'horitzó, el fanal encès i, al fons, el cap final a contrallum
export function paintNight(cv, nit, closed) {
  const V = vistaDe(nit);
  const [w, h, k] = [96, 84, 3];
  cv.width = w * k;
  cv.height = h * k;
  const ctx = cv.getContext('2d');
  const cap = ENEMIES[NITS[nit].cap].sprite;
  const dret = (nom, x, y, alt, o = {}) => {
    const [bx, by, bw, bh] = SPRITES[nom].box;
    const z = alt / bh;
    drawSprite(ctx, nom, x - (bx + bw / 2) * z * (o.flip ? -1 : 1), y - (by + bh) * z, { res: Math.ceil(k * z), scale: z, tint: '#0a080e', tintA: closed ? 0.97 : 0.6, ...o });
  };
  const pinta = () => {
    ctx.setTransform(k, 0, 0, k, 0, 0);
    let g = ctx.createLinearGradient(0, 0, 0, 40);
    g.addColorStop(0, V.cel[0]);
    g.addColorStop(1, V.cel[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 50, 38, 46, V.llum, closed ? 0.12 : 0.5);
    ctx.restore();
    // El terra s'allunya: cada franja, més estreta que l'anterior
    const im = imatge(V.terra);
    if (im) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 40, w, h - 40);
      ctx.clip();
      ctx.translate(48, 40);
      ctx.scale(0.46, 0.27);
      for (let x = -1; x < 1; x++) ctx.drawImage(im, x * 256, 0, 256, 256);
      ctx.restore();
    }
    g = ctx.createLinearGradient(0, 38, 0, 64);
    g.addColorStop(0, `rgba(${V.fosca},0.9)`);
    g.addColorStop(1, `rgba(${V.fosca},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 38, w, 28);
    if (V.torre) {
      ctx.save();
      ctx.translate(48, 63);
      ctx.scale(0.285, 0.115);
      drawSprite(ctx, V.torre, 0, 0, { res: 1, tint: '#0a1024', tintA: closed ? 0.9 : 0.38 });
      ctx.restore();
    } else {
      dret(V.drets[0], 15, 50, 36);
      dret(V.drets[1], 82, 48, 30);
    }
    // El cap final, dret darrere del fanal
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 50, 34, 30, V.llum, closed ? 0.1 : 0.55);
    ctx.restore();
    if (V.torre) {
      dret(cap, 50, 63, 55, { tintA: closed ? 0.97 : 0.12 });
      dret(V.lluny, 79, 70, 32, { tintA: closed ? 0.97 : 0.2 });
      dret(V.prop, 17, 70, 38, { tintA: closed ? 0.97 : 0 });
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 17, 40, 24, '#ffb35a', closed ? 0 : 0.75);
      glow(ctx, 17, 68, 20, '#ffb35a', closed ? 0 : 0.3);
      ctx.restore();
    } else {
      dret(cap, 51, 62, 48, { tintA: closed ? 0.97 : 0.42 });
      dret(V.prop, 19, 75, 16, { tintA: closed ? 0.97 : 0.3 });
      dret(V.lluny, 80, 71, 17, { flip: true, tintA: closed ? 0.97 : 0.3 });
    }
    if (closed) {
      ctx.fillStyle = 'rgba(11,10,13,0.4)';
      ctx.fillRect(0, 0, w, h);
    }
    // Les vores es perden en la fosca
    g = ctx.createRadialGradient(48, 42, 30, 48, 42, 66);
    g.addColorStop(0, 'rgba(9,8,11,0)');
    g.addColorStop(1, 'rgba(9,8,11,0.85)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };
  pinta();
  quanHiSiguin([V.terra, cap, V.prop, V.lluny, ...V.drets, ...(V.torre ? [V.torre] : [])].map((n) => (SPRITES[n] ? SPRITES[n].img : n)), pinta);
}
