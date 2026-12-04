import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import OfficialFleetBattle3D from '../../src/OfficialFleetBattle3D.jsx';
import {RobotPilotCardTextProvider} from '../../src/CardTextLayer.jsx';
import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from '../../src/fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles} from '../../src/maglioBattleVisuals.js';
import RobotAttack3DEffects from '../../src/overhaul/RobotAttack3DEffects.jsx';
import {robotJobsForFx,robotStateJobsForFx} from '../../src/overhaul/robotVfx.js';
import {ROBOT_CATALOG,robotPlan} from '../../src/overhaul/robotBalance.js';
import {robotConditionalScenario} from '../../src/overhaul/robotConditionalScenarios.js';
import '../../src/index.css';
const params=new URLSearchParams(location.search),who=params.get('who')==='B'?'B':'A',id=params.get('card')||ROBOT_CATALOG.find(c=>c.elementId==='ionic'&&robotPlan(c.id).enabled).id;
function fixture(){
 if(params.get('conditional')==='1'){
  const scenario=robotConditionalScenario(id);
  if(!scenario?.ok)throw Error(scenario?.error||'Invalid conditional scenario');
  const list=params.get('state')==='1'?robotStateJobsForFx:robotJobsForFx;
  const step=scenario.steps.slice().reverse().find(t=>list(t.fx).some(j=>j.cardId===id||j.associatedCardId===id));
  if(!step)throw Error('No matching visual job');
  const jobs=list(step.fx);
  return {initial:{...step.before,turn:'A'},fx:step.fx,who:step.who,events:step.result.events,jobs,pattern:scenario.pattern};
 }
 const battle=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:Date.now(),robotAttackOverhaul:true,robotIndependentHits:params.get('pilot')==='1'});
 battle.turn=who;for(const side of Object.values(battle.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 battle.sides[who].hand=[id];battle.sides[who].energyPile=Array(8).fill('energy-'+ROBOT_CATALOG.find(c=>c.id===id).elementId);battle.sides[who].elementalCharges={[ROBOT_CATALOG.find(c=>c.id===id).elementId]:8};
 const initial={...battle,turn:'A'};
 const result=resolveFleetNextTurn(structuredClone(battle),who,{cards:[0],pass:true},battle.turnStartedAtMs+1000);
 if(!result.ok)throw Error(result.reason);
 const cards=[{id,index:0}],flow=fleetResolutionSequence(result.events,cards,battle,result);
 const fx={...flow,shadowActions:flow.shadow,nonce:1,weaponShots:fleetWeaponProjectiles(flow.ordinaryEvents)};
 return {initial,fx,events:result.events,who,jobs:robotJobsForFx(fx)};
}
const {initial,fx,events,jobs,who:actualWho,pattern}=fixture();
window.reviewInfo={id,who:actualWho,events,jobs,pattern};
function Review(){
 const [root,setRoot]=useState(null),[active,setActive]=useState(null),[elapsed,setElapsed]=useState(null);
 useEffect(()=>{const i=setInterval(()=>{const node=document.querySelector('.es-root.official-duel-3d');if(node){setRoot(node);clearInterval(i);}},100);return()=>clearInterval(i);},[]);
 window.startRobotReview=(ms=null)=>{setElapsed(ms);setActive({...fx,startedAt:performance.now()});};
 return <><RobotPilotCardTextProvider enabled={initial.robotIndependentHits}><OfficialFleetBattle3D initialBattle={initial} reviewFleet3D={true} gameMode="pvp"/></RobotPilotCardTextProvider>{root&&createPortal(<RobotAttack3DEffects fx={active} reviewElapsedMs={elapsed}/>,root)}</>;
}
createRoot(document.querySelector('#root')).render(<Review/>);
