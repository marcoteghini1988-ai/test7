import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ApprovedAssettoPanel,useApprovedVillageInventory} from './VillagePanels.jsx';
import {approvedMapArchive,approvedPlayerProgressView} from './villageProgression.js';
import {APPROVED_MAP_REQUIRED_FRAGMENTS,approvedCompletedMapDetails,approvedTerritoryDiary} from './campaignTreasures.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {readShipCollection} from '../shipCollection.js';
import {readSupportCollection} from '../fleetNext/supportCollection.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import './HeliosNavigation.css';
export function MapArchive({inventory,onOpenCampaign,onOpenMap}){
 const [opened,setOpened]=useState(null),details=approvedCompletedMapDetails(inventory,opened),diary=approvedTerritoryDiary(inventory);
 const territoryName=element=>APPROVED_TERRITORY_LAYOUTS.find(r=>r.element===element)?.title||element;
 return <section aria-label="Archivio Mappe"><h2>Mappe</h2>
 {approvedMapArchive(inventory,APPROVED_MAP_REQUIRED_FRAGMENTS).map(m=><div key={m.id}><button type="button" onClick={()=>{setOpened(m.id);}}>{m.name}</button><small>{m.availableAtStart?' · Disponibile':m.required===null?' · Frammenti da configurare':m.complete?' · Completa':' · '+m.collected+'/'+m.required}</small></div>)}
 {opened==='campaign'&&onOpenCampaign&&<button onClick={onOpenCampaign}>Viaggia nella campagna</button>}
 {opened&&details&&onOpenMap&&<button onClick={()=>onOpenMap(opened)}>Viaggia in questo territorio</button>}
 {opened&&opened!=='campaign'&&(!details?<p role="status">La pergamena si rivela solo con tutti i frammenti effettivi.</p>:<section aria-label="Mappa completa"><h3>Mappa ricostruita</h3>{details.map((item,i)=><p key={item.locationId+':'+i}>{territoryName(item.element)} · {item.label} · {item.locationId}</p>)}</section>)}
 <section aria-label="Diario delle scoperte"><h3>Diario</h3>{diary.length?diary.map(s=><p key={s.id}>{s.clue}</p>):<p>Ancora nessun indizio scoperto.</p>}</section>
 </section>;
}
function ResourceGlyph({kind}){
 const artwork={
  credits:<><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" strokeWidth="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></>,
  materials:<><path d="m2 14 12-5 9 4-12 6z" fill="#b98d6f"/><path d="m2 14 9 5v4l-9-5z" fill="#986347"/><path d="m11 19 12-6v4l-12 6z" fill="#d1a382"/><path d="m3 8 12-5 8 4-12 6z" fill="#cfab8c"/><path d="m3 8 8 5v4l-8-5z" fill="#805844"/><path d="m11 13 12-6v4l-12 6z" fill="#b98264"/><path d="m7 7 8 4m-4-6 8 4" stroke="#f3d4aa"/></>,
  mineral:<><path d="m3 18 1-8 5 1 3-8 6 2 1 7 4-3 1 7-9 7z" fill="#477f83"/><path d="m12 3 2 9 4-7z" fill="#c0e7da"/><path d="m12 3-3 8 5 1z" fill="#77b7b3"/><path d="m14 12 1 10 4-10-1-7z" fill="#598e97"/><path d="m4 10 5 1 6 11z" fill="#a5d2c4"/><path d="m23 9-4 3-4 10 7-7z" fill="#9fc8c3"/></>,
  rare:<><path d="M13 2c3 4 5 6 9 8l-3 7-7 5-8-6 2-8z" fill="#675172"/><path d="m13 2 3 7 6 1-6 4-4 8-2-8-6 2 4-7z" fill="#c9a7d9"/><path d="m13 6 2 5 4 0-4 3-3 5-1-6-3-1 4-2z" fill="#f6dbf4"/><path d="M3 21c6 1 16-4 20-10" fill="none" stroke="#a9a3c5" strokeWidth="1.3"/></>
 };
 return <svg aria-hidden="true" viewBox="0 0 26 26" className="helios-glyph">{artwork[kind]}</svg>;
}

export function Wallet({inventory,specialCurrency}){return (    <dl className="helios-wallet" aria-label="Risorse">
     {[
      ['credits','Crediti','Crediti',inventory.credits],
      ['materials','Materiale','Materiale da costruzione',inventory.buildingMaterials],
      ['mineral','Minerale','Minerale',inventory.minerals],
      ['rare','Speciale','Valuta speciale',specialCurrency]
     ].map(([id,short,label,value])=><div key={id} title={label} className={'helios-reading '+id}>
      <ResourceGlyph kind={id}/><dt aria-label={label}>{short}</dt><dd>{value}</dd>
     </div>)}
    </dl>);}

function EquippedSummary({view}){
 const ships=readShipCollection(),units=readSupportCollection();
 const mothers=ships.loadout.map(id=>ships.cards.find(c=>c.instanceId===id)).filter(Boolean);
 const supports=units.equipped.map(id=>units.owned.find(c=>c.instanceId===id)).filter(Boolean);
 return <section><h3>Madri equipaggiate</h3>{mothers.map(c=><p key={c.instanceId}>{getShipDefinition(c.shipId)?.nome||c.shipId} · {c.rarita}</p>)}
 <h3>Supporti equipaggiati</h3>{supports.length?supports.map(u=><p key={u.instanceId}>{supportDefinition(u.supportId)?.name||u.supportId}</p>):<p>Nessun Supporto equipaggiato</p>}
 <p>Mazzo attivo · {view.village.activeDeckSlot+1}</p></section>;
}
const icons=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'world2475/scripts/overhaul/';
export default function HeliosNavigation({locale,current,playerLevel=1,onTravel,readOnly=false}){
 const {inventory,view,now}=useApprovedVillageInventory(),progress=approvedPlayerProgressView(inventory,playerLevel,0,now);
 const [opened,setOpened]=useState(null),dialog=useRef(null),trigger=useRef(null),token=useRef(null),afterClose=useRef(null);
 function open(key,event){
  if(opened)return;
  trigger.current=event.currentTarget;token.current=crypto.randomUUID();
  history.pushState({...history.state,heliosConsult:token.current},'');setOpened(key);
 }
 function finish(){
  setOpened(null);token.current=null;trigger.current?.focus({preventScroll:true});
  const action=afterClose.current;afterClose.current=null;action?.();
 }
 function close(){if(history.state?.heliosConsult===token.current)history.back();else finish();}
 useEffect(()=>{
  if(!opened)return;
  const el=dialog.current;el.showModal();
  const back=()=>{if(history.state?.heliosConsult!==token.current)finish()};
  window.addEventListener('popstate',back);
  return ()=>{window.removeEventListener('popstate',back);el.close()};
 },[opened]);
 return <nav className="helios-tools" aria-label="Strumenti di Helios">
  <Wallet inventory={inventory} specialCurrency={progress.specialCurrency}/>
  {['Mappe','Assetto'].map((label,i)=>current!==['maps','assetto'][i]&&<button key={label} type="button" aria-label={label} onClick={e=>open(label,e)}><img alt="" src={icons+(i?'assetto':'mappe')+'-helios.svg'}/></button>)}
  {opened&&createPortal(<dialog ref={dialog} aria-label={opened} className="helios-consult" onCancel={e=>{e.preventDefault();close()}}>
   <header><strong>{opened}</strong><button type="button" onClick={close} aria-label="Torna alla schermata precedente">‹ Indietro</button></header>
   <div className="helios-consult-content">{opened==='Mappe'?<MapArchive inventory={inventory} onOpenCampaign={!readOnly&&onTravel?()=>{afterClose.current=onTravel;close()}:undefined}/>:readOnly?<EquippedSummary view={view}/>:<ApprovedAssettoPanel locale={locale} playerLevel={progress.level}/>}</div>
  </dialog>,document.body)}
 </nav>;
}
