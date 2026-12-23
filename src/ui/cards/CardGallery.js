import { getBestiaryCatalog } from '../../data/bestiary/index.js';
import { createWaifuCardArt } from '../../rendering/cards/WaifuCardLayers.js';
import { getCardRarity } from '../../data/cards/classification.js';
import { applyGridLayout } from '../layout/GridLayout.js';
import { buildActiveAbilityDescription, buildPassiveAbilityDescription } from '../../data/waifus/DescriptionBuilder.js';
import { scaleAbilityEffects, scaleLegacyAbilityValues } from '../../systems/abilities/AbilityScaling.js';
import { scaleIntimacyEffect } from '../../systems/abilities/IntimacyScaling.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const asset = path => BASE + path;
const STAT_LABELS = Object.freeze({
  attack: 'Ataque', defense: 'Defesa', penetration: 'Penetração',
  attackSpeed: 'Velocidade de ataque', movementSpeed: 'Velocidade de movimento',
  maxHealth: 'Vida máxima', maxEnergy: 'Energia máxima',
  healthRegen: 'Regeneração de vida', energyRegen: 'Regeneração de energia'
});

function node(tag, className, text) {
  const value = document.createElement(tag);
  if (className) value.className = className;
  if (text !== undefined) value.textContent = text;
  return value;
}
function button(label, className, onClick) {
  const value = node('button', className, label);
  value.type = 'button';
  value.setAttribute('aria-label', label);
  if (onClick) value.addEventListener('click', onClick);
  return value;
}
function createMonsterCardArt(entry, imageClass, alt) {
  const rarity = getCardRarity(entry?.rarity);
  const wrapper = node('span', 'html-game-ui__waifu-card-art');
  wrapper.setAttribute('data-presentation', 'encyclopedia');
  wrapper.dataset.rarity = rarity.id;
  const image = node('img', imageClass);
  image.src = asset(entry.cardAsset);
  image.alt = alt;
  image.draggable = false;
  wrapper.append(image);
  return { node: wrapper, image, rarity };
}
function currentActiveAbilityDescription(ability, qualityId, intimacyLevel) {
  if (!ability) return '';
  const scaled = scaleLegacyAbilityValues(ability, qualityId, intimacyLevel);
  if (Array.isArray(ability.effects)) {
    scaled.effects = scaleAbilityEffects(ability.effects, qualityId, intimacyLevel);
  }
  return buildActiveAbilityDescription(scaled);
}

function currentPassiveAbilityDescription(passive, qualityId, intimacyLevel) {
  if (!passive) return { base: '', current: '' };
  const scaled = { ...passive };
  if (passive.effect) {
    scaled.effect = scaleIntimacyEffect(
      { ...passive.effect, type: 'modify-stat' }, qualityId, intimacyLevel
    );
  }
  if (Array.isArray(passive.effects)) {
    scaled.effects = scaleAbilityEffects(passive.effects, qualityId, intimacyLevel);
  }
  if (Array.isArray(passive.modifiers)) {
    scaled.modifiers = scaleAbilityEffects(passive.modifiers, qualityId, intimacyLevel);
  }
  if (passive.combatEffect) {
    const combat = { ...passive.combatEffect };
    if (combat.type === 'damage-to-energy') {
      const gain = scaled.effects?.find(effect => effect.type === 'gain-energy');
      if (Number.isFinite(gain?.amount)) combat.amount = gain.amount;
    } else if (combat.type === 'damage-per-kill') {
      const modifier = scaled.modifiers?.find(effect => effect.type === 'damage-modifier' && effect.perStack);
      const duration = scaled.effects?.find(effect => effect.type === 'apply-status');
      if (Number.isFinite(modifier?.value)) combat.bonusPerStack = modifier.value;
      if (Number.isFinite(duration?.durationMs)) combat.durationMs = duration.durationMs;
    }
    scaled.combatEffect = combat;
  }
  return buildPassiveAbilityDescription(scaled);
}

/** Galeria visual compartilhada; catálogo e regras de domínio permanecem externos. */
export default class CardGallery {
  constructor(container, { catalog = getBestiaryCatalog(), entries = null, category = 'monsters', layout = null, waifuPresentation = 'collection', encyclopedia = false, selectionMode = false, selectedIds = [], selectionLimit = 20, onSelectionChange = null, onCardActivate = null } = {}) {
    this.container = container;
    this.gallery = node('div', 'html-game-ui__card-gallery');
    this.container.replaceChildren(this.gallery);
    this.catalog = catalog;
    this.entries = Array.isArray(entries) ? entries : null;
    this.category = category;
    this.gridLayout = layout;
    this.waifuPresentation = waifuPresentation;
    this.encyclopedia = encyclopedia === true;
    this.selectionMode = selectionMode === true;
    this.selectedIds = new Set(selectedIds);
    this.pendingBurnResolvers = new Set();
    this.selectionLimit = selectionLimit;
    this.onSelectionChange = onSelectionChange;
    this.onCardActivate = onCardActivate;
    this.selected = null;
    this.flipped = false;
    this.page = 'gallery';
    this.render();
  }

  getEntries() {
    return this.entries || this.catalog?.[this.category] || [];
  }

  setEntries(entries) {
    const next = Array.isArray(entries) ? entries : [];
    const signature = next.map(entry => [
      entry.id, entry.cardAsset, entry.quantity || 1, entry.description || '', entry.quality || '', entry.intimacyLevel || 1, entry.intimacyLevel || 1,
      (entry.passiveAbilities || []).map(passive => passive.id + ':' + passive.effect?.stat + ':' + passive.effect?.value).join(',')
    ].join(':')).join('|');
    if (signature === this.entriesSignature) return false;
    this.entriesSignature = signature;
    const selectedId = this.selected?.id;
    this.entries = next;
    this.selected = selectedId ? next.find(entry => entry.id === selectedId) || null : null;
    if (!this.selected) {
      this.page = 'gallery';
      this.flipped = false;
    }
    this.render();
    return true;
  }

  render(transition = '') {
    if (!this.gallery) return;
    this.gallery.replaceChildren();
    this.gallery.className = 'html-game-ui__card-gallery' + (transition ? ' ' + transition : '');
    if (this.page === 'gallery') this.renderGrid();
    else this.renderDetail();
  }

  setCategory(category) {
    if (category === this.category) return;
    const transition = category === 'bosses' ? 'is-entering-from-right' : 'is-entering-from-left';
    this.category = category;
    this.selected = null;
    this.flipped = false;
    this.page = 'gallery';
    this.render(transition);
  }

  renderGrid() {
    const entries = this.getEntries();
    const grid = node('div', 'html-game-ui__card-grid');
    applyGridLayout(grid, this.gridLayout || { minColumnWidth: 76, maxColumns: 3, gap: 10 });
    const visible = entries.filter(entry => entry.cardAsset);
    if (!visible.length) {
      const message = this.category === 'waifus' ? 'Nenhuma carta obtida ainda.' :
        this.category === 'bosses' ? 'Nenhum Boss cadastrado.' : 'Nenhum monstro cadastrado.';
      grid.append(node('p', 'html-game-ui__card-empty', message));
    }
    for (const entry of visible) {
      const initiallySelected = this.selectedIds.has(entry.id);
      const card = button('', 'html-game-ui__card-tile' + (initiallySelected ? ' is-selected' : ''), () => {
        if (this.selectionMode) {
          const stackIds = Array.isArray(entry.instanceIds) && entry.instanceIds.length
            ? entry.instanceIds
            : [entry.id];
          const selectedFromStack = stackIds.filter(id => this.selectedIds.has(id));
          const next = new Set(this.selectedIds);
          const nextId = stackIds.find(id => !next.has(id));
          if (!nextId) return;
          if (next.size >= this.selectionLimit) {
            this.onSelectionChange?.([...next], { limitReached: true });
            return;
          }
          next.add(nextId);
          this.selectedIds = next;
          card.classList.add('is-selected');
          card.setAttribute('aria-pressed', 'true');
          const marker = card.querySelector('.html-game-ui__card-selection-mark');
          if (marker) marker.textContent = String(selectedFromStack.length + 1);
          this.onSelectionChange?.([...next], { limitReached: false });
          return;
        }
        if (this.onCardActivate) {
          this.onCardActivate(entry);
          return;
        }
        this.selected = entry;
        this.flipped = false;
        this.page = 'detail';
        this.render();
      });
      card.dataset.cardId = String(entry.id);
      card.setAttribute('aria-label', 'Carta de ' + entry.name);
      if (this.selectionMode) {
        card.setAttribute('aria-pressed', String(initiallySelected));
        const stackIds = Array.isArray(entry.instanceIds) && entry.instanceIds.length
          ? entry.instanceIds
          : [entry.id];
        const selectedCount = stackIds.filter(id => this.selectedIds.has(id)).length;
        const marker = node('button', 'html-game-ui__card-selection-mark', selectedCount ? String(selectedCount) : '');
        marker.type = 'button';
        marker.setAttribute('aria-label', selectedCount ? 'Remover uma carta desta pilha' : 'Nenhuma carta selecionada');
        marker.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          const selectedIds = stackIds.filter(id => this.selectedIds.has(id));
          if (!selectedIds.length) return;
          const next = new Set(this.selectedIds);
          next.delete(selectedIds[selectedIds.length - 1]);
          this.selectedIds = next;
          const remaining = selectedIds.length - 1;
          marker.textContent = remaining ? String(remaining) : '';
          marker.setAttribute('aria-label', remaining ? 'Remover uma carta desta pilha' : 'Nenhuma carta selecionada');
          card.classList.toggle('is-selected', remaining > 0);
          card.setAttribute('aria-pressed', String(remaining > 0));
          this.onSelectionChange?.([...next], { limitReached: false });
        });
        card.append(marker);
      }
      let image;
      if (entry.category === 'waifu') {
        const art = createWaifuCardArt({ card: entry, alt: 'Carta de ' + entry.name, presentation: this.waifuPresentation });
        image = art.image;
        card.append(art.node);
      } else if (entry.category === 'monster') {
        const art = createMonsterCardArt(entry, 'html-game-ui__card-image', 'Carta de ' + entry.name);
        image = art.image;
        card.append(art.node);
      } else {
        image = node('img', 'html-game-ui__card-image');
        image.src = asset(entry.cardAsset);
        image.alt = 'Carta de ' + entry.name;
        image.draggable = false;
        card.append(image);
      }
      image.addEventListener('error', () => {
        card.className += ' has-error';
        image.remove();
        card.append(node('span', 'html-game-ui__card-error', 'Falha ao carregar a carta'));
      }, { once: true });
      if (entry.quantity > 1) {
        const count = node('span', 'html-game-ui__card-quantity', String(entry.quantity));
        count.setAttribute('aria-label', `${entry.quantity} cartas nesta pilha`);
        card.append(count);
      }
      // O nome aparece somente no verso/detalhe; a grade fica apenas com a arte.
      grid.append(card);
    }
    this.gallery.append(grid);
  }

  async burnSelectedCards(instanceIds) {
    // IDs podem chegar do save e da seleção com tipos diferentes; normalize antes do cruzamento.
    const selected = new Set((Array.isArray(instanceIds) ? instanceIds : []).map(id => String(id)));
    if (!selected.size) return true;

    const entries = new Map(this.getEntries().map(entry => [String(entry.id), entry]));
    const tiles = [...(this.gallery?.querySelectorAll('.html-game-ui__card-tile') || [])]
      .filter(tile => {
        const entry = entries.get(tile.dataset.cardId);
        return entry?.instanceIds?.some(id => selected.has(String(id)));
      });

    // A falta de um tile visual nunca pode bloquear a transação do altar.
    if (!tiles.length) return true;

    const results = await Promise.all(tiles.map(tile => new Promise(resolve => {
      let settled = false;
      let timeout = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (timeout !== null) globalThis.clearTimeout(timeout);
        tile.removeEventListener('animationend', onAnimationEnd);
        tile.removeEventListener('animationcancel', onAnimationCancel);
        this.pendingBurnResolvers.delete(cancel);
        resolve(true);
      };
      const onAnimationEnd = event => {
        if (event.target === tile && event.animationName === 'altar-card-consumed') finish();
      };
      const onAnimationCancel = event => {
        if (event.target === tile && event.animationName === 'altar-card-consumed') finish();
      };
      const cancel = () => finish();
      this.pendingBurnResolvers.add(cancel);
      tile.addEventListener('animationend', onAnimationEnd);
      tile.addEventListener('animationcancel', onAnimationCancel);
      tile.classList.add('is-burning');
      // Confirma o estilo e inicia a animação antes de aguardar seu término.
      void tile.offsetWidth;
      // Fallback maior que a duração visual para não reconstruir a galeria antes da queima.
      timeout = globalThis.setTimeout(finish, 3200);
    })));
    return results.every(Boolean);
  }

  setFlipped(value) {
    this.flipped = Boolean(value);
    const flip = this.gallery?.querySelector('.html-game-ui__card-flip');
    if (!flip) return;
    flip.className = 'html-game-ui__card-flip' + (this.flipped ? ' is-flipped' : '');
    flip.setAttribute('aria-pressed', String(this.flipped));
    flip.setAttribute('aria-label', this.flipped
      ? 'Mostrar frente da carta de ' + this.selected?.name
      : 'Mostrar verso da carta de ' + this.selected?.name);
  }

  renderDetail() {
    const entry = this.selected;
    if (!entry) {
      this.page = 'gallery';
      this.render();
      return;
    }
    const detail = node('div', 'html-game-ui__card-detail');
    const flip = button('', 'html-game-ui__card-flip');
    flip.setAttribute('aria-pressed', 'false');
    flip.setAttribute('aria-label', 'Mostrar verso da carta de ' + entry.name);
    flip.addEventListener('pointerdown', event => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      flip._cardSwipeStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      if (flip.setPointerCapture && event.pointerId !== undefined) {
        try { flip.setPointerCapture(event.pointerId); } catch { /* captura opcional */ }
      }
    });
    flip.addEventListener('pointerup', event => {
      const start = flip._cardSwipeStart;
      flip._cardSwipeStart = null;
      if (!start || (start.pointerId !== undefined && event.pointerId !== start.pointerId)) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.abs(dx) >= 16 && Math.abs(dx) > Math.abs(dy) * 1.05) {
        this.setFlipped(dx < 0);
      } else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        this.setFlipped(!this.flipped);
      }
    });
    flip.addEventListener('pointercancel', () => { flip._cardSwipeStart = null; });
    // A ativação por teclado mantém a mesma ação sem duplicar o gesto de ponteiro.
    flip.addEventListener('click', event => {
      if (event.detail === 0 || event.detail === undefined) this.setFlipped(!this.flipped);
    });

    const inner = node('div', 'html-game-ui__card-flip-inner');
    const front = node('div', 'html-game-ui__card-face html-game-ui__card-face--front');
    let image;
    if (entry.category === 'waifu') {
      const art = createWaifuCardArt({ card: entry, imageClass: 'html-game-ui__card-expanded', alt: 'Arte original de ' + entry.name, presentation: this.waifuPresentation });
      image = art.image;
      front.append(art.node);
    } else if (entry.category === 'monster') {
      const art = createMonsterCardArt(entry, 'html-game-ui__card-expanded', 'Carta original de ' + entry.name);
      image = art.image;
      front.append(art.node);
    } else {
      image = node('img', 'html-game-ui__card-expanded');
      image.src = asset(entry.cardAsset);
      image.alt = 'Carta original de ' + entry.name;
      image.draggable = false;
      front.append(image);
    }
    image.addEventListener('error', () => {
      front.append(node('span', 'html-game-ui__card-error', 'Não foi possível carregar a carta original.'));
      image.remove();
    }, { once: true });

    const back = node('div', 'html-game-ui__card-face html-game-ui__card-face--back');
    back.append(node('span', 'html-game-ui__card-detail-title', entry.name));
    back.append(node('span', 'html-game-ui__card-back-subtitle', 'STATUS'));
    if (entry.category === 'waifu') {
      if (entry.role) {
        back.append(node('span', 'html-game-ui__card-back-section-title', 'FUNÇÃO'));
        const role = node('div', 'html-game-ui__card-back-item');
        role.append(node('strong', '', entry.role));
        back.append(role);
      }
      if (entry.activeAbility) {
        const active = node('div', 'html-game-ui__card-back-active');
        active.append(node('strong', 'html-game-ui__card-back-active-title', entry.activeAbility.name));
        const abilityValues = this.encyclopedia
          ? buildActiveAbilityDescription(entry.activeAbility)
          : currentActiveAbilityDescription(entry.activeAbility, entry.quality || 'D', entry.intimacyLevel || 1);
        if (abilityValues) active.append(node('span', 'html-game-ui__card-back-active-value', abilityValues));
        back.append(active);
      }
      if (entry.passiveAbilities?.length) {
        const passives = node('div', 'html-game-ui__card-back-list');
        for (const passive of entry.passiveAbilities) {
          const item = node('div', 'html-game-ui__card-back-item');
          item.append(node('strong', '', passive.name));
          const currentValue = this.encyclopedia
            ? buildPassiveAbilityDescription(passive)
            : currentPassiveAbilityDescription(passive, entry.quality || 'D', entry.intimacyLevel || 1);
          if (currentValue) item.append(node('span', 'html-game-ui__card-back-value', currentValue));
          passives.append(item);
        }
        back.append(passives);
      }
      if (entry.skin) {
        const skin = node('div', 'html-game-ui__card-back-item');
        skin.append(node('strong', '', 'SKIN: ' + entry.skin.name));
        back.append(skin);
      }
      if (entry.quantity > 1) back.append(node('span', 'html-game-ui__card-back-quantity', 'Quantidade na coleção: ' + entry.quantity));
    } else {
      if (entry.category === 'monster') {
        const rarity = getCardRarity(entry.rarity);
        back.append(node('span', 'html-game-ui__card-back-section-title', 'RARIDADE'));
        back.append(node('span', 'html-game-ui__card-back-item', rarity.name));
      }
      if (entry.description) back.append(node('p', 'html-game-ui__card-description', entry.description));
      if (entry.category === 'boss') {
        const laserAttack = entry.definition?.laserAttack;
        const abilities = [
          ...(entry.definition?.abilities || []),
          ...(laserAttack?.bestiaryDescription ? [laserAttack] : [])
        ];
        if (abilities.length) {
          back.append(node('span', 'html-game-ui__card-back-section-title', 'HABILIDADES'));
          const list = node('div', 'html-game-ui__card-back-list');
          for (const ability of abilities) {
            const item = node('div', 'html-game-ui__card-back-item');
            item.append(node('strong', '', ability.name || ability.id));
            item.append(node('span', '', this.encyclopedia
              ? (ability.bestiaryDescription || 'Descrição enciclopédica não cadastrada.')
              : (ability.description || 'Descrição não cadastrada.')));
            list.append(item);
          }
          back.append(list);
        }
        const basicAttack = entry.definition?.basicAttack;
        if (basicAttack?.bestiaryDescription) {
          back.append(node('span', 'html-game-ui__card-back-section-title', 'ATAQUE BÁSICO'));
          const item = node('div', 'html-game-ui__card-back-item');
          item.append(node('strong', '', basicAttack.name || 'Ataque básico'));
          item.append(node('span', '', basicAttack.bestiaryDescription));
          back.append(item);
        }
        const enrage = entry.definition?.enrage;
        if (enrage) {
          back.append(node('span', 'html-game-ui__card-back-section-title', 'PASSIVA'));
          const item = node('div', 'html-game-ui__card-back-item');
          item.append(node('strong', '', enrage.name || 'Fúria'));
          item.append(node('span', '', this.encyclopedia
            ? (enrage.bestiaryDescription || 'Descrição enciclopédica não cadastrada.')
            : (enrage.description || 'Descrição não cadastrada.')));
          back.append(item);
        }
      }
      if (!this.encyclopedia) {
        const stats = entry.definition?.stats;
        const list = node('dl', 'html-game-ui__card-stats');
        for (const [key, label] of Object.entries(STAT_LABELS)) {
          if (!stats || !Number.isFinite(stats[key])) continue;
          list.append(node('dt', '', label), node('dd', '', String(stats[key])));
        }
        if (!list.children.length) list.append(node('dt', 'html-game-ui__card-no-stats', 'Status ainda não cadastrado'));
        back.append(list);
      }
    }

    inner.append(front, back);
    flip.append(inner);
    detail.append(flip);

    const hints = node('div', 'html-game-ui__card-detail-hints');
    hints.setAttribute('aria-hidden', 'true');
    hints.append(node('span', 'html-game-ui__card-detail-arrow', '‹'));
    hints.append(node('span', 'html-game-ui__card-detail-arrow', '›'));
    detail.append(hints, node('span', 'html-game-ui__card-detail-hint-text', 'ARRASTE PARA VIRAR'));
    this.gallery.append(detail);
  }

  backToGallery() {
    if (this.page !== 'detail') return false;
    this.selected = null;
    this.flipped = false;
    this.page = 'gallery';
    this.render();
    return true;
  }

  destroy() {
    for (const cancel of [...this.pendingBurnResolvers]) cancel();
    this.pendingBurnResolvers.clear();
    this.container?.replaceChildren();
    this.container = null;
    this.gallery = null;
    this.catalog = null;
    this.entries = null;
    this.onCardActivate = null;
    this.selected = null;
  }
}
