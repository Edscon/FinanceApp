// taules.js — totes les taules de dades amb text que es veu, per traduir-les (vegeu i18n.js)
import { HEROES, ENEMIES, TRAITS, PROPS, TIPS } from './data.js';
import { RELICS, SETS, RARITY } from './relics.js';
import * as RUN from './run.js';
import { UPGRADES } from './meta.js';
import { BESTIARI, FITES } from './codex.js';
import { REPTES } from './mestria.js';
import * as HEROIS from './herois.js';

export const ALL = [HEROES, ENEMIES, TRAITS, PROPS, { text: TIPS }, { list: RARITY }, RELICS, SETS, RUN.ZONES, RUN.KINDS, RUN.TUTOR, RUN.DEEP, RUN.PACTS, RUN.RULES, UPGRADES, BESTIARI, FITES, REPTES, HEROIS];
