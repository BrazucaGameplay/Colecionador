const STORAGE_KEY_PREFIX = 'colecionador-layout-editor-';
const HEIGHT_STEP = 10;
const MIN_HEIGHT = 80;
const MAX_HEIGHT = 1600;

const TARGET_LABELS = Object.freeze({
  'island-07-chest': 'Baú',
  'island-07-cage-1': 'Jaula 1',
  'island-07-cage-2': 'Jaula 2',
  'island-07-cage-3': 'Jaula 3',
  'island-07-bestiary': 'Bestiário',
  'island-07-shop': 'Loja',
  'island-07-house': 'Casa'
});

/**
 * Editor temporário da Ilha-Base. Posição e altura visual ficam em rascunho
 * local; o layout definitivo continua sendo controlado pelo catálogo da ilha.
 */
export default class IslandLayoutEditor {
  constructor(scene) {
    const islandId = scene?.activeIslandId || scene?.islandConfig?.id;
    if (!scene?.add || islandId !== 'island-07' || !scene.cameraController) {
      throw new TypeError('O editor de posição exige a Ilha-Base e a câmera inicializada.');
    }
    this.scene = scene;
    this.islandId = islandId;
    this.storageKey = STORAGE_KEY_PREFIX + islandId + '-v3';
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
      this.originalPositions.set(id, {
        x: target.object.x,
        y: target.object.y,
        targetHeight: target.object.displayHeight || target.definition.targetHeight,
        scaleX: target.object.scaleX,
        scaleY: target.object.scaleY
      });
    }
    this.selectedId = this.targets.keys().next().value;
    this.applyLocalDraft();
    this.createToolbar();
    this.anchorMarker = scene.add.graphics().setDepth(20000);
    this.anchorLabel = scene.add.text(0, 0, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '14px', fontStyle: 'bold',
      color: '#ffffff', backgroundColor: '#111827', padding: { x: 6, y: 4 },
      stroke: '#111827', strokeThickness: 3
    }).setDepth(20001).setScrollFactor(1);
    this.refreshReadout();
    this.refreshSelectedHeight();
  }

  get selected() {
    return this.targets.get(this.selectedId)?.object || null;
  }

  getSelectedHeight() {
    const original = this.originalPositions.get(this.selectedId);
    if (!original || !Number.isFinite(original.scaleY) || original.scaleY === 0) return 0;
    return Math.round(original.targetHeight * this.selected.scaleY / original.scaleY);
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

  applyHeight(id, height) {
    const target = this.targets.get(id);
    const original = this.originalPositions.get(id);
    if (!target || !original || !(original.targetHeight > 0) || !Number.isFinite(height)) return;
    const nextHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, Math.round(height)));
    const ratio = nextHeight / original.targetHeight;
    target.object.setScale(original.scaleX * ratio, original.scaleY * ratio);
  }

  applyLocalDraft() {
    try {
      const draft = JSON.parse(window.localStorage.getItem(this.storageKey) || '{}');
      for (const [id, position] of Object.entries(draft)) {
        if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
          this.applyPosition(id, position.x, position.y);
        }
        if (Number.isFinite(position?.targetHeight)) {
          this.applyHeight(id, position.targetHeight);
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
    this.root.setAttribute('aria-label', 'Editor de assets da Ilha-Base');
    this.root.dataset.htmlGameUi = 'true';
    Object.assign(this.root.style, {
      position: 'absolute', zIndex: '15000', top: 'max(8px, env(safe-area-inset-top))',
      left: '8px', right: '8px', maxHeight: 'min(44dvh, 340px)', overflowY: 'auto',
      boxSizing: 'border-box', display: 'none', gap: '6px', padding: '8px', touchAction: 'pan-y',
      border: '1px solid rgba(245, 195, 105, .9)', borderRadius: '10px',
      background: 'rgba(10, 15, 27, .95)', color: '#fff',
      font: '600 13px/1.35 system-ui, sans-serif', pointerEvents: 'auto',
      boxShadow: '0 3px 16px rgba(0,0,0,.55)'
    });

    const heading = document.createElement('div');
    heading.textContent = 'EDITOR DA ILHA-BASE — posição e tamanho dos assets';
    heading.style.color = '#f6d28b';
    this.root.append(heading);

    this.selector = document.createElement('select');
    this.selector.setAttribute('aria-label', 'Asset selecionado');
    Object.assign(this.selector.style, {
      width: '100%', minHeight: '44px', padding: '7px',
      border: '1px solid #b88b4b', borderRadius: '6px',
      background: '#202938', color: '#fff', font: '600 13px system-ui, sans-serif'
    });
    for (const [id] of this.targets) {
      const option = document.createElement('option');
      option.value = id;
      option.textContent = TARGET_LABELS[id] || id;
      this.selector.append(option);
    }
    this.selector.value = this.selectedId;
    this.selector.addEventListener('pointerdown', event => event.stopPropagation());
    this.selector.addEventListener('change', () => {
      this.selectedId = this.selector.value;
      this.refreshReadout();
      this.refreshSelectedHeight();
    });
    this.root.append(this.selector);

    const sizeControls = document.createElement('div');
    Object.assign(sizeControls.style, { display: 'flex', gap: '6px', flexWrap: 'wrap' });
    sizeControls.append(
      this.createButton('−10', () => this.adjustSelectedHeight(-HEIGHT_STEP)),
      this.createButton('+10', () => this.adjustSelectedHeight(HEIGHT_STEP)),
      this.createButton('Restaurar tamanho', () => this.restoreSelectedHeight())
    );
    this.root.append(sizeControls);

    this.sizeReadout = document.createElement('div');
    this.sizeReadout.setAttribute('aria-live', 'polite');
    this.sizeReadout.style.color = '#e5e7eb';
    this.root.append(this.sizeReadout);

    this.positionReadout = document.createElement('div');
    this.positionReadout.setAttribute('aria-live', 'polite');
    this.positionReadout.style.color = '#f6d28b';
    this.root.append(this.positionReadout);

    const coordinateControls = document.createElement('div');
    Object.assign(coordinateControls.style, {
      display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '6px', alignItems: 'end'
    });
    const createCoordinateField = (label, key) => {
      const wrapper = document.createElement('label');
      Object.assign(wrapper.style, { display: 'grid', gap: '3px', color: '#e5e7eb' });
      const caption = document.createElement('span');
      caption.textContent = label;
      const input = document.createElement('input');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.step = '1';
      input.min = '0';
      input.max = String(key === 'x' ? this.worldWidth : this.worldHeight);
      input.setAttribute('aria-label', label + ' da âncora');
      Object.assign(input.style, {
        width: '100%', minWidth: '0', minHeight: '44px', boxSizing: 'border-box',
        padding: '7px', border: '1px solid #b88b4b', borderRadius: '6px',
        background: '#202938', color: '#fff', font: '600 14px ui-monospace, monospace'
      });
      input.addEventListener('pointerdown', event => event.stopPropagation());
      input.addEventListener('change', () => this.applyCoordinateInputs());
      wrapper.append(caption, input);
      return { wrapper, input };
    };
    const xField = createCoordinateField('X', 'x');
    const yField = createCoordinateField('Y', 'y');
    this.xInput = xField.input;
    this.yInput = yField.input;
    coordinateControls.append(xField.wrapper, yField.wrapper,
      this.createButton('Aplicar X/Y', () => this.applyCoordinateInputs()));
    this.root.append(coordinateControls);

    const actions = document.createElement('div');
    Object.assign(actions.style, { display: 'flex', gap: '6px', flexWrap: 'wrap' });
    actions.append(
      this.createButton('Copiar ajustes', () => this.copyPositions()),
      this.createButton('Descartar rascunho', () => this.discardDraft())
    );
    this.root.append(actions);

    this.toggleButton = document.createElement('button');
    this.toggleButton.type = 'button';
    this.toggleButton.textContent = 'Abrir editor';
    this.toggleButton.setAttribute('aria-label', 'Abrir controles do editor');
    this.toggleButton.dataset.htmlGameUi = 'true';
    Object.assign(this.toggleButton.style, {
      position: 'absolute', zIndex: '15001', bottom: 'max(8px, env(safe-area-inset-bottom))',
      right: '8px', minHeight: '44px', padding: '8px 13px', border: '1px solid #b88b4b',
      borderRadius: '9px', background: 'rgba(30, 23, 18, .96)', color: '#fff',
      font: '700 13px system-ui, sans-serif', display: 'block', pointerEvents: 'auto'
    });
    this.toggleButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.toggleButton.addEventListener('click', event => {
      event.preventDefault(); event.stopPropagation(); this.toggleToolbar();
    });
    parent.append(this.toggleButton);

    this.readout = document.createElement('textarea');
    this.readout.readOnly = true;
    this.readout.setAttribute('aria-label', 'Posição e altura visual de todos os assets');
    Object.assign(this.readout.style, {
      width: '100%', minHeight: '54px', maxHeight: '12vh', resize: 'vertical',
      padding: '7px', border: '1px solid rgba(255,255,255,.25)',
      borderRadius: '6px', background: '#111827', color: '#e5e7eb',
      font: '11px/1.4 ui-monospace, monospace'
    });
    this.root.append(this.readout);

    this.status = document.createElement('div');
    this.status.textContent = 'Arraste o asset selecionado ou informe X/Y para posicionamento preciso.';
    this.status.style.color = '#d1d5db';
    this.root.append(this.status);
    parent.append(this.root);
  }

  hideToolbar() {
    if (!this.enabled || !this.root) return;
    this.root.style.display = 'none';
    if (this.toggleButton) {
      this.toggleButton.style.display = 'block';
      this.toggleButton.textContent = 'Abrir editor';
      this.toggleButton.setAttribute('aria-label', 'Abrir controles do editor');
    }
  }

  showToolbar() {
    if (!this.enabled || !this.root) return;
    this.root.style.display = 'grid';
    if (this.toggleButton) {
      this.toggleButton.style.display = 'block';
      this.toggleButton.textContent = 'Ocultar editor';
      this.toggleButton.setAttribute('aria-label', 'Ocultar controles do editor');
    }
  }

  toggleToolbar() {
    if (this.root?.style.display === 'none') this.showToolbar();
    else this.hideToolbar();
  }

  createButton(label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    Object.assign(button.style, {
      minHeight: '44px', flex: '1 1 110px', padding: '7px 10px',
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

  applyCoordinateInputs() {
    if (!this.selected) return;
    const x = Number(this.xInput?.value);
    const y = Number(this.yInput?.value);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      this.status.textContent = 'Informe valores numéricos válidos para X e Y.';
      return;
    }
    this.applyPosition(this.selectedId, x, y);
    this.saveLocalDraft();
    this.refreshReadout();
    this.status.textContent = 'Coordenadas aplicadas ao preview e salvas neste aparelho.';
  }

  adjustSelectedHeight(delta) {
    if (!this.selected) return;
    const nextHeight = this.getSelectedHeight() + delta;
    this.applyHeight(this.selectedId, nextHeight);
    this.saveLocalDraft();
    this.refreshReadout();
    this.refreshSelectedHeight();
    this.status.textContent = 'Altura visual ajustada. Rascunho salvo neste aparelho.';
  }

  restoreSelectedHeight() {
    const original = this.originalPositions.get(this.selectedId);
    if (!original) return;
    this.applyHeight(this.selectedId, original.targetHeight);
    this.saveLocalDraft();
    this.refreshReadout();
    this.refreshSelectedHeight();
    this.status.textContent = 'Altura original restaurada para ' + (TARGET_LABELS[this.selectedId] || this.selectedId) + '.';
  }

  refreshSelectedHeight() {
    if (this.sizeReadout) {
      this.sizeReadout.textContent = 'Altura visual: ' + this.getSelectedHeight() + ' unidades';
    }
  }

  isUiPointer(x, y) {
    if (!this.enabled || !this.root) return false;
    const rect = this.root.getBoundingClientRect();
    const game = this.scene.scale;
    const canvas = this.scene.sys?.game?.canvas || this.scene.game?.canvas;
    const viewport = canvas?.getBoundingClientRect?.();
    if (!viewport?.width || !viewport?.height) return false;
    const cssX = viewport.left + x * viewport.width / game.width;
    const cssY = viewport.top + y * viewport.height / game.height;
    return cssX >= rect.left && cssX <= rect.right && cssY >= rect.top && cssY <= rect.bottom;
  }

  toWorldPoint(point) {
    return this.scene.cameraController.getWorldPoint(point.x, point.y);
  }

  handlePointerDown(point) {
    if (!this.enabled || this.dragPointerId !== null || !this.selected) return false;
    const world = this.toWorldPoint(point);
    const margin = 22;
    let hitId = null;
    let hitDistance = Infinity;
    for (const [id, target] of this.targets) {
      const bounds = target.object.getBounds();
      const inside = world.x >= bounds.left - margin && world.x <= bounds.right + margin &&
        world.y >= bounds.top - margin && world.y <= bounds.bottom + margin;
      if (!inside) continue;
      const distance = Math.hypot(target.object.x - world.x, target.object.y - world.y);
      if (distance < hitDistance) { hitDistance = distance; hitId = id; }
    }
    if (!hitId) return false;
    this.selectedId = hitId;
    if (this.selector) this.selector.value = hitId;
    this.refreshReadout();
    this.refreshSelectedHeight();
    this.dragPointerId = point.id;
    this.dragOffset.x = this.selected.x - world.x;
    this.dragOffset.y = this.selected.y - world.y;
    this.status.textContent = 'Arrastando ' + (TARGET_LABELS[this.selectedId] || this.selectedId) + '…';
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
    this.status.textContent = 'Rascunho salvo neste aparelho. Copie os ajustes quando terminar.';
    this.refreshReadout();
  }

  handlePointerCancel() {
    this.dragPointerId = null;
  }

  getPositions() {
    return [...this.targets.entries()].map(([id, target]) => ({
      id,
      x: Math.round(target.object.x),
      y: Math.round(target.object.y),
      targetHeight: this.getTargetHeight(id)
    }));
  }

  getTargetHeight(id) {
    const original = this.originalPositions.get(id);
    if (!original || !Number.isFinite(original.scaleY) || original.scaleY === 0) return 0;
    return Math.round(original.targetHeight * this.targets.get(id).object.scaleY / original.scaleY);
  }

  saveLocalDraft() {
    try {
      const draft = Object.fromEntries(this.getPositions().map(({ id, x, y, targetHeight }) => [
        id, { x, y, targetHeight }
      ]));
      window.localStorage.setItem(this.storageKey, JSON.stringify(draft));
    } catch {
      if (this.status) this.status.textContent = 'Falha ao salvar localmente; copie os ajustes antes de fechar.';
    }
  }

  refreshReadout() {
    if (this.readout) this.readout.value = JSON.stringify(this.getPositions(), null, 2);
    const target = this.targets.get(this.selectedId);
    if (target && this.positionReadout) {
      this.positionReadout.textContent = 'Âncora no mundo: X ' + Math.round(target.object.x) + ' · Y ' + Math.round(target.object.y);
      if (this.xInput && document.activeElement !== this.xInput) this.xInput.value = String(Math.round(target.object.x));
      if (this.yInput && document.activeElement !== this.yInput) this.yInput.value = String(Math.round(target.object.y));
    }
    this.refreshAnchorMarker();
  }

  refreshAnchorMarker() {
    const target = this.targets.get(this.selectedId);
    if (!target || !this.anchorMarker || !this.anchorLabel) return;
    const { x, y } = target.object;
    this.anchorMarker.clear();
    this.anchorMarker.lineStyle(3, 0xffe08a, 1);
    this.anchorMarker.strokeCircle(x, y, 13);
    this.anchorMarker.lineBetween(x - 21, y, x + 21, y);
    this.anchorMarker.lineBetween(x, y - 21, x, y + 21);
    this.anchorLabel.setPosition(x + 18, y - 30);
    this.anchorLabel.setText('X ' + Math.round(x) + ' / Y ' + Math.round(y));
  }

  async copyPositions() {
    const text = JSON.stringify(this.getPositions(), null, 2);
    this.refreshReadout();
    try {
      await navigator.clipboard.writeText(text);
      this.status.textContent = 'Posições e alturas copiadas. Envie o bloco na conversa para integração no layout.';
    } catch {
      this.readout.focus();
      this.readout.select();
      this.status.textContent = 'Selecione e copie o bloco de ajustes exibido acima.';
    }
  }

  discardDraft() {
    for (const [id, position] of this.originalPositions) {
      this.applyPosition(id, position.x, position.y);
      this.applyHeight(id, position.targetHeight);
    }
    try {
      window.localStorage.removeItem(this.storageKey);
      this.status.textContent = 'Rascunho descartado. Posições e tamanhos originais restaurados.';
    } catch {
      this.status.textContent = 'Posições e tamanhos originais restaurados, mas não foi possível limpar o rascunho local.';
    }
    this.refreshReadout();
    this.refreshSelectedHeight();
  }

  close() {
    if (!this.enabled) return;
    this.enabled = false;
    this.dragPointerId = null;
    this.root?.remove();
    this.toggleButton?.remove();
    this.xInput = null;
    this.yInput = null;
    this.anchorMarker?.destroy();
    this.anchorLabel?.destroy();
    this.anchorMarker = null;
    this.anchorLabel = null;
    this.root = null;
    this.toggleButton = null;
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
