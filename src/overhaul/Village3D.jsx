import React,{useCallback,useMemo,useState,useRef} from 'react';
import {WorldStage} from './worldStage.jsx';
import {createVillageWorld} from './worldGeometry.js';
import {WORLD_BUILDINGS,VILLAGE_PORTALS,regionAccess} from './worldCatalog.js';
import {VILLAGE_BOUNDS,villageWalkable,villageRoute} from './worldNavigation.js';
import './Village3D.css';
export default function Village3D({avatar='male',onAvatarChange,maxUnlockedPlanet=1,unlockedPlanetIds=null,reviewMode=false,onNavigate,onEnterRegion,nickname='Pilota',onBack,start={x:2.6,z:8.3},paused=false}){
 const [selected,setSelected]=useState(null),[nearby,setNearby]=useState(null),[request,setRequest]=useState(null),[overview,setOverview]=useState(false),[available,setAvailable]=useState(true),[localAvatar,setLocalAvatar]=useState(avatar);
 const transition=useRef(false);
 const effectiveAvatar=!onAvatarChange?localAvatar:avatar;
 const portals=useMemo(()=>VILLAGE_PORTALS.map(p=>({...p,access:regionAccess(p.id,maxUnlockedPlanet,unlockedPlanetIds)})),[maxUnlockedPlanet,unlockedPlanetIds]);
 const portalKey=portals.map(p=>reviewMode||p.access.unlocked?'1':'0').join('');
 const createWorld=useCallback(T=>createVillageWorld(T,{isPortalUnlocked:id=>reviewMode||Boolean(portals.find(p=>p.id===id)?.access.unlocked)}),[portalKey]);
 const destinations=useMemo(()=>[
  ...WORLD_BUILDINGS.map(b=>({...b,label:b.title,walkX:b.x,walkZ:b.z+(b.walkOffset??3.8),radius:.82,labelY:b.labelY??4.3,kind:'building'})),
  ...portals.map(p=>({...p,id:'portal-'+p.id,planetId:p.id,label:p.name,walkX:p.x,walkZ:p.z+(p.walkOffset??1.65),radius:.85,labelY:3.6,kind:'portal',locked:!reviewMode&&!p.access.unlocked}))
 ],[portals,reviewMode]);
 const active=destinations.find(d=>d.id===nearby)||null;
 const choose=id=>{setSelected(id);setRequest({id,nonce:Date.now()});setOverview(false);};
 const enter=d=>{if(!d||d.locked||transition.current||paused)return;transition.current=true;if(d.kind==='building')onNavigate?.(d.id,{x:d.walkX,z:d.walkZ+1.6});else if(reviewMode||d.access.unlocked)onEnterRegion?.(d.planetId,{x:d.walkX,z:d.walkZ+1.6});};
 const onNear=id=>{setNearby(id);const d=destinations.find(x=>x.id===id);if(d&&!d.locked&&!paused&&!overview&&(!request||selected===id))enter(d);};
 function changeAvatar(value){setLocalAvatar(value);onAvatarChange?.(value);}
 return <section className="world3d world3d-village world3d-immersive" aria-label="Villaggio tridimensionale">
  <div className="world3d-frame"><WorldStage worldKey="village" createWorld={createWorld} avatar={effectiveAvatar} destinations={destinations} start={start} bounds={VILLAGE_BOUNDS} selectedId={selected} travelRequest={request} onDestination={choose} onNearby={onNear} onManualMove={()=>{setSelected(null);setRequest(null);}} onAvailability={setAvailable} walkable={villageWalkable} routeFor={villageRoute} overview={overview} overviewCenter={{x:0,z:-5}} sky="#a2c6d4" light="#fff0d6" paused={paused}/></div>
  <header className="world3d-header"><div><small>{reviewMode?'ESPLORAZIONE LIBERA':'BASE · '+nickname}</small><h1>Borgo delle Macchine</h1></div><div className="world3d-header-actions">{onBack&&<button onClick={onBack}>Indietro</button>}<button className={overview?'selected':''} onClick={()=>setOverview(v=>!v)}>{overview?'Chiudi mappa':'Mappa'}</button></div></header>
  <div className="world3d-tip">Avvicinati alle porte e ai sentieri per entrare</div>
  <div className="world3d-avatar-switch" role="group" aria-label="Scegli avatar"><button className={effectiveAvatar==='male'?'selected':''} onClick={()=>changeAvatar('male')} aria-pressed={effectiveAvatar==='male'}>Pilota</button><button className={effectiveAvatar==='female'?'selected':''} onClick={()=>changeAvatar('female')} aria-pressed={effectiveAvatar==='female'}>Pilotessa</button></div>
  {active?.locked&&<div className="world3d-proximity"><strong>{active.label}</strong><small>{active.access.reason}</small></div>}
  {(overview||!available)&&<aside className="world3d-map-overlay"><div className="world3d-strip-title"><span>Edifici</span><small>Seleziona per raggiungere la porta</small></div><div className="world3d-destination-strip" aria-label="Edifici">{destinations.filter(d=>d.kind==='building').map(d=><button key={d.id} style={{'--marker':d.accent}} onClick={()=>available?choose(d.id):enter(d)}>{d.label}</button>)}</div><div className="world3d-strip-title"><span>Territori</span><small>{reviewMode?'12/12 in anteprima':portals.filter(p=>p.access.unlocked).length+'/12'}</small></div><div className="world3d-destination-strip portals" aria-label="Dodici regioni">{destinations.filter(d=>d.kind==='portal').map(d=><button key={d.id} disabled={d.locked} style={{'--marker':d.accent}} onClick={()=>available?choose(d.id):enter(d)}><span>{String(d.order).padStart(2,'0')}</span>{d.label}</button>)}</div></aside>}
 </section>;
}
export {Village3D};
