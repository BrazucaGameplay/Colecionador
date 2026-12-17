import { SENTINELA_CAIDO_BOSS } from '../../data/bosses/sentinela-caido.js';
const BASE = import.meta.env?.BASE_URL ?? '/';
export function queueBossAssets(loader, definitions = { 'sentinela-caido': SENTINELA_CAIDO_BOSS }) {
  const queued = new Set();
  for (const definition of Object.values(definitions)) {
    for (const state of ['idle', 'run', 'combat', 'death']) {
      const config = definition.animation?.states?.[state];
      if (!config) continue;
      for (const asset of Object.values(definition.assets?.[state] || {})) {
        if (!asset?.key || !asset.path || queued.has(asset.key)) continue;
        if (config.kind === 'spritesheet' || config.kind === 'spritesheet-frame') {
          loader.spritesheet(asset.key, BASE + asset.path, {
            frameWidth: definition.animation.frameSize.width,
            frameHeight: definition.animation.frameSize.height
          });
        } else {
          loader.image(asset.key, BASE + asset.path);
        }
        queued.add(asset.key);
      }
    }
    const attackAnimation = definition.basicAttack?.animation;
    if (attackAnimation?.key && attackAnimation.path && Array.isArray(attackAnimation.frames)) {
      for (const frame of attackAnimation.frames) {
        const key = attackAnimation.key + '-' + frame;
        if (queued.has(key)) continue;
        loader.image(key, BASE + attackAnimation.path + 'frame_' + frame + '.png');
        queued.add(key);
      }
    }
  }
  return queued;
}
