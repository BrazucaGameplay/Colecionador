/** Resolve alvos válidos usando as coleções espaciais fornecidas pelos gerenciadores. */
export default class TargetingResolver {
  constructor({ collectEntities = () => {} } = {}) {
    this.collectEntities = collectEntities;
    this.result = [];
  }

  resolve(targeting, caster, selectedTarget = null) {
    this.result.length = 0;
    if (!targeting || !caster?.alive) return this.result;
    if (targeting.type === 'self') {
      this.result.push(caster);
      return this.result;
    }
    if (targeting.type === 'current-target') {
      if (selectedTarget?.alive) this.result.push(selectedTarget);
      return this.result;
    }
    if (targeting.type !== 'area-around-caster') return this.result;
    const radius = Math.max(0, Number(targeting.radius) || 0);
    const radiusSquared = radius * radius;
    if (!radiusSquared) return this.result;
    this.collectEntities(this.result);
    for (let index = this.result.length - 1; index >= 0; index--) {
      const entity = this.result[index];
      const dx = entity.x - caster.x;
      const dy = entity.y - caster.y;
      if (!entity?.alive || dx * dx + dy * dy > radiusSquared) this.result.splice(index, 1);
    }
    return this.result;
  }

  destroy() {
    this.result.length = 0;
    this.collectEntities = null;
  }
}
