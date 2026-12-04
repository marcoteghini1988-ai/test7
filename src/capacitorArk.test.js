import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,fuseIndependentSupportWithShip} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {arkArt} from './fleetNext/capacitorArk.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {describeEscortEffect} from './fleetNext/simpleEffects.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const u=(id,slot=0)=>({supportId:'support-model-'+id,rarita:'Leggendaria',slot,instanceId:id});
function battle(){
 return createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill('energy-ionic'),deckB:Array(16).fill('energy-ionic'),supportRosterA:[u('l04')],
  supportRosterB:[u('l01'),u('e03',1)],newGeneratorCombat:true,strategicNoDeterioration:true,
  mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
}
function pass(b){
 const result=resolveFleetNextTurn(b,b.turn,{cards:[],pass:true},(b.ply+1)*1000);
 assert.ok(result.ok,result.reason);return result;
}
test('Capacitor Ark has its own Water support art including fusion',()=>{
 const b=battle(),e=b.sides.A.escorts[0],d=supportDefinition(e.catalogSupportId);
 assert.equal(e.maxHp,180);assert.equal(e.element,'refrigerant');assert.equal(d.visualPlaceholder,false);
 for(const view of ['base','rear','front'])assert.ok(existsSync('public'+arkArt(d.rarita,view)));
 const f=fuseIndependentSupportWithShip(b.sides.B,'L04',0,0);
 assert.ok(f.ok,f.reason);
 for(const [side,v] of [['player','rear'],['enemy','front']]){
  assert.equal(escortArtwork(e,side),arkArt(d.rarita,v));
  assert.equal(fusedEscortArtwork(f.fused,side),arkArt(d.rarita,v));
 }
});
test('Six turns of passing: two discharges, all targets, no Energy cost',()=>{
 let b=battle();
 chargeElementalEnergy(b.sides.A,'ionic');
 for(let i=1;i<=11;i++){
  const r=pass(b);b=r.battle;
  const turns=Math.ceil(i/2),shots=Math.floor(turns/3),e=b.sides.A.escorts[0];
  assert.equal(e.supportCharge,turns%3);
  assert.ok(describeEscortEffect(e).includes('Cariche accumulate '+(turns%3)+'/3'));
  assert.equal(r.events.filter(x=>x.kind==='support-lightning').length,i===5||i===11?1:0);
  assert.deepEqual(b.sides.A.energyPile,['energy-ionic']);
  assert.equal(b.sides.B.ships[0].hp,1000-23*shots);
  for(const target of b.sides.B.escorts)assert.equal(target.hp,180-8*shots);
 }
});
test('An inactive Ark keeps its two charges without discharging',()=>{
 const b=battle(),e=b.sides.A.escorts[0];
 e.supportCharge=2;e.disabledUntilPly=10;
 const r=pass(b);
 assert.equal(r.battle.sides.A.escorts[0].supportCharge,2);
 assert.ok(!r.events.some(x=>x.kind==='support-lightning'));
});
