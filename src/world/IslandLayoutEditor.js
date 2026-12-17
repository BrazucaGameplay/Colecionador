const STORAGE_KEY_PREFIX = 'colecionador-layout-editor-';

/**
 * Editor temporário da Ilha Glacial. O rascunho fica somente neste aparelho;
 * as coordenadas definitivas continuam sendo controladas pelo catálogo.
 */
export default class IslandLayoutEditor {
  constructor(scene) {
    const islandId = scene?.activeIslandId || scene?.islandConfig?.id;
    if (!scene?.add || islandId !== 'island-04' || !scene.cameraController) {
      throw new TypeError('O editor de posição exige a Ilha Glacial e a câmera inicializada.');
    }
    this.scene = scene;
    this.islandId = islandId;
    this.storageKey = STORAGE_KEY_PREFIX + islandId + '-v1';
    this.enabled = true;
    this.dragPointerId = null;
    this.dragOffset = { x: 0, y: 0 };
    this.worldWidth = scene.islandConfig.world.width;
    this.worldHeight = scene.islandConfig.world.height;
    this.targets = new Map();
    this.originalPositions = new Map();

    for (const definition of scene.islandConfig.structureLayout || []) {
      const object = scene.worldObjects?.find(item => item.getData?.('worldObjectId') === definition.id);
      if (!object) throw new Error('Estrutura não encontrada para edição: ' + definition.id);
      this.targets.set(definition.id, { object, definition, type: 'structure' });
    }

    const portalId = scene.islandConfig.interactions?.islandHub?.id;
    if (portalId && scene.islandPortal) {
      this.targets.set(portalId, {
        object: scene.islandPortal,
        definition: scene.islandConfig.interactions.islandHub,
        type: 'portal'
      });
    }
    if (!this.targets.size) throw new Error('Nenhuma estrutura disponível para edição.');

    for (const [id, target] of this.targets) {
      this.originalPositions.set(id, { x: target.object.x, y: target.object.y });
    }
    this.selectedId = this.targets.keys().next().value;
    this.applyLocalDraft();
    this.createToolbar();
    this.refreshReadout();
  }

  get selected() {
    return this.targets.get(this.selectedId)?.object || null;
  }

  applyPosition(id, x, y) {
    const target = this.targets.get(id);
    if (!target) return;
    const nextX = Math.max(0, Math.min(this.worldWidth, Math.round(x)));
    const nextY = Math.max(0, Math.min(this.worldHeight, Math.round(y)));
    target.object.setPosition(nextX, nextY);
    if (target.type === 'portal') {
      target.object.setDepth(nextY * 100 + 10);
    } else {
      this.scene.depthManager?.apply(target.object, nextY, 'structure');
    }
  }

  applyLocalDraft() {
    try {
      const draft = JSON.parse(window.localStorage.getItem(this.storageKey) || '{}');
      for (const [id, position] of Object.entries(draft)) {
        if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
          this.applyPosition(id, position.x, position.y);
        }
      }
    } catch {
      // Rascunho inválido é ignorado; o layout publicado continua sendo a base.
    }
  }

  createToolbar() {
    const parent = document.getElementById('game');
    if (!parent) throw new Error('Container #game não encontrado para o editor.');
    this.root = document.createElement('section');
    this.root.setAttribute('aria-label', 'Editor de posicionamento da ilha');
    Object.assign(this.root.style, {
      position: 'absolute', zIndex: '15000', top: 'max(10px, env(safe-area-inset-top))',
      left: '10px', right: '10px', display: 'grid', gap: '7px', padding: '9px',
      border: '1px solid rgba(245, 195, 105, .9)', borderRadius: '10px',
      background: 'rgba(10, 15, 27, .95)', color: '#fff',
      font: '600 13px/1.35 system-ui, sans-serif', pointerEvents: 'auto',
      boxShadow: '0 3px 16px rgba(0,0,0,.55)'
    });

    const heading = document.createElement('div');
    heading.textContent = 'EDITOR DA ILHA GLACIAL — selecione e arraste uma estrutura';
    heading.style.color = '#f6d28b';
    this.root.append(heading);

    this.selector = document.createElement('select');
    this.selector.setAttribute('aria-label', 'Estrutura selecionada');
    Object.assign(this.selector.style, {
      width: '100%', minHeight: '44px', padding: '7px',
      border: '1px solid #b88b4b', borderRadius: '6px',
      background: '#202938', color: '#fff', font: '600 13px system-ui, sans-serif'
    });
    for (const [id, target] of this.targets) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = id === target.definition.id && target.type === 'portal'
        ? 'Portal de pedra — ' + id
        : id;
      this.selector.append(option);
    }
    this.selector.value = this.selectedId;
    this.selector.addEventListener('pointerdown', event => event.stopPropagation());
    this.selector.addEventListener('change', () => {
      this.selectedId = this.selector.value;
      this.refreshReadout();
    });
    this.root.append(this.selector);

    const actions = document.createElement('div');
    Object.assign(actions.style, { display: 'flex', gap: '6px', flexWrap: 'wrap' });
    actions.append(
      this.createButton('Copiar todas as coordenadas', () => this.copyPositions()),
      this.createButton('Descartar rascunho', () => this.discardDraft()),
      this.createButton('Fechar editor', () => this.close())
    );
    this.root.append(actions);

    this.readout = document.createElement('textarea');
    this.readout.readOnly = true;
    this.readout.setAttribute('aria-label', 'Coordenadas de todas as estruturas e do portal');
    Object.assign(this.readout.style, {
      width: '100%', minHeight: '116px', maxHeight: '24vh', resize: 'vertical',
      padding: '7px', border: '1px solid rgba(255,255,255,.25)',
      borderRadius: '6px', background: '#111827', color: '#e5e7eb',
      font: '11px/1.4 ui-monospace, monospace'
    });
    this.root.append(this.readout);

    this.status = document.createElement('div');
    this.status.textContent = 'Arraste o objeto selecionado. Em áreas vazias, arraste para mover a câmera.';
    this.status.style.color = '#d1d5db';
    this.root.append(this.status);
    parent.append(this.root);
  }

  createButton(label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    Object.assign(button.style, {
      minHeight: '44px', flex: '1 1 130px', padding: '7px 10px',
      border: '1px solid #b88b4b', borderRadius: '7px',
      background: '#30251b', color: '#fff',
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
    return this.scene.cameraController.getWorldPoint(point.x, point.y);
  }

  handlePointerDown(point) {
    if (!this.enabled || this.dragPointerId !== null || !this.selected) return false;
    const world = this.toWorldPoint(point);
    const bounds = this.selected.getBounds();
    const margin = 22;
    const inside = world.x >= bounds.left - margin && world.x <= bounds.right + margin &&
      world.y >= bounds.top - margin && world.y <= bounds.bottom + margin;
    if (!inside) return false;
    this.dragPointerId = point.id;
    this.dragOffset.x = this.selected.x - world.x;
    this.dragOffset.y = this.selected.y - world.y;
    this.status.textContent = 'Arrastando ' + this.selectedId + '…';
    return true;
  }

  handlePointerMove(point) {
    if (!this.enabled || point.id !== this.dragPointerId) return;
    const world = this.toWorldPoint(point);
    this.applyPosition(this.selectedId, world.x + this.dragOffset.x, world.y + this.dragOffset.y);
    this.refreshReadout();
  }

  handlePointerUp(point) {
    if (point.id !== this.dragPointerId) return;
    this.dragPointerId = null;
    this.saveLocalDraft();
    this.status.textContent = 'Rascunho salvo neste aparelho. Copie as coordenadas quando terminar.';
    this.refreshReadout();
  }

  handlePointerCancel() {
    this.dragPointerId = null;
  }

  getPositions() {
    return [...this.targets.entries()].map(([id, target]) => ({
      id,
      x: Math.round(target.object.x),
      y: Math.round(target.object.y)
    }));
  }

  saveLocalDraft() {
    try {
      const draft = Object.fromEntries(this.getPositions().map(({ id, x, y }) => [id, { x, y }]));
      window.localStorage.setItem(this.storageKey, JSON.stringify(draft));
    } catch {
      if (this.status) this.status.textContent = 'Falha ao salvar localmente; copie as coordenadas antes de fechar.';
    }
  }

  refreshReadout() {
    if (!this.readout) return;
    this.readout.value = JSON.stringify(this.getPositions(), null, 2);
  }

  async copyPositions() {
    const text = JSON.stringify(this.getPositions(), null, 2);
    this.refreshReadout();
    try {
      await navigator.clipboard.writeText(text);
      this.status.textContent = 'Todas as coordenadas foram copiadas. Envie o bloco na conversa.';
    } catch {
      this.readout.focus();
      this.readout.select();
      this.status.textContent = 'Selecione e copie o bloco de coordenadas exibido acima.';
    }
  }

  discardDraft() {
    for (const [id, position] of this.originalPositions) {
      this.applyPosition(id, position.x, position.y);
    }
    try {
      window.localStorage.removeItem(this.storageKey);
      this.status.textContent = 'Rascunho descartado. Posições originais restauradas.';
    } catch {
      this.status.textContent = 'Posições originais restauradas, mas não foi possível limpar o rascunho local.';
    }
    this.refreshReadout();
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
    this.originalPositions.clear();
  }
}
