import { CURRENT_SAVE_SCHEMA_VERSION, migrateSaveData } from './SaveMigrations.js';

/**
 * Estado transitório em memória. A única persistência durável do progresso
 * pertence à API da nuvem; esta classe nunca acessa armazenamento do navegador.
 */
export default class SaveManager {
  constructor({ key, now = () => Date.now(), logger = console } = {}) {
    if (typeof key !== 'string' || !key.trim()) throw new TypeError('SaveManager precisa de uma chave lógica.');
    this.key = key;
    this.now = now;
    this.logger = logger;
    this.data = {};
    this.corrupted = false;
    this.incompatible = false;
    this.isNewSave = true;
  }

  load(cloudState = {}) {
    try {
      const source = cloudState && typeof cloudState === 'object' && !Array.isArray(cloudState) ? cloudState : {};
      const migration = migrateSaveData(source);
      this.data = migration.data;
      this.incompatible = !migration.supported;
      this.corrupted = false;
      this.isNewSave = Object.keys(this.data).every(key => key === 'schemaVersion' || key === 'at');
      if (this.incompatible) throw new Error('A versão do progresso na nuvem não é compatível com esta versão do jogo.');
      return { ...this.data };
    } catch (error) {
      this.data = {};
      this.corrupted = true;
      this.logger?.error?.('Não foi possível interpretar o progresso recebido da nuvem.', error);
      throw error;
    }
  }

  restoreCloudState(state) {
    this.load(state);
    return !this.corrupted && !this.incompatible;
  }

  save(patch = {}) {
    if (this.corrupted || this.incompatible) return false;
    const safePatch = patch && typeof patch === 'object' && !Array.isArray(patch) ? patch : {};
    this.data = { ...this.data, ...safePatch, schemaVersion: CURRENT_SAVE_SCHEMA_VERSION, at: this.now() };
    this.isNewSave = false;
    return true;
  }
}
