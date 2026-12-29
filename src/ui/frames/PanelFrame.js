
function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Estrutura visual comum de todos os painéis HTML. O conteúdo é fornecido pelo painel. */
export function createPanelFrame({ key, definition, onClose, onBack, showBack = Boolean(definition.backable) }) {
  const node = createElement('section', 'html-game-ui__panel ' + definition.className);
  node.setAttribute('data-panel-key', key);
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'true');
  node.setAttribute('aria-label', definition.label);
  node.addEventListener('pointerdown', event => event.stopPropagation());

  const cageNavigation = definition.navigationStyle === 'cage';
  let closeButton = null;
  if (definition.closeable) {
    closeButton = createElement('button', 'html-game-ui__close' +
      (cageNavigation ? ' html-game-ui__nav-action html-game-ui__nav-action--exit' : ' html-game-ui__close--standard'));
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', cageNavigation
      ? (key === 'waifus' ? 'Sair da Jaula' : key === 'house' ? 'Sair da Casa' : 'Fechar detalhes da carta')
      : 'Fechar painel');
    closeButton.textContent = cageNavigation ? 'SAIR' : '×';
    closeButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onClose?.();
    });
    node.append(closeButton);
  }

  let backButton = null;
  if (showBack) {
    backButton = createElement('button',
      'html-game-ui__panel-back' + (cageNavigation ? ' html-game-ui__nav-action html-game-ui__nav-action--back' : ''),
      cageNavigation ? 'VOLTAR' : '‹');
    backButton.type = 'button';
    backButton.setAttribute('aria-label', 'Voltar');
    backButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onBack?.();
    });
    node.append(backButton);
  }

  const content = createElement('div', 'html-game-ui__panel-content');
  if (definition.contentInsets) {
    if (typeof content.style.setProperty === 'function') content.style.setProperty('--panel-content-inset', definition.contentInsets);
    else content.style['--panel-content-inset'] = definition.contentInsets;
  }
  node.append(content);

  return { node, closeButton, backButton, content };
}
