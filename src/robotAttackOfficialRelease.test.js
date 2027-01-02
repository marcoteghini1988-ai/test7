import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import * as p from './overhaul/progressionCatalog.js';
import {EXPANSION_WEAPON_CARDS} from './fleetNext/robotExpansionCatalog.js';
import {NEXT_WEAPON_COLLECTION_CARDS,canSelectNewGeneric,buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';
import {fullBleedFields} from './legendaryFronts.js';
import {LEGACY_ROBOT_PLACEMENT_COSTS} from './fleetNext/robotLegacyEnergy.js';
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
const h=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
test('The 554 additions append, without shifting the 714 previous catalog IDs, rewards, or reference decks',()=>{
 const old=p.OFFICIAL_CARD_CATALOG.filter(c=>!c.expansion&&!c.comboPairId);assert.equal(p.OFFICIAL_CARD_CATALOG.filter(c=>!c.standaloneCombo&&!c.comboPairId).length,1268);assert.equal(p.OFFICIAL_CARD_CATALOG.length,1370);assert.equal(p.OFFICIAL_CARD_CATALOG.slice(1268,1321).filter(c=>c.standaloneCombo).length,53);assert.equal(p.OFFICIAL_CARD_CATALOG.slice(1321,1330).filter(c=>c.standaloneCombo).length,9);assert.equal(p.OFFICIAL_CARD_CATALOG.slice(1330).filter(c=>c.comboPairId).length,40);assert.equal(p.OFFICIAL_CARD_CATALOG.filter(c=>c.category==="Robot Attack").length,966);assert.equal(old.length,714);assert.deepEqual(p.OFFICIAL_CARD_CATALOG.slice(0,714),old);
 assert.equal(h(old.map(c=>c.id)),'4e9aa95c3e00f77490653fd86e4addb7ef41ef90d9110819f99a1e0039ccfb47');
 assert.equal(h(old.map(c=>[c.id,p.acquisitionFor(c.id),p.approvedCardAcquisitionStatus(c.id),p.approvedWagerCardEligible(c.id)])),'d5b8246635e95addb08d7b9a58b14b71bbf8d9c7b1e220b6fecd14b4f2d21261');
 assert.equal(h([p.PREBUILT_EXCLUSIVE_IDS,p.LEVEL_CARD_REWARDS,p.SECRET_REGION_CARD_REWARDS,p.CAMPAIGN_STAR_REWARDS]),'a4804a4e264378b666641fd79a9af7595dcbb2d38b22b07fbdbbd39a6106537d');
 assert.equal(h([p.PREBUILT_DECKS,p.approvedReferenceDecks()]),'2c0ea40ee2ac1d5c498a77e33a7951379deaeb58255449620ba041e1fe2ec882');
});
test('All 554 can be acquired by rarity and selected under the existing deck and inventory limits',()=>{
 for(const c of EXPANSION_WEAPON_CARDS){assert.ok(canSelectNewGeneric(c.id));assert.equal(p.acquisitionFor(c.id).kind,'pack');assert.ok(p.approvedOrdinaryPackPool(c.rarita,{element:c.elementId}).includes(c.id));const inv={credits:1000,owned:{}};const quote=p.quoteApprovedSingleCard(inv,c.id,'Leggendaria');assert.equal(quote.ok,true,c.id);assert.equal(quote.inventory.owned[c.id],1);assert.equal(inv.owned[c.id],undefined);assert.deepEqual(buildNextBaseDeck(quote.inventory,'N00',1,[c.id]).baseDeck,[c.id]);}
 assert.equal(NEXT_WEAPON_COLLECTION_CARDS.length,864);assert.equal(CURRENT_WEAPON_CARDS.length,310);assert.equal(Object.keys(LEGACY_ROBOT_PLACEMENT_COSTS).length,92);assert.equal(NEXT_WEAPON_COLLECTION_CARDS.filter(c=>fullBleedFields(c.id,'it').cost!=='0 Energia').length,329);
});
