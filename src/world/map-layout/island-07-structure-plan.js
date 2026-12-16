/**
 * Registro geométrico aplicado às estruturas da Ilha-Base.
 *
 * Mapa: 4096 × 3072 unidades; arte original: 1448 × 1086 px.
 * Conversão uniforme: 4096 / 1448 = 3072 / 1086 ≈ 2.828729 unidades/px.
 * Origem de cada objeto: centro inferior da fundação (origin 0.5, 1.0).
 * A arte contém a perspectiva e a fundação; não aplicar rotação em runtime.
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
    'Casa e Bestiário ficam no lado superior da ilha, em lados diferentes do portal.',
    'A fundação permanece no piso caminhável; a muralha fica atrás das construções, sem sobreposição.',
    'As entradas ficam voltadas para o centro aberto da praça.',
    'A traseira acompanha a tangente local da muralha; a perspectiva é incorporada na arte.',
    'A fundação baixa integra-se ao pavimento, sem plataforma independente.'
  ]),
  structures: Object.freeze([
    Object.freeze({
      id: 'island-07-house',
      role: 'house',
      assetPath: 'assets/world/islands/Island_base/casa_ilha_base_500px_q90.webp',
      x: 1980,
      y: 616,
      targetHeight: 500,
      sourceAnchor: Object.freeze({ x: 700, y: 218 }),
      wallBoundary: Object.freeze({ x: 700, y: 177.765 }),
      wallTangentDegrees: 49.635,
      wallClearanceSourcePixels: 40,
      wallClearanceWorldUnits: 113.15,
      frontage: 'entrada voltada para sudeste, em direção ao centro da praça',
      collision: Object.freeze({ offsetY: -34, radiusX: 190, radiusY: 76 })
    }),
    Object.freeze({
      id: 'island-07-bestiary',
      role: 'bestiary',
      assetPath: 'assets/world/islands/Island_base/bestiario_ilha_base_500px_q90.webp',
      x: 2829,
      y: 1000,
      targetHeight: 500,
      sourceAnchor: Object.freeze({ x: 1000, y: 354 }),
      wallBoundary: Object.freeze({ x: 1000, y: 313.524 }),
      wallTangentDegrees: 27.108,
      wallClearanceSourcePixels: 40,
      wallClearanceWorldUnits: 113.15,
      frontage: 'entrada voltada para sudoeste, em direção ao centro da praça',
      collision: Object.freeze({ offsetY: -34, radiusX: 205, radiusY: 82 })
    })
  ])
});
