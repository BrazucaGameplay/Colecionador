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
    name: 'Skin Original',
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
    name: 'Skin 02',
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
  })
});

export function getCharacterSkin(skinId) {
  return CHARACTER_SKINS[skinId] ?? CHARACTER_SKINS[DEFAULT_CHARACTER_SKIN];
}
