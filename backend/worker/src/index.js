export { GameSession } from "./game-session.js";

const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const FIREBASE_ISSUER = projectId => `https://securetoken.google.com/${projectId}`;
let jwksCache = { keys: null, expiresAt: 0 };

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "authorization, content-type",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      ...extraHeaders
    }
  });
}

async function getFirebaseKeys() {
  if (jwksCache.keys && jwksCache.expiresAt > Date.now()) return jwksCache.keys;
  const response = await fetch(FIREBASE_JWKS_URL, { cf: { cacheTtl: 3600 } });
  if (!response.ok) throw new Error("Não foi possível obter as chaves públicas do Firebase.");
  const payload = await response.json();
  if (!Array.isArray(payload.keys)) throw new Error("Resposta de chaves do Firebase inválida.");
  jwksCache = { keys: payload.keys, expiresAt: Date.now() + 50 * 60 * 1000 };
  return jwksCache.keys;
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function decodeJsonSegment(value) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(value)));
}

async function verifyFirebaseToken(request, env) {
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer ([A-Za-z0-9._~-]+)$/);
  if (!match) throw Object.assign(new Error("Token de autenticação ausente."), { status: 401, code: "AUTH_REQUIRED" });

  const token = match[1];
  const parts = token.split(".");
  if (parts.length !== 3) throw Object.assign(new Error("Token inválido."), { status: 401, code: "INVALID_TOKEN" });

  let header;
  let claims;
  try {
    header = decodeJsonSegment(parts[0]);
    claims = decodeJsonSegment(parts[1]);
  } catch {
    throw Object.assign(new Error("Token inválido."), { status: 401, code: "INVALID_TOKEN" });
  }

  const projectId = env.FIREBASE_PROJECT_ID;
  const now = Math.floor(Date.now() / 1000);
  if (!projectId || header.alg !== "RS256" || typeof header.kid !== "string") {
    throw Object.assign(new Error("Configuração ou assinatura do token inválida."), { status: 401, code: "INVALID_TOKEN" });
  }
  if (
    claims.aud !== projectId ||
    claims.iss !== FIREBASE_ISSUER(projectId) ||
    typeof claims.sub !== "string" ||
    claims.sub.length === 0 ||
    claims.sub.length > 128 ||
    !Number.isFinite(claims.exp) ||
    claims.exp <= now ||
    !Number.isFinite(claims.iat) ||
    claims.iat > now + 60 ||
    !Number.isFinite(claims.auth_time) ||
    claims.auth_time > now + 60
  ) {
    throw Object.assign(new Error("Token expirado ou emitido para outro projeto."), { status: 401, code: "INVALID_TOKEN" });
  }

  const keys = await getFirebaseKeys();
  const jwk = keys.find(key => key.kid === header.kid && key.kty === "RSA" && key.alg === "RS256");
  if (!jwk) throw Object.assign(new Error("Chave de assinatura desconhecida."), { status: 401, code: "INVALID_TOKEN" });

  const publicKey = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const signedData = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const signature = decodeBase64Url(parts[2]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, signedData);
  if (!valid) throw Object.assign(new Error("Assinatura do token inválida."), { status: 401, code: "INVALID_TOKEN" });

  return { uid: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}

async function loadAccount(env, user) {
  await env.DB.prepare(
    "INSERT OR IGNORE INTO player_saves (uid, state_json, revision, updated_at) VALUES (?, '{}', 0, ?)"
  ).bind(user.uid, Date.now()).run();

  const row = await env.DB.prepare(
    "SELECT state_json, revision, updated_at FROM player_saves WHERE uid = ?"
  ).bind(user.uid).first();

  if (!row) throw new Error("Não foi possível carregar a conta.");
  return {
    state: JSON.parse(row.state_json),
    revision: row.revision,
    updatedAt: row.updated_at
  };
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "authorization, content-type",
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-max-age": "86400"
      }
    });
  }

  if (url.pathname === "/health" && request.method === "GET") {
    return json({ ok: true, service: "colecionador-api", storage: "d1" });
  }

  if (url.pathname === "/v1/session/ticket" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 2048) {
      return json({ ok: false, code: "INVALID_SESSION_REQUEST", error: "A solicitação de sessão excede o limite permitido." }, 413);
    }

    let payload = {};
    if (rawBody) {
      try {
        payload = JSON.parse(rawBody);
      } catch {
        return json({ ok: false, code: "INVALID_JSON", error: "A solicitação de sessão não contém JSON válido." }, 400);
      }
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
        Object.keys(payload).some(key => key !== "sessionId")) {
      return json({ ok: false, code: "INVALID_SESSION_REQUEST", error: "A solicitação de sessão contém campos inválidos." }, 400);
    }

    const isNewSession = payload.sessionId === undefined;
    const sessionId = isNewSession ? crypto.randomUUID() : payload.sessionId;
    if (typeof sessionId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      return json({ ok: false, code: "INVALID_SESSION_ID", error: "O identificador da sessão é inválido." }, 400);
    }

    const session = env.GAME_SESSIONS.get(env.GAME_SESSIONS.idFromName(sessionId));
    const issueResponse = await session.fetch("https://session.internal/internal/issue-ticket", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ uid: user.uid, sessionId, create: isNewSession })
    });
    const issued = await issueResponse.json();
    if (!issueResponse.ok) return json(issued, issueResponse.status);

    const webSocketUrl = new URL("/v1/session/connect", url);
    webSocketUrl.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    webSocketUrl.searchParams.set("sessionId", sessionId);
    webSocketUrl.searchParams.set("ticket", issued.ticket);
    return json({
      ok: true,
      sessionId,
      ticket: issued.ticket,
      expiresAt: issued.expiresAt,
      webSocketUrl: webSocketUrl.toString(),
      simulation: { status: "not-ready" }
    });
  }

  if (url.pathname === "/v1/session/connect" && request.method === "GET") {
    if ((request.headers.get("upgrade") || "").toLowerCase() !== "websocket") {
      return json({ ok: false, code: "WEBSOCKET_REQUIRED", error: "Esta rota exige uma conexão WebSocket." }, 426);
    }
    const sessionId = url.searchParams.get("sessionId") || "";
    const ticket = url.searchParams.get("ticket") || "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId) ||
        !/^[A-Za-z0-9_-]{43}$/.test(ticket)) {
      return json({ ok: false, code: "INVALID_SESSION_TICKET", error: "O ticket ou identificador da sessão é inválido." }, 401);
    }
    const session = env.GAME_SESSIONS.get(env.GAME_SESSIONS.idFromName(sessionId));
    const internalUrl = new URL(request.url);
    internalUrl.hostname = "session.internal";
    internalUrl.pathname = "/connect";
    internalUrl.search = "?ticket=" + encodeURIComponent(ticket);
    return session.fetch(new Request(internalUrl, request));
  }

  if (url.pathname === "/v1/state" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    return json({ ok: true, account: await loadAccount(env, user) });
  }

  if (url.pathname === "/v1/state" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 1024 * 1024) {
      return json({ ok: false, code: "SAVE_TOO_LARGE", error: "O save excede o limite permitido de 1 MiB." }, 413);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return json({ ok: false, code: "INVALID_JSON", error: "O conteúdo do save não é um JSON válido." }, 400);
    }

    const state = payload?.state;
    const expectedRevision = payload?.expectedRevision;
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0 ||
        !state || typeof state !== "object" || Array.isArray(state) ||
        state.schemaVersion !== 6 || !Number.isFinite(state.at)) {
      return json({ ok: false, code: "INVALID_SAVE", error: "A estrutura ou a versão do save é inválida." }, 400);
    }

    const serializedState = JSON.stringify(state);
    if (new TextEncoder().encode(serializedState).byteLength > 1024 * 1024) {
      return json({ ok: false, code: "SAVE_TOO_LARGE", error: "O save excede o limite permitido de 1 MiB." }, 413);
    }

    await loadAccount(env, user);
    const updatedAt = Date.now();
    const update = await env.DB.prepare(
      "UPDATE player_saves SET state_json = ?, revision = revision + 1, updated_at = ? WHERE uid = ? AND revision = ?"
    ).bind(serializedState, updatedAt, user.uid, expectedRevision).run();

    if (Number(update.meta?.changes || 0) !== 1) {
      return json({
        ok: false,
        code: "REVISION_CONFLICT",
        error: "O save da nuvem foi alterado em outro dispositivo.",
        account: await loadAccount(env, user)
      }, 409);
    }

    return json({ ok: true, account: await loadAccount(env, user) });
  }

  if (url.pathname === "/v1/commands" && request.method === "POST") {
    await verifyFirebaseToken(request, env);
    return json({
      ok: false,
      code: "COMMANDS_NOT_READY",
      error: "Nenhuma mutação de progresso está habilitada nesta versão do backend."
    }, 501);
  }

  return json({ ok: false, code: "NOT_FOUND", error: "Rota não encontrada." }, 404);
}

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      const status = Number.isInteger(error?.status) ? error.status : 500;
      if (status >= 500) console.error("Falha na API do Colecionador:", error);
      return json({
        ok: false,
        code: error?.code || "INTERNAL_ERROR",
        error: status >= 500 ? "Erro interno do servidor." : error.message
      }, status);
    }
  }
};
