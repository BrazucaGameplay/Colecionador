/** Registro de executores de efeitos declarativos. */
export default class EffectRegistry {
  constructor() {
    this.handlers = new Map();
    this.destroyed = false;
  }

  register(type, handler) {
    if (this.destroyed || typeof type !== 'string' || !type || typeof handler !== 'function') return false;
    this.handlers.set(type, handler);
    return true;
  }

  execute(context, effect) {
    if (this.destroyed || !effect || !this.handlers.has(effect.type)) return false;
    return this.handlers.get(effect.type)(context, effect) !== false;
  }

  executeAll(context, effects) {
    if (!Array.isArray(effects)) return false;
    for (let index = 0; index < effects.length; index++) {
      if (!this.execute(context, effects[index])) return false;
    }
    return true;
  }

  destroy() {
    this.handlers.clear();
    this.destroyed = true;
  }
}
