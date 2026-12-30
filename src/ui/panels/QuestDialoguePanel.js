import { createElement as element } from '../dom.js';

const QUEST_ID = 'visit-novice-forest';

export default class QuestDialoguePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.pending = false;
    this.refresh();
  }

  getQuest() {
    return globalThis.colecionadorCloudSync?.account?.state?.quests?.[QUEST_ID] || {};
  }

  refresh() {
    if (!this.host) return;
    this.host.replaceChildren();
    const quest = this.getQuest();
    this.host.append(element('div', 'html-game-ui__quest-name', 'ERZA'));
    this.host.append(element('div', 'html-game-ui__quest-title', 'Visite a Floresta dos Novatos'));
    let message = 'Preciso que você explore a Floresta dos Novatos. Aceite esta missão e volte para me contar quando tiver visitado a região.';
    let action = null;
    let label = '';
    if (quest.completed) message = 'Você concluiu sua primeira missão. Obrigada pela ajuda!';
    else if (quest.accepted && quest.visited && this.game?.activeIslandId === 'island-07') {
      message = 'Você visitou a Floresta dos Novatos. Como prometido, aqui está sua recompensa.';
      action = 'quest.claim'; label = 'RECEBER RECOMPENSA';
    } else if (quest.accepted) message = 'Missão aceita. Visite a Floresta dos Novatos e depois volte à Base para receber sua recompensa.';
    else { action = 'quest.accept'; label = 'ACEITAR MISSÃO'; }
    this.host.append(element('p', 'html-game-ui__quest-message', message));
    const rewards = element('div', 'html-game-ui__quest-rewards');
    rewards.append(element('span', '', 'RECOMPENSA'), element('strong', '', '1.000 Gold'), element('strong', '', '1.000 EXP'));
    this.host.append(rewards);
    if (action) {
      const button = element('button', 'html-game-ui__button html-game-ui__quest-action', label);
      button.type = 'button'; button.disabled = this.pending;
      button.addEventListener('click', () => void this.run(action));
      this.host.append(button);
    }
  }

  async run(type) {
    if (this.pending) return;
    this.pending = true; this.refresh();
    const result = await this.game?.executeProgressionCommand?.(type, { questId: QUEST_ID });
    this.pending = false;
    this.refresh();
    if (!result?.changed) this.host?.append(element('p', 'html-game-ui__quest-error', 'Não foi possível atualizar a missão. Tente novamente.'));
  }

  destroy() { this.host = null; this.game = null; }
}
