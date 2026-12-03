import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {motherMachineCardAsset,motherMachineCardFields,motherDisplayName} from './motherMachineCards.js';
import {motherPanelData} from './motherPanelData.js';

test('L03 uses the approved legendary HD front and translated card and battle names',()=>{
 for(const rarity of ['Comune','Rara','Epica']){
  assert.equal(motherMachineCardAsset('L03',rarity),null);
  assert.equal(motherMachineCardFields('L03',rarity),null);
 }
 const path=motherMachineCardAsset('L03','Leggendaria');
 assert.equal(path,'/assets/mother-cards/titano-ossidiana/legendary-text-base.webp');
 const image=readFileSync(new URL('../public'+path,import.meta.url));
 assert.equal(image.subarray(8,16).toString(),'WEBPVP8L');
 const size=image.readUInt32LE(21);
 assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
 for(const [locale,name,elements] of [
  ['en','OBSIDIAN TITAN','EARTH · METAL'],['it','TITANO OSSIDIANA','TERRA · METALLO']
 ]){
  const card=motherMachineCardFields('L03','Leggendaria',locale);
  assert.equal(card.name,name);
  assert.equal(card.element,elements);
  assert.equal(motherDisplayName({id:'L03'},locale),name);
  const {maxHp,attackPower,defensePercent}=card.stats;
  assert.deepEqual([maxHp,attackPower,defensePercent],[1200,95,15]);
  assert.deepEqual(motherPanelData('L03',locale).components.map(c=>c.value),['190 s','168 s','210 s']);
 }
});
