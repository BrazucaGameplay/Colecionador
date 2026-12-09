/**
 * Converte as áreas físicas declaradas no layout em obstáculos de navegação.
 * Uma estrutura pode declarar uma forma simples ou um conjunto de formas
 * para contornar aberturas, vãos e geometrias compostas.
 */
export default class WorldCollisionManager {
  constructor(navigation) {
    if (!navigation || typeof navigation.addObstacle !== 'function') {
      throw new TypeError('WorldCollisionManager precisa de WorldNavigation.');
    }
    this.navigation = navigation;
    this.registeredIds = new Set();
    this.registrations = [];
  }

  register(definition) {
    if (!definition?.id) throw new Error('Estrutura sem identificador.');
    if (this.registeredIds.has(definition.id)) {
      throw new Error('Colisão duplicada para a estrutura: ' + definition.id);
    }

    const collision = definition.collision;
    if (!collision) return false;
    const shapes = Array.isArray(collision.shapes) ? collision.shapes : [collision];
    if (!shapes.length) throw new Error('Conjunto de colisões vazio na estrutura: ' + definition.id);

    const hasCompoundShapes = Array.isArray(collision.shapes);
    const baseX = definition.x + (hasCompoundShapes ? (Number(collision.offsetX) || 0) : 0);
    const baseY = definition.y + (hasCompoundShapes ? (Number(collision.offsetY) || 0) : 0);
    const normalized = shapes.map((shape, index) => {
      const type = shape.type || 'ellipse';
      if (type !== 'ellipse' && type !== 'rectangle') throw new Error('Tipo de colisão desconhecido na estrutura: ' + definition.id + ' (' + index + ')');
      const x = baseX + (Number(shape.offsetX) || 0);
      const y = baseY + (Number(shape.offsetY) || 0);
      if (type === 'rectangle') {
        const halfWidth = Number(shape.halfWidth);
        const halfHeight = Number(shape.halfHeight);
        if (!(halfWidth > 0) || !(halfHeight > 0)) {
          throw new Error('Colisão retangular inválida na estrutura: ' + definition.id + ' (' + index + ')');
        }
        return { id: definition.id, type, x, y, halfWidth, halfHeight };
      }
      const radiusX = Number(shape.radiusX);
      const radiusY = Number(shape.radiusY ?? shape.radiusX);
      if (!(radiusX > 0) || !(radiusY > 0)) {
        throw new Error('Colisão elíptica inválida na estrutura: ' + definition.id + ' (' + index + ')');
      }
      return { id: definition.id, type, x, y, radiusX, radiusY };
    });

    for (const shape of normalized) {
      if (shape.type === 'rectangle') {
        this.navigation.addRectangleObstacle(shape.x, shape.y, shape.halfWidth, shape.halfHeight);
      } else {
        this.navigation.addObstacle(shape.x, shape.y, shape.radiusX, shape.radiusY);
      }
      this.registrations.push(shape);
    }

    this.registeredIds.add(definition.id);
    return true;
  }

  destroy() {
    this.registeredIds.clear();
    this.registrations.length = 0;
    this.navigation = null;
  }
}
