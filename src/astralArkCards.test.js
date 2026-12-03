import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {motherMachineCardAsset,motherMachineCardFields,motherDisplayName} from './motherMachineCards.js';
import {motherPanelData} from './motherPanelData.js';

test('L04 uses the approved legendary HD front and translated card and battle names',()=>{
 for(const rarity of ['Comune','Rara','Epica']){
  assert.equal(motherMachineCardAsset('L04',rarity),null);
  assert.equal(motherMachineCardFields('L04',rarity),null);
 }
 const path=motherMachineCardAsset('L04','Leggendaria');
 assert.equal(path,'/assets/mother-cards/arca-astrale/legendary-text-base.webp');
 const image=readFileSync(new URL('../public'+path,import.meta.url));
 assert.equal(image.subarray(8,16).toString(),'WEBPVP8L');
 const size=image.readUInt32LE(21);
 assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
 for(const [locale,name,elements] of [
  ['en','ASTRAL ARK','WATER · LIGHT'],['it','ARCA ASTRALE','ACQUA · LUCE']
 ]){
  const card=motherMachineCardFields('L04','Leggendaria',locale);
  assert.equal(card.name,name);
  assert.equal(card.element,elements);
  assert.equal(motherDisplayName({id:'L04'},locale),name);
  const {maxHp,attackPower,defensePercent}=card.stats;
  assert.deepEqual([maxHp,attackPower,defensePercent],[1000,120,10]);
  assert.deepEqual(motherPanelData('L04',locale).components.map(c=>c.value),['210 s','185 s','198 s']);
 }
});
