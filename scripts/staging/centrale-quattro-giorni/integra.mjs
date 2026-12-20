import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw Error('Centrale 96 ore: aggancio non univoco '+from.slice(0,100));
 return source.replace(from,to);
};
const fillCode=` const creditFillMs=96*60*60*1000;
 // Quantize at the rate denominator, not at a whole credit per tick.
 const accruingCredits=(balance,capacity,elapsed)=>{
  if(balance>=capacity||elapsed<=0)return balance;
  const numerator=Math.round(balance*creditFillMs);
  const ceiling=capacity*creditFillMs;
  const ticks=Math.min(creditFillMs,Math.round(elapsed));
  return Math.min(ceiling,numerator+ticks*capacity)/creditFillMs;
 };
`;
export function patchEconomy(s){
 if(!s.includes('if(root.__eclissiStageStorage!==true)return;')||!s.includes('const cryptCurrencyLedger=')||!s.includes('function createVoltera(options={})'))throw Error('Attesa economia del collaudo con Voltèra e Cripta; applicare dopo i rispettivi installatori.');
 s=one(s," const centralKey=",fillCode+" const centralKey=");
 let rows=0;
 s=s.replace(/creditsPerMinute:(8|14|23),energyPerMinute:(60|105|165),creditCapacity:(500|750|1000)/g,(_,credit,energy,cap)=>(rows++,'creditsPerMinute:'+cap+'/5760,energyPerMinute:'+energy+',creditCapacity:'+cap));
 if(rows!==3)throw Error('Centrale 96 ore: livelli di capacità generici non riconosciuti');
 s=one(s,'Math.min(rates.creditCapacity,record.credits+minutes*rates.creditsPerMinute)','record.level?Math.min(rates.creditCapacity,accruingCredits(record.credits,rates.creditCapacity,(current-record.last)*1000)):Math.min(rates.creditCapacity,record.credits)');
 s=one(s,'rates={crediti:[12,20,30,40],risorsa:[8,14,22,32]}','rates={crediti:capacities.map(capacity=>capacity/96),risorsa:[8,14,22,32]}');
 s=one(s,'const add=(old,from,to,l)=>{const amount=Math.max(0,to-from)*curve[l]/3_600_000;', 'const add=(old,from,to,l)=>{if(curve===rates.crediti)return accruingCredits(old,capacities[l],Math.max(0,to-from));const amount=Math.max(0,to-from)*curve[l]/3_600_000;');
 return s;
}
export function patchTerritory(s){
 s=one(s,"['crediti',status.marketCredits,status.marketCapacity,status.marketCreditsPerMinute]","['crediti',eco.crypt.balance(),status.marketCapacity,status.creditsPerMinute*60]");
 s=one(s,"text(q('.risorsa-ritmo',cell),rate+' / min'+(max>0&&count>=max?' · '+words.full:''));",
  "text(q('.risorsa-ritmo',cell),(key==='crediti'?creditoOrario(rate)+' / ora':rate+' / min')+(max>0&&count>=max?' · '+words.full:''));");
 s=one(s," function aggiornaBilancioCentrale(box,status){"," const creditoOrario=rate=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(rate);\n function aggiornaBilancioCentrale(box,status){");
 s=one(s,'I crediti prodotti qui sono spendibili solo nello Shop del territorio. L’energia si accumula a parte.',
  'Il deposito dei Crediti si riempie da zero in quattro giorni. I Crediti del territorio si usano anche nella Cripta; l’Energia si accumula a parte.');
 s=one(s,"status.marketCreditsPerMinute+' crediti centrale · '+status.energyPerMinute+' energia/min'", "creditoOrario(status.creditsPerMinute*60)+' crediti centrale/ora · '+status.energyPerMinute+' energia/min'");
 return s;
}
export function patchVolteraUI(s){
 return one(s,"+deposit.rate+'/ora'","+(key==='crediti'?new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(deposit.rate):deposit.rate)+'/ora'");
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(pack)!=='dist-staging')throw Error('Solo nel gioco di collaudo (dist-staging).');
 const entries={'campagna/economia.js':patchEconomy,'campagna/territorio.js':patchTerritory,'fulmine/centrale/scene.js':patchVolteraUI};
 const result=await Promise.all(Object.entries(entries).map(async([name,patch])=>[join(pack,name),patch(await readFile(join(pack,name),'utf8'))]));
 await Promise.all(result.map(([file,value])=>writeFile(file,value)));
 console.log('Centrali di collaudo: 96 ore da zero alla capienza crediti; energia e Shop invariati.');
}
