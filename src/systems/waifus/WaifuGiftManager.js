/** Coordena o envio em lote de presentes por uma operação atômica confirmada pelo servidor. */
export default class WaifuGiftManager {
  constructor({ command = null, onItemUsed = () => {} } = {}) {
    this.command = command;
    this.onItemUsed = onItemUsed;
  }
  async giveGift(instanceId, itemId, quantity = 1) {
    if (typeof this.command !== "function") return { changed: false, reason: "server-unavailable" };
    if (typeof instanceId !== "string" || !instanceId ||
        typeof itemId !== "string" || !itemId ||
        !Number.isSafeInteger(quantity) || quantity < 1) {
      return { changed: false, reason: "invalid-quantity" };
    }
    const result = await this.command("waifu.gift", { instanceId, itemId, quantity });
    if (result?.changed) this.onItemUsed?.({ itemId, instanceId, quantity });
    return result;
  }
  destroy() { this.command = null; this.onItemUsed = null; }
}
