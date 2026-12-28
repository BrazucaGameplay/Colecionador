const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;
const STANDARD_FRAME = asset('assets/ui/panels/painel_3x2_600x400.webp');

const definitions = {
  profile: {
    label: 'Perfil do personagem',
    className: 'html-game-ui__panel--vertical',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: false,
    backable: false
  },
  menu: {
    label: 'Menu principal',
    className: 'html-game-ui__panel--standard html-game-ui__panel--menu',
    frameAsset: STANDARD_FRAME,
    closeable: true
  },
  ranking: {
    label: 'Ranking',
    className: 'html-game-ui__panel--standard html-game-ui__panel--ranking',
    frameAsset: STANDARD_FRAME,
    closeable: true
  },
  wardrobe: {
    label: 'Vestiário',
    className: 'html-game-ui__panel--standard html-game-ui__panel--wardrobe',
    frameAsset: STANDARD_FRAME,
    closeable: true
  },
  bestiary: {
    label: 'Bestiário',
    className: 'html-game-ui__panel--bestiary',
    closeable: true,
    backable: true,
    grid: { minColumnWidth: 92, maxColumns: 3, gap: 10 }
  },
  waifus: {
    label: 'Jaula',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--waifus html-game-ui__panel--cage',
    closeable: true,
    backable: true,
    contentInsets: '15% 10% 16%',
    grid: { minColumnWidth: 68, maxColumns: 3, gap: 10 }
  },
  inventory: {
    label: 'Baú',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--inventory',
    closeable: true
  },
  shop: {
    label: 'Loja',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--shop',
    closeable: true
  },
  islands: {
    label: 'Viagem entre ilhas',
    className: 'html-game-ui__panel--vertical html-game-ui__panel--islands',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: true
  },
  'hud-settings': {
    label: 'Configurações de HUD',
    className: 'html-game-ui__panel--standard html-game-ui__panel--hud-settings',
    frameAsset: STANDARD_FRAME,
    closeable: true,
    backable: true
  },
  'audio-settings': {
    label: 'Configurações de áudio',
    className: 'html-game-ui__panel--standard html-game-ui__panel--audio-settings',
    frameAsset: STANDARD_FRAME,
    closeable: true
  },
  house: {
    label: 'Casa',
    className: 'html-game-ui__panel--vertical html-game-ui__panel--waifus',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: true,
    backable: true,
    contentInsets: '15% 10% 16%',
    grid: { minColumnWidth: 68, maxColumns: 3, gap: 10 }
  },
  'waifu-card-details': {
    label: 'Detalhes da carta',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--waifus html-game-ui__panel--cage html-game-ui__panel--cage-details',
    closeable: true,
    backable: true
  },
  'demon-altar': { label: 'Altar Demoníaco', className: 'html-game-ui__panel--fullscreen html-game-ui__panel--demon-altar', closeable: false },
  'statue-exchange': {
    label: 'Estátua de Hécathria',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--statue-exchange',
    closeable: true
  }
};

export function getPanelDefinition(key) {
  const definition = definitions[key];
  if (!definition) throw new RangeError('Painel não registrado: ' + key);
  return definition;
}

export function getRegisteredPanelKeys() {
  return Object.keys(definitions);
}
