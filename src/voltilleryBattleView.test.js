import test from 'node:test';
import assert from 'node:assert/strict';
import {voltilleryBattleView,voltilleryEmitter} from './voltilleryBattleView.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {officialMachineModelPath} from './overhaul/officialMachineModels.js';

test('Voltillery uses directional fallbacks at all tiers',()=>{
 for(const [side,view] of [['player','rear'],['enemy','front']]){
  assert.equal(voltilleryBattleView('N00','Comune',side),view);
  assert.equal(motherMachineBattleArt('N00','Comune',side),'/assets/mother-machines/voltillery/common-'+view+'.png');
  for(const rarity of ['Rara','Epica','Leggendaria']){
   assert.equal(voltilleryBattleView('N00',rarity,side),view);
   assert.ok(officialMachineModelPath('mother','N00',rarity));
  }
  for(const id of ['C01','NPC-01-04','PB-01-04','trailforge'])assert.equal(voltilleryBattleView(id,'Comune',side),undefined);
 }
 assert.ok(officialMachineModelPath('support','N00','Comune'));
});
test('emission follows the loaded SVG and does not guess a point for other hulls',()=>{
 const image={getScreenCTM:()=>({a:.2,b:.01,c:-.01,d:.2,e:8,f:42})};
 const hull={dataset:{},querySelector:s=>s==='.fleet-ship-img'?image:null};
 assert.equal(voltilleryEmitter(hull),null);
 hull.dataset.voltilleryView='rear';
 assert.deepEqual(voltilleryEmitter(hull),{x:105.95,y:88});
 hull.dataset.voltilleryView='front';
 assert.deepEqual(voltilleryEmitter(hull),{x:104.55,y:116});
 hull.querySelector=s=>s.includes('canvas')?{getBoundingClientRect:()=>({left:0,top:0,width:300,height:200})}:null;
 assert.deepEqual(voltilleryEmitter(hull),{x:150,y:76});
 hull.dataset.voltilleryView='rear';
 assert.deepEqual(voltilleryEmitter(hull),{x:150,y:52});
 hull.querySelector=()=>null;
 assert.equal(voltilleryEmitter(hull),null);
});
