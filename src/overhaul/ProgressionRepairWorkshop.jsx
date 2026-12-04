import React,{useId,useState} from 'react';
import ProgressionWorkshopScene from './ProgressionWorkshopScene.jsx';
import './ProgressionRepairWorkshop.css';
const mmss=ms=>{const s=Math.ceil(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function Technician({side='left',active}){
 const uid=useId().replace(/[^a-zA-Z0-9]/g,''),g=id=>uid+id;
 return <svg className={'prw-technician prw-'+side+(active?' working':'')} viewBox="0 0 110 178" aria-hidden="true">
 <defs>
  <linearGradient id={g('armor')} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c2d8e0"/><stop offset=".34" stopColor="#598599"/><stop offset=".65" stopColor="#263f52"/><stop offset="1" stopColor="#172b39"/></linearGradient>
  <linearGradient id={g('suit')} x1="0" x2="1"><stop stopColor="#151f2d"/><stop offset=".48" stopColor="#344957"/><stop offset="1" stopColor="#0d1826"/></linearGradient>
  <linearGradient id={g('visor')} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a9f2ed"/><stop offset=".45" stopColor="#387d91"/><stop offset="1" stopColor="#173344"/></linearGradient>
 </defs>
 <ellipse cx="56" cy="170" rx="39" ry="7" fill="#0008"/>
 <g stroke="#142939" strokeWidth="2" strokeLinejoin="round">
  <path d="M40 100l-8 31 1 29 19 1 5-35 4-8" fill={'url(#'+g('suit')+')'}/>
  <path d="M61 100l12 30 2 30-20 1-6-35" fill={'url(#'+g('suit')+')'}/>
  <path d="M32 150l18 1 1 11-4 7H23l2-10zM74 150l-18 1-1 11 5 7h26l-3-10z" fill={'url(#'+g('armor')+')'}/>
  <path d="M34 122l17 3-1 14-17-1zM59 124l16-2 2 15-17 2z" fill={'url(#'+g('armor')+')'}/>
  <path d="M37 48l18-7 20 7 6 32-10 27H40L28 82z" fill={'url(#'+g('suit')+')'}/>
  <path d="M40 49l15-5 18 5 4 26-13 14H48L34 75z" fill={'url(#'+g('armor')+')'}/>
  <path d="M44 69l24-1-4 13-15 1z" fill="#253d4c"/>
  <path d="M41 91h30l-2 12H43z" fill="#b38f47"/><path d="M50 93h10v8H50z" fill="#ffcf70"/>
  <g className="prw-head"><path d="M35 20q2-17 20-17 21 0 23 18v22l-12 11H44L33 43z" fill={'url(#'+g('armor')+')'}/><path d="M39 24l34-1-3 18-26 2-7-8z" fill={'url(#'+g('visor')+')'}/><path d="M37 20h37l-3-8H42z" fill="#e0b35d"/><path d="M56 28v11" stroke="#81dce2" opacity=".6"/></g>
  <path d="M36 51L21 49 12 76l8 18 12-3 1-15 9-16z" fill={'url(#'+g('armor')+')'}/><path d="M16 84l15-1 8 10-9 12-12-7z" fill={'url(#'+g('suit')+')'}/>
  <g className="prw-tool-arm"><path d="M74 50l14 1 11 24-10 16-13-5V72L68 60z" fill={'url(#'+g('armor')+')'}/><path d="M85 79l14 5 4 12-13 7-12-11z" fill={'url(#'+g('suit')+')'}/>{side==='left'?<><path d="M100 87l8-14 2 2-5 16-5 4z" fill="#b9cdd6"/><circle className="prw-tool-light" cx="108" cy="74" r="3" fill="#dffaff" stroke="#ffb85d"/></>:<><rect x="92" y="81" width="18" height="23" rx="2" fill="#152e40" stroke="#8ddfdf"/><path d="M95 85h12M95 90h11M95 95h7" stroke="#7ef2e1"/></>}</g>
 </g>
 </svg>;
}
export default function ProgressionRepairWorkshop({repair,remainingMs,mothers=[],renderMachine,capacity,integrity}){
 const [sceneReady,setSceneReady]=useState(false);
 const target=repair&&(mothers.find(m=>repair.motherInstanceId&&m.instanceId===repair.motherInstanceId)||mothers.find(m=>m.shipId===repair.motherId&&(!repair.motherRarity||m.rarita===repair.motherRarity))||mothers.find(m=>m.shipId===repair.motherId)||{shipId:repair.motherId,name:repair.motherId,rarita:repair.motherRarity||'Comune'});
 const total=repair?Math.max(1,repair.readyAt-repair.startedAt):1,active=!!repair&&remainingMs>0;
 const progress=active?Math.max(0,Math.min(1,1-remainingMs/total)):1;
 return <section className={'prw-workshop '+(active?'is-repairing':'is-ready')} aria-label="Officina riparazioni" data-repair-active={active?'true':'false'} data-repair-machine={target?.shipId||''} data-ready-at={repair?.readyAt||''}>
  <header><div><small>OFFICINA · MANUTENZIONE FLOTTA</small><h2>{active?'Riparazione '+(target.name||target.shipId):'Flotta operativa'}</h2>{active&&<p>{target.rarita} · {repair.motherInstanceId?'Macchina assegnata al ricondizionamento':'Macchina in ricondizionamento'}</p>}</div><div className="prw-signal"><i/>{active?'IN LAVORAZIONE':'PRONTA'}</div></header>
  <div className={'prw-bay '+(active&&sceneReady?'prw-real-3d':'')} data-scene-3d={active&&sceneReady?'ready':'fallback'} aria-hidden="true">
   {active&&target&&<ProgressionWorkshopScene modelId={target.shipId} rarity={target.rarita} onReady={setSceneReady}/>}
   {!(active&&sceneReady)&&<>
   <div className="prw-backwall"><i/><i/><i/><i/></div><div className="prw-platform"><div/><span/><span/></div>
   {target&&<div className="prw-machine">{renderMachine?.({kind:'mother',model:target})}</div>}
   {!target&&<div className="prw-empty-mark">✓</div>}
   {active&&<><Technician side="left" active/><Technician side="right" active/><div className="prw-welding">{Array.from({length:7},(_,i)=><span key={i} style={{'--spark':i}}/>)}</div><div className="prw-diagnostic"><i/><span/><span/><span/></div></>}
   </>}
  </div>
  <div className="prw-readout">
   {active?<><div><small>Disponibile fra</small><strong className="prw-clock" aria-label="Tempo di riparazione rimanente" data-remaining-ms={Math.max(0,Math.ceil(remainingMs))}>{mmss(remainingMs)}</strong></div><div><small>Tempo trascorso</small><strong>{Math.floor(progress*100)}%</strong></div></>:<><div><small>Integrità</small><strong>{integrity}/{capacity}</strong></div><div><small>Stato</small><strong>Disponibile</strong></div></>}
   <progress max={1} value={progress} aria-label="Tempo effettivo di riparazione trascorso"/>
   <p>{active?'Il timer continua anche se esci dal gioco. La flotta torna utilizzabile al termine della riparazione.':'L’officina è pronta; le battaglie usano le integrità effettivamente disponibili.'}</p>
  </div>
 </section>;
}
