import EffectRegistry from '../../systems/abilities/EffectRegistry.js';
import { buildActiveAbilityDescription } from './DescriptionBuilder.js';

/** Catálogo único de cartas. Cada carta concede no máximo uma habilidade automática, cinco passivas e uma skin. */
function createActiveAbility(definition) {
  return Object.freeze({ ...definition, description: buildActiveAbilityDescription(definition) });
}

export const WAIFU_CATALOG = Object.freeze([ 
  Object.freeze({
    id: 'hecathria',
    name: 'Hécathria',
    displaySpeciesName: 'Hécathria',
    rarity: 'Lendário',
    description: 'Uma presença abissal que domina a ruína e transforma a resistência dos inimigos em vantagem para sua invocadora.',
    cardAsset: 'assets/cards/waifus/Hécathria.webp',
    activeAbility: createActiveAbility({
      id: 'hecathria-decreto-da-ruina',
      name: 'Decreto da Ruína',
      flavorDescription: 'Cria um campo centrado na protagonista que causa dano contínuo aos inimigos próximos.',
      kind: 'area-damage-over-time',
      iconAsset: 'assets/ui/abilities/hecathria-decree-of-ruin.svg',
      radius: 450,
      damagePerTick: 45,
      tickIntervalMs: 1000,
      durationMs: 8000,
      cooldownMs: 10000,
      energyCost: 30,
      cost: Object.freeze({ energy: 30 }),
      targeting: Object.freeze({ type: 'area-around-caster', radius: 450 }),
      vfx: Object.freeze({ animationKey: 'hecathria-decree-vfx', frameKey: 'hecathria-decree-vfx-000' }),
      effects: Object.freeze([Object.freeze({ type: 'damage-over-time', statusId: 'hecathria-ruin', value: 45, intervalMs: 1000, durationMs: 8000, multiplier: Object.freeze({ stat: 'skillPower' }), vfxSize: 900 })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'hecathria-pacto-infernal',
        name: 'Pacto Infernal',
        description: 'Energia recebida ao sofrer dano: +5 por golpe',
        valueDescription: '+5 de energia a cada golpe recebido.',
        flavorDescription: 'Concede 5 pontos de energia sempre que recebe um golpe.',
        combatEffect: Object.freeze({ type: 'damage-to-energy', amount: 5 }),
        trigger: 'damage-taken',
        effects: Object.freeze([Object.freeze({ type: 'gain-energy', amount: 5 })]),
        statusSummary: 'Concede 5 pontos de energia por golpe recebido.'
      }),
      Object.freeze({
        id: 'hecathria-marca-da-condenacao',
        name: 'Marca da Condenação',
        description: 'Dano adicional contra inimigos afetados pelo Decreto da Ruína: +35',
        valueDescription: '+35 de dano contra alvos sob o efeito do Decreto da Ruína.',
        flavorDescription: 'A protagonista causa 35 pontos adicionais de dano aos inimigos atingidos pelo dano contínuo do Decreto da Ruína.',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 35, condition: Object.freeze({ targetHasStatus: 'hecathria-ruin' }) })]),
        statusSummary: '+35 de dano contra inimigos afetados pelo Decreto da Ruína.'
      }),
      Object.freeze({
        id: 'hecathria-heranca-abissal',
        name: 'Herança Abissal',
        description: 'Dano: +10 por eliminação | Máximo: +50 | Duração: 6 s',
        valueDescription: '+10 de dano por eliminação, até +50, durante 6 segundos.',
        flavorDescription: 'Cada inimigo eliminado concede +10 de dano temporário, até +50; novas eliminações renovam a duração.',
        combatEffect: Object.freeze({ type: 'damage-per-kill', bonusPerStack: 10, maxStacks: 5, durationMs: 6000 }),
        trigger: 'kill',
        effects: Object.freeze([Object.freeze({ type: 'apply-status', target: 'self', status: 'hecathria-abyssal-inheritance', durationMs: 6000, stackOn: 'stack', maxStacks: 5, stacks: 1 })]),
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 10, perStack: true, stackTarget: 'caster', stackStatus: 'hecathria-abyssal-inheritance' })]),
        statusSummary: '+10 de dano por eliminação, até +50, durante 6 segundos.'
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
    activeAbility: createActiveAbility({
      id: 'orca-regeneracao-orca',
      name: 'Regeneração Orca',
      iconAsset: 'assets/ui/abilities/ogra-regeneration.svg',

      flavorDescription: 'A vitalidade da Orca restaura gradualmente a vida do protagonista.',
      kind: 'heal-over-time',
      cooldownMs: 15000,
      cost: Object.freeze({ energy: 0 }),
      targeting: Object.freeze({ type: 'self' }),
      vfx: Object.freeze({ animationKey: 'ogra-healing-vfx', frameKey: 'ogra-healing-vfx-000', size: 96, alpha: 0.86, target: 'self', followTarget: false }),
      effects: Object.freeze([Object.freeze({ type: 'heal-over-time', value: 90, intervalMs: 1000, durationMs: 3000 })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'orca-regeneracao-brutal', name: 'Regeneração Brutal',
        description: 'Regeneração de vida: +8/s', flavorDescription: 'A constituição resistente da Orca acelera a recuperação de vida fora de combate.',
        effect: Object.freeze({ stat: 'healthRegen', mode: 'flat', value: 8 }) }),
      Object.freeze({ id: 'orca-vitalidade-colossal', name: 'Vitalidade Colossal',
        description: 'Vida máxima: +250', flavorDescription: 'A força vital da Orca amplia a vida máxima do protagonista.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 250 }) })
    ])
  }),
  Object.freeze({
    id: 'azrathia', name: 'Azrathia', displaySpeciesName: 'Azrathia',
    rarity: 'Épico',
    cardAsset: 'assets/cards/waifus/azrathia.webp',
    description: 'Uma guardiã ligada ao poder do Sentinela Caído. Azrathia domina a força sísmica e carrega a determinação de proteger aqueles que lutam ao seu lado.',
    activeAbility: createActiveAbility({
      id: 'azrathia-seismic-rupture',
      name: 'Ruptura Sísmica',

      flavorDescription: 'Canaliza a força do Sentinela Caído no solo, liberando uma onda sísmica que fere e atordoa os inimigos próximos.',
      kind: 'area-stun',
      iconAsset: 'assets/ui/abilities/azrathia-seismic-impact.webp',
      cooldownMs: 12000,
      cost: Object.freeze({ energy: 25 }),
      targeting: Object.freeze({ type: 'current-target' }),
      vfx: Object.freeze({ animationKey: 'azrathia-seismic-fist-impact', frameKey: 'azrathia-seismic-fist-impact-000', size: 450, followTarget: false }),
      effects: Object.freeze([Object.freeze({ type: 'delay', durationMs: 650, effects: Object.freeze([Object.freeze({ type: 'area', radius: 225, effects: Object.freeze([Object.freeze({ type: 'damage', target: 'area', value: 180, multiplier: Object.freeze({ stat: 'skillPower' }) }), Object.freeze({ type: 'stun', target: 'area', durationMs: 1500, metadata: Object.freeze({ sourceAbilityId: 'azrathia-seismic-rupture' }) })]) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'azrathia-sentinel-armor', name: 'Couraça do Sentinela',
        description: 'Defesa: +5', flavorDescription: 'A resistência do antigo guardião reforça a defesa de quem equipa Azrathia.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) }),
      Object.freeze({ id: 'azrathia-ancient-fury', name: 'Fúria Ancestral',
        description: 'Velocidade de ataque: +25%', flavorDescription: 'A fúria do Sentinela acelera os ataques do jogador.',
        effect: Object.freeze({ stat: 'attackSpeed', mode: 'percent', value: 25 }) }),
      Object.freeze({ id: 'azrathia-colossal-resilience', name: 'Resistência Colossal',
        description: 'Vida máxima: +200', flavorDescription: 'A robustez colossal do Sentinela amplia a vida máxima do jogador.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 200 }) })
    ])
  }),
  Object.freeze({
    id: 'slime-maiden',
    name: 'Slime',
    displaySpeciesName: 'Slime',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/card_slime.webp',
    description: 'Uma criatura gelatinosa que aprendeu a assumir uma forma humanoide. Sua resistência incomum protege quem a equipa, enquanto sua gosma azul atinge os inimigos à distância.',
    activeAbility: createActiveAbility({ id: 'blue-slime-projectile', name: 'Gosma Azul', flavorDescription: 'Dispara um projétil de gosma azul contra o inimigo.', kind: 'projectile', iconAsset: 'assets/ui/abilities/blue-slime-skill-final.png', cooldownMs: 10000, cost: Object.freeze({ energy: 10 }), targeting: Object.freeze({ type: 'current-target' }), effects: Object.freeze([Object.freeze({ type: 'projectile', speed: 520, onHit: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 300, multiplier: Object.freeze({ stat: 'skillPower' }) })]) })]) }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'slime-vitality', name: 'Vitalidade Gelatinosa', description: 'Vida máxima: +250', flavorDescription: 'A constituição gelatinosa aumenta a resistência e a vida máxima.', valueDescription: 'Vida máxima', effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 250 }) }),
      Object.freeze({ id: 'slime-natural-defense', name: 'Defesa Natural', description: 'Defesa: +5', flavorDescription: 'A camada gelatinosa reforça a defesa contra ataques.', valueDescription: 'Defesa', effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) })
    ]),
    skin: Object.freeze({ id: 'slime-skin-transformation', name: 'Transformação Slime', description: 'Alterna manualmente entre a aparência básica e a Skin 2.', skinId: 'skin_2' })
  }),
  Object.freeze({
    id: 'globina', name: 'Globina', displaySpeciesName: 'Globina', rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/globina.webp',
    description: 'Uma ladina goblin ágil e astuta. Suas adagas envenenadas enfraquecem os inimigos, enquanto sua precisão e mobilidade favorecem ataques rápidos.',
    activeAbility: createActiveAbility({
      id: 'globina-adaga-envenenada', name: 'Adaga Envenenada',

      flavorDescription: 'Lança uma adaga envenenada contra o alvo, causando dano no impacto e dano contínuo por veneno.',
      kind: 'projectile', iconAsset: 'assets/ui/abilities/globina-poison-dagger.svg',
      cooldownMs: 12000,
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'projectile', speed: 560, onHit: Object.freeze([Object.freeze({ type: 'damage-over-time', statusId: 'globina-poison', descriptionLabel: 'Veneno', value: 40, intervalMs: 1000, durationMs: 3000, multiplier: Object.freeze({ stat: 'skillPower' }) }), Object.freeze({ type: 'damage', target: 'target', value: 180, damageType: 'skill', multiplier: Object.freeze({ stat: 'skillPower' }) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'globina-precisao-goblin', name: 'Precisão Goblin',
        description: 'Penetração: +30', flavorDescription: 'A precisão natural da Globina melhora a capacidade de atravessar a defesa dos inimigos.',
        valueDescription: 'Penetração', effect: Object.freeze({ stat: 'penetration', mode: 'flat', value: 30 }) }),
      Object.freeze({ id: 'globina-agilidade-sombria', name: 'Agilidade Sombria',
        description: 'Velocidade de movimento: +15%', flavorDescription: 'A leveza e a astúcia da Globina aumentam a velocidade de movimento da protagonista.',
        valueDescription: 'Velocidade de movimento', effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 15 }) })
    ])
  }),

  Object.freeze({
    id: 'yuki',
    name: 'Yuki',
    displaySpeciesName: 'Yuki',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/yuki.webp',
    description: 'Uma loba das neves ágil e resistente, capaz de enfraquecer inimigos com ataques congelantes.',
    activeAbility: createActiveAbility({
      id: 'yuki-mordida-congelante',
      name: 'Mordida Congelante',

      flavorDescription: 'Uma mordida envolta em gelo causa dano e reduz temporariamente a velocidade do alvo.',
      kind: 'single-target-control',
      cooldownMs: 10000,
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([
        Object.freeze({ type: 'damage', target: 'target', value: 260, multiplier: Object.freeze({ stat: 'skillPower' }) }),
        Object.freeze({ type: 'apply-status', target: 'target', status: 'yuki-frost-slow', descriptionLabel: 'Lentidão', durationMs: 2000, control: true, metadata: Object.freeze({ speedMultiplier: 0.75 }) })
      ])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'yuki-instinto-invernal', name: 'Instinto Invernal',
        description: 'Velocidade de movimento: +15%', valueDescription: 'Velocidade de movimento',
        flavorDescription: 'O instinto aguçado aumenta a velocidade de movimento.',
        effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 15 }) }),
      Object.freeze({ id: 'yuki-pelagem-espessa', name: 'Pelagem Espessa',
        description: 'Defesa: +5', valueDescription: 'Defesa',
        flavorDescription: 'A pelagem densa aumenta a defesa.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) })
    ])
  }),
  Object.freeze({
    id: 'diana',
    name: 'Diana',
    displaySpeciesName: 'Diana',
    rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/diana.webp',
    description: 'Uma guerreira de grande força e resistência, especializada em golpes pesados.',
    activeAbility: createActiveAbility({
      id: 'diana-golpe-esmagador',
      name: 'Golpe Esmagador',

      flavorDescription: 'Desfere um golpe pesado contra um único inimigo.',
      kind: 'single-target-damage',
      cooldownMs: 10000,
      iconAsset: 'assets/ui/abilities/diana-golpe-esmagador.webp',
      vfx: Object.freeze({
        animationKey: 'diana-crushing-blow-impact',
        frameKey: 'diana-golpe-esmagador-sheet',
        frameIndex: 0,
        width: 300,
        height: 300,
        originX: 0.5,
        originY: 0.5,
        followTarget: true
      }),
      cost: Object.freeze({ energy: 0 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 380, multiplier: Object.freeze({ stat: 'skillPower' }) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'diana-forca-colossal',
        name: 'Força Colossal',
        description: 'Ataque: +35',
        valueDescription: 'Ataque',
        flavorDescription: 'A força de Diana aumenta o poder de ataque.',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 35 })
      }),
      Object.freeze({
        id: 'diana-pele-resistente',
        name: 'Pele Resistente',
        description: 'Defesa: +5',
        valueDescription: 'Defesa',
        flavorDescription: 'A resistência de Diana aumenta a defesa.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 })
      })
    ])
  }),
  Object.freeze({
    id: 'thea', name: 'Thea', displaySpeciesName: 'Thea', rarity: 'Raro',
    cardAsset: 'assets/cards/waifus/thea.webp',
    description: 'Uma especialista em magia glacial, capaz de erguer pilares de gelo e resistir ao frio extremo.',
    activeAbility: createActiveAbility({
      id: 'thea-pilar-de-gelo', name: 'Pilar de Gelo',

      flavorDescription: 'Ergue um pilar de gelo sob os pés do inimigo, causando dano.',
      kind: 'single-target-damage', cooldownMs: 12000,
      iconAsset: 'assets/ui/abilities/thea-ice-pillar.svg',
      cost: Object.freeze({ energy: 18 }),
      targeting: Object.freeze({ type: 'current-target' }),
      vfx: Object.freeze({ animationKey: 'thea-ice-pillar', frameKey: 'thea-ice-pillar-003', width: 330, height: 390, originX: 0.5, originY: 1 }),
      effects: Object.freeze([Object.freeze({ type: 'delay', durationMs: 800, requireTargetAlive: true, requireVfx: true, effects: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 420, multiplier: Object.freeze({ stat: 'skillPower' }) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'thea-resistencia-glacial', name: 'Resistência Glacial',
        description: 'Dano recebido de criaturas de gelo: -10',
        flavorDescription: 'Reduz em 10 o dano recebido de criaturas de gelo.',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({
          type: 'damage-modifier', mode: 'flat', value: -10, direction: 'incoming', minimumDamage: 1,
          condition: Object.freeze({ sourceSpeciesIds: Object.freeze(['lobo-invernal', 'ice-golem', 'gigante-de-gelo-anciao']) })
        })])
      }),
      Object.freeze({
        id: 'thea-forca-glacial', name: 'Força Glacial',
        description: 'Ataque: +35', flavorDescription: 'A energia glacial aumenta o poder de ataque.',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 35 })
      }),
      Object.freeze({
        id: 'thea-vitalidade-invernal', name: 'Vitalidade Invernal',
        description: 'Vida máxima: +200', flavorDescription: 'A resistência ao frio aumenta a vida máxima.',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 200 })
      })
    ])
  }),
  Object.freeze({
    id: 'sylvaria',
    name: 'Sylvaria',
    displaySpeciesName: 'Sylvaria',
    rarity: 'Raro',
    cardAsset: 'assets/cards/waifus/sylvaria.webp',
    description: 'Uma guardiã ligada à natureza que cria armadilhas de raízes sob os inimigos, causando dano e enraizando quem permanece ou entra na área.',
    activeAbility: createActiveAbility({
      id: 'sylvaria-armadilha-de-raizes',
      name: 'Armadilha de Raízes',
      flavorDescription: 'Cria uma armadilha fixa sob o alvo. Inimigos que estiverem ou entrarem na área recebem dano uma única vez e ficam enraizados.',
      kind: 'area-trap-control',
      cooldownMs: 10000,
      cost: Object.freeze({ energy: 25 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({
        type: 'area-trap',
        radius: 180,
        durationMs: 3000,
        intervalMs: 50,
        effects: Object.freeze([
          Object.freeze({ type: 'damage', target: 'target', value: 180, damageType: 'skill', multiplier: Object.freeze({ stat: 'skillPower' }) }),
          Object.freeze({ type: 'apply-status', target: 'target', status: 'rooted', descriptionLabel: 'Enraizamento', durationMs: 3000, control: true, metadata: Object.freeze({ sourceAbilityId: 'sylvaria-armadilha-de-raizes' }) })
        ])
      })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'sylvaria-essencia-ancestral',
        name: 'Essência Ancestral',
        description: 'Ataque: +25',
        flavorDescription: 'A força ancestral da floresta amplia o poder de ataque da protagonista.',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 25 })
      }),
      Object.freeze({
        id: 'sylvaria-vitalidade-da-floresta',
        name: 'Vitalidade da Floresta',
        description: 'Vida restaurada por eliminação: 50',
        flavorDescription: 'A energia vital absorvida da natureza restaura 50 pontos de vida sempre que a protagonista elimina um inimigo.',
        trigger: 'kill',
        effects: Object.freeze([Object.freeze({ type: 'heal', value: 50 })])
      }),
      Object.freeze({
        id: 'sylvaria-casca-ancestral',
        name: 'Casca Ancestral',
        description: 'Defesa: +5',
        flavorDescription: 'Uma camada de energia vegetal fortalece a defesa da protagonista.',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 })
      })
    ])
  })

]);
const PASSIVE_STATS = new Set(['attack','defense','penetration','attackSpeed','movementSpeed','maxHealth','maxEnergy','healthRegen','energyRegen','tenacity']);
const REGISTERED_EFFECT_TYPES = new Set(EffectRegistry.getRegisteredTypes());
const NESTED_EFFECT_LISTS = new Set(['effects','onHit','onTick','onExpire']);
function validateFiniteNonNegative(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0;
  if (Array.isArray(value)) return value.every(validateFiniteNonNegative);
  if (value && typeof value === 'object') return Object.values(value).every(validateFiniteNonNegative);
  return true;
}
function validateEffectDescriptor(effect) {
  if (!effect || typeof effect !== 'object' || !REGISTERED_EFFECT_TYPES.has(effect.type)) return false;
  const requiredNumbers = {
    damage: ['value'], heal: ['value'], stun: ['durationMs'], 'modify-stat': ['value'], 'damage-modifier': ['value'],
    'damage-over-time': ['value','intervalMs','durationMs'],
    'heal-over-time': ['value','intervalMs','durationMs'],
    delay: ['durationMs'], area: ['radius'], 'area-trap': ['radius','durationMs','intervalMs'], projectile: ['speed']
  };
  for (const field of requiredNumbers[effect.type] || []) {
    if (!Number.isFinite(effect[field]) || effect[field] < 0) return false;
  }
  if (['damage-over-time','heal-over-time','stun','apply-status'].includes(effect.type) &&
      (!Number.isFinite(effect.durationMs) || effect.durationMs <= 0)) return false;
  if (['damage-over-time','heal-over-time'].includes(effect.type) &&
      (!Number.isFinite(effect.intervalMs) || effect.intervalMs <= 0)) return false;
  if (effect.type === 'area' && (effect.radius <= 0 || !Array.isArray(effect.effects) || !effect.effects.length)) return false;
  if (effect.type === 'area-trap' && (effect.radius <= 0 || effect.durationMs <= 0 || effect.intervalMs <= 0 || !Array.isArray(effect.effects) || !effect.effects.length)) return false;
  if (effect.type === 'delay' && (!Array.isArray(effect.effects) || !effect.effects.length)) return false;
  if (effect.type === 'projectile' && (effect.speed <= 0 || !Array.isArray(effect.onHit) || !effect.onHit.length)) return false;
  if (['damage','stun'].includes(effect.type) && !['target','area'].includes(effect.target)) return false;
  if (effect.type === 'apply-status' &&
      (typeof effect.status !== 'string' || !effect.status || !['self','target','area'].includes(effect.target))) return false;
  if (effect.type === 'gain-energy' &&
      (!Number.isFinite(effect.amount) && (!Number.isFinite(effect.ratioOfDamage) || !Number.isFinite(effect.maxPerHit)))) return false;
  for (const [key, value] of Object.entries(effect)) {
    if (NESTED_EFFECT_LISTS.has(key)) {
      if (!Array.isArray(value) || !value.every(validateEffectDescriptor)) return false;
    } else if (!validateFiniteNonNegative(value)) return false;
  }
  return true;
}
export function validateWaifuDefinition(definition) {
  if (!definition || typeof definition.id !== 'string' || !definition.id || typeof definition.cardAsset !== 'string' || !definition.cardAsset || typeof definition.displaySpeciesName !== 'string' || !definition.displaySpeciesName.trim()) return false;
  const ability = definition.activeAbility;
  if (ability) {
    if (!ability.id || !ability.kind || !Number.isFinite(ability.cost?.energy) || ability.cost.energy < 0 ||
        !Number.isFinite(ability.cooldownMs) || ability.cooldownMs < 0 ||
        !['self','current-target','area-around-caster'].includes(ability.targeting?.type) ||
        (ability.targeting.type === 'area-around-caster' && (!Number.isFinite(ability.targeting.radius) || ability.targeting.radius <= 0)) ||
        !Array.isArray(ability.effects) || !ability.effects.length ||
        !ability.effects.every(validateEffectDescriptor)) return false;
    for (const [key, value] of Object.entries(ability)) {
      if (key === 'effects' || key === 'targeting' || key === 'cost' || key === 'vfx') continue;
      if (!validateFiniteNonNegative(value)) return false;
    }
    if (!validateFiniteNonNegative(ability.targeting) || !validateFiniteNonNegative(ability.cost) || !validateFiniteNonNegative(ability.vfx)) return false;
  }
  const passives = definition.passiveAbilities ?? [];
  if (!Array.isArray(passives) || passives.length > 5) return false;
  const ids = new Set();
  for (const passive of passives) {
    if (!passive?.id || ids.has(passive.id) || !passive.name) return false;
    const effect = passive.effect;
    if (effect) {
      if (!PASSIVE_STATS.has(effect.stat) || !['flat','percent'].includes(effect.mode) ||
          !Number.isFinite(effect.value)) return false;
    } else {
      const effects = passive.effects ?? [];
      const modifiers = passive.modifiers ?? [];
      if (!Array.isArray(effects) || !Array.isArray(modifiers) || (!effects.length && !modifiers.length)) return false;
      for (const descriptor of [...effects, ...modifiers]) {
        if (!descriptor || !['gain-energy','damage-modifier','apply-status','heal'].includes(descriptor.type)) return false;
        if (descriptor.type === 'gain-energy' &&
            (!Number.isFinite(descriptor.amount) && (!Number.isFinite(descriptor.ratioOfDamage) || !Number.isFinite(descriptor.maxPerHit)))) return false;
        if (descriptor.type === 'heal' && (!Number.isFinite(descriptor.value) || descriptor.value < 0)) return false;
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
