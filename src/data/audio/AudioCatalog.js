/**
 * Catálogo central de áudio.
 *
 * Adicione arquivos finais em public/assets/audio e registre-os aqui.
 * key precisa ser único no cache do Phaser. Nenhum arquivo provisório é
 * carregado: o catálogo começa vazio até receber assets aprovados.
 */
export const AUDIO_ASSETS = Object.freeze([]);

export const MUSIC_TRACKS = Object.freeze({
  regions: Object.freeze({
    // 'island-01': { key: 'music-island-01', group: 'music' }
  }),
  combat: null,
  boss: null
});

export const SOUND_EFFECTS = Object.freeze({
  // 'ui.confirm': { key: 'sfx-ui-confirm', group: 'ui' }
});
