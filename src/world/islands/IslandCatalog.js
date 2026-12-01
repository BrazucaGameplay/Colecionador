import { ISLAND_01_CONFIG } from './floresta-dos-novatos/config.js';

const ISLANDS = Object.freeze([
  Object.freeze({ id: 'island-01', name: 'Floresta dos Novatos', order: 1, available: true, description: 'A primeira ilha de exploração.', config: ISLAND_01_CONFIG }),
  Object.freeze({ id: 'future-islands', name: 'Novas ilhas', order: 999, available: false, placeholder: true, description: 'Novos destinos serão revelados em futuras expansões.' })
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
