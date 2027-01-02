import test from 'node:test';
import assert from 'node:assert/strict';
import {ROBOT_COMBO_PAIRS,ROBOT_COMBO_CARDS} from './fleetNext/robotComboCards.js';
import {STANDALONE_COMBO_ROWS} from './fleetNext/standaloneComboData.js';
import {dedicatedComboInfo,dedicatedPackGroups,dedicatedPackContentsValid} from './fleetNext/pairedComboAcquisition.js';
import {approvedOrdinaryPackPool,approvedOrdinarySinglePool,approvedWagerCardEligible,quoteApprovedSingleCard,approvedShopPacksForMarket,quoteApprovedShopPack,purchaseApprovedShopPack,OFFICIAL_CARD_CATALOG,APPROVED_SHOP_PACKS,acquisitionFor,drawApprovedProgressionCards,approvedShopDecks} from './overhaul/progressionCatalog.js';
import {buyNextCommonCard} from './fleetNext/nextDeckLoadout.js';
import {createFleetInventory,normalizeFleetInventory} from './fleetNext/collection.js';
const home=null,themes=['ionic','plasma','refrigerant','cryogenic','aerial','mineral','metallic','radiant','void','gravity'];
const markets=[home,...themes.map(element=>({element,price:()=>1}))];
const allIds=[...ROBOT_COMBO_CARDS.map(c=>c.id),...STANDALONE_COMBO_ROWS.map(c=>c.id)];
const stock=()=>({...createFleetInventory(),credits:999999,owned:{}});
test('all 102 combos and pair halves have exactly one dedicated acquisition shop; no ordinary acquisition',()=>{
 assert.equal(allIds.length,102);
 for(const id of allIds){
  const c=OFFICIAL_CARD_CATALOG.find(x=>x.id===id);assert(c);const info=dedicatedComboInfo(id);
  assert.equal(acquisitionFor(id).kind,'dedicated-pack');
  assert.equal(markets.filter(m=>approvedShopPacksForMarket(m).filter(p=>p.kind==='dedicated').some(p=>dedicatedPackGroups(p,m).some(g=>g.includes(id)))).length,1,id);
  for(const market of markets){
   assert(!approvedOrdinaryPackPool(info.rarity,market).includes(id));
   assert(!approvedOrdinarySinglePool(info.rarity,market).includes(id));
   assert(!quoteApprovedSingleCard(stock(),id,'Leggendaria',market).ok);
  }
  assert(!approvedWagerCardEligible(id));assert(!buyNextCommonCard(stock(),id).ok);
 }
 assert.deepEqual(APPROVED_SHOP_PACKS.map(p=>p.price),[160,375,800,1600,205,545]);
 for(const m of markets)assert(!approvedShopDecks(m).some(d=>d.cards.some(id=>allIds.includes(id))));
});
test('shop placement and prices use registered targeted price divided by five times guaranteed count and no old conversion',()=>{
 for(const m of markets){
  const list=approvedShopPacksForMarket(m).filter(p=>p.kind==='dedicated');
  assert.equal(list.length,m?3:5);
  for(const p of list){
   const prices=m?{Rara:20,Epica:40,Leggendaria:60}:{Rara:4000,Epica:5000,Leggendaria:6000};
   assert.equal(p.price,prices[p.rarity]*p.count);
   const groups=dedicatedPackGroups(p,m);
   assert(groups.every(g=>g.every(id=>dedicatedComboInfo(id).shopElement===(m?.element??null))));
   if(m)assert.equal(p.type,'combo');
   assert(!quoteApprovedShopPack(stock(),p.id,'Comune',0,m).ok);
  }
 }
 assert(!quoteApprovedShopPack(stock(),'shop-pack-combinata-epica','Leggendaria',0,{element:'ionic',price:n=>n}).ok);
 assert.equal(ROBOT_COMBO_PAIRS.length,20);
});
test('sealed random purchases: full matching two cards for each combinata, one whole Combo, exact cost, atomic state',()=>{
 for(const m of markets)for(const p of approvedShopPacksForMarket(m).filter(p=>p.kind==='dedicated')){
  const groups=dedicatedPackGroups(p,m);
  for(let i=0;i<groups.length;i++){
   const inv=stock(),a=purchaseApprovedShopPack(inv,p.id,'Leggendaria',()=> (i+.5)/groups.length,0,m);
   assert(a.ok);assert.deepEqual(a.cards,groups[i]);assert(dedicatedPackContentsValid(p.id,a.cards));
   assert.equal(a.inventory.credits,inv.credits-p.price);assert.equal(a.inventory.packsOpened,1);assert.deepEqual(inv.owned,{});
   assert(a.cards.every(id=>a.inventory.owned[id]===1));
   const receipt={id:p.id,stage:'sealed',cards:a.cards.map(id=>({id,fresh:true})),turned:[]};
   const saved=normalizeFleetInventory({...a.inventory,market:{revision:1,pack:receipt}});
   assert.deepEqual(saved.market.pack,receipt);assert.equal(saved.credits,a.inventory.credits);
   assert.deepEqual(normalizeFleetInventory({...saved,market:{revision:2,pack:{...receipt,stage:'cards',turned:[0]}}}).market.pack.turned,[0]);
   assert.equal(normalizeFleetInventory({...saved,market:{revision:2,pack:{...receipt,cards:receipt.cards.slice(1)}}}).market.pack,null);
  }
  const short={...stock(),credits:p.price-1};assert(!purchaseApprovedShopPack(short,p.id,'Leggendaria',()=>0,0,m).ok);
  const full={...stock(),owned:Object.fromEntries(groups.map(g=>[g[0],12]))};
  assert(!purchaseApprovedShopPack(full,p.id,'Leggendaria',()=>0,0,m).ok);
  assert(!purchaseApprovedShopPack(stock(),p.id,'Leggendaria',()=>1,0,m).ok);
 }
});
test('mispaired receipts cannot be resumed and normal rewards cannot leak special cards',()=>{
 const ids=ROBOT_COMBO_PAIRS.filter(p=>p.rarity==='Epica');
 assert(!dedicatedPackContentsValid('shop-pack-combinata-epica',[ids[0].cards[0].id,ids[1].cards[1].id]));
 const reward=drawApprovedProgressionCards(stock(),20,'Leggendaria',()=>.9999);
 assert(reward.ok);assert(!reward.cards.some(id=>allIds.includes(id)));
});
