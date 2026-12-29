/**
 * Tabelas de drop de waifus por origem. As chaves usam "boss:<id>" ou
 * "monster:<id>" para impedir colisões entre espécies e Bosses.
 */
const WAIFU_QUALITY_WEIGHTS = Object.freeze([
  Object.freeze({ quality: 'S', weight: 0.1 }),
  Object.freeze({ quality: 'A', weight: 2 }),
  Object.freeze({ quality: 'B', weight: 3 }),
  Object.freeze({ quality: 'C', weight: 4 }),
  Object.freeze({ quality: 'D', weight: 90.9 })
]);

export const WAIFU_DROP_TABLES = Object.freeze({
  'boss:gigante-de-gelo-anciao': Object.freeze([
    Object.freeze({
      id: 'gigante-de-gelo-anciao-thea-card',
      kind: 'waifu-card',
      waifuId: 'thea',
      name: 'Thea',
      chance: 0.20,
      qualityWeights: Object.freeze([
          Object.freeze({ quality: 'S', weight: 0.1 }),
          Object.freeze({ quality: 'A', weight: 2 }),
          Object.freeze({ quality: 'B', weight: 3 }),
          Object.freeze({ quality: 'C', weight: 4 }),
          Object.freeze({ quality: 'D', weight: 90.9 })
        ])
    })
  ]),

  'boss:sentinela-caido': Object.freeze([
    Object.freeze({
      id: 'sentinela-caido-azrathia-card',
      kind: 'waifu-card',
      waifuId: 'azrathia',
      name: 'Azrathia',
      chance: 0.20,
      qualityWeights: WAIFU_QUALITY_WEIGHTS
    }),
  ]),

  'boss:guardiao-da-floresta': Object.freeze([
    Object.freeze({
      id: 'guardiao-da-floresta-sylvaria-card',
      kind: 'waifu-card',
      waifuId: 'sylvaria',
      name: 'Sylvaria',
      chance: 0.20,
      qualityWeights: WAIFU_QUALITY_WEIGHTS
    })
  ])
});

export function getWaifuDropTable(sourceKey) {
  return WAIFU_DROP_TABLES[sourceKey] || Object.freeze([]);
}