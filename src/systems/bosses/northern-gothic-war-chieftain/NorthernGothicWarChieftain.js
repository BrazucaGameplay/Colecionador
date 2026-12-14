import{NORTHERN_GOTHIC_WAR_CHIEFTAIN as D}from'./definition.js';export class NorthernGothicWarChieftain{
 constructor({x,y,callbacks={}}){if(!Number.isFinite(x)||!Number.isFinite(y))throw new TypeError('Posição inválida.');this.id=D.id;this.isBoss=true;this.x=x;this.y=y;this.stats={...D.stats};this.health=D.stats.maxHealth;this.energy=D.stats.maxEnergy;this.shield=0;this.alive=true;this.destroyed=false;this.cooldowns=new Map();this.callbacks={...callbacks};}
 applyDamage(amount){if(!this.alive||!Number.isFinite(amount)||amount<=0)return 0;const absorbed=Math.min(this.shield,amount);this.shield-=absorbed;const dealt=Math.min(this.health,amount-absorbed);this.health-=dealt;if(this.health===0){this.alive=false;this.callbacks.onDeath?.(this);}if(absorbed)this.callbacks.onShieldChanged?.(this.shield);return absorbed+dealt;}
 grantShield(amount){if(!this.alive||!Number.isFinite(amount)||amount<=0)return;this.shield=amount;this.callbacks.onShieldChanged?.(this.shield);}
 destroy(){if(this.destroyed)return;this.destroyed=true;this.alive=false;this.cooldowns.clear();this.callbacks.onDestroy?.();this.callbacks={};}
}
