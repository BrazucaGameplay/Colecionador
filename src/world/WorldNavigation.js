import { getIslandBoundaryRadius, ISLAND_SHAPE } from './IslandShape.js';
const CELL = 24;
const OBSTACLE_GRID_CELL = 128;
const DIRECTIONS = [
  [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
  [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
];
const MAX_SEARCH_NODES = 12000;

function isInsidePolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    const crosses = (a.y > y) !== (b.y > y) &&
      x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

function overlapsObstacle(x, y, radius, obstacle) {
  if (obstacle.type === 'rectangle') {
    const dx = Math.max(Math.abs(x - obstacle.x) - obstacle.halfWidth, 0);
    const dy = Math.max(Math.abs(y - obstacle.y) - obstacle.halfHeight, 0);
    return dx * dx + dy * dy <= radius * radius;
  }
  const dx = (x - obstacle.x) / (obstacle.radiusX + radius);
  const dy = (y - obstacle.y) / (obstacle.radiusY + radius);
  return dx * dx + dy * dy < 1;
}

class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(item) {
    const a = this.items;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= item.f) break;
      a[i] = a[p];
      i = p;
    }
    a[i] = item;
  }
  pop() {
    const a = this.items;
    if (!a.length) return null;
    const first = a[0];
    const last = a.pop();
    if (a.length) {
      let i = 0;
      while (true) {
        let child = i * 2 + 1;
        if (child >= a.length) break;
        if (child + 1 < a.length && a[child + 1].f < a[child].f) child++;
        if (a[child].f >= last.f) break;
        a[i] = a[child];
        i = child;
      }
      a[i] = last;
    }
    return first;
  }
}

export default class WorldNavigation {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.cols = Math.ceil(width / CELL);
    this.rows = Math.ceil(height / CELL);
    this.blockers = [];
    // Índice espacial: cada obstáculo fica apenas no bucket de seu centro.
    // A consulta expande o raio pelo maior tronco registrado, preservando
    // colisões elípticas sem percorrer toda a lista em cada célula do A*.
    this.obstacleGrid = new Map();
    this.obstacleGridCellSize = OBSTACLE_GRID_CELL;
    this.maxObstacleRadiusX = 0;
    this.maxObstacleRadiusY = 0;
    this.alphaMask = null;
    this.maskWidth = 0;
    this.maskHeight = 0;
    this.walkableGrid = null;
    this.blockedGrid = null;
    this.walkabilityCache = new Map();
    this.circleMask = null;
    this.shapeMask = null;
  }

  setCircleMask(centerX, centerY, radius) {
    this.walkabilityCache.clear();
    this.shapeMask = null;
    this.alphaMask = null;
    this.circleMask = { centerX, centerY, radius };
    this.maskWidth = 0;
    this.maskHeight = 0;
    this.walkableGrid = new Uint8Array(this.cols * this.rows);
    this.blockedGrid = null;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        this.walkableGrid[row * this.cols + col] = this.isInsideIsland(x, y) ? 1 : 0;
      }
    }
  }

  setIslandMask(centerX, centerY, shape = ISLAND_SHAPE) {
    this.walkabilityCache.clear();
    this.alphaMask = null; this.circleMask = null;
    this.shapeMask = { centerX, centerY, coreRadius: shape.coreRadius, inset: shape.inset };
    this.walkableGrid = new Uint8Array(this.cols * this.rows);
    this.blockedGrid = null;
    for (let row=0; row<this.rows; row++) for (let col=0; col<this.cols; col++) {
      const x=col*CELL+CELL/2, y=row*CELL+CELL/2;
      this.walkableGrid[row*this.cols+col] = this.isInsideIsland(x,y) ? 1 : 0;
    }
  }

  setWalkableGrid(grid) {
    if (!(grid instanceof Uint8Array) || grid.length !== this.cols * this.rows) {
      throw new TypeError('Grade caminhável inválida.');
    }
    this.walkabilityCache.clear();
    this.shapeMask = null;
    this.circleMask = null;
    this.alphaMask = null;
    this.maskWidth = 0;
    this.maskHeight = 0;
    this.walkableGrid = new Uint8Array(grid);
    this.blockedGrid = null;
  }

  restrictWalkableArea(points) {
    if (!Array.isArray(points) || points.length < 3 ||
        points.some(point => !Number.isFinite(point?.x) || !Number.isFinite(point?.y))) {
      throw new TypeError('Polígono de área caminhável inválido.');
    }
    if (!this.walkableGrid) throw new Error('A grade caminhável precisa ser criada antes da restrição geométrica.');
    this.walkabilityCache.clear();
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const index = row * this.cols + col;
        if (!this.walkableGrid[index]) continue;
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        if (!isInsidePolygon(x, y, points)) this.walkableGrid[index] = 0;
      }
    }
  }

  setAlphaMask(rgbaPixels, width, height, threshold = 150) {
    this.walkabilityCache.clear();
    this.shapeMask = null;
    this.alphaMask = new Uint8Array(width * height);
    this.maskWidth = width;
    this.maskHeight = height;
    for (let i = 0; i < this.alphaMask.length; i++) {
      this.alphaMask[i] = rgbaPixels[i * 4 + 3] >= threshold ? 1 : 0;
    }

    // Precompute the navigation grid once during scene creation. Previously,
    // every A* expansion sampled the full-resolution alpha mask repeatedly.
    this.walkableGrid = new Uint8Array(this.cols * this.rows);
    this.blockedGrid = null;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        this.walkableGrid[row * this.cols + col] = this.isInsideIsland(x, y) ? 1 : 0;
      }
    }
  }

  isTerrainWalkableAt(x, y) {
    if (!this.walkableGrid) return this.isInsideIsland(x, y);
    const col = Math.floor(x / CELL);
    const row = Math.floor(y / CELL);
    return col >= 0 && row >= 0 && col < this.cols && row < this.rows &&
      this.walkableGrid[row * this.cols + col] === 1;
  }

  isInsideIsland(x, y) {
    if (this.shapeMask) {
      const dx=x-this.shapeMask.centerX, dy=y-this.shapeMask.centerY, distance=Math.hypot(dx,dy);
      if(distance<=this.shapeMask.coreRadius)return true;
      return distance<=getIslandBoundaryRadius(Math.atan2(dy,dx))-this.shapeMask.inset;
    }
    if (this.circleMask) {
      const dx = x - this.circleMask.centerX;
      const dy = y - this.circleMask.centerY;
      return dx * dx + dy * dy <= this.circleMask.radius * this.circleMask.radius;
    }
    if (!this.alphaMask) return true;
    const inset = 14;
    const offsets = [
      [0, 0], [inset, 0], [-inset, 0], [0, inset], [0, -inset],
      [inset * 0.7, inset * 0.7], [-inset * 0.7, inset * 0.7],
      [inset * 0.7, -inset * 0.7], [-inset * 0.7, -inset * 0.7]
    ];
    return offsets.every(([dx, dy]) => {
      const px = Math.floor((x + dx) * this.maskWidth / this.width);
      const py = Math.floor((y + dy) * this.maskHeight / this.height);
      return px >= 0 && py >= 0 && px < this.maskWidth && py < this.maskHeight &&
        this.alphaMask[py * this.maskWidth + px] === 1;
    });
  }

  findNearestWalkablePoint(x, y, radius = 10) {
    const originCol = Math.floor(x / CELL);
    const originRow = Math.floor(y / CELL);

    // A célula pode estar dentro da ilha enquanto o espaço ocupado pelo
    // personagem cruza a borda. Validamos a área real antes de aceitar o spawn.
    for (let ring = 0; ring < 40; ring++) {
      for (let rowOffset = -ring; rowOffset <= ring; rowOffset++) {
        for (let colOffset = -ring; colOffset <= ring; colOffset++) {
          if (ring > 0 && Math.max(Math.abs(colOffset), Math.abs(rowOffset)) !== ring) continue;
          const col = originCol + colOffset;
          const row = originRow + rowOffset;
          if (!this.isWalkable(col, row)) continue;

          const point = {
            x: col * CELL + CELL / 2,
            y: row * CELL + CELL / 2
          };
          if (this.isAreaWalkable(point.x, point.y, radius)) return point;
        }
      }
    }
    return null;
  }

  addObstacle(x, y, radiusX, radiusY = radiusX) {
    this.walkabilityCache.clear();
    const obstacle = { type: 'ellipse', x, y, radiusX, radiusY };
    this.blockers.push(obstacle);
    this.blockedGrid = null;
    this.maxObstacleRadiusX = Math.max(this.maxObstacleRadiusX, radiusX);
    this.maxObstacleRadiusY = Math.max(this.maxObstacleRadiusY, radiusY);

    const col = Math.floor(x / this.obstacleGridCellSize);
    const row = Math.floor(y / this.obstacleGridCellSize);
    const key = row * Math.ceil(this.width / this.obstacleGridCellSize) + col;
    let bucket = this.obstacleGrid.get(key);
    if (!bucket) this.obstacleGrid.set(key, bucket = []);
    bucket.push(obstacle);
  }

  addRectangleObstacle(x, y, halfWidth, halfHeight) {
    if (!(halfWidth > 0) || !(halfHeight > 0)) {
      throw new TypeError('Dimensões inválidas para obstáculo retangular.');
    }
    this.walkabilityCache.clear();
    const obstacle = { type: 'rectangle', x, y, halfWidth, halfHeight, radiusX: halfWidth, radiusY: halfHeight };
    this.blockers.push(obstacle);
    this.blockedGrid = null;
    this.maxObstacleRadiusX = Math.max(this.maxObstacleRadiusX, halfWidth);
    this.maxObstacleRadiusY = Math.max(this.maxObstacleRadiusY, halfHeight);

    const col = Math.floor(x / this.obstacleGridCellSize);
    const row = Math.floor(y / this.obstacleGridCellSize);
    const key = row * Math.ceil(this.width / this.obstacleGridCellSize) + col;
    let bucket = this.obstacleGrid.get(key);
    if (!bucket) this.obstacleGrid.set(key, bucket = []);
    bucket.push(obstacle);
  }

  getNearbyObstacles(x, y, queryRadius = 12) {
    if (!this.obstacleGrid.size) return [];
    const cellSize = this.obstacleGridCellSize;
    const cols = Math.ceil(this.width / cellSize);
    const reachX = this.maxObstacleRadiusX + queryRadius;
    const reachY = this.maxObstacleRadiusY + queryRadius;
    const minCol = Math.floor((x - reachX) / cellSize);
    const maxCol = Math.floor((x + reachX) / cellSize);
    const minRow = Math.floor((y - reachY) / cellSize);
    const maxRow = Math.floor((y + reachY) / cellSize);
    const nearby = [];

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (col < 0 || row < 0 || col >= cols) continue;
        const bucket = this.obstacleGrid.get(row * cols + col);
        if (bucket) nearby.push(...bucket);
      }
    }
    return nearby;
  }

  isBlockedByObstacle(x, y, radius = 12) {
    if (!this.obstacleGrid.size) return false;
    const cellSize = this.obstacleGridCellSize;
    const obstacleCols = Math.ceil(this.width / cellSize);
    const reachX = this.maxObstacleRadiusX + radius;
    const reachY = this.maxObstacleRadiusY + radius;
    const minCol = Math.floor((x - reachX) / cellSize);
    const maxCol = Math.floor((x + reachX) / cellSize);
    const minRow = Math.floor((y - reachY) / cellSize);
    const maxRow = Math.floor((y + reachY) / cellSize);

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (col < 0 || row < 0 || col >= obstacleCols) continue;
        const bucket = this.obstacleGrid.get(row * obstacleCols + col);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          if (overlapsObstacle(x, y, radius, bucket[i])) return true;
        }
      }
    }
    return false;
  }

  rebuildBlockedGrid() {
    const blocked = new Uint8Array(this.cols * this.rows);
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * CELL + CELL / 2;
        const y = row * CELL + CELL / 2;
        if (this.isBlockedByObstacle(x, y, 12)) blocked[row * this.cols + col] = 1;
      }
    }
    this.blockedGrid = blocked;
    return blocked;
  }

  isWalkable(col, row, radius = 12) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return false;
    const safeRadius = Number.isFinite(radius) ? Math.max(0, radius) : 12;
    let cache = this.walkabilityCache.get(safeRadius);
    if (!cache) {
      cache = new Uint8Array(this.cols * this.rows);
      this.walkabilityCache.set(safeRadius, cache);
    }
    const index = row * this.cols + col;
    const cached = cache[index];
    if (cached) return cached === 1;

    // Cache por raio mantém a mesma validação de área do movimento sem repetir
    // nove amostras de terreno e consultas de obstáculos a cada expansão do A*.
    const x = col * CELL + CELL / 2;
    const y = row * CELL + CELL / 2;
    const walkable = this.isAreaWalkable(x, y, safeRadius);
    cache[index] = walkable ? 1 : 2;
    return walkable;
  }

  /**
   * Consulta de área usada no caminho quente da IA dos monstros.
   * Preserva os nove pontos de amostragem e consulta obstáculos elípticos ou retangulares, mas não
   * materializa arrays, closures ou listas temporárias de obstáculos.
   */
  isAreaWalkable(x, y, radius = 10) {
    if (x - radius < 0 || y - radius < 0 || x + radius > this.width || y + radius > this.height) return false;

    const diagonal = radius * 0.7;
    if (!this.isTerrainWalkableAt(x, y) ||
        !this.isTerrainWalkableAt(x + radius, y) ||
        !this.isTerrainWalkableAt(x - radius, y) ||
        !this.isTerrainWalkableAt(x, y + radius) ||
        !this.isTerrainWalkableAt(x, y - radius) ||
        !this.isTerrainWalkableAt(x + diagonal, y + diagonal) ||
        !this.isTerrainWalkableAt(x - diagonal, y + diagonal) ||
        !this.isTerrainWalkableAt(x + diagonal, y - diagonal) ||
        !this.isTerrainWalkableAt(x - diagonal, y - diagonal)) return false;

    if (!this.obstacleGrid.size) return true;
    const cellSize = this.obstacleGridCellSize;
    const obstacleCols = Math.ceil(this.width / cellSize);
    const reachX = this.maxObstacleRadiusX + radius;
    const reachY = this.maxObstacleRadiusY + radius;
    const minCol = Math.floor((x - reachX) / cellSize);
    const maxCol = Math.floor((x + reachX) / cellSize);
    const minRow = Math.floor((y - reachY) / cellSize);
    const maxRow = Math.floor((y + reachY) / cellSize);

    for (let row = minRow; row <= maxRow; row++) {
      for (let col = minCol; col <= maxCol; col++) {
        if (col < 0 || row < 0 || col >= obstacleCols) continue;
        const bucket = this.obstacleGrid.get(row * obstacleCols + col);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          if (overlapsObstacle(x, y, radius, bucket[i])) return false;
        }
      }
    }
    return true;
  }

  nearestWalkable(col, row, actorRadius = 12, maxSearchRadius = 20) {
    if (this.isWalkable(col, row, actorRadius)) return { col, row };
    for (let searchRadius = 1; searchRadius <= maxSearchRadius; searchRadius++) {
      for (let y = -searchRadius; y <= searchRadius; y++) {
        for (let x = -searchRadius; x <= searchRadius; x++) {
          if (Math.max(Math.abs(x), Math.abs(y)) !== searchRadius) continue;
          // Ao corrigir a posição inicial do ator, não o reposiciona diagonalmente
          // através de dois bloqueios ortogonais. O A* aplica a mesma regra.
          if (maxSearchRadius === 1 && x && y &&
              (!this.isWalkable(col + x, row, actorRadius) ||
               !this.isWalkable(col, row + y, actorRadius))) continue;
          if (this.isWalkable(col + x, row + y, actorRadius)) return { col: col + x, row: row + y };
        }
      }
    }
    return null;
  }

  findPath(startX, startY, endX, endY, maxNodes = MAX_SEARCH_NODES, actorRadius = 12) {
    const requestedLimit = Number.isFinite(maxNodes) ? Math.floor(maxNodes) : MAX_SEARCH_NODES;
    const nodeLimit = Math.max(1, Math.min(MAX_SEARCH_NODES, requestedLimit));
    const radius = Math.max(0, Number(actorRadius) || 12);
    const start = this.nearestWalkable(Math.floor(startX / CELL), Math.floor(startY / CELL), radius, 1);
    const end = this.nearestWalkable(Math.floor(endX / CELL), Math.floor(endY / CELL), radius);
    if (!start || !end) return [];
    const key = (col, row) => row * this.cols + col;
    const startKey = key(start.col, start.row);
    const endKey = key(end.col, end.row);
    if (startKey === endKey) {
      return [{ x: end.col * CELL + CELL / 2, y: end.row * CELL + CELL / 2 }];
    }

    // Binary heap avoids sorting the entire open list on every search step.
    const open = new MinHeap();
    const cameFrom = new Map();
    const costs = new Map([[startKey, 0]]);
    const closed = new Set();
    open.push({ ...start, key: startKey, g: 0, f: Math.hypot(end.col - start.col, end.row - start.row) });
    let visited = 0;

    while (open.size && visited < nodeLimit) {
      const current = open.pop();
      if (closed.has(current.key)) continue;
      if (current.key === endKey) {
        const path = [];
        let cursor = endKey;
        while (cursor !== startKey) {
          const row = Math.floor(cursor / this.cols);
          const col = cursor - row * this.cols;
          path.push({ x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 });
          cursor = cameFrom.get(cursor);
          if (cursor === undefined) return [];
        }
        path.reverse();
        return path;
      }
      closed.add(current.key);
      visited++;

      for (const [dx, dy, weight] of DIRECTIONS) {
        const col = current.col + dx;
        const row = current.row + dy;
        if (!this.isWalkable(col, row, radius)) continue;
        if (dx && dy && (!this.isWalkable(current.col + dx, current.row, radius) || !this.isWalkable(current.col, current.row + dy, radius))) continue;
        const nextKey = key(col, row);
        if (closed.has(nextKey)) continue;
        const cost = current.g + weight;
        if (cost >= (costs.get(nextKey) ?? Infinity)) continue;
        costs.set(nextKey, cost);
        cameFrom.set(nextKey, current.key);
        open.push({ col, row, key: nextKey, g: cost, f: cost + Math.hypot(end.col - col, end.row - row) });
      }
    }
    return [];
  }
}
