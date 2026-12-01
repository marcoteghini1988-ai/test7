import {waterWeaponVariant} from '../src/waterWeaponSpec.js';
import {chargeElementalEnergy} from '../src/fleetNext/elementalAbilities.js';
import {resolvePreparedFleetTurn} from '../src/fleetNext/combat.js';
export function configureWaterWeaponReview(b,{cardId,blocked=false,energyCards=0,waterEnergyRarity='common',ownStage=1,nowMs=Date.now()}={}){
 const variant=waterWeaponVariant(cardId);if(!variant)return b;
 for(const side of Object.values(b.sides)){
  side.hand=[cardId];side.deck=Array(30).fill('energy-refrigerant');side.energyPile=[];side.elementalCharges={};side.generatorReadyAtTurn=999;side.discard=[];
  if(variant.kind==='fan')for(let i=0;i<Math.max(0,Math.min(2,energyCards));i++){
   const id=waterEnergyRarity==='rare'?'energy-refrigerant-r':'energy-refrigerant';
   // Existing reserve at fixture start; normal physical card/charge objects.
   if(!chargeElementalEnergy(side,'refrigerant',id,{allowAnyElement:true}))throw Error('Invalid Water review Energy');
  }
  if(blocked)side.fireDisabledUntil=b.ply+99;
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 if(variant.kind==='dualfeed'&&ownStage>1){
  for(const who of ['A','B']){
   const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true,targetKind:b.sides[who==='A'?'B':'A'].escorts.some(e=>e.hp>0)?'escort':'part',targetId:b.sides[who==='A'?'B':'A'].escorts.find(e=>e.hp>0)?.id||'weapons',partId:'weapons'},nowMs);
   if(!r.ok)throw Error('Water second-turn preparation: '+r.reason);b=r.battle;
  }
  for(const side of Object.values(b.sides))side.hand=[];
 }
 return b;
}
