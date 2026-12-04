import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {createPortal} from 'react-dom';
import OfficialFleetBattle3D from '../../src/OfficialFleetBattle3D.jsx';
import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from '../../src/fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles} from '../../src/maglioBattleVisuals.js';
import RobotAttack3DEffects from '../../src/overhaul/RobotAttack3DEffects.jsx';
import {robotJobsForFx} from '../../src/overhaul/robotVfx.js';
import {ROBOT_CATALOG,robotPlan} from '../../src/overhaul/robotBalance.js';
import '../../src/index.css';
const params=new URLSearchParams(location.search),who=params.get('who')==='B'?'B':'A',id=params.get('card')||ROBOT_CATALOG.find(c=>c.elementId==='ionic'&&robotPlan(c.id).enabled).id;
const create=()=>createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:Date.now()});
const battle=create();battle.turn=who;for(const side of Object.values(battle.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
battle.sides[who].hand=[id];battle.sides[who].energyPile=Array(8).fill('energy-'+ROBOT_CATALOG.find(c=>c.id===id).elementId);battle.sides[who].elementalCharges={[ROBOT_CATALOG.find(c=>c.id===id).elementId]:8};
const initial={...battle,turn:'A'};
const result=resolveFleetNextTurn(structuredClone(battle),who,{cards:[0],pass:true},battle.turnStartedAtMs+1000);
if(!result.ok)throw Error(result.reason);
const cards=[{id,index:0}],flow=fleetResolutionSequence(result.events,cards,battle,result);
const fx={...flow,shadowActions:flow.shadow,nonce:1,weaponShots:fleetWeaponProjectiles(flow.ordinaryEvents)};
window.reviewInfo={id,who,events:result.events,jobs:robotJobsForFx(fx)};
function Review(){
 const [root,setRoot]=useState(null),[active,setActive]=useState(null),[elapsed,setElapsed]=useState(null);
 useEffect(()=>{const i=setInterval(()=>{const node=document.querySelector('.es-root.official-duel-3d');if(node){setRoot(node);clearInterval(i);}},100);return()=>clearInterval(i);},[]);
 window.startRobotReview=(ms=null)=>{setElapsed(ms);setActive({...fx,startedAt:performance.now()});};
 return <><OfficialFleetBattle3D initialBattle={initial} reviewFleet3D={true} gameMode="pvp"/>{root&&createPortal(<RobotAttack3DEffects fx={active} reviewElapsedMs={elapsed}/>,root)}</>;
}
createRoot(document.querySelector('#root')).render(<Review/>);
