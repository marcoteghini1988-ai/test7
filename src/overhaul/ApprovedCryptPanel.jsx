import React,{useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './CryptRoom.css';
import {cryptInscriptions} from './cryptInscriptions.js';
import CryptStationViewport from './CryptStationViewport.jsx';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
import {hasMotherMachineCard} from '../motherMachineArt.js';
import {approvedCryptView} from './cryptProgression.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {readShipCollection} from '../shipCollection.js';
import {purchaseApprovedCryptRestoration,installApprovedCryptMother,openApprovedCryptPortal} from '../fleetNext/collection.js';
import {useApprovedVillageInventory,ApprovedAccelerationButton} from './VillagePanels.jsx';

function cryptDuration(ms){
 const minutes=Math.ceil(Math.max(0,ms)/60000),days=Math.floor(minutes/1440),hours=Math.floor(minutes/60)%24;
 return [days&&(days===1?'1 giorno':days+' giorni'),hours&&hours+' h',minutes%60&&minutes%60+' min'].filter(Boolean).join(' ')||'0 min';
}

// Official touch interaction for the ten stations. The authored circular
// room, original wall graphics, rotating machine pedestals and portal light
// cinematic are not substituted by this technical view.
export default function ApprovedCryptPanel({embedded=false,navigation,onOpenSecret,onExit}){
 const {inventory,now}=useApprovedVillageInventory(),collection=readShipCollection(),view=approvedCryptView(inventory,collection,now);
 const [selected,setSelected]=useState(0),[notice,setNotice]=useState('');
 const touch=useRef(null),station=view.stations[selected],layout=APPROVED_TERRITORY_LAYOUTS[selected];
 const [cardOpen,setCardOpen]=useState(false),[zoom,setZoom]=useState(false);
 const enteredWithPortalReady=useRef(view.secretTerritoryUnlocked);
 const rotate=direction=>{
  setCardOpen(false);setZoom(false);
  setSelected(n=>(n+direction+view.stations.length)%view.stations.length);
 };
 const settled=index=>{
  if(index!==selected)return;
  if(enteredWithPortalReady.current&&view.secretTerritoryUnlocked&&!view.portalRevealed)perform(c=>openApprovedCryptPortal(c));
 };
 const rarities=SHIP_RARITIES.filter(r=>hasMotherMachineCard(station.guardian.motherId,r)||station.guardian.nativeRarity===r);
 const changed=()=>window.dispatchEvent(new Event('eclissi-shop-changed'));
 function perform(action){try{
  const result=action(readShipCollection());
  if(result.ok){setNotice('Salvataggio completato');changed();}else setNotice(result.reason==='minerals'?'Minerale insufficiente':result.reason==='working'?'Restauro in corso':'Postazione non ancora disponibile');
 }catch{setNotice('Salvataggio non riuscito');}}
 const room=<section className="crypt-room" aria-label="Cripta delle dieci Madri">
  <button className="crypt-room-exit" onClick={onExit} aria-label="Torna al villaggio">‹ Villaggio</button>

  <div className="crypt-tools">{navigation}</div>
  <CryptStationViewport index={selected} portalVisible={view.secretTerritoryUnlocked && view.portalRevealed} stations={view.stations} collection={collection} zoom={zoom} onWall={()=>{setCardOpen(false);setZoom(true);}} onMother={()=>{setZoom(false);setCardOpen(true);}} onRotate={rotate} onSettled={settled}/>
  <aside className="crypt-room-controls"><strong>{station.order}/10 · {station.guardian.name}</strong>
  {zoom&&<section aria-label="Incisione ingrandita"><h3>Postazione {station.order} · {station.guardian.name}</h3><p>{cryptInscriptions[station.element][1]}</p><button onClick={()=>setZoom(false)}>Torna alla postazione</button></section>}
    {cardOpen&&station.motherPlaced&&<section aria-label="Scheda Madre"><h4>{station.guardian.name}</h4><p>Rarità del modello · {rarities.join(' · ')}</p><button onClick={()=>setCardOpen(false)}>Chiudi scheda</button></section>}
  <details key={station.element}><summary>Postazione e restauro</summary><div data-interaction="crypt-rotation" style={{touchAction:'pan-y'}} onPointerDown={e=>{touch.current=e.clientX;}} onPointerCancel={()=>{touch.current=null;}} onPointerUp={e=>{if(touch.current===null)return;const delta=e.clientX-touch.current;touch.current=null;if(Math.abs(delta)>25)rotate(delta<0?1:-1);}}>
   <button onClick={()=>rotate(-1)} aria-label="Postazione precedente">‹</button>
   <h3>Postazione {station.order} · {layout.title}</h3>
   <div role="status">{station.motherPlaced?<button type="button" aria-expanded={cardOpen} onClick={()=>setCardOpen(!cardOpen)}>{station.guardian.name}</button>:station.restored?'Postazione restaurata · vuota':'Postazione danneggiata'}</div>

   <p>Madri collocate · {view.completedCount}/10</p>
   <button onClick={()=>rotate(1)} aria-label="Postazione successiva">›</button>
   <p>{layout.scene} · {layout.action}</p>
  </div>
  {!station.bossDefeated?<p>Sconfiggi il Guardiano di questo territorio.</p>:station.job?<><p>Restauro in corso · {cryptDuration(station.remainingMs)}</p><ApprovedAccelerationButton kind="crypt" id={station.element}/></>:!station.restored?<><p>Richiede {station.plan.minerals} Minerale (costo provvisorio) · {cryptDuration(station.plan.minutes*60000)}</p><button disabled={inventory.minerals<station.plan.minerals||!station.owned||!station.territoryUnlocked} onClick={()=>perform(c=>purchaseApprovedCryptRestoration(c,station.element))}>RESTAURA</button></>:!station.motherPlaced?<button disabled={!station.owned||!station.territoryUnlocked} onClick={()=>perform(c=>installApprovedCryptMother(c,station.element))}>INSERISCI {station.guardian.name}</button>:<p>Postazione completata · territorio successivo sbloccato</p>}
  {view.secretTerritoryUnlocked&&<section aria-label="Portale segreto"><h3>La luce della Cripta</h3>{!view.portalRevealed?<p>{enteredWithPortalReady.current?'Ruota verso una postazione per rivelare il portale.':'Torna al villaggio per seguire la luce.'}</p>:<><p>Portale sbloccato</p><button disabled={typeof onOpenSecret!=='function'} onClick={()=>onOpenSecret?.()}>ENTRA NEL TERRITORIO SEGRETO</button></>}</section>}
  {notice&&<p role="status">{notice}</p>}
 </details></aside></section>;
 return embedded?room:createPortal(room,document.body);
}
