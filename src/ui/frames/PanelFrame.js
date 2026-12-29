const BASE = import.meta.env?.BASE_URL ?? '/';
const CLOSE_ASSET = BASE + 'assets/ui/buttons/fechar_circular.svg';

function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Estrutura visual comum de todos os painéis HTML. O conteúdo é fornecido pelo painel. */
export function createPanelFrame({ key, definition, onClose, onBack, showBack = Boolean(definition.backable) }) {
  const node = createElement('section', 'html-game-ui__panel ' + definition.className);
  if (definition.frameAsset) node.style.setProperty('--panel-frame-asset', 'url("' + definition.frameAsset + '")');
  node.setAttribute('data-panel-key', key);
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'true');
  node.setAttribute('aria-label', definition.label);
  node.addEventListener('pointerdown', event => event.stopPropagation());

  let art = null;
  if (definition.frameAsset) {
    art = createElement('img', 'html-game-ui__panel-art');
    art.src = definition.frameAsset;
    art.alt = '';
    art.draggable = false;
    node.append(art);
  }

  const cageNavigation = definition.navigationStyle === 'cage';
  let closeButton = null;
  if (definition.closeable) {
    closeButton = createElement('button', 'html-game-ui__close' +
      (cageNavigation ? ' html-game-ui__nav-action html-game-ui__nav-action--exit' : ''));
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', cageNavigation
      ? (key === 'waifus' ? 'Sair da Jaula' : key === 'house' ? 'Sair da Casa' : 'Fechar detalhes da carta')
      : 'Fechar painel');
    if (cageNavigation) {
      closeButton.textContent = 'SAIR';
    } else if (['menu', 'wardrobe', 'ranking', 'audio-settings', 'hud-settings'].includes(key)) {
      closeButton.classList.add('html-game-ui__close--ornate');
      closeButton.textContent = '×';
    } else {
      const closeImage = createElement('img');
      closeImage.src = CLOSE_ASSET;
      closeImage.alt = '';
      closeButton.append(closeImage);
    }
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

  return { node, art, closeButton, backButton, content };
}
