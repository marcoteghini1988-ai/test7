import {dedicatedPackDefinition,dedicatedPackContentsValid} from './pairedComboAcquisition.js';
import {startApprovedEscalationAttempt,reserveApprovedEscalationMatch,settleApprovedEscalationMatch} from '../overhaul/escalationProgression.js';
import {startApprovedCryptRestoration,placeApprovedCryptMother,revealApprovedCryptPortal} from '../overhaul/cryptProgression.js';
import {discoverApprovedSpecialChest,openApprovedSpecialChest,discoverApprovedNormalChest,openApprovedNormalChest,discoverApprovedTerritorySecret} from '../overhaul/campaignTreasures.js';
import {APPROVED_VILLAGE_TRACKS,normalizeApprovedVillage,startApprovedVillageUpgrade,recordApprovedDailyMissionBattle,claimApprovedDailyMission,recordApprovedMotherBattle,spendApprovedRepairUnit,initializeApprovedPlayerProgress,spendApprovedAcceleration} from '../overhaul/villageProgression.js';
import {APPROVED_STARTER_MOTHER,isTrailforge} from '../overhaul/starterMotherData.js';
import {EVENT_HORIZON,isEventHorizon} from './officialMotherIds.js';
import {FUSION_CARD_ID,LEGACY_FUSION_BY_ID} from './fusionShipCards.js';
import {PREBOSS_BY_ID} from '../overhaul/prebossCatalog.js';
// Eclissi Stellare — inventario ufficiale: storico esclusive e Personaggi.
// I mazzi manuali sono dismessi; i vecchi dati restano nell'archivio di migrazione.
import {EXCLUSIVE_CARDS,BOSS_CARDS,bossCard,MAX_EXCLUSIVE_UPGRADE,
 eligibleExclusives,exclusiveCard,exclusiveUnlocked,shipConfig,generalCard} from './rules.js';
import {canUpgradeEffect} from './simpleEffects.js';

export const FLEET_INVENTORY_KEY='eclissi_fleet_collection_v2'; // NON azzerare i salvataggi
export const FLEET_INVENTORY_SCHEMA=4;
const pendingMother=id=>(isEventHorizon(id)&&!EVENT_HORIZON.releaseReady)||(isTrailforge(id)&&!APPROVED_STARTER_MOTHER.playable);
const copy=value=>JSON.parse(JSON.stringify(value));
const clampInt=(n,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(n)||0)));
export function createFleetInventory(){
 // Sette carte reali di avvio: la mano resta piena senza le vecchie esclusive.
 return {schema:FLEET_INVENTORY_SCHEMA,owned:{'character-general-01':1,'energy-ionic':2,
  'weapon-base-ionic-01':3,
  'ET-IONIC-ATT-C':1},deck:[],credits:0,minerals:0,village:normalizeApprovedVillage(null),packsOpened:0,
  equippedMother:'N00',exclusiveUpgrades:{},claimedRewards:[],collectionHistory:[],
  retiredOwned:{},retiredDeck:null,retiredExclusiveUpgrades:{}};
}
export function normalizeFleetInventory(value){
 const starter=createFleetInventory();
 if(!value||![2,3,4].includes(value.schema))return starter;
 const owned={...starter.owned},retiredOwned={};
 const store=(id,n)=>{if(typeof id==='string'&&id.length<120&&Number.isInteger(n)&&n>=0&&n<=999)
  retiredOwned[id]=Math.max(retiredOwned[id]||0,n);};
 for(const [id,n] of Object.entries(value.retiredOwned||{})){
  if(PREBOSS_BY_ID.has(id)&&Number.isInteger(n)&&n>=0&&n<=999)owned[id]=Math.max(owned[id]||0,n);else store(id,n);
 }
 let migratedFusion=0;
 for(const [id,n] of Object.entries(value.owned||{})){
  if(LEGACY_FUSION_BY_ID[id]){store(id,n);if(Number.isInteger(n)&&n>0&&n<=999)migratedFusion+=n;continue;}
  if(id==='trap-fusion-denial'){store(id,n);if(Number.isInteger(n)&&n>0)owned['counter-t05-l']=Math.max(owned['counter-t05-l']||0,Math.min(n,2));continue;}
  if(/^gen-/.test(id)&&generalCard(id)?.kind==='character'){store(id,n);continue;}
  if((generalCard(id)&&!generalCard(id).archiveOnly||bossCard(id)||PREBOSS_BY_ID.has(id))&&Number.isInteger(n)&&n>=0&&n<=999)
   owned[id]=bossCard(id)?Math.min(1,n):Math.max(owned[id]||0,n);
  else store(id,n);
 }
 if(migratedFusion)owned[FUSION_CARD_ID]=Math.min(2,(owned[FUSION_CARD_ID]||0)+migratedFusion);
 const candidate={...starter,owned,retiredOwned};
 // Optional presentation cursor, never an entitlement. The inventory already
 // contains the draw. Keep it in the same atomic write through unrelated saves.
 if(Number.isSafeInteger(value.market?.revision)&&value.market.revision>0){
  const {revision,pack}=value.market;
  candidate.market={revision,pack:null};
  if(pack&&['sealed','tray','cards','dispensed'].includes(pack.stage)&&
     Array.isArray(pack.cards)&&(pack.kind==='exchange'?pack.cards.length===1:dedicatedPackDefinition(pack.id)?dedicatedPackContentsValid(pack.id,pack.cards.map(c=>c?.id)):pack.cards.length===5)&&
     pack.cards.every(c=>typeof c?.id==='string'&&c.id.length<120&&generalCard(c.id))&&
     Array.isArray(pack.turned)&&pack.turned.length<=pack.cards.length&&
     pack.turned.every(i=>Number.isInteger(i)&&i>=0&&i<pack.cards.length)){
   candidate.market.pack={stage:pack.stage,turned:[...new Set(pack.turned)],
    cards:pack.cards.map(({id,fresh})=>({id,fresh:fresh===true})),
    ...(pack.kind==='exchange'?{kind:'exchange',rarity:pack.rarity}:{id:pack.id})};
  }
 }
 const oldDeck=Array.isArray(value.deck)?value.deck:[];
 candidate.deck=[]; // il mazzo manuale non è usato dalle partite nuove
 candidate.retiredDeck=Array.isArray(value.retiredDeck)?[...value.retiredDeck]:
  oldDeck.length?[...oldDeck]:null;
 candidate.territoryMarketRevisions=Object.fromEntries(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita'].filter(id=>Number.isSafeInteger(value.territoryMarketRevisions?.[id])&&value.territoryMarketRevisions[id]>0).map(id=>[id,value.territoryMarketRevisions[id]]));
 candidate.credits=clampInt(value.credits,0,1e9);
 candidate.minerals=clampInt(value.minerals,0,1e9);
 candidate.village=normalizeApprovedVillage(value.village);
 candidate.packsOpened=clampInt(value.packsOpened,0,1e7);
 candidate.equippedMother=shipConfig(value.equippedMother)&&!pendingMother(value.equippedMother)?value.equippedMother:'N00';
 const oldUpgrades={},upgrades={};
 const keep=(id,n)=>{if(typeof id==='string'&&id.length<120&&Number.isInteger(n)&&n>=1&&n<=MAX_EXCLUSIVE_UPGRADE)oldUpgrades[id]=n;};
 for(const [id,n] of Object.entries(value.retiredExclusiveUpgrades||{}))keep(id,n);
 for(const [id,n] of Object.entries(value.exclusiveUpgrades||{})){
  if(!Number.isInteger(n)||n<1||n>MAX_EXCLUSIVE_UPGRADE)continue;
  if(exclusiveCard(id)&&!exclusiveCard(id).archiveOnly)upgrades[id]=n;else keep(id,n);
 }
 candidate.exclusiveUpgrades=upgrades;
 candidate.retiredExclusiveUpgrades=oldUpgrades;
 candidate.claimedRewards=Array.isArray(value.claimedRewards)?
  [...new Set(value.claimedRewards.filter(x=>typeof x==='string'&&x.length<120))].slice(-4000):[];
 candidate.collectionHistory=Array.isArray(value.collectionHistory)?
  value.collectionHistory.filter(x=>x&&typeof x.action==='string').slice(-40):[];
 return candidate;
}
export function readFleetInventory(storage=globalThis.localStorage){
 let inventory;
 try{inventory=normalizeFleetInventory(JSON.parse(storage.getItem(FLEET_INVENTORY_KEY)||'null'));}
 catch{inventory=createFleetInventory();}
 // Importazione in sola lettura dei trofei ottenuti con vittorie precedenti.
 // Non modifica la collezione storica e non sblocca carte non possedute.
 try{
  const legacy=JSON.parse(storage.getItem('eclissi_special_collection_v1')||'null');
  if(legacy?.schemaVersion===1)for(const id of Object.keys(BOSS_CARDS))
   if(Number.isInteger(legacy.owned?.[id])&&legacy.owned[id]>0)inventory.owned[id]=1;
 }catch{/* Un archivio non leggibile non cancella i trofei già migrati. */}
 return inventory;
}
export function writeFleetInventory(inventory,storage=globalThis.localStorage){
 const safe=normalizeFleetInventory(inventory);
 storage.setItem(FLEET_INVENTORY_KEY,JSON.stringify(safe));
 return safe;
}
const record=(inventory,action,note)=>{
 const result=copy(inventory);
 result.collectionHistory=[...(result.collectionHistory||[]),{action,note}].slice(-40);
 return result;
};
export function selectFleetMother(inventory,shipId,ownedShips=[]){
 if(pendingMother(shipId))return {ok:false,reason:'Madre non ancora rilasciata',inventory};
 if(!shipConfig(shipId))return {ok:false,reason:'Navicella inesistente',inventory};
 if(ownedShips.length&&!ownedShips.includes(shipId))
  return {ok:false,reason:'Navicella non posseduta',inventory};
 const next=record(inventory,'ship','Madre '+shipId);
 next.equippedMother=shipId;
 return {ok:true,inventory:next};
}
export function exclusiveUpgradeCost(nextGrade){
 return [0,0,160,420][nextGrade]||Infinity;
}
export function upgradeFleetExclusive(inventory,cardId,shipId,shipLevel){
 const c=EXCLUSIVE_CARDS[cardId];
 if(!c||c.shipId!==shipId||c.playable===false)return {ok:false,reason:'Carta esclusiva non ancora utilizzabile',inventory};
 const current=inventory.exclusiveUpgrades[cardId]||1;
 if(current>=MAX_EXCLUSIVE_UPGRADE)return {ok:false,reason:'Già al grado massimo',inventory};
 if(!exclusiveUnlocked(cardId,shipId,shipLevel))
  return {ok:false,reason:'Carta non ancora sbloccata dalla navicella',inventory};
 if(!canUpgradeEffect(c,current))
  return {ok:false,reason:'Questo effetto è già al massimo: nessun costo applicato',inventory};
 const nextGrade=current+1;
 if(shipLevel<(nextGrade===2?3:5))
  return {ok:false,reason:'Livello navicella insufficiente',inventory};
 const cost=exclusiveUpgradeCost(nextGrade);
 if(inventory.credits<cost)return {ok:false,reason:'Crediti insufficienti',inventory};
 const next=record(inventory,'upgrade',c.name+' grado '+nextGrade);
 next.credits-=cost;next.exclusiveUpgrades[cardId]=nextGrade;
 return {ok:true,inventory:next,spent:cost,grade:nextGrade};
}
export function claimFleetReward(inventory,uniqueKey,amount){
 if(typeof uniqueKey!=='string'||!uniqueKey||uniqueKey.length>120)return {ok:false,reason:'Ricompensa non valida',inventory};
 if(inventory.claimedRewards.includes(uniqueKey))
  return {ok:false,reason:'Ricompensa già riscattata',inventory};
 if(!Number.isInteger(amount)||amount<0||amount>10000)
  return {ok:false,reason:'Crediti ricompensa non validi',inventory};
 const next=record(inventory,'reward',uniqueKey);
 next.credits=Math.min(1e9,next.credits+amount);
 next.claimedRewards.push(uniqueKey);
 return {ok:true,inventory:next,credits:amount};
}
export function fleetRewardForBattle({winner,mode='campaign',sector=1,boss=false}){
 if(winner!=='A')return 15;
 const tier=clampInt(sector,1,120);
 return 45+Math.min(75,Math.floor(tier/4))+(boss?60:0)+(mode==='pvp'?20:0);
}
export function usableFleetExclusives(inventory,shipId,level){
 return eligibleExclusives(shipId,level).filter(def=>def.playable!==false)
  .map(def=>({...def,grade:inventory.exclusiveUpgrades[def.id]||1}));
}
export function inventorySummary(inv){
 return {cards:Object.keys(inv.owned).length,copies:Object.values(inv.owned).reduce((s,x)=>s+x,0),
  credits:inv.credits,deckSize:inv.deck.length,upgradedExclusives:Object.keys(inv.exclusiveUpgrades).length};
}

// Manual Home trial only. Keep the normal balance and any outstanding jobs intact.
export function advanceHangarTrial(expectedLevel,storage=globalThis.localStorage){
 const current=readFleetInventory(storage),track=current.village.tracks.hangar;
 if(track.job||track.level!==expectedLevel||track.level>=APPROVED_VILLAGE_TRACKS.hangar.max)return {ok:false};
 const tracks={...current.village.tracks,hangar:{level:track.level+1,job:null}};
 const inventory=writeFleetInventory({...current,village:{...current.village,tracks}},storage);
 return {ok:true,inventory};
}

export function purchaseApprovedVillageUpgrade(track,playerLevel,storage=globalThis.localStorage){
 try{
  const current=readFleetInventory(storage),result=startApprovedVillageUpgrade(current,track,playerLevel);
  if(!result.ok)return result;
  return {...result,inventory:writeFleetInventory(result.inventory,storage)};
 }catch(e){return {ok:false,reason:e.message||'Upgrade non salvato'};}
}

export function saveApprovedDailyMissionResult(battle,initialSupportCount,storage=globalThis.localStorage){
 const result=recordApprovedDailyMissionBattle(readFleetInventory(storage),battle,initialSupportCount);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function redeemApprovedDailyMission(id,storage=globalThis.localStorage){
 const result=claimApprovedDailyMission(readFleetInventory(storage),id);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function saveApprovedMotherBattleResult(outcome,storage=globalThis.localStorage){
 const result=recordApprovedMotherBattle(readFleetInventory(storage),outcome);
 if(!result.ok||result.ignored||result.duplicate)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function redeemApprovedRepairUnit(instanceId,storage=globalThis.localStorage){
 const result=spendApprovedRepairUnit(readFleetInventory(storage),instanceId);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function saveApprovedSpecialChestDiscovery(collection,chestId,encounterId,storage=globalThis.localStorage){
 const result=discoverApprovedSpecialChest(readFleetInventory(storage),collection,chestId,encounterId);
 if(!result.ok||result.alreadyDiscovered)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function redeemApprovedSpecialChest(collection,chestId,playerLevel=1,storage=globalThis.localStorage){
 const result=openApprovedSpecialChest(readFleetInventory(storage),collection,chestId,{playerLevel});
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function saveApprovedNormalChestDiscovery(collection,chestId,encounterId,storage=globalThis.localStorage){
 const result=discoverApprovedNormalChest(readFleetInventory(storage),collection,chestId,encounterId);
 if(!result.ok||result.alreadyDiscovered)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function redeemApprovedNormalChest(collection,chestId,playerLevel=1,storage=globalThis.localStorage){
 const result=openApprovedNormalChest(readFleetInventory(storage),collection,chestId,{playerLevel});
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function saveApprovedTerritorySecret(collection,secretId,encounterId,storage=globalThis.localStorage){
 const result=discoverApprovedTerritorySecret(readFleetInventory(storage),collection,secretId,encounterId);
 if(!result.ok||result.alreadyDiscovered)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function purchaseApprovedCryptRestoration(collection,element,storage=globalThis.localStorage){
 const result=startApprovedCryptRestoration(readFleetInventory(storage),collection,element);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function installApprovedCryptMother(collection,element,storage=globalThis.localStorage){
 const result=placeApprovedCryptMother(readFleetInventory(storage),collection,element);
 if(!result.ok||result.alreadyPlaced)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function openApprovedCryptPortal(collection,storage=globalThis.localStorage){
 const result=revealApprovedCryptPortal(readFleetInventory(storage),collection);
 if(!result.ok||result.alreadyRevealed)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function saveApprovedEscalationStart(collection,supports,seriesId,storage=globalThis.localStorage){
 const result=startApprovedEscalationAttempt(readFleetInventory(storage),collection,supports,seriesId);
 if(!result.ok||result.resume)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function saveApprovedEscalationReservation(collection,seriesId,motherId,deckIndex,storage=globalThis.localStorage){
 const seed=Math.floor(Math.random()*0x7fffffff)+1;
 const result=reserveApprovedEscalationMatch(readFleetInventory(storage),collection,seriesId,motherId,deckIndex,seed);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
export function saveApprovedEscalationResult(collection,seriesId,matchId,winner,storage=globalThis.localStorage){
 const result=settleApprovedEscalationMatch(readFleetInventory(storage),collection,seriesId,matchId,winner);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function ensureApprovedPlayerProgress(legacyLevel,legacyXp,storage=globalThis.localStorage){
 const result=initializeApprovedPlayerProgress(readFleetInventory(storage),legacyLevel,legacyXp);
 if(!result.ok||result.alreadyInitialized)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}

export function redeemApprovedAcceleration(kind,id,storage=globalThis.localStorage){
 const result=spendApprovedAcceleration(readFleetInventory(storage),kind,id);
 if(!result.ok)return result;
 return {...result,inventory:writeFleetInventory(result.inventory,storage)};
}
