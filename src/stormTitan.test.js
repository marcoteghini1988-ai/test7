import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,fuseIndependentSupportWithShip,sacrificeIndependentFleetSupport} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {settleIndependentSupportDamage} from './fleetNext/supportAbilities.js';
import {titanArt} from './fleetNext/stormTitan.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const unit=id=>({supportId:'support-model-'+id,rarita:'Leggendaria',slot:0,instanceId:id});
function battle(){
 return createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill('energy-ionic'),deckB:Array(16).fill('energy-ionic'),
  supportRosterA:[unit('l01')],supportRosterB:[unit('l03')],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
}
test('Storm Titan uses both approved views including fusion',()=>{
 const e=battle().sides.B.escorts[0],d=supportDefinition(e.catalogSupportId);
 assert.equal(e.maxHp,204);assert.equal(e.element,'mineral');assert.equal(d.visualPlaceholder,false);
 for(const view of ['base','rear','front'])assert.ok(existsSync('public'+titanArt(d.rarita,view)));
 for(const [side,v] of [['player','rear'],['enemy','front']]){
  assert.equal(escortArtwork(e,side),titanArt(d.rarita,v));
  assert.equal(fusedEscortArtwork({shipModelId:'E03',fused:true,fusionModelIds:['E03','L03']},side),titanArt(d.rarita,v));
 }
});
test('Lethal salvo removes an already deployed Robot Attack',()=>{
 const b=battle(),side=b.sides.A,robot='weapon-base-ionic-01';
 side.hand=[robot];
 for(let i=0;i<2;i++)chargeElementalEnergy(side,'ionic');
 b.sides.B.escorts[0].hp=1;
 const result=resolveFleetNextTurn(b,'A',{cards:[0],activateElemental:true,
  targetKind:'escort',targetId:b.sides.B.escorts[0].id},100);
 assert.ok(result.ok,result.reason);
 assert.ok(result.events.some(e=>e.skillId==='death-storm'&&e.clearedAttacks===1));
 assert.equal(result.battle.sides.A.machines.length,0);
 assert.equal(result.battle.sides.A.discard.filter(id=>id===robot).length,1);
});
test('Final Storm removes both persistent robots and Character once, to their owners',()=>{
 const b=battle(),s=b.sides.A,other=b.sides.B;
 s.commander={id:'ex-c01-01',source:'c'};
 s.machines=['weapon-base-ionic-01','weapon-base-ionic-02'].map((sourceCardId,slot)=>({
  sourceCardId,slot,source:'r'+slot,hp:50,strategyOriginalOwner:slot?'B':'A'}));
 s.protections=[{source:'c'},{source:'counter'}];s.reactions=[{source:'r1'}];
 s.defenses=[{id:'counter'}];chargeElementalEnergy(s,'ionic');
 const untouched=()=>JSON.stringify([s.ships[0].hp,s.escorts[0].hp,s.hand,s.defenses,s.energyPile,b.terrain]);
 const before=untouched();
 other.escorts[0].hp=0;
 const event=settleIndependentSupportDamage(b,'A').find(x=>x.skillId==='death-storm');
 assert.equal(event.clearedAttacks,2);assert.equal(event.clearedCharacter,true);
 assert.equal(s.commander,null);assert.equal(s.machines.length,0);
 assert.deepEqual(s.discard.sort(),['ex-c01-01','weapon-base-ionic-01']);
 assert.deepEqual(other.discard,['weapon-base-ionic-02']);
 assert.deepEqual(s.protections,[{source:'counter'}]);assert.deepEqual(s.reactions,[]);
 assert.equal(untouched(),before);
 assert.equal(settleIndependentSupportDamage(b,'A').length,0);
});
test('Sacrificing a fusion triggers Final Storm immediately',()=>{
 const b=battle(),f=fuseIndependentSupportWithShip(b.sides.A,'L03',0,0);
 assert.ok(f.ok,f.reason);
 b.sides.B.commander={id:'ex-c01-01'};
 const r=sacrificeIndependentFleetSupport(b,'A',f.fused.id,100);
 assert.ok(r.ok,r.reason);assert.equal(r.battle.sides.B.commander,null);
 assert.equal(r.events.filter(e=>e.skillId==='death-storm').length,1);
});
