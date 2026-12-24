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
    this.continueButton = document.getElementById('start-continue');
    this.switchButton = document.getElementById('start-switch-account');
    this.busy = false;

    this.createButton?.addEventListener('click', () => this.run('create'));
    this.loginButton?.addEventListener('click', () => this.run('login'));
    this.continueButton?.addEventListener('click', () => this.continueGame());
    this.switchButton?.addEventListener('click', () => this.switchAccount());
    this.onAccountChange = () => this.refresh();
    window.addEventListener('colecionador:cloud-account', this.onAccountChange);
    this.refresh();
  }

  refresh() {
    const user = this.cloudAccount.user;
    const account = this.cloudAccount.account;
    const hasAccount = Boolean(user && account?.state);
    if (this.accountLabel) {
      this.accountLabel.textContent = user?.email
        ? (hasAccount ? 'Conta conectada: ' : 'Google selecionado: ') + user.email
        : '';
    }
    if (this.continueButton) this.continueButton.hidden = !hasAccount;
    if (this.switchButton) this.switchButton.hidden = !user;
    this.setBusy(this.busy);
  }

  setBusy(value) {
    this.busy = value;
    for (const button of [this.createButton, this.loginButton, this.continueButton, this.switchButton]) {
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

  async switchAccount() {
    if (this.busy) return;
    this.setBusy(true);
    const signedOut = await this.cloudAccount.signOut();
    this.setBusy(false);
    this.refresh();
    if (signedOut) this.loadingScreen.hide();
  }

  continueGame() {
    if (!globalThis.colecionadorCloudAccount?.uid || !globalThis.colecionadorCloudAccount?.state) return;
    this.root?.classList.add('is-hidden');
    this.onContinue?.();
  }

  hide() {
    this.root?.classList.add('is-hidden');
  }

  destroy() {
    window.removeEventListener('colecionador:cloud-account', this.onAccountChange);
  }
}
