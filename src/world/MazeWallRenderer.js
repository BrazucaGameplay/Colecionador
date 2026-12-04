/**
 * Renderer procedural 2.5D do protótipo de labirinto glacial.
 * A planta é ortogonal; todas as faces compartilham espessura e extrusão,
 * enquanto as colisões permanecem alinhadas à planta do mundo.
 */
export default class MazeWallRenderer {
  constructor(scene, { segments, thickness = 56, height = 66, depthManager } = {}) {
    if (!scene?.add?.graphics || !scene?.navigation?.addRectangleObstacle) {
      throw new TypeError('MazeWallRenderer precisa de uma cena com navegação.');
    }
    if (!Array.isArray(segments) || !segments.length) {
      throw new TypeError('O protótipo precisa de segmentos de parede.');
    }
    if (!(thickness > 0) || !(height > 0)) {
      throw new TypeError('Dimensões de parede inválidas.');
    }

    this.scene = scene;
    this.graphics = [];
    const half = thickness / 2;
    const valid = segments.map(segment => {
      if (segment.orientation === 'horizontal') {
        if (![segment.x1, segment.x2, segment.y].every(Number.isFinite) || segment.x1 === segment.x2) {
          throw new TypeError('Segmento horizontal inválido.');
        }
        return { ...segment, minX: Math.min(segment.x1, segment.x2), maxX: Math.max(segment.x1, segment.x2) };
      }
      if (segment.orientation === 'vertical') {
        if (![segment.x, segment.y1, segment.y2].every(Number.isFinite) || segment.y1 === segment.y2) {
          throw new TypeError('Segmento vertical inválido.');
        }
        return { ...segment, minY: Math.min(segment.y1, segment.y2), maxY: Math.max(segment.y1, segment.y2) };
      }
      throw new Error('Orientação de parede não suportada: ' + segment.orientation);
    });

    // Faces frontais são desenhadas primeiro; os tampos cobrem as junções
    // e garantem continuidade visual nos quatro cantos.
    for (const segment of valid) {
      const graphics = scene.add.graphics();
      this.drawFrontFace(graphics, segment, half, height);
      const anchorY = segment.orientation === 'horizontal'
        ? segment.y + half + height
        : segment.maxY + half + height;
      depthManager?.apply(graphics, anchorY, 'structure');
      if (!depthManager) graphics.setDepth(anchorY * 100 + 10);
      this.graphics.push(graphics);
    }
    for (const segment of valid) {
      const graphics = scene.add.graphics();
      this.drawTop(graphics, segment, half);
      const anchorY = segment.orientation === 'horizontal'
        ? segment.y + half + height
        : segment.maxY + half + height;
      depthManager?.apply(graphics, anchorY + 1, 'structure');
      if (!depthManager) graphics.setDepth(anchorY * 100 + 11);
      this.graphics.push(graphics);
    }

    for (const segment of valid) {
      if (segment.orientation === 'horizontal') {
        scene.navigation.addRectangleObstacle(
          (segment.minX + segment.maxX) / 2,
          segment.y,
          (segment.maxX - segment.minX) / 2 + half,
          half
        );
      } else {
        scene.navigation.addRectangleObstacle(
          segment.x,
          (segment.minY + segment.maxY) / 2,
          half,
          (segment.maxY - segment.minY) / 2 + half
        );
      }
    }
  }

  drawFrontFace(graphics, segment, half, height) {
    const sideX = 18;
    const sideY = height;
    const dark = 0x14283d;
    const stone = 0x304a63;
    const stoneLight = 0x49677f;
    const seam = 0x1b3045;

    let points;
    let length;
    if (segment.orientation === 'horizontal') {
      const x1 = segment.minX - half;
      const x2 = segment.maxX + half;
      const y = segment.y + half;
      points = [
        { x: x1, y }, { x: x2, y },
        { x: x2 + sideX, y: y + sideY },
        { x: x1 + sideX, y: y + sideY }
      ];
      length = x2 - x1;
    } else {
      const x = segment.x + half;
      const y1 = segment.minY - half;
      const y2 = segment.maxY + half;
      points = [
        { x, y: y1 }, { x: x + sideX, y: y1 + sideY },
        { x: x + sideX, y: y2 + sideY }, { x, y: y2 }
      ];
      length = y2 - y1;
    }

    graphics.fillStyle(dark, 1);
    graphics.fillPoints(points, true);
    graphics.lineStyle(3, seam, 1);
    graphics.strokePoints(points, true);
    graphics.lineStyle(2, stoneLight, 0.8);
    if (segment.orientation === 'horizontal') {
      graphics.lineBetween(points[3].x + 3, points[3].y - 4, points[2].x - 3, points[2].y - 4);
    } else {
      graphics.lineBetween(points[1].x - 4, points[1].y + 3, points[2].x - 4, points[2].y - 3);
    }

    graphics.lineStyle(2, seam, 0.9);
    const count = Math.max(1, Math.floor(length / 92));
    for (let i = 1; i < count; i++) {
      const ratio = i / count;
      if (segment.orientation === 'horizontal') {
        const x = points[0].x + (points[1].x - points[0].x) * ratio;
        graphics.lineBetween(x, points[0].y + 7, x + sideX * ratio, points[3].y - 5);
      } else {
        const y = points[0].y + (points[3].y - points[0].y) * ratio;
        graphics.lineBetween(points[0].x + 7, y, points[1].x - 5, y + sideY * ratio);
      }
    }
    graphics.lineStyle(1, stone, 0.75);
    if (segment.orientation === 'horizontal') {
      graphics.lineBetween(points[3].x + 5, points[3].y - 12, points[2].x - 5, points[2].y - 12);
    } else {
      graphics.lineBetween(points[1].x - 12, points[1].y + 5, points[2].x - 12, points[2].y - 5);
    }
  }

  drawTop(graphics, segment, half) {
    const base = 0x426985;
    const ice = 0x9fe8ff;
    const pale = 0xe5faff;
    const shadow = 0x27465f;
    let points;
    let length;
    if (segment.orientation === 'horizontal') {
      const left = segment.minX - half;
      const right = segment.maxX + half;
      const y = segment.y;
      points = [
        { x: left, y: y - half }, { x: right, y: y - half },
        { x: right + 18, y: y + half }, { x: left + 18, y: y + half }
      ];
      length = right - left;
    } else {
      const top = segment.minY - half;
      const bottom = segment.maxY + half;
      const x = segment.x;
      points = [
        { x: x - half, y: top }, { x: x + half, y: top },
        { x: x + half + 18, y: bottom + 66 }, { x: x - half + 18, y: bottom + 66 }
      ];
      length = bottom - top;
    }

    graphics.fillStyle(base, 1);
    graphics.fillPoints(points, true);
    graphics.lineStyle(4, ice, 1);
    graphics.strokePoints(points, true);
    graphics.lineStyle(2, pale, 0.95);
    graphics.lineBetween(points[0].x + 5, points[0].y + 5, points[1].x - 5, points[1].y + 5);
    graphics.lineStyle(2, shadow, 0.9);
    graphics.lineBetween(points[3].x + 4, points[3].y - 4, points[2].x - 4, points[2].y - 4);

    const count = Math.max(1, Math.floor(length / 92));
    graphics.lineStyle(2, shadow, 0.7);
    for (let i = 1; i < count; i++) {
      const ratio = i / count;
      const x = points[0].x + (points[1].x - points[0].x) * ratio;
      const y = points[0].y + (points[1].y - points[0].y) * ratio;
      graphics.lineBetween(x, y + 5, x + 3, y + 18);
    }
    graphics.lineStyle(2, pale, 0.8);
    for (let i = 0; i < count; i++) {
      const x = points[0].x + 12 + i * 92;
      graphics.lineBetween(x, points[0].y + 3, x + 8, points[0].y + 8);
    }
  }

  destroy() {
    for (const graphics of this.graphics) graphics.destroy();
    this.graphics.length = 0;
    this.scene = null;
  }
}
