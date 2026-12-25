import {APPROVED_TEN_GUARDIAN_ROSTER} from '../officialBossMotherShips.js';
import {PREBOSS_BY_ID} from './prebossCatalog.js';
import {APPROVED_STARTER_MOTHER} from './starterMotherData.js';
import {EVENT_HORIZON} from '../fleetNext/officialMotherIds.js';
import {repairableSupportEdition} from './supportRepairPreview.js';
import {collectibleMotherMinimumRarity,rarityIndex} from '../fleetNext/shipRarity.js';
// The catalog displays instances from ownership, never grants or selects any.
export function ownedHangarMachines(ships,supports,inventory=null){
 const seen=new Set(), guard=new Set(APPROVED_TEN_GUARDIAN_ROSTER.filter(g=>g.motherId!==EVENT_HORIZON.id||EVENT_HORIZON.releaseReady).map(g=>g.motherId));
 const mother=(ships?.cards||[]).flatMap(c=>{
  const pre=PREBOSS_BY_ID.get(c.shipId);
  const family=guard.has(c.shipId)?'guardian':pre?'preboss':APPROVED_STARTER_MOTHER.playable&&c.shipId===APPROVED_STARTER_MOTHER.id?'preboss':null;
  if(!family||seen.has('mother:'+c.instanceId)||pre&&pre.rarity!==c.rarita||rarityIndex(c.rarita)<rarityIndex(collectibleMotherMinimumRarity(c.shipId)))return[];
  seen.add('mother:'+c.instanceId);return[{kind:'mother',family,unit:c,carried:(ships.loadout||[]).includes(c.instanceId)}];
 });
 const support=(supports?.owned||[]).flatMap(c=>{
  if(!repairableSupportEdition(c.supportId,c.rarita)||seen.has('support:'+c.instanceId))return[];
  seen.add('support:'+c.instanceId);return [{kind:'support',family:'support',unit:c,carried:(supports.equipped||[]).includes(c.instanceId)}];
 });
 // Some actually purchased pre-boss cards are stored in native card inventory,
 // not in shipCollection. Expose read-only in Hangar only, never fabricate an
 // equip/repair instance or grant another copy. Physical copy takes precedence.
 const cardOnly=inventory?[...PREBOSS_BY_ID.values()].flatMap(card=>{
  if(!(inventory.owned?.[card.id]>0)||mother.some(r=>r.unit.shipId===card.id))return[];
  return [{kind:'preboss-card',family:'preboss-card',cardOnly:true,quantity:inventory.owned[card.id],unit:{instanceId:'card:'+card.id,shipId:card.id,rarita:card.rarity},carried:false}];
 }):[];
 return [...mother,...support,...cardOnly];
}
