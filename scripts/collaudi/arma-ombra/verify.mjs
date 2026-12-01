import assert from 'node:assert/strict';
import {scenarios,createShadowScenario,shadowOrder} from './matches.js';
import {shadowActions,shadowVariants} from '../../../src/shadowBatchSpec.js';
import {resolvePreparedFleetTurn} from '../../../src/fleetNext/combat.js';
import {releaseFleetTurnAfterEffects} from '../../../src/fleetNext/turnPresentation.js';

const seen=new Set(),logs={};
for(const [name,plan] of Object.entries(scenarios)){
 let b=createShadowScenario(name,3000),now=3000;
 const steps=[];
 for(const entry of plan){
  const who=b.turn,enemy=who==='A'?'B':'A',order=shadowOrder(b,name);
  assert.ok(order.cards.every(i=>i>=0),'card missing '+name+' '+b.ply);
  const oldHp=structuredClone(b.sides);
  const r=resolvePreparedFleetTurn(b,who,order,now+=480);
  assert.ok(r.ok,r.reason);
  const actions=shadowActions(r.events);
  const ships=side=>[side.ships[0],...side.escorts];
  for(const a of actions){
   const ally=a.action==='heal',side=ally?who:enemy;
   if(a.action!=='hide'){
    const unit=s=>ships(s).find(t=>t.id===a.targetId)||(a.targetKind==='part'?s.ships[0]:null);
    const before=unit(oldHp[side])?.hp,after=unit(r.battle.sides[side])?.hp;
    assert.equal(after-before,ally?a.actualHealing:-a.actualDamage,'health delta '+name+' '+b.ply);
    if(a.variant.profile.nextBalanced===undefined)assert.equal(a.actualDamage,a.variant.damage);
   }
   seen.add(a.variant.file);
  }
  steps.push({ply:b.ply,who,card:entry.card,actions:actions.map(a=>({file:a.variant.file,action:a.action,stage:a.stage||1,
   actual:a.actualHealing??a.actualDamage,source:a.sourceTarget,target:a.targetId,nominal:a.nominalDamage,returnInfo:a.returnInfo?{correct:a.returnInfo.correct,delay:a.returnInfo.chosenDelay,guess:a.returnInfo.guess}:undefined,stored:a.storedHp}))});
  b=releaseFleetTurnAfterEffects(r.battle,now+=5000);
 }
 logs[name]=steps;
}
assert.equal(seen.size,23);
assert.equal(shadowVariants.length,23);
assert.deepEqual(logs.eclipse.flatMap(v=>v.actions).filter(a=>a.returnInfo).map(a=>[a.returnInfo.correct,a.actual]),[[true,38],[false,110],[false,165]]);
assert.deepEqual(logs.inversion.flatMap(v=>v.actions).map(a=>a.actual),[68,50,116]);
for(const [i,name] of ['drone-r','drone-e','drone-l'].entries()){
 const a=logs[name].flatMap(v=>v.actions);
 assert.deepEqual(a.filter(x=>x.file.startsWith('drone')).map(x=>x.stage),[1,2,3]);
 const heal=a.at(-1);assert.equal(heal.action,'heal');assert.equal(heal.stored,[72,120,174][i]);assert.equal(heal.actual,[35,58,88][i]);
}
console.log('Verified 23 variants, eight battle scenarios, both eclipse outcomes, and stored HP at all three rarities.');
