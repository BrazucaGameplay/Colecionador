import { createElement as element } from '../dom.js';

function node(tag, className, text = '') { return element(tag, className, text); }

/** Painel de leitura: não altera coleção nem concede recompensas. */
export default class AchievementsPanel {
  constructor(game, content) {
    this.game = game;
    this.content = content;
    this.root = node('section', 'html-game-ui__achievements');
    this.content.append(this.root);
    this.render();
  }
  render() {
    const achievements = this.game?.achievementManager?.getAll?.() || [];
    const unlocked = achievements.filter(item => item.unlocked).length;
    this.root.replaceChildren();
    const heading = node('h2', 'html-game-ui__achievements-heading', 'CONQUISTAS');
    const summary = node('div', 'html-game-ui__achievements-summary', unlocked + ' / ' + achievements.length + ' concluídas');
    const progress = node('div', 'html-game-ui__achievements-progress');
    const fill = node('span', 'html-game-ui__achievements-progress-fill');
    fill.style.width = (achievements.length ? unlocked / achievements.length * 100 : 0) + '%';
    progress.append(fill);
    const list = node('div', 'html-game-ui__achievements-list');
    list.setAttribute('aria-label', 'Lista de conquistas');
    for (const achievement of achievements) {
      const row = node('article', 'html-game-ui__achievement-row' + (achievement.unlocked ? ' is-unlocked' : ''));
      const emblem = node('span', 'html-game-ui__achievement-emblem', achievement.unlocked ? '✦' : '◇');
      emblem.setAttribute('aria-hidden', 'true');
      const details = node('div', 'html-game-ui__achievement-details');
      details.append(
        node('strong', 'html-game-ui__achievement-name', achievement.name),
        node('span', 'html-game-ui__achievement-description', achievement.description)
      );
      const status = node('span', 'html-game-ui__achievement-status', achievement.unlocked ? 'CONCLUÍDA' : 'BLOQUEADA');
      row.append(emblem, details, status);
      list.append(row);
    }
    this.root.append(heading, summary, progress, list);
  }
  refresh() { if (this.root) this.render(); }
  destroy() {
    this.root?.remove();
    this.root = null;
    this.game = null;
    this.content = null;
  }
}
