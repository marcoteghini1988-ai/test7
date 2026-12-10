import test from 'node:test';
import assert from 'node:assert/strict';
import {counterVisualSequence,COUNTER_FAMILIES,isCounterEvent} from './counterBattleVisuals.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {counterReviewBattle,COUNTER_REVIEW_CASES,counterReviewDefinition} from './counterReviewScenario.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';

test('Only authoritative public events can produce Counter visuals',()=>{
 const e={kind:'counter-effect',family:'D15',element:'shadow',phase:'prevent',action:'illusion-hit',targetId:'support-A'};
 const result=counterVisualSequence([{...e,privateTo:'A'},e,{...e,element:'metal'},{...e,kind:'made-up'}],123);
 assert.equal(result.actions.length,1);assert.equal(result.actions[0].at,123);
 assert.equal(result.actions[0].targetId,'support-A');
 assert.ok(result.durationMs>123);
});
test('Every family is distinct and sequential; no old replay timing changes without Counter events',()=>{
 const events=Object.entries(COUNTER_FAMILIES).map(([family,element])=>({kind:'counter-effect',family,element,phase:'activate',action:'activate',who:'A'}));
 assert.ok(events.every(isCounterEvent));
 const plain=fleetResolutionSequence([],[]);const flow=fleetResolutionSequence(events,[]);
 assert.equal(flow.counterActions.length,Object.keys(COUNTER_FAMILIES).length);
 assert.equal(flow.counterActions[0].at,plain.durationMs);
 for(let i=1;i<flow.counterActions.length;i++)assert.ok(flow.counterActions[i].at>=flow.counterActions[i-1].at+flow.counterActions[i-1].duration);
 assert.ok(flow.durationMs>=flow.counterActions.at(-1).at+flow.counterActions.at(-1).duration);
 assert.equal(plain.counterActions.length,0);
});
test('All Counter variants are activated or armed without exposing covered cards in the review fixture',()=>{
 for(const id of COUNTER_REVIEW_CASES){
  const b=counterReviewBattle(id,0),def=counterReviewDefinition(id);
  const order={cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons',counterSupportId:b.sides.A.escorts[0]?.id};
  const result=resolvePreparedFleetTurn(b,'A',order,1000);
  assert.ok(result.ok,id+': '+result.reason);
  const sequence=fleetResolutionSequence(result.events,[{id}],b,result);
  if(def.counterMode==='covered'){assert.ok(result.events.some(e=>e.kind==='trap-set'),id);assert.ok(!sequence.counterActions.some(e=>e.cardId===id),id);}else assert.ok(sequence.counterActions.some(e=>e.cardId===id&&e.family===def.counterFamily&&e.phase==='activate'),id);
  assert.ok(!sequence.counterActions.some(e=>e.secretReplica),id);
 }
});
test('Counter mitigation is synchronized with the corresponding real weapon contact',()=>{
 const e={kind:'counter-effect',family:'D11',element:'wind',phase:'prevent',action:'deflect',who:'A',attackCardId:'robot',amount:30};
 const s=counterVisualSequence([e],4200,[{cardId:'robot',who:'B',at:2950}]);
 assert.equal(s.actions[0].at,2950);
 assert.equal(s.actions[0].contact,2950);
});

test('Mixed activation and contact events never overwrite one another in the VFX lane',()=>{
 const events=[
  {kind:'counter-effect',family:'D06',element:'fire',phase:'activate',action:'activate',who:'A'},
  {kind:'counter-effect',family:'D11',element:'wind',phase:'prevent',action:'deflect',who:'A',attackCardId:'robot'},
  {kind:'counter-effect',family:'D10',element:'earth',phase:'prevent',action:'wall-damage',who:'A',attackCardId:'robot-2'},
 ];
 const s=counterVisualSequence(events,1000,[{cardId:'robot',who:'B',at:900},{cardId:'robot-2',who:'B',at:1400}]);
 for(let i=1;i<s.actions.length;i++)assert.ok(s.actions[i].at>=s.actions[i-1].at+s.actions[i-1].duration);
 assert.ok(s.durationMs>=s.actions.at(-1).at+s.actions.at(-1).duration);
});

test('A public Counter source has a readable reveal before the material reaction; hidden/private events do not',()=>{
 const e={kind:'counter-effect',family:'D15',element:'shadow',phase:'prevent',action:'illusion-hit',cardId:'counter-d15-l',who:'A',attackCardId:'robot'};
 const s=counterVisualSequence([e,{...e,privateTo:'A'}],2400,[{cardId:'robot',who:'B',at:1200}]);
 assert.equal(s.actions.length,1);
 const a=s.actions[0];assert.equal(a.at,1200);assert.equal(a.revealMs,1500);
 assert.equal(a.duration,a.revealMs+a.effectDuration);assert.equal(a.attackCardId,'robot');
 assert.ok(s.durationMs>=a.at+a.duration);
});
