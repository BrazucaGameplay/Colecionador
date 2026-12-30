import { createElement as element } from '../dom.js';

const QUEST_ID = 'visit-novice-forest';
const STEPS = Object.freeze([
  { number: '01', icon: '✦', title: 'Primeiros passos', description: 'Visite a Floresta dos Novatos.' },
  { number: '02', icon: '⚔', title: 'Aprenda a combater', description: 'Conheça o combate e enfrente os monstros.' },
  { number: '03', icon: '♜', title: 'Prepare seu personagem', description: 'Conheça seus itens e equipamentos.' }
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
    const row = element('article', 'html-game-ui__quest-step html-game-ui__quest-step--' + status);
    const emblem = element('span', 'html-game-ui__quest-step-emblem', step.icon);
    emblem.setAttribute('aria-hidden', 'true');
    row.append(emblem);
    const number = element('span', 'html-game-ui__quest-step-number', step.number);
    const body = element('div', 'html-game-ui__quest-step-body');
    body.append(number, element('strong', 'html-game-ui__quest-step-title', step.title));
    body.append(element('span', 'html-game-ui__quest-step-description', description));
    row.append(body);
    const statusLabel = status === 'done' ? 'CONCLUÍDA' : status === 'active' ? 'EM ANDAMENTO' : 'BLOQUEADA';
    row.append(element('span', 'html-game-ui__quest-step-status', statusLabel));
    return row;
  }

  refresh() {
    if (!this.host) return;
    this.host.replaceChildren();
    const quest = this.getQuest();
    const completed = Boolean(quest.completed);
    const ready = Boolean(quest.accepted && quest.visited && this.game?.activeIslandId === 'island-07');

    const header = element('header', 'html-game-ui__quest-header');
    const crest = element('div', 'html-game-ui__quest-crest', 'E');
    crest.setAttribute('aria-hidden', 'true');
    const identity = element('div', 'html-game-ui__quest-identity');
    identity.append(element('div', 'html-game-ui__quest-name', 'ERZA'));
    identity.append(element('div', 'html-game-ui__quest-title', 'JORNADA DO AVENTUREIRO'));
    header.append(crest, identity);
    this.host.append(header);

    const intro = element('section', 'html-game-ui__quest-intro');
    intro.append(element('span', 'html-game-ui__quest-intro-label', 'ORIENTAÇÃO DA MENTORA'));
    intro.append(element('p', 'html-game-ui__quest-message',
      completed
        ? 'Muito bem! Sua jornada está apenas começando. Continue comigo para aprender o que existe neste mundo.'
        : quest.accepted
          ? 'Siga a primeira tarefa. Quando terminar, retorne à Base para falar comigo.'
          : 'Sua jornada começa agora. Complete as etapas para conhecer o mundo e evoluir como aventureiro.'));
    this.host.append(intro);

    const listHeading = element('div', 'html-game-ui__quest-section-heading', 'ETAPAS DA JORNADA');
    const list = element('div', 'html-game-ui__quest-list');
    list.append(this.buildStep(STEPS[0], completed ? 'done' : 'active',
      completed ? 'Visita concluída. Recompensa recebida.' : quest.accepted
        ? 'Vá à Floresta dos Novatos e depois retorne à Base.' : STEPS[0].description));
    list.append(this.buildStep(STEPS[1], 'locked'));
    list.append(this.buildStep(STEPS[2], 'locked'));
    this.host.append(listHeading, list);

    if (!completed) {
      const rewards = element('div', 'html-game-ui__quest-rewards');
      rewards.append(element('span', 'html-game-ui__quest-rewards-label', 'RECOMPENSA DA PRIMEIRA ETAPA'));
      rewards.append(
        element('strong', 'html-game-ui__quest-reward', '◉  1.000 Gold'),
        element('strong', 'html-game-ui__quest-reward', '✧  1.000 EXP')
      );
      this.host.append(rewards);
      const action = ready ? 'quest.claim' : 'quest.accept';
      const label = ready ? 'RECEBER RECOMPENSA' : quest.accepted ? 'MISSÃO EM ANDAMENTO' : 'ACEITAR PRIMEIRA MISSÃO';
      const button = element('button', 'html-game-ui__button html-game-ui__quest-action', label);
      button.type = 'button';
      button.disabled = this.pending || (quest.accepted && !ready);
      button.addEventListener('click', () => void this.run(action));
      this.host.append(button);
    }

    const progress = element('footer', 'html-game-ui__quest-progress');
    const progressCopy = element('span', 'html-game-ui__quest-progress-label', 'PROGRESSO DA JORNADA');
    const track = element('div', 'html-game-ui__quest-progress-track');
    const count = completed ? 1 : 0;
    for (let i = 0; i < STEPS.length; i += 1) {
      const segment = element('span', 'html-game-ui__quest-progress-segment' + (i < count ? ' is-complete' : ''));
      track.append(segment);
    }
    progress.append(progressCopy, track, element('strong', 'html-game-ui__quest-progress-count', count + ' / 3'));
    this.host.append(progress);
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
