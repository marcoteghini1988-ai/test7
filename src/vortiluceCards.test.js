import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CARD_TEXT_DEFAULT_LOCALE} from './cardTextLocale.js';
import {motherMachineCardAsset,motherMachineCardFields} from './motherMachineCards.js';

test('E02 has two lossless HD fronts with English defaults and Italian localization',()=>{
 assert.equal(CARD_TEXT_DEFAULT_LOCALE,'en');
 for(const rarity of ['Comune','Rara']){
  assert.equal(motherMachineCardAsset('E02',rarity),null);
  assert.equal(motherMachineCardFields('E02',rarity),null);
 }
 for(const [rarity,tier,hp,attack,defense] of [
  ['Epica','epic',670,144,2],['Leggendaria','legendary',870,148,3]
 ]){
  const path=motherMachineCardAsset('E02',rarity);
  assert.equal(path,'/assets/mother-cards/vortiluce/'+tier+'-text-base.webp');
  const image=readFileSync(new URL('../public'+path,import.meta.url));
  assert.equal(image.subarray(8,16).toString(),'WEBPVP8L');
  const size=image.readUInt32LE(21);
  assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
  const en=motherMachineCardFields('E02',rarity);
  const it=motherMachineCardFields('E02',rarity,'it');
  assert.deepEqual(en.fields.map(f=>f.text),[
   'VORTILUCE','WIND · LIGHTNING','MOTHER MACHINE',
   'HP '+hp+'   ·   ATK '+attack+'   ·   DEF '+defense+'%',
   'DARK RAIN  ·  VIOLET ENERGY STARS','GREEN WAVES  ·  PARALLEL ENERGY WAVES',
   'MAGNETIC RUPTURE  ·  RED-VIOLET BEAM','2 ENERGY CARDS  ·  Quick shot, 1 target',
   '4 ENERGY CARDS  ·  Charged shot, 1 target',tier.toUpperCase()
  ]);
  assert.equal(it.element,'VENTO · FULMINE');
  assert.equal(it.category,'MACCHINA MADRE');
  assert.deepEqual(it.stats,en.stats);
  assert.deepEqual(en.fields.map(f=>f.y),it.fields.map(f=>f.y));
 }
});
