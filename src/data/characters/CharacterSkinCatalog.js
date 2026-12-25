/** Catálogo central das quatro animações do protagonista. */
export const REQUIRED_SKIN_ANIMATIONS = Object.freeze(['idle', 'running', 'combat', 'dying']);
export const DEFAULT_CHARACTER_SKIN = 'skin_novato';

export const CHARACTER_SKINS = Object.freeze({
  skin_novato: Object.freeze({
    id: 'skin_novato',
    name: 'Novato',
    status: 'ready',
    selectable: true,
    directory: 'assets/characters/sprites/skin-novato/',
    portrait: 'assets/cards/skin/novato_perfil.webp',
    cardAsset: 'assets/cards/skin/novato_carta.webp',
    portraitKey: 'player-portrait-novato',
    contactSheets: Object.freeze(['idle']),
    animationImages: Object.freeze({ idle: 'parado_8x8_contact.jpg' }),
    animations: Object.freeze({
      idle: 'parado_8x8_256',
      running: 'corrida_8x8_256',
      combat: 'novato_combate_8x8_256_nitidez',
      dying: 'morte_8x8_256'
    })
  }),
  skin_01: Object.freeze({
    id: 'skin_01',
    name: 'Skin Flamejante',
    cardAsset: 'assets/cards/skin/skin-flamejante-690x1035-q90.webp',
    shopPrice: 10,
    status: 'ready',
    selectable: true,
    directory: 'assets/characters/sprites/skin_01/',
    portrait: 'assets/characters/sprites/skin_01/perfilSkin1.webp',
    portraitKey: 'player-portrait',
    animations: Object.freeze({
      idle: 'skin-basicas-idle',
      running: 'skin-basicas-running',
      combat: 'skin-batalha-combate_dd',
      dying: 'skin-basicas-dead'
    })
  }),
  skin_2: Object.freeze({
    id: 'skin_2',
    name: 'Skin Slime',
    cardAsset: 'assets/cards/skin/skin-slime-690x1035-q90.webp',
    shopPrice: 10,
    status: 'ready',
    selectable: true,
    directory: 'assets/characters/sprites/skin_2/',
    portrait: 'assets/characters/sprites/skin_2/perfilSkin1.webp',
    portraitKey: 'skin-portrait-skin_2',
    animations: Object.freeze({
      idle: 'parado',
      running: 'correndo',
      combat: 'combate',
      dying: 'morte'
    })
  }),
  skin_lobo: Object.freeze({
    id: 'skin_lobo',
    name: 'Lobo Invernal',
    shopPrice: 10,
    status: 'ready',
    selectable: true,
    directory: 'assets/characters/sprites/skin-lobo/',
    portrait: 'assets/cards/skin/lobo-perfil-1200x1575.webp',
    cardAsset: 'assets/cards/skin/lobo-512x768.webp',
    portraitKey: 'skin-portrait-skin_lobo',
    directionOrder: Object.freeze(['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE']),
    pivotY: 0.8379,
    animationSettings: Object.freeze({
      idle: Object.freeze({ fps: 6 }),
      running: Object.freeze({ fps: 12 }),
      combat: Object.freeze({ fps: 8 }),
      dying: Object.freeze({ fps: 8 })
    }),
    animationImages: Object.freeze({ running: 'lobo-corrida-8x8-2048.png', combat: 'lobo-combate-8x8-256.webp' }),
    animations: Object.freeze({
      idle: 'lobo-parado-8x8-256',
      running: 'runfast-8x8-256-nitidez',
      combat: 'lobo-combate-8x8-256',
      dying: 'lobo-morte-8x8'
    })
  })
});

export function getCharacterSkin(skinId) {
  return CHARACTER_SKINS[skinId] ?? CHARACTER_SKINS[DEFAULT_CHARACTER_SKIN];
}
