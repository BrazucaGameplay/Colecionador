const STORAGE_KEY = 'colecionador-layout-editor-island-02-v1';

const TARGETS = Object.freeze({
  mountain: Object.freeze({ id: 'swamp-rock-mountain', label: 'Montanha' }),
  portal: Object.freeze({ id: 'portal', label: 'Portal' })
});

/**
 * Temporary touch editor for placing the Swamp landmarks on the real game map.
 * It stores a local draft only; final coordinates are copied into island config
 * after the user approves the composition.
 */
export default class IslandLayoutEditor {
  constructor(scene) {
    if (!scene?.add || scene.islandId !== 'island-02') {
      throw new TypeError('O editor de posição exige a Ilha 2 carregada.');
    }
    this.scene = scene;
    this.enabled = true;
    this.selectedKey = 'mountain';
    this.dragPointerId = null;
    this.dragOffset = { x: 0, y: 0 };
    this.targets = new Map([
      ['mountain', scene.worldObjects?.find(object => object.getData?.('worldObjectId') === TARGETS.mountain.id)],
      ['portal', scene.islandPortal]
    ]);
    for (const [key, sprite] of this.targets) {
      if (!sprite) throw new Error('Objeto não encontrado para posicionamento: ' + key);
    }
    this.applyLocalDraft();
    this.createToolbar();
    this.refreshReadout();
  }

  get selected() {
    return this.targets.get(this.selectedKey);
  }

  applyLocalDraft() {
    try {
      const draft = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      for (const [key, sprite] of this.targets) {
        const position = draft[key];
        if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
          sprite.setPosition(position.x, position.y);
        }
      }
    } catch {
      // An invalid local draft is ignored; the committed island layout remains authoritative.
    }
  }

  createToolbar() {
    const parent = document.getElementById('game');
    if (!parent) throw new Error('Container #game não encontrado para o editor de posição.');
    this.root = document.createElement('section');
    this.root.setAttribute('aria-label', 'Editor temporário de posição da ilha');
    Object.assign(this.root.style, {
      position: 'absolute', zIndex: '15000', top: 'max(10px, env(safe-area-inset-top))',
      left: '10px', right: '10px', display: 'grid', gap: '7px', padding: '9px',
      border: '1px solid rgba(245, 195, 105, .85)', borderRadius: '10px',
      background: 'rgba(10, 15, 27, .94)', color: '#fff',
      font: '600 13px/1.3 system-ui, sans-serif', pointerEvents: 'auto',
      boxShadow: '0 3px 16px rgba(0,0,0,.55)'
    });

    const heading = document.createElement('div');
    heading.textContent = 'AJUSTE DA ILHA — arraste o objeto selecionado';
    heading.style.color = '#f6d28b';
    this.root.append(heading);

    const actions = document.createElement('div');
    Object.assign(actions.style, { display: 'flex', gap: '6px', flexWrap: 'wrap' });
    this.buttons = new Map();
    for (const [key, target] of Object.entries(TARGETS)) {
      const button = this.createButton(target.label, () => {
        this.selectedKey = key;
        this.refreshReadout();
        this.refreshButtons();
      });
      this.buttons.set(key, button);
      actions.append(button);
    }
    const copyButton = this.createButton('Copiar posições', () => this.copyPositions());
    actions.append(copyButton);
    const closeButton = this.createButton('Fechar editor', () => this.close());
    actions.append(closeButton);
    this.root.append(actions);

    this.readout = document.createElement('textarea');
    this.readout.readOnly = true;
    this.readout.setAttribute('aria-label', 'Coordenadas atuais da montanha e do portal');
    Object.assign(this.readout.style, {
      width: '100%', minHeight: '64px', resize: 'none', padding: '7px',
      border: '1px solid rgba(255,255,255,.25)', borderRadius: '6px',
      background: '#111827', color: '#e5e7eb', font: '12px/1.45 ui-monospace, monospace'
    });
    this.root.append(this.readout);

    this.status = document.createElement('div');
    this.status.textContent = 'Escolha Montanha ou Portal e arraste a arte no mapa.';
    this.status.style.color = '#d1d5db';
    this.root.append(this.status);
    parent.append(this.root);
    this.refreshButtons();
  }

  createButton(label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    Object.assign(button.style, {
      minHeight: '42px', padding: '7px 11px', border: '1px solid #b88b4b',
      borderRadius: '7px', background: '#30251b', color: '#fff',
      font: '700 12px system-ui, sans-serif', touchAction: 'manipulation'
    });
    button.addEventListener('pointerdown', event => event.stopPropagation());
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
    return button;
  }

  refreshButtons() {
    for (const [key, button] of this.buttons) {
      const active = key === this.selectedKey;
      button.style.background = active ? '#80602f' : '#30251b';
      button.setAttribute('aria-pressed', String(active));
    }
  }

  isUiPointer(x, y) {
    if (!this.enabled || !this.root) return false;
    const rect = this.root.getBoundingClientRect();
    const game = this.scene.scale;
    const parent = this.root.parentElement?.getBoundingClientRect();
    if (!parent?.width || !parent?.height) return false;
    const cssX = parent.left + x * parent.width / game.width;
    const cssY = parent.top + y * parent.height / game.height;
    return cssX >= rect.left && cssX <= rect.right && cssY >= rect.top && cssY <= rect.bottom;
  }

  toWorldPoint(point) {
    return this.scene.cameras.main.getWorldPoint(point.x, point.y);
  }

  handlePointerDown(point) {
    if (!this.enabled) return false;
    if (this.dragPointerId !== null) return true;
    const world = this.toWorldPoint(point);
    const bounds = this.selected.getBounds();
    const margin = 18;
    const inside = world.x >= bounds.left - margin && world.x <= bounds.right + margin &&
      world.y >= bounds.top - margin && world.y <= bounds.bottom + margin;
    if (inside) {
      this.dragPointerId = point.id;
      this.dragOffset.x = this.selected.x - world.x;
      this.dragOffset.y = this.selected.y - world.y;
      this.status.textContent = 'Arrastando ' + TARGETS[this.selectedKey].label + '…';
    }
    return true;
  }

  handlePointerMove(point) {
    if (!this.enabled || point.id !== this.dragPointerId) return;
    const world = this.toWorldPoint(point);
    this.selected.setPosition(world.x + this.dragOffset.x, world.y + this.dragOffset.y);
    this.refreshReadout();
  }

  handlePointerUp(point) {
    if (point.id !== this.dragPointerId) return;
    this.dragPointerId = null;
    this.saveLocalDraft();
    this.status.textContent = 'Posição salva neste aparelho. Ajuste o outro objeto ou copie as coordenadas.';
    this.refreshReadout();
  }

  handlePointerCancel() {
    this.dragPointerId = null;
  }

  getPositions() {
    const mountain = this.targets.get('mountain');
    const portal = this.targets.get('portal');
    return {
      mountain: { x: Math.round(mountain.x), y: Math.round(mountain.y) },
      portal: { x: Math.round(portal.x), y: Math.round(portal.y) }
    };
  }

  saveLocalDraft() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.getPositions()));
    } catch {
      this.status.textContent = 'Não foi possível salvar localmente; copie as coordenadas antes de fechar.';
    }
  }

  refreshReadout() {
    if (!this.readout) return;
    const positions = this.getPositions();
    this.readout.value =
      'Montanha: X ' + positions.mountain.x + ' / Y ' + positions.mountain.y + '\n' +
      'Portal: X ' + positions.portal.x + ' / Y ' + positions.portal.y;
  }

  async copyPositions() {
    const positions = this.getPositions();
    const text = 'Montanha: x=' + positions.mountain.x + ', y=' + positions.mountain.y +
      '\nPortal: x=' + positions.portal.x + ', y=' + positions.portal.y;
    this.refreshReadout();
    try {
      await navigator.clipboard.writeText(text);
      this.status.textContent = 'Coordenadas copiadas. Envie esse texto na conversa.';
    } catch {
      this.readout.focus();
      this.readout.select();
      this.status.textContent = 'Selecione e copie as coordenadas exibidas acima.';
    }
  }

  close() {
    if (!this.enabled) return;
    this.enabled = false;
    this.dragPointerId = null;
    this.root?.remove();
    this.root = null;
    const url = new URL(window.location.href);
    url.searchParams.delete('layoutEditor');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }

  destroy() {
    this.close();
    this.scene = null;
    this.targets.clear();
    this.buttons.clear();
  }
}
