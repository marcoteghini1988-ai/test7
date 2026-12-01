import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getShipDefinition} from './fleetNext/shipCore.js';
import {fleetElements} from './fleetNext/elementalAffinities.js';
import {GENERATOR_ATTACK_THRESHOLDS} from './fleetNext/motherGeneratorBalance.js';
import {SHIP_RARITIES,motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {STRATEGIC_NO_DRAIN_BALANCE} from './fleetNext/strategicNoDrainBalance.js';
import {hasMotherMachineCard,motherMachineCardAsset,motherMachineCardFields}
 from './motherMachineCards.js';

test('Voltillery collection cards use the four real frames, N00 lightning and combat stats',()=>{
 assert.equal(getShipDefinition('N00').nome,'Voltillery');
 assert.deepEqual(fleetElements('N00'),['ionic']);
 for(const rarity of SHIP_RARITIES){
  assert.equal(hasMotherMachineCard('N00',rarity),true);
  const asset=motherMachineCardAsset('N00',rarity);
  const png=readFileSync(new URL(`../public${asset}`,import.meta.url));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),3072);
  assert.equal(png.readUInt32BE(20),4608);
  const spec=motherMachineCardFields('N00',rarity);
  assert.equal(spec.elementId,'ionic');
  assert.equal(spec.element,'LIGHTNING');
  assert.deepEqual(spec.stats,{...motherCombatStatsForRarity(rarity,'N00'),
   maxHp:Math.round(motherCombatStatsForRarity(rarity,'N00').maxHp*
    STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarity])});
  assert.ok(spec.fields.some(field=>field.text===spec.rarity));
  assert.ok(spec.fields.some(field=>field.text===spec.category));
 }
 assert.equal(hasMotherMachineCard('C02','Comune'),false);
 assert.equal(motherMachineCardAsset('C02','Comune'),null);
});

test('Energy wording follows physical-card thresholds; EN and IT use the same image',()=>{
 assert.deepEqual(GENERATOR_ATTACK_THRESHOLDS,{quick:2,heavy:4});
 for(const rarity of SHIP_RARITIES){
  const en=motherMachineCardFields('N00',rarity,'en');
  const it=motherMachineCardFields('N00',rarity,'it');
  assert.deepEqual(en.fields.map(field=>[field.y,field.size]),
   it.fields.map(field=>[field.y,field.size]));
  assert.equal(it.element,'FULMINE');
  assert.equal(it.category,'MACCHINA MADRE');
  assert.ok(en.fields.some(field=>field.text.includes('2 ')&&field.text.includes('4 '))||
   en.fields.some(field=>field.text.includes('2 ENERGY CARDS')));
  assert.ok(en.fields.every(field=>!field.text.includes('LIGHTNING ENERGY')));
 }
 assert.match(motherMachineCardFields('N00','Epica').fields.map(f=>f.text).join(' '),/Up to 2 targets/);
 assert.match(motherMachineCardFields('N00','Leggendaria').fields.map(f=>f.text).join(' '),/second/);
});

test('Lince Solare C01 has four original cards, Fire and two visible emitters from Epic',()=>{
 assert.equal(getShipDefinition('C01').nome,'Lince Solare');
 assert.deepEqual(fleetElements('C01'),['plasma']);
 assert.deepEqual(GENERATOR_ATTACK_THRESHOLDS,{quick:2,heavy:4});
 for(const rarity of SHIP_RARITIES){
  assert.equal(hasMotherMachineCard('C01',rarity),true);
  const asset=motherMachineCardAsset('C01',rarity);
  assert.match(asset,/mother-cards\/lince-solare\//);
  const png=readFileSync(new URL(`../public${asset}`,import.meta.url));
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.equal(png.readUInt32BE(16),3072);
  assert.equal(png.readUInt32BE(20),4608);
  const en=motherMachineCardFields('C01',rarity,'en');
  const it=motherMachineCardFields('C01',rarity,'it');
  assert.equal(en.elementId,'plasma');
  assert.equal(en.element,'FIRE');
  assert.equal(it.element,'FUOCO');
  assert.deepEqual(en.fields.map(f=>[f.y,f.size]),it.fields.map(f=>[f.y,f.size]));
  const expected=motherCombatStatsForRarity(rarity,'C01');
  assert.equal(en.stats.maxHp,Math.round(expected.maxHp*
   STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarity]));
  assert.equal(en.stats.attackPower,expected.attackPower);
  assert.equal(en.stats.defensePercent,expected.defensePercent);
  assert.ok(en.fields.some(f=>f.text.includes('2 ')&&f.text.includes('target')));
  assert.ok(en.fields.some(f=>f.text.includes('4 ')&&f.text.includes('target')));
  assert.match(en.fields.map(f=>f.text).join(' '),
   ['Epica','Leggendaria'].includes(rarity)?/EMITTER/:/RED PULSE LASER/);
 }
 assert.equal(motherMachineCardFields('C01','Comune').stats.maxHp,339);
 assert.equal(motherMachineCardFields('C01','Leggendaria').stats.defensePercent,5);
});
