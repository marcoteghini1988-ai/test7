import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {APPROVED_STRATEGY_CARDS as cards} from './fleetNext/strategyCards.js';
import {OFFICIAL_CARD_CATALOG as catalog,approvedCardAcquisitionStatus} from './overhaul/progressionCatalog.js';
import {buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';

test('Strategy 01–10 replace the same editions without changing acquisition or deck IDs',()=>{
 for(const {id,rarita} of cards){
  if(!/^strategy-(0[1-9]|10)$/.test(id)){assert.equal(fullBleedArt(id),null);continue;}
  const path='/assets/fleet-weapon-fronts/full-bleed/strategy01/'+id+'.webp';
  assert.ok(existsSync('public'+path));
  assert.equal(cardDisplayFacePath(id),path);
  assert.equal(cardPreviewFacePath(id),path);
  assert.deepEqual(catalog.filter(c=>c.id===id).map(c=>c.rarita),[rarita]);
  assert.equal(approvedCardAcquisitionStatus(id).kind,['strategy-06','strategy-10'].includes(id)?'pending-special':'ordinary');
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
