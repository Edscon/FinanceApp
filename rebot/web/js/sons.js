// sons.js — quin so (i quina vibració) correspon a cada cosa que passa a la sala.
import * as A from './audio.js';
import { ENEMIES } from './data.js';

const STRIKE = { blaze: 'flama', sip: 'xucla', chain: 'cadena', thrash: 'cadena', hunt: 'passos', clout: 'clau', cages: 'gabies', lash: 'fils', clapper: 'dong', gate: 'forca', chunks: 'slam', grab: 'roots', fork: 'forca', crows: 'corbs', hop: 'slam', sow: 'seeds', hush: 'soft', snuff: 'slam', cuckoo: 'bite', beak: 'beam', hands: 'beam', swing: 'toll', midnight: 'toll', rewind: 'summon', eclipse: 'toll', gloom: 'slam', glint: 'beam', sing: 'toll', shove: 'bite', peal: 'toll', knell: 'toll', rows: 'roots', rain: 'lob', shift: 'summon', beam: 'beam', lob: 'lob', slam: 'slam', toll: 'toll', croak: 'croak', spores: 'spores', roots: 'roots', seeds: 'seeds', spikes: 'spikes', summon: 'summon', spit: 'spit', sting: 'bite', mend: 'mend' };

export function onEvent(ev, s) {
  switch (ev.t) {
    case 'launch':
      A.play('launch', { power: ev.power ?? 1 });
      if ((ev.power ?? 1) > 0.5) A.buzz(Math.round(10 * (ev.power ?? 1)));
      break;
    case 'bounce':
      // Com més fort pica, més so
      A.play('bounce', { n: ev.n, k: Math.min(1, (ev.v ?? 200) / 300) });
      if (ev.what === 'carbassa') A.play('carbassa', { k: Math.min(1, (ev.v ?? 200) / 300) });
      // La ratxa se sent: un toc quan arriba a 4, 8 i 12 rebots
      if (ev.n === 4 || ev.n === 8 || ev.n === 12) A.play('streak', { k: ev.n / 4 });
      break;
    case 'hit': {
      const e = s.enemies.find((o) => o.id === ev.id);
      if (ev.src !== 'hero') A.play('soft');
      else if (ev.guard || (e && (ENEMIES[e.type].armor || e.trait === 'blindat'))) A.play('clank');
      else {
        // ev.f: força del cop, de 0 a 1
        const f = ev.f ?? 0.6;
        A.play('hit', { n: ev.n, f });
        A.buzz(Math.round(8 + f * 16));
      }
      break;
    }
    case 'bonk':
      A.play('bonk');
      break;
    case 'kill': {
      const big = !!ENEMIES[ev.type].elite;
      A.play('kill', { big, n: s.shot ? s.shot.rebots : 0 });
      A.buzz(big ? [30, 40, 60] : 22);
      break;
    }
    case 'fall':
    case 'heroFall':
      A.play('fall');
      break;
    case 'smash':
      A.play(ev.type === 'carbassa' ? 'xof' : ev.type === 'gabia' || ev.type.startsWith('barrots') ? 'ferralla' : 'smash');
      break;
    // Les carbasses: topen amb una paret, enxampen algú o cauen a un forat
    case 'thud':
      A.play('carbassa', { k: Math.min(1, ev.v / 300) * 0.6 }, 0.05);
      break;
    case 'bowl':
      A.play('carbassa', { k: 1 });
      A.buzz(24);
      break;
    case 'sink':
      A.play('fall');
      break;
    // L'Hort: el Porquet s'estampa, la Mandràgora compta i crida, i les carbasses que broten
    case 'clonk':
      A.play('olla');
      A.buzz(30);
      break;
    case 'count':
      A.play('compta', { left: ev.left }, 0.02);
      break;
    case 'shriek':
      A.play('crit');
      A.buzz([50, 20, 90]);
      break;
    case 'sprout':
      A.play('brot', {}, 0.05);
      break;
    // El Pont: els fils de la Titella, la campana del Cavaller i el Troll, que trenca i cobra
    case 'tug':
      A.play('fils', {}, 0.03);
      break;
    case 'bell':
      A.play('dong');
      A.buzz([20, 20, 40]);
      break;
    case 'breach':
    case 'hole':
      A.play('runa', {}, 0.05);
      A.buzz([40, 30, 60]);
      break;
    // La Presó: les reixes, la cadena i les corregudes del Carceller
    case 'gates':
      A.play('reixa', { open: ev.open });
      A.buzz(12);
      break;
    case 'spring':
      A.play('reixa', { big: true }, 0);
      A.buzz([20, 20, 30]);
      break;
    case 'snap':
      if (ev.bad) A.play('clank');
      break;
    case 'chain':
      A.play('grillo');
      A.buzz([20, 20, 40]);
      break;
    case 'unchain':
      A.play('cadena', {}, 0.1);
      break;
    case 'haul':
      A.play('cadena', { drag: true }, 0);
      break;
    case 'toll':
      A.play(ev.n ? 'peatge' : 'deny');
      A.buzz(18);
      break;
    case 'refund':
      A.play('peatge', { back: true });
      break;
    case 'boom':
      A.play('boom');
      A.buzz(30);
      break;
    case 'brake':
      A.play('brake');
      break;
    case 'skill':
      A.play({ gir: 'gir', aleteig: 'aleteig', metxa: 'metxa', estrebada: 'estrebada', alenada: 'alenada', salt: 'salt', carta: 'carta' }[ev.kind] || 'brake');
      break;
    case 'burst':
      if (ev.what === 'roc') A.play('quake');
      else if (ev.what === 'armadura') A.play('slam');
      else if (ev.what === 'alenada') A.buzz(26); // el so ja l'ha fet l'habilitat
      else A.play(ev.what === 'bomba' || ev.what === 'campio' ? 'boom' : ev.what === 'metxa' ? 'flama' : 'burst');
      if (ev.what === 'roc' || ev.what === 'bomba' || ev.what === 'campio' || ev.what === 'metxa') A.buzz(30);
      break;
    case 'storm':
    case 'zap':
      A.play('zap');
      break;
    case 'block':
      A.play('block');
      break;
    case 'heal':
      A.play('heal');
      break;
    case 'extra':
      A.play('pick');
      break;
    case 'rush':
      A.play('embranzida', { k: Math.min(4, ev.n) });
      A.buzz([14, 30, 26]);
      break;
    case 'strike':
      A.play(STRIKE[ev.kind] || 'bite');
      break;
    case 'prick':
      A.play('spikes');
      break;
    case 'scald':
      A.play('flama');
      break;
    case 'glance':
      A.play('clank');
      break;
    case 'light':
      A.play('flama');
      A.buzz(12);
      break;
    case 'snuff':
    case 'dim':
      A.play('deny', {}, 0.1);
      break;
    case 'fissure':
      A.play('smash');
      A.buzz(30);
      break;
    case 'leap':
      A.play('dash');
      break;
    case 'phase':
      A.play('quake');
      A.buzz([40, 40, 80]);
      break;
    case 'ward':
      A.play('block');
      break;
    case 'heat':
      A.play('flama');
      A.buzz(14);
      break;
    case 'stuck':
      A.play('soft');
      A.buzz(20);
      break;
    case 'rubble':
      A.play('slam');
      break;
    case 'steam':
      A.play('spores');
      break;
    case 'weight':
    case 'clank':
      A.play('clank');
      A.buzz(18);
      break;
    // L'armadura de l'Escuder: cau a trossos, o se la torna a posar
    case 'crumble':
      A.play(ev.px == null ? 'ferralla' : 'fall');
      A.buzz(30);
      break;
    case 'wear':
      A.play('vestir');
      break;
    case 'march':
      A.play(ev.hit ? 'slam' : 'passos');
      break;
    // Les cartes del Carter: es claven a la paret, s'enlairen i arriben
    case 'pinned':
      A.play('clavat');
      break;
    case 'recall':
      A.play('carta', { back: true }, 0.05);
      break;
    case 'posted':
      if (!ev.alt) A.play('paper');
      break;
    case 'break':
      A.play('smash');
      A.buzz([30, 30, 60]);
      break;
    case 'trap':
      if (ev.kind === 'punxes') A.play('trap');
      break;
    case 'bump':
      A.play('bump');
      break;
    case 'dash':
      A.play('dash');
      break;
    case 'spawn':
      A.play('spawn');
      break;
    case 'hurt':
      A.play('hurt');
      A.buzz(60);
      break;
    case 'use':
      A.play(ev.kind === 'font' ? 'heal' : ev.kind === 'trobada' ? 'tap' : 'pick');
      break;
    case 'crack':
      A.play('smash', {}, 0.05);
      A.buzz(20);
      break;
    case 'pay':
      A.play('hurt');
      break;
    case 'full':
      A.play('deny');
      break;
    case 'exit':
      A.play('exit');
      break;
    case 'clear':
      A.play('clear');
      break;
    case 'dead':
      A.play('dead');
      break;
    case 'revive':
      A.play('revive');
      break;
    default:
  }
}
