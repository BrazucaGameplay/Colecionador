const VALID_STACK_RULES = new Set(['refresh', 'stack', 'independent']);

function normalizeEffect(record, now) {
  if (!record || typeof record !== 'object' || !Number.isFinite(record.expiresAt) || record.expiresAt <= now) return null;
  if (typeof record.id !== 'string' || typeof record.effectKey !== 'string' ||
      !['flat', 'percent'].includes(record.mode) || typeof record.stat !== 'string' ||
      !Number.isFinite(record.value) || record.value === 0) return null;
  return {
    id: record.id, itemId: String(record.itemId || ''), effectKey: record.effectKey,
    stat: record.stat, mode: record.mode, value: record.value,
    stacks: Math.max(1, Math.floor(Number(record.stacks) || 1)),
    maxStacks: Math.max(1, Math.floor(Number(record.maxStacks) || 1)),
    stackRule: VALID_STACK_RULES.has(record.stackRule) ? record.stackRule : 'refresh',
    startedAt: Number.isFinite(record.startedAt) ? record.startedAt : now,
    expiresAt: record.expiresAt
  };
}

/** Efeitos de consumíveis com expiração em relógio real e persistência no save. */
export default class ConsumableEffectManager {
  constructor({ player, activeEffects = [], now = () => Date.now(), onChange = () => {} } = {}) {
    if (!player) throw new TypeError('ConsumableEffectManager exige o jogador.');
    this.player = player;
    this.now = now;
    this.onChange = onChange;
    this.nextId = 1;
    const currentTime = this.now();
    this.activeEffects = (Array.isArray(activeEffects) ? activeEffects : [])
      .map(record => normalizeEffect(record, currentTime)).filter(Boolean);
    this.applyModifiers();
  }

  applyItem(item, currentTime = this.now()) {
    const effects = Array.isArray(item?.effects) ? item.effects : [];
    const timed = effects.filter(effect => effect?.type === 'modify-stat');
    if (!timed.length) return { changed: false, reason: 'no-timed-effects' };
    const prepared = [];
    for (let index = 0; index < timed.length; index += 1) {
      const effect = timed[index];
      if (!Object.hasOwn(this.player.stats || {}, effect.stat) ||
          !['flat', 'percent'].includes(effect.mode) ||
          !Number.isFinite(effect.value) || effect.value === 0 ||
          !Number.isFinite(effect.durationMs) || effect.durationMs <= 0) {
        return { changed: false, reason: 'invalid-effect' };
      }
      const stackRule = VALID_STACK_RULES.has(effect.stackRule) ? effect.stackRule : 'refresh';
      prepared.push({
        effectKey: String(effect.id || item.id + ':' + index),
        itemId: item.id, stat: effect.stat, mode: effect.mode, value: effect.value,
        durationMs: effect.durationMs, stackRule,
        maxStacks: Math.max(1, Math.floor(Number(effect.maxStacks) || 1))
      });
    }
    for (const effect of prepared) {
      const existing = this.activeEffects.find(record => record.effectKey === effect.effectKey);
      if (effect.stackRule === 'refresh' && existing) this.activeEffects = this.activeEffects.filter(record => record !== existing);
      if (effect.stackRule === 'stack' && existing) {
        existing.stacks = Math.min(effect.maxStacks, existing.stacks + 1);
        existing.startedAt = currentTime;
        existing.expiresAt = currentTime + effect.durationMs;
        continue;
      }
      const independentId = effect.stackRule === 'independent' ? ':' + this.nextId++ : '';
      this.activeEffects.push({
        id: effect.effectKey + independentId, itemId: effect.itemId, effectKey: effect.effectKey,
        stat: effect.stat, mode: effect.mode, value: effect.value, stacks: 1,
        maxStacks: effect.maxStacks, stackRule: effect.stackRule,
        startedAt: currentTime, expiresAt: currentTime + effect.durationMs
      });
    }
    this.applyModifiers();
    this.onChange?.(this.toSaveData());
    return { changed: true, count: prepared.length, activeEffects: this.toSaveData() };
  }

  applyModifiers() {
    const modifiers = {};
    for (const effect of this.activeEffects) {
      const entry = modifiers[effect.stat] ||= { flat: 0, percent: 0 };
      entry[effect.mode] += effect.value * effect.stacks;
    }
    this.player?.setTemporaryStatModifiers?.(modifiers);
  }

  update(currentTime = this.now()) {
    const active = this.activeEffects.filter(effect => effect.expiresAt > currentTime);
    if (active.length === this.activeEffects.length) return false;
    this.activeEffects = active;
    this.applyModifiers();
    this.onChange?.(this.toSaveData());
    return true;
  }

  toSaveData() { return this.activeEffects.map(effect => ({ ...effect })); }

  replaceActiveEffects(records = []) {
    const currentTime = this.now();
    this.activeEffects = (Array.isArray(records) ? records : [])
      .map(record => normalizeEffect(record, currentTime)).filter(Boolean);
    this.applyModifiers();
  }

  destroy() {
    this.player?.setTemporaryStatModifiers?.({});
    this.activeEffects = [];
    this.player = null;
    this.onChange = null;
    this.now = null;
  }
}
