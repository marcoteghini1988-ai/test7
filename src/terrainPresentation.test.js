import {buildCampaignNpcDeck} from './fleetNext/npcDeck.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cardTextName,cardTextDescription,localizedCardText} from './cardTextPresentation.js';
import {TERRAIN_CATALOG} from './fleetNext/terrains.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';
import {createFleetInventory} from './fleetNext/collection.js';

test('Terrain names and details accept catalog codes without a card id',()=>{
 for(const terrain of Object.values(TERRAIN_CATALOG)){
  for(const locale of ['it','en']){
   const text=localizedCardText(terrain,locale);
   assert.ok(text?.name||terrain.name,terrain.code);
   assert.ok(text?.description||terrain.description,terrain.code);
  }
  assert.ok(cardTextName(terrain),terrain.code);
  assert.ok(cardTextDescription(terrain,terrain.description),terrain.code);
 }
});

test('N00 starter terrain resolves its label after Esegui',()=>{
 const deckA=buildNextBaseDeck(createFleetInventory(),'N00',1,null).baseDeck;
 const battle=createFleetNextBattle({shipA:'N00',shipB:'NPC-01-01',raritaA:'Comune',raritaB:'Comune',mode:'adventure',ruleset:HP_SYNC_RULESET,
  newGeneratorCombat:true,strategicNoDeterioration:true,deckA,deckB:buildCampaignNpcDeck('NPC-01-01',1,'Comune',1988),seed:1988,nowMs:0});
 const index=battle.sides.A.hand.indexOf('ET-IONIC-ATT-C');
 assert.ok(index>=0);
 const result=resolveFleetNextTurn(battle,'A',{cards:[index],pass:true},1000);
 assert.ok(result.ok,result.reason);
 assert.equal(result.battle.terrain.id,'ET-IONIC-ATT-C');
 const terrain=TERRAIN_CATALOG[result.battle.terrain.id];
 assert.ok(cardTextName(terrain));
 assert.ok(cardTextDescription(terrain,terrain.description));
});
