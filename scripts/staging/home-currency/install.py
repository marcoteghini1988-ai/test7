#!/usr/bin/env python3
"""Stage changes only; retain legacy balance and official code."""
import os,sys,shutil
from pathlib import Path
assert os.getenv('STAGE_NATIVE_UNLOCKS')=='1','Solo collaudo.'
root=Path(sys.argv[1])/'src'
def edit(f,*pairs):
 p=root/f;s=p.read_text()
 for old,new in pairs:
  assert s.count(old)==1,(f,old)
  s=s.replace(old,new)
 p.write_text(s)
shutil.copyfile(Path(__file__).with_name('stageCurrency.js'),root/'overhaul/stageCurrency.js')
edit('overhaul/villageProgression.js',
 ("const reason=stageAccess()?'':!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';",
  "const reason=stageAccess()?((inventory?.credits||0)<plan.minerals?'credits':''):!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';"),
 ("return {ok:true,inventory:{...inventory,village:{...village,tracks}},spent:0,finished:true,completedLevel:plan.target};",
  "return {ok:true,inventory:{...inventory,credits:inventory.credits-plan.minerals,village:{...village,tracks}},spent:plan.minerals,finished:true,completedLevel:plan.target};"))
edit('fleetNext/collection.js',
 ("import {startApprovedCryptRestoration,", """import {homeCreditOffer,homeCreditPayment} from '../overhaul/stageHomeCredit.js';
import {findCryptWallet,payCryptCredit} from '../overhaul/stageCurrency.js';
import {approvedCryptView,startApprovedCryptRestoration,"""),
 ("export function purchaseApprovedVillageUpgrade(track,playerLevel,storage=globalThis.localStorage){\n try{\n  const current=readFleetInventory(storage),result=startApprovedVillageUpgrade(current,track,playerLevel);",
 """export function quoteStageVillageUpgrade(current,track,playerLevel){
 return homeCreditOffer(current,null,source=>stageVillagePurchase(source,track,playerLevel));
}
function stageVillagePurchase(source,track,playerLevel){
 const result=startApprovedVillageUpgrade(source,track,playerLevel);
 return !result.ok&&result.reason==='credits'?{...result,reason:'Crediti insufficienti'}:
   result.ok?{...result,price:result.spent}:result;
}
export function purchaseApprovedVillageUpgrade(track,playerLevel,storage=globalThis.localStorage,accepted){
 try{
  const current=readFleetInventory(storage),run=source=>stageVillagePurchase(source,track,playerLevel);
  const result=globalThis.__eclissiStageStorage===true?homeCreditPayment(current,null,run,run,accepted):startApprovedVillageUpgrade(current,track,playerLevel);"""),
 ("export function purchaseApprovedCryptRestoration(collection,element,storage=globalThis.localStorage){\n const result=startApprovedCryptRestoration(readFleetInventory(storage),collection,element);",
 """export function purchaseApprovedCryptRestoration(collection,element,storage=globalThis.localStorage,accepted){
 const current=readFleetInventory(storage),now=Date.now();
 const result=startApprovedCryptRestoration(current,collection,element,now);
 if(globalThis.__eclissiStageStorage===true&&result.ok){
  const station=approvedCryptView(current,collection,now).stations.find(s=>s.element===element);
  return payCryptCredit({price:station.plan.elementCredits,element,wallet:findCryptWallet(element),accepted,prisms:current.village.specialCurrency,save:plan=>{
   const next={...result.inventory,village:{...result.inventory.village,specialCurrency:current.village.specialCurrency-plan.count}};
   try{return {...result,inventory:writeFleetInventory(next,storage)};}catch{return {ok:false,reason:'storage'};}
  }});
 }"""))
edit('overhaul/VillagePanels.jsx',
 ("import {FLEET_INVENTORY_KEY,writeFleetInventory,","import {quoteStageVillageUpgrade,FLEET_INVENTORY_KEY,writeFleetInventory,"),
 ("function upgrade(track,playerLevel){\n const result=purchaseApprovedVillageUpgrade(track,playerLevel);",
  "function upgrade(track,playerLevel,accepted){\n const result=purchaseApprovedVillageUpgrade(track,playerLevel,undefined,accepted);"),
 (" const played=useRef(false);"," const played=useRef(false);\n const [confirmUpgrade,upgradeDialog]=useHomePrismConfirmation();"),
 (" const arena=track==='arena',text", " const payment=stageAccess()&&offer.reason==='credits'?quoteStageVillageUpgrade(inventory,track,playerLevel).homeCreditPlan:null;\n const arena=track==='arena',text"),
 (" if(track==='hangar'&&!t.job)return"," if(track==='hangar'&&!t.job&&!stageAccess())return"),
 ("  <h3>{name} · {t.level}/{def.max}</h3>","  {upgradeDialog}<h3>{name} · {t.level}/{def.max}</h3>"),
 ("{onCompleted||stageAccess()?<p>","{!stageAccess()&&onCompleted?<p>"),
 ("{text.requires} {offer.plan.xpLevel}, {offer.plan.minerals} {text.mineral} · {arenaTrial&&arena?", "{!stageAccess()&&<>{text.requires} {offer.plan.xpLevel}, </>}{offer.plan.minerals} {stageAccess()?'Crediti':text.mineral} · {(stageAccess()||arenaTrial&&arena)?"),
 ("""   <button type="button" disabled={!offer.ok} onClick={()=>{
    if(onCompleted&&played.current)return;
    const result=upgrade(track,playerLevel);""","""   <button type="button" disabled={!offer.ok&&!payment} onClick={async()=>{
    if(onCompleted&&played.current)return;
    const accepted=payment?await confirmUpgrade({ok:true,homeCreditPlan:payment}):undefined;
    if(accepted===false)return;
    const run=()=>upgrade(track,playerLevel,accepted);
    const result=stageAccess()&&navigator.locks?await navigator.locks.request(FLEET_INVENTORY_KEY,run):run();"""),
 ("   {!offer.ok&&<small>{text[offer.reason]||offer.reason}</small>}","   {!offer.ok&&!payment&&<small>{offer.reason==='credits'?'Crediti insufficienti':text[offer.reason]||offer.reason}</small>}"))
edit('overhaul/cryptProgression.js',
 ("import {normalizeApprovedVillage}","import {CRYPT_COSTS} from './stageCurrency.js';\nimport {normalizeApprovedVillage}"),
 ("plan:APPROVED_CRYPT_RESTORATION_CANDIDATES[i]","plan:stageAccess()?{...APPROVED_CRYPT_RESTORATION_CANDIDATES[i],elementCredits:CRYPT_COSTS[i]}:APPROVED_CRYPT_RESTORATION_CANDIDATES[i]"))
edit('overhaul/StageHomePrismDialog.jsx',
 ("const credits=offer?.territory?","const credits=offer?.creditLabel||(offer?.territory?"),
 ("+label:''):'Crediti';","+label:''):'Crediti');"),
 ("{!offer.territory&&<small>","{!offer.territory&&!offer.creditLabel&&<small>"))
edit('overhaul/ApprovedCryptPanel.jsx',
 ("import {purchaseApprovedCryptRestoration,", """import {useHomePrismConfirmation} from './StageHomePrismDialog.jsx';
import {findCryptWallet,loadCryptWallet,cryptCreditPlan,cryptCreditElement} from './stageCurrency.js';
import {FLEET_INVENTORY_KEY,purchaseApprovedCryptRestoration,"""),
 (" const readyAtEntry=useRef(false);",""" const readyAtEntry=useRef(false);
 const [confirmCrypt,confirmation]=useHomePrismConfirmation();
 const [walletReady,setWalletReady]=useState(false),[walletClock,setWalletClock]=useState(0);
 React.useEffect(()=>{
  if(!stageAccess()||!room.inside)return;
  let live=true;
  loadCryptWallet().then(()=>{if(live)setWalletReady(true);},()=>{if(live)setWalletReady(false);});
  const timer=setInterval(()=>setWalletClock(n=>n+1),3000);
  return ()=>{live=false;clearInterval(timer);};
 },[room.inside]);
 void walletClock;
 const payment=st=>cryptCreditPlan(st.plan.elementCredits,st.element,st.plan.elementCredits===0?0:findCryptWallet(st.element)?.balance(),inventory.village.specialCurrency);"""),
 ("result.reason==='minerals'?words.minerals:words.locked", "({element_credits:'Crediti elementali insufficienti.',central_unavailable:'Deposito della centrale non disponibile.',prisms:'Prismi insufficienti.',quote:'Il preventivo è cambiato: prova di nuovo.',storage:words.failed,minerals:words.minerals})[result.reason]||words.locked"),
 (""" function action(st){
  if(!st.territoryUnlocked||st.guardian.designPending||!st.bossDefeated||!st.owned||st.job||st.motherPlaced)return;
  perform(st.restored?installApprovedCryptMother:purchaseApprovedCryptRestoration,st.element);
 }""",""" async function action(st){
  if(!st.territoryUnlocked||st.guardian.designPending||!st.bossDefeated||!st.owned||st.job||st.motherPlaced)return;
  if(st.restored||!stageAccess()){perform(st.restored?installApprovedCryptMother:purchaseApprovedCryptRestoration,st.element);return;}
  const plan=payment(st);
  if(!plan?.payable)return;
  const accepted=plan.count?await confirmCrypt({ok:true,homeCreditPlan:plan}):undefined;
  if(accepted===false)return;
  const run=()=>perform((c,e)=>purchaseApprovedCryptRestoration(c,e,undefined,accepted),st.element);
  if(navigator.locks)await navigator.locks.request(FLEET_INVENTORY_KEY,run);else run();
 }"""),
 ("const lock=blocked(st,t),mins=Math.ceil(st.remainingMs/60000);","const lock=blocked(st,t),mins=Math.ceil(st.remainingMs/60000),pay=stageAccess()&&walletReady?payment(st):null;"),
 ("<small>{stageAccess()?'Restauro immediato in collaudo':","<small>{stageAccess()?<>{st.plan.elementCredits} Crediti {cryptCreditElement(st.element)} · {walletReady?'Saldo '+(pay?pay.credits===pay.price?findCryptWallet(st.element)?.balance()??0:pay.credits:'—'):'Deposito in caricamento'}</>:"),
 ("{stageAccess()||inventory.minerals>=st.plan.minerals?button:<p>{words.minerals}</p>}",
  "{(stageAccess()?pay?.payable:inventory.minerals>=st.plan.minerals)?button:<p>{stageAccess()?walletReady?'Crediti elementali e Prismi insufficienti.':'Deposito della centrale non disponibile.':words.minerals}</p>}"),
 ("return <CryptRoom ","return <>{confirmation}<CryptRoom "),
 (" onSettled={settled}/>;"," onSettled={settled}/></>;"))
edit('overhaul/HeliosNavigation.jsx',
 ("      ['materials','Materiale','Materiale da costruzione',inventory.buildingMaterials],\n      ['mineral','Minerale','Minerale',inventory.minerals],\n      ['rare','Speciale','Valuta speciale',specialCurrency]",
  "      ['rare','Prismi','Prismi',specialCurrency]"))
