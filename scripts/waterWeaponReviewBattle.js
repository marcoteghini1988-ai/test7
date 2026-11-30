import {waterWeaponVariant} from '../src/waterWeaponSpec.js';
export function configureWaterWeaponReview(b,{cardId,blocked=false}={}){
 if(!waterWeaponVariant(cardId))return b;
 for(const side of Object.values(b.sides)){
  side.hand=[cardId];side.deck=Array(30).fill('energy-refrigerant');side.energyPile=[];side.elementalCharges={};side.generatorReadyAtTurn=999;side.discard=[];
  if(blocked)side.fireDisabledUntil=b.ply+99;
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 return b;
}
