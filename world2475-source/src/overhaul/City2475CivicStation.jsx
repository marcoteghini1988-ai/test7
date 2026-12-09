import React,{useState,useRef}from'react';
import{CIVIC_INTERIORS}from'./city2475CivicHost.js';
import CardForgeScene from './CardForgeScene.jsx';
import HangarManagementScene from './HangarManagementScene.jsx';import DeckWorkbenchScene from './DeckWorkbenchScene.jsx';import BuildingUpgradePanel from './BuildingUpgradePanel.jsx';import ShopScene from'./ShopScene.jsx';import ArenaScene from'./ArenaScene.jsx';import ProgressionCommandCenter from'./ProgressionCommandCenter.jsx';import AlbumScene from'./AlbumScene.jsx';import TreasureMapJournal from'./TreasureMapJournal.jsx';import DailyObjectivesScene from'./DailyObjectivesScene.jsx';import ProgressionRewardAnimation from'./ProgressionRewardAnimation.jsx';import{rewardPresentation}from'./progressionRewardPresentation.js';import{CardTile}from'./ProgressionHub.jsx';import'./City2475Challenges.css';
// Parent must pass real progression state/inventory and existing callbacks.
// Only nearby unlocked physical station may open this component. No saves,
// cloned inventories, new rewards or navigation/canvas are owned here.
export function civicStationAt(session,nearId){if(session.phase!=='inside'||typeof nearId!=='string')return null;const[kind,building,station]=nearId.split(':');if(kind!=='civic-station'||building!==session.id||!CIVIC_INTERIORS[building]?.stations.some(s=>s.id===station))return null;return{building,station};}
export default function City2475CivicStation({selection,onClose,state,inventory,level,view,now,nickname,readOnly=false,reveal:shopReveal=false,shopCommit,onCommit,onBegin,onRankings,onObjectives,onEnterRegion,onChallenge,starCelebration,hangarProps,onHangarNavigate}){
 const[reward,setReward]=useState(null),rewardLock=useRef(false);const{building,station}=selection||{};if(!CIVIC_INTERIORS[building]?.stations.some(s=>s.id===station))return null;
 const close=()=>{if(!reward)onClose?.();};const commandProps={state,inventory,nickname,readOnly,onCommit,onBack:close,onEnterRegion,onChallenge,starCelebration};
 const commit=(result,meta={})=>{if(readOnly||rewardLock.current||!result?.ok||typeof onCommit!=='function')return false;const receipt=rewardPresentation(result,inventory,meta),animate=receipt&&(receipt.cards.length||receipt.awardedCredits||receipt.debit);if(animate)rewardLock.current=true;if(onCommit({...result,state:result.state||state})===false){rewardLock.current=false;return false;}if(animate)setReward(receipt);return true;};
 if(building==='hangar'&&station==='forge'){
  const activeDeck=hangarProps?.activeDeck;
  return <div className="command2475-overlay" data-hangar-station="forge">
   <CardForgeScene inventory={inventory} deck={activeDeck||[]} level={level} readOnly={readOnly||!Array.isArray(activeDeck)||typeof onCommit!=='function'} reveal={reward} commit={commit} onBack={close}/>
   {reward&&<ProgressionRewardAnimation receipt={reward} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={()=>{rewardLock.current=false;setReward(null);}}/>}
  </div>;
 }
 if(building==='hangar'){if(station==='upgrade')return <section className='arena-scene arena-scene--inworld'><header><button onClick={close}>‹ Hangar</button><h1>Ampliamento</h1></header><BuildingUpgradePanel id='hangar' state={state} inventory={inventory} level={level} now={now} readOnly={readOnly} onCommit={onCommit}/></section>;if(hangarProps){const common={state,inventory,view,now,level,readOnly,onCommit,onBack:close};return station==='workbench'?<DeckWorkbenchScene {...hangarProps.deck} {...common} onReturn={close}/>:<HangarManagementScene {...hangarProps.management} {...common} inWorld initialMode={station==='repair'?'repair':station.startsWith('support')?'support':'mother'} availableSections={['deck','evolution','album']} onNavigateSection={onHangarNavigate}/>;}return <section className='arena-scene arena-scene--inworld'><header><button onClick={close}>‹ Hangar</button><h1>Officina</h1></header><p>Anteprima fisica. Equipaggiamento e riparazioni reali saranno collegati alla partita.</p></section>;}
 if(building==='shop'){
  const purchase=(result,meta)=>{
   const persist=shopCommit||onCommit;
   if(readOnly||shopReveal||rewardLock.current||typeof persist!=='function')return false;
   const receipt=rewardPresentation(result,inventory,meta);
   if(!receipt)return false;
   rewardLock.current=true;
   try{
    if(persist({...result,state:result.state||state},meta)!==true){
     rewardLock.current=false;
     return false;
    }
   }catch(error){
    rewardLock.current=false;
    throw error;
   }
   setReward(receipt);
   return true;
  };
  return <><ShopScene key={station} inWorld initialDepartment={station} inventory={inventory} state={state} level={level} readOnly={readOnly} reveal={reward||shopReveal} commit={purchase} onBack={()=>{if(!rewardLock.current&&!shopReveal)close();}}/>
   {reward&&<ProgressionRewardAnimation receipt={reward} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={()=>{rewardLock.current=false;setReward(null);}}/>}</>;
 }
 if(building==='arena')return <ArenaScene key={station} inWorld initialFocus={station} state={state} inventory={inventory} view={view} now={now} readOnly={readOnly} onCommit={onCommit} onBegin={onBegin} onRankings={onRankings} onObjectives={onObjectives} onBack={close}/>;
 if(building==='command')return <div className="command2475-overlay" data-command-station={station}>{station==='album'?<AlbumScene inventory={inventory} state={state} onBack={close}/>:station==='journal'?<TreasureMapJournal journal={state?.journal} onClose={close}/>:<ProgressionCommandCenter key={station} inWorld initialTab={station} {...commandProps}/>}</div>;
 if(building==='challenges')return <div className="challenge2475-overlay" data-challenge-station={station}>{station==='ranking'?<ProgressionCommandCenter inWorld initialTab="daily" {...commandProps}/>:<DailyObjectivesScene inWorld initialObjectiveIndex={Number(station.slice(6))} state={state} inventory={inventory} view={view} now={now} readOnly={readOnly} reveal={reward} commit={commit} onBack={close}/>}{reward&&<ProgressionRewardAnimation receipt={reward} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={()=>{rewardLock.current=false;setReward(null);}}/>}</div>;
 return null;
}
