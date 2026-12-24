const TICKET_TTL_MS = 30_000;
const MAX_MESSAGE_BYTES = 2_048;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const GAMEPLAY_INTENTS = new Set(["move", "target", "basic-attack", "use-ability", "stop"]);

function response(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function encodeBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replaceAll("+", "-").replaceAll("/", "_");
}

async function hashTicket(ticket) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ticket));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function validUid(uid) {
  return typeof uid === "string" && uid.length > 0 && uid.length <= 128;
}

export class GameSession {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/internal/issue-ticket" && request.method === "POST") {
      return this.issueTicket(request);
    }

    if (url.pathname === "/connect" && request.method === "GET") {
      return this.connect(request, url);
    }

    return response({ ok: false, code: "NOT_FOUND" }, 404);
  }

  async issueTicket(request) {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return response({ ok: false, code: "INVALID_JSON" }, 400);
    }

    const { uid, sessionId, create } = payload || {};
    if (!validUid(uid) || typeof sessionId !== "string" ||
        !UUID_PATTERN.test(sessionId) || typeof create !== "boolean") {
      return response({ ok: false, code: "INVALID_SESSION_REQUEST" }, 400);
    }

    const ticketBytes = crypto.getRandomValues(new Uint8Array(32));
    const ticket = encodeBase64Url(ticketBytes);
    const ticketHash = await hashTicket(ticket);
    const now = Date.now();
    const expiresAt = now + TICKET_TTL_MS;

    const result = await this.ctx.storage.transaction(async transaction => {
      let session = await transaction.get("session");

      if (create) {
        if (session) return { error: "SESSION_ALREADY_EXISTS", status: 409 };
        session = {
          sessionId,
          uid,
          createdAt: now,
          lastClientSequence: 0,
          serverSequence: 0,
          status: "transport-ready"
        };
      } else if (!session) {
        return { error: "SESSION_NOT_FOUND", status: 404 };
      } else if (session.uid !== uid || session.sessionId !== sessionId) {
        return { error: "SESSION_FORBIDDEN", status: 403 };
      }

      const previousTickets = await transaction.list({ prefix: "ticket:" });
      for (const key of previousTickets.keys()) await transaction.delete(key);
      await transaction.put("session", session);
      await transaction.put("ticket:" + ticketHash, { uid, expiresAt });
      return { ok: true };
    });

    if (!result.ok) {
      return response({ ok: false, code: result.error }, result.status);
    }

    return response({ ok: true, ticket, expiresAt });
  }

  async connect(request, url) {
    if ((request.headers.get("upgrade") || "").toLowerCase() !== "websocket") {
      return response({ ok: false, code: "WEBSOCKET_REQUIRED" }, 426);
    }

    const ticket = url.searchParams.get("ticket") || "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(ticket)) {
      return response({ ok: false, code: "INVALID_SESSION_TICKET" }, 401);
    }

    const ticketHash = await hashTicket(ticket);
    const now = Date.now();
    const session = await this.ctx.storage.get("session");
    if (!session) return response({ ok: false, code: "SESSION_NOT_FOUND" }, 404);

    const consumed = await this.ctx.storage.transaction(async transaction => {
      const stored = await transaction.get("ticket:" + ticketHash);
      if (!stored || stored.uid !== session.uid || stored.expiresAt <= now) {
        if (stored) await transaction.delete("ticket:" + ticketHash);
        return false;
      }
      await transaction.delete("ticket:" + ticketHash);
      return true;
    });

    if (!consumed) {
      return response({ ok: false, code: "INVALID_OR_EXPIRED_TICKET" }, 401);
    }

    for (const socket of this.ctx.getWebSockets()) {
      try {
        socket.close(4001, "Sessão reconectada em outro canal.");
      } catch {
        // Conexão anterior já encerrada.
      }
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ sessionId: session.sessionId });

    session.serverSequence += 1;
    await this.ctx.storage.put("session", session);
    server.send(JSON.stringify({
      type: "session.snapshot",
      protocolVersion: 1,
      sessionId: session.sessionId,
      serverSequence: session.serverSequence,
      lastClientSequence: session.lastClientSequence,
      simulation: { status: "not-ready" }
    }));

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(socket, message) {
    if (typeof message !== "string" || new TextEncoder().encode(message).byteLength > MAX_MESSAGE_BYTES) {
      socket.close(1009, "Mensagem excede o limite permitido.");
      return;
    }

    let payload;
    try {
      payload = JSON.parse(message);
    } catch {
      socket.close(1007, "JSON inválido.");
      return;
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
        !Number.isSafeInteger(payload.sequence) || payload.sequence < 1 ||
        typeof payload.type !== "string") {
      socket.close(1008, "Envelope de mensagem inválido.");
      return;
    }

    const session = await this.ctx.storage.get("session");
    if (!session) {
      socket.close(1011, "Sessão indisponível.");
      return;
    }
    if (payload.sequence <= session.lastClientSequence) {
      socket.close(1008, "Sequência repetida ou fora de ordem.");
      return;
    }

    session.lastClientSequence = payload.sequence;
    session.serverSequence += 1;
    await this.ctx.storage.put("session", session);

    if (payload.type === "ping") {
      socket.send(JSON.stringify({
        type: "session.pong",
        clientSequence: payload.sequence,
        serverSequence: session.serverSequence
      }));
      return;
    }

    if (GAMEPLAY_INTENTS.has(payload.type)) {
      socket.send(JSON.stringify({
        type: "session.command-rejected",
        commandType: payload.type,
        clientSequence: payload.sequence,
        serverSequence: session.serverSequence,
        code: "SIMULATION_NOT_READY"
      }));
      return;
    }

    socket.send(JSON.stringify({
      type: "session.error",
      clientSequence: payload.sequence,
      serverSequence: session.serverSequence,
      code: "UNSUPPORTED_MESSAGE"
    }));
  }

  webSocketClose(socket, code, reason) {
    if (code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code)) {
      socket.close(code, reason);
    } else {
      socket.close();
    }
  }

  webSocketError(socket) {
    try {
      socket.close(1011, "Erro no canal de sessão.");
    } catch {
      // O canal já pode estar encerrado.
    }
  }
}
