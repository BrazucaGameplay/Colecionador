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
    className: 'html-game-ui__panel--wide html-game-ui__panel--menu',
    frameAsset: asset('assets/ui/panels/painel_3x2_600x400.webp'),
    closeable: true
  },
  bestiary: {
    label: 'Bestiário',
    className: 'html-game-ui__panel--vertical html-game-ui__panel--waifus html-game-ui__panel--bestiary',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: true,
    backable: true,
    contentInsets: '15% 10% 16%',
    grid: { minColumnWidth: 68, maxColumns: 3, gap: 10 }
  },
  waifus: {
    label: 'Jaula',
    className: 'html-game-ui__panel--vertical html-game-ui__panel--waifus',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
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
    className: 'html-game-ui__panel--vertical html-game-ui__panel--waifus',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: true,
    backable: true,
    contentInsets: '15% 10% 16%'
  },
  'demon-altar': { label: 'Altar Demoníaco', className: 'html-game-ui__panel--vertical html-game-ui__panel--demon-altar', frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'), closeable: true, backable: true, contentInsets: '15% 10% 16%' },
  'statue-exchange': {
    label: 'Troca da estátua',
    className: 'html-game-ui__panel--vertical html-game-ui__panel--statue-exchange',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: true,
    backable: true,
    contentInsets: '15% 10% 16%'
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
