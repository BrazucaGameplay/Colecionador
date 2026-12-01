const STORAGE_KEY = 'colecionador-layout-editor-island-02-v2';

const TARGETS = Object.freeze({
  mountain: Object.freeze({ id: 'swamp-rock-mountain', label: 'Montanha' }),
  cave: Object.freeze({ id: 'swamp-moss-cave', label: 'Caverna' }),
  stonePortal: Object.freeze({ id: 'portal', label: 'Portal de pedra' }),
  demonicPortal: Object.freeze({ id: 'swamp-demonic-portal', label: 'Portal demoníaco' }),
  dryTree: Object.freeze({ id: 'swamp-dry-tree', label: 'Árvore seca' }),
  wizardStatue: Object.freeze({ id: 'swamp-wizard-statue', label: 'Estátua de mago' })
});

/**
 * Editor temporário de composição do Pântano das Brumas.
 * Os seis objetos são movidos somente na sessão e no rascunho local do aparelho.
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
      ['mountain', this.findWorldObject(TARGETS.mountain.id)],
      ['cave', this.findWorldObject(TARGETS.cave.id)],
      ['stonePortal', scene.islandPortal],
      ['demonicPortal', this.findWorldObject(TARGETS.demonicPortal.id)],
      ['dryTree', this.findWorldObject(TARGETS.dryTree.id)],
      ['wizardStatue', this.findWorldObject(TARGETS.wizardStatue.id)]
    ]);
    for (const [key, sprite] of this.targets) {
      if (!sprite) throw new Error('Objeto não encontrado para posicionamento: ' + key);
    }
    this.applyLocalDraft();
    this.createToolbar();
    this.refreshReadout();
  }

  findWorldObject(id) {
    return this.scene.worldObjects?.find(object => object.getData?.('worldObjectId') === id) || null;
  }

  get selected() {
    return this.targets.get(this.selectedKey);
  }

  applyPosition(key, position) {
    const sprite = this.targets.get(key);
    if (!sprite || !Number.isFinite(position?.x) || !Number.isFinite(position?.y)) return;
    sprite.setPosition(position.x, position.y);
    this.scene.depthManager?.apply(sprite, sprite.y, 'structure');
  }

  applyLocalDraft() {
    try {
      const draft = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      for (const key of this.targets.keys()) this.applyPosition(key, draft[key]);
    } catch {
      // Um rascunho inválido é ignorado; o layout publicado continua como referência.
    }
  }

  createToolbar() {
    const parent = document.getElementById('game');
    if (!parent) throw new Error('Container #game não encontrado para o editor de posição.');
    this.root = document.createElement('section');
    this.root.setAttribute('aria-label', 'Editor temporário de posição da ilha');
    Object.assign(this.root.style, {
      position: 'absolute', zIndex: '15000', top: 'max(10px, env(safe-area-inset-top))',
      left: '10px', right: '10px', maxHeight: '48vh', overflowY: 'auto',
      display: 'grid', gap: '7px', padding: '9px',
      border: '1px solid rgba(245, 195, 105, .85)', borderRadius: '10px',
      background: 'rgba(10, 15, 27, .94)', color: '#fff',
      font: '600 13px/1.3 system-ui, sans-serif', pointerEvents: 'auto',
      boxShadow: '0 3px 16px rgba(0,0,0,.55)', touchAction: 'pan-y'
    });

    const heading = document.createElement('div');
    heading.textContent = 'AJUSTE DO PÂNTANO — selecione e arraste um objeto';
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
    actions.append(
      this.createButton('Copiar posições', () => this.copyPositions()),
      this.createButton('Fechar editor', () => this.close())
    );
    this.root.append(actions);

    this.readout = document.createElement('textarea');
    this.readout.readOnly = true;
    this.readout.setAttribute('aria-label', 'Coordenadas atuais dos seis objetos');
    Object.assign(this.readout.style, {
      width: '100%', minHeight: '126px', resize: 'none', padding: '7px',
      border: '1px solid rgba(255,255,255,.25)', borderRadius: '6px',
      background: '#111827', color: '#e5e7eb', font: '12px/1.45 ui-monospace, monospace'
    });
    this.root.append(this.readout);

    this.status = document.createElement('div');
    this.status.textContent = 'Escolha um dos seis objetos. Toque e arraste sua arte; arrastar o espaço vazio move a câmera.';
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
    if (!this.enabled || this.dragPointerId !== null) return false;
    const world = this.toWorldPoint(point);
    const bounds = this.selected.getBounds();
    const margin = 18;
    const inside = world.x >= bounds.left - margin && world.x <= bounds.right + margin &&
      world.y >= bounds.top - margin && world.y <= bounds.bottom + margin;
    if (!inside) return false;
    this.dragPointerId = point.id;
    this.dragOffset.x = this.selected.x - world.x;
    this.dragOffset.y = this.selected.y - world.y;
    this.status.textContent = 'Arrastando ' + TARGETS[this.selectedKey].label + '…';
    return true;
  }

  handlePointerMove(point) {
    if (!this.enabled || point.id !== this.dragPointerId) return;
    const world = this.toWorldPoint(point);
    this.applyPosition(this.selectedKey, {
      x: world.x + this.dragOffset.x,
      y: world.y + this.dragOffset.y
    });
    this.refreshReadout();
  }

  handlePointerUp(point) {
    if (point.id !== this.dragPointerId) return;
    this.dragPointerId = null;
    this.saveLocalDraft();
    this.status.textContent = 'Posição salva neste aparelho. Continue ajustando ou copie as seis posições.';
    this.refreshReadout();
  }

  handlePointerCancel() {
    this.dragPointerId = null;
  }

  getIslandHubInteraction() {
    const base = this.scene.islandConfig?.interactions?.islandHub;
    const portal = this.targets.get('stonePortal');
    if (!base || !portal) return base || null;
    const dx = portal.x - base.x;
    const dy = portal.y - base.y;
    return {
      ...base,
      x: portal.x,
      y: portal.y,
      approach: {
        x: base.approach.x + dx,
        y: base.approach.y + dy
      }
    };
  }

  getPositions() {
    return Object.fromEntries([...this.targets].map(([key, sprite]) => [
      key,
      { x: Math.round(sprite.x), y: Math.round(sprite.y) }
    ]));
  }

  formatPositions() {
    const positions = this.getPositions();
    return Object.entries(TARGETS).map(([key, target]) =>
      target.label + ': X ' + positions[key].x + ' / Y ' + positions[key].y
    ).join('\n');
  }

  saveLocalDraft() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.getPositions()));
    } catch {
      this.status.textContent = 'Não foi possível salvar localmente; copie as coordenadas antes de fechar.';
    }
  }

  refreshReadout() {
    if (this.readout) this.readout.value = this.formatPositions();
  }

  async copyPositions() {
    const text = this.formatPositions().replaceAll(' / ', ', ').replaceAll('X ', 'x=').replaceAll('Y ', 'y=');
    this.refreshReadout();
    try {
      await navigator.clipboard.writeText(text);
      this.status.textContent = 'As seis posições foram copiadas. Envie o texto nesta conversa.';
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
