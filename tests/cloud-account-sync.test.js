import test from 'node:test';
import assert from 'node:assert/strict';
import CloudAccount from '../src/core/auth/CloudAccount.js';

function createAccount() {
  const account = new CloudAccount();
  account.auth = { async signOut() { account.logoutCalled = true; } };
  account.user = {
    email: 'player@example.com',
    async getIdToken() { return 'firebase-token'; }
  };
  account.account = { revision: 4, state: {}, updatedAt: 100 };
  account.pendingState = { schemaVersion: 6, at: 200, score: 25 };
  return account;
}

async function withBrowserGlobals(run) {
  const previous = {
    document: globalThis.document,
    fetch: globalThis.fetch,
    dispatchEvent: globalThis.dispatchEvent,
    CustomEvent: globalThis.CustomEvent
  };
  globalThis.document = {
    getElementById() { return null; }
  };
  globalThis.dispatchEvent = () => true;
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail; }
  };
  try {
    await run();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
}

test('logout envia o snapshot pendente antes de encerrar a sessão', async () => {
  await withBrowserGlobals(async () => {
    const account = createAccount();
    const order = [];
    globalThis.fetch = async (_url, options) => {
      order.push('save');
      assert.equal(options.method, 'POST');
      const payload = JSON.parse(options.body);
      assert.equal(payload.state.score, 25);
      return new Response(JSON.stringify({
        ok: true,
        account: { revision: 5, state: payload.state, updatedAt: 200 }
      }), { status: 200 });
    };
    account.auth.signOut = async () => { order.push('logout'); };

    assert.equal(await account.signOut(), true);
    assert.deepEqual(order, ['save', 'logout']);
    assert.equal(account.pendingState, null);
    assert.equal(account.signingOut, false);
  });
});

test('logout é cancelado se a nuvem falhar e mantém o snapshot pendente', async () => {
  await withBrowserGlobals(async () => {
    const account = createAccount();
    globalThis.fetch = async () => new Response(JSON.stringify({
      ok: false,
      error: 'Serviço indisponível'
    }), { status: 503 });

    assert.equal(await account.signOut(), false);
    assert.equal(account.logoutCalled, undefined);
    assert.deepEqual(account.pendingState, { schemaVersion: 6, at: 200, score: 25 });
    assert.equal(account.user.email, 'player@example.com');
    assert.equal(account.signingOut, false);
  });
});
