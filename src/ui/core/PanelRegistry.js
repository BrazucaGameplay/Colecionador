const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;

const definitions = {
  profile: {
    label: 'Perfil do personagem',
    className: 'html-game-ui__panel--vertical',
    frameAsset: asset('assets/ui/panels/Painel_1440x2160.webp'),
    closeable: false
  },
  menu: {
    label: 'Menu principal',
    className: 'html-game-ui__panel--wide html-game-ui__panel--menu',
    frameAsset: asset('assets/ui/panels/menu_principal_moldura_completa.svg'),
    closeable: true
  },
  bestiary: {
    label: 'Bestiário',
    className: 'html-game-ui__panel--square html-game-ui__panel--bestiary',
    frameAsset: asset('assets/ui/panels/Meta_3x3_1200x1200.webp'),
    closeable: true,
    contentInsets: '14% 11% 18%'
  },
  waifus: {
    label: 'Coleção de waifus',
    className: 'html-game-ui__panel--bestiary html-game-ui__panel--waifus',
    frameAsset: asset('assets/ui/panels/Meta_AI_painel_vermelho_dourado_1440x2160_20261129_115246.webp'),
    closeable: true,
    contentInsets: '15% 10% 16%',
    grid: { minColumnWidth: 68, maxColumns: 3, gap: 10 }
  },
  inventory: {
    label: 'Inventário',
    className: 'html-game-ui__panel--wide-2x1',
    frameAsset: asset('assets/ui/panels/painel_1200x600.webp'),
    closeable: true
  },
  house: {
    label: 'Casa',
    className: 'html-game-ui__panel--wide',
    frameAsset: asset('assets/ui/panels/perfil_moldura_fundo_vermelho.webp'),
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
