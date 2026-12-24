/** Coordena presentes por uma operação atômica confirmada pelo servidor. */
export default class WaifuGiftManager {
  constructor({ command = null, onItemUsed = () => {} } = {}) {
    this.command = command;
    this.onItemUsed = onItemUsed;
  }
  async giveGift(instanceId, itemId) {
    if (typeof this.command !== "function") return { changed: false, reason: "server-unavailable" };
    const result = await this.command("waifu.gift", { instanceId, itemId });
    if (result?.changed) this.onItemUsed?.({ itemId, instanceId });
    return result;
  }
  destroy() { this.command = null; this.onItemUsed = null; }
}
