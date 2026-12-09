// Read-only canonical adapter. Native candidate actors never specify deck,
// strength, rewards or victory. The existing progression/battle engine owns them.
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {worldSector} from './worldCatalog.js';
import {campaignEncounterForSession} from './campaignEncounterMothers.js';
import {officialBossEncounter} from '../officialBossEncounter.js';
export function nativeEncounterDescriptor(order,level){
 if(!Number.isInteger(order)||!Number.isInteger(level)||level<1||level>10)return null;
 const planet=PHASE16A_CAMPAIGN_PLANETS.find(p=>p.order===order),sector=planet&&worldSector(planet.id,level);
 if(!sector)return null;
 const query={mode:'adventure',sectorNumber:sector.globalSector,planetId:sector.planetId,sectorLevel:level};
 if(level===10){const boss=officialBossEncounter(query);return boss?Object.freeze({order,sector,id:'battle:'+order+':'+level,encounterId:boss.motherShipId,label:boss.name,isBoss:true}):null;}
 const e=campaignEncounterForSession(query);
 return e?Object.freeze({order,sector,id:'battle:'+order+':'+level,encounterId:e.id,characterId:e.characterId,label:e.nameIt,rarity:e.rarity,isBoss:false}):null;
}
export function validateNativeEncounter(order,anchor,request){
 const d=nativeEncounterDescriptor(order,Number(anchor?.sectorLevel));
 if(!d||!request||!Number.isInteger(anchor?.sectorLevel)||anchor.id!==d.id||anchor.planetId!==d.sector.planetId||anchor.encounterId!==d.encounterId||(!d.isBoss&&anchor.characterId!==d.characterId)||!anchor.localNodeId)return null;
 if(request.anchorId!==anchor.id||request.planetId!==anchor.planetId||request.sectorLevel!==anchor.sectorLevel||request.encounterId!==anchor.encounterId)return null;
 return d;
}
