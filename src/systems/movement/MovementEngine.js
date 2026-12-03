const ARRIVAL_DISTANCE = 4;
const MAX_STEP_MS = 50;

function isWithinZone(x, y, zone, radius) {
  return !zone || Math.hypot(x - zone.x, y - zone.y) <= radius;
}
export default class MovementEngine {
  constructor({ navigation, intents, playerId = 'player' } = {}) {
    if (!navigation || !intents) throw new TypeError('MovementEngine exige navegação e resolução de intenções.');
    this.navigation = navigation;
    this.intents = intents;
    this.playerId = playerId;
    this.actors = new Map();
    this.states = new Map();
    this.paused = false;
  }
  registerActor(actor, { id = actor?.id || this.playerId, radius = 10, zone = null } = {}) {
    if (!actor || !id) throw new TypeError('Ator e identificador são obrigatórios.');
    this.actors.set(id, { actor, radius, zone });
    this.states.set(id, { route: [], destination: null, intentKey: '', manual: false, failed: false });
    return id;
  }
  unregisterActor(id) {
    this.intents.clear(id); this.actors.delete(id); this.states.delete(id);
  }
  submitIntent(id, intent) { return this.intents.submit(id, intent); }
  resetIntent(id) {
    const state = this.states.get(id);
    if (state) { state.route.length = 0; state.destination = null; state.intentKey = ''; state.failed = false; }
    this.intents.clear(id);
  }
  setManualDestination(x, y) {
    if (this.paused) return false;
    const point = this.navigation.findWalkablePoint(x, y, this.actors.get(this.playerId)?.radius ?? 10);
    if (!point) { this.clearManualDestination(); return false; }
    const state = this.states.get(this.playerId);
    state.manual = true; state.failed = false; state.intentKey = ''; state.route.length = 0; state.destination = point;
    return this.submitIntent(this.playerId, { kind: 'manual', x: point.x, y: point.y });
  }
  clearManualDestination() {
    const state = this.states.get(this.playerId);
    if (state) { state.manual = false; state.route.length = 0; state.destination = null; state.intentKey = ''; state.failed = false; }
    this.intents.clear(this.playerId);
    this.actors.get(this.playerId)?.actor?.setMoving(false);
  }
  get hasManualDestination() { return Boolean(this.states.get(this.playerId)?.manual); }
  hasFailedIntent(id = this.playerId) { return Boolean(this.states.get(id)?.failed); }
  get destination() { return this.states.get(this.playerId)?.destination || null; }
  get route() { return this.states.get(this.playerId)?.route || []; }
  setPaused(value) { this.paused = Boolean(value); if (this.paused) this.clearManualDestination(); }
  update(deltaMs, now = 0) {
    if (this.paused) return;
    const elapsed = Math.min(MAX_STEP_MS, Math.max(0, Number(deltaMs) || 0));
    for (const [id, record] of this.actors) {
      const { actor, radius, zone } = record;
      const state = this.states.get(id);
      const intent = this.intents.resolve(id);
      if (actor?.isStunned?.(now)) { actor.setMoving(false); continue; }
      if (!actor?.alive || !intent) {
        actor?.setMoving(false);
        if (state && !state.manual) { state.route.length = 0; state.destination = null; state.intentKey = ''; }
        continue;
      }
      if (id === this.playerId && state.manual && intent.kind !== 'manual') continue;
      const key = `${intent.kind}:${Math.round(intent.x / 24)}:${Math.round(intent.y / 24)}`;
      if (key !== state.intentKey) { state.failed = false; state.route.length = 0; }
      if (state.failed && key === state.intentKey) { actor.setMoving(false); continue; }
      if (key !== state.intentKey || !state.route.length) {
        const path = this.navigation.findPath(actor, intent, intent.maxNodes, radius);
        if (!path.length) {
          actor.setMoving(false); state.failed = true; state.intentKey = key;
          if (id === this.playerId && intent.kind === 'manual') this.clearManualDestination();
          else { state.route.length = 0; state.destination = null; }
          continue;
        }
        state.route = path;
        state.destination = { x: intent.x, y: intent.y };
        state.intentKey = key;
      }
      let remaining = (Number(actor.speed) || 0) * elapsed / 1000;
      let directionX = 0, directionY = 0;
      while (remaining > 0 && state.route.length) {
        const point = state.route[0];
        const dx = point.x - actor.x, dy = point.y - actor.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= ARRIVAL_DISTANCE) { state.route.shift(); continue; }
        const step = Math.min(distance, remaining);
        const nx = dx / distance, ny = dy / distance;
        const nextX = actor.x + nx * step, nextY = actor.y + ny * step;
        const configuredZoneRadius = Number(zone?.radius);
        const zoneRadius = Number.isFinite(configuredZoneRadius) ? Math.max(0, configuredZoneRadius - radius) : Infinity;
        if (!isWithinZone(nextX, nextY, zone, zoneRadius) || !this.navigation.isWalkable(nextX, nextY, radius)) {
          const canX = this.navigation.isWalkable(nextX, actor.y, radius);
          const canY = this.navigation.isWalkable(actor.x, nextY, radius);
          if (canX && !canY && isWithinZone(nextX, actor.y, zone, zoneRadius)) actor.setPosition(nextX, actor.y);
          else if (canY && !canX && isWithinZone(actor.x, nextY, zone, zoneRadius)) actor.setPosition(actor.x, nextY);
          else {
            state.route.length = 0; state.destination = null; state.failed = true; state.intentKey = key;
            if (id === this.playerId && intent.kind === 'manual') this.clearManualDestination();
            break;
          }
        } else actor.setPosition(nextX, nextY);
        directionX = nx; directionY = ny; remaining -= step;
        if (step < distance) break;
        state.route.shift();
      }
      if (state.failed) { actor.setMoving(false); continue; }
      const moved = Math.hypot(directionX, directionY) > 0;
      if (moved) actor.setFacing(directionX, directionY);
      if (!state.route.length) {
        actor.setMoving(false);
        state.destination = null; state.intentKey = ''; state.failed = false;
        if (id === this.playerId && state.manual) state.manual = false;
        this.intents.clear(id);
      } else actor.setMoving(moved);
    }
  }
  destroy() {
    for (const actor of this.actors.values()) actor.actor?.setMoving(false);
    this.actors.clear(); this.states.clear(); this.navigation = null; this.intents?.destroy(); this.intents = null;
  }
}
