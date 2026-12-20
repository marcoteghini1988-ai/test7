import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Prismi Shop territorio: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
export function patchMarket(s){
 s=one(s,'export function runTerritoryMarket(market,shown,level,action){','export function runTerritoryMarket(market,shown,level,action,confirmedQuote){');
 s=one(s,' const result=action(source,village,source.market.pack);',` let funded=source;
 const finite=typeof market.bridge.prismQuote==='function';
 if(confirmedQuote){
  if(!finite||!Number.isSafeInteger(confirmedQuote.price)||confirmedQuote.price<1||confirmedQuote.revision!==view.revision)
   return {inventory:source,notice:'Offerta aggiornata. Controlla e riprova.'};
  const check=market.bridge.prismQuote(confirmedQuote.price);
  if(!check?.ok||!check.payable||!['revision','price','credits','prisms'].every(k=>check[k]===confirmedQuote[k]))
   return {inventory:source,notice:'Saldo o preventivo cambiato. Riapri il preventivo.'};
  funded={...source,credits:Math.max(source.credits,confirmedQuote.price)};
 }
 const result=action(funded,village,source.market.pack);`);
 s=one(s,' const committed=market.bridge.commit({cost:source.credits-after.credits,revision:view.revision,receipt});',` const cost=funded.credits-after.credits;
 if(!Number.isSafeInteger(cost)||cost<0||(finite&&cost>source.credits&&!confirmedQuote)||(confirmedQuote&&cost!==confirmedQuote.price))
  return {inventory:source,notice:'Nessun acquisto completato. Controlla il preventivo.'};
 const committed=market.bridge.commit({cost,revision:view.revision,receipt,...(confirmedQuote?{confirmedQuote}:{})});`);
 return s;
}
export function patchIngress(s){
 return one(s,'  frame.campaignMarket=Object.freeze({city,snapshot:()=>eco.market.snapshot(),commit:entry=>eco.market.commit(entry)});',`  const stagedFinite=window.__eclissiStageStorage===true&&typeof eco.market.prismQuote==='function';
  frame.campaignMarket=Object.freeze({city,snapshot:()=>eco.market.snapshot(),commit:entry=>eco.market.commit(entry),
   ...(stagedFinite?{prismQuote:price=>eco.market.prismQuote(price)}:{})});`);
}
export function quoteElemental(price,credits,availablePrisms,revision,unlimitedPrisms=false){
 const whole=n=>Number.isSafeInteger(n)&&n>=0;
 const limitless=unlimitedPrisms===true&&availablePrisms===Infinity;
 if(!whole(price)||price===0||![credits,revision].every(whole)||(!limitless&&!whole(availablePrisms)))return null;
 const paid=Math.min(price,credits),missing=price-paid,prisms=Math.ceil(missing/2);
 return {ok:true,price,credits:paid,missing,prisms,availablePrisms:limitless?null:availablePrisms,unlimitedPrisms:limitless,payable:limitless||availablePrisms>=prisms,revision};
}
export function patchCentral(s){
 s=one(s,' const market=Object.freeze({',` const quoteElemental=${quoteElemental.toString()};
 let attempts=0;
 function marketPrismQuote(price,s=tick()){
  const w=rawWorld(access());
  if(!s.activeAt||!w?.restored?.includes?.('shop'))return null;
  return quoteElemental(price,Math.floor(s.credits),w.prisms,s.revision,w.unlimitedPrisms===true);
 }
 const market=Object.freeze({
  prismQuote:marketPrismQuote,`);
 s=one(s,'  commit({cost,revision,receipt}={}){','  commit({cost,revision,receipt,confirmedQuote}={}){');
 s=one(s,'   if(s.revision!==revision||!saveCredits(s,cost,{receipt:saved}))return null;\n   return marketView(read());',`   if(s.revision!==revision)return null;
   // Reconcile pack-opening/exchange receipts without charging either wallet.
   if(cost===0||(!confirmedQuote&&Math.floor(s.credits)>=cost))return saveCredits(s,cost,{receipt:saved})?marketView(read()):null;
   const q=marketPrismQuote(cost,s);
   if(!q?.payable||!confirmedQuote||!['revision','price','credits','prisms'].every(k=>q[k]===confirmedQuote[k]))return null;
   const w=access(), id='shop:voltera:'+revision+':'+Date.now()+':'+(++attempts)+':'+Math.random().toString(36).slice(2);
   if(q.prisms&&!w?.spendPrisms(q.prisms,id)?.ok)return null;
   if(!saveCredits(s,q.credits,{receipt:saved})){
    if(q.prisms)w.creditPrisms(q.prisms,{transactionId:id+':refund'});
    return null;
   }
   return marketView(read());`);
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.STAGE_NATIVE_UNLOCKS!=='1')throw Error('Solo sorgente di collaudo.');
 const root=resolve(process.argv[2]||'.');
 const entries=[
  ['src/overhaul/territoryMarket.js',patchMarket],
  ['public/campagna/mercati/ingresso.js',patchIngress],
  ['scripts/staging/fulmine/voltera-centrale/engine.part.js',patchCentral],
 ];
 const result=await Promise.all(entries.map(async([rel,f])=>[join(root,rel),f(await readFile(join(root,rel),'utf8'))]));
 await Promise.all(result.map(([file,value])=>writeFile(file,value)));
}

