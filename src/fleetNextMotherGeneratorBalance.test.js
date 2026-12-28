import test from 'node:test';
import assert from 'node:assert/strict';
import {SHIP_RARITIES,motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {ELEMENTAL_ABILITIES} from './fleetNext/elementalAbilities.js';
import {chargeElementalEnergy,spendElementalEnergy} from './fleetNext/elementalAbilities.js';
import {activeFleetElements} from './fleetNext/elementalAffinities.js';
import {GENERATOR_ATTACK_THRESHOLDS,MOTHER_GENERATOR_PROFILES,
 generatorCardCount,generatorAttackPreview,generatorCoolingOwnTurns,
 spendGeneratorPhysicalCards,commitGeneratorFiring} from './fleetNext/motherGeneratorBalance.js';

const side=(shipId='N00',rarita='Comune')=>{
 const stats=motherCombatStatsForRarity(rarita,shipId);
 return {ships:[{id:shipId,level:1,...stats}],turnCount:0,
  energyPile:[],elementalCharges:{},discard:[]};
};
const setCharge=(s,ids)=>{
 for(const id of ids){
  const element=id.match(/^energy-(.+?)(?:-[rel])?$/)?.[1];
  assert.ok(chargeElementalEnergy(s,element,id),id);
 }
 return s;
};
test('12 madri x 4 rarita: due colpi 2/4 carte, durata maggiore per potenza maggiore',()=>{
 assert.equal(Object.keys(MOTHER_GENERATOR_PROFILES).length,12);
 assert.deepEqual(GENERATOR_ATTACK_THRESHOLDS,{quick:2,heavy:4});
 assert.deepEqual(Object.keys(ELEMENTAL_ABILITIES).sort(),
  Object.keys(MOTHER_GENERATOR_PROFILES).sort());
 for(const id of Object.keys(MOTHER_GENERATOR_PROFILES)){
  const p=MOTHER_GENERATOR_PROFILES[id];
  assert.ok(p.heavy.maxHpPercent>p.quick.maxHpPercent,id);
  assert.ok(p.heavy.coolingOwnTurns>p.quick.coolingOwnTurns,id);
  for(const rarity of SHIP_RARITIES){
   const s=side(id,rarity);
   setCharge(s,Array(4).fill('energy-'+activeFleetElements(id,1)[0]));
   const preview=generatorAttackPreview(s,true);
   assert.equal(preview.ready,true,id+' '+rarity);
   assert.equal(preview.tier,'heavy',id+' '+rarity);
   assert.equal(preview.physicalCardsCost,4);
   assert.ok(preview.nominalDamage>0&&preview.nominalDamage<s.ships[0].maxHp);
  }
 }
});
test('Una carta Leggendaria da 4 cariche conta come UNA carta fisica',()=>{
 const s=side();
 setCharge(s,['energy-ionic-l']);
 assert.equal(s.elementalCharges.ionic,4);
 assert.equal(generatorCardCount(s),1);
 assert.equal(generatorAttackPreview(s,true).ready,false);
 setCharge(s,['energy-ionic']);
 assert.equal(generatorCardCount(s),2);
 assert.equal(generatorAttackPreview(s,false).reason,'not-reserved');
 assert.equal(generatorAttackPreview(s,true).tier,'quick');
});
test('Prenotazione unica: due carte pronte, aggiunte altre due -> attacco forte',()=>{
 const s=side();
 setCharge(s,['energy-ionic','energy-ionic']);
 assert.equal(generatorAttackPreview(s,true).tier,'quick');
 setCharge(s,['energy-ionic','energy-ionic']);
 assert.equal(generatorAttackPreview(s,true).tier,'heavy');
 const shot=commitGeneratorFiring(s,generatorAttackPreview(s,true));
 assert.equal(shot.tier,'heavy');
 assert.equal(shot.spent.count,4);
 assert.equal(generatorCardCount(s),0);
 assert.equal(s.discard.length,4);
 assert.equal(generatorCoolingOwnTurns(s),shot.coolingOwnTurns+1);
 s.turnCount++;
 assert.equal(generatorCoolingOwnTurns(s),shot.coolingOwnTurns);
 for(let i=0;i<shot.coolingOwnTurns;i++)s.turnCount++;
 assert.equal(generatorCoolingOwnTurns(s),0);
});
test('Il surriscaldamento non cancella le carte rimaste o quelle destinate alle armi',()=>{
 const s=side();
 setCharge(s,['energy-ionic-l','energy-ionic','energy-ionic']);
 const p=generatorAttackPreview(s,true);
 assert.equal(p.tier,'quick');
 const result=commitGeneratorFiring(s,p);
 assert.equal(result.spent.count,2);
 assert.equal(generatorCardCount(s),1);
 assert.equal(s.elementalCharges.ionic,4);
 assert.equal(s.discard.filter(x=>x==='energy-ionic').length,2);
 assert.equal(generatorAttackPreview(s,true).reason,'cooling');
 assert.equal(spendElementalEnergy(s,'ionic',2),true);
 assert.equal(generatorCardCount(s),1,'La Carta Energia non scompare con consumi parziali');
 assert.equal(s.elementalCharges.ionic,2);
});
test('Carte Arma consumano prima: con una sola Carta Energia rimasta non parte il colpo',()=>{
 const s=side();
 setCharge(s,['energy-ionic','energy-ionic-r']);
 assert.equal(generatorAttackPreview(s,true).ready,true);
 assert.equal(spendElementalEnergy(s,'ionic',1),true);
 assert.equal(generatorCardCount(s),1);
 assert.equal(generatorAttackPreview(s,true).ready,false);
 assert.equal(commitGeneratorFiring(s,generatorAttackPreview(s,true)),null);
 assert.equal(generatorCardCount(s),1);
 assert.equal(s.discard.length,1);
});

test('Sconto Energia dei supporti toglie un turno al raffreddamento potente, non riduce 4 carte',()=>{
 const s=side('N00','Comune');
 s.newGeneratorCombat=true;
 s.independentSupportRoster=true;
 s.escorts=[{hp:100,maxHp:100,destroyed:false,linked:true,slot:0,
  supportSkillId:'energy-discount'}];
 setCharge(s,Array(4).fill('energy-ionic'));
 const preview=generatorAttackPreview(s,true);
 assert.equal(preview.tier,'heavy');
 assert.equal(preview.physicalCardsCost,4);
 const fired=commitGeneratorFiring(s,preview,0);
 assert.ok(fired?.discounted);
 assert.equal(fired.spent.count,4);
 assert.equal(fired.coolingOwnTurns,1);
 s.turnCount++;
 assert.equal(generatorCoolingOwnTurns(s),1);
});

 
test('Nucleo del Collasso: identity, native Gravity, actual combat initialization, 2/4 physical cards',async()=>{
 const {EVENT_HORIZON}=await import('./fleetNext/officialMotherIds.js');
 const {getShipDefinition}=await import('./fleetNext/shipCore.js');
 const {createFleetNextBattle}=await import('./fleetNext/combat.js');
 const {HP_SYNC_RULESET}=await import('./fleetNext/hpSynchronization.js');
 const {hasOfficialMachineModel}=await import('./overhaul/officialMachineModels.js');
 const {id}=EVENT_HORIZON;
 assert.equal(getShipDefinition(id).nome,'Nucleo del Collasso');
 assert.equal(EVENT_HORIZON.releaseReady,true);
 assert.equal(hasOfficialMachineModel('mother',id,'Leggendaria'),true);
 assert.deepEqual(activeFleetElements(id,1),['gravity']);
 assert.deepEqual(motherCombatStatsForRarity('Epica',id),{maxHp:770,attackPower:121,defensePercent:6,defensePower:1});
 const b=createFleetNextBattle({shipA:id,shipB:id,raritaA:'Leggendaria',raritaB:'Leggendaria',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp'});
 for(const s of Object.values(b.sides)){
  assert.equal(s.ships[0].id,id);
  assert.equal(s.ships[0].element,'gravity');
  assert.equal(Object.keys(s.componentTimers).length,3);
  setCharge(s,['energy-gravity','energy-gravity']);
  assert.equal(generatorAttackPreview(s,true).tier,'quick');
  setCharge(s,['energy-gravity','energy-gravity']);
  const preview=generatorAttackPreview(s,true);
  assert.equal(preview.tier,'heavy');
  assert.equal(preview.physicalCardsCost,4);
  assert.equal(commitGeneratorFiring(s,preview).spent.count,4);
  assert.equal(generatorCardCount(s),0);
 }
});

test('Trailforge: Common Metal starter uses only its one quick Generator action',async()=>{
 const {APPROVED_STARTER_MOTHER}=await import('./overhaul/starterMotherData.js');
 const {createFleetNextBattle}=await import('./fleetNext/combat.js');
 const {HP_SYNC_RULESET}=await import('./fleetNext/hpSynchronization.js');
 const {motherPanelData}=await import('./motherPanelData.js');
 const id=APPROVED_STARTER_MOTHER.id;
 assert.equal(APPROVED_STARTER_MOTHER.playable,false);
 assert.deepEqual(activeFleetElements(id,1),['metallic']);
 assert.equal(motherCombatStatsForRarity('Rara',id),null);
 assert.deepEqual(motherPanelData(id).shots.map(x=>x.id),['quick']);
 const b=createFleetNextBattle({shipA:id,shipB:'N00',raritaA:'Comune',raritaB:'Comune',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'campaign'});
 const side=b.sides.A;
 setCharge(side,Array(4).fill('energy-metallic'));
 const shot=commitGeneratorFiring(side,generatorAttackPreview(side,true));
 assert.equal(shot.tier,'quick');assert.equal(shot.spent.count,2);assert.equal(generatorCardCount(side),2);
});
