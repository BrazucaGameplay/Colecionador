export { GameSession } from "./game-session.js";
import { initializeProtectedState, mergeClientState, executeProgressionCommand } from "./progression.js";
import { createPackageOrder, getPackageStatus, handleMercadoPagoWebhook } from "./mercadopago.js";
import { CHARACTER_SKINS } from "../../../src/data/characters/CharacterSkinCatalog.js";
import { CURRENT_SAVE_SCHEMA_VERSION } from "../../../src/systems/persistence/SaveMigrations.js";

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

  return { uid: claims.sub, email: typeof claims.email === "string" ? claims.email : null, emailVerified: claims.email_verified === true };
}

function isSupportAdmin(user, env) {
  const configured = String(env.SUPPORT_ADMIN_EMAIL || '').trim().toLowerCase();
  return Boolean(configured && user.emailVerified && user.email?.toLowerCase() === configured);
}

async function ensurePublicProfile(env, uid) {
  let profile = await env.DB.prepare(
    "SELECT display_name AS displayName FROM player_profiles WHERE uid = ?"
  ).bind(uid).first();
  if (profile) return profile;

  const adjectives = ["Astro", "Bravio", "Celeste", "Dourado", "Errante", "Feroz", "Lunar", "Místico", "Nobre", "Solar"];
  const nouns = ["Lobo", "Dragão", "Falcão", "Guardião", "Cavaleiro", "Viajante", "Feiticeiro", "Sentinela", "Corvo", "Titã"];
  for (let attempt = 0; attempt < 12 && !profile; attempt += 1) {
    const name = adjectives[crypto.getRandomValues(new Uint8Array(1))[0] % adjectives.length] +
      nouns[crypto.getRandomValues(new Uint8Array(1))[0] % nouns.length] +
      "-" + crypto.randomUUID().slice(0, 4).toUpperCase();
    const normalized = name.normalize("NFKC").toLocaleLowerCase("pt-BR");
    await env.DB.prepare(
      "INSERT OR IGNORE INTO player_profiles (uid, display_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(uid, name, normalized, Date.now(), Date.now()).run();
    profile = await env.DB.prepare(
      "SELECT display_name AS displayName FROM player_profiles WHERE uid = ?"
    ).bind(uid).first();
  }
  if (!profile) throw new Error("Não foi possível criar o apelido da conta.");
  return profile;
}

async function loadAccount(env, user) {
  await env.DB.prepare(
    "INSERT OR IGNORE INTO player_saves (uid, state_json, revision, updated_at) VALUES (?, '{}', 0, ?)"
  ).bind(user.uid, Date.now()).run();
  await ensurePublicProfile(env, user.uid);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const row = await env.DB.prepare(
      "SELECT state_json, revision, updated_at FROM player_saves WHERE uid = ?"
    ).bind(user.uid).first();
    if (!row) throw new Error("Não foi possível carregar a conta.");
    const state = initializeProtectedState(JSON.parse(row.state_json));
    const serialized = JSON.stringify(state);
    if (serialized !== row.state_json) {
      const update = await env.DB.prepare(
        "UPDATE player_saves SET state_json = ?, revision = revision + 1, updated_at = ? WHERE uid = ? AND revision = ?"
      ).bind(serialized, Date.now(), user.uid, row.revision).run();
      if (Number(update.meta?.changes || 0) !== 1) continue;
      continue;
    }
    return { state, revision: row.revision, updatedAt: row.updated_at };
  }
  throw Object.assign(new Error("A conta mudou durante a inicialização do progresso."), { status: 409, code: "REVISION_CONFLICT" });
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

  if (url.pathname === "/v1/payments/package" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    const account = await loadAccount(env, user);
    return json(await getPackageStatus(env, user.uid, account));
  }
  if (url.pathname === "/v1/payments/package" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const account = await loadAccount(env, user);
    return json(await createPackageOrder(env, user, account));
  }
  if (url.pathname === "/v1/payments/mercadopago/webhook" && request.method === "POST") {
    return handleMercadoPagoWebhook(request, env);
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

  if (url.pathname === "/v1/account/exists" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    const row = await env.DB.prepare(
      "SELECT 1 AS found FROM player_saves WHERE uid = ? LIMIT 1"
    ).bind(user.uid).first();
    return json({ ok: true, exists: Boolean(row) });
  }


  if (url.pathname === "/v1/profile" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    await loadAccount(env, user);
    const profile = await ensurePublicProfile(env, user.uid);
    return json({ ok: true, profile });
  }

  if (url.pathname === "/v1/profile" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 1024) {
      return json({ ok: false, code: "INVALID_PROFILE", error: "O apelido excede o limite permitido." }, 413);
    }
    let payload;
    try { payload = JSON.parse(rawBody); }
    catch { return json({ ok: false, code: "INVALID_JSON", error: "O conteúdo não é um JSON válido." }, 400); }
    if (!payload || typeof payload.displayName !== "string") {
      return json({ ok: false, code: "INVALID_PROFILE", error: "Informe um apelido válido." }, 400);
    }
    const displayName = payload.displayName.normalize("NFKC").trim().replace(/\s+/gu, " ");
    if (displayName.length < 3 || displayName.length > 20 ||
        !/^[\p{L}\p{N}][\p{L}\p{N} _-]*[\p{L}\p{N}]$/u.test(displayName)) {
      return json({ ok: false, code: "INVALID_PROFILE", error: "Use de 3 a 20 caracteres: letras, números, espaços, hífen ou sublinhado." }, 400);
    }
    const normalized = displayName.toLocaleLowerCase("pt-BR");
    const exists = await env.DB.prepare(
      "SELECT 1 AS found FROM player_profiles WHERE uid = ?"
    ).bind(user.uid).first();
    if (!exists) await loadAccount(env, user);
    try {
      await env.DB.prepare(
        "INSERT INTO player_profiles (uid, display_name, normalized_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET display_name = excluded.display_name, normalized_name = excluded.normalized_name, updated_at = excluded.updated_at"
      ).bind(user.uid, displayName, normalized, Date.now(), Date.now()).run();
    } catch (error) {
      if (/unique|constraint/i.test(String(error?.message || error))) {
        return json({ ok: false, code: "NAME_TAKEN", error: "Esse apelido já está em uso." }, 409);
      }
      throw error;
    }
    return json({ ok: true, profile: { displayName } });
  }

  if (url.pathname === "/v1/leaderboard" && request.method === "GET") {
    const missingProfiles = await env.DB.prepare(
      "SELECT s.uid FROM player_saves s LEFT JOIN player_profiles p ON p.uid = s.uid WHERE p.uid IS NULL"
    ).all();
    for (const account of missingProfiles.results || []) {
      await ensurePublicProfile(env, account.uid);
    }
    const rows = await env.DB.prepare(
      "SELECT p.display_name AS displayName, MAX(1, COALESCE(CAST(json_extract(s.state_json, '$.player.level') AS INTEGER), 1)) AS level FROM player_profiles p INNER JOIN player_saves s ON s.uid = p.uid ORDER BY level DESC, p.display_name COLLATE NOCASE ASC LIMIT 50"
    ).all();
    return json({ ok: true, entries: (rows.results || []).map((row, index) => ({
      position: index + 1,
      displayName: row.displayName,
      level: row.level
    })) });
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
    try { payload = JSON.parse(rawBody); }
    catch { return json({ ok: false, code: "INVALID_JSON", error: "O conteúdo do save não é um JSON válido." }, 400); }
    const incoming = payload?.state;
    const expectedRevision = payload?.expectedRevision;
    if (!Number.isInteger(expectedRevision) || expectedRevision < 0 ||
        !incoming || typeof incoming !== "object" || Array.isArray(incoming) ||
        incoming.schemaVersion !== CURRENT_SAVE_SCHEMA_VERSION || !Number.isFinite(incoming.at)) {
      return json({ ok: false, code: "INVALID_SAVE", error: "A estrutura ou a versão do save é inválida." }, 400);
    }
    const current = await loadAccount(env, user);
    if (current.revision !== expectedRevision) {
      return json({ ok: false, code: "REVISION_CONFLICT", error: "O progresso mudou em outro dispositivo.", account: current }, 409);
    }
    const merged = mergeClientState(current.state, incoming, Date.now());
    const serializedState = JSON.stringify(merged);
    if (new TextEncoder().encode(serializedState).byteLength > 1024 * 1024) {
      return json({ ok: false, code: "SAVE_TOO_LARGE", error: "O save excede o limite permitido de 1 MiB." }, 413);
    }
    const updatedAt = Date.now();
    const update = await env.DB.prepare(
      "UPDATE player_saves SET state_json = ?, revision = revision + 1, updated_at = ? WHERE uid = ? AND revision = ?"
    ).bind(serializedState, updatedAt, user.uid, expectedRevision).run();
    if (Number(update.meta?.changes || 0) !== 1) {
      return json({ ok: false, code: "REVISION_CONFLICT", error: "O progresso mudou em outro dispositivo.", account: await loadAccount(env, user) }, 409);
    }
    return json({ ok: true, account: await loadAccount(env, user) });
  }

  if (url.pathname === "/v1/mailbox" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    if (url.searchParams.get("markRead") === "1") {
      await env.DB.prepare("UPDATE player_mail SET read_at = COALESCE(read_at, ?) WHERE uid = ?").bind(Date.now(), user.uid).run();
    }
    const rows = await env.DB.prepare("SELECT id, subject, body, reward_type AS rewardType, reward_id AS rewardId, created_at AS createdAt, read_at AS readAt, claimed_at AS claimedAt FROM player_mail WHERE uid = ? ORDER BY id DESC LIMIT 100").bind(user.uid).all();
    return json({ ok: true, messages: rows.results || [] });
  }
  if (url.pathname === "/v1/mailbox/admin/players" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    if (!isSupportAdmin(user, env)) return json({ ok: false, code: "ADMIN_REQUIRED", error: "Acesso restrito ao desenvolvedor." }, 403);
    const query = String(url.searchParams.get("q") || "").normalize("NFKC").trim().slice(0, 80);
    if (query.length < 2) return json({ ok: true, players: [] });
    const pattern = query;
    const rows = await env.DB.prepare("SELECT s.uid, COALESCE(p.display_name, 'Jogador') AS displayName FROM player_saves s LEFT JOIN player_profiles p ON p.uid = s.uid WHERE instr(lower(COALESCE(p.display_name, '')), lower(?)) > 0 OR instr(lower(s.uid), lower(?)) > 0 ORDER BY p.display_name COLLATE NOCASE LIMIT 30").bind(pattern, pattern).all();
    return json({ ok: true, players: rows.results || [] });
  }
  if (url.pathname === "/v1/mailbox/admin/send" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    if (!isSupportAdmin(user, env)) return json({ ok: false, code: "ADMIN_REQUIRED", error: "Acesso restrito ao desenvolvedor." }, 403);
    const payload = await request.json();
    const uid = typeof payload?.uid === "string" ? payload.uid.trim() : "";
    const skinId = typeof payload?.skinId === "string" ? payload.skinId : "";
    const subject = typeof payload?.subject === "string" ? payload.subject.normalize("NFKC").trim() : "";
    const body = typeof payload?.body === "string" ? payload.body.normalize("NFKC").trim() : "";
    const skin = CHARACTER_SKINS[skinId];
    if (!uid || uid.length > 128 || !skin?.selectable || skin.status !== "ready" || subject.length < 1 || subject.length > 100 || body.length > 1000) return json({ ok: false, code: "INVALID_MAIL", error: "Destinatário, skin ou conteúdo inválido." }, 400);
    const account = await env.DB.prepare("SELECT 1 AS found FROM player_saves WHERE uid = ?").bind(uid).first();
    if (!account) return json({ ok: false, code: "ACCOUNT_NOT_FOUND", error: "A conta não foi encontrada." }, 404);
    const result = await env.DB.prepare("INSERT INTO player_mail (uid, subject, body, reward_type, reward_id, created_at) VALUES (?, ?, ?, 'skin', ?, ?)").bind(uid, subject, body, skinId, Date.now()).run();
    return json({ ok: true, id: Number(result.meta?.last_row_id) || null });
  }

  if (url.pathname === "/v1/support/conversations" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    if (!isSupportAdmin(user, env)) return json({ ok: false, code: "ADMIN_REQUIRED", error: "Acesso restrito ao desenvolvedor." }, 403);
    const rows = await env.DB.prepare("SELECT m.uid, COALESCE(p.display_name, 'Jogador') AS displayName, MAX(m.created_at) AS lastAt, (SELECT body FROM support_messages latest WHERE latest.uid = m.uid ORDER BY latest.id DESC LIMIT 1) AS lastMessage, SUM(CASE WHEN m.sender = 'player' AND m.read_at IS NULL THEN 1 ELSE 0 END) AS unreadCount FROM support_messages m LEFT JOIN player_profiles p ON p.uid = m.uid GROUP BY m.uid ORDER BY lastAt DESC LIMIT 100").all();
    return json({ ok: true, conversations: (rows.results || []).map(row => ({ uid: row.uid, displayName: row.displayName, lastAt: row.lastAt, lastMessage: row.lastMessage, unreadCount: Number(row.unreadCount) || 0 })) });
  }

  if (url.pathname === "/v1/support/messages" && request.method === "GET") {
    const user = await verifyFirebaseToken(request, env);
    const requestedUid = url.searchParams.get("uid");
    const admin = isSupportAdmin(user, env);
    if (requestedUid && !admin) return json({ ok: false, code: "ADMIN_REQUIRED", error: "Acesso restrito ao desenvolvedor." }, 403);
    const uid = admin ? requestedUid : user.uid;
    if (!uid || uid.length > 128) return json({ ok: false, code: "INVALID_CONVERSATION", error: "Conversa inválida." }, 400);
    await env.DB.prepare("UPDATE support_messages SET read_at = ? WHERE uid = ? AND sender = ? AND read_at IS NULL").bind(Date.now(), uid, admin ? "player" : "developer").run();
    const rows = await env.DB.prepare("SELECT id, sender, body, created_at AS createdAt FROM support_messages WHERE uid = ? ORDER BY id ASC LIMIT 300").bind(uid).all();
    return json({ ok: true, messages: rows.results || [], admin });
  }

  if (url.pathname === "/v1/support/messages" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 4096) return json({ ok: false, code: "MESSAGE_TOO_LARGE", error: "A mensagem excede o limite permitido." }, 413);
    let payload;
    try { payload = JSON.parse(rawBody); } catch { return json({ ok: false, code: "INVALID_JSON", error: "A mensagem não contém JSON válido." }, 400); }
    const body = typeof payload?.message === "string" ? payload.message.normalize("NFKC").trim() : "";
    if (!body || body.length > 1000) return json({ ok: false, code: "INVALID_MESSAGE", error: "A mensagem deve ter entre 1 e 1.000 caracteres." }, 400);
    const admin = isSupportAdmin(user, env);
    if (payload?.uid !== undefined && !admin) return json({ ok: false, code: "ADMIN_REQUIRED", error: "Acesso restrito ao desenvolvedor." }, 403);
    const uid = admin ? payload?.uid : user.uid;
    if (typeof uid !== "string" || !uid || uid.length > 128) return json({ ok: false, code: "INVALID_CONVERSATION", error: "Conversa inválida." }, 400);
    const account = await env.DB.prepare("SELECT 1 AS found FROM player_saves WHERE uid = ? LIMIT 1").bind(uid).first();
    if (!account) return json({ ok: false, code: "ACCOUNT_NOT_FOUND", error: "A conta do jogador não foi encontrada." }, 404);
    const result = await env.DB.prepare("INSERT INTO support_messages (uid, sender, body, created_at) VALUES (?, ?, ?, ?)").bind(uid, admin ? "developer" : "player", body, Date.now()).run();
    return json({ ok: true, id: Number(result.meta?.last_row_id) || null });
  }

  if (url.pathname === "/v1/commands" && request.method === "POST") {
    const user = await verifyFirebaseToken(request, env);
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 16 * 1024) {
      return json({ ok: false, code: "COMMAND_TOO_LARGE", error: "O comando excede o limite permitido." }, 413);
    }
    let envelope;
    try { envelope = JSON.parse(rawBody); }
    catch { return json({ ok: false, code: "INVALID_JSON", error: "O comando não contém JSON válido." }, 400); }
    const account = await loadAccount(env, user);
    const response = await executeProgressionCommand(env, user.uid, envelope, account);
    return json(response);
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
        error: status >= 500 ? "Erro interno do servidor." : error.message,
        ...(error?.account ? { account: error.account } : {})
      }, status);
    }
  }
};
