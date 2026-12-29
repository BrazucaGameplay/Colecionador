import EffectRegistry from '../../systems/abilities/EffectRegistry.js';
import { buildActiveAbilityDescription } from './DescriptionBuilder.js';

/** Catálogo único de cartas. Cada carta concede no máximo uma habilidade automática e cinco passivas. */
function createActiveAbility(definition) {
  return Object.freeze({ ...definition, description: buildActiveAbilityDescription(definition) });
}

export const WAIFU_CATALOG = Object.freeze([ 
  Object.freeze({
    id: 'hecathria',
    name: 'Hécathria',
    displaySpeciesName: 'Hécathria',
    rarity: 'Lendário',
    cardAsset: 'assets/cards/waifus/Hécathria.webp',
    activeAbility: createActiveAbility({
      id: 'hecathria-decreto-da-ruina',
      name: 'Decreto da Ruína',
      kind: 'area-damage-over-time',
      iconAsset: 'assets/ui/abilities/hecathria_decreto_da_ruina_128.png',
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
        combatEffect: Object.freeze({ type: 'damage-to-energy', amount: 5 }),
        trigger: 'damage-taken',
        effects: Object.freeze([Object.freeze({ type: 'gain-energy', amount: 5 })])
      }),
      Object.freeze({
        id: 'hecathria-marca-da-condenacao',
        name: 'Marca da Condenação',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 35, condition: Object.freeze({ targetHasStatus: 'hecathria-ruin' }) })])
      }),
      Object.freeze({
        id: 'hecathria-heranca-abissal',
        name: 'Herança Abissal',
        combatEffect: Object.freeze({ type: 'damage-per-kill', bonusPerStack: 10, maxStacks: 5, durationMs: 6000 }),
        trigger: 'kill',
        effects: Object.freeze([Object.freeze({ type: 'apply-status', target: 'self', status: 'hecathria-abyssal-inheritance', durationMs: 6000, stackOn: 'stack', maxStacks: 5, stacks: 1 })]),
        modifiers: Object.freeze([Object.freeze({ type: 'damage-modifier', mode: 'flat', value: 10, perStack: true, stackTarget: 'caster', stackStatus: 'hecathria-abyssal-inheritance' })])
      })
    ])
  }),
  Object.freeze({
    id: 'orca',
    name: 'Orca',
    displaySpeciesName: 'Orca',
    rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/ogra.webp',
    activeAbility: createActiveAbility({
      id: 'orca-regeneracao-orca',
      name: 'Regeneração Orca',
      iconAsset: 'assets/ui/abilities/orca_regeneracao_orca_128.png',
      kind: 'heal-over-time',
      cooldownMs: 15000,
      cost: Object.freeze({ energy: 15 }),
      targeting: Object.freeze({ type: 'self' }),
      vfx: Object.freeze({ animationKey: 'ogra-healing-vfx', frameKey: 'ogra-healing-vfx-000', size: 96, alpha: 0.86, target: 'self', followTarget: false }),
      effects: Object.freeze([Object.freeze({ type: 'heal-over-time', value: 250, intervalMs: 1000, durationMs: 3000 })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'orca-regeneracao-brutal', name: 'Regeneração Brutal',
        effect: Object.freeze({ stat: 'healthRegen', mode: 'flat', value: 20 }) }),
      Object.freeze({ id: 'orca-vitalidade-colossal', name: 'Vitalidade Colossal',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 250 }) })
    ])
  }),
  Object.freeze({
    id: 'azrathia', name: 'Azrathia', displaySpeciesName: 'Azrathia',
    rarity: 'Épico',
    cardAsset: 'assets/cards/waifus/azrathia.webp',
    activeAbility: createActiveAbility({
      id: 'azrathia-seismic-rupture',
      name: 'Ruptura Sísmica',
      kind: 'area-stun',
      iconAsset: 'assets/ui/abilities/azrathia_ruptura_sismica_128(3).png',
      cooldownMs: 12000,
      cost: Object.freeze({ energy: 25 }),
      targeting: Object.freeze({ type: 'current-target' }),
      vfx: Object.freeze({ animationKey: 'azrathia-seismic-fist-impact', frameKey: 'azrathia-seismic-fist-impact-000', size: 450, followTarget: false }),
      effects: Object.freeze([Object.freeze({ type: 'delay', durationMs: 650, effects: Object.freeze([Object.freeze({ type: 'area', radius: 225, effects: Object.freeze([Object.freeze({ type: 'damage', target: 'area', value: 180, multiplier: Object.freeze({ stat: 'skillPower' }) }), Object.freeze({ type: 'stun', target: 'area', durationMs: 1500, metadata: Object.freeze({ sourceAbilityId: 'azrathia-seismic-rupture' }) })]) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'azrathia-sentinel-armor', name: 'Couraça do Sentinela',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) }),
      Object.freeze({ id: 'azrathia-ancient-fury', name: 'Fúria Ancestral',
        effect: Object.freeze({ stat: 'attackSpeed', mode: 'percent', value: 25 }) }),
      Object.freeze({ id: 'azrathia-colossal-resilience', name: 'Resistência Colossal',
        effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 200 }) })
    ])
  }),
  Object.freeze({
    id: 'slime-maiden',
    name: 'Slime',
    displaySpeciesName: 'Slime',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/card_slime.webp',
    activeAbility: createActiveAbility({ id: 'blue-slime-projectile', name: 'Gosma Azul', kind: 'projectile', iconAsset: 'assets/ui/abilities/slime_gosma_azul_128.png', cooldownMs: 10000, cost: Object.freeze({ energy: 10 }), targeting: Object.freeze({ type: 'current-target' }), effects: Object.freeze([Object.freeze({ type: 'projectile', speed: 520, onHit: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 500, multiplier: Object.freeze({ stat: 'skillPower' }) })]) })]) }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'slime-vitality', name: 'Vitalidade Gelatinosa', effect: Object.freeze({ stat: 'maxHealth', mode: 'flat', value: 250 }) }),
      Object.freeze({ id: 'slime-natural-defense', name: 'Defesa Natural', effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) })
    ]),
  }),
  Object.freeze({
    id: 'globina', name: 'Globina', displaySpeciesName: 'Globina', rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/globina.webp',
    activeAbility: createActiveAbility({
      id: 'globina-adaga-envenenada', name: 'Adaga Envenenada',
      kind: 'projectile', iconAsset: 'assets/ui/abilities/globina_adaga_envenenada_128.png',
      cooldownMs: 12000,
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'projectile', speed: 560, onHit: Object.freeze([Object.freeze({ type: 'damage-over-time', statusId: 'globina-poison', descriptionLabel: 'Veneno', value: 40, intervalMs: 1000, durationMs: 3000, multiplier: Object.freeze({ stat: 'skillPower' }) }), Object.freeze({ type: 'damage', target: 'target', value: 180, damageType: 'skill', multiplier: Object.freeze({ stat: 'skillPower' }) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'globina-precisao-goblin', name: 'Precisão Goblin', effect: Object.freeze({ stat: 'penetration', mode: 'flat', value: 30 }) }),
      Object.freeze({ id: 'globina-agilidade-sombria', name: 'Agilidade Sombria', effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 15 }) })
    ])
  }),

  Object.freeze({
    id: 'globina-xama', name: 'Globina Xamã', displaySpeciesName: 'Globina Xamã', rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/globina_xama_630x945_sem_nome.webp',
    activeAbility: createActiveAbility({
      id: 'globina-xama-onda-xamanica', name: 'Onda Xamânica',
      kind: 'basic-attack-enhancement', iconAsset: 'assets/ui/abilities/globina_xama_buff_alcance_128.png', cooldownMs: 10000,
      cost: Object.freeze({ energy: 20 }),
      targeting: Object.freeze({ type: 'self' }),
      basicAttackModifier: Object.freeze({
        statusId: 'globina-xama-onda-ativa', durationMs: 5000,
        rangeBonusMeters: 8, areaRadiusMeters: 1.5, damageRatio: 0.75
      }),
      effects: Object.freeze([Object.freeze({
        type: 'apply-status', target: 'self', status: 'globina-xama-onda-ativa',
        durationMs: 5000, descriptionLabel: 'Onda Xamânica'
      })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'globina-xama-poder-ritual', name: 'Poder Ritual',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 50 }) }),
      Object.freeze({ id: 'globina-xama-penetracao-arcana', name: 'Penetração Arcana',
        effect: Object.freeze({ stat: 'penetration', mode: 'flat', value: 20 }) })
    ])
  }),
  Object.freeze({
    id: 'yuki',
    name: 'Yuki',
    displaySpeciesName: 'Yuki',
    rarity: 'Comum',
    cardAsset: 'assets/cards/waifus/yuki.webp',
    activeAbility: createActiveAbility({
      id: 'yuki-mordida-congelante',
      name: 'Mordida Congelante',
      kind: 'single-target-control',
      cooldownMs: 10000,
      iconAsset: 'assets/ui/abilities/yuki_mordida_congelante_128.png',
      cost: Object.freeze({ energy: 12 }),
      targeting: Object.freeze({ type: 'current-target' }),
      vfx: Object.freeze({
        animationKey: 'yuki-bite-freeze',
        frameKey: 'yuki-bite-freeze-sheet',
        frameIndex: 0,
        width: 240,
        height: 240,
        originX: 0.5,
        originY: 0.5,
        followTarget: true
      }),
      effects: Object.freeze([
        Object.freeze({ type: 'damage', target: 'target', value: 260, multiplier: Object.freeze({ stat: 'skillPower' }) }),
        Object.freeze({ type: 'apply-status', target: 'target', status: 'yuki-frost-slow', descriptionLabel: 'Lentidão', durationMs: 2000, control: true, metadata: Object.freeze({ speedMultiplier: 0.75 }) })
      ])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({ id: 'yuki-instinto-invernal', name: 'Instinto Invernal',
        effect: Object.freeze({ stat: 'movementSpeed', mode: 'percent', value: 15 }) }),
      Object.freeze({ id: 'yuki-pelagem-espessa', name: 'Pelagem Espessa',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 }) })
    ])
  }),
  Object.freeze({
    id: 'diana',
    name: 'Diana',
    displaySpeciesName: 'Diana',
    rarity: 'Incomum',
    cardAsset: 'assets/cards/waifus/diana.webp',
    activeAbility: createActiveAbility({
      id: 'diana-golpe-esmagador',
      name: 'Golpe Esmagador',
      kind: 'single-target-damage',
      cooldownMs: 10000,
      iconAsset: 'assets/ui/abilities/diana_golpe_esmagador_128.png',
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
      cost: Object.freeze({ energy: 10 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 380, multiplier: Object.freeze({ stat: 'skillPower' }) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'diana-forca-colossal',
        name: 'Força Colossal',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 35 })
      }),
      Object.freeze({
        id: 'diana-pele-resistente',
        name: 'Pele Resistente',
        effect: Object.freeze({ stat: 'defense', mode: 'flat', value: 5 })
      })
    ])
  }),
  Object.freeze({
    id: 'thea', name: 'Thea', displaySpeciesName: 'Thea', rarity: 'Raro',
    cardAsset: 'assets/cards/waifus/thea.webp',
    activeAbility: createActiveAbility({
      id: 'thea-pilar-de-gelo', name: 'Pilar de Gelo',
      kind: 'single-target-damage', cooldownMs: 12000,
      iconAsset: 'assets/ui/abilities/thea_pilar_de_gelo_128.png',
      cost: Object.freeze({ energy: 18 }),
      targeting: Object.freeze({ type: 'current-target' }),
      vfx: Object.freeze({ animationKey: 'thea-ice-pillar', frameKey: 'thea-ice-pillar-003', width: 330, height: 390, originX: 0.5, originY: 1 }),
      effects: Object.freeze([Object.freeze({ type: 'delay', durationMs: 800, requireTargetAlive: true, requireVfx: true, effects: Object.freeze([Object.freeze({ type: 'damage', target: 'target', value: 420, multiplier: Object.freeze({ stat: 'skillPower' }) })]) })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'thea-resistencia-glacial', name: 'Resistência Glacial',
        trigger: 'always',
        modifiers: Object.freeze([Object.freeze({
          type: 'damage-modifier', mode: 'flat', value: -30, direction: 'incoming', minimumDamage: 1,
          condition: Object.freeze({ sourceSpeciesIds: Object.freeze(['lobo-invernal', 'ice-golem', 'gigante-de-gelo-anciao', 'northern-gothic-war-chieftain']) })
        })])
      }),
      Object.freeze({
        id: 'thea-forca-glacial', name: 'Força Glacial',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 35 })
      }),
      Object.freeze({
        id: 'thea-vitalidade-invernal', name: 'Vitalidade Invernal',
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
    activeAbility: createActiveAbility({
      id: 'sylvaria-orbe-perseguidor',
      name: 'Projétil Perseguidor',
      kind: 'multi-target-projectile',
      iconAsset: 'assets/ui/abilities/sylvaria_projetil_perseguidor_128.png',
      cooldownMs: 10000,
      cost: Object.freeze({ energy: 25 }),
      targeting: Object.freeze({ type: 'current-target' }),
      effects: Object.freeze([Object.freeze({
        type: 'projectile',
        speed: 620,
        hits: 5,
        onHit: Object.freeze([
          Object.freeze({ type: 'damage', target: 'target', value: 180, damageType: 'skill', multiplier: Object.freeze({ stat: 'skillPower' }) })
        ])
      })])
    }),
    passiveAbilities: Object.freeze([
      Object.freeze({
        id: 'sylvaria-essencia-ancestral',
        name: 'Essência Ancestral',
        effect: Object.freeze({ stat: 'attack', mode: 'flat', value: 25 })
      }),
      Object.freeze({
        id: 'sylvaria-vitalidade-da-floresta',
        name: 'Vitalidade da Floresta',
        trigger: 'kill',
        effects: Object.freeze([Object.freeze({ type: 'heal', value: 50 })])
      }),
      Object.freeze({
        id: 'sylvaria-casca-ancestral',
        name: 'Casca Ancestral',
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
  if (effect.type === 'projectile' && (effect.speed <= 0 || (effect.hits !== undefined && (!Number.isInteger(effect.hits) || effect.hits <= 0)) || !Array.isArray(effect.onHit) || !effect.onHit.length)) return false;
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
  return true;
}
export function getWaifuDefinition(id) { return WAIFU_CATALOG.find(entry => entry.id === id) || null; }
export function getIntimacyScaledValue(base, perLevel, intimacyLevel = 1) {
  const value = Number(base) || 0, increment = Number(perLevel) || 0;
  const level = Math.max(1, Math.floor(Number(intimacyLevel) || 1));
  const bonus = increment * (level - 1);
  return { base: value, bonus, total: value + bonus };
}
