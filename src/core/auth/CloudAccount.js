const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAqPOEd46DbwvOzDZ1G0eec758LeOl20as",
  authDomain: "colecionador-1dfdb.firebaseapp.com",
  projectId: "colecionador-1dfdb",
  storageBucket: "colecionador-1dfdb.firebasestorage.app",
  messagingSenderId: "866802838280",
  appId: "1:866802838280:web:f6c9cb846cba755cea9abd"
};

const API_BASE_URL = "https://colecionador-api.tec-luan-lisboa.workers.dev";
const CLOUD_WRITE_TIMEOUT_MS = 15_000;

export default class CloudAccount {
  constructor() {
    this.status = document.getElementById("start-screen-status");
    this.createButton = document.getElementById("start-create-account");
    this.loginButton = document.getElementById("start-login-account");
    this.switchButton = document.getElementById("start-switch-account");
    this.guestButton = document.getElementById("start-guest-account");
    this.auth = null;
    this.user = null;
    this.account = null;
    this.signingOut = false;
    this.conflicted = false;
    this.writeQueue = Promise.resolve(true);
    this.sessionBlocked = false;
    this.resolveReady = null;
    this.authStateUid = undefined;
    this.authStateTask = null;
    this.ready = new Promise(resolve => { this.resolveReady = resolve; });
    globalThis.colecionadorCloudSync = this;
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
        user => this.handleAuthState(user).catch(error => {
          console.error("[CloudAccount] Falha ao restaurar autenticação:", error);
          this.setStatus("Não foi possível verificar a conta Google.");
          this.resolveInitialState();
        }),
        error => {
          console.error("[CloudAccount] Falha ao observar autenticação:", error);
          this.setStatus("Falha na autenticação (" + (error.code || "erro") + ")");
          this.resolveInitialState();
        }
      );

      try {
        const redirectResult = await this.auth.getRedirectResult();
        if (redirectResult?.user) {
          let mode = "login";
          try {
            mode = sessionStorage.getItem("colecionador-auth-intent") || "login";
            sessionStorage.removeItem("colecionador-auth-intent");
          } catch {}
          await this.finishSignIn(redirectResult.user, mode);
        }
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
    if (this.authStateUid === uid && this.authStateTask) return this.authStateTask;
    this.authStateUid = uid;
    this.user = user;
    this.account = null;
    this.updateControls();

    this.authStateTask = (async () => {
      try {
        if (!user) {
          this.conflicted = false;
          this.setStatus("Entre com Google ou escolha jogar como convidado.");
          this.dispatchAccountChange();
          return;
        }

        if (user.isAnonymous) {
          await this.loadCloudAccount(user);
          this.setStatus("Sessão temporária restaurada · progresso carregado.");
          return;
        }

        const exists = await this.accountExists(user);
        if (exists) {
          await this.loadCloudAccount(user);
        } else {
          this.setStatus("Conta Google reconhecida. Crie uma nova conta de jogo ou use outra conta.");
          this.dispatchAccountChange();
        }
      } catch (error) {
        console.error("[CloudAccount] Falha ao verificar conta:", error);
        this.account = null;
        this.setStatus("Não foi possível verificar a conta na nuvem (" + (error.code || error.message || "erro") + ").");
        this.dispatchAccountChange();
      } finally {
        this.updateControls();
        this.resolveInitialState();
      }
    })();
    return this.authStateTask;
  }

  updateControls() {
    const available = Boolean(this.auth) && !this.signingOut;
    if (this.createButton) this.createButton.disabled = !available;
    if (this.loginButton) this.loginButton.disabled = !available;
    if (this.switchButton) this.switchButton.hidden = !this.user;
    if (this.guestButton) this.guestButton.disabled = !available || Boolean(this.user && !this.user.isAnonymous);
  }

  async accountExists(user = this.user) {
    if (!user) return false;
    const token = await user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/account/exists", {
      method: "GET",
      headers: { authorization: "Bearer " + token },
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || typeof result.exists !== "boolean") {
      throw new Error(result.error || "Não foi possível verificar o cadastro.");
    }
    return result.exists;
  }

  async finishSignIn(user, mode = "login") {
    await this.handleAuthState(user);
    const exists = await this.accountExists(user);

    if (mode === "login" && !exists) {
      await this.auth.signOut();
      await this.handleAuthState(null);
      this.setStatus("Não encontramos uma conta de jogo para esse Google. Escolha Criar nova conta.");
      return false;
    }

    if (mode === "create" && exists) {
      if (!this.account) await this.loadCloudAccount(user);
      this.setStatus("Essa conta Google já possui cadastro. Use Entrar em conta existente.");
      this.updateControls();
      return false;
    }

    if (!this.account) await this.loadCloudAccount(user);
    this.setStatus(user.email ? user.email + " · conta conectada" : "Google · conta conectada");
    this.updateControls();
    return true;
  }

  async signInAsGuest() {
    if (!this.auth || this.signingOut) {
      this.setStatus("Não foi possível iniciar uma sessão temporária.");
      return false;
    }

    try {
      if (this.user && !this.user.isAnonymous) {
        this.setStatus("Saia da conta Google antes de iniciar como convidado.");
        return false;
      }

      if (this.user?.isAnonymous) {
        if (!this.account?.state) await this.loadCloudAccount(this.user);
        return Boolean(this.account?.state);
      }

      this.setStatus("Criando sua sessão temporária...");
      const result = await this.auth.signInAnonymously();
      if (!result?.user?.isAnonymous) throw new Error("O Firebase não criou uma identidade de convidado.");
      await this.handleAuthState(result.user);
      if (!this.account?.state) throw new Error("O servidor não confirmou a criação do progresso temporário.");
      this.setStatus("Sessão temporária ativa · progresso salvo na nuvem.");
      this.updateControls();
      return true;
    } catch (error) {
      console.error("[CloudAccount] Falha ao criar sessão temporária:", error);
      const reason = error.code || error.message || "erro";
      this.setStatus("Não foi possível iniciar como convidado (" + reason + ").");
      this.updateControls();
      return false;
    }
  }

  async signIn(mode = "login") {
    if (!this.auth || !["create", "login"].includes(mode)) {
      this.setStatus("Login Google indisponível.");
      return false;
    }

    if (mode === "login" && this.user && this.account?.state) return true;

    try {
      if (this.user) {
        await this.auth.signOut();
        await this.handleAuthState(null);
      }

      this.setStatus(mode === "create" ? "Preparando nova conta..." : "Verificando conta existente...");
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope("email");
      provider.setCustomParameters({ prompt: "select_account" });

      try {
        const result = await this.auth.signInWithPopup(provider);
        if (!result?.user) throw new Error("O Google não retornou uma conta.");
        return await this.finishSignIn(result.user, mode);
      } catch (error) {
        if (error.code === "auth/popup-blocked" || error.code === "auth/operation-not-supported-in-this-environment") {
          try {
            sessionStorage.setItem("colecionador-auth-intent", mode);
          } catch {}
          this.setStatus("Abrindo Google...");
          await this.auth.signInWithRedirect(provider);
          return false;
        }
        throw error;
      }
    } catch (error) {
      console.error("[CloudAccount] Falha no acesso Google:", error);
      this.setStatus("Falha no Google (" + (error.code || error.message || "erro") + ").");
      this.updateControls();
      return false;
    }
  }

  async signOut() {
    if (!this.auth || this.signingOut) return false;
    this.signingOut = true;
    this.updateControls();
    try {
      const saved = await this.writeQueue;
      if (saved === false || this.sessionBlocked) throw new Error("Há uma gravação não confirmada na nuvem.");
      await this.auth.signOut();
      await this.handleAuthState(null);
      this.conflicted = false;
      this.signingOut = false;
      this.updateControls();
      return true;
    } catch (error) {
      console.error("[CloudAccount] Logout interrompido:", error);
      this.signingOut = false;
      this.setStatus("Não foi possível sair · sincronização não confirmada");
      this.updateControls();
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


  async requestProfile(user = this.user) {
    if (!user) throw new Error("Conta Google não conectada.");
    const token = await user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/profile", {
      method: "GET",
      headers: { authorization: "Bearer " + token },
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || typeof result.profile?.displayName !== "string") {
      throw new Error(result.error || "Não foi possível carregar o apelido.");
    }
    this.profile = result.profile;
    globalThis.dispatchEvent(new CustomEvent("colecionador:public-profile", { detail: this.profile }));
    return this.profile;
  }

  async updateProfileName(displayName) {
    if (!this.user) throw new Error("Conta Google não conectada.");
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/profile", {
      method: "POST",
      headers: {
        authorization: "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify({ displayName }),
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || typeof result.profile?.displayName !== "string") {
      const error = new Error(result.error || "Não foi possível alterar o apelido.");
      error.code = result.code || "PROFILE_UPDATE_FAILED";
      error.status = response.status;
      throw error;
    }
    this.profile = result.profile;
    globalThis.dispatchEvent(new CustomEvent("colecionador:public-profile", { detail: this.profile }));
    return this.profile;
  }

  async requestPackageStatus() {
    if (!this.user || !this.account) throw new Error("Entre em uma conta para consultar a oferta.");
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/payments/package", { method: "GET", headers: { authorization: "Bearer " + token }, cache: "no-store" });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error(result.error || "Não foi possível consultar a oferta.");
    return result;
  }
  async createPackageOrder() {
    if (!this.user || !this.account || this.user.isAnonymous) throw new Error("Entre com uma conta Google para comprar o pacote.");
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + "/v1/payments/package", {
      method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: "{}", cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) throw new Error(result.error || "Não foi possível iniciar o pagamento.");
    return result;
  }

  async supportRequest(path, method = "GET", body = null) {
    if (!this.user || !this.account) throw new Error("Entre em uma conta para acessar o suporte.");
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + path, {
      method,
      headers: { authorization: "Bearer " + token, ...(body ? { "content-type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      const error = new Error(result.error || "Não foi possível acessar o suporte.");
      error.code = result.code || "SUPPORT_REQUEST_FAILED";
      error.status = response.status;
      throw error;
    }
    return result;
  }

  async requestSupportConversations() {
    return (await this.supportRequest("/v1/support/conversations")).conversations;
  }

  async requestSupportMessages(uid = null) {
    const path = "/v1/support/messages" + (uid ? "?uid=" + encodeURIComponent(uid) : "");
    return (await this.supportRequest(path)).messages;
  }

  async sendSupportMessage(message, uid = null) {
    return this.supportRequest("/v1/support/messages", "POST", { message, ...(uid ? { uid } : {}) });
  }

  async mailboxRequest(path, method = "GET", body = null) {
    if (!this.user || !this.account) throw new Error("Entre em uma conta para acessar o correio.");
    const token = await this.user.getIdToken();
    const response = await fetch(API_BASE_URL + path, { method, headers: { authorization: "Bearer " + token, ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache: "no-store" });
    const result = await response.json();
    if (!response.ok || result.ok !== true) { const error = new Error(result.error || "Falha ao acessar o correio."); error.code = result.code || "MAILBOX_FAILED"; error.status = response.status; throw error; }
    return result;
  }
  async requestMailbox({ markRead = false } = {}) {
    const path = "/v1/mailbox" + (markRead ? "?markRead=1" : "");
    const messages = (await this.mailboxRequest(path)).messages;
    if (markRead) globalThis.dispatchEvent(new Event("colecionador:mailbox-updated"));
    return messages;
  }
  async searchMailPlayers(query) { return (await this.mailboxRequest("/v1/mailbox/admin/players?q=" + encodeURIComponent(query))).players; }
  async sendSkinMail(uid, skinId, subject, body) { return this.mailboxRequest("/v1/mailbox/admin/send", "POST", { uid, skinId, subject, body }); }

  async getLeaderboard() {
    const response = await fetch(API_BASE_URL + "/v1/leaderboard", {
      method: "GET",
      cache: "no-store"
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true || !Array.isArray(result.entries)) {
      throw new Error(result.error || "Não foi possível carregar o ranking.");
    }
    return result.entries;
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

  async retryPendingSave(state) {
    if (!this.user || !this.account || this.signingOut || !state || typeof state !== "object" || Array.isArray(state)) {
      return false;
    }

    let snapshot;
    try {
      snapshot = JSON.parse(JSON.stringify(state));
    } catch (error) {
      this.blockSession(error);
      return false;
    }

    try {
      try {
        await this.writeQueue;
      } catch {}

      if (!this.user || !this.account || this.signingOut) return false;

      const saved = await this.writeCloudState(snapshot);
      if (saved !== true) return false;

      this.writeQueue = Promise.resolve(true);
      this.sessionBlocked = false;
      return true;
    } catch (error) {
      this.writeQueue = Promise.resolve(false);
      this.blockSession(error);
      console.error("[CloudAccount] Nova tentativa de sincronização não confirmada.", error);
      return false;
    }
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
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), CLOUD_WRITE_TIMEOUT_MS);
    let response;
    let result;
    try {
      response = await fetch(API_BASE_URL + "/v1/state", {
        method: "POST",
        headers: {
          authorization: "Bearer " + token,
          "content-type": "application/json"
        },
        body: JSON.stringify({ expectedRevision: this.account.revision, state }),
        cache: "no-store",
        signal: controller.signal
      });
      result = await response.json();
    } finally {
      globalThis.clearTimeout(timeoutId);
    }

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
