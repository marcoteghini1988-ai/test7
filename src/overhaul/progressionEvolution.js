// Hangar evolution uses the official duplicate rule; only real adjacent
// variants of the SAME canonical card family may be evolved.
import {nextShipRarity,RARITY_DUPLICATE_COPIES} from '../fleetNext/shipRarity.js';
import {weaponNextEvolution} from '../fleetNext/weaponRarityEvolutions.js';
import {evolveCardByRarityWithDuplicates} from '../fleetNext/rarityDuplicateEvolution.js';
import {OFFICIAL_CARD_CATALOG,OFFICIAL_CARD_BY_ID,acquisitionFor,categoryOf} from './progressionCatalog.js';
import {RARITY_PLAYER_LEVELS} from './progressionEconomy.js';
import {EVOLUTION_CREDIT_COSTS} from './progressionBalance.js';
import {deckCounts} from './starterDecks.js';
const family=c=>{
 const s=c.effectSpec||{},category=categoryOf(c);
 if(category==='Energia')return 'energy:'+c.elementId;
 if(category==='Terreno')return 'terrain:'+c.elementId+':'+c.variant;
 if(category==='Counter'&&c.counterFamily)
  return ['counter',s.type,c.counterFamily,s.variant||'',s.elementId||c.elementId||'',s.mode||'',s.cancelCategory||''].join(':');
 if(category==='Strategia'&&s.type==='approvedStrategy'&&s.tier)return 'strategy:'+s.number;
 if(category==='Strategia'&&s.type==='systemModifier')return 'system:'+s.system+':'+s.operation;
 if(category==='Strategia'&&s.type==='siphonStrike')return 'siphon';
 return null;
};
const edges={};
for(const c of OFFICIAL_CARD_CATALOG){
 const rarity=nextShipRarity(c.rarita);if(!rarity)continue;
 let target=null;
 if(categoryOf(c)==='Robot Attack')target=weaponNextEvolution(c.id);
 else {
  const key=family(c);if(key){
   const matches=OFFICIAL_CARD_CATALOG.filter(x=>x.rarita===rarity&&family(x)===key);
   if(matches.length===1)target=matches[0];
  }
 }
 if(target&&target.rarita===rarity&&target.id!==c.id&&OFFICIAL_CARD_BY_ID[target.id])
  edges[c.id]=Object.freeze({sourceId:c.id,destinationId:target.id,sourceRarity:c.rarita,targetRarity:rarity,category:categoryOf(c),requiredCopies:RARITY_DUPLICATE_COPIES,consumedCopies:2,price:EVOLUTION_CREDIT_COSTS[rarity],level:RARITY_PLAYER_LEVELS[rarity]});
}
export const CARD_EVOLUTION_CATALOG=Object.freeze(edges);
export function evolutionAvailability(inventory,sourceId,playerLevel,{deck=[]}={}){
 const edge=edges[sourceId];
 if(!edge)return {ok:false,reason:'Questa carta non ha una evoluzione adiacente'};
 const source=Number(inventory?.owned?.[sourceId]||0),dest=Number(inventory?.owned?.[edge.destinationId]||0);
 if(!Number.isInteger(playerLevel)||playerLevel<edge.level)return {ok:false,reason:'Rarità sbloccabile al livello '+edge.level,edge};
 if(!Number.isInteger(source)||source<edge.requiredCopies)return {ok:false,reason:'Servono 3 copie identiche',edge};
 const acquisition=acquisitionFor(edge.destinationId);
 // The first unlock of a special trophy remains exclusive. Evolution becomes
 // available for its subsequent copies after the user found/won/bought it.
 if(acquisition?.kind!=='pack'&&dest<1)return {ok:false,reason:'Sblocca prima questa carta dalla sua fonte esclusiva',edge};
 if(dest>=999)return {ok:false,reason:'Limite di copie della carta superiore raggiunto',edge};
 const reserved=deckCounts(deck)[sourceId]||0;
 if(reserved>source-edge.consumedCopies)return {ok:false,reason:'Libera 2 copie dal mazzo attivo prima di evolvere',edge};
 if((Number(inventory?.credits)||0)<edge.price)return {ok:false,reason:'Crediti virtuali insufficienti',edge};
 return {ok:true,edge};
}
export function evolveCardWithCredits(inventory,sourceId,playerLevel,options={}){
 const availability=evolutionAvailability(inventory,sourceId,playerLevel,options);if(!availability.ok)return {...availability,inventory};
 const {edge}=availability;
 const result=evolveCardByRarityWithDuplicates(inventory,OFFICIAL_CARD_BY_ID[sourceId],()=>OFFICIAL_CARD_BY_ID[edge.destinationId]);
 if(!result.ok)return {...result,inventory};
 const next={...result.inventory,credits:inventory.credits-edge.price,
  collectionHistory:[...(inventory.collectionHistory||[]),{action:'virtual-card-evolution',note:sourceId+' → '+edge.destinationId,cost:edge.price}].slice(-40)};
 return {ok:true,inventory:next,sourceId,destinationId:edge.destinationId,price:edge.price,cards:[edge.destinationId],edge};
}
