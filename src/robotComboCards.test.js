import test from 'node:test';
import assert from 'node:assert/strict';
import {ROBOT_COMBO_PAIRS,ROBOT_COMBO_CARDS,ROBOT_COMBO_BY_ID,planRobotCombo} from './fleetNext/robotComboCards.js';
test('40 distinct combo cards and equal rarity pairs',()=>{
 assert.equal(ROBOT_COMBO_CARDS.length,40);
 assert.equal(ROBOT_COMBO_PAIRS.length,20);
 for(const p of ROBOT_COMBO_PAIRS){
  const [a,b]=p.cards;
  assert.notEqual(a.elementId,b.elementId);
  assert.equal(ROBOT_COMBO_BY_ID[a.id].comboMateId,b.id);
  assert.equal(ROBOT_COMBO_BY_ID[b.id].comboMateId,a.id);
  assert.equal(ROBOT_COMBO_BY_ID[a.id].rarita,ROBOT_COMBO_BY_ID[b.id].rarita);
 }
});
for(const p of ROBOT_COMBO_PAIRS)for(const a of p.cards){
 const b=p.cards.find(c=>c.id!==a.id);
 test(a.id+' standalone, matched and Counter-suppressed',()=>{
  const solo=planRobotCombo(a.id);
  const paired=planRobotCombo(a.id,[b.id],{pairedAction:true});
  const blocked=planRobotCombo(a.id,[b.id],{pairedAction:true,suppressed:true});
  assert.equal(paired.ok,true);assert.equal(paired.combo,true);assert.equal(paired.comboDamage,p.damage);
  assert.equal(blocked.combo,false);assert.equal(blocked.comboDamage,0);
  if(p.mode==='synergy'){
   assert.equal(solo.ok,true);assert.equal(solo.soloDamage,a.soloDamage);
   assert.equal(blocked.soloDamage,a.soloDamage);
  }else{
   assert.equal(solo.ok,false);assert.equal(paired.soloDamage,0);
   assert.equal(planRobotCombo(a.id,[b.id],{pairedAction:true,availablePlays:1}).ok,false);
   assert.equal(planRobotCombo(a.id,[b.id],{pairedAction:true,availableSlots:1}).ok,false);
   assert.equal(planRobotCombo(a.id,[b.id],{pairedAction:false}).ok,false);
  }
 });
}
