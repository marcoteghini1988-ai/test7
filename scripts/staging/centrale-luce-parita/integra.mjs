import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,needle,to)=>{
 if(s.split(needle).length!==2)throw Error('Parità Centrali: aggancio non univoco: '+needle.slice(0,100));
 return s.replace(needle,()=>to);
};
export function economy(s){
 const actual=/ const capacities=(\[[\d, ]+\]),minutes=(\[[\d, ]+\]),rates=\{crediti:capacities\.map\(capacity=>capacity\/96\),risorsa:(\[[\d, ]+\])\};\n const costs=\{crediti:(\[[\d, ]+\]),risorsa:(\[[\d, ]+\])\};/g;
 const matches=[...s.matchAll(actual)];
 if(matches.length!==1)throw Error('Non riconosco le tabelle Fulmine correnti con deposito crediti 96h.');
 const [native,cap,times,energy,costCredits,costEnergy]=matches[0];
 s=one(s,native,` const {capacities,minutes,energyRates,creditCosts,energyCosts}=centralPlantRules;
 const rates={crediti:capacities.map(n=>n/96),risorsa:energyRates};
 const costs={crediti:creditCosts,risorsa:energyCosts};`);
 s=one(s,'function createVoltera(options={}){',`const centralPlantRules=Object.freeze({
 capacities:Object.freeze(${cap}),minutes:Object.freeze(${times}),energyRates:Object.freeze(${energy}),
 creditCosts:Object.freeze(${costCredits}),energyCosts:Object.freeze(${costEnergy}),
 creditPrisms:n=>Math.ceil(n*30/60),timePrisms:ms=>Math.ceil(ms/600000)
});
function createVoltera(options={}){`);
 s=one(s,'left?Math.ceil(left/600_000):0','left?centralPlantRules.timePrisms(left):0');
 s=one(s,'Math.ceil((s[field]-now)/600_000)','centralPlantRules.timePrisms(s[field]-now)');
 s=one(s,'  const luceCap=[100,200,300,400],luceEnergy=[8,14,22,32],luceWork=[30,45,60];\n  const luceCosts={crediti:[35,75,125],energia:[25,50,90]};',
  `  const {capacities:luceCap,energyRates:luceEnergy,minutes:luceWork,creditCosts,energyCosts}=centralPlantRules;
  const luceCosts={crediti:creditCosts,energia:energyCosts};`);
 s=one(s,'prisms:Math.ceil(missing/2),revision:s.revision,minutes:d.nextMinutes','prisms:centralPlantRules.creditPrisms(missing),revision:s.revision,minutes:d.nextMinutes');
 s=one(s,'  const lucePlant=isLuce?Object.freeze({',`  function luceSpeedQuote(id,s=read()){
   if(!isLuce||!Object.hasOwn(luceCosts,id))return result(false,'invalid');
   const d=luceDeposit(s,id);
   if(!s.level||!d.remaining||!d.finishAt)return result(false,'inactive');
   return {ok:true,id,from:d.level,finishAt:d.finishAt,prisms:centralPlantRules.timePrisms(d.remaining),revision:s.revision};
  }
  function luceSpeed(id,accepted){
   const s=read(),q=luceSpeedQuote(id,s);
   if(!q.ok)return q;
   if(!accepted||!['id','from','finishAt','prisms','revision'].every(k=>accepted[k]===q[k]))return {...q,ok:false,reason:'quote'};
   // As with the Fulmine wallet, a trial Prisma has no finite cash balance.
   // Commit one audit receipt with the completed timer; replay cannot debit
   // any other city, duplicate the upgrade, or grant extra production.
   const l=id==='crediti'?'level':'luceEnergyLevel';
   const next={...s,[l]:s[l]+1,luceJobs:{...s.luceJobs,[id]:null},
    luceRushReceipt:{id,finishAt:q.finishAt,prisms:q.prisms},revision:s.revision+1};
   return write(next)?q:result(false,'storage');
  }
  const lucePlant=isLuce?Object.freeze({`);
 s=one(s,'quote:luceQuote,start:luceStart,','quote:luceQuote,start:luceStart,quoteSpeed:luceSpeedQuote,speed:luceSpeed,');
 return s;
}
export function ui(s){
 s=one(s," const upgrade=button('Potenzia deposito','cgc-upgrade',begin);",
  ` const upgrade=button('Migliora il deposito','cgc-upgrade luce-upgrade',()=>begin('start'));
 const speed=button('Accelera','cgc-upgrade luce-speed',()=>begin('speed'));
 const pName=n=>n+(n===1?' Prisma':' Prismi');`);
 s=one(s,'meter.append(nav,level,amount,rate,timer,upgrade,notice);','meter.append(nav,level,amount,rate,timer,upgrade,speed,notice);');
 s=one(s,"set(rate,!status.active?'Produzione ferma.':","set(rate,!status.active?'Produzione ferma. Torna in città e seleziona Ricostruisci.':");
 s=one(s,"set(notice,'Miglioramento completato · livello '+d.level+'.');onUpdate?.();",
  "set(notice,'Miglioramento completato · livello '+d.level+'.');dialog.dispatchEvent(new Event('luce:deposito-migliorato'));onUpdate?.();");
 s=one(s,`  timer.hidden=!d.remaining;
  if(d.remaining)set(timer,'Miglioramento in corso · '+remaining(d.remaining));
  upgrade.hidden=!status.active||d.nextCost===null||!!d.remaining;
  if(!upgrade.hidden)set(upgrade,'Potenzia deposito · '+d.nextCost+' Crediti Luce');`,
  `  const working=!!d.remaining,available=status.active&&d.nextCost!==null&&!working;
  timer.hidden=!status.active;
  const dashes=' · ';
  set(timer,working?'Miglioramento '+d.level+' di 3'+dashes+remaining(d.remaining):
   d.nextCost===null?'Deposito al massimo':'Miglioramento '+d.level+' di 3'+dashes+d.nextCost+' Crediti Luce'+dashes+d.nextMinutes+' min');
  upgrade.hidden=!available;speed.hidden=!status.active||!working;
  if(available){set(upgrade,'Migliora il deposito');upgrade.setAttribute('aria-label','Migliora '+titleFor[id].toLowerCase()+' per '+d.nextCost+' Crediti Luce');}
  if(!speed.hidden){const q=plant.quoteSpeed(id);set(speed,q.ok?'Accelera · '+pName(q.prisms):'Accelera');}`);
 const start=' function quote(id){',end=" dialog.addEventListener('pointerdown'";
 if(s.split(start).length!==2||!s.includes(end))throw Error('Manca preventivo nativo Luce');
 const a=s.indexOf(start),b=s.indexOf(end,a);
 return s.slice(0,a)+` function quote(id,kind){
  const q=(kind==='speed'?plant.quoteSpeed:plant.quote)(id);
  if(!q.ok)return null;
  if(kind==='speed')return {ok:true,total:[[q.prisms===1?'Prisma':'Prismi',q.prisms]],paid:[],short:[],
   prisms:q.prisms,detail:titleFor[id]+' · Completa subito il miglioramento in corso.',revision:q.revision,raw:q};
  return {ok:true,total:[['Crediti Luce',q.cost]],paid:[['Crediti Luce',q.credits]],short:[['Crediti Luce',q.missing]],
   prisms:q.prisms,detail:titleFor[id]+' · Livello '+q.from+' → '+(q.from+1)+' · '+q.minutes+' min.',revision:q.revision,raw:q};
 }
 async function begin(kind='start'){
  if(payment.openNow)return;
  const id=plantId[i],approved=await payment.open({id:kind==='speed'?'preventivo-accelera-luce':'preventivo-deposito-luce',
   title:(kind==='speed'?'Costo dell’accelerazione · ':'Costo · ')+titleFor[id],
   read:()=>quote(id,kind),valid:()=>dialog.open&&plantId[i]===id,
   onInvalid:()=>{set(notice,'Il potenziamento non è disponibile.');draw();}});
  if(!approved||!dialog.open||plantId[i]!==id)return;
  const result=(kind==='speed'?plant.speed:plant.start)(id,approved);
  if(result.ok){if(kind==='start')set(notice,'Miglioramento iniziato.');onUpdate?.();}
  else set(notice,result.reason==='quote'?'Saldo o livello cambiato. Controlla il costo aggiornato.':'Non è stato possibile aggiornare il deposito.');
  draw();
  if(result.ok)(kind==='start'?speed:upgrade.hidden?back:upgrade).focus({preventScroll:true});
 }
 `+s.slice(b);
}
export function sharedDrawer(s){
 return one(s,'if(current.prisms)modal.append(missing);','if(current.prisms&&current.short.some(([,amount])=>amount>0))modal.append(missing);');
}
export function jade(s){
 return one(s,'const cap=level==null?1:CampagnaEconomia.maxLevel;','const cap=level==null?1:city==="luce"&&id==="production"?4:CampagnaEconomia.maxLevel;');
}
export function territory(s){
 return one(s,"buttons.push({kind:central?'rebuild':'restore',cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{",
  "buttons.push({kind:central?'rebuild':'restore',caption:central&&slug==='luce'?CityJade.t.rebuild:undefined,cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{");
}
export async function integrate(root){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
 const folder=join(root,'campagna');
 const paths=[['economia.js',economy],['centrali/luce/luce.js',ui],['centrali/scene.js',sharedDrawer],['territorio.js',territory],['edifici.js',jade]];
 const outputs=await Promise.all(paths.map(async ([name,change])=>{
  const file=join(folder,name);return [file,change(await readFile(file,'utf8'))];
 }));
 await Promise.all(outputs.map(([file,value])=>writeFile(file,value)));
 console.log('Parità Tre Lampade/Fulmine: configurazione unica, depositi separati e accelerazione con conferma.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
