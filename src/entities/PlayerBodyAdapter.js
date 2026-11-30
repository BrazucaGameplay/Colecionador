/**
 * Adaptador de compatibilidade entre o estado lógico do jogador e os sistemas
 * que consultam playerBody.player. Não cria um segundo corpo físico.
 */
export default class PlayerBodyAdapter {
  constructor(scene, player) {
    if (!scene || !player) throw new TypeError('PlayerBodyAdapter exige cena e jogador.');
    this.scene = scene;
    this.player = player;
    this.object = player;
  }
  sync() { return Boolean(this.player); }
  destroy() { this.object = null; this.player = null; this.scene = null; }
}
