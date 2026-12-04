import {test} from 'node:test';import assert from 'node:assert/strict';
import {IMPLEMENTED_REMAINDER_COUNTER_CARDS} from '../../src/fleetNext/counterElementalCards.js';
import {validateEffectSpec,effectiveEffectSpec,describeEffect,isTrapCard} from '../../src/fleetNext/simpleEffects.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {existsSync} from 'node:fs';
test('all 110 actual remainder definitions support real UI effect validation and descriptions',()=>{
 assert.equal(IMPLEMENTED_REMAINDER_COUNTER_CARDS.length,110);
 for(const c of IMPLEMENTED_REMAINDER_COUNTER_CARDS){
  assert.equal(validateEffectSpec(c.effectSpec),null,c.id);assert.deepEqual(effectiveEffectSpec(card(c.id)),c.effectSpec,c.id);
  assert.equal(describeEffect(c),c.descriptionIt,c.id);assert.equal(isTrapCard(c),c.counterMode==='covered',c.id);
  assert(validateEffectSpec({...c.effectSpec,unrecognized:true}),c.id);
  for(const p of [cardFacePath(c.id),cardDisplayFacePath(c.id),cardPreviewFacePath(c.id)])assert(existsSync(new URL('../../public'+p,import.meta.url)),p);
 }
 assert(validateEffectSpec({type:'counterRemainder',family:'D999',mode:'open',grade:'L',turns:99}));
});
