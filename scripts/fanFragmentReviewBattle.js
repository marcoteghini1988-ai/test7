import {fanFragmentVariant} from '../src/fanFragmentSpec.js';
import {SIPHON_ATTACKS} from '../src/fleetNext/rules.js';
export function configureFanFragmentReview(b,{cardId,discardedStrategies=0,discardFireEnergy='none',enemyDiscardedStrategies=null,blocked=false}={}){
 if(!fanFragmentVariant(cardId))return b;
 for(const [who,side]of Object.entries(b.sides)){
  side.hand=[cardId];side.deck=Array(30).fill('energy-plasma');side.energyPile=[];side.elementalCharges={};side.generatorReadyAtTurn=999;
  side.discard=Array(who==='B'&&enemyDiscardedStrategies!=null?enemyDiscardedStrategies:discardedStrategies).fill(SIPHON_ATTACKS[0].id);
  if(discardFireEnergy!=='none')side.discard.push('energy-plasma'+({common:'',rare:'-r',epic:'-e',legendary:'-l'}[discardFireEnergy]??''));
  if(blocked)side.fireDisabledUntil=b.ply+99;
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 return b;
}
