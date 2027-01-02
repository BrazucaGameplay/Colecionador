const definitions = {
  profile: {
    label: 'Perfil do personagem',
    className: 'html-game-ui__panel--profile',
    closeable: false,
    backable: false
  },
  menu: {
    label: 'Menu principal',
    className: 'html-game-ui__panel--standard html-game-ui__panel--menu html-game-ui__panel--main-menu',
    closeable: true
  },
  support: {
    label: "Central de mensagens",
    className: "html-game-ui__panel--menu html-game-ui__panel--support",
    closeable: true
  },
  mailbox: { label: 'Caixa de correio', className: 'html-game-ui__panel--menu html-game-ui__panel--mailbox', closeable: true },
  album: { label: 'Álbum', className: 'html-game-ui__panel--fullscreen html-game-ui__panel--album', closeable: true },
  achievements: { label: 'Conquistas', className: 'html-game-ui__panel--menu html-game-ui__panel--achievements', closeable: true },
  legal: {
    label: 'Informações legais',
    className: 'html-game-ui__panel--menu html-game-ui__panel--legal',
    closeable: true
  },
  ranking: {
    label: 'Ranking',
    className: 'html-game-ui__panel--menu html-game-ui__panel--ranking',
    closeable: true
  },
  wardrobe: {
    label: 'Vestiário',
    className: 'html-game-ui__panel--menu html-game-ui__panel--wardrobe',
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
    navigationStyle: 'cage',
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
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--islands',
    closeable: true
  },
  'hud-settings': {
    label: 'Configurações de HUD',
    className: 'html-game-ui__panel--menu html-game-ui__panel--hud-settings',
    closeable: true,
    backable: true
  },
  'audio-settings': {
    label: 'Configurações de áudio',
    className: 'html-game-ui__panel--menu html-game-ui__panel--audio-settings',
    closeable: true
  },
  house: {
    label: 'Casa',
    className: 'html-game-ui__panel--profile html-game-ui__panel--waifus',
    navigationStyle: 'cage',
    closeable: true,
    backable: true,
    grid: { minColumnWidth: 68, maxColumns: 3, gap: 10 }
  },
  'waifu-card-details': {
    label: 'Detalhes da carta',
    className: 'html-game-ui__panel--fullscreen html-game-ui__panel--waifus html-game-ui__panel--cage html-game-ui__panel--cage-details',
    navigationStyle: 'cage',
    closeable: true,
    backable: true
  },
  'demon-altar': { label: 'Altar Demoníaco', className: 'html-game-ui__panel--fullscreen html-game-ui__panel--demon-altar', closeable: false },
  'quest-dialogue': { label: 'Erza', className: 'html-game-ui__panel--standard html-game-ui__panel--quest-dialogue', closeable: true },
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
