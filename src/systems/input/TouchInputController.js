const DEFAULT_TAP_THRESHOLD = 12;

/**
 * Owns native screen Pointer Events. A tap requests world navigation, a drag
 * pans the camera and two fingers pinch-zoom. Events are captured on #game
 * before HTML panel handlers can stop propagation to the Phaser canvas.
 */
export default class TouchInputController {
  constructor(scene, {
    camera, onTap, onPan, isUiPointer = () => false,
    tapThreshold = DEFAULT_TAP_THRESHOLD, getMinZoom = () => 0.18,
    maxZoom = 2.25, clampCamera = () => {}, gestureOverride = null,
    inputElement = scene?.sys?.game?.canvas?.parentElement || scene?.game?.canvas?.parentElement || scene?.inputElement
  } = {}) {
    if (!scene || !inputElement?.addEventListener || !inputElement?.removeEventListener) {
      throw new TypeError('TouchInputController precisa do contêiner DOM do jogo.');
    }
    this.scene = scene; this.camera = camera; this.onTap = onTap; this.onPan = onPan;
    this.isUiPointer = isUiPointer; this.tapThreshold = tapThreshold;
    this.getMinZoom = getMinZoom; this.maxZoom = maxZoom; this.clampCamera = clampCamera;
    this.inputElement = inputElement; this.pointers = new Map(); this.gesture = null;
    this.gestureOverride = gestureOverride; this.overriddenPointers = new Set();
    this.inputElement.addEventListener('pointerdown', this.handlePointerDown, true);
    this.inputElement.addEventListener('pointermove', this.handlePointerMove, true);
    this.inputElement.addEventListener('pointerup', this.handlePointerUp, true);
    this.inputElement.addEventListener('pointercancel', this.handlePointerCancel, true);
  }

  getScreenPoint(event) {
    const canvas = this.scene.sys?.game?.canvas || this.scene.game?.canvas;
    const rect = canvas?.getBoundingClientRect?.();
    if (!rect?.width || !rect?.height) return null;
    const width = this.scene.scale?.width || rect.width;
    const height = this.scene.scale?.height || rect.height;
    return { id: event.pointerId, x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height };
  }

  handlePointerDown = event => {
    // Eventos originados na camada HTML pertencem à própria interface. Ignorá-los
    // antes de registrar/capturar o ponteiro preserva o click nativo dos botões.
    if (event.target?.closest?.('[data-html-game-ui]')) return;
    const p = this.getScreenPoint(event);
    if (!p || this.isUiPointer?.(p.x, p.y, event.target)) return;
    if (this.gestureOverride?.enabled && this.gestureOverride.handlePointerDown?.(p)) {
      this.overriddenPointers.add(p.id);
      event.stopPropagation?.();
      try { this.inputElement.setPointerCapture?.(p.id); } catch { /* pointer already cancelled */ }
      return;
    }
    // No editor, tocar fora do objeto selecionado continua permitindo pan/zoom,
    // mas nunca transforma um toque no mapa em comando de movimento do jogador.
    this.onPointerDown(p);
    if (this.pointers.has(p.id)) {
      event.stopPropagation?.();
      try { this.inputElement.setPointerCapture?.(p.id); } catch { /* pointer already cancelled */ }
    }
  };
  handlePointerMove = event => {
    const p = this.getScreenPoint(event);
    if (!p) return;
    if (this.overriddenPointers.has(p.id)) {
      event.stopPropagation?.();
      this.gestureOverride?.handlePointerMove?.(p);
      return;
    }
    if (!this.pointers.has(p.id)) return;
    event.stopPropagation?.();
    this.onPointerMove(p);
  };
  handlePointerUp = event => {
    const p = this.getScreenPoint(event);
    if (!p) return;
    if (this.overriddenPointers.has(p.id)) {
      event.stopPropagation?.();
      this.gestureOverride?.handlePointerUp?.(p);
      this.overriddenPointers.delete(p.id);
      try { if (this.inputElement.hasPointerCapture?.(p.id)) this.inputElement.releasePointerCapture(p.id); } catch { /* capture already released */ }
      return;
    }
    if (!this.pointers.has(p.id)) return;
    event.stopPropagation?.();
    this.onPointerUp(p);
    try { if (this.inputElement.hasPointerCapture?.(p.id)) this.inputElement.releasePointerCapture(p.id); } catch { /* capture already released */ }
  };
  handlePointerCancel = event => {
    if (this.overriddenPointers.has(event.pointerId)) {
      event.stopPropagation?.();
      this.gestureOverride?.handlePointerCancel?.();
      this.overriddenPointers.delete(event.pointerId);
      return;
    }
    if (!this.pointers.has(event.pointerId)) return;
    event.stopPropagation?.();
    this.cancelActiveGesture();
  };

  getPinchMetrics() {
    const points = [...this.pointers.values()];
    if (points.length < 2) return null;
    return {
      distance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
      midpointX: (points[0].x + points[1].x) / 2,
      midpointY: (points[0].y + points[1].y) / 2
    };
  }
  beginPinch() {
    const m = this.getPinchMetrics();
    if (!m) return;
    this.camera.stopFollow(); this.onPan?.();
    this.gesture = { type: 'pinch', startDistance: m.distance, startZoom: this.camera.zoom };
  }
  onPointerDown(p) {
    if (this.isUiPointer?.(p.x, p.y)) return;
    this.pointers.set(p.id, { x:p.x, y:p.y, startX:p.x, startY:p.y, moved:false, lastX:p.x, lastY:p.y });
    if (this.pointers.size === 1) this.gesture = { type:'pending', pointerId:p.id, lastX:p.x, lastY:p.y };
    else if (this.pointers.size === 2) this.beginPinch();
  }
  onPointerMove(p) {
    const point = this.pointers.get(p.id);
    if (!point) return;
    point.x = p.x; point.y = p.y;
    if (this.pointers.size >= 2) {
      const m = this.getPinchMetrics();
      if (this.gesture?.type !== 'pinch' || !m || this.gesture.startDistance <= 0) return;
      const min = Math.min(this.maxZoom, Math.max(0.01, this.getMinZoom()));
      const zoom = Math.min(this.maxZoom, Math.max(min, this.gesture.startZoom * m.distance / this.gesture.startDistance));
      const before = this.camera.getWorldPoint(m.midpointX, m.midpointY);
      this.camera.setZoom(zoom);
      const after = this.camera.getWorldPoint(m.midpointX, m.midpointY);
      this.camera.scrollX += before.x - after.x; this.camera.scrollY += before.y - after.y;
      this.clampCamera(); point.lastX = p.x; point.lastY = p.y; return;
    }
    if (this.pointers.size !== 1) return;
    if (Math.hypot(p.x - point.startX, p.y - point.startY) > this.tapThreshold) point.moved = true;
    if (!point.moved) { point.lastX = p.x; point.lastY = p.y; return; }
    if (this.gesture?.type !== 'pan') {
      this.camera.stopFollow(); this.gesture = { type:'pan', pointerId:p.id }; this.onPan?.();
    }
    const zoom = Math.max(0.01, this.camera.zoom);
    this.camera.scrollX -= (p.x - point.lastX) / zoom; this.camera.scrollY -= (p.y - point.lastY) / zoom;
    point.lastX = p.x; point.lastY = p.y; this.clampCamera();
  }
  setInputBlocked(blocked) { if (blocked) this.cancelActiveGesture(); return Boolean(blocked); }
  cancelActiveGesture() {
    const had = this.pointers.size > 0 || this.gesture !== null || this.overriddenPointers.size > 0;
    if (this.overriddenPointers.size) this.gestureOverride?.handlePointerCancel?.();
    this.overriddenPointers.clear();
    for (const id of this.pointers.keys()) {
      try { if (this.inputElement?.hasPointerCapture?.(id)) this.inputElement.releasePointerCapture(id); } catch { /* capture already released */ }
    }
    this.pointers.clear(); this.gesture = null; return had;
  }
  onPointerUp(p) {
    const point = this.pointers.get(p.id);
    if (!point) return;
    const tap = !this.gestureOverride?.enabled && this.pointers.size === 1 && !point.moved && this.gesture?.type === 'pending';
    if (tap) this.onTap?.(p.x, p.y);
    this.pointers.delete(p.id);
    if (this.pointers.size === 0) this.gesture = null;
    else if (this.pointers.size === 1) {
      const [id, remaining] = [...this.pointers.entries()][0];
      this.gesture = { type:'pending-pan', pointerId:id, lastX:remaining.x, lastY:remaining.y };
      remaining.startX = remaining.x; remaining.startY = remaining.y;
      remaining.lastX = remaining.x; remaining.lastY = remaining.y; remaining.moved = false;
    }
  }
  destroy() {
    if (!this.scene) return;
    this.cancelActiveGesture();
    this.inputElement.removeEventListener('pointerdown', this.handlePointerDown, true);
    this.inputElement.removeEventListener('pointermove', this.handlePointerMove, true);
    this.inputElement.removeEventListener('pointerup', this.handlePointerUp, true);
    this.inputElement.removeEventListener('pointercancel', this.handlePointerCancel, true);
    this.scene = null; this.camera = null; this.inputElement = null;
    this.onTap = null; this.onPan = null; this.isUiPointer = null; this.getMinZoom = null; this.clampCamera = null;
    this.gestureOverride = null; this.overriddenPointers.clear();
  }
}
