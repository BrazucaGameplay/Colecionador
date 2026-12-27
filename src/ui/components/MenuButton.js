/** Image-backed button; its text and touch interaction remain independent. */
export default class MenuButton {
  constructor(scene, { x, y, width = 220, height = 55, label = '', onClick = () => {}, depth = 4020, texture = 'ui-button-400', shape = 'image' } = {}) {
    this.scene = scene;
    this.width = width;
    this.height = height;
    this.background = shape === 'circle'
      ? scene.add.circle(x, y, Math.min(width, height) / 2, 0x650b08, 0.98)
          .setStrokeStyle(Math.max(2, Math.min(width, height) * 0.075), 0xffc65b)
      : shape === 'pill'
        ? scene.add.rectangle(x, y, width, height, 0x091726, 0.96)
            .setStrokeStyle(1, 0xc5a36c, 0.96)
        : scene.add.image(x, y, texture).setDisplaySize(width, height);
    this.background.setScrollFactor(0).setDepth(depth).setInteractive();
    this.decoration = null;
    if (shape === 'pill') {
      this.decoration = scene.add.graphics().setScrollFactor(0).setDepth(depth + 1);
      this.drawPillDecoration(x, y);
    }
    this.label = scene.add.text(x, y, label, {
      fontFamily: shape === 'pill' ? 'Georgia, serif' : '"Palatino Linotype", "Book Antiqua", Georgia, serif',
      fontSize: Math.max(11, Math.min(14, height * 0.38)) + 'px',
      fontStyle: 'bold',
      color: shape === 'pill' ? '#f7e4bd' : '#fff2d2',
      stroke: '#1b0d08',
      strokeThickness: 2,
      shadow: { offsetX: 1, offsetY: 1, color: '#080d16', blur: 3, fill: true },
      letterSpacing: shape === 'pill' ? 1 : 0,
      align: 'center',
      wordWrap: { width: width * 0.78 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 2).setResolution(3);
    this.pointerHandler = (pointer, localX, localY, event) => {
      event?.stopPropagation();
      onClick();
    };
    this.background.on('pointerdown', this.pointerHandler);
  }

  drawPillDecoration(x, y) {
    if (!this.decoration) return;
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    const left = x - halfW;
    const right = x + halfW;
    const top = y - halfH;
    const bottom = y + halfH;
    const g = this.decoration;
    g.clear();
    g.lineStyle(1, 0xead19b, 0.82);
    g.strokeRoundedRect(left + 2, top + 2, this.width - 4, this.height - 4, 2);
    g.lineStyle(1, 0x617c91, 0.7);
    g.strokeRoundedRect(left + 5, top + 5, this.width - 10, this.height - 10, 1);
    g.lineStyle(1.25, 0xe3bd78, 0.92);
    g.lineBetween(left + 4, top + 7, left + 10, top + 7);
    g.lineBetween(left + 4, top + 7, left + 4, top + 13);
    g.lineBetween(right - 4, top + 7, right - 10, top + 7);
    g.lineBetween(right - 4, top + 7, right - 4, top + 13);
    g.lineBetween(left + 4, bottom - 7, left + 10, bottom - 7);
    g.lineBetween(left + 4, bottom - 7, left + 4, bottom - 13);
    g.lineBetween(right - 4, bottom - 7, right - 10, bottom - 7);
    g.lineBetween(right - 4, bottom - 7, right - 4, bottom - 13);
    g.lineStyle(1, 0xf5dca7, 0.36);
    g.lineBetween(left + 12, top + 3, right - 12, top + 3);
  }

  setPosition(x, y) {
    this.background?.setPosition(x, y);
    this.decoration && this.drawPillDecoration(x, y);
    this.label?.setPosition(x, y);
  }

  setText(value) {
    this.label?.setText(value);
  }

  setAlpha(value) {
    this.background?.setAlpha(value);
    this.label?.setAlpha(value);
  }

  containsScreenPoint(x, y) {
    return Boolean(this.background) && Math.abs(x - this.background.x) <= this.width / 2 &&
      Math.abs(y - this.background.y) <= this.height / 2;
  }

  destroy() {
    this.background?.off('pointerdown', this.pointerHandler);
    this.background?.destroy();
    this.decoration?.destroy();
    this.label?.destroy();
    this.background = null;
    this.label = null;
    this.scene = null;
  }
}
