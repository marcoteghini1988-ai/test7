import ExplorationAbilitySheet from './ExplorationAbilitySheet.jsx';
import {explorationRelic} from './explorationCampaign.js';
import React,{useEffect,useState} from 'react';
import {useWorldLocale} from './worldUiLocale.js';
import {supportBayCount} from './buildingProgression.js';
import {MOTHER_REPAIR_MINUTES} from './progressionState.js';
import BuildingUpgradePanel from './BuildingUpgradePanel.jsx';
import ProgressionRepairWorkshop from './ProgressionRepairWorkshop.jsx';
import './StarterSelectionScene.css';
const enRarity={Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'};
function MachineEvolution({model,kind,onEvolveMachine,readOnly}){
 const {t}=useWorldLocale(),e=model.evolution;if(!e||e.fixed)return null;
 return <div className="ds-evolution-console"><small>{e.count||0}/3 {t('copie identiche','identical copies')} · {t(e.next,enRarity[e.next]||e.next)} · LV {e.requiredLevel}</small><button disabled={readOnly||!e.ok} onClick={()=>onEvolveMachine?.(kind,model.instanceId)}>{e.ok?t('Evolvi · ','Evolve · ')+e.price+' '+t('crediti','credits'):e.reason||t('Non disponibile','Unavailable')}</button></div>;
}
export default function HangarManagementScene({state,inventory,mothers,supports,view,now,readOnly,renderMachine,onEquipMother,onEquipSupport,onEvolveMachine,onCommit,onBack,onNavigateSection,initialMode=null,availableSections=null,inWorld=false}){
 const {t}=useWorldLocale(),[mode,setMode]=useState(initialMode|| (view.repair?'repair':'mother')),[index,setIndex]=useState(0),[ability,setAbility]=useState(null);
 useEffect(()=>{setIndex(0)},[mode]);
 const list=mode==='mother'?mothers:supports,m=list[Math.min(index,Math.max(0,list.length-1))],slots=supportBayCount(state,now);
 const step=n=>setIndex(i=>list.length?(i+n+list.length)%list.length:0),name=m?.name||m?.nome||m?.shipId||m?.supportId;
 return <section className="ds-scene ds-hangar-management" data-hangar-management={mode} aria-label={t('Gestione Hangar','Hangar management')}>
 <header className="ds-scene-head ds-workbench-head"><button className="ds-round" onClick={onBack} aria-label={t('Torna all’Hangar','Return to hangar')}>‹</button><div><small>{t('OFFICINA · FLOTTA','WORKSHOP · FLEET')}</small><h1>Hangar</h1></div><strong className="ds-credits">◈ {inventory?.credits||0}</strong></header>
 {!inWorld&&<nav className="ds-station-nav ds-hangar-tabs" aria-label={t('Postazioni di gestione','Management stations')}><button aria-pressed={mode==='mother'} onClick={()=>setMode('mother')}>{t('Madri','Mothers')}</button><button aria-pressed={mode==='support'} onClick={()=>setMode('support')}>{t('Supporti','Supports')}</button><button aria-pressed={mode==='repair'} onClick={()=>setMode('repair')}>{t('Officina','Repair')}</button></nav>}
 <div className="ds-hangar-indicators"><span>{t('Integrità','Integrity')} <b>{view.integrity}/{view.capacity}</b></span><span>{t('Postazioni supporto','Support bays')} <b>{slots}/2</b></span></div>
 {mode==='repair'?<div className="ds-repair-dock"><ProgressionRepairWorkshop repair={view.repair} remainingMs={view.repairRemainingMs} mothers={mothers} renderMachine={renderMachine} capacity={view.capacity} integrity={view.integrity}/></div>:<>{m?<><div className="ds-stage ds-hangar-stage" data-hangar-machine={m.instanceId||m.shipId||m.supportId}>
   {list.length>1&&<button className="ds-round ds-prev" onClick={()=>step(-1)} aria-label={t('Precedente','Previous')}>‹</button>}<div className="ds-machine-object">{renderMachine?.({kind:mode==='mother'?'mother':'support',model:m})}</div>{list.length>1&&<button className="ds-round ds-next" onClick={()=>step(1)} aria-label={t('Successiva','Next')}>›</button>}</div>
   <div className="ds-info"><small>{t(m.rarita,enRarity[m.rarita]||m.rarita)} · {Math.min(index+1,list.length)}/{list.length}</small><h2>{name}</h2>{mode==='mother'?<>{explorationRelic(m.shipId)&&<button className="exploration-sheet-link" onClick={()=>setAbility(m.shipId)}>{t('Abilità esplorativa','Exploration ability')}</button>}<p>{t('Riparazione','Repair')} · {MOTHER_REPAIR_MINUTES[m.shipId]||'—'} min</p><button className="ds-confirm" disabled={readOnly||m.equipped} onClick={()=>onEquipMother?.(m.instanceId)}>{m.equipped?t('Equipaggiata','Equipped'):t('Equipaggia Madre','Equip Mother')}</button></>:<><div className="ds-support-pads">{[0,1].map(i=><button key={i} data-support-bay={i} disabled={readOnly||slots<=i||m.equippedSlot===0||m.equippedSlot===1} onClick={()=>onEquipSupport?.(m.instanceId,i)}>{slots<=i?'🔒 ':''}{t('Supporto','Support')} {i+1}{m.equippedSlot===i?' ✓':''}</button>)}</div></>}<MachineEvolution model={m} kind={mode==='mother'?'mother':'support'} readOnly={readOnly} onEvolveMachine={onEvolveMachine}/></div></>:<div className="ds-hangar-empty"><span>◇</span><strong>{mode==='support'?t('Nessun supporto posseduto','No support machines owned'):t('Nessuna Madre disponibile','No Mother Machines available')}</strong><p>{t('Esplora la campagna e raccogli nuove macchine.','Explore the campaign and collect new machines.')}</p></div>}</>}
 {!inWorld&&<div className="ds-upgrade-dock"><BuildingUpgradePanel id="hangar" state={state} inventory={inventory} level={view.level} now={now} readOnly={readOnly} onCommit={onCommit}/></div>}
 <div className="ds-hangar-stations"><button disabled={availableSections!==null&&!availableSections.includes('deck')} onClick={()=>onNavigateSection?.('deck')}><img src="/assets/authored-reward-art/deck-back-preview.webp" alt=""/>{t('Banco tattico','Tactical bench')}</button><button disabled={availableSections!==null&&!availableSections.includes('evolution')} onClick={()=>onNavigateSection?.('evolution')}><span>◇</span>{t('Forgia carte','Card forge')}</button><button disabled={availableSections!==null&&!availableSections.includes('album')} onClick={()=>onNavigateSection?.('album')}><span>▣</span>{t('Album','Album')}</button></div>
 {ability&&<ExplorationAbilitySheet state={state} initialShipId={ability} onClose={()=>setAbility(null)}/>}
 {readOnly&&<small className="ds-validation">{t('Anteprima: nessuna modifica salvata','Preview: no changes saved')}</small>}
 </section>;
}
