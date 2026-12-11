import {APPROVED_SPECIAL_CAMPAIGN_CHESTS,approvedSpecialChestKeys} from '../officialBossMotherShips.js';
import {approvedCampaignAtlas} from './territoryNavigation.js';
import {normalizeApprovedVillage} from './villageProgression.js';
import {isApprovedReservedPrebuiltCard} from '../fleetNext/nextDeckLoadout.js';
import {OFFICIAL_CARD_BY_ID,drawApprovedProgressionCards} from './progressionCatalog.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';

// Exact cross-territory keys are derived from the persisted single-match star
// record. The map provides a hint, never a requirement for earning a key.
export function approvedSpecialChestStatus(inventory,collection,now=Date.now(),chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS){
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 const grantedKeys=new Set(approvedSpecialChestKeys(collection?.approvedEncounterBestStars,chests));
 const accessible=new Set(approvedCampaignAtlas(collection,inventory).filter(t=>t.unlocked).map(t=>t.element));
 return chests.map(chest=>({...chest,accessible:accessible.has(chest.element),
  discovered:treasures.discoveredChests.includes(chest.chestId),
  opened:treasures.openedChests.includes(chest.chestId),keyOwned:grantedKeys.has(chest.keyId),
  rewardConfigured:Boolean(approvedSpecialChestRewardProfile(chest,1))}));
}
export function discoverApprovedSpecialChest(inventory,collection,chestId,encounterId,now=Date.now()){
 const status=approvedSpecialChestStatus(inventory,collection,now).find(c=>c.chestId===chestId);
 if(!status?.accessible)return {ok:false,reason:'territory_locked',inventory};
 const region=approvedCampaignAtlas(collection,inventory).find(t=>t.element===status.element);
 if(encounterId!==status.discoveryEncounterId||!region?.nodes.some(n=>n.id===encounterId&&n.available))return {ok:false,reason:'not_found_at_location',inventory};
 if(status.discovered)return {ok:true,inventory,alreadyDiscovered:true};
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 return {ok:true,inventory:{...inventory,village:{...village,treasures:{...treasures,discoveredChests:[...treasures.discoveredChests,chestId]}}}};
}

/* Candidate economy profiles: difficulty is the later of chest and key-holder
 * territories, additionally capped by actual player level. Late opening cannot
 * turn an early chest into unrestricted Legendary loot.
 */
export function approvedSpecialChestRewardProfile(chest,playerLevel){
 const stage=chest?.rewardStage;
 if(!Number.isInteger(stage)||stage<1||stage>10||!Number.isInteger(playerLevel)||playerLevel<1||!['pack','single','resources'].includes(chest?.rewardKind))return null;
 const stageRank=stage<=3?0:stage<=6?1:stage<=8?2:3;
 const playerRank=playerLevel<8?0:playerLevel<20?1:playerLevel<32?2:3;
 const maxRarity=SHIP_RARITIES[Math.min(stageRank,playerRank)];
 const count=chest.rewardKind==='pack'?(stage<=3?3:stage<=6?4:5):chest.rewardKind==='single'?1:0;
 return {kind:chest.rewardKind,stage,maxRarity,count,credits:chest.rewardKind==='resources'?40+stage*15:stage*5,
  minerals:chest.rewardKind==='resources'?4+stage:2+Math.floor(stage/2)};
}
export function openApprovedSpecialChest(inventory,collection,chestId,{playerLevel=1,now=Date.now(),random=Math.random,chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS}={}){
 const status=approvedSpecialChestStatus(inventory,collection,now,chests).find(c=>c.chestId===chestId);
 if(!status?.accessible||!status.discovered)return {ok:false,reason:'not_discovered',inventory};
 if(status.opened)return {ok:false,reason:'already_opened',inventory};
 if(!status.keyOwned)return {ok:false,reason:'missing_key',inventory};
 const profile=approvedSpecialChestRewardProfile(status,playerLevel);
 if(!profile)return {ok:false,reason:'reward_pending',inventory};
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 let payout,cards=[];
 // A specific reserved reward is optional, never required. If later selected,
 // it must be unique and level-appropriate; ordinary draws cannot leak it.
 if(status.rewardCardId){
  const card=OFFICIAL_CARD_BY_ID[status.rewardCardId],same=chests.filter(c=>c.rewardCardId===status.rewardCardId);
  if(profile.kind!=='single'||!card||!isApprovedReservedPrebuiltCard(card.id)||same.length!==1||SHIP_RARITIES.indexOf(card.rarita)>SHIP_RARITIES.indexOf(profile.maxRarity))
   return {ok:false,reason:'reward_pending',inventory};
  payout={...inventory,owned:{...inventory.owned,[card.id]:Math.max(1,inventory.owned?.[card.id]||0)}};cards=[card.id];
 }else{
  const draw=drawApprovedProgressionCards(inventory,profile.count,profile.maxRarity,random);
  if(!draw.ok)return draw;
  payout=draw.inventory;cards=draw.cards;
  // If a collector already owns every eligible copy, compensate the missing
  // draw with candidate in-game credits rather than block the chest forever.
  profile.credits+=draw.undelivered*10;
 }
 return {ok:true,rewards:{...profile,cards},inventory:{...payout,credits:Math.min(1e9,(payout.credits||0)+profile.credits),minerals:Math.min(1e9,(payout.minerals||0)+profile.minerals),
  village:{...village,treasures:{...treasures,openedChests:[...treasures.openedChests,chestId]}}}};
}
