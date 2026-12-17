import {hangarText} from './hangarText.js';
import Fleet3DModelSlot from '../Fleet3DModelSlot.jsx';
import {hasOfficialMachineModel} from './officialMachineModels.js';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import './Hangar.css';
import {arenaText} from './arenaText.js';
import React,{useEffect,useState} from 'react';
import {APPROVED_DUPLICATE_EXCHANGE_RECIPES} from './progressionCatalog.js';
import {approvedBuildingUpgradeMinutes,APPROVED_VILLAGE_TRACKS,approvedVillageView,approvedVillageUpgradeOffer,approvedDailyMissionView,APPROVED_ELITE_MATCH_LIMIT,APPROVED_ELITE_WIN_TROPHIES,APPROVED_ARENA_WEEKLY_THRESHOLDS,APPROVED_ARENA_MIN_WEEKLY_MATCHES,APPROVED_DAILY_CHALLENGE_ATTEMPTS,APPROVED_DAILY_CHALLENGE_PRIZE_PLACES,APPROVED_REPAIR_UNIT_CAP,approvedMotherRepairStatus,quoteApprovedAcceleration} from './villageProgression.js';
import {advanceHangarTrial,readFleetInventory,purchaseApprovedVillageUpgrade,redeemApprovedDailyMission,redeemApprovedRepairUnit,redeemApprovedAcceleration} from '../fleetNext/collection.js';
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
export function VillageUpgradeControl({track,playerLevel,locale='it'}){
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
 return <section aria-label={arena?text.progress:text.upgrade+' '+name}>
  <h3>{name} · {t.level}/{def.max}</h3>{!slots&&<p>{label(t.level)}</p>}
  {t.job?<><p role="status">{arena||locale!=='it'?text.working+' · '+text.level:'Lavorazione · livello'} {t.job.target} · {duration(t.job.readyAt-now)}</p>
   {track!=='hangar'&&<ApprovedAccelerationButton kind="upgrade" id={track} locale={locale}/>}</>:offer.plan?<><p>{text.level} {offer.plan.target}{!slots&&" · "+label(offer.plan.target)}</p>
   <p>{text.requires} {offer.plan.xpLevel}, {offer.plan.minerals} {text.mineral} · {offer.plan.minutes%60===0?offer.plan.minutes/60+' '+text.hours:offer.plan.minutes+' min'}</p>
   <button type="button" disabled={!offer.ok} onClick={()=>{const result=purchaseApprovedVillageUpgrade(track,playerLevel);setMessage(result.ok?text.started:text[result.reason]||result.reason);if(result.ok)changed();}}>{text.upgrade.toUpperCase()}</button>
   {!offer.ok&&<small>{text[offer.reason]||offer.reason}</small>}</>:<p>{offer.reason==='balance_pending'&&track==='shop'&&t.level===4&&<>{text.level} {def.max} · {label(def.max)} · {approvedBuildingUpgradeMinutes(def.max)/60} {text.hours} · </>}{text[offer.reason]||offer.reason}</p>}
  {message&&<small role="status">{message}</small>}
 </section>;
}
function RepairControl({c,inventory,now,locale}){
 const t=hangarText(locale),words=arenaText(locale),[error,setError]=useState('');
 const status=approvedMotherRepairStatus(inventory,c.instanceId,now);
 if(status.available)return null;
 const units=approvedVillageView(inventory,now).village.repairs.units;
 function repair(){
  try{
   const r=redeemApprovedRepairUnit(c.instanceId);
   setError(r.ok?'':words.failed);
  }catch{setError(words.failed);}
  changed();
 }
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
export function ApprovedHangarPanel({locale='it',onExit}){
 const {view,inventory,now,t,ships,active,name,status,distinct,replace,error,busy}=useMachines(locale);
 const [bay,setBay]=useState(0),[actions,setActions]=useState(false),[picker,setPicker]=useState(false),[failed,setFailed]=useState(false);
 const support=readSupportCollection(),slot=bay<=view.supportBays?bay:0;
 const c=slot?support.owned.find(u=>u.instanceId===support.equipped[slot-1]):active;
 const model=slot&&c?supportDefinition(c.supportId):null;
 const title=n=>n?t.support+' '+n:t.active;
 const heading=slot?model?model.name+' · '+t[c.rarita]:t.empty:name(c);
 const s=slot?null:status(c);
 function go(n){setBay(n);setActions(false);setPicker(false);setFailed(false);}
 function selectSupport(id){
  try{
   writeSupportCollection(equipApprovedSupportInstance(readSupportCollection(),readFleetInventory(),slot-1,id));
   changed();go(slot);
  }catch{setFailed(true);}
 }
 const choices=slot?support.owned.filter(u=>!support.equipped.includes(u.instanceId)):
  ships.cards.filter(u=>u.instanceId!==active.instanceId&&status(u).available&&(distinct(u)||ships.loadout.includes(u.instanceId)||u.shipId===active.shipId));
 function arrow(n){return <button className="jade-key bay-arrow" aria-label={title(n)} onClick={()=>go(n)}>{n===1||slot===2?'‹':'›'}</button>;}
 const kind=slot?'support':'mother',id=slot?model?.shipModelId:active.shipId;
 const art=slot?model?.visual?.replace(/^\/assets/,ASSET_ROOT):motherMachineBattleArt(id,c.rarita,'enemy',ASSET_ROOT);
 const room=React.useRef(null);
 useEffect(()=>{room.current?.focus({preventScroll:true});},[slot]);
 function back(e){
  if(e.key!=='Escape')return;
  e.preventDefault();e.stopPropagation();
  if(picker)setPicker(false);
  else if(actions)setActions(false);
  else if(slot)go(0);
  else onExit();
 }
 return <section ref={room} tabIndex={-1} className="machine-bay" aria-label={title(slot)} onKeyDown={back} data-bay={slot}>
  <div className="bay-stage">
   <img className="workshop-room" alt="" draggable="false" src={new URL('./officina.webp',import.meta.url).href}/>
   <div>{slot===2?arrow(0):!slot&&view.supportBays>=1?arrow(1):null}</div>
   <button key={slot} type="button" className="bay-machine" data-empty={!c} data-wide={!slot&&id==='N00'} aria-label={title(slot)+" · "+heading} aria-expanded={actions} onClick={()=>{setActions(!actions);setPicker(false);}}>
    {!c?<span>＋</span>:hasOfficialMachineModel(kind,id,c.rarita)?
     <Fleet3DModelSlot key={c.instanceId} kind={kind} id={id} rarity={c.rarita} side="enemy" detail art={art} name={heading}/>:
     art?<img src={art} alt=""/>:heading}
   </button>
   <div>{slot===1?arrow(0):!slot&&view.supportBays>=2?arrow(2):null}</div>
  </div>
  <div className="bay-caption" key={slot} aria-live="polite">
   <h2>{title(slot)}</h2>
   <h3>{heading}</h3>
  </div>
  <div className="bay-dock" key={"tools"+slot} data-open={actions}>
  {!slot&&<>
   {s.damaged&&<strong>{t.destroyed}</strong>}
   {s.job&&!actions&&<p role="timer">{t.working} · {duration(s.remainingMs)}</p>}
   {actions&&<RepairBalance view={view} now={now} t={t}/>}
  </>}
  {actions&&<div className="bay-actions">
   {!slot&&<RepairControl c={c} inventory={inventory} now={now} locale={locale}/>}
   <button className="jade-key" aria-expanded={picker} onClick={()=>setPicker(!picker)}>{t.replace}</button>
   {picker&&<div className="bay-choices">
    {choices.map(u=><button className="jade-key" key={u.instanceId} disabled={busy} onClick={async()=>{
     if(slot)selectSupport(u.instanceId);
     else if(await replace(u))go(0);
    }}>{slot?supportDefinition(u.supportId)?.name+' · '+t[u.rarita]:name(u)}</button>)}
    {slot&&c?<button className="jade-key" onClick={()=>selectSupport(null)}>{t.remove}</button>:!choices.length&&<p>{t.none}</p>}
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
export function ApprovedArenaPanel({playerLevel=1,modeActions={},locale='it'}){
 const t=arenaText(locale);
 const modeLabels={normal:t.normal,wagers:t.wagers,arenas:t.arenas,daily:t.daily,elite:t.elite};
 const {view}=useApprovedVillageInventory();
 return <section aria-label={t.name}><h2>{t.name}</h2><VillageUpgradeControl track="arena" playerLevel={playerLevel} locale={locale}/>
  {Object.entries(modeLabels).map(([mode,label])=><button type="button" key={mode} disabled={!view.arenaModes.includes(mode)||typeof modeActions[mode]!=='function'} onClick={()=>modeActions[mode]?.()}>{label}{!view.arenaModes.includes(mode)?' · '+t.locked:typeof modeActions[mode]!=='function'?' · '+t.offline:''}</button>)}
  {view.arenaModes.includes('wagers')&&<section aria-label={t.rules+' · '+t.wagers}><h3>{t.wagers}</h3><p>{t.betRules}</p><p>{t.betNote}</p></section>}
  {view.arenaModes.includes('arenas')&&<section aria-label={t.rules+' · '+t.arenas}><h3>{t.leagues}</h3><p>{t.leagueRules}</p>{[t.attack,t.defense].map(direction=><div key={direction}><h4>{direction}</h4><ul>{APPROVED_ARENA_WEEKLY_THRESHOLDS.map(p=><li key={p}>{p}% {t.wins}</li>)}</ul></div>)}<p>{t.leagueNote.replace('{n}',APPROVED_ARENA_MIN_WEEKLY_MATCHES)}</p></section>}
  {view.arenaModes.includes('daily')&&<section aria-label={t.rules+' · '+t.daily}><h3>{t.daily}</h3><p>{t.dailyRules.replace('{n}',APPROVED_DAILY_CHALLENGE_ATTEMPTS)}</p><p>{t.dailyNote.replace('{n}',APPROVED_DAILY_CHALLENGE_PRIZE_PLACES)}</p></section>}
  {view.arenaModes.includes('elite')&&<section aria-label={t.rules+' · '+t.elite}><h3>{t.standings}</h3><p>{t.eliteRules.replace('{n}',APPROVED_ELITE_MATCH_LIMIT)}</p><ul>{[3,2,1,0].map(n=><li key={n}>{t.victory} · {n} {t.intact}: {APPROVED_ELITE_WIN_TROPHIES[n]} {t.cups}</li>)}<li>{t.loss}: 0 {t.cups}</li></ul><p>{t.eliteNote}</p></section>}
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
