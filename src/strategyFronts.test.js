import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {APPROVED_STRATEGY_CARDS as cards} from './fleetNext/strategyCards.js';
import {OFFICIAL_CARD_CATALOG as catalog,approvedCardAcquisitionStatus} from './overhaul/progressionCatalog.js';
import {buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';

const approved=["strategy-01", "strategy-02", "strategy-03", "strategy-04", "strategy-05", "strategy-06", "strategy-07", "strategy-08", "strategy-09", "strategy-10", "strategy-11", "strategy-12", "strategy-14", "strategy-21", "strategy-22", "strategy-23", "strategy-24", "strategy-25", "strategy-26", "strategy-27", "strategy-28", "strategy-29", "strategy-30", "strategy-31", "strategy-32", "strategy-33", "strategy-39", "strategy-40", "strategy-34-c", "strategy-34-r"];
const third=["strategy-34-e","strategy-34-l","strategy-35-c","strategy-35-r","strategy-35-e","strategy-35-l","strategy-36-c","strategy-36-r","strategy-36-e","strategy-36-l","strategy-37-c","strategy-37-r","strategy-37-e","strategy-37-l","strategy-38-c","strategy-38-r","strategy-38-e","strategy-38-l","strategy-inherit-robot-turns"];
const reserved=["strategy-34-l","strategy-35-l","strategy-36-l","strategy-37-l","strategy-38-l","strategy-inherit-robot-turns"];
test('49 Strategy cards replace the same editions without changing acquisition or deck IDs',()=>{
 assert.deepEqual(new Set(cards.map(c=>c.id)),new Set([...approved,...third]));
 assert.equal(cards.length,49);
 for(const {id,rarita} of cards){
  const path='/assets/fleet-weapon-fronts/full-bleed/'+(third.includes(id)?'strategy03':'strategy01')+'/'+id+'.webp';
  assert.ok(existsSync('public'+path));
  assert.equal(cardDisplayFacePath(id),path);
  assert.equal(cardPreviewFacePath(id),path);
  assert.deepEqual(catalog.filter(c=>c.id===id).map(c=>c.rarita),[rarita]);
  assert.equal(approvedCardAcquisitionStatus(id).kind,[...reserved,'strategy-06','strategy-10','strategy-12','strategy-24','strategy-25','strategy-26','strategy-28','strategy-31','strategy-32','strategy-33','strategy-40'].includes(id)?'pending-special':'ordinary');
  assert.deepEqual(buildNextBaseDeck({owned:{[id]:1}},'N00',1,[id]).baseDeck,[id]);
  for(const lang of ['it','en']){
   const f=fullBleedFields(id,lang);
   assert.equal(f.accent,'#FFB24D');
   assert.equal(f.category,lang==='it'?'STRATEGIA':'STRATEGY');
   assert.ok(f.name&&f.miniPrimary&&f.unit&&f.lines.length);
   assert.doesNotMatch(f.description,/\b(nav[ei]|ships?)\b/i);
  }
 }
});

import {cardFrontLayout} from './cardFrontLayout.js';
import {cardTextSvgContents} from './cardTextPresentation.js';
import {hasCardTextLayer} from './cardTextAssets.js';
import {eleventhBatch} from './partialRobotFronts.js';

test('Only the 49 Strategy and 24 eleventh-batch fronts reserve fixed rule lines',()=>{
 const ids=[...approved,...third,...eleventhBatch.map(c=>c.id)];
 assert.equal(new Set(ids).size,73);
 for(const id of ids){
  assert.ok(hasCardTextLayer(id),id);
  for(const lang of ['it','en']){
   const fields=fullBleedFields(id,lang);
   assert.equal(fields.fixed,true);
   if(approved.includes(id)||third.includes(id))assert.doesNotThrow(()=>cardTextSvgContents(id,lang));
   for(const mini of [true,false]){
    const y=Object.fromEntries(cardFrontLayout(fields,mini).map(s=>[s.slot,s.y]));
    assert.deepEqual([y.category,y.title,y.primary,y.rarity],[48,106,686,943]);
    if(!mini)assert.equal(y.effect,727);
   }
  }
 }
 assert.ok(!fullBleedFields('weapon-designed-plasma-lanciafiamme-ventaglio','it').fixed);
});

import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
test('Strategy 03 matches the 18 approved illustrations and revised Turn Inheritance',()=>{
 const hashes=third.map(id=>createHash('sha256').update(readFileSync('public'+fullBleedArt(id))).digest('hex'));
 assert.equal(new Set(hashes).size,19);
 assert.equal(createHash('sha256').update(hashes.join('\n')).digest('hex'),'6b8b814afd0e974e0da3c468e30319e2f754f18ff95c1e8d09bc184099dccfd4');
 assert.equal(fullBleedFields('strategy-34-e','it').primary,'SOSPENDI PER 3 TURNI');
 assert.equal(fullBleedFields('strategy-34-l','it').primary,'MANDA NEGLI SCARTI');
});
