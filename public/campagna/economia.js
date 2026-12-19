/* Campagna 2040: il saldo dello Shop proviene solo dalla centrale del luogo. */
(function(root){
 'use strict';
 // Valori di capienza per la prova; non sono il bilanciamento definitivo.
 // Anche in rovina il deposito crediti può ricevere la ricompensa del boss.
 const LABELS=Object.freeze(['Fulmine','Luce','Acqua','Ombra','Metallo','Ghiaccio','Vento','Fuoco','Gravità','Terra']);
 const LEVELS=Object.freeze([
  Object.freeze({creditsPerMinute:0,energyPerMinute:0,creditCapacity:350,capacity:0,nextUpgrade:null}),
  Object.freeze({creditsPerMinute:8,energyPerMinute:60,creditCapacity:500,capacity:60,nextUpgrade:25}),
  Object.freeze({creditsPerMinute:14,energyPerMinute:105,creditCapacity:750,capacity:110,nextUpgrade:45}),
  Object.freeze({creditsPerMinute:23,energyPerMinute:165,creditCapacity:1000,capacity:175,nextUpgrade:null})
 ]);
 // Portafogli del collaudo: la Home legge l'istanza della città già montata,
 // non una seconda copia. Nessun caricamento anticipato di altri villaggi.
 const live=new Map();
 const centralKey='eclissi-2040-centrale-v1:';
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
 function create(element,options={}){
  const label=String(element).trim();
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
  function read(){
   if(storage){try{
    const saved=JSON.parse(storage.getItem(key));
    if(saved&&safeInt(saved.level)&&LEVELS[saved.level]&&safeInt(saved.revision)&&
       safeNumber(saved.credits)&&safeNumber(saved.energy)&&safeNumber(saved.last))record=saved;
   }catch{/* Keep the last readable state. */}}
   const rates=LEVELS[record.level], current=Math.max(record.last,clock()), minutes=(current-record.last)/60;
   return {...record,last:current,credits:Math.min(rates.creditCapacity,record.credits+minutes*rates.creditsPerMinute),
           energy:Math.min(rates.capacity,record.energy+minutes*rates.energyPerMinute)};
  }
  function write(next){
   if(storageUnavailable)return false;
   try{if(storage)storage.setItem(key,JSON.stringify(next));}catch{return false;}
   record=next;return true;
  }
  function marketView(s){
   const rates=LEVELS[s.level];
   return {credits:Math.floor(s.credits+1e-8),capacity:rates.creditCapacity,rate:rates.creditsPerMinute,revision:s.revision,receipt:copy(s.receipt??null)};
  }
  const market=Object.freeze({
   snapshot(){return marketView(read());},
   isRestored(){return read().shopRestored===true;},
   restore(){const s=read();return s.shopRestored===true||write({...s,shopRestored:true});},
   commit({cost,revision,receipt}={}){
    if(!safeInt(cost)||!safeInt(revision)||!receipt||typeof receipt!=='object'||
       !Object.hasOwn(receipt,'inventory')||!Object.hasOwn(receipt,'pack'))return null;
    let saved;try{saved=copy(receipt);}catch{return null;}
    const s=read();
    if(!s.level||s.revision!==revision||Math.floor(s.credits+1e-8)<cost)return null;
    const next={...s,credits:Math.max(0,s.credits-cost),revision:s.revision+1,receipt:saved};
    return write(next)?marketView(next):null;
   }
  });
  const workshop=Object.freeze({
   isRestored(){return read().workshopRestored===true;},
   restore(){const s=read();return s.workshopRestored===true||write({...s,workshopRestored:true});}
  });
  function status(){const s=read(), rates=LEVELS[s.level], m=marketView(s);
   return {element:label,level:s.level,credits:Math.min(rates.creditCapacity,get()),energy:Math.floor(s.energy+1e-8),...rates,
    marketCredits:m.credits,marketCapacity:m.capacity,marketCreditsPerMinute:m.rate,inventory:{...inventory},prices};
  }
  function credit(amount){if(!safeInt(amount))return result(false,'invalid');const rates=LEVELS[read().level];set(Math.min(rates.creditCapacity,get()+amount));return result(true);}
  function spendCredits(amount){if(!safeInt(amount))return result(false,'invalid');if(get()<amount)return result(false,'credits');set(get()-amount);return result(true);}
  function activate(){const s=read();if(s.level)return result(false,'owned');return write({...s,level:1})?result(true):result(false,'invalid');}
  function upgrade(){
   const s=read();if(!s.level)return result(false,'inactive');const cost=LEVELS[s.level].nextUpgrade;if(cost===null)return result(false,'max');
   if(get()<cost)return result(false,'credits');
   if(!write({...s,level:s.level+1}))return result(false,'invalid');
   set(get()-cost);return result(true);
  }
  function purchase(kind){
   const s=read();
   if(!Object.hasOwn(prices,kind))return result(false,'invalid');
   if(!s.level)return result(false,'inactive');
   if(kind!=='pack'&&inventory[kind]>0)return result(false,'owned');
   const cost=prices[kind];
   if(get()<cost.credits)return result(false,'credits');
   if(s.energy+1e-8<cost.energy)return result(false,'energy');
   if(!write({...s,energy:Math.max(0,s.energy-cost.energy)}))return result(false,'invalid');
   set(get()-cost.credits);inventory[kind]++;
   return result(true);
  }
  function consume(amount){
   const s=read();
   if(!safeInt(amount)||amount===0)return result(false,'invalid');
   if(!s.level)return result(false,'inactive');
   if(s.energy+1e-8<amount)return result(false,'energy');
   return write({...s,energy:Math.max(0,s.energy-amount)})?result(true):result(false,'invalid');
  }
  if(options.register!==false){
   register(label,status);
   try{
    if(root.parent&&root.parent!==root)root.parent.CampagnaEconomia?.register(label,status);
   }catch{/* La città funziona comunque quando aperta da sola. */}
  }
  return Object.freeze({status,credit,spendCredits,activate,upgrade,purchase,consume,market,workshop});
 }
 const api=Object.freeze({create,register,snapshots,clearSession,maxLevel:LEVELS.length-1});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CampagnaEconomia=api;
})(globalThis);
