/** Catálogo único de cartas. Cada carta concede no máximo uma habilidade automática, cinco passivas e uma skin. */
export const WAIFU_CATALOG = Object.freeze([ 
  Object.freeze({
    id: 'hecathria',
    name: 'Hécathria',
    displaySpeciesName: 'Hécathria',
    rarity: 'Lendário',
    description: 'Uma presença abissal que domina a ruína e transforma a resistência dos inimigos em vantagem para sua invocadora.',
    cardAsset: 'assets/cards/waifus/Hécathria.webp',
    activeAbility: Object.freeze({
      id: 'hecathria-decreto-da-ruina',
      name: 'Decreto da Ruína',
      description: 'Área: 450 | Dano: 3/s | Duração: 8 s | Recarga: 10 s | Energia: 30',
      flavorDescription: 'Cria um campo centrado na protagonista que causa dano contínuo aos inimigos próximos.',
      kind: 'area-damage-over-time',
      iconAsset: 'assets/ui/abilities/hecathria-decree-of-ruin.svg',
      radius: 450,
      damagePerTick: 3,
      tickIntervalMs: 1000,
      durationMs: 8000,
      cooldownMs: 10000,
      energyCost: 30,
      cost: Object.freeze({ energy: 30 }),
      targeting: Object.freeze({ type: 'area-around-caster', radius: 450 }),
      vfx: Object.freeze({ animationKey: 'hecathria-decree-vfx', frameKey: 'hecathria-decree-vfx-000' }),
      effects: Object.freeze([Object.freeze({ type: 'damage-over-time', statusId: 'hecathria-ruin', value: 3, intervalMs: 1000, durationMs: 8000, vfxSize: 900 })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'hecathria-pacto-infernal',
        name: 'Pacto Infernal',
        description: 'Energia recebida ao sofrer dano: +1 por golpe',
        valueDescription: '+1 de energia a cada golpe recebido.',
        flavorDescription: 'Concede 1 ponto de energia sempre que recebe um golpe.',
        combatEffect: Object.freeze({ type: 'damage-to-energy', amount: 1 }),
        trigger: 'damage-taken',
        effects: Object.freeze([Object.freeze({ type: 'gain-energy', amount: 1 })]),
        statusSummary: 'Concede 1 ponto de energia por golpe recebido.'
      }),
      Object.freeze({
        id: 'hecathria-marca-da-condenacao',
        name: 'Marca da Condenação',
        description: 'Dano adicional contra inimigos afetados pelo Decreto da Ruína: +1',
        valueDescription: '+1 de dano contra alvos sob o efeito do Decreto da Ruína.',
        flavorDescription: 'A protagonista causa 1 ponto adicional de dano aos inimigos atingidos pelo dano contínuo do Decreto da Ruína.',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 1, condition: Object.freeze({ targetHasStatus: 'hecathria-ruin' }) })]),
        statusSummary: '+1 de dano contra inimigos afetados pelo Decreto da Ruína.'
      }),
      Object.freeze({
        id: 'hecathria-heranca-abissal',
        name: 'Herança Abissal',
        description: 'Dano: +1 por eliminação | Máximo: +5 | Duração: 6 s',
        valueDescription: '+1 de dano por eliminação, até +5, durante 6 segundos.',
        flavorDescription: 'Cada inimigo eliminado concede +1 de dano temporário, até +5; novas eliminações renovam a duração.',
        combatEffect: Object.freeze({ type: 'damage-per-kill', bonusPerStack: 1, maxStacks: 5, durationMs: 6000 }),
        trigger: 'kill',
        effects: Object.freeze([Object.freeze({ type: 'apply-status', target: 'self', status: 'hecathria-abyssal-inheritance', durationMs: 6000, stackOn: 'stack', maxStacks: 5, stacks: 1 })]),
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 1, perStack: true, stackTarget: 'caster', stackStatus: 'hecathria-abyssal-inheritance' })]),
        statusSummary: '+1 de dano por eliminação, até +5, durante 6 segundos.'
      })
    ])
  }),
  Object.freeze({
    id: 'orca',
    name: 'Orca',
    displaySpeciesName: 'Orca',
    rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/ogra.webp',
    description: 'Uma guerreira orc de força impressionante e espírito resiliente. Sua presença firme inspira resistência diante dos perigos.',
    activeAbility: Object.freeze({
      id: 'orca-regeneracao-orca',
      name: 'Regeneração Orca',
      iconAsset: 'assets/ui/abilities/ogra-regeneration.svg',
      description: 'Cura: 10 de vida/s | Duração: 3 s | Recarga: 15 s',
      flavorDescription: 'A vitalidade da Orca restaura gradualmente a vida do protagonista.',
      kind: 'heal-over-time',
      healPerSecond: 10, tickIntervalMs: 1000, durationMs: 3000, cooldownMs: 15000,
      energyCost: 0,
      cost: Object.freeze({ energy: 0 }),
      targeting: Object.freeze({ type: 'self' }),
      effects: Object.freeze([Object.freeze({ type: 'orca-regeneration' })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'orca-regeneracao-brutal', name: 'Regeneração Brutal',
        description: 'Regeneração de vida: +1,5/s', flavorDescription: 'A constituição resistente da Orca acelera a recuperação de vida fora de combate.',
        effect: Object.freeze({ stat: 'healthRegen', mode: 'flat', value: 1.5 }) }),
      Object.freeze({ id: 'orca-vitalidade-colossal', name: 'Vitalidade Colossal',
        description: 'Vida máxima: +150', flavorDescription: 'A força vital da Orca amplia a vida máxima do protagonista.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 150 }) })
    ])
  }),
  Object.freeze({
    id: 'azrathia', name: 'Azrathia', displaySpeciesName: 'Azrathia',
    rarity: 'Épico',
    cardAsset: 'assets/cards/waifus/azrathia.webp',
    description: 'Uma guardiã ligada ao poder do Sentinela Caído. Azrathia domina a força sísmica e carrega a determinação de proteger aqueles que lutam ao seu lado.',
    activeAbility: Object.freeze({
      id: 'azrathia-seismic-rupture',
      name: 'Ruptura Sísmica',
      description: 'Dano: 28 | Área: 3 m | Atordoamento: 1,5 s | Recarga: 12 s | Energia: 25',
      flavorDescription: 'Canaliza a força do Sentinela Caído no solo, liberando uma onda sísmica que fere e atordoa os inimigos próximos.',
      kind: 'area-stun',
      iconAsset: 'assets/ui/abilities/azrathia-seismic-impact.webp',
      damage: 28, intimacyDamagePerLevel: 2, radius: 225, castMs: 650,
      stunMs: 1500, cooldownMs: 12000, energyCost: 25,
      cost: Object.freeze({ energy: 25 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'azrathia-rupture' })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'azrathia-sentinel-armor', name: 'Couraça do Sentinela',
        description: 'Defesa: +8', flavorDescription: 'A resistência do antigo guardião reforça a defesa de quem equipa Azrathia.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 8, intimacyPerLevel: 0.5 }) }),
      Object.freeze({ id: 'azrathia-ancient-fury', name: 'Fúria Ancestral',
        description: 'Velocidade de ataque: +15%', flavorDescription: 'A fúria do Sentinela acelera os ataques do jogador.',
        effect: Object.freeze({ stat: 'attackSpeed', mode: 'percent', value: 15, intimacyPerLevel: 1 }) }),
      Object.freeze({ id: 'azrathia-colossal-resilience', name: 'Resistência Colossal',
        description: 'Vida máxima: +100', flavorDescription: 'A robustez colossal do Sentinela amplia a vida máxima do jogador.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 100, intimacyPerLevel: 5 }) })
    ])
  }),
  Object.freeze({
    id: 'slime-maiden',
    name: 'Slime',
    displaySpeciesName: 'Slime',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/card_slime.webp',
    description: 'Uma criatura gelatinosa que aprendeu a assumir uma forma humanoide. Sua resistência incomum protege quem a equipa, enquanto sua gosma azul atinge os inimigos à distância.',
    activeAbility: Object.freeze({ id: 'blue-slime-projectile', name: 'Gosma Azul', description: 'Dano: 10 | Recarga: 10 s | Energia: 10', flavorDescription: 'Dispara um projétil de gosma azul contra o inimigo.', kind: 'projectile', iconAsset: 'assets/ui/abilities/blue-slime-skill-final.png', damage: 10, intimacyDamagePerLevel: 1, cooldownMs: 10000, energyCost: 10, projectileSpeed: 520, cost: Object.freeze({ energy: 10 }), targeting: Object.freeze({ type: 'current-target' }), effects: Object.freeze([Object.freeze({ type: 'blue-slime-projectile' })]) }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'slime-vitality', name: 'Vitalidade Gelatinosa', description: 'Vida máxima: +100', flavorDescription: 'A constituição gelatinosa aumenta a resistência e a vida máxima.', valueDescription: 'Vida máxima', effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 100, intimacyPerLevel: 5 }) }),
      Object.freeze({ id: 'slime-natural-defense', name: 'Defesa Natural', description: 'Defesa: +5', flavorDescription: 'A camada gelatinosa reforça a defesa contra ataques.', valueDescription: 'Defesa', effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5, intimacyPerLevel: 0.5 }) })
    ]),
    skin: Object.freeze({ id: 'slime-skin-transformation', name: 'Transformação Slime', description: 'Alterna manualmente entre a aparência básica e a Skin 2.', skinId: 'skin_2' })
  }),
  Object.freeze({
    id: 'globina', name: 'Globina', displaySpeciesName: 'Globina', rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/globina.webp',
    description: 'Uma ladina goblin ágil e astuta. Suas adagas envenenadas enfraquecem os inimigos, enquanto sua precisão e mobilidade favorecem ataques rápidos.',
    activeAbility: Object.freeze({
      id: 'globina-adaga-envenenada', name: 'Adaga Envenenada',
      description: 'Dano inicial: 8 | Veneno: 2/s por 3 s | Recarga: 12 s | Energia: 12',
      flavorDescription: 'Lança uma adaga envenenada contra o alvo, causando dano no impacto e dano contínuo por veneno.',
      kind: 'projectile', iconAsset: 'assets/ui/abilities/globina-poison-dagger.svg',
      damage: 8, intimacyDamagePerLevel: 1, poisonDamagePerTick: 2,
      poisonIntervalMs: 1000, poisonDurationMs: 3000, cooldownMs: 12000,
      energyCost: 12, projectileSpeed: 560,
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'globina-poison-dagger' })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'globina-precisao-goblin', name: 'Precisão Goblin',
        description: 'Penetração: +4', flavorDescription: 'A precisão natural da Globina melhora a capacidade de atravessar a defesa dos inimigos.',
        valueDescription: 'Penetração', effect: Object.freeze({ stat: 'penetration', mode: 'flat', value: 4, intimacyPerLevel: 0.5 }) }),
      Object.freeze({ id: 'globina-agilidade-sombria', name: 'Agilidade Sombria',
        description: 'Velocidade de movimento: +10%', flavorDescription: 'A leveza e a astúcia da Globina aumentam a velocidade de movimento da protagonista.',
        valueDescription: 'Velocidade de movimento', effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 10, intimacyPerLevel: 0.5 }) })
    ])
  }),

  Object.freeze({
    id: 'yuki',
    name: 'Yuki',
    displaySpeciesName: 'Yuki',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/yuki.webp',
    description: 'Uma loba das neves ágil e resistente, capaz de enfraquecer inimigos com ataques congelantes.',
    activeAbility: Object.freeze({
      id: 'yuki-mordida-congelante',
      name: 'Mordida Congelante',
      description: 'Dano: 12 | Lentidão: 25% por 2 s | Recarga: 10 s | Energia: 12',
      flavorDescription: 'Uma mordida envolta em gelo causa dano e reduz temporariamente a velocidade do alvo.',
      kind: 'single-target-control',
      damage: 12, cooldownMs: 10000, energyCost: 12,
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([
        Object.freeze({ type: 'damage', target: 'target', value: 12 }),
        Object.freeze({ type: 'apply-status', target: 'target', status: 'yuki-frost-slow', durationMs: 2000, control: true, metadata: Object.freeze({ speedMultiplier: 0.75 }) })
      ])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'yuki-instinto-invernal', name: 'Instinto Invernal',
        description: 'Velocidade de movimento: +5%', valueDescription: 'Velocidade de movimento',
        flavorDescription: 'O instinto aguçado aumenta a velocidade de movimento.',
        effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 5 }) }),
      Object.freeze({ id: 'yuki-pelagem-espessa', name: 'Pelagem Espessa',
        description: 'Defesa: +3', valueDescription: 'Defesa',
        flavorDescription: 'A pelagem densa aumenta a defesa.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 3 }) })
    ])
  }),
  Object.freeze({
    id: 'diana',
    name: 'Diana',
    displaySpeciesName: 'Diana',
    rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/diana.webp',
    description: 'Uma guerreira de grande força e resistência, especializada em golpes pesados.',
    activeAbility: Object.freeze({
      id: 'diana-golpe-esmagador',
      name: 'Golpe Esmagador',
      description: 'Dano: 20 | Recarga: 10 s',
      flavorDescription: 'Desfere um golpe pesado contra um único inimigo.',
      kind: 'single-target-damage',
      damage: 20,
      cooldownMs: 10000,
      energyCost: 0,
      cost: Object.freeze({ energy: 0 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 20 })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'diana-forca-colossal',
        name: 'Força Colossal',
        description: 'Ataque: +5',
        valueDescription: 'Ataque',
        flavorDescription: 'A força de Diana aumenta o poder de ataque.',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 5 })
      }),
      Object.freeze({
        id: 'diana-pele-resistente',
        name: 'Pele Resistente',
        description: 'Defesa: +4',
        valueDescription: 'Defesa',
        flavorDescription: 'A resistência de Diana aumenta a defesa.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 4 })
      })
    ])
  }),
  Object.freeze({
    id: 'thea', name: 'Thea', displaySpeciesName: 'Thea', rarity: 'Raro',
    cardAsset: 'assets/cards/waifus/thea.webp',
    description: 'Uma especialista em magia glacial, capaz de erguer pilares de gelo e resistir ao frio extremo.',
    activeAbility: Object.freeze({
      id: 'thea-pilar-de-gelo', name: 'Pilar de Gelo',
      description: 'Dano: 24 | Recarga: 12 s | Energia: 18',
      flavorDescription: 'Ergue um pilar de gelo sob os pés do inimigo, causando dano.',
      kind: 'single-target-damage', damage: 24, castMs: 800, cooldownMs: 12000, energyCost: 18,
      iconAsset: 'assets/ui/abilities/thea-ice-pillar.svg',
      cost: Object.freeze({ energy: 18 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'thea-ice-pillar' })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'thea-resistencia-glacial', name: 'Resistência Glacial',
        description: 'Dano recebido de criaturas de gelo: -3',
        flavorDescription: 'Reduz em 3 o dano recebido de criaturas de gelo.',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({
          type: 'damage-modifier', mode: 'flat', value: -3, direction: 'incoming', minimumDamage: 1,
          condition: Object.freeze({ sourceSpeciesIds: Object.freeze(['lobo-invernal', 'ice-golem', 'gigante-de-gelo-anciao']) })
        })])
      }),
      Object.freeze({
        id: 'thea-forca-glacial', name: 'Força Glacial',
        description: 'Ataque: +4', flavorDescription: 'A energia glacial aumenta o poder de ataque.',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 4 })
      }),
      Object.freeze({
        id: 'thea-vitalidade-invernal', name: 'Vitalidade Invernal',
        description: 'Vida máxima: +50', flavorDescription: 'A resistência ao frio aumenta a vida máxima.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 50 })
      })
    ])
  })

]);
const PASSIVE_STATS = new Set(['attack','defense','penetration','attackSpeed','movementSpeed','maxHealth','maxEnergy','healthRegen','energyRegen','tenacity']);
export function validateWaifuDefinition(definition) {
  if (!definition || typeof definition.id !== 'string' || !definition.id || typeof definition.cardAsset !== 'string' || !definition.cardAsset || typeof definition.displaySpeciesName !== 'string' || !definition.displaySpeciesName.trim()) return false;
  if (definition.activeAbility && (!definition.activeAbility.id || !definition.activeAbility.kind ||
      !Number.isFinite(definition.activeAbility.cost?.energy) ||
      !['self','current-target','area-around-caster'].includes(definition.activeAbility.targeting?.type) ||
      !Array.isArray(definition.activeAbility.effects) || !definition.activeAbility.effects.length)) return false;
  const passives = definition.passiveAbilities ?? [];
  if (!Array.isArray(passives) || passives.length > 5) return false;
  const ids = new Set();
  for (const passive of passives) {
    if (!passive?.id || ids.has(passive.id) || !passive.name) return false;
    const effect = passive.effect;
    if (effect) {
      if (!PASSIVE_STATS.has(effect.stat) || !['flat','percent'].includes(effect.mode) ||
          !Number.isFinite(effect.value) || !Number.isFinite(effect.perLevel ?? 0) ||
          !Number.isFinite(effect.intimacyPerLevel ?? 0)) return false;
    } else {
      const effects = passive.effects ?? [];
      const modifiers = passive.modifiers ?? [];
      if (!Array.isArray(effects) || !Array.isArray(modifiers) || (!effects.length && !modifiers.length)) return false;
      for (const descriptor of [...effects, ...modifiers]) {
        if (!descriptor || !['gain-energy','damage-modifier','apply-status'].includes(descriptor.type)) return false;
        if (descriptor.type === 'gain-energy' &&
            (!Number.isFinite(descriptor.amount) && (!Number.isFinite(descriptor.ratioOfDamage) || !Number.isFinite(descriptor.maxPerHit)))) return false;
        if (descriptor.type === 'damage-modifier' &&
            (!['flat','percent'].includes(descriptor.mode) || !Number.isFinite(descriptor.value))) return false;
        if (descriptor.type === 'apply-status' &&
            (typeof descriptor.status !== 'string' || !descriptor.status || !Number.isFinite(descriptor.durationMs) ||
             !['self','target','area'].includes(descriptor.target))) return false;
      }
      if (!['damage-taken','damage-dealt','kill','cast','always'].includes(passive.trigger)) return false;
    }
    ids.add(passive.id);
  }
  if (definition.skin && (!definition.skin.id || !definition.skin.skinId)) return false;
  return true;
}
export function getWaifuDefinition(id) { return WAIFU_CATALOG.find(entry => entry.id === id) || null; }
export function getIntimacyScaledValue(base, perLevel, intimacyLevel = 1) {
  const value = Number(base) || 0, increment = Number(perLevel) || 0;
  const level = Math.max(1, Math.floor(Number(intimacyLevel) || 1));
  const bonus = increment * (level - 1);
  return { base: value, bonus, total: value + bonus };
}
