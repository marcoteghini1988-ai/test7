import React,{useState} from 'react';
import {normalizeBuildings,BUILDING_PLANS} from './buildingProgression.js';
import BuildingUpgradePanel from './BuildingUpgradePanel.jsx';
import {useWorldLocale} from './worldUiLocale.js';
import './ArenaScene.css';
const dailyEn={tempo:'Win within 8 rounds.',hull:'Win with at least 50% Mother HP.',systems:'Win with all Mother components intact.',damage:'Deal at least 180 HP to the opposing Mother.',endurance:'Complete at least 6 rounds without losing.'};
const modes=[['training','Allenamento','Training','✧'],['daily','Sfida del giorno','Daily challenge','☀'],['special','Sfide speciali','Special challenges','◇'],['weekly','PvP standard','Standard PvP','♜'],['elite','PvP Elite','Elite PvP','♛']];
export default function ArenaScene({state,inventory,view,now,readOnly,onCommit,onBegin,onBack,onRankings,onObjectives,initialFocus,inWorld=false}){
 const{t}=useWorldLocale(),[choice,setChoice]=useState(initialFocus||'training'),[showUpgrade,setShowUpgrade]=useState(false),b=normalizeBuildings(state.buildings,now).arena,index=Math.max(0,modes.findIndex(m=>m[0]===choice)),mode=modes[index],locked=b.level<index+1;
 const unavailable=readOnly||locked||view.integrity<1||!!view.repair||mode[0]==='special';
 return <section className={'arena-scene '+(inWorld?'arena-scene--inworld':'')} data-arena-level={b.level} data-choice={mode[0]}><header><button onClick={onBack}>‹ {inWorld?t('Arena','Arena'):t('Villaggio','Village')}</button><h1>Arena</h1><button onClick={()=>setShowUpgrade(v=>!v)}>LV {b.level} ⚙</button></header>
 <div className="arena-floor-display">{!inWorld&&<span className="arena-emblem">{mode[3]}</span>}</div>
 <div className="arena-overlay">{!inWorld&&<nav aria-label={t('Modalità arena','Arena modes')}>{modes.map((m,i)=><button key={m[0]} aria-pressed={mode[0]===m[0]} onClick={()=>setChoice(m[0])}><span>{m[3]}</span><small>{t(m[1],m[2])}</small>{b.level<i+1&&<b>🔒</b>}</button>)}</nav>}
 {showUpgrade?<BuildingUpgradePanel id="arena" state={state} inventory={inventory} level={view.level} now={now} readOnly={readOnly} onCommit={onCommit}/>:<div className="arena-mode-description"><h2>{t(mode[1],mode[2])}</h2><p>{locked?t('Sblocco al livello Arena ','Arena level required: ')+(index+1):mode[0]==='training'?t('Incontro di prova contro il computer, senza classifica.','Practice match against the computer, unranked.'):mode[0]==='daily'?t(view.competition.dailyChallenge.description,dailyEn[view.competition.dailyChallenge.id]||view.competition.dailyChallenge.description):mode[0]==='weekly'?t('Classifica settimanale simulata','Simulated weekly ranking')+' · '+view.competition.weeklyRecord.points:mode[0]==='elite'?t('Classifica Elite simulata','Simulated Elite ranking')+' · '+view.competition.eliteRecord.points:t('Modalità futura in revisione','Future mode under review')}</p><button disabled={unavailable} className="arena-enter" onClick={()=>onBegin(mode[0])}>{locked?t('Bloccato','Locked'):mode[0]==='special'?t('In preparazione','In preparation'):t('Entra','Enter')}</button><button className="arena-link" onClick={onRankings}>{t('Classifiche','Rankings')}</button>{mode[0]==='daily'&&b.level>=2&&<button className="arena-link" onClick={onObjectives}>{t('Tre obiettivi','Three objectives')}</button>}</div>}
 {readOnly&&<small>{t('Anteprima · nessun salvataggio','Preview · no saves')}</small>}
 </div></section>
}
