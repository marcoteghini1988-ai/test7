import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,defenseSlotsAvailable,defenseCapacityReason,resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {FUSION_DENIAL_TRAP} from './fleetNext/rules.js';
import {projectFleetSlots} from './fleetNext/battlePresentation.js';
import {restoreStrategyStates} from './fleetNext/strategyEffects.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
const battle=()=>createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Epica',raritaB:'Epica',
 supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,
 newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:0,seed:17});
const entry=(id,hidden)=>({id,hidden,source:id,untilPly:null});
test('Each player shares two Counter slots in every combination',()=>{
 for(const who of ['A','B'])for(const modes of [[true,true],[false,false],[true,false]]){
  const b=battle(),side=b.sides[who];side.defenses=[];
  assert.equal(defenseSlotsAvailable(side,b.ply,'trap'),2);
  assert.equal(defenseCapacityReason(side,[{},{}],b.ply),'');
  side.defenses=[entry('first',modes[0])];
  assert.equal(defenseCapacityReason(side,1,b.ply,'defense'),'');
  assert.equal(defenseCapacityReason(side,1,b.ply,'trap'),'');
  side.defenses.push(entry('second',modes[1]));
  assert.equal(defenseSlotsAvailable(side,b.ply),0);
  assert.match(defenseCapacityReason(side,1,b.ply),/Counter/);
  const publicSlots=projectFleetSlots(side,[],who,who==='A'?'B':'A').slice(1,3);
  assert.equal(publicSlots.filter(Boolean).length,2);
  assert.equal(publicSlots.filter(s=>s.hidden).length,modes.filter(Boolean).length);
  for(const s of publicSlots)if(s.hidden)assert.equal('id' in s,false);
 }
});
test('An official eligible trap may occupy the other shared slot',()=>{
 const b=battle();const side=b.sides.A;
 side.defenses=[entry('existing-covered',true)];
 side.hand=[FUSION_DENIAL_TRAP.id];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},1000);
 assert.equal(r.ok,true,r.reason);
 assert.equal(r.battle.sides.A.defenses.filter(d=>d.hidden).length,2);
 assert.equal(defenseSlotsAvailable(r.battle.sides.A,r.battle.ply),0);
});
test('A returning suspension uses the free Counter slot without evicting an active card',()=>{
 const b=battle(),side=b.sides.A;
 side.defenses=[entry('still-active',false)];
 side.strategySuspensions=[{zone:'defense',cards:[entry('returning',false)],returnAtPly:b.ply,suspendedAtPly:b.ply-2}];
 restoreStrategyStates(b,'A');
 assert.deepEqual(side.defenses.map(d=>d.id),['still-active','returning']);
});
test('A returning suspension does not create a third Counter',()=>{
 const b=battle(),side=b.sides.A;
 side.defenses=[entry('old',true),entry('new',false)];
 side.strategySuspensions=[{zone:'defense',cards:[entry('returning',false)],returnAtPly:b.ply,suspendedAtPly:b.ply-2}];
 restoreStrategyStates(b,'A');
 assert.deepEqual(side.defenses.map(d=>d.id),['old','returning']);
 assert.ok(side.discard.includes('new'));
});
