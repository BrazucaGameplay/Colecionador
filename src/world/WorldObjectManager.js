/**
 * Instancia a decoração estática e as estruturas animadas declaradas no layout.
 */
import { ANIMATION_SPEED_MULTIPLIER } from '../core/config/animation.js';

export default class WorldObjectManager{
 constructor(scene,{depthManager,collisionManager,assets=[]}={}){
  if(!scene?.add?.image)throw new TypeError('WorldObjectManager precisa de uma Phaser Scene.');
  if(!depthManager?.apply)throw new TypeError('WorldObjectManager precisa de WorldDepthManager.');
  if(!collisionManager?.register)throw new TypeError('WorldObjectManager precisa de WorldCollisionManager.');
  this.scene=scene;this.depthManager=depthManager;this.collisionManager=collisionManager;this.assetDefinitions=new Map(assets.map(asset=>[asset.key,asset]));this.objects=[];this.ids=new Set();this.animationKeys=new Set();this.created=false;
 }
 create(layout){
  if(this.created)throw new Error('O layout desta ilha já foi instanciado.');
  if(!Array.isArray(layout))throw new TypeError('O layout da ilha precisa ser um array.');
  for(const definition of layout){
   this.validateDefinition(definition);
   const texture=this.scene.textures.get(definition.assetKey),frame=texture?.frames?.tree,source=frame||texture?.getSourceImage?.();
   const asset=this.assetDefinitions.get(definition.assetKey);
   const animated=Boolean(asset?.frameWidth&&asset?.frameHeight&&asset?.frameCount>1);
   const sourceHeight=animated?asset.frameHeight:source?.height;
   if(!source?.width||!source?.height||!(sourceHeight>0))throw new Error('Asset de estrutura indisponível: '+definition.assetKey);
   let object;
   if(animated){
    const animationKey=asset.animationKey||definition.assetKey+'-loop';
    if(!this.scene.anims.exists(animationKey)){
     this.scene.anims.create({key:animationKey,frames:this.scene.anims.generateFrameNumbers(definition.assetKey,{start:0,end:asset.frameCount-1}),frameRate:(asset.frameRate||9)*ANIMATION_SPEED_MULTIPLIER,repeat:asset.repeat??-1});
     this.animationKeys.add(animationKey);
    }
    object=this.scene.add.sprite(definition.x,definition.y,definition.assetKey).play(animationKey);
   }else{
    object=this.scene.add.image(definition.x,definition.y,definition.assetKey,frame?'tree':undefined).setActive(false);
   }
   object.setOrigin(definition.originX??0.5,definition.originY??1).setData('worldObjectId',definition.id);
   object.setScale(definition.targetHeight?definition.targetHeight/sourceHeight:(definition.scale??1));
   if(Number.isFinite(definition.rotation))object.setRotation(definition.rotation);
   this.depthManager.apply(object,definition.y,definition.depthRole||'structure');this.collisionManager.register(definition);this.objects.push(object);this.ids.add(definition.id);
  }
  this.created=true;return this.objects;
 }
 validateDefinition(d){
  if(!d||typeof d!=='object')throw new TypeError('Definição de estrutura inválida.');
  if(!d.id||this.ids.has(d.id))throw new Error('Identificador de estrutura ausente ou duplicado: '+(d.id||'(vazio)'));
  if(!d.assetKey||!Number.isFinite(d.x)||!Number.isFinite(d.y))throw new Error('Estrutura precisa de assetKey e coordenadas válidas: '+d.id);
  if(d.targetHeight!==undefined&&!(d.targetHeight>0))throw new Error('Altura visual inválida: '+d.id);
  if(d.scale!==undefined&&!(d.scale>0))throw new Error('Escala inválida: '+d.id);
 }
 destroy(){for(const object of this.objects)object.destroy();for(const key of this.animationKeys)this.scene?.anims?.remove?.(key);this.objects.length=0;this.ids.clear();this.animationKeys.clear();this.created=false;this.scene=null;this.depthManager=null;this.collisionManager=null;this.assetDefinitions.clear();}
}
