#!/usr/bin/env python3
"""Stage-only economic confirmation, including existing non-Prism prices."""
import os,sys
from pathlib import Path
assert os.getenv('STAGE_NATIVE_UNLOCKS')=='1','Solo collaudo.'
root=Path(sys.argv[1])/'src'/'overhaul'
def edit(file,*pairs):
 p=root/file; s=p.read_text()
 for old,new in pairs:
  assert s.count(old)==1,(file,repr(old),s.count(old))
  s=s.replace(old,new)
 p.write_text(s)
edit('stageHomeCredit.js',
 (""" if(globalThis.__eclissiStageStorage!==true||original.ok||original.reason!=='Crediti insufficienti')return original;""",""" if(globalThis.__eclissiStageStorage!==true)return original;
 const cashPrice=original.price??original.pack?.price;
 if(original.ok){
  if(!Number.isSafeInteger(cashPrice)||cashPrice<=0)return original;
  return {...original,homeCreditPlan:{credits:cashPrice,price:cashPrice,missing:0,count:0,plain:true,
   creditLabel:market?'Crediti '+market.label:'Crediti'}};
 }
 if(original.reason!=='Crediti insufficienti')return original;"""),
 (""" if(market)return runPurchase(source); // Territory is authorized and committed atomically by its bridge.""",""" if(market){
  const quote=runQuote(source),price=quote.price??quote.pack?.price;
  if(!quote.ok)return quote;
  if(price>0&&(!accepted||accepted.price!==price))
   return {ok:false,notice:'Il saldo o il prezzo è cambiato. Controlla e conferma di nuovo.'};
  return runPurchase(source); // The bridge revalidates the spend and revision for this city.
 }"""),
 (" if(!plan)return runPurchase(source);"," if(!plan||plan.plain)return runPurchase(source);"),
 ("q?.homeCreditPlan?' · '","q?.homeCreditPlan?.count?' · '"))
edit('StageHomePrismDialog.jsx',
 ("setChoosing(!chosen&&!qu.homeCreditPlan.direct);","setChoosing(!chosen&&!qu.homeCreditPlan.direct&&qu.homeCreditPlan.count>0&&!qu.homeCreditPlan.lines);"),
 ("{choosing?'Dettagli del costo':offer.direct?'Confermi l’accelerazione?':'Confermi il pagamento?'}",
  "{choosing?'Dettagli del costo':offer.title||(offer.direct?'Confermi l’accelerazione?':'Confermi il pagamento?')}"),
 ("</small></div>:<div id={id+'-cost'}>","""</small></div>:offer.lines?
   <ul id={id+'-cost'}>{offer.lines.map((line,i)=><li key={i}>{line}</li>)}</ul>:
  offer.plain||offer.count===0?<div id={id+'-cost'}><p>{offer.credits} {credits}</p></div>:<div id={id+'-cost'}>"""))
edit('VillagePanels.jsx',
 ("const payment=stageAccess()&&offer.reason==='credits'?quoteStageVillageUpgrade(inventory,track,playerLevel).homeCreditPlan:null;",
  "const payment=stageAccess()&&offer.plan?quoteStageVillageUpgrade(inventory,track,playerLevel).homeCreditPlan:null;"),
 ("{compact&&payment&&<p className=", "{compact&&payment?.count>0&&<p className="),
 ("data-action={compact?(payment?'prismi':'migliora'):undefined}", "data-action={compact?(payment?.count>0?'prismi':'migliora'):undefined}"),
 ("}>{compact?(payment?'Usa '", "}>{compact?(payment?.count>0?'Usa '"),
 (""" const status=approvedMotherRepairStatus(inventory,c.instanceId,now);
 if(status.available&&!hangar)return null;""",""" const status=approvedMotherRepairStatus(inventory,c.instanceId,now);
 const [confirmRepair,repairDialog]=useHomePrismConfirmation();
 if(status.available&&!hangar)return null;"""),
 (""" function repair(){
  try{
   const r=redeemApprovedRepairUnit(c.instanceId);""",""" async function repair(){
  if(stageAccess()){
   const approved=await confirmRepair({ok:true,homeCreditPlan:{title:'Confermi la riparazione?',lines:['1 Riparazione']}});
   if(!approved)return;
  }
  try{
   const run=()=>redeemApprovedRepairUnit(c.instanceId);
   const r=stageAccess()&&navigator.locks?await navigator.locks.request(FLEET_INVENTORY_KEY,run):run();"""),
 (""" if(hangar)return <div className="bay-repair">
  <button""",""" if(hangar)return <div className="bay-repair">
  {repairDialog}<button"""),
 (""" return <div className="bay-repair">
  {status.job&&""",""" return <div className="bay-repair">
  {repairDialog}{status.job&&"""))
edit('ApprovedCryptPanel.jsx',
 ("const accepted=plan.count?await confirmCrypt","const accepted=plan.price>0?await confirmCrypt"))
edit('stageCurrency.js',
 ("if((plan.count>0)!==!!accepted","if((plan.price>0)!==!!accepted"))
edit('ShopTrialRoom.jsx',
 (""" function exchange(){
  transact((source,village,current)=>{
   if(current||grouped(inputs).some(([id,count])=>exchangeable(source,id)<count))return;
   const result=exchangeApprovedDuplicateCards(source,rarity,inputs,""",""" async function exchange(){
  const cards=[...inputs], target=rarity;
  if(globalThis.__eclissiStageStorage===true){
   if(!cards.length)return;
   const approved=await requestPrisms({ok:true,homeCreditPlan:{title:'Confermi lo scambio?',lines:grouped(cards).map(([id,count])=>count+' × '+name(id))}});
   if(!approved)return;
  }
  transact((source,village,current)=>{
   if(current||grouped(cards).some(([id,count])=>exchangeable(source,id)<count))return;
   const result=exchangeApprovedDuplicateCards(source,target,cards,"""),
 ("packState:{kind:'exchange',rarity,cards:[{id,fresh:!source.owned[id]}]","packState:{kind:'exchange',rarity:target,cards:[{id,fresh:!source.owned[id]}]"))
