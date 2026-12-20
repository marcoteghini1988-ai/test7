#!/usr/bin/env python3
"""Stage-only Home Market confirmation; excludes territory markets and Legacy screens."""
from pathlib import Path
import os,sys,shutil
if os.getenv('STAGE_NATIVE_UNLOCKS')!='1':raise SystemExit('stage-only')
target=Path(sys.argv[1])/'src/overhaul/ShopTrialRoom.jsx'
s=target.read_text()
imp="import {homeCreditOffer,homeCreditPayment,homeCreditSuffix} from './stageHomeCredit.js';\nimport {useHomePrismConfirmation} from './StageHomePrismDialog.jsx';\n"
def replace(old,new):
 global s
 assert s.count(old)==1, repr(old)
 s=s.replace(old,new)
if imp not in s:
 replace(' const [confirm,ask]=useState(false);',' const [confirm,ask]=useState(false);\n const [requestPrisms,prismDialog]=useHomePrismConfirmation(market?.label);')
 replace('  <MarketWalk {...{position,move,page,open,title,t,r,label,level,pending,market}}/>','  {prismDialog}\n  <MarketWalk {...{position,move,page,open,title,t,r,label,level,pending,market}}/>')
 replace('async function transact(action){','async function transact(action,confirmedPrisms){')
 replace('runTerritoryMarket(market,inv,level,action);','runTerritoryMarket(market,inv,level,action,confirmedPrisms);')
 replace('const q=quoteApprovedShopPack(inv,chosen.id,r,undefined,market);','const q=homeCreditOffer(inv,market,source=>quoteApprovedShopPack(source,chosen.id,r,undefined,market));')
 # The earlier Voltèra installer owns the 15-credit pack tariff. Retain its
 # calculator in the enabled lane (and do not touch the disabled price lane).
 pack_price="cash(approvedShopPackPrice(chosen,market))" if "cash(approvedShopPackPrice(chosen,market))" in s else "cash(market?.price(chosen.price)??chosen.price)"
 pack_label="q.ok?t.open+' · '+"+pack_price
 replace(pack_label,pack_label+"+homeCreditSuffix(q)")
 replace('const quote=deck&&quoteApprovedShopDeck(inv,deck.id,r,market);','const quote=deck&&homeCreditOffer(inv,market,source=>quoteApprovedShopDeck(source,deck.id,r,market));')
 replace('const single=inspect&&quoteApprovedSingleCard(inv,inspect,r,market);','const single=inspect&&homeCreditOffer(inv,market,source=>quoteApprovedSingleCard(source,inspect,r,market));')
 replace("single.ok?t.buy+' · '+cash(single.price)","single.ok?t.buy+' · '+cash(single.price)+homeCreditSuffix(single)")
 replace('{quote.ok?t.buy:t.low} · {cash(quote.price)}</button>','{quote.ok?t.buy:t.low} · {cash(quote.price)}{homeCreditSuffix(quote)}</button>')
 replace(''' function buyCard(){
  transact((source,village)=>{
   const result=quoteApprovedSingleCard(source,inspect,village.shopRarity,market);
   if(result.price!==single.price||source.owned[inspect]!==inv.owned[inspect])return {notice:t.changed};
   return {...result,single:inspect};
  });
 }''',''' async function buyCard(){
  const approved=await requestPrisms(single);
  if(approved===false)return;
  transact((source,village)=>{
   const run=wallet=>quoteApprovedSingleCard(wallet,inspect,village.shopRarity,market);
   const preview=homeCreditOffer(source,market,run);
   if(preview.price!==single.price||source.owned[inspect]!==inv.owned[inspect])return {notice:t.changed};
   return {...homeCreditPayment(source,market,run,run,approved),single:inspect};
  },approved?.territory);
 }''')
 replace(''' function buyDeck(){
  transact((source,village)=>{
   const result=quoteApprovedShopDeck(source,deck.id,village.shopRarity,market);
   if(!quote.ok||!quote.missingCount||result.price!==quote.price||result.missingCount!==quote.missingCount||
      deck.cards.some(id=>source.owned[id]!==inv.owned[id]))return {notice:t.changed};
   return result.ok?{...result,notice:t.done}:result;
  });
 }''',''' async function buyDeck(){
  const approved=await requestPrisms(quote);
  if(approved===false)return;
  transact((source,village)=>{
   const run=wallet=>quoteApprovedShopDeck(wallet,deck.id,village.shopRarity,market);
   const preview=homeCreditOffer(source,market,run);
   if(!quote.missingCount||preview.price!==quote.price||preview.missingCount!==quote.missingCount||
      deck.cards.some(id=>source.owned[id]!==inv.owned[id]))return {notice:t.changed};
   const result=homeCreditPayment(source,market,run,run,approved);
   return result.ok?{...result,notice:t.done}:result;
  },approved?.territory);
 }''')
 replace(''' function packBuy(pack){
  transact((source,village,current)=>{
   if(current)return;
   const result=purchaseApprovedShopPack(source,pack.id,village.shopRarity,undefined,undefined,market);''',''' async function packBuy(pack){
  const quote=wallet=>quoteApprovedShopPack(wallet,pack.id,r,undefined,market);
  const approved=await requestPrisms(homeCreditOffer(inv,market,quote));
  if(approved===false)return;
  transact((source,village,current)=>{
   if(current)return;
   const run=wallet=>quoteApprovedShopPack(wallet,pack.id,village.shopRarity,undefined,market);
   const buy=wallet=>purchaseApprovedShopPack(wallet,pack.id,village.shopRarity,undefined,undefined,market);
   const result=homeCreditPayment(source,market,run,buy,approved);''')
 replace("return {...result,packState:{id:pack.id,cards,stage:'sealed',turned:[]}};\n  });","return {...result,packState:{id:pack.id,cards,stage:'sealed',turned:[]}};\n  },approved?.territory);")
 target.write_text(imp+s)
for f in ('stageHomeCredit.js','StageHomePrismDialog.jsx','StageHomePrismDialog.css'):
 shutil.copyfile(Path(__file__).with_name(f),target.with_name(f))
