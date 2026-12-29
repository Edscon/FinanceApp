// taules.js — totes les taules de dades amb text que es veu, per traduir-les (vegeu i18n.js)
import { HEROES, ENEMIES, TRAITS, PROPS, TIPS } from './data.js';
import { RELIC, SETS, RARITY } from './relics.js';
import * as RUN from './run.js';
import { UPGRADES } from './meta.js';
import { BESTIARI, FITES, GENT } from './codex.js';
import { REPTES } from './mestria.js';
import * as HEROIS from './herois.js';
import * as EIXAM from './eixam-dades.js';
import { TROBALLES, RARESES } from './eixam-troballes.js';
import { LLOCS, PECES, GRAUS, QUE } from './equip.js';
import { VESTITS } from './vestits.js';
import { TEMPORADES } from './temporada.js';

export const ALL = [HEROES, ENEMIES, TRAITS, PROPS, { text: TIPS }, { list: RARITY }, RELIC, SETS, RUN.ZONES, RUN.DUNGEONS, RUN.LEVELS, RUN.NORMES, RUN.KINDS, RUN.TUTOR, RUN.DEEP, RUN.PACTS, RUN.RULES, RUN.TROBADES, RUN.ARMES, RUN.TRACTES, UPGRADES, BESTIARI, FITES, GENT, REPTES, HEROIS, EIXAM.TRETS, EIXAM.ARTEFACTES, EIXAM.RECEPTES, EIXAM.EXTRES, EIXAM.FOES, EIXAM.PREMIS, EIXAM.MENES, EIXAM.REACCIONS, LLOCS, PECES, GRAUS, QUE, TROBALLES, RARESES, VESTITS, TEMPORADES];
