import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guardianComboFamily,guardianComboPlan,guardianComboFrame,guardianComboDuration,GUARDIAN_COMBO_IDS,GRAVITY_ECHO_ID} from './guardianComboPresentation.js';
const event=(id,who='A')=>({kind:'guardian-combo',who,targetSide:who==='A'?'B':'A',cardId:id,summons:guardianComboFamily(id).modelIds.map(id=>({id,element:id===GRAVITY_ECHO_ID?'gravity':'other'})),nominalDamage:400,damage:100});
for(const [key,id] of Object.entries(GUARDIAN_COMBO_IDS))test(`${key}: exact independent echoes and one mirrored contact`,()=>{
 const pa=guardianComboPlan(event(id,'A')),pb=guardianComboPlan(event(id,'B'));
 assert.equal(pa.summons.length,key==='convergence'?10:3);
 assert.deepEqual(pa.summons.map(s=>s.id),event(id).summons.map(s=>s.id));
 for(let i=0;i<pa.summons.length;i++){
  const a=pa.summons[i],b=pb.summons[i];assert.equal(a.hold[0],b.hold[0]);assert.equal(a.hold[1]+b.hold[1],800);
  assert.ok(a.gravity?a.modelPath===null:a.modelPath.endsWith(a.id+'-Leggendaria.glb'));
 }
 const summon=guardianComboFrame(pa,.38);assert.ok(summon.models.every(m=>m.opacity>.98));
 assert.equal(summon.phase,'charge');
 const a=guardianComboFrame(pa,.82),b=guardianComboFrame(pb,.82);
 assert.equal(a.shots.length,b.shots.length);assert.equal(a.impact,b.impact);
 assert.ok(a.models.every(m=>m.opacity>.98));assert.ok(a.cardOpacity>.9);
 assert.equal(guardianComboDuration(event(id)),key==='convergence'?8200:6200);
 const flight=guardianComboFrame(pa,.65),reverse=guardianComboFrame(pb,.65);
 assert.equal(flight.shots.filter(s=>s.active).length,pa.summons.length);
 assert.equal(new Set(flight.shots.map(s=>s.effect)).size,pa.summons.length);
 assert.equal(new Set(flight.shots.map(s=>s.origin.join(','))).size,pa.summons.length);
 for(let i=0;i<flight.shots.length;i++){
  assert.deepEqual(flight.shots[i].origin,[flight.models[i].x,flight.models[i].y]);
  assert.equal(flight.models[i].x,pa.summons[i].hold[0]);
  assert.ok(Math.abs(flight.models[i].y+reverse.models[i].y-800)<1e-8);
 }
 assert.ok(guardianComboFrame(pa,.79).shots.every(s=>!s.active&&Math.abs(s.x-pa.target[0])<1e-8&&Math.abs(s.y-pa.target[1])<1e-8));
 assert.ok(guardianComboFrame(pa,.98).models.every(m=>m.opacity<.05));
 const mirrored=guardianComboPlan(event(id,'A'),'B');assert.equal(mirrored.actorNear,false);
});
