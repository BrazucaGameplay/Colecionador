import { createElement as element } from '../dom.js';

const QUEST_ID = 'visit-novice-forest';
const STEPS = Object.freeze([
  { number: '01', title: 'Primeiros passos', description: 'Visite a Floresta dos Novatos.' },
  { number: '02', title: 'Aprenda a combater', description: 'Conheça o combate e enfrente os monstros.' },
  { number: '03', title: 'Prepare seu personagem', description: 'Conheça seus itens e equipamentos.' }
]);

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

  buildStep(step, status, description = step.description) {
    const row = element('div', 'html-game-ui__quest-step html-game-ui__quest-step--' + status);
    row.append(element('span', 'html-game-ui__quest-step-number', step.number));
    const body = element('div', 'html-game-ui__quest-step-body');
    body.append(element('strong', 'html-game-ui__quest-step-title', step.title));
    body.append(element('span', 'html-game-ui__quest-step-description', description));
    row.append(body);
    row.append(element('span', 'html-game-ui__quest-step-status',
      status === 'done' ? 'CONCLUÍDA' : status === 'active' ? 'ATUAL' : 'BLOQUEADA'));
    return row;
  }

  refresh() {
    if (!this.host) return;
    this.host.replaceChildren();
    const quest = this.getQuest();
    const completed = Boolean(quest.completed);
    const ready = Boolean(quest.accepted && quest.visited && this.game?.activeIslandId === 'island-07');
    this.host.append(element('div', 'html-game-ui__quest-name', 'ERZA'));
    this.host.append(element('div', 'html-game-ui__quest-title', 'JORNADA DO AVENTUREIRO'));
    this.host.append(element('p', 'html-game-ui__quest-message',
      completed
        ? 'Muito bem. Sua jornada está apenas começando. Continue comigo para aprender o que existe neste mundo.'
        : quest.accepted
          ? 'Siga a primeira tarefa. Quando terminar, volte à Base para falar comigo.'
          : 'Vou orientar seus primeiros passos. Complete cada etapa para liberar a próxima.'));
    const list = element('div', 'html-game-ui__quest-list');
    list.append(this.buildStep(STEPS[0], completed ? 'done' : 'active',
      completed ? 'Visita concluída. Recompensa recebida.' : quest.accepted
        ? 'Vá à Floresta dos Novatos e depois retorne à Base.' : STEPS[0].description));
    list.append(this.buildStep(STEPS[1], 'locked'));
    list.append(this.buildStep(STEPS[2], 'locked'));
    this.host.append(list);

    if (!completed) {
      const rewards = element('div', 'html-game-ui__quest-rewards');
      rewards.append(element('span', '', 'RECOMPENSA DA ETAPA 01'),
        element('strong', '', '1.000 Gold'), element('strong', '', '1.000 EXP'));
      this.host.append(rewards);
      const action = ready ? 'quest.claim' : 'quest.accept';
      const label = ready ? 'RECEBER RECOMPENSA' : quest.accepted ? 'MISSÃO EM ANDAMENTO' : 'ACEITAR MISSÃO';
      const button = element('button', 'html-game-ui__button html-game-ui__quest-action', label);
      button.type = 'button';
      button.disabled = this.pending || (quest.accepted && !ready);
      button.addEventListener('click', () => void this.run(action));
      this.host.append(button);
    }
  }

  async run(type) {
    if (this.pending) return;
    this.pending = true;
    this.refresh();
    let errorMessage = '';
    try {
      const result = await this.game?.executeProgressionCommand?.(type, { questId: QUEST_ID });
      if (!result?.changed) errorMessage = 'Não foi possível atualizar a missão. Tente novamente.';
    } catch {
      errorMessage = 'Falha ao atualizar a missão. Verifique a conexão e tente novamente.';
    } finally {
      this.pending = false;
      this.refresh();
      if (errorMessage) this.host?.append(element('p', 'html-game-ui__quest-error', errorMessage));
    }
  }

  destroy() { this.host = null; this.game = null; }
}
