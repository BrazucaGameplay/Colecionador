export default class ActorRendererSync {
  constructor({ player, playerRenderer, monsterManager } = {}) {
    this.player = player; this.playerRenderer = playerRenderer; this.monsterManager = monsterManager;
  }
  update(delta, now, camera) {
    this.playerRenderer?.setTransform(this.player.x, this.player.y);
    this.playerRenderer?.setMoving(this.player.moving);
    if (this.player.moving) this.playerRenderer?.setDirection(this.player.facing.x, this.player.facing.y);
    this.playerRenderer?.update(delta, camera);
    this.monsterManager?.syncActorRenderers?.(now);
  }
  destroy() { this.player = null; this.playerRenderer = null; this.monsterManager = null; }
}
