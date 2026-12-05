const makeAsset = (state, direction, file) => Object.freeze({ key: 'boss-gigante-de-gelo-anciao-' + state + '-' + direction, path: 'assets/bosses/gigante-de-gelo-anciao/' + file });
const directional = (state, files) => Object.freeze(Object.fromEntries(Object.entries(files).map(([direction, file]) => [direction, makeAsset(state, direction, file)])));
const stats = Object.freeze({ attack: 1, defense: 1, penetration: 1, attackSpeed: 1, movementSpeed: 1, maxHealth: 400, maxEnergy: 1, healthRegen: 1, energyRegen: 1, tenacity: 0 });
export const GIGANTE_DE_GELO_ANCIAO_BOSS = Object.freeze({
 id: 'gigante-de-gelo-anciao', category: 'boss', name: 'Gigante de Gelo Ancião', unique: true, speed: 60,
 bestiary: Object.freeze({ name: 'Gigante de Gelo Ancião', description: 'Um gigante ancestral que habita a Ilha Glacial.', cardAsset: null }),
 stats, collision: Object.freeze({ radius: 48 }), deathDurationMs: 667,
 behavior: Object.freeze({ kind: 'basic-melee', attacks: Object.freeze(['basic-attack']) }),
 activity: Object.freeze({ activation: 'within-combat-radius', combatRadius: 750, aiEnabledOutsideCombatRadius: false }),
 animation: Object.freeze({ directions: 4, directionNames: Object.freeze(['north','south','east','west']), frameSize: Object.freeze({ width: 128, height: 128 }), states: Object.freeze({
  idle: Object.freeze({ kind: 'static-image', directional: false }),
  run: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 12, repeat: -1 }),
  combat: Object.freeze({ kind: 'spritesheet', directional: true, frames: 8, frameRate: 16, repeat: 0 }),
  death: Object.freeze({ kind: 'spritesheet', directional: false, frames: 8, frameRate: 12, repeat: 0 })
 }) }),
 assets: Object.freeze({
  idle: Object.freeze({ south: makeAsset('idle','south','parado_frente.png') }),
  run: directional('run',{ north:'corrida_costas.png', south:'corrida_frente.png', east:'corrida_direita.png', west:'corrida_esquerda.png' }),
  combat: directional('combat',{ north:'combate_costas.png', south:'combate_frente.png', east:'combate_direita.png', west:'combate_esquerda.png' }),
  death: Object.freeze({ south: makeAsset('death','south','morte_frente.png') }), card: null
 })
});
