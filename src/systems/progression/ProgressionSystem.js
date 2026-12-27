import { getPlayerExperienceMultiplier } from './ExperienceCurve.js';

export default class ProgressionSystem{
 constructor({statPointsPerLevel=3,onLevelUp=()=>{}}={}){this.statPointsPerLevel=Math.max(1,Math.floor(Number(statPointsPerLevel)||3));this.onLevelUp=onLevelUp;}
 getRequiredExperience(level=1){
  const normalizedLevel=Math.max(1,Math.floor(Number(level)||1));
  const onboardingFactor=normalizedLevel<=10?0.5+((normalizedLevel-1)/9)*0.5:1;
  return 10000*getPlayerExperienceMultiplier(normalizedLevel)*onboardingFactor;
 }
 award(player,amount=0){if(!player)return{gained:0,levelsGained:0};const gained=Math.max(0,Math.floor(Number(amount)||0));player.experience+=gained;let levelsGained=0;
 while(player.experience>=this.getRequiredExperience(player.level)){player.experience-=this.getRequiredExperience(player.level);player.level++;player.statPoints+=this.statPointsPerLevel;player.restoreHealth();player.restoreEnergy();levelsGained++;this.onLevelUp({player,level:player.level,statPoints:this.statPointsPerLevel});}
 return{gained,levelsGained,level:player.level};}
}