const ARRIVAL_DISTANCE = 4;
const MAX_STEP_MS = 50;
const AI_REPATH_INTERVAL_MS = 400;
const FAILED_PATH_RETRY_MS = 500;
const REPATH_TARGET_DISTANCE = 48;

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

  createActorState() {
    return {
      route: [], destination: null, intentKey: '', manual: false, failed: false,
      retryAt: 0, nextRepathAt: 0, pathTargetX: null, pathTargetY: null
    };
  }

  registerActor(actor, { id = actor?.id || this.playerId, radius = 10, zone = null } = {}) {
    if (!actor || !id) throw new TypeError('Ator e identificador são obrigatórios.');
    this.actors.set(id, { actor, radius, zone });
    this.states.set(id, this.createActorState());
    return id;
  }

  unregisterActor(id) {
    this.intents.clear(id);
    this.actors.delete(id);
    this.states.delete(id);
  }

  submitIntent(id, intent) { return this.intents.submit(id, intent); }

  resetIntent(id) {
    const state = this.states.get(id);
    if (state) Object.assign(state, this.createActorState());
    this.intents.clear(id);
  }

  setManualDestination(x, y) {
    if (this.paused) return false;
    const point = this.navigation.findWalkablePoint(x, y, this.actors.get(this.playerId)?.radius ?? 10);
    if (!point) { this.clearManualDestination(); return false; }
    const state = this.states.get(this.playerId);
    Object.assign(state, this.createActorState(), { manual: true, destination: point });
    return this.submitIntent(this.playerId, { kind: 'manual', x: point.x, y: point.y });
  }

  clearManualDestination() {
    const state = this.states.get(this.playerId);
    if (state) Object.assign(state, this.createActorState());
    this.intents.clear(this.playerId);
    this.actors.get(this.playerId)?.actor?.setMoving(false);
  }

  get hasManualDestination() { return Boolean(this.states.get(this.playerId)?.manual); }
  hasFailedIntent(id = this.playerId) { return Boolean(this.states.get(id)?.failed); }
  get destination() { return this.states.get(this.playerId)?.destination || null; }
  get route() { return this.states.get(this.playerId)?.route || []; }

  setPaused(value) {
    this.paused = Boolean(value);
    if (this.paused) this.clearManualDestination();
  }

  update(deltaMs, now = 0) {
    if (this.paused) return;
    const elapsed = Math.min(MAX_STEP_MS, Math.max(0, Number(deltaMs) || 0));

    for (const [id, record] of this.actors) {
      const { actor, radius, zone } = record;
      const state = this.states.get(id);
      const intent = this.intents.resolve(id);

      if (actor?.isStunned?.(now)) {
        actor.setMoving(false);
        continue;
      }
      if (!actor?.alive || !intent) {
        actor?.setMoving(false);
        if (state && !state.manual) Object.assign(state, this.createActorState());
        continue;
      }
      if (id === this.playerId && state.manual && intent.kind !== 'manual') continue;

      const tracksMovingTarget = intent.kind === 'ai' || intent.kind === 'pursuit';
      const key = tracksMovingTarget
        ? intent.kind
        : `${intent.kind}:${Math.round(intent.x / 24)}:${Math.round(intent.y / 24)}`;
      const keyChanged = key !== state.intentKey;
      if (keyChanged) {
        state.route.length = 0;
        state.failed = false;
        state.retryAt = 0;
        state.pathTargetX = null;
        state.pathTargetY = null;
      }

      const targetMoved = !Number.isFinite(state.pathTargetX) ||
        Math.hypot(intent.x - state.pathTargetX, intent.y - state.pathTargetY) >= REPATH_TARGET_DISTANCE;
      const retryReady = state.failed && now >= state.retryAt;
      if (state.failed && !retryReady && !keyChanged) {
        actor.setMoving(false);
        continue;
      }
      if (retryReady) state.failed = false;

      const shouldRepath = keyChanged || retryReady ||
        (tracksMovingTarget && targetMoved && now >= state.nextRepathAt);
      if (shouldRepath) {
        const path = this.navigation.findPath(actor, intent, intent.maxNodes, radius);
        state.intentKey = key;
        state.pathTargetX = intent.x;
        state.pathTargetY = intent.y;
        state.nextRepathAt = now + AI_REPATH_INTERVAL_MS;
        if (!path.length) {
          actor.setMoving(false);
          state.failed = true;
          state.retryAt = now + FAILED_PATH_RETRY_MS;
          state.route.length = 0;
          state.destination = null;
          if (id === this.playerId && intent.kind === 'manual') this.clearManualDestination();
          continue;
        }
        state.route = path;
        state.destination = { x: intent.x, y: intent.y };
      }

      let remaining = (Number(actor.speed) || 0) * elapsed / 1000;
      let movedX = 0;
      let movedY = 0;

      while (remaining > 0 && state.route.length) {
        const point = state.route[0];
        const dx = point.x - actor.x;
        const dy = point.y - actor.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= ARRIVAL_DISTANCE) {
          state.route.shift();
          continue;
        }

        const step = Math.min(distance, remaining);
        const nx = dx / distance;
        const ny = dy / distance;
        let nextX = actor.x + nx * step;
        let nextY = actor.y + ny * step;
        const configuredZoneRadius = Number(zone?.radius);
        const zoneRadius = Number.isFinite(configuredZoneRadius)
          ? Math.max(0, configuredZoneRadius - radius)
          : Infinity;
        const validDestination = isWithinZone(nextX, nextY, zone, zoneRadius) &&
          this.navigation.isWalkable(nextX, nextY, radius);

        if (!validDestination) {
          const options = [];
          const canX = isWithinZone(nextX, actor.y, zone, zoneRadius) &&
            this.navigation.isWalkable(nextX, actor.y, radius);
          const canY = isWithinZone(actor.x, nextY, zone, zoneRadius) &&
            this.navigation.isWalkable(actor.x, nextY, radius);
          if (canX) options.push({ x: nextX, y: actor.y });
          if (canY) options.push({ x: actor.x, y: nextY });
          if (!options.length) {
            state.route.length = 0;
            state.destination = null;
            state.failed = true;
            state.retryAt = now + FAILED_PATH_RETRY_MS;
            state.intentKey = key;
            break;
          }
          options.sort((a, b) =>
            Math.hypot(point.x - a.x, point.y - a.y) -
            Math.hypot(point.x - b.x, point.y - b.y)
          );
          nextX = options[0].x;
          nextY = options[0].y;
        }

        const actualX = nextX - actor.x;
        const actualY = nextY - actor.y;
        const actualDistance = Math.hypot(actualX, actualY);
        if (actualDistance <= 0.0001) {
          state.route.length = 0;
          state.destination = null;
          state.failed = true;
          state.retryAt = now + FAILED_PATH_RETRY_MS;
          break;
        }
        actor.setPosition(nextX, nextY);
        movedX = actualX;
        movedY = actualY;
        remaining = Math.max(0, remaining - actualDistance);

        if (!validDestination || actualDistance + 0.0001 < step || step < distance) break;
        state.route.shift();
      }

      if (state.failed) {
        actor.setMoving(false);
        continue;
      }
      if (Math.hypot(movedX, movedY) > 0.0001) actor.setFacing(movedX, movedY);

      if (!state.route.length) {
        actor.setMoving(false);
        state.destination = null;
        if (!tracksMovingTarget) {
          state.intentKey = '';
          state.failed = false;
          state.retryAt = 0;
          state.pathTargetX = null;
          state.pathTargetY = null;
          this.intents.clear(id);
          if (id === this.playerId && state.manual) state.manual = false;
        }
      } else {
        // A rota ainda ativa mantém a animação de caminhada mesmo quando este
        // tick apenas consome pontos já alcançados ou não desloca pixels.
        actor.setMoving(true);
      }
    }
  }

  destroy() {
    for (const actor of this.actors.values()) actor.actor?.setMoving(false);
    this.actors.clear();
    this.states.clear();
    this.navigation = null;
    this.intents?.destroy();
    this.intents = null;
  }
}
