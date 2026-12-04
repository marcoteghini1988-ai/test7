import {test} from 'node:test';import assert from 'node:assert/strict';
import {ROBOT_CATALOG,robotPlan,robotTurnDamage} from './robotBalance.js';
import {robotIndependentHitProposal,robotIndependentHitParts} from './robotHitPlan.js';
test('independent hits only in limited simple subset and conserve HP before defence',()=>{
 const pilot=ROBOT_CATALOG.filter(c=>robotIndependentHitProposal(c.id));assert.equal(pilot.length,20);
 for(const c of pilot){
  const p=robotPlan(c.id),q=robotIndependentHitProposal(c.id),nominal=robotTurnDamage(p.originalBaseDamage,2);
  for(const raw of nominal)for(const pow of [raw,1,raw*2,0]){
   const hits=robotIndependentHitParts(c.id,raw,pow);assert.equal(hits.reduce((n,h)=>n+h.nominalDamage,0),raw);assert.equal(hits.reduce((n,h)=>n+h.appliedPower,0),pow);assert.ok(hits.length<=q.plannedCount);if(pow>1)assert.ok(hits.every(h=>h.nominalDamage>0&&h.appliedPower>0));
  }
 }
});
test('protected and unchanged cards do not acquire new independent checks',()=>{
 for(const c of ROBOT_CATALOG.filter(c=>!robotIndependentHitProposal(c.id)))assert.equal(robotIndependentHitParts(c.id,44,53).length,1);
});
import {robotCardSvgOverride} from './robotCardText.js';
import {robotIndependentLocalizedOverride} from './robotHitPlan.js';
test('optional matching text distinguishes genuine hits from decorative packets',()=>{
 const id='weapon-base-mineral-01';
 assert.doesNotMatch(robotCardSvgOverride(id,'en','sample',{name:'MINERAL'}),/REAL HITS/);
 assert.match(robotCardSvgOverride(id,'en','sample',{name:'MINERAL'},{independentHits:true}),/2 REAL HITS/);
 assert.match(robotIndependentLocalizedOverride(id,'it',{description:'Testo'},true).description,/colpi reali indipendenti/);
});
