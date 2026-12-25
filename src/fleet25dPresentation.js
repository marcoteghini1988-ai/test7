import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT,SUPPORT_MODEL_BY_SHIP_ID} from './fleetNext/supportModelRegistry.js';
import {SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {escortArtwork} from './fleetBattleModels.js';
import {campaignEncounterMotherById} from './overhaul/campaignEncounterMothers.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {machineVisualMobility,machineWearStage} from './machineGroundPresentation.js';

// Presentation only: canonical, obtainable Support editions, and fixed Pre-boss mothers.
// Legacy aliases, fused units, counter replicas, reserved units and Guardian mothers keep their existing renderer.
const supportedModels=new Set(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT));
export const approvedSpriteSupport=(id,rarity,catalogId)=>supportedModels.has(id)&&catalogId==='support-model-'+id.toLowerCase()&&
 SHIP_RARITIES.indexOf(rarity)>=SHIP_RARITIES.indexOf(SUPPORT_MODEL_BY_SHIP_ID[id].rarita);
export function supportSprite25D(id,rarity,catalogId,side,root='/assets'){
 if(!approvedSpriteSupport(id,rarity,catalogId))return null;
 const art=escortArtwork({shipModelId:id,supportRarity:rarity},side,root);
 return art?{art,mobility:machineVisualMobility('support',id)}:null;
}
export function escortSprite25D(escort,side,root='/assets'){
 if(escort?.fused||escort?.fusionPairCardId||escort?.counterClone)return null;
 return supportSprite25D(escort?.shipModelId,escort?.supportRarity||escort?.rarita,escort?.catalogSupportId,side,root);
}
export function prebossSprite25D(id,rarity,side,root='/assets'){
 const npc=campaignEncounterMotherById(id);
 if(!npc||rarity!==npc.rarity)return null;
 const art=motherMachineBattleArt(id,rarity,side,root);
 const mobility=machineVisualMobility('mother',npc.modelId,{resolved:true});
 return art?{art,mobility}:null;
}
export const spriteWearStage=machineWearStage;
