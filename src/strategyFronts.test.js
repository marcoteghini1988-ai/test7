import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {APPROVED_STRATEGY_CARDS as cards} from './fleetNext/strategyCards.js';
import {OFFICIAL_CARD_CATALOG as catalog,approvedCardAcquisitionStatus} from './overhaul/progressionCatalog.js';
import {buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';

const approved=["strategy-01", "strategy-02", "strategy-03", "strategy-04", "strategy-05", "strategy-06", "strategy-07", "strategy-08", "strategy-09", "strategy-10", "strategy-11", "strategy-12", "strategy-14", "strategy-21", "strategy-22", "strategy-23", "strategy-24", "strategy-25", "strategy-26", "strategy-27", "strategy-28", "strategy-29", "strategy-30", "strategy-31", "strategy-32", "strategy-33", "strategy-39", "strategy-40", "strategy-34-c", "strategy-34-r"];
test('30 Strategy cards replace the same editions without changing acquisition or deck IDs',()=>{
 for(const {id,rarita} of cards){
  if(!approved.includes(id)){assert.equal(fullBleedArt(id),null);continue;}
  const path='/assets/fleet-weapon-fronts/full-bleed/strategy01/'+id+'.webp';
  assert.ok(existsSync('public'+path));
  assert.equal(cardDisplayFacePath(id),path);
  assert.equal(cardPreviewFacePath(id),path);
  assert.deepEqual(catalog.filter(c=>c.id===id).map(c=>c.rarita),[rarita]);
  assert.equal(approvedCardAcquisitionStatus(id).kind,['strategy-06','strategy-10','strategy-12','strategy-24','strategy-25','strategy-26','strategy-28','strategy-31','strategy-32','strategy-33','strategy-40'].includes(id)?'pending-special':'ordinary');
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

test('Only the 30 Strategy and 24 eleventh-batch fronts reserve fixed rule lines',()=>{
 const ids=[...approved,...eleventhBatch.map(c=>c.id)];
 assert.equal(new Set(ids).size,54);
 for(const id of ids){
  assert.ok(hasCardTextLayer(id),id);
  for(const lang of ['it','en']){
   const fields=fullBleedFields(id,lang);
   assert.equal(fields.fixed,true);
   if(approved.includes(id))assert.doesNotThrow(()=>cardTextSvgContents(id,lang));
   for(const mini of [true,false]){
    const y=Object.fromEntries(cardFrontLayout(fields,mini).map(s=>[s.slot,s.y]));
    assert.deepEqual([y.category,y.title,y.primary,y.rarity],[48,106,686,943]);
    if(!mini)assert.equal(y.effect,727);
   }
  }
 }
 assert.ok(!fullBleedFields('weapon-designed-plasma-lanciafiamme-ventaglio','it').fixed);
});
