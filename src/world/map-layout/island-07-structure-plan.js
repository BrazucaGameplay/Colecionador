/**
 * Planejamento geométrico das futuras estruturas da Ilha-Base.
 *
 * NÃO é carregado pelo runtime. As âncoras só serão ativadas no layout da ilha
 * depois que os dois assets finais forem enviados ao repositório e conferidos.
 *
 * Mapa: 4096 × 3072 unidades; arte original: 1448 × 1086 px.
 * Conversão uniforme: 4096 / 1448 = 3072 / 1086 ≈ 2.828729 unidades/px.
 * Origem de cada objeto: centro inferior da fundação (origin 0.5, 1.0).
 */
const UNITS_PER_SOURCE_PIXEL = 4096 / 1448;

export const ISLAND_07_STRUCTURE_PLAN = Object.freeze({
  status: 'planned-assets-not-yet-registered',
  world: Object.freeze({ width: 4096, height: 3072 }),
  terrain: Object.freeze({ width: 1448, height: 1086 }),
  unitsPerSourcePixel: UNITS_PER_SOURCE_PIXEL,
  wallSide: 'upper',
  anchor: Object.freeze({ originX: 0.5, originY: 1.0, meaning: 'centro inferior da fundação' }),
  placementRules: Object.freeze([
    'As duas estruturas ficam no lado superior da ilha, dentro do piso caminhável.',
    'A borda posterior da fundação aproxima-se da muralha sem subir sobre ela nem atravessá-la.',
    'A entrada principal fica voltada para o centro aberto da praça.',
    'A traseira da construção acompanha a tangente local da muralha; a perspectiva é incorporada na arte, não corrigida por deformação em runtime.',
    'A fundação é baixa e contínua com o pavimento: sem ilha de terreno, grama, água ou plataforma elevada independente.'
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
      wallSegment: Object.freeze([[690, 166], [724, 206]]),
      wallTangentDegrees: 49.635,
      wallClearanceSourcePixels: 40,
      wallClearanceWorldUnits: 113.15,
      frontage: 'entrada voltada para sudeste, em direção ao centro da praça',
      foundationFootprint: Object.freeze({ widthWorldUnits: 420, depthWorldUnits: 180, status: 'design-target; confirm against final alpha bounds' })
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
      wallSegment: Object.freeze([[956, 291], [1040, 334]]),
      wallTangentDegrees: 27.108,
      wallClearanceSourcePixels: 40,
      wallClearanceWorldUnits: 113.15,
      frontage: 'entrada voltada para sudoeste, em direção ao centro da praça',
      foundationFootprint: Object.freeze({ widthWorldUnits: 420, depthWorldUnits: 180, status: 'design-target; confirm against final alpha bounds' })
    })
  ])
});
