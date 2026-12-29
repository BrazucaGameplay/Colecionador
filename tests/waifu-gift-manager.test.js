import test from 'node:test';
import assert from 'node:assert/strict';
import WaifuGiftManager from '../src/systems/waifus/WaifuGiftManager.js';

test('envia cem presentes em uma única operação e informa a quantidade consumida', async () => {
  const calls = [];
  const events = [];
  const manager = new WaifuGiftManager({
    command: async (type, payload) => {
      calls.push({ type, payload });
      return { changed: true, quantity: 100, experience: 100 };
    },
    onItemUsed: payload => events.push(payload)
  });

  const result = await manager.giveGift('slime-1', 'rose', 100);

  assert.equal(result.changed, true);
  assert.deepEqual(calls, [{
    type: 'waifu.gift',
    payload: { instanceId: 'slime-1', itemId: 'rose', quantity: 100 }
  }]);
  assert.deepEqual(events, [{ instanceId: 'slime-1', itemId: 'rose', quantity: 100 }]);
});

test('rejeita quantidades inválidas antes de enviar o comando', async () => {
  let calls = 0;
  const manager = new WaifuGiftManager({ command: async () => { calls += 1; return { changed: true }; } });

  assert.equal((await manager.giveGift('slime-1', 'rose', 0)).reason, 'invalid-quantity');
  assert.equal((await manager.giveGift('slime-1', 'rose', 1.5)).reason, 'invalid-quantity');
  assert.equal(calls, 0);
});

test('não tenta presentear quando a autoridade do servidor está indisponível', async () => {
  const manager = new WaifuGiftManager();
  assert.equal((await manager.giveGift('slime-1', 'rose', 100)).reason, 'server-unavailable');
});
