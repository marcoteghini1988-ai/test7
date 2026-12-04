import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';import {createPortal} from 'react-dom';
import OfficialFleetBattle3D from '../../src/OfficialFleetBattle3D.jsx';
import Strategy3DEffects from '../../src/overhaul/Strategy3DEffects.jsx';
import {strategyReviewBattle,STRATEGY_REVIEW_CASES} from '../../src/strategyReviewScenario.js';
import {resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {strategyPresentationEvents} from '../../src/overhaul/strategyVfx.js';
import '../../src/index.css';
const q=new URLSearchParams(location.search),number=STRATEGY_REVIEW_CASES.find(n=>String(n)===q.get('case'))??1,who=q.get('who')==='B'?'B':'A';
const initial=strategyReviewBattle(number);
if(who==='B'){const a=initial.sides.A;initial.sides.A=initial.sides.B;initial.sides.B=a;initial.turn='B';}
const result=resolvePreparedFleetTurn(initial,who,{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons',strategyChoices:{}},Date.now());
if(!result.ok)throw Error(result.reason);
const events=strategyPresentationEvents(result.events);
window.strategyReviewEvent=events[0];
const viewBattle={...initial,turn:'A'};
document.body.style.cssText='margin:0;background:#050a12;color:#ddd;font-family:system-ui;';
function Review(){
 const [arena,setArena]=useState(null),[start,setStart]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>{const node=document.querySelector('.f3d-original-arena');if(node){setArena(node);clearInterval(timer);}},50);return()=>clearInterval(timer);},[]);
 return <><div style={{height:'100vh',width:'100vw'}}><OfficialFleetBattle3D initialBattle={viewBattle} nickname="Player" opponentNickname="Opponent" gameMode="pvp" reviewFleet3D reviewEnemyDelayMs={60000} onExit={()=>{}} onResult={()=>{}}/></div>
 <button id="start" style={{position:'fixed',zIndex:200,right:0,bottom:0,width:35,height:22}} onClick={()=>setStart(true)}>▶</button>
 {arena&&start&&createPortal(<Strategy3DEffects fx={{events,nonce:'review-'+number+'-'+who}} viewerWho="A"/>,arena)}</>;
}
createRoot(document.querySelector('#root')).render(<Review/>);
