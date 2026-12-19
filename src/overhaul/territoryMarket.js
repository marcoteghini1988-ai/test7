import {FLEET_INVENTORY_KEY,readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {approvedVillageView} from './villageProgression.js';

const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);

function official(market,view){
 const store=window.localStorage, raw=store.getItem(FLEET_INVENTORY_KEY);
 if(raw!==null&&![2,3,4].includes(JSON.parse(raw)?.schema))throw Error('Unknown inventory');
 const current=readFleetInventory(store), outbox=view.receipt?.inventory;
 if(!outbox||view.revision<=(current.territoryMarketRevisions?.[market.city]||0))return current;
 // Apply deltas rather than replacing official state, so recovery after a tab
 // closed cannot overwrite the normal wallet, unrelated cards or Home receipt.
 const owned={...current.owned};
 for(const [id,n] of Object.entries(outbox.owned||{})) owned[id]=Math.max(0,(owned[id]||0)+n);
 const village={...current.village};
 if(outbox.deckSlots){
  const decks=[...(village.savedDecks||[])];
  for(const [i,d] of Object.entries(outbox.deckSlots))if(same(decks[i],d.before))decks[i]=d.after;
  village.savedDecks=decks;
 }
 if(outbox.activeDeckSlot&&same(village.activeDeckSlot,outbox.activeDeckSlot.before))village.activeDeckSlot=outbox.activeDeckSlot.after;
 return writeFleetInventory({...current,owned,village,packsOpened:current.packsOpened+(outbox.packsOpened||0),
  territoryMarketRevisions:{...current.territoryMarketRevisions,[market.city]:view.revision}},store);
}
function display(inv,view){
 return {...inv,credits:view.credits,market:{revision:view.revision,pack:view.receipt?.pack??null},
  village:{...inv.village,shopPackPurchases:view.receipt?.daily??null}};
}
export function readTerritoryMarket(market){
 const view=market.bridge.snapshot();
 return display(official(market,view),view);
}
export function runTerritoryMarket(market,shown,level,action){
 const view=market.bridge.snapshot(), real=official(market,view), source=display(real,view), village=approvedVillageView(source);
 if(view.revision!==shown.market?.revision||!same(source.market.pack,shown.market?.pack)||village.shopLevel!==level)
  return {inventory:source,notice:'Offerta aggiornata. Controlla e riprova.'};
 const result=action(source,village,source.market.pack);
 if(!result?.ok)return {inventory:source,notice:result?.notice||'Operazione non disponibile.'};
 const after=result.inventory;
 const owned=Object.fromEntries([...new Set([...Object.keys(source.owned),...Object.keys(after.owned)])].flatMap(id=>{
  const n=(after.owned[id]||0)-(source.owned[id]||0);return n?[[id,n]]:[];
 }));
 const oldDeck=source.village.savedDecks||[], newDeck=after.village.savedDecks||[];
 const deckSlots=Object.fromEntries(newDeck.flatMap((deck,i)=>same(oldDeck[i],deck)?[]:[[i,{before:oldDeck[i]??null,after:deck}]]));
 const activeDeckSlot=same(source.village.activeDeckSlot,after.village.activeDeckSlot)?null:{before:source.village.activeDeckSlot,after:after.village.activeDeckSlot};
 const receipt={inventory:{owned,deckSlots,activeDeckSlot,packsOpened:after.packsOpened-source.packsOpened},
  pack:result.packState===undefined?source.market.pack:result.packState,daily:after.village.shopPackPurchases};
 const committed=market.bridge.commit({cost:source.credits-after.credits,revision:view.revision,receipt});
 if(!committed)return {inventory:readTerritoryMarket(market),notice:'Saldo non disponibile, nessun acquisto completato.'};
 return {...result,inventory:display(official(market,committed),committed)};
}
