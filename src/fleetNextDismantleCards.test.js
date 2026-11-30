import test from 'node:test';
import assert from 'node:assert/strict';
import {DISMANTLE_CARDS,card,cardCopyLimit,cardFacePath,effectiveDeck} from './fleetNext/rules.js';
import {NEXT_COMMON_AVAILABLE,buildNextBaseDeck,buyNextCommonCard,canSelectNewGeneric} from './fleetNext/nextDeckLoadout.js';
import {createFleetInventory,normalizeFleetInventory} from './fleetNext/collection.js';
import {createFleetNextBattle,validateFleetTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';

test('Smontaggio resta in archivio, ma non si acquista o gioca nelle nuove partite',()=>{
 assert.deepEqual(DISMANTLE_CARDS.map(c=>c.rarita),['Comune','Rara','Epica','Leggendaria']);
 for(const definition of DISMANTLE_CARDS){
  const id=definition.id;
  assert.equal(card(id),definition);
  assert.equal(definition.archiveOnly,true);
  assert.equal(definition.playable,false);
  assert.equal(cardCopyLimit(id),0);
  assert.equal(cardFacePath(id),null);
  assert.equal(canSelectNewGeneric(id),false);
  assert.ok(!NEXT_COMMON_AVAILABLE.some(c=>c.id===id));
  assert.equal(buyNextCommonCard({...createFleetInventory(),credits:5000},id).ok,false);
 }
});

test('Le copie salvate restano nell’archivio; i mazzi esistenti vengono ripuliti',()=>{
 const saved=createFleetInventory();
 saved.owned['atk-dismantle-c']=2;
 saved.owned['atk-dismantle-l']=1;
 saved.credits=937;
 const inventory=normalizeFleetInventory(saved);
 assert.equal(inventory.owned['atk-dismantle-c'],undefined);
 assert.equal(inventory.owned['atk-dismantle-l'],undefined);
 assert.equal(inventory.retiredOwned['atk-dismantle-c'],2);
 assert.equal(inventory.retiredOwned['atk-dismantle-l'],1);
 assert.equal(inventory.credits,937);
 const selection=['atk-dismantle-c','energy-ionic','atk-dismantle-l'];
 const selected=buildNextBaseDeck(inventory,'N00',1,selection);
 assert.deepEqual(selected.baseDeck,['energy-ionic']);
 assert.deepEqual(selected.discarded,['atk-dismantle-c','atk-dismantle-l']);
 assert.deepEqual(effectiveDeck(selection,'N00',1),['energy-ionic']);
});

test('Anche un vecchio mazzo passato direttamente al motore esclude Smontaggio',()=>{
 const battle=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:HP_SYNC_RULESET,
  deckA:['atk-dismantle-c','energy-ionic','atk-dismantle-e'],deckB:[],seed:417});
 assert.deepEqual([...battle.sides.A.hand,...battle.sides.A.deck],['energy-ionic']);
 battle.sides.A.hand=['atk-dismantle-r'];
 assert.match(validateFleetTurn(battle,'A',{cards:[0],pass:true}),/Smontaggio Forzato accantonato/);
});
