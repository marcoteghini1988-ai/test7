/** Draft R40, stage only. Real mother ledger for supported repair durations;
 * support damage is an explicit test state until battle deterioration is balanced. */
import {readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {approvedVillageView,approvedMotherRepairStatus,approvedMotherRepairMinutes,APPROVED_REPAIR_RECHARGE_MS,APPROVED_ACCELERATION_MINUTES_PER_UNIT} from './villageProgression.js';
const KEY='eclissi.collaudo.r40.repairDraft.v1';
export const repairKindKey=(kind,unit)=>kind+':'+unit?.instanceId;
export function readDraftRepairs(now=Date.now()){
 try {
  const raw=JSON.parse(localStorage.getItem(KEY)||'{}'),before=JSON.stringify(raw);
  const d=Object.fromEntries(Object.entries(raw).filter(([id,x])=>x&&['damaged','running','repaired'].includes(x.state)));
  // R40b: migrate legacy jobs in their original insertion order before expiring them.
  // A remaining Support must not jump to the other physical post when a job finishes.
  const legacy=Object.values(d).filter(x=>x.kind==='support'&&x.state==='running');
  const occupied=new Set();
  for(const x of legacy){
   if(Number.isInteger(x.bay)&&x.bay>=0&&x.bay<2&&!occupied.has(x.bay))occupied.add(x.bay);
   else delete x.bay;
  }
  for(const x of legacy)if(!Number.isInteger(x.bay)){
   const bay=[0,1].find(i=>!occupied.has(i));
   if(bay!==undefined){x.bay=bay;occupied.add(bay);}
  }
  for(const x of Object.values(d))if(x.state==='running'&&x.readyAt<=now)x.state='repaired';
  const encoded=JSON.stringify(d);
  if(encoded!==before)try{localStorage.setItem(KEY,encoded);}catch{/* keep readable state if storage is unavailable */}
  return d;
 }catch{return {}}
}
const writeDraft=d=>localStorage.setItem(KEY,JSON.stringify(d));
export const repairMinutes=(kind,unit)=>kind==='mother'?(approvedMotherRepairMinutes(unit.shipId,unit.rarita)??[12,9,6,4][['Comune','Rara','Epica','Leggendaria'].indexOf(unit.rarita)]??10):([8,6,4,3][['Comune','Rara','Epica','Leggendaria'].indexOf(unit.rarita)]??6);
export const prismCost=remaining=>Math.max(1,Math.ceil(remaining/(APPROVED_ACCELERATION_MINUTES_PER_UNIT*60000)));
export function machineRepairStatus(kind,unit,inventory,now=Date.now(),draft=readDraftRepairs(now)){
 if(!unit)return {available:false,damaged:false,job:null,remainingMs:0};
 const x=draft[repairKindKey(kind,unit)];const native=kind==='mother'?approvedMotherRepairStatus(inventory,unit.instanceId,now):{available:true,damaged:false,job:null,remainingMs:0};
 if(x?.state==='damaged')return {...native,damaged:true,available:false,job:null,remainingMs:0,draft:true};
 if(x?.state==='running')return {available:false,damaged:false,job:x,remainingMs:Math.max(0,x.readyAt-now),draft:true};
 // A genuine new battle damage wins over a prior completed test repair.
 if(x?.state==='repaired'&&!native.damaged&&!native.job)return {...native,draft:true};
 return native;
}
export function repairJobs(kind,inventory,now=Date.now()){
 const d=readDraftRepairs(now);const records=Object.values(d).filter(x=>x.kind===kind&&x.state==='running');
 if(kind==='mother'){
  const native=approvedVillageView(inventory,now).village.repairs.jobs;
  for(const [id,x] of Object.entries(native))if(!records.some(y=>y.instanceId===id))records.push({...x,instanceId:id,kind:'mother',state:'running'});
 }
 return records;
}
export function simulateDamage(kind,unit){
 const d=readDraftRepairs(),k=repairKindKey(kind,unit);
 if(d[k]?.state==='running')return false;
 d[k]={kind,instanceId:unit.instanceId,state:'damaged'};writeDraft(d);return true;
}
export function performRepair(kind,unit,method,now=Date.now()){
 const inv=readFleetInventory(),v=approvedVillageView(inv,now).village,r=v.repairs;
 const d=readDraftRepairs(now),k=repairKindKey(kind,unit),st=machineRepairStatus(kind,unit,inv,now,d);
 if(!st.damaged&&!st.job)return {ok:false,reason:'La macchina è già integra.'};
 const remaining=st.job?st.remainingMs:repairMinutes(kind,unit)*60000;
 const existing=repairJobs(kind,inv,now);
 if(method==='free'&&(st.job||existing.length>=(kind==='mother'?1:2)))return {ok:false,reason:kind==='mother'?'Postazione Madre occupata.':'Le due postazioni Supporti sono occupate.'};
 const cost=prismCost(remaining),units=r.units+(r.bonus||0);
 if(method==='unit'&&units<=0)return {ok:false,reason:'Non hai riparazioni disponibili.'};
 if(!['free','unit','prisms'].includes(method))return {ok:false,reason:'Azione non disponibile.'};
 // In the collaudo the prism balance is unlimited. Never spend production currency here.
 // Mother native records are retained on newly created free jobs so normal campaign availability reflects repair.
 const damaged={...r.damaged},jobs={...r.jobs};let updated={...r,damaged,jobs};
 if(kind==='mother'){delete damaged[unit.instanceId];delete jobs[unit.instanceId];}
 if(method==='free'){
  const readyAt=now+remaining;
  const bay=kind==='support'?[0,1].find(i=>!existing.some(job=>job.bay===i)):undefined;
  if(kind==='support'&&bay===undefined)return {ok:false,reason:'Le due postazioni Supporti sono occupate.'};
  d[k]={kind,instanceId:unit.instanceId,state:'running',readyAt,...(bay!==undefined?{bay}:{})};
  if(kind==='mother'&&approvedMotherRepairMinutes(unit.shipId,unit.rarita)!==null)jobs[unit.instanceId]={shipId:unit.shipId,rarity:unit.rarita,readyAt};
 }else{
  d[k]={kind,instanceId:unit.instanceId,state:'repaired'};
  if(method==='unit'){
   if(r.units>0){updated.units=r.units-1;updated.nextRechargeAt=r.nextRechargeAt??now+APPROVED_REPAIR_RECHARGE_MS}
   else updated.bonus=r.bonus-1;
  }
 }
 writeFleetInventory({...inv,village:{...v,repairs:updated}});writeDraft(d);
 window.dispatchEvent(new Event('eclissi-shop-changed'));
 return {ok:true,cost:method==='prisms'?cost:0};
}
