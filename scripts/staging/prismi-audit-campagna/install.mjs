import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Aggancio negozi del collaudo non univoco: '+a.slice(0,100));
 return s.replace(a,b);
};
export function patchGenericMarket(s){
 const marker='// genericMarketRealCredits';
 const index=s.indexOf(' function create(element,options={}){');
 if(index===-1)throw Error('Manca il ramo generico di CampagnaEconomia');
 const voltera=s.slice(0,index);
 let generic=s.slice(index);
 if(generic.includes(marker))return s;
 generic=one(generic,
  '  function marketView(s){',
  `  ${marker}
  const actualMarketCredits=s=>Math.floor(s.credits);
  function marketPrismQuote(price,s=read()){
   if(!safeInt(price)||price===0)return null;
   const credits=Math.min(price,actualMarketCredits(s)),missing=price-credits;
   // Same established elemental rate as the native Fulmine Market and Cripta.
   return {ok:true,price,credits,missing,prisms:Math.ceil(missing/2),availablePrisms:null,
    unlimitedPrisms:true,payable:true,revision:s.revision};
  }
  function marketView(s){`);
 generic=one(generic,
  'return {credits:STAGE_FUNDS+earned(s),earnedCredits:earned(s),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null),unlimited:true};',
  'return {credits:actualMarketCredits(s),earnedCredits:earned(s),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null),unlimited:false};');
 generic=one(generic,'   snapshot(){return marketView(read());},','   snapshot(){return marketView(read());},\n   prismQuote:marketPrismQuote,');
 generic=one(generic,'   commit({cost,revision,receipt}={}){','   commit({cost,revision,receipt,confirmedQuote}={}){');
 generic=one(generic,
  '    const next={...s,stageTreasureCredits:Math.max(0,earned(s)-cost),revision:s.revision+1,receipt:saved};',
  `    const q=cost>0?marketPrismQuote(cost,s):null;
    const required=!!q&&q.prisms>0;
    if(required!==!!confirmedQuote||confirmedQuote&&!['revision','price','credits','missing','prisms'].every(k=>confirmedQuote[k]===q[k]))return null;
    const next={...s,credits:s.credits-(q?.credits??0),revision:s.revision+1,receipt:saved};`);
 return voltera+generic;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo postbuild di collaudo');
 const file=join(resolve(process.argv[2]||'dist-staging'),'campagna','economia.js');
 await writeFile(file,patchGenericMarket(await readFile(file,'utf8')));
}
