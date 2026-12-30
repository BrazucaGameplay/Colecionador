import { createElement as element } from '../dom.js';

const MAX_LENGTH = 1000;
export default class SupportPanel {
  constructor(host) {
    this.host = host;
    this.cloud = globalThis.colecionadorCloudSync;
    this.isAdmin = Boolean(this.cloud?.user && !this.cloud.user.isAnonymous && this.cloud.user.email?.toLowerCase() === 'tec.luan.lisboa@gmail.com');
    this.currentUid = null;
    this.currentName = '';
    this.root = element('section', 'html-game-ui__support');
    this.root.setAttribute('aria-label', 'Central de mensagens');
    this.header = element('header', 'html-game-ui__support-header');
    this.title = element('h1', 'html-game-ui__support-title', this.isAdmin ? 'CAIXA DE SUPORTE' : 'FALAR COM DESENVOLVEDOR');
    this.refreshButton = element('button', 'html-game-ui__support-refresh', 'ATUALIZAR');
    this.refreshButton.type = 'button';
    this.refreshButton.addEventListener('click', () => this.refresh());
    this.backButton = element('button', 'html-game-ui__support-back', '‹ CONVERSAS');
    this.backButton.type = 'button';
    this.backButton.hidden = true;
    this.backButton.addEventListener('click', () => this.showInbox());
    this.header.append(this.title, this.backButton, this.refreshButton);
    if (this.isAdmin) {
      this.sendSkinButton = element('button', 'html-game-ui__support-refresh', 'ENVIAR SKIN'); this.sendSkinButton.type = 'button';
      this.sendSkinButton.addEventListener('click', () => { this.adminSend.hidden = !this.adminSend.hidden; });
      this.header.insertBefore(this.sendSkinButton, this.refreshButton);
    }
    this.status = element('p', 'html-game-ui__support-status', 'Carregando mensagens...');
    this.list = element('div', 'html-game-ui__support-list');
    this.messages = element('div', 'html-game-ui__support-messages');
    this.form = element('form', 'html-game-ui__support-form');
    this.input = element('textarea', 'html-game-ui__support-input');
    this.input.maxLength = MAX_LENGTH;
    this.input.rows = 3;
    this.input.placeholder = 'Escreva sua mensagem...';
    this.input.setAttribute('aria-label', 'Mensagem para o desenvolvedor');
    this.counter = element('span', 'html-game-ui__support-counter', '0 / 1000');
    this.input.addEventListener('input', () => { this.counter.textContent = this.input.value.length + ' / ' + MAX_LENGTH; });
    this.sendButton = element('button', 'html-game-ui__support-send', 'ENVIAR');
    this.sendButton.type = 'submit';
    this.form.append(this.input, this.counter, this.sendButton);
    this.form.addEventListener('submit', event => { event.preventDefault(); this.send(); });
    this.root.append(this.header);
    this.adminSend = element('section', 'html-game-ui__admin-mail'); this.adminSend.hidden = true;
    this.adminSearch = element('input', 'html-game-ui__support-input'); this.adminSearch.type = 'search'; this.adminSearch.placeholder = 'Buscar jogador por apelido ou UID';
    this.adminSearchButton = element('button', 'html-game-ui__support-refresh', 'BUSCAR CONTA'); this.adminSearchButton.type = 'button'; this.adminSearchButton.addEventListener('click', () => this.searchPlayers());
    this.adminPlayers = element('div', 'html-game-ui__admin-mail-players');
    this.adminSelected = element('p', 'html-game-ui__support-status', 'Nenhum jogador selecionado.');
    this.adminSkin = element('select', 'html-game-ui__support-input'); const skinOption = element('option', '', 'Skin Flamejante'); skinOption.value = 'skin_01'; this.adminSkin.append(skinOption);
    this.adminSubject = element('input', 'html-game-ui__support-input'); this.adminSubject.maxLength = 100; this.adminSubject.value = 'Uma recompensa para você!';
    this.adminBody = element('textarea', 'html-game-ui__support-input'); this.adminBody.maxLength = 1000; this.adminBody.rows = 2; this.adminBody.value = 'Você recebeu a Skin Flamejante. Abra esta mensagem e toque em RESGATAR para adicioná-la à sua coleção.';
    this.adminSubmit = element('button', 'html-game-ui__support-send', 'ENVIAR RECOMPENSA'); this.adminSubmit.type = 'button'; this.adminSubmit.disabled = true; this.adminSubmit.addEventListener('click', () => this.sendSkin());
    this.adminSend.append(this.adminSearch, this.adminSearchButton, this.adminPlayers, this.adminSelected, this.adminSkin, this.adminSubject, this.adminBody, this.adminSubmit);
    this.root.append(this.adminSend, this.status, this.list, this.messages, this.form);
    this.host.append(this.root);
    this.form.hidden = !this.cloud?.user || !this.cloud?.account || this.isAdmin;
    this.refresh();
  }

  setStatus(message) { this.status.textContent = message; }

  async searchPlayers() {
    const query = this.adminSearch.value.trim();
    if (query.length < 2) { this.setStatus('Digite pelo menos 2 caracteres para buscar.'); return; }
    this.adminSearchButton.disabled = true; this.adminPlayers.replaceChildren();
    try {
      const players = await this.cloud.searchMailPlayers(query);
      if (!players.length) this.adminPlayers.append(element('p', 'html-game-ui__support-status', 'Nenhuma conta encontrada.'));
      for (const player of players) {
        const button = element('button', 'html-game-ui__support-conversation'); button.type = 'button';
        button.append(element('strong', '', player.displayName), element('small', '', player.uid));
        button.addEventListener('click', () => { this.selectedMailUid = player.uid; this.adminSelected.textContent = 'Destinatário: ' + player.displayName; this.adminSubmit.disabled = false; });
        this.adminPlayers.append(button);
      }
      this.setStatus(players.length + ' conta(s) encontrada(s).');
    } catch (error) { this.setStatus(error.message || 'Falha ao buscar contas.'); }
    finally { this.adminSearchButton.disabled = false; }
  }
  async sendSkin() {
    if (!this.selectedMailUid || this.adminSubmit.disabled) return;
    this.adminSubmit.disabled = true;
    try {
      await this.cloud.sendSkinMail(this.selectedMailUid, this.adminSkin.value, this.adminSubject.value.trim(), this.adminBody.value.trim());
      this.setStatus('Recompensa enviada à caixa de correio do jogador.'); this.adminSelected.textContent = 'Mensagem enviada. Selecione outra conta.'; this.selectedMailUid = null;
    } catch (error) { this.setStatus(error.message || 'Não foi possível enviar a recompensa.'); }
    finally { this.adminSubmit.disabled = !this.selectedMailUid; }
  }

  async refresh() {
    this.refreshButton.disabled = true;
    this.setStatus('Atualizando...');
    try {
      if (!this.cloud?.user || !this.cloud?.account) throw new Error('Entre em uma conta do jogo para acessar o suporte.');
      if (this.isAdmin && !this.currentUid) {
        const conversations = await this.cloud.requestSupportConversations();
        this.renderInbox(conversations);
        this.setStatus(conversations.length ? conversations.length + ' conversa(s).' : 'Nenhuma mensagem recebida.');
      } else {
        await this.loadMessages();
      }
    } catch (error) {
      this.setStatus(error.message || 'Não foi possível carregar o suporte.');
    } finally {
      this.refreshButton.disabled = false;
    }
  }

  renderInbox(conversations) {
    this.list.replaceChildren();
    this.list.hidden = false;
    this.messages.hidden = true;
    this.form.hidden = true;
    for (const conversation of conversations) {
      const button = element('button', 'html-game-ui__support-conversation');
      button.type = 'button';
      const heading = element('strong', '', conversation.displayName || 'Jogador');
      const preview = element('span', '', conversation.lastMessage || '');
      const unread = Number(conversation.unreadCount) || 0;
      const count = element('small', '', unread ? unread + ' não lida(s)' : new Date(conversation.lastAt).toLocaleString('pt-BR'));
      button.append(heading, preview, count);
      button.addEventListener('click', () => {
        this.currentUid = conversation.uid;
        this.currentName = conversation.displayName || 'Jogador';
        this.title.textContent = this.currentName;
        this.backButton.hidden = false;
        this.loadMessages();
      });
      this.list.append(button);
    }
  }

  showInbox() {
    this.currentUid = null;
    this.currentName = '';
    this.title.textContent = 'CAIXA DE SUPORTE';
    this.backButton.hidden = true;
    this.refresh();
  }

  async loadMessages() {
    this.list.hidden = true;
    this.messages.hidden = false;
    this.form.hidden = false;
    this.messages.replaceChildren();
    const rows = await this.cloud.requestSupportMessages(this.isAdmin ? this.currentUid : null);
    for (const row of rows) {
      const bubble = element('article', 'html-game-ui__support-message' + (row.sender === 'developer' ? ' html-game-ui__support-message--developer' : ''));
      bubble.append(
        element('strong', '', row.sender === 'developer' ? 'DESENVOLVEDOR' : 'JOGADOR'),
        element('p', '', row.body),
        element('time', '', new Date(row.createdAt).toLocaleString('pt-BR'))
      );
      this.messages.append(bubble);
    }
    this.setStatus(rows.length ? (this.isAdmin ? 'Conversa com ' + this.currentName : 'Conversa privada com o desenvolvedor.') : 'Envie uma mensagem para iniciar a conversa.');
    this.messages.scrollTop = this.messages.scrollHeight;
  }

  async send() {
    const message = this.input.value.trim();
    if (!message || this.sendButton.disabled) return;
    this.sendButton.disabled = true;
    this.setStatus('Enviando mensagem...');
    try {
      await this.cloud.sendSupportMessage(message, this.isAdmin ? this.currentUid : null);
      this.input.value = '';
      this.counter.textContent = '0 / 1000';
      await this.loadMessages();
    } catch (error) {
      this.setStatus(error.message || 'Não foi possível enviar a mensagem.');
    } finally {
      this.sendButton.disabled = false;
    }
  }

  destroy() {
    this.root?.remove();
    this.host = null;
    this.cloud = null;
  }
}
