// productes.mjs — la llista dels productes que s'han de crear a Google Play: l'identificador, el nom i la descripció en cada idioma, i el preu base en euros.
// Surt del mateix joc, així que sempre hi coincideix. Ús: node tools/productes.mjs > android/play/PRODUCTES.md
import '../web/js/meta.js'; // el primer: és qui carrega els altres per ordre, com al joc
import { PRODUCTES } from '../web/js/productes.js';
import * as BOTIGA from '../web/js/botiga.js';
import * as CORB from '../web/js/corb.js';
import * as MISSIONS from '../web/js/missions.js';
import { MONEDES } from '../web/js/monedes.js';
import { ALL as TAULES } from '../web/js/taules.js';
import * as I18N from '../web/js/i18n.js';

const LLARG = { nom: 55, desc: 200 }; // el màxim que admet Google Play
const RAR = [['common', 'común', 'comú', '일반'], ['uncommon', 'poco común', 'poc comú', '고급'], ['rare', 'raro', 'rar', '희귀'], ['legendary', 'legendario', 'llegendari', '전설']];
const PACKS = { pack1: ['Heroi llegendari', ' I'], pack2: ['Heroi llegendari', ' II'], pack3: ['Heroi rar', ''], pack4: ['Heroi poc comú', ''] };
const PASSIS = { temp1: 'Passi de cristall', temp2: 'Passi negre' };
const P = {
  safirs: ['The blue currency: open chests and jars, and shop at the daily stall.', 'La moneda azul: para abrir cofres y jarras, y para la tienda del día.', 'La moneda blava: per obrir cofres i gerres, i per a la botiga del dia.', '파란색 재화입니다. 상자와 항아리를 열고 오늘의 상점에서 사용합니다.'],
  espelmes: ['Each one grants an entry to the sapphire dungeon.', 'Cada una da una entrada a la mazmorra de los zafiros.', 'Cada una dona una entrada a la masmorra dels safirs.', '한 자루당 사파이어 던전에 한 번 입장할 수 있습니다.'],
  frag: ['{n} {r} hero shards', '{n} fragmentos de héroe {r}', '{n} fragments d’heroi {r}', '{r} 영웅 조각 {n}개'],
  peca: ['a good piece of gear', 'una buena pieza de equipo', 'una peça d’equip bona', '좋은 장비 1개'],
  mes: ['Unlocks another row of rewards in the quest pass until the end of the month.', 'Abre otra fila de premios del pase de misiones hasta fin de mes.', 'Obre una altra fila de premis del passi de missions fins a final de mes.', '이달 말까지 임무 패스의 보상 줄을 하나 더 엽니다.'],
  temporada: ['Unlocks another row of rewards in the pass for the whole season.', 'Abre otra fila de premios del pase mientras dura la temporada.', 'Obre una altra fila de premis del passi mentre dura la temporada.', '시즌이 끝날 때까지 패스의 보상 줄을 하나 더 엽니다.'],
  guardiola: ['Break the bank and collect the sapphires inside.', 'Rompe la hucha y recoge los zafiros que hay dentro.', 'Trenca la guardiola i recull els safirs que hi ha dins.', '저금통을 깨고 안에 든 사파이어를 가져갑니다.'],
};

const LANGS = ['en', 'es', 'ca', 'ko'];
I18N.tables(...TAULES);
const corb = Object.values(CORB.LOTS).flat();
const lotCorb = (id) => corb.find((x) => x.id === id);
const passi = (id) => MISSIONS.COLUMNES.find((c) => c.id === id) || { name: PASSIS[id] };

const quant = (n, nom) => (I18N.getLang() === 'ko' ? `${I18N.tr(nom)} ${I18N.num(n)}개` : `${I18N.num(n)} ${I18N.tr(nom).toLowerCase()}`);
function coses(que, i) {
  const L = [];
  for (const [r, n] of Object.entries(que.frags || {})) L.push(P.frag[i].replace('{n}', n).replace('{r}', RAR[r][i]));
  if (que.peca) L.push(P.peca[i]);
  for (const k of ['espelmes', 'torxes', 'granats', 'safirs']) if (que[k]) L.push(quant(que[k], MONEDES[k].name));
  return L.join(', ');
}
function fitxa(id, i) {
  const { tr } = I18N;
  if (BOTIGA.SAFIRS[id]) return [quant(BOTIGA.SAFIRS[id], 'Safirs'), P.safirs[i]];
  if (BOTIGA.ESPELMES[id]) return [quant(BOTIGA.ESPELMES[id], 'Espelmes blaves'), P.espelmes[i]];
  if (PACKS[id]) {
    const { r, frags, safirs } = BOTIGA.PACKS.find((p) => p.id === id);
    return [`${tr(PACKS[id][0])}${PACKS[id][1]}`, coses({ frags: { [r]: frags }, safirs }, i)];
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
console.log('Fet amb `node tools/productes.mjs`: no s’edita a mà. Tots són productes d’un sol pagament. L’identificador ha de ser exactament aquest. El preu base és en euros, i Google Play en fa el de cada país.\n');
console.log('| Identificador | Preu base | English | Castellano | Català | 한국어 |\n|---|---:|---|---|---|---|');
for (const f of files) console.log(`| \`${f.id}\` | ${f.eur.toFixed(2).replace('.', ',')} € | ${f.textos.map(([n, d]) => `**${n}**<br>${d}`).join(' | ')} |`);
