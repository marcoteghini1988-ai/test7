import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ARCHIVED_EXCLUSIVE_COUNT,EXCLUSIVE_COUNT,EXCLUSIVE_CARDS,EXCLUSIVE_SHIP_IDS,
 card,cardCopyLimit,cardFacePath,effectiveDeck,eligibleExclusives,exclusiveUnlocked} from './fleetNext/rules.js';
import {createFleetInventory,normalizeFleetInventory,upgradeFleetExclusive} from './fleetNext/collection.js';
import {buildNextBaseDeck,nextGenericCapacity} from './fleetNext/nextDeckLoadout.js';
import {createFleetSide,effectUnavailableReason} from './fleetNext/combat.js';
import {buildCampaignNpcDeck} from './fleetNext/npcDeck.js';
import {shipMaxLevel} from './fleetNext/progression.js';
import {FUSION_SHIP_CARDS} from './fleetNext/fusionShipCards.js';

test('Le 120 esclusive delle madri restano archiviate ma non sono giocabili',()=>{
 assert.equal(ARCHIVED_EXCLUSIVE_COUNT,120);
 assert.equal(EXCLUSIVE_COUNT,0);
 for(const shipId of EXCLUSIVE_SHIP_IDS){
  const archived=Object.values(EXCLUSIVE_CARDS).filter(c=>c.shipId===shipId);
  assert.equal(archived.length,10,shipId);
  assert.equal(eligibleExclusives(shipId,shipMaxLevel(shipId))
   .filter(c=>archived.includes(c)).length,0,shipId);
  assert.equal(nextGenericCapacity(shipId,shipMaxLevel(shipId)),40,shipId);
  for(const def of archived){
   assert.equal(def.archiveOnly,true,def.id);
   assert.equal(def.playable,false,def.id);
   assert.equal(exclusiveUnlocked(def.id,shipId,shipMaxLevel(shipId)),false,def.id);
   assert.equal(cardCopyLimit(def.id),0,def.id);
   assert.equal(cardFacePath(def.id),null,def.id);
  }
  const allIds=archived.map(c=>c.id);
  assert.equal(effectiveDeck(allIds,shipId,shipMaxLevel(shipId)).some(id=>allIds.includes(id)),false,shipId);
 }
});

test('Una vecchia esclusiva non si attiva nemmeno se arriva da una mano storica',()=>{
 const side=createFleetSide('N00',1,[],7,{},[]);
 const archived=EXCLUSIVE_CARDS['nx-n00-02'];
 assert.match(effectUnavailableReason(archived,side),/Componente della madre da riprogettare/);
 assert.equal(effectiveDeck(['nx-n00-02','weapon-base-ionic-01'],'N00',1)
  .includes('nx-n00-02'),false);
 assert.equal(card('weapon-base-ionic-01')?.playable!==false,true);
});

test('I vecchi potenziamenti restano nel salvataggio; la mano iniziale e la CPU funzionano',()=>{
 const initial=createFleetInventory();
 const built=buildNextBaseDeck(initial,'N00',1);
 assert.ok(built.baseDeck.length>=7);
 assert.equal(built.exclusiveCount,0);
 const side=createFleetSide('N00',1,built.baseDeck,7,{},[]);
 assert.equal(side.hand.length,7);
 const migrated=normalizeFleetInventory({...initial,
  exclusiveUpgrades:{'nx-n00-02':2,'ex-n00-01':3}});
 assert.deepEqual(migrated.exclusiveUpgrades,{});
 assert.deepEqual(migrated.retiredExclusiveUpgrades,{'nx-n00-02':2,'ex-n00-01':3});
 assert.equal(upgradeFleetExclusive(migrated,'nx-n00-02','N00',1).ok,false);
 assert.equal(buildCampaignNpcDeck('N00',1,'Comune',7).length,40);
 assert.equal(FUSION_SHIP_CARDS.length,13);
 assert.ok(FUSION_SHIP_CARDS.every(c=>card(c.id)?.playable!==false));
});

test('Shop, Hangar e regole non mostrano il lotto archiviato',()=>{
 const ui=path=>readFileSync(new URL(path,import.meta.url),'utf8');
 const shop=ui('./FleetCollectionWorkshop.jsx');
 const hangar=ui('./ShipCollectionPanels.jsx');
 const rules=ui('./App.tsx');
 assert.doesNotMatch(shop,/\['exclusive'|tab==='exclusive'|Esclusive sospese|120 vecchie esclusive/);
 assert.doesNotMatch(hangar,/initialTab="exclusive"|Le 10 vecchie esclusive/);
 assert.doesNotMatch(rules,/title: 'Esclusive e miglioramenti'|Le vecchie carte esclusive della madre/);
 assert.match(shop,/FUSION_SHIP_CARDS\.map\(genericCardTile\)/);
});
