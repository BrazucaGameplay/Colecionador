const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAqPOEd46DbwvOzDZ1G0eec758LeOl20as",
  authDomain: "colecionador-1dfdb.firebaseapp.com",
  projectId: "colecionador-1dfdb",
  storageBucket: "colecionador-1dfdb.firebasestorage.app",
  messagingSenderId: "866802838280",
  appId: "1:866802838280:web:f6c9cb846cba755cea9abd"
};

const API_BASE_URL = "https://colecionador-api.tec-luan-lisboa.workers.dev";

export default class CloudAccount {
  constructor() {
    this.status = document.getElementById("cloud-account-status");
    this.signInButton = document.getElementById("cloud-account-signin");
    this.signOutButton = document.getElementById("cloud-account-signout");
    this.auth = null;
    this.user = null;
    this.account = null;
    this.signInButton?.addEventListener("click", () => this.signIn());
    this.signOutButton?.addEventListener("click", () => this.signOut());
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  async start() {
    if (!globalThis.firebase?.auth || !globalThis.firebase?.initializeApp) {
      this.setStatus("Login Google indisponível");
      return;
    }

    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
      this.auth = app.auth();
      this.auth.useDeviceLanguage();
      await this.auth.getRedirectResult();
      this.auth.onAuthStateChanged(user => {
        this.user = user;
        this.updateControls();
        if (user) this.loadCloudAccount(user).catch(error => {
          console.error("[CloudAccount] Falha ao carregar conta:", error);
          this.setStatus("Google conectado · nuvem indisponível");
        });
        else {
          this.account = null;
          globalThis.colecionadorCloudAccount = null;
          this.setStatus("Conta não conectada");
          globalThis.dispatchEvent(new CustomEvent("colecionador:cloud-account", { detail: { user: null, account: null } }));
        }
      });
    } catch (error) {
      console.error("[CloudAccount] Falha ao iniciar Firebase:", error);
      this.setStatus("Falha na autenticação");
    }
  }

  updateControls() {
    if (this.signInButton) {
      this.signInButton.hidden = Boolean(this.user);
      this.signInButton.disabled = !this.auth;
    }
    if (this.signOutButton) this.signOutButton.style.display = this.user ? "inline-block" : "none";
  }

  async signIn() {
    if (!this.auth) return;
    this.signInButton.disabled = true;
    this.setStatus("Abrindo Google...");
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope("email");
      await this.auth.signInWithRedirect(provider);
    } catch (error) {
      console.error("[CloudAccount] Falha no login Google:", error);
      this.setStatus("Não foi possível entrar com Google");
      this.signInButton.disabled = false;
    }
  }

  async signOut() {
    if (!this.auth) return;
    try {
      await this.auth.signOut();
    } catch (error) {
      console.error("[CloudAccount] Falha ao sair:", error);
      this.setStatus("Não foi possível sair da conta");
    }
  }

  async loadCloudAccount(user) {
    this.setStatus("Conectando à nuvem...");
    const token = await user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/state", {
      method: "GET",
      headers: { authorization: "Bearer " + token }
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || !result.account) {
      throw new Error(result.error || "A API não retornou o estado da conta.");
    }

    this.account = result.account;
    globalThis.colecionadorCloudAccount = {
      uid: user.uid,
      email: user.email || null,
      state: result.account.state,
      revision: result.account.revision,
      updatedAt: result.account.updatedAt
    };
    this.setStatus(user.email ? user.email + " · nuvem conectada" : "Google · nuvem conectada");
    globalThis.dispatchEvent(new CustomEvent("colecionador:cloud-account", {
      detail: { user, account: globalThis.colecionadorCloudAccount }
    }));
  }
}
