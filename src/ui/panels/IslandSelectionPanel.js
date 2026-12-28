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
  'island-01': 'Fácil',
  'island-02': 'Médio',
  'island-03': 'Fácil',
  'island-04': 'Difícil',
  'island-05': 'Extremo',
  'island-06': 'Difícil'
});

function formatRespawn(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return '—';
  const seconds = milliseconds / 1000;
  return Number.isInteger(seconds) ? seconds + ' s' : seconds.toLocaleString('pt-BR') + ' s';
}

function getIslandDetails(islandId) {
  const config = getIslandDefinition(islandId);
  const zones = (config?.spawnZones || []).filter(zone => zone.enabled !== false);
  const monsters = zones.map(zone => ({
    name: MONSTER_DEFINITIONS[zone.speciesId]?.name || zone.speciesId,
    maxAlive: zone.maxAlive,
    respawnMs: zone.respawnMs
  }));
  const bosses = getBossEncountersForIsland(islandId, { enabledOnly: true }).map(encounter => ({
    name: getBossDefinition(encounter.bossId)?.name || encounter.bossId,
    maxAlive: encounter.maxAlive,
    respawnMs: encounter.respawnMs
  }));
  if (islandId === 'island-05') {
    bosses.push({ name: NORTHERN_GOTHIC_WAR_CHIEFTAIN.name, maxAlive: 1, respawnMs: null });
  }
  return { monsters, bosses };
}

function createInfoLine(label, value) {
  const line = element('p', 'html-game-ui__island-info-line');
  line.append(element('span', 'html-game-ui__island-info-label', label + ': '));
  line.append(document.createTextNode(value));
  return line;
}

export default class IslandSelectionPanel {
  constructor(game, host, { onSelect = () => {} } = {}) {
    this.game = game; this.host = host; this.onSelect = onSelect;
    this.root = element('div', 'html-game-ui__island-selector');
    const atBase = this.game?.activeIslandId === 'island-07';
    this.root.append(element('div', 'html-game-ui__island-heading', atBase ? 'DESTINOS DO MUNDO' : 'RETORNO À BASE'));
    this.root.append(element('p', 'html-game-ui__island-hint', atBase
      ? 'Escolha um planeta para viajar.'
      : 'A Base é o único caminho para outros planetas.'));
    this.list = element('div', 'html-game-ui__island-list');
    this.root.append(this.list); host.append(this.root); this.render();
  }
  render() {
    this.list.replaceChildren();
    const catalog = getIslandCatalog();
    const destinations = this.game?.activeIslandId === 'island-07'
      ? catalog
      : catalog.filter(island => island.id === 'island-07');
    for (const island of destinations) {
      const iconPath = ISLAND_ICON_PATHS[island.id];
      if (!iconPath) continue;
      const current = island.id === this.game?.activeIslandId;
      const requiresKey = island.id === 'island-05' || island.id === 'island-06';
      const keyQuantity = requiresKey ? (this.game?.itemInventory?.getQuantity('key') || 0) : 0;
      const locked = !island.available || requiresKey;
      const item = element('section', 'html-game-ui__island-item');
      const button = element('button', 'html-game-ui__island-entry' + (locked ? ' is-locked' : '') + (current ? ' is-current' : ''));
      button.type = 'button';
      button.disabled = locked || current;
      button.setAttribute('aria-disabled', String(locked || current));
      button.setAttribute('aria-label', island.name + (current ? ', você está aqui' : requiresKey ? ', escolha usar chave ou assistir anúncio' : locked ? ', indisponível' : ', disponível'));
      const image = element('img', 'html-game-ui__island-icon');
      image.src = asset(iconPath);
      image.alt = '';
      image.draggable = false;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.setAttribute('aria-hidden', 'true');
      button.append(image);
      if (!locked && !current) button.addEventListener('click', () => this.onSelect(island.id, 'key'));
      item.append(button);

      const details = getIslandDetails(island.id);
      const info = element('div', 'html-game-ui__island-details');
      const heading = element('div', 'html-game-ui__island-details-heading');
      heading.append(element('h3', 'html-game-ui__island-name', island.name));
      const difficulty = ISLAND_DIFFICULTY[island.id];
      if (difficulty) heading.append(element('span', 'html-game-ui__island-difficulty', difficulty));
      info.append(heading);

      if (requiresKey) {
        const keyLine = createInfoLine('Acesso', ITEM_CATALOG.key.name + ' ×1 · Possui: ' + keyQuantity);
        keyLine.classList.add('html-game-ui__island-info-line--key');
        info.append(keyLine);
        if (!current) {
          const actions = element('div', 'html-game-ui__island-access-actions');
          const status = element('p', 'html-game-ui__island-access-status');
          status.setAttribute('role', 'status');
          status.setAttribute('aria-live', 'polite');
          const addAccessButton = (label, method, className) => {
            const action = element('button', 'html-game-ui__island-access-button ' + className, label);
            action.type = 'button';
            action.addEventListener('click', async () => {
              if (action.disabled) return;
              action.disabled = true;
              const originalLabel = label;
              action.textContent = method === 'ad' ? 'CARREGANDO ANÚNCIO...' : 'USANDO CHAVE...';
              status.textContent = method === 'ad' ? 'Aguarde a confirmação da recompensa.' : 'Preparando a viagem...';
              const traveled = await this.onSelect(island.id, method);
              if (!traveled) {
                action.disabled = false;
                action.textContent = originalLabel;
                status.textContent = method === 'ad'
                  ? 'Anúncio indisponível ou recompensa não confirmada. Tente novamente.'
                  : 'Não foi possível usar a chave. Tente novamente.';
              }
            });
            return action;
          };
          if (keyQuantity > 0) actions.append(addAccessButton('USAR CHAVE', 'key', 'is-key'));
          actions.append(addAccessButton('VER ANÚNCIO', 'ad', 'is-ad'));
          info.append(actions, status);
        }
      }
      if (details.monsters.length) {
        const monsterText = details.monsters
          .map(monster => monster.name + ' ×' + monster.maxAlive)
          .join(' · ');
        info.append(createInfoLine('Monstros', monsterText));
      }
      if (details.bosses.length) {
        const bossText = details.bosses
          .map(boss => boss.name + ' ×' + boss.maxAlive)
          .join(' · ');
        info.append(createInfoLine('Boss', bossText));
      }
      const respawnEntries = [
        ...details.monsters
          .filter(monster => Number.isFinite(monster.respawnMs) && monster.respawnMs > 0)
          .map(monster => monster.name + ' ' + formatRespawn(monster.respawnMs)),
        ...details.bosses
          .filter(boss => Number.isFinite(boss.respawnMs) && boss.respawnMs > 0)
          .map(boss => boss.name + ' ' + formatRespawn(boss.respawnMs))
      ];
      if (respawnEntries.length) {
        info.append(createInfoLine('Respawn', respawnEntries.join(' · ')));
      }
      item.append(info);
      this.list.append(item);
    }
  }
  destroy() { this.root?.remove(); this.root = null; this.host = null; this.game = null; this.onSelect = null; }
}
