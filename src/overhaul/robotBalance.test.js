import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ROBOT_CATALOG,robotPlan,robotBalanceSummary,robotDurationTurns,robotRepeatReady,robotNominalForTurn,robotTurnDamage,robotCardTiming} from './robotBalance.js';
import {robotCardSvgOverride} from './robotCardText.js';
import {robotJobsForFx,robotVfxProfile,robotOffscreenOrigin,robotHapticPlan,robotSoundPlan} from './robotVfx.js';
import {cardTextBasePath} from '../cardTextAssets.js';
test('complete official catalogue and unique fantasy profiles',()=>{
 const p=ROBOT_CATALOG.map(c=>robotPlan(c.id)),s=robotBalanceSummary();
 assert.equal(p.length,310);assert.equal(s.families,101);assert.equal(s.extended,119);assert.equal(s.originalSingle,234);assert.equal(s.proposedSingle,115);
 assert.equal(new Set(p.map(q=>robotVfxProfile(q.cardId).visualSignature)).size,p.length);
 for(const q of p){
  assert.ok(q.durationTurns>=q.originalTurns);assert.ok(q.visualPackets>=1);
  assert.ok(robotHapticPlan(q.cardId,'impact').length);
  assert.equal(robotSoundPlan(q.cardId,'impact').key,q.cardId+':impact:0');
  assert.ok(robotOffscreenOrigin('A',robotVfxProfile(q.cardId)).y>800);
  assert.ok(robotOffscreenOrigin('B',robotVfxProfile(q.cardId)).y<0);
  if(q.reason==='protected-mechanics')assert.equal(q.originalTurns,q.durationTurns);
 }
});
test('two-turn nominal conservation, calendar and original saves',()=>{
 for(const c of ROBOT_CATALOG){const p=robotPlan(c.id);if(!p.enabled)continue;
  const raw=137, m={sourceCardId:c.id,deployedPly:3,untilPly:7};
  assert.equal(robotDurationTurns(c,p.originalTurns),2);
  assert.equal(robotRepeatReady(m,3,true),true);assert.equal(robotRepeatReady(m,4,false),false);
  assert.equal(robotRepeatReady(m,5,false),true);assert.equal(robotRepeatReady(m,7,false),false);
  assert.equal(robotNominalForTurn(m,3,raw)+robotNominalForTurn(m,5,raw),raw);
  assert.deepEqual(robotTurnDamage(raw,2),[69,68]);
  assert.equal(robotNominalForTurn({...m,untilPly:5},3,raw),raw);
  assert.equal(robotRepeatReady({...m,untilPly:5},5,false),false);
  assert.ok(cardTextBasePath(c.id));
  for(const l of ['it','en']){assert.ok(robotCardTiming(c.id,l).newDescription);assert.match(robotCardSvgOverride(c.id,l,'sample',{name:'TEST'}),/<text/);}
 }
});
test('visual packets share genuine impact without multiplying damage',()=>{
 const c=ROBOT_CATALOG.find(c=>robotPlan(c.id).visualPackets>1);
 const s={cardId:c.id,who:'A',targetKind:'mother',targetId:'mother',actualDamage:41,fires:true};
 const jobs=robotJobsForFx({nonce:1,weaponShots:[s]});
 assert.equal(jobs.length,robotPlan(c.id).visualPackets);assert.equal(jobs.reduce((n,j)=>n+j.actualDamage,0),41);
 assert.ok(jobs.every(j=>j.targetId==='mother'));assert.equal(new Set(jobs.map(j=>j.key)).size,jobs.length);
 assert.deepEqual(robotJobsForFx({weaponShots:[{...s,projectileEmitted:false}]}),[]);
});
import {createFleetNextBattle,resolveFleetNextTurn} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from '../fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
test('real engine events supply targets for both viewpoints',()=>{
 for(const who of ['A','B']){
 const id='weapon-base-ionic-01',b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0});
 b.turn=who;
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 b.sides[who].hand=[id];b.sides[who].energyPile=Array(8).fill('energy-ionic');b.sides[who].elementalCharges={ionic:8};
 const r=resolveFleetNextTurn(b,who,{cards:[0],pass:true},b.turnStartedAtMs+1000);assert.equal(r.ok,true,r.reason);
 const flow=fleetResolutionSequence(r.events,[{id,index:0}],b,r),shots=fleetWeaponProjectiles(flow.ordinaryEvents),jobs=robotJobsForFx({...flow,weaponShots:shots,shadowActions:flow.shadow});
 assert.ok(jobs.length);assert.ok(jobs.every(j=>j.who===who));assert.ok(jobs.every(j=>shots.some(s=>s.targetId===j.targetId)));
 }
});
test('actual rendered geometry parameters, audio and vibration plans are distinct, not merely IDs',()=>{
 const ids=ROBOT_CATALOG.map(c=>c.id),profiles=ids.map(id=>robotVfxProfile(id));
 const geometry=profiles.map(p=>[p.form,p.movement,p.impact,p.colors,p.size,p.segments,p.petals,p.spin,p.twist,p.trail,p.arcBend]);
 assert.equal(new Set(geometry.map(JSON.stringify)).size,310);
 const audio=ids.map(id=>Object.fromEntries(Object.entries(robotSoundPlan(id,'impact')).filter(([k])=>k!=='key')));
 assert.equal(new Set(audio.map(JSON.stringify)).size,310);
 const haptics=ids.map(id=>[robotHapticPlan(id,'launch'),robotHapticPlan(id,'impact'),robotHapticPlan(id,'impact',{blocked:true})]);
 assert.equal(new Set(haptics.map(JSON.stringify)).size,310);
});
