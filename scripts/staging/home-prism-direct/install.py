#!/usr/bin/env python3
"""Stage-only explicit confirmation before direct Prism acceleration; no exchange rate here."""
import os,sys
from pathlib import Path
if os.getenv('STAGE_NATIVE_UNLOCKS')!='1':raise SystemExit('stage-only')
src=Path(sys.argv[1])/'src'
pan=src/'overhaul/VillagePanels.jsx'
dlg=src/'overhaul/StageHomePrismDialog.jsx'
core=src/'fleetNext/collection.js'
def patch(path,changes,marker):
 s=path.read_text()
 if marker in s:return
 for old,new in changes:
  assert s.count(old)==1,(str(path),old)
  s=s.replace(old,new)
 path.write_text(s)
patch(dlg,[("  <b id={id+'-title'}>Confermi il pagamento?</b>","  <b id={id+'-title'}>{offer.direct?'Confermi l’accelerazione?':'Confermi il pagamento?'}</b>"),
 ("  <div id={id+'-cost'}>","  {offer.direct?<div id={id+'-cost'}><p>{offer.count} {offer.count===1?'Prisma':'Prismi'}</p><small>Il lavoro terminerà subito.</small></div>:<div id={id+'-cost'}>"),
 ("  </div>\n  <footer>","  </div>}\n  <footer>")],"offer.direct")
patch(core,[("export function redeemApprovedAcceleration(kind,id,storage=globalThis.localStorage){\n const result=spendApprovedAcceleration(readFleetInventory(storage),kind,id);",'''export function redeemApprovedAcceleration(kind,id,storage=globalThis.localStorage,approvedStageQuote){
 const source=readFleetInventory(storage), now=Date.now();
 if(globalThis.__eclissiStageStorage===true){
  const quote=quoteApprovedAcceleration(source,kind,id,now);
  if(!quote.ok||!approvedStageQuote||approvedStageQuote.count!==quote.cost||approvedStageQuote.startedAt!==quote.job.startedAt||approvedStageQuote.readyAt!==quote.job.readyAt)
   return {ok:false,reason:'changed',inventory:source};
 }
 const result=spendApprovedAcceleration(source,kind,id,now);''')],"approvedStageQuote")
# Ensure the canonical quote is in collection's existing imports.
s=core.read_text()
imp="import {quoteApprovedAcceleration} from '../overhaul/villageProgression.js';\n"
if 'quoteApprovedAcceleration' not in s.split('export function redeemApprovedAcceleration',1)[0]:
 core.write_text(imp+s)
patch(pan,[("export function ApprovedAccelerationButton({kind,id,locale='it'}){","import {useHomePrismConfirmation} from './StageHomePrismDialog.jsx';\n\nexport function ApprovedAccelerationButton({kind,id,locale='it'}){"),
 (""" const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 if(!quote.cost)return null;
 return <span><button type="button" disabled={!quote.ok} onClick={()=>{try{const r=redeemApprovedAcceleration(kind,id);if(r.ok){setNotice(copy.done);changed();}else setNotice(copy.unavailable);}catch{setNotice(copy.failed);}}}>{copy.accelerate} · {quote.cost} {copy.currency}</button>{notice&&<small role="status">{notice}</small>}</span>;""",''' const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 const [confirmPrismAcceleration,dialog]=useHomePrismConfirmation();
 if(!quote.cost)return null;
 return <>{dialog}<span><button type="button" disabled={!quote.ok} onClick={async()=>{
  try{
   const stage=globalThis.__eclissiStageStorage===true;
   const confirmed=stage?await confirmPrismAcceleration({ok:quote.ok,homeCreditPlan:{direct:true,count:quote.cost,startedAt:quote.job?.startedAt,readyAt:quote.job?.readyAt}}):undefined;
   if(confirmed===false)return;
   const run=()=>redeemApprovedAcceleration(kind,id,undefined,confirmed);
   const r=stage&&navigator.locks?await navigator.locks.request(FLEET_INVENTORY_KEY,run):run();
   if(r.ok){setNotice(copy.done);changed();}
   else setNotice(r.reason==='changed'?'Il costo è cambiato. Controlla e conferma di nuovo.':copy.unavailable);
  }catch{setNotice(copy.failed);}
 }}>{copy.accelerate} · {quote.cost} {copy.currency}</button>{notice&&<small role="status">{notice}</small>}</span></>;'''),
 ("import {writeFleetInventory,advanceHangarTrial,","import {FLEET_INVENTORY_KEY,writeFleetInventory,advanceHangarTrial,")],"confirmPrismAcceleration")
