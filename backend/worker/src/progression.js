import { getItemDefinition, getItemEffects, isUsableItem } from "../../../src/data/items/catalog.js";
import { MONSTER_DROP_TABLES } from "../../../src/data/monsters/drop-tables.js";
import { MONSTER_GOLD_REWARDS, BOSS_GOLD_REWARDS } from "../../../src/data/economy/gold-rewards.js";
import { getWaifuDefinition } from "../../../src/data/waifus/catalog.js";
import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from "../../../src/data/characters/CharacterSkinCatalog.js";
import { getDemonAltarReward } from "../../../src/data/economy/demon-altar.js";
import { getWaifuExchange } from "../../../src/data/economy/waifu-exchanges.js";
import { rollMonsterDrops } from "../../../src/systems/monsters/MonsterDropResolver.js";
import { rollBossDrops } from "../../../src/systems/bosses/BossDropResolver.js";
import { rollHecathriaQuality } from "../../../src/systems/progression/HecathriaQualityRoll.js";
import { getPlayerExperienceMultiplier } from "../../../src/systems/progression/ExperienceCurve.js";
import { QUEST_JOURNEY } from "../../../src/data/quests/catalog.js";
import { ALBUM_WAIFU_CATALOG } from "../../../src/data/album/waifu-album-catalog.js";
import { CURRENT_SAVE_SCHEMA_VERSION } from "../../../src/systems/persistence/SaveMigrations.js";

const AUTHORITY_VERSION = 1;
const DEFAULT_PROTECTED_STATE = Object.freeze({
  inventoryGold: 1000,
  inventoryItems: {},
  waifus: [],
  achievements: [],
  waifuIntimacy: {},
  waifuHouseSlots: Array(12).fill(null),
  skinCards: [DEFAULT_CHARACTER_SKIN],
  guaranteedCardQualityUntil: 0,
  quests: {},
  lastProgressionCommandId: null
});
const CLIENT_FIELDS = new Set([
  "score", "player", "equippedWaifuIds", "quickPotionSlots",
  "quickPotionAutoEnabled", "activeConsumableEffects", "selectedSkinId",
  "currentIslandId", "islandPositions", "islandCoordinateVersions"
]);

function jsonClone(value) { return JSON.parse(JSON.stringify(value)); }
function journey(state) { if (!state.questJourney || typeof state.questJourney !== "object") state.questJourney = { counters: {}, completed: [] }; if (!state.questJourney.counters || typeof state.questJourney.counters !== "object") state.questJourney.counters = {}; if (!Array.isArray(state.questJourney.completed)) state.questJourney.completed = []; if (state.quests?.["visit-novice-forest"]?.completed && !state.questJourney.completed.includes("visit-novice-forest")) state.questJourney.completed.unshift("visit-novice-forest"); return state.questJourney; }
function addQuestProgress(state,key,amount=1) { const progress=journey(state); progress.counters[key]=Math.max(0,Math.floor(Number(progress.counters[key])||0))+amount; }
function questAmount(state,definition) {
  if(definition.id==="visit-novice-forest") return state.quests?.[definition.id]?.visited?1:0;
  const quest=state.quests?.[definition.id];
  if(!quest?.accepted) return 0;
  const current=Math.max(0,Math.floor(Number(state.questJourney?.counters?.[definition.counter])||0));
  const baseline=Number.isSafeInteger(quest.acceptedProgress)?quest.acceptedProgress:current;
  return Math.max(0,current-baseline);
}
function grantQuestExperience(state,amount) { const player=state.player; if(!player||typeof player!=="object") fail("PLAYER_STATE_UNAVAILABLE","Estado do jogador indisponível."); player.experience=Math.max(0,Math.floor(Number(player.experience)||0))+amount; let levelsGained=0; while(player.experience >= (Math.max(1,Math.floor(Number(player.level)||1))<10?200:10000*getPlayerExperienceMultiplier(player.level))) { const required=Math.max(1,Math.floor(Number(player.level)||1))<10?200:10000*getPlayerExperienceMultiplier(player.level); player.experience-=required; player.level=Math.max(1,Math.floor(Number(player.level)||1))+1; player.statPoints=Math.max(0,Math.floor(Number(player.statPoints)||0))+3; levelsGained+=1; } return {levelsGained,level:player.level}; }
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + canonical(value[key])).join(",") + "}";
  }
  return JSON.stringify(value);
}
async function hash(value) {
  const bytes = new TextEncoder().encode(canonical(value));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
function fail(code, message, status = 400) {
  throw Object.assign(new Error(message), { code, status });
}
function normalizeCard(card) {
  const definition = getWaifuDefinition(card?.waifuId);
  if (!definition?.cardAsset) fail("INVALID_CARD", "A carta não existe no catálogo do jogo.");
  return {
    instanceId: "waifu-" + crypto.randomUUID(),
    waifuId: definition.id,
    name: definition.name,
    quality: card.quality,
    obtainedAt: Date.now(),
    ...(card.sourceSpeciesId ? { sourceSpeciesId: card.sourceSpeciesId } : {}),
    ...(card.sourceBossId ? { sourceBossId: card.sourceBossId } : {}),
    ...(card.sourceInteractionId ? { sourceInteractionId: card.sourceInteractionId } : {}),
    intimacy: { level: 1, experience: 0, experienceToNextLevel: 100 }
  };
}
function addItem(state, itemId, quantity = 1) {
  if (!getItemDefinition(itemId) || !Number.isSafeInteger(quantity) || quantity < 1) fail("INVALID_ITEM", "Item ou quantidade inválida.");
  const next = (Number(state.inventoryItems[itemId]) || 0) + quantity;
  if (!Number.isSafeInteger(next)) fail("QUANTITY_OVERFLOW", "A quantidade excede o limite permitido.");
  state.inventoryItems[itemId] = next;
}
function addGold(state, amount) {
  if (!Number.isSafeInteger(amount) || amount < 1 || !Number.isSafeInteger(state.inventoryGold + amount)) fail("QUANTITY_OVERFLOW", "Saldo de Gold inválido.");
  state.inventoryGold += amount;
}
function consumeItem(state, itemId, quantity = 1) {
  if (!getItemDefinition(itemId) || !Number.isSafeInteger(quantity) || quantity < 1) fail("INVALID_ITEM", "Item ou quantidade inválida.");
  const current = Number(state.inventoryItems[itemId]) || 0;
  if (current < quantity) fail("INSUFFICIENT_ITEMS", "Quantidade insuficiente no inventário.", 409);
  if (current === quantity) delete state.inventoryItems[itemId];
  else state.inventoryItems[itemId] = current - quantity;
  return getItemDefinition(itemId);
}
function syncCaptureAchievements(state) {
  const known = new Set(ALBUM_WAIFU_CATALOG.flatMap(entry => [
    `capture-${entry.waifuId}`,
    ...(entry.affectionImageAsset ? [`affection-${entry.waifuId}`] : [])
  ]));
  const earned = new Set(Array.isArray(state.achievements) ? state.achievements.filter(id => known.has(id)) : []);
  const cards = Array.isArray(state.waifus) ? state.waifus : [];
  const owned = new Set(cards.map(card => card?.waifuId));
  for (const entry of ALBUM_WAIFU_CATALOG) {
    if (owned.has(entry.waifuId)) earned.add(`capture-${entry.waifuId}`);
    if (entry.affectionImageAsset && cards.some(card =>
      card?.waifuId === entry.waifuId && Number(card?.intimacy?.level) >= 5
    )) earned.add(`affection-${entry.waifuId}`);
  }
  state.achievements = [...earned];
}
function addCard(state, card, now) {
  const result = { ...card };
  if (state.guaranteedCardQualityUntil > now) {
    result.quality = "S";
    state.guaranteedCardQualityUntil = 0;
  }
  state.waifus.push(result);
  syncCaptureAchievements(state);
  state.waifuIntimacy[result.instanceId] = { ...result.intimacy };
  addQuestProgress(state,"waifuCards");
  return result;
}
function updateIntimacy(state, instanceId, experience) {
  const card = state.waifus.find(entry => entry.instanceId === instanceId);
  if (!card) fail("CARD_NOT_OWNED", "A carta não pertence à conta.", 409);
  const progress = { level: 1, experience: 0, experienceToNextLevel: 100, ...(card.intimacy || state.waifuIntimacy[instanceId] || {}) };
  const totalExperience = progress.experience + experience;
  if (!Number.isSafeInteger(totalExperience) || !Number.isSafeInteger(progress.experienceToNextLevel) || progress.experienceToNextLevel < 1) {
    fail("INVALID_INTIMACY_AMOUNT", "Quantidade de experiência inválida.");
  }
  const levelsGained = Math.floor(totalExperience / progress.experienceToNextLevel);
  progress.experience = totalExperience % progress.experienceToNextLevel;
  progress.level += levelsGained;
  card.intimacy = progress;
  state.waifuIntimacy[instanceId] = { ...progress };
  return progress;
}

function applyDrops(state, drops, sourceType, sourceId, now) {
  const granted = [];
  for (const drop of drops) {
    if (drop.kind === "item") {
      addItem(state, drop.itemId);
      granted.push({ kind: "item", itemId: drop.itemId, quantity: 1 });
    } else if (drop.kind === "gold") {
      addGold(state, drop.amount);
      granted.push({ kind: "gold", amount: drop.amount });
    } else if (drop.kind === "waifu-card") {
      const card = normalizeCard({
        waifuId: drop.waifuId, quality: drop.quality,
        ...(sourceType === "monster" ? { sourceSpeciesId: sourceId } : { sourceBossId: sourceId })
      });
      const acquired = addCard(state, card, now);
      granted.push({ kind: "waifu-card", instanceId: acquired.instanceId, waifuId: acquired.waifuId, quality: acquired.quality });
    } else if (drop.kind === "skin-card") {
      const skin = CHARACTER_SKINS[drop.skinId];
      if (!skin?.selectable || skin.status !== "ready") fail("INVALID_SKIN_CARD", "A carta de skin não existe no catálogo.");
      const alreadyOwned = state.skinCards.includes(drop.skinId);
      if (!alreadyOwned) state.skinCards.push(drop.skinId);
      granted.push({ kind: "skin-card", skinId: drop.skinId, added: !alreadyOwned });
    }
  }
  return granted;
}
export function initializeProtectedState(source = {}) {
  const state = source && typeof source === "object" && !Array.isArray(source) ? source : {};
  const legacySkinUnlocked = Array.isArray(state.activeWaifuSkinIds) &&
    state.activeWaifuSkinIds.includes("slime-skin-transformation");
  if (state.progressionAuthorityVersion !== AUTHORITY_VERSION) {
    for (const [key, value] of Object.entries(DEFAULT_PROTECTED_STATE)) state[key] = jsonClone(value);
    state.progressionAuthorityVersion = AUTHORITY_VERSION;
  } else {
    for (const [key, value] of Object.entries(DEFAULT_PROTECTED_STATE)) {
      if (state[key] === undefined) state[key] = jsonClone(value);
    }
  }
  state.skinCards = Array.isArray(state.skinCards)
    ? [...new Set(state.skinCards.filter(id => CHARACTER_SKINS[id]?.selectable && CHARACTER_SKINS[id]?.status === "ready"))]
    : [DEFAULT_CHARACTER_SKIN];
  if (!state.skinCards.includes(DEFAULT_CHARACTER_SKIN)) state.skinCards.unshift(DEFAULT_CHARACTER_SKIN);
  if (legacySkinUnlocked && !state.skinCards.includes("skin_2")) state.skinCards.push("skin_2");
  if (!state.selectedSkinId || !state.skinCards.includes(state.selectedSkinId)) {
    state.selectedSkinId = legacySkinUnlocked ? "skin_2" : DEFAULT_CHARACTER_SKIN;
  }
  delete state.activeWaifuSkinIds;
  syncCaptureAchievements(state);
  journey(state);
  return state;
}
export function mergeClientState(current, incoming, now = Date.now()) {
  const next = jsonClone(current);
  for (const key of CLIENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(incoming, key)) next[key] = incoming[key];
  }
  next.schemaVersion = CURRENT_SAVE_SCHEMA_VERSION;
  next.at = now;

  const owned = new Map((Array.isArray(next.waifus) ? next.waifus : []).map(card => [card.instanceId, card]));
  const housed = new Set((Array.isArray(next.waifuHouseSlots) ? next.waifuHouseSlots : []).filter(Boolean));
  const equipped = [];
  const species = new Set();
  for (const id of Array.isArray(next.equippedWaifuIds) ? next.equippedWaifuIds : []) {
    const card = owned.get(id);
    if (!card || !housed.has(id) || species.has(card.waifuId) || equipped.includes(id) || equipped.length >= 3) continue;
    equipped.push(id);
    species.add(card.waifuId);
  }
  next.equippedWaifuIds = equipped;
  const qp=journey(next), ids=Array.isArray(qp.counters.equippedCardIds)?qp.counters.equippedCardIds:[];
  for(const id of equipped) if(!ids.includes(id)) ids.push(id);
  qp.counters.equippedCardIds=ids; qp.counters.equippedCards=ids.length;

  const slots = Array.isArray(next.quickPotionSlots) ? next.quickPotionSlots : [];
  next.quickPotionSlots = Array.from({ length: 3 }, (_, index) => {
    const id = slots[index];
    return isUsableItem(getItemDefinition(id)) && (Number(next.inventoryItems[id]) || 0) > 0 ? id : null;
  });
  next.quickPotionAutoEnabled = Array.from({ length: 3 }, (_, index) =>
    Array.isArray(next.quickPotionAutoEnabled) ? next.quickPotionAutoEnabled[index] !== false : true
  );
  next.selectedSkinId = next.skinCards.includes(next.selectedSkinId)
    ? next.selectedSkinId
    : DEFAULT_CHARACTER_SKIN;
  return next;
}

export async function executeProgressionCommand(env, uid, envelope, currentAccount) {
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope) ||
      Object.keys(envelope).some(key => !["commandId", "type", "expectedRevision", "payload"].includes(key))) {
    fail("INVALID_COMMAND", "Envelope de comando inválido.");
  }
  const { commandId, type, expectedRevision, payload } = envelope;
  if (typeof commandId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(commandId) ||
      typeof type !== "string" || !Number.isInteger(expectedRevision) || expectedRevision < 0 ||
      !payload || typeof payload !== "object" || Array.isArray(payload)) {
    fail("INVALID_COMMAND", "Campos obrigatórios do comando inválidos.");
  }
  const allowed = {
    "inventory.purchase": ["itemId", "quantity"],
    "skin.purchase": ["skinId"],
    "inventory.consume": ["itemId", "quantity"],
    "waifu.gift": ["instanceId", "itemId", "quantity"],
    "waifu.sacrifice": ["instanceIds"],
    "waifu.house.place": ["instanceId", "slot"],
    "waifu.house.remove": ["slot"],
    "reward.claim": ["eventId", "sourceType", "sourceId"],
    "player.revive": ["eventId"],
    "waifu.exchange": ["exchangeId"],
    "skin.mail.claim": ["mailId"],
    "quest.accept": ["questId"],
    "quest.visit": ["questId"],
    "quest.claim": ["questId"]
  };
  if (!allowed[type] || Object.keys(payload).some(key => !allowed[type].includes(key))) fail("COMMAND_NOT_ALLOWED", "Tipo ou campos de comando não permitidos.");
  const normalized = { type, payload };
  const requestHash = await hash(normalized);
  const existing = await env.DB.prepare(
    "SELECT request_hash, response_json FROM player_command_receipts WHERE uid = ? AND command_id = ?"
  ).bind(uid, commandId).first();
  if (existing) {
    if (existing.request_hash !== requestHash) fail("COMMAND_ID_REUSED", "O ID do comando já foi usado com outro conteúdo.", 409);
    return { ...JSON.parse(existing.response_json), account: currentAccount };
  }

  const state = jsonClone(currentAccount.state);
  if (currentAccount.revision !== expectedRevision) {
    const error = new Error("O progresso mudou em outro dispositivo.");
    error.code = "REVISION_CONFLICT"; error.status = 409; error.account = currentAccount;
    throw error;
  }
  const now = Date.now();
  let result;

  if (type === "player.revive") {
    if (typeof payload.eventId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.eventId)) {
      fail("INVALID_REVIVE_EVENT", "Evento de ressuscitação inválido.");
    }
    result = { changed: true, reviveAuthorized: true, eventId: payload.eventId };
  } else if (type === "inventory.purchase") {
    const { itemId, quantity } = payload;
    const item = getItemDefinition(itemId);
    if (!item || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99 ||
        !Number.isSafeInteger(item.shopPrice) || item.shopPrice < 1) fail("INVALID_PURCHASE", "Compra inválida.");
    const cost = item.shopPrice * quantity;
    if (!Number.isSafeInteger(cost) || state.inventoryGold < cost) fail("INSUFFICIENT_GOLD", "Gold insuficiente.", 409);
    state.inventoryGold -= cost;
    addItem(state, itemId, quantity);
    addQuestProgress(state,"purchases");
    result = { changed: true, itemId, quantity: state.inventoryItems[itemId], totalCost: cost, gold: state.inventoryGold };
  } else if (type === "skin.purchase") {
    const skin = CHARACTER_SKINS[payload.skinId];
    if (!skin?.selectable || skin.status !== "ready" ||
        !Number.isSafeInteger(skin.shopPrice) || skin.shopPrice < 1) {
      fail("INVALID_SKIN_PURCHASE", "Esta carta de skin não está à venda.");
    }
    if (state.skinCards.includes(payload.skinId)) {
      fail("SKIN_ALREADY_OWNED", "Esta carta já pertence à conta.", 409);
    }
    if (state.inventoryGold < skin.shopPrice) fail("INSUFFICIENT_GOLD", "Gold insuficiente.", 409);
    state.inventoryGold -= skin.shopPrice;
    state.skinCards.push(payload.skinId);
    result = { changed: true, skinId: payload.skinId, totalCost: skin.shopPrice, gold: state.inventoryGold };
  } else if (type === "inventory.consume") {
    const { itemId, quantity = 1 } = payload;
    const item = consumeItem(state, itemId, quantity);
    addQuestProgress(state,"consumptions");
    for (const effect of getItemEffects(item)) {
      if (effect?.type === "guarantee-next-card-quality" && effect.quality === "S" &&
          Number.isFinite(effect.durationMs) && effect.durationMs > 0) {
        state.guaranteedCardQualityUntil = now + effect.durationMs;
      }
    }
    result = { changed: true, itemId, quantity: state.inventoryItems[itemId] || 0, guaranteedCardQualityUntil: state.guaranteedCardQualityUntil };
  } else if (type === "waifu.gift") {
    const card = state.waifus.find(entry => entry.instanceId === payload.instanceId);
    const item = getItemDefinition(payload.itemId);
    const quantity = payload.quantity ?? 1;
    if (!card) fail("CARD_NOT_OWNED", "A carta não pertence à conta.", 409);
    if (!Number.isFinite(item?.giftExperience) || item.giftExperience <= 0) fail("NOT_A_GIFT", "O item não é um presente válido.");
    if (!Number.isSafeInteger(quantity) || quantity < 1) fail("INVALID_GIFT_QUANTITY", "Quantidade de presentes inválida.");
    const experience = item.giftExperience * quantity;
    if (!Number.isSafeInteger(experience)) fail("INVALID_GIFT_QUANTITY", "Quantidade de experiência excede o limite permitido.");
    consumeItem(state, payload.itemId, quantity);
    const progress = updateIntimacy(state, payload.instanceId, experience);
    syncCaptureAchievements(state);
    addQuestProgress(state,"gifts");
    result = { changed: true, instanceId: payload.instanceId, itemId: payload.itemId, quantity, experience, progress };
  } else if (type === "waifu.sacrifice") {
    const ids = payload.instanceIds;
    if (!Array.isArray(ids) || !ids.length || ids.length > 100 ||
        ids.some(id => typeof id !== "string" || !id) || new Set(ids).size !== ids.length) fail("INVALID_SELECTION", "Seleção de sacrifício inválida.");
    const housed = new Set(state.waifuHouseSlots.filter(Boolean));
    const selected = ids.map(id => state.waifus.find(card => card.instanceId === id));
    if (selected.some(card => !card) || ids.some(id => housed.has(id))) fail("CARD_UNAVAILABLE", "Uma carta não pertence à Jaula ou está alocada na Casa.", 409);
    const reward = selected.reduce((sum, card) => sum + getDemonAltarReward(card), 0);
    state.waifus = state.waifus.filter(card => !ids.includes(card.instanceId));
    for (const id of ids) delete state.waifuIntimacy[id];
    addItem(state, "demon-coin", reward);
    result = { changed: true, consumedCount: ids.length, reward, balance: state.inventoryItems["demon-coin"] || 0 };
  } else if (type === "waifu.house.place") {
    const { instanceId, slot } = payload;
    if (typeof instanceId !== "string" || !Number.isInteger(slot) || slot < 0 || slot >= 12) fail("INVALID_HOUSE_SLOT", "Posição da Casa inválida.");
    if (!state.waifus.some(card => card.instanceId === instanceId)) fail("CARD_NOT_OWNED", "A carta não pertence à conta.", 409);
    if (state.waifuHouseSlots.some((id, index) => index !== slot && id === instanceId)) fail("CARD_ALREADY_HOUSED", "A carta já está alocada na Casa.", 409);
    const replacedInstanceId = state.waifuHouseSlots[slot];
    state.waifuHouseSlots[slot] = instanceId;
    if (!replacedInstanceId) addQuestProgress(state,"housePlacements");
    result = { changed: true, slot, instanceId, replacedInstanceId };
  } else if (type === "waifu.house.remove") {
    const { slot } = payload;
    if (!Number.isInteger(slot) || slot < 0 || slot >= 12 || !state.waifuHouseSlots[slot]) fail("INVALID_HOUSE_SLOT", "Posição vazia ou inválida.");
    const instanceId = state.waifuHouseSlots[slot];
    state.waifuHouseSlots[slot] = null;
    result = { changed: true, slot, instanceId };
  } else if (type === "reward.claim") {
    const { eventId, sourceType, sourceId } = payload;
    if (typeof eventId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(eventId)) fail("INVALID_EVENT", "Evento de recompensa inválido.");
    let drops;
    if (sourceType === "monster" && (Object.hasOwn(MONSTER_DROP_TABLES, sourceId) || Object.hasOwn(MONSTER_GOLD_REWARDS, sourceId))) {
      drops = rollMonsterDrops(sourceId);
    } else if (sourceType === "boss" && Object.hasOwn(BOSS_GOLD_REWARDS, sourceId)) {
      drops = rollBossDrops(sourceId);
    } else {
      fail("INVALID_REWARD_SOURCE", "Origem de recompensa não permitida.");
    }
    if(sourceType==="monster") addQuestProgress(state,"monsterKills"); else addQuestProgress(state,"bossKills");
    result = { changed: true, eventId, sourceType, sourceId, drops: applyDrops(state, drops, sourceType, sourceId, now) };
  } else if (type === "skin.mail.claim") {
    const mailId = payload.mailId;
    if (!Number.isSafeInteger(mailId) || mailId < 1) fail("INVALID_MAIL", "Mensagem de recompensa inválida.");
    const mail = await env.DB.prepare("SELECT reward_type, reward_id, claimed_at FROM player_mail WHERE id = ? AND uid = ?").bind(mailId, uid).first();
    if (!mail || mail.reward_type !== "skin" || mail.claimed_at !== null) fail("MAIL_UNAVAILABLE", "Esta recompensa não está disponível para resgate.", 409);
    const skin = CHARACTER_SKINS[mail.reward_id];
    if (!skin?.selectable || skin.status !== "ready") fail("INVALID_SKIN_REWARD", "Skin indisponível.");
    const alreadyOwned = state.skinCards.includes(mail.reward_id);
    if (!alreadyOwned) state.skinCards.push(mail.reward_id);
    result = { changed: true, mailId, skinId: mail.reward_id, added: !alreadyOwned };
  } else if (type === "quest.accept") {
    const definition=QUEST_JOURNEY.find(entry=>entry.id===payload.questId);
    if(!definition||state.currentIslandId!=="island-07") fail("QUEST_UNAVAILABLE","Esta missão só pode ser aceita na Base.",409);
    const progress=journey(state);
    if(definition.number!==progress.completed.length+1) fail("QUEST_NOT_ACTIVE","Aceite as missões na ordem apresentada por Erza.",409);
    const quest=state.quests[payload.questId];
    if(quest?.accepted) fail("QUEST_ALREADY_ACCEPTED","Esta missão já foi aceita.",409);
    const acceptedProgress=Math.max(0,Math.floor(Number(progress.counters[definition.counter])||0));
    state.quests[payload.questId]={accepted:true,acceptedProgress,visited:false,completed:false};
    result={changed:true,questId:payload.questId,status:"accepted"};
  } else if (type === "quest.visit") {
    if(payload.questId!=="visit-novice-forest"||state.currentIslandId!=="island-01") fail("QUEST_VISIT_UNAVAILABLE","A visita precisa ser registrada na Floresta dos Novatos.",409);
    const quest=state.quests[payload.questId]; if(!quest?.accepted) fail("QUEST_NOT_ACCEPTED","Aceite a missão com Erza antes de visitar a floresta.",409);
    if(quest.completed) fail("QUEST_ALREADY_COMPLETED","Esta missão já foi concluída.",409);
    state.quests[payload.questId]={...quest,visited:true}; result={changed:!quest.visited,questId:payload.questId,status:"visited"};
  } else if (type === "quest.claim") {
    const definition=QUEST_JOURNEY.find(entry=>entry.id===payload.questId);
    if(!definition||state.currentIslandId!=="island-07") fail("QUEST_CLAIM_UNAVAILABLE","Volte à Base para falar com Erza e receber a recompensa.",409);
    const progress=journey(state);
    if(definition.number!==progress.completed.length+1) fail("QUEST_NOT_ACTIVE","Conclua as etapas anteriores antes de resgatar esta missão.",409);
    const quest=state.quests[definition.id];
    if(!quest?.accepted) fail("QUEST_NOT_ACCEPTED","Aceite esta missão com Erza antes de cumprir o objetivo.",409);
    if(definition.id==="visit-novice-forest") {
      if(!quest.visited||quest.completed) fail("QUEST_NOT_READY","A missão ainda não está pronta para resgate.",409);
    } else if(questAmount(state,definition)<definition.target) fail("QUEST_NOT_READY","O objetivo desta missão ainda não foi concluído.",409);
    state.quests[definition.id]={...quest,completed:true};
    addGold(state,definition.gold); const gained=grantQuestExperience(state,definition.experience);
    if (definition.demonCoins) addItem(state, "demon-coin", definition.demonCoins);
    progress.completed.push(definition.id);
    result={changed:true,questId:definition.id,gold:definition.gold,experience:definition.experience,...(definition.demonCoins ? { demonCoins: definition.demonCoins, demonCoinBalance: state.inventoryItems["demon-coin"] || 0 } : {}),...gained};
  } else if (type === "waifu.exchange") {
    const exchange = getWaifuExchange(payload.exchangeId);
    if (!exchange) fail("INVALID_EXCHANGE", "Troca não permitida.");
    const balance = Number(state.inventoryItems[exchange.currencyItemId]) || 0;
    if (balance < exchange.price) fail("INSUFFICIENT_ITEMS", "Moedas Demoníacas insuficientes.", 409);
    consumeItem(state, exchange.currencyItemId, exchange.price);
    const card = normalizeCard({
      waifuId: exchange.waifuId, quality: rollHecathriaQuality(),
      sourceInteractionId: exchange.id
    });
    const acquired = addCard(state, card, now);
    result = { changed: true, acquisition: acquired, balance: state.inventoryItems[exchange.currencyItemId] || 0 };
  }

  state.lastProgressionCommandId = commandId;
  const revision = currentAccount.revision + 1;
  const account = { state, revision, updatedAt: now };
  const response = { ok: true, result, account };
  // Recibos guardam somente o resultado necessário ao replay; o save canônico fica em player_saves.
  const receiptJson = JSON.stringify({ ok: true, result });
  const statements = [
    env.DB.prepare("UPDATE player_saves SET state_json = ?, revision = ?, updated_at = ? WHERE uid = ? AND revision = ?")
      .bind(JSON.stringify(state), revision, now, uid, expectedRevision),
    env.DB.prepare("INSERT INTO player_command_receipts (uid, command_id, command_type, request_hash, response_json, resulting_revision, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM player_saves WHERE uid = ? AND revision = ? AND json_extract(state_json, '$.lastProgressionCommandId') = ?) AND NOT EXISTS (SELECT 1 FROM player_command_receipts WHERE uid = ? AND command_id = ?)")
      .bind(uid, commandId, type, requestHash, receiptJson, revision, now, uid, revision, commandId, uid, commandId)
  ];
  if (type === "skin.mail.claim") statements.push(env.DB.prepare("UPDATE player_mail SET claimed_at = ? WHERE id = ? AND uid = ? AND claimed_at IS NULL AND EXISTS (SELECT 1 FROM player_saves WHERE uid = ? AND revision = ? AND json_extract(state_json, '$.lastProgressionCommandId') = ?)").bind(now, payload.mailId, uid, uid, revision, commandId));
  if (type === "reward.claim" || type === "player.revive") {
    const eventKey = type === "reward.claim" ? "reward:" + payload.eventId : "revive-ad:" + payload.eventId;
    const priorEvent = await env.DB.prepare("SELECT request_hash, response_json FROM player_command_receipts WHERE uid = ? AND command_id = ?").bind(uid, eventKey).first();
    const eventHash = type === "reward.claim"
      ? await hash({ eventId: payload.eventId, sourceType: payload.sourceType, sourceId: payload.sourceId })
      : await hash({ type: "player.revive", eventId: payload.eventId });
    if (priorEvent) {
      if (priorEvent.request_hash !== eventHash) fail("EVENT_ID_REUSED", "O identificador do evento já foi utilizado.", 409);
      return { ...JSON.parse(priorEvent.response_json), account: currentAccount };
    }
    statements.push(env.DB.prepare("INSERT INTO player_command_receipts (uid, command_id, command_type, request_hash, response_json, resulting_revision, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM player_saves WHERE uid = ? AND revision = ? AND json_extract(state_json, '$.lastProgressionCommandId') = ?) AND NOT EXISTS (SELECT 1 FROM player_command_receipts WHERE uid = ? AND command_id = ?)")
      .bind(uid, eventKey, type === "reward.claim" ? "reward.event" : "revive.ad", eventHash, receiptJson, revision, now, uid, revision, commandId, uid, eventKey));
  }
  const batch = await env.DB.batch(statements);
  if (Number(batch[0]?.meta?.changes || 0) !== 1 || Number(batch[1]?.meta?.changes || 0) !== 1 || (type === "skin.mail.claim" && Number(batch[2]?.meta?.changes || 0) !== 1)) {
    const duplicate = await env.DB.prepare(
      "SELECT request_hash, response_json FROM player_command_receipts WHERE uid = ? AND command_id = ?"
    ).bind(uid, commandId).first();
    if (duplicate) {
      if (duplicate.request_hash !== requestHash) fail("COMMAND_ID_REUSED", "O ID do comando já foi usado com outro conteúdo.", 409);
      const latestRow = await env.DB.prepare("SELECT state_json, revision, updated_at FROM player_saves WHERE uid = ?").bind(uid).first();
      const latestAccount = latestRow ? { state: JSON.parse(latestRow.state_json), revision: latestRow.revision, updatedAt: latestRow.updated_at } : currentAccount;
      return { ...JSON.parse(duplicate.response_json), account: latestAccount };
    }
    const latestRow = await env.DB.prepare("SELECT state_json, revision, updated_at FROM player_saves WHERE uid = ?").bind(uid).first();
    const latestAccount = latestRow ? { state: JSON.parse(latestRow.state_json), revision: latestRow.revision, updatedAt: latestRow.updated_at } : currentAccount;
    const error = new Error("O progresso mudou durante a operação.");
    error.code = "REVISION_CONFLICT"; error.status = 409; error.account = latestAccount;
    throw error;
  }
  return response;
}
