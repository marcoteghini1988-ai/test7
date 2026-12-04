import React from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import Risanestro3D from './Risanestro3D.jsx';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {risanestroArt} from './fleetNext/risanestro.js';
import './index.css';
const q=new URLSearchParams(location.search),opponent=q.get('view')==='opponent',detail=q.has('detail');
const support=(id,slot=0)=>({supportId:'support-model-'+id,instanceId:'review-'+id+'-'+slot,slot,rarita:'Comune'});
const deck=['weapon-confirmed-plasma-nucleo',...Array(39).fill('strategy-01')];
function createReviewBattle(){const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Comune',raritaB:'Comune',supportRosterA:opponent?[support('c01')]:[support('n00'),support('c01',1)],supportRosterB:opponent?[support('n00'),support('c01',1)]:[support('c01')],deckA:deck,deckB:deck,mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:Date.now(),seed:2828});
 const owner=b.sides[opponent?'B':'A'];owner.ships[0].hp=Math.round(owner.ships[0].maxHp*.57);b.turn=opponent?'A':'B';return b;}
document.body.style.cssText='margin:0;background:#050a12;color:#d5f5ff;font-family:system-ui;';
const root=document.querySelector('#root');root.style.cssText='display:flex;flex-direction:column;align-items:center;min-height:100vh;';
const title=document.createElement('header');title.textContent=detail?'RISANESTRO · '+(opponent?'FRONTE':'RETRO')+' · MODELLO 3D DAL VIVO':'RISANESTRO · '+(opponent?'SUPPORTO AVVERSARIO':'IL TUO SUPPORTO')+' · RIGENERAZIONE REALE';title.style.cssText='box-sizing:border-box;width:min(100%,900px);padding:10px 15px;font-weight:700;letter-spacing:.04em;font-size:14px;display:flex;justify-content:center;';root.append(title);
const view=document.createElement('div');root.append(view);
if(detail){view.style.cssText='width:min(100vw,900px);height:calc(100vh - 45px);min-height:500px;background:radial-gradient(ellipse at 50% 45%,#274767,#0b192c 65%,#050913);display:flex;flex-direction:column;align-items:center;justify-content:center;';createRoot(view).render(<><Risanestro3D detail side={opponent?'enemy':'player'} art={risanestroArt('Comune',opponent?'front':'rear')} name="Velo Risanestro"/><div style={{font:'600 14px system-ui',color:'#8bcbe0',padding:12}}>GEOMETRIA 3D · MATERIALI PBR · TENTACOLI ARTICOLATI</div></>)}
else{view.style.cssText='width:min(100vw,900px);height:min(calc(100vh - 45px),1600px);min-height:700px;';createRoot(view).render(<OfficialFleetBattle3D nickname="Player" opponentNickname="Opponent" gameMode="pvp" initialBattle={createReviewBattle()} reviewRisanestro3D={!q.has('old')} reviewEnemyDelayMs={24000} onExit={()=>{}} onResult={()=>{}}/>);}
