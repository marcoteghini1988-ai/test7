import {waterWeaponVariant} from '../src/waterWeaponSpec.js';
import {chargeElementalEnergy} from '../src/fleetNext/elementalAbilities.js';
import {resolvePreparedFleetTurn} from '../src/fleetNext/combat.js';
import {card} from '../src/fleetNext/rules.js';
export const WATER_REVIEW_CHARACTER_ID='gen-216';
export function configureWaterWeaponReview(b,{cardId,blocked=false,energyCards=0,waterEnergyRarity='common',waterCharacter='none',ownStage=1,nowMs=Date.now()}={}){
 const variant=waterWeaponVariant(cardId);if(!variant)return b;
 for(const side of Object.values(b.sides)){
  side.hand=[cardId];side.deck=Array(30).fill('energy-refrigerant');side.energyPile=[];side.elementalCharges={};side.generatorReadyAtTurn=999;side.discard=[];
  if(variant.kind==='fan'||variant.kind==='ram')for(let i=0;i<Math.max(0,Math.min(2,energyCards));i++){
   const id=waterEnergyRarity==='rare'?'energy-refrigerant-r':'energy-refrigerant';
   // Existing reserve at fixture start; normal physical card/charge objects.
   if(!chargeElementalEnergy(side,'refrigerant',id,{allowAnyElement:true}))throw Error('Invalid Water review Energy');
  }
  if((variant.kind==='tracking'||variant.kind==='isobar')&&waterCharacter!=='none'){
   // Real catalog card in the initial fixture; no new Character or pairing.
   const definition=card(WATER_REVIEW_CHARACTER_ID);
   side.commander={id:definition.id,effectSpec:definition.effectSpec,source:'water-review-character',
    kind:'simple',power:definition.effectSpec.amount||0,untilPly:waterCharacter==='active'?b.ply+4:b.ply-1,
    repeatAtPly:999,repeatsRemaining:0,ownPartId:'weapons'};
  }
  if(blocked)side.fireDisabledUntil=b.ply+99;
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 if(['dualfeed','isobar'].includes(variant.kind)&&ownStage>1){
  for(const who of ['A','B']){
   const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true,targetKind:b.sides[who==='A'?'B':'A'].escorts.some(e=>e.hp>0)?'escort':'part',targetId:b.sides[who==='A'?'B':'A'].escorts.find(e=>e.hp>0)?.id||'weapons',partId:'weapons'},nowMs);
   if(!r.ok)throw Error('Water second-turn preparation: '+r.reason);b=r.battle;
  }
  for(const side of Object.values(b.sides))side.hand=[];
 }
 return b;
}
