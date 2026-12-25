import React,{useEffect,useState} from 'react';
import {ownedHangarMachines} from './hangarOwnedCatalog.js';
import {readShipCollection} from '../shipCollection.js';
import {readSupportCollection} from '../fleetNext/supportCollection.js';
import {readFleetInventory} from '../fleetNext/collection.js';
import {approvedVillageView,APPROVED_REPAIR_UNIT_CAP} from './villageProgression.js';
import {machineRepairStatus,repairMinutes,repairJobs,prismCost,performRepair,simulateDamage} from './Kit40Repair.js';
import {kit40Name,kit40MachineArt} from './Kit40Machines.jsx';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {escortArtwork} from '../fleetBattleModels.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import './HangarOwnedCatalog.css';
const duration=ms=>{const s=Math.ceil(Math.max(0,ms)/1000);return s>=60?Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s':s+' s'};
export function OwnedHangarCatalog({locale='it',onClose}){
 const [group,setGroup]=useState('guardian'),[selected,setSelected]=useState(null),[notice,setNotice]=useState(''),[confirmation,setConfirmation]=useState(null),[now,setNow]=useState(Date.now);
 const [inventory,setInventory]=useState(readFleetInventory);
 useEffect(()=>{const refresh=()=>{setInventory(readFleetInventory());setNow(Date.now())};window.addEventListener('eclissi-shop-changed',refresh);window.addEventListener('storage',refresh);const timer=setInterval(()=>setNow(Date.now()),500);return()=>{window.removeEventListener('eclissi-shop-changed',refresh);window.removeEventListener('storage',refresh);clearInterval(timer)}},[]);
 const all=ownedHangarMachines(readShipCollection(),readSupportCollection(),inventory),r=approvedVillageView(inventory,now).village.repairs,units=r.units+(r.bonus||0);
 const english=locale==='en',labels=english?['My machines','Guardian mothers','Fixed mothers','Supports','Operational','In loadout','Close','Owned copies','Repair','Repairing','Damaged','Free','Use repair unit','Prisms','Confirm','Cancel','Test damage']:['Le mie macchine','Madri principali','Madri senza evoluzione','Supporti','Operativa','In dotazione','Chiudi','Copie possedute','Ripara','In riparazione','Guasta','Gratis','Usa riparazione','Prismi','Conferma','Annulla','Prova guasto'];
 const groups=['guardian','preboss','support','preboss-card'],cardOnlyLabel=english?'Pre-boss cards owned':'Carte pre-boss possedute',cardOnlyStatus=english?'Card owned – machine cannot be deployed':'Carta posseduta – macchina non schierabile',rows=all.filter(u=>u.family===group),key=x=>x.kind+':'+x.unit.instanceId;
 const perform=(kind,c,method)=>{const response=performRepair(kind,c,method);setInventory(readFleetInventory());setConfirmation(null);setNotice(response.ok?method==='free'?labels[9]:labels[4]:response.reason);};
 return <section className="owned-hangar" aria-label={labels[0]} data-owned-count={all.length}>
  <header><div><h2>{labels[0]}</h2><p>{all.filter(x=>!x.cardOnly).length} {labels[7].toLowerCase()} · {all.filter(x=>x.cardOnly).length} {english?'cards':'carte'}</p></div><button className="jade-key" onClick={onClose}>{labels[6]}</button></header>
  <div className="bay-balance">{english?'Repairs':'Riparazioni'} · {units}{r.bonus?(' ('+r.units+' + '+r.bonus+')'):'/4'}{r.nextRechargeAt&&<small>{english?'Next unit':'Prossima unità'} · {duration(r.nextRechargeAt-now)}</small>}</div>
  <p className="owned-hangar-trial">COLLAUDO · {english?'Provisional times and methods':'Tempi e metodi provvisori'}</p>
  <nav>{groups.map((g,i)=><button type="button" className="jade-key" aria-pressed={group===g} key={g} onClick={()=>{setGroup(g);setSelected(null);setConfirmation(null);setNotice('')}}>{g==='preboss-card'?cardOnlyLabel:labels[i+1]} <b>{all.filter(x=>x.family===g).length}</b></button>)}</nav>
  <div className="owned-hangar-list">{rows.map(x=>{
   const c=x.unit,kind=x.kind,st=x.cardOnly?{available:false,damaged:false,job:null,remainingMs:0}:machineRepairStatus(kind,c,inventory,now),open=selected===key(x),model=kind==='support'?supportDefinition(c.supportId):null;
   const art=kind==='support'?escortArtwork({shipModelId:model?.shipModelId,supportRarity:c.rarita},'enemy',ASSET_ROOT)||kit40MachineArt(kind,c):motherMachineBattleArt(c.shipId,c.rarita,'enemy',ASSET_ROOT)||kit40MachineArt(kind,c);
   const copies=rows.filter(q=>q.kind===kind&&q.unit.shipId===c.shipId&&q.unit.supportId===c.supportId&&q.unit.rarita===c.rarita),n=copies.findIndex(q=>key(q)===key(x))+1;
   const remaining=x.cardOnly?0:st.job?st.remainingMs:repairMinutes(kind,c)*60000,occupied=repairJobs(kind,inventory,now).length>=(kind==='mother'?1:2),quote=prismCost(remaining);
   return <article key={key(x)} data-machine-instance={c.instanceId} data-state={x.cardOnly?'card-only':st.job?'repairing':st.damaged?'damaged':'ready'}>
    <button className="owned-machine-row" aria-expanded={open} onClick={()=>{setSelected(open?null:key(x));setConfirmation(null);setNotice('')}}>
     {art&&<img src={art} alt="" loading="lazy"/>}<span><strong>{kit40Name(x.cardOnly?'mother':kind,c)} · {c.rarita}</strong><small>{x.cardOnly?x.quantity+' '+(english?'cards owned':'carte possedute'):labels[7]+' #'+n}{x.carried?' · '+labels[5]:''}</small><small className="owned-machine-status">{x.cardOnly?cardOnlyStatus:st.job?labels[9]:st.damaged?labels[10]:labels[4]}</small></span><i aria-hidden>›</i>
    </button>
    {open&&x.cardOnly&&<p role="status">{cardOnlyStatus}</p>}
    {open&&!x.cardOnly&&<div className="owned-hangar-actions">
     {st.job&&<p role="timer">{labels[9]} · {duration(st.remainingMs)}</p>}
     {(st.job||st.damaged)&&<>
      {confirmation?<><p>{confirmation==='unit'?labels[12]:' '+quote+' '+labels[13]}?</p><button className="jade-key" onClick={()=>perform(kind,c,confirmation)}>{labels[14]}</button><button className="jade-key" onClick={()=>setConfirmation(null)}>{labels[15]}</button></>:<>
       <button className="jade-key" disabled={st.job||occupied||!!c.evolution} onClick={()=>perform(kind,c,'free')}>{labels[8]} · {labels[11]} · {duration(remaining)}</button>
       <button className="jade-key" disabled={!units||!!c.evolution} onClick={()=>setConfirmation('unit')}>{labels[12]} · {units} · {english?'Now':'Subito'}</button>
       <button className="jade-key" disabled={!!c.evolution} onClick={()=>setConfirmation('prisms')}>{quote} {labels[13]} · {english?'Now':'Subito'}</button>
      </>}
     </>}
     {st.available&&!c.evolution&&<button className="jade-key" onClick={()=>{simulateDamage(kind,c);setInventory(readFleetInventory())}}>{labels[16]}</button>}
     {notice&&<p role="status">{notice}</p>}
    </div>}
   </article>;
  })}
  {!rows.length&&<p>{english?'None owned':'Nessuna macchina posseduta'}</p>}
  </div>
 </section>;
}
