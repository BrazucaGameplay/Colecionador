const FIXED_STEP_MS = 1000 / 60;
const MAX_FRAME_DELTA_MS = 100;
const MAX_STEPS_PER_FRAME = 6;
export default class GameplaySimulation {
  constructor({ commands, movement, combatDirector, combatResolver, monsterAI, bossAI = null, player, monsterManager, bossManager = null, bossAbilities = null, effectScheduler = null, rendererSync, commandHandlers = {} } = {}) {
    this.commands = commands; this.movement = movement; this.combatDirector = combatDirector; this.combatResolver = combatResolver;
    this.monsterAI = monsterAI; this.bossAI = bossAI; this.bossAbilities = bossAbilities; this.effectScheduler = effectScheduler; this.player = player; this.monsterManager = monsterManager; this.bossManager = bossManager; this.rendererSync = rendererSync;
    this.commandHandlers = commandHandlers; this.accumulator = 0; this.simulationTime = null; this.destroyed = false; this.lastSteps = 0;
  }
  advance(delta, now, camera) {
    if (this.destroyed) return 0;
    if (this.simulationTime === null) this.simulationTime = Math.max(0, Number(now) || 0) - Math.max(0, Number(delta) || 0);
    this.accumulator += Math.min(MAX_FRAME_DELTA_MS, Math.max(0, Number(delta) || 0));
    let steps = 0;
    while (this.accumulator >= FIXED_STEP_MS && steps < MAX_STEPS_PER_FRAME && this.player?.alive) {
      this.simulationTime += FIXED_STEP_MS;
      this.step(FIXED_STEP_MS, this.simulationTime, camera);
      this.accumulator -= FIXED_STEP_MS; steps += 1;
      if (!this.player?.alive) this.accumulator = 0;
    }
    this.lastSteps = steps;
    return steps;
  }
  getTime() { return this.simulationTime ?? 0; }
  step(delta, now, camera) {
    this.commands.drain(command => this.commandHandlers[command.type]?.(command));
    this.effectScheduler?.update(now);
    this.monsterAI.update(now);
    this.bossAbilities?.update(now, delta);
    this.bossAI?.update(now);
    this.combatDirector.update(now);
    this.combatResolver.setTarget(this.combatDirector.targetId);
    this.movement.update(delta, now);
    this.bossAbilities?.updateActiveAreaStatuses(now);
    this.combatResolver.update(now);
    if (!this.player?.alive) { this.bossAbilities?.cancelProjectiles(); return; }
    this.player.update(delta, now);
    this.monsterManager.update(now, delta);
    this.bossManager?.update(now, delta);
    this.rendererSync.update(delta, now, camera);
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true; this.commands?.destroy(); this.monsterAI?.destroy(); this.bossAI?.destroy(); this.combatDirector?.destroy();
    this.combatResolver?.destroy(); this.bossAbilities?.destroy(); this.effectScheduler = null; this.movement?.destroy(); this.rendererSync?.destroy();
    this.commands = null; this.monsterAI = null; this.bossAI = null; this.bossAbilities = null; this.combatDirector = null; this.combatResolver = null;
    this.movement = null; this.rendererSync = null; this.player = null; this.monsterManager = null; this.bossManager = null; this.commandHandlers = null;
  }
}
