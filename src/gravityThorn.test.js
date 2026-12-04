import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,advanceFleetCombatTime} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {describeEscortEffect} from './fleetNext/simpleEffects.js';
import {thornArt} from './fleetNext/gravityThorn.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const unit=(id,slot=0)=>({supportId:'support-model-'+id,rarita:'Leggendaria',slot,instanceId:id});
function battle(){
 return createFleetNextBattle({shipA:'R02',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill('energy-ionic'),deckB:Array(16).fill('energy-ionic'),
  supportRosterA:[unit('l01'),unit('e03',1)],supportRosterB:[unit('l02')],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
}
test('Legendary Gravity Thorn has both battlefield views, also in fusion',()=>{
 const e=battle().sides.B.escorts[0],d=supportDefinition(e.catalogSupportId);
 assert.equal(e.maxHp,174);assert.equal(e.element,'gravity');
 assert.equal(d.visualPlaceholder,false);assert.equal(d.visual,thornArt(d.rarita,'front'));
 assert.match(describeEscortEffect(e),/0,07%.*0,10%/);
 for(const view of ['base','rear','front'])assert.ok(existsSync('public'+thornArt(d.rarita,view)));
 for(const [side,v] of [['player','rear'],['enemy','front']]){
  assert.equal(escortArtwork(e,side),thornArt(d.rarita,v));
  assert.equal(fusedEscortArtwork({shipModelId:'E03',fused:true,fusionModelIds:['E03','L02']},side),thornArt(d.rarita,v));
 }
});
for(const lethal of [false,true])test('Reactive poison after a '+(lethal?'lethal':'nonlethal')+' shot',()=>{
 const b=battle(),e=b.sides.B.escorts[0];
 if(lethal)e.hp=1;
 for(let i=0;i<2;i++)chargeElementalEnergy(b.sides.A,'ionic');
 const shot=resolveFleetNextTurn(b,'A',{cards:[],activateElemental:true,targetKind:'escort',targetId:e.id},5000);
 assert.ok(shot.ok,shot.reason);
 assert.equal(shot.events.some(x=>x.kind==='support-poison'),!lethal);
 const next=resolveFleetNextTurn(shot.battle,'B',{cards:[],pass:true},10000);
 assert.ok(next.ok,next.reason);
 for(const seconds of [0,10,30]){
  const s=advanceFleetCombatTime(next.battle,10000+seconds*1000).battle.sides.A;
  assert.equal(s.ships[0].hp,1100-(lethal?0:.8*seconds));
  for(const target of s.escorts)assert.equal(target.hp,180-(lethal?0:.2*seconds));
 }
});
