import * as Phaser from 'phaser';
import { queuePlayerSpriteAssets, registerPlayerSpriteAnimations } from '../rendering/characters/CharacterSpriteRenderer.js';
import { preloadHtmlUiAssets } from '../core/lifecycle/HtmlUiAssetPreloader.js';
import SaveManager from '../systems/persistence/SaveManager.js';
import { SAVE_KEY } from '../core/config/index.js';
import { getWaifuDefinition } from '../data/waifus/catalog.js';
import { DEFAULT_CHARACTER_SKIN } from '../data/characters/CharacterSkinCatalog.js';
import { BOSS_DEFINITIONS } from '../data/bosses/index.js';

const WORLD_ASSETS=[
 ['sylvaria-homing-arrow','assets/effects/waifus/sylvaria/flecha-perseguidora.svg'],
 ['ocean-pattern','assets/world/terrain/ocean-pattern-seamless-512.webp'],
 ['clouds-pattern','assets/world/terrain/textura_nuvens_seamless_512.webp'],
 ['ui-button-menu','assets/ui/buttons/botao_menu_400x100_transparente.webp'],
 ['ui-hud-status','assets/ui/hud/moldura_hp_energia_sem_barras_600px.webp']
];
function notifyLoading(progress,message){window.dispatchEvent(new CustomEvent('colecionador:loading-progress',{detail:{progress,message}}));}
function getSavedSkinId(){
 try{
  const saved=new SaveManager({key:SAVE_KEY}).load();
  const owned=new Map((saved.waifus||[]).map(card=>[card.instanceId,card]));
  const equipped=new Set(saved.equippedWaifuIds||[]);
  for(const activeId of saved.activeWaifuSkinIds||[]){
   for(const instanceId of equipped){
    const skin=getWaifuDefinition(owned.get(instanceId)?.waifuId)?.skin;
    if(skin?.id===activeId&&skin.skinId)return skin.skinId;
   }
  }
 }catch(error){console.warn('[Preload] Não foi possível identificar a skin salva; usando a padrão.',error);}
 return DEFAULT_CHARACTER_SKIN;
}
export default class Preload extends Phaser.Scene{
 constructor(){super('Preload');this.assetLoadFailures=[];this.handleAssetLoadError=file=>{this.assetLoadFailures.push(file);console.error('Falha ao carregar asset obrigatório:',file.key,file.src);};}
 preload(){
  this.initialSkinId=getSavedSkinId();
  this.registry.set('initialCharacterSkinId',this.initialSkinId);
  this.registry.set('assetLoadPercent',0);
  this.registry.set('assetLoadDurationMs',0);
  notifyLoading(0,'Carregando a skin selecionada...');
  this.load.on('progress',progress=>{
   this.registry.set('assetLoadPercent',Math.round(progress*20));
   notifyLoading(progress*.2,'Carregando a skin do personagem...');
  });
  this.load.on('loaderror',this.handleAssetLoadError);
  queuePlayerSpriteAssets(this.load,[DEFAULT_CHARACTER_SKIN,this.initialSkinId]);
 }
 async create(){
  const started=performance.now();
  if(this.assetLoadFailures.length){
   const failed=this.assetLoadFailures.map(file=>file.key).join(', ');
   this.load.off('loaderror',this.handleAssetLoadError);
   window.dispatchEvent(new CustomEvent('colecionador:loading-error',{detail:{message:'Não foi possível carregar recursos essenciais: '+failed+'. Verifique sua conexão e recarregue o jogo.'}}));
   return;
  }
  notifyLoading(.2,'Carregando recursos do mundo...');
  const failureCountBeforeWorldAssets=this.assetLoadFailures.length;
  await new Promise(resolve=>{
   this.load.off('progress');
   this.load.on('progress',progress=>{
    this.registry.set('assetLoadPercent',20+Math.round(progress*60));
    notifyLoading(.2+progress*.6,'Carregando recursos do mundo...');
   });
   this.load.once(Phaser.Loader.Events.COMPLETE,resolve);
   for(const [key,url] of WORLD_ASSETS)this.load.image(key,import.meta.env.BASE_URL+url+'?v=20261223-clouds-texture-v1');
   for (const definition of Object.values(BOSS_DEFINITIONS)) {
    for (const ability of definition.abilities || []) {
     const animation = ability.animation;
     if (!animation?.key || !animation.path || !Array.isArray(animation.frames)) continue;
     for (const frame of animation.frames) {
      this.load.image(animation.key + '-' + frame, import.meta.env.BASE_URL + animation.path + 'frame_' + frame + '.png?v=2.39.65');
     }
    }
   }
   for(let frame=0;frame<25;frame++){
    const index=String(frame).padStart(3,'0');
    this.load.image('hecathria-decree-vfx-'+index,import.meta.env.BASE_URL+'assets/effects/waifus/hecathria/decreto-da-ruina/frame_'+index+'.png?v=2.34.28');
   }
   for(let frame=0;frame<12;frame++){
    const index=String(frame).padStart(3,'0');
    this.load.image('azrathia-seismic-fist-impact-'+index,import.meta.env.BASE_URL+'assets/effects/waifus/azrathia/seismic-fist-impact/frame_'+index+'.png?v=2.32.10');
   }
   for (const frame of ['003','004','005','006','007','008','009','010','011','012','013','014','015','016']) {
    this.load.image('thea-ice-pillar-' + frame, import.meta.env.BASE_URL + 'assets/bosses/gigante-de-gelo-anciao/skills/ataque-basico/frame_' + frame + '.png');
   }
   for(let frame=0;frame<16;frame++){
    const index=String(frame).padStart(3,'0');
    this.load.image('ogra-healing-vfx-'+index,import.meta.env.BASE_URL+'assets/effects/waifus/ogra/regeneracao-ogrina/frame_'+index+'.png?v=2.32.11');
   }
   this.load.spritesheet(
    'diana-golpe-esmagador-sheet',
    import.meta.env.BASE_URL+'assets/effects/waifus/diana/golpe-esmagador/spritesheet.webp?v=2.39.57',
    { frameWidth: 192, frameHeight: 192, endFrame: 15 }
   );
   this.load.start();
  });
  this.load.off('progress');
  if(this.assetLoadFailures.length>failureCountBeforeWorldAssets){
   const failed=this.assetLoadFailures.slice(failureCountBeforeWorldAssets).map(file=>file.key).join(', ');
   this.load.off('loaderror',this.handleAssetLoadError);
   window.dispatchEvent(new CustomEvent('colecionador:loading-error',{detail:{message:'Não foi possível carregar recursos do mundo: '+failed+'. Verifique sua conexão e recarregue o jogo.'}}));
   return;
  }
  this.registry.set('assetLoadPercent',80);
  this.registry.set('assetLoadDurationMs',performance.now()-started);
  this.registry.set('htmlUiAssetsReady',false);
  try{
   await preloadHtmlUiAssets((loaded,total,path)=>{
    const progress=.8+(.19*loaded/total);
    notifyLoading(progress,'Preparando imagens da interface ('+loaded+'/'+total+')...');
   });
   this.registry.set('htmlUiAssetsReady',true);
   notifyLoading(.99,'Finalizando...');
  }catch(error){
   console.error('A inicialização foi interrompida porque uma imagem HTML obrigatória não carregou.',error);
   window.dispatchEvent(new CustomEvent('colecionador:loading-error',{detail:{message:error.message}}));
   return;
  }
  const graphics=this.make.graphics({add:false});graphics.fillStyle(0xffffff,0);graphics.fillRect(0,0,2,2);graphics.generateTexture('player',2,2);graphics.destroy();
  registerPlayerSpriteAnimations(this,[DEFAULT_CHARACTER_SKIN,this.initialSkinId]);
  if(!this.characterAnimationsBySkin?.has(this.initialSkinId)){
   this.load.off('loaderror',this.handleAssetLoadError);
   window.dispatchEvent(new CustomEvent('colecionador:loading-error',{detail:{message:'As animações da skin selecionada não foram registradas: '+this.initialSkinId+'. Recarregue o jogo.'}}));
   return;
  }
  this.load.off('loaderror',this.handleAssetLoadError);
  this.scene.start('Game');
 }
}
