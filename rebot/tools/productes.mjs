// productes.mjs — la llista dels productes que s'han de crear a Google Play: l'identificador, el nom i la descripció en tres idiomes, i el preu en euros.
// Surt del mateix joc, així que sempre hi coincideix. Ús: node tools/productes.mjs > android/play/PRODUCTES.md
import { PRODUCTES } from '../web/js/productes.js';
import * as BOTIGA from '../web/js/botiga.js';
import * as CORB from '../web/js/corb.js';
import * as MISSIONS from '../web/js/missions.js';
import { MONEDES } from '../web/js/monedes.js';
import { ALL as TAULES } from '../web/js/taules.js';
import * as I18N from '../web/js/i18n.js';

const LLARG = { nom: 55, desc: 200 }; // el màxim que admet Google Play
const RAR = [['comú', 'común', 'common'], ['poc comú', 'poco común', 'uncommon'], ['rar', 'raro', 'rare'], ['llegendari', 'legendario', 'legendary']];
const LOTS = ['Lot d’heroi comú', 'Lot d’heroi poc comú', 'Lot d’heroi rar', 'Lot d’heroi llegendari'];
const PASSIS = { temp1: 'Passi de cristall', temp2: 'Passi negre' };
const P = {
  safirs: ['La moneda blava: per obrir cofres i gerres, i per a la botiga del dia.', 'La moneda azul: para abrir cofres y jarras, y para la tienda del día.', 'The blue currency: open chests and jars, and shop at the daily stall.'],
  espelmes: ['Cada una dona una entrada a la masmorra dels safirs.', 'Cada una da una entrada a la mazmorra de los zafiros.', 'Each one grants an entry to the sapphire dungeon.'],
  frag: ['{n} fragments d’heroi {r}', '{n} fragmentos de héroe {r}', '{n} {r} hero shards'],
  peca: ['una peça d’equip bona', 'una buena pieza de equipo', 'a good piece of gear'],
  mes: ['Obre una altra fila de premis del passi de missions fins a final de mes.', 'Abre otra fila de premios del pase de misiones hasta fin de mes.', 'Unlocks another row of rewards in the quest pass until the end of the month.'],
  temporada: ['Obre una altra fila de premis del passi mentre dura la temporada.', 'Abre otra fila de premios del pase mientras dura la temporada.', 'Unlocks another row of rewards in the pass for the whole season.'],
  guardiola: ['Trenca la guardiola i recull els safirs que hi ha dins.', 'Rompe la hucha y recoge los zafiros que hay dentro.', 'Break the bank and collect the sapphires inside.'],
};

const LANGS = ['ca', 'es', 'en'];
I18N.tables(...TAULES);
const corb = Object.values(CORB.LOTS).flat();
const lotCorb = (id) => corb.find((x) => x.id === id);
const passi = (id) => MISSIONS.COLUMNES.find((c) => c.id === id) || { name: PASSIS[id] };

function coses(que, i) {
  const L = [];
  for (const [r, n] of Object.entries(que.frags || {})) L.push(P.frag[i].replace('{n}', n).replace('{r}', RAR[r][i]));
  if (que.peca) L.push(P.peca[i]);
  for (const k of ['espelmes', 'torxes', 'granats', 'safirs']) if (que[k]) L.push(`${I18N.num(que[k])} ${I18N.tr(MONEDES[k].name).toLowerCase()}`);
  return L.join(', ');
}
function fitxa(id, i) {
  const { tr, num } = I18N;
  if (BOTIGA.SAFIRS[id]) return [`${num(BOTIGA.SAFIRS[id])} ${tr('Safirs').toLowerCase()}`, P.safirs[i]];
  if (BOTIGA.ESPELMES[id]) return [`${num(BOTIGA.ESPELMES[id])} ${tr('Espelmes blaves').toLowerCase()}`, P.espelmes[i]];
  if (/^lot/.test(id)) {
    const r = +id.slice(3);
    return [tr(LOTS[r]), coses({ frags: { [r]: BOTIGA.LOTS[r].frags }, safirs: BOTIGA.LOTS[r].safirs }, i)];
  }
  if (id === CORB.GUARDIOLA) return [tr('Guardiola'), P.guardiola[i]];
  if (PRODUCTES[id].passi) return [tr(passi(id).name), P[PRODUCTES[id].passi][i]];
  const x = lotCorb(id);
  return [tr(x.name), coses(x.que, i)];
}

const files = Object.keys(PRODUCTES).map((id) => ({ id, eur: PRODUCTES[id].eur, textos: [] }));
LANGS.forEach((l, i) => {
  I18N.setLang(l);
  for (const f of files) {
    const t = fitxa(f.id, i).map((s) => s[0].toUpperCase() + s.slice(1));
    if (t[0].length > LLARG.nom || t[1].length > LLARG.desc) throw new Error(`massa llarg: ${f.id} (${l})`);
    f.textos.push(t);
  }
});
I18N.setLang('ca');
console.log('# Productes de Google Play\n');
console.log('Fet amb `node tools/productes.mjs`: no s’edita a mà. Tots són productes d’un sol pagament. L’identificador ha de ser exactament aquest.\n');
console.log('| Identificador | Preu | Català | Castellano | English |\n|---|---:|---|---|---|');
for (const f of files) console.log(`| \`${f.id}\` | ${f.eur.toFixed(2).replace('.', ',')} € | ${f.textos.map(([n, d]) => `**${n}**<br>${d}`).join(' | ')} |`);
