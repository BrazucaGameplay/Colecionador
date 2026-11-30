export default class NavigationService {
  constructor(worldNavigation) {
    if (!worldNavigation) throw new TypeError('NavigationService exige WorldNavigation.');
    this.world = worldNavigation;
  }
  findPath(actor, destination, maxNodes, actorRadius = actor?.radius ?? 12) {
    if (!actor || !destination) return [];
    const target = this.world.findNearestWalkablePoint(destination.x, destination.y, actor.radius ?? 10);
    if (!target) return [];
    return this.world.findPath(actor.x, actor.y, target.x, target.y, maxNodes, actorRadius);
  }
  findWalkablePoint(x, y, radius = 10) {
    const px = Math.max(0, Math.min(this.world.width, Number(x) || 0));
    const py = Math.max(0, Math.min(this.world.height, Number(y) || 0));
    return this.world.findNearestWalkablePoint(px, py, radius);
  }
  isWalkable(x, y, radius = 10) { return this.world.isAreaWalkable(x, y, radius); }
  destroy() { this.world = null; }
}
