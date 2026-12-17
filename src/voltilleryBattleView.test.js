import test from 'node:test';
import assert from 'node:assert/strict';
import {voltilleryBattleView,voltilleryEmitter} from './voltilleryBattleView.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {officialMachineModelPath} from './overhaul/officialMachineModels.js';

test('common Voltillery uses the two approved original battle views only',()=>{
 for(const [side,view] of [['player','rear'],['enemy','front']]){
  assert.equal(voltilleryBattleView('N00','Comune',side),view);
  assert.equal(motherMachineBattleArt('N00','Comune',side),'/assets/mother-machines/voltillery/common-'+view+'.png');
  for(const rarity of ['Rara','Epica','Leggendaria']){
   assert.equal(voltilleryBattleView('N00',rarity,side),undefined);
   assert.ok(officialMachineModelPath('mother','N00',rarity));
  }
  for(const id of ['C01','NPC-01-04','PB-01-04','trailforge'])assert.equal(voltilleryBattleView(id,'Comune',side),undefined);
 }
 assert.ok(officialMachineModelPath('support','N00','Comune'));
});
test('emission follows the loaded SVG and does not guess a point for other hulls',()=>{
 const image={getScreenCTM:()=>({a:.2,b:.01,c:-.01,d:.2,e:8,f:42})};
 const hull={dataset:{},querySelector:s=>s==='.fleet-ship-img[data-loaded="true"]'?image:null};
 assert.equal(voltilleryEmitter(hull),null);
 hull.dataset.voltilleryView='rear';
 assert.deepEqual(voltilleryEmitter(hull),{x:106.9,y:69});
 hull.dataset.voltilleryView='front';
 assert.deepEqual(voltilleryEmitter(hull),{x:100,y:207});
 hull.querySelector=()=>null;
 assert.equal(voltilleryEmitter(hull),null);
});
