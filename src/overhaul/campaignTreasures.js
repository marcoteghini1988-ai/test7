import {APPROVED_SPECIAL_CAMPAIGN_CHESTS,APPROVED_TEN_CAMPAIGN_ENCOUNTERS,approvedSpecialChestKeys} from '../officialBossMotherShips.js';
import {approvedCampaignAtlas,APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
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

/* Normal chests are hidden along reachable paths without needing a key.
 * Two candidate placements per territory, separate from the special chest.
 * Final quantity/placement and numerical values remain a balance/art task.
 */
export const APPROVED_NORMAL_CAMPAIGN_CHESTS=Object.freeze(APPROVED_TERRITORY_LAYOUTS.flatMap(region=>{
 const special=APPROVED_SPECIAL_CAMPAIGN_CHESTS.find(c=>c.element===region.element);
 const placement=region.nodes.filter(n=>n.id!==special.discoveryEncounterId);
 return [placement[1],placement[5]].map((node,i)=>Object.freeze({
  chestId:'TEN-NORMAL-'+region.element.toUpperCase()+'-'+(i+1),element:region.element,order:region.order,discoveryEncounterId:node.id,
  rewardStage:region.order,rewardKind:i===0?'resources':'pack'
 }));
}));
export function approvedNormalChestStatus(inventory,collection,now=Date.now()){
 const v=normalizeApprovedVillage(inventory?.village,now),unlocked=new Set(approvedCampaignAtlas(collection,inventory).filter(t=>t.unlocked).map(t=>t.element));
 return APPROVED_NORMAL_CAMPAIGN_CHESTS.map(chest=>({...chest,accessible:unlocked.has(chest.element),
  discovered:v.treasures.discoveredChests.includes(chest.chestId),opened:v.treasures.openedChests.includes(chest.chestId)}));
}
export function discoverApprovedNormalChest(inventory,collection,chestId,encounterId,now=Date.now()){
 const status=approvedNormalChestStatus(inventory,collection,now).find(c=>c.chestId===chestId);
 const region=approvedCampaignAtlas(collection,inventory).find(t=>t.element===status?.element);
 if(!status?.accessible)return {ok:false,reason:'territory_locked',inventory};
 if(encounterId!==status.discoveryEncounterId||!region?.nodes.some(n=>n.id===encounterId&&n.available))return {ok:false,reason:'not_found_at_location',inventory};
 if(status.discovered)return {ok:true,inventory,alreadyDiscovered:true};
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 return {ok:true,inventory:{...inventory,village:{...village,treasures:{...treasures,discoveredChests:[...treasures.discoveredChests,chestId]}}}};
}
export function openApprovedNormalChest(inventory,collection,chestId,{playerLevel=1,now=Date.now(),random=Math.random}={}){
 const status=approvedNormalChestStatus(inventory,collection,now).find(c=>c.chestId===chestId);
 if(!status?.accessible||!status.discovered)return {ok:false,reason:'not_discovered',inventory};
 if(status.opened)return {ok:false,reason:'already_opened',inventory};
 const base=approvedSpecialChestRewardProfile(status,playerLevel);
 if(!base)return {ok:false,reason:'reward_pending',inventory};
 const profile={...base,count:base.kind==='pack'?Math.max(1,base.count-2):0,credits:Math.max(1,Math.floor(base.credits/2)),minerals:Math.max(1,Math.floor(base.minerals/2))};
 const draw=drawApprovedProgressionCards(inventory,profile.count,profile.maxRarity,random);
 if(!draw.ok)return draw;
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 profile.credits+=draw.undelivered*10;
 const awarded={...draw.inventory,credits:Math.min(1e9,(draw.inventory.credits||0)+profile.credits),minerals:Math.min(1e9,(draw.inventory.minerals||0)+profile.minerals),
  village:{...village,treasures:{...treasures,openedChests:[...treasures.openedChests,chestId]}}};
 const fragments=grantApprovedMapFragments(awarded,'chest',chestId,now);
 return {ok:true,rewards:{...profile,cards:draw.cards,fragments:fragments.granted},inventory:fragments.inventory};
}

// Candidate fixed puzzle parts, ten per map; sources deliberately mixed.
// They are not random loot and never contain the Mythic code itself.
const MAP_IDS=['mythic','treasure','keys'];
export const APPROVED_TERRITORY_SECRETS=Object.freeze(APPROVED_TERRITORY_LAYOUTS.map(region=>Object.freeze({
 id:'TEN-SECRET-'+region.element.toUpperCase(),element:region.element,order:region.order,encounterId:region.nodes[4].id,
 clue:'Indizio del territorio: '+region.title
})));
export const APPROVED_MAP_FRAGMENTS=Object.freeze(APPROVED_TERRITORY_LAYOUTS.flatMap(region=>MAP_IDS.map((map,i)=>{
 const sourceKind=['battle','chest','secret'][(region.order+i-1)%3];
 const sourceId=sourceKind==='battle'?region.nodes[3+i].id:sourceKind==='chest'?APPROVED_NORMAL_CAMPAIGN_CHESTS.find(c=>c.element===region.element&&c.rewardKind==='pack').chestId:APPROVED_TERRITORY_SECRETS.find(s=>s.element===region.element).id;
 return Object.freeze({id:'TEN-FRAGMENT-'+map.toUpperCase()+'-'+region.element.toUpperCase(),map,element:region.element,sourceKind,sourceId});
})));
export const APPROVED_MAP_REQUIRED_FRAGMENTS=Object.freeze(Object.fromEntries(MAP_IDS.map(map=>[map,Object.freeze(APPROVED_MAP_FRAGMENTS.filter(f=>f.map===map).map(f=>f.id))])));
export function grantApprovedMapFragments(inventory,sourceKind,sourceId,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),mapFragments={...village.mapFragments};
 const granted=[];
 for(const part of APPROVED_MAP_FRAGMENTS.filter(f=>f.sourceKind===sourceKind&&f.sourceId===sourceId)){
  if(mapFragments[part.map].includes(part.id))continue;
  mapFragments[part.map]=[...mapFragments[part.map],part.id];granted.push(part.id);
 }
 return {inventory:{...inventory,village:{...village,mapFragments}},granted};
}
export function discoverApprovedTerritorySecret(inventory,collection,secretId,encounterId,now=Date.now()){
 const secret=APPROVED_TERRITORY_SECRETS.find(s=>s.id===secretId),region=approvedCampaignAtlas(collection,inventory).find(r=>r.element===secret?.element);
 if(!secret||secret.encounterId!==encounterId||!region?.unlocked||!region.nodes.some(n=>n.id===encounterId&&n.available))return {ok:false,reason:'not_discovered',inventory};
 const village=normalizeApprovedVillage(inventory?.village,now),treasures=village.treasures;
 if(treasures.discoveredSecrets.includes(secretId))return {ok:true,inventory,alreadyDiscovered:true,granted:[]};
 const next={...inventory,village:{...village,treasures:{...treasures,discoveredSecrets:[...treasures.discoveredSecrets,secretId]}}};
 return {ok:true,...grantApprovedMapFragments(next,'secret',secretId,now)};
}

export function approvedCompletedMapDetails(inventory,map,now=Date.now()){
 const required=APPROVED_MAP_REQUIRED_FRAGMENTS[map],village=normalizeApprovedVillage(inventory?.village,now);
 if(!required||!required.every(id=>village.mapFragments[map].includes(id)))return null;
 if(map==='mythic')return APPROVED_TERRITORY_SECRETS.map(s=>({element:s.element,locationId:s.encounterId,label:s.clue}));
 if(map==='treasure')return [...APPROVED_NORMAL_CAMPAIGN_CHESTS,...APPROVED_SPECIAL_CAMPAIGN_CHESTS].map(c=>({element:c.element,locationId:c.discoveryEncounterId,label:c.keyId?'Baule speciale':'Baule normale'}));
 if(map==='keys')return APPROVED_SPECIAL_CAMPAIGN_CHESTS.map(c=>({element:APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(e=>e.id===c.guardianEncounterId).element,locationId:c.guardianEncounterId,label:'Custode della chiave del baule '+c.element}));
 return null;
}
export function approvedTerritoryDiary(inventory,now=Date.now()){
 const found=normalizeApprovedVillage(inventory?.village,now).treasures.discoveredSecrets;
 return APPROVED_TERRITORY_SECRETS.filter(s=>found.includes(s.id)).map(s=>({id:s.id,element:s.element,clue:s.clue}));
}
