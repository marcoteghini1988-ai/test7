import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {applyWindShear} from './fleetNext/supportAbilities.js';

const terrain='ET-PLASMA-ATT-C';
function setup(who,rarita){
 const scythe={supportId:'support-model-c04',instanceId:'mantis',rarita,slot:0};
 const b=createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:[],deckB:[],supportRosterA:who==='A'?[scythe]:[],supportRosterB:who==='B'?[scythe]:[],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
 b.sides.A.hand=[terrain];
 return b;
}
function next(b,cards=[]){
 const result=resolveFleetNextTurn(b,b.turn,{cards,pass:true},100*(b.ply+1));
 assert.ok(result.ok,result.reason);
 return result;
}
const cuts=events=>events.filter(e=>e.kind==='support-wind-shear').map(e=>[e.who,e.extraSeconds]);
test('Wind Shear fires only at the start of each owner turn, including the opener, without Terrain',()=>{
 for(const who of ['A','B'])for(const [grade,n] of Object.entries({Comune:5,Rara:10,Epica:15,Leggendaria:20})){
  const b=setup(who,grade),expected=[[who,n]];
  const timer=b.sides.B.componentTimers.command;
  assert.deepEqual(cuts(b.log),who==='A'?expected:[]);
  assert.equal(timer.initialSeconds-timer.remainingSeconds,who==='A'?n:0);
  let state=b;
  for(let i=0;i<3;i++){
   const {battle,events}=next(state);
   assert.deepEqual(cuts(events),battle.turn===who?expected:[]);
   applyWindShear(battle,[],()=>assert.fail(),()=>assert.fail());
   state=battle;
  }
 }
});
test('Playing or replaying Terrain never grants another cut',()=>{
 for(const id of [terrain,'strategy-27']){
  const b=setup('A','Epica');
  b.sides.A.hand=[id];b.sides.A.discard=[terrain];
  const result=next(b,[0]);
  assert.ok(result.battle.terrain);
  assert.deepEqual(cuts(result.events),[]);
  assert.equal(result.battle.sides.B.nextCommandExtraSeconds,15);
  assert.deepEqual(cuts(next(result.battle).events),[['A',15]]);
 }
});
test('Disabled or destroyed supports do not trigger',()=>{
 for(const change of [{disabledUntilPly:10},{hp:0}]){
  const b=setup('B','Leggendaria');
  Object.assign(b.sides.B.escorts[0],change);
  assert.deepEqual(cuts(next(b).events),[]);
 }
});
test('Copies add their cuts and a depleted Control Unit stops at zero',()=>{
 const b=setup('B','Comune'),s=b.sides.B;
 s.escorts.push({...s.escorts[0],id:'second',slot:1});
 const normal=next(b);
 assert.deepEqual(cuts(normal.events),[['B',10]]);
 const spent=normal.battle.sides.A.componentElapsedSeconds;
 Object.assign(b.sides.A.componentTimers.command,{remainingSeconds:spent+8,initialSeconds:spent+8});
 const r=next(b);
 assert.deepEqual(cuts(r.events),[['B',8]]);
 assert.equal(r.battle.sides.A.componentTimers.command.expired,true);
 assert.equal(r.battle.sides.A.componentTimers.command.remainingSeconds,0);
});

test('All four Scythe grades have their own card, front and rear views',async()=>{
 const {existsSync}=await import('node:fs');
 const {scytheArt}=await import('./fleetNext/windShear.js');
 const {escortArtwork,fusedEscortArtwork}=await import('./fleetBattleModels.js');
 for(const grade of ['Comune','Rara','Epica','Leggendaria']){
  const e=setup('A',grade).sides.A.escorts[0];
  for(const view of ['base','front','rear'])assert.ok(existsSync('public'+scytheArt(grade,view)));
  assert.equal(escortArtwork(e,'player'),scytheArt(grade,'rear'));
  assert.equal(escortArtwork(e,'enemy'),scytheArt(grade,'front'));
 }
 const fused={shipModelId:'N00',fused:true,fusionModelIds:['N00','C04']};
 assert.equal(fusedEscortArtwork(fused,'player'),scytheArt('Leggendaria','rear'));
});
