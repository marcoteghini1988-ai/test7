import {test} from 'node:test';import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {SUPPORT_CATALOG} from '../fleetNext/supportCatalog.js';
import {ROBOT_CATALOG,robotPlan} from './robotBalance.js';
import {robotIndependentHitProposal} from './robotHitPlan.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
import {robotJobsForFx} from './robotVfx.js';
import {stageRemainderEntry} from './counterRemainderRules.js';
const hasPilot=Boolean(createFleetNextBattle({robotIndependentHits:true,robotAttackOverhaul:true,ruleset:HP_SYNC_RULESET}).robotIndependentHits);
function battle(id,{pilot=false,guard=false,block=false,counter=false}={}){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],
 supportRosterB:guard?[{supportId:SUPPORT_CATALOG[0].id,instanceId:'pilot-guard',slot:0,rarita:'Comune'}]:[],
 mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0,robotAttackOverhaul:true,newGeneratorCombat:true,strategicNoDeterioration:true,robotIndependentHits:pilot});
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 b.sides.A.hand=[id];
 if(counter){b.sides.B.defenses=[stageRemainderEntry('counter-t02-l','pilot-t02','B',-1)];b.sides.B.defenseSlots=['counter-t02-l'];}
 if(block)b.sides.B.protections=[{source:'pilot-defense',id:'gen-217',kind:'protect',target:'part',partId:'weapons',remaining:1,untilPly:100,placedPly:-2}];
 if(guard){const e=b.sides.B.escorts[0];e.hp=1;e.maxHp=100;e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 return b;
}
function run(id,opts){const b=battle(id,opts),r=resolveFleetNextTurn(b,'A',{pass:true,cards:[0]},b.turnStartedAtMs+1000);assert.equal(r.ok,true,r.reason);return r;}
const pilotEvent=(r,id)=>r.events.find(e=>e.cardId===id&&e.independentOverhaul===true&&e.kind==='weapon-multi-shot');
test('true pilot engine checks total nominal damage and genuine separate hits for all editions',{skip:!hasPilot&&'Awaiting controlled engine branch integration'},()=>{
 for(const c of ROBOT_CATALOG.filter(c=>robotIndependentHitProposal(c.id))){
  const baseline=run(c.id,{}).events.find(e=>e.kind==='weapon-base-shot'&&e.cardId===c.id);
  const result=run(c.id,{pilot:true}),real=pilotEvent(result,c.id);assert.ok(real,c.id);
  assert.equal(real.impacts.length,robotIndependentHitProposal(c.id).plannedCount);
  assert.equal(real.impacts.reduce((n,h)=>n+h.nominalDamage,0),baseline.nominalDamage);
  assert.equal(real.impacts.reduce((n,h)=>n+h.appliedPower,0),baseline.appliedPower);
  assert.equal(result.events.filter(e=>e.cardId===c.id&&e.kind==='weapon-base-shot').length,0);
  const shots=fleetWeaponProjectiles(result.events),jobs=robotJobsForFx({weaponShots:shots});
  assert.equal(jobs.filter(j=>j.cardId===c.id).length,real.impacts.filter(h=>h.projectileEmitted).length);
 }
});
test('a single-hit defence blocks exactly one pilot hit, other hits survive',{skip:!hasPilot&&'Awaiting controlled engine branch integration'},()=>{
 const id='weapon-base-mineral-01',r=run(id,{pilot:true,block:true}),e=pilotEvent(r,id);
 assert.ok(e);assert.equal(e.impacts.filter(h=>h.defenseBlocked).length,1);
 assert.ok(e.impacts.some(h=>h.actualDamage>0));
 assert.equal(r.battle.sides.B.protections.filter(p=>p.source==='pilot-defense').length,0);
});
test('pilot chooses an operational target after destroying the first guard',{skip:!hasPilot&&'Awaiting controlled engine branch integration'},()=>{
 const id='weapon-base-mineral-01-rarity-l',r=run(id,{pilot:true,guard:true}),e=pilotEvent(r,id);assert.ok(e);
 assert.ok(e.impacts[0].targetId.includes('pilot-guard'));assert.equal(r.battle.sides.B.escorts[0].hp,0);
 assert.ok(e.impacts.some(h=>h.targetKind==='part'&&h.targetId==='weapons'&&h.actualDamage>0));
});

test('official legendary T02 Counter consumes only the first independent contact',{skip:!hasPilot&&'Awaiting controlled engine branch integration'},()=>{
 const id='weapon-base-mineral-01-rarity-l',r=run(id,{pilot:true,counter:true}),e=pilotEvent(r,id);
 const reveals=r.events.filter(x=>x.kind==='counter-effect'&&x.family==='T02'&&x.action==='first-absorption');
 assert.equal(reveals.length,1);assert.equal(e.impacts[0].actualDamage,0);assert.equal(e.impacts[0].defenseBlocked,true);
 assert.equal(e.impacts.filter(h=>h.actualDamage>0).length,e.impacts.length-1);
 assert.equal(r.battle.sides.B.defenses.some(d=>d.id==='counter-t02-l'),false);
 assert.equal(r.battle.sides.B.discard.filter(c=>c==='counter-t02-l').length,1);
});
