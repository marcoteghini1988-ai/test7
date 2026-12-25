import {stageAccess} from './stagingAccess.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from '../officialBossMotherShips.js';
import {APPROVED_STARTER_MOTHER} from './starterMotherData.js';
import {PREBOSS_CARDS} from './prebossCatalog.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {SHIP_RARITIES,collectibleMotherMinimumRarity,rarityIndex} from '../fleetNext/shipRarity.js';
import {motherMachineModel} from '../motherMachineArt.js';
import {hasOfficialMachineModel} from './officialMachineModels.js';
import {readShipCollection,writeShipCollection,grantShipCopy} from '../shipCollection.js';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT} from '../fleetNext/supportModelRegistry.js';
import {SUPPORT_CATALOG} from '../fleetNext/supportCatalog.js';
import {readSupportCollection,writeSupportCollection,grantSupportInstance} from '../fleetNext/supportCollection.js';
import {repairableSupportEdition} from './supportRepairPreview.js';
export const MACHINE_SEED_62='eclissi-collaudo-machine-complete:v64';
const eligible=c=>c.playable!==false&&!c.archiveOnly&&!c.balancePending&&!c.artPending;
export function trialMachineEditions62(){
 const guardian=APPROVED_TEN_GUARDIAN_ROSTER.filter(g=>!g.designPending).flatMap(g=>SHIP_RARITIES.filter(r=>rarityIndex(r)>=rarityIndex(collectibleMotherMinimumRarity(g.motherId))&&getShipDefinition(g.motherId)&&(motherMachineModel(g.motherId,r)||hasOfficialMachineModel('mother',g.motherId,r))).map(r=>[g.motherId,r]));
 const preboss=PREBOSS_CARDS.filter(c=>c.collectible===true&&eligible(c)&&c.fronts?.it&&c.fronts?.en&&getShipDefinition(c.id)&&motherMachineModel(c.id,c.rarity)).map(c=>[c.id,c.rarity]);
 if(APPROVED_STARTER_MOTHER.playable&&getShipDefinition(APPROVED_STARTER_MOTHER.id))preboss.push([APPROVED_STARTER_MOTHER.id,APPROVED_STARTER_MOTHER.rarita]);
 const canonical=new Set(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT));
 const support=SUPPORT_CATALOG.filter(c=>canonical.has(c.shipModelId)&&!c.visualPlaceholder&&c.visual).flatMap(c=>SHIP_RARITIES.filter(r=>repairableSupportEdition(c.id,r)&&(r===c.rarita||hasOfficialMachineModel('support',c.shipModelId,r))).map(r=>[c.id,r]));
 return {guardian,preboss,support};
}
// R64 reruns the additive grant once for earlier trial saves with the v62 marker.
// Deliberately separate version key: old R60/R61 saves may have the original
// one-time seed marker already. Add missing editions through native physical
// grants. Never alter loadout, damage/jobs, currency, decks or progression.
// A later genuine exchange/evolution is respected (one-time, no respawning).
export function seedAllOwnedMachines62(storage=globalThis.localStorage){
 if(!stageAccess()||!storage||storage.getItem(MACHINE_SEED_62)==='done')return false;
 let mothers=readShipCollection(storage),supports=readSupportCollection(storage);
 const editions=trialMachineEditions62();let addedM=0,addedS=0;
 for(const [id,rarity] of [...editions.guardian,...editions.preboss]){
  if(mothers.cards.some(c=>c.shipId===id&&c.rarita===rarity))continue;
  mothers=grantShipCopy(mothers,id,rarity);addedM++;
 }
 for(const [id,rarity] of editions.support){
  if(supports.owned.some(c=>c.supportId===id&&c.rarita===rarity))continue;
  supports=grantSupportInstance(supports,id,rarity);addedS++;
 }
 if(addedM)writeShipCollection(mothers,storage);
 if(addedS)writeSupportCollection(supports,storage);
 storage.setItem(MACHINE_SEED_62,'done');
 return true;
}
