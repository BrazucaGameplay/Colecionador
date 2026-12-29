import './styles/start-screen.css';

export default class StartScreen {
  constructor({ cloudAccount, loadingScreen, onContinue }) {
    this.cloudAccount = cloudAccount;
    this.loadingScreen = loadingScreen;
    this.onContinue = onContinue;
    this.root = document.getElementById('start-screen');
    this.accountLabel = document.getElementById('start-screen-account');
    this.createButton = document.getElementById('start-create-account');
    this.loginButton = document.getElementById('start-login-account');
    this.switchButton = document.getElementById('start-switch-account');
    this.guestButton = document.getElementById('start-guest-account');
    this.welcomeToast = document.getElementById('welcome-toast');
    this.welcomeName = document.getElementById('welcome-name');
    this.busy = false;
    this.started = false;
    this.pendingWelcomeName = '';

    this.createButton?.addEventListener('click', () => this.run('create'));
    this.loginButton?.addEventListener('click', () => this.run('login'));
    this.switchButton?.addEventListener('click', () => this.switchAccount());
    this.guestButton?.addEventListener('click', () => this.runGuest());
    this.onAccountChange = () => this.refresh();
    this.onGameReady = () => this.showWelcome();
    this.onWelcomeAnimationEnd = event => {
      if (event.target === this.welcomeToast) this.welcomeToast.classList.remove('is-visible');
    };
    window.addEventListener('colecionador:cloud-account', this.onAccountChange);
    window.addEventListener('colecionador:game-ready', this.onGameReady);
    this.welcomeToast?.addEventListener('animationend', this.onWelcomeAnimationEnd);
    this.refresh();
  }

  refresh() {
    const user = this.cloudAccount.user;
    if (this.accountLabel) {
      const label = user?.isAnonymous ? 'Sessão temporária' : user?.email ? 'Google: ' + user.email : '';
      this.accountLabel.hidden = !label;
      this.accountLabel.textContent = label;
    }
    if (this.switchButton) this.switchButton.hidden = !user;
    if (this.guestButton) this.guestButton.hidden = Boolean(user && !user.isAnonymous);
    this.setBusy(this.busy);
  }

  onAuthReady() {
    this.refresh();
    if (this.cloudAccount.user && this.cloudAccount.account?.state) {
      this.continueGame();
      return;
    }

    this.root?.classList.add('is-visible');
    this.loadingScreen.hide();
  }

  setBusy(value) {
    this.busy = value;
    for (const button of [this.createButton, this.loginButton, this.switchButton, this.guestButton]) {
      if (button) button.disabled = value || !this.cloudAccount.auth;
    }
    if (this.root) this.root.setAttribute('aria-busy', String(value));
  }

  async run(mode) {
    if (this.busy) return;
    this.setBusy(true);
    this.loadingScreen.show(mode === 'create' ? 'Preparando sua nova conta...' : 'Verificando sua conta...');
    const authenticated = await this.cloudAccount.signIn(mode);
    this.setBusy(false);
    this.refresh();
    if (authenticated) {
      this.continueGame();
    } else {
      this.loadingScreen.hide();
    }
  }

  async runGuest() {
    if (this.busy) return;
    this.setBusy(true);
    this.loadingScreen.show('Criando sua sessão temporária...');
    const authenticated = await this.cloudAccount.signInAsGuest();
    this.setBusy(false);
    this.refresh();
    if (authenticated) {
      this.continueGame();
    } else {
      this.loadingScreen.hide();
    }
  }

  async switchAccount() {
    if (this.busy) return;
    this.setBusy(true);
    const signedOut = await this.cloudAccount.signOut();
    this.setBusy(false);
    this.refresh();
    if (signedOut) this.loadingScreen.hide();
  }

  getWelcomeName() {
    const user = this.cloudAccount.user;
    if (user?.isAnonymous) return 'Aventureiro';
    const displayName = user?.displayName?.trim();
    if (displayName) return displayName.split(/\s+/)[0];
    const emailName = user?.email?.split('@')[0];
    return emailName || 'Aventureiro';
  }

  continueGame() {
    if (this.started || !globalThis.colecionadorCloudAccount?.uid || !globalThis.colecionadorCloudAccount?.state) return;
    this.started = true;
    this.pendingWelcomeName = this.getWelcomeName();
    this.root?.classList.remove('is-visible');
    this.root?.classList.add('is-hidden');
    this.onContinue?.();
  }

  showWelcome() {
    if (!this.pendingWelcomeName || !this.welcomeToast || !this.welcomeName) return;
    this.welcomeName.textContent = this.pendingWelcomeName;
    this.pendingWelcomeName = '';
    this.welcomeToast.classList.remove('is-visible');
    void this.welcomeToast.offsetWidth;
    this.welcomeToast.classList.add('is-visible');
  }

  hide() {
    this.root?.classList.remove('is-visible');
    this.root?.classList.add('is-hidden');
  }

  destroy() {
    window.removeEventListener('colecionador:cloud-account', this.onAccountChange);
    window.removeEventListener('colecionador:game-ready', this.onGameReady);
    this.welcomeToast?.removeEventListener('animationend', this.onWelcomeAnimationEnd);
  }
}
