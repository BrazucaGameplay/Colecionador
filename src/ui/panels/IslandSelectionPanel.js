import { getIslandCatalog, getIslandDefinition } from '../../world/islands/IslandCatalog.js';
import { getBossDefinition } from '../../data/bosses/index.js';
import { getBossEncountersForIsland } from '../../world/boss-encounters/index.js';
import { MONSTER_DEFINITIONS } from '../../data/monsters/index.js';
import { NORTHERN_GOTHIC_WAR_CHIEFTAIN } from '../../systems/bosses/northern-gothic-war-chieftain/definition.js';
import { ITEM_CATALOG } from '../../data/items/catalog.js';
import { createElement as element, getAssetUrl as asset } from '../dom.js';

const ISLAND_ICON_PATHS = Object.freeze({
  'island-07': 'assets/ui/ícones_planetas/base-624x156.webp',
  'island-01': 'assets/ui/ícones_planetas/floresta-dos-novatos-624x156.webp',
  'island-02': 'assets/ui/ícones_planetas/cordilheira-nefasta-624x156.webp',
  'island-03': 'assets/ui/ícones_planetas/pantano-do-vigia-624x156.webp',
  'island-04': 'assets/ui/ícones_planetas/glacial-boss-624x156.webp',
  'island-05': 'assets/ui/ícones_planetas/masmorra-glacial-tharion-624x156-1.webp',
  'island-06': 'assets/ui/ícones_planetas/bosque-do-guardiao-624x156.webp'
});
const ISLAND_DIFFICULTY = Object.freeze({
  'island-01': 'Fácil', 'island-02': 'Médio', 'island-03': 'Fácil',
  'island-04': 'Difícil', 'island-05': 'Extremo', 'island-06': 'Difícil'
});
const ATLAS_POSITIONS = Object.freeze({
  'island-02': 'north', 'island-01': 'west', 'island-07': 'center',
  'island-03': 'east', 'island-06': 'south-west', 'island-04': 'south',
  'island-05': 'south-east'
});
function formatRespawn(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return '—';
  const seconds = milliseconds / 1000;
  return Number.isInteger(seconds) ? seconds + ' s' : seconds.toLocaleString('pt-BR') + ' s';
}
function getIslandDetails(islandId) {
  const config = getIslandDefinition(islandId);
  const monsters = (config?.spawnZones || []).filter(zone => zone.enabled !== false).map(zone => ({
    name: MONSTER_DEFINITIONS[zone.speciesId]?.name || zone.speciesId,
    maxAlive: zone.maxAlive, respawnMs: zone.respawnMs
  }));
  const bosses = getBossEncountersForIsland(islandId, { enabledOnly: true }).map(encounter => ({
    name: getBossDefinition(encounter.bossId)?.name || encounter.bossId,
    maxAlive: encounter.maxAlive, respawnMs: encounter.respawnMs
  }));
  if (islandId === 'island-05') bosses.push({ name: NORTHERN_GOTHIC_WAR_CHIEFTAIN.name, maxAlive: 1, respawnMs: null });
  return { monsters, bosses };
}
function appendInfoLine(parent, label, value) {
  const line = element('p', 'html-game-ui__atlas-info-line');
  line.append(element('span', 'html-game-ui__atlas-info-label', label), document.createTextNode(value));
  parent.append(line);
}
export default class IslandSelectionPanel {
  constructor(game, host, { onSelect = () => {} } = {}) {
    this.game = game;
    this.host = host;
    this.onSelect = onSelect;
    this.root = element('div', 'html-game-ui__island-selector');
    this.atBase = this.game?.activeIslandId === 'island-07';
    const catalog = getIslandCatalog().filter(island => island.available && ISLAND_ICON_PATHS[island.id]);
    this.destinations = this.atBase ? catalog : catalog.filter(island => island.id === 'island-07');
    this.selectedId = this.atBase
      ? (this.destinations.find(island => island.id === 'island-01')?.id || this.destinations[0]?.id)
      : 'island-07';

    const header = element('header', 'html-game-ui__atlas-header');
    header.append(
      element('div', 'html-game-ui__atlas-eyebrow', 'REDE DE PORTAIS'),
      element('h1', 'html-game-ui__atlas-heading', 'ATLAS DOS MUNDOS'),
      element('p', 'html-game-ui__atlas-hint', this.atBase
        ? 'Selecione um portal para explorar outro mundo.'
        : 'A Base é o único portal de retorno disponível.')
    );
    this.root.append(header);
    this.map = element('div', 'html-game-ui__atlas-map');
    this.map.setAttribute('aria-label', 'Mapa de portais');
    this.map.append(element('div', 'html-game-ui__atlas-map-core', '✦'));
    this.nodes = new Map();
    for (const island of this.destinations) {
      const node = this.createPortalNode(island);
      this.nodes.set(island.id, node);
      this.map.append(node);
    }
    this.root.append(this.map);
    this.details = element('section', 'html-game-ui__atlas-details');
    this.details.setAttribute('aria-live', 'polite');
    this.root.append(this.details);
    host.append(this.root);
    this.renderSelection();
  }
  createPortalNode(island) {
    const current = island.id === this.game?.activeIslandId;
    const requiresKey = island.id === 'island-05' || island.id === 'island-06';
    const button = element('button', 'html-game-ui__atlas-portal');
    button.type = 'button';
    button.classList.add('is-' + (ATLAS_POSITIONS[island.id] || 'south'));
    if (current) button.classList.add('is-current');
    if (requiresKey) button.classList.add('is-key-gated');
    button.setAttribute('aria-label', island.name + (current ? ', localização atual' : requiresKey ? ', requer chave ou anúncio' : ', selecionar destino'));
    button.setAttribute('aria-pressed', String(island.id === this.selectedId));
    const image = element('img', 'html-game-ui__atlas-portal-image');
    image.src = asset(ISLAND_ICON_PATHS[island.id]);
    image.alt = '';
    image.draggable = false;
    image.loading = 'lazy';
    image.decoding = 'async';
    button.append(image, element('span', 'html-game-ui__atlas-portal-name', island.name));
    button.append(element('span', 'html-game-ui__atlas-portal-state',
      current ? 'LOCAL ATUAL' : requiresKey ? 'CHAVE' : 'ABERTO'));
    button.addEventListener('click', () => {
      this.selectedId = island.id;
      this.renderSelection();
    });
    return button;
  }
  renderSelection() {
    for (const [id, node] of this.nodes) {
      const selected = id === this.selectedId;
      node.classList.toggle('is-selected', selected);
      node.setAttribute('aria-pressed', String(selected));
    }
    this.details.replaceChildren();
    const island = this.destinations.find(entry => entry.id === this.selectedId);
    if (!island) return;
    const current = island.id === this.game?.activeIslandId;
    const requiresKey = island.id === 'island-05' || island.id === 'island-06';
    const keyQuantity = requiresKey ? (this.game?.itemInventory?.getQuantity('key') || 0) : 0;
    const detailImage = element('img', 'html-game-ui__atlas-detail-image');
    detailImage.src = asset(ISLAND_ICON_PATHS[island.id]);
    detailImage.alt = '';
    detailImage.draggable = false;
    detailImage.decoding = 'async';
    const copy = element('div', 'html-game-ui__atlas-detail-copy');
    const titleRow = element('div', 'html-game-ui__atlas-detail-title-row');
    titleRow.append(element('h2', 'html-game-ui__atlas-detail-title', island.name));
    const difficulty = ISLAND_DIFFICULTY[island.id];
    if (difficulty) titleRow.append(element('span', 'html-game-ui__atlas-difficulty', difficulty));
    copy.append(titleRow, element('p', 'html-game-ui__atlas-description', island.description || 'Destino disponível para exploração.'));
    const details = getIslandDetails(island.id);
    const monsterNames = details.monsters.map(monster => monster.name + ' ×' + monster.maxAlive);
    if (monsterNames.length) appendInfoLine(copy, 'MONSTROS', monsterNames.join(' · '));
    if (details.bosses.length) appendInfoLine(copy, 'BOSS', details.bosses.map(boss => boss.name + ' ×' + boss.maxAlive).join(' · '));
    const respawns = [
      ...details.monsters.filter(monster => Number.isFinite(monster.respawnMs) && monster.respawnMs > 0).map(monster => monster.name + ' ' + formatRespawn(monster.respawnMs)),
      ...details.bosses.filter(boss => Number.isFinite(boss.respawnMs) && boss.respawnMs > 0).map(boss => boss.name + ' ' + formatRespawn(boss.respawnMs))
    ];
    if (respawns.length) appendInfoLine(copy, 'RESPAWN', respawns.join(' · '));
    if (requiresKey) appendInfoLine(copy, 'ACESSO', ITEM_CATALOG.key.name + ' ×1 · Possui: ' + keyQuantity);
    const actions = element('div', 'html-game-ui__atlas-actions');
    const status = element('p', 'html-game-ui__atlas-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    if (current) actions.append(element('div', 'html-game-ui__atlas-current', 'VOCÊ JÁ ESTÁ NESTE MUNDO'));
    else if (requiresKey) {
      const keyButton = this.createTravelButton(island.id, 'key', keyQuantity > 0 ? 'USAR CHAVE' : 'USAR CHAVE (0 DISPONÍVEIS)', status, 'is-key');
      keyButton.disabled = keyQuantity < 1;
      actions.append(keyButton, this.createTravelButton(island.id, 'ad', 'VER ANÚNCIO', status, 'is-ad'));
    } else actions.append(this.createTravelButton(island.id, 'key', 'VIAJAR PARA ESTE MUNDO', status, 'is-travel'));
    this.details.append(detailImage, copy, actions, status);
  }
  createTravelButton(islandId, method, label, status, className) {
    const button = element('button', 'html-game-ui__atlas-action ' + className, label);
    button.type = 'button';
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = method === 'ad' ? 'CARREGANDO ANÚNCIO...' : method === 'key' && className === 'is-key' ? 'USANDO CHAVE...' : 'PREPARANDO VIAGEM...';
      status.textContent = method === 'ad' ? 'Aguarde a confirmação da recompensa.' : 'Preparando a viagem...';
      const traveled = await this.onSelect(islandId, method);
      if (!traveled) {
        button.disabled = false;
        button.textContent = label;
        status.textContent = method === 'ad'
          ? 'Anúncio indisponível ou recompensa não confirmada. Tente novamente.'
          : 'Não foi possível iniciar a viagem. Tente novamente.';
      }
    });
    return button;
  }
  destroy() {
    this.root?.remove();
    this.nodes?.clear();
    this.root = null;
    this.map = null;
    this.details = null;
    this.host = null;
    this.game = null;
    this.onSelect = null;
  }
}
