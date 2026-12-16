/**
 * Registro geométrico das estruturas da Ilha-Base.
 * Mundo 4096 × 3072; terreno 1448 × 1086; escala uniforme ≈ 2.828729 unidades/px.
 * Todas as coordenadas usam o centro inferior da fundação como âncora (0.5, 1.0).
 */
const UNITS_PER_SOURCE_PIXEL = 4096 / 1448;
export const ISLAND_07_STRUCTURE_PLAN = Object.freeze({
  status: 'applied',
  world: Object.freeze({ width: 4096, height: 3072 }),
  terrain: Object.freeze({ width: 1448, height: 1086 }),
  unitsPerSourcePixel: UNITS_PER_SOURCE_PIXEL,
  wallSide: 'upper',
  anchor: Object.freeze({ originX: 0.5, originY: 1.0, meaning: 'centro inferior da fundação' }),
  placementRules: Object.freeze([
    'A loja ocupa o piso interno no trecho superior esquerdo, sem ficar sobre a muralha.',
    'A fachada e os balcões ficam voltados para o interior da praça.',
    'A escala visual mantém a largura proporcional ao asset original.',
    'Casa e Bestiário permanecem em suas posições registradas até a criação dos novos assets.'
  ]),
  structures: Object.freeze([
    Object.freeze({ id: 'island-07-shop', role: 'marketplace', assetPath: 'assets/world/islands/Island_base/loja_ilha_base_curva_webp_q90.webp', x: 1300, y: 900, targetHeight: 440, targetWidth: 1000, sourceDimensions: Object.freeze({ width: 1767, height: 777 }), sourceAnchor: Object.freeze({ x: 459.57, y: 318.16 }), collision: Object.freeze({ offsetY: -30, radiusX: 420, radiusY: 64 }), frontage: 'fachada e balcões voltados para o interior da praça', placement: 'piso interno da faixa superior esquerda, acompanhando a muralha sem sobrepô-la' }),
    Object.freeze({ id: 'island-07-house', role: 'house', assetPath: 'assets/world/islands/Island_base/casa_ilha_base_500px_q90.webp', x: 1980, y: 616, targetHeight: 500, sourceAnchor: Object.freeze({ x: 700, y: 218 }), wallBoundary: Object.freeze({ x: 700, y: 177.765 }), wallTangentDegrees: 49.635, wallClearanceSourcePixels: 40, wallClearanceWorldUnits: 113.15, frontage: 'entrada voltada para sudeste, em direção ao centro da praça', collision: Object.freeze({ offsetY: -34, radiusX: 190, radiusY: 76 }) }),
    Object.freeze({ id: 'island-07-bestiary', role: 'bestiary', assetPath: 'assets/world/islands/Island_base/bestiario_ilha_base_500px_q90.webp', x: 2829, y: 1000, targetHeight: 500, sourceAnchor: Object.freeze({ x: 1000, y: 354 }), wallBoundary: Object.freeze({ x: 1000, y: 313.524 }), wallTangentDegrees: 27.108, wallClearanceSourcePixels: 40, wallClearanceWorldUnits: 113.15, frontage: 'entrada voltada para sudoeste, em direção ao centro da praça', collision: Object.freeze({ offsetY: -34, radiusX: 205, radiusY: 82 }) })
  ])
});
