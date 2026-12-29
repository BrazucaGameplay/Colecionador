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
  account.pendingState = { schemaVersion: 7, at: 200, score: 25 };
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
    assert.deepEqual(account.pendingState, { schemaVersion: 7, at: 200, score: 25 });
    assert.equal(account.user.email, 'player@example.com');
    assert.equal(account.signingOut, false);
  });
});


test('restaura sessão anônima e cria/carrega o progresso no D1 sem exigir conta Google', async () => {
  await withBrowserGlobals(async () => {
    const account = new CloudAccount();
    const user = {
      uid: 'temporary-guest-uid',
      isAnonymous: true,
      email: null,
      async getIdToken() { return 'anonymous-firebase-token'; }
    };
    const calls = [];
    globalThis.fetch = async url => {
      calls.push(String(url));
      assert.match(String(url), /\/v1\/state$/);
      return new Response(JSON.stringify({
        ok: true,
        account: { revision: 0, state: { schemaVersion: 7 }, updatedAt: 300 }
      }), { status: 200 });
    };

    await account.handleAuthState(user);

    assert.equal(account.user, user);
    assert.equal(account.account.revision, 0);
    assert.deepEqual(calls, ['https://colecionador-api.tec-luan-lisboa.workers.dev/v1/state']);
  });
});

test('cria uma identidade Firebase anônima ao escolher jogar como convidado', async () => {
  await withBrowserGlobals(async () => {
    const account = new CloudAccount();
    const user = {
      uid: 'new-temporary-guest-uid',
      isAnonymous: true,
      email: null,
      async getIdToken() { return 'anonymous-firebase-token'; }
    };
    account.auth = {
      async signInAnonymously() { return { user }; }
    };
    globalThis.fetch = async () => new Response(JSON.stringify({
      ok: true,
      account: { revision: 0, state: { schemaVersion: 7 }, updatedAt: 400 }
    }), { status: 200 });

    assert.equal(await account.signInAsGuest(), true);
    assert.equal(account.user.uid, user.uid);
    assert.equal(account.user.isAnonymous, true);
    assert.equal(account.account.state.schemaVersion, 7);
  });
});
