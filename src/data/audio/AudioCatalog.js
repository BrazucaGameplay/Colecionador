/**
 * Catálogo central de áudio.
 *
 * Adicione arquivos finais em public/assets/audio e registre-os aqui.
 * key precisa ser único no cache do Phaser. Nenhum arquivo provisório é
 * carregado: o catálogo começa vazio até receber assets aprovados.
 */
export const AUDIO_ASSETS = Object.freeze([
  { key: 'sfx-player-footsteps-forest', path: 'corrida_floresta_loop_mobile.ogg', type: 'audio' },
  { key: 'sfx-combat-sword', path: 'combate_espada_mobile.ogg', type: 'audio' },
  { key: 'ambience-forest-island-01', path: 'floresta_ambiente_loop_6s_mobile.ogg', type: 'audio' }
]);

export const MUSIC_TRACKS = Object.freeze({
  regions: Object.freeze({
    'island-01': { key: 'ambience-forest-island-01', volume: 0.495, loop: true },
    // Região independente: reutiliza o áudio da floresta até existir uma trilha própria.
    'island-02': { key: 'ambience-forest-island-01', volume: 0.495, loop: true }
  }),
  combat: null,
  boss: null
});

export const SOUND_EFFECTS = Object.freeze({
  'player.footsteps': { key: 'sfx-player-footsteps-forest', group: 'effects', volume: 0.7 },
  'combat.sword': { key: 'sfx-combat-sword', group: 'effects', volume: 0.8 }
});
