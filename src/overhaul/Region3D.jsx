import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {WorldStage} from './worldStage.jsx';
import {WorldStars} from './worldStars.jsx';
import {createRegionWorld} from './worldGeometry.js';
import {upgradeRegionVisuals} from './regionVisualUpgrade.js';
import {worldWaypoints,worldRegion,worldSector,sectorAccess} from './worldCatalog.js';
import {REGION_BOUNDS,regionNavigation} from './worldNavigation.js';
import './Village3D.css';
import {createFleet3DModel} from '../fleet3dRegistry.js';
import {officialBossMotherShip} from '../officialBossMotherShips.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
function officialBossModel(THREE,planetId){
 const id=officialBossMotherShip(planetId),rarity=getShipDefinition(id)?.rarita;
 if(!id||!rarity)return null;
 const model=createFleet3DModel(THREE,'mother',id,rarity);
 return model?{...model,id}:null;
}
const CHEST_LEVELS=new Set([3,6,9]);
const playedStarCelebrations=new Set();
function RegionScene({planet,avatar='male',unlockedLevel=1,reviewMode=false,stars={},starCelebration=null,starObjectives=null,claimedChests={},isChestClaimed,onBattle,onOpenChest,onBack,paused=false}){
 const [selected,setSelected]=useState(null),[nearby,setNearby]=useState(null),[request,setRequest]=useState(null),[overview,setOverview]=useState(false),[available,setAvailable]=useState(true);
 const [celebrating,setCelebrating]=useState(null),chestAnimation=useRef(null),celebrationKey=useRef(null);
 useEffect(()=>{
  if(reviewMode||!starCelebration||Number(starCelebration.planetId)!==planet.id||!Array.isArray(starCelebration.newStars)||!starCelebration.newStars.some(Boolean)||starCelebration.nonce==null)return;
  const key=planet.id+':'+starCelebration.sectorLevel+':'+String(starCelebration.nonce);
  if(playedStarCelebrations.has(key)&&celebrationKey.current!==key)return;
  if(celebrationKey.current!==key){
   celebrationKey.current=key;playedStarCelebrations.add(key);if(playedStarCelebrations.size>64)playedStarCelebrations.delete(playedStarCelebrations.values().next().value);
   setCelebrating({...starCelebration,key});setSelected(Number(starCelebration.sectorLevel));setOverview(true);
  }
  const timer=setTimeout(()=>setCelebrating(null),2600);return ()=>clearTimeout(timer);
 },[planet.id,starCelebration?.nonce,reviewMode]);
 const navigation=useMemo(()=>regionNavigation(planet.id),[planet.id]);
 const access=useMemo(()=>worldWaypoints(planet.id).map(w=>({...w,...sectorAccess(w.sectorLevel,unlockedLevel,stars,planet.id)})),[unlockedLevel,stars,planet.id]);
 const chestClaimed=level=>{
  const sector=worldSector(planet.id,level);
  return Boolean(isChestClaimed?.(sector)??claimedChests?.['P'+planet.id+'_L'+level]??claimedChests?.[sector.globalSector]);
 };
 const progressionKey=access.map(a=>[a.unlocked,a.completed,chestClaimed(a.sectorLevel)].map(Number).join('')).join('/');
 const createWorld=useCallback(T=>{
  const pending=chestAnimation.current;
  const world=createRegionWorld(T,planet.id,{
   isUnlocked:l=>reviewMode||access[l-1]?.unlocked,isCompleted:l=>access[l-1]?.completed,isChestOpened:chestClaimed,
   animateChestOpened:l=>!reviewMode&&l===pending&&chestClaimed(l),bossFactory:id=>officialBossModel(T,id)
  });
  return upgradeRegionVisuals(T,world,planet.id);
 },[planet.id,progressionKey,reviewMode]);
 useEffect(()=>{
  const pending=chestAnimation.current;if(!pending||!chestClaimed(pending))return;
  const timer=setTimeout(()=>{if(chestAnimation.current===pending)chestAnimation.current=null;},1600);
  return ()=>clearTimeout(timer);
 },[progressionKey]);
 const destinations=access.map(a=>({...a,id:a.sectorLevel,label:a.boss?'Boss':'Settore '+a.sectorLevel,accent:a.completed?'#80dea5':planet.accent,walkX:a.x,walkZ:a.z+1.0,labelY:a.boss?3.4:1.9,locked:!reviewMode&&!a.unlocked,celebration:!reviewMode&&celebrating&&Number(celebrating.sectorLevel)===a.sectorLevel?celebrating:null}));
 const active=destinations.find(d=>d.id===nearby)??null;
 const reached=!!active;
 const choose=id=>{setSelected(id);setRequest({id,nonce:Date.now()});setOverview(false);};
 const sector=active?worldSector(planet.id,active.id):null;
 const total=access.reduce((sum,a)=>sum+a.earned,0);
 const labels=sector?(typeof starObjectives==='function'?starObjectives(sector):starObjectives?.[active.key]??starObjectives?.[active.id]):null;
 function battle(){if(!reviewMode&&active?.unlocked&&reached&&sector)onBattle?.(sector);}
 function openChest(){if(!reviewMode&&active?.unlocked&&active.completed&&reached&&CHEST_LEVELS.has(active.id)&&!chestClaimed(active.id)&&sector){chestAnimation.current=active.id;onOpenChest?.(sector);}}
 return <section className="world3d world3d-region world3d-immersive" aria-label={'Regione '+planet.name} style={{'--region':planet.accent}}>
  <header className="world3d-header"><div><small>{reviewMode?'ANTEPRIMA · ':''}REGIONE {String(planet.order).padStart(2,'0')} · {planet.name.toUpperCase()}</small><h1>{planet.title}</h1></div><div className="world3d-header-actions"><button onClick={onBack}>Villaggio</button><button className={overview?'selected':''} onClick={()=>setOverview(v=>!v)}>{overview?'Segui avatar':'Mappa 3D'}</button></div></header>
  <p className="world3d-story">{planet.story}</p>
  <div className="world3d-star-summary"><span>Obiettivi stellari della regione</span><strong>★ {total}/30</strong></div>
  <div className="world3d-frame">
   <WorldStage worldKey={'region-'+planet.id} createWorld={createWorld} avatar={avatar} destinations={destinations} start={{x:0,z:12.8}} bounds={REGION_BOUNDS} selectedId={selected} travelRequest={request} onDestination={choose} onNearby={setNearby} onAvailability={setAvailable} walkable={navigation.walkable} routeFor={navigation.routeFor} overview={overview} paused={paused} sky={planet.sky} light={planet.light}/>
   <div className="world3d-tip">Joystick o tocco · Segui il percorso</div>
  </div>
  {active&&!overview&&<div className="world3d-selection" aria-live="polite">
   <div>{active?<><small>{active.boss?'BOSS · SETTORE '+sector.globalSector:'SETTORE '+sector.globalSector}</small><strong>{active.boss?planet.boss:active.label}</strong><span>{reviewMode?(active.completed?'Completato nella campagna · '+active.earned+'/3 stelle':active.unlocked?'Disponibile nella campagna':'Ancora bloccato nella campagna')+' · sola anteprima':active.locked?'Completa il settore precedente per proseguire.':active.completed?'Completato · '+active.earned+'/3 stelle':active.boss?'Incontro finale della regione.':'Incontro con il difensore del settore.'}</span>
    <WorldStars states={active.starStates} celebration={active.celebration}/>
    {Array.isArray(labels)&&<ul className="world3d-objective-list">{labels.slice(0,3).map((label,i)=><li key={i} className={active.starStates[i]?'achieved':''}><span aria-hidden="true">{active.starStates[i]?'★':'☆'}</span>{typeof label==='string'?label:label?.label??label?.title??''}</li>)}</ul>}</>:<><small>PERCORSO</small><strong>{access.filter(a=>a.completed).length}/10 settori completati</strong><span>{reviewMode?'Esplora ogni settore senza battaglie, premi o salvataggi.':'Seleziona un incontro per raggiungerlo.'}</span></>}</div>
   {active&&reviewMode&&<div className="world3d-action-set"><button className="world3d-action" disabled>{reached?'Anteprima':'In cammino…'}</button></div>}
   {active&&!reviewMode&&<div className="world3d-action-set">
    <button className="world3d-action" disabled={!active.unlocked||!reached} onClick={battle}>{active.locked?'Bloccato':reached?(active.completed?'Rigioca':'Combatti'):'In cammino…'}</button>
    {CHEST_LEVELS.has(active.id)&&<button className="world3d-chest" disabled={!active.unlocked||!active.completed||!reached||chestClaimed(active.id)} onClick={openChest}>{chestClaimed(active.id)?'Forziere aperto':!active.completed?'Forziere da sbloccare':'Apri forziere'}</button>}
   </div>}
  </div>}
  {(overview||!available)&&<aside className="world3d-map-overlay"><div className="world3d-destination-strip sectors" role="group" aria-label="Settori della regione">
   {destinations.map(d=><button key={d.id} style={{'--marker':d.accent}} className={(selected===d.id?'selected ':'')+(d.locked?'locked':'')} onClick={()=>choose(d.id)} aria-label={d.label+(d.locked?' (bloccato)':'')}><WorldStars states={d.starStates} celebration={d.celebration} compact/><span className="world3d-sector-label">{d.locked?'▣ ':CHEST_LEVELS.has(d.id)?'✦ ':''}{d.boss?'Boss':d.id}</span></button>)}
  </div></aside>}
 </section>;
}
export default function Region3D({planetId,...props}){
 const planet=worldRegion(planetId);if(!planet)return <section className="world3d"><p>Regione non disponibile.</p><button onClick={props.onBack}>Torna al villaggio</button></section>;
 return <RegionScene key={planet.id} planet={planet} {...props}/>;
}
export {Region3D};
