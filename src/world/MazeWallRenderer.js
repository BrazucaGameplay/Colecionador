/**
 * Protótipo procedural de paredes 2.5D para a Ilha Glacial.
 * A planta e as colisões usam coordenadas ortogonais exatas; a elevação é
 * apenas visual, desenhada em faces separadas a partir da mesma geometria.
 */
export default class MazeWallRenderer {
  constructor(scene, { segments, thickness = 42, height = 58, depthManager } = {}) {
    if (!scene?.add?.graphics || !scene?.navigation?.addRectangleObstacle) {
      throw new TypeError('MazeWallRenderer precisa de uma cena com navegação.');
    }
    if (!Array.isArray(segments) || !segments.length) {
      throw new TypeError('O protótipo precisa de pelo menos um segmento.');
    }
    if (!(thickness > 0) || !(height > 0)) {
      throw new TypeError('Dimensões de parede inválidas.');
    }

    this.scene = scene;
    this.graphics = [];
    const half = thickness / 2;

    for (const segment of segments) {
      const graphics = scene.add.graphics();
      const anchor = this.drawSegment(graphics, segment, half, height);
      depthManager?.apply(graphics, anchor, 'structure');
      if (!depthManager) graphics.setDepth(anchor * 100 + 10);
      this.graphics.push(graphics);

      if (segment.orientation === 'horizontal') {
        const length = Math.abs(segment.x2 - segment.x1);
        scene.navigation.addRectangleObstacle(
          (segment.x1 + segment.x2) / 2,
          segment.y,
          length / 2 + half,
          half
        );
      } else if (segment.orientation === 'vertical') {
        const length = Math.abs(segment.y2 - segment.y1);
        scene.navigation.addRectangleObstacle(
          segment.x,
          (segment.y1 + segment.y2) / 2,
          half,
          length / 2 + half
        );
      } else {
        graphics.destroy();
        throw new Error('Orientação de parede não suportada: ' + segment.orientation);
      }
    }
  }

  drawSegment(graphics, segment, half, height) {
    const dark = 0x26384d;
    const mid = 0x405b73;
    const ice = 0x9fe7ff;
    const highlight = 0xe4f8ff;
    const seam = 0x172a40;
    let cap;
    let face;
    let anchorY;
    let seamLines = [];

    if (segment.orientation === 'horizontal') {
      const left = Math.min(segment.x1, segment.x2) - half;
      const right = Math.max(segment.x1, segment.x2) + half;
      const y = segment.y;
      cap = [
        { x: left, y: y - half }, { x: right, y: y - half },
        { x: right, y: y + half }, { x: left, y: y + half }
      ];
      face = [
        { x: left, y: y + half }, { x: right, y: y + half },
        { x: right, y: y + half + height }, { x: left, y: y + half + height }
      ];
      anchorY = y + half + height;
      for (let x = left + 64; x < right - 12; x += 64) {
        seamLines.push([x, y + half + 8, x, y + half + height - 5]);
      }
    } else {
      const top = Math.min(segment.y1, segment.y2) - half;
      const bottom = Math.max(segment.y1, segment.y2) + half;
      const x = segment.x;
      cap = [
        { x: x - half, y: top }, { x: x + half, y: top },
        { x: x + half, y: bottom }, { x: x - half, y: bottom }
      ];
      face = [
        { x: x + half, y: top }, { x: x + half + height, y: top },
        { x: x + half + height, y: bottom }, { x: x + half, y: bottom }
      ];
      anchorY = bottom + height;
      for (let y = top + 64; y < bottom - 12; y += 64) {
        seamLines.push([x + half + 8, y, x + half + height - 5, y]);
      }
    }

    graphics.fillStyle(dark, 1);
    graphics.fillPoints(face, true);
    graphics.lineStyle(3, seam, 0.9);
    graphics.strokePoints(face, true);

    graphics.fillStyle(mid, 1);
    graphics.fillPoints(cap, true);
    graphics.lineStyle(3, ice, 1);
    graphics.strokePoints(cap, true);

    graphics.lineStyle(2, highlight, 0.85);
    if (segment.orientation === 'horizontal') {
      graphics.lineBetween(
        Math.min(segment.x1, segment.x2) - half + 5,
        segment.y - half + 4,
        Math.max(segment.x1, segment.x2) + half - 5,
        segment.y - half + 4
      );
    } else {
      graphics.lineBetween(
        segment.x - half + 4,
        Math.min(segment.y1, segment.y2) - half + 5,
        segment.x - half + 4,
        Math.max(segment.y1, segment.y2) + half - 5
      );
    }

    graphics.lineStyle(2, seam, 0.8);
    for (const [x1, y1, x2, y2] of seamLines) graphics.lineBetween(x1, y1, x2, y2);
    return anchorY;
  }

  destroy() {
    for (const graphics of this.graphics) graphics.destroy();
    this.graphics.length = 0;
    this.scene = null;
  }
}
