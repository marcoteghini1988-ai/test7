import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {motherMachineBattleArt} from './motherMachineArt.js';

for(const [shipId,folder] of [['C01','lince-solare'],['C02','vespa-di-vetro'],['C03','corvo-a-impulsi']]){
 test(`${shipId} battle uses a distinct front and rear PNG at every rarity`,()=>{
  const hashes=new Set();
  for(const rarity of SHIP_RARITIES){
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
  assert.equal(hashes.size,8);
  assert.equal(motherMachineBattleArt(shipId,'Comune','left'),null);
  assert.equal(motherMachineBattleArt(shipId,'invalid','enemy'),null);
 });
}

test('models without approved battle art keep their original hull',()=>{
 assert.equal(motherMachineBattleArt('N00','Comune','enemy'),null);
 assert.equal(motherMachineBattleArt('R01','Rara','player'),null);
});
