import React,{useCallback,useMemo,useState} from 'react';
import {WorldStage} from './worldStage.jsx';
import {createVillageWorld} from './worldGeometry.js';
import {WORLD_BUILDINGS,VILLAGE_PORTALS,regionAccess} from './worldCatalog.js';
import {VILLAGE_BOUNDS,villageWalkable,villageRoute} from './worldNavigation.js';
import './Village3D.css';

export default function Village3D({
 avatar='male',onAvatarChange,maxUnlockedPlanet=1,unlockedPlanetIds=null,reviewMode=false,onNavigate,onEnterRegion,nickname='Pilota',onBack
}){
 const [selected,setSelected]=useState(null),[nearby,setNearby]=useState(null),[request,setRequest]=useState(null),[overview,setOverview]=useState(false),[available,setAvailable]=useState(true),[localAvatar,setLocalAvatar]=useState(avatar);
 const effectiveAvatar=reviewMode||!onAvatarChange?localAvatar:avatar;
 const portals=useMemo(()=>VILLAGE_PORTALS.map(p=>({...p,access:regionAccess(p.id,maxUnlockedPlanet,unlockedPlanetIds)})),[maxUnlockedPlanet,unlockedPlanetIds]);
 const portalKey=portals.map(p=>reviewMode||p.access.unlocked?'1':'0').join('');
 const createWorld=useCallback(T=>createVillageWorld(T,{isPortalUnlocked:id=>reviewMode||Boolean(portals.find(p=>p.id===id)?.access.unlocked)}),[portalKey]); // visuals rebuild only when the actual access pattern changes
 const destinations=useMemo(()=>[
  ...WORLD_BUILDINGS.map(b=>({...b,label:b.title,walkX:b.x,walkZ:b.z+(b.walkOffset??3.8),labelY:b.labelY??(b.id==='challenges'?4.85:4.3),kind:'building'})),
  ...portals.map(p=>({...p,id:'portal-'+p.id,planetId:p.id,label:p.name,walkX:p.x,walkZ:p.z+1.65,labelY:3.6,kind:'portal',locked:!reviewMode&&!p.access.unlocked}))
 ],[portals,reviewMode]);
 const active=destinations.find(d=>d.id===selected)??null;
 const choose=id=>{setSelected(id);setRequest({id,nonce:Date.now()});setOverview(false);};
 const reached=!available||nearby===active?.id;
 function enter(){
  if(!active||!reached||active.locked)return;
  if(active.kind==='building')onNavigate?.(active.id);
  else if(reviewMode||active.access.unlocked)onEnterRegion?.(active.planetId);
 }
 function changeAvatar(value){setLocalAvatar(value);if(!reviewMode)onAvatarChange?.(value);}
 return <section className="world3d world3d-village" aria-label="Villaggio tridimensionale">
  <header className="world3d-header"><div><small>{reviewMode?'ANTEPRIMA · nessun salvataggio':'BASE • '+nickname}</small><h1>Villaggio dei Portali</h1></div><div className="world3d-header-actions">{onBack&&<button onClick={onBack}>Indietro</button>}<button className={overview?'selected':''} onClick={()=>setOverview(v=>!v)}>{overview?'Segui avatar':'Mappa 3D'}</button></div></header>
  <div className="world3d-frame">
   <WorldStage worldKey="village" createWorld={createWorld} avatar={effectiveAvatar} destinations={destinations} start={{x:2.6,z:8.3}} bounds={VILLAGE_BOUNDS} selectedId={selected} travelRequest={request} onDestination={choose} onNearby={setNearby} onAvailability={setAvailable} walkable={villageWalkable} routeFor={villageRoute} overview={overview} sky="#466c7e" light="#d9f5e0"/>
   <div className="world3d-tip">Joystick o tocco · Frecce / WASD</div>
   <div className="world3d-avatar-switch" role="group" aria-label="Scegli avatar">
    <button className={effectiveAvatar==='male'?'selected':''} onClick={()=>changeAvatar('male')} aria-pressed={effectiveAvatar==='male'}>Pilota</button>
    <button className={effectiveAvatar==='female'?'selected':''} onClick={()=>changeAvatar('female')} aria-pressed={effectiveAvatar==='female'}>Pilotessa</button>
   </div>
  </div>
  <div className="world3d-selection" aria-live="polite">
   <div>{active?<><small>{active.kind==='portal'?'REGIONE '+active.order:'DESTINAZIONE'}</small><strong>{active.label}</strong><span>{active.locked?active.access.reason:active.kind==='portal'?active.title:active.description}</span></>:<><small>ESPLORAZIONE</small><strong>Scegli una destinazione</strong><span>Raggiungi gli edifici o un portale della campagna.</span></>}</div>
   {active&&<button className="world3d-action" disabled={!reached||active.locked} onClick={enter}>{active.locked?'Bloccato':reached?'Entra':'In cammino…'}</button>}
  </div>
  <div className="world3d-destination-strip" role="group" aria-label="Edifici">
   {destinations.filter(d=>d.kind==='building').map(d=><button key={d.id} style={{'--marker':d.accent}} className={selected===d.id?'selected':''} onClick={()=>choose(d.id)}>{d.label}</button>)}
  </div>
  <div className="world3d-strip-title"><span>Portali di campagna</span><small>{reviewMode?'12/12 in anteprima':portals.filter(p=>p.access.unlocked).length+'/12'}</small></div>
  <div className="world3d-destination-strip portals" role="group" aria-label="Dodici regioni">
   {destinations.filter(d=>d.kind==='portal').map(d=><button key={d.id} style={{'--marker':d.accent}} className={(selected===d.id?'selected ':'')+(d.locked?'locked':'')} onClick={()=>choose(d.id)} aria-label={d.label+(d.locked?' (bloccato)':'')}><span>{String(d.order).padStart(2,'0')}</span>{d.locked?'▣ ':''}{d.label}</button>)}
  </div>
 </section>;
}
export {Village3D};
