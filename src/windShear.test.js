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
function play(b){
 const result=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},100);
 assert.ok(result.ok,result.reason);
 return result;
}
test('Wind Shear on either player’s Terrain, all rarities, duration unchanged',()=>{
 for(const who of ['A','B'])for(const [grade,seconds] of Object.entries({Comune:5,Rara:10,Epica:15,Leggendaria:20})){
  const b=setup(who,grade),victim=who==='A'?'B':'A';
  const r=play(b);
  b.sides[who].escorts[0].disabledUntilPly=2;
  const control=play(b);
  assert.deepEqual(r.battle.terrain,control.battle.terrain);
  assert.equal(r.events.find(e=>e.kind==='support-wind-shear')?.extraSeconds,seconds);
  const timer=x=>x.battle.sides[victim].componentTimers.command.remainingSeconds;
  assert.equal(timer(control)-timer(r),seconds);
  const next=resolveFleetNextTurn(r.battle,'B',{cards:[],pass:true},200);
  assert.ok(next.ok,next.reason);
  assert.ok(!next.events.some(e=>e.kind==='support-wind-shear'));
 }
});
test('Terrain replay counts. A second activation on the same ply does not',()=>{
 const b=setup('A','Epica');
 b.sides.A.hand=['strategy-27'];b.sides.A.discard=[terrain];
 const r=play(b);
 assert.equal(r.events.find(x=>x.kind==='support-wind-shear')?.extraSeconds,15);
 const before=r.battle.sides.B.componentTimers.command.remainingSeconds;
 r.battle.ply=b.ply;
 applyWindShear(r.battle,[],()=>assert.fail(),()=>assert.fail());
 assert.equal(r.battle.sides.B.componentTimers.command.remainingSeconds,before);
});
test('Copies add their cuts and a depleted Control Unit stops at zero',()=>{
 const b=setup('A','Comune'),s=b.sides.A;
 s.escorts.push({...s.escorts[0],id:'second',slot:1});
 Object.assign(b.sides.B.componentTimers.command,{remainingSeconds:8,initialSeconds:8});
 const r=play(b);
 assert.equal(r.events.find(e=>e.kind==='support-wind-shear').extraSeconds,8);
 assert.equal(r.battle.sides.B.componentTimers.command.expired,true);
});
