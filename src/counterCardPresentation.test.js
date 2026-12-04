import test from 'node:test';
import assert from 'node:assert/strict';
import {ELEMENTAL_COUNTER_CARDS,cardFacePath} from './fleetNext/rules.js';
import {cardVisualFamily,cardCategoryColor,cardCategoryLabel} from './fleetNext/cardCategory.js';
import {localizedCardText} from './cardTextPresentation.js';
test('All elemental counters share the category, color and localized full rules',()=>{
 for(const card of ELEMENTAL_COUNTER_CARDS){
  assert.equal(cardVisualFamily(card),'counter');
  assert.equal(cardCategoryLabel(card),'COUNTER');
  assert.equal(cardCategoryColor(card),'#45cfe5');
  assert.equal(localizedCardText(card,'en').name,card.name);
  assert.equal(localizedCardText(card,'it').name,card.nome);
  assert.equal(localizedCardText(card,'en').description,card.description);
  assert.equal(localizedCardText(card,'it').description,card.descriptionIt);
  assert.match(cardFacePath(card.id),/counter-cards/);
 }
});
