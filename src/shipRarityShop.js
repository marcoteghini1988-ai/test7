import {approvedMineralConversionCost,startApprovedMachineEvolution} from './overhaul/progressionBalance.js';
import {PREBOSS_BY_ID} from './overhaul/prebossCatalog.js';
import {approvedPrebossShopEntitlements} from './shipCampaignRewards.js';
// Economia delle carte madri: copie fisiche e costo in Crediti Stellari.
// La modifica è atomica con rollback se la scrittura di un inventario fallisce.
import {CAMPAIGN_SHIP_ORDER} from './fleetNext/progression.js';
import {readShipCollection,writeShipCollection,SHIP_COLLECTION_KEY,
 grantShipCopy,evolveMotherWithDuplicates,planMotherRarityConversion} from './shipCollection.js';
import {readFleetInventory,writeFleetInventory,FLEET_INVENTORY_KEY}
 from './fleetNext/collection.js';
import {readRarityCampaign} from './fleetNext/rarityCampaign.js';
import {collectibleMotherMinimumRarity,rarityMayBeAcquired,rarityPurchaseCost,
 rarityEvolutionCost,nextShipRarity,isShipRarity,rarityIndex} from './fleetNext/shipRarity.js';
const fail=reason=>({ok:false,reason});
function commit(storage,old,ships,fleet){
 try{
  writeShipCollection(ships,storage);
  writeFleetInventory(fleet,storage);
  return {ok:true};
 }catch(error){
  try{
   for(const [key,value] of [
    [SHIP_COLLECTION_KEY,old.ships],[FLEET_INVENTORY_KEY,old.fleet]]){
    if(value===null)storage.removeItem?.(key);
    else storage.setItem(key,value);
   }
  }catch{return fail('Salvataggio incompleto, ripristino non riuscito');}
  return fail('Salvataggio annullato: '+(error.message||'errore'));
 }
}
function open(storage,now=Date.now()){
 return {old:{ships:storage.getItem(SHIP_COLLECTION_KEY),
   fleet:storage.getItem(FLEET_INVENTORY_KEY)},
  ships:readShipCollection(storage,now),fleet:readFleetInventory(storage),
  sector:readRarityCampaign(storage).highestSector};
}
export function purchaseMotherCopy(shipId,rarita,storage=globalThis.localStorage){
 if(!CAMPAIGN_SHIP_ORDER.includes(shipId))return fail('Madre non ufficiale');
 const price=rarityPurchaseCost('mother',rarita);
 if(price===null)return fail('Rarità non valida');
 try{
  const {old,ships,fleet,sector}=open(storage);
  if(!ships.cards.some(x=>x.shipId===shipId))
   return fail('Sblocca prima il modello nella campagna');
  if(!rarityMayBeAcquired(rarita,collectibleMotherMinimumRarity(shipId),sector))
   return fail('Rarità non ancora sbloccata');
  if(fleet.credits<price)return fail('Crediti Stellari insufficienti');
  const updated=grantShipCopy(ships,shipId,rarita);
  const wallet={...fleet,credits:fleet.credits-price};
  const saved=commit(storage,old,updated,wallet);
  return saved.ok?{ok:true,price,rarita,instanceId:updated.cards.at(-1).instanceId,
   collection:updated,inventory:wallet}:saved;
 }catch(e){return fail(e.message||'Acquisto madre non riuscito');}
}
export function evolveMotherCopy(instanceId,storage=globalThis.localStorage){
 try{
  const {old,ships,fleet,sector}=open(storage);
  const owned=ships.cards.find(x=>x.instanceId===instanceId);
  if(!owned)return fail('Carta madre non posseduta');
  const next=nextShipRarity(owned.rarita);
  if(!next)return fail('La madre è già Leggendaria');
  if(!rarityMayBeAcquired(next,collectibleMotherMinimumRarity(owned.shipId),sector))
   return fail('Rarità non ancora sbloccata nella campagna');
  const price=rarityEvolutionCost('mother',next);
  if(fleet.credits<price)return fail('Crediti Stellari insufficienti');
  const updated=evolveMotherWithDuplicates(ships,instanceId);
  const wallet={...fleet,credits:fleet.credits-price};
  const saved=commit(storage,old,updated,wallet);
  return saved.ok?{ok:true,price,rarita:next,instanceId:updated.cards.at(-1).instanceId,
   collection:updated,inventory:wallet}:saved;
 }catch(e){return fail(e.message||'Evoluzione madre non riuscita');}
}

// New campaign conversion uses a single owned instance and mineral only.
// The existing numeric price table is a candidate until economy balancing.
export function purchaseApprovedMotherConversion(instanceId,shopRarity,storage=globalThis.localStorage,now=Date.now()){
 try{
  const {old,ships,fleet}=open(storage,now);
  const quote=planMotherRarityConversion(ships,instanceId,shopRarity);
  if(!quote.ok)return quote;
  const price=approvedMineralConversionCost('mother',quote.to);
  if(!Number.isInteger(price)||price<1)return fail('Costo da definire');
  if(fleet.minerals<price)return fail('Minerale insufficiente');
  const evolution=startApprovedMachineEvolution(quote.from,quote.to,now);
  if(!evolution)return fail('Tempo di evoluzione non valido');
  const pending={...ships,cards:ships.cards.map(c=>c.instanceId===instanceId?{...c,evolution}:c)};
  const wallet={...fleet,minerals:fleet.minerals-price};
  const saved=commit(storage,old,pending,wallet);
  return saved.ok?{ok:true,price,currency:'minerals',rarita:quote.from,instanceId,evolution,collection:pending,inventory:wallet}:saved;
 }catch(e){return fail(e.message||'Conversione non riuscita');}
}
export const approvedPrebossPurchasePrice=cardId=>rarityPurchaseCost('mother',PREBOSS_BY_ID.get(cardId)?.rarity);
export function purchaseApprovedPrebossCard(cardId,shopRarity,storage=globalThis.localStorage){
 try{
  const model=PREBOSS_BY_ID.get(cardId),price=approvedPrebossPurchasePrice(cardId);
  if(!model||price==null)return fail('Macchina non valida');
  if(!isShipRarity(shopRarity)||rarityIndex(shopRarity)<rarityIndex(model.rarity))return fail('Rarità Shop bloccata');
  const ships=readShipCollection(storage),fleet=readFleetInventory(storage);
  if(!approvedPrebossShopEntitlements(ships).includes(cardId))return fail('Servono tre stelle nello stesso incontro');
  if(fleet.owned[cardId]>0)return fail('Macchina già posseduta');
  if(fleet.credits<price)return fail('Crediti insufficienti');
  const inventory=writeFleetInventory({...fleet,credits:fleet.credits-price,owned:{...fleet.owned,[cardId]:1}},storage);
  return {ok:true,price,currency:'credits',cardId,inventory};
 }catch(e){return fail(e.message||'Acquisto non riuscito');}
}
