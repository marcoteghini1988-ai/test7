import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {linceSolareBattleArt} from './linceSolareBattleArt.js';

test('C01 battle uses distinct front and rear transparent assets at each rarity',()=>{
 for(const rarity of SHIP_RARITIES){
  const front=linceSolareBattleArt('C01',rarity,'enemy');
  const rear=linceSolareBattleArt('C01',rarity,'player');
  assert.match(front,/-front\.png$/);
  assert.match(rear,/-rear\.png$/);
  const hashes=[];
  for(const path of [front,rear]){
   const png=readFileSync(new URL(`../public${path}`,import.meta.url));
   assert.equal(png.subarray(1,4).toString(),'PNG');
   assert.equal(png.readUInt32BE(16),1000);
   assert.equal(png.readUInt32BE(20),1000);
   assert.equal(png[25],6,'RGBA retains the transparent arena background');
   hashes.push(createHash('sha256').update(png).digest('hex'));
  }
  assert.notEqual(hashes[0],hashes[1],'real rear and front, no flipped duplicate');
 }
 assert.equal(linceSolareBattleArt('C02','Comune','enemy'),null);
 assert.equal(linceSolareBattleArt('C01','Comune','left'),null);
});
