import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {APPROVED_VILLAGE_TRACKS,approvedVillageView,startApprovedVillageUpgrade,approvedVillageUpgradeOffer,approvedMapArchive} from './villageProgression.js';
import {createFleetInventory,writeFleetInventory,readFleetInventory,purchaseApprovedVillageUpgrade} from '../fleetNext/collection.js';
import {saveApprovedDeckSlot,selectApprovedDeckSlot,approvedBattleDeck} from '../fleetNext/nextDeckLoadout.js';
import {grantStarterDeck} from './starterDecks.js';
import {readShipCollection,grantShipCard,writeShipCollection,equipApprovedCarriedMothers} from '../shipCollection.js';
import {createSupportCollection,grantSupportInstance,equipApprovedSupportInstance,approvedEquippedSupportRoster} from '../fleetNext/supportCollection.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const funded=()=>({...createFleetInventory(),minerals:1000,credits:50});
const done=(inventory,id,now=1000)=>{
 const started=startApprovedVillageUpgrade(inventory,id,99,now);
 assert.ok(started.ok,started.reason);
 const ready=started.inventory.village.tracks[id].job.readyAt;
 return {...started.inventory,village:approvedVillageView(started.inventory,ready).village};
};
test('Five approved levels, no avatar logic or accidental slot coupling',()=>{
 assert.deepEqual(Object.fromEntries(Object.entries(APPROVED_VILLAGE_TRACKS).map(([k,v])=>[k,v.max])),{arena:4,shop:4,hangar:3,deckSlots:3,motherSlots:3});
 const v=approvedVillageView(funded(),1000);assert.equal(v.shopRarity,'Comune');assert.equal(v.supportBays,0);
 assert.equal(v.deckSlots,1);assert.equal(v.motherSlots,1);assert.deepEqual(v.arenaModes,['normal']);
});
test('Independent timed upgrades spend mineral only and settle one level',()=>{
 const first=funded(),r=startApprovedVillageUpgrade(first,'deckSlots',99,1000);
 assert.ok(r.ok);assert.equal(r.inventory.credits,first.credits);assert.equal(r.inventory.minerals,first.minerals-r.spent);
 assert.equal(approvedVillageView(r.inventory,1001).deckSlots,1);
 assert.equal(approvedVillageUpgradeOffer(r.inventory,'deckSlots',99,1001).reason,'working');
 const v=approvedVillageView(r.inventory,r.inventory.village.tracks.deckSlots.job.readyAt);
 assert.equal(v.deckSlots,2);assert.equal(v.motherSlots,1);assert.equal(v.supportBays,0);
 const second=done({...r.inventory,village:v.village},'motherSlots',1000000);
 assert.equal(approvedVillageView(second,1e9).motherSlots,2);assert.equal(approvedVillageView(second,1e9).deckSlots,2);
 assert.equal(startApprovedVillageUpgrade(first,'shop',1,1000).reason,'xp');
 assert.equal(startApprovedVillageUpgrade({...first,minerals:0},'shop',99,1000).reason,'minerals');
});
test('Arena four levels and Shop/Hangar caps match approved unlocks',()=>{
 let inv=funded();
 inv=done(inv,'arena',1000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers']);
 inv=done(inv,'arena',2000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers','arenas','daily']);
 inv=done(inv,'arena',3000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers','arenas','daily','elite']);
 assert.equal(startApprovedVillageUpgrade(inv,'arena',99,1000).reason,'max');
 inv=done(inv,'shop',1000);assert.equal(approvedVillageView(inv,1e9).shopRarity,'Rara');
 inv=done(inv,'hangar',1000);assert.equal(approvedVillageView(inv,1e9).supportBays,1);
});
test('Persistent upgrade state and wallet survive reopening, without granting before clock',()=>{
 const s=storage();writeFleetInventory(funded(),s);
 const r=purchaseApprovedVillageUpgrade('deckSlots',99,s);assert.ok(r.ok);
 const reopened=readFleetInventory(s);
 assert.equal(reopened.minerals,1000-r.spent);
 assert.ok(reopened.village.tracks.deckSlots.job);
 assert.equal(approvedVillageView(reopened).deckSlots,1);
 assert.equal(approvedVillageView(reopened).motherSlots,1);
});
test('Saved deck slots preserve contents independently and require forty owned legal cards for battle',()=>{
 let inv=funded();const starter=grantStarterDeck(inv,'balanced',{motherId:'N00'});assert.ok(starter.ok);inv=starter.inventory;
 assert.equal(saveApprovedDeckSlot(inv,1,starter.deck,1000).ok,false);
 let result=saveApprovedDeckSlot(inv,0,starter.deck,1000);assert.ok(result.ok);
 inv=result.inventory;assert.equal(approvedBattleDeck(inv,1000).ok,true);
 inv=done(inv,'deckSlots',2000);result=saveApprovedDeckSlot(inv,1,starter.deck.slice(0,10),1e9);assert.ok(result.ok);
 inv=selectApprovedDeckSlot(result.inventory,1,1e9).inventory;
 assert.equal(approvedBattleDeck(inv,1e9).ok,false);
 inv=selectApprovedDeckSlot(inv,0,1e9).inventory;assert.deepEqual(approvedBattleDeck(inv,1e9).deck,starter.deck);
 assert.equal(approvedVillageView(inv,1e9).motherSlots,1);
});
test('Carried Mothers and Support bays are separate and persist active choice',()=>{
 const s=storage();let ships=readShipCollection(s);ships=grantShipCard(grantShipCard(ships,'C01'),'C02');
 const ids=ships.cards.map(c=>c.instanceId);let inv=funded();
 assert.throws(()=>equipApprovedCarriedMothers(ships,inv,ids,ids[0],1000),/slot/);
 inv=done(done(inv,'motherSlots',1000),'motherSlots',2000);
 const equipped=equipApprovedCarriedMothers(ships,inv,ids,ids[2],1e9);
 writeShipCollection(equipped,s);assert.equal(readShipCollection(s).loadout[0],ids[2]);assert.equal(readShipCollection(s).loadout.length,3);
 assert.equal(approvedVillageView(inv,1e9).deckSlots,1);
 let support=grantSupportInstance(createSupportCollection(),'support-model-n00');
 const unit=support.owned[0];assert.throws(()=>equipApprovedSupportInstance(support,inv,0,unit.instanceId,1e9),/bloccata/);
 inv=done(inv,'hangar',1000);support=equipApprovedSupportInstance(support,inv,0,unit.instanceId,1e9);
 assert.equal(approvedEquippedSupportRoster(support,inv,1e9).length,1);
 assert.equal(approvedVillageView(inv,1e9).motherSlots,3);
});

test('Four map archive entries, only campaign is available before configured fragments',()=>{
 const inv=funded();const maps=approvedMapArchive(inv,{},1000);
 assert.deepEqual(maps.map(m=>m.id),['campaign','mythic','treasure','keys']);
 assert.deepEqual(maps.filter(m=>m.complete).map(m=>m.id),['campaign']);
 inv.village.mapFragments.mythic=['a','a'];
 assert.equal(approvedMapArchive(inv,{mythic:['a','b']},1000).find(m=>m.id==='mythic').complete,false);
 inv.village.mapFragments.mythic.push('b');
 assert.equal(approvedMapArchive(inv,{mythic:['a','b']},1000).find(m=>m.id==='mythic').complete,true);
});
test('Approved village is mounted by real App Home and same-origin bridge connects buildings',()=>{
 const app=readFileSync(new URL('../App.tsx',import.meta.url),'utf8');
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 const bridge=readFileSync(new URL('../../public/world2475/scripts/overhaul/helios-home.html',import.meta.url),'utf8');
 assert.match(app,/APPROVED_TOUCH_HOME_RELEASE_READY \? <ApprovedVillageHome/);
 assert.match(home,/event.origin!==window.location.origin/);
 assert.match(home,/event.source!==frame.current\?\.contentWindow/);
 assert.match(home,/ApprovedAssettoPanel/);assert.match(home,/ApprovedShopVillagePanel/);assert.match(home,/ApprovedHangarPanel/);
 assert.doesNotMatch(home,/exploration-avatar|roadRoute/);
 assert.match(bridge,/eclissi:open-building/);assert.match(bridge,/event.source!==window.parent/);
});
