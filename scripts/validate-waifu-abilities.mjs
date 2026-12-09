import { WAIFU_CATALOG, validateWaifuDefinition } from '../src/data/waifus/catalog.js';

const invalid = WAIFU_CATALOG.filter(definition => !validateWaifuDefinition(definition));
if (invalid.length) {
  throw new Error('Definições de habilidades inválidas: ' + invalid.map(definition => definition.id).join(', '));
}
