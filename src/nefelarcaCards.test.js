import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CARD_TEXT_DEFAULT_LOCALE} from './cardTextLocale.js';
import {motherMachineCardAsset,motherMachineCardFields} from './motherMachineCards.js';

test('E01 has two lossless HD fronts with English defaults and Italian localization',()=>{
 assert.equal(CARD_TEXT_DEFAULT_LOCALE,'en');
 for(const rarity of ['Comune','Rara']){
  assert.equal(motherMachineCardAsset('E01',rarity),null);
  assert.equal(motherMachineCardFields('E01',rarity),null);
 }
 for(const [rarity,tier,hp,attack,defense] of [
  ['Epica','epic',832,102,12],['Leggendaria','legendary',1080,105,15]
 ]){
  const path=motherMachineCardAsset('E01',rarity);
  assert.equal(path,'/assets/mother-cards/nefelarca/'+tier+'-text-base.webp');
  const image=readFileSync(new URL('../public'+path,import.meta.url));
  assert.equal(image.subarray(8,16).toString(),'WEBPVP8L');
  const size=image.readUInt32LE(21);
  assert.deepEqual([(size&0x3fff)+1,((size>>>14)&0x3fff)+1],[3072,4608]);
  const en=motherMachineCardFields('E01',rarity);
  const it=motherMachineCardFields('E01',rarity,'it');
  assert.deepEqual(en.fields.map(f=>f.text),[
   'NEFELARCA','ICE · SHADOW','MOTHER MACHINE',
   'HP '+hp+'   ·   ATK '+attack+'   ·   DEF '+defense+'%',
   'SOLAR CORONA  ·  RED PLASMA FAN','PRISMATIC CORE  ·  FACETED LIGHT',
   'VECTOR ARC  ·  GREEN-GOLD LIGHTNING','2 ENERGY CARDS  ·  Quick shot, 1 target',
   '4 ENERGY CARDS  ·  Charged shot, 1 target',tier.toUpperCase()
  ]);
  assert.equal(it.element,'GHIACCIO · OMBRA');
  assert.equal(it.category,'MACCHINA MADRE');
  assert.deepEqual(it.stats,en.stats);
  assert.deepEqual(en.fields.map(f=>f.y),it.fields.map(f=>f.y));
 }
});
