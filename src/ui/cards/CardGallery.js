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
    const selected = new Set((Array.isArray(instanceIds) ? instanceIds : []).map(id => String(id)));
    if (!selected.size) return true;

    const entries = new Map(this.getEntries().map(entry => [String(entry.id), entry]));
    const tiles = [...(this.gallery?.querySelectorAll('.html-game-ui__card-tile') || [])]
      .filter(tile => {
        const entry = entries.get(tile.dataset.cardId);
        return entry?.instanceIds?.some(id => selected.has(String(id)));
      });
    if (!tiles.length) return true;

    const svgNS = 'http://www.w3.org/2000/svg';
    const makeSvgNode = (name, attributes = {}) => {
      const node = document.createElementNS(svgNS, name);
      for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
      return node;
    };
    const createBlackFlame = tile => {
      const suffix = String(tile.dataset.cardId || 'card').replace(/[^a-zA-Z0-9_-]/g, '_');
      const filterId = 'altar-black-flame-distortion-' + suffix;
      const gradientId = 'altar-black-flame-core-' + suffix;
      const svg = makeSvgNode('svg', {
        class: 'altar-flame-overlay',
        viewBox: '0 0 100 150',
        preserveAspectRatio: 'none',
        'aria-hidden': 'true',
        focusable: 'false'
      });
      const defs = makeSvgNode('defs');
      const filter = makeSvgNode('filter', {
        id: filterId,
        x: '-35%', y: '-25%', width: '170%', height: '160%',
        colorInterpolationFilters: 'sRGB'
      });
      const turbulence = makeSvgNode('feTurbulence', {
        type: 'fractalNoise',
        baseFrequency: '.022 .062',
        numOctaves: '3',
        seed: '9',
        result: 'flameNoise'
      });
      turbulence.append(makeSvgNode('animate', {
        attributeName: 'baseFrequency',
        values: '.018 .048;.032 .078;.016 .056',
        dur: '.24s',
        repeatCount: 'indefinite'
      }));
      filter.append(
        turbulence,
        makeSvgNode('feDisplacementMap', {
          in: 'SourceGraphic',
          in2: 'flameNoise',
          scale: '24',
          xChannelSelector: 'R',
          yChannelSelector: 'G'
        })
      );
      const core = makeSvgNode('linearGradient', {
        id: gradientId, x1: '0', y1: '1', x2: '0', y2: '0'
      });
      core.append(
        makeSvgNode('stop', { offset: '0', 'stop-color': '#09050d', 'stop-opacity': '1' }),
        makeSvgNode('stop', { offset: '.48', 'stop-color': '#21102a', 'stop-opacity': '.98' }),
        makeSvgNode('stop', { offset: '.78', 'stop-color': '#08050d', 'stop-opacity': '.9' }),
        makeSvgNode('stop', { offset: '1', 'stop-color': '#030207', 'stop-opacity': '.15' })
      );
      defs.append(filter, core);
      svg.append(defs);

      const body = makeSvgNode('g', { class: 'altar-flame-overlay__body', filter: 'url(#' + filterId + ')' });
      body.append(
        makeSvgNode('path', {
          class: 'altar-flame-overlay__smoke',
          d: 'M0 150 C5 133 2 119 10 105 C15 96 14 80 22 65 C25 83 29 94 32 108 C34 85 31 64 42 42 C46 62 49 78 52 96 C57 73 58 51 69 29 C73 52 75 73 77 91 C83 75 88 65 96 57 C94 82 97 103 100 150 Z'
        }),
        makeSvgNode('path', {
          class: 'altar-flame-overlay__core',
          fill: 'url(#' + gradientId + ')',
          d: 'M0 150 C8 133 14 117 20 103 C23 120 27 131 31 142 C37 116 40 97 49 77 C52 101 56 119 60 139 C68 113 72 96 81 83 C84 108 91 129 100 150 Z'
        }),
        makeSvgNode('path', {
          class: 'altar-flame-overlay__tongue',
          d: 'M4 150 C13 128 12 109 20 94 C23 115 27 126 31 140 C36 116 37 91 47 66 C51 91 55 115 58 137 C65 113 69 91 78 72 C82 101 88 127 98 150 Z'
        })
      );
      body.append(
        makeSvgNode('path', {
          class: 'altar-flame-overlay__tongue',
          opacity: '.82',
          d: 'M12 150 C18 132 17 116 27 101 C27 119 31 130 35 141 C40 117 41 99 48 87 C50 110 54 128 58 150 Z'
        }),
        makeSvgNode('path', {
          class: 'altar-flame-overlay__tongue',
          opacity: '.76',
          d: 'M57 150 C65 131 64 113 72 96 C75 116 80 132 86 145 C88 124 88 108 96 94 L100 150 Z'
        })
      );
      svg.append(body);
      return svg;
    };

    const results = await Promise.all(tiles.map(tile => new Promise(resolve => {
      let settled = false;
      let timeout = null;
      const art = tile.querySelector('.html-game-ui__waifu-card-art');
      if (!art) {
        resolve(true);
        return;
      }
      const overlay = createBlackFlame(tile);
      const artRect = art.getBoundingClientRect();
      const tileRect = tile.getBoundingClientRect();
      const flameWidth = artRect.width * 1.12;
      const flameHeight = artRect.height * 1.12;
      overlay.style.left = `${artRect.left - tileRect.left - artRect.width * .06}px`;
      overlay.style.top = `${artRect.top - tileRect.top - artRect.height * .08}px`;
      overlay.style.width = `${flameWidth}px`;
      overlay.style.height = `${flameHeight}px`;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (timeout !== null) globalThis.clearTimeout(timeout);
        overlay.removeEventListener('animationend', onAnimationEnd);
        overlay.removeEventListener('animationcancel', onAnimationCancel);
        overlay.remove();
        tile.classList.add('is-consumed');
        this.pendingBurnResolvers.delete(cancel);
        resolve(true);
      };
      const onAnimationEnd = event => {
        if (event.target === overlay && event.animationName === 'altar-flame-lift') finish();
      };
      const onAnimationCancel = event => {
        if (event.target === overlay && event.animationName === 'altar-flame-lift') finish();
      };
      const cancel = () => finish();
      this.pendingBurnResolvers.add(cancel);
      overlay.addEventListener('animationend', onAnimationEnd);
      overlay.addEventListener('animationcancel', onAnimationCancel);
      tile.classList.add('is-burning');
      tile.append(overlay);
      void overlay.getBoundingClientRect();
      timeout = globalThis.setTimeout(finish, 1800);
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
