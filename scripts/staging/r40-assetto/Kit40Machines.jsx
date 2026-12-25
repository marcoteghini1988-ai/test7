import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {motherMachineBattleArt,motherMachineCardAsset} from '../motherMachineArt.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import Fleet3DModelSlot from '../Fleet3DModelSlot.jsx';
import {hasOfficialMachineModel} from './officialMachineModels.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {readSupportCollection,writeSupportCollection,equipApprovedSupportInstance} from '../fleetNext/supportCollection.js';
import {readFleetInventory} from '../fleetNext/collection.js';
import {readDraftRepairs,repairMinutes,prismCost,machineRepairStatus,repairJobs,simulateDamage,performRepair} from './Kit40Repair.js';
import './Kit40Machines.css';

export function kit40MachineArt(kind,c){
 if(!c)return '';
 return kind==='mother'?(motherMachineBattleArt(c.shipId,c.rarita,'enemy',ASSET_ROOT)||motherMachineCardAsset(c.shipId,c.rarita,ASSET_ROOT)):supportDefinition(c.supportId)?.visual?.replace(/^\/assets/,ASSET_ROOT)||'';
}
export const kit40Name=(kind,c)=>!c?'—':kind==='mother'?(getShipDefinition(c.shipId)?.nome||c.shipId):(supportDefinition(c.supportId)?.name||c.supportId);
export function Kit40Art({kind,unit,className='',native=true}){const art=kit40MachineArt(kind,unit);const id=kind==='support'&&supportDefinition(unit?.supportId)?.shipModelId;if(native&&id&&hasOfficialMachineModel('support',id,unit.rarita))return <Fleet3DModelSlot kind="support" id={id} rarity={unit.rarita} side="enemy" detail art={art} name={kit40Name(kind,unit)}/>;return art?<img draggable={false} src={art} alt="" className={className} onError={e=>{const fallback=kind==='mother'&&motherMachineCardAsset(unit.shipId,unit.rarita,ASSET_ROOT);if(fallback&&e.currentTarget.src!==fallback)e.currentTarget.src=fallback;else e.currentTarget.hidden=true}}/>:null;}
const duration=ms=>{const s=Math.ceil(Math.max(0,ms)/1000);return s>=60?Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s':s+' s'};
export function Kit40Machines({kind,view,inventory,ships,ids,equip,onChanged,busy}){
 const supports=readSupportCollection();
 const catalog=kind==='mother'?ships.cards:supports.owned;
 const slotCount=kind==='mother'?3:2,unlocked=kind==='mother'?view.motherSlots:view.supportBays;
 const equipped=kind==='mother'?ids:supports.equipped;
 const [selected,setSelected]=useState(null),[panel,setPanel]=useState(null),[notice,setNotice]=useState(''),[now,setNow]=useState(Date.now);
 const [drag,setDrag]=useState(null),[drop,setDrop]=useState(null),[confirm,setConfirm]=useState(null),[revision,setRevision]=useState(0);
 const gesture=useRef(null),root=useRef(null);
 useEffect(()=>{setSelected(null);setPanel(null);setConfirm(null);setNotice('')},[kind]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(timer)},[]);
 const first=catalog.find(c=>c.instanceId===equipped[0])||catalog[0];
 const current=catalog.find(c=>c.instanceId===selected)||first;
 const idx=Math.max(0,catalog.findIndex(c=>c.instanceId===current?.instanceId)),draft=readDraftRepairs(now);
 const state=unit=>machineRepairStatus(kind,unit,inventory,now,draft);
 const condition=state(current);
 const unitCount=view.village.repairs.units+(view.village.repairs.bonus||0);
 const currentTitle=kit40Name(kind,current),jobCount=repairJobs(kind,inventory,now).length;
 const notify=msg=>{setNotice(msg);setTimeout(()=>setNotice(n=>n===msg?'':n),2500)};
 function step(a){if(!catalog.length)return;setPanel(null);setConfirm(null);setSelected(catalog[(idx+a+catalog.length)%catalog.length].instanceId)}
 async function place(unit,i){
  if(!unit||i>=unlocked||busy){notify('Slot da sbloccare nell’Hangar.');return;}
  if(!state(unit).available){notify('Ripara prima la macchina.');return;}
  if(equipped[i]===unit.instanceId)return;
  try{
   if(kind==='mother'){
    let next=[...ids];const old=next.indexOf(unit.instanceId);
    if(i>next.length){notify('Occupa prima lo slot precedente.');return;}
    if(old>=0){const prev=next[i];next[i]=unit.instanceId;if(prev)next[old]=prev;else next.splice(old,1)}
    else if(i===next.length)next.push(unit.instanceId);else next[i]=unit.instanceId;
    if(!await equip(next)){notify('Macchine identiche o slot non disponibili.');return;}
   }else{
    let next=readSupportCollection();const old=next.equipped.indexOf(unit.instanceId),prev=next.equipped[i];
    if(old>=0&&old!==i){next=equipApprovedSupportInstance(next,readFleetInventory(),old,null);next=equipApprovedSupportInstance(next,readFleetInventory(),i,unit.instanceId);if(prev)next=equipApprovedSupportInstance(next,readFleetInventory(),old,prev)}
    else next=equipApprovedSupportInstance(next,readFleetInventory(),i,unit.instanceId);
    writeSupportCollection(next);onChanged();
   }
   setRevision(r=>r+1);setPanel(null);notify('Slot '+(i+1)+' aggiornato.');
  }catch{notify('Non puoi equipaggiare questa macchina.')}
 }
 function pointerDown(e){
  if(!current||e.button!==0||!e.isPrimary||busy)return;
  gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId,unit:current,moved:false};e.currentTarget.setPointerCapture(e.pointerId);
 }
 function pointerMove(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<9&&!g.moved)return;
  g.moved=true;
  const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-kit40-slot]');
  setDrop(slot?+slot.dataset.kit40Slot:null);setDrag({x:e.clientX,y:e.clientY,unit:g.unit});
 }
 function pointerEnd(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;setDrag(null);setDrop(null);
  if(e.type==='pointercancel')return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-kit40-slot]');
  if(g.moved&&slot){place(g.unit,+slot.dataset.kit40Slot);return}
  if(Math.abs(dx)>=35&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1);
 }
 function perform(method){
  const r=performRepair(kind,current,method);
  if(r.ok){setPanel(null);setConfirm(null);setRevision(n=>n+1);onChanged();notify(method==='free'?'In riparazione nell’Hangar.':'Macchina riparata!')}
  else notify(r.reason);
 }
 function selectSlot(i){
  if(i>=unlocked){notify('Slot da sbloccare nell’Hangar.');return}
  const installed=catalog.find(c=>c.instanceId===equipped[i]);
  if(installed){setSelected(installed.instanceId);setPanel(null);setConfirm(null)}
  else if(current)notify('Trascina la macchina nello slot.');
 }
 const repairLabel=condition.job?'Ripara':unitCount>0?'Ripara':'Manda in officina';
 const remaining=condition.job?condition.remainingMs:current?repairMinutes(kind,current)*60000:0;
 const quote=prismCost(remaining);
 return <section ref={root} className="kit40-machine-area" data-kind={kind} aria-label={kind==='mother'?'Macchine madri':'Macchine di supporto'}>
  {Array.from({length:slotCount},(_,i)=>{
   const c=catalog.find(u=>u.instanceId===equipped[i]),s=state(c),locked=i>=unlocked;
   return <button key={i} type="button" className={'kit40-slot kit40-slot-'+i} data-kit40-slot={i} data-drop={drop===i} data-damaged={s.damaged} data-current={c?.instanceId===current?.instanceId}
     aria-label={'Slot '+(i+1)+' '+(locked?'bloccato':c?kit40Name(kind,c):'libero')} onClick={()=>selectSlot(i)}>
     {c?<Kit40Art kind={kind} unit={c}/>:<b className="kit40-empty">{locked?'🔒':'+'}</b>}<span>Slot {i+1}</span>{s.damaged&&<i aria-label="Guasta">!</i>}{s.job&&<i aria-label="In riparazione">⌛</i>}
   </button>
  })}
  <div className="kit40-center" aria-label="Scorri le macchine e trascina nello slot">
   <div className="kit40-machine-picture" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd}
    data-damaged={condition.damaged} data-job={!!condition.job} tabIndex={0} role="group" aria-label={currentTitle+' · '+(idx+1)+' di '+catalog.length+' · Trascina nello slot'} onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
    {current?<Kit40Art kind={kind} unit={current}/>:<span>Nessuna macchina</span>}
    {condition.damaged&&<span className="kit40-status">Guasta</span>}{condition.job&&<span className="kit40-status">⏳ {duration(condition.remainingMs)}</span>}
   </div>
   <div className="kit40-carousel"><button type="button" aria-label="Precedente" className="kit40-arrow" onClick={()=>step(-1)}>‹</button><span>{currentTitle}</span><button type="button" aria-label="Successiva" className="kit40-arrow" onClick={()=>step(1)}>›</button></div>
  </div>
  <div className="kit40-side-actions">
   {current&&<button type="button" className="jade-key kit40-action" onClick={()=>{setPanel('info');setConfirm(null)}}>Info</button>}
   {current&&(condition.damaged||condition.job)&&<button type="button" className="jade-key kit40-action" onClick={()=>{setPanel('repair');setConfirm(null)}}>{repairLabel}</button>}
   {current&&<div className="kit40-repairs-count" title="Riparazioni disponibili"><svg viewBox="-15 -13 24 26" aria-hidden="true"><path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-6-3v-3z" fill="#c8a05f" stroke="#f1d5a2" strokeWidth=".55"/><path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="#3ba49e" stroke="#e0e9ca" strokeWidth=".66"/><path d="M-4-7v13m-4-8 4 2 4-2" stroke="#daf6d5" strokeWidth=".45" fill="none"/></svg><b>{unitCount}</b></div>}
  </div>
  {drag&&createPortal(<div className="kit40-drag" style={{left:drag.x,top:drag.y}}><Kit40Art kind={kind} unit={drag.unit} native={false}/></div>,document.body)}
  {notice&&<p className="kit40-notice" role="status">{notice}</p>}
  {panel&&current&&<div className="kit40-detail" role="dialog" aria-label={panel==='info'?'Dettagli macchina':'Riparazione'}>
   <header><b>{currentTitle}</b><button type="button" className="jade-key" onClick={()=>{setPanel(null);setConfirm(null)}} aria-label="Chiudi dettagli">×</button></header>
   {panel==='info'?<>
    <div className="kit40-detail-art">{kind==='mother'&&motherMachineCardAsset(current.shipId,current.rarita,ASSET_ROOT)?<img src={motherMachineCardAsset(current.shipId,current.rarita,ASSET_ROOT)} alt={currentTitle}/>:<Kit40Art kind={kind} unit={current} native={false}/>}</div>
    <p>{current.rarita} · {condition.damaged?'Guasta':condition.job?'Riparazione in corso':'Integra'}</p>
    {kind==='support'&&<small>{supportDefinition(current.supportId)?.skillName||supportDefinition(current.supportId)?.role||''} · {supportDefinition(current.supportId)?.visualBrief||''}</small>}
    {kind==='mother'&&<small>{getShipDefinition(current.shipId)?.ruolo||''}</small>}
    {!condition.job&&!condition.damaged&&<button className="jade-key kit40-test" onClick={()=>{simulateDamage(kind,current);setRevision(n=>n+1);setPanel('repair')}}>Prova guasto</button>}
   </>:confirm?<>
    <p>{confirm==='unit'?'Usare 1 riparazione?':`Riparare subito con ${quote} ${quote===1?'Prisma':'Prismi'}?`}</p>
    <div className="kit40-confirm-buttons"><button className="jade-key" onClick={()=>perform(confirm)}>Conferma</button><button className="jade-key" onClick={()=>setConfirm(null)}>Annulla</button></div>
   </>:<>
    <button className="jade-key kit40-repair-option" disabled={condition.job||jobCount>=(kind==='mother'?1:2)} onClick={()=>perform('free')}><strong>Gratis</strong><small>{condition.job?'In lavorazione':jobCount>=(kind==='mother'?1:2)?'Hangar occupato':duration(remaining)+' · Hangar'}</small></button>
    <button className="jade-key kit40-repair-option" disabled={!unitCount} onClick={()=>setConfirm('unit')}><strong>Usa riparazione</strong><small>{unitCount} disponibili · Subito</small></button>
    <button className="jade-key kit40-repair-option" onClick={()=>setConfirm('prisms')}><strong>{quote} {quote===1?'Prisma':'Prismi'}</strong><small>Ripara subito</small></button>
   </>}
  </div>}
 </section>;
}
