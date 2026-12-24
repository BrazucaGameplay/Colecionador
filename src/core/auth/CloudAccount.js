const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAqPOEd46DbwvOzDZ1G0eec758LeOl20as",
  authDomain: "colecionador-1dfdb.firebaseapp.com",
  projectId: "colecionador-1dfdb",
  storageBucket: "colecionador-1dfdb.firebasestorage.app",
  messagingSenderId: "866802838280",
  appId: "1:866802838280:web:f6c9cb846cba755cea9abd"
};

const API_BASE_URL = "https://colecionador-api.tec-luan-lisboa.workers.dev";
const AUTH_READY_TIMEOUT_MS = 1800;

export default class CloudAccount {
  constructor() {
    this.status = document.getElementById("cloud-account-status");
    this.signInButton = document.getElementById("cloud-account-signin");
    this.signOutButton = document.getElementById("cloud-account-signout");
    this.auth = null;
    this.user = null;
    this.account = null;
    this.pendingState = null;
    this.saveTimer = null;
    this.syncing = false;
    this.activeSync = null;
    this.signingOut = false;
    this.conflicted = false;
    this.suspendQueue = false;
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
    if (this.saveTimer !== null) globalThis.clearTimeout(this.saveTimer);
    this.saveTimer = null;

    try {
      if (this.syncing && this.activeSync) {
        const activeSave = await this.activeSync;
        if (!activeSave && !this.conflicted) {
          throw new Error("A gravação pendente não foi confirmada.");
        }
      }

      if (this.pendingState && !this.conflicted) {
        const saved = await this.flushPendingSave();
        if (!saved) throw new Error("A gravação pendente não foi confirmada.");
      }

      const hadConflict = this.conflicted && Boolean(this.pendingState);
      await this.auth.signOut();
      this.cancelPendingSave();
      this.conflicted = false;
      this.signingOut = false;
      if (hadConflict) {
        this.setStatus("Sessão encerrada · progresso local preservado para sincronização posterior");
      }
      return true;
    } catch (error) {
      console.error("[CloudAccount] Logout interrompido para proteger o progresso:", error);
      this.signingOut = false;
      this.setStatus("Logout cancelado · não foi possível salvar na nuvem");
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

  hasProgress(state) {
    return Boolean(state && typeof state === "object" &&
      Object.keys(state).some(key => key !== "schemaVersion" && key !== "at"));
  }

  async reconcileLocalSave(saveManager, { waitMs = AUTH_READY_TIMEOUT_MS } = {}) {
    if (waitMs > 0) {
      await Promise.race([
        this.ready,
        new Promise(resolve => globalThis.setTimeout(resolve, waitMs))
      ]);
    }
    if (!this.user || !this.account || !saveManager) return { synced: false, reason: "account-unavailable" };
    if (saveManager.incompatible) return { synced: false, reason: "local-schema-incompatible" };

    const localState = saveManager.data || {};
    const cloudState = this.account.state || {};
    const hasLocal = this.hasProgress(localState) && !saveManager.corrupted;
    const hasCloud = this.hasProgress(cloudState);

    if (!hasCloud) {
      if (hasLocal) {
        const saved = await this.writeCloudState(localState);
        return { synced: saved, uploaded: saved };
      }
      return { synced: true, empty: true };
    }

    if (!hasLocal || saveManager.isNewSave || saveManager.corrupted) {
      this.cancelPendingSave();
      const restored = saveManager.restoreCloudState(cloudState);
      if (restored) this.setStatus((this.user.email || "Google") + " · progresso restaurado");
      return { synced: restored, restored };
    }

    if (JSON.stringify(localState) === JSON.stringify(cloudState)) {
      return { synced: true, unchanged: true };
    }

    if (Number(localState.at) >= Number(this.account.updatedAt)) {
      const saved = await this.writeCloudState(localState);
      return { synced: saved, uploaded: saved };
    }

    this.cancelPendingSave();
    const restored = saveManager.restoreCloudState(cloudState);
    if (restored) this.setStatus((this.user.email || "Google") + " · progresso da nuvem restaurado");
    return { synced: restored, restored };
  }

  cancelPendingSave() {
    if (this.saveTimer !== null) globalThis.clearTimeout(this.saveTimer);
    this.saveTimer = null;
    this.pendingState = null;
  }

  queueSave(state) {
    if (!this.user || !this.account || this.conflicted || this.suspendQueue || this.signingOut || !state) return false;
    try {
      this.pendingState = JSON.parse(JSON.stringify(state));
    } catch (error) {
      console.error("[CloudAccount] Não foi possível preparar o save para a nuvem:", error);
      return false;
    }
    if (this.saveTimer !== null) globalThis.clearTimeout(this.saveTimer);
    this.saveTimer = globalThis.setTimeout(() => {
      this.saveTimer = null;
      this.flushPendingSave();
    }, 1500);
    return true;
  }

  async flushPendingSave({ keepalive = false } = {}) {
    if (this.saveTimer !== null) globalThis.clearTimeout(this.saveTimer);
    this.saveTimer = null;

    if (this.syncing) {
      if (!this.activeSync) return false;
      const activeSave = await this.activeSync;
      if (!activeSave) return false;
      return this.pendingState ? this.flushPendingSave({ keepalive }) : true;
    }
    if (!this.pendingState || !this.user || !this.account || this.conflicted) return false;

    const state = this.pendingState;
    this.pendingState = null;
    this.syncing = true;
    const operation = (async () => {
      try {
        return await this.writeCloudState(state, { keepalive });
      } catch (error) {
        console.error("[CloudAccount] Falha ao sincronizar save:", error);
        this.setStatus((this.user?.email || "Google") + " · falha ao salvar na nuvem");
        if (!this.pendingState) this.pendingState = state;
        return false;
      } finally {
        this.syncing = false;
        if (this.activeSync === operation) this.activeSync = null;
        if (this.pendingState && !this.conflicted && this.user && !this.signingOut) {
          this.saveTimer = globalThis.setTimeout(() => {
            this.saveTimer = null;
            this.flushPendingSave();
          }, 1200);
        }
      }
    })();
    this.activeSync = operation;
    return operation;
  }

  async writeCloudState(state, { keepalive = false, retry = true } = {}) {
    if (!this.user || !this.account) return false;
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/state", {
      method: "POST",
      headers: {
        authorization: "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify({ expectedRevision: this.account.revision, state }),
      cache: "no-store",
      keepalive
    });
    const result = await response.json();

    if (response.status === 409 && result.account) {
      this.account = result.account;
      this.dispatchAccountChange(false);
      if (retry && Number(state.at) > Number(result.account.updatedAt)) {
        return this.writeCloudState(state, { keepalive, retry: false });
      }
      this.conflicted = true;
      this.setStatus("Conflito de sincronização · progresso local preservado");
      return false;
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
