export default class ActorRendererSync {
  constructor({ player, playerBody, playerRenderer, monsterManager } = {}) {
    this.player = player; this.playerBody = playerBody; this.playerRenderer = playerRenderer; this.monsterManager = monsterManager;
  }
  update(delta, now, camera) {
    this.playerBody?.sync();
    this.playerRenderer?.setTransform(this.player.x, this.player.y);
    this.playerRenderer?.setMoving(this.player.moving);
    if (this.player.moving) this.playerRenderer?.setDirection(this.player.facing.x, this.player.facing.y);
    this.playerRenderer?.update(delta, camera);
    this.monsterManager?.syncActorRenderers?.(now);
  }
  destroy() { this.player = null; this.playerBody = null; this.playerRenderer = null; this.monsterManager = null; }
}
