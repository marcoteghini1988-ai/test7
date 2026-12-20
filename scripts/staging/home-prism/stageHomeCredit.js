const RATE=30;
export function homeCreditOffer(source,market,run){
 const original=run(source);
 if(globalThis.__eclissiStageStorage!==true||original.ok||original.reason!=='Crediti insufficienti')return original;
 const credits=source.credits, available=source.village?.specialCurrency;
 if(!Number.isSafeInteger(credits)||credits<0||(!market&&(!Number.isSafeInteger(available)||available<1))||market&&!market.bridge?.prismQuote)return original;
 const simulated=run({...source,credits:1e9});
 const price=simulated.price??simulated.pack?.price;
 if(!simulated.ok||!Number.isSafeInteger(price)||price<=credits)return original;
 if(market){
  const territory=market.bridge.prismQuote(price);
  const c=territory?.credits,p=territory?.prisms;
  return territory?.ok&&territory.payable===true&&Number.isSafeInteger(c)&&c===credits&&Number.isSafeInteger(p)&&p>0
   ?{...simulated,homeCreditPlan:{credits:c,price,missing:price-c,count:p,territory}}:original;
 }
 const missing=price-credits,count=Math.ceil(missing/RATE);
 return count<=available?{...simulated,homeCreditPlan:{credits,price,missing,count}}:original;
}
export function homeCreditPayment(source,market,runQuote,runPurchase,accepted){
 if(market)return runPurchase(source); // Territory is authorized and committed atomically by its bridge.
 const offer=homeCreditOffer(source,market,runQuote);
 if(!offer.ok)return offer;
 const plan=offer.homeCreditPlan;
 if (!!plan!==!!accepted||plan&&Object.keys(plan).some(key=>plan[key]!==accepted[key]))return {ok:false,notice:'Il saldo o il prezzo è cambiato. Controlla e conferma di nuovo.'};
 if(!plan)return runPurchase(source);
 const funded={...source,credits:plan.price,village:{...source.village,specialCurrency:source.village.specialCurrency-plan.count}};
 const result=runPurchase(funded);
 if(!result.ok)return result;
 if(result.inventory.credits!==0||result.inventory.village.specialCurrency!==funded.village.specialCurrency)return {ok:false,notice:'Il pagamento non è stato eseguito.'};
 return result;
}
export const homeCreditSuffix=q=>q?.homeCreditPlan?' · '+q.homeCreditPlan.count+' '+(q.homeCreditPlan.count===1?'Prisma':'Prismi'):'';
