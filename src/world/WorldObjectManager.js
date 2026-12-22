/**
 * Instancia estruturas da ilha e reproduz animações de spritesheet declaradas no layout.
 */
export default class WorldObjectManager {
  constructor(scene, { depthManager, collisionManager } = {}) {
    if (!scene?.add?.image) throw new TypeError('WorldObjectManager precisa de uma Phaser Scene.');
    if (!depthManager?.apply) throw new TypeError('WorldObjectManager precisa de WorldDepthManager.');
    if (!collisionManager?.register) throw new TypeError('WorldObjectManager precisa de WorldCollisionManager.');
    this.scene = scene;
    this.depthManager = depthManager;
    this.collisionManager = collisionManager;
    this.objects = [];
    this.ids = new Set();
    this.animationKeys = new Set();
    this.created = false;
  }

  create(layout) {
    if (this.created) throw new Error('O layout desta ilha já foi instanciado.');
    if (!Array.isArray(layout)) throw new TypeError('O layout da ilha precisa ser um array.');

    for (const definition of layout) {
      this.validateDefinition(definition);
      const texture = this.scene.textures.get(definition.assetKey);
      const treeFrame = texture?.frames?.tree;
      const source = definition.animation ? texture?.get?.(0) : treeFrame || texture?.getSourceImage?.();
      if (!source?.width || !source?.height) throw new Error('Asset de estrutura indisponível: ' + definition.assetKey);

      let object;
      if (definition.animation) {
        const animation = definition.animation;
        const animationKey = animation.key || definition.id + '-loop';
        if (!this.scene.anims.exists(animationKey)) {
          this.scene.anims.create({
            key: animationKey,
            frames: this.scene.anims.generateFrameNumbers(definition.assetKey, {
              start: 0,
              end: animation.frameCount - 1
            }),
            frameRate: animation.frameRate || 8,
            repeat: animation.repeat ?? -1
          });
          this.animationKeys.add(animationKey);
        }
        object = this.scene.add.sprite(definition.x, definition.y, definition.assetKey, 0)
          .play(animationKey);
      } else {
        object = this.scene.add.image(definition.x, definition.y, definition.assetKey, treeFrame ? 'tree' : undefined);
      }

      object.setOrigin(definition.originX ?? 0.5, definition.originY ?? 1)
        .setActive(Boolean(definition.animation))
        .setData('worldObjectId', definition.id);
      object.setScale(definition.targetHeight ? definition.targetHeight / source.height : (definition.scale ?? 1));
      if (Number.isFinite(definition.rotation)) object.setRotation(definition.rotation);

      this.depthManager.apply(object, definition.y, definition.depthRole || 'structure');
      this.collisionManager.register(definition);
      this.objects.push(object);
      this.ids.add(definition.id);
    }

    this.created = true;
    return this.objects;
  }

  validateDefinition(definition) {
    if (!definition || typeof definition !== 'object') throw new TypeError('Definição de estrutura inválida.');
    if (!definition.id || this.ids.has(definition.id)) throw new Error('Identificador de estrutura ausente ou duplicado: ' + (definition.id || '(vazio)'));
    if (!definition.assetKey || !Number.isFinite(definition.x) || !Number.isFinite(definition.y)) throw new Error('Estrutura precisa de assetKey e coordenadas válidas: ' + definition.id);
    if (definition.targetHeight !== undefined && !(definition.targetHeight > 0)) throw new Error('Altura visual inválida: ' + definition.id);
    if (definition.scale !== undefined && !(definition.scale > 0)) throw new Error('Escala inválida: ' + definition.id);
    if (definition.animation && (!(definition.animation.frameCount > 0) || !(definition.animation.frameRate > 0))) {
      throw new Error('Animação de estrutura inválida: ' + definition.id);
    }
  }

  destroy() {
    for (const object of this.objects) object.destroy();
    for (const key of this.animationKeys) this.scene?.anims?.remove(key);
    this.objects.length = 0;
    this.ids.clear();
    this.animationKeys.clear();
    this.created = false;
    this.scene = null;
    this.depthManager = null;
    this.collisionManager = null;
  }
}
