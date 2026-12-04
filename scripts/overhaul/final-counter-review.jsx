import React from 'react';
import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from '../../src/OfficialFleetBattle3D.jsx';
import {createFleetNextBattle,resolveFleetNextTurn,autoFleetTurn,resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import '../../src/index.css';
const q=new URLSearchParams(location.search),family=q.get('family')||'D01',owner=q.get('owner')==='B'?'B':'A',actor=owner==='A'?'B':'A';
const ids={D01:'counter-d01-l',D25:'counter-d25-e',T17:'counter-t17-e'};
const weak='weapon-base-mineral-01',strong='weapon-base-mineral-01-rarity-l',probe='weapon-designed-ionic-sonda-ionica',hammer='weapon-designed-ionic-martello-tuono';
const roster=side=>family==='D01'&&side===owner?[{supportId:'support-model-e01',instanceId:'final-'+side+'-nebula',slot:0,rarita:'Leggendaria'}]:[];
const setup=()=>{
 const b=createFleetNextBattle({shipA:'N00',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:roster('A'),supportRosterB:roster('B'),mode:'pvp',
  deckA:[],deckB:[],seed:261204,nowMs:Date.now(),ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,robotAttackOverhaul:true,robotIndependentHits:false,strategicNoDeterioration:true});
 b.turn=owner;b.ply=0;
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=[];s.discard=[];s.ships[0].hp=Math.round(s.ships[0].maxHp*.73);}
 const own=b.sides[owner],enemy=b.sides[actor];if(own.escorts[0]){own.escorts[0].hp=Math.round(own.escorts[0].maxHp*.55);own.escorts[0].supportObservedHp=own.escorts[0].hp;}
 own.hand=[ids[family]];
 enemy.hand=family==='D25'?[probe,hammer]:family==='D01'?[weak,strong]:[strong];
 if(family==='T17'){
  // Genuine covered placement through real combat, then controlled hand
  // fixture representing the cards still held by the trap owner.
  own.hand.push(weak,strong);
  const played=resolveFleetNextTurn(b,owner,{cards:[0],pass:true},b.turnStartedAtMs+100);
  if(!played.ok||!played.battle.sides[owner].defenses.some(d=>d.id===ids.T17&&d.hidden))throw Error('T17 actual placement failed');
  return {battle:played.battle,placement:played.events};
 }
 return {battle:b,placement:[]};
};
const {battle,placement}=setup();
const expected=[];let current=structuredClone(battle);
for(let i=0;i<(family==='T17'?1:2);i++){
 const who=current.turn,order=autoFleetTurn(current,who);
 const r=resolvePreparedFleetTurn(current,who,order,current.turnStartedAtMs+100);
 if(!r.ok)throw Error('Expected genuine turn failed '+r.reason);
 expected.push({who,order,events:r.events,after:{ply:r.battle.ply,turn:r.battle.turn,health:Object.fromEntries(Object.entries(r.battle.sides).map(([k,s])=>[k,{mother:s.ships[0].hp,supports:s.escorts.map(e=>e.hp),machines:s.machines.map(m=>m.sourceCardId)}]))}});
 current=r.battle;
}
window.finalCounterReview={family,owner,actor,placement,expected,modelCount:2+(family==='D01'?1:0),ready:false};
document.documentElement.setAttribute('data-final-counter-review',family+'-'+owner);
const root=document.getElementById('root');root.style.cssText='width:450px;height:800px;margin:0 auto;overflow:hidden';
createRoot(root).render(<OfficialFleetBattle3D nickname="PLAYER" opponentNickname="OPPONENT" gameMode="pvp" initialBattle={battle}
 reviewArena="wide" reviewFleet3D={true} reviewAutoPlayer={true} reviewEnemyDelayMs={3100}
 onBattleReady={()=>{window.finalCounterReview.ready=true}} onExit={()=>{}} onResult={()=>{}}/>);
