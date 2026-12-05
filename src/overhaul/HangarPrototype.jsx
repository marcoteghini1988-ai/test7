import React,{useCallback,useEffect,useMemo,useState} from 'react';
import {WorldStage} from './worldStage.jsx';
import {createHangarWorld,HANGAR_BOUNDS,hangarWalkable,hangarRoute} from './hangarGeometry.js';
import './HangarPrototype.css';

const demoFleet=[
 {kind:'support',model:'C01',rarity:'Comune',label:'Macchina di supporto'},
 {kind:'mother',model:'S01',rarity:'Comune',label:'Ember Vantage'},
 {kind:'support',model:'N00',rarity:'Comune',label:'Macchina di supporto'}
];
const dockPositions=[
 {id:'support-1',kind:'support',x:-4.65,z:-4.45,walkX:-4.65,walkZ:-1.95,labelY:2.6,accent:'#b1dac9',baseLabel:'Supporto I'},
 {id:'mother',kind:'mother',x:0,z:-4.80,walkX:0,walkZ:-2.05,labelY:3.15,accent:'#ffd195',baseLabel:'Macchina Madre'},
 {id:'support-2',kind:'support',x:4.65,z:-4.45,walkX:4.65,walkZ:-1.95,labelY:2.6,accent:'#b1dac9',baseLabel:'Supporto II'}
];
const serviceStations=[
 {id:'deck',label:'Banco tattico',x:-6.8,z:3.1,walkX:-5.14,walkZ:3.1,labelY:1.7,accent:'#b9de9d'},
 {id:'repair',label:'Officina',x:6.8,z:3.1,walkX:5.14,walkZ:3.1,labelY:1.7,accent:'#ffc46e'},
 {id:'exit',label:'Uscita',x:0,z:8.3,walkX:0,walkZ:7.95,labelY:.55,accent:'#e0c5a0'}
];
function makeBays(fleet){
 const mother=fleet.find(f=>f.kind==='mother'),supports=fleet.filter(f=>f.kind==='support'),assigned=[null,null];
 for(const f of supports)if(f.slot===0||f.slot===1)assigned[f.slot]=f;
 for(const f of supports)if(f.slot!==0&&f.slot!==1){const slot=assigned.indexOf(null);if(slot!==-1)assigned[slot]=f;}
 return dockPositions.map((d,i)=>{const f=i===1?mother:assigned[i===0?0:1];return {...d,...(f||{}),id:d.id,kind:d.kind,model:f?.model||null,slot:i,label:f?.label||d.baseLabel+(f?.model?'':' · baia libera')};});
}
export function HangarScene({avatar='male',fleet,onBack,onInteract,repair,reviewMode=false,prototype=false,paused=false}){
 const [wide,setWide]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(min-aspect-ratio: 4/5)').matches);
 useEffect(()=>{const q=window.matchMedia('(min-aspect-ratio: 4/5)'),f=e=>setWide(e.matches);q.addEventListener('change',f);return()=>q.removeEventListener('change',f);},[]);
 const [near,setNear]=useState(null),[request,setRequest]=useState(null),[selected,setSelected]=useState(null),[overview,setOverview]=useState(false),[notice,setNotice]=useState('');
 // Serialized data ensures unrelated parent renders don't tear down the WebGL stage.
 const signature=JSON.stringify(fleet??(reviewMode?demoFleet:[]));
 const bays=useMemo(()=>makeBays(JSON.parse(signature)),[signature]);
 const stations=useMemo(()=>[...bays,...serviceStations.map(s=>s.id==='repair'&&repair?{...s,label:'Officina · lavoro in corso'}:s)],[bays,!!repair]);
 const create=useCallback(T=>createHangarWorld(T,bays,{repair:!!repair}),[bays,!!repair]);
 const d=stations.find(s=>s.id===near);
 const go=id=>{setSelected(id);setRequest({id,nonce:Date.now()});setNotice('');};
 const interact=()=>{if(!d)return;if(d.id==='exit')return onBack?.();if(onInteract)return onInteract(d);setNotice(d.kind?(d.model?'Macchina in baia: '+d.label:'Baia libera: nessuna macchina equipaggiata.'):d.id==='deck'?'Banco tattico raggiunto.':'Officina raggiunta.');};
 return <section className={"hangar-prototype world3d"+(!prototype?" hangar-integrated":"")} data-review={reviewMode?'true':'false'}>
  <div className="hangar-scene"><WorldStage worldKey="hangar-workshop" createWorld={create} avatar={avatar} start={{x:0,z:4.6}} bounds={HANGAR_BOUNDS} destinations={stations} selectedId={selected} travelRequest={request} onDestination={go} onNearby={setNear} walkable={hangarWalkable} routeFor={hangarRoute} overview={overview} paused={paused} shadowQuality="auto" overviewCenter={{x:0,z:0}} cameraScale={wide?1.15:1.68} sky="#494337" light="#ffdfad"/></div>
  <header className="hangar-overlay"><div><small>VILLAGGIO · BASE</small><h1>Hangar</h1></div><div className="hangar-top-controls">{onBack&&<button onClick={onBack} aria-label="Torna al villaggio">← Villaggio</button>}<button onClick={()=>setOverview(v=>!v)}>{overview?'Segui pilota':'Panoramica'}</button></div></header>
  <div className="hangar-instruction">Esplora l’officina · Avvicinati per interagire</div>
  {d&&<button className="hangar-interact" onClick={interact}>{d.id==='exit'?'Esci':d.kind?'Ispeziona':'Interagisci'} · {d.label}</button>}
  {notice&&<div className="hangar-notice" role="status">{notice}<button onClick={()=>setNotice('')} aria-label="Chiudi avviso">×</button></div>}
  {(prototype||reviewMode)&&<div className="hangar-footer">{prototype?'ANTEPRIMA 3D · Nessun salvataggio':'ANTEPRIMA · Progressione invariata'}</div>}
 </section>;
}
export default HangarScene;
