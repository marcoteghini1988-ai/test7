import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetBattleCameraAngle as angle,fleetBattlePitch as pitch} from './fleet3dMotion.js';
import {campaignEncounterMother} from './overhaul/campaignEncounterMothers.js';
import {PREBOSS_CARDS} from './overhaul/prebossCatalog.js';
import {OFFICIAL_MOTHER_IDS} from './fleetNext/officialMotherIds.js';
import {motherMachineBattleArt} from './motherMachineArt.js';

test('Fulmine 1 uses the Rover mesh heading, independent of the historical encounter ID',()=>{
 const rover=campaignEncounterMother(1,1);
 assert.equal(rover.id,'NPC-01-01');
 assert.equal(rover.cardId,'PB-01-04');
 assert.equal(rover.modelId,'NPC-01-04');
 assert.equal(angle('enemy','mother',rover.modelId),-48*Math.PI/180);
 assert.equal(angle('player','mother',rover.modelId),Math.PI-48*Math.PI/180);
 assert.equal(angle('enemy','mother',rover.id),0);
});
test('opposite views, no change to supports, detail views or already aligned machines',()=>{
 let changed=0;
 for(const {modelId} of PREBOSS_CARDS){
  const front=angle('enemy','mother',modelId);
  assert.ok(Math.abs(angle('player','mother',modelId)-front-Math.PI)<1e-10);
  if(front!==0)changed++;
  assert.equal(angle('player','support',modelId),Math.PI);
  assert.equal(angle('enemy','mother',modelId,true),0);
 }
 assert.equal(changed,14);
 for(const id of [...OFFICIAL_MOTHER_IDS,'NPC-01-03']){
  assert.equal(angle('player','mother',id),Math.PI);
  assert.equal(angle('enemy','mother',id),0);
 }
});
test('2D art always uses the original side, never a rotated front',()=>{
 for(const id of ['C02','R01','L04']){
  assert.match(motherMachineBattleArt(id,'Leggendaria','player'),/-rear\.png$/);
  assert.match(motherMachineBattleArt(id,'Leggendaria','enemy'),/-front\.png$/);
 }
});

test('broadside artwork of the sail, kite and rotor uses level views only in battle',()=>{
 const level=['NPC-04-04','NPC-09-04','NPC-09-08'];
 for(const id of level){
  assert.equal(angle('enemy','mother',id),0);
  assert.equal(angle('player','mother',id),Math.PI);
 }
 for(const id of [...PREBOSS_CARDS.map(c=>c.modelId),...OFFICIAL_MOTHER_IDS]){
  for(const airborne of [true,false]){
   assert.equal(pitch('mother',id,airborne),level.includes(id)?0:(airborne?.43:.31));
   assert.equal(pitch('mother',id,airborne,true),airborne?.43:.31);
   assert.equal(pitch('support',id,airborne),airborne?.24:.31);
  }
 }
});
