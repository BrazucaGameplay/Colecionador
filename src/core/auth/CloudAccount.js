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
    this.signingOut = false;
    this.conflicted = false;
    this.writeQueue = Promise.resolve(true);
    this.sessionBlocked = false;
    this.resolveReady = null;
    this.ready = new Promise(resolve => { this.resolveReady = resolve; });
    globalThis.colecionadorCloudSync = this;
    this.signInButton?.addEventListener("click", () => this.signIn());
    this.signOutButton?.addEventListener("click", () => this.signOut());
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  resolveInitialState() {
    if (!this.resolveReady) return;
    this.resolveReady();
    this.resolveReady = null;
  }

  dispatchAccountChange(notify = true) {
    const account = this.user && this.account ? {
      uid: this.user.uid,
      email: this.user.email || null,
      state: this.account.state,
      revision: this.account.revision,
      updatedAt: this.account.updatedAt
    } : null;
    globalThis.colecionadorCloudAccount = account;
    if (notify) {
      globalThis.dispatchEvent(new CustomEvent("colecionador:cloud-account", {
        detail: { user: this.user, account }
      }));
    }
  }

  async start() {
    if (!globalThis.firebase?.auth || !globalThis.firebase?.initializeApp) {
      this.setStatus("Login Google indisponível");
      this.resolveInitialState();
      return this.ready;
    }

    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
      this.auth = app.auth();
      this.auth.useDeviceLanguage();
      await this.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      this.auth.onAuthStateChanged(
        user => this.handleAuthState(user),
        error => {
          console.error("[CloudAccount] Falha ao observar autenticação:", error);
          this.setStatus("Falha na autenticação (" + (error.code || "erro") + ")");
          this.resolveInitialState();
        }
      );

      try {
        const redirectResult = await this.auth.getRedirectResult();
        if (redirectResult?.user) await this.handleAuthState(redirectResult.user);
      } catch (error) {
        console.error("[CloudAccount] Falha ao concluir redirecionamento Google:", error);
        this.setStatus("Falha no retorno Google (" + (error.code || "erro") + ")");
      }
    } catch (error) {
      console.error("[CloudAccount] Falha ao iniciar Firebase:", error);
      this.setStatus("Falha na autenticação");
      this.resolveInitialState();
    }
    return this.ready;
  }

  async handleAuthState(user) {
    const uid = user?.uid || null;
    if (this.authStateUid === uid && (uid === null || this.account || this.authStateLoading)) return;
    this.authStateUid = uid;
    this.user = user;
    this.updateControls();

    if (!user) {
      this.account = null;
      this.conflicted = false;
      this.setStatus("Conta não conectada");
      this.dispatchAccountChange();
      this.resolveInitialState();
      return;
    }

    this.authStateLoading = true;
    try {
      await this.loadCloudAccount(user);
    } catch (error) {
      console.error("[CloudAccount] Falha ao carregar conta:", error);
      this.account = null;
      this.setStatus("Google conectado · nuvem indisponível (" + (error.code || error.message || "erro") + ")");
      this.dispatchAccountChange();
    } finally {
      this.authStateLoading = false;
      this.resolveInitialState();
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
    if (this.signInButton) this.signInButton.disabled = true;
    this.setStatus("Abrindo Google...");
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope("email");
      const result = await this.auth.signInWithPopup(provider);
      if (result?.user) await this.handleAuthState(result.user);
    } catch (error) {
      console.error("[CloudAccount] Falha no login Google:", error);
      if (error.code === "auth/popup-blocked" || error.code === "auth/operation-not-supported-in-this-environment") {
        try {
          this.setStatus("Abrindo Google...");
          const provider = new firebase.auth.GoogleAuthProvider();
          provider.addScope("email");
          await this.auth.signInWithRedirect(provider);
          return;
        } catch (redirectError) {
          console.error("[CloudAccount] Falha no redirecionamento Google:", redirectError);
          error = redirectError;
        }
      }
      this.setStatus("Falha no Google (" + (error.code || error.message || "erro") + ")");
      if (this.signInButton) this.signInButton.disabled = false;
    }
  }

  async signOut() {
    if (!this.auth || this.signingOut) return false;
    this.signingOut = true;
    try {
      const saved = await this.writeQueue;
      if (saved === false || this.sessionBlocked) throw new Error("Há uma gravação não confirmada na nuvem.");
      await this.auth.signOut();
      this.conflicted = false;
      this.signingOut = false;
      return true;
    } catch (error) {
      console.error("[CloudAccount] Logout interrompido:", error);
      this.signingOut = false;
      this.setStatus("Logout bloqueado · sincronização não confirmada");
      return false;
    }
  }

  async requestAccount(user = this.user) {
    if (!user) throw new Error("Conta Google não conectada.");
    const token = await user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/state", {
      method: "GET",
      headers: { authorization: "Bearer " + token },
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || !result.account) {
      throw new Error(result.error || "A API não retornou o estado da conta.");
    }
    this.account = result.account;
    this.dispatchAccountChange();
    return this.account;
  }

  async loadCloudAccount(user) {
    this.setStatus("Conectando à nuvem...");
    await this.requestAccount(user);
    this.setStatus(user.email ? user.email + " · conta conectada" : "Google · conta conectada");
  }

  cancelPendingSave() {
    return true;
  }

  queueSave(state) {
    if (!this.user || !this.account || this.sessionBlocked || this.signingOut || !state) return false;
    let snapshot;
    try {
      snapshot = JSON.parse(JSON.stringify(state));
    } catch (error) {
      this.blockSession(error);
      return false;
    }
    this.writeQueue = this.writeQueue.then(async previous => {
      if (previous === false || this.sessionBlocked) return false;
      return this.writeCloudState(snapshot);
    }).catch(error => {
      this.blockSession(error);
      return false;
    });
    return true;
  }

  flushPendingSave() {
    return this.writeQueue;
  }

  blockSession(error) {
    if (this.sessionBlocked) return;
    this.sessionBlocked = true;
    console.error("[CloudAccount] Sessão bloqueada: progresso não confirmado na nuvem.", error);
    const message = "Conexão com o servidor perdida. O jogo foi bloqueado para proteger o progresso.";
    this.setStatus("Sessão bloqueada · conexão com a nuvem perdida");
    globalThis.dispatchEvent(new CustomEvent("colecionador:cloud-session-blocked", { detail: { message } }));
  }

  async executeCommand(type, payload = {}) {
    if (!this.user || !this.account || this.sessionBlocked || this.signingOut) {
      throw new Error("A conta não está disponível para operações protegidas.");
    }
    const previous = this.writeQueue;
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    this.writeQueue = previous.then(ok => ok === false ? false : gate).catch(() => false);
    try {
      const previousResult = await previous;
      if (previousResult === false || this.sessionBlocked) throw new Error("Há uma gravação anterior não confirmada.");
      const commandId = crypto.randomUUID();
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const token = await this.user.getIdToken();
        let response;
        let result;
        try {
          response = await fetch(API_BASE_URL + "/v1/commands", {
            method: "POST",
            headers: {
              authorization: "Bearer " + token,
              "content-type": "application/json"
            },
            body: JSON.stringify({
              commandId,
              type,
              expectedRevision: this.account.revision,
              payload
            }),
            cache: "no-store"
          });
          result = await response.json();
        } catch (error) {
          if (attempt < 2) continue;
          throw error;
        }
        if (response.status >= 500 && attempt < 2) continue;
        if (response.status === 409 && result.code === "REVISION_CONFLICT" && result.account) {
          this.account = result.account;
          this.dispatchAccountChange(false);
          if (attempt < 2) continue;
        } else if (response.status === 409) {
          if (result.account) {
            this.account = result.account;
            this.dispatchAccountChange(false);
          } else {
            await this.requestAccount(this.user);
          }
        }
        if (!response.ok || result.ok !== true || !result.account) {
          const error = new Error(result.error || "O servidor recusou a operação.");
          error.code = result.code || "COMMAND_REJECTED";
          error.status = response.status;
          throw error;
        }
        this.account = result.account;
        this.dispatchAccountChange(false);
        this.setStatus((this.user.email || "Google") + " · progresso confirmado na nuvem");
        return result.result;
      }
      throw Object.assign(new Error("O progresso mudou repetidamente em outro dispositivo."), { code: "REVISION_CONFLICT", status: 409 });

    } catch (error) {
      if (!Number.isInteger(error?.status)) this.blockSession(error);
      throw error;
    } finally {
      release?.(true);
    }
  }

  async writeCloudState(state) {
    if (!this.user || !this.account) return false;
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/state", {
      method: "POST",
      headers: {
        authorization: "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify({ expectedRevision: this.account.revision, state }),
      cache: "no-store"
    });
    const result = await response.json();

    if (response.status === 409 && result.account) {
      this.account = result.account;
      this.dispatchAccountChange(false);
      throw new Error("Conflito de revisão: o progresso mudou em outro dispositivo. Recarregue o jogo para carregar a versão atual da nuvem.");
    }

    if (!response.ok || result.ok !== true || !result.account) {
      throw new Error(result.error || "Não foi possível salvar o progresso na nuvem.");
    }

    this.account = result.account;
    this.dispatchAccountChange(false);
    this.setStatus((this.user.email || "Google") + " · progresso salvo na nuvem");
    return true;
  }
}
