import ArenaOrbit from './ArenaOrbit.jsx';
import {arenaTrial} from './arenaTrial.js';
import {hangarText} from './hangarText.js';
import Fleet3DModelSlot from '../Fleet3DModelSlot.jsx';
import FleetSprite25D from '../FleetSprite25D.jsx';
import {supportSprite25D,prebossSprite25D} from '../fleet25dPresentation.js';
import {machineVisualMobility} from '../machineGroundPresentation.js';
import {escortArtwork} from '../fleetBattleModels.js';
import {hasOfficialMachineModel} from './officialMachineModels.js';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import './Hangar.css';
import './ArenaRoom.css';
import {arenaText} from './arenaText.js';
import React,{useEffect,useState,useRef} from 'react';
import {APPROVED_DUPLICATE_EXCHANGE_RECIPES} from './progressionCatalog.js';
import {APPROVED_ARENA_MODE_RULES,approvedBuildingUpgradeMinutes,APPROVED_VILLAGE_TRACKS,approvedVillageView,approvedVillageUpgradeOffer,approvedDailyMissionView,APPROVED_ELITE_MATCH_LIMIT,APPROVED_ELITE_WIN_TROPHIES,APPROVED_ARENA_WEEKLY_THRESHOLDS,APPROVED_ARENA_MIN_WEEKLY_MATCHES,APPROVED_DAILY_CHALLENGE_ATTEMPTS,APPROVED_DAILY_CHALLENGE_PRIZE_PLACES,APPROVED_REPAIR_UNIT_CAP,approvedMotherRepairStatus,quoteApprovedAcceleration} from './villageProgression.js';
import {writeFleetInventory,advanceHangarTrial,readFleetInventory,purchaseApprovedVillageUpgrade,redeemApprovedDailyMission,redeemApprovedRepairUnit,redeemApprovedAcceleration} from '../fleetNext/collection.js';
import {readShipCollection,updateShipCollection,equipApprovedCarriedMothers} from '../shipCollection.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {readSupportCollection,writeSupportCollection,equipApprovedSupportInstance} from '../fleetNext/supportCollection.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import FleetCollectionWorkshop from '../FleetCollectionWorkshop.jsx';
import {ShipShopPanel,ApprovedMachineAlbum} from '../ShipCollectionPanels.jsx';
const changed=()=>window.dispatchEvent(new Event('eclissi-shop-changed'));
const seconds=ms=>Math.ceil(Math.max(0,ms)/1000);
const duration=ms=>{
 const s=seconds(ms),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
 return h?h+' h '+String(m).padStart(2,'0')+' min':m?m+' min '+String(s%60).padStart(2,'0')+' s':s+' s';
};
export function useApprovedVillageInventory(){
 const [inventory,setInventory]=useState(()=>readFleetInventory()),[now,setNow]=useState(Date.now);
 useEffect(()=>{const refresh=()=>{setInventory(readFleetInventory());setNow(Date.now());};window.addEventListener('storage',refresh);window.addEventListener('eclissi-shop-changed',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('eclissi-shop-changed',refresh);};},[]);
 const view=approvedVillageView(inventory,now);
 const working=Object.values(view.village.tracks).some(t=>t.job)||Object.keys(view.village.repairs.jobs).length>0||view.village.repairs.nextRechargeAt!==null||Object.values(view.village.cryptStations).some(s=>s.job);
 useEffect(()=>{if(!working)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[working]);
 return {inventory,view,now};
}
export function ApprovedAccelerationButton({kind,id,locale='it'}){
 const copy=arenaText(locale);
 const {inventory,now}=useApprovedVillageInventory(),[notice,setNotice]=useState('');
 const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 if(!quote.cost)return null;
 return <span><button type="button" disabled={!quote.ok} onClick={()=>{try{const r=redeemApprovedAcceleration(kind,id);if(r.ok){setNotice(copy.done);changed();}else setNotice(copy.unavailable);}catch{setNotice(copy.failed);}}}>{copy.accelerate} · {quote.cost} {copy.currency}</button>{notice&&<small role="status">{notice}</small>}</span>;
}
const trackNames={arena:'Arena',shop:'Shop',hangar:'Hangar',deckSlots:'Slot mazzi',motherSlots:'Slot Madri'};
function upgrade(track,playerLevel){
 const result=purchaseApprovedVillageUpgrade(track,playerLevel);
 if(!arenaTrial||track!=='arena'||!result.ok)return result;
 // Resolve just the requested job on the trial copy, using the normal completion logic.
 const job=result.inventory.village.tracks.arena.job;
 const original=result.inventory.village;
 const arena=approvedVillageView(result.inventory,job.readyAt).village.tracks.arena;
 const village={...original,tracks:{...original.tracks,arena}};
 writeFleetInventory({...result.inventory,village},arenaTrial);
 return {...result,finished:true,completedLevel:arena.level};
}
export function VillageUpgradeControl({track,playerLevel,locale='it',onCompleted}){
 const played=useRef(false);
 const {inventory,view,now}=useApprovedVillageInventory(),[message,setMessage]=useState('');
 const t=view.village.tracks[track],offer=approvedVillageUpgradeOffer(inventory,track,playerLevel,now),def=APPROVED_VILLAGE_TRACKS[track];
 const arena=track==='arena',text=arenaText(locale);
 const hangar=hangarText(locale),slots=track==='deckSlots'||track==='motherSlots';
 const name=arena?text.name:text[track]||hangar[track]||trackNames[track];
 const label=level=>slots?name+' · '+level:arena?text.levels[level-1]:text[track+'Levels']?.[level-1]||def.labels[level-1];
 if(!t||!def)return null;
 if(track==='hangar'&&!t.job)return <section className="bay-trial" aria-label={name}>
  <h3>{name} · {text.level} {t.level}/{def.max}</h3><p>{label(t.level)}</p>
  {t.level<def.max&&<><p>{text.level} {t.level+1} · {label(t.level+1)}</p>
   <button type="button" className="jade-key" onClick={()=>{
    try{const result=advanceHangarTrial(t.level);setMessage(result.ok?text.done:text.failed);changed();}
    catch{setMessage(text.failed);}
   }}>{text.upgrade} · {hangar.free}</button></>}
  <p role="status">{message}</p>
 </section>;
 return <section className={arena?"arena-upgrade":undefined} aria-label={arena?text.progress:text.upgrade+' '+name}>
  <h3>{name} · {t.level}/{def.max}</h3>{!slots&&<p>{label(t.level)}</p>}
  {t.job?<><p role="status">{arena||locale!=='it'?text.working+' · '+text.level:'Lavorazione · livello'} {t.job.target} · {duration(t.job.readyAt-now)}</p>
   {track!=='hangar'&&<ApprovedAccelerationButton kind="upgrade" id={track} locale={locale}/>}</>:offer.plan?<><p>{text.level} {offer.plan.target}{!slots&&" · "+label(offer.plan.target)}</p>
   {onCompleted?<p>{({it:'Prova gratuita · Nessuna attesa',en:'Free trial · No wait',fr:'Essai gratuit · Immédiat',de:'Kostenlos · Sofort',es:'Prueba gratis · Sin espera',zh:'免费试玩 · 即时完成'})[text.lang]}</p>:<p>{text.requires} {offer.plan.xpLevel}, {offer.plan.minerals} {text.mineral} · {arenaTrial&&arena?({it:'Prova istantanea',en:'Instant trial',de:'Sofort im Test',es:'Prueba instantánea',fr:'Essai instantané',zh:'试玩立即完成'})[text.lang]:offer.plan.minutes%60===0?offer.plan.minutes/60+' '+text.hours:offer.plan.minutes+' min'}</p>}
   <button type="button" disabled={!offer.ok} onClick={()=>{
    if(onCompleted&&played.current)return;
    const result=upgrade(track,playerLevel);
    if(result.finished)played.current=true;
    setMessage(result.finished?text.done+' · '+text.level+' '+offer.plan.target:result.ok?text.started:text[result.reason]||result.reason);
    if(result.ok)changed();
    if(result.finished)onCompleted?.(result.completedLevel);
   }}>{text.upgrade.toUpperCase()}</button>
   {!offer.ok&&<small>{text[offer.reason]||offer.reason}</small>}</>:<p>{offer.reason==='balance_pending'&&track==='shop'&&t.level===4&&<>{text.level} {def.max} · {label(def.max)} · {approvedBuildingUpgradeMinutes(def.max)/60} {text.hours} · </>}{text[offer.reason]||offer.reason}</p>}
  {message&&<small role="status">{message}</small>}
 </section>;
}
function RepairControl({c,inventory,now,locale,hangar=false}){
 const t=hangarText(locale),words=arenaText(locale),[error,setError]=useState('');
 const status=approvedMotherRepairStatus(inventory,c.instanceId,now);
 if(status.available&&!hangar)return null;
 const units=approvedVillageView(inventory,now).village.repairs.units;
 function repair(){
  try{
   const r=redeemApprovedRepairUnit(c.instanceId);
   setError(r.ok?'':words.failed);
  }catch{setError(words.failed);}
  changed();
 }
 if(hangar)return <div className="bay-repair">
  <button className="jade-key" disabled={!status.damaged||units===0} onClick={repair}>{t.units} {units}/{APPROVED_REPAIR_UNIT_CAP}</button>
  {error&&<span role="alert">{error}</span>}
 </div>;
 return <div className="bay-repair">
  {status.job&&<p role="timer">{t.working} · {duration(status.remainingMs)}</p>}
  {status.damaged&&units>0?<button className="jade-key" onClick={repair}>{t.repair} · {t.free} {units}/{APPROVED_REPAIR_UNIT_CAP}</button>:
   <><button className="jade-key" disabled>{status.job?words.accelerate:t.repair} · {t.currency}</button><small>{t.pending}</small></>}
  {error&&<span role="alert">{error}</span>}
 </div>;
}
function RepairBalance({view,now,t}){
 const r=view.village.repairs;
 return <div className="bay-balance">{t.units} · {r.units}/{APPROVED_REPAIR_UNIT_CAP}
  {r.nextRechargeAt!==null&&<small>{t.next} · {duration(r.nextRechargeAt-now)}</small>}
 </div>;
}
function useMachines(locale){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 const state=useApprovedVillageInventory(),ships=readShipCollection(),t=hangarText(locale);
 const ids=ships.loadout.slice(0,state.view.motherSlots);
 const active=ships.cards.find(c=>c.instanceId===ids[0]);
 const name=c=>(getShipDefinition(c.shipId)?.nome||c.shipId)+' · '+t[c.rarita];
 const status=c=>approvedMotherRepairStatus(state.inventory,c.instanceId,state.now);
 async function equip(next){
  setBusy(true);
  try{
   await updateShipCollection(current=>{
    const inventory=readFleetInventory();
    if(current.loadout.join('|')!==ships.loadout.join('|'))throw Error();
    if(next[0]!==ids[0]&&!approvedMotherRepairStatus(inventory,next[0]).available)throw Error();
    return equipApprovedCarriedMothers(current,inventory,next,next[0]);
   });
   setError('');changed();return true;
  }catch{setError(arenaText(locale).failed);return false;}
  finally{setBusy(false);}
 }
 function replace(c){
  const index=ids.indexOf(c.instanceId);
  const next=ids.slice();
  if(index>0)next[index]=ids[0];
  next[0]=c.instanceId;
  return equip(next);
 }
 const distinct=c=>!ships.cards.some(other=>ids.includes(other.instanceId)&&other.shipId===c.shipId);
 return {...state,t,ships,ids,active,name,status,distinct,equip,replace,error,busy};
}
export function ApprovedAssettoPanel({playerLevel=1,locale='it'}){
 const {view,inventory,now,t,ships,ids,active,name,status,distinct,equip,replace,error,busy}=useMachines(locale);
 const [selected,setSelected]=useState(null);
 const ordered=[...ids.map(id=>ships.cards.find(c=>c.instanceId===id)),...ships.cards.filter(c=>!ids.includes(c.instanceId))];
 return <section aria-label={t.loadout}>
  <div className="bay-pack">
   <RepairBalance view={view} now={now} t={t}/>
   {ordered.map(c=>{
    const id=c.instanceId,i=ids.indexOf(id),s=status(c);
    return <div className="bay-row" key={id}>
     <button className="jade-key" aria-expanded={id===selected} onClick={()=>setSelected(selected===id?null:id)}>
      {i===0?t.active+' · ':i>0?t.reserve+' '+i+' · ':''}{name(c)}
      {s.damaged?' · '+t.destroyed:s.job?<time> · {duration(s.remainingMs)}</time>:''}
     </button>
     {selected===id&&<div className="bay-actions">
      <RepairControl c={c} inventory={inventory} now={now} locale={locale}/>
      {i!==0&&s.available&&(i>0||distinct(c)||active.shipId===c.shipId)&&<button className="jade-key" disabled={busy} onClick={()=>replace(c)}>{t.activate}</button>}
      {i>0&&<button className="jade-key" disabled={busy} onClick={()=>equip(ids.filter(x=>x!==id))}>{t.remove}</button>}
      {i<0&&ids.length<view.motherSlots&&distinct(c)&&<button className="jade-key" disabled={busy} onClick={()=>equip([...ids,id])}>{t.add}</button>}
     </div>}
    </div>;
   })}
   {error&&<p role="alert">{error}</p>}
   {['motherSlots','deckSlots'].map(track=><VillageUpgradeControl key={track} track={track} locale={locale} playerLevel={playerLevel}/>)}
  </div>
  {active&&<FleetCollectionWorkshop key={active.instanceId} approvedCampaign approvedMotherId={active.shipId}/>}
 </section>;
}
// Physical order is support 1, Mother, support 2. Slot IDs stay unchanged.
const lane=[0,-1,1];
function useWorkshopTravel(slot,bays,go,exchange,setExchange){
 const track=React.useRef(null),gesture=React.useRef(null),suppressed=React.useRef(false);
 const [arrival,setArrival]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'ready':'waiting');
 const [target,setTarget]=useState(0);
 const [dragging,setDragging]=useState(false);
 useEffect(()=>{
  if(arrival==='ready')return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stop=()=>{setArrival('ready');setExchange(null);};
  if(reduced.matches){stop();return;}
  reduced.addEventListener('change',stop);
  let timer,observer;
  if(arrival==='waiting'){
   const el=track.current.querySelector('[data-cell="'+target+'"]');
   if(!el){stop();return;}
   const photo=el.querySelector('.workshop-room');
   const model=el.querySelector('.fleet3d-model-slot');
   const art=el.querySelector('.bay-machine img');
   let cancelled=false,frame;
   const decoded=img=>img?img.decode().catch(()=>{}):Promise.resolve();
   // An illustration is the machine itself. Never start its travel with an
   // empty deck. For slow 3D loads, only fall back once the art is decoded.
   const visual=model?new Promise(resolve=>{
    const fallback=()=>decoded(art).then(resolve);
    const check=()=>{
     if(model.dataset.model3d==='ready')resolve();
     else if(model.dataset.model3d==='fallback')fallback();
    };
    observer=new MutationObserver(check);
    observer.observe(model,{attributes:true,attributeFilter:['data-model3d']});
    timer=setTimeout(fallback,1800);
    check();
   }):decoded(art);
   Promise.all([decoded(photo),visual]).then(()=>{
    if(cancelled)return;
    // Commit a closed, stationary frame even on a memory-cache hit.
    frame=requestAnimationFrame(()=>{
     frame=requestAnimationFrame(()=>{if(!cancelled)setArrival('entering');});
    });
   });
   return ()=>{
    cancelled=true;cancelAnimationFrame(frame);observer?.disconnect();clearTimeout(timer);
    reduced.removeEventListener('change',stop);
   };
  }

  // The shutter and deck share a timeline. Only switch the model behind closed doors.
  const deck=track.current.querySelector('[data-cell="'+target+'"] .bay-hauler');
  const finish=e=>{
   if(e&&e.target!==deck)return;
   if(arrival==='leaving'){setArrival('waiting');setExchange(null);}
   else stop();
  };
  deck?.addEventListener('animationend',finish);
  timer=setTimeout(finish,10000);
  return ()=>{clearTimeout(timer);deck?.removeEventListener('animationend',finish);reduced.removeEventListener('change',stop);};
 },[arrival,target]);
 function reverse(n){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)setExchange(null);
  else {setTarget(n);setArrival('leaving');}
 }
 function move(direction){
  if(arrival!=='ready'||exchange)return;
  const target=lane.indexOf(lane[slot]+direction);
  if(target<0||target>bays)return;
  setArrival('ready');go(target);
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||arrival!=='ready'||exchange)return;
  suppressed.current=false;
  const el=track.current,stage=e.currentTarget.getBoundingClientRect(),rect=el.getBoundingClientRect();
  // Hold the visible position, even if a previous slide is still settling.
  const start=rect.left+rect.width/2-stage.left-stage.width/2;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:rect.width,start,reduced,button:e.target.closest('button')};
  if(!reduced){
   el.style.transition='none';
   el.style.transform='translate(calc(-50% + '+start+'px),-61%)';
  }
 }
 function drag(e){
  const g=gesture.current;
  if(!g||g.id!==e.pointerId||g.vertical)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.drag){
   if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;
   suppressed.current=true;
   if(Math.abs(dy)>Math.abs(dx)){g.vertical=true;return;}
   e.currentTarget.setPointerCapture(g.id);
   g.drag=true;setDragging(true);
  }
  const x=Math.max(bays>1?-g.width:0,Math.min(bays>0?g.width:0,g.start+dx));
  if(!g.reduced)track.current.style.transform='translate(calc(-50% + '+x+'px),-61%)';
 }
 function release(){
  track.current.style.removeProperty('transition');
  track.current.style.removeProperty('transform');
 }
 // Resume the CSS transition only after React has committed its destination.
 React.useLayoutEffect(()=>{if(!dragging&&!gesture.current)release();},[dragging,slot]);
 function end(e){
  if(e.type==='lostpointercapture'&&e.target!==e.currentTarget)return;
  const g=gesture.current;
  if(!g||g.id!==e.pointerId)return;
  gesture.current=null;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.drag){
   release();
   // Chromium can drop its compatibility click just after a touch fling.
   // Handle a stationary touch once and suppress any subsequent native click.
   if(e.pointerType==='touch'&&e.type==='pointerup'&&!g.vertical&&Math.hypot(dx,dy)<9&&g.button){
    suppressed.current=true;
    g.button.click();
    return;
   }
   if(e.type==='pointerup'&&!g.vertical&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>=42){
    suppressed.current=true;move(-Math.sign(dx));
   }
   return;
  }
  if(!dragging)release();
  setDragging(false);
  if(e.type==='pointerup'&&Math.abs(dx)>=42)move(-Math.sign(dx));
 }

 function guard(e){
  if((e.detail&&suppressed.current)||arrival!=='ready'||exchange){e.preventDefault();e.stopPropagation();}
 }
 return {track,arrival,dragging,move,reverse,target,events:{onPointerDown:down,onPointerMove:drag,onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,onClickCapture:guard}};
}
function WorkshopBay({index,unit,selected,label,actions,onTap,phase}){
 const model=index&&unit?supportDefinition(unit.supportId):null;
 const kind=index?'support':'mother',id=index?model?.shipModelId:unit.shipId;
 const art=index?(escortArtwork({shipModelId:id,supportRarity:unit?.rarita},'enemy',ASSET_ROOT)||model?.visual?.replace(/^\/assets/,ASSET_ROOT)):motherMachineBattleArt(id,unit.rarita,'enemy',ASSET_ROOT);
 const mobility=machineVisualMobility(kind,id);
 const sprite25D=unit?((index?supportSprite25D(id,unit.rarita,unit.supportId,'enemy',ASSET_ROOT):prebossSprite25D(id,unit.rarita,'enemy',ASSET_ROOT))||(!hasOfficialMachineModel(kind,id,unit.rarita)&&art?{art,mobility}:null)):null;
 const room=new URL('./officina.webp',import.meta.url).href;
 return <div className="bay-cell" data-cell={index} data-phase={phase} aria-hidden={!selected} style={{left:lane[index]*100+'%','--room':'url("'+room+'")'}}>
  <img className="workshop-room" alt="" draggable="false" src={room}/>
  {index!==0&&<div className="service-wall" aria-hidden="true"><b>0{index}</b></div>}
  <div className="rail-bed"/>
  {/* Reset both animation timelines at the hidden handoff, never on a re-render. */}
  <div key={"gate:"+unit?.instanceId} className="bay-tunnel">
   <i/><i/>
  </div>
  <div className="bay-pit"/>
  <div key={"deck:"+unit?.instanceId} className="bay-hauler">
   <div className="lift-deck"/>
   <button type="button" className="bay-machine" data-empty={!unit} data-machine-mobility={unit?mobility:undefined} data-wide={!index&&id==='N00'}
    tabIndex={selected?0:-1} aria-label={label} aria-expanded={selected&&actions} onClick={()=>selected&&onTap()}>
    {!unit?<span>＋</span>:sprite25D?<FleetSprite25D key={unit.instanceId+unit.rarita} kind={kind} id={id} rarity={unit.rarita} side="enemy" detail sprite={sprite25D} name={label}/>:hasOfficialMachineModel(kind,id,unit.rarita)?
     <Fleet3DModelSlot key={unit.instanceId} kind={kind} id={id} rarity={unit.rarita} side="enemy" detail art={art} name={label}/>:
     art?<img src={art} alt="" draggable="false"/>:label}
   </button>
  </div>
  {index!==0&&<div className="service-post" aria-hidden="true"><i/></div>}
 </div>;
}


export function ApprovedHangarPanel({locale='it',onExit}){
 const {view,inventory,now,t,ships,active,name,status,distinct,replace,error,busy}=useMachines(locale);
 const [bay,setBay]=useState(0),[actions,setActions]=useState(false),[picker,setPicker]=useState(false),[failed,setFailed]=useState(false);
 const support=readSupportCollection(),slot=bay<=view.supportBays?bay:0;
 const [exchange,setExchange]=useState(null);
 const submitting=React.useRef(false);
 const units=[active,...support.equipped.slice(0,view.supportBays).map(id=>support.owned.find(u=>u.instanceId===id))];
 if(exchange)units[exchange.slot]=exchange.previous;
 const c=units[slot];

 const title=n=>n?t.support+' '+n:t.active;
 const caption=n=>n?units[n]?supportDefinition(units[n].supportId)?.name+' · '+t[units[n].rarita]:t.empty:name(units[0]);
 const heading=caption(slot);
 const s=slot?null:status(c);
 function go(n){setBay(n);setActions(false);setPicker(false);setFailed(false);}
 function selectSupport(id){
  try{
   writeSupportCollection(equipApprovedSupportInstance(readSupportCollection(),readFleetInventory(),slot-1,id));
   changed();return true;
  }catch{setFailed(true);return false;}
 }
 const choices=slot?support.owned.filter(u=>!support.equipped.includes(u.instanceId)):
  ships.cards.filter(u=>u.instanceId!==active.instanceId&&status(u).available&&(distinct(u)||ships.loadout.includes(u.instanceId)||u.shipId===active.shipId));
 const travel=useWorkshopTravel(slot,view.supportBays,go,exchange,setExchange);
 async function confirm(unit){
  if(submitting.current||exchange||travel.arrival!=='ready')return;
  submitting.current=true;
  try{
   if(c&&unit)setExchange({slot,previous:c});
   const saved=slot?selectSupport(unit?.instanceId??null):await replace(unit);
   if(!saved){setExchange(null);return;}
   go(slot);
   if(c&&unit)travel.reverse(slot);
  }finally{submitting.current=false;}
 }
 function arrow(n){
  const step=lane[n]-lane[slot];
  return <button className="bay-arrow" aria-label={title(n)} onClick={()=>travel.move(step)}>
   <svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path transform={step<0?'translate(16 0) scale(-1 1)':undefined} d="M4 3L12 12 4 21"/>
   </svg>
  </button>;
 }
 const room=React.useRef(null);
 useEffect(()=>{room.current?.focus({preventScroll:true});},[slot]);
 function back(e){
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();if(!e.repeat)travel.move(e.key==='ArrowLeft'?-1:1);
   return;
  }
  if(e.key!=='Escape')return;
  e.preventDefault();e.stopPropagation();
  if(picker)setPicker(false);
  else if(actions)setActions(false);
  else if(slot)travel.move(-lane[slot]);
  else onExit();
 }
 return <section ref={room} tabIndex={-1} className="machine-bay" aria-label={title(slot)} onKeyDown={back} data-bay={slot}>
  <div className="bay-stage" data-arrival={travel.arrival} data-dragging={travel.dragging} {...travel.events}>
   <div className="bay-track" ref={travel.track} style={{'--position':-lane[slot]*100+'%'}}>
    {units.map((unit,index)=><WorkshopBay key={index} index={index} phase={travel.target===index?travel.arrival:'ready'} unit={unit} selected={slot===index}
     label={title(index)+' · '+caption(index)} actions={actions}
     onTap={()=>{setActions(!actions);setPicker(false);}}/>)}
   </div>
   <div className="bay-left">{slot===2?arrow(0):!slot&&view.supportBays>=1?arrow(1):null}</div>
   <div className="bay-right">{slot===1?arrow(0):!slot&&view.supportBays>=2?arrow(2):null}</div>
  </div>
  <div className="bay-caption" key={slot} aria-live="polite">
   <h2>{title(slot)}</h2>
   <h3>{heading}</h3>
  </div>
  <div className="bay-dock" key={"tools"+slot} data-open={actions}>
  {!slot&&<>
   {s.damaged&&<strong>{t.destroyed}</strong>}
   {s.job&&<p role="timer">{t.working} · {duration(s.remainingMs)}</p>}
  </>}
  {actions&&<div className="bay-actions">
   <button className="jade-key" aria-expanded={picker} onClick={()=>setPicker(!picker)}>{t.replace}</button>
   {!slot&&!picker&&<>
    <RepairControl hangar c={c} inventory={inventory} now={now} locale={locale}/>
    {view.village.repairs.units===0&&<div className="bay-paid">
     <button className="jade-key" disabled>{s.job?arenaText(locale).accelerate:t.repair} · {t.currency}</button>
     <small>{t.pending}</small>
    </div>}
   </>}
   {picker&&<div className="bay-choices">
    {choices.map(u=><button className="jade-key" key={u.instanceId} disabled={busy||!!exchange} onClick={()=>confirm(u)}>{slot?supportDefinition(u.supportId)?.name+' · '+t[u.rarita]:name(u)}</button>)}
    {slot&&c?<button className="jade-key" onClick={()=>confirm(null)}>{t.remove}</button>:!choices.length&&<p>{t.none}</p>}
   </div>}
   {(failed||error)&&<p role="alert">{arenaText(locale).failed}</p>}
  </div>}
  </div>
 </section>;
}

export function ApprovedShopVillagePanel({playerLevel=1}){
 const {view}=useApprovedVillageInventory();
 return <section aria-label="Shop"><h2>Shop · {view.shopRarity}</h2><VillageUpgradeControl track="shop" playerLevel={playerLevel}/> {view.shopLevel===5&&<section aria-label="Banco scambi"><h3>Banco scambi</h3><p>Ricette per i doppioni liberi</p>{Object.entries(APPROVED_DUPLICATE_EXCHANGE_RECIPES).map(([rarity,recipe])=><p key={rarity}>{rarity} · {Object.entries(recipe).map(([r,n])=>n+' '+r).join(' + ')}</p>)}<p>Criterio di estrazione da definire.</p></section>}<ShipShopPanel approvedCampaign shopRarity={view.shopRarity}/></section>;
}
const previews={
 it:['Prova contro IA','Il PvP normale prevede duelli senza classifica tra piloti di livello simile. Per ora puoi provare il circuito simulato contro l’IA. Requisiti e costo sono mostrati prima della conferma.','Banco contro IA'],
 en:['AI practice','Normal PvP is unranked and matches pilots of similar level. For now, try the simulated circuit against AI. Requirements and cost appear before confirmation.','AI dealer'],
 de:['KI-Training','Im normalen PvP spielen Piloten ähnlicher Stufe ohne Rangliste. Derzeit ist eine Simulation gegen die KI verfügbar. Voraussetzungen und Kosten siehst du vor der Bestätigung.','KI-Bank'],
 fr:['Essai contre l’IA','Le PvP normal oppose des pilotes de niveau similaire sans classement. Pour le moment, essaie le circuit simulé contre l’IA. Conditions et coût apparaissent avant confirmation.','Banque IA'],
 es:['Prueba contra IA','El PvP normal enfrenta a pilotos de nivel similar sin clasificación. Por ahora puedes probar el circuito simulado contra la IA. Verás requisitos y coste antes de confirmar.','Banca IA'],
 zh:['对战 AI','普通 PvP 让等级相近的驾驶员进行非排名对战。目前可体验 AI 模拟比赛。确认前会显示条件和费用。','AI 庄家']
};
const crests={
 normal:'M20 4l4 10-4 11-4-11zM16 18L3 8l5 13 9 11 3-5 3 5 9-11 5-13-13 10M5 16l10 7m20-7-10 7',
 wagers:'M4 14L12 6h16l8 8-16 21zM4 14h32M20 35L13 14l7-8 7 8zM8 28a8 8 0 0 1-4-7m28 7a8 8 0 0 0 4-7',
 arenas:'M20 3L36 9l-3 16-13 12L7 25 4 9zM20 8l5 5-5 5-5-5zM11 17l9 7 9-7m-18 6 9 7 9-7',
 daily:'M20 6a14 14 0 1 1-.01 0M20 2v6M20 32v6M2 20h6M32 20h6M7 7l4 4m18 18 4 4M7 33l4-4m18-18 4-4M13 14l7 6 9-6M18 20a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 elite:'M10 13l6 6 4-13 4 13 6-6-3 14H13zM13 32h14M9 15L1 9l5 10 5 3m20-7 8-6-5 10-5 3M20 19v5'
};
const arenaModes=Object.keys(APPROVED_ARENA_MODE_RULES);

export function ApprovedArenaPanel({modeActions={},locale='it'}){
 const t=arenaText(locale),copy=previews[t.lang];
 const {view}=useApprovedVillageInventory();
 const [mode,select]=useState('normal'),[page,show]=useState(null);
 const unlocked=view.arenaModes.includes(mode),playable=unlocked&&typeof modeActions[mode]==='function';
 const level=APPROVED_ARENA_MODE_RULES[mode].requiresLevel;
 const status=!unlocked?t.locked+' · '+t.name+' '+level:!playable?t.offline:mode==='normal'?copy[0]:mode==='wagers'?copy[2]:'';
 const dialog=useRef(null),trigger=useRef(null),press=useRef(null);
 useEffect(()=>{
  const el=dialog.current;
  if(page){trigger.current=document.activeElement;el.show();el.querySelector("button").focus({preventScroll:true});el.scrollTop=0;}
  else if(el.open){el.close();trigger.current?.focus({preventScroll:true});}
 },[page]);
 return <section className="arena-room" aria-label={t.name} data-mode={mode}>
  <ArenaOrbit upperGallery={view.arenaLevel===APPROVED_VILLAGE_TRACKS.arena.max} modes={arenaModes} mode={mode} select={select} crests={crests} t={t} status={status} paused={!!page}/>
  <div className="arena-rostrum" inert={!!page}>
   <div className="arena-rank" aria-hidden="true">{APPROVED_VILLAGE_TRACKS.arena.labels.map((label,i)=><i key={label} data-lit={i<view.arenaLevel}/>)}</div>
   <div className="arena-title">{t.name} · {t.level} {view.arenaLevel}/{APPROVED_VILLAGE_TRACKS.arena.max}</div>
   <div aria-live="polite" aria-atomic="true"><h2>{t[mode]}</h2><div className="arena-status">{status}</div></div>
   <div className="arena-actions"
    onPointerDownCapture={e=>{press.current={x:e.clientX,y:e.clientY};}}
    onPointerMoveCapture={e=>{
     const p=press.current;
     if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)p.moved=true;
    }}
    onClickCapture={e=>{if(e.detail&&press.current?.moved)e.stopPropagation();press.current=null;}}>
    <button type="button" className="jade-key" onClick={()=>show('rules')}>{t.info}</button>
    <button type="button" className="jade-key" disabled={!playable} onClick={()=>{if(playable)modeActions[mode]();}}>{t.enter}</button>
   </div>
  </div>
  <dialog ref={dialog} aria-label={t.rules} onKeyDown={e=>{if(e.key==='Escape')show(null);}}>
   <header><strong>{t[mode]}</strong><button className="jade-key" onClick={()=>show(null)}>{t.close}</button></header>
    <p>{status}</p>
    {mode==='normal'&&<p>{copy[1]}</p>}
  {mode==='wagers'&&<section aria-label={t.rules+' · '+t.wagers}><h3>{t.wagers}</h3><p>{t.betRules}</p><p>{t.betNote}</p></section>}
  {mode==='arenas'&&<section aria-label={t.rules+' · '+t.arenas}><h3>{t.leagues}</h3><p>{t.leagueRules}</p>{[t.attack,t.defense].map(direction=><div key={direction}><h4>{direction}</h4><ul>{APPROVED_ARENA_WEEKLY_THRESHOLDS.map(p=><li key={p}>{p}% {t.wins}</li>)}</ul></div>)}<p>{t.leagueNote.replace('{n}',APPROVED_ARENA_MIN_WEEKLY_MATCHES)}</p></section>}
  {mode==='daily'&&<section aria-label={t.rules+' · '+t.daily}><h3>{t.daily}</h3><p>{t.dailyRules.replace('{n}',APPROVED_DAILY_CHALLENGE_ATTEMPTS)}</p><p>{t.dailyNote.replace('{n}',APPROVED_DAILY_CHALLENGE_PRIZE_PLACES)}</p></section>}
  {mode==='elite'&&<section aria-label={t.rules+' · '+t.elite}><h3>{t.standings}</h3><p>{t.eliteRules.replace('{n}',APPROVED_ELITE_MATCH_LIMIT)}</p><ul>{[3,2,1,0].map(n=><li key={n}>{t.victory} · {n} {t.intact}: {APPROVED_ELITE_WIN_TROPHIES[n]} {t.cups}</li>)}<li>{t.loss}: 0 {t.cups}</li></ul><p>{t.eliteNote}</p></section>}
  </dialog>
 </section>;
}

export {ApprovedMachineAlbum};

export function ApprovedDailyMissionsPanel(){
 const {inventory}=useApprovedVillageInventory(),[now,setNow]=useState(Date.now),[message,setMessage]=useState('');
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 const missions=approvedDailyMissionView(inventory,now);
 return <section aria-label="Cartellone delle tre missioni giornaliere">
  <h2>Missioni giornaliere</h2><p>Tre obiettivi identici per tutti. Ricompense personali, nessuna classifica.</p>
  {missions.map((m,i)=><article key={m.id}><h3>{'★'.repeat(i+1)} {m.label}</h3>
   <p>{m.claimed?'Riscattata':m.completed?'Completata':'Da completare'} · {m.minerals} Minerale (valore candidato)</p>
   <button type="button" disabled={!m.completed||m.claimed} onClick={()=>{try{const result=redeemApprovedDailyMission(m.id);setMessage(result.ok?'Ricompensa riscattata':'Ricompensa non disponibile');if(result.ok)changed();}catch{setMessage('Salvataggio non riuscito');}}}>RISCATTA</button></article>)}
  {message&&<p role="status">{message}</p>}
 </section>;
}
