#!/usr/bin/env python3
"""Install Voltèra simulation card receipts into a disposable full-game source."""
import os,sys
from pathlib import Path
if len(sys.argv)!=2 or os.environ.get('STAGE_NATIVE_UNLOCKS')!='1':
    raise SystemExit('STAGE_NATIVE_UNLOCKS=1 python voltera-premi/install.py <checkout-staging>')
root=Path(sys.argv[1]).resolve(); source=Path(__file__).parent
fleet=root/'src/fleetNext/collection.js'; bridge=root/'src/overhaul/CampagnaCollaudo.jsx'
module=bridge.with_name('volteraCardRewards.js')
if module.exists():raise SystemExit('Premi Voltèra già installati')
changes={module:(source/'volteraCardRewards.js').read_text()}
def replace(path,a,b,prefix=''):
    s=path.read_text()
    if s.count(a)!=1:raise SystemExit(f'Punto non univoco: {path} {a}')
    changes[path]=prefix+s.replace(a,b)
replace(fleet,' candidate.credits=clampInt(value.credits,0,1e9);',''' // This small pending/replay journal is included only in scoped staging
 // storage, and saved atomically with the card increment.
 if(globalThis.__eclissiStageStorage===true){
  const valid=id=>typeof id==='string'&&id.length<120&&generalCard(id)?.rarita==='Comune'&&generalCard(id).playable!==false&&!generalCard(id).archiveOnly;
  candidate.stageVolteraCards=Object.fromEntries([7,8,9].map(n=>[n,value.stageVolteraCards?.[n]]).filter(([,id])=>valid(id)));
 }
 candidate.credits=clampInt(value.credits,0,1e9);''')
replace(bridge,"   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';","""   if(isVolteraCardRewardRequest(event.data)){
    void receiveVolteraCardReward(event,el,{active,suspended,locale});
    return;
   }
   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';""",
 "import {isVolteraCardRewardRequest,receiveVolteraCardReward} from './volteraCardRewards.js';\n")
catalog=bridge.with_name('progressionCatalog.js')
replace(catalog, " const pack=entry&&market?{...entry,price:market.price(entry.price)}:entry;",
 " const pack=entry&&market?{...entry,price:approvedShopPackPrice(entry,market)}:entry;")
anchor="export function quoteApprovedShopPack("
if changes[catalog].count(anchor)!=1:raise SystemExit('Preventivo pacchetto non univoco')
changes[catalog]=changes[catalog].replace(anchor,'''// Only the approved first Voltèra pack changes price, never Home or other cities.
export const approvedShopPackPrice=(entry,market)=>globalThis.__eclissiStageStorage===true&&
 market?.city==='fulmine'&&entry.id==='shop-pack-0'?15:market?.price(entry.price)??entry.price;
'''+anchor)
shop=bridge.with_name('ShopTrialRoom.jsx')
view=shop.read_text()
import_token='import {APPROVED_SHOP_PACKS,'
old_price='cash(market?.price(chosen.price)??chosen.price)'
if view.count(import_token)!=1 or view.count(old_price)!=2:raise SystemExit('Prezzi del banco pacchetti non univoci')
changes[shop]=view.replace(import_token,'import {approvedShopPackPrice,APPROVED_SHOP_PACKS,').replace(old_price,'cash(approvedShopPackPrice(chosen,market))')
for path,s in changes.items():path.write_text(s)
print('Voltèra: premi Comune ufficiali solo dai mazzi avversari, sim 3★; premio e ricevuta atomici.')
