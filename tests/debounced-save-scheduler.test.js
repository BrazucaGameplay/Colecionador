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
