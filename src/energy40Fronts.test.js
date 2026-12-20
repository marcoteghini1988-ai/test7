import assert from 'node:assert/strict';
import test from 'node:test';
import {ENERGY_CARDS} from './fleetNext/energyCards.js';
import {cardFacePath,cardPreviewFacePath,cardDisplayFacePath} from './fleetNext/rules.js';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {hasCardTextLayer} from './cardTextAssets.js';
import {hasEnergy40Front} from './energy40Fronts.js';
import {OFFICIAL_CARD_CATALOG} from './overhaul/progressionCatalog.js';

test('Energy fronts preserve native card identities and charges',()=>{
 assert.equal(ENERGY_CARDS.length,40);
 assert.equal(OFFICIAL_CARD_CATALOG.filter(c=>hasEnergy40Front(c.id)).length,40);
 assert.equal(ENERGY_CARDS.filter(c=>c.acquisitionPending).length,30);
 for(const {id,charges} of ENERGY_CARDS){
  assert.equal(cardFacePath(id),null);
  assert(hasCardTextLayer(id));
  for(const get of [fullBleedArt,cardDisplayFacePath,cardPreviewFacePath])assert.equal(get(id),'/assets/energy40/'+id+'.webp');
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale);
   assert(f.fixed&&f.locale===locale&&f.tier===charges-1&&f.primary.startsWith(charges+' '));
  }
 }
 assert(!hasEnergy40Front('energy-plasma-x'));
});
