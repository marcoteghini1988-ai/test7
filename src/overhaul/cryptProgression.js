import {APPROVED_TEN_GUARDIAN_ROSTER,approvedCryptProgress} from '../officialBossMotherShips.js';
import {rarityIndex} from '../fleetNext/shipRarity.js';
import {normalizeApprovedVillage} from './villageProgression.js';

// The first pedestal starts ready. The nine paid jobs run from 3 h to 7 d,
// evenly spaced and rounded to the nearest hour. Mineral costs remain candidates.
export const APPROVED_CRYPT_RESTORATION_HOURS=Object.freeze([0,3,24,44,65,86,106,127,147,168]);
export const APPROVED_CRYPT_RESTORATION_CANDIDATES=Object.freeze(
 [0,8,11,15,20,26,33,42,52,65].map((minerals,i)=>
  Object.freeze({minerals,minutes:60*APPROVED_CRYPT_RESTORATION_HOURS[i]})));

export function approvedCryptView(inventory,collection,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),claims=new Set(collection?.approvedGuardianClaims||[]);
 const records=Object.fromEntries(APPROVED_TEN_GUARDIAN_ROSTER.map((g,index)=>{
  // A pedestal for Vortiluce displays the highest owned evolution, independent of the order of duplicate cards.
  const copies=(collection?.cards||[]).filter(c=>c.shipId===g.motherId);
  const card=['N00','E02'].includes(g.motherId)?copies.reduce((best,c)=>!best||rarityIndex(c.rarita)>rarityIndex(best.rarita)?c:best,null):copies[0],owned=!!card;
  const state=village.cryptStations[g.element]||{restored:false,motherPlaced:false,job:null};
  const record={...state,...(index===0?{restored:true,job:null}:{}),bossDefeated:claims.has(g.bossEncounterId),motherPlaced:state.motherPlaced&&owned,owned,motherRarity:['N00','R01','E01','E02'].includes(g.motherId)?card?.rarita:undefined};
  if(g.motherId==='L-GRAVITY')record.motherRarity=copies.reduce((best,c)=>!best||rarityIndex(c.rarita)>rarityIndex(best.rarita)?c:best,null)?.rarita;
  return [g.element,record];
 }));
 const progress=approvedCryptProgress(records);
 const restoredCount=Object.values(records).filter(station=>station.restored).length;
 return {...progress,restoredCount,portalRevealed:progress.secretTerritoryUnlocked&&village.cryptPortalRevealed,
  stations:progress.stations.map((station,i)=>{
   const guardian=APPROVED_TEN_GUARDIAN_ROSTER[i],record=records[station.element];
   return {...station,restored:record.restored,guardian,owned:record.owned,motherRarity:record.motherRarity,job:record.job,remainingMs:record.job?Math.max(0,record.job.readyAt-now):0,
    plan:APPROVED_CRYPT_RESTORATION_CANDIDATES[i]};
  })};
}
export function startApprovedCryptRestoration(inventory,collection,element,now=Date.now()){
 const view=approvedCryptView(inventory,collection,now),station=view.stations.find(s=>s.element===element);
 if(!station?.territoryUnlocked||!station.bossDefeated||!station.owned)return {ok:false,reason:'guardian_not_defeated',inventory};
 if(station.restored)return {ok:false,reason:'already_restored',inventory};
 if(station.job)return {ok:false,reason:'working',inventory};
 if((inventory?.minerals||0)<station.plan.minerals)return {ok:false,reason:'minerals',inventory};
 const village=normalizeApprovedVillage(inventory.village,now);
 return {ok:true,inventory:{...inventory,minerals:inventory.minerals-station.plan.minerals,
  village:{...village,cryptStations:{...village.cryptStations,[element]:{restored:false,motherPlaced:false,job:{startedAt:now,readyAt:now+station.plan.minutes*60000}}}}}};
}
export function placeApprovedCryptMother(inventory,collection,element,now=Date.now()){
 const view=approvedCryptView(inventory,collection,now),station=view.stations.find(s=>s.element===element);
 if(!station?.territoryUnlocked||!station.bossDefeated||!station.owned||!station.restored)return {ok:false,reason:'station_not_ready',inventory};
 if(station.motherPlaced)return {ok:true,inventory,alreadyPlaced:true};
 const village=normalizeApprovedVillage(inventory.village,now);
 return {ok:true,inventory:{...inventory,village:{...village,cryptStations:{...village.cryptStations,[element]:{restored:true,motherPlaced:true,job:null}}}}};
}
export function revealApprovedCryptPortal(inventory,collection,now=Date.now()){
 const view=approvedCryptView(inventory,collection,now);
 if(!view.secretTerritoryUnlocked)return {ok:false,reason:'incomplete_crypt',inventory};
 if(view.portalRevealed)return {ok:true,inventory,alreadyRevealed:true};
 const village=normalizeApprovedVillage(inventory.village,now);
 return {ok:true,inventory:{...inventory,village:{...village,cryptPortalRevealed:true}}};
}
