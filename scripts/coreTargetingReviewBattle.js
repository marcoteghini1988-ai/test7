import {coreTargetingVariant} from '../src/coreTargetingSpec.js';
export function configureCoreTargetingReview(b,{cardId,blocked=false}={}){
 if(!coreTargetingVariant(cardId))return b;
 for(const side of Object.values(b.sides)){
  side.hand=[cardId];side.deck=Array(30).fill('energy-plasma');side.energyPile=[];side.elementalCharges={};side.generatorReadyAtTurn=999;side.discard=[];
  if(blocked)side.fireDisabledUntil=b.ply+99;
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 return b;
}
