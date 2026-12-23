import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {nativeMotherRarity,rarityIndex,SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {motherMachineBattleArt} from './motherMachineArt.js';

for(const [shipId,folder] of [['N00','voltillery'],['C01','lince-solare'],['C02','vespa-di-vetro'],['C03','corvo-a-impulsi'],['R01','falco-binario'],['R02','manta-ionica'],['R04','squalo-del-vuoto'],['E01','nefelarca'],['E02','vortiluce'],['L01','eclisse-reale'],['L03','titano-ossidiana'],['L04','arca-astrale']]){
 test(`${shipId} battle uses a distinct front and rear PNG at every rarity`,()=>{
  const hashes=new Set();
  const native=nativeMotherRarity(shipId);
  const rarities=SHIP_RARITIES.slice(rarityIndex(native));
  for(const rarity of rarities){
   const front=motherMachineBattleArt(shipId,rarity,'enemy');
   const rear=motherMachineBattleArt(shipId,rarity,'player');
   assert.match(front,/-front\.png$/);
   assert.match(rear,/-rear\.png$/);
   for(const path of [front,rear]){
    assert.ok(path.startsWith('/assets/mother-machines/'+folder+'/'));
    const png=readFileSync(new URL(`../public${path}`,import.meta.url));
    assert.equal(png.subarray(1,4).toString(),'PNG');
    assert.equal(png.readUInt32BE(16),1000);
    assert.equal(png.readUInt32BE(20),1000);
    assert.equal(png[25],6,'RGBA retains the transparent arena background');
    hashes.add(createHash('sha256').update(png).digest('hex'));
   }
  }
  assert.equal(hashes.size,2*rarities.length);
  assert.equal(motherMachineBattleArt(shipId,native,'left'),null);
  assert.equal(motherMachineBattleArt(shipId,'invalid','enemy'),null);
 });
}

test('unknown models and unissued rarities have no artwork',()=>{
 assert.equal(motherMachineBattleArt('unknown','Comune','enemy'),null);
 assert.equal(motherMachineBattleArt('R01','Comune','player'),'/assets/mother-machines/falco-binario/common-rear.png');
 assert.equal(motherMachineBattleArt('R02','Comune','player'),null);
});
