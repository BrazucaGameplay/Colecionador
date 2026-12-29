/**
 * Tabelas de drop exclusivas por espécie.
 *
 * Cada espécie declara sua própria tabela; não há fallback compartilhado
 * que faça um monstro conceder conteúdo de outra espécie.
 *
 * Chance das cartas: 20% por morte elegível da espécie correspondente.
 * Qualidade é sorteada somente quando a carta cai.
 */
export const MONSTER_DROP_TABLES = Object.freeze({
  slime: Object.freeze([
    Object.freeze({
      id: 'slime-maiden-card',
      kind: 'waifu-card',
      waifuId: 'slime-maiden',
      name: 'Slime',
      chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({
      id: 'slime-rose',
      kind: 'item',
      itemId: 'rose',
      name: 'Rosa',
      chance: 0.30
    })
  ]),
  orc: Object.freeze([
    Object.freeze({
      id: 'orc-orca-card',
      kind: 'waifu-card',
      waifuId: 'orca',
      name: 'Orca',
      chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({ id: 'orc-rose', kind: 'item', itemId: 'rose', name: 'Rosa', chance: 0.30 })
  ]),
  'ice-golem': Object.freeze([
    Object.freeze({
      id: 'ice-golem-diana-card',
      kind: 'waifu-card',
      waifuId: 'diana',
      name: 'Diana',
      chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({ id: 'ice-golem-rose', kind: 'item', itemId: 'rose', name: 'Rosa', chance: 0.30 })
  ]),
  'lobo-invernal': Object.freeze([
    Object.freeze({
      id: 'lobo-invernal-yuki-card',
      kind: 'waifu-card',
      waifuId: 'yuki',
      name: 'Yuki',
      chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({ id: 'lobo-invernal-rose', kind: 'item', itemId: 'rose', name: 'Rosa', chance: 0.30 })
  ]),
  'goblin-xama': Object.freeze([
    Object.freeze({
      id: 'goblin-xama-globina-xama-card', kind: 'waifu-card',
      waifuId: 'globina-xama', name: 'Globina Xamã', chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({ id: 'goblin-xama-rose', kind: 'item', itemId: 'rose', name: 'Rosa', chance: 0.30 })
  ]),
  goblin: Object.freeze([
    Object.freeze({
      id: 'goblin-globina-card', kind: 'waifu-card', waifuId: 'globina',
      name: 'Globina', chance: 0.20,
      qualityWeights: Object.freeze([
        Object.freeze({ quality: 'S', weight: 0.1 }),
        Object.freeze({ quality: 'A', weight: 2 }),
        Object.freeze({ quality: 'B', weight: 3 }),
        Object.freeze({ quality: 'C', weight: 4 }),
        Object.freeze({ quality: 'D', weight: 90.9 })
      ])
    }),
    Object.freeze({ id: 'goblin-rose', kind: 'item', itemId: 'rose', name: 'Rosa', chance: 0.30 })
  ])
});

export function getMonsterDropTable(speciesId) {
  return MONSTER_DROP_TABLES[speciesId] || Object.freeze([]);
}
