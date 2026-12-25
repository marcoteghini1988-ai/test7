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
export function Kit40Art({kind,unit,className='',native=true,staticPreview=false,pauseMotion=false}){const art=kit40MachineArt(kind,unit);const id=kind==='mother'?unit?.shipId:supportDefinition(unit?.supportId)?.shipModelId;if(native&&id&&hasOfficialMachineModel(kind,id,unit.rarita))return <Fleet3DModelSlot kind={kind} id={id} rarity={unit.rarita} side="enemy" detail fitPreview staticPreview={staticPreview} pauseMotion={pauseMotion} art={art} name={kit40Name(kind,unit)}/>;return art?<img draggable={false} src={art} alt="" className={className} onError={e=>{const fallback=kind==='mother'&&motherMachineCardAsset(unit.shipId,unit.rarita,ASSET_ROOT);if(fallback&&e.currentTarget.src!==fallback)e.currentTarget.src=fallback;else e.currentTarget.hidden=true}}/>:null;}
function RepairEmblem(){
 const id=React.useId().replace(/:/g,'');
 const metal='kit40-metal-'+id,glass='kit40-glass-'+id;
 return <svg viewBox="-15 -13 24 26" aria-hidden="true">
  <defs>
   <linearGradient id={metal} x1="0" x2=".95" y1="0" y2=".7"><stop stopColor="#835735"/><stop offset=".23" stopColor="#f8dda0"/><stop offset=".49" stopColor="#b48149"/><stop offset=".7" stopColor="#fff0b0"/><stop offset="1" stopColor="#795031"/></linearGradient>
   <linearGradient id={glass} x2=".2" y2="1"><stop stopColor="#b5ecda"/><stop offset=".42" stopColor="#529f94"/><stop offset=".68" stopColor="#24686a"/><stop offset="1" stopColor="#123335"/></linearGradient>
  </defs>
  <path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10l-5 5h-3V6l6-4v-7l-6-3v-3z" fill={'url(#'+metal+')'} stroke="#cead74" strokeWidth=".55"/>
  <path d="M-12-5v7m17-7v7M-9 10h11" stroke="#553c29" strokeWidth=".85"/>
  <path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill={'url(#'+glass+')'} stroke="#c9dbac" strokeWidth=".66"/>
  <path d="M-4-7v13m-4-8 4 2 4-2m-7 4 3 2 3-2" stroke="#daf6d5" strokeWidth=".45" opacity=".72" fill="none"/>
 </svg>;
}
const duration=ms=>{const s=Math.ceil(Math.max(0,ms)/1000);return s>=60?Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s':s+' s'};
export function Kit40Machines({kind,view,inventory,ships,ids,equip,onChanged,busy,freeze=false}){
 const supports=readSupportCollection();
 const catalog=kind==='mother'?ships.cards:supports.owned;
 const slotCount=kind==='mother'?3:2,unlocked=kind==='mother'?view.motherSlots:view.supportBays;
 const equipped=kind==='mother'?ids:supports.equipped;
 const [selected,setSelected]=useState(null),[panel,setPanel]=useState(null),[notice,setNotice]=useState(''),[now,setNow]=useState(Date.now);
 const [drag,setDrag]=useState(null),[drop,setDrop]=useState(null),[confirm,setConfirm]=useState(null),[revision,setRevision]=useState(0);
 const [swipe,setSwipe]=useState(null);
 const gesture=useRef(null),root=useRef(null),settleTimer=useRef(null);
 useEffect(()=>{setSelected(null);setPanel(null);setConfirm(null);setNotice('');setSwipe(null);setDrag(null);setDrop(null);return()=>{clearTimeout(gesture.current?.timer);gesture.current=null;clearTimeout(settleTimer.current);settleTimer.current=null}},[kind]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(timer)},[]);
 const first=catalog.find(c=>c.instanceId===equipped[0])||catalog[0];
 const current=catalog.find(c=>c.instanceId===selected)||first;
 const idx=Math.max(0,catalog.findIndex(c=>c.instanceId===current?.instanceId)),draft=readDraftRepairs(now);
 const state=unit=>machineRepairStatus(kind,unit,inventory,now,draft);
 const condition=state(current);
 const unitCount=view.village.repairs.units+(view.village.repairs.bonus||0);
 const currentTitle=kit40Name(kind,current),jobCount=repairJobs(kind,inventory,now).length;
 const notify=msg=>{setNotice(msg);setTimeout(()=>setNotice(n=>n===msg?'':n),2500)};
 function step(a){if(!catalog.length||settleTimer.current||gesture.current)return;setPanel(null);setConfirm(null);setSelected(catalog[(idx+a+catalog.length)%catalog.length].instanceId)}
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
  if(!current||e.button!==0||!e.isPrimary||busy||gesture.current||settleTimer.current)return;
  const g={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,unit:current,mode:'pending',width:Math.max(1,e.currentTarget.clientWidth),index:idx,element:e.currentTarget,started:e.timeStamp,longConfirmed:false,stable:true};
  gesture.current=g;e.currentTarget.setPointerCapture(e.pointerId);
  g.timer=setTimeout(()=>{
   if(gesture.current!==g||g.mode!=='pending'||!g.stable)return;
   g.mode='drag';
   try{const canvas=g.element.querySelector('.kit40-slide-current [data-model3d="ready"] canvas');if(canvas?.width&&canvas.height)g.preview=canvas.toDataURL('image/png')}catch{/* approved static art is the fallback */}
   setSwipe(null);setDrag({x:g.lastX,y:g.lastY,unit:g.unit,preview:g.preview});
  },260);
 }
 function pointerMove(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  g.lastX=e.clientX;g.lastY=e.clientY;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  // A horizontal swipe often begins with a very small movement. Cancel the
  // hold immediately rather than waiting until its final swipe threshold.
  // Source event timestamps survive a busy native WebGL frame.
  const distance=Math.hypot(dx,dy);
  const earlyMove=(e.nativeEvent.getCoalescedEvents?.()||[]).some(v=>v.timeStamp-g.started<260&&Math.hypot(v.clientX-g.x,v.clientY-g.y)>=3);
  if((g.mode==='pending'||g.mode==='drag'&&!g.longConfirmed&&(e.timeStamp-g.started<260||earlyMove))&&distance>=3){
   g.stable=false;clearTimeout(g.timer);g.mode='moving';setDrag(null);setDrop(null);
  }
  if(g.mode==='moving'&&distance>=9)g.mode=Math.abs(dx)>=Math.abs(dy)*1.12?'swipe':'cancelled';
  if(g.mode==='swipe'){
   const delta=Math.max(-g.width,Math.min(g.width,dx)),direction=delta<0?1:-1;
   setSwipe({dx:delta,direction,settling:false});return;
  }
  if(g.mode==='drag'){
   if(Math.hypot(dx,dy)>=9)g.longConfirmed=true;
   const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-kit40-slot]');
   setDrop(slot?+slot.dataset.kit40Slot:null);setDrag({x:e.clientX,y:e.clientY,unit:g.unit,preview:g.preview});
  }
 }
 function pointerEnd(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  clearTimeout(g.timer);gesture.current=null;setDrag(null);setDrop(null);
  if(e.type==='pointercancel'||e.type==='lostpointercapture'){setSwipe(null);return}
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(g.mode==='drag'){
   const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-kit40-slot]');
   if(slot&&g.longConfirmed&&g.stable&&Math.hypot(dx,dy)>=9)place(g.unit,+slot.dataset.kit40Slot);
   setSwipe(null);return;
  }
  if(g.mode==='swipe'){
   const direction=dx<0?1:-1,commit=catalog.length>1&&Math.abs(dx)>=Math.max(29,Math.min(42,g.width*.23))&&Math.abs(dx)>Math.abs(dy);
   const target=commit&&catalog[(g.index+direction+catalog.length)%catalog.length]?.instanceId;
   setSwipe({dx:commit?-direction*g.width:0,direction,settling:true});
   settleTimer.current=setTimeout(()=>{settleTimer.current=null;if(target){setPanel(null);setConfirm(null);setSelected(target)}setSwipe(null)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:170);
  }else setSwipe(null);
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
 const adjacent=swipe&&catalog.length>1?catalog[(idx+swipe.direction+catalog.length)%catalog.length]:null;
 const repairLabel=condition.job?'Ripara':unitCount>0?'Ripara':'Manda in officina';
 const remaining=condition.job?condition.remainingMs:current?repairMinutes(kind,current)*60000:0;
 const quote=prismCost(remaining);
 return <section ref={root} className="kit40-machine-area" data-kind={kind} aria-label={kind==='mother'?'Macchine madri':'Macchine di supporto'}>
  {Array.from({length:slotCount},(_,i)=>{
   const c=catalog.find(u=>u.instanceId===equipped[i]),s=state(c),locked=i>=unlocked;
   return <button key={i} type="button" className={'kit40-slot kit40-slot-'+i} data-kit40-slot={i} data-drop={drop===i} data-damaged={s.damaged} data-current={c?.instanceId===current?.instanceId}
     aria-label={'Slot '+(i+1)+' '+(locked?'bloccato':c?kit40Name(kind,c):'libero')} onClick={()=>selectSlot(i)}>
     {c?<Kit40Art kind={kind} unit={c} staticPreview/>:<b className="kit40-empty">{locked?'🔒':'+'}</b>}<span>Slot {i+1}</span>{s.damaged&&<i aria-label="Guasta">!</i>}{s.job&&<i aria-label="In riparazione">⌛</i>}
   </button>
  })}
  <div className="kit40-center" aria-label="Scorri le macchine e trascina nello slot">
   <div className="kit40-machine-picture" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onContextMenu={e=>e.preventDefault()}
    data-damaged={condition.damaged} data-job={!!condition.job} data-lifted={!!drag} data-swiping={!!swipe} tabIndex={0} role="group" aria-label={currentTitle+' · '+(idx+1)+' di '+catalog.length+' · Scorri a destra o sinistra, tieni premuto e trascina nello slot'} onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
    {current?<div className="kit40-slide-track" data-settling={!!swipe?.settling} style={{transform:'translateX('+(swipe?.dx||0)+'px)'}}>
      <div className="kit40-slide-current"><Kit40Art kind={kind} unit={current} pauseMotion={freeze||!!swipe||!!drag}/></div>
      {adjacent&&<div className="kit40-slide-neighbor" style={{left:swipe.direction*100+'%'}}><Kit40Art kind={kind} unit={adjacent} staticPreview/></div>}
     </div>:<span>Nessuna macchina</span>}
    {condition.damaged&&<span className="kit40-status">Guasta</span>}{condition.job&&<span className="kit40-status">⏳ {duration(condition.remainingMs)}</span>}
   </div>
   <div className="kit40-carousel"><button type="button" aria-label="Precedente" className="kit40-arrow" onClick={()=>step(-1)}>‹</button><span>{currentTitle}</span><button type="button" aria-label="Successiva" className="kit40-arrow" onClick={()=>step(1)}>›</button></div>
  </div>
  {current&&<button type="button" className="jade-key kit40-action kit40-info-top" onPointerUp={e=>{if(e.pointerType==='touch'){setPanel('info');setConfirm(null)}}} onClick={()=>{setPanel('info');setConfirm(null)}}>Info</button>}
  <div className="kit40-side-actions">
   {current&&(condition.damaged||condition.job)&&<button type="button" className="jade-key kit40-action kit40-repair-action" onClick={()=>{setPanel('repair');setConfirm(null)}}>{repairLabel}</button>}
   {current&&<div className="kit40-repairs-count" title="Riparazioni disponibili" aria-label={'Riparazioni disponibili · '+unitCount}><RepairEmblem/><b>{unitCount}</b></div>}
  </div>
  {drag&&createPortal(<div className="kit40-drag" style={{left:drag.x,top:drag.y}}>{drag.preview?<img src={drag.preview} alt="" draggable={false}/>:<Kit40Art kind={kind} unit={drag.unit} native={false}/>}</div>,document.body)}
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
