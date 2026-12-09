import React,{useState} from 'react';
import {useWorldLocale} from './worldUiLocale.js';
import ProgressionWorkshopScene from './ProgressionWorkshopScene.jsx';
import './ProgressionRepairWorkshop.css';
const mmss=ms=>{const s=Math.ceil(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
function Technician({side='left',active}){return <img className={'prw-technician prw-'+side+(active?' working':'')} src={'/assets/authored-workshop-art/technicians/'+(side==='left'?'artisan-lantern-kneeling.webp':'artisan-clipboard-standing.webp')} alt="" aria-hidden="true"/>;}
export default function ProgressionRepairWorkshop({repair,remainingMs,mothers=[],renderMachine,capacity,integrity}){
 const {t}=useWorldLocale();
 const [sceneReady,setSceneReady]=useState(false);
 const target=repair&&(mothers.find(m=>repair.motherInstanceId&&m.instanceId===repair.motherInstanceId)||mothers.find(m=>m.shipId===repair.motherId&&(!repair.motherRarity||m.rarita===repair.motherRarity))||mothers.find(m=>m.shipId===repair.motherId)||{shipId:repair.motherId,name:repair.motherId,rarita:repair.motherRarity||'Comune'});
 const total=repair?Math.max(1,repair.readyAt-repair.startedAt):1,active=!!repair&&remainingMs>0;
 const progress=active?Math.max(0,Math.min(1,1-remainingMs/total)):1;
 return <section className={'prw-workshop '+(active?'is-repairing':'is-ready')} aria-label={t('Officina riparazioni','Repair workshop')} data-repair-active={active?'true':'false'} data-repair-machine={target?.shipId||''} data-ready-at={repair?.readyAt||''}>
  <header><div><small>{t('OFFICINA · MANUTENZIONE FLOTTA','WORKSHOP · FLEET MAINTENANCE')}</small><h2>{active?t('Riparazione ','Repairing ')+(target.name||target.shipId):t('Flotta operativa','Fleet operational')}</h2>{active&&<p>{t(target.rarita,({Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'})[target.rarita]||target.rarita)} · {repair.motherInstanceId?t('Macchina assegnata al ricondizionamento','Machine assigned to maintenance'):t('Macchina in ricondizionamento','Machine under maintenance')}</p>}</div><div className="prw-signal"><i/>{active?t('IN LAVORAZIONE','IN PROGRESS'):t('PRONTA','READY')}</div></header>
  <div className={'prw-bay '+(active&&sceneReady?'prw-real-3d':'')} data-scene-3d={active&&sceneReady?'ready':'fallback'} aria-hidden="true">
   {active&&target&&<ProgressionWorkshopScene modelId={target.shipId} rarity={target.rarita} onReady={setSceneReady}/>}
   {!(active&&sceneReady)&&<>
   <div className="prw-authored-backdrop"/>
   {target&&<div className="prw-machine">{renderMachine?.({kind:'mother',model:target})}</div>}
   {!target&&<div className="prw-empty-mark">✓</div>}
   {active&&<><Technician side="left" active/><Technician side="right" active/><div className="prw-welding">{Array.from({length:7},(_,i)=><span key={i} style={{'--spark':i}}/>)}</div><div className="prw-diagnostic"><i/><span/><span/><span/></div></>}
   </>}
  </div>
  <div className="prw-readout">
   {active?<><div><small>{t('Disponibile fra','Ready in')}</small><strong className="prw-clock" aria-label={t('Tempo di riparazione rimanente','Repair time remaining')} data-remaining-ms={Math.max(0,Math.ceil(remainingMs))}>{mmss(remainingMs)}</strong></div><div><small>{t('Tempo trascorso','Elapsed')}</small><strong>{Math.floor(progress*100)}%</strong></div></>:<><div><small>{t('Integrità','Integrity')}</small><strong>{integrity}/{capacity}</strong></div><div><small>{t('Stato','Status')}</small><strong>{t('Disponibile','Available')}</strong></div></>}
   <progress max={1} value={progress} aria-label={t('Tempo effettivo di riparazione trascorso','Actual repair progress')}/>
   <p>{active?t('Il timer continua anche se esci dal gioco. La flotta torna utilizzabile al termine della riparazione.','The timer continues when you leave. The fleet becomes usable after repair.'):t('L’officina è pronta; le battaglie usano le integrità effettivamente disponibili.','The workshop is ready; battles use available integrity.')}</p>
  </div>
 </section>;
}
