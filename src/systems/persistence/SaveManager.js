export default class SaveManager {
  constructor({ key, storage = null, now = () => Date.now(), logger = console } = {}) {
    if (typeof key !== 'string' || !key.trim()) throw new TypeError('SaveManager precisa de uma chave de persistência.');
    this.key = key;
    this.backupKey = `${key}.bak`;
    this.storage = storage;
    this.now = now;
    this.logger = logger;
    this.data = {};
    this.corrupted = false;
    this.corruptKey = null;
  }

  getStorage() {
    return this.storage ?? globalThis.localStorage;
  }

  parseSave(raw) {
    if (typeof raw !== 'string') return null;
    const value = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  }

  load() {
    const storage = this.getStorage();
    try {
      const raw = storage.getItem(this.key);
      if (raw === null) {
        this.data = {};
        this.corrupted = false;
        return {};
      }
      try {
        const saved = this.parseSave(raw);
        if (!saved) throw new TypeError('Estrutura de save inválida.');
        this.data = saved;
        this.corrupted = false;
        return { ...this.data };
      } catch (error) {
        this.corruptKey = `${this.key}.corrupt-${this.now()}`;
        storage.setItem(this.corruptKey, raw);
        this.logger?.warn?.('Save inválido preservado para recuperação.', error);
      }

      const backupRaw = storage.getItem(this.backupKey);
      if (backupRaw !== null) {
        try {
          const backup = this.parseSave(backupRaw);
          if (!backup) throw new TypeError('Estrutura do backup inválida.');
          this.data = backup;
          this.corrupted = false;
          storage.setItem(this.key, backupRaw);
          this.logger?.warn?.('Backup válido restaurado.');
          return { ...this.data };
        } catch (error) {
          this.logger?.warn?.('Backup inválido; preservando os dados sem sobrescrever o save.', error);
        }
      }

      this.data = {};
      this.corrupted = true;
      return {};
    } catch (error) {
      this.corrupted = true;
      this.data = {};
      this.logger?.warn?.('Não foi possível acessar o save; gravação bloqueada para proteger o progresso.', error);
      return {};
    }
  }

  save(patch = {}) {
    if (this.corrupted) {
      this.logger?.warn?.('Gravação bloqueada: existe um save inválido sem recuperação confirmada.');
      return false;
    }
    const safePatch = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
    const next = { ...this.data, ...safePatch, at: this.now() };
    const storage = this.getStorage();
    try {
      const previousRaw = storage.getItem(this.key);
      if (previousRaw !== null) {
        const previous = this.parseSave(previousRaw);
        if (!previous) {
          this.logger?.warn?.('Gravação bloqueada: o save atual não passou na validação.');
          return false;
        }
        storage.setItem(this.backupKey, previousRaw);
      }
      storage.setItem(this.key, JSON.stringify(next));
      this.data = next;
      return true;
    } catch (error) {
      this.logger?.warn?.('Não foi possível salvar o progresso neste dispositivo.', error);
      return false;
    }
  }
}
