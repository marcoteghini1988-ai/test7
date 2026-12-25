/** R60 collaudo only: one native repair ledger for both physical valigetta
 * and Hangar, with the original R40 mock methods and durations. */
import {readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {readShipCollection} from '../shipCollection.js';
import {readSupportCollection} from '../fleetNext/supportCollection.js';
import {approvedVillageView,approvedMotherRepairStatus,approvedSupportRepairStatus,approvedMotherRepairMinutes,APPROVED_REPAIR_RECHARGE_MS,APPROVED_ACCELERATION_MINUTES_PER_UNIT} from './villageProgression.js';
import {ownedHangarMachines} from './hangarOwnedCatalog.js';
import {SUPPORT_REPAIR_PREVIEW_ENABLED,supportRepairIdentity} from './supportRepairPreview.js';
const KEY='eclissi.collaudo.r40.repairDraft.v1',rarities=['Comune','Rara','Epica','Leggendaria'];
export const repairKindKey=(kind,unit)=>kind+':'+unit?.instanceId;
export const readDraftRepairs=()=>({}); // old cache is imported exactly once; never used as active state
export const repairMinutes=(kind,unit)=>kind==='mother'?(approvedMotherRepairMinutes(unit.shipId,unit.rarita)??[12,9,6,4][rarities.indexOf(unit.rarita)]??10):([8,6,4,3][rarities.indexOf(unit.rarita)]??6);
export const prismCost=remaining=>Math.max(1,Math.ceil(remaining/(APPROVED_ACCELERATION_MINUTES_PER_UNIT*60000)));
export function machineRepairStatus(kind,unit,inventory,now=Date.now()){
 if(!unit)return {available:false,damaged:false,job:null,remainingMs:0};
 return kind==='mother'?approvedMotherRepairStatus(inventory,unit.instanceId,now):approvedSupportRepairStatus(inventory,unit.instanceId,now);
}
export function repairJobs(kind,inventory,now=Date.now()){
 const r=approvedVillageView(inventory,now).village.repairs,rows=Object.entries((kind==='mother'?r.jobs:r.supportJobs)||{}).map(([instanceId,j])=>({...j,instanceId,kind,state:'running'}));
 if(kind==='support'){
  const used=new Set();
  for(const j of rows){if([0,1].includes(j.bay)&&!used.has(j.bay))used.add(j.bay);else delete j.bay;}
  for(const j of rows)if(j.bay===undefined){const bay=[0,1].find(i=>!used.has(i));if(bay!==undefined){j.bay=bay;used.add(bay);}}
 }
 return rows;
}
const fields=kind=>kind==='mother'?['damaged','jobs']:['supportDamaged','supportJobs'];
const identity=(kind,c)=>kind==='mother'?{shipId:c.shipId,rarity:c.rarita}:{supportId:c.supportId,rarity:c.rarita,condition:'damaged'};
const owned=(kind,unit,storage=globalThis.localStorage)=>{
 const c=ownedHangarMachines(readShipCollection(storage),readSupportCollection(storage)).find(r=>r.kind===kind&&r.unit.instanceId===unit?.instanceId)?.unit;
 return kind==='support'&&!supportRepairIdentity(c)?null:c; // keep ambiguous legacy key untouched
};
function changed(){if(typeof window!=='undefined')window.dispatchEvent(new Event('eclissi-shop-changed'));}
/** Preserve old R40 draft verbatim. Existing native state wins, except that
 * an earlier valid running deadline must never be extended. Ambiguous/out-of-
 * roster instances are left untouched in the legacy key. Migration does not
 * spend, refill, grant, reset or change any other inventory. */
export function migrateR40Repairs(storage=globalThis.localStorage,now=Date.now()){
 if(!SUPPORT_REPAIR_PREVIEW_ENABLED)return {ok:false,reason:'stage_only'};
 const inventory=readFleetInventory(storage),v=approvedVillageView(inventory,now).village,r=v.repairs;
 if(r.r60Migration)return {ok:true,already:true};
 let draft;try{draft=JSON.parse(storage.getItem(KEY)||'{}');}catch{return {ok:false,reason:'legacy_unreadable'};}
 if(!draft||typeof draft!=='object'||Array.isArray(draft))return {ok:false,reason:'legacy_unreadable'};
 const next={...r,damaged:{...r.damaged},jobs:{...r.jobs},supportDamaged:{...r.supportDamaged},supportJobs:{...r.supportJobs},r60Migration:true};const unresolved=[];
 for(const [key,d] of Object.entries(draft)){
  if(!d||!['mother','support'].includes(d.kind)||!['damaged','running','repaired'].includes(d.state)||key!==repairKindKey(d.kind,d)){unresolved.push(key);continue;}
  const c=owned(d.kind,d,storage);if(!c){unresolved.push(key);continue;}
  const [df,jf]=fields(d.kind),id=c.instanceId,info=identity(d.kind,c);
  if(d.state==='running'){
   if(!Number.isSafeInteger(d.readyAt)){unresolved.push(key);continue;}
   if(d.readyAt<=now)continue;
   if(!next[jf][id]||next[jf][id].readyAt>d.readyAt){next[jf][id]={...info,...(next[jf][id]||{}),readyAt:d.readyAt,...(d.kind==='support'&&[0,1].includes(d.bay)?{bay:d.bay}:{})};delete next[df][id];}
  }else if(d.state==='damaged'&&!next[jf][id]&&!next[df][id])next[df][id]=info;
  // "repaired" is historical only; it cannot clear newer battle damage.
 }
 writeFleetInventory({...inventory,village:{...v,repairs:next}},storage);
 return {ok:true,unresolved};
}
export function simulateDamage(kind,unit,now=Date.now(),storage=globalThis.localStorage){
 if(!SUPPORT_REPAIR_PREVIEW_ENABLED)return false;
 const c=owned(kind,unit,storage);if(!c||c.evolution)return false;
 const inv=readFleetInventory(storage),v=approvedVillageView(inv,now).village,r=v.repairs,[df,jf]=fields(kind);
 if(r[jf]?.[c.instanceId])return false;
 writeFleetInventory({...inv,village:{...v,repairs:{...r,[df]:{...r[df],[c.instanceId]:identity(kind,c)}}}},storage);changed();return true;
}
export function performRepair(kind,unit,method,now=Date.now(),storage=globalThis.localStorage){
 if(!SUPPORT_REPAIR_PREVIEW_ENABLED||!['free','unit','prisms'].includes(method))return {ok:false,reason:'Azione non disponibile.'};
 const c=owned(kind,unit,storage);if(!c||c.evolution)return {ok:false,reason:'Macchina non posseduta o in evoluzione.'};
 const inv=readFleetInventory(storage),v=approvedVillageView(inv,now).village,r=v.repairs,st=machineRepairStatus(kind,c,inv,now);
 if(!st.damaged&&!st.job)return {ok:false,reason:'La macchina è già integra.'};
 const remaining=st.job?st.remainingMs:repairMinutes(kind,c)*60000,existing=repairJobs(kind,inv,now),cost=prismCost(remaining);
 if(method==='free'&&(st.job||existing.length>=(kind==='mother'?1:2)))return {ok:false,reason:kind==='mother'?'Postazione Madre occupata.':'Le due postazioni Supporti sono occupate.'};
 if(method==='unit'&&r.units+(r.bonus||0)<=0)return {ok:false,reason:'Non hai riparazioni disponibili.'};
 const [df,jf]=fields(kind),damaged={...r[df]},jobs={...r[jf]},info={...identity(kind,c),...(damaged[c.instanceId]||jobs[c.instanceId]||{})};
 delete damaged[c.instanceId];delete jobs[c.instanceId];
 const next={...r,[df]:damaged,[jf]:jobs};
 if(method==='free'){
  const bay=kind==='support'?[0,1].find(i=>!existing.some(job=>job.bay===i)):undefined;
  if(kind==='support'&&bay===undefined)return {ok:false,reason:'Le due postazioni Supporti sono occupate.'};
  jobs[c.instanceId]={...info,readyAt:now+remaining,...(bay!==undefined?{bay}:{})};
 }else if(method==='unit'){
  if(r.units>0){next.units=r.units-1;next.nextRechargeAt=r.nextRechargeAt??now+APPROVED_REPAIR_RECHARGE_MS;}else next.bonus=r.bonus-1;
 }
 // R40's existing simulated prism method remains free in the scoped trial;
 // paid official balance/acceleration is untouched.
 writeFleetInventory({...inv,village:{...v,repairs:next}},storage);changed();return {ok:true,cost:method==='prisms'?cost:0};
}
