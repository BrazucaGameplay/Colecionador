import { CURRENT_SAVE_SCHEMA_VERSION, migrateSaveData } from './SaveMigrations.js';

export default class SaveManager {
  constructor({ key, storage = null, now = () => Date.now(), logger = console } = {}) {
    if (typeof key !== 'string' || !key.trim()) throw new TypeError('SaveManager precisa de uma chave de persistência.');
    this.key = key;
    this.backupKey = `${key}.bak`;
    this.resetMarkerKey = `${key}.global-reset-v1`;
    this.storage = storage;
    this.now = now;
    this.logger = logger;
    this.data = {};
    this.corrupted = false;
    this.incompatible = false;
    this.corruptKey = null;
    this.isNewSave = false;
  }

  getStorage() { return this.storage ?? globalThis.localStorage; }

  parseSave(raw) {
    if (typeof raw !== 'string') return null;
    const value = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  }

  applyGlobalReset(storage) {
    if (storage.getItem(this.resetMarkerKey) === '1') return false;

    const keysToRemove = [];
    for (let index = 0; index < storage.length; index += 1) {
      const storageKey = storage.key(index);
      if (storageKey === this.key || storageKey?.startsWith(`${this.key}.`)) keysToRemove.push(storageKey);
    }
    for (const storageKey of keysToRemove) storage.removeItem(storageKey);

    const freshSave = { schemaVersion: CURRENT_SAVE_SCHEMA_VERSION, at: this.now() };
    storage.setItem(this.key, JSON.stringify(freshSave));
    storage.setItem(this.resetMarkerKey, '1');
    this.data = freshSave;
    this.corrupted = false;
    this.incompatible = false;
    this.corruptKey = null;
    this.logger?.warn?.('Reset global de saves aplicado; o progresso anterior deste jogo foi apagado.');
    return true;
  }

  load() {
    const storage = this.getStorage();
    try {
      if (this.applyGlobalReset(storage)) {
        this.isNewSave = true;
        return { ...this.data };
      }

      const raw = storage.getItem(this.key);
      if (raw === null) {
        this.isNewSave = true;
        this.data = {};
        this.corrupted = false;
        this.incompatible = false;
        return {};
      }
      try {
        const saved = this.parseSave(raw);
        if (!saved) throw new TypeError('Estrutura de save inválida.');
        const migration = migrateSaveData(saved);
        this.data = migration.data;
        // Preload também consulta o save para restaurar a skin e pode criar o save vazio antes de Game.
        // Um save contendo apenas metadados continua sendo um primeiro acesso, não progresso existente.
        this.isNewSave = Object.keys(this.data).every(key => key === 'schemaVersion' || key === 'at');
        this.corrupted = false;
        this.incompatible = !migration.supported;
        if (this.incompatible) {
          this.logger?.warn?.('Save de uma versão de schema não suportada; gravação bloqueada para proteger os dados.', migration.version);
        } else if (migration.changed) {
          try {
            storage.setItem(this.backupKey, raw);
            storage.setItem(this.key, JSON.stringify(this.data));
            this.logger?.warn?.('Save legado migrado para o schema atual; versão anterior preservada no backup.');
          } catch (error) {
            this.logger?.warn?.('Migração aplicada em memória; não foi possível persistir a versão migrada.', error);
          }
        }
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
          const migration = migrateSaveData(backup);
          this.data = migration.data;
          this.incompatible = !migration.supported;
          if (migration.supported && migration.changed) storage.setItem(this.key, JSON.stringify(this.data));
          else if (!migration.supported) this.logger?.warn?.('Backup usa schema não suportado; gravação bloqueada.');
          else storage.setItem(this.key, backupRaw);
          this.corrupted = false;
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

  restoreCloudState(state) {
    let migration;
    try {
      migration = migrateSaveData(state);
    } catch (error) {
      this.logger?.warn?.('Save da nuvem inválido; restauração cancelada.', error);
      return false;
    }
    if (!migration.supported || !migration.data || migration.data.schemaVersion !== CURRENT_SAVE_SCHEMA_VERSION) {
      this.logger?.warn?.('Save da nuvem usa schema não suportado; restauração cancelada.', migration.version);
      return false;
    }

    const storage = this.getStorage();
    try {
      const currentRaw = storage.getItem(this.key);
      if (currentRaw !== null) {
        storage.setItem(this.key + '.pre-cloud-' + this.now(), currentRaw);
      }
      storage.setItem(this.key, JSON.stringify(migration.data));
      this.data = migration.data;
      this.corrupted = false;
      this.incompatible = false;
      this.corruptKey = null;
      this.isNewSave = false;
      return true;
    } catch (error) {
      this.logger?.warn?.('Não foi possível restaurar o save da nuvem; o progresso local foi preservado.', error);
      return false;
    }
  }

  save(patch = {}) {
    if (this.corrupted || this.incompatible) {
      this.logger?.warn?.('Gravação bloqueada: save corrompido ou com schema não suportado.');
      return false;
    }
    const safePatch = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
    const next = { ...this.data, ...safePatch, schemaVersion: CURRENT_SAVE_SCHEMA_VERSION, at: this.now() };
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
