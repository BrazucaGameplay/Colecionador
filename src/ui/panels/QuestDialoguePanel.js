import { createElement as element } from '../dom.js';
import { QUEST_JOURNEY } from '../../data/quests/catalog.js';

export default class QuestDialoguePanel {
  constructor(game, host) {
    this.game = game;
    this.host = host;
    this.pending = false;
    this.handleUpdate = () => this.refresh();
    this.game?.events?.on('progression:updated', this.handleUpdate);
    this.game?.events?.on('waifu:collection-updated', this.handleUpdate);
    this.refresh();
  }

  getState() {
    return globalThis.colecionadorCloudSync?.account?.state || {};
  }

  getProgress(definition, state) {
    if (definition.id === 'visit-novice-forest') {
      return state.quests?.[definition.id]?.visited ? 1 : 0;
    }
    const quest = state.quests?.[definition.id];
    if (!quest?.accepted) return 0;
    const current = Math.max(0, Math.floor(Number(state.questJourney?.counters?.[definition.counter]) || 0));
    const baseline = Number.isSafeInteger(quest.acceptedProgress) ? quest.acceptedProgress : current;
    return Math.max(0, current - baseline);
  }

  buildStep(definition, status, amount, accepted) {
    const row = element('article', 'html-game-ui__quest-step html-game-ui__quest-step--' + status);
    const icon = element('span', 'html-game-ui__quest-step-emblem', definition.icon);
    icon.setAttribute('aria-hidden', 'true');
    row.append(icon);

    const body = element('div', 'html-game-ui__quest-step-body');
    body.append(
      element('span', 'html-game-ui__quest-step-number', String(definition.number).padStart(2, '0')),
      element('strong', 'html-game-ui__quest-step-title', definition.title),
      element('span', 'html-game-ui__quest-step-description', definition.description)
    );

    const rewardText = definition.gold.toLocaleString('pt-BR') + ' Gold  ·  ' +
      definition.experience.toLocaleString('pt-BR') + ' EXP' +
      (definition.demonCoins ? '  ·  ' + definition.demonCoins.toLocaleString('pt-BR') + ' Moedas Demoníacas' : '');
    body.append(element('span', 'html-game-ui__quest-step-rewards', rewardText));
    const label = status === 'done' ? 'CONCLUÍDA' :
      status === 'locked' ? 'BLOQUEADA' :
      !accepted ? 'NÃO ACEITA' : amount >= definition.target ? 'PRONTA' : amount + ' / ' + definition.target;
    row.append(body, element('span', 'html-game-ui__quest-step-status', label));
    return row;
  }

  refresh() {
    if (!this.host) return;
    this.host.replaceChildren();

    const state = this.getState();
    const journey = state.questJourney || { counters: {}, completed: [] };
    const done = Array.isArray(journey.completed) ? journey.completed : [];
    const index = Math.min(done.length, QUEST_JOURNEY.length - 1);
    const active = QUEST_JOURNEY[index];
    const quest = state.quests?.[active.id];
    const accepted = Boolean(quest?.accepted);
    const amount = accepted ? this.getProgress(active, state) : 0;
    const atBase = this.game?.activeIslandId === 'island-07';
    const ready = active.id === 'visit-novice-forest'
      ? accepted && Boolean(quest?.visited) && atBase
      : accepted && amount >= active.target && atBase;

    const header = element('header', 'html-game-ui__quest-header');
    header.append(element('div', 'html-game-ui__quest-title', 'JORNADA DO AVENTUREIRO'));
    this.host.append(header);

    const list = element('div', 'html-game-ui__quest-list');
    QUEST_JOURNEY.forEach((definition, stepIndex) => {
      const stepQuest = state.quests?.[definition.id];
      const stepAccepted = Boolean(stepQuest?.accepted);
      const stepAmount = stepAccepted ? this.getProgress(definition, state) : 0;
      const status = done.includes(definition.id) ? 'done' : stepIndex === index ? 'active' : 'locked';
      list.append(this.buildStep(definition, status, stepAmount, stepAccepted));
    });
    this.host.append(element('div', 'html-game-ui__quest-section-heading', 'ETAPAS DA JORNADA'), list);

    if (done.length < QUEST_JOURNEY.length) {
      const label = !accepted ? 'ACEITAR MISSÃO' : ready ? 'RECEBER RECOMPENSA' : 'MISSÃO EM ANDAMENTO';
      const button = element('button', 'html-game-ui__button html-game-ui__quest-action', label);
      button.type = 'button';
      button.disabled = this.pending || (!accepted && !atBase) || (accepted && !ready);
      button.addEventListener('click', () => void this.run(active.id));
      this.host.append(button);
    } else {
      this.host.append(element('p', 'html-game-ui__quest-message', 'Jornada concluída — todas as recompensas foram recebidas.'));
    }
  }

  async run(questId) {
    if (this.pending) return;
    this.pending = true;
    this.refresh();
    try {
      const state = this.getState();
      const type = state.quests?.[questId]?.accepted ? 'quest.claim' : 'quest.accept';
      const result = await this.game?.executeProgressionCommand?.(type, { questId });
      if (!result?.changed) throw new Error('A missão não pôde ser atualizada.');
    } catch (error) {
      this.host?.append(element('p', 'html-game-ui__quest-error', error?.message || 'Falha ao atualizar a missão. Verifique a conexão.'));
    } finally {
      this.pending = false;
      this.refresh();
    }
  }

  destroy() {
    this.game?.events?.off('progression:updated', this.handleUpdate);
    this.game?.events?.off('waifu:collection-updated', this.handleUpdate);
    this.host = null;
    this.game = null;
  }
}
