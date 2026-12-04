import {evolveMotherWithDuplicates} from '../shipCollection.js';
import {evolveSupportWithDuplicates} from '../fleetNext/supportCollection.js';
import {nextShipRarity,rarityEvolutionCost} from '../fleetNext/shipRarity.js';
import {isStarterMotherId} from './starterMotherData.js';
import {RARITY_PLAYER_LEVELS} from './progressionEconomy.js';
// Existing machine duplicate evolution rules and existing machine-specific
// credits fees; starter-only S01/S02/S03 are intentionally fixed Common.
export function machineEvolutionAvailability(kind,collection,inventory,instanceId,playerLevel){
 if(!['mother','support'].includes(kind))return {ok:false,reason:'Categoria macchina non valida'};
 const list=kind==='mother'?collection.cards:collection.owned;
 const idKey=kind==='mother'?'shipId':'supportId';
 const chosen=list.find(x=>x.instanceId===instanceId);
 if(!chosen)return {ok:false,reason:'Macchina non posseduta'};
 if(kind==='mother'&&isStarterMotherId(chosen.shipId))return {ok:false,reason:'Madre iniziale a rarità fissa',fixed:true};
 const next=nextShipRarity(chosen.rarita),price=rarityEvolutionCost(kind,next);
 if(!next||!Number.isInteger(price))return {ok:false,reason:'Rarità massima raggiunta',fixed:true};
 const count=list.filter(x=>x[idKey]===chosen[idKey]&&x.rarita===chosen.rarita).length;
 const info={next,price,count,requiredLevel:RARITY_PLAYER_LEVELS[next]};
 if(!Number.isInteger(playerLevel)||playerLevel<info.requiredLevel)return {ok:false,...info,reason:'Sblocca il livello '+info.requiredLevel};
 if(count<3)return {ok:false,...info,reason:'Servono 3 copie identiche'};
 if(inventory.credits<price)return {ok:false,...info,reason:'Crediti virtuali insufficienti'};
 return {ok:true,...info};
}
export function evolveMachineWithCredits(kind,collection,inventory,instanceId,playerLevel){
 const a=machineEvolutionAvailability(kind,collection,inventory,instanceId,playerLevel);
 if(!a.ok)return {...a,collection,inventory};
 try{
  const next=(kind==='mother'?evolveMotherWithDuplicates:evolveSupportWithDuplicates)(collection,instanceId);
  return {ok:true,...a,collection:next,inventory:{...inventory,credits:inventory.credits-a.price,
   collectionHistory:[...(inventory.collectionHistory||[]),{action:'virtual-machine-evolution',note:kind+':'+instanceId,cost:a.price}].slice(-40)}};
 }catch(e){return {ok:false,reason:e.message,collection,inventory};}
}
