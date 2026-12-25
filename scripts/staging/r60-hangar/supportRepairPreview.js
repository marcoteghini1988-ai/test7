// Local trial only. Do not set production timings until the player approves them.
// A release build cannot activate this policy, even if its environment sets the flag.
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT,SUPPORT_MODEL_BY_SHIP_ID} from '../fleetNext/supportModelRegistry.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
export const SUPPORT_REPAIR_PREVIEW_ENABLED=(globalThis.__eclissiStageStorage===true)||(import.meta.env?.MODE==='hangar-playable-proof'&&globalThis.window?.__hangarCatalogIsolated===true);
const canonical=new Map(Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT).map(id=>['support-model-'+id.toLowerCase(),SUPPORT_MODEL_BY_SHIP_ID[id]]));
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=120&&/^escort:[a-zA-Z0-9_-]+$/.test(id);
const validMatch=id=>typeof id==='string'&&id.length>0&&id.length<=128;
export const repairableSupportEdition=(supportId,rarity)=>{
 const source=supportDefinition(supportId),candidate=source&&canonical.get('support-model-'+source.shipModelId?.toLowerCase());
 const model=canonical.get(supportId)||(source?.legacySupport&&candidate?.skillId===source.skillId&&candidate.originSlot===source.originSlot?candidate:null);return !!model&&SHIP_RARITIES.includes(rarity)&&SHIP_RARITIES.indexOf(rarity)>=SHIP_RARITIES.indexOf(model.rarita);
};
export function supportRepairIdentity(unit){
 const supportId=unit?.supportId??unit?.catalogSupportId??unit?.id,rarity=unit?.rarity??unit?.rarita??unit?.supportRarity;
 return validId(unit?.instanceId)&&repairableSupportEdition(supportId,rarity)?{instanceId:unit.instanceId,supportId,rarity}:null;
}
const condition=c=>c==='destroyed'?'destroyed':'damaged';
export function normalizeSupportRepairCandidates(list){
 const result=[],used=new Set();
 for(const row of Array.isArray(list)?list:[]){
  const id=supportRepairIdentity(row);if(!id||used.has(id.instanceId))continue;
  used.add(id.instanceId);result.push({...id,condition:condition(row.condition)});
  if(result.length>=2)break; // two physical support slots only
 }
 return result;
}
export function normalizeSupportRepairLedger(raw,now){
 // The native Mother's jobs/damaged maps remain unchanged. The shared natural
 // unit balance is spent by a Support only at manual start, not at recording a loss.
 if(!raw?.supportJobs&&!raw?.supportDamaged&&!raw?.supportSettled&&!raw?.r60Migration)return {};
 const supportJobs={},supportDamaged={};
 for(const [id,d] of Object.entries(raw.supportJobs||{})){
  const candidate=supportRepairIdentity({...d,instanceId:id});
  if(candidate&&Number.isSafeInteger(d?.readyAt)&&d.readyAt>now)
   supportJobs[id]={supportId:candidate.supportId,rarity:candidate.rarity,condition:condition(d.condition),readyAt:d.readyAt,...(Number.isInteger(d.bay)&&[0,1].includes(d.bay)?{bay:d.bay}:{})};
 }
 for(const [id,d] of Object.entries(raw.supportDamaged||{})){
  if(Object.hasOwn(raw.supportJobs||{},id))continue; // completed repairs never reappear
  const candidate=supportRepairIdentity({...d,instanceId:id});
  if(candidate)supportDamaged[id]={supportId:candidate.supportId,rarity:candidate.rarity,condition:condition(d.condition)};
 }
 return {supportJobs,supportDamaged,...(raw?.r60Migration===true?{r60Migration:true}:{}),supportSettled:[...new Set((Array.isArray(raw.supportSettled)?raw.supportSettled:[]).filter(validMatch))].slice(-512)};
}
export function supportRepairStatusFromLedger(repairs,instanceId,now){
 const job=Object.hasOwn(repairs.supportJobs||{},instanceId)?repairs.supportJobs[instanceId]:null;
 const damage=Object.hasOwn(repairs.supportDamaged||{},instanceId)?repairs.supportDamaged[instanceId]:null;
 return {job,damaged:!!damage,condition:(job||damage)?.condition??null,available:!job&&!damage,remainingMs:job?Math.max(0,job.readyAt-now):0};
}
export function ownedSupportRepairIdentity(collection,identity,{allowEvolution=false,allowHigherRarity=false}={}){
 if(!identity)return null;
 const unit=(collection?.owned||[]).find(c=>c.instanceId===identity.instanceId);
 const item=supportRepairIdentity(unit);
 if(!item||item.supportId!==identity.supportId||(!allowEvolution&&unit.evolution))return null;
 if(item.rarity!==identity.rarity&&(!allowHigherRarity||SHIP_RARITIES.indexOf(item.rarity)<SHIP_RARITIES.indexOf(identity.rarity)))return null;
 return item;
}
export const supportOwnedForRepair=(collection,identity)=>!!ownedSupportRepairIdentity(collection,identity);
/** Identify the original owned supports deployed in a battle; a temporary fusion
 * keeps its parent instanceId but is never a separate repairable unit. A donor
 * is a possession entitlement, not a second deployed support. Ignore replicas. */
export function snapshotSupportRepairParticipants(initialBattle,finalBattle,collection){
 const original=initialBattle?.sides?.A?.escorts||[],finished=finalBattle?.sides?.A?.escorts||[];
 return normalizeSupportRepairCandidates(original.flatMap(unit=>{
  const id=ownedSupportRepairIdentity(collection,supportRepairIdentity(unit),{allowEvolution:true,allowHigherRarity:true});if(unit.counterClone||unit.fused||unit.fusionPairCardId||!id)return [];
  const final=finished.find(x=>x.instanceId===unit.instanceId&&!x.counterClone);
  // An untouched support must never incur an arbitrary repair just because the Mother lost.
  if(!final||!Number.isFinite(final.hp)||!Number.isFinite(final.maxHp)||final.maxHp<=0||(!final.destroyed&&final.hp>=final.maxHp))return [];
  return [{...id,condition:final.destroyed||final.hp<=0?'destroyed':'damaged'}];
 }));
}
