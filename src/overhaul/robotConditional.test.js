import {test} from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {robotConditionalScenario,robotConditionalSummary} from './robotConditionalScenarios.js';
import {robotJobsForFx} from './robotVfx.js';
test('all 44 formerly no-hit cards produce true engine-timed visual jobs under legal conditions',()=>{
 const rows=JSON.parse(readFileSync(new URL('../../docs/overhaul-robot-vfx-audit.json',import.meta.url),'utf8')).rows.filter(r=>!r.jobs);
 assert.equal(rows.length,44);
 for(const row of rows){
  const scenario=robotConditionalScenario(row.id),summary=robotConditionalSummary(scenario);assert.ok(summary.ok,row.id+': '+summary.error);assert.ok(summary.jobs>0,row.id);
  for(const step of scenario.steps){
   for(const job of robotJobsForFx(step.fx)){
    assert.ok(job.targetId);assert.ok(job.contactMs>=job.startMs);
    assert.ok(step.result.events.some(e=>e.cardId===job.cardId||e.weaponContributors?.includes(job.cardId)||e.independentWeaponDetails?.some(d=>d.cardId===job.cardId)),job.cardId);
   }
  }
 }
});
import {robotStateJobsForFx} from './robotVfx.js';
test('real setup/activation states add local cues without invented hits',()=>{
 const ids=['weapon-design-20261126-radiant-replicatore-olografico','weapon-design-20261126-radiant-proiettore-olografico','weapon-design-20261126-gravity-massa-inerziale','weapon-design-20261126-gravity-implosore-singolarita','weapon-design-20261126-void-eclissi-quantistica'];
 for(const id of ids){
  const scenario=robotConditionalScenario(id),states=scenario.steps.flatMap(t=>robotStateJobsForFx(t.fx));assert.ok(states.length,id);
  for(const j of states){assert.equal(j.actualDamage,0);assert.equal(j.stateOnly,true);assert.equal(j.flightMs,0);assert.ok(['A','B'].includes(j.targetSide));}
 }
});
