/* Campagna 2040: il saldo dello Shop proviene solo dalla centrale del luogo. */
(function(root){
 'use strict';
 // Valori di capienza per la prova; non sono il bilanciamento definitivo.
 // Anche in rovina il deposito crediti può ricevere la ricompensa del boss.
 const LABELS=Object.freeze(['Fulmine','Luce','Acqua','Ombra','Metallo','Ghiaccio','Vento','Fuoco','Gravità','Terra']);
 const LEVELS=Object.freeze([
  Object.freeze({creditsPerMinute:0,energyPerMinute:0,creditCapacity:350,capacity:0,nextUpgrade:null}),
  Object.freeze({creditsPerMinute:500/5760,energyPerMinute:60,creditCapacity:500,capacity:60,nextUpgrade:25}),
  Object.freeze({creditsPerMinute:750/5760,energyPerMinute:105,creditCapacity:750,capacity:110,nextUpgrade:45}),
  Object.freeze({creditsPerMinute:1000/5760,energyPerMinute:165,creditCapacity:1000,capacity:175,nextUpgrade:null})
 ]);
 // Portafogli del collaudo: la Home legge l'istanza della città già montata,
 // non una seconda copia. Nessun caricamento anticipato di altri villaggi.
 const live=new Map();
 if(root.__eclissiStageStorage!==true)return;
 const cryptCurrencyLedger=({read,write,balance,energy})=>Object.freeze({
  balance:()=>Math.floor(balance(read())),
  resource:()=>Math.floor(energy?.(read())??0),
  purchase(cost,apply){
   const before=read();
   if(!Number.isSafeInteger(cost)||cost<0||balance(before)<cost)return {ok:false,reason:'element_credits'};
   if(!write({...before,credits:balance(before)-cost,revision:before.revision+1}))return {ok:false,reason:'storage'};
   try{
    const reply=apply();
    if(reply.ok)return reply;
    write(before);return reply;
   }catch{write(before);return {ok:false,reason:'storage'};}
  }
 });
 const creditFillMs=96*60*60*1000;
 // Quantize at the rate denominator, not at a whole credit per tick.
 const accruingCredits=(balance,capacity,elapsed)=>{
  if(balance>=capacity||elapsed<=0)return balance;
  const numerator=Math.round(balance*creditFillMs);
  const ceiling=capacity*creditFillMs;
  const ticks=Math.min(creditFillMs,Math.round(elapsed));
  return Math.min(ceiling,numerator+ticks*capacity)/creditFillMs;
 };
 const centralKey='eclissi-stage-2040-centrale-v1:';
 const STAGE_FUNDS=1_000_000_000;
 // R141: same three elemental deposit improvement costs; city Shop L1 restoration unchanged.
 const R141ShopCosts=Object.freeze([35,75,125]);
 const R141ShopLevel=s=>Number.isSafeInteger(s.shopLevel)&&s.shopLevel>=0&&s.shopLevel<=4?s.shopLevel:s.shopRestored===true?1:0;
 function R141ShopQuote(level,quote){if(level<1||level>=4)return null;const q=quote(R141ShopCosts[level-1]);return q?{...q,from:level,target:level+1}:null;}
 const R141Match=(q,a)=>!!q&&!!a&&q.payable===true&&['revision','price','credits','missing','prisms','from','target'].every(k=>q[k]===a[k]);
 const copy=value=>JSON.parse(JSON.stringify(value));
 function register(element,provider){
  if(LABELS.includes(element)&&typeof provider==='function')live.set(element,provider);
 }
 function clearSession(){live.clear();}
 function snapshots({official=false}={}){
  return LABELS.map(element=>{
   const fallback={element,level:0,credits:0,energy:0,...LEVELS[0],marketCredits:0,marketCapacity:LEVELS[0].creditCapacity,marketCreditsPerMinute:0};
   try{return live.get(element)?.()||(official?create(element,{register:false}).status():fallback);}catch{return fallback;}
  });
 }
 const prices=Object.freeze({
  pack:Object.freeze({credits:12,energy:10}),
  card:Object.freeze({credits:18,energy:15}),
  machine:Object.freeze({credits:24,energy:20})
 });
/* Voltera's deposits share the isolated campaign wallet; all other territories
   still use the pre-existing implementation below. Internal time runs in ms. */
const centralPlantRules=Object.freeze({
 capacities:Object.freeze([100,200,300,400]),minutes:Object.freeze([30,45,60]),energyRates:Object.freeze([8,14,22,32]),
 creditCosts:Object.freeze([35,75,125]),energyCosts:Object.freeze([25,50,90]),
 creditPrisms:n=>Math.ceil(n*30/60),timePrisms:ms=>Math.ceil(ms/600000)
});
function createVoltera(options={}){
 const label='Fulmine', key=centralKey+label;
 const {capacities,minutes,energyRates,creditCosts,energyCosts}=centralPlantRules;
 const rates={crediti:capacities.map(n=>n/96),risorsa:energyRates};
 const costs={crediti:creditCosts,risorsa:energyCosts};
 const clock=()=>Math.max(1,Math.trunc(options.now?Number(options.now())*1000:(root.VolteraEconomia?.now?.()??Date.now()))||1);
 const now=clock();
 const numeric=(n)=>Number.isFinite(n)&&n>=0,whole=(n)=>Number.isSafeInteger(n)&&n>=0;
 const newState=()=>({plantVersion:2,activeAt:null,cAt:now,eAt:now,credits:0,eCarry:0,cLevel:0,eLevel:0,cDue:null,eDue:null,revision:0,receipt:null,claims:{},earnedCredits:0,earnedResource:0});
 let record=newState(),store,invalid=false;
 try{if(options.persist!==false)store=options.storage??root.localStorage;}catch{invalid=true;}
 const localPrices={...prices,pack:Object.freeze({...prices.pack,credits:15})};
 const access=()=>root.VolteraEconomia??(root.parent!==root?root.parent?.VolteraEconomia:null);
 const read=()=>{
  let original;
  if(store){try{original=JSON.parse(store.getItem(key));}catch{/* Last readable state retained. */}}
  if(original?.plantVersion===2)return original;
  if(original){
   // Import only historical treasure receipts and shop/officina restorations,
   // not the former visual-demo production rates or the infinite allowance.
   const claims={};if(original.stageFourthChamberClaimed===true)claims.fourth=true;
   if(original.stageTreasureCreditClaim)claims.left=true;
   const credits=whole(original.stageTreasureCredits)?original.stageTreasureCredits:0;
   return {...record,credits,earnedCredits:credits,claims,
    earnedResource:whole(original.stageTreasureEnergy)?original.stageTreasureEnergy:0,
    revision:whole(original.revision)?original.revision:0,receipt:original.receipt??null,
    shopRestored:original.shopRestored===true,shopLevel:R141ShopLevel(original),workshopRestored:original.workshopRestored===true};
  }
  return record;
 };
 function write(s){
  if(invalid)return false;
  try{store?.setItem(key,JSON.stringify(s));}catch{return false;}
  record=s;return true;
 }
 const response=(ok,reason=null)=>({ok,reason});
 let syncing=false;
 function settleTrack(value,start,end,level,due,curve,cap=true){
  if(end<start)return {value,level,due};
  const add=(old,from,to,l)=>{if(curve===rates.crediti)return accruingCredits(old,capacities[l],Math.max(0,to-from));const amount=Math.max(0,to-from)*curve[l]/3_600_000;
   return cap?Math.max(old,Math.min(capacities[l],old+amount)):old+amount;};
  if(numeric(due)&&due<=end&&level<3){
   value=add(value,start,due,level);
   value=add(value,Math.max(start,due),end,level+1);
   return {value,level:level+1,due:null};
  }
  return {value:add(value,start,end,level),level,due};
 }
 function rawWorld(engine){
  if(!engine?.snapshot)return null;
  try{return engine.snapshot();}catch{return null;}
 }
 function tick(at=clock()){
  const saved=read();
  if(syncing)return saved;
  syncing=true;
  try{
   const engine=access(),world=rawWorld(engine),remote=world?.restored?.includes?.('centrale')===true;
   let s=saved;
   if(!s.activeAt&&remote){
    const stamp=world.restoredAt?.centrale;
    const start=numeric(stamp)&&stamp>0?Math.min(at,stamp):at;
    s={...s,activeAt:start,cAt:start,eAt:start};
   }
   if(!s.activeAt)return s;
   const cEnd=Math.max(s.cAt,at),eEnd=Math.max(s.eAt,at);
   const c=settleTrack(s.credits,s.cAt,cEnd,s.cLevel,s.cDue,rates.crediti);
   let next={...s,cAt:cEnd,credits:c.value,cLevel:c.level,cDue:c.due};
   if(engine&&numeric(world?.energy)){
    // No energy travel through a second wallet. The fractional carry is local
    // only until a whole unit crosses into the authoritative exterior balance.
    let e=settleTrack(world.energy+(s.eCarry||0),s.eAt,eEnd,s.eLevel,s.eDue,rates.risorsa);
    const units=Math.max(0,Math.floor(e.value+1e-8)-world.energy), fraction=e.value-Math.floor(e.value+1e-8);
    let accrued=units===0;
    if(units>0){
     const result=engine.creditEnergy(units,{cap:capacities[e.level],transactionId:'centrale:energia:'+s.eAt+':'+eEnd});
     accrued=result?.ok===true;
    }
    if(accrued)next={...next,eAt:eEnd,eCarry:Math.max(0,fraction),eLevel:e.level,eDue:e.due};
   }
   if(next.activeAt!==saved.activeAt||next.cLevel!==saved.cLevel||next.eLevel!==saved.eLevel||next.eAt!==saved.eAt||Math.floor(next.credits)!==Math.floor(saved.credits))write(next);
   return next;
  }finally{syncing=false;}
 }
 function authorize(){
  const engine=access();if(engine?.setCentralSync){try{engine.setCentralSync(()=>tick());}catch{}}
 }
 const makeTrack=(s,id,amount)=>{
  const l=id==='crediti'?s.cLevel:s.eLevel,due=id==='crediti'?s.cDue:s.eDue;
  const left=due?Math.max(0,due-clock()):0;
  return {level:l,capacity:capacities[l],rate:rates[id][l],balance:Math.floor(amount),remaining:left,
   finishAt:due,nextCost:costs[id][l]??null,nextMinutes:minutes[l]??null,prisms:left?centralPlantRules.timePrisms(left):0};
 };
 function status(){
  authorize();const s=tick(),e=rawWorld(access())?.energy??0;
  const c=makeTrack(s,'crediti',s.credits),r=makeTrack(s,'risorsa',e);
  return {element:label,active:s.activeAt!==null,level:s.activeAt?c.level+1:0,credits:c.balance,energy:r.balance,earnedCredits:s.earnedCredits,earnedResource:s.earnedResource,
   capacity:r.capacity,creditCapacity:c.capacity,creditsPerMinute:c.rate/60,energyPerMinute:r.rate/60,nextUpgrade:c.nextCost,
   marketCredits:c.balance,marketCapacity:c.capacity,marketCreditsPerMinute:c.rate/60,
   unlimitedPrisms:testPrisms(),missingPrisms:{crediti:access()?.prismCost?.({credits:Math.max(0,(c.nextCost??0)-c.balance)})??0,risorsa:access()?.prismCost?.({credits:Math.max(0,(r.nextCost??0)-c.balance)})??0},
   unlimited:false,inventory:{pack:0,card:0,machine:0},prices:localPrices,deposits:{crediti:c,risorsa:r}};
 }
 function activate(stamp){
  const s=tick();if(s.activeAt)return response(true);
  const completed=rawWorld(access())?.restored?.includes?.('centrale')===true;
  if(!completed)return response(false,'inactive');
  const at=numeric(stamp)&&stamp>0?Math.min(clock(),stamp):clock();
  return response(write({...s,activeAt:at,cAt:at,eAt:at}));
 }
 function saveCredits(s,cost,extra={}){
  return s.credits>=cost&&write({...s,credits:s.credits-cost,revision:s.revision+1,...extra});
 }
 const shopLevel=s=>Math.max(R141ShopLevel(s),rawWorld(access())?.restored?.includes?.('shop')===true?1:0);
 const marketView=s=>({level:shopLevel(s),credits:Math.floor(s.credits),earnedCredits:s.earnedCredits,capacity:capacities[s.cLevel],rate:rates.crediti[s.cLevel]/60,revision:s.revision,receiptRevision:s.receiptRevision??s.revision,receipt:copy(s.receipt??null),unlimited:false});
 function grant(id,amount,resource=0){
  const s=tick();if(!id||!whole(amount)||!whole(resource))return null;
  if(s.claims[id]===true)return {ok:true,already:true,earned:s.earnedCredits};
  if(resource){
   const engine=access();if(!engine?.creditEnergy)return null;
   const res=engine.creditEnergy(resource,{transactionId:id==='fourth'?'treasure:fourth':'centrale:premio:'+id});
   if(!res?.ok)return null;
  }
  const next={...s,credits:s.credits+amount,earnedCredits:s.earnedCredits+amount,earnedResource:s.earnedResource+resource,claims:{...s.claims,[id]:true},revision:s.revision+1};
  return write(next)?{ok:true,already:false,earned:next.earnedCredits}:null;
 }
 const quoteElemental=function quoteElemental(price,credits,availablePrisms,revision,unlimitedPrisms=false){
 const whole=n=>Number.isSafeInteger(n)&&n>=0;
 const limitless=unlimitedPrisms===true&&availablePrisms===Infinity;
 if(!whole(price)||price===0||![credits,revision].every(whole)||(!limitless&&!whole(availablePrisms)))return null;
 const paid=Math.min(price,credits),missing=price-paid,prisms=Math.ceil(missing/2);
 return {ok:true,price,credits:paid,missing,prisms,availablePrisms:limitless?null:availablePrisms,unlimitedPrisms:limitless,payable:limitless||availablePrisms>=prisms,revision};
};
 let attempts=0;
 function marketPrismQuote(price,s=tick()){
  const w=rawWorld(access());
  if(shopLevel(s)<1||!w)return null;
  return quoteElemental(price,Math.floor(s.credits),w.prisms,s.revision,w.unlimitedPrisms===true);
 }
 const market=Object.freeze({
  prismQuote:marketPrismQuote,
  snapshot:()=>marketView(tick()),
  stageResourceClaimed:()=>read().claims.fourth===true,
  creditStageArena(attempt,tier){
   const payouts={"facile":15,"media":30,"difficile":45};
   if(typeof attempt!=='string'||!/^\d{10,16}:\d{1,8}:[a-z0-9]{1,16}$/.test(attempt)||!Object.hasOwn(payouts,tier)||!store)return null;
   const s=tick(),world=rawWorld(access());
   if(!s.activeAt||!(world?.arenaTrialPhase==='aperta'||(!world?.arenaTrialPhase&&world?.boss===true&&world?.restored?.includes?.('arena'))))return null;
   const key='arena:'+attempt;
   if(Object.hasOwn(s.claims,key))return {ok:true,already:true,credited:0};
   const amount=(function creditWithinCapacity(balance,cap,offer){
 if(![balance,cap,offer].every(n=>Number.isFinite(n)&&n>=0))return 0;
 return Math.min(offer,Math.max(0,Math.floor(cap-balance)));
})(s.credits,capacities[s.cLevel],payouts[tier]);
   const next={...s,credits:s.credits+amount,earnedCredits:s.earnedCredits+amount,claims:{...s.claims,[key]:true},revision:s.revision+1};
   return write(next)?{ok:true,already:false,credited:amount}:null;
  },
  creditStageFourth(){
   const s=tick();if(!s.activeAt||!store)return null;
   if(!root.VolteraEconomia?.lockOpen('destra'))return null;
   return grant('fourth',30,30);
  },
  creditStageTreasure(){return null;},
  level:()=>shopLevel(tick()),isRestored:()=>shopLevel(tick())>0,
  restore(){const s=tick();return R141ShopLevel(s)>0||write({...s,shopRestored:true,shopLevel:1});},
  upgradeQuote(){const s=tick();return R141ShopQuote(shopLevel(s),cost=>marketPrismQuote(cost,s));},
  upgrade(approved){const s=tick(),q=R141ShopQuote(shopLevel(s),cost=>marketPrismQuote(cost,s));if(!R141Match(q,approved))return null;const w=access(),id='shop-upgrade:voltera:'+s.revision+':'+Date.now()+':'+(++attempts);if(q.prisms&&!w?.spendPrisms(q.prisms,id)?.ok)return null;if(!saveCredits(s,q.credits,{shopRestored:true,shopLevel:q.target,receiptRevision:s.receiptRevision??s.revision})){if(q.prisms)w.creditPrisms(q.prisms,{transactionId:id+':refund'});return null}return marketView(read());},
  commit({cost,revision,receipt,confirmedQuote}={}){
   if(!whole(cost)||!whole(revision)||!receipt||typeof receipt!=='object'||!Object.hasOwn(receipt,'inventory')||!Object.hasOwn(receipt,'pack'))return null;
   let saved;try{saved=copy(receipt);}catch{return null;}
   const s=tick();
   if(s.revision!==revision||shopLevel(s)<1)return null;
   // Reconcile pack-opening/exchange receipts without charging either wallet.
   if(cost===0||(!confirmedQuote&&Math.floor(s.credits)>=cost))return saveCredits(s,cost,{receipt:saved,receiptRevision:s.revision+1})?marketView(read()):null;
   const q=marketPrismQuote(cost,s);
   if(!q?.payable||!confirmedQuote||!['revision','price','credits','prisms'].every(k=>q[k]===confirmedQuote[k]))return null;
   const w=access(), id='shop:voltera:'+revision+':'+Date.now()+':'+(++attempts)+':'+Math.random().toString(36).slice(2);
   if(q.prisms&&!w?.spendPrisms(q.prisms,id)?.ok)return null;
   if(!saveCredits(s,q.credits,{receipt:saved,receiptRevision:s.revision+1})){
    if(q.prisms)w.creditPrisms(q.prisms,{transactionId:id+':refund'});
    return null;
   }
   return marketView(read());
  }
 });
 function workshopQuote(credits,energy){
  if(!whole(credits)||!whole(energy))return response(false,'invalid');
  const s=status();const prisms=access()?.prismCost?.({credits:Math.max(0,credits-s.credits),energy:Math.max(0,energy-s.energy)})??0;
  if(rawWorld(access())?.unlimitedPrisms===true){
   const paidCredits=Math.min(credits,s.credits),paidEnergy=Math.min(energy,s.energy);
   return {...response(true),credits:s.credits,energy:s.energy,paidCredits,paidEnergy,missingCredits:credits-paidCredits,missingEnergy:energy-paidEnergy,prisms};
  }
  if(s.credits<credits)return {...response(false,'credits'),credits:s.credits,energy:s.energy};if(s.energy<energy)return {...response(false,'energy'),credits:s.credits,energy:s.energy};
  return {...response(true),credits:s.credits,energy:s.energy};
 }
 const testPrisms=()=>rawWorld(access())?.unlimitedPrisms===true;
 const workshop=Object.freeze({
  isRestored:()=>rawWorld(access())?.restored?.includes?.('hangar')===true||read().workshopRestored===true,
  restore(){const s=tick();return s.workshopRestored===true||write({...s,workshopRestored:true});},
  quote:workshopQuote,
  spend(credits,energy,id,approved){
   if(typeof id!=='string'||!id)return response(false,'invalid');
   const claim='workshop:'+id,initial=tick();
   if(initial.claims[claim]===true)return {...response(true),already:true,credits:Math.floor(initial.credits),energy:rawWorld(access())?.energy??0};
   const q=workshopQuote(credits,energy);if(!q.ok)return q;
   if((q.prisms??0)>0||(approved?.prisms??0)>0){
    if(!approved||!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approved[k]===q[k]))return {...response(false,'quote_changed')};
   }
   const engine=access();const paidEnergy=testPrisms()?Math.min(energy,q.energy):energy, paidCredits=testPrisms()?Math.min(credits,q.credits):credits;
   if(paidEnergy&&!engine?.spendEnergy)return response(false,'energy');
   if(paidEnergy&&!engine.spendEnergy(paidEnergy,claim)?.ok)return response(false,'energy');
   const s=tick();
   if(saveCredits(s,paidCredits,{claims:{...s.claims,[claim]:true}}))return {...response(true),credits:Math.floor(s.credits-paidCredits),energy:rawWorld(engine)?.energy??0,prisms:q.prisms||0};
   if(paidEnergy)engine.creditEnergy(paidEnergy,{transactionId:claim+':refund'});
   return response(false,'storage');
  }
 });
 const plant=Object.freeze({
  status,
  start(id,confirmedPrisms){
   if(!Object.hasOwn(rates,id))return response(false,'invalid');
   const s=tick(),isCredit=id==='crediti',level=isCredit?s.cLevel:s.eLevel,field=isCredit?'cDue':'eDue';
   if(!s.activeAt)return response(false,'inactive');
   // Voltera has one technician for both deposit tracks.
   if(s.cDue||s.eDue)return response(false,'in-progress');
   if(level>=3)return response(false,'max');
   const cost=costs[id][level];if(!testPrisms()&&s.credits<cost)return response(false,'credits');
   const paid=testPrisms()?Math.min(Math.floor(s.credits),cost):cost,missing={credits:cost-paid};
   const prisms=access()?.prismCost?.(missing)??0;
   if(prisms>0&&confirmedPrisms===undefined)return {...response(false,'confirm-prisms'),prisms,missing};
   if(confirmedPrisms!==undefined&&confirmedPrisms!==prisms)return {...response(false,'quote'),prisms,missing};
   return {...response(saveCredits(s,paid,{[field]:clock()+minutes[level]*60_000})),prisms};
  },
  speed(id,confirmedPrisms){
   if(!Object.hasOwn(rates,id))return response(false,'invalid');
   const now=clock(),s=tick(now),isCredit=id==='crediti',field=isCredit?'cDue':'eDue',lField=isCredit?'cLevel':'eLevel';
   if(!s[field]||s[field]<=now)return response(false,'inactive');
   const engine=access(),cost=centralPlantRules.timePrisms(s[field]-now),receipt='centrale:prismi:'+id+':'+s[field];
   if(confirmedPrisms===undefined)return {...response(false,'confirm-prisms'),prisms:cost};
   if(!whole(confirmedPrisms)||confirmedPrisms<cost)return {...response(false,'quote'),prisms:cost};
   if(!engine?.spendPrisms)return response(false,'prisms');
   if(!engine.spendPrisms(cost,receipt)?.ok)return response(false,'prisms');
   const freshest=read();
   if(!write({...freshest,[field]:null,[lField]:s[lField]+1})){
    engine.creditPrisms?.(cost,{transactionId:receipt+':refund'});return response(false,'storage');
   }
   return response(true);
  }
 });
 const spendCredits=amount=>whole(amount)?(saveCredits(tick(),amount)?response(true):response(false,'credits')):response(false,'invalid');
 const credit=amount=>grant('legacy-boss',amount)??response(false,'invalid');
 if(options.register!==false){
  register(label,status);
  try{if(root.parent!==root)root.parent?.CampagnaEconomia?.register(label,status);}catch{}
 }
 return Object.freeze({status,plant,crypt:cryptCurrencyLedger({read:tick,write,balance:s=>s.credits}),credit,spendCredits,activate,upgrade:()=>plant.start('crediti'),purchase:()=>response(false,'invalid'),consume:amount=>whole(amount)&&amount>0?access()?.spendEnergy(amount)??response(false,'energy'):response(false,'invalid'),market,workshop});
}

 function create(element,options={}){
  const label=String(element).trim();
  if(label==='Fulmine')return createVoltera(options);
  if(!LABELS.includes(label))throw new TypeError('Elemento Campagna 2040 non valido');
  const now=options.now??(()=>Date.now()/1000);
  const clock=()=>Math.max(0,Number(now())||0);
  let balance=0;
  let record={level:0,energy:0,credits:0,last:clock(),revision:0,receipt:null};
  let storage=null, storageUnavailable=false;
  try{if(options.persist!==false)storage=options.storage??root.localStorage??null;}catch{storageUnavailable=true;}
  const key=centralKey+label;
  const inventory={pack:0,card:0,machine:0};
  const get=options.balance?.get??(()=>balance);
  const set=options.balance?.set??(v=>{balance=v});
  const result=(ok,reason=null)=>({ok,reason});
  const safeInt=v=>Number.isSafeInteger(v)&&v>=0;
  const safeNumber=n=>Number.isFinite(n)&&n>=0;
  // Dedicated Luce plant, provisional trial parameters copied from the approved Voltèra template.
  // Both balances remain in the native Luce ledger; only the timing/track fields are new.
  const isLuce=label==='Luce';
  const centralTracks = true;
  const {capacities:luceCap,energyRates:luceEnergy,minutes:luceWork,creditCosts,energyCosts}=centralPlantRules;
  const luceCosts={crediti:creditCosts,energia:energyCosts};
  const luceLevels=(s,id)=>id==='crediti'?s.level:s.luceEnergyLevel;
  const luceDue=(s,id)=>s.luceJobs[id];
  const luceLimit=(level)=>luceCap[Math.max(0,level-1)];
  const ratesFor=s=>{
   if(!centralTracks)return LEVELS[s.level];
   return {creditCapacity:s.level?luceLimit(s.level):LEVELS[0].creditCapacity,
    capacity:s.level?luceLimit(s.luceEnergyLevel??s.level):0,
    creditsPerMinute:s.level?luceLimit(s.level)/5760:0,
    energyPerMinute:s.level?luceEnergy[(s.luceEnergyLevel??s.level)-1]/60:0,
    nextUpgrade:s.level?luceCosts.crediti[s.level-1]??null:null};
  };
  function settleLuce(s,current){
   // Import the current shared level as both unlocked levels, preserve the
   // exact saved quantities, and grandfather balances above new tank caps.
   const energyLevel=s.luceEnergyLevel??s.level;
   const jobs=s.luceJobs??{crediti:null,energia:null};
   const end=Math.round(current*1000), start=Math.round(s.last*1000);
   function track(id,level,qty){
    let due=jobs[id],from=start;
    if(!level)return {level,qty,due:null};
    const add=(a,b,l)=>{
     const cap=luceLimit(l);
     if(qty>=cap||b<=a)return;
     if(id==='crediti')qty=accruingCredits(qty,cap,b-a);
     else qty=Math.min(cap,(Math.round(qty*3600000)+(b-a)*luceEnergy[l-1])/3600000);
    };
    if(Number.isFinite(due)&&due<=end&&level<4){
     add(from,due,level);from=Math.max(from,due);level++;due=null;
    }
    add(from,end,level);
    return {level,qty,due};
   }
   const c=track('crediti',s.level,s.credits),e=track('energia',energyLevel,s.energy);
   return {...s,level:c.level,luceEnergyLevel:e.level,luceJobs:{crediti:c.due,energia:e.due},
    credits:c.qty,energy:e.qty,last:current};
  }
  function luceDeposit(s,id){
   const level=luceLevels(s,id), due=luceDue(s,id);
   const capacity=id==='crediti'?ratesFor(s).creditCapacity:ratesFor(s).capacity;
   const balance=Math.floor(id==='crediti'?s.credits:s.energy);
   const remaining=due?Math.max(0,due-Math.round(s.last*1000)):0;
   return {level,capacity,balance,rate:!level?0:id==='crediti'?capacity/96:luceEnergy[level-1],
    nextCost:level?luceCosts[id][level-1]??null:null,nextMinutes:level?luceWork[level-1]??null:null,remaining,finishAt:due,
    nextCapacity:level&&level<luceCap.length?luceCap[level]:null,
    nextRate:level&&level<luceCap.length?(id==='crediti'?luceCap[level]/96:luceEnergy[level]):null};
  }
  function luceQuote(id,s=read()){
   if(!centralTracks||!Object.hasOwn(luceCosts,id))return result(false,'invalid');
   const d=luceDeposit(s,id);
   if(!s.level)return result(false,'inactive');
   if(d.remaining)return result(false,'running');
   if(d.nextCost===null)return result(false,'max');
   const credits=Math.min(d.nextCost,Math.floor(s.credits)),missing=d.nextCost-credits;
   return {ok:true,id,from:d.level,cost:d.nextCost,credits,missing,prisms:centralPlantRules.creditPrisms(missing),revision:s.revision,minutes:d.nextMinutes};
  }
  function luceStart(id,accepted){
   const s=read(),q=luceQuote(id,s);
   if(!q.ok)return q;
   if(!accepted||!['id','from','cost','credits','missing','prisms','revision'].every(k=>accepted[k]===q[k]))
    return {...q,ok:false,reason:'quote'};
   // Prismi illimitati in this isolated trial, the same native policy used
   // by generic city/Market. Normal or elemental credits are never invented.
   const next={...s,luceJobs:{...s.luceJobs,[id]:Math.round(s.last*1000)+q.minutes*60000},
    credits:s.credits-q.credits,revision:s.revision+1};
   return write(next)?q:result(false,'storage');
  }
  function luceSpeedQuote(id,s=read()){
   if(!centralTracks||!Object.hasOwn(luceCosts,id))return result(false,'invalid');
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
  const plantDeposits=centralTracks?Object.freeze({
   quote:luceQuote,start:luceStart,quoteSpeed:luceSpeedQuote,speed:luceSpeed,
   snapshot(){const s=read();return {active:!!s.level,credits:Math.floor(s.credits),
    deposits:{crediti:luceDeposit(s,'crediti'),energia:luceDeposit(s,'energia')}};}
  }):undefined;

  function read(){
   if(storage){try{
    const saved=JSON.parse(storage.getItem(key));
    if(saved&&safeInt(saved.level)&&(centralTracks?saved.level<=4:!!LEVELS[saved.level])&&safeInt(saved.revision)&&
       safeNumber(saved.credits)&&safeNumber(saved.energy)&&safeNumber(saved.last))record=saved;
   }catch{/* Keep the last readable state. */}}
   if(centralTracks)return settleLuce(record,Math.max(record.last,clock()));
   const rates=LEVELS[record.level], current=Math.max(record.last,clock()), minutes=(current-record.last)/60;
   return {...record,last:current,credits:record.level?Math.min(rates.creditCapacity,accruingCredits(record.credits,rates.creditCapacity,(current-record.last)*1000)):Math.min(rates.creditCapacity,record.credits),
           energy:Math.min(rates.capacity,record.energy+minutes*rates.energyPerMinute)};
  }
  function write(next){
   if(storageUnavailable)return false;
   try{if(storage)storage.setItem(key,JSON.stringify(next));}catch{return false;}
   record=next;return true;
  }
  const earned=s=>Number.isSafeInteger(s.stageTreasureCredits)&&s.stageTreasureCredits>=0?s.stageTreasureCredits:0;
  // genericMarketRealCredits
  const actualMarketCredits=s=>Math.floor(s.credits);
  function marketPrismQuote(price,s=read()){
   if(!safeInt(price)||price===0)return null;
   const credits=Math.min(price,actualMarketCredits(s)),missing=price-credits;
   // Same established elemental rate as the native Fulmine Market and Cripta.
   return {ok:true,price,credits,missing,prisms:Math.ceil(missing/2),availablePrisms:null,
    unlimitedPrisms:true,payable:true,revision:s.revision};
  }
  function marketView(s){
   const rates=ratesFor(s);
   return {level:R141ShopLevel(s),credits:actualMarketCredits(s),earnedCredits:earned(s),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receiptRevision:s.receiptRevision??s.revision,receipt:copy(s.receipt??null),unlimited:false};
  }
  function reserveTreasure(id,expected){
   if(label!==expected||!storage||id!=='riserva')return{ok:false,reason:'scope'};
   const s=read(),caps=ratesFor(s),prior=s.elementTreasureReceipts||{};
   if(!s.level)return{ok:false,reason:'centrale'};
   if(prior[id])return{ok:true,already:true,...prior[id]};
   const nominalCredits=30,nominalEnergy=30;
   if(caps.creditCapacity-Math.floor(s.credits)<30||caps.capacity-Math.floor(s.energy)<30)return{ok:false,reason:'capienza'};
   const got={credit:30,energy:30,nominalCredits,nominalEnergy};
   return write({...s,revision:s.revision+1,credits:Math.min(caps.creditCapacity,s.credits+30),energy:Math.min(caps.capacity,s.energy+30),elementTreasureReceipts:{...prior,[id]:got}})?{ok:true,...got}:{ok:false,reason:'salvataggio'};
  }
  const market=Object.freeze({
   creditGhiaccioCassaforte(id){return reserveTreasure(id,'Ghiaccio');},
   creditVentoCamera(id){return reserveTreasure(id,'Vento');},
   creditFuocoDischi(id){return reserveTreasure(id,'Fuoco');},
   creditTerraCassaforte(id){return reserveTreasure(id,'Terra');},
   creditGravitaCaveau(id){return reserveTreasure(id,'Gravità');},
   creditMetalloCaveau(id){
    if(label!=='Metallo'||!storage||id!=='riserva')return {ok:false,reason:'scope'};
    const s=read(),caps=ratesFor(s),prior=s.metalloCaveauReceipts||{};
    if(!s.level)return {ok:false,reason:'centrale'};
    if(prior[id])return {ok:true,already:true,...prior[id]};
    const nominalCredits=30,nominalEnergy=30;
    if(caps.creditCapacity-Math.floor(s.credits)<30||caps.capacity-Math.floor(s.energy)<30)return {ok:false,reason:'capienza'};
    const got={credit:30,energy:30,nominalCredits,nominalEnergy};
    return write({...s,revision:s.revision+1,credits:Math.min(caps.creditCapacity,s.credits+30),energy:Math.min(caps.capacity,s.energy+30),metalloCaveauReceipts:{...prior,[id]:got}})?{ok:true,...got}:{ok:false,reason:'salvataggio'};
   },
   creditOmbraSuggelli(id){
    if(label!=='Ombra'||!storage||id!=='riserva')return {ok:false,reason:'scope'};
    const s=read(),caps=ratesFor(s),prior=s.ombraSuggelliReceipts||{};
    if(id==='riserva'&&!s.level)return {ok:false,reason:'centrale'};
    if(prior[id])return {ok:true,already:true,...prior[id]};
    const nominalCredits=30,nominalEnergy=30;
    const credits=Math.min(nominalCredits,Math.max(0,caps.creditCapacity-Math.floor(s.credits))),energy=Math.min(nominalEnergy,Math.max(0,caps.capacity-Math.floor(s.energy)));
    if((nominalCredits>0&&!credits)||(nominalEnergy>0&&!energy))return {ok:false,reason:'capienza'};
    const got={credit:credits,energy,nominalCredits,nominalEnergy};
    return write({...s,revision:s.revision+1,credits:s.credits+credits,energy:s.energy+energy,ombraSuggelliReceipts:{...prior,[id]:got}})?{ok:true,...got}:{ok:false,reason:'salvataggio'};
   },
   creditAcquaCamera(id){
    if(label!=='Acqua'||!storage||id!=='chiusa')return {ok:false,reason:'scope'};
    const s=read(), caps=ratesFor(s), prior=s.acquaCameraReceipts||{};
    if(id==='chiusa'&&!s.level)return {ok:false,reason:'centrale'};
    if(prior[id])return {ok:true,already:true,...prior[id]};
    const nominalCredits=30, nominalEnergy=30;
    const credits=Math.min(nominalCredits,Math.max(0,caps.creditCapacity-Math.floor(s.credits)));
    const energy=Math.min(nominalEnergy,Math.max(0,caps.capacity-Math.floor(s.energy)));
    if((nominalCredits>0&&!credits)||(nominalEnergy>0&&!energy))return {ok:false,reason:'capienza'};
    const got={credit:credits,energy,nominalCredits,nominalEnergy};
    const next={...s,revision:s.revision+1,credits:credits>0?Math.min(caps.creditCapacity,s.credits+credits):s.credits,
     energy:energy>0?Math.min(caps.capacity,s.energy+energy):s.energy,acquaCameraReceipts:{...prior,[id]:got}};
    return write(next)?{ok:true,...got}:{ok:false,reason:'salvataggio'};
   },
   prismiLuceClaimed(id){return isLuce&&read().stageLucePrismiClaims?.[id]===true;},
   creditLucePrismi(id){
    if(!isLuce||!storage||id!=='destra')return null;
    const s=read(), claims=s.stageLucePrismiClaims||{};
    if(claims[id]===true)return {ok:true,already:true};
    let locks;
    try{locks=JSON.parse(storage.getItem('eclissi.collaudo.luce.prismi-locks.v1')||'{}');}
    catch{return null;}
    if(locks?.[id]!=='comune'||(id==='destra'&&!s.level))return null;
    const credits=30,energy=30;
    return write({...s,credits:s.credits+credits,energy:s.energy+energy,stageLucePrismiClaims:{...claims,[id]:true},revision:s.revision+1})
      ?{ok:true,already:false}:null;
   },
   isStageArenaRestored(){return read().stageArenaRestored===true;},
   restoreStageArena(){
    if(!storage)return false;
    const s=read();return s.stageArenaRestored===true||write({...s,stageArenaRestored:true});
   },
   creditStageArena(attempt,opponent){
    const amounts={1:15,5:30,9:45};
    if(typeof attempt!=='string'||!/^\d{10,16}:\d{1,8}:[a-z0-9]{1,16}$/.test(attempt)||!Object.hasOwn(amounts,opponent)||!storage||label==='Fulmine')return null;
    const s=read();if(s.stageArenaRestored!==true)return null;
    const receipts=s.stageArenaReceipts||{};
    if(Object.hasOwn(receipts,attempt))return {ok:true,already:true,credited:0};
    const remaining=Math.max(0,Math.floor(ratesFor(s).creditCapacity-s.credits));
    const credited=Math.min(amounts[opponent],remaining);
    return write({...s,credits:s.credits+credited,stageArenaReceipts:{...receipts,[attempt]:true},revision:s.revision+1})
     ?{ok:true,already:false,credited}:null;
   },
   snapshot(){return marketView(read());},
   prismQuote:marketPrismQuote,
   stageResourceClaimed:()=>read().stageFourthChamberClaimed===true,
   creditStageFourth(){
    if(label!=='Fulmine')return null;
    const s=read();
    if(!storage||!s.level)return null;
    if(!root.VolteraEconomia?.lockOpen('destra'))return null;
    const grantEnergy=()=>root.VolteraEconomia?.creditEnergy(30,{transactionId:'treasure:fourth'});
    if(s.stageFourthChamberClaimed===true)return grantEnergy()?.ok?{ok:true,already:true}:null;
    const credits=earned(s)+30, energy=(safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0)+30;
    if(!safeInt(credits)||!safeInt(energy)||!write({...s,stageTreasureCredits:credits,stageTreasureEnergy:energy,stageFourthChamberClaimed:true}))return null;
    return grantEnergy()?.ok?{ok:true,already:false}:null;
   },
   creditStageTreasure(){return null;},
   level(){return R141ShopLevel(read());},isRestored(){return R141ShopLevel(read())>0;},
   restore(){const s=read();return R141ShopLevel(s)>0||write({...s,shopRestored:true,shopLevel:1});},
   upgradeQuote(){const s=read();return R141ShopQuote(R141ShopLevel(s),cost=>marketPrismQuote(cost,s));},
   upgrade(approved){const s=read(),q=R141ShopQuote(R141ShopLevel(s),cost=>marketPrismQuote(cost,s));if(!R141Match(q,approved))return null;const next={...s,credits:s.credits-q.credits,revision:s.revision+1,shopRestored:true,shopLevel:q.target,receiptRevision:s.receiptRevision??s.revision};return write(next)?marketView(next):null;},
   commit({cost,revision,receipt,confirmedQuote}={}){
    if(!safeInt(cost)||!safeInt(revision)||!receipt||typeof receipt!=='object'||
       !Object.hasOwn(receipt,'inventory')||!Object.hasOwn(receipt,'pack'))return null;
    let saved;try{saved=copy(receipt);}catch{return null;}
    const s=read();
    if(s.revision!==revision||R141ShopLevel(s)<1)return null;
    const q=cost>0?marketPrismQuote(cost,s):null;
    const required=!!q&&q.prisms>0;
    if(required!==!!confirmedQuote||confirmedQuote&&!['revision','price','credits','missing','prisms'].every(k=>confirmedQuote[k]===q[k]))return null;
    const next={...s,credits:s.credits-(q?.credits??0),revision:s.revision+1,receipt:saved,receiptRevision:s.revision+1};
    return write(next)?marketView(next):null;
   }
  });
  // genericWorkshopRealResources
  function workshopSnapshot(s=read()){
   return {credits:Math.floor(s.credits),energy:Math.floor(s.energy),level:s.level};
  }
  function workshopQuote(credits,energy,s=read()){
   const q=workshopSnapshot(s);
   if(!safeInt(credits)||!safeInt(energy)||credits===0||energy===0)return {...q,ok:false,reason:'invalid'};
   if(!s.level)return {...q,ok:false,reason:'centrale'};
   if(!s.workshopRestored)return {...q,ok:false,reason:'restauro'};
   const paidCredits=Math.min(credits,q.credits),paidEnergy=Math.min(energy,q.energy);
   const missingCredits=credits-paidCredits,missingEnergy=energy-paidEnergy;
   const prisms=Math.ceil((30*missingCredits+45*missingEnergy)/60);
   return {...q,ok:true,paidCredits,paidEnergy,missingCredits,missingEnergy,prisms};
  }
  const workshop=Object.freeze({
   isRestored(){return read().workshopRestored===true;},
   restore(){const s=read();return s.workshopRestored===true||write({...s,workshopRestored:true});},
   snapshot:workshopSnapshot,quote:workshopQuote,
   spend(credits,energy,id,approved){
    if(typeof id!=='string'||!/^voltera-officina:start:[a-f0-9-]{36}$/.test(id))return {ok:false,reason:'invalid'};
    const s=read(), ledger=s.workshopEvolutionReceipts||{};
    if(Object.hasOwn(ledger,id)){
     const prior=ledger[id];
     return prior.credits===credits&&prior.energy===energy?{...workshopSnapshot(s),ok:true,already:true}:{ok:false,reason:'ricevuta'};
    }
    const q=workshopQuote(credits,energy,s);if(!q.ok)return q;
    if(q.prisms>0||approved?.prisms>0){
     if(!approved||!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approved[k]===q[k]))
      return {ok:false,reason:'quote_changed'};
    }
    const next={...s,credits:s.credits-q.paidCredits,energy:s.energy-q.paidEnergy,revision:s.revision+1,
      workshopEvolutionReceipts:{...ledger,[id]:{credits,energy,prisms:q.prisms}}};
    return write(next)?{...workshopSnapshot(next),ok:true}:{ok:false,reason:'salvataggio'};
   }
  });
  function status(){const s=read(), rates=ratesFor(s), m=marketView(s);
   return {element:label,level:s.level,credits:m.credits,energy:Math.floor(s.energy),earnedResource:safeInt(s.stageTreasureEnergy)?s.stageTreasureEnergy:0,earnedCredits:m.earnedCredits,...rates,unlimited:false,
    marketCredits:m.credits,marketCapacity:m.capacity,marketCreditsPerMinute:m.rate,inventory:{...inventory},prices};
  }
  function credit(amount){if(!safeInt(amount))return result(false,'invalid');const rates=ratesFor(read());set(Math.min(rates.creditCapacity,get()+amount));return result(true);}
  function spendCredits(amount){return safeInt(amount)?result(true):result(false,'invalid');}
  function activate(){const s=read();if(s.level)return result(false,'owned');return write({...s,level:1,...(centralTracks?{luceEnergyLevel:1}:{})})?result(true):result(false,'invalid');}
  function quoteUpgrade(s=read()){
   if(centralTracks)return luceQuote('crediti',s);
   if(!s.level)return result(false,'inactive');
   const cost=LEVELS[s.level].nextUpgrade;if(cost===null)return result(false,'max');
   const credits=Math.min(cost,Math.floor(s.credits)),missing=cost-credits;
   return {ok:true,cost,credits,missing,prisms:Math.ceil(missing/2),revision:s.revision,from:s.level};
  }
  function upgrade(accepted){
   if(centralTracks)return luceStart(accepted?.id??'crediti',accepted);
   const s=read(),q=quoteUpgrade(s);
   if(!q.ok)return q;
   if(q.prisms&&!accepted)return {...q,ok:false,reason:'confirm-prisms'};
   if(accepted&&!['cost','credits','missing','prisms','revision','from'].every(k=>accepted[k]===q[k]))
    return {...q,ok:false,reason:'quote'};
   if(!write({...s,level:s.level+1,credits:s.credits-q.credits,revision:s.revision+1}))return result(false,'invalid');
   return q;
  }
  function purchase(kind){
   const s=read();
   if(!Object.hasOwn(prices,kind))return result(false,'invalid');
   if(kind!=='pack'&&inventory[kind]>0)return result(false,'owned');
   const cost=prices[kind];
   if(!write({...s}))return result(false,'invalid');
   inventory[kind]++;
   return result(true);
  }
  function consume(amount){
   const s=read();
   if(!safeInt(amount)||amount===0)return result(false,'invalid');
   return result(true);
  }
  if(options.register!==false){
   register(label,status);
   try{
    if(root.parent&&root.parent!==root)root.parent.CampagnaEconomia?.register(label,status);
   }catch{/* La città funziona comunque quando aperta da sola. */}
  }
  const auxiliaryBuildings=Object.freeze({
   isRestored(id){return ['landmark','locks','salvage'].includes(id)&&read().auxiliaryRestorations?.[id]===true;},
   restore(id){
    if(!['landmark','locks','salvage'].includes(id))return false;
    const s=read(),prior=s.auxiliaryRestorations||{};
    return prior[id]===true||write({...s,auxiliaryRestorations:{...prior,[id]:true}});
   }
  });
  return Object.freeze({status,auxiliaryBuildings,plantDeposits,lucePlant:isLuce?plantDeposits:undefined,crypt:cryptCurrencyLedger({read,write,balance:s=>s.credits,energy:s=>s.energy}),credit,spendCredits,activate,quoteUpgrade,upgrade,purchase,consume,market,workshop});
 }
 const api=Object.freeze({create,register,snapshots,clearSession,maxLevel:centralPlantRules.capacities.length});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CampagnaEconomia=api;
})(globalThis);
