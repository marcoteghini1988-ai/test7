import React,{useCallback,useEffect,useRef,useState} from 'react';
import {useWorldLocale} from './worldUiLocale.js';
import {EXPLORATION_RELICS,recoveredRelics} from './explorationCampaign.js';
import {createRegionGateVisuals} from './regionGateVisuals.js';
import {WorldStage} from './worldStage.jsx';
import './Village3D.css';
import './ExplorationAbilitySheet.css';
function createDemo(T,relic,cue,opened,ready){
 const group=new T.Group(),geo=new T.PlaneGeometry(12,12),mat=new T.MeshStandardMaterial({color:0x8a8270,roughness:.9});const floor=new T.Mesh(geo,mat);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;group.add(floor);
 const gate={...relic,index:1,x:0,z:0,walkX:0,walkZ:1.3,ux:0,uz:-1};
 const visual=createRegionGateVisuals(T,[gate],opened?[1]:[],cue?gate:null,ready);group.add(visual.group);group.userData.explorationGateCount=1;group.userData.explorationGatePassed=opened?1:0;
 return {group,update(t,i,pos){visual.update(t,pos);Object.assign(group.userData,{explorationCueReady:visual.group.userData.explorationCueReady,explorationBeamReady:visual.group.userData.explorationBeamReady,explorationCueShip:visual.group.userData.explorationCueShip});},dispose(){visual.dispose();geo.dispose();mat.dispose();group.clear();}};
}
function Demo({relic}){
 const {t}=useWorldLocale(),[cue,setCue]=useState(false),[opened,setOpened]=useState(false),timer=useRef(null);
 const finish=useCallback(()=>{clearTimeout(timer.current);setCue(false);setOpened(true);},[]);
 const ready=useCallback(ok=>{if(ok){clearTimeout(timer.current);timer.current=setTimeout(finish,1850);}},[finish]);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const createWorld=useCallback(T=>createDemo(T,relic,cue,opened,ready),[relic,cue,opened,ready]);
 function play(){if(cue)return;setOpened(false);setCue(true);timer.current=setTimeout(finish,6500);}
 return <><div className="exploration-demo-world"><WorldStage worldKey={'ability-demo-'+relic.shipId} createWorld={createWorld} avatar="male" destinations={[]} start={{x:0,z:2.1}} bounds={{minX:-3,maxX:3,minZ:-3,maxZ:3}} walkable={()=>false} sky="#30383b" light="#ffe8ca" cameraScale={.45}/></div><button className="exploration-demo-action" disabled={cue} onClick={play}>{cue?t('Evocazione…','Summoning…'):opened?t('Ripeti dimostrazione','Replay demonstration'):t('Mostra abilità','Show ability')}</button></>;
}
export default function ExplorationAbilitySheet({state={},initialShipId=null,onClose}){
 const {locale,t}=useWorldLocale(),recovered=new Set(recoveredRelics(state.campaignWins,state.campaignStars).map(r=>r.shipId));
 const [id,setId]=useState(initialShipId||EXPLORATION_RELICS.find(r=>recovered.has(r.shipId))?.shipId||EXPLORATION_RELICS[0].shipId),relic=EXPLORATION_RELICS.find(r=>r.shipId===id),unlocked=recovered.has(id);
 return <div className="exploration-sheet-backdrop" role="dialog" aria-modal="true" aria-label={t('Abilità esplorative','Exploration abilities')}><article className="exploration-sheet"><header><div><small>{t('TACCUINO DELLE RELIQUIE','RELIC JOURNAL')} · {recovered.size}/12</small><h2>{t('Abilità esplorative','Exploration abilities')}</h2></div><button type="button" onClick={onClose} aria-label={t('Chiudi','Close')}>✕</button></header><div className="exploration-relic-tabs" role="group" aria-label={t('Macchine reliquia','Relic machines')}>{EXPLORATION_RELICS.map(r=><button key={r.shipId} aria-pressed={id===r.shipId} onClick={()=>setId(r.shipId)} title={r.name}>{recovered.has(r.shipId)?<img src={'/assets/authored-exploration/'+r.power+'.webp'} alt={r.name}/>:<span>◇</span>}<small>{r.order}</small></button>)}</div><h3>{relic?.name}</h3>{unlocked?<><div className="exploration-ability-title"><img src={'/assets/authored-exploration/'+relic.power+'.webp'} alt=""/><div><strong>{locale==='it'?relic.it:relic.en}</strong><p>{locale==='it'?relic.descriptionIt:relic.descriptionEn}</p></div></div><Demo key={id} relic={relic}/><p className="exploration-legend">{locale==='it'?relic.legendIt:relic.legendEn}</p></>:<p className="exploration-locked">{t('Abilità sigillata. Supera la prova del Guardiano di questa reliquia per scoprirla.','Ability sealed. Pass this relic’s Guardian trial to discover it.')}</p>}<small>{t('Dimostrazione: non consuma risorse e non altera il combattimento.','Demonstration: no resources consumed and no battle changes.')}</small></article></div>;
}
