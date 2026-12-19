/* Voltera's deposits share the isolated campaign wallet; all other territories
   still use the pre-existing implementation below. Internal time runs in ms. */
function createVoltera(options={}){
 const label='Fulmine', key=centralKey+label;
 const capacities=[100,200,300,400],minutes=[30,45,60],rates={crediti:[12,20,30,40],risorsa:[8,14,22,32]};
 const costs={crediti:[35,75,125],risorsa:[25,50,90]};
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
    shopRestored:original.shopRestored===true,workshopRestored:original.workshopRestored===true};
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
  const add=(old,from,to,l)=>{const amount=Math.max(0,to-from)*curve[l]/3_600_000;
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
   finishAt:due,nextCost:costs[id][l]??null,nextMinutes:minutes[l]??null,prisms:left?Math.ceil(left/600_000):0};
 };
 function status(){
  authorize();const s=tick(),e=rawWorld(access())?.energy??0;
  const c=makeTrack(s,'crediti',s.credits),r=makeTrack(s,'risorsa',e);
  return {element:label,active:s.activeAt!==null,level:s.activeAt?c.level+1:0,credits:c.balance,energy:r.balance,earnedCredits:s.earnedCredits,earnedResource:s.earnedResource,
   capacity:r.capacity,creditCapacity:c.capacity,creditsPerMinute:c.rate/60,energyPerMinute:r.rate/60,nextUpgrade:c.nextCost,
   marketCredits:c.balance,marketCapacity:c.capacity,marketCreditsPerMinute:c.rate/60,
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
 const marketView=s=>({credits:Math.floor(s.credits),earnedCredits:s.earnedCredits,capacity:capacities[s.cLevel],rate:rates.crediti[s.cLevel]/60,revision:s.revision,receipt:copy(s.receipt??null),unlimited:false});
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
 const market=Object.freeze({
  snapshot:()=>marketView(tick()),
  creditStageFourth(){
   const s=tick();if(!s.activeAt||!store)return null;
   try{if(store.getItem('eclissi.collaudo.fulmine.frammento-quarto.v1')!=='trovato')return null;}catch{return null;}
   return grant('fourth',30,30);
  },
  creditStageTreasure(id,amount){return id==='stage-fulmine-tre-sale:sinistra:v1'&&amount===100?grant('left',amount):null;},
  isRestored:()=>rawWorld(access())?.restored?.includes?.('shop')===true||read().shopRestored===true,
  restore(){const s=tick();return s.shopRestored===true||write({...s,shopRestored:true});},
  commit({cost,revision,receipt}={}){
   if(!whole(cost)||!whole(revision)||!receipt||typeof receipt!=='object'||!Object.hasOwn(receipt,'inventory')||!Object.hasOwn(receipt,'pack'))return null;
   let saved;try{saved=copy(receipt);}catch{return null;}
   const s=tick();
   if(s.revision!==revision||!saveCredits(s,cost,{receipt:saved}))return null;
   return marketView(read());
  }
 });
 function workshopQuote(credits,energy){
  if(!whole(credits)||!whole(energy))return response(false,'invalid');
  const s=status();if(s.credits<credits)return {...response(false,'credits'),credits:s.credits,energy:s.energy};if(s.energy<energy)return {...response(false,'energy'),credits:s.credits,energy:s.energy};
  return {...response(true),credits:s.credits,energy:s.energy};
 }
 const workshop=Object.freeze({
  isRestored:()=>rawWorld(access())?.restored?.includes?.('hangar')===true||read().workshopRestored===true,
  restore(){const s=tick();return s.workshopRestored===true||write({...s,workshopRestored:true});},
  quote:workshopQuote,
  spend(credits,energy,id){
   if(typeof id!=='string'||!id)return response(false,'invalid');
   const claim='workshop:'+id,initial=tick();
   if(initial.claims[claim]===true)return {...response(true),already:true,credits:Math.floor(initial.credits),energy:rawWorld(access())?.energy??0};
   const q=workshopQuote(credits,energy);if(!q.ok)return q;
   const engine=access();if(energy&&!engine?.spendEnergy)return response(false,'energy');
   if(energy&&!engine.spendEnergy(energy,claim)?.ok)return response(false,'energy');
   const s=tick();
   if(saveCredits(s,credits,{claims:{...s.claims,[claim]:true}}))return {...response(true),credits:Math.floor(s.credits-credits),energy:rawWorld(engine)?.energy??0};
   if(energy)engine.creditEnergy(energy,{transactionId:claim+':refund'});
   return response(false,'storage');
  }
 });
 const plant=Object.freeze({
  status,
  start(id){
   if(!Object.hasOwn(rates,id))return response(false,'invalid');
   const s=tick(),isCredit=id==='crediti',level=isCredit?s.cLevel:s.eLevel,field=isCredit?'cDue':'eDue';
   if(!s.activeAt)return response(false,'inactive');
   if(s[field])return response(false,'in-progress');
   if(level>=3)return response(false,'max');
   if(s.credits<costs[id][level])return response(false,'credits');
   return response(saveCredits(s,costs[id][level],{[field]:clock()+minutes[level]*60_000}));
  },
  speed(id){
   if(!Object.hasOwn(rates,id))return response(false,'invalid');
   const now=clock(),s=tick(now),isCredit=id==='crediti',field=isCredit?'cDue':'eDue',lField=isCredit?'cLevel':'eLevel';
   if(!s[field]||s[field]<=now)return response(false,'inactive');
   const engine=access(),cost=Math.ceil((s[field]-now)/600_000),receipt='centrale:prismi:'+id+':'+s[field];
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
 return Object.freeze({status,plant,credit,spendCredits,activate,upgrade:()=>plant.start('crediti'),purchase:()=>response(false,'invalid'),consume:amount=>whole(amount)&&amount>0?access()?.spendEnergy(amount)??response(false,'energy'):response(false,'invalid'),market,workshop});
}
