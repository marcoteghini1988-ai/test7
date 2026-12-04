import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,fuseIndependentSupportWithShip} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {phoenixArt,phoenixLines} from './fleetNext/energyPhoenix.js';
import {chargeElementalEnergy,spendElementalEnergy} from './fleetNext/elementalAbilities.js';
import {settleIndependentSupportDamage} from './fleetNext/supportAbilities.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const id='support-model-e03';
function battle(r){
 const b=createFleetNextBattle({shipA:'L04',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill('energy-ionic'),deckB:Array(16).fill('energy-ionic'),
  supportRosterA:[{supportId:'support-model-l01',rarita:'Leggendaria',slot:0,instanceId:'a'}],
  supportRosterB:[{supportId:id,rarita:r,slot:0,instanceId:'b'}],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
 for(let i=0;i<2;i++)chargeElementalEnergy(b.sides.A,b.sides.A.ships[0].element);
 return b;
}
for(const [r,hp,n] of [['Epica',130,2],['Leggendaria',180,4]]){
 test(r+' Phoenix: collection, lethal shot, physical cards, revival and spending',()=>{
  const b=battle(r),s=b.sides.B,e=s.escorts[0],el=s.ships[0].element,card='energy-'+el;
  assert.equal(e.maxHp,hp);assert.equal(e.element,'plasma');assert.notEqual(el,e.element);
  assert.equal(supportDefinition(id).visualPlaceholder,false);
  for(const v of ['base','front','rear'])assert.ok(existsSync('public'+phoenixArt(r,v)));
  assert.equal(escortArtwork(e,'enemy'),phoenixArt(r,'front'));
  assert.equal(escortArtwork(e,'player'),phoenixArt(r,'rear'));
  for(const it of [false,true])assert.ok(phoenixLines(r,it)[1].includes(' '+n+' '));
  chargeElementalEnergy(s,el,card+'-e');
  e.hp=1;
  const result=resolveFleetNextTurn(b,'A',{cards:[],activateElemental:true,targetKind:'escort',targetId:e.id},100);
  assert.ok(result.ok,result.reason);
  const after=result.battle.sides.B,dead=after.escorts[0];
  assert.ok(dead.destroyed);
  assert.equal(result.events.find(x=>x.skillId==='death-energy').charge,n);
  assert.equal(after.elementalCharges[el],n+3);
  assert.deepEqual(after.energyPile.slice(1),Array(n).fill(card));
  dead.hp=10;dead.destroyed=false;dead.supportDeathResolved=false;
  settleIndependentSupportDamage(result.battle);
  dead.hp=0;settleIndependentSupportDamage(result.battle);
  assert.equal(after.elementalCharges[el],n+3);
  assert.ok(spendElementalEnergy(after,el,n+3));
  assert.deepEqual(after.discard.slice(-n),Array(n).fill(card));
  assert.equal(after.energyPile.length,0);
 });
}
test('Legendary Phoenix as fusion partner converts on voluntary sacrifice',()=>{
 const b=battle('Epica'),s=b.sides.A;
 const f=fuseIndependentSupportWithShip(s,'E03',0,0);
 assert.ok(f.ok,f.reason);
 assert.equal(fusedEscortArtwork(f.fused,'player'),phoenixArt('Leggendaria','rear'));
 const result=resolveFleetNextTurn(b,'A',{cards:[],targetKind:'escort',targetId:b.sides.B.escorts[0].id,sacrificeEscortId:f.fused.id},100);
 assert.ok(result.ok,result.reason);
 assert.equal(result.events.find(x=>x.skillId==='death-energy').charge,4);
 assert.deepEqual(result.battle.sides.A.energyPile.slice(-4),Array(4).fill('energy-'+s.ships[0].element));
});
