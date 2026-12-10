// Metadati grafici: use the actual shared spending transaction on a private
// snapshot, never spend or mutate the live side. Neutral/mixed and discounts
// therefore follow exactly the same ordering as engine consumption.
import {matchingPhysicalEnergyCharges,spendElementalEnergy} from './elementalAbilities.js';
const remaining=e=>typeof e==='string'?1:Math.max(0,Math.floor(Number(e?.remaining)||0));
export function weaponEnergyContributions(side,element,{physicalCount=0,cost=0}={},lookup){
 const pile=side?.energyPile||[];
 if(cost){const shadow=structuredClone(side),out=[];shadow.discard??=[];if(!shadow.elementalCharges){shadow.elementalCharges={};for(const entry of pile){const id=typeof entry==='string'?entry:entry?.id,spec=lookup(id)?.effectSpec;if(spec?.type!=='energy')continue;for(const t of entry?.types||Array(remaining(entry)).fill(spec.elementId))shadow.elementalCharges[t]=(shadow.elementalCharges[t]||0)+1;}}
  return spendElementalEnergy(shadow,element,cost,{contributions:out})?out:[];
 }
 return pile.map((entry,pileIndex)=>{const id=typeof entry==='string'?entry:entry?.id,charges=remaining(entry);return {entry,cardId:id,pileIndex,beforeCharges:charges,afterCharges:charges,consumed:0,discarded:false};})
  .filter(x=>matchingPhysicalEnergyCharges(x.entry,element)>0).slice(0,physicalCount).map(({entry,...x})=>x);
}
