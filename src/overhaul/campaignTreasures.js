import {APPROVED_SPECIAL_CAMPAIGN_CHESTS,approvedSpecialChestKeys} from '../officialBossMotherShips.js';
import {approvedCampaignAtlas} from './territoryNavigation.js';
import {normalizeApprovedVillage} from './villageProgression.js';
import {isApprovedReservedPrebuiltCard} from '../fleetNext/nextDeckLoadout.js';
import {OFFICIAL_CARD_BY_ID} from './progressionCatalog.js';

// Exact cross-territory keys are derived from the persisted single-match star
// record. The map provides a hint, never a requirement for earning a key.
export function approvedSpecialChestStatus(inventory,collection,now=Date.now(),chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS){
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 const grantedKeys=new Set(approvedSpecialChestKeys(collection?.approvedEncounterBestStars,chests));
 const accessible=new Set(approvedCampaignAtlas(collection,inventory).filter(t=>t.unlocked).map(t=>t.element));
 return chests.map(chest=>({...chest,accessible:accessible.has(chest.element),
  discovered:treasures.discoveredChests.includes(chest.chestId),
  opened:treasures.openedChests.includes(chest.chestId),keyOwned:grantedKeys.has(chest.keyId),
  rewardConfigured:Boolean(chest.rewardCardId&&isApprovedReservedPrebuiltCard(chest.rewardCardId)&&OFFICIAL_CARD_BY_ID[chest.rewardCardId])}));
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
export function openApprovedSpecialChest(inventory,collection,chestId,now=Date.now(),chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS){
 const status=approvedSpecialChestStatus(inventory,collection,now,chests).find(c=>c.chestId===chestId);
 if(!status?.accessible||!status.discovered)return {ok:false,reason:'not_discovered',inventory};
 if(status.opened)return {ok:false,reason:'already_opened',inventory};
 if(!status.keyOwned)return {ok:false,reason:'missing_key',inventory};
 // Configured reserved prize and opening are written together, never a
 // placeholder or a duplicate reward from an already-opened chest.
 if(!status.rewardConfigured||new Set(chests.map(c=>c.rewardCardId).filter(Boolean)).size!==chests.filter(c=>c.rewardCardId).length)
  return {ok:false,reason:'reward_pending',inventory};
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures,id=status.rewardCardId;
 return {ok:true,rewardCardId:id,inventory:{...inventory,owned:{...inventory.owned,[id]:Math.max(1,inventory.owned?.[id]||0)},
  village:{...village,treasures:{...treasures,openedChests:[...treasures.openedChests,chestId]}}}};
}
