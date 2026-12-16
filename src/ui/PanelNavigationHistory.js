/** Keeps the complete origin context for nested HTML panels. */
export default class PanelNavigationHistory {
  constructor() { this.stack = []; }
  push(panel) {
    if (!panel || typeof panel.key !== 'string' || !panel.key) return;
    this.stack.push({
      key: panel.key,
      page: Number.isInteger(panel.page) && panel.page >= 0 ? panel.page : 0,
      waifuSlot: Number.isInteger(panel.waifuSlot) ? panel.waifuSlot : null,
      waifuCard: panel.waifuCard ?? null
    });
  }
  pop() { return this.stack.pop() ?? null; }
  clear() { this.stack.length = 0; }
  get length() { return this.stack.length; }
}
