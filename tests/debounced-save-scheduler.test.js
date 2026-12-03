import test from 'node:test';
import assert from 'node:assert/strict';
import DebouncedSaveScheduler from '../src/systems/persistence/DebouncedSaveScheduler.js';

function fakeTimers() {
  let nextId = 0;
  const tasks = new Map();
  return {
    setTimer(callback) { const id = ++nextId; tasks.set(id, callback); return id; },
    clearTimer(id) { tasks.delete(id); },
    runAll() { const pending = [...tasks.values()]; tasks.clear(); pending.forEach(callback => callback()); },
    get size() { return tasks.size; }
  };
}

test('coalesce atualizações frequentes em uma única gravação', () => {
  const timers = fakeTimers();
  let writes = 0;
  const scheduler = new DebouncedSaveScheduler(() => { writes += 1; return true; }, {
    delay: 1000, setTimer: timers.setTimer, clearTimer: timers.clearTimer
  });
  scheduler.schedule();
  scheduler.schedule();
  scheduler.schedule();
  assert.equal(timers.size, 1);
  assert.equal(writes, 0);
  timers.runAll();
  assert.equal(writes, 1);
});

test('flush grava imediatamente apenas quando há alteração pendente', () => {
  const timers = fakeTimers();
  let writes = 0;
  const scheduler = new DebouncedSaveScheduler(() => { writes += 1; return true; }, {
    setTimer: timers.setTimer, clearTimer: timers.clearTimer
  });
  assert.equal(scheduler.flush(), false);
  scheduler.schedule();
  assert.equal(scheduler.flush(), true);
  assert.equal(writes, 1);
  assert.equal(timers.size, 0);
  assert.equal(scheduler.flush(), false);
});

test('destroy cancela timer e impede gravações posteriores', () => {
  const timers = fakeTimers();
  let writes = 0;
  const scheduler = new DebouncedSaveScheduler(() => { writes += 1; }, {
    setTimer: timers.setTimer, clearTimer: timers.clearTimer
  });
  scheduler.schedule();
  scheduler.destroy();
  timers.runAll();
  assert.equal(writes, 0);
  assert.equal(scheduler.schedule(), false);
  assert.equal(scheduler.flush(), false);
});

test('executa temporizadores globais com o contexto correto do navegador', () => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  let scheduled = 0;
  try {
    globalThis.setTimeout = function (callback, delay) {
      assert.equal(this, globalThis);
      assert.equal(typeof callback, 'function');
      assert.equal(delay, 1000);
      scheduled++;
      return 42;
    };
    globalThis.clearTimeout = function (id) {
      assert.equal(this, globalThis);
      assert.equal(id, 42);
    };

    const scheduler = new DebouncedSaveScheduler(() => true);
    assert.equal(scheduler.schedule(), true);
    assert.equal(scheduled, 1);
    scheduler.destroy();
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});
