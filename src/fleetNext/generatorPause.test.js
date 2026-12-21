import test from 'node:test';
import assert from 'node:assert/strict';
import {card,effectiveDeck,NEXT_COMMON_CARDS} from './rules.js';
import {buildCampaignNpcDeck} from './npcDeck.js';
import {createFleetInventory,readFleetInventory,writeFleetInventory} from './collection.js';
import {canSelectNewGeneric,buyNextCommonCard,approvedBattleDeck,saveApprovedDeckSlot} from './nextDeckLoadout.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {approvedOrdinaryPackPool,approvedReferenceDecks,approvedShopDecks,approvedCardAcquisitionStatus,quoteApprovedSingleCard,acquisitionFor,PACK_POOL_BY_RARITY} from '../overhaul/progressionCatalog.js';
const ids=[...'crel'].map(r=>'sys-generator-minus-'+r);
const positive='sys-generator-plus-c';
const duel=deck=>createFleetNextBattle({shipA:'L01',shipB:'L01',levelA:5,levelB:5,deckA:deck,deckB:deck,mode:'pvp',seed:52,ruleset:HP_SYNC_RULESET});
test('Only the four generator sabotages are paused for new acquisition and play',()=>{
 for(const c of NEXT_COMMON_CARDS)assert.equal(canSelectNewGeneric(c.id),!ids.includes(c.id));
 for(const id of ids){
  const c=card(id),r=c.rarita;
  assert.equal(c.designId,'draft-'+id);
  assert.equal(acquisitionFor(id),null);
  assert.equal(approvedCardAcquisitionStatus(id).available,false);
  assert(!approvedOrdinaryPackPool(r).includes(id)&&!PACK_POOL_BY_RARITY[r].includes(id));
  assert(approvedOrdinaryPackPool(r).includes(id.replace('minus','plus')));
  assert(!quoteApprovedSingleCard({...createFleetInventory(),credits:999999},id,'Leggendaria').ok);
  assert(!buyNextCommonCard({...createFleetInventory(),credits:999999},id).ok);
  for(let seed=1;seed<=30;seed++)assert(!buildCampaignNpcDeck('L01',5,r,seed).some(k=>ids.includes(k)));
  assert.deepEqual(effectiveDeck([id,c.designId,positive],'L01',5),[positive]);
 }
 for(const d of [...approvedReferenceDecks(),...approvedShopDecks()])assert(d.cards.length===40&&!d.cards.some(k=>ids.includes(k)));
});
test('Two saves preserve owned copies and all saved slots, invalid deck is refused without changing it',()=>{
 const inv=createFleetInventory(),deck=[ids[0],ids[0],positive,...approvedShopDecks()[0].cards.filter(x=>x!==positive).slice(0,37)];
 assert.equal(deck.length,40);
 inv.owned={};for(const id of deck)inv.owned[id]=(inv.owned[id]||0)+1;
 inv.village.savedDecks=[deck,null,null];
 const store=new Map(),io={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 let saved=inv;
 for(let i=0;i<2;i++){
  writeFleetInventory(saved,io);saved=readFleetInventory(io);
  assert.equal(saved.owned[ids[0]],2);assert.equal(saved.owned[positive],1);assert(!saved.retiredOwned?.[ids[0]]);
  assert.deepEqual(saved.village.savedDecks,[deck,null,null]);
 }
 const before=structuredClone(saved);
 assert.match(approvedBattleDeck(saved).reason,/sospeso/);assert(!saveApprovedDeckSlot(saved,0,deck).ok);
 assert.deepEqual(saved,before);
 const b=duel([...ids,positive]);
 for(const side of Object.values(b.sides))assert.deepEqual([...side.hand,...side.deck],[positive]);
});
test('Amplification and already dealt sabotage in a resumed battle still resolve',()=>{
 for(const id of [positive,...ids]){
  const b=duel([positive]);b.sides.A.hand=[id];
  const r=resolveFleetNextTurn(b,'A',{pass:true,cards:[0]},1000);
  assert(r.ok,r.reason);assert(r.battle.sides[id===positive?'A':'B'].systemCardEffects.some(e=>e.id===id));
 }
});
