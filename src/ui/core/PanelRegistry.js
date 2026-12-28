const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;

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
    frameAsset: asset('assets/ui/panels/painel_3x2_600x400.webp'),
    closeable: true
  },
  ranking: {
    label: 'Ranking',
    className: 'html-game-ui__panel--wide html-game-ui__panel--ranking',
    frameAsset: asset('assets/ui/panels/painel_3x2_600x400.webp'),
    closeable: true
  },
  wardrobe: {
    label: 'Vestiário',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--wardrobe',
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
    className: 'html-game-ui__panel--square html-game-ui__panel--hud-settings',
    frameAsset: asset('assets/ui/panels/painel_1200x1200.webp'),
    closeable: true,
    backable: true
  },
  'audio-settings': {
    label: 'Configurações de áudio',
    className: 'html-game-ui__panel--square html-game-ui__panel--audio-settings',
    frameAsset: asset('assets/ui/panels/painel_1200x1200.webp'),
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
