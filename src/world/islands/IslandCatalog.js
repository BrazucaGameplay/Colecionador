import { ISLAND_01_CONFIG } from './floresta-dos-novatos/config.js';
import { ISLAND_02_CONFIG } from './cordilheira-nefasta/config.js';
import { ISLAND_03_CONFIG } from './pantano-dos-olhos/config.js';
import { ISLAND_04_CONFIG } from './glacial/config.js';
import { ISLAND_05_CONFIG } from './masmorra-glacial/config.js';
import { ISLAND_06_CONFIG } from './bosque-do-guardiao/config.js';
import { ISLAND_07_CONFIG } from './base/config.js';

const ISLANDS = Object.freeze([
  Object.freeze({ id: 'island-07', name: 'Base', order: 1, available: true, description: 'Planeta central e ponto de retorno do jogador.', config: ISLAND_07_CONFIG }),
  Object.freeze({ id: 'island-01', name: 'Floresta dos Novatos', order: 2, available: true, description: 'Área de exploração para iniciantes.', config: ISLAND_01_CONFIG }),
  Object.freeze({ id: 'island-06', name: 'Bosque do Guardião', order: 3, available: true, description: 'Clareira verde cercada por rochedos e árvores.', config: ISLAND_06_CONFIG }),
  Object.freeze({ id: 'island-02', name: 'Cordilheira Nefasta', order: 4, available: true, description: 'Cordilheira de picos rochosos e passagens perigosas.', config: ISLAND_02_CONFIG }),
  Object.freeze({ id: 'island-03', name: ISLAND_03_CONFIG.name, order: 5, available: true, description: 'Pântano de ruínas antigas e vegetação inquietante.', config: ISLAND_03_CONFIG }),
  Object.freeze({ id: 'island-04', name: ISLAND_04_CONFIG.name, order: 6, available: true, description: 'Região de terreno congelado.', config: ISLAND_04_CONFIG }),
  Object.freeze({ id: 'island-05', name: 'Masmorra Glacial', order: 7, available: true, description: 'Arena glacial cercada por muralhas de gelo.', config: ISLAND_05_CONFIG }),
  Object.freeze({ id: 'future-islands', name: 'Novos destinos', order: 999, available: false, placeholder: true, description: 'Novos locais serão revelados em futuras expansões.' })
]);

export function getIslandCatalog() {
  return ISLANDS.map(({ config, ...entry }) => Object.freeze({ ...entry }));
}
export function getIslandDefinition(id) {
  return ISLANDS.find(entry => entry.id === id && entry.available && entry.config)?.config || null;
}
export function isIslandAvailable(id) {
  return ISLANDS.some(entry => entry.id === id && entry.available && Boolean(entry.config));
}
