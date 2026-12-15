import { SENTINELA_CAIDO_BOSS } from './sentinela-caido.js';
import { GUARDIAO_DO_PANTANO_BOSS } from './guardiao-do-pantano.js';
import { GUARDIAO_DA_FLORESTA_BOSS } from './guardiao-da-floresta.js';
import { GIGANTE_DE_GELO_ANCIAO_BOSS } from './gigante-de-gelo-anciao.js';
export const BOSS_DEFINITIONS = Object.freeze({
 [SENTINELA_CAIDO_BOSS.id]: SENTINELA_CAIDO_BOSS,
 [GUARDIAO_DO_PANTANO_BOSS.id]: GUARDIAO_DO_PANTANO_BOSS,
 [GUARDIAO_DA_FLORESTA_BOSS.id]: GUARDIAO_DA_FLORESTA_BOSS,
 [GIGANTE_DE_GELO_ANCIAO_BOSS.id]: GIGANTE_DE_GELO_ANCIAO_BOSS
});
export function getBossDefinition(id) { return BOSS_DEFINITIONS[id] || null; }
