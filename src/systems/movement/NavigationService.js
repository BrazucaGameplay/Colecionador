export default class NavigationService {
  constructor(worldNavigation) {
    if (!worldNavigation) throw new TypeError('NavigationService exige WorldNavigation.');
    this.world = worldNavigation;
  }
  findPath(actor, destination, maxNodes) {
    if (!actor || !destination) return [];
    const target = this.world.findNearestWalkablePoint(destination.x, destination.y, actor.radius ?? 10);
    if (!target) return [];
    return this.world.findPath(actor.x, actor.y, target.x, target.y, maxNodes);
  }
  findWalkablePoint(x, y, radius = 10) { return this.world.findNearestWalkablePoint(x, y, radius); }
  isWalkable(x, y, radius = 10) { return this.world.isAreaWalkable(x, y, radius); }
  destroy() { this.world = null; }
}
