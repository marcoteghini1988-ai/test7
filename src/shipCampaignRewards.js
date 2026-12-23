import {grantApprovedMapFragments} from './overhaul/campaignTreasures.js';
import {readFleetInventory,writeFleetInventory} from './fleetNext/collection.js';
import {approvedDailyMissionStars,queueApprovedCampaignResult,removeApprovedCampaignResult,recordApprovedMotherBattle,recordApprovedDailyMissionStars,settleApprovedCampaignEconomy} from './overhaul/villageProgression.js';
import {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS,approvedTerritoryVictoryStatus,approvedBestSingleMatchStars,approvedCampaignEncounterForBattle,approvedCampaignBattleStars} from './officialBossMotherShips.js';
import {unlockedPrebossShopCards} from './overhaul/campaignEncounterMothers.js';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT} from './fleetNext/supportModelRegistry.js';
// Navicelle ottenibili nella nuova campagna matematica.
// Progressione esplicita, una carta PERMANENTE per soglia. Le vittorie ripetute
// non duplicano il modello né generano crediti per altre navicelle.
// Non introduce monete, transazioni o prezzi senza un'economia approvata.
import {collectibleMotherMinimumRarity} from './fleetNext/shipRarity.js';
import {readShipCollection,updateShipCollection,grantShipCard} from './shipCollection.js';
import {SUPPORT_SLOT_CAMPAIGN_UNLOCKS,supportMilestoneForSector} from './fleetNext/supportCampaign.js';
import {readSupportCollection,writeSupportCollection,claimSupportSlotMilestone,
 grantSupportInstance,equipSupportInstance} from './fleetNext/supportCollection.js';
export {SUPPORT_SLOT_CAMPAIGN_UNLOCKS} from './fleetNext/supportCampaign.js';

export const SHIP_CAMPAIGN_UNLOCKS=Object.freeze([
 {sector:3,shipId:'C01'},{sector:6,shipId:'C02'},
 {sector:9,shipId:'C03'},
 {sector:15,shipId:'R01'},{sector:20,shipId:'R02'},
 {sector:30,shipId:'R04'},
 {sector:40,shipId:'E01'},{sector:50,shipId:'E02'},
 
 {sector:80,shipId:'L01'},
 {sector:100,shipId:'L03'},{sector:110,shipId:'L04'}
].map(row=>Object.freeze({...row})));

export function shipUnlockForSector(mode,globalSector){
 if(!['adventure','campaign'].includes(mode)||!Number.isInteger(globalSector))return null;
 return SHIP_CAMPAIGN_UNLOCKS.find(item=>item.sector===globalSector)??null;
}

export async function claimCampaignShipUnlock(mode,globalSector,storage=globalThis.localStorage){
 const reward=shipUnlockForSector(mode,globalSector);
 if(!reward)return {granted:false,shipId:null,reason:'no_ship_milestone'};
 // In caso di salvataggio illegibile la scrittura fallisce senza cancellare
 // nulla; l'uscita dalla battaglia continua a gestire il suo risultato.
 let earned=false;
 const collection=await updateShipCollection(current=>{
  if(current.cards.some(card=>card.shipId===reward.shipId))return current;
  earned=true;
  return grantShipCard(current,reward.shipId);
 },storage);
 return {granted:earned,shipId:reward.shipId,collection,
  reason:earned?'unlocked':'already_owned'};
}


// Sblocco permanente della FORMAZIONE: un settore vinto una sola volta.
// Salvataggio atomico in un'unica chiave: lo slot e la copia-premio non
// si separano anche se localStorage non completa la scrittura.
export function claimCampaignSupportUnlock(mode,globalSector,storage=globalThis.localStorage){
 const milestone=supportMilestoneForSector(mode,globalSector);
 if(!milestone)return {granted:false,slot:null,reason:'no_support_milestone'};
 const current=readSupportCollection(storage);
 if(current.claimedMilestones.includes(milestone.milestone))
  return {granted:false,slot:milestone.slot,reason:'already_claimed'};
 let next=claimSupportSlotMilestone(current,milestone.milestone);
 next=grantSupportInstance(next,milestone.supportId);
 const instanceId=next.owned.at(-1).instanceId;
 const freeSlot=milestone.slot<next.unlockedSlots&&next.equipped[milestone.slot]===null?
  milestone.slot:next.equipped.findIndex((id,index)=>index<next.unlockedSlots&&id===null);
 if(freeSlot>=0)next=equipSupportInstance(next,freeSlot,instanceId);
 const collection=writeSupportCollection(next,storage);
 return {granted:true,slot:milestone.slot,instanceId,supportId:milestone.supportId,collection};
}

// Settlement for the approved ten-Guardian campaign. The caller must pass
// the committed battle result and verified encounter stars, not client input.
// Support access is a derived shop entitlement, never an automatic gift.
export async function claimApprovedGuardianVictory(result,verifiedEncounterStars,storage=globalThis.localStorage){
 const guardian=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.bossEncounterId===result?.encounterId);
 if(!guardian||result?.mode!=='campaign'||result?.winner!=='A'||result?.motherId!==guardian.motherId||
  guardian.designPending||!approvedTerritoryVictoryStatus(guardian.order,verifiedEncounterStars).bossRevealed)
  return {granted:false,reason:'unverified_guardian_victory'};
 let claimed=false;
 const collection=await updateShipCollection(current=>{
  const claims=current.approvedGuardianClaims||[];
  if(claims.includes(guardian.bossEncounterId))return current;
  claimed=true;
  const next=grantShipCard(current,guardian.motherId,collectibleMotherMinimumRarity(guardian.motherId));
  return {...next,approvedGuardianClaims:[...claims,guardian.bossEncounterId]};
 },storage);
 return {granted:claimed,reason:claimed?'unlocked':'already_claimed',motherId:guardian.motherId,
  supportModelId:APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT[guardian.element],collection};
}
export function approvedGuardianUnlockedSupportModels(collection){
 const claims=new Set(collection?.approvedGuardianClaims||[]);
 return APPROVED_TEN_GUARDIAN_ROSTER.filter(g=>!g.designPending&&claims.has(g.bossEncounterId))
  .map(g=>APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT[g.element]);
}

// Record the actual fixed-model encounter separately from historical aggregate
// stars. One or two stars unlock progress, three in A SINGLE match unlock Shop.
export async function recordApprovedPrebossVictory(result,storage=globalThis.localStorage){
 const encounter=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(e=>e.id===result?.encounterId);
 if(!encounter||result?.mode!=='campaign'||result?.winner!=='A'||result?.enemyMotherId!==encounter.cardId||
  !Array.isArray(result?.stars)||result.stars.length!==3||result.stars.some(s=>typeof s!=='boolean')||result.stars[0]!==true)
  return {ok:false,reason:'unverified_encounter_victory'};
 let firstVictory=false,newPerfect=false;
 const collection=await updateShipCollection(current=>{
  const old=current.approvedEncounterBestStars||{},previous=old[encounter.id]||0;
  const best=approvedBestSingleMatchStars(previous,result.stars);
  firstVictory=previous===0;newPerfect=previous<3&&best===3;
  return {...current,approvedEncounterBestStars:{...old,[encounter.id]:best}};
 },storage);
 return {ok:true,firstVictory,newPerfect,collection,shopCards:approvedPrebossShopEntitlements(collection)};
}
export function approvedPrebossShopEntitlements(collection){
 return unlockedPrebossShopCards(collection?.approvedEncounterBestStars,APPROVED_TEN_CAMPAIGN_ENCOUNTERS);
}

/** Stage the actual completed offline battle synchronously before showing the
 * victory panel. If the app is closed before async rewards finish, the same
 * journal is resumed on next Home open. Server matches must settle server-side.
 */
export function stageApprovedFinishedCampaignBattle(session,battle,storage=globalThis.localStorage,now=Date.now()){
 if(!session?.approvedEncounterId||!session.approvedMotherInstance||battle?.phase!=='finished'||!['A','B'].includes(battle.winner))
  return {ok:false,reason:'invalid_battle'};
 const collection=readShipCollection(storage),approved=approvedCampaignEncounterForBattle(session.approvedEncounterId,collection.approvedEncounterBestStars);
 if(!approved||battle.sides?.B?.ships?.[0]?.id!==approved.motherId)return {ok:false,reason:'invalid_encounter'};
 const matchId='campaign:'+session.approvedEncounterId+':'+battle.startedAtMs+':'+battle.seed;
 const finishedAt=Number.isSafeInteger(battle.finishedAtMs)&&battle.finishedAtMs>=0?Math.min(battle.finishedAtMs,now):now;
 const initialSupportCount=session.battle.sides.A.escorts.filter(e=>!e.counterClone).length;
 const result={matchId,encounterId:approved.id,enemyMotherId:approved.motherId,...session.approvedMotherInstance,
  winner:battle.winner,finishedAt,rounds:battle.round||1,stars:approvedCampaignBattleStars(battle),dailyStars:approvedDailyMissionStars(battle,initialSupportCount)};
 const inventory=readFleetInventory(storage);
 if(inventory.village.repairs.settled.includes(matchId)&&!inventory.village.pendingCampaignResults.some(r=>r.matchId===matchId))return {ok:true,matchId,alreadySettled:true};
 const queued=queueApprovedCampaignResult(inventory,result,now);
 if(!queued.ok)return queued;
 if(!queued.alreadyQueued)writeFleetInventory(queued.inventory,storage);
 return {ok:true,matchId};
}
export async function settleApprovedFinishedCampaignResult(matchId,storage=globalThis.localStorage){
 const entry=readFleetInventory(storage).village.pendingCampaignResults.find(r=>r.matchId===matchId);
 if(!entry)return {ok:true,alreadySettled:true};
 const collection=readShipCollection(storage),approved=approvedCampaignEncounterForBattle(entry.encounterId,collection.approvedEncounterBestStars);
 if(!approved||approved.motherId!==entry.enemyMotherId)return {ok:false,reason:'invalid_encounter'};
 if(entry.winner==='A'){
  if(approved.kind==='preboss'){
   const result=await recordApprovedPrebossVictory({mode:'campaign',winner:'A',encounterId:approved.id,enemyMotherId:entry.enemyMotherId,stars:entry.stars},storage);
   if(!result.ok)return result;
  }else{
   const result=await claimApprovedGuardianVictory({mode:'campaign',winner:'A',encounterId:approved.id,motherId:entry.enemyMotherId},collection.approvedEncounterBestStars,storage);
   if(!result.granted&&result.reason!=='already_claimed')return {ok:false,reason:result.reason};
  }
 }
 // Read latest wallet after ship settlement. Repair and daily completion
 // and journal removal are one inventory write; retry is idempotent.
 const current=readFleetInventory(storage);
 const repair=recordApprovedMotherBattle(current,{mode:'campaign',...entry,won:entry.winner==='A'},entry.finishedAt);
 if(!repair.ok)return repair;
 const daily=recordApprovedDailyMissionStars(repair.inventory,entry.dailyStars,entry.finishedAt);
 if(!daily.ok)return daily;
 const fragments=entry.winner==='A'&&approved.kind==='preboss'?grantApprovedMapFragments(daily.inventory,'battle',approved.id):{inventory:daily.inventory};
 const economy=settleApprovedCampaignEconomy(fragments.inventory,entry,approved);
 if(!economy.ok)return economy;
 writeFleetInventory(removeApprovedCampaignResult(economy.inventory,matchId),storage);
 return {ok:true,reward:economy.reward,firstVictory:economy.firstVictory};
}
export async function flushApprovedFinishedCampaignResults(storage=globalThis.localStorage){
 const pending=readFleetInventory(storage).village.pendingCampaignResults;
 const results=[];
 for(const r of pending)results.push(await settleApprovedFinishedCampaignResult(r.matchId,storage));
 return results;
}
