import test from 'node:test';
import assert from 'node:assert/strict';
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {robotAttackPace} from './fleetNext/robotAttackPace.js';
import {preservesOriginalComboEffect} from './robotAttackComboVisualPolicy.js';
test('All 310 Robot Attack rarities, both sides: presentation only, protected and mixed unchanged',()=>{
 assert.ok(CURRENT_WEAPON_CARDS.length>0);
 let tested=0,quick=0,protectedCount=0;
 for(const {id} of CURRENT_WEAPON_CARDS)for(const who of ['A','B']){
  const now=1000,b=createMaglioReviewBattle({cardId:id,supports:true,supportModels:['C02','C03'],nowMs:now,waterCharacter:'active'});
  b.turn=who;const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts[0];
  const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true,targetKind:target?'escort':'part',targetId:target?target.id:'weapons',partId:'weapons'},now);
  assert.ok(r.ok,id+' '+r.reason);
  const selected=who==='A'?[{id,index:0}]:[],flow=fleetResolutionSequence(r.events,selected,b,r);
  const before=JSON.stringify({events:r.events,battle:r.battle,flow});
  const pace=robotAttackPace(r.events,selected,flow);
  assert.equal(JSON.stringify({events:r.events,battle:r.battle,flow}),before);
  if(preservesOriginalComboEffect(id)){protectedCount++;assert.equal(pace,1,id);}
  assert.equal(robotAttackPace(r.events,selected,flow,true),1,id);
  assert.equal(robotAttackPace([...r.events,{kind:'generator-shot'}],selected,flow),1,id);
  assert.equal(robotAttackPace(r.events,[...selected,{id:'sys-black-hole'}],flow),1,id);
  if(pace>1){quick++;assert.ok(flow.durationMs/pace<=2450.00001,id);}
  tested++;
 }
 assert.equal(tested,2*CURRENT_WEAPON_CARDS.length);assert.equal(protectedCount,2*CURRENT_WEAPON_CARDS.filter(c=>preservesOriginalComboEffect(c.id)).length);assert.ok(quick>0);
});
import {createRobotPresentationClock,presentationAge} from './fleetNext/robotPresentationClock.js';
test('Rapid visual clock retains flight after a stalled mobile frame, then releases cues in real contact order',()=>{
 const clock=createRobotPresentationClock(2,0),heard=[];
 clock.schedule(300,()=>heard.push('fire'));
 const cancel=clock.schedule(450,()=>heard.push('cancelled'));cancel();
 clock.schedule(700,()=>heard.push('impact'));
 assert.equal(clock.advance(100),200);
 assert.equal(clock.advance(1100),400);
 assert.deepEqual(heard,['fire']);
 assert.equal(presentationAge(clock,1200,0,2),400);
 assert.equal(clock.advance(1200),600);
 assert.deepEqual(heard,['fire']);
 assert.equal(clock.advance(1250),700);
 assert.deepEqual(heard,['fire','impact']);
 assert.equal(clock.advance(2000,false),2200);
 assert.equal(presentationAge(null,1200,100,1),1100);
});
import {isImmediateFleetCard,playImmediateFleetCard} from './fleetNext/combat.js';
import {fleetWeaponProjectiles} from './maglioBattleVisuals.js';
test('The immediate hand-card gameplay entry also uses the rapid clock only for resolved autonomous attacks',()=>{
 let active=0,quick=0;
 for(const {id} of CURRENT_WEAPON_CARDS.filter(c=>isImmediateFleetCard(c.id)))for(const who of ['A','B']){
  const now=1000,b=createMaglioReviewBattle({cardId:id,supports:true,supportModels:['C02','C03'],nowMs:now,waterCharacter:'active'});
  b.turn=who;const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts[0],index=b.sides[who].hand.indexOf(id);
  if(index<0)continue;
  const r=playImmediateFleetCard(b,who,index,{targetKind:target?'escort':'part',targetId:target?target.id:'weapons',partId:'weapons',nextEclipseTurn:1},now);
  if(!r.ok)continue; // conditional cards may legitimately reject this isolated fixture
  const selected=who==='A'?[{id,index}]:[],flow=fleetResolutionSequence(r.events,selected,b,r);
  const hits=fleetWeaponProjectiles(flow.ordinaryEvents).filter(s=>s.fires||s.defenseBlocked).length+flow.lightActions.filter(a=>a.hits?.length).length+flow.gravityActions.filter(a=>a.actualDamage!=null&&a.type!=='lock').length+flow.shadow.filter(a=>a.action==='hit').length;
  if(!hits)continue;active++;
  const pace=robotAttackPace(r.events,selected,flow);
  if(preservesOriginalComboEffect(id))assert.equal(pace,1,id);else if(pace>1)quick++;
 }
 assert.ok(active>0&&quick>0);
});
test('Actual Sonda and Martello pair remains at original speed',()=>{
 const id='weapon-designed-ionic-sonda-ionica',now=1000;
 const b=createMaglioReviewBattle({cardId:id,probeHammerMode:'combo',supports:true,nowMs:now});
 const selected=b.sides.A.hand.slice(0,2).map((id,index)=>({id,index}));assert.equal(selected.length,2);
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:true,targetKind:'escort',targetId:b.sides.B.escorts[0].id,partId:'weapons'},now);
 assert.ok(r.ok,r.reason);
 const flow=fleetResolutionSequence(r.events,selected,b,r);
 assert.equal(robotAttackPace(r.events,selected,flow),1);
});
