import test from 'node:test';
import assert from 'node:assert/strict';
import {motherPanelData} from './motherPanelData.js';
import {initializeStrategicComponentTimers} from './fleetNext/componentTimerPacing.js';
import {GENERATOR_ATTACK_THRESHOLDS} from './fleetNext/motherGeneratorBalance.js';
import {SHIP_PROGRESSION_IDS} from './fleetNext/progression.js';

test('mother panel shows only the three timed systems and both energy thresholds',()=>{
 for(const id of SHIP_PROGRESSION_IDS){
  const side={ships:[{id}]};
  initializeStrategicComponentTimers(side);
  for(const locale of ['en','it']){
   const {components,shots}=motherPanelData(id,locale);
   assert.deepEqual(components.map(c=>c.id),['bridge','weapons','command']);
   assert.deepEqual(components.map(c=>c.label),locale==='it'?
    ['Plancia','Arsenale','Centralina']:['Bridge','Arsenal','Control Unit']);
   for(const c of components)assert.equal(c.value,side.componentTimers[c.id].initialSeconds+' s');
   assert.deepEqual(shots.map(s=>s.id),['quick','heavy']);
   for(const shot of shots)assert.equal(shot.cost,GENERATOR_ATTACK_THRESHOLDS[shot.id]+
    (locale==='it'?' carte Energia':' Energy cards'));
  }
 }
 assert.deepEqual(motherPanelData('E02').components.map(c=>c.value),['185 s','210 s','167 s']);
});
