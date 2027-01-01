import { CHARACTER_SKINS, DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import PanelNavigationHistory from './PanelNavigationHistory.js';
import { getPanelDefinition } from './core/PanelRegistry.js';
import HtmlPanel from './HtmlPanel.js';
import { createElement as element, getAssetUrl as asset } from './dom.js';
import { ITEM_CATALOG, getItemEffects, isUsableItem } from '../data/items/catalog.js';

const PACKAGE_OFFER_ENABLED = false;

/**
 * Native HTML layer for screen-space panels and player portraits.
 * Gameplay rendering, the menu trigger and status bars remain in Phaser.
 */
export default class HtmlGameUI {
  constructor(scene, {
    openMenu = () => {},
    openProfile = () => {},
    onPanelVisibilityChange = () => {}
  } = {}) {
    this.scene = scene;
    this.gameScene = scene.scene.get('Game');
    this.handleAchievementUnlocked = achievement => this.showAchievementToast(achievement);
    this.gameScene?.events?.on('achievement:unlocked', this.handleAchievementUnlocked);
    this.openMenu = openMenu;
    this.openProfile = openProfile;
    this.onPanelVisibilityChange = onPanelVisibilityChange;
    this.activePanel = null;
    this.panelHistory = new PanelNavigationHistory();
    this.page = 0;
    this.lastPortrait = '';
    this.root = element('div', 'html-game-ui');
    this.root.setAttribute('aria-label', 'Interface do jogo');
    this.root.setAttribute('data-html-game-ui', 'true');

    const parent = document.getElementById('game');
    if (!parent) throw new Error('Container #game não encontrado para a interface HTML.');
    parent.append(this.root);

    this.portraitButton = element('button', 'html-game-ui__hud-portrait');
    this.portraitButton.type = 'button';
    this.portraitButton.setAttribute('aria-label', 'Abrir perfil do personagem');
    this.portraitFallback = element('span', 'html-game-ui__portrait-fallback');
    this.portraitFallback.setAttribute('aria-hidden', 'true');
    this.portraitImage = element('img', 'html-game-ui__portrait-image');
    this.portraitImage.alt = 'Retrato do personagem';
    this.portraitImage.draggable = false;
    this.portraitImage.addEventListener('load', () => { this.portraitFallback.hidden = true; });
    this.portraitImage.addEventListener('error', () => { this.portraitFallback.hidden = false; });
    this.portraitButton.append(this.portraitFallback, this.portraitImage);
    this.portraitButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.portraitButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.openProfile();
    });
    this.root.append(this.portraitButton);

    this.developerContactButton = element('button', 'html-game-ui__developer-contact', '✉ FALAR COM\nDESENVOLVEDOR');
    this.developerContactButton.type = 'button';
    this.developerContactButton.setAttribute('aria-label', 'Falar com desenvolvedor');
    this.developerContactButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.developerContactButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.openPanel('support');
    });
    this.root.append(this.developerContactButton);

    this.freeSkinButton = element('button', 'html-game-ui__free-skin', '✦ SKIN GRÁTIS');
    this.freeSkinButton.type = 'button';
    this.freeSkinButton.setAttribute('aria-label', 'Ver anúncio da Skin Flamejante');
    this.freeSkinButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.freeSkinButton.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.showWelcomeAnnouncement();
    });
    this.root.append(this.freeSkinButton);
    this.mailboxButton = element('button', 'html-game-ui__mailbox-button', '✉ CORREIO');
    this.mailboxButton.type = 'button';
    this.mailboxButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.mailboxButton.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); this.openPanel('mailbox'); });
    this.root.append(this.mailboxButton);

    this.albumButton = element('button', 'html-game-ui__album-button', '▧ ÁLBUM');
    this.albumButton.type = 'button';
    this.albumButton.setAttribute('aria-label', 'Abrir álbum de waifus');
    this.albumButton.addEventListener('pointerdown', event => event.stopPropagation());
    this.albumButton.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); this.openPanel('album'); });
    this.root.append(this.albumButton);

    this.packageOffer = element('div', 'html-game-ui__package-offer');
    this.packageOffer.hidden = true;
    this.packageOfferAction = element('button', 'html-game-ui__package-offer-action');
    this.packageOfferAction.type = 'button';
    this.packageOfferAction.setAttribute('aria-label', 'Ver conteúdo do pacote promocional');
    this.packageOfferClose = element('button', 'html-game-ui__package-offer-close', '×');
    this.packageOfferClose.type = 'button';
    this.packageOfferClose.setAttribute('aria-label', 'Fechar oferta promocional');
    this.packageOfferImage = element('img', 'html-game-ui__package-offer-image');
    this.packageOfferImage.src = asset('assets/cards/skin/lobo-512x768.webp');
    this.packageOfferImage.alt = 'Skin Lobo Invernal';
    this.packageOfferImage.draggable = false;
    this.packageOfferCopy = element('span', 'html-game-ui__package-offer-copy');
    this.packageOfferTitle = element('strong', 'html-game-ui__package-offer-title', 'PACOTE PROMOCIONAL');
    this.packageOfferStatus = element('span', 'html-game-ui__package-offer-status', 'Toque para ver o pacote');
    this.packageOfferCopy.append(this.packageOfferTitle, this.packageOfferStatus);
    this.packageOfferAction.append(this.packageOfferImage, this.packageOfferCopy);
    this.packageOffer.append(this.packageOfferAction, this.packageOfferClose);
    this.packageOfferAction.addEventListener('pointerdown', event => event.stopPropagation());
    this.packageOfferAction.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); this.openPackageDetails(); });
    this.packageOfferClose.addEventListener('pointerdown', event => event.stopPropagation());
    this.packageOfferClose.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.packageOfferDismissed = true;
      this.packageOffer.hidden = true;
    });
    this.root.append(this.packageOffer);
    this.packageDetails = element('div', 'html-game-ui__package-details');
    this.packageDetails.hidden = true;
    this.packageDetails.setAttribute('role', 'dialog');
    this.packageDetails.setAttribute('aria-modal', 'true');
    this.packageDetails.setAttribute('aria-label', 'Conteúdo do pacote promocional');
    this.packageDetailsBackdrop = element('div', 'html-game-ui__package-details-backdrop');
    this.packageDetailsCard = element('section', 'html-game-ui__package-details-card');
    this.packageDetailsClose = element('button', 'html-game-ui__package-details-close', '×');
    this.packageDetailsClose.type = 'button';
    this.packageDetailsClose.setAttribute('aria-label', 'Fechar descrição do pacote');
    this.packageDetailsHeading = element('h2', 'html-game-ui__package-details-heading', 'PACOTE LOBO INVERNAL');
    this.packageDetailsArtwork = element('img', 'html-game-ui__package-details-artwork');
    this.packageDetailsArtwork.src = asset('assets/cards/skin/lobo-512x768.webp');
    this.packageDetailsArtwork.alt = 'Skin Lobo Invernal';
    this.packageDetailsArtwork.draggable = false;
    this.packageDetailsIntro = element('p', 'html-game-ui__package-details-intro', 'Um pacote especial para fortalecer sua aventura e desbloquear um novo visual.');
    this.packageDetailsItems = element('ul', 'html-game-ui__package-details-items');
    for (const item of ['Skin Lobo Invernal', '1.000 Gold', '200 Moedas Demoníacas']) {
      this.packageDetailsItems.append(element('li', '', item));
    }
    this.packageDetailsBuy = element('button', 'html-game-ui__package-details-buy', 'COMPRAR PACOTE');
    this.packageDetailsStatus = element('p', 'html-game-ui__package-details-status');
    this.packageDetailsCard.append(this.packageDetailsClose, this.packageDetailsHeading, this.packageDetailsArtwork, this.packageDetailsIntro, this.packageDetailsItems, this.packageDetailsBuy, this.packageDetailsStatus);
    this.packageDetails.append(this.packageDetailsBackdrop, this.packageDetailsCard);
    this.root.append(this.packageDetails);
    this.packageDetailsBackdrop.addEventListener('click', () => this.closePackageDetails());
    this.packageDetailsClose.addEventListener('click', () => this.closePackageDetails());
    this.packageDetailsBuy.addEventListener('click', () => this.activatePackageOffer());
    this.packageOfferRequest = null;
    this.packageOfferDismissed = false;
    this.handlePackageOfferRefresh = () => { this.refreshPackageOffer(); this.refreshMailboxBadge(); };
    this.handleCloudAccountChange = () => this.refreshMailboxBadge();
    this.handleMailboxUpdated = () => this.refreshMailboxBadge();
    globalThis.addEventListener('colecionador:cloud-account', this.handleCloudAccountChange);
    globalThis.addEventListener('colecionador:mailbox-updated', this.handleMailboxUpdated);
    this.handlePlayerLevelUp = level => {
      if (Number(level) >= 20) this.refreshPackageOffer();
    };
    this.gameScene?.events?.on('player-level-up', this.handlePlayerLevelUp);
    globalThis.addEventListener('focus', this.handlePackageOfferRefresh);
    document.addEventListener('visibilitychange', this.handlePackageOfferRefresh);
    this.refreshPackageOffer();
    this.refreshMailboxBadge();

    this.combatControls = element('div', 'html-game-ui__combat-controls');
    this.combatControls.setAttribute('aria-label', 'Controles de combate');
    this.skillButtons = [];
    this.combatCluster = element('div', 'html-game-ui__combat-cluster');
    this.combatCluster.setAttribute('aria-label', 'Ataque e habilidades');
    this.skillColumn = element('div', 'html-game-ui__skill-column');
    for (let index = 0; index < 3; index++) {
      const container = element('div', 'html-game-ui__skill-entry');
      const button = element('button', 'html-game-ui__skill-button html-game-ui__skill-button--empty');
      button.type = 'button';
      button.disabled = true;
      button.setAttribute('aria-label', 'Espaço de habilidade ' + (index + 1) + ' vazio');
      const image = element('img', 'html-game-ui__skill-icon');
      image.alt = '';
      image.draggable = false;
      const cooldown = element('span', 'html-game-ui__skill-cooldown');
      cooldown.hidden = true;
      button.append(image, cooldown);
      const autoToggle = element('button', 'html-game-ui__skill-auto-toggle');
      autoToggle.type = 'button';
      autoToggle.textContent = 'A';
      autoToggle.hidden = true;
      autoToggle.setAttribute('aria-label', 'Alternar ativação automática da habilidade');
      container.dataset.hudControl = 'skill-' + (index + 1);
      const entry = { container, button, image, cooldown, autoToggle, instanceId: null, icon: '', autoEnabled: true };
      button.addEventListener('pointerdown', event => event.stopPropagation());
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const instanceId = button.dataset.instanceId;
        if (!instanceId) return;
        this.gameScene?.activateWaifuAbility?.(instanceId);
        this.refresh();
      });
      autoToggle.addEventListener('pointerdown', event => event.stopPropagation());
      autoToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!entry.instanceId) return;
        this.gameScene?.abilityRuntime?.setAutoEnabled?.(entry.instanceId, !entry.autoEnabled);
        this.refresh();
      });
      container.append(button, autoToggle);
      this.skillButtons.push(entry);
      this.skillColumn.append(container);
    }
    this.potionSlots = [];
    this.potionRow = element('div', 'html-game-ui__potion-row');
    this.potionRow.setAttribute('aria-label', 'Poções rápidas');
    for (let index = 0; index < 3; index += 1) {
      const container = element('div', 'html-game-ui__skill-entry');
      const button = element('button', 'html-game-ui__skill-button html-game-ui__skill-button--empty html-game-ui__skill-button--potion');
      button.type = 'button';
      const image = element('img', 'html-game-ui__skill-icon');
      image.alt = '';
      image.draggable = false;
      const quantity = element('span', 'html-game-ui__potion-quantity');
      const cooldown = element('span', 'html-game-ui__skill-cooldown');
      cooldown.hidden = true;
      button.append(image, cooldown, quantity);
      const autoToggle = element('button', 'html-game-ui__skill-auto-toggle');
      autoToggle.type = 'button';
      autoToggle.textContent = 'A';
      autoToggle.hidden = true;
      autoToggle.setAttribute('aria-label', 'Alternar uso automático da poção');
      container.dataset.hudControl = 'potion-' + (index + 1);
      const entry = { container, button, image, quantity, cooldown, autoToggle, itemId: null, autoEnabled: true };
      autoToggle.addEventListener('pointerdown', event => event.stopPropagation());
      autoToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!entry.itemId) return;
        this.gameScene?.setQuickPotionAutoEnabled?.(index, !entry.autoEnabled);
        this.refreshCombatControls();
      });
      container.append(button, autoToggle);
      button.setAttribute('aria-label', 'Usar manualmente a poção do espaço ' + (index + 1));
      button.addEventListener('pointerdown', event => event.stopPropagation());
      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (!entry.itemId) {
          this.openPanel('inventory');
          return;
        }
        const result = this.gameScene?.useItem?.(entry.itemId);
        if (result?.changed) this.refreshCombatControls();
      });
      this.potionSlots.push(entry);
      this.potionRow.append(container);
    }
    this.potionPicker = element('div', 'html-game-ui__potion-picker');
    this.potionPicker.hidden = true;
    this.potionPicker.setAttribute('aria-label', 'Escolher poção');
    this.autoAttackStatus = element('button', 'html-game-ui__skill-button html-game-ui__auto-attack');
    this.autoAttackStatus.type = 'button';
    this.autoAttackStatus.setAttribute('aria-label', 'Autoataque pronto');
    this.autoAttackGlyph = element('img', 'html-game-ui__auto-attack-glyph html-game-ui__skill-icon');
    this.autoAttackGlyph.src = asset('assets/ui/abilities/auto-attack-final.png');
    this.autoAttackGlyph.alt = '';
    this.autoAttackGlyph.draggable = false;
    this.autoAttackStatus.append(this.autoAttackGlyph);
    this.autoAttackStatus.dataset.hudControl = 'attack';
    this.combatCluster.append(this.autoAttackStatus, this.skillColumn);
    this.combatControls.append(this.potionRow, this.combatCluster, this.potionPicker);
    this.root.append(this.combatControls);

    this.hudPositions = this.loadHudPositions();
    this.hudDragState = null;
    this.suppressHudClickUntil = 0;
    this.handleHudPointerDown = event => this.beginHudControlDrag(event);
    this.handleHudPointerMove = event => this.moveHudControlDrag(event);
    this.handleHudPointerUp = event => this.endHudControlDrag(event);
    this.handleHudClickCapture = event => {
      if (Date.now() >= this.suppressHudClickUntil || !event.target?.closest?.('[data-hud-control]')) return;
      event.preventDefault();
      event.stopPropagation();
    };
    this.combatControls.addEventListener('pointerdown', this.handleHudPointerDown, true);
    this.combatControls.addEventListener('click', this.handleHudClickCapture, true);
    document.addEventListener('pointermove', this.handleHudPointerMove, { passive: false });
    document.addEventListener('pointerup', this.handleHudPointerUp);
    document.addEventListener('pointercancel', this.handleHudPointerUp);

    this.handleViewportResize = () => {
      this.layout();
      this.activePanel?.refresh?.();
    };
    this.scene.scale.on('resize', this.handleViewportResize);
    this.layout();
    this.refresh();
  }

  async refreshMailboxBadge() {
    if (!this.mailboxButton) return;
    const cloud = globalThis.colecionadorCloudSync;
    if (!cloud?.user || !cloud?.account) { this.mailboxButton.hidden = true; return; }
    this.mailboxButton.hidden = false;
    try {
      const messages = await cloud.requestMailbox();
      const unread = messages.filter(message => !message.readAt).length;
      this.mailboxButton.textContent = unread ? '✉ CORREIO (' + unread + ')' : '✉ CORREIO';
      this.mailboxButton.classList.toggle('has-unread', unread > 0);
    } catch {}
  }

  showWelcomeAnnouncement() {
    if (this.welcomeAnnouncement) return;
    this.welcomeAnnouncement = element('div', 'html-game-ui__welcome-announcement');
    this.welcomeAnnouncement.setAttribute('role', 'dialog');
    this.welcomeAnnouncement.setAttribute('aria-modal', 'true');
    this.welcomeAnnouncement.setAttribute('aria-label', 'Boas-vindas e recompensa Skin Flamejante');
    this.welcomeAnnouncementBackdrop = element('div', 'html-game-ui__welcome-announcement-backdrop');
    this.welcomeAnnouncementImage = element('img', 'html-game-ui__welcome-announcement-image');
    this.welcomeAnnouncementImage.src = asset('assets/ui/loading/images/anuncio_skin_flamejante_768x1152.webp');
    this.welcomeAnnouncementImage.alt = 'Boas-vindas. Envie dicas, opiniões ou uma saudação pelo botão Falar com desenvolvedor, abaixo do Menu. Recompensa: Skin Flamejante.';
    this.welcomeAnnouncementImage.draggable = false;
    this.welcomeAnnouncementFrame = element('div', 'html-game-ui__welcome-announcement-frame');
    this.welcomeAnnouncementClose = element('button', 'html-game-ui__welcome-announcement-close', '×');
    this.welcomeAnnouncementClose.type = 'button';
    this.welcomeAnnouncementClose.setAttribute('aria-label', 'Fechar anúncio');
    this.welcomeAnnouncementFrame.append(this.welcomeAnnouncementImage, this.welcomeAnnouncementClose);
    this.welcomeAnnouncement.append(this.welcomeAnnouncementBackdrop, this.welcomeAnnouncementFrame);
    this.root.append(this.welcomeAnnouncement);
    this.welcomeAnnouncementBackdrop.addEventListener('click', () => this.closeWelcomeAnnouncement());
    this.welcomeAnnouncementClose.addEventListener('click', () => this.closeWelcomeAnnouncement());
    this.onPanelVisibilityChange(true);
  }

  closeWelcomeAnnouncement() {
    if (!this.welcomeAnnouncement) return;
    this.welcomeAnnouncement.remove();
    this.welcomeAnnouncement = null;
    this.welcomeAnnouncementFrame = null;
    this.welcomeAnnouncementBackdrop = null;
    this.welcomeAnnouncementImage = null;
    this.welcomeAnnouncementClose = null;
    this.onPanelVisibilityChange(false);
  }

  getSelectedSkin() {
    return this.gameScene?.skinManager?.getSelectedDefinition?.() || CHARACTER_SKINS[DEFAULT_CHARACTER_SKIN];
  }

  showAchievementToast(achievement) {
    if (!this.root || !achievement) return;
    if (this.achievementToastTimer) clearTimeout(this.achievementToastTimer);
    this.achievementToast?.remove();
    const toast = element('div', 'html-game-ui__achievement-toast');
    toast.append(element('strong', '', 'CONQUISTA DESBLOQUEADA'), element('span', '', achievement.name || 'Nova conquista'));
    this.root.append(toast);
    this.achievementToast = toast;
    this.achievementToastTimer = setTimeout(() => {
      toast.remove();
      if (this.achievementToast === toast) this.achievementToast = null;
      this.achievementToastTimer = null;
    }, 3200);
  }

  refresh() {
    if (!this.root) return;
    const skin = this.getSelectedSkin();
    const portrait = skin?.portrait ? asset(skin.portrait) : '';
    if (portrait && portrait !== this.lastPortrait) {
      this.portraitImage.src = portrait;
      this.lastPortrait = portrait;
    }
    if (this.portraitButton.hidden !== !portrait) this.portraitButton.hidden = !portrait;
    if (!portrait && this.portraitFallback.hidden) this.portraitFallback.hidden = false;
    this.refreshCombatControls();
    this.activePanel?.refresh?.();
  }

  async refreshPackageOffer() {
    if (!PACKAGE_OFFER_ENABLED) {
      if (this.packageOffer) this.packageOffer.hidden = true;
      this.closePackageDetails();
      return null;
    }
    if (!this.packageOffer || this.packageOfferRequest || this.packageOfferDismissed || document.visibilityState === 'hidden') return this.packageOfferRequest;
    const cloud = globalThis.colecionadorCloudSync;
    if (Math.max(1, Math.floor(Number(this.gameScene?.player?.level) || 1)) < 20 ||
        !cloud?.user || !cloud?.account) {
      this.packageOffer.hidden = true;
      return null;
    }
    this.packageOffer.hidden = true;
    this.packageOffer.disabled = true;
    this.packageOfferStatus.textContent = 'Toque para ver o pacote';
    this.packageOfferRequest = (async () => {
      try {
        const status = await cloud.requestPackageStatus();
        this.packageOffer.dataset.status = status.status;
        if (status.status === 'granted') {
          this.packageOffer.hidden = true;
          this.packageOfferStatus.textContent = 'Compra confirmada';
          await cloud.requestAccount();
          this.gameScene?.applyProtectedState?.();
        } else if (status.status === 'pending') {
          this.packageOfferTitle.textContent = 'PAGAMENTO PENDENTE';
          this.packageOfferStatus.textContent = 'Pagamento pendente · toque para continuar';
          this.packageDetailsBuy.textContent = 'CONTINUAR PAGAMENTO';
        } else if (status.status === 'locked') {
          this.packageOffer.hidden = true;
        } else if (status.status === 'unavailable') {
          this.packageOffer.hidden = true;
        } else {
          this.packageOfferTitle.textContent = 'PACOTE PROMOCIONAL';
          this.packageOfferStatus.textContent = 'Toque para ver o pacote';
          this.packageDetailsBuy.textContent = 'COMPRAR PACOTE';
        }
        this.packageOffer.hidden = ['granted', 'unavailable', 'locked'].includes(status.status);
        this.packageDetailsBuy.disabled = status.status === 'granted';
      } catch (error) {
        this.packageOffer.dataset.status = 'error';
        this.packageOffer.hidden = true;
        this.closePackageDetails();
      } finally {
        this.packageOffer.disabled = ['granted', 'unavailable'].includes(this.packageOffer.dataset.status);
        this.packageOfferRequest = null;
      }
    })();
    return this.packageOfferRequest;
  }
  openPackageDetails() {
    if (this.packageOffer?.hidden || this.packageOffer?.disabled) return;
    this.packageDetails.hidden = false;
    this.packageDetailsBuy.disabled = false;
    this.packageDetailsStatus.textContent = this.packageOffer.dataset.status === 'pending'
      ? 'Existe um pagamento pendente para este pacote.'
      : '';
  }

  closePackageDetails() {
    if (this.packageDetails) this.packageDetails.hidden = true;
  }

  async activatePackageOffer() {
    if (this.packageOffer?.disabled) return;
    const cloud = globalThis.colecionadorCloudSync;
    if (!cloud?.user || cloud.user.isAnonymous) { this.packageOfferStatus.textContent = 'Entre com Google para comprar'; return; }
    this.packageOffer.disabled = true;
    this.packageDetailsBuy.disabled = true;
    this.packageDetailsStatus.textContent = 'Preparando pagamento...';
    try {
      const result = await cloud.createPackageOrder();
      if (result.status === 'granted') return this.refreshPackageOffer();
      if (!result.checkoutUrl || !result.checkoutUrl.startsWith('https://www.mercadopago.')) throw new Error('O Mercado Pago não retornou um endereço válido.');
      globalThis.location.assign(result.checkoutUrl);
    } catch (error) {
      this.packageDetailsStatus.textContent = error.message || 'Não foi possível iniciar o pagamento';
      this.packageDetailsBuy.disabled = false;
      this.packageOffer.disabled = false;
    }
  }

  refreshCombatControls() {
    const game = this.gameScene;
    if (!game || !this.skillButtons) return;
    const now = game.gameplaySimulation?.getTime?.() ?? game.time?.now ?? 0;
    const player = game.player;
    const slots = game.abilityRuntime?.getActiveAbilitySlots?.(now) || [null, null, null];
    const target = game.combatDirector?.target?.alive
      ? game.combatDirector.target
      : game.combatDirector?.selectTarget?.(now);
    this.skillButtons.forEach((entry, index) => {
      const slot = slots[index] || null;
      const button = entry.button;
      if (slot?.instanceId !== entry.instanceId) {
        entry.instanceId = slot?.instanceId || null;
        button.dataset.instanceId = entry.instanceId || '';
      }
      if (slot?.icon && slot.icon !== entry.icon) {
        entry.icon = slot.icon;
        entry.image.src = asset(slot.icon);
      } else if (!slot?.icon && entry.icon) {
        entry.icon = '';
        entry.image.removeAttribute('src');
      }
      button.classList.toggle('html-game-ui__skill-button--empty', !slot);
      button.classList.toggle('html-game-ui__skill-button--cooldown', Boolean(slot?.remainingMs > 0));
      const remaining = slot?.remainingMs || 0;
      const duration = Math.max(1, slot?.cooldownMs || 1);
      const cooldownProgress = Math.max(0, Math.min(1, 1 - remaining / duration));
      entry.cooldown.hidden = !slot || remaining <= 0;
      entry.cooldown.textContent = '';
      entry.cooldown.style.setProperty('--cooldown-progress', String(cooldownProgress));
      const canUse = Boolean(slot && player?.alive && player.energy >= slot.energyCost &&
        (!slot.requiresTarget || target?.alive) && remaining <= 0);
      button.disabled = !canUse;
      entry.autoEnabled = slot?.autoEnabled !== false;
      entry.autoToggle.hidden = !slot;
      entry.autoToggle.disabled = !slot;
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--enabled', Boolean(slot?.autoEnabled));
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--disabled', Boolean(slot && !slot.autoEnabled));
      entry.autoToggle.setAttribute('aria-label', slot
        ? (slot.autoEnabled ? 'Desativar ativação automática de ' : 'Ativar ativação automática de ') + slot.name
        : 'Ativação automática indisponível');
      entry.autoToggle.title = slot ? 'Automático: ' + (slot.autoEnabled ? 'ligado' : 'desligado') : '';
      button.setAttribute('aria-label', slot
        ? slot.name + ' — ' + slot.cardName + (remaining > 0 ? ', recarga ' + Math.ceil(remaining / 1000) + ' segundos' : ', ' + (canUse ? 'pronta' : 'indisponível'))
        : 'Espaço de habilidade ' + (index + 1) + ' vazio');
      button.title = slot ? slot.name : 'Espaço vazio';
    });
    const quickSlots = game.getQuickPotionSlots?.() || [null, null, null];
    const quickAutoEnabled = game.getQuickPotionAutoEnabled?.() || [true, true, true];
    const potionCooldown = game.getQuickPotionCooldown?.(now) || { remainingMs: 0, cooldownMs: 5000, progress: 1, ready: true };
    this.potionSlots.forEach((entry, index) => {
      const itemId = quickSlots[index] || null;
      const item = itemId ? ITEM_CATALOG[itemId] : null;
      const quantity = itemId ? game.itemInventory?.getQuantity(itemId) || 0 : 0;
      entry.itemId = item && quantity > 0 ? itemId : null;
      entry.button.classList.toggle('html-game-ui__skill-button--empty', !entry.itemId);
      if (entry.itemId && item.iconAsset) {
        const icon = asset(item.iconAsset);
        if (entry.image.getAttribute('src') !== icon) entry.image.src = icon;
      } else {
        entry.image.removeAttribute('src');
      }
      entry.quantity.textContent = entry.itemId ? '' : '+';
      entry.quantity.hidden = Boolean(entry.itemId);
      const remaining = potionCooldown.remainingMs || 0;
      const cooldownProgress = Math.max(0, Math.min(1, potionCooldown.progress ?? 1));
      entry.button.classList.toggle('html-game-ui__skill-button--cooldown', Boolean(entry.itemId && remaining > 0));
      entry.cooldown.hidden = !entry.itemId || remaining <= 0;
      entry.cooldown.style.setProperty('--cooldown-progress', String(cooldownProgress));
      entry.button.disabled = !entry.itemId || remaining > 0;
      entry.autoEnabled = quickAutoEnabled[index] !== false;
      const supportsAutomaticUse = Boolean(entry.itemId && getItemEffects(item).some(effect => effect?.type === 'restore-resource'));
      entry.autoToggle.hidden = !supportsAutomaticUse;
      entry.autoToggle.disabled = !supportsAutomaticUse;
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--enabled', Boolean(entry.autoEnabled));
      entry.autoToggle.classList.toggle('html-game-ui__skill-auto-toggle--disabled', Boolean(!entry.autoEnabled));
      entry.autoToggle.setAttribute('aria-label', entry.itemId
        ? (entry.autoEnabled ? 'Desativar uso automático de ' : 'Ativar uso automático de ') + item.name
        : 'Uso automático indisponível');
      entry.autoToggle.title = entry.itemId ? 'Uso automático: ' + (entry.autoEnabled ? 'ligado' : 'desligado') : '';
      entry.button.setAttribute('aria-label', entry.itemId
        ? item.name + '. Toque para usar manualmente.'
        : 'Espaço de poção vazio. Equipe pelo inventário.');
      entry.button.title = entry.itemId ? item.name + ' — usar' : 'Equipe pelo inventário';
    });
    const cooldown = game.combatResolver?.getPlayerAttackCooldown?.(now) || { remainingMs: 0, durationMs: 0, progress: 1, ready: true };
    const remaining = cooldown.remainingMs || 0;
    const progress = Math.max(0, Math.min(1, cooldown.progress ?? 1));
    this.autoAttackStatus.style.background = 'conic-gradient(#e9b95f ' + (progress * 100) + '%, rgba(35,22,18,.94) 0)';
    this.autoAttackStatus.setAttribute('aria-label', remaining > 0
      ? 'Autoataque em recarga por ' + (remaining / 1000).toFixed(1) + ' segundos'
      : 'Autoataque pronto');
  }

  openPotionPicker(slotIndex) {
    if (!this.potionPicker || !this.gameScene) return;
    this.potionPicker.replaceChildren();
    const heading = element('div', 'html-game-ui__potion-picker-title', 'ESCOLHER CONSUMÍVEL');
    this.potionPicker.append(heading);
    const available = Object.values(ITEM_CATALOG).filter(item =>
      isUsableItem(item) &&
      (this.gameScene.itemInventory?.getQuantity(item.id) || 0) > 0
    );
    for (const item of available) {
      const option = element('button', 'html-game-ui__potion-option');
      option.type = 'button';
      const icon = element('img', 'html-game-ui__potion-option-icon');
      icon.src = asset(item.iconAsset);
      icon.alt = '';
      icon.draggable = false;
      const label = element('span', 'html-game-ui__potion-option-label', item.name);
      const count = element('span', 'html-game-ui__potion-option-count', '×' + this.gameScene.itemInventory.getQuantity(item.id));
      option.append(icon, label, count);
      option.addEventListener('pointerdown', event => event.stopPropagation());
      option.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        this.gameScene.setQuickPotionSlot(slotIndex, item.id);
        this.closePotionPicker();
        this.refreshCombatControls();
      });
      this.potionPicker.append(option);
    }
    if (!available.length) this.potionPicker.append(element('p', 'html-game-ui__potion-picker-empty', 'Nenhuma unidade disponível para equipar neste espaço.'));
    const clear = element('button', 'html-game-ui__potion-clear', 'REMOVER DO ESPAÇO');
    clear.type = 'button';
    clear.addEventListener('pointerdown', event => event.stopPropagation());
    clear.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.gameScene.setQuickPotionSlot(slotIndex, null);
      this.closePotionPicker();
      this.refreshCombatControls();
    });
    this.potionPicker.append(clear);
    const rootRect = this.combatControls.getBoundingClientRect();
    const slotRect = this.potionSlots[slotIndex]?.container.getBoundingClientRect();
    if (rootRect.width > 0 && rootRect.height > 0 && slotRect?.width > 0) {
      const pickerWidth = Math.min(220, rootRect.width - 24);
      const right = slotRect.right - rootRect.left + 10;
      const left = right + pickerWidth <= rootRect.width - 8
        ? right
        : Math.max(8, slotRect.left - rootRect.left - pickerWidth - 10);
      const top = Math.min(Math.max(8, slotRect.top - rootRect.top), Math.max(8, rootRect.height - 300));
      this.potionPicker.style.left = left + 'px';
      this.potionPicker.style.top = top + 'px';
      this.potionPicker.style.bottom = 'auto';
      this.potionPicker.style.width = pickerWidth + 'px';
    }
    this.potionPicker.hidden = false;
  }

  closePotionPicker() {
    if (!this.potionPicker) return;
    this.potionPicker.hidden = true;
    this.potionPicker.replaceChildren();
  }

  loadHudPositions() {
    try {
      const saved = JSON.parse(localStorage.getItem('harem-paradise-hud-layout-v2') || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
      return Object.fromEntries(Object.entries(saved).filter(([, point]) =>
        point && Number.isFinite(point.x) && Number.isFinite(point.y) &&
        point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1
      ));
    } catch {
      return {};
    }
  }

  saveHudPositions() {
    try {
      localStorage.setItem('harem-paradise-hud-layout-v2', JSON.stringify(this.hudPositions));
    } catch {
      // O HUD continua utilizável mesmo quando o armazenamento do navegador está indisponível.
    }
  }

  resetHudPositions() {
    if (this.hudDragState?.timer) clearTimeout(this.hudDragState.timer);
    this.hudDragState?.node?.classList.remove('html-game-ui__hud-control--dragging');
    this.hudDragState = null;
    this.hudPositions = {};
    let persisted = true;
    try {
      localStorage.removeItem('harem-paradise-hud-layout-v2');
      localStorage.removeItem('harem-paradise-hud-layout-v1');
    } catch {
      persisted = false;
    }
    this.combatControls?.querySelectorAll('[data-hud-control]').forEach(node => {
      node.style.removeProperty('left');
      node.style.removeProperty('top');
      node.style.removeProperty('right');
      node.style.removeProperty('bottom');
    });
    this.layout();
    return persisted;
  }

  beginHudControlDrag(event) {
    const node = event.target?.closest?.('[data-hud-control]');
    if (!node || this.activePanel || event.button > 0) return;
    const rootRect = this.combatControls.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    if (!rootRect.width || !rootRect.height || !rect.width || !rect.height) return;
    if (this.hudDragState?.timer) clearTimeout(this.hudDragState.timer);
    const state = {
      node, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top,
      width: rect.width, height: rect.height, dragging: false, timer: null
    };
    state.timer = setTimeout(() => {
      if (this.hudDragState !== state) return;
      state.dragging = true;
      state.node.classList.add('html-game-ui__hud-control--dragging');
      this.moveHudControlTo(state, state.startX, state.startY);
    }, 380);
    this.hudDragState = state;
  }

  moveHudControlTo(state, clientX, clientY) {
    const rootRect = this.combatControls.getBoundingClientRect();
    const maxLeft = Math.max(0, rootRect.width - state.width);
    const maxTop = Math.max(0, rootRect.height - state.height);
    const left = Math.min(maxLeft, Math.max(0, clientX - rootRect.left - state.offsetX));
    const top = Math.min(maxTop, Math.max(0, clientY - rootRect.top - state.offsetY));
    state.node.style.left = left + 'px';
    state.node.style.top = top + 'px';
    state.node.style.right = 'auto';
    state.node.style.bottom = 'auto';
  }

  moveHudControlDrag(event) {
    const state = this.hudDragState;
    if (!state || event.pointerId !== state.pointerId) return;
    const distance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
    if (!state.dragging && distance > 9) {
      clearTimeout(state.timer);
      this.hudDragState = null;
      return;
    }
    if (!state.dragging) return;
    event.preventDefault();
    this.moveHudControlTo(state, event.clientX, event.clientY);
  }

  endHudControlDrag(event) {
    const state = this.hudDragState;
    if (!state || event.pointerId !== state.pointerId) return;
    clearTimeout(state.timer);
    if (state.dragging) {
      const rootRect = this.combatControls.getBoundingClientRect();
      const rect = state.node.getBoundingClientRect();
      const maxLeft = Math.max(1, rootRect.width - rect.width);
      const maxTop = Math.max(1, rootRect.height - rect.height);
      this.hudPositions[state.node.dataset.hudControl] = {
        x: Math.min(1, Math.max(0, rect.left - rootRect.left) / maxLeft),
        y: Math.min(1, Math.max(0, rect.top - rootRect.top) / maxTop)
      };
      state.node.classList.remove('html-game-ui__hud-control--dragging');
      this.saveHudPositions();
      this.suppressHudClickUntil = Date.now() + 500;
    } else if (state.node.dataset.hudControl?.startsWith('potion-')) {
      const releasedNode = document.elementFromPoint?.(event.clientX, event.clientY);
      const releasedOnSameControl = releasedNode?.closest?.('[data-hud-control]') === state.node;
      const index = Number(state.node.dataset.hudControl.slice('potion-'.length)) - 1;
      const entry = this.potionSlots?.[index];
      if (releasedOnSameControl && entry && !entry.itemId) {
        this.suppressHudClickUntil = Date.now() + 500;
        this.openPanel('inventory');
      }
    }
    this.hudDragState = null;
  }

  layout() {
    if (!this.root || !this.scene) return;
    this.portraitButton.style.top = 'max(8px, env(safe-area-inset-top))';
    this.portraitButton.style.bottom = 'auto';
    const rootRect = this.combatControls.getBoundingClientRect();
    if (!rootRect.width || !rootRect.height) return;
    this.combatControls.querySelectorAll('[data-hud-control]').forEach(node => {
      const saved = this.hudPositions[node.dataset.hudControl];
      if (!saved) return;
      const rect = node.getBoundingClientRect();
      const width = rect.width || 46;
      const height = rect.height || 46;
      node.style.left = Math.round(saved.x * Math.max(0, rootRect.width - width)) + 'px';
      node.style.top = Math.round(saved.y * Math.max(0, rootRect.height - height)) + 'px';
      node.style.right = 'auto';
      node.style.bottom = 'auto';
    });
  }

  isUiPointer(x, y) {
    if (this.activePanel) return true;
    if (!this.scene) return false;
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const containerRect = this.root?.getBoundingClientRect?.();
    const toClientPoint = () => ({
      x: containerRect.left + x * containerRect.width / width,
      y: containerRect.top + y * containerRect.height / height
    });
    const point = containerRect?.width > 0 && containerRect?.height > 0 ? toClientPoint() : null;
    const inside = node => {
      if (!node || node.hidden || !point) return false;
      const rect = node.getBoundingClientRect?.();
      return Boolean(rect?.width > 0 && rect?.height > 0 &&
        point.x >= rect.left && point.x <= rect.right &&
        point.y >= rect.top && point.y <= rect.bottom);
    };
    const combatTargets = [
      this.autoAttackStatus,
      this.potionPicker,
      ...this.skillButtons.flatMap(entry => [entry.container, entry.button, entry.autoToggle]),
      ...this.potionSlots.flatMap(entry => [entry.container, entry.button, entry.autoToggle])
    ];
    if (inside(this.portraitButton) || inside(this.albumButton) || combatTargets.some(inside)) return true;
    if (!point && this.portraitButton && !this.portraitButton.hidden) {
      const centerX = 8 + 34;
      if (Math.abs(x - centerX) <= 36 && y >= 8 && y <= 100) return true;
    }
    return false;
  }

  openPanel(key, { pushHistory = true, waifuSlot = null, page = 0, waifuCard = null } = {}) {
    getPanelDefinition(key);
    const previousPanel = this.activePanel;
    const previousKey = previousPanel?.key;
    if (pushHistory && previousPanel && previousKey !== key) {
      this.panelHistory.push({ key: previousKey, page: previousPanel.page, waifuSlot: previousPanel.waifuSlot, waifuCard: previousPanel.waifuCard });
    }
    // Troca atômica: substituir o conteúdo não fecha nem reabre o modal.
    this.closePanel({ clearHistory: false, notifyVisibility: false });
    const shade = element('div', 'html-game-ui__shade' + (key === 'shop' ? ' html-game-ui__shade--shop' : '') + (key === 'album' ? ' html-game-ui__shade--album' : ''));
    shade.addEventListener('pointerdown', event => {
      if (event.target === shade) this.closePanel();
      event.stopPropagation();
    });
    const skin = this.getSelectedSkin();
    const panel = new HtmlPanel(this, key, skin, { waifuSlot, page, waifuCard });
    this.activePanel = panel;
    // Painéis modais ocupam a tela inteira: ocultar as habilidades da HUD
    // evita que os ícones de combate apareçam sobre o perfil/menu.
    this.closePotionPicker();
    this.combatControls.hidden = true;
    shade.append(panel.node);
    this.root.append(shade);
    // Every replacement is a modal ownership boundary: discard world pointers even when a panel was already open.
    this.onPanelVisibilityChange(true);
    panel.refresh();
  }

  goBackPanel() {
    const previousPanel = this.panelHistory.pop();
    if (previousPanel) {
      this.openPanel(previousPanel.key, { pushHistory: false, waifuSlot: previousPanel.waifuSlot, page: previousPanel.page, waifuCard: previousPanel.waifuCard });
      return;
    }
    this.closePanel();
  }

  closePanel({ clearHistory = true, notifyVisibility = true } = {}) {
    if (!this.root) return;
    const hadActivePanel = Boolean(this.activePanel);
    this.activePanel?.destroy();
    this.activePanel = null;
    this.combatControls.hidden = false;
    if (clearHistory) this.panelHistory.clear();
    this.root?.querySelector('.html-game-ui__shade')?.remove();
    if (hadActivePanel && notifyVisibility) this.onPanelVisibilityChange(false);
  }

  destroy() {
    if (!this.root) return;
    this.scene?.scale?.off('resize', this.handleViewportResize);
    globalThis.removeEventListener('focus', this.handlePackageOfferRefresh);
    globalThis.removeEventListener('colecionador:cloud-account', this.handleCloudAccountChange);
    globalThis.removeEventListener('colecionador:mailbox-updated', this.handleMailboxUpdated);
    this.gameScene?.events?.off('player-level-up', this.handlePlayerLevelUp);
    this.gameScene?.events?.off('achievement:unlocked', this.handleAchievementUnlocked);
    if (this.achievementToastTimer) clearTimeout(this.achievementToastTimer);
    this.achievementToast?.remove();
    document.removeEventListener('visibilitychange', this.handlePackageOfferRefresh);
    if (this.hudDragState?.timer) clearTimeout(this.hudDragState.timer);
    document.removeEventListener('pointermove', this.handleHudPointerMove);
    document.removeEventListener('pointerup', this.handleHudPointerUp);
    document.removeEventListener('pointercancel', this.handleHudPointerUp);
    this.combatControls?.removeEventListener('pointerdown', this.handleHudPointerDown, true);
    this.combatControls?.removeEventListener('click', this.handleHudClickCapture, true);
    this.closePanel();
    this.portraitButton?.remove();
    this.albumButton?.remove();
    this.achievementToast?.remove();
    this.packageOffer?.remove();
    this.packageDetails?.remove();
    this.packageDetails = null;
    this.packageOfferClose = null;
    this.packageOfferAction = null;
    this.combatControls?.remove();
    this.root?.remove();
    this.root = null;
    this.portraitButton = null;
    this.albumButton = null;
    this.portraitImage = null;
    this.combatControls = null;
    this.skillButtons = null;
    this.skillColumn = null;
    this.combatCluster = null;
    this.potionSlots = null;
    this.potionPicker = null;
    this.potionRow = null;
    this.autoAttackStatus = null;
    this.gameScene = null;
    this.onPanelVisibilityChange = null;
    this.scene = null;
  }
}
