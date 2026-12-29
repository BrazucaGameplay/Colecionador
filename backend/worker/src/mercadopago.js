const OFFER = Object.freeze({ id: "harem-paradise-launch-pack", price: "5.00", currency: "BRL", gold: 1000, coins: 200, skin: "skin_lobo" });

function fail(code, message, status = 400) {
  throw Object.assign(new Error(message), { code, status });
}
function cents(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) : -1;
}
async function validSignature(request, secret, id) {
  const signature = request.headers.get("x-signature") || "";
  const requestId = request.headers.get("x-request-id") || "";
  const values = Object.fromEntries(signature.split(",").map(part => {
    const i = part.indexOf("=");
    return i > 0 ? [part.slice(0, i).trim(), part.slice(i + 1).trim()] : ["", ""];
  }).filter(([key, value]) => key && value));
  if (!values.ts || !values.v1 || !requestId || !id || !/^[a-f0-9]{64}$/i.test(values.v1)) return false;
  const timestamp = Number(values.ts);
  if (!Number.isFinite(timestamp)) return false;
  const manifest = "id:" + id + ";request-id:" + requestId + ";ts:" + values.ts + ";";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(manifest)));
  const expected = [...bytes].map(byte => byte.toString(16).padStart(2, "0")).join("");
  let diff = expected.length ^ values.v1.length;
  for (let i = 0; i < Math.max(expected.length, values.v1.length); i++) diff |= (expected.charCodeAt(i) || 0) ^ (values.v1.toLowerCase().charCodeAt(i) || 0);
  return diff === 0;
}
export async function getPackageStatus(env, uid, account) {
  const row = await env.DB.prepare("SELECT status, checkout_url FROM package_orders WHERE uid = ?").bind(uid).first();
  if (row?.status === "granted") return { ok: true, status: "granted" };
  if (row?.status === "created") return { ok: true, status: "pending", checkoutUrl: row.checkout_url };
  if (account.state.skinCards?.includes(OFFER.skin)) return { ok: true, status: "unavailable" };
  const playerLevel = Math.max(1, Math.floor(Number(account.state.player?.level) || 1));
  if (playerLevel < 20) return { ok: true, status: "locked" };
  return { ok: true, status: "available" };
}
export async function createPackageOrder(env, user, account) {
  const playerLevel = Math.max(1, Math.floor(Number(account.state.player?.level) || 1));
  if (playerLevel < 20) fail("PACKAGE_LEVEL_REQUIRED", "O pacote promocional é desbloqueado no nível 20.", 403);
  if (!env.MP_ACCESS_TOKEN || !env.MP_WEBHOOK_SECRET) fail("PAYMENT_NOT_CONFIGURED", "A integração de pagamento ainda não foi configurada.", 503);
  if (!user.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) fail("PAYMENT_EMAIL_REQUIRED", "Entre com uma conta Google que tenha um e-mail válido para comprar.");
  if (account.state.skinCards?.includes(OFFER.skin)) fail("PACKAGE_SKIN_OWNED", "Sua conta já possui a Skin Lobo Invernal.", 409);
  let row = await env.DB.prepare("SELECT id, status, checkout_url FROM package_orders WHERE uid = ?").bind(user.uid).first();
  if (row?.status === "granted") return { ok: true, status: "granted" };
  if (row?.status === "created" && row.checkout_url) return { ok: true, status: "pending", checkoutUrl: row.checkout_url };
  if (row?.status === "creating") fail("PACKAGE_ORDER_PENDING", "A criação do pagamento já está em andamento.", 409);
  const id = row?.status === "failed" ? row.id : crypto.randomUUID();
  const now = Date.now();
  if (row?.status === "failed") {
    await env.DB.prepare("UPDATE package_orders SET status = 'creating', mp_order_id = NULL, checkout_url = NULL, seller_user_id = NULL, updated_at = ? WHERE uid = ? AND status = 'failed'").bind(now, user.uid).run();
  } else {
    await env.DB.prepare("INSERT OR IGNORE INTO package_orders (id, uid, status, created_at, updated_at) VALUES (?, ?, 'creating', ?, ?)").bind(id, user.uid, now, now).run();
  }
  row = await env.DB.prepare("SELECT id, status, checkout_url FROM package_orders WHERE uid = ?").bind(user.uid).first();
  if (!row || row.id !== id || row.status !== "creating") {
    if (row?.status === "created" && row.checkout_url) return { ok: true, status: "pending", checkoutUrl: row.checkout_url };
    if (row?.status === "granted") return { ok: true, status: "granted" };
    fail("PACKAGE_ORDER_PENDING", "Já existe uma solicitação de compra em andamento.", 409);
  }
  try {
    const response = await fetch("https://api.mercadopago.com/v1/orders", {
      method: "POST",
      headers: { authorization: "Bearer " + env.MP_ACCESS_TOKEN, "content-type": "application/json", accept: "application/json", "x-idempotency-key": id },
      body: JSON.stringify({
        type: "online", processing_mode: "manual", capture_mode: "automatic_async",
        total_amount: OFFER.price, external_reference: id, description: "Pacote Promocional Harem Paradise",
        payer: { email: user.email },
        items: [{ title: "Pacote Promocional Harem Paradise", quantity: 1, unit_price: OFFER.price }]
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || typeof result.id !== "string" || typeof result.checkout_url !== "string" || !result.checkout_url.startsWith("https://www.mercadopago.")) throw new Error("Checkout inválido.");
    await env.DB.prepare("UPDATE package_orders SET mp_order_id = ?, checkout_url = ?, seller_user_id = ?, status = 'created', updated_at = ? WHERE id = ? AND uid = ? AND status = 'creating'").bind(result.id, result.checkout_url, String(result.user_id || ""), Date.now(), id, user.uid).run();
    return { ok: true, status: "pending", checkoutUrl: result.checkout_url };
  } catch {
    await env.DB.prepare("UPDATE package_orders SET status = 'failed', updated_at = ? WHERE id = ? AND uid = ? AND status = 'creating'").bind(Date.now(), id, user.uid).run();
    fail("MP_CHECKOUT_CREATE_FAILED", "Não foi possível iniciar o checkout do Mercado Pago.", 502);
  }
}
export async function handleMercadoPagoWebhook(request, env) {
  if (!env.MP_ACCESS_TOKEN || !env.MP_WEBHOOK_SECRET) return new Response("Not configured", { status: 503 });
  const url = new URL(request.url);
  let body = {};
  try { body = await request.json(); } catch {}
  const id = url.searchParams.get("data.id") || body?.data?.id;
  const topic = url.searchParams.get("type") || body?.type;
  if (topic !== "order" || typeof id !== "string" || id.length > 80) return new Response("Ignored", { status: 200 });
  if (!(await validSignature(request, env.MP_WEBHOOK_SECRET, id))) return new Response("Invalid signature", { status: 401 });
  const response = await fetch("https://api.mercadopago.com/v1/orders/" + encodeURIComponent(id), {
    headers: { authorization: "Bearer " + env.MP_ACCESS_TOKEN, accept: "application/json" }
  });
  const order = await response.json().catch(() => ({}));
  if (!response.ok) return new Response("Order lookup failed", { status: 502 });
  const local = await env.DB.prepare("SELECT id, uid, status, seller_user_id FROM package_orders WHERE mp_order_id = ?").bind(id).first();
  if (!local || order.external_reference !== local.id || String(order.user_id || "") !== String(local.seller_user_id || "") ||
      cents(order.total_amount) !== 500 || cents(order.total_paid_amount) !== 500 || order.currency !== OFFER.currency || order.type !== "online") {
    return new Response("Order mismatch", { status: 409 });
  }
  if (local.status === "granted") return new Response("Already granted", { status: 200 });
  if (order.status !== "processed") return new Response("Payment not processed", { status: 200 });
  const row = await env.DB.prepare("SELECT state_json, revision FROM player_saves WHERE uid = ?").bind(local.uid).first();
  if (!row) return new Response("Account not found", { status: 404 });
  const state = JSON.parse(row.state_json);
  state.inventoryGold = Math.max(0, Math.floor(Number(state.inventoryGold) || 0)) + OFFER.gold;
  state.inventoryItems = state.inventoryItems && typeof state.inventoryItems === "object" ? state.inventoryItems : {};
  state.inventoryItems["demon-coin"] = (Number(state.inventoryItems["demon-coin"]) || 0) + OFFER.coins;
  state.skinCards = Array.isArray(state.skinCards) ? state.skinCards : [];
  if (!state.skinCards.includes(OFFER.skin)) state.skinCards.push(OFFER.skin);
  if (!Number.isSafeInteger(state.inventoryGold) || !Number.isSafeInteger(state.inventoryItems["demon-coin"])) return new Response("Balance overflow", { status: 409 });
  state.schemaVersion = 7;
  state.at = Date.now();
  const serialized = JSON.stringify(state);
  const now = Date.now();
  const batch = await env.DB.batch([
    env.DB.prepare("UPDATE player_saves SET state_json = ?, revision = revision + 1, updated_at = ? WHERE uid = ? AND revision = ? AND EXISTS (SELECT 1 FROM package_orders WHERE id = ? AND uid = ? AND status = 'created')").bind(serialized, now, local.uid, row.revision, local.id, local.uid),
    env.DB.prepare("UPDATE package_orders SET status = 'granted', granted_at = ?, updated_at = ? WHERE id = ? AND uid = ? AND status = 'created' AND EXISTS (SELECT 1 FROM player_saves WHERE uid = ? AND revision = ? AND state_json = ?)").bind(now, now, local.id, local.uid, local.uid, row.revision + 1, serialized)
  ]);
  if (Number(batch[0]?.meta?.changes || 0) === 1 && Number(batch[1]?.meta?.changes || 0) === 1) return new Response("Granted", { status: 200 });
  const latest = await env.DB.prepare("SELECT status FROM package_orders WHERE id = ?").bind(local.id).first();
  return new Response(latest?.status === "granted" ? "Already granted" : "Retry", { status: latest?.status === "granted" ? 200 : 409 });
}
