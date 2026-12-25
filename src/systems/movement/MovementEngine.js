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
    this.separationCellSize = 96;
    this.separationGrid = new Map();
    this.separationBucketPool = [];
    this.separationVector = { x: 0, y: 0 };
    this.maxSeparationRadius = 0;
  }

  createActorState() {
    return {
      route: [], destination: { x: 0, y: 0 }, destinationActive: false,
      intentKey: '', manual: false, failed: false, retryAt: 0,
      nextRepathAt: 0, pathTargetX: null, pathTargetY: null
    };
  }

  resetActorState(state, manual = false, destination = null) {
    state.route.length = 0;
    state.destinationActive = Boolean(destination);
    if (destination) {
      state.destination.x = destination.x;
      state.destination.y = destination.y;
    }
    state.intentKey = '';
    state.manual = manual;
    state.failed = false;
    state.retryAt = 0;
    state.nextRepathAt = 0;
    state.pathTargetX = null;
    state.pathTargetY = null;
  }

  registerActor(actor, {
    id = actor?.id || this.playerId, radius = 10, zone = null,
    separationGroup = null, separationPadding = 12
  } = {}) {
    if (!actor || !id) throw new TypeError('Ator e identificador são obrigatórios.');
    const record = { id, actor, radius, zone, separationGroup, separationPadding };
    this.actors.set(id, record);
    if (separationGroup) this.maxSeparationRadius = Math.max(this.maxSeparationRadius, radius);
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
    if (state) this.resetActorState(state);
    this.intents.clear(id);
  }

  setManualDestination(x, y) {
    if (this.paused) return false;
    const point = this.navigation.findWalkablePoint(x, y, this.actors.get(this.playerId)?.radius ?? 10);
    if (!point) { this.clearManualDestination(); return false; }
    const state = this.states.get(this.playerId);
    this.resetActorState(state, true, point);
    return this.submitIntent(this.playerId, { kind: 'manual', x: point.x, y: point.y });
  }

  clearManualDestination() {
    const state = this.states.get(this.playerId);
    if (state) this.resetActorState(state);
    this.intents.clear(this.playerId);
    this.actors.get(this.playerId)?.actor?.setMoving(false);
  }

  get hasManualDestination() { return Boolean(this.states.get(this.playerId)?.manual); }
  hasFailedIntent(id = this.playerId) { return Boolean(this.states.get(id)?.failed); }
  get destination() {
    const state = this.states.get(this.playerId);
    return state?.destinationActive ? state.destination : null;
  }
  get route() { return this.states.get(this.playerId)?.route || []; }

  smoothRoute(path, startX, startY, radius) {
    if (path.length < 2) return path;
    const result = [];
    let anchorX = startX;
    let anchorY = startY;
    let index = 0;

    while (index < path.length) {
      let furthest = index;
      for (let candidate = path.length - 1; candidate > index; candidate--) {
        const target = path[candidate];
        const distance = Math.hypot(target.x - anchorX, target.y - anchorY);
        const samples = Math.ceil(distance / 8);
        let clear = true;
        for (let sample = 1; sample < samples; sample++) {
          const progress = sample / samples;
          const x = anchorX + (target.x - anchorX) * progress;
          const y = anchorY + (target.y - anchorY) * progress;
          if (!this.navigation.isWalkable(x, y, radius)) {
            clear = false;
            break;
          }
        }
        if (clear) {
          furthest = candidate;
          break;
        }
      }

      const point = path[furthest];
      result.push(point);
      anchorX = point.x;
      anchorY = point.y;
      index = furthest + 1;
    }
    return result;
  }

  setPaused(value) {
    this.paused = Boolean(value);
    if (this.paused) this.clearManualDestination();
  }

  rebuildSeparationGrid() {
    for (const bucket of this.separationGrid.values()) {
      bucket.length = 0;
      this.separationBucketPool.push(bucket);
    }
    this.separationGrid.clear();

    const columns = Math.max(1, Math.ceil((this.navigation.world?.width || 0) / this.separationCellSize));
    for (const record of this.actors.values()) {
      if (!record.separationGroup || !record.actor?.alive) continue;
      const col = Math.floor(record.actor.x / this.separationCellSize);
      const row = Math.floor(record.actor.y / this.separationCellSize);
      const key = row * columns + col;
      let bucket = this.separationGrid.get(key);
      if (!bucket) {
        bucket = this.separationBucketPool.pop() || [];
        this.separationGrid.set(key, bucket);
      }
      bucket.push(record);
    }
  }

  getSeparationVector(record) {
    const vector = this.separationVector;
    vector.x = 0;
    vector.y = 0;
    if (!record.separationGroup) return vector;

    const columns = Math.max(1, Math.ceil((this.navigation.world?.width || 0) / this.separationCellSize));
    const col = Math.floor(record.actor.x / this.separationCellSize);
    const row = Math.floor(record.actor.y / this.separationCellSize);
    const neighborCells = Math.max(1, Math.ceil(
      (record.radius + this.maxSeparationRadius + record.separationPadding) / this.separationCellSize
    ));

    for (let rowOffset = -neighborCells; rowOffset <= neighborCells; rowOffset++) {
      for (let colOffset = -neighborCells; colOffset <= neighborCells; colOffset++) {
        const bucket = this.separationGrid.get((row + rowOffset) * columns + col + colOffset);
        if (!bucket) continue;
        for (const other of bucket) {
          if (other === record || other.separationGroup !== record.separationGroup) continue;
          let dx = record.actor.x - other.actor.x;
          let dy = record.actor.y - other.actor.y;
          let distance = Math.hypot(dx, dy);
          const minimumDistance = record.radius + other.radius +
            Math.max(record.separationPadding, other.separationPadding);
          if (distance >= minimumDistance) continue;
          if (distance < 0.001) {
            dx = String(record.id) < String(other.id) ? -1 : 1;
            dy = 0;
            distance = 1;
          }
          const strength = (minimumDistance - distance) / minimumDistance;
          vector.x += dx / distance * strength;
          vector.y += dy / distance * strength;
        }
      }
    }

    const length = Math.hypot(vector.x, vector.y);
    if (length > 1) {
      vector.x /= length;
      vector.y /= length;
    }
    return vector;
  }

  update(deltaMs, now = 0) {
    if (this.paused) return;
    const elapsed = Math.min(MAX_STEP_MS, Math.max(0, Number(deltaMs) || 0));
    this.rebuildSeparationGrid();

    for (const [id, record] of this.actors) {
      const { actor, radius, zone } = record;
      const state = this.states.get(id);
      const intent = this.intents.resolve(id);

      if (actor?.isStunned?.(now) || actor?.isRooted?.(now)) {
        actor.setMoving(false);
        continue;
      }
      if (!actor?.alive || !intent) {
        actor?.setMoving(false);
        if (state && !state.manual) this.resetActorState(state);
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
        if (!state.manual) state.destinationActive = false;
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
          state.destinationActive = false;
          if (id === this.playerId && intent.kind === 'manual') this.clearManualDestination();
          continue;
        }
        state.route = this.smoothRoute(path, actor.x, actor.y, radius);
        if (id === this.playerId && state.manual) state.destinationActive = true;
      }

      let remaining = (Number(actor.speed) || 0) * elapsed / 1000;
      let facingX = 0;
      let facingY = 0;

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
        // A orientação visual segue o segmento da rota, não o deslocamento
        // corrigido pela separação de atores, que pode oscilar lateralmente.
        facingX = dx;
        facingY = dy;
        const nx = dx / distance;
        const ny = dy / distance;
        const separation = this.getSeparationVector(record);
        let moveX = nx + separation.x * 0.55;
        let moveY = ny + separation.y * 0.55;
        const moveLength = Math.hypot(moveX, moveY);
        if (moveLength > 0.0001) {
          moveX /= moveLength;
          moveY /= moveLength;
        }
        let nextX = actor.x + moveX * step;
        let nextY = actor.y + moveY * step;
        const configuredZoneRadius = Number(zone?.radius);
        const zoneRadius = Number.isFinite(configuredZoneRadius)
          ? Math.max(0, configuredZoneRadius - radius)
          : Infinity;
        const validDestination = isWithinZone(nextX, nextY, zone, zoneRadius) &&
          this.navigation.isWalkable(nextX, nextY, radius);

        if (!validDestination) {
          const canX = isWithinZone(nextX, actor.y, zone, zoneRadius) &&
            this.navigation.isWalkable(nextX, actor.y, radius);
          const canY = isWithinZone(actor.x, nextY, zone, zoneRadius) &&
            this.navigation.isWalkable(actor.x, nextY, radius);
          if (!canX && !canY) {
            state.route.length = 0;
            state.destinationActive = false;
            state.failed = true;
            state.retryAt = now + FAILED_PATH_RETRY_MS;
            state.intentKey = key;
            break;
          }
          if (canX && canY) {
            const distanceX = Math.hypot(point.x - nextX, point.y - actor.y);
            const distanceY = Math.hypot(point.x - actor.x, point.y - nextY);
            if (distanceX <= distanceY) nextY = actor.y;
            else nextX = actor.x;
          } else if (canX) nextY = actor.y;
          else nextX = actor.x;
        }

        const actualX = nextX - actor.x;
        const actualY = nextY - actor.y;
        const actualDistance = Math.hypot(actualX, actualY);
        if (actualDistance <= 0.0001) {
          state.route.length = 0;
          state.destinationActive = false;
          state.failed = true;
          state.retryAt = now + FAILED_PATH_RETRY_MS;
          break;
        }
        actor.setPosition(nextX, nextY);
        remaining = Math.max(0, remaining - actualDistance);

        if (!validDestination || actualDistance + 0.0001 < step || step < distance) break;
        state.route.shift();
      }

      if (state.failed) {
        actor.setMoving(false);
        continue;
      }
      if (Math.hypot(facingX, facingY) > 0.0001) actor.setFacing(facingX, facingY);

      if (!state.route.length) {
        actor.setMoving(false);
        state.destinationActive = false;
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
