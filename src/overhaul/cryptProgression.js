import {APPROVED_TEN_GUARDIAN_ROSTER,approvedCryptProgress} from '../officialBossMotherShips.js';
import {normalizeApprovedVillage} from './villageProgression.js';

// Candidate mineral/time schedule only; final economy balancing is point 7.
export const APPROVED_CRYPT_RESTORATION_CANDIDATES=Object.freeze([
 [5,2],[8,4],[11,6],[15,10],[20,15],[26,20],[33,30],[42,40],[52,50],[65,60]
].map(([minerals,minutes])=>Object.freeze({minerals,minutes})));
export function approvedCryptView(inventory,collection,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),claims=new Set(collection?.approvedGuardianClaims||[]);
 const records=Object.fromEntries(APPROVED_TEN_GUARDIAN_ROSTER.map(g=>{
  const owned=(collection?.cards||[]).some(c=>c.shipId===g.motherId);
  const state=village.cryptStations[g.element]||{restored:false,motherPlaced:false,job:null};
  return [g.element,{...state,bossDefeated:claims.has(g.bossEncounterId),motherPlaced:state.motherPlaced&&owned,owned}];
 }));
 const progress=approvedCryptProgress(records);
 return {...progress,portalRevealed:progress.secretTerritoryUnlocked&&village.cryptPortalRevealed,
  stations:progress.stations.map((station,i)=>{
   const guardian=APPROVED_TEN_GUARDIAN_ROSTER[i],record=records[station.element];
   return {...station,guardian,owned:record.owned,job:record.job,remainingMs:record.job?Math.max(0,record.job.readyAt-now):0,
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
